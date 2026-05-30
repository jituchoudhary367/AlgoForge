import client from './client';

export const projectsApi = {
  getProjects: (params?: Record<string, string | undefined>) =>
    client.get('/projects', { params }),

  getProject: (slug: string) =>
    client.get(`/projects/${slug}`),

  createProject: (data: {
    title: string;
    category: string;
    difficulty: string;
    visibility?: string;
    template?: string;
    tags?: string[] | string;
    description?: string;
    theory?: string;
    formula?: string;
    code?: string;
  }) => client.post('/projects', data),

  updateProject: (id: string, data: Record<string, unknown>) =>
    client.patch(`/projects/${id}`, data),

  deleteProject: (id: string) =>
    client.delete(`/projects/${id}`),

  forkProject: (id: string) =>
    client.post(`/projects/${id}/fork`),

  upvoteProject: (id: string) =>
    client.post(`/projects/${id}/upvote`),

  bookmarkProject: (id: string) =>
    client.post(`/projects/${id}/bookmark`),
};
