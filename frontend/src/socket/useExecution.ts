import { useEffect, useRef, useCallback, useState } from 'react';
import { getSocket } from './socket';

interface ExecutionState {
  status: 'idle' | 'running' | 'success' | 'error';
  stdout: string[];
  stderr: string[];
  exitCode?: number;
}

/**
 * useExecution — connects to the /execution namespace and manages
 * real-time code execution output streaming.
 */
export function useExecution(projectId: string) {
  const socket = getSocket('/execution');
  const [state, setState] = useState<ExecutionState>({
    status: 'idle',
    stdout: [],
    stderr: [],
  });

  useEffect(() => {
    socket.emit('execution:join', { projectId });

    socket.on('execution:started', () => {
      setState({ status: 'running', stdout: [], stderr: [] });
    });

    socket.on('execution:stdout', (data: { line: string }) => {
      setState((prev) => ({ ...prev, stdout: [...prev.stdout, data.line] }));
    });

    socket.on('execution:stderr', (data: { line: string }) => {
      setState((prev) => ({ ...prev, stderr: [...prev.stderr, data.line] }));
    });

    socket.on('execution:done', (data: { exitCode: number }) => {
      setState((prev) => ({
        ...prev,
        status: data.exitCode === 0 ? 'success' : 'error',
        exitCode: data.exitCode,
      }));
    });

    socket.on('execution:error', (data: { message: string }) => {
      setState((prev) => ({
        ...prev,
        status: 'error',
        stderr: [...prev.stderr, `[error] ${data.message}`],
      }));
    });

    return () => {
      socket.emit('execution:leave', { projectId });
      socket.off('execution:started');
      socket.off('execution:stdout');
      socket.off('execution:stderr');
      socket.off('execution:done');
      socket.off('execution:error');
    };
  }, [projectId]);

  const run = useCallback((code: string, language: string) => {
    setState({ status: 'running', stdout: [], stderr: [] });
    socket.emit('execution:run', { projectId, code, language });
  }, [projectId]);

  const stop = useCallback(() => {
    socket.emit('execution:stop', { projectId });
  }, [projectId]);

  return { state, run, stop };
}
