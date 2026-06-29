const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const c = await prisma.collegeCutoff.findMany({
    take: 5,
    where: { category: "GEN" }
  });
  console.log("GEN samples:", c);
  
  const count = await prisma.collegeCutoff.count({ where: { category: "GEN" }});
  console.log("GEN count:", count);
  
  const cats = await prisma.collegeCutoff.findMany({
    select: { category: true },
    distinct: ['category']
  });
  console.log("Categories:", cats.map(c => c.category));
}

main().catch(console.error).finally(() => prisma.$disconnect());
