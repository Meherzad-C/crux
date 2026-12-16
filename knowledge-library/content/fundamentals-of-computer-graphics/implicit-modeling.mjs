import { glsl } from '../figures.js';

/* Chapter 22 figures */
{
const $=id=>document.getElementById(id);
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const wy=(d,R)=>d>=R?0:(1-d*d/(R*R))**3;
const segD=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/(vx*vx+vy*vy)));return Math.hypot(px-ax-t*vx,py-ay-t*vy);};
const putImg=(cx,x0,y0,w,h,fn)=>{const im=cx.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=fn(i,j),k=(j*w+i)*4;im.data[k]=c[0];im.data[k+1]=c[1];im.data[k+2]=c[2];im.data[k+3]=255;}cx.putImageData(im,x0,y0);};

/* Figure 1: warped blended cylinders, ray traced */
{
let wp=3;
const fig=glsl('c22-warp',HP+`uniform vec2 u_resolution, u_mouse;
uniform float u_wp, u_amt;
// Wyvill fall-off filter, radius of influence R
float wyvill(float d, float R) { if (d >= R) return 0.0; float t = 1.0 - d * d / (R * R); return t * t * t; }
// distance from p to a vertical segment through (cx, cz), y in [-0.9, 0.9]
float segDist(vec3 p, vec2 c) { vec3 q = p - vec3(c.x, clamp(p.y, -0.9, 0.9), c.y); return length(q); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
// warps act on the query point: the field at p is the field at w(p)
vec3 warp(vec3 p) {
  if (u_wp > 2.5) p.xy = rot(0.9 * u_amt * p.y) * p.xy;                 // bend: the axis curves
  if (u_wp > 1.5) p.xz *= 1.0 + 0.9 * u_amt * (p.y + 1.0) * 0.5;      // taper: scale grows with height
  if (u_wp > 0.5) p.xz = rot(2.6 * u_amt * p.y) * p.xz;                 // twist about the vertical axis
  return p;
}
float field(vec3 p) {                                                   // summation blend of three primitives
  vec3 q = warp(p);
  float f = 0.0;
  for (int k = 0; k < 3; k++) {
    float a = 2.0943951 * float(k);
    f += wyvill(segDist(q, 0.27 * vec2(cos(a), sin(a))), 0.42);
  }
  return f;
}
const float ISO = 0.5;
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  vec2 m = u_mouse / u_resolution;
  float yaw = (m.x - 0.5) * 5.0, pitch = (m.y - 0.5) * 1.2 + 0.25;
  vec3 ro = 3.4 * vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch));
  vec3 fw = normalize(-ro), rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0))), up = cross(rt, fw);
  vec3 rd = normalize(fw * 1.7 + uv.x * rt + uv.y * up);
  vec3 col = mix(vec3(0.09, 0.1, 0.13), vec3(0.16, 0.2, 0.26), uv.y + 0.5);
  // march in fixed steps inside the bounding sphere, then refine the crossing by bisection
  float b = dot(ro, rd), c = dot(ro, ro) - 2.6, disc = b * b - c;
  if (disc > 0.0) {
    float t0 = max(0.0, -b - sqrt(disc)), t1 = -b + sqrt(disc), dt = (t1 - t0) / 220.0;
    float t = t0, prev = t0; bool hit = false;
    for (int i = 0; i < 220; i++) { if (field(ro + rd * t) >= ISO) { hit = true; break; } prev = t; t += dt; }
    if (hit) {
      float a = prev, bb = t;
      for (int i = 0; i < 8; i++) { float mid = 0.5 * (a + bb); if (field(ro + rd * mid) >= ISO) bb = mid; else a = mid; }
      vec3 p = ro + rd * bb; float e = 0.003;
      vec3 g = vec3(field(p + vec3(e, 0, 0)) - field(p - vec3(e, 0, 0)), field(p + vec3(0, e, 0)) - field(p - vec3(0, e, 0)), field(p + vec3(0, 0, e)) - field(p - vec3(0, 0, e)));
      vec3 n = normalize(-g);                                            // field is high inside, so the normal opposes the gradient
      vec3 l = normalize(vec3(0.6, 0.8, 0.5)), h = normalize(l - rd);
      vec3 base = vec3(0.92, 0.45, 0.18);
      col = base * (0.15 + 0.85 * max(dot(n, l), 0.0)) + 0.35 * pow(max(dot(n, h), 0.0), 40.0);
    }
  }
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_wp:()=>wp,u_amt:()=>+$('c22-amt').value/100}});
const upd=()=>{$('c22-amtv').textContent=(+$('c22-amt').value/100).toFixed(2);document.querySelectorAll('.chapter-text [data-wp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wp===wp?'true':'false'));fig.redraw();};
document.querySelectorAll('.chapter-text [data-wp]').forEach(b=>b.onclick=()=>{wp=+b.dataset.wp;upd();});$('c22-amt').oninput=upd;upd();
}

/* Figure 2: fall-off filters */
{
let ff=3;
const G=[d=>Math.exp(-4*d*d),d=>d<=1/3?1-3*d*d:d<=1?1.5*(1-d)**2:0,d=>d>=1?0:1-4/9*d**6+17/9*d**4-22/9*d*d,d=>d>=1?0:(1-d*d)**3],NAMES=['Blinn (Gaussian)','Metaball','Soft objects','Wyvill'];
const draw=()=>{const sep=+$('c22-sep').value/100,iso=+$('c22-iso').value/100;$('c22-sepv').textContent=sep.toFixed(2);$('c22-isov').textContent=iso.toFixed(2);
  document.querySelectorAll('.chapter-text [data-ff]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ff===ff?'true':'false'));
  const cv=$('c22-fall'),cx=cv.getContext('2d'),g=G[ff];cx.fillStyle='#14171c';cx.fillRect(0,0,640,300);
  // left: profile
  const X0=40,Y0=250,PW=200,PH=200,X=d=>X0+d/1.5*PW,Y=v=>Y0-v*PH;cx.strokeStyle='#8a93a3';cx.lineWidth=1;cx.beginPath();cx.moveTo(X0,Y0-PH);cx.lineTo(X0,Y0);cx.lineTo(X0+PW,Y0);cx.stroke();
  cx.setLineDash([4,4]);cx.beginPath();cx.moveTo(X0,Y(iso));cx.lineTo(X0+PW,Y(iso));cx.stroke();cx.beginPath();cx.moveTo(X(1),Y0);cx.lineTo(X(1),Y0-PH);cx.stroke();cx.setLineDash([]);
  cx.strokeStyle='#ff7a3c';cx.lineWidth=2.5;cx.beginPath();for(let i=0;i<=150;i++){const d=i/100;i?cx.lineTo(X(d),Y(g(d))):cx.moveTo(X(d),Y(g(d)));}cx.stroke();
  cx.fillStyle='#c9d1dc';cx.font='12px system-ui,sans-serif';cx.fillText('g(d)',X0+4,Y0-PH+12);cx.fillText('d = r',X(1)+4,Y0-6);cx.fillText('iso',X0+PW-22,Y(iso)-4);cx.fillText('distance d',X0+PW-60,Y0+18);cx.fillText(NAMES[ff],X0,32);
  // right: two-point field
  const RX=270,RW=360,RH=300,sc=RW/4.2,f=(x,y)=>g(Math.hypot(x-sep/2,y))+g(Math.hypot(x+sep/2,y));
  const val=new Float32Array(RW*RH);for(let j=0;j<RH;j++)for(let i=0;i<RW;i++)val[j*RW+i]=f((i-RW/2)/sc,(RH/2-j)/sc);
  putImg(cx,RX,0,RW,RH,(i,j)=>{const v=val[j*RW+i],ins=v>=iso;let edge=false;if(ins&&i>0&&j>0&&i<RW-1&&j<RH-1)edge=val[j*RW+i-1]<iso||val[j*RW+i+1]<iso||val[(j-1)*RW+i]<iso||val[(j+1)*RW+i]<iso;
    if(edge)return [255,122,60];const s=Math.round(25+Math.min(1,v)*120);return ins?[s+20,s+5,s-10]:[s,s,s+6];});
  cx.fillStyle='#4aa3ff';[-1,1].forEach(sg=>{cx.beginPath();cx.arc(RX+RW/2+sg*sep/2*sc,RH/2,4,0,7);cx.fill();});
  const mid=f(0,0);$('c22-flog').textContent=`${NAMES[ff]}: field midway between the points = ${mid.toFixed(3)} (iso ${iso.toFixed(2)}), so the two surfaces are ${mid>=iso?'joined by a neck':'still separate'}.${ff===0?' The Gaussian never reaches zero: at distance 1.5 it still contributes '+g(1.5).toExponential(1)+'.':''}`;};
document.querySelectorAll('.chapter-text [data-ff]').forEach(b=>b.onclick=()=>{ff=+b.dataset.ff;draw();});['sep','iso'].forEach(n=>$('c22-'+n).oninput=draw);draw();
}

/* Figure 3: continuation polygonization in 2D */
{
const P=[[200,165],[288,165],[250,232],[560,150]],R=70,ISO=0.4,W=680,H=330;
const f=(x,y)=>P.reduce((s,p)=>s+wy(Math.hypot(x-p[0],y-p[1]),R),0);
const lerp=(a,b,fa,fb)=>{const t=(ISO-fa)/(fb-fa);return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];};
const cellSegs=(c,v,mid,useMid)=>{const [v0,v1,v2,v3]=v,ins=v.map(x=>x>=ISO),E=[];const edges=[[0,1],[1,2],[2,3],[3,0]];
  edges.forEach(([a,b],k)=>{if(ins[a]!==ins[b])E.push([k,lerp(c[a],c[b],v[a],v[b])]);});
  if(E.length===2)return [[E[0][1],E[1][1]]];if(E.length===4){const join=useMid?(mid>=ISO)===ins[0]:true;return join?[[E[0][1],E[1][1]],[E[2][1],E[3][1]]]:[[E[0][1],E[3][1]],[E[1][1],E[2][1]]];}return [];};
let exact=null;
const exactPath=()=>{if(exact)return exact;let d='';const s=3;for(let y=0;y<H;y+=s)for(let x=0;x<W;x+=s){const c=[[x,y],[x+s,y],[x+s,y+s],[x,y+s]],v=c.map(p=>f(p[0],p[1]));cellSegs(c,v,f(x+s/2,y+s/2),true).forEach(([a,b])=>d+=`M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`);}return exact=d;};
const draw=()=>{const cs=+$('c22-cs').value,useMid=$('c22-mid').checked,all=$('c22-all').checked;$('c22-csv').textContent=cs+' px';
  const cache=new Map();let evals=0;const fv=(i,j)=>{const k=i+','+j;if(!cache.has(k)){cache.set(k,f(i*cs,j*cs));evals++;}return cache.get(k);};
  const NI=Math.ceil(W/cs),NJ=Math.ceil(H/cs),seen=new Set(),Q=[],cells=[],segs=[];
  (all?P:[P[0]]).forEach(p=>{let i=Math.round(p[0]/cs),j=Math.floor(p[1]/cs);if(fv(i,j)<ISO)return;while(i<NI&&fv(i+1,j)>=ISO)i++;const k=i+','+j;if(i<NI&&!seen.has(k)){seen.add(k);Q.push([i,j]);}});
  while(Q.length){const [i,j]=Q.shift();const v=[fv(i,j),fv(i+1,j),fv(i+1,j+1),fv(i,j+1)],ins=v.map(x=>x>=ISO);if(ins.every(x=>x)||ins.every(x=>!x))continue;cells.push([i,j]);
    const c=[[i*cs,j*cs],[(i+1)*cs,j*cs],[(i+1)*cs,(j+1)*cs],[i*cs,(j+1)*cs]];segs.push(...cellSegs(c,v,f((i+.5)*cs,(j+.5)*cs),useMid));
    [[0,1,0,-1],[1,2,1,0],[2,3,0,1],[3,0,-1,0]].forEach(([a,b,di,dj])=>{if(ins[a]!==ins[b]){const ni=i+di,nj=j+dj,k=ni+','+nj;if(ni>=0&&nj>=0&&ni<NI&&nj<NJ&&!seen.has(k)){seen.add(k);Q.push([ni,nj]);}}});}
  let o='';for(let x=0;x<=W;x+=cs)o+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" class="gr" data-figure-style="opacity:.35"/>`;for(let y=0;y<=H;y+=cs)o+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" class="gr" data-figure-style="opacity:.35"/>`;
  cells.forEach(([i,j])=>o+=`<rect x="${i*cs}" y="${j*cs}" width="${cs}" height="${cs}" data-figure-style="fill:var(--blue);opacity:.22"/>`);
  o+=`<path d="${exactPath()}" fill="none" class="e" data-figure-style="stroke-width:1.2;stroke-dasharray:3 3;opacity:.7"/>`;
  o+=`<path d="${segs.map(([a,b])=>`M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`).join('')}" fill="none" class="e r" data-figure-style="stroke-width:2.6"/>`;
  P.forEach(p=>o+=`<circle cx="${p[0]}" cy="${p[1]}" r="4" data-figure-style="fill:var(--ink)"/>`);
  const sv=$('c22-march');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML=o;
  const neck=f(244,165)>=ISO;$('c22-mlog').textContent=`${cells.length} surface cells processed out of ${NI*NJ}; ${evals} field evaluations instead of ${(NI+1)*(NJ+1)} for the whole lattice. ${all?'Seeds from all four primitives find both components.':'Seeding only from the first primitive misses the blob on the right.'} The true contour has a thin neck between the upper two points${neck?'':' (not here)'}; ${cs>=26?'at this cell size the lattice samples step over it.':'smaller cells capture it.'}`;};
['cs'].forEach(n=>$('c22-'+n).oninput=draw);['mid','all'].forEach(n=>$('c22-'+n).onchange=draw);draw();
}

/* Figure 4: blending and CSG operators */
{
let bo=0;const ISO=0.5;
const fA=(x,y)=>wy(Math.hypot(x+0.42,y),1.0),fB=(x,y)=>wy(segD(x,y,0.3,-0.6,0.62,0.6),0.85),fC=(x,y)=>wy(Math.hypot(x-0.02,y-0.86),0.65);
const ops=[(a,b)=>a+b,(a,b,n)=>(a**n+b**n)**(1/n),(a,b)=>Math.max(a,b),(a,b)=>Math.min(a,b),(a,b)=>Math.min(a,2*ISO-b),(a,b,n,c)=>Math.max(a,b)+c];
const draw=()=>{const n=+$('c22-rn').value/10;$('c22-rnv').textContent=n.toFixed(1);document.querySelectorAll('.chapter-text [data-bo]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bo===bo?'true':'false'));
  const cv=$('c22-blend'),cx=cv.getContext('2d'),Wc=640,Hc=300,sc=Hc/2.2,val=new Float32Array(Wc*Hc);
  for(let j=0;j<Hc;j++)for(let i=0;i<Wc;i++){const x=(i-Wc/2)/sc,y=(Hc/2-j)/sc;val[j*Wc+i]=ops[bo](fA(x,y),fB(x,y),n,bo===5?fC(x,y):0);}
  putImg(cx,0,0,Wc,Hc,(i,j)=>{const v=val[j*Wc+i];const nb=(i>0&&j>0&&i<Wc-1&&j<Hc-1)?[val[j*Wc+i+1],val[(j+1)*Wc+i]]:[v,v];
    if((v>=ISO)!==(nb[0]>=ISO)||(v>=ISO)!==(nb[1]>=ISO))return [255,122,60];
    const band=Math.floor(v*10),bandN=[Math.floor(nb[0]*10),Math.floor(nb[1]*10)];if(v>0.02&&(band!==bandN[0]||band!==bandN[1]))return [120,130,145];
    return v>=ISO?[60,48,40]:[22,25,31];});
  cx.fillStyle='#4aa3ff';cx.beginPath();cx.arc(Wc/2-0.42*sc,Hc/2,4,0,7);cx.fill();cx.strokeStyle='#4aa3ff';cx.lineWidth=3;cx.beginPath();cx.moveTo(Wc/2+0.3*sc,Hc/2+0.6*sc);cx.lineTo(Wc/2+0.62*sc,Hc/2-0.6*sc);cx.stroke();
  if(bo===5){cx.beginPath();cx.arc(Wc/2+0.02*sc,Hc/2-0.86*sc,4,0,7);cx.fill();}
  $('c22-blog').textContent=['Sum: f = f_A + f_B. Smooth everywhere, and the shapes bulge where their fields overlap.',`Ricci blend (f_Aⁿ + f_Bⁿ)^(1/n) with n = ${n.toFixed(1)}: ${n<1.2?'essentially the sum':n>8?'very close to the exact union':'between the sum and the union'}.`,'Union, max(f_A, f_B): exact Boolean result. The field contours kink along the whole curve where f_A = f_B, inside and outside the surface.','Intersection, min(f_A, f_B): only the lens where both fields exceed the iso-value remains, with sharp corners.','Difference, min(f_A, 2·iso − f_B): B is reflected about the iso-value and intersected, carving it out of A.','Union of A and B, then a third point blended in by summation: the new surface picks up the kink in the union’s field and shows a crease where it should be smooth.'][bo];};
document.querySelectorAll('.chapter-text [data-bo]').forEach(b=>b.onclick=()=>{bo=+b.dataset.bo;draw();});$('c22-rn').oninput=draw;draw();
}
}
