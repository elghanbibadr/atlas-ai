"use client";

import { motion, useReducedMotion } from "framer-motion";
import { FileText } from "lucide-react";

const LINES = ["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-10/12", "w-3/5"];

/** Illustration of the product. Static sample content, not a live demo. */
export default function ProductPreview() {
  const reduce = useReducedMotion();
  const reveal = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.35 + i * 0.35, duration: 0.4 } };

  return (
    <figure className="relative" aria-label="Illustration of the askora AI chat with a cited answer">
      <div className="overflow-hidden rounded-2xl border border-sky-200 bg-white shadow-[0_24px_60px_-24px_rgba(11,36,71,0.35)]">
        <div className="flex items-center gap-2 border-b border-sky-100 bg-paper px-4 py-2.5 text-xs text-navy-700">
          <FileText className="h-4 w-4" aria-hidden /> Lease-agreement.pdf
          <span className="ml-auto rounded-full bg-sky-100 px-2 py-0.5 font-medium">Ready</span>
        </div>

        <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
          {/* the PDF page, with the passage the answer came from highlighted */}
          <div className="hidden border-r border-sky-100 bg-paper p-5 sm:block" aria-hidden>
            <div className="rounded-md bg-white p-4 shadow-sm ring-1 ring-sky-100">
              <div className="mb-3 h-2.5 w-2/5 rounded bg-navy-900/80" />
              <div className="space-y-2">
                {LINES.slice(0, 3).map((w, i) => <div key={i} className={`h-1.5 rounded bg-sky-200 ${w}`} />)}
                <div className="space-y-2 rounded bg-mark/80 px-1 py-1.5">
                  <div className="h-1.5 w-full rounded bg-navy-900/40" />
                  <div className="h-1.5 w-10/12 rounded bg-navy-900/40" />
                </div>
                {LINES.slice(3).map((w, i) => <div key={i} className={`h-1.5 rounded bg-sky-200 ${w}`} />)}
              </div>
              <p className="mt-4 text-right text-[10px] text-navy-700/60">Page 14</p>
            </div>
          </div>

          <div className="space-y-4 p-5">
            <motion.p {...reveal(0)} className="ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-md bg-sky-100 px-3.5 py-2 text-sm">
              How much notice do I need to give before moving out?
            </motion.p>
            <motion.div {...reveal(1)} className="rounded-2xl rounded-tl-md border border-sky-100 px-3.5 py-3 text-sm leading-relaxed">
              You need to give <strong>60 days&rsquo; written notice</strong> before the end of the lease term.
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-mark px-2 py-1 text-xs font-medium text-navy-900">
                  <FileText className="h-3.5 w-3.5" aria-hidden /> Lease-agreement.pdf · p. 14
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-navy-700/60">Illustration with sample content</figcaption>
    </figure>
  );
}
