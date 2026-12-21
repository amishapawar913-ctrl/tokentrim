# Customer conversations

Conversations 1 and 2 are with two people at the same early-stage startup, held over chat. [conversation 3: I could not arrange a third conversation in time.]

## Conversation 1: Founder at an early-stage startup (name withheld)
**Spend:** about Rs 20,000 to 25,000 a month (roughly $250 to $300) on the Claude API. **Models:** Haiku and Sonnet.

He said "we spend token in very controled way", so he reported no bill surprises. The team already "use cheaper model for most of the task and use sonnet for reasoning and research" and is "trying prompt caching". When I asked what would make him switch to a cheaper model, price was not his first answer. He said: "if we have a cheaper model with proper security and data is not used used for model training and with all security certificates we are open to use it".

**Most surprising:** I expected a team at this spend to be missing the cheap levers. He already routes by task and is trying caching. His real barrier is trust in security and data handling, not price.

**What it changed:** I made the data question clear in the landing page FAQ ("Is my data stored?"), and the results page now shows a plain "already efficient" message instead of inventing savings for setups like his.

## Conversation 2: Founder at an early-stage startup (name withheld)
**Spend:** about $30 a month on the Claude API for his own project. **Models:** Claude Opus 5.5 and Sonnet 5.5, used for research and coding.

When I asked whether the bill had ever surprised him, he said "yes it did, we buy 20$ api creds and its gone in hour". To limit costs the team "applied rate limits per user and multimodal systems for perticular tasks". I asked if he would use a tool that shows cheaper models and the savings. He said "yes, trial", which he explained means he would use it if there is a free trial.

**Most surprising:** A $20 credit top-up vanished in about an hour, and the response was limits on users rather than a cheaper model.

**What it changed:** It confirmed that the tool should be free to try with no login, with email asked only after the results. [FILL: add "I also added a cost per 1,000 requests line to each result" only if you pasted the new Results.tsx.]