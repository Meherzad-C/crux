import { arrowDefs, glsl, svgTxt } from '../figures.js';

/* Chapter 20 figures */
{
const $=id=>document.getElementById(id);
const path=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join('L');
const visible=()=>{const c=$('ch20');return c&&c.classList.contains('on')&&!document.hidden;};
const HP=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const grey=v=>{const c=Math.round(255*Math.max(0,Math.min(1,v))**(1/2.2));return `rgb(${c},${c},${c})`;};

/* Figure 1: contrast sensitivity chart */
{
const fig=glsl('c20-csf',HP+`uniform vec2 u_resolution;
uniform float u_fmax;
void main() {
  vec2 q = gl_FragCoord.xy / u_resolution;
  float k = log(u_fmax);                                  // frequency grows from 1 to u_fmax cycles across
  float phase = 6.2831853 * (exp(k * q.x) - 1.0) / k;
  float fromTop = 1.0 - q.y;
  float c = pow(10.0, -2.5 * (1.0 - fromTop));            // contrast: 0.3% at the top, 100% at the bottom
  float L = 0.5 * (1.0 + c * sin(phase));                 // linear luminance around mid grey
  gl_FragColor = vec4(vec3(pow(L, 1.0 / 2.2)), 1.0);
}`,{uniforms:{u_fmax:()=>+$('c20-fmax').value}});
$('c20-fmax').oninput=()=>{$('c20-fmaxv').textContent=$('c20-fmax').value+' cycles across';fig.redraw();};
}

/* Figure 2: lightness illusions */
{
let lc=0;
const draw=()=>{document.querySelectorAll('.chapter-text [data-lc]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lc===lc?'true':'false'));
  const rv=$('c20-reveal').checked;let o='',log='';
  if(lc===0){o+=`<defs><linearGradient id="c20-gr" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>`;
    o+=rv?`<rect x="20" y="30" width="640" height="170" data-figure-style="fill:${grey(0.2)}"/>`:`<rect x="20" y="30" width="640" height="170" fill="url(#c20-gr)"/>`;
    o+=`<rect x="60" y="100" width="560" height="30" data-figure-style="fill:${grey(0.2)}"/>`;
    log=rv?'With a uniform surround, the bar is plainly one even grey.':'The bar is one uniform grey (20% luminance), yet it looks lighter at the left, against black, and darker at the right, against white.';}
  else if(lc===1){const N=12,H=170/N;for(let i=0;i<N;i++){const black=i%2===0;if(!rv||!black)o+=`<rect x="20" y="${30+i*H}" width="640" height="${H}" data-figure-style="fill:${black?'#000':'#fff'}"/>`;else o+=`<rect x="20" y="${30+i*H}" width="640" height="${H}" data-figure-style="fill:#fff"/>`;}
    for(let i=0;i<N;i++){const black=i%2===0;if(black)o+=`<rect x="90" y="${30+i*H}" width="200" height="${H}" data-figure-style="fill:${grey(0.22)}"/>`;if(!black&&i>0&&i<N-1)o+=`<rect x="390" y="${30+i*H}" width="200" height="${H}" data-figure-style="fill:${grey(0.22)}"/>`;}
    log=rv?'Black stripes removed: all the grey strips are now seen against white, and look the same.':'All the grey strips are identical. On the left they replace parts of the black stripes, so white touches their long sides; on the right they replace white stripes. Most people see the left ones as lighter, the opposite of what local contrast predicts.';}
  else{const prof=x=>{const d=x-340;if(Math.abs(d)>150)return 0.3;return 0.3+Math.sign(d)*0.12*Math.exp(-Math.abs(d)/40);};
    for(let x=20;x<660;x+=4)o+=`<rect x="${x}" y="30" width="4.5" height="${rv?120:170}" data-figure-style="fill:${grey(prof(x+2))}"/>`;
    if(rv){o+=`<rect x="326" y="24" width="28" height="132" data-figure-style="fill:var(--muted)"/><path d="${path(Array.from({length:161},(_,i)=>[20+i*4,236-prof(20+i*4)*200]))}" fill="none" class="e r" data-figure-style="stroke-width:2"/>`+svgTxt(24,174,'luminance profile','ix','start');}
    log=rv?'Covering the edge shows two equal fields (both 30% luminance away from the edge); the profile below shows only a small dip and bump at the boundary.':'Both halves have the same luminance except near the central edge, where the left dips and the right bumps. Yet the whole right half tends to look lighter: the edge contrast is attributed to the surfaces.';}
  const sv=$('c20-lc');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;$('c20-llog').textContent=log;};
document.querySelectorAll('.chapter-text [data-lc]').forEach(b=>b.onclick=()=>{lc=+b.dataset.lc;draw();});$('c20-reveal').onchange=draw;draw();
}

/* Figure 3: Weber, Fechner, Stevens */
{
const dec=v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;
const draw=()=>{const CR=10**(+$('c20-cr').value/10),k=+$('c20-wf').value/1000,b=+$('c20-sb').value/100;
  $('c20-crv').textContent=Math.round(CR).toLocaleString('en')+':1';$('c20-wfv').textContent=(k*100).toFixed(1)+'%';$('c20-sbv').textContent=b.toFixed(2);
  const Im=1/CR,N=Math.log(CR)/Math.log(1+k),X0=60,W=580,Y0=250,H=210,X=I=>X0+I*W,Y=s=>Y0-s*H;
  let o=`<line x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}" class="e"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H-6}" class="e"/>`;
  let I=Im,tk='';while(I<=1){tk+=`M${X(I).toFixed(2)},${Y0}L${X(I).toFixed(2)},${Y0+10}`;I*=1+k;}o+=`<path d="${tk}" class="e" data-figure-style="stroke-width:.6;opacity:.7"/>`;
  const fe=I=>Math.log(I/Im)/Math.log(CR),st=I=>(I**b-Im**b)/(1-Im**b);
  o+=`<path d="${path(Array.from({length:301},(_,i)=>{const I=Im+(1-Im)*(i/300)**3;return [X(I),Y(fe(I))];}))}" fill="none" class="e" data-figure-style="stroke:var(--blue);stroke-width:2.4"/>`;
  o+=`<path d="${path(Array.from({length:301},(_,i)=>{const I=Im+(1-Im)*(i/300)**3;return [X(I),Y(st(I))];}))}" fill="none" class="e r" data-figure-style="stroke-width:2.4"/>`;
  o+=`<line x1="${X0+W-200}" y1="${Y0-60}" x2="${X0+W-176}" y2="${Y0-60}" data-figure-style="stroke:var(--blue);stroke-width:2.4"/>`+svgTxt(X0+W-170,Y0-56,'Fechner: log I','ix','start')+`<line x1="${X0+W-200}" y1="${Y0-36}" x2="${X0+W-176}" y2="${Y0-36}" class="e r" data-figure-style="stroke-width:2.4"/>`+svgTxt(X0+W-170,Y0-32,'Stevens: I to the b','ix','start');
  o+=svgTxt(X0+W,Y0+28,'stimulus intensity (black to white)','ix','end')+svgTxt(X0+6,Y0-H-10,'perceived strength','ix','start')+svgTxt(X0,Y0+28,'ticks: one JND apart','ix','start');
  const sv=$('c20-psy');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  let vis=0;for(let v=1;v<256;v++){const a=Im+(1-Im)*dec((v-1)/255),c=Im+(1-Im)*dec(v/255);if((c-a)/a>k)vis++;}
  $('c20-plog').textContent=`About ${Math.round(N).toLocaleString('en')} just-noticeable steps between black and white (ln ${Math.round(CR)} / ln ${(1+k).toFixed(3)}), against 256 8-bit codes. With sRGB coding, ${vis} of the 255 code steps exceed the ${(k*100).toFixed(1)}% Weber fraction, so a smooth gradient can show bands there.`;};
['cr','wf','sb'].forEach(n=>$('c20-'+n).oninput=draw);draw();
}

/* Figure 4: wagon wheel */
{
const t0=performance.now();
const wheel=(cx,a,n)=>{let o=`<circle cx="${cx}" cy="125" r="100" fill="none" class="e" data-figure-style="stroke-width:4"/><circle cx="${cx}" cy="125" r="10" data-figure-style="fill:var(--ink)"/>`;
  for(let i=0;i<n;i++){const t=a+i*2*Math.PI/n;o+=`<line x1="${cx}" y1="125" x2="${(cx+Math.cos(t)*100).toFixed(1)}" y2="${(125+Math.sin(t)*100).toFixed(1)}" class="e" data-figure-style="stroke-width:5"/>`;}return o;};
const draw=now=>{const ws=+$('c20-ws').value/100,fps=+$('c20-fps').value,n=+$('c20-sp').value;$('c20-wsv').textContent=ws.toFixed(2)+' rev/s';$('c20-fpsv').textContent=fps;$('c20-spv').textContent=n;
  const t=(now-t0)/1000,a=2*Math.PI*ws*t,as=2*Math.PI*ws*Math.floor(t*fps)/fps;
  let o=wheel(170,a,n)+wheel(510,as,n)+svgTxt(170,250,'continuous motion','ix')+svgTxt(510,250,`redrawn ${fps} times a second`,'ix');
  const sv=$('c20-wheel');sv.setAttribute('viewBox','0 0 680 260');sv.innerHTML=o;
  const step=360*ws/fps,P=360/n,ap=((step+P/2)%P+P)%P-P/2,aps=ap*fps/360;
  $('c20-wlog').textContent=`True rotation ${step.toFixed(1)}° per frame; spokes repeat every ${P.toFixed(1)}°, so the nearest match is ${ap>=0?'+':'−'}${Math.abs(ap).toFixed(1)}° per frame: apparent speed ${aps>=0?'':'−'}${Math.abs(aps).toFixed(2)} rev/s${Math.abs(ap)<0.05?' (frozen)':aps<0?' (backwards)':Math.abs(aps-ws)>1e-6?' (forwards, but too slow)':' (correct)'}.`;};
const loop=now=>{if(visible()&&$('c20-run').checked)draw(now);requestAnimationFrame(loop);};
['ws','fps','sp'].forEach(n=>$('c20-'+n).oninput=()=>draw(performance.now()));$('c20-run').onchange=()=>draw(performance.now());draw(performance.now());requestAnimationFrame(loop);
}

/* Figure 5: vergence and declination */
{
const IPD=0.063,AM=Math.PI/180/60;
const draw=()=>{const z=0.2*100**(+$('c20-z').value/100),h=+$('c20-h').value/100;$('c20-zv').textContent=(z<10?z.toFixed(2):z.toFixed(1))+' m';$('c20-hv').textContent=h.toFixed(2)+' m';
  const px=d=>60+250*Math.log10(d/0.2)/2;let o=arrowDefs('c20-d');
  // vergence, top view (angles exaggerated)
  const E1=[40,120],E2=[40,180],T=[px(z),150];
  o+=`<circle cx="${E1[0]}" cy="${E1[1]}" r="9" class="nd"/><circle cx="${E2[0]}" cy="${E2[1]}" r="9" class="nd"/><line x1="${E1[0]}" y1="${E1[1]}" x2="${T[0]}" y2="${T[1]}" class="e r"/><line x1="${E2[0]}" y1="${E2[1]}" x2="${T[0]}" y2="${T[1]}" class="e r"/><circle cx="${T[0]}" cy="${T[1]}" r="5" data-figure-style="fill:var(--ink)"/>`;
  o+=`<line x1="40" y1="${E1[1]}" x2="330" y2="${E1[1]}" class="gr" stroke-dasharray="3 4"/><line x1="40" y1="${E2[1]}" x2="330" y2="${E2[1]}" class="gr" stroke-dasharray="3 4"/>`;
  o+=svgTxt(26,155,'ipd','ix','end')+svgTxt(180,40,'vergence (top view)','nl')+svgTxt(180,232,'log distance scale, 0.2 to 20 m','ix');
  // declination, side view
  const G=278,EY=G-90,EX=380,D=[EX+250*Math.log10(z/0.2)/2+20,G];
  o+=`<line x1="${EX-10}" y1="${G}" x2="670" y2="${G}" class="e" data-figure-style="stroke-width:2"/><line x1="${EX}" y1="${G}" x2="${EX}" y2="${EY}" class="e"/><circle cx="${EX}" cy="${EY}" r="8" class="nd"/>`;
  o+=`<line x1="${EX}" y1="${EY}" x2="670" y2="${EY}" class="gr" stroke-dasharray="5 4"/><line x1="${EX}" y1="${EY}" x2="${D[0].toFixed(1)}" y2="${D[1]}" class="e r"/><circle cx="${D[0].toFixed(1)}" cy="${D[1]}" r="5" data-figure-style="fill:var(--ink)"/>`;
  o+=svgTxt(EX-8,(G+EY)/2+4,'h','ix','end')+svgTxt(530,40,'declination (side view)','nl')+svgTxt(660,EY-8,'horizon','ix','end');
  const sv=$('c20-depth');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  const verg=2*Math.atan(IPD/2/z),dzv=z*z*AM/IPD,dec=Math.atan(h/z),dzd=(h*h+z*z)/h*AM;
  const f=v=>v<0.01?(v*1000).toFixed(2)+' mm':v<1?(v*100).toFixed(1)+' cm':v.toFixed(2)+' m';
  $('c20-dlog').textContent=`At ${z.toFixed(2)} m: vergence ${(verg*180/Math.PI).toFixed(2)}°, and a 1′ change means ${f(dzv)} of depth. Declination ${(dec*180/Math.PI).toFixed(2)}° below the horizon, and a 1′ change means ${f(dzd)}. Declination is ${(dzv/dzd).toFixed(0)}× finer here.`;};
['z','h'].forEach(n=>$('c20-'+n).oninput=draw);draw();
}

/* Figure 6: optic flow */
{
let of=0;
const draw=()=>{document.querySelectorAll('.chapter-text [data-of]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.of===of?'true':'false'));
  const SX=230,CX=340,CY=150;let T=[0,0,0],w=[0,0,0];if(of===0||of===3)T=[0,0,1];else if(of===1)w=[0,0.2,0];else T=[1,0,0];
  const V=[];let mx=0;
  for(let i=-6;i<=6;i++)for(let j=-3;j<=3;j++){const x=i*0.22,y=j*0.18;let Z;if(of===3){if(y>=-0.02)continue;Z=-1.5/y;}else Z=5;
    let u=(x*T[2]-T[0])/Z+w[0]*x*y-w[1]*(1+x*x)+w[2]*y,v=(y*T[2]-T[1])/Z+w[0]*(1+y*y)-w[1]*x*y-w[2]*x;
    const obj=of===3&&x>0.4&&x<0.9&&y<-0.2&&y>-0.45;if(obj){u+=0.3;v+=0;}
    V.push([x,y,u,v,obj]);mx=Math.max(mx,Math.hypot(u,v));}
  const sc=34/mx;let o=arrowDefs('c20-f');
  o+=`<rect x="${CX-1.45*SX}" y="${CY-0.62*SX}" width="${2.9*SX}" height="${1.24*SX}" class="nd ce"/>`;
  if(of===3)o+=`<line x1="${CX-1.45*SX}" y1="${CY}" x2="${CX+1.45*SX}" y2="${CY}" class="e" stroke-dasharray="5 4"/>`+svgTxt(CX+1.45*SX-6,CY-6,'horizon','ix','end');
  V.forEach(([x,y,u,v,obj])=>{const p=[CX+x*SX,CY-y*SX],q=[p[0]+u*sc,p[1]-v*sc];o+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="1.8" data-figure-style="fill:var(--muted)"/>`;if(Math.hypot(u,v)*sc>2)o+=`<path class="e${obj?' r':''}" data-figure-style="${obj?'stroke-width:2':''}" marker-end="url(#c20-f-${obj?'r':'a'})" d="M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}"/>`;});
  if(of===0||of===3)o+=`<circle cx="${CX}" cy="${CY}" r="7" fill="none" data-figure-style="stroke:var(--red);stroke-width:2.4"/>`+svgTxt(CX+12,CY-10,'focus of expansion','ix','start');
  const sv=$('c20-flow');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  $('c20-flog').textContent=['Moving straight towards a wall 5 units away: flow radiates from the focus of expansion, which marks the heading; its magnitude grows away from the centre.','Turning about the vertical axis: nearly uniform sideways flow that bends slightly towards the edges, and is independent of depth.','Sliding sideways past the same wall: exactly uniform flow. Near the centre it is almost indistinguishable from turning.','Walking over a ground plane: flow expands from the horizon and grows rapidly for nearby ground. The orange arrows belong to an object moving on its own; they fit no single observer motion.'][of];};
document.querySelectorAll('.chapter-text [data-of]').forEach(b=>b.onclick=()=>{of=+b.dataset.of;draw();});draw();
}
}
