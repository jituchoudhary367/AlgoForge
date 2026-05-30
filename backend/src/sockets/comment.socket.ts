import { Server, Socket } from 'socket.io';

export const registerCommentSocket = (io: Server) => {
  const nsp = io.of('/comments');
  nsp.on('connection', (socket: Socket) => {
    socket.on('join', (projectId) => {
      socket.join(`comments:${projectId}`);
    });
  });
};
