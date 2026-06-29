import sys

filepath = r"C:\Users\pandy\.gemini\antigravity\scratch\acpc-helper\src\app\predictor\page.tsx"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# Add states
state_addition = """
  const [boardScore, setBoardScore] = useState("");
  const [gujcetScore, setGujcetScore] = useState("");
  const [boardInputType, setBoardInputType] = useState<"marks" | "percentile">("marks");
  const [gujcetInputType, setGujcetInputType] = useState<"marks" | "percentile">("marks");
"""
content = content.replace('  const [boardScore, setBoardScore] = useState("");\n  const [gujcetScore, setGujcetScore] = useState("");\n', state_addition)

# Update validations
board_val = """
  const handleBoardScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setBoardScore(val);

    if (val === "") {
      setBoardError(null);
      return;
    }

    const num = Number(val);
    const maxVal = boardInputType === "marks" ? 300 : 100;

    if (boardInputType === "marks" && (val.includes(".") || val.includes("e") || val.includes("E"))) {
      setBoardError("Board marks cannot contain decimals.");
      return;
    }

    if (num < 0 || val.includes("-")) {
      setBoardError(`Board ${boardInputType} cannot be negative.`);
    } else if (num > maxVal) {
      setBoardError(`Board ${boardInputType} cannot exceed ${maxVal}.`);
    } else {
      setBoardError(null);
    }
  };
"""

gujcet_val = """
  const handleGujcetScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setGujcetScore(val);

    if (val === "") {
      setGujcetError(null);
      return;
    }

    const num = Number(val);
    const maxVal = gujcetInputType === "marks" ? 120 : 100;

    if (gujcetInputType === "marks" && (val.includes(".") || val.includes("e") || val.includes("E"))) {
      setGujcetError("GUJCET marks cannot contain decimals.");
      return;
    }

    if (num < 0 || val.includes("-")) {
      setGujcetError(`GUJCET ${gujcetInputType} cannot be negative.`);
    } else if (num > maxVal) {
      setGujcetError(`GUJCET ${gujcetInputType} cannot exceed ${maxVal}.`);
    } else {
      setGujcetError(null);
    }
  };
"""

content = content.replace(content[content.find("  const handleBoardScoreChange"):content.find("  const handleGujcetScoreChange")], board_val)
content = content.replace(content[content.find("  const handleGujcetScoreChange"):content.find("  async function handleSubmit")], gujcet_val)

# Update submit logic
submit_logic = """
    const bScore = Number(boardScore);
    const gScore = Number(gujcetScore);
    const bMax = boardInputType === "marks" ? 300 : 100;
    const gMax = gujcetInputType === "marks" ? 120 : 100;

    if (
      boardScore === "" ||
      bScore < 0 ||
      bScore > bMax ||
      (boardInputType === "marks" && !Number.isInteger(bScore))
    ) {
      setBoardError("Invalid Board score.");
      return;
    }
    if (
      gujcetScore === "" ||
      gScore < 0 ||
      gScore > gMax ||
      (gujcetInputType === "marks" && !Number.isInteger(gScore))
    ) {
      setGujcetError("Invalid GUJCET score.");
      return;
    }

    setResult(null);
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch("/api/predict-rank", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardScore: bScore,
          boardInputType,
          gujcetScore: gScore,
          gujcetInputType,
        }),
      });
"""
content = content.replace(content[content.find("    const bScore = Number(boardScore);"):content.find("      const data = await res.json();")], submit_logic)

# Replace Board UI
board_ui_old = """
          <div className="mb-5">
            <label
              htmlFor="boardScore"
              className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700 drop-shadow-sm"
            >
              <span>Board PCM Score</span>
              <span className="text-xs font-bold text-slate-600">
                out of 100
              </span>
            </label>
            <input
              id="boardScore"
              type="number"
              step="1"
              min="0"
              max="100"
"""
board_ui_new = """
          <div className="mb-5">
            <label
              htmlFor="boardScore"
              className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700 drop-shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span>Board PCM Score</span>
                <div className="flex rounded-md bg-white/50 p-1 shadow-inner border border-white/60">
                  <button type="button" onClick={() => { setBoardInputType("marks"); setBoardScore(""); setBoardError(null); }} className={`px-2 py-0.5 text-[10px] font-bold rounded-sm uppercase tracking-wider transition-all ${boardInputType === "marks" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>Marks</button>
                  <button type="button" onClick={() => { setBoardInputType("percentile"); setBoardScore(""); setBoardError(null); }} className={`px-2 py-0.5 text-[10px] font-bold rounded-sm uppercase tracking-wider transition-all ${boardInputType === "percentile" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>Percentile</button>
                </div>
              </div>
              <span className="text-xs font-bold text-slate-600">
                out of {boardInputType === "marks" ? "300" : "100"}
              </span>
            </label>
            <input
              id="boardScore"
              type="number"
              step={boardInputType === "marks" ? "1" : "0.01"}
              min="0"
              max={boardInputType === "marks" ? "300" : "100"}
"""
content = content.replace(board_ui_old.strip(), board_ui_new.strip())

# Replace GUJCET UI
gujcet_ui_old = """
          <div className="mb-8">
            <label
              htmlFor="gujcetScore"
              className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700 drop-shadow-sm"
            >
              <span>GUJCET Score</span>
              <span className="text-xs font-bold text-slate-600">
                out of 120
              </span>
            </label>
            <input
              id="gujcetScore"
              type="number"
              step="1"
              min="0"
              max="120"
"""
gujcet_ui_new = """
          <div className="mb-8">
            <label
              htmlFor="gujcetScore"
              className="mb-2 flex items-center justify-between text-sm font-bold text-slate-700 drop-shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span>GUJCET Score</span>
                <div className="flex rounded-md bg-white/50 p-1 shadow-inner border border-white/60">
                  <button type="button" onClick={() => { setGujcetInputType("marks"); setGujcetScore(""); setGujcetError(null); }} className={`px-2 py-0.5 text-[10px] font-bold rounded-sm uppercase tracking-wider transition-all ${gujcetInputType === "marks" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>Marks</button>
                  <button type="button" onClick={() => { setGujcetInputType("percentile"); setGujcetScore(""); setGujcetError(null); }} className={`px-2 py-0.5 text-[10px] font-bold rounded-sm uppercase tracking-wider transition-all ${gujcetInputType === "percentile" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}>Percentile</button>
                </div>
              </div>
              <span className="text-xs font-bold text-slate-600">
                out of {gujcetInputType === "marks" ? "120" : "100"}
              </span>
            </label>
            <input
              id="gujcetScore"
              type="number"
              step={gujcetInputType === "marks" ? "1" : "0.01"}
              min="0"
              max={gujcetInputType === "marks" ? "120" : "100"}
"""
content = content.replace(gujcet_ui_old.strip(), gujcet_ui_new.strip())

with open(filepath, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated page.tsx")
