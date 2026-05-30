import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { logger } from './config/logger';
import { setupSocket } from './config/socket';
import { setupWorkers } from './config/bullmq';
import './config/passport';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  }
});

setupSocket(io);
setupWorkers(io);

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
