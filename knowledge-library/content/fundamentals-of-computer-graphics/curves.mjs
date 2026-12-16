import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 15 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
const svgPt=(sv,e)=>{const m=sv.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [q.x,q.y];};
const bez=(P,u)=>{let Q=P.map(p=>p.slice());while(Q.length>1){const R=[];for(let i=0;i+1<Q.length;i++)R.push([Q[i][0]+(Q[i+1][0]-Q[i][0])*u,Q[i][1]+(Q[i+1][1]-Q[i][1])*u]);Q=R;}return Q[0];};
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
/* Figure 1: continuity */
{
let o=arrowDefs('c15-c');const W=130;
const cases=[['C⁰',[[0,60],[20,20],[45,10],[65,40]],[[65,40],[80,0],[100,10],[120,30]],null],['C¹',[[0,60],[20,30],[40,40],[65,40]],[[65,40],[90,40],[100,10],[120,20]],[25,25]],['G¹',[[0,60],[20,30],[40,40],[65,40]],[[65,40],[75,40],[100,10],[120,20]],[25,10]],['C²',[[0,60],[15,40],[40,35],[65,40]],[[65,40],[90,45],[105,20],[120,15]],null],['G²',[[0,60],[18,38],[42,34],[65,40]],[[65,40],[80,44],[104,22],[120,14]],null]];
cases.forEach(([lab,A,B,arr],i)=>{const x0=12+i*134,y0=40,T=p=>[x0+p[0],y0+p[1]];const ca=[],cb=[];for(let k=0;k<=40;k++){ca.push(T(bez(A,k/40)));cb.push(T(bez(B,k/40)));}
  o+=`<path d="${path(ca)}" fill="none" class="e" data-figure-style="stroke:var(--blue);stroke-width:2.6"/><path d="${path(cb)}" fill="none" class="e r" data-figure-style="stroke-width:2.6"/><circle class="fk" cx="${T(A[3])[0]}" cy="${T(A[3])[1]}" r="4"/>`;
  if(arr){const j=T(A[3]);o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:1.6" marker-end="url(#c15-c-b)" d="M${j}L${j[0]+arr[0]},${j[1]}"/><path class="e r" data-figure-style="stroke-width:1.6" marker-end="url(#c15-c-r)" d="M${j[0]},${j[1]+8}L${j[0]+arr[1]},${j[1]+8}"/>`;}
  o+=svgTxt(x0+60,y0+100,lab,'nl');});
o+=svgTxt(80,170,'corner: positions only','ix')+svgTxt(215,170,'equal derivatives','ix')+svgTxt(350,170,'same direction','ix')+svgTxt(484,170,'2nd derivatives too','ix')+svgTxt(618,170,'equal curvature','ix');
const sv=$('c15-cont');sv.setAttribute('viewBox','0 0 680 184');sv.innerHTML=o;
}

/* Figure 2: constraint and basis matrices */
{
let bf=2;
const inv=M=>{const n=M.length,A=M.map((r,i)=>[...r,...Array.from({length:n},(_,j)=>i===j?1:0)]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];const d=A[c][c];for(let j=0;j<2*n;j++)A[c][j]/=d;for(let r=0;r<n;r++)if(r!==c){const f=A[r][c];for(let j=0;j<2*n;j++)A[r][j]-=f*A[c][j];}}return A.map(r=>r.slice(n));};
const F=[{n:'line: p₀ = f(0), p₁ = f(1)',C:[[1,0],[1,1]],lab:['p₀','p₁']},{n:'quadratic: start, middle, end',C:[[1,0,0],[1,.5,.25],[1,1,1]],lab:['f(0)','f(½)','f(1)']},
 {n:'Hermite: f(0), f′(0), f(1), f′(1)',C:[[1,0,0,0],[0,1,0,0],[1,1,1,1],[0,1,2,3]],lab:['f(0)','f′(0)','f(1)','f′(1)']},
 {n:'Bézier cubic (Bernstein)',B:[[1,0,0,0],[-3,3,0,0],[3,-6,3,0],[-1,3,-3,1]],lab:['p₀','p₁','p₂','p₃']},
 {n:'Catmull–Rom (cardinal, t = 0)',B:[[0,1,0,0],[-.5,0,.5,0],[1,-2.5,2,-.5],[-.5,1.5,-1.5,.5]],lab:['p₁','p₂','p₃','p₄']},
 {n:'uniform cubic B-spline (k = 4)',B:[[1/6,4/6,1/6,0],[-.5,0,.5,0],[.5,-1,.5,0],[-1/6,.5,-.5,1/6]],lab:['pᵢ','pᵢ₊₁','pᵢ₊₂','pᵢ₊₃']}];
const cols=['var(--blue)','var(--red)','#2e9e5b','#9a5bd1'];
const draw=()=>{document.querySelectorAll('.chapter-text [data-bf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bf===bf?'true':'false'));
  const f=F[bf],B=f.B||inv(f.C),n=B.length;let o='';
  const mat=(M,x0,y0,title)=>{let s=svgTxt(x0,y0-8,title,'ix','start');M.forEach((r,i)=>r.forEach((v,j)=>{s+=`<rect x="${x0+j*44}" y="${y0+i*24}" width="42" height="22" rx="3" class="nd"/>`+svgTxt(x0+21+j*44,y0+15+i*24,fx(Math.abs(v)<1e-9?0:v,Math.abs(v-Math.round(v))<1e-9?0:2),'ix');}));return s;};
  if(f.C)o+=mat(f.C,14,30,'constraint matrix C');
  o+=mat(B,f.C?14:14,f.C?60+n*24+18:30,f.C?'basis matrix B = C⁻¹':'basis matrix B');
  const X0=250,W=410,Y0=20,H=230,X=u=>X0+u*W,Y=v=>Y0+H*0.75-v*H*0.6;o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/><line class="gr" x1="${X0}" y1="${Y(0)}" x2="${X0+W}" y2="${Y(0)}"/><line class="gr" x1="${X0}" y1="${Y(1)}" x2="${X0+W}" y2="${Y(1)}" stroke-dasharray="3 3"/>`;
  let sumOK=true;for(let j=0;j<n;j++){let d='';for(let k=0;k<=100;k++){const u=k/100;let v=0;for(let i=0;i<n;i++)v+=Math.pow(u,i)*B[i][j];d+=(k?'L':'M')+X(u).toFixed(1)+','+Y(v).toFixed(1);}o+=`<path d="${d}" fill="none" data-figure-style="stroke:${cols[j]};stroke-width:2.4"/>`+svgTxt(X0+W-8,Y0+16+j*16,`b${j}: ${f.lab[j]}`,'ix','end').replace('class="ix"',`class="ix" data-figure-style="fill:${cols[j]}"`);}
  for(let k=0;k<=20;k++){const u=k/20;let s=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++)s+=Math.pow(u,i)*B[i][j];if(Math.abs(s-1)>1e-9)sumOK=false;}
  o+=svgTxt(X(0),Y0+H+16,'u = 0','ix')+svgTxt(X(1),Y0+H+16,'1','ix')+svgTxt(X0+6,Y(1)-4,'1','ix','start');
  const sv=$('c15-basis');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
  $('c15-blog').textContent=`${f.n}: f(u) = u B p with u = (1, u${n>2?', u²':''}${n>3?', u³':''}). Blending functions ${sumOK?'sum to 1 for every u, so translating the controls translates the curve':'do not sum to 1, because some controls are derivatives, not positions'}.`;};
document.querySelectorAll('.chapter-text [data-bf]').forEach(b=>b.onclick=()=>{bf=+b.dataset.bf;draw();});draw();
}

/* B-spline evaluation by Cox–de Boor */
const coxDeBoor=(i,k,t,T)=>{if(k===1)return (t>=T[i]&&t<T[i+1])||(t===T[T.length-1]&&T[i]<t&&t<=T[i+1])?1:0;
  const a=T[i+k-1]-T[i],b=T[i+k]-T[i+1];return (a?(t-T[i])/a*coxDeBoor(i,k-1,t,T):0)+(b?(T[i+k]-t)/b*coxDeBoor(i+1,k-1,t,T):0);};

/* Figure 3: curve laboratory */
{
let ct=1,drag=-1;let P=[[70,250],[140,90],[250,200],[330,70],[420,230],[520,110],[610,210]];
const cardinal=(ten)=>{const s=(1-ten)/2,out=[];for(let i=0;i+3<P.length;i++){const [p1,p2,p3,p4]=P.slice(i,i+4);for(let k=0;k<=24;k++){const u=k/24,b=[-s*u+2*s*u*u-s*u*u*u,1+(s-3)*u*u+(2-s)*u*u*u,s*u+(3-2*s)*u*u+(s-2)*u*u*u,-s*u*u+s*u*u*u];out.push([0,1].map(d=>b[0]*p1[d]+b[1]*p2[d]+b[2]*p3[d]+b[3]*p4[d]));}}return out;};
const lagrange=()=>{const n=P.length,out=[];for(let k=0;k<=240;k++){const t=k/240*(n-1);let x=0,y=0;for(let i=0;i<n;i++){let b=1;for(let j=0;j<n;j++)if(j!==i)b*=(t-j)/(i-j);x+=b*P[i][0];y+=b*P[i][1];}out.push([x,y]);}return out;};
const bspl=k=>{const n=P.length,T=[...Array(n+k).keys()],out=[];const t0=T[k-1],t1=T[n];for(let s=0;s<=200;s++){const t=t0+(t1-t0)*s/200;let x=0,y=0;for(let i=0;i<n;i++){const b=coxDeBoor(i,k,Math.min(t,t1-1e-9),T);x+=b*P[i][0];y+=b*P[i][1];}out.push([x,y]);}return out;};
const draw=()=>{const ten=+$('c15-ten').value/100,k=+$('c15-k').value;$('c15-tenv').textContent=ten.toFixed(2);$('c15-kv').textContent=k;
  document.querySelectorAll('.chapter-text [data-ct]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ct===ct?'true':'false'));
  const C=ct===0?lagrange():ct===1?cardinal(ten):ct===2?Array.from({length:201},(_,i)=>bez(P,i/200)):bspl(k);
  let o=`<path d="${path(P)}" fill="none" class="e" stroke-dasharray="4 4" data-figure-style="opacity:.5"/><clipPath id="c15-lc"><rect x="0" y="0" width="680" height="320"/></clipPath><path clip-path="url(#c15-lc)" d="${path(C)}" fill="none" class="e r" data-figure-style="stroke-width:2.8"/>`;
  if($('c15-ticks').checked){const L=[0];for(let i=1;i<C.length;i++)L.push(L[i-1]+Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]));const tot=L[L.length-1];
    for(let j=0;j<=12;j++){const q=C[Math.round(j/12*(C.length-1))];o+=`<circle cx="${q[0]}" cy="${q[1]}" r="4" data-figure-style="fill:var(--blue)"/>`;
      const s=j/12*tot;let i=L.findIndex(v=>v>=s);if(i<1)i=1;const f=(s-L[i-1])/((L[i]-L[i-1])||1),r=[C[i-1][0]+f*(C[i][0]-C[i-1][0]),C[i-1][1]+f*(C[i][1]-C[i-1][1])];o+=`<rect x="${r[0]-3.5}" y="${r[1]-3.5}" width="7" height="7" data-figure-style="fill:#2e9e5b"/>`;}}
  P.forEach((p,i)=>o+=`<circle data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="9" data-figure-style="fill:var(--ink);stroke:var(--bg);stroke-width:2;cursor:grab"/>`+svgTxt(p[0],p[1]-14,i,'ix'));
  const sv=$('c15-lab');sv.setAttribute('viewBox','0 0 680 320');sv.innerHTML=o;
  $('c15-llog').textContent=[`Degree-6 interpolating polynomial through all 7 points (sites t = 0…6): it passes through every point but overshoots between them, and every point affects the whole curve.`,`Cardinal spline, tension ${ten.toFixed(2)}${ten===0?' (Catmull–Rom)':''}: four cubic pieces through points 1–5; the end points only steer the end tangents. Each piece depends on four points.`,`One degree-6 Bézier curve: it starts at point 0, ends at point 6, stays in the convex hull, and approximates the rest. Moving any point changes all of it.`,`Uniform B-spline of order ${k} (degree ${k-1}, C${k-2>=0?k-2:''}): ${P.length-k+1} pieces, each depending on ${k} points. ${k===2?'Order 2 is plain linear interpolation.':'It approximates the points and is very smooth.'}`][ct]+($('c15-ticks').checked?' Blue dots: equal steps in the parameter; green squares: equal steps in arc length.':'');};
const sv=$('c15-lab');sv.style.touchAction='none';
sv.addEventListener('pointerdown',e=>{const i=e.target.getAttribute&&e.target.getAttribute('data-i');if(i!==null&&i!==undefined){drag=+i;sv.setPointerCapture&&sv.setPointerCapture(e.pointerId);}});
sv.addEventListener('pointermove',e=>{if(drag<0)return;const q=svgPt(sv,e);P[drag]=[Math.max(10,Math.min(670,q[0])),Math.max(10,Math.min(310,q[1]))];draw();});
sv.addEventListener('pointerup',()=>drag=-1);
document.querySelectorAll('.chapter-text [data-ct]').forEach(b=>b.onclick=()=>{ct=+b.dataset.ct;draw();});['ten','k'].forEach(k=>$('c15-'+k).oninput=draw);$('c15-ticks').onchange=draw;draw();
}

/* Figure 4: de Casteljau */
{
let P=[[80,260],[140,60],[520,50],[600,250]],drag=-1;
const draw=()=>{const u=+$('c15-u').value/100;$('c15-uv').textContent=u.toFixed(2);
  const L=[P];while(L[L.length-1].length>1){const Q=L[L.length-1],R=[];for(let i=0;i+1<Q.length;i++)R.push([Q[i][0]+(Q[i+1][0]-Q[i][0])*u,Q[i][1]+(Q[i+1][1]-Q[i][1])*u]);L.push(R);}
  const left=L.map(l=>l[0]),right=L.map(l=>l[l.length-1]).reverse();let o='';
  const curve=(Q,col,w)=>`<path d="${path(Array.from({length:61},(_,i)=>bez(Q,i/60)))}" fill="none" data-figure-style="stroke:${col};stroke-width:${w}"/>`;
  if($('c15-split').checked)o+=curve(left,'var(--blue)',4)+curve(right,'var(--red)',4)+`<path d="${path(left)}" fill="none" data-figure-style="stroke:var(--blue);stroke-dasharray:3 3;opacity:.6"/><path d="${path(right)}" fill="none" data-figure-style="stroke:var(--red);stroke-dasharray:3 3;opacity:.6"/>`;
  else o+=curve(P,'var(--ink)',3);
  o+=`<path d="${path(P)}" fill="none" class="e" data-figure-style="opacity:.5"/>`;
  [L[1],L[2]].forEach((lv,j)=>{o+=`<path d="${path(lv)}" fill="none" data-figure-style="stroke:${j?'#2e9e5b':'var(--muted)'};stroke-width:1.6"/>`;lv.forEach(p=>o+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" data-figure-style="fill:${j?'#2e9e5b':'var(--muted)'}"/>`);});
  const q=L[3][0];o+=`<circle cx="${q[0]}" cy="${q[1]}" r="7" data-figure-style="fill:var(--ink);stroke:var(--bg);stroke-width:2"/>`;
  P.forEach((p,i)=>o+=`<circle data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="9" data-figure-style="fill:var(--bg);stroke:var(--ink);stroke-width:2.4;cursor:grab"/>`+svgTxt(p[0],p[1]+(i===1||i===2?-14:24),'ABCD'[i],'nl'));
  const sv=$('c15-dec');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  const ex=bez([[0,0],[0,1],[1,1],[1,0]],u);
  $('c15-dlog').textContent=`At u = ${u.toFixed(2)}, three rounds of interpolation reach the curve point. Left half: A, AB, AC, AD; right half: AD, BD, CD, D. For the book's exercise points (0,0), (0,1), (1,1), (1,0) the same construction gives (${ex[0].toFixed(3)}, ${ex[1].toFixed(3)}).`;};
const sv=$('c15-dec');sv.style.touchAction='none';
sv.addEventListener('pointerdown',e=>{const i=e.target.getAttribute&&e.target.getAttribute('data-i');if(i!==null&&i!==undefined)drag=+i;});
sv.addEventListener('pointermove',e=>{if(drag<0)return;const q=svgPt(sv,e);P[drag]=[Math.max(10,Math.min(670,q[0])),Math.max(10,Math.min(290,q[1]))];draw();});
sv.addEventListener('pointerup',()=>drag=-1);$('c15-u').oninput=draw;$('c15-split').onchange=draw;draw();
}

/* Figure 5: knot vectors */
{
let kv=0;const K=[[0,1,2,3,4,5,6,7,8,9],[0,0,0,1,2,3,4,5,5,5],[1,2,3,4,4,6,7,8,8,10]],k=3,n=7;
const CP=[[40,180],[80,60],[150,170],[200,40],[260,200],[310,80],[350,170]];
const cols=['#1f6fb2','#d9480f','#2e9e5b','#9a5bd1','#c2185b','#e0a100','#0f7c8c'];
const draw=()=>{document.querySelectorAll('.chapter-text [data-kv]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.kv===kv?'true':'false'));
  const T=K[kv],t0=T[k-1],t1=T[n];let o='';const X0=20,W=260,Y0=20,H=200,X=t=>X0+(t-T[0])/(T[T.length-1]-T[0])*W,Y=v=>Y0+H-v*H*0.9;
  o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/><rect x="${X(t0)}" y="${Y0}" width="${X(t1)-X(t0)}" height="${H}" data-figure-style="fill:var(--blue-soft);opacity:.5"/>`;
  for(let i=0;i<n;i++){let d='';for(let s=0;s<=300;s++){const t=T[0]+(T[T.length-1]-T[0])*s/300;d+=(s?'L':'M')+X(t).toFixed(1)+','+Y(coxDeBoor(i,k,t,T)).toFixed(1);}o+=`<path d="${d}" fill="none" data-figure-style="stroke:${cols[i]};stroke-width:2"/>`;}
  const seen={};T.forEach(t=>{seen[t]=(seen[t]||0)+1;o+=`<line x1="${X(t)}" y1="${Y0+H}" x2="${X(t)}" y2="${Y0+H+6+(seen[t]-1)*5}" class="e"/>`;});
  o+=svgTxt(X0+W/2,Y0+H+28,`knots [${T.join(', ')}]`,'ix');
  const CX=320;CP.forEach((p,i)=>o+=`<circle cx="${CX+p[0]}" cy="${p[1]+20}" r="6" data-figure-style="fill:${cols[i]}"/>`);o+=`<path d="${path(CP.map(p=>[CX+p[0],p[1]+20]))}" fill="none" class="e" stroke-dasharray="4 4" data-figure-style="opacity:.5"/>`;
  const C=[];for(let s=0;s<=300;s++){const t=t0+(t1-t0)*s/300;let x=0,y=0,w=0;for(let i=0;i<n;i++){const b=coxDeBoor(i,k,Math.min(t,t1-1e-9),T);x+=b*CP[i][0];y+=b*CP[i][1];w+=b;}C.push([CX+x/(w||1),y/(w||1)+20]);}
  o+=`<path d="${path(C)}" fill="none" class="e" data-figure-style="stroke-width:2.8"/>`;
  const sv=$('c15-knots');sv.setAttribute('viewBox','0 0 690 260');sv.innerHTML=o;
  $('c15-klog').textContent=['Uniform knots: seven identical shifted quadratic bumps; the shaded range [2, 7] is where they sum to 1, and the curve passes through none of the controls.','End knots tripled: the first and last basis functions reach 1 at the ends, so the curve starts on point 0 and ends on point 6.','Knots 4 and 8 doubled (the book\'s example): basis functions 3 and 7 (counting from 1) peak at exactly 1, so the curve passes through those controls, with a derivative corner there.'][kv];};
document.querySelectorAll('.chapter-text [data-kv]').forEach(b=>b.onclick=()=>{kv=+b.dataset.kv;draw();});draw();
}

/* Figure 6: NURBS circle */
{
const draw=()=>{const h=+$('c15-w').value/1000;$('c15-wv').textContent=h.toFixed(3);
  const P=[[1,0],[1,1],[0,1]],Wt=[1,h,1],S=220,O=[230,260],X=p=>[O[0]+p[0]*S,O[1]-p[1]*S];let o='';
  let d='';for(let k=0;k<=60;k++){const a=k/60*Math.PI/2;d+=(k?'L':'M')+X([Math.cos(a),Math.sin(a)]).join(',');}o+=`<path d="${d}" fill="none" class="e" stroke-dasharray="5 4" data-figure-style="opacity:.6"/>`;
  let c='',err=0;for(let k=0;k<=80;k++){const u=k/80,B=[(1-u)**2,2*u*(1-u),u*u];let x=0,y=0,w=0;for(let i=0;i<3;i++){x+=Wt[i]*B[i]*P[i][0];y+=Wt[i]*B[i]*P[i][1];w+=Wt[i]*B[i];}x/=w;y/=w;err=Math.max(err,Math.abs(Math.hypot(x,y)-1));c+=(k?'L':'M')+X([x,y]).join(',');}
  o+=`<path d="${c}" fill="none" class="e r" data-figure-style="stroke-width:3"/><path d="M${P.map(X).join('L')}" fill="none" class="e" data-figure-style="opacity:.4"/>`;
  P.forEach((p,i)=>{const q=X(p);o+=`<circle cx="${q[0]}" cy="${q[1]}" r="6" class="fk"/>`+svgTxt(q[0]+10,q[1]-8,`h = ${Wt[i].toFixed(2)}`,'ix','start');});
  o+=svgTxt(520,80,'dashed: true quarter circle','ix','start')+svgTxt(520,100,'orange: rational quadratic','ix r','start');
  const sv=$('c15-nurbs');sv.setAttribute('viewBox','0 0 680 280');sv.innerHTML=o;
  $('c15-nlog').textContent=`Middle weight ${h.toFixed(3)}: largest distance from the unit circle = ${err.toExponential(2)}${Math.abs(h-Math.SQRT1_2)<0.006?' (√2/2 ≈ 0.7071 makes it exact)':''}.`;};
$('c15-w').oninput=draw;draw();
}
}
