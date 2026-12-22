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

## Day 4 — 2026-12-19
**Hours worked:**2-3
**Shipped today:** Added open-weight models hosted on Groq (GPT-OSS 120B and 20B) using prices from Groq's official docs page. Built the results page: headline numbers, lever chart, per-line breakdown with a one-sentence reason, and a top-three model comparison, plus helper functions with 3 more tests (20 total). Deployed to Vercel and fixed the page title.
**Learned:** Vercel only gives environment variables to new deployments, so the AI helper kept saying "not configured" until I re-entered the key, added the missing model variable and redeployed. The AI intake is not deterministic: the same example sentence gave a different model guess for the nightly job on two runs, which is why guessed fields are flagged for review. Groq publishes no public price for its Llama models, so I used GPT-OSS instead and documented why.
**Stuck on:** The live AI helper returned 503 until the environment variables were fixed. The savings look very large (about 98% on the example), because my quality tiers are first-pass judgements that are not yet backed by benchmark sources. I need to source or soften them.
**Tomorrow:** Supabase storage, shareable report link with OG image, email capture, database-backed rate limits, Lighthouse, tier sources.

## Day 5 — 2026-12-20
**Hours worked:** 1-2
**Shipped today:** Set up Supabase with tables for reports, leads and daily AI usage (row-level security on, no public policies). Built saving a report under a short random id and a public share page at /r/[id] that recomputes savings from the saved inputs and never shows email or company. Added a generated Open Graph image showing the savings figure, Twitter card tags, and an email capture form with optional company, role and spend band. Added a "tell me when prices drop" signup for setups with under $50 of savings. 22 tests passing.
**Learned:** Keeping emails in a separate table means the public page cannot leak them. Next.js 16 with Cache Components needs request-time data wrapped in Suspense. Storing only the inputs means the savings always reflect current prices.
**Stuck on:** The live AI helper kept saying "not configured" until I re-entered the Vercel variables and redeployed. Lint rejected a plain link tag (it needed next/link). I overwrote my intake route by pasting the wrong code and had to restore it.
**Tomorrow:** Fix saving on the live site, move the AI daily cap into the database, write the documents, run Lighthouse, record the demo, submit.

## Day 6 — 2026-12-21
**Hours worked:** 4-6
**Shipped today:** Fixed saving reports on the live site: first an invalid Supabase URL (it had extra path text), then "permission denied for table reports" until I granted the service role access in SQL. Moved the daily AI cap into the database (300 calls a day, fails closed if the database is unreachable). Added a cost-per-1,000-requests line to each result. Wrote the architecture, tests, prompts, model tiers, pricing sources, GTM, unit economics, metrics, landing copy and retro files, plus the customer conversation notes. Ran Lighthouse on the deployed site (100 performance, 96 accessibility, 100 best practices, 100 SEO) and took screenshots.
**Learned:** Adding error logging to the route and reading the Vercel logs solved both database problems quickly. A new Supabase table needs explicit permissions for the service role.
**Stuck on:** I only managed two customer conversations, both at the same startup, and my quality tiers are not backed by benchmarks, so I documented both limits honestly. A network outage on the evening of 21 December stopped me from submitting the form before the deadline. I recorded the demo video and finished the README on 22 December and submitted as soon as my connection was stable.
**Tomorrow:** Submitted. Remaining ideas: the Resend email, price-change alerts, usage CSV import, and per-task benchmarks for the model tiers.