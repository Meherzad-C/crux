import { svgTxt } from '../figures.js';

/* Chapter 26 figures */
{
const $=id=>document.getElementById(id);
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
/* Figure 1: GEB topics, list vs node-link */
{
let gv=1,sel='Paradoxes';
const E=[['Infinity','Lewis Carroll'],['Infinity','Zeno'],['Infinity','Paradoxes'],['Infinity','Halting problem'],['Zeno','Lewis Carroll'],['Paradoxes','Lewis Carroll'],['Paradoxes','Epimenides'],['Paradoxes','Self-ref'],['Epimenides','Self-ref'],['Epimenides','Tarski'],['Halting problem','Decision procedures'],['Halting problem','Turing'],['Lewis Carroll','Wordplay'],['Tarski','Truth vs. provability'],['Tarski','Undecidability']];
const POS={'Infinity':[340,32],'Zeno':[130,96],'Paradoxes':[340,96],'Halting problem':[560,96],'Lewis Carroll':[150,164],'Epimenides':[340,164],'Decision procedures':[500,164],'Turing':[630,164],'Wordplay':[110,232],'Self-ref':[260,232],'Tarski':[420,232],'Truth vs. provability':[300,300],'Undecidability':[520,300]};
const nb=n=>E.filter(e=>e.includes(n)).map(e=>e[0]===n?e[1]:e[0]);
const draw=()=>{document.querySelectorAll('.chapter-text [data-gv]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.gv===gv?'true':'false'));
  const one=new Set(nb(sel)),two=new Set();one.forEach(n=>nb(n).forEach(m=>{if(m!==sel&&!one.has(m))two.add(m);}));
  const ecol=e=>e.includes(sel)?'var(--red)':(one.has(e[0])&&two.has(e[1]))||(one.has(e[1])&&two.has(e[0]))?'var(--blue)':null;
  let o='';
  if(gv===1){E.forEach(e=>{const a=POS[e[0]],b=POS[e[1]],c=ecol(e);o+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="e" data-figure-style="${c?'stroke:'+c+';stroke-width:2.6':'opacity:.55'}"/>`;});
    Object.entries(POS).forEach(([n,p])=>{const w=n.length*7.2+18,fill=n===sel?'var(--red)':one.has(n)?'#f2a07a':two.has(n)?'#8fbde8':'var(--bg)';
      o+=`<g data-node="${n}" data-figure-style="cursor:pointer"><rect x="${(p[0]-w/2).toFixed(1)}" y="${p[1]-13}" width="${w.toFixed(1)}" height="26" rx="13" class="nd" data-figure-style="fill:${fill}"/>`+svgTxt(p[0],p[1]+4,n,'ix')+'</g>';});}
  else{E.forEach((e,i)=>{const c=ecol(e),x=i<8?40:360,y=40+(i%8)*34;o+=`<rect data-node="${e[0]}" x="${x-8}" y="${y-18}" width="300" height="26" rx="4" data-figure-style="fill:${c?c:'transparent'};opacity:${c?0.25:0};cursor:pointer"/>`+svgTxt(x,y,`${e[0]}  –  ${e[1]}`,'ix','start');});}
  const sv=$('c26-geb');sv.setAttribute('viewBox','0 0 680 322');sv.innerHTML=o;
  sv.querySelectorAll('[data-node]').forEach(g=>g.addEventListener('click',()=>{sel=g.getAttribute('data-node');draw();}));
  $('c26-glog').textContent=`${sel}: one step to ${[...one].join(', ')}; two steps to ${two.size?[...two].join(', '):'nothing more'}.`;};
document.querySelectorAll('.chapter-text [data-gv]').forEach(b=>b.onclick=()=>{gv=+b.dataset.gv;draw();});draw();
}

/* Figure 2: channel rankings */
{
let dt=0;
const RANK=[['Position','Length','Angle','Slope','Area','Volume','Lightness','Saturation','Hue','Texture','Connection','Containment','Shape'],
 ['Position','Lightness','Saturation','Hue','Texture','Connection','Containment','Length','Angle','Slope','Area','Volume','Shape'],
 ['Position','Hue','Texture','Connection','Containment','Lightness','Saturation','Shape','Length','Angle','Slope','Area','Volume']];
const ex=(ch,x,y)=>{let o='';for(let k=0;k<4;k++){const cx=x+k*44,v=(k+1)/4;
  if(ch==='Position')o+=`<circle cx="${cx+10}" cy="${y+8-v*10}" r="3.5" class="fk"/>`;
  else if(ch==='Length')o+=`<rect x="${cx}" y="${y-2}" width="${8+v*28}" height="6" class="fk"/>`;
  else if(ch==='Angle'){const a=v*Math.PI/2;o+=`<path d="M${cx+4},${y+6}L${cx+24},${y+6}M${cx+4},${y+6}L${(cx+4+20*Math.cos(a)).toFixed(1)},${(y+6-20*Math.sin(a)*0.5).toFixed(1)}" class="e" data-figure-style="stroke-width:2"/>`;}
  else if(ch==='Slope')o+=`<line x1="${cx+4}" y1="${y+8}" x2="${cx+26}" y2="${(y+8-v*12).toFixed(1)}" class="e" data-figure-style="stroke-width:2.4"/>`;
  else if(ch==='Area'){const s=4+v*10;o+=`<rect x="${cx+14-s/2}" y="${y+3-s/2}" width="${s}" height="${s}" class="fk"/>`;}
  else if(ch==='Volume'){const s=3+v*8;o+=`<path d="M${cx+8},${y+8}h${s}v${-s}h${-s}z M${cx+8},${y+8-s}l4,-4h${s}l-4,4 M${cx+8+s},${y+8}l4,-4v${-s}" class="e" data-figure-style="fill:var(--muted);fill-opacity:.5"/>`;}
  else if(ch==='Lightness'){const g=Math.round(40+v*190);o+=`<rect x="${cx+2}" y="${y-5}" width="24" height="14" data-figure-style="fill:rgb(${g},${g},${g})"/>`;}
  else if(ch==='Saturation')o+=`<rect x="${cx+2}" y="${y-5}" width="24" height="14" data-figure-style="fill:hsl(10,${Math.round(v*90)}%,55%)"/>`;
  else if(ch==='Hue')o+=`<rect x="${cx+2}" y="${y-5}" width="24" height="14" data-figure-style="fill:hsl(${[210,20,120,280][k]},70%,50%)"/>`;
  else if(ch==='Texture'){o+=`<rect x="${cx+2}" y="${y-5}" width="24" height="14" fill="none" class="e"/>`;for(let i=0;i<=k+1;i++)o+=`<line x1="${(cx+2+24*i/(k+2)).toFixed(1)}" y1="${y-5}" x2="${(cx+2+24*i/(k+2)).toFixed(1)}" y2="${y+9}" class="e"/>`;}
  else if(ch==='Connection'){o+=`<circle cx="${cx+6}" cy="${y+2}" r="3" class="fk"/><circle cx="${cx+24}" cy="${y+2}" r="3" class="fk"/>`;if(k%2)o+=`<line x1="${cx+6}" y1="${y+2}" x2="${cx+24}" y2="${y+2}" class="e" data-figure-style="stroke-width:2"/>`;}
  else if(ch==='Containment'){o+=`<circle cx="${cx+14}" cy="${y+2}" r="3" class="fk"/>`;if(k%2)o+=`<rect x="${cx+4}" y="${y-6}" width="20" height="16" rx="3" fill="none" class="e"/>`;}
  else{const s=[`<circle cx="${cx+14}" cy="${y+2}" r="6" class="fk"/>`,`<rect x="${cx+8}" y="${y-4}" width="12" height="12" class="fk"/>`,`<path d="M${cx+14},${y-5}l7,13h-14z" class="fk"/>`,`<path d="M${cx+14},${y-5}l7,7l-7,7l-7,-7z" class="fk"/>`];o+=s[k];}}
  return o;};
const draw=()=>{document.querySelectorAll('.chapter-text [data-dt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dt===dt?'true':'false'));
  let o=svgTxt(20,20,'most accurate','ix','start');RANK[dt].forEach((c,i)=>{const y=40+i*21;o+=svgTxt(26,y+5,(i+1)+'.','ix','end')+svgTxt(34,y+5,c,'ix','start')+ex(c,170,y);});o+=svgTxt(20,40+13*21+8,'least accurate','ix','start');
  const sv=$('c26-rank');sv.setAttribute('viewBox','0 0 400 330');sv.innerHTML=o;
  const r=RANK[dt],pos=c=>r.indexOf(c)+1;$('c26-rlog').textContent=`${['Quantitative','Ordered','Categorical'][dt]} data: position first, then ${r.slice(1,4).join(', ').toLowerCase()}. Length ranks ${pos('Length')}, hue ${pos('Hue')}, lightness ${pos('Lightness')}, shape ${pos('Shape')} of 13.`;};
document.querySelectorAll('.chapter-text [data-dt]').forEach(b=>b.onclick=()=>{dt=+b.dataset.dt;draw();});draw();
}

/* Figure 3: colormaps */
{
let cm=0;
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
const ramp=stops=>t=>{for(let i=1;i<stops.length;i++)if(t<=stops[i][0]){const [t0,c0]=stops[i-1],[t1,c1]=stops[i],f=(t-t0)/(t1-t0),a=hex(c0),b=hex(c1);return a.map((v,k)=>v+(b[k]-v)*f);}return hex(stops[stops.length-1][1]);};
const MAPS=[t=>[Math.min(1,Math.max(0,1.5-Math.abs(4*t-3))),Math.min(1,Math.max(0,1.5-Math.abs(4*t-2))),Math.min(1,Math.max(0,1.5-Math.abs(4*t-1)))],
 ramp([[0,'#0b1a2e'],[0.25,'#2c4a6b'],[0.5,'#5f86a3'],[0.75,'#a7c1d3'],[1,'#ffffff']]),
 ramp([[0,'#08306b'],[0.499,'#4a98c9'],[0.5,'#78c679'],[0.7,'#c8c08a'],[0.88,'#e8dcc4'],[1,'#ffffff']]),
 ramp([[0,'#2166ac'],[0.25,'#92c5de'],[0.5,'#f7f7f7'],[0.75,'#dfc27d'],[1,'#8c510a']])];
const lin=c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4,enc=c=>{c=Math.max(0,Math.min(1,c));return c<=0.0031308?12.92*c:1.055*c**(1/2.4)-0.055;};
const cvd=rgb=>{const l=rgb.map(lin),r=0.29275*l[0]+0.70725*l[1],b=-0.02234*l[0]+0.02234*l[1]+l[2];return [r,r,b].map(enc);};
const Lstar=rgb=>{const l=rgb.map(lin),Y=0.2126*l[0]+0.7152*l[1]+0.0722*l[2];return Y>0.008856?116*Math.cbrt(Y)-16:903.3*Y;};
const G=[[0.3,0.35,0.9,0.22],[0.72,0.6,1.1,0.18],[0.55,0.2,0.6,0.1],[0.15,0.75,0.5,0.12],[0.85,0.85,-0.7,0.2]];
const elev=(x,y)=>{let e=-0.55;G.forEach(([cx,cy,a,s])=>e+=a*Math.exp(-((x-cx)**2+(y-cy)**2)/(2*s*s)));e+=0.06*Math.sin(23*x+7*y)*Math.cos(17*y);return Math.max(-1,Math.min(1,e));};
const FW=200,FH=150,FIELD=new Float32Array(FW*FH);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++)FIELD[j*FW+i]=elev(i/FW,j/FH);
const draw=()=>{document.querySelectorAll('.chapter-text [data-cm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cm===cm?'true':'false'));
  const sim=$('c26-cvd').checked,map=t=>{const c=MAPS[cm](t);return sim?cvd(c):c;};const cv=$('c26-cmap'),cx=cv.getContext('2d');cx.fillStyle='#14171c';cx.fillRect(0,0,640,300);
  const im=cx.createImageData(FW,FH);for(let k=0;k<FW*FH;k++){const c=map((FIELD[k]+1)/2);im.data[k*4]=c[0]*255;im.data[k*4+1]=c[1]*255;im.data[k*4+2]=c[2]*255;im.data[k*4+3]=255;}
  const t=document.createElement('canvas');t.width=FW;t.height=FH;t.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(t,0,0,400,300);
  for(let y=0;y<260;y++){const c=map(1-y/259);cx.fillStyle=`rgb(${c.map(v=>Math.round(v*255)).join(',')})`;cx.fillRect(420,20+y,26,1);}
  cx.fillStyle='#fff';cx.fillRect(446,20+129,8,2);
  const PX=480,PW=140,PY=20,PH=260;cx.strokeStyle='#8a93a3';cx.lineWidth=1;cx.strokeRect(PX,PY,PW,PH);let prev=null,flips=0,dir=0,Lmin=100,Lmax=0;cx.strokeStyle='#ff7a3c';cx.lineWidth=2;cx.beginPath();
  for(let i=0;i<=100;i++){const L=Lstar(map(i/100));Lmin=Math.min(Lmin,L);Lmax=Math.max(Lmax,L);const x=PX+L/100*PW,y=PY+PH-i/100*PH;i?cx.lineTo(x,y):cx.moveTo(x,y);if(prev!==null){const d=Math.sign(L-prev);if(d&&dir&&d!==dir&&Math.abs(L-prev)>0.05)flips++;if(d)dir=d;}prev=L;}cx.stroke();
  cx.fillStyle='#c9d1dc';cx.font='12px system-ui,sans-serif';cx.fillText('lightness L*',PX+30,PY+PH+16);cx.fillText('0',PX-2,PY+PH+16);cx.fillText('100',PX+PW-18,PY+PH+16);cx.fillText('high',420,14);cx.fillText('low',420,294);
  $('c26-clog').textContent=`${['Rainbow','Lightness ramp','Lightness ramp with terrain hues','Diverging around sea level'][cm]}${sim?' (deuteranope simulation)':''}: lightness runs from ${Lmin.toFixed(0)} to ${Lmax.toFixed(0)} and changes direction ${flips} time${flips===1?'':'s'} along the map${cm===3?', peaking at sea level by design: lightness shows distance from the midpoint and hue shows which side':flips?', so the eye cannot read the order from brightness':', so brightness alone shows the order'}.`;};
document.querySelectorAll('.chapter-text [data-cm]').forEach(b=>b.onclick=()=>{cm=+b.dataset.cm;draw();});$('c26-cvd').onchange=draw;draw();
}

/* Figure 4: parallel coordinates with linked scatterplot */
{
let s=777;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296,gauss=()=>{let u=0;for(let i=0;i<6;i++)u+=rnd();return (u-3)/Math.sqrt(0.5);};
const MU=[[25,70,30,50,40,60],[55,45,60,30,70,35],[80,20,75,65,55,80]],D=[];
for(let i=0;i<150;i++){const g=i%3,m=MU[g],a=Math.max(0,Math.min(100,m[0]+9*gauss()));const row=[a,Math.max(0,Math.min(100,m[1]-(a-m[0])*0.6+7*gauss())),Math.max(0,Math.min(100,m[2]+(a-m[0])*0.7+7*gauss()))];for(let k=3;k<6;k++)row.push(Math.max(0,Math.min(100,m[k]+12*gauss())));D.push({g,v:row});}
const N=['A','B','C','D','E','F'];
const draw=()=>{let lo=+$('c26-lo').value,hi=+$('c26-hi').value;if(lo>hi)[lo,hi]=[hi,lo];$('c26-lov').textContent=$('c26-lo').value;$('c26-hiv').textContent=$('c26-hi').value;
  const AX=k=>40+k*68,Y=v=>280-v*2.4;let o='',bg='',fg='';const selD=D.filter(d=>d.v[0]>=lo&&d.v[0]<=hi);
  D.forEach(d=>{const p=path(d.v.map((v,k)=>[AX(k),Y(v)])),on=d.v[0]>=lo&&d.v[0]<=hi;if(on)fg+=`<path d="${p}" fill="none" data-figure-style="stroke:var(--red);stroke-width:1.2;opacity:.75"/>`;else bg+=`<path d="${p}" fill="none" data-figure-style="stroke:var(--muted);stroke-width:1;opacity:.25"/>`;});
  o+=bg+fg;N.forEach((n,k)=>o+=`<line x1="${AX(k)}" y1="${Y(0)}" x2="${AX(k)}" y2="${Y(100)}" class="e" data-figure-style="stroke-width:2"/>`+svgTxt(AX(k),Y(0)+18,n,'nl'));
  o+=`<rect x="${AX(0)-7}" y="${Y(hi)}" width="14" height="${(Y(lo)-Y(hi)).toFixed(1)}" data-figure-style="fill:var(--red);opacity:.3"/>`;
  const SX=440,SY=40,SW=220,sx=v=>SX+v*SW/100,sy=v=>SY+SW-v*SW/100;o+=`<rect x="${SX}" y="${SY}" width="${SW}" height="${SW}" class="nd ce"/>`;
  D.forEach(d=>{const on=d.v[0]>=lo&&d.v[0]<=hi;o+=`<circle cx="${sx(d.v[2]).toFixed(1)}" cy="${sy(d.v[4]).toFixed(1)}" r="${on?3.2:2.4}" data-figure-style="fill:${on?'var(--red)':'var(--muted)'};opacity:${on?0.9:0.45}"/>`;});
  o+=svgTxt(SX+SW/2,SY+SW+20,'C →','ix')+svgTxt(SX-8,SY+SW/2,'E','ix','end');
  const sv=$('c26-pc');sv.setAttribute('viewBox','0 0 680 310');sv.innerHTML=o;
  const byG=[0,0,0];selD.forEach(d=>byG[d.g]++);$('c26-plog').textContent=`Brushing A in [${lo}, ${hi}] selects ${selD.length} of 150 items (hidden groups: ${byG.join(' / ')}). A–B lines cross (negative correlation); A–C lines run parallel (positive). In the C–E scatterplot the selection is ${byG.filter(v=>v>0).length>1?'split across clusters':'one cluster'}.`;};
['lo','hi'].forEach(k=>$('c26-'+k).oninput=draw);draw();
}

/* Figure 5: graph layouts and adjacency matrix */
{
let gl=1,byGroup=true;
let s=31337;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296;
const NODES=[];for(let g=0;g<3;g++)for(let i=0;i<6;i++)NODES.push({g});NODES.push({g:3});const NN=NODES.length,E=[];
for(let g=0;g<3;g++)for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(rnd()<0.6)E.push([g*6+i,g*6+j]);
for(let g=0;g<3;g++){E.push([18,g*6]);}E.push([2,8]);
const rand=()=>NODES.map(()=>[60+rnd()*560,30+rnd()*270]);const P0=rand();
const force=()=>{let P=P0.map(p=>p.slice());const k=60;for(let it=0;it<300;it++){const F=P.map(()=>[0,0]),T=12*(1-it/300)+0.5;
  for(let i=0;i<NN;i++)for(let j=i+1;j<NN;j++){const d=[P[i][0]-P[j][0],P[i][1]-P[j][1]],l=Math.max(1,Math.hypot(...d)),f=k*k/l;F[i][0]+=d[0]/l*f;F[i][1]+=d[1]/l*f;F[j][0]-=d[0]/l*f;F[j][1]-=d[1]/l*f;}
  E.forEach(([a,b])=>{const d=[P[a][0]-P[b][0],P[a][1]-P[b][1]],l=Math.max(1,Math.hypot(...d)),f=l*l/k;F[a][0]-=d[0]/l*f;F[a][1]-=d[1]/l*f;F[b][0]+=d[0]/l*f;F[b][1]+=d[1]/l*f;});
  P=P.map((p,i)=>{const l=Math.max(1e-6,Math.hypot(...F[i])),m=Math.min(l,T);return [Math.max(40,Math.min(640,p[0]+F[i][0]/l*m)),Math.max(25,Math.min(300,p[1]+F[i][1]/l*m))];});}return P;};
const PF=force();
const cross=P=>{let c=0;const ccw=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){const [a,b]=E[i],[c2,d]=E[j];if(a===c2||a===d||b===c2||b===d)continue;const p1=P[a],p2=P[b],p3=P[c2],p4=P[d];if(ccw(p1,p2,p3)*ccw(p1,p2,p4)<0&&ccw(p3,p4,p1)*ccw(p3,p4,p2)<0)c++;}return c;};
const RORD=[...Array(NN).keys()].sort(()=>rnd()-0.5);
const COL=['#1f6fb2','#2e9e5b','#c9a227','var(--red)'];
const draw=()=>{document.querySelectorAll('.chapter-text [data-gl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.gl===gl?'true':'false'));$('c26-reorder').setAttribute('aria-pressed',byGroup?'true':'false');$('c26-reorder').textContent='Matrix order: '+(byGroup?'by group':'random');
  let o='';
  if(gl<2){const P=gl?PF:P0;E.forEach(([a,b])=>o+=`<line x1="${P[a][0].toFixed(1)}" y1="${P[a][1].toFixed(1)}" x2="${P[b][0].toFixed(1)}" y2="${P[b][1].toFixed(1)}" class="e" data-figure-style="opacity:.6"/>`);
    P.forEach((p,i)=>o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i===18?9:7}" data-figure-style="fill:${COL[NODES[i].g]};stroke:var(--bg);stroke-width:2"/>`);}
  else{const ord=byGroup?[...Array(NN).keys()]:RORD,C=14,X0=340-NN*C/2,Y0=24,idx=new Map(ord.map((n,i)=>[n,i]));
    o+=`<rect x="${X0}" y="${Y0}" width="${NN*C}" height="${NN*C}" class="nd ce"/>`;E.forEach(([a,b])=>{[[a,b],[b,a]].forEach(([r,c])=>o+=`<rect x="${X0+idx.get(c)*C+1}" y="${Y0+idx.get(r)*C+1}" width="${C-2}" height="${C-2}" data-figure-style="fill:${NODES[r].g===NODES[c].g?COL[NODES[r].g]:'var(--ink)'}"/>`);});
    ord.forEach((n,i)=>{o+=`<rect x="${X0-12}" y="${Y0+i*C+3}" width="8" height="8" data-figure-style="fill:${COL[NODES[n].g]}"/><rect x="${X0+i*C+3}" y="${Y0-12}" width="8" height="8" data-figure-style="fill:${COL[NODES[n].g]}"/>`;});}
  const sv=$('c26-graph');sv.setAttribute('viewBox','0 0 680 320');sv.innerHTML=o;
  $('c26-nlog').textContent=gl<2?`${NN} nodes, ${E.length} edges. Edge crossings: random placement ${cross(P0)}, force-directed ${cross(PF)}. The red node bridges the three communities.`:`Adjacency matrix ordered ${byGroup?'by community: three dense diagonal blocks, with the bridge as the last row and column linking them':'randomly: the same edges scattered, with the communities invisible'}. No edge crossings are possible, but following a path means hopping between rows and columns.`;};
document.querySelectorAll('.chapter-text [data-gl]').forEach(b=>b.onclick=()=>{gl=+b.dataset.gl;draw();});$('c26-reorder').onclick=()=>{byGroup=!byGroup;draw();};draw();
}
}
