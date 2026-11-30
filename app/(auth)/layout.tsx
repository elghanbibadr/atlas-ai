import { Logo } from "@/components/brand/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="hidden flex-col justify-between bg-navy-900 p-12 text-white lg:flex">
        <Logo inverse />
        <div>
          <p className="max-w-sm font-serif text-4xl leading-tight">Your documents. Your knowledge. One conversation.</p>
          <p className="mt-4 max-w-sm text-sky-200">Upload PDFs, ask questions, and get answers backed by your own sources.</p>
        </div>
        <p className="text-xs text-sky-200/70">&copy; 2026 askora AI</p>
      </aside>
      <main className="flex flex-col px-4 py-6 sm:px-10">
        <div className="lg:hidden"><Logo /></div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">{children}</div>
      </main>
    </div>
  );
}
