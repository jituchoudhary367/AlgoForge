import client from './client';

export const notificationsApi = {
  getNotifications: (params?: { page?: number; limit?: number }) =>
    client.get('/notifications', { params }),

  readAll: () =>
    client.post('/notifications/read-all'),

  markRead: (id: string) =>
    client.patch(`/notifications/${id}/read`),
};
