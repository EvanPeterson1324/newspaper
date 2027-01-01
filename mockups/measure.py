"""Renders a mockup page in Chrome and measures it, with the real fonts.

python3 measure.py <page> <widths> <window height>
python3 measure.py SiteFront 1440,820,390 900

Prints where the content ends, how many rows the weather takes and anything that runs past an edge.
Saves each picture in shots/. "day overflow ... day-note" on a phone is hidden text, not a fault.
Needs `npm install` here, `pip install playwright` and Chrome (CHROME, if it is not at /usr/bin/google-chrome).
"""
import base64, json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
name = sys.argv[1]
widths = [int(width) for width in sys.argv[2].split(',')]
height = int(sys.argv[3])
start = sys.argv[4] if len(sys.argv) > 4 else ''
text = (HERE / 'boards' / f'{name}.dc.html').read_text()
b64 = lambda file: base64.b64encode(file.read_bytes()).decode()
F = HERE / 'node_modules' / '@fontsource-variable'
(HERE / 'shots').mkdir(exist_ok=True)
fonts = "@font-face{font-family:Newsreader;font-weight:200 800;src:url(data:font/woff2;base64,%s)}@font-face{font-family:'Hanken Grotesk';font-weight:100 900;src:url(data:font/woff2;base64,%s)}" % (b64(F / 'newsreader/files/newsreader-latin-opsz-normal.woff2'), b64(F / 'hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2'))
css=text[text.index('<style>')+7:text.index('</style>')]
markup=text[text.index('</helmet>')+9:text.index('</x-dc>')]
i=text.index('data-dc-script'); code=text[text.index('>',i)+1:text.index('</script>',i)]
RENDER='''([markup, code, start]) => {
 class DCLogic { constructor(){ this.props={}; } setState(next){ this.state={...this.state,...next}; } }
 const Component = new Function('DCLogic', code + '; return Component;')(DCLogic);
 const c = new Component({}); if (start) c.state = { ...c.state, ...JSON.parse(start) };
 const look=(path,scope)=>path.trim().split('.').reduce((o,k)=>o==null?o:o[k],scope);
 const fill=(t,scope)=>t.replace(/\\{\\{([^}]+)\\}\\}/g,(_,p)=>{const v=look(p,scope);return typeof v==='function'?'':v==null?'':String(v)});
 const one=(t,scope)=>{const m=t.match(/\\{\\{([^}]+)\\}\\}/);return m?look(m[1],scope):undefined};
 const draw=(node,scope,into)=>{ for(const k of [...node.childNodes]){ if(k.nodeType===3){into.append(fill(k.data,scope));continue} if(k.nodeType!==1)continue;
  const n=k.localName; if(n==='sc-if'){ if(one(k.getAttribute('value'),scope)) draw(k,scope,into); continue }
  if(n==='sc-for'){ const as=k.getAttribute('as'); (one(k.getAttribute('list'),scope)||[]).forEach(v=>draw(k,{...scope,[as]:v},into)); continue }
  const e=k.cloneNode(false); for(const a of [...e.attributes]){ if(/^on/i.test(a.name)){e.removeAttribute(a.name);continue} if(a.value.includes('{{')) e.setAttribute(a.name,fill(a.value,scope)); } draw(k,scope,e); into.append(e);} };
 const t=document.createElement('template'); t.innerHTML=markup; document.body.replaceChildren(); draw(t.content,c.renderVals(),document.body); }'''
CHECK='''() => { const W=document.documentElement.clientWidth; const out=[]; for(const e of document.querySelectorAll('body *')){ const r=e.getBoundingClientRect(); if(!r.width||e.closest('.menu')||e.closest('.wide'))continue; if(r.right>W+1) out.push('past edge '+Math.round(r.right-W)+'px: '+e.localName+' '+(e.textContent||'').trim().slice(0,40)); }
 for(const d of document.querySelectorAll('.day')){ const s=getComputedStyle(d), box=d.getBoundingClientRect(), right=box.right; for(const k of d.querySelectorAll('.day-high,.day-name,.day-note,.sky')){ const g=document.createRange(); g.selectNodeContents(k); const r=k.classList.contains('sky')?k.getBoundingClientRect():[...g.getClientRects()].filter(q=>q.width>2).reduce((m,q)=>q.right>m.right?q:m,{right:0}); if(r.right>right+0.5) out.push('day overflow '+(r.right-right).toFixed(1)+'px: '+k.className+' '+k.textContent.slice(0,14)); } }
 const days=[...document.querySelectorAll('.day')].map(d=>Math.round(d.getBoundingClientRect().top)); const h=document.querySelector('.day-high'); const M=document.querySelector('main'); return { ends: M&&Math.round(M.getBoundingClientRect().bottom+34), page: document.body.scrollHeight, rows:new Set(days).size, high:h&&getComputedStyle(h).fontSize, out:[...new Set(out)].slice(0,8) }; }'''
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome')); 
    for w in widths:
        p=b.new_page(viewport={'width':w,'height':height}); p.set_content('<style>'+fonts+css+'</style><body></body>'); p.evaluate(RENDER,[markup,code,start]); p.evaluate('document.fonts.ready'); p.wait_for_timeout(150)
        print(name,w,json.dumps(p.evaluate(CHECK),ensure_ascii=False)); p.screenshot(path=str(HERE / 'shots' / f'{name}-{w}.png')); p.close()
    b.close()
