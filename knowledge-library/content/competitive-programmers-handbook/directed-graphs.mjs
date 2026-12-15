import { arrowDefs, cellRow, drawGraph } from '../figures.js';

/* Figure 1: topological sort by DFS */
{
const P={1:[80,130],2:[240,55],3:[420,55],6:[580,130],4:[240,205],5:[420,205]};
let cyc=false,F=[],k=0;const btn=document.getElementById('c16-cyc');
const edges=()=>[[1,2],[2,3],[3,6],[1,4],[4,5],[5,2],cyc?[3,5]:[5,3]];
const build=()=>{const E=edges(),adj={};for(const v in P)adj[v]=[];E.forEach(([a,b])=>adj[a].push(b));for(const v in adj)adj[v].sort((x,y)=>x-y);
  const st={},list=[];let bad=null,stop=false;F=[];const snap=(msg,cur)=>F.push({st:{...st},list:list.slice(),bad,cur,msg});
  snap('All nodes start in state 0 (white). Start a search from node 1.',null);
  const go=v=>{if(stop)return;st[v]=1;snap(`Enter node <b>${v}</b>: state 1 (in progress).`,v);
    for(const u of adj[v]){if(stop)return;if(st[u]===1){bad=[v,u];stop=true;snap(`Edge ${v} → ${u} leads to node ${u}, which is still <b>in progress</b>: the search has gone round a cycle. No topological sort exists.`,v);return;}
      if(!st[u])go(u);}
    if(stop)return;st[v]=2;list.push(v);snap(`All successors of ${v} are finished: node ${v} is finished and joins the list.`,v);};
  for(let v=1;v<=6&&!stop;v++)if(!st[v]){if(v>1)snap(`Node ${v} is still white: start a new search from it.`,null);go(v);}
  if(!stop)snap(`Every node is finished. Reversing the list gives the topological order <b>${list.slice().reverse().join(', ')}</b>.`,null);
  k=0;};
const draw=()=>{const f=F[k],E=edges();
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:f.st[id]===1?'h':f.st[id]===2?'b':''}));
  let extra=`<text class="el" x="156" y="281" text-anchor="end">finished list</text>`+(f.list.length?cellRow(166,260,f.list,{w:44,h:32,idx:false,cls:()=>'b'}):`<text class="el m" x="166" y="281">(empty)</text>`);
  const done=k===F.length-1&&!f.bad;
  if(done)extra+=`<text class="el" x="156" y="325" text-anchor="end">reversed</text>`+cellRow(166,304,f.list.slice().reverse(),{w:44,h:32,idx:false,cls:()=>'h'});
  drawGraph('c16-topo',{w:680,h:done?350:306,r:20,nodes,edges:E.map(([a,b])=>({a:String(a),b:String(b),dir:1,cls:f.bad&&f.bad[0]===a&&f.bad[1]===b?'r':''})),extra});
  document.getElementById('c16-log').innerHTML=f.msg;
  document.getElementById('c16-step').disabled=k>=F.length-1;document.getElementById('c16-back').disabled=k<=0;};
btn.addEventListener('click',()=>{cyc=!cyc;btn.setAttribute('aria-pressed',String(cyc));btn.textContent=cyc?'Restore edge 5 → 3':'Reverse edge 5 → 3';build();draw();});
document.getElementById('c16-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c16-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c16-reset').addEventListener('click',()=>{k=0;draw();});
build();draw();
}

/* Figure 2: counting paths in topological order */
{
const P={1:[60,130],4:[170,55],5:[290,55],2:[400,205],3:[510,130],6:[620,130]},cnt={1:1,4:1,5:1,2:2,3:3,6:3};
const E=[[1,2],[2,3],[3,6],[1,4],[4,5],[5,2],[5,3]];
drawGraph('c16-paths',{w:680,h:262,r:20,nodes:Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:id==='3'?'h':'',sub:'paths = '+cnt[id],sy:id==='4'||id==='5'?-32:38,sc:id==='3'?'r':'b'})),
 edges:E.map(([a,b])=>({a:String(a),b:String(b),dir:1,cls:b===3?'r':''}))});
}

/* Figure 3: coin problem as a DAG */
{
const X=i=>60+i*95,Y=130,R=19;let s=arrowDefs('c16-coin'),t='';const red=new Set(['0-3','3-6']);
const arc=(a,b,up)=>{const x1=X(a)+(up?8:8),x2=X(b)-(up?8:8),h=(b-a)*(up?-26:22),on=red.has(a+'-'+b);
  s+=`<path d="M${x1},${Y+(up?-R+3:R-3)} Q${(x1+x2)/2},${Y+(up?-R:R)+h*1.6} ${x2},${Y+(up?-R+3:R-3)}" fill="none" stroke="var(${on?'--red':'--muted'})" stroke-width="${on?2.4:1.3}" marker-end="url(#c16-coin-${on?'r':'a'})"/>`;};
for(let i=0;i<6;i++)s+=`<line class="ge" x1="${X(i)+R}" y1="${Y}" x2="${X(i+1)-R-2}" y2="${Y}" marker-end="url(#c16-coin-a)"/>`;
for(let i=0;i+3<=6;i++)arc(i,i+3,true);for(let i=0;i+4<=6;i++)arc(i,i+4,false);
for(let i=0;i<=6;i++){const on=i===0||i===3||i===6;s+=`<circle class="gn ${on?'h':''}" cx="${X(i)}" cy="${Y}" r="${R}"/>`;t+=`<text class="nl" x="${X(i)}" y="${Y+4.5}" text-anchor="middle">${i}</text>`;}
t+=`<text class="el m" x="20" y="22">arcs above: coin 3  ·  straight: coin 1  ·  arcs below: coin 4</text>`;
t+=`<text class="el r" x="660" y="250" text-anchor="end">shortest path 0 → 3 → 6: two coins</text>`;
const sv=document.getElementById('c16-coin');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=s+t;
}

/* Figure 4: binary lifting on a successor graph */
{
const S={1:3,2:5,3:7,4:6,5:2,6:2,7:1,8:6,9:3},T=[S];for(let j=1;j<5;j++){const p=T[j-1],q={};for(let x=1;x<=9;x++)q[x]=p[p[x]];T.push(q);}
const P={1:[80,70],3:[210,70],7:[145,165],9:[330,70],2:[450,70],5:[450,175],6:[570,70],4:[660,25],8:[660,140]};
const xi=document.getElementById('c16-x'),ki=document.getElementById('c16-k');
const draw=()=>{const x=Math.max(1,Math.min(9,Math.trunc(+xi.value||1))),k=Math.max(0,Math.min(31,Math.trunc(+ki.value||0)));
  let cur=x;const used=[],hops=[x];for(let j=4;j>=0;j--)if(k>>j&1){used.push([j,cur]);cur=T[j][cur];hops.push(cur);}
  const nodes=Object.entries(P).map(([id,[px,py]])=>({id,x:px,y:py,label:id,r:19,cls:+id===cur?'h':+id===x?'b':''}));
  const x0=200,w=46,y0=236;let extra='';
  for(let j=0;j<5;j++){const y=y0+j*38;extra+=`<text class="el" x="${x0-12}" y="${y+21}" text-anchor="end">${1<<j} step${j?'s':''}</text>`;
    extra+=cellRow(x0,y,[1,2,3,4,5,6,7,8,9].map(v=>T[j][v]),{w,h:32,idx:j===0,i0:1,cls:(v,i)=>used.some(([jj,c])=>jj===j&&c===i+1)?'h':''});}
  extra+=`<text class="el m" x="${x0-12}" y="${y0-6}" text-anchor="end">from node</text>`;
  drawGraph('c16-lift',{w:720,h:y0+5*38+10,r:19,nodes,edges:Object.entries(S).map(([a,b])=>({a,b:String(b),dir:1})),extra});
  const parts=[];for(let j=4;j>=0;j--)if(k>>j&1)parts.push(1<<j);
  document.getElementById('c16-llog').innerHTML=k===0?`Zero steps: succ(${x}, 0) = ${x}.`:`${k} = ${parts.join(' + ')}, so jump ${parts.join(', then ')}: ${hops.join(' → ')}. <b>succ(${x}, ${k}) = ${cur}</b>, using ${parts.length} lookup${parts.length>1?'s':''} instead of ${k} steps.`;};
xi.addEventListener('input',draw);ki.addEventListener('input',draw);
document.getElementById('c16-ex1').addEventListener('click',()=>{xi.value=4;ki.value=6;draw();});
document.getElementById('c16-ex2').addEventListener('click',()=>{xi.value=4;ki.value=11;draw();});
draw();
}

/* Figure 5: Floyd's cycle detection */
{
const S={1:2,2:3,3:4,4:5,5:6,6:4},P={1:[70,130],2:[185,130],3:[300,130],4:[415,130],5:[545,55],6:[545,205]},F=[];
let a=S[1],b=S[S[1]],t=1;F.push({a,b,msg:'Phase 1: a starts one step from node 1, b two steps. a moves 1 step per turn, b moves 2.'});
while(a!==b){a=S[a];b=S[S[b]];t++;F.push({a,b,msg:a===b?`a and b meet at node ${a} after ${t} turns. The cycle length divides the number of steps a has walked.`:`a → ${a}, b → ${b}.`});}
a=1;F.push({a,b,msg:'Phase 2: move a back to the start (node 1). Now both move one step per turn.'});
while(a!==b){a=S[a];b=S[b];F.push({a,b,msg:a===b?`They meet at node <b>${a}</b>: the first node of the cycle.`:`a → ${a}, b → ${b}.`});}
const first=a;let len=1;b=S[a];F.push({a,b,len,msg:`Phase 3: keep a at ${first} and walk b round the cycle, counting steps.`});
while(a!==b){b=S[b];len++;F.push({a,b,len,msg:a===b?`b is back at ${first} after ${len} steps: the cycle has <b>${len} nodes</b>.`:`b → ${b} (${len} steps so far).`});}
let k=0;
const draw=()=>{const f=F[k];
  const nodes=Object.entries(P).map(([id,[x,y]])=>{const isA=+id===f.a,isB=+id===f.b;return {id,x,y,label:id,r:20,cls:isB?'h':isA?'b':'',sub:isA&&isB?'a = b':isA?'a (slow)':isB?'b (fast)':undefined,sy:y>150?40:-32,sc:isB?'r':'b'};});
  drawGraph('c16-floyd',{w:680,h:260,r:20,nodes,edges:Object.entries(S).map(([x,y])=>({a:x,b:String(y),dir:1}))});
  document.getElementById('c16-flog').innerHTML=f.msg;
  document.getElementById('c16-fstep').disabled=k>=F.length-1;document.getElementById('c16-fback').disabled=k<=0;};
document.getElementById('c16-fstep').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c16-fback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c16-freset').addEventListener('click',()=>{k=0;draw();});
draw();
}
