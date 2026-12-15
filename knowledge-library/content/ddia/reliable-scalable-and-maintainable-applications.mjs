import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

diagram('dg1',{w:880,h:486,
  groups:[{x:24,y:76,w:832,h:330,label:'Your data system: one API outside, many tools inside',lx:840,ly:100,la:'end'}],
  nodes:[
    {id:'cl',kind:'actor',x:372,y:32,label:'Clients',ls:'r'},
    {id:'app',x:372,y:140,w:180,h:44,label:'Application code'},
    {id:'cache',kind:'store',x:112,y:140,w:160,h:46,label:'In-memory cache'},
    {id:'q',x:780,y:140,w:140,h:44,label:'Message queue'},
    {id:'db',kind:'store',x:372,y:256,w:170,h:46,label:'Primary database'},
    {id:'idx',kind:'store',x:600,y:256,w:160,h:46,label:'Full-text index'},
    {id:'wk',x:780,y:256,w:140,h:44,label:'Worker'},
    {id:'cdc',x:372,y:362,w:180,h:44,label:'Change capture'},
    {id:'ext',kind:'ext',x:780,y:456,w:160,h:40,label:'Outside world'}],
  edges:[
    {from:'cl',to:'app',fs:'b',ts:'t',label:'requests'},
    {from:'app',to:'cache',fs:'l',ts:'r',label:'check cache'},
    {from:'app',to:'q',fs:'r',ts:'l',label:'async tasks'},
    {from:'app',to:'db',fs:'b',ts:'t',label:'misses & writes',ls:'l'},
    {from:'app',to:'idx',fs:'b',fo:60,ts:'t',label:'search queries'},
    {from:'q',to:'wk',fs:'b',ts:'t'},
    {from:'db',to:'cdc',fs:'b',ts:'t',label:'every change'},
    {from:'cdc',to:'cache',fs:'l',ts:'b',r:1,seg:0,label:'invalidate / update'},
    {from:'cdc',to:'idx',fs:'r',ts:'b',r:1,seg:0,label:'update index'},
    {from:'wk',to:'ext',fs:'b',ts:'t',label:'e.g. send email',ls:'l'}]
});
diagram('dg2a',{w:460,h:270,
  nodes:[
    {id:'al',kind:'actor',x:60,y:50,ini:'A',label:'Alice posts'},
    {id:'tw',kind:'store',x:250,y:50,w:160,h:40,label:'All tweets'},
    {id:'mg',x:250,y:160,w:190,h:44,label:'Join + sort by time'},
    {id:'bo',kind:'actor',x:250,y:236,ini:'B',label:'Bob reads',ls:'r'}],
  edges:[
    {from:'al',to:'tw',fs:'r',ts:'l',label:'insert'},
    {from:'tw',to:'mg',fs:'b',ts:'t',fo:-40,tO:-40,r:1,label:'tweets of everyone\nBob follows',ls:'l'},
    {from:'tw',to:'mg',fs:'b',ts:'t',r:1},
    {from:'tw',to:'mg',fs:'b',ts:'t',fo:40,tO:40,r:1},
    {from:'mg',to:'bo',fs:'b',ts:'t',r:1,label:'timeline'}]
});
diagram('dg2b',{w:460,h:270,
  nodes:[
    {id:'al',kind:'actor',x:60,y:50,ini:'A',label:'Alice posts'},
    {id:'fo',x:250,y:50,w:130,h:40,label:'Fan-out'},
    {id:'s1',kind:'store',x:75,y:150,w:96,h:30,label:"Carol's"},
    {id:'s2',kind:'store',x:185,y:150,w:96,h:30,label:"Dan's"},
    {id:'s3',kind:'store',x:295,y:150,w:96,h:30,label:'+73 more'},
    {id:'s4',kind:'store',x:405,y:150,w:96,h:30,label:"Bob's"},
    {id:'bo',kind:'actor',x:405,y:236,ini:'B',label:'Bob reads',ls:'l'}],
  edges:[
    {from:'al',to:'fo',fs:'r',ts:'l',label:'post'},
    ...['s1','s2','s3','s4'].map(s=>({from:'fo',to:s,fs:'b',ts:'t',mid:99,r:1})),
    {from:'s4',to:'bo',fs:'b',ts:'t',label:'1 cheap read',ls:'l'}],
  notes:[{x:24,y:240,text:'1 tweet → ~75 timeline writes',r:1,a:'start'}]
});
/* ---------- Figure 3: response-time distribution ---------- */
let seed=11;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const data=[];
for(let i=0;i<100;i++){
  const u1=Math.max(rnd(),1e-9),u2=rnd();
  const z=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);
  let v=40+80*Math.exp(0.45*z);
  if(rnd()<0.05)v*=3+rnd()*3;
  data.push(Math.round(v));
}
const sorted=[...data].sort((a,b)=>a-b);
const mean=data.reduce((a,b)=>a+b,0)/data.length;
const marks=[
  {k:'Mean',v:mean,c:'--muted',dash:'5 4'},
  {k:'p50',v:sorted[49],c:'--blue',rank:50},
  {k:'p95',v:sorted[94],c:'--red',rank:95},
  {k:'p99',v:sorted[98],c:'--red',rank:99}
];
let isSorted=false;
const rs=document.getElementById('rtSvg');
const drawRT=()=>{
  const W=rs.clientWidth,H=rs.clientHeight;if(!W||!H)return;
  const narrow=W<520;
  const L=46,R=narrow?84:118,T=16,B=30;
  const max=sorted[99];
  const step=max>1200?400:200;
  const yMax=Math.ceil(max*1.04/step)*step;
  const y=v=>T+(H-T-B)*(1-v/yMax);
  const bw=(W-L-R)/100;
  const arr=isSorted?sorted:data;
  let s='';
  for(let t=0;t<=yMax;t+=step){
    s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--rule)"/>`;
    s+=`<text x="${L-6}" y="${y(t)+4}" text-anchor="end" fill="var(--muted)">${t}</text>`;
  }
  s+=`<text x="${L+4}" y="${T+4}" fill="var(--muted)">ms</text>`;
  s+=`<text x="${L}" y="${H-8}" fill="var(--muted)">${isSorted?'fastest':'request 1'}</text>`;
  s+=`<text x="${W-R}" y="${H-8}" text-anchor="end" fill="var(--muted)">${isSorted?'slowest':'request 100'}</text>`;
  arr.forEach((v,i)=>{
    const slow=v>=marks[2].v;
    s+=`<rect class="bar" x="${L+i*bw+bw*.15}" y="${y(v)}" width="${Math.max(bw*.7,1)}" height="${y(0)-y(v)}" fill="${slow?'var(--red)':'var(--ink)'}" opacity="${slow?0.85:0.28}"/>`;
  });
  if(isSorted){
    marks.filter(m=>m.rank).forEach(m=>{
      const x=L+(m.rank-.5)*bw;
      s+=`<line x1="${x}" x2="${x}" y1="${y(m.v)}" y2="${y(0)}" stroke="var(${m.c})" stroke-width="1.5" stroke-dasharray="2 3"/>`;
    });
  }
  const pos=marks.map(m=>({m,ly:y(m.v)})).sort((a,b)=>b.ly-a.ly);
  for(let i=1;i<pos.length;i++){if(pos[i-1].ly-pos[i].ly<16)pos[i].ly=pos[i-1].ly-16;}
  pos.forEach(({m,ly})=>{
    const yy=y(m.v);
    s+=`<line x1="${L}" x2="${W-R+4}" y1="${yy}" y2="${yy}" stroke="var(${m.c})" stroke-width="1.6" ${m.dash?`stroke-dasharray="${m.dash}"`:''}/>`;
    s+=`<line x1="${W-R+4}" x2="${W-R+10}" y1="${yy}" y2="${ly}" stroke="var(${m.c})"/>`;
    s+=`<text x="${W-R+13}" y="${ly+4}" fill="var(${m.c})" font-weight="600">${m.k}${narrow?' ':' · '}${Math.round(m.v)}${narrow?'':' ms'}</text>`;
  });
  rs.innerHTML=s;
};
const roRT=new ResizeObserver(drawRT);roRT.observe(rs);
const sb=document.getElementById('sortBtn'),sh=document.getElementById('sortHint');
sb.addEventListener('click',()=>{
  isSorted=!isSorted;
  sb.setAttribute('aria-pressed',isSorted);
  sb.textContent=isSorted?'Back to arrival order':'Sort fastest → slowest';
  sh.textContent=isSorted?'Sorted: each percentile is just a position in the line':'Showing 100 requests in arrival order';
  drawRT();
});

/* ---------- Figure 4: tail latency amplification ---------- */
let n=20,p=0.01;
const as=document.getElementById('ampSvg');
const prob=(k,q)=>1-Math.pow(1-q,k);
const drawAmp=()=>{
  const W=as.clientWidth,H=as.clientHeight;if(!W||!H)return;
  const L=44,R=16,T=14,B=40;
  const x=k=>L+(W-L-R)*(k-1)/99;
  const y=v=>T+(H-T-B)*(1-v);
  let s='';
  [0,.25,.5,.75,1].forEach(t=>{
    s+=`<line x1="${L}" x2="${W-R}" y1="${y(t)}" y2="${y(t)}" stroke="var(--rule)"/>`;
    s+=`<text x="${L-6}" y="${y(t)+4}" text-anchor="end" fill="var(--muted)">${t*100}%</text>`;
  });
  [1,25,50,75,100].forEach(k=>{
    s+=`<text x="${x(k)}" y="${H-23}" text-anchor="middle" fill="var(--muted)">${k}</text>`;
  });
  s+=`<text x="${W-R}" y="${H-5}" text-anchor="end" fill="var(--muted)">backend calls per request</text>`;
  const path=q=>{let d='';for(let k=1;k<=100;k++)d+=(k===1?'M':'L')+x(k).toFixed(1)+','+y(prob(k,q)).toFixed(1);return d;};
  const other=p===0.01?0.001:0.01;
  s+=`<path d="${path(other)}" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="4 4"/>`;
  s+=`<path d="${path(p)}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
  const ox=x(100),oy=y(prob(100,other));
  s+=`<text x="${ox-4}" y="${oy-8}" text-anchor="end" fill="var(--muted)">${other===0.01?'1% slow':'0.1% slow'}</text>`;
  const cx=x(n),cy=y(prob(n,p));
  s+=`<line x1="${cx}" x2="${cx}" y1="${cy}" y2="${y(0)}" stroke="var(--red)" stroke-dasharray="2 3"/>`;
  s+=`<circle cx="${cx}" cy="${cy}" r="6" fill="var(--red)" stroke="var(--surface)" stroke-width="2"/>`;
  as.innerHTML=s;
};
const roAmp=new ResizeObserver(drawAmp);roAmp.observe(as);
const big=document.getElementById('ampBig'),ampTxt=document.getElementById('ampTxt'),nv=document.getElementById('ampNv'),dots=document.getElementById('ampDots');
const update=()=>{
  const v=prob(n,p)*100;
  big.textContent=(v<10?v.toFixed(2):v.toFixed(1))+'%';
  nv.textContent=n;
  ampTxt.textContent=`of user requests are slow when each one fans out to ${n} backend call${n===1?'':'s'} and ${p===0.01?'1%':'0.1%'} of calls are slow.`;
  const slowAt=Math.floor(n*0.6);
  dots.innerHTML=Array.from({length:n},(_,i)=>`<i class="${i===slowAt?'slow':''}"></i>`).join('');
  drawAmp();
};
document.getElementById('ampN').addEventListener('input',e=>{n=+e.target.value;update();});
const b1=document.getElementById('p1'),b2=document.getElementById('p01');
b1.addEventListener('click',()=>{p=0.01;b1.setAttribute('aria-pressed','true');b2.setAttribute('aria-pressed','false');update();});
b2.addEventListener('click',()=>{p=0.001;b2.setAttribute('aria-pressed','true');b1.setAttribute('aria-pressed','false');update();});
update();
