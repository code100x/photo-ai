import express from "express";
import { authMiddleware } from "../middleware";
import { prismaClient } from "db";

const router = express.Router();

// Get user analytics data
router.get("/user", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    const { period = "30d" } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case "7d":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "90d":
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case "1y":
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Parallel queries for better performance
    const [
      totalProjects,
      recentProjects,
      projectsByType,
      videoJobs,
      photoPackGenerations,
      outputImages,
      models,
      favoriteProjects,
      dailyActivity
    ] = await Promise.all([
      // Total projects
      prismaClient.userProject.count({
        where: { userId }
      }),

      // Recent projects
      prismaClient.userProject.count({
        where: {
          userId,
          createdAt: { gte: startDate }
        }
      }),

      // Projects by type
      prismaClient.userProject.groupBy({
        by: ['type'],
        where: { userId },
        _count: { id: true }
      }),

      // Video jobs (including both video and text-to-video jobs)
      Promise.all([
        prismaClient.videoJob.count({
          where: {
            userId,
            status: 'completed'
          }
        }),
        prismaClient.textToVideoJob.count({
          where: {
            userId,
            status: 'completed'
          }
        })
      ]).then(([videoJobs, textVideoJobs]) => videoJobs + textVideoJobs),

      // Photo pack generations
      prismaClient.photoPackGeneration.count({
        where: { userId }
      }),

      // Output images
      prismaClient.outputImages.count({
        where: {
          userId,
          status: 'Generated'
        }
      }),

      // Models trained
      prismaClient.model.count({
        where: {
          userId,
          trainingStatus: 'Generated'
        }
      }),

      // Favorite projects
      prismaClient.userProject.count({
        where: {
          userId,
          isFavorite: true
        }
      }),

      // Daily activity for the period
      prismaClient.$queryRaw`
        SELECT 
          CAST("createdAt" AS DATE) as date,
          CAST(COUNT(*) AS TEXT) as count
        FROM "UserProject" 
        WHERE "userId" = ${userId} 
          AND "createdAt" >= ${startDate}
        GROUP BY CAST("createdAt" AS DATE)
        ORDER BY date DESC
      `
    ]);

    // Process projects by type
    const projectTypeStats = {
      photo_enhancement: 0,
      photo_pack: 0,
      video_generation: 0,
      canvas_edit: 0
    };

    projectsByType.forEach((stat: any) => {
      projectTypeStats[stat.type] = stat._count.id;
    });

    // Calculate success rates
    const [totalVideoJobs1, totalVideoJobs2] = await Promise.all([
      prismaClient.videoJob.count({ where: { userId } }),
      prismaClient.textToVideoJob.count({ where: { userId } })
    ]);
    const totalVideoJobs = totalVideoJobs1 + totalVideoJobs2;

    const totalImageGenerations = await prismaClient.outputImages.count({
      where: { userId }
    });

    const videoSuccessRate = totalVideoJobs > 0 ? (videoJobs / totalVideoJobs) * 100 : 0;
    const imageSuccessRate = totalImageGenerations > 0 ? (outputImages / totalImageGenerations) * 100 : 0;

    // Get credits information
    const credits = await prismaClient.userCredit.findUnique({
      where: { userId }
    });

    res.json({
      overview: {
        totalProjects,
        recentProjects,
        favoriteProjects,
        videosGenerated: videoJobs,
        imagesGenerated: outputImages,
        modelsTrained: models,
        photoPackGenerations,
        currentCredits: credits?.amount || 0
      },
      projectsByType: projectTypeStats,
      successRates: {
        videoGeneration: Math.round(videoSuccessRate),
        imageGeneration: Math.round(imageSuccessRate)
      },
      dailyActivity: dailyActivity || [],
      period
    });

  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch analytics"
    });
  }
});

// Get system-wide analytics (admin only)
router.get("/system", authMiddleware, async (req, res) => {
  try {
    // TODO: Add admin check
    // For now, we'll return basic system metrics
    
    const { period = "30d" } = req.query;
    
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case "7d":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "90d":
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const [
      totalUsers,
      activeUsers,
      totalProjects,
      totalVideoJobs,
      totalOutputImages,
      totalModels,
      totalPhotoPackGenerations,
      totalCreditsUsed
    ] = await Promise.all([
      // Total users (based on unique user IDs in projects)
      prismaClient.userProject.findMany({
        select: { userId: true },
        distinct: ['userId']
      }).then(users => users.length),

      // Active users in period
      prismaClient.userProject.findMany({
        where: {
          createdAt: { gte: startDate }
        },
        select: { userId: true },
        distinct: ['userId']
      }).then(users => users.length),

      // Total projects
      prismaClient.userProject.count(),

      // Total video jobs (including both video and text-to-video jobs)
      Promise.all([
        prismaClient.videoJob.count(),
        prismaClient.textToVideoJob.count()
      ]).then(([videoJobs, textVideoJobs]) => videoJobs + textVideoJobs),

      // Total output images
      prismaClient.outputImages.count(),

      // Total models
      prismaClient.model.count(),

      // Total photo pack generations
      prismaClient.photoPackGeneration.count(),

      // Total credits (sum of all user credits)
      prismaClient.userCredit.aggregate({
        _sum: { amount: true }
      }).then(result => Number(result._sum.amount || 0))
    ]);

    // Get popular photo packs with actual generation counts
    const popularPhotoPacks = await prismaClient.photoPack.findMany({
      take: 10,
      select: {
        id: true,
        name: true,
        category: true,
        popularityScore: true,
        _count: {
          select: { PhotoPackGeneration: true }
        }
      },
      orderBy: [
        { _count: { PhotoPackGeneration: 'desc' } },
        { popularityScore: 'desc' }
      ]
    });

    // Get project type distribution
    const projectsByType = await prismaClient.userProject.groupBy({
      by: ['type'],
      _count: { id: true }
    });

    const projectTypeDistribution = {
      photo_enhancement: 0,
      photo_pack: 0,
      video_generation: 0,
      canvas_edit: 0
    };

    projectsByType.forEach((stat: any) => {
      projectTypeDistribution[stat.type] = stat._count.id;
    });

    res.json({
      overview: {
        totalUsers,
        activeUsers,
        totalProjects,
        totalVideoJobs,
        totalOutputImages,
        totalModels,
        totalPhotoPackGenerations,
        totalCreditsUsed
      },
      projectTypeDistribution,
      popularPhotoPacks,
      period
    });

  } catch (error) {
    console.error("System analytics error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch system analytics"
    });
  }
});

// Get revenue analytics (admin only)
router.get("/revenue", authMiddleware, async (req, res) => {
  try {
    // TODO: Add admin check
    
    const { period = "30d" } = req.query;
    
    const now = new Date();
    let startDate: Date;
    
    switch (period) {
      case "7d":
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "90d":
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get successful transactions
    const transactions = await prismaClient.transaction.findMany({
      where: {
        status: 'SUCCESS',
        createdAt: { gte: startDate }
      },
      select: {
        amount: true,
        currency: true,
        plan: true,
        createdAt: true
      }
    });

    // Calculate revenue metrics
    const totalRevenue = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const transactionCount = transactions.length;
    const averageTransactionValue = transactionCount > 0 ? totalRevenue / transactionCount : 0;

    // Group by plan type
    const revenueByPlan = transactions.reduce((acc, tx) => {
      acc[tx.plan] = (acc[tx.plan] || 0) + tx.amount;
      return acc;
    }, {} as Record<string, number>);

    // Daily revenue
    const dailyRevenue = transactions.reduce((acc, tx) => {
      const date = tx.createdAt.toISOString().split('T')[0];
      acc[date] = (acc[date] || 0) + tx.amount;
      return acc;
    }, {} as Record<string, number>);

    res.json({
      overview: {
        totalRevenue: totalRevenue / 100, // Convert from cents
        transactionCount,
        averageTransactionValue: Math.round(averageTransactionValue) / 100
      },
      revenueByPlan: Object.entries(revenueByPlan).map(([plan, amount]) => ({
        plan,
        amount: amount / 100
      })),
      dailyRevenue: Object.entries(dailyRevenue).map(([date, amount]) => ({
        date,
        amount: amount / 100
      })).sort((a, b) => a.date.localeCompare(b.date)),
      period
    });

  } catch (error) {
    console.error("Revenue analytics error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Failed to fetch revenue analytics"
    });
  }
});

export default router;