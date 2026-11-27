import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import ProductPreview from "./ProductPreview";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:pt-20">
      <div>
        <p className="mb-4 font-serif text-lg italic text-navy-600">Your documents. Your knowledge. One conversation.</p>
        <h1 className="font-serif text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.5rem]">
          Chat with your documents. Understand everything.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-navy-700">
          Upload your PDFs and turn your documents into an intelligent knowledge assistant. Ask questions, explore
          information, and get answers backed by your sources.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup" className={buttonVariants({ size: "lg" })}>Start for free</Link>
          <a href="#how-it-works" className={buttonVariants({ variant: "outline", size: "lg" })}>See how it works</a>
        </div>
      </div>
      <ProductPreview />
    </section>
  );
}
