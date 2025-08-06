import express from "express";
import { authMiddleware } from "../middleware";
import { prismaClient } from "db";

const router = express.Router();

// Get user's projects with filtering and search
router.get("/", authMiddleware, async (req, res) => {
  try {
    console.log("Projects route called with query:", req.query);
    console.log("User ID:", req.userId);
    
    const {
      type,
      search,
      limit = "20",
      offset = "0",
      favorites = "false"
    } = req.query;

    const where: any = {
      userId: req.userId!
    };

    // Filter by project type
    if (type && type !== "all") {
      where.type = type;
    }

    // Filter by favorites
    if (favorites === "true") {
      where.isFavorite = true;
    }

    // Search functionality
    if (search) {
      where.title = {
        contains: search as string,
        mode: 'insensitive'
      };
    }

    console.log("Executing query with where:", where);
    
    const projects = await prismaClient.userProject.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    console.log("Found projects:", projects.length);

    const totalCount = await prismaClient.userProject.count({ where });

    res.json({
      projects,
      totalCount,
      hasMore: totalCount > parseInt(offset as string) + projects.length
    });

  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch projects"
    });
  }
});

// Create a new project
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      title,
      type,
      originalImageUrl,
      resultImageUrl,
      resultVideoUrl,
      settings = {},
      metadata = {}
    } = req.body;

    if (!title || !type) {
      return res.status(400).json({
        error: "Title and type are required"
      });
    }

    const project = await prismaClient.userProject.create({
      data: {
        userId: req.userId!,
        title,
        type,
        originalImageUrl,
        resultImageUrl,
        resultVideoUrl,
        settings,
        metadata
      }
    });

    res.json({ project });

  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to create project"
    });
  }
});

// Update project (mainly for favorites)
router.patch("/:projectId", authMiddleware, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { isFavorite, title } = req.body;

    // Verify project belongs to user
    const existingProject = await prismaClient.userProject.findFirst({
      where: {
        id: projectId,
        userId: req.userId!
      }
    });

    if (!existingProject) {
      return res.status(404).json({ error: "Project not found" });
    }

    const updateData: any = {};
    if (typeof isFavorite === 'boolean') {
      updateData.isFavorite = isFavorite;
    }
    if (title) {
      updateData.title = title;
    }

    const updatedProject = await prismaClient.userProject.update({
      where: { id: projectId },
      data: updateData
    });

    res.json({ project: updatedProject });

  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to update project"
    });
  }
});

// Delete project
router.delete("/:projectId", authMiddleware, async (req, res) => {
  try {
    const { projectId } = req.params;

    // Verify project belongs to user
    const existingProject = await prismaClient.userProject.findFirst({
      where: {
        id: projectId,
        userId: req.userId!
      }
    });

    if (!existingProject) {
      return res.status(404).json({ error: "Project not found" });
    }

    await prismaClient.userProject.delete({
      where: { id: projectId }
    });

    res.json({ message: "Project deleted successfully" });

  } catch (error) {
    console.error("Error deleting project:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to delete project"
    });
  }
});

// Get project statistics
router.get("/stats", authMiddleware, async (req, res) => {
  try {
    console.log("Stats route called for user:", req.userId);
    const userId = req.userId!;

    const stats = await prismaClient.userProject.groupBy({
      by: ['type'],
      where: { userId },
      _count: {
        id: true
      }
    });

    const totalProjects = await prismaClient.userProject.count({
      where: { userId }
    });

    const favoriteProjects = await prismaClient.userProject.count({
      where: {
        userId,
        isFavorite: true
      }
    });

    const recentProjects = await prismaClient.userProject.count({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    });

    res.json({
      totalProjects,
      favoriteProjects,
      recentProjects,
      projectsByType: stats.reduce((acc, stat) => {
        acc[stat.type] = stat._count.id;
        return acc;
      }, {} as Record<string, number>)
    });

  } catch (error) {
    console.error("Error fetching project stats:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch project statistics"
    });
  }
});

export default router;