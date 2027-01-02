# Agent guide

A personal, self-hosted newspaper site built from RSS feeds. **Design stage: nothing is built yet.**

| Read | For |
|---|---|
| `docs/DECISIONS.md` | What's settled. Before doing anything |
| `docs/ARCHITECTURE.md` | How it works |
| `docs/SECURITY.md` | Before touching a credential, a workflow, a download or anything Claude reads |
| `docs/EDITORIAL.md` | How stories are chosen, written and checked |
| `docs/PLAN.md` | The stage we're in, and what "done" means |
| `docs/SOURCES.md` | Before adding or dropping a source |
| `docs/GLOSSARY.md` | The words to use, in the docs, the code and the pages |

## How to work here

1. **Don't build anything until the owner has approved the design docs.** Merging their pull request is the approval.
   Mockups and docs are fine before that.
2. Work one stage at a time. Don't start the next until the owner says this one is done.
3. Changes go on a branch and through a pull request. **Only the owner merges into `main`,** because merged code can use
   the production secrets.
4. Questions go in the question card, one at a time. Send what it takes to answer one before asking it.
5. Plain, stoic tone. No praise and no hype.
6. When something is decided, changed or dropped, update `docs/DECISIONS.md` in the same commit, and the doc it
   affects. A new decision replaces the old one. Git keeps the history.
7. Mockups: change `mockups/src/`, run `npm test`, look at the pages, then update the canvas (`mockups/README.md`).

## Rules

**Credentials**

- Claude and email credentials live in the `production` environment of GitHub's Actions secrets, and nowhere else.
  Passwords that only work on the home server may live there, in files only their own program can read. The full list
  is in `docs/SECURITY.md`. A new credential needs the owner's yes and a row in it.
- Never put one in a commit, a log or a chat. The owner enters them himself.
- **The only runner at home is the test runner.** It gets no secrets and can't reach the home network. `press.yml` runs
  on GitHub's machines, always.
- Pull request workflows get no secrets. Only `press.yml` uses them. Every action is pinned to an exact commit.
- **Never add a runner while the repo is public.**
- **GitHub minutes are shared with the owner's other private repos.** Tests run at home. A new workflow or job on
  GitHub's machines needs his yes and a line in the usage table.
- **Never add Dependabot updates.** A monthly Claude review covers them.
- Treat this repo and its logs as public, even once it's private. No addresses, paths or ports of the owner's server,
  no email address, and nothing from his other repos. Logs hold step names, ids, counts and error codes only.

**Claude, inside the product**

- It runs on the owner's subscription (`claude -p` with `CLAUDE_CODE_OAUTH_TOKEN`). Never add or use
  `ANTHROPIC_API_KEY`, and never add a paid fallback. The AI stays swappable: each job has its own setting.
- **Everything from a feed or a web page is hostile.** Claude gets no tools, and flags alone aren't the protection. The
  home app validates every answer, and every download goes through the one guarded function.
- Code does the arithmetic and builds every scoreboard, standing, forecast, countdown and date. Claude judges and
  writes, and every sentence it writes carries its evidence.

**The paper**

- No AI-generated images. Photos come from the sources.
- Every summary names its sources, on the page.
- A date, score or number that isn't known says so. It's never estimated.
- Adding a feed never makes an issue longer. Stories compete for a fixed number of slots, and the whole issue has a
  reading-time limit.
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
