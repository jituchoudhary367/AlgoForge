import client from './client';

export const commentsApi = {
  list: (projectId: string, params?: { sectionType?: string }) =>
    client.get(`/projects/${projectId}/comments`, { params }),

  create: (projectId: string, data: { body: string; sectionType?: string; blockRef?: string; parentId?: string }) =>
    client.post(`/projects/${projectId}/comments`, data),

  update: (projectId: string, commentId: string, body: string) =>
    client.patch(`/projects/${projectId}/comments/${commentId}`, { body }),

  delete: (projectId: string, commentId: string) =>
    client.delete(`/projects/${projectId}/comments/${commentId}`),

  resolve: (projectId: string, commentId: string) =>
    client.post(`/projects/${projectId}/comments/${commentId}/resolve`),
};
