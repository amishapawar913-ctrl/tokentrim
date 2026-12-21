# Pricing sources

All prices are US dollars per 1M tokens, taken from each provider's official page.
Checked 2026-12-16, except Groq (2026-12-19). In the code, `null` means the page
did not list that price, so the engine claims no saving from it.

## OpenAI
Source: https://developers.openai.com/api/docs/pricing (checked 2026-12-16)
- GPT-6.3 Astra: input $8, output $40, cache read $0.40, batch $4 / $20
- GPT-6.2 Sol: input $2, output $10, cache read $0.10, batch $1 / $5
- GPT-6 Luna: input $0.10, output $0.50, cache read $0.01, batch $0.05 / $0.25
- OpenAI also charges to write to the cache. The engine treats a missing write
  price as the normal input price, which is the cautious choice.

## Anthropic
Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-16)
- Claude Opus 5.5: input $4, output $20, cache read $0.20, batch 50% off
- Claude Sonnet 5.5: input $2, output $10, cache read $0.10, 5-minute cache write $2.50, batch 50% off
- Claude Haiku 5.5: input $0.10, output $0.50, cache read $0.01, 5-minute cache write $0.125, batch 50% off
- Conflicts noted: the Sonnet 5.5 model overview page still showed an older
  cache read price ($0.20); I used the main pricing page ($0.10). A third-party
  PDF listed $5 / $25 for an Opus model that looks like an older version; I used the docs.
- The engine uses the cache write price only where it is listed (Sonnet and Haiku).

## Google (Gemini)
Source: https://ai.google.dev/gemini-api/docs/pricing (checked 2026-12-16)
- Gemini 4 Carbon: input $4, output $20, cache read $0.20, batch $2 / $10
- Gemini 4 Neon: input $3, output $15, cache read $0.15, batch $1.50 / $7.50
- Gemini 3.5 Flash-Lite: input $0.30, output $2.50, cache read $0.03, batch $0.15 / $1.25
- Not modelled: Flash-Lite charges an hourly cache storage fee, and cache writes
  on Gemini 4 models are listed at 1.25x input from 12 Jan 2027. Gemini caching
  savings may therefore be slightly overstated.

## Mistral
Source: https://docs.mistral.ai/inference/pricing (checked 2026-12-16)
- Mistral Large 4: input $0.70, output $2.10, cached input $0.07
- Mistral Small 4: input $0.15, output $0.60 (no cache price listed)
- Ministral 3 3B: input $0.10, output $0.10 (no cache price listed)
- Conflict noted: a third-party site listed Large 4 at $1.36 / $4.18. The
  official page shows $0.70 / $2.10, so I used the official page.
- No batch price was confirmed on the page, so batch is unavailable (`null`).

## DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing (checked 2026-12-16)
- DeepSeek V4 Pro (peak): input $1.32, output $3.96, cache hit $0.044
- DeepSeek V4.1 Flash (peak): input $0.30, output $1.20, cache hit $0.006
- Off-peak rates are half of peak. The engine uses peak prices as the safe default.
- No batch pricing is listed, so batch is unavailable (`null`).

## Open-weight models hosted on Groq
Source: https://console.groq.com/docs/models (checked 2026-12-19)
- GPT-OSS 120B: input $0.33, output $0.71
- GPT-OSS 20B: input $0.17, output $0.36
- Groq's page lists its Llama models as "Contact Sales" with no public price, so
  Llama is not in the engine. GPT-OSS is an open-weight model family hosted by Groq.
- No cache or batch prices are listed, so both are unavailable (`null`).

## Meterline committed capacity
Assumption from the assignment brief: a flat 20% off list price, applied last.

## LLM used for intake
Gemini 3.5 Flash-Lite (see Google above), used only to read the user's description.
It is not part of any cost calculation.