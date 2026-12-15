import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: scaling stepper */
const ST=[
 ['Single server','Everything (web app, database, cache) runs on one machine. Users find it through DNS and talk to it directly.'],
 ['Separate database','The data tier gets its own server, so the web tier and data tier can be scaled independently.'],
 ['Load balancer','A load balancer with a public IP spreads traffic over several web servers on private IPs. One web server can fail without taking the site down.'],
 ['Database replication','A master takes all writes; slaves copy it and serve reads. Reads scale out, and a slave can be promoted if the master dies.'],
 ['Cache tier','Frequently read data is kept in memory. A hit skips the database entirely; a miss reads the database and fills the cache.'],
 ['CDN','Static files (images, CSS, JavaScript, video) are served by CDN servers near each user instead of by the web servers.'],
 ['Stateless web tier','Session data moves to a shared store, so any web server can handle any request and the web tier can autoscale.'],
 ['Multiple data centres','GeoDNS sends users to the nearest data centre; if one fails, all traffic goes to the other. Data is replicated between them.'],
 ['Message queue and tooling','Slow work goes through a message queue to workers that scale independently; logging, metrics and automation are added.'],
 ['Sharding','The relational data is split into shards by a sharding key, and some non-relational data moves to a NoSQL store.']];
let s=0;
const draw=()=>{
  const nodes=[],E=[],groups=[],notes=[],nw=n=>n===s?1:0;
  nodes.push({id:'u',kind:'actor',label:'',ls:'r',x:380,y:44});notes.push({x:380,y:14,text:'users',c:'m'});
  nodes.push({id:'dns',kind:'ext',label:s>=7?'GeoDNS':'DNS',x:130,y:40,h:34,hl:s===7?1:0});
  E.push({from:'u',fs:'l',to:'dns',ts:'r',label:'resolve'});
  if(s>=5){nodes.push({id:'cdn',kind:'ext',label:'CDN',x:630,y:40,w:90,h:34,hl:nw(5)});E.push({from:'u',fs:'r',to:'cdn',ts:'l',label:'static files'});}
  const wl=s===0?'Web server: app + DB + cache':s===1?'Web server':s<6?'Web servers (2+)':'Web servers (stateless)';
  nodes.push({id:'w',label:wl,x:380,y:210,h:34,hl:s===6||s===2?1:0});
  if(s>=2){nodes.push({id:'lb',label:'Load balancer',x:380,y:112,h:34,hl:nw(2)});E.push({from:'u',fs:'b',to:'lb',ts:'t'},{from:'lb',fs:'b',to:'w',ts:'t'});}
  else E.push({from:'u',fs:'b',to:'w',ts:'t'});
  if(s>=7){groups.push({x:30,y:150,w:700,h:296,label:'Data centre 1 (US-East)'});notes.push({x:724,y:174,text:'data centre 2 (US-West) mirrors this',a:'end',c:'m'});}
  if(s>=1){const dl=s<3?'Database':s<9?'Master DB (writes)':'DB shards 0 to 3';
    nodes.push({id:'db',kind:'store',label:dl,x:380,y:400,h:34,hl:s===1||s===3||s===9?1:0});
    E.push({from:'w',fs:'b',to:'db',ts:'t',label:s>=3&&s<9?'writes':'',ls:'l'});}
  if(s>=3){nodes.push({id:'sl',kind:'store',label:s<9?'Slave DBs (reads)':'NoSQL store',x:620,y:400,h:34,hl:s===3||s===9?1:0});
    E.push({from:'w',fs:'b',fo:40,to:'sl',ts:'t',mid:352,label:s<9?'reads':''});
    if(s<9)E.push({from:'db',fs:'r',to:'sl',ts:'l',label:'replicate'});}
  if(s>=4){nodes.push({id:'c',label:'Cache tier',x:140,y:305,h:34,hl:nw(4)});E.push({from:'w',fs:'b',fo:-40,to:'c',ts:'t'});}
  if(s>=6){nodes.push({id:'ss',label:'Session store (NoSQL)',x:140,y:210,h:34,hl:nw(6)});E.push({from:'w',fs:'l',to:'ss',ts:'r'});}
  if(s>=8){nodes.push({id:'mq',label:'Message queue',x:620,y:210,h:34,hl:1},{id:'wk',label:'Workers',x:620,y:305,h:34,hl:1},{id:'t',kind:'ext',label:'Logging, metrics,\nautomation',x:140,y:400,h:46,hl:nw(8)});
    E.push({from:'w',fs:'r',to:'mq',ts:'l',label:'jobs'},{from:'mq',fs:'b',to:'wk',ts:'t'});if(s>8){nodes.find(n=>n.id==='mq').hl=0;nodes.find(n=>n.id==='wk').hl=0;}}
  drawDiagram('c1-arch',{w:760,h:460,nodes,edges:E.filter(e=>e),groups,notes});
  document.getElementById('c1-stage').textContent=`Step ${s+1} of ${ST.length}: ${ST[s][0]}`;
  document.getElementById('c1-log').innerHTML=ST[s][1];
  document.getElementById('c1-prev').disabled=s===0;document.getElementById('c1-next').disabled=s===ST.length-1;
};
document.getElementById('c1-next').addEventListener('click',()=>{if(s<ST.length-1){s++;draw();}});
document.getElementById('c1-prev').addEventListener('click',()=>{if(s>0){s--;draw();}});
draw();

/* Figure 2: single-server request flow */
drawSeq('c1-req',{w:720,h:250,
  lanes:[{id:'u',label:'browser / app',x:110},{id:'d',label:'DNS',x:370},{id:'w',label:'web server',x:620}],
  msgs:[{f:'u',t:'d',y:80,label:'1. where is api.mysite.com?'},{f:'d',t:'u',y:120,label:'2. 15.125.23.214'},
        {f:'u',t:'w',y:170,label:'3. HTTP request'},{f:'w',t:'u',y:214,label:'4. HTML page or JSON'}]});

/* Figure 3: read-through cache */
drawSeq('c1-cachefig',{w:720,h:290,
  lanes:[{id:'w',label:'web server',x:110},{id:'c',label:'cache',x:370},{id:'d',label:'database',x:620}],
  msgs:[{f:'w',t:'c',y:80,label:'1. get(key)'},{f:'c',t:'w',y:114,label:'2. miss',r:1},{f:'w',t:'d',y:156,label:'3. query'},
        {f:'d',t:'w',y:190,label:'4. rows'},{f:'w',t:'c',y:232,label:'5. set(key, value, expiry)'}],
  notes:[{x:370,y:276,text:'the next request for this key is a hit: the database is not touched'}]});

/* Figure 4: CDN workflow */
drawSeq('c1-cdn',{w:740,h:300,
  lanes:[{id:'o',label:'origin (web / S3)',x:100},{id:'c',label:'CDN server',x:320},{id:'a',label:'user A',x:520},{id:'b',label:'user B',x:670}],
  msgs:[{f:'a',t:'c',y:80,label:'1. GET image.png'},{f:'c',t:'o',y:114,label:'2. not cached: fetch'},{f:'o',t:'c',y:148,label:'3. image + TTL'},
        {f:'c',t:'a',y:182,label:'4. cache it, return'},{f:'b',t:'c',y:224,label:'5. GET image.png'},{f:'c',t:'b',y:258,label:'6. from cache',ls:'b'}],
  notes:[{x:100,y:286,text:'origin not contacted again until the TTL expires',a:'start',c:'m'}]});

/* Figure 5: stateful vs stateless */
drawDiagram('c1-state',{w:760,h:320,
  groups:[{x:12,y:12,w:362,h:296,label:'Stateful'},{x:386,y:12,w:362,h:296,label:'Stateless'}],
  nodes:[
    {id:'a1',kind:'actor',ini:'A',label:'user A',ls:'r',x:70,y:80},{id:'b1',kind:'actor',ini:'B',label:'user B',ls:'r',x:190,y:80},{id:'c1',kind:'actor',ini:'C',label:'user C',ls:'r',x:310,y:80},
    {id:'s1',label:'Server 1\nA\'s session',x:70,y:200,h:48},{id:'s2',label:'Server 2\nB\'s session',x:190,y:200,h:48},{id:'s3',label:'Server 3\nC\'s session',x:310,y:200,h:48},
    {id:'a2',kind:'actor',ini:'A',label:'user A',ls:'r',x:444,y:80},{id:'b2',kind:'actor',ini:'B',label:'user B',ls:'r',x:564,y:80},{id:'c2',kind:'actor',ini:'C',label:'user C',ls:'r',x:684,y:80},
    {id:'t1',label:'Server 1',x:444,y:168,w:96,h:34},{id:'t2',label:'Server 2',x:564,y:168,w:96,h:34},{id:'t3',label:'Server 3',x:684,y:168,w:96,h:34},
    {id:'st',kind:'store',label:'Shared session store',x:564,y:252,h:30}],
  edges:[
    {from:'a1',fs:'b',to:'s1',ts:'t',r:1},{from:'b1',fs:'b',to:'s2',ts:'t',r:1},{from:'c1',fs:'b',to:'s3',ts:'t',r:1},
    {from:'a2',fs:'b',to:'t2',ts:'t',tO:-16,mid:126},{from:'b2',fs:'b',to:'t3',ts:'t',tO:-16,mid:136},{from:'c2',fs:'b',to:'t1',ts:'t',tO:16,mid:116},
    {from:'t1',fs:'b',to:'st',ts:'t',tO:-30},{from:'t2',fs:'b',to:'st',ts:'t'},{from:'t3',fs:'b',to:'st',ts:'t',tO:30}],
  notes:[{x:193,y:270,text:'each user must always reach "their" server',r:1},{x:193,y:290,text:'(sticky sessions)',c:'m'},{x:567,y:296,text:'any server can serve any user',c:'m'}]
});

/* Figure 6: message queue */
drawDiagram('c1-mq',{w:760,h:170,
  nodes:[{id:'w',label:'Web servers',x:120,y:80,h:40},{id:'q',kind:'store',label:'Message queue',x:380,y:80,h:30,hl:1},{id:'k',label:'Photo workers',x:640,y:80,h:40}],
  edges:[{from:'w',fs:'r',to:'q',ts:'l',label:'publish job'},{from:'q',fs:'r',to:'k',ts:'l',label:'consume job'}],
  notes:[{x:120,y:132,text:'producers',c:'m'},{x:640,y:132,text:'consumers\n(add more when the queue grows)',c:'m'},{x:380,y:150,text:'either side can be down without blocking the other',c:'m'}]
});

/* Figure 7: sharding by user_id % N */
const ns=document.getElementById('c1-ns'),nsv=document.getElementById('c1-nsv'),uid=document.getElementById('c1-uid'),celeb=document.getElementById('c1-celeb');
const sdraw=()=>{
  const N=+ns.value;nsv.textContent=N;const U=Math.max(0,Math.floor(+uid.value||0)),hot=celeb.getAttribute('aria-pressed')==='true';
  const svg=document.getElementById('c1-shards'),o=[],W=720,CW=(W-20)/N,H=360;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  for(let k=0;k<N;k++){const x=10+k*CW,isHot=hot&&k===7%N;
    o.push(svgTxt(x+CW/2,22,'shard '+k,isHot?'nl r':'nl'));
    let r=0;for(let id=k;id<24;id+=N){const y=36+r*24;const me=id===U,cel=hot&&id===7;
      o.push(`<rect class="nd${me||cel?' hl':''}" x="${x+6}" y="${y}" width="${CW-12}" height="20" rx="4"/>`);
      o.push(svgTxt(x+CW/2,y+14.5,cel?'user 7 ★':'user '+id,me||cel?'el r':'el'));r++;}
    if(isHot)o.push(svgTxt(x+CW/2,36+Math.ceil(24/N)*24+16,'overloaded',`el r`));}
  o.push(svgTxt(W/2,H-10,'users 0 to 23 shown; shard = user_id % '+N,'el m'));
  svg.innerHTML=o.join('');
  let moved=0;for(let i=0;i<1000;i++)if(i%N!==i%(N+1))moved++;
  document.getElementById('c1-sstats').innerHTML=`<span><b>shard ${U%N}</b>for user ${U.toLocaleString()} (${U} % ${N})</span><span><b>${(moved/10).toFixed(1)}%</b>of 1,000 users move if you go to ${N+1} shards</span>`+(hot?`<span><b data-appearance="metric-accent">shard ${7%N}</b>hot: a celebrity's reads all land here</span>`:'');
};
ns.addEventListener('input',sdraw);uid.addEventListener('input',sdraw);
celeb.addEventListener('click',()=>{celeb.setAttribute('aria-pressed',String(celeb.getAttribute('aria-pressed')!=='true'));sdraw();});
sdraw();
