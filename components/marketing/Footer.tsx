import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { buttonVariants } from "@/components/ui/button";

export default function Footer() {
  return (
    <footer>
      <section className="bg-sky-100 py-16 text-center">
        <h2 className="mx-auto max-w-xl px-4 font-serif text-3xl font-medium sm:text-4xl">Ready to ask your documents a question?</h2>
        <Link href="/signup" className={`${buttonVariants({ size: "lg" })} mt-6`}>Start for free</Link>
      </section>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-navy-700">Your documents. Your knowledge. One conversation.</p>
        </div>
        <nav aria-label="Footer" className="flex gap-6 text-sm font-medium text-navy-700">
          <a href="#features" className="hover:text-navy-900">Features</a>
          <a href="#faq" className="hover:text-navy-900">FAQ</a>
          <Link href="/login" className="hover:text-navy-900">Log in</Link>
          <Link href="/signup" className="hover:text-navy-900">Sign up</Link>
        </nav>
      </div>
      <p className="border-t border-sky-100 py-5 text-center text-xs text-navy-700/70">&copy; 2026 askora AI</p>
    </footer>
  );
}
