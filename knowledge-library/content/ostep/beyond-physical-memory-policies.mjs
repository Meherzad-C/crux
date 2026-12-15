import { arrowDefs, cellRow } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const BOOK=[0,1,2,0,1,3,0,3,1,2,1];
/* generic step simulator for small traces */
const sim=(S,pol,n,R)=>{let cache=[],use=[],hand=0;const out=[];
  S.forEach((p,i)=>{const k=cache.indexOf(p);let ev=null;
    if(k>=0){if(pol==='lru'){cache.splice(k,1);cache.push(p);}if(pol==='clock')use[k]=1;out.push({p,hit:true,ev,cache:cache.slice(),use:use.slice(),hand});return;}
    if(cache.length<n){cache.push(p);use.push(1);}
    else if(pol==='fifo'||pol==='lru'){ev=cache.shift();use.shift();cache.push(p);use.push(1);}
    else if(pol==='rand'){const j=Math.floor(R()*n);ev=cache[j];cache[j]=p;}
    else if(pol==='opt'){let best=-1,bi=0;cache.forEach((c,j)=>{let nx=S.indexOf(c,i+1);if(nx<0)nx=1e9;if(nx>=best){best=nx;bi=j;}});ev=cache[bi];cache[bi]=p;}
    else{while(use[hand]){use[hand]=0;hand=(hand+1)%n;}ev=cache[hand];cache[hand]=p;use[hand]=1;hand=(hand+1)%n;}
    out.push({p,hit:false,ev,cache:cache.slice(),use:use.slice(),hand});});
  return out;};

/* Figure 1: comparison */
{
let o='';const x0=120,cw=46;
o+=`<text class="el m" x="${x0}" y="16">reference stream →</text>`+cellRow(x0,22,BOOK.map(String),{w:cw,h:28,cls:()=>'g',idx:false});
[['Optimal','opt'],['LRU','lru'],['FIFO','fifo']].forEach(([l,p],r)=>{const T=sim(BOOK,p,3,rng(1)),y=62+r*36,h=T.filter(t=>t.hit).length;
  o+=`<text class="nl" x="${x0-10}" y="${y+19}" text-anchor="end">${l}</text>`+cellRow(x0,y,T.map(t=>t.hit?'hit':'miss'),{w:cw,h:28,cls:v=>v==='hit'?'b':'h',idx:false});
  o+=`<text class="nl${h<6?' r':''}" x="${x0+11*cw+10}" y="${y+19}">${h} hits</text>`;});
const sv=document.getElementById('c22-cmp');sv.setAttribute('viewBox','0 0 690 172');sv.innerHTML=o;
}

/* Figure 2: AMAT */
{
let o='';const x0=80,W=520,y0=180,H=150,X=h=>x0+(h-0.9)/0.1*W,Y=t=>y0-(Math.log10(t)-2)/(Math.log10(1.2e6)-2)*H;
const A=h=>h*100+(1-h)*1e7;
[100,1e3,1e4,1e5,1e6].forEach(t=>{o+=`<line x1="${x0}" y1="${Y(t)}" x2="${x0+W}" y2="${Y(t)}" stroke="var(--line)"/><text class="ix" x="${x0-8}" y="${Y(t)+4}" text-anchor="end">${t>=1e6?'1 ms':t>=1e3?t/1e3+' µs':'100 ns'}</text>`;});
[0.9,0.92,0.94,0.96,0.98,1].forEach(h=>o+=`<text class="ix" x="${X(h)}" y="${y0+18}" text-anchor="middle">${Math.round(h*100)}%</text>`);
let d='';for(let i=0;i<=1000;i++){const h=0.9+i*0.0001;d+=(i?'L':'M')+X(h)+','+Y(A(h));}
o+=`<path d="${d}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
[[0.9,'90% → 1 ms',10,18,'start'],[0.99,'99% → 100 µs',8,4,'start'],[0.999,'99.9% → 10.1 µs',-8,20,'end']].forEach(([h,l,dx,dy,an])=>{o+=`<circle cx="${X(h)}" cy="${Y(A(h))}" r="4" fill="var(--red)"/><text class="el" x="${X(h)+dx}" y="${Y(A(h))+dy}" text-anchor="${an}">${l}</text>`;});
o+=`<text class="el m" x="${x0+W}" y="${y0+36}" text-anchor="end">hit rate (memory 100 ns, disk 10 ms)</text>`;
const sv=document.getElementById('c22-amat');sv.setAttribute('viewBox','0 0 680 226');sv.innerHTML=o;
}

/* Figure 3: random histogram */
{
const R=rng(2024),C=Array(12).fill(0);for(let t=0;t<10000;t++){C[sim(BOOK,'rand',3,R).filter(x=>x.hit).length]++;}
let o='';const x0=70,bw=60,H=140,y0=170,mx=Math.max(...C);
for(let h=0;h<=7;h++){const v=C[h],bh=v/mx*H;o+=`<rect class="nd ce ${h===6?'h':'b'}" x="${x0+h*(bw+12)}" y="${y0-bh}" width="${bw}" height="${Math.max(bh,0.5)}"/><text class="ix" x="${x0+h*(bw+12)+bw/2}" y="${y0+16}" text-anchor="middle">${h}</text>`;if(v)o+=`<text class="el" x="${x0+h*(bw+12)+bw/2}" y="${y0-bh-6}" text-anchor="middle">${(v/100).toFixed(1)}%</text>`;}
o+=`<text class="el m" x="${x0}" y="${y0+36}">hits on the example stream (6 = optimal), share of 10,000 seeded trials</text>`;
const sv=document.getElementById('c22-rand');sv.setAttribute('viewBox','0 0 680 216');sv.innerHTML=o;
}

/* Figure 4: trace stepper */
{
const ST=[BOOK,[1,2,3,4,1,2,5,1,2,3,4,5],[0,1,2,3,0,1,2,3,0,1,2,3]];let pol='opt',s=1;
const draw=()=>{const S=ST[+document.getElementById('c22-st').value],n=+document.getElementById('c22-n').value;document.getElementById('c22-nv').textContent=n;
  const T=sim(S,pol,n,rng(7));let o='';const cw=50,x0=110;s=Math.min(s,S.length);
  o+=`<text class="nl" x="${x0-10}" y="40" text-anchor="end">access</text>`+cellRow(x0,22,S.map(String),{w:cw,h:28,cls:(v,i)=>i<s?'g':'',idx:false});
  o+=`<text class="nl" x="${x0-10}" y="76" text-anchor="end">result</text>`;
  o+=`<text class="nl" x="${x0-10}" y="112" text-anchor="end">evicted</text>`;
  o+=`<text class="nl" x="${x0-10}" y="148" text-anchor="end">cache after</text>`;
  T.slice(0,s).forEach((t,i)=>{const x=x0+i*cw;o+=`<rect class="nd ce ${t.hit?'b':'h'}" x="${x}" y="58" width="${cw}" height="28"/><text class="cv" x="${x+cw/2}" y="77" text-anchor="middle">${t.hit?'hit':'miss'}</text>`;
    if(t.ev!==null)o+=`<text class="el r" x="${x+cw/2}" y="112" text-anchor="middle">${t.ev}</text>`;
    t.cache.forEach((c,j)=>o+=`<text class="el" x="${x+cw/2}" y="${140+j*16}" text-anchor="middle">${c}${pol==='clock'&&t.use[j]?'*':''}</text>`);});
  const hits=T.slice(0,s).filter(t=>t.hit).length,comp=new Set(S.slice(0,s)).size,miss=s-hits;
  const sv=document.getElementById('c22-trace');sv.setAttribute('viewBox',`0 0 ${Math.max(680,x0+S.length*cw+10)} ${140+5*16}`);sv.innerHTML=o;
  const name={opt:'Optimal',fifo:'FIFO',rand:'Random',lru:'LRU',clock:'Clock'}[pol];
  document.getElementById('c22-log').innerHTML=`<b>${name}</b>, ${n} frame${n>1?'s':''}: ${hits} hits, ${miss} misses after ${s} accesses (${comp} compulsory). Hit rate ${Math.round(100*hits/s)}%${miss>comp?`, or ${Math.round(100*hits/(s-comp))}% excluding compulsory misses`:''}.`;
  document.querySelectorAll('[data-c22p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c22p===pol)));};
document.querySelectorAll('[data-c22p]').forEach(b=>b.addEventListener('click',()=>{pol=b.dataset.c22p;draw();}));
document.getElementById('c22-st').addEventListener('change',()=>{s=1;draw();});document.getElementById('c22-n').addEventListener('input',draw);
document.getElementById('c22-step').addEventListener('click',()=>{s++;draw();});document.getElementById('c22-all').addEventListener('click',()=>{s=99;draw();});
s=11;draw();
}

/* Figure 5: workload curves */
{
const N=5000,SIZES=[1,5,10,15,20,25,30,35,40,45,49,50,55,60,65,70,75,80,85,90,95,100];
const gen=w=>{const R=rng(31+w);return Array.from({length:N},(_,i)=>w===0?Math.floor(R()*100):w===1?(R()<0.8?Math.floor(R()*20):20+Math.floor(R()*80)):i%50);};
const run=(S,pol,n)=>{const R=rng(99),nxt=new Array(S.length),last={};for(let i=S.length-1;i>=0;i--){nxt[i]=last[S[i]]??1e9;last[S[i]]=i;}
  const inC=new Map();let hits=0,order=[],use=[],hand=0,t=0;
  for(let i=0;i<S.length;i++){const p=S[i];t++;
    if(inC.has(p)){hits++;const e=inC.get(p);e.t=t;e.nx=nxt[i];if(pol==='clock')use[order.indexOf(p)]=1;continue;}
    if(inC.size<n){inC.set(p,{t,nx:nxt[i],in:t});order.push(p);use.push(1);continue;}
    let v;if(pol==='fifo'){let m=1e18;inC.forEach((e,k)=>{if(e.in<m){m=e.in;v=k;}});}
    else if(pol==='lru'){let m=1e18;inC.forEach((e,k)=>{if(e.t<m){m=e.t;v=k;}});}
    else if(pol==='opt'){let m=-1;inC.forEach((e,k)=>{if(e.nx>m){m=e.nx;v=k;}});}
    else if(pol==='rand'){const k=Math.floor(R()*order.length);v=order[k];}
    else{while(use[hand]){use[hand]=0;hand=(hand+1)%n;}v=order[hand];}
    inC.delete(v);const j=order.indexOf(v);order[j]=p;use[j]=1;if(pol==='clock')hand=(j+1)%n;inC.set(p,{t,nx:nxt[i],in:t});}
  return hits/S.length;};
const cache={};const P=[['opt','Optimal','var(--ink)','',3],['lru','LRU','var(--red)','',2.5],['clock','Clock','var(--red)','5 4',2],['fifo','FIFO','var(--blue)','',2],['rand','Random','var(--muted)','2 3',2]];
let w=1;
const draw=()=>{if(!cache[w]){const S=gen(w);cache[w]={};P.forEach(([p])=>cache[w][p]=SIZES.map(n=>run(S,p,n)));}
  const D=cache[w];let o='';const x0=60,W=480,y0=210,H=180,X=n=>x0+n/100*W,Y=h=>y0-h*H;
  for(let h=0;h<=1;h+=0.25)o+=`<line x1="${x0}" y1="${Y(h)}" x2="${x0+W}" y2="${Y(h)}" stroke="var(--line)"/><text class="ix" x="${x0-8}" y="${Y(h)+4}" text-anchor="end">${h*100}%</text>`;
  for(let n=0;n<=100;n+=20)o+=`<text class="ix" x="${X(n)}" y="${y0+16}" text-anchor="middle">${n}</text>`;
  P.forEach(([p,l,c,da,sw],k)=>{o+=`<path d="${SIZES.map((n,i)=>(i?'L':'M')+X(n)+','+Y(D[p][i])).join('')}" fill="none" stroke="${c}" stroke-width="${sw}" ${da?`stroke-dasharray="${da}"`:''}/>`;
    o+=`<line x1="${x0+W+20}" y1="${40+k*22}" x2="${x0+W+48}" y2="${40+k*22}" stroke="${c}" stroke-width="${sw}" ${da?`stroke-dasharray="${da}"`:''}/><text class="el" x="${x0+W+54}" y="${44+k*22}">${l}</text>`;});
  o+=`<text class="el m" x="${x0+W}" y="${y0+34}" text-anchor="end">cache size (pages)</text><text class="el m" x="${x0}" y="20">hit rate</text>`;
  const sv=document.getElementById('c22-wl');sv.setAttribute('viewBox','0 0 680 252');sv.innerHTML=o;
  const at=n=>P.map(([p,l])=>`${l} ${Math.round(100*D[p][SIZES.indexOf(n)])}%`).join(', ');
  document.getElementById('c22-wlog').innerHTML=w===2?`With 49 pages of cache: ${at(49)}. At 50 everything fits.`:`With 20 pages of cache: ${at(20)}.`;
  document.querySelectorAll('[data-c22w]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c22w===w)));};
document.querySelectorAll('[data-c22w]').forEach(b=>b.addEventListener('click',()=>{w=+b.dataset.c22w;draw();}));
draw();
}

/* Figure 6: clock */
{
let o=arrowDefs('c22-clock');const cx=230,cy=130,r=95,P=['A','B','C','D','E','F','G','H'],U=[1,1,0,1,0,1,1,0];
P.forEach((p,i)=>{const a=-Math.PI/2+i*Math.PI/4,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);const cls=i===2?'h':i<2?'b':'';
  o+=`<circle cx="${x}" cy="${y}" r="24" class="nd ce ${cls}"/><text class="cv" x="${x}" y="${y+1}" text-anchor="middle">${p}</text><text class="ix" x="${x}" y="${y+15}" text-anchor="middle">use ${i<2?'1→0':U[i]}</text>`;});
o+=`<line class="e r" x1="${cx}" y1="${cy}" x2="${cx+50*Math.cos(-Math.PI/2+2*Math.PI/4)}" y2="${cy+50*Math.sin(-Math.PI/2+2*Math.PI/4)}" marker-end="url(#c22-clock-r)" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="var(--red)"/>`;
o+=`<path class="e" d="M${cx+20},${cy-r-34} A ${r+34} ${r+34} 0 0 1 ${cx+r+34},${cy}" fill="none" marker-end="url(#c22-clock-a)"/>`;
['1. hand at A: use bit 1, so clear it and move on','2. B: use bit 1, so clear it and move on','3. C: use bit 0, so evict C and load the new page','4. the hand now rests after C'].forEach((t,i)=>o+=`<text class="el${i===2?' r':''}" x="390" y="${80+i*24}">${t}</text>`);
const sv=document.getElementById('c22-clock');sv.setAttribute('viewBox','0 0 690 262');sv.innerHTML=o;
}
