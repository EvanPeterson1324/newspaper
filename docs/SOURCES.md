# Sources

Tested December 31, 2026 and January 1, 2027 with a web reader, not yet from the server that will run this. Post
rates are rough and cover a holiday week. Stage 0 of the build plan tests every one from the server and fills in the
gaps.

## Starting set

| Source | Section | Posts | Text | Images |
|---|---|---|---|---|
| [Pro Football Rumors, Giants](https://www.profootballrumors.com/new-york-giants/feed) | Giants | about 12 a week | Full | Yes |
| [NFL Trade Rumors](https://nfltraderumors.co/feed/) | Giants, Sports | about 14 a day | Full | Yes |
| [Hoops Rumors, Knicks](https://www.hoopsrumors.com/new-york-knicks/feed) | Sports | about 17 a week | Full | Few |
| [MLB Trade Rumors, Yankees](https://www.mlbtraderumors.com/new-york-yankees/feed) | Sports | about 4 a week | Full | None seen |
| [Pro Hockey Rumors, Islanders](https://www.prohockeyrumors.com/new-york-islanders/feed) | Sports | about 5 a week | Full | None |
| [Secret NYC](https://secretnyc.co/feed/) | New York | about 10 a day | Full | Yes |
| [6sqft](https://www.6sqft.com/feed/) | New York | about 4 a day | Full | Yes |
| [Wargamer](https://www.wargamer.com/feed) | TCGs | about 26 a week, 7 of them relevant | Excerpts | Yes |
| [The Pauper Cube](https://thepaupercube.com) | TCGs, cubes | When the cube changes | Full | Not checked |

Three of the four team feeds have few or no images. Their photos have to come from the article page. Secret NYC and NFL
Trade Rumors hold about a day of posts, so they have to be read all week. Wargamer sends excerpts, so the feed reader
fetches its full text.

## Needs a test from the server

| Source | Why it's wanted | What happened |
|---|---|---|
| [PokéBeach](https://www.pokebeach.com/feed) | Pokémon card game news | The feed returned an error each time. Single posts open. |
| [Cube Cobra, Amonkhet cube](https://www.cubecobra.com/cube/rss/61a553188f328b651448ce2c) | Cube changes | Blocks automated readers |
| Big Blue View | Giants analysis | Blocks automated readers |
| The City | City news | Blocks automated readers |
| MTG Rocks | Magic news | Blocks automated readers |
| Gothamist | City news | Sent the reader to a separate gateway |

## Pages to read, not feeds

- [Magic's news page](https://magic.wizards.com/en/news) and [Pokémon's news page](https://www.pokemon.com/us/news),
  for set news.
- [Wizards' site for game stores](https://wpn.wizards.com/en/news), for Magic prerelease and release dates. It posts a
  "dates and details" page for each set.
- A release calendar, as a second check only. One of them still listed Darkhold Destiny's prerelease as
  unannounced after Wizards had posted it.
- NFL.com, for what each team needs to reach the playoffs.

## Not RSS

- **Scores, standings and fixtures.** The team feeds are mostly trades, signings and injuries. ESPN's public feed is the
  first choice: four leagues and no key, but unofficial. The NHL and MLB have their own.
- **The forecast.** The National Weather Service: free, no key, seven days.

## Dropped

- **MTGGoldfish:** works, but posts strategy columns and podcasts rather than set news.
- **Serebii:** no RSS feed, and mostly about Pokémon's games and shows.
- **Reddit:** its subreddit feeds stopped working in November 2026.
