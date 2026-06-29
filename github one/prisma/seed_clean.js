const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const jsonPath = path.join(__dirname, 'clean_cutoffs.json');
  console.log(`Reading JSON from ${jsonPath}...`);
  const rawData = fs.readFileSync(jsonPath, 'utf8');
  const allRecords = JSON.parse(rawData);

  console.log(`Loaded ${allRecords.length} clean cutoff records.`);

  if (allRecords.length > 0) {
    console.log(`Clearing existing Round 1 records...`);
    await prisma.collegeCutoff.deleteMany({
      where: { year: "2026-27", round: 1 }
    });

    console.log(`Inserting ${allRecords.length} records into database...`);
    try {
      const result = await prisma.collegeCutoff.createMany({
        data: allRecords,
        skipDuplicates: true
      });
      console.log(`Successfully inserted ${result.count} Round 1 records!`);
    } catch (err) {
      console.error('Database insertion failed:', err);
    }
  } else {
    console.log('No records found in JSON.');
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
