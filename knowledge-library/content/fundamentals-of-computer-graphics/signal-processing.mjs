import { svgTxt } from '../figures.js';

/* Chapter 9 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
const F={
 box:x=>(x>=-0.5&&x<0.5)?1:0,
 tent:x=>Math.max(0,1-Math.abs(x)),
 gauss:x=>Math.abs(x)>1.5?0:Math.exp(-x*x/0.5)/(0.5*Math.sqrt(2*Math.PI)),
 bspl:x=>{const a=Math.abs(x);if(a<=1){const t=1-a;return (-3*t*t*t+3*t*t+3*t+1)/6;}if(a<=2){const t=2-a;return t*t*t/6;}return 0;},
 cr:x=>{const a=Math.abs(x);if(a<=1){const t=1-a;return (-3*t*t*t+4*t*t+t)/2;}if(a<=2){const t=2-a;return (t*t*t-t*t)/2;}return 0;}};
F.mitch=x=>F.bspl(x)/3+2*F.cr(x)/3;
const RAD={box:0.5,tent:1,gauss:1.5,bspl:2,cr:2,mitch:2};

/* Figure 1: aliasing */
{
const draw=()=>{const spc=+$('c9-spc').value/10;$('c9-spcv').textContent=spc.toFixed(1);
  const X0=20,W=640,Y0=110,A=70,cyc=spc<2.5?5:3,X=x=>X0+x/cyc*W,Y=v=>Y0-v*A;let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/>`;
  let d='';for(let k=0;k<=600;k++){const x=k/600*cyc;d+=(k?'L':'M')+X(x).toFixed(1)+','+Y(Math.sin(2*Math.PI*x)).toFixed(1);}
  o+=`<path d="${d}" fill="none" data-figure-style="stroke:var(--blue);stroke-width:1.8;opacity:.8"/>`;
  const fs=spc,fa=1-fs*Math.round(1/fs);
  if(spc<2){let e='';for(let k=0;k<=600;k++){const x=k/600*cyc;e+=(k?'L':'M')+X(x).toFixed(1)+','+Y(Math.sin(2*Math.PI*fa*x)).toFixed(1);}o+=`<path d="${e}" fill="none" class="e r" stroke-dasharray="6 4" data-figure-style="stroke-width:2.2"/>`;}
  for(let i=0;i/fs<=cyc+1e-9;i++){const x=i/fs;o+=`<circle class="fk" cx="${X(x)}" cy="${Y(Math.sin(2*Math.PI*x))}" r="4"/>`;}
  const sv=$('c9-alias');sv.setAttribute('viewBox','0 0 680 200');sv.innerHTML=o;
  $('c9-alog').textContent=spc>=2?`${spc.toFixed(1)} samples per cycle is above the Nyquist rate of 2, so the samples pin down the original frequency.`:`${spc.toFixed(1)} samples per cycle is below 2: the same samples fit a wave of frequency ${fx(Math.abs(fa),2)} (dashed, ${fa<0?'phase-flipped':'same phase'}), the alias. A 10 kHz tone sampled at 8 kHz becomes 6 kHz the same way.`;};
$('c9-spc').oninput=draw;draw();
}

/* Figure 2: discrete convolution */
{
let cf=0,cs=0;const N=40;
const FL=[[2,[1,1,1,1,1].map(v=>v/5)],[2,[1,4,6,4,1].map(v=>v/16)],[0,[1]],[2,[-1,-1,4,-1,-1].map(v=>v/5)]];
const sig=k=>k?Array.from({length:N},(_,i)=>0.45+0.3*Math.sin(i/3.2)+0.18*Math.sin(i*2.7+1)+(i>24&&i<30?0.25:0)):Array.from({length:N},(_,i)=>i>=20?1:0);
const draw=()=>{const ci=+$('c9-ci').value;$('c9-civ').textContent=ci;
  document.querySelectorAll('.chapter-text [data-cf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cf===cf?'true':'false'));document.querySelectorAll('.chapter-text [data-cs]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cs===cs?'true':'false'));
  const a=sig(cs),[r,b]=FL[cf],at=i=>a[Math.max(0,Math.min(N-1,i))];
  const out=a.map((_,i)=>{let s=0;for(let j=i-r;j<=i+r;j++)s+=at(j)*b[i-j+r];return s;});
  const X0=20,bw=16,X=i=>X0+i*bw,T=[120,280],H=80;let o='';
  o+=svgTxt(X0,18,'input a','ix','start')+svgTxt(X0,178,'output a ⋆ b','ix','start');
  a.forEach((v,i)=>{o+=`<rect x="${X(i)+2}" y="${T[0]-v*H}" width="${bw-4}" height="${v*H}" class="fb" data-figure-style="opacity:${Math.abs(i-ci)<=r?1:.45}"/>`;});
  out.forEach((v,i)=>{const h=v*H,y=v>=0?T[1]-h:T[1];o+=`<rect x="${X(i)+2}" y="${y}" width="${bw-4}" height="${Math.abs(h)}" class="${i===ci?'fr':'fm'}" data-figure-style="opacity:${i===ci?1:.6}"/>`;});
  o+=`<line class="gr" x1="${X0}" y1="${T[0]}" x2="${X(N)}" y2="${T[0]}"/><line class="gr" x1="${X0}" y1="${T[1]}" x2="${X(N)}" y2="${T[1]}"/>`;
  o+=`<path class="e r" data-figure-style="stroke-width:2" fill="none" d="M${X(ci-r)},${T[0]+8}L${X(ci-r)},${T[0]+14}L${X(ci+r+1)},${T[0]+14}L${X(ci+r+1)},${T[0]+8}"/>`;
  b.forEach((w,k)=>{const j=ci-r+k;if(j>=0&&j<N)o+=svgTxt(X(j)+bw/2,T[0]+28+(k%2)*13,fx(w,2).replace('0.','.'),'ix r');});
  o+=`<line class="e r" stroke-dasharray="3 3" x1="${X(ci)+bw/2}" y1="${T[0]+34}" x2="${X(ci)+bw/2}" y2="${T[1]-out[ci]*H-4}"/>`;
  const sv=$('c9-conv');sv.setAttribute('viewBox',`0 0 ${X(N)+20} 300`);sv.innerHTML=o;
  const terms=b.map((w,k)=>`${fx(w,3)}×${fx(at(ci-r+k),2)}`);
  $('c9-clog').textContent=`(a ⋆ b)[${ci}] = ${terms.length>5?terms.slice(0,5).join(' + ')+'…':terms.join(' + ')} = ${fx(out[ci],3)}.`+(cs===0&&cf===0?' Across the step, the output climbs 0, .2, .4, .6, .8, 1: the book\'s five-sample ramp.':'');};
document.querySelectorAll('.chapter-text [data-cf]').forEach(b=>b.onclick=()=>{cf=+b.dataset.cf;draw();});document.querySelectorAll('.chapter-text [data-cs]').forEach(b=>b.onclick=()=>{cs=+b.dataset.cs;draw();});$('c9-ci').oninput=draw;draw();
}

/* Figure 3: filter gallery */
{
const L=[['box','box'],['tent','tent'],['gauss','Gaussian σ = ½'],['bspl','B-spline'],['cr','Catmull–Rom'],['mitch','Mitchell–Netravali']];
const cont={box:'discontinuous',tent:'C⁰',gauss:'C∞',bspl:'C²',cr:'C¹',mitch:'C¹'};
let o='';const W=100,H=70;
L.forEach(([k,n],i)=>{const x0=14+i*111,y0=20,X=x=>x0+(x+2)/4*W,Y=v=>y0+H-v*H/1.05;
  o+=`<rect class="nd ce" x="${x0}" y="${y0-8}" width="${W}" height="${H+22}" rx="4"/><line class="gr" x1="${x0}" y1="${Y(0)}" x2="${x0+W}" y2="${Y(0)}"/>`;
  let d='';for(let s=0;s<=400;s++){const x=-2+s/100,v=F[k](x);d+=(s&&!(k==='box'&&(Math.abs(x+0.5)<0.006||Math.abs(x-0.5)<0.006))?'L':'M')+X(x).toFixed(1)+','+Y(v).toFixed(1);}
  o+=`<path d="${d}" fill="none" class="e r" data-figure-style="stroke-width:2"/>`+svgTxt(x0+W/2,y0+H+30,n,'el');
  const interp=Math.abs(F[k](0)-1)<1e-6&&[1,2].every(i=>Math.abs(F[k](i))<1e-6&&Math.abs(F[k](-i))<1e-6);
  let rip=0;for(let s=0;s<50;s++){const x=s/50;let t=0;for(let i=-4;i<=4;i++)t+=F[k](x+i);rip=Math.max(rip,Math.abs(t-1));}
  let neg=0;for(let s=0;s<=400;s++)neg=Math.min(neg,F[k](-2+s/100));
  [['interpolates',interp],['ripple-free',rip<1e-3],['no negative lobes',neg>-1e-9]].forEach(([lab,ok],j)=>o+=svgTxt(x0+4,y0+H+50+j*16,(ok?'✓ ':'✗ ')+lab,ok?'ix':'ix r','start'));
  o+=svgTxt(x0+4,y0+H+98,cont[k],'ix b','start');});
const sv=$('c9-gallery');sv.setAttribute('viewBox','0 0 680 196');sv.innerHTML=o;
}

/* Figure 4: reconstruction */
{
let rf=4;const keys=['box','tent','gauss','bspl','cr','mitch'],names=['box','tent','Gaussian (σ = ½)','B-spline','Catmull–Rom','Mitchell–Netravali'];
const a=Array.from({length:20},(_,i)=>i<6?0.3:i<11?0.85:0.5+0.3*Math.sin((i-11)*0.8));
const draw=()=>{const k=keys[rf],f=F[k],R=RAD[k],norm=$('c9-norm').checked,copies=$('c9-copies').checked;
  document.querySelectorAll('.chapter-text [data-rf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rf===rf?'true':'false'));
  const X0=30,W=620,Y0=230,H=180,X=x=>X0+x/19*W,Y=v=>Y0-v*H;let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y(1)}" x2="${X0+W}" y2="${Y(1)}" stroke-dasharray="3 4"/>`;
  if(copies)a.forEach((v,i)=>{let d='';for(let s=0;s<=80;s++){const x=i-R+s/80*2*R;if(x<0||x>19)continue;d+=(d?'L':'M')+X(x).toFixed(1)+','+Y(v*f(x-i)).toFixed(1);}o+=`<path d="${d}" fill="none" data-figure-style="stroke:var(--muted);stroke-width:1;opacity:.6"/>`;});
  let d='',mx=-9,mn=9,rip=0;
  for(let s=0;s<=1900;s++){const x=s/100;let sum=0,wt=0;for(let i=Math.ceil(x-R);i<=Math.floor(x+R);i++){if(i<0||i>19)continue;const w=f(x-i);sum+=a[i]*w;wt+=w;}
    const v=norm&&wt?sum/wt:sum;d+=(s?'L':'M')+X(x).toFixed(1)+','+Y(v).toFixed(1);if(x>=7&&x<=10){mx=Math.max(mx,v);}if(x>=1&&x<=4){rip=Math.max(rip,Math.abs(v-0.3));}if(x>=2&&x<=5)mn=Math.min(mn,v);}
  o+=`<path d="${d}" fill="none" class="e r" data-figure-style="stroke-width:2.6"/>`;
  a.forEach((v,i)=>o+=`<circle class="fk" cx="${X(i)}" cy="${Y(v)}" r="4.5"/>`);
  const sv=$('c9-recon');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
  $('c9-rlog').textContent=`${names[rf]}: overshoot above the step = ${fx(Math.max(0,mx-0.85),3)}, ripple on the flat part = ${fx(rip,3)}${norm?' (normalised by summed weights)':''}.`;};
document.querySelectorAll('.chapter-text [data-rf]').forEach(b=>b.onclick=()=>{rf=+b.dataset.rf;draw();});$('c9-norm').onchange=draw;$('c9-copies').onchange=draw;draw();
}

/* separable filtering of a greyscale/colour float image */
const sepFilter=(img,w,h,ker,r)=>{const tmp=new Float32Array(img.length),out=new Float32Array(img.length),C=img.length/(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<C;c++){let s=0;for(let k=-r;k<=r;k++){const yy=Math.max(0,Math.min(h-1,y+k));s+=img[(yy*w+x)*C+c]*ker[k+r];}tmp[(y*w+x)*C+c]=s;}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<C;c++){let s=0;for(let k=-r;k<=r;k++){const xx=Math.max(0,Math.min(w-1,x+k));s+=tmp[(y*w+xx)*C+c]*ker[k+r];}out[(y*w+x)*C+c]=s;}return out;};
const toCanvas=(cx,img,w,h,dx,dy,dw,dh,smooth)=>{const C=img.length/(w*h),im=cx.createImageData(w,h);for(let i=0;i<w*h;i++){for(let c=0;c<3;c++)im.data[i*4+c]=Math.max(0,Math.min(255,img[i*C+(C===1?0:c)]*255));im.data[i*4+3]=255;}
  const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=!!smooth;cx.drawImage(t,dx,dy,dw,dh);};

/* Figure 5: image filtering */
{
let io=2;const w=160,h=120;
const src=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#f4f6f9';g.fillRect(0,0,w,h);
  g.fillStyle='#d9480f';g.beginPath();g.arc(118,40,22,0,7);g.fill();g.fillStyle='#173a5e';g.font='bold 40px sans-serif';g.fillText('FCG',10,58);
  for(let k=0;k<8;k++){g.fillStyle=k%2?'#1f6fb2':'#f4f6f9';g.fillRect(10+k*6,78,6,32);}g.strokeStyle='#111';g.lineWidth=1;g.strokeRect(70,80,70,30);g.beginPath();g.moveTo(70,110);g.lineTo(140,80);g.stroke();
  const d=g.getImageData(0,0,w,h).data,f=new Float32Array(w*h*3);for(let i=0;i<w*h;i++)for(let k=0;k<3;k++)f[i*3+k]=d[i*4+k]/255;return f;})();
const gk=s=>{const r=Math.ceil(3*s),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);t+=v;}return [k.map(v=>v/t),r];};
const draw=()=>{const rad=+$('c9-rad').value,al=+$('c9-alpha').value/10;$('c9-radv').textContent=rad;$('c9-alphav').textContent=al.toFixed(1);
  document.querySelectorAll('.chapter-text [data-io]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.io===io?'true':'false'));
  let out=src,r=0;
  if(io===1){const k=new Array(2*rad+1).fill(1/(2*rad+1));out=sepFilter(src,w,h,k,rad);r=rad;}
  else if(io===2||io===3){const [k,rr]=gk(rad/2+0.3);r=rr;const b=sepFilter(src,w,h,k,rr);out=io===2?b:src.map((v,i)=>(1+al)*v-al*b[i]);}
  else if(io===4){const [k,rr]=gk(rad/1.5+0.3);r=rr;const m=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const sx=x-6,sy=y-6;if(sx>=0&&sy>=0){const i=(sy*w+sx)*3;m[y*w+x]=(src[i]+src[i+1]+src[i+2])/3<0.85?0.6:0;}}
    const sh=sepFilter(m,w,h,k,rr);out=new Float32Array(w*h*3);for(let i=0;i<w*h;i++){const isBg=(src[i*3]+src[i*3+1]+src[i*3+2])/3>0.9;for(let c=0;c<3;c++)out[i*3+c]=isBg?src[i*3+c]*(1-sh[i]):src[i*3+c];}}
  const cv=$('c9-img'),cx=cv.getContext('2d');cx.fillStyle='#111418';cx.fillRect(0,0,640,240);toCanvas(cx,src,w,h,0,0,318,240,true);toCanvas(cx,out,w,h,322,0,318,240,true);
  $('c9-ilog').textContent=io===0?'The original test image (left and right).':`Filter radius ${r}: separable cost ${2*(2*r+1)} multiplications per pixel per channel, versus ${(2*r+1)**2} for the same 2D filter applied directly.`+(io===3?` Unsharp mask: (1 + ${al.toFixed(1)})·I − ${al.toFixed(1)}·(I ⋆ Gaussian), one combined filter.`:'');};
document.querySelectorAll('.chapter-text [data-io]').forEach(b=>b.onclick=()=>{io=+b.dataset.io;draw();});['rad','alpha'].forEach(k=>$('c9-'+k).oninput=draw);draw();
}

/* Figure 6: resampling a zone plate */
{
let rs=0;const N=480,src=new Float32Array(N*N),k=0.5*Math.PI/(N*0.5);
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x-N/2+0.5,dy=y-N/2+0.5;src[y*N+x]=0.5+0.5*Math.cos(k*(dx*dx+dy*dy));}
const keys=['drop','box','tent','gauss','mitch'];
const resample1=(get,len,n,s,fk)=>{const out=new Float32Array(n);for(let i=0;i<n;i++){const x=(i+0.5)*s-0.5;
  if(fk==='drop'){out[i]=get(Math.max(0,Math.min(len-1,Math.round(x))));continue;}
  const f=F[fk],R=RAD[fk]*s;let sm=0,wt=0;for(let j=Math.ceil(x-R);j<=Math.floor(x+R);j++){if(j<0||j>=len)continue;const w=f((x-j)/s)/s;sm+=get(j)*w;wt+=w;}out[i]=wt?sm/wt:0;}return out;};
const draw=()=>{const s=+$('c9-sf').value/10,fk=keys[rs];$('c9-sfv').textContent=s.toFixed(1)+'×';
  document.querySelectorAll('.chapter-text [data-rs]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rs===rs?'true':'false'));
  const n=Math.floor(N/s),rows=new Float32Array(N*n);
  for(let y=0;y<N;y++){const r=resample1(j=>src[y*N+j],N,n,s,fk);rows.set(r,y*n);}
  const out=new Float32Array(n*n);for(let x=0;x<n;x++){const c=resample1(j=>rows[j*n+x],N,n,s,fk);for(let y=0;y<n;y++)out[y*n+x]=c[y];}
  const cv=$('c9-zone'),cx=cv.getContext('2d');cx.fillStyle='#111418';cx.fillRect(0,0,640,300);
  const crop=new Float32Array(150*150);for(let y=0;y<150;y++)for(let x=0;x<150;x++)crop[y*150+x]=src[(N-150+y)*N+(N-150+x)];
  toCanvas(cx,crop,150,150,10,10,280,280,false);toCanvas(cx,out,n,n,330,10,280,280,false);
  cx.fillStyle='#a6adb9';cx.font='12px sans-serif';cx.fillText('source corner, enlarged',12,298);cx.fillText(`${n} × ${n} result, enlarged`,332,298);
  let err=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=(x+0.5)*s-0.5-N/2+0.5,Y=(y+0.5)*s-0.5-N/2+0.5;const fr=k*Math.hypot(X,Y)*s/Math.PI;if(fr>0.8)err+=Math.abs(out[y*n+x]-0.5);}
  $('c9-zlog').textContent=`${N} × ${N} rings → ${n} × ${n} with ${['pixel dropping (nearest sample, no filter)','a box filter sized to the output spacing','a tent filter sized to the output spacing','a Gaussian sized to the output spacing','the Mitchell filter sized to the output spacing'][rs]}. Average false contrast in the region the new grid cannot represent: ${(err/Math.max(1,n*n)*100).toFixed(2)} (lower is better).`;};
document.querySelectorAll('.chapter-text [data-rs]').forEach(b=>b.onclick=()=>{rs=+b.dataset.rs;draw();});$('c9-sf').oninput=draw;draw();
}

/* Figure 7: spectra */
{
let pf=0;
const draw=()=>{let B=+$('c9-bw').value/100;const fs=+$('c9-sr').value/100;$('c9-bwv').textContent=B.toFixed(2);$('c9-srv').textContent=fs.toFixed(2);
  document.querySelectorAll('.chapter-text [data-pf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pf===pf?'true':'false'));
  if(pf)B=Math.min(B,fs/2);
  const X0=20,W=640,Y0=190,H=140,ur=1.6,X=u=>X0+(u+ur)/(2*ur)*W,Y=v=>Y0-v*H,tri=(u,c)=>Math.max(0,1-Math.abs(u-c)/B);
  let o=`<line class="e" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/>`;
  for(let k=-6;k<=6;k++){const c=k*fs;if(Math.abs(c)>ur+B)continue;o+=`<path d="M${X(c-B)},${Y0}L${X(c)},${Y(1)}L${X(c+B)},${Y0}Z" data-figure-style="fill:${k?'var(--muted)':'var(--blue)'};opacity:${k?0.25:0.55};stroke:${k?'var(--muted)':'var(--blue)'}"/>`;}
  let ov='',any=false;for(let s=0;s<=800;s++){const u=-ur+s/800*2*ur;let vals=[];for(let k=-8;k<=8;k++){const v=tri(u,k*fs);if(v>0)vals.push(v);}vals.sort((a,b)=>b-a);const m=vals.length>1?vals[1]:0;if(m>0)any=true;ov+=(s?'L':'M')+X(u).toFixed(1)+','+Y(m).toFixed(1);}
  o+=`<path d="${ov}L${X(ur)},${Y0}L${X(-ur)},${Y0}Z" data-figure-style="fill:var(--red);opacity:.75"/>`;
  [-fs/2,fs/2].forEach(u=>o+=`<line class="e" stroke-dasharray="4 3" x1="${X(u)}" y1="${Y0+8}" x2="${X(u)}" y2="${Y(1.15)}"/>`);
  o+=svgTxt(X(fs/2)+4,Y(1.12),'Nyquist = 1/2T','ix','start')+svgTxt(X(0),Y0+18,'0','ix')+svgTxt(X(fs),Y0+18,'1/T','ix')+svgTxt(X(-fs),Y0+18,'−1/T','ix');
  const sv=$('c9-spec');sv.setAttribute('viewBox','0 0 680 220');sv.innerHTML=o;
  $('c9-slog').textContent=`Highest frequency ${B.toFixed(2)} vs Nyquist limit ${(fs/2).toFixed(2)}: `+(any?'the copies overlap, so frequencies are irreversibly mixed (aliasing).':'no overlap, so a good reconstruction filter can recover the signal.')+(pf?' (Signal low-passed to the Nyquist limit first.)':'');};
['bw','sr'].forEach(k=>$('c9-'+k).oninput=draw);document.querySelectorAll('.chapter-text [data-pf]').forEach(b=>b.onclick=()=>{pf=+b.dataset.pf;draw();});draw();
}
}
