import { prismaClient } from "db";
import { Router } from "express";
import { Webhook } from "svix";
import crypto from "crypto";

export const router = Router();

/**
 * Middleware to verify Fal.AI webhook signatures
 */
const verifyFalAIWebhook = (req: any, res: any, next: any) => {
  const FAL_WEBHOOK_SECRET = process.env.FAL_WEBHOOK_SECRET;

  if (!FAL_WEBHOOK_SECRET) {
    console.error("Error: Please add FAL_WEBHOOK_SECRET to .env");
    res.status(500).json({
      success: false,
      message: "Webhook secret not configured",
    });
    return;
  }

  // Get signature from headers (Fal.AI might send it as x-fal-signature or similar)
  const signature = req.headers["x-fal-signature"] || req.headers["x-signature"];
  
  if (!signature) {
    console.error("Error: Missing webhook signature");
    res.status(401).json({
      success: false,
      message: "Missing webhook signature",
    });
    return;
  }

  // Create HMAC hash of the payload
  const payload = JSON.stringify(req.body);
  const hmac = crypto.createHmac("sha256", FAL_WEBHOOK_SECRET);
  const digest = hmac.update(payload).digest("hex");

  // Compare signatures
  if (signature !== digest) {
    console.error("Error: Invalid webhook signature");
    res.status(401).json({
      success: false,
      message: "Invalid webhook signature",
    });
    return;
  }

  next();
};

/**
 * POST api/webhook/clerk
 * Clerk webhook endpoint
 */
router.post("/clerk", async (req, res) => {
  const SIGNING_SECRET = process.env.SIGNING_SECRET;

  if (!SIGNING_SECRET) {
    throw new Error(
      "Error: Please add SIGNING_SECRET from Clerk Dashboard to .env"
    );
  }

  const wh = new Webhook(SIGNING_SECRET);
  const headers = req.headers;
  const payload = req.body;

  const svix_id = headers["svix-id"];
  const svix_timestamp = headers["svix-timestamp"];
  const svix_signature = headers["svix-signature"];

  if (!svix_id || !svix_timestamp || !svix_signature) {
    res.status(400).json({
      success: false,
      message: "Error: Missing svix headers",
    });
    return;
  }

  let evt: any;

  try {
    evt = wh.verify(JSON.stringify(payload), {
      "svix-id": svix_id as string,
      "svix-timestamp": svix_timestamp as string,
      "svix-signature": svix_signature as string,
    });
  } catch (err) {
    console.log("Error: Could not verify webhook:", (err as Error).message);
    res.status(400).json({
      success: false,
      message: (err as Error).message,
    });
    return;
  }

  const { id } = evt.data;
  const eventType = evt.type;

  try {
    switch (eventType) {
      case "user.created":
      case "user.updated": {
        await prismaClient.user.upsert({
          where: { clerkId: id },
          update: {
            name: `${evt.data.first_name ?? ""} ${evt.data.last_name ?? ""}`.trim(),
            email: evt.data.email_addresses[0].email_address,
            profilePicture: evt.data.profile_image_url,
          },
          create: {
            clerkId: id,
            name: `${evt.data.first_name ?? ""} ${evt.data.last_name ?? ""}`.trim(),
            email: evt.data.email_addresses[0].email_address,
            profilePicture: evt.data.profile_image_url,
          },
        });
        break;
      }

      case "user.deleted": {
        await prismaClient.user.delete({
          where: { clerkId: id },
        });
        break;
      }

      default:
        console.log(`Unhandled event type: ${eventType}`);
        break;
    }
  } catch (error) {
    console.error("Error handling webhook:", error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
    return;
  }

  res.status(200).json({ success: true, message: "Webhook received" });
  return;
});

/**
 * POST api/webhook/fal-ai/train
 * Fal.AI training webhook endpoint with signature verification
 */
router.post("/fal-ai/train", verifyFalAIWebhook, async (req, res) => {
  console.log("====================Received training webhook====================");
  console.log("Received training webhook:", req.body);
  
  res.status(200).json({ 
    success: true, 
    message: "Webhook received and verified" 
  });
  return;
});

/**
 * POST api/webhook/fal-ai/image
 * Fal.AI image generation webhook endpoint with signature verification
 */
router.post("/fal-ai/image", verifyFalAIWebhook, async (req, res) => {
  console.log("====================Received image generation webhook====================");
  console.log("Received image generation webhook:", req.body);
  
  res.status(200).json({ 
    success: true, 
    message: "Webhook received and verified" 
  });
  return;
});

export default router;
