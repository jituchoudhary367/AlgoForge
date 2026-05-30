import { useEffect, useState, useCallback } from 'react';
import { getSocket } from './socket';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

export interface Notification {
  id: string;
  type: string;
  title?: string;
  body?: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export function useNotifications(userId?: string) {
  const socket = getSocket();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!userId) return;

    if (!socket.connected) socket.connect();
    socket.emit('join', `user:${userId}`);

    socket.on('notification:new', (n: Notification) => {
      setNotifications((prev) => [n, ...prev]);
      setUnreadCount((c) => c + 1);
      toast(n.title || n.body || 'New notification', { icon: '🔔' });
    });

    socket.on('collaboration:invited', (data: { projectName: string }) => {
      toast.success(`You were invited to "${data.projectName}"`);
    });

    socket.on('change:approved', () => {
      toast.success('Your proposed change was approved!');
    });

    socket.on('change:rejected', (data: { reason?: string }) => {
      toast.error(`Change rejected${data.reason ? ': ' + data.reason : ''}`);
    });

    socket.on('experiment:complete', (data: { name: string }) => {
      toast.success(`Experiment "${data.name}" completed!`);
    });

    socket.on('project:forked', (data: { projectName: string }) => {
      toast(`Someone forked "${data.projectName}"`, { icon: '🍴' });
    });

    socket.on('permission:granted', (data: { scope: string; grantedBy: string }) => {
      toast.success(`You now have write access to ${data.scope}`);
      useAuthStore.getState().fetchPermissions();
    });

    socket.on('permission:revoked', (data: { scope: string }) => {
      toast(`Your write access to ${data.scope} has been removed`, { icon: '🛡️' });
      useAuthStore.getState().fetchPermissions();
    });

    socket.on('project:moderated', (data: { projectId: string; action: string; reason?: string }) => {
      if (data.action === 'hidden') {
        toast(`Your project was removed from Explore${data.reason ? ': ' + data.reason : ''}`, { icon: '🛑' });
      } else {
        toast.success(`Your project has been restored to Explore`);
      }
    });

    socket.on('notification:read', ({ id }: { id: string }) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    });

    socket.on('notification:all-read', () => {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    });

    return () => {
      socket.off('notification:new');
      socket.off('collaboration:invited');
      socket.off('change:approved');
      socket.off('change:rejected');
      socket.off('experiment:complete');
      socket.off('project:forked');
      socket.off('notification:read');
      socket.off('notification:all-read');
      socket.off('permission:granted');
      socket.off('permission:revoked');
      socket.off('project:moderated');
    };
  }, [userId]);

  const markRead = useCallback((id: string) => {
    socket.emit('notification:read', { id });
  }, []);

  const markAllRead = useCallback(() => {
    socket.emit('notification:all-read');
  }, []);

  return { notifications, unreadCount, markRead, markAllRead };
}
