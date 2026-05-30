import { Server } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { redis } from './redis';
import { registerSectionSocket } from '../sockets/section.socket';
import { registerExecutionSocket } from '../sockets/execution.socket';
import { registerExperimentSocket } from '../sockets/experiment.socket';
import { registerNotificationSocket } from '../sockets/notification.socket';
import { registerCommentSocket } from '../sockets/comment.socket';

export let io: Server;

export const setupSocket = (socketIo: Server) => {
  io = socketIo;
  if (redis) {
  const pubClient = redis.duplicate();
  const subClient = redis.duplicate();

  io.adapter(createAdapter(pubClient, subClient));

  console.log('Socket.IO Redis adapter enabled');
} else {
  console.log('Socket.IO running without Redis');
}

  io.use((socket, next) => {
    // Auth checked in specific namespaces if needed
    next();
  });

  registerSectionSocket(io);
  registerExecutionSocket(io);
  registerExperimentSocket(io);
  registerNotificationSocket(io);
  registerCommentSocket(io);
};
