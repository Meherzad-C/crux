import { svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: cross product */
{
let a=[4,2],b=[1,2],place='b';const sv=document.getElementById('c29-cross');
const XMIN=-2,XMAX=9,YMIN=-4,YMAX=6,S=28,ox=30,oy=14;const PX=x=>ox+(x-XMIN)*S,PY=y=>oy+(YMAX-y)*S;
const draw=msg=>{const cr=a[0]*b[1]-b[0]*a[1],t=[a[0]+b[0],a[1]+b[1]];let s=arrowDefs('c29-cross');
  for(let x=XMIN;x<=XMAX;x++)s+=`<line x1="${PX(x)}" y1="${PY(YMIN)}" x2="${PX(x)}" y2="${PY(YMAX)}" stroke="var(--line)" stroke-width="${x?1:1.6}"/>`;
  for(let y=YMIN;y<=YMAX;y++)s+=`<line x1="${PX(XMIN)}" y1="${PY(y)}" x2="${PX(XMAX)}" y2="${PY(y)}" stroke="var(--line)" stroke-width="${y?1:1.6}"/>`;
  s+=`<polygon points="${PX(0)},${PY(0)} ${PX(a[0])},${PY(a[1])} ${PX(t[0])},${PY(t[1])} ${PX(b[0])},${PY(b[1])}" fill="var(${cr>0?'--blue':cr<0?'--red':'--muted'})" fill-opacity=".15"/>`;
  s+=`<line x1="${PX(0)}" y1="${PY(0)}" x2="${PX(a[0])}" y2="${PY(a[1])}" stroke="var(--ink)" stroke-width="2.6" marker-end="url(#c29-cross-a)"/>`;
  s+=`<line x1="${PX(a[0])}" y1="${PY(a[1])}" x2="${PX(t[0])}" y2="${PY(t[1])}" stroke="var(--red)" stroke-width="2.6" marker-end="url(#c29-cross-r)"/>`;
  for(let x=XMIN;x<=XMAX;x++)for(let y=YMIN;y<=YMAX;y++)s+=`<rect x="${PX(x)-S/2}" y="${PY(y)-S/2}" width="${S}" height="${S}" fill="transparent" data-x="${x}" data-y="${y}" data-appearance="pointer"/>`;
  s+=`<text class="nl" x="${PX(a[0]/2)-10}" y="${PY(a[1]/2)-8}" text-anchor="end" data-appearance="ignore-pointer">a</text><text class="nl" x="${PX(a[0]+b[0]/2)+10}" y="${PY(a[1]+b[1]/2)-6}" data-appearance="fill-red ignore-pointer">b</text>`;
  const tx=PX(XMAX)+30;
  s+=`<text class="nl" x="${tx}" y="60">a = (${a[0]}, ${a[1]})</text><text class="nl" x="${tx}" y="86" data-appearance="fill-red">b = (${b[0]}, ${b[1]})</text>`;
  s+=svgTxt(tx,130,`a × b = ${a[0]}·${b[1]} − ${b[0]}·${a[1]}\n= ${cr}`,'nl','start');
  s+=`<text class="nl" x="${tx}" y="190" data-appearance="${cr>0?'fill-blue':cr<0?'fill-red':'fill-muted'}">${cr>0?'b turns left':cr<0?'b turns right':'no turn: collinear'}</text>`;
  s+=`<text class="el m" x="${tx}" y="214">parallelogram area ${Math.abs(cr)}</text>`;
  sv.setAttribute('viewBox',`0 0 680 ${PY(YMIN)+14}`);sv.innerHTML=s;
  document.getElementById('c29-clog').innerHTML=msg||`a × b = <b>${cr}</b>: ${cr>0?'positive, so b turns left (counterclockwise) after a.':cr<0?'negative, so b turns right (clockwise) after a.':'zero, so a and b lie on the same line.'}`;
  document.querySelectorAll('[data-c29p]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.c29p===place)));};
sv.addEventListener('click',e=>{const r=e.target.closest('[data-x]');if(!r)return;const p=[+r.dataset.x,+r.dataset.y];
  if(place==='b'){if(p[0]===a[0]&&p[1]===a[1])return;b=[p[0]-a[0],p[1]-a[1]];draw();}
  else{const t=[p[0]+b[0],p[1]+b[1]];if(t[0]<XMIN||t[0]>XMAX||t[1]<YMIN||t[1]>YMAX||(!p[0]&&!p[1])){draw('That would push b off the grid; pick another point for a.');return;}a=p;draw();}});
document.querySelectorAll('[data-c29p]').forEach(x=>x.addEventListener('click',()=>{place=x.dataset.c29p;draw();}));
document.querySelectorAll('[data-c29x]').forEach(x=>x.addEventListener('click',()=>{a=[4,2];b={'6':[1,2],'0':[2,1],'-8':[2,-1]}[x.dataset.c29x];draw();}));
draw();
}

/* Figure 2: ray casting */
{
const POLY=[[1,1],[9,1],[9,8],[6,4],[4,8],[2,5],[1,7]];let pt=[3,6];const sv=document.getElementById('c29-ray');
const S=38,ox=40,oy=12,H=9,PX=x=>ox+x*S,PY=y=>oy+(H-y)*S;
const draw=()=>{const [px,py]=pt,hits=[];
  for(let i=0;i<POLY.length;i++){const [x1,y1]=POLY[i],[x2,y2]=POLY[(i+1)%POLY.length];if((y1>py)!==(y2>py)){const xi=x1+(py-y1)*(x2-x1)/(y2-y1);if(xi>px)hits.push(xi);}}
  const inside=hits.length%2===1;let s=`<rect x="${PX(0)}" y="${PY(H)}" width="${10*S}" height="${H*S}" fill="transparent" id="c29-rayhit" data-appearance="crosshair"/>`;
  for(let x=0;x<=10;x++)s+=`<line x1="${PX(x)}" y1="${PY(0)}" x2="${PX(x)}" y2="${PY(H)}" stroke="var(--line)" data-appearance="ignore-pointer"/>`;
  for(let y=0;y<=H;y++)s+=`<line x1="${PX(0)}" y1="${PY(y)}" x2="${PX(10)}" y2="${PY(y)}" stroke="var(--line)" data-appearance="ignore-pointer"/>`;
  s+=`<polygon points="${POLY.map(([x,y])=>PX(x)+','+PY(y)).join(' ')}" fill="var(--blue)" fill-opacity=".14" stroke="var(--blue)" stroke-width="2" data-appearance="ignore-pointer"/>`;
  s+=`<line x1="${PX(px)}" y1="${PY(py)}" x2="${PX(10)}" y2="${PY(py)}" stroke="var(--red)" stroke-width="1.8" stroke-dasharray="6 4" data-appearance="ignore-pointer"/>`;
  hits.forEach(x=>s+=`<circle cx="${PX(x)}" cy="${PY(py)}" r="5" fill="var(--red)" data-appearance="ignore-pointer"/>`);
  s+=`<circle cx="${PX(px)}" cy="${PY(py)}" r="7" fill="var(${inside?'--blue':'--ink'})" stroke="var(--bg)" stroke-width="2" data-appearance="ignore-pointer"/>`;
  s+=svgTxt(PX(10)+24,60,`${hits.length} crossing${hits.length===1?'':'s'}`,'nl','start');
  s+=`<text class="nl" x="${PX(10)+24}" y="90" data-appearance="${inside?'fill-blue':'fill-red'}">${inside?'odd: inside':'even: outside'}</text>`;
  sv.setAttribute('viewBox',`0 0 680 ${PY(0)+14}`);sv.innerHTML=s;
  document.getElementById('c29-rlog').innerHTML=`Point (${px.toFixed(1)}, ${py.toFixed(1)}): the ray to the right crosses the boundary <b>${hits.length}</b> time${hits.length===1?'':'s'}, so the point is <b>${inside?'inside':'outside'}</b>.`;};
sv.addEventListener('click',e=>{const m=sv.getScreenCTM();if(!m)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());const x=(p.x-ox)/S,y=H-(p.y-oy)/S;if(x<0||x>10||y<0||y>H)return;pt=[Math.round(x*10)/10+0.013,Math.round(y*10)/10+0.017];draw();});
draw();
}

/* Figure 3: shoelace and Pick */
{
const P=[[2,4],[5,5],[7,3],[4,1],[4,3]];let view='trap';
const S=50,ox=40,oy=14,H=6,PX=x=>ox+x*S,PY=y=>oy+(H-y)*S;
const area2=Math.abs(P.reduce((s,[x,y],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-u*y;},0));
const onSeg=(x,y)=>P.some(([x1,y1],i)=>{const [x2,y2]=P[(i+1)%P.length];return (x2-x1)*(y-y1)-(y2-y1)*(x-x1)===0&&Math.min(x1,x2)<=x&&x<=Math.max(x1,x2)&&Math.min(y1,y2)<=y&&y<=Math.max(y1,y2);});
const inside=(x,y)=>{let c=0;for(let i=0;i<P.length;i++){const [x1,y1]=P[i],[x2,y2]=P[(i+1)%P.length];if((y1>y)!==(y2>y)){const xi=x1+(y-y1)*(x2-x1)/(y2-y1);if(xi>x)c++;}}return c%2===1;};
const draw=()=>{let s='';
  for(let x=0;x<=8;x++)s+=`<line x1="${PX(x)}" y1="${PY(0)}" x2="${PX(x)}" y2="${PY(H)}" stroke="var(--line)"/>`;
  for(let y=0;y<=H;y++)s+=`<line x1="${PX(0)}" y1="${PY(y)}" x2="${PX(8)}" y2="${PY(y)}" stroke="var(--line)"/>`;
  let inn=0,bd=0;
  if(view==='trap')P.forEach(([x1,y1],i)=>{const [x2,y2]=P[(i+1)%P.length];if(x1===x2)return;s+=`<polygon points="${PX(x1)},${PY(0)} ${PX(x1)},${PY(y1)} ${PX(x2)},${PY(y2)} ${PX(x2)},${PY(0)}" fill="var(${x2>x1?'--blue':'--red'})" fill-opacity=".16" stroke="var(${x2>x1?'--blue':'--red'})" stroke-dasharray="4 3"/>`;});
  s+=`<polygon points="${P.map(([x,y])=>PX(x)+','+PY(y)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2.4"/>`;
  if(view==='pick')for(let x=0;x<=8;x++)for(let y=0;y<=H;y++){const b=onSeg(x,y),i=!b&&inside(x,y);if(b)bd++;if(i)inn++;if(b||i)s+=`<circle cx="${PX(x)}" cy="${PY(y)}" r="6" fill="var(${b?'--red':'--blue'})"/>`;}
  P.forEach(([x,y])=>s+=`<text class="el" x="${PX(x)+(x===7?10:x===2?-10:0)}" y="${PY(y)+(y===1?20:-10)}" text-anchor="${x===7?'start':x===2?'end':'middle'}">(${x},${y})</text>`);
  const tx=PX(8)+26;
  if(view==='trap')s+=svgTxt(tx,70,`edges running right: + (blue)\nedges running left: − (red)\n\nsum of cross products = ${area2}\narea = ${area2}/2`,'el','start');
  else s+=svgTxt(tx,70,`interior points a = ${inn}\nboundary points b = ${bd}\n\na + b/2 − 1\n= ${inn} + ${bd}/2 − 1 = ${area2}/2`,'el','start');
  const sv=document.getElementById('c29-area');sv.setAttribute('viewBox',`0 0 680 ${PY(0)+16}`);sv.innerHTML=s;
  document.getElementById('c29-alog').innerHTML=view==='trap'?`Shoelace: ½·|${P.map(([x,y],i)=>{const [u,v]=P[(i+1)%P.length];return `(${x}·${v} − ${u}·${y})`;}).join(' + ')}| = <b>${area2}/2</b>.`:`Pick: ${inn} interior + ${bd}/2 boundary − 1 = <b>${area2}/2</b>.`;};
document.querySelectorAll('[data-c29a]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.c29a;document.querySelectorAll('[data-c29a]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 4: rotation */
{
const pts={A:[3,3],B:[4,1],C:[1,3],D:[2,1]};let s='';
const L={S:44,ox:30,oy:20,H:4},PX=x=>L.ox+x*L.S,PY=y=>L.oy+(L.H-y)*L.S;
for(let x=0;x<=5;x++)s+=`<line x1="${PX(x)}" y1="${PY(0)}" x2="${PX(x)}" y2="${PY(L.H)}" stroke="var(--line)"/>`;
for(let y=0;y<=L.H;y++)s+=`<line x1="${PX(0)}" y1="${PY(y)}" x2="${PX(5)}" y2="${PY(y)}" stroke="var(--line)"/>`;
s+=`<path d="M${PX(4)},${PY(1)} H${PX(1)} V${PY(3)}" fill="none" stroke="var(--red)" stroke-width="2.4"/>`;
Object.entries(pts).forEach(([n,[x,y]])=>{s+=`<circle cx="${PX(x)}" cy="${PY(y)}" r="6" fill="var(${n==='B'||n==='C'?'--red':'--blue'})"/><text class="nl" x="${PX(x)+9}" y="${PY(y)-8}">${n}</text>`;});
s+=`<text class="el" x="${PX(2.5)}" y="${PY(0)+22}" text-anchor="middle">Manhattan B–C: 3 + 2 = 5</text>`;
const R={S:30,ox:400,oy:20,xmin:2,ymax:3},QX=x=>R.ox+(x-R.xmin)*R.S,QY=y=>R.oy+(R.ymax-y)*R.S;
for(let x=2;x<=7;x++)s+=`<line x1="${QX(x)}" y1="${QY(-4)}" x2="${QX(x)}" y2="${QY(3)}" stroke="var(--line)"/>`;
for(let y=-4;y<=3;y++)s+=`<line x1="${QX(2)}" y1="${QY(y)}" x2="${QX(7)}" y2="${QY(y)}" stroke="var(--line)" ${y===0?'stroke-width="1.6"':''}/>`;
const rot=Object.fromEntries(Object.entries(pts).map(([n,[x,y]])=>[n,[x+y,y-x]]));
s+=`<line x1="${QX(7.4)}" y1="${QY(-3)}" x2="${QX(7.4)}" y2="${QY(2)}" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 3"/><text class="el r" x="${QX(7.4)+8}" y="${QY(-0.5)}">Δy' = 5</text>`;
Object.entries(rot).forEach(([n,[x,y]])=>{s+=`<circle cx="${QX(x)}" cy="${QY(y)}" r="6" fill="var(${n==='B'||n==='C'?'--red':'--blue'})"/><text class="nl" x="${QX(x)-9}" y="${QY(y)-8}" text-anchor="end">${n}′</text>`;});
s+=`<text class="el" x="${QX(4.5)}" y="${QY(-4)+22}" text-anchor="middle">rotated: max(|Δx'|, |Δy'|) = 5</text>`;
const sv=document.getElementById('c29-rot');sv.setAttribute('viewBox','0 0 680 '+(QY(-4)+34));sv.innerHTML=s;
}
