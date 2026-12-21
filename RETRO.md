# Retro

## 1. The hardest bug I hit

The hardest bug was not in my code. On day 1, `npm run dev` would not start on my Windows laptop. The error said "Failed to load SWC binary for win32/x64" and "An Application Control policy has blocked this file."

First I suspected my Node version and my config file. I renamed `next.config.ts` to `next.config.mjs`, but I left TypeScript code inside it, so I got a new syntax error. After I fixed that, the same SWC error came back. Then I installed a wasm fallback package, and the page still would not open.

Slowly I understood that Windows security was blocking a native compiler file. I could not change that policy on my laptop, so I moved development to GitHub Codespaces, which runs on GitHub's computers. There was one more surprise: `localhost:3000` in my laptop browser could not reach the app, because the app was running in the cloud. I had to open it from the Ports tab.

My workaround also caused a second bug. When I replaced the config file, Tailwind stopped working and the page looked unstyled. I found my original config in git history with `git show` and restored it.

A later bug was saving reports. The server returned a 500 error. I added `console.error` lines to the route and read the Vercel logs. First the message was "Invalid path specified in request URL", because my Supabase URL had extra text on the end. After I fixed that, it said "permission denied for table reports", and I fixed it by granting the service role access in SQL. Reading the real error message, instead of guessing, solved both.

## 2. A decision I reversed

The brief suggested Llama on Groq as the open-weight model, and I planned to use it. When I opened Groq's official models page myself, both Llama models said "Contact Sales" with no public price. Other websites showed prices for Llama on Groq, but they disagreed with each other, and one said Llama 3.3 70B was retired.

The brief says every price must come from an official page, so I could not use a price I could not source. I changed the plan and used GPT-OSS 120B and GPT-OSS 20B, which Groq lists with real prices ($0.33 input and $0.71 output, and $0.17 input and $0.36 output, per million tokens). They are open-weight models hosted by a third-party provider, so they still meet the requirement. I wrote the reason in PRICING_SOURCES.md.

I made two smaller reversals as well. I planned to build on my laptop, then moved to Codespaces after the Windows block. That cost me most of day 1, but it made the rest of the week much smoother.

I also changed my finish date. I wanted to submit on 19 December, but after losing time to setup problems and database errors, I decided to submit on 21 December and spend the extra time on the share link, the database and the documents.

## 3. How my intake prompt evolved

My intake prompt did not go through many rewrites, so I will describe what really happened. The first version asked the model to return JSON in a fixed shape, to use only model ids from my price list, to list guessed fields in an `inferred` list, and to treat the user's text as data, not instructions.

The input that caused trouble was the example from the brief: "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." The numbers were read correctly every time: 40,000 and 200,000 requests, a long system prompt, and a job that can wait. But the model guesses were not stable. The support bot was mapped to GPT-6.2 Sol on two runs and GPT-6.3 Astra on a third. The nightly job was mapped to GPT-6 Luna once and GPT-6.2 Sol on other runs. It also set quality to "good enough" even though "GPT-4-class" suggests strong quality, and that changes the savings a lot.

I first tried `temperature: 0` for repeatability, then removed it when I found that Google's documentation says this model ignores custom temperature. I did not fully solve the inconsistency. Instead I made the guesses visible: the `inferred` list, the amber "AI guess" tags, and a review step before anything is calculated. If the reply is invalid, times out, or the daily cap is reached, the app falls back to the manual form. I also wrote tests for JSON in code fences, text that is not JSON, unknown model ids and out-of-range values. With more time I would add examples to the prompt showing how to map vague names like "GPT-4-class".

## 4. How I used AI coding tools

I used Claude, in a chat, for most of this project. I used it to read the brief and make a plan, to write and explain code, to find prices on official pages, to read my error messages and screenshots, and to draft the documents. It also helped me draft this retro from our chat history, and I read and corrected every answer before submitting. I ran, tested and committed everything myself.

What I did not trust it with: my customer conversations (I messaged real people myself and kept their words exactly), my real hours in the build log, and my secret keys (I never pasted them into the chat; they live in environment variables). I also did not trust the quality tiers. Claude told me they were its own judgement and not backed by benchmarks, so I documented them that way in MODEL_TIERS.md. I opened Groq's page myself because Claude could not find a reliable public Llama price. I did not independently check every other price, and I want to say that clearly.

One time it was wrong and I caught it: Claude set up my GitHub Actions workflow, and my tests passed locally. But CI failed on the type-check step with "Cannot find name LayoutProps". Next.js 16 creates those route types when the dev server has run, and GitHub's clean machine had never run it. I opened the failed run, read the error and told Claude. We changed the script to `next typegen && tsc --noEmit`, and CI turned green. The lint check also caught a plain `<a>` link that should have been a Next.js `Link`.

The tool saved me a lot of time, but I still had to run, break and debug everything myself, and that is how I learned how the pieces fit together.

## 5. Self-rating

- **Discipline: 7/10.** I committed on every day and kept a daily log, but I lost most of day 1 to a setup problem and left the documents and the customer conversations until the last two days.
- **Code quality: 7/10.** The cost engine is typed and has 22 tests, including one that proves levers are not double-counted, but the form file is long and some assumptions, such as the routing split, are hardcoded.
- **Design sense: 6/10.** The pages are clean and easy to read, with a lever chart and clear tags for AI guesses, but the design is simple and I did not have time to polish it.
- **Problem-solving: 8/10.** I worked through a security-policy block, a CI failure and two database errors by reading logs and testing one cause at a time.
- **Product thinking: 7/10.** I built around a real user need, flagged what is guessed and refused to invent savings, but I only managed two customer conversations, both at the same startup, and my quality tiers are not backed by benchmarks.