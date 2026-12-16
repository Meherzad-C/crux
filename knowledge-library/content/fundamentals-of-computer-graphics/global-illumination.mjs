import { glsl, svgTxt } from '../figures.js';

/* Chapter 23 figures */
{
const $=id=>document.getElementById(id);
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
/* Figure 1: path tracer */
{
let mode=3;
const fig=glsl('c23-pt',HP+`uniform vec2 u_resolution;
uniform float u_mode, u_spp;
const float PI = 3.14159265, LE = 12.0, LA = 0.36;          // light radiance and area (0.6 x 0.6)
float seed;
float rnd() { seed += 1.0; return fract(sin(dot(vec3(gl_FragCoord.xy, seed), vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
bool inBox(vec3 p) { return all(greaterThanEqual(p, vec3(-1.001, -0.001, -1.001))) && all(lessThanEqual(p, vec3(1.001, 2.001, 1.001))); }
// nearest hit: walls (open at the front), a ceiling light, two spheres
bool scene(vec3 ro, vec3 rd, out float tm, out vec3 n, out vec3 alb, out bool light) {
  tm = 1e9; light = false;
  for (int k = 0; k < 5; k++) {
    vec3 nn; float d; vec3 a = vec3(0.73);                  // plane: dot(nn, p) + d = 0, nn facing into the room
    if (k == 0) { nn = vec3(1, 0, 0); d = 1.0; a = vec3(0.65, 0.08, 0.06); }
    else if (k == 1) { nn = vec3(-1, 0, 0); d = 1.0; a = vec3(0.12, 0.48, 0.14); }
    else if (k == 2) { nn = vec3(0, 1, 0); d = 0.0; }
    else if (k == 3) { nn = vec3(0, -1, 0); d = 2.0; }
    else { nn = vec3(0, 0, 1); d = 1.0; }
    float den = dot(nn, rd); if (abs(den) < 1e-6) continue;
    float t = -(dot(nn, ro) + d) / den;
    if (t > 1e-4 && t < tm && inBox(ro + rd * t)) { tm = t; n = nn; alb = a; }
  }
  float tl = (1.98 - ro.y) / rd.y; vec3 pl = ro + rd * tl;          // light quad
  if (tl > 1e-4 && tl < tm && abs(pl.x) < 0.3 && abs(pl.z) < 0.3) { tm = tl; n = vec3(0, -1, 0); alb = vec3(0.0); light = true; }
  for (int k = 0; k < 2; k++) {
    vec3 c = k == 0 ? vec3(-0.42, 0.36, -0.3) : vec3(0.45, 0.3, 0.28); float r = k == 0 ? 0.36 : 0.3;
    vec3 oc = ro - c; float b = dot(oc, rd), q = dot(oc, oc) - r * r, h = b * b - q;
    if (h > 0.0) { float t = -b - sqrt(h); if (t > 1e-4 && t < tm) { tm = t; n = (ro + rd * t - c) / r; alb = vec3(0.75); light = false; } }
  }
  return tm < 1e8;
}
vec3 cosDir(vec3 n) {                                         // cosine-weighted direction about n
  float u = rnd(), v = rnd(), a = 6.2831853 * u, s = sqrt(v);
  vec3 t = normalize(abs(n.x) > 0.5 ? cross(n, vec3(0, 1, 0)) : cross(n, vec3(1, 0, 0))), bt = cross(n, t);
  return normalize(t * cos(a) * s + bt * sin(a) * s + n * sqrt(1.0 - v));
}
vec3 direct(vec3 p, vec3 n, vec3 alb) {                        // one shadow ray to a uniform point on the light
  vec3 q = vec3(-0.3 + 0.6 * rnd(), 1.98, -0.3 + 0.6 * rnd()), d = q - p;
  float dist = length(d); vec3 l = d / dist;
  float c1 = dot(n, l), c2 = l.y;                              // light faces down
  if (c1 <= 0.0 || c2 <= 0.0) return vec3(0.0);
  float t; vec3 n2, a2; bool lt;
  if (scene(p, l, t, n2, a2, lt) && t < dist - 1e-3) return vec3(0.0);
  return alb / PI * LE * c1 * c2 * LA / (dist * dist);
}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  vec3 sum = vec3(0.0);
  for (int s = 0; s < 32; s++) {
    if (float(s) >= u_spp) break;
    seed = float(s) * 17.0;
    vec3 ro = vec3(0.0, 1.0, 3.3), rd = normalize(vec3(uv * 0.72, -1.0));
    vec3 col = vec3(0.0), thr = vec3(1.0);
    for (int b = 0; b < 5; b++) {
      float t; vec3 n, alb; bool lt;
      if (!scene(ro, rd, t, n, alb, lt)) break;
      if (lt) { if (u_mode < 0.5 || b == 0) col += thr * LE; break; }
      vec3 p = ro + rd * t; if (dot(n, rd) > 0.0) n = -n;
      if (u_mode > 0.5 && !(u_mode > 1.5 && u_mode < 2.5 && b == 0)) col += thr * direct(p, n, alb);
      if (u_mode > 0.5 && u_mode < 1.5) break;                 // direct light only
      thr *= alb; ro = p + n * 1e-3; rd = cosDir(n);
    }
    sum += col;
  }
  vec3 c = 1.0 - exp(-1.6 * sum / u_spp);
  gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_mode:()=>mode,u_spp:()=>+$('c23-spp').value}});
const upd=()=>{$('c23-sppv').textContent=$('c23-spp').value;document.querySelectorAll('.chapter-text [data-pt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pt===mode?'true':'false'));fig.redraw();};
document.querySelectorAll('.chapter-text [data-pt]').forEach(b=>b.onclick=()=>{mode=+b.dataset.pt;upd();});$('c23-spp').oninput=upd;upd();
}

/* Figure 2: particle tracing in flatland */
{
let pm=0;const NT=16;
const build=()=>{const T=[],walls=[[[0,0],[1,0],[0,1]],[[1,0],[1,1],[-1,0]],[[1,1],[0,1],[0,-1]],[[0,1],[0,0],[1,0]]];
  walls.forEach(([a,b,n],w)=>{for(let k=0;k<NT;k++){const p=[a[0]+(b[0]-a[0])*k/NT,a[1]+(b[1]-a[1])*k/NT],q=[a[0]+(b[0]-a[0])*(k+1)/NT,a[1]+(b[1]-a[1])*(k+1)/NT];
    let R=[0.7,0.7,0.7],E=[0,0,0];if(pm===0){if(w===3)R=[0.7,0.15,0.1];if(w===1)R=[0.12,0.6,0.15];if(w===2&&(k===7||k===8)){R=[0,0,0];E=[1,1,1];}}else{R=[0.5,0.5,0.5];E=[0.25,0.25,0.25];}
    T.push({a:p,b:q,n,len:1/NT,R,E});}});return T;};
const formFactors=T=>{const M=T.length,F=[],K=10;for(let i=0;i<M;i++){F.push(new Float64Array(M));for(let j=0;j<M;j++){if(i===j)continue;const A=T[i],B=T[j];let s=0;
  for(let u=0;u<K;u++){const p=[A.a[0]+(A.b[0]-A.a[0])*(u+0.5)/K,A.a[1]+(A.b[1]-A.a[1])*(u+0.5)/K];for(let v=0;v<K;v++){const q=[B.a[0]+(B.b[0]-B.a[0])*(v+0.5)/K,B.a[1]+(B.b[1]-B.a[1])*(v+0.5)/K],d=[q[0]-p[0],q[1]-p[1]],r=Math.hypot(d[0],d[1]),ci=(A.n[0]*d[0]+A.n[1]*d[1])/r,cj=-(B.n[0]*d[0]+B.n[1]*d[1])/r;if(ci>0&&cj>0)s+=ci*cj/(2*r);}}
  F[i][j]=s*(B.len/K)*(1/K);}}return F;};  // F[i][j]: fraction of power leaving i that reaches j
const solve=(T,F)=>{const M=T.length;let Bv=T.map(t=>t.E.slice());for(let it=0;it<300;it++){const nb=T.map((t,i)=>{const inc=[0,0,0];for(let j=0;j<M;j++){const f=F[j][i]*T[j].len;if(f)for(let c=0;c<3;c++)inc[c]+=Bv[j][c]*f;}return t.E.map((e,c)=>e+t.R[c]*inc[c]/t.len);});Bv=nb;}return Bv;};
let cache={};
const draw=()=>{const N=Math.round(10**(+$('c23-np').value/10));$('c23-npv').textContent=N.toLocaleString('en');document.querySelectorAll('.chapter-text [data-pm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pm===pm?'true':'false'));
  if(!cache[pm]){const T=build();cache[pm]={T,B:solve(T,formFactors(T))};}const {T,B}=cache[pm];
  let s=987654321;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296;
  const emitP=T.map(t=>t.E[0]*t.len),Ptot=emitP.reduce((a,b)=>a+b,0),cdf=[];emitP.reduce((a,b,i)=>(cdf[i]=a+b,a+b),0);
  const acc=T.map(()=>[0,0,0]),paths=[];
  const cosDir=n=>{const sn=2*rnd()-1,cs=Math.sqrt(1-sn*sn),t=[-n[1],n[0]];return [n[0]*cs+t[0]*sn,n[1]*cs+t[1]*sn];};
  const trace=(p,d)=>{let tm=1e9;if(d[0]>1e-12)tm=Math.min(tm,(1-p[0])/d[0]);if(d[0]<-1e-12)tm=Math.min(tm,-p[0]/d[0]);if(d[1]>1e-12)tm=Math.min(tm,(1-p[1])/d[1]);if(d[1]<-1e-12)tm=Math.min(tm,-p[1]/d[1]);
    const h=[Math.min(1,Math.max(0,p[0]+d[0]*tm)),Math.min(1,Math.max(0,p[1]+d[1]*tm))];const e=1e-9;let w;
    if(h[1]<=e)w=0;else if(h[0]>=1-e)w=1;else if(h[1]>=1-e)w=2;else w=3;const u=w===0?h[0]:w===1?h[1]:w===2?1-h[0]:1-h[1];return [h,w*NT+Math.min(NT-1,Math.floor(u*NT))];};
  for(let k=0;k<N;k++){const r=rnd()*Ptot;let i=cdf.findIndex(v=>v>=r);if(i<0)i=T.length-1;const t=T[i],u=rnd();let p=[t.a[0]+(t.b[0]-t.a[0])*u,t.a[1]+(t.b[1]-t.a[1])*u],d=cosDir(t.n),phi=[Ptot/N,Ptot/N,Ptot/N].map((v,c)=>v*t.E[c]/t.E[0]);
    const pth=k<10?[p]:null;for(let b=0;b<60;b++){const [h,j]=trace(p,d);if(pth)pth.push(h);const tj=T[j];for(let c=0;c<3;c++)acc[j][c]+=tj.R[c]*phi[c];if(rnd()<0.5){phi=phi.map((v,c)=>2*tj.R[c]*v);p=[h[0]+tj.n[0]*1e-9,h[1]+tj.n[1]*1e-9];d=cosDir(tj.n);}else break;}if(pth)paths.push(pth);}
  const Best=T.map((t,i)=>t.E.map((e,c)=>e+acc[i][c]/t.len)),lum=v=>0.2126*v[0]+0.7152*v[1]+0.0722*v[2];
  const X0=30,Y0=290,S=250,P=q=>[X0+q[0]*S,Y0-q[1]*S];let o='';const bm=Math.max(...B.map(lum));
  T.forEach((t,i)=>{const a=P(t.a),b=P(t.b),c=Best[i].map(v=>Math.round(255*Math.min(1,v/bm)**(1/2.2)));o+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" data-figure-style="stroke:rgb(${c.join(',')});stroke-width:12"/>`;});
  paths.forEach(pth=>o+=`<path d="M${pth.map(q=>P(q).map(v=>v.toFixed(1)).join(',')).join('L')}" fill="none" data-figure-style="stroke:#e0a100;stroke-width:1;opacity:.7"/>`);
  const CX=330,CW=330,CY=280,CH=230,ym=Math.max(...B.map(lum),...Best.map(lum))*1.08,X=i=>CX+i/(T.length-1)*CW,Y=v=>CY-v/ym*CH;
  o+=`<line x1="${CX}" y1="${CY}" x2="${CX+CW}" y2="${CY}" class="e"/><line x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY-CH}" class="e"/>`;
  o+=`<path d="M${B.map((v,i)=>X(i).toFixed(1)+','+Y(lum(v)).toFixed(1)).join('L')}" fill="none" class="e" data-figure-style="stroke-width:2"/>`;
  Best.forEach((v,i)=>o+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(lum(v)).toFixed(1)}" r="2.4" data-figure-style="fill:var(--red)"/>`);
  ['floor','right','ceiling','left'].forEach((n,w)=>o+=svgTxt(X(w*NT+NT/2-0.5),CY+16,n,'ix'));o+=svgTxt(CX+4,CY-CH-6,'radiosity per texel (luminance)','ix','start');
  const sv=$('c23-part');sv.setAttribute('viewBox','0 0 680 312');sv.innerHTML=o;
  const mB=B.reduce((a,v)=>a+lum(v),0)/B.length,err=Best.reduce((a,v,i)=>a+Math.abs(lum(v)-lum(B[i])),0)/B.length/mB;
  $('c23-plog').textContent=`${N.toLocaleString('en')} particles. Mean texel error against the radiosity solution: ${(100*err).toFixed(1)}%.${pm===1?` Exact answer E/(1 − R) = 0.5; the radiosity solve gives ${mB.toFixed(3)}, the particles ${(Best.reduce((a,v)=>a+lum(v),0)/Best.length).toFixed(3)} on average.`:' Note the red and green bleeding onto the floor and ceiling.'}`;};
document.querySelectorAll('.chapter-text [data-pm]').forEach(b=>b.onclick=()=>{pm=+b.dataset.pm;draw();});$('c23-np').oninput=draw;draw();
}

/* Figure 3: sampling a spherical luminaire */
{
const C=[0,1,0],R=0.5,LE=1,G=160;
const draw=()=>{const ns=+$('c23-ns').value;$('c23-nsv').textContent=ns;let s=13579;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296;
  const cv=$('c23-sph'),cx=cv.getContext('2d'),errs=[0,0],Emax=Math.PI*R*R*LE;
  for(let m=0;m<2;m++){const im=cx.createImageData(G,G);
    for(let j=0;j<G;j++)for(let i=0;i<G;i++){const x=[(i+0.5)/G*4-2,0,(j+0.5)/G*4-2],dc=[C[0]-x[0],C[1],C[2]-x[2]],dl=Math.hypot(...dc),sa=R/dl,exact=Math.PI*LE*sa*sa*(dc[1]/dl);let est=0;
      if(m===0){for(let k=0;k<ns;k++){const z=1-2*rnd(),ph=2*Math.PI*rnd(),r=Math.sqrt(1-z*z),np=[r*Math.cos(ph),z,r*Math.sin(ph)],q=[C[0]+R*np[0],C[1]+R*np[1],C[2]+R*np[2]],d=[q[0]-x[0],q[1],q[2]-x[2]],L=Math.hypot(...d),cI=d[1]/L,cL=-(np[0]*d[0]+np[1]*d[1]+np[2]*d[2])/L;if(cI>0&&cL>0)est+=LE*cI*cL*4*Math.PI*R*R/(L*L);}est/=ns;}
      else{const cm=Math.sqrt(1-sa*sa),w=dc.map(v=>v/dl),t=Math.abs(w[0])>0.5?[w[2],0,-w[0]]:[0,-w[2],w[1]],tl=Math.hypot(...t),u=t.map(v=>v/tl),v=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],Om=2*Math.PI*(1-cm);
        for(let k=0;k<ns;k++){const ca=1-rnd()*(1-cm),sA=Math.sqrt(1-ca*ca),ph=2*Math.PI*rnd(),dir=[0,1,2].map(c=>u[c]*Math.cos(ph)*sA+v[c]*Math.sin(ph)*sA+w[c]*ca);est+=LE*Math.max(0,dir[1])*Om;}est/=ns;}
      errs[m]+=((est-exact)/exact)**2;const g=Math.round(255*Math.min(1,est/Emax)**(1/2.2));im.data.set([g,Math.round(g*0.96),Math.round(g*0.88),255],(j*G+i)*4);}
    const t=document.createElement('canvas');t.width=G;t.height=G;t.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=false;cx.drawImage(t,m*320,0,320,320);}
  cx.fillStyle='#000';cx.fillRect(318,0,4,320);cx.fillStyle='#e8ecf2';cx.font='13px system-ui,sans-serif';cx.fillText('uniform over the sphere’s area',10,20);cx.fillText('uniform over the subtended cone',330,20);
  const r=errs.map(e=>Math.sqrt(e/(G*G)));$('c23-slog').textContent=`${ns} sample${ns>1?'s':''} per pixel. RMS relative error: area sampling ${(100*r[0]).toFixed(1)}%, cone sampling ${(100*r[1]).toFixed(1)}%. To match the cone at this count, area sampling would need about ${Math.round((r[0]/r[1])**2*ns)} samples per pixel.`;};
$('c23-ns').oninput=draw;draw();
}
}
