"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Sparkles,
  Layers,
  Quote,
  MessageSquarePlus,
  History,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Search,
  UploadCloud,
  Zap,
  BookOpen,
  Menu,
  X,
} from "lucide-react";

const DEMO_SCENARIOS = [
  {
    id: "notice",
    file: "Lease-agreement.pdf",
    page: "p. 14",
    section: "Section 8.2 · Termination & Notice",
    question: "How much notice do I need to give before moving out?",
    answer: (
      <>
        You need to give{" "}
        <span className="bg-sky-100 text-indigo-950 font-semibold px-1.5 py-0.5 rounded border border-sky-200/80">
          60 days’ written notice
        </span>{" "}
        before the end of the lease term.
      </>
    ),
    excerpt:
      "8.2 Either party may terminate this Agreement at the conclusion of the initial term by delivering sixty (60) days’ written notice prior to expiration.",
  },
  {
    id: "deposit",
    file: "Lease-agreement.pdf",
    page: "p. 8",
    section: "Section 4.1 · Security Deposit",
    question: "When is the security deposit refunded?",
    answer: (
      <>
        The landlord must return the deposit within{" "}
        <span className="bg-sky-100 text-indigo-950 font-semibold px-1.5 py-0.5 rounded border border-sky-200/80">
          21 calendar days
        </span>{" "}
        after keys are returned, minus itemized repairs.
      </>
    ),
    excerpt:
      "4.1 Within twenty-one (21) calendar days following surrender of possession, Landlord shall refund the Security Deposit alongside an itemized statement.",
  },
  {
    id: "sublet",
    file: "Lease-agreement.pdf",
    page: "p. 19",
    section: "Section 12.4 · Assignment & Subletting",
    question: "Am I allowed to sublet the apartment?",
    answer: (
      <>
        Subletting requires{" "}
        <span className="bg-sky-100 text-indigo-950 font-semibold px-1.5 py-0.5 rounded border border-sky-200/80">
          prior written consent
        </span>{" "}
        from management before listing or transferring occupancy.
      </>
    ),
    excerpt:
      "12.4 Tenant shall not assign this Lease or sublet any portion of the Premises without obtaining the prior written consent of Landlord.",
  },
];

const FEATURES = [
  {
    icon: UploadCloud,
    title: "Upload your PDFs",
    description:
      "Drag in one file or many. askora AI tells you when each document is ready to chat with.",
    badge: "Batch ready",
  },
  {
    icon: Layers,
    title: "Ask across documents",
    description:
      "Chat with a single PDF, a selection, or your whole library, and compare what each one says.",
    badge: "Multi-file",
  },
  {
    icon: Quote,
    title: "Answers with sources",
    description:
      "Every answer points back to the document it came from, with page numbers when they are available.",
    badge: "Page-level citations",
  },
  {
    icon: MessageSquarePlus,
    title: "Follow-up questions",
    description:
      "Keep digging. Each conversation remembers what you already asked.",
    badge: "Contextual memory",
  },
  {
    icon: History,
    title: "Conversation history",
    description:
      "Come back to earlier chats and pick up where you left off.",
    badge: "Auto-saved",
  },
  {
    icon: ShieldCheck,
    title: "A private library",
    description:
      "Documents and conversations belong to your account and are not shared with other users.",
    badge: "Private by default",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Upload a PDF",
    description:
      "Add one or more documents to your library. Processing starts right away.",
    detail:
      "Supports contracts, research papers, manuals, and multi-hundred-page reports.",
  },
  {
    num: "02",
    title: "Wait for Ready",
    description:
      "A document only shows as Ready after its text has been read, indexed and stored, so you always know when you can ask.",
    detail:
      "Real-time indexing status ensures zero incomplete reads or missing pages.",
  },
  {
    num: "03",
    title: "Ask and check",
    description:
      "Ask a question and read the answer with its sources. Open the cited document to confirm anything important.",
    detail: "One-click source verification jumps directly to the cited page.",
  },
];

const VALUE_PROPS = [
  {
    icon: Zap,
    title: "Find it in seconds",
    description:
      "Skip the scrolling and the Ctrl+F. Ask in plain language and get to the passage that matters.",
  },
  {
    icon: CheckCircle2,
    title: "Grounded in your files",
    description:
      "Answers are built from your documents. If the answer isn't in them, askora AI says so instead of guessing.",
  },
  {
    icon: Search,
    title: "See across documents",
    description:
      "Compare policies, versions or papers in one question instead of opening each file.",
  },
];

const FAQS = [
  {
    q: "Which file types can I upload?",
    a: "You can upload standard PDF documents—from lease agreements and financial reports to academic papers and course notes.",
  },
  {
    q: "Are my documents private?",
    a: "Yes. Your uploaded documents and conversations belong strictly to your account and are never shared with other users.",
  },
  {
    q: "Can I trust the answers?",
    a: "Every answer includes source citations with the exact document name and page number so you can verify everything directly.",
  },
  {
    q: "What if my document doesn't contain the answer?",
    a: "askora AI stays grounded in your files. If the answer isn't present in your documents, it tells you clearly instead of guessing.",
  },
  {
    q: "Can I ask about several documents at once?",
    a: "Yes. You can chat with a single PDF, select a group of files, or ask across your entire document library.",
  },
  {
    q: "Can I delete a document?",
    a: "Yes, you can remove any document from your library whenever you like.",
  },
];

// --- Animated Bubble & Wave Hero Backdrop ---
const FLOATING_BUBBLES = [
  { size: 110, left: "8%", top: "14%", duration: 9, delay: 0, color: "from-indigo-400/25 to-sky-300/20" },
  { size: 68, left: "22%", top: "36%", duration: 7.5, delay: 1.2, color: "from-cyan-300/30 to-indigo-300/15" },
  { size: 150, left: "74%", top: "10%", duration: 11, delay: 0.5, color: "from-indigo-500/20 to-sky-400/15" },
  { size: 54, left: "86%", top: "38%", duration: 8, delay: 2, color: "from-sky-400/25 to-indigo-300/15" },
  { size: 84, left: "48%", top: "8%", duration: 10, delay: 1.5, color: "from-sky-200/40 to-indigo-200/20" },
  { size: 42, left: "64%", top: "30%", duration: 6.8, delay: 0.8, color: "from-indigo-400/30 to-cyan-300/20" },
  { size: 92, left: "14%", top: "54%", duration: 9.5, delay: 1.8, color: "from-sky-400/20 to-indigo-300/15" },
];

function HeroBubbleWaveBackground() {
  
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none select-none z-0">
      {/* Soft top atmospheric gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-100/80 via-sky-50/50 to-slate-50" />

      {/* Floating translucent bubbles */}
      {FLOATING_BUBBLES.map((b, i) => (
        <motion.div
          key={i}
          style={{
            width: b.size,
            height: b.size,
            left: b.left,
            top: b.top,
          }}
          animate={{
            y: [0, -24, 0],
            x: [0, i % 2 === 0 ? 12 : -12, 0],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: b.duration,
            delay: b.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full bg-gradient-to-br ${b.color} backdrop-blur-[2px] border border-white/70 shadow-[inset_0_2px_12px_rgba(255,255,255,0.85),0_8px_24px_rgba(79,70,229,0.06)]`}
        />
      ))}

      {/* Layered Animated SVG Waves */}
      <div className="absolute inset-x-0 top-[240px] sm:top-[280px] h-[340px] w-full overflow-hidden">
        {/* Back Wave (Slow Drift) */}
        <motion.svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          animate={{ x: ["0%", "-25%", "0%"] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 w-[140%] h-full opacity-65"
        >
          <path
            fill="url(#waveGrad1)"
            d="M0,160 C240,240 480,60 720,140 C960,220 1200,80 1440,150 L1440,320 L0,320 Z"
          />
          <defs>
            <linearGradient id="waveGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c7d2fe" stopOpacity="0.7" />
              <stop offset="50%" stopColor="#bae6fd" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.7" />
            </linearGradient>
          </defs>
        </motion.svg>

        {/* Middle Wave (Counter Drift) */}
        <motion.svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          animate={{ x: ["-20%", "0%", "-20%"] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 w-[140%] h-full opacity-80"
        >
          <path
            fill="url(#waveGrad2)"
            d="M0,192 C320,100 540,270 840,180 C1100,100 1280,220 1440,170 L1440,320 L0,320 Z"
          />
          <defs>
            <linearGradient id="waveGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e0e7ff" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#eef2ff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.75" />
            </linearGradient>
          </defs>
        </motion.svg>

        {/* Foreground Seamless Slate Blend Wave */}
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <path
            fill="#f8fafc"
            d="M0,224 C360,290 720,150 1080,220 C1260,255 1380,240 1440,225 L1440,320 L0,320 Z"
          />
        </svg>
      </div>
    </div>
  );
}

export default function AskoraLandingPage() {


  const [activeScenario, setActiveScenario] = useState(DEMO_SCENARIOS[0]);
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-600 selection:text-white font-sans antialiased">
      {/* SLEEK FLOATING PILL NAVBAR */}
      {/* SLEEK FLOATING PILL NAVBAR WITH COLLAPSIBLE MOBILE MENU */}
      <header className="sticky top-4 z-50 px-4">
        <nav className="max-w-5xl mx-auto rounded-3xl bg-white/90 backdrop-blur-md border border-slate-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.06)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3">
            {/* Brand Logo */}
            <a
              href="#"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-sm group-hover:rotate-6 transition-transform">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="font-bold tracking-tight text-slate-900 text-base">
                askora <span className="text-indigo-600">AI</span>
              </span>
            </a>

            {/* Desktop Links */}
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
              <a
                href="#features"
                className="hover:text-indigo-600 transition-colors"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="hover:text-indigo-600 transition-colors"
              >
                How it works
              </a>
              <a
                href="#faq"
                className="hover:text-indigo-600 transition-colors"
              >
                FAQ
              </a>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center gap-2.5">
              <a
                href="/login"
                className="text-sm font-medium text-slate-700 hover:text-slate-950 px-3.5 py-2 rounded-full transition-colors"
              >
                Log in
              </a>
              <a
                href="/signup"
                className="text-sm font-semibold bg-slate-900 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-full transition-colors duration-300 shadow-sm"
              >
                Start for free
              </a>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-slate-700 hover:text-indigo-600 hover:bg-slate-100/80 transition-colors cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileMenuOpen ? (
                  <motion.span
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <X className="w-5 h-5" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.16 }}
                  >
                    <Menu className="w-5 h-5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>

          {/* Smooth Collapsible Mobile Drawer */}
          <AnimatePresence initial={false}>
            {mobileMenuOpen && (
              <motion.div
                key="mobile-drawer"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden overflow-hidden border-t border-slate-200/80 bg-white/95"
              >
                <div className="px-5 pt-4 pb-5 space-y-4">
                  <div className="flex flex-col space-y-1">
                    {[
                      { label: "Features", href: "#features" },
                      { label: "How it works", href: "#how-it-works" },
                      { label: "FAQ", href: "#faq" },
                    ].map((link, idx) => (
                      <motion.a
                        key={link.href}
                        href={link.href}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-indigo-50/70 transition-colors"
                      >
                        {link.label}
                      </motion.a>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
                    <a
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-center text-sm font-semibold text-slate-700 hover:text-slate-950 py-2.5 rounded-full border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      Log in
                    </a>
                    <a
                      href="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-full transition-colors shadow-sm"
                    >
                      Start for free
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>

      <main className="relative">
        {/* HERO SECTION WITH BUBBLE-WAVE BACKDROP */}
        <section className="relative pt-16 pb-24 md:pt-24 overflow-hidden">
          <HeroBubbleWaveBackground />

          <div className="relative z-10 max-w-5xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="text-center max-w-3xl mx-auto space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-xs border border-indigo-200/80 shadow-xs text-xs font-medium text-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Your documents. Your knowledge. One conversation.</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-950 leading-[1.06]">
                Chat with your documents.{" "}
                <span className="text-indigo-600">Understand everything.</span>
              </h1>

              <p className="text-base sm:text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
                Upload your PDFs and turn your documents into an intelligent
                knowledge assistant. Ask questions, explore information, and get
                answers backed by your sources.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <a
                  href="/signup"
                  className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-7 py-3.5 rounded-full transition-all shadow-[0_10px_25px_rgba(79,70,229,0.28)] hover:-translate-y-0.5"
                >
                  Start for free
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-slate-800 font-semibold px-7 py-3.5 rounded-full border border-slate-200/90 backdrop-blur-xs transition-colors"
                >
                  See how it works
                </a>
              </div>
            </motion.div>

            {/* INTERACTIVE DOCUMENT WORKBENCH CARD */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="mt-14 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-[0_24px_70px_rgba(15,23,42,0.08)] overflow-hidden"
            >
              {/* Top App Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-slate-50/90 border-b border-slate-200/80">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  </div>
                  <div className="h-4 w-px bg-slate-200" />
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>{activeScenario.file}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 hidden sm:inline">
                    Indexed & verified
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Ready
                  </span>
                </div>
              </div>

              {/* Workbench Split Content */}
              <div className="grid md:grid-cols-12">
                {/* Left: Crisp Slate PDF Preview with Animated Highlight */}
                <div className="md:col-span-6 p-6 sm:p-8 bg-slate-50/80 border-b md:border-b-0 md:border-r border-slate-200/80 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                      <span>{activeScenario.section}</span>
                      <span className="font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                        Page {activeScenario.page.replace("p. ", "")}
                      </span>
                    </div>

                    {/* Simulated Document Page */}
                    <div className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs space-y-3">
                      <div className="h-2.5 w-28 bg-slate-200 rounded-full" />
                      <div className="h-2 w-full bg-slate-100 rounded-full" />
                      <div className="h-2 w-5/6 bg-slate-100 rounded-full" />

                      {/* Highlighted Citation Excerpt */}
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={activeScenario.id}
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="p-3.5 rounded-xl bg-sky-50/90 border-l-4 border-indigo-500 text-xs sm:text-sm text-slate-800 leading-relaxed"
                        >
                          “{activeScenario.excerpt}”
                        </motion.div>
                      </AnimatePresence>

                      <div className="h-2 w-full bg-slate-100 rounded-full" />
                      <div className="h-2 w-2/3 bg-slate-100 rounded-full" />
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 mt-4">
                    Click any prompt on the right to inspect live page citations
                  </p>
                </div>

                {/* Right: Conversation Thread */}
                <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-white">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeScenario.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                      className="space-y-4"
                    >
                      {/* User Question */}
                      <div className="flex justify-end">
                        <div className="bg-indigo-600 text-white text-sm px-4 py-3 rounded-2xl rounded-br-sm max-w-[85%] shadow-2xs">
                          {activeScenario.question}
                        </div>
                      </div>

                      {/* AI Answer + Citation Pill */}
                      <div className="rounded-2xl rounded-bl-sm bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                        <p className="text-sm text-slate-800 leading-relaxed">
                          {activeScenario.answer}
                        </p>
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-xs font-semibold text-indigo-900">
                          <FileText className="w-3.5 h-3.5 text-indigo-600" />
                          <span>
                            {activeScenario.file} · {activeScenario.page}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Prompt Switcher Buttons */}
                  <div className="mt-6 pt-5 border-t border-slate-100">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                      Sample questions
                    </span>
                    <div className="flex flex-col gap-2">
                      {DEMO_SCENARIOS.map((item) => {
                        const active = activeScenario.id === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => setActiveScenario(item)}
                            className={`text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                              active
                                ? "bg-indigo-50/80 border-indigo-200 text-indigo-900 font-medium"
                                : "bg-white border-slate-200/80 text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <span>{item.question}</span>
                            <ArrowRight
                              className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                                active
                                  ? "text-indigo-600 translate-x-0.5"
                                  : "text-slate-300"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FEATURES GRID */}
        <section id="features" className="max-w-5xl mx-auto px-6 py-24">
          <div className="max-w-2xl mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 mt-2 mb-4">
              Everything you need to work from your own sources.
            </h2>
            <p className="text-slate-600 text-base sm:text-lg">
              Reports, contracts, papers, course notes: ask about them the way
              you would ask a colleague who has read them all.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl bg-white border border-slate-200/90 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_14px_35px_rgba(79,70,229,0.08)] hover:border-indigo-200 transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* INTERACTIVE 3-STEP WORKFLOW */}
        <section
          id="how-it-works"
          className="max-w-5xl mx-auto px-6 py-24 border-t border-slate-200/80"
        >
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              How it works
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 mt-2">
              From a pile of PDFs to a straight answer in three steps.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((step, idx) => {
              const isSelected = activeStep === idx;
              return (
                <motion.div
                  key={step.num}
                  onClick={() => setActiveStep(idx)}
                  whileHover={{ y: -3 }}
                  className={`cursor-pointer rounded-2xl p-7 border transition-all ${
                    isSelected
                      ? "bg-slate-900 text-white border-slate-900 shadow-xl"
                      : "bg-white text-slate-900 border-slate-200/90 hover:border-indigo-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <span
                      className={`text-xs font-mono font-bold px-3 py-1 rounded-full ${
                        isSelected
                          ? "bg-indigo-500 text-white"
                          : "bg-indigo-50 text-indigo-600"
                      }`}
                    >
                      Step {step.num}
                    </span>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isSelected ? "bg-sky-400" : "bg-slate-200"
                      }`}
                    />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                  <p
                    className={`text-sm leading-relaxed mb-4 ${
                      isSelected ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {step.description}
                  </p>
                  <p
                    className={`text-xs pt-4 border-t ${
                      isSelected
                        ? "border-white/10 text-sky-300"
                        : "border-slate-100 text-slate-400"
                    }`}
                  >
                    {step.detail}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* VALUE PROPS BANNER */}
        <section className="max-w-5xl mx-auto px-6 py-12">
          <div className="rounded-3xl bg-indigo-50/70 border border-indigo-100 p-8 sm:p-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950 mb-8">
              Less time searching. More time knowing.
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {VALUE_PROPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="space-y-2.5">
                    <div className="flex items-center gap-2.5 font-bold text-slate-900">
                      <div className="w-8 h-8 rounded-lg bg-white text-indigo-600 flex items-center justify-center shadow-2xs">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span>{item.title}</span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section id="faq" className="max-w-3xl mx-auto px-6 py-24">
          <h2 className="text-3xl font-bold text-slate-950 text-center mb-12">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-2xs"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between px-6 py-4 text-left text-sm sm:text-base font-semibold text-slate-900 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-indigo-600" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="px-6 pb-5 pt-2 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA — BUBBLE & WAVE INDIGO GLASS CARD */}
     {/* FINAL CTA */}
        <section className="max-w-5xl mx-auto px-6 pb-24">
          <div className="rounded-3xl bg-slate-950 text-white p-10 sm:p-16 text-center relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-600/30 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-sky-400/20 blur-3xl pointer-events-none" />
            <h2 className="relative text-3xl sm:text-4xl font-bold mb-4">
              Ready to ask your documents a question?
            </h2>
            <p className="relative text-slate-400 max-w-md mx-auto mb-8">
              Upload your PDFs and start getting cited answers backed by your
              own sources.
            </p>
            <a
              href="/signup"
              className="relative inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-4 rounded-full transition-all shadow-lg hover:-translate-y-0.5"
            >
              Start for free
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/80 bg-white py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-slate-900">askora AI</span>
            </div>
            <p className="text-xs text-slate-500">
              Your documents. Your knowledge. One conversation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#features"
              className="hover:text-indigo-600 transition-colors"
            >
              Features
            </a>
            <a href="#faq" className="hover:text-indigo-600 transition-colors">
              FAQ
            </a>
            <a href="/login" className="hover:text-indigo-600 transition-colors">
              Log in
            </a>
            <a
              href="/signup"
              className="hover:text-indigo-600 transition-colors"
            >
              Sign up
            </a>
          </div>

          <p className="text-xs text-slate-400">© 2026 askora AI</p>
        </div>
      </footer>
    </div>
  );
}