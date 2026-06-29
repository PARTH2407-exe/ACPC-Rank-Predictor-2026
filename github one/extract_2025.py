import pdfplumber
import json
import re

pdf_path = r"C:\Users\pandy\.gemini\antigravity\brain\da35034f-f2e0-4104-bbbb-2bb0ab7ef104\media__1782106290378.pdf"
out_path = r"C:\Users\pandy\.gemini\antigravity\scratch\acpc-helper\2025_cutoffs.json"

cutoffs = []

def parse_rank(val):
    if not val or val == "------" or val == "******":
        return None
    try:
        # Some ranks might have decimals if it's actually marks or just formatting, but rank is usually int.
        # But wait, ACPC ranks can be based on marks if there's no rank yet. But OP_H_RANK is rank.
        val = val.strip().replace(",", "")
        return float(val)
    except:
        return None

def process_table(table):
    for row in table:
        if not row: continue
        # Row might be a list of strings
        # First row is headers
        if row[0] and "CNAME" in row[0]:
            continue
            
        cname = row[0] if len(row) > 0 else None
        iname = row[1] if len(row) > 1 else None
        inst_type = row[2] if len(row) > 2 else None
        
        if not cname or not iname:
            continue
            
        # Extract categories
        # Mapping: 3=OP_H_RANK, 5=SC_H_RANK, 7=ST_H_RANK, 9=SEBC_H_RANK, 11=EWS_H_RANK, 15=TFWS_H_RANK
        # Based on headers: CNAME(0) INAME(1) INST_TYPE(2) OP_H_RANK(3) OP_H_MARKS(4) SC_H_RANK(5) SC_H_MARKS(6) ST_H_RANK(7) ST_H_MARKS(8) SEBC_H_RANK(9) SEBC_H_MARKS(10) EWS_H_RANK(11) EWS_H_MARKS(12) ESM_H_RANK(13) ESM_H_MARKS(14) TFWS_H_RANK(15) TFWS_H_MARKS(16)
        
        cats = [
            ("GEN", 3),
            ("SC", 5),
            ("ST", 7),
            ("SEBC", 9),
            ("EWS", 11),
            ("TFWS", 15)
        ]
        
        for cat_name, idx in cats:
            if len(row) > idx:
                rank = parse_rank(row[idx])
                if rank is not None:
                    cutoffs.append({
                        "institute": iname.replace("\n", " "),
                        "branch": cname.replace("\n", " "),
                        "type": inst_type.replace("\n", " ") if inst_type else "Govt", # Fallback
                        "category": cat_name,
                        "closingRank": rank,
                        "year": "2025-26",
                        "round": 3,
                        "quota": "GUJCET Based"
                    })

with pdfplumber.open(pdf_path) as pdf:
    for page in pdf.pages:
        table = page.extract_table()
        if table:
            process_table(table)

print(f"Extracted {len(cutoffs)} cutoffs from 2025 PDF")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(cutoffs, f, indent=2)
