import { drawDiagram, drawSeq, esc, arrowDefs } from '../figures.js';

/* Figure 1: CV queue */
drawDiagram('c30-cv',{w:700,h:250,
 nodes:[{id:'w',x:100,y:60,h:48,label:'thread A (holds m)\ncondition false'},{id:'q',x:350,y:60,h:44,label:'condition variable c:\nqueue of sleepers',hl:1},{id:'s',x:600,y:60,h:48,label:'thread B (holds m)\nchanges state'},
  {id:'r',x:350,y:190,h:44,label:'A ready: reacquires m,\nthen wait returns'}],
 edges:[{from:'w',fs:'r',to:'q',ts:'l',label:'wait(c, m)'},{from:'s',fs:'l',to:'q',ts:'r',label:'signal(c)',r:1},{from:'q',fs:'b',to:'r',ts:'t',label:'one sleeper moves',ls:'r',r:1}],
 notes:[{x:100,y:118,text:'releases m and sleeps,',c:'m'},{x:100,y:134,text:'in one atomic step',c:'m'}]});

/* Figure 2: join */
drawSeq('c30-join',{w:680,h:330,
 lanes:[{id:'p',x:150,label:'parent: thr_join()'},{id:'c',x:520,label:'child: thr_exit()'}],
 marks:[{lane:'p',y:66,text:'lock(m)'},{lane:'p',y:100,text:'while (done == 0)'},{lane:'p',y:134,text:'wait(c, m): sleeps',r:1},{lane:'c',y:168,text:'lock(m); done = 1'},{lane:'c',y:236,text:'unlock(m)'},{lane:'p',y:270,text:'wakes holding m; done == 1'},{lane:'p',y:304,text:'unlock(m); continue'}],
 msgs:[{f:'c',t:'p',y:202,label:'signal(c)',r:1}]});

/* Figure 3: producer/consumer simulator */
{
const C=['c1 lock(m)','c2 '+'?? (count == 0)','c3 wait(cv, m)','c4 get()','c5 signal(cv)','c6 unlock(m)'];
const P=['p1 lock(m)','p2 '+'?? (count == 1)','p3 wait(cv, m)','p4 put(i)','p5 signal(cv)','p6 unlock(m)'];
let ver=1,st,si;
const SCHED={1:[['c1',3],['p',8],['c2',5],['c1',2]],2:[['c1',3],['c2',3],['p',8],['c1',8],['c2',3]],3:[['c1',3],['c2',3],['p',8],['c1',8],['c2',3],['p',5],['c2',6]]};
const flat=v=>SCHED[v].flatMap(([t,n])=>Array(n).fill(t));
const reset=()=>{st={T:{c1:{pc:1,s:'run'},c2:{pc:1,s:'run'},p:{pc:1,s:'run'}},count:0,lock:null,q:{cv:[],fill:[],empty:[]},log:[],crash:false,item:0};si=0;};
const cvOf=(t,act)=>ver<3?'cv':(t==='p'?(act==='wait'?'empty':'fill'):(act==='wait'?'fill':'empty'));
const name=t=>t==='p'?'Tp':t==='c1'?'Tc1':'Tc2';
const step=t=>{const th=st.T[t],isP=t==='p';if(st.crash)return;
  if(th.s==='sleep'){st.log.push(`${name(t)} is asleep, cannot run`);return;}
  if(th.s==='woke'){if(st.lock){st.log.push(`${name(t)} needs the lock`);return;}st.lock=t;th.s='run';th.pc=ver===1?4:2;st.log.push(`${name(t)} returns from wait (lock reacquired)`);return;}
  const pc=th.pc;
  if(pc===1){if(st.lock&&st.lock!==t){st.log.push(`${name(t)} blocks on the lock`);return;}st.lock=t;th.pc=2;st.log.push(`${name(t)} ${isP?'p1':'c1'}: lock`);}
  else if(pc===2){const must=isP?st.count===1:st.count===0;th.pc=must?3:4;st.log.push(`${name(t)} ${isP?'p2':'c2'}: count = ${st.count}, ${must?'must wait':'go ahead'}`);}
  else if(pc===3){const cv=cvOf(t,'wait');st.lock=null;th.s='sleep';st.q[cv].push(t);st.log.push(`${name(t)} ${isP?'p3':'c3'}: wait on ${cv}, releases lock`);}
  else if(pc===4){if(isP){if(st.count===1){st.crash=true;st.log.push('Tp p4: put on a FULL buffer: assertion fails!');return;}st.count=1;st.item++;st.log.push(`Tp p4: put item ${st.item}`);}
    else{if(st.count===0){st.crash=true;st.log.push(`${name(t)} c4: get from an EMPTY buffer: assertion fails!`);return;}st.count=0;st.log.push(`${name(t)} c4: get item ${st.item}`);}th.pc=5;}
  else if(pc===5){const cv=cvOf(t,'signal'),w=st.q[cv].shift();if(w){st.T[w].s='woke';}st.log.push(`${name(t)} ${isP?'p5':'c5'}: signal ${cv}${w?` → wakes ${name(w)}`:' (no sleepers)'}`);th.pc=6;}
  else if(pc===6){st.lock=null;th.pc=1;st.log.push(`${name(t)} ${isP?'p6':'c6'}: unlock`);}};
const draw=()=>{let o='';const W=ver===1?'if':'while';const cvW=t=>ver<3?'cv':t==='p'?'empty':'fill',cvS=t=>ver<3?'cv':t==='p'?'fill':'empty';
  [['c1',20],['c2',240],['p',460]].forEach(([t,x])=>{const th=st.T[t],L=t==='p'?P:C;o+=`<text class="nl" x="${x+100}" y="16" text-anchor="middle">${name(t)} (${th.s==='run'?'running':th.s==='sleep'?'asleep':'woken, ready'})</text>`;
    L.forEach((l,i)=>{let s=l.replace('??',W);if(i===2)s=s.replace('cv',cvW(t));if(i===4)s=s.replace('cv',cvS(t));const cur=th.pc===i+1;o+=`<rect class="nd ce ${cur?(th.s==='sleep'?'b':'h'):''}" x="${x}" y="${24+i*24}" width="200" height="21" rx="3"/><text class="el mono" x="${x+6}" y="${39+i*24}">${esc(s)}</text>`;});});
  o+=`<text class="el" x="20" y="186">buffer count: <tspan class="nl">${st.count}</tspan></text><text class="el" x="180" y="186">lock: ${st.lock?name(st.lock):'free'}</text>`;
  const qs=ver<3?[['cv',st.q.cv]]:[['fill',st.q.fill],['empty',st.q.empty]];
  o+=`<text class="el" x="320" y="186">sleeping on ${qs.map(([n,q])=>`${n}: [${q.map(name).join(', ')||'–'}]`).join('   ')}</text>`;
  st.log.slice(-5).forEach((l,i)=>o+=`<text class="el${l.includes('assertion')?' r':' m'}" x="20" y="${210+i*17}">${esc(l)}</text>`);
  const sv=document.getElementById('c30-pc');sv.setAttribute('viewBox','0 0 680 296');sv.innerHTML=o;
  const S=flat(ver),allAsleep=['c1','c2','p'].every(t=>st.T[t].s==='sleep');
  document.getElementById('c30-log').innerHTML=st.crash?'<b>Broken</b>: the woken consumer didn\'t re-check, and another consumer had already emptied the buffer.':allAsleep?'<b>Broken</b>: all three threads are asleep. The consumer\'s signal woke the other consumer instead of the producer.':si>=S.length?(ver===3?'<b>Works</b>: same schedule, and every item is produced and consumed.':'End of schedule.'):`Schedule step ${si} of ${S.length}: next to run is ${name(S[si])}.`;
  document.querySelectorAll('[data-c30v]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c30v===ver)));};
const adv=()=>{const S=flat(ver);if(si<S.length&&!st.crash){step(S[si]);si++;}};
document.querySelectorAll('[data-c30v]').forEach(b=>b.addEventListener('click',()=>{ver=+b.dataset.c30v;reset();draw();}));
document.getElementById('c30-step').addEventListener('click',()=>{adv();draw();});
document.getElementById('c30-all').addEventListener('click',()=>{for(let i=0;i<60;i++)adv();draw();});
document.getElementById('c30-reset').addEventListener('click',()=>{reset();draw();});
reset();draw();
}

/* Figure 4: ring buffer */
{
let o=arrowDefs('c30-ring');const N=8,use=2,fill=5,cx=180,cy=110,R=80;
for(let i=0;i<N;i++){const a=-Math.PI/2+i*2*Math.PI/N,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),full=i>=use&&i<fill;o+=`<rect class="nd ce ${full?'h':i===fill?'b':''}" x="${x-22}" y="${y-16}" width="44" height="32" rx="5"/><text class="el" x="${x}" y="${y+5}" text-anchor="middle">${i}</text>`;}
o+=`<text class="el" x="400" y="30">slots 2–4 hold items (red); use = 2, fill = 5 (blue)</text><text class="el" x="400" y="70">count = 3 of 8 slots</text><text class="el m" x="400" y="96">put: buffer[fill] = v; fill = (fill + 1) % 8; count++</text><text class="el m" x="400" y="116">get: v = buffer[use]; use = (use + 1) % 8; count--</text><text class="el m" x="400" y="142">producer waits on empty only if count == 8</text><text class="el m" x="400" y="162">consumer waits on fill only if count == 0</text>`;
const sv=document.getElementById('c30-ring');sv.setAttribute('viewBox','0 0 700 226');sv.innerHTML=o;
}

/* Figure 5: Mesa vs Hoare */
{
let o='';const row=(y,title,ev)=>{o+=`<text class="nl" x="20" y="${y+16}">${title}</text>`;let x=110;ev.forEach(([t,c])=>{const w=t.length*6.6+18;o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="${w}" height="24" rx="4"/><text class="el" x="${x+w/2}" y="${y+16}" text-anchor="middle">${t}</text>`;x+=w+6;});};
row(14,'Mesa',[['P signals: C ready','b'],['C2 runs, takes item','h'],['C runs: must re-check','g']]);
row(56,'Hoare',[['P signals','b'],['C runs at once, state as signalled','g']]);
o+=`<text class="el m" x="110" y="106">Mesa is what real systems build, so waiters loop: while (condition false) wait();</text>`;
const sv=document.getElementById('c30-mesa');sv.setAttribute('viewBox','0 0 680 116');sv.innerHTML=o;
}

/* Figure 6: covering */
{
let o='';const panel=(x,t,res)=>{o+=`<text class="nl" x="${x}" y="18">${t}</text>`;res.forEach(([l,c],i)=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${28+i*30}" width="300" height="26" rx="4"/><text class="el" x="${x+8}" y="${46+i*30}">${l}</text>`;});};
panel(20,'free(50) then signal',[['Ta waits for 100, Tb waits for 10','g'],['signal wakes Ta (say)','b'],['Ta: 50 < 100, sleeps again','h'],['Tb: still asleep though it could run','h']]);
panel(360,'free(50) then broadcast',[['Ta waits for 100, Tb waits for 10','g'],['broadcast wakes Ta and Tb','b'],['Tb: 50 ≥ 10, allocates and runs','b'],['Ta: re-checks, sleeps again (wasted wake-up)','g']]);
const sv=document.getElementById('c30-cover');sv.setAttribute('viewBox','0 0 680 152');sv.innerHTML=o;
}
