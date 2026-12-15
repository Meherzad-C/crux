# Prompt: standalone, illustrated chapter-by-chapter book summary

> **How to use:** attach the book's PDF, paste everything below (from "SETTINGS" down), adjust the settings if you like, and send. The appendices contain proven helper code; keep them in the prompt.

---

## SETTINGS (edit as needed)

- **Target length:** about **7 pages per chapter on average** (1 page ≈ 500 words, so ~3,200–3,800 words of prose plus figures). Scale each chapter to its density: light chapters ~2,000 words, the densest ~4,500. **Hard ceiling: 5,000 words per chapter.** If a chapter wants more, cut to the ceiling and mention it in the report.
- **Checkpoints:** `after-each-part`. Publish after every Part (or every ~4 chapters if the book has no Parts), report, and ask before continuing. Change to `none` to run straight through, or `sample-first` to write Chapter 1 only and wait for feedback.
- **Format:** one web-page artifact (claude.ai artifact) with a chapter rail. No Word, PDF or Markdown files unless I ask.
- **Extras:** Part introductions folded into the first chapter of each Part; no glossary; no "modern updates" notes unless I ask.

---

## THE TASK

Read the attached book in full and write a **summary of every chapter** that:

1. **Stands on its own.** Someone who has never read the book should understand almost every core concept: define every term at first use, explain the reasoning behind each number and claim, and replace "see Chapter N" with a one-line refresher.
2. **Follows the author's voice, but in my own words.** Match the register (for a technical book: plain-spoken, concrete example before abstraction, honest about trade-offs, dry humour), keep the author's memorable running examples, and never copy sentences. **At most one short quotation (under 15 words) per chapter; paraphrase everything else**, including epigraphs, famous quotes the author cites, and code listings (write your own equivalent examples instead). No song lyrics ever. Where the author writes in the first person or gives opinions, present them as the author's ("Kleppmann argues…").
3. **Has the important diagrams only**: 3–5 per chapter, redrawn as my own illustrations (never cropped images from the PDF), often clearer than the original (e.g. a step-by-step or interactive version of a static figure). **This range follows the book:** when the book itself teaches mainly through diagrams (architecture walk-throughs, many figures per chapter), raise the count to suit it, about 5–8 for the heaviest chapters; otherwise keep 3–5. Never add figures just to hit a number, and say in the plan table when a chapter goes above 5.
4. **Has at least one interactive figure per chapter** (simulator, slider, toggle, stepper, calculator, live encoder). These were the most valued part of past runs. Each must teach the chapter's core mechanism, start in a meaningful state, and show a result that changes visibly.

---

## WORKFLOW (follow in order)

### 0. Kick-off: scan and state the plan, then start
- Read the first ~20 PDF pages as images (cover, table of contents, preface) to get structure and page offset (book page N = PDF page N + offset).
- Post a short plan table: chapter, book pages, density (light/medium/dense), target words, planned figures (mark the interactive one). Then **start immediately**. Don't wait for approval unless the setting is `sample-first`.

### 1. Extract text cheaply
- Use `pdftotext -enc UTF-8 -f <first> -l <last> book.pdf chNN.txt` (or PyMuPDF) per chapter into the scratchpad, skipping the reference lists at chapter ends. Only look at PDF pages as images when a figure must be understood.
- Find boundaries with `grep -n "^CHAPTER\|^Summary$\|^References$\|^PART"`.

### 2. Per chapter: read, then immediately save its parts
- Read each chapter's text in full (in 2–3 chunks of ~120–180 lines; long files exceed one read).
- **Write the chapter at once into two files before reading the next chapter**: `parts/chN.html` (the `<section>`) and `parts/chN.js` (its figures, wrapped in `{ … }`). Saving per chapter means context compaction can never lose work.
- Never re-read finished chapters; never draft in chat.

### 3. Assemble, verify, publish (per checkpoint)
- Use a Python script to splice each `parts/chN.html` before `</main>` and each `parts/chN.js` as its own `<script>` before `</body>`, turn the rail's "soon" item into a link, and add any new CSS. Back up the page first. Assert every string replacement matched exactly once.
- **Verify in the browser preview** (see the QA checklist), fix, then publish with `publish_files` (republish with `slug` + `base_version`). Report word counts per chapter (strip `<svg>` and tags, then count).

---

## PAGE ARCHITECTURE (one HTML file, grows chapter by chapter)

- **Look:** a field-guide feel. White ground, near-black ink, one dominant accent taken from the book's cover (it was O'Reilly crimson `#b5122e`, dark mode `#ff6175`), a slate-blue support colour, a pale surface for nodes and panels. Condensed display font for headings (Barlow Condensed), a serif for reading (Source Serif 4, 17px), a sans for labels and UI (Barlow). Must read well in light, dark, and no theme (`light-dark()` CSS variables, `:root[data-theme=…]` overrides).
- **Chapter rail:** sticky left column on screens ≥1100px listing every chapter grouped by Part. Unwritten chapters show "soon". It collapses to a horizontal chip row on narrow screens.
- **Routing:** every chapter is `<section class="chapter" id="chN">`. Only `.chapter.on` displays. Hash routing (`#ch5`, or any element id inside a chapter) shows the right chapter and scrolls. (Routing code is in Appendix C.)
- **Each chapter section contains, in order:**
  1. A crimson **band**: "Part X · Name" kicker, an h1 with a small "Chapter N" line, a one-paragraph lead (the chapter's thesis), "About N minutes to read · N figures".
  2. A **hero figure** (`.plate`), the one graphic that sums up the chapter, with a "Figure 1." caption that states the point.
  3. A pill **section nav** (`.toc`) of in-chapter anchors, ids prefixed `cN-`.
  4. Sections: `h2` that states a point, a muted one-line `.sub` under it, then short paragraphs, lists, `.note` callouts, `.trio` definition cards and `.cmp` comparison tables (wrapped in `.scroll`) as fits.
  5. An **"If you remember nothing else"** box (`.remember`, 5–7 bullets).
  6. A **"Next, Chapter N+1:"** one-liner (the last chapter instead links back to Chapter 1).
  7. A **footer**: "A standalone summary of Chapter N of *Title* by Author (Publisher, edition, year), written in new words with redrawn diagrams", plus notes like "Figure 3 is a simulation".
- Every `<figure>` gets a `<figcaption>` beginning "**Figure N.**" that states what to notice. Every diagram `<svg>` has `role="img"` and a descriptive `aria-label`.
- Keep `<meta name="claude:search">` updated as chapters are added.

---

## DIAGRAM RULES (consistency was an explicit requirement)

Hand-placed SVG coordinates produced overflowing text and uneven arrows, so **all box-and-arrow diagrams go through the shared helpers** in Appendices A and B:

- `window.drawDiagram(svgId, spec)`: nodes `box | store (cylinder) | actor (circle, initial or person glyph) | ext (dashed)`, optional `hl:1` red outline; groups (dashed frames with a label); edges that leave and enter sides `l r t b` with offsets `fo`/`tO`, **orthogonal routing only** (straight, L or Z with `mid`), rounded corners, one arrowhead style, `r:1` for red (the costly or important path), `na:1` for no arrowhead; labels placed by rule (above horizontal runs, beside vertical ones, `ls:'l'|'b'`, `seg` to choose the segment); free `notes`. Boxes auto-widen to fit their longest label line (sized for a wide fallback font, `CW=7.4px/char`).
- `window.drawSeq(svgId, spec)`: sequence diagrams (lanes, horizontal messages, marks on lanes, notes), for protocols and timelines.
- **Colour meaning is fixed:** ink = normal flow, red = cost, risk or the point of the figure, blue = secondary series, dashed = external or optional.
- Wide diagrams sit in `.scroll` (min-width 680px) so text never shrinks below ~11px on phones. Custom figures (charts, timelines) use the same classes (`.nd`, `.e`, `.el`, `.nl`) and `viewBox` sizing; live charts redraw with a `ResizeObserver`.
- Before placing a label, check it physically fits: segment length ≥ label chars × 6.8px; otherwise move it to a `note`, change `seg`, or widen the layout.

---

## INTERACTIVE FIGURE PATTERNS THAT WORKED

Simulators with step buttons (LSM-tree writes/flush/compact; race-condition stepper comparing isolation levels), sliders with a live verdict (quorum n/w/r; timeout vs false-alarm rate; write-path/read-path boundary), toggles between two states of one diagram (linearizable vs violation; 2PC normal vs coordinator crash), live calculators on editable input (byte size of a record in 5 encodings, verified against the book's numbers), and choosers (join-strategy picker). Style controls consistently: 44px buttons with `aria-pressed`, range inputs with the accent colour, a `.lsm-log`-style live text line (`aria-live="polite"`) explaining each state.

If the book gives exact numbers for a mechanism, **make the interactive reproduce them** (e.g. a "Try the book's example" button) and check it in the preview.

---

## QA CHECKLIST (run before every publish)

1. **Script syntax:** in the preview, run `new Function(script.text)` on every `<script>`. A single `SyntaxError` blanks every figure. (A past bug: two `const txt` declarations in one block.) Keep each chapter's script in its own `{ … }` block; only the helpers live on `window`.
2. **Overlap check on every chapter:** toggle each `.chapter` on in turn and run the checker in Appendix D. It must report **zero** issues (text outside the viewBox, text overlapping text, text crossing a shape it isn't inside). Also run it after clicking each interactive state that redraws an SVG.
3. **Visual spot-check:** emulate 760×640 and screenshot 2–3 new figures (scroll them into view with JS). Look for cramped labels, empty regions and chips truncating text. Reset the viewport to desktop afterwards.
4. **Interactives:** click through programmatically and assert the expected output text.
5. **Copy hygiene:** no direct quotations over 15 words, no JSX-isms like `{'{'}` in HTML, no leftover "soon" for written chapters.
6. Hash navigation can't be tested in the preview (it's a `data:` URL, so the console shows "Not allowed to navigate top frame"); that error is expected. Toggle `.on` classes directly instead.

---

## REPORTING (after each publish)

A short summary: a table of chapter → words (≈ pages) → interactive → other diagrams; anything over target and why; QA results (labels checked, issues found and fixed); anything not verified. Then **one** closing question (e.g. "Shall I go ahead with Part II?"), or none if nothing is pending.

---

## APPENDIX A: diagram helper (place once, in the main `<script>` block)

```js
/* ---------- Diagram system: one grid, one arrow, orthogonal routing ----------
   nodes: box | store | actor | ext ; edges leave/enter a side (l r t b), optional offsets.
   Boxes widen to fit their label; labels sit above horizontal runs or beside vertical ones. */
const RY=7,AR=18,CW=7.4;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const txt=(x,y,s,cls,anchor='middle')=>{
  const L=String(s).split('\n'),y0=y-(L.length-1)*7.5;
  return `<text class="${cls}" x="${x}" y="${y0}" text-anchor="${anchor}">`+L.map((l,i)=>`<tspan x="${x}" dy="${i?15:0}">${esc(l)}</tspan>`).join('')+'</text>';
};
const drawDiagram=(id,spec)=>{
  const svg=document.getElementById(id);if(!svg)return;
  svg.setAttribute('viewBox',`0 0 ${spec.w} ${spec.h}`);
  const N={},out=[],labels=[];
  out.push(`<defs>${['a','r'].map(k=>`<marker id="${id}-${k}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(${k==='r'?'--red':'--ink'})"/></marker>`).join('')}</defs>`);
  (spec.groups||[]).forEach(g=>{
    out.push(`<rect class="grp" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="12"/>`);
    if(g.label)labels.push(txt(g.lx??g.x+16,g.ly??g.y+24,g.label,'gl',g.la||'start'));
  });
  spec.nodes.forEach(n=>{
    n.kind=n.kind||'box';
    if(n.kind!=='actor'){const m=Math.max(...n.label.split('\n').map(l=>l.length));n.w=Math.max(n.w||0,Math.ceil(m*CW+28));}
    N[n.id]=n;
  });
  const bnd=n=>n.kind==='actor'?{l:n.x-AR,r:n.x+AR,t:n.y-AR,b:n.y+AR}
    :{l:n.x-n.w/2,r:n.x+n.w/2,t:n.y-n.h/2-(n.kind==='store'?RY:0),b:n.y+n.h/2+(n.kind==='store'?RY:0)};
  const anc=(n,s,o=0)=>{const B=bnd(n);return s==='l'?[B.l,n.y+o]:s==='r'?[B.r,n.y+o]:s==='t'?[n.x+o,B.t]:[n.x+o,B.b];};
  spec.nodes.forEach(n=>{
    if(n.kind==='box'||n.kind==='ext'){
      out.push(`<rect class="${n.kind==='ext'?'ex':'nd'}${n.hl?' hl':''}" x="${n.x-n.w/2}" y="${n.y-n.h/2}" width="${n.w}" height="${n.h}" rx="6"/>`);
      labels.push(txt(n.x,n.y+4.5,n.label,'nl'));
    }else if(n.kind==='store'){
      const x0=n.x-n.w/2,yt=n.y-n.h/2,rx=n.w/2;
      out.push(`<path class="nd${n.hl?' hl':''}" d="M${x0},${yt}v${n.h}a${rx},${RY} 0 0 0 ${n.w},0v${-n.h}"/><ellipse class="nd${n.hl?' hl':''}" cx="${n.x}" cy="${yt}" rx="${rx}" ry="${RY}"/>`);
      labels.push(txt(n.x,n.y+RY/2+4.5,n.label,'nl'));
    }else{
      out.push(`<circle class="nd" cx="${n.x}" cy="${n.y}" r="${AR}"/>`);
      if(n.ini)labels.push(txt(n.x,n.y+5,n.ini,'nl'));
      else out.push(`<circle cx="${n.x}" cy="${n.y-5}" r="4.5" fill="var(--ink)"/><path d="M${n.x-8},${n.y+10}a8,7.5 0 0 1 16,0z" fill="var(--ink)"/>`);
      const s=n.ls||'b';
      labels.push(s==='b'?txt(n.x,n.y+AR+17,n.label,'el'):s==='r'?txt(n.x+AR+9,n.y+4.5,n.label,'el','start'):txt(n.x-AR-9,n.y+4.5,n.label,'el','end'));
    }
  });
  const hz=s=>s==='l'||s==='r';
  spec.edges.forEach(e=>{
    const p0=anc(N[e.from],e.fs,e.fo||0),p1=anc(N[e.to],e.ts,e.tO||0);
    let P;
    if(hz(e.fs)&&hz(e.ts)){const m=e.mid??(p0[0]+p1[0])/2;P=Math.abs(p0[1]-p1[1])<.5?[p0,p1]:[p0,[m,p0[1]],[m,p1[1]],p1];}
    else if(!hz(e.fs)&&!hz(e.ts)){const m=e.mid??(p0[1]+p1[1])/2;P=Math.abs(p0[0]-p1[0])<.5?[p0,p1]:[p0,[p0[0],m],[p1[0],m],p1];}
    else P=hz(e.fs)?[p0,[p1[0],p0[1]],p1]:[p0,[p0[0],p1[1]],p1];
    let d=`M${P[0][0]},${P[0][1]}`;
    for(let i=1;i<P.length-1;i++){
      const [ax,ay]=P[i-1],[bx,by]=P[i],[cx,cy]=P[i+1];
      const l1=Math.hypot(bx-ax,by-ay),l2=Math.hypot(cx-bx,cy-by);
      if(!l1||!l2)continue;
      const r=Math.min(8,l1/2,l2/2);
      d+=`L${bx-(bx-ax)/l1*r},${by-(by-ay)/l1*r}Q${bx},${by} ${bx+(cx-bx)/l2*r},${by+(cy-by)/l2*r}`;
    }
    d+=`L${P[P.length-1][0]},${P[P.length-1][1]}`;
    out.push(`<path class="e${e.r?' r':''}" d="${d}"${e.na?'':` marker-end="url(#${id}-${e.r?'r':'a'})"`}/>`);
    if(e.label){
      let k=e.seg;
      if(k===undefined){let best=-1;for(let i=0;i<P.length-1;i++){const L=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(L>best){best=L;k=i;}}}
      const [ax,ay]=P[k],[bx,by]=P[k+1],cls=e.r?'el r':'el';
      if(Math.abs(ay-by)<.5)labels.push(txt((ax+bx)/2+(e.dx||0),e.ls==='b'?ay+18:ay-8,e.label,cls));
      else labels.push(txt(e.ls==='l'?ax-9:ax+9,(ay+by)/2+4+(e.dy||0),e.label,cls,e.ls==='l'?'end':'start'));
    }
  });
  (spec.notes||[]).forEach(t=>labels.push(txt(t.x,t.y,t.text,t.r?'el r':'el',t.a||'middle')));
  svg.innerHTML=out.join('')+labels.join('');
};
window.drawDiagram=drawDiagram;
```

## APPENDIX B: sequence-diagram helper (place once, after Appendix A)

```js
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
/* ---------- Sequence-diagram helper (shared with later chapters) ---------- */
window.drawSeq=(id,spec)=>{
  const svg=document.getElementById(id);if(!svg)return;
  svg.setAttribute('viewBox',`0 0 ${spec.w} ${spec.h}`);
  const X={};spec.lanes.forEach(l=>X[l.id]=l.x);
  const o=[],t=[];
  o.push(`<defs>${['a','r'].map(k=>`<marker id="${id}-${k}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(${k==='r'?'--red':'--ink'})"/></marker>`).join('')}</defs>`);
  spec.lanes.forEach(l=>{
    const w=Math.ceil(l.label.length*7.4+28);
    o.push(`<line x1="${l.x}" x2="${l.x}" y1="40" y2="${spec.h-8}" stroke="var(--muted)" stroke-dasharray="3 4" stroke-width="1"/>`);
    o.push(`<rect class="nd" x="${l.x-w/2}" y="8" width="${w}" height="30" rx="6"/>`);
    t.push(`<text class="nl" x="${l.x}" y="28" text-anchor="middle">${esc(l.label)}</text>`);
  });
  (spec.msgs||[]).forEach(m=>{
    const a=X[m.f],b=X[m.t],dir=b>a?1:-1;
    o.push(`<line class="e${m.r?' r':''}" x1="${a+dir*3}" y1="${m.y}" x2="${b-dir*3}" y2="${m.y}" marker-end="url(#${id}-${m.r?'r':'a'})"/>`);
    if(m.label)t.push(`<text class="el${m.r?' r':''}" x="${(a+b)/2}" y="${m.ls==='b'?m.y+17:m.y-7}" text-anchor="middle">${esc(m.label)}</text>`);
  });
  (spec.marks||[]).forEach(k=>{
    const w=Math.ceil(k.text.length*7+22),x=X[k.lane];
    o.push(`<rect class="nd${k.r?' hl':''}" x="${x-w/2}" y="${k.y-13}" width="${w}" height="26" rx="5"/>`);
    t.push(`<text class="el${k.r?' r':''}" x="${x}" y="${k.y+4.5}" text-anchor="middle">${esc(k.text)}</text>`);
  });
  (spec.notes||[]).forEach(n=>t.push(`<text class="el${n.r?' r':''}" x="${n.x}" y="${n.y}" text-anchor="${n.a||'middle'}">${esc(n.text)}</text>`));
  svg.innerHTML=o.join('')+t.join('');
};
```

## APPENDIX C: chapter routing (end of the main script block)

```js
/* ---------- Chapter routing: #ch2, or any id inside a chapter ---------- */
const chapters=[...document.querySelectorAll('.chapter')];
const railLinks=[...document.querySelectorAll('.rail a.ch')];
const route=()=>{
  const h=decodeURIComponent(location.hash.slice(1));
  const el=h?document.getElementById(h):null;
  const ch=el?(el.classList.contains('chapter')?el:el.closest('.chapter')):null;
  const target=ch||chapters[0];
  const changed=!target.classList.contains('on');
  chapters.forEach(c=>c.classList.toggle('on',c===target));
  railLinks.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+target.id));
  document.title='DDIA Chapter Summaries';
  if(el&&el!==target)requestAnimationFrame(()=>el.scrollIntoView());
  else if(changed||el===target)window.scrollTo(0,0);
};
window.addEventListener('hashchange',route);
route();
```

## APPENDIX D: overlap checker (run in the browser preview)

```js
const check=()=>{const res=[];let nT=0;
document.querySelectorAll('.chapter.on svg.dg').forEach(svg=>{
  const vb=svg.viewBox.baseVal;
  const texts=[...svg.querySelectorAll('text')].map(t=>({t:t.textContent,b:t.getBBox()}));nT+=texts.length;
  const shapes=[...svg.querySelectorAll('rect.nd,rect.ex,ellipse.nd,path.nd,circle.nd')].map(s=>s.getBBox());
  const inside=(a,b)=>a.x>=b.x-1&&a.y>=b.y-1&&a.x+a.width<=b.x+b.width+1&&a.y+a.height<=b.y+b.height+1;
  const ov=(a,b)=>a.x<b.x+b.width-0.5&&b.x<a.x+a.width-0.5&&a.y<b.y+b.height-0.5&&b.y<a.y+a.height-0.5;
  texts.forEach((A,i)=>{
    if(A.b.x<0||A.b.y<0||A.b.x+A.b.width>vb.width||A.b.y+A.b.height>vb.height)res.push(svg.id+' OUT '+A.t);
    texts.forEach((B,j)=>{if(j>i&&ov(A.b,B.b))res.push(svg.id+' TXT '+A.t+' x '+B.t)});
    shapes.forEach(S=>{if(ov(A.b,S)&&!inside(A.b,S))res.push(svg.id+' SHAPE '+A.t)});
  });
});return {nT,res};};
const out={};let total=0;
for(const sec of document.querySelectorAll('.chapter')){
  document.querySelectorAll('.chapter').forEach(s=>s.classList.toggle('on',s===sec));
  await new Promise(r=>setTimeout(r,100));
  const r=check();total+=r.nT;if(r.res.length)out[sec.id]=r.res;
}
({total,issues:out})
```

## APPENDIX E: diagram CSS (in the page `<style>`)

```css
svg{display:block}
svg text{font-family:Barlow,system-ui,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--halo,var(--bg));stroke-width:4px;stroke-linejoin:round}
.dg{width:100%;height:auto;--halo:var(--bg)}
.pair .dg,.amp svg{--halo:var(--surface)}
.dg .nd{fill:var(--surface);stroke:var(--ink);stroke-width:1.25}
.pair .dg .nd{fill:var(--bg)}
.dg .ex{fill:none;stroke:var(--muted);stroke-width:1.25;stroke-dasharray:4 3}
.dg .e{fill:none;stroke:var(--ink);stroke-width:1.5}
.dg .e.r{stroke:var(--red)}
.dg .grp{fill:none;stroke:var(--red);stroke-width:1.25;stroke-dasharray:6 5}
.dg .nl{font-size:13px;font-weight:600}
.dg .el{font-size:12px}
.dg .el.r,.dg .gl{fill:var(--red);font-weight:600}
.dg .gl{font-size:13px}
.dg .hl{stroke:var(--red);stroke-width:1.75}
.scroll>.dg{min-width:680px}
```
