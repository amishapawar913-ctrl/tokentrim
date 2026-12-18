import { z } from "zod";
import { MODELS } from "./models";
import type { WorkloadLine } from "./types";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

const FIELDS = [
  "modelId", "requestsPerMonth", "avgInputTokens", "avgOutputTokens",
  "task", "quality", "cachedPrefixShare", "batchableShare",
] as const;

const lineSchema = z.object({
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(1).max(10_000_000_000),
  avgInputTokens: z.number().min(1).max(2_000_000),
  avgOutputTokens: z.number().min(1).max(500_000),
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good-enough", "cheapest"]),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  label: z.string().max(80).optional(),
  // Fields the AI guessed rather than read from the user's text.
  inferred: z.array(z.enum(FIELDS)),
});

export const intakeSchema = z.object({
  lines: z.array(lineSchema).min(1).max(10),
});

export interface IntakeLine extends WorkloadLine {
  label?: string;
  inferred: string[];
}

export type IntakeResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; error: string };

// Models sometimes wrap JSON in ```json fences. Remove them before parsing.
function stripFences(raw: string): string {
  return raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
}

export function parseIntake(raw: string): IntakeResult {
  let data: unknown;
  try {
    data = JSON.parse(stripFences(raw));
  } catch {
    return { ok: false, error: "The AI reply was not valid JSON." };
  }
  const result = intakeSchema.safeParse(data);
  if (!result.success) {
    const first = result.error.issues[0];
    const where = first?.path.map(String).join(".") || "response";
    return { ok: false, error: `Invalid AI output at ${where}: ${first?.message}` };
  }
  return {
    ok: true,
    lines: result.data.lines.map((l, i) => ({ ...l, id: `line-${i + 1}` })),
  };
}