import { svgTxt } from '../figures.js';

/* Figure 1: office sweep */
{
const P=[['John',10,15],['Maria',6,12],['Peter',14,16],['Lisa',5,13]];
const E=[];P.forEach(([n,a,b],i)=>{E.push([a,1,i]);E.push([b,-1,i]);});E.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
let k=0;const X0=110,X1=640,T0=4,T1=17,X=t=>X0+(t-T0)*(X1-X0)/(T1-T0);
const draw=()=>{let s='',cnt=0;const vals=[];for(let i=0;i<k;i++){cnt+=E[i][1];vals.push(cnt);}
  const t=k?E[k-1][0]:null,present=new Set();if(k)P.forEach(([n,a,b],i)=>{if(a<=t&&t<b)present.add(i);});
  for(let tt=T0;tt<=T1;tt++)s+=`<text class="ix" x="${X(tt)}" y="18" text-anchor="middle">${tt}</text>`;
  P.forEach(([n,a,b],i)=>{const y=34+i*38;s+=`<text class="nl" x="${X0-12}" y="${y+16}" text-anchor="end">${n}</text>`;
    s+=`<rect class="nd ce ${present.has(i)?'h':''}" x="${X(a)}" y="${y+2}" width="${X(b)-X(a)}" height="20" rx="4"/>`;});
  E.forEach(([tt,d],i)=>{const done=i<k;s+=`<text class="el ${done?(d>0?'b':'r'):'m'}" x="${X(tt)+(E.filter(e=>e[0]===tt).length>1?(d>0?6:-6):0)}" y="198" text-anchor="middle" data-appearance="bold">${d>0?'+':'−'}</text>`;
    if(done)s+=`<text class="cv" x="${X(tt)}" y="222" text-anchor="middle">${vals[i]}</text>`;});
  if(k)s+=`<line x1="${X(t)}" y1="26" x2="${X(t)}" y2="186" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 4"/>`;
  s+=`<text class="el m" x="${X0-12}" y="198" text-anchor="end">event</text><text class="el m" x="${X0-12}" y="222" text-anchor="end">counter</text>`;
  const sv=document.getElementById('c30-office');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=s;
  const mx=Math.max(0,...vals);
  document.getElementById('c30-olog').innerHTML=!k?'Eight events sorted by time. The counter starts at 0.':`Time ${t}: ${P[E[k-1][2]][0]} ${E[k-1][1]>0?'arrives (+1)':'leaves (−1)'}. Counter = <b>${cnt}</b>; maximum so far ${mx}.`+(k===E.length?` Done: at most <b>${mx}</b> people at once.`:'');
  document.getElementById('c30-step').disabled=k>=E.length;document.getElementById('c30-back').disabled=k<=0;};
document.getElementById('c30-step').addEventListener('click',()=>{if(k<E.length)k++;draw();});
document.getElementById('c30-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c30-reset').addEventListener('click',()=>{k=0;draw();});
draw();
}

/* Figure 2: intersections */
{
const Hs=[[2,7,4],[1,5,2],[8,11,3]],Vs=[[4,1,5],[9,2,5]],S=48,ox=30,oy=14,HY=6,PX=x=>ox+x*S,PY=y=>oy+(HY-y)*S;let s='';
for(let x=0;x<=12;x++)s+=`<line x1="${PX(x)}" y1="${PY(0)}" x2="${PX(x)}" y2="${PY(HY)}" stroke="var(--line)"/>`;
for(let y=0;y<=HY;y++)s+=`<line x1="${PX(0)}" y1="${PY(y)}" x2="${PX(12)}" y2="${PY(y)}" stroke="var(--line)"/>`;
Hs.forEach(([a,b,y])=>{s+=`<line x1="${PX(a)}" y1="${PY(y)}" x2="${PX(b)}" y2="${PY(y)}" stroke="var(--ink)" stroke-width="2.6"/><text class="el b" x="${PX(a)-6}" y="${PY(y)-6}" text-anchor="end" data-appearance="bold">1</text><text class="el b" x="${PX(b)+6}" y="${PY(y)-6}" data-appearance="bold">2</text>`;});
Vs.forEach(([x,a,b])=>{s+=`<line x1="${PX(x)}" y1="${PY(a)}" x2="${PX(x)}" y2="${PY(b)}" stroke="var(--blue)" stroke-width="2.6"/><text class="el r" x="${PX(x)}" y="${PY(b)-8}" text-anchor="middle" data-appearance="bold">3</text>`;
  const c=Hs.filter(([h1,h2,y])=>h1<=x&&x<=h2&&a<=y&&y<=b);c.forEach(([,,y])=>s+=`<circle cx="${PX(x)}" cy="${PY(y)}" r="5.5" fill="var(--red)"/>`);
  s+=`<text class="el r" x="${PX(x)+8}" y="${PY(a)+16}">${c.length} open y in [${a}, ${b}]</text>`;});
s+=`<text class="el m" x="${PX(0)}" y="${PY(0)+24}">1 = horizontal opens, 2 = closes, 3 = vertical segment: count open horizontals in its y-range</text>`;
const sv=document.getElementById('c30-int');sv.setAttribute('viewBox','0 0 680 '+(PY(0)+34));sv.innerHTML=s;
}

/* Figure 3: closest pair */
{
const pts=[[1,2],[2,5],[3,1.5],[4,4],[5,6],[6,2.5],[7,4.6],[7.6,4.1],[9,1],[10,5],[11,3],[12,6]];const S=48,ox=30,oy=14,HY=7,PX=x=>ox+x*S,PY=y=>oy+(HY-y)*S;
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);let best=[0,1];for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)if(dist(pts[i],pts[j])<dist(pts[best[0]],pts[best[1]]))best=[i,j];
const cur=7;let d=Infinity;for(let i=0;i<cur;i++)for(let j=i+1;j<cur;j++)d=Math.min(d,dist(pts[i],pts[j]));
const [cx,cy]=pts[cur];let s='';
s+=`<line x1="${PX(cx)}" y1="${PY(0)}" x2="${PX(cx)}" y2="${PY(HY)}" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
s+=`<rect x="${PX(cx-d)}" y="${PY(cy+d)}" width="${d*S}" height="${2*d*S}" fill="var(--blue)" fill-opacity=".08" stroke="var(--blue)" stroke-dasharray="6 4" stroke-width="1.6"/>`;
s+=`<line x1="${PX(pts[best[0]][0])}" y1="${PY(pts[best[0]][1])}" x2="${PX(pts[best[1]][0])}" y2="${PY(pts[best[1]][1])}" stroke="var(--red)" stroke-width="2.4"/>`;
pts.forEach(([x,y],i)=>{const inBox=i<cur&&x>=cx-d&&Math.abs(y-cy)<=d;s+=`<circle cx="${PX(x)}" cy="${PY(y)}" r="${i===cur?8:6}" fill="var(${best.includes(i)?'--red':inBox?'--blue':i<cur?'--ink':'--muted'})"/>`;});
s+=svgTxt(PX(cx-d)-6,PY(cy+d)-8,`box: x ∈ [x − d, x], y ∈ [y − d, y + d], d ≈ ${d.toFixed(2)}`,'el b','start');
s+=`<text class="el r" x="${PX(9.2)}" y="${PY(4.6)}">closest pair, distance ${dist(pts[best[0]],pts[best[1]]).toFixed(2)}</text>`;
s+=`<text class="el m" x="${PX(0)}" y="${PY(0)+22}">grey: not reached by the sweep yet  ·  blue: the only candidates checked for the current point</text>`;
const sv=document.getElementById('c30-close');sv.setAttribute('viewBox','0 0 680 '+(PY(0)+32));sv.innerHTML=s;
}

/* Figure 4: Andrew's algorithm */
{
let pts,F,k;
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const gen=()=>{pts=[];let g=0;while(pts.length<14&&g++<4000){const p=[40+Math.random()*580,20+Math.random()*220];if(pts.every(q=>Math.hypot(p[0]-q[0],p[1]-q[1])>46))pts.push(p);}
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);F=[{hull:[],phase:'up',msg:`${pts.length} points sorted by x (numbered). Build the upper hull from left to right.`}];
  const hull=[];for(const pass of [0,1]){const start=hull.length,order=pass?[...pts.keys()].reverse():[...pts.keys()];
    for(const i of order){while(hull.length>=start+2&&cross(pts[hull[hull.length-2]],pts[hull[hull.length-1]],pts[i])>0){const r=hull.pop();F.push({hull:hull.slice(),pop:r,cur:i,phase:pass?'low':'up',msg:`Adding ${i+1} would make a left turn at ${r+1}, so <b>remove ${r+1}</b>.`});}
      hull.push(i);F.push({hull:hull.slice(),cur:i,phase:pass?'low':'up',msg:`Add point ${i+1} to the ${pass?'lower':'upper'} hull.`});}
    hull.pop();if(!pass)F.push({hull:hull.slice(),phase:'low',msg:'Upper hull done. Now the lower hull, going right to left.'});}
  F.push({hull:hull.slice(),done:true,phase:'done',msg:`Done: the convex hull has <b>${hull.length}</b> of the ${pts.length} points.`});k=0;};
const draw=()=>{const f=F[k];let s='';const Y=y=>280-y;
  if(f.hull.length>1){const pp=f.hull.map(i=>pts[i][0]+','+Y(pts[i][1])).join(' ');s+=f.done?`<polygon points="${pp}" fill="var(--blue)" fill-opacity=".1" stroke="var(--blue)" stroke-width="2.4"/>`:`<polyline points="${pp}" fill="none" stroke="var(--blue)" stroke-width="2.4"/>`;}
  pts.forEach((p,i)=>{const on=f.hull.includes(i),pop=f.pop===i,cur=f.cur===i;s+=`<circle cx="${p[0]}" cy="${Y(p[1])}" r="${cur||pop?7:5}" fill="var(${pop?'--red':on?'--blue':'--muted'})"/><text class="ix" x="${p[0]+8}" y="${Y(p[1])-7}">${i+1}</text>`;});
  if(f.pop!==undefined){const p=pts[f.pop];s+=`<circle cx="${p[0]}" cy="${Y(p[1])}" r="12" fill="none" stroke="var(--red)" stroke-width="2"/>`;}
  const sv=document.getElementById('c30-hull');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=s;
  document.getElementById('c30-hlog').innerHTML=f.msg;
  document.getElementById('c30-hstep').disabled=k>=F.length-1;document.getElementById('c30-hall').disabled=k>=F.length-1;document.getElementById('c30-hback').disabled=k<=0;};
document.getElementById('c30-hstep').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c30-hback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c30-hall').addEventListener('click',()=>{k=F.length-1;draw();});
document.getElementById('c30-hnew').addEventListener('click',()=>{gen();draw();});
gen();draw();
}
