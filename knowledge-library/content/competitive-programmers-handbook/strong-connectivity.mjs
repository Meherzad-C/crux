import { cellRow, drawGraph } from '../figures.js';

const kosaraju=(nodes,E)=>{const g={},rg={};nodes.forEach(v=>{g[v]=[];rg[v]=[];});E.forEach(([a,b])=>{g[a].push(b);rg[b].push(a);});
  const seen={},order=[];const d1=v=>{seen[v]=1;for(const u of g[v])if(!seen[u])d1(u);order.push(v);};nodes.forEach(v=>{if(!seen[v])d1(v);});
  const comp={};let c=0;const d2=v=>{comp[v]=c;for(const u of rg[v])if(comp[u]===undefined)d2(u);};
  for(let i=order.length-1;i>=0;i--)if(comp[order[i]]===undefined){d2(order[i]);c++;}return {comp,count:c,order};};

/* Figure 1: Kosaraju stepper */
const KP={1:[100,60],2:[250,60],3:[400,60],7:[530,125],4:[100,195],5:[250,195],6:[400,195]};
const KE=[[1,2],[2,1],[1,4],[2,5],[5,4],[3,2],[3,7],[7,6],[6,3],[6,5]];
const NAME={1:'A',2:'A',3:'B',6:'B',7:'B',4:'C',5:'D'},CLS={A:'b',B:'h',C:'',D:'g'};
{
const adj={},radj={};for(const v in KP){adj[v]=[];radj[v]=[];}KE.forEach(([a,b])=>{adj[a].push(b);radj[b].push(a);});for(const v in adj){adj[v].sort((x,y)=>x-y);radj[v].sort((x,y)=>x-y);}
const F=[];const st={},tin={},tout={},list=[],comp={};let t=0;const snap=(msg,o={})=>F.push({st:{...st},tin:{...tin},tout:{...tout},list:list.slice(),comp:{...comp},rev:false,ptr:-1,msg,...o});
snap('Search 1: depth-first search from each unvisited node, recording start and finish times.');
const go=v=>{st[v]=1;tin[v]=++t;snap(`Start node <b>${v}</b> at time ${t}.`);for(const u of adj[v])if(!st[u])go(u);st[v]=2;tout[v]=++t;list.push(v);snap(`Node ${v} finishes at time ${t} and joins the list.`);};
for(let v=1;v<=7;v++)if(!st[v])go(v);
snap(`Search 1 done. Finishing order: <b>${list.join(', ')}</b>. Now reverse every edge.`,{rev:true});
for(let i=list.length-1;i>=0;i--){const v=list[i];if(comp[v]){snap(`Node ${v} already belongs to component ${comp[v]}: skip.`,{rev:true,ptr:i});continue;}
  const got=[];const d=u=>{comp[u]=NAME[v];got.push(u);for(const w of radj[u])if(!comp[w])d(w);};d(v);
  snap(`Start from node <b>${v}</b> in the reversed graph: it reaches {${got.sort((a,b)=>a-b).join(', ')}}, which is component <b>${NAME[v]}</b>.`,{rev:true,ptr:i});}
F[F.length-1].msg+=' All four components found.';
let k=0;
const draw=()=>{const f=F[k];
  const nodes=Object.entries(KP).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:f.comp[id]?CLS[f.comp[id]]:f.st[id]===1?'h':f.st[id]===2&&!f.rev?'':'' ,
    sub:f.comp[id]?f.comp[id]:f.tin[id]?f.tin[id]+'/'+(f.tout[id]??'…'):undefined,sy:y>150?40:-32,sc:f.comp[id]?'r':'m'}));
  nodes.forEach(n=>{if(!f.comp[n.id]&&f.st[n.id]===1)n.cls='h';});
  const edges=KE.map(([a,b])=>f.rev?{a:String(b),b:String(a),dir:1}:{a:String(a),b:String(b),dir:1});
  const extra=`<text class="el" x="166" y="291" text-anchor="end">finishing list</text>`+(f.list.length?cellRow(176,270,f.list,{w:44,h:32,idx:false,cls:(v,i)=>i===f.ptr?'h':f.comp[v]?'g':''}):`<text class="el m" x="176" y="291">(empty)</text>`)+(f.rev?`<text class="el r" x="640" y="40" text-anchor="end">edges reversed</text>`:'');
  drawGraph('c17-kos',{w:680,h:316,r:20,nodes,edges,extra});
  document.getElementById('c17-log').innerHTML=f.msg;
  document.getElementById('c17-step').disabled=k>=F.length-1;document.getElementById('c17-back').disabled=k<=0;};
document.getElementById('c17-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c17-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c17-reset').addEventListener('click',()=>{k=0;draw();});
draw();
}

/* Figure 2: components and the component graph */
{
const nodes=Object.entries(KP).map(([id,[x,y]])=>({id,x:x*.72+10,y:y*.8+20,label:id,r:17,cls:CLS[NAME[id]],sub:NAME[id],sy:y>150?34:-28,sc:'r'}));
const C={A:[560,60],B:[690,100],C:[530,200],D:[650,200]};
Object.entries(C).forEach(([id,[x,y]])=>nodes.push({id:'c'+id,x,y,label:id,r:20,cls:CLS[id]}));
const edges=KE.map(([a,b])=>({a:String(a),b:String(b),dir:1,cls:NAME[a]===NAME[b]?'':'g'}));
[['A','C'],['A','D'],['B','A'],['B','D'],['D','C']].forEach(([a,b])=>edges.push({a:'c'+a,b:'c'+b,dir:1}));
drawGraph('c17-cond',{w:760,h:250,r:17,nodes,edges,extra:`<line x1="470" y1="10" x2="470" y2="240" stroke="var(--line)"/>`,
 notes:[{x:220,y:244,text:'grey edges run between components',c:'m'},{x:615,y:244,text:'component graph (a DAG)',c:'m'}]});
}

/* Figure 3: 2SAT */
{
const F={1:{n:4,cl:[[2,-1],[-1,-2],[1,3],[-2,-3],[1,4]]},2:{n:3,cl:[[1,2],[1,-2],[-1,3],[-1,-3]]}};let cur='1';
const lit=v=>(v>0?'x':'n')+Math.abs(v),neg=v=>-v;
const draw=()=>{const {n,cl}=F[cur],ids=[];for(let i=1;i<=n;i++)ids.push('x'+i,'n'+i);
  const E=[];cl.forEach(([a,b])=>{E.push([lit(neg(a)),lit(b)]);E.push([lit(neg(b)),lit(a)]);});
  const {comp,count}=kosaraju(ids,E),L='ABCDEFGH',cls=['b','h','g',''];
  const gap=n===4?140:180,x0=n===4?120:160;
  const nodes=ids.map(id=>{const i=+id.slice(1),top=id[0]==='x';return {id,x:x0+(i-1)*gap,y:top?62:232,label:(top?'':'¬')+'x'+i,r:21,cls:cls[comp[id]%4],sub:L[comp[id]],sy:top?-33:42,sc:'r'};});
  drawGraph('c17-sat',{w:680,h:290,r:21,nodes,edges:E.map(([a,b])=>({a,b,dir:1}))});
  let bad=null;for(let i=1;i<=n;i++)if(comp['x'+i]===comp['n'+i]){bad=i;break;}
  const asg=[];for(let i=1;i<=n;i++)asg.push(`x${i} = ${comp['x'+i]>comp['n'+i]?'true':'false'}`);
  const txt=cl.map(([a,b])=>`(${a<0?'¬':''}x${Math.abs(a)} ∨ ${b<0?'¬':''}x${Math.abs(b)})`).join(' ∧ ');
  document.getElementById('c17-slog').innerHTML=`${txt}. `+(bad?`${count} component${count>1?'s':''}: x${bad} and ¬x${bad} share component ${L[comp['x'+bad]]}, so <b>no assignment works</b>.`:`${count} components, and no variable shares one with its negation: <b>satisfiable</b> with ${asg.join(', ')}.`);};
document.querySelectorAll('[data-c17f]').forEach(b=>b.addEventListener('click',()=>{cur=b.dataset.c17f;document.querySelectorAll('[data-c17f]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}
