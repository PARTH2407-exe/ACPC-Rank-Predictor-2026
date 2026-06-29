import pdfplumber
import sys
import json
import re

def clean_text(text):
    if not text:
        return ""
    # Replace newlines with spaces and multiple spaces with a single space
    return re.sub(r'\s+', ' ', text).strip()

def main(intake_pdf, cutoffs_pdf, output_json):
    print(f"Parsing Intake PDF: {intake_pdf}")
    vacant_map = {}
    
    with pdfplumber.open(intake_pdf) as pdf:
        for page in pdf.pages:
            table = page.extract_table()
            if not table:
                continue
            for row in table:
                if not row or len(row) < 5 or row[0] == 'Inst_Name':
                    continue
                inst_name = clean_text(row[0])
                course_name = clean_text(row[1])
                quota = clean_text(row[2]).upper()
                try:
                    intake = int(row[3])
                    allotted = int(row[4])
                    vacant = max(0, intake - allotted)
                    key = f"{inst_name}||{course_name}||{quota}"
                    vacant_map[key] = vacant
                except (ValueError, TypeError):
                    continue

    print(f"Extracted {len(vacant_map)} intake records.")

    print(f"Parsing Cutoffs PDF: {cutoffs_pdf}")
    records = []
    
    with pdfplumber.open(cutoffs_pdf) as pdf:
        for page in pdf.pages:
            table = page.extract_table()
            if not table:
                continue
            for row in table:
                if not row or len(row) < 6 or row[0] == 'Inst_Name':
                    continue
                
                inst_name = clean_text(row[0])
                course_name = clean_text(row[1])
                category = clean_text(row[2]).upper()
                if "PH" in category and "-" not in category:
                    category = category.replace("PH", "-PH")
                board = clean_text(row[3]).upper()
                inst_type = clean_text(row[4]).upper()
                if "GOVT" in inst_type or "GIA" in inst_type:
                    inst_type = "Govt"
                
                try:
                    rank = float(clean_text(row[5]))
                except ValueError:
                    continue

                key = f"{inst_name}||{course_name}||{board}"
                vacant = vacant_map.get(key, None)

                records.append({
                    "institute": inst_name,
                    "branch": course_name,
                    "category": category,
                    "quota": board,
                    "type": inst_type,
                    "closingRank": rank,
                    "year": "2026-27",
                    "round": 1,
                    "vacantSeats": vacant
                })

    print(f"Extracted {len(records)} cutoff records.")
    
    with open(output_json, 'w', encoding='utf-8') as f:
        json.dump(records, f, indent=2)
    print(f"Saved to {output_json}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3])
