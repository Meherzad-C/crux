import { drawDiagram, drawSequence } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);
const sequence = (id, spec) => drawSequence(document.getElementById(id), spec);

diagram('dg121',{w:900,h:320,
  notes:[{x:800,y:24,text:'derived views'},{x:880,y:306,text:'clients read, or subscribe for pushed updates',a:'end'}],
  nodes:[
    {id:'u',kind:'actor',x:50,y:160,label:'users',ls:'b'},
    {id:'sr',kind:'store',x:200,y:160,w:140,h:44,label:'System of\nrecord'},
    {id:'lg',x:410,y:160,w:150,h:44,label:'Ordered event log',hl:1},
    {id:'pr',x:600,y:160,w:170,h:52,label:'Stream / batch\nprocessors'},
    {id:'ix',x:800,y:66,w:140,h:40,label:'Search index'},
    {id:'ca',x:800,y:160,w:140,h:40,label:'Cache'},
    {id:'ml',x:800,y:254,w:140,h:40,label:'ML model'}],
  edges:[
    {from:'u',to:'sr',fs:'r',ts:'l',label:'write'},
    {from:'sr',to:'lg',fs:'r',ts:'l',label:'changes'},
    {from:'lg',to:'pr',fs:'r',ts:'l'},
    {from:'pr',to:'ix',fs:'r',ts:'l',mid:707,r:1},
    {from:'pr',to:'ca',fs:'r',ts:'l',r:1},
    {from:'pr',to:'ml',fs:'r',ts:'l',mid:707,r:1}]
});
sequence('dg122',{w:860,h:345,
  lanes:[{id:'b',x:110,label:'Browser'},{id:'s',x:400,label:'App server'},{id:'d',x:700,label:'Database'}],
  msgs:[
    {f:'b',t:'s',y:80,label:'POST transfer, request ID 0286'},
    {f:'s',t:'d',y:110,label:'INSERT request 0286 + balance updates'},
    {f:'d',t:'s',y:180,label:'ok'},
    {f:'s',t:'b',y:210,label:'response lost on the network',r:1},
    {f:'b',t:'s',y:250,label:'user retries: same request ID 0286'},
    {f:'s',t:'d',y:280,label:'INSERT request 0286'}],
  marks:[{lane:'d',y:145,text:'commit ✓'},{lane:'d',y:316,text:'duplicate ID → rejected',r:1}]
});
diagram('dg123',{w:900,h:300,
  nodes:[
    {id:'c',kind:'actor',x:50,y:150,label:'client',ls:'b'},
    {id:'rq',kind:'store',x:210,y:150,w:160,h:44,label:'Request log\n(by request ID)'},
    {id:'pr',x:420,y:150,w:140,h:52,label:'Processor:\nsplit request',hl:1},
    {id:'db',kind:'store',x:630,y:80,w:170,h:44,label:'Debits\n(by payer)'},
    {id:'cr',kind:'store',x:630,y:220,w:170,h:44,label:'Credits\n(by payee)'},
    {id:'pa',x:820,y:80,w:120,h:52,label:'Payer\naccount'},
    {id:'pb',x:820,y:220,w:120,h:52,label:'Payee\naccount'}],
  edges:[
    {from:'c',to:'rq',fs:'r',ts:'l',label:'id 0286'},
    {from:'rq',to:'pr',fs:'r',ts:'l'},
    {from:'pr',to:'db',fs:'r',ts:'l',mid:518,r:1},
    {from:'pr',to:'cr',fs:'r',ts:'l',mid:518,r:1},
    {from:'db',to:'pa',fs:'r',ts:'l'},
    {from:'cr',to:'pb',fs:'r',ts:'l'}],
  notes:[{x:820,y:132,text:'dedupe by request ID'},{x:820,y:272,text:'dedupe by request ID'},{x:420,y:210,text:'deterministic: same input → same output'}]
});
/* ---- Write path / read path slider ---- */
const $=id=>document.getElementById(id);
const L=[
  ['No index (grep everything)',6,100,'Writes just store documents. Every search scans all of them: the cheapest possible write path, an extremely expensive read path.'],
  ['Full-text index',40,35,'Writes update the index entries for each term in the document. Reads look up each query term and combine the postings lists. The work is shared.'],
  ['Index + cache of popular queries',62,14,'Writes also refresh precomputed results for the most common queries (a materialised view). Popular searches become a lookup; rare ones still use the index.'],
  ['Precompute every possible query',100,3,'Reads would be trivial, but the set of possible queries is effectively infinite, so the write path could never finish. The boundary can’t go this far.']];
const upd=()=>{const l=L[+$('wrS').value];$('wrName').textContent=l[0];$('wrW').style.width=l[1]+'%';$('wrR').style.width=l[2]+'%';$('wrW').textContent=l[1]===100?'∞':'';$('wrTxt').textContent=l[3];};
$('wrS').addEventListener('input',upd);upd();
