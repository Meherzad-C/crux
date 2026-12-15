import { drawDiagram } from '../figures.js';

const SUP=s=>String(s).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);

/* Figure 1: sieve of Eratosthenes */
{
const sl=document.getElementById('c21-n');let n,F,k;
const build=()=>{n=+sl.value;document.getElementById('c21-nv').textContent=n;const sv=Array(n+1).fill(0),primes=[];F=[{sv:sv.slice(),primes:[],cur:null}];
  for(let x=2;x<=n;x++){if(sv[x])continue;primes.push(x);const hit=[];for(let u=2*x;u<=n;u+=x){sv[u]=x;hit.push(u);}F.push({sv:sv.slice(),primes:primes.slice(),cur:x,hit});}k=0;};
const draw=()=>{const f=F[k],cols=n<=40?10:20,w=cols===10?62:33,h=cols===10?46:40,x0=(680-cols*w)/2;let s='';
  for(let v=2;v<=n;v++){const r=Math.floor(v/cols),c=v%cols,x=x0+c*w,y=8+r*h;
    const isP=f.primes.includes(v),hit=f.hit&&f.hit.includes(v),mk=f.sv[v]>0;
    s+=`<rect class="nd ce ${v===f.cur?'h':hit?'h':isP?'b':mk?'g':''}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    s+=`<text class="ix" x="${x+w/2}" y="${y+14}" text-anchor="middle">${v}</text>`;
    if(isP||mk)s+=`<text class="cv" x="${x+w/2}" y="${y+h-8}" text-anchor="middle" data-appearance="size-${cols===10?15:12}">${f.sv[v]}</text>`;}
  const rows=Math.floor(n/cols)+1,sv=document.getElementById('c21-sieve');sv.setAttribute('viewBox',`0 0 680 ${16+rows*h}`);sv.innerHTML=s;
  const done=k===F.length-1;
  document.getElementById('c21-slog').innerHTML=k===0?`Every number from 2 to ${n} starts unmarked (no value shown yet). Press "Next prime".`:
    `${f.cur} is unmarked, so it is <b>prime</b>. `+(f.hit.length?`It writes ${f.cur} into its ${f.hit.length} multiple${f.hit.length>1?'s':''} ${f.hit.slice(0,6).join(', ')}${f.hit.length>6?', …':''} (red).`:`It has no multiples up to ${n}.`)+(done?` Done: <b>${f.primes.length} primes</b> up to ${n}.`:'');
  document.getElementById('c21-step').disabled=done;document.getElementById('c21-all').disabled=done;document.getElementById('c21-back').disabled=k<=0;};
sl.addEventListener('input',()=>{build();draw();});
document.getElementById('c21-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c21-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c21-all').addEventListener('click',()=>{k=F.length-1;draw();});
build();k=F.length-1;draw();
}

/* Figure 2: factorisation calculator */
{
const inp=document.getElementById('c21-f');
const draw=()=>{let n=Math.max(2,Math.min(1000000,Math.trunc(+inp.value||2)));const N=n,fac=[];let tried=0;
  for(let x=2;x*x<=n;x++){tried++;let a=0;while(n%x===0){n/=x;a++;}if(a)fac.push([x,a]);}if(n>1)fac.push([n,1]);
  const tau=fac.reduce((t,[p,a])=>t*(a+1),1),sig=fac.reduce((t,[p,a])=>t*(p**(a+1)-1)/(p-1),1),phi=fac.reduce((t,[p,a])=>t*p**(a-1)*(p-1),1);
  const divs=[];for(let d=1;d*d<=N;d++)if(N%d===0){divs.push(d);if(d*d!==N)divs.push(N/d);}divs.sort((a,b)=>a-b);
  let s=`<text class="nl" x="20" y="36" data-appearance="size-22">${N} = ${fac.map(([p,a])=>p+(a>1?SUP(a):'')).join(' · ')}</text>`;
  const st=[['factors τ',tau],['sum σ',sig],['totient φ',phi],['product',tau%2?`√${N}${SUP(tau)}`:`${N}${SUP(tau/2)}`]];
  st.forEach(([l,v],i)=>{const x=20+i*165;s+=`<text class="el m" x="${x}" y="72">${l}</text><text class="cv" x="${x}" y="94" data-appearance="size-17">${v}</text>`;});
  const show=divs.slice(0,36),per=12,w=52;
  show.forEach((d,i)=>{const r=Math.floor(i/per),c=i%per,x=20+c*w,y=116+r*38;s+=`<rect class="nd ce ${d===N?'h':''}" x="${x}" y="${y}" width="${w}" height="30"/><text class="el" x="${x+w/2}" y="${y+20}" text-anchor="middle">${d}</text>`;});
  const rows=Math.ceil(show.length/per);
  if(divs.length>36)s+=`<text class="el m" x="20" y="${126+rows*38}">… and ${divs.length-36} more divisors</text>`;
  const sv=document.getElementById('c21-fac');sv.setAttribute('viewBox',`0 0 680 ${136+rows*38+(divs.length>36?16:0)}`);sv.innerHTML=s;
  document.getElementById('c21-flog').innerHTML=(fac.length===1&&fac[0][1]===1?`<b>${N} is prime</b>: no divisor up to √${N} ≈ ${Math.floor(Math.sqrt(N))}. `:`Trial division needed only ${tried} candidate${tried===1?'':'s'}: it stops as soon as x² exceeds what is left of n. `)+
    `τ = ${fac.map(([p,a])=>'('+a+'+1)').join('·')} = ${tau}, σ = ${sig}, φ = ${phi}.`+(sig-N===N?` <b>${N} is perfect</b>: its other divisors add up to ${N}.`:'');};
inp.addEventListener('input',draw);
document.querySelectorAll('[data-c21x]').forEach(b=>b.addEventListener('click',()=>{inp.value=b.dataset.c21x;draw();}));
draw();
}

/* Figure 3: Euclid and Diophantine */
{
const ia=document.getElementById('c21-a'),ib=document.getElementById('c21-b'),ic=document.getElementById('c21-c');
const ext=(a,b)=>{if(!b)return [a,1,0];const [g,x,y]=ext(b,a%b);return [g,y,x-Math.floor(a/b)*y];};
const p=v=>v<0?`(${'−'+(-v)})`:v;
const draw=()=>{const a=Math.max(1,Math.trunc(Math.abs(+ia.value||1))),b=Math.max(1,Math.trunc(Math.abs(+ib.value||1))),c=Math.trunc(+ic.value||0);
  const rows=[];let x=a,y=b;while(y){rows.push([x,Math.floor(x/y),y,x%y]);[x,y]=[y,x%y];}const g=x;const [,X,Y]=ext(a,b);
  let s=`<text class="el m" x="20" y="22">Euclid's steps: a = q · b + r</text>`;
  rows.slice(0,9).forEach(([A,q,B,r],i)=>{s+=`<text class="el mono" x="20" y="${48+i*24}">gcd(${A}, ${B})</text><text class="el mono" x="190" y="${48+i*24}">${A} = ${q} · ${B} + ${r}</text>`;});
  if(rows.length>9)s+=`<text class="el m" x="20" y="${48+9*24}">… ${rows.length-9} more steps</text>`;
  const yb=48+Math.min(rows.length,10)*24+14;
  s+=`<text class="nl" x="20" y="${yb}">gcd(${a}, ${b}) = ${g} = ${a}·${p(X)} + ${b}·${p(Y)}</text>`;
  const ok=c%g===0;
  s+=`<text class="nl" x="20" y="${yb+28}" data-appearance="${ok?'fill-red':'fill-muted'}">${ok?`× ${c/g}:  ${a}·${p(X*c/g)} + ${b}·${p(Y*c/g)} = ${c}`:`${c} is not a multiple of ${g}: no integer solution`}</text>`;
  const sv=document.getElementById('c21-eu');sv.setAttribute('viewBox',`0 0 680 ${yb+44}`);sv.innerHTML=s;
  document.getElementById('c21-elog').innerHTML=ok?`${a}x + ${b}y = ${c} has the solution <b>x = ${String(X*c/g).replace('-','−')}, y = ${String(Y*c/g).replace('-','−')}</b>, and infinitely many more: x + ${b/g}k, y − ${a/g}k for any integer k.`:`gcd(${a}, ${b}) = ${g} does not divide ${c}, so <b>no integers</b> satisfy ${a}x + ${b}y = ${c}.`;};
[ia,ib,ic].forEach(el=>el.addEventListener('input',draw));draw();
}

/* Figure 4: exponentiation by squaring */
drawDiagram('c21-pow',{w:720,h:200,
 nodes:[{id:'a',x:80,y:70,h:44,label:'3¹ ≡ 3',hl:1},{id:'b',x:260,y:70,h:44,label:'3² ≡ 9'},{id:'c',x:440,y:70,h:44,label:'3⁴ ≡ 13',hl:1},{id:'d',x:620,y:70,h:44,label:'3⁸ ≡ 16',hl:1}],
 edges:[{from:'a',fs:'r',to:'b',ts:'l',label:'square'},{from:'b',fs:'r',to:'c',ts:'l',label:'square'},{from:'c',fs:'r',to:'d',ts:'l',label:'square'}],
 notes:[{x:80,y:122,text:'bit 0 of 13: 1',r:1},{x:260,y:122,text:'bit 1: 0'},{x:440,y:122,text:'bit 2: 1',r:1},{x:620,y:122,text:'bit 3: 1',r:1},
  {x:360,y:172,text:'13 = 1101₂ = 8 + 4 + 1, so 3¹³ ≡ 16 · 13 · 3 ≡ 12 (mod 17)',r:1}]});
