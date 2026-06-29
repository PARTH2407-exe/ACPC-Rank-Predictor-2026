import sys

file1 = r"C:\Users\pandy\.gemini\antigravity\scratch\acpc-helper\src\app\api\predict-round2\route.ts"
with open(file1, "r", encoding="utf-8") as f:
    content1 = f.read()

# Replace year and round in predict-round2
content1 = content1.replace('        year: "2026-27", // Targeting the current year\n', '')
content1 = content1.replace('        round: 1, // Comparing against Round 1 cutoffs\n', '')
content1 = content1.replace('        year: "2026-27",\n', '')
content1 = content1.replace('        round: 1,\n', '')

with open(file1, "w", encoding="utf-8") as f:
    f.write(content1)

file2 = r"C:\Users\pandy\.gemini\antigravity\scratch\acpc-helper\src\app\api\round2-options\route.ts"
with open(file2, "r", encoding="utf-8") as f:
    content2 = f.read()

# Replace round: 1 in round2-options
content2 = content2.replace('      where: { round: 1 },\n', '')
content2 = content2.replace('      where: { round: 1 }', '')

with open(file2, "w", encoding="utf-8") as f:
    f.write(content2)

print("Removed hardcoded year and round filters!")
