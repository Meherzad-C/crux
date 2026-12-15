import { arrowDefs, cellRow } from '../figures.js';

const gcd=(a,b)=>b?gcd(b,a%b):a;
const frac=(a,b)=>{if(!a)return '0';const g=gcd(a,b);return b/g===1?String(a/g):`${a/g}/${b/g}`;};

/* Figure 1: distributions */
{
let d='dice';const sn=document.getElementById('c24-n'),sp=document.getElementById('c24-p'),ln=document.getElementById('c24-nl'),lp=document.getElementById('c24-pl');
const C=(n,k)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;};
const draw=()=>{const n=+sn.value,p=+sp.value/100;document.getElementById('c24-nv').textContent=n;document.getElementById('c24-pv').textContent=p.toFixed(2);
  ln.style.display=d==='bin'?'':'none';lp.style.display=d==='dice'?'none':'';
  let xs=[],ps=[],E,lab;
  if(d==='dice'){for(let x=2;x<=12;x++){xs.push(x);ps.push((6-Math.abs(7-x))/36);}E=7;lab=x=>`${6-Math.abs(7-x)}/36`;}
  else if(d==='bin'){for(let x=0;x<=n;x++){xs.push(x);ps.push(C(n,x)*p**x*(1-p)**(n-x));}E=n*p;}
  else{let cum=0;for(let x=1;x<=40&&cum<0.995;x++){const v=(1-p)**(x-1)*p;xs.push(x);ps.push(v);cum+=v;}E=1/p;}
  const X0=50,X1=650,B=226,T=48,bw=(X1-X0)/xs.length,mx=Math.max(...ps);let s='';
  s+=`<line class="ax" x1="${X0}" y1="${B}" x2="${X1}" y2="${B}"/>`;
  xs.forEach((x,i)=>{const h=(B-T)*ps[i]/mx,bx=X0+i*bw;
    s+=`<rect x="${bx+bw*0.12}" y="${B-h}" width="${bw*0.76}" height="${h}" rx="2" fill="var(--blue)" opacity=".8"/>`;
    if(xs.length<=21||i%2===0)s+=`<text class="ix" x="${bx+bw/2}" y="${B+15}" text-anchor="middle">${x}</text>`;
    if(xs.length<=13)s+=`<text class="ix" x="${bx+bw/2}" y="${B-h-5}" text-anchor="middle">${lab?lab(x):ps[i].toFixed(3).replace(/^0/,'')}</text>`;});
  const ex=X0+(E-xs[0]+0.5)*bw;
  if(ex<=X1)s+=`<line x1="${ex}" y1="22" x2="${ex}" y2="${B}" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 4"/><text class="el r" x="${ex>X1-80?ex-6:ex+6}" y="16" text-anchor="${ex>X1-80?'end':'start'}">E[X] = ${+E.toFixed(2)}</text>`;
  const sv=document.getElementById('c24-dist');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=s;
  document.getElementById('c24-dlog').innerHTML=d==='dice'?'Sum of two dice: 36 equally likely outcomes. P(sum = 7) = 6/36 is the most likely; <b>E = 7</b> by linearity (7/2 + 7/2).':
    d==='bin'?`Binomial with n = ${n}, p = ${p.toFixed(2)}: <b>E = np = ${+(n*p).toFixed(2)}</b>.`+(n>=3?` P(exactly 3 successes) = C(${n}, 3)·p³(1−p)<sup>${n-3}</sup> ≈ ${(C(n,3)*p**3*(1-p)**(n-3)).toFixed(3)}.`:''):
    `Geometric with p = ${p.toFixed(2)}: the first success comes on attempt x with probability (1−p)<sup>x−1</sup>p; on average you need <b>1/p = ${+(1/p).toFixed(2)}</b> attempts.`;};
[sn,sp].forEach(el=>el.addEventListener('input',draw));
document.querySelectorAll('[data-c24d]').forEach(b=>b.addEventListener('click',()=>{d=b.dataset.c24d;document.querySelectorAll('[data-c24d]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 2: Markov chain on floors */
{
const sk=document.getElementById('c24-k'),sf=document.getElementById('c24-fl');
const draw=()=>{const k=+sk.value,n=+sf.value;document.getElementById('c24-kv').textContent=k;document.getElementById('c24-flv').textContent=n;
  let p=Array(n).fill(0);p[0]=1;let den=1;
  for(let t=0;t<k;t++){const q=Array(n).fill(0);for(let i=0;i<n;i++){if(!p[i])continue;if(i===0)q[1]+=2*p[i];else if(i===n-1)q[n-2]+=2*p[i];else{q[i-1]+=p[i];q[i+1]+=p[i];}}p=q;den*=2;}
  const gap=Math.min(110,560/(n-1)),x0=(680-gap*(n-1))/2,X=i=>x0+i*gap,Y=56,R=20;let s=arrowDefs('c24-mk'),t='';
  for(let i=0;i+1<n;i++){const a=X(i)+R*0.7,b=X(i+1)-R*0.7;
    s+=`<path d="M${a},${Y-R*0.7} Q${(a+b)/2},${Y-46} ${b},${Y-R*0.7}" fill="none" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#c24-mk-a)"/>`;
    s+=`<path d="M${b},${Y+R*0.7} Q${(a+b)/2},${Y+46} ${a},${Y+R*0.7}" fill="none" stroke="var(--ink)" stroke-width="1.3" marker-end="url(#c24-mk-a)"/>`;
    t+=`<text class="ix" x="${(a+b)/2}" y="${Y-30}" text-anchor="middle">${i===0?'1':'1/2'}</text><text class="ix" x="${(a+b)/2}" y="${Y+40}" text-anchor="middle">${i+1===n-1?'1':'1/2'}</text>`;}
  const B=250,H=120;
  for(let i=0;i<n;i++){s+=`<circle class="gn ${p[i]?'b':''}" cx="${X(i)}" cy="${Y}" r="${R}"/>`;t+=`<text class="nl" x="${X(i)}" y="${Y+4.5}" text-anchor="middle">${i+1}</text>`;
    const h=H*p[i]/den;s+=`<rect x="${X(i)-16}" y="${B-h}" width="32" height="${h}" rx="3" fill="var(--red)" opacity=".8"/>`;
    t+=`<text class="el" x="${X(i)}" y="${B-h-6}" text-anchor="middle">${frac(p[i],den)}</text><text class="ix" x="${X(i)}" y="${B+15}" text-anchor="middle">floor ${i+1}</text>`;}
  s+=`<line class="ax" x1="${x0-30}" y1="${B}" x2="${X(n-1)+30}" y2="${B}"/>`;
  const sv=document.getElementById('c24-mk');sv.setAttribute('viewBox','0 0 680 274');sv.innerHTML=s+t;
  document.getElementById('c24-mlog').innerHTML=`After ${k} step${k===1?'':'s'}: [${p.map(v=>frac(v,den)).join(', ')}].`;};
[sk,sf].forEach(el=>el.addEventListener('input',draw));draw();
}

/* Figure 3: quickselect */
{
const A0=[7,2,9,4,12,1,8,5,11,3,10,6];let F=[],k=0;const qk=document.getElementById('c24-qk');
const build=()=>{const K=+qk.value;document.getElementById('c24-qkv').textContent=K;let a=A0.slice(),lo=0,hi=a.length-1;F=[{a:a.slice(),lo,hi,piv:null,msg:`Find the element at sorted position ${K} (0-based) of the 12 numbers.`}];
  while(true){const pi=lo+Math.floor(Math.random()*(hi-lo+1)),x=a[pi];const seg=a.slice(lo,hi+1),L=seg.filter(v=>v<x),Rr=seg.filter(v=>v>x);
    a=a.slice(0,lo).concat(L,[x],Rr,a.slice(hi+1));const p=lo+L.length;
    let msg=`Random pivot <b>${x}</b>: ${L.length} smaller element${L.length===1?'':'s'} go left, ${Rr.length} larger go right; the pivot lands at position ${p}. `;
    if(p===K){F.push({a:a.slice(),lo,hi,piv:p,done:true,msg:msg+`That's position ${K}: the answer is <b>${x}</b>.`});break;}
    const nlo=K<p?lo:p+1,nhi=K<p?p-1:hi;F.push({a:a.slice(),lo,hi,piv:p,msg:msg+`Position ${K} is to the ${K<p?'left':'right'}, so keep only ${nlo}…${nhi}.`});lo=nlo;hi=nhi;
    if(lo===hi){F.push({a:a.slice(),lo,hi,piv:lo,done:true,msg:`Only position ${lo} is left: the answer is <b>${a[lo]}</b>.`});break;}}
  k=0;};
const draw=()=>{const f=F[k],K=+qk.value,x0=52,w=48;let s='';
  s+=cellRow(x0,30,f.a,{w,h:38,cls:(v,i)=>i===f.piv?'h':(i<f.lo||i>f.hi)?'g':''});
  s+=`<path d="M${x0+K*w+w/2},80 v8" stroke="var(--blue)" stroke-width="2"/><text class="el b" x="${x0+K*w+w/2}" y="104" text-anchor="middle">k</text>`;
  s+=`<text class="el m" x="${x0}" y="132">round ${k} of ${F.length-1}  ·  active range ${f.lo}…${f.hi}</text>`;
  const sv=document.getElementById('c24-qs');sv.setAttribute('viewBox','0 0 680 144');sv.innerHTML=s;
  document.getElementById('c24-qlog').innerHTML=f.msg;document.getElementById('c24-qstep').disabled=k>=F.length-1;};
document.getElementById('c24-qstep').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c24-qnew').addEventListener('click',()=>{build();draw();});
qk.addEventListener('input',()=>{build();draw();});
build();draw();
}
