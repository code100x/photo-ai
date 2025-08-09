import { Router } from "express";
import { authMiddleware } from "../middleware";
import { prismaClient } from "db";
import { z } from "zod";

const router = Router();

// Professional Profile Schema
const ProfessionalProfileSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  age: z.string(),
  gender: z.string(),
  height: z.string(),
  eyeColor: z.string(),
  hairColor: z.string(),
  skinTone: z.string(),
  bodyType: z.string(),
  ethnicity: z.string(),
  industry: z.string(),
  jobTitle: z.string(),
  experienceLevel: z.string(),
  dresscode: z.string(),
  photoStyle: z.string(),
  backgroundPreference: z.string(),
  lightingPreference: z.string(),
  posePreference: z.string(),
  glasses: z.boolean(),
  facialHair: z.string(),
  accessories: z.array(z.string()),
  clothingStyle: z.array(z.string()),
  hijab: z.boolean().optional(),
  tattoos: z.boolean().optional(),
  piercings: z.boolean().optional(),
  specialRequirements: z.string().optional(),
  brandColors: z.array(z.string()).optional(),
  logoPlacement: z.string().optional(),
});

const ProfessionalGenerationSchema = z.object({
  profile: ProfessionalProfileSchema,
  templateId: z.string(),
  numberOfImages: z.number().min(1).max(20),
  quality: z.enum(["standard", "high", "ultra"]),
  uploadedPhotos: z.array(z.string()), // URLs or file paths
});

// Create or update professional profile
router.post("/profile", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    const profileData = ProfessionalProfileSchema.parse(req.body);

    // Check if profile already exists
    const existingProfile = await prismaClient.userProfessionalProfile.findUnique({
      where: { userId }
    });

    let profile;
    if (existingProfile) {
      // Update existing profile
      profile = await prismaClient.userProfessionalProfile.update({
        where: { userId },
        data: {
          ...profileData,
          accessories: profileData.accessories,
          clothingStyle: profileData.clothingStyle,
          brandColors: profileData.brandColors || [],
          updatedAt: new Date(),
        }
      });
    } else {
      // Create new profile
      profile = await prismaClient.userProfessionalProfile.create({
        data: {
          userId,
          ...profileData,
          accessories: profileData.accessories,
          clothingStyle: profileData.clothingStyle,
          brandColors: profileData.brandColors || [],
        }
      });
    }

    res.json({ success: true, profile });
  } catch (error) {
    console.error("Error saving professional profile:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: "Invalid profile data",
        details: error.errors
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to save professional profile"
      });
    }
  }
});

// Get user's professional profile
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    
    const profile = await prismaClient.userProfessionalProfile.findUnique({
      where: { userId }
    });

    res.json({ success: true, profile });
  } catch (error) {
    console.error("Error fetching professional profile:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch professional profile"
    });
  }
});

// Generate professional photos
router.post("/generate", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    const generationData = ProfessionalGenerationSchema.parse(req.body);

    // Check user credits
    const userCredit = await prismaClient.userCredit.findUnique({
      where: { userId }
    });

    const requiredCredits = generationData.numberOfImages * 2; // 2 credits per professional photo
    if (!userCredit || userCredit.amount < requiredCredits) {
      return res.status(402).json({
        success: false,
        error: "Insufficient credits",
        required: requiredCredits,
        available: userCredit?.amount || 0
      });
    }

    // Create professional generation job
    const job = await prismaClient.professionalGenerationJob.create({
      data: {
        userId,
        templateId: generationData.templateId,
        profileData: generationData.profile as any,
        numberOfImages: generationData.numberOfImages,
        quality: generationData.quality,
        uploadedPhotos: generationData.uploadedPhotos,
        status: "processing",
        progress: 0
      }
    });

    // Deduct credits
    await prismaClient.userCredit.update({
      where: { userId },
      data: {
        amount: {
          decrement: requiredCredits
        }
      }
    });

    // Start background processing (this would integrate with Fal AI or similar service)
    // For now, we'll simulate the process
    processProfessionalGeneration(job.id);

    res.json({
      success: true,
      jobId: job.id,
      estimatedTime: "3-5 minutes",
      creditsUsed: requiredCredits
    });

  } catch (error) {
    console.error("Error starting professional photo generation:", error);
    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        error: "Invalid generation data",
        details: error.errors
      });
    } else {
      res.status(500).json({
        success: false,
        error: "Failed to start professional photo generation"
      });
    }
  }
});

// Get generation job status
router.get("/generation/:jobId", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    const { jobId } = req.params;

    const job = await prismaClient.professionalGenerationJob.findFirst({
      where: {
        id: jobId,
        userId
      }
    });

    if (!job) {
      return res.status(404).json({
        success: false,
        error: "Generation job not found"
      });
    }

    res.json({
      success: true,
      job: {
        id: job.id,
        status: job.status,
        progress: job.progress,
        generatedImages: job.generatedImages,
        error: job.error,
        createdAt: job.createdAt,
        completedAt: job.completedAt
      }
    });

  } catch (error) {
    console.error("Error fetching generation job:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch generation job status"
    });
  }
});

// Get all user's professional generations
router.get("/generations", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId!;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      prismaClient.professionalGenerationJob.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          templateId: true,
          numberOfImages: true,
          quality: true,
          status: true,
          progress: true,
          generatedImages: true,
          createdAt: true,
          completedAt: true
        }
      }),
      prismaClient.professionalGenerationJob.count({
        where: { userId }
      })
    ]);

    res.json({
      success: true,
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error("Error fetching professional generations:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch professional generations"
    });
  }
});

// Professional templates endpoint
router.get("/templates", authMiddleware, async (req, res) => {
  try {
    // For now, return static templates (in real app, would be from database)
    const templates = [
      {
        id: "business-executive",
        title: "Executive Headshot",
        category: "Business",
        description: "Professional corporate headshot with neutral background, perfect for C-suite executives",
        preview: "/templates/executive.jpg",
        tags: ["formal", "corporate", "executive", "leadership"],
        isPremium: true,
        promptTemplate: "professional business executive headshot, corporate style, neutral background, confident expression, formal business attire, studio lighting"
      },
      {
        id: "linkedin-professional",
        title: "LinkedIn Professional",
        category: "LinkedIn",
        description: "Optimized for LinkedIn profiles with approachable yet professional styling",
        preview: "/templates/linkedin.jpg",
        tags: ["linkedin", "networking", "approachable", "professional"],
        isPremium: false,
        promptTemplate: "LinkedIn professional profile photo, approachable business casual, soft lighting, confident smile, modern professional"
      },
      {
        id: "startup-founder",
        title: "Startup Founder",
        category: "Entrepreneurship",
        description: "Modern, confident look perfect for startup founders and entrepreneurs",
        preview: "/templates/startup.jpg",
        tags: ["startup", "entrepreneur", "innovative", "confident"],
        isPremium: true,
        promptTemplate: "startup founder portrait, innovative entrepreneur, confident leadership, modern casual professional, dynamic lighting"
      },
      {
        id: "consulting-expert",
        title: "Consulting Expert",
        category: "Consulting",
        description: "Authoritative and trustworthy appearance for consulting professionals",
        preview: "/templates/consulting.jpg",
        tags: ["consulting", "expert", "trustworthy", "authority"],
        isPremium: true,
        promptTemplate: "consulting expert headshot, authoritative professional, trustworthy appearance, business formal attire, confident expertise"
      }
    ];

    res.json({
      success: true,
      templates
    });

  } catch (error) {
    console.error("Error fetching professional templates:", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch professional templates"
    });
  }
});

// Background processing function (simulate Fal AI integration)
async function processProfessionalGeneration(jobId: string) {
  try {
    // Simulate processing stages
    const stages = [10, 25, 40, 60, 80, 95, 100];
    
    for (const progress of stages) {
      await new Promise(resolve => setTimeout(resolve, 30000)); // 30 seconds per stage
      
      await prismaClient.professionalGenerationJob.update({
        where: { id: jobId },
        data: { progress }
      });
    }

    // Simulate completion with mock generated images
    const mockImages = [
      "/generated/professional_1.jpg",
      "/generated/professional_2.jpg",
      "/generated/professional_3.jpg",
      "/generated/professional_4.jpg",
      "/generated/professional_5.jpg",
      "/generated/professional_6.jpg"
    ];

    await prismaClient.professionalGenerationJob.update({
      where: { id: jobId },
      data: {
        status: "completed",
        progress: 100,
        generatedImages: mockImages,
        completedAt: new Date()
      }
    });

  } catch (error) {
    console.error("Error processing professional generation:", error);
    await prismaClient.professionalGenerationJob.update({
      where: { id: jobId },
      data: {
        status: "failed",
        error: "Processing failed: " + error.message,
        completedAt: new Date()
      }
    });
  }
}

export default router;
