"use client";

import { useState } from "react";
import {
  Rocket,
  Award,
  Activity,
  BarChart3,
  AlertTriangle,
  Loader2,
  Sparkles,
} from "lucide-react";

import type { PredictionResult } from "@/types";

export default function PredictorPage() {

  const [boardScore, setBoardScore] = useState("");
  const [gujcetScore, setGujcetScore] = useState("");
  const [boardInputType, setBoardInputType] = useState<"marks" | "percentile">("marks");
  const [gujcetInputType, setGujcetInputType] = useState<"marks" | "percentile">("marks");
  const [boardError, setBoardError] = useState<string | null>(null);
  const [gujcetError, setGujcetError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);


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
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (boardError || gujcetError) return;

    // Final safety check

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
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }

      setResult(data as PredictionResult);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error – could not reach the server."
      );
    } finally {
      setIsLoading(false);
    }
  }

  const isFormValid =
    !boardError &&
    !gujcetError &&
    boardScore.trim() !== "" &&
    gujcetScore.trim() !== "";

  return (
    <main className="min-h-screen px-4 py-10 text-slate-900 sm:py-16">
      <div className="mx-auto max-w-lg relative z-10">
        {/* ── Header ────────────────────────────────────────── */}
        <div className="text-center mb-10">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-500 border border-white/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_20px_rgba(56,189,248,0.25)] backdrop-blur-md">
            <Rocket className="h-8 w-8 text-white drop-shadow-md" />
          </div>
          <h1
            className="text-4xl font-black text-slate-900 sm:text-5xl"
            style={{ textShadow: "0 2px 4px rgba(255,255,255,0.8)" }}
          >
            Predict Your Rank
          </h1>
          <p className="text-sm font-bold text-slate-700 mt-3 max-w-sm mx-auto">
            Enter your Board &amp; GUJCET scores below to estimate your ACPC
            merit rank.
          </p>
        </div>

        {/* ── Error Alert ───────────────────────────────────── */}
        {error && (
          <div className="animate-shake mb-6 flex items-start gap-3 rounded-2xl border border-white/60 bg-red-100/90 px-5 py-4 backdrop-blur-xl saturate-150 shadow-[0_4px_12px_rgba(220,38,38,0.15)]">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 drop-shadow-sm" />
            <p className="text-sm font-bold leading-relaxed text-red-900">
              {error}
            </p>
          </div>
        )}

        {/* ── Form Card (Aero Glass) ────────────────────────── */}
        <form
          onSubmit={handleSubmit}
          className="bg-white/45 backdrop-blur-2xl saturate-150 border border-white/60 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] rounded-3xl p-6 sm:p-8"
        >
          <h2 className="mb-6 flex items-center gap-2 text-lg font-bold text-slate-800 drop-shadow-sm">
            <Sparkles className="h-5 w-5 text-cyan-500" />
            Score Details
          </h2>

          {/* Board Score */}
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
              required
              placeholder="e.g. 85"
              value={boardScore}
              onChange={handleBoardScoreChange}
              className={`w-full rounded-xl bg-white/60 backdrop-blur-sm border-2 shadow-inner px-4 py-3.5 min-h-[48px] text-slate-900 font-medium placeholder-blue-400/60 outline-none transition-all focus:ring-4 focus:bg-white/90 ${
                boardError
                  ? "border-red-400 focus:ring-red-300/50 focus:border-red-500"
                  : "border-white/70 focus:ring-cyan-300/50 focus:border-cyan-400"
              }`}
            />
            {boardError && (
              <p className="mt-2 text-sm font-bold text-red-600 drop-shadow-sm flex items-center gap-1.5 animate-fadeSlideUp">
                <AlertTriangle className="h-4 w-4" />
                {boardError}
              </p>
            )}
          </div>

          {/* GUJCET Score */}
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
              required
              placeholder="e.g. 95"
              value={gujcetScore}
              onChange={handleGujcetScoreChange}
              className={`w-full rounded-xl bg-white/60 backdrop-blur-sm border-2 shadow-inner px-4 py-3.5 min-h-[48px] text-slate-900 font-medium placeholder-blue-400/60 outline-none transition-all focus:ring-4 focus:bg-white/90 ${
                gujcetError
                  ? "border-red-400 focus:ring-red-300/50 focus:border-red-500"
                  : "border-white/70 focus:ring-cyan-300/50 focus:border-cyan-400"
              }`}
            />
            {gujcetError && (
              <p className="mt-2 text-sm font-bold text-red-600 drop-shadow-sm flex items-center gap-1.5 animate-fadeSlideUp">
                <AlertTriangle className="h-4 w-4" />
                {gujcetError}
              </p>
            )}
          </div>

          {/* Submit Button (Aero Gloss) */}
          <button
            type="submit"
            disabled={isLoading || !isFormValid}
            className="relative flex w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 border border-blue-300 shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),_0_8px_24px_rgba(37,99,235,0.40)] px-6 py-4 text-base font-bold text-white transition-all hover:from-cyan-200 hover:via-blue-300 hover:to-blue-500 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {/* Glossy top-half reflection */}
            <span className="pointer-events-none absolute top-0 left-0 right-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/60 to-transparent" />

            <span className="relative z-10 flex items-center gap-2 drop-shadow-md">
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Rocket className="h-5 w-5" />
              )}
              {isLoading ? "Crunching historical ACPC archives..." : "Calculate Estimated Rank"}
            </span>
          </button>
        </form>

        {/* ── Results Card (Aero Glass) ─────────────────────── */}
        {result && (
          <div className="animate-fadeSlideUp mt-8 overflow-hidden rounded-3xl bg-white/45 backdrop-blur-2xl saturate-150 border border-white/60 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)]">
            {/* Header */}
            <div className="border-b border-white/50 bg-white/40 px-6 py-4 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8)]">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-700 drop-shadow-sm">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                Prediction Result
              </p>
            </div>

            {/* ── Hero Rank ────────────────────────────────── */}
            <div className="flex flex-col items-center px-6 pt-8 pb-8">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/80 bg-gradient-to-br from-yellow-300 to-amber-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_4px_12px_rgba(251,191,36,0.4)]">
                <Award className="h-7 w-7 text-white drop-shadow-md" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600">
                Estimated Merit Rank
              </span>
              {result.estimatedRank === 0 ? (
                <>
                  <span className="mt-2 text-5xl font-black tracking-tight text-slate-500 drop-shadow-md sm:text-6xl">
                    —
                  </span>
                  <span className="mt-4 rounded-xl border border-white/60 bg-amber-100/90 px-4 py-2 text-xs font-bold text-amber-800 shadow-sm backdrop-blur-md">
                    Rank data not seeded yet — percentile shown below
                  </span>
                </>
              ) : (
                <span className="mt-2 text-slate-900 text-6xl font-black tracking-tight drop-shadow-md sm:text-7xl">
                  #{result.estimatedRank.toLocaleString()}
                </span>
              )}
            </div>

            {/* ── Secondary Stats ──────────────────────────── */}
            <div className="grid grid-cols-2 divide-x divide-white/50 border-t border-white/50 bg-white/30">
              {/* Composite Score */}
              <div className="flex flex-col items-center gap-2 px-4 py-6">
                <BarChart3 className="h-6 w-6 text-blue-600 drop-shadow-sm" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
                  Composite
                </span>
                <span className="text-3xl font-bold text-slate-800 drop-shadow-sm">
                  {result.compositeScore.toFixed(1)}
                </span>
              </div>

              {/* Percentile */}
              <div className="flex flex-col items-center gap-2 px-4 py-6">
                <Activity className="h-6 w-6 text-emerald-600 drop-shadow-sm" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">
                  Percentile
                </span>
                <span className="text-3xl font-bold text-slate-800 drop-shadow-sm">
                  {result.predictedPercentile.toFixed(2)}
                  <span className="text-xl text-slate-600">%</span>
                </span>
                {/* Glossy percentile bar */}
                <div className="mt-2 h-2.5 w-full max-w-[140px] overflow-hidden rounded-full border border-white/60 bg-slate-300/50 shadow-inner">
                  <div
                    className="relative h-full rounded-full bg-gradient-to-b from-emerald-400 to-emerald-500 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)] transition-all duration-1000 ease-out"
                    style={{
                      width: `${Math.min(100, result.predictedPercentile)}%`,
                    }}
                  >
                    <div className="absolute top-0 left-0 right-0 h-1/2 bg-white/40" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="mt-8 text-center text-xs font-medium text-slate-600 drop-shadow-sm">
          Based on a 50/50 Board + GUJCET composite percentile formula.
          <br />
          Predictions are estimates only and may vary from actual ACPC results.
        </p>
      </div>

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeSlideUp {
          animation: fadeSlideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          15%, 45%, 75% { transform: translateX(-4px); }
          30%, 60% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </main>
  );
}
