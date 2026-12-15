import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 2 figures */
{
/* Figure 1: client-server vs P2P */
{
const P=[[400,80],[510,80],[620,80],[400,190],[510,190],[620,190]];
drawDiagram('c2-arch',{w:680,h:262,
 groups:[{x:10,y:10,w:320,h:240,label:'client-server'},{x:350,y:10,w:320,h:240,label:'peer-to-peer'}],
 nodes:[{id:'s',x:170,y:78,h:44,label:'server\n(always on)',hl:1},
  ...[50,130,210,290].map((x,i)=>({id:'c'+i,x,y:180,kind:'actor',label:'client'})),
  ...P.map(([x,y],i)=>({id:'p'+i,x,y,kind:'actor',label:''}))],
 edges:[...[-36,-12,12,36].map((o,i)=>({from:'c'+i,fs:'t',to:'s',ts:'b',tO:o})),
  {from:'p0',fs:'r',to:'p1',ts:'l',na:1},{from:'p1',fs:'r',to:'p2',ts:'l',na:1},{from:'p3',fs:'r',to:'p4',ts:'l',na:1},{from:'p4',fs:'r',to:'p5',ts:'l',na:1},
  {from:'p0',fs:'b',to:'p3',ts:'t',na:1},{from:'p1',fs:'b',to:'p4',ts:'t',na:1},{from:'p2',fs:'b',to:'p5',ts:'t',na:1}],
 notes:[{x:170,y:238,text:'clients never talk to each other'},{x:510,y:238,text:'each peer both requests and serves'}]});
}

/* Figure 2: HTTP connection strategies */
{
const sn=document.getElementById('c2-hn'),sr=document.getElementById('c2-hr'),sp=document.getElementById('c2-hp');
const draw=()=>{
  const n=+sn.value,r=+sr.value,k=+sp.value;
  document.getElementById('c2-hnv').textContent=n;document.getElementById('c2-hrv').textContent=r+' ms';document.getElementById('c2-hpv').textContent=k;
  const rows=[['non-persistent, one at a time',2*(1+n)],[`non-persistent, ${k} in parallel`,2+2*Math.ceil(n/k)],['persistent, no pipelining',2+n],['persistent, pipelined',2+(n>0?1:0)]];
  const mx=Math.max(...rows.map(x=>x[1])),x0=250,L=300;let o='';
  rows.forEach(([lab,v],i)=>{const y=30+i*50,w=Math.max(4,v/mx*L),best=i===3;
    o+=svgTxt(14,y+20,lab,'el','start');
    o+=`<rect class="${best?'fb':i===0?'fr':'fm'}" x="${x0}" y="${y+6}" width="${w.toFixed(1)}" height="22" rx="3"/>`;
    o+=svgTxt(670,y+22,`${v} RTT = ${(v*r/1000).toFixed(v*r>=10000?1:2)} s`,best?'el b':i===0?'el r':'el','end');});
  o+=svgTxt(x0,232,'each new TCP connection: 1 RTT handshake + 1 RTT request/response','ix','start');
  const sv=document.getElementById('c2-http');sv.setAttribute('viewBox','0 0 680 244');sv.innerHTML=o;
  document.getElementById('c2-hlog').textContent=`Base file plus ${n} object${n===1?'':'s'}, RTT ${r} ms: ${rows.map(x=>x[0]+' '+x[1]+' RTT').join('; ')}.`+(n===10?' This is the book’s example page: 11 objects.':'');
};
sn.oninput=draw;sr.oninput=draw;sp.oninput=draw;draw();
}

/* Figure 3: web cache example */
{
let R=15;const sh=document.getElementById('c2-ch');
const draw=()=>{
  const h=+sh.value/100,I=15*(1-h)/R;
  document.getElementById('c2-chv').textContent=h.toFixed(2);
  drawDiagram('c2-cache',{w:680,h:300,
   groups:[{x:10,y:14,w:300,h:160,label:'institution: 100 Mbps LAN'},{x:400,y:14,w:270,h:160,label:'public Internet'}],
   nodes:[{id:'b',x:85,y:72,h:34,label:'browsers'},{id:'c',x:85,y:132,h:34,label:'web cache',hl:h>0?1:0},{id:'r1',x:240,y:102,h:34,w:80,label:'router'},
     {id:'r2',x:460,y:102,h:34,w:80,label:'router'},{id:'o',x:590,y:102,h:44,label:'origin\nservers'}],
   edges:[{from:'b',fs:'r',to:'r1',ts:'l',tO:-8,na:1},{from:'c',fs:'r',to:'r1',ts:'l',tO:8,na:1},
     {from:'r1',fs:'r',to:'r2',ts:'l',na:1,r:I>=0.8?1:0,label:R+' Mbps'},{from:'r2',fs:'r',to:'o',ts:'l',na:1}],
   notes:[{x:590,y:152,text:'about 2 s away'}]});
  const sv=document.getElementById('c2-cache');
  const x0=150,W=400,Ic=Math.min(I,1);
  let rt,txt;
  if(I>=0.99){rt=null;txt='minutes: the access queue grows without bound';}
  else if(I>0.8){rt=null;txt='well over 2 s and climbing steeply as intensity nears 1';}
  else{rt=h*0.01+(1-h)*2.01;txt='≈ '+rt.toFixed(2)+' s';}
  let o=svgTxt(x0-10,214,'access link','el','end')+svgTxt(x0-10,229,'intensity','el','end');
  o+=`<rect class="fm" x="${x0}" y="204" width="${W}" height="20" rx="3"/><rect class="${I>=0.8?'fr':'fb'}" x="${x0}" y="204" width="${(Ic*W).toFixed(1)}" height="20" rx="3"/>`;
  o+=`<line class="e r" x1="${x0+0.8*W}" y1="198" x2="${x0+0.8*W}" y2="230" stroke-dasharray="3 3"/>`;
  o+=svgTxt(x0+0.8*W,244,'0.8','ix')+svgTxt(x0,244,'0','ix')+svgTxt(x0+W,244,'1','ix');
  o+=svgTxt(x0+W+10,219,I.toFixed(2),I>=0.8?'el r':'el','start');
  o+=svgTxt(340,280,'average response time: '+txt,rt===null?'nl r':'nl');
  sv.insertAdjacentHTML('beforeend',o);
  document.getElementById('c2-clog').textContent=`${R} Mbps access link, hit rate ${h.toFixed(2)}: misses put ${(15*(1-h)).toFixed(1)} Mbps on the link (intensity ${I.toFixed(2)}). Response time ${txt}.`+(R===15&&Math.round(h*100)===40?' This is the book’s cache solution: just over 1.2 s.':R===100&&h===0?' This is the book’s upgrade solution: about 2 s.':'');
};
document.querySelectorAll('.chapter-text [data-l]').forEach(b=>b.onclick=()=>{R=+b.dataset.l;document.querySelectorAll('.chapter-text [data-l]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();});
sh.oninput=draw;draw();
}

/* Figure 4: e-mail path */
drawDiagram('c2-mail',{w:680,h:168,
 nodes:[{id:'a',x:70,y:70,h:44,label:'Alice’s\nuser agent'},{id:'am',x:262,y:70,h:44,label:'Alice’s\nmail server'},{id:'bm',x:440,y:70,h:44,label:'Bob’s\nmail server'},{id:'b',x:618,y:70,h:44,label:'Bob’s\nuser agent'}],
 edges:[{from:'a',fs:'r',to:'am',ts:'l',label:'SMTP/HTTP'},{from:'am',fs:'r',to:'bm',ts:'l',r:1,label:'SMTP'},{from:'bm',fs:'r',to:'b',ts:'l',label:'IMAP/HTTP'}],
 notes:[{x:166,y:122,text:'push'},{x:351,y:122,text:'push, direct, TCP port 25',r:1},{x:529,y:122,text:'pull'},
  {x:262,y:152,text:'queues the message and retries if Bob’s server is down'}]});

/* Figure 5: DNS stepper */
{
const lanes=[{id:'h',x:60,label:'cse.nyu.edu'},{id:'l',x:212,label:'dns.nyu.edu'},{id:'r',x:350,label:'root'},{id:'t',x:470,label:'edu TLD'},{id:'a',x:610,label:'dns.umass.edu'}];
const M={typ:[['h','l','gaia.cs.umass.edu?','The host asks its local DNS server, recursively: “get me the answer”.'],['l','r','query','The local server asks a root server (iterative).'],['r','l','ask an edu TLD','The root notes the edu suffix and returns TLD server addresses.'],['l','t','query','The local server asks an edu TLD server.'],['t','l','ask dns.umass.edu','The TLD notes umass.edu and returns the authoritative server.'],['l','a','query','The local server asks dns.umass.edu.'],['a','l','IP of gaia','The authoritative server answers with the address.'],['l','h','IP of gaia','The local server returns the answer (and caches it). 8 messages in all.']],
 rec:[['h','l','gaia.cs.umass.edu?','Every query in this chain is recursive.'],['l','r','resolve it','The local server hands the whole job to the root.'],['r','t','resolve it','The root passes it to the edu TLD server.'],['t','a','resolve it','The TLD passes it to dns.umass.edu.'],['a','t','IP of gaia','The answer travels back the same way…'],['t','r','IP of gaia','…through the TLD…'],['r','l','IP of gaia','…and the root, which now carries load for every lookup.'],['l','h','IP of gaia','Still 8 messages, but the root does far more work. In practice roots answer only iteratively.']],
 tld:[['h','l','gaia.cs.umass.edu?','The host asks its local DNS server.'],['l','t','query','The local server has the edu TLD address cached, so it skips the root.'],['t','l','ask dns.umass.edu','The TLD returns the authoritative server.'],['l','a','query','The local server asks dns.umass.edu.'],['a','l','IP of gaia','The answer comes back.'],['l','h','IP of gaia','6 messages. Thanks to caching, root servers are bypassed for nearly all queries.']]};
let mode='typ',k=8;
const draw=()=>{
  const L=M[mode];k=Math.min(k,L.length);
  drawSeq('c2-dns',{w:680,h:46+8*34+20,lanes,msgs:L.slice(0,k).map((m,i)=>({f:m[0],t:m[1],y:74+i*34,label:m[2],r:i===k-1?1:0}))});
  document.getElementById('c2-dlog').textContent=k===0?'Press “Next message” to step through the lookup.':`Message ${k} of ${L.length}: ${L[k-1][3]}`;
};
document.querySelectorAll('.chapter-text [data-q]').forEach(b=>b.onclick=()=>{mode=b.dataset.q;k=M[mode].length;document.querySelectorAll('.chapter-text [data-q]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();});
document.getElementById('c2-dstep').onclick=()=>{k=k>=M[mode].length?1:k+1;draw();};
document.getElementById('c2-dall').onclick=()=>{k=M[mode].length;draw();};
document.getElementById('c2-dreset').onclick=()=>{k=0;draw();};
draw();
}

/* Figure 6: P2P vs client-server distribution time */
{
const sn=document.getElementById('c2-pn'),ss=document.getElementById('c2-ps');
const draw=()=>{
  const N=+sn.value,k=+ss.value,cs=n=>n/k,p2p=n=>Math.max(1/k,n/(k+n));
  document.getElementById('c2-pnv').textContent=N;document.getElementById('c2-psv').textContent=k+'u';
  const ym=Math.max(1.5,Math.ceil(35/k*2)/2),X0=60,W=560,Y0=230,H=190,X=n=>X0+n/35*W,Y=v=>Y0-Math.min(v,ym)/ym*H;
  let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  for(let t=0;t<=35;t+=5)o+=svgTxt(X(t),Y0+18,t,'ix');
  const step=ym>6?2:ym>3?1:0.5;for(let v=step;v<=ym+1e-9;v+=step)o+=svgTxt(X0-8,Y(v)+4,v,'ix','end')+`<line class="gr" x1="${X0}" y1="${Y(v)}" x2="${X0+W}" y2="${Y(v)}" opacity=".5"/>`;
  let a='',b='';for(let n=0;n<=35;n+=0.5){a+=(n?'L':'M')+X(n).toFixed(1)+','+Y(cs(n)).toFixed(1);b+=(n?'L':'M')+X(n).toFixed(1)+','+Y(p2p(n)).toFixed(1);}
  o+=`<path class="e r" d="${a}"/><path class="e" data-appearance="blue-series" d="${b}"/>`;
  o+=`<line class="e" x1="${X(N)}" y1="${Y0}" x2="${X(N)}" y2="${Y0-H}" stroke-dasharray="3 4" opacity=".6"/>`;
  o+=`<circle class="fr" cx="${X(N)}" cy="${Y(cs(N))}" r="5"/><circle class="fb" cx="${X(N)}" cy="${Y(p2p(N))}" r="5"/>`;
  o+=svgTxt(X0+W,Y(cs(35))-10>24?Y(cs(35))-10:30,'client-server','el r','end');
  o+=svgTxt(X0+W,Math.min(Y(p2p(35))+20,Y0-8),'peer-to-peer','el b','end');
  o+=svgTxt(X0+W/2,Y0+38,'number of peers N','el')+svgTxt(X0+6,20,'hours to give every peer the file','el','start');
  const sv=document.getElementById('c2-p2p');sv.setAttribute('viewBox','0 0 680 278');sv.innerHTML=o;
  const f=v=>v>=10?v.toFixed(1):v.toFixed(2);
  document.getElementById('c2-plog').textContent=`N = ${N} peers, server uploads ${k}× as fast as a peer: client-server takes ${f(cs(N))} h, P2P takes ${f(p2p(N))} h.`+(k===10?' This is the book’s setting (F/u = 1 hour, u_s = 10u).':'');
};
sn.oninput=draw;ss.oninput=draw;draw();
}

/* Figure 7: DNS redirection to a CDN */
drawSeq('c2-cdn',{w:680,h:312,
 lanes:[{id:'h',x:44,label:'host'},{id:'l',x:200,label:'local DNS'},{id:'n',x:345,label:'NetCinema DNS'},{id:'k',x:490,label:'KingCDN DNS'},{id:'s',x:612,label:'KingCDN server'}],
 msgs:[{f:'h',t:'l',y:72,label:'video.netcinema.com?'},{f:'l',t:'n',y:107,label:'video.netcinema.com?'},
  {f:'n',t:'l',y:142,label:'a1105.kingcdn.com',r:1},{f:'l',t:'k',y:177,label:'a1105.kingcdn.com?'},
  {f:'k',t:'l',y:212,label:'IP of a chosen KingCDN server',r:1},{f:'l',t:'h',y:247,label:'server IP'},
  {f:'h',t:'s',y:288,label:'HTTP GET: manifest, then video chunks (DASH)'}]});
}
