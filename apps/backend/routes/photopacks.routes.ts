import express from "express";
import { authMiddleware } from "../middleware";
import { prismaClient } from "db";

const router = express.Router();

// Get all photo packs (public)
router.get("/", async (req, res) => {
  try {
    const {
      category,
      search,
      premium,
      limit = "20",
      offset = "0"
    } = req.query;

    const where: any = {};

    // Filter by category
    if (category && category !== "all") {
      where.category = category;
    }

    // Filter by premium status
    if (premium !== undefined) {
      where.isPremium = premium === "true";
    }

    // Search functionality
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
        { styleKeywords: { has: search as string } }
      ];
    }

    const photoPacks = await prismaClient.photoPack.findMany({
      where,
      orderBy: { popularityScore: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
      include: {
        _count: {
          select: { PhotoPackGeneration: true }
        }
      }
    });

    const totalCount = await prismaClient.photoPack.count({ where });

    res.json({
      photoPacks,
      totalCount,
      hasMore: totalCount > parseInt(offset as string) + photoPacks.length
    });

  } catch (error) {
    console.error("Error fetching photo packs:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch photo packs"
    });
  }
});

// Get photo pack categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await prismaClient.photoPack.groupBy({
      by: ['category'],
      _count: {
        id: true
      }
    });

    res.json({
      categories: categories.map(cat => ({
        name: cat.category,
        count: cat._count.id
      }))
    });

  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch categories"
    });
  }
});

// Generate image with photo pack
router.post("/:packId/generate", authMiddleware, async (req, res) => {
  try {
    const { packId } = req.params;
    const { imageData, customPrompt } = req.body;

    if (!imageData) {
      return res.status(400).json({ error: "Image data is required" });
    }

    // Get photo pack
    const photoPack = await prismaClient.photoPack.findUnique({
      where: { id: packId }
    });

    if (!photoPack) {
      return res.status(404).json({ error: "Photo pack not found" });
    }

    // Check if user has access to premium packs
    if (photoPack.isPremium) {
      // TODO: Check user subscription status
      // For now, we'll allow all users to access premium packs
    }

    // TODO: Integrate with your AI image generation service
    // This is where you'd call your FalAI or other service
    // For now, we'll simulate the generation process
    
    const generatedImageUrl = imageData; // Placeholder - replace with actual generation

    // Save generation record
    const generation = await prismaClient.photoPackGeneration.create({
      data: {
        userId: req.userId!,
        photoPackId: packId,
        originalImageUrl: imageData,
        generatedImageUrl,
        generationSettings: {
          promptTemplate: photoPack.promptTemplate,
          styleKeywords: photoPack.styleKeywords,
          customPrompt: customPrompt || null
        }
      }
    });

    // Update popularity score
    await prismaClient.photoPack.update({
      where: { id: packId },
      data: { popularityScore: { increment: 1 } }
    });

    res.json({
      generation,
      generatedImageUrl,
      photoPack: {
        id: photoPack.id,
        name: photoPack.name,
        description: photoPack.description
      }
    });

  } catch (error) {
    console.error("Error generating with photo pack:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to generate image"
    });
  }
});

// Get user's photo pack generations
router.get("/generations", authMiddleware, async (req, res) => {
  try {
    const {
      packId,
      limit = "20",
      offset = "0"
    } = req.query;

    const where: any = {
      userId: req.userId!
    };

    if (packId) {
      where.photoPackId = packId;
    }

    const generations = await prismaClient.photoPackGeneration.findMany({
      where,
      include: {
        PhotoPack: {
          select: {
            id: true,
            name: true,
            description: true,
            category: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string)
    });

    const totalCount = await prismaClient.photoPackGeneration.count({ where });

    res.json({
      generations,
      totalCount,
      hasMore: totalCount > parseInt(offset as string) + generations.length
    });

  } catch (error) {
    console.error("Error fetching generations:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch generations"
    });
  }
});

// Admin routes (require admin authentication - implement as needed)

// Create photo pack (admin only)
router.post("/", authMiddleware, async (req, res) => {
  try {
    // TODO: Add admin check
    const {
      name,
      description,
      category,
      promptTemplate,
      styleKeywords = [],
      previewImageUrl,
      isPremium = false
    } = req.body;

    if (!name || !description || !category || !promptTemplate) {
      return res.status(400).json({
        error: "Name, description, category, and promptTemplate are required"
      });
    }

    const photoPack = await prismaClient.photoPack.create({
      data: {
        name,
        description,
        category,
        promptTemplate,
        styleKeywords,
        previewImageUrl,
        isPremium
      }
    });

    res.json({ photoPack });

  } catch (error) {
    console.error("Error creating photo pack:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create photo pack"
    });
  }
});

// Update photo pack (admin only)
router.patch("/:packId", authMiddleware, async (req, res) => {
  try {
    // TODO: Add admin check
    const { packId } = req.params;
    const updateData = req.body;

    const photoPack = await prismaClient.photoPack.update({
      where: { id: packId },
      data: updateData
    });

    res.json({ photoPack });

  } catch (error) {
    console.error("Error updating photo pack:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to update photo pack"
    });
  }
});

// Delete photo pack (admin only)
router.delete("/:packId", authMiddleware, async (req, res) => {
  try {
    // TODO: Add admin check
    const { packId } = req.params;

    await prismaClient.photoPack.delete({
      where: { id: packId }
    });

    res.json({ message: "Photo pack deleted successfully" });

  } catch (error) {
    console.error("Error deleting photo pack:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to delete photo pack"
    });
  }
});

export default router;