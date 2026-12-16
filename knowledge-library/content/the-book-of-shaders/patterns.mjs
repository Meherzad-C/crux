import { svgTxt, glsl } from '../figures.js';

/* Chapter 7 figures */
{
/* Figure 1: scale then fract/floor */
{
let o='';const X0=60,W=540,Y=40;
const ax=(y,lab)=>`<line class="e" x1="${X0}" y1="${y}" x2="${X0+W}" y2="${y}"/>`+svgTxt(X0-10,y+4,lab,'el','end');
o+=ax(Y,'st.x');o+=svgTxt(X0,Y+18,'0','ix')+svgTxt(X0+W,Y+18,'1','ix');
o+=ax(Y+50,'st.x × 3');[0,1,2,3].forEach(k=>o+=`<line class="e" x1="${X0+k*W/3}" y1="${Y+44}" x2="${X0+k*W/3}" y2="${Y+56}"/>`+svgTxt(X0+k*W/3,Y+70,k,'ix'));
const yr=Y+130;o+=svgTxt(X0-10,yr-12,'fract','el','end');
for(let k=0;k<3;k++){const a=X0+k*W/3,b=a+W/3;o+=`<path class="fr" d="M${a},${yr}L${b},${yr-40}L${b},${yr}Z" opacity=".85"/>`+svgTxt(a+4,yr+16,'0','ix','start')+svgTxt(b-4,yr+16,'1','ix','end');}
const yf=yr+46;o+=svgTxt(X0-10,yf+4,'floor','el','end');
for(let k=0;k<3;k++){const a=X0+k*W/3;o+=`<rect class="nd ce${k===1?' h':''}" x="${a+4}" y="${yf-14}" width="${W/3-8}" height="26" rx="4"/>`+svgTxt(a+W/6,yf+4,'cell '+k,'nl');}
const gy=yf+40,gs=40;o+=svgTxt(X0-10,gy+gs*1.5,'in 2D','el','end');
for(let j=0;j<3;j++)for(let i=0;i<3;i++){const x=X0+i*gs,y=gy+(2-j)*gs;o+=`<rect class="nd ce" x="${x}" y="${y}" width="${gs-3}" height="${gs-3}" rx="3"/><circle class="fb" cx="${x+gs/2-1.5}" cy="${y+gs/2-1.5}" r="9" opacity=".6"/>`+svgTxt(x+gs/2-1.5,y+gs/2+2,`${i},${j}`,'ix');}
o+=svgTxt(X0+3*gs+20,gy+gs*1.2,'nine copies of the same 0–1 space;','el','start')+svgTxt(X0+3*gs+20,gy+gs*1.2+20,'floor(st × 3) gives each its (column, row)','el','start');
const sv=document.getElementById('c7-fract');sv.setAttribute('viewBox',`0 0 640 ${gy+3*gs+10}`);sv.innerHTML=o;
}

/* Figure 2: tiling */
{
let mo=1;const n=document.getElementById('c7-n'),rot=document.getElementById('c7-rot');
const fig=glsl('c7-tile',`uniform vec2 u_resolution;
uniform float u_n;      // tiles across the short side
uniform float u_angle;  // rotation inside each cell
uniform float u_motif;

vec2 rotate(vec2 st, float a) {
  st -= 0.5;
  st = mat2(cos(a), sin(a), -sin(a), cos(a)) * st;
  return st + 0.5;
}
float circle(vec2 st, float r) {
  return 1.0 - smoothstep(r - 0.02, r, length(st - 0.5));
}
float box(vec2 st, float s) {
  vec2 b = smoothstep(vec2(0.5 - s), vec2(0.52 - s), st)
         * smoothstep(vec2(0.5 - s), vec2(0.52 - s), 1.0 - st);
  return b.x * b.y;
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y;  // square cells
  st *= u_n;
  vec2 cell = floor(st);   // which tile (column, row)
  st = fract(st);          // position inside the tile
  st = rotate(st, u_angle);
  vec3 colour;
  if (u_motif < 0.5)      colour = vec3(st, 0.0);
  else if (u_motif < 1.5) colour = vec3(circle(st, 0.35));
  else if (u_motif < 2.5) colour = vec3(box(st, 0.3));
  else {
    float k = mod(cell.x * 7.0 + cell.y * 3.0, 3.0);  // pick by index
    float ring = circle(st, 0.33) - circle(st, 0.22);
    vec2 d = abs(st - 0.5);
    float cross = step(abs(d.x - d.y), 0.05) * step(max(d.x, d.y), 0.3);
    colour = k < 1.0 ? vec3(ring) : k < 2.0 ? vec3(cross) : vec3(0.0);
    colour += 0.15 * (1.0 - box(st, 0.47));             // grid lines
  }
  gl_FragColor = vec4(colour * vec3(0.6, 0.95, 1.0), 1.0);
}`,{uniforms:{u_n:()=>+n.value,u_angle:()=>+rot.value*Math.PI/180,u_motif:()=>mo}});
const upd=()=>{document.getElementById('c7-nv').textContent=n.value;document.getElementById('c7-rotv').textContent=rot.value+'°';
  document.querySelectorAll('.chapter-text [data-mo]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mo===mo?'true':'false'));if(fig)fig.redraw();};
n.oninput=upd;rot.oninput=upd;document.querySelectorAll('.chapter-text [data-mo]').forEach(b=>b.onclick=()=>{mo=+b.dataset.mo;if(mo===3)n.value=3;upd();});upd();
}

/* Figure 3: bricks */
{
let bm=0;const rows=document.getElementById('c7-rows'),sh=document.getElementById('c7-shape');
const fig=glsl('c7-brick',`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_rows;
uniform float u_brick;  // 1 = brick proportions
uniform float u_mode;   // 0 still, 1 slide, 2 opposite

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y;
  if (u_brick > 0.5) st.x /= 215.0 / 65.0;   // a brick's face is 215 x 65 mm
  st *= u_rows;
  float odd = step(1.0, mod(st.y, 2.0));          // 0 even row, 1 odd row
  float shift = 0.5;
  if (u_mode > 0.5 && u_mode < 1.5) shift = fract(u_time * 0.25);
  if (u_mode > 1.5) shift = (odd * 2.0 - 1.0) * u_time * 0.25;
  st.x += u_mode > 1.5 ? shift : odd * shift;
  vec2 b = fract(st);
  vec2 m = step(vec2(0.04, 0.08), b) * step(b, vec2(0.96, 0.92));  // mortar
  vec3 brick = mix(vec3(0.62, 0.22, 0.16), vec3(0.75, 0.33, 0.2), odd);
  gl_FragColor = vec4(mix(vec3(0.85, 0.82, 0.76), brick, m.x * m.y), 1.0);
}`,{animate:true,uniforms:{u_rows:()=>+rows.value,u_brick:()=>sh.checked?1:0,u_mode:()=>bm}});
rows.oninput=()=>document.getElementById('c7-rowsv').textContent=rows.value;
document.querySelectorAll('.chapter-text [data-bm]').forEach(b=>b.onclick=()=>{bm=+b.dataset.bm;document.querySelectorAll('.chapter-text [data-bm]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}

/* Figure 4: Truchet */
{
let te=0;const tz=document.getElementById('c7-tz'),sp=document.getElementById('c7-spin');
glsl('c7-truchet',`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_zoom;
uniform float u_elem;   // which tile element
uniform float u_spin;   // 1 = extra animated layer
#define PI 3.14159265

vec2 rotate(vec2 st, float a) {
  st -= 0.5;
  st = mat2(cos(a), sin(a), -sin(a), cos(a)) * st;
  return st + 0.5;
}

// split into 2 x 2, rotate each cell by its index
vec2 truchet(vec2 st) {
  st *= 2.0;
  float index = step(1.0, mod(st.x, 2.0)) + 2.0 * step(1.0, mod(st.y, 2.0));
  st = fract(st);
  if (index == 1.0)      st = rotate(st, PI * 0.5);
  else if (index == 2.0) st = rotate(st, -PI * 0.5);
  else if (index == 3.0) st = rotate(st, PI);
  return st;
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y;
  st = fract(st * u_zoom);
  if (u_spin > 0.5) st = rotate(st, u_time * 0.3);
  st = truchet(st);
  float v;
  if (u_elem < 0.5) v = step(st.x, st.y);
  else if (u_elem < 1.5) {
    float r = length(st);                  // arcs round two corners
    float r2 = length(st - 1.0);
    v = step(abs(r - 0.5), 0.12) + step(abs(r2 - 0.5), 0.12);
  } else v = step(abs(st.x - st.y), 0.12);
  gl_FragColor = vec4(mix(vec3(0.1, 0.09, 0.25), vec3(1.0, 0.75, 0.3), v), 1.0);
}`,{animate:true,uniforms:{u_zoom:()=>+tz.value,u_elem:()=>te,u_spin:()=>sp.checked?1:0}});
tz.oninput=()=>document.getElementById('c7-tzv').textContent=tz.value;
document.querySelectorAll('.chapter-text [data-te]').forEach(b=>b.onclick=()=>{te=+b.dataset.te;document.querySelectorAll('.chapter-text [data-te]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}
}
