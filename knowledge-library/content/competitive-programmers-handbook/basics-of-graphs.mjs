import { drawGraph } from '../figures.js';

/* Figure 1: weighted shortest path */
{
const N=(id,x,y)=>({id,x,y,label:String(id),r:19});
const red=new Set(['1-3','3-4','4-5']);
const E=[[1,2,5],[1,3,1],[2,5,7],[3,4,3],[4,5,7],[2,4,6]];
drawGraph('c11-hero',{w:680,h:300,r:19,nodes:[N(1,100,140),N(2,300,50),N(3,300,230),N(4,520,230),N(5,520,50)].map(n=>({...n,cls:[1,3,4,5].includes(n.id)?'h':''})),
 edges:E.map(([a,b,w])=>({a,b,label:String(w),cls:red.has(a+'-'+b)?'r':'',lo:(a===1&&b===2)||(a===2&&b===4)?-14:14})),
 notes:[{x:40,y:288,text:'1 → 2 → 5: 5 + 7 = 12',a:'start',c:'m'},{x:640,y:288,text:'1 → 3 → 4 → 5: 1 + 3 + 7 = 11 (shortest)',a:'end',r:1}]});
}

/* Figure 2: kinds of graph */
{
const n=(id,x,y,label)=>({id,x,y,label:label??String(id).replace(/[a-z]/g,''),r:15});
const nodes=[n('1a',40,60),n('2a',110,60),n('3a',75,130),n('4a',170,60),n('5a',240,60),n('6a',170,130),n('7a',240,130),n('8a',300,95),
 n('1b',440,40),n('2b',385,100),n('3b',500,100),n('4b',350,165),n('5b',420,165),
 n('1c',590,50),n('2c',690,50),n('5c',735,140),n('3c',590,150),n('4c',670,165)];
const e=(a,b,dir)=>({a,b,dir});
drawGraph('c11-kinds',{w:760,h:222,r:15,nodes,
 edges:[e('1a','2a'),e('2a','3a'),e('1a','3a'),e('4a','5a'),e('4a','6a'),e('5a','7a'),e('6a','7a'),
  e('1b','2b'),e('1b','3b'),e('2b','4b'),e('2b','5b'),
  e('3c','1c',1),e('1c','2c',1),e('2c','5c',1),e('3c','4c',1),e('4c','5c',1)],
 notes:[{x:170,y:210,text:'three components'},{x:425,y:210,text:'a tree: 5 nodes, 4 edges'},{x:660,y:210,text:'directed: no way back to 3'}],
 extra:`<line x1="335" y1="10" x2="335" y2="190" stroke="var(--line)"/><line x1="550" y1="10" x2="550" y2="190" stroke="var(--line)"/>`});
}

/* Figure 3: two-colouring */
{
let extra=false;const btn=document.getElementById('c11-odd');
const P={1:[340,40],2:[440,95],3:[440,195],4:[340,250],5:[240,195],6:[240,95]};
const draw=()=>{const E=[[1,2],[2,3],[3,4],[4,5],[5,6],[6,1]];if(extra)E.push([2,4]);
  const adj={};for(let i=1;i<=6;i++)adj[i]=[];E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);});
  const col={1:0},q=[1];while(q.length){const v=q.shift();for(const u of adj[v])if(col[u]===undefined){col[u]=1-col[v];q.push(u);}}
  const bad=E.filter(([a,b])=>col[a]===col[b]);
  const nodes=Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19,cls:col[id]?'':'b'}));
  drawGraph('c11-bip',{w:680,h:290,r:19,nodes,edges:E.map(([a,b])=>({a:String(a),b:String(b),cls:bad.some(([p,q])=>p===a&&q===b)?'r':''})),
    notes:[{x:560,y:120,text:'colour A',a:'start',c:'b'},{x:560,y:150,text:'colour B',a:'start'}],
    extra:`<circle cx="540" cy="116" r="9" class="gn b"/><circle cx="540" cy="146" r="9" class="gn" data-appearance="fill-indigo-soft"/>`});
  document.querySelectorAll('#c11-bip circle.gn:not(.b)').forEach(c=>c.style.fill='var(--olive-soft)');
  document.getElementById('c11-blog').innerHTML=bad.length?`<b>Not bipartite.</b> Edge ${bad[0][0]}–${bad[0][1]} joins two nodes of the same colour: it closes the odd cycle 2 → 3 → 4 → 2.`:'Bipartite: every edge joins a colour A node to a colour B node. The only cycle has 6 edges, an even number.';
  btn.setAttribute('aria-pressed',String(extra));btn.textContent=extra?'Remove edge 2–4':'Add edge 2–4';};
btn.addEventListener('click',()=>{extra=!extra;draw();});draw();
}

/* Figure 4: representations */
{
let dir=true,wt=true;const bd=document.getElementById('c11-dirb'),bw=document.getElementById('c11-wb');
const E=[[1,2,5],[2,3,7],[2,4,6],[3,4,5],[4,1,2]];
const P={1:[160,50],2:[400,50],3:[400,190],4:[160,190]};
const draw=()=>{
  drawGraph('c11-rg',{w:680,h:240,r:19,nodes:Object.entries(P).map(([id,[x,y]])=>({id,x,y,label:id,r:19})),
    edges:E.map(([a,b,w])=>({a:String(a),b:String(b),dir:dir,label:wt?String(w):'',lo:a===2&&b===4?-14:14}))});
  const adj={1:[],2:[],3:[],4:[]},M=[...Array(5)].map(()=>Array(5).fill(0));
  E.forEach(([a,b,w])=>{const v=wt?w:1;adj[a].push(wt?`{${b},${w}}`:b);M[a][b]=v;if(!dir){adj[b].push(wt?`{${a},${w}}`:a);M[b][a]=v;}});
  const box=(t,h)=>`<div data-appearance="representation"><div data-appearance="representation-title">${t}</div>${h}</div>`;
  const lists=[1,2,3,4].map(i=>`adj[${i}] = ${adj[i].join(', ')||'—'}`).join('<br>');
  const mat=`<table data-appearance="matrix">`+`<tr><td></td>${[1,2,3,4].map(j=>`<td data-appearance="matrix-heading">${j}</td>`).join('')}</tr>`+[1,2,3,4].map(i=>`<tr><td data-appearance="matrix-row-label">${i}</td>${[1,2,3,4].map(j=>`<td data-appearance="matrix-entry ${M[i][j]?'matrix-selected':''}">${M[i][j]}</td>`).join('')}</tr>`).join('')+'</table>';
  const el=E.map(([a,b,w])=>wt?`(${a}, ${b}, ${w})`:`(${a}, ${b})`).join('<br>');
  document.getElementById('c11-reps').innerHTML=box('Adjacency lists',lists)+box('Adjacency matrix',mat)+box('Edge list',el);
  bd.setAttribute('aria-pressed',String(dir));bw.setAttribute('aria-pressed',String(wt));};
bd.addEventListener('click',()=>{dir=!dir;draw();});bw.addEventListener('click',()=>{wt=!wt;draw();});draw();
}
