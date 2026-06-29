"use client";

import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Landmark,
  GraduationCap,
  Loader2,
  AlertTriangle,
  Compass,
  ChevronDown,
  X,
  Building2,
  Award,
  SlidersHorizontal,
  ArrowUpDown,
  Bookmark,
} from "lucide-react";
import { toast } from "sonner";

import type { CollegeCutoff } from "@/types";
import { ALL_COLLEGE_TYPES, ALL_QUOTAS, TYPE_LABELS } from "@/constants/colleges";

export default function CollegesPage() {
  const searchParams = useSearchParams();
  const [rank, setRank] = useState<string>("");
  const [category, setCategory] = useState<string>("GEN");
  const [rawResults, setRawResults] = useState<CollegeCutoff[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Filter states
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [selectedQuotas, setSelectedQuotas] = useState<string[]>([]);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [selectedRoundFilter, setSelectedRoundFilter] = useState<string>("2026-27 R1");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showFilters, setShowFilters] = useState(true);
  const [displayCount, setDisplayCount] = useState(30);

  // Pre-select branch filter from ?branch= URL param (set by Branch Finder)
  useEffect(() => {
    const branchParam = searchParams.get("branch");
    if (branchParam && ALL_BRANCHES.includes(branchParam)) {
      setSelectedBranches([branchParam]);
    }
  }, [searchParams]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const rankNum = Number(rank);
    if (rankNum < 1 || rankNum > 40000 || !Number.isInteger(rankNum)) {
      setError("Please enter a valid rank between 1 and 40,000 without decimals.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setRawResults([]);
    setHasSearched(false);
    setDisplayCount(30);
    setSelectedTypes([]);
    setSelectedQuotas([]);
    setSelectedBranches([]);

    try {
      const res = await fetch("/api/predict-colleges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rank: Number(rank), category }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong."); return; }
      setRawResults(data.colleges || []);
      setHasSearched(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to connect to server.");
    } finally {
      setIsLoading(false);
    }
  }

  // Extract dynamic list of unique branches from data
  const ALL_BRANCHES = useMemo(() => {
    const branches = new Set<string>();
    rawResults.forEach(c => {
      if (c.branch && c.branch !== "Merged in PDF") branches.add(c.branch);
    });
    return Array.from(branches).sort();
  }, [rawResults]);

  // Apply filters
  const filtered = useMemo(() => {
    let r = rawResults;

    // Round filter
    if (selectedRoundFilter === "2026-27 R1") {
      r = r.filter(c => c.year === "2026-27" && c.round === 1);
    } else {
      r = r.filter(c => c.year === "2025-26" && c.round === 3);
    }

    if (selectedTypes.length > 0) r = r.filter(c => c.type && selectedTypes.includes(c.type));
    if (selectedQuotas.length > 0) r = r.filter(c => {
      const q = c.quota?.replace(/\s+/g, " ").trim() || "GUJCET Based";
      return selectedQuotas.includes(q);
    });
    if (selectedBranches.length > 0) r = r.filter(c => selectedBranches.includes(c.branch));
    
    r = [...r].sort((a, b) => sortOrder === "asc" ? a.closingRank - b.closingRank : b.closingRank - a.closingRank);
    return r;
  }, [rawResults, selectedTypes, selectedQuotas, selectedBranches, sortOrder, selectedRoundFilter]);

  function toggleFilter<T>(arr: T[], item: T, setArr: (v: T[]) => void) {
    setArr(arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item]);
  }

  function clearAllFilters() {
    setSelectedTypes([]);
    setSelectedQuotas([]);
    setSelectedBranches([]);
  }

  const activeFilterCount = selectedTypes.length + selectedQuotas.length + selectedBranches.length;

  return (
    <main className="relative min-h-screen px-4 py-12 text-slate-800 sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">

        {/* ── HEADER ──────────────────────── */}
        <div className="mb-10 text-center drop-shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-cyan-400 to-blue-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_16px_rgba(56,189,248,0.25)]">
            <Compass className="h-8 w-8 text-white drop-shadow-md" />
          </div>
          <h1
            className="text-4xl font-black tracking-tight text-slate-800 sm:text-5xl"
            style={{ textShadow: "0 1px 2px rgba(255,255,255,0.6)" }}
          >
            College <span className="text-blue-600">Explorer</span>
          </h1>
          <p className="mt-3 text-base font-medium text-slate-500">
            Enter your rank and category — then slice and dice by college type, branch, and city.
          </p>
        </div>

        {/* ── SEARCH CARD ──────────────────────── */}
        <div className="mx-auto mb-8 max-w-4xl rounded-3xl border border-white/70 bg-white/45 p-6 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150 sm:p-8">
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200/60 bg-red-100/80 p-4 backdrop-blur-xl">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
              <p className="text-sm font-semibold text-red-800">{error}</p>
            </div>
          )}
          <form onSubmit={handleSearch} className="flex flex-col gap-4 md:flex-row md:items-end">
            <div className="flex-1">
              <label htmlFor="rank" className="mb-2 block text-sm font-bold text-slate-600">Your ACPC Merit Rank</label>
              <input
                id="rank" type="number" min="1" max="40000" step="1" required value={rank}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > 40000) {
                    setError("Merit Rank cannot be greater than 40,000.");
                  } else if (val < 1 && e.target.value !== "") {
                    setError("Merit Rank cannot be less than 1.");
                  } else {
                    setError(null);
                  }
                  setRank(e.target.value);
                }}
                placeholder="e.g., 4500 (Your exact merit number)"
                className="w-full rounded-xl border-2 border-white/70 bg-white/50 px-5 py-4 text-lg text-slate-800 placeholder-blue-300/60 shadow-inner outline-none backdrop-blur-sm transition-all focus:ring-4 focus:ring-cyan-300/50 min-h-[48px]"
              />
              <p className="text-xs text-slate-500 mt-2 font-medium">Based on official ACPC closing ranks. Data is for directional guidance.</p>
            </div>
            <div className="flex-1">
              <label htmlFor="category" className="mb-2 block text-sm font-bold text-slate-600">Category</label>
              <select
                id="category" value={category} onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none rounded-xl border-2 border-white/70 bg-white/50 px-5 py-4 text-lg text-slate-800 shadow-inner outline-none backdrop-blur-sm transition-all focus:ring-4 focus:ring-cyan-300/50 min-h-[48px]"
              >
                <option value="GEN">OPEN (General)</option>
                <option value="SEBC">SEBC (OBC)</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
                <option value="TFWS">TFWS (Tuition Fee Waiver)</option>
              </select>
            </div>
            <button
              type="submit" disabled={isLoading}
              className="group relative flex h-[60px] w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full border border-sky-200 bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 px-8 font-bold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),_0_8px_16px_rgba(37,99,235,0.4)] transition-all hover:scale-[1.02] disabled:opacity-70 md:w-auto"
            >
              <span className="pointer-events-none absolute left-0 right-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/40 to-transparent" />
              <span className="relative z-10 flex items-center gap-2 drop-shadow-md">
                {isLoading ? <><Loader2 className="h-5 w-5 animate-spin" /><span>Scanning 10,000+ seat allotments...</span></> : <><Search className="h-5 w-5" /><span>Find Colleges</span></>}
              </span>
            </button>
          </form>
        </div>

        {/* ── RESULTS AREA ──────────────────────── */}
        {hasSearched && !isLoading && (
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">

            {/* ── FILTER SIDEBAR ──────────────────────── */}
            <aside className="w-full shrink-0 lg:w-80">
              <div className="sticky top-20 overflow-hidden rounded-3xl border border-white/70 bg-white/45 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150">
                {/* Sidebar header */}
                <div className="flex items-center justify-between border-b border-white/50 bg-white/20 px-6 py-4">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="h-5 w-5 text-blue-500" />
                    <span className="text-sm font-bold uppercase tracking-wider text-slate-700">Filters</span>
                    {activeFilterCount > 0 && (
                      <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] font-black text-white">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>
                  {activeFilterCount > 0 && (
                    <button onClick={clearAllFilters} className="flex cursor-pointer items-center gap-1 text-xs font-bold text-red-500 transition-colors hover:text-red-700">
                      <X className="h-3 w-3" /> Clear All
                    </button>
                  )}
                </div>

                <div className="space-y-6 p-5">
                  {/* Admission Round */}
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500">
                      <SlidersHorizontal className="h-3.5 w-3.5" /> Admission Round
                    </p>
                    <div className="flex gap-1 overflow-hidden rounded-xl border border-white/60 bg-white/30 p-1 shadow-inner">
                      {[
                        { id: "2026-27 R1", label: "2026-27 (Round 1)" },
                        { id: "2025-26 R3", label: "Last Year (Round 3)" }
                      ].map(opt => (
                        <button
                          key={opt.id}
                          onClick={() => setSelectedRoundFilter(opt.id)}
                          className={`flex-1 cursor-pointer rounded-lg px-1 py-2 text-center text-[10px] font-bold leading-tight transition-all ${selectedRoundFilter === opt.id ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:bg-white/50 hover:text-slate-700"}`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Results count */}
                  <div className="rounded-2xl border border-white/60 bg-white/30 px-4 py-3 text-center">
                    <span className="text-2xl font-black text-blue-600">{filtered.length}</span>
                    <span className="ml-2 text-xs font-semibold text-slate-500">colleges found</span>
                    {rawResults.length !== filtered.length && (
                      <p className="mt-0.5 text-[10px] text-slate-400">of {rawResults.length} total results</p>
                    )}
                  </div>

                  {/* Sort */}
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500">
                      <ArrowUpDown className="h-3.5 w-3.5" /> Sort by Closing Rank
                    </p>
                    <div className="flex overflow-hidden rounded-xl border border-white/60 bg-white/30 shadow-inner">
                      {(["asc", "desc"] as const).map((order) => (
                        <button
                          key={order}
                          onClick={() => setSortOrder(order)}
                          className={`flex-1 cursor-pointer py-2.5 text-xs font-bold transition-all ${sortOrder === order ? "bg-blue-500 text-white shadow-md" : "text-slate-600 hover:bg-white/50"}`}
                        >
                          {order === "asc" ? "Low → High" : "High → Low"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* College Type filter */}
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500">
                      <Building2 className="h-3.5 w-3.5" /> College Type
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ALL_COLLEGE_TYPES.map((t) => {
                        const isSelected = selectedTypes.includes(t);
                        const meta = TYPE_LABELS[t];
                        return (
                          <button
                            key={t}
                            onClick={() => toggleFilter(selectedTypes, t, setSelectedTypes)}
                            className={`relative cursor-pointer overflow-hidden rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                              isSelected
                                ? `bg-gradient-to-b ${meta.color} text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.4),_0_2px_6px_rgba(0,0,0,0.15)]`
                                : "border border-white/60 bg-white/40 text-slate-600 hover:bg-white/80"
                            }`}
                          >
                            {isSelected && <span className="pointer-events-none absolute left-0 right-0 top-0 h-1/2 rounded-t-full bg-white/20" />}
                            <span className="relative">{meta?.label ?? t}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quota filter */}
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500">
                      <Award className="h-3.5 w-3.5" /> Admission Quota
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {ALL_QUOTAS.map((q) => {
                        const isSelected = selectedQuotas.includes(q);
                        return (
                          <button
                            key={q}
                            onClick={() => toggleFilter(selectedQuotas, q, setSelectedQuotas)}
                            className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                              isSelected
                                ? "bg-gradient-to-b from-blue-400 to-blue-600 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),_0_2px_6px_rgba(59,130,246,0.3)]"
                                : "border border-white/60 bg-white/40 text-slate-600 hover:bg-white/80"
                            }`}
                          >
                            {q}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Branch filter */}
                  <div>
                    <p className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500">
                      <GraduationCap className="h-3.5 w-3.5" /> Preferred Branch
                    </p>
                    <div className="custom-scroll max-h-56 space-y-1.5 overflow-y-auto pr-1">
                      {ALL_BRANCHES.map((b) => {
                        const isSelected = selectedBranches.includes(b);
                        return (
                          <button
                            key={b}
                            onClick={() => toggleFilter(selectedBranches, b, setSelectedBranches)}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition-all ${
                              isSelected
                                ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]"
                                : "border border-white/60 bg-white/40 text-slate-600 hover:bg-white/70"
                            }`}
                          >
                            <span>{b}</span>
                            {isSelected && <X className="ml-1 h-3 w-3 shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </aside>

            {/* ── RESULTS GRID ──────────────────────── */}
            <section className="min-w-0 flex-1">
              {filtered.length === 0 ? (
                <div className="rounded-3xl border border-white/70 bg-white/45 p-12 text-center shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-white/80 bg-white/50">
                    <Search className="h-8 w-8 text-slate-400" />
                  </div>
                  <h3 className="mb-2 text-xl font-bold text-slate-700">We couldn't find an exact match for this combination.</h3>
                  <p className="text-sm text-slate-500">Try expanding your search by selecting a different category, or adjusting your rank slightly to see borderline possibilities.</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filtered.slice(0, displayCount).map((college, index) => {
                      const typeMeta = TYPE_LABELS[college.type ?? ""] ?? { label: college.type ?? "—", color: "from-slate-400 to-slate-600" };
                      return (
                        <div
                          key={college.id}
                          className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/70 bg-white/45 p-5 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] backdrop-blur-2xl saturate-150 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_16px_40px_rgba(31,38,135,0.2)] animate-in fade-in slide-in-from-bottom-4"
                          style={{ animationDelay: `${index * 100}ms`, animationFillMode: "both" }}
                        >
                          {/* Top row */}
                          <div className="mb-3 flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${typeMeta.color} shadow-[inset_0_1px_2px_rgba(255,255,255,0.5)]`}>
                                <Landmark className="h-4 w-4 text-white drop-shadow-sm" />
                              </div>
                              {college.type && (
                                <span className={`relative overflow-hidden rounded-full bg-gradient-to-b ${typeMeta.color} px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]`}>
                                  <span className="absolute left-0 right-0 top-0 h-1/2 rounded-t-full bg-white/20" />
                                  <span className="relative">{typeMeta.label}</span>
                                </span>
                              )}
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toast.success(`✅ ${college.institute} added to Choice List`, { 
                                  className: "aero-glass-panel border-white/60 !bg-white/45 backdrop-blur-xl text-slate-800 font-bold" 
                                });
                              }}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 bg-white/40 text-blue-500 shadow-sm transition-all hover:scale-110 hover:bg-white/70"
                              title="Bookmark College"
                            >
                              <Bookmark className="h-4 w-4 drop-shadow-sm" />
                            </button>
                          </div>

                          {/* Institute name */}
                          <h3 className="mb-1 line-clamp-2 text-sm font-black leading-snug text-slate-800 break-words break-normal">
                            {college.institute}
                          </h3>

                          {/* Branch chip */}
                          {college.branch && college.branch !== "Merged in PDF" && (
                            <div className="mb-4 flex items-center gap-1.5">
                              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                              <span className="rounded-full bg-sky-100/70 px-2 py-0.5 text-xs font-bold leading-none text-sky-700">{college.branch}</span>
                            </div>
                          )}

                          {/* Bottom row - closing rank */}
                          <div className="mt-auto flex items-end justify-between border-t border-white/50 pt-3">
                            <div>
                              <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Closing Rank</span>
                              <span className="text-2xl font-black leading-none text-blue-700 drop-shadow-sm">#{college.closingRank.toLocaleString()}</span>
                            </div>
                            <div className="flex flex-col items-end gap-1.5">
                              {college.vacantSeats !== null && college.vacantSeats > 0 && (
                                <span className="whitespace-nowrap rounded-lg border border-emerald-300 bg-emerald-100 px-2 py-1 text-[10px] font-bold text-emerald-800 shadow-sm backdrop-blur-sm">
                                  {college.vacantSeats} Vacant Seats
                                </span>
                              )}
                              {college.quota && (
                                <span className="rounded-lg border border-white/60 bg-blue-50/60 px-2 py-1 text-[10px] font-bold text-blue-600 backdrop-blur-sm">
                                  {college.quota.replace(/\s+/g, " ").trim()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Load More */}
                  {displayCount < filtered.length && (
                    <div className="mt-8 flex justify-center">
                      <button
                        onClick={() => setDisplayCount(c => c + 30)}
                        className="relative flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-sky-200 bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 px-8 py-3.5 font-bold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),_0_8px_16px_rgba(37,99,235,0.4)] transition-all hover:scale-[1.02]"
                      >
                        <span className="pointer-events-none absolute left-0 right-0 top-0 h-1/2 rounded-t-full bg-white/30" />
                        <span className="relative z-10 flex items-center gap-2 drop-shadow-md">
                          <ChevronDown className="h-4 w-4" />
                          Load More ({filtered.length - displayCount} remaining)
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}

        {/* ── INITIAL EMPTY STATE ──────────────────────── */}
        {!hasSearched && !isLoading && (
          <div className="mx-auto mt-4 max-w-2xl rounded-3xl border border-white/70 bg-white/45 p-12 text-center shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/80 bg-gradient-to-br from-blue-200 to-cyan-400 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8)]">
              <Award className="h-10 w-10 text-white drop-shadow-md" />
            </div>
            <h3 className="mb-2 text-2xl font-black text-slate-700">Ready to Explore?</h3>
            <p className="text-sm font-medium leading-relaxed text-slate-500">
              Enter your ACPC merit rank and category above to see all colleges you qualify for, then use the smart filters to narrow down by type, branch, and city.
            </p>
          </div>
        )}
      </div>

      <style>{`
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.2); border-radius: 4px; }
        .custom-scroll::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.4); border-radius: 4px; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </main>
  );
}
