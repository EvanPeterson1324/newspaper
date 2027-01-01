# Architecture

**Status: proposed, January 1, 2027.** Approved when the pull request that adds it is merged. Until then, nothing
in it gets built. The order of work is in [`PLAN.md`](PLAN.md), and the words used here are in
[`GLOSSARY.md`](GLOSSARY.md).

## The idea

Three things run on the owner's home server: a feed reader, the newspaper site, and a GitHub Actions runner. Early
every Sunday a GitHub Action runs on that runner. It reads the week's posts, has Claude choose and write the
stories, checks them, puts the issue on the site and sends an email.

- **Articles stay home.** They're stored on the server and only go to Claude, to be read.
- **Secrets stay in GitHub.** The Action gets them when it starts. They're never saved on the server.
- **Code decides what can be decided by code.** Claude judges and writes. Code sets the rules, fills the slots,
  checks the facts and does all the arithmetic.

```mermaid
flowchart LR
  feeds([RSS feeds]) -->|every hour| reader
  web([Scores, weather, set dates]) -->|Sunday| press
  subgraph home [Home server]
    reader[Feed reader<br>Miniflux] -->|week's posts| press[Press<br>runs on the Actions runner]
    press <--> data[(Data folder<br>database, pictures)]
    data <--> site[Site<br>pages and feedback]
  end
  subgraph github [GitHub, private repo]
    clock[Schedule] --> press
    secrets[Secrets] --> press
    press -->|finished issue| issues[issues/]
  end
  press <-->|prompts and replies| claude([Claude])
  press --> mail([Email])
  reader2([You]) --- site
```

## The parts

| Part | What it does | Secrets it sees |
|---|---|---|
| **Feed reader** (Miniflux and its database) | Checks every feed hourly, all week, and keeps the posts and article text. Some feeds hold about a day of posts, so a once-a-week check would miss most of them. | None from GitHub |
| **Press** | Builds one issue, start to finish. A plain program, `node press.js`, run by the Action. | Claude token, email login, email address, only while it runs |
| **Site** | Serves the pages. Saves likes, sources and rules. | None from GitHub |
| **Runner** | Waits for this repo's press job and runs it in a clean container. | Only what the job is given |
| **GitHub** | Holds the code, the schedule, the secrets and a copy of every finished issue. | All of them, encrypted |

The press and the site are separate, so a failed build can't take the site down. Last week's issue stays up until
the new one is complete.

## A Sunday morning

Each step saves its result. A rerun continues from the last finished step, so a failure at step 6 doesn't pay for
steps 1 to 5 again.

| | Step | Done by | What happens |
|---|---|---|---|
| 1 | **Gather** | Code | Reads the week's posts from the feed reader. Fetches scores, standings, the forecast, set dates and the pages that have no feed. |
| 2 | **Prune** | Code, then Claude | Code drops what's certain. Claude judges the rest against each section's rules. |
| 3 | **Illustrate** | Code | Finds a picture for each story that's left, and saves a copy on the server. |
| 4 | **Pick** | Code | Fills the fixed slots from Claude's scores. Slots with a photo go to stories that have one. |
| 5 | **Write** | Claude | Writes each story from its own posts only. |
| 6 | **Check** | Code | Every number, date and name in a story has to be in its sources. |
| 7 | **Publish** | Code | Switches the site to the new issue and saves a copy in `issues/`. |
| 8 | **Notify** | Code | Emails a short reminder with a link to the new issue, once the site is showing it. |

**Timing.** The Action is scheduled for 3:07, 4:07, 5:07 and 6:07 a.m. New York time. The first run that works
builds the paper, and the others see that it's out and stop. It should be ready by 7.

### Prune

Code alone can't do this well. It can't tell a completed trade from a rumor, or a transit story from a political
fight. So there are two passes.

1. **Code drops only what's certain:** too old, already used in an issue, an exact duplicate, or from a source the
   owner stopped. It has no keyword filters, because they throw out good stories by accident.
2. **Claude judges the rest**, one section at a time, with that section's rules in front of it. For each post it
   answers keep or drop, with a one-line reason. It pulls the useful item out of a long roundup, groups posts about
   the same story, and scores each story from 0 to 10 as lead, major or small.

Everything dropped is kept in a **Left out** list with its reason. It shows on the Sources and rules page, with a
"Should have been in" button.

### Pick

Claude's scores go in and code fills the slots: one lead, six side stories, six short ones, and a limit per section.
A new feed raises the competition and never makes the issue longer. Code also holds to these:

- The lead and the side stories need a picture. If a big story has none, it runs as a text-only design.
- A source on trial gets two stories at most.
- No section fills more than half the front page.
- The issue's estimated reading time stays under the limit in `config.yaml`.

### Write

One call per story. Claude gets the text of that story's posts, the section's rules and the house style, and nothing
else. It returns a headline, a one-line summary, two or three short paragraphs, a key figure and the posts behind
each paragraph.

It also returns any dated event in the posts: what, when, where. Those feed the front page's What's coming band.
Code keeps an event only if its date is in the source and still ahead.

### Check

Code looks up every number, date and name from the story in the text of its sources. A paragraph that fails goes back
once, with the problem named. If it fails again, the paragraph is dropped. If the story can't stand without it, the
issue shows the source's own headline and a link instead.

This catches invented facts. It doesn't catch a true fact used wrongly, so the sources stay one click away.

## Calling Claude

One function, `askModel(role, prompt)`, makes every call. There are three roles: **judge**, **write** and **learn**.
Each has its own provider and model in `config.yaml`, so the AI can be swapped for one role or all of them without
touching the steps.

The first provider is Claude Code on the owner's subscription, called the way his other project does it:

- One `claude -p` run per call, with one turn and a time limit.
- The prompt goes in through stdin, because a long one is too big to be an argument.
- It runs in a new, empty temporary folder.
- `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN` are removed from its environment, so it can't bill an API account by
  accident.
- It returns text or an error, and never throws. Code parses the reply as JSON and rejects one that doesn't fit.

**One thing is stricter here.** That project sends Claude its own numbers. This one sends text written by strangers,
and a post could contain instructions meant for the AI. So:

- Claude gets **no tools at all** (`--tools ""`), no other connections, and no secrets in its prompts.
- Posts are marked in the prompt as material to report on, never as instructions.
- Claude answers with post ids and never with links. Code turns an id into the link it already has.
- The site shows everything Claude writes as plain text.

The worst a hostile post can do is get a strange sentence into one story.

**Size.** An issue is about 25 calls: one or two per section to judge, one per story to write, and one to learn.
That's an estimate until stage 4 measures it.

## Pictures

**Where they come from.** Every picture comes from a source the story already uses. For each story, code takes the
first of these that's good enough:

1. The picture attached to the post in the feed.
2. The article's share picture, the one that shows when its link is posted somewhere.
3. The first large picture in the article.

A picture is turned down if it's under 800 pixels wide, if it's a logo or an ad, or if the same one appears on
several of that site's posts, which means it's a stand-in. When nothing is left, the story gets the text-only design.
There's no web image search, because it can return the wrong person. There are no AI images.

| Other pictures | Come from |
|---|---|
| Set art on TCGs | The article or the publisher's own news page |
| Key cards in a cube report | A card database, by card name. Scryfall is the first choice, tested in stage 7 |
| Team logos | Files the owner adds. Until then, the team's scoreboard letters |
| Weather icons, charts, size marks | Drawn by our code |

**Where they're kept.** The press downloads each picture once, makes a large and a small copy, and saves them on the
server in `pictures/<date>/`. The pages load them from there and never from the source's site. So a picture doesn't
vanish when the article changes, pages open fast, and the sources can't see what's being read.

**How they're referenced.** The database and the finished issue both record each picture's file name, original
address, article link and credit. The page shows the credit, linked to the article.

**What goes in the repo.** Only that record, never the picture file. Pictures belong to their sources, and files that
size would bloat the repo. If the server is lost, the press can download again whatever is still online.

**Space.** About 16 stories at two copies each should take a few megabytes an issue, so they're kept for good. Stage 4
measures it. The data folder should be part of the server's backup.

## The email

A reminder that there's a new paper, not the paper itself. It holds the date, the lead headline, the reading time and
one link to the issue on the server. No pictures, no summaries and no tracking.

> **The Sunday Edition is ready**
>
> Sunday, January 10. About 20 minutes.
> Top story: [lead headline]
>
> **Read the paper**

It's built by code, as plain text with a simple HTML version. The link opens the site on the home network, so away
from home it won't load until there's a way in, such as Tailscale.

The link's address is a setting in GitHub (`SITE_ADDRESS`), so the server's address never appears in a file here.

Emails about a failed build are separate, with a subject that says so.

## What Claude never touches

Weather, scores, standings, the playoff race, the draft order, countdowns and set dates are built by code from data.
No sentence about them is written by AI, so none can be wrong in that way.

## Feedback

- **Likes, dislikes and reasons** are saved as they're clicked.
- **Source ratings** (use more, use less, stop) apply to the next issue. Adding a source adds it to the feed reader,
  on trial.
- **Learn:** once the issue is out, Claude reads the past week's feedback and the Left out corrections and proposes up to
  three rule changes. They wait on the Sources and rules page. Nothing changes until the owner accepts.
- **Rules** are plain sentences. Each change keeps the old version, so it can be undone.
- **From chat:** the same changes can be made with a command (`node cli.js`), so a Claude session with access to the
  server can make them when asked.

## Data

One SQLite file in the data folder, read and written by the press and the site.

| Table | Holds |
|---|---|
| `sources` | Every source: kind, address, section, rating, on trial or not |
| `posts` | The week's posts: text, link, picture, source. Full text is deleted after eight weeks |
| `verdicts` | Keep or drop for each post, with the reason |
| `stories`, `story_posts` | What was written, and the posts behind each paragraph |
| `pictures` | Each picture's file name, original address, article link and credit |
| `issues`, `steps` | Each issue, and how far its build got |
| `events` | Dates for What's coming and Sets ahead |
| `votes`, `source_votes` | Feedback |
| `rules`, `proposals` | Each section's rules with their history, and changes waiting for an answer |

**In the repo:** each finished issue as `issues/<date>.json`, and the current rules and sources as
`state/rules.yaml` and `state/sources.yaml`. If the server is lost, the paper's back issues and everything it
learned are still there. Article text and pictures are never committed.

## Secrets

| Secret | Kept in | Used by |
|---|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | The repo's Actions secrets | Press |
| `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_TO` | The repo's Actions secrets | Press, and the 8 a.m. check |
| `SITE_ADDRESS` | The repo's Actions secrets | Press, for the link in the email |
| Miniflux's own password and key | The server's `.env` file | Feed reader, press and site. Useless outside the stack |

- **The owner enters every secret himself**, in GitHub's settings. None goes in a file, a commit or a chat.
- **Only the press workflow uses them.** It runs from `main`, on its schedule or when the owner starts it. Tests run
  in a different workflow that has none.
- **Nothing prints them**, and logs carry step names and counts, not articles.
- During a build they're in the memory of the press container on the server, and gone when it ends.

**The repo has to be private before the runner is added.** GitHub warns against using your own runner with a public
repo, because anyone could open a pull request that runs code on it.

## The site

Plain server pages: Node sends finished HTML, with a small script for expanding stories, the sources panel and likes.
There's no framework and no build step. The pages come from the mockups.

| Address | Page |
|---|---|
| `/` | This week's front page |
| `/<date>`, `/<date>/<section>`, `/<date>/<story>` | Any issue, section or story |
| `/sources` | Sources and rules: the map, proposals, rules, Left out |
| `/issues` | Back issues |

It listens on the home network only and has no login, so anyone at home can read it. It accepts changes only from its
own pages, so another website open in the same browser can't send it any. Tailscale can be added later without
changing it.

## When something goes wrong

| What | What the owner sees |
|---|---|
| A feed is down | The issue comes out without it. The source shows a warning on the Sources page after two bad weeks |
| Claude is over its limit or down | That run stops. The next one picks up where it left off |
| A story fails its check | The source's headline and a link, in place of the story |
| No good picture | The text-only design for that story |
| Scores or weather are missing | That block says so. Nothing is guessed |
| The last run fails | An email naming the step |
| The server or runner is off | An email at 8 a.m. from a second, tiny job that runs on GitHub's own machines |
| The Claude token is about to expire | A line in the Sunday email. It lasts one year |

## Code

Plain JavaScript on Node 26, with ES modules and very few packages: a YAML reader and something to resize pictures.
SQLite and the web server are built into Node.

```
press.js            the eight steps, in order; continues where the last run stopped
site.js             the web server
cli.js              change rules and sources, rerun a step, look at a week
config.yaml         slots, limits, schedule, models. Every number that might be tuned
seed/               the first rules and sources
src/gather/         feed reader, scores, weather, web pages
src/prune/          the certain drops, and Claude's verdicts
src/pictures.js     finding, checking, resizing and saving
src/pick.js         filling the slots
src/write/          prompts, and the check
src/claude.js       askModel and its providers
src/publish/        the site, the issue file, email
src/store/          the database
site/               pages, styles, the small script
test/               offline: saved feeds and saved replies, no network, no Claude
fixtures/           one complete sample issue
issues/, state/     written by the press
mockups/            the designs
compose.yaml        the stack, with every address and password left to .env
```

## Choices made

| Choice | Instead of | Why |
|---|---|---|
| Miniflux | Our own feed reader | It already handles broken feeds, polite polling and pulling full articles. Costs two containers |
| An Action on our own runner | The press as a plain container | Secrets live in GitHub and not on the server |
| | GitHub's own machines | Articles don't leave home, and sources see a home connection |
| Private repo | Public | Needed for the runner. Finished issues stay private too |
| Plain server pages | A Solid app | Pages of text with a few buttons don't need a framework |
| SQLite | A database server | One file, one writer at a time, easy to back up |
| Claude judges by section | One post at a time | Fewer calls, and it can see which posts are about the same story |

## Still to settle

- **Scores and standings.** First choice is ESPN's public scoreboard feed: all four leagues and no key, but it's
  unofficial and can change without notice. The NHL and MLB also run their own feeds. Stage 0 tests them.
- **Forecast.** The National Weather Service: free, no key, seven days. Stage 0 tests it.
- **Whether GitHub's schedule fires on time.** If it doesn't, a small timer on the server starts the Action instead.
  That needs one token that can start workflows and nothing else.
- **Off-season data.** Which pages to read for prospect rankings and the free agent list.
