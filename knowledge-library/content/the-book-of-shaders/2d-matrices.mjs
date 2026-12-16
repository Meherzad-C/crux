import { arrowDefs, svgTxt, glsl } from '../figures.js';

/* Chapter 6 figures */
{
/* Figure 1: transform space */
{
let o='';const S=160,Y=22;const P=[20,250,480];
const grid=(x0,tf)=>{let s='';for(let k=0;k<=8;k++){const t=k/8;
  const l1=[tf(t,0),tf(t,1)],l2=[tf(0,t),tf(1,t)];
  [l1,l2].forEach(([a,b])=>s+=`<line class="gr" x1="${x0+a[0]*S}" y1="${Y+S-a[1]*S}" x2="${x0+b[0]*S}" y2="${Y+S-b[1]*S}"/>`);}
  let c='';[[.38,.47,.62,.53],[.47,.38,.53,.62]].forEach(([a,b,cc,d])=>{const q=[tf(a,b),tf(cc,b),tf(cc,d),tf(a,d)];c+=`<path class="fr" d="M${q.map(p=>(x0+p[0]*S).toFixed(1)+','+(Y+S-p[1]*S).toFixed(1)).join('L')}Z"/>`;});
  return s+c;};
const clip=(i)=>`<clipPath id="c6-cl${i}"><rect x="${P[i]}" y="${Y}" width="${S}" height="${S}"/></clipPath>`;
o+='<defs>'+[0,1,2].map(clip).join('')+'</defs>';
const tr=(u,v)=>[u+.18,v+.12],an=.5,ro=(u,v)=>[.5+(u-.5)*Math.cos(an)-(v-.5)*Math.sin(an),.5+(u-.5)*Math.sin(an)+(v-.5)*Math.cos(an)],sc=(u,v)=>[.5+(u-.5)*.55,.5+(v-.5)*.55];
[[tr,'translate: st + offset'],[ro,'rotate: rotation × st'],[sc,'scale: st × 1.8']].forEach(([f,l],i)=>{
  o+=`<rect class="nd ce" x="${P[i]}" y="${Y}" width="${S}" height="${S}" rx="2"/><g clip-path="url(#c6-cl${i})">${grid(P[i],f)}</g>`+svgTxt(P[i]+S/2,Y+S+24,l,'el');});
o+=svgTxt(P[0]+S/2,Y+S+42,'(drawing moves the other way)','ix')+svgTxt(P[2]+S/2,Y+S+42,'(drawing gets smaller)','ix');
const sv=document.getElementById('c6-space');sv.setAttribute('viewBox','0 0 660 230');sv.innerHTML=o;
}

/* Figure 2: matrix playground */
{
let ord=0;const v=k=>+document.getElementById('c6-'+k).value;
const fig=glsl('c6-mat',`uniform vec2 u_resolution;
uniform vec2 u_move;     // translation
uniform float u_angle;   // radians
uniform vec2 u_scale;    // x and y factors
uniform float u_bg;      // 1 = paint st
uniform float u_centre;  // 1 = sandwich between translations
uniform float u_order;   // 0: scale*rotate, 1: rotate*scale

mat2 rotate2d(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }
mat2 scale2d(vec2 s)   { return mat2(s.x, 0.0, 0.0, s.y); }

float box(vec2 st, vec2 size) {
  vec2 lo = 0.5 - size * 0.5;
  vec2 uv = smoothstep(lo, lo + 0.004, st) * smoothstep(lo, lo + 0.004, 1.0 - st);
  return uv.x * uv.y;
}
float cross(vec2 st, float s) {
  return clamp(box(st, vec2(s, s / 4.0)) + box(st, vec2(s / 4.0, s)), 0.0, 1.0);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution.y;            // square units
  st.x -= (u_resolution.x / u_resolution.y - 1.0) * 0.5; // centre the square
  st -= u_move;
  mat2 m = u_order < 0.5 ? scale2d(u_scale) * rotate2d(u_angle)
                         : rotate2d(u_angle) * scale2d(u_scale);
  vec2 c = vec2(0.5) * u_centre;
  st = m * (st - c) + c;                                 // the sandwich
  vec3 colour = u_bg * vec3(fract(st), 0.0) * 0.6;
  colour = mix(colour, vec3(1.0), cross(st, 0.4));
  gl_FragColor = vec4(colour, 1.0);
}`,{uniforms:{u_move:()=>[v('tx')/100,v('ty')/100],u_angle:()=>v('ang')*Math.PI/180,u_scale:()=>[v('sx')/100,v('sy')/100],
 u_bg:()=>document.getElementById('c6-bg').checked?1:0,u_centre:()=>document.getElementById('c6-centre').checked?1:0,u_order:()=>ord}});
const upd=()=>{document.getElementById('c6-angv').textContent=v('ang')+'°';document.getElementById('c6-sxv').textContent=(v('sx')/100).toFixed(2);document.getElementById('c6-syv').textContent=(v('sy')/100).toFixed(2);
  document.querySelectorAll('.chapter-text [data-ord]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ord===ord?'true':'false'));
  const cen=document.getElementById('c6-centre').checked;
  document.getElementById('c6-mlog').textContent=`st moved by (${(-v('tx')/100).toFixed(2)}, ${(-v('ty')/100).toFixed(2)}), then ${ord?'rotate × scale':'scale × rotate'} applied about ${cen?'the centre (0.5, 0.5)':'the origin (0, 0), so the cross pivots on the corner'}. Scale ${(v('sx')/100).toFixed(2)} × ${(v('sy')/100).toFixed(2)} on st draws the cross ${(100/v('sx')).toFixed(2)} × ${(100/v('sy')).toFixed(2)} times its size.`;
  if(fig)fig.redraw();};
['tx','ty','ang','sx','sy','bg','centre'].forEach(k=>{const e=document.getElementById('c6-'+k);e.oninput=upd;e.onchange=upd;});
document.querySelectorAll('.chapter-text [data-ord]').forEach(b=>b.onclick=()=>{ord=+b.dataset.ord;upd();});upd();
}

/* Figure 3: the sandwich */
{
let o='';const S=120,Y=22,P=[20,180,340,500];
const cross=(x0,cx,cy,a)=>{let s='';[[30,7],[7,30]].forEach(([w,h])=>{const pts=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>[cx+u*Math.cos(a)-v*Math.sin(a),cy+u*Math.sin(a)+v*Math.cos(a)]);
  s+=`<path class="fr" d="M${pts.map(p=>(x0+p[0]).toFixed(1)+','+(Y+S-p[1]).toFixed(1)).join('L')}Z"/>`;});return s;};
const ax=(x0,ox,oy)=>`<line class="e" x1="${x0+ox}" y1="${Y+S-oy}" x2="${x0+S}" y2="${Y+S-oy}" marker-end="url(#c6-sw-a)"/><line class="e" x1="${x0+ox}" y1="${Y+S-oy}" x2="${x0+ox}" y2="${Y}" marker-end="url(#c6-sw-a)"/>`;
P.forEach(x=>o+=`<rect class="nd ce" x="${x}" y="${Y}" width="${S}" height="${S}" rx="2"/>`);
o+=ax(P[0],0,0)+cross(P[0],60,60,0)+ax(P[1],60,60)+cross(P[1],60,60,0)+ax(P[2],60,60)+cross(P[2],60,60,.6)+ax(P[3],0,0)+cross(P[3],60,60,.6);
['start: centre at (0.5, 0.5)','st − 0.5: centre at origin','rotate about origin','st + 0.5: back in place'].forEach((l,i)=>o+=svgTxt(P[i]+S/2,Y+S+22,l,'el'));
for(let i=0;i<3;i++)o+=`<path class="e r" marker-end="url(#c6-sw-r)" d="M${P[i]+S+6},${Y+S/2}L${P[i+1]-6},${Y+S/2}"/>`;
const y2=Y+S+44;o+=`<rect class="nd ce" x="${P[0]}" y="${y2}" width="${S}" height="${S}" rx="2"/>`+`<line class="e" x1="${P[0]}" y1="${y2+S}" x2="${P[0]+S}" y2="${y2+S}" marker-end="url(#c6-sw-a)"/><line class="e" x1="${P[0]}" y1="${y2+S}" x2="${P[0]}" y2="${y2}" marker-end="url(#c6-sw-a)"/>`;
{const x0=P[0];let s='';[0,.35,.7].forEach((a,i)=>{[[30,7],[7,30]].forEach(([w,h])=>{const pts=[[-w,-h],[w,-h],[w,h],[-w,h]].map(([u,v])=>[60+u,60+v]).map(([u,v])=>[u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)]);
  s+=`<path class="${i===2?'fr':'fm'}" d="M${pts.map(p=>(x0+p[0]).toFixed(1)+','+(y2+S-p[1]).toFixed(1)).join('L')}Z" opacity="${i===2?1:.55}"/>`;});});o+=`<g clip-path="url(#c6-sclip)">${s}</g>`;}
o+=`<defs><clipPath id="c6-sclip"><rect x="${P[0]}" y="${y2}" width="${S}" height="${S}"/></clipPath></defs>`;
o+=svgTxt(P[0]+S+20,y2+S/2-8,'Without the sandwich, the rotation pivots on the corner (0, 0),','el','start')+svgTxt(P[0]+S+20,y2+S/2+12,'so the cross swings round it and slides off the canvas.','el','start');
const sv=document.getElementById('c6-sandwich');sv.setAttribute('viewBox',`0 0 640 ${y2+S+10}`);sv.innerHTML=arrowDefs('c6-sw')+o;
}

/* Figure 4: YUV */
{
const sy=document.getElementById('c6-y');
const fig=glsl('c6-yuv',`uniform vec2 u_resolution;
uniform float u_y;   // brightness

// YUV to RGB (BT.601). GLSL fills matrices column by column.
const mat3 yuv2rgb = mat3(1.0,      1.0,     1.0,
                          0.0,     -0.39465, 2.03211,
                          1.13983, -0.58060, 0.0);

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  vec2 uv = (st - 0.5) * 1.2;          // -0.6 to 0.6
  vec3 colour = yuv2rgb * vec3(u_y, uv.x, uv.y);
  gl_FragColor = vec4(clamp(colour, 0.0, 1.0), 1.0);
}`,{uniforms:{u_y:()=>+sy.value/100}});
sy.oninput=()=>{document.getElementById('c6-yv').textContent=(+sy.value/100).toFixed(2);if(fig)fig.redraw();};
}
}
