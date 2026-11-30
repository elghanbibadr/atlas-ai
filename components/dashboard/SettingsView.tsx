"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  FileText,
  Info,
  KeyRound,
  Loader2,
  Settings,
  ShieldAlert,
  User,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/client-api";
import { createClient } from "@/lib/supabase/client";
import { MAX_UPLOAD_MB } from "@/lib/validation/documents";
import { validateAuth } from "@/lib/validation/auth";

export default function SettingsView({
  email,
  createdAt,
}: {
  email: string;
  createdAt: string;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [pwBusy, setPwBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateAuth("reset", { email: "", password, confirm });
    if (errs.password || errs.confirm) {
      return setPwMsg({ ok: false, text: errs.password ?? errs.confirm! });
    }
    setPwBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setPwBusy(false);
    if (error) {
      return setPwMsg({
        ok: false,
        text: "We couldn't update your password. Please try again.",
      });
    }
    setPassword("");
    setConfirm("");
    setPwMsg({ ok: true, text: "Password updated." });
  };

  const deleteAccount = async () => {
    setDelBusy(true);
    setDelError(null);
    try {
      await api("/api/account", { method: "DELETE" });
      await createClient().auth.signOut();
      router.push("/");
      router.refresh();
    } catch (e) {
      setDelError(
        e instanceof Error ? e.message : "Could not delete your account."
      );
      setDelBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-2xl space-y-6 px-4 py-8 sm:px-0 sm:py-10"
    >
      {/* Page Header */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-slate-200/90 px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs">
          <Settings className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
          <span>Account & Preferences</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950">
          Settings
        </h1>
      </div>

      {/* Profile Section */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <User className="h-4 w-4" aria-hidden />
          </span>
          <h2 className="text-base font-bold text-slate-900">Profile</h2>
        </div>
        <dl className="mt-4 divide-y divide-slate-100 text-sm">
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 font-medium">Account email</dt>
            <dd className="truncate font-semibold text-slate-900">{email}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-slate-500 font-medium">Member since</dt>
            <dd className="font-semibold text-slate-900">
              {new Date(createdAt).toLocaleDateString()}
            </dd>
          </div>
        </dl>
      </section>

      {/* Password Section */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <KeyRound className="h-4 w-4" aria-hidden />
          </span>
          <h2 className="text-base font-bold text-slate-900">Password</h2>
        </div>

        <form onSubmit={updatePassword} className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="pw"
              className="text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              New password
            </Label>
            <Input
              id="pw"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 rounded-xl bg-slate-50/70 border-slate-200 text-slate-900 focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="pw2"
              className="text-xs font-semibold uppercase tracking-wider text-slate-600"
            >
              Confirm new password
            </Label>
            <Input
              id="pw2"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="h-11 rounded-xl bg-slate-50/70 border-slate-200 text-slate-900 focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20"
            />
          </div>

          {pwMsg && (
            <div
              role={pwMsg.ok ? "status" : "alert"}
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium ${
                pwMsg.ok
                  ? "bg-sky-50 border-sky-200 text-indigo-950"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              {pwMsg.ok ? (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-indigo-600"
                  aria-hidden
                />
              ) : (
                <Info
                  className="h-4 w-4 shrink-0 text-rose-600"
                  aria-hidden
                />
              )}
              <span>{pwMsg.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={pwBusy}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.24)] transition-all cursor-pointer"
          >
            {pwBusy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            <span>{pwBusy ? "Updating…" : "Update password"}</span>
          </button>
        </form>
      </section>

      {/* Documents Info Section */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 border border-sky-100">
            <FileText className="h-4 w-4" aria-hidden />
          </span>
          <h2 className="text-base font-bold text-slate-900">Documents</h2>
        </div>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          PDF files up to{" "}
          <span className="font-semibold text-slate-900">
            {MAX_UPLOAD_MB} MB
          </span>{" "}
          each. Delete documents from My Documents; this removes the file and
          its indexed content.
        </p>
      </section>

      {/* Danger Zone: Delete Account */}
      <section className="rounded-2xl border border-rose-200 bg-white p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
            <ShieldAlert className="h-4 w-4" aria-hidden />
          </span>
          <h2 className="text-base font-bold text-rose-700">Delete account</h2>
        </div>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          Permanently deletes your account, documents, indexed content and
          conversations. This can&rsquo;t be undone.
        </p>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="mt-4 inline-flex items-center justify-center rounded-full bg-rose-600 hover:bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
        >
          Delete my account
        </button>
      </section>

      {/* Delete Confirmation Modal */}
      {deleteOpen && (
        <Modal
          title="Delete your account?"
          onClose={() => !delBusy && setDeleteOpen(false)}
        >
          <p className="text-sm text-slate-600 leading-relaxed">
            Type{" "}
            <strong className="font-bold text-slate-950">DELETE</strong> to
            confirm.
          </p>
          <Input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-label="Type DELETE to confirm"
            placeholder="DELETE"
            className="mt-3 h-11 rounded-xl bg-slate-50/70 border-slate-200 text-slate-900 focus-visible:bg-white focus-visible:border-rose-500 focus-visible:ring-rose-500/20"
          />
          {delError && (
            <p
              role="alert"
              className="mt-2.5 text-xs font-medium text-rose-700"
            >
              {delError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDeleteOpen(false)}
              disabled={delBusy}
              className="rounded-full border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void deleteAccount()}
              disabled={typed !== "DELETE" || delBusy}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 hover:bg-rose-700 px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none"
            >
              {delBusy && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              )}
              <span>{delBusy ? "Deleting…" : "Delete account"}</span>
            </button>
          </div>
        </Modal>
      )}
    </motion.div>
  );
}