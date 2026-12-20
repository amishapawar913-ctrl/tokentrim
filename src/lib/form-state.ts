import { MODELS } from "./engine/models";
import type { QualityNeed, TaskType, WorkloadLine } from "./engine/types";

export interface FormLine extends WorkloadLine {
  label?: string;
  inferred: string[];
}

export interface FormState {
  description: string;
  lines: FormLine[];
}

export const STORAGE_KEY = "tokentrim:form:v1";
export const MAX_LINES = 10;

export function newLine(n: number | string): FormLine {
  return {
    id: `line-${n}`,
    modelId: "openai-gpt-6.2-sol",
    requestsPerMonth: 10000,
    avgInputTokens: 1000,
    avgOutputTokens: 300,
    task: "chat",
    quality: "good-enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
    inferred: [],
  };
}

export function defaultState(): FormState {
  return { description: "", lines: [newLine(1)] };
}

const TASKS: TaskType[] = [
  "chat", "classification", "summarisation", "code", "rag", "agentic",
];
const QUALITIES: QualityNeed[] = ["frontier", "good-enough", "cheapest"];

const isShare = (v: unknown): v is number =>
  typeof v === "number" && v >= 0 && v <= 1;
const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0;

function isLine(v: unknown): v is FormLine {
  if (typeof v !== "object" || v === null) return false;
  const l = v as Record<string, unknown>;
  return (
    typeof l.id === "string" &&
    typeof l.modelId === "string" &&
    MODELS.some((m) => m.id === l.modelId) &&
    isCount(l.requestsPerMonth) &&
    isCount(l.avgInputTokens) &&
    isCount(l.avgOutputTokens) &&
    TASKS.includes(l.task as TaskType) &&
    QUALITIES.includes(l.quality as QualityNeed) &&
    isShare(l.cachedPrefixShare) &&
    isShare(l.batchableShare) &&
    Array.isArray(l.inferred)
  );
}

// Anything stored that looks wrong falls back to a clean default form.
export function parseStored(raw: string | null): FormState {
  if (!raw) return defaultState();
  try {
    const data = JSON.parse(raw) as { description?: unknown; lines?: unknown };
    if (
      !Array.isArray(data.lines) ||
      data.lines.length === 0 ||
      data.lines.length > MAX_LINES ||
      !data.lines.every(isLine)
    ) {
      return defaultState();
    }
    return {
      description: typeof data.description === "string" ? data.description : "",
      lines: data.lines,
    };
  } catch {
    return defaultState();
  }
}
// Validates lines from a request or the database, and keeps only known fields.
export function validateLines(v: unknown): FormLine[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_LINES || !v.every(isLine)) {
    return null;
  }
  return v.map((l) => ({
    id: l.id.slice(0, 40),
    label: typeof l.label === "string" ? l.label.slice(0, 80) : undefined,
    modelId: l.modelId,
    requestsPerMonth: l.requestsPerMonth,
    avgInputTokens: l.avgInputTokens,
    avgOutputTokens: l.avgOutputTokens,
    task: l.task,
    quality: l.quality,
    cachedPrefixShare: l.cachedPrefixShare,
    batchableShare: l.batchableShare,
    inferred: l.inferred.filter((f): f is string => typeof f === "string").slice(0, 8),
  }));
}