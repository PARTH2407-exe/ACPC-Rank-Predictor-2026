"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-3xl border border-white/60 bg-white/45 p-10 text-center shadow-[0_8px_32px_0_rgba(31,38,135,0.15)] backdrop-blur-2xl saturate-150">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-red-400 to-rose-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_20px_rgba(225,29,72,0.3)]">
          <AlertTriangle className="h-8 w-8 text-white drop-shadow-md" />
        </div>
        <h2
          className="text-2xl font-black text-slate-800 mb-3"
          style={{ textShadow: "0 1px 2px rgba(255,255,255,0.6)" }}
        >
          Something went wrong
        </h2>
        <p className="text-sm font-medium text-slate-500 mb-6">
          {error.message || "An unexpected error occurred. Please try again."}
        </p>
        <button
          onClick={reset}
          className="group relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-full border border-sky-200 bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 px-8 py-3 font-bold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),_0_4px_10px_rgba(59,130,246,0.3)] transition-all hover:from-sky-200 hover:to-blue-400 active:scale-95"
        >
          <span className="pointer-events-none absolute left-0 right-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/40 to-transparent" />
          <span className="relative z-10 flex items-center gap-2 drop-shadow-md">
            <RotateCcw className="h-4 w-4" />
            Try Again
          </span>
        </button>
      </div>
    </main>
  );
}
