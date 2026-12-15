import { drawDiagram, drawSeq, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: polling vs long polling vs WebSocket */
const MSG=[[4,'m1'],[6.5,'m2'],[19,'m3']],END=30,X=t=>90+t*21,YS=70,YC=180;
const sim=pr=>{const ev=[];// {s,e,got:[names],empty}
  if(pr==='poll'){for(let t=0;t<=END;t+=5){const got=MSG.filter(([a])=>a<=t&&a>t-5).map(m=>m[1]);ev.push({s:t,e:t,got});}}
  else if(pr==='long'){let t=0;while(t<END){const nx=MSG.find(([a])=>a>t);if(nx&&nx[0]<=t+10){ev.push({s:t,e:nx[0],got:[nx[1]]});t=nx[0];}else if(t+10<=END){ev.push({s:t,e:t+10,got:[]});t+=10;}else{ev.push({s:t,e:END,open:1,got:[]});break;}}}
  return ev;};
let pr='long';
const pdraw=()=>{
  const o=[arrowDefs('c12p')],svg=document.getElementById('c12-psvg');
  o.push(svgTxt(14,YS+4,'server','nl','start'),svgTxt(14,YC+4,'client','nl','start'));
  o.push(`<line class="ax" x1="${X(0)}" y1="${YS}" x2="${X(END)}" y2="${YS}"/>`,`<line class="ax" x1="${X(0)}" y1="${YC}" x2="${X(END)}" y2="${YC}"/>`,`<line class="ax" x1="${X(0)}" y1="226" x2="${X(END)}" y2="226"/>`);
  for(let t=0;t<=END;t+=5)o.push(`<line class="ax" x1="${X(t)}" y1="222" x2="${X(t)}" y2="230"/>`,svgTxt(X(t),246,t+' s','el m'));
  MSG.forEach(([a,n])=>o.push(`<circle cx="${X(a)}" cy="${YS}" r="5" class="fb"/>`,svgTxt(X(a),YS-14,n,'el b')));
  const up=(x,cls='')=>`<path class="e${cls}" d="M${x},${YC-4} L${x},${YS+8}" marker-end="url(#c12p-a)"/>`;
  const dn=(x,red)=>`<path class="e${red?' r':''}"${red?' data-appearance="dashed-arrow"':''} d="M${x},${YS+8} L${x},${YC-4}" marker-end="url(#c12p-${red?'r':'a'})"/>`;
  let req=0,empty=0;const del=[];
  if(pr==='ws'){
    o.push(up(X(0)-2),dn(X(0)+5),svgTxt(X(0)+10,YC+20,'upgrade','el','start'));
    o.push(`<rect x="${X(0)+14}" y="${YS+14}" width="${X(END)-X(0)-14}" height="${YC-YS-28}" rx="6" class="fo" opacity=".13"/>`,svgTxt((X(1.6)+X(END))/2,(YS+YC)/2+4,'one persistent, two-way WebSocket connection','el'));
    MSG.forEach(([a,n])=>{o.push(dn(X(a)),svgTxt(X(a),YC+20,n,'el'));del.push(0);});req=1;
  }else{
    sim(pr).forEach(ev=>{req++;
      if(pr==='poll'){o.push(up(X(ev.s)-3),dn(X(ev.s)+3,!ev.got.length));}
      else{o.push(up(X(ev.s)+2),`<rect x="${X(ev.s)+4}" y="${YS+12}" width="${Math.max(0,X(ev.e)-X(ev.s)-8)}" height="6" rx="3" class="fg" opacity=".45"/>`);if(!ev.open)o.push(dn(X(ev.e)-2,!ev.got.length));}
      if(ev.got.length){o.push(svgTxt(X(ev.e),YC+20,ev.got.join(','),'el'));ev.got.forEach(n=>del.push(ev.e-MSG.find(m=>m[1]===n)[0]));}
      else if(!ev.open){empty++;}});
    if(pr==='long')o.push(svgTxt(X(23.5),YS+34,'grey bar: request held open','el m'));
  }
  svg.setAttribute('viewBox','0 0 760 262');svg.innerHTML=o.join('');
  const avg=del.reduce((a,b)=>a+b,0)/del.length,mx=Math.max(...del);
  document.getElementById('c12-pstats').innerHTML=`<span><b>${req}</b>${pr==='ws'?'handshake':'HTTP requests'}</span><span><b${empty?' data-appearance="metric-accent"':''}>${empty}</b>empty responses</span><span><b>${avg?avg.toFixed(1)+' s':'0 s'}</b>average delivery delay</span><span><b>${mx?mx+' s':'0 s'}</b>worst delay</span>`;
  document.getElementById('c12-plog').innerHTML={poll:'Seven requests, four of them answered "nothing new". A message waits for the next poll, up to the full interval (m2 waits 3.5 s). Polling faster cuts the delay but multiplies the empty requests.',
    long:'Each request is held open until a message arrives, so delivery is immediate. Quiet periods still end in <b>timeouts</b> (two empty responses) and reconnections, and the server holding the request must be the one that receives the message.',
    ws:'One HTTP request is <b>upgraded</b> to a WebSocket and stays open. The server pushes each message the instant it arrives, with no empty responses and no reconnects, and the client can send over the same connection.'}[pr];
  document.querySelectorAll('#c12-proto [data-pr]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pr===pr)));
};
document.querySelectorAll('#c12-proto [data-pr]').forEach(b=>b.addEventListener('click',()=>{pr=b.dataset.pr;pdraw();}));
pdraw();

/* Figure 2: high-level design */
drawDiagram('c12-hld',{w:780,h:360,
  groups:[{x:200,y:22,w:165,h:190,label:'Stateful'},{x:200,y:236,w:375,h:100,label:'Stateless'}],
  nodes:[{id:'u',kind:'actor',label:'user',x:50,y:180},{id:'cs',label:'Chat servers',x:282,y:70,h:36,hl:1},{id:'ps',label:'Presence servers',x:282,y:180,h:36,hl:1},
    {id:'lb',label:'Load balancer',x:282,y:294,h:36},{id:'api',label:'API servers',x:480,y:294,h:36},{id:'ns',kind:'ext',label:'Notification servers',x:520,y:38,h:34},
    {id:'kv',kind:'store',label:'KV store',x:690,y:180,h:30}],
  edges:[{from:'u',fs:'r',fo:-10,to:'cs',ts:'l',mid:150,label:'ws',seg:2},{from:'u',fs:'r',to:'ps',ts:'l',label:'ws'},{from:'u',fs:'r',fo:10,to:'lb',ts:'l',mid:150,label:'http',seg:2},
    {from:'lb',fs:'r',to:'api',ts:'l'},{from:'cs',fs:'r',fo:-10,to:'ns',ts:'l',mid:400},
    {from:'cs',fs:'r',fo:10,to:'kv',ts:'t'},{from:'ps',fs:'r',to:'kv',ts:'l'},{from:'api',fs:'r',to:'kv',ts:'b'}]});

/* Figure 3: service discovery */
drawSeq('c12-sdq',{w:760,h:270,
  lanes:[{id:'a',label:'user A',x:60},{id:'lb',label:'load balancer',x:200},{id:'api',label:'API servers',x:340},{id:'sd',label:'service discovery',x:510},{id:'c2',label:'chat server 2',x:690}],
  msgs:[{f:'a',t:'lb',y:76,label:'1 log in'},{f:'lb',t:'api',y:110,label:'2 log in'},{f:'api',t:'sd',y:144,label:'best server for A?'},{f:'sd',t:'api',y:178,label:'chat server 2'},
    {f:'api',t:'a',y:212,label:'3 server 2 info'},{f:'a',t:'c2',y:246,label:'4 open WebSocket',r:1}]});

/* Figure 4: message flows */
const one=off=>({w:780,h:320,
  nodes:[{id:'a',kind:'actor',label:'user A',x:50,y:160},{id:'c1',label:'Chat server 1',x:190,y:160,h:36},{id:'id',kind:'ext',label:'ID generator',x:190,y:50,h:34},
    {id:'q',kind:'store',label:'Message sync queue',x:390,y:160,h:30},{id:'kv',kind:'store',label:'KV store',x:390,y:270,h:30},
    {id:'c2',label:'Chat server 2',x:590,y:100,h:36,hl:off?0:1},{id:'pn',label:'PN servers',x:590,y:230,h:36,hl:off?1:0},{id:'b',kind:'actor',label:off?'user B (offline)':'user B',x:725,y:160}],
  edges:[{from:'a',fs:'r',to:'c1',ts:'l',label:'1'},{from:'c1',fs:'t',to:'id',ts:'b',label:'2'},{from:'c1',fs:'r',to:'q',ts:'l',label:'3'},{from:'q',fs:'b',to:'kv',ts:'t',label:'4'},
    {from:'q',fs:'r',fo:-8,to:'c2',ts:'l',mid:490,label:'5a',seg:2,r:off?0:1},{from:'q',fs:'r',fo:8,to:'pn',ts:'l',mid:490,label:'5b',seg:2,r:off?1:0},
    {from:'c2',fs:'r',to:'b',ts:'l',tO:-8,mid:670,label:'6',seg:0,r:off?0:1},{from:'pn',fs:'r',to:'b',ts:'l',tO:8,mid:670,label:'push',seg:0,r:off?1:0}]});
const FL={on:one(0),off:one(1),
 dev:{w:780,h:320,nodes:[{id:'p',label:"A's phone",x:110,y:80,h:36},{id:'l',label:"A's laptop",x:110,y:230,h:36},{id:'c1',label:'Chat server 1',x:360,y:155,h:36},{id:'kv',kind:'store',label:'KV store',x:620,y:155,h:30,hl:1}],
  edges:[{from:'p',fs:'r',to:'c1',ts:'l',tO:-8,mid:240,label:'ws',seg:0},{from:'l',fs:'r',to:'c1',ts:'l',tO:8,mid:240,label:'ws',seg:0},{from:'c1',fs:'r',to:'kv',ts:'l',label:'id > cur_max'}],
  notes:[{x:110,y:118,text:'cur_max_message_id = 653',c:'b'},{x:110,y:268,text:'cur_max_message_id = 842',c:'b'},{x:620,y:200,text:'phone fetches A\'s messages with id > 653',c:'m'},{x:620,y:218,text:'laptop fetches those with id > 842',c:'m'}]},
 grp:{w:780,h:320,nodes:[{id:'a',kind:'actor',label:'user A',x:50,y:160},{id:'c1',label:'Chat server 1',x:190,y:160,h:36},{id:'qb',kind:'store',label:"B's sync queue",x:430,y:80,h:30,hl:1},{id:'qc',kind:'store',label:"C's sync queue",x:430,y:240,h:30,hl:1},
   {id:'b',kind:'actor',label:'user B',x:700,y:80},{id:'c',kind:'actor',label:'user C',x:700,y:240}],
  edges:[{from:'a',fs:'r',to:'c1',ts:'l'},{from:'c1',fs:'r',fo:-8,to:'qb',ts:'l',mid:300,label:'copy',seg:2},{from:'c1',fs:'r',fo:8,to:'qc',ts:'l',mid:300,label:'copy',seg:2},{from:'qb',fs:'r',to:'b',ts:'l',label:'sync'},{from:'qc',fs:'r',to:'c',ts:'l',label:'sync'}],
  notes:[{x:430,y:122,text:'B\'s inbox: messages from all of B\'s chats',c:'m'},{x:430,y:300,text:'one copy per member: fine for 100, not for 100,000',r:1}]}};
const FLOG={on:'B is online: after the message is numbered (2), queued (3) and stored (4), it goes to <b>chat server 2</b>, which holds B\'s WebSocket (5a, 6).',
  off:'B is offline: the message is still numbered, queued and <b>stored</b>, but instead of a chat server the <b>push notification servers</b> alert B (5b). B sees it in their history on returning.',
  dev:'Each device remembers the highest message ID it has. The phone, further behind, fetches everything above 653; the laptop only what\'s above 842. No device needs to know about the other.',
  grp:'A\'s message is copied into <b>each member\'s sync queue</b>, so B and C only ever check their own inbox. Cheap for groups of up to 100; WeChat uses the same idea with a 500-member cap.'};
const fdraw=fl=>{drawDiagram('c12-fsvg',FL[fl]);document.getElementById('c12-flog').innerHTML=FLOG[fl];
  document.querySelectorAll('#c12-flow [data-fl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===fl)));};
document.querySelectorAll('#c12-flow [data-fl]').forEach(b=>b.addEventListener('click',()=>fdraw(b.dataset.fl)));
fdraw('on');

/* Figure 5: heartbeat presence */
const HP={tunnel:{gaps:[[12,19],[27,31],[38,42]]},gone:{gaps:[[17,60]]},logout:{gaps:[[25,60]],lo:25}};
const T=60,HX=t=>150+t*9.6,TO=30;
let hp='tunnel';
const hdraw=()=>{
  const p=HP[hp],conn=t=>!p.gaps.some(([a,b])=>t>=a&&t<b),hbs=[];for(let t=0;t<T;t+=5)if(conn(t))hbs.push(t);
  const hbOn=t=>(p.lo===undefined||t<p.lo)&&hbs.some(h=>h<=t&&t-h<TO);
  const segs=f=>{const s=[];for(let t=0;t<T;t+=0.5){const v=f(t);if(s.length&&s[s.length-1].v===v)s[s.length-1].b=t+0.5;else s.push({a:t,b:t+0.5,v});}return s;};
  const o=[],rows=[['connection',40],['heartbeats',88],['naive status',140],['heartbeat status',192]];
  rows.forEach(([n,y])=>o.push(svgTxt(14,y+4,n,'el','start')));
  segs(conn).forEach(s=>o.push(`<rect x="${HX(s.a)}" y="31" width="${HX(s.b)-HX(s.a)}" height="18" class="${s.v?'fo':'fr'}" opacity="${s.v?.35:.5}"/>`));
  o.push(`<line class="ax" x1="${HX(0)}" y1="88" x2="${HX(T)}" y2="88"/>`);
  hbs.forEach(h=>o.push(`<line x1="${HX(h)}" y1="78" x2="${HX(h)}" y2="98" stroke="var(--ink)" stroke-width="2.5"/>`));
  const chg={};
  [['naive',conn,131],['hb',hbOn,183]].forEach(([k,f,y])=>{const s=segs(f);chg[k]=s.length-1;s.forEach(g=>{const w=HX(g.b)-HX(g.a);
    o.push(`<rect x="${HX(g.a)}" y="${y}" width="${w}" height="18" class="${g.v?'fo':'fm'}" opacity="${g.v?.55:.8}"/>`);if(w>=70)o.push(svgTxt(HX(g.a)+w/2,y+13,g.v?'online':'offline','el'));});});
  if(p.lo!==undefined)o.push(svgTxt(HX(p.lo)+4,22,'logs out','el r','start'));
  o.push(`<line class="ax" x1="${HX(0)}" y1="226" x2="${HX(T)}" y2="226"/>`);
  for(let t=0;t<=T;t+=10)o.push(`<line class="ax" x1="${HX(t)}" y1="222" x2="${HX(t)}" y2="230"/>`,svgTxt(HX(t),246,t+' s','el m'));
  const svg=document.getElementById('c12-hsvg');svg.setAttribute('viewBox','0 0 760 258');svg.innerHTML=o.join('');
  const lastHb=hbs[hbs.length-1];
  document.getElementById('c12-hlog').innerHTML={
    tunnel:`The connection drops three times for a few seconds. The naive indicator <b>changes ${chg.naive} times</b>; with heartbeats no gap reaches 30 seconds, so it changes <b>${chg.hb} times</b> and the user simply stays online.`,
    gone:`The connection is lost for good at 17 s. The naive indicator goes offline at once; with heartbeats the user stays online until 30 seconds after the last heartbeat (at ${lastHb} s), so offline at <b>${lastHb+TO} s</b>.`,
    logout:'An explicit logout goes through the logout flow and sets the status to offline in the key-value store <b>immediately</b>, so both indicators change at 25 s.'}[hp];
  document.querySelectorAll('#c12-hb [data-hp]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.hp===hp)));
};
document.querySelectorAll('#c12-hb [data-hp]').forEach(b=>b.addEventListener('click',()=>{hp=b.dataset.hp;hdraw();}));
hdraw();

/* Figure 6: status fanout via pub/sub */
drawDiagram('c12-pub',{w:760,h:300,
  nodes:[{id:'a',kind:'actor',label:'user A',x:50,y:150},{id:'ps',label:'Presence servers',x:210,y:150,h:36,hl:1},
    {id:'ab',kind:'store',label:'channel A-B',x:440,y:60,h:30},{id:'ac',kind:'store',label:'channel A-C',x:440,y:150,h:30},{id:'ad',kind:'store',label:'channel A-D',x:440,y:240,h:30},
    {id:'b',kind:'actor',label:'user B',x:670,y:60},{id:'c',kind:'actor',label:'user C',x:670,y:150},{id:'d',kind:'actor',label:'user D',x:670,y:240}],
  edges:[{from:'a',fs:'r',to:'ps',ts:'l',label:'status'},{from:'ps',fs:'r',fo:-8,to:'ab',ts:'l',mid:330},{from:'ps',fs:'r',to:'ac',ts:'l',label:'publish'},{from:'ps',fs:'r',fo:8,to:'ad',ts:'l',mid:330},
    {from:'ab',fs:'r',to:'b',ts:'l'},{from:'ac',fs:'r',to:'c',ts:'l',label:'subscribed'},{from:'ad',fs:'r',to:'d',ts:'l'}]});
