import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: crawler workflow stepper */
const NODES=[
 {id:'seed',kind:'store',label:'Seed URLs',x:80,y:60,h:30},{id:'fr',label:'URL Frontier',x:250,y:60,h:36},{id:'dl',label:'HTML Downloader',x:460,y:60,h:36},{id:'dns',label:'DNS Resolver',x:660,y:60,h:36},
 {id:'cp',label:'Content Parser',x:460,y:170,h:36},{id:'cs',label:'Content Seen?',x:660,y:170,h:36},{id:'st',kind:'store',label:'Content Storage',x:660,y:300,h:30},
 {id:'ue',label:'URL Extractor',x:460,y:300,h:36},{id:'uf',label:'URL Filter',x:250,y:300,h:36},{id:'us',label:'URL Seen?',x:250,y:170,h:36},{id:'ust',kind:'store',label:'URL Storage',x:80,y:170,h:30}];
const EDGES=[
 {from:'seed',fs:'r',to:'fr',ts:'l',label:'1'},{from:'fr',fs:'r',to:'dl',ts:'l',label:'2'},{from:'dl',fs:'r',to:'dns',ts:'l',label:'3'},{from:'dl',fs:'b',to:'cp',ts:'t',label:'4'},
 {from:'cp',fs:'r',to:'cs',ts:'l',label:'5'},{from:'cs',fs:'b',to:'st',ts:'t',label:'6'},{from:'cs',fs:'b',fo:-50,to:'ue',ts:'t',label:'7'},
 {from:'ue',fs:'l',to:'uf',ts:'r',label:'8'},{from:'uf',fs:'t',to:'us',ts:'b',label:'9'},{from:'us',fs:'l',to:'ust',ts:'r',label:'10'},{from:'us',fs:'t',to:'fr',ts:'b',label:'11'}];
const ST=[
 ['Overview','Press <b>Next step</b> to follow one round of the crawl.',[],[]],
 ['1. Seed','Seed URLs are added to the URL frontier.',['seed','fr'],[0]],
 ['2. Fetch URLs','The HTML downloader takes a batch of URLs from the frontier.',['fr','dl'],[1]],
 ['3. Resolve','The downloader gets each host\'s IP address from the DNS resolver, then downloads.',['dl','dns'],[2]],
 ['4. Parse','The content parser parses each page and checks it isn\'t malformed.',['dl','cp'],[3]],
 ['5. Check content','Valid pages go to the "content seen?" component.',['cp','cs'],[4]],
 ['6. Duplicate?','It compares the page\'s hash with stored content. Seen before (same content at another URL): discard. New: store it and continue.',['cs','st'],[5]],
 ['7. Extract links','New pages go to the URL extractor.',['cs','ue'],[6]],
 ['8. Filter','Extracted links pass through the URL filter (bad types, extensions, error links, blacklisted sites).',['ue','uf'],[7]],
 ['9. URL seen?','Surviving links go to the "URL seen?" check.',['uf','us'],[8]],
 ['10. Already known?','If a URL was visited before or is already queued, nothing more is done.',['us','ust'],[9]],
 ['11. Enqueue','Genuinely new URLs are added to the frontier, and the loop continues.',['us','fr'],[10]]];
let s=0;
const draw=()=>{const [t,log,hn,he]=ST[s];
  drawDiagram('c9-arch',{w:760,h:350,nodes:NODES.map(n=>({...n,hl:hn.includes(n.id)?1:0})),edges:EDGES.map((e,i)=>({...e,r:he.includes(i)?1:0}))});
  document.getElementById('c9-step').textContent=s?`Step ${s} of 11: ${t.replace(/^\d+\. /,'')}`:'Overview';document.getElementById('c9-log').innerHTML=log;
  document.getElementById('c9-prev').disabled=s===0;document.getElementById('c9-next').disabled=s===ST.length-1;};
document.getElementById('c9-next').addEventListener('click',()=>{if(s<ST.length-1){s++;draw();}});
document.getElementById('c9-prev').addEventListener('click',()=>{if(s>0){s--;draw();}});
draw();

/* Figure 2: FIFO vs URL frontier */
const URLS=[['w1','wiki',0],['w2','wiki',0],['w3','wiki',0],['a2','apple',0],['w4','wiki',0],['w5','wiki',0],['b1','bbc',1],['w6','wiki',0],['w7','wiki',0],['a1','apple',1],['w8','wiki',0],['b2','bbc',0]];
const HC={wiki:'var(--blue)',bbc:'light-dark(#b07d12,#e5b44d)',apple:'var(--olive)'};
const HN={wiki:'wikipedia.org',bbc:'bbc.co.uk',apple:'apple.com'};
let fm='frontier';
const sched=()=>{const ticks=[];
  if(fm==='fifo'){for(let i=0;i<URLS.length;i+=3)ticks.push(URLS.slice(i,i+3));}
  else{const q={wiki:[],bbc:[],apple:[]};URLS.slice().sort((a,b)=>b[2]-a[2]).forEach(u=>q[u[1]].push(u));const hosts=['wiki','bbc','apple'];
    while(hosts.some(h=>q[h].length))ticks.push(hosts.map(h=>q[h].shift()||null));}
  return ticks;};
const fdraw=()=>{
  const T=sched(),svg=document.getElementById('c9-grid'),o=[],CW=Math.min(88,(720-120)/T.length),X0=110,H=60+3*44+40;
  svg.setAttribute('viewBox',`0 0 720 ${H}`);
  o.push(svgTxt(16,30,'tick','nl','start'));
  T.forEach((col,t)=>{const x=X0+t*CW;const hostCounts={};col.forEach(u=>{if(u)hostCounts[u[1]]=(hostCounts[u[1]]||0)+1;});const bad=Object.values(hostCounts).some(v=>v>1);
    o.push(svgTxt(x+CW/2,30,String(t+1),bad?'nl r':'nl'));
    col.forEach((u,w)=>{if(!u)return;const y=50+w*44;o.push(`<rect x="${x+3}" y="${y}" width="${CW-6}" height="32" rx="5" fill="${HC[u[1]]}" opacity=".22" stroke="${bad&&hostCounts[u[1]]>1?'var(--red)':'none'}" stroke-width="2"/>`);
      o.push(svgTxt(x+CW/2,y+21,u[0],u[2]?'nl':'el'));});});
  [0,1,2].forEach(w=>o.push(svgTxt(16,50+w*44+21,'worker '+(w+1),'el','start')));
  Object.entries(HN).forEach(([k,n],i)=>{const x=110+i*190;o.push(`<rect x="${x}" y="${H-28}" width="14" height="14" rx="3" fill="${HC[k]}" opacity=".5"/>`);o.push(svgTxt(x+20,H-17,n,'el','start'));});
  svg.innerHTML=o.join('');
  let maxSame=0,apple=0;T.forEach((col,t)=>{const c={};col.forEach(u=>{if(u){c[u[1]]=(c[u[1]]||0)+1;if(u[0]==='a1')apple=t+1;}});maxSame=Math.max(maxSame,...Object.values(c));});
  document.getElementById('c9-fstats').innerHTML=`<span><b${maxSame>1?' data-appearance="metric-accent"':''}>${maxSame}</b>most simultaneous requests to one host</span><span><b>tick ${apple}</b>Apple's home page (a1) fetched</span><span><b>${T.length}</b>ticks to finish</span>`;
  document.getElementById('c9-flog').innerHTML=fm==='fifo'?'URLs are taken strictly in discovery order, three at a time: Wikipedia gets <b>three requests at once</b>, and the important Apple home page waits behind forum posts.'
    :'Each worker owns one host\'s queue, so <b>no host ever sees two requests at once</b>, and the prioritizer moved Apple\'s home page and the BBC front page to the head of their queues.';
  document.querySelectorAll('#c9-fr [data-fm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fm===fm)));
};
document.querySelectorAll('#c9-fr [data-fm]').forEach(b=>b.addEventListener('click',()=>{fm=b.dataset.fm;fdraw();}));
fdraw();

/* Figure 3: URL frontier architecture */
drawDiagram('c9-front',{w:760,h:400,
  groups:[{x:20,y:14,w:330,h:372,label:'Front queues: priority'},{x:370,y:14,w:370,h:372,label:'Back queues: politeness'}],
  nodes:[
    {id:'p',label:'Prioritizer',x:185,y:70,h:34},
    {id:'f1',kind:'store',label:'f1 (high)',x:105,y:160,h:28},{id:'f2',kind:'store',label:'f2',x:185,y:160,w:60,h:28},{id:'fn',kind:'store',label:'fn (low)',x:265,y:160,h:28},
    {id:'fs',label:'Biased queue selector',x:185,y:250,h:34},
    {id:'r',label:'Back queue router',x:470,y:70,h:34},{id:'m',kind:'ext',label:'Mapping table\nhost → queue',x:650,y:70,h:46},
    {id:'b1',kind:'store',label:'b1: host A',x:450,y:160,h:28},{id:'b2',kind:'store',label:'b2: host B',x:555,y:160,h:28},{id:'bn',kind:'store',label:'bn',x:660,y:160,w:60,h:28},
    {id:'qs',label:'Back queue selector',x:555,y:250,h:34},
    {id:'w1',label:'Worker 1',x:450,y:336,h:32},{id:'w2',label:'Worker 2',x:555,y:336,w:90,h:32},{id:'wn',label:'Worker N',x:660,y:336,w:90,h:32}],
  edges:[
    {from:'p',fs:'b',fo:-60,to:'f1',ts:'t',tO:-20},{from:'p',fs:'b',to:'f2',ts:'t'},{from:'p',fs:'b',fo:60,to:'fn',ts:'t',tO:20},
    {from:'f1',fs:'b',to:'fs',ts:'t',tO:-60},{from:'f2',fs:'b',to:'fs',ts:'t'},{from:'fn',fs:'b',to:'fs',ts:'t',tO:60},
    {from:'fs',fs:'r',to:'r',ts:'l',mid:360},{from:'r',fs:'r',to:'m',ts:'l'},
    {from:'r',fs:'b',to:'b1',ts:'t',fo:-20},{from:'r',fs:'b',fo:20,to:'b2',ts:'t'},{from:'r',fs:'b',fo:50,to:'bn',ts:'t'},
    {from:'b1',fs:'b',to:'qs',ts:'t',tO:-60},{from:'b2',fs:'b',to:'qs',ts:'t'},{from:'bn',fs:'b',to:'qs',ts:'t',tO:60},
    {from:'qs',fs:'b',fo:-60,to:'w1',ts:'t',tO:-45},{from:'qs',fs:'b',to:'w2',ts:'t'},{from:'qs',fs:'b',fo:60,to:'wn',ts:'t',tO:45}]
});

/* Figure 4: extensibility */
drawDiagram('c9-ext',{w:760,h:250,
  nodes:[{id:'d',label:'HTML Downloader',x:100,y:70,h:36},{id:'p',label:'Content Parser',x:290,y:70,h:36},{id:'s',label:'Content Seen?',x:470,y:70,h:36},{id:'e',label:'Link Extractor',x:660,y:70,h:36},
         {id:'png',kind:'ext',label:'PNG Downloader',x:470,y:190,h:36,hl:1},{id:'mon',kind:'ext',label:'Web Monitor',x:660,y:190,h:36,hl:1}],
  edges:[{from:'d',fs:'r',to:'p',ts:'l'},{from:'p',fs:'r',to:'s',ts:'l'},{from:'s',fs:'r',to:'e',ts:'l'},{from:'s',fs:'b',to:'png',ts:'t',label:'plug-in'},{from:'s',fs:'b',fo:40,to:'mon',ts:'t',label:'plug-in',seg:1}]});
