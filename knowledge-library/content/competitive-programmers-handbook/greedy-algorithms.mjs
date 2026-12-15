import { svgTxt, drawGraph, esc } from '../figures.js';

/* Figure 1: greedy vs optimal coins */
{
const SETS={euro:{c:[1,2,5,10,20,50,100,200],max:600,def:520},'134':{c:[1,3,4],max:40,def:6},'1569':{c:[1,5,6,9],max:40,def:11}};
let cur='euro';const sl=document.getElementById('c6-n'),out=document.getElementById('c6-nv');
const greedy=(c,n)=>{const r=[];const d=c.slice().sort((a,b)=>b-a);for(const v of d)while(n>=v){r.push(v);n-=v;}return r;};
const optimal=(c,n)=>{const best=Array(n+1).fill(Infinity),pick=Array(n+1).fill(0);best[0]=0;
  for(let s=1;s<=n;s++)for(const v of c)if(v<=s&&best[s-v]+1<best[s]){best[s]=best[s-v]+1;pick[s]=v;}
  const r=[];while(n>0){r.push(pick[n]);n-=pick[n];}return r.sort((a,b)=>b-a);};
const draw=()=>{const n=+sl.value;out.textContent=n;const c=SETS[cur].c;const g=greedy(c,n),o=optimal(c,n),bad=g.length>o.length;
  let s='';const row=(arr,y,lab,cls)=>{s+=`<text class="nl" x="150" y="${y+5}" text-anchor="end">${lab}</text>`;
    arr.forEach((v,i)=>{const x=180+i*42;s+=`<circle class="gn ${cls}" cx="${x}" cy="${y}" r="18"/><text class="nl" x="${x}" y="${y+4.5}" text-anchor="middle">${v}</text>`;});};
  row(g,44,`greedy: ${g.length} coin${g.length>1?'s':''}`,bad?'h':'');
  row(o,112,`optimal: ${o.length} coin${o.length>1?'s':''}`,'b');
  const sv=document.getElementById('c6-coins');sv.setAttribute('viewBox','0 0 780 144');sv.innerHTML=s;
  document.getElementById('c6-clog').innerHTML=bad?`<b>Greedy loses.</b> Taking the largest coin first uses ${g.length} coins (${g.join(' + ')}), but ${o.join(' + ')} needs only ${o.length}.`
    :`Greedy is optimal here: ${g.join(' + ')} = ${n} with ${g.length} coin${g.length>1?'s':''}.`+(cur==='euro'?' For euro coins it always is.':' Keep sliding to find a sum where it fails.');};
sl.addEventListener('input',draw);
document.querySelectorAll('[data-c6s]').forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.c6s;
  document.querySelectorAll('[data-c6s]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));sl.max=SETS[cur].max;sl.value=SETS[cur].def;draw();}));
draw();
}

/* Figure 2: scheduling strategies */
{
const CASES={book:[['A',1,3],['B',2,5],['C',3,9],['D',6,8]],c1:[['P',1,5],['Q',4,7],['R',6,10]],c2:[['P',1,10],['Q',2,4],['R',5,8]]};
let rule='end',cs='book';
const ok=(a,b)=>a[1]>=b[2]||b[1]>=a[2];
const run=(ev,r)=>{const key=r==='short'?e=>e[2]-e[1]:r==='start'?e=>e[1]:e=>e[2];
  const ord=ev.map((e,i)=>i).sort((i,j)=>key(ev[i])-key(ev[j])||i-j),ch=[];ord.forEach(i=>{if(ch.every(j=>ok(ev[i],ev[j])))ch.push(i);});return {ord,ch};};
const best=ev=>{let m=0;for(let b=0;b<1<<ev.length;b++){const s=ev.filter((e,i)=>b>>i&1);if(s.every((p,i)=>s.every((q,j)=>i===j||ok(p,q))))m=Math.max(m,s.length);}return m;};
const draw=()=>{const ev=CASES[cs],{ord,ch}=run(ev,rule),m=best(ev),X0=90,U=48,sc=t=>X0+t*U;let s='';
  for(let t=0;t<=10;t++)s+=`<line class="gr" x1="${sc(t)}" y1="16" x2="${sc(t)}" y2="${24+ev.length*40}"/><text class="ix" x="${sc(t)}" y="${40+ev.length*40}" text-anchor="middle">${t}</text>`;
  ev.forEach((e,i)=>{const y=22+i*40,on=ch.includes(i);
    s+=`<text class="nl" x="${X0-14}" y="${y+19}" text-anchor="end">${e[0]}</text>`;
    s+=`<rect class="nd ce ${on?'h':'g'}" x="${sc(e[1])}" y="${y}" width="${(e[2]-e[1])*U}" height="28" rx="4"/><text class="el" x="${sc((e[1]+e[2])/2)}" y="${y+18}" text-anchor="middle">${e[1]}–${e[2]}</text>`;
    s+=`<text class="el ${on?'r':'m'}" x="${sc(e[2])+8}" y="${y+18}">order ${ord.indexOf(i)+1}${on?' ✓':''}</text>`;});
  const H=60+ev.length*40;
  const sv=document.getElementById('c6-sch');sv.setAttribute('viewBox',`0 0 680 ${H}`);sv.innerHTML=s;
  const nm={short:'Shortest first',start:'Earliest start',end:'Earliest end'}[rule];
  document.getElementById('c6-slog').innerHTML=`${nm} picks <b>${ch.length}</b> event${ch.length>1?'s':''} (${ch.map(i=>ev[i][0]).sort().join(', ')}); the maximum possible is ${m}. `+(ch.length<m?'<b>This rule fails on this input.</b>':'Optimal here.');};
document.querySelectorAll('[data-c6r]').forEach(b=>b.addEventListener('click',()=>{rule=b.dataset.c6r;document.querySelectorAll('[data-c6r]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
document.querySelectorAll('[data-c6c]').forEach(b=>b.addEventListener('click',()=>{cs=b.dataset.c6c;document.querySelectorAll('[data-c6c]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 3: tasks and deadlines */
{
const T=[['C',2,7],['B',3,5],['A',4,2],['D',4,5]],X0=60,U=38;let s='',t=0;
T.forEach(([n,d,dl],i)=>{const x=X0+t*U;t+=d;const pts=dl-t;
  s+=`<rect class="nd ce ${i===0?'b':''}" x="${x}" y="24" width="${d*U}" height="34"/><text class="cv" x="${x+d*U/2}" y="46" text-anchor="middle">${n}</text>`;
  s+=`<text class="el ${pts<0?'r':'b'}" x="${x+d*U/2}" y="104" text-anchor="middle">${pts>0?'+':pts<0?'−':''}${Math.abs(pts)}</text>`;});
[0,2,5,9,13].forEach(v=>s+=`<text class="ix" x="${X0+v*U}" y="76" text-anchor="middle">${v}</text>`);
s+=`<text class="el m" x="${X0-8}" y="104" text-anchor="end">points</text>`;
s+=`<text class="nl" x="600" y="46">total: −10</text>`;
const row=(y,a,lab)=>{let x=X0;s+=`<text class="el" x="${X0-8}" y="${y+21}" text-anchor="end">${lab}</text>`;
  a.forEach(([n,w,c])=>{s+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="${w}" height="32"/><text class="nl" x="${x+w/2}" y="${y+21}" text-anchor="middle">${n}</text>`;x+=w;});};
row(140,[['X: length a',152,'h'],['Y: b',76,'']],'before');
row(190,[['Y: b',76,''],['X: length a',152,'h']],'after');
s+=svgTxt(330,156,'X now finishes b later: loses b points','el','start');
s+=svgTxt(330,184,'Y now finishes a earlier: gains a points','el','start');
s+=svgTxt(330,212,'net change a − b > 0 when a > b','el r','start');
const sv=document.getElementById('c6-tasks');sv.setAttribute('viewBox','0 0 720 236');sv.innerHTML=s;
}

/* Figure 4: median vs mean */
{
const A=[1,2,9,2,6],f1=x=>A.reduce((s,a)=>s+Math.abs(a-x),0),f2=x=>A.reduce((s,a)=>s+(a-x)**2,0);
const xs=document.getElementById('c6-x'),xo=document.getElementById('c6-xv');
const chart=(L,R,f,lo,hi,title,col,mx)=>{const T=40,B=190,X=v=>L+(R-L)*v/10,Y=v=>B-(B-T)*(v-lo)/(hi-lo);let s='';
  s+=`<line class="ax" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/><line class="ax" x1="${L}" y1="${T-6}" x2="${L}" y2="${B}"/>`;
  [0,2,4,6,8,10].forEach(v=>s+=`<text class="ix" x="${X(v)}" y="${B+16}" text-anchor="middle">${v}</text>`);
  let d='';for(let v=0;v<=10.0001;v+=0.1)d+=(d?'L':'M')+X(v).toFixed(1)+','+Y(f(v)).toFixed(1);
  s+=`<path d="${d}" fill="none" stroke="var(${col})" stroke-width="2.2"/>`;
  A.forEach(a=>s+=`<circle cx="${X(a)}" cy="${B}" r="4" fill="var(--blue)"/>`);
  s+=`<text class="nl" x="${L}" y="20">${title}</text>`;
  const v=f(mx),px=X(mx),py=Y(v);
  s+=`<line x1="${px}" y1="${py}" x2="${px}" y2="${B}" stroke="var(--red)" stroke-dasharray="4 3"/><circle cx="${px}" cy="${py}" r="5" fill="var(--red)"/>`;
  s+=`<text class="el r" x="${mx>6?px-9:px+9}" y="${py-10}" text-anchor="${mx>6?'end':'start'}">${Number.isInteger(v)?v:v.toFixed(2)}</text>`;
  return s;};
const draw=()=>{const x=xs.value/2;xo.textContent=x;
  let s=chart(40,320,f1,0,32,'Σ |a − x|   lowest at the median, 2','--blue',x)+chart(400,680,f2,40,230,'Σ (a − x)²   lowest at the mean, 4','--ink',x);
  const sv=document.getElementById('c6-ms');sv.setAttribute('viewBox','0 0 700 214');sv.innerHTML=s;
  const v1=f1(x),v2=f2(x);
  document.getElementById('c6-mlog').innerHTML=`At x = ${x}: sum of distances = <b>${v1}</b> (best 12 at x = 2), sum of squares = <b>${v2}</b> (best 46 at x = 4).`;};
xs.addEventListener('input',draw);draw();
}

/* Figure 5: Huffman coding */
{
const inp=document.getElementById('c6-txt');let F,uid,err,text;
const reset=()=>{text=inp.value||'A';const fr=new Map();for(const ch of text)fr.set(ch,(fr.get(ch)||0)+1);uid=0;err=fr.size>8;
  F=err?[]:[...fr].map(([ch,w])=>({w,ch,id:'h'+uid++}));draw();};
const pick=()=>{const idx=F.map((t,i)=>i).sort((i,j)=>F[i].w-F[j].w||i-j);return idx.slice(0,2).sort((a,b)=>a-b);};
const merge=()=>{if(F.length<2)return;const [i,j]=pick(),l=F[i],r=F[j];F=F.filter((t,k)=>k!==i&&k!==j);F.push({w:l.w+r.w,l,r,id:'h'+uid++});};
const codes=(t,p,o)=>{if(t.ch!==undefined)o[t.ch]=p||'0';else{codes(t.l,p+'0',o);codes(t.r,p+'1',o);}return o;};
const draw=()=>{const nodes=[],edges=[],notes=[];let slot=0,maxD=0;const hot=F.length>1?pick().map(i=>F[i].id):[];
  const lay=(t,d)=>{maxD=Math.max(maxD,d);if(t.ch!==undefined){t.x=50+slot*58;slot++;}else{lay(t.l,d+1);lay(t.r,d+1);t.x=(t.l.x+t.r.x)/2;}t.y=34+d*58;
    nodes.push({id:t.id,x:t.x,y:t.y,label:String(t.w),cls:hot.includes(t.id)?'h':t.ch!==undefined?'b':''});
    if(t.ch!==undefined)notes.push({x:t.x,y:t.y+38,text:t.ch===' '?'␣':t.ch});
    else{edges.push({a:t.id,b:t.l.id,label:'0'},{a:t.id,b:t.r.id,label:'1',lo:-13,cls:''});}};
  F.forEach(t=>{lay(t,0);slot+=0.5;});
  const W=Math.max(680,50+slot*58),H=34+maxD*58+56;
  if(err){document.getElementById('c6-huf').innerHTML='';document.getElementById('c6-hlog').innerHTML='Please use at most 8 distinct characters.';return;}
  drawGraph('c6-huf',{w:W,h:H,r:17,nodes,edges,notes});
  const n=text.length,k=F.length===1?Object.keys(codes(F[0],'',{})).length:0;
  let m;
  if(F.length>1){const [i,j]=pick();m=`${F.length} trees. Next: merge the two lightest, weights <b>${F[i].w}</b> and <b>${F[j].w}</b> (red), into one of weight ${F[i].w+F[j].w}.`;}
  else{const c=codes(F[0],'',{}),bits=[...text].reduce((s,ch)=>s+c[ch].length,0),fixed=n*Math.max(1,Math.ceil(Math.log2(k)));
    m='Done. Codewords: '+Object.keys(c).sort().map(ch=>`${ch===' '?'␣':esc(ch)} = ${c[ch]}`).join(' · ')+`. The text needs <b>${bits} bits</b> instead of ${fixed} with a fixed-length code.`;}
  document.getElementById('c6-hlog').innerHTML=m;
  document.getElementById('c6-hstep').disabled=F.length<2;document.getElementById('c6-hall').disabled=F.length<2;};
document.getElementById('c6-hstep').addEventListener('click',()=>{merge();draw();});
document.getElementById('c6-hall').addEventListener('click',()=>{while(F.length>1)merge();draw();});
document.getElementById('c6-hreset').addEventListener('click',reset);
inp.addEventListener('change',reset);
reset();
}
