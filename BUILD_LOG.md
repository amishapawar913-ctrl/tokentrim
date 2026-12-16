# Build Log

## Day 1 — 2026-12-16
**Hours worked:** 3-4
**Shipped today:** Next.js + TypeScript + Tailwind project, Vitest installed, repo on GitHub, engine type definitions (src/lib/engine/types.ts). Researched official prices for OpenAI and Anthropic (flagship, mid, smallest models, cache and batch rates).
**Learned:** Providers now charge extra to write to the prompt cache, so caching savings must include the write cost. Some price pages disagree with each other, so every price needs a dated official source.
**Stuck on:** Windows Application Control blocked the Next.js SWC binary on my laptop, so local dev would not start. Tried a wasm fallback, then moved development to GitHub Codespaces, which worked.
**Tomorrow:** Finish prices for Google, Mistral, DeepSeek and an open-weight model, write models.ts and the cost engine with tests, send the customer interview requests.