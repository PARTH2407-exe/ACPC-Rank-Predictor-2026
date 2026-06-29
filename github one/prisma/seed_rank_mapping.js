const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting rank mapping ingestion...');
  const data = JSON.parse(fs.readFileSync(__dirname + '/../rank_mapping.json', 'utf8'));
  
  console.log(`Found ${data.length} mappings. Deleting old data...`);
  await prisma.rankMapping.deleteMany({});
  
  console.log('Seeding new data...');
  const batchSize = 500;
  for (let i = 0; i < data.length; i += batchSize) {
    const batch = data.slice(i, i + batchSize);
    await prisma.rankMapping.createMany({
      data: batch,
      skipDuplicates: true
    });
    console.log(`Seeded ${i + batch.length} of ${data.length}...`);
  }
  
  console.log('Rank mapping data successfully loaded!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
