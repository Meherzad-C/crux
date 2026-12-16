import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 16 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
const svgPt=(sv,e)=>{const m=sv.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [q.x,q.y];};
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
const visible=()=>{const c=$('ch16');return c&&c.classList.contains('on')&&!document.hidden;};

/* Figure 1: bouncing ball */
{
const sv=$('c16-ball');sv.setAttribute('viewBox','0 0 680 220');
const F=190,R=18,H=140,D=200,X0=60;let t0=performance.now();
const at=(T)=>{const b=Math.floor(T)%3,p=T-Math.floor(T),x=X0+(b+p)*D,y=F-R-H*4*p*(1-p),vx=D,vy=-H*4*(1-2*p);return {x,y,vx,vy,p};};
const shape=(s,sq,cls)=>{const sp=Math.hypot(s.vx,s.vy),mx=Math.hypot(D,4*H);
  if(sq&&(s.p<0.035||s.p>0.965)){const k=0.62;return `<ellipse class="${cls}" cx="${s.x}" cy="${F-R*k}" rx="${R/k}" ry="${R*k}"/>`;}
  const st=sq?1+0.55*sp/mx:1,a=Math.atan2(s.vy,s.vx)*180/Math.PI;return `<ellipse class="${cls}" cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" rx="${(R*st).toFixed(2)}" ry="${(R/st).toFixed(2)}" transform="rotate(${a.toFixed(1)} ${s.x.toFixed(1)} ${s.y.toFixed(1)})"/>`;};
const draw=now=>{const N=+$('c16-fpb').value;$('c16-fpbv').textContent=N;const sq=$('c16-sq').checked;
  const T=((now-t0)/1000)%3,Tq=Math.floor(T*N)/N;let o=`<line x1="20" y1="${F}" x2="670" y2="${F}" class="e" data-figure-style="stroke-width:2"/>`;
  if($('c16-ghost').checked){for(let j=1;j<=N;j++){const g=Tq-j/N;if(g<0)break;o+=shape(at(g),sq,'c16-gh');}}
  o+=shape(at(Tq),sq,'c16-bl');o+=`<path d="${path(Array.from({length:121},(_,i)=>{const s=at(i/40);return [s.x,s.y];}))}" fill="none" class="e" stroke-dasharray="2 5" data-figure-style="opacity:.35"/>`;
  sv.innerHTML=`<style>.c16-bl{fill:var(--red);stroke:var(--ink);stroke-width:1.5}.c16-gh{fill:none;stroke:var(--blue);stroke-width:1.2;opacity:.55}</style>`+o;};
const loop=now=>{if(visible())draw(now);requestAnimationFrame(loop);};draw(performance.now()+400);requestAnimationFrame(loop);
['c16-sq','c16-ghost'].forEach(id=>$(id).onchange=()=>draw(performance.now()));$('c16-fpb').oninput=()=>draw(performance.now());
}

/* Figure 2: TCB keyframe editing */
{
const V=[0.2,0.8,0.35,0.9,0.5,0.15],X=k=>60+k*112,Y=v=>262-v*220,P=V.map(()=>({t:0,c:0,b:0}));let sel=2;
const tans=(k,q)=>{const n=V.length;if(k===0)return [V[1]-V[0],V[1]-V[0]];if(k===n-1)return [V[n-1]-V[n-2],V[n-1]-V[n-2]];
  const dl=V[k]-V[k-1],dr=V[k+1]-V[k],{t,c,b}=q;
  const out=(1-t)*(1+c)*(1+b)/2*dl+(1-t)*(1-c)*(1-b)/2*dr,inn=(1-t)*(1-c)*(1+b)/2*dl+(1-t)*(1+c)*(1-b)/2*dr;return [inn,out];};
const curve=(Q,per)=>{const pts=[];for(let k=0;k+1<V.length;k++){const a=tans(k,Q[k])[1],b=tans(k+1,Q[k+1])[0];for(let i=0;i<per;i++){const u=i/per,h00=2*u*u*u-3*u*u+1,h10=u*u*u-2*u*u+u,h01=-2*u*u*u+3*u*u,h11=u*u*u-u*u;pts.push([X(k+u),Y(h00*V[k]+h10*a+h01*V[k+1]+h11*b)]);}}pts.push([X(V.length-1),Y(V[V.length-1])]);return pts;};
const draw=()=>{const q=P[sel];['t','c','b'].forEach(n=>{$('c16-'+n).value=Math.round(q[n]*100);$('c16-'+n+'v').textContent=fx(q[n]);});
  document.querySelectorAll('.chapter-text [data-tk]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tk===sel?'true':'false'));
  let o=`<line class="gr" x1="40" y1="${Y(0)}" x2="650" y2="${Y(0)}"/>`;
  o+=`<path d="${path(curve(V.map(()=>({t:0,c:0,b:0})),40))}" fill="none" class="e" stroke-dasharray="5 4" data-figure-style="opacity:.55"/>`;
  o+=`<path d="${path(curve(P,40))}" fill="none" class="e r" data-figure-style="stroke-width:2.6"/>`;
  curve(P,8).forEach(p=>o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" data-figure-style="fill:var(--blue)"/>`);
  const [ti,to]=tans(sel,q),L=0.5,kx=X(sel),ky=Y(V[sel]);
  o+=`<path marker-end="url(#c16-tc-b)" class="e" data-figure-style="stroke:var(--blue);stroke-width:2" d="M${kx-112*L},${Y(V[sel]-ti*L)}L${kx},${ky}"/><path marker-end="url(#c16-tc-r)" class="e r" data-figure-style="stroke-width:2" d="M${kx},${ky}L${kx+112*L},${Y(V[sel]+to*L)}"/>`;
  V.forEach((v,k)=>o+=`<rect x="${X(k)-6}" y="${Y(v)-6}" width="12" height="12" data-figure-style="fill:${k===sel?'var(--red)':'var(--ink)'}"/>`+svgTxt(X(k),Y(v)+(v>0.6?24:-14),'key '+k,'ix'));
  o+=svgTxt(40,290,'time →','ix','start');
  const sv=$('c16-tcb');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=arrowDefs('c16-tc')+o;
  $('c16-tlog').textContent=`Key ${sel}: incoming tangent ${fx(ti,3)}, outgoing ${fx(to,3)} (per key interval; Catmull–Rom gives ${fx((V[sel+1]-V[sel-1])/2,3)} for both).${Math.abs(ti-to)>1e-9?' They differ, so the curve has a corner here.':''}`;};
document.querySelectorAll('.chapter-text [data-tk]').forEach(b=>b.onclick=()=>{sel=+b.dataset.tk;draw();});
['t','c','b'].forEach(n=>$('c16-'+n).oninput=e=>{P[sel][n]=+e.target.value/100;draw();});
$('c16-tcbreset').onclick=()=>{P.forEach(p=>{p.t=p.c=p.b=0;});draw();};draw();
}

/* Figure 3: arc-length parameterisation */
{
let sm=0;const C=[[40,250],[40,40],[100,30],[390,250]];
const bez=u=>{const a=1-u;return [0,1].map(d=>a*a*a*C[0][d]+3*a*a*u*C[1][d]+3*a*u*u*C[2][d]+u*u*u*C[3][d]);};
const M=400,U=[],S=[0];for(let i=0;i<=M;i++)U.push(i/M);for(let i=1;i<=M;i++){const a=bez(U[i-1]),b=bez(U[i]);S.push(S[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
const Ltot=S[M];const uOf=s=>{let lo=0,hi=M;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<s)lo=m;else hi=m;}const f=(s-S[lo])/((S[hi]-S[lo])||1);return U[lo]+f*(U[hi]-U[lo]);};
const sOf=t=>sm===0?null:sm===1?t*Ltot:(t*t*(3-2*t))*Ltot;
const draw=()=>{document.querySelectorAll('.chapter-text [data-sm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sm===sm?'true':'false'));
  let o=`<path d="${path(U.map(bez))}" fill="none" class="e" data-figure-style="stroke-width:2"/>`;const N=12,pts=[];
  for(let j=0;j<=N;j++){const t=j/N,u=sm===0?t:uOf(sOf(t));pts.push(bez(u));}
  const gaps=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));
  pts.forEach((p,j)=>o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5.5" data-figure-style="fill:${j===0||j===N?'var(--ink)':'var(--red)'}"/>`);
  o+=svgTxt(40,276,'start','ix')+svgTxt(390,276,'end','ix');
  const TX=440;o+=svgTxt(TX,30,'u','ix','start')+svgTxt(TX+70,30,'s(u)','ix','start');
  for(let r=0;r<=5;r++){const i=r*M/5;o+=svgTxt(TX,52+r*20,fx(U[i],1),'ix','start')+svgTxt(TX+70,52+r*20,S[i].toFixed(1),'ix','start');}
  const GX=440,GY=270,GW=220,GH=110;o+=`<rect class="nd ce" x="${GX}" y="${GY-GH}" width="${GW}" height="${GH}"/>`;
  const sp=[];for(let k=0;k<=60;k++){const t=k/60,s=sm===0?S[Math.round(t*M)]:sOf(t);sp.push([GX+t*GW,GY-s/Ltot*GH]);}
  o+=`<path d="${path(sp)}" fill="none" class="e r" data-figure-style="stroke-width:2.2"/>`+svgTxt(GX+GW/2,GY+16,'time t','ix')+svgTxt(GX+6,GY-GH+14,'distance s','ix','start');
  const sv=$('c16-arc');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  const S65=0.65*Ltot,uS=uOf(S65);
  $('c16-alog').textContent=`Path length ${Ltot.toFixed(1)}. Step lengths range ${Math.min(...gaps).toFixed(1)} to ${Math.max(...gaps).toFixed(1)}${sm===1?' (equal, as wanted)':sm===2?' (short at the ends, long in the middle)':' (uneven: u is not distance)'}. Lookup example: S = ${S65.toFixed(1)} lies between table rows u = ${fx(Math.floor(uS*5)/5,1)} and ${fx(Math.floor(uS*5)/5+0.2,1)}; interpolation gives u ≈ ${uS.toFixed(3)}.`;};
document.querySelectorAll('.chapter-text [data-sm]').forEach(b=>b.onclick=()=>{sm=+b.dataset.sm;draw();});draw();
}

/* Figure 4: rotation interpolation */
{
let rm=3;
const mul=(A,B)=>A.map((r,i)=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const axang=(n,a)=>{const l=Math.hypot(...n),[x,y,z]=n.map(v=>v/l),c=Math.cos(a),s=Math.sin(a),C=1-c;return [[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]];};
const Rx=a=>axang([1,0,0],a),Ry=a=>axang([0,1,0],a),Rz=a=>axang([0,0,1],a);
const AX=[0.3,1,0.5],ANG=150*Math.PI/180,B=axang(AX,ANG);
const eb=[Math.atan2(B[2][1],B[2][2]),Math.asin(-B[2][0]),Math.atan2(B[1][0],B[0][0])];
const qB=(()=>{const l=Math.hypot(...AX);return [Math.cos(ANG/2),...AX.map(v=>Math.sin(ANG/2)*v/l)];})();
const qmat=q=>{const [w,x,y,z]=q;return [[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]];};
const det=M=>M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
const I=[[1,0,0],[0,1,0],[0,0,1]];
const at=(m,t)=>{if(m===0)return I.map((r,i)=>r.map((v,j)=>v*(1-t)+B[i][j]*t));
  if(m===1)return mul(Rz(eb[2]*t),mul(Ry(eb[1]*t),Rx(eb[0]*t)));
  if(m===2){const q=[1-t+qB[0]*t,qB[1]*t,qB[2]*t,qB[3]*t],l=Math.hypot(...q);return qmat(q.map(v=>v/l));}
  const s=ANG/2,a=Math.sin((1-t)*s)/Math.sin(s),b=Math.sin(t*s)/Math.sin(s);return qmat([a+b*qB[0],b*qB[1],b*qB[2],b*qB[3]]);};
const ang=M=>Math.acos(Math.max(-1,Math.min(1,(M[0][0]+M[1][1]+M[2][2]-1)/2)));
const V=mul(Rx(-0.35),Ry(0.6)),proj=(v,c,s)=>{const w=[0,1,2].map(i=>V[i][0]*v[0]+V[i][1]*v[1]+V[i][2]*v[2]);return [c[0]+w[0]*s,c[1]-w[1]*s];};
const cols=['var(--red)','var(--blue)','#2e9e5b'],names=['x','y','z'];
const draw=()=>{const t=+$('c16-rt').value/100;$('c16-rtv').textContent=t.toFixed(2);
  document.querySelectorAll('.chapter-text [data-rm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rm===rm?'true':'false'));
  const c=[170,160],S=110;let o='';
  for(let a=0;a<3;a++){const tr=[];for(let k=0;k<=60;k++){const M=at(rm,k/60);tr.push(proj([M[0][a],M[1][a],M[2][a]],c,S));}o+=`<path d="${path(tr)}" fill="none" data-figure-style="stroke:${cols[a]};stroke-width:1.4;stroke-dasharray:3 3;opacity:.8"/>`;}
  [0,1].forEach(e=>{const M=e?B:I;for(let a=0;a<3;a++){const p=proj([M[0][a],M[1][a],M[2][a]],c,S);o+=`<line x1="${c[0]}" y1="${c[1]}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" data-figure-style="stroke:${cols[a]};stroke-width:1.4;opacity:.35"/>`;}});
  const M=at(rm,t);for(let a=0;a<3;a++){const p=proj([M[0][a],M[1][a],M[2][a]],c,S);o+=`<line x1="${c[0]}" y1="${c[1]}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" data-figure-style="stroke:${cols[a]};stroke-width:4;stroke-linecap:round"/>`+svgTxt(p[0]+(p[0]>c[0]?10:-10),p[1]+4,names[a],'ix',p[0]>c[0]?'start':'end');}
  o+=`<circle cx="${c[0]}" cy="${c[1]}" r="4" class="fk"/>`;
  const GX=380,GY=270,GW=270,GH=220;o+=`<rect class="nd ce" x="${GX}" y="${GY-GH}" width="${GW}" height="${GH}"/><line class="gr" x1="${GX}" y1="${GY}" x2="${GX+GW}" y2="${GY-GH*150/180}" stroke-dasharray="4 4"/>`;
  const g=[];let len=0,prev=I,minD=1;for(let k=0;k<=100;k++){const N=at(rm,k/100);const v=rm===0?det(N):ang(N)*180/Math.PI;minD=Math.min(minD,det(N));g.push([GX+k/100*GW,rm===0?GY-v*GH:GY-v/180*GH]);if(k)len+=ang(mul(N,[[prev[0][0],prev[1][0],prev[2][0]],[prev[0][1],prev[1][1],prev[2][1]],[prev[0][2],prev[1][2],prev[2][2]]]));prev=N;}
  o+=`<path d="${path(g)}" fill="none" class="e r" data-figure-style="stroke-width:2.4"/><line x1="${GX+t*GW}" y1="${GY-GH}" x2="${GX+t*GW}" y2="${GY}" class="e" data-figure-style="opacity:.5"/>`;
  o+=svgTxt(GX+GW/2,GY+16,'parameter t','ix')+svgTxt(GX+8,GY-GH+16,rm===0?'determinant (1 = rigid)':'angle from start, degrees','ix','start')+svgTxt(GX+GW-6,GY-GH*150/180+18,'ideal','ix','end');
  o+=svgTxt(c[0],290,'faint: the two keys; dashed: axis tips over t','ix');
  const sv=$('c16-rot');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  const Mt=at(rm,t),dt=det(Mt);
  $('c16-rlog').textContent=rm===0?`Element-wise blend at t = ${t.toFixed(2)}: determinant ${dt.toFixed(3)} (minimum ${minD.toFixed(3)} along the way), so the object shrinks and shears. It is not a rotation.`:`${['','Euler angles','Normalised lerp','Slerp'][rm]} at t = ${t.toFixed(2)}: ${(ang(Mt)*180/Math.PI).toFixed(1)}° from the start (ideal ${(150*t).toFixed(1)}°). Total turning along the path ${(len*180/Math.PI).toFixed(1)}° versus 150° for the shortest turn; determinant ${dt.toFixed(3)}.`;};
document.querySelectorAll('.chapter-text [data-rm]').forEach(b=>b.onclick=()=>{rm=+b.dataset.rm;draw();});$('c16-rt').oninput=draw;draw();
}

/* Figure 5: IK and skinning */
{
let mode=1,sk=2,n=3,th=[],tgt=[440,130],drag=false;const base=[220,300],REACH=300,RAD=15;
const reset=()=>{th=Array.from({length:n},(_,i)=>i?0.35:-1.2);};reset();
const fk=()=>{const L=REACH/n,P=[base.slice()],phi=[];let a=0;for(let i=0;i<n;i++){a+=th[i];phi.push(a);const p=P[i];P.push([p[0]+L*Math.cos(a),p[1]+L*Math.sin(a)]);}return {P,phi,L};};
const solve=()=>{let it=0,err=0;for(;it<400;it++){const {P}=fk(),e=P[n];let d=[tgt[0]-e[0],tgt[1]-e[1]];err=Math.hypot(...d);if(err<0.5)break;
   const cl=40;if(err>cl)d=d.map(v=>v*cl/err);const J=P.slice(0,n).map(p=>[-(e[1]-p[1]),e[0]-p[0]]);
   let dth;if(mode===0){const JJd=[0,0];J.forEach(c=>{const s=c[0]*d[0]+c[1]*d[1];JJd[0]+=c[0]*s;JJd[1]+=c[1]*s;});const al=(d[0]*JJd[0]+d[1]*JJd[1])/((JJd[0]**2+JJd[1]**2)||1);dth=J.map(c=>al*(c[0]*d[0]+c[1]*d[1]));}
   else{const l2=100;let a=l2,b=0,c=l2;J.forEach(j=>{a+=j[0]*j[0];b+=j[0]*j[1];c+=j[1]*j[1];});const D=a*c-b*b,y=[(c*d[0]-b*d[1])/D,(a*d[1]-b*d[0])/D];dth=J.map(j=>j[0]*y[0]+j[1]*y[1]);}
   th=th.map((v,i)=>v+dth[i]);}
  return {it,err};};
const draw=(res)=>{$('c16-nv').textContent=n;
  document.querySelectorAll('.chapter-text [data-ik]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ik===mode?'true':'false'));
  document.querySelectorAll('.chapter-text [data-sk]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sk===sk?'true':'false'));
  const {P,phi,L}=fk();let o=`<circle cx="${base[0]}" cy="${base[1]}" r="${REACH}" fill="none" class="e" stroke-dasharray="3 6" data-figure-style="opacity:.3"/>`;
  if(sk){const side=sg=>{const out=[];for(let k=0;k<=n*24;k++){const s=k/24*L,place=(i)=>{const lx=s-i*L,ly=sg*RAD,c=Math.cos(phi[i]),sn=Math.sin(phi[i]);return [P[i][0]+c*lx-sn*ly,P[i][1]+sn*lx+c*ly];};
      if(sk===1){out.push(place(Math.min(n-1,Math.floor(s/L-1e-9))));continue;}
      const h=0.35*L;let w=null;for(let j=1;j<n;j++){if(Math.abs(s-j*L)<h){const f=(s-(j*L-h))/(2*h),a=place(j-1),b=place(j);w=[a[0]*(1-f)+b[0]*f,a[1]*(1-f)+b[1]*f];}}
      out.push(w||place(Math.min(n-1,Math.max(0,Math.floor(s/L-1e-9)))));}return out;};
    const top=side(-1),bot=side(1).reverse();o+=`<path d="${path(top.concat(bot))}Z" data-figure-style="fill:var(--blue-soft);stroke:var(--blue);stroke-width:1.6;fill-opacity:.8"/>`;}
  for(let i=0;i<n;i++)o+=`<line x1="${P[i][0].toFixed(1)}" y1="${P[i][1].toFixed(1)}" x2="${P[i+1][0].toFixed(1)}" y2="${P[i+1][1].toFixed(1)}" class="e" data-figure-style="stroke-width:4;stroke-linecap:round"/>`;
  P.forEach((p,i)=>o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i===n?5:6}" data-figure-style="fill:${i===n?'var(--ink)':'var(--bg)'};stroke:var(--ink);stroke-width:2"/>`);
  o+=`<rect x="${base[0]-30}" y="${base[1]}" width="60" height="10" data-figure-style="fill:var(--muted)"/>`+svgTxt(base[0],base[1]+28,'root','ix');
  o+=`<circle id="c16-tg" cx="${tgt[0]}" cy="${tgt[1]}" r="11" data-figure-style="fill:var(--red);opacity:.85;cursor:grab"/>`+svgTxt(tgt[0],tgt[1]-17,'target','ix');
  const sv=$('c16-ik');sv.setAttribute('viewBox','0 0 680 340');sv.innerHTML=o;
  const far=Math.hypot(tgt[0]-base[0],tgt[1]-base[1])>REACH;
  if(res)$('c16-iklog').textContent=`${['Jacobian transpose','Damped least squares'][mode]}, ${n} joints for 2 effector coordinates (underconstrained): ${res.err<0.5?`reached the target in ${res.it} steps`:far?`target out of reach; after ${res.it} steps the arm points at it, ${res.err.toFixed(1)} px short`:`${res.err.toFixed(1)} px short after ${res.it} steps`}. Joint angles ${th.map(v=>fx(((v*180/Math.PI+540)%360)-180,0)+'°').join(', ')}.`;};
const run=()=>draw(solve());
const sv=$('c16-ik');sv.style.touchAction='none';
sv.addEventListener('pointerdown',e=>{if(e.target.id==='c16-tg'){drag=true;sv.setPointerCapture&&sv.setPointerCapture(e.pointerId);}});
sv.addEventListener('pointermove',e=>{if(!drag)return;const q=svgPt(sv,e);tgt=[Math.max(15,Math.min(665,q[0])),Math.max(15,Math.min(325,q[1]))];run();});
sv.addEventListener('pointerup',()=>drag=false);
document.querySelectorAll('.chapter-text [data-ik]').forEach(b=>b.onclick=()=>{mode=+b.dataset.ik;reset();run();});
document.querySelectorAll('.chapter-text [data-sk]').forEach(b=>b.onclick=()=>{sk=+b.dataset.sk;draw();});
$('c16-n').oninput=e=>{n=+e.target.value;reset();run();};run();
}

/* Figure 6: explicit vs implicit integration */
{
const k=4*Math.PI*Math.PI,c=2,T=4;
const step={ex:dt=>[[1,dt],[-k*dt,1-c*dt]],se:dt=>[[1-k*dt*dt,dt*(1-c*dt)],[-k*dt,1-c*dt]],im:dt=>{const a=1,b=-dt,cc=k*dt,d=1+c*dt,D=a*d-b*cc;return [[d/D,-b/D],[-cc/D,a/D]];}};
const rho=M=>{const tr=M[0][0]+M[1][1],de=M[0][0]*M[1][1]-M[0][1]*M[1][0],disc=tr*tr/4-de;return disc<0?Math.sqrt(de):Math.max(Math.abs(tr/2+Math.sqrt(disc)),Math.abs(tr/2-Math.sqrt(disc)));};
const wd=Math.sqrt(k-c*c/4),z=c/2,exact=t=>Math.exp(-z*t)*(Math.cos(wd*t)+z/wd*Math.sin(wd*t));
const draw=()=>{const dt=+$('c16-dt').value/1000;$('c16-dtv').textContent=dt.toFixed(3);
  const GX=50,GW=610,GY=178,GH=105,X=t=>GX+t/T*GW,Y=v=>GY-Math.max(-1.35,Math.min(1.35,v))*GH;let o=`<clipPath id="c16-oc"><rect x="${GX}" y="${GY-1.4*GH}" width="${GW}" height="${2.8*GH}"/></clipPath><rect class="nd ce" x="${GX}" y="${GY-1.4*GH}" width="${GW}" height="${2.8*GH}"/><line class="gr" x1="${GX}" y1="${GY}" x2="${GX+GW}" y2="${GY}"/>`;
  o+=`<path d="${path(Array.from({length:401},(_,i)=>[X(i/100),Y(exact(i/100))]))}" fill="none" class="e" data-figure-style="stroke-width:3;opacity:.35"/>`;
  const ms=[['ex','var(--red)'],['im','var(--blue)']];if($('c16-semi').checked)ms.push(['se','#2e9e5b']);
  ms.forEach(([m,col])=>{const M=step[m](dt);let s=[1,0];const pts=[[X(0),Y(1)]];for(let t=dt;t<=T+1e-9;t+=dt){s=[M[0][0]*s[0]+M[0][1]*s[1],M[1][0]*s[0]+M[1][1]*s[1]];pts.push([X(t),Y(s[0])]);if(Math.abs(s[0])>1e3)break;}
    o+=`<path clip-path="url(#c16-oc)" d="${path(pts)}" fill="none" data-figure-style="stroke:${col};stroke-width:2"/>`;if(dt>=0.05)pts.forEach(p=>o+=`<circle clip-path="url(#c16-oc)" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.5" data-figure-style="fill:${col}"/>`);});
  o+=svgTxt(GX+GW/2,GY+1.4*GH+18,'time (s), 0 to 4','ix');
  const lg=[['exact','var(--muted)'],['explicit Euler','var(--red)'],['implicit Euler','var(--blue)']];if($('c16-semi').checked)lg.push(['semi-implicit','#2e9e5b']);
  lg.forEach(([n,col],i)=>o+=`<rect x="${GX+10+i*140}" y="8" width="14" height="4" data-figure-style="fill:${col}"/>`+svgTxt(GX+30+i*140,14,n,'ix','start'));
  const sv=$('c16-ode');sv.setAttribute('viewBox','0 0 680 350');sv.innerHTML=o;
  const r={ex:rho(step.ex(dt)),im:rho(step.im(dt)),se:rho(step.se(dt))},ex=Math.exp(-z*dt);
  $('c16-olog').textContent=`Per-step growth at Δt = ${dt.toFixed(3)}: exact ${ex.toFixed(3)}, explicit ${r.ex.toFixed(3)}${r.ex>1?' (unstable)':''}, implicit ${r.im.toFixed(3)}, semi-implicit ${r.se.toFixed(3)}${r.se>1?' (unstable)':''}. Explicit Euler is stable only for Δt < ${(c/k).toFixed(4)}; semi-implicit for Δt < ${((-2*c+Math.sqrt(4*c*c+16*k))/(2*k)).toFixed(3)}; implicit always.`;};
$('c16-dt').oninput=draw;$('c16-semi').onchange=draw;draw();
}

/* Figure 7: boids */
{
const W=680,Hh=320,OB=[340,170,42],NB=46,RAD=55;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const B=Array.from({length:NB},()=>{const a=rnd()*6.283;return {x:40+rnd()*600,y:30+rnd()*260,vx:Math.cos(a)*2,vy:Math.sin(a)*2};});
let frame=0;
const lim=(v,m)=>{const l=Math.hypot(v[0],v[1]);return l>m?[v[0]*m/l,v[1]*m/l]:v;};
const step=()=>{const ws=+$('c16-sep').value/100,wc=+$('c16-coh').value/100,wa=+$('c16-ali').value/100,budget=0.16;
  const acc=B.map(b=>{let sep=[0,0],coh=[0,0],ali=[0,0],cnt=0,av=[0,0];
    for(const o of B){if(o===b)continue;let dx=o.x-b.x,dy=o.y-b.y;if(dx>W/2)dx-=W;if(dx<-W/2)dx+=W;if(dy>Hh/2)dy-=Hh;if(dy<-Hh/2)dy+=Hh;const d=Math.hypot(dx,dy);if(d<RAD){cnt++;coh[0]+=dx;coh[1]+=dy;ali[0]+=o.vx;ali[1]+=o.vy;if(d<22){sep[0]-=dx/(d*d+1)*22;sep[1]-=dy/(d*d+1)*22;}}}
    let avoid=[0,0];
    const ox=b.x-OB[0],oy=b.y-OB[1],od=Math.hypot(ox,oy);if(od<OB[2]+30){const f=(OB[2]+30-od)/30;avoid[0]+=ox/od*f;avoid[1]+=oy/od*f;}
    const urges=[[avoid[0]*0.3,avoid[1]*0.3]];urges.push([sep[0]*0.05*ws,sep[1]*0.05*ws]);
    if(cnt){urges.push([(ali[0]/cnt-b.vx)*0.08*wa,(ali[1]/cnt-b.vy)*0.08*wa]);urges.push([coh[0]/cnt*0.004*wc,coh[1]/cnt*0.004*wc]);}
    let rem=budget,a=[0,0];for(const u of urges){const l=Math.hypot(u[0],u[1]);if(!l)continue;if(l<=rem){a[0]+=u[0];a[1]+=u[1];rem-=l;}else{a[0]+=u[0]*rem/l;a[1]+=u[1]*rem/l;rem=0;break;}}
    return a;});
  B.forEach((b,i)=>{let v=lim([b.vx+acc[i][0],b.vy+acc[i][1]],2.6);const s=Math.hypot(v[0],v[1]);if(s<1.3)v=[v[0]*1.3/(s||1),v[1]*1.3/(s||1)];b.vx=v[0];b.vy=v[1];b.x=(b.x+v[0]+W)%W;b.y=(b.y+v[1]+Hh)%Hh;});};
const draw=()=>{['sep','coh','ali'].forEach(n=>$('c16-'+n+'v').textContent=(+$('c16-'+n).value/100).toFixed(2));
  let o=`<rect x="1" y="1" width="${W-2}" height="${Hh-2}" class="nd ce"/><circle cx="${OB[0]}" cy="${OB[1]}" r="${OB[2]}" data-figure-style="fill:var(--muted);opacity:.5"/>`;
  o+=`<circle cx="${B[0].x.toFixed(1)}" cy="${B[0].y.toFixed(1)}" r="${RAD}" fill="none" data-figure-style="stroke:var(--red);stroke-dasharray:3 3"/>`;
  B.forEach((b,i)=>{const a=Math.atan2(b.vy,b.vx)*180/Math.PI;o+=`<path d="M8,0L-5,4.5L-5,-4.5Z" transform="translate(${b.x.toFixed(1)},${b.y.toFixed(1)}) rotate(${a.toFixed(0)})" data-figure-style="fill:${i?'var(--blue)':'var(--red)'}"/>`;});
  const sv=$('c16-flock');sv.setAttribute('viewBox',`0 0 ${W} ${Hh}`);sv.innerHTML=o;
  let mx=0,my=0;B.forEach(b=>{const l=Math.hypot(b.vx,b.vy);mx+=b.vx/l;my+=b.vy/l;});if(frame%10===0)$('c16-flog').textContent=`${NB} boids, neighbour radius ${RAD}. Polarisation ${(Math.hypot(mx,my)/NB).toFixed(2)} (0 = headings random, 1 = all the same way).`;};
const loop=()=>{if(visible()&&$('c16-run').checked){step();frame++;draw();}requestAnimationFrame(loop);};
for(let i=0;i<300;i++)step();draw();requestAnimationFrame(loop);
['sep','coh','ali'].forEach(n=>$('c16-'+n).oninput=draw);$('c16-run').onchange=draw;
}
}
