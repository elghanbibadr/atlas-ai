"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/client-api";
import { createClient } from "@/lib/supabase/client";
import { MAX_UPLOAD_MB } from "@/lib/validation/documents";
import { validateAuth } from "@/lib/validation/auth";

export default function SettingsView({ email, createdAt }: { email: string; createdAt: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateAuth("reset", { email: "", password, confirm });
    if (errs.password || errs.confirm) return setPwMsg({ ok: false, text: errs.password ?? errs.confirm! });
    setPwBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setPwBusy(false);
    if (error) return setPwMsg({ ok: false, text: "We couldn't update your password. Please try again." });
    setPassword(""); setConfirm("");
    setPwMsg({ ok: true, text: "Password updated." });
  };

  const deleteAccount = async () => {
    setDelBusy(true); setDelError(null);
    try {
      await api("/api/account", { method: "DELETE" });
      await createClient().auth.signOut();
      router.push("/");
      router.refresh();
    } catch (e) {
      setDelError(e instanceof Error ? e.message : "Could not delete your account.");
      setDelBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6  py-8 ">
      <h1 className="font-serif text-3xl sm:text-4xl">Settings</h1>

      <section className="rounded-xl border border-sky-200 bg-white p-6">
        <h2 className="font-semibold">Profile</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex justify-between gap-4"><dt className="text-navy-700">Account email</dt><dd className="font-medium">{email}</dd></div>
          <div className="flex justify-between gap-4"><dt className="text-navy-700">Member since</dt><dd className="font-medium">{new Date(createdAt).toLocaleDateString()}</dd></div>
        </dl>
      </section>

      <section className="rounded-xl border border-sky-200 bg-white p-6">
        <h2 className="font-semibold">Password</h2>
        <form onSubmit={updatePassword} className="mt-3 space-y-3">
          <div className="space-y-1.5"><Label htmlFor="pw">New password</Label><Input id="pw" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="pw2">Confirm new password</Label><Input id="pw2" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
          {pwMsg && <p role={pwMsg.ok ? "status" : "alert"} className={`text-sm ${pwMsg.ok ? "text-emerald-700" : "text-red-700"}`}>{pwMsg.text}</p>}
          <Button type="submit" disabled={pwBusy}>{pwBusy ? "Updating…" : "Update password"}</Button>
        </form>
      </section>

      <section className="rounded-xl border border-sky-200 bg-white p-6">
        <h2 className="font-semibold">Documents</h2>
        <p className="mt-2 text-sm text-navy-700">PDF files up to {MAX_UPLOAD_MB} MB each. Delete documents from My Documents; this removes the file and its indexed content.</p>
      </section>

      <section className="rounded-xl border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-800">Delete account</h2>
        <p className="mt-2 text-sm text-navy-700">Permanently deletes your account, documents, indexed content and conversations. This can&rsquo;t be undone.</p>
        <Button onClick={() => setDeleteOpen(true)} className="mt-4 bg-red-700 hover:bg-red-800">Delete my account</Button>
      </section>

      {deleteOpen && (
        <Modal title="Delete your account?" onClose={() => !delBusy && setDeleteOpen(false)}>
          <p className="text-sm text-navy-700">Type <strong>DELETE</strong> to confirm.</p>
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label="Type DELETE to confirm" className="mt-3" />
          {delError && <p role="alert" className="mt-2 text-sm text-red-700">{delError}</p>}
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={delBusy}>Cancel</Button>
            <Button onClick={() => void deleteAccount()} disabled={typed !== "DELETE" || delBusy} className="bg-red-700 hover:bg-red-800">{delBusy ? "Deleting…" : "Delete account"}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
