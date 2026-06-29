"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, Lightbulb, Home, Sparkles, Bot } from "lucide-react";

const NAV_ITEMS = [
  { label: "Home", href: "/", icon: <Home className="h-4 w-4" /> },
  {
    label: "Rank Predictor",
    href: "/predictor",
    icon: <BarChart3 className="h-4 w-4" />,
  },
  {
    label: "Colleges",
    href: "/colleges",
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    label: "Branch Finder",
    href: "/branch-finder",
    icon: <Lightbulb className="h-4 w-4" />,
  },
  {
    label: "Round 2 Bot",
    href: "/round2-predictor",
    icon: <Bot className="h-4 w-4" />,
    highlight: true,
  },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 z-50 w-full p-3 sm:sticky sm:top-0 sm:px-4 sm:py-3">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-center sm:justify-between rounded-2xl bg-white/45 backdrop-blur-2xl saturate-150 border border-white/70 px-2 py-3 sm:px-5 shadow-[0_8px_32px_0_rgba(31,38,135,0.15)]">
        {/* ── Brand (Hidden on Mobile) ── */}
        <Link href="/" className="hidden sm:flex items-center gap-2.5 group">
          <div className="relative h-8 w-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),_0_2px_8px_rgba(37,99,235,0.3)] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/60 to-transparent rounded-t-lg pointer-events-none" />
            <span className="relative text-[10px] font-black text-white tracking-tight select-none drop-shadow-sm">AC</span>
          </div>
          <span className="flex items-baseline gap-0.5 text-lg font-extrabold tracking-tight select-none">
            <span className="text-slate-900 drop-shadow-sm">ACPC</span>
            <span className="text-blue-600 drop-shadow-sm">Helper</span>
          </span>
        </Link>

        {/* ── Nav Links (Centered on Mobile, Right on Desktop) ── */}
        <div className="flex w-full justify-around sm:w-auto sm:justify-end gap-1 sm:gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            const isHighlight = item.highlight && !isActive;

            return (
              <Link key={item.href} href={item.href} className="flex-1 sm:flex-none">
                <button
                  className={`
                    relative flex w-full sm:w-auto flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 rounded-xl py-2 px-1 sm:px-3
                    text-[10px] sm:text-xs font-bold transition-all cursor-pointer
                    border
                    ${
                      isActive
                        ? "bg-white/60 border-blue-400 text-blue-700 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),_0_2px_8px_rgba(59,130,246,0.15)] scale-[1.02]"
                        : isHighlight
                          ? "border-violet-300/60 bg-violet-100/50 text-violet-700 hover:bg-violet-200/60"
                          : "border-transparent sm:border-white/50 sm:bg-white/20 bg-transparent text-slate-600 hover:bg-white/50"
                    }
                  `}
                >
                  <div className={`${isActive ? "scale-110 drop-shadow-sm" : ""} transition-transform`}>
                    {item.icon}
                  </div>
                  <span className="inline-block mt-0.5 sm:mt-0">{item.label}</span>

                  {/* "New" badge for highlighted item (hidden on mobile to save space) */}
                  {isHighlight && (
                    <span className="hidden sm:inline bg-gradient-to-b from-violet-400 to-violet-600 text-white text-[8px] font-black uppercase rounded-full px-1.5 py-0.5 shadow-sm leading-none absolute -top-1 -right-1">
                      New
                    </span>
                  )}
                </button>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
