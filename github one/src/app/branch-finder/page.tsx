"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Laptop,
  Cog,
  Zap,
  Building,
  FlaskConical,
  Wifi,
  Database,
  Cpu,
  Rocket,
  ArrowRight,
  RotateCcw,
  Trophy,
  ChevronRight,
  Lightbulb,
  Globe,
  Wrench,
  CircuitBoard,
  Atom,
  TreePine,
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────
type BranchKey =
  | "Computer"
  | "IT"
  | "Mechanical"
  | "Civil"
  | "Electrical"
  | "EC"
  | "Chemical"
  | "AI"
  | "Robotics"
  | "Automobile";

type Scores = Record<BranchKey, number>;

interface Option {
  label: string;
  emoji: string;
  points: Partial<Scores>;
}

interface Question {
  id: number;
  category: string;
  question: string;
  options: Option[];
}

// ─── Quiz Data ───────────────────────────────────────────────────────────────
const QUESTIONS: Question[] = [
  {
    id: 1,
    category: "🎉 Event Maker",
    question: "If your college was hosting a massive tech festival, which team would you want to lead?",
    options: [
      { label: "The team building the registration app and website.", emoji: "💻", points: { Computer: 10, IT: 10, EC: 2 } },
      { label: "The team building the combat robots for the main arena.", emoji: "🤖", points: { Mechanical: 10, Automobile: 8, EC: 4 } },
      { label: "The team designing the 3D layout, stages, and physical infrastructure.", emoji: "🏗️", points: { Civil: 10 } },
      { label: "The team managing the heavy lighting rigs and power distribution.", emoji: "⚡", points: { Electrical: 10 } },
    ],
  },
  {
    id: 2,
    category: "🧠 Problem Solver",
    question: "You have to solve a complex problem. How do you prefer to tackle it?",
    options: [
      { label: "Writing clever logic and algorithms on my laptop.", emoji: "🖥️", points: { Computer: 10, IT: 6 } },
      { label: "Connecting servers, cloud networks, and databases to keep systems running.", emoji: "🌐", points: { IT: 10, Computer: 5 } },
      { label: "Getting my hands dirty taking apart a machine to see how the gears work.", emoji: "⚙️", points: { Mechanical: 10, Automobile: 10 } },
      { label: "Mixing materials or analyzing chemicals in a laboratory.", emoji: "🧪", points: { Chemical: 10 } },
    ],
  },
  {
    id: 3,
    category: "🔍 Tech Fanatic",
    question: "Look at the technology around you. What fascinates you the most?",
    options: [
      { label: "Artificial Intelligence, ChatGPT, and Machine Learning.", emoji: "🤯", points: { Computer: 10, AI: 9 } },
      { label: "The microchips, sensors, and 5G networks inside my phone.", emoji: "📡", points: { EC: 10, Electrical: 5, Computer: 3 } },
      { label: "Electric vehicles (EVs) and massive power grids.", emoji: "🔋", points: { Electrical: 10, Automobile: 6, Mechanical: 4 } },
      { label: "Massive skyscrapers, dams, and smart city planning.", emoji: "🏙️", points: { Civil: 10 } },
    ],
  },
  {
    id: 4,
    category: "🚀 Future Job",
    question: "Which of these futuristic jobs sounds the coolest to you?",
    options: [
      { label: "Cybersecurity Expert defending networks from hackers.", emoji: "🔐", points: { IT: 10, Computer: 8 } },
      { label: "Designing aerodynamic bodies for next-generation supercars.", emoji: "🏎️", points: { Automobile: 10, Mechanical: 8 } },
      { label: "Creating biodegradable plastics and green energy fuels.", emoji: "🌿", points: { Chemical: 10 } },
      { label: "Designing automated robotic arms for automated factories.", emoji: "🦾", points: { Mechanical: 8, EC: 8, Electrical: 5 } },
    ],
  },
  {
    id: 5,
    category: "📐 Subject Superpower",
    question: "How do you feel about physics and math?",
    options: [
      { label: "I love coding, logic, and discrete math — not a huge fan of heavy physics.", emoji: "🔢", points: { Computer: 10, IT: 10, Chemical: 5 } },
      { label: "I love physics — specifically electricity, magnetism, and circuits.", emoji: "⚡", points: { Electrical: 10, EC: 10 } },
      { label: "I love physics — specifically thermodynamics, forces, and motion.", emoji: "🏗️", points: { Mechanical: 10, Automobile: 10, Civil: 8 } },
    ],
  },
  {
    id: 6,
    category: "💼 Startup Vision",
    question: "If you were to start your own multi-million dollar company, what would it sell?",
    options: [
      { label: "A revolutionary new software or social media platform.", emoji: "🦄", points: { Computer: 10, IT: 10 } },
      { label: "Smart home IoT devices and next-gen communication hardware.", emoji: "🏡", points: { EC: 10, Electrical: 6 } },
      { label: "A firm that builds earthquake-proof commercial buildings.", emoji: "🏛️", points: { Civil: 10 } },
      { label: "A sustainable manufacturing plant for consumer goods.", emoji: "🏭", points: { Mechanical: 8, Chemical: 8 } },
    ],
  },
];

// ─── Branch Meta ─────────────────────────────────────────────────────────────
// MAX_POSSIBLE = sum of highest points each branch can earn across all questions
const MAX_POSSIBLE: Scores = {
  Computer: 43,
  IT:       46,
  Mechanical: 50,
  Civil:    38,
  Electrical: 41,
  EC:       34,
  Chemical: 33,
  AI:        9,
  Robotics:  0,
  Automobile: 34,
};

const BRANCH_META: Record<BranchKey, { label: string; icon: React.ReactNode; desc: string; color: string; bg: string; border: string; collegeParam: string }> = {
  Computer: {
    label: "Computer Engineering",
    icon: <Laptop className="h-7 w-7" />,
    desc: "Build software, systems, and the digital backbone of tomorrow.",
    color: "text-blue-800",
    bg: "from-sky-400 to-blue-600",
    border: "border-sky-300",
    collegeParam: "Computer Engineering",
  },
  IT: {
    label: "Information Technology",
    icon: <Database className="h-7 w-7" />,
    desc: "Manage networks, data, and enterprise-scale tech solutions.",
    color: "text-indigo-800",
    bg: "from-indigo-400 to-indigo-600",
    border: "border-indigo-300",
    collegeParam: "Information Technology",
  },
  AI: {
    label: "AI & Machine Learning",
    icon: <Cpu className="h-7 w-7" />,
    desc: "Build intelligent models and shape the future of automation.",
    color: "text-violet-800",
    bg: "from-violet-400 to-violet-600",
    border: "border-violet-300",
    collegeParam: "AI & Machine Learning",
  },
  Mechanical: {
    label: "Mechanical Engineering",
    icon: <Cog className="h-7 w-7" />,
    desc: "Design machines, vehicles, and physical systems from the ground up.",
    color: "text-orange-800",
    bg: "from-orange-400 to-orange-600",
    border: "border-orange-300",
    collegeParam: "Mechanical Engineering",
  },
  Civil: {
    label: "Civil Engineering",
    icon: <Building className="h-7 w-7" />,
    desc: "Create infrastructure — bridges, buildings, and smart cities.",
    color: "text-amber-800",
    bg: "from-amber-400 to-amber-600",
    border: "border-amber-300",
    collegeParam: "Civil Engineering",
  },
  Electrical: {
    label: "Electrical Engineering",
    icon: <Zap className="h-7 w-7" />,
    desc: "Power the world through grids, motors, and energy systems.",
    color: "text-yellow-800",
    bg: "from-yellow-400 to-yellow-600",
    border: "border-yellow-300",
    collegeParam: "Electrical Engineering",
  },
  EC: {
    label: "Electronics & Communication",
    icon: <CircuitBoard className="h-7 w-7" />,
    desc: "Design chips, wireless systems, and the signals that connect everything.",
    color: "text-teal-800",
    bg: "from-teal-400 to-teal-600",
    border: "border-teal-300",
    collegeParam: "Electronics & Communication Engg.",
  },
  Chemical: {
    label: "Chemical Engineering",
    icon: <FlaskConical className="h-7 w-7" />,
    desc: "Transform raw materials into fuels, medicines, and sustainable solutions.",
    color: "text-emerald-800",
    bg: "from-emerald-400 to-emerald-600",
    border: "border-emerald-300",
    collegeParam: "Chemical Engineering",
  },
  Robotics: {
    label: "Robotics & Automation",
    icon: <Rocket className="h-7 w-7" />,
    desc: "Build autonomous machines that work, think, and adapt.",
    color: "text-rose-800",
    bg: "from-rose-400 to-rose-600",
    border: "border-rose-300",
    collegeParam: "Robotics & Automation",
  },
  Automobile: {
    label: "Automobile Engineering",
    icon: <Cog className="h-7 w-7" />,
    desc: "Design, build, and innovate vehicles — from EVs to next-gen supercars.",
    color: "text-red-800",
    bg: "from-red-400 to-red-600",
    border: "border-red-300",
    collegeParam: "Automobile Engineering",
  },
};

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

// ─── Component ───────────────────────────────────────────────────────────────
export default function BranchFinderPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scores, setScores] = useState<Scores>({
    Computer: 0, IT: 0, Mechanical: 0, Civil: 0,
    Electrical: 0, EC: 0, Chemical: 0, AI: 0, Robotics: 0, Automobile: 0,
  });
  const [finished, setFinished] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [topBranches, setTopBranches] = useState<{ key: BranchKey; score: number; pct: number }[]>([]);

  // Progress
  const progress = ((currentIndex) / QUESTIONS.length) * 100;

  function handleOption(option: Option, optionIndex: number) {
    if (animating) return;
    setSelectedOption(optionIndex);

    setTimeout(() => {
      // Add points
      const newScores = { ...scores };
      (Object.keys(option.points) as BranchKey[]).forEach((branch) => {
        newScores[branch] = (newScores[branch] || 0) + (option.points[branch] || 0);
      });
      setScores(newScores);

      if (currentIndex + 1 >= QUESTIONS.length) {
        // Compute results and sort by percentage match
        const sorted = (Object.entries(newScores) as [BranchKey, number][])
          .map(([key, score]) => ({
            key,
            score,
            pct: Math.round((score / MAX_POSSIBLE[key]) * 100),
          }))
          .sort((a, b) => b.pct - a.pct)
          .slice(0, 3);
        setTopBranches(sorted);
        setFinished(true);
      } else {
        setAnimating(true);
        setTimeout(() => {
          setCurrentIndex((i) => i + 1);
          setSelectedOption(null);
          setAnimating(false);
        }, 300);
      }
    }, 250);
  }

  function handleRestart() {
    setCurrentIndex(0);
    setScores({ Computer: 0, IT: 0, Mechanical: 0, Civil: 0, Electrical: 0, EC: 0, Chemical: 0, AI: 0, Robotics: 0, Automobile: 0 });
    setFinished(false);
    setSelectedOption(null);
    setTopBranches([]);
    setAnimating(false);
  }

  const q = QUESTIONS[currentIndex];

  // ── Results screen ────────────────────────────────────────────────────────
  if (finished) {
    return (
      <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl">
          {/* Header */}
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-amber-400 to-orange-500 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_24px_rgba(245,158,11,0.4)]">
              <Trophy className="h-10 w-10 text-white drop-shadow-md" />
            </div>
            <h1
              className="text-4xl font-black tracking-tight text-slate-800 sm:text-5xl"
              style={{ textShadow: "0 2px 4px rgba(255,255,255,0.7)" }}
            >
              Your Best <span className="text-blue-600">Fits!</span>
            </h1>
            <p className="mt-3 text-base font-medium text-slate-500">
              Based on your answers, here are the branches that match you best.
            </p>
          </div>

          {/* Top 3 Cards */}
          <div className="mb-8 space-y-4">
            {topBranches.map(({ key, pct }, i) => {
              const meta = BRANCH_META[key];
              const isFirst = i === 0;
              return (
                <div
                  key={key}
                  className={`rounded-3xl border border-white/60 bg-white/45 p-6 backdrop-blur-2xl saturate-150 transition-all shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] ${
                    isFirst
                      ? "ring-2 ring-sky-400/50 shadow-[0_8px_40px_0_rgba(56,189,248,0.25),_inset_0_2px_3px_rgba(255,255,255,0.85)]"
                      : ""
                  }`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="flex items-start gap-5">
                    {/* Medal + Icon */}
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-2xl drop-shadow-sm">{RANK_MEDALS[i]}</span>
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${meta.bg} text-white shadow-[inset_0_1px_2px_rgba(255,255,255,0.5),_0_4px_12px_rgba(0,0,0,0.15)]`}
                      >
                        {meta.icon}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <h2 className={`text-lg font-black ${meta.color}`}>{meta.label}</h2>
                        <span
                          className={`rounded-full bg-gradient-to-r px-3 py-1 text-sm font-black text-white shadow-sm ${meta.bg}`}
                          style={{ textShadow: "0 1px 2px rgba(0,0,0,0.2)" }}
                        >
                          {pct}% match
                        </span>
                      </div>
                      <p className="mb-4 text-sm font-medium leading-relaxed text-slate-500">
                        {meta.desc}
                      </p>

                      {/* Match Progress Bar */}
                      <div className="mb-4">
                        <div className="h-3 w-full overflow-hidden rounded-full border border-white/60 bg-white/40 shadow-inner">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${meta.bg} shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] transition-all duration-1000 ease-out`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {/* CTA — only on top match */}
                      {isFirst && (
                        <Link
                          href={`/colleges?branch=${encodeURIComponent(meta.collegeParam)}`}
                          className="inline-flex items-center gap-2"
                        >
                          <button className="relative cursor-pointer overflow-hidden rounded-full bg-gradient-to-b from-cyan-300 via-blue-400 to-blue-600 px-6 py-2.5 font-bold text-white shadow-[0_8px_24px_rgba(59,130,246,0.5)] transition-all hover:scale-[1.05] hover:shadow-[0_12px_32px_rgba(59,130,246,0.6)]">
                            <span className="pointer-events-none absolute left-0 right-0 top-0 h-1/2 rounded-t-full bg-white/30" />
                            <span className="relative z-10 flex items-center gap-2 text-sm drop-shadow-md">
                              Check Cutoffs for {meta.label.split(" ")[0]}
                              <ArrowRight className="h-4 w-4" />
                            </span>
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Restart */}
          <div className="text-center">
            <button
              onClick={handleRestart}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/60 bg-white/45 px-6 py-3 text-sm font-bold text-slate-700 shadow-sm backdrop-blur-2xl saturate-150 transition-all hover:scale-[1.02] hover:bg-white/60"
            >
              <RotateCcw className="h-4 w-4" /> Retake Quiz
            </button>
          </div>
        </div>
      </main>
    );
  }

  // ── Quiz screen ───────────────────────────────────────────────────────────
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-violet-400 to-purple-600 shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),_0_8px_16px_rgba(147,51,234,0.35)]">
            <Lightbulb className="h-8 w-8 text-white drop-shadow-md" />
          </div>
          <h1
            className="text-3xl font-black text-slate-800 sm:text-4xl"
            style={{ textShadow: "0 2px 4px rgba(255,255,255,0.7)" }}
          >
            Branch <span className="text-blue-600">Finder</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500">
            6 quick questions → your perfect engineering branch
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8 rounded-2xl border border-white/60 bg-white/45 p-4 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-widest text-slate-500">
              Progress
            </span>
            <span className="text-xs font-bold text-blue-600">
              {currentIndex} / {QUESTIONS.length}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full border border-white/60 bg-white/40 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 shadow-[inset_0_1px_2px_rgba(255,255,255,0.6)] transition-all duration-700 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Step dots */}
          <div className="mt-3 flex items-center justify-between px-1">
            {QUESTIONS.map((_, i) => (
              <div
                key={i}
                className={`h-2 w-2 rounded-full transition-all duration-500 ${
                  i < currentIndex
                    ? "scale-100 bg-blue-500"
                    : i === currentIndex
                    ? "scale-125 bg-violet-500 ring-2 ring-violet-300"
                    : "border border-white/80 bg-white/60"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Question Card */}
        <div
          className={`rounded-3xl border border-white/60 bg-white/45 p-8 shadow-[0_8px_32px_0_rgba(31,38,135,0.15),_inset_0_2px_3px_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150 transition-all duration-300 ${
            animating ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
          }`}
        >
          <div className="mb-2">
            <span className="rounded-full border border-white/70 bg-white/60 px-3 py-1 text-xs font-black uppercase tracking-widest text-blue-600 backdrop-blur-md shadow-sm">
              {q.category}
            </span>
          </div>
          <h2
            className="mb-8 text-xl font-black leading-snug text-slate-800 sm:text-2xl"
            style={{ textShadow: "0 1px 2px rgba(255,255,255,0.8)" }}
          >
            {q.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {q.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleOption(option, idx)}
                  disabled={selectedOption !== null}
                  className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border p-4 text-left backdrop-blur-md transition-all duration-200 ${
                    isSelected
                      ? "scale-[1.02] border-blue-400 bg-blue-100/80 shadow-[0_0_0_2px_rgba(56,189,248,0.4),_0_8px_20px_rgba(59,130,246,0.25)] ring-1 ring-blue-400/50 saturate-150"
                      : "border-white/60 bg-white/50 hover:scale-[1.01] hover:border-blue-300 hover:bg-blue-50/70 hover:shadow-[0_8px_24px_rgba(56,189,248,0.2)] saturate-100 hover:saturate-150"
                  } disabled:cursor-default`}
                >
                  {/* Emoji chip */}
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xl transition-all ${
                      isSelected
                        ? "border-blue-400 bg-blue-200/80 shadow-[inset_0_2px_4px_rgba(255,255,255,0.6)]"
                        : "border-white/80 bg-white/70 group-hover:border-blue-300 group-hover:bg-blue-100/80 group-hover:shadow-sm"
                    }`}
                  >
                    {option.emoji}
                  </span>

                  <span
                    className={`flex-1 text-sm font-bold leading-snug transition-colors ${
                      isSelected
                        ? "text-blue-800"
                        : "text-slate-700 group-hover:text-blue-700"
                    }`}
                  >
                    {option.label}
                  </span>

                  <ChevronRight
                    className={`h-4 w-4 shrink-0 transition-all ${
                      isSelected
                        ? "translate-x-1 text-blue-600"
                        : "text-slate-400 group-hover:translate-x-0.5 group-hover:text-blue-500"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Question counter label */}
        <p className="mt-5 text-center text-xs font-semibold text-slate-500 drop-shadow-sm">
          Question {currentIndex + 1} of {QUESTIONS.length}
        </p>
      </div>
    </main>
  );
}
