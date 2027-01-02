# Architecture

**Status: proposed. Revised January 2, 2027, after an independent review.** Approved when its pull request is merged.
Until then, nothing in it gets built. Two points at the end need the owner's yes.

| Read next | For |
|---|---|
| [`SECURITY.md`](SECURITY.md) | Credentials, what each part may see, hostile text, downloads, who can change what |
| [`EDITORIAL.md`](EDITORIAL.md) | Pruning, writing, checking, length, pictures, feedback |
| [`PLAN.md`](PLAN.md) | The build, in stages, with a test for each |
| [`GLOSSARY.md`](GLOSSARY.md) | The words used here |

## The idea

The home server does everything except two jobs: running Claude and sending the email. Those two need the important
credentials, so they run on GitHub's own machines, in a small program called the **press**. The press holds the
credentials and keeps no data. The **home app** holds the data and never sees the credentials.

On Sunday the press connects to the home app and asks, "Is there work?" It gets a prompt, runs Claude, hands back the
answer and asks again. The home app decides what to ask, checks every answer, fills the page and publishes.

```mermaid
flowchart LR
  feeds([RSS feeds]) -->|every hour| reader
  web([Scores, weather, set dates, pictures]) --> app
  subgraph home [Home server]
    reader[Miniflux] --> app[Home app<br>data, decisions, site]
  end
  app <-->|private connection,<br>one port| press
  subgraph github [GitHub's machine, new for each job]
    press[Press<br>runs Claude, sends the email]
  end
  press <--> claude([Claude])
  press --> mail([Email])
  press -->|finished issue| archive[(issues branch)]
  app -->|read only| family([Anyone at home])
  app <-->|read and change| owner([Owner's devices])
```

## The parts

| Part | Runs on | Does | Holds |
|---|---|---|---|
| **Miniflux** and its database | Home server | Checks every feed hourly and keeps the posts | Its own passwords |
| **Home app** | Home server, one container | Copies new posts hourly. Prunes the certain cases, builds prompts, checks answers, gets pictures, fills slots, publishes, serves the site, keeps feedback | The database, pictures, and a Miniflux key |
| **Tailscale** | Home server, one container | The only way in, for the press and the owner's devices | Its own identity |
| **Press** | A new GitHub machine for each job | Runs Claude. Sends the email. Saves a copy of the finished issue | The Claude token and email login, while a job runs |
| **Test runner** | Home server, a container used once per job | Builds and tests every pull request | Nothing |

The home app is one program with one database file, so nothing shares SQLite between containers.

## Why the press runs on GitHub's machines

The owner would rather not give a permanent runner access to his server and secrets. Three ways were compared. All
three run the same press program. The test runner is a separate thing, described below: it gets no secrets.

| | **GitHub's machines** (recommended) | Press in its own container at home | Press on a permanent runner at home (the earlier design) |
|---|---|---|---|
| **Claude and email credentials** | In GitHub's secrets. On a machine that's thrown away after each job | On the server all week, in files only the press can read | In GitHub's secrets, then on the server during a job |
| **Article text** | Passes through GitHub's machine, then Claude | Goes to Claude only | Goes to Claude only |
| **Connection** | GitHub's machine joins a private network and can reach one port | None needed | The runner sits inside the home network |
| **Feedback** | The home app sends what a prompt needs | Same | Same |
| **Publishing** | The home app does it | Same | Same |
| **If a run dies** | The next run asks for what's left | Same | Same |
| **A bad press workflow could reach** | That one port, and the secrets | Nothing. It isn't a workflow | The server, its data and the secrets |
| **Depends on** | GitHub and Tailscale | Neither | GitHub |

**The honest trade.** The container at home is the simplest of the three. If keeping the Claude and email credentials
off the server weren't a goal, it would be the better choice. It is a goal, so GitHub's machines win. If GitHub or
Tailscale ever gets in the way, the press can move home by changing where it starts. Nothing else changes.

### What leaves the server

| What | When | Goes to |
|---|---|---|
| Each judged post: title, source name, time, and up to 1,500 words of text | Judging | GitHub's machine, then Claude |
| Full text of the posts behind each story that gets a slot | Writing and checking | Same |
| The section's rules, and headlines printed in the last four weeks | Judging and writing | Same |
| Likes, dislikes, reasons and corrections | Learning | Same |
| Date, lead headline, reading time, names of broken sources | The email | GitHub's machine, then the mail service |
| The finished issue, in our own words | After publishing | The `issues` branch |

**What never leaves:** the database, pictures, Miniflux and its passwords, the Left out list as a whole, and anything
about who reads the site.

**What GitHub could keep**

- **The machine:** GitHub [makes a new one for each job and removes it afterward][hosted]. Article text is in its
  memory and never written to an artifact or a cache.
- **Logs:** kept [90 days by default][retention]. Ours hold step names, counts and error codes, and we set 30 days.
- **The `issues` branch:** kept for good, because that's its purpose.

This trusts GitHub with about a week's articles while a job runs. That's the first point that needs a yes.

## Build and tests, at home

**Every pull request is built and tested on the home server**, so opening one uses no GitHub minutes. The owner decided
this on January 2, because all his private repos share the same minutes.

```mermaid
flowchart LR
  change([Pull request]) --> tests
  subgraph home [Home server, in a container used once]
    tests[Build and tests<br>no secrets, no home network]
  end
  tests -->|pass or fail| owner{Owner merges}
  owner --> main[(main)]
  main -->|next run| press[Press<br>on GitHub's machine]
  main -->|owner rebuilds by hand| app[Home app<br>on the home server]
```

- **It's a GitHub runner for this repo only**, in a locked container with no secrets and no way into the home network or
  the newspaper's own containers. The rules are in [`SECURITY.md`](SECURITY.md).
- **The repo has to be private for this.** GitHub says home runners should [almost never be used with a public
  repo][secure], because anyone could send it a pull request to run.
- **Dependabot's pull requests are tested on GitHub's machine.** They bring in code nobody here has read. Its updates are
  grouped, weekly for packages and monthly for actions, so there are about five a month. Dependabot's own job, which
  opens them, [doesn't use minutes][dependabot].
- **If the server is down, tests wait.** Nothing on Sunday depends on them. One repo setting moves them to GitHub for a
  while.
- **Tests run once per pull request push**, in one job, and a newer push cancels the older run.

**Merging doesn't update the server.** The press always runs the newest `main`. The home app changes only when the owner
rebuilds it by hand from a commit on `main`, or asks a session to. So the two can be different versions. Each piece of
work carries a version number, and if they don't match, the press stops and the email says to update the home app.

## GitHub Actions usage

Official rates: [$0.006 a minute for the standard Linux machine, each job rounded to a whole minute][rates], and
[$12 a month included on GitHub Free][included], or $18 on GitHub Pro. That's 2,000 minutes, or 3,000. [Runners at home
aren't charged][billing].

**The allowance belongs to the account, not to this repo.** Every private repo the owner has draws on it. The January 1
version of this page missed that.

| Month, this project only | Minutes | Cost | Share of Free | Share of Pro |
|---|---|---|---|---|
| Normal, 4 Sundays | 126 | $0.76 | 6% | 4% |
| Normal, 5 Sundays | 155 | $0.93 | 8% | 5% |
| Bad: 5 Sundays, each failing at full length three times before it works | 500 | $3.00 | 25% | 17% |
| Building: 15 practice runs, 4 Sundays | 336 | $2.02 | 17% | 11% |

With the owner's other private projects added, a normal month stays under 20% of the free plan. Those figures were given
to him directly and aren't kept here.

These are estimates of ours, and stage 0 measures them. They assume:

- **22 minutes to build an issue:** about 44 Claude calls, three at a time, 45 seconds each (11 minutes), plus 2 to set
  up, 3 waiting for pictures and 6 spare. The calls are 8 to judge, 16 to write, 16 to check, 3 rewrites and 1 to learn.
  The archive and the email are jobs of a minute each.
- **A failed build counts in full**, with both of its short jobs. A practice run is 14 minutes, and there are at most 15
  a month. Everything else is tested offline with saved replies.
- **1 minute for a run with nothing to do:** three more on Sunday, one on Monday and one on Friday.
- **5 Dependabot pull requests a month**, 2 minutes each. All other tests are at home and count as zero.

**If the allowance runs out, the press can't start**, whichever project used it up. So the owner turns on GitHub's
[emails at 90% and 100%][alerts], and keeps his budget set to stop rather than bill.

## A Sunday

**7 a.m. New York time is a target.** A late paper is fine. Last week's stays up until the new one is complete.

| When | What |
|---|---|
| All week, hourly | The home app copies new posts from Miniflux |
| Friday 5:17 p.m. | A short check, in time to fix things. It emails only if a source is stale, the server can't be reached, or the Claude token has under 30 days left. The day the token was made is a plain setting, not a secret |
| Sunday 2:30 a.m. | The home app **freezes** the week: its posts, the rules, the source ratings. It fetches scores, forecast and dates |
| Sunday 3:17, 6:17, 11:17 a.m., 5:17 p.m. | The press starts, and does whatever is left |
| Monday 6:17 a.m. | The last scheduled try |

GitHub's schedule [accepts a New York time zone][timezone], but it [can run late, and can drop a run when
busy][delays]. That's why there are several starts. It [only runs from the default branch][default], so nothing is
scheduled until the workflow is merged into `main`.

### How an issue is built

| | Step | Where | What happens |
|---|---|---|---|
| 1 | **Judge** | Claude | Keep or drop, group posts about the same story, score, find dated events |
| 2 | **Shortlist and illustrate** | Home | The best candidates, about 24, get a picture looked up and saved |
| 3 | **Pick** | Home | Code fills the slots |
| 4 | **Write** | Claude | One story at a time, with the evidence for each sentence |
| 5 | **Check** | Home, then Claude | Code checks the evidence. A separate Claude call checks the meaning |
| 6 | **Fit** | Home | Cuts the lowest stories if the issue is too long |
| 7 | **Publish** | Home | One database change switches the site to the new issue |
| 8 | **Archive** | Press | Saves the finished issue to the `issues` branch |
| 9 | **Notify** | Press | Sends the email |
| 10 | **Learn** | Claude | Proposes rule changes. If it fails, the paper isn't affected |

### No overlap, and no lost steps

- **One press at a time.** All press runs, scheduled or manual, share one GitHub concurrency group. A second one waits.
- **Work is handed out once.** The home app lends each piece of work to one run for 15 minutes. If no answer comes back,
  it goes back on the list. After three failed tries the piece is given up, and the issue goes on without that story.
- **Four separate marks.** Published, archived, notified and learned are each recorded on their own. A run does
  whatever isn't marked. So a paper that's out but not emailed gets its email on the next run.
- **The email is marked sent after the mail service accepts it.** If a run dies in between, the next one could send a
  second copy. That's better than sending none.
- **A manual run does the same as a scheduled one.** A practice run uses the sample week, can't publish, and puts
  "Practice" in the email's subject.

### What makes an issue publishable

A lead and at least six more stories, from at least two sections, all checked. **Everything else can be missing:**
pictures, scores, weather, dates, a source, a whole section, the archive, learning.

If Monday's try fails, the owner can still start it by hand until the next freeze. After that the unfinished issue is
dropped, and its unused posts compete again the next Sunday if they're under 14 days old.

### When something is down

| Down | What happens | How the owner knows |
|---|---|---|
| **One feed or page** | The issue goes out without it | The Sources page at once. Friday's email, and the Sunday email names it |
| **Scores or weather** | That block says it's unavailable. Nothing is guessed | On the page |
| **Miniflux** | The issue uses what was already copied. Hourly copying resumes by itself | Same as a stale source |
| **Claude, or its usage limit** | That run stops. The next one continues. It never pays for extra | One email after the 6:17 run |
| **The home server or the connection** | The press can't get work and stops | One email after the 6:17 run |
| **Email** | The paper is out. The next run sends the email | The site shows it. GitHub marks the run failed |
| **GitHub, or the account's minutes are used up** | No press. The old issue stays up | From 9 a.m. the site says "This week's paper is late". GitHub also emails at 90% and 100% of the minutes |
| **The test runner** | Pull requests wait. Sunday isn't affected | The pull request shows it waiting |

There are at most two problem emails for an issue: one after Sunday's 6:17 run, and one after Monday's. There's no
other monitoring of ours. If GitHub never starts at all, the late notice on the site is the only sign we give.

## Data

One SQLite file on the server's own disk, opened by the home app only. The file belongs to the app's user, and nobody
else can read it.

| Table | Holds |
|---|---|
| `sources` | Every source: kind, address, section, rating, on trial, last good read |
| `posts` | Text, link, picture address. Full text is deleted after eight weeks |
| `verdicts` | Keep or drop, the reason, and new, update or repeat |
| `candidates` | Each story's score, and whether it was printed or had no room |
| `stories`, `evidence` | What was printed, and the quote behind each sentence |
| `pictures` | File, original address, article link, credit |
| `issues`, `work` | Each issue's marks, the rules it used, and the work still to do |
| `events` | Dates for What's coming and Sets ahead |
| `votes`, `rules`, `proposals` | Feedback, every version of each rule, and changes waiting for an answer |

**Backup.** The app saves a clean copy of the database every night and keeps seven. That copy and the pictures folder
belong in the server's own backup. Stage 5 tests a restore. Without a backup, back issues can be read back from the
`issues` branch, and rules and sources start again from `seed/`.

**Miniflux, from its own documentation.** The API page describes its newest code, so stage 0 checks these against the
version we install.

| Fact | What we do |
|---|---|
| [A request returns 100 posts unless told otherwise, and 1,000 at most][mf-api] | Ask for posts after the last id we have, in id order, until none are left |
| [It stops checking a feed after 3 errors, until someone refreshes it][mf-config] | Set the limit to 0, so a feed recovers by itself, and warn on errors ourselves |
| [Deleting a feed deletes its posts][mf-api] | Never delete on Stop. Turn the feed off |
| [Unread posts are deleted after 180 days, read ones after 60][mf-config] | Our own copy is the one that counts |
| [It can fetch an article's full text][mf-api] | On for feeds that only send excerpts |
| [It refuses addresses on a private network][mf-config] | Leave that on |
| [It checks up to 100 feeds each hour][mf-config] | Far more than the 9 to 20 we'd have |

## The site

Plain server pages with a small script, and no framework. The same app answers on three separate ports.

| Port | Who can reach it | What it allows |
|---|---|---|
| **Reading** | Anyone on the home network | Reading. There is no code behind it that changes anything |
| **Owner** | The owner's devices, over Tailscale | Reading, likes, sources, rules, proposals |
| **Press** | The press, over Tailscale | Get work, return an answer, get the finished issue, mark archived or notified |

How the owner's devices are recognized, and how changes are protected, is in [`SECURITY.md`](SECURITY.md).

| Address | Page |
|---|---|
| `/`, `/<date>` | This week's front page, and any older one |
| `/<date>/<section>`, `/<date>/<story>` | A section or a story |
| `/sources` | Sources and rules: the map, proposals, rules, Left out, No room |
| `/issues` | Back issues |

## The email

A reminder, not the paper: the date, the reading time, the lead headline and one link.

> **The Sunday Edition is ready**
>
> Sunday, January 10. About 20 minutes.
> Top story: [lead headline]
>
> **Read the paper**

The press builds it from those fixed fields. The recipient and the link's address come from GitHub's secrets, so
nothing in a feed can change where it goes. The link opens the owner's address, so it works away from home too, on any
device with Tailscale. On a device without it, the paper opens from the home network's address.

## Code

Plain JavaScript on Node, with ES modules and few packages. All of them, and every GitHub action, are pinned.

```
home/         the home app: gather, prune, shortlist, pick, check, publish, site
press/        the press: ask for work, run Claude, archive, notify
shared/       the format of work and answers, used by both
config.yaml   slots, lengths, limits, models. Every number that might be tuned
seed/         the first rules and sources
fixtures/     one complete sample issue, and saved replies
test/         offline: no network, no Claude
mockups/      the designs
compose.yaml  the stack, with no addresses or passwords in it
```

Each Claude role has its own model in `config.yaml`, and its own provider, so the AI can be swapped.

## Assumptions to test

Checked against official docs: everything linked on this page. **Not yet tested, all in stage 0:**

- 22 minutes, 44 calls, and that a week's calls fit in the subscription's limits.
- The private connection, and that the press can reach nothing but its one port.
- The exact Claude Code flags together, and what it does at a usage limit.
- **Scores:** ESPN's feed covers all four leagues without a key, but it's unofficial. The NHL and MLB have their own.
- **Forecast:** the National Weather Service, free and without a key.
- Whether SQLite built into Node is stable in the version we pin. If not, a small package replaces it.
- The test runner's limits, and that it can't reach the home network or the newspaper's containers.
- Whether runners at home stay free. GitHub [announced $0.002 a minute for private repos in December 2025, then
  postponed it][fee] without a new date.

## Needs the owner's yes

1. **Article text and feedback pass through GitHub's machines and Tailscale's network**, as listed above.
2. **GitHub Pro, or the free plan.** On the free plan, [secrets that only `main` can use][envs] and [a protected
   `main`][protect] don't exist for private repos. So a workflow on any branch could read the Claude token and the email
   login.

   | | GitHub Pro (recommended) | Free |
   |---|---|---|
   | **Who can read the secrets** | Jobs from `main` only | A workflow on any branch, so anyone who can push |
   | **Who can push** | The owner, and Claude sessions working for him | Same |
   | **Changing `main`** | Only through a pull request | Any push |
   | **The private connection** | Jobs from `main` only | Same. Tailscale checks the branch itself |
   | **Minutes, for all his private repos** | 3,000 | 2,000 |
   | **Cost** | About $4 a month. Confirm the price before paying | $0 |

   The free plan would work. The difference is one barrier: with Pro, misusing the secrets takes a merge, and a merge is
   visible.

[hosted]: https://docs.github.com/en/actions/how-tos/manage-runners/github-hosted-runners/use-github-hosted-runners
[retention]: https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts
[rates]: https://docs.github.com/en/billing/reference/actions-runner-pricing
[included]: https://docs.github.com/en/billing/reference/product-usage-included
[billing]: https://docs.github.com/en/billing/concepts/product-billing/github-actions
[dependabot]: https://docs.github.com/en/code-security/concepts/supply-chain-security/dependabot-on-actions
[alerts]: https://docs.github.com/en/billing/concepts/budgets-and-alerts
[fee]: https://blog.github.com/changelog/2025-12-16-coming-soon-simpler-pricing-and-a-better-experience-for-github-actions/
[secure]: https://docs.github.com/en/actions/reference/security/secure-use
[timezone]: https://docs.github.com/actions/using-workflows/workflow-syntax-for-github-actions
[delays]: https://docs.github.com/en/actions/how-tos/troubleshoot-workflows
[default]: https://docs.github.com/en/actions/how-tos/troubleshoot-workflows
[envs]: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
[protect]: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule
[mf-api]: https://github.com/miniflux/v2/blob/main/internal/api/README.md
[mf-config]: https://github.com/miniflux/v2/blob/main/docs/configuration.md
