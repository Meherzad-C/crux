import { arrowDefs, drawDiagram, svgTxt } from '../figures.js';

/* Chapter 7 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
/* Figure 1: chain of spaces */
drawDiagram('c7-chain',{w:680,h:150,
 nodes:[{id:'o',x:56,y:50,w:96,h:40,label:'object\nspace'},{id:'w',x:190,y:50,w:96,h:40,label:'world\nspace'},{id:'c',x:324,y:50,w:96,h:40,label:'camera\nspace'},
  {id:'v',x:470,y:50,w:110,h:40,label:'canonical\nview volume',hl:1},{id:'s',x:620,y:50,w:96,h:40,label:'screen\nspace'}],
 edges:[{from:'o',fs:'r',to:'w',ts:'l'},{from:'w',fs:'r',to:'c',ts:'l'},{from:'c',fs:'r',to:'v',ts:'l'},{from:'v',fs:'r',to:'s',ts:'l'}],
 notes:[{x:123,y:104,text:'modelling'},{x:257,y:104,text:'camera'},{x:397,y:104,text:'projection'},{x:545,y:104,text:'viewport'}]});

/* Figure 2: homogeneous coordinates and a homography */
{
let o='';const S=36,O=[60,200],P=(x,h)=>[O[0]+x*S*1.2,O[1]-h*S*1.5];
o+=svgTxt(150,22,'1D homogeneous: (x, h)','gl');
o+=`<line class="e" x1="${O[0]-10}" y1="${O[1]}" x2="${O[0]+250}" y2="${O[1]}"/><line class="e" x1="${O[0]}" y1="${O[1]+10}" x2="${O[0]}" y2="${O[1]-150}"/>`+svgTxt(O[0]+254,O[1]+4,'x','ix','start')+svgTxt(O[0]-6,O[1]-148,'h','ix','end');
o+=`<line class="e" stroke-dasharray="4 3" x1="${O[0]}" y1="${O[1]-1*S*1.5}" x2="${O[0]+240}" y2="${O[1]-1*S*1.5}" data-figure-style="opacity:.6"/>`+svgTxt(O[0]+242,O[1]-S*1.5-6,'h = 1','ix','end');
o+=`<line class="e r" stroke-dasharray="5 3" x1="${P(0,0)[0]}" y1="${P(0,0)[1]}" x2="${P(3.6,2.4)[0]}" y2="${P(3.6,2.4)[1]}"/>`;
[[1.5,1,'(1.5, 1)'],[3,2,'(3, 2)'],[0.75,0.5,'']].forEach(([x,h,l],i)=>{const q=P(x,h);o+=`<circle class="${i===0?'fr':'fm'}" cx="${q[0]}" cy="${q[1]}" r="${i===0?6:5}" data-figure-style="${i?'stroke:var(--red)':''}"/>`+(l?svgTxt(q[0]+10,q[1]+4,l,'ix','start'):'');});
o+=svgTxt(150,236,'all name the point x = 1.5','ix');
const H=[[2,0,-1],[0,3,0],[0,2/3,1/3]],ap=p=>{const v=[H[0][0]*p[0]+H[0][1]*p[1]+H[0][2],H[1][0]*p[0]+H[1][1]*p[1]+H[1][2],H[2][0]*p[0]+H[2][1]*p[1]+H[2][2]];return [v[0]/v[2],v[1]/v[2]];};
const O2=[500,200],S2=34,Q=p=>[O2[0]+p[0]*S2,O2[1]-p[1]*S2*1.4];
o+=svgTxt(500,22,'a homography of the unit square','gl');
o+=`<line class="gr" x1="${O2[0]-120}" y1="${O2[1]}" x2="${O2[0]+120}" y2="${O2[1]}"/><line class="gr" x1="${O2[0]}" y1="${O2[1]+10}" x2="${O2[0]}" y2="${O2[1]-160}"/>`;
const sq=[[0,0],[1,0],[1,1],[0,1]];o+=`<path d="M${sq.map(Q).join('L')}Z" class="fb" data-figure-style="opacity:.5;stroke:var(--blue)"/>`;
const im=sq.map(ap);o+=`<path d="M${im.map(Q).join('L')}Z" class="fr" data-figure-style="opacity:.35;stroke:var(--red);stroke-width:2"/>`;
im.forEach((p,i)=>{const q=Q(p);o+=`<circle class="fr" cx="${q[0]}" cy="${q[1]}" r="4"/>`+svgTxt(q[0]+(p[0]>=0?8:-8),q[1]+(p[1]>0?-8:16),`(${fx(p[0],0)}, ${fx(p[1],0)})`,'ix',p[0]>=0?'start':'end');});
o+=svgTxt(O2[0]+6,O2[1]-10,'unit square','ix b','start');
const sv=$('c7-homog');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
}

const mm=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));
const mv=(A,v)=>A.map(r=>r.reduce((s,x,k)=>s+x*v[k],0));
const norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* Figure 3: wireframe viewer */
{
let vp=1;const segs=[];
for(let k=-4;k<=4;k++){segs.push([[k,0,-4],[k,0,4],0]);segs.push([[-4,0,k],[4,0,k],0]);}
const box=(c,s,id)=>{const V=[];for(let i=0;i<8;i++)V.push([c[0]+(i&1?s[0]:-s[0]),c[1]+(i&2?s[1]:-s[1]),c[2]+(i&4?s[2]:-s[2])]);
  [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]].forEach(([a,b])=>segs.push([V[a],V[b],id]));};
box([-1.5,0.6,0],[0.6,0.6,0.6],1);box([1.2,0.4,-1],[0.4,0.4,1.2],2);box([0.6,1.2,1.8],[0.5,1.2,0.5],3);
const draw=()=>{const fov=+$('c7-fov').value,orb=+$('c7-orb').value*Math.PI/180,ht=+$('c7-ht').value/10;
  $('c7-fovv').textContent=fov+'°';$('c7-orbv').textContent=$('c7-orb').value+'°';$('c7-htv').textContent=fx(ht,1);
  document.querySelectorAll('.chapter-text [data-vp]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.vp===vp?'true':'false'));
  const R=7,e=[R*Math.sin(orb),ht,R*Math.cos(orb)],g=[0-e[0],0.5-e[1],0-e[2]],up=[0,1,0];
  const w=norm(g.map(x=>-x)),u=norm(cross(up,w)),v=cross(w,u);
  const Mcam=mm([[u[0],u[1],u[2],0],[v[0],v[1],v[2],0],[w[0],w[1],w[2],0],[0,0,0,1]],[[1,0,0,-e[0]],[0,1,0,-e[1]],[0,0,1,-e[2]],[0,0,0,1]]);
  const n=-1,f=-20,NX=420,NY=300,asp=NX/NY,t=vp?Math.abs(n)*Math.tan(fov*Math.PI/360):R*Math.tan(fov*Math.PI/360),r=t*asp,l=-r,b=-t;
  const Morth=[[2/(r-l),0,0,-(r+l)/(r-l)],[0,2/(t-b),0,-(t+b)/(t-b)],[0,0,2/(n-f),-(n+f)/(n-f)],[0,0,0,1]];
  const P=[[n,0,0,0],[0,n,0,0],[0,0,n+f,-f*n],[0,0,1,0]],Mvp=[[NX/2,0,0,(NX-1)/2],[0,NY/2,0,(NY-1)/2],[0,0,1,0],[0,0,0,1]];
  const Mproj=vp?mm(Morth,P):Morth,M=mm(Mvp,mm(Mproj,Mcam));
  let o=`<rect x="0" y="0" width="${NX}" height="${NY}" class="nd ce"/>`;const cols=['var(--muted)','var(--red)','var(--blue)','var(--ink)'];let drawn=0;
  segs.forEach(([a,c,id])=>{const ca=mv(Mcam,[...a,1]),cc=mv(Mcam,[...c,1]);if(ca[2]>n||cc[2]>n)return;
    const p=mv(M,[...a,1]),q=mv(M,[...c,1]);const x1=p[0]/p[3],y1=NY-p[1]/p[3],x2=q[0]/q[3],y2=NY-q[1]/q[3];drawn++;
    o+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" data-figure-style="stroke:${cols[id]};stroke-width:${id?1.8:0.8};opacity:${id?1:0.6}"/>`;});
  o=`<clipPath id="c7-wc"><rect x="0" y="0" width="${NX}" height="${NY}"/></clipPath><g clip-path="url(#c7-wc)">${o}</g>`;
  o+=svgTxt(440,20,vp?'Mₒᵣₜₕ · P':'Mₒᵣₜₕ','gl','start');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)o+=`<rect x="${440+j*60}" y="${30+i*28}" width="56" height="24" rx="3" class="nd${i===3&&vp?' ce h':''}"/>`+svgTxt(468+j*60,47+i*28,fx(Mproj[i][j],2),'ix');
  o+=svgTxt(440,166,`eye e = (${fx(e[0],1)}, ${fx(e[1],1)}, ${fx(e[2],1)})`,'ix','start')+svgTxt(440,184,`gaze toward (0, 0.5, 0), up (0, 1, 0)`,'ix','start')+svgTxt(440,202,`n = −1, f = −20, t = ${fx(t,2)}, r = ${fx(r,2)}`,'ix','start')+svgTxt(440,220,`${drawn} segments drawn`,'ix','start');
  const sv=$('c7-wire');sv.setAttribute('viewBox','0 0 690 306');sv.innerHTML=o;
  $('c7-wlog').textContent=vp?`Perspective: t = |n| tan(θ/2) = ${fx(t,3)}; each endpoint is divided by its w (which equals its camera-space z) before drawing. Wider θ shows more of the scene, smaller.`:`Orthographic: the box is ±${fx(r,2)} by ±${fx(t,2)}; w stays 1, so no divide is needed and parallel edges stay parallel.`;};
['fov','orb','ht'].forEach(k=>$('c7-'+k).oninput=draw);document.querySelectorAll('.chapter-text [data-vp]').forEach(b=>b.onclick=()=>{vp=+b.dataset.vp;draw();});draw();
}

/* Figure 4: depth warp */
{
const draw=()=>{const n=-(+$('c7-n').value/10),f=-(+$('c7-f').value/10);$('c7-nv').textContent=fx(-n,1);$('c7-fv').textContent=fx(-f,0);
  if(f>=n-0.01){return;}
  const zp=z=>n+f-f*n/z,s=z=>(zp(z)-n)/(f-n),X0=80,W=420,Y0=20,H=240,X=a=>X0+a*W,Y=a=>Y0+H-a*H;let o='';
  o+=`<rect class="nd ce" x="${X0}" y="${Y0}" width="${W}" height="${H}"/><line class="e" stroke-dasharray="4 3" x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" data-figure-style="opacity:.5"/>`;
  let d='';for(let k=0;k<=200;k++){const a=k/200,z=n+a*(f-n);d+=(k?'L':'M')+X(a).toFixed(1)+','+Y(s(z)).toFixed(1);}
  o+=`<path d="${d}" fill="none" class="e r" data-figure-style="stroke-width:2.6"/>`;
  for(let k=0;k<=10;k++){const a=k/10,z=n+a*(f-n),b=s(z);o+=`<line class="e" x1="${X(a)}" y1="${Y0+H}" x2="${X(a)}" y2="${Y0+H+8}"/><line class="e r" x1="${X0-8}" y1="${Y(b)}" x2="${X0}" y2="${Y(b)}"/><line class="e" stroke-dasharray="2 3" data-figure-style="opacity:.35" x1="${X(a)}" y1="${Y(b)}" x2="${X0}" y2="${Y(b)}"/>`;}
  o+=svgTxt(X0+W/2,Y0+H+28,'original depth: near → far (evenly spaced)','ix')+svgTxt(X0-14,Y0+H/2,'after P','ix r','end');
  const tenth=s(n+0.1*(f-n)),half=s(n+0.5*(f-n));
  o+=svgTxt(530,60,`first 10% of depth`,'ix','start')+svgTxt(530,78,`uses ${(tenth*100).toFixed(0)}% of the range`,'nl r','start')+svgTxt(530,120,`nearest half uses`,'ix','start')+svgTxt(530,138,`${(half*100).toFixed(0)}% of the range`,'nl r','start');
  const sv=$('c7-zwarp');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  $('c7-zlog').textContent=`z′ = n + f − fn/z with n = ${fx(n,1)}, f = ${fx(f,0)} (ratio ${fx(f/n,0)}:1). The far half of the scene is left with only ${((1-half)*100).toFixed(1)}% of the depth range.`;};
$('c7-n').oninput=draw;$('c7-f').oninput=draw;draw();
}

/* Figure 5: frustum to box */
{
let o=arrowDefs('c7-fr');const n=-1,f=-3,t=0.5,S=55;
const L=[30,150],P=(z,y)=>[L[0]-z*S,L[1]-y*S];
o+=svgTxt(170,22,'camera space: a frustum','gl');
o+=`<circle class="fk" cx="${P(0,0)[0]}" cy="${P(0,0)[1]}" r="5"/>`+svgTxt(P(0,0)[0],P(0,0)[1]+20,'eye','ix');
[[n,t],[n,-t]].forEach(([z,y])=>{o+=`<line class="e" stroke-dasharray="4 3" x1="${P(0,0)[0]}" y1="${P(0,0)[1]}" x2="${P(f,y*f/n)[0]}" y2="${P(f,y*f/n)[1]}"/>`;});
o+=`<line class="e" data-figure-style="stroke-width:3" x1="${P(n,t)[0]}" y1="${P(n,t)[1]}" x2="${P(n,-t)[0]}" y2="${P(n,-t)[1]}"/>`+svgTxt(P(n,0)[0],P(n,-t)[1]+18,'near z = n','ix');
o+=`<line class="e" data-figure-style="stroke-width:3" x1="${P(f,t*f/n)[0]}" y1="${P(f,t*f/n)[1]}" x2="${P(f,-t*f/n)[0]}" y2="${P(f,-t*f/n)[1]}"/>`+svgTxt(P(f,0)[0],P(f,-t*f/n)[1]+18,'far z = f','ix');
const rays=[-0.6,-0.2,0.25,0.6];rays.forEach(k=>{o+=`<line class="e r" data-figure-style="opacity:.75" x1="${P(n,k*t)[0]}" y1="${P(n,k*t)[1]}" x2="${P(f,k*t*f/n)[0]}" y2="${P(f,k*t*f/n)[1]}"/>`;[-1.5,-2.3].forEach(z=>{const q=P(z,k*t*z/n);o+=`<circle class="fr" cx="${q[0]}" cy="${q[1]}" r="3"/>`;});});
const R0=[430,150],Q=(z,y)=>[R0[0]-(z-n)*S*1.1,R0[1]-y*S];
o+=svgTxt(530,22,'after P: a box','gl');
o+=`<path d="M${Q(n,t)}L${Q(f,t)}L${Q(f,-t)}L${Q(n,-t)}Z" class="fm" data-figure-style="opacity:.5;stroke:var(--ink)"/>`;
o+=`<line class="e" data-figure-style="stroke-width:3" x1="${Q(n,t)[0]}" y1="${Q(n,t)[1]}" x2="${Q(n,-t)[0]}" y2="${Q(n,-t)[1]}"/>`+svgTxt(Q(n,0)[0],Q(n,-t)[1]+18,'near: unchanged','ix');
o+=`<line class="e" data-figure-style="stroke-width:3" x1="${Q(f,t)[0]}" y1="${Q(f,t)[1]}" x2="${Q(f,-t)[0]}" y2="${Q(f,-t)[1]}"/>`+svgTxt(Q(f,0)[0],Q(f,-t)[1]+18,'far: shrunk','ix');
rays.forEach(k=>{o+=`<line class="e r" data-figure-style="opacity:.75" x1="${Q(n,k*t)[0]}" y1="${Q(n,k*t)[1]}" x2="${Q(f,k*t)[0]}" y2="${Q(f,k*t)[1]}"/>`;[-1.5,-2.3].forEach(z=>{const zz=n+f-f*n/z,q=Q(zz,k*t);o+=`<circle class="fr" cx="${q[0]}" cy="${q[1]}" r="3"/>`;});});
o+=`<path class="e" marker-end="url(#c7-fr-a)" d="M${P(f,0)[0]+18},${R0[1]-110}L${Q(n,0)[0]-14},${R0[1]-110}"/>`+svgTxt((P(f,0)[0]+Q(n,0)[0])/2,R0[1]-118,'P','nl');
const sv=$('c7-frust');sv.setAttribute('viewBox','0 0 680 266');sv.innerHTML=o;
}
}
