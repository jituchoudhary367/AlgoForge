import client from './client';

export const tagsApi = {
  getTags: () =>
    client.get('/tags'),

  getTagProjects: (slug: string) =>
    client.get(`/tags/${slug}`),
};
