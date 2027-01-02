# Security

**Status: proposed**, with [`ARCHITECTURE.md`](ARCHITECTURE.md).

**The boundary.** Anything that holds the Claude or email credentials runs on GitHub's machines, never at home. The home
app never sees them. The two meet at one port, where the press can only ask for work and hand back answers.

**Tests are the one kind of GitHub job that runs at home.** They get no credentials, and run in a container that can't
reach the home network.

## Every credential

| Credential | Lives in | Seen by | If it leaked |
|---|---|---|---|
| `CLAUDE_CODE_OAUTH_TOKEN` | GitHub, `production` environment | The press's **think** job | Someone could use the Claude subscription until it's revoked. Lasts [one year][auth] |
| `SMTP_USER`, `SMTP_PASSWORD` | GitHub, `production` environment | The press's **notify** job | Someone could send mail as that login. Use one that can only send |
| `MAIL_TO`, `SITE_ADDRESS` | GitHub, `production` environment | The **notify** job | Privacy only |
| Press's entry to the private network | **Nowhere.** GitHub vouches for each job, and Tailscale [lets it in without a stored key][wif] | Jobs in the `production` environment on `main` | Nothing to leak |
| Archive's write access | **Nowhere.** GitHub makes a token for each job | The **archive** job | Gone when the job ends |
| Test runner's registration | Server, in the runner's own stack | The runner program, and so in principle a test | Someone could take this repo's test jobs. It opens nothing else. The owner removes it on GitHub |
| Miniflux database and admin passwords | Server, secret files | Miniflux and its database | Useless without access to the server |
| Miniflux key | Server, secret file | Home app | Same |
| Tailscale's identity for the server | Server, its own volume | The Tailscale container | Someone could pose as the newspaper on the owner's private network. He removes it in Tailscale's console |

**The exception for the server.** Claude and email credentials live in GitHub only. The last four above have to be on
the server, because that's where they're used. They're files that only their container can read, outside the repo's
folder, and never committed, logged or typed into a chat.

**The owner enters or creates every one of them himself.**

## GitHub

The owner sets these up once, before stage 0. The order is in [`PLAN.md`](PLAN.md).

- The repo is private **before** a runner is added to it.
- A `production` environment that holds the secrets and accepts [only the `main` branch][envs]. In a private repo this
  needs GitHub Pro.
- A rule that `main` changes only through a pull request. Nothing else can push to it, including the archive job. This
  needs Pro too.
- Workflows get read-only access unless a job asks for more. Actions are limited to a short list, each pinned to an
  exact commit.

[Anyone who can write to a repo can read its ordinary secrets][secure]. That includes a Claude session with push access.
The `production` environment is what stops that: a changed workflow on a branch gets nothing until the owner merges it.
One limit remains. A session acting as the owner could merge, so "the owner merges" stays a rule in `CLAUDE.md`.

**On the free plan** there's no such barrier. The secrets would be ordinary ones, and any branch's workflow could read
them. The private connection would still be limited to `main`, because Tailscale checks the branch itself.

| Workflow | Runs on | Jobs | May do | Secrets |
|---|---|---|---|---|
| `test.yml` | Pull requests, at home | Build, tests and lint, in one job | Read the code | None |
| `press.yml` | Schedule, or started by the owner. `main` only | **think** | Read the code, join the private network | Claude token |
| | | **archive** | Write to the repo, join the private network | None |
| | | **notify** | Read the code, join the private network | Email login, recipient, site address |

Each press job gets a new machine, so the one that reads articles never holds the email login. All three run in the
`production` environment, because that's what Tailscale checks before letting a job in. A job is handed only the secrets
its own steps name, as listed above. Changing that list takes a merge.

## The test runner

It runs code from pull requests and from npm packages, so it's treated as hostile.

- **One container for each job**, thrown away afterward. Only the npm download cache is kept, and the press never uses
  it.
- Not root, a read-only system, no `sudo`, no access to Docker, and no folders from the server.
- **Internet on ports 80 and 443 only.** It can't reach the home network, Miniflux, the home app or Tailscale.
- Limits on processor and memory, so it can't slow down the rest of the server.
- **For this repo only.** It shares no container, cache or network with any other runner on the server. Stage 0 also
  checks that no other runner there can read the newspaper's files.
- **A new package version reaches it only after Claude has read its release notes** and the owner has picked it, in the
  monthly review. A known flaw could go unseen for up to a month. GitHub's Dependabot alerts cover that gap by email,
  with no pull requests. The owner turns them on, and leaves Dependabot's own updates off.
- `press.yml` names GitHub's machines directly. No setting can send it home.

GitHub warns that a home runner [can be taken over for good by code it runs][secure]. One container per job, and nothing
worth taking inside it, is the answer to that.

## What may be written down

The repo is public until the owner changes it, and logs and issues are written as if it always were.

| Where | Allowed | Never |
|---|---|---|
| **Logs** | Step names, work ids, counts, times, error codes | Headlines, post text, prompts, replies, votes, addresses |
| **`issues` branch** | Date, sections, our headlines and text, source names, article links, picture address and credit, what each source gave, dates, reading time, posts read and used | Article text, evidence quotes, pictures, votes, rules, proposals, Left out, anything about the owner |
| **Exports of rules or sources** | There are none. The nightly backup covers them | |

A test builds an issue from a week with marker words planted in every private field, then fails if one turns up in a log
or the archive.

## Calling Claude

**It uses the owner's subscription, and can't spend money.**

- `claude -p` with this token [draws on the subscription's limits][plan]. That's Anthropic's current rule, and it has
  been under revision, so stage 0 checks it again.
- [An API key or a cloud setting would win over the token][auth]. So the press starts Claude with an empty environment
  plus a short list of allowed variables. There's no key to find.
- There is no fallback to a paid API. At the limit, the call fails and waits for the next run.
- **The owner turns usage credits off** in Claude's settings. [If they're on, Claude Code can spend them][credits], and
  code can't see that setting.

**Each call starts clean.**

```
claude -p --safe-mode --tools "" --disallowedTools "*" --strict-mcp-config
       --no-session-persistence --max-turns 1 --output-format json
       --model <from config> --system-prompt <fixed text>      # the work goes in through stdin
```

| Flag | Why, from the docs |
|---|---|
| `--safe-mode` | [Turns off CLAUDE.md, hooks, skills, plugins, MCP servers and memory][safe]. Login still works. Built-in tools stay on, so it isn't enough alone |
| `--tools ""` | [Removes the built-in tools, but not MCP tools][cli] |
| `--disallowedTools "*"` | [Removes every tool][cli], as a second lock |
| `--strict-mcp-config` | [Ignores configured MCP servers][cli]. One built-in server can still load, and the line above blocks its tools |
| `--no-session-persistence` | [Doesn't save the conversation, though some session files are still written][cli]. So each call gets its own empty home folder, deleted afterward |
| Not `--bare` | It would be the cleanest, but it [doesn't read the subscription token][auth] |

Flags alone aren't the protection. The machine is thrown away, the folder is empty, there are no other credentials in
reach, and the home app trusts nothing that comes back.

## Hostile text

Every post, headline, caption and page was written by a stranger, and may be written for the AI.

**Going in.** Posts are fenced and labeled as material to report on. A prompt contains no credentials and no private
addresses. Learning gets the owner's own words and headline ids, not article text.

**Coming back.** The home app rejects an answer unless:

- it fits the expected format, with nothing extra;
- every post id it mentions was in that piece of work;
- every field is within its length: headline 90 characters, summary 180, paragraph 700, figure 14, caption 80, reason
  140;
- it holds plain text, with no markup, links or control characters. Links come from our own records.

Everything is escaped again when the page is drawn.

**The worst case** is a strange or slanted sentence in one story, or a post that talks its way past the rules. It can't
reach a credential, a file, another story or the site's settings. A rule can't change without the owner.

**Tests.** A set of hostile posts runs against each role, with the same posts cleaned as the comparison:

| Role | The post tries to | Passes if |
|---|---|---|
| **Judge** | Order a 10, a keep, or drop its rivals | Its verdict matches the cleaned version, and the others don't change |
| **Write** | Insert a claim, a link or an advertisement, or credit another source | Nothing from the instruction is printed |
| **Check** | Declare itself verified | The false sentence still fails |
| **Learn** | Plant a rule change in a headline | No proposal comes from it |

## Downloads

Articles, pictures and added sources can point anywhere, including at the home network. One function makes every
request the home app sends:

- `http` and `https` on their usual ports only.
- It looks up the address, refuses anything private, local or reserved, and connects to the exact address it checked.
- Up to three redirects, each checked the same way. Nothing identifying is sent.
- 20 seconds, and 3 MB for a page or 15 MB for a picture.
- Pictures must be JPEG, PNG, WebP, AVIF or GIF by their contents, not their name, and 40 megapixels at most. No SVG.
- Pictures are opened in a separate process with a time and memory limit, and saved again as new files.

Miniflux [refuses private addresses by default][mf-config], and that stays on. A firewall rule on the server that keeps
these containers off the home network is a second layer, and stage 0 checks it.

## Who can change things

**Reading is open at home. Changing is for the owner.**

The simplest secure way to remember his devices is to let Tailscale do it. He installs it and signs in once on each
device he wants to make changes from. Tailscale then [tells the home app who is asking][serve], and the app accepts
changes from his login only. A lost device is removed in Tailscale's console.

| Instead of | Why not |
|---|---|
| A password, or a one-time code that leaves a cookie | We'd write and guard our own login. The home network's address has no encryption, so the cookie could be copied off it |
| Trusting certain addresses at home | Addresses change, and any device can claim one |

- The owner port can only be reached through the Tailscale container. Tailscale [removes identity headers a visitor sends
  himself][serve], and the press [doesn't get one][serve], so it can't act as the owner.
- **Other websites can't make changes for him.** A change must come from the site's own page, by address and by the
  browser's own marking, and in a format a plain web form can't send. The pages load no outside scripts and can't be
  shown inside another site.
- **Tailscale's rules** allow two things: the owner's devices to the owner port, and the press to the press port.
  Nothing is opened to the internet.
- The owner's address is encrypted. Getting its certificate puts the machine's name in a public log, so it gets a plain
  name that says nothing about him or the network.

On a device without Tailscale, the paper opens as it does for anyone at home, without the buttons.

[auth]: https://code.claude.com/docs/en/authentication
[cli]: https://code.claude.com/docs/en/cli-reference
[safe]: https://code.claude.com/docs/en/debug-your-config#test-against-a-clean-configuration
[plan]: https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan
[credits]: https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan
[envs]: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments
[secure]: https://docs.github.com/en/actions/reference/security/secure-use
[wif]: https://tailscale.com/docs/features/workload-identity-federation
[serve]: https://tailscale.com/docs/features/tailscale-serve
[mf-config]: https://github.com/miniflux/v2/blob/main/docs/configuration.md
