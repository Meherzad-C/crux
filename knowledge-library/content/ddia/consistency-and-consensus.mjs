import { drawDiagram, drawSequence } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);
const sequence = (id, spec) => drawSequence(document.getElementById(id), spec);

diagram('dg91',{w:860,h:330,
  notes:[{x:430,y:26,text:'solve any one fault-tolerantly, and you can build all the others'}],
  nodes:[
    {id:'c',x:430,y:165,w:160,h:52,label:'Consensus\n(majority alive)',hl:1},
    {id:'a',x:150,y:70,h:40,label:'Linearizable compare-and-set'},
    {id:'b',x:150,y:165,h:40,label:'Atomic transaction commit'},
    {id:'e',x:150,y:260,h:40,label:'Membership & failure decisions'},
    {id:'f',x:710,y:70,h:40,label:'Total order broadcast'},
    {id:'g',x:710,y:165,h:40,label:'Locks & leases'},
    {id:'h',x:710,y:260,h:40,label:'Uniqueness constraints'}],
  edges:[
    {from:'c',to:'a',fs:'l',fo:-16,ts:'r',mid:310,na:1},
    {from:'c',to:'b',fs:'l',ts:'r',na:1},
    {from:'c',to:'e',fs:'l',fo:16,ts:'r',mid:310,na:1},
    {from:'c',to:'f',fs:'r',fo:-16,ts:'l',mid:565,na:1},
    {from:'c',to:'g',fs:'r',ts:'l',na:1},
    {from:'c',to:'h',fs:'r',fo:16,ts:'l',mid:565,na:1}]
});

/* ---- Linearizability timeline ---- */
const lin=document.getElementById('linSvg');
const drawLin=bad=>{
  const bar=(x1,x2,y,label,cls)=>`<rect x="${x1}" y="${y-13}" width="${x2-x1}" height="26" rx="5" class="nd${cls?' '+cls:''}"/><text class="el${cls==='hl'?' r':''}" x="${(x1+x2)/2}" y="${y+4.5}" text-anchor="middle">${label}</text>`;
  let s=`<defs><marker id="linA" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--red)"/></marker><marker id="linT" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--muted)"/></marker></defs>`;
  [['Client C',60],['Client A',130],['Client B',200]].forEach(([l,y])=>s+=`<text class="nl" x="20" y="${y+4.5}">${l}</text>`);
  s+=bar(250,640,60,'write(x, 1)');
  s+=`<line x1="360" x2="360" y1="44" y2="76" stroke="var(--red)" stroke-width="3"/><text class="el r" x="360" y="34" text-anchor="middle">value flips 0 → 1</text>`;
  s+=bar(110,230,130,'read → 0');
  s+=bar(380,480,130,'read → 1');
  s+=bar(520,620,200,bad?'read → 0':'read → 1',bad?'hl':'');
  s+=`<path d="M480,144 L480,170 L516,170" fill="none" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#linA)"/>`;
  s+=`<text class="el r" x="470" y="186" text-anchor="end">B starts after A saw 1</text>`;
  s+=`<text class="nl${bad?' r':''}" x="640" y="${204.5}" fill="${bad?'var(--red)':'var(--ink)'}">${bad?'✗ not linearizable':'✓ linearizable'}</text>`;
  s+=`<line x1="110" x2="820" y1="236" y2="236" stroke="var(--muted)" stroke-width="1.25" marker-end="url(#linT)"/><text class="el" x="820" y="228" text-anchor="end">time</text>`;
  lin.innerHTML=s;
  document.getElementById('linOk').setAttribute('aria-pressed',!bad);document.getElementById('linBad').setAttribute('aria-pressed',bad);
};
document.getElementById('linOk').addEventListener('click',()=>drawLin(false));
document.getElementById('linBad').addEventListener('click',()=>drawLin(true));
drawLin(false);

diagram('dg92',{w:860,h:310,
  groups:[{x:16,y:20,w:330,h:276,label:'Datacentre 1'},{x:514,y:20,w:330,h:276,label:'Datacentre 2'}],
  nodes:[
    {id:'L',x:181,y:110,w:130,h:44,label:'Leader'},
    {id:'cut',kind:'ext',x:430,y:110,w:130,h:34,label:'link cut'},
    {id:'F',x:679,y:110,w:130,h:44,label:'Follower',hl:1},
    {id:'c1',kind:'actor',x:181,y:236,label:'clients',ls:'r'},
    {id:'c2',kind:'actor',x:679,y:236,label:'clients',ls:'r'}],
  edges:[
    {from:'L',to:'cut',fs:'r',ts:'l',r:1,label:'replication'},
    {from:'c1',to:'L',fs:'t',ts:'b',label:'reads, writes fine'},
    {from:'c2',to:'F',fs:'t',ts:'b',r:1,label:'wait / error, or stale read'}],
  notes:[{x:430,y:200,text:'consistent or available:'},{x:430,y:218,text:'pick one, for now'}]
});

sequence('dg93',{w:860,h:330,
  lanes:[{id:'A',x:120,label:'Client A'},{id:'N1',x:330,label:'Node 1'},{id:'N2',x:560,label:'Node 2'},{id:'B',x:770,label:'Client B'}],
  marks:[{lane:'N1',y:72,text:'counter = 1'},{lane:'N2',y:72,text:'counter = 4'},{lane:'N1',y:272,text:'counter 1 → 5 → 6',r:1}],
  msgs:[
    {f:'B',t:'N2',y:112,label:'write'},
    {f:'N2',t:'B',y:140,label:'ok, stamped (5, N2)'},
    {f:'A',t:'N2',y:178,label:'read'},
    {f:'N2',t:'A',y:206,label:'value, max seen = 5'},
    {f:'A',t:'N1',y:240,label:'write, max = 5',r:1},
    {f:'N1',t:'A',y:306,label:'ok, stamped (6, N1)'}],
  notes:[{x:665,y:262,text:'(6, N1) > (5, N2)'},{x:665,y:280,text:'later in causality ⇒ larger'}]
});

const tpc=crash=>{
  const base=[{f:'C',t:'D1',y:80,label:'prepare'},{f:'C',t:'D2',y:106,label:'prepare'},{f:'D1',t:'C',y:136,label:'yes'},{f:'D2',t:'C',y:162,label:'yes'}];
  sequence('dg94',{w:860,h:340,
    lanes:[{id:'C',x:150,label:'Coordinator'},{id:'D1',x:450,label:'Database 1'},{id:'D2',x:720,label:'Database 2'}],
    msgs:crash?[...base,{f:'C',t:'D2',y:238,label:'commit'}]:[...base,{f:'C',t:'D1',y:238,label:'commit'},{f:'C',t:'D2',y:264,label:'commit'}],
    marks:crash?[{lane:'C',y:198,text:'decision written to log'},{lane:'C',y:270,text:'coordinator crashes',r:1},{lane:'D2',y:300,text:'committed'},{lane:'D1',y:300,text:'in doubt: holds its locks',r:1}]
               :[{lane:'C',y:198,text:'decision written to log'},{lane:'D1',y:300,text:'committed'},{lane:'D2',y:300,text:'committed'}]
  });
  document.getElementById('tpcOk').setAttribute('aria-pressed',!crash);document.getElementById('tpcCrash').setAttribute('aria-pressed',crash);
};
document.getElementById('tpcOk').addEventListener('click',()=>tpc(false));
document.getElementById('tpcCrash').addEventListener('click',()=>tpc(true));
tpc(false);
