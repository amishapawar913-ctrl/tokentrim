import { Suspense } from "react";
import { notFound } from "next/navigation";
import Results from "../../../components/Results";
import { analyseWorkload } from "../../../lib/engine/engine";
import { validateLines } from "../../../lib/form-state";
import { getSupabase } from "../../../lib/supabase";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your LLM cost report | TokenTrim",
  description: "See how much a team could save on LLM API costs.",
  twitter: { card: "summary_large_image" },
};

async function ReportView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{8,20}$/.test(id)) notFound();

  const { data } = await getSupabase()
    .from("reports").select("lines").eq("id", id).maybeSingle();
  const lines = data ? validateLines(data.lines) : null;
  if (!lines) notFound();

  // Savings are recomputed from our engine, so they always match current prices.
  const result = analyseWorkload(lines);
  return (
    <>
      <Results result={result} lines={lines} />
      <p className="mt-6">
                <Link href="/" className="rounded bg-emerald-600 px-4 py-2 font-medium text-white">
          Calculate your own savings
        </Link>
      </p>
    </>
  );
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">TokenTrim report</h1>
      <p className="mt-2 text-neutral-500">
        An LLM cost estimate. Emails and company details are never shown on this page.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p>Loading report…</p>}>
          <ReportView params={params} />
        </Suspense>
      </div>
    </main>
  );
}