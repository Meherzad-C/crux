import { drawDiagram, drawSeq, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: coherence */
drawDiagram('c10-coh',{w:700,h:300,
 nodes:[{id:'c1',x:150,y:40,h:40,label:'CPU 1'},{id:'c2',x:500,y:40,h:40,label:'CPU 2'},
  {id:'k1',x:150,y:125,h:44,label:"cache: A = D′ (new)",hl:1},{id:'k2',x:500,y:125,h:44,label:'cache: A missing'},
  {id:'b',x:325,y:205,h:30,label:'bus (snooped by every cache)',kind:'ext'},
  {id:'m',x:325,y:270,h:40,label:'main memory: A = D (stale)',kind:'store'}],
 edges:[{from:'c1',fs:'b',to:'k1',ts:'t',label:'writes D′'},{from:'c2',fs:'b',to:'k2',ts:'t',label:'reads A'},
  {from:'k1',fs:'b',to:'b',ts:'l',na:1},{from:'k2',fs:'b',to:'b',ts:'r',na:1},{from:'b',fs:'b',to:'m',ts:'t',na:1},
  {from:'m',fs:'r',to:'k2',ts:'b',tO:40,label:'old value D!',r:1}]});

/* Figure 2: list race */
drawSeq('c10-race',{w:680,h:330,
 lanes:[{id:'t1',x:110,label:'thread on CPU 1'},{id:'l',x:340,label:'shared list'},{id:'t2',x:570,label:'thread on CPU 2'}],
 msgs:[{f:'l',t:'t1',y:80,label:'tmp = head (node X)'},{f:'l',t:'t2',y:120,label:'tmp = head (node X)'},
  {f:'t1',t:'l',y:165,label:'head = X->next'},{f:'t2',t:'l',y:205,label:'head = X->next'}],
 marks:[{lane:'t1',y:250,text:'free(X)'},{lane:'t2',y:250,text:'free(X)',r:1},{lane:'l',y:300,text:'double free; X returned twice',r:1}]});

/* Figure 3: queue structures */
{
let o=arrowDefs('c10-qs');
o+=`<text class="nl" x="20" y="20">SQMS: one shared queue</text><text class="nl" x="380" y="20">MQMS: a queue per CPU</text>`;
o+=cellRow(40,40,['A','B','C','D','E'],{w:44,h:30,cls:()=>'b',idx:false})+`<text class="el r" x="270" y="60">one lock</text>`;
[0,1,2,3].forEach(i=>{const x=30+i*70;o+=`<line class="e" x1="${140}" y1="72" x2="${x+28}" y2="128" marker-end="url(#c10-qs-a)"/><rect class="nd" x="${x}" y="130" width="56" height="34" rx="6"/><text class="nl" x="${x+28}" y="152" text-anchor="middle">CPU ${i}</text>`;});
[[['A','C'],0],[['B','D'],1]].forEach(([q,i])=>{const y=44+i*80;o+=cellRow(390,y,q,{w:44,h:30,cls:()=>'b',idx:false});o+=`<line class="e" x1="480" y1="${y+15}" x2="528" y2="${y+15}" marker-end="url(#c10-qs-a)"/><rect class="nd" x="530" y="${y-2}" width="70" height="34" rx="6"/><text class="nl" x="565" y="${y+20}" text-anchor="middle">CPU ${i}</text>`;});
o+=`<path class="e r" d="M412,78 C 380,95 380,110 412,122" fill="none" marker-end="url(#c10-qs-r)"/><text class="el r" x="372" y="104" text-anchor="end">steal</text>`;
o+=`<text class="el m" x="20" y="190">every pick contends for one lock; jobs bounce between CPUs</text><text class="el m" x="380" y="190">no shared lock; jobs stay put unless migrated</text>`;
const sv=document.getElementById('c10-qs');sv.setAttribute('viewBox','0 0 700 200');sv.innerHTML=o;
}

/* Figure 4: schedules */
{
let mode='sq';const S=16;
const gen=()=>{const G=[];
  if(mode==='sq'){const J='ABCDE';for(let c=0;c<4;c++)G.push([]);for(let t=0;t<S;t++)for(let c=0;c<4;c++)G[c].push(J[(4*t+c)%5]);}
  else if(mode==='sqa'){for(let c=0;c<4;c++){G.push([]);for(let t=0;t<S;t++)G[c].push(t>0&&(t-1)%4===c?'E':'ABCD'[c]);}}
  else{const Q=[['A','C'],['B','D']],pos=[0,0];G.push([],[]);let lastSteal=0;
    for(let t=0;t<S;t++){
      if(t===4)Q.forEach(q=>{const i=q.indexOf('C');if(i>=0)q.splice(i,1);});
      if(mode==='mqs'&&t>=4&&(t-4)%4===0){const [s,l]=Q[0].length<Q[1].length?[0,1]:[1,0];if(Q[l].length>Q[s].length){const j=Q[l].shift();Q[s].push(j);lastSteal=t;}}
      for(let c=0;c<2;c++){if(!Q[c].length){G[c].push('');continue;}const k=t%Q[c].length;G[c].push(Q[c][k]);}
    }}
  return G;};
const draw=()=>{const G=gen(),cw=36,x0=80;let o='';
  const cls=v=>({A:'h',B:'b',C:'g',D:'k',E:''})[v]??'g';
  G.forEach((row,c)=>{o+=`<text class="nl" x="${x0-10}" y="${30+c*40+19}" text-anchor="end">CPU ${c}</text>`+cellRow(x0,30+c*40,row.map(v=>v||'idle'),{w:cw,h:30,cls:v=>v==='idle'?'g':cls(v),idx:false});});
  for(let t=0;t<S;t+=4)o+=`<text class="ix" x="${x0+t*cw+cw/2}" y="20" text-anchor="middle">${t}</text>`;
  if(mode==='mq'||mode==='mqs')o+=`<line x1="${x0+4*cw}" y1="24" x2="${x0+4*cw}" y2="${30+G.length*40}" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 3"/><text class="el r" x="${x0+4*cw+6}" y="${30+G.length*40+16}">C finishes</text>`;
  const last={},runs={};let mig=0,idle=0;
  for(let t=0;t<S;t++)G.forEach((row,c)=>{const j=row[t];if(!j){idle++;return;}runs[j]=(runs[j]||0)+1;if(last[j]!==undefined&&last[j]!==c)mig++;last[j]=c;});
  const H=30+G.length*40+(mode.startsWith('mq')?24:8);
  const sv=document.getElementById('c10-grid');sv.setAttribute('viewBox',`0 0 680 ${H}`);sv.innerHTML=o;
  const from=mode.startsWith('mq')?4:0,sh={};for(let t=from;t<S;t++)G.forEach(row=>{if(row[t])sh[row[t]]=(sh[row[t]]||0)+1;});
  const tot=(S-from);
  document.getElementById('c10-log').innerHTML=`Migrations: <b>${mig}</b> · idle CPU slices: <b>${idle}</b> · slices per job${from?' after C finishes':''}: `+Object.keys(sh).sort().map(j=>`${j} ${sh[j]}/${tot}`).join(', ')+'.'+
   ({sq:' Every job hops CPUs each slice: no affinity at all.',sqa:' Only E moves, so A–D keep warm caches (E pays in migrations; rotating the migrant would share that cost).',mq:' No migrations, but A gets twice the CPU of B and D.',mqs:' Occasional steals even out the shares, at the cost of a few migrations.'})[mode];
  document.querySelectorAll('[data-c10m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c10m===mode)));};
document.querySelectorAll('[data-c10m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c10m;draw();}));
draw();
}
