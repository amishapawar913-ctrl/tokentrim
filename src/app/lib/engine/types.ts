export type Provider =
  | "openai" | "anthropic" | "google"
  | "mistral" | "deepseek" | "open-weight";

export type TaskType =
  | "chat" | "classification" | "summarisation"
  | "code" | "rag" | "agentic";

export type QualityNeed = "frontier" | "good-enough" | "cheapest";

// 1 = frontier, 2 = strong mid-range, 3 = small and efficient
export type QualityTier = 1 | 2 | 3;

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  inputPerM: number;            // USD per 1M input tokens
  outputPerM: number;           // USD per 1M output tokens
  cacheReadPerM: number | null; // null = provider has no caching
  cacheWritePerM: number | null;
  batchDiscount: number | null; // 0.5 means 50% off
  tiers: Record<TaskType, QualityTier>;
  sourceUrl: string;
  checkedOn: string;            // YYYY-MM-DD
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  task: TaskType;
  quality: QualityNeed;
  cachedPrefixShare: number;    // 0 to 1: repeated part of the input
  batchableShare: number;       // 0 to 1: requests that can wait 24h
}