import { arrowDefs, glsl, svgTxt } from '../figures.js';

/* Chapter 17 figures */
{
const $=id=>document.getElementById(id);
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
/* Figure 1: hardware pipeline */
{
let o=arrowDefs('c17-p');
const node=(x,y,w,h,lab,sub,shader)=>`<rect class="nd" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"${shader?' data-figure-style="stroke:var(--red);stroke-width:2.6"':''}/>`+svgTxt(x+w/2,y+(sub?h/2-2:h/2+5),lab,'nl')+(sub?svgTxt(x+w/2,y+h/2+14,sub,'ix'):'');
o+=`<rect x="168" y="14" width="502" height="276" rx="10" fill="none" class="e" stroke-dasharray="6 5" data-figure-style="opacity:.6"/>`+svgTxt(660,32,'device (GPU)','ix','end');
o+=svgTxt(70,32,'host (CPU)','ix');
o+=node(10,44,120,54,'Application','C++ and OpenGL',false);
o+=node(190,44,140,54,'Vertex shader','transform vertices',true);
o+=node(362,44,130,54,'Rasterization','triangles → fragments',false);
o+=node(524,44,136,54,'Fragment shader','shade fragments',true);
o+=node(524,150,136,50,'Blending','depth test, alpha',false);
o+=node(362,150,130,50,'Framebuffer','front and back',false);
o+=node(10,150,120,50,'Display','scans out pixels',false);
const ar=(d,cls='e')=>`<path class="${cls}" marker-end="url(#c17-p-a)" d="${d}"/>`;
o+=ar('M130,71L188,71')+ar('M330,71L360,71')+ar('M492,71L522,71')+ar('M592,98L592,148')+ar('M524,175L494,175')+ar('M362,175L132,175');
o+=svgTxt(160,120,'commands, copies','ix')+svgTxt(260,195,'scan-out','ix');
[['vertex buffers',190],['textures',362],['uniforms',524]].forEach(([l,x],i)=>{const w=i===1?130:(i===0?140:136);o+=`<rect x="${x}" y="232" width="${w}" height="36" rx="5" class="nd ce"/>`+svgTxt(x+w/2,255,l,'ix');});
o+=`<path class="e" stroke-dasharray="3 4" d="M260,232L260,100"/><path class="e" stroke-dasharray="3 4" d="M427,232L427,202"/><path class="e" stroke-dasharray="3 4" d="M592,232L592,202"/>`;
const sv=$('c17-pipe');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
}

/* Figure 2: double buffering and tearing */
{
const draw=()=>{const vs=$('c17-vsync').checked,w=+$('c17-when').value/100,sp=+$('c17-spd').value;$('c17-whenv').textContent=Math.round(w*100)+'%';$('c17-spdv').textContent=sp+' px';
  const MX=20,MY=40,MW=300,MH=190,old=90,neu=90+sp,BW=34,cut=MY+w*MH;let o=`<rect x="${MX}" y="${MY}" width="${MW}" height="${MH}" class="nd ce"/>`;
  o+=`<clipPath id="c17-sc"><rect x="${MX}" y="${MY}" width="${MW}" height="${MH}"/></clipPath>`;
  if(vs)o+=`<rect clip-path="url(#c17-sc)" x="${MX+neu}" y="${MY}" width="${BW}" height="${MH}" data-figure-style="fill:var(--red)"/>`;
  else o+=`<rect clip-path="url(#c17-sc)" x="${MX+old}" y="${MY}" width="${BW}" height="${(cut-MY).toFixed(1)}" data-figure-style="fill:var(--blue)"/><rect clip-path="url(#c17-sc)" x="${MX+neu}" y="${cut.toFixed(1)}" width="${BW}" height="${(MY+MH-cut).toFixed(1)}" data-figure-style="fill:var(--red)"/><line x1="${MX-8}" y1="${cut}" x2="${MX+MW+8}" y2="${cut}" class="e" stroke-dasharray="5 4"/>`+svgTxt(MX+MW+12,cut+4,'scanline at swap','ix','start');
  o+=svgTxt(MX+MW/2,MY+MH+20,'what the monitor shows this refresh','ix');
  const box=(x,y,lab,pos,col)=>`<rect x="${x}" y="${y}" width="150" height="80" class="nd ce"/><rect x="${x+pos/2}" y="${y}" width="${BW/2}" height="80" data-figure-style="fill:${col};opacity:.85"/>`+svgTxt(x+75,y+98,lab,'ix');
  o+=box(500,30,'old frame, now the back buffer',old,'var(--blue)')+box(500,150,'new frame, now the front buffer',neu,'var(--red)');
  const sv=$('c17-swap');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
  $('c17-slog').textContent=vs?`Swap deferred to the vertical refresh: the whole screen shows one frame, at the price of waiting up to one refresh period.`:sp===0?`Nothing moved between frames, so the early swap at ${Math.round(w*100)}% of the scan is invisible.`:`Swapped with the scan ${Math.round(w*100)}% down: rows above show the old frame, rows below the new one, so the bar is offset by ${sp} px at the tear.`;};
$('c17-vsync').onchange=draw;['when','spd'].forEach(k=>$('c17-'+k).oninput=draw);draw();
}

/* Figure 3: interleaved vertex buffer and stride */
{
const NX=4,NY=3,F=[];const hgt=(x,y)=>0.12*Math.sin(2.4*x)*Math.cos(3*y);
const vert=(x,y)=>{const z=hgt(x,y),hx=0.12*2.4*Math.cos(2.4*x)*Math.cos(3*y),hy=-0.12*3*Math.sin(2.4*x)*Math.sin(3*y),l=Math.hypot(hx,hy,1);F.push(x,y,z,-hx/l,-hy/l,1/l,(x+1)/2,(y+0.75)/1.5);};
for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x0=-1+i*0.5,y0=-0.75+j*0.5,x1=x0+0.5,y1=y0+0.5;[[x0,y0],[x1,y0],[x1,y1],[x0,y0],[x1,y1],[x0,y1]].forEach(p=>vert(p[0],p[1]));}
const NV=F.length/8,cols=['var(--blue)','var(--blue)','var(--blue)','#9a5bd1','#9a5bd1','#9a5bd1','var(--red)','var(--red)'];
const draw=()=>{const S=+$('c17-stride').value,O=+$('c17-off').value;$('c17-stridev').textContent=S;$('c17-offv').textContent=O;
  let o='';const CX=52,CW=24;
  for(let k=0;k<24;k++)o+=`<rect x="${CX+k*CW}" y="34" width="${CW-2}" height="22" data-figure-style="fill:${cols[k%8]};opacity:.55"/>`;
  for(let v=0;v<3;v++)o+=svgTxt(CX+v*8*CW+4*CW,26,'vertex '+v,'ix')+svgTxt(CX+v*8*CW,72,(v*32)+' B','ix','start');
  for(let v=0;v<3;v++){const s=O+v*S;if(s+3<=24)o+=`<rect x="${CX+s*CW-1}" y="32" width="${3*CW}" height="26" fill="none" data-figure-style="stroke:var(--ink);stroke-width:2.4"/>`+svgTxt(CX+s*CW+1.5*CW,90,'read '+v,'ix');}
  o+=`<rect x="530" y="80" width="12" height="10" data-figure-style="fill:var(--blue);opacity:.55"/>`+svgTxt(546,89,'position','ix','start')+`<rect x="530" y="96" width="12" height="10" data-figure-style="fill:#9a5bd1;opacity:.55"/>`+svgTxt(546,105,'normal','ix','start')+`<rect x="530" y="112" width="12" height="10" data-figure-style="fill:var(--red);opacity:.55"/>`+svgTxt(546,121,'tex coord','ix','start');
  const RX=340,RY=244,SC=140;let past=0;const rd=i=>{if(i>=F.length){past++;return 0;}return F[i];};
  o+=`<clipPath id="c17-vc"><rect x="100" y="132" width="420" height="224"/></clipPath><rect x="100" y="132" width="420" height="224" class="nd ce"/>`;
  let tri='';for(let t=0;t<NV/3;t++){const P=[];let u=0,v=0;for(let k=0;k<3;k++){const b=(t*3+k)*S;P.push([RX+rd(b+O)*SC,RY-rd(b+O+1)*SC]);u+=F[(t*3+k)*8+6]/3;v+=F[(t*3+k)*8+7]/3;}
    tri+=`<path d="M${P.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L')}Z" data-figure-style="fill:hsl(${Math.round(200+u*120)},55%,${Math.round(45+v*20)}%);fill-opacity:.75;stroke:var(--ink);stroke-width:.8"/>`;}
  o+=`<g clip-path="url(#c17-vc)">${tri}</g>`;
  const sv=$('c17-vbo');sv.setAttribute('viewBox','0 0 680 362');sv.innerHTML=o;
  const ok=S===8&&O===0;past=Math.ceil(past/2);
  $('c17-vlog').textContent=ok?`Stride 8 floats (32 bytes), offset 0: every vertex's x, y, z come from its own position slot, and all ${NV/3} triangles draw correctly.`:`Stride ${S} floats (${S*4} bytes), offset ${O} (${O*4} bytes): vertex i's "position" is read from float ${O} + ${S}i, which ${S===8?'lands on a normal or texture coordinate':'drifts across positions, normals and texture coordinates'}.${S>8?' The last vertices run past the end of the buffer (shown as zeros here; a real driver may read garbage or fail).':''} Fill colours still use the correct texture coordinates.`;};
['stride','off'].forEach(k=>$('c17-'+k).oninput=draw);$('c17-fix').onclick=()=>{$('c17-stride').value=8;$('c17-off').value=0;draw();};draw();
}

/* Figure 4: per-vertex vs per-fragment lighting */
{
let mode=1;
const fig=glsl('c17-gl',HP+`uniform vec2 u_resolution, u_mouse;
uniform float u_mode, u_tess, u_lh, u_wire;
// a gently rolling surface z = h(x, y), seen straight down
float h(vec2 p) { return 0.12 * sin(2.2 * p.x) * cos(2.6 * p.y); }
vec3 surfP(vec2 p) { return vec3(p, h(p)); }
vec3 surfN(vec2 p) {
  float hx = 0.264 * cos(2.2 * p.x) * cos(2.6 * p.y);
  float hy = -0.312 * sin(2.2 * p.x) * sin(2.6 * p.y);
  return normalize(vec3(-hx, -hy, 1.0));
}
vec3 lightPos() {
  vec2 m = (u_mouse / u_resolution - 0.5) * vec2(4.0, 2.0);
  return vec3(m, u_lh);
}
// Blinn-Phong, as in the chapter's fragment shader
vec3 shade(vec3 P, vec3 n) {
  vec3 D = lightPos() - P;
  float I = 1.6 / (1.0 + 6.0 * dot(D, D));        // point light with distance falloff
  vec3 l = normalize(D);
  vec3 v = vec3(0.0, 0.0, 1.0);
  vec3 hv = normalize(v + l);
  vec3 kd = vec3(0.25, 0.45, 0.85);
  return 0.06 * kd + I * (kd * max(0.0, dot(n, l)) + 0.7 * pow(max(0.0, dot(n, hv)), 60.0));
}
void main() {
  vec2 p = (gl_FragCoord.xy / u_resolution - 0.5) * vec2(4.0, 2.0);
  float cell = 2.0 / u_tess;                        // cells are square
  vec2 g = (p + vec2(2.0, 1.0)) / cell;
  vec2 c = floor(g), f = fract(g);
  // the triangle containing p, and its barycentric weights
  vec2 A, B, C; vec3 w;
  if (f.x + f.y < 1.0) { A = c; B = c + vec2(1.0, 0.0); C = c + vec2(0.0, 1.0); w = vec3(1.0 - f.x - f.y, f.x, f.y); }
  else { A = c + vec2(1.0, 1.0); B = c + vec2(1.0, 0.0); C = c + vec2(0.0, 1.0); w = vec3(f.x + f.y - 1.0, 1.0 - f.y, 1.0 - f.x); }
  vec2 a = A * cell - vec2(2.0, 1.0), b = B * cell - vec2(2.0, 1.0), d = C * cell - vec2(2.0, 1.0);
  vec3 col;
  if (u_mode < 0.5) {             // per vertex: light the corners, interpolate colours
    col = w.x * shade(surfP(a), surfN(a)) + w.y * shade(surfP(b), surfN(b)) + w.z * shade(surfP(d), surfN(d));
  } else {                         // per fragment: interpolate position and normal, then light
    vec3 P = w.x * surfP(a) + w.y * surfP(b) + w.z * surfP(d);
    vec3 n = normalize(w.x * surfN(a) + w.y * surfN(b) + w.z * surfN(d));
    col = u_mode < 1.5 ? shade(P, n) : n * 0.5 + 0.5;
  }
  if (u_wire > 0.5) {              // triangle edges, about one pixel wide
    float px = cell * u_resolution.y / 2.0;
    float e = min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y));
    e = min(e, abs(f.x + f.y - 1.0) * 0.7071);
    col = mix(vec3(0.05), col, smoothstep(0.6, 1.4, e * px));
  }
  vec3 L = lightPos();
  float r = length(p - L.xy) * u_resolution.y / 2.0;
  col = mix(col, vec3(1.0, 0.85, 0.2), 1.0 - smoothstep(4.0, 6.0, abs(r - 7.0)));
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_mode:()=>mode,u_tess:()=>+$('c17-tess').value,u_lh:()=>+$('c17-lh').value/100,u_wire:()=>$('c17-wire').checked?1:0}});
const upd=()=>{$('c17-tessv').textContent=$('c17-tess').value;$('c17-lhv').textContent=(+$('c17-lh').value/100).toFixed(2);document.querySelectorAll('.chapter-text [data-sh]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sh===mode?'true':'false'));fig.redraw();};
document.querySelectorAll('.chapter-text [data-sh]').forEach(b=>b.onclick=()=>{mode=+b.dataset.sh;upd();});['tess','lh'].forEach(k=>$('c17-'+k).oninput=upd);$('c17-wire').onchange=upd;upd();
}

/* Figure 5: texture wrap and filter */
{
let wr=1,fl=0;
const fig=glsl('c17-tex',HP+`uniform vec2 u_resolution, u_mouse;
uniform float u_wrap, u_filt, u_r;
// an 8 x 8 texel image: a two-tone checker with an orange letter F (y up)
vec3 texel(vec2 i) {
  bool F = (i.x == 2.0 && i.y >= 1.0 && i.y <= 6.0) || (i.y == 6.0 && i.x >= 2.0 && i.x <= 5.0) || (i.y == 4.0 && i.x >= 2.0 && i.x <= 4.0);
  if (F) return vec3(0.85, 0.28, 0.06);
  return mod(i.x + i.y, 2.0) < 0.5 ? vec3(0.86, 0.9, 0.95) : vec3(0.6, 0.72, 0.86);
}
// what the wrap state does to an integer texel index
float wrapIdx(float i) {
  if (u_wrap < 0.5) return clamp(i, 0.0, 7.0);         // clamp to edge
  if (u_wrap < 1.5) return mod(i, 8.0);                // repeat
  float m = mod(i, 16.0);                              // mirrored repeat
  return m < 8.0 ? m : 15.0 - m;
}
vec3 fetch(vec2 i) { return texel(vec2(wrapIdx(i.x), wrapIdx(i.y))); }
vec3 sampleTex(vec2 t) {
  if (u_filt < 0.5) return fetch(floor(t * 8.0));      // nearest
  vec2 g = t * 8.0 - 0.5, i0 = floor(g), f = fract(g);  // linear: blend four texels
  return mix(mix(fetch(i0), fetch(i0 + vec2(1.0, 0.0)), f.x), mix(fetch(i0 + vec2(0.0, 1.0)), fetch(i0 + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float H = u_resolution.y;
  vec2 q = gl_FragCoord.xy / H;                        // left square: [0,1]^2, right square: [1,2] x [0,1]
  float m = 0.06;
  vec2 mc = u_mouse.x >= H - 1.0 ? vec2(0.62, 0.38)                        // pointer off the quad: a default spot
           : clamp((u_mouse / H - m) / (1.0 - 2.0 * m), 0.0, 1.0);   // pointer, in quad coordinates
  vec2 s; bool zoom = q.x > 1.0;
  if (zoom) s = mc + (q - vec2(1.5, 0.5)) / 6.0;
  else s = (q - m) / (1.0 - 2.0 * m);
  vec3 col = vec3(0.16, 0.17, 0.2);
  if (zoom || (s.x >= 0.0 && s.x <= 1.0 && s.y >= 0.0 && s.y <= 1.0)) col = sampleTex(s * u_r);
  if (!zoom) {                                         // outline the magnified region
    vec2 d = abs(s - mc) - vec2(0.5 / 6.0 / (1.0 - 2.0 * m) * (1.0 - 2.0 * m));
    float px = (1.0 - 2.0 * m) * H;
    if (max(d.x, d.y) < 1.5 / px && max(d.x, d.y) > -1.5 / px) col = vec3(1.0, 0.85, 0.2);
  }
  if (abs(q.x - 1.0) * H < 1.5) col = vec3(0.05);
  gl_FragColor = vec4(col, 1.0);
}`,{uniforms:{u_wrap:()=>wr,u_filt:()=>fl,u_r:()=>+$('c17-rng').value/10}});
const upd=()=>{$('c17-rngv').textContent=(+$('c17-rng').value/10).toFixed(1);
  document.querySelectorAll('.chapter-text [data-wr]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wr===wr?'true':'false'));
  document.querySelectorAll('.chapter-text [data-fl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fl===fl?'true':'false'));fig.redraw();};
document.querySelectorAll('.chapter-text [data-wr]').forEach(b=>b.onclick=()=>{wr=+b.dataset.wr;upd();});
document.querySelectorAll('.chapter-text [data-fl]').forEach(b=>b.onclick=()=>{fl=+b.dataset.fl;upd();});$('c17-rng').oninput=upd;upd();
}
}
