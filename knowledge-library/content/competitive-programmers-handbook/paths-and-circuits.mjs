import { arrowDefs, drawGraph } from '../figures.js';

const key=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);

/* Figure 1: Hierholzer */
{
const P={1:[230,40],2:[120,135],3:[300,135],4:[460,135],5:[120,235],6:[300,235],7:[460,235]};
const E=[[1,2],[1,3],[2,3],[2,5],[2,6],[5,6],[3,6],[3,4],[4,7],[6,7]];
const R=[[[1,2],[2,3],[3,1]],[[2,5],[5,6],[6,2]],[[6,3],[3,4],[4,7],[7,6]]],CLS=['r','b','k'];
const FIN=[1,2,5,6,3,4,7,6,2,3,1];const ord={};for(let i=0;i+1<FIN.length;i++)ord[key(FIN[i],FIN[i+1])]=i+1;
const F=[{used:{},msg:'All degrees are even (2 or 4), so an Eulerian circuit exists. Start at node 1.'}];const used={};
R.forEach((r,ri)=>r.forEach(([a,b],i)=>{used[key(a,b)]=ri;F.push({used:{...used},cur:b,msg:(i===0?(ri===0?'Round 1: walk unused edges from node 1. ':`Round ${ri+1}: node ${a} is on the circuit but has unused edges, so start a subcircuit there. `):'')+`Take ${a} → ${b}.`+(i===r.length-1?` Back at ${b}: the ${ri?'subcircuit closes and is spliced into the circuit at '+b:'first circuit 1 → 2 → 3 → 1 is closed'}.`:'')});}));
F.push({used:{...used},final:true,msg:`Every edge is used. The spliced circuit is <b>${FIN.join(' → ')}</b>.`});
let k=0;
const draw=()=>{const f=F[k];
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:+id===f.cur?'h':''}));
  const edges=E.map(([a,b])=>{const u=f.used[key(a,b)];return {a:String(a),b:String(b),cls:u===undefined?'g':CLS[u],label:f.final?'#'+ord[key(a,b)]:'',lo:[ '1-2','2-5','5-6','2-6'].includes(key(a,b))?-14:14};});
  drawGraph('c19-hier',{w:680,h:280,r:19,nodes,edges,notes:[{x:560,y:60,text:'round 1',a:'start',r:1},{x:560,y:82,text:'round 2',a:'start',c:'b'},{x:560,y:104,text:'round 3',a:'start'}],
    extra:`<line x1="530" y1="56" x2="552" y2="56" class="ge r"/><line x1="530" y1="78" x2="552" y2="78" class="ge b"/><line x1="530" y1="100" x2="552" y2="100" class="ge k"/>`});
  document.getElementById('c19-log').innerHTML=f.msg;
  document.getElementById('c19-step').disabled=k>=F.length-1;document.getElementById('c19-back').disabled=k<=0;};
document.getElementById('c19-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c19-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c19-reset').addEventListener('click',()=>{k=0;draw();});
draw();
}

/* Figure 2: degree rule */
{
const P={1:[90,140],2:[240,50],3:[420,50],4:[240,230],5:[420,230]},BASE=[[1,2],[1,4],[2,3],[2,5],[3,5],[4,5]];const extra=new Set();
const draw=()=>{const E=BASE.concat([...extra].map(s=>s.split('-').map(Number)));const deg={};for(const v in P)deg[v]=0;E.forEach(([a,b])=>{deg[a]++;deg[b]++;});
  const odd=Object.keys(deg).filter(v=>deg[v]%2).map(Number);let ord={},verdict;
  if(odd.length===0||odd.length===2){const adj={};for(const v in P)adj[v]=[];E.forEach(([a,b],i)=>{adj[a].push([b,i]);adj[b].push([a,i]);});
    for(const v in adj)adj[v].sort((x,y)=>y[0]-x[0]);const used={},out=[];const go=v=>{while(adj[v].length){const [u,id]=adj[v].pop();if(used[id])continue;used[id]=1;go(u);}out.push(v);};
    go(odd.length?odd[0]:1);out.reverse();for(let i=0;i+1<out.length;i++)ord[key(out[i],out[i+1])]=i+1;
    verdict=odd.length?`Exactly two odd nodes (${odd.join(' and ')}): an <b>Eulerian path</b> from ${odd[0]} to ${odd[1]} exists, but no circuit. One is ${out.join(' → ')}.`:`All degrees are even: an <b>Eulerian circuit</b> exists, ${out.join(' → ')}.`;}
  else verdict=`${odd.length} nodes have odd degree (${odd.join(', ')}): <b>no Eulerian path</b> at all.`;
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:deg[id]%2?'h':'',sub:'degree '+deg[id],sy:y>150?40:-32,sc:deg[id]%2?'r':'m'}));
  drawGraph('c19-deg',{w:680,h:280,r:20,nodes,edges:E.map(([a,b])=>({a:String(a),b:String(b),label:ord[key(a,b)]?'#'+ord[key(a,b)]:'',cls:extra.has(a+'-'+b)?'b':'',lo:key(a,b)==='2-5'||key(a,b)==='1-3'?-14:14}))});
  document.getElementById('c19-dlog').innerHTML=verdict;};
document.querySelectorAll('[data-c19e]').forEach(b=>b.addEventListener('click',()=>{const e=b.dataset.c19e;if(extra.has(e))extra.delete(e);else extra.add(e);b.setAttribute('aria-pressed',String(extra.has(e)));draw();}));
draw();
}

/* Figure 3: De Bruijn graph (custom: has loops) */
{
const P={'00':[110,135],'01':[330,50],'10':[330,220],'11':[550,135]},R=24;
const E=[['00','00','0',1],['00','01','1',2],['01','10','0',3],['10','01','1',4],['01','11','1',5],['11','11','1',6],['11','10','0',7],['10','00','0',8]];
let s=arrowDefs('c19-db'),t='';
E.forEach(([a,b,c,n])=>{const lab=`${c}  (#${n})`;
  if(a===b){const [x,y]=P[a],dir=x<300?-1:1,sx=x+dir*R*0.7,sy=y-R*0.7,ex=x+dir*R*0.7,ey=y+R*0.7;
    s+=`<path class="ge" d="M${sx},${sy} C${x+dir*95},${y-60} ${x+dir*95},${y+60} ${ex+dir*2},${ey+2}" fill="none" marker-end="url(#c19-db-a)"/>`;
    t+=`<text class="el" x="${x+dir*82}" y="${y+4}" text-anchor="${dir<0?'end':'start'}">${lab}</text>`;return;}
  const [x1,y1]=P[a],[x2,y2]=P[b],dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,off=(a==='01'&&b==='10')||(a==='10'&&b==='01')?9:0,ox=-uy*off,oy=ux*off;
  s+=`<line class="ge" x1="${x1+ux*R+ox}" y1="${y1+uy*R+oy}" x2="${x2-ux*(R+2)+ox}" y2="${y2-uy*(R+2)+oy}" marker-end="url(#c19-db-a)"/>`;
  const mx=(x1+x2)/2+(-uy)*(off?24:14),my=(y1+y2)/2+ux*(off?24:14)+4;t+=`<text class="el" x="${mx}" y="${my}" text-anchor="middle">${lab}</text>`;});
Object.entries(P).forEach(([id,[x,y]])=>{s+=`<circle class="gn ${id==='00'?'h':''}" cx="${x}" cy="${y}" r="${R}"/>`;t+=`<text class="nl" x="${x}" y="${y+4.5}" text-anchor="middle">${id}</text>`;});
t+=`<text class="el r" x="20" y="262">start 00, then the edge bits in order: 00 · 0 1 0 1 1 1 0 0 = 0001011100</text>`;
const sv=document.getElementById('c19-db');sv.setAttribute('viewBox','-24 0 728 276');sv.innerHTML=s+t;
}

/* Figure 4: Warnsdorf knight's tour */
{
const M=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];let n=5,vis,cur,cnt,stuck;const sv=document.getElementById('c19-kt');
const ok=(r,c)=>r>=0&&c>=0&&r<n&&c<n&&!vis[r][c];
const onward=(r,c)=>M.filter(([a,b])=>ok(r+a,c+b)).length;
const cands=()=>M.map(([a,b])=>[cur[0]+a,cur[1]+b]).filter(([r,c])=>ok(r,c)).map(([r,c])=>({r,c,w:onward(r,c)}));
const pick=()=>{const cs=cands();if(!cs.length)return null;cs.sort((p,q)=>p.w-q.w);return cs[0];};
const start=(r,c)=>{vis=[...Array(n)].map(()=>Array(n).fill(0));cur=[r,c];cnt=1;vis[r][c]=1;stuck=false;draw();};
const step=()=>{const p=pick();if(!p){stuck=cnt<n*n;return false;}cur=[p.r,p.c];vis[p.r][p.c]=++cnt;return true;};
const draw=()=>{const S=n===8?42:n===6?52:60,x0=(680-n*S)/2,y0=10;let s='';const cs=cnt<n*n?cands():[],nx=pick();
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const v=vis[r][c],isCur=r===cur[0]&&c===cur[1],cd=cs.find(q=>q.r===r&&q.c===c),isNext=nx&&nx.r===r&&nx.c===c;
    s+=`<rect class="nd ce ${isCur?'h':v?'b':''}" x="${x0+c*S}" y="${y0+r*S}" width="${S}" height="${S}" data-r="${r}" data-c="${c}" data-appearance="pointer ${!v&&!isCur&&(r+c)%2?'fill-surface':''} ${isNext?'strong-red-edge':''}"/>`;
    if(v)s+=`<text class="cv" x="${x0+c*S+S/2}" y="${y0+r*S+S/2+5}" text-anchor="middle" data-appearance="ignore-pointer">${v}</text>`;
    else if(cd)s+=`<text class="el ${isNext?'r':'b'}" x="${x0+c*S+S/2}" y="${y0+r*S+S/2+5}" text-anchor="middle" data-appearance="ignore-pointer bold">${cd.w}</text>`;}
  sv.setAttribute('viewBox',`0 0 680 ${y0*2+n*S}`);sv.innerHTML=s;
  document.getElementById('c19-klog').innerHTML=cnt===n*n?`<b>Tour complete</b>: all ${n*n} squares visited, each once.`:stuck?`<b>Stuck</b> after ${cnt} squares: no unvisited square is reachable. Try another start.`:`Move ${cnt}. The knight can reach ${cs.length} square${cs.length===1?'':'s'}; Warnsdorf picks the one with the fewest onward moves (${nx?nx.w:'—'}, red).`;
  document.getElementById('c19-kstep').disabled=!nx;document.getElementById('c19-kall').disabled=!nx;};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-r]');if(t)start(+t.dataset.r,+t.dataset.c);});
document.getElementById('c19-kstep').addEventListener('click',()=>{if(!step())stuck=cnt<n*n;draw();});
document.getElementById('c19-kall').addEventListener('click',()=>{while(step());draw();});
document.getElementById('c19-kreset').addEventListener('click',()=>start(0,0));
document.querySelectorAll('[data-c19n]').forEach(b=>b.addEventListener('click',()=>{n=+b.dataset.c19n;document.querySelectorAll('[data-c19n]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));start(0,0);}));
start(0,0);
}
