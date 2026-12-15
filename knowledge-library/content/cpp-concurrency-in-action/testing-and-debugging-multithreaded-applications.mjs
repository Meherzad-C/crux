import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: bug taxonomy */
drawDiagram('c11-hero',{w:760,h:300,
  nodes:[
    {id:'root',label:'concurrency-related bugs',x:380,y:40,h:36},
    {id:'B',label:'unwanted blocking',x:175,y:130,h:36},
    {id:'R',label:'race conditions',x:580,y:130,h:36,hl:1},
    {id:'d',label:'deadlock',x:70,y:226,h:36},{id:'l',label:'livelock',x:175,y:226,h:36},{id:'io',label:'blocking on\nexternal input',x:300,y:226,h:48},
    {id:'dr',label:'data races',x:460,y:226,h:36},{id:'bi',label:'broken\ninvariants',x:580,y:226,h:48},{id:'lt',label:'lifetime\nissues',x:700,y:226,h:48}],
  edges:[
    {from:'root',fs:'b',fo:-60,to:'B',ts:'t'},{from:'root',fs:'b',fo:60,to:'R',ts:'t',r:1},
    {from:'B',fs:'b',fo:-30,to:'d',ts:'t'},{from:'B',fs:'b',to:'l',ts:'t'},{from:'B',fs:'b',fo:30,to:'io',ts:'t'},
    {from:'R',fs:'b',fo:-30,to:'dr',ts:'t',r:1},{from:'R',fs:'b',to:'bi',ts:'t',r:1},{from:'R',fs:'b',fo:30,to:'lt',ts:'t',r:1}],
  notes:[{x:185,y:284,text:'visible: something hangs or spins',c:'m'},{x:580,y:284,text:'silent: symptoms surface far from the cause',r:1}]
});

/* Figure 2: lost update, brute force vs exhaustive */
const ALL=[['R1','W1','R2','W2'],['R1','R2','W1','W2'],['R1','R2','W2','W1'],['R2','R1','W1','W2'],['R2','R1','W2','W1'],['R2','W2','R1','W1']];
const exec=seq=>{let c=0;const reg={},steps=[];seq.forEach(s=>{const t=s[1];if(s[0]==='R'){reg[t]=c;steps.push(`T${t} reads ${c}`);}else{c=reg[t]+1;steps.push(`T${t} writes ${c}`);}});return {c,steps};};
let sm='single',runs=0,fails=0,last=null,view='last';
const pick=()=>{const p=sm==='single'?0.01:0.35;if(Math.random()<p)return ALL[1+Math.floor(Math.random()*4)];return Math.random()<.5?ALL[0]:ALL[5];};
const draw=()=>{
  const svg=document.getElementById('c11-svg'),o=[];
  if(view==='all'){
    svg.setAttribute('viewBox',`0 0 720 ${40+6*38}`);
    o.push(svgTxt(16,22,'every possible order of the four steps','nl','start'));
    ALL.forEach((sq,i)=>{const r=exec(sq),y=50+i*38;o.push(svgTxt(16,y+4,(i+1)+'.','el m','start'));
      r.steps.forEach((s,k)=>{const x=44+k*118;o.push(`<rect class="nd" x="${x}" y="${y-13}" width="110" height="26" rx="4"/>`);o.push(svgTxt(x+55,y+4.5,s,s.startsWith('T2')?'el b':'el'));});
      o.push(svgTxt(530,y+4,r.c===2?'counter = 2  correct':'counter = 1  lost update',r.c===2?'el':'el r','start'));});
  }else{
    svg.setAttribute('viewBox','0 0 720 120');
    o.push(svgTxt(16,24,last?'last run: the order the scheduler happened to choose':'press "Run test once"','nl','start'));
    if(last){const r=exec(last);
      r.steps.forEach((s,k)=>{const x=16+k*126;o.push(`<rect class="nd" x="${x}" y="50" width="116" height="30" rx="4"/>`);o.push(svgTxt(x+58,69.5,s,s.startsWith('T2')?'el b':'el'));});
      o.push(`<rect class="nd${r.c===2?'':' hl'}" x="530" y="46" width="174" height="38" rx="6"/>`);
      o.push(svgTxt(617,69.5,r.c===2?'counter = 2: pass':'counter = 1: FAIL',r.c===2?'nl':'nl r'));}
  }
  svg.innerHTML=o.join('');
  document.getElementById('c11-stats').innerHTML=`<span><b>${runs.toLocaleString()}</b>test runs</span><span><b class="metric-accent">${fails.toLocaleString()}</b>failures seen</span><span><b>${runs?(fails/runs*100).toFixed(1):'0.0'}%</b>failure rate</span>`;
};
const runN=n=>{for(let i=0;i<n;i++){last=pick();runs++;if(exec(last).c!==2)fails++;}view='last';draw();
  document.getElementById('c11-log').innerHTML=fails===0?`${runs.toLocaleString()} run${runs>1?'s':''}, no failures. ${sm==='single'?'On one core, the scheduler rarely switches threads inside such short code, so the race hides. <b>False confidence.</b>':'Keep going: the race is there.'}`
    :`<b>The race showed up</b> in ${fails.toLocaleString()} of ${runs.toLocaleString()} runs. ${sm==='single'?'Rare on one core, but real.':'Truly parallel threads interleave far more often.'}`;};
document.getElementById('c11-run1').addEventListener('click',()=>runN(1));
document.getElementById('c11-run1k').addEventListener('click',()=>runN(1000));
document.getElementById('c11-all').addEventListener('click',()=>{view='all';draw();document.getElementById('c11-log').innerHTML='Checking all 6 interleavings (what a combination-simulation tool does, guided by the memory model): <b>4 of 6 lose an update</b>. Exhaustive, so the bug cannot hide; but the count explodes as threads and steps grow.';});
document.getElementById('c11-reset').addEventListener('click',()=>{runs=fails=0;last=null;view='last';draw();document.getElementById('c11-log').innerHTML='Counters reset.';});
document.querySelectorAll('#c11-race [data-sm]').forEach(b=>b.addEventListener('click',()=>{sm=b.dataset.sm;runs=fails=0;last=null;view='last';
  document.querySelectorAll('#c11-race [data-sm]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();
  document.getElementById('c11-log').innerHTML=sm==='single'?'Single-core machine: threads mostly run their short code without interruption.':'Multicore machine: both threads really run at once.';}));
draw();document.getElementById('c11-log').innerHTML='Two threads, one shared counter, no lock. Try <b>Run 1,000 times</b> on each machine, then <b>Check every interleaving</b>.';

/* Figure 3: test harness with ready promises and a go signal */
drawSeq('c11-seq',{w:760,h:356,
  lanes:[{id:'m',label:'main (test) thread',x:130},{id:'p',label:'push task',x:420},{id:'q',label:'pop task',x:650}],
  msgs:[{f:'p',t:'m',y:80,label:'push_ready.set_value()'},{f:'q',t:'m',y:118,label:'pop_ready.set_value()'},
        {f:'m',t:'p',y:196,label:'go.set_value(): both released',r:1},{f:'m',t:'q',y:212,r:1},
        {f:'p',t:'m',y:284,label:'get(): push done'},{f:'q',t:'m',y:304,label:'get() returns 42',ls:'b'}],
  marks:[{lane:'m',y:158,text:'wait for both ready'},{lane:'p',y:158,text:'wait on go'},{lane:'q',y:158,text:'wait on go'},
         {lane:'p',y:248,text:'q.push(42)'},{lane:'q',y:248,text:'q.pop()'},{lane:'m',y:338,text:'assert q.empty()'}]
});
