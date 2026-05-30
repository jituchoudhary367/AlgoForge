import client from './client';

export const sectionsApi = {
  getSection: (projectId: string, type: string) =>
    client.get(`/projects/${projectId}/sections/${type}`),

  updateSection: (projectId: string, type: string, content: unknown, message?: string) =>
    client.put(`/projects/${projectId}/sections/${type}`, { content, message }),

  commitSection: (projectId: string, type: string, message: string) =>
    client.post(`/projects/${projectId}/sections/${type}/commit`, { message }),

  getSectionHistory: (projectId: string, type: string) =>
    client.get(`/projects/${projectId}/sections/${type}/history`),

  revertSection: (projectId: string, type: string, versionId: string) =>
    client.post(`/projects/${projectId}/sections/${type}/revert/${versionId}`),
};
