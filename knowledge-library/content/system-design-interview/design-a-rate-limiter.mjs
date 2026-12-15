import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: five rate-limiting algorithms */
const LIM=3;
const ALGS=[['token','Token bucket'],['leaky','Leaking bucket'],['fixed','Fixed window'],['slog','Sliding log'],['scount','Sliding counter']];
const PATS={steady:['Steady 4/s',Array.from({length:16},(_,k)=>+(0.1+0.25*k).toFixed(2))],
  burst:['Sudden burst',[...Array.from({length:10},(_,k)=>+(1+0.05*k).toFixed(2)),2.6,3.2,3.6]],
  edge:['Window edge',[0.75,0.82,0.9,1.05,1.12,1.2,2.5,2.9,3.4]]};
let alg='fixed',pat='edge';
const run=()=>{
  const arr=PATS[pat][1].slice().sort((a,b)=>a-b),res=[],samples=[],proc=[];
  let tokens=LIM,last=0,queue=0,nextOut=1/3,win=-1,cnt=0,prev=0,log=[],ai=0;
  const stateAt=t=>{if(alg==='token')return tokens;if(alg==='leaky')return queue;if(alg==='fixed')return cnt;if(alg==='slog')return log.filter(x=>x>t-1).length;
    const pos=t-Math.floor(t);return cnt+prev*(1-pos);};
  for(let step=0;step<=400;step++){const t=step/100;
    if(alg==='token'){tokens=Math.min(LIM,tokens+(t-last)*LIM);last=t;}
    if(alg==='leaky'){while(nextOut<=t+1e-9){if(queue>0){queue--;proc.push(+nextOut.toFixed(2));}nextOut+=1/3;}}
    if(alg==='fixed'||alg==='scount'){const w=Math.floor(t+1e-9);if(w!==win){prev=(w===win+1)?cnt:0;cnt=0;win=w;}}
    while(ai<arr.length&&arr[ai]<=t+1e-9){const at=arr[ai++];let ok=false;
      if(alg==='token'){if(tokens>=1){tokens-=1;ok=true;}}
      else if(alg==='leaky'){if(queue<LIM){queue++;ok=true;}}
      else if(alg==='fixed'){if(cnt<LIM){cnt++;ok=true;}}
      else if(alg==='slog'){log=log.filter(x=>x>at-1);log.push(at);ok=log.length<=LIM;}
      else{const pos=at-Math.floor(at);const est=cnt+prev*(1-pos);if(Math.floor(est)<LIM){cnt++;ok=true;}}
      res.push([at,ok]);}
    samples.push([t,stateAt(t)]);}
  return {res,samples,proc};
};
const draw=()=>{
  const {res,samples,proc}=run(),svg=document.getElementById('c4-svg'),W=720,X0=120,X1=700,o=[],X=t=>X0+t/4*(X1-X0);
  const PY=alg==='leaky'?96:0,SY0=PY?128:100,SY1=SY0+100,H=SY1+46;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  for(let s=0;s<=4;s++){o.push(`<line x1="${X(s)}" x2="${X(s)}" y1="30" y2="${SY1}" stroke="var(--line)" stroke-width="1" ${alg==='fixed'||alg==='scount'?'stroke-dasharray="4 3"':''}/>`);o.push(svgTxt(X(s),SY1+18,s+' s','el m'));}
  o.push(svgTxt(10,58,'requests','nl','start'));
  res.forEach(([t,ok])=>o.push(`<rect class="${ok?'fb':'fr'}" x="${X(t)-2}" y="${ok?40:44}" width="4" height="${ok?28:20}" rx="1"/>`));
  if(PY){o.push(svgTxt(10,PY+4,'processed','nl','start'));proc.forEach(t=>o.push(`<circle class="fo" cx="${X(t)}" cy="${PY}" r="5"/>`));}
  const lab={token:'tokens left',leaky:'queue length',fixed:'window count',slog:'log size',scount:'estimated count'}[alg];
  const vmax=Math.max(LIM+1,...samples.map(s=>s[1]));const Y=v=>SY1-v/vmax*(SY1-SY0);
  o.push(svgTxt(10,SY0+12,lab,'nl','start'));
  o.push(`<line x1="${X0}" x2="${X1}" y1="${Y(LIM)}" y2="${Y(LIM)}" stroke="var(--red)" stroke-width="1.2" stroke-dasharray="5 4"/>`);
  o.push(svgTxt(X0-6,Y(LIM)+4,alg==='token'?'capacity 3':alg==='leaky'?'queue size 3':'limit 3','el r','end'));
  o.push(svgTxt(X0-6,SY1+4,'0','el m','end'));
  let d='';samples.forEach(([t,v],i)=>{d+=(i?'L':'M')+X(t).toFixed(1)+','+Y(v).toFixed(1);});
  o.push(`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2"/>`);
  svg.innerHTML=o.join('');
  const acc=res.filter(r=>r[1]).map(r=>r[0]);let mx=0;acc.forEach(t=>{mx=Math.max(mx,acc.filter(u=>u>=t&&u<t+1).length);});
  document.getElementById('c4-stats').innerHTML=`<span><b>${acc.length}</b>allowed</span><span><b data-appearance="metric-accent">${res.length-acc.length}</b>dropped</span><span><b${mx>LIM?' data-appearance="metric-accent"':''}>${mx}</b>most allowed in any 1-second span</span>`;
  const why={token:'Up to 3 tokens accumulate, refilled at 3 per second; a burst can use the saved-up tokens at once, then requests pass only as tokens trickle back.',
    leaky:'Requests wait in a queue of 3 and leave at a steady 3 per second (dots). Bursts beyond the queue are dropped, and later requests can be dropped while old ones drain.',
    fixed:'Each whole second gets a fresh count of 3. Cheap, but two bursts either side of a boundary both fit.',
    slog:'Every request\'s timestamp is logged (even rejected ones), and only the last second counts. Exact, but the log can grow past the limit.',
    scount:'This second\'s count plus last second\'s count weighted by how much of it the rolling window still covers, rounded down. A cheap approximation of the log.'}[alg];
  const drop=res.length-acc.length;let extra='';
  if(mx>LIM&&alg==='fixed')extra=` <b>Here ${mx} requests got through within one second: double-dipping across a window boundary.</b>`;
  else if(mx>LIM&&(alg==='token'||alg==='leaky'))extra=` Up to ${mx} were accepted within one second: <b>by design</b>, the saved-up capacity absorbs a short burst.`;
  else if(mx>LIM)extra=` <b>Here ${mx} requests got through within one second</b>: the estimate assumes last second's requests were evenly spread.`;
  if(alg==='slog'&&drop>acc.length)extra+=` <b>Under sustained overload the log never empties</b>, because rejected timestamps are kept, so nearly everything is refused.`;
  document.getElementById('c4-log').innerHTML=why+extra;
  document.querySelectorAll('#c4-algs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.a===alg)));
  document.querySelectorAll('#c4-pats button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.p===pat)));
};
document.getElementById('c4-algs').innerHTML=ALGS.map(([k,t])=>`<button class="btn" data-a="${k}">${t}</button>`).join('');
document.getElementById('c4-pats').innerHTML=Object.entries(PATS).map(([k,[t]])=>`<button class="btn" data-p="${k}">${t}</button>`).join('');
document.querySelectorAll('#c4-algs button').forEach(b=>b.addEventListener('click',()=>{alg=b.dataset.a;draw();}));
document.querySelectorAll('#c4-pats button').forEach(b=>b.addEventListener('click',()=>{pat=b.dataset.p;draw();}));
draw();

/* Figure 2: middleware returns 429 */
drawSeq('c4-mid',{w:740,h:260,
  lanes:[{id:'c',label:'client',x:110},{id:'m',label:'rate limiter middleware',x:370},{id:'a',label:'API servers',x:630}],
  msgs:[{f:'c',t:'m',y:80,label:'request 1'},{f:'m',t:'a',y:80,label:'forwarded'},{f:'c',t:'m',y:128,label:'request 2'},{f:'m',t:'a',y:128,label:'forwarded'},
        {f:'c',t:'m',y:176,label:'request 3'},{f:'m',t:'c',y:214,label:'429 Too Many Requests',r:1}],
  notes:[{x:630,y:246,text:'limit: 2 requests per second',c:'m'}]});

/* Figure 3: high-level architecture */
drawDiagram('c4-hl',{w:760,h:290,
  nodes:[{id:'c',kind:'actor',label:'client',x:80,y:110},{id:'m',label:'Rate limiter middleware',x:350,y:110,h:40,hl:1},
         {id:'r',kind:'store',label:'Redis: counters',x:350,y:236,h:30},{id:'a',label:'API servers',x:640,y:110,h:40}],
  edges:[{from:'c',fs:'r',to:'m',ts:'l',label:'request'},{from:'m',fs:'r',to:'a',ts:'l',label:'if under limit'},
         {from:'m',fs:'b',to:'r',ts:'t',label:'fetch, INCR, EXPIRE'}]});

/* Figure 4: detailed design */
drawDiagram('c4-detail',{w:760,h:360,
  nodes:[
    {id:'rules',kind:'store',label:'Rules (on disk)',x:100,y:60,h:30},{id:'wk',label:'Workers',x:310,y:60,w:110,h:36},{id:'rc',kind:'store',label:'Cached rules',x:540,y:60,h:30},
    {id:'c',kind:'actor',label:'client',ls:'b',x:70,y:190},{id:'rl',label:'Rate limiter middleware',x:330,y:190,h:40,hl:1},{id:'api',label:'API servers',x:630,y:190,h:40},
    {id:'redis',kind:'store',label:'Redis: counters, timestamps',x:330,y:310,h:30},{id:'mq',kind:'ext',label:'Message queue',x:630,y:310,h:36}],
  edges:[
    {from:'rules',fs:'r',to:'wk',ts:'l',label:'pull'},{from:'wk',fs:'r',to:'rc',ts:'l',label:'store'},
    {from:'rc',fs:'b',to:'rl',ts:'t',fo:0,tO:40,label:'load rules',seg:1},
    {from:'c',fs:'r',fo:-10,to:'rl',ts:'l',tO:-10,label:'request'},{from:'rl',fs:'l',fo:10,to:'c',ts:'r',tO:10,label:'429',ls:'b',r:1},
    {from:'rl',fs:'r',fo:-10,to:'api',ts:'l',tO:-10,label:'allowed'},
    {from:'rl',fs:'b',to:'redis',ts:'t'},
    {from:'rl',fs:'r',fo:10,to:'mq',ts:'l',mid:480,label:'throttled: queue',seg:1,r:1}]
});

/* Figure 5: race condition */
drawSeq('c4-race',{w:740,h:300,
  lanes:[{id:'a',label:'request 1',x:110},{id:'r',label:'Redis counter',x:370},{id:'b',label:'request 2',x:630}],
  msgs:[{f:'a',t:'r',y:80,label:'read'},{f:'r',t:'a',y:106,label:'3'},{f:'b',t:'r',y:140,label:'read'},{f:'r',t:'b',y:166,label:'3'},
        {f:'a',t:'r',y:206,label:'write 3 + 1 = 4'},{f:'b',t:'r',y:242,label:'write 3 + 1 = 4',r:1}],
  notes:[{x:370,y:284,text:'two requests counted, but the counter only rose by one (should be 5)',r:1}]});

/* Figure 6: shared counters */
drawDiagram('c4-sync',{w:760,h:290,
  nodes:[{id:'c1',kind:'actor',ini:'1',label:'client 1',ls:'b',x:80,y:80},{id:'c2',kind:'actor',ini:'2',label:'client 2',ls:'b',x:80,y:220},
         {id:'r1',label:'Rate limiter 1',x:340,y:80,h:36},{id:'r2',label:'Rate limiter 2',x:340,y:220,h:36},{id:'rd',kind:'store',label:'Redis (shared counters)',x:610,y:150,h:30,hl:1}],
  edges:[{from:'c1',fs:'r',fo:-6,to:'r1',ts:'l',tO:-6},{from:'c2',fs:'r',fo:6,to:'r2',ts:'l',tO:6},
         {from:'c1',fs:'r',fo:6,to:'r2',ts:'l',tO:-6,mid:190},{from:'c2',fs:'r',fo:-6,to:'r1',ts:'l',tO:6,mid:220},
         {from:'r1',fs:'r',to:'rd',ts:'l',tO:-10},{from:'r2',fs:'r',to:'rd',ts:'l',tO:10}],
  notes:[{x:200,y:280,text:'any client may reach any limiter',c:'m'}]});
