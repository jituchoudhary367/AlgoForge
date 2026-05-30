import client from './client';

export const settingsApi = {
  getSettings: () =>
    client.get('/settings'),

  updateAppearance: (data: { theme: string }) =>
    client.patch('/settings/appearance', data),

  updateEditor: (data: { fontSize?: number; tabSize?: number; keybindings?: string }) =>
    client.patch('/settings/editor', data),

  updateNotifications: (data: Record<string, unknown>) =>
    client.patch('/settings/notifications', data),

  updatePrivacy: (data: Record<string, unknown>) =>
    client.patch('/settings/privacy', data),

  changePassword: (data: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
    client.post('/settings/change-password', data),

  changeEmail: (data: { newEmail: string; password: string }) =>
    client.post('/settings/change-email', data),

  getSessions: () =>
    client.get('/settings/sessions'),

  revokeSession: (id: string) =>
    client.delete(`/settings/sessions/${id}`),

  revokeAllSessions: () =>
    client.delete('/settings/sessions/all'),

  exportData: () =>
    client.post('/settings/export-data'),

  deleteAccount: (data: { password: string; confirmation: string }) =>
    client.delete('/settings/account', { data }),
};
