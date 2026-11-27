import { ConfigError } from "@/lib/supabase/admin";
import type { SourceRef } from "@/types";

export class N8nError extends Error {
  constructor(message: string, public kind: "timeout" | "network" | "upstream" | "unreadable") { super(message); }
}

export function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new ConfigError(name);
  return v;
}

/** Calls an n8n webhook with the shared secret. Logs status/shape only, never URLs or secrets. */
export async function callN8n(urlVar: string, body: { json?: unknown; form?: FormData }, timeoutMs: number): Promise<unknown> {
  const url = requireEnv(urlVar);
  const secret = requireEnv("N8N_WEBHOOK_SECRET");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers: Record<string, string> = { "x-webhook-secret": secret };
    if (body.json !== undefined) headers["Content-Type"] = "application/json";
    const res = await fetch(url, {
      method: "POST", headers, cache: "no-store", signal: controller.signal,
      body: body.form ?? JSON.stringify(body.json),
    });
    const raw = await res.text();
    if (!res.ok) {
      console.error(`[n8n:${urlVar}] status ${res.status}: ${raw.slice(0, 200)}`);
      throw new N8nError("upstream error", "upstream");
    }
    try { return JSON.parse(raw); } catch { return raw; }
  } catch (err) {
    if (err instanceof N8nError) throw err;
    if (err instanceof Error && err.name === "AbortError") throw new N8nError("timeout", "timeout");
    console.error(`[n8n:${urlVar}] network failure:`, err instanceof Error ? err.message : err);
    throw new N8nError("network", "network");
  } finally {
    clearTimeout(timer);
  }
}

const OUTPUT_KEYS = ["answer", "output", "text", "response", "message", "reply", "result", "data", "json"];

export function extractAnswer(data: unknown, depth = 0): string | null {
  if (depth > 5) return null;
  if (typeof data === "string") return data.trim() || null;
  if (Array.isArray(data)) {
    for (const item of data) { const a = extractAnswer(item, depth + 1); if (a) return a; }
    return null;
  }
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    for (const k of OUTPUT_KEYS) if (k in obj) { const a = extractAnswer(obj[k], depth + 1); if (a) return a; }
  }
  return null;
}

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : undefined);

/** Only passes through sources the backend actually returned. Nothing is invented. */
export function extractSources(data: unknown): SourceRef[] {
  const root = Array.isArray(data) ? data[0] : data;
  const list = root && typeof root === "object" ? (root as Record<string, unknown>).sources : undefined;
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: SourceRef[] = [];
  for (const s of list) {
    if (!s || typeof s !== "object") continue;
    const o = s as Record<string, unknown>;
    const name = str(o.document_name) ?? str(o.file_name) ?? str(o.title);
    if (!name) continue;
    const page = num(o.page) ?? num(o.page_number);
    const key = `${name}|${page ?? ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ document_name: name, page, section: str(o.section) });
  }
  return out;
}
