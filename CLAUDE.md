# Agent guide

A personal, self-hosted newspaper site built from RSS feeds. **Design stage: nothing is built yet.**
Read `docs/DECISIONS.md` before doing anything, and `docs/SOURCES.md` before adding or dropping a source.

## How to work here

1. **Don't build the site until the owner has approved a written build plan.** Mockups and docs are fine.
2. Questions go in the question card, one at a time. Send what it takes to answer one before asking it.
3. Plain, stoic tone. No praise and no hype.
4. When something is decided, changed or dropped, update `docs/DECISIONS.md` in the same commit. A new decision
   replaces the old one there. Git keeps the history.
5. Mockups: change `mockups/src/`, run `npm test`, look at the pages, then update the canvas
   (`mockups/README.md`).

## Rules

- **This repo is public.** No addresses, paths or ports of the owner's server, no email address, no tokens, and
  nothing from his private repos.
- Claude runs on the owner's subscription (`claude -p` with `CLAUDE_CODE_OAUTH_TOKEN`). Never add or use
  `ANTHROPIC_API_KEY`. The AI stays swappable: scoring and writing are separate settings.
- No AI-generated images. Photos come from the sources.
- Every summary names its sources.
- Don't work around a site that blocks automated readers. Test it from the owner's server with a normal feed
  reader. If it still says no, leave it out.
- Team logos are files the owner adds himself. The code never draws one: without a file it shows the team's
  scoreboard letters.
- Adding a feed never makes an issue longer. Stories compete for a fixed number of slots.
