import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// GET /api/roadmap/categories
// Returns all categories with node count
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await prisma.roadmapCategory.findMany({
      where: { isPublished: true },
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { nodes: true }
        }
      }
    });
    
    // Simplistic cache headers to simulate TTL mapping
    res.set('Cache-Control', 'public, max-age=3600'); 
    res.json(categories);
  } catch (error) {
    next(error);
  }
});

// GET /api/roadmap/categories/:slug
// Returns category + all nodes + all edges + progression
router.get('/categories/:slug', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const userId = req.user?.id;

    const category = await prisma.roadmapCategory.findUnique({
      where: { slug }
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const nodes = await prisma.roadmapNode.findMany({
      where: { categoryId: category.id, isPublished: true },
      orderBy: { order: 'asc' }
    });

    const edges = await prisma.roadmapEdge.findMany({
      where: {
        from: { categoryId: category.id }
      }
    });

    let progressMap: Record<string, string> = {};
    if (userId) {
      const progresses = await prisma.userRoadmapProgress.findMany({
        where: {
          userId,
          node: { categoryId: category.id }
        }
      });
      progressMap = progresses.reduce((acc, p) => {
        acc[p.nodeId] = p.status;
        return acc;
      }, {} as Record<string, string>);
    }

    const formattedNodes = nodes.map(node => ({
        id: node.id,
        title: node.title,
        slug: node.slug,
        description: node.description,
        type: node.type,
        difficulty: node.difficulty,
        positionX: node.positionX,
        positionY: node.positionY,
        prerequisites: node.prerequisites,
        userStatus: progressMap[node.id] || 'not_started'
    }));

    res.json({
      category,
      nodes: formattedNodes,
      edges: edges.map(e => ({ fromId: e.fromId, toId: e.toId, type: e.type }))
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/roadmap/nodes/:slug
router.get('/nodes/:slug', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const userId = req.user?.id;

    const node = await prisma.roadmapNode.findUnique({
      where: { slug },
      include: {
        category: true,
        learningTopics: {
          take: 1
        }
      }
    });

    if (!node) return res.status(404).json({ message: 'Node not found' });

    let progress = null;
    if (userId) {
      progress = await prisma.userRoadmapProgress.findUnique({
        where: {
          userId_nodeId: {
            userId,
            nodeId: node.id
          }
        }
      });
    }

    res.json({
      node,
      topic: node.learningTopics[0] || null,
      userProgress: progress || { status: 'not_started' }
    });
  } catch(error) {
    next(error);
  }
});

// POST /api/roadmap/nodes/:slug/progress
router.post('/nodes/:slug/progress', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const { status } = req.body;
    const userId = req.user.id;

    const node = await prisma.roadmapNode.findUnique({ where: { slug } });
    if (!node) return res.status(404).json({ message: 'Node not found' });

    const progress = await prisma.userRoadmapProgress.upsert({
      where: {
        userId_nodeId: { userId, nodeId: node.id }
      },
      create: {
        userId,
        nodeId: node.id,
        status,
        startedAt: status === 'in_progress' ? new Date() : undefined,
        completedAt: status === 'completed' ? new Date() : undefined
      },
      update: {
        status,
        startedAt: status === 'in_progress' ? new Date() : undefined,
        completedAt: status === 'completed' ? new Date() : undefined
      }
    });

    res.json(progress);
  } catch(error) {
    next(error);
  }
});

// GET /api/roadmap/progress
router.get('/progress', authenticateJWT, async (req: any, res, next) => {
  try {
    const progresses = await prisma.userRoadmapProgress.findMany({
      where: { userId: req.user.id },
      include: { node: true }
    });

    const grouped = progresses.reduce((acc, p) => {
      const categoryId = p.node?.categoryId;
      if (!categoryId) return acc;
      if (!acc[categoryId]) acc[categoryId] = [];
      acc[categoryId].push(p);
      return acc;
    }, {} as Record<string, any>);

    res.json(grouped);
  } catch (error) {
    next(error);
  }
});

// Admin Routes for Roadmap CRUD (requires roadmap_write scope or admin role)
import { requireContentPermission } from '../middleware/contentPermission';

router.post('/nodes', authenticateJWT, requireContentPermission('roadmap_write'), async (req: any, res, next) => {
  try {
    const { categoryId, title, slug, type, difficulty, positionX, positionY, prerequisites } = req.body;
    
    // Check if category exists
    const category = await prisma.roadmapCategory.findUnique({ where: { slug: categoryId } }); // frontend might pass slug instead of ID
    
    const actualCategoryId = category?.id || categoryId;

    const node = await prisma.roadmapNode.create({
      data: {
        categoryId: actualCategoryId,
        title,
        slug,
        type: type || 'topic',
        difficulty: difficulty || 'beginner',
        positionX: positionX || 0,
        positionY: positionY || 0,
        prerequisites: prerequisites || []
      }
    });

    // Auto-create LearningTopic + basic empty data
    await prisma.learningTopic.create({
      data: {
        nodeId: node.id,
        title: node.title,
        slug: node.slug,
        description: '',
        sections: {
          create: [
            { type: 'overview', content: { blocks: [{ type: 'paragraph', data: { text: '' } }] } },
            { type: 'theory', content: { blocks: [] } }
          ]
        }
      }
    });

    res.status(201).json(node);
  } catch (error) { next(error); }
});

router.patch('/nodes/:id', authenticateJWT, requireContentPermission('roadmap_write'), async (req: any, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    const node = await prisma.roadmapNode.update({
      where: { id },
      data: updateData
    });
    // Optional: update topic slug/title if they changed
    if (updateData.title || updateData.slug) {
      await prisma.learningTopic.updateMany({
        where: { nodeId: id },
        data: {
          ...(updateData.title && { title: updateData.title }),
          ...(updateData.slug && { slug: updateData.slug })
        }
      });
    }
    res.json(node);
  } catch (error) { next(error); }
});

router.delete('/nodes/:id', authenticateJWT, requireContentPermission('roadmap_write'), async (req: any, res, next) => {
  try {
    const { id } = req.params;
    await prisma.roadmapNode.delete({ where: { id } });
    res.json({ message: 'Deleted' });
  } catch (error) { next(error); }
});

router.post('/edges', authenticateJWT, requireContentPermission('roadmap_write'), async (req: any, res, next) => {
  try {
    const { fromId, toId, type } = req.body;
    
    // Check if both nodes exist
    const from = await prisma.roadmapNode.findUnique({ where: { id: fromId } });
    const to = await prisma.roadmapNode.findUnique({ where: { id: toId } });
    
    if (!from || !to) {
      return res.status(404).json({ message: 'Source or target node not found' });
    }

    const edge = await prisma.roadmapEdge.create({
      data: {
        fromId,
        toId,
        type: type || 'required'
      }
    });
    res.status(201).json(edge);
  } catch (error) { next(error); }
});

router.delete('/edges/:fromId/:toId', authenticateJWT, requireContentPermission('roadmap_write'), async (req: any, res, next) => {
  try {
    const { fromId, toId } = req.params;
    await prisma.roadmapEdge.delete({ 
      where: { 
        fromId_toId: { fromId, toId }
      } 
    });
    res.json({ message: 'Deleted' });
  } catch (error) { next(error); }
});

export default router;
