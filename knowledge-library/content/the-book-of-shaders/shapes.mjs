import { svgTxt, glsl } from '../figures.js';

/* Chapter 5 figures */
{
/* Figure 1: four inside tests */
{
let o='';const S=130,Y=20;const P=[18,186,354,522];
P.forEach(x=>o+=`<rect class="nd ce" x="${x}" y="${Y}" width="${S}" height="${S}" rx="4"/>`);
{const x=P[0],m=20;o+=`<rect class="fr" x="${x+m}" y="${Y+m}" width="${S-2*m}" height="${S-2*m}" opacity=".85"/>`;
 [[x+m,Y,x+m,Y+S],[x+S-m,Y,x+S-m,Y+S],[x,Y+m,x+S,Y+m],[x,Y+S-m,x+S,Y+S-m]].forEach(([a,b,c,d])=>o+=`<line class="e" stroke-dasharray="4 3" x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`);}
{const cx=P[1]+S/2,cy=Y+S/2;o+=`<circle class="fr" cx="${cx}" cy="${cy}" r="42" opacity=".85"/><circle class="fk" cx="${cx}" cy="${cy}" r="3.5"/><line class="e" x1="${cx}" y1="${cy}" x2="${cx+42}" y2="${cy}"/>`+svgTxt(cx+21,cy-7,'r','nl');}
{const cx=P[2]+S/2,cy=Y+S/2;for(let k=8;k>=1;k--)o+=`<rect x="${cx-12-k*6.5}" y="${cy-12-k*6.5}" width="${24+k*13}" height="${24+k*13}" rx="${k*6.5}" fill="none" class="e${k===4?' r':''}" ${k===4?'data-stroke-width="3"':'opacity=".55"'}/>`;
 o+=`<rect class="fk" x="${cx-12}" y="${cy-12}" width="24" height="24"/>`;}
{const cx=P[3]+S/2,cy=Y+S/2;let d='';for(let k=0;k<=180;k++){const a=k/180*2*Math.PI,r=34+20*Math.abs(Math.cos(2.5*a));d+=(k?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+','+(cy-r*Math.sin(a)).toFixed(1);}o+=`<path class="fr" d="${d}Z" opacity=".85"/>`;}
['step × step × step × step','distance < r','distance field, cut','r < f(angle)'].forEach((l,i)=>o+=svgTxt(P[i]+S/2,Y+S+24,l,'el'));
const sv=document.getElementById('c5-four');sv.setAttribute('viewBox','0 0 670 184');sv.innerHTML=o;
}

/* Figure 2: rectangle */
{
let view=0;const g=k=>+document.getElementById('c5-'+k).value/100;
const fig=glsl('c5-rect',`uniform vec2 u_resolution;
uniform vec4 u_edges;  // left, bottom, right, top margins
uniform float u_soft;  // 0 = hard step
uniform float u_view;  // 1 = show each test

float edge(float m, float x) {
  return u_soft > 0.0 ? smoothstep(m - u_soft, m + u_soft, x) : step(m, x);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  float l = edge(u_edges.x, st.x);
  float b = edge(u_edges.y, st.y);
  float r = edge(u_edges.z, 1.0 - st.x);  // flipped coordinates
  float t = edge(u_edges.w, 1.0 - st.y);
  vec3 colour = vec3(l * b * r * t);      // multiplication = AND
  if (u_view > 0.5) {
    colour = vec3(0.9);
    colour = mix(colour, vec3(0.85, 0.2, 0.4), (1.0 - l) * 0.6);
    colour = mix(colour, vec3(0.1, 0.5, 0.6), (1.0 - b) * 0.6);
    colour = mix(colour, vec3(0.95, 0.6, 0.1), (1.0 - r) * 0.6);
    colour = mix(colour, vec3(0.3, 0.2, 0.7), (1.0 - t) * 0.6);
  }
  gl_FragColor = vec4(colour, 1.0);
}`,{uniforms:{u_edges:()=>['l','b','r','t'].map(g),u_soft:()=>g('soft')/2,u_view:()=>view}});
const upd=()=>{const [l,b,r,t]=['l','b','r','t'].map(g);
  document.getElementById('c5-rlog').textContent=`Inside when st.x ≥ ${l.toFixed(2)} and st.y ≥ ${b.toFixed(2)} and 1 − st.x ≥ ${r.toFixed(2)} and 1 − st.y ≥ ${t.toFixed(2)}: a rectangle ${Math.max(0,1-l-r).toFixed(2)} wide and ${Math.max(0,1-b-t).toFixed(2)} tall (in normalised units).`;
  document.querySelectorAll('.chapter-text [data-rv]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.rv===view?'true':'false'));if(fig)fig.redraw();};
['l','b','r','t','soft'].forEach(k=>document.getElementById('c5-'+k).oninput=upd);
document.querySelectorAll('.chapter-text [data-rv]').forEach(x=>x.onclick=()=>{view=+x.dataset.rv;upd();});upd();
}

/* Figure 3: distance fields */
{
let df=0,dv=0;const cut=document.getElementById('c5-cut');
const fig=glsl('c5-df',`uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_field;  // which distance field
uniform float u_draw;   // how to draw it
uniform float u_cut;    // where to cut

void main() {
  // origin in the middle, -1 to 1 vertically, aspect corrected
  vec2 p = (2.0 * gl_FragCoord.xy - u_resolution) / u_resolution.y;
  vec2 m = (2.0 * u_mouse - u_resolution) / u_resolution.y;
  float d;
  if (u_field < 0.5)      d = length(p);
  else if (u_field < 1.5) d = length(abs(p) - 0.3);              // mirrored
  else if (u_field < 2.5) d = length(max(abs(p) - vec2(0.6, 0.3), 0.0));
  else if (u_field < 3.5) d = min(length(p + vec2(0.35, 0.0)), length(p - m));
  else                    d = max(length(p + vec2(0.35, 0.0)), length(p - m));

  vec3 colour;
  if (u_draw < 0.5)      colour = vec3(fract(d * 10.0));          // contours
  else if (u_draw < 1.5) colour = vec3(1.0 - step(u_cut, d));     // fill
  else if (u_draw < 2.5) colour = vec3(step(u_cut, d) * step(d, u_cut + 0.06));
  else colour = vec3(smoothstep(u_cut - 0.15, u_cut, d) * smoothstep(u_cut + 0.15, u_cut, d));
  colour *= vec3(0.55, 0.9, 1.0);
  gl_FragColor = vec4(colour, 1.0);
}`,{uniforms:{u_field:()=>df,u_draw:()=>dv,u_cut:()=>+cut.value/100}});
const upd=()=>{document.getElementById('c5-cutv').textContent=(+cut.value/100).toFixed(2);
  document.querySelectorAll('.chapter-text [data-df]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.df===df?'true':'false'));
  document.querySelectorAll('.chapter-text [data-dv]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.dv===dv?'true':'false'));if(fig)fig.redraw();};
cut.oninput=upd;document.querySelectorAll('.chapter-text [data-df]').forEach(x=>x.onclick=()=>{df=+x.dataset.df;upd();});
document.querySelectorAll('.chapter-text [data-dv]').forEach(x=>x.onclick=()=>{dv=+x.dataset.dv;upd();});upd();
}

/* Figure 4: polar shapes and polygons */
{
let ps=0;const n=document.getElementById('c5-n'),rot=document.getElementById('c5-rot');
const fig=glsl('c5-polar',`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_shape;  // which function
uniform float u_sides;  // polygon sides
uniform float u_spin;   // 1 = rotate
#define PI 3.14159265
#define TAU 6.28318531

void main() {
  vec2 p = (2.0 * gl_FragCoord.xy - u_resolution) / u_resolution.y;
  float r = length(p);
  float a = atan(p.y, p.x) + u_time * 0.5 * u_spin;
  float inside;
  if (u_shape < 3.5) {
    float f;
    if (u_shape < 0.5)      f = cos(a * 3.0);
    else if (u_shape < 1.5) f = abs(cos(a * 3.0));
    else if (u_shape < 2.5) f = abs(cos(a * 2.5)) * 0.5 + 0.3;
    else f = smoothstep(-0.4, 1.0, cos(a * 10.0)) * 0.15 + 0.6 - 0.25 * step(r, 0.25);
    f *= 0.9;
    inside = 1.0 - smoothstep(f, f + 0.01, r);
  } else {
    float sector = TAU / u_sides;
    float centre = floor(0.5 + a / sector) * sector;  // nearest sector middle
    float d = cos(centre - a) * r;                    // distance to its edge
    inside = 1.0 - smoothstep(0.6, 0.61, d);
  }
  vec3 colour = mix(vec3(0.07, 0.07, 0.15), vec3(0.95, 0.35, 0.55), inside);
  gl_FragColor = vec4(colour, 1.0);
}`,{animate:true,uniforms:{u_shape:()=>ps,u_sides:()=>+n.value,u_spin:()=>rot.checked?1:0}});
n.oninput=()=>{document.getElementById('c5-nv').textContent=n.value;ps=4;document.querySelectorAll('.chapter-text [data-ps]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.ps===ps?'true':'false'));};
document.querySelectorAll('.chapter-text [data-ps]').forEach(x=>x.onclick=()=>{ps=+x.dataset.ps;document.querySelectorAll('.chapter-text [data-ps]').forEach(y=>y.setAttribute('aria-pressed',y===x?'true':'false'));});
}
}
