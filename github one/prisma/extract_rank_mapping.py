import pdfplumber
import json
import re
import sys

def extract_rank_mapping(pdf_path, output_path):
    print(f"Extracting rank mappings from {pdf_path}...")
    mappings = []
    
    with pdfplumber.open(pdf_path) as pdf:
        for page_idx, page in enumerate(pdf.pages):
            text = page.extract_text()
            if not text: continue
            
            lines = text.split('\n')
            for line in lines:
                parts = line.split()
                for i in range(len(parts) - 1):
                    rank_str = parts[i]
                    mark_str = parts[i+1]
                    
                    if rank_str.isdigit():
                        try:
                            rank = int(rank_str)
                            mark = float(mark_str)
                            if 0 <= mark <= 100 and rank > 0:
                                mappings.append({"rank": rank, "percentile": mark})
                        except ValueError:
                            pass
                            
    unique_mappings = {}
    for m in mappings:
        unique_mappings[m["rank"]] = m["percentile"]
        
    final_list = [{"rank": k, "percentile": v} for k, v in unique_mappings.items()]
    final_list.sort(key=lambda x: x["rank"])
    
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(final_list, f, indent=2)
        
    print(f"Extracted {len(final_list)} unique rank-percentile mappings to {output_path}")

if __name__ == '__main__':
    pdf_path = r"C:\Users\pandy\.gemini\antigravity\brain\da35034f-f2e0-4104-bbbb-2bb0ab7ef104\media__1782106290378.pdf"
    output_path = "rank_mapping.json"
    extract_rank_mapping(pdf_path, output_path)
