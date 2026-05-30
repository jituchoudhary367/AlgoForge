import api from './client';

export const learningApi = {
  getTopic: (slug: string) => api.get(`/learning/topics/${slug}`),

  updateTopic: (slug: string, data: any) => api.put(`/learning/topics/${slug}`, data),

  getSection: (topicSlug: string, type: string) =>
    api.get(`/learning/topics/${topicSlug}/sections/${type}`),

  updateSection: (topicSlug: string, type: string, content: any, message?: string) =>
    api.put(`/learning/topics/${topicSlug}/sections/${type}`, { content, message }),

  getSectionHistory: (topicSlug: string, type: string) =>
    api.get(`/learning/topics/${topicSlug}/sections/${type}/history`),

  updateProgress: (topicSlug: string, data: { status: string, completedSections: string[] }) =>
    api.post(`/learning/progress/${topicSlug}`, data),

  getUserProgress: () => api.get('/learning/progress'),

  executeCode: (topicSlug: string, data: { code: string, language: string }) =>
    api.post(`/learning/topics/${topicSlug}/execute`, data),

  createExperiment: (topicSlug: string, data: any) =>
    api.post(`/learning/topics/${topicSlug}/experiments`, data),

  getExperiments: (topicSlug: string) =>
    api.get(`/learning/topics/${topicSlug}/experiments`),

  deleteExperiment: (topicSlug: string, expId: string) =>
    api.delete(`/learning/topics/${topicSlug}/experiments/${expId}`),
    
  uploadImage: (topicSlug: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/learning/topics/${topicSlug}/notes/upload-image`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};
