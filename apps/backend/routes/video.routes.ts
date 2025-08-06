import express from "express";
import { authMiddleware } from "../middleware";
import { fal } from "@fal-ai/client";
import { prismaClient } from "db";

const router = express.Router();

interface VideoGenerationRequest {
  prompt: string;
  duration: number;
  style: string;
  quality: string;
}

interface VideoJob {
  id: string;
  userId: string;
  requestId: string;
  prompt: string;
  duration: number;
  style: string;
  quality: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  videoUrl?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VIDEO_GENERATION_CREDITS = {
  standard: 2, // 720p
  hd: 4,       // 1080p
  '4k': 8      // 4K
};

// Generate video endpoint
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    console.log("Video generation request:", req.body);
    const { prompt, duration, style, quality }: VideoGenerationRequest = req.body;

    if (!prompt || !duration || !style || !quality) {
      console.log("Missing fields validation failed:", { prompt, duration, style, quality });
      return res.status(400).json({
        error: "Missing required fields: prompt, duration, style, quality"
      });
    }

    // Check user credits
    const credits = await prismaClient.userCredit.findUnique({
      where: { userId: req.userId! }
    });

    const requiredCredits = VIDEO_GENERATION_CREDITS[quality as keyof typeof VIDEO_GENERATION_CREDITS] || 2;
    
    if ((credits?.amount ?? 0) < requiredCredits) {
      return res.status(402).json({
        error: "Insufficient credits for video generation"
      });
    }

    // Create video generation request with fal.ai
    const falRequest = await fal.queue.submit("fal-ai/stable-video", {
      input: {
        prompt: `${prompt}, ${style} style`,
        duration: duration,
        fps: quality === '4k' ? 30 : 24,
        width: quality === '4k' ? 1024 : quality === 'hd' ? 1920 : 1280,
        height: quality === '4k' ? 1024 : quality === 'hd' ? 1080 : 720,
      },
      webhookUrl: `${process.env.BACKEND_URL || 'http://localhost:8080'}/api/video/webhook`,
    });

    // Store video job in database
    const videoJob = await prismaClient.videoJob.create({
      data: {
        userId: req.userId!,
        requestId: falRequest.request_id,
        prompt,
        duration,
        style,
        quality,
        status: 'pending'
      }
    });

    // Deduct credits
    await prismaClient.userCredit.update({
      where: { userId: req.userId! },
      data: { amount: { decrement: requiredCredits } }
    });

    res.json({
      jobId: videoJob.id,
      requestId: falRequest.request_id,
      status: 'pending'
    });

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

    // If still pending/processing, try to get status from fal.ai
    if (videoJob.status === 'pending' || videoJob.status === 'processing') {
      try {
        const falStatus = await fal.queue.status("fal-ai/stable-video", {
          requestId: videoJob.requestId
        });

        // Update local status based on fal.ai status
        if (falStatus.status === 'COMPLETED') {
          const result = await fal.queue.result("fal-ai/stable-video", {
            requestId: videoJob.requestId
          });

          await prismaClient.videoJob.update({
            where: { id: jobId },
            data: {
              status: 'completed',
              videoUrl: (result.data as any).video.url,
              updatedAt: new Date()
            }
          });

          return res.json({
            status: 'completed',
            videoUrl: (result.data as any).video.url
          });
        } else if (falStatus.status === 'FAILED') {
          await prismaClient.videoJob.update({
            where: { id: jobId },
            data: {
              status: 'failed',
              error: 'Video generation failed',
              updatedAt: new Date()
            }
          });

          return res.json({
            status: 'failed',
            error: 'Video generation failed'
          });
        }
      } catch (falError) {
        console.error("Error checking fal.ai status:", falError);
      }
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

export default router;