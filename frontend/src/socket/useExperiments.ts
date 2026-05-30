import { useEffect, useState, useRef } from 'react';
import { getSocket } from './socket';

export interface ExperimentStatus {
  id: string;
  name: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  progress?: number;
  currentEpoch?: number;
  totalEpochs?: number;
  metrics?: Record<string, number>;
  error?: string;
}

export function useExperiments(projectId?: string) {
  const socket = getSocket();
  const [experiments, setExperiments] = useState<Record<string, ExperimentStatus>>({});
  const roomJoined = useRef(false);

  const updateExp = (id: string, patch: Partial<ExperimentStatus>) => {
    setExperiments((prev) => ({
      ...prev,
      [id]: { ...prev[id], id, ...patch },
    }));
  };

  useEffect(() => {
    if (!projectId) return;
    if (!socket.connected) socket.connect();

    if (!roomJoined.current) {
      socket.emit('join', `experiments:${projectId}`);
      roomJoined.current = true;
    }

    socket.on('experiment:queued', (data: { id: string; name: string }) => {
      updateExp(data.id, { name: data.name, status: 'queued' });
    });

    socket.on('experiment:running', (data: { id: string; name: string }) => {
      updateExp(data.id, { name: data.name, status: 'running', progress: 0 });
    });

    socket.on('experiment:progress', (data: {
      id: string;
      currentEpoch: number;
      totalEpochs: number;
      metrics: Record<string, number>;
    }) => {
      updateExp(data.id, {
        status: 'running',
        currentEpoch: data.currentEpoch,
        totalEpochs: data.totalEpochs,
        progress: Math.round((data.currentEpoch / data.totalEpochs) * 100),
        metrics: data.metrics,
      });
    });

    socket.on('experiment:complete', (data: { id: string; metrics: Record<string, number> }) => {
      updateExp(data.id, { status: 'completed', metrics: data.metrics, progress: 100 });
    });

    socket.on('experiment:failed', (data: { id: string; error: string }) => {
      updateExp(data.id, { status: 'failed', error: data.error });
    });

    return () => {
      socket.off('experiment:queued');
      socket.off('experiment:running');
      socket.off('experiment:progress');
      socket.off('experiment:complete');
      socket.off('experiment:failed');
    };
  }, [projectId]);

  return { experiments };
}
