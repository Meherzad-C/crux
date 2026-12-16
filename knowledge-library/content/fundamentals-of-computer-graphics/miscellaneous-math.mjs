import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 2 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{const s=(+v).toFixed(d);return s.replace('-','−');};
/* Figure 1: implicit vs parametric */
{
let o=arrowDefs('c2-tw');const S=52,L=[170,140],R=[505,150];
o+=`<rect class="grp" x="10" y="10" width="320" height="262" rx="10"/>`+svgTxt(24,32,'implicit: f(x, y) = x² + y² − 1','gl','start');
[[-0.75,'f = −0.75'],[0,'f = 0'],[1.25,'f = 1.25'],[3,'f = 3']].forEach(([f,l],i)=>{const r=Math.sqrt(1+f)*S;
  o+=`<circle cx="${L[0]}" cy="${L[1]}" r="${r}" fill="none" class="e${f===0?' r':''}" data-figure-style="${f===0?'stroke-width:3':'opacity:.55'}"/>`;
  o+=svgTxt(L[0]+r*0.71+4,L[1]+r*0.71+12,l,'ix','start');});
o+=svgTxt(L[0],L[1]+4,'f < 0','nl');
{const a=0.55,x=L[0]+S*Math.cos(a),y=L[1]-S*Math.sin(a);o+=`<path class="e r" data-figure-style="stroke-width:2.4" marker-end="url(#c2-tw-r)" d="M${x},${y}L${x+44*Math.cos(a)},${y-44*Math.sin(a)}"/>`+svgTxt(x+50*Math.cos(a)+4,y-50*Math.sin(a)-4,'∇f = (2x, 2y)','el r','start');}
o+=`<rect class="grp" x="350" y="10" width="320" height="262" rx="10"/>`+svgTxt(364,32,'parametric: p(φ) = (cos φ, sin φ)','gl','start');
o+=`<circle cx="${R[0]}" cy="${R[1]}" r="${S*1.45}" fill="none" class="e" data-figure-style="opacity:.4"/>`;
for(let k=0;k<12;k++){const a=k*Math.PI/6,x=R[0]+S*1.45*Math.cos(a),y=R[1]-S*1.45*Math.sin(a);o+=`<circle class="${k===0?'fr':'fb'}" cx="${x}" cy="${y}" r="${k===0?6:4}"/>`;}
[['φ = 0',0,12,18],['π/2',Math.PI/2,0,-12],['π',Math.PI,-14,4],['3π/2',3*Math.PI/2,0,22]].forEach(([l,a,dx,dy])=>o+=svgTxt(R[0]+S*1.45*Math.cos(a)+dx,R[1]-S*1.45*Math.sin(a)+dy,l,'ix',dx>0?'start':dx<0?'end':'middle'));
{const x=R[0]+S*1.45,y=R[1];o+=`<path class="e r" data-figure-style="stroke-width:2.4" marker-end="url(#c2-tw-r)" d="M${x},${y}L${x},${y-46}"/>`+svgTxt(x+8,y-38,'tangent p′(0)','el r','start');}
o+=svgTxt(R[0],262,'points for φ = 0, π/6, π/3, …','ix');o+=svgTxt(L[0],262,'sign says inside or outside','ix');
const sv=$('c2-twoways');sv.setAttribute('viewBox','0 0 680 282');sv.innerHTML=o;
}

/* Figure 2: quadratic */
{
const g=k=>+$('c2-q'+k).value/10;
const draw=()=>{const A=g('a'),B=g('b'),C=g('c');['a','b','c'].forEach(k=>$('c2-q'+k+'v').textContent=fx(g(k),1));
  const X0=40,W=600,Y0=20,H=220,xr=[-6,4],yr=[-6,10],X=x=>X0+(x-xr[0])/(xr[1]-xr[0])*W,Y=y=>Y0+H-(y-yr[0])/(yr[1]-yr[0])*H;
  let o=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/>`;
  for(let x=xr[0];x<=xr[1];x++)o+=`<line class="gr" x1="${X(x)}" y1="${Y0}" x2="${X(x)}" y2="${Y0+H}"/>`+svgTxt(X(x),Y0+H+16,fx(x,0),'ix');
  o+=`<line class="e" x1="${X0}" y1="${Y(0)}" x2="${X0+W}" y2="${Y(0)}"/>`+svgTxt(X0+W-4,Y(0)-6,'y = 0','ix','end');
  let d='';for(let k=0;k<=300;k++){const x=xr[0]+k/300*(xr[1]-xr[0]),y=Math.max(yr[0]-2,Math.min(yr[1]+2,A*x*x+B*x+C));d+=(k?'L':'M')+X(x).toFixed(1)+','+Y(y).toFixed(1);}
  o+=`<clipPath id="c2-qclip"><rect x="${X0}" y="${Y0}" width="${W}" height="${H}"/></clipPath><path clip-path="url(#c2-qclip)" class="e b" fill="none" data-figure-style="stroke:var(--blue);stroke-width:2.5" d="${d}"/>`;
  const D=B*B-4*A*C;let msg;
  if(Math.abs(A)<1e-9){if(Math.abs(B)<1e-9){msg='A = B = 0: not an equation in x.';}else{const r=-C/B;o+=`<circle class="fr" cx="${X(r)}" cy="${Y(0)}" r="6"/>`;msg=`A = 0, so it is linear: one root at x = ${fx(r)}.`;}}
  else if(D<0)msg=`D = B² − 4AC = ${fx(D)} < 0: the parabola ${A>0?'stays above':'stays below'} the axis, no real roots. Skip the square root.`;
  else{const q=-0.5*(B+Math.sign(B||1)*Math.sqrt(D)),r1=q/A,r2=Math.abs(q)>1e-12?C/q:r1;const rs=[r1,r2].sort((a,b)=>a-b);
    rs.forEach(r=>{if(r>=xr[0]&&r<=xr[1])o+=`<circle class="fr" cx="${X(r)}" cy="${Y(0)}" r="6"/>`;});
    const n1=(-B+Math.sqrt(D))/(2*A),n2=(-B-Math.sqrt(D))/(2*A);
    msg=D===0?`D = 0: one double root at x = ${fx(rs[0],3)}.`:`D = ${fx(D)} > 0: roots x = ${fx(rs[0],3)} and ${fx(rs[1],3)}. Textbook formula gives ${fx(Math.min(n1,n2),3)} and ${fx(Math.max(n1,n2),3)}; the robust form q = −(B + sign(B)√D)/2, roots q/A and C/q, agrees without subtracting nearly equal numbers.`;}
  const sv=$('c2-quad');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;$('c2-qlog').textContent=msg;};
['a','b','c'].forEach(k=>$('c2-q'+k).oninput=draw);draw();
}

/* Figure 3: dot and cross */
{
const draw=()=>{const aa=+$('c2-aa').value*Math.PI/180,al=+$('c2-al').value/10,ba=+$('c2-ba').value*Math.PI/180,bl=+$('c2-bl').value/10;
  $('c2-aav').textContent=$('c2-aa').value+'°';$('c2-alv').textContent=al.toFixed(1);$('c2-bav').textContent=$('c2-ba').value+'°';$('c2-blv').textContent=bl.toFixed(1);
  const a=[al*Math.cos(aa),al*Math.sin(aa)],b=[bl*Math.cos(ba),bl*Math.sin(ba)],S=58,O=[340,150],P=v=>[O[0]+v[0]*S,O[1]-v[1]*S];
  const dot=a[0]*b[0]+a[1]*b[1],cr=a[0]*b[1]-a[1]*b[0],proj=dot/bl,bh=[b[0]/bl,b[1]/bl],foot=[bh[0]*proj,bh[1]*proj];
  let o=arrowDefs('c2-dp');
  o+=`<line class="gr" x1="20" y1="${O[1]}" x2="660" y2="${O[1]}"/><line class="gr" x1="${O[0]}" y1="10" x2="${O[0]}" y2="290"/>`;
  const q=[[0,0],a,[a[0]+b[0],a[1]+b[1]],b].map(P);o+=`<path d="M${q.map(p=>p.join(',')).join('L')}Z" data-figure-style="fill:var(--blue-soft);stroke:none;opacity:.8"/>`;
  const ext=[bh[0]*Math.min(-3.2,proj-0.3),bh[1]*Math.min(-3.2,proj-0.3)],ext2=[bh[0]*Math.max(3.2,proj+0.3),bh[1]*Math.max(3.2,proj+0.3)];
  o+=`<line class="e" data-figure-style="opacity:.3" stroke-dasharray="3 4" x1="${P(ext)[0]}" y1="${P(ext)[1]}" x2="${P(ext2)[0]}" y2="${P(ext2)[1]}"/>`;
  o+=`<line class="e" stroke-dasharray="4 3" x1="${P(a)[0]}" y1="${P(a)[1]}" x2="${P(foot)[0]}" y2="${P(foot)[1]}"/>`;
  o+=`<line class="e r" data-figure-style="stroke-width:5;opacity:.85" x1="${O[0]}" y1="${O[1]}" x2="${P(foot)[0]}" y2="${P(foot)[1]}"/>`;
  o+=`<path class="e" data-figure-style="stroke-width:2.4" marker-end="url(#c2-dp-a)" d="M${O.join(',')}L${P(a).join(',')}"/><path class="e" data-figure-style="stroke:var(--blue);stroke-width:2.4" marker-end="url(#c2-dp-b)" d="M${O.join(',')}L${P(b).join(',')}"/>`;
  o+=svgTxt(P(a)[0]+10*Math.sign(a[0]||1),P(a)[1]-8,'a','nl',a[0]>=0?'start':'end')+svgTxt(P(b)[0]+10*Math.sign(b[0]||1),P(b)[1]-8,'b','nl b',b[0]>=0?'start':'end');
  const sv=$('c2-dot');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  let phi=Math.acos(Math.max(-1,Math.min(1,dot/(al*bl))))*180/Math.PI;
  $('c2-dlog').textContent=`a · b = ${fx(dot)} = ‖a‖‖b‖cos φ with φ = ${phi.toFixed(0)}°. Projection of a onto b = ${fx(proj)}${proj<0?' (negative: more than 90° apart)':''}. (a × b)z = ${fx(cr)}, so the parallelogram's area is ${fx(Math.abs(cr))}${cr<0?'; negative means b is clockwise from a':''}.`;};
['aa','al','ba','bl'].forEach(k=>$('c2-'+k).oninput=draw);draw();
}

/* Figure 4: camera basis */
{
const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const a=[0.35,-0.25,-1],b=[0.25,1,-0.55];const w=n(a),u=n(cr(b,w)),v=cr(w,u);
const O=[370,205],S=130,P=p=>[O[0]+S*(p[0]-0.5*p[2]*0.75),O[1]-S*(p[1]-0.3*p[2]*0.75)];
let o=arrowDefs('c2-bs');
const ar=(p,cls,mk,lab,dx,dy,lc,an)=>{const q=P(p);o+=`<path class="e" data-figure-style="${cls}" marker-end="url(#c2-bs-${mk})" d="M${O.join(',')}L${q.join(',')}"/>`+svgTxt(q[0]+dx,q[1]+dy,lab,lc||'nl',an||'start');};
const bt=P(b),vt=P(v);o+=`<line class="e" stroke-dasharray="4 3" x1="${bt[0]}" y1="${bt[1]}" x2="${vt[0]}" y2="${vt[1]}"/>`;
ar(a.map(x=>x*0.95),'stroke-dasharray:6 4;opacity:.6','a','a (view direction)',8,-4,'ix');
ar(b,'stroke:var(--blue);stroke-dasharray:6 4','b','b (requested up)',-10,-22,'ix','end');
ar(w,'stroke:var(--red);stroke-width:2.6','r','w = a / ‖a‖',8,16,'nl r');
ar(u,'stroke-width:2.6','a','u = b × w, normalised',-10,4,'nl','end');
ar(v,'stroke:var(--blue);stroke-width:2.6','b','v = w × u',8,-6,'nl b');
o+=svgTxt(20,24,`w · b = ${(w[0]*b[0]+w[1]*b[1]+w[2]*b[2]).toFixed(2)} (b is not perpendicular to a)`,'ix','start');
o+=svgTxt(20,44,`u · v = ${Math.abs(u[0]*v[0]+u[1]*v[1]+u[2]*v[2]).toFixed(2)}, v · w = ${Math.abs(v[0]*w[0]+v[1]*w[1]+v[2]*w[2]).toFixed(2)}, ‖v‖ = ${Math.hypot(...v).toFixed(2)}: orthonormal`,'ix','start');
const sv=$('c2-basis');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
}

/* Figure 5: implicit line and signed distance */
{
const p0=[-3,-1],p1=[3,1],A=p0[1]-p1[1],B=p1[0]-p0[0],C=p0[0]*p1[1]-p1[0]*p0[1],N=Math.hypot(A,B);
const draw=()=>{const px=+$('c2-px').value/10,py=+$('c2-py').value/10,nm=$('c2-norm').checked;$('c2-pxv').textContent=fx(px,1);$('c2-pyv').textContent=fx(py,1);
  const S=52,O=[340,160],P=p=>[O[0]+p[0]*S,O[1]-p[1]*S],k=nm?N:1;let o=arrowDefs('c2-ln');
  o+=`<clipPath id="c2-lclip"><rect x="20" y="10" width="640" height="300"/></clipPath><g clip-path="url(#c2-lclip)">`;
  const dir=[B/N,-A/N],nrm=[A/N,B/N];
  for(let j=-3;j<=3;j++){const val=j*(nm?1:N/2),dist=nm?j:val/N,f=[nrm[0]*dist,nrm[1]*dist],e1=P([f[0]-dir[0]*9,f[1]-dir[1]*9]),e2=P([f[0]+dir[0]*9,f[1]+dir[1]*9]);
    o+=`<line class="e${j===0?' r':''}" data-figure-style="${j===0?'stroke-width:2.6':'opacity:.35'}" x1="${e1[0]}" y1="${e1[1]}" x2="${e2[0]}" y2="${e2[1]}"/>`;
    if(j&&Math.abs(j)<3){const sg=j>0?-4.2:4.2,lp=P([f[0]+dir[0]*sg,f[1]+dir[1]*sg]);o+=svgTxt(lp[0],lp[1]-4,'f = '+fx(nm?j:val,nm?0:1),'ix');}}
  o+='</g>';
  [p0,p1].forEach((p,i)=>{const q=P(p);o+=`<circle class="fk" cx="${q[0]}" cy="${q[1]}" r="5"/>`+svgTxt(q[0]+(i?10:-10),q[1]+18,i?'p₁':'p₀','nl',i?'start':'end');});
  const g0=P([0,0]),g1=P([nrm[0]*1.2,nrm[1]*1.2]);o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2.4" marker-end="url(#c2-ln-b)" d="M${g0.join(',')}L${g1.join(',')}"/>`+svgTxt(g1[0]-6,g1[1]-6,'(A, B) = (−2, 6)','nl b','end');
  const f=(A*px+B*py+C)/k,dd=(A*px+B*py+C)/N,foot=[px-nrm[0]*dd,py-nrm[1]*dd],q=P([px,py]),fq=P(foot);
  o+=`<line class="e" stroke-dasharray="4 3" x1="${q[0]}" y1="${q[1]}" x2="${fq[0]}" y2="${fq[1]}"/><circle class="fr" cx="${q[0]}" cy="${q[1]}" r="6"/>`+svgTxt(q[0]+10,q[1]-8,'p','nl','start');
  const sv=$('c2-line');sv.setAttribute('viewBox','0 0 680 320');sv.innerHTML=o;
  $('c2-llog').textContent=`Line: −2x + 6y + 0 = 0${nm?', divided by √40 ≈ 6.32':''}. f(p) = ${fx(f,3)}; true signed distance ${fx(dd,3)}${nm?' (equal, because (A, B) is unit length)':' (f is √40 ≈ 6.32 times larger)'}. Positive means p is on the side (A, B) points to.`;};
['px','py'].forEach(k=>$('c2-'+k).oninput=draw);$('c2-norm').onchange=draw;draw();
}

/* Figure 6: summary table */
{
const rows=[['','implicit','parametric'],['defined by','f(p) = 0, a scalar test','p(t) or p(u, v), a generator'],['get points on it','hard: solve the equation','easy: plug in parameters'],['test a point','easy: sign of f(p)','hard: invert p'],['normal','gradient ∇f','cross of tangents p_u × p_v'],['tangent(s)','build a basis from ∇f','derivatives p′ or p_u, p_v'],['unit circle','x² + y² − 1 = 0','(cos φ, sin φ), φ ∈ [0, 2π)']];
let o='';const cw=[150,250,250],x0=15;
rows.forEach((r,j)=>{let x=x0;r.forEach((c,i)=>{const hd=j===0||i===0;o+=`<rect class="nd${j===0&&i?' ce h':hd?' ce':''}" x="${x}" y="${10+j*36}" width="${cw[i]-4}" height="32" rx="4"/>`+svgTxt(x+(i?cw[i]/2-2:10),31+j*36,c,i&&j?'ix':'nl',i?'middle':'start');x+=cw[i];});});
const sv=$('c2-summary');sv.setAttribute('viewBox',`0 0 680 ${16+rows.length*36}`);sv.innerHTML=o;
}

/* Figure 7: barycentric coordinates */
{
const sv=$('c2-bary'),W=680,H=320;sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
let V={a:[140,270],b:[560,250],c:[300,50],p:[330,190]},drag=null;
const area=(p,q,r)=>((q[0]-p[0])*(r[1]-p[1])-(r[0]-p[0])*(q[1]-p[1]))/2;
const cnv=document.createElement('canvas');cnv.width=170;cnv.height=80;const cx=cnv.getContext('2d');
const draw=()=>{const {a,b,c,p}=V,A=area(a,b,c),al=area(p,b,c)/A,be=area(a,p,c)/A,ga=area(a,b,p)/A,inside=al>=0&&be>=0&&ga>=0;
  let o='';
  if($('c2-bcol').checked){const img=cx.createImageData(170,80);for(let y=0;y<80;y++)for(let x=0;x<170;x++){const q=[(x+.5)*4,(y+.5)*4],A1=area(q,b,c)/A,B1=area(a,q,c)/A,G1=area(a,b,q)/A,inn=A1>=0&&B1>=0&&G1>=0,k=(y*170+x)*4;
      img.data[k]=Math.max(0,Math.min(1,A1))*235+20;img.data[k+1]=Math.max(0,Math.min(1,B1))*215+20;img.data[k+2]=Math.max(0,Math.min(1,G1))*235+20;img.data[k+3]=inn?235:70;}
    cx.putImageData(img,0,0);o+=`<image href="${cnv.toDataURL()}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" data-figure-style="image-rendering:auto"/>`;}
  const tri=(P,Q,R,col,val)=>`<path d="M${P}L${Q}L${R}Z" data-figure-style="fill:${col};fill-opacity:${val<0?0.45:0.22};stroke:${col};stroke-width:1.2;${val<0?'stroke-dasharray:4 3':''}"/>`;
  o+=tri(p,b,c,'#e53935',al)+tri(a,p,c,'#43a047',be)+tri(a,b,p,'#1e88e5',ga);
  o+=`<path d="M${a}L${b}L${c}Z" fill="none" class="e" data-figure-style="stroke-width:2.6"/>`;
  [['a',a,'#e53935'],['b',b,'#43a047'],['c',c,'#1e88e5']].forEach(([n,q,col])=>o+=`<circle data-v="${n}" cx="${q[0]}" cy="${q[1]}" r="11" data-figure-style="fill:${col};stroke:var(--bg);stroke-width:2;cursor:grab"/>`+svgTxt(q[0],q[1]+4,n,'nl','middle').replace('class="nl"','class="nl" data-figure-style="fill:#fff;pointer-events:none"'));
  o+=`<circle data-v="p" cx="${p[0]}" cy="${p[1]}" r="9" data-figure-style="fill:var(--ink);stroke:var(--bg);stroke-width:2;cursor:grab"/>`+svgTxt(p[0]+14,p[1]-10,'p','nl','start');
  sv.innerHTML=o;
  $('c2-blog').textContent=`α = ${fx(al,3)}, β = ${fx(be,3)}, γ = ${fx(ga,3)} (sum ${fx(al+be+ga,3)}). ${inside?'All three are in [0, 1], so p is inside.':'One is negative (its sub-triangle is dashed), so p is outside.'} p = αa + βb + γc.`;};
const pt=e=>{const m=sv.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [Math.max(5,Math.min(W-5,q.x)),Math.max(5,Math.min(H-5,q.y))];};
sv.addEventListener('pointerdown',e=>{const t=e.target.getAttribute&&e.target.getAttribute('data-v');drag=t||'p';V[drag]=pt(e);sv.setPointerCapture(e.pointerId);draw();e.preventDefault();});
sv.addEventListener('pointermove',e=>{if(!drag)return;V[drag]=pt(e);draw();});
sv.addEventListener('pointerup',()=>drag=null);sv.style.touchAction='none';
$('c2-bcol').onchange=draw;draw();
}
}
