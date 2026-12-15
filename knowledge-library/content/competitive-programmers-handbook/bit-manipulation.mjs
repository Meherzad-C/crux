import { cellRow } from '../figures.js';

/* Figure 1: bit playground */
{
let x=22,y=26,op='and';const B=8,M=255;
const OPS={and:['x & y',(a,b)=>a&b,2],or:['x | y',(a,b)=>a|b,2],xor:['x ^ y',(a,b)=>a^b,2],not:['~x',a=>~a&M,1],shl:['x << 2',a=>(a<<2)&M,1],shr:['x >> 2',a=>a>>2,1],low:['x & −x',a=>a&-a,1],clr:['x & (x−1)',a=>a&(a-1),1]};
const sv=document.getElementById('c10-bits');
const signed=v=>v>127?v-256:v;
const draw=()=>{const [name,f,ar]=OPS[op],r=f(x,y)&M,x0=200,w=46;let s='';
  const row=(v,yy,lab,cls,key)=>{s+=`<text class="nl" x="${x0-14}" y="${yy+23}" text-anchor="end">${lab}</text>`;
    for(let i=0;i<B;i++){const bit=B-1-i,on=v>>bit&1;s+=`<rect class="nd ce ${on?cls:''}" x="${x0+i*w}" y="${yy}" width="${w}" height="36" ${key?`data-k="${key}" data-b="${bit}" data-appearance="pointer"`:''}/><text class="cv mono" x="${x0+i*w+w/2}" y="${yy+23}" text-anchor="middle" data-appearance="ignore-pointer">${on}</text>`;}
    s+=`<text class="el" x="${x0+B*w+16}" y="${yy+23}">= ${v}${op==='not'&&lab!=='x'&&lab!=='y'?` (signed ${signed(v)})`:''}</text>`;};
  for(let i=0;i<B;i++)s+=`<text class="ix" x="${x0+i*w+w/2}" y="18" text-anchor="middle">bit ${B-1-i}</text>`;
  row(x,26,'x','b','x');
  if(ar===2)row(y,70,'y','b','y');
  const ry=ar===2?130:86;
  s+=`<line class="ax" x1="${x0}" y1="${ry-10}" x2="${x0+B*w}" y2="${ry-10}"/>`;
  row(r,ry,name,'h');
  sv.setAttribute('viewBox',`0 0 720 ${ry+50}`);sv.innerHTML=s;
  const why={and:'1 only where both x and y have a 1.',or:'1 where at least one of them has a 1.',xor:'1 where exactly one of them has a 1, so the result marks the differences.',not:'every bit flipped. In 8-bit signed terms ~x = −x − 1.',shl:'every bit moves two places left (×4); bits pushed off the top are lost.',shr:'every bit moves two places right (÷4, rounded down).',low:'only the lowest 1 bit of x survives, because −x is ~x + 1.',clr:'the lowest 1 bit of x is cleared. If the result is 0, x was a power of two.'}[op];
  document.getElementById('c10-blog').innerHTML=`<b>${name} = ${r}</b>: ${why}`;};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-k]');if(!t)return;const b=+t.dataset.b;if(t.dataset.k==='x')x^=1<<b;else y^=1<<b;draw();});
document.querySelectorAll('[data-c10o]').forEach(b=>b.addEventListener('click',()=>{op=b.dataset.c10o;document.querySelectorAll('[data-c10o]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 2: sets as bits */
{
const mk=a=>a.reduce((m,e)=>m|1<<e,0),X=mk([1,3,4,8]),Y=mk([3,6,8,9]),N=10;
const rows=[['x = {1,3,4,8}',X,'b'],['y = {3,6,8,9}',Y,'b'],['x & y  (∩)',X&Y,'h'],['x | y  (∪)',X|Y,'h'],['x & ~y  (\\)',X&~Y,'h']];
const x0=190,w=40;let s='';
for(let i=0;i<N;i++)s+=`<text class="ix" x="${x0+i*w+w/2}" y="18" text-anchor="middle">${N-1-i}</text>`;
rows.forEach(([l,v,c],r)=>{const yy=26+r*44+(r>=2?10:0);
  s+=`<text class="nl" x="${x0-14}" y="${yy+21}" text-anchor="end">${l}</text>`;
  for(let i=0;i<N;i++){const on=v>>(N-1-i)&1;s+=`<rect class="nd ce ${on?c:''}" x="${x0+i*w}" y="${yy}" width="${w}" height="32"/><text class="cv mono" x="${x0+i*w+w/2}" y="${yy+21}" text-anchor="middle">${on}</text>`;}
  const els=[...Array(N).keys()].filter(e=>v>>e&1);
  s+=`<text class="el" x="${x0+N*w+14}" y="${yy+21}">${v} = {${els.join(',')}}</text>`;
  if(r===1)s+=`<line class="ax" x1="${x0}" y1="${yy+43}" x2="${x0+N*w}" y2="${yy+43}"/>`;});
const sv=document.getElementById('c10-set');sv.setAttribute('viewBox','0 0 720 262');sv.innerHTML=s;
}

/* Figure 3: speed-ups */
{
const R=[['Hamming: compare characters',13.5,'--muted'],['Hamming: popcount(a ^ b)',0.5,'--red'],['Subgrids: plain loops',29.6,'--muted'],['Subgrids: 32-bit words',3.1,'--blue'],['Subgrids: 64-bit words',1.7,'--red']];
const X0=230,X1=640,sc=v=>X0+(X1-X0)*v/30;let s='';
[0,10,20,30].forEach(v=>s+=`<line class="gr" x1="${sc(v)}" y1="14" x2="${sc(v)}" y2="206"/><text class="ix" x="${sc(v)}" y="222" text-anchor="middle">${v} s</text>`);
R.forEach(([l,v,c],i)=>{const y=20+i*36+(i>=2?10:0);
  s+=`<text class="nl" x="${X0-12}" y="${y+15}" text-anchor="end">${l}</text><rect x="${X0}" y="${y}" width="${Math.max(2,sc(v)-X0)}" height="22" rx="3" fill="var(${c})" opacity=".85"/><text class="el" x="${sc(v)+8}" y="${y+15}">${v} s</text>`;});
const sv=document.getElementById('c10-speed');sv.setAttribute('viewBox','0 0 720 232');sv.innerHTML=s;
}

/* Figure 4: optimal selection */
{
const P=[[6,9,5,2,8,9,1,6],[8,2,6,2,7,5,7,2],[5,3,9,7,3,5,1,4]],k=3,n=8,INF=1e9;
const T=[...Array(1<<k)].map(()=>Array(n).fill(INF)),C=[...Array(1<<k)].map(()=>Array(n).fill(-1));
for(let d=0;d<n;d++)T[0][d]=0;for(let x=0;x<k;x++)T[1<<x][0]=P[x][0],C[1<<x][0]=x;
for(let d=1;d<n;d++)for(let s=1;s<1<<k;s++){T[s][d]=T[s][d-1];C[s][d]=-1;for(let x=0;x<k;x++)if(s>>x&1&&T[s^1<<x][d-1]+P[x][d]<T[s][d]){T[s][d]=T[s^1<<x][d-1]+P[x][d];C[s][d]=x;}}
const pick=new Set();let s=(1<<k)-1,d=n-1;while(s&&d>=0){const x=C[s][d];if(x>=0){pick.add(x+','+d);s^=1<<x;}d--;}
const x0=170,w=50;let o='';
P.forEach((r,x)=>{o+=`<text class="el" x="${x0-14}" y="${26+x*44+22}" text-anchor="end">product ${x}</text>`;o+=cellRow(x0,26+x*44,r,{w,h:34,idx:x===0,cls:(v,dd)=>pick.has(x+','+dd)?'h':''});});
o+=`<text class="el m" x="${x0-14}" y="20" text-anchor="end">day</text>`;
o+=`<text class="nl" x="${x0}" y="${26+3*44+22}">minimum total = ${T[(1<<k)-1][n-1]}  (${[...pick].map(p=>{const [x,dd]=p.split(',');return P[x][dd];}).join(' + ')})</text>`;
const sv=document.getElementById('c10-sel');sv.setAttribute('viewBox','0 0 680 196');sv.innerHTML=o;
}

/* Figure 5: elevator rides */
{
const W=[2,3,3,5,6],n=W.length,cs=document.getElementById('c10-cap');
const draw=()=>{const X=+cs.value;document.getElementById('c10-capv').textContent=X;
  const best=Array(1<<n),par=Array(1<<n).fill(-1);best[0]=[1,0];
  for(let s=1;s<1<<n;s++){best[s]=[n+1,0];for(let p=0;p<n;p++)if(s>>p&1){let [r,l]=best[s^1<<p];if(l+W[p]<=X)l+=W[p];else{r++;l=W[p];}
    if(r<best[s][0]||(r===best[s][0]&&l<best[s][1])){best[s]=[r,l];par[s]=p;}}}
  const order=[];let s=(1<<n)-1;while(s){const p=par[s];order.unshift(p);s^=1<<p;}
  const rides=[[]];let cur=0;order.forEach(p=>{if(cur+W[p]<=X){rides[rides.length-1].push(p);cur+=W[p];}else{rides.push([p]);cur=W[p];}});
  const x0=110,sc=26;let o=`<line x1="${x0+X*sc}" y1="10" x2="${x0+X*sc}" y2="${24+rides.length*48}" stroke="var(--red)" stroke-width="1.6" stroke-dasharray="5 4"/><text class="el r" x="${x0+X*sc}" y="${36+rides.length*48}" text-anchor="middle">limit ${X}</text>`;
  rides.forEach((rd,i)=>{let xx=x0;const y=20+i*48;o+=`<text class="nl" x="${x0-12}" y="${y+21}" text-anchor="end">ride ${i+1}</text>`;
    rd.forEach(p=>{o+=`<rect class="nd ce b" x="${xx}" y="${y}" width="${W[p]*sc}" height="32"/><text class="el" x="${xx+W[p]*sc/2}" y="${y+20}" text-anchor="middle">p${p}: ${W[p]}</text>`;xx+=W[p]*sc;});
    o+=`<text class="el m" x="${Math.max(xx,x0+X*sc)+12}" y="${y+21}">total ${rd.reduce((a,p)=>a+W[p],0)}</text>`;});
  const sv=document.getElementById('c10-elev');sv.setAttribute('viewBox',`0 0 720 ${48+rides.length*48}`);sv.innerHTML=o;
  document.getElementById('c10-elog').innerHTML=`With a limit of ${X}, the DP finds <b>${best[(1<<n)-1][0]} ride${best[(1<<n)-1][0]>1?'s':''}</b>, boarding in the order ${order.join(', ')}. It examined 32 subsets × 5 choices of last person, not 5! = 120 orders (the gap grows enormously with n).`;};
cs.addEventListener('input',draw);draw();
}

/* Figure 6: sum over subsets */
{
const V=[3,1,4,5,5,1,3,3],n=3,rows=[V.slice()];let f=V.slice();
for(let k=0;k<n;k++){f=f.slice();for(let s=0;s<1<<n;s++)if(s>>k&1)f[s]+=f[s^1<<k];rows.push(f);}
const lab=s=>'{'+[0,1,2].filter(e=>s>>e&1).join(',')+'}',x0=200,w=58;let o='';
for(let s=0;s<8;s++){o+=`<text class="ix" x="${x0+s*w+w/2}" y="16" text-anchor="middle">${s.toString(2).padStart(3,'0')}</text><text class="el" x="${x0+s*w+w/2}" y="32" text-anchor="middle">${lab(s)}</text>`;}
const names=['value[S]','after k = 0','after k = 1','after k = 2 = sum(S)'];
rows.forEach((r,i)=>{const y=42+i*44;o+=`<text class="el" x="${x0-12}" y="${y+21}" text-anchor="end">${names[i]}</text>`;
  o+=cellRow(x0,y,r,{w,h:32,idx:false,cls:(v,s)=>i&&r[s]!==rows[i-1][s]?'h':i===3&&s===5?'b':''});});
const sv=document.getElementById('c10-sos');sv.setAttribute('viewBox','0 0 680 222');sv.innerHTML=o;
}
