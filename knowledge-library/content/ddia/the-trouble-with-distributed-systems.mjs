import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

diagram('dg81',{w:900,h:320,
  notes:[{x:24,y:64,text:'(a)',a:'start'},{x:24,y:154,text:'(b)',a:'start'},{x:24,y:234,text:'(c)',a:'start'}],
  nodes:[
    {id:'ca',x:150,y:60,w:100,h:40,label:'Client'},
    {id:'la',kind:'ext',x:430,y:60,w:150,h:32,label:'request lost'},
    {id:'sa',x:720,y:60,h:40,label:'Node (fine)'},
    {id:'cb',x:150,y:150,w:100,h:40,label:'Client'},
    {id:'sb',x:720,y:150,h:40,label:'Node crashed or paused',hl:1},
    {id:'cc',x:150,y:230,w:100,h:40,label:'Client'},
    {id:'sc',x:720,y:230,h:40,label:'Node (did the work)'},
    {id:'lc',kind:'ext',x:430,y:290,w:150,h:32,label:'response lost'}],
  edges:[
    {from:'ca',to:'la',fs:'r',ts:'l',r:1,label:'request'},
    {from:'cb',to:'sb',fs:'r',ts:'l',label:'request'},
    {from:'cc',to:'sc',fs:'r',ts:'l',label:'request'},
    {from:'sc',to:'lc',fs:'b',ts:'r',r:1,label:'response',seg:1}]
});
diagram('dg82',{w:900,h:290,
  nodes:[
    {id:'n1',x:170,y:70,h:52,label:'Node 1 (clock fast)\nx = 1 @ 42.004'},
    {id:'n3',x:520,y:70,h:52,label:'Node 3 (clock 3 ms slow)\nx = 2 @ 42.003'},
    {id:'n2',x:720,y:226,h:52,label:'Node 2 (last write wins)\nkeeps x = 1, drops x = 2',hl:1}],
  edges:[
    {from:'n1',to:'n3',fs:'r',ts:'l',label:'replicate x = 1'},
    {from:'n1',to:'n2',fs:'b',ts:'l',seg:1,label:'replicate x = 1'},
    {from:'n3',to:'n2',fs:'b',ts:'t',r:1,label:'replicate x = 2'}],
  notes:[{x:520,y:116,text:'client B read x = 1 here, then incremented it'}]
});
diagram('dg83',{w:900,h:340,
  nodes:[
    {id:'lk',x:450,y:50,w:140,h:44,label:'Lock service'},
    {id:'c1',x:150,y:180,h:52,label:'Client 1\nGC pause, lease expires'},
    {id:'c2',x:750,y:180,w:120,h:44,label:'Client 2'},
    {id:'st',x:450,y:300,h:44,label:'Storage (checks tokens)',hl:1}],
  edges:[
    {from:'lk',to:'c1',fs:'l',ts:'t',seg:0,label:'lease, token 33'},
    {from:'lk',to:'c2',fs:'r',ts:'t',seg:0,label:'later: lease, token 34'},
    {from:'c2',to:'st',fs:'b',ts:'r',seg:1,label:'write, token 34 ✓'},
    {from:'c1',to:'st',fs:'b',ts:'l',seg:1,r:1,label:'write, token 33 ✗ rejected'}]
});

/* ---- Timeout trade-off ---- */
const $=id=>document.getElementById(id);
const gen=(seed,med,sig,spikeP,spikeX)=>{let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647;const out=[];
  for(let i=0;i<3000;i++){const z=Math.sqrt(-2*Math.log(Math.max(r(),1e-9)))*Math.cos(2*Math.PI*r());let v=med*Math.exp(sig*z);if(r()<spikeP)v*=2+r()*spikeX;out.push(Math.min(v,1495));}return out;};
const DATA={calm:gen(5,40,0.35,0.01,6),busy:gen(9,80,0.6,0.05,12)};
let net='calm';
const S=$('tmoSvg'),slider=$('tmoS');
const drawT=()=>{
  const W=S.clientWidth,H=S.clientHeight;if(!W||!H)return;
  const t=+slider.value,data=DATA[net],B=60,bw=1500/B;
  const bins=Array(B).fill(0);data.forEach(v=>bins[Math.min(B-1,Math.floor(v/bw))]++);
  const mx=Math.max(...bins),L=16,R=28,T=14,Bm=30;
  const x=v=>L+(W-L-R)*v/1500,y=c=>T+(H-T-Bm)*(1-Math.sqrt(c/mx));
  let s='';
  bins.forEach((c,i)=>{if(!c)return;const late=i*bw>=t;s+=`<rect x="${x(i*bw)+0.5}" y="${y(c)}" width="${Math.max(x(bw)-x(0)-1,1)}" height="${y(0)-y(c)}" fill="${late?'var(--red)':'var(--ink)'}" opacity="${late?0.9:0.3}"/>`;});
  [0,250,500,750,1000,1250,1500].forEach(v=>{if(W<520&&v%500)return;s+=`<text x="${x(v)}" y="${H-10}" text-anchor="middle" fill="var(--muted)">${v}${v===1500?' ms':''}</text>`;});
  s+=`<line x1="${x(t)}" x2="${x(t)}" y1="${T}" y2="${y(0)}" stroke="var(--red)" stroke-width="2"/>`;
  s+=`<text x="${Math.min(x(t)+6,W-90)}" y="${T+12}" fill="var(--red)" font-weight="600">timeout</text>`;
  s+=`<text x="${W-R}" y="${T+30}" text-anchor="end" fill="var(--muted)">bar height: √count</text>`;
  S.innerHTML=s;
  const late=data.filter(v=>v>=t).length/data.length*100;
  $('tmoV').textContent=t+' ms';$('tmoFP').textContent=(late<1?late.toFixed(2):late.toFixed(1))+'%';$('tmoDet').textContent=t+' ms';
  $('tmoCalm').setAttribute('aria-pressed',net==='calm');$('tmoBusy').setAttribute('aria-pressed',net==='busy');
};
const roT=new ResizeObserver(drawT);roT.observe(S);
slider.addEventListener('input',drawT);
$('tmoCalm').addEventListener('click',()=>{net='calm';drawT();});
$('tmoBusy').addEventListener('click',()=>{net='busy';drawT();});
