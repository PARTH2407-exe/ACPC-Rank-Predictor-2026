const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

async function main() {
  const dirPath = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104';
  const file1 = path.join(dirPath, 'media__1782450416655.pdf');
  const file2 = path.join(dirPath, 'media__1782450416922.pdf');

  console.log("Parsing PDF 2 (Cutoffs)...");
  const data2 = await pdf(fs.readFileSync(file2));
  const text2 = data2.text.replace(/\n/g, '');
  
  console.log(text2.substring(0, 1000));
}

main().catch(console.error);
