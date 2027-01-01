# Mockups

The pages of a sample issue, dated January 3, 2027. This code is throwaway: it draws designs, and the real site
won't build on it.

| | |
|---|---|
| [Front page](pictures/front-page.png) | [Giants](pictures/giants.png) |
| [Sports, in season](pictures/sports-in-season.png) | [Sports, off-season](pictures/sports-off-season.png) |
| [New York](pictures/new-york.png) | [TCGs](pictures/tcgs.png) |
| [A story](pictures/story.png) | [A story with its sources open](pictures/story-sources.png) |
| [Sources and rules](pictures/sources-and-rules.png) | [Cube report](pictures/cube-report.png) |
| [Front page on a tablet](pictures/front-page-tablet.png) | [Front page on a phone](pictures/front-page-phone.png) |

The clickable version is on the owner's design canvas, **Newspaper layouts** (private):
https://claude.ai/artifact/1L2yY68XSL3XxxpEibrNQ4. It also keeps the ideas that weren't chosen.

## Change one

```
npm install                            # once: the two fonts, for pictures
npm test                               # writes every page to boards/, then presses every control on each
python3 measure.py SiteFront 1440 900  # renders a page, finds overflow, saves a picture in shots/
```

| File | Holds |
|---|---|
| `src/issue.js` | The stories, sources, section colors and dates |
| `src/pages.js` | The pages, their styles and the reader's rules |
| `src/nfl.js` | The NFL part of Sports, in season and off-season |
| `src/parts.js` | The sources panel, shared methods and the page writer |

Then update the canvas: each file in `boards/` goes to `project/<the same name>`. Set a page's height in
`src/pages.js`, and in the canvas's own `canvas.json`, to the `ends` value that `measure.py` prints.
