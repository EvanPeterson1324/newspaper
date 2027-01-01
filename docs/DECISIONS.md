# Decisions

What's settled, as of January 1, 2027. A new decision replaces the old one here.

## The issue

- **Once a week, Sunday morning.** There is no Wednesday issue.
- 10 to 30 minutes to read, never over an hour.
- An interactive site on the owner's own server. No PDF.
- A short notification email says there's a new paper and links to it on the server. It doesn't contain the paper.
- Read on a laptop or desktop, a tablet and a phone.
- Named for the day: **The Sunday Edition**.

## The look

- A newspaper: serif headlines, off-white paper, thin rules, one color per section.
- Headlines expand in place. A story also has its own page.
- Every story in the side columns has a photo.
- A team's logo sits next to its name everywhere. Until the logo files are added, a box with the scoreboard
  letters stands in.
- The Giants section uses the Giants' navy and red, with their logo.

## Front page

- **Weather** for the week at the top. It stays on one line on a tablet or phone and scales with the screen.
- A lead story with three stories on each side.
- **What's coming:** the next four dates in a band across the page. Each has its events, with a time and place
  where one helps. It has no page of its own.
- Six short stories below, three to a row.

## Sections

| Section | In | Left out |
|---|---|---|
| **Giants** | Everything: trades, signings, rumors, injuries, results, standings, analysis | Nothing yet |
| **Sports** | Knicks, Yankees, Islanders: results, standings, completed trades, big signings, long-term injuries. NFL: completed trades, big signings, major league news, and more on the draft as it nears | Rumors, minor moves |
| **New York** | Upcoming events, transit, big projects. Strikes, fare changes and storms when they affect plans | Housing, openings, crime, heated politics |
| **TCGs** | Magic and Pokémon card game news, led by the English sets on the way, with their prerelease and release dates. The two cubes, only in a week when one changes | New card reveals, prices, bans, special products, collecting stories, Pokémon's video games and shows |

How strict the pruning is depends on the section.

### NFL, inside Sports

| In season, kickoff to the Super Bowl | Off-season |
|---|---|
| Games that matter today, and what each decides | The week in one look: a countdown and the biggest move |
| The playoff race | Open jobs |
| Last week's scores | The road to the draft, as a timeline |
| Playoff matchups if they started today | The draft board: who picks, beside the top prospects |
| All 32 teams by wins | Free agents, and where they go |

A player's position goes in a box next to his name.

### Sets ahead

TCGs lists every announced English set in both games, with its prerelease and release dates, soonest first. A date
that hasn't been announced says "Not announced". It's never estimated. Prerelease dates also go in the front page's
What's coming band when they're among the next four dates.

### Cubes

When a cube changes, TCGs carries a short report: an opinion on what the changes do to the cube, pictures of the
key cards only, and a link to the full list. In any other week the cubes aren't mentioned.

## Sources, rules and feedback

- One page, **Sources and rules**, shows which sources fed which stories, as a map.
- Sources open in a separate panel, never inside the story. There the owner can use a source more, use it less,
  stop it or add a new one.
- Like or dislike any story, with an optional reason.
- The AI proposes rule changes from that feedback. Nothing changes until the owner accepts.
- Rules are plain sentences he can rewrite on the page or in chat.

## How it's built

Chosen January 1, 2027. The design around them is in [`ARCHITECTURE.md`](ARCHITECTURE.md), which is proposed until
its pull request is merged.

- **Ready by 7 a.m. on Sunday.**
- **Miniflux** reads the feeds.
- **A GitHub Action builds the issue**, on a runner on the owner's server. Articles stay on the server.
- **Secrets live in GitHub's Actions secrets** and nowhere else. They're never in a file, a commit or a log.
- **The repo becomes private** before the runner is added.
- **Finished issues are saved in this repo.**
- **AI does most of the pruning.** Code only drops what's certain.
- **Plain server pages** for the site, with no framework.
- Claude runs on the owner's subscription, called the way his other project does it.

## Open

See "Still to settle" in [`ARCHITECTURE.md`](ARCHITECTURE.md), and the untested sources in
[`SOURCES.md`](SOURCES.md).
