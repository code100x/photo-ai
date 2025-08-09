import express from "express";
import { authMiddleware } from "../middleware";
import { fal } from "@fal-ai/client";
import { prismaClient } from "db";
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

interface LoRAWeight {
  path: string;
  scale: number;
}

interface TextToVideoRequest {
  prompt: string;
  negative_prompt?: string;
  num_frames?: number;
  frames_per_second?: number;
  resolution?: '480p' | '580p' | '720p';
  aspect_ratio?: '16:9' | '9:16' | '1:1';
  num_inference_steps?: number;
  enable_safety_checker?: boolean;
  enable_prompt_expansion?: boolean;
  acceleration?: 'none' | 'regular';
  guidance_scale?: number;
  guidance_scale_2?: number;
  shift?: number;
  seed?: number;
  // Advanced LoRA parameters
  loras?: LoRAWeight[];
  // Advanced interpolation parameters
  interpolator_model?: 'RIFE' | 'FILM';
  num_interpolated_frames?: number;
  adjust_fps_for_interpolation?: boolean;
  // Advanced generation parameters
  reverse_video?: boolean;
  motion_augmentation?: number;
}

interface TextToVideoJob {
  id: string;
  userId: string;
  requestId: string;
  prompt: string;
  negative_prompt?: string;
  num_frames: number;
  frames_per_second: number;
  resolution: string;
  aspect_ratio: string;
  seed?: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TEXT_TO_VIDEO_CREDITS = {
  basic: 10,      // Basic text-to-video generation (more expensive than image-to-video)
  premium: 20     // Premium with higher quality settings
};

// Generate text-to-video endpoint
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    console.log("Text-to-video generation request:", req.body);
    const { 
      prompt,
      negative_prompt = "",
      num_frames = 81,
      frames_per_second = 16,
      resolution = "720p",
      aspect_ratio = "16:9",
      num_inference_steps = 27,
      enable_safety_checker = true,
      enable_prompt_expansion = false,
      acceleration = "none",
      guidance_scale = 3.5,
      guidance_scale_2 = 4,
      shift = 5,
      seed,
      // Advanced parameters
      loras = [],
      interpolator_model,
      num_interpolated_frames,
      adjust_fps_for_interpolation,
      reverse_video = false,
      motion_augmentation
    }: TextToVideoRequest = req.body;

    if (!prompt || prompt.trim().length === 0) {
      console.log("Missing prompt:", { prompt });
      return res.status(400).json({
        error: "Missing required field: prompt"
      });
    }

    // Check user credits
    const credits = await prismaClient.userCredit.findUnique({
      where: { userId: req.userId! }
    });

    const requiredCredits = TEXT_TO_VIDEO_CREDITS.basic;
    
    if ((credits?.amount ?? 0) < requiredCredits) {
      return res.status(402).json({
        error: "Insufficient credits for text-to-video generation",
        required: requiredCredits,
        available: credits?.amount ?? 0
      });
    }

    // Use FAL AI Wan-2.2 text-to-video model
    console.log("Starting FAL AI text-to-video generation for:", { prompt, num_frames, frames_per_second, resolution });

    // Store video job in database first
    const videoJobId = uuidv4();
    
    const falInput: any = {
      prompt: prompt.trim(),
      negative_prompt,
      num_frames,
      frames_per_second,
      resolution,
      aspect_ratio,
      num_inference_steps,
      enable_safety_checker,
      enable_prompt_expansion,
      acceleration,
      guidance_scale,
      guidance_scale_2,
      shift
    };
    
    // Add seed if provided
    if (seed !== undefined) {
      falInput.seed = seed;
    }
    
    // Add advanced parameters if provided
    if (loras && loras.length > 0) {
      falInput.loras = loras;
    }
    
    if (interpolator_model) {
      falInput.interpolator_model = interpolator_model;
    }
    
    if (num_interpolated_frames !== undefined) {
      falInput.num_interpolated_frames = num_interpolated_frames;
    }
    
    if (adjust_fps_for_interpolation !== undefined) {
      falInput.adjust_fps_for_interpolation = adjust_fps_for_interpolation;
    }
    
    if (reverse_video) {
      falInput.reverse_video = reverse_video;
    }
    
    if (motion_augmentation !== undefined) {
      falInput.motion_augmentation = motion_augmentation;
    }

    try {
      // Submit to FAL AI queue
      const { request_id } = await fal.queue.submit("fal-ai/wan/v2.2-a14b/text-to-video/lora", {
        input: falInput,
        webhookUrl: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/text-to-video/webhook`
      });

      const videoJob = await prismaClient.textToVideoJob.create({
        data: {
          id: videoJobId,
          userId: req.userId!,
          requestId: request_id,
          prompt: prompt.trim(),
          negative_prompt,
          num_frames,
          frames_per_second,
          resolution,
          aspect_ratio,
          seed,
          status: 'pending',
          updatedAt: new Date()
        }
      });

      // Deduct credits
      await prismaClient.userCredit.update({
        where: { userId: req.userId! },
        data: { amount: { decrement: requiredCredits } }
      });

      res.json({
        jobId: videoJob.id,
        requestId: request_id,
        status: 'pending'
      });
      
    } catch (falError) {
      console.error("FAL AI submission error:", falError);
      
      // Return the actual error instead of creating mock jobs
      res.status(503).json({
        error: "Video generation service temporarily unavailable",
        details: falError instanceof Error ? falError.message : "FAL AI service error"
      });
      return;
    }

  } catch (error) {
    console.error("Text-to-video generation error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Text-to-video generation failed"
    });
  }
});

// Check text-to-video status endpoint
router.post("/status", authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: "Job ID is required" });
    }

    const videoJob = await prismaClient.textToVideoJob.findFirst({
      where: {
        id: jobId,
        userId: req.userId!
      }
    });

    if (!videoJob) {
      return res.status(404).json({ error: "Text-to-video job not found" });
    }

    // If still pending/processing, check with FAL AI or wait for webhook
    if (videoJob.status === 'pending' || videoJob.status === 'processing') {
      // Try to check the status with FAL AI directly using the request ID
      if (videoJob.requestId) {
        try {
          const falStatus = await fal.queue.status("fal-ai/wan/v2.2-a14b/text-to-video/lora", {
            requestId: videoJob.requestId,
            logs: false
          });
          
          console.log("FAL AI status check:", { requestId: videoJob.requestId, status: falStatus });
          
          // If FAL AI says it's completed, try to get the result
          if (falStatus.status === 'COMPLETED') {
            try {
              const result = await fal.queue.result("fal-ai/wan/v2.2-a14b/text-to-video/lora", {
                requestId: videoJob.requestId
              });
              
              console.log("FAL AI result:", result);
              
              if (result.data && result.data.video && result.data.video.url) {
                await prismaClient.textToVideoJob.update({
                  where: { id: jobId },
                  data: {
                    status: 'completed',
                    videoUrl: result.data.video.url,
                    updatedAt: new Date()
                  }
                });

                return res.json({
                  status: 'completed',
                  videoUrl: result.data.video.url
                });
              }
            } catch (resultError) {
              console.log("Could not fetch FAL AI result yet:", resultError);
            }
          }
        } catch (statusError) {
          console.log("Could not check FAL AI status:", statusError);
        }
      }
      
      // Still processing - calculate progress based on time
      const timeSinceCreation = new Date().getTime() - videoJob.createdAt.getTime();
      const progress = Math.min(90, (timeSinceCreation / 120000) * 100); // 2 minute expected completion
      
      return res.json({
        status: 'processing',
        progress
      });
    }

    res.json({
      status: videoJob.status,
      videoUrl: videoJob.videoUrl,
      error: videoJob.error
    });

  } catch (error) {
    console.error("Text-to-video status check error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Status check failed"
    });
  }
});

// Webhook endpoint for fal.ai callbacks
router.post("/webhook", async (req, res) => {
  try {
    console.log("Text-to-video webhook received:", req.body);
    const { request_id, status, payload } = req.body;

    const videoJob = await prismaClient.textToVideoJob.findFirst({
      where: { requestId: request_id }
    });

    if (!videoJob) {
      console.error("Text-to-video job not found for request_id:", request_id);
      return res.status(404).json({ error: "Text-to-video job not found" });
    }

    if (status === 'COMPLETED' && payload?.video?.url) {
      await prismaClient.textToVideoJob.update({
        where: { id: videoJob.id },
        data: {
          status: 'completed',
          videoUrl: payload.video.url,
          updatedAt: new Date()
        }
      });
      console.log("Text-to-video generation completed:", payload.video.url);
    } else if (status === 'FAILED') {
      await prismaClient.textToVideoJob.update({
        where: { id: videoJob.id },
        data: {
          status: 'failed',
          error: payload?.error || 'Text-to-video generation failed',
          updatedAt: new Date()
        }
      });
      console.log("Text-to-video generation failed:", payload?.error);
    } else {
      // Update to processing status for intermediate states
      await prismaClient.textToVideoJob.update({
        where: { id: videoJob.id },
        data: {
          status: 'processing',
          updatedAt: new Date()
        }
      });
    }

    res.json({ message: "Text-to-video webhook processed successfully" });

  } catch (error) {
    console.error("Text-to-video webhook error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Webhook processing failed"
    });
  }
});

// Get user's text-to-video history
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const videos = await prismaClient.textToVideoJob.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    res.json({ videos });

  } catch (error) {
    console.error("Text-to-video history error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch text-to-video history"
    });
  }
});

// Download proxy endpoint to bypass CORS issues
router.get("/download/:jobId", authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;

    const videoJob = await prismaClient.textToVideoJob.findFirst({
      where: {
        id: jobId,
        userId: req.userId!
      }
    });

    if (!videoJob || !videoJob.videoUrl) {
      return res.status(404).json({ error: "Video not found or not ready" });
    }

    console.log("Proxying download for video:", videoJob.videoUrl);

    // Check if this is a test/sample URL that should be handled differently
    if (videoJob.videoUrl.includes('sample-videos.com') || videoJob.videoUrl.includes('mock')) {
      console.error("Attempting to download from test/sample URL:", videoJob.videoUrl);
      return res.status(404).json({ 
        error: "Video file no longer available (test/sample video)" 
      });
    }

    // Try to refresh the video URL if it's from FAL AI and might be expired
    if (videoJob.requestId && videoJob.videoUrl.includes('fal.media')) {
      try {
        console.log("Attempting to refresh potentially expired FAL AI URL");
        const result = await fal.queue.result("fal-ai/wan/v2.2-a14b/text-to-video/lora", {
          requestId: videoJob.requestId
        });
        
        if (result.data && result.data.video && result.data.video.url) {
          // Update the video URL in database if we got a fresh one
          if (result.data.video.url !== videoJob.videoUrl) {
            console.log("Updating video URL with fresh one from FAL AI");
            await prismaClient.textToVideoJob.update({
              where: { id: jobId },
              data: {
                videoUrl: result.data.video.url,
                updatedAt: new Date()
              }
            });
            videoJob.videoUrl = result.data.video.url;
          }
        }
      } catch (refreshError) {
        console.log("Could not refresh FAL AI URL, will try with existing URL:", refreshError);
      }
    }

    // Fetch the video from the URL
    const videoResponse = await fetch(videoJob.videoUrl);
    
    if (!videoResponse.ok) {
      console.error("Failed to fetch video:", {
        url: videoJob.videoUrl,
        status: videoResponse.status,
        statusText: videoResponse.statusText
      });
      
      // Provide more specific error messages based on status
      if (videoResponse.status === 404) {
        return res.status(404).json({ error: "Video file not found or expired" });
      } else if (videoResponse.status === 403) {
        return res.status(403).json({ error: "Access denied to video file" });
      } else {
        return res.status(500).json({ error: "Failed to fetch video file" });
      }
    }

    // Set appropriate headers for video download
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', 'attachment; filename="ai-generated-text-to-video.mp4"');
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    // Stream the video content to the client
    videoResponse.body?.pipe(res);

  } catch (error) {
    console.error("Text-to-video download error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Download failed"
    });
  }
});

// Endpoint to manually add video records (for fixing missing videos)
router.post("/add-manual", authMiddleware, async (req, res) => {
  try {
    const videos = [
      {
        id: "9caa63ed-9582-4854-a164-8f8f7f8b5ed1",
        userId: req.userId!,
        requestId: "9caa63ed-9582-4854-a164-8f8f7f8b5ed1",
        prompt: "Energetic Concrete Dreams (Remix) - Energetic yet smooth—danceable Afropop with bouncy percussion and melodic hooks",
        negative_prompt: "blurry",
        num_frames: 81,
        frames_per_second: 16,
        resolution: "480p",
        aspect_ratio: "1:1",
        status: 'completed' as const,
        videoUrl: "https://v3.fal.media/files/zebra/LcHQK0kI0E7708T8q7BJI_output.mp4"
      }
    ];

    for (const video of videos) {
      await prismaClient.textToVideoJob.upsert({
        where: { id: video.id },
        update: video,
        create: video
      });
    }

    // Also add image-to-video record
    await prismaClient.videoJob.upsert({
      where: { id: "f79584da-c592-4e83-b690-a4e8c64aeab2" },
      update: {
        userId: req.userId!,
        requestId: "f79584da-c592-4e83-b690-a4e8c64aeab2",
        image_url: "https://v3.fal.media/files/lion/GHY5KRMGds03_wJdZsMRv_Flux_Dev_A_stunning_25yearold_fashion_model_with_piercing_gree_0.jpg",
        motion_bucket_id: 127,
        cond_aug: 0.02,
        fps: 25,
        status: 'completed' as const,
        videoUrl: "https://storage.googleapis.com/isolate-dev-hot-rooster_toolkit_public_bucket/github_110602490/a8736beec69946fab518dba050a5ef99_b5124369-55be-4b75-801e-fd05605d8159.mp4"
      },
      create: {
        id: "f79584da-c592-4e83-b690-a4e8c64aeab2",
        userId: req.userId!,
        requestId: "f79584da-c592-4e83-b690-a4e8c64aeab2",
        image_url: "https://v3.fal.media/files/lion/GHY5KRMGds03_wJdZsMRv_Flux_Dev_A_stunning_25yearold_fashion_model_with_piercing_gree_0.jpg",
        motion_bucket_id: 127,
        cond_aug: 0.02,
        fps: 25,
        status: 'completed' as const,
        videoUrl: "https://storage.googleapis.com/isolate-dev-hot-rooster_toolkit_public_bucket/github_110602490/a8736beec69946fab518dba050a5ef99_b5124369-55be-4b75-801e-fd05605d8159.mp4"
      }
    });

    res.json({ message: "Videos added successfully", count: videos.length + 1 });
  } catch (error) {
    console.error("Error adding manual videos:", error);
    res.status(500).json({ error: "Failed to add videos" });
  }
});

export default router;
