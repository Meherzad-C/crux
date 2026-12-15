import { svgTxt, cellRow, drawGraph } from '../figures.js';

const E=[[1,2,5],[1,4,9],[1,5,1],[2,3,2],[3,4,7],[4,5,2]],n=5;
const adj={};for(let i=1;i<=n;i++)adj[i]=[];E.forEach(([a,b,w])=>{adj[a].push([b,w]);adj[b].push([a,w]);});

/* Figure 1: Dijkstra / Bellman–Ford */
{
const P={1:[110,160],2:[270,60],3:[480,60],4:[480,200],5:[270,250]},up={1:1,2:1,3:1,4:0,5:0};
const fmt=d=>d===Infinity?'∞':d;
const dijk=()=>{const F=[],d={1:0,2:Infinity,3:Infinity,4:Infinity,5:Infinity},done=[],pq=[[0,1]];
  const snap=(cur,rel,msg)=>F.push({d:{...d},done:done.slice(),pq:pq.map(x=>x.slice()).sort((a,b)=>a[0]-b[0]),cur,rel,msg});
  snap(null,[],'Distance 0 to node 1, ∞ to the rest. The priority queue holds (0, node 1).');
  while(pq.length){pq.sort((a,b)=>a[0]-b[0]);const [dd,a]=pq.shift();if(done.includes(a)){snap(null,[],`Popped a stale entry (${dd}, node ${a}): node ${a} is already settled, so skip it.`);continue;}
    done.push(a);const rel=[];for(const [b,w] of adj[a])if(d[a]+w<d[b]){d[b]=d[a]+w;pq.push([d[b],b]);rel.push(a+'-'+b);}
    snap(a,rel,`Settle node <b>${a}</b> at distance ${d[a]}, the smallest unsettled distance, so it's final. `+(rel.length?`Relaxing its edges lowers ${rel.map(r=>{const b=+r.split('-')[1];return `node ${b} to ${d[b]}`;}).join(', ')}.`:'None of its edges improves anything.'));}
  F[F.length-1].msg+=' <b>Done</b>: distances 0, 5, 7, 3, 1.';return F;};
const bford=()=>{const F=[],d={1:0,2:Infinity,3:Infinity,4:Infinity,5:Infinity};const dir=[];E.forEach(([a,b,w])=>{dir.push([a,b,w]);dir.push([b,a,w]);});
  F.push({d:{...d},done:[],cur:null,rel:[],round:0,msg:`Distance 0 to node 1, ∞ to the rest. Each round relaxes all ${dir.length} directed edges.`});
  for(let r=1;r<=n-1;r++){const rel=[];for(const [a,b,w] of dir)if(d[a]+w<d[b]){d[b]=d[a]+w;rel.push(a+'-'+b);}
    F.push({d:{...d},done:[],cur:null,rel,round:r,msg:rel.length?`Round ${r}: ${rel.length} relaxation${rel.length>1?'s':''} improved distances (red edges).`:`Round ${r}: nothing changed, so the distances are final. Stop early instead of running all n − 1 = 4 rounds.`});if(!rel.length)break;}
  return F;};
let alg='dij',F=dijk(),k=0;
const draw=()=>{const f=F[k];
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:+id===f.cur?'h':f.done.includes(+id)?'b':'',sub:'d = '+fmt(f.d[id]),sy:up[id]?-32:38,sc:f.rel.some(r=>r.endsWith('-'+id))?'r':''}));
  const ed=E.map(([a,b,w])=>({a:String(a),b:String(b),label:String(w),cls:f.rel.includes(a+'-'+b)||f.rel.includes(b+'-'+a)?'r':'',lo:(a===1&&b===4)?-14:14}));
  let extra='';
  if(alg==='dij'){extra+=`<text class="el" x="186" y="321" text-anchor="end">priority queue</text>`;
    extra+=f.pq.length?cellRow(196,300,f.pq.map(([dd,v])=>`(${dd}, ${v})`),{w:64,h:32,idx:false,cls:(v,i)=>f.done.includes(f.pq[i][1])?'g':i===0?'h':''}):`<text class="el m" x="196" y="321">(empty)</text>`;}
  else extra+=`<text class="nl" x="110" y="321">round ${f.round} of at most ${n-1}</text>`;
  drawGraph('c13-sp',{w:680,h:346,r:20,nodes,edges:ed,extra});
  document.getElementById('c13-log').innerHTML=f.msg;
  document.getElementById('c13-step').disabled=k>=F.length-1;document.getElementById('c13-back').disabled=k<=0;};
document.getElementById('c13-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c13-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c13-reset').addEventListener('click',()=>{k=0;draw();});
document.querySelectorAll('[data-c13a]').forEach(b=>b.addEventListener('click',()=>{alg=b.dataset.c13a;F=alg==='dij'?dijk():bford();k=0;document.querySelectorAll('[data-c13a]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 2: negative cycle */
{
const N=(id,x,y,c)=>({id:String(id),x,y,label:String(id),r:20,cls:c||''});
drawGraph('c13-negfig',{w:680,h:260,r:20,nodes:[N(1,100,140),N(2,280,60,'h'),N(3,500,60,'h'),N(4,390,210,'h')],
 edges:[{a:'1',b:'2',dir:1,label:'3'},{a:'1',b:'4',dir:1,label:'5',lo:-14},{a:'2',b:'3',dir:1,label:'2',cls:'r'},{a:'3',b:'4',dir:1,label:'1',cls:'r'},{a:'4',b:'2',dir:1,label:'−7',cls:'r'}],
 notes:[{x:640,y:200,text:'cycle 2 → 3 → 4 → 2',a:'end',r:1},{x:640,y:220,text:'2 + 1 − 7 = −4',a:'end',r:1}]});
}

/* Figure 3: Dijkstra fails with a negative edge */
{
const N=(id,x,y,c,sub,sy,sc)=>({id:String(id),x,y,label:String(id),r:20,cls:c||'',sub,sy,sc});
drawGraph('c13-dneg',{w:680,h:270,r:20,nodes:[N(1,100,135),N(2,290,55),N(3,290,215),N(4,480,135,'h','Dijkstra: 5 · true: 1',42,'r')],
 edges:[{a:'1',b:'2',dir:1,label:'2',cls:'r',lo:-14},{a:'2',b:'4',dir:1,label:'3',cls:'r',lo:-14},{a:'1',b:'3',dir:1,label:'6',cls:'b'},{a:'3',b:'4',dir:1,label:'−5',cls:'b'}],
 notes:[{x:560,y:40,text:'red: what Dijkstra settles',a:'start',r:1},{x:560,y:60,text:'blue: the true shortest path',a:'start',c:'b'}].map(t=>({...t,x:660,a:'end'}))});
}

/* Figure 4: Floyd–Warshall */
{
const INF=Infinity,D0=[...Array(n+1)].map((_,i)=>[...Array(n+1)].map((_,j)=>i===j?0:INF));E.forEach(([a,b,w])=>{D0[a][b]=w;D0[b][a]=w;});
const M=[D0.map(r=>r.slice())],CH=[[]];
for(let kk=1;kk<=n;kk++){const P=M[M.length-1],Q=P.map(r=>r.slice()),ch=[];for(let i=1;i<=n;i++)for(let j=1;j<=n;j++)if(P[i][kk]+P[kk][j]<Q[i][j]){Q[i][j]=P[i][kk]+P[kk][j];ch.push(i+','+j);}M.push(Q);CH.push(ch);}
let r=0;
const draw=()=>{const A=M[r],ch=CH[r],x0=170,y0=34,c=56;let s='';
  for(let j=1;j<=n;j++)s+=`<text class="nl" x="${x0+(j-1)*c+c/2}" y="${y0-10}" text-anchor="middle">${j}</text>`;
  for(let i=1;i<=n;i++){s+=`<text class="nl" x="${x0-14}" y="${y0+(i-1)*c+c/2+5}" text-anchor="end">${i}</text>`;
    for(let j=1;j<=n;j++){const hot=ch.includes(i+','+j),via=r&&(i===r||j===r);s+=`<rect class="nd ce ${hot?'h':via?'b':''}" x="${x0+(j-1)*c}" y="${y0+(i-1)*c}" width="${c}" height="${c}"/><text class="cv" x="${x0+(j-1)*c+c/2}" y="${y0+(i-1)*c+c/2+5}" text-anchor="middle">${A[i][j]===INF?'∞':A[i][j]}</text>`;}}
  s+=svgTxt(x0+n*c+30,y0+40,r?`after round ${r}:\nnode ${r} may be a stopover`:'start: direct edges only','nl','start');
  s+=svgTxt(x0+n*c+30,y0+110,`${ch.length} cell${ch.length===1?'':'s'} improved`,'el r','start');
  const sv=document.getElementById('c13-fw');sv.setAttribute('viewBox',`0 0 680 ${y0+n*c+16}`);sv.innerHTML=s;
  document.getElementById('c13-flog').innerHTML=r===0?'Initial matrix: 0 on the diagonal, edge weights where edges exist, ∞ elsewhere.':
    (ch.length?`Round ${r}: going through node ${r} shortened `+ch.filter(x=>{const [i,j]=x.split(',');return +i<+j;}).map(x=>{const [i,j]=x.split(',');return `${i} ↔ ${j} to ${A[i][j]}`;}).join(', ')+'.':`Round ${r}: node ${r} doesn't shorten anything.`)+(r===n?' <b>Final</b>: every entry is a shortest distance.':'');
  document.getElementById('c13-fstep').disabled=r>=n;document.getElementById('c13-fback').disabled=r<=0;};
document.getElementById('c13-fstep').addEventListener('click',()=>{if(r<n)r++;draw();});
document.getElementById('c13-fback').addEventListener('click',()=>{if(r>0)r--;draw();});
document.getElementById('c13-freset').addEventListener('click',()=>{r=0;draw();});
draw();
}
