const fs = require('fs');
const pdf = require('pdf-parse');

async function main() {
    const fullPath = 'C:\\Users\\pandy\\.gemini\\antigravity\\brain\\da35034f-f2e0-4104-bbbb-2bb0ab7ef104\\media__1782106290604.pdf';
    let text = await pdf(fs.readFileSync(fullPath));
    text = text.text.replace(/\n/g, ' ');

    const regex = /(.*?)\s+(GEN|EWS|SEBC|SC|ST|TFWS|ESM|GEN-PH|SEBC-PH|EWS-PH|SC-PH|ST-PH)\s+(GUJCET\s*Based|JEE\s*Based)?\s*(SFI|Govt|GIA|AUTO|PPP|COE|Auto)?\s*(\d+\.\d{2})\s*(\d+\.\d{2})/gi;
    
    let match;
    let count = 0;
    while ((match = regex.exec(text)) !== null && count < 5) {
        console.log("Cat:", match[2], " | Quota:", match[3], " | Type:", match[4], " | Open:", match[5], " | Close:", match[6]);
        count++;
    }
}
main();
