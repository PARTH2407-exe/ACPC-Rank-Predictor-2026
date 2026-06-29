import type { Metadata } from "next";
import Image from "next/image";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: 'ACPC Predictor 2026 | Find Your Engineering College',
  description: 'Calculate your merit rank, predict Round 2 upgrades, and find exact college cutoffs for Gujarat ACPC 2026 admissions.',
  openGraph: {
    title: 'ACPC Predictor 2026',
    description: 'Stop guessing. See exactly which engineering colleges you qualify for in Gujarat.',
    type: 'website',
    locale: 'en_IN',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      style={{ fontFamily: "'M PLUS Rounded 1c', system-ui, sans-serif" }}
    >
      <body className="min-h-full flex flex-col relative overflow-x-hidden">
        {/* Sun flare glow */}
        <div className="sun-flare" aria-hidden="true" />

        {/* Floating glass bubbles – deterministic positions */}
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className="bubble"
            aria-hidden="true"
            style={{
              left: `${(i * 8.5 + 3) % 100}vw`,
              width: `${(i * 11 + 25) % 60 + 25}px`,
              height: `${(i * 11 + 25) % 60 + 25}px`,
              animationDelay: `${(i * 1.9) % 14}s`,
              animationDuration: `${(i * 0.9 + 12) % 8 + 12}s`,
            }}
          />
        ))}

        {/* Navigation */}
        <Navbar />

        {/* Main content */}
        <div className="relative z-10 flex-1">{children}</div>

        {/* Global Footer */}
        <footer className="relative z-10 w-full py-6 mt-8 border-t border-white/40 bg-white/30 backdrop-blur-md">
          <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-center gap-4 text-center md:text-left">
            <Image
              src="/vgec-logo.png"
              alt="VGEC Logo"
              width={50}
              height={50}
              className="drop-shadow-sm"
            />
            <div className="text-sm font-semibold text-slate-700 max-w-lg">
              <p>Created by <span className="font-bold text-slate-900">Parth Pandya</span></p>
              <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">
                Student of Vishwakarma Government Engineering College<br/>
                Electrical Engineering Department
              </p>
            </div>
          </div>
        </footer>

        {/* Toast Notifications */}
        <Toaster position="bottom-right" richColors theme="light" />
      </body>
    </html>
  );
}
