# Editorial

**Status: proposed**, with [`ARCHITECTURE.md`](ARCHITECTURE.md). How posts become the paper, and how the owner changes
what gets in. Every number here is a setting in `config.yaml`.

**Code drops only what's certain. Claude makes the editorial calls. Code checks them.**

## Before Claude

Code drops a post only if it is:

- older than the last issue's freeze, or 14 days if an issue was missed;
- the same article already seen, by address or by identical text;
- from a source the owner stopped.

There are no keyword filters. They throw out good stories by accident.

## Judging

Claude reads one section at a time: its rules, its posts, and the headlines and key facts printed in the last four
weeks. For each post it returns:

| Field | Choices |
|---|---|
| **Verdict** | Keep or drop, with a one-line reason |
| **Group** | Which posts are about the same event |
| **Status** | **New**, **update** or **repeat** |
| **Score** | 0 to 10, and lead, major or small |
| **Events** | Anything with a date: what, when, where, and the words that say so |

- **An update has to say what's new**, and quote it. "Towns signs" after "Towns close to signing" is an update. A
  second article about the signing is a repeat, and is dropped.
- **A long roundup is split.** Each useful item becomes its own candidate, pointing at its part of the post.
- **Two sections can't print the same story.** The one with the higher score gets it.

### Two ways to miss the paper

| List | Means | Button | What the button does |
|---|---|---|---|
| **Left out** | It didn't fit the section's rules | "Should have been in" | Counts as a correction to the rules |
| **No room** | It fit, but others scored higher | "Rather have this" | Counts toward ranking, not toward the rules |

Both are on the Sources and rules page, closed until opened, and don't count as reading.

## Sources

| Setting | Effect on the next issue |
|---|---|
| **Use more** | 1 point is added to its stories' scores |
| **Use less** | 1 point is taken away |
| **Stop** | Turned off in the feed reader. Its posts aren't used. Past issues don't change |
| **On trial** (every new source) | At most two stories an issue that depend on it alone. After four issues the page asks: keep or stop? |

Ratings change the order only. They never rescue a dropped story, and never make a claim count for more. A story with
several sources uses its best rating. A change made after the week freezes waits for the next issue.

**Stale sources.** A source gets a warning after 24 hours of errors, or when it has been silent for three times its
usual gap and at least three days. The warning shows on the page at once, and in Friday's check.

## Pictures

After judging, code makes a **shortlist** of about 24 candidates, half again as many as the 16 slots. Only those get
pictures looked up. For each, it takes the first of these that's good enough:

1. The picture attached to the post.
2. The article's share picture.
3. The first large picture in the article.

It turns down anything under 800 pixels wide, logos, ads, and a picture that site reuses on several posts. There's no
web image search, because it can return the wrong person.

**Side columns always have photos.** They only take stories that have one. If fewer than six do, the columns get
shorter. A big story without a picture goes to the rows below, and keeps its "major" mark. **The lead can run without
one**, in a text-only design.

**AI artwork from a publisher.** The newspaper never makes images, and it avoids printing them. Code rejects a picture
whose file says it's AI-made, or whose caption or credit does. An unlabeled one can't be detected reliably, so some
may get through.

Pictures are saved on the server in two sizes and loaded from there, with the credit linked to the article. The
database keeps the original address. Picture files never go in the repo.

| Other pictures | Come from |
|---|---|
| Team logos | Files the owner adds. Until then, the scoreboard letters |
| Key cards in a cube report | A card database. Scryfall is the first choice |
| Weather icons, size marks | Drawn by our code |

## Picking

Code sorts by score, adds the source ratings, and fills:

- 1 lead, up to 6 side stories, 6 short stories, and 3 more that appear only on their section's page. **16 in all.**
- No section takes more than half the front page. Any section with a kept story gets at least one slot.

The number of slots never depends on the number of sources.

## Writing

Claude writes one story at a time from its posts alone, with the section's rules and the house style.

| Story | Words |
|---|---|
| Lead | 250 to 350 |
| Major | 140 to 200 |
| Small | 60 to 90 |

**Every sentence brings its evidence.** With the headline, summary, each sentence, the key figure and its caption,
Claude returns the post it came from and the exact words that support it. It also names what each source gave, for the
sources panel.

A story says only what its posts support. A rumor is written as a rumor, with who reported it. If a story is thin, it's
short.

**Every summary names its sources** on the page, in a line under it: "From Secret NYC and 6sqft". Quotes, links and
what each one gave stay in the separate panel.

## Checking

Matching numbers and names isn't enough. "The Giants won't sign him" has the same names as "The Giants will sign him".
So there are two checks.

**1. Code**, with no judgment:

- The quoted words are really in that post. If not, the sentence fails.
- Every number, date and name in the sentence is in its evidence. First both are put in the same form: "four-year" and
  "4-year", "$220M" and "$220 million", "Jan. 25 to 27" and "January 25 through 27", "Saturday" and its date.
- A mismatch doesn't fail the sentence by itself. It's passed along as a question for the second check.

**2. Claude, in a separate call**, which sees the sentences and the evidence but not the writer's notes. For each
sentence it answers supported, overstated, contradicted or not there. It's asked about the things code can't see:

- **Wording:** the same fact in other words is fine.
- **Who said it:** a claim is credited to the one who made it.
- **Not:** a dropped or added "not", "no longer" or "denied".
- **How sure:** "could", "expected" and "reportedly" aren't turned into "will" and "did".
- **Links between facts:** the right person with the right team, amount, place and date.

| Result | Then |
|---|---|
| Supported | Printed |
| Anything else | Sent back to the writer once, with the reason |
| Fails again | That sentence is cut |
| The headline, or what the story needs, fails | The source's own headline and a link run in its place |

**This lowers the risk. It doesn't remove it.** Both calls are the same kind of AI and can share a mistake. That's why
stage 4 measures it against planted errors, and why sources stay one click away.

**When sources disagree.** The panel says so only when two posts give answers that can't both be true, about the same
thing at the same time. "About 32 minutes" and "under 40" agree. A rounded number agrees with the exact one. A later
post that changes a figure is an update, and the story uses it with its date.

## Written by code, never by Claude

The weather line, scores, standings, results ("Knicks win at Utah, Islanders lose to Washington"), countdowns, set
dates and What's coming are templates filled from data.

## Reading time

**Target 10 to 30 minutes, never over 60.** The current sample issue is only about 5 minutes: 16 stories and 1,139
words, at 230 words a minute. The word ranges above bring the stories to about 9 minutes, and the data blocks add 3 to
6.

After writing, code adds up everything a reader could open: every story in full, including those on section pages, and a
set time for each table, band and forecast. Then:

- Over 30 minutes, it cuts the lowest-ranked small stories until it fits.
- Under 10, it does nothing. A quiet week is a short paper.
- The sources page, Left out and No room don't count, because nobody has to read them.

**More feeds can't mean more reading.** A test builds the same week twice, once with every feed doubled. The number of
stories and the reading-time limit must hold. Doubling the feeds does add Claude calls, about 8 more.

## What's coming

The band is built from the `events` table, not from the stories. A date can appear even when its article didn't win a
slot.

| Goes in the band | Comes from |
|---|---|
| Every Giants game, and any playoff game of the other three teams | Scores service |
| The start of the NFL playoffs, the Super Bowl, the draft | Scores service, or the league's calendar |
| New York events | Any New York post that was kept, or left out only for room |
| Prerelease and release dates for every announced English set | The publishers' own pages |

- **Regular Knicks, Islanders and Yankees games** are on the Sports page only. There are too many for the band.
- It shows the **next four dates that have something**, in order, with at most three items each: Giants first, then
  by section score.
- An event needs its date in the source and still ahead. If the time isn't known, it says so.
- **Two sources, one event:** the organizer's own page wins, then the newer post.

**Sets ahead**, on the TCGs page, lists every announced set from the same table.

## Feedback

Likes, dislikes, reasons and corrections are saved at once. A rule or source the owner changes himself applies to the
next freeze, without waiting for anything.

**Learning is the last step of a build.** Claude gets:

- every vote, reason and correction since the last time, with the headline it was about;
- totals by section and source for the last eight weeks;
- the current rules, and the last 20 proposals with his answers, so it doesn't repeat one he rejected.

It returns up to three proposals. Each is one rule sentence, before and after, or one source setting. Each lists the
votes behind it, and code checks that they exist. **It needs three votes that agree, from at least two issues, or one
with a written reason.** A source needs four quiet issues before "stop" can be proposed.

### One dislike, start to finish

1. **Sunday the 10th.** He dislikes "Giants sign two to the practice squad" and writes "too minor".
2. **Sunday the 17th.** After that paper is out, learning sees the vote and its reason. It proposes, for Giants: add
   "Leave out practice squad moves."
3. **Any day.** He accepts. Giants' rules go from version 4 to version 5. Version 4 is kept.
4. **Sunday the 24th, 2:30 a.m.** The week freezes with version 5, and the issue records that.
5. **Judging** drops the next practice squad post: "Your rules leave out practice squad moves." It's in Left out.
6. **Undo.** On the rules page he restores version 4, saved as version 6. It applies from the next freeze. Past issues
   don't change.

### One story, start to finish

1. Secret NYC and 6sqft each post about the Interborough Express. Miniflux has both within the hour, and the home app
   copies them.
2. **Judge:** both kept, one group, new, 8, major. Two events found: hearings January 25 to 27, comments due February 8.
3. **Shortlist:** 6sqft's picture is a route map, 1,600 pixels wide. Saved.
4. **Pick:** a side story, because it has a picture.
5. **Write:** three paragraphs. "14 miles" is quoted from both posts, the fare from one.
6. **Check:** the writer said trains "will" open in 2035. The source calls it a placeholder. Sent back, and fixed.
7. **Page:** the summary, "From Secret NYC and 6sqft", and the panel with what each gave. The map on the sources page
   draws both lines from the same records.
8. **What's coming** shows January 25 when it's among the next four dates.

## What the mockups need

The design can produce everything in them, with these corrections, made in stage 1:

| Mockup | Problem | Fix |
|---|---|---|
| Front page, sections | Summaries don't name their sources | Add the "From" line |
| Story with sources open | "These sources disagree" about 32 minutes and under 40, which agree | Remove it. Show the box only for a real conflict |
| Phone | The menu is cut off after New York | Two rows, so every section shows |
| Sources and rules | "Stop reading Wargamer" after one issue | Needs four quiet issues |
| Sources and rules | Says rules can be changed "here or in chat" | Only on the page, for now |
| Sources and rules | No Left out or No room | Add both, closed |
| Everywhere | Buttons show to every reader | Show them on the owner's devices only |
| Front page | No text-only lead, no late notice, and stories shorter than the new lengths | Draw them |
