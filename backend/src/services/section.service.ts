import { prisma } from '../config/db';

export class SectionService {
  static async getSection(projectId: string, type: string) {
    return prisma.projectSection.findUnique({
      where: { projectId_type: { projectId, type } }
    });
  }

  static async updateSection(projectId: string, type: string, userId: string, content: any, message?: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { collaborators: true }
    });
    if (!project) throw new Error('Project not found');

    const isOwner = project.userId === userId;
    const isEditor = project.collaborators.some(c => c.userId === userId && c.role === 'editor' && c.status === 'accepted');

    if (!isOwner && !isEditor) throw new Error('Access denied');

    const section = await prisma.projectSection.findUnique({
      where: { projectId_type: { projectId, type } }
    });
    if (!section) throw new Error('Section not found');

    if (!isOwner && isEditor) {
      return prisma.pendingChange.create({
        data: {
          projectId,
          sectionId: section.id,
          proposedById: userId,
          changeType: 'edit',
          proposedContent: content,
          originalContent: section.content as any
        }
      });
    }

    return prisma.projectSection.update({
      where: { id: section.id },
      data: {
        content,
        version: { increment: 1 }
      }
    });
  }

  static async commitSection(projectId: string, type: string, userId: string, message: string) {
    const section = await prisma.projectSection.findUnique({
      where: { projectId_type: { projectId, type } }
    });
    if (!section) throw new Error('Section not found');

    return prisma.sectionVersion.create({
      data: {
        sectionId: section.id,
        projectId,
        versionNumber: section.version,
        content: section.content as any,
        message,
        createdBy: userId
      }
    });
  }

  static async getHistory(projectId: string, type: string) {
    const section = await prisma.projectSection.findUnique({
      where: { projectId_type: { projectId, type } }
    });
    if (!section) return [];

    return prisma.sectionVersion.findMany({
      where: { sectionId: section.id },
      orderBy: { versionNumber: 'desc' }
    });
  }

  static async revertSection(projectId: string, type: string, versionId: string, userId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) throw new Error('Only owner can revert');

    const version = await prisma.sectionVersion.findUnique({ where: { id: versionId } });
    if (!version) throw new Error('Version not found');

    const section = await prisma.projectSection.update({
      where: { projectId_type: { projectId, type } },
      data: {
        content: version.content as any,
        version: { increment: 1 }
      }
    });

    await this.commitSection(projectId, type, userId, `Reverted to v${version.versionNumber}`);
    return section;
  }
}
