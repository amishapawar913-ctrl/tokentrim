# TokenTrim

TokenTrim is a free web app that shows how much a team could save on its LLM API bill. It is for engineers and founders who picked one model at launch and never revisited it. Describe your usage in plain English or fill in a short form, and get a cost breakdown, cheaper model options, pricing levers you are missing, and a shareable report.

**Live app:** https://tokentrim-gray-nine.vercel.app
**Demo video:** https://www.loom.com/share/659b43683e4b48cdb24f31bcc2c4ce79

## Screenshots
![Empty form](docs/form.png)
![AI fills the form; guessed fields are marked](docs/ai_guess.png)
![Results with the lever chart](docs/result.png)
![Public share page](docs/share_result.png)
![Open Graph preview image](docs/open_graph_image.png)
![Lighthouse report](docs/lighthouse.png)

## Quick start
```
git clone https://github.com/amishapawar913-ctrl/tokentrim.git
cd tokentrim
npm install
cp .env.example .env.local   # or create .env.local with the variables below
npm run dev
```
Open http://localhost:3000. Run the tests with `npm test`, lint with `npm run lint`, and type-check with `npm run typecheck`.

## Environment variables
| Name | Purpose |
|---|---|
| GEMINI_API_KEY | Google AI Studio key, used only on the server for plain-English intake |
| GEMINI_MODEL | Model id, for example gemini-3.5-flash-lite |
| SUPABASE_URL | Project URL (just the address, no path) |
| SUPABASE_SERVICE_ROLE_KEY | Supabase secret key, server only |

Create the Supabase tables with the SQL in `supabase/schema.sql` [FILL: or copy the SQL from your notes into that file].

## Deploy
Push to GitHub, import the repo in Vercel, add the four variables, and deploy.

## Lighthouse (mobile, deployed URL)
Performance 100 · Accessibility 96 · Best Practices 100 · SEO 100

## Decisions
1. **AI only for intake, never for the maths.** The cost engine is plain TypeScript with tests, so the numbers are reproducible and explainable.
2. **Levers are applied in a fixed order and cache and batch do not stack.** This avoids double-counting and keeps savings conservative.
3. **Missing prices are `null`, not guesses.** If a provider's page lists no cache or batch price, the engine claims no saving from it.
4. **GPT-OSS on Groq instead of Llama.** Groq's official page lists no public Llama price, so I used the open-weight GPT-OSS models it does price.
5. **Reports store only inputs.** Savings are recomputed from the saved inputs, so they stay consistent with current prices, and emails live in a separate table that the public page never reads.

## Known limitations
- Per-IP rate limits are in memory (best-effort); the daily AI cap is the hard limit and lives in the database.
- [FILL: Email delivery of the report link is not implemented; the link is shown on screen.]
- Quality tiers are partly judgement, documented in MODEL_TIERS.md.