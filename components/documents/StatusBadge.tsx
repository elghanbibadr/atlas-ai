import { AlertCircle, CheckCircle2, Loader2, UploadCloud } from "lucide-react";
import type { DocStatus } from "@/types";

const MAP: Record<DocStatus, { label: string; cls: string; Icon: typeof Loader2; spin?: boolean }> = {
  uploading: { label: "Uploading", cls: "bg-sky-100 text-navy-800", Icon: UploadCloud },
  processing: { label: "Processing", cls: "bg-amber-50 text-amber-800", Icon: Loader2, spin: true },
  ready: { label: "Ready", cls: "bg-emerald-50 text-emerald-800", Icon: CheckCircle2 },
  failed: { label: "Failed", cls: "bg-red-50 text-red-800", Icon: AlertCircle },
};

export default function StatusBadge({ status }: { status: DocStatus }) {
  const { label, cls, Icon, spin } = MAP[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
      <Icon className={`h-3.5 w-3.5 ${spin ? "animate-spin" : ""}`} aria-hidden /> {label}
    </span>
  );
}
