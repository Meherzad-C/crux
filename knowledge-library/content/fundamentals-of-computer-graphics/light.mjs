import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 18 figures */
{
const $=id=>document.getElementById(id);
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
/* Figure 1: measuring devices */
{
let o=arrowDefs('c18-d');
const sensor=(x,y)=>`<rect x="${x-40}" y="${y}" width="80" height="12" rx="2" data-figure-style="fill:var(--blue)"/>`;
// irradiance meter
o+=sensor(110,190);[-60,-35,-10,15,40,62].forEach(a=>{const r=a*Math.PI/180,x=110+Math.sin(r)*130,y=190-Math.cos(r)*130;o+=`<path class="e" marker-end="url(#c18-d-a)" d="M${x.toFixed(1)},${y.toFixed(1)}L${(110+Math.sin(r)*14).toFixed(1)},${(190-Math.cos(r)*14).toFixed(1)}"/>`;});
o+=svgTxt(110,226,'ΔA','ix')+svgTxt(110,252,'irradiance meter','nl');
// radiance meter with baffle
const X=340;o+=sensor(X,190)+`<path d="M${X-40},190L${X-14},40M${X+40},190L${X+14},40" class="e" data-figure-style="stroke-width:3"/><path d="M${X-14},40L${X+14},40" class="e" data-figure-style="stroke-width:1;stroke-dasharray:3 3"/>`;
o+=`<path class="e" marker-end="url(#c18-d-a)" d="M${X},20L${X},176"/><path class="e" data-figure-style="opacity:.35" d="M${X-110},60L${X-32},150"/><path class="e" data-figure-style="opacity:.35" d="M${X+110},60L${X+32},150"/>`;
o+=svgTxt(X+56,72,'Δσ','ix','start')+svgTxt(X-102,52,'blocked','ix')+svgTxt(X,252,'radiance meter','nl');
// BRDF gonioreflectometer
const P=[575,190];o+=`<line x1="470" y1="${P[1]}" x2="680" y2="${P[1]}" class="e" data-figure-style="stroke-width:2"/><path class="e" marker-end="url(#c18-d-a)" d="M${P[0]},${P[1]}L${P[0]},${P[1]-90}"/>`+svgTxt(P[0]+8,P[1]-80,'n','ix','start');
o+=`<circle cx="500" cy="80" r="12" data-figure-style="fill:#e0a100"/><path class="e" marker-end="url(#c18-d-a)" d="M510,92L566,180"/>`+svgTxt(492,112,'kᵢ','ix','end');
o+=`<rect x="640" y="70" width="22" height="16" rx="2" transform="rotate(40 651 78)" data-figure-style="fill:var(--blue)"/><path class="e" marker-end="url(#c18-d-a)" d="M584,180L636,96"/>`+svgTxt(660,112,'kₒ','ix','start');
o+=svgTxt(575,226,'light and detector','ix')+svgTxt(575,252,'BRDF','nl');
const sv=$('c18-det');sv.setAttribute('viewBox','0 0 690 262');sv.innerHTML=o;
}

/* Figure 2: binning photons */
{
const S=l=>0.6+0.5*Math.exp(-0.5*((l-470)/30)**2)+0.9*Math.exp(-0.5*((l-610)/45)**2);
let Sint=0;for(let l=400;l<=700;l+=0.5)Sint+=S(l)*0.5;
const Smax=1.8,TOTAL=30;let cacheN=0,ph=null;
const photons=N=>{if(N===cacheN)return ph;let s=12345;const r=()=>(s=(s*48271)%2147483647)/2147483647;ph=new Float32Array(N);let k=0;while(k<N){const l=400+300*r();if(r()*Smax<S(l))ph[k++]=l;}cacheN=N;return ph;};
const draw=()=>{const bw=+$('c18-bw').value,np=+$('c18-np').value,N=Math.round(10**np),dens=$('c18-dens').checked;
  $('c18-bwv').textContent=bw+' nm';$('c18-npv').textContent=np%1?`${Math.round(N).toLocaleString('en')}`:`10${['⁰','¹','²','³','⁴','⁵','⁶'][np]}`;
  const P=photons(N),q=TOTAL/N,nb=Math.ceil(300/bw),E=new Array(nb).fill(0);for(const l of P){E[Math.min(nb-1,Math.floor((l-400)/bw))]+=q;}
  const X0=60,W=580,Y0=250,H=200,X=l=>X0+(l-400)/300*W;const vals=E.map((e,i)=>dens?e/Math.min(bw,300-i*bw):e);
  const top=dens?TOTAL*Smax/Sint*1.15:Math.max(...vals)*1.15,Y=v=>Y0-Math.min(v/top,1.05)*H;
  let o=`<line x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}" class="e"/>`;
  vals.forEach((v,i)=>{const a=400+i*bw,b=Math.min(700,a+bw);o+=`<rect x="${X(a).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${Math.max(0.5,X(b)-X(a)-0.6).toFixed(1)}" height="${(Y0-Y(v)).toFixed(1)}" data-figure-style="fill:var(--blue);opacity:.7"/>`;});
  if(dens)o+=`<path d="${path(Array.from({length:301},(_,i)=>[X(400+i),Y(TOTAL*S(400+i)/Sint)]))}" fill="none" class="e r" stroke-dasharray="5 4" data-figure-style="stroke-width:2"/>`;
  [400,500,600,700].forEach(l=>o+=svgTxt(X(l),Y0+18,l+' nm','ix'));o+=svgTxt(X0,30,dens?'spectral energy, J per nm':'energy per bin, J','ix','start');
  const sv=$('c18-bins');sv.setAttribute('viewBox','0 0 680 280');sv.innerHTML=o;
  let e56=0;for(const l of P)if(l>=500&&l<600)e56+=q;let err=0;if(dens){vals.forEach((v,i)=>{const a=400+i*bw,b=Math.min(700,a+bw);let t=0;for(let l=a;l<b;l+=0.5)t+=TOTAL*S(l+0.25)/Sint*0.5;t/=b-a;err+=((v-t)/t)**2;});err=Math.sqrt(err/nb);}
  $('c18-blog').textContent=`${N.toLocaleString('en')} photons, ${TOTAL} J in all. Energy in [500, 600] nm: ${e56.toFixed(2)} J, so spectral energy ${(e56/100).toFixed(3)} J/nm there.`+(dens?` Typical bin error against the true spectrum: ${(err*100).toFixed(1)}% (about ${Math.round(N*bw/300)} photons per bin).`:` Doubling the bin width doubles every bar.`);};
['bw','np'].forEach(k=>$('c18-'+k).oninput=draw);$('c18-dens').onchange=draw;draw();
}

/* Figure 3: radiance invariance */
{
const draw=()=>{const d=+$('c18-d').value/20,th=+$('c18-th').value;$('c18-dv').textContent=d.toFixed(1);$('c18-thv').textContent=th+'°';
  const D=[50,150],U=100,C=[D[0]+d*U,150],t=th*Math.PI/180,al=5*Math.PI/180;
  const tang=[Math.sin(t),Math.cos(t)],nrm=[-Math.cos(t),Math.sin(t)];
  const hit=a=>{const r=[Math.cos(a),Math.sin(a)],den=r[0]*nrm[0]+r[1]*nrm[1],s=((C[0]-D[0])*nrm[0]+(C[1]-D[1])*nrm[1])/den;return [D[0]+r[0]*s,D[1]+r[1]*s];};
  const A=hit(-al),B=hit(al);let o=arrowDefs('c18-v');
  o+=`<line x1="${C[0]-tang[0]*120}" y1="${C[1]-tang[1]*120}" x2="${C[0]+tang[0]*120}" y2="${C[1]+tang[1]*120}" data-figure-style="stroke:#e0a100;stroke-width:6;opacity:.8"/>`;
  o+=`<path d="M${D[0]},${D[1]}L${A[0].toFixed(1)},${A[1].toFixed(1)}L${B[0].toFixed(1)},${B[1].toFixed(1)}Z" data-figure-style="fill:var(--blue);opacity:.25"/><line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}" class="e r" data-figure-style="stroke-width:5"/>`;
  o+=`<path class="e" marker-end="url(#c18-v-a)" d="M${C[0]},${C[1]}L${(C[0]+nrm[0]*50).toFixed(1)},${(C[1]+nrm[1]*50).toFixed(1)}"/>`;
  o+=`<rect x="${D[0]-22}" y="${D[1]-14}" width="22" height="28" data-figure-style="fill:var(--blue)"/>`+svgTxt(D[0]-11,D[1]+34,'detector','ix');
  o+=svgTxt(C[0],276,'glowing matte surface','ix');
  const sv=$('c18-inv');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  const area=(d*d)/Math.cos(t),per=Math.cos(t)/(d*d);
  $('c18-ilog').textContent=`Seen area ∝ d²/cos θ = ${area.toFixed(2)}; power per unit area reaching the detector ∝ cos θ / d² = ${per.toFixed(3)}; reading ∝ product = ${(area*per).toFixed(3)}, the same for every distance and tilt.`;};
['d','th'].forEach(k=>$('c18-'+k).oninput=draw);draw();
}

/* Figure 4: BRDFs and directional hemispherical reflectance */
{
let bf=0;const r=0.8,n=20;
const rho=(ki,ko)=>{if(bf===0)return r/Math.PI;if(bf===2)return r;const m=[-ki[0],-ki[1],ki[2]],c=Math.max(0,ko[0]*m[0]+ko[1]*m[1]+ko[2]*m[2]);return r*(n+2)/(2*Math.PI)*c**n;};
const R=ki=>{let s=0;const NT=120,NP=240;for(let a=0;a<NT;a++){const t=(a+0.5)/NT*Math.PI/2;for(let b=0;b<NP;b++){const p=(b+0.5)/NP*2*Math.PI,ko=[Math.sin(t)*Math.cos(p),Math.sin(t)*Math.sin(p),Math.cos(t)];s+=rho(ki,ko)*Math.cos(t)*Math.sin(t)*(Math.PI/2/NT)*(2*Math.PI/NP);}}return s;};
const draw=()=>{const ti=+$('c18-ti').value*Math.PI/180;$('c18-tiv').textContent=$('c18-ti').value+'°';
  document.querySelectorAll('.chapter-text [data-bf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bf===bf?'true':'false'));
  const ki=[Math.sin(ti),0,Math.cos(ti)],O=[340,250],RAD=190;let o=arrowDefs('c18-b');
  o+=`<line x1="${O[0]-230}" y1="${O[1]}" x2="${O[0]+230}" y2="${O[1]}" class="e" data-figure-style="stroke-width:2"/><path d="M${O[0]-RAD},${O[1]}A${RAD},${RAD} 0 0 1 ${O[0]+RAD},${O[1]}" fill="none" class="gr" stroke-dasharray="3 4"/>`;
  const pts=[];let mx=0;for(let k=0;k<=180;k++){const t=(k/180-0.5)*Math.PI,ko=[Math.sin(t),0,Math.cos(t)],v=rho(ki,ko);mx=Math.max(mx,v);pts.push([t,v]);}
  const sc=RAD*0.92/mx;o+=`<path d="${path(pts.map(([t,v])=>[O[0]+Math.sin(t)*v*sc,O[1]-Math.cos(t)*v*sc]))}Z" data-figure-style="fill:var(--red);fill-opacity:.25;stroke:var(--red);stroke-width:2.4"/>`;
  const L=[O[0]-Math.sin(ti)*RAD*1.05,O[1]-Math.cos(ti)*RAD*1.05];o+=`<circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="9" data-figure-style="fill:#e0a100"/><path class="e" marker-end="url(#c18-b-a)" d="M${(L[0]+Math.sin(ti)*14).toFixed(1)},${(L[1]+Math.cos(ti)*14).toFixed(1)}L${(O[0]-Math.sin(ti)*6).toFixed(1)},${(O[1]-Math.cos(ti)*6).toFixed(1)}"/>`;
  o+=svgTxt(O[0],O[1]+22,'radius ∝ ρ(kᵢ, kₒ), scaled to fit','ix');
  const sv=$('c18-brdf');sv.setAttribute('viewBox','0 0 680 284');sv.innerHTML=o;
  const Rv=R(ki);$('c18-rlog').textContent=`${['Lambertian, ρ = 0.8/π = 0.255','Normalised glossy lobe, albedo 0.8, exponent 20','Lambertian with ρ = 0.8 (the 1/π forgotten)'][bf]}. R(kᵢ) at θᵢ = ${$('c18-ti').value}° = ${Rv.toFixed(3)}${Rv>1.0001?': more light leaves than arrives, so this violates energy conservation':Rv>0.7999?' (all of the albedo)':' (less than the albedo: the cos θₒ weight shrinks a tilted lobe, and near grazing part of it points below the surface)'}. Peak ρ = ${mx.toFixed(2)} sr⁻¹.`;};
document.querySelectorAll('.chapter-text [data-bf]').forEach(b=>b.onclick=()=>{bf=+b.dataset.bf;draw();});$('c18-ti').oninput=draw;draw();
}

/* Figure 5: photometry */
{
let sp=2;const g=(x,m,a,b)=>{const s=x<m?a:b;return Math.exp(-0.5*((x-m)/s)**2);};
const yb=l=>0.821*g(l,568.8,46.9,40.5)+0.286*g(l,530.9,16.3,31.1);
const h=6.626e-34,c=2.998e8,k=1.381e-23,BB=(l,T)=>{const L=l*1e-9;return 1/(L**5*(Math.exp(h*c/(L*k*T))-1));};
const lines=[450,545,610];
const draw=()=>{const p=+$('c18-p').value,lam=Math.round(380+p*4.2),T=Math.round(1300+p*100);
  document.querySelectorAll('.chapter-text [data-sp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sp===sp?'true':'false'));
  $('c18-pv').textContent=sp===0?lam+' nm':sp===2?T+' K':'not used';
  const X0=50,W=590,Y0=240,H=190,L0=350,L1=1500,X=l=>X0+(l-L0)/(L1-L0)*W,Y=v=>Y0-v*H;
  let o=`<rect x="${X(380)}" y="${Y0-H}" width="${X(780)-X(380)}" height="${H}" data-figure-style="fill:var(--blue-soft);opacity:.6"/><line x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}" class="e"/>`;
  let eff=0,spec='';
  if(sp===0){eff=683*yb(lam);spec=`<line x1="${X(lam)}" y1="${Y0}" x2="${X(lam)}" y2="${Y(1)}" class="e r" data-figure-style="stroke-width:3"/>`;}
  else if(sp===1){let f=0;for(let l=400;l<=700;l++)f+=yb(l);eff=683*f/301;spec=`<path d="M${X(400)},${Y0}L${X(400)},${Y(0.8)}L${X(700)},${Y(0.8)}L${X(700)},${Y0}" fill="none" class="e r" data-figure-style="stroke-width:2.4"/>`;}
  else if(sp===2){let num=0,den=0,mx=0;for(let l=100;l<=100000;l+=(l<2000?1:20)){const d=l<2000?1:20,b=BB(l,T);den+=b*d;if(l>=360&&l<=830)num+=yb(l)*b*d;}eff=683*num/den;
    for(let l=L0;l<=L1;l+=5)mx=Math.max(mx,BB(l,T));spec=`<path d="${path(Array.from({length:231},(_,i)=>{const l=L0+i*5;return [X(l),Y(BB(l,T)/mx)];}))}" fill="none" class="e r" data-figure-style="stroke-width:2.4"/>`;}
  else{eff=683*lines.reduce((s,l)=>s+yb(l),0)/3;spec=lines.map(l=>`<line x1="${X(l)}" y1="${Y0}" x2="${X(l)}" y2="${Y(0.9)}" class="e r" data-figure-style="stroke-width:3"/>`).join('');}
  o+=`<path d="${path(Array.from({length:471},(_,i)=>[X(360+i),Y(yb(360+i))]))}" fill="none" class="e" data-figure-style="stroke-width:2.6;opacity:.55"/>`+spec;
  [400,555,700,1000,1500].forEach(l=>o+=svgTxt(X(l),Y0+18,l+'','ix'));o+=svgTxt(X0+W,Y0+36,'wavelength, nm','ix','end');
  o+=svgTxt(X(555),Y(1)-8,'ȳ(λ)','ix')+svgTxt(X(780)+6,Y0-H+16,'visible','ix','start');
  const sv=$('c18-lum');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  $('c18-llog').textContent=`${['Monochromatic '+lam+' nm','Flat spectrum, 400 to 700 nm','Blackbody at '+T+' K','Three narrow lines at 450, 545 and 610 nm'][sp]}: luminous efficacy ${eff.toFixed(1)} lm/W of emitted light (ideal maximum 683 at 555 nm).${sp===2?` ${(100*(1-(()=>{let a=0,b=0;for(let l=100;l<=100000;l+=(l<2000?1:20)){const d=l<2000?1:20,v=BB(l,T)*d;b+=v;if(l<=780)a+=v;}return a/b;})())).toFixed(0)}% of the power is beyond 780 nm.`:''}`;};
document.querySelectorAll('.chapter-text [data-sp]').forEach(b=>b.onclick=()=>{sp=+b.dataset.sp;draw();});$('c18-p').oninput=draw;draw();
}
}
