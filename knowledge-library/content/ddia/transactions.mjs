import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

diagram('dg71',{w:860,h:250,
  groups:[{x:10,y:16,w:420,h:222,label:'Interactive transaction'},{x:440,y:16,w:410,h:222,label:'Stored procedure'}],
  nodes:[
    {id:'a',x:90,y:130,w:110,h:150,label:'Application'},
    {id:'d',x:340,y:130,w:110,h:150,label:'Database'},
    {id:'a2',x:530,y:120,w:110,h:60,label:'Application'},
    {id:'d2',x:770,y:120,w:110,h:60,label:'Database'}],
  edges:[
    {from:'a',to:'d',fs:'r',fo:-54,ts:'l',tO:-54,label:'query 1'},
    {from:'d',to:'a',fs:'l',fo:-27,ts:'r',tO:-27,label:'result'},
    {from:'a',to:'d',fs:'r',ts:'l',label:'query 2'},
    {from:'d',to:'a',fs:'l',fo:27,ts:'r',tO:27,label:'result'},
    {from:'a',to:'d',fs:'r',fo:54,ts:'l',tO:54,label:'commit'},
    {from:'a2',to:'d2',fs:'r',fo:-12,ts:'l',tO:-12,r:1,label:'call procedure (all logic)'},
    {from:'d2',to:'a2',fs:'l',fo:12,ts:'r',tO:12,label:'result',ls:'b'}],
  notes:[{x:215,y:226,text:'several network round trips, database idle in between'},{x:645,y:200,text:'one round trip, runs in memory',r:1}]
});

/* ---- Race condition stepper ---- */
const $=id=>document.getElementById(id);
const L=(t,text,db,log,cls)=>({t,text,db,log,cls});
const lostBase=[
  L(1,'BEGIN · read counter → 42',{counter:42},'T1 reads the counter: 42.'),
  L(2,'BEGIN · read counter → 42',{counter:42},"T2 also reads 42. It can't see what T1 is about to do."),
  L(1,'write counter = 43',{counter:42},'T1 computes 42 + 1 and writes 43 (not yet committed).'),
  L(1,'COMMIT ✓',{counter:43},'T1 commits. The counter is now 43.'),
  L(2,'write counter = 43',{counter:43},'T2 computes 42 + 1 from its stale read: also 43.')];
const skewBase=[
  L(1,'BEGIN · count on call → 2',{alice:true,bob:true},"Alice's transaction checks the shift: two doctors on call, so it's safe to leave."),
  L(2,'BEGIN · count on call → 2',{alice:true,bob:true},"Bob's transaction reads the same snapshot: also two."),
  L(1,'UPDATE Alice → off call',{alice:true,bob:true},'Alice takes herself off call (uncommitted).'),
  L(2,'UPDATE Bob → off call',{alice:true,bob:true},'Bob takes himself off call. A different row, so there is no write conflict to detect.'),
  L(1,'COMMIT ✓',{alice:false,bob:true},"Alice's transaction commits.")];
const SC={
  lost:{weak:[...lostBase,L(2,'COMMIT ✓',{counter:43},'Both increments "succeeded", yet the counter went from 42 to 43. One update was silently lost.','bad')],
        ser:[...lostBase,L(2,'COMMIT ✗ aborted',{counter:43},"The database notices that the value T2 read has since been overwritten by a committed transaction, so it aborts T2.",'abort'),
             L(2,'retry: read 43 · write 44 · COMMIT ✓',{counter:44},'The application retries T2, which now reads 43 and writes 44. Both increments count.','good')]},
  skew:{weak:[...skewBase,L(2,'COMMIT ✓',{alice:false,bob:false},'Bob commits too. Zero doctors are on call, so the "at least one" rule is broken, though neither transaction did anything wrong on its own.','bad')],
        ser:[...skewBase,L(2,'COMMIT ✗ aborted',{alice:false,bob:true},"SSI sees that Bob's premise (two on call) was invalidated by Alice's committed write, so it aborts Bob's transaction.",'abort'),
             L(2,'retry: count on call → 1 · refuse ✓',{alice:false,bob:true},'On retry only one doctor is on call, so the app refuses the request. The hospital stays covered.','good')]}
};
let sc='lost',mode='weak',i=0;
const dbView=db=>sc==='lost'?`<div class="kv big"><b>counter</b>${db.counter}</div>`
  :`<div class="kv"><b>Alice</b>${db.alice?'on call':'off call'}</div><div class="kv"><b>Bob</b>${db.bob?'on call':'off call'}</div><div class="kv ${(db.alice||db.bob)?'':'hit'}"><b>on call</b>${(db.alice?1:0)+(db.bob?1:0)}</div>`;
const render=()=>{
  const steps=SC[sc][mode],shown=steps.slice(0,i);
  const lane=t=>shown.map(s=>s.t===t?`<li class="${s.cls||''}">${s.text}</li>`:'<li class="gap"></li>').join('')||'<li class="gap"></li>';
  $('rcT1').innerHTML=lane(1);$('rcT2').innerHTML=lane(2);
  const cur=shown.length?shown[shown.length-1]:null;
  $('rcDB').innerHTML=dbView(cur?cur.db:steps[0].db)+'<small>committed state</small>';
  $('rcLog').textContent=cur?cur.log:'Press "Next step" to run the two transactions in an unlucky interleaving.';
  $('rcLog').className='lsm-log'+(cur&&cur.cls?' '+cur.cls:'');
  $('rcStep').disabled=i>=steps.length;
  [['rcLost',sc==='lost'],['rcSkew',sc==='skew'],['rcWeak',mode==='weak'],['rcSer',mode==='ser']].forEach(([id,on])=>$(id).setAttribute('aria-pressed',on));
};
$('rcStep').addEventListener('click',()=>{i++;render();});
$('rcReset').addEventListener('click',()=>{i=0;render();});
$('rcLost').addEventListener('click',()=>{sc='lost';i=0;render();});
$('rcSkew').addEventListener('click',()=>{sc='skew';i=0;render();});
$('rcWeak').addEventListener('click',()=>{mode='weak';i=Math.min(i,5);render();});
$('rcSer').addEventListener('click',()=>{mode='ser';render();});
render();
