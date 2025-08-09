import express from "express";
import { authMiddleware } from "../middleware";
import { fal } from "@fal-ai/client";
import { prismaClient } from "db";
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

interface VideoGenerationRequest {
  image_url: string;
  motion_bucket_id?: number;
  cond_aug?: number;
  fps?: number;
  seed?: number;
}

interface VideoJob {
  id: string;
  userId: string;
  requestId: string;
  image_url: string;
  motion_bucket_id: number;
  cond_aug: number;
  fps: number;
  seed?: number;
  // Keep backwards compatibility with old fields
  prompt?: string;
  duration?: number;
  style?: string;
  quality?: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VIDEO_GENERATION_CREDITS = {
  basic: 5,      // Basic video generation
  premium: 10    // Premium with custom settings
};

// Generate video endpoint
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    console.log("Video generation request:", req.body);
    const { 
      image_url, 
      motion_bucket_id = 127, 
      cond_aug = 0.02, 
      fps = 25, 
      seed 
    }: VideoGenerationRequest = req.body;

    if (!image_url) {
      console.log("Missing image_url:", { image_url });
      return res.status(400).json({
        error: "Missing required field: image_url"
      });
    }

    // Check user credits
    const credits = await prismaClient.userCredit.findUnique({
      where: { userId: req.userId! }
    });

    const requiredCredits = VIDEO_GENERATION_CREDITS.basic;
    
    if ((credits?.amount ?? 0) < requiredCredits) {
      return res.status(402).json({
        error: "Insufficient credits for video generation"
      });
    }

    // Use FAL AI stable-video model for image-to-video generation
    console.log("Starting FAL AI video generation for:", { image_url, motion_bucket_id, cond_aug, fps, seed });

    // Store video job in database first
    const videoJobId = uuidv4();
    
    const falInput: any = {
      image_url,
      motion_bucket_id,
      cond_aug,
      fps
    };
    
    // Add seed if provided
    if (seed !== undefined) {
      falInput.seed = seed;
    }

    try {
      // Submit to FAL AI queue
      const { request_id } = await fal.queue.submit("fal-ai/stable-video", {
        input: falInput,
        webhookUrl: `${process.env.BACKEND_URL || 'http://localhost:3001'}/api/video/webhook`
      });

      const videoJob = await prismaClient.videoJob.create({
        data: {
          id: videoJobId,
          userId: req.userId!,
          requestId: request_id,
          image_url,
          motion_bucket_id,
          cond_aug,
          fps,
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
    console.error("Video generation error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Video generation failed"
    });
  }
});

// Check video status endpoint
router.post("/status", authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ error: "Job ID is required" });
    }

    const videoJob = await prismaClient.videoJob.findFirst({
      where: {
        id: jobId,
        userId: req.userId!
      }
    });

    if (!videoJob) {
      return res.status(404).json({ error: "Video job not found" });
    }

    // If still pending/processing, check with FAL AI or wait for webhook/poller
    if (videoJob.status === 'pending' || videoJob.status === 'processing') {
      // Try to check the status with FAL AI directly using the request ID
      if (videoJob.requestId) {
        try {
          const falStatus = await fal.queue.status("fal-ai/stable-video", {
            requestId: videoJob.requestId,
            logs: false
          });
          
          console.log("FAL AI status check:", { requestId: videoJob.requestId, status: falStatus });
          
          // If FAL AI says it's completed, try to get the result
          if (falStatus.status === 'COMPLETED') {
            try {
              const result = await fal.queue.result("fal-ai/stable-video", {
                requestId: videoJob.requestId
              });
              
              console.log("FAL AI result:", result);
              
              if (result.data && result.data.video && result.data.video.url) {
                await prismaClient.videoJob.update({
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
    console.error("Status check error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Status check failed"
    });
  }
});

// Webhook endpoint for fal.ai callbacks
router.post("/webhook", async (req, res) => {
  try {
    console.log("Video webhook received:", req.body);
    const { request_id, status, payload } = req.body;

    const videoJob = await prismaClient.videoJob.findFirst({
      where: { requestId: request_id }
    });

    if (!videoJob) {
      console.error("Video job not found for request_id:", request_id);
      return res.status(404).json({ error: "Video job not found" });
    }

    if (status === 'COMPLETED' && payload?.video?.url) {
      await prismaClient.videoJob.update({
        where: { id: videoJob.id },
        data: {
          status: 'completed',
          videoUrl: payload.video.url,
          updatedAt: new Date()
        }
      });
      console.log("Video generation completed:", payload.video.url);
    } else if (status === 'FAILED') {
      await prismaClient.videoJob.update({
        where: { id: videoJob.id },
        data: {
          status: 'failed',
          error: payload?.error || 'Video generation failed',
          updatedAt: new Date()
        }
      });
      console.log("Video generation failed:", payload?.error);
    } else {
      // Update to processing status for intermediate states
      await prismaClient.videoJob.update({
        where: { id: videoJob.id },
        data: {
          status: 'processing',
          updatedAt: new Date()
        }
      });
    }

    res.json({ message: "Webhook processed successfully" });

  } catch (error) {
    console.error("Video webhook error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Webhook processing failed"
    });
  }
});

// Get user's video history
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const videos = await prismaClient.videoJob.findMany({
      where: { userId: req.userId! },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    });

    res.json({ videos });

  } catch (error) {
    console.error("Video history error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch video history"
    });
  }
});

// Download proxy endpoint to bypass CORS issues
router.get("/download/:jobId", authMiddleware, async (req, res) => {
  try {
    const { jobId } = req.params;

    const videoJob = await prismaClient.videoJob.findFirst({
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
        const result = await fal.queue.result("fal-ai/stable-video", {
          requestId: videoJob.requestId
        });
        
        if (result.data && result.data.video && result.data.video.url) {
          // Update the video URL in database if we got a fresh one
          if (result.data.video.url !== videoJob.videoUrl) {
            console.log("Updating video URL with fresh one from FAL AI");
            await prismaClient.videoJob.update({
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
    res.setHeader('Content-Disposition', 'attachment; filename="ai-generated-video.mp4"');
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    
    // Stream the video content to the client
    videoResponse.body?.pipe(res);

  } catch (error) {
    console.error("Video download error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Download failed"
    });
  }
});

export default router;