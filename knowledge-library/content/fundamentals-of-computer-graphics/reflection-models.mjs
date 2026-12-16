import { glsl, svgTxt } from '../figures.js';

/* Chapter 24 figures */
{
const $=id=>document.getElementById(id);
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const fmtN=v=>v>=100?Math.round(v).toString():v>=10?v.toFixed(0):v.toFixed(1);
/* Figure 1: Ashikhmin-Shirley on a sphere */
{
const nu=()=>10**(+$('c24-nu').value/100),nv=()=>10**(+$('c24-nv').value/100);
const fig=glsl('c24-gl',HP+`uniform vec2 u_resolution, u_mouse;
uniform float u_nu, u_nv, u_rs, u_rd;
const float PI = 3.14159265;
// Ashikhmin-Shirley: anisotropic, Fresnel-weighted Phong lobe plus a matching diffuse term
vec3 brdf(vec3 N, vec3 U, vec3 V2, vec3 L, vec3 E, vec3 base) {
  float ci = max(dot(N, L), 1e-4), co = max(dot(N, E), 1e-4);
  vec3 H = normalize(L + E);
  float nh = max(dot(N, H), 0.0), hk = max(dot(H, L), 1e-4);
  float hu = dot(H, U), hv = dot(H, V2);
  float ex = (u_nu * hu * hu + u_nv * hv * hv) / max(1e-6, 1.0 - nh * nh);
  float F = u_rs + (1.0 - u_rs) * pow(1.0 - hk, 5.0);
  float spec = sqrt((u_nu + 1.0) * (u_nv + 1.0)) / (8.0 * PI) * pow(nh, ex) / (hk * max(ci, co)) * F;
  float dif = 28.0 * u_rd / (23.0 * PI) * (1.0 - u_rs) * (1.0 - pow(1.0 - ci / 2.0, 5.0)) * (1.0 - pow(1.0 - co / 2.0, 5.0));
  return vec3(spec) + dif * base;
}
void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  vec2 m = u_mouse / u_resolution;
  float az = (m.x - 0.5) * 5.5, el = 0.15 + m.y * 1.2;
  vec3 L = normalize(vec3(sin(az) * cos(el), sin(el), cos(az) * cos(el)));
  vec3 ro = vec3(0.0, 0.25, 3.3), rd = normalize(vec3(uv * 0.75, -1.0) + vec3(0.0, -0.06, 0.0));
  vec3 col = vec3(0.07, 0.08, 0.1) + 0.05 * uv.y;
  float b = dot(ro, rd), c = dot(ro, ro) - 1.0, h = b * b - c;
  float tf = (-1.0 - ro.y) / rd.y;
  if (h > 0.0 && -b - sqrt(h) > 0.0) {
    vec3 p = ro + rd * (-b - sqrt(h)), N = normalize(p), E = -rd;
    vec3 U = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-5)), V2 = cross(N, U);
    vec3 base = vec3(0.85, 0.32, 0.12);
    col = brdf(N, U, V2, L, E, base) * 3.2 * max(dot(N, L), 0.0) + 0.06 * base * u_rd + 0.03;
  } else if (tf > 0.0) {
    vec3 p = ro + rd * tf;
    float chk = mod(floor(p.x * 2.0) + floor(p.z * 2.0), 2.0);
    vec3 alb = mix(vec3(0.2), vec3(0.55), chk);
    vec3 oc = p; float bb = dot(oc, L), cc = dot(oc, oc) - 1.0;   // shadow of the sphere
    float sh = (bb * bb - cc > 0.0 && -bb + sqrt(bb * bb - cc) > 0.0) ? 0.15 : 1.0;
    col = alb / PI * 3.2 * max(L.y, 0.0) * sh + 0.02;
    col *= exp(-0.04 * tf * tf);
  }
  col = 1.0 - exp(-1.4 * col);
  gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}`,{uniforms:{u_nu:nu,u_nv:nv,u_rs:()=>+$('c24-rs').value/100,u_rd:()=>+$('c24-rd').value/100}});
const upd=()=>{$('c24-nuv').textContent=fmtN(nu());$('c24-nvv').textContent=fmtN(nv());$('c24-rsv').textContent=(+$('c24-rs').value/100).toFixed(2);$('c24-rdv').textContent=(+$('c24-rd').value/100).toFixed(2);fig.redraw();};
['nu','nv','rs','rd'].forEach(k=>$('c24-'+k).oninput=upd);upd();
}

/* Figure 2: Fresnel, Schlick and the coupled model */
{
let mat=1;const MATS=[{n:1.33},{n:1.5},{n:2.4},{r0:0.8}];
const fres=(n,t)=>{const c=Math.cos(t),s=Math.sin(t)/n;if(s>=1)return 1;const ct=Math.sqrt(1-s*s),rs=(c-n*ct)/(c+n*ct),rp=(n*c-ct)/(n*c+ct);return (rs*rs+rp*rp)/2;};
const draw=()=>{const Rm=+$('c24-rm').value/100;$('c24-rmv').textContent=Rm.toFixed(2);document.querySelectorAll('.chapter-text [data-mat]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mat===mat?'true':'false'));
  const M=MATS[mat],metal=M.r0!==undefined,R0=metal?M.r0:((M.n-1)/(M.n+1))**2,sch=t=>R0+(1-R0)*(1-Math.cos(t))**5;
  const f=t=>1-(1-Math.cos(t))**5,k=21*(1-R0)/(20*Math.PI);let I=0;const NI=400;for(let i=0;i<NI;i++){const t=(i+0.5)/NI*Math.PI/2;I+=f(t)*Math.cos(t)*Math.sin(t)*(Math.PI/2/NI);}
  const matte=t=>metal?0:k*Rm*f(t)*2*Math.PI*I;
  const X0=60,W=580,Y0=260,H=220,X=t=>X0+t/90*W,Y=v=>Y0-v*H;let o=`<line x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}" class="e"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}" class="e"/><line x1="${X0}" y1="${Y(1)}" x2="${X0+W}" y2="${Y(1)}" class="gr" stroke-dasharray="3 4"/>`;
  const curve=(fn,st,col,dash)=>`<path d="${path(Array.from({length:91},(_,d)=>[X(d),Y(Math.min(1.1,fn(d*Math.PI/180)))]))}" fill="none" data-figure-style="stroke:${col};stroke-width:${st}${dash?';stroke-dasharray:'+dash:''}"/>`;
  if(!metal)o+=curve(t=>fres(M.n,t),2,'var(--ink)','5 4');
  o+=curve(sch,2.6,'var(--blue)');if(!metal){o+=curve(matte,2.4,'#2e9e5b');o+=curve(t=>sch(t)+matte(t),2.6,'var(--red)');}
  [0,30,60,90].forEach(d=>o+=svgTxt(X(d),Y0+18,d+'°','ix'));o+=svgTxt(X0-8,Y(1)+4,'1','ix','end')+svgTxt(X0-8,Y(0)+4,'0','ix','end')+svgTxt(X0+W,Y0+36,'incident angle θ','ix','end');
  const lg=metal?[['Schlick, R₀ = 0.8','var(--blue)']]:[['exact Fresnel','var(--ink)'],['Schlick','var(--blue)'],['coupled matte','#2e9e5b'],['total','var(--red)']];
  lg.forEach(([n,c],i)=>o+=`<line x1="${X0+16+i*140}" y1="20" x2="${X0+40+i*140}" y2="20" data-figure-style="stroke:${c};stroke-width:2.4"/>`+svgTxt(X0+46+i*140,24,n,'ix','start'));
  const sv=$('c24-fres');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  let dmax=0,tmax=0;for(let d=0;d<=89;d++){const t=d*Math.PI/180;if(!metal)dmax=Math.max(dmax,Math.abs(fres(M.n,t)-sch(t)));tmax=Math.max(tmax,sch(t)+matte(t));}
  $('c24-flog').textContent=metal?`Metal: R₀ = 0.80 rises to 1 at grazing. With no substrate there is no matte term; the rest of the light is absorbed.`:`R₀ = ${R0.toFixed(3)}. Schlick differs from exact Fresnel by at most ${dmax.toFixed(3)}. Coupled model with k = 21(1 − R₀)/(20π): total reflectance peaks at ${tmax.toFixed(3)}${Rm===1?' and equals 1 at every angle':''}. (Reading the constant as 21/(20π(1 − R₀)) would give ${(R0+Rm/(1-R0)).toFixed(3)} at normal incidence, more than arrives.)`;};
document.querySelectorAll('.chapter-text [data-mat]').forEach(b=>b.onclick=()=>{mat=+b.dataset.mat;draw();});$('c24-rm').oninput=draw;draw();
}

/* Figure 3: sampling the anisotropic lobe */
{
const draw=()=>{const nu=10**(+$('c24-su').value/100),nv=10**(+$('c24-sv').value/100),ti=+$('c24-ti').value*Math.PI/180;$('c24-suv').textContent=fmtN(nu);$('c24-svv').textContent=fmtN(nv);$('c24-tiv').textContent=$('c24-ti').value+'°';
  let s=24680;const rnd=()=>(s=(Math.imul(s,1103515245)+12345)>>>0)/4294967296;
  const ki=[Math.sin(ti),0,Math.cos(ti)],A=Math.sqrt((nu+1)/(nv+1));
  const sampleH=()=>{const x1=rnd(),x2=rnd(),q=Math.min(3,Math.floor(4*x1)),xp=4*x1-q,p0=Math.atan(A*Math.tan(Math.PI*xp/2)),ph=q===0?p0:q===1?Math.PI-p0:q===2?Math.PI+p0:2*Math.PI-p0,
    ex=nu*Math.cos(ph)**2+nv*Math.sin(ph)**2,ct=(1-x2)**(1/(ex+1)),st=Math.sqrt(1-ct*ct);return [st*Math.cos(ph),st*Math.sin(ph),ct];};
  const rho=(ko)=>{const h0=[ki[0]+ko[0],ki[1]+ko[1],ki[2]+ko[2]],hl=Math.hypot(...h0),h=h0.map(v=>v/hl),nh=h[2],ex=(nu*h[0]*h[0]+nv*h[1]*h[1])/Math.max(1e-9,1-nh*nh),hk=h[0]*ki[0]+h[1]*ki[1]+h[2]*ki[2];
    return Math.sqrt((nu+1)*(nv+1))/(8*Math.PI)*nh**ex/(hk*Math.max(ki[2],ko[2]));};
  const NS=20000,H=[],K=[];let below=0,est=0;
  for(let i=0;i<NS;i++){const h=sampleH(),d=ki[0]*h[0]+ki[1]*h[1]+ki[2]*h[2],ko=[-ki[0]+2*d*h[0],-ki[1]+2*d*h[1],-ki[2]+2*d*h[2]];if(i<600){H.push(h);K.push(ko);}
    if(ko[2]<=0||d<=0){below++;continue;}est+=ko[2]/Math.max(ki[2],ko[2]);}
  est/=NS;let bf=0;const NB=300000;for(let i=0;i<NB;i++){const z=rnd(),ph=2*Math.PI*rnd(),r=Math.sqrt(1-z*z),ko=[r*Math.cos(ph),r*Math.sin(ph),z];bf+=rho(ko)*z*2*Math.PI;}bf/=NB;
  const R=120,C1=[170,155],C2=[510,155];let o='';
  [C1,C2].forEach(c=>o+=`<circle cx="${c[0]}" cy="${c[1]}" r="${R}" class="nd ce"/><line x1="${c[0]-R}" y1="${c[1]}" x2="${c[0]+R}" y2="${c[1]}" class="gr" stroke-dasharray="3 4"/><line x1="${c[0]}" y1="${c[1]-R}" x2="${c[0]}" y2="${c[1]+R}" class="gr" stroke-dasharray="3 4"/>`);
  H.forEach(h=>o+=`<circle cx="${(C1[0]+h[0]*R).toFixed(1)}" cy="${(C1[1]-h[1]*R).toFixed(1)}" r="1.6" data-figure-style="fill:var(--blue)"/>`);
  K.forEach(k=>{const l=Math.hypot(k[0],k[1]),sc=k[2]<0&&l>0?1/l:1;o+=`<circle cx="${(C2[0]+k[0]*sc*R).toFixed(1)}" cy="${(C2[1]-k[1]*sc*R).toFixed(1)}" r="1.6" data-figure-style="fill:${k[2]<0?'var(--red)':'var(--blue)'}"/>`;});
  const mr=[-ki[0],-ki[1]];o+=`<path d="M${C2[0]+mr[0]*R-6},${C2[1]-mr[1]*R}h12M${C2[0]+mr[0]*R},${C2[1]-mr[1]*R-6}v12" class="e" data-figure-style="stroke-width:2.4"/>`;
  o+=`<circle cx="${C2[0]+ki[0]*R}" cy="${C2[1]-ki[1]*R}" r="5" data-figure-style="fill:#e0a100"/>`;
  o+=svgTxt(C1[0],C1[1]+R+20,'half vectors h','ix')+svgTxt(C2[0],C2[1]+R+20,'reflected kₒ (gold: towards the light)','ix')+svgTxt(C1[0]+R+4,C1[1]-4,'u','ix','start')+svgTxt(C1[0]+4,C1[1]-R-4,'v','ix','start');
  const sv=$('c24-samp');sv.setAttribute('viewBox','0 0 680 310');sv.innerHTML=o;
  $('c24-slog').textContent=`${(100*below/NS).toFixed(1)}% of samples fall below the horizon and are discarded. Specular albedo (R_s = 1): importance sampling with p = p_h/(4 k·h) gives ${est.toFixed(3)}; uniform hemisphere sampling (300,000 rays) gives ${bf.toFixed(3)}. Each importance weight reduces to cos θₒ / max(cos θᵢ, cos θₒ), which is at most 1.`;};
['su','sv','ti'].forEach(k=>$('c24-'+k).oninput=draw);draw();
}
}
