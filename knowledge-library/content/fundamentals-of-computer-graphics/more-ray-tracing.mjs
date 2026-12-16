import { arrowDefs, glsl, svgTxt } from '../figures.js';

/* Chapter 13 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
/* Figure 1: Snell and Schlick */
{
let sd=0;
const draw=()=>{const th=+$('c13-th').value*Math.PI/180,ni=+$('c13-n').value/100;$('c13-thv').textContent=$('c13-th').value+'°';$('c13-nv').textContent=ni.toFixed(2);
  document.querySelectorAll('.chapter-text [data-sd]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sd===sd?'true':'false'));
  const n1=sd?ni:1,n2=sd?1:ni,sphi=n1/n2*Math.sin(th),tir=sphi>1,phi=tir?0:Math.asin(sphi),R0=((ni-1)/(ni+1))**2;
  const cosAir=sd?(tir?0:Math.cos(phi)):Math.cos(th),R=tir?1:R0+(1-R0)*Math.pow(1-cosAir,5);
  const O=[200,150],L=120;let o=arrowDefs('c13-sn');
  o+=`<rect x="20" y="${O[1]}" width="360" height="130" data-figure-style="fill:var(--blue-soft);opacity:${sd?0.15:0.8}"/><rect x="20" y="20" width="360" height="130" data-figure-style="fill:var(--blue-soft);opacity:${sd?0.8:0.15}"/>`;
  o+=svgTxt(30,40,sd?`glass n = ${ni.toFixed(2)}`:'air n = 1.00','ix','start')+svgTxt(30,272,sd?'air n = 1.00':`glass nₜ = ${ni.toFixed(2)}`,'ix','start');
  o+=`<line class="e" x1="20" y1="${O[1]}" x2="380" y2="${O[1]}" data-figure-style="stroke-width:2"/><line class="gr" stroke-dasharray="4 4" x1="${O[0]}" y1="30" x2="${O[0]}" y2="270"/>`;
  const p=a=>[O[0]+L*Math.sin(a),O[1]-L*Math.cos(a)];const din=[O[0]-L*Math.sin(th),O[1]-L*Math.cos(th)];
  o+=`<path class="e" data-figure-style="stroke-width:2.6" marker-end="url(#c13-sn-a)" d="M${din}L${O[0]-4*Math.sin(th)},${O[1]-4*Math.cos(th)}"/>`+svgTxt(din[0]-6,din[1],'d','nl','end');
  const rr=p(th);o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:${1+7*R}" marker-end="url(#c13-sn-b)" d="M${O}L${rr}"/>`+svgTxt(rr[0]+8,rr[1],`r (R = ${R.toFixed(2)})`,'nl b','start');
  if(!tir){const tt=[O[0]+L*Math.sin(phi),O[1]+L*Math.cos(phi)];o+=`<path class="e r" data-figure-style="stroke-width:${1+7*(1-R)}" marker-end="url(#c13-sn-r)" d="M${O}L${tt}"/>`+svgTxt(tt[0]+8,tt[1],`t (φ = ${(phi*180/Math.PI).toFixed(1)}°)`,'nl r','start');}
  else o+=svgTxt(O[0]+60,O[1]+60,'no transmitted ray','nl r','start');
  const X0=420,W=240,Y0=40,H=200,X=d=>X0+d/90*W,Y=v=>Y0+H-v*H;o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/>`;
  let pth='';for(let k=0;k<=90;k++){const a=k*Math.PI/180,s=n1/n2*Math.sin(a);let r;if(s>1)r=1;else{const c=sd?Math.cos(Math.asin(s)):Math.cos(a);r=R0+(1-R0)*Math.pow(1-c,5);}pth+=(k?'L':'M')+X(k).toFixed(1)+','+Y(r).toFixed(1);}
  o+=`<path d="${pth}" fill="none" data-figure-style="stroke:var(--blue);stroke-width:2.2"/><circle class="fr" cx="${X(th*180/Math.PI)}" cy="${Y(R)}" r="5"/>`+svgTxt(X0+W/2,Y0+H+18,'θ: 0° → 90°','ix')+svgTxt(X0+4,Y0+14,'Schlick R(θ)','ix b','start');
  if(sd){const crit=Math.asin(1/ni)*180/Math.PI;o+=`<line class="e r" stroke-dasharray="3 3" x1="${X(crit)}" y1="${Y0}" x2="${X(crit)}" y2="${Y0+H}"/>`+svgTxt(X(crit)-4,Y0+H-8,`critical ${crit.toFixed(1)}°`,'ix r','end');}
  const sv=$('c13-snell');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  $('c13-slog').textContent=tir?`Total internal reflection: (n/nₜ) sin θ = ${sphi.toFixed(3)} > 1, so the square root is negative and all light reflects.`:`sin φ = (${n1.toFixed(2)}/${n2.toFixed(2)}) sin ${(th*180/Math.PI).toFixed(0)}° = ${sphi.toFixed(3)}, φ = ${(phi*180/Math.PI).toFixed(1)}°. R₀ = ${R0.toFixed(3)}; Schlick gives R = ${R.toFixed(3)} reflected, ${(1-R).toFixed(3)} transmitted.`;};
$('c13-th').oninput=draw;$('c13-n').oninput=draw;document.querySelectorAll('.chapter-text [data-sd]').forEach(b=>b.onclick=()=>{sd=+b.dataset.sd;draw();});draw();
}

/* Figure 2: instancing */
{
const c=Math.SQRT1_2,M=[[2*c,-c,1],[2*c,c,0],[0,0,1]];   // T(1,0) R(45) S(2,1)
const det=M[0][0]*M[1][1]-M[0][1]*M[1][0],Mi=[[M[1][1]/det,-M[0][1]/det],[-M[1][0]/det,M[0][0]/det]];
const toBase=p=>{const q=[p[0]-M[0][2],p[1]-M[1][2]];return [Mi[0][0]*q[0]+Mi[0][1]*q[1],Mi[1][0]*q[0]+Mi[1][1]*q[1]];},dirBase=v=>[Mi[0][0]*v[0]+Mi[0][1]*v[1],Mi[1][0]*v[0]+Mi[1][1]*v[1]];
const a=[-2.6,-1.6],b=[1.5,0.6],A=toBase(a),B=dirBase(b);
const qa=B[0]*B[0]+B[1]*B[1],qb=2*(A[0]*B[0]+A[1]*B[1]),qc=A[0]*A[0]+A[1]*A[1]-1,t=(-qb-Math.sqrt(qb*qb-4*qa*qc))/(2*qa);
const pw=[a[0]+t*b[0],a[1]+t*b[1]],pb=[A[0]+t*B[0],A[1]+t*B[1]],nW=(()=>{const n=[Mi[0][0]*pb[0]+Mi[1][0]*pb[1],Mi[0][1]*pb[0]+Mi[1][1]*pb[1]],l=Math.hypot(...n);return n.map(x=>x/l);})();
let o=arrowDefs('c13-in');
const panel=(O,S,title,shape,e0,d0,ph,nrm)=>{const P=p=>[O[0]+p[0]*S,O[1]-p[1]*S];o+=svgTxt(O[0],22,title,'gl');
  o+=`<line class="gr" x1="${O[0]-150}" y1="${O[1]}" x2="${O[0]+150}" y2="${O[1]}"/><line class="gr" x1="${O[0]}" y1="${O[1]-110}" x2="${O[0]}" y2="${O[1]+110}"/>`;
  let d='';for(let k=0;k<=72;k++){const th=k/72*2*Math.PI,p=shape([Math.cos(th),Math.sin(th)]);d+=(k?'L':'M')+P(p).join(',');}o+=`<path d="${d}Z" class="fb" data-figure-style="opacity:.3;stroke:var(--blue);stroke-width:2"/>`;
  o+=`<path class="e r" data-figure-style="stroke-width:2" marker-end="url(#c13-in-r)" d="M${P(e0)}L${P([e0[0]+d0[0]*t*1.3,e0[1]+d0[1]*t*1.3])}"/><circle class="fk" cx="${P(e0)[0]}" cy="${P(e0)[1]}" r="4"/>`;
  o+=`<circle class="fr" cx="${P(ph)[0]}" cy="${P(ph)[1]}" r="5"/><path class="e" data-figure-style="stroke-width:2" marker-end="url(#c13-in-a)" d="M${P(ph)}L${P([ph[0]+nrm[0]*0.7,ph[1]+nrm[1]*0.7])}"/>`;};
const ap=p=>[M[0][0]*p[0]+M[0][1]*p[1]+M[0][2],M[1][0]*p[0]+M[1][1]*p[1]+M[1][2]];
panel([170,140],38,'world: ray a + tb, ellipse = M(circle)',ap,a,b,pw,nW);panel([510,140],48,'base: ray M⁻¹a + tM⁻¹b, unit circle',p=>p,A,B,pb,pb);
o+=svgTxt(340,270,`same t = ${t.toFixed(3)} in both spaces; world normal = (M⁻¹)ᵀ × base normal`,'ix');
const sv=$('c13-inst');sv.setAttribute('viewBox','0 0 680 282');sv.innerHTML=o;
}

/* Figure 3: CSG */
{
let co=2;const C={x:-0.4,y:0,r:1.1},Sq={x:0.6,y:0,h:0.9};
const inC=(x,y)=>(x-C.x)**2+(y-C.y)**2<=C.r*C.r,inS=(x,y)=>Math.abs(x-Sq.x)<=Sq.h&&Math.abs(y-Sq.y)<=Sq.h;
const op=(a,b)=>co===0?a||b:co===1?a&&b:co===2?a&&!b:b&&!a;
const cnv=document.createElement('canvas');cnv.width=150;cnv.height=100;const cx=cnv.getContext('2d');
const draw=()=>{const h=+$('c13-cy').value/10*0.9;$('c13-cyv').textContent=fx(h,1);
  document.querySelectorAll('.chapter-text [data-co]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.co===co?'true':'false'));
  const S=60,O=[200,130],P=p=>[O[0]+p[0]*S,O[1]-p[1]*S];
  const im=cx.createImageData(150,100);for(let j=0;j<100;j++)for(let i=0;i<150;i++){const x=(i*4+2-20-O[0])/S,y=(O[1]-(j*4+2-10+10))/S,k=(j*150+i)*4,inside=op(inC(x,y),inS(x,y));im.data[k]=inside?217:0;im.data[k+1]=inside?72:0;im.data[k+2]=inside?15:0;im.data[k+3]=inside?150:0;}
  cx.putImageData(im,0,0);let o=`<image href="${cnv.toDataURL()}" x="-20" y="0" width="600" height="400" preserveAspectRatio="none"/>`;
  o+=`<circle cx="${P([C.x,C.y])[0]}" cy="${P([C.x,C.y])[1]}" r="${C.r*S}" fill="none" class="e" stroke-dasharray="4 3"/><rect x="${P([Sq.x-Sq.h,Sq.y+Sq.h])[0]}" y="${P([Sq.x-Sq.h,Sq.y+Sq.h])[1]}" width="${2*Sq.h*S}" height="${2*Sq.h*S}" fill="none" class="e" stroke-dasharray="4 3"/>`;
  o+=svgTxt(P([C.x-0.9,1.1])[0],P([0,1.1])[1],'C','nl','end')+svgTxt(P([Sq.x+1,1])[0],P([0,1])[1],'S','nl','start');
  const x0=-3.2;o+=`<line class="e r" data-figure-style="stroke-width:2" x1="${P([x0,h])[0]}" y1="${P([x0,h])[1]}" x2="${P([3,h])[0]}" y2="${P([3,h])[1]}"/>`;
  const ci=Math.abs(h-C.y)<C.r?[[C.x-Math.sqrt(C.r*C.r-(h-C.y)**2)-x0,C.x+Math.sqrt(C.r*C.r-(h-C.y)**2)-x0]]:[],si=Math.abs(h-Sq.y)<=Sq.h?[[Sq.x-Sq.h-x0,Sq.x+Sq.h-x0]]:[];
  // interval set operation by sampling breakpoints
  const pts=[...new Set([...ci.flat(),...si.flat()])].sort((p,q)=>p-q),res=[];
  for(let k=0;k+1<pts.length;k++){const m=(pts[k]+pts[k+1])/2,a=ci.some(([u,v])=>m>u&&m<v),b=si.some(([u,v])=>m>u&&m<v);if(op(a,b)){if(res.length&&Math.abs(res[res.length-1][1]-pts[k])<1e-9)res[res.length-1][1]=pts[k+1];else res.push([pts[k],pts[k+1]]);}}
  const X0=440,W=230,T=t=>X0+t/6.4*W;const bar=(iv,y,lab,col)=>{let s=svgTxt(X0-6,y+4,lab,'ix','end');iv.forEach(([u,v])=>s+=`<line x1="${T(u)}" y1="${y}" x2="${T(v)}" y2="${y}" data-figure-style="stroke:${col};stroke-width:8"/>`);return s;};
  o+=`<line class="e" x1="${X0}" y1="250" x2="${X0+W}" y2="250"/>`+svgTxt(X0+W/2,268,'t along the ray','ix');
  o+=bar(ci,110,'C','var(--blue)')+bar(si,150,'S','var(--muted)')+bar(res,200,['C ∪ S','C ∩ S','C − S','S − C'][co],'var(--red)');
  if(res.length){o+=`<circle class="fk" cx="${T(res[0][0])}" cy="200" r="6"/>`;const hp=P([x0+res[0][0],h]);o+=`<circle class="fk" cx="${hp[0]}" cy="${hp[1]}" r="6"/>`;}
  const sv=$('c13-csg');sv.setAttribute('viewBox','0 0 690 280');sv.innerHTML=o;
  $('c13-clog').textContent=`C: ${ci.map(([u,v])=>`[${u.toFixed(2)}, ${v.toFixed(2)}]`).join(' ')||'none'}; S: ${si.map(([u,v])=>`[${u.toFixed(2)}, ${v.toFixed(2)}]`).join(' ')||'none'}; result: ${res.map(([u,v])=>`[${u.toFixed(2)}, ${v.toFixed(2)}]`).join(' ')||'empty'}. `+(res.length?`First hit at t = ${res[0][0].toFixed(2)}.`:'The ray misses the combined solid.');};
document.querySelectorAll('.chapter-text [data-co]').forEach(b=>b.onclick=()=>{co=+b.dataset.co;draw();});$('c13-cy').oninput=draw;draw();
}

/* Figure 4: sampling patterns */
{
let sp=2,seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const exact=0.3+0.275,below=(x,y)=>y<0.3+0.55*x;
const gen=(n,mode)=>{const p=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(mode===0)p.push([(i+0.5)/n,(j+0.5)/n]);else if(mode===1)p.push([rnd(),rnd()]);else p.push([(i+rnd())/n,(j+rnd())/n]);}return p;};
const draw=()=>{const n=+$('c13-sn').value;$('c13-snv').textContent=`${n} → ${n*n}`;
  document.querySelectorAll('.chapter-text [data-sp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sp===sp?'true':'false'));
  const s0=seed,pts=gen(n,sp),est=pts.filter(p=>below(...p)).length/pts.length;
  let rms=0;const save=seed;for(let k=0;k<300;k++){const q=gen(n,sp),e=q.filter(p=>below(...p)).length/q.length-exact;rms+=e*e;}rms=Math.sqrt(rms/300);seed=save;
  const S=240,O=[40,20],P=p=>[O[0]+p[0]*S,O[1]+(1-p[1])*S];let o=`<rect x="${O[0]}" y="${O[1]}" width="${S}" height="${S}" class="nd ce" data-figure-style="stroke-width:2"/>`;
  o+=`<path d="M${P([0,0])}L${P([1,0])}L${P([1,0.85])}L${P([0,0.3])}Z" data-figure-style="fill:var(--blue);opacity:.15"/><line class="e" x1="${P([0,0.3])[0]}" y1="${P([0,0.3])[1]}" x2="${P([1,0.85])[0]}" y2="${P([1,0.85])[1]}" data-figure-style="stroke-width:2"/>`;
  if(sp===2)for(let i=1;i<n;i++)o+=`<line class="gr" x1="${P([i/n,0])[0]}" y1="${O[1]}" x2="${P([i/n,0])[0]}" y2="${O[1]+S}"/><line class="gr" x1="${O[0]}" y1="${P([0,i/n])[1]}" x2="${O[0]+S}" y2="${P([0,i/n])[1]}"/>`;
  pts.forEach(p=>o+=`<circle cx="${P(p)[0]}" cy="${P(p)[1]}" r="4.5" data-figure-style="fill:${below(...p)?'var(--red)':'var(--ink)'}"/>`);
  o+=svgTxt(330,60,'exact coverage below the edge','ix','start')+svgTxt(330,80,exact.toFixed(3),'nl','start')+svgTxt(330,120,'this set of samples estimates','ix','start')+svgTxt(330,140,est.toFixed(3),'nl r','start');
  o+=svgTxt(330,180,'typical error (RMS over 300 sets)','ix','start')+svgTxt(330,200,sp===0?`${Math.abs(est-exact).toFixed(3)} (always the same)`:rms.toFixed(3),'nl','start');
  const sv=$('c13-samp');sv.setAttribute('viewBox','0 0 640 280');sv.innerHTML=o;
  $('c13-plog').textContent=`${['Regular','Random','Jittered'][sp]} sampling with ${n*n} samples: estimate ${est.toFixed(3)} vs exact ${exact.toFixed(3)}.`;};
document.querySelectorAll('.chapter-text [data-sp]').forEach(b=>b.onclick=()=>{sp=+b.dataset.sp;draw();});$('c13-sn').oninput=draw;$('c13-reroll').onclick=()=>{seed=(seed*48271)%2147483647||7;draw();};draw();
}

/* Figure 5: distribution ray tracer */
{
const g=k=>+$('c13-'+k).value,SPP=[1,4,16,36,64];
const fig=glsl('c13-drt',`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_n, u_light, u_ap, u_gloss, u_ior, u_mb;

float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float sph(vec3 e, vec3 d, vec3 c, float r) {          // nearest t > 1e-3, or -1
  vec3 oc = e - c; float b = dot(oc, d), q = dot(oc, oc) - r * r, h = b * b - q;
  if (h < 0.0) return -1.0;
  h = sqrt(h); float t = -b - h; if (t < 1e-3) t = -b + h; return t < 1e-3 ? -1.0 : t;
}
const vec3 CG = vec3(-1.3, 0.7, 0.2), CD = vec3(0.2, 0.6, -0.9);
// scene: 0 floor, 1 glass, 2 diffuse, 3 moving sphere; time T moves sphere 3
float scene(vec3 e, vec3 d, float T, out float id, out vec3 n) {
  float best = 1e9; id = -1.0;
  float t = sph(e, d, CG, 0.7); if (t > 0.0 && t < best) { best = t; id = 1.0; n = (e + t * d - CG) / 0.7; }
  t = sph(e, d, CD, 0.6); if (t > 0.0 && t < best) { best = t; id = 2.0; n = (e + t * d - CD) / 0.6; }
  vec3 cm = vec3(1.4 + u_mb * (T - 0.5), 0.5, 0.9);
  t = sph(e, d, cm, 0.5); if (t > 0.0 && t < best) { best = t; id = 3.0; n = (e + t * d - cm) / 0.5; }
  if (d.y < 0.0) { t = -e.y / d.y; if (t > 1e-3 && t < best) { best = t; id = 0.0; n = vec3(0.0, 1.0, 0.0); } }
  return best;
}
// direct light from a random point on the square area light (shadow ray to it)
vec3 direct(vec3 p, vec3 n, vec3 kd, vec2 xi, float T) {
  vec3 lc = vec3(-1.0, 4.0, 1.8);
  vec3 lp = lc + vec3((xi.x - 0.5) * u_light, 0.0, (xi.y - 0.5) * u_light);
  vec3 l = lp - p; float dist = length(l); l /= dist;
  float id; vec3 nn;
  float t = scene(p + n * 1e-3, l, T, id, nn);
  if (t < dist && id != 1.0) return vec3(0.0);                 // blocked (glass casts no shadow here)
  return kd * max(0.0, dot(n, l)) * 1.15;
}
vec3 sky(vec3 d) { return mix(vec3(0.85, 0.88, 0.92), vec3(0.45, 0.6, 0.85), clamp(d.y, 0.0, 1.0)); }

void main() {
  vec2 res = u_resolution;
  vec3 eye = vec3(0.0, 1.5, 5.0), tgt = vec3(0.0, 0.5, 0.0);
  vec3 w = normalize(eye - tgt), u = normalize(cross(vec3(0.0, 1.0, 0.0), w)), v = cross(w, u);
  float focus = length(CD - eye);
  vec3 total = vec3(0.0);
  float N = u_n * u_n;
  for (int s = 0; s < 64; s++) {
    if (float(s) >= N) break;
    float sx = mod(float(s), u_n), sy = floor(float(s) / u_n);
    vec3 seed = vec3(gl_FragCoord.xy, float(s));
    vec2 jit = (vec2(sx, sy) + vec2(hash(seed), hash(seed + 1.7))) / u_n;       // jittered pixel position
    vec2 q = (gl_FragCoord.xy + jit - 0.5 * res) / res.y;
    vec3 d0 = normalize(-1.6 * w + q.x * u + q.y * v);
    vec3 fp = eye + d0 * (focus / dot(d0, -w));                                  // point on the focus plane
    vec2 lens = (vec2(hash(seed + 3.1), hash(seed + 4.3)) - 0.5) * u_ap;         // random point on a square lens
    vec3 e = eye + lens.x * u + lens.y * v, d = normalize(fp - e);
    float T = hash(seed + 5.9);                                                  // random shutter time
    vec3 weight = vec3(1.0), col = vec3(0.0);
    for (int b = 0; b < 4; b++) {
      float id; vec3 n;
      float t = scene(e, d, T, id, n);
      vec2 xl = vec2(hash(seed + 7.1 + float(b)), hash(seed + 8.3 + float(b)));  // light sample
      if (id < 0.0) { col += weight * sky(d); break; }
      vec3 p = e + t * d;
      if (id == 2.0) { col += weight * (direct(p, n, vec3(0.95, 0.45, 0.12), xl, T) + vec3(0.08, 0.04, 0.02)); break; }
      if (id == 3.0) { col += weight * (direct(p, n, vec3(0.2, 0.45, 0.9), xl, T) + vec3(0.02, 0.04, 0.08)); break; }
      if (id == 0.0) {                                                           // glossy checker floor
        vec3 kd = mod(floor(p.x) + floor(p.z), 2.0) < 0.5 ? vec3(0.75) : vec3(0.35);
        col += weight * (direct(p, n, kd, xl, T) * 0.7 + kd * 0.05);
        vec3 r = reflect(d, n);
        vec3 a = normalize(cross(abs(r.x) > 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0), r)), bb = cross(r, a);
        vec2 g2 = vec2(hash(seed + 9.7 + float(b)), hash(seed + 10.9 + float(b))) - 0.5;
        vec3 r2 = normalize(r + u_gloss * (g2.x * a + g2.y * bb));               // perturbed reflection
        if (dot(r2, n) <= 0.0) break;                                            // below the surface: black
        weight *= 0.3; e = p + n * 1e-3; d = r2; continue;
      }
      // glass: Snell, Schlick, total internal reflection, Beer's law
      bool entering = dot(d, n) < 0.0;
      vec3 nn = entering ? n : -n;
      float eta = entering ? 1.0 / u_ior : u_ior;
      if (!entering) weight *= exp(-vec3(0.55, 0.1, 0.45) * t);                  // tint by distance inside
      float c = -dot(d, nn);
      float k = 1.0 - eta * eta * (1.0 - c * c);
      float R0 = (u_ior - 1.0) / (u_ior + 1.0); R0 *= R0;
      float cosAir = entering ? c : sqrt(max(k, 0.0));
      float R = k < 0.0 ? 1.0 : R0 + (1.0 - R0) * pow(1.0 - cosAir, 5.0);
      if (hash(seed + 12.3 + float(b)) < R) { d = reflect(d, nn); e = p + nn * 1e-3; }
      else { d = normalize(eta * d + (eta * c - sqrt(k)) * nn); e = p - nn * 1e-3; }
    }
    total += col;
  }
  gl_FragColor = vec4(pow(clamp(total / N, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_n:()=>Math.sqrt(SPP[g('spp')]),u_light:()=>g('ls')/10,u_ap:()=>g('ap')/100,u_gloss:()=>g('gl')/100,u_ior:()=>g('ior')/100,u_mb:()=>g('mb')/10}});
const upd=()=>{$('c13-sppv').textContent=SPP[g('spp')];$('c13-lsv').textContent=(g('ls')/10).toFixed(1);$('c13-apv').textContent=(g('ap')/100).toFixed(2);$('c13-glv').textContent=(g('gl')/100).toFixed(2);$('c13-iorv').textContent=(g('ior')/100).toFixed(2);$('c13-mbv').textContent=(g('mb')/10).toFixed(1);
  $('c13-dlog').textContent=`${SPP[g('spp')]} jittered sample${SPP[g('spp')]>1?'s':''} per pixel, each with its own light point, lens point, gloss direction and shutter time. Light size ${(g('ls')/10).toFixed(1)} (0 gives hard shadows), aperture ${(g('ap')/100).toFixed(2)} (0 is a pinhole), glass n = ${(g('ior')/100).toFixed(2)}.`;if(fig)fig.redraw();};
['spp','ls','ap','gl','ior','mb'].forEach(k=>$('c13-'+k).oninput=upd);upd();
}
}
