import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 5 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{const s=(+v).toFixed(d);return (s==='-0.00'||s==='-0.0'||s==='-0'?s.slice(1):s).replace('-','−');};
/* Figure 1: determinant rules */
{
let o=arrowDefs('c5-d');const S=46;
const par=(x0,y0,a,b,cls,lab)=>{const P=v=>[x0+v[0]*S,y0-v[1]*S];const q=[[0,0],a,[a[0]+b[0],a[1]+b[1]],b].map(P);
  return `<path d="M${q.map(p=>p.join(',')).join('L')}Z" class="${cls}" data-figure-style="opacity:.75;stroke:var(--ink);stroke-width:1"/>`+
  `<path class="e" data-figure-style="stroke-width:2" marker-end="url(#c5-d-a)" d="M${P([0,0])}L${P(a)}"/><path class="e" data-figure-style="stroke:var(--blue);stroke-width:2" marker-end="url(#c5-d-b)" d="M${P([0,0])}L${P(b)}"/>`+svgTxt(x0+ (a[0]+b[0])*S/2,y0+22,lab,'ix');};
o+=svgTxt(110,24,'|ab| = signed area','gl')+par(40,190,[2.4,0.3],[0.8,2.2],'fr','area 5.04')+svgTxt(40+2.4*S+8,190-0.3*S,'a','nl','start')+svgTxt(40+0.8*S-8,190-2.2*S,'b','nl b','end');
o+=svgTxt(340,24,'scale a side: × k','gl')+par(250,190,[1.2,0.15],[0.8,2.2],'fm','area 2.52')+par(250,190,[2.4,0.3],[0.8,2.2],'fr','')+svgTxt(340,236,'k = 2 doubles it','ix');
o+=svgTxt(570,24,'shear: area unchanged','gl')+par(480,190,[2.4,0.3],[0.8,2.2],'fm','')+par(480,190,[2.4,0.3],[0.8+1.2,2.2+0.15],'fr','b + 0.5a: still 5.04');
const sv=$('c5-det');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
}

/* Figure 2: row and column views */
{
let o=arrowDefs('c5-m');
o+=svgTxt(20,30,'row view: yᵢ = rowᵢ · x','gl','start');
o+=`<text class="nl mono" x="30" y="80">[ 2  −1 ] · (1, 2) = 2 − 2 = 0</text><text class="nl mono" x="30" y="112">[ 1   1 ] · (1, 2) = 1 + 2 = 3</text>`;
o+=svgTxt(30,150,'so y = (0, 3)','el','start');
const O=[480,210],S=40,P=v=>[O[0]+v[0]*S,O[1]-v[1]*S];
o+=svgTxt(380,30,'column view: y = 1·c₁ + 2·c₂','gl','start');
o+=`<line class="gr" x1="${O[0]-140}" y1="${O[1]}" x2="${O[0]+140}" y2="${O[1]}"/><line class="gr" x1="${O[0]}" y1="${O[1]+20}" x2="${O[0]}" y2="${O[1]-150}"/>`;
o+=`<path class="e" data-figure-style="stroke-width:2.4" marker-end="url(#c5-m-a)" d="M${P([0,0])}L${P([2,1])}"/>`+svgTxt(P([2,1])[0]+6,P([2,1])[1]+4,'1·c₁ = (2, 1)','ix','start');
o+=`<path class="e" data-figure-style="stroke:var(--blue);stroke-width:2.4" marker-end="url(#c5-m-b)" d="M${P([2,1])}L${P([0,3])}"/>`+svgTxt(P([1,2])[0]+12,P([1,2])[1],'2·c₂ = (−2, 2)','ix b','start');
o+=`<path class="e r" data-figure-style="stroke-width:2.4" marker-end="url(#c5-m-r)" d="M${P([0,0])}L${P([0,3])}"/>`+svgTxt(P([0,3])[0]-8,P([0,3])[1]+4,'y = (0, 3)','nl r','end');
const sv=$('c5-mult');sv.setAttribute('viewBox','0 0 680 240');sv.innerHTML=o;
}

/* Figure 3: Cramer's rule */
{
const A=[[3,7,2],[2,-4,-3],[5,2,1]];
const det3=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
const draw=()=>{const b=[1,2,3].map(k=>+$('c5-b'+k).value);b.forEach((v,i)=>$('c5-b'+(i+1)+'v').textContent=fx(v,0));
  const D=det3(A);let o='';
  const mat=(x0,y0,m,hc,lab,val)=>{let s='';for(let i=0;i<3;i++)for(let j=0;j<3;j++){const hl=j===hc;s+=`<rect x="${x0+j*34}" y="${y0+i*28}" width="32" height="26" rx="3" class="nd${hl?' ce h':''}"/>`+svgTxt(x0+j*34+16,y0+i*28+18,fx(m[i][j],0),'nl');}
    return s+svgTxt(x0+51,y0+104,lab,'el')+svgTxt(x0+51,y0+122,'= '+fx(val,0),'nl'+(hc>=0?' r':''));};
  o+=mat(10,20,A,-1,'|A|',D);
  const names=['x','y','z'],sol=[];
  for(let k=0;k<3;k++){const M=A.map((r,i)=>r.map((v,j)=>j===k?b[i]:v)),dk=det3(M);sol.push(dk/D);o+=mat(10+(k+1)*168,20,M,k,`|A with col ${k+1} = b|`,dk);}
  o+=svgTxt(340,180,`x = ${fx(sol[0],3)},  y = ${fx(sol[1],3)},  z = ${fx(sol[2],3)}`,'nl r');
  const sv=$('c5-cramer');sv.setAttribute('viewBox','0 0 690 196');sv.innerHTML=o;
  const chk=A.map(r=>r[0]*sol[0]+r[1]*sol[1]+r[2]*sol[2]);
  $('c5-clog').textContent=`|A| = ${fx(D,0)}. Each unknown = its numerator determinant ÷ ${fx(D,0)}. Check: A·(x, y, z) = (${chk.map(v=>fx(v,3)).join(', ')}) = b.`;};
[1,2,3].forEach(k=>$('c5-b'+k).oninput=draw);draw();
}

/* Figure 4: 2x2 playground */
{
const ids=['m11','m12','m21','m22'];const pre=[[2,1,1,1],[1,1,0,1],[Math.SQRT1_2,-Math.SQRT1_2,Math.SQRT1_2,Math.SQRT1_2],[2,1,1,0.5]];
const draw=()=>{const [a,b,c,d]=ids.map(k=>+$('c5-'+k).value/10);ids.forEach((k,i)=>$('c5-'+k+'v').textContent=fx([a,b,c,d][i],1));
  const S=46,O=[340,165],P=v=>[O[0]+v[0]*S,O[1]-v[1]*S],T=v=>[a*v[0]+b*v[1],c*v[0]+d*v[1]];let o=arrowDefs('c5-p');
  o+=`<clipPath id="c5-pc"><rect x="0" y="0" width="680" height="330"/></clipPath><g clip-path="url(#c5-pc)">`;
  for(let k=-7;k<=7;k++)o+=`<line class="gr" x1="${P([k,-4])[0]}" y1="${P([k,-4])[1]}" x2="${P([k,4])[0]}" y2="${P([k,4])[1]}" data-figure-style="opacity:.35"/><line class="gr" x1="${P([-8,k])[0]}" y1="${P([-8,k])[1]}" x2="${P([8,k])[0]}" y2="${P([8,k])[1]}" data-figure-style="opacity:.35"/>`;
  const sq=[[0,0],[1,0],[1,1],[0,1]];o+=`<path d="M${sq.map(P).join('L')}Z" fill="none" class="e" stroke-dasharray="4 3"/>`;
  const det=a*d-b*c;o+=`<path d="M${sq.map(T).map(P).join('L')}Z" class="fr" data-figure-style="opacity:${det<0?0.35:0.55};stroke:var(--red);stroke-width:2;${det<0?'stroke-dasharray:5 3':''}"/>`;
  let ci='',ce='';for(let k=0;k<=72;k++){const t=k/72*2*Math.PI,v=[Math.cos(t),Math.sin(t)];ci+=(k?'L':'M')+P(v).join(',');ce+=(k?'L':'M')+P(T(v)).join(',');}
  o+=`<path d="${ci}" fill="none" class="e" data-figure-style="opacity:.4"/><path d="${ce}" fill="none" class="e" data-figure-style="stroke-width:2"/>`;
  const tr=a+d,disc=tr*tr-4*det;let ev='none (complex eigenvalues: it rotates every direction)';
  if(disc>=-1e-9){const r=Math.sqrt(Math.max(0,disc)),ls=[(tr+r)/2,(tr-r)/2];const vs=ls.map(l=>{let v=Math.abs(b)>1e-9?[b,l-a]:Math.abs(c)>1e-9?[l-d,c]:(Math.abs(l-a)<1e-9?[1,0]:[0,1]);const n=Math.hypot(...v)||1;return v.map(x=>x/n);});
    vs.forEach(v=>{o+=`<line class="e" data-figure-style="stroke:var(--blue);stroke-width:1.6;opacity:.9" x1="${P([-v[0]*7,-v[1]*7])[0]}" y1="${P([-v[0]*7,-v[1]*7])[1]}" x2="${P([v[0]*7,v[1]*7])[0]}" y2="${P([v[0]*7,v[1]*7])[1]}"/>`;});
    ev=`λ = ${fx(ls[0],3)} along (${fx(vs[0][0])}, ${fx(vs[0][1])}) and λ = ${fx(ls[1],3)} along (${fx(vs[1][0])}, ${fx(vs[1][1])})`+(Math.abs(vs[0][0]*vs[1][0]+vs[0][1]*vs[1][1])<1e-6?' (perpendicular)':'');}
  const p=a*a+c*c,q=a*b+c*d,r=b*b+d*d,m=(p+r)/2,h=Math.sqrt(((p-r)/2)**2+q*q),s1=Math.sqrt(Math.max(0,m+h)),s2=Math.sqrt(Math.max(0,m-h));
  o+='</g>';o+=svgTxt(16,24,`det = ad − bc = ${fx(det,3)}`,'nl r','start')+svgTxt(16,44,`σ₁ = ${fx(s1,3)}, σ₂ = ${fx(s2,3)} (σ₁σ₂ = |det|)`,'ix','start');
  const sv=$('c5-play');sv.setAttribute('viewBox','0 0 680 330');sv.innerHTML=o;
  $('c5-plog').textContent=`Eigenvectors: ${ev}. ${Math.abs(det)<1e-6?'Determinant 0: the square collapses to a line, so the matrix is singular (no inverse).':det<0?'Negative determinant: orientation flips (a reflection is involved).':''}`;};
ids.forEach(k=>$('c5-'+k).oninput=draw);
document.querySelectorAll('.chapter-text [data-pre]').forEach(btn=>btn.onclick=()=>{pre[+btn.dataset.pre].forEach((v,i)=>$('c5-'+ids[i]).value=Math.round(v*10));document.querySelectorAll('.chapter-text [data-pre]').forEach(x=>x.setAttribute('aria-pressed',x===btn?'true':'false'));draw();});
draw();
}

/* Figure 5: SVD of the shear */
{
const A=[[1,1],[0,1]],lam1=(3+Math.sqrt(5))/2,lam2=(3-Math.sqrt(5))/2;
// eigenvectors of A^T A = [[1,1],[1,2]]
const v1=(()=>{const v=[1,lam1-1],n=Math.hypot(...v);return v.map(x=>x/n);})(),v2=[-v1[1],v1[0]],s=[Math.sqrt(lam1),Math.sqrt(lam2)];
const mul=(M,v)=>[M[0][0]*v[0]+M[0][1]*v[1],M[1][0]*v[0]+M[1][1]*v[1]];
const u1=mul(A,v1).map(x=>x/s[0]),u2=mul(A,v2).map(x=>x/s[1]);
const Vt=v=>[v1[0]*v[0]+v1[1]*v[1],v2[0]*v[0]+v2[1]*v[1]],Sm=v=>[s[0]*v[0],s[1]*v[1]],Um=v=>[u1[0]*v[0]+u2[0]*v[1],u1[1]*v[0]+u2[1]*v[1]];
const stages=[['unit circle',v=>v],['after Vᵀ (rotate)',Vt],['after S (×1.618, ×0.618)',v=>Sm(Vt(v))],['after U (rotate) = Ax',v=>Um(Sm(Vt(v)))]];
let o='';const S=44;
stages.forEach(([lab,f],i)=>{const O=[85+i*170,110],P=v=>[O[0]+v[0]*S,O[1]-v[1]*S];
  o+=`<line class="gr" x1="${O[0]-75}" y1="${O[1]}" x2="${O[0]+75}" y2="${O[1]}"/><line class="gr" x1="${O[0]}" y1="${O[1]-90}" x2="${O[0]}" y2="${O[1]+90}"/>`;
  let d='';for(let k=0;k<=72;k++){const t=k/72*2*Math.PI;d+=(k?'L':'M')+P(f([Math.cos(t),Math.sin(t)])).join(',');}
  o+=`<path d="${d}" class="fb" data-figure-style="opacity:.35;stroke:var(--blue);stroke-width:1.8"/>`;
  const a=P(f([1,0])),b=P(f([0,1]));o+=`<line class="e r" data-figure-style="stroke-width:2.2" x1="${O[0]}" y1="${O[1]}" x2="${a[0]}" y2="${a[1]}"/><circle class="fr" cx="${a[0]}" cy="${a[1]}" r="4"/><line class="e" data-figure-style="stroke-width:2.2" x1="${O[0]}" y1="${O[1]}" x2="${b[0]}" y2="${b[1]}"/><circle class="fk" cx="${b[0]}" cy="${b[1]}" r="4"/>`;
  o+=svgTxt(O[0],O[1]+112,lab,'ix');});
const chk=Um(Sm(Vt([1,0]))),chk2=Um(Sm(Vt([0,1])));
o+=svgTxt(340,252,`check: U S Vᵀ sends (1, 0) to (${fx(chk[0])}, ${fx(chk[1])}) and (0, 1) to (${fx(chk2[0])}, ${fx(chk2[1])}), the columns of the shear`,'ix');
const sv=$('c5-svd');sv.setAttribute('viewBox','0 0 680 264');sv.innerHTML=o;
}
}
