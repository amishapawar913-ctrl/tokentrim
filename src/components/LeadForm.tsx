"use client";

import { useState } from "react";
import type { FormLine } from "../lib/form-state";

export default function LeadForm(props: { lines: FormLine[]; lowSavings: boolean }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: props.lines, email, company, role, spendBand: band,
          kind: props.lowSavings ? "price-alert" : "report",
        }),
      });
      const data = (await res.json()) as { ok: boolean; id?: string; error?: string };
      if (data.ok && data.id) setLink(`${window.location.origin}/r/${data.id}`);
      else setError(data.error ?? "Something went wrong.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (link) {
    return (
      <section className="rounded border border-emerald-500/50 p-5">
        <p className="font-medium">
          {props.lowSavings ? "You're on the list." : "Report saved."}
        </p>
        <p className="mt-1 break-all text-sm">
          Your report link: <a className="underline" href={link}>{link}</a>
        </p>
      </section>
    );
  }

  const field = "w-full rounded border border-neutral-500/50 bg-transparent px-2 py-1.5";
  return (
    <section aria-labelledby="lead-heading" className="rounded border border-neutral-500/40 p-5">
      <h2 id="lead-heading" className="text-lg font-semibold">
        {props.lowSavings ? "Tell me when prices drop for my stack" : "Save this report"}
      </h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="lead-email" className="text-sm font-medium">Email (required)</label>
          <input id="lead-email" type="email" autoComplete="email" className={field}
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="lead-company" className="text-sm font-medium">Company (optional)</label>
          <input id="lead-company" className={field} value={company}
            onChange={(e) => setCompany(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="lead-role" className="text-sm font-medium">Role (optional)</label>
          <input id="lead-role" className={field} value={role}
            onChange={(e) => setRole(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1 sm:col-span-2">
          <label htmlFor="lead-band" className="text-sm font-medium">Monthly LLM spend (optional)</label>
          <select id="lead-band" className={field} value={band} onChange={(e) => setBand(e.target.value)}>
            <option value="" className="text-black">Prefer not to say</option>
            <option value="under-100" className="text-black">Under $100</option>
            <option value="100-1000" className="text-black">$100 to $1,000</option>
            <option value="1000-10000" className="text-black">$1,000 to $10,000</option>
            <option value="over-10000" className="text-black">Over $10,000</option>
          </select>
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-500">{error}</p>}
      <button type="button" onClick={submit} disabled={busy}
        className="mt-3 rounded bg-emerald-600 px-4 py-2 font-medium text-white disabled:opacity-60">
        {busy ? "Saving…" : props.lowSavings ? "Notify me" : "Save report"}
      </button>
      <p className="mt-2 text-xs text-neutral-500">
        Your email and company are never shown on the public report link.
      </p>
    </section>
  );
}