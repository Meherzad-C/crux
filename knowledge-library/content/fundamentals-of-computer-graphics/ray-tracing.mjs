import { arrowDefs, glsl, svgTxt } from '../figures.js';

/* Chapter 4 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>(+v).toFixed(d).replace('-','−');
/* Figure 1: the basic step */
{
let o=arrowDefs('c4-b');const E=[60,150];
o+=`<circle class="fk" cx="${E[0]}" cy="${E[1]}" r="7"/>`+svgTxt(E[0],E[1]+26,'eye','el');
o+=`<path class="nd ce" d="M180,60L240,40L240,240L180,260Z"/>`;for(let k=1;k<6;k++){const y1=60+k*33.3,y2=40+k*33.3;o+=`<line class="gr" x1="180" y1="${y1}" x2="240" y2="${y2}"/>`;}
o+=`<path class="fr" d="M180,126.6L240,106.6L240,140L180,160Z" data-figure-style="opacity:.7"/>`+svgTxt(210,282,'image plane','el');
o+=`<path class="e r" data-figure-style="stroke-width:2.4" marker-end="url(#c4-b-r)" d="M${E[0]},${E[1]}L650,128"/>`;
[[330,'T1',.35],[440,'T2',1],[560,'T3',.35]].forEach(([x,n,op],i)=>{o+=`<path d="M${x-30},${70+i*10}L${x+25},${110}L${x-5},${215-i*8}Z" class="${n==='T2'?'fr':'fm'}" data-figure-style="opacity:${n==='T1'?0.5:op};stroke:var(--ink);stroke-width:1"/>`+svgTxt(x,240,n,'nl');});
o+=svgTxt(330,262,'(ray passes beside)','ix')+svgTxt(440,262,'first hit: shaded','ix r')+svgTxt(560,262,'hidden behind T2','ix');
const sv=$('c4-basic');sv.setAttribute('viewBox','0 0 680 292');sv.innerHTML=o;
}

/* Figure 2: projections */
{
let o=arrowDefs('c4-pr');
const box=(x,y,s,k)=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" class="nd ce" data-figure-style="${k||''}"/>`;
const panels=[['orthographic',20],['oblique',245],['perspective',470]];
panels.forEach(([n,x0],i)=>{o+=`<rect class="grp" x="${x0}" y="10" width="200" height="240" rx="10"/>`+svgTxt(x0+100,32,n,'gl');
  const px=x0+40;o+=`<line class="e" data-figure-style="stroke-width:3" x1="${px}" y1="60" x2="${px}" y2="230"/>`+svgTxt(px,246,'image plane','ix');
  const near=[[110,110],[110,170]],far=[[170,110],[170,170]];
  o+=`<path d="M${x0+110},110L${x0+170},110L${x0+170},170L${x0+110},170Z" class="fm" data-figure-style="opacity:.8;stroke:var(--ink)"/>`;
  if(i===0){[110,170].forEach(y=>o+=`<line class="e r" stroke-dasharray="4 3" x1="${x0+170}" y1="${y}" x2="${px}" y2="${y}" marker-end="url(#c4-pr-r)"/>`);}
  if(i===1){[110,170].forEach(y=>o+=`<line class="e r" stroke-dasharray="4 3" x1="${x0+170}" y1="${y}" x2="${px}" y2="${y+40}" marker-end="url(#c4-pr-r)"/>`);}
  if(i===2){const ex=x0+12,ey=140;o+=`<circle class="fk" cx="${ex}" cy="${ey}" r="5"/>`+svgTxt(ex+2,ey+20,'eye','ix','start');
    [[110,110],[170,110],[110,170],[170,170]].forEach(([x,y])=>{const X=x0+x,t=(px-ex)/(X-ex),hy=ey+(y-ey)*t;o+=`<line class="e${x===170?' r':''}" stroke-dasharray="4 3" x1="${X}" y1="${y}" x2="${ex}" y2="${ey}"/>`+`<circle class="${x===170?'fr':'fb'}" cx="${px}" cy="${hy}" r="3.5"/>`;});}
});
const sv=$('c4-proj');sv.setAttribute('viewBox','0 0 690 262');sv.innerHTML=o;
}

/* Figure 3: ray generation */
{
let pj=1;
const draw=()=>{const d=+$('c4-d').value/10,nx=+$('c4-nx').value;$('c4-dv').textContent=d.toFixed(1);$('c4-nxv').textContent=nx;
  document.querySelectorAll('.chapter-text [data-pj]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pj===pj?'true':'false'));
  const S=110,E=[340,280],l=-1.2,r=1.2,X=u=>E[0]+u*S,yPlane=pj?E[1]-d*S:E[1];let o=arrowDefs('c4-g');
  o+=`<circle cx="220" cy="40" r="28" class="fm" data-figure-style="opacity:.7"/><rect x="430" y="20" width="70" height="44" class="fm" data-figure-style="opacity:.7"/>`;
  o+=`<line class="e" data-figure-style="stroke-width:3" x1="${X(l)}" y1="${yPlane}" x2="${X(r)}" y2="${yPlane}"/>`+svgTxt(X(l)-6,yPlane+4,'u = l','ix','end')+svgTxt(X(r)+6,yPlane+4,'u = r','ix','start');
  for(let i=0;i<=nx;i++){const u=l+(r-l)*i/nx;o+=`<line class="e" x1="${X(u)}" y1="${yPlane-6}" x2="${X(u)}" y2="${yPlane+6}"/>`;}
  const us=[];for(let i=0;i<nx;i++){const u=l+(r-l)*(i+0.5)/nx;us.push(u);
    if(pj){const dx=X(u)-E[0],dy=yPlane-E[1],k=(14-E[1])/dy;o+=`<line class="e r" x1="${E[0]}" y1="${E[1]}" x2="${E[0]+dx*k}" y2="14" data-figure-style="opacity:.8"/>`;}
    else o+=`<line class="e r" x1="${X(u)}" y1="${yPlane}" x2="${X(u)}" y2="14" data-figure-style="opacity:.8"/>`;
    o+=`<circle class="fr" cx="${X(u)}" cy="${yPlane}" r="4"/>`;}
  o+=`<circle class="fk" cx="${E[0]}" cy="${E[1]}" r="6"/>`+svgTxt(E[0]+12,E[1]+24,'e (eye / origin)','ix','start');
  o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2" marker-end="url(#c4-g-b)" d="M${E[0]},${E[1]}L${E[0]+60},${E[1]}"/>`+svgTxt(E[0]+64,E[1]-6,'u','nl b','start');
  o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2" marker-end="url(#c4-g-b)" d="M${E[0]},${E[1]}L${E[0]},${E[1]+28}"/>`+svgTxt(E[0]-8,E[1]+26,'w (backwards)','ix b','end');
  if(pj)o+=`<line class="e" stroke-dasharray="3 3" x1="${E[0]-150}" y1="${E[1]}" x2="${E[0]-150}" y2="${yPlane}"/>`+svgTxt(E[0]-156,(E[1]+yPlane)/2,'d','nl','end');
  const sv=$('c4-gen');sv.setAttribute('viewBox','0 0 680 320');sv.innerHTML=o;
  const fov=2*Math.atan(r/d)*180/Math.PI;
  $('c4-glog').textContent=`Pixel centres: u = ${us.map(u=>fx(u)).join(', ')} (from u = l + (r − l)(i + 0.5)/nₓ with l = −1.2, r = 1.2). `+(pj?`Perspective: all rays start at e with direction −d·w + u·u; horizontal field of view = 2·atan(r/d) = ${fov.toFixed(0)}°.`:'Orthographic: every ray has direction −w and starts at e + u·u on the image plane.');};
document.querySelectorAll('.chapter-text [data-pj]').forEach(b=>b.onclick=()=>{pj=+b.dataset.pj;draw();});$('c4-d').oninput=draw;$('c4-nx').oninput=draw;draw();
}

/* Figure 4: ray-sphere */
{
const draw=()=>{const h=+$('c4-ry').value/50*1.4,tl=+$('c4-tilt').value*Math.PI/180;$('c4-ryv').textContent=fx(h);$('c4-tiltv').textContent=$('c4-tilt').value+'°';
  const e=[-2.0,h],d=[Math.cos(tl),Math.sin(tl)],c=[0,0],R=1;
  const ec=[e[0]-c[0],e[1]-c[1]],A=d[0]*d[0]+d[1]*d[1],B=2*(d[0]*ec[0]+d[1]*ec[1]),C=ec[0]*ec[0]+ec[1]*ec[1]-R*R,D=B*B-4*A*C;
  const S=80,O=[190,160],P=p=>[O[0]+p[0]*S,O[1]-p[1]*S];let o=arrowDefs('c4-s');
  o+=`<circle cx="${O[0]}" cy="${O[1]}" r="${S}" class="fb" data-figure-style="opacity:.25;stroke:var(--blue);stroke-width:2"/>`+svgTxt(O[0],O[1]+4,'c','ix');
  const p0=P(e),p1=P([e[0]+d[0]*4.2,e[1]+d[1]*4.2]);o+=`<path class="e" marker-end="url(#c4-s-a)" d="M${p0}L${p1}"/><circle class="fk" cx="${p0[0]}" cy="${p0[1]}" r="5"/>`+svgTxt(p0[0]-6,p0[1]-10,'e','nl','end');
  const ts=D>=0?[(-B-Math.sqrt(D))/(2*A),(-B+Math.sqrt(D))/(2*A)]:[];
  ts.forEach((t,i)=>{const q=P([e[0]+d[0]*t,e[1]+d[1]*t]);o+=`<circle class="fr" cx="${q[0]}" cy="${q[1]}" r="6"/>`+svgTxt(q[0],q[1]+(i?-12:20),'t = '+fx(t),'ix r');});
  const X0=400,W=260,Y0=30,H=230,tr=[0,5],X=t=>X0+(t-tr[0])/(tr[1]-tr[0])*W,fmin=-1.5,fmax=8,Y=f=>Y0+H-(Math.max(fmin,Math.min(fmax,f))-fmin)/(fmax-fmin)*H;
  o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/><line class="e" x1="${X0}" y1="${Y(0)}" x2="${X0+W}" y2="${Y(0)}"/>`+svgTxt(X0+W-4,Y(0)-6,'0','ix','end');
  let pth='';for(let k=0;k<=100;k++){const t=tr[0]+k/100*(tr[1]-tr[0]);pth+=(k?'L':'M')+X(t).toFixed(1)+','+Y(A*t*t+B*t+C).toFixed(1);}
  o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2.4" fill="none" d="${pth}"/>`;ts.forEach(t=>{if(t>=0&&t<=5)o+=`<circle class="fr" cx="${X(t)}" cy="${Y(0)}" r="5"/>`;});
  for(let t=0;t<=5;t++)o+=svgTxt(X(t),Y0+H+16,t,'ix');o+=svgTxt(X0+W/2,Y0+H+32,'t along the ray','ix')+svgTxt(X0+6,Y0+14,'At² + Bt + C','ix b','start');
  const sv=$('c4-sph');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  $('c4-slog').textContent=`A = d·d = ${fx(A)}, B = 2d·(e − c) = ${fx(B)}, C = (e − c)·(e − c) − R² = ${fx(C)}; discriminant B² − 4AC = ${fx(D)}. `+(D<0?'Negative: the ray misses, and no square root is needed.':Math.abs(D)<0.02?'About zero: a grazing hit.':`Two hits: enters at t = ${fx(ts[0])}, leaves at t = ${fx(ts[1])}; the nearest positive t is the one shaded.`);};
$('c4-ry').oninput=draw;$('c4-tilt').oninput=draw;draw();
}

/* Figure 5: live ray tracer */
{
let sh=2,cm=1;const g=k=>+$('c4-'+k).value;
const fig=glsl('c4-rt',`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution, u_mouse;
uniform float u_shade, u_cam, u_p, u_amb, u_bounces, u_light, u_shadows, u_two;

// ray-sphere: quadratic in t; keeps the nearest hit in [t0, t1]
bool sphere(vec3 e, vec3 d, vec3 c, float R, float t0, inout float t1, inout vec3 n) {
  vec3 ec = e - c;
  float A = dot(d, d), B = dot(d, ec), C = dot(ec, ec) - R * R;
  float disc = B * B - A * C;               // a quarter of B^2 - 4AC
  if (disc < 0.0) return false;             // check before the sqrt
  float s = sqrt(disc), t = (-B - s) / A;
  if (t < t0) t = (-B + s) / A;
  if (t < t0 || t > t1) return false;
  t1 = t; n = (e + t * d - c) / R; return true;
}

// ray-triangle: Cramer's rule on [a-b, a-c, d][beta, gamma, t] = a - e
bool triangle(vec3 e, vec3 d, vec3 a, vec3 b, vec3 c, float t0, inout float t1) {
  float A = a.x - b.x, B = a.y - b.y, C = a.z - b.z;
  float D = a.x - c.x, E = a.y - c.y, F = a.z - c.z;
  float G = d.x, H = d.y, I = d.z;
  float J = a.x - e.x, K = a.y - e.y, L = a.z - e.z;
  float eihf = E * I - H * F, gfdi = G * F - D * I, dheg = D * H - E * G;
  float M = A * eihf + B * gfdi + C * dheg;
  if (abs(M) < 1e-9) return false;
  float akjb = A * K - J * B, jcal = J * C - A * L, blkc = B * L - K * C;
  float t = -(F * akjb + E * jcal + D * blkc) / M;
  if (t < t0 || t > t1) return false;       // early exits, as in the book
  float gam = (I * akjb + H * jcal + G * blkc) / M;
  if (gam < 0.0 || gam > 1.0) return false;
  float bet = (J * eihf + K * gfdi + L * dheg) / M;
  if (bet < 0.0 || bet > 1.0 - gam) return false;
  t1 = t; return true;
}

// the scene is a group: keep shrinking t1 to the nearest hit
bool scene(vec3 e, vec3 d, float t0, float t1, out float t, out vec3 n, out vec3 kd, out float km) {
  bool hit = false; t = t1; n = vec3(0.0, 1.0, 0.0); kd = vec3(0.0); km = 0.0;
  vec3 nn;
  if (sphere(e, d, vec3(-1.25, 0.6, 0.2), 0.6, t0, t, nn)) { hit = true; n = nn; kd = vec3(0.95, 0.42, 0.1); km = 0.0; }
  if (sphere(e, d, vec3(0.1, 0.8, -0.7), 0.8, t0, t, nn))  { hit = true; n = nn; kd = vec3(0.25, 0.35, 0.5); km = 0.7; }
  if (sphere(e, d, vec3(1.35, 0.45, 0.65), 0.45, t0, t, nn)) { hit = true; n = nn; kd = vec3(0.2, 0.6, 0.95); km = 0.0; }
  vec3 a = vec3(-4.0, 0.0, -4.0), b = vec3(-4.0, 0.0, 4.0), c = vec3(4.0, 0.0, 4.0), f = vec3(4.0, 0.0, -4.0);
  bool fl = triangle(e, d, a, b, c, t0, t);
  fl = triangle(e, d, a, c, f, t0, t) || fl;
  if (fl) {
    hit = true; n = vec3(0.0, 1.0, 0.0); km = 0.25;
    vec3 p = e + t * d;
    kd = mod(floor(p.x) + floor(p.z), 2.0) < 0.5 ? vec3(0.8) : vec3(0.45);
  }
  return hit;
}

vec3 light(vec3 p, vec3 n, vec3 v, vec3 kd, vec3 L, float I) {
  vec3 l = L - p; float tt; vec3 a; vec3 b; float c;
  if (u_shadows > 0.5 && scene(p, l, 1e-3, 1.0, tt, a, b, c)) return vec3(0.0);  // shadow ray from epsilon
  l = normalize(l);
  vec3 col = kd * I * max(0.0, dot(n, l));                  // Lambert
  if (u_shade > 1.5) {
    vec3 h = normalize(v + l);                              // half vector
    col += vec3(0.6) * I * pow(max(0.0, dot(n, h)), u_p);   // Blinn-Phong
  }
  return col;
}

void main() {
  vec2 res = u_resolution;
  float az = (u_mouse.x / res.x - 0.5) * 3.0 + 0.5;
  float el = 0.3 + (u_mouse.y / res.y - 0.5) * 0.5;
  vec3 target = vec3(0.0, 0.6, 0.0);
  vec3 eye = target + 5.0 * vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
  vec3 w = normalize(eye - target);                         // camera frame
  vec3 u = normalize(cross(vec3(0.0, 1.0, 0.0), w));
  vec3 v = cross(w, u);
  float halfH = u_cam > 0.5 ? 0.62 : 2.0, halfW = halfH * res.x / res.y;
  vec2 uv = (gl_FragCoord.xy / res - 0.5) * 2.0 * vec2(halfW, halfH);
  vec3 e, d;
  if (u_cam > 0.5) { e = eye; d = -1.5 * w + uv.x * u + uv.y * v; }       // perspective
  else             { e = eye + uv.x * u + uv.y * v; d = -w; }             // orthographic

  vec3 L1 = vec3(4.0 * cos(u_light), 5.0, 4.0 * sin(u_light));
  vec3 colour = vec3(0.0), weight = vec3(1.0);
  float t0 = 0.0;
  for (int k = 0; k < 5; k++) {                             // mirror bounces, capped
    float t; vec3 n, kd; float km;
    if (!scene(e, d, t0, 1e9, t, n, kd, km)) {
      colour += weight * mix(vec3(0.62, 0.74, 0.9), vec3(0.25, 0.38, 0.62), clamp(normalize(d).y, 0.0, 1.0));
      break;
    }
    vec3 p = e + t * d;
    if (u_shade < 0.5) { colour += weight * kd; break; }    // which object, no shading
    vec3 vv = -normalize(d);
    vec3 c = kd * u_amb;                                    // ambient, shadowed or not
    c += light(p, n, vv, kd, L1, 1.0);
    if (u_two > 0.5) c += light(p, n, vv, kd, vec3(-3.0, 4.0, 3.5), 0.5);
    colour += weight * c * (1.0 - km * 0.5);
    if (km <= 0.0 || float(k) >= u_bounces) break;
    weight *= km;
    d = d - 2.0 * dot(d, n) * n;                            // r = d - 2(d.n)n
    e = p; t0 = 1e-3;                                       // start at epsilon
  }
  gl_FragColor = vec4(pow(clamp(colour, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_shade:()=>sh,u_cam:()=>cm,u_p:()=>Math.pow(10,1+g('p')/20),u_amb:()=>g('amb')/100,u_bounces:()=>g('bn'),u_light:()=>g('la')*Math.PI/180,u_shadows:()=>$('c4-shd').checked?1:0,u_two:()=>$('c4-two').checked?1:0}});
const upd=()=>{$('c4-pv').textContent=Math.round(Math.pow(10,1+g('p')/20));$('c4-ambv').textContent=(g('amb')/100).toFixed(2);$('c4-bnv').textContent=g('bn');$('c4-lav').textContent=g('la')+'°';
  document.querySelectorAll('.chapter-text [data-sh]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sh===sh?'true':'false'));
  document.querySelectorAll('.chapter-text [data-cm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cm===cm?'true':'false'));
  $('c4-rlog').textContent=['Hit only: each pixel shows the colour of the first object its ray hits, with no lighting.','Lambert: L = kₐIₐ + k_d·I·max(0, n·l). Matte, no highlights.','Blinn–Phong: Lambert plus k_s·I·max(0, n·h)^p with p = '+Math.round(Math.pow(10,1+g('p')/20))+'.'][sh]+` ${cm?'Perspective':'Orthographic'} camera; ${$('c4-shd').checked?'shadow rays on':'no shadows'}; up to ${g('bn')} mirror bounce${g('bn')===1?'':'s'}.`;
  if(fig)fig.redraw();};
['p','amb','bn','la'].forEach(k=>$('c4-'+k).oninput=upd);['shd','two'].forEach(k=>$('c4-'+k).onchange=upd);
document.querySelectorAll('.chapter-text [data-sh]').forEach(b=>b.onclick=()=>{sh=+b.dataset.sh;upd();});document.querySelectorAll('.chapter-text [data-cm]').forEach(b=>b.onclick=()=>{cm=+b.dataset.cm;upd();});upd();
}

/* Figure 6: shadow and mirror rays */
{
let o=arrowDefs('c4-sc');
o+=`<rect class="grp" x="10" y="10" width="320" height="250" rx="10"/>`+svgTxt(24,32,'shadow rays','gl','start');
o+=`<line class="e" data-figure-style="stroke-width:3" x1="30" y1="220" x2="310" y2="220"/><circle cx="270" cy="60" r="14" data-figure-style="fill:#ffd54f;stroke:var(--ink)"/>`+svgTxt(270,90,'light','ix');
o+=`<rect x="150" y="120" width="50" height="40" class="fm" data-figure-style="stroke:var(--ink)"/>`;
o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2" marker-end="url(#c4-sc-b)" d="M70,216L258,66"/><circle class="fk" cx="70" cy="220" r="5"/>`+svgTxt(66,240,'p: lit','ix','end');
o+=`<path class="e r" data-figure-style="stroke-width:2" d="M150,216L170,160"/><path class="e r" stroke-dasharray="4 3" d="M170,160L262,72"/><circle class="fk" cx="148" cy="220" r="5"/>`+svgTxt(150,240,'q: blocked, in shadow','ix r');
o+=svgTxt(30,254,'start each shadow ray at s = ε, not 0','ix','start');
o+=`<rect class="grp" x="350" y="10" width="320" height="250" rx="10"/>`+svgTxt(364,32,'mirror reflection','gl','start');
const P=[510,210];o+=`<line class="e" data-figure-style="stroke-width:3" x1="370" y1="210" x2="650" y2="210"/>`;
o+=`<path class="e" marker-end="url(#c4-sc-a)" d="M400,80L${P[0]-6},${P[1]-6}"/>`+svgTxt(420,78,'d (incoming)','nl','start');
o+=`<path class="e r" data-figure-style="stroke-width:2.4" marker-end="url(#c4-sc-r)" d="M${P[0]},${P[1]}L620,80"/>`+svgTxt(612,72,'r = d − 2(d·n)n','nl r','end');
o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2" marker-end="url(#c4-sc-b)" d="M${P[0]},${P[1]}L${P[0]},120"/>`+svgTxt(P[0]+8,128,'n','nl b','start');
o+=svgTxt(510,240,'recurse: c += k_m · raycolor(p + s r, ε, ∞)','ix').replace('k_m','kₘ')+svgTxt(510,254,'cap the depth so mirror pairs terminate','ix');
const sv=$('c4-secondary');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
}
}
