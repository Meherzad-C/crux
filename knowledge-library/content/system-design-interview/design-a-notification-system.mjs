import { drawDiagram, drawSeq } from '../figures.js';

/* Figure 1: three design stages */
const adraw=st=>{
  const init=st==='init',fin=st==='final',nodes=[],E=[],notes=[];
  ['Service 1','Service 2','Service N'].forEach((l,i)=>nodes.push({id:'s'+i,label:l,x:80,y:110+i*80,w:100,h:34}));
  nodes.push({id:'ns',label:init?'Notification\nserver':fin?'Notification servers\n(auth, rate limit)':'Notification\nservers',x:250,y:190,h:56,hl:1});
  [0,1,2].forEach(i=>E.push({from:'s'+i,fs:'r',to:'ns',ts:'l',tO:(i-1)*16}));
  const P=['APNs','FCM','SMS service','Email service'];
  P.forEach((l,i)=>nodes.push({id:'p'+i,kind:'ext',label:l,x:735,y:80+i*80,h:34}));
  if(init){P.forEach((l,i)=>E.push({from:'ns',fs:'r',fo:(i-1.5)*10,to:'p'+i,ts:'l',mid:500}));notes.push({x:250,y:250,text:'single point of failure',r:1},{x:250,y:268,text:'DB, cache and processing inside',c:'m'});}
  else{
    nodes.push({id:'c',kind:'store',label:fin?'Cache + templates':'Cache',x:250,y:62,h:28},{id:'db',kind:'store',label:'DB',x:250,y:330,w:80,h:28});
    E.push({from:'ns',fs:'t',to:'c',ts:'b'},{from:'ns',fs:'b',to:'db',ts:'t'});
    ['iOS PN queue','Android PN queue','SMS queue','Email queue'].forEach((l,i)=>{nodes.push({id:'q'+i,kind:'store',label:l,x:450,y:80+i*80,h:28});
      E.push({from:'ns',fs:'r',fo:(i-1.5)*10,to:'q'+i,ts:'l',mid:355});});
    nodes.push({id:'w',label:'Workers',x:605,y:200,w:110,h:60});
    [0,1,2,3].forEach(i=>{E.push({from:'q'+i,fs:'r',to:'w',ts:'l',tO:(i-1.5)*12,mid:535});E.push({from:'w',fs:'r',fo:(i-1.5)*12,to:'p'+i,ts:'l',mid:668});});
    if(fin){nodes.push({id:'log',kind:'store',label:'Notification log',x:605,y:340,h:28,hl:1},{id:'an',kind:'ext',label:'Analytics',x:605,y:60,h:34,hl:1});
      E.push({from:'w',fs:'b',to:'log',ts:'t'},{from:'w',fs:'t',to:'an',ts:'b'});notes.push({x:470,y:396,text:'failed sends go back on their queue and are retried',r:1});}
  }
  drawDiagram('c10-svg',{w:810,h:410,nodes,edges:E,notes});
  document.getElementById('c10-alog').innerHTML={init:'One server builds and sends everything: a <b>single point of failure</b>, hard to scale piece by piece, and a bottleneck at peak times.',
    impr:'Cache and database moved out; notification servers scale horizontally; <b>one queue per channel</b> buffers bursts and isolates provider outages; workers do the sending.',
    final:'Adds <b>authentication and rate limiting</b> at the notification servers, a <b>notification log</b> and retries for reliability, templates in the cache, and <b>analytics</b> events from the workers.'}[st];
  document.querySelectorAll('#c10-arch [data-st]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.st===st)));
};
document.querySelectorAll('#c10-arch [data-st]').forEach(b=>b.addEventListener('click',()=>adraw(b.dataset.st)));
adraw('final');

/* Figure 2: iOS push */
drawDiagram('c10-push',{w:760,h:150,
  nodes:[{id:'p',label:'Provider (your server)',x:130,y:70,h:40},{id:'a',kind:'ext',label:'APNs',x:420,y:70,w:100,h:40,hl:1},{id:'d',label:'iOS device',x:650,y:70,h:40}],
  edges:[{from:'p',fs:'r',to:'a',ts:'l',label:'device token + payload'},{from:'a',fs:'r',to:'d',ts:'l',label:'push'}],
  notes:[{x:420,y:130,text:'Android: the same shape, with Firebase Cloud Messaging',c:'m'}]});

/* Figure 3: delivery scenarios */
const L=[{id:'s',label:'service',x:80},{id:'n',label:'notification server',x:250},{id:'q',label:'queue',x:420},{id:'w',label:'worker',x:560},{id:'p',label:'provider',x:690}];
const SC={
 normal:['Normal',{msgs:[['s','n','send(user 123, template)'],['n','q','enqueue event #42'],['q','w','pull #42'],['w','p','deliver'],['p','w','200 OK']],
   marks:[['n',1,'opted in, under limit'],['w',4,'new event ID'],['w',7,'log: delivered']]},'Settings and rate limit pass, the event is queued, the worker sees a new event ID, delivers it and logs success.'],
 optout:['Opted out',{msgs:[['s','n','send(user 123, template)']],marks:[['n',1,'user opted out of this channel',1]],note:'nothing is sent'},'The settings check runs <b>before</b> anything is queued: the user opted out of this channel, so the notification is dropped.'],
 rate:['Rate limit hit',{msgs:[['s','n','send(user 123, template)']],marks:[['n',1,'limit reached for today',1]],note:'dropped (or deferred)'},'The user has already had their quota of notifications, so this one is held back. Too many notifications make people switch them off entirely.'],
 retry:['Provider fails',{msgs:[['s','n','send(user 123, template)'],['n','q','enqueue event #42'],['q','w','pull #42'],['w','p','deliver'],['p','w','503 unavailable',1],['w','q','re-queue (attempt 2)',1],['q','w','pull #42'],['w','p','deliver'],['p','w','200 OK']],
   marks:[['w',10,'log: delivered after 1 retry']]},'The provider fails, so the worker puts the event back on its queue. The retry succeeds. After a set number of failed attempts, developers would be alerted.'],
 dup:['Duplicate event',{msgs:[['s','n','send(user 123, template)'],['n','q','enqueue event #42'],['q','w','pull #42'],['w','p','deliver'],['p','w','200 OK'],['q','w','pull #42 again',1]],
   marks:[['w',7,'event #42 already seen: discard',1]]},'The queue hands the same event over twice (it happens in distributed systems). The worker checks the event ID, finds it already processed, and discards it.']};
let sc='retry';
document.getElementById('c10-scb').innerHTML=Object.entries(SC).map(([k,[t]])=>`<button class="btn" data-sc="${k}">${t}</button>`).join('');
const sdraw=()=>{const [,d,log]=SC[sc];let y=76;const msgs=[],marks=[];const rows=d.msgs.length+d.marks.length;
  const seq=[];d.msgs.forEach((m,i)=>seq.push(['m',i,m]));d.marks.forEach(k=>seq.splice(Math.min(k[1],seq.length),0,['k',0,k]));
  seq.forEach(([t,,v])=>{if(t==='m'){msgs.push({f:v[0],t:v[1],y,label:v[2],r:v[3]?1:0});y+=34;}else{marks.push({lane:v[0],y:y+2,text:v[2],r:v[3]?1:0});y+=38;}});
  drawSeq('c10-trace',{w:760,h:y+(d.note?30:10),lanes:L,msgs,marks,notes:d.note?[{x:380,y:y+16,text:d.note,r:1}]:[]});
  document.getElementById('c10-slog').innerHTML=log;
  document.querySelectorAll('#c10-scb button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sc===sc)));};
document.querySelectorAll('#c10-scb button').forEach(b=>b.addEventListener('click',()=>{sc=b.dataset.sc;sdraw();}));
sdraw();

/* Figure 4: lifecycle events */
drawDiagram('c10-events',{w:760,h:230,
  nodes:[{id:'a',label:'start',x:70,y:70,w:80,h:34},{id:'b',label:'pending',x:210,y:70,w:90,h:34},{id:'c',label:'sent',x:350,y:70,w:80,h:34},{id:'d',label:'delivered',x:500,y:70,h:34},
         {id:'e',label:'click',x:670,y:70,w:90,h:34},{id:'f',label:'unsubscribe',x:670,y:180,h:34},{id:'x',label:'error',x:280,y:180,w:90,h:34,hl:1}],
  edges:[{from:'a',fs:'r',to:'b',ts:'l'},{from:'b',fs:'r',to:'c',ts:'l'},{from:'c',fs:'r',to:'d',ts:'l'},{from:'d',fs:'r',to:'e',ts:'l'},{from:'d',fs:'b',to:'f',ts:'l'},
         {from:'b',fs:'b',to:'x',ts:'t',tO:-25,r:1},{from:'c',fs:'b',to:'x',ts:'t',tO:25,r:1}]});
