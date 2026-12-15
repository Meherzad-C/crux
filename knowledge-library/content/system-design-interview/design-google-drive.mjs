import { drawDiagram, drawSeq, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: block servers, delta sync, compression */
const NB=10,BS=4,hh=(i,v)=>((((i+1)*2654435761)^(v*0x9e3779b1))>>>0).toString(16).padStart(8,'0').slice(0,4);
let ed=new Set([1,4]),bd=1,bc=1;
const bdraw=()=>{const o=[arrowDefs('c15b')],X=i=>44+i*70,send=bd?[...ed]:[...Array(NB).keys()];
  o.push(svgTxt(44,22,'your device: a 40 MB file in ten 4 MB blocks (click to edit)','el m','start'));
  for(let i=0;i<NB;i++){const e=ed.has(i);
    o.push(`<g data-b="${i}" data-appearance="pointer"><rect x="${X(i)}" y="34" width="62" height="52" rx="6" class="nd${e?' hl':''}" data-appearance="${e?'changed-block':''}"/>`,svgTxt(X(i)+31,56,'block '+(i+1),'el'),svgTxt(X(i)+31,74,hh(i,e?1:0),e?'el r':'el m'),'</g>');}
  o.push(`<rect x="40" y="126" width="700" height="32" rx="6" class="fo" opacity=".16"/>`,svgTxt(390,147,`block servers: ${bc?'compress → ':''}encrypt → upload`,'nl'));
  for(let i=0;i<NB;i++){const cx=X(i)+31,s=send.includes(i),e=ed.has(i);
    if(s)o.push(`<path class="e${e?' r':''}" d="M${cx},88 L${cx},123" marker-end="url(#c15b-${e?'r':'a'})"/>`,`<path class="e${e?' r':''}" d="M${cx},160 L${cx},195" marker-end="url(#c15b-${e?'r':'a'})"/>`);
    o.push(`<rect x="${X(i)}" y="198" width="62" height="44" rx="6" class="${s?'nd':'ex'}"${s?' data-appearance="synced-block"':''}/>`,svgTxt(X(i)+31,224,hh(i,e?1:0),s?'el':'el m'));}
  o.push(svgTxt(44,268,'cloud storage: solid = uploaded this time, dashed = already stored, reused','el m','start'));
  const svg=document.getElementById('c15-bsvg');svg.setAttribute('viewBox','0 0 780 280');svg.innerHTML=o.join('');
  const mb=send.length*BS*(bc?0.5:1);
  document.getElementById('c15-bstats').innerHTML=`<span><b>${ed.size}</b>blocks edited</span><span><b>${send.length}</b>blocks uploaded</span><span><b>${mb%1?mb.toFixed(1):mb} MB</b>sent</span><span><b>${Math.round((1-mb/40)*100)}%</b>saved vs. the whole file uncompressed</span>`;
  document.querySelectorAll('#c15-blk [data-bd]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.bd===bd)));
  document.querySelectorAll('#c15-blk [data-bc]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.bc===bc)));};
document.getElementById('c15-bsvg').addEventListener('click',ev=>{const g=ev.target.closest('[data-b]');if(!g)return;const i=+g.dataset.b;ed.has(i)?ed.delete(i):ed.add(i);bdraw();});
const PRE={two:[1,4],one:[7],all:[...Array(NB).keys()]};
document.querySelectorAll('#c15-blk [data-bp]').forEach(b=>b.addEventListener('click',()=>{ed=new Set(PRE[b.dataset.bp]);bdraw();}));
document.querySelectorAll('#c15-blk [data-bd]').forEach(b=>b.addEventListener('click',()=>{bd=+b.dataset.bd;bdraw();}));
document.querySelectorAll('#c15-blk [data-bc]').forEach(b=>b.addEventListener('click',()=>{bc=+b.dataset.bc;bdraw();}));
bdraw();

/* Figure 2: evolution */
const EV={
 one:{w:780,h:300,nodes:[{id:'u',kind:'actor',label:'user',x:50,y:150},{id:'w',label:'Web server (Apache)',x:240,y:150,h:40,hl:1},{id:'m',kind:'store',label:'MySQL (metadata)',x:480,y:90,h:30},{id:'d',kind:'store',label:'drive/ (1 TB)',x:480,y:210,h:30}],
  edges:[{from:'u',fs:'r',to:'w',ts:'l'},{from:'w',fs:'r',fo:-8,to:'m',ts:'l',mid:380},{from:'w',fs:'r',fo:8,to:'d',ts:'l',mid:380}],notes:[{x:480,y:256,text:'space-full alert: only 10 MB left!',r:1}]},
 shard:{w:780,h:300,nodes:[{id:'u',kind:'actor',label:'user',x:50,y:150},{id:'w',label:'Web server',x:220,y:150,h:40},{id:'m',kind:'store',label:'MySQL (metadata)',x:440,y:36,h:28},
   {id:'s1',kind:'store',label:'Storage server 1',x:440,y:100,h:28,hl:1},{id:'s2',kind:'store',label:'Storage server 2',x:440,y:155,h:28,hl:1},{id:'s3',kind:'store',label:'Storage server 3',x:440,y:210,h:28,hl:1},{id:'s4',kind:'store',label:'Storage server 4',x:440,y:265,h:28,hl:1}],
  edges:[{from:'u',fs:'r',to:'w',ts:'l'},{from:'w',fs:'r',fo:-12,to:'m',ts:'l',mid:320},{from:'w',fs:'r',fo:-4,to:'s1',ts:'l',mid:330},{from:'w',fs:'r',fo:4,to:'s2',ts:'l',mid:340},{from:'w',fs:'r',fo:8,to:'s3',ts:'l',mid:350},{from:'w',fs:'r',fo:12,to:'s4',ts:'l',mid:360}],
  notes:[{x:660,y:150,text:'shard = user_id % 4'},{x:660,y:170,text:'a dead server still loses files',r:1}]},
 s3:{w:780,h:300,nodes:[{id:'u',kind:'actor',label:'user',x:50,y:150},{id:'lb',label:'Load balancer',x:185,y:150,h:36},{id:'w',label:'Web servers',x:345,y:150,h:36},
   {id:'m',kind:'store',label:'Metadata DB',x:540,y:70,h:30},{id:'a',kind:'store',label:'S3, region A',x:540,y:225,h:30,hl:1},{id:'b',kind:'store',label:'S3, region B',x:710,y:225,h:30,hl:1}],
  edges:[{from:'u',fs:'r',to:'lb',ts:'l'},{from:'lb',fs:'r',to:'w',ts:'l'},{from:'w',fs:'r',fo:-8,to:'m',ts:'l',mid:440},{from:'w',fs:'r',fo:8,to:'a',ts:'l',mid:440},{from:'a',fs:'r',to:'b',ts:'l',label:'replicate'}],
  notes:[{x:540,y:112,text:'replicated and sharded',c:'m'},{x:625,y:272,text:'files survive the loss of a region',c:'m'}]}};
const ELOG={one:'One box does everything: web server, MySQL metadata, and files under <code>drive/</code>, one namespace directory per user. Then the disk fills up.',
  shard:'Files are <b>sharded by user ID</b> across storage servers, which ends the space emergency, but losing a server still loses its users\' files.',
  s3:'Files go to <b>Amazon S3</b>, replicated across two regions; a load balancer spreads traffic over web servers; the metadata DB is separate, replicated and sharded.'};
const edraw=k=>{drawDiagram('c15-esvg',EV[k]);document.getElementById('c15-elog').innerHTML=ELOG[k];document.querySelectorAll('#c15-evo [data-ev]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ev===k)));};
document.querySelectorAll('#c15-evo [data-ev]').forEach(b=>b.addEventListener('click',()=>edraw(b.dataset.ev)));
edraw('s3');

/* Figure 3: sync conflict */
drawSeq('c15-conf',{w:760,h:250,lanes:[{id:'a',label:'user 1',x:100},{id:'s',label:'Drive servers',x:380},{id:'b',label:'user 2',x:660}],
  msgs:[{f:'a',t:'s',y:76,label:'update report.doc (arrives first)'},{f:'b',t:'s',y:110,label:'update report.doc'},{f:'s',t:'a',y:144,label:'saved'},{f:'s',t:'b',y:178,label:'sync conflict',r:1}],
  notes:[{x:470,y:212,text:'user 2 sees both copies: merge, or keep one',r:1}]});

/* Figure 4: high-level design */
drawDiagram('c15-hld',{w:780,h:380,
  nodes:[{id:'u',kind:'actor',label:'user',x:50,y:190},{id:'bs',label:'Block servers',x:240,y:70,h:36,hl:1},{id:'cs',kind:'store',label:'Cloud storage',x:450,y:70,h:30},{id:'cold',kind:'store',label:'Cold storage',x:650,y:70,h:30},
    {id:'lb',label:'Load balancer',x:240,y:190,h:36},{id:'api',label:'API servers',x:410,y:190,h:36},{id:'mc',kind:'store',label:'Metadata cache',x:630,y:160,h:28},{id:'md',kind:'store',label:'Metadata DB',x:630,y:225,h:28},
    {id:'n',label:'Notification service',x:410,y:315,h:36,hl:1},{id:'q',kind:'store',label:'Offline backup queue',x:630,y:315,h:30}],
  edges:[{from:'u',fs:'r',fo:-10,to:'bs',ts:'l',mid:130},{from:'bs',fs:'r',to:'cs',ts:'l',label:'blocks'},{from:'cs',fs:'r',to:'cold',ts:'l',label:'inactive'},
    {from:'u',fs:'r',to:'lb',ts:'l'},{from:'lb',fs:'r',to:'api',ts:'l'},{from:'api',fs:'r',fo:-8,to:'mc',ts:'l',mid:520},{from:'api',fs:'r',fo:8,to:'md',ts:'l',mid:520},
    {from:'api',fs:'b',to:'n',ts:'t'},{from:'n',fs:'l',to:'u',ts:'r',tO:10,mid:150,label:'long poll',seg:0},{from:'n',fs:'r',to:'q',ts:'l'}]});

/* Figure 5: schema */
drawDiagram('c15-schema',{w:760,h:260,
  nodes:[{id:'u',label:'user\nusername, email, photo',x:95,y:70,h:46},{id:'d',label:'device\npush_id',x:95,y:195,h:46},{id:'n',label:'namespace\nthe user\'s root directory',x:300,y:70,h:46},
    {id:'f',label:'file\nthe latest version',x:505,y:70,h:46},{id:'v',label:'file_version\nread-only history',x:505,y:195,h:46,hl:1},{id:'b',label:'block\nhash, order',x:690,y:195,w:120,h:46}],
  edges:[{from:'u',fs:'b',to:'d',ts:'t',label:'1 : many'},{from:'u',fs:'r',to:'n',ts:'l'},{from:'n',fs:'r',to:'f',ts:'l'},{from:'f',fs:'b',to:'v',ts:'t',label:'versions'},{from:'v',fs:'r',to:'b',ts:'l',label:'made of'}]});

/* Figure 6: upload / download sequences */
const FS={
 up:{w:780,h:420,lanes:[{id:'c1',label:'client 1',x:50},{id:'bs',label:'block servers',x:160},{id:'cs',label:'cloud storage',x:275},{id:'api',label:'API servers',x:395},{id:'db',label:'metadata DB',x:510},{id:'ns',label:'notification',x:625},{id:'c2',label:'client 2',x:730}],
  msgs:[{f:'c1',t:'api',y:76,label:'1 add file metadata'},{f:'api',t:'db',y:108,label:'2 pending'},{f:'api',t:'ns',y:140,label:'3 notify'},{f:'ns',t:'c2',y:172,label:'4 uploading'},
   {f:'c1',t:'bs',y:220,label:'2.1 file',r:1},{f:'bs',t:'cs',y:252,label:'2.2 blocks',r:1},{f:'cs',t:'api',y:284,label:'2.3 callback',r:1},{f:'api',t:'db',y:316,label:'2.4 uploaded',r:1},{f:'api',t:'ns',y:348,label:'2.5 notify',r:1},{f:'ns',t:'c2',y:380,label:'2.6 uploaded',r:1}],
  notes:[{x:390,y:200,text:'in parallel: the content (orange)',r:1}]},
 down:{w:780,h:390,lanes:[{id:'c2',label:'client 2',x:60},{id:'ns',label:'notification',x:190},{id:'api',label:'API servers',x:330},{id:'db',label:'metadata DB',x:460},{id:'bs',label:'block servers',x:590},{id:'cs',label:'cloud storage',x:715}],
  msgs:[{f:'ns',t:'c2',y:76,label:'1 file changed'},{f:'c2',t:'api',y:110,label:'2 get metadata'},{f:'api',t:'db',y:144,label:'3 query'},{f:'db',t:'api',y:178,label:'4 metadata'},{f:'api',t:'c2',y:212,label:'5 metadata'},
   {f:'c2',t:'bs',y:254,label:'6 download new blocks',r:1},{f:'bs',t:'cs',y:288,label:'7 get blocks',r:1},{f:'cs',t:'bs',y:322,label:'8 blocks',r:1},{f:'bs',t:'c2',y:356,label:'9 blocks to rebuild the file',r:1}]}};
const FLOG={up:'Two requests leave client 1 in parallel: <b>metadata</b> (stored as "pending", client 2 told it\'s coming) and <b>content</b> (blocks to cloud storage; the completion callback flips the status to "uploaded" and client 2 is told again).',
  down:'Client 2 learns of the change from the notification service (or, if it was offline, when it reconnects), gets the <b>metadata</b> through the API servers, then downloads only the <b>new blocks</b> through the block servers.'};
const fdraw=k=>{drawSeq('c15-fsvg',FS[k]);document.getElementById('c15-flog').innerHTML=FLOG[k];document.querySelectorAll('#c15-fl [data-fl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===k)));};
document.querySelectorAll('#c15-fl [data-fl]').forEach(b=>b.addEventListener('click',()=>fdraw(b.dataset.fl)));
fdraw('up');
