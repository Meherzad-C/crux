import { svgTxt, cellRow } from '../figures.js';

/* Figure 1: segment tree */
{
const A=[5,8,6,3,2,7,2,6],n=8;let mode='sum',T=[],path=[];
const f=(x,y)=>mode==='sum'?x+y:Math.min(x,y);
const build=()=>{T=Array(2*n).fill(0);A.forEach((v,i)=>T[n+i]=v);for(let k=n-1;k>=1;k--)T[k]=f(T[2*k],T[2*k+1]);};
const ia=document.getElementById('c9-a'),ib=document.getElementById('c9-b');
const pos={};for(let k=1;k<2*n;k++){const d=Math.floor(Math.log2(k)),j=k-(1<<d);pos[k]={d,j};}
const X=k=>{const {d,j}=pos[k];const span=1<<(3-d);return 60+(j*span+(span-1)/2)*85;},Y=k=>40+pos[k].d*63;
const draw=()=>{const a=+ia.value,b=+ib.value;document.getElementById('c9-av').textContent=a;document.getElementById('c9-bv').textContent=b;
  const used=[];let l=a+n,r=b+n;while(l<=r){if(l%2===1)used.push(l++);if(r%2===0)used.push(r--);l>>=1;r>>=1;}
  let s='';
  for(let k=2;k<2*n;k++){const p=k>>1;s+=`<line class="ge g" x1="${X(p)}" y1="${Y(p)+19}" x2="${X(k)}" y2="${Y(k)-19}" data-appearance="muted-edge"/>`;}
  for(let k=1;k<2*n;k++){const c=used.includes(k)?'h':path.includes(k)?'b':'';
    s+=`<circle class="gn ${c}" cx="${X(k)}" cy="${Y(k)}" r="19"/><text class="nl" x="${X(k)}" y="${Y(k)+4.5}" text-anchor="middle">${T[k]}</text>`;
    s+=`<text class="ix" x="${X(k)+24}" y="${Y(k)-14}" text-anchor="start">${k}</text>`;
    if(k>=n)s+=`<text class="el m" x="${X(k)}" y="${Y(k)+36}" text-anchor="middle">i=${k-n}</text>`;}
  s+=`<text class="el m" x="40" y="292">stored as an array: tree[1] … tree[15]</text>`;
  s+=cellRow(40,314,T.slice(1),{w:40,h:34,i0:1,cls:(v,i)=>used.includes(i+1)?'h':path.includes(i+1)?'b':''});
  const sv=document.getElementById('c9-seg');sv.setAttribute('viewBox','0 0 720 360');sv.innerHTML=s;
  const vals=used.map(k=>T[k]),res=vals.reduce(f);
  document.getElementById('c9-slog').innerHTML=(vals.length===1?`${mode}(${a}, ${b}) = <b>${res}</b>`:mode==='sum'?`sum(${a}, ${b}) = ${vals.join(' + ')} = <b>${res}</b>`:`min(${a}, ${b}) = min(${vals.join(', ')}) = <b>${res}</b>`)+`, using ${used.length} node${used.length>1?'s':''} instead of ${b-a+1} array values.`+(path.length?' Blue: the nodes changed by the last update.':'');};
const fix=w=>{if(+ia.value>+ib.value){if(w==='a')ib.value=ia.value;else ia.value=ib.value;}path=[];draw();};
ia.addEventListener('input',()=>fix('a'));ib.addEventListener('input',()=>fix('b'));
const upd=d=>{const a=+ia.value;A[a]+=d;let k=a+n;T[k]=A[a];path=[k];for(k>>=1;k>=1;k>>=1){T[k]=f(T[2*k],T[2*k+1]);path.push(k);}draw();};
document.getElementById('c9-up').addEventListener('click',()=>upd(1));document.getElementById('c9-dn').addEventListener('click',()=>upd(-1));
document.querySelectorAll('[data-c9m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c9m;document.querySelectorAll('[data-c9m]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));path=[];build();draw();}));
build();draw();
}

/* Figure 2: prefix sums 1D and 2D */
{
const A=[1,3,4,8,6,1,4,2],P=[];A.reduce((s,v,i)=>(P[i]=s+v),0);
const x0=150,w=46;let s='';
s+=`<text class="el" x="${x0-14}" y="${52}" text-anchor="end">array</text>`+cellRow(x0,30,A,{w,cls:(v,i)=>i>=3&&i<=6?'b':''});
s+=`<text class="el" x="${x0-14}" y="${112}" text-anchor="end">prefix sums</text>`+cellRow(x0,90,P,{w,idx:false,cls:(v,i)=>i===6||i===2?'h':''});
s+=`<text class="nl" x="${x0+8*w+20}" y="${112}" data-appearance="fill-red">27 − 8 = 19</text>`;
const g0x=150,g0y=162,c=28,Q=[2,4,2,4];
for(let r=0;r<6;r++)for(let q=0;q<6;q++){const inQ=r>=Q[0]&&r<=Q[1]&&q>=Q[2]&&q<=Q[3];s+=`<rect class="nd ce ${inQ?'b':''}" x="${g0x+q*c}" y="${g0y+r*c}" width="${c}" height="${c}"/>`;}
const lab=[['A',4,4,'r'],['B',1,4,''],['C',4,1,''],['D',1,1,'']];
lab.forEach(([L,r,q,k])=>s+=`<text class="cv" x="${g0x+q*c+c/2}" y="${g0y+r*c+c/2+5}" text-anchor="middle" ${k?'data-appearance="fill-red"':''}>${L}</text>`);
s+=`<rect x="${g0x}" y="${g0y}" width="${5*c}" height="${5*c}" fill="none" stroke="var(--red)" stroke-width="1.6" stroke-dasharray="5 4"/>`;
s+=svgTxt(g0x+6*c+28,g0y+30,'S(X) = sum of the rectangle from\nthe top-left corner down to cell X','el','start');
s+=svgTxt(g0x+6*c+28,g0y+90,'shaded = S(A) − S(B) − S(C) + S(D)','el r','start');
s+=svgTxt(g0x+6*c+28,g0y+124,'D was subtracted twice (in B and C),\nso it is added back once','el m','start');
const sv=document.getElementById('c9-pre');sv.setAttribute('viewBox','0 0 680 344');sv.innerHTML=s;
}

/* Figure 3: sparse table */
{
const A=[1,3,4,8,6,1,4,2],rows=[A];for(let L=2;L<=8;L*=2){const p=rows[rows.length-1],h=L/2;rows.push(p.slice(0,A.length-L+1).map((v,i)=>Math.min(v,p[i+h])));}
const x0=150,w=50;let s='';
rows.forEach((r,j)=>{const y=30+j*46;s+=`<text class="el" x="${x0-12}" y="${y+22}" text-anchor="end">length ${1<<j}</text>`;
  s+=cellRow(x0,y,r,{w,h:34,idx:j===0,cls:(v,i)=>j===2&&i===1?'b':j===2&&i===3?'h':''});});
const br=(a,b,y,col,t)=>{s+=`<path d="M${x0+a*w+4},${y-8}v8H${x0+(b+1)*w-4}v-8" fill="none" stroke="var(${col})" stroke-width="2"/><text class="el ${col==='--red'?'r':'b'}" x="${x0+8*w+16}" y="${y+4}">${t}</text>`;};
br(1,4,224,'--blue','[1, 4]: minimum 3');br(3,6,248,'--red','[3, 6]: minimum 1');
s+=`<text class="nl" x="${x0}" y="282">min(1, 6) = min(3, 1) = 1   ·   two lookups, whatever the length</text>`;
const sv=document.getElementById('c9-sp');sv.setAttribute('viewBox','0 0 720 296');sv.innerHTML=s;
}

/* Figure 4: Fenwick tree */
{
const A=[0,1,3,4,8,6,1,4,2],n=8,T=Array(n+1).fill(0);for(let k=1;k<=n;k++){const p=k&-k;for(let i=k-p+1;i<=k;i++)T[k]+=A[i];}
let mode='q';const ks=document.getElementById('c9-k');
const bin=k=>k.toString(2).padStart(4,'0');
const draw=()=>{const k=+ks.value;document.getElementById('c9-kv').textContent=k;
  const vis=[];if(mode==='q'){for(let t=k;t>0;t-=t&-t)vis.push(t);}else{for(let t=k;t<=n;t+=t&-t)vis.push(t);}
  const x0=120,w=62;let s='';
  s+=`<text class="el" x="${x0-12}" y="${52}" text-anchor="end">array</text>`;
  s+=cellRow(x0,30,A.slice(1),{w,h:36,i0:1,cls:(v,i)=>mode==='q'?(i+1<=k?'b':''):(i+1===k?'h':'')});
  for(let L=0;L<4;L++)s+=`<text class="el m" x="${x0-12}" y="${100+L*46+19}" text-anchor="end">length ${1<<L}</text>`;
  for(let t=1;t<=n;t++){const p=t&-t,L=Math.log2(p),y=100+L*46,on=vis.includes(t);
    s+=`<rect class="nd ce ${on?(mode==='q'?'h':'b'):'g'}" x="${x0+(t-p)*w+3}" y="${y}" width="${p*w-6}" height="30" rx="5"/><text class="el" x="${x0+(t-p/2)*w}" y="${y+19}" text-anchor="middle" ${on?'data-appearance="bold"':''}>${t}: ${T[t]}</text>`;}
  const sv=document.getElementById('c9-fen');sv.setAttribute('viewBox','0 0 680 288');sv.innerHTML=s;
  document.getElementById('c9-flog').innerHTML=mode==='q'
   ?`sum(1, ${k}) = ${vis.map(t=>'tree['+t+']').join(' + ')} = ${vis.length>1?vis.map(t=>T[t]).join(' + ')+' = ':''}<b>${vis.reduce((a,t)=>a+T[t],0)}</b>. Indices visited: ${vis.map(t=>t+' ('+bin(t)+')').join(' → ')} → 0. Each step clears the lowest 1 bit.`
   :`Changing position ${k} must update ${vis.map(t=>'tree['+t+']').join(', ')}: indices ${vis.map(t=>t+' ('+bin(t)+')').join(' → ')}. Each step adds the lowest 1 bit, so at most log₂ n + 1 entries change.`;};
ks.addEventListener('input',draw);
document.querySelectorAll('[data-c9f]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c9f;document.querySelectorAll('[data-c9f]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));if(mode==='u'&&+ks.value===7)ks.value=3;draw();}));
draw();
}

/* Figure 5: difference array */
{
const A=[3,3,1,1,1,5,2,2],D=A.map((v,i)=>v-(i?A[i-1]:0)),D2=D.slice();D2[1]+=5;D2[5]-=5;const A2=[];D2.reduce((s,v,i)=>(A2[i]=s+v),0);
const x0=220,w=50,f=v=>v<0?'−'+(-v):v;let s='';
const row=(y,lab,arr,cls,idx)=>{s+=`<text class="el" x="${x0-12}" y="${y+22}" text-anchor="end">${lab}</text>`+cellRow(x0,y,arr.map(f),{w,h:34,idx,cls});};
row(30,'array',A,()=>'',true);row(80,'difference array d',D,()=>'',false);
row(140,'d after adding 5 to [1, 4]',D2,(v,i)=>i===1||i===5?'h':'',false);row(190,'prefix sums of d = new array',A2,(v,i)=>i>=1&&i<=4?'b':'',false);
const sv=document.getElementById('c9-diff');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=s;
}
