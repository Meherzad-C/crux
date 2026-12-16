import { svgTxt } from '../figures.js';

/* Chapter 21 figures */
{
const $=id=>document.getElementById(id);
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
const W=320,H=180,N=W*H;
/* ---- a synthetic HDR scene, linear RGB in cd/m² ---- */
const hash=(x,y)=>{let h=Math.imul(x*374761393+y*668265263,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
const vnoise=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,s=t=>t*t*(3-2*t),a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*s(fx)+(c-a)*s(fy)+(a-b-c+d)*s(fx)*s(fy);};
const IMG=new Float32Array(N*3);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let alb=[0.5,0.42,0.36],E=25;
  // illumination: ambient, dark left corner, lamp falloff, sun patch on floor
  E*=0.12+0.88*Math.min(1,Math.max(0,(x-10)/150+(130-y)/260));
  E+=2600/(1+((x-48)**2+(y-38)**2)/220);
  if(y>130){const fl=Math.floor(x/16+(y-130)/8)+Math.floor((y-130)/7);alb=fl%2?[0.62,0.6,0.55]:[0.14,0.12,0.1];
    const px=(x-150)-(y-130)*0.9;if(px>20&&px<110)E+=2200;}
  else{const row=Math.floor(y/9),bx=(x+(row%2)*11)%22;alb=(y%9<1||bx<1)?[0.72,0.72,0.7]:[0.52+0.08*hash(Math.floor((x+(row%2)*11)/22),row),0.36,0.3];}
  if(x>8&&x<62&&y>80&&y<126){const st=Math.floor((x-8)/2)%2===0&&(y-80)%8<5;alb=st?[0.08,0.08,0.1]:[0.85,0.85,0.8];if(y>116&&x<40)alb=[0.75,0.2,0.15];}
  let c=alb.map(a=>a*E/Math.PI);
  // window: sky, clouds, sun, mullions
  if(x>=190&&x<300&&y>=15&&y<100){const sky=(1-(y-15)/120);c=[0.45,0.62,1.0].map(v=>v*5200*sky+300);
    const cl=vnoise(x/14,y/9)*0.7+vnoise(x/5,y/4)*0.3;if(cl>0.55){const t=Math.min(1,(cl-0.55)*4);c=c.map(v=>v*(1-t)+7500*t);}
    const d=Math.hypot(x-268,y-34);if(d<6)c=[100000,96000,88000];else if(d<14)c=c.map(v=>v+30000*(1-(d-6)/8)**2);
    if(Math.abs(x-245)<2||Math.abs(y-57)<2)c=[0.18,0.12,0.08].map(a=>a*900/Math.PI);}
  if(((x>=186&&x<190)||(x>=300&&x<304))&&y>=11&&y<104||((y>=11&&y<15)||(y>=100&&y<104))&&x>=186&&x<304)c=[0.2,0.14,0.09].map(a=>a*700/Math.PI);
  // lamp bulb
  const dl=Math.hypot(x-48,y-38);if(dl<5)c=[22000,18000,12000];
  // shiny ball
  const bx=x-118,by=y-146,r2=bx*bx+by*by;if(r2<196){const nz=Math.sqrt(196-r2)/14,nx=bx/14,ny=by/14,dif=Math.max(0,0.5*nx-0.6*ny+0.62*nz);c=[0.6,0.08,0.06].map(a=>a*(18+900*dif)/Math.PI);
    const hx=nx-0.42,hy=ny+0.5;if(hx*hx+hy*hy<0.012)c=[26000,25000,23000];}
  IMG.set(c,(y*W+x)*3);}
const LUM=new Float32Array(N);for(let i=0;i<N;i++)LUM[i]=0.2126*IMG[i*3]+0.7152*IMG[i*3+1]+0.0722*IMG[i*3+2];
const sorted=Float32Array.from(LUM).sort(),pct=p=>sorted[Math.min(N-1,Math.floor(p*N))];
let lsum=0;for(let i=0;i<N;i++)lsum+=Math.log(1e-4+LUM[i]);const LAVG=Math.exp(lsum/N),LMAX=sorted[N-1],LMIN=sorted[0];
const enc=c=>{c=Math.max(0,Math.min(1,c));return c<=0.0031308?12.92*c:1.055*c**(1/2.4)-0.055;};
const blit=(cv,rgb)=>{const cx=cv.getContext('2d'),im=cx.createImageData(W,H);for(let i=0;i<N;i++){im.data[i*4]=enc(rgb[i*3])*255;im.data[i*4+1]=enc(rgb[i*3+1])*255;im.data[i*4+2]=enc(rgb[i*3+2])*255;im.data[i*4+3]=255;}
  const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(t,0,0,cv.width,cv.height);};
const blur=(src,s)=>{const r=Math.ceil(3*s),k=[];let ks=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*s*s));k.push(v);ks+=v;}for(let i=0;i<k.length;i++)k[i]/=ks;
  const tmp=new Float32Array(N),out=new Float32Array(N);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let i=-r;i<=r;i++){const xx=Math.min(W-1,Math.max(0,x+i));a+=k[i+r]*src[y*W+xx];}tmp[y*W+x]=a;}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let a=0;for(let i=-r;i<=r;i++){const yy=Math.min(H-1,Math.max(0,y+i));a+=k[i+r]*tmp[yy*W+x];}out[y*W+x]=a;}return out;};
const bilateral=(src,ss,sr,rad)=>{const out=new Float32Array(N),sw=[];for(let j=-rad;j<=rad;j++)for(let i=-rad;i<=rad;i++)sw.push(Math.exp(-(i*i+j*j)/(2*ss*ss)));
  const RL=new Float32Array(256);for(let q=0;q<256;q++){const d=q/255*4*sr;RL[q]=Math.exp(-d*d/(2*sr*sr));}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const c=src[y*W+x];let a=0,w=0,t=0;for(let j=-rad;j<=rad;j++){const yy=y+j;if(yy<0||yy>=H){t+=2*rad+1;continue;}for(let i=-rad;i<=rad;i++,t++){const xx=x+i;if(xx<0||xx>=W)continue;const v=src[yy*W+xx],q=Math.min(255,Math.abs(v-c)/(4*sr)*255|0),wt=sw[t]*RL[q];a+=wt*v;w+=wt;}}out[y*W+x]=a/w;}return out;};
const colour=(Ld,s)=>{const o=new Float32Array(N*3);for(let i=0;i<N;i++){const L=Math.max(1e-6,LUM[i]);for(let c=0;c<3;c++)o[i*3+c]=Math.pow(Math.max(0,IMG[i*3+c])/L,s)*Ld[i];}return o;};

/* Figure 1: exposures */
{
const draw=()=>{const ev=+$('c21-ev').value/10;$('c21-evv').textContent=(ev>0?'+':'')+ev.toFixed(1)+' stops';const sc=2**ev/60,o=new Float32Array(N*3);let hi=0,lo=0;
  for(let i=0;i<N;i++){for(let c=0;c<3;c++)o[i*3+c]=IMG[i*3+c]*sc;const l=LUM[i]*sc;if(l>=1)hi++;else if(l<1/255)lo++;}blit($('c21-exp'),o);
  $('c21-elog').textContent=`Scene range ${LMIN.toFixed(2)} to ${Math.round(LMAX).toLocaleString('en')} cd/m² (${Math.log10(LMAX/LMIN).toFixed(1)} log units; ${Math.log10(pct(0.99)/pct(0.01)).toFixed(1)} after trimming 1% at each end). At this exposure ${(100*hi/N).toFixed(1)}% of pixels are burned out and ${(100*lo/N).toFixed(1)}% are below the darkest code.`;};
$('c21-ev').oninput=draw;draw();
}

/* Figure 2: sigmoid curves over the histogram */
{
const draw=()=>{const n=+$('c21-n').value/100;$('c21-nv').textContent=n.toFixed(2);
  const X0=60,Wd=580,Y0=250,Hd=210,lo=-3,hi=5,X=l=>X0+(l-lo)/(hi-lo)*Wd,Y=v=>Y0-v*Hd;let o='';
  const bins=new Array(80).fill(0);for(let i=0;i<N;i++){const b=Math.floor((Math.log10(Math.max(1e-3,LUM[i]))-lo)/(hi-lo)*80);if(b>=0&&b<80)bins[b]++;}const bm=Math.max(...bins);
  bins.forEach((c,b)=>{const h=c/bm*Hd*0.9;o+=`<rect x="${(X0+b/80*Wd).toFixed(1)}" y="${(Y0-h).toFixed(1)}" width="${(Wd/80-0.5).toFixed(1)}" height="${h.toFixed(1)}" data-figure-style="fill:var(--muted);opacity:.35"/>`;});
  o+=`<line x1="${X0}" y1="${Y0}" x2="${X0+Wd}" y2="${Y0}" class="e"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-Hd}" class="e"/>`;
  [[1,'var(--blue)'],[10,'var(--red)'],[100,'#2e9e5b']].forEach(([f,col],j)=>{o+=`<path d="${path(Array.from({length:161},(_,i)=>{const l=lo+i*(hi-lo)/160,L=10**l;return [X(l),Y(L**n/(L**n+f**n))];}))}" fill="none" data-figure-style="stroke:${col};stroke-width:2.4"/>`;
    o+=`<line x1="${X0+16}" y1="${30+j*20}" x2="${X0+40}" y2="${30+j*20}" data-figure-style="stroke:${col};stroke-width:2.4"/>`+svgTxt(X0+46,34+j*20,`f = ${f}`,'ix','start');});
  for(let l=lo;l<=hi;l++)o+=svgTxt(X(l),Y0+18,'10'+['⁻³','⁻²','⁻¹','⁰','¹','²','³','⁴','⁵'][l+3],'ix');
  o+=svgTxt(X0+Wd,Y0+36,'scene luminance, cd/m² (log scale)','ix','end')+svgTxt(X0-8,Y(1)+4,'1','ix','end')+svgTxt(X0-8,Y(0.5)+4,'0.5','ix','end');
  const sv=$('c21-curve');sv.setAttribute('viewBox','0 0 680 292');sv.innerHTML=o;
  const span=f=>{const a=f*(0.1/0.9)**(1/n),b=f*(0.9/0.1)**(1/n);return Math.log10(b/a);};
  $('c21-clog').textContent=`With n = ${n.toFixed(2)}, each curve takes ${span(1).toFixed(1)} decades of input to rise from 0.1 to 0.9 (n = 1 gives 1.9). The scene's pixels span about ${Math.log10(pct(0.99)/pct(0.01)).toFixed(1)} decades. Curves are drawn as Lⁿ/(Lⁿ + fⁿ), which equals the chapter's form when n = 1.`;};
$('c21-n').oninput=draw;draw();
}

/* Figure 3: operators */
{
let op=2;const cache={};
const run=()=>{const k=+$('c21-key').value/100,s=+$('c21-sig').value,sat=+$('c21-sat').value/100;$('c21-keyv').textContent=k.toFixed(2);$('c21-sigv').textContent=s;$('c21-satv').textContent=sat.toFixed(2);
  document.querySelectorAll('.chapter-text [data-op]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.op===op?'true':'false'));
  const Ld=new Float32Array(N);let note='';
  if(op===0){for(let i=0;i<N;i++)Ld[i]=LUM[i]/LMAX;note='Linear scaling by the maximum (the sun): everything else is nearly black.';}
  else if(op===1){for(let i=0;i<N;i++)Ld[i]=Math.min(1,k*LUM[i]/LAVG);let c=0;for(let i=0;i<N;i++)if(Ld[i]>=1)c++;note=`Scaled so the log average maps to k, then clamped: ${(100*c/N).toFixed(1)}% of pixels saturate, including the whole window.`;}
  else if(op===2){for(let i=0;i<N;i++){const m=k*LUM[i]/LAVG;Ld[i]=m/(1+m);}note=`Global sigmoid L/(L + L̄/k): log average ${LAVG.toFixed(1)} cd/m² maps to ${(k/(1+k)).toFixed(2)}. Window and room are both readable.`;}
  else if(op===3){const M=new Float32Array(N);for(let i=0;i<N;i++)M[i]=k*LUM[i]/LAVG;const B=blur(M,s);for(let i=0;i<N;i++)Ld[i]=M[i]/(1+B[i]);note=`Local sigmoid with a Gaussian-blurred semi-saturation (σ = ${s} px): more local contrast.${s>12?' At this size, halos appear around the window and lamp.':' Small kernels keep halos tiny.'}`;}
  else if(op===4){const B=blur(LUM,s);for(let i=0;i<N;i++)Ld[i]=Math.min(1,2.5*k*LUM[i]/B[i]);note=`Each pixel divided by its Gaussian-blurred neighbourhood (σ = ${s} px). ${s<20?'Small kernels ring every strong edge with halos and flatten large-scale shading.':'Large kernels reduce halos but approach a global operator.'}`;}
  else if(op===5){const D=new Float32Array(N);for(let i=0;i<N;i++)D[i]=Math.log10(1e-4+LUM[i]);const rad=Math.min(10,Math.ceil(2*s)),base=bilateral(D,Math.max(1,s),0.4,rad);let bmin=1e9,bmax=-1e9;for(let i=0;i<N;i++){bmin=Math.min(bmin,base[i]);bmax=Math.max(bmax,base[i]);}
    const c=Math.min(1,Math.log10(50)/(bmax-bmin));for(let i=0;i<N;i++)Ld[i]=Math.min(1,10**((base[i]-bmax)*c+(D[i]-base[i]))*(k/0.18));note=`Bilateral base (σs = ${Math.max(1,s)} px, window ${2*rad+1}², σr = 0.4 decades) spans ${(bmax-bmin).toFixed(1)} decades; it is scaled by ${c.toFixed(2)} to 1.7 decades and the detail layer is added back unchanged.`;}
  else if(op===6){const sc=k/0.18/LAVG,lm=LMAX*sc,e=Math.log10(0.85)/Math.log10(0.5);for(let i=0;i<N;i++){const L=LUM[i]*sc;Ld[i]=Math.log10(1+L)/Math.log10(1+lm)/Math.log10(2+8*(L/lm)**e);}note='Adaptive logarithm (Drago et al., bias p = 0.85): the base slides from 10 in the darks to 2 in the highlights.';}
  else{const lo=Math.log10(Math.max(1e-3,LMIN)),hi=Math.log10(LMAX),NB=100,db=(hi-lo)/NB,hist=new Array(NB).fill(0);for(let i=0;i<N;i++){const b=Math.min(NB-1,Math.floor((Math.log10(Math.max(1e-3,LUM[i]))-lo)/db));hist[b]++;}
    let T=N,it=0;for(;it<50;it++){const ceil=T*db/2;let trim=0;for(let b=0;b<NB;b++)if(hist[b]>ceil){trim+=hist[b]-ceil;hist[b]=ceil;}T-=trim;if(trim<0.025*T)break;}
    const P=[];let acc=0;for(let b=0;b<NB;b++){acc+=hist[b];P.push(acc/T);}for(let i=0;i<N;i++){const b=Math.min(NB-1,Math.floor((Math.log10(Math.max(1e-3,LUM[i]))-lo)/db));Ld[i]=10**(2*P[b]-2);}
    note=`Histogram adjustment: the cumulative histogram of log luminance becomes the tone curve over 2 display decades, with bin counts capped (${it+1} trimming passes) so no part of the curve is steeper than linear scaling.`;}
  blit($('c21-tm'),colour(Ld,sat));$('c21-tlog').textContent=note;};
document.querySelectorAll('.chapter-text [data-op]').forEach(b=>b.onclick=()=>{op=+b.dataset.op;run();});['key','sig','sat'].forEach(n=>$('c21-'+n).oninput=run);run();
}

/* Figure 4: night */
{
const M=[[0.4124,0.3576,0.1805],[0.2126,0.7152,0.0722],[0.0193,0.1192,0.9505]];
const draw=()=>{const ill=+$('c21-ill').value/10,m=10**ill,acu=$('c21-acu').checked;const sup=['⁰','¹','²','³','⁴','⁵'];$('c21-illv').textContent=ill===0?'× 1':'× 10⁻'+sup[Math.round(-ill)];
  const V=new Float32Array(N),Wt=new Float32Array(N);let scot=0;
  for(let i=0;i<N;i++){const r=IMG[i*3]*m,g=IMG[i*3+1]*m,b=IMG[i*3+2]*m,X=M[0][0]*r+M[0][1]*g+M[0][2]*b,Y=M[1][0]*r+M[1][1]*g+M[1][2]*b,Z=M[2][0]*r+M[2][1]*g+M[2][2]*b;
    V[i]=Math.max(0,Y*(1.33*(1+(Y+Z)/Math.max(1e-9,X))-1.68));const t=Math.min(1,Math.max(0,(Math.log10(Math.max(1e-9,Y))+2)/(Math.log10(3)+2)));Wt[i]=t*t*(3-2*t);if(Wt[i]<0.5)scot++;}
  let Vs=V;if(acu){const D=new Float32Array(N);for(let i=0;i<N;i++)D[i]=Math.log10(1e-9+V[i]);const B=bilateral(D,2.5,0.25,4);Vs=new Float32Array(N);for(let i=0;i<N;i++)Vs[i]=10**(B[i]*(1-Wt[i])+D[i]*Wt[i]);}
  const disp=0.18/(LAVG*m)*m**0.3,o=new Float32Array(N*3),blue=[0.62,0.74,1.0];
  for(let i=0;i<N;i++)for(let c=0;c<3;c++){const v=(Wt[i]*IMG[i*3+c]*m+(1-Wt[i])*Vs[i]*blue[c]*0.8)*disp;o[i*3+c]=v/(1+v);}
  blit($('c21-night'),o);$('c21-nlog').textContent=`Log-average luminance ${(LAVG*m).toExponential(1)} cd/m²; ${(100*scot/N).toFixed(0)}% of pixels are mostly scotopic. Display brightness falls with the scene (as m^0.3) instead of being fully normalised away, so the image looks dim as well as grey-blue.`;};
$('c21-ill').oninput=draw;$('c21-acu').onchange=draw;draw();
}
}
