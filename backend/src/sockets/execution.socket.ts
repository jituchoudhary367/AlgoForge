import { Server, Socket } from 'socket.io';
import { ExecutionService } from '../services/execution.service';

export const registerExecutionSocket = (io: Server) => {
  const nsp = io.of('/execution');
  nsp.on('connection', (socket: Socket) => {
    socket.on('execution:join', ({ projectId }) => {
      socket.join(`execution:${projectId}`);
    });
    // Fallback for older format if present
    socket.on('join', (projectId) => {
      socket.join(`execution:${projectId}`);
    });
    
    socket.on('execution:leave', ({ projectId }) => {
      socket.leave(`execution:${projectId}`);
    });

    socket.on('execution:run', async ({ projectId, code, language }) => {
      const room = `execution:${projectId}`;
      nsp.to(room).emit('execution:started');
      try {
        const result = await ExecutionService.executeInline(projectId, code, language);
        if (result.stdout) result.stdout.split('\n').forEach((l: string) => l && nsp.to(room).emit('execution:stdout', { line: l }));
        if (result.stderr) result.stderr.split('\n').forEach((l: string) => l && nsp.to(room).emit('execution:stderr', { line: l }));
        nsp.to(room).emit('execution:done', { exitCode: result.exitCode });
      } catch (error: any) {
        nsp.to(room).emit('execution:error', { message: error.message || 'Execution failed' });
        nsp.to(room).emit('execution:done', { exitCode: 1 });
      }
    });

    socket.on('leave', (projectId) => {
      socket.leave(`execution:${projectId}`);
    });
  });
};
