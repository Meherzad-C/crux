import { svgTxt, esc, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: coin DP table */
{
const C=[1,3,4],N=12;let mode='min',k=0;
const tab=()=>{const best=[0],first=[0],ways=[1];for(let x=1;x<=N;x++){let b=Infinity,f=0,w=0;for(const c of C)if(c<=x){if(best[x-c]+1<b){b=best[x-c]+1;f=c;}w+=ways[x-c];}best.push(b);first.push(f);ways.push(w);}return {best,first,ways};};
const T=tab();
const naive=x=>{if(x<=0)return 1;let s=1;for(const c of C)s+=naive(x-c);return s;};
const draw=()=>{const x0=40,w=48,y=34,h=40;let s=arrowDefs('c7-coin');
  const vals=[...Array(N+1).keys()].map(x=>x<=k?(mode==='min'?T.best[x]:T.ways[x]):'');
  const src=k>0?C.filter(c=>c<=k).map(c=>k-c):[];
  s+=cellRow(x0,y,vals,{w,h,cls:(v,i)=>i===k&&k>0?'h':src.includes(i)?'b':i>k?'g':''});
  s+=`<text class="el m" x="${x0-8}" y="${y-6}" text-anchor="end">x</text>`;
  if(k>0){const cx=x0+k*w+w/2;
    C.filter(c=>c<=k).forEach(c=>{const sx=x0+(k-c)*w+w/2,dep=8+c*10,win=mode==='min'&&T.first[k]===c;
      s+=`<path d="M${sx},${y+h+2} Q${(sx+cx)/2},${y+h+2+dep*2} ${cx-3},${y+h+6}" fill="none" stroke="var(${win?'--red':'--blue'})" stroke-width="${win?2.4:1.6}" marker-end="url(#c7-coin-${win?'r':'b'})"/>`;
      });
    s+=`<text class="el m" x="${x0}" y="${y+h+72}">arrows come from x − 1, x − 3 and x − 4 (one per coin)${mode==='min'?'; red is the best choice':''}</text>`;}
  const fy=y+h+92;
  if(mode==='min'&&k>0){s+=`<text class="el m" x="${x0}" y="${fy}">coins for ${k}: </text>`;let t=k,p=[];while(t>0){p.push(T.first[t]);t-=T.first[t];}s+=`<text class="nl" x="${x0+92}" y="${fy}">${p.join(' + ')}</text>`;}
  if(k>0)s+=`<text class="el m" x="660" y="${fy}" text-anchor="end">plain recursion: ${naive(k).toLocaleString('en-US')} calls  ·  table: ${k+1} cells</text>`;
  const sv=document.getElementById('c7-coin');sv.setAttribute('viewBox',`0 0 680 ${fy+14}`);sv.innerHTML=s;
  let m;
  if(k===0)m=mode==='min'?'Base case: solve(0) = 0, since the empty sum needs no coins. Press "Fill next".':'Base case: there is exactly one way to form 0 (use no coins).';
  else{const parts=C.filter(c=>c<=k).map(c=>`${mode==='min'?'solve':'ways'}(${k-c}) = ${mode==='min'?T.best[k-c]:T.ways[k-c]}`);
    m=mode==='min'?`solve(${k}) = min(${parts.join(', ')}) + 1 = <b>${T.best[k]}</b>. The best first coin is ${T.first[k]}.`
                  :`ways(${k}) = ${parts.join(' + ')} = <b>${T.ways[k]}</b>.`;}
  document.getElementById('c7-clog').innerHTML=m;
  document.getElementById('c7-step').disabled=k>=N;document.getElementById('c7-all').disabled=k>=N;document.getElementById('c7-back').disabled=k<=0;};
document.getElementById('c7-step').addEventListener('click',()=>{if(k<N)k++;draw();});
document.getElementById('c7-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c7-all').addEventListener('click',()=>{k=N;draw();});
document.querySelectorAll('[data-c7m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c7m;document.querySelectorAll('[data-c7m]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
k=10;draw();
}

/* Figure 2: LIS */
{
const A=[6,2,5,1,7,4,8,3],L=[],P=[];
A.forEach((v,k)=>{L[k]=1;P[k]=-1;for(let i=0;i<k;i++)if(A[i]<v&&L[i]+1>L[k]){L[k]=L[i]+1;P[k]=i;}});
let e=L.indexOf(Math.max(...L));const ch=[];while(e>=0){ch.unshift(e);e=P[e];}
const x0=140,w=60;let s=arrowDefs('c7-lis');
for(let i=0;i+1<ch.length;i++){const a=x0+ch[i]*w+w/2,b=x0+ch[i+1]*w+w/2;s+=`<path d="M${a},54 Q${(a+b)/2},${14} ${b-2},${52}" fill="none" stroke="var(--red)" stroke-width="2" marker-end="url(#c7-lis-r)"/>`;}
s+=`<text class="el" x="${x0-14}" y="${80}" text-anchor="end">array</text>`+cellRow(x0,58,A,{w,idx:false,cls:(v,i)=>ch.includes(i)?'b':''});
s+=`<text class="el" x="${x0-14}" y="${136}" text-anchor="end">length(k)</text>`+cellRow(x0,114,L,{w,idx:false,cls:(v,i)=>v===Math.max(...L)?'h':''});
for(let i=0;i<A.length;i++)s+=`<text class="ix" x="${x0+i*w+w/2}" y="${170}" text-anchor="middle">k=${i}</text>`;
const sv=document.getElementById('c7-lis');sv.setAttribute('viewBox','0 0 680 182');sv.innerHTML=s;
}

/* Figure 3: grid paths */
{
const V=[[3,7,9,2,7],[9,8,3,5,5],[1,7,9,8,5],[3,8,6,4,10],[6,3,9,7,8]],n=5,S=V.map(r=>r.map(()=>0));
for(let y=0;y<n;y++)for(let x=0;x<n;x++)S[y][x]=Math.max(x?S[y][x-1]:0,y?S[y-1][x]:0)+V[y][x];
const path=new Set();let y=n-1,x=n-1;path.add(y+','+x);while(y||x){if(!y)x--;else if(!x)y--;else if(S[y][x-1]>=S[y-1][x])x--;else y--;path.add(y+','+x);}
let show='sum';
const draw=()=>{const x0=210,c=52;let s='';
  for(let r=0;r<n;r++)for(let q=0;q<n;q++){const on=path.has(r+','+q);
    s+=`<rect class="nd ce ${on?'h':''}" x="${x0+q*c}" y="${16+r*c}" width="${c}" height="${c}"/><text class="cv" x="${x0+q*c+c/2}" y="${16+r*c+c/2+5}" text-anchor="middle">${show==='sum'?S[r][q]:V[r][q]}</text>`;}
  s+=svgTxt(x0+n*c+24,40,show==='sum'?'each cell = its value +\nmax(left, above)':'move only right or down','el','start');
  s+=svgTxt(x0+n*c+24,16+n*c-8,'best total: '+S[n-1][n-1],'el r','start');
  const sv=document.getElementById('c7-grid');sv.setAttribute('viewBox',`0 0 680 ${32+n*c}`);sv.innerHTML=s;};
document.querySelectorAll('[data-c7g]').forEach(b=>b.addEventListener('click',()=>{show=b.dataset.c7g;document.querySelectorAll('[data-c7g]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 4: knapsack table */
{
const W=[1,3,3,5],M=12;let prev=Array(M+1).fill(false);prev[0]=true;const rows=[prev.slice()];
W.forEach(w=>{const nx=prev.slice();for(let x=M;x>=w;x--)if(prev[x-w])nx[x]=true;rows.push(nx);prev=nx;});
const x0=150,w=38;let s='';
rows.forEach((r,k)=>{const y=26+k*42;
  s+=`<text class="el" x="${x0-12}" y="${y+23}" text-anchor="end">${k===0?'k = 0 (none)':`k = ${k} (+${W[k-1]})`}</text>`;
  s+=cellRow(x0,y,r.map(v=>v?'✓':''),{w,h:36,idx:k===0,cls:(v,i)=>r[i]?(k&&!rows[k-1][i]?'h':'b'):''});});
s+=`<text class="el m" x="${x0-12}" y="${20}" text-anchor="end">total x</text>`;
const sv=document.getElementById('c7-knap');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=s;
}

/* Figure 5: edit distance */
{
const ia=document.getElementById('c7-ea'),ib=document.getElementById('c7-eb');
const draw=()=>{const X=(ia.value||'').slice(0,10),Y=(ib.value||'').slice(0,10),n=X.length,m=Y.length;
  const D=[...Array(n+1)].map(()=>Array(m+1).fill(0));
  for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){if(!a)D[a][b]=b;else if(!b)D[a][b]=a;else D[a][b]=Math.min(D[a][b-1]+1,D[a-1][b]+1,D[a-1][b-1]+(X[a-1]===Y[b-1]?0:1));}
  const path=new Set(),ops=[];let a=n,b=m;path.add(a+','+b);
  while(a||b){if(a&&b&&D[a][b]===D[a-1][b-1]+(X[a-1]===Y[b-1]?0:1)){if(X[a-1]!==Y[b-1])ops.unshift(`modify ${X[a-1]} → ${Y[b-1]}`);a--;b--;}
    else if(b&&D[a][b]===D[a][b-1]+1){ops.unshift(`insert ${Y[b-1]}`);b--;}else{ops.unshift(`remove ${X[a-1]}`);a--;}path.add(a+','+b);}
  const c=40,x0=90,y0=40;let s='';
  for(let q=0;q<=m;q++)s+=`<text class="nl" x="${x0+q*c+c/2}" y="${y0-12}" text-anchor="middle">${q?esc(Y[q-1]):'∅'}</text>`;
  for(let r=0;r<=n;r++){s+=`<text class="nl" x="${x0-14}" y="${y0+r*c+c/2+5}" text-anchor="end">${r?esc(X[r-1]):'∅'}</text>`;
    for(let q=0;q<=m;q++){const on=path.has(r+','+q);s+=`<rect class="nd ce ${on?'h':''}" x="${x0+q*c}" y="${y0+r*c}" width="${c}" height="${c}"/><text class="cv" x="${x0+q*c+c/2}" y="${y0+r*c+c/2+5}" text-anchor="middle">${D[r][q]}</text>`;}}
  const W=Math.max(680,x0+(m+1)*c+20),H=y0+(n+1)*c+14;
  const sv=document.getElementById('c7-ed');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML=s;
  document.getElementById('c7-elog').innerHTML=`Edit distance from “${esc(X)}” to “${esc(Y)}” is <b>${D[n][m]}</b>`+(ops.length?': '+esc(ops.join(', '))+'.':' (identical strings).');};
ia.addEventListener('input',draw);ib.addEventListener('input',draw);draw();
}

/* Figure 6: domino tilings */
{
const tn=document.getElementById('c7-tn'),tm=document.getElementById('c7-tm');
const count=(n,m)=>{let dp=new Map([[0,1]]);
  for(let r=0;r<n;r++){const nd=new Map();
    dp.forEach((ways,mask)=>{const fill=(col,cur,nxt)=>{if(col===m){nd.set(nxt,(nd.get(nxt)||0)+ways);return;}
      if(cur>>col&1){fill(col+1,cur,nxt);return;}
      fill(col+1,cur,nxt|(1<<col));                                 /* vertical, sticks down */
      if(col+1<m&&!(cur>>(col+1)&1))fill(col+2,cur,nxt);};            /* horizontal */
      fill(0,mask,0);});dp=nd;}
  return dp.get(0)||0;};
const random=(n,m)=>{const g=[...Array(n)].map(()=>Array(m).fill(-1)),tiles=[];let guard=0;
  const go=()=>{if(++guard>200000)return false;let p=-1;for(let i=0;i<n*m;i++)if(g[Math.floor(i/m)][i%m]<0){p=i;break;}if(p<0)return true;
    const y=Math.floor(p/m),x=p%m,opts=[];if(x+1<m&&g[y][x+1]<0)opts.push('h');if(y+1<n&&g[y+1][x]<0)opts.push('v');
    if(Math.random()<.5)opts.reverse();
    for(const o of opts){const id=tiles.length;tiles.push([y,x,o]);g[y][x]=id;if(o==='h')g[y][x+1]=id;else g[y+1][x]=id;
      if(go())return true;tiles.pop();g[y][x]=-1;if(o==='h')g[y][x+1]=-1;else g[y+1][x]=-1;}
    return false;};
  return go()?tiles:null;};
const draw=()=>{const n=Math.max(1,Math.min(8,Math.trunc(+tn.value||1))),m=Math.max(1,Math.min(10,Math.trunc(+tm.value||1))),c=40,x0=Math.max(20,(680-m*c)/2),y0=14;
  let s=`<rect class="ex" x="${x0}" y="${y0}" width="${m*c}" height="${n*c}"/>`;
  const t=(n*m)%2?null:random(n,m);
  if(t)t.forEach(([y,x,o])=>{const w=o==='h'?2*c:c,h=o==='v'?2*c:c;s+=`<rect class="nd ce ${o==='h'?'b':'g'}" x="${x0+x*c+3}" y="${y0+y*c+3}" width="${w-6}" height="${h-6}" rx="5"/>`;});
  const sv=document.getElementById('c7-til');sv.setAttribute('viewBox',`0 0 680 ${y0*2+n*c}`);sv.innerHTML=s;
  const k=count(n,m);
  document.getElementById('c7-tlog').innerHTML=(n*m)%2?`A ${n}×${m} grid has ${n*m} squares, an odd number, so it can't be tiled: <b>0</b> ways.`:`A ${n}×${m} grid has <b>${k.toLocaleString('en-US')}</b> domino tilings (row DP with ${1<<m} states per row). Here is one of them.`;};
tn.addEventListener('change',draw);tm.addEventListener('change',draw);document.getElementById('c7-tnew').addEventListener('click',draw);draw();
}
