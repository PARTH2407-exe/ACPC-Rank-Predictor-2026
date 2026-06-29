import fs from "fs";
import path from "path";
import csv from "csv-parser";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface CollegeRecord {
  institute: string;
  branch: string;
  category: string;
  quota: string;
  type: string;
  closingRank: string;
}

async function seedColleges() {
  try {
	const csvPath = path.join(__dirname, "acpc_colleges.csv");

	if (!fs.existsSync(csvPath)) {
	  console.error(`CSV file not found at ${csvPath}`);
	  process.exit(1);
	}

	const records: CollegeRecord[] = [];

	// Parse CSV
	await new Promise<void>((resolve, reject) => {
	  fs.createReadStream(csvPath)
		.pipe(csv())
		.on("data", (row) => {
		  records.push({
			institute: row.institute || "",
			branch: row.branch || "",
			category: row.category || "",
			quota: row.quota || "",
			type: row.type || "",
			closingRank: row.closingRank || "0",
		  });
		})
		.on("end", resolve)
		.on("error", reject);
	});

	console.log(`Parsed ${records.length} records from CSV`);

	// Clear existing records (optional - comment out if you want to preserve)
	// await prisma.collegeCutoff.deleteMany({});

	// Insert records
	let inserted = 0;
	for (const record of records) {
	  await prisma.collegeCutoff.create({
		data: {
		  institute: record.institute,
		  branch: record.branch,
		  category: record.category,
		  quota: record.quota,
		  type: record.type,
		  closingRank: parseFloat(record.closingRank),
		},
	  });
	  inserted++;
	}

	console.log(`✅ Successfully inserted ${inserted} college cutoff records`);
	process.exit(0);
  } catch (error) {
	console.error("❌ Error seeding database:", error);
	process.exit(1);
  } finally {
	await prisma.$disconnect();
  }
}

seedColleges();
