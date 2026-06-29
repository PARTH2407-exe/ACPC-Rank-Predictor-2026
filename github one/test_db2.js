const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const r = await prisma.rankMapping.findMany();
  console.log("RankMappings:", r);
}
main().finally(() => prisma.$disconnect());
