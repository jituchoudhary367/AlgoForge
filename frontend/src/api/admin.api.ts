import client from './client';

export const adminApi = {
  getDashboard: () =>
    client.get('/admin/dashboard'),

  getUsers: (params?: Record<string, string | undefined>) =>
    client.get('/admin/users', { params }),

  updateUser: (id: string, data: Record<string, unknown>) =>
    client.patch(`/admin/users/${id}`, data),

  deleteUser: (id: string) =>
    client.delete(`/admin/users/${id}`),

  getAdminProjects: (params?: Record<string, string | undefined>) =>
    client.get('/admin/projects', { params }),

  updateAdminProject: (id: string, data: Record<string, unknown>) =>
    client.patch(`/admin/projects/${id}`, data),

  getPendingChanges: () =>
    client.get('/admin/pending-changes'),

  approveChange: (id: string) =>
    client.post(`/admin/pending-changes/${id}/approve`),

  rejectChange: (id: string, note?: string) =>
    client.post(`/admin/pending-changes/${id}/reject`, { note }),

  getAuditLog: () =>
    client.get('/admin/audit-log'),

  getPermissions: () => client.get('/admin/permissions'),
  grantPermission: (data: { userId: string, scope: string }) => client.post('/admin/permissions/grant', data),
  revokePermission: (id: string) => client.post(`/admin/permissions/revoke/${id}`),
  getPermissionUsers: () => client.get('/admin/permissions/users'),
  
  moderateProject: (id: string, data: { action: 'hide'|'show', reason?: string }) => client.post(`/admin/projects/${id}/moderate`, data),
  getModeratedProjects: () => client.get('/admin/explore/moderated'),
};
