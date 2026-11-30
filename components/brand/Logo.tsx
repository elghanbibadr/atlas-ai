import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#0B2447" />
      {/* a page with a folded corner and one highlighted line */}
      <path d="M10 7h8l5 5v13H10z" fill="#fff" />
      <path d="M18 7v5h5z" fill="#AFC6EA" />
      <rect x="12.5" y="16" width="8" height="2.6" rx="1.3" fill="#FFE9A8" />
      <rect x="12.5" y="20.5" width="5.5" height="1.6" rx=".8" fill="#CFDDF3" />
    </svg>
  );
}

export function Logo({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)} aria-label="askora AI home">
      <LogoMark />
      <span className={cn("font-serif text-2xl font-medium leading-none tracking-tight", inverse ? "text-white" : "text-navy-900")}>
        askora AI
      </span>
    </Link>
  );
}
