import { NextResponse } from "next/server";
import { parseIntake } from "../../../lib/engine/intake";
import { buildSystemPrompt, MAX_INPUT_CHARS } from "../../../lib/intake-prompt";
import { getSupabase } from "../../../lib/supabase";

// Abuse protection
// 1. Per-IP limit: in memory, so it is per server copy (documented limitation).
// 2. Daily cap on AI calls: stored in Supabase, so every server copy shares it.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const DAILY_CAP = 300;
const hits = new Map<string, number[]>();

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message, fallback: true }, { status });
}

// Fail closed: if the database cannot be reached, the AI helper stays off.
async function underDailyCap(): Promise<boolean> {
  try {
    const { data, error } = await getSupabase().rpc("bump_ai_usage", { cap: DAILY_CAP });
    return !error && data === true;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();

  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    return fail("Too many requests. Please use the manual form or try again in a minute.", 429);
  }
  hits.set(ip, [...recent, now]);

  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    return fail("Invalid request.", 400);
  }
  if (!text) return fail("Please describe your workload.", 400);
  if (text.length > MAX_INPUT_CHARS) {
    return fail(`Please keep it under ${MAX_INPUT_CHARS} characters.`, 400);
  }

  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) return fail("The AI helper is not configured. Please use the manual form.", 503);

  if (!(await underDailyCap())) {
    return fail("The AI helper has reached its daily limit. Please use the manual form.", 503);
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1500 },
        }),
        signal: AbortSignal.timeout(15_000),
      },
    );
    if (!res.ok) return fail("The AI helper is unavailable. Please use the manual form.", 502);

    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    const parsed = parseIntake(raw);
    if (!parsed.ok) return fail("We couldn't read that reliably. Please use the manual form.", 422);

    return NextResponse.json({ ok: true, lines: parsed.lines });
  } catch {
    return fail("The AI helper timed out. Please use the manual form.", 504);
  }
}