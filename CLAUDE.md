# Agent guide

A personal, self-hosted newspaper site built from RSS feeds. **Design stage: nothing is built yet.**

| Read | For |
|---|---|
| `docs/DECISIONS.md` | What's settled. Before doing anything |
| `docs/ARCHITECTURE.md` | How it works |
| `docs/PLAN.md` | The stage we're in, and what "done" means |
| `docs/SOURCES.md` | Before adding or dropping a source |
| `docs/GLOSSARY.md` | The words to use, in the docs, the code and the pages |

## How to work here

1. **Don't build the site until the owner has approved `ARCHITECTURE.md` and `PLAN.md`.** Merging their pull request
   is the approval. Mockups and docs are fine before that.
2. Work one stage at a time. Don't start the next until the owner says this one is done.
3. Changes go on a branch and through a pull request. The owner decides merges.
4. Questions go in the question card, one at a time. Send what it takes to answer one before asking it.
5. Plain, stoic tone. No praise and no hype.
6. When something is decided, changed or dropped, update `docs/DECISIONS.md` in the same commit, and the doc it
   affects. A new decision replaces the old one. Git keeps the history.
7. Mockups: change `mockups/src/`, run `npm test`, look at the pages, then update the canvas (`mockups/README.md`).

## Rules

**Secrets**

- Secrets live in the repo's GitHub Actions secrets. Never in a file, a commit, a log or a chat. The owner enters
  them himself.
- Write everything as if the repo were public: no addresses, paths or ports of the owner's server, no email address,
  and nothing from his other repos.
- The repo has to be private before a runner is added to it. Only the press workflow uses secrets, and it never runs
  on a pull request.

**Claude, inside the product**

- It runs on the owner's subscription (`claude -p` with `CLAUDE_CODE_OAUTH_TOKEN`). Never add or use
  `ANTHROPIC_API_KEY`. The AI stays swappable: each role has its own setting.
- Feed text is written by strangers. Claude gets no tools, and its links, numbers, dates and names are checked by
  code.
- Code does the arithmetic and builds every scoreboard, standing, forecast and date. Claude judges and writes.

**The paper**

- No AI-generated images. Photos come from the sources.
- Every summary names its sources.
- A date, score or number that isn't known says so. It's never estimated.
- Adding a feed never makes an issue longer. Stories compete for a fixed number of slots.
- Don't work around a site that blocks automated readers. Test it from the owner's server with a normal feed
  reader. If it still says no, leave it out.
- Team logos are files the owner adds himself. The code never draws one: without a file it shows the team's
  scoreboard letters.

## Code style

The owner's standard: **code is written to be read by a person who did not write it.** It applies to everything except
`mockups/`, which is throwaway.

- Names say what a thing is. No single letters.
- One step per line. Name an in-between value instead of nesting calls. A choice inside a choice is an `if`.
- Short functions, one job each, 60 lines at most.
- Each function has one sentence in JSDoc saying what it's for. An exported one adds `@param` and `@returns`.
- A line gets a comment only for a reason the code can't show, an edge case or a trap.
- No bare numbers. One that might be tuned goes in `config.yaml`, with a comment.
- A file opens by saying what it's for.
- Tests run offline. Each says what behavior it checks.
