import { svgTxt } from '../figures.js';

/* Chapter 14 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
let seed=12345;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
/* Figure 1: random lines */
{
let lm=1;
const rmax=th=>th<-Math.PI/2?0:th<0?Math.cos(th):th<Math.PI/2?Math.SQRT2*Math.cos(th-Math.PI/4):Math.sin(th);
const TB=[];{let acc=0;for(let k=0;k<=2000;k++){const th=-Math.PI+k/2000*2*Math.PI;if(k)acc+=rmax(th)*(2*Math.PI/2000);TB.push([th,acc]);}TB.forEach(p=>p[1]/=acc);}
const invTh=x=>{let lo=0,hi=TB.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(TB[m][1]<x)lo=m;else hi=m;}const [a,pa]=TB[lo],[b,pb]=TB[hi];return a+(b-a)*(x-pa)/((pb-pa)||1);};
const clip=(th,r)=>{const c=Math.cos(th),s=Math.sin(th),P=[];// x c + y s = r
  if(Math.abs(s)>1e-9){[0,1].forEach(x=>{const y=(r-x*c)/s;if(y>=0&&y<=1)P.push([x,y]);});}if(Math.abs(c)>1e-9){[0,1].forEach(y=>{const x=(r-y*s)/c;if(x>=0&&x<=1)P.push([x,y]);});}
  if(P.length<2)return null;let best=[P[0],P[1]],bl=0;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const l=Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1]);if(l>bl){bl=l;best=[P[i],P[j]];}}return best;};
let base=1;
const draw=()=>{const N=+$('c14-ln').value;$('c14-lnv').textContent=N;document.querySelectorAll('.chapter-text [data-lm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lm===lm?'true':'false'));
  seed=base*7919+lm;const L=[];
  while(L.length<N){let th,r;if(lm){th=invTh(rnd());r=rnd()*rmax(th);}else{const m=-4+8*rnd(),b=-4+9*rnd();// y = m x + b  ->  normal form
      const n=Math.hypot(m,1);let c=-m/n,s=1/n,rr=b/n;th=Math.atan2(s,c);if(rr<0){rr=-rr;th=th>0?th-Math.PI:th+Math.PI;}r=rr;}
    const seg=clip(th,r);if(seg&&Math.hypot(seg[0][0]-seg[1][0],seg[0][1]-seg[1][1])>1e-6)L.push({th,r,seg});}
  const S=230,O=[30,20],P=p=>[O[0]+p[0]*S,O[1]+(1-p[1])*S];let o=`<rect x="${O[0]}" y="${O[1]}" width="${S}" height="${S}" class="nd ce" data-figure-style="stroke-width:2"/>`;
  L.forEach(l=>{const a=P(l.seg[0]),b=P(l.seg[1]);o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" data-figure-style="stroke:var(--red);stroke-width:.8;opacity:.45"/>`;});
  const X0=310,W=360,Y0=30,H=210,X=t=>X0+(t+Math.PI)/(2*Math.PI)*W,Y=r=>Y0+H-r/1.45*H;
  o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/>`;let d='';for(let k=0;k<=400;k++){const t=-Math.PI+k/400*2*Math.PI;d+=(k?'L':'M')+X(t).toFixed(1)+','+Y(rmax(t)).toFixed(1);}
  o+=`<path d="${d}L${X(Math.PI)},${Y(0)}L${X(-Math.PI)},${Y(0)}Z" data-figure-style="fill:var(--blue-soft);stroke:var(--blue);stroke-width:1.6"/>`;
  L.forEach(l=>o+=`<circle cx="${X(l.th)}" cy="${Y(l.r)}" r="2" data-figure-style="fill:var(--red)"/>`);
  [-Math.PI,-Math.PI/2,0,Math.PI/2,Math.PI].forEach((t,i)=>o+=svgTxt(X(t),Y0+H+16,['−π','−π/2','0','π/2','π'][i],'ix'));o+=svgTxt(X0+W/2,Y0+H+32,'θ (normal angle); height = distance p','ix')+svgTxt(X0+8,Y0+16,'region of lines hitting the square','ix b','start');
  const avg=L.reduce((s,l)=>s+Math.hypot(l.seg[0][0]-l.seg[1][0],l.seg[0][1]-l.seg[1][1]),0)/L.length;
  const sv=$('c14-lines');sv.setAttribute('viewBox','0 0 680 284');sv.innerHTML=o;
  $('c14-llog').textContent=`${N} ${lm?'fair':'naive'} lines: average length inside the square = ${avg.toFixed(3)} (fair answer π/4 = 0.785). ${lm?'Dots fill the region uniformly.':'Dots bunch up: steep lines are over-represented.'}`;};
document.querySelectorAll('.chapter-text [data-lm]').forEach(b=>b.onclick=()=>{lm=+b.dataset.lm;draw();});$('c14-ln').oninput=draw;$('c14-lre').onclick=()=>{base++;draw();};draw();
}

/* Figure 2: Monte Carlo variance */
{
let mc=4;const NS=[1,4,16,64,256,1024,4096];
const M=[{p:x=>(6-x)/16,s:xi=>6-Math.sqrt(36-32*xi),v:56.8},{p:()=>0.25,s:xi=>4*xi,v:21.3},{p:x=>(x+2)/16,s:xi=>-2+Math.sqrt(4+32*xi),v:6.3},{p:x=>x/8,s:xi=>4*Math.sqrt(xi),v:0},{p:()=>0.25,v:21.3,strat:true}];
const est=(m,N)=>{if(m.strat){let s=0;for(let i=0;i<N;i++)s+=4*(i+rnd())/N;return 4*s/N;}let s=0;for(let i=0;i<N;i++){const x=m.s(rnd());s+=x/m.p(x);}return s/N;};
const draw=()=>{const N=NS[+$('c14-mn').value-1];$('c14-mnv').textContent=N;document.querySelectorAll('.chapter-text [data-mc]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mc===mc?'true':'false'));
  const m=M[mc],E=[];for(let k=0;k<2000;k++)E.push(est(m,N));const mean=E.reduce((a,b)=>a+b,0)/E.length,vr=E.reduce((a,b)=>a+(b-mean)**2,0)/E.length;
  const theory=m.strat?m.v/N**3:m.v/N;
  let o='';const X0=30,W=260,Y0=30,H=200,X=x=>X0+x/4*W,Y=v=>Y0+H-v/1.1*H;
  o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/>`;
  o+=`<path d="M${X(0)},${Y(0)}L${X(4)},${Y(1)}" class="e" data-figure-style="stroke-width:2"/>`+svgTxt(X(3.2),Y(0.95),'g(x) = x (shown ÷ 4)','ix','end');
  let d='';for(let k=0;k<=100;k++){const x=k/25;d+=(k?'L':'M')+X(x).toFixed(1)+','+Y(m.p(x)*4/4*1).toFixed(1);}o+=`<path d="${d}" fill="none" class="e r" data-figure-style="stroke-width:2.2"/>`+svgTxt(X(0.2),Y(m.p(0.2))-8,m.strat?'p = 1/4 per stratum':'p(x)','ix r','start');
  if(m.strat)for(let i=1;i<Math.min(N,16);i++)o+=`<line class="gr" x1="${X(4*i/Math.min(N,16))}" y1="${Y0}" x2="${X(4*i/Math.min(N,16))}" y2="${Y0+H}"/>`;
  for(let x=0;x<=4;x++)o+=svgTxt(X(x),Y0+H+16,x,'ix');
  const HX0=340,HW=320,lo=4,hi=12,B=48,cnt=new Array(B).fill(0);E.forEach(e=>{const k=Math.floor((e-lo)/(hi-lo)*B);if(k>=0&&k<B)cnt[k]++;});const mx=Math.max(...cnt,1);
  o+=`<rect class="nd ce" x="${HX0}" y="${Y0}" width="${HW}" height="${H}"/>`;cnt.forEach((c,k)=>{const h=c/mx*(H-10);o+=`<rect x="${HX0+k*HW/B+1}" y="${Y0+H-h}" width="${HW/B-2}" height="${h}" class="fb"/>`;});
  const X8=HX0+(8-lo)/(hi-lo)*HW;o+=`<line class="e r" x1="${X8}" y1="${Y0}" x2="${X8}" y2="${Y0+H}" data-figure-style="stroke-width:2"/>`+svgTxt(X8+4,Y0+14,'true value 8','ix r','start');
  [4,6,8,10,12].forEach(v=>o+=svgTxt(HX0+(v-lo)/(hi-lo)*HW,Y0+H+16,v,'ix'));o+=svgTxt(HX0+HW/2,Y0+H+32,'2,000 estimates','ix');
  const sv=$('c14-mc');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
  const need=theory>0?Math.ceil((m.strat?Math.cbrt(m.v/(0.008**2)):m.v/(0.008**2))):1;
  $('c14-mlog').textContent=`N = ${N}: mean of estimates ${mean.toFixed(3)}, measured variance ${vr.toExponential(2)}; book's formula ${m.strat?'21.3/N³':m.v+'/N'} gives ${theory.toExponential(2)}. Samples for a standard error of 0.008: about ${need.toLocaleString('en-US')}.`;};
document.querySelectorAll('.chapter-text [data-mc]').forEach(b=>b.onclick=()=>{mc=+b.dataset.mc;draw();});$('c14-mn').oninput=draw;$('c14-mrun').onclick=draw;draw();
}

/* Figure 3: warping samples */
{
let wp=1;
const draw=()=>{const n=+$('c14-pn').value,jit=$('c14-jit').checked;$('c14-pnv').textContent=n;document.querySelectorAll('.chapter-text [data-wp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wp===wp?'true':'false'));
  seed=4242;const G=16,pts=[];for(let i=0;i<G;i++)for(let j=0;j<G;j++){const u=jit?(i+rnd())/G:rnd(),v=jit?(j+rnd())/G:rnd();pts.push({u,v,c:(Math.floor(i/4)+Math.floor(j/4))%2?(Math.floor(i/4)*4+Math.floor(j/4))*22:null});}
  const S=220,O=[30,30],P=p=>[O[0]+p[0]*S,O[1]+(1-p[1])*S];let o=`<rect x="${O[0]}" y="${O[1]}" width="${S}" height="${S}" class="nd ce"/>`;
  const col=p=>p.c===null?'var(--muted)':`hsl(${p.c} 70% 50%)`;pts.forEach(p=>{const q=P([p.u,p.v]);o+=`<circle cx="${q[0]}" cy="${q[1]}" r="2.6" data-figure-style="fill:${col(p)}"/>`;});
  o+=svgTxt(O[0]+S/2,O[1]+S+20,'input (u, v) on the unit square','ix');
  const C=[480,140],R=110;let kept=0;
  if(wp<=1||wp===3){o+=`<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" class="e" data-figure-style="opacity:.5"/>`;
    pts.forEach(p=>{let x,y;if(wp===3){x=2*p.u-1;y=2*p.v-1;if(x*x+y*y>1)return;kept++;}else{const r=wp===0?p.v:Math.sqrt(p.v),ph=2*Math.PI*p.u;x=r*Math.cos(ph);y=r*Math.sin(ph);}o+=`<circle cx="${C[0]+x*R}" cy="${C[1]-y*R}" r="2.6" data-figure-style="fill:${col(p)}"/>`;});}
  else{o+=`<circle cx="${C[0]-60}" cy="${C[1]}" r="${R*0.75}" fill="none" class="e" data-figure-style="opacity:.5"/>`+svgTxt(C[0]-60,C[1]+R*0.75+18,'from above','ix');
    o+=`<path d="M${C[0]+60},${C[1]+30}A${R*0.75},${R*0.75} 0 0 1 ${C[0]+60+2*R*0.75},${C[1]+30}" fill="none" class="e" data-figure-style="opacity:.5"/><line class="e" x1="${C[0]+60}" y1="${C[1]+30}" x2="${C[0]+60+2*R*0.75}" y2="${C[1]+30}"/>`+svgTxt(C[0]+60+R*0.75,C[1]+48,'from the side','ix');
    pts.forEach(p=>{const th=Math.acos(Math.pow(1-p.u,1/(n+1))),ph=2*Math.PI*p.v,x=Math.sin(th)*Math.cos(ph),y=Math.sin(th)*Math.sin(ph),z=Math.cos(th);
      o+=`<circle cx="${C[0]-60+x*R*0.75}" cy="${C[1]-y*R*0.75}" r="2.2" data-figure-style="fill:${col(p)}"/><circle cx="${C[0]+60+R*0.75+x*R*0.75}" cy="${C[1]+30-z*R*0.75}" r="2.2" data-figure-style="fill:${col(p)}"/>`;});}
  const sv=$('c14-warp');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  $('c14-wlog').textContent=[`r = R·v: half the points land within r < R/2, which is only a quarter of the area.`,`r = R√v, φ = 2πu: equal areas get equal numbers of points, and each input stratum stays a compact patch.`,`θ = arccos((1 − u)^(1/(n+1))), φ = 2πv with n = ${n}: ${n===0?'uniform over the hemisphere':n===1?'cosine-weighted, the diffuse distribution':'a Phong lobe tightening around the normal'}.`,`Rejection kept ${kept} of 256 points (π/4 ≈ 78.5% expected); the discarded ones leave gaps in the stratification.`][wp];};
document.querySelectorAll('.chapter-text [data-wp]').forEach(b=>b.onclick=()=>{wp=+b.dataset.wp;draw();});$('c14-pn').oninput=draw;$('c14-jit').onchange=draw;draw();
}

/* Figure 4: Metropolis */
{
const f=x=>Math.exp(-((x+1.5)**2)/0.3)+0.6*Math.exp(-((x-1.2)**2)/0.6);
const Z=(()=>{let s=0;for(let k=0;k<=8000;k++){s+=f(-4+k/1000);}return s/1000;})();
let run=1;
const draw=()=>{const st=+$('c14-ms').value/100,bi=+$('c14-mb').value;$('c14-msv').textContent=st.toFixed(2);$('c14-mbv').textContent=bi;
  seed=999+run*31;let x=3.5,acc=0;const smp=[],tr=[];
  for(let k=0;k<20000;k++){const y=x+(rnd()*2-1)*st;const a=y<-4||y>4?0:Math.min(1,f(y)/f(x));if(rnd()<a){x=y;acc++;}if(k<300)tr.push(x);if(k>=bi)smp.push(x);}
  const B=60,cnt=new Array(B).fill(0);smp.forEach(v=>{const k=Math.floor((v+4)/8*B);if(k>=0&&k<B)cnt[k]++;});
  const X0=30,W=620,Y0=20,H=160,X=v=>X0+(v+4)/8*W,dens=cnt.map(c=>c/smp.length/(8/B)),mx=Math.max(...dens,f(-1.5)/Z)*1.1,Y=v=>Y0+H-v/mx*H;
  let o=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/>`;dens.forEach((dv,k)=>o+=`<rect x="${X0+k*W/B+1}" y="${Y(dv)}" width="${W/B-2}" height="${Y0+H-Y(dv)}" class="fb" data-figure-style="opacity:.75"/>`);
  let d='';for(let k=0;k<=400;k++){const v=-4+k/50;d+=(k?'L':'M')+X(v).toFixed(1)+','+Y(f(v)/Z).toFixed(1);}o+=`<path d="${d}" fill="none" class="e r" data-figure-style="stroke-width:2.4"/>`;
  [-4,-2,0,2,4].forEach(v=>o+=svgTxt(X(v),Y0+H+14,v,'ix'));o+=svgTxt(X0+W-6,Y0+16,'target f / ∫f (red) vs chain histogram (blue)','ix','end');
  const T0=210,TH=80,TY=v=>T0+TH-(v+4)/8*TH;let t='';tr.forEach((v,k)=>t+=(k?'L':'M')+(X0+k/299*W).toFixed(1)+','+TY(v).toFixed(1));
  o+=`<rect class="nd ce" x="${X0}" y="${T0}" width="${W}" height="${TH}"/><path d="${t}" fill="none" class="e" data-figure-style="stroke-width:1.2"/>`+svgTxt(X0+6,T0+14,'first 300 steps (x against time)','ix','start');
  if(bi>0&&bi<300)o+=`<line class="e r" stroke-dasharray="3 3" x1="${X0+bi/299*W}" y1="${T0}" x2="${X0+bi/299*W}" y2="${T0+TH}"/>`;
  const sv=$('c14-metro');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  $('c14-tlog').textContent=`Step ${st.toFixed(2)}: ${(acc/200).toFixed(1)}% of proposals accepted; ${smp.length.toLocaleString('en-US')} samples kept after discarding ${bi}. The chain started at x = 3.5, far from the main hump.`;};
['ms','mb'].forEach(k=>$('c14-'+k).oninput=draw);$('c14-mgo').onclick=()=>{run++;draw();};draw();
}
}
