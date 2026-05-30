import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateJWT } from '../middleware/auth';
import { requireContentPermission } from '../middleware/contentPermission';
import { ExecutionService } from '../services/execution.service';
import { io } from '../config/socket';

const router = Router();
const prisma = new PrismaClient();

// GET /api/learning/topics/:slug
router.get('/topics/:slug', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const userId = req.user?.id;

    const topic = await prisma.learningTopic.findUnique({
      where: { slug },
      include: {
        sections: true
      }
    });

    if (!topic) return res.status(404).json({ message: 'Topic not found' });

    // Transform sections array into mapped object
    const mapSections = topic.sections.reduce((acc, sec) => {
      acc[sec.type] = { content: sec.content, version: sec.version };
      return acc;
    }, {} as Record<string, { content: any, version: number }>);

    // Provide empty defaults if missing
    const SECTIONS = ['theory', 'formula', 'code', 'experiments', 'visualizations', 'notes'];
    SECTIONS.forEach(type => {
      if (!mapSections[type]) {
        mapSections[type] = { content: {}, version: 1 };
      }
    });

    let userProgress = { status: 'not_started', completedSections: [] as string[] };
    if (userId) {
      const p = await prisma.userLearningProgress.findUnique({
        where: { userId_topicId: { userId, topicId: topic.id } }
      });
      if (p) {
        userProgress = {
          status: p.status,
          completedSections: p.completedSections
        };
      }
    }

    res.json({
      topic: {
        id: topic.id,
        title: topic.title,
        slug: topic.slug,
        description: topic.description,
        difficulty: topic.difficulty,
        estimatedMinutes: topic.estimatedMinutes,
        nodeId: topic.nodeId
      },
      sections: mapSections,
      userProgress
    });
  } catch(error) {
    next(error);
  }
});

// PUT /api/learning/topics/:slug
router.put('/topics/:slug', authenticateJWT, requireContentPermission('learning_write'), async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const { description } = req.body;
    const topic = await prisma.learningTopic.update({
      where: { slug },
      data: { description }
    });
    res.json(topic);
  } catch (error) {
    next(error);
  }
});

// GET /api/learning/topics/:slug/sections/:type
router.get('/topics/:slug/sections/:type', authenticateJWT, async (req, res, next) => {
  try {
    const { slug, type } = req.params;
    
    const topic = await prisma.learningTopic.findUnique({
      where: { slug },
      include: {
        sections: {
          where: { type }
        }
      }
    });

    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    const section = topic.sections[0];
    if (!section) return res.status(404).json({ content: {}, version: 1 });

    res.json({ content: section.content, version: section.version });
  } catch(error) {
    next(error);
  }
});

// PUT /api/learning/topics/:slug/sections/:type
router.put('/topics/:slug/sections/:type', authenticateJWT, requireContentPermission('learning_write'), async (req: any, res, next) => {
  try {
    const { slug, type } = req.params;
    const { content, message } = req.body;
    
    // Auth required (admin check usually, omitted here for simplicity per instructions)
    // "Auth required (admin only for now — community content)"

    const topic = await prisma.learningTopic.findUnique({
      where: { slug }
    });
    
    if (!topic) return res.status(404).json({ message: 'Topic not found' });

    let section = await prisma.learningSection.findUnique({
      where: { topicId_type: { topicId: topic.id, type } }
    });

    if (section) {
      section = await prisma.learningSection.update({
        where: { id: section.id },
        data: {
          content,
          version: section.version + 1,
        }
      });
    } else {
      section = await prisma.learningSection.create({
        data: {
          topicId: topic.id,
          type,
          content,
          version: 1
        }
      });
    }

    // Direct save + version snapshot
    await prisma.learningSectionVersion.create({
      data: {
        sectionId: section.id,
        versionNumber: section.version,
        content,
        message: message || `Updated ${type} section`,
        createdBy: req.user.id
      }
    });

    res.json({ success: true, version: section.version });
  } catch(error) {
    next(error);
  }
});

// POST /api/learning/topics/:slug/sections/:type/commit
router.post('/topics/:slug/sections/:type/commit', authenticateJWT, requireContentPermission('learning_write'), async (req: any, res, next) => {
  try {
    const { slug, type } = req.params;
    const { message } = req.body;

    const topic = await prisma.learningTopic.findUnique({ where: { slug } });
    if (!topic) return res.status(404).json({ message: 'Topic not found' });

    const section = await prisma.learningSection.findUnique({
      where: { topicId_type: { topicId: topic.id, type } }
    });
    
    if (!section) return res.status(404).json({ message: 'Section empty' });

    await prisma.learningSectionVersion.create({
      data: {
        sectionId: section.id,
        versionNumber: section.version,
        content: section.content as any,
        message,
        createdBy: req.user.id
      }
    });

    res.json({ success: true });
  } catch(error) {
    next(error);
  }
});

// GET /api/learning/topics/:slug/sections/:type/history
router.get('/topics/:slug/sections/:type/history', authenticateJWT, async (req, res, next) => {
  try {
    const { slug, type } = req.params;
    const topic = await prisma.learningTopic.findUnique({ where: { slug } });
    if (!topic) return res.status(404).json({ message: 'Topic not found' });

    const section = await prisma.learningSection.findUnique({
      where: { topicId_type: { topicId: topic.id, type } },
      include: { versions: { orderBy: { versionNumber: 'desc' } } }
    });

    res.json(section?.versions || []);
  } catch(error) {
    next(error);
  }
});

// POST /api/learning/progress/:topicSlug
router.post('/progress/:topicSlug', authenticateJWT, async (req: any, res, next) => {
  try {
    const { topicSlug } = req.params;
    const { status, completedSections } = req.body;
    const userId = req.user.id;

    const topic = await prisma.learningTopic.findUnique({ where: { slug: topicSlug } });
    if (!topic) return res.status(404).json({ message: 'Topic not found' });

    const progress = await prisma.userLearningProgress.upsert({
      where: { userId_topicId: { userId, topicId: topic.id } },
      create: {
        userId,
        topicId: topic.id,
        status,
        completedSections,
        startedAt: new Date(),
        completedAt: status === 'completed' ? new Date() : undefined
      },
      update: {
        status,
        completedSections,
        completedAt: status === 'completed' ? new Date() : undefined
      }
    });

    // Mirror progress to the Roadmap node layer automatically
    await prisma.userRoadmapProgress.upsert({
      where: { userId_nodeId: { userId, nodeId: topic.nodeId } },
      create: {
        userId,
        nodeId: topic.nodeId,
        status,
        startedAt: new Date(),
        completedAt: status === 'completed' ? new Date() : undefined
      },
      update: {
        status,
        completedAt: status === 'completed' ? new Date() : undefined
      }
    });

    res.json(progress);
  } catch(error) {
    next(error);
  }
});

// GET /api/learning/progress
router.get('/progress', authenticateJWT, async (req: any, res, next) => {
  try {
    const progress = await prisma.userLearningProgress.findMany({
      where: { userId: req.user.id }
    });
    res.json(progress);
  } catch(error) {
    next(error);
  }
});

// POST /api/learning/topics/:slug/execute
router.post('/topics/:slug/execute', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const { code, language } = req.body;
    
    const executionNamespace = io.of('/execution');
    const room = `execution:${slug}`;
    executionNamespace.to(room).emit('execution:started');
    
    res.json({ jobId: 'exec_' + Date.now(), status: 'submitted' });

    ExecutionService.executeInline(slug, code, language)
      .then(result => {
        if (result.stdout) result.stdout.split('\n').forEach((l: string) => l && executionNamespace.to(room).emit('execution:stdout', { line: l }));
        if (result.stderr) result.stderr.split('\n').forEach((l: string) => l && executionNamespace.to(room).emit('execution:stderr', { line: l }));
        executionNamespace.to(room).emit('execution:done', { exitCode: result.exitCode });
      })
      .catch((error: any) => {
        executionNamespace.to(room).emit('execution:error', { message: error.message || 'Error occurred' });
      });

  } catch(error) {
    next(error);
  }
});

// POST /api/learning/topics/:slug/experiments
router.post('/topics/:slug/experiments', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const { name, description, hyperparams, executionType, codeSnapshot } = req.body;
    const userId = req.user.id;

    // Default workspace for learning
    let defaultProj = await prisma.project.findFirst({ where: { userId, slug: 'learning-workspace-' + userId } });
    if (!defaultProj) {
      defaultProj = await prisma.project.create({
        data: {
          userId,
          title: 'Learning Workspace',
          slug: 'learning-workspace-' + userId,
          category: 'Learning',
          difficulty: 'beginner'
        }
      });
    }

    const exp = await prisma.experiment.create({
      data: {
        projectId: defaultProj.id,
        userId,
        name,
        description,
        hyperparams: { ...hyperparams, topicSlug: slug, learningExperiment: true },
        status: 'queued',
        executionType,
      }
    });

    res.json({ experimentId: exp.id, status: 'queued' });
  } catch(error) {
    next(error);
  }
});

// GET /api/learning/topics/:slug/experiments
router.get('/topics/:slug/experiments', authenticateJWT, async (req: any, res, next) => {
  try {
    const { slug } = req.params;
    const exps = await prisma.experiment.findMany({
      where: { userId: req.user.id },
      include: {
        user: { select: { name: true, avatarUrl: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Quick filter
    const topicExps = exps.filter((e: any) => e.hyperparams?.topicSlug === slug);
    res.json(topicExps);
  } catch(error) {
    next(error);
  }
});

// DELETE /api/learning/topics/:slug/experiments/:expId
router.delete('/topics/:slug/experiments/:expId', authenticateJWT, async (req, res, next) => {
  try {
    const { expId } = req.params;
    await prisma.experiment.update({
      where: { id: expId },
      data: { status: 'deleted' }
    });
    res.json({ success: true });
  } catch(error) {
    next(error);
  }
});

// POST /api/learning/topics/:slug/notes/upload-image
router.post('/topics/:slug/notes/upload-image', authenticateJWT, requireContentPermission('learning_write'), async (req, res, next) => {
  // Mock image upload response since multer is not in this file scope.
  res.json({ url: 'https://via.placeholder.com/800x400.png?text=Learning+Image' });
});

export default router;
