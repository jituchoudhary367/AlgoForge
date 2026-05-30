import { Server, Socket } from 'socket.io';

export const registerExperimentSocket = (io: Server) => {
  const nsp = io.of('/experiments');
  nsp.on('connection', (socket: Socket) => {
    socket.on('join', (projectId) => {
      socket.join(`experiments:${projectId}`);
    });
    socket.on('leave', (projectId) => {
      socket.leave(`experiments:${projectId}`);
    });
  });
};
