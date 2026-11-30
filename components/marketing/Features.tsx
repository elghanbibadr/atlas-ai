import { FileUp, Files, Quote, MessagesSquare, ShieldCheck, History } from "lucide-react";

const FEATURES = [
  { icon: FileUp, title: "Upload your PDFs", text: "Drag in one file or many. askora AI tells you when each document is ready to chat with." },
  { icon: Files, title: "Ask across documents", text: "Chat with a single PDF, a selection, or your whole library, and compare what each one says." },
  { icon: Quote, title: "Answers with sources", text: "Every answer points back to the document it came from, with page numbers when they are available." },
  { icon: MessagesSquare, title: "Follow-up questions", text: "Keep digging. Each conversation remembers what you already asked." },
  { icon: History, title: "Conversation history", text: "Come back to earlier chats and pick up where you left off." },
  { icon: ShieldCheck, title: "A private library", text: "Documents and conversations belong to your account and are not shared with other users." },
];

export default function Features() {
  return (
    <section id="features" className="border-y border-sky-100 bg-paper py-20">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="font-serif text-3xl font-medium leading-tight sm:text-4xl">Everything you need to work from your own sources.</h2>
          <p className="mt-4 max-w-sm text-navy-700">Reports, contracts, papers, course notes: ask about them the way you would ask a colleague who has read them all.</p>
        </div>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 border-t border-sky-200 pt-5">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-navy-600" aria-hidden />
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-navy-700">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
