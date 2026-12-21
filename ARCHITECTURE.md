# Architecture

## System diagram
````mermaid
flowchart LR
  U[Visitor browser] -->|plain English text| I[/api/intake/]
  I -->|prompt + schema| G[Gemini 3.5 Flash-Lite]
  G -->|JSON| V[zod validation]
  V -->|valid lines| F[Review form with AI-guess markers]
  V -->|invalid, timeout or cap hit| M[Manual form fallback]
  F --> E[Deterministic cost engine]
  E --> R[Results page]
  R -->|save| L[/api/lead and /api/report/]
  L --> D[(Supabase Postgres)]
  D --> S[/r/id share page and OG image/]
````

## Data flow, from plain English to final report
1. The visitor types a description (max 1,500 characters). It is kept in the browser's localStorage so a reload does not lose it.
2. `/api/intake` checks the per-IP limit, the input length and a database-backed daily cap, then calls Gemini with a system prompt that lists only the model ids in our price list.
3. The reply is parsed and validated with zod (known model ids, ranges, task and quality enums). Anything invalid, a timeout, a provider error or a reached cap returns `fallback: true` and the visitor continues with the manual form.
4. The visitor reviews the lines. Fields the AI guessed are outlined and tagged "AI guess" until the visitor edits them.
5. The cost engine (plain TypeScript, no AI) computes costs and savings in the browser.
6. Saving a report writes only the inputs to the `reports` table under a random 11-character id. Email, company, role and spend band go to a separate `leads` table.
7. The public page `/r/[id]` loads the saved inputs, re-runs the engine, and renders the same results. Because savings are recomputed, they always match current prices. An Open Graph image is generated for each report and shows the savings figure.

## Why this stack
- **Next.js and TypeScript:** server routes keep API keys private, built-in Open Graph image generation, one deploy target, and typed code shared between the form, the engine and the tests.
- **Supabase (Postgres):** a real database with row-level security. Tables have no public policies, so only our server key can read or write.
- **Vercel:** zero-config deploys from GitHub, and environment variables kept out of the repo.
- **Vitest and GitHub Actions:** fast tests and a CI gate on every push.

## Cost engine
Levers are applied in a fixed order, each starting from the previous lever's cost, so no saving is counted twice:
1. Cheaper model that still meets the quality requirement for the task.
2. Routing: only when the chosen model is frontier tier, send an assumed share of easy requests to a cheaper mid-tier model (chat 40%, classification 50%, summarisation 40%, code 20%, RAG 30%, agentic 10%).
3. Prompt caching on the repeated prefix, assuming a 90% cache hit rate.
4. Batch pricing on the share of traffic that can wait 24 hours. Cache and batch do not stack: batchable requests take whichever is cheaper.
5. Meterline committed capacity: a flat 20% off, applied last.
A missing cache or batch price is `null` and produces no saving.

## How LLM cost and latency are bounded
- One small model (Gemini 3.5 Flash-Lite), used only for intake.
- 1,500-character input limit and 1,500 output tokens maximum.
- 15-second timeout, then fall back to the manual form.
- 5 AI requests per minute per IP.
- A hard daily cap of 300 AI calls, counted in Supabase by one atomic function shared by every server copy. If the database is unreachable the cap fails closed and the AI helper switches off. 300 calls cost well under $5 a day. A budget alert is also set on the Google project.
- When the cap is hit, visitors see a clear message and the manual form still works.

## Known limitations
- Per-IP limits for `/api/intake`, `/api/report` and `/api/lead` are held in memory per server copy, so they are best-effort. The daily AI cap is the hard guarantee.
- [FILL: Email delivery of the report link is not implemented. The link is shown on screen after saving. Remove this line if you added Resend.]
- Quality tiers are partly judgement (see MODEL_TIERS.md).

## What I would change at 10,000 reports a day
- Move rate limiting to Redis (or a managed limiter) so it is shared and exact.
- Add database indexes and connection pooling, and archive old reports.
- Cache the Open Graph images and report pages at the edge.
- Send emails through a queue with retries.
- Add bot protection (Turnstile) on the lead form and the AI endpoint.
- Store an event log for funnel metrics and run price-change re-computation as a scheduled job.