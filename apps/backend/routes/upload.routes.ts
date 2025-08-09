import express from "express";
import { authMiddleware } from "../middleware";
import { fal } from "@fal-ai/client";
import multer from "multer";

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check if the file is an image
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Upload image endpoint
router.post("/image", authMiddleware, upload.single('image'), async (req, res) => {
  try {
    console.log("Image upload request received");
    
    if (!req.file) {
      return res.status(400).json({
        error: "No image file provided"
      });
    }

    // Upload to FAL AI storage
    // Create a proper File object for FAL AI upload
    const file = new File([req.file.buffer], req.file.originalname, {
      type: req.file.mimetype
    });

    console.log("Uploading to FAL AI storage:", {
      filename: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    });

    const url = await fal.storage.upload(file);
    
    console.log("Successfully uploaded to FAL AI storage:", url);

    res.json({
      url: url,
      filename: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });

  } catch (error) {
    console.error("Image upload error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Image upload failed"
    });
  }
});

export default router;