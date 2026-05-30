import client from './client';

export const exploreApi = {
  getExplore: (params?: Record<string, string | undefined>) =>
    client.get('/explore', { params }),

  getTrending: () =>
    client.get('/explore/trending'),

  getExploreTags: () =>
    client.get('/explore/tags'),

  getExploreProject: (slug: string) =>
    client.get(`/explore/${slug}`),
};
