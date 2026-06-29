// JavaScript source code
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const csv = require('csv-parser');
const prisma = new PrismaClient();

async function main() {
  console.log('Starting rank data ingestion...');
  const rows = [];

  fs.createReadStream(__dirname + '/rank_data.csv')
    .pipe(csv())
    .on('data', (data) => rows.push(data))
    .on('end', async () => {
      console.log(`Found ${rows.length} rows. Sending to Supabase...`);

      for (const row of rows) {
        // Adjust these row keys if your CSV headers are spelled differently
        const marks = parseFloat(row['Marks']);
        const percentile = parseFloat(row['Percentile']);
        
        if (isNaN(marks) || isNaN(percentile)) continue;

        await prisma.rankMapping.create({
          data: {
            examType: row['Exam'] || 'COMBINED', 
            marks: marks,
            percentile: percentile,
            rank: parseInt(row['Rank']) || null
          }
        });
      }
      
      console.log('Rank data successfully loaded!');
      await prisma.$disconnect();
    });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});