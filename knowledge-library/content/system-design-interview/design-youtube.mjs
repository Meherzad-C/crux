import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: upload flow stepper */
const N=[
 {id:'u',kind:'actor',label:'user',x:50,y:190},
 {id:'os',kind:'store',label:'Original storage',x:185,y:70,h:30},{id:'ts',label:'Transcoding servers',x:365,y:70,h:36},{id:'tst',kind:'store',label:'Transcoded storage',x:548,y:70,h:30},{id:'cdn',kind:'ext',label:'CDN',x:715,y:70,w:64,h:34},
 {id:'cq',kind:'store',label:'Completion queue',x:365,y:185,h:30},{id:'ch',label:'Completion handler',x:548,y:185,h:36},
 {id:'lb',label:'Load balancer',x:185,y:305,h:36},{id:'api',label:'API servers',x:365,y:305,h:36},{id:'mc',kind:'store',label:'Metadata cache',x:548,y:285,h:28},{id:'mdb',kind:'store',label:'Metadata DB',x:548,y:345,h:28}];
const E=[
 {from:'u',fs:'r',fo:-10,to:'os',ts:'l',mid:110,label:'1',seg:1},{from:'os',fs:'r',to:'ts',ts:'l',label:'2'},{from:'ts',fs:'r',to:'tst',ts:'l',label:'3a'},{from:'ts',fs:'b',to:'cq',ts:'t',label:'3b'},
 {from:'tst',fs:'r',to:'cdn',ts:'l',label:'3a.1'},{from:'cq',fs:'r',to:'ch',ts:'l',label:'3b.1'},{from:'ch',fs:'b',to:'mc',ts:'t',label:'3b.1.a'},{from:'ch',fs:'r',to:'mdb',ts:'r',mid:690,label:'3b.1.b'},
 {from:'u',fs:'r',fo:10,to:'lb',ts:'l',mid:110},{from:'lb',fs:'r',to:'api',ts:'l'},{from:'api',fs:'r',fo:-8,to:'mc',ts:'l',mid:455},{from:'api',fs:'r',fo:8,to:'mdb',ts:'l',mid:455}];
const ST=[
 ['Overview','Press <b>Next step</b>. Flow a uploads the video itself (top); flow b sends its metadata (bottom).',[],[]],
 ['1. Upload','The video is uploaded to <b>original storage</b>, a blob store.',['u','os'],[0]],
 ['2. Transcode','Transcoding servers fetch the video from original storage and start transcoding.',['os','ts'],[1]],
 ['3a, 3b. Finish','When transcoding completes, two things happen in parallel: the files go to <b>transcoded storage</b> (3a) and a completion event goes onto the <b>completion queue</b> (3b).',['ts','tst','cq'],[2,3]],
 ['3a.1. Distribute','Transcoded videos are distributed to the <b>CDN</b>.',['tst','cdn'],[4]],
 ['3b.1. Handle','The completion handler\'s workers continuously pull events from the queue.',['cq','ch'],[5]],
 ['3b.1.a/b. Record','The completion handler updates the <b>metadata cache</b> and <b>metadata DB</b>: the video is transcoded and where it lives.',['ch','mc','mdb'],[6,7]],
 ['4. Ready','The API servers tell the client the video uploaded successfully and is ready to stream.',['api','lb','u'],[9,8]],
 ['Flow b. Metadata','Meanwhile, in parallel with the file upload, the client sends the <b>metadata</b> (file name, size, format…) through the load balancer to the API servers, which update the cache and database.',['u','lb','api','mc','mdb'],[8,9,10,11]]];
let s=0;
const draw=()=>{const [t,log,hn,he]=ST[s];
  drawDiagram('c14-arch',{w:780,h:380,nodes:N.map(n=>({...n,hl:hn.includes(n.id)?1:0})),edges:E.map((e,i)=>({...e,r:he.includes(i)?1:0})),notes:[{x:270,y:250,text:'flow a: the video',c:'m'},{x:185,y:355,text:'flow b: metadata',c:'m'}]});
  document.getElementById('c14-step').textContent=s?`Step ${s} of ${ST.length-1}: ${t.replace(/^[\w.\/, ]+?\. /,'')}`:'Overview';document.getElementById('c14-log').innerHTML=log;
  document.getElementById('c14-prev').disabled=s===0;document.getElementById('c14-next').disabled=s===ST.length-1;};
document.getElementById('c14-next').addEventListener('click',()=>{if(s<ST.length-1){s++;draw();}});
document.getElementById('c14-prev').addEventListener('click',()=>{if(s>0){s--;draw();}});
draw();

/* Figure 2: CDN cost */
const money=v=>v>=1e6?'$'+(v/1e6).toFixed(v>=1e7?0:1)+' M':'$'+Math.round(v).toLocaleString('en-US');
const cdraw=()=>{const g=id=>+document.getElementById(id).value;const dau=g('c14-dau'),v=g('c14-vpd'),sz=g('c14-sz'),c=g('c14-cdn');
  document.getElementById('c14-dauv').textContent=dau;document.getElementById('c14-vpdv').textContent=v;document.getElementById('c14-szv').textContent=sz;document.getElementById('c14-cdnv').textContent=c+'%';
  const gb=dau*1e6*v*sz/1000,day=gb*0.02*c/100,store=dau*1e6*0.1*sz/1e6;
  const pb=gb/1e6;
  document.getElementById('c14-cstats').innerHTML=`<span><b>${pb.toFixed(pb<10?2:1)} PB</b>streamed per day</span><span><b>${money(day)}</b>CDN cost per day</span><span><b>${money(day*365)}</b>per year</span><span><b>${Math.round(store)} TB</b>new storage per day (10% upload)</span>`;
  document.getElementById('c14-clog').innerHTML=c<100?`Only ${c}% of views come from the CDN; the other ${100-c}% (${(pb*(100-c)/100).toFixed(2)} PB a day) are served from your own video servers, which have costs of their own but avoid per-GB CDN charges.`
    :(dau===5&&v===5&&sz===300?'These are the book\'s numbers: 5 M × 5 × 0.3 GB × $0.02 = <b>$150,000 a day</b>, before any discount.':'Everything streams from the CDN at $0.02 per GB.');};
['c14-dau','c14-vpd','c14-sz','c14-cdn'].forEach(id=>document.getElementById(id).addEventListener('input',cdraw));
cdraw();

/* Figure 3: DAG */
drawDiagram('c14-dag',{w:780,h:320,
  nodes:[{id:'o',kind:'store',label:'Original video',x:70,y:170,h:30},{id:'v',label:'Video',x:215,y:85,w:80,h:32},{id:'a',label:'Audio',x:215,y:205,w:80,h:32},{id:'m',label:'Metadata',x:215,y:285,w:90,h:32},
    {id:'in',label:'Inspection',x:390,y:30,h:32},{id:'th',label:'Thumbnail',x:390,y:90,h:32},{id:'wm',label:'Watermark',x:390,y:150,h:32},{id:'ae',label:'Audio encoding',x:390,y:205,h:32},
    {id:'ve',label:'Video encodings',x:565,y:30,h:32},{id:'out',kind:'store',label:'Encoded video',x:705,y:165,h:30,hl:1}],
  edges:[{from:'o',fs:'r',fo:-8,to:'v',ts:'l',mid:135},{from:'o',fs:'r',to:'a',ts:'l',mid:135},{from:'o',fs:'r',fo:8,to:'m',ts:'l',mid:135},
    {from:'v',fs:'r',fo:-8,to:'in',ts:'l',mid:290},{from:'v',fs:'r',to:'th',ts:'l',mid:290},{from:'v',fs:'r',fo:8,to:'wm',ts:'l',mid:290},{from:'a',fs:'r',to:'ae',ts:'l'},
    {from:'in',fs:'r',to:'ve',ts:'l'},{from:'ve',fs:'b',to:'out',ts:'t',tO:-20},{from:'th',fs:'r',to:'out',ts:'l',tO:-10,mid:660},{from:'wm',fs:'r',to:'out',ts:'l',mid:660},{from:'ae',fs:'r',to:'out',ts:'l',tO:10,mid:660},{from:'m',fs:'r',to:'out',ts:'b',tO:0}]});

/* Figure 4: transcoding architecture */
drawDiagram('c14-tca',{w:780,h:240,
  nodes:[{id:'o',kind:'store',label:'Original video',x:75,y:60,h:30},{id:'p',label:'Preprocessor',x:240,y:60,h:36},{id:'d',label:'DAG scheduler',x:410,y:60,h:36},
    {id:'r',label:'Resource manager\ntask · worker · running queues',x:625,y:60,h:50,hl:1},{id:'w',label:'Task workers',x:590,y:185,h:36},
    {id:'t',kind:'store',label:'Temporary storage',x:240,y:185,h:30},{id:'e',kind:'store',label:'Encoded video',x:715,y:185,w:110,h:30}],
  edges:[{from:'o',fs:'r',to:'p',ts:'l'},{from:'p',fs:'r',to:'d',ts:'l',label:'DAG'},{from:'d',fs:'r',to:'r',ts:'l'},{from:'r',fs:'b',to:'w',ts:'t',label:'task',seg:1},
    {from:'p',fs:'b',to:'t',ts:'t',label:'GOPs, metadata'},{from:'w',fs:'l',to:'t',ts:'r',label:'read / write'},{from:'w',fs:'r',to:'e',ts:'l'}]});

/* Figure 5: chunked upload */
let um='chunks',uf=1;
const udraw=()=>{const X=t=>110+t*16,o=[],segs=[];let rows,sent=0,end;
  if(um==='whole'){rows=['connection'];if(uf){segs.push([0,0,7.5,'lost 75 MB',1]);segs.push([0,7.5,37.5,'whole file (300 MB)',0]);sent=375;end=37.5;}else{segs.push([0,0,30,'whole file (300 MB)',0]);sent=300;end=30;}}
  else{rows=['connection 1','connection 2','connection 3'];
    if(!uf){for(let c=0;c<10;c++)segs.push([c%3,Math.floor(c/3)*3,Math.floor(c/3)*3+3,'c'+(c+1),0]);sent=300;end=12;}
    else{for(let c=0;c<6;c++)segs.push([c%3,Math.floor(c/3)*3,Math.floor(c/3)*3+3,'c'+(c+1),0]);
      [6,7,8].forEach((c,i)=>{segs.push([i,6,7.5,'c'+(c+1),1]);segs.push([i,7.5,10.5,'c'+(c+1),0]);});segs.push([0,10.5,13.5,'c10',0]);sent=345;end=13.5;}}
  rows.forEach((r,i)=>o.push(svgTxt(12,52+i*44,r,'el','start')));
  segs.forEach(([row,a,b,lab,bad])=>{const y=34+row*44;o.push(`<rect x="${X(a)+1}" y="${y}" width="${X(b)-X(a)-2}" height="30" rx="4" class="${bad?'fr':'fo'}" opacity="${bad?.45:.32}"/>`,svgTxt((X(a)+X(b))/2,y+20,lab,'el'));});
  const axY=34+rows.length*44+10;
  if(uf)o.push(`<line x1="${X(7.5)}" y1="20" x2="${X(7.5)}" y2="${axY}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 3"/>`,svgTxt(X(7.5)+5,16,'network drops','el r','start'));
  o.push(`<line class="ax" x1="${X(0)}" y1="${axY}" x2="${X(40)}" y2="${axY}"/>`);
  for(let t=0;t<=40;t+=5)o.push(`<line class="ax" x1="${X(t)}" y1="${axY-4}" x2="${X(t)}" y2="${axY+4}"/>`,svgTxt(X(t),axY+20,t+' s','el m'));
  const svg=document.getElementById('c14-usvg');svg.setAttribute('viewBox',`0 0 780 ${axY+30}`);svg.innerHTML=o.join('');
  document.getElementById('c14-ustats').innerHTML=`<span><b>${end} s</b>to finish</span><span><b>${sent} MB</b>sent</span><span><b${sent>300?' data-appearance="metric-accent"':''}>${sent-300} MB</b>wasted</span>`;
  document.querySelectorAll('#c14-up [data-um]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.um===um)));
  document.querySelectorAll('#c14-up [data-uf]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.uf===uf)));};
document.querySelectorAll('#c14-up [data-um]').forEach(b=>b.addEventListener('click',()=>{um=b.dataset.um;udraw();}));
document.querySelectorAll('#c14-up [data-uf]').forEach(b=>b.addEventListener('click',()=>{uf=+b.dataset.uf;udraw();}));
udraw();

/* Figure 6: message queues */
drawDiagram('c14-mq',{w:760,h:250,
  groups:[{x:20,y:14,w:720,h:92,label:'Tightly coupled'},{x:20,y:134,w:720,h:100,label:'With message queues'}],
  nodes:[{id:'d1',label:'Download module',x:150,y:66,h:34},{id:'e1',label:'Encoding module',x:380,y:66,h:34},{id:'u1',label:'Upload module',x:610,y:66,h:34},
    {id:'d2',label:'Download module',x:110,y:190,h:34},{id:'q1',kind:'store',label:'MQ',x:245,y:190,w:56,h:28,hl:1},{id:'e2',label:'Encoding module',x:380,y:190,h:34},{id:'q2',kind:'store',label:'MQ',x:515,y:190,w:56,h:28,hl:1},{id:'u2',label:'Upload module',x:650,y:190,h:34}],
  edges:[{from:'d1',fs:'r',to:'e1',ts:'l',label:'waits for output'},{from:'e1',fs:'r',to:'u1',ts:'l',label:'waits for output'},
    {from:'d2',fs:'r',to:'q1',ts:'l'},{from:'q1',fs:'r',to:'e2',ts:'l'},{from:'e2',fs:'r',to:'q2',ts:'l'},{from:'q2',fs:'r',to:'u2',ts:'l'}]});

/* Figure 7: pre-signed URL */
drawSeq('c14-ps',{w:760,h:170,lanes:[{id:'c',label:'client',x:90},{id:'a',label:'API servers',x:380},{id:'s',label:'cloud storage',x:670}],
  msgs:[{f:'c',t:'a',y:76,label:'1 request a pre-signed URL'},{f:'a',t:'c',y:110,label:'2 pre-signed URL'},{f:'c',t:'s',y:144,label:'3 upload the video using the URL',r:1}]});
