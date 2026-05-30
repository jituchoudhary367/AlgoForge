import { prisma } from '../config/db';

export const generateUniqueSlug = async (title: string, model: any = prisma.project): Promise<string> => {
  const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await model.findUnique({ where: { slug } });
    if (!existing) break;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  return slug;
};
