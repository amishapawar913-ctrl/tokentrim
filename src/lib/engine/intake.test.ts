import { describe, expect, it } from "vitest";
import { parseIntake } from "./intake";

const good = {
  lines: [{
    modelId: "openai-gpt-6.3-astra",
    requestsPerMonth: 40000,
    avgInputTokens: 3000,
    avgOutputTokens: 400,
    task: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0.6,
    batchableShare: 0,
    inferred: ["avgInputTokens", "cachedPrefixShare"],
  }],
};

describe("intake validation", () => {
  it("accepts valid output and assigns line ids", () => {
    const r = parseIntake(JSON.stringify(good));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].id).toBe("line-1");
  });

  it("accepts JSON wrapped in markdown code fences", () => {
    const r = parseIntake("```json\n" + JSON.stringify(good) + "\n```");
    expect(r.ok).toBe(true);
  });

  it("rejects text that is not JSON", () => {
    const r = parseIntake("Sure! Here is your workload: about 40k chats");
    expect(r.ok).toBe(false);
  });

  it("rejects a model id that is not in our price list", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "gpt-imaginary" }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects out-of-range values such as a 150% cached share", () => {
    const bad = { lines: [{ ...good.lines[0], cachedPrefixShare: 1.5 }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
  });
});