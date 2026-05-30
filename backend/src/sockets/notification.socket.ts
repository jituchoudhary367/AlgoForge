import { Server, Socket } from 'socket.io';

export const registerNotificationSocket = (io: Server) => {
  const nsp = io.of('/notifications');
  nsp.on('connection', (socket: Socket) => {
    socket.on('join', (userId) => {
      socket.join(`user:${userId}`);
    });
  });
};
