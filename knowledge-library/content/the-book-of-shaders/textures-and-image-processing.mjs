import { arrowDefs, svgTxt, glsl } from '../figures.js';

/* Chapter 11 figures */
{
/* Figure 1: texture pipeline */
{
let o='';
o+=`<rect class="grp" x="10" y="14" width="210" height="196" rx="10"/>`+svgTxt(24,36,'CPU','gl','start');
o+=`<rect class="grp" x="250" y="14" width="420" height="196" rx="10"/>`+svgTxt(264,36,'GPU','gl','start');
for(let i=0;i<8;i++)o+=`<rect class="nd ce" x="${26+i*23}" y="56" width="20" height="20" rx="2"/>`+svgTxt(36+i*23,70,[23,87,140,201,255,180,96,40][i],'ix');
o+=svgTxt(115,96,'image file: an array of bytes','el');
o+=`<rect class="nd ce h" x="40" y="120" width="150" height="40" rx="6"/>`+svgTxt(115,145,'upload once','nl');
o+=`<path class="e r" marker-end="url(#c11-tx-r)" d="M190,140L282,140"/>`+svgTxt(236,132,'bind','ix');
o+=`<rect class="nd ce h" x="284" y="116" width="150" height="48" rx="6"/>`+svgTxt(359,136,'uniform sampler2D','nl')+svgTxt(359,154,'u_tex','nl mono');
o+=`<path class="e" marker-end="url(#c11-tx-a)" d="M434,140L470,140"/>`;
const gx=480,gy=60,gs=34,cols=[['#2a5d8f','#3f7fb5','#e8e2c8'],['#1f4a73','#2f6aa0','#d8d2b8'],['#16385a','#25578a','#3f7fb5']];
for(let j=0;j<3;j++)for(let i=0;i<3;i++)o+=`<rect x="${gx+i*gs}" y="${gy+j*gs}" width="${gs}" height="${gs}" fill="${cols[j][i]}" stroke="var(--panel)" data-stroke-width="1.5"/>`;
o+=`<circle class="fr" cx="${gx+1.5*gs+8}" cy="${gy+1.2*gs}" r="6"/>`+svgTxt(gx+1.5*gs+8,gy+3*gs+20,'texture2D(u_tex, st) → vec4','el r');
o+=svgTxt(gx+1.5*gs+8,gy+3*gs+40,'between texels: a smooth blend','ix');
o+=svgTxt(359,186,'st runs 0 to 1 across the image','ix');
const sv=document.getElementById('c11-tex');sv.setAttribute('viewBox','0 0 680 224');sv.innerHTML=arrowDefs('c11-tx')+o;
}

/* The page's own images */
const waveImg=(()=>{let c=null;return()=>{if(c)return c;c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const sky=g.createLinearGradient(0,0,0,256);sky.addColorStop(0,'#f3e6c4');sky.addColorStop(1,'#d9c9a0');g.fillStyle=sky;g.fillRect(0,0,256,256);
  g.fillStyle='#4a6a8a';g.beginPath();g.moveTo(140,170);g.lineTo(178,118);g.lineTo(216,170);g.fill();
  g.fillStyle='#fbf7ec';g.beginPath();g.moveTo(178,118);g.lineTo(166,134);g.lineTo(172,131);g.lineTo(178,137);g.lineTo(184,131);g.lineTo(190,134);g.fill();
  g.fillStyle='#c0392b';g.beginPath();g.arc(60,52,16,0,7);g.fill();
  const wave=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x-r*1.6,256);g.quadraticCurveTo(x-r*1.4,y,x,y-r*0.2);g.quadraticCurveTo(x+r*0.9,y-r*0.3,x+r,y+r*0.35);g.quadraticCurveTo(x+r*0.5,y+r*0.1,x+r*0.3,y+r*0.5);g.quadraticCurveTo(x+r*0.8,y+r,x+r*1.8,256);g.fill();
    g.fillStyle='#fbf7ec';for(let k=0;k<14;k++){const a=-1.7+k*0.2;g.beginPath();g.arc(x+Math.cos(a)*r*0.95,y+r*0.25+Math.sin(a)*r*0.6,3.2,0,7);g.fill();}};
  wave(70,120,70,'#1d3f66');wave(190,180,45,'#2b5c8c');
  g.fillStyle='#163252';g.fillRect(0,224,256,32);g.strokeStyle='#e9e4d0';g.lineWidth=2;for(let k=0;k<9;k++){g.beginPath();g.arc(k*32+10,236,10,Math.PI,0);g.stroke();}
  return c;};})();
const spriteImg=(()=>{let c=null;return()=>{if(c)return c;c=document.createElement('canvas');c.width=640;c.height=512;const g=c.getContext('2d');
  for(let n=0;n<20;n++){const col=n%5,row=Math.floor(n/5),x0=col*128,y0=row*128,t=n/20;
    g.fillStyle=(col+row)%2?'#efe7d6':'#e6dcc6';g.fillRect(x0,y0,128,128);g.fillStyle='#8a7a5c';g.fillRect(x0,y0+108,128,4);
    const h=Math.abs(Math.sin(t*Math.PI)),y=104-h*74,sq=h<0.15?1-(0.15-h)*2.2:1,rx=16/Math.sqrt(sq)*1,ry=16*sq;
    g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.ellipse(x0+64,y0+110,14*(1-h*0.5)+4,3,0,0,7);g.fill();
    g.fillStyle='#c2185b';g.beginPath();g.ellipse(x0+64,y0+y+16-ry,rx,ry,0,0,7);g.fill();
    g.fillStyle='#ffffff99';g.beginPath();g.ellipse(x0+58,y0+y+10-ry,4,3,0,0,7);g.fill();
    g.fillStyle='#5a4c33';g.font='bold 14px sans-serif';g.fillText(String(n+1),x0+6,y0+18);}
  return c;};})();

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
/* Figure 2: texture as fabric */
{
const sc=document.getElementById('c11-sc'),rot=document.getElementById('c11-rot'),nw=document.getElementById('c11-nw'),wr=document.getElementById('c11-wrap'),px=document.getElementById('c11-pix');
glsl('c11-fab',HP+`uniform vec2 u_resolution;
uniform float u_time;
uniform sampler2D u_tex;   // the picture, 256 x 256 texels
uniform float u_scale, u_angle, u_warp, u_wrap, u_grid;

`+NOISE+`
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;  // centred
  p = mat2(cos(u_angle), sin(u_angle), -sin(u_angle), cos(u_angle)) * p;
  vec2 uv = p * u_scale + 0.5;                       // back to 0..1
  uv += u_warp * 0.15 * (vec2(noise(uv * 4.0 + u_time * 0.4),
                              noise(uv * 4.0 + vec2(5.2, 1.3) - u_time * 0.4)) - 0.5);
  uv = u_wrap > 0.5 ? fract(uv) : clamp(uv, 0.0, 1.0);
  vec4 colour = texture2D(u_tex, uv);
  if (u_grid > 0.5) {
    vec2 t = fract(uv * 256.0);                      // position inside a texel
    float edge = step(0.92, max(t.x, t.y));
    colour.rgb = mix(colour.rgb, vec3(0.0), edge * 0.5);
  }
  gl_FragColor = colour;
}`,{animate:true,texture:waveImg,uniforms:{u_scale:()=>100/ +sc.value,u_angle:()=>+rot.value*Math.PI/180,u_warp:()=>+nw.value/100,u_wrap:()=>wr.checked?1:0,u_grid:()=>px.checked?1:0}});
sc.oninput=()=>document.getElementById('c11-scv').textContent=(+sc.value/100).toFixed(2);rot.oninput=()=>document.getElementById('c11-rotv').textContent=rot.value+'°';nw.oninput=()=>document.getElementById('c11-nwv').textContent=(+nw.value/100).toFixed(2);
}

/* Figure 3: sprite sheet */
{
let sp=1;const fps=document.getElementById('c11-fps');
glsl('c11-sprite',HP+`uniform vec2 u_resolution;
uniform float u_time;
uniform sampler2D u_tex;   // 5 columns x 4 rows of frames
uniform float u_fps, u_view;
#define TAU 6.28318531

// texture coordinates of point st (0..1) inside frame n
vec2 frameUV(vec2 st, float n) {
  float col = mod(n, 5.0);
  float row = floor(n / 5.0);                 // row 0 is the top of the sheet
  return (st + vec2(col, 3.0 - row)) / vec2(5.0, 4.0);
}

void main() {
  float n = mod(floor(u_time * u_fps), 20.0);   // current frame
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  vec3 colour = vec3(0.1, 0.09, 0.2);
  if (u_view < 0.5) {                           // whole sheet, aspect 5:4
    vec2 uv = p / vec2(1.17, 0.94) + 0.5;
    if (all(greaterThan(uv, vec2(0.0))) && all(lessThan(uv, vec2(1.0)))) {
      colour = texture2D(u_tex, uv).rgb;
      vec2 cell = floor(uv * vec2(5.0, 4.0));
      vec2 f = fract(uv * vec2(5.0, 4.0));
      bool current = cell.x == mod(n, 5.0) && cell.y == 3.0 - floor(n / 5.0);
      float border = step(0.95, max(max(f.x, f.y), max(1.0 - f.x, 1.0 - f.y)));
      if (current) colour = mix(colour, vec3(0.1, 0.6, 0.7), border);
    }
  } else if (u_view < 1.5) {                    // one frame, centred
    vec2 st = p / 0.9 + 0.5;
    if (all(greaterThan(st, vec2(0.0))) && all(lessThan(st, vec2(1.0))))
      colour = texture2D(u_tex, frameUV(st, n)).rgb;
  } else {                                      // kaleidoscope
    float a = atan(p.y, p.x), r = length(p);
    float wedge = TAU / 8.0;
    a = abs(mod(a, wedge) - wedge * 0.5);       // fold into a mirrored wedge
    vec2 st = vec2(cos(a), sin(a)) * r * 1.4 + vec2(0.2, 0.25);
    colour = texture2D(u_tex, frameUV(fract(st), n)).rgb;
  }
  gl_FragColor = vec4(colour, 1.0);
}`,{animate:true,texture:spriteImg,uniforms:{u_fps:()=>+fps.value,u_view:()=>sp}});
fps.oninput=()=>document.getElementById('c11-fpsv').textContent=fps.value;
document.querySelectorAll('.chapter-text [data-sp]').forEach(b=>b.onclick=()=>{sp=+b.dataset.sp;document.querySelectorAll('.chapter-text [data-sp]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));});
}

/* Figure 4: blend modes */
{
let bl=4;const split=document.getElementById('c11-split');
const names=['A only','1 − A','A + B','|A − B|','A × B','1 − (1 − A)(1 − B)','A < 0.5 ? 2AB : 1 − 2(1 − A)(1 − B)','max(A, B)','min(A, B)','A + B − 2AB'];
const fig=glsl('c11-blend',`uniform vec2 u_resolution;
uniform sampler2D u_tex;   // image A
uniform float u_mode, u_split;

vec3 imageB(vec2 p) {      // a second picture: soft coloured rings
  float d = length(p - vec2(0.35, 0.6));
  return mix(vec3(0.6), 0.5 + 0.5 * cos(d * 7.0 + vec3(0.0, 2.1, 4.2)), 0.6);
}

void main() {
  vec2 st = gl_FragCoord.xy / u_resolution;
  vec2 uv = vec2((st.x - 0.5) * u_resolution.x / u_resolution.y + 0.5, st.y);
  vec3 a = texture2D(u_tex, fract(uv)).rgb;
  vec3 b = imageB(uv);
  vec3 c = a;
  if      (u_mode < 0.5) c = a;
  else if (u_mode < 1.5) c = 1.0 - a;                          // invert
  else if (u_mode < 2.5) c = min(a + b, 1.0);                   // add
  else if (u_mode < 3.5) c = abs(a - b);                        // difference
  else if (u_mode < 4.5) c = a * b;                             // multiply
  else if (u_mode < 5.5) c = 1.0 - (1.0 - a) * (1.0 - b);       // screen
  else if (u_mode < 6.5) c = mix(2.0 * a * b, 1.0 - 2.0 * (1.0 - a) * (1.0 - b), step(0.5, a)); // overlay
  else if (u_mode < 7.5) c = max(a, b);                         // lighten
  else if (u_mode < 8.5) c = min(a, b);                         // darken
  else c = a + b - 2.0 * a * b;                                 // exclusion
  vec3 colour = st.x < u_split ? a : c;
  colour = mix(colour, vec3(1.0), step(abs(st.x - u_split), 0.002));
  gl_FragColor = vec4(colour, 1.0);
}`,{texture:waveImg,uniforms:{u_mode:()=>bl,u_split:()=>+split.value/100}});
const upd=()=>{document.getElementById('c11-splitv').textContent=split.value+'%';
  document.querySelectorAll('.chapter-text [data-bl]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.bl===bl?'true':'false'));
  document.getElementById('c11-blog').textContent=`Right of the line, per channel: ${names[bl]}.`;if(fig)fig.redraw();};
split.oninput=upd;document.querySelectorAll('.chapter-text [data-bl]').forEach(x=>x.onclick=()=>{bl=+x.dataset.bl;upd();});upd();
}
}
