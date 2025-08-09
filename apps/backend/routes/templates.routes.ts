import express from "express";
import { authMiddleware } from "../middleware";
import { prismaClient } from "db";

const router = express.Router();

// Create a new template
router.get("/:templateId", authMiddleware, async (req, res) => {
  try {
    const { templateId } = req.params;

    const template = await prismaClient.userTemplate.findFirst({
      where: {
        id: templateId,
        userId: req.userId!,
      },
    });

    if (!template) {
      return res.status(404).json({ error: "Template not found" });
    }

    res.json({ template });
  } catch (error) {
    console.error("Error fetching template:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch template",
    });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      title,
      templateData,
      layers,
      thumbnail
    } = req.body;

    if (!title || !templateData) {
      return res.status(400).json({
        error: "Title and templateData are required"
      });
    }

    const template = await prismaClient.userTemplate.create({
      data: {
        userId: req.userId!,
        title,
        templateData,
        layers,
        thumbnail // Optional base64 thumbnail
      }
    });

    res.json({ template });

  } catch (error) {
    console.error("Error creating template:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create template"
    });
  }
});

// Get user's templates with filtering and search
router.get("/", authMiddleware, async (req, res) => {
  try {
    const {
      search,
      limit = "20",
      offset = "0",
    } = req.query;

    const where: any = {
      userId: req.userId!
    };

    // Search functionality
    if (search) {
      where.title = {
        contains: search as string,
        mode: 'insensitive'
      };
    }
    
    const templates = await prismaClient.userTemplate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    const totalCount = await prismaClient.userTemplate.count({ where });

    res.json({
      templates,
      totalCount,
      hasMore: totalCount > parseInt(offset as string) + templates.length
    });

  } catch (error) {
    console.error("Error fetching templates:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch templates"
    });
  }
});

// Update template
router.patch("/:templateId", authMiddleware, async (req, res) => {
  try {
    const { templateId } = req.params;
    const { title, templateData, layers } = req.body;

    // Verify template belongs to user
    const existingTemplate = await prismaClient.userTemplate.findFirst({
      where: {
        id: templateId,
        userId: req.userId!
      }
    });

    if (!existingTemplate) {
      return res.status(404).json({ error: "Template not found" });
    }

    const updateData: any = {};
    if (title) {
      updateData.title = title;
    }
    if (templateData) {
      updateData.templateData = templateData;
    }
    if (layers) {
      updateData.layers = layers;
    }

    const updatedTemplate = await prismaClient.userTemplate.update({
      where: { id: templateId },
      data: updateData
    });

    res.json({ template: updatedTemplate });

  } catch (error) {
    console.error("Error updating template:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to update template"
    });
  }
});

// Delete template
router.delete("/:templateId", authMiddleware, async (req, res) => {
  try {
    const { templateId } = req.params;

    // Verify template belongs to user
    const existingTemplate = await prismaClient.userTemplate.findFirst({
      where: {
        id: templateId,
        userId: req.userId!
      }
    });

    if (!existingTemplate) {
      return res.status(404).json({ error: "Template not found" });
    }

    await prismaClient.userTemplate.delete({
      where: { id: templateId }
    });

    res.json({ message: "Template deleted successfully" });

  } catch (error) {
    console.error("Error deleting template:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to delete template"
    });
  }
});

export default router;