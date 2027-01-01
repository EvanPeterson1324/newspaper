// Builds every page, then runs each one's logic without a browser: every hole must resolve and every control must work.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { OUT } = require('./src/parts.js');
const made = require('./src/pages.js');

const lookup = (scope, name) => name.split('.').reduce((value, key) => (value === undefined || value === null ? undefined : value[key]), scope);

/** Walks the template with real values, and collects the holes that resolve to nothing. */
function walk(nodes, scope, missing, handlers) {
  for (const node of nodes) {
    if (node.tag === 'sc-for') {
      const list = lookup(scope, node.attrs.list.replace(/[{} ]/g, ''));
      if (!Array.isArray(list)) { missing.add('list ' + node.attrs.list); continue; }
      list.forEach((item, index) => walk(node.children, { ...scope, [node.attrs.as]: item, $index: index }, missing, handlers));
      continue;
    }
    if (node.tag === 'sc-if') {
      const value = lookup(scope, node.attrs.value.replace(/[{} ]/g, ''));
      if (value === undefined) missing.add('if ' + node.attrs.value);
      if (value) walk(node.children, scope, missing, handlers);
      continue;
    }
    for (const [name, raw] of Object.entries(node.attrs || {})) {
      for (const [, hole] of raw.matchAll(/\{\{\s*([^}\s]+)\s*\}\}/g)) {
        const value = lookup(scope, hole);
        if (value === undefined) missing.add(name + '=' + hole);
        if (/^on[A-Z]/.test(name) && typeof value === 'function') handlers.push({ hole, name, value });
      }
    }
    for (const [, hole] of (node.text || '').matchAll(/\{\{\s*([^}\s]+)\s*\}\}/g)) if (lookup(scope, hole) === undefined) missing.add('text ' + hole);
    walk(node.children || [], scope, missing, handlers);
  }
}

/** A small strict parser: it also reports tags that do not close. */
function parse(html) {
  const root = { tag: 'root', children: [] }; const stack = [root];
  const empty = new Set(['br', 'input', 'img', 'link', 'meta']);
  for (const [whole, close, tag, attrs] of html.matchAll(/<(\/?)([a-z][a-z0-9-]*)((?:\s+[^\s=>]+(?:="[^"]*")?)*)\s*\/?>|[^<]+|<!--[\s\S]*?-->/gi)) {
    if (!tag) { if (!whole.startsWith('<!--')) stack[stack.length - 1].children.push({ tag: '#text', text: whole, children: [] }); continue; }
    if (close) { const open = stack.pop(); if (open.tag !== tag) throw new Error(`</${tag}> closes <${open.tag}>`); continue; }
    const node = { tag, attrs: Object.fromEntries([...attrs.matchAll(/([^\s=]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])), children: [] };
    stack[stack.length - 1].children.push(node);
    if (!empty.has(tag)) stack.push(node);
  }
  if (stack.length !== 1) throw new Error('unclosed: ' + stack.map((node) => node.tag).join(' > '));
  return root.children;
}

let failed = 0;
for (const { file, title } of made) {
  const text = fs.readFileSync(path.join(OUT, file), 'utf8');
  const template = parse(text.match(/<\/helmet>([\s\S]*?)<\/x-dc>/)[1]);
  const script = text.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
  const context = vm.createContext({ console });
  const Component = vm.runInContext(`class DCLogic { constructor(props) { this.props = props || {}; } setState(next) { this.state = { ...this.state, ...next }; } }\n${script}\nComponent`, context);
  const missing = new Set(); let clicks = 0;
  const start = new Component({}); const first = [];
  walk(template, start.renderVals(), missing, first);
  // Press every control from the start, then every control on the screen that follows.
  first.forEach((_, index) => {
    const page = new Component({}); let handlers = [];
    walk(template, page.renderVals(), missing, handlers);
    handlers[index].value({ target: { value: '9' } }); clicks += 1;
    handlers = []; walk(template, page.renderVals(), missing, handlers);
    const saved = page.state;
    handlers.forEach((handler) => { page.state = saved; handler.value({ target: { value: '20' } }); clicks += 1; walk(template, page.renderVals(), missing, []); });
  });
  if (missing.size) failed += 1;
  console.log(title.padEnd(32), `${(text.length / 1024).toFixed(0)} KB`, `${clicks} presses`, missing.size ? 'MISSING ' + [...missing].join(', ') : 'ok');
}
process.exitCode = failed ? 1 : 0;
