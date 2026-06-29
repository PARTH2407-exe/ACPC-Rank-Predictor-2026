require("dotenv").config();
const fs = require("fs");
const path = require("path");
const csvParser = require("csv-parser");
const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function parseCsv(filePath, examType) {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream(filePath)
      .on("error", (err) => reject(new Error(`Cannot open ${filePath}: ${err.message}`)))
      .pipe(csvParser())
      .on("data", (row) => {
        const marks = parseFloat(row["Marks"]);
        const percentile = parseFloat(row["Percentile"]);
        if (Number.isNaN(marks) || Number.isNaN(percentile)) {
          return;
        }
        results.push({ exam: examType, marks, percentile });
      })
      .on("end", () => resolve(results));
  });
}

async function main() {
  const boardRows = await parseCsv(path.join(__dirname, "rank_data.csv"), "BOARD");
  const gujcetRows = await parseCsv(path.join(__dirname, "gujcet_data.csv"), "GUJCET");
  
  const allRows = [...boardRows, ...gujcetRows];
  console.log(`Parsed ${boardRows.length} BOARD rows and ${gujcetRows.length} GUJCET rows.`);
  
  if (allRows.length === 0) {
    console.log("No valid rows found.");
    return;
  }

  const deleted = await prisma.percentileMapping.deleteMany();
  console.log(`Cleared ${deleted.count} existing percentile mapping rows.`);
  
  const created = await prisma.percentileMapping.createMany({ data: allRows });
  console.log(`✓ Done — ${created.count} rows inserted into percentile_mappings.`);
}

main()
  .catch((err) => {
    console.error("Seed script failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
