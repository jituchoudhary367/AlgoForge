import { prisma } from '../config/db';
import { generateUniqueSlug } from '../utils/slug';
import { io } from '../config/socket';

const DEFAULT_SECTIONS = ['overview', 'theory', 'formula', 'code', 'experiment', 'visualization', 'notes'];

const getSectionTemplate = (type: string, title: string, customText?: string) => {
  if (customText && customText.trim()) return customText;
  switch (type) {
    case 'overview': return `## ${title} Overview\n\nProvide a high-level summary of the algorithm, its use cases, and why it's important.`;
    case 'theory': return `## Theory\n\nExplain the underlying mathematical or logical concepts.\n\n### Key Concepts\n- \n- `;
    case 'formula': return `## Formulas\n\nDefine the crucial formulas here.\n\n$$ \n\n$$`;
    case 'code': return `// Implementation of ${title}\n\n// TODO: Add your code here\n`;
    case 'experiment': return `## Experiments\n\nDescribe your test cases and metrics here.`;
    case 'visualization': return `## Visualizations\n\nAdd visualization configs or descriptions here.`;
    case 'notes': return `## Notes\n\n- `;
    default: return ``;
  }
};

export class ProjectService {
  static async createProject(userId: string, data: any) {
    const slug = await generateUniqueSlug(data.title, prisma.project);
    
    const project = await prisma.project.create({
      data: {
        userId,
        slug,
        title: data.title,
        description: data.description,
        category: data.category,
        difficulty: data.difficulty,
        template: data.template,
        visibility: data.visibility,
        tags: data.tags,
        sections: {
          create: DEFAULT_SECTIONS.map(type => ({
            type,
            content: getSectionTemplate(type, data.title, data[type])
          }))
        }
      },
      include: { sections: true }
    });

    if (data.visibility === 'public') {
      const creator = await prisma.user.findUnique({ where: { id: userId } });
      const otherUsers = await prisma.user.findMany({ where: { id: { not: userId } }, select: { id: true } });
      const body = `${creator?.name || 'Someone'} published a new project: ${data.title}`;
      if (otherUsers.length > 0) {
        const notifs = otherUsers.map(u => ({
          userId: u.id,
          type: 'PROJECT_PUBLISHED',
          title: 'New Public Project',
          body: body
        }));
        await prisma.notification.createMany({ data: notifs });
        if (io) {
          otherUsers.forEach(u => {
            io.to(`user:${u.id}`).emit('notification:new', {
              id: Math.random().toString(36).substr(2, 9),
              type: 'PROJECT_PUBLISHED',
              title: 'New Public Project',
              body,
              isRead: false,
              createdAt: new Date().toISOString()
            });
          });
        }
      }
    }

    return project;
  }

  static async getProjects(userId: string, filters: any) {
    const where: any = { userId, status: 'active' };
    if (filters.category) where.category = { contains: filters.category, mode: 'insensitive' };
    if (filters.difficulty) where.difficulty = filters.difficulty;
    
    return prisma.project.findMany({
      where,
      orderBy: { updatedAt: 'desc' }
    });
  }

  static async getProjectBySlug(slug: string, userId?: string) {
    const project = await prisma.project.findUnique({
      where: { slug },
      include: {
        sections: true,
        collaborators: { include: { user: { select: { id: true, name: true, avatarUrl: true } } } },
        experiments: { take: 5, orderBy: { createdAt: 'desc' } }
      }
    });

    if (!project || project.status === 'deleted') throw new Error('Project not found');

    if (project.visibility === 'private' && project.userId !== userId) {
      const isCollaborator = project.collaborators.some(c => c.userId === userId && c.status === 'accepted');
      if (!isCollaborator) throw new Error('Access denied');
    }

    const isOwner = project.userId === userId;
    let myRole = isOwner ? 'owner' : '';
    if (!isOwner && userId) {
      const collab = project.collaborators.find(c => c.userId === userId && c.status === 'accepted');
      if (collab) myRole = collab.role;
    }

    return { ...project, isOwner, myRole };
  }

  static async updateProject(projectId: string, userId: string, data: any) {
    const project = await prisma.project.findUnique({ where: { id: projectId }, include: { collaborators: true } });
    if (!project) throw new Error('Project not found');

    const isOwner = project.userId === userId;
    const isEditor = project.collaborators.some(c => c.userId === userId && c.role === 'editor' && c.status === 'accepted');

    if (!isOwner && !isEditor) throw new Error('Access denied');
    if (!isOwner && isEditor) throw new Error('Only owners can edit project settings');

    return prisma.project.update({
      where: { id: projectId },
      data
    });
  }

  static async deleteProject(projectId: string, userId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) throw new Error('Access denied');

    await prisma.fork.deleteMany({ where: { OR: [{ originalProjectId: projectId }, { forkedProjectId: projectId }] } });
    await prisma.pendingChange.deleteMany({ where: { projectId } });
    await prisma.upvote.deleteMany({ where: { projectId } });
    await prisma.bookmark.deleteMany({ where: { projectId } });
    await prisma.project.delete({ where: { id: projectId } });

    if (io) {
      io.emit('project:deleted', { projectId });
    }

    return { message: 'Deleted' };
  }

  static async forkProject(projectId: string, userId: string) {
    const original = await prisma.project.findUnique({
      where: { id: projectId },
      include: { sections: true }
    });
    if (!original || (original.visibility === 'private' && original.userId !== userId)) {
      throw new Error('Access denied to fork');
    }

    const slug = await generateUniqueSlug(`${original.title}`, prisma.project);

    const forked = await prisma.project.create({
      data: {
        userId,
        slug,
        title: original.title,
        description: original.description,
        category: original.category,
        difficulty: original.difficulty,
        visibility: 'private',
        forkOf: original.id,
        sections: {
          create: original.sections.map(sec => ({
            type: sec.type,
            content: sec.content as any,
            version: 1
          }))
        }
      }
    });

    await prisma.project.update({
      where: { id: original.id },
      data: { forkCount: { increment: 1 } }
    });

    await prisma.fork.create({
      data: { originalProjectId: original.id, forkedProjectId: forked.id, userId }
    });

    return forked;
  }

  static async toggleUpvote(projectId: string, userId: string) {
    const existing = await prisma.upvote.findFirst({
      where: { projectId, userId }
    });

    if (existing) {
      await prisma.upvote.delete({ where: { userId_projectId: { userId, projectId } } });
      await prisma.project.update({ where: { id: projectId }, data: { upvoteCount: { decrement: 1 } } });
      return { upvoted: false };
    }

    await prisma.upvote.create({ data: { projectId, userId } });
    await prisma.project.update({ where: { id: projectId }, data: { upvoteCount: { increment: 1 } } });
    return { upvoted: true };
  }

  static async toggleBookmark(projectId: string, userId: string) {
    const existing = await prisma.bookmark.findFirst({
      where: { projectId, userId }
    });

    if (existing) {
      await prisma.bookmark.delete({ where: { userId_projectId: { userId, projectId } } });
      return { bookmarked: false };
    }

    await prisma.bookmark.create({ data: { projectId, userId } });
    return { bookmarked: true };
  }
}

