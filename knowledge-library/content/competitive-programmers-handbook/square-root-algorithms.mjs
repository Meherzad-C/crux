import { svgTxt, cellRow } from '../figures.js';

/* Figure 1: sqrt blocks */
{
const A0=[5,8,6,3,2,7,2,6,7,1,7,5,6,2,3,2];let A=A0.slice(),changed=null;const K=4;const ia=document.getElementById('c27-a'),ib=document.getElementById('c27-b');
const draw=()=>{let a=+ia.value,b=+ib.value;if(a>b){[a,b]=[b,a];}document.getElementById('c27-av').textContent=+ia.value;document.getElementById('c27-bv').textContent=+ib.value;
  const sums=[0,1,2,3].map(j=>A.slice(j*K,j*K+K).reduce((s,v)=>s+v,0));
  const full=[0,1,2,3].filter(j=>j*K>=a&&j*K+K-1<=b),part=[];for(let i=a;i<=b;i++)if(!full.includes(Math.floor(i/K)))part.push(i);
  const x0=20,w=40;let s='';
  sums.forEach((v,j)=>{s+=`<rect class="nd ce ${full.includes(j)?'h':changed!==null&&Math.floor(changed/K)===j?'b':''}" x="${x0+j*K*w}" y="20" width="${K*w}" height="34"/><text class="cv" x="${x0+j*K*w+K*w/2}" y="42" text-anchor="middle">${v}</text>`;});
  s+=cellRow(x0,84,A,{w,h:34,cls:(v,i)=>part.includes(i)?'b':i===changed?'h':(i>=a&&i<=b)?'':'g'});
  s+=`<text class="el m" x="${x0}" y="146">block sums above, elements below (grey: outside the range)</text>`;
  const sv=document.getElementById('c27-blk');sv.setAttribute('viewBox','0 0 680 158');sv.innerHTML=s;
  const tot=A.slice(a,b+1).reduce((x,y)=>x+y,0);
  document.getElementById('c27-log').innerHTML=`sum(${a}, ${b}) = ${[...part.filter(i=>i<(full[0]??99)*K).map(i=>A[i]),...full.map(j=>`[${sums[j]}]`),...part.filter(i=>i>=(full.length?full[full.length-1]*K+K:99)).map(i=>A[i])].join(' + ')||'0'} = <b>${tot}</b>, touching ${part.length} element${part.length===1?'':'s'} and ${full.length} block sum${full.length===1?'':'s'} instead of ${b-a+1} elements.`;};
const fix=()=>{changed=null;draw();};
ia.addEventListener('input',fix);ib.addEventListener('input',fix);
const upd=d=>{const i=+ia.value;A[i]+=d;changed=i;draw();};
document.getElementById('c27-up').addEventListener('click',()=>upd(1));document.getElementById('c27-dn').addEventListener('click',()=>upd(-1));
document.getElementById('c27-book').addEventListener('click',()=>{A=A0.slice();A[5]=5;changed=5;draw();document.getElementById('c27-log').innerHTML+=' Book\'s update: position 5 changed from 7 to 5, so only its block sum changes, 17 → 15.';});
draw();
}

/* Figure 2: letter grid */
{
const G=['AFBA','CEGE','BDAF','ACBD'],c=54,x0=60,y0=14;let s='';
G.forEach((row,r)=>[...row].forEach((ch,q)=>{const e=ch==='E';s+=`<rect class="nd ce ${e?'h':''}" x="${x0+q*c}" y="${y0+r*c}" width="${c}" height="${c}"/><text class="cv" x="${x0+q*c+c/2}" y="${y0+r*c+c/2+6}" text-anchor="middle" data-appearance="size-18">${ch}</text>`;}));
s+=svgTxt(x0+4*c+40,y0+60,'closest equal pair: the two Es\n|1 − 1| + |1 − 3| = 2','el r','start');
s+=svgTxt(x0+4*c+40,y0+140,'n = 16 cells, √n = 4: every letter here\noccurs ≤ 4 times, so pairs are checked','el m','start');
const sv=document.getElementById('c27-grid');sv.setAttribute('viewBox','0 0 680 244');sv.innerHTML=s;
}

/* Figure 3: Mo's order */
{
const N=64,Q=24,K=8;
const run=()=>{const qs=[];for(let i=0;i<Q;i++){let a=Math.floor(Math.random()*N),b=Math.floor(Math.random()*N);if(a>b)[a,b]=[b,a];qs.push([a,b]);}
  const mo=qs.slice().sort((p,q)=>Math.floor(p[0]/K)-Math.floor(q[0]/K)||p[1]-q[1]);
  const cost=L=>L.reduce((t,q,i)=>i?t+Math.abs(q[0]-L[i-1][0])+Math.abs(q[1]-L[i-1][1]):0,0);
  const S=270,panel=(L,ox,title,strips)=>{const X=a=>ox+a/N*S,Y=b=>20+S-b/N*S;let o=`<rect x="${ox}" y="20" width="${S}" height="${S}" fill="none" stroke="var(--line)"/>`;
    if(strips)for(let j=1;j<N/K;j++)o+=`<line x1="${X(j*K)}" y1="20" x2="${X(j*K)}" y2="${20+S}" stroke="var(--line)" stroke-dasharray="3 3"/>`;
    o+=`<path d="${L.map((q,i)=>(i?'L':'M')+X(q[0]).toFixed(1)+','+Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="var(${strips?'--red':'--muted'})" stroke-width="1.6"/>`;
    L.forEach(q=>o+=`<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="3.5" fill="var(--blue)"/>`);
    o+=`<text class="nl" x="${ox+S/2}" y="${20+S+22}" text-anchor="middle">${title}: ${cost(L)} steps</text>`;return o;};
  let s=panel(qs,40,'input order',false)+panel(mo,370,"Mo's order",true);
  s+=`<text class="ix" x="30" y="${20+S}" text-anchor="end">0</text><text class="ix" x="30" y="28" text-anchor="end">b</text><text class="ix" x="${40+S}" y="${20+S+36}" text-anchor="end">a →</text>`;
  const sv=document.getElementById('c27-mo');sv.setAttribute('viewBox','0 0 680 330');sv.innerHTML=s;
  document.getElementById('c27-molog').innerHTML=`Processing the same ${Q} queries in Mo's order moves the window ends <b>${cost(mo)}</b> steps, against ${cost(qs)} in input order (${(cost(qs)/Math.max(1,cost(mo))).toFixed(1)}× more). The gap widens as n and the number of queries grow.`;};
document.getElementById('c27-mo-new').addEventListener('click',run);run();
}
