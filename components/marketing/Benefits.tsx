const BENEFITS = [
  { title: "Find it in seconds", text: "Skip the scrolling and the Ctrl+F. Ask in plain language and get to the passage that matters." },
  { title: "Grounded in your files", text: "Answers are built from your documents. If the answer isn't in them, askora AI should say so instead of guessing." },
  { title: "See across documents", text: "Compare policies, versions or papers in one question instead of opening each file." },
];

export default function Benefits() {
  return (
    <section className="bg-navy-900 py-20 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="max-w-2xl font-serif text-3xl font-medium leading-tight sm:text-4xl">Less time searching. More time knowing.</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="border-t border-white/20 pt-5">
              <h3 className="text-lg font-semibold">{b.title}</h3>
              <p className="mt-2 leading-relaxed text-sky-200">{b.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
