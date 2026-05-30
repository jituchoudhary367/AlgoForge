import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { logger } from './config/logger';
import { setupSocket } from './config/socket';
import { setupWorkers } from './config/bullmq';
import { connectDatabase } from './config/db';
import { connectRedis } from './config/redis';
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

const bootstrap = async () => {
  try {
    await connectDatabase();
  } catch (error) {
    logger.error('Database connection failed during startup', error);
    logger.warn('Starting without a verified database connection; request handlers will fail until the database is reachable');
  }

  try {
    await connectRedis();
    setupSocket(io);
    setupWorkers(io);
  } catch (error) {
    logger.warn('Redis connection unavailable; skipping realtime sockets and workers', error as Error);
  }

  server.listen(PORT, () => {
    logger.info(`Server running on port ${PORT}`);
  });
};

void bootstrap();
