import pdfplumber
import glob

pdfs = glob.glob(r"C:\Users\pandy\.gemini\antigravity\brain\da35034f-f2e0-4104-bbbb-2bb0ab7ef104\*.pdf")
for f in pdfs:
    print(f"--- {f} ---")
    try:
        with pdfplumber.open(f) as pdf:
            print(pdf.pages[0].extract_text()[:300])
    except Exception as e:
        print("Error:", e)
    print("\n")
