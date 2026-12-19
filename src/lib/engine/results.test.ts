import { describe, expect, it } from "vitest";
import { analyseLine, lineReason, topOptions } from "./engine";
import { getModel } from "./models";
import type { WorkloadLine } from "./types";

const base: WorkloadLine = {
  id: "t", modelId: "openai-gpt-6.3-astra",
  requestsPerMonth: 100_000, avgInputTokens: 1000, avgOutputTokens: 200,
  task: "chat", quality: "good-enough",
  cachedPrefixShare: 0, batchableShare: 0,
};

describe("results helpers", () => {
  it("returns at most three options, cheapest first", () => {
    const opts = topOptions(base);
    expect(opts.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < opts.length; i++) {
      expect(opts[i].monthlyCost).toBeGreaterThanOrEqual(opts[i - 1].monthlyCost);
    }
  });

  it("only offers models that meet the quality requirement", () => {
    const opts = topOptions({ ...base, quality: "frontier" });
    for (const o of opts) {
      expect(getModel(o.modelId).tiers.chat).toBe(1);
    }
  });

  it("says an already-efficient line has no meaningful saving", () => {
    const r = analyseLine({
      ...base, modelId: "mistral-ministral-3-3b",
      task: "classification", quality: "cheapest",
    });
    expect(lineReason(r)).toMatch(/already efficient/i);
  });
});