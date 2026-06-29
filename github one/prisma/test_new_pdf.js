const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

async function main() {
  const dirPath = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104';
  const file = path.join(dirPath, 'media__1782625991602.pdf');
  const data = await pdf(fs.readFileSync(file));
  console.log(data.text.substring(0, 1000));
}
main().catch(console.error);
