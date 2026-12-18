# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 3-4
**Shipped today:** Next.js + TypeScript + Tailwind project, Vitest installed, repo on GitHub, engine type definitions (src/lib/engine/types.ts). Researched official prices for OpenAI and Anthropic (flagship, mid, smallest models, cache and batch rates).
**Learned:** Providers now charge extra to write to the prompt cache, so caching savings must include the write cost. Some price pages disagree with each other, so every price needs a dated official source.
**Stuck on:** Windows Application Control blocked the Next.js SWC binary on my laptop, so local dev would not start. Tried a wasm fallback, then moved development to GitHub Codespaces, which worked.
**Tomorrow:** Finish prices for Google, Mistral, DeepSeek and an open-weight model, write models.ts and the cost engine with tests, send the customer interview requests.

## Day 2 — 2026-12-17
**Hours worked:** 1-2
**Shipped today:** Price list for 5 providers (models.ts), cost engine with a fixed lever order (downgrade, routing, caching, batch, committed capacity), 8 passing tests including one that proves levers are not double-counted.
**Learned:** Savings only add up if each lever starts from the previous lever's cost. Caching and batch discounts do not stack, so batchable traffic takes whichever is cheaper. Providers now charge extra to write to the prompt cache.
**Stuck on:** types.ts ended up in src/app/lib instead of src/lib, so imports failed until I moved it.
**Tomorrow:** CI, plain-English intake with schema validation, workload form.

## Day 3 — 2026-12-18
**Hours worked:** 1-2
**Shipped today:** GitHub Actions CI (lint, typecheck, tests), zod validation for AI intake output with 5 tests, the Gemini intake endpoint with a 15s timeout, per-IP rate limit, daily call cap and manual-form fallback, and the workload form with reload persistence and "AI guess" markers on inferred fields. 17 tests passing.
**Learned:** CI failed on a clean machine because Next.js 16 generates route types at dev time, so the typecheck script now runs next typegen first. The AI mapped "GPT-4-class" to a mid-tier model and guessed the nightly job's model, which is why inferred fields are flagged for review.
**Stuck on:** The Next.js hydration warning was caused by a browser extension adding attributes, not by my code. Windows blocked the Next.js SWC binary on my laptop, so I moved development to Codespaces.
**Tomorrow:** Results page (per-line breakdown, top-3 comparison, lever chart), Supabase storage, shareable URL and OG image.