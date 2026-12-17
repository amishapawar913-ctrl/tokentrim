import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload } from "./engine";
import { getModel } from "./models";
import type { Lever } from "./engine";
import type { WorkloadLine } from "./types";

function line(over: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "t", modelId: "openai-gpt-6-luna",
    requestsPerMonth: 1_000_000, avgInputTokens: 1000, avgOutputTokens: 200,
    task: "classification", quality: "cheapest",
    cachedPrefixShare: 0, batchableShare: 0, ...over,
  };
}
const saving = (r: ReturnType<typeof analyseLine>, l: Lever) =>
  r.steps.find((s) => s.lever === l)?.saving ?? NaN;

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // 1M req x (1000 in x $0.10 + 200 out x $0.50) per 1M tokens = $200
    expect(analyseLine(line()).currentCost).toBeCloseTo(200);
  });

  it("never downgrades below the quality the user requires", () => {
    const r = analyseLine(line({
      modelId: "openai-gpt-6.3-astra", task: "chat", quality: "frontier" }));
    expect(getModel(r.recommendedModelId).tiers.chat).toBe(1);
  });

  it("finds savings when cheapest-that-works is allowed", () => {
    const r = analyseLine(line({
      modelId: "openai-gpt-6.3-astra", quality: "cheapest" }));
    expect(saving(r, "downgrade")).toBeGreaterThan(0);
  });

  it("applies caching savings only through the cached prefix", () => {
    const base = line({ modelId: "anthropic-sonnet-5.5", task: "chat", quality: "frontier" });
    const withCache = analyseLine({ ...base, cachedPrefixShare: 0.8 });
    const noCache = analyseLine({ ...base, cachedPrefixShare: 0 });
    expect(saving(withCache, "caching")).toBeGreaterThan(0);
    expect(saving(noCache, "caching")).toBeCloseTo(0);
  });

  it("does not double-count: lever savings add up to the total saving", () => {
    const r = analyseLine(line({
      modelId: "openai-gpt-6.3-astra", task: "chat", quality: "frontier",
      cachedPrefixShare: 0.5, batchableShare: 0.3 }));
    const sum = r.steps.reduce((s, x) => s + x.saving, 0);
    expect(sum).toBeCloseTo(r.currentCost - r.optimisedCost);
    expect(r.optimisedCost).toBeGreaterThan(0);
  });

  it("applies the 20% committed discount last, on the optimised cost", () => {
    const r = analyseLine(line({
      modelId: "openai-gpt-6.3-astra", cachedPrefixShare: 0.5 }));
    const batchStep = r.steps.find((s) => s.lever === "batch");
    expect(r.optimisedCost).toBeCloseTo((batchStep?.after ?? 0) * 0.8);
  });

  it("invents no savings for an already-efficient setup", () => {
    const r = analyseLine(line({ modelId: "mistral-ministral-3-3b" }));
    for (const lever of ["downgrade", "routing", "caching", "batch"] as const) {
      expect(saving(r, lever)).toBeCloseTo(0);
    }
    expect(saving(r, "committed")).toBeCloseTo(r.currentCost * 0.2);
  });

  it("sums several workload lines into annual savings", () => {
    const res = analyseWorkload([
      line({ id: "a", modelId: "openai-gpt-6.3-astra" }),
      line({ id: "b", modelId: "anthropic-opus-5.5" }),
    ]);
    expect(res.annualSaving).toBeCloseTo(res.monthlySaving * 12);
    expect(res.currentMonthly).toBeGreaterThan(res.optimisedMonthly);
  });
});