import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 25 figures */
{
const $=id=>document.getElementById(id);
/* Figure 1: frame timeline */
{
let fps=30;
const draw=()=>{const cpu=+$('c25-cpu').value,gpu=+$('c25-gpu').value,buf=$('c25-buf').checked;$('c25-cpuv').textContent=cpu+' ms';$('c25-gpuv').textContent=gpu+' ms';
  document.querySelectorAll('.chapter-text [data-fps]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fps===fps?'true':'false'));
  const VS=1000/60,minI=1000/fps,F=8,cs=[],ce=[],gs=[],ge=[],pr=[];
  for(let i=0;i<F;i++){let c0=i?ce[i-1]:0;if(buf){if(i>=2)c0=Math.max(c0,gs[i-1]);}else if(i)c0=Math.max(c0,pr[i-1]);if(i)c0=Math.max(c0,pr[i-1]-(buf?minI:0));
    cs[i]=c0;ce[i]=c0+cpu;gs[i]=Math.max(ce[i],i?ge[i-1]:0);ge[i]=gs[i]+gpu;let p=Math.ceil(ge[i]/VS)*VS;if(i)p=Math.max(p,Math.ceil((pr[i-1]+minI-0.01)/VS)*VS);pr[i]=p;}
  const SC=3.0,X0=60,X=t=>X0+t*SC,TM=200;let o='';
  for(let t=0;t<=TM;t+=VS)o+=`<line x1="${X(t).toFixed(1)}" y1="30" x2="${X(t).toFixed(1)}" y2="190" class="gr" stroke-dasharray="2 4"/>`;
  const cols=['var(--blue)','#2e9e5b'];
  for(let i=0;i<F;i++){if(cs[i]>TM)break;const w1=Math.min(ce[i],TM)-cs[i],w2=Math.min(ge[i],TM)-gs[i];
    o+=`<rect x="${X(cs[i]).toFixed(1)}" y="50" width="${Math.max(0,w1*SC-1).toFixed(1)}" height="34" rx="3" data-figure-style="fill:${cols[i%2]};opacity:.85"/>`;
    if(gs[i]<TM)o+=`<rect x="${X(gs[i]).toFixed(1)}" y="110" width="${Math.max(0,w2*SC-1).toFixed(1)}" height="34" rx="3" data-figure-style="fill:${cols[i%2]};opacity:.85"/>`;
    if(w1*SC>22)o+=svgTxt(X(cs[i])+w1*SC/2,72,'F'+(i+1),'ix');if(gs[i]<TM&&w2*SC>22)o+=svgTxt(X(gs[i])+w2*SC/2,132,'F'+(i+1),'ix');
    if(pr[i]<=TM)o+=`<path d="M${X(pr[i]).toFixed(1)},150l-5,10h10z" data-figure-style="fill:var(--red)"/>`;}
  o+=svgTxt(X0-8,72,'CPU','ix','end')+svgTxt(X0-8,132,'GPU','ix','end')+svgTxt(X0-8,168,'shown','ix','end');
  for(let t=0;t<=TM;t+=50)o+=svgTxt(X(t),210,t+' ms','ix');o+=svgTxt(X0,24,'dotted lines: 60 Hz display refreshes','ix','start');
  const sv=$('c25-frame');sv.setAttribute('viewBox','0 0 680 222');sv.innerHTML=o;
  const iv=(pr[F-1]-pr[3])/(F-4),lat=pr[5]-cs[5];
  $('c25-flog').textContent=`Steady state: a new frame every ${iv.toFixed(1)} ms (${(1000/iv).toFixed(1)} fps; target ${fps})${iv<=minI+0.5?': budget met':': budget missed'}. Input-to-display latency ≈ ${lat.toFixed(0)} ms. ${buf?'CPU and GPU overlap, so the slower one sets the pace.':'CPU and GPU take turns, so their times add.'}`;};
document.querySelectorAll('.chapter-text [data-fps]').forEach(b=>b.onclick=()=>{fps=+b.dataset.fps;draw();});['cpu','gpu'].forEach(k=>$('c25-'+k).oninput=draw);$('c25-buf').onchange=draw;draw();
}

/* Figure 2: GPU bottleneck */
{
const draw=()=>{const res=+$('c25-res').value/100,tri=+$('c25-tri').value/10,ops=+$('c25-sh').value,tx=+$('c25-tx').value;
  $('c25-resv').textContent=Math.round(res*100)+'%';$('c25-triv').textContent=tri.toFixed(1)+' M';$('c25-shv').textContent=ops+' ops';$('c25-txv').textContent=tx;
  const px=1920*1080*res*res/1e6,U=[['Vertex processing',tri*12],['Pixel shading',px*ops*0.217],['Texture fetching',px*tx*1.8],['Blending (2.5× overdraw)',px*2.5*2.0]];
  const mx=Math.max(...U.map(u=>u[1])),bi=U.findIndex(u=>u[1]===mx),X0=190,SC=Math.min(12,440/Math.max(mx,33.3));let o='';
  U.forEach(([n,t],i)=>{const y=30+i*52;o+=svgTxt(X0-10,y+22,n,'ix','end')+`<rect x="${X0}" y="${y}" width="${(t*SC).toFixed(1)}" height="32" rx="3" data-figure-style="fill:${i===bi?'var(--red)':'var(--blue)'};opacity:.85"/>`+svgTxt(X0+t*SC+8,y+22,t.toFixed(1)+' ms','ix','start');});
  [[33.3,'30 fps'],[16.7,'60 fps']].forEach(([t,l])=>{if(X0+t*SC<670)o+=`<line x1="${X0+t*SC}" y1="20" x2="${X0+t*SC}" y2="240" class="e" stroke-dasharray="4 4"/>`+svgTxt(X0+t*SC,252,l,'ix');});
  const sv=$('c25-bott');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
  const second=[...U].sort((a,b)=>b[1]-a[1])[1];
  $('c25-blog').textContent=`Frame time ${mx.toFixed(1)} ms (${(1000/mx).toFixed(0)} fps), set by ${U[bi][0].toLowerCase()}. Halving any other load saves nothing; halving the bottleneck gives ${Math.max(mx/2,second[1]).toFixed(1)} ms, limited next by ${second[0].toLowerCase()}.`;};
['res','tri','sh','tx'].forEach(k=>$('c25-'+k).oninput=draw);draw();
}

/* Figure 3: overdraw and depth culling */
{
let ov=2;const GW=64,GH=36,CS=10;
const draw=()=>{const n=+$('c25-n').value;$('c25-nv').textContent=n;document.querySelectorAll('.chapter-text [data-ov]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ov===ov?'true':'false'));
  let s=4242;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296;
  const R=[];for(let i=0;i<n;i++){const w=10+rnd()*28,h=8+rnd()*18,x=rnd()*(GW-w),y=rnd()*(GH-h);R.push({x,y,w,h,d:rnd(),gx:(rnd()-0.5)*0.03,gy:(rnd()-0.5)*0.03});}
  const dep=(r,px,py)=>r.d+r.gx*(px-r.x-r.w/2)+r.gy*(py-r.y-r.h/2);
  let order=R.slice();if(ov===1)order.sort((a,b)=>b.d-a.d);if(ov===2||ov===3)order.sort((a,b)=>a.d-b.d);
  const Z=new Float32Array(GW*GH).fill(1e9),cnt=new Uint16Array(GW*GH);let frags=0;
  if(ov===3){for(const r of order)for(let y=Math.floor(r.y);y<Math.ceil(r.y+r.h);y++)for(let x=Math.floor(r.x);x<Math.ceil(r.x+r.w);x++){frags++;Z[y*GW+x]=Math.min(Z[y*GW+x],dep(r,x+.5,y+.5));}}
  for(const r of order)for(let y=Math.floor(r.y);y<Math.ceil(r.y+r.h);y++)for(let x=Math.floor(r.x);x<Math.ceil(r.x+r.w);x++){frags++;const k=y*GW+x,d=dep(r,x+.5,y+.5);
    if(ov===0){cnt[k]++;continue;}if(ov===3){if(d<=Z[k]+1e-6)cnt[k]++;continue;}if(d<Z[k]){Z[k]=d;cnt[k]++;}}
  const heat=['','#2a6fb0','#2e9e5b','#c9a227','#e07b24','#d9480f','#a01a4a'];let o='',tot=0,cov=0;
  for(let k=0;k<GW*GH;k++){const c=cnt[k];if(!c)continue;tot+=c;cov++;o+=`<rect x="${(k%GW)*CS}" y="${Math.floor(k/GW)*CS}" width="${CS}" height="${CS}" data-figure-style="fill:${heat[Math.min(6,c)]}"/>`;}
  [1,2,3,4,5,6].forEach((c,i)=>o+=`<rect x="${10+i*70}" y="372" width="14" height="14" data-figure-style="fill:${heat[c]}"/>`+svgTxt(30+i*70,384,c===6?'6+':c+'×','ix','start'));
  const sv=$('c25-over');sv.setAttribute('viewBox',`0 0 ${GW*CS} 394`);sv.innerHTML=o;
  $('c25-olog').textContent=`${n} objects cover ${cov} of ${GW*GH} pixels. Pixel shader runs: ${tot} (${(tot/cov).toFixed(2)} per covered pixel). Fragments rasterised: ${frags}${ov===3?' (each object drawn twice)':''}.`;};
document.querySelectorAll('.chapter-text [data-ov]').forEach(b=>b.onclick=()=>{ov=+b.dataset.ov;draw();});$('c25-n').oninput=draw;draw();
}

/* Figure 4: production pipelines */
{
let o=arrowDefs('c25-p');const BW=140,BH=40;
const box=(x,y,l,acc)=>`<rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="6" class="nd"${acc?' data-figure-style="stroke:var(--red);stroke-width:2.2"':''}/>`+svgTxt(x+BW/2,y+25,l,'ix');
const ar=(x1,y1,x2,y2)=>`<path class="e" marker-end="url(#c25-p-a)" d="M${x1},${y1}L${x2},${y2}"/>`;
o+=svgTxt(10,22,'Game production','nl','start');
const R1=['Concept','Greenlight demo','Pre-production','Full production'],R2=['Alpha (internal QA)','Beta (external QA)','Gold master','Patches and DLC'];
R1.forEach((l,i)=>{o+=box(10+i*170,34,l,i===2);if(i<3)o+=ar(10+i*170+BW,54,10+(i+1)*170-4,54);});
o+=`<path class="e" marker-end="url(#c25-p-a)" d="M${10+3*170+BW/2},74 L${10+3*170+BW/2},84 L${10+BW/2},84 L${10+BW/2},92"/>`;
R2.forEach((l,i)=>{o+=box(10+i*170,96,l,false);if(i<3)o+=ar(10+i*170+BW,116,10+(i+1)*170-4,116);});
o+=svgTxt(10,170,'Art asset pipeline','nl','start');
const A1=['Model + UV layout','Detail sculpt','Bake normal map','Paint textures'];
A1.forEach((l,i)=>{o+=box(10+i*170,182,l,false);if(i<3)o+=ar(10+i*170+BW,202,10+(i+1)*170-4,202);});
o+=`<path class="e" marker-end="url(#c25-p-a)" d="M${10+3*170+BW/2},222 L${10+3*170+BW/2},232 L${10+BW/2},232 L${10+BW/2},240"/>`;
o+=box(10,244,'Shader setup',false)+box(180,244,'Lighting: lightmaps',true)+box(350,244,'Rig + skin weights',true)+box(520,244,'Animate, morph targets',true);
o+=ar(10+BW,264,176,264)+`<path class="e" marker-end="url(#c25-p-a)" d="M${10+BW/2},284 L${10+BW/2},300 L${350+BW/2},300 L${350+BW/2},288"/>`+ar(350+BW,264,516,264);
o+=svgTxt(180+BW/2,318,'scenery','ix')+svgTxt(520+BW/2,318,'characters','ix');
const sv=$('c25-prod');sv.setAttribute('viewBox','0 0 680 328');sv.innerHTML=o;
}
}
