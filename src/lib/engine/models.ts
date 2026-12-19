import type { ModelPricing, QualityTier, TaskType } from "./types";

const TASKS: TaskType[] = [
  "chat", "classification", "summarisation", "code", "rag", "agentic",
];

// Builds the tier table: one default tier, with optional per-task overrides.
function tiers(
  base: QualityTier,
  overrides: Partial<Record<TaskType, QualityTier>> = {},
): Record<TaskType, QualityTier> {
  const out = {} as Record<TaskType, QualityTier>;
  for (const t of TASKS) out[t] = overrides[t] ?? base;
  return out;
}

const CHECKED = "2026-12-16";
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://console.groq.com/docs/models";
const GROQ_CHECKED = "2026-12-19";

// null = not offered or not confirmed on the official page.
// Tiers are a first pass (see MODEL_TIERS.md); sources are added next.
export const MODELS: ModelPricing[] = [
  { id: "openai-gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(1), sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "openai-gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(2), sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "openai-gpt-6-luna", provider: "openai", name: "GPT-6 Luna",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(3, { classification: 2 }), sourceUrl: OPENAI, checkedOn: CHECKED },

  { id: "anthropic-opus-5.5", provider: "anthropic", name: "Claude Opus 5.5",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(1), sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "anthropic-sonnet-5.5", provider: "anthropic", name: "Claude Sonnet 5.5",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchDiscount: 0.5, tiers: tiers(2), sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "anthropic-haiku-5.5", provider: "anthropic", name: "Claude Haiku 5.5",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchDiscount: 0.5, tiers: tiers(3, { classification: 2 }), sourceUrl: ANTHROPIC, checkedOn: CHECKED },

  { id: "google-gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(1), sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "google-gemini-4-neon", provider: "google", name: "Gemini 4 Neon",
    inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.15, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(2), sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "google-gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite",
    inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03, cacheWritePerM: null,
    batchDiscount: 0.5, tiers: tiers(3, { classification: 2 }), sourceUrl: GOOGLE, checkedOn: CHECKED },

  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4",
    inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(2), sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4",
    inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: null, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(3, { classification: 2 }), sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: "mistral-ministral-3-3b", provider: "mistral", name: "Ministral 3 3B",
    inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: null, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(3), sourceUrl: MISTRAL, checkedOn: CHECKED },

  // DeepSeek: peak-hour rates (off-peak is half). Safe default.
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro (peak)",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(2), sourceUrl: DEEPSEEK, checkedOn: CHECKED },
  { id: "deepseek-v4.1-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash (peak)",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(3, { classification: 2 }), sourceUrl: DEEPSEEK, checkedOn: CHECKED },

      // Open-weight models hosted on Groq. Llama has no public price on Groq's page.
  // Cache and batch pricing are not listed there, so they stay null.
  { id: "groq-gpt-oss-120b", provider: "open-weight", name: "GPT-OSS 120B (Groq)",
    inputPerM: 0.33, outputPerM: 0.71, cacheReadPerM: null, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(2), sourceUrl: GROQ, checkedOn: GROQ_CHECKED },
  { id: "groq-gpt-oss-20b", provider: "open-weight", name: "GPT-OSS 20B (Groq)",
    inputPerM: 0.17, outputPerM: 0.36, cacheReadPerM: null, cacheWritePerM: null,
    batchDiscount: null, tiers: tiers(3, { classification: 2 }), sourceUrl: GROQ, checkedOn: GROQ_CHECKED },
];


export function getModel(id: string): ModelPricing {
  const model = MODELS.find((m) => m.id === id);
  if (!model) throw new Error(`Unknown model id: ${id}`);
  return model;
}