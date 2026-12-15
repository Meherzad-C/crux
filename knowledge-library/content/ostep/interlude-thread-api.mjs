import { drawSeq, esc, arrowDefs } from '../figures.js';

/* Figure 1: create anatomy */
{
let o=arrowDefs('c27-create');const A=[['&thread','handle the call fills in'],['attr','NULL = defaults'],['start_routine','void *f(void *)'],['arg','passed to f']];
o+=`<text class="nl mono" x="20" y="24">pthread_create(</text>`;
A.forEach(([a,d],i)=>{const x=20+i*165;o+=`<rect class="nd ce ${i===2?'h':'b'}" x="${x}" y="36" width="150" height="34"/><text class="cv mono" x="${x+75}" y="58" text-anchor="middle">${esc(a)}</text><text class="el m" x="${x+75}" y="88" text-anchor="middle">${d}</text>`;});
o+=`<rect class="nd hl" x="230" y="128" width="220" height="56" rx="8"/><text class="nl" x="340" y="150" text-anchor="middle">new thread, own stack</text><text class="el mono" x="340" y="170" text-anchor="middle">runs start_routine(arg)</text>`;
o+=`<path class="e r" d="M425,92 V114 H360 V124" fill="none" marker-end="url(#c27-create-r)"/><path class="e r" d="M590,92 V114 H380 V124" fill="none" marker-end="url(#c27-create-r)"/>`;
o+=`<path class="e" d="M95,92 V156 H226" fill="none" marker-end="url(#c27-create-a)"/><text class="el m" x="100" y="150">identifies</text>`;
const sv=document.getElementById('c27-create');sv.setAttribute('viewBox','0 0 680 196');sv.innerHTML=o;
}

/* Figure 2: join */
drawSeq('c27-join',{w:680,h:300,
 lanes:[{id:'m',x:130,label:'main'},{id:'t',x:500,label:'new thread'}],
 msgs:[{f:'m',t:'t',y:74,label:'create(&p, NULL, worker, &args)'},{f:'t',t:'m',y:226,label:'return pointer to heap result',r:1}],
 marks:[{lane:'m',y:120,text:'join(p, &result): waits'},{lane:'t',y:120,text:'unpack args'},{lane:'t',y:170,text:'r = malloc(...); fill in'},{lane:'m',y:268,text:'read result fields'}]});

/* Figure 3: dangling */
{
let o=arrowDefs('c27-dangle');
const fr=(x,title,live)=>{o+=`<text class="nl" x="${x+130}" y="18" text-anchor="middle">${title}</text><rect class="grp" x="${x}" y="28" width="260" height="120" rx="10"/><text class="gl" x="${x+12}" y="48">thread's stack</text>`;
 o+=`<rect class="nd ce ${live?'b':'h'}" x="${x+60}" y="70" width="140" height="34"/><text class="cv" x="${x+130}" y="92" text-anchor="middle">${live?'local r = {1, 2}':'(freed, reused)'}</text>`;
 o+=`<rect class="nd ce" x="${x+60}" y="170" width="140" height="30"/><text class="el" x="${x+130}" y="190" text-anchor="middle">main's pointer</text><line class="e${live?'':' r'}" x1="${x+130}" y1="168" x2="${x+130}" y2="108" marker-end="url(#c27-dangle-${live?'a':'r'})"/>`;};
fr(30,'while the thread runs',true);fr(380,'after the thread returns',false);
o+=`<text class="el r" x="510" y="226" text-anchor="middle">dangling: undefined results</text>`;
const sv=document.getElementById('c27-dangle');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=o;
}

/* Figure 4: condition variable stepper */
{
// each step: [who, action, lockHolder, ready, waiterState]
const SC=[
 [['W','lock(m)','W',0,'running'],['W','while (ready == 0): true','W',0,'running'],['W','wait(c, m): release m, sleep','–',0,'asleep'],['S','lock(m)','S',0,'asleep'],['S','ready = 1','S',1,'asleep'],['S','signal(c): wake W','S',1,'woken, needs m'],['S','unlock(m)','–',1,'woken, needs m'],['W','wait returns: reacquire m','W',1,'running'],['W','while (ready == 0): false','W',1,'running'],['W','unlock(m); proceed','–',1,'done']],
 [['S','lock(m)','S',0,'not started'],['S','ready = 1','S',1,'not started'],['S','signal(c): nobody waiting','S',1,'not started'],['S','unlock(m)','–',1,'not started'],['W','lock(m)','W',1,'running'],['W','while (ready == 0): false','W',1,'running'],['W','unlock(m); proceed','–',1,'done']],
 [['W','lock(m)','W',0,'running'],['W','if (ready == 0): true','W',0,'running'],['W','wait(c, m): release m, sleep','–',0,'asleep'],['W','spurious wake-up: reacquire m','W',0,'running'],['W','unlock(m); proceed','–',0,'BUG: ready is still 0']],
 [['W','lock(m)','W',0,'running'],['W','while (ready == 0): true','W',0,'running'],['W','wait(c, m): release m, sleep','–',0,'asleep'],['W','spurious wake-up: reacquire m','W',0,'running'],['W','while (ready == 0): still true','W',0,'running'],['W','wait(c, m): sleep again','–',0,'asleep'],['S','lock m; ready = 1; signal; unlock','–',1,'woken, needs m'],['W','reacquire m; while: false','W',1,'running'],['W','unlock(m); proceed','–',1,'done']]];
let sc=0,s=0;
const draw=()=>{const S=SC[sc],cur=S[s];let o='';
  o+=`<text class="nl" x="110" y="18" text-anchor="middle">waiter (W)</text><text class="nl" x="420" y="18" text-anchor="middle">signaller (S)</text><text class="nl" x="610" y="18" text-anchor="middle">state</text>`;
  S.slice(0,s+1).forEach(([w,a],i)=>{const x=w==='W'?10:300,y=28+i*26,last=i===s;o+=`<rect class="nd ce ${last?(cur[4].startsWith('BUG')?'h':'b'):'g'}" x="${x}" y="${y}" width="250" height="22" rx="4"/><text class="el mono" x="${x+8}" y="${y+16}">${esc(a)}</text>`;});
  const row=(y,l,v,cls)=>o+=`<text class="el m" x="560" y="${y}">${l}</text><text class="nl${cls?' '+cls:''}" x="560" y="${y+18}">${v}</text>`;
  row(44,'lock m held by',cur[2]==='–'?'nobody':cur[2]==='W'?'waiter':'signaller');row(94,'ready',cur[3]);row(144,'waiter',cur[4],cur[4].startsWith('BUG')?'r':'');
  const sv=document.getElementById('c27-cv');sv.setAttribute('viewBox','0 0 690 '+Math.max(200,36+S.length*26));sv.innerHTML=o;
  document.getElementById('c27-log').innerHTML=`<b>Step ${s+1} of ${S.length}.</b> `+(cur[4].startsWith('BUG')?'With an <code>if</code>, the waiter never re-checks: it proceeds although nothing happened.':s===S.length-1?'The waiter proceeds knowing ready is 1.':cur[1].includes('release')?'Wait atomically releases the lock and sleeps, so the signaller can get in.':cur[1].includes('reacquire')?'Before returning, wait takes the lock back.':'');
  document.querySelectorAll('[data-c27s]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c27s===sc)));};
document.querySelectorAll('[data-c27s]').forEach(b=>b.addEventListener('click',()=>{sc=+b.dataset.c27s;s=0;draw();}));
document.getElementById('c27-step').addEventListener('click',()=>{if(s<SC[sc].length-1)s++;draw();});
document.getElementById('c27-back').addEventListener('click',()=>{if(s>0)s--;draw();});
draw();
}
