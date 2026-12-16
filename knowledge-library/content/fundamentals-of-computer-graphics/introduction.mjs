import { arrowDefs, drawDiagram, svgTxt } from '../figures.js';

/* Chapter 1 figures */
{
/* Figure 1: areas */
{
let o='';
o+=`<rect class="grp" x="120" y="44" width="440" height="96" rx="12"/>`+svgTxt(340,36,'core areas','gl');
[['Modelling','shape and appearance',190],['Rendering','shaded images',340],['Animation','motion over time',490]].forEach(([t,s,x],i)=>{
  o+=`<rect class="nd ce${i===1?' h':''}" x="${x-62}" y="62" width="124" height="60" rx="8"/>`+svgTxt(x,88,t,'nl')+svgTxt(x,108,s,'ix');});
o+=`<path class="e r" d="M252,92L278,92" marker-end="url(#c1-ar-r)"/><path class="e r" d="M402,92L428,92" marker-end="url(#c1-ar-r)"/>`;
const rel=[['user interaction',62,30],['virtual reality',62,92],['visualization',62,154],['image processing',618,30],['3D scanning',618,92],['computational photography',618,154]];
rel.forEach(([t,x,y])=>{const two=t.length>18,h=two?40:30;o+=`<rect class="nd ce x" x="${x-58}" y="${y-h/2}" width="116" height="${h}" rx="15"/>`;
  if(two){const [a,b]=t.split(' ');o+=svgTxt(x,y-2,a,'ix')+svgTxt(x,y+12,b,'ix');}else o+=svgTxt(x,y+5,t,'ix');});
o+=svgTxt(340,178,'related areas (left and right)','el');
const ind=['games','cartoons and animated films','visual effects','CAD/CAM','simulation','medical imaging','information visualization'];
o+=svgTxt(340,206,'major applications','gl');
const rowsI=[ind.slice(0,4),ind.slice(4)];rowsI.forEach((r,j)=>{const ws=r.map(t=>t.length*6.4+24),tot=ws.reduce((a,b)=>a+b,0)+8*(r.length-1);let x=340-tot/2;
  r.forEach((t,i)=>{o+=`<rect class="nd" x="${x}" y="${218+j*36}" width="${ws[i]}" height="28" rx="6"/>`+svgTxt(x+ws[i]/2,236+j*36,t,'ix');x+=ws[i]+8;});});
const sv=document.getElementById('c1-areas');sv.setAttribute('viewBox','0 0 680 292');sv.innerHTML=arrowDefs('c1-ar')+o;
}

/* Figure 2: pipeline sketch */
drawDiagram('c1-pipe',{w:680,h:150,
 nodes:[{id:'v',x:70,y:60,h:54,label:'3D triangles\n(shared vertices)'},{id:'m',x:215,y:60,h:54,label:'4 × 4 matrices\non 4-vectors',hl:1},{id:'p',x:360,y:60,h:54,label:'2D screen\npositions'},
  {id:'r',x:500,y:60,h:54,label:'rasterise\nand shade'},{id:'z',x:620,y:60,h:54,label:'z-buffer:\nnearest wins'}],
 edges:[{from:'v',fs:'r',to:'m',ts:'l'},{from:'m',fs:'r',to:'p',ts:'l'},{from:'p',fs:'r',to:'r',ts:'l'},{from:'r',fs:'r',to:'z',ts:'l'}],
 notes:[{x:215,y:120,text:'Chapters 6–7'},{x:430,y:120,text:'Chapter 8'},{x:620,y:120,text:'Chapter 8'}]});

/* Figure 3: IEEE */
{
let z=1;const sb=document.getElementById('c1-b'),sc=document.getElementById('c1-c');
const f=v=>Object.is(v,-0)?'−0':Number.isNaN(v)?'NaN':v===Infinity?'+∞':v===-Infinity?'−∞':Object.is(v,0)?'0':(+v.toFixed(4)).toString();
const draw=()=>{const b=+sb.value===0?z*0:+sb.value,c=+sc.value===0?z*0:+sc.value;
  document.getElementById('c1-bv').textContent=f(b);document.getElementById('c1-cv').textContent=f(c);
  document.querySelectorAll('.chapter-text [data-z]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.z===z?'true':'false'));
  const ib=1/b,ic=1/c,s=ib+ic,a=1/s;let o='';
  const rows=[['b',f(b)],['c',f(c)],['1/b',f(ib)],['1/c',f(ic)],['1/b + 1/c',f(s)],['a = 1/(1/b + 1/c)',f(a)]];
  rows.forEach(([k,v],i)=>{const y=24+i*32,hi=i===5;o+=`<rect class="nd ce${hi?' h':''}" x="10" y="${y}" width="300" height="26" rx="4"/>`+svgTxt(22,y+18,k,'nl mono','start')+svgTxt(298,y+18,v,'nl mono'+(/∞|NaN/.test(v)?' r':''),'end');});
  const R=[['1 / +0',1/0],['1 / −0',1/-0],['1 / +∞',1/Infinity],['−1 / +∞',-1/Infinity],['∞ − ∞',Infinity-Infinity],['∞ / ∞',Infinity/Infinity],['0 / 0',0/0],['∞ × ∞',Infinity*Infinity],['NaN > 0',NaN>0],['NaN < 0',NaN<0],['NaN == NaN',NaN===NaN],['−∞ < +∞',-Infinity<Infinity]];
  o+=svgTxt(500,16,'IEEE rules, evaluated now','gl');
  R.forEach(([k,v],i)=>{const y=24+i*17;o+=svgTxt(430,y+12,k,'ix mono','end')+svgTxt(450,y+12,typeof v==='boolean'?String(v):f(v),'ix mono','start');});
  const sv=document.getElementById('c1-ieee');sv.setAttribute('viewBox','0 0 640 236');sv.innerHTML=o;
  document.getElementById('c1-ilog').textContent=(b===0||c===0)?`A zero resistance gives an infinite reciprocal, the sum is ${f(s)}, and a = ${f(a)}${Object.is(a,-0)?': still zero, but negative zero, which can flip the sign of a later division':', exactly the physical answer, with no special-case code'}.`:`Ordinary case: a = ${f(a)}. Drag b or c to 0 to see infinity do the work.`;};
sb.oninput=draw;sc.oninput=draw;document.querySelectorAll('.chapter-text [data-z]').forEach(x=>x.onclick=()=>{z=+x.dataset.z;draw();});draw();
}

/* Figure 4: debugging a tiny ray tracer */
{
let dv=0;const se=document.getElementById('c1-eps'),EPS=[0,1e-6,1e-5,1e-4,1e-3,1e-2];
const cv=document.getElementById('c1-rt'),W=cv.width,H=cv.height,ctx=cv.getContext('2d'),img=ctx.createImageData(W,H);
const F=Math.fround,sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);};
const S=[{c:[-0.85,0.7,3.6],r:0.7,col:[0.95,0.45,0.12]},{c:[0.95,0.5,3.0],r:0.5,col:[0.2,0.5,0.9]}],L=[-3,5,0.5];
// nearest hit; float32 hit points imitate a single-precision renderer
const hit=(o,d,tmin)=>{let best=Infinity,id=-1;
  S.forEach((s,i)=>{const oc=sub(o,s.c),b=dot(oc,d),cc=dot(oc,oc)-s.r*s.r,disc=b*b-cc;if(disc<0)return;const q=Math.sqrt(disc);for(const t of [-b-q,-b+q]){if(t>tmin&&t<best){best=t;id=i;break;}}});
  if(d[1]!==0){const t=-o[1]/d[1];if(t>tmin&&t<best){best=t;id=2;}}return [best,id];};
const render=()=>{const eps=EPS[+se.value];document.getElementById('c1-epsv').textContent=eps===0?'0':eps.toExponential(0);
  document.querySelectorAll('.chapter-text [data-dv]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dv===dv?'true':'false'));
  let acne=0,lit=0;const eye=[0,1,0];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const d=nrm([(x+0.5-W/2)/H*1.1,(H/2-y-0.5)/H*1.1-0.12,1]);const [t,id]=hit(eye,d,1e-9);let c=[0.62,0.74,0.9];
    if(id>=0){const p=[F(eye[0]+t*d[0]),F(eye[1]+t*d[1]),F(eye[2]+t*d[2])];
      const n=id<2?nrm(sub(p,S[id].c)):[0,1,0];const toL=sub(L,p),dist=Math.hypot(...toL),ld=toL.map(v=>v/dist);
      const so=[p[0]+n[0]*eps,p[1]+n[1]*eps,p[2]+n[2]*eps];const [ts]=hit(so,ld,0);const shadow=ts<dist;
      const base=id<2?S[id].col:((Math.floor(p[0]*2)+Math.floor(p[2]*2))&1?[0.8,0.8,0.8]:[0.55,0.55,0.55]);
      const diff=Math.max(0,dot(n,ld));if(diff>0){lit++;}
      // count acne: lit-facing points wrongly shadowed by their own surface
      if(diff>0&&shadow){const [ts2,id2]=hit(so,ld,1e-3);if(!(ts2<dist))acne++;}
      if(dv===0)c=base.map(v=>v*(0.15+(shadow?0:0.85*diff)));
      else if(dv===1)c=n.map(v=>0.5+0.5*v);
      else if(dv===2)c=[[1,0.55,0.2],[0.3,0.6,1],[0.7,0.7,0.7]][id];
      else c=diff<=0?[0.25,0.25,0.3]:shadow?[0.9,0.1,0.2]:[0.95,0.95,0.95];}
    const k=(y*W+x)*4;img.data[k]=c[0]*255;img.data[k+1]=c[1]*255;img.data[k+2]=c[2]*255;img.data[k+3]=255;}
  ctx.putImageData(img,0,0);
  const pct=lit?acne/lit*100:0;
  document.getElementById('c1-rlog').textContent=`ε = ${eps===0?'0':eps.toExponential(0)}: ${acne.toLocaleString('en-US')} of ${lit.toLocaleString('en-US')} light-facing pixels (${pct.toFixed(1)}%) are wrongly in shadow because their shadow ray hit their own surface.`+(acne===0?' No acne.':'');};
se.oninput=render;document.querySelectorAll('.chapter-text [data-dv]').forEach(b=>b.onclick=()=>{dv=+b.dataset.dv;render();});render();
}
}
