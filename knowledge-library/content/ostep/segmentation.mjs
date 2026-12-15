import { arrowDefs, cellRow } from '../figures.js';

/* Figure 1: placement */
{
let o=arrowDefs('c16-place');const ax=60,aw=150,AY=k=>20+k*16,px=430,pw=170;
const AS=[[0,2,'code','h'],[2,4,'',''],[4,6,'heap','b'],[6,14,'(unused)',''],[14,16,'stack','g']];
AS.forEach(([a,b,l,c])=>{o+=`<rect class="nd ce ${c}" x="${ax}" y="${AY(a)}" width="${aw}" height="${AY(b)-AY(a)}"/>`;if(l)o+=`<text class="cv" x="${ax+aw/2}" y="${(AY(a)+AY(b))/2+5}" text-anchor="middle">${l}</text>`;});
[0,2,4,6,14,16].forEach(k=>o+=`<text class="ix" x="${ax-8}" y="${AY(k)+4}" text-anchor="end">${k} KB</text>`);
o+=`<text class="nl" x="${ax+aw/2}" y="${AY(16)+22}" text-anchor="middle">address space (16 KB)</text>`;
const PM=[[0,16,'OS','k'],[16,26,'free',''],[26,28,'stack','g'],[28,32,'free',''],[32,34,'code','h'],[34,36,'heap','b'],[36,64,'free','']];
const SL=i=>20+i*34;
PM.forEach(([a,b,l,c],i)=>{o+=`<rect class="nd ce ${c}" x="${px}" y="${SL(i)}" width="${pw}" height="34"/><text class="cv${c==='k'?' w':''}" x="${px+pw/2}" y="${SL(i)+22}" text-anchor="middle">${l} (${b-a} KB)</text><text class="ix" x="${px+pw+8}" y="${SL(i)+4}">${a} KB</text>`;});
o+=`<text class="ix" x="${px+pw+8}" y="${SL(7)+4}">64 KB</text>`;
const PYs={27:SL(2)+17,33:SL(4)+17,35:SL(5)+17};const PY=k=>PYs[k]??SL(7);
const ar=(y1,y2,red)=>o+=`<line class="e${red?' r':''}" x1="${ax+aw+4}" y1="${y1}" x2="${px-4}" y2="${y2}" marker-end="url(#c16-place-${red?'r':'a'})"/>`;
ar(AY(1),PY(33));ar(AY(5),PY(35));ar(AY(15),PY(27));

const sv=document.getElementById('c16-place');sv.setAttribute('viewBox','0 0 680 '+Math.max(SL(7)+32,AY(16)+32));sv.innerHTML=o;
}

/* Figure 2: segmented translator */
{
let va=100,acc='r';
const SEG={0:{n:'code',base:32,size:2,pos:true,prot:'rx'},1:{n:'heap',base:34,size:2,pos:true,prot:'rw'},3:{n:'stack',base:28,size:2,pos:false,prot:'rw'}};
const draw=()=>{const s=va>>12,off=va&0xFFF,S=SEG[s];let o='';const bits=va.toString(2).padStart(14,'0');
  o+=`<text class="el m" x="40" y="20">14-bit virtual address ${va.toLocaleString('en-US')}</text>`;
  o+=cellRow(40,28,bits.split(''),{w:30,h:30,cls:(v,i)=>i<2?'h':'',idx:false,mono:true});
  o+=`<text class="el r" x="70" y="76" text-anchor="middle">segment ${bits.slice(0,2)}</text><text class="el" x="${40+2*30+6*30}" y="76" text-anchor="middle">offset ${off} (0x${off.toString(16).toUpperCase().padStart(3,'0')})</text>`;
  const L=(y,a,b,cls)=>o+=`<text class="el m" x="200" y="${y}" text-anchor="end">${a}</text><text class="${cls||'nl'}" x="214" y="${y}">${b}</text>`;
  let ok=false,pa=null,msg;
  if(!S){L(110,'segment','10: unused');L(134,'result','fault: no such segment','nl r');msg=`Segment bits 10 are unused in this layout, so any address from 8 KB to 12 KB <b>faults</b>.`;}
  else{L(110,'segment',`${bits.slice(0,2)} → ${S.n}: base ${S.base} KB, size ${S.size} KB, grows ${S.pos?'up':'down'}, ${S.prot==='rx'?'read-execute':'read-write'}`);
    const perm=S.prot.includes(acc);
    if(S.pos){const inb=off<S.size*1024;L(134,'bounds check',`offset ${off} < ${S.size*1024}?  ${inb?'yes':'NO'}`,inb?'nl':'nl r');ok=inb;if(ok)pa=S.base*1024+off;}
    else{const neg=off-4096,inb=Math.abs(neg)<=S.size*1024;L(134,'negative offset',`${off} − 4096 = ${neg};  |${neg}| ≤ ${S.size*1024}?  ${inb?'yes':'NO'}`,inb?'nl':'nl r');ok=inb;if(ok)pa=S.base*1024+neg;}
    L(158,'permission',`${{r:'read',w:'write',x:'execute'}[acc]} allowed?  ${perm?'yes':'NO'}`,perm?'nl':'nl r');
    if(ok&&!perm)ok=false;
    L(182,'result',ok?`physical ${pa.toLocaleString('en-US')}${pa%1024===0?` (${pa/1024} KB)`:''}`:'fault: segmentation violation','nl r');
    msg=ok?`Virtual ${va.toLocaleString('en-US')} → <b>${S.n}</b> segment, offset ${off}${S.pos?'':` (negative offset ${off-4096})`} → physical <b>${pa.toLocaleString('en-US')}</b>.`:(!perm&&((S.pos&&off<S.size*1024)||(!S.pos&&Math.abs(off-4096)<=S.size*1024))?`The address is in bounds, but the ${S.n} segment doesn't allow ${{r:'reading',w:'writing',x:'execution'}[acc]}: <b>protection fault</b>.`:`${S.pos?`Offset ${off}`:`Negative offset ${off-4096}`} is outside the ${S.n} segment's ${S.size} KB: <b>segmentation fault</b>.`);}
  const sv=document.getElementById('c16-tx');sv.setAttribute('viewBox','0 0 680 196');sv.innerHTML=o;
  document.getElementById('c16-log').innerHTML=msg;
  document.querySelectorAll('[data-c16v]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c16v===va)));
  document.querySelectorAll('[data-c16a]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c16a===acc)));};
document.querySelectorAll('[data-c16v]').forEach(b=>b.addEventListener('click',()=>{va=+b.dataset.c16v;document.getElementById('c16-va').value=va;draw();}));
document.querySelectorAll('[data-c16a]').forEach(b=>b.addEventListener('click',()=>{acc=b.dataset.c16a;draw();}));
document.getElementById('c16-va').addEventListener('input',e=>{va=+e.target.value;draw();});
draw();
}

/* Figure 3: sharing */
{
let o=arrowDefs('c16-share');
const proc=(x,n)=>{o+=`<text class="nl" x="${x+70}" y="22" text-anchor="middle">process ${n}</text>`;[['code','h'],['heap','b'],['stack','g']].forEach(([l,c],i)=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${34+i*44}" width="140" height="34"/><text class="cv" x="${x+70}" y="${56+i*44}" text-anchor="middle">${l}</text>`;});};
proc(30,'A');proc(510,'B');
o+=`<rect class="nd ce h" x="270" y="34" width="140" height="34"/><text class="cv" x="340" y="56" text-anchor="middle">shared code (R-X)</text>`;
[['A heap','b',78],['A stack','g',122]].forEach(([l,c,y])=>{o+=`<rect class="nd ce ${c}" x="215" y="${y+12}" width="100" height="28"/><text class="el" x="265" y="${y+31}" text-anchor="middle">${l}</text>`;});
[['B heap','b',78],['B stack','g',122]].forEach(([l,c,y])=>{o+=`<rect class="nd ce ${c}" x="365" y="${y+12}" width="100" height="28"/><text class="el" x="415" y="${y+31}" text-anchor="middle">${l}</text>`;});
o+=`<line class="e r" x1="172" y1="51" x2="266" y2="51" marker-end="url(#c16-share-r)"/><line class="e r" x1="508" y1="51" x2="414" y2="51" marker-end="url(#c16-share-r)"/>`;
o+=`<line class="e" x1="172" y1="95" x2="211" y2="104" marker-end="url(#c16-share-a)"/><line class="e" x1="172" y1="139" x2="211" y2="148" marker-end="url(#c16-share-a)"/><line class="e" x1="508" y1="95" x2="469" y2="104" marker-end="url(#c16-share-a)"/><line class="e" x1="508" y1="139" x2="469" y2="148" marker-end="url(#c16-share-a)"/>`;
o+=`<text class="el m" x="340" y="196" text-anchor="middle">physical memory (middle): one code copy, private heaps and stacks</text>`;
const sv=document.getElementById('c16-share');sv.setAttribute('viewBox','0 0 680 206');sv.innerHTML=o;
}

/* Figure 4: fragmentation */
{
let o='';const Y=k=>30+k*3.6;
const mem=(x,title,M)=>{o+=`<text class="nl" x="${x+75}" y="20" text-anchor="middle">${title}</text>`;M.forEach(([a,b,l,c])=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${Y(a)}" width="150" height="${Y(b)-Y(a)}"/>`;if(l)o+=`<text class="cv${c==='k'?' w':''}" x="${x+75}" y="${(Y(a)+Y(b))/2+5}" text-anchor="middle">${l}</text>`;});
 [0,16,32,48,64].forEach(k=>o+=`<text class="ix" x="${x-6}" y="${Y(k)+4}" text-anchor="end">${k}</text>`);};
mem(80,'not compacted',[[0,16,'OS','k'],[16,24,'free 8 KB',''],[24,32,'in use','b'],[32,40,'in use','b'],[40,48,'free 8 KB',''],[48,56,'free 8 KB',''],[56,64,'in use','b']]);
mem(440,'compacted',[[0,16,'OS','k'],[16,40,'in use','b'],[40,64,'free 24 KB','']]);
o+=`<text class="el r" x="250" y="${Y(30)}">20 KB request:</text><text class="el r" x="250" y="${Y(30)+16}">no hole fits</text>`;
o+=`<text class="el" x="610" y="${Y(52)}" text-anchor="start">fits</text>`;
o+=`<text class="el m" x="340" y="${Y(64)+22}" text-anchor="middle">sizes in KB</text>`;
const sv=document.getElementById('c16-frag');sv.setAttribute('viewBox','0 0 680 '+(Y(64)+30));sv.innerHTML=o;
}
