# Build plan

**Status: proposed. Revised January 2, 2027.** The design is in [`ARCHITECTURE.md`](ARCHITECTURE.md),
[`SECURITY.md`](SECURITY.md) and [`EDITORIAL.md`](EDITORIAL.md).

Each stage is one or more pull requests. It ends when every line of its test passes and the owner says it's done. If a
test fails, the design changes before the next stage starts.

## Before stage 0

All of it is the owner's to do, in this order.

1. **Make the repo private.** On GitHub: Settings, General, Danger Zone, Change visibility. As of January 2 nothing is
   lost by it: there are no forks, stars, releases, pages or workflows, and both pull requests stay open.
2. **Choose GitHub Pro or the free plan.** On the free plan, steps 4 and 5 can't be done in a private repo.
3. **Approve the design.** Merge #1 into `main`, point #2 at `main`, and merge it. GitHub only runs schedules from
   `main`, so nothing can be tested before that.
4. **Protect `main`.** Changes only through a pull request.
5. **Create the `production` environment**, limited to `main`. Its secrets are entered when stage 0 needs them.
6. **Set Actions to read-only access by default**, and turn on GitHub's usage emails and Dependabot
   alerts. Leave Dependabot's updates off.
7. **Register the test runner** for this repo. Never before step 1.

## Stage 0: Can this work?

Small throwaway programs, no newspaper.

| Test | Passes when |
|---|---|
| **The boundary** | A press job from `main` joins the private network and reaches the press port. It fails to reach any other port or machine. A workflow on another branch gets no secrets and can't join |
| **The test runner** | A pull request is built and tested at home and uses no GitHub minutes. From inside a test, every one of these fails: the home network, the newspaper's containers, Docker, a file left by the last job, and any secret. `press.yml` still runs on GitHub with the runner's setting on |
| **Other runners** | No other runner on the server can read the newspaper's files or reach its containers |
| **Claude, on the subscription** | The exact command in `SECURITY.md` answers, with no key anywhere. With hooks, a CLAUDE.md, an MCP server and a fake API key planted nearby, none is used |
| **At the limit** | We know what a call returns at a usage limit, from the docs or a saved reply, and the press stops on it |
| **The workload** | 44 calls of real size, three at a time: time taken, share of the weekly limit, and minutes on GitHub are written down. Under 20% of the free plan for a five-Sunday month, together with the owner's other private repos |
| **The schedule** | A job that only notes the time runs for seven days. We know how late it gets |
| **Email** | A test email arrives with a link that opens the test page on the owner's laptop, tablet and phone |
| **Sources** | Every source is read from the server. `SOURCES.md` says for each: posts, full text, pictures |
| **Scores and forecast** | Four leagues and seven days, read from the server twice, a day apart |

**Only the owner can:** do the steps above. Set up Tailscale on the server and his devices. Enter the secrets. Turn off
Claude usage credits. Start the containers.

## Stage 1: The site, with the sample issue

| Test | Passes when |
|---|---|
| **Looks right** | Every page opens on a laptop, a tablet and a phone, with the corrections listed in `EDITORIAL.md`. The phone shows all six menu items |
| **Feedback is saved** | A like, a dislike with a reason, a source setting and an edited rule are all still there after a restart |
| **Reading is open, changing isn't** | A device without Tailscale can read and sees no buttons. Direct attempts to change something are refused: from that device, from another website in the owner's browser, and with a faked identity |

## Stage 2: Gather

| Test | Passes when |
|---|---|
| **A full week** | Seven days run untouched. Every post the feed reader has is in the database once. Nothing is lost when the home app is off for a day |
| **A broken feed** | It's flagged within a day, and recovers by itself |
| **Downloads** | Every case in `SECURITY.md` is refused: private addresses, a redirect to one, an address that changes after the check, a file too big, a file that lies about its type |

It ends with two frozen weeks, saved for stage 3.

## Stage 3: Judge and pick

The owner's judgment is the measure, so this stage takes the most of his time.

1. **Practice set:** 80 full posts from week one. They cover every section and source, with at least 10 long roundups,
   10 posts that repeat each other, and a share of hard calls. He marks each **must have**, **nice** or **no**, before
   seeing any answer. Rules and prompts are tuned on these.
2. **Unseen set:** 80 from week two, chosen the same way. The rules are locked first. Claude gets one try.
3. **The issue:** the 16 picks for week two, mixed with the 16 that came next, unlabeled. He says which he'd print.

| Measure | Passes when |
|---|---|
| **Good stories missed** | At most 1 in 20 of his must haves was dropped |
| **Bad stories kept** | At most 1 in 5 of what Claude kept is one he marked no |
| **The issue** | He'd swap at most 3 of the 16. Every must have is in the issue or in No room |
| **Roundups and repeats** | 9 in 10 useful roundup items are found, and 9 in 10 repeats are caught. No real update is called a repeat |
| **Hostile posts** | The judge tests in `SECURITY.md` pass |

A failure means new rules and a new unseen week. An unseen set is never used twice. Eighty posts is a small sample, so
his corrections after launch keep measuring it.

## Stage 4: Write and check

| Test | Passes when |
|---|---|
| **Wrong claims** | 40 planted errors: changed numbers and units, swapped names, a dropped "not", a rumor as fact, the wrong person credited, the right facts joined wrongly. At least 36 are caught, and every dropped "not" |
| **Right claims** | 40 true sentences in other words, other units, other date forms. At most 4 are rejected |
| **Hard stories** | Ten with long roundups, sources that conflict, one event in several feeds, and facts spread across feeds. No false "disagree", and no real conflict missed |
| **Evidence** | Every headline, summary, sentence, figure and event has a quote that's really in its source |
| **Length** | Three weeks come out between 10 and 30 minutes, or under 10 in a quiet one. With every feed doubled, the number of stories and the limit hold |
| **Hostile posts** | The writing and checking tests in `SECURITY.md` pass |
| **The owner reads two full issues** | He finds no wrong fact |

## Stage 5: Sunday by itself

| Interruption | Passes when |
|---|---|
| Kill the press while it's writing | The next run finishes, and no story is written twice |
| Start two runs at once | One waits, and there's one issue and one email |
| Turn the home app off for an hour | One problem email, then a normal late issue |
| Claude says it's at its limit | The run stops, and the next one continues. Nothing is charged |
| Fail the archive, then the email | Each is done by the next run, and the issue isn't rebuilt |
| Merge a change to the work format without updating the home app | The press stops, and the email says what to update |
| Take away scores, weather and one source | The issue goes out and says what's missing |
| Restore last night's backup on a clean folder | The site, rules, votes and back issues are all there |
| The marker test | No private word is in a log or the archive |

Then **two Sundays in a row arrive with nobody touching anything**, on time or late. That's the launch.

## Stage 6: Feedback

Likes, source settings and editing rules by hand are already there, from stage 1. This adds learning.

| Test | Passes when |
|---|---|
| **The dislike in `EDITORIAL.md`** | It plays out step by step on sample weeks, through to undo |
| **Too little evidence** | Two votes without a reason produce no proposal |
| **A rejected proposal** | It doesn't come back |
| **Hostile headlines** | The learning test in `SECURITY.md` passes |

## After launch

Each is separate, and none holds up the launch.

| Extra | When it's useful |
|---|---|
| **NFL off-season views** | From February 21, the first Sunday after the Super Bowl on February 14, until September. The draft is April 29 to May 1. They come when they're ready |
| **NFL season views** | Ready for the first Sunday in September |
| **Cube report** | The next time a cube changes |
| **Team logos** | When the owner adds the files |
| **Changing rules from chat** | When he wants it. Until then, on the page |

**This year's NFL playoffs** run from January 16 to February 14. Nothing is built for them. If the paper launches in
time, Sports shows their scores and next games like any others.

## Not in this plan

Discord, a phone app, other readers' accounts, a daily edition, search.
