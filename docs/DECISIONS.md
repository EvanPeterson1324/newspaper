# Decisions

What's settled, as of January 2, 2027. A new decision replaces the old one here. What's proposed and waiting for the
owner is at the end, and isn't settled.

## The issue

- **Once a week, Sunday morning.** There is no Wednesday issue.
- **7 a.m. New York time is a target.** A late issue is fine. The last one stays up until the new one is ready.
- 10 to 30 minutes to read, never over an hour.
- An interactive site on the owner's own server. No PDF.
- A short notification email says there's a new paper and links to it on the server. It doesn't contain the paper.
- Read on a laptop or desktop, a tablet and a phone.
- Named for the day: **The Sunday Edition**.

## The look

- A newspaper: serif headlines, off-white paper, thin rules, one color per section.
- Headlines expand in place. A story also has its own page.
- Every story in the side columns has a photo. With too few photos, the columns get shorter. Only the lead can be
  text-only.
- Every summary names its sources on the page. The details stay in the separate panel.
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
- Rules are plain sentences he can rewrite on the page, and later in chat.
- **Anyone on the home network can read. Only the owner can change anything,** and his devices are remembered.

## How it's built

- **Miniflux** reads the feeds, hourly, on the home server.
- **Claude runs on the owner's subscription.** Never an API key, and never a paid fallback.
- **Claude and email credentials live in GitHub's Actions secrets**, never in a file, a commit or a log. Passwords that
  only work on the server may live there, if they're stored securely and only their own program can read them.
- **Build and tests run on the home server** for every pull request, so they use no GitHub minutes (January 2). That's
  the only runner at home, and it gets no secrets.
- **The repo is private** (January 2). A home runner isn't safe on a public one. The owner makes the switch himself.
- **No Dependabot** (January 2). Claude reviews what needs updating near the end of each month and reports it. The owner
  picks.
- **Nothing with the Claude or email credentials runs at home.** This replaces the January 1 decision to use a home
  runner for the whole press.
- **AI does most of the pruning.** Code only drops what's certain.
- **Finished issues are saved in this repo.**
- **Plain server pages** for the site, with no framework.
- **A problem gets an email.** There's no elaborate monitoring.

## Proposed, waiting for the owner

These come from the design's revision. Approving its pull request settles them.

| Proposal | Replaces |
|---|---|
| The press runs on GitHub's own machines, and connects to one port at home through Tailscale | The runner at home |
| **Article text and feedback pass through GitHub's machine** while a job runs | "Articles stay on the server" |
| **GitHub Pro**, so only `main` can use the secrets. The free plan works without that barrier | The free plan |
| The home app is updated by hand, and the press checks that the versions match | Nothing. The design didn't say |
| The owner's devices are remembered by Tailscale | No login at all |
| Stories get longer: lead 250 to 350 words, major 140 to 200, small 60 to 90 | The mockups, which take about 5 minutes to read |
| Likes, source settings and editing rules by hand come before launch. Learning from feedback comes right after it. NFL views, cube reports and team logos are separate extras | One list of stages |

The reasons are in [`ARCHITECTURE.md`](ARCHITECTURE.md). Sources that still need a test are in
[`SOURCES.md`](SOURCES.md).
