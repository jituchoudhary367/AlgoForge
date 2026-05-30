import { prisma } from '../config/db';
import { generateRandomToken } from '../utils/crypto';
import { sendEmail } from './email.service';

export class CollaborationService {
  static async invite(projectId: string, inviterId: string, email: string, role: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== inviterId) throw new Error('Access denied');

    const targetUser = await prisma.user.findUnique({ where: { email } });
    const token = generateRandomToken(32);

    await prisma.projectCollaborator.create({
      data: {
        projectId,
        userId: targetUser?.id,
        role,
        invitedBy: inviterId,
        status: 'pending',
        inviteToken: token,
        inviteEmail: targetUser ? null : email
      }
    });

    const link = `${process.env.FRONTEND_URL}/invite/accept?token=${token}`;
    await sendEmail(email, `You have been invited to collaborate on ${project.title}`, `<a href="${link}">Accept Invite</a>`);

    return { message: 'Invite sent' };
  }

  static async acceptInvite(token: string, userId: string) {
    const collab = await prisma.projectCollaborator.findUnique({ where: { inviteToken: token } });
    if (!collab || collab.status !== 'pending') throw new Error('Invalid or expired token');

    return prisma.projectCollaborator.update({
      where: { id: collab.id },
      data: { status: 'accepted', acceptedAt: new Date(), userId, inviteToken: null }
    });
  }

  static async getCollaborators(projectId: string) {
    return prisma.projectCollaborator.findMany({
      where: { projectId },
      include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } }
    });
  }

  static async removeCollaborator(projectId: string, targetUserId: string, requestingUserId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || (project.userId !== requestingUserId && targetUserId !== requestingUserId)) {
      throw new Error('Access denied');
    }

    const collab = await prisma.projectCollaborator.findUnique({
      where: { projectId_userId: { projectId, userId: targetUserId } }
    });

    if (collab) {
      await prisma.projectCollaborator.delete({ where: { id: collab.id } });
    }
  }

  static async getPendingChanges(projectId: string) {
    return prisma.pendingChange.findMany({
      where: { projectId, status: 'pending' },
      include: { proposedBy: { select: { name: true, avatarUrl: true } } }
    });
  }

  static async approveChange(changeId: string, reviewerId: string) {
    const change = await prisma.pendingChange.findUnique({ where: { id: changeId }, include: { project: true } });
    if (!change || change.project.userId !== reviewerId) throw new Error('Access denied');

    if (change.sectionId) {
      const section = await prisma.projectSection.update({
        where: { id: change.sectionId },
        data: { content: change.proposedContent as any, version: { increment: 1 } }
      });

      await prisma.sectionVersion.create({
        data: {
          sectionId: section.id,
          projectId: change.projectId,
          versionNumber: section.version,
          content: change.proposedContent as any,
          createdBy: change.proposedById,
          message: 'Approved change'
        }
      });
    }

    return prisma.pendingChange.update({
      where: { id: changeId },
      data: { status: 'approved', reviewedById: reviewerId, reviewedAt: new Date() }
    });
  }
}
