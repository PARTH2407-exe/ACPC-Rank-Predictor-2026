import pdfplumber
import sys

def test_pdf(pdf_path):
    print(f"\n--- Parsing {pdf_path} ---")
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[0]
        
        # Try table extraction
        print("\nTABLE EXTRACTION:")
        table = page.extract_table()
        if table:
            for row in table[:10]:
                print(row)
        else:
            print("No table found.")

if __name__ == "__main__":
    test_pdf(sys.argv[1])
