import sys

file1 = r"C:\Users\pandy\.gemini\antigravity\scratch\acpc-helper\src\app\api\predict-round2\route.ts"
with open(file1, "r", encoding="utf-8") as f:
    content = f.read()

content = content.replace('gte: rank * 0.85,', 'gte: rank * 0.70, // Relaxed to 30% window')

with open(file1, "w", encoding="utf-8") as f:
    f.write(content)

print("Widened sliding window!")
