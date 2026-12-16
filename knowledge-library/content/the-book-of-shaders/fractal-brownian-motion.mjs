import { glsl } from '../figures.js';

/* Chapter 10 figures */
{
const fr=x=>x-Math.floor(x);
/* Figure 1: octaves in 1D */
{
let sig=1;const oc=document.getElementById('c10-oct'),ga=document.getElementById('c10-gain');
const rnd=i=>fr(Math.sin(i*17.13+4.1)*24631.71);
const vn=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return (rnd(i)*(1-u)+rnd(i+1)*u)*2-1;};
const draw=()=>{const O=+oc.value,g=+ga.value/100;document.getElementById('c10-octv').textContent=O;document.getElementById('c10-gainv').textContent=g.toFixed(2);
  document.querySelectorAll('.chapter-text [data-sig]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sig===sig?'true':'false'));
  const X0=20,W=640,Y=110,A=95,N=600;let o=`<line class="gr" x1="${X0}" y1="${Y}" x2="${X0+W}" y2="${Y}"/>`;
  const layer=(k,x)=>sig===0?Math.sin(Math.PI*x*Math.pow(2,k))*Math.pow(g,k):vn(x*Math.pow(2,k)*2+k*31.7)*Math.pow(g,k);
  let norm=0;for(let k=0;k<O;k++)norm+=Math.pow(g,k);
  for(let k=0;k<O;k++){let d='';for(let j=0;j<=N;j++){const x=j/N*4;d+=(j?'L':'M')+(X0+j/N*W).toFixed(1)+','+(Y-layer(k,x)*A*0.55).toFixed(1);}o+=`<path class="e" fill="none" data-appearance="blue-stroke" opacity="${(0.75-k*0.07).toFixed(2)}" data-stroke-width="1" d="${d}"/>`;}
  let d='';for(let j=0;j<=N;j++){const x=j/N*4;let s=0;for(let k=0;k<O;k++)s+=layer(k,x);d+=(j?'L':'M')+(X0+j/N*W).toFixed(1)+','+(Y-s/norm*A).toFixed(1);}
  o+=`<path class="e r" fill="none" data-stroke-width="2.6" d="${d}"/>`;
  const sv=document.getElementById('c10-1d');sv.setAttribute('viewBox','0 0 680 220');sv.innerHTML=o;
  document.getElementById('c10-1log').textContent=`${O} octave${O>1?'s':''} of ${sig?'noise':'sine'}: frequencies 1, 2, 4… up to ${Math.pow(2,O-1)}, amplitudes 1, ${g.toFixed(2)}, ${(g*g).toFixed(2)}…; the finest octave contributes ${(Math.pow(g,O-1)/norm*100).toFixed(1)}% of the total height.`;};
oc.oninput=draw;ga.oninput=draw;document.querySelectorAll('.chapter-text [data-sig]').forEach(b=>b.onclick=()=>{sig=+b.dataset.sig;draw();});draw();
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
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1.0, 0.0)), u.x),
             mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), u.x), u.y);
}
`;
/* Figure 2: 2D fBM terrain */
{
const o2=document.getElementById('c10-o2'),g2=document.getElementById('c10-g2'),l2=document.getElementById('c10-l2'),rot=document.getElementById('c10-rot');
const fig=glsl('c10-fbm',HP+`uniform vec2 u_resolution;
uniform float u_octaves, u_gain, u_lacunarity, u_rotate;

`+NOISE+`
float fbm(vec2 p) {
  float sum = 0.0, amp = 0.5, total = 0.0;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);       // about 37 degrees
  for (int i = 0; i < 8; i++) {                 // loops need a fixed bound
    if (float(i) >= u_octaves) break;
    sum += amp * noise(p);
    total += amp;
    p = p * u_lacunarity + vec2(31.4, 17.9);    // next octave
    if (u_rotate > 0.5) p = turn * p;
    amp *= u_gain;
  }
  return sum / total;                           // keep it in 0..1
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y * 3.0;
  float h = fbm(st);
  vec3 sea = mix(vec3(0.05, 0.15, 0.35), vec3(0.15, 0.45, 0.6), smoothstep(0.3, 0.5, h));
  vec3 land = mix(vec3(0.35, 0.55, 0.25), vec3(0.55, 0.45, 0.3), smoothstep(0.55, 0.7, h));
  land = mix(land, vec3(0.95), smoothstep(0.72, 0.78, h));    // snow
  vec3 colour = h < 0.5 ? sea : land;
  gl_FragColor = vec4(colour, 1.0);
}`,{uniforms:{u_octaves:()=>+o2.value,u_gain:()=>+g2.value/100,u_lacunarity:()=>+l2.value/10,u_rotate:()=>rot.checked?1:0}});
const upd=()=>{document.getElementById('c10-o2v').textContent=o2.value;document.getElementById('c10-g2v').textContent=(+g2.value/100).toFixed(2);document.getElementById('c10-l2v').textContent=(+l2.value/10).toFixed(1);if(fig)fig.redraw();};
[o2,g2,l2].forEach(e=>e.oninput=upd);rot.onchange=upd;upd();
}

/* Figure 3: domain warping */
{
let wv=2;const w=document.getElementById('c10-w'),sp=document.getElementById('c10-sp');let t=0,last=performance.now();
glsl('c10-warp',HP+`uniform vec2 u_resolution;
uniform float u_time;     // advanced by the speed slider
uniform float u_warp;     // strength of each warp
uniform float u_levels;   // 0, 1 or 2 warps

`+NOISE+`
float fbm(vec2 p) {
  float sum = 0.0, amp = 0.5;
  mat2 turn = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = turn * p * 2.0 + vec2(31.4, 17.9);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y * 3.0;
  vec2 q = vec2(fbm(st), fbm(st + vec2(5.2, 1.3)));
  vec2 r = vec2(fbm(st + u_warp * 4.0 * q + vec2(1.7, 9.2) + 0.15 * u_time),
                fbm(st + u_warp * 4.0 * q + vec2(8.3, 2.8) + 0.12 * u_time));
  vec2 offset = u_levels < 0.5 ? vec2(0.0)
              : u_levels < 1.5 ? u_warp * 4.0 * q
                               : u_warp * 4.0 * r;
  float f = fbm(st + offset + (u_levels < 0.5 ? 0.1 * u_time : 0.0));
  vec3 colour = mix(vec3(0.12, 0.05, 0.25), vec3(0.85, 0.3, 0.45), clamp(f * f * 3.0, 0.0, 1.0));
  colour = mix(colour, vec3(0.05, 0.35, 0.45), clamp(length(q) * (u_levels > 0.5 ? 0.8 : 0.0), 0.0, 1.0) * 0.6);
  colour = mix(colour, vec3(1.0, 0.85, 0.6), clamp(r.x * r.x * (u_levels > 1.5 ? 1.2 : 0.0), 0.0, 1.0) * 0.7);
  gl_FragColor = vec4(colour * (0.4 + f * 1.2), 1.0);
}`,{animate:true,time:()=>{const n=performance.now();t+=Math.min(0.1,(n-last)/1000)*(+sp.value/10);last=n;return t;},uniforms:{u_warp:()=>+w.value/10,u_levels:()=>wv}});
w.oninput=()=>document.getElementById('c10-wv').textContent=(+w.value/10).toFixed(1);sp.oninput=()=>document.getElementById('c10-spv').textContent=(+sp.value/10).toFixed(1);
document.querySelectorAll('.chapter-text [data-wv]').forEach(b=>b.onclick=()=>{wv=+b.dataset.wv;document.querySelectorAll('.chapter-text [data-wv]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}
}
