const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Your video data based on the requests you showed
const videos = [
  {
    id: "9caa63ed-9582-4854-a164-8f8f7f8b5ed1",
    userId: "user_placeholder", // You'll need to replace this with your actual user ID
    requestId: "9caa63ed-9582-4854-a164-8f8f7f8b5ed1",
    prompt: "Energetic Concrete Dreams (Remix)\n\nComicalKlaxon8894\nEnergetic yet smooth—danceable Afropop with bouncy percussion and melodic hooks",
    negative_prompt: "blurry",
    num_frames: 81,
    frames_per_second: 16,
    resolution: "480p",
    aspect_ratio: "1:1",
    status: "completed",
    videoUrl: "https://v3.fal.media/files/zebra/LcHQK0kI0E7708T8q7BJI_output.mp4"
  },
  {
    id: "f79584da-c592-4e83-b690-a4e8c64aeab2",
    userId: "user_placeholder", // You'll need to replace this with your actual user ID
    requestId: "f79584da-c592-4e83-b690-a4e8c64aeab2",
    prompt: "Image to video generation from uploaded image",
    negative_prompt: "",
    num_frames: 25,
    frames_per_second: 25,
    resolution: "720p", 
    aspect_ratio: "16:9",
    status: "completed",
    videoUrl: "https://v3.fal.media/files/lion/GHY5KRMGds03_wJdZsMRv_output.mp4" // You'll need to add the actual video URL
  }
];

async function addVideoRecords() {
  try {
    console.log('Adding video records to database...');
    
    for (const video of videos) {
      // For text-to-video records
      if (video.prompt.includes('Energetic Concrete Dreams')) {
        await prisma.textToVideoJob.upsert({
          where: { id: video.id },
          update: video,
          create: video
        });
        console.log(`Added/updated TextToVideo record: ${video.id}`);
      } else {
        // For image-to-video records
        await prisma.videoJob.upsert({
          where: { id: video.id },
          update: {
            userId: video.userId,
            requestId: video.requestId,
            image_url: "https://v3.fal.media/files/lion/GHY5KRMGds03_wJdZsMRv_Flux_Dev_A_stunning_25yearold_fashion_model_with_piercing_gree_0.jpg",
            motion_bucket_id: 127,
            cond_aug: 0.02,
            fps: video.frames_per_second,
            status: video.status,
            videoUrl: video.videoUrl
          },
          create: {
            id: video.id,
            userId: video.userId,
            requestId: video.requestId,
            image_url: "https://v3.fal.media/files/lion/GHY5KRMGds03_wJdZsMRv_Flux_Dev_A_stunning_25yearold_fashion_model_with_piercing_gree_0.jpg",
            motion_bucket_id: 127,
            cond_aug: 0.02,
            fps: video.frames_per_second,
            status: video.status,
            videoUrl: video.videoUrl
          }
        });
        console.log(`Added/updated VideoJob record: ${video.id}`);
      }
    }
    
    console.log('All video records added successfully!');
  } catch (error) {
    console.error('Error adding video records:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Note: You need to replace "user_placeholder" with your actual Clerk user ID
console.log('Please update the userId in this script with your actual Clerk user ID');
console.log('You can find it by checking your authentication or database records');
console.log('Then run: node video-fix.js');

if (process.argv.includes('--run')) {
  addVideoRecords();
}
