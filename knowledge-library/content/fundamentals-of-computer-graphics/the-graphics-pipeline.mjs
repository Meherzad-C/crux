import { drawDiagram } from '../figures.js';

/* Chapter 8 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
/* Figure 1: stages */
drawDiagram('c8-stages',{w:680,h:120,
 nodes:[{id:'a',x:50,y:44,w:84,h:40,label:'application'},{id:'v',x:170,y:44,w:96,h:40,label:'vertex\nprocessing'},{id:'r',x:300,y:44,w:100,h:40,label:'rasterisation',hl:1},
  {id:'f',x:430,y:44,w:96,h:40,label:'fragment\nprocessing'},{id:'b',x:548,y:44,w:84,h:40,label:'blending'},{id:'d',x:640,y:44,w:60,h:40,label:'display'}],
 edges:[{from:'a',fs:'r',to:'v',ts:'l'},{from:'v',fs:'r',to:'r',ts:'l'},{from:'r',fs:'r',to:'f',ts:'l'},{from:'f',fs:'r',to:'b',ts:'l'},{from:'b',fs:'r',to:'d',ts:'l'}],
 notes:[{x:110,y:96,text:'commands'},{x:236,y:96,text:'transformed geometry'},{x:366,y:96,text:'fragments'},{x:490,y:96,text:'shaded fragments'},{x:596,y:96,text:'framebuffer'}]});

/* Figure 2: midpoint line */
{
const draw=()=>{const X1=+$('c8-lx').value,Y1=+$('c8-ly').value,mid=$('c8-lmid').checked;$('c8-lxv').textContent=X1;$('c8-lyv').textContent=Y1;
  const C=26,NX=21,NY=11,O=[30,20+NY*C],P=(x,y)=>[O[0]+x*C,O[1]-y*C];let o='';
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const q=P(i,j);o+=`<rect x="${q[0]-C/2}" y="${q[1]-C/2}" width="${C}" height="${C}" class="nd" data-figure-style="opacity:.5"/>`;}
  const steep=Y1>X1,a=steep?[0,0]:[0,0],b=steep?[Y1,X1]:[X1,Y1];
  const f=(x,y)=>(a[1]-b[1])*x+(b[0]-a[0])*y+a[0]*b[1]-b[0]*a[1];
  let y=a[1],d=f(a[0]+1,a[1]+0.5),pix=[],marks=[];
  for(let x=a[0];x<=b[0];x++){pix.push(steep?[y,x]:[x,y]);if(x<b[0]){const m=[x+1,y+0.5],up=f(...m)<0;marks.push([steep?[m[1],m[0]]:m,up]);
    if(d<0){y++;d+=(b[0]-a[0])+(a[1]-b[1]);}else d+=(a[1]-b[1]);}}
  pix.forEach(([i,j])=>{const q=P(i,j);o+=`<rect x="${q[0]-C/2+1}" y="${q[1]-C/2+1}" width="${C-2}" height="${C-2}" class="fr" data-figure-style="opacity:.8"/>`;});
  o+=`<line class="e" data-figure-style="stroke-width:2" x1="${P(0,0)[0]}" y1="${P(0,0)[1]}" x2="${P(X1,Y1)[0]}" y2="${P(X1,Y1)[1]}"/>`;
  if(mid)marks.forEach(([m,up])=>{const q=P(...m);o+=`<path d="M${q[0]},${q[1]-5}L${q[0]+5},${q[1]}L${q[0]},${q[1]+5}L${q[0]-5},${q[1]}Z" data-figure-style="fill:${up?'var(--red)':'var(--blue)'};stroke:var(--bg)"/>`;});
  const sv=$('c8-line');sv.setAttribute('viewBox',`0 0 ${O[0]*2+(NX-1)*C} ${O[1]+34}`);sv.innerHTML=o;
  $('c8-llog').textContent=`Line from (0, 0) to (${X1}, ${Y1}): ${pix.length} pixels, one per ${steep?'row (steep line: x and y swap roles)':'column'}. f = ${fx(a[1]-b[1],0)}x + ${fx(b[0]-a[0],0)}y; stepping across adds ${fx(a[1]-b[1],0)}, stepping across and up adds ${fx((b[0]-a[0])+(a[1]-b[1]),0)}. ${marks.filter(m=>m[1]).length} up-steps.`;};
['lx','ly'].forEach(k=>$('c8-'+k).oninput=draw);$('c8-lmid').onchange=draw;draw();
}

/* Figure 3: triangle rasterisation with shared edge */
{
let er=2;
const draw=()=>{const sh=+$('c8-tsh').value/10,gour=$('c8-gour').checked;$('c8-tshv').textContent=sh.toFixed(1);
  document.querySelectorAll('.chapter-text [data-er]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.er===er?'true':'false'));
  const off=[sh*0.37,sh*0.23],A=[2,2],B=[17,7],Cc=[16,0.5],D=[4,10.5],mv=p=>[p[0]+off[0],p[1]+off[1]];
  const T=[[mv(A),mv(Cc),mv(B),[[0.95,0.5,0.1],[0.95,0.85,0.2],[0.8,0.2,0.3]]],[mv(A),mv(B),mv(D),[[0.95,0.5,0.1],[0.8,0.2,0.3],[0.2,0.5,0.9]]]];
  const NX=20,NY=12,C=26,O=[24,16+NY*C],P=(x,y)=>[O[0]+x*C,O[1]-y*C];
  const fl=(p,q)=>(x,y)=>(p[1]-q[1])*x+(q[0]-p[0])*y+p[0]*q[1]-q[0]*p[1];
  const cnt=new Array(NX*NY).fill(0),col=new Array(NX*NY).fill(null),who=new Array(NX*NY).fill(0),should=new Array(NX*NY).fill(false);
  T.forEach(([p0,p1,p2,cs],ti)=>{const f12=fl(p1,p2),f20=fl(p2,p0),f01=fl(p0,p1),fa=f12(...p0),fb=f20(...p1),fg=f01(...p2);
    for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=f12(x,y)/fa,b=f20(x,y)/fb,g=f01(x,y)/fg;if(a>=0&&b>=0&&g>=0)should[y*NX+x]=true;
      let ok;if(er===0)ok=a>=0&&b>=0&&g>=0;else if(er===1)ok=a>0&&b>0&&g>0;
      else ok=a>=0&&b>=0&&g>=0&&(a>0||fa*f12(-1,-1)>0)&&(b>0||fb*f20(-1,-1)>0)&&(g>0||fg*f01(-1,-1)>0);
      if(ok){cnt[y*NX+x]++;who[y*NX+x]=ti;col[y*NX+x]=cs[0].map((_,k)=>a*cs[0][k]+b*cs[1][k]+g*cs[2][k]);}}});
  let o='',dbl=0,hole=0,once=0;
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const k=y*NX+x,q=P(x,y);let fill='var(--surface)';
    if(cnt[k]){const c=gour?col[k]:(who[k]?[0.3,0.55,0.9]:[0.92,0.5,0.2]);fill=`rgb(${c.map(v=>Math.round(v*255)).join(',')})`;}
    o+=`<rect x="${q[0]-C/2}" y="${q[1]-C/2}" width="${C-1}" height="${C-1}" data-figure-style="fill:${fill};stroke:var(--line);stroke-width:.5"/>`;
    if(cnt[k]===2){dbl++;o+=`<rect x="${q[0]-C/2+2}" y="${q[1]-C/2+2}" width="${C-5}" height="${C-5}" data-figure-style="fill:none;stroke:#fff;stroke-width:2.4"/>`;}
    else if(cnt[k]===1)once++;
    if(!cnt[k]&&should[k]){hole++;o+=`<path d="M${q[0]-6},${q[1]-6}L${q[0]+6},${q[1]+6}M${q[0]+6},${q[1]-6}L${q[0]-6},${q[1]+6}" data-figure-style="stroke:var(--ink);stroke-width:2.4"/>`;}
    o+=`<circle cx="${q[0]}" cy="${q[1]}" r="1.6" data-figure-style="fill:var(--ink);opacity:.45"/>`;}
  T.forEach(([p0,p1,p2])=>{o+=`<path d="M${[p0,p1,p2].map(p=>P(...p).join(',')).join('L')}Z" fill="none" class="e" data-figure-style="stroke-width:1.6"/>`;});
  const ab=[mv(A),mv(B)].map(p=>P(...p));o+=`<line x1="${ab[0][0]}" y1="${ab[0][1]}" x2="${ab[1][0]}" y2="${ab[1][1]}" class="e r" data-figure-style="stroke-width:2.4"/>`;
  const sv=$('c8-tri');sv.setAttribute('viewBox',`0 0 ${O[0]*2+(NX-1)*C} ${O[1]+20}`);sv.innerHTML=o;
  $('c8-tlog').textContent=`${once} pixels drawn once, ${dbl} drawn twice, ${hole} holes. `+(er===0?'Counting zero as inside draws every on-edge centre in both triangles.':er===1?'Excluding zero leaves the on-edge centres to nobody.':'The off-screen point (−1, −1) breaks each edge tie for exactly one triangle. The one remaining hole is the shared vertex at (2, 2), where two coordinates are zero at once: one of the corner cases the book warns needs extra care.')+(sh>0?' With the vertices shifted, no centre lies exactly on the edge, so all three rules agree.':'');};
document.querySelectorAll('.chapter-text [data-er]').forEach(b=>b.onclick=()=>{er=+b.dataset.er;draw();});$('c8-tsh').oninput=draw;$('c8-gour').onchange=draw;draw();
}

/* a tiny software rasteriser shared by figures 4 and 5 */
const raster=(W,H,col,zb,tri,shade,ztest)=>{const [p0,p1,p2]=tri;
  const xmin=Math.max(0,Math.floor(Math.min(p0.x,p1.x,p2.x))),xmax=Math.min(W-1,Math.ceil(Math.max(p0.x,p1.x,p2.x))),ymin=Math.max(0,Math.floor(Math.min(p0.y,p1.y,p2.y))),ymax=Math.min(H-1,Math.ceil(Math.max(p0.y,p1.y,p2.y)));
  const fl=(p,q)=>(x,y)=>(p.y-q.y)*x+(q.x-p.x)*y+p.x*q.y-q.x*p.y,f12=fl(p1,p2),f20=fl(p2,p0),f01=fl(p0,p1),fa=f12(p0.x,p0.y),fb=f20(p1.x,p1.y),fg=f01(p2.x,p2.y);
  if(Math.abs(fa)<1e-9)return;
  for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){const a=f12(x+.5,y+.5)/fa,b=f20(x+.5,y+.5)/fb,g=f01(x+.5,y+.5)/fg;if(a<0||b<0||g<0)continue;
    const z=a*p0.z+b*p1.z+g*p2.z,k=y*W+x;if(ztest&&z>=zb[k])continue;zb[k]=z;const c=shade(a,b,g,z);col[k*3]=c[0];col[k*3+1]=c[1];col[k*3+2]=c[2];}};
const blit=(cv,W,H,col,bg)=>{const cx=cv.getContext('2d'),im=cx.createImageData(W,H);for(let i=0;i<W*H;i++){im.data[i*4]=col[i*3]*255;im.data[i*4+1]=col[i*3+1]*255;im.data[i*4+2]=col[i*3+2]*255;im.data[i*4+3]=255;}
  const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=false;cx.drawImage(t,0,0,cv.width,cv.height);return cx;};

/* Figure 4: painter vs z-buffer */
{
let zv=1,zo=0;const W=160,H=65;
const quad=(a,b,za,zb,w,c)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*w,ny=dx/l*w;
  const v=[{x:a[0]+nx,y:a[1]+ny,z:za},{x:b[0]+nx,y:b[1]+ny,z:zb},{x:b[0]-nx,y:b[1]-ny,z:zb},{x:a[0]-nx,y:a[1]-ny,z:za}];return {tris:[[v[0],v[1],v[2]],[v[0],v[2],v[3]]],c};};
const cx0=42,cy0=34,R=22,ang=k=>Math.PI/2+k*2*Math.PI/3,V=k=>[cx0+R*1.15*Math.cos(ang(k)),cy0-R*1.15*Math.sin(ang(k))];
const objs=[];const cols=[[0.95,0.45,0.12],[0.2,0.55,0.95],[0.3,0.75,0.35]];
for(let k=0;k<3;k++){const a=V(k),b=V(k+1),ex=[a[0]+(b[0]-a[0])*1.35-(b[0]-a[0])*0.0,a[1]+(b[1]-a[1])*1.35],st=[a[0]-(b[0]-a[0])*0.15,a[1]-(b[1]-a[1])*0.15];objs.push(quad(st,ex,0.2,0.8,4.5,cols[k]));}
objs.push({tris:[[{x:95,y:10,z:0.2},{x:150,y:18,z:0.8},{x:110,y:58,z:0.5}]],c:[0.85,0.3,0.6]});
objs.push({tris:[[{x:100,y:30,z:0.8},{x:152,y:42,z:0.2},{x:118,y:6,z:0.5}]],c:[0.95,0.85,0.25]});
const draw=()=>{document.querySelectorAll('.chapter-text [data-zv]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.zv===zv?'true':'false'));document.querySelectorAll('.chapter-text [data-zo]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.zo===zo?'true':'false'));
  const col=new Float32Array(W*H*3).fill(0.12),zb=new Float32Array(W*H).fill(1);
  const order=zo?objs.slice().reverse():objs;
  order.forEach(ob=>ob.tris.forEach(t=>raster(W,H,col,zb,t,(a,b,g,z)=>zv===2?[1-z,1-z,1-z]:ob.c.map(c=>c*(1.15-0.5*z)),zv!==0)));
  if(zv===2)for(let i=0;i<W*H;i++)if(zb[i]>=1){col[i*3]=col[i*3+1]=col[i*3+2]=0;}
  blit($('c8-zb'),W,H,col);
  $('c8-zlog').textContent=zv===0?`No depth test, drawing ${zo?'C, B, A then the pair in reverse':'A, B, C then the pair'}: the last triangle drawn covers the others wherever they overlap, so the cycle and the intersection are wrong, and switching the order changes the image.`:zv===1?'z-buffer: each pixel keeps the nearest fragment, so every bar passes over the next, the intersecting pair cut through each other along their true crossing line, and the image is identical for both orders.':'Depth buffer after drawing: brighter is nearer (initialised to the far plane, shown black).';};
document.querySelectorAll('.chapter-text [data-zv]').forEach(b=>b.onclick=()=>{zv=+b.dataset.zv;draw();});document.querySelectorAll('.chapter-text [data-zo]').forEach(b=>b.onclick=()=>{zo=+b.dataset.zo;draw();});draw();
}

/* Figure 5: shading frequency on a tessellated sphere */
{
let sf=1;const W=320,H=140,L=(()=>{const v=[-0.5,0.6,0.8],l=Math.hypot(...v);return v.map(x=>x/l);})();
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
const shadeAt=(n,p,shin)=>{const v=nrm([-p[0],-p[1],3-p[2]]),h=nrm([L[0]+v[0],L[1]+v[1],L[2]+v[2]]),d=Math.max(0,n[0]*L[0]+n[1]*L[1]+n[2]*L[2]),s=Math.pow(Math.max(0,n[0]*h[0]+n[1]*h[1]+n[2]*h[2]),shin);
  return [0.08+0.85*d*0.9+s,0.08+0.85*d*0.42+s,0.1+0.85*d*0.12+s].map(x=>Math.min(1,x));};
const draw=()=>{const m=+$('c8-tess').value,shin=+$('c8-shin').value,wire=$('c8-wire').checked;$('c8-tessv').textContent=`${m} × ${m/2|0}`;$('c8-shinv').textContent=shin;
  document.querySelectorAll('.chapter-text [data-sf]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sf===sf?'true':'false'));
  const col=new Float32Array(W*H*3),zb=new Float32Array(W*H).fill(1e9);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=(y*W+x)*3;col[k]=0.1+0.05*y/H;col[k+1]=0.11+0.05*y/H;col[k+2]=0.14+0.06*y/H;}
  const n2=Math.max(2,m/2|0),V=[];
  for(let i=0;i<=n2;i++){const th=i/n2*Math.PI;for(let j=0;j<=m;j++){const ph=j/m*2*Math.PI+0.3,p=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];
    const z=3-p[2],sx=W/2+p[0]/z*190,sy=H/2-p[1]/z*190;V.push({x:sx,y:sy,z,p,n:p,c:shadeAt(p,p,shin)});}}
  const id=(i,j)=>i*(m+1)+j,edges=[];
  for(let i=0;i<n2;i++)for(let j=0;j<m;j++){const a=V[id(i,j)],b=V[id(i+1,j)],c=V[id(i+1,j+1)],d=V[id(i,j+1)];
    [[a,b,c],[a,c,d]].forEach(t=>{const area=(t[1].x-t[0].x)*(t[2].y-t[0].y)-(t[2].x-t[0].x)*(t[1].y-t[0].y);if(Math.abs(area)<1e-6)return;
      const fc=nrm([0,1,2].reduce((s,k)=>s.map((v,q)=>v+t[k].p[q]),[0,0,0]));const flat=shadeAt(fc,fc,shin);
      raster(W,H,col,zb,t,(al,be,ga)=>{if(sf===0)return flat;if(sf===1)return [0,1,2].map(q=>al*t[0].c[q]+be*t[1].c[q]+ga*t[2].c[q]);
        const n=nrm([0,1,2].map(q=>al*t[0].n[q]+be*t[1].n[q]+ga*t[2].n[q])),p=[0,1,2].map(q=>al*t[0].p[q]+be*t[1].p[q]+ga*t[2].p[q]);return shadeAt(n,p,shin);},true);
      if(t[0].p[2]+t[1].p[2]+t[2].p[2]>-0.3)edges.push(t);});}
  const cx=blit($('c8-sph'),W,H,col);
  if(wire){const s=$('c8-sph').width/W;cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=1;edges.forEach(t=>{cx.beginPath();cx.moveTo(t[0].x*s,t[0].y*s);cx.lineTo(t[1].x*s,t[1].y*s);cx.lineTo(t[2].x*s,t[2].y*s);cx.closePath();cx.stroke();});}
  $('c8-slog').textContent=`${m*n2*2} triangles. `+['Flat: one lighting evaluation per triangle, so facets show.','Per vertex: lighting at '+V.length+' vertices, colours interpolated; a highlight between vertices is missed or smeared.','Per fragment: normals interpolated and lighting evaluated at every pixel, so the highlight stays sharp even on coarse geometry.'][sf];};
document.querySelectorAll('.chapter-text [data-sf]').forEach(b=>b.onclick=()=>{sf=+b.dataset.sf;draw();});['tess','shin'].forEach(k=>$('c8-'+k).oninput=draw);$('c8-wire').onchange=draw;draw();
}

/* Figure 6: supersampling */
{
const W=24,H=15;
const draw=()=>{const n=+$('c8-ss').value,ang=+$('c8-la').value*Math.PI/180;$('c8-ssv').textContent=`${n} × ${n}`;$('c8-lav').textContent=$('c8-la').value+'°';
  const cv=$('c8-aa'),cx=cv.getContext('2d');cx.fillStyle='#111418';cx.fillRect(0,0,cv.width,cv.height);
  const dir=[Math.cos(ang),Math.sin(ang)],c0=[6,7.5];
  const cover=(x,y)=>{const dx=x-c0[0],dy=y-c0[1],dist=Math.abs(-dir[1]*dx+dir[0]*dy);const line=dist<0.6&&(dx*dir[0]+dy*dir[1])>-5&&(dx*dir[0]+dy*dir[1])<12;
    const tri=(x>13)&&(y>2)&&(y-2<(x-13)*1.3)&&(y<13.5);return line?[1,0.6,0.25]:tri?[0.45,0.7,1]:null;};
  const render=(ns,x0)=>{const S=12;for(let j=0;j<H;j++)for(let i=0;i<W;i++){let acc=[0,0,0];for(let a=0;a<ns;a++)for(let b=0;b<ns;b++){const c=cover(i+(a+0.5)/ns,j+(b+0.5)/ns);if(c)acc=acc.map((v,k)=>v+c[k]);}
    acc=acc.map(v=>v/(ns*ns));cx.fillStyle=`rgb(${acc.map(v=>Math.round(17+v*238)).join(',')})`;cx.fillRect(x0+i*S,8+j*S,S-1,S-1);}};
  render(1,14);render(n,334);cx.fillStyle='#a6adb9';cx.font='12px sans-serif';cx.fillText('1 sample per pixel (aliased)',14,197);cx.fillText(`${n} × ${n} samples per pixel (box filter)`,334,197);
  $('c8-alog').textContent=`Each right-hand pixel averages ${n*n} coverage tests, giving ${n*n+1} possible grey levels along an edge; the left image has only two.`;};
$('c8-ss').oninput=draw;$('c8-la').oninput=draw;draw();
}
}
