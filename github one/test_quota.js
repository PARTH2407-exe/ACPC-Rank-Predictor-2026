const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const colleges = await prisma.collegeCutoff.findMany({
    where: {
      institute: {
        contains: "VISHWAKARMA"
      }
    }
  });

  console.log(`Total VISHWAKARMA records: ${colleges.length}`);

  const byQuota = colleges.reduce((acc, c) => {
    const q = c.quota || "NULL";
    acc[q] = (acc[q] || 0) + 1;
    return acc;
  }, {});

  console.log("Records by Quota:", byQuota);

  // Print a few sample records
  console.log("Sample records:", colleges.slice(0, 5));
}

main().catch(console.error).finally(() => prisma.$disconnect());
