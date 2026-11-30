"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Info, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  validateAuth,
  type AuthErrors,
  type AuthField,
  type AuthMode,
} from "@/lib/validation/auth";

const COPY: Record<AuthMode, { title: string; subtitle: string; cta: string }> = {
  login: {
    title: "Welcome back",
    subtitle: "Log in to your askora AI workspace.",
    cta: "Log in",
  },
  signup: {
    title: "Create your account",
    subtitle: "Start chatting with your documents.",
    cta: "Create account",
  },
  forgot: {
    title: "Reset your password",
    subtitle: "Enter your email and we'll send you a reset link.",
    cta: "Send reset link",
  },
  reset: {
    title: "Choose a new password",
    subtitle: "Use at least 8 characters with a letter and a number.",
    cta: "Update password",
  },
};

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const [values, setValues] = useState<Record<AuthField, string>>({
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<AuthErrors>({});
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null
  );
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
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: values.password,
        });
        if (error) throw error;
        router.push("/dashboard");
        router.refresh();
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: values.password,
          options: {
            emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push("/dashboard");
          router.refresh();
        } else {
          setMessage({
            ok: true,
            text: "Check your inbox and confirm your email to finish creating your account.",
          });
        }
      } else if (mode === "forgot") {
        await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${origin}/auth/callback?next=/reset-password`,
        });
        setMessage({
          ok: true,
          text: "If an account exists for that email, a reset link is on its way.",
        });
      } else {
        const { error } = await supabase.auth.updateUser({
          password: values.password,
        });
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

  const field = (
    id: AuthField,
    label: string,
    type: string,
    autoComplete: string,
    placeholder: string,
    isPassword = false
  ) => (
    <div className="space-y-1.5">
      <Label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-slate-600"
      >
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          name={id}
          type={isPassword && show ? "text" : type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={values[id]}
          onChange={set(id)}
          aria-invalid={!!errors[id]}
          aria-describedby={errors[id] ? `${id}-error` : undefined}
          className={`h-11 rounded-xl bg-slate-50/70 border-slate-200 text-slate-900 placeholder:text-slate-400 focus-visible:bg-white focus-visible:border-indigo-500 focus-visible:ring-indigo-500/20 transition-all ${
            isPassword ? "pr-11" : ""
          } ${
            errors[id]
              ? "border-rose-400 focus-visible:border-rose-500 focus-visible:ring-rose-500/20"
              : ""
          }`}
        />
        {isPassword && id === "password" && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
          >
            {show ? (
              <EyeOff className="h-4 w-4" aria-hidden />
            ) : (
              <Eye className="h-4 w-4" aria-hidden />
            )}
          </button>
        )}
      </div>
      {errors[id] && (
        <p id={`${id}-error`} className="text-xs font-medium text-rose-600">
          {errors[id]}
        </p>
      )}
    </div>
  );

  return (
    <div>
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950">
          {copy.title}
        </h1>
        <p className="text-sm text-slate-600">{copy.subtitle}</p>
      </div>

      <form onSubmit={submit} noValidate className="mt-7 space-y-4">
        {mode !== "reset" &&
          field("email", "Email", "email", "email", "you@example.com")}
        {mode !== "forgot" &&
          field(
            "password",
            mode === "login" ? "Password" : "New password",
            "password",
            mode === "login" ? "current-password" : "new-password",
            "••••••••",
            true
          )}
        {(mode === "signup" || mode === "reset") &&
          field(
            "confirm",
            "Confirm password",
            "password",
            "new-password",
            "••••••••",
            true
          )}

        {mode === "login" && (
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4 transition-colors"
            >
              Forgot password?
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-2 w-full inline-flex items-center justify-center gap-2 h-11 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:pointer-events-none text-white text-sm font-semibold shadow-[0_8px_20px_rgba(79,70,229,0.25)] hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Please wait…</span>
            </>
          ) : (
            <>
              <span>{copy.cta}</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        {message && (
          <div
            role={message.ok ? "status" : "alert"}
            className={`flex items-start gap-2.5 rounded-xl p-3.5 text-xs sm:text-sm border ${
              message.ok
                ? "bg-sky-50 border-sky-200 text-indigo-950"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {message.ok ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600"
                aria-hidden
              />
            ) : (
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden
              />
            )}
            <span>{message.text}</span>
          </div>
        )}
      </form>

      <div className="mt-7 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
        {mode === "login" && (
          <>
            New to askora AI?{" "}
            <Link
              href="/signup"
              className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
            >
              Create an account
            </Link>
          </>
        )}
        {mode === "signup" && (
          <>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
            >
              Log in
            </Link>
          </>
        )}
        {(mode === "forgot" || mode === "reset") && (
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4"
          >
            &larr; Back to log in
          </Link>
        )}
      </div>
    </div>
  );
}

function friendlyAuthError(err: unknown, mode: AuthMode): string {
  const msg = err instanceof Error ? err.message.toLowerCase() : "";
  if (msg.includes("invalid login")) return "Incorrect email or password.";
  if (msg.includes("not confirmed"))
    return "Confirm your email first. Check your inbox for the link.";
  if (msg.includes("already registered"))
    return "An account with this email already exists. Try logging in.";
  if (msg.includes("rate limit") || msg.includes("too many"))
    return "Too many attempts. Please wait a few minutes and try again.";
  if (msg.includes("same password"))
    return "Choose a password you haven't used before.";
  if (msg.includes("session"))
    return "This reset link has expired. Request a new one.";
  if (msg.includes("fetch") || msg.includes("network"))
    return "Can't reach the server. Check your connection and try again.";
  return mode === "login"
    ? "We couldn't log you in. Please try again."
    : "Something went wrong. Please try again.";
}