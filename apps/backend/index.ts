import { fal } from "@fal-ai/client";
import express from "express";
import {
  TrainModel,
  GenerateImage,
  GenerateImagesFromPack,
} from "common/types";
import { prismaClient } from "db";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { FalAIModel } from "./models/FalAIModel";
import cors from "cors";
import { authMiddleware } from "./middleware";
import dotenv from "dotenv";

// Configure environment variables
dotenv.config();

// Configure FAL AI client
fal.config({
  credentials: process.env.FAL_KEY,
});

import paymentRoutes from "./routes/payment.routes";
import { router as webhookRouter } from "./routes/webhook.routes";
import analyticsRoutes from "./routes/analytics.routes";
import billingRoutes from "./routes/billing.routes";
import filesRoutes from "./routes/files.routes";
import projectsRoutes from "./routes/projects.routes";
import photopacksRoutes from "./routes/photopacks.routes";
import videoRoutes from "./routes/video.routes";
import textToVideoRoutes from "./routes/text-to-video.routes";
import templatesRoutes from "./routes/templates.routes";
import professionalRoutes from "./routes/professional.routes";
import uploadRoutes from "./routes/upload.routes";

// Import FAL AI Poller
const { poller } = require("./fal-ai-poller.js");

const IMAGE_GEN_CREDITS = 1;
const TRAIN_MODEL_CREDITS = 20;

dotenv.config();

const PORT = process.env.PORT || 8080;

const falAiModel = new FalAIModel();

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || '',
    secretAccessKey: process.env.S3_SECRET_KEY || '',
  },
  endpoint: process.env.ENDPOINT,
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.BUCKET_NAME || '';

const app = express();
app.use(
  cors({
    origin: ["https://photo.100xdevs.com", "http://localhost:3000"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-amz-*", "X-Amz-*", "Access-Control-Allow-Origin"],
  })
);
app.use(express.json());
// Serve static files from web public directory
app.use(express.static("../web/public"));
// Removed binary data handling for ZIP uploads since we're using direct upload

// Pre-signed URL endpoint for client-side uploads
app.get("/pre-signed-url", authMiddleware, async (req, res) => {
  try {
    const key = `models/${Date.now()}_${Math.random()}.zip`;
    
    console.log("Generating pre-signed URL for user:", req.userId, "key:", key);

    const uploadUrl = S3Client.presign(key, {
      method: "PUT",
      accessKeyId: process.env.S3_ACCESS_KEY,
      secretAccessKey: process.env.S3_SECRET_KEY,
      endpoint: process.env.ENDPOINT,
      bucket: process.env.BUCKET_NAME,
      expiresIn: 60 * 15, // 15 minutes
      headers: {
        'Content-Type': 'application/zip',
      },
    });

    console.log("Generated pre-signed URL:", uploadUrl);

    res.json({
      url: uploadUrl,
      key,
    });
  } catch (error) {
    console.error("Pre-signed URL generation error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate pre-signed URL"
    });
  }
});

app.post("/upload-zip", authMiddleware, express.raw({ type: 'application/zip', limit: '100mb' }), async (req, res) => {
  try {
    const key = `models/${Date.now()}_${Math.random()}.zip`;
    
    console.log("Uploading ZIP for user:", req.userId, "key:", key, "size:", req.body.length);

    // Upload directly to R2 using AWS SDK
    const putCommand = new PutObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
      Body: req.body,
      ContentType: 'application/zip',
    });

    await s3Client.send(putCommand);

    console.log("Successfully uploaded ZIP to R2:", key);

    // Return the public URL for Fal AI access
    const publicUrl = `https://pub-b31812104afc46efa1355882692ea7dc.r2.dev/${key}`;

    res.json({
      success: true,
      key,
      url: publicUrl,
    });
  } catch (error) {
    console.error("ZIP upload error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Failed to upload ZIP"
    });
  }
});



// Endpoint to serve uploaded files
app.get("/files/*", async (req, res) => {
  try {
    const filePath = req.params[0]; // Get the full path after /files/

    console.log("Serving file:", filePath);

    // Use the public R2 development URL for direct access
    const publicUrl = `https://pub-b31812104afc46efa1355882692ea7dc.r2.dev/${filePath}`;

    console.log("Redirecting to public URL:", publicUrl);

    // Redirect to the public URL
    res.redirect(publicUrl);

  } catch (error) {
    console.error("Error serving file:", error);
    res.status(500).json({ error: "Failed to serve file" });
  }
});

app.post("/ai/training", authMiddleware, async (req, res) => {
  try {
    console.log("Training request received:", JSON.stringify(req.body, null, 2));
    console.log("User ID:", req.userId);

    const parsedBody = TrainModel.safeParse(req.body);
    if (!parsedBody.success) {
      console.error("Validation failed:", parsedBody.error);
      res.status(411).json({
        message: "Input incorrect",
        error: parsedBody.error,
      });
      return;
    }

    // Check if the user has enough credits
    console.log("Checking user credits...");
    let credits = await prismaClient.userCredit.findUnique({
      where: {
        userId: req.userId!,
      },
    });

    // If user doesn't have a credit record, create one with initial credits
    if (!credits) {
      console.log("Creating initial credits for new user");
      credits = await prismaClient.userCredit.create({
        data: {
          userId: req.userId!,
          amount: 100, // Give new users 100 credits
        },
      });
    }

    if ((credits?.amount ?? 0) < TRAIN_MODEL_CREDITS) {
      console.log("Insufficient credits:", credits?.amount, "required:", TRAIN_MODEL_CREDITS);
      res.status(402).json({
        message: "Not enough credits",
        required: TRAIN_MODEL_CREDITS,
        available: credits?.amount ?? 0,
      });
      return;
    }

    // Ensure we're sending the public R2 URL to Fal AI
    let zipUrl = parsedBody.data.zipUrl;
    
    // Handle different URL formats that might be sent
    if (zipUrl.includes('localhost:8080/files/')) {
      // Convert localhost URL to public R2 URL
      const filePath = zipUrl.split('/files/')[1];
      zipUrl = `https://pub-b31812104afc46efa1355882692ea7dc.r2.dev/${filePath}`;
    } else if (zipUrl.includes('94731e9d6edf049d01d791a0e83633d9.r2.cloudflarestorage.com')) {
      // Convert pre-signed URL to public R2 URL
      const urlParts = zipUrl.split('?')[0]; // Remove query parameters
      const pathParts = urlParts.split('/');
      const bucketIndex = pathParts.findIndex(part => part.includes('r2.cloudflarestorage.com'));
      if (bucketIndex !== -1 && pathParts.length > bucketIndex + 2) {
        // Extract the key (everything after the bucket name)
        const key = pathParts.slice(bucketIndex + 2).join('/');
        zipUrl = `https://pub-b31812104afc46efa1355882692ea7dc.r2.dev/${key}`;
      }
    }

    console.log("Validation passed, calling falAiModel.trainModel...");
    console.log("Sending ZIP URL to Fal AI:", zipUrl);
    
    let request_id, response_url;
    try {
      const result = await falAiModel.trainModel(
        zipUrl,
        parsedBody.data.name
      );
      request_id = result.request_id;
      response_url = result.response_url;
      console.log("FAL AI response:", { request_id, response_url });
    } catch (falError) {
      console.error("Fal.ai API error:", falError);
      res.status(503).json({
        message: "Training service temporarily unavailable",
        error: falError instanceof Error ? falError.message : "Fal.ai API error",
      });
      return;
    }

    console.log("Creating model in database...");
    const data = await prismaClient.model.create({
      data: {
        name: parsedBody.data.name,
        type: parsedBody.data.type,
        age: parsedBody.data.age,
        ethinicity: parsedBody.data.ethinicity,
        eyeColor: parsedBody.data.eyeColor,
        bald: parsedBody.data.bald,
        userId: req.userId!,
        zipUrl: parsedBody.data.zipUrl,
        falAiRequestId: request_id,
      },
    });
    console.log("Model created successfully:", data.id);

    // Deduct credits after successful model creation
    console.log("Deducting credits...");
    await prismaClient.userCredit.update({
      where: { userId: req.userId! },
      data: { amount: { decrement: TRAIN_MODEL_CREDITS } }
    });

    res.json({
      modelId: data.id,
    });
  } catch (error) {
    console.error("Error in /ai/training:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : "No stack trace");
    res.status(500).json({
      message: "Training failed",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

app.post("/ai/generate", authMiddleware, async (req, res) => {
  const parsedBody = GenerateImage.safeParse(req.body);

  if (!parsedBody.success) {
    res.status(411).json({});
    return;
  }

  const model = await prismaClient.model.findUnique({
    where: {
      id: parsedBody.data.modelId,
    },
  });

  if (!model) {
    res.status(404).json({
      message: "Model not found",
    });
    return;
  }

  if (!model.tensorPath) {
    res.status(400).json({
      message: "Model is not ready yet. Please wait for training to complete.",
      status: model.trainingStatus,
      modelId: model.id,
    });
    return;
  }
  // check if the user has enough credits
  const credits = await prismaClient.userCredit.findUnique({
    where: {
      userId: req.userId!,
    },
  });

  if ((credits?.amount ?? 0) < IMAGE_GEN_CREDITS) {
    res.status(411).json({
      message: "Not enough credits",
    });
    return;
  }

  let request_id, response_url;
  try {
    const result = await falAiModel.generateImage(
      parsedBody.data.prompt,
      model.tensorPath
    );
    request_id = result.request_id;
    response_url = result.response_url;
  } catch (falError) {
    console.error("Fal.ai API error:", falError);
    res.status(503).json({
      message: "Image generation service temporarily unavailable",
      error: falError instanceof Error ? falError.message : "Fal.ai API error",
    });
    return;
  }

  const data = await prismaClient.outputImages.create({
    data: {
      prompt: parsedBody.data.prompt,
      userId: req.userId!,
      modelId: parsedBody.data.modelId,
      imageUrl: "",
      falAiRequestId: request_id,
    },
  });

  await prismaClient.userCredit.update({
    where: {
      userId: req.userId!,
    },
    data: {
      amount: { decrement: IMAGE_GEN_CREDITS },
    },
  });

  res.json({
    imageId: data.id,
  });
});

app.post("/pack/generate", authMiddleware, async (req, res) => {
  const parsedBody = GenerateImagesFromPack.safeParse(req.body);

  if (!parsedBody.success) {
    res.status(411).json({
      message: "Input incorrect",
    });
    return;
  }

  const prompts = await prismaClient.packPrompts.findMany({
    where: {
      packId: parsedBody.data.packId,
    },
  });

  const model = await prismaClient.model.findFirst({
    where: {
      id: parsedBody.data.modelId,
    },
  });

  if (!model) {
    res.status(404).json({
      message: "Model not found",
    });
    return;
  }

  if (!model.tensorPath) {
    res.status(400).json({
      message: "Model is not ready yet. Please wait for training to complete.",
      status: model.trainingStatus,
      modelId: model.id,
    });
    return;
  }

  // check if the user has enough credits
  const credits = await prismaClient.userCredit.findUnique({
    where: {
      userId: req.userId!,
    },
  });

  if ((credits?.amount ?? 0) < IMAGE_GEN_CREDITS * prompts.length) {
    res.status(411).json({
      message: "Not enough credits",
    });
    return;
  }

  let requestIds: { request_id: string }[];
  try {
    requestIds = await Promise.all(
      prompts.map((prompt) =>
        falAiModel.generateImage(prompt.prompt, model.tensorPath!)
      )
    );
  } catch (falError) {
    console.error("Fal.ai API error:", falError);
    const errorMessage = falError instanceof Error ? falError.message : "Fal.ai API error";
    
    // Check if it's a balance exhaustion error
    if (errorMessage.includes("Exhausted balance") || errorMessage.includes("User is locked")) {
      res.status(402).json({
        message: "AI service balance exhausted. Please contact support to add more credits.",
        error: "BALANCE_EXHAUSTED",
      });
    } else {
      res.status(503).json({
        message: "Image generation service temporarily unavailable",
        error: errorMessage,
      });
    }
    return;
  }

  const images = await prismaClient.outputImages.createManyAndReturn({
    data: prompts.map((prompt, index) => ({
      prompt: prompt.prompt,
      userId: req.userId!,
      modelId: parsedBody.data.modelId,
      imageUrl: "",
      falAiRequestId: requestIds[index].request_id,
    })),
  });

  await prismaClient.userCredit.update({
    where: {
      userId: req.userId!,
    },
    data: {
      amount: { decrement: IMAGE_GEN_CREDITS * prompts.length },
    },
  });

  res.json({
    images: images.map((image) => image.id),
  });
});

app.get("/pack/bulk", async (req, res) => {
  const packs = await prismaClient.packs.findMany({});

  res.json({
    packs,
  });
});

app.get("/image/bulk", authMiddleware, async (req, res) => {
  const ids = req.query.ids as string[];
  const limit = (req.query.limit as string) ?? "100";
  const offset = (req.query.offset as string) ?? "0";

  const whereCondition: any = {
    userId: req.userId!,
  };

  // If IDs are provided, filter by them, otherwise get all user images
  if (ids && ids.length > 0) {
    whereCondition.id = { in: ids };
    whereCondition.status = { not: "Failed" };
  }

  const imagesData = await prismaClient.outputImages.findMany({
    where: whereCondition,
    orderBy: {
      createdAt: "desc",
    },
    skip: parseInt(offset),
    take: parseInt(limit),
    select: {
      id: true,
      prompt: true,
      imageUrl: true,
      status: true,
      createdAt: true,
      modelId: true,
      falAiRequestId: true,
    },
  });

  res.json({
    images: imagesData,
  });
});

app.get("/models", authMiddleware, async (req, res) => {
  const models = await prismaClient.model.findMany({
    where: {
      OR: [{ userId: req.userId }, { open: true }],
    },
  });

  res.json({
    models,
  });
});

app.get("/models/debug", authMiddleware, async (req, res) => {
  const models = await prismaClient.model.findMany({
    where: {
      userId: req.userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  console.log("Debug - User models:", JSON.stringify(models, null, 2));

  res.json({
    models,
    count: models.length,
  });
});

app.post("/models/force-update/:modelId", authMiddleware, async (req, res) => {
  try {
    const { modelId } = req.params;
    
    const model = await prismaClient.model.findFirst({
      where: {
        id: modelId,
        userId: req.userId,
      },
    });

    if (!model) {
      res.status(404).json({ message: "Model not found" });
      return;
    }

    if (!model.falAiRequestId) {
      res.status(400).json({ message: "No Fal AI request ID found" });
      return;
    }

    console.log("Force updating model:", modelId, "with requestId:", model.falAiRequestId);

    // Fetch result from fal.ai
    let result, resultData;
    try {
      result = await fal.queue.result("fal-ai/flux-lora-fast-training", {
        requestId: model.falAiRequestId,
      });
      console.log("Fal.ai result:", result);
      resultData = result.data as any;
    } catch (falError) {
      console.error("Fal.ai API error:", falError);
      res.status(503).json({
        message: "Fal.ai service temporarily unavailable",
        error: falError instanceof Error ? falError.message : "Fal.ai API error",
      });
      return;
    }
    
    if (resultData.diffusers_lora_file && resultData.diffusers_lora_file.url) {
      const loraUrl = resultData.diffusers_lora_file.url;
      
      // Generate preview image
      console.log("Generating preview image with lora URL:", loraUrl);
      let imageUrl;
      try {
        const result = await falAiModel.generateImageSync(loraUrl);
        imageUrl = result.imageUrl;
      } catch (falError) {
        console.error("Fal.ai API error when generating preview:", falError);
        res.status(503).json({
          message: "Preview generation failed",
          error: falError instanceof Error ? falError.message : "Fal.ai API error",
        });
        return;
      }

      // Update the model
      await prismaClient.model.update({
        where: { id: modelId },
        data: {
          trainingStatus: "Generated",
          tensorPath: loraUrl,
          thumbnail: imageUrl,
        },
      });

      res.json({
        message: "Model updated successfully",
        tensorPath: loraUrl,
        thumbnail: imageUrl,
      });
    } else {
      res.status(400).json({
        message: "Training not complete or failed",
        result: resultData,
      });
    }
  } catch (error) {
    console.error("Error force updating model:", error);
    res.status(500).json({
      message: "Failed to update model",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

app.post("/fal-ai/webhook/train", async (req, res) => {
  console.log("====================Received training webhook====================");
  console.log("Received training webhook:", req.body);
  const requestId = req.body.request_id as string;

  // First find the model to get the userId
  const model = await prismaClient.model.findFirst({
    where: {
      falAiRequestId: requestId,
    },
  });

  console.log("Found model:", model);

  if (!model) {
    console.error("No model found for requestId:", requestId);
    res.status(404).json({ message: "Model not found" });
    return;
  }

  // Handle error case
  if (req.body.status === "ERROR") {
    console.error("Training error:", req.body.error);
    await prismaClient.model.updateMany({
      where: {
        falAiRequestId: requestId,
      },
      data: {
        trainingStatus: "Failed",
      },
    });

    res.json({
      message: "Error recorded",
    });
    return;
  }

  // Check for both "COMPLETED" and "OK" status
  if (req.body.status === "COMPLETED" || req.body.status === "OK") {
    try {
      // Check if we have payload data directly in the webhook
      let loraUrl;
      if (req.body.payload && req.body.payload.diffusers_lora_file && req.body.payload.diffusers_lora_file.url) {
        // Extract directly from webhook payload
        loraUrl = req.body.payload.diffusers_lora_file.url;
        console.log("Using lora URL from webhook payload:", loraUrl);
      } else {
        // Fetch result from fal.ai if not in payload
        console.log("Fetching result from fal.ai");
        try {
          const result = await fal.queue.result("fal-ai/flux-lora-fast-training", {
            requestId,
          });
          console.log("Fal.ai result:", result);
          const resultData = result.data as any;
          loraUrl = resultData.diffusers_lora_file.url;
        } catch (falError) {
          console.error("Fal.ai API error when fetching result:", falError);
          throw falError;
        }
      }

      // check if the user has enough credits
      const credits = await prismaClient.userCredit.findUnique({
        where: {
          userId: model.userId,
        },
      });

      console.log("User credits:", credits);

      if ((credits?.amount ?? 0) < TRAIN_MODEL_CREDITS) {
        console.error("Not enough credits for user:", model.userId);
        res.status(411).json({
          message: "Not enough credits",
        });
        return;
      }

      console.log("Generating preview image with lora URL:", loraUrl);
      let imageUrl;
      try {
        const result = await falAiModel.generateImageSync(loraUrl);
        imageUrl = result.imageUrl;
      } catch (falError) {
        console.error("Fal.ai API error when generating preview:", falError);
        throw falError;
      }

      console.log("Generated preview image:", imageUrl);

      await prismaClient.model.updateMany({
        where: {
          falAiRequestId: requestId,
        },
        data: {
          trainingStatus: "Generated",
          tensorPath: loraUrl,
          thumbnail: imageUrl,
        },
      });

      await prismaClient.userCredit.update({
        where: {
          userId: model.userId,
        },
        data: {
          amount: { decrement: TRAIN_MODEL_CREDITS },
        },
      });

      console.log("Updated model and decremented credits for user:", model.userId);
    } catch (error) {
      console.error("Error processing webhook:", error);
      await prismaClient.model.updateMany({
        where: {
          falAiRequestId: requestId,
        },
        data: {
          trainingStatus: "Failed",
        },
      });
    }
  } else {
    // For any other status, keep it as Pending
    console.log("Updating model status to: Pending");
    await prismaClient.model.updateMany({
      where: {
        falAiRequestId: requestId,
      },
      data: {
        trainingStatus: "Pending",
      },
    });
  }

  res.json({
    message: "Webhook processed successfully",
  });
});

app.post("/fal-ai/webhook/image", async (req, res) => {
  console.log("fal-ai/webhook/image");
  console.log(req.body);
  // update the status of the image in the DB
  const requestId = req.body.request_id;

  if (req.body.status === "ERROR") {
    res.status(411).json({});
    prismaClient.outputImages.updateMany({
      where: {
        falAiRequestId: requestId,
      },
      data: {
        status: "Failed",
        imageUrl: req.body.payload.images[0].url,
      },
    });
    return;
  }

  await prismaClient.outputImages.updateMany({
    where: {
      falAiRequestId: requestId,
    },
    data: {
      status: "Generated",
      imageUrl: req.body.payload.images[0].url,
    },
  });

  res.json({
    message: "Webhook received",
  });
});

app.get("/model/status/:modelId", authMiddleware, async (req, res) => {
  try {
    const modelId = req.params.modelId;

    const model = await prismaClient.model.findUnique({
      where: {
        id: modelId,
        userId: req.userId,
      },
    });

    if (!model) {
      res.status(404).json({
        success: false,
        message: "Model not found",
      });
      return;
    }

    // Return basic model info with status
    res.json({
      success: true,
      model: {
        id: model.id,
        name: model.name,
        status: model.trainingStatus,
        thumbnail: model.thumbnail,
        createdAt: model.createdAt,
        updatedAt: model.updatedAt,
      },
    });
    return;
  } catch (error) {
    console.error("Error checking model status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to check model status",
    });
    return;
  }
});

app.post("/image/manual-update/:requestId", authMiddleware, async (req, res) => {
  try {
    const requestId = req.params.requestId;
    
    console.log("Manual image update requested for:", requestId);

    // Find the image by request ID
    const image = await prismaClient.outputImages.findFirst({
      where: {
        falAiRequestId: requestId,
        userId: req.userId,
      },
    });

    if (!image) {
      res.status(404).json({
        success: false,
        message: "Image not found",
      });
      return;
    }

    try {
      // Fetch result from fal.ai
      const result = await fal.queue.result("fal-ai/flux-lora", {
        requestId: requestId,
      });

      console.log("Fal.ai image result:", result);

      if (result.data && result.data.images && result.data.images.length > 0) {
        const imageUrl = result.data.images[0].url;

        // Update the image in database
        await prismaClient.outputImages.update({
          where: { id: image.id },
          data: {
            status: "Generated",
            imageUrl: imageUrl,
          },
        });

        console.log("Updated image:", image.id, "with URL:", imageUrl);

        res.json({
          success: true,
          message: "Image updated successfully",
          imageUrl: imageUrl,
        });
      } else {
        res.status(400).json({
          success: false,
          message: "Image not ready yet",
          result: result.data,
        });
      }
    } catch (falError) {
      console.error("Fal.ai API error:", falError);
      res.status(503).json({
        success: false,
        message: "Fal.ai service temporarily unavailable",
        error: falError instanceof Error ? falError.message : "Fal.ai API error",
      });
    }
  } catch (error) {
    console.error("Error updating image:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update image",
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
});

app.use("/payment", paymentRoutes);
app.use("/api/webhook", webhookRouter);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/files", filesRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/photopacks", photopacksRoutes);
app.use("/api/video", videoRoutes);
app.use("/api/text-to-video", textToVideoRoutes);
app.use("/api/templates", templatesRoutes);
app.use("/api/professional", professionalRoutes);
app.use("/api/upload", uploadRoutes);

// Global error handler to prevent crashes
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  console.error('Stack trace:', error.stack);
  // Don't crash the server, just log the error
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't crash the server, just log the error
});

// Graceful shutdown handling
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT. Gracefully shutting down...');
  try {
    await poller.stop();
    console.log('FAL AI Poller stopped');
  } catch (error) {
    console.error('Error stopping FAL AI Poller:', error);
  }
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM. Gracefully shutting down...');
  try {
    await poller.stop();
    console.log('FAL AI Poller stopped');
  } catch (error) {
    console.error('Error stopping FAL AI Poller:', error);
  }
  process.exit(0);
});

app.listen(PORT, async () => {
  console.log(`Server is running on port ${PORT}`);
  
  // Start FAL AI Poller
  try {
    await poller.start();
    console.log('FAL AI Poller started successfully');
  } catch (error) {
    console.error('Failed to start FAL AI Poller:', error);
  }
});
