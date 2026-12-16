import { drawDiagram, svgTxt, glsl } from '../figures.js';

/* Chapter 2 figures */
{
/* Figure 1: data flow */
drawDiagram('c2-flow',{w:680,h:250,
 groups:[{x:250,y:96,w:420,h:144,label:'GPU: one thread per pixel'}],
 nodes:[{id:'cpu',x:96,y:56,h:44,label:'CPU program\n(JavaScript, C++…)'},
  {id:'u',x:440,y:56,h:36,label:'uniforms: u_time, u_resolution, u_mouse',hl:1},
  {id:'fc',x:96,y:180,h:44,label:'gl_FragCoord\n(this pixel)'},
  {id:'m',x:380,y:180,h:40,label:'main()'},{id:'out',x:576,y:180,h:44,label:'gl_FragColor\n(this pixel)'}],
 edges:[{from:'cpu',fs:'r',to:'u',ts:'l',label:'sets'},{from:'u',fs:'b',to:'m',ts:'t',tO:20,fo:-60,label:'same for all, read-only',ls:'r'},
  {from:'fc',fs:'r',to:'m',ts:'l',label:'different per pixel'},{from:'m',fs:'r',to:'out',ts:'l',r:1}]});

/* Figure 2: hello world */
glsl('c2-hello',`// The smallest shader: every pixel gets the same colour.
void main() {
  // red, green, blue, alpha, each from 0.0 to 1.0
  gl_FragColor = vec4(0.05, 0.65, 0.72, 1.0);
}`);

/* Figure 3: time */
{
const ids=['r','g','b'],sp=()=>ids.map(k=>+document.getElementById('c2-s'+k).value/10);
ids.forEach(k=>{const s=document.getElementById('c2-s'+k);s.oninput=()=>{document.getElementById('c2-s'+k+'v').textContent=(+s.value/10).toFixed(1);};});
glsl('c2-time',`uniform float u_time;   // seconds since start
uniform vec3 u_speed;   // set by the sliders

void main() {
  // sin() swings from -1 to 1; squash it into 0 to 1
  vec3 colour = 0.5 + 0.5 * sin(u_time * u_speed);
  gl_FragColor = vec4(colour, 1.0);
}`,{animate:true,uniforms:{u_speed:sp}});
}

/* Figure 4: coordinates */
glsl('c2-coord',`uniform vec2 u_resolution;  // canvas size in pixels
uniform vec2 u_mouse;       // pointer position in pixels

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;  // 0.0 to 1.0
  vec2 m  = u_mouse / u_resolution;          // same units
  vec3 colour = vec3(st.x, st.y, 0.0);       // x to red, y to green
  float ring = abs(distance(st, m) - 0.1);   // distance from a circle
  colour += 1.0 - smoothstep(0.0, 0.012, ring);
  gl_FragColor = vec4(colour, 1.0);
}`);
{
let o='';const x0=60,y0=30,S=200;
o+=`<rect class="nd" x="${x0}" y="${y0}" width="${S}" height="${S}" rx="2"/>`;
[[0,0,'(0, 0) black','#000'],[1,0,'(1, 0) red','#f00'],[0,1,'(0, 1) green','#0f0'],[1,1,'(1, 1) yellow','#ff0'],[.5,.5,'(0.5, 0.5) olive','#808000']].forEach(([x,y,l,c])=>{
  const X=x0+x*S,Y=y0+(1-y)*S;o+=`<circle cx="${X}" cy="${Y}" r="7" fill="${c}" stroke="var(--ink)" data-stroke-width="1.2"/>`;
  o+=svgTxt(X+(x===1?-12:x===0?12:0),Y+(y===1?-14:y===0?26:-14),l,'el',x===1?'end':x===0?'start':'middle');});
o+=svgTxt(x0+S/2,y0+S+50,'st.x grows to the right →','ix')+svgTxt(x0-14,y0+S/2,'st.y ↑','ix','end');
const sv=document.getElementById('c2-axes');sv.setAttribute('viewBox','0 0 300 300');sv.innerHTML=o;
}
}
