const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function clean() {
  const projects = await prisma.project.findMany({ where: { status: 'deleted' } });
  for (const p of projects) {
    await prisma.fork.deleteMany({ where: { OR: [{ originalProjectId: p.id }, { forkedProjectId: p.id }] } });
    await prisma.pendingChange.deleteMany({ where: { projectId: p.id } });
    await prisma.upvote.deleteMany({ where: { projectId: p.id } });
    await prisma.bookmark.deleteMany({ where: { projectId: p.id } });
    await prisma.project.delete({ where: { id: p.id } });
  }
  console.log('Deleted projects:', projects.length);
}
clean().catch(console.error).finally(() => prisma.$disconnect());
