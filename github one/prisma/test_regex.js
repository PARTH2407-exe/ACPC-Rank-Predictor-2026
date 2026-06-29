const fs = require('fs');
const readline = require('readline');

async function main() {
  const transcriptPath = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104\\.system_generated\\logs\\transcript_full.jsonl';
  const fileStream = fs.createReadStream(transcriptPath);
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  let foundPdf = false;
  for await (const line of rl) {
    try {
      const parsed = JSON.parse(line);
      if (parsed.content && parsed.content.includes("==Start of PDF==")) {
        foundPdf = true;
        console.log("Found PDF in message of type:", parsed.type);
        console.log("Length of content:", parsed.content.length);
        console.log("Content starts with:", parsed.content.substring(0, 300));
        // We can just dump the parsed content to a temporary text file so we can parse it locally
        fs.writeFileSync('C:\\Users\\pandy\\.gemini\\antigravity\\scratch\\acpc-helper\\prisma\\raw_pdf_text.txt', parsed.content);
      }
    } catch (e) {
    }
  }

  if (!foundPdf) {
    console.log("Did not find ==Start of PDF== in transcript.");
  }
}
main();
