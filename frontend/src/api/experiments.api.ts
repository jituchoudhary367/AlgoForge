import client from './client';

export const experimentsApi = {
  getExperiments: (projectId: string) =>
    client.get(`/projects/${projectId}/experiments`),

  createExperiment: (projectId: string, data: {
    name: string;
    description?: string;
    hyperparams?: Record<string, unknown>;
    executionType?: string;
  }) => client.post(`/projects/${projectId}/experiments`, data),

  getExperiment: (projectId: string, expId: string) =>
    client.get(`/projects/${projectId}/experiments/${expId}`),

  deleteExperiment: (projectId: string, expId: string) =>
    client.delete(`/projects/${projectId}/experiments/${expId}`),

  compareExperiments: (projectId: string, ids: string[]) =>
    client.post(`/projects/${projectId}/experiments/compare`, { ids }),
};
