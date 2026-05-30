import { Server, Socket } from 'socket.io';
import * as Y from 'yjs';

const activeDocs = new Map<string, Y.Doc>();

export const registerSectionSocket = (io: Server) => {
  const nsp = io.of('/sections');

  nsp.on('connection', (socket: Socket) => {
    socket.on('section:join', ({ projectId, sectionType, userId }) => {
      const room = `project:${projectId}:section:${sectionType}`;
      socket.join(room);
      
      if (!activeDocs.has(room)) {
        activeDocs.set(room, new Y.Doc());
      }
      const doc = activeDocs.get(room)!;
      
      const stateVector = Y.encodeStateAsUpdate(doc);
      socket.emit('section:update', { update: Array.from(stateVector) });
      socket.to(room).emit('section:users', { joinedUserId: userId });
      
      socket.on('section:update', ({ update }) => {
        const uint8Update = new Uint8Array(update);
        Y.applyUpdate(doc, uint8Update);
        socket.to(room).emit('section:update', { update, userId });
      });

      socket.on('section:cursor', ({ position }) => {
        socket.to(room).emit('section:cursor', { userId, position });
      });

      socket.on('disconnect', () => {
        socket.to(room).emit('section:users', { leftUserId: userId });
      });

      socket.on('section:leave', () => {
        socket.leave(room);
        socket.to(room).emit('section:users', { leftUserId: userId });
      });
    });
  });
};
