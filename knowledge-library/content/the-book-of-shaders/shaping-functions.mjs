import { svgTxt, glsl } from '../figures.js';

/* Chapter 3 figures */
{
/* Figure 1: gallery of shaping functions */
{
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const F=[['y = x',x=>x],['y = pow(x, 5)',x=>Math.pow(x,5)],['y = step(0.5, x)',x=>x<0.5?0:1],['smoothstep\n(0.1, 0.9, x)',x=>sm(.1,.9,x)],['bump: two\nsmoothsteps',x=>sm(.2,.5,x)-sm(.5,.8,x)],['0.5 + 0.5 sin(4πx)',x=>.5+.5*Math.sin(4*Math.PI*x)]];
let o='';const W=96,H=84;
F.forEach(([l,f],i)=>{const x0=14+i*112,y0=16;o+=`<rect class="nd ce" x="${x0}" y="${y0}" width="${W}" height="${H}" rx="4"/>`;
  let d='';for(let k=0;k<=96;k++){const x=k/96,y=f(x);d+=(k?'L':'M')+(x0+x*W).toFixed(1)+','+(y0+H-y*H).toFixed(1);}
  o+=`<path class="e r" d="${d}" fill="none" data-stroke-width="2"/>`+svgTxt(x0+W/2,y0+H+(l.includes('\n')?26:20),l,'el');});
const sv=document.getElementById('c3-gallery');sv.setAttribute('viewBox','0 0 680 146');sv.innerHTML=o;
}

/* Figure 2: the fence */
{
let mode=0;const sk=document.getElementById('c3-k');sk.value=80;
const names=['pow(x, k)','step(edge, x)','smoothstep(0.5 − w, 0.5 + w, x)','bump of half-width w','0.5 + 0.5 sin(2π f x + time)','abs(sin(π f x + time))','fract(f x)'];
const par=()=>{const p=+sk.value/100;return mode===0?['k',0.02*Math.pow(1000,p)]:mode===1?['edge',p]:mode<4?['w',Math.max(.001,p*.5)]:['f',1+p*9];};
const upd=()=>{const [n,v]=par();document.getElementById('c3-kv').textContent=`${n} = ${v.toFixed(2)}`;
  document.querySelectorAll('.chapter-text [data-sf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sf===mode?'true':'false'));
  document.getElementById('c3-flog').textContent=`Showing y = ${names[mode]} with ${n} = ${v.toFixed(2)}.`+(mode===0&&Math.abs(v-1)<0.05?' With k = 1 the line is straight: linear interpolation.':'');if(fig)fig.redraw();};
const fig=glsl('c3-fence',`uniform vec2 u_resolution;
uniform float u_time;
uniform float u_mode;   // which function (the buttons)
uniform float u_k;      // its parameter (the slider), 0 to 1
#define PI 3.14159265

float shape(float x) {
  if (u_mode < 0.5) return pow(x, 0.02 * pow(1000.0, u_k));
  if (u_mode < 1.5) return step(u_k, x);
  float w = max(0.001, u_k * 0.5);
  if (u_mode < 2.5) return smoothstep(0.5 - w, 0.5 + w, x);
  if (u_mode < 3.5) return smoothstep(0.5 - w, 0.5, x) - smoothstep(0.5, 0.5 + w, x);
  float f = 1.0 + u_k * 9.0;
  if (u_mode < 4.5) return 0.5 + 0.5 * sin(2.0 * PI * f * x + u_time);
  if (u_mode < 5.5) return abs(sin(PI * f * x + u_time));
  return fract(f * x);
}

// a thin band around y = v, made of two smoothsteps
float plot(vec2 st, float v) {
  return smoothstep(v - 0.015, v, st.y) - smoothstep(v, v + 0.015, st.y);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  float y = shape(st.x);
  vec3 colour = vec3(y);                                  // value as brightness
  colour = mix(colour, vec3(0.1, 0.9, 0.4), plot(st, y)); // value as a line
  gl_FragColor = vec4(colour, 1.0);
}`,{animate:true,uniforms:{u_mode:()=>mode,u_k:()=>+sk.value/100}});
document.querySelectorAll('.chapter-text [data-sf]').forEach(b=>b.onclick=()=>{mode=+b.dataset.sf;sk.value=mode===0?80:50;upd();});
sk.oninput=upd;upd();
}

/* Figure 3: unit circle and sine */
{
const sa=document.getElementById('c3-ang');
const draw=()=>{
  const a=+sa.value/100,cx=130,cy=130,R=90,px=cx+R*Math.cos(a),py=cy-R*Math.sin(a),X0=270,W=380,X=t=>X0+t/(2*Math.PI)*W;
  document.getElementById('c3-angv').textContent=a.toFixed(2)+' rad';
  let o=`<line class="gr" x1="${cx-R-14}" y1="${cy}" x2="${cx+R+14}" y2="${cy}"/><line class="gr" x1="${cx}" y1="${cy-R-14}" x2="${cx}" y2="${cy+R+14}"/>`;
  o+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" class="e"/>`;
  o+=`<path class="e r" d="M${cx+24},${cy}A24,24 0 ${a>Math.PI?1:0} 0 ${cx+24*Math.cos(a)},${cy-24*Math.sin(a)}" fill="none"/>`;
  o+=`<line class="e" x1="${cx}" y1="${cy}" x2="${px}" y2="${py}"/>`;
  o+=`<line class="e" data-appearance="blue-stroke" stroke-dasharray="4 3" x1="${px}" y1="${py}" x2="${px}" y2="${cy}"/><line class="e" data-appearance="blue-stroke" stroke-width="3" x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}"/>`;
  o+=`<line class="e r" stroke-dasharray="4 3" x1="${px}" y1="${py}" x2="${X(a)}" y2="${py}"/>`;
  o+=`<line class="gr" x1="${X0}" y1="${cy}" x2="${X0+W}" y2="${cy}"/>`;
  let d='';for(let k=0;k<=120;k++){const t=k/120*2*Math.PI;d+=(k?'L':'M')+X(t).toFixed(1)+','+(cy-R*Math.sin(t)).toFixed(1);}
  o+=`<path class="e r" d="${d}" fill="none"/><circle class="fr" cx="${X(a)}" cy="${py}" r="5"/><circle class="fk" cx="${px}" cy="${py}" r="5"/>`;
  [['0',0],['π',Math.PI],['2π',2*Math.PI]].forEach(([l,t])=>o+=svgTxt(X(t),cy+R+30,l,'ix'));
  o+=svgTxt(X0+W,cy-R-8,'sin(angle)','el r','end')+svgTxt(cx,cy+R+46,`cos = ${Math.cos(a).toFixed(2)} (blue), sin = ${Math.sin(a).toFixed(2)}`,'el');
  const sv=document.getElementById('c3-circle');sv.setAttribute('viewBox','0 0 680 286');sv.innerHTML=o;
  document.getElementById('c3-clog').textContent=`At ${a.toFixed(2)} radians the point sits at x = cos = ${Math.cos(a).toFixed(2)}, y = sin = ${Math.sin(a).toFixed(2)}.`;
};
sa.oninput=draw;draw();
}
}
