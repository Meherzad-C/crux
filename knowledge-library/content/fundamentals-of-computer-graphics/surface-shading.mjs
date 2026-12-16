import { arrowDefs, glsl, svgTxt } from '../figures.js';

/* Chapter 10 figures */
{
const $=id=>document.getElementById(id);
/* Figure 1: vectors */
{
let o=arrowDefs('c10-v');const P=[340,220],L=150,ang=d=>d*Math.PI/180;
const ar=(deg,len,st,mk,lab,cls,dx,dy)=>{const x=P[0]+len*Math.cos(ang(deg)),y=P[1]-len*Math.sin(ang(deg));o+=`<path class="e" data-figure-style="${st}" marker-end="url(#c10-v-${mk})" d="M${P[0]},${P[1]}L${x},${y}"/>`+svgTxt(x+dx,y+dy,lab,cls,'middle');};
o+=`<path d="M120,${P[1]}L560,${P[1]}" class="e" data-figure-style="stroke-width:3"/><path d="M120,${P[1]}L560,${P[1]}L560,${P[1]+14}L120,${P[1]+14}Z" class="fm" data-figure-style="opacity:.4"/>`;
const th=50,ldeg=90+th,rdeg=90-th,edeg=rdeg+22,hdeg=(ldeg+edeg)/2;
ar(90,L,'stroke-width:2.4','a','n','nl',0,-10);ar(ldeg,L,'stroke:#e0a100;stroke-width:2.4','a','l (to light)','nl',-10,-10);
ar(rdeg,L,'stroke:var(--red);stroke-width:2.2;stroke-dasharray:6 4','r','r (mirror of l)','nl r',30,-6);ar(edeg,L*0.9,'stroke:var(--blue);stroke-width:2.4','b','e (to eye)','nl b',20,-10);
ar(hdeg,L*0.75,'stroke:var(--muted);stroke-width:2','a','h','nl',-12,-6);
const arc=(a0,a1,rad,lab,cls)=>{const p=a=>[P[0]+rad*Math.cos(ang(a)),P[1]-rad*Math.sin(ang(a))],q=p(a0),s=p(a1);o+=`<path d="M${q}A${rad},${rad} 0 0 ${a0<a1?0:1} ${s}" fill="none" class="e" data-figure-style="opacity:.7"/>`;const m=p((a0+a1)/2);o+=svgTxt(m[0]+(m[0]<P[0]?-8:8),m[1]-2,lab,cls,m[0]<P[0]?'end':'start');};
arc(90,ldeg,48,'θ','ix');arc(90,rdeg,62,'θ','ix');arc(rdeg,edeg,96,'σ','ix r');arc(90,hdeg,34,'ω','ix');
const sv=$('c10-vecs');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
}

/* Figure 2: octagon normals */
{
let o=arrowDefs('c10-o');const C=[340,150],R=100;
o+=`<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" class="e" stroke-dasharray="4 4" data-figure-style="opacity:.45"/>`;
const V=[];for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8;V.push([C[0]+R*Math.cos(a),C[1]-R*Math.sin(a),a]);}
o+=`<path d="M${V.map(v=>v[0]+','+v[1]).join('L')}Z" class="fm" data-figure-style="opacity:.55;stroke:var(--ink);stroke-width:2"/>`;
for(let k=0;k<8;k++){const a=V[k],b=V[(k+1)%8],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],n=[m[0]-C[0],m[1]-C[1]],l=Math.hypot(...n);o+=`<path class="e" data-figure-style="stroke:var(--muted);stroke-width:1.8" marker-end="url(#c10-o-a)" d="M${m}L${m[0]+n[0]/l*30},${m[1]+n[1]/l*30}"/>`;
  o+=`<path class="e r" data-figure-style="stroke-width:2.4" marker-end="url(#c10-o-r)" d="M${a[0]},${a[1]}L${a[0]+40*Math.cos(a[2])},${a[1]-40*Math.sin(a[2])}"/>`;}
o+=svgTxt(520,60,'vertex normals: radial','nl r','start')+svgTxt(520,80,'(the true circle\'s normal)','ix','start')+svgTxt(20,230,'face normals: jump at corners','nl','start');
const sv=$('c10-oct');sv.setAttribute('viewBox','0 0 690 300');sv.innerHTML=o;
}

/* Figure 3: highlight lobes */
{
const draw=()=>{const p=+$('c10-p').value;$('c10-pv').textContent=p;
  const X0=40,W=600,Y0=210,H=180,mx=60,X=d=>X0+(d+mx)/(2*mx)*W,Y=v=>Y0-v*H;let o=`<line class="e" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/>`;
  for(let d=-60;d<=60;d+=20)o+=`<line class="gr" x1="${X(d)}" y1="${Y0}" x2="${X(d)}" y2="${Y(1)}"/>`+svgTxt(X(d),Y0+16,d+'°','ix');
  const curve=f=>{let s='';for(let k=0;k<=240;k++){const d=-mx+k/240*2*mx;s+=(k?'L':'M')+X(d).toFixed(1)+','+Y(f(d*Math.PI/180)).toFixed(1);}return s;};
  o+=`<path d="${curve(a=>Math.pow(Math.max(0,Math.cos(a)),p))}" fill="none" class="e r" data-figure-style="stroke-width:2.6"/>`;
  o+=`<path d="${curve(a=>Math.pow(Math.max(0,Math.cos(a/2)),p))}" fill="none" data-figure-style="stroke:var(--blue);stroke-width:2.6"/>`;
  o+=`<path d="${curve(a=>Math.pow(Math.max(0,Math.cos(a/2)),4*p))}" fill="none" data-figure-style="stroke:var(--blue);stroke-width:1.6;stroke-dasharray:5 4"/>`;
  o+=svgTxt(X0+W-4,30,'Phong (e·r)ᵖ','nl r','end')+svgTxt(X0+W-4,48,'Blinn–Phong (h·n)ᵖ','nl b','end')+svgTxt(X0+W-4,66,'Blinn–Phong with 4p (dashed)','ix b','end')+svgTxt(X0+W/2,Y0+34,'angle σ between e and r','ix');
  const half=(f)=>{for(let k=0;k<=9000;k++){const a=k/100*Math.PI/180;if(f(a)<0.5)return k/100;}return 90;};
  const hp=half(a=>Math.pow(Math.cos(a),p)),hb=half(a=>Math.pow(Math.cos(a/2),p));
  const sv=$('c10-lobes');sv.setAttribute('viewBox','0 0 680 256');sv.innerHTML=o;
  $('c10-llog').textContent=`Half-brightness half-width at p = ${p}: Phong ${hp.toFixed(1)}°, Blinn–Phong ${hb.toFixed(1)}° (about ${(hb/hp).toFixed(1)}× wider).`;};
$('c10-p').oninput=draw;draw();
}

/* Figure 4: shading lab */
{
let sm=3;const g=k=>+$('c10-'+k).value;
const fig=glsl('c10-gl',`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution, u_mouse;
uniform float u_model, u_amb, u_p, u_light, u_sil;

float torus(vec3 p) { vec2 q = vec2(length(p.xz) - 0.75, p.y); return length(q) - 0.3; }
mat3 rotX(float a) { return mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a)); }

// returns t, normal and which object (0 = torus, 1 = sphere, -1 = miss)
float hit(vec3 e, vec3 d, out vec3 n, out float id) {
  id = -1.0; float best = 1e9;
  mat3 R = rotX(0.9);
  vec3 oc = e - vec3(1.4, 0.0, 0.0);                       // sphere: exact quadratic
  float b = dot(oc, d), c = dot(oc, oc) - 0.45, disc = b * b - c;
  if (disc > 0.0) { float t = -b - sqrt(disc); if (t > 0.0) { best = t; id = 1.0; n = normalize(e + t * d - vec3(1.4, 0.0, 0.0)); } }
  float t = 0.0;                                            // torus: ray march its distance function
  for (int i = 0; i < 90; i++) {
    vec3 p = R * (e + t * d - vec3(-0.9, 0.0, 0.0));
    float s = torus(p);
    if (s < 1e-4) {
      if (t < best) {
        vec2 h = vec2(1e-3, 0.0);
        vec3 g = vec3(torus(p + h.xyy) - torus(p - h.xyy), torus(p + h.yxy) - torus(p - h.yxy), torus(p + h.yyx) - torus(p - h.yyx));
        n = normalize(g * R);                               // back to world space
        best = t; id = 0.0;
      }
      break;
    }
    t += s; if (t > best || t > 20.0) break;
  }
  return best;
}

void main() {
  vec2 q = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  float az = (u_mouse.x / u_resolution.x - 0.5) * 1.2;
  vec3 e = vec3(5.0 * sin(az), 1.2, 5.0 * cos(az));
  vec3 w = normalize(e), u = normalize(cross(vec3(0.0, 1.0, 0.0), w)), v = cross(w, u);
  vec3 d = normalize(-2.2 * w + q.x * u + q.y * v);
  vec3 n; float id;
  float t = hit(e, d, n, id);
  vec3 col = vec3(0.92, 0.93, 0.95);
  if (id >= 0.0) {
    vec3 cr = id < 0.5 ? vec3(0.85, 0.42, 0.12) : vec3(0.25, 0.5, 0.85);
    vec3 l = normalize(vec3(cos(u_light), 0.9, sin(u_light)));   // directional light
    vec3 ev = -d;                                            // unit vector to the eye
    float nl = dot(n, l);
    if (u_model < 0.5)      col = cr * (u_amb + max(0.0, nl));
    else if (u_model < 1.5) col = cr * (u_amb + abs(nl));                  // two-sided
    else if (u_model < 4.5) {
      col = cr * (u_amb + max(0.0, nl));
      float spec;
      if (u_model < 2.5) { vec3 r = -l + 2.0 * nl * n; spec = pow(max(0.0, dot(ev, r)), u_p); }
      else { vec3 h = normalize(ev + l); spec = pow(max(0.0, dot(h, n)), u_p); }
      vec3 cp = u_model > 3.5 ? cr : vec3(1.0 - max(cr.r, max(cr.g, cr.b)));
      col += cp * spec;
    } else {
      float kw = (1.0 + nl) / 2.0;                             // cool-to-warm
      col = kw * vec3(0.8, 0.6, 0.6) + (1.0 - kw) * vec3(0.4, 0.4, 0.7);
    }
    if (u_sil > 0.5) col *= smoothstep(0.12, 0.22, abs(dot(n, ev)));  // silhouette band
  }
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_model:()=>sm,u_amb:()=>g('amb')/100,u_p:()=>g('ep'),u_light:()=>g('la')*Math.PI/180,u_sil:()=>$('c10-sil').checked?1:0}});
const upd=()=>{$('c10-ambv').textContent=(g('amb')/100).toFixed(2);$('c10-epv').textContent=g('ep');$('c10-lav').textContent=g('la')+'°';
  document.querySelectorAll('.chapter-text [data-sm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sm===sm?'true':'false'));if(fig)fig.redraw();};
['amb','ep','la'].forEach(k=>$('c10-'+k).oninput=upd);$('c10-sil').onchange=upd;
document.querySelectorAll('.chapter-text [data-sm]').forEach(b=>b.onclick=()=>{sm=+b.dataset.sm;if(sm===5)$('c10-sil').checked=true;upd();});upd();
}
}
