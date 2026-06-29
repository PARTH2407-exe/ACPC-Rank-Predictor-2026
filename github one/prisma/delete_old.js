const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const result = await prisma.collegeCutoff.deleteMany({
    where: { year: "2025-26" }
  });
  console.log(`Deleted ${result.count} old records.`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
