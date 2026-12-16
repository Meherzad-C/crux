import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 6 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
const HOUSE=[[0,0],[1,0],[1,0.8],[0.5,1.3],[0,0.8]],WIN=[0.5,0.45,0.17];
const shape=(T,P,cls,extra)=>{let o=`<path d="M${HOUSE.map(p=>P(T(p)).join(',')).join('L')}Z" class="${cls}" data-figure-style="${extra||''}"/>`;
  let d='';for(let k=0;k<=36;k++){const t=k/36*2*Math.PI;d+=(k?'L':'M')+P(T([WIN[0]+WIN[2]*Math.cos(t),WIN[1]+WIN[2]*Math.sin(t)])).join(',');}
  return o+`<path d="${d}Z" fill="none" class="e" data-figure-style="stroke-width:1.6;${extra&&extra.includes('dash')?'opacity:.5':''}"/>`+`<path d="M${P(T([0.15,0])).join(',')}L${P(T([0.15,0.35])).join(',')}L${P(T([0.32,0.35])).join(',')}L${P(T([0.32,0])).join(',')}" fill="none" class="e" data-figure-style="stroke-width:1.4"/>`;};
const lin=M=>p=>[M[0][0]*p[0]+M[0][1]*p[1]+(M[0][2]||0),M[1][0]*p[0]+M[1][1]*p[1]+(M[1][2]||0)];
/* Figure 1: zoo */
{
const c=Math.SQRT1_2;const Z=[['scale(0.5, 0.5)',[[0.5,0],[0,0.5]]],['scale(0.5, 1.5)',[[0.5,0],[0,1.5]]],['shear-x(1)',[[1,1],[0,1]]],['rotate(45°)',[[c,-c],[c,c]]],['reflect-y',[[-1,0],[0,1]]],['diag(−1, −1)',[[-1,0],[0,-1]]]];
let o='';const S=40,g=v=>fx(+v.toFixed(2),2).replace(/\.?0+$/,'')||'0';
Z.forEach(([n,M],i)=>{const O=[57+i*113,120],P=p=>[O[0]+p[0]*S,O[1]-p[1]*S];
  o+=`<line class="gr" x1="${O[0]-52}" y1="${O[1]}" x2="${O[0]+52}" y2="${O[1]}"/><line class="gr" x1="${O[0]}" y1="${O[1]-90}" x2="${O[0]}" y2="${O[1]+70}"/>`;
  o+=shape(p=>p,P,'fm','opacity:.35;stroke-dasharray:3 3;stroke:var(--ink)')+shape(lin(M),P,'fr','opacity:.8;stroke:var(--ink)');
  o+=svgTxt(O[0],O[1]+88,n,'el')+svgTxt(O[0],O[1]+106,`[${g(M[0][0])}  ${g(M[0][1])}]`,'ix mono')+svgTxt(O[0],O[1]+122,`[${g(M[1][0])}  ${g(M[1][1])}]`,'ix mono');});
const sv=$('c6-zoo');sv.setAttribute('viewBox','0 0 680 252');sv.innerHTML=o;
}

const mm=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));
/* Figure 2: composition */
{
const c30=Math.cos(Math.PI/6),s30=Math.sin(Math.PI/6);
const OPS={s:['scale(1.5, 0.6)',[[1.5,0,0],[0,0.6,0],[0,0,1]]],h:['shear-x(0.6)',[[1,0.6,0],[0,1,0],[0,0,1]]],r:['rotate(30°)',[[c30,-s30,0],[s30,c30,0],[0,0,1]]],f:['reflect-y',[[-1,0,0],[0,1,0],[0,0,1]]],t:['translate(1.5, 0.5)',[[1,0,1.5],[0,1,0.5],[0,0,1]]]};
let stack=['r','t'];
const draw=()=>{let M=[[1,0,0],[0,1,0],[0,0,1]];stack.forEach(k=>M=mm(OPS[k][1],M));
  const S=52,O=[200,210],P=p=>[O[0]+p[0]*S,O[1]-p[1]*S];let o=`<clipPath id="c6-cc"><rect x="0" y="0" width="400" height="300"/></clipPath><g clip-path="url(#c6-cc)">`;
  for(let k=-6;k<=6;k++)o+=`<line class="gr" x1="${P([k,-5])[0]}" y1="${P([k,-5])[1]}" x2="${P([k,5])[0]}" y2="${P([k,5])[1]}" data-figure-style="opacity:.3"/><line class="gr" x1="${P([-5,k])[0]}" y1="${P([-5,k])[1]}" x2="${P([5,k])[0]}" y2="${P([5,k])[1]}" data-figure-style="opacity:.3"/>`;
  o+=`<line class="e" x1="0" y1="${O[1]}" x2="400" y2="${O[1]}" data-figure-style="opacity:.6"/><line class="e" x1="${O[0]}" y1="0" x2="${O[0]}" y2="300" data-figure-style="opacity:.6"/>`;
  o+=shape(p=>p,P,'fm','opacity:.35;stroke-dasharray:3 3;stroke:var(--ink)')+shape(lin(M),P,'fr','opacity:.8;stroke:var(--ink)')+'</g>';
  o+=svgTxt(420,24,'applied in order:','gl','start');
  (stack.length?stack:['']).forEach((k,i)=>o+=svgTxt(430,46+i*18,k?`${i+1}. ${OPS[k][0]}  [${({s:'S',h:'H',r:'R',f:'F',t:'T'})[k]}]`:'(identity)','ix','start'));
  const y0=60+Math.max(1,stack.length)*18;o+=svgTxt(420,y0+6,'M = '+(stack.length?stack.slice().reverse().map(k=>({s:'S',h:'H',r:'R',f:'F',t:'T'})[k]+(stack.indexOf(k)>=0?'':'')).join(' '):'I'),'ix','start');
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){o+=`<rect x="${430+j*76}" y="${y0+22+i*30}" width="72" height="26" rx="3" class="nd${j===2&&i<2?' ce h':''}"/>`+svgTxt(466+j*76,y0+40+i*30,fx(M[i][j],3),'nl');}
  const sv=$('c6-comp');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  $('c6-clog').textContent=`Composite matrix: linear part [${fx(M[0][0])} ${fx(M[0][1])}; ${fx(M[1][0])} ${fx(M[1][1])}], translation (${fx(M[0][2])}, ${fx(M[1][2])}), determinant ${fx(M[0][0]*M[1][1]-M[0][1]*M[1][0],3)}${M[0][0]*M[1][1]-M[0][1]*M[1][0]<0?' (orientation flipped)':''}. The rightmost factor acts first.`;};
document.querySelectorAll('.chapter-text [data-op]').forEach(b=>b.onclick=()=>{if(stack.length<7)stack.push(b.dataset.op);draw();});
$('c6-rev').onclick=()=>{stack.reverse();draw();};$('c6-undo').onclick=()=>{stack.pop();draw();};$('c6-clr').onclick=()=>{stack=[];draw();};draw();
}

/* Figure 3: Paeth three-shear rotation */
{
let pm=1;const N=64,T=96,cv=$('c6-paeth'),cx=cv.getContext('2d');
const src=(()=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#173a5e';g.fillRect(0,0,N,N);
  for(let k=0;k<8;k++){g.fillStyle=k%2?'#f4f6f9':'#d9480f';g.fillRect(0,k*8,N,4);}g.fillStyle='#ffd54f';g.beginPath();g.arc(44,20,12,0,7);g.fill();
  g.fillStyle='#111';g.font='bold 22px sans-serif';g.fillText('F',8,56);return g.getImageData(0,0,N,N).data;})();
const draw=()=>{const ang=+$('c6-ang').value,phi=ang*Math.PI/180,step=+$('c6-step').value;$('c6-angv').textContent=ang+'°';$('c6-stepv').textContent=pm?step+' of 3':'off';
  document.querySelectorAll('.chapter-text [data-pm]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pm===pm?'true':'false'));
  const out=new Int32Array(T*T).fill(-1),cs=N/2,ct=T/2;let holes=0,inside=0;
  if(!pm){for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=c+0.5-cs,y=cs-(r+0.5),X=x*Math.cos(phi)-y*Math.sin(phi),Y=x*Math.sin(phi)+y*Math.cos(phi),tc=Math.floor(X+ct),tr=Math.floor(ct-Y);if(tc>=0&&tc<T&&tr>=0&&tr<T)out[tr*T+tc]=r*N+c;}}
  else{const a=Math.abs(phi)<1e-9?0:(Math.cos(phi)-1)/Math.sin(phi),b=Math.sin(phi);
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){let x=c-cs,y=cs-1-r;           // integer pixel coordinates, y up
      x=x+Math.round(a*y);if(step>=2)y=y+Math.round(b*x);if(step>=3)x=x+Math.round(a*y);
      const tc=x+ct,tr=ct-1-y;if(tc>=0&&tc<T&&tr>=0&&tr<T)out[tr*T+tc]=r*N+c;}}
  // count holes inside the ideally rotated square
  for(let tr=0;tr<T;tr++)for(let tc=0;tc<T;tc++){const X=tc+0.5-ct,Y=ct-(tr+0.5),x=X*Math.cos(phi)+Y*Math.sin(phi),y=-X*Math.sin(phi)+Y*Math.cos(phi);if(Math.abs(x)<cs-2.5&&Math.abs(y)<cs-2.5){inside++;if(out[tr*T+tc]<0)holes++;}}
  cx.fillStyle='#111418';cx.fillRect(0,0,cv.width,cv.height);
  const put=(x0,y0,sz,n,get)=>{const im=cx.createImageData(n,n);for(let i=0;i<n*n;i++){const s=get(i);if(s>=0){im.data[i*4]=src[s*4];im.data[i*4+1]=src[s*4+1];im.data[i*4+2]=src[s*4+2];}im.data[i*4+3]=255;}
    const tmp=document.createElement('canvas');tmp.width=tmp.height=n;tmp.getContext('2d').putImageData(im,0,0);cx.imageSmoothingEnabled=false;cx.drawImage(tmp,x0,y0,sz,sz);};
  put(40,54,192,N,i=>i);put(330,6,288,T,i=>out[i]);
  cx.fillStyle='#a6adb9';cx.font='13px sans-serif';cx.fillText('source, 64 × 64',90,272);cx.fillText(pm?`after shear ${step} of 3`:'naive rotation',420,298);
  $('c6-plog').textContent=pm?(step<3?`Partway: ${step} shear${step>1?'s':''} applied (rows, then columns, then rows), each moving whole rows or columns by a rounded amount.`:`Three shears with a = (cos φ − 1)/sin φ = ${fx(Math.abs(phi)<1e-9?0:(Math.cos(phi)-1)/Math.sin(phi),3)} and b = sin φ = ${fx(Math.sin(phi),3)}: ${holes} holes among ${inside} interior pixels.`):`Naive forward mapping: ${holes} holes among ${inside} interior pixels (${(holes/inside*100).toFixed(1)}%).`;};
$('c6-ang').oninput=draw;$('c6-step').oninput=draw;document.querySelectorAll('.chapter-text [data-pm]').forEach(b=>b.onclick=()=>{pm=+b.dataset.pm;draw();});draw();
}

/* Figure 4: normals */
{
const draw=()=>{const s=+$('c6-sh').value/10,sy=+$('c6-sy').value/10;$('c6-shv').textContent=fx(s,1);$('c6-syv').textContent=fx(sy,1);
  const M=[[1,s],[0,sy]],S=70;let o=arrowDefs('c6-n');
  const panel=(O,T,lab)=>{const P=p=>[O[0]+p[0]*S,O[1]-p[1]*S];const q=[[0,0],[1,0],[1,1],[0,1]].map(T).map(P);o+=`<path d="M${q.join('L')}Z" class="fm" data-figure-style="opacity:.6;stroke:var(--ink)"/>`+svgTxt(O[0]+40,O[1]+26,lab,'ix');return P;};
  const P1=panel([60,190],p=>p,'before'),mid=[1,0.5];
  const ar=(P,from,v,cls,mk,lab,an,dy)=>{const a=P(from),b=P([from[0]+v[0],from[1]+v[1]]);o+=`<path class="e" data-figure-style="${cls}" marker-end="url(#c6-n-${mk})" d="M${a}L${b}"/>`+svgTxt(b[0]+(an==='end'?-6:6),b[1]+(dy||-4),lab,'ix',an||'start');};
  ar(P1,mid,[0.8,0],'stroke-width:2.4;stroke:var(--red)','r','n','start');ar(P1,mid,[0,0.6],'stroke-width:2','a','t','start');
  const T=lin(M),P2=panel([340,190],T,'after M'),mid2=T(mid);
  const t2=[s*0.6,sy*0.6],mn=[0.8,0],det=sy,Nn=[0.8,-0.8*s/sy*1];
  const nl=v=>{const l=Math.hypot(...v);return v.map(x=>x/l*0.8);};
  ar(P2,mid2,t2,'stroke-width:2','a','Mt','end',-12);const dn=Nn[1]<0;ar(P2,mid2,mn,'stroke-width:2;stroke:var(--muted)','a','Mn (wrong)','start',dn?-8:18);ar(P2,mid2,nl(Nn),'stroke-width:2.6;stroke:var(--red)','r','(M⁻¹)ᵀn','start',dn?20:-6);
  const ang=(a,b)=>Math.acos((a[0]*b[0]+a[1]*b[1])/Math.hypot(...a)/Math.hypot(...b))*180/Math.PI;
  const sv=$('c6-norm');sv.setAttribute('viewBox','0 0 680 296');sv.innerHTML=o;
  $('c6-nlog').textContent=`Angle to the transformed face: Mn makes ${ang(mn,t2).toFixed(1)}°, while (M⁻¹)ᵀn makes ${ang(Nn,t2).toFixed(1)}°. Both are right only when M is a rotation or uniform scale.`;};
$('c6-sh').oninput=draw;$('c6-sy').oninput=draw;draw();
}

/* Figure 5: frames */
{
const th=Math.PI/6,u=[Math.cos(th),Math.sin(th)],v=[-Math.sin(th),Math.cos(th)],p=[2.5,0.9],up=0.5,vp=-0.7;
const e=[p[0]-up*u[0]-vp*v[0],p[1]-up*u[1]-vp*v[1]];
const S=80,O=[50,230],P=q=>[O[0]+q[0]*S,O[1]-q[1]*S];let o=arrowDefs('c6-f');
const ar=(a,b,st,mk,lab,dx,dy,cls)=>{o+=`<path class="e" data-figure-style="${st}" marker-end="url(#c6-f-${mk})" d="M${P(a)}L${P(b)}"/>`;if(lab){const q=P(b);o+=svgTxt(q[0]+dx,q[1]+dy,lab,cls||'nl','start');}};
ar([0,0],[1,0],'stroke-width:2','a','x',4,14);ar([0,0],[0,1],'stroke-width:2','a','y',6,4);o+=svgTxt(P([0,0])[0]-6,P([0,0])[1]+16,'o','nl','end');
ar([0,0],[p[0],0],'stroke-dasharray:4 3;opacity:.5','a','',0,0);ar([p[0],0],p,'stroke-dasharray:4 3;opacity:.5','a','',0,0);
ar(e,[e[0]+u[0],e[1]+u[1]],'stroke:var(--blue);stroke-width:2','b','u',4,4,'nl b');ar(e,[e[0]+v[0],e[1]+v[1]],'stroke:var(--blue);stroke-width:2','b','v',-14,-4,'nl b');
o+=`<circle class="fb" cx="${P(e)[0]}" cy="${P(e)[1]}" r="5"/>`+svgTxt(P(e)[0]-8,P(e)[1]+16,'e','nl b','end');
o+=`<circle class="fr" cx="${P(p)[0]}" cy="${P(p)[1]}" r="6"/>`+svgTxt(P(p)[0]+10,P(p)[1]+4,'p','nl r','start');
o+=svgTxt(300,262,`p = o + 2.5x + 0.9y = e + 0.5u − 0.7v`,'ix');
const X0=420,Y0=40;o+=svgTxt(X0,Y0-14,'frame-to-canonical: [u v e] as columns','ix','start');
const M=[[u[0],v[0],e[0]],[u[1],v[1],e[1]],[0,0,1]],vec=[up,vp,1],res=M.map(r=>r[0]*vec[0]+r[1]*vec[1]+r[2]*vec[2]);
for(let i=0;i<3;i++){for(let j=0;j<3;j++)o+=`<rect x="${X0+j*50}" y="${Y0+i*28}" width="46" height="24" rx="3" class="nd${j===2&&i<2?' ce h':''}"/>`+svgTxt(X0+23+j*50,Y0+17+i*28,fx(M[i][j],2),'ix');
  o+=svgTxt(X0+170,Y0+17+i*28,fx(vec[i],1),'ix')+svgTxt(X0+200,Y0+17+i*28,i===1?'=':'','ix')+svgTxt(X0+236,Y0+17+i*28,fx(res[i],2),'nl r');}
o+=svgTxt(X0+170,Y0+102,'(u_p, v_p, 1)','ix').replace('u_p','uₚ').replace('v_p','vₚ')+svgTxt(X0+236,Y0+102,'(xₚ, yₚ, 1)','ix');
const sv=$('c6-frame');sv.setAttribute('viewBox','0 0 680 276');sv.innerHTML=o;
}
}
