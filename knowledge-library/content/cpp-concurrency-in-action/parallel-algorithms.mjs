import { drawDiagram, svgTxt, esc } from '../figures.js';

/* Figure 1: execution-policy checker */
const SC=[
 {k:'inc',b:'Increments its own element',code:'for_each(policy, v.begin(), v.end(), [](int& x){ ++x; })',
  v:[['ok','fine'],['ok','fine'],['ok','fine'],['ok','fine']],log:'Each call touches only its own element and uses no synchronisation, so every policy is fine. This is the ideal case for <b>par</b> or <b>par_unseq</b>.'},
 {k:'cnt',b:'Bumps a shared plain int',code:'for_each(policy, v.begin(), v.end(), [&](int& x){ x = ++count; })',
  v:[['ok','1..1000 in order'],['ok','1..1000, any order'],['bad','undefined: data race'],['bad','undefined: data race']],log:'Every call modifies the same <code>count</code>. Under <b>par</b> that is a data race, and so <b>undefined behaviour</b>, even if the library happens to run it on one thread. Under <b>seq</b> it works, but the order is unspecified.'},
 {k:'atom',b:'Bumps a shared std::atomic<int>',code:'std::atomic<int> count; ... [&](int& x){ x = ++count; }',
  v:[['ok','fine'],['ok','fine'],['ok','legal, but serialised'],['bad','undefined: atomics']],log:'An atomic counter makes <b>par</b> legal again (though every step now contends for one variable, which may defeat the point). <b>par_unseq</b> forbids any synchronisation, atomics included.'},
 {k:'mx',b:'Locks a mutex inside each element',code:'[](X& x){ x.increment(); }   // increment() locks X\'s own mutex',
  v:[['ok','fine'],['ok','fine'],['ok','fine'],['bad','undefined: uses a mutex']],log:'The book\'s first design: per-element mutexes are fine with <b>par</b> (and give other threads per-element access) but rule out <b>par_unseq</b>.'},
 {k:'outer',b:'Plain elements, container locked outside',code:'std::lock_guard g(whole); for_each(policy, ..., [](Y& y){ y.increment(); })',
  v:[['ok','fine'],['ok','fine'],['ok','fine'],['ok','fine']],log:'The book\'s second design: no synchronisation inside the call, so even <b>par_unseq</b> is allowed. The cost: other threads wait for the whole operation, not one element.'},
 {k:'thr',b:'Throws an exception',code:'for_each(policy, v.begin(), v.end(), [](auto x){ throw my_error(); })',
  v:[['ok','propagates to caller'],['bad','std::terminate()'],['bad','std::terminate()'],['bad','std::terminate()']],log:'This is the one place <b>seq</b> differs from passing no policy at all: with any standard policy, an escaping exception <b>terminates the program</b>.'}];
let sc='cnt';
const host=document.getElementById('c10-scen');
host.innerHTML=SC.map(s=>`<button class="btn" data-sc="${s.k}" aria-pressed="${s.k===sc}">${esc(s.b)}</button>`).join('');
const gdraw=()=>{
  const S=SC.find(s=>s.k===sc),svg=document.getElementById('c10-grid'),o=[];
  svg.setAttribute('viewBox','0 0 720 170');
  o.push(svgTxt(360,24,S.code,'el m'));
  const heads=['no policy','seq','par','par_unseq'];
  heads.forEach((h,i)=>{const x=95+i*177;o.push(svgTxt(x,60,h,'nl'));
    const [st,t]=S.v[i];o.push(`<rect class="nd${st==='bad'?' hl':''}" x="${x-80}" y="76" width="160" height="62" rx="8"/>`);
    o.push(svgTxt(x,102,st==='bad'?'✗ not allowed':'✓ allowed',st==='bad'?'nl r':'nl'));o.push(svgTxt(x,124,t,st==='bad'?'el r':'el'));});
  svg.innerHTML=o.join('');
  document.getElementById('c10-log').innerHTML=S.log;
  host.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sc===sc)));
};
host.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{sc=b.dataset.sc;gdraw();}));
gdraw();

/* Figure 2: what each policy lets the library do */
{
  const svg=document.getElementById('c10-agents'),o=[],X0=150,U=60;
  svg.setAttribute('viewBox','0 0 720 300');
  const blk=(row,col,label,len=1,red=0)=>{const y=row,x=X0+col*U;o.push(`<rect class="nd${red?' hl':''}" x="${x+2}" y="${y-13}" width="${len*U-4}" height="26" rx="4"/>`);o.push(svgTxt(x+len*U/2,y+4.5,label,red?'el r':'el'));};
  o.push(svgTxt(16,30,'seq','nl','start'));o.push(svgTxt(16,56,'calling thread','el m','start'));
  [3,1,2,5,4,8,6,7].forEach((n,i)=>blk(52,i,String(n)));
  o.push(svgTxt(16,104,'par','nl','start'));
  [[1,4,7],[2,5,8],[3,6]].forEach((r,t)=>{o.push(svgTxt(16,130+t*32,'thread '+'ABC'[t],'el m','start'));r.forEach((n,i)=>blk(126+t*32,i*2,String(n),2));});
  o.push(svgTxt(16,238,'par_unseq','nl','start'));
  o.push(svgTxt(16,264,'thread A','el m','start'));o.push(svgTxt(16,292,'thread B','el m','start'));
  [['1a',0],['2a',1],['1b',2],['3a',3],['2b',4],['5',5],['3b',6],['7',7]].forEach(([n,c])=>blk(260,c,n,1,n==='3a'));
  [['4',0],['6',1],['3c',2],['8a',3],['8b',4]].forEach(([n,c])=>blk(288,c,n,1,n==='3c'));
  o.push(svgTxt(X0+5*U,238,'3 starts on A and finishes on B','el r','start'));
  svg.innerHTML=o.join('');
}

/* Figure 3: transform_reduce for visit counting */
drawDiagram('c10-visits',{w:760,h:290,
  nodes:[
    {id:'L',kind:'store',label:'log lines\n(millions)',x:90,y:150,h:56},
    {id:'p1',label:'parse_log_line',x:280,y:70,h:34},{id:'p2',label:'parse_log_line',x:280,y:150,h:34},{id:'p3',label:'parse_log_line',x:280,y:230,h:34},
    {id:'m1',label:'partial map',x:480,y:110,h:34},{id:'m2',label:'partial map',x:480,y:190,h:34},
    {id:'F',label:'visits per page',x:660,y:150,h:40,hl:1}],
  edges:[
    {from:'L',fs:'r',fo:-14,to:'p1',ts:'l'},{from:'L',fs:'r',to:'p2',ts:'l'},{from:'L',fs:'r',fo:14,to:'p3',ts:'l'},
    {from:'p1',fs:'r',to:'m1',ts:'l',tO:-8},{from:'p2',fs:'r',to:'m1',ts:'l',tO:8},{from:'p2',fs:'r',fo:8,to:'m2',ts:'l',tO:-8},{from:'p3',fs:'r',to:'m2',ts:'l',tO:8},
    {from:'m1',fs:'r',to:'F',ts:'l',tO:-10},{from:'m2',fs:'r',to:'F',ts:'l',tO:10}],
  notes:[{x:280,y:24,text:'transform: each line, any thread',c:'m'},{x:570,y:24,text:'reduce: combine_visits, any order',c:'m'},
         {x:420,y:276,text:'combine_visits accepts map+map, record+map, map+record, record+record',c:'b'}]
});
