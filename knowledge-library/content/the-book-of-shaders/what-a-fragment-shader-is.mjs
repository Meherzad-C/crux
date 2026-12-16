import { drawDiagram, svgTxt } from '../figures.js';

/* Chapter 1 figures */
{
/* Figure 1: step by step vs all at once */
{
let o='';
o+=`<rect class="grp" x="10" y="12" width="318" height="206" rx="12"/>`+svgTxt(26,36,'step by step (ordinary drawing)','gl','start');
o+=`<rect class="grp" x="350" y="12" width="320" height="206" rx="12"/>`+svgTxt(366,36,'all at once (a shader)','gl','start');
o+=`<circle class="nd" cx="84" cy="118" r="34"/><rect class="nd" x="140" y="88" width="76" height="60" rx="4"/><path class="e" d="M246,160L304,76" data-stroke-width="3"/>`;
[[84,64,1],[178,72,2],[296,96,3]].forEach(([x,y,n])=>o+=`<circle class="gn h" cx="${x}" cy="${y}" r="11"/>`+svgTxt(x,y+4.5,n,'nl'));
o+=svgTxt(168,198,'circle, then rectangle, then line','el');
const x0=382,y0=50,s=20;
for(let i=0;i<13;i++)for(let j=0;j<6;j++){const hue=Math.round(200+i*9),li=Math.round(34+j*7);o+=`<rect x="${x0+i*s}" y="${y0+j*s}" width="${s-2}" height="${s-2}" rx="2" fill="hsl(${hue} 70% ${li}%)"/>`;}
o+=svgTxt(510,198,'every pixel runs colour = f(x, y) at once','el r');
const sv=document.getElementById('c1-press');sv.setAttribute('viewBox','0 0 680 228');sv.innerHTML=o;
}

/* Figure 2: serial vs parallel race */
{
const R=[[800,600,30],[2880,1800,60],[3840,2160,120]];let ri=0,raf=null;
const sv=document.getElementById('c1-grid'),W=24,H=16,cs=11,A=40,B=372;
let o=svgTxt(A+W*cs/2,24,'one pipe, one pixel at a time','el')+svgTxt(B+W*cs/2,24,'many pipes, all pixels at once','el r');
for(let k=0;k<2;k++)for(let j=0;j<H;j++)for(let i=0;i<W;i++)o+=`<rect id="c1-g${k}-${j*W+i}" class="fm" x="${(k?B:A)+i*cs}" y="${36+j*cs}" width="${cs-1.5}" height="${cs-1.5}"/>`;
o+=`<text id="c1-gs" class="el" x="${A+W*cs/2}" y="${36+H*cs+22}" text-anchor="middle">0 of 384</text><text id="c1-gp" class="el r" x="${B+W*cs/2}" y="${36+H*cs+22}" text-anchor="middle">0 of 384</text>`;
o+=`<text id="c1-gc" class="nl" x="340" y="${36+H*cs+52}" text-anchor="middle"></text>`;
sv.setAttribute('viewBox',`0 0 680 ${36+H*cs+64}`);sv.innerHTML=o;
const N=W*H,cell=(k,n)=>document.getElementById(`c1-g${k}-${n}`);
const run=()=>{if(raf)cancelAnimationFrame(raf);for(let n=0;n<N;n++){cell(0,n).setAttribute('class','fm');cell(1,n).setAttribute('class','fr');}
  document.getElementById('c1-gp').textContent='384 of 384, in one step';const t0=performance.now();
  const step=()=>{const k=Math.min(N,Math.floor((performance.now()-t0)/3000*N));for(let n=0;n<k;n++)cell(0,n).setAttribute('class','fb');
    document.getElementById('c1-gs').textContent=`${k} of 384, one by one`;if(k<N)raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);};
const calc=()=>{const [w,h,f]=R[ri],n=w*h*f;document.querySelectorAll('.chapter-text [data-res]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.res===ri?'true':'false'));
  document.getElementById('c1-gc').textContent=`${w} × ${h} pixels × ${f} frames = ${n.toLocaleString('en-US')} pixel jobs per second`;
  document.getElementById('c1-glog').textContent=`${w} × ${h} is ${(w*h).toLocaleString('en-US')} pixels; at ${f} frames a second that is ${n.toLocaleString('en-US')} pixel calculations every second.`+(ri===0?' The book’s figure: 14,400,000.':ri===1?' The book’s figure: about 311 million.':'');};
document.querySelectorAll('.chapter-text [data-res]').forEach(b=>b.onclick=()=>{ri=+b.dataset.res;calc();run();});
document.getElementById('c1-race').onclick=run;calc();run();
}

/* Figure 3: blind and memoryless threads */
drawDiagram('c1-blind',{w:680,h:282,
 nodes:[{id:'u',x:340,y:40,h:36,label:'uniforms: the same for every thread'},
  {id:'a',x:130,y:140,h:44,label:'thread for\npixel A'},{id:'b',x:340,y:140,h:44,label:'thread for\npixel B'},{id:'c',x:550,y:140,h:44,label:'thread for\npixel C'},
  {id:'ca',x:130,y:236,h:32,label:'colour A'},{id:'cb',x:340,y:236,h:32,label:'colour B'},{id:'cc',x:550,y:236,h:32,label:'colour C'}],
 edges:[{from:'u',fs:'b',to:'a',ts:'t',fo:-60},{from:'u',fs:'b',to:'b',ts:'t'},{from:'u',fs:'b',to:'c',ts:'t',fo:60},
  {from:'a',fs:'b',to:'ca',ts:'t'},{from:'b',fs:'b',to:'cb',ts:'t'},{from:'c',fs:'b',to:'cc',ts:'t'},
  {from:'a',fs:'r',to:'b',ts:'l',r:1,na:1,label:'✕ blind'},{from:'b',fs:'r',to:'c',ts:'l',r:1,na:1,label:'✕ blind'}],
 notes:[{x:340,y:276,text:'and no thread remembers what it computed last frame (memoryless)',r:1}]});
}
