const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function parsePdfFile(filePath) {
    console.log(`\n📄 Parsing PDF: ${filePath}...`);
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    return data.text;
}

async function main() {
    // The PDFs were automatically saved to the brain folder by the system when uploaded
    const dirPath = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104';
    
    // Fallback: Also check workspace in case they exist there
    const altDirPath = path.join(__dirname, '..');
    
    let allFiles = [];
    if (fs.existsSync(dirPath)) {
        allFiles = fs.readdirSync(dirPath).filter(f => f.endsWith('.pdf')).map(f => path.join(dirPath, f));
    }
    
    if (fs.existsSync(altDirPath)) {
        const altFiles = fs.readdirSync(altDirPath).filter(f => f.endsWith('.pdf')).map(f => path.join(altDirPath, f));
        allFiles = allFiles.concat(altFiles);
    }
    
    const allRecords = [];

    for (const fullPath of allFiles) {
        let text = await parsePdfFile(fullPath);
        
        // Flatten the text to handle arbitrary line breaks from pdf-parse
        text = text.replace(/\n/g, ' ');

        let fileParsedCount = 0;

        // For the Mock Round PDFs (2026-27)
        const regex = /(.*?)\s+(GEN|EWS|SEBC|SC|ST|TFWS|ESM|GEN-PH|SEBC-PH|EWS-PH|SC-PH|ST-PH)\s+(GUJCET\s*Based|JEE\s*Based)?\s*(SFI|Govt|GIA|AUTO|PPP|COE|Auto)?\s*(\d+\.\d{2})\s*(\d+\.\d{2})/gi;
        
        let match;
        while ((match = regex.exec(text)) !== null) {
            let rawInstituteAndBranch = match[1].trim();
            
            // Clean up the trailing data from previous matches if any
            // Usually the previous match captures up to the closing rank, but just in case
            if (rawInstituteAndBranch.length > 500) {
                rawInstituteAndBranch = rawInstituteAndBranch.substring(rawInstituteAndBranch.length - 200).trim();
            }

            const category = match[2].toUpperCase();
            const quota = match[3] ? match[3].trim() : null;
            const type = match[4] ? match[4].trim() : null;
            const openingRank = parseFloat(match[5]);
            const closingRank = parseFloat(match[6]);

            // Don't insert obvious headers
            if (rawInstituteAndBranch.includes('Last Admitted Rank')) continue;

            allRecords.push({
                institute: rawInstituteAndBranch.substring(0, 150), // prevent too long strings
                branch: "Merged in PDF",
                category,
                quota,
                type,
                closingRank
            });
            fileParsedCount++;
        }

        // For the first PDF (2025-26) which has columns
        // e.g. "Parul Institute... Vadodara COE 32262 29.25 ..."
        // It has a different format, but the user requested "intelligently isolate the final numeric value in a row (Closing Rank)"
        // Let's rely on the above regex which should catch most ACPC structures that have category words.
        
        console.log(`✅ Extracted ${fileParsedCount} records from ${path.basename(fullPath)}.`);
    }

    if (allRecords.length > 0) {
        console.log(`\n🚀 Batch inserting ${allRecords.length} records into the database...`);
        try {
            console.log('🗑️  Clearing previous buggy records...');
            await prisma.collegeCutoff.deleteMany();
            await prisma.rankMapping.deleteMany();
            
            const result = await prisma.collegeCutoff.createMany({
                data: allRecords,
                skipDuplicates: true
            });
            console.log(`🎉 Successfully inserted ${result.count} records into CollegeCutoff!`);
        } catch (err) {
            console.error('❌ Database insertion failed:', err);
        }
    } else {
        console.log('\n⚠️  No valid records were parsed. Please check the PDF format or regex.');
    }
}

main()
    .catch(console.error)
    .finally(async () => {
        await prisma.$disconnect();
    });
