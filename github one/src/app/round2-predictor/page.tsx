"use client";

import { useState, useEffect } from "react";
import { Sparkles, Bot, ArrowRight, Loader2, Target, AlertTriangle, ChevronDown, SearchX } from "lucide-react";
import { toast } from "sonner";

import type { CollegeCutoff, CollegeOption } from "@/types";
import { CATEGORIES } from "@/constants/colleges";

export default function Round2PredictorPage() {
  const [rank, setRank] = useState("");
  const [rankError, setRankError] = useState("");
  const [category, setCategory] = useState("GEN");

  // Dropdown state
  const [colleges, setColleges] = useState<CollegeOption[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [selectedCollege, setSelectedCollege] = useState("");
  const [availableBranches, setAvailableBranches] = useState<string[]>([]);
  const [selectedBranch, setSelectedBranch] = useState("");

  // Results state
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<CollegeCutoff[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [userRank, setUserRank] = useState(0);

  // Fetch dropdown options on mount
  useEffect(() => {
    async function fetchOptions() {
      try {
        const res = await fetch("/api/round2-options");
        const data = await res.json();
        setColleges(data.colleges || []);
      } catch {
        toast.error("Could not load college list.");
      } finally {
        setLoadingOptions(false);
      }
    }
    fetchOptions();
  }, []);

  // When college changes, update available branches and reset branch selection
  useEffect(() => {
    if (selectedCollege) {
      const found = colleges.find((c) => c.institute === selectedCollege);
      setAvailableBranches(found?.branches ?? []);
      setSelectedBranch("");
    } else {
      setAvailableBranches([]);
      setSelectedBranch("");
    }
  }, [selectedCollege, colleges]);

  const handleRankChange = (val: string) => {
    setRank(val);
    const n = Number(val);
    if (!val) { setRankError(""); return; }
    if (!Number.isInteger(n) || n <= 0) { setRankError("Rank must be a positive whole number."); return; }
    if (n > 40000) { setRankError("Rank cannot exceed 40,000."); return; }
    setRankError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rankNum = Number(rank);

    if (rankError || !rank || rankNum <= 0 || rankNum > 40000 || !Number.isInteger(rankNum)) {
      toast.error("Please enter a valid rank between 1 and 40,000.");
      return;
    }
    if (!selectedCollege) {
      toast.error("Please select your Round 1 college.");
      return;
    }
    if (!selectedBranch) {
      toast.error("Please select your Round 1 branch.");
      return;
    }

    setIsLoading(true);
    setHasSearched(false);
    setResults([]);

    try {
      const res = await fetch("/api/predict-round2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rank: rankNum,
          category,
          currentBranch: selectedBranch,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to predict upgrades.");

      setResults(data.results || []);
      setUserRank(rankNum);
      setHasSearched(true);

      if (data.results?.length > 0) {
        toast.success(`Found ${data.results.length} potential upgrade(s)!`);
      } else {
        toast.info("No highly probable upgrades found in the 15% window.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "An error occurred.";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const getProbabilityBadge = (closingRank: number, myRank: number) => {
    if (closingRank >= myRank * 0.95) {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/90 px-2.5 py-1 text-xs font-bold text-emerald-800 shadow-sm border border-emerald-200/80">
          <Target className="h-3 w-3" />
          High Probability (Safe)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/90 px-2.5 py-1 text-xs font-bold text-amber-800 shadow-sm border border-amber-200/80">
        <Sparkles className="h-3 w-3" />
        Borderline (Possible slide)
      </span>
    );
  };

  return (
    <>
      <style>{`
        @keyframes fadeSlideUp {
          0% { opacity: 0; transform: translateY(28px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes ripple {
          0%   { transform: scale(0.8); opacity: 0.6; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        .animate-fade-slide-up { animation: fadeSlideUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .ripple-ring {
          position: absolute; border-radius: 9999px;
          border: 2px solid rgba(34,211,238,0.45);
          animation: ripple 3s ease-out infinite;
        }
      `}</style>

      <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden flex flex-col items-center pb-32 sm:pb-12">

        {/* ── Background orb + ripples ── */}
        <div aria-hidden className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="h-72 w-72 rounded-full bg-cyan-400 blur-[90px] opacity-40 animate-pulse" />
          <div className="ripple-ring" style={{ width: 300, height: 300, top: -15, left: -15, animationDelay: "0s" }} />
          <div className="ripple-ring" style={{ width: 300, height: 300, top: -15, left: -15, animationDelay: "1s" }} />
          <div className="ripple-ring" style={{ width: 300, height: 300, top: -15, left: -15, animationDelay: "2s" }} />
        </div>

        <div className="relative z-10 w-full max-w-2xl animate-fade-slide-up">

          {/* ── Page Header ── */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/80 bg-gradient-to-br from-cyan-300 to-blue-600 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_24px_rgba(37,99,235,0.45)] relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/50 to-transparent rounded-t-3xl" />
              <Bot className="relative h-10 w-10 text-white drop-shadow-md" />
            </div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl" style={{ textShadow: "0 2px 4px rgba(255,255,255,0.9)" }}>
              Round 2{" "}
              <span className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
                Upgrade Assistant
              </span>
            </h1>
            <p className="mt-3 text-base font-semibold text-slate-700 max-w-md mx-auto">
              Let's see if we can slide you into a better seat. Tell me what you have, and I'll show you what's in reach.
            </p>
          </div>

          {/* ── Bot Glass Card ── */}
          <div className="rounded-3xl border border-white/70 bg-white/45 p-6 sm:p-10 backdrop-blur-2xl saturate-150 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] mb-10">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Rank */}
              <div>
                <label htmlFor="rank" className="mb-2 block text-sm font-bold text-slate-700">
                  Your ACPC Merit Rank
                </label>
                <input
                  id="rank"
                  type="number"
                  min="1"
                  max="40000"
                  step="1"
                  required
                  value={rank}
                  onChange={(e) => handleRankChange(e.target.value)}
                  placeholder="e.g., 4500 (Your exact merit number)"
                  className={`w-full min-h-[48px] rounded-2xl border-2 bg-white/50 px-5 py-4 text-lg text-slate-800 placeholder-slate-400/80 shadow-inner outline-none backdrop-blur-sm transition-all focus:bg-white/80 focus:ring-4 ${rankError ? "border-red-400 focus:border-red-400 focus:ring-red-300/50" : "border-white/70 focus:border-cyan-400 focus:ring-cyan-300/50"}`}
                />
                <p className="mt-2 text-xs font-medium text-slate-500">Based on official ACPC closing ranks. Data is for directional guidance.</p>
                {rankError && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-600">
                    <AlertTriangle className="h-3.5 w-3.5" /> {rankError}
                  </p>
                )}
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className="mb-2 block text-sm font-bold text-slate-700">
                  Category
                </label>
                <div className="relative">
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[48px] appearance-none rounded-2xl border-2 border-white/70 bg-white/50 px-5 py-4 text-lg text-slate-800 shadow-inner outline-none backdrop-blur-sm transition-all focus:border-cyan-400 focus:bg-white/80 focus:ring-4 focus:ring-cyan-300/50 pr-12"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                </div>
              </div>

              {/* Round 1 College */}
              <div>
                <label htmlFor="r1college" className="mb-2 block text-sm font-bold text-slate-700">
                  Round 1 College
                </label>
                <div className="relative">
                  <select
                    id="r1college"
                    value={selectedCollege}
                    onChange={(e) => setSelectedCollege(e.target.value)}
                    disabled={loadingOptions}
                    className="w-full min-h-[48px] appearance-none rounded-2xl border-2 border-white/70 bg-white/50 px-5 py-4 text-lg text-slate-800 shadow-inner outline-none backdrop-blur-sm transition-all focus:border-cyan-400 focus:bg-white/80 focus:ring-4 focus:ring-cyan-300/50 pr-12 disabled:opacity-60"
                  >
                    <option value="" className="text-slate-500">
                      {loadingOptions ? "Loading colleges…" : "e.g., L.D. College of Engineering"}
                    </option>
                    {colleges.map((c) => (
                      <option key={c.institute} value={c.institute}>{c.institute}</option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                </div>
              </div>

              {/* Round 1 Branch — only shown once a college is selected */}
              {selectedCollege && (
                <div className="animate-fade-slide-up">
                  <label htmlFor="r1branch" className="mb-2 block text-sm font-bold text-slate-700">
                    Round 1 Branch
                  </label>
                  <div className="relative">
                    <select
                      id="r1branch"
                      value={selectedBranch}
                      onChange={(e) => setSelectedBranch(e.target.value)}
                      className="w-full min-h-[48px] appearance-none rounded-2xl border-2 border-white/70 bg-white/50 px-5 py-4 text-lg text-slate800 shadow-inner outline-none backdrop-blur-sm transition-all focus:border-cyan-400 focus:bg-white/80 focus:ring-4 focus:ring-cyan-300/50 pr-12"
                    >
                      <option value="" className="text-slate-500">e.g., Mechanical Engineering</option>
                      {availableBranches.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !!rankError}
                className="group relative flex w-full cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 px-8 py-5 text-base font-bold text-white shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),_0_8px_24px_rgba(37,99,235,0.40)] transition-all hover:-translate-y-1 hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.8),_0_12px_32px_rgba(37,99,235,0.50)] active:translate-y-0 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/45 to-transparent" />
                <span className="relative z-10 flex items-center gap-2 drop-shadow-md">
                  {isLoading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Calculating slide probabilities...
                    </>
                  ) : (
                    <>
                      Predict My Upgrades
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </span>
              </button>

            </form>
          </div>

          {/* ── Results ── */}
          {hasSearched && (
            <div className="w-full">
              <h2 className="mb-6 text-2xl font-black text-slate-900 drop-shadow-sm text-center">
                Highly Probable{" "}
                <span className="bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">Upgrades</span>
              </h2>

              {results.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-white/60 bg-white/45 p-10 text-center backdrop-blur-2xl saturate-150 animate-fade-slide-up">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/80 bg-white/50">
                    <SearchX className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">We couldn't find an exact match for this combination.</h3>
                  <p className="mt-2 text-sm text-slate-600 max-w-sm">
                    Try expanding your search by selecting a different category, or adjusting your rank slightly to see borderline possibilities.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {results.map((college, index) => (
                    <div
                      key={college.id}
                      className="rounded-2xl border border-white/60 bg-white/45 p-5 backdrop-blur-2xl saturate-150 shadow-[0_8px_32px_0_rgba(31,38,135,0.12)] transition-all hover:scale-[1.02] hover:shadow-[0_12px_40px_rgba(31,38,135,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-slide-up"
                      style={{ animationDelay: `${index * 80}ms` }}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          {getProbabilityBadge(college.closingRank, userRank)}
                          {college.type && (
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{college.type}</span>
                          )}
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight break-words mb-1">
                          {college.institute}
                        </h3>
                        <p className="text-sm font-semibold text-blue-700">{college.branch}</p>
                      </div>

                      <div className="shrink-0 sm:text-right rounded-xl bg-white/50 p-3 sm:bg-transparent sm:p-0">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-0.5">Cutoff</p>
                        <p className="text-3xl font-black text-slate-900">{college.closingRank}</p>
                        {college.quota && (
                          <span className="inline-block mt-1 rounded bg-blue-100/80 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                            {college.quota}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
