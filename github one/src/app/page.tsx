import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Lightbulb,
  Sparkles,
  Zap,
} from "lucide-react";

export default function HomePage() {
  return (
    <>
      <style>{`
        @keyframes fadeSlideUp {
          0% { opacity: 0; transform: translateY(24px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-slide-up {
          animation: fadeSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .animate-fade-slide-up-delay-1 {
          animation: fadeSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.12s both;
        }
        .animate-fade-slide-up-delay-2 {
          animation: fadeSlideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.24s both;
        }
        @keyframes shimmer {
          0%,100% { background-position: -200% center; }
          50% { background-position: 200% center; }
        }
      `}</style>

      <main className="min-h-screen flex flex-col items-center justify-center p-4">
        {/* ── Hero Card ── */}
        <div className="aero-glass-panel max-w-4xl w-full rounded-3xl p-10 md:p-16 text-center relative overflow-hidden animate-fade-slide-up">
          {/* Decorative vibrant blurred orbs */}
          <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-cyan-400 mix-blend-multiply blur-3xl opacity-30 animate-pulse pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-emerald-400 mix-blend-multiply blur-3xl opacity-30 animate-pulse pointer-events-none" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-violet-400 mix-blend-multiply blur-3xl opacity-15 animate-pulse pointer-events-none" style={{ animationDelay: '3s' }} />

          {/* Sparkle accent */}
          <div className="flex justify-center mb-5 animate-fade-slide-up">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-400 border border-amber-200 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_6px_20px_rgba(251,191,36,0.4)]">
              <Zap className="h-7 w-7 text-white drop-shadow-md" />
            </div>
          </div>

          {/* Heading */}
          <h1
            className="text-5xl md:text-7xl font-black text-slate-900 mb-4 animate-fade-slide-up tracking-tight"
            style={{ textShadow: "0 2px 8px rgba(255,255,255,0.9)" }}
          >
            ACPC Helper{" "}
            <span className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent">
              2026
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg text-slate-700 max-w-2xl mx-auto font-semibold mb-12 animate-fade-slide-up-delay-1 leading-relaxed">
            Your all-in-one toolkit for navigating Gujarat&apos;s engineering
            admissions. Predict ranks, explore colleges, and discover the
            perfect branch — backed by real data.
          </p>

          {/* ── CTA Buttons ── */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 animate-fade-slide-up-delay-2">
            {/* Rank Predictor */}
            <Link href="/predictor">
              <button className="group relative flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold text-white bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),_0_8px_24px_rgba(37,99,235,0.40)] transition-all hover:-translate-y-1.5 hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.8),_0_14px_32px_rgba(37,99,235,0.50)] active:translate-y-0 cursor-pointer overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/45 to-transparent rounded-t-full pointer-events-none" />
                <BarChart3 className="relative h-5 w-5 drop-shadow-sm" />
                <span className="relative text-shadow-sm">Rank Predictor</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>

            {/* Browse Colleges */}
            <Link href="/colleges">
              <button className="group relative flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold text-white bg-gradient-to-b from-emerald-300 via-emerald-400 to-emerald-600 shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),_0_8px_24px_rgba(16,185,129,0.40)] transition-all hover:-translate-y-1.5 hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.8),_0_14px_32px_rgba(16,185,129,0.50)] active:translate-y-0 cursor-pointer overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/45 to-transparent rounded-t-full pointer-events-none" />
                <Building2 className="relative h-5 w-5 drop-shadow-sm" />
                <span className="relative text-shadow-sm">Browse Colleges</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>

            {/* Branch Finder */}
            <Link href="/branch-finder">
              <button className="group relative flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold text-white bg-gradient-to-b from-violet-300 via-purple-400 to-purple-600 shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),_0_8px_24px_rgba(139,92,246,0.40)] transition-all hover:-translate-y-1.5 hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.8),_0_14px_32px_rgba(139,92,246,0.50)] active:translate-y-0 cursor-pointer overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/45 to-transparent rounded-t-full pointer-events-none" />
                <Lightbulb className="relative h-5 w-5 drop-shadow-sm" />
                <span className="relative text-shadow-sm">Branch Finder</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>

            {/* Round 2 Upgrade Bot */}
            <Link href="/round2-predictor">
              <button className="group relative flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-bold text-white bg-gradient-to-b from-pink-300 via-rose-400 to-rose-600 shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),_0_8px_24px_rgba(225,29,72,0.40)] transition-all hover:-translate-y-1.5 hover:shadow-[inset_0_2px_2px_rgba(255,255,255,0.8),_0_14px_32px_rgba(225,29,72,0.50)] active:translate-y-0 cursor-pointer overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/45 to-transparent rounded-t-full pointer-events-none" />
                <Sparkles className="relative h-5 w-5 drop-shadow-sm" />
                <span className="relative text-shadow-sm">Round 2 Bot</span>
                <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </Link>
          </div>
        </div>

        {/* ── Footer Status ── */}
        <div className="mt-10 flex items-center gap-2.5 text-xs text-slate-600 font-semibold animate-fade-slide-up-delay-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
          </span>
          Systems online and verified
        </div>
      </main>
    </>
  );
}
