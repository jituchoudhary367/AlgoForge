import { useEffect, useCallback } from 'react';
import { getSocket } from './socket';

interface SectionSyncOptions {
  projectId: string;
  sectionType: string;
  onRemoteUpdate?: (update: Uint8Array) => void;
  onAwareness?: (states: Map<number, any>) => void;
}

/**
 * useSectionSync — connects to the /sections namespace and syncs Yjs document
 * updates for a specific project section.
 */
export function useSectionSync({ projectId, sectionType, onRemoteUpdate, onAwareness }: SectionSyncOptions) {
  const socket = getSocket('/sections');

  useEffect(() => {
    socket.emit('section:join', { projectId, sectionType });

    socket.on('section:update', (data: { update: number[]; sectionType: string; projectId: string }) => {
      if (data.projectId === projectId && data.sectionType === sectionType && onRemoteUpdate) {
        onRemoteUpdate(new Uint8Array(data.update));
      }
    });

    socket.on('section:awareness', (data: { states: [number, any][] }) => {
      if (onAwareness) {
        onAwareness(new Map(data.states));
      }
    });

    socket.on('section:saved', (data: { sectionType: string; version: number }) => {
      console.log(`[section] saved: ${data.sectionType} v${data.version}`);
    });

    return () => {
      socket.emit('section:leave', { projectId, sectionType });
      socket.off('section:update');
      socket.off('section:awareness');
      socket.off('section:saved');
    };
  }, [projectId, sectionType]);

  const sendUpdate = useCallback((update: Uint8Array) => {
    socket.emit('section:update', { projectId, sectionType, update: Array.from(update) });
  }, [projectId, sectionType]);

  const sendAwareness = useCallback((state: any) => {
    socket.emit('section:awareness', { projectId, sectionType, state });
  }, [projectId, sectionType]);

  return { sendUpdate, sendAwareness };
}
