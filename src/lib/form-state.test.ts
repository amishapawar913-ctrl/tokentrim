import { describe, expect, it } from "vitest";
import { newLine, parseStored } from "./form-state";

describe("form state persistence", () => {
  it("returns one default line when nothing is stored", () => {
    expect(parseStored(null).lines).toHaveLength(1);
  });

  it("returns defaults when the stored text is corrupted", () => {
    expect(parseStored("{not json").lines).toHaveLength(1);
  });

  it("restores a saved form after a reload", () => {
    const saved = {
      description: "support bot",
      lines: [{ ...newLine(1), requestsPerMonth: 5000 }],
    };
    const restored = parseStored(JSON.stringify(saved));
    expect(restored.description).toBe("support bot");
    expect(restored.lines[0].requestsPerMonth).toBe(5000);
  });

  it("ignores stored data that names an unknown model", () => {
    const bad = { description: "", lines: [{ ...newLine(1), modelId: "nope" }] };
    expect(parseStored(JSON.stringify(bad)).lines[0].modelId).toBe("openai-gpt-6.2-sol");
  });
});