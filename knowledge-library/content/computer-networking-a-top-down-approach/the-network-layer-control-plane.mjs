import { drawDiagram, drawGraph, drawSeq, svgTxt } from '../figures.js';

/* Chapter 5 figures */
{
/* Figure 1: three ASs */
{
const R=(id,x,y,g)=>({id,x,y,w:44,h:30,label:id,hl:g?1:0});
drawDiagram('c5-hier',{w:680,h:300,
 groups:[{x:10,y:14,w:210,h:236,label:'AS1'},{x:235,y:14,w:210,h:236,label:'AS2'},{x:460,y:14,w:210,h:236,label:'AS3'}],
 nodes:[R('1a',60,80),R('1b',60,180),R('1c',170,80,1),R('1d',170,180,1),R('2a',285,80,1),R('2b',285,180),R('2c',395,80,1),R('2d',395,180),
  R('3a',510,80,1),R('3b',620,80),R('3c',620,180),R('3d',510,180,1),{id:'px',x:620,y:224,h:26,kind:'ext',label:'prefix x'}],
 edges:[['1a','r','1c','l'],['1a','b','1b','t'],['1b','r','1d','l'],['1c','b','1d','t'],['2a','r','2c','l'],['2a','b','2b','t'],['2b','r','2d','l'],['2c','b','2d','t'],
  ['3a','r','3b','l'],['3a','b','3d','t'],['3d','r','3c','l'],['3b','b','3c','t'],['3c','b','px','t']].map(([f,fs,t,ts])=>({from:f,fs,to:t,ts,na:1}))
  .concat([{from:'1c',fs:'r',to:'2a',ts:'l',r:1,na:1,label:'AS2 AS3 x'},{from:'2c',fs:'r',to:'3a',ts:'l',r:1,na:1,label:'AS3 x'},
   {from:'1d',fs:'b',to:'3d',ts:'b',r:1,na:1,mid:238,label:'extra link 1d–3d: route "AS3 x"'}]),
 notes:[{x:340,y:278,text:'black: intra-AS links (OSPF) · red: inter-AS links, labelled with the BGP advertisement for x'}]});
}

/* Figure 2: Dijkstra stepper */
{
const P={u:[60,132],v:[200,52],w:[380,52],x:[200,212],y:[380,212],z:[520,132]};
const E=[['u','v',2],['u','x',1],['u','w',5],['v','x',2],['v','w',3],['x','w',3],['x','y',1],['w','y',1],['w','z',5],['y','z',2]];
const c=(a,b)=>{const e=E.find(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a));return e?e[2]:Infinity;};
const pref=['x','y','v','w','z'],others=['v','w','x','y','z'];
const steps=[];{const D={},p={},N=['u'];others.forEach(v=>{D[v]=c('u',v);p[v]=isFinite(D[v])?'u':null;});
  steps.push({N:N.slice(),D:{...D},p:{...p},add:'u'});
  while(N.length<6){const cand=others.filter(v=>!N.includes(v));let m=Math.min(...cand.map(v=>D[v]));const w=pref.find(v=>cand.includes(v)&&D[v]===m);N.push(w);
    cand.filter(v=>v!==w).forEach(v=>{if(D[w]+c(w,v)<D[v]){D[v]=D[w]+c(w,v);p[v]=w;}});steps.push({N:N.slice(),D:{...D},p:{...p},add:w});}}
let k=0;
const draw=()=>{
  const S=steps[k],done=k===steps.length-1;
  const tree=new Set(),tent=new Set();others.forEach(v=>{if(S.p[v]){const key=[v,S.p[v]].sort().join();(S.N.includes(v)?tree:tent).add(key);}});
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,cls:S.N.includes(id)?(id===S.add?'h':'b'):'',sub:id==='u'?'0':isFinite(S.D[id])?`D=${S.D[id]}`:'D=∞',sy:y<100?-30:36,sc:S.N.includes(id)?'r':''}));
  const edges=E.map(([a,b,w])=>{const key=[a,b].sort().join();return {a,b,label:w,cls:tree.has(key)?'r':tent.has(key)?'b':'g',lo:(a==='u'&&b==='w')?-12:13};});
  drawGraph('c5-dij',{w:680,h:448,r:18,nodes,edges});
  const sv=document.getElementById('c5-dij');let o='';
  const cols=[['step',20],['N′',70],['D(v),p(v)',170],['D(w),p(w)',270],['D(x),p(x)',370],['D(y),p(y)',470],['D(z),p(z)',570]];
  cols.forEach(([h,x])=>o+=svgTxt(x,286,h,'nl','start'));
  steps.slice(0,k+1).forEach((s,i)=>{const y=308+i*22;o+=svgTxt(20,y,i,i===k?'el r':'el','start')+svgTxt(70,y,s.N.join(''),i===k?'el r':'el','start');
    others.forEach((v,j)=>{const settledBefore=s.N.includes(v);o+=svgTxt(170+j*100,y,settledBefore?'':(v==='u'?'':(isFinite(s.D[v])?`${s.D[v]},${s.p[v]}`:'∞')),i===k?'el r':'el','start');});});
  if(done){o+=svgTxt(560,26,'u’s forwarding table','nl','start');[['v','(u, v)'],['w','(u, x)'],['x','(u, x)'],['y','(u, x)'],['z','(u, x)']].forEach(([d,l],i)=>o+=svgTxt(570,48+i*20,`${d} → ${l}`,'el','start'));}
  sv.insertAdjacentHTML('beforeend',o);
  document.getElementById('c5-dlog').textContent=k===0?'Initialisation: u knows only its own links (v 2, x 1, w 5). Press “Next step”.':`Step ${k}: add ${S.add} (cost ${S.D[S.add]}) to N′, then relax its neighbours.`+(k===2?' v and y tie at 2; y goes first, as in the book.':'')+(done?' Done: least costs v 2, w 3, x 1, y 2, z 4.':'');
};
document.getElementById('c5-dnext').onclick=()=>{k=k>=steps.length-1?0:k+1;draw();};
document.getElementById('c5-dall').onclick=()=>{k=steps.length-1;draw();};
document.getElementById('c5-dreset').onclick=()=>{k=0;draw();};
k=0;draw();
}

/* Figure 3: distance vector, count to infinity */
{
let sc='bad',pr=false;const prb=document.getElementById('c5-pr');
const sim=()=>{const cxy=sc==='bad'?60:1,cyz=1,cxz=50;let Dy=4,Dz=5,ny='x',nz='y';const seq=[[Dy,Dz]];let quiet=0,turn='y',n=0;
  while(quiet<2&&n<80){n++;
    if(turn==='y'){const adv=pr&&nz==='y'?Infinity:Dz;const a=cxy,b=cyz+adv,v=Math.min(a,b);const nn=a<=b?'x':'z';if(v!==Dy||nn!==ny){Dy=v;ny=nn;quiet=0;}else quiet++;}
    else{const adv=pr&&ny==='z'?Infinity:Dy;const a=cxz,b=cyz+adv,v=Math.min(a,b);const nn=a<=b?'x':'y';if(v!==Dz||nn!==nz){Dz=v;nz=nn;quiet=0;}else quiet++;}
    seq.push([Dy,Dz]);turn=turn==='y'?'z':'y';}
  while(seq.length>1&&seq[seq.length-1][0]===seq[seq.length-2][0]&&seq[seq.length-1][1]===seq[seq.length-2][1])seq.pop();
  return seq;};
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-dv]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.dv===sc?'true':'false'));prb.setAttribute('aria-pressed',pr?'true':'false');
  const seq=sim(),cxy=sc==='bad'?60:1;let o='';
  const G={x:[70,50],y:[70,214],z:[214,132]};
  [['x','y',`4 → ${cxy}`,'r'],['y','z','1',''],['x','z','50','']].forEach(([a,b,l,c])=>{const [x1,y1]=G[a],[x2,y2]=G[b];o+=`<line class="ge ${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    const mx=(x1+x2)/2,my=(y1+y2)/2;o+=svgTxt(a==='x'&&b==='y'?mx-12:mx+14,my+(a==='x'&&b==='z'?-6:a==='y'?14:4),l,c?'el r':'el',a==='x'&&b==='y'?'end':'start');});
  Object.entries(G).forEach(([id,[x,y]])=>o+=`<circle class="gn" cx="${x}" cy="${y}" r="18"/>`+svgTxt(x,y+5,id,'nl'));
  const X0=320,W=330,Y0=230,H=196,n=seq.length-1,X=i=>X0+(n?i/n:0)*W,Y=v=>Y0-v/60*H;
  o+=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  [10,20,30,40,50,60].forEach(v=>o+=svgTxt(X0-6,Y(v)+4,v,'ix','end'));
  const pl=j=>seq.map((s,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(s[j]).toFixed(1)).join('');
  o+=`<path class="e r" d="${pl(0)}"/><path class="e" data-appearance="blue-series" stroke-dasharray="5 3" d="${pl(1)}"/>`;
  o+=svgTxt(X0+8,18,'— y’s cost to x','el r','start')+svgTxt(X0+140,18,'- - z’s cost to x','el b','start');
  o+=svgTxt(X0+W,Y0+18,`${n} update${n===1?'':'s'} →`,'ix','end');
  const sv=document.getElementById('c5-dv');sv.setAttribute('viewBox','0 0 680 252');sv.innerHTML=o;
  const f=seq[n];
  document.getElementById('c5-dvlog').textContent=`${sc==='bad'?'Cost rises to 60':'Cost falls to 1'}${pr?', with poisoned reverse':''}: ${n} updates until quiet. Final costs to x: y ${f[0]}, z ${f[1]}.`+(sc==='bad'&&!pr?' (This simulation counts each node’s update separately; the book counts 44 message exchanges.) Along the way y and z route through each other: a loop that lasts until z’s estimate passes its direct cost of 50.':'');
};
document.querySelectorAll('.chapter-text [data-dv]').forEach(b=>b.onclick=()=>{sc=b.dataset.dv;draw();});prb.onclick=()=>{pr=!pr;draw();};draw();
}

/* Figure 4: BGP route selection at router 1b */
{
let m='bgp',lp=false;const lb=document.getElementById('c5-lp');
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-bs]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.bs===m?'true':'false'));lb.setAttribute('aria-pressed',lp?'true':'false');
  const A={n:'via 2a',path:'AS2 AS3',len:2,cost:2,pref:lp?200:100},B={n:'via 3d',path:'AS3',len:1,cost:3,pref:100};
  const rules=m==='hot'?[['nearest NEXT-HOP (hot potato)',r=>r.cost,'min']]:[['1. highest local preference',r=>r.pref,'max'],['2. shortest AS-PATH',r=>r.len,'min'],['3. nearest NEXT-HOP (hot potato)',r=>r.cost,'min'],['4. BGP identifier tie-break',()=>0,'min']];
  let live=[A,B];const x0=270,cw=190;let o='';
  [[A,x0],[B,x0+cw+14]].forEach(([r,x])=>{o+=`<rect class="nd ce b" x="${x}" y="14" width="${cw}" height="48" rx="4"/>`+svgTxt(x+cw/2,34,`route ${r.n}`,'nl')+svgTxt(x+cw/2,52,`${r.path} · ${r.cost} hops to exit · pref ${r.pref}`,'ix');});
  let decided=null;
  rules.forEach(([name,f,dir],i)=>{const y=80+i*44;o+=svgTxt(14,y+20,name,'el','start');
    if(decided){[[A,x0],[B,x0+cw+14]].forEach(([r,x])=>o+=svgTxt(x+cw/2,y+20,'—','ix'));return;}
    const vals=live.map(f),best=dir==='max'?Math.max(...vals):Math.min(...vals),keep=live.filter(r=>f(r)===best);
    [[A,x0],[B,x0+cw+14]].forEach(([r,x])=>{const was=live.includes(r),k=keep.includes(r);
      o+=`<rect class="nd ce ${!was?'x':k?'':'h'}" x="${x}" y="${y}" width="${cw}" height="30" rx="4"/>`+svgTxt(x+cw/2,y+20,!was?'already out':k?(keep.length===1?'kept: wins':'kept (tie)'):'eliminated',k&&keep.length===1?'nl r':'el');});
    live=keep;if(live.length===1)decided=live[0];});
  const w=decided||live[0];
  const yE=80+rules.length*44+10;o+=svgTxt(14,yE+16,`chosen: route ${w.n} (${w.path})`,'nl r','start');
  const sv=document.getElementById('c5-bgp');sv.setAttribute('viewBox',`0 0 680 ${yE+30}`);sv.innerHTML=o;
  document.getElementById('c5-blog').textContent=m==='hot'?'Hot potato alone: 2a is 2 hops away and 3d is 3, so 1b sends traffic for x through AS2.':lp?'Local preference 200 for the AS2 route settles it at rule 1: policy beats path length.':'Equal local preference, so rule 2 decides: AS-PATH “AS3” (1 AS) beats “AS2 AS3” (2 ASs). BGP takes the direct route via 3d, as the book says.';
};
document.querySelectorAll('.chapter-text [data-bs]').forEach(b=>b.onclick=()=>{m=b.dataset.bs;draw();});lb.onclick=()=>{lp=!lp;if(lp)m='bgp';draw();};draw();
}

/* Figure 5: BGP policy */
drawDiagram('c5-pol',{w:680,h:300,
 nodes:[{id:'A',x:150,y:62,w:64,h:34,label:'A'},{id:'B',x:340,y:62,w:64,h:34,label:'B'},{id:'C',x:530,y:62,w:64,h:34,label:'C'},
  {id:'W',x:150,y:200,w:64,h:34,label:'W'},{id:'X',x:435,y:200,w:64,h:34,label:'X',hl:1},{id:'Y',x:600,y:200,w:64,h:34,label:'Y'}],
 edges:[{from:'A',fs:'r',to:'B',ts:'l',na:1,label:'peer'},{from:'B',fs:'r',to:'C',ts:'l',na:1,label:'peer'},{from:'A',fs:'t',to:'C',ts:'t',na:1,mid:22},
  {from:'W',fs:'t',to:'A',ts:'b'},{from:'X',fs:'t',to:'B',ts:'b',fo:-16},{from:'X',fs:'t',to:'C',ts:'b',fo:16,tO:-14},{from:'Y',fs:'t',to:'C',ts:'b',tO:14}],
 notes:[{x:340,y:250,text:'X is multi-homed: it advertises only “X”, so B and C never route through it',r:1},
  {x:340,y:272,text:'B advertises the path BAW to its customer X, but not to its peer C (no free transit)'},
  {x:340,y:292,text:'arrows point from customer to provider'}]});

/* Figure 6: SDN architecture */
drawDiagram('c5-sdn',{w:680,h:420,
 groups:[{x:80,y:94,w:520,h:136,label:'SDN controller (logically centralized)'}],
 nodes:[{id:'a1',x:170,y:40,h:36,label:'routing (Dijkstra)'},{id:'a2',x:340,y:40,h:36,label:'access control'},{id:'a3',x:510,y:40,h:36,label:'load balancer'},
  {id:'st',x:340,y:148,h:36,label:'state: links, hosts, switches, flow tables'},{id:'cm',x:340,y:202,h:32,label:'communication layer: OpenFlow',hl:1},
  {id:'s1',x:140,y:310,w:52,h:32,label:'s1'},{id:'s2',x:340,y:310,w:52,h:32,label:'s2'},{id:'s3',x:540,y:310,w:52,h:32,label:'s3'},{id:'s4',x:240,y:386,w:52,h:32,label:'s4'}],
 edges:[{from:'a1',fs:'b',to:'st',ts:'t',tO:-110,label:'3, 4, 5'},{from:'a2',fs:'b',to:'st',ts:'t'},{from:'a3',fs:'b',to:'st',ts:'t',tO:110},
  {from:'st',fs:'b',to:'cm',ts:'t',na:1,label:'2'},
  {from:'s1',fs:'t',to:'cm',ts:'b',tO:-80,r:1,label:'1 port-status'},{from:'cm',fs:'b',to:'s2',ts:'t',r:1,label:'6 new flow entries'},
  {from:'s1',fs:'r',to:'s2',ts:'l',r:1,na:1,label:'link fails'},{from:'s2',fs:'r',to:'s3',ts:'l',na:1},{from:'s1',fs:'b',to:'s4',ts:'l',na:1},{from:'s4',fs:'r',to:'s2',ts:'b',na:1}],
 notes:[{x:640,y:92,text:'northbound API',a:'end'},{x:640,y:258,text:'southbound API',a:'end'}]});

/* Figure 7: Traceroute */
drawSeq('c5-trace',{w:680,h:296,
 lanes:[{id:'s',x:70,label:'source'},{id:'r1',x:250,label:'router 1'},{id:'r2',x:420,label:'router 2'},{id:'d',x:600,label:'destination'}],
 msgs:[{f:'s',t:'r1',y:72,label:'UDP probe, TTL 1'},{f:'r1',t:'s',y:106,label:'ICMP 11/0 TTL expired',r:1},
  {f:'s',t:'r2',y:150,label:'UDP probe, TTL 2'},{f:'r2',t:'s',y:184,label:'ICMP 11/0 from router 2',r:1},
  {f:'s',t:'d',y:228,label:'UDP probe, TTL 3, unlikely port'},{f:'d',t:'s',y:262,label:'ICMP 3/3 port unreachable: stop',r:1}]});
}
