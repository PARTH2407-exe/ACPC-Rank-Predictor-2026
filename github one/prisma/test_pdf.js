const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

async function main() {
  const file2 = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104\\media__1782450416922.pdf';
  console.log("Parsing PDF 2...");
  const data2 = await pdf(fs.readFileSync(file2));
  console.log("PDF text preview:");
  console.log(data2.text.substring(0, 1000));
}

main().catch(console.error);
