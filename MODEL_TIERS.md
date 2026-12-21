# Model tiers

Reviewed 2026-12-21. These tiers are the values in `src/lib/engine/models.ts`.

## How tiers are used
- **Tier 1** is a provider's frontier model. **Tier 2** is a strong mid-range model. **Tier 3** is a small, efficient model.
- "Must stay frontier" allows only tier 1. "Good enough is fine" allows tier 1 and 2. "Cheapest that works" allows tier 1, 2 and 3.
- The engine recommends the cheapest eligible model at list price for the task.
- Routing is only offered when the recommended model is tier 1: an assumed share of easy requests (chat 40%, classification 50%, summarisation 40%, code 20%, RAG 30%, agentic 10%) goes to the cheapest model that is tier 2 or better.
- Every model has the same tier for every task type, with one exception: for **classification and extraction**, small models (normally tier 3) are treated as tier 2, because short, well-defined jobs are where small models are most often adequate.

## Placements
| Model | Tier (all tasks) | Tier (classification) | Evidence |
|---|---|---|---|
| GPT-6.3 Astra | 1 | 1 | Highest-priced model in OpenAI's published lineup. https://developers.openai.com/api/docs/pricing |
| GPT-6.2 Sol | 2 | 2 | Mid-priced model in the same lineup, one fifth of Astra's price. https://developers.openai.com/api/docs/pricing |
| GPT-6 Luna | 3 | 2 | Cheapest model in the same lineup. https://developers.openai.com/api/docs/pricing |
| Claude Opus 5.5 | 1 | 1 | Anthropic's top model name and price tier. https://platform.claude.com/docs/en/about-claude/pricing |
| Claude Sonnet 5.5 | 2 | 2 | Anthropic's middle model. https://platform.claude.com/docs/en/about-claude/pricing |
| Claude Haiku 5.5 | 3 | 2 | Anthropic's smallest, cheapest model. https://platform.claude.com/docs/en/about-claude/pricing |
| Gemini 4 Carbon | 1 | 1 | Highest-priced Gemini 4 model. https://ai.google.dev/gemini-api/docs/pricing |
| Gemini 4 Neon | 2 | 2 | Mid-priced Gemini 4 model. https://ai.google.dev/gemini-api/docs/pricing |
| Gemini 3.5 Flash-Lite | 3 | 2 | Google's small, low-cost "Lite" model, with its own model page. https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite |
| Mistral Large 4 | 2 | 2 | Mistral's largest listed model, but priced like a mid-range model. https://docs.mistral.ai/inference/pricing |
| Mistral Small 4 | 3 | 2 | Mistral's small model. https://docs.mistral.ai/inference/pricing |
| Ministral 3 3B | 3 | 3 | Mistral's smallest model (3B parameters). https://docs.mistral.ai/inference/pricing |
| DeepSeek V4 Pro | 2 | 2 | The larger of DeepSeek's two listed models. https://api-docs.deepseek.com/quick_start/pricing |
| DeepSeek V4.1 Flash | 3 | 2 | The smaller, cheaper of the two. https://api-docs.deepseek.com/quick_start/pricing |
| GPT-OSS 120B (Groq) | 2 | 2 | Larger open-weight model on Groq's production list. https://console.groq.com/docs/models |
| GPT-OSS 20B (Groq) | 3 | 2 | Smaller open-weight model on Groq's production list. https://console.groq.com/docs/models |

## Where I had to use judgement
- **The pages above show each provider's own lineup and price. They are not quality benchmarks.** They support where a model sits within its provider's range. They do not prove how it performs on a particular task, and I did not consult task benchmarks or leaderboards for this submission.
- **Cross-provider comparisons are my judgement.** I treated Mistral Large 4, DeepSeek V4 Pro, GPT-OSS 120B and Gemini 4 Neon as tier 2 because of their price positions, not because I measured them against each other.
- **No model from Mistral, DeepSeek or Groq is tier 1.** This is deliberately cautious. A line marked "must stay frontier" can only be recommended GPT-6.3 Astra, Claude Opus 5.5 or Gemini 4 Carbon.
- **DeepSeek has only two models,** so it has no separate flagship, mid-tier and smallest. I used its two as tier 2 and tier 3.
- **Same tier for every task, except classification.** Coding, agentic and RAG work often needs more than a small model gives, and I did not model that per task. That simplification can overstate savings for those tasks.
- **Biggest effect on the numbers:** the large savings people see usually come from moving a tier 1 model to a tier 2 model on a "good enough is fine" line. That is only safe if a tier 2 model really is adequate for that user's task. This is why each recommended change is shown next to the top-three options and why guessed fields are flagged for review.
- **How to make this stronger:** add a public benchmark per model and task type, and move any model whose benchmark result does not support its tier.