import { Router } from 'express';
import { PrismaClient, IdeaStatus, VoteType } from '@prisma/client';
import { auth } from '@clerk/express';

const router = Router();
const prisma = new PrismaClient();

// Interface for idea submission
interface IdeaSubmissionData {
  title: string;
  description: string;
  category?: string;
  tags?: string[];
  userName?: string;
  userEmail?: string;
}

// Interface for idea update
interface IdeaUpdateData {
  status?: IdeaStatus;
  priority?: number;
  adminNotes?: string;
  category?: string;
  tags?: string[];
}

// Interface for comment creation
interface CommentData {
  content: string;
  userName?: string;
}

// GET /api/ideas - Get all ideas with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = '1',
      limit = '20',
      status,
      category,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      search
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (category) {
      where.category = category;
    }
    
    if (search) {
      where.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    // Get total count for pagination
    const total = await prisma.ideaSubmission.count({ where });

    // Get ideas with includes
    const ideas = await prisma.ideaSubmission.findMany({
      where,
      include: {
        comments: {
          orderBy: { createdAt: 'asc' }
        },
        votes: true,
        _count: {
          select: {
            comments: true,
            votes: true
          }
        }
      },
      orderBy: {
        [sortBy as string]: sortOrder as 'asc' | 'desc'
      },
      skip,
      take: limitNum
    });

    res.json({
      ideas,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Error fetching ideas:', error);
    res.status(500).json({ error: 'Failed to fetch ideas' });
  }
});

// GET /api/ideas/:id - Get specific idea
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const idea = await prisma.ideaSubmission.findUnique({
      where: { id },
      include: {
        comments: {
          orderBy: { createdAt: 'asc' }
        },
        votes: true,
        _count: {
          select: {
            comments: true,
            votes: true
          }
        }
      }
    });

    if (!idea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    res.json(idea);
  } catch (error) {
    console.error('Error fetching idea:', error);
    res.status(500).json({ error: 'Failed to fetch idea' });
  }
});

// POST /api/ideas - Submit new idea
router.post('/', auth(), async (req, res) => {
  try {
    const { title, description, category, tags, userName, userEmail }: IdeaSubmissionData = req.body;
    const userId = req.auth?.userId;

    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const idea = await prisma.ideaSubmission.create({
      data: {
        title,
        description,
        category,
        tags: tags || [],
        userId: userId || null,
        userName: !userId ? userName : undefined,
        userEmail: !userId ? userEmail : undefined
      },
      include: {
        comments: true,
        votes: true
      }
    });

    res.status(201).json(idea);
  } catch (error) {
    console.error('Error creating idea:', error);
    res.status(500).json({ error: 'Failed to create idea' });
  }
});

// PUT /api/ideas/:id - Update idea (admin only)
router.put('/:id', auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, adminNotes, category, tags }: IdeaUpdateData = req.body;
    const userId = req.auth?.userId;

    // TODO: Add admin role check here
    // For now, we'll assume all authenticated users can update
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const idea = await prisma.ideaSubmission.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(priority !== undefined && { priority }),
        ...(adminNotes !== undefined && { adminNotes }),
        ...(category && { category }),
        ...(tags && { tags })
      },
      include: {
        comments: true,
        votes: true
      }
    });

    res.json(idea);
  } catch (error) {
    console.error('Error updating idea:', error);
    res.status(500).json({ error: 'Failed to update idea' });
  }
});

// DELETE /api/ideas/:id - Delete idea (admin only)
router.delete('/:id', auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.auth?.userId;

    // TODO: Add admin role check here
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    await prisma.ideaSubmission.delete({
      where: { id }
    });

    res.json({ message: 'Idea deleted successfully' });
  } catch (error) {
    console.error('Error deleting idea:', error);
    res.status(500).json({ error: 'Failed to delete idea' });
  }
});

// POST /api/ideas/:id/comments - Add comment to idea
router.post('/:id/comments', auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const { content, userName }: CommentData = req.body;
    const userId = req.auth?.userId;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    // Check if idea exists
    const idea = await prisma.ideaSubmission.findUnique({ where: { id } });
    if (!idea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    const comment = await prisma.ideaComment.create({
      data: {
        content,
        ideaId: id,
        userId: userId || null,
        userName: !userId ? userName : undefined,
        isAdminComment: false // TODO: Set based on admin role
      }
    });

    res.status(201).json(comment);
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// POST /api/ideas/:id/vote - Vote on idea
router.post('/:id/vote', auth(), async (req, res) => {
  try {
    const { id } = req.params;
    const { voteType } = req.body;
    const userId = req.auth?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!voteType || !['UPVOTE', 'DOWNVOTE'].includes(voteType)) {
      return res.status(400).json({ error: 'Valid vote type is required' });
    }

    // Check if idea exists
    const idea = await prisma.ideaSubmission.findUnique({ where: { id } });
    if (!idea) {
      return res.status(404).json({ error: 'Idea not found' });
    }

    // Check if user already voted
    const existingVote = await prisma.ideaVote.findUnique({
      where: {
        ideaId_userId: {
          ideaId: id,
          userId: userId
        }
      }
    });

    if (existingVote) {
      // Update existing vote if different
      if (existingVote.voteType !== voteType) {
        await prisma.ideaVote.update({
          where: { id: existingVote.id },
          data: { voteType: voteType as VoteType }
        });

        // Update vote counts
        const upvoteChange = voteType === 'UPVOTE' ? 1 : -1;
        const downvoteChange = voteType === 'DOWNVOTE' ? 1 : -1;

        await prisma.ideaSubmission.update({
          where: { id },
          data: {
            upvotes: { increment: upvoteChange },
            downvotes: { increment: downvoteChange }
          }
        });
      }
    } else {
      // Create new vote
      await prisma.ideaVote.create({
        data: {
          ideaId: id,
          userId: userId,
          voteType: voteType as VoteType
        }
      });

      // Update vote counts
      const upvoteIncrement = voteType === 'UPVOTE' ? 1 : 0;
      const downvoteIncrement = voteType === 'DOWNVOTE' ? 1 : 0;

      await prisma.ideaSubmission.update({
        where: { id },
        data: {
          upvotes: { increment: upvoteIncrement },
          downvotes: { increment: downvoteIncrement }
        }
      });
    }

    // Return updated idea
    const updatedIdea = await prisma.ideaSubmission.findUnique({
      where: { id },
      include: {
        votes: true,
        _count: {
          select: {
            comments: true,
            votes: true
          }
        }
      }
    });

    res.json(updatedIdea);
  } catch (error) {
    console.error('Error voting on idea:', error);
    res.status(500).json({ error: 'Failed to vote on idea' });
  }
});

// GET /api/ideas/categories - Get all idea categories
router.get('/categories/all', async (req, res) => {
  try {
    const categories = await prisma.ideaCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' }
    });

    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// POST /api/ideas/categories - Create new category (admin only)
router.post('/categories', auth(), async (req, res) => {
  try {
    const { name, description, color, icon, sortOrder } = req.body;
    const userId = req.auth?.userId;

    // TODO: Add admin role check here
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!name) {
      return res.status(400).json({ error: 'Category name is required' });
    }

    const category = await prisma.ideaCategory.create({
      data: {
        name,
        description,
        color,
        icon,
        sortOrder: sortOrder || 0
      }
    });

    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// GET /api/ideas/stats - Get idea statistics (admin only)
router.get('/stats/overview', auth(), async (req, res) => {
  try {
    const userId = req.auth?.userId;

    // TODO: Add admin role check here
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const [total, pending, approved, rejected, implemented] = await Promise.all([
      prisma.ideaSubmission.count(),
      prisma.ideaSubmission.count({ where: { status: 'PENDING' } }),
      prisma.ideaSubmission.count({ where: { status: 'APPROVED' } }),
      prisma.ideaSubmission.count({ where: { status: 'REJECTED' } }),
      prisma.ideaSubmission.count({ where: { status: 'IMPLEMENTED' } })
    ]);

    // Get ideas by category
    const categoryStats = await prisma.ideaSubmission.groupBy({
      by: ['category'],
      _count: {
        id: true
      },
      where: {
        category: { not: null }
      }
    });

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentIdeas = await prisma.ideaSubmission.count({
      where: {
        createdAt: {
          gte: thirtyDaysAgo
        }
      }
    });

    res.json({
      total,
      byStatus: {
        pending,
        approved,
        rejected,
        implemented
      },
      byCategory: categoryStats.map(stat => ({
        category: stat.category,
        count: stat._count.id
      })),
      recentActivity: {
        last30Days: recentIdeas
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
