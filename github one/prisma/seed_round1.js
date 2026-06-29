const fs = require('fs');
const pdf = require('pdf-parse');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function cleanStr(s) {
  return s.replace(/\s+/g, '').toUpperCase();
}

function splitNumbers(str) {
  if (!str) return [0, 0];
  let i = Math.ceil(str.length / 2);
  let intake = parseInt(str.substring(0, i));
  let allotted = parseInt(str.substring(i));
  while (intake < allotted && i < str.length - 1) {
    i++;
    intake = parseInt(str.substring(0, i));
    allotted = parseInt(str.substring(i));
  }
  return [intake, allotted];
}

async function main() {
  const dirPath = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104';
  const file1 = path.join(dirPath, 'media__1782625991602.pdf'); // Use newly uploaded intake PDF
  const file2 = path.join(dirPath, 'media__1782450416922.pdf'); // Cutoffs PDF

  console.log("Parsing PDF 1 (Intake/Allotted)...");
  const data1 = await pdf(fs.readFileSync(file1));
  const text1 = data1.text.replace(/\n/g, '');

  console.log("Parsing PDF 2 (Cutoffs)...");
  const data2 = await pdf(fs.readFileSync(file2));
  const text2 = data2.text.replace(/\n/g, '');

  const vacantMap = new Map();
  // Regex looks for words, then GUJCET|JEE, then numbers
  const regex1 = /(.*?)(GUJCET|JEE)(\d+)/gi;
  let match1;
  let pdf1Count = 0;
  while ((match1 = regex1.exec(text1)) !== null) {
    let instAndCourse = match1[1].trim();
    if (instAndCourse.length > 300) {
      instAndCourse = instAndCourse.substring(instAndCourse.length - 200).trim();
    }
    // DO NOT SPLIT ON DOTS! Only remove header garbage if present
    const parts = instAndCourse.split(/(?:Allotted|Rank|Wise)/i);
    instAndCourse = parts[parts.length - 1].trim();
    // Also remove "Gujrat" or "Gujarat" ONLY IF it's at the very beginning from page headers
    if (instAndCourse.toUpperCase().startsWith("GUJARAT STATE")) {
      instAndCourse = instAndCourse.replace(/GUJARAT STATE.*?Allotted/i, "").trim();
    }

    const board = match1[2].toUpperCase();
    const numbersStr = match1[3];
    const [intake, allotted] = splitNumbers(numbersStr);
    const vacant = Math.max(0, intake - (allotted || 0));
    
    const key = `${cleanStr(instAndCourse)}_${board}`;
    vacantMap.set(key, vacant);
    pdf1Count++;
  }
  console.log(`Parsed ${pdf1Count} intake records. Vacant map size: ${vacantMap.size}`);

  // 2. Parse Cutoffs (PDF 2)
  const allRecords = [];
  const regex2 = /(.*?)(GEN|EWS|SEBC|SC|ST|TFWS|ESM|GEN-PH|SEBC-PH|EWS-PH|SC-PH|ST-PH|GENPH|SEBCPH|EWSPH|SCPH|STPH)(GUJCET|JEE)(SFI|Govt\/GIA|AUTO|Govt|GIA)(\d+\.\d{2})/gi;
  
  let match2;
  while ((match2 = regex2.exec(text2)) !== null) {
    let instAndCourse = match2[1].trim();
    if (instAndCourse.length > 300) {
      instAndCourse = instAndCourse.substring(instAndCourse.length - 200).trim();
    }
    // Strict mandate: Do not alter, guess, or format the college names.
    // We only split header artifacts, never '.' or city names.
    const parts = instAndCourse.split(/(?:Rank|Wise|Allotted)/i);
    instAndCourse = parts[parts.length - 1].trim();

    // Reconstruct readable category
    let rawCat = match2[2].toUpperCase();
    if (rawCat.includes("PH") && !rawCat.includes("-")) rawCat = rawCat.replace("PH", "-PH");
    const category = rawCat;
    const board = match2[3].toUpperCase();
    let type = match2[4].toUpperCase();
    if (type.includes("GOVT") || type.includes("GIA")) type = "Govt"; 

    const closingRank = parseFloat(match2[5]);

    if (instAndCourse.includes('LastAdmitted')) continue;

    let vacantSeats = null;
    const searchKey = cleanStr(instAndCourse);
    
    const lookupKey = `${searchKey}_${board}`;
    if (vacantMap.has(lookupKey)) {
        vacantSeats = vacantMap.get(lookupKey);
    } else {
        for (const [vKey, vVal] of vacantMap.entries()) {
            if (vKey.endsWith(`_${board}`)) {
                const justName = vKey.replace(`_${board}`, '');
                if (searchKey.includes(justName) || justName.includes(searchKey)) {
                  vacantSeats = vVal;
                  break;
                }
            }
        }
    }

    // Determine branch without modifying instAndCourse
    let branch = "Other";
    const branchNames = [
      "COMPUTER ENGINEERING", "COMPUTER SCIENCE", "INFORMATION TECHNOLOGY", "ICT", 
      "CIVIL ENGINEERING", "MECHANICAL ENGINEERING", "ELECTRICAL ENGINEERING", 
      "CHEMICAL ENGINEERING", "ELECTRONICS & COMMUNICATION", "ARTIFICIAL INTELLIGENCE", 
      "DATA SCIENCE", "ROBOTICS", "AUTOMOBILE ENGINEERING", "AERONAUTICAL ENGINEERING", 
      "BIOTECHNOLOGY", "MECHATRONICS", "CYBER SECURITY", "ENVIRONMENTAL ENGINEERING",
      "METALLURGICAL", "PLASTIC", "TEXTILE", "PETROCHEMICAL", "BIO-MEDICAL"
    ];
    
    const upperInst = instAndCourse.toUpperCase();
    for (const b of branchNames) {
      if (upperInst.includes(b)) {
        branch = b;
        break;
      }
    }

    allRecords.push({
      institute: instAndCourse.substring(0, 250),
      branch,
      category,
      quota: board,
      type,
      closingRank,
      year: "2026-27",
      round: 1,
      vacantSeats
    });
  }

  console.log(`Parsed ${allRecords.length} cutoff records for Round 1.`);

  if (allRecords.length > 0) {
    console.log(`Inserting ${allRecords.length} records into database...`);
    try {
      await prisma.collegeCutoff.deleteMany({
        where: { year: "2026-27", round: 1 }
      });

      const result = await prisma.collegeCutoff.createMany({
        data: allRecords,
        skipDuplicates: true
      });
      console.log(`Successfully inserted ${result.count} Round 1 records!`);
    } catch (err) {
      console.error('Database insertion failed:', err);
    }
  } else {
    console.log('No valid records parsed. Check regex.');
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
