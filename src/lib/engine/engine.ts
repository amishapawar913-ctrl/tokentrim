import { MODELS, getModel } from "./models";
import type { ModelPricing, QualityNeed, QualityTier, TaskType, WorkloadLine } from "./types";

const M = 1_000_000;

// Assumptions (documented in ARCHITECTURE.md)
export const COMMITTED_DISCOUNT = 0.2; // Meterline flat 20% off list price
export const CACHE_HIT_RATE = 0.9;     // share of cached-prefix tokens served as hits
// Share of requests that are "easy" enough to route to a mid-tier model.
export const EASY_SHARE: Record<TaskType, number> = {
  chat: 0.4, classification: 0.5, summarisation: 0.4,
  code: 0.2, rag: 0.3, agentic: 0.1,
};
// A lower tier number is better. "frontier" needs tier 1, and so on.
const MAX_TIER: Record<QualityNeed, number> = {
  frontier: 1, "good-enough": 2, cheapest: 3,
};

export type Lever = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface LeverStep {
  lever: Lever;
  before: number;
  after: number;
  saving: number;
  note: string;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedToModelId: string | null;
  currentCost: number;
  optimisedCost: number;
  totalSaving: number;
  steps: LeverStep[];
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySaving: number;
  annualSaving: number;
  byLever: Record<Lever, number>;
}

interface Segment { model: ModelPricing; requests: number }
interface Opts { cache: boolean; batch: boolean }

// Cost of ONE request on one model, with the chosen levers switched on.
function perRequestCost(model: ModelPricing, line: WorkloadLine, opts: Opts): number {
  const inTok = line.avgInputTokens;
  const outTok = line.avgOutputTokens;
  const plain = (inTok * model.inputPerM + outTok * model.outputPerM) / M;

  let cached = plain;
  if (opts.cache && model.cacheReadPerM !== null) {
    // Blend cache hits (cheap) and misses (a write, or the normal price).
    const cachedPrice =
      CACHE_HIT_RATE * model.cacheReadPerM +
      (1 - CACHE_HIT_RATE) * (model.cacheWritePerM ?? model.inputPerM);
    if (cachedPrice < model.inputPerM) {
      const cachedTokens = inTok * line.cachedPrefixShare;
      cached =
        ((inTok - cachedTokens) * model.inputPerM +
          cachedTokens * cachedPrice +
          outTok * model.outputPerM) / M;
    }
  }

  if (!opts.batch || model.batchDiscount === null) return cached;
  // Batch and cache do NOT stack: batchable traffic takes whichever is cheaper.
  const batched = plain * (1 - model.batchDiscount);
  const b = line.batchableShare;
  return (1 - b) * cached + b * Math.min(cached, batched);
}

function total(segments: Segment[], line: WorkloadLine, opts: Opts): number {
  return segments.reduce(
    (sum, s) => sum + s.requests * perRequestCost(s.model, line, opts), 0);
}

const NO_LEVERS: Opts = { cache: false, batch: false };

// Lever 1: cheapest model that still meets the quality need for this task.
function chooseDowngrade(line: WorkloadLine, current: ModelPricing): ModelPricing {
  const eligible = MODELS.filter(
    (m) => m.tiers[line.task] <= MAX_TIER[line.quality]);
  let best = current;
  let bestCost = perRequestCost(current, line, NO_LEVERS);
  for (const m of eligible) {
    const cost = perRequestCost(m, line, NO_LEVERS);
    if (cost < bestCost) { best = m; bestCost = cost; }
  }
  return best;
}

// Lever 2: only for frontier-tier models, send the easy share to a cheaper tier-1/2 model.
function routingTarget(line: WorkloadLine, model: ModelPricing): ModelPricing | null {
  if (model.tiers[line.task] !== 1) return null;
  let best: ModelPricing | null = null;
  let bestCost = perRequestCost(model, line, NO_LEVERS);
  for (const m of MODELS) {
    if (m.tiers[line.task] > 2) continue;
    const cost = perRequestCost(m, line, NO_LEVERS);
    if (cost < bestCost) { best = m; bestCost = cost; }
  }
  return best;
}

export function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  const reqs = line.requestsPerMonth;

  const c0 = total([{ model: current, requests: reqs }], line, NO_LEVERS);

  const chosen = chooseDowngrade(line, current);
  const c1 = total([{ model: chosen, requests: reqs }], line, NO_LEVERS);

  const target = routingTarget(line, chosen);
  const easy = target ? EASY_SHARE[line.task] : 0;
  const segments: Segment[] = target
    ? [{ model: chosen, requests: reqs * (1 - easy) },
       { model: target, requests: reqs * easy }]
    : [{ model: chosen, requests: reqs }];
  const c2 = total(segments, line, NO_LEVERS);

  const c3 = total(segments, line, { cache: true, batch: false });
  const c4 = total(segments, line, { cache: true, batch: true });
  const c5 = c4 * (1 - COMMITTED_DISCOUNT);

  const stages: [Lever, number, string][] = [
    ["downgrade", c1, chosen.id === current.id
      ? "Current model already the cheapest that meets your quality need"
      : `Move to ${chosen.name}`],
    ["routing", c2, target
      ? `Send ${Math.round(easy * 100)}% of easy requests to ${target.name}`
      : "No safe routing option"],
    ["caching", c3, "Cache the repeated prefix (assumes 90% cache hits)"],
    ["batch", c4, "Batch the traffic that can wait 24h (not stacked with caching)"],
    ["committed", c5, `Meterline committed capacity: ${COMMITTED_DISCOUNT * 100}% off`],
  ];
  let before = c0;
  const steps: LeverStep[] = stages.map(([lever, after, note]) => {
    const step = { lever, before, after, saving: before - after, note };
    before = after;
    return step;
  });

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: chosen.id,
    routedToModelId: target ? target.id : null,
    currentCost: c0,
    optimisedCost: c5,
    totalSaving: c0 - c5,
    steps,
  };
}

export function analyseWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyseLine);
  const byLever: Record<Lever, number> = {
    downgrade: 0, routing: 0, caching: 0, batch: 0, committed: 0,
  };
  for (const r of results) for (const s of r.steps) byLever[s.lever] += s.saving;
  const currentMonthly = results.reduce((s, r) => s + r.currentCost, 0);
  const optimisedMonthly = results.reduce((s, r) => s + r.optimisedCost, 0);
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySaving: currentMonthly - optimisedMonthly,
    annualSaving: (currentMonthly - optimisedMonthly) * 12,
    byLever,
  };
}

export interface ModelOption {
  modelId: string;
  name: string;
  monthlyCost: number; // list price, no levers applied
  tier: QualityTier;
  tradeoff: string;
}

const TRADEOFF: Record<QualityTier, string> = {
  1: "Best quality, highest price.",
  2: "Strong all-rounder, fine for most work.",
  3: "Cheapest, but may struggle on hard cases.",
};

// The cheapest models that still meet the user's quality need for this task.
export function topOptions(line: WorkloadLine, count = 3): ModelOption[] {
  return MODELS.filter((m) => m.tiers[line.task] <= MAX_TIER[line.quality])
    .map((m) => ({
      model: m,
      cost: line.requestsPerMonth * perRequestCost(m, line, NO_LEVERS),
    }))
    .sort((a, b) => a.cost - b.cost)
    .slice(0, count)
    .map(({ model, cost }) => ({
      modelId: model.id,
      name: model.name,
      monthlyCost: cost,
      tier: model.tiers[line.task],
      tradeoff: TRADEOFF[model.tiers[line.task]],
    }));
}

// One honest sentence explaining the biggest saving on a line.
export function lineReason(r: LineResult): string {
  const levers = r.steps.filter((s) => s.lever !== "committed");
  const biggest = levers.reduce((a, b) => (b.saving > a.saving ? b : a));
  if (biggest.saving < 0.01) {
    return "Already efficient: the only saving is Meterline's committed discount.";
  }
  return `${biggest.note}, the biggest saving on this line.`;
}