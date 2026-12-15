import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: Amdahl's law */
const fs=document.getElementById('c8-fs'),nn=document.getElementById('c8-n'),fsv=document.getElementById('c8-fsv'),nv=document.getElementById('c8-nv'),ast=document.getElementById('c8-astats');
const sp=(f,N)=>1/(f+(1-f)/N);
const adraw=()=>{
  const f=+fs.value/100,N=+nn.value;fsv.textContent=(+fs.value===33?'33.3':fs.value)+'%';nv.textContent=N;
  const fe=+fs.value===33?1/3:f;
  const svg=document.getElementById('c8-amdahl'),W=720,H=300,L=70,R=W-150,T=24,B=H-46,o=[];
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const X=n=>L+(Math.log2(n)/6)*(R-L),Y=s=>B-(Math.log2(s)/6)*(B-T);
  [1,2,4,8,16,32,64].forEach(v=>{o.push(`<line class="ax" x1="${X(v)}" x2="${X(v)}" y1="${B}" y2="${B+5}"/>`);o.push(svgTxt(X(v),B+20,String(v),'el m'));
    o.push(`<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/>`);o.push(svgTxt(L-8,Y(v)+4,v+'×','el m','end'));});
  o.push(`<line class="ax" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/><line class="ax" x1="${L}" x2="${L}" y1="${T}" y2="${B}"/>`);
  o.push(svgTxt((L+R)/2,H-6,'processors (N)','el m'));
  o.push(`<line x1="${X(1)}" y1="${Y(1)}" x2="${X(64)}" y2="${Y(64)}" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="5 4"/>`);
  o.push(svgTxt(R+8,Y(64)+4,'ideal: N×','el m','start'));
  let d='';for(let i=0;i<=120;i++){const n=Math.pow(2,i/20);d+=(i?'L':'M')+X(n).toFixed(1)+','+Y(sp(fe,n)).toFixed(1);}
  o.push(`<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`);
  if(fe>0){const cap=1/fe;if(cap<=64){o.push(`<line x1="${L}" x2="${R}" y1="${Y(cap)}" y2="${Y(cap)}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="6 4"/>`);
    o.push(svgTxt(R+8,Y(cap)+4,`limit ${cap.toFixed(cap<10?1:0)}×`,'el r','start'));}}
  const s=sp(fe,N);o.push(`<circle class="fo" cx="${X(N)}" cy="${Y(s)}" r="6"/>`);
  svg.innerHTML=o.join('');
  ast.innerHTML=`<span><b>${s.toFixed(2)}×</b>speed-up on ${N} processor${N>1?'s':''}</span><span><b>${fe>0?(1/fe).toFixed(1)+'×':'unbounded'}</b>ceiling with infinite processors</span><span><b>${Math.round(s/N*100)}%</b>of each processor doing useful work</span>`;
};
fs.addEventListener('input',adraw);nn.addEventListener('input',adraw);
document.getElementById('c8-book').addEventListener('click',()=>{fs.value=33;nn.value=64;adraw();});
document.getElementById('c8-zero').addEventListener('click',()=>{fs.value=0;adraw();});
adraw();

/* Figure 2: three ways of dividing work */
drawDiagram('c8-div',{w:760,h:300,
  groups:[{x:12,y:14,w:238,h:276,label:'1. Split before starting'},{x:262,y:14,w:238,h:276,label:'2. Split recursively'},{x:512,y:14,w:236,h:276,label:'3. Split by task'}],
  nodes:[
    {id:'r',label:'whole data set',x:131,y:86,w:150,h:34},
    {id:'t1',label:'T1',x:71,y:164,w:50,h:32},{id:'t2',label:'T2',x:131,y:164,w:50,h:32},{id:'t3',label:'T3',x:191,y:164,w:50,h:32},
    {id:'red',label:'combine results',x:131,y:244,h:34},
    {id:'q',label:'sort(range)',x:381,y:86,h:34},
    {id:'lo',label:'lower',x:331,y:164,w:70,h:32},{id:'up',label:'upper',x:431,y:164,w:70,h:32},
    {id:'q1',label:'¼',x:306,y:244,w:44,h:32},{id:'q2',label:'¼',x:356,y:244,w:44,h:32},{id:'q3',label:'¼',x:406,y:244,w:44,h:32},{id:'q4',label:'¼',x:456,y:244,w:44,h:32},
    {id:'in',kind:'ext',label:'items arrive',x:630,y:86,h:34},
    {id:'s1',label:'stage 1 thread',x:630,y:150,h:30},{id:'s2',label:'stage 2 thread',x:630,y:204,h:30},{id:'s3',label:'stage 3 thread',x:630,y:258,h:30}],
  edges:[
    {from:'r',fs:'b',fo:-60,to:'t1',ts:'t'},{from:'r',fs:'b',to:'t2',ts:'t'},{from:'r',fs:'b',fo:60,to:'t3',ts:'t'},
    {from:'t1',fs:'b',to:'red',ts:'t',tO:-60},{from:'t2',fs:'b',to:'red',ts:'t'},{from:'t3',fs:'b',to:'red',ts:'t',tO:60},
    {from:'q',fs:'b',fo:-30,to:'lo',ts:'t'},{from:'q',fs:'b',fo:30,to:'up',ts:'t'},
    {from:'lo',fs:'b',fo:-25,to:'q1',ts:'t'},{from:'lo',fs:'b',fo:25,to:'q2',ts:'t'},{from:'up',fs:'b',fo:-25,to:'q3',ts:'t'},{from:'up',fs:'b',fo:25,to:'q4',ts:'t'},
    {from:'in',fs:'b',to:'s1',ts:'t'},{from:'s1',fs:'b',to:'s2',ts:'t',label:'queue'},{from:'s2',fs:'b',to:'s3',ts:'t',label:'queue'}]
});

/* Figure 3: pipeline vs data division (book's numbers) */
{
  const svg=document.getElementById('c8-pipe'),W=720,H=300,L=60,R=W-170,T=20,B=H-50,o=[];
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const X=t=>L+t/72*(R-L),Y=n=>B-n/20*(B-T);
  for(let t=0;t<=72;t+=12){o.push(`<line class="ax" x1="${X(t)}" x2="${X(t)}" y1="${B}" y2="${B+5}"/>`);o.push(svgTxt(X(t),B+20,t+' s','el m'));}
  for(let n=0;n<=20;n+=4){o.push(`<line x1="${L}" x2="${R}" y1="${Y(n)}" y2="${Y(n)}" stroke="var(--line)" stroke-width="1"/>`);o.push(svgTxt(L-8,Y(n)+4,String(n),'el m','end'));}
  o.push(`<line class="ax" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
  o.push(svgTxt((L+R)/2,H-6,'time','el m'));o.push(svgTxt(L-8,T-6,'items done','el m','start'));
  let d=`M${X(0)},${Y(0)}`;for(let k=1;k<=5;k++)d+=`H${X(12*k)}V${Y(4*k)}`;d+=`H${X(72)}`;
  o.push(`<path d="${d}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`);
  let p=`M${X(0)},${Y(0)}H${X(12)}V${Y(1)}`;for(let i=2;i<=20;i++)p+=`H${X(12+3*(i-1))}V${Y(i)}`;p+=`H${X(72)}`;
  o.push(`<path d="${p}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`);
  o.push(svgTxt(R+10,Y(20)+4,'divide data:','el b','start'));o.push(svgTxt(R+10,Y(20)+20,'4 every 12 s, done at 60 s','el b','start'));
  o.push(svgTxt(R+10,Y(14)-6,'pipeline:','el r','start'));o.push(svgTxt(R+10,Y(14)+10,'first at 12 s, then','el r','start'));o.push(svgTxt(R+10,Y(14)+26,'1 every 3 s, done at 69 s','el r','start'));
  svg.innerHTML=o.join('');
}

/* Figure 4: false sharing */
const fl=document.getElementById('c8-flog');
const fdraw=m=>{
  const X=m==='packed'?[195,305,415,525]:[120,290,460,630],nodes=[],E=[],groups=[];
  X.forEach((x,i)=>{nodes.push({id:'c'+i,kind:'actor',ini:String(i+1),label:'core '+(i+1),ls:'r',x,y:50},{id:'v'+i,label:`counts[${i}]`,x,y:206,w:96,h:34,hl:m==='packed'?1:0});
    E.push({from:'c'+i,fs:'b',to:'v'+i,ts:'t',r:m==='packed'?1:0});
    if(m==='padded')groups.push({x:x-62,y:146,w:124,h:86,label:'line '+(i+1)});});
  if(m==='packed')groups.push({x:132,y:146,w:456,h:86,label:'one 64-byte cache line'});
  drawDiagram('c8-false',{w:720,h:262,nodes,edges:E,groups,notes:m==='packed'?[{x:360,y:254,text:'each write moves the line to that core and invalidates the other copies',r:1}]:[{x:375,y:254,text:'no two cores write to the same cache line'}]});
  fl.innerHTML=m==='packed'?'Four ints take 16 bytes, so they share one cache line. Every increment by any core pulls the whole line over and invalidates it everywhere else: <b>cache ping-pong without any shared data</b>.':'Each counter now sits in its own cache line, so each core keeps its line to itself. Same data, same code, <b>no false sharing</b>.';
  document.querySelectorAll('#c8-fsfig [data-fl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===m)));
};
document.querySelectorAll('#c8-fsfig [data-fl]').forEach(b=>b.addEventListener('click',()=>fdraw(b.dataset.fl)));
fdraw('packed');
