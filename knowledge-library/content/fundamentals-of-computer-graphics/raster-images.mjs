import { drawDiagram, svgTxt } from '../figures.js';

/* Chapter 3 figures */
{
const $=id=>document.getElementById(id);
/* Figure 1: device tree */
{
let o='';
drawDiagram('c3-devices',{w:680,h:250,
 nodes:[{id:'r',x:210,y:28,h:30,label:'raster devices',hl:1},
  {id:'o',x:110,y:86,h:30,label:'output'},{id:'i',x:318,y:86,h:30,label:'input'},
  {id:'d',x:56,y:144,w:96,h:30,label:'display'},{id:'h',x:164,y:144,w:100,h:30,label:'hardcopy'},
  {id:'lcd',x:56,y:214,w:104,h:62,label:'LCD:\ntransmissive\nLED: emissive'},
  {id:'ink',x:168,y:214,w:110,h:62,label:'ink-jet:\nbinary\ndye: continuous'},
  {id:'cam',x:276,y:144,w:84,h:38,label:'camera\n(2D array)'},{id:'scn',x:366,y:144,w:84,h:38,label:'scanner\n(1D array)'}],
 edges:[{from:'r',fs:'b',to:'o',ts:'t'},{from:'r',fs:'b',to:'i',ts:'t'},{from:'o',fs:'b',to:'d',ts:'t'},{from:'o',fs:'b',to:'h',ts:'t'},
  {from:'d',fs:'b',to:'lcd',ts:'t'},{from:'h',fs:'b',to:'ink',ts:'t'},{from:'i',fs:'b',to:'cam',ts:'t'},{from:'i',fs:'b',to:'scn',ts:'t'}]});
const sv=$('c3-devices');let x0=430,y0=40;o='';
o+=svgTxt(x0+55,y0-14,'raster','gl')+svgTxt(x0+185,y0-14,'vector','gl');
for(let j=0;j<10;j++)for(let i=0;i<10;i++){const cx=i+0.5-5,cy=j+0.5-5,inside=cx*cx+cy*cy<16;o+=`<rect x="${x0+i*11}" y="${y0+j*11}" width="10" height="10" class="${inside?'fr':'fm'}"/>`;}
o+=`<circle cx="${x0+185}" cy="${y0+55}" r="44" class="fr"/>`+svgTxt(x0+185,y0+128,'shapes: exact at any size','ix')+svgTxt(x0+55,y0+128,'grid of samples','ix');
o+=svgTxt(x0+120,y0+160,'vector images must be rasterised to display','ix');
sv.insertAdjacentHTML('beforeend',o);sv.setAttribute('viewBox','0 0 680 270');
}

/* Figure 2: pixel grid */
{
let o='';const S=84,X=x=>110+x*S,Y=y=>240-y*S;
o+=`<rect x="${X(-0.5)}" y="${Y(2.5)}" width="${4*S}" height="${3*S}" class="nd ce" data-figure-style="stroke-width:2"/>`;
for(let j=0;j<3;j++)for(let i=0;i<4;i++){o+=`<rect x="${X(i-0.5)+3}" y="${Y(j+0.5)+3}" width="${S-6}" height="${S-6}" fill="none" class="e" stroke-dasharray="3 4" data-figure-style="opacity:.35"/><circle class="fr" cx="${X(i)}" cy="${Y(j)}" r="5"/>`+svgTxt(X(i)+8,Y(j)-8,`(${i},${j})`,'ix','start');}
o+=svgTxt(X(-0.5),Y(-0.5)+20,'x = −0.5','ix')+svgTxt(X(3.5),Y(-0.5)+20,'x = 3.5','ix')+svgTxt(X(3.5)+10,Y(2.5)+4,'y = 2.5','ix','start')+svgTxt(X(3.5)+10,Y(-0.5)+4,'y = −0.5','ix','start');
o+=svgTxt(X(3.5)+10,Y(1)+4,'n_x = 4, n_y = 3','el','start').replace('n_x','nₓ').replace('n_y','n_y');
const sv=$('c3-grid');sv.setAttribute('viewBox','0 0 680 310');sv.innerHTML=o;
}

/* Figure 3: banding and clipping */
{
const cv=$('c3-band'),cx=cv.getContext('2d'),W=cv.width,H=cv.height,img=cx.createImageData(W,H);
const draw=()=>{const bits=+$('c3-bits').value,ex=+$('c3-exp').value/100,L=(1<<bits)-1;$('c3-bitsv').textContent=bits;$('c3-expv').textContent=ex.toFixed(2)+'×';
  let clipped=0,tot=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let rgb;
    if(y<50){const v=x/(W-1);rgb=[v,v,v];}
    else{const t=(y-50)/(H-50),dx=x-470,dy=y-110,d=Math.sqrt(dx*dx+dy*dy);const sun=Math.max(0,1.6*Math.exp(-d*d/700))+0.5*Math.exp(-d/90);
      rgb=[0.25+0.5*(1-t)+sun,0.18+0.32*(1-t)+sun*0.85,0.35+0.2*t+sun*0.55].map(v=>v*ex*0.75);tot++;if(rgb[0]>1||rgb[1]>1)clipped++;}
    const k=(y*W+x)*4;for(let c=0;c<3;c++){const v=Math.min(1,Math.max(0,rgb[c]));img.data[k+c]=Math.round(Math.round(v*L)/L*255);}img.data[k+3]=255;}
  cx.putImageData(img,0,0);cx.fillStyle='rgba(0,0,0,.55)';cx.fillRect(0,50,W,2);
  $('c3-blog').textContent=`${bits} bit${bits>1?'s':''} per channel = ${L+1} levels (${(L+1)**3>1e6?((L+1)**3/1e6).toFixed(1)+' million':((L+1)**3).toLocaleString('en-US')} colours). ${(clipped/tot*100).toFixed(1)}% of the scene's pixels are clipped at exposure ${ex.toFixed(2)}×.`;};
$('c3-bits').oninput=draw;$('c3-exp').oninput=draw;draw();
}

/* Figure 4: gamma checkerboard */
{
const cv=$('c3-check'),ga=$('c3-ga');
const draw=()=>{const a=+ga.value/100;$('c3-gav').textContent=a.toFixed(2);
  const dpr=window.devicePixelRatio||1,w=Math.round((cv.clientWidth||320)*dpr),h=Math.round(w*0.625);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const cx=cv.getContext('2d'),img=cx.createImageData(w,h),g=Math.round(a*255);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=(y*w+x)*4,v=x<w/2?(((x+y)&1)?255:0):g;img.data[k]=img.data[k+1]=img.data[k+2]=v;img.data[k+3]=255;}
  cx.putImageData(img,0,0);
  const gm=Math.log(0.5)/Math.log(a);let o='';const X0=36,W=240,Y0=14,H=170,X=v=>X0+v*W,Y=v=>Y0+H-v*H;
  o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/>`;
  let d='';for(let k=0;k<=60;k++){const v=k/60;d+=(k?'L':'M')+X(v).toFixed(1)+','+Y(Math.pow(v,gm)).toFixed(1);}
  o+=`<path class="e r" fill="none" data-figure-style="stroke-width:2.4" d="${d}"/><line class="e" stroke-dasharray="4 3" x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}"/>`;
  o+=`<line class="e" data-figure-style="stroke:var(--blue)" stroke-dasharray="2 3" x1="${X(a)}" y1="${Y(0)}" x2="${X(a)}" y2="${Y(0.5)}"/><line class="e" data-figure-style="stroke:var(--blue)" stroke-dasharray="2 3" x1="${X(0)}" y1="${Y(0.5)}" x2="${X(a)}" y2="${Y(0.5)}"/><circle class="fb" cx="${X(a)}" cy="${Y(0.5)}" r="5"/>`;
  o+=svgTxt(X(0.5),Y0+H+18,'input a','ix')+svgTxt(X0-6,Y(0.5)+4,'0.5','ix','end')+svgTxt(X(0.06),Y0+14,`intensity = a^${gm.toFixed(2)}`,'ix r','start').replace('a^','a^');
  o+=svgTxt(X(0.98),Y(0.86),'corrected: linear','ix','end');
  const sv=$('c3-gcurve');sv.setAttribute('viewBox','0 0 290 210');sv.innerHTML=o;
  $('c3-glog').textContent=`If a = ${a.toFixed(2)} matches the checkerboard, then γ = ln 0.5 / ln ${a.toFixed(2)} = ${gm.toFixed(2)}. Gamma correction stores a′ = a^(1/${gm.toFixed(2)}), so input 0.5 would be sent as ${Math.pow(0.5,1/gm).toFixed(2)}.`;};
ga.oninput=draw;draw();if(window.ResizeObserver)new ResizeObserver(()=>requestAnimationFrame(draw)).observe(cv);
}

/* Figure 5: additive colour and the cube */
{
let o='<g data-figure-style="mix-blend-mode:normal">';const cx=150,cy=135,r=70;
o+=`<rect x="20" y="10" width="260" height="250" rx="10" data-figure-style="fill:#000"/><g data-figure-style="isolation:isolate">`;
[['#ff0000',cx,cy-38],['#00ff00',cx-36,cy+26],['#0000ff',cx+36,cy+26]].forEach(([c,x,y])=>o+=`<circle cx="${x}" cy="${y}" r="${r}" data-figure-style="fill:${c};mix-blend-mode:screen"/>`);
o+='</g></g>';
const P=(r,g,b)=>[440+150*r-70*b,200-150*g+40*b],C=[[0,0,0,'black'],[1,0,0,'red'],[0,1,0,'green'],[0,0,1,'blue'],[1,1,0,'yellow'],[1,0,1,'magenta'],[0,1,1,'cyan'],[1,1,1,'white']];
const E=[[0,1],[0,2],[0,3],[1,4],[1,5],[2,4],[2,6],[3,5],[3,6],[4,7],[5,7],[6,7]];
E.forEach(([a,b])=>{const p=P(...C[a]),q=P(...C[b]);o+=`<line class="e" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" data-figure-style="opacity:.6"/>`;});
C.forEach(([r,g,b,n])=>{const p=P(r,g,b);o+=`<circle cx="${p[0]}" cy="${p[1]}" r="9" data-figure-style="fill:rgb(${r*255},${g*255},${b*255});stroke:var(--ink);stroke-width:1.2"/>`+svgTxt(p[0]+(r?14:-14),p[1]+(g?-8:16),`${n} (${r},${g},${b})`,'ix',r?'start':'end');});
const sv=$('c3-rgb');sv.setAttribute('viewBox','0 0 680 280');sv.innerHTML=o;
}

/* Figure 6: alpha compositing */
{
let cvMode=0,probe=[420,130];const cv=$('c3-comp'),cx=cv.getContext('2d'),W=cv.width,H=cv.height,img=cx.createImageData(W,H);
const bg=(x,y)=>((Math.floor(x/40)+Math.floor(y/40))&1)?[0.15,0.35,0.6]:[0.85,0.88,0.92];
const fg=[0.95,0.45,0.1];
const alpha=(x,y)=>{const s=+$('c3-soft').value,sc=+$('c3-al').value/100,d=Math.hypot(x-320,y-130)-95;const cov=s?Math.min(1,Math.max(0,0.5-d/s)):(d<0?1:0);return cov*sc;};
const draw=()=>{$('c3-alv').textContent=(+$('c3-al').value/100).toFixed(2);$('c3-softv').textContent=$('c3-soft').value+' px';
  document.querySelectorAll('.chapter-text [data-cv]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.cv===cvMode?'true':'false'));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const a=alpha(x,y),b=bg(x,y);let c;
    if(cvMode===0)c=fg.map((f,i)=>a*f+(1-a)*b[i]);else if(cvMode===1)c=[a,a,a];else c=fg.map(f=>f*a);
    const k=(y*W+x)*4;img.data[k]=c[0]*255;img.data[k+1]=c[1]*255;img.data[k+2]=c[2]*255;img.data[k+3]=255;}
  cx.putImageData(img,0,0);cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(probe[0],probe[1],7,0,7);cx.stroke();
  const a=alpha(...probe),b=bg(...probe),c=fg.map((f,i)=>a*f+(1-a)*b[i]),f3=v=>v.map(x=>x.toFixed(2)).join(', ');
  $('c3-clog').textContent=`At the probe: α = ${a.toFixed(2)}, c_f = (${f3(fg)}), c_b = (${f3(b)}), so c = ${a.toFixed(2)}·c_f + ${(1-a).toFixed(2)}·c_b = (${f3(c)}).`;};
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();probe=[Math.round((e.clientX-r.left)/r.width*W),Math.round((e.clientY-r.top)/r.height*H)];draw();});
$('c3-al').oninput=draw;$('c3-soft').oninput=draw;document.querySelectorAll('.chapter-text [data-cv]').forEach(b=>b.onclick=()=>{cvMode=+b.dataset.cv;draw();});draw();
}
}
