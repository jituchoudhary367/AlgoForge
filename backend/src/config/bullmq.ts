import { Server } from 'socket.io';
import { setupExperimentWorker } from '../workers/experiment.worker';

export const setupWorkers = (io: Server) => {
  setupExperimentWorker(io);
  console.log('Workers started');
};
