import { cellRow, drawGraph } from '../figures.js';

/* Figure 1: DFS vs BFS stepper */
{
const P={1:[90,120],2:[230,50],4:[230,190],3:[380,50],5:[380,190],6:[520,120]};
const E=[[1,2],[1,4],[2,3],[2,5],[4,5],[3,6],[5,6]],adj={};
for(const k in P)adj[k]=[];E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});for(const k in adj)adj[k].sort((a,b)=>a-b);
const build=alg=>{const F=[];const st={vis:[],cur:null,num:{},par:{},list:[]};const snap=msg=>F.push(JSON.parse(JSON.stringify({...st,msg})));
  if(alg==='dfs'){snap('Start the search at node 1. The stack will hold the current path.');let c=0;
    const go=(v,p)=>{st.vis.push(v);st.cur=v;st.num[v]=++c;if(p)st.par[v]=p;st.list.push(v);
      snap(p?`Move from ${p} to unvisited node <b>${v}</b> (visit #${c}).`:`Visit node <b>1</b> (visit #1).`);
      for(const u of adj[v])if(!st.vis.includes(u))go(u,v);
      st.list.pop();st.cur=st.list.length?st.list[st.list.length-1]:null;
      snap(st.cur?`Every neighbour of ${v} is visited: <b>back up</b> to ${st.cur}.`:`Back at the start with nothing left: all reachable nodes visited, in O(n + m).`);};
    go(1,0);}
  else{st.vis.push(1);st.num[1]=0;st.list.push(1);snap('Mark node 1 with distance 0 and put it in the queue.');
    while(st.list.length){const v=st.list.shift();st.cur=v;const add=[];for(const u of adj[v])if(!st.vis.includes(u)){st.vis.push(u);st.num[u]=st.num[v]+1;st.par[u]=v;st.list.push(u);add.push(u);}
      snap(`Take <b>${v}</b> (distance ${st.num[v]}) from the front. `+(add.length?`Its new neighbours ${add.join(', ')} get distance ${st.num[v]+1} and join the back.`:'No new neighbours.')+(st.list.length?'':' Queue empty: done.'));}}
  return F;};
let alg='dfs',F=build('dfs'),k=0;
const draw=()=>{const f=F[k];
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:20,cls:+id===f.cur?'h':f.vis.includes(+id)?'b':'',sub:f.num[id]!==undefined?(alg==='dfs'?'#'+f.num[id]:'d='+f.num[id]):undefined,sy:-30,sc:'m'}));
  const tree=e=>f.par[e[1]]===e[0]||f.par[e[0]]===e[1];
  const lab=alg==='dfs'?'stack (current path)':'queue (front at left)';
  const cells=f.list.length?cellRow(160,244,f.list,{w:44,h:34,idx:false,cls:(v,i)=>alg==='dfs'?(i===f.list.length-1?'h':''):(i===0?'b':'')}):`<text class="el m" x="160" y="266">(empty)</text>`;
  drawGraph('c12-trav',{w:680,h:290,r:20,nodes,edges:E.map(([a,b])=>({a:String(a),b:String(b),cls:tree([a,b])?'b':''})),
    extra:`<text class="el" x="146" y="266" text-anchor="end">${lab}</text>`+cells});
  document.getElementById('c12-log').innerHTML=f.msg;
  document.getElementById('c12-step').disabled=k>=F.length-1;document.getElementById('c12-back').disabled=k<=0;};
document.getElementById('c12-step').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c12-back').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c12-reset').addEventListener('click',()=>{k=0;draw();});
document.querySelectorAll('[data-c12a]').forEach(b=>b.addEventListener('click',()=>{alg=b.dataset.c12a;F=build(alg);k=0;document.querySelectorAll('[data-c12a]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));draw();}));
draw();
}

/* Figure 2: grid BFS */
{
const R=8,C=12,S=[1,1],T=[6,10],sv=document.getElementById('c12-grid');
let W=new Set(['0,4','1,4','2,4','3,4','4,4','4,5','4,6','4,7','6,2','6,3','6,4','6,5','7,5','2,7','2,8','2,9','3,9','5,9','6,9','7,9']);
const draw=()=>{const D={},par={},q=[S];D[S]=0;
  while(q.length){const [r,c]=q.shift();for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const nr=r+dr,nc=c+dc,key=nr+','+nc;if(nr<0||nc<0||nr>=R||nc>=C||W.has(key)||D[key]!==undefined)continue;D[key]=D[r+','+c]+1;par[key]=r+','+c;q.push([nr,nc]);}}
  const path=new Set();let t=T.join(',');if(D[t]!==undefined)while(t){path.add(t);t=par[t];}
  const cs=44,x0=(680-C*cs)/2,y0=10;let s='';
  for(let r=0;r<R;r++)for(let c=0;c<C;c++){const key=r+','+c,isS=key===S.join(','),isT=key===T.join(','),wall=W.has(key);
    const cl=wall?'k':path.has(key)?'h':D[key]!==undefined?'':'g';
    s+=`<rect class="nd ce ${cl}" x="${x0+c*cs}" y="${y0+r*cs}" width="${cs}" height="${cs}" data-r="${r}" data-c="${c}" data-appearance="pointer"/>`;
    const txt=isS?'S':isT?'T':wall?'':D[key]!==undefined?D[key]:'';
    if(txt!=='')s+=`<text class="cv" x="${x0+c*cs+cs/2}" y="${y0+r*cs+cs/2+5}" text-anchor="middle" data-appearance="ignore-pointer ${isS||isT?'':'size-12 regular'}">${txt}</text>`;}
  sv.setAttribute('viewBox',`0 0 680 ${y0*2+R*cs}`);sv.innerHTML=s;
  const dT=D[T.join(',')],reach=Object.keys(D).length;
  document.getElementById('c12-glog').innerHTML=dT!==undefined?`T is <b>${dT} steps</b> from S. The search labelled ${reach} reachable squares, each once.`:`<b>T is unreachable.</b> The search labelled the ${reach} squares it could reach and stopped.`;};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-r]');if(!t)return;const key=t.dataset.r+','+t.dataset.c;if(key===S.join(',')||key===T.join(','))return;if(W.has(key))W.delete(key);else W.add(key);draw();});
document.getElementById('c12-gclear').addEventListener('click',()=>{W=new Set();draw();});
document.getElementById('c12-grand').addEventListener('click',()=>{W=new Set();for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(Math.random()<.3)W.add(r+','+c);W.delete(S.join(','));W.delete(T.join(','));draw();});
draw();
}

/* Figure 3: components */
{
const n=(id,x,y,cls)=>({id:String(id),x,y,label:String(id),r:19,cls});
drawGraph('c12-comp',{w:680,h:220,r:19,nodes:[n(1,70,60,'b'),n(2,170,60,'b'),n(3,120,150,'b'),n(4,280,60,'h'),n(5,390,60,'h'),n(6,280,150,'h'),n(7,390,150,'h'),n(8,540,105,'g')],
 edges:[[1,2],[2,3],[1,3],[4,5],[4,6],[5,7],[6,7]].map(([a,b])=>({a:String(a),b:String(b)})),
 notes:[{x:120,y:206,text:'search 1 from node 1',c:'b'},{x:335,y:206,text:'search 2 from node 4',r:1},{x:540,y:206,text:'search 3 from node 8',c:'m'}]});
}

/* Figure 4: cycle detection */
{
const n=(id,x,y,cls,sub)=>({id:String(id),x,y,label:String(id),r:19,cls,sub,sy:-30,sc:'m'});
drawGraph('c12-cyc',{w:680,h:250,r:19,nodes:[n(1,110,130,'b','#1'),n(2,260,55,'b','#2'),n(3,430,55,'b','#3'),n(5,430,200,'h','#4'),n(4,260,200,'')],
 edges:[{a:'1',b:'2',cls:'b'},{a:'2',b:'3',cls:'b'},{a:'3',b:'5',cls:'b'},{a:'5',b:'2',cls:'r',label:'already visited',lo:-16},{a:'1',b:'4',cls:'g'},{a:'4',b:'5',cls:'g'}],
 notes:[{x:640,y:120,text:'cycle found:',a:'end',c:'m'},{x:640,y:140,text:'2 → 3 → 5 → 2',a:'end',r:1}]});
}
