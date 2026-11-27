const STEPS = [
  { title: "Upload a PDF", text: "Add one or more documents to your library. Processing starts right away." },
  { title: "Wait for Ready", text: "A document only shows as Ready after its text has been read, indexed and stored, so you always know when you can ask." },
  { title: "Ask and check", text: "Ask a question and read the answer with its sources. Open the cited document to confirm anything important." },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h2 className="max-w-xl font-serif text-3xl font-medium leading-tight sm:text-4xl">From a pile of PDFs to a straight answer in three steps.</h2>
      <ol className="mt-12 grid gap-10 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative">
            <span className="font-serif text-5xl text-sky-300" aria-hidden>{i + 1}</span>
            <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 leading-relaxed text-navy-700">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
