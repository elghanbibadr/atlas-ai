"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, FileText, Sparkles, ArrowLeft } from "lucide-react";

const AUTH_BUBBLES = [
  { size: 140, left: "-6%", top: "8%", duration: 9, delay: 0 },
  { size: 76, right: "12%", top: "18%", duration: 7.5, delay: 1 },
  { size: 110, left: "18%", bottom: "22%", duration: 10, delay: 0.5 },
  { size: 60, right: "18%", bottom: "34%", duration: 8, delay: 1.5 },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[0.95fr_1.05fr] bg-slate-50 text-slate-900 font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* LEFT DESKTOP BRAND & BUBBLE-WAVE PANEL */}
      <aside className="relative hidden overflow-hidden flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-600 to-sky-500 p-12 text-white lg:flex">
        {/* Floating Translucent Bubbles */}
        {AUTH_BUBBLES.map((b, idx) => (
          <motion.div
            key={idx}
            style={{
              width: b.size,
              height: b.size,
              left: b.left,
              right: b.right,
              top: b.top,
              bottom: b.bottom,
            }}
            animate={{
              y: [0, -18, 0],
              scale: [1, 1.06, 1],
            }}
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute rounded-full bg-white/10 backdrop-blur-[2px] border border-white/25 shadow-[inset_0_2px_12px_rgba(255,255,255,0.35)] pointer-events-none"
          />
        ))}

        {/* Bottom Subtle Animated Wave */}
        <motion.svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          animate={{ x: ["0%", "-18%", "0%"] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-0 w-[135%] h-44 opacity-20 pointer-events-none"
        >
          <path
            fill="#ffffff"
            d="M0,160 C320,260 640,60 960,160 C1200,230 1340,140 1440,160 L1440,320 L0,320 Z"
          />
        </motion.svg>

        {/* Top Brand Link */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-full bg-white text-indigo-600 flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-white text-lg">
              askora <span className="text-sky-200">AI</span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-100 hover:text-white bg-white/10 hover:bg-white/15 px-3.5 py-1.5 rounded-full border border-white/20 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>

        {/* Center Editorial Copy + Frosted Citation Preview */}
        <div className="relative z-10 space-y-8 my-auto py-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 backdrop-blur-xs text-xs font-medium text-sky-100">
              <Sparkles className="w-3.5 h-3.5 text-sky-200" />
              <span>AI-powered document workspace</span>
            </div>

            <h2 className="max-w-md text-4xl font-extrabold tracking-tight leading-[1.12]">
              Your documents. Your knowledge. One conversation.
            </h2>

            <p className="max-w-sm text-base text-indigo-100 leading-relaxed">
              Upload PDFs, ask questions, and get answers backed by your own
              sources.
            </p>
          </div>

          {/* Mini Frosted Citation Card */}
          <div className="max-w-md rounded-2xl bg-white/12 backdrop-blur-md border border-white/25 p-5 shadow-[0_20px_50px_rgba(15,23,42,0.18)] space-y-3">
            <div className="flex items-center justify-between text-xs text-indigo-100">
              <span className="inline-flex items-center gap-1.5 font-medium text-white">
                <FileText className="w-3.5 h-3.5 text-sky-200" />
                Q4-Financial-Report.pdf
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 text-[11px] font-semibold">
                Ready
              </span>
            </div>
            <p className="text-xs text-white/95 leading-relaxed">
              “Operating margin expanded by{" "}
              <span className="bg-white/20 px-1.5 py-0.5 rounded font-semibold">
                340 basis points
              </span>{" "}
              year-over-year driven by enterprise subscription renewals.”
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold text-sky-100">
              <FileText className="w-3 h-3" />
              <span>Q4-Financial-Report.pdf · p. 11</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <p className="relative z-10 text-xs text-indigo-100/75">
          &copy; 2026 askora AI
        </p>
      </aside>

      {/* RIGHT AUTH FORM CANVAS */}
      <main className="relative flex flex-col px-4 py-6 sm:px-10 bg-slate-50">
        {/* Subtle Top-Right Soft Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/50 rounded-full blur-3xl pointer-events-none" />

        {/* Mobile Header */}
        <div className="relative z-10 flex items-center justify-between lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight text-slate-900 text-base">
              askora <span className="text-indigo-600">AI</span>
            </span>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
          >
            &larr; Back to home
          </Link>
        </div>

        {/* Centered Elevated Form Container */}
        <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl bg-white p-7 sm:p-9 border border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.06)]"
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}