import client from './client';

export const searchApi = {
  search: (q: string, type?: string) =>
    client.get('/search', { params: { q, type } }),
};
