const { fal } = require("@fal-ai/client");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Configuration
const POLLING_INTERVAL = 30000; // 30 seconds
const MAX_RETRY_COUNT = 3;
const MAX_JOB_AGE_HOURS = 4; // Mark jobs as failed after 4 hours

// Initialize FAL client
fal.config({
  credentials: process.env.FAL_KEY,
});

class FalAiPoller {
  constructor() {
    this.isRunning = false;
    this.pollTimer = null;
  }

  log(message, data = {}) {
    console.log(`[FAL-AI-POLLER] ${new Date().toISOString()} - ${message}`, data);
  }

  error(message, error = null) {
    console.error(`[FAL-AI-POLLER] ${new Date().toISOString()} - ERROR: ${message}`, error);
  }

  async start() {
    if (this.isRunning) {
      this.log("Poller is already running");
      return;
    }

    this.isRunning = true;
    this.log("Starting FAL AI Poller");
    
    // Start polling immediately, then at intervals
    await this.poll();
    this.pollTimer = setInterval(() => {
      this.poll().catch(error => {
        this.error("Polling cycle failed", error);
      });
    }, POLLING_INTERVAL);
  }

  async stop() {
    this.isRunning = false;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
    this.log("FAL AI Poller stopped");
  }

  async poll() {
    if (!this.isRunning) return;

    try {
      this.log("Starting polling cycle");
      
      // Poll both regular video jobs and text-to-video jobs
      await Promise.all([
        this.pollVideoJobs(),
        this.pollTextToVideoJobs()
      ]);

      this.log("Polling cycle completed");
    } catch (error) {
      this.error("Error during polling cycle", error);
    }
  }

  async pollVideoJobs() {
    try {
      // Get all pending/processing video jobs
      const pendingJobs = await prisma.videoJob.findMany({
        where: {
          status: {
            in: ['pending', 'processing']
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      this.log(`Found ${pendingJobs.length} pending video jobs`);

      for (const job of pendingJobs) {
        await this.checkVideoJobStatus(job);
      }

    } catch (error) {
      this.error("Error polling video jobs", error);
    }
  }

  async pollTextToVideoJobs() {
    try {
      // Get all pending/processing text-to-video jobs
      const pendingJobs = await prisma.textToVideoJob.findMany({
        where: {
          status: {
            in: ['pending', 'processing']
          }
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      this.log(`Found ${pendingJobs.length} pending text-to-video jobs`);

      for (const job of pendingJobs) {
        await this.checkTextToVideoJobStatus(job);
      }

    } catch (error) {
      this.error("Error polling text-to-video jobs", error);
    }
  }

  async checkVideoJobStatus(job) {
    try {
      const jobAge = Date.now() - new Date(job.createdAt).getTime();
      const maxAge = MAX_JOB_AGE_HOURS * 60 * 60 * 1000;

      // Check if job is too old and mark as failed
      if (jobAge > maxAge) {
        this.log(`Video job ${job.id} is too old, marking as failed`);
        await prisma.videoJob.update({
          where: { id: job.id },
          data: {
            status: 'failed',
            error: 'Job timed out after maximum age limit',
            updatedAt: new Date()
          }
        });
        return;
      }

      if (!job.requestId) {
        this.log(`Video job ${job.id} has no requestId, skipping`);
        return;
      }

      // Check status with FAL AI
      const falStatus = await fal.queue.status("fal-ai/stable-video", {
        requestId: job.requestId,
        logs: false
      });

      this.log(`Video job ${job.id} status: ${falStatus.status}`);

      if (falStatus.status === 'COMPLETED') {
        // Get the result
        const result = await fal.queue.result("fal-ai/stable-video", {
          requestId: job.requestId
        });

        if (result.data && result.data.video && result.data.video.url) {
          await prisma.videoJob.update({
            where: { id: job.id },
            data: {
              status: 'completed',
              videoUrl: result.data.video.url,
              updatedAt: new Date()
            }
          });
          this.log(`Video job ${job.id} completed successfully`);
        } else {
          this.log(`Video job ${job.id} completed but no video URL found`);
        }
      } else if (falStatus.status === 'FAILED') {
        await prisma.videoJob.update({
          where: { id: job.id },
          data: {
            status: 'failed',
            error: falStatus.error || 'Video generation failed',
            updatedAt: new Date()
          }
        });
        this.log(`Video job ${job.id} failed`);
      } else if (falStatus.status === 'IN_PROGRESS' || falStatus.status === 'IN_QUEUE') {
        // Update to processing if not already
        if (job.status === 'pending') {
          await prisma.videoJob.update({
            where: { id: job.id },
            data: {
              status: 'processing',
              updatedAt: new Date()
            }
          });
          this.log(`Video job ${job.id} updated to processing`);
        }
      }

    } catch (error) {
      this.error(`Error checking video job ${job.id}`, error);
      
      // Increment retry count or mark as failed
      const retryCount = (job.retryCount || 0) + 1;
      if (retryCount >= MAX_RETRY_COUNT) {
        await prisma.videoJob.update({
          where: { id: job.id },
          data: {
            status: 'failed',
            error: `Failed after ${MAX_RETRY_COUNT} retries: ${error.message}`,
            updatedAt: new Date()
          }
        });
        this.log(`Video job ${job.id} marked as failed after max retries`);
      }
    }
  }

  async checkTextToVideoJobStatus(job) {
    try {
      const jobAge = Date.now() - new Date(job.createdAt).getTime();
      const maxAge = MAX_JOB_AGE_HOURS * 60 * 60 * 1000;

      // Check if job is too old and mark as failed
      if (jobAge > maxAge) {
        this.log(`Text-to-video job ${job.id} is too old, marking as failed`);
        await prisma.textToVideoJob.update({
          where: { id: job.id },
          data: {
            status: 'failed',
            error: 'Job timed out after maximum age limit',
            updatedAt: new Date()
          }
        });
        return;
      }

      if (!job.requestId) {
        this.log(`Text-to-video job ${job.id} has no requestId, skipping`);
        return;
      }

      // Check status with FAL AI
      const falStatus = await fal.queue.status("fal-ai/wan/v2.2-a14b/text-to-video/lora", {
        requestId: job.requestId,
        logs: false
      });

      this.log(`Text-to-video job ${job.id} status: ${falStatus.status}`);

      if (falStatus.status === 'COMPLETED') {
        // Get the result
        const result = await fal.queue.result("fal-ai/wan/v2.2-a14b/text-to-video/lora", {
          requestId: job.requestId
        });

        if (result.data && result.data.video && result.data.video.url) {
          await prisma.textToVideoJob.update({
            where: { id: job.id },
            data: {
              status: 'completed',
              videoUrl: result.data.video.url,
              updatedAt: new Date()
            }
          });
          this.log(`Text-to-video job ${job.id} completed successfully`);
        } else {
          this.log(`Text-to-video job ${job.id} completed but no video URL found`);
        }
      } else if (falStatus.status === 'FAILED') {
        await prisma.textToVideoJob.update({
          where: { id: job.id },
          data: {
            status: 'failed',
            error: falStatus.error || 'Text-to-video generation failed',
            updatedAt: new Date()
          }
        });
        this.log(`Text-to-video job ${job.id} failed`);
      } else if (falStatus.status === 'IN_PROGRESS' || falStatus.status === 'IN_QUEUE') {
        // Update to processing if not already
        if (job.status === 'pending') {
          await prisma.textToVideoJob.update({
            where: { id: job.id },
            data: {
              status: 'processing',
              updatedAt: new Date()
            }
          });
          this.log(`Text-to-video job ${job.id} updated to processing`);
        }
      }

    } catch (error) {
      this.error(`Error checking text-to-video job ${job.id}`, error);
      
      // Note: TextToVideoJob model doesn't have retryCount, so we'll just log the error
      // Could add retryCount to the model if needed
    }
  }

  async cleanup() {
    try {
      // Clean up very old failed jobs (optional)
      const cutoffDate = new Date(Date.now() - (7 * 24 * 60 * 60 * 1000)); // 7 days ago
      
      const deletedVideoJobs = await prisma.videoJob.deleteMany({
        where: {
          status: 'failed',
          updatedAt: {
            lt: cutoffDate
          }
        }
      });

      const deletedTextToVideoJobs = await prisma.textToVideoJob.deleteMany({
        where: {
          status: 'failed',
          updatedAt: {
            lt: cutoffDate
          }
        }
      });

      if (deletedVideoJobs.count > 0 || deletedTextToVideoJobs.count > 0) {
        this.log(`Cleaned up ${deletedVideoJobs.count} video jobs and ${deletedTextToVideoJobs.count} text-to-video jobs`);
      }

    } catch (error) {
      this.error("Error during cleanup", error);
    }
  }
}

// Create and export the poller instance
const poller = new FalAiPoller();

// Handle process termination gracefully
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT. Gracefully shutting down FAL AI Poller...');
  await poller.stop();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM. Gracefully shutting down FAL AI Poller...');
  await poller.stop();
  await prisma.$disconnect();
  process.exit(0);
});

// Export the poller for use in other modules
module.exports = {
  poller,
  FalAiPoller
};

// If this file is run directly, start the poller
if (require.main === module) {
  (async () => {
    try {
      console.log('Starting FAL AI Poller as standalone service...');
      await poller.start();
      
      // Run cleanup every hour
      setInterval(async () => {
        try {
          await poller.cleanup();
        } catch (error) {
          console.error('Cleanup error:', error);
        }
      }, 60 * 60 * 1000); // 1 hour
      
    } catch (error) {
      console.error('Failed to start FAL AI Poller:', error);
      process.exit(1);
    }
  })();
}