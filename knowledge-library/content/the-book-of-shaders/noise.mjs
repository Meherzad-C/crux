import { svgTxt, glsl } from '../figures.js';

/* Chapter 9 figures */
{
const fr=x=>x-Math.floor(x);
/* Figure 1: 1D value noise */
{
let ip=2;const sd=document.getElementById('c9-seed');
const rnd=i=>fr(Math.sin(i*17.13+(+sd.value)*3.7)*24631.71);
const draw=()=>{document.getElementById('c9-seedv').textContent=sd.value;
  document.querySelectorAll('.chapter-text [data-ip]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ip===ip?'true':'false'));
  const X0=30,W=620,Y=20,H=160,N=10,X=x=>X0+x/N*W,Yv=v=>Y+H-v*H;let o='';
  o+=`<line class="gr" x1="${X0}" y1="${Y+H}" x2="${X0+W}" y2="${Y+H}"/><line class="gr" x1="${X0}" y1="${Y}" x2="${X0+W}" y2="${Y}"/>`;
  for(let i=0;i<=N;i++)o+=`<line class="gr" x1="${X(i)}" y1="${Y}" x2="${X(i)}" y2="${Y+H}"/>`+svgTxt(X(i),Y+H+18,i,'ix');
  let d='';for(let k=0;k<=N*60;k++){const x=k/60,i=Math.floor(x),f=x-i;let u=ip===0?0:ip===1?f:f*f*(3-2*f);if(i>=N)u=0;const y=rnd(i)*(1-u)+rnd(i+1)*u;d+=(k?'L':'M')+X(x).toFixed(1)+','+Yv(y).toFixed(1);}
  o+=`<path class="e r" fill="none" data-stroke-width="2.5" d="${d}"/>`;
  for(let i=0;i<=N;i++)o+=`<circle class="fk" cx="${X(i)}" cy="${Yv(rnd(i))}" r="4.5"/>`;
  const sv=document.getElementById('c9-1d');sv.setAttribute('viewBox','0 0 680 206');sv.innerHTML=o;
  document.getElementById('c9-1log').textContent=['Step: y = random(floor(x)). Each cell is flat, with jumps at the integers.','Linear: y = mix(random(i), random(i + 1), f). Continuous, but with a sharp corner at every dot.','Cubic: the same mix, but by f × f × (3 − 2f). Slope is zero at each dot, so the curve is smooth everywhere.'][ip];};
document.querySelectorAll('.chapter-text [data-ip]').forEach(b=>b.onclick=()=>{ip=+b.dataset.ip;draw();});sd.oninput=draw;draw();
}

const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const NOISE=`float random(vec2 p) {
  return fract(sin(dot(p, vec2(17.13, 61.79))) * 24631.71);
}

// value noise: blend the random values at a cell's four corners
float noise(vec2 p, float cubic) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = random(i);
  float b = random(i + vec2(1.0, 0.0));
  float c = random(i + vec2(0.0, 1.0));
  float d = random(i + vec2(1.0, 1.0));
  vec2 u = mix(f, f * f * (3.0 - 2.0 * f), cubic);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);  // x first, then y
}
`;
/* Figure 2: 2D noise */
{
let nb=1;const z=document.getElementById('c9-z'),gr=document.getElementById('c9-grid'),mv=document.getElementById('c9-move');
glsl('c9-noise',HP+`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_zoom, u_grid, u_move, u_cubic;

`+NOISE+`
void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y;
  vec2 p = st * u_zoom + u_move * u_time * 0.4;
  vec3 colour = vec3(noise(p, u_cubic));
  if (u_grid > 0.5) {
    vec2 f = fract(p);
    vec2 px = vec2(u_zoom / u_resolution.y);          // one pixel, in noise units
    vec2 line = step(f, px * 1.5);                     // cell edges
    colour = mix(colour, vec3(0.95, 0.3, 0.5), max(line.x, line.y) * 0.8);
    vec2 corner = abs(f - floor(f + 0.5));            // distance to nearest corner
    float dot_ = 1.0 - step(5.0 * max(px.x, px.y), length(corner));
    colour = mix(colour, vec3(1.0, 0.85, 0.2), dot_);
  }
  gl_FragColor = vec4(colour, 1.0);
}`,{animate:true,uniforms:{u_zoom:()=>+z.value,u_grid:()=>gr.checked?1:0,u_move:()=>mv.checked?1:0,u_cubic:()=>nb}});
z.oninput=()=>document.getElementById('c9-zv').textContent=z.value;
document.querySelectorAll('.chapter-text [data-nb]').forEach(b=>b.onclick=()=>{nb=+b.dataset.nb;document.querySelectorAll('.chapter-text [data-nb]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}

/* Figure 3: wood */
{
let wd=3;
const fig=glsl('c9-wood',HP+`uniform vec2 u_resolution;
uniform float u_step;   // which construction step
#define PI 3.14159265

`+NOISE+`
mat2 rotate2d(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

// evenly spaced soft stripes, turned by an angle
float stripes(vec2 p, float angle) {
  p = rotate2d(angle) * p * 10.0;
  return smoothstep(-0.2, 1.0, sin(p.x * PI));
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y;
  vec2 p = st * 5.0;
  float v;
  if (u_step < 0.5)      v = st.x / (u_resolution.x / u_resolution.y);
  else if (u_step < 1.5) v = stripes(p * 0.1, 0.0);
  else if (u_step < 2.5) v = stripes(p * 0.1, noise(p, 1.0));
  else {
    v = stripes(p * 0.1, noise(p * vec2(2.0, 0.5), 1.0));   // stretched
    if (u_step > 3.5 && u_step < 4.5) v = 0.5 + 0.5 * sin(v * PI * 3.0);
    if (u_step > 4.5) v = fract(v * 2.0);
  }
  vec3 dark = vec3(0.30, 0.16, 0.07), light = vec3(0.80, 0.56, 0.28);
  gl_FragColor = vec4(mix(dark, light, clamp(v, 0.0, 1.0)), 1.0);
}`,{uniforms:{u_step:()=>wd}});
document.querySelectorAll('.chapter-text [data-wd]').forEach(b=>b.onclick=()=>{wd=+b.dataset.wd;document.querySelectorAll('.chapter-text [data-wd]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));if(fig)fig.redraw();});
}
}
