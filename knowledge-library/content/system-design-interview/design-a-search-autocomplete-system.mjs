import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: interactive trie */
const FREQ={tree:10,true:35,try:29,toy:14,wish:25,win:50},K=2;
const POS={'':[475,0],t:[300,1],w:[650,1],tr:[200,2],to:[410,2],wi:[650,2],tre:[90,3],tru:[200,3],try:[300,3],toy:[410,3],wis:[590,3],win:[710,3],tree:[90,4],true:[200,4],wish:[590,4]};
const IDS=Object.keys(POS),Y=l=>30+l*62;
let tm='cache';
const tdraw=()=>{
  const inp=document.getElementById('c13-q');const raw=inp.value.toLowerCase().replace(/[^a-z]/g,'');if(raw!==inp.value)inp.value=raw;
  let p=raw;const path=[''];for(let i=1;i<=raw.length;i++){const s=raw.slice(0,i);if(POS[s]!==undefined)path.push(s);else break;}
  const found=path[path.length-1]===raw,node=found?raw:null;
  const sub=node===null?[]:IDS.filter(s=>s.startsWith(node)&&s!==node);
  const cands=node===null?[]:IDS.filter(s=>s.startsWith(node)&&FREQ[s]!==undefined).sort((a,b)=>FREQ[b]-FREQ[a]);
  const top=cands.slice(0,K);
  const o=[];
  IDS.forEach(s=>{if(!s)return;const par=s.slice(0,-1),[x,l]=POS[s],[px,pl]=POS[par];const onPath=path.includes(s);
    o.push(`<line class="e${onPath?' r':''}" x1="${px}" y1="${Y(pl)+15}" x2="${x}" y2="${Y(l)-15}"/>`);});
  IDS.forEach(s=>{const [x,l]=POS[s],term=FREQ[s]!==undefined,w=term?78:52,onPath=path.includes(s),inSub=tm==='walk'&&sub.includes(s);
    o.push(`<rect x="${x-w/2}" y="${Y(l)-15}" width="${w}" height="30" rx="6" class="nd${onPath?' hl':''}" data-appearance="${term?'thick-border':''} ${inSub?'prefix-fill':''}"/>`);
    o.push(svgTxt(x,Y(l)+5,s===''?'root':term?`${s}: ${FREQ[s]}`:s,top.includes(s)?'nl r':'nl'));});
  if(tm==='cache'&&node!==null)o.push(svgTxt(16,24,`node "${node||'root'}" caches: `+(top.length?top.map(s=>`${s} ${FREQ[s]}`).join(', '):'nothing'),'el b','start'));
  const svg=document.getElementById('c13-tsvg');svg.setAttribute('viewBox','0 0 760 304');svg.innerHTML=o.join('');
  const visited=tm==='walk'?path.length+sub.length:path.length;
  document.getElementById('c13-tstats').innerHTML=`<span><b>${visited}</b>nodes visited</span><span><b>${tm==='walk'?cands.length:0}</b>candidates sorted</span><span><b>${top.length?top.join(', '):'—'}</b>top ${K} suggestions</span>`;
  document.getElementById('c13-tlog').innerHTML=node===null?`No node for "<b>${raw}</b>": the walk stops at "${path[path.length-1]||'root'}" and nothing is suggested.`
    :tm==='walk'?`Walk ${raw.length} step${raw.length===1?'':'s'} to "${raw||'root'}", then visit all <b>${sub.length}</b> nodes below it (shaded) to collect ${cands.length} quer${cands.length===1?'y':'ies'}, and sort them.${raw?'':' Under the root, that is the whole trie.'}`
    :`Walk ${raw.length} step${raw.length===1?'':'s'} to "${raw||'root'}" and read its <b>cached list</b>. No subtree traversal and no sorting, whatever the trie's size.`;
  document.querySelectorAll('#c13-trie [data-tm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tm===tm)));
};
document.getElementById('c13-q').addEventListener('input',tdraw);
document.querySelectorAll('#c13-trie [data-tm]').forEach(b=>b.addEventListener('click',()=>{tm=b.dataset.tm;tdraw();}));
tdraw();

/* Figure 2: data gathering */
drawDiagram('c13-gsvg',{w:700,h:240,
  nodes:[{id:'l',kind:'store',label:'Analytics logs',x:90,y:60,h:30},{id:'a',label:'Aggregators',x:330,y:60,h:36},{id:'d',kind:'store',label:'Aggregated data',x:570,y:60,h:30},
         {id:'w',label:'Workers',x:570,y:180,h:36},{id:'db',kind:'store',label:'Trie DB',x:330,y:180,h:30},{id:'c',kind:'store',label:'Trie cache',x:90,y:180,h:30,hl:1}],
  edges:[{from:'l',fs:'r',to:'a',ts:'l'},{from:'a',fs:'r',to:'d',ts:'l',label:'weekly'},{from:'d',fs:'b',to:'w',ts:'t'},{from:'w',fs:'l',to:'db',ts:'r',label:'build trie'},{from:'db',fs:'l',to:'c',ts:'r',label:'weekly snapshot'}]});

/* Figure 3: query service */
drawDiagram('c13-qsvg',{w:760,h:250,
  nodes:[{id:'u',kind:'actor',label:'user',x:50,y:80},{id:'lb',label:'Load balancer',x:180,y:80,h:36},{id:'api',label:'API servers',x:330,y:80,h:36},{id:'f',label:'Filter layer',x:480,y:80,h:36,hl:1},
         {id:'c',kind:'store',label:'Trie cache',x:650,y:80,h:30},{id:'db',kind:'store',label:'Trie DB',x:650,y:200,h:30}],
  edges:[{from:'u',fs:'r',to:'lb',ts:'l',label:'1'},{from:'lb',fs:'r',to:'api',ts:'l',label:'2'},{from:'api',fs:'r',to:'f',ts:'l',label:'3'},{from:'f',fs:'r',to:'c',ts:'l'},{from:'db',fs:'t',to:'c',ts:'b',label:'4 refill on miss'}],
  notes:[{x:80,y:150,text:'browser caches results',c:'m'},{x:80,y:168,text:'(max-age=3600)',c:'m'}]});

/* Figure 4: update ripples to ancestors */
const UP=[[['best',35],['bet',29],['bee',20],['be',15],['beer',10]],[['best',35],['beer',30],['bet',29],['bee',20],['be',15]]];
const chain=['b','be','bee','beer'];
const udraw=st=>{const o=[];
  chain.forEach((n,i)=>{const y=36+i*64;const list=UP[st].filter(([q])=>q.startsWith(n));
    if(i)o.push(`<line class="e${st?' r':''}" x1="70" y1="${y-49}" x2="70" y2="${y-15}"/>`);
    o.push(`<rect x="30" y="${y-15}" width="80" height="30" rx="6" class="nd${st?' hl':''}" data-appearance="${n!=='b'?'thick-border':''}"/>`,svgTxt(70,y+5,n,'nl'));
    list.forEach(([q,f],j)=>o.push(svgTxt(150+j*112,y+5,`${q}: ${f}`,st&&q==='beer'?'el r':'el','start')));});
  o.push(svgTxt(30,282,st?'every node from "beer" up to the root rewrites its cached list':'cached top queries at each node, before the update',st?'el r':'el m','start'));
  const s=document.getElementById('c13-usvg');s.setAttribute('viewBox','0 0 760 296');s.innerHTML=o.join('');
  document.querySelectorAll('#c13-up [data-us]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.us===st)));};
document.querySelectorAll('#c13-up [data-us]').forEach(b=>b.addEventListener('click',()=>udraw(+b.dataset.us)));
udraw(0);

/* Figure 5: sharding by first letter */
const L='abcdefghijklmnopqrstuvwxyz'.split(''),W=[5.9,5.6,9.4,6.0,4.0,3.9,3.3,3.9,3.8,1.0,1.0,3.2,5.6,2.3,2.6,7.7,0.5,5.1,11.0,5.0,3.0,1.5,2.7,0.1,0.4,0.3];
const TOT=W.reduce((a,b)=>a+b,0),P=W.map(w=>w/TOT*100);
const naive=n=>{const g=[];for(let i=0;i<n;i++)g.push([Math.round(i*26/n),Math.round((i+1)*26/n)]);return g;};
const smart=n=>{// linear partition minimising the largest shard
  const pre=[0];P.forEach(v=>pre.push(pre[pre.length-1]+v));const S=(a,b)=>pre[b]-pre[a];
  const dp=Array.from({length:n+1},()=>Array(27).fill(Infinity)),cut=Array.from({length:n+1},()=>Array(27).fill(0));dp[0][0]=0;
  for(let k=1;k<=n;k++)for(let j=k;j<=26;j++)for(let i=k-1;i<j;i++){const v=Math.max(dp[k-1][i],S(i,j));if(v<dp[k][j]){dp[k][j]=v;cut[k][j]=i;}}
  const g=[];let j=26;for(let k=n;k>=1;k--){const i=cut[k][j];g.unshift([i,j]);j=i;}return g;};
let sm='naive';
const sdraw=()=>{const n=+document.getElementById('c13-n').value;document.getElementById('c13-nv').textContent=n;
  const G=(sm==='naive'?naive:smart)(n),o=[],X=i=>40+i*27,MX=Math.max(...P),BASE=180;
  G.forEach(([a,b],gi)=>{const share=P.slice(a,b).reduce((s,v)=>s+v,0),big=share>100/n*1.25;
    for(let i=a;i<b;i++){const h=P[i]/MX*140;o.push(`<rect x="${X(i)}" y="${BASE-h}" width="24" height="${h}" rx="3" class="${gi%2?'fb':'fo'}" opacity=".7"/>`);}
    o.push(`<path class="ax" d="M${X(a)+2},218 V224 H${X(b)-5} V218" fill="none"/>`,svgTxt((X(a)+X(b)-3)/2,242,share.toFixed(0)+'%',big?'el r':'el'));});
  L.forEach((c,i)=>o.push(svgTxt(X(i)+12,200,c,'el')));
  o.push(`<line class="ax" x1="36" y1="${BASE}" x2="${X(26)}" y2="${BASE}"/>`);
  const s=document.getElementById('c13-ssvg');s.setAttribute('viewBox','0 0 760 256');s.innerHTML=o.join('');
  const shares=G.map(([a,b])=>P.slice(a,b).reduce((s,v)=>s+v,0)),mx=Math.max(...shares),mn=Math.min(...shares);
  document.getElementById('c13-sstats').innerHTML=`<span><b>${(100/n).toFixed(0)}%</b>ideal share per shard</span><span><b${mx>100/n*1.25?' data-appearance="metric-accent"':''}>${mx.toFixed(0)}%</b>largest shard</span><span><b>${mn.toFixed(0)}%</b>smallest shard</span><span><b>${G.map(([a,b])=>L[a]+(b-a>1?'–'+L[b-1]:'')).join(' · ')}</b>ranges</span>`;
  document.querySelectorAll('#c13-sh [data-sm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sm===sm)));};
document.getElementById('c13-n').addEventListener('input',sdraw);
document.querySelectorAll('#c13-sh [data-sm]').forEach(b=>b.addEventListener('click',()=>{sm=b.dataset.sm;sdraw();}));
sdraw();
