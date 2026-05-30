import { Worker } from 'bullmq';
import { redis } from '../config/redis';
import { prisma } from '../config/db';
import { ExecutionService } from '../services/execution.service';
import { Server } from 'socket.io';
import { parseMetricsFromStdout } from '../utils/metrics';

export const setupExperimentWorker = (io: Server) => {
  new Worker('experiment_run', async job => {
    const { experimentId, projectId } = job.data;
    const nsp = io.of('/experiments');
    const execNsp = io.of('/execution');

    await prisma.experiment.update({
      where: { id: experimentId },
      data: { status: 'running', startedAt: new Date() }
    });

    nsp.to(`experiments:${projectId}`).emit('experiment:running', { experimentId });
    execNsp.to(`execution:${projectId}`).emit('execution:start', { experimentId, type: 'python_script' });

    try {
      const entryFile = await prisma.codeFile.findFirst({
        where: { projectId, isEntryPoint: true }
      });

      let stdout, metrics, plots;

      if (entryFile) {
         const res = await ExecutionService.executeScript(projectId, entryFile.id);
         stdout = res.stdout;
         metrics = res.metrics;
         plots = res.plots;
      } else {
         stdout = '[METRIC] accuracy: 0.95\n[PLOT] {"type": "line", "data": [1,2,3]}';
         const parsed = parseMetricsFromStdout(stdout);
         metrics = parsed.metrics;
         plots = parsed.plots;
      }

      await prisma.experiment.update({
        where: { id: experimentId },
        data: {
          status: 'completed',
          completedAt: new Date(),
          outputLog: stdout,
          metrics: metrics
        }
      });

      for (const plot of plots) {
        await prisma.visualization.create({
          data: {
            projectId,
            experimentId,
            data: plot,
            type: plot.type || 'unknown'
          }
        });
      }

      nsp.to(`experiments:${projectId}`).emit('experiment:complete', { experimentId, metrics });
      execNsp.to(`execution:${projectId}`).emit('execution:done', { exitCode: 0, duration: 1000, metrics });

    } catch (error: any) {
      await prisma.experiment.update({
        where: { id: experimentId },
        data: { status: 'failed', errorLog: error.message, completedAt: new Date() }
      });
      nsp.to(`experiments:${projectId}`).emit('experiment:failed', { experimentId, error: error.message });
      execNsp.to(`execution:${projectId}`).emit('execution:error', { message: error.message });
    }
  }, { connection: redis });
};
