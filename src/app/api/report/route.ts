import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { validateLines } from "../../../lib/form-state";
import { getSupabase } from "../../../lib/supabase";

// In-memory limit for now; the database-backed version comes with the lead form.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_HOUR = 20;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_HOUR) {
    return NextResponse.json({ ok: false, error: "Too many reports saved. Try again later." }, { status: 429 });
  }
  hits.set(ip, [...recent, now]);

  let lines;
  try {
    const body = (await req.json()) as { lines?: unknown };
    lines = validateLines(body.lines);
  } catch {
    lines = null;
  }
  if (!lines) {
    return NextResponse.json({ ok: false, error: "Invalid report." }, { status: 400 });
  }

  // 8 random bytes, URL-safe: about 11 characters, impossible to guess.
  const id = randomBytes(8).toString("base64url");
  const { error } = await getSupabase().from("reports").insert({ id, lines });
  if (error) {
    return NextResponse.json({ ok: false, error: "Could not save the report." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id });
}