import { svgTxt, glsl } from '../figures.js';

/* Chapter 8 figures */
{
const fr=x=>x-Math.floor(x);
/* Figure 1: shattering a sine */
{
let o='';const W=150,H=100,Y=16,K=[1,10,1000,100000];
K.forEach((k,i)=>{const x0=14+i*164;o+=`<rect class="nd ce" x="${x0}" y="${Y}" width="${W}" height="${H}" rx="3"/>`;
  if(k<1000){let d='';for(let j=0;j<=300;j++){const x=j/300*6.3,y=fr(Math.sin(x)*k);d+=(j&&Math.abs(y-fr(Math.sin((j-1)/300*6.3)*k))<.5?'L':'M')+(x0+j/300*W).toFixed(1)+','+(Y+H-4-y*(H-8)).toFixed(1);}o+=`<path class="e r" fill="none" d="${d}"/>`;}
  else{for(let j=0;j<=150;j++){const x=j/150*6.3,y=fr(Math.sin(x)*k);o+=`<circle class="fr" cx="${(x0+j/150*W).toFixed(1)}" cy="${(Y+H-4-y*(H-8)).toFixed(1)}" r="1.6"/>`;}}
  o+=svgTxt(x0+W/2,Y+H+20,`fract(sin(x) × ${k.toLocaleString('en-US')})`,'el');});
const sv=document.getElementById('c8-shatter');sv.setAttribute('viewBox','0 0 670 146');sv.innerHTML=o;
}

/* Figure 2: distributions */
{
let dist=0;const ks=[1,10,100,1000,10000,100000],sk=document.getElementById('c8-k');
const rnd=(x,k)=>fr(Math.sin(x)*k);
const shape=(x,k)=>{const r=rnd(x,k);return dist===0?r:dist===1?r*r:dist===2?Math.sqrt(r):dist===3?Math.pow(r,3):(r+rnd(x+1000.37,k))/2;};
const names=['rand','rand squared','square root of rand','rand cubed','average of two rands'];
const draw=()=>{const k=ks[+sk.value];document.getElementById('c8-kv').textContent=k.toLocaleString('en-US');
  document.querySelectorAll('.chapter-text [data-dist]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dist===dist?'true':'false'));
  let o='';const X0=20,W=300,Y=20,H=180;
  o+=`<rect class="nd ce" x="${X0}" y="${Y}" width="${W}" height="${H}" rx="3"/>`;
  for(let i=0;i<600;i++){const x=i*0.0105,y=shape(x,k);o+=`<circle class="fr" cx="${(X0+i/600*W).toFixed(1)}" cy="${(Y+H-3-y*(H-6)).toFixed(1)}" r="1.3"/>`;}
  o+=svgTxt(X0+W/2,Y+H+22,'600 values in a row','el');
  const B=20,cnt=new Array(B).fill(0),N=20000;for(let i=0;i<N;i++){const v=shape(i*0.731+0.1,k);cnt[Math.min(B-1,Math.floor(v*B))]++;}
  const mx=Math.max(...cnt),X1=360,W1=300;o+=`<rect class="nd ce" x="${X1}" y="${Y}" width="${W1}" height="${H}" rx="3"/>`;
  cnt.forEach((c,i)=>{const h=c/mx*(H-14);o+=`<rect class="fb" x="${(X1+4+i*(W1-8)/B).toFixed(1)}" y="${(Y+H-h).toFixed(1)}" width="${((W1-8)/B-2).toFixed(1)}" height="${h.toFixed(1)}"/>`;});
  o+=`<line class="e" stroke-dasharray="4 3" x1="${X1}" y1="${Y+H-(N/B)/mx*(H-14)}" x2="${X1+W1}" y2="${Y+H-(N/B)/mx*(H-14)}"/>`;
  o+=svgTxt(X1+4,Y+H+16,'0','ix','start')+svgTxt(X1+W1-4,Y+H+16,'1','ix','end')+svgTxt(X1+W1/2,Y+H+22,'histogram of 20,000 values (dashed: perfectly even)','el');
  const sv=document.getElementById('c8-hist');sv.setAttribute('viewBox','0 0 680 230');sv.innerHTML=o;
  const lo=cnt.slice(0,5).reduce((a,b)=>a+b,0)/N,hi=cnt.slice(15).reduce((a,b)=>a+b,0)/N;
  document.getElementById('c8-hlog').textContent=`${names[dist]} with multiplier ${k.toLocaleString('en-US')}: ${(lo*100).toFixed(1)}% of values fall below 0.25 and ${(hi*100).toFixed(1)}% above 0.75 (an even spread gives 25% each).`;};
document.querySelectorAll('.chapter-text [data-dist]').forEach(b=>b.onclick=()=>{dist=+b.dataset.dist;draw();});sk.oninput=draw;draw();
}

const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
/* Figure 3: random cells */
{
let ru=2;const n=document.getElementById('c8-n'),seed=document.getElementById('c8-seed'),sc=document.getElementById('c8-scroll');
const fig=glsl('c8-cells',HP+`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_n, u_use, u_seed, u_scroll;

// my own pseudo-random: collapse to one number, then shatter a sine
float random(vec2 p) {
  return fract(sin(dot(p, vec2(17.13, 61.79))) * 24631.71);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y * u_n;
  st.x += u_scroll * u_time;
  vec2 ipos = floor(st);              // which cell
  vec2 fpos = fract(st);              // where in the cell
  float r = random(ipos + u_seed * 13.7);
  float v;
  if (u_use < 0.5) v = random(gl_FragCoord.xy + u_seed);  // per pixel
  else if (u_use < 1.5) v = r;                           // per cell
  else {
    if (r > 0.5) fpos.x = 1.0 - fpos.x;                  // flip the tile
    if (u_use < 2.5) {
      v = 1.0 - smoothstep(0.06, 0.12, abs(fpos.x - fpos.y));   // diagonal
    } else {
      float a = abs(length(fpos) - 0.5);                  // two arcs
      float b = abs(length(fpos - 1.0) - 0.5);
      v = 1.0 - smoothstep(0.08, 0.13, min(a, b));
    }
  }
  gl_FragColor = vec4(mix(vec3(0.08, 0.07, 0.2), vec3(0.95, 0.85, 1.0), v), 1.0);
}`,{animate:true,uniforms:{u_n:()=>+n.value,u_use:()=>ru,u_seed:()=>+seed.value,u_scroll:()=>sc.checked?1:0}});
n.oninput=()=>document.getElementById('c8-nv').textContent=n.value;seed.oninput=()=>document.getElementById('c8-seedv').textContent=seed.value;
document.querySelectorAll('.chapter-text [data-ru]').forEach(b=>b.onclick=()=>{ru=+b.dataset.ru;document.querySelectorAll('.chapter-text [data-ru]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}

/* Figure 4: Ikeda rows */
{
const th=document.getElementById('c8-th'),rows=document.getElementById('c8-rows');
glsl('c8-ikeda',HP+`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_threshold;
uniform float u_rows;

float random(vec2 p) {
  return fract(sin(dot(p, vec2(17.13, 61.79))) * 24631.71);
}
float random(float x) { return random(vec2(x, 3.1)); }

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  float row = floor(st.y * u_rows);
  float dir = random(row) > 0.5 ? 1.0 : -1.0;            // left or right
  float speed = 4.0 + 30.0 * random(row + 7.0);
  // distance travelled when speed swings by +-40%: the integral of
  // speed * (0.6 + 0.4 sin(0.7 t + row))
  float travelled = speed * (0.6 * u_time - 0.4 / 0.7 * cos(0.7 * u_time + row));
  float cells = 30.0 + floor(random(row + 3.0) * 90.0);   // cell size per row
  float x = st.x * cells + dir * travelled;
  float v = step(u_threshold, random(vec2(floor(x), row)));
  float gap = step(0.12, fract(st.y * u_rows));           // thin row gaps
  gl_FragColor = vec4(vec3(v * gap), 1.0);
}`,{animate:true,uniforms:{u_threshold:()=>+th.value/100,u_rows:()=>+rows.value}});
th.oninput=()=>document.getElementById('c8-thv').textContent=(+th.value/100).toFixed(2);rows.oninput=()=>document.getElementById('c8-rowsv').textContent=rows.value;
}
}
