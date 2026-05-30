import api from './client';

export const roadmapApi = {
  getCategories: () => api.get('/roadmap/categories'),

  getCategory: (slug: string) => api.get(`/roadmap/categories/${slug}`),

  getNode: (slug: string) => api.get(`/roadmap/nodes/${slug}`),

  updateNodeProgress: (slug: string, status: string) =>
    api.post(`/roadmap/nodes/${slug}/progress`, { status }),

  getUserProgress: () => api.get('/roadmap/progress'),

  createNode: (data: any) => api.post('/roadmap/nodes', data),

  updateNode: (id: string, data: any) => api.patch(`/roadmap/nodes/${id}`, data),

  deleteNode: (id: string) => api.delete(`/roadmap/nodes/${id}`),

  createEdge: (data: { fromId: string, toId: string, type?: string }) => 
    api.post('/roadmap/edges', data),

  deleteEdge: (fromId: string, toId: string) => 
    api.delete(`/roadmap/edges/${fromId}/${toId}`)
};
