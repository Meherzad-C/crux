import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 19 figures */
{
const $=id=>document.getElementById(id);
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
const fx=(v,d=4)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
/* shared colour science */
const g=(x,m,a,b)=>{const s=x<m?a:b;return Math.exp(-0.5*((x-m)/s)**2);};
const xb=l=>1.056*g(l,599.8,37.9,31.0)+0.362*g(l,442.0,16.0,26.7)-0.065*g(l,501.1,20.4,26.2);
const yb=l=>0.821*g(l,568.8,46.9,40.5)+0.286*g(l,530.9,16.3,31.1);
const zb=l=>1.217*g(l,437.0,11.8,36.0)+0.681*g(l,459.0,26.0,13.8);
const XYZof=f=>{let X=0,Y=0,Z=0;for(let l=380;l<=780;l+=2){const v=f(l)*2;X+=v*xb(l);Y+=v*yb(l);Z+=v*zb(l);}return [X,Y,Z];};
const LOC=[[380,.1741,.0050],[400,.1733,.0048],[420,.1714,.0051],[440,.1644,.0109],[450,.1566,.0177],[460,.1440,.0297],[470,.1241,.0578],[475,.1096,.0868],[480,.0913,.1327],[485,.0687,.2007],[490,.0454,.2950],[495,.0235,.4127],[500,.0082,.5384],[505,.0039,.6548],[510,.0139,.7502],[515,.0389,.8120],[520,.0743,.8338],[525,.1142,.8262],[530,.1547,.8059],[535,.1929,.7816],[540,.2296,.7543],[545,.2658,.7243],[550,.3016,.6923],[555,.3373,.6589],[560,.3731,.6245],[565,.4087,.5896],[570,.4441,.5547],[575,.4788,.5202],[580,.5125,.4866],[585,.5448,.4544],[590,.5752,.4242],[595,.6029,.3965],[600,.6270,.3725],[610,.6658,.3340],[620,.6915,.3083],[630,.7079,.2920],[640,.7190,.2809],[650,.7260,.2740],[660,.7300,.2700],[680,.7334,.2666],[700,.7347,.2653]];
const det3=a=>a[0][0]*(a[1][1]*a[2][2]-a[1][2]*a[2][1])-a[0][1]*(a[1][0]*a[2][2]-a[1][2]*a[2][0])+a[0][2]*(a[1][0]*a[2][1]-a[1][1]*a[2][0]);
const solve3=(a,b)=>{const D=det3(a);return [0,1,2].map(k=>det3(a.map((r,i)=>r.map((v,j)=>j===k?b[i]:v)))/D);};
const inv3=a=>{const D=det3(a),c=(i,j)=>{const r=[0,1,2].filter(k=>k!==i),s=[0,1,2].filter(k=>k!==j);return ((i+j)%2?-1:1)*(a[r[0]][s[0]]*a[r[1]][s[1]]-a[r[0]][s[1]]*a[r[1]][s[0]]);};return [0,1,2].map(i=>[0,1,2].map(j=>c(j,i)/D));};
const mv=(M,v)=>M.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const SRGB2XYZ=[[0.4124,0.3576,0.1805],[0.2126,0.7152,0.0722],[0.0193,0.1192,0.9505]],XYZ2SRGB=inv3(SRGB2XYZ);
const enc=c=>{c=Math.max(0,Math.min(1,c));return c<=0.0031308?12.92*c:1.055*c**(1/2.4)-0.055;};
const css=rgb=>`rgb(${rgb.map(c=>Math.round(enc(c)*255)).join(',')})`;
const D65=[0.9505,1,1.0890];
const fL=r=>r>0.008856?Math.cbrt(r):7.787*r+16/116;
const lab=(X,W=D65)=>{const f=X.map((v,i)=>fL(v/W[i]));return [116*f[1]-16,500*(f[0]-f[1]),200*(f[1]-f[2])];};
const labInv=(L,W=D65)=>{const fy=(L[0]+16)/116,fxx=fy+L[1]/500,fz=fy-L[2]/200,inv=t=>t**3>0.008856?t**3:(t-16/116)/7.787;return [W[0]*inv(fxx),W[1]*inv(fy),W[2]*inv(fz)];};
const uv=([x,y])=>{const d=-2*x+12*y+3;return [4*x/d,9*y/d];};
const chrom=X=>{const s=X[0]+X[1]+X[2];return [X[0]/s,X[1]/s];};

/* Figure 1: chromaticity diagram */
{
const O=[60,345],S=360,P=([x,y])=>[O[0]+x*S,O[1]-y*S];let o=arrowDefs('c19-x');
o+=`<line x1="${O[0]}" y1="${O[1]}" x2="${O[0]+0.8*S}" y2="${O[1]}" class="e"/><line x1="${O[0]}" y1="${O[1]}" x2="${O[0]}" y2="${O[1]-0.88*S}" class="e"/>`;
for(let t=1;t<=8;t++){o+=svgTxt(O[0]+t/10*S,O[1]+16,(t/10).toFixed(1),'ix');if(t<=8)o+=svgTxt(O[0]-8,O[1]-t/10*S+4,(t/10).toFixed(1),'ix','end');}
o+=svgTxt(O[0]+0.8*S+12,O[1]+4,'x','ix','start')+svgTxt(O[0],O[1]-0.88*S-8,'y','ix');
o+=`<path d="${path(LOC.map(r=>P([r[1],r[2]])))}Z" fill="none" class="e" data-figure-style="stroke-width:2.4"/>`;
const lbl={400:[-14,4,'end'],480:[-10,4,'end'],500:[10,4,'start'],510:[10,4,'start'],520:[0,-10,'middle'],540:[8,-4,'start'],560:[10,0,'start'],580:[10,0,'start'],600:[10,0,'start'],620:[10,2,'start'],700:[8,6,'start']};
LOC.forEach(r=>{if(lbl[r[0]]){const p=P([r[1],r[2]]),[dx,dy,an]=lbl[r[0]];o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.5" class="fk"/>`+svgTxt(p[0]+dx,p[1]+dy,r[0],'ix',an);}});
const T=[[0.64,0.33],[0.30,0.60],[0.15,0.06]].map(P);o+=`<path d="${path(T)}Z" data-figure-style="fill:var(--red);fill-opacity:.08;stroke:var(--red);stroke-width:2"/>`;
const w=P([0.3127,0.3290]);o+=`<circle cx="${w[0]}" cy="${w[1]}" r="4" data-figure-style="fill:var(--ink)"/>`+svgTxt(w[0]+8,w[1]+14,'D65','ix','start');
o+=svgTxt(T[0][0]+8,T[0][1]+4,'R','ix','start')+svgTxt(T[1][0]+8,T[1][1],'G','ix','start')+svgTxt(T[2][0]-8,T[2][1]+4,'B','ix','end');
o+=svgTxt(P([0.45,0.12])[0],P([0.45,0.12])[1],'line of purples','ix');
o+=svgTxt(430,80,'spectral locus','ix','start')+`<line x1="430" y1="84" x2="${P([0.33,0.66])[0]+6}" y2="${P([0.33,0.66])[1]}" class="e" data-figure-style="opacity:.5"/>`+svgTxt(430,110,'sRGB gamut','ix r','start');
const sv=$('c19-xy');sv.setAttribute('viewBox','0 0 680 372');sv.innerHTML=o;
}

/* Figure 2: metamers */
{
let mt=0;const T=[l=>0.75+0.25*Math.sin((l-380)/60)+0.15*g(l,460,30,30),l=>0.08+0.85/(1+Math.exp(-(l-520)/12)),l=>8*g(l,500,4,4),l=>0.25+0.35*g(l,430,25,25)+0.3*g(l,650,40,40)];
const PR=[l=>g(l,610,18,18),l=>g(l,545,20,20),l=>g(l,462,14,14)],PX=PR.map(XYZof),A=[[PX[0][0],PX[1][0],PX[2][0]],[PX[0][1],PX[1][1],PX[2][1]],[PX[0][2],PX[1][2],PX[2][2]]];
const draw=()=>{document.querySelectorAll('.chapter-text [data-mt]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mt===mt?'true':'false'));
  const f=T[mt],X=XYZof(f),w=solve3(A,X),mix=l=>w[0]*PR[0](l)+w[1]*PR[1](l)+w[2]*PR[2](l),MX=XYZof(mix);
  const X0=50,W=440,Y0=250,H=200,Xl=l=>X0+(l-380)/400*W;let mx=0;for(let l=380;l<=780;l+=2)mx=Math.max(mx,f(l),Math.abs(mix(l)));const Y=v=>Y0-v/mx*H*0.9;
  let o=`<line x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}" class="e"/>`;
  o+=`<path d="${path(Array.from({length:201},(_,i)=>[Xl(380+2*i),Y(f(380+2*i))]))}" fill="none" class="e" data-figure-style="stroke-width:2.6"/>`;
  o+=`<path d="${path(Array.from({length:201},(_,i)=>[Xl(380+2*i),Y(mix(380+2*i))]))}" fill="none" class="e r" stroke-dasharray="6 4" data-figure-style="stroke-width:2.4"/>`;
  [400,500,600,700].forEach(l=>o+=svgTxt(Xl(l),Y0+18,l+' nm','ix'));
  o+=`<line x1="${X0+10}" y1="22" x2="${X0+34}" y2="22" class="e" data-figure-style="stroke-width:2.6"/>`+svgTxt(X0+40,26,'target','ix','start')+`<line x1="${X0+110}" y1="22" x2="${X0+134}" y2="22" class="e r" stroke-dasharray="6 4" data-figure-style="stroke-width:2.4"/>`+svgTxt(X0+140,26,'three-primary mix','ix','start');
  const BX=530,BY=170,bm=Math.max(...w.map(Math.abs));['R','G','B'].forEach((n,i)=>{const h=w[i]/bm*90,x=BX+i*42;o+=`<rect x="${x}" y="${(h>0?BY-h:BY).toFixed(1)}" width="30" height="${Math.abs(h).toFixed(1)}" data-figure-style="fill:${['#d9480f','#2e9e5b','#1f6fb2'][i]}"/>`+svgTxt(x+15,BY+(h<0?Math.abs(h)+16:16),n,'ix');});
  o+=`<line x1="${BX-8}" y1="${BY}" x2="${BX+126}" y2="${BY}" class="e"/>`+svgTxt(BX+60,40,'dial settings','ix');
  const rgb=mv(XYZ2SRGB,X.map(v=>v/XYZof(()=>1)[1]*0.9));o+=`<rect x="${BX}" y="${BY+40}" width="120" height="44" rx="4" data-figure-style="fill:${css(rgb.map(c=>Math.max(0,c)))};stroke:var(--ink)"/>`+svgTxt(BX+60,BY+100,'the colour (approx.)','ix');
  const sv=$('c19-meta');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  const neg=w.some(v=>v<0);$('c19-mlog').textContent=`Target XYZ = (${X.map(v=>v.toFixed(1)).join(', ')}); mix XYZ = (${MX.map(v=>v.toFixed(1)).join(', ')}): a match. Weights R ${fx(w[0],3)}, G ${fx(w[1],3)}, B ${fx(w[2],3)}.${neg?' A negative weight: this colour lies outside the primaries’ gamut.':' All positive: the primaries can show this colour.'}`;};
document.querySelectorAll('.chapter-text [data-mt]').forEach(b=>b.onclick=()=>{mt=+b.dataset.mt;draw();});draw();
}

/* Figure 3: matrix construction */
{
let cs=0,dg=0;const SP=[{n:'sRGB / BT.709',p:[[0.64,0.33],[0.30,0.60],[0.15,0.06]],w:[0.3127,0.3290],wn:'D65'},{n:'Adobe RGB (1998)',p:[[0.64,0.33],[0.21,0.71],[0.15,0.06]],w:[0.3127,0.3290],wn:'D65'},{n:'NTSC (1953)',p:[[0.67,0.33],[0.21,0.71],[0.14,0.08]],w:[0.3101,0.3162],wn:'C'},{n:'CIE RGB',p:[[0.7347,0.2653],[0.2738,0.7174],[0.1666,0.0089]],w:[1/3,1/3],wn:'E (equal energy)'}];
const build=s=>{const Z=s.p.map(([x,y])=>[x,y,1-x-y]),A=[0,1,2].map(i=>Z.map(z=>z[i])),W=[s.w[0]/s.w[1],1,(1-s.w[0]-s.w[1])/s.w[1]],S=solve3(A,W);return {M:A.map(r=>r.map((v,j)=>v*S[j])),S};};
const draw=()=>{document.querySelectorAll('.chapter-text [data-cs]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cs===cs?'true':'false'));document.querySelectorAll('.chapter-text [data-dg]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dg===dg?'true':'false'));
  const s=SP[cs],{M,S}=build(s),tr=dg?uv:(p=>p),O=[40,325],SC=dg?440:340,P=q=>{const t=tr(q);return [O[0]+t[0]*SC,O[1]-t[1]*SC];};
  let o=`<line x1="${O[0]}" y1="${O[1]}" x2="${O[0]+0.8*(dg?0.7:1)*SC}" y2="${O[1]}" class="e"/><line x1="${O[0]}" y1="${O[1]}" x2="${O[0]}" y2="${O[1]-(dg?0.62:0.88)*SC}" class="e"/>`;
  o+=`<path d="${path(LOC.map(r=>P([r[1],r[2]])))}Z" fill="none" class="e" data-figure-style="stroke-width:2"/>`;
  o+=`<path d="${path(SP[0].p.map(P))}Z" fill="none" data-figure-style="stroke:var(--muted);stroke-width:1.6;stroke-dasharray:5 4"/>`;
  o+=`<path d="${path(s.p.map(P))}Z" data-figure-style="fill:var(--red);fill-opacity:.1;stroke:var(--red);stroke-width:2.4"/>`;
  const w=P(s.w);o+=`<circle cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="4" data-figure-style="fill:var(--ink)"/>`;
  o+=svgTxt(O[0]+6,O[1]+18,dg?'u′ →':'x →','ix','start')+svgTxt(O[0]+4,O[1]-(dg?0.62:0.88)*SC-6,dg?'v′':'y','ix','start');
  const MX0=400;o+=svgTxt(MX0,40,'RGB → XYZ','nl','start');M.forEach((r,i)=>r.forEach((v,j)=>{o+=`<rect x="${MX0+j*84}" y="${56+i*30}" width="78" height="26" rx="3" class="nd"/>`+svgTxt(MX0+39+j*84,74+i*30,v.toFixed(4),'ix');}));
  o+=svgTxt(MX0,170,`S = (${S.map(v=>v.toFixed(4)).join(', ')})`,'ix','start')+svgTxt(MX0,194,`white ${s.wn}: (${s.w.map(v=>v.toFixed(4)).join(', ')})`,'ix','start');
  o+=`<line x1="${MX0}" y1="226" x2="${MX0+24}" y2="226" data-figure-style="stroke:var(--red);stroke-width:2.4"/>`+svgTxt(MX0+30,230,s.n,'ix','start')+`<line x1="${MX0}" y1="250" x2="${MX0+24}" y2="250" data-figure-style="stroke:var(--muted);stroke-width:1.6;stroke-dasharray:5 4"/>`+svgTxt(MX0+30,254,'sRGB for comparison','ix','start');
  const sv=$('c19-mat');sv.setAttribute('viewBox','0 0 680 352');sv.innerHTML=o;
  const area=q=>{const t=q.map(tr);return Math.abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]))/2;};
  $('c19-xlog').textContent=`${s.n}: luminance row Y = ${M[1][0].toFixed(4)} R + ${M[1][1].toFixed(4)} G + ${M[1][2].toFixed(4)} B. Gamut area ${(area(s.p)/area(SP[0].p)).toFixed(2)}× sRGB's on the ${dg?'u′v′':'xy'} diagram.`;};
document.querySelectorAll('.chapter-text [data-cs]').forEach(b=>b.onclick=()=>{cs=+b.dataset.cs;draw();});document.querySelectorAll('.chapter-text [data-dg]').forEach(b=>b.onclick=()=>{dg=+b.dataset.dg;draw();});draw();
}

/* Figure 4: equal-ΔE loops */
{
let lg=0;
const draw=()=>{const de=+$('c19-de').value;$('c19-dev').textContent=de;document.querySelectorAll('.chapter-text [data-lg]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lg===lg?'true':'false'));
  const tr=lg?uv:(p=>p),O=[60,330],SC=lg?520:380,P=q=>{const t=tr(q);return [O[0]+t[0]*SC,O[1]-t[1]*SC];};
  let o=`<path d="${path(LOC.map(r=>P([r[1],r[2]])))}Z" fill="none" class="e" data-figure-style="stroke-width:2"/><path d="${path([[0.64,0.33],[0.30,0.60],[0.15,0.06]].map(P))}Z" fill="none" data-figure-style="stroke:var(--muted);stroke-dasharray:4 4"/>`;
  const inG=X=>{const r=mv(XYZ2SRGB,X);return r.every(c=>c>=-1e-6&&c<=1+1e-6);};let sizes=[];
  for(let a=-60;a<=60;a+=30)for(let b=-60;b<=60;b+=30){const L=60,cX=labInv([L,a,b]);if(!inG(cX))continue;const c=P(chrom(cX));
    const pts=[];let area=0;for(let k=0;k<=48;k++){const t=k/48*2*Math.PI,X=labInv([L,a+de*Math.cos(t),b+de*Math.sin(t)]);pts.push(P(chrom(X)));}
    for(let k=0;k<48;k++)area+=pts[k][0]*pts[k+1][1]-pts[k+1][0]*pts[k][1];sizes.push(Math.abs(area/2));
    o+=`<path d="${path(pts)}Z" data-figure-style="fill:${css(mv(XYZ2SRGB,cX))};fill-opacity:.85;stroke:var(--ink);stroke-width:1"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="1.6" data-figure-style="fill:var(--ink)"/>`;}
  o+=svgTxt(O[0],O[1]+18,lg?'u′, v′ diagram':'x, y diagram','ix','start');
  const sv=$('c19-lab');sv.setAttribute('viewBox','0 0 680 362');sv.innerHTML=o;
  $('c19-llog').textContent=`${sizes.length} colours at L* = 60. Loop areas on the ${lg?'u′v′':'xy'} diagram vary by a factor of ${(Math.max(...sizes)/Math.min(...sizes)).toFixed(1)} between the largest and smallest, although every loop is the same CIELAB difference (ΔE*ab = ${de}). Neither diagram is a perceptual map.`;};
document.querySelectorAll('.chapter-text [data-lg]').forEach(b=>b.onclick=()=>{lg=+b.dataset.lg;draw();});$('c19-de').oninput=draw;draw();
}

/* Figure 5: von Kries adaptation */
{
let il=2;const TK=[2856,3500,6500,12000];
const h=6.626e-34,c=2.998e8,k=1.381e-23,BB=(l,T)=>{const L=l*1e-9;return 1/(L**5*(Math.exp(h*c/(L*k*T))-1));};
const R=[l=>0.85,l=>0.5,l=>0.18,l=>0.08+0.7*g(l,640,60,60),l=>0.08+0.75/(1+Math.exp(-(l-570)/15)),l=>0.06+0.55*g(l,540,35,35),l=>0.06+0.6*g(l,460,30,40),l=>0.1+0.5*g(l,420,30,30)+0.5*g(l,680,50,50),l=>0.05+0.5*g(l,500,30,30),l=>0.1+0.55/(1+Math.exp(-(l-600)/20)),l=>0.2+0.3*g(l,580,50,60),l=>0.12+0.4*g(l,470,50,60)];
const HPE=[[0.38971,0.68898,-0.07868],[-0.22981,1.18340,0.04641],[0,0,1]],HPEi=inv3(HPE);
const lit=(refl,T)=>{const n=BB(560,T);return XYZof(l=>refl(l)*BB(l,T)/n);};
const draw=()=>{document.querySelectorAll('.chapter-text [data-il]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.il===il?'true':'false'));
  const T=TK[il],vk=$('c19-vk').checked,Wt=lit(()=>1,T),Wd=lit(()=>1,6504),sc=1/Wt[1],sd=1/Wd[1];
  const Lw=mv(HPE,Wt.map(v=>v*sc)),Ld=mv(HPE,Wd.map(v=>v*sd));let o='',err=0;
  R.forEach((r,i)=>{const X=lit(r,T).map(v=>v*sc),Xd=lit(r,6504).map(v=>v*sd),L=mv(HPE,X),Xa=mv(HPEi,L.map((v,j)=>v/Lw[j]*Ld[j]));
    const show=[X,vk?Xa:null];const x=22+i*54;o+=`<rect x="${x}" y="40" width="48" height="70" rx="4" data-figure-style="fill:${css(mv(XYZ2SRGB,X))}"/>`;
    if(vk)o+=`<rect x="${x}" y="130" width="48" height="70" rx="4" data-figure-style="fill:${css(mv(XYZ2SRGB,Xa))}"/>`;
    o+=`<rect x="${x}" y="220" width="48" height="36" rx="4" data-figure-style="fill:${css(mv(XYZ2SRGB,Xd))}"/>`;
    const a=lab(vk?Xa:X),d=lab(Xd);err+=Math.hypot(a[0]-d[0],a[1]-d[1],a[2]-d[2]);});
  o+=svgTxt(22,30,`lit by ${T} K, camera fixed for daylight`,'ix','start')+(vk?svgTxt(22,124,'after von Kries adaptation to the illuminant','ix','start'):svgTxt(22,170,'(adaptation off)','ix','start'))+svgTxt(22,214,'reference: same patches under 6500 K light','ix','start');
  const sv=$('c19-adapt');sv.setAttribute('viewBox','0 0 680 266');sv.innerHTML=o;
  const wc=chrom(Wt);$('c19-alog').textContent=`Illuminant ${T} K, white chromaticity (${wc[0].toFixed(3)}, ${wc[1].toFixed(3)}). Mean difference from the 6500 K reference: ΔE*ab ≈ ${(err/R.length).toFixed(1)} ${vk?'after adaptation':'without adaptation'}.`;};
document.querySelectorAll('.chapter-text [data-il]').forEach(b=>b.onclick=()=>{il=+b.dataset.il;draw();});$('c19-vk').onchange=draw;draw();
}
}
