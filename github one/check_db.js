const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const years = await prisma.collegeCutoff.groupBy({
    by: ['year', 'round'],
    _count: true
  });
  console.log(years);
}

main().finally(() => prisma.$disconnect());
