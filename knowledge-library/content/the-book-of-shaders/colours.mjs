import { arrowDefs, svgTxt, glsl } from '../figures.js';

/* Chapter 4 figures */
{
/* Figure 1: component names and swizzle */
{
let o='';const x0=150,w=110,y0=24;
const rows=[['index','[0]','[1]','[2]','[3]'],['space','.x','.y','.z','.w'],['colour','.r','.g','.b','.a'],['texture','.s','.t','.p','.q']];
rows.forEach((r,j)=>{o+=svgTxt(x0-16,y0+22+j*34,r[0],'el','end');for(let i=0;i<4;i++){o+=`<rect class="nd${j===2?' ce h':''}" x="${x0+i*w}" y="${y0+j*34}" width="${w-8}" height="28" rx="4"/>`+svgTxt(x0+i*w+(w-8)/2,y0+19+j*34,r[i+1],'nl mono');}});
const sw=(x,y,lab,v)=>{let s=svgTxt(x,y-8,lab,'el','start');v.forEach((c,i)=>{s+=`<rect x="${x+i*40}" y="${y}" width="36" height="30" rx="4" fill="${['#e53935','#43a047','#1e88e5'][i]}" opacity="${.25+c*.75}"/>`+svgTxt(x+i*40+18,y+20,c.toFixed(0),'nl');});
  s+=`<rect x="${x+124}" y="${y}" width="30" height="30" rx="15" fill="rgb(${v.map(c=>c*255).join(',')})" stroke="var(--ink)"/>`;return s;};
o+=sw(40,198,'yellow = (1, 1, 0)',[1,1,0])+`<path class="e" marker-end="url(#c4-vec-a)" d="M214,213L262,213"/>`+svgTxt(238,206,'.rbg','nl mono');
o+=sw(276,198,'yellow.rbg: magenta',[1,0,1])+`<path class="e" marker-end="url(#c4-vec-a)" d="M450,213L498,213"/>`+svgTxt(474,206,'.bgb','nl mono');
o+=sw(512,198,'yellow.bgb: green',[0,1,0]);
const sv=document.getElementById('c4-vec');sv.setAttribute('viewBox','0 0 690 244');sv.innerHTML=arrowDefs('c4-vec')+o;
}

/* Figure 2: per-channel gradient */
{
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const on={r:0,g:0,b:0},ca=document.getElementById('c4-ca'),cb=document.getElementById('c4-cb');
const fig=glsl('c4-mix',`uniform vec2 u_resolution;
uniform vec3 u_a, u_b;   // the two colour pickers
uniform vec3 u_shape;    // 1.0 = reshape that channel (the buttons)
#define PI 3.14159265

float line(vec2 st, float v) {
  return smoothstep(v - 0.008, v, st.y) - smoothstep(v, v + 0.008, st.y);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  vec3 t = vec3(st.x);   // how much of colour B, per channel
  t.r = mix(t.r, smoothstep(0.2, 0.8, st.x), u_shape.r);
  t.g = mix(t.g, sin(st.x * PI), u_shape.g);
  t.b = mix(t.b, sqrt(st.x), u_shape.b);
  vec3 colour = mix(u_a, u_b, t);
  colour = mix(colour, vec3(1.0, 0.2, 0.2), line(st, t.r));
  colour = mix(colour, vec3(0.2, 1.0, 0.3), line(st, t.g));
  colour = mix(colour, vec3(0.3, 0.5, 1.0), line(st, t.b));
  gl_FragColor = vec4(colour, 1.0);
}`,{uniforms:{u_a:()=>hex(ca.value),u_b:()=>hex(cb.value),u_shape:()=>[on.r,on.g,on.b]}});
const re=()=>fig&&fig.redraw();ca.oninput=re;cb.oninput=re;
document.querySelectorAll('.chapter-text [data-ch4]').forEach(b=>b.onclick=()=>{const k=b.dataset.ch4;on[k]=1-on[k];b.setAttribute('aria-pressed',on[k]?'true':'false');re();});
}

/* Figure 3: HSB */
{
let lay=1;const sp=document.getElementById('c4-spin'),bo=document.getElementById('c4-boost');
const fig=glsl('c4-hsb',`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_layout;  // 0 = hue x brightness, 1 = wheel
uniform float u_spin;    // turns per second
uniform float u_boost;   // 0 = plain hue, 1 = widen the reds
#define TAU 6.28318531

// hue, saturation, brightness (all 0 to 1) to RGB
vec3 hsb2rgb(vec3 c) {
  vec3 k = mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0);
  vec3 rgb = clamp(abs(k - 3.0) - 1.0, 0.0, 1.0);
  rgb = rgb * rgb * (3.0 - 2.0 * rgb);   // soften the corners
  return c.z * mix(vec3(1.0), rgb, c.y);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  vec3 hsb;
  if (u_layout < 0.5) {
    hsb = vec3(st.x, 1.0, st.y);
  } else {
    vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
    float angle = atan(p.y, p.x);              // -PI to PI
    hsb = vec3(angle / TAU + 0.5, length(p) * 2.2, 1.0);
    if (length(p) > 0.45) hsb.z = 0.0;         // outside the disc
  }
  float h = fract(hsb.x + u_time * u_spin);
  float d = abs(h - 0.5) * 2.0;                // 1 at red, 0 at cyan
  hsb.x = mix(h, 0.5 + sign(h - 0.5) * 0.5 * pow(d, 0.35), u_boost);
  gl_FragColor = vec4(hsb2rgb(clamp(hsb, 0.0, 1.0)), 1.0);
}`,{animate:true,uniforms:{u_layout:()=>lay,u_spin:()=>+sp.value/100,u_boost:()=>+bo.value/100}});
sp.oninput=()=>document.getElementById('c4-spinv').textContent=(+sp.value/100).toFixed(2)+' turns/s';
bo.oninput=()=>document.getElementById('c4-boostv').textContent=(+bo.value/100).toFixed(2);sp.oninput();bo.oninput();
document.querySelectorAll('.chapter-text [data-hl]').forEach(b=>b.onclick=()=>{lay=+b.dataset.hl;document.querySelectorAll('.chapter-text [data-hl]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}
}
