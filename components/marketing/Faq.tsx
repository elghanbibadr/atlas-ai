import { ChevronDown } from "lucide-react";

const FAQ = [
  { q: "Which file types can I upload?", a: "PDF only for now. Scanned PDFs without a text layer can't be read yet." },
  { q: "Are my documents private?", a: "Your documents and conversations belong to your account. Other users can't search or open them." },
  { q: "Can I trust the answers?", a: "Answers are generated from passages found in your documents, with sources shown when available. Like any AI, it can make mistakes, so confirm important details in the original document." },
  { q: "What if my document doesn't contain the answer?", a: "askora AI is designed to say that the information isn't in your documents rather than make something up." },
  { q: "Can I ask about several documents at once?", a: "Yes. Choose one document, a few, or all of your ready documents for each conversation." },
  { q: "Can I delete a document?", a: "Yes. Deleting a document removes the file and its indexed content from your library." },
];

export default function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <h2 className="font-serif text-3xl font-medium sm:text-4xl">Frequently asked questions</h2>
      <div className="mt-8 divide-y divide-sky-200 border-y border-sky-200">
        {FAQ.map((item) => (
          <details key={item.q} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown className="h-5 w-5 shrink-0 text-navy-600 transition-transform group-open:rotate-180" aria-hidden />
            </summary>
            <p className="mt-3 leading-relaxed text-navy-700">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
