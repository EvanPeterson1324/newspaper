// Parts every page shares: size marks, the sources panel, the shared methods and the function that writes a page.
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'boards');

const { DATA } = require('./issue.js');

// Methods every page shares. `this.site()` returns the values the sources panel reads.
// A source can feed more than one section: its own, and any whose stories it helped to write (`feeds`).
const METHODS = String.raw`
  deco(story) {
    const topic = TOPICS[story.topic];
    const mark = MARKS[story.size];
    const vote = this.state.votes[story.id];
    return { ...story, onFill: topic.onFill || '#17181c', fill: topic.fill, tint: topic.tint, ink: topic.ink, topicName: topic.name, topicShort: topic.short,
      mark: mark.d, markLabel: mark.label, open: () => this.setState({ story: story.id, panel: null, note: '' }),
      sources: () => this.setState({ panel: { story: story.id, topic: story.topic }, note: '' }),
      sourceCount: story.from.length === 1 ? '1 source' : story.from.length + ' sources',
      liked: vote === 'like', disliked: vote === 'dislike' };
  }
  vote(id, value) {
    const now = this.state.votes[id] === value ? null : value;
    this.setState({ votes: { ...this.state.votes, [id]: now } });
  }
  addSource(topic, name) {
    const clean = (name || '').trim();
    if (!clean) { this.setState({ note: 'Type a feed or site address first.' }); return; }
    const list = this.state.added[topic] || [];
    if (list.includes(clean)) { this.setState({ note: clean + ' is already on trial.' }); return; }
    this.setState({ added: { ...this.state.added, [topic]: [...list, clean] }, draft: '', note: clean + ' is on trial for ' + TOPICS[topic].name + ', at two stories an issue at most.' });
  }
  sourceCard(entry, topicId) {
    const source = SOURCES[entry.id];
    const vote = this.state.sourceVotes[topicId + entry.id];
    const cast = (value) => () => this.setState({ sourceVotes: { ...this.state.sourceVotes, [topicId + entry.id]: vote === value ? null : value },
      note: vote === value ? 'Feedback removed.' : source.name + ': ' + { more: 'you’ll see more of it', less: 'you’ll see less of it', stop: 'it stops feeding ' + TOPICS[topicId].name }[value] + ' from the next issue.' });
    const look = (value) => vote === value ? { bg: '#17181c', fg: '#ffffff' } : { bg: '#ffffff', fg: '#17181c' };
    return { name: source.name, kind: source.kind, gave: entry.gave || [],
      count: source.read ? source.used + ' of ' + source.read + ' posts used this issue' : 'Checked for every issue',
      share: source.read ? Math.max(2, Math.round(100 * source.used / source.read)) + '%' : '100%', fill: TOPICS[topicId].fill,
      more: cast('more'), less: cast('less'), stop: cast('stop'), moreLook: look('more'), lessLook: look('less'), stopLook: look('stop'),
      moreOn: vote === 'more', lessOn: vote === 'less', stopOn: vote === 'stop' };
  }
  site() {
    const state = this.state;
    const current = state.story ? this.deco(byId(state.story)) : null;
    const order = STORIES.map((story) => story.id);
    const nextId = current ? order[(order.indexOf(current.id) + 1) % order.length] : order[0];
    const read = current || this.deco(STORIES[0]);
    const vote = state.votes[read.id];
    const reasons = ['Wrong topic', 'Too shallow', 'Already knew it', 'Just a rumor'].map((label) => ({ label, on: state.reasons[read.id] === label,
      bg: state.reasons[read.id] === label ? '#17181c' : '#ffffff', fg: state.reasons[read.id] === label ? '#ffffff' : '#17181c',
      pick: () => this.setState({ reasons: { ...state.reasons, [read.id]: label } }) }));
    const target = state.panel || { topic: 'giants' };
    const topic = TOPICS[target.topic];
    const story = target.story ? byId(target.story) : null;
    const feeding = story ? story.from : Object.keys(SOURCES).filter((id) => feeds(id, topic.id)).map((id) => ({ id }));
    const used = feeding.map((entry) => entry.id);
    const others = Object.keys(SOURCES).filter((id) => feeds(id, topic.id) && !used.includes(id)).map((id) => ({ name: SOURCES[id].name, note: SOURCES[id].read ? SOURCES[id].used + ' of ' + SOURCES[id].read + ' posts used' : SOURCES[id].kind }));
    const added = (state.added[topic.id] || []).map((name) => ({ name }));
    return {
      reading: Boolean(current), read: { ...read, bodyText: read.body.map((text) => ({ text })) }, reasons,
      like: () => this.vote(read.id, 'like'), dislike: () => this.vote(read.id, 'dislike'),
      likeBg: vote === 'like' ? '#17181c' : '#ffffff', likeFg: vote === 'like' ? '#ffffff' : '#17181c',
      dislikeBg: vote === 'dislike' ? '#17181c' : '#ffffff', dislikeFg: vote === 'dislike' ? '#ffffff' : '#17181c', disliked: vote === 'dislike',
      closeStory: () => this.setState({ story: null, panel: null }), nextStory: () => this.setState({ story: nextId, panel: null }), nextTitle: byId(nextId).title,
      panel: { open: Boolean(state.panel), heading: story ? story.title : topic.name, about: story ? 'What each source added to this story' : 'Everything feeding this topic',
        fill: topic.fill, onFill: topic.onFill || '#17181c', topicName: topic.name, items: feeding.map((entry) => this.sourceCard(entry, topic.id)),
        disagree: story && story.disagree ? story.disagree : '', hasDisagree: Boolean(story && story.disagree),
        others, hasOthers: others.length > 0, added, hasAdded: added.length > 0,
        suggestions: SUGGESTED[topic.id].map((item) => ({ ...item, on: (state.added[topic.id] || []).includes(item.name), off: !(state.added[topic.id] || []).includes(item.name), add: () => this.addSource(topic.id, item.name) })),
        close: () => this.setState({ panel: null }), note: state.note, hasNote: Boolean(state.note) },
      draft: state.draft, setDraft: (event) => this.setState({ draft: event.target.value }), submitDraft: () => this.addSource(topic.id, state.draft),
      closed: !state.panel
    };
  }
`;

const mark = (item, size = 16, fill = '#17181c') => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" role="img" aria-label="{{ ${item}.markLabel }}" style="flex: none"><path d="{{ ${item}.mark }}" fill="${fill}"></path></svg>`;

const KEY = (color = '#17181c') => `<div style="display: flex; gap: 18px; align-items: center; font-size: 15px; flex-wrap: wrap">
<span style="display: flex; gap: 6px; align-items: center"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0.8 L10.2 5.6 L15.4 6.2 L11.5 9.7 L12.6 14.9 L8 12.2 L3.4 14.9 L4.5 9.7 L0.6 6.2 L5.8 5.6 Z" fill="${color}"></path></svg>Lead</span>
<span style="display: flex; gap: 6px; align-items: center"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 L15 8 L8 15 L1 8 Z" fill="${color}"></path></svg>Major</span>
<span style="display: flex; gap: 6px; align-items: center"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="${color}"></circle></svg>Small</span>
</div>`;

const BUTTON = 'min-height: 44px; padding: 0 16px; border: 1px solid #17181c; border-radius: 2px; font: inherit; font-size: 16px; cursor: pointer';

// The separate sources panel. It slides over the right edge and never sits inside the story.
const PANEL_INNER = `<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; background: {{ panel.fill }}; color: {{ panel.onFill }}; padding: 22px 24px 20px">
<div style="display: flex; flex-direction: column; gap: 4px"><div style="font-size: 15px">{{ panel.about }}</div><h2 style="margin: 0; font-size: 23px; line-height: 1.15; font-weight: 700; text-wrap: balance">{{ panel.heading }}</h2></div>
<button onClick="{{ panel.close }}" aria-label="Close sources" style="width: 44px; height: 44px; flex: none; border: 1px solid {{ panel.onFill }}; border-radius: 2px; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2 L14 14 M14 2 L2 14" stroke="{{ panel.onFill }}" stroke-width="2" fill="none"></path></svg></button>
</div>
<div style="padding: 18px 24px 28px; display: flex; flex-direction: column; gap: 18px">
<sc-if value="{{ panel.hasNote }}" hint-placeholder-val="{{ false }}"><div role="status" style="background: #17181c; color: #ffffff; padding: 11px 14px; border-radius: 2px; font-size: 15px; line-height: 1.4">{{ panel.note }}</div></sc-if>
<sc-if value="{{ panel.hasDisagree }}" hint-placeholder-val="{{ false }}"><div style="border: 2px solid #17181c; padding: 11px 14px; border-radius: 2px; font-size: 15px; line-height: 1.4"><strong>These sources disagree.</strong> {{ panel.disagree }}</div></sc-if>
<sc-for list="{{ panel.items }}" as="src" hint-placeholder-count="2">
<div style="border-bottom: 1px solid #c9cbd3; padding-bottom: 16px; display: flex; flex-direction: column; gap: 9px">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px"><strong style="font-size: 18px">{{ src.name }}</strong><span style="font-size: 14px">{{ src.kind }}</span></div>
<div style="height: 8px; background: #e6e7ec; border-radius: 4px; overflow: hidden"><div style="height: 8px; width: {{ src.share }}; background: {{ src.fill }}"></div></div>
<div style="font-size: 15px">{{ src.count }}</div>
<ul style="margin: 0; padding-left: 18px; font-size: 16px; line-height: 1.4"><sc-for list="{{ src.gave }}" as="fact" hint-placeholder-count="2"><li>{{ fact }}</li></sc-for></ul>
<div style="display: flex; gap: 8px; flex-wrap: wrap">
<button onClick="{{ src.more }}" aria-pressed="{{ src.moreOn }}" style="${BUTTON}; background: {{ src.moreLook.bg }}; color: {{ src.moreLook.fg }}">Use more</button>
<button onClick="{{ src.less }}" aria-pressed="{{ src.lessOn }}" style="${BUTTON}; background: {{ src.lessLook.bg }}; color: {{ src.lessLook.fg }}">Use less</button>
<button onClick="{{ src.stop }}" aria-pressed="{{ src.stopOn }}" style="${BUTTON}; background: {{ src.stopLook.bg }}; color: {{ src.stopLook.fg }}">Stop using</button>
</div></div>
</sc-for>
<sc-if value="{{ panel.hasOthers }}" hint-placeholder-val="{{ false }}"><div style="display: flex; flex-direction: column; gap: 6px; font-size: 15px"><strong style="font-size: 16px">Also feeding {{ panel.topicName }}</strong>
<sc-for list="{{ panel.others }}" as="other" hint-placeholder-count="1"><div style="display: flex; justify-content: space-between; gap: 12px"><span>{{ other.name }}</span><span>{{ other.note }}</span></div></sc-for></div></sc-if>
<div style="display: flex; flex-direction: column; gap: 10px"><strong style="font-size: 18px">Add a source to {{ panel.topicName }}</strong>
<sc-if value="{{ panel.hasAdded }}" hint-placeholder-val="{{ false }}"><div style="display: flex; flex-direction: column; gap: 4px"><sc-for list="{{ panel.added }}" as="extra" hint-placeholder-count="1"><div style="display: flex; justify-content: space-between; gap: 12px; background: {{ panel.fill }}; color: {{ panel.onFill }}; padding: 9px 12px; border-radius: 2px; font-size: 16px"><strong>{{ extra.name }}</strong><span>On trial</span></div></sc-for></div></sc-if>
<label for="new-source" style="font-size: 15px">Feed or site address</label>
<div style="display: flex; gap: 8px"><input id="new-source" value="{{ draft }}" onChange="{{ setDraft }}" placeholder="example.com/feed" style="flex: 1; min-width: 0; min-height: 44px; box-sizing: border-box; border: 1px solid #6b6e7a; border-radius: 2px; padding: 0 12px; font: inherit; font-size: 16px; background: #ffffff; color: #17181c">
<button onClick="{{ submitDraft }}" style="${BUTTON}; background: #17181c; color: #ffffff">Add</button></div>
<sc-for list="{{ panel.suggestions }}" as="idea" hint-placeholder-count="1"><div style="display: flex; justify-content: space-between; align-items: center; gap: 14px; border-top: 1px solid #c9cbd3; padding-top: 10px"><div style="font-size: 15px; line-height: 1.38"><strong style="font-size: 16px">{{ idea.name }}</strong><br>{{ idea.why }}</div>
<sc-if value="{{ idea.off }}" hint-placeholder-val="{{ true }}"><button onClick="{{ idea.add }}" style="${BUTTON}; background: #ffffff; color: #17181c; flex: none">Try it</button></sc-if><sc-if value="{{ idea.on }}" hint-placeholder-val="{{ false }}"><span style="font-size: 15px; flex: none">On trial</span></sc-if></div></sc-for>
</div></div>`;

const PANEL = `<sc-if value="{{ panel.open }}" hint-placeholder-val="{{ false }}">
<aside aria-label="Sources" style="position: fixed; top: 0; right: 0; bottom: 0; width: min(440px, 100%); box-sizing: border-box; background: #fbfbf9; color: #17181c; overflow-y: auto; z-index: 50; box-shadow: -12px 0 40px rgba(0, 0, 0, 0.28); font-family: 'Hanken Grotesk', Helvetica, Arial, sans-serif; font-size: 16px; line-height: 1.4">
${PANEL_INNER}
</aside></sc-if>`;

// A month and its day, or a run of days, stay on one line.
const DATES = /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d+( to \d+)?\b/g;

/** Writes one page as a complete artboard file, with the sources panel at its <!--SITE--> mark. */
function board({ file, title, fonts, css = '', markup, state = '{}', methods = '', vals, height }) {
  const families = [...new Set([...fonts, 'Hanken+Grotesk:wght@400;600;700;800'])].map((name) => 'family=' + name).join('&');
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=swap">
<style>
body{margin:0}
a{color:#17181c}a:hover{color:#664800}
button:focus-visible,input:focus-visible{outline:3px solid #2b6de8;outline-offset:2px}
@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
${css}
</style>
</helmet>
${markup}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${height}}}'>
${DATA.trim()}
class Component extends DCLogic {
  state = { ...SITE_STATE, ...(${state}) };
${METHODS}
${methods}
  renderVals() {
    const site = this.site();
    const all = STORIES.map((story) => this.deco(story));
    const state = this.state;
    return { ...site, ...(${vals}) };
  }
}
</script>
</body>
</html>
`;
  if (!html.includes('<!--SITE-->')) throw new Error(file + ' has no <!--SITE--> slot');
  const done = html.replace('<!--SITE-->', () => '\n' + PANEL + '\n').replace(DATES, (date) => date.replaceAll(' ', '\u00a0'));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, file), done);
  return { file, title, height };
}

module.exports = { board, mark, KEY, OUT };
