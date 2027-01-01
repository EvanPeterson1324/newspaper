# Build plan

**Status: proposed, January 1, 2027.** The design is in [`ARCHITECTURE.md`](ARCHITECTURE.md). Each stage is one or
more pull requests and ends with something the owner can see. The next stage starts when he says this one is done.

| | Stage | Done when | Only the owner can |
|---|---|---|---|
| 0 | **Test the ground.** A script that checks every source, the scores, the forecast and one Claude call, run on the server. A test workflow that only records when it started. | `SOURCES.md` has a result from the server for every source. The schedule has fired three days in a row, or we've moved to the timer. | Make the repo private. Set up the runner. Add the Claude token to the repo's secrets |
| 1 | **The site, with the sample issue.** The real pages, drawn from `fixtures/`. | The sample issue opens at home on a laptop, a tablet and a phone, and looks like the mockups. | Start the stack on the server |
| 2 | **Gather.** Feeds, scores, weather and set dates into the database. | One command prints a full week: posts by section, results, forecast, sets ahead. | Nothing |
| 3 | **Prune and pick.** Claude judges, code fills the slots. | The owner marks about 60 real headlines keep or drop, without seeing Claude's answers. Claude agrees on at least 9 in 10, or the rules are rewritten until it does. | Mark the headlines |
| 4 | **Write and check.** The first real issue, started by hand. | Two issues in a row with no wrong fact the owner can find. | Read them |
| 5 | **Run by itself.** Schedule, email, failure emails. | A Sunday issue arrives by 7 a.m. with nobody touching it. A test failure sends its email. | Add the email login and the site's address to the repo's secrets |
| 6 | **Feedback.** Likes, the sources panel, rules, Left out, proposals. The Left out list gets a mockup first. | A rule changed on Saturday shows in Sunday's issue, and a dislike leads to a proposal. | Use it for two weeks |
| 7 | **The extras.** NFL off-season views, then the cube report, then the NFL season views. | The off-season views are in the first issue after the Super Bowl, February 14, if stages 1 to 5 are done by then. The season views are ready for September. | Add the team logo files |

## Why this order

- **Stage 0 comes first** because three things could change the design: sources that block the server, GitHub's
  schedule, and the scores feed.
- **The site comes before the news** so the pages can be judged on real devices while the rest is built.
- **Pruning is tested before any writing.** A well-written story he doesn't care about is still a failure.
- **NFL off-season before season.** The regular season ends January 10. Its views aren't needed again until September.

## Not in this plan

Discord, a phone app, other readers, a daily edition, reading away from home.
