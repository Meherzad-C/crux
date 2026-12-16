import { arrowDefs, glsl, svgTxt } from '../figures.js';

/* Chapter 11 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
/* Figure 1: three spaces */
{
let o=arrowDefs('c11-s');
const box=(x,y,w,h,lab)=>`<rect class="nd ce" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`+svgTxt(x+w/2,y+h+18,lab,'el');
o+=box(20,40,170,130,'image space')+box(255,30,170,150,'surface S in world space')+box(490,40,170,130,'texture space T');
for(let i=0;i<=6;i++){o+=`<line class="gr" x1="${20+i*170/6}" y1="40" x2="${20+i*170/6}" y2="170" data-figure-style="opacity:.4"/><line class="gr" x1="490" y1="${40+i*130/6}" x2="660" y2="${40+i*130/6}" data-figure-style="opacity:.4"/>`;}
o+=`<path d="M285,150 Q340,60 400,120 Q370,165 285,150Z" class="fm" data-figure-style="opacity:.75;stroke:var(--ink)"/>`;
o+=`<rect x="${20+3*170/6}" y="${40+2*130/6}" width="${170/6}" height="${130/6}" class="fr" data-figure-style="opacity:.9"/>`;
o+=`<path d="M533,92 L585,80 L612,118 L548,132Z" class="fr" data-figure-style="opacity:.7"/>`;
o+=`<path d="M338,112 L356,108 L362,120 L344,124Z" class="fr"/>`;
o+=`<path class="e" marker-end="url(#c11-s-a)" d="M300,70 Q230,40 160,70"/>`+svgTxt(230,20,'π (viewing projection)','nl');
o+=`<path class="e" marker-end="url(#c11-s-a)" d="M400,70 Q460,40 520,70"/>`+svgTxt(460,20,'φ (texture coordinates)','nl');
o+=`<path class="e r" data-figure-style="stroke-width:2.2" marker-end="url(#c11-s-r)" d="M120,210 Q340,260 560,210"/>`+svgTxt(340,246,'ψ = φ ∘ π⁻¹: a pixel → its footprint','nl r');
const sv=$('c11-spaces');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
}

/* Figure 2: texture coordinate functions */
{
let tm=1,ts=0;const tl=$('c11-tile');
const fig=glsl('c11-map',HP+`uniform vec2 u_resolution, u_mouse;
uniform float u_map, u_shape, u_tile;
#define PI 3.14159265

float sdf(vec3 p) {
  if (u_shape < 0.5) return length(p) - 1.0;                        // sphere
  if (u_shape < 1.5) {                                              // vase: surface of revolution
    float r = 0.55 + 0.22 * sin(2.4 * p.y + 0.7);
    float side = (length(p.xz) - r) * 0.7;
    return max(side, abs(p.y) - 1.0);
  }
  vec3 q = abs(p) - vec3(0.72);                                     // rounded box
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.16;
}
vec3 normalAt(vec3 p) {
  vec2 h = vec2(1e-3, 0.0);
  return normalize(vec3(sdf(p + h.xyy) - sdf(p - h.xyy), sdf(p + h.yxy) - sdf(p - h.yxy), sdf(p + h.yyx) - sdf(p - h.yyx)));
}
// the four texture coordinate functions; y is the polar axis here
vec2 phi(vec3 p, out float face) {
  face = 0.0;
  if (u_map < 0.5) return 0.5 * (p.xy + 1.0);                                       // planar, along z
  float u = (PI + atan(p.z, p.x)) / (2.0 * PI);
  if (u_map < 1.5) return vec2(u, (PI - acos(clamp(p.y / length(p), -1.0, 1.0))) / PI); // spherical
  if (u_map < 2.5) return vec2(u, 0.5 * (1.0 + p.y));                              // cylindrical
  vec3 a = abs(p);                                                                  // cubemap
  if (a.x >= a.y && a.x >= a.z) { face = p.x > 0.0 ? 1.0 : 2.0; return 0.5 * (1.0 + vec2(-sign(p.x) * p.z, -p.y) / a.x); }
  if (a.y >= a.z)               { face = p.y > 0.0 ? 3.0 : 4.0; return 0.5 * (1.0 + vec2(p.x, sign(p.y) * p.z) / a.y); }
  face = p.z > 0.0 ? 5.0 : 6.0; return 0.5 * (1.0 + vec2(sign(p.z) * p.x, -p.y) / a.z);
}
vec3 testGrid(vec2 uv, float face) {
  vec2 t = uv * u_tile;
  vec2 c = floor(t * 8.0);
  vec2 f = fract(t * 8.0);
  vec3 base = vec3(0.25 + 0.7 * fract(t.x), 0.3 + 0.6 * fract(t.y), 0.85 - 0.5 * fract(t.x));
  if (face > 0.5) base = mix(base, vec3(0.9, 0.5 + 0.08 * face, 0.3), 0.35);
  base *= mod(c.x + c.y, 2.0) < 0.5 ? 1.0 : 0.82;
  float line = step(0.94, max(f.x, f.y));
  return mix(base, vec3(0.1), line * 0.8);
}
void main() {
  vec2 q = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  float az = (u_mouse.x / u_resolution.x - 0.5) * 4.0, el = (u_mouse.y / u_resolution.y - 0.5) * 1.5 + 0.25;
  vec3 e = 4.0 * vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el));
  vec3 w = normalize(e), u = normalize(cross(vec3(0.0, 1.0, 0.0), w)), v = cross(w, u);
  vec3 d = normalize(-1.5 * w + q.x * u + q.y * v);
  float t = 0.0; bool hit = false;
  for (int i = 0; i < 120; i++) { float s = sdf(e + t * d); if (s < 1e-4) { hit = true; break; } t += s; if (t > 12.0) break; }
  vec3 col = vec3(0.93, 0.94, 0.96);
  if (hit) {
    vec3 p = e + t * d, n = normalAt(p);
    float face; vec2 uv = phi(p, face);
    vec3 l = normalize(vec3(0.5, 0.8, 0.6));
    col = testGrid(uv, face) * (0.35 + 0.65 * max(0.0, dot(n, l)));
  }
  gl_FragColor = vec4(col, 1.0);
}`,{uniforms:{u_map:()=>tm,u_shape:()=>ts,u_tile:()=>+tl.value}});
const upd=()=>{$('c11-tilev').textContent=tl.value+'×';document.querySelectorAll('.chapter-text [data-tm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tm===tm?'true':'false'));document.querySelectorAll('.chapter-text [data-ts]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ts===ts?'true':'false'));if(fig)fig.redraw();};
document.querySelectorAll('.chapter-text [data-tm]').forEach(b=>b.onclick=()=>{tm=+b.dataset.tm;upd();});document.querySelectorAll('.chapter-text [data-ts]').forEach(b=>b.onclick=()=>{ts=+b.dataset.ts;upd();});tl.oninput=upd;upd();
}

/* Figure 3: perspective-correct interpolation */
{
let pc=1;const W=320,H=130;
const tex=(u,v)=>{const a=Math.floor(u*8),b=Math.floor(v*8),f1=u*8-a,f2=v*8-b,line=f1<0.06||f2<0.06;if(line)return [0.1,0.1,0.12];return (a+b)&1?[0.95,0.6,0.25]:[0.96,0.96,0.94];};
const draw=()=>{const tilt=+$('c11-tilt').value*Math.PI/180;$('c11-tiltv').textContent=$('c11-tilt').value+'°';
  document.querySelectorAll('.chapter-text [data-pc]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pc===pc?'true':'false'));
  const b=[0,Math.cos(tilt),Math.sin(tilt)],corners=[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].map(([x,z,u,v])=>{const X=x*1.3,Y=-0.15+z*1.3*b[1],Z=3.6+z*1.3*b[2];return {x:W/2+X/Z*190,y:H/2-Y/Z*190,w:Z,u,v};});
  const col=new Float32Array(W*H*3).fill(0.12);
  const tri=(p0,p1,p2)=>{const fl=(p,q)=>(x,y)=>(p.y-q.y)*x+(q.x-p.x)*y+p.x*q.y-q.x*p.y,f12=fl(p1,p2),f20=fl(p2,p0),f01=fl(p0,p1),fa=f12(p0.x,p0.y),fb=f20(p1.x,p1.y),fg=f01(p2.x,p2.y);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=f12(x+.5,y+.5)/fa,b=f20(x+.5,y+.5)/fb,g=f01(x+.5,y+.5)/fg;if(a<0||b<0||g<0)continue;let u,v;
      if(pc){const iw=a/p0.w+b/p1.w+g/p2.w;u=(a*p0.u/p0.w+b*p1.u/p1.w+g*p2.u/p2.w)/iw;v=(a*p0.v/p0.w+b*p1.v/p1.w+g*p2.v/p2.w)/iw;}else{u=a*p0.u+b*p1.u+g*p2.u;v=a*p0.v+b*p1.v+g*p2.v;}
      const c=tex(Math.min(0.9999,Math.max(0,u)),Math.min(0.9999,Math.max(0,v))),k=(y*W+x)*3;col[k]=c[0];col[k+1]=c[1];col[k+2]=c[2];}};
  tri(corners[0],corners[1],corners[2]);tri(corners[0],corners[2],corners[3]);
  const cv=$('c11-pc'),cx=cv.getContext('2d'),im=cx.createImageData(W,H);for(let i=0;i<W*H;i++){im.data[i*4]=col[i*3]*255;im.data[i*4+1]=col[i*3+1]*255;im.data[i*4+2]=col[i*3+2]*255;im.data[i*4+3]=255;}
  const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(t,0,0,640,260);
  $('c11-pclog').textContent=pc?`Perspective-correct: u/w, v/w and 1/w interpolated, then divided. Near-edge w = ${fx(corners[0].w,2)}, far-edge w = ${fx(corners[2].w,2)}, so far rows of squares are ${fx(corners[2].w/corners[0].w,2)}× smaller.`:'Screen-space (affine): (u, v) interpolated directly; rows stay evenly spaced on screen and the grid kinks along the triangles\' shared diagonal.';};
$('c11-tilt').oninput=draw;document.querySelectorAll('.chapter-text [data-pc]').forEach(b=>b.onclick=()=>{pc=+b.dataset.pc;draw();});draw();
}

/* Figure 4: texture filtering on an infinite floor */
{
let af=2;const fr=$('c11-freq'),mv=$('c11-move');
const fig=glsl('c11-floor',HP+`uniform vec2 u_resolution;
uniform float u_time, u_mode, u_freq, u_move;

// ray through pixel position px hits the floor y = 0 at texture coordinates (u, v)
vec2 uvAt(vec2 px) {
  vec2 q = (px - 0.5 * u_resolution) / u_resolution.y;
  vec3 d = normalize(vec3(q.x, q.y - 0.18, -1.0));
  float t = -1.0 / min(d.y, -1e-4);                 // camera height 1
  vec3 p = vec3(0.0, 1.0, 0.0) + t * d;
  return p.xz * u_freq + vec2(0.0, u_move * u_time * 0.6);
}
float sq(float x) { return mod(floor(x), 2.0) < 0.5 ? 1.0 : -1.0; }    // square wave, period 2
float tri(float x) { return 1.0 - abs(mod(x, 2.0) - 1.0); }             // its integral
float sqBox(float x, float w) { w = max(w, 1e-4); return (tri(x + 0.5 * w) - tri(x - 0.5 * w)) / w; }  // box-filtered
float checker(vec2 uv) { return 0.5 + 0.5 * sq(uv.x) * sq(uv.y); }
float checkerBox(vec2 uv, vec2 w) { return 0.5 + 0.5 * sqBox(uv.x, w.x) * sqBox(uv.y, w.y); }

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 q = (px - 0.5 * u_resolution) / u_resolution.y;
  if (q.y - 0.18 >= -0.004) { gl_FragColor = vec4(0.72, 0.8, 0.9, 1.0); return; }   // sky
  vec2 uv = uvAt(px);
  vec2 ux = uvAt(px + vec2(1.0, 0.0)) - uv, uy = uvAt(px + vec2(0.0, 1.0)) - uv;  // footprint edges (the matrix J)
  float c;
  if (u_mode < 0.5) c = checker(uv);                                              // point sample
  else if (u_mode < 1.5) {                                                        // square of the long side
    float D = max(length(ux), length(uy));
    c = checkerBox(uv, vec2(D));
  } else if (u_mode < 2.5) {                                                      // anisotropic
    vec2 lng = length(ux) > length(uy) ? ux : uy;
    float dshort = min(length(ux), length(uy));
    float n = clamp(ceil(length(lng) / max(dshort, 1e-4)), 1.0, 16.0);
    c = 0.0;
    for (int i = 0; i < 16; i++) {
      if (float(i) >= n) break;
      c += checkerBox(uv + lng * ((float(i) + 0.5) / n - 0.5), vec2(dshort));
    }
    c /= n;
  } else {                                                                        // 8 x 8 supersampled reference
    c = 0.0;
    for (int i = 0; i < 8; i++) for (int j = 0; j < 8; j++)
      c += checker(uvAt(px + (vec2(float(i), float(j)) + 0.5) / 8.0 - 0.5));
    c /= 64.0;
  }
  vec3 col = mix(vec3(0.12, 0.2, 0.35), vec3(0.97, 0.93, 0.85), c);
  gl_FragColor = vec4(col, 1.0);
}`,{animate:true,uniforms:{u_mode:()=>af,u_freq:()=>+fr.value,u_move:()=>mv.checked?1:0}});
fr.oninput=()=>$('c11-freqv').textContent=fr.value;
document.querySelectorAll('.chapter-text [data-af]').forEach(b=>b.onclick=()=>{af=+b.dataset.af;document.querySelectorAll('.chapter-text [data-af]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}

/* Figure 5: mipmap pyramid */
{
const N=16,L0=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=((i>>1)+(j>>1))&1?0.85:0.2;if(Math.abs(i-j)<2)v=0.55;L0.push(v);}
const levels=[L0];let n=N;while(n>1){const p=levels[levels.length-1],m=n/2,q=[];for(let j=0;j<m;j++)for(let i=0;i<m;i++)q.push((p[(2*j)*n+2*i]+p[(2*j)*n+2*i+1]+p[(2*j+1)*n+2*i]+p[(2*j+1)*n+2*i+1])/4);levels.push(q);n=m;}
let o='',x=14;const S=176;
levels.forEach((lv,k)=>{const sz=Math.round(Math.sqrt(lv.length)),c=Math.max(S/Math.pow(2,k),12)/sz*1;const cs=Math.max(S/N*Math.pow(2,k)/Math.pow(2,k)*Math.pow(2,0),0);
  const cell=S/N,side=cell*sz*(k?0.62**0:1);const dim=Math.max(14,S/Math.pow(2,k));const cc=dim/sz;
  for(let j=0;j<sz;j++)for(let i=0;i<sz;i++){const v=lv[j*sz+i];o+=`<rect x="${x+i*cc}" y="${200-dim+j*cc}" width="${cc}" height="${cc}" data-figure-style="fill:rgb(${[v*230+15,v*220+20,v*200+40].map(Math.round).join(',')});${(k===2||k===3)?'stroke:var(--red);stroke-width:.6':''}"/>`;}
  o+=svgTxt(x+dim/2,222,`level ${k}`,k===2||k===3?'el r':'el')+svgTxt(x+dim/2,240,`${sz} × ${sz}`,'ix');x+=dim+22;});
const k=Math.log2(5);o+=svgTxt(x+6,90,`footprint D = 5 texels`,'ix','start')+svgTxt(x+6,110,`k = log₂ 5 ≈ ${k.toFixed(2)}`,'nl r','start')+svgTxt(x+6,130,`→ ${Math.round((1-(k-2))*100)}% level 2 + ${Math.round((k-2)*100)}% level 3`,'ix','start');
const sv=$('c11-mip');sv.setAttribute('viewBox',`0 0 ${Math.max(680,x+200)} 252`);sv.innerHTML=o;
}

/* Figure 6: shadow mapping in 2D */
{
const L=[-0.6,5.2],floorY=x=>-1+0.32*x,blk={x0:-1.2,x1:0.4,y0:1.0,y1:1.5};
const hitDist=(ang)=>{const d=[Math.sin(ang),-Math.cos(ang)];let best=1e9;
  // floor: L + t d on y = -1 + 0.32 x
  const den=d[1]-0.32*d[0];if(Math.abs(den)>1e-9){const t=(-1+0.32*L[0]-L[1])/den;if(t>0)best=Math.min(best,t);}
  // block (slab test)
  let t0=-1e9,t1=1e9;for(const [o,dd,a,b] of [[L[0],d[0],blk.x0,blk.x1],[L[1],d[1],blk.y0,blk.y1]]){if(Math.abs(dd)<1e-12){if(o<a||o>b)return best;continue;}let ta=(a-o)/dd,tb=(b-o)/dd;if(ta>tb)[ta,tb]=[tb,ta];t0=Math.max(t0,ta);t1=Math.min(t1,tb);}
  if(t0<=t1&&t0>0)best=Math.min(best,t0);return best;};
const draw=()=>{const eps=+$('c11-bias').value/100,R=+$('c11-res').value,pcf=$('c11-pcf').checked;$('c11-biasv').textContent=eps.toFixed(2);$('c11-resv').textContent=R;
  const A0=-0.95,A1=0.75,map=[];for(let i=0;i<R;i++)map.push(hitDist(A0+(i+0.5)/R*(A1-A0)));
  const S=40,O=[300,232],P=(x,y)=>[O[0]+x*S,O[1]-y*S];let o='';
  for(let i=0;i<=R;i++){const a=A0+i/R*(A1-A0),q=P(L[0]+9*Math.sin(a),L[1]-9*Math.cos(a));o+=`<line x1="${P(...L)[0]}" y1="${P(...L)[1]}" x2="${q[0]}" y2="${q[1]}" data-figure-style="stroke:var(--line);stroke-width:.8"/>`;}
  map.forEach((d,i)=>{const a=A0+(i+0.5)/R*(A1-A0),q=P(L[0]+d*Math.sin(a),L[1]-d*Math.cos(a));if(d<50)o+=`<circle cx="${q[0]}" cy="${q[1]}" r="2.6" data-figure-style="fill:var(--blue)"/>`;});
  let acne=0,peter=0,tot=0;
  for(let x=-5;x<=5.0001;x+=0.04){const y=floorY(x),dx=x-L[0],dy=y-L[1],d=Math.hypot(dx,dy),a=Math.atan2(dx,-dy);if(a<A0||a>A1)continue;
    const fi=(a-A0)/(A1-A0)*R-0.5;let lit;const test=i=>{const ii=Math.max(0,Math.min(R-1,i));return d-map[ii]<eps?1:0;};
    if(pcf){const i0=Math.round(fi);lit=(test(i0-1)+test(i0)+test(i0+1))/3;}else lit=test(Math.round(fi));
    const truth=hitDist(a)<d-1e-3?0:1;tot++;if(truth===1&&lit<0.5)acne++;if(truth===0&&lit>0.5)peter++;
    const q=P(x,y),c=truth===1&&lit<0.5?'#e5484d':truth===0&&lit>0.5?'#f0a030':`rgb(${[40+lit*200,40+lit*190,60+lit*150].map(Math.round).join(',')})`;
    o+=`<rect x="${q[0]-1}" y="${q[1]-4}" width="${0.04*S+0.6}" height="8" data-figure-style="fill:${c}"/>`;}
  const b0=P(blk.x0,blk.y1),b1=P(blk.x1,blk.y0);o+=`<rect x="${b0[0]}" y="${b0[1]}" width="${b1[0]-b0[0]}" height="${b1[1]-b0[1]}" class="fm" data-figure-style="stroke:var(--ink)"/>`;
  o+=`<circle cx="${P(...L)[0]}" cy="${P(...L)[1]}" r="8" data-figure-style="fill:#ffd54f;stroke:var(--ink)"/>`+svgTxt(P(...L)[0]+12,P(...L)[1]+4,'light','ix','start');
  const sv=$('c11-shadow');sv.setAttribute('viewBox','0 0 680 344');sv.innerHTML=`<g transform="translate(0,0)">${o}</g>`;
  $('c11-slog').textContent=`Of ${tot} floor samples: ${acne} wrongly shadowed (acne, red), ${peter} wrongly lit next to the block (peter-panning, orange). Blue dots are the stored depths, one per texel.`;};
['bias','res'].forEach(k=>$('c11-'+k).oninput=draw);$('c11-pcf').onchange=draw;draw();
}

/* Figure 7: procedural solid textures */
{
let pt=5;const oc=$('c11-oct'),bp=$('c11-bump');
const fig=glsl('c11-proc',HP+`uniform vec2 u_resolution, u_mouse;
uniform float u_tex, u_oct, u_bump;
#define PI 3.14159265

vec3 grad(vec3 c) {                                   // pseudo-random unit gradient per lattice point
  vec3 h = fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5453);
  return normalize(h * 2.0 - 1.0 + 1e-4);
}
float w(float t) { t = abs(t); return t < 1.0 ? 2.0 * t * t * t - 3.0 * t * t + 1.0 : 0.0; }   // cubic weight
float noise(vec3 p) {                                 // sum over the 8 surrounding lattice points
  vec3 i = floor(p); float n = 0.0;
  for (int a = 0; a < 2; a++) for (int b = 0; b < 2; b++) for (int c = 0; c < 2; c++) {
    vec3 L = i + vec3(float(a), float(b), float(c)), d = p - L;
    n += w(d.x) * w(d.y) * w(d.z) * dot(grad(L), d);
  }
  return n;
}
float turb(vec3 p) {
  float s = 0.0, f = 1.0;
  for (int k = 0; k < 8; k++) { if (float(k) >= u_oct) break; s += abs(noise(p * f)) / f; f *= 2.0; }
  return s;
}
vec3 solid(vec3 p) {
  vec3 c0 = vec3(0.93, 0.9, 0.84), c1 = vec3(0.35, 0.22, 0.2);
  if (u_tex < 0.5) return sin(PI * p.x / 0.25) > 0.0 ? c0 : c1;
  if (u_tex < 1.5) { float t = (1.0 + sin(PI * p.x / 0.25)) / 2.0; return mix(c1, c0, t); }
  if (u_tex < 2.5) return vec3(0.5 * (noise(p * 4.0) * 1.6 + 1.0));
  if (u_tex < 3.5) return vec3(abs(noise(p * 4.0)) * 2.0);
  if (u_tex < 4.5) return vec3(turb(p * 3.0));
  float t = (1.0 + sin(6.0 * p.y + 5.0 * turb(p * 2.0))) / 2.0;   // turbulent stripes: marble
  return mix(vec3(0.25, 0.27, 0.35), vec3(0.95, 0.95, 0.93), pow(t, 0.6));
}
float sdf(vec3 p) {
  float s = length(p - vec3(-1.1, 0.0, 0.0)) - 0.85;
  vec3 q = abs(p - vec3(1.1, 0.0, 0.0)) - vec3(0.62);
  float b = length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.05;
  return min(s, b);
}
vec3 nrm(vec3 p) { vec2 h = vec2(1e-3, 0.0); return normalize(vec3(sdf(p + h.xyy) - sdf(p - h.xyy), sdf(p + h.yxy) - sdf(p - h.yxy), sdf(p + h.yyx) - sdf(p - h.yyx))); }
void main() {
  vec2 q = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  float az = (u_mouse.x / u_resolution.x - 0.5) * 2.0;
  vec3 e = vec3(5.0 * sin(az), 1.6, 5.0 * cos(az));
  vec3 W = normalize(e), U = normalize(cross(vec3(0.0, 1.0, 0.0), W)), V = cross(W, U);
  vec3 d = normalize(-2.0 * W + q.x * U + q.y * V);
  float t = 0.0; bool hit = false;
  for (int i = 0; i < 100; i++) { float s = sdf(e + t * d); if (s < 1e-4) { hit = true; break; } t += s; if (t > 15.0) break; }
  vec3 col = vec3(0.93, 0.94, 0.96);
  if (hit) {
    vec3 p = e + t * d, n = nrm(p);
    if (u_bump > 0.5) {                                 // bump map: tilt n by the noise gradient
      vec2 h = vec2(2e-3, 0.0); float s = 10.0;
      vec3 g = vec3(noise(s * (p + h.xyy)) - noise(s * (p - h.xyy)), noise(s * (p + h.yxy)) - noise(s * (p - h.yxy)), noise(s * (p + h.yyx)) - noise(s * (p - h.yyx))) / (2.0 * h.x);
      n = normalize(n - 0.012 * (g - dot(g, n) * n));
    }
    vec3 l = normalize(vec3(0.5, 0.8, 0.7));
    vec3 hv = normalize(l - d);
    col = solid(p) * (0.3 + 0.7 * max(0.0, dot(n, l))) + 0.15 * pow(max(0.0, dot(n, hv)), 40.0);
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_tex:()=>pt,u_oct:()=>+oc.value,u_bump:()=>bp.checked?1:0}});
const upd=()=>{$('c11-octv').textContent=oc.value;document.querySelectorAll('.chapter-text [data-pt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pt===pt?'true':'false'));if(fig)fig.redraw();};
document.querySelectorAll('.chapter-text [data-pt]').forEach(b=>b.onclick=()=>{pt=+b.dataset.pt;upd();});oc.oninput=upd;bp.onchange=upd;upd();
}
}
