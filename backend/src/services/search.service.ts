import { prisma } from '../config/db';

export class SearchService {
  static async search(query: string, type: string) {
    if (!query) return [];

    let results: any = [];

    if (type === 'projects' || type === 'all') {
       results = await prisma.$queryRaw`
         SELECT id, title, description, slug, 'project' as type 
         FROM "Project"
         WHERE visibility = 'public'
         AND to_tsvector('english', title || ' ' || COALESCE(description,'')) @@ plainto_tsquery('english', ${query})
       `;
    }
    return results;
  }
}
