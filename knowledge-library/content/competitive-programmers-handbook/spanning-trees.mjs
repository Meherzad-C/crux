import { drawGraph } from '../figures.js';

const P={1:[80,150],2:[220,60],3:[420,60],4:[560,150],5:[220,240],6:[420,240]};
const E=[[5,6,2],[1,2,3],[3,6,3],[1,5,5],[2,3,5],[2,5,6],[4,6,7],[3,4,9]];
const key=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
const dash=(id,cls)=>document.querySelectorAll(`#${id} line.ge.${cls}`).forEach(l=>l.setAttribute('stroke-dasharray','6 5'));

/* Figure 1: Kruskal / Prim */
{
let alg='kmin',k=0,S=[];
const build=()=>{S=[];
  if(alg!=='prim'){const L=E.slice().sort((x,y)=>alg==='kmin'?x[2]-y[2]:y[2]-x[2]);const link={};for(const v in P)link[v]=+v;const f=x=>{while(link[x]!==x)x=link[x];return x;};
    const st=L.map(()=>'');let tot=0,cnt=0;S.push({L,st:st.slice(),tot,cur:-1,msg:`Sorted the ${L.length} edges ${alg==='kmin'?'from lightest to heaviest':'from heaviest to lightest'}. Every node starts as its own component.`});
    for(let i=0;i<L.length&&cnt<5;i++){const [a,b,w]=L[i];if(f(a)!==f(b)){link[f(a)]=f(b);st[i]='add';tot+=w;cnt++;S.push({L,st:st.slice(),tot,cur:i,msg:`Edge ${a}–${b} (weight ${w}) joins two different components: <b>add it</b>. Total ${tot}.`+(cnt===5?` That's n − 1 = 5 edges: the ${alg==='kmin'?'minimum':'maximum'} spanning tree weighs <b>${tot}</b>.`:'')});}
      else{st[i]='skip';S.push({L,st:st.slice(),tot,cur:i,msg:`Edge ${a}–${b} (weight ${w}): ${a} and ${b} are already connected, so it would close a cycle. <b>Skip it.</b>`});}}}
  else{const inT=[1],used=[];let tot=0;S.push({inT:inT.slice(),used:[],tot,cand:[],msg:'Start the tree at node 1.'});
    while(inT.length<6){const cand=E.filter(([a,b])=>inT.includes(a)!==inT.includes(b));cand.sort((x,y)=>x[2]-y[2]||Math.max(...[x[0],x[1]].filter(v=>!inT.includes(v)))-Math.max(...[y[0],y[1]].filter(v=>!inT.includes(v))));
      const [a,b,w]=cand[0],nw=inT.includes(a)?b:a;inT.push(nw);used.push(key(a,b));tot+=w;
      S.push({inT:inT.slice(),used:used.slice(),tot,cand:cand.map(([x,y])=>key(x,y)),msg:`The cheapest edge leaving the tree is ${a}–${b} (weight ${w}): add node <b>${nw}</b>. Total ${tot}.`+(inT.length===6?' All nodes are in: weight <b>20</b>.':'')});}}
  k=0;};
const draw=()=>{const s=S[k];let edges,nodes,extra='';
  if(alg!=='prim'){const stOf={};s.L.forEach((e,i)=>stOf[key(e[0],e[1])]=s.st[i]);
    edges=E.map(([a,b,w])=>({a:String(a),b:String(b),label:String(w),cls:stOf[key(a,b)]==='add'?'r':stOf[key(a,b)]==='skip'?'g':'',lo:a===1&&b===2||a===2&&b===5?-14:14}));
    nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19}));
    extra+=`<text class="el m" x="640" y="26">sorted edges</text>`;
    s.L.forEach(([a,b,w],i)=>{const y=50+i*28,st=s.st[i];extra+=`<text class="el ${st==='add'?'r':st==='skip'?'m':''}" x="640" y="${y}" ${i===s.cur?'style="font-weight:700"':''}>${i===s.cur?'▸ ':''}${a}–${b}  ·  ${w}${st==='add'?'  ✓':st==='skip'?'  skip':''}</text>`;});
    extra+=`<text class="nl" x="640" y="${60+8*28}">total ${s.tot}</text>`;}
  else{edges=E.map(([a,b,w])=>({a:String(a),b:String(b),label:String(w),cls:s.used.includes(key(a,b))?'r':'',lo:a===1&&b===2||a===2&&b===5?-14:14}));
    nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:s.inT.includes(+id)?'b':''}));
    extra+=`<text class="el m" x="640" y="26">in the tree</text>`+s.inT.map((v,i)=>`<text class="el b" x="640" y="${50+i*28}">node ${v}</text>`).join('')+`<text class="nl" x="640" y="${60+8*28}">total ${s.tot}</text>`;}
  drawGraph('c15-mst',{w:780,h:300,r:19,nodes,edges,extra});dash('c15-mst','g');
  document.getElementById('c15-log').innerHTML=s.msg;document.getElementById('c15-step').disabled=k>=S.length-1;};
document.getElementById('c15-step').addEventListener('click',()=>{if(k<S.length-1)k++;draw();});
document.getElementById('c15-reset').addEventListener('click',()=>{k=0;draw();});
document.querySelectorAll('[data-c15a]').forEach(b=>b.addEventListener('click',()=>{alg=b.dataset.c15a;document.querySelectorAll('[data-c15a]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));build();draw();}));
build();draw();
}

/* Figure 2: three spanning trees */
{
const trees=[['any spanning tree: 22',['1-2','1-5','3-4','3-6','5-6']],['minimum: 20',['5-6','1-2','3-6','1-5','4-6']],['maximum: 32',['3-4','4-6','2-5','1-5','2-3']]];
const nodes=[],edges=[],notes=[];
trees.forEach(([t,set],g)=>{const ox=g*255,sc=.4;
  for(const id in P)nodes.push({id:id+'_'+g,x:30+ox+P[id][0]*sc,y:30+P[id][1]*sc,label:id,r:14,cls:''});
  E.forEach(([a,b,w])=>{const on=set.includes(key(a,b));edges.push({a:a+'_'+g,b:b+'_'+g,label:on?String(w):'',cls:on?(g?'r':'b'):'g',lo:12});});
  notes.push({x:30+ox+320*sc,y:160,text:t,r:g>0,c:g?undefined:'b'});});
drawGraph('c15-three',{w:780,h:176,r:14,nodes,edges,notes});
}

/* Figure 3: exchange argument */
{
const before=['1-2','2-5','2-3','3-6','4-6'];const nodes=[],edges=[];
[0,1].forEach(g=>{const ox=g*380,sc=.55;for(const id in P)nodes.push({id:id+'_'+g,x:30+ox+P[id][0]*sc,y:24+P[id][1]*sc,label:id,r:16});
  E.forEach(([a,b,w])=>{const k2=key(a,b);let cls='g',lab='';if(before.includes(k2)){cls='';lab=String(w);}
    if(g&&k2==='5-6'){cls='b';lab='2';}if(g&&k2==='2-5'){cls='r';lab='6';}edges.push({a:a+'_'+g,b:b+'_'+g,label:lab,cls,lo:12});});});
drawGraph('c15-swap',{w:760,h:210,r:16,nodes,edges,notes:[{x:200,y:200,text:'a spanning tree without 5–6: weight 24',c:'m'},{x:580,y:200,text:'+ 5–6 (2), − 2–5 (6): weight 20',r:1}],
 extra:`<line x1="370" y1="10" x2="370" y2="180" stroke="var(--line)"/>`});
dash('c15-swap','r');
}

/* Figure 4: union-find */
{
const init={1:4,2:2,3:2,4:4,5:5,6:3,7:4,8:2},initSz={2:4,4:3,5:1};let link,sz,hi=[],newL=null;
const reset=()=>{link={...init};sz={1:1,3:1,6:1,7:1,8:1,...initSz};hi=[];newL=null;draw('Three sets: {1, 4, 7} with representative 4, {5}, and {2, 3, 6, 8} with representative 2.');};
const find=x=>{const ch=[x];while(link[x]!==x){x=link[x];ch.push(x);}return ch;};
const draw=msg=>{const kids={};for(let v=1;v<=8;v++)kids[v]=[];for(let v=1;v<=8;v++)if(link[v]!==v)kids[link[v]].push(v);
  const roots=[];for(let v=1;v<=8;v++)if(link[v]===v)roots.push(v);
  let slot=0;const pos={},nodes=[],edges=[];
  const lay=(v,d)=>{if(!kids[v].length){pos[v]=[50+slot*80,52+d*66];slot++;}else{kids[v].forEach(u=>lay(u,d+1));const xs=kids[v].map(u=>pos[u][0]);pos[v]=[(Math.min(...xs)+Math.max(...xs))/2,52+d*66];}};
  roots.forEach(r=>{lay(r,0);slot+=.4;});
  let maxD=0;for(let v=1;v<=8;v++){const [x,y]=pos[v];maxD=Math.max(maxD,y);nodes.push({id:String(v),x,y,label:String(v),r:19,cls:hi.includes(v)?'h':link[v]===v?'b':'',sub:link[v]===v?'size '+sz[v]:undefined,sy:-30,sc:'b'});
    if(link[v]!==v)edges.push({a:String(v),b:String(link[v]),dir:1,cls:newL===v?'r':hi.includes(v)&&hi.includes(link[v])?'r':''});}
  drawGraph('c15-uf',{w:Math.max(680,60+slot*80),h:maxD+50,r:19,nodes,edges});
  document.getElementById('c15-ulog').innerHTML=msg;};
const val=id=>Math.max(1,Math.min(8,Math.trunc(+document.getElementById(id).value||1)));
document.getElementById('c15-find').addEventListener('click',()=>{const a=val('c15-ua'),ch=find(a);hi=ch;newL=null;draw(`find(${a}) follows ${ch.join(' → ')}: the representative is <b>${ch[ch.length-1]}</b> (${ch.length-1} step${ch.length===2?'':'s'}).`);});
document.getElementById('c15-unite').addEventListener('click',()=>{const a=val('c15-ua'),b=val('c15-ub');let ra=find(a).pop(),rb=find(b).pop();
  if(ra===rb){hi=[ra];newL=null;draw(`${a} and ${b} already share representative ${ra}: nothing to do.`);return;}
  if(sz[ra]<sz[rb])[ra,rb]=[rb,ra];link[rb]=ra;sz[ra]+=sz[rb];hi=[ra,rb];newL=rb;
  draw(`unite(${a}, ${b}): representatives ${ra} (size ${sz[ra]-sz[rb]}) and ${rb} (size ${sz[rb]}). The smaller one, <b>${rb}</b>, now links to ${ra}; the merged set has size ${sz[ra]}.`);});
document.getElementById('c15-ureset').addEventListener('click',reset);
reset();
}
