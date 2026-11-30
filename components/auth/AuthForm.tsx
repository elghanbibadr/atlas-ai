"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, Info } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { validateAuth, type AuthErrors, type AuthField, type AuthMode } from "@/lib/validation/auth";

const COPY: Record<AuthMode, { title: string; subtitle: string; cta: string }> = {
  login: { title: "Welcome back", subtitle: "Log in to your askora AI workspace.", cta: "Log in" },
  signup: { title: "Create your account", subtitle: "Start chatting with your documents.", cta: "Create account" },
  forgot: { title: "Reset your password", subtitle: "Enter your email and we'll send you a reset link.", cta: "Send reset link" },
  reset: { title: "Choose a new password", subtitle: "Use at least 8 characters with a letter and a number.", cta: "Update password" },
};

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const [values, setValues] = useState<Record<AuthField, string>>({ email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<AuthErrors>({});
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const copy = COPY[mode];

  const set = (f: AuthField) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((v) => ({ ...v, [f]: e.target.value }));
    if (errors[f]) setErrors((er) => ({ ...er, [f]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validateAuth(mode, values);
    setErrors(found);
    setMessage(null);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const email = values.email.trim();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password: values.password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email, password: values.password, options: { emailRedirectTo: `${origin}/auth/callback?next=/dashboard` },
        });
        if (error) throw error;
        if (data.session) { router.push("/dashboard"); router.refresh(); }
        else setMessage({ ok: true, text: "Check your inbox and confirm your email to finish creating your account." });
      } else if (mode === "forgot") {
        await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
        // Same message whether or not the email exists, so accounts can't be probed.
        setMessage({ ok: true, text: "If an account exists for that email, a reset link is on its way." });
      } else {
        const { error } = await supabase.auth.updateUser({ password: values.password });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      setMessage({ ok: false, text: friendlyAuthError(err, mode) });
    } finally {
      setBusy(false);
    }
  };

  const field = (id: AuthField, label: string, type: string, autoComplete: string, isPassword = false) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id} name={id} type={isPassword && show ? "text" : type} autoComplete={autoComplete}
          value={values[id]} onChange={set(id)} aria-invalid={!!errors[id]}
          aria-describedby={errors[id] ? `${id}-error` : undefined} className={isPassword ? "pr-11" : ""}
        />
        {isPassword && id === "password" && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-navy-700 hover:bg-sky-100">
            {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        )}
      </div>
      {errors[id] && <p id={`${id}-error`} className="text-sm text-red-700">{errors[id]}</p>}
    </div>
  );

  return (
    <div>
      <h1 className="font-serif text-3xl font-medium">{copy.title}</h1>
      <p className="mt-2 text-navy-700">{copy.subtitle}</p>

      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        {mode !== "reset" && field("email", "Email", "email", "email")}
        {mode !== "forgot" && field("password", mode === "login" ? "Password" : "New password", "password", mode === "login" ? "current-password" : "new-password", true)}
        {(mode === "signup" || mode === "reset") && field("confirm", "Confirm password", "password", "new-password", true)}

        {mode === "login" && (
          <div className="text-right text-sm">
            <Link href="/forgot-password" className="font-medium text-navy-600 underline underline-offset-2">Forgot password?</Link>
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? "Please wait…" : copy.cta}</Button>

        {message && (
          <p role={message.ok ? "status" : "alert"} className={`flex gap-2 rounded-lg p-3 text-sm ${message.ok ? "bg-sky-50 text-navy-800" : "bg-red-50 text-red-800"}`}>
            {message.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
            {message.text}
          </p>
        )}
      </form>

      <p className="mt-6 text-sm text-navy-700">
        {mode === "login" && <>New to askora AI? <Link href="/signup" className="font-semibold text-navy-900 underline underline-offset-2">Create an account</Link></>}
        {mode === "signup" && <>Already have an account? <Link href="/login" className="font-semibold text-navy-900 underline underline-offset-2">Log in</Link></>}
        {(mode === "forgot" || mode === "reset") && <Link href="/login" className="font-semibold text-navy-900 underline underline-offset-2">Back to log in</Link>}
      </p>
    </div>
  );
}

function friendlyAuthError(err: unknown, mode: AuthMode): string {
  const msg = err instanceof Error ? err.message.toLowerCase() : "";
  if (msg.includes("invalid login")) return "Incorrect email or password.";
  if (msg.includes("not confirmed")) return "Confirm your email first. Check your inbox for the link.";
  if (msg.includes("already registered")) return "An account with this email already exists. Try logging in.";
  if (msg.includes("rate limit") || msg.includes("too many")) return "Too many attempts. Please wait a few minutes and try again.";
  if (msg.includes("same password")) return "Choose a password you haven't used before.";
  if (msg.includes("session")) return "This reset link has expired. Request a new one.";
  if (msg.includes("fetch") || msg.includes("network")) return "Can't reach the server. Check your connection and try again.";
  return mode === "login" ? "We couldn't log you in. Please try again." : "Something went wrong. Please try again.";
}
