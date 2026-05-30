import { prisma } from '../config/db';
import { Queue } from 'bullmq';
import { redis } from '../config/redis';

export const experimentQueue = new Queue('experiment_run', { connection: redis });

export class ExperimentService {
  static async createExperiment(projectId: string, userId: string, data: any) {
    const experiment = await prisma.experiment.create({
      data: {
        projectId,
        userId,
        name: data.name,
        description: data.description,
        hyperparams: data.hyperparams,
        executionType: data.executionType,
        status: 'pending'
      }
    });

    await experimentQueue.add('run', {
      experimentId: experiment.id,
      projectId,
      userId
    });

    return { ...experiment, status: 'queued' };
  }

  static async getExperiments(projectId: string) {
    return prisma.experiment.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getExperiment(projectId: string, experimentId: string) {
    return prisma.experiment.findUnique({
      where: { id: experimentId },
      include: { visualizations: true }
    });
  }

  static async deleteExperiment(projectId: string, experimentId: string, userId: string) {
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) throw new Error('Access denied');

    return prisma.experiment.delete({
      where: { id: experimentId }
    });
  }

  static async compareExperiments(projectId: string, experimentIds: string[]) {
    return prisma.experiment.findMany({
      where: { projectId, id: { in: experimentIds } },
      select: { id: true, name: true, hyperparams: true, metrics: true }
    });
  }
}
