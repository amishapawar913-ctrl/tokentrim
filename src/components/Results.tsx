import { lineReason, topOptions, type Lever, type WorkloadResult } from "../lib/engine/engine";
import { getModel } from "../lib/engine/models";
import type { QualityTier } from "../lib/engine/types";
import type { FormLine } from "../lib/form-state";

const money = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0,
});
const money2 = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2,
});

const LEVER_LABELS: Record<Lever, string> = {
  downgrade: "Cheaper model",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
  committed: "Meterline discount",
};

const TIER_NAMES: Record<QualityTier, string> = {
  1: "Frontier", 2: "Strong mid-range", 3: "Small and efficient",
};

function LeverChart({ byLever }: { byLever: Record<Lever, number> }) {
  const entries = (Object.keys(LEVER_LABELS) as Lever[]).map((k) => ({
    key: k, value: Math.max(0, byLever[k]),
  }));
  const max = Math.max(...entries.map((e) => e.value), 1);
  return (
    <ul aria-label="Monthly savings by lever" className="mt-3 flex flex-col gap-2">
      {entries.map((e) => (
        <li key={e.key} className="grid grid-cols-[7rem_1fr_4.5rem] items-center gap-3 text-sm">
          <span>{LEVER_LABELS[e.key]}</span>
          <span className="h-3 rounded bg-neutral-500/20">
            <span className="block h-3 rounded bg-emerald-500"
              style={{ width: `${(e.value / max) * 100}%` }} />
          </span>
          <span className="text-right font-medium">{money.format(e.value)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Results({ result, lines }: { result: WorkloadResult; lines: FormLine[] }) {
  return (
    <section aria-labelledby="result-heading"
      className="flex flex-col gap-8 rounded border border-emerald-500/50 p-5">
      <div>
        <h2 id="result-heading" className="text-xl font-semibold">Your estimate</h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-3">
          <div><dt className="text-sm text-neutral-500">Spend today</dt>
            <dd className="text-3xl font-bold">{money.format(result.currentMonthly)}/mo</dd></div>
          <div><dt className="text-sm text-neutral-500">Optimised</dt>
            <dd className="text-3xl font-bold">{money.format(result.optimisedMonthly)}/mo</dd></div>
          <div><dt className="text-sm text-neutral-500">Annual savings</dt>
            <dd className="text-3xl font-bold text-emerald-500">{money.format(result.annualSaving)}</dd></div>
        </dl>
      </div>

      {result.monthlySaving > 1000 && (
        <aside className="rounded bg-emerald-500/10 p-4">
          <p className="font-medium">
            You could save about {money.format(result.annualSaving)} a year.
          </p>
          <p className="mt-1 text-sm">
            Meterline&apos;s committed capacity and routing gateway can capture more of
            this. Booking a call opens up once you save the report.
          </p>
        </aside>
      )}
      {result.monthlySaving < 50 && (
        <aside className="rounded bg-amber-500/10 p-4">
          <p className="font-medium">Your setup is already efficient.</p>
          <p className="mt-1 text-sm">
            We found under $50 a month to save, and we won&apos;t invent more.
            You can sign up below to hear when prices drop for your stack.
          </p>
        </aside>
      )}

      <div>
        <h3 className="text-lg font-semibold">Where the savings come from</h3>
        <LeverChart byLever={result.byLever} />
        <p className="mt-2 text-xs text-neutral-500">
          Levers are applied in order: model, routing, caching, batch, then
          Meterline&apos;s 20% discount, so no saving is counted twice.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <h3 className="text-lg font-semibold">Line by line</h3>
        {result.lines.map((r) => {
          const line = lines.find((l) => l.id === r.lineId);
          if (!line) return null;
          const current = getModel(r.currentModelId);
          const next = getModel(r.recommendedModelId);
          const perThousand = (cost: number) =>
            (cost / Math.max(1, line.requestsPerMonth)) * 1000;
          return (
            <article key={r.lineId} className="rounded border border-neutral-500/40 p-4">
              <h4 className="font-medium">{line.label || "Workload line"}</h4>
              <p className="mt-1 text-sm">
                {current.name} ({money.format(r.currentCost)}/mo) →{" "}
                <strong>{next.name}</strong> ({money.format(r.optimisedCost)}/mo),
                saving <strong>{money.format(r.totalSaving)}/mo</strong>.
              </p>
              <p className="mt-1 text-sm text-neutral-500">{lineReason(r)}</p>
              <p className="mt-1 text-sm">
                About {money2.format(perThousand(r.currentCost))} per 1,000 requests today,{" "}
                {money2.format(perThousand(r.optimisedCost))} after.
              </p>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="pb-1 text-left text-xs text-neutral-500">
                    Top options that meet your quality need (list price, before other savings)
                  </caption>
                  <thead>
                    <tr className="border-b border-neutral-500/40">
                      <th scope="col" className="py-1 pr-3">Model</th>
                      <th scope="col" className="py-1 pr-3">Per month</th>
                      <th scope="col" className="py-1 pr-3">Quality tier</th>
                      <th scope="col" className="py-1">Trade-off</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topOptions(line).map((o) => (
                      <tr key={o.modelId} className="border-b border-neutral-500/20">
                        <th scope="row" className="py-1 pr-3 font-medium">{o.name}</th>
                        <td className="py-1 pr-3">{money.format(o.monthlyCost)}</td>
                        <td className="py-1 pr-3">{TIER_NAMES[o.tier]}</td>
                        <td className="py-1">{o.tradeoff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}