const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const colleges = await prisma.collegeCutoff.findMany({
    take: 10,
    orderBy: { closingRank: 'asc' }
  });
  console.log("Top 10 cutoffs:");
  console.log(JSON.stringify(colleges, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
