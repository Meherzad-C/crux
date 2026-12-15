import { drawGraph } from '../figures.js';

const C=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return Math.round(r);};

/* Figure 1: Pascal's triangle */
{
let sel=[5,2];const sv=document.getElementById('c22-pascal');
const draw=()=>{const [sn,sk]=sel;let s='';
  for(let n=0;n<=10;n++)for(let k=0;k<=n;k++){const x=340+(k-n/2)*58-27,y=10+n*31,isS=n===sn&&k===sk,isP=n===sn-1&&(k===sk-1||k===sk);
    s+=`<rect class="nd ce ${isS?'h':isP?'b':''}" x="${x}" y="${y}" width="54" height="26" rx="4" data-n="${n}" data-k="${k}" data-appearance="pointer"/><text class="el" x="${x+27}" y="${y+18}" text-anchor="middle" data-appearance="ignore-pointer ${isS||isP?'bold':''}">${C(n,k)}</text>`;}
  sv.setAttribute('viewBox','0 0 680 352');sv.innerHTML=s;
  const v=C(sn,sk);document.getElementById('c22-plog').innerHTML=sn===0||sk===0||sk===sn?`C(${sn}, ${sk}) = <b>1</b>: there is exactly one way to choose ${sk===0?'nothing':'everything'}. Row ${sn} sums to 2<sup>${sn}</sup> = ${2**sn}.`:
    `C(${sn}, ${sk}) = C(${sn-1}, ${sk-1}) + C(${sn-1}, ${sk}) = ${C(sn-1,sk-1)} + ${C(sn-1,sk)} = <b>${v}</b> ways to choose ${sk} of ${sn}. Row ${sn} sums to 2<sup>${sn}</sup> = ${2**sn}.`;};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-n]');if(t){sel=[+t.dataset.n,+t.dataset.k];draw();}});
draw();
}

/* Figure 2: boxes and balls */
{
let sc='1';const sn=document.getElementById('c22-n'),sk=document.getElementById('c22-k');
const enumer=(n,k)=>{const out=[];const rec=(i,left,cur)=>{if(i===n){if(!left)out.push(cur.slice());return;}
  const max=sc==='2'?left:Math.min(1,left);for(let c=0;c<=max;c++){if(sc==='3'&&c===1&&i>0&&cur[i-1]===1)continue;cur.push(c);rec(i+1,left-c,cur);cur.pop();}};rec(0,k,[]);return out;};
const draw=()=>{const n=+sn.value,k=+sk.value;document.getElementById('c22-nv').textContent=n;document.getElementById('c22-kv').textContent=k;
  const L=enumer(n,k),f=sc==='1'?C(n,k):sc==='2'?C(n+k-1,k):(n-2*k+1>=0?C(n-k+1,n-2*k+1):0);
  const bw=22,pw=n*bw+26,cols=Math.max(1,Math.floor(660/pw)),show=L.slice(0,cols*Math.ceil(24/1)>60?60:cols*8);
  const cap=Math.min(L.length,cols*8);let s='';
  L.slice(0,cap).forEach((p,i)=>{const r=Math.floor(i/cols),c=i%cols,x0=10+c*pw,y0=10+r*34;
    p.forEach((b,j)=>{const x=x0+j*bw;s+=`<rect class="nd ce" x="${x}" y="${y0}" width="${bw}" height="${bw}"/>`;
      if(b===1)s+=`<circle cx="${x+bw/2}" cy="${y0+bw/2}" r="6" fill="var(--red)"/>`;else if(b>1)s+=`<text class="el r" x="${x+bw/2}" y="${y0+bw/2+4}" text-anchor="middle" data-appearance="bold">${b}</text>`;});});
  const rows=Math.ceil(cap/cols);
  s+=`<text class="nl" x="10" y="${rows*34+30}">${L.length} placement${L.length===1?'':'s'} found${cap<L.length?` (showing ${cap})`:''}</text>`;
  const sv=document.getElementById('c22-box');sv.setAttribute('viewBox',`0 0 680 ${rows*34+42}`);sv.innerHTML=s;
  const fs=sc==='1'?`C(${n}, ${k})`:sc==='2'?`C(${n}+${k}−1, ${k}) = C(${n+k-1}, ${k})`:`C(${n}−${k}+1, ${n}−2·${k}+1) = C(${n-k+1}, ${n-2*k+1})`;
  document.getElementById('c22-blog').innerHTML=`Brute force: <b>${L.length}</b>. Formula ${fs} = <b>${f}</b>.`+(sc==='3'&&f===0?' Too many balls to keep them apart.':'')+(sc==='2'?' Numbers show boxes with more than one ball.':'');};
[sn,sk].forEach(el=>el.addEventListener('input',draw));
document.querySelectorAll('[data-c22s]').forEach(b=>b.addEventListener('click',()=>{sc=b.dataset.c22s;document.querySelectorAll('[data-c22s]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 3: Catalan mountains */
{
const P=['()()()','(())()','()(())','((()))','(()())','())()('],u=15;let s='';
P.forEach((str,i)=>{const x0=14+i*111,base=78;let x=x0,y=base,d=`M${x},${y}`;const bad=i===5;
  s+=`<line x1="${x0-4}" y1="${base}" x2="${x0+6*u+4}" y2="${base}" stroke="var(--muted)" stroke-dasharray="3 3"/>`;
  if(bad)s+=`<line x1="${x0-4}" y1="${base+u}" x2="${x0+6*u+4}" y2="${base+u}" stroke="var(--red)" stroke-width="1"/>`;
  for(const ch of str){x+=u;y+=ch==='('?-u:u;d+=`L${x},${y}`;}
  s+=`<path d="${d}" fill="none" stroke="var(${bad?'--red':'--blue'})" stroke-width="2.4" stroke-linejoin="round"/>`;
  if(bad){let x2=x0,y2=base,d2=`M${x2},${y2}`;for(const ch of ')((')  {x2+=u;y2+=ch==='('?-u:u;d2+=`L${x2},${y2}`;}s+=`<path d="${d2}" fill="none" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="4 3"/>`;}
  s+=`<text class="el mono${bad?' r':''}" x="${x0+3*u}" y="${base+44}" text-anchor="middle">${str}</text>`;});
s+=`<text class="el m" x="680" y="146" text-anchor="end">invalid example: its first three steps reflected (dashed) give )((()(</text>`;
const sv=document.getElementById('c22-cat');sv.setAttribute('viewBox','0 0 690 156');sv.innerHTML=s;
}

/* Figure 4: three-set Venn */
{
let s='';[[270,140,'A'],[400,140,'B'],[335,245,'C']].forEach(([x,y,l])=>{s+=`<circle cx="${x}" cy="${y}" r="100" fill="var(--blue)" fill-opacity=".08" stroke="var(--blue)" stroke-width="1.6"/>`;});
const T=[[205,105,'1'],[465,105,'1'],[335,310,'1'],[335,95,'2 − 1'],[262,215,'2 − 1'],[408,215,'2 − 1'],[335,180,'3 − 3 + 1']];
T.forEach(([x,y,t],i)=>s+=`<text class="el ${i===6?'r':''}" x="${x}" y="${y}" text-anchor="middle" data-appearance="semibold">${t}</text>`);
s+=`<text class="nl" x="160" y="50">A</text><text class="nl" x="510" y="50">B</text><text class="nl" x="460" y="335">C</text>`;
const sv=document.getElementById('c22-venn');sv.setAttribute('viewBox','0 0 680 356');sv.innerHTML=s;
}

/* Figure 5: Burnside necklaces */
{
const pn=document.getElementById('c22-pn'),pm=document.getElementById('c22-pm');
const gcd=(a,b)=>b?gcd(b,a%b):a;
const draw=()=>{const n=+pn.value,m=+pm.value;document.getElementById('c22-pnv').textContent=n;document.getElementById('c22-pmv').textContent=m;
  const vals=[...Array(n).keys()].map(k=>m**gcd(k,n)),maxv=m**n,X0=200,X1=560;let s='';
  vals.forEach((v,k)=>{const y=12+k*28,g=gcd(k,n),w=(X1-X0)*Math.log(v+1)/Math.log(maxv+1);
    s+=`<text class="el" x="${X0-10}" y="${y+15}" text-anchor="end">rotate ${k}: gcd(${k}, ${n}) = ${g}</text><rect x="${X0}" y="${y+2}" width="${w}" height="18" rx="3" fill="var(${k===0?'--red':'--blue'})" opacity=".8"/><text class="el" x="${X0+w+8}" y="${y+15}">${m}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[g]} = ${v}</text>`;});
  const sum=vals.reduce((a,b)=>a+b,0),cnt=sum/n;
  const seen=new Set();let brute=0;for(let c=0;c<maxv;c++){const d=[];let t=c;for(let i=0;i<n;i++){d.push(t%m);t=Math.floor(t/m);}let best=null;for(let r=0;r<n;r++){const s2=d.slice(r).concat(d.slice(0,r)).join('');if(best===null||s2<best)best=s2;}if(!seen.has(best)){seen.add(best);brute++;}}
  const yb=12+n*28+14;s+=`<text class="nl" x="20" y="${yb+6}">(${vals.join(' + ')}) / ${n} = ${cnt}</text><text class="el m" x="20" y="${yb+28}">brute force over all ${maxv} colourings: ${brute} distinct necklaces</text>`;
  const sv=document.getElementById('c22-neck');sv.setAttribute('viewBox',`0 0 680 ${yb+40}`);sv.innerHTML=s;
  document.getElementById('c22-nlog').innerHTML=`<b>${cnt}</b> distinct necklaces of ${n} pearls in ${m} colours, matching the brute-force count of ${brute}.`;};
[pn,pm].forEach(el=>el.addEventListener('input',draw));draw();
}

/* Figure 6: Prüfer code */
{
const N=(id,x,y,cls,sub)=>({id,x,y,label:id,r:20,cls,sub,sy:id==='3'?40:-32,sc:'r'});
drawGraph('c22-pru',{w:680,h:250,r:20,nodes:[N('1',120,60,'g','step 1: write 4'),N('3',120,190,'g','step 2: write 4'),N('4',260,125,'g','step 3: write 2'),N('2',420,125,'b'),N('5',560,125,'b')],
 edges:[{a:'1',b:'4'},{a:'3',b:'4'},{a:'4',b:'2'},{a:'2',b:'5'}],notes:[{x:490,y:200,text:'two nodes remain: stop',c:'b'},{x:490,y:230,text:'Prüfer code [4, 4, 2]',r:1}]});
}
