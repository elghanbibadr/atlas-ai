import { Suspense } from "react";
import ChatView from "@/components/chat/ChatView";

export default function Page() {
  return <div className="h-full"><Suspense fallback={null}><ChatView /></Suspense></div>;
}
