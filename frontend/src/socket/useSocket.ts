import { useEffect, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, disconnectSocket } from './socket';

/**
 * useSocket — returns a connected socket instance for the given namespace.
 * Automatically disconnects on component unmount.
 *
 * @param namespace - The socket namespace (e.g. '/sections', '/execution')
 */
export function useSocket(namespace: string = '/') {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const socket = getSocket(namespace);
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log(`[socket] connected to ${namespace}`);
    });

    socket.on('connect_error', (err: any) => {
      console.error(`[socket] connection error on ${namespace}:`, err.message);
    });

    return () => {
      disconnectSocket(namespace);
    };
  }, [namespace]);

  return socketRef;
}
