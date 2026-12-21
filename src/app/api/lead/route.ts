import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { validateLines } from "../../../lib/form-state";
import { getSupabase } from "../../../lib/supabase";

// In-memory for now; we move this to the database with the AI cap.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_HOUR = 5;

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const BANDS = ["under-100", "100-1000", "1000-10000", "over-10000"];
const clip = (v: unknown, n: number) =>
  typeof v === "string" && v.trim() ? v.trim().slice(0, n) : null;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_HOUR) {
    return NextResponse.json({ ok: false, error: "Too many sign-ups. Try again later." }, { status: 429 });
  }
  hits.set(ip, [...recent, now]);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = clip(body.email, 254)?.toLowerCase();
  const lines = validateLines(body.lines);
  if (!email || !EMAIL.test(email) || !lines) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
  }
  const band = typeof body.spendBand === "string" && BANDS.includes(body.spendBand)
    ? body.spendBand : null;
  const kind = body.kind === "price-alert" ? "price-alert" : "report";

  const db = getSupabase();
  const id = randomBytes(8).toString("base64url");
  const report = await db.from("reports").insert({ id, lines });
    if (report.error) {
    console.error("lead route: report insert failed:", report.error.message);
    return NextResponse.json({ ok: false, error: "Could not save. Please try again." }, { status: 500 });
  }
  const lead = await db.from("leads").insert({
    report_id: id, email, kind,
    company: clip(body.company, 120),
    role: clip(body.role, 80),
    spend_band: band,
  });
    if (lead.error) {
    console.error("lead route: lead insert failed:", lead.error.message);
    return NextResponse.json({ ok: false, error: "Could not save. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id });
}