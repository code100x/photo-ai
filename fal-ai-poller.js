require('dotenv').config({ path: './apps/backend/.env' });
const { PrismaClient } = require('@prisma/client');
const { fal } = require('@fal-ai/client');

// Configure FAL AI
fal.config({
  credentials: process.env.FAL_KEY
});

const prisma = new PrismaClient();

class FalAiPoller {
  constructor() {
    this.isRunning = false;
    this.pollInterval = 30000; // 30 seconds
    this.maxConcurrentChecks = 5; // Limit concurrent API calls
  }

  async start() {
    if (this.isRunning) {
      console.log('⚠️  Poller is already running');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Starting FAL AI Poller...');
    console.log(`📊 Polling every ${this.pollInterval / 1000} seconds`);

    // Run initial check
    await this.checkPendingJobs();

    // Set up interval
    this.intervalId = setInterval(() => {
      this.checkPendingJobs();
    }, this.pollInterval);
  }

  async stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
    this.isRunning = false;
    console.log('⏹️  FAL AI Poller stopped');
  }

  async checkPendingJobs() {
    try {
      console.log('\n🔍 Checking for pending jobs...');
      
      // Check pending models and images in parallel
      const [modelResults, imageResults] = await Promise.all([
        this.checkPendingModels(),
        this.checkPendingImages()
      ]);

      const totalFixed = modelResults.fixed + imageResults.fixed;
      const totalChecked = modelResults.checked + imageResults.checked;

      if (totalChecked > 0) {
        console.log(`✅ Checked ${totalChecked} jobs, fixed ${totalFixed}`);
      } else {
        console.log('📭 No pending jobs found');
      }

    } catch (error) {
      console.error('❌ Error in polling cycle:', error.message);
    }
  }

  async checkPendingModels() {
    const pendingModels = await prisma.model.findMany({
      where: {
        trainingStatus: 'Pending',
        falAiRequestId: { not: null }
      },
      take: this.maxConcurrentChecks
    });

    if (pendingModels.length === 0) {
      return { checked: 0, fixed: 0 };
    }

    console.log(`🔍 Checking ${pendingModels.length} pending models...`);
    let fixed = 0;

    for (const model of pendingModels) {
      try {
        const status = await fal.queue.status("fal-ai/flux-lora-fast-training", {
          requestId: model.falAiRequestId,
          logs: false
        });

        if (status.status === 'COMPLETED') {
          console.log(`   ✅ Model "${model.name}" completed!`);
          
          const result = await fal.queue.result("fal-ai/flux-lora-fast-training", {
            requestId: model.falAiRequestId
          });

          const loraUrl = result.data.diffusers_lora_file.url;
          
          // Generate preview image
          const previewResult = await fal.subscribe("fal-ai/flux-lora", {
            input: {
              prompt: "Generate a head shot for this user in front of a white background",
              loras: [{ path: loraUrl, scale: 1 }]
            }
          });

          const thumbnailUrl = previewResult.data.images[0].url;

          await prisma.model.update({
            where: { id: model.id },
            data: {
              trainingStatus: 'Generated',
              tensorPath: loraUrl,
              thumbnail: thumbnailUrl
            }
          });

          fixed++;

        } else if (status.status === 'FAILED' || status.status === 'ERROR') {
          console.log(`   ❌ Model "${model.name}" failed`);
          
          await prisma.model.update({
            where: { id: model.id },
            data: { trainingStatus: 'Failed' }
          });

          fixed++;
        }

      } catch (error) {
        if (error.message.includes('Not Found')) {
          console.log(`   ⚠️  Model "${model.name}" not found (expired)`);
        } else {
          console.error(`   ❌ Error checking model "${model.name}":`, error.message);
        }
      }
    }

    return { checked: pendingModels.length, fixed };
  }

  async checkPendingImages() {
    const pendingImages = await prisma.outputImages.findMany({
      where: {
        status: 'Pending',
        falAiRequestId: { not: null }
      },
      take: this.maxConcurrentChecks,
      orderBy: { createdAt: 'desc' }
    });

    if (pendingImages.length === 0) {
      return { checked: 0, fixed: 0 };
    }

    console.log(`🖼️  Checking ${pendingImages.length} pending images...`);
    let fixed = 0;

    for (const image of pendingImages) {
      try {
        const status = await fal.queue.status("fal-ai/flux-lora", {
          requestId: image.falAiRequestId,
          logs: false
        });

        if (status.status === 'COMPLETED') {
          const result = await fal.queue.result("fal-ai/flux-lora", {
            requestId: image.falAiRequestId
          });

          const imageUrl = result.data.images[0].url;

          await prisma.outputImages.update({
            where: { id: image.id },
            data: {
              status: 'Generated',
              imageUrl: imageUrl
            }
          });

          console.log(`   ✅ Image ${image.id.slice(0,8)}... completed!`);
          fixed++;

        } else if (status.status === 'FAILED' || status.status === 'ERROR') {
          await prisma.outputImages.update({
            where: { id: image.id },
            data: { status: 'Failed' }
          });

          console.log(`   ❌ Image ${image.id.slice(0,8)}... failed`);
          fixed++;
        }

      } catch (error) {
        if (error.message.includes('Not Found')) {
          // Old requests that expired - don't log spam
        } else {
          console.error(`   ❌ Error checking image ${image.id.slice(0,8)}:`, error.message);
        }
      }
    }

    return { checked: pendingImages.length, fixed };
  }

  async getStats() {
    const stats = await Promise.all([
      prisma.model.count({ where: { trainingStatus: 'Generated' } }),
      prisma.model.count({ where: { trainingStatus: 'Pending' } }),
      prisma.model.count({ where: { trainingStatus: 'Failed' } }),
      prisma.outputImages.count({ where: { status: 'Generated' } }),
      prisma.outputImages.count({ where: { status: 'Pending' } }),
      prisma.outputImages.count({ where: { status: 'Failed' } })
    ]);

    return {
      models: {
        generated: stats[0],
        pending: stats[1], 
        failed: stats[2]
      },
      images: {
        generated: stats[3],
        pending: stats[4],
        failed: stats[5]
      }
    };
  }
}

// CLI usage
async function main() {
  const poller = new FalAiPoller();

  // Handle graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down...');
    await poller.stop();
    await prisma.$disconnect();
    process.exit(0);
  });

  // Show initial stats
  const initialStats = await poller.getStats();
  console.log('📈 Initial Stats:');
  console.log(`   Models: ✅ ${initialStats.models.generated} | ⏳ ${initialStats.models.pending} | ❌ ${initialStats.models.failed}`);
  console.log(`   Images: ✅ ${initialStats.images.generated} | ⏳ ${initialStats.images.pending} | ❌ ${initialStats.images.failed}`);

  // Start polling
  await poller.start();

  // Keep the process alive
  process.stdin.resume();
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { FalAiPoller };