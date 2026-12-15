import { drawDiagram, esc, arrowDefs } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* Figure 1: definition */
{
let o=arrowDefs('c31-def');
o+=`<rect class="nd ce h" x="270" y="40" width="140" height="50"/><text class="el m" x="340" y="58" text-anchor="middle">value</text><text class="nl" x="340" y="80" text-anchor="middle">−2</text>`;
o+=`<rect class="nd ce b" x="270" y="104" width="140" height="34"/><text class="el" x="340" y="126" text-anchor="middle">queue: T5, T7</text>`;
o+=`<rect class="nd" x="20" y="40" width="200" height="98" rx="8"/><text class="nl" x="120" y="62" text-anchor="middle">sem_wait(&amp;s)</text><text class="el" x="120" y="84" text-anchor="middle">value = value − 1</text><text class="el" x="120" y="104" text-anchor="middle">if value &lt; 0: sleep</text><text class="el" x="120" y="124" text-anchor="middle">in the queue</text>`;
o+=`<rect class="nd" x="460" y="40" width="200" height="98" rx="8"/><text class="nl" x="560" y="62" text-anchor="middle">sem_post(&amp;s)</text><text class="el" x="560" y="84" text-anchor="middle">value = value + 1</text><text class="el" x="560" y="104" text-anchor="middle">if anyone sleeps:</text><text class="el" x="560" y="124" text-anchor="middle">wake one</text>`;
o+=`<line class="e" x1="222" y1="89" x2="266" y2="89" marker-end="url(#c31-def-a)"/><line class="e r" x1="458" y1="89" x2="414" y2="89" marker-end="url(#c31-def-r)"/>`;
o+=`<text class="el m" x="340" y="156" text-anchor="middle">negative value = number of sleepers</text>`;
[['init 1','a lock: one thread inside'],['init 0','wait until another thread posts'],['init N','N units of a resource']].forEach(([a,b],i)=>{const x=20+i*220;o+=`<rect class="nd ce ${['h','b','g'][i]}" x="${x}" y="176" width="200" height="44" rx="6"/><text class="nl" x="${x+100}" y="195" text-anchor="middle">${a}</text><text class="el" x="${x+100}" y="212" text-anchor="middle">${b}</text>`;});
const sv=document.getElementById('c31-def');sv.setAttribute('viewBox','0 0 680 230');sv.innerHTML=o;
}

/* Figure 2: semaphore traces */
{
const SC=[
 {init:1,th:['T0','T1'],ops:[['T0','wait'],['T0','crit'],['T1','switch'],['T1','wait'],['T0','switch'],['T0','post'],['T1','switch'],['T1','crit'],['T1','post']]},
 {init:1,th:['T0','T1','T2'],ops:[['T0','wait'],['T0','crit'],['T1','switch'],['T1','wait'],['T2','switch'],['T2','wait'],['T0','switch'],['T0','post'],['T1','switch'],['T1','crit'],['T1','post'],['T2','switch'],['T2','crit'],['T2','post']]},
 {init:0,th:['Parent','Child'],ops:[['Parent','create child'],['Parent','wait'],['Child','switch'],['Child','child runs'],['Child','post'],['Parent','switch'],['Parent','continues']]},
 {init:0,th:['Parent','Child'],ops:[['Parent','create child'],['Child','switch'],['Child','child runs'],['Child','post'],['Parent','switch'],['Parent','wait'],['Parent','continues']]}];
let sc=0,s=0;
const sim=()=>{const S=SC[sc];let v=S.init,q=[],state={},run=S.th[0];S.th.forEach(t=>state[t]='ready');state[run]='running';const rows=[];
  S.ops.forEach(([t,a])=>{let note='';
    if(a==='switch'){if(state[run]==='running')state[run]='ready';run=t;state[t]='running';note=`switch to ${t}`;}
    else if(a==='wait'){v--;if(v<0){state[t]='sleeping';q.push(t);note=`${t}: sem_wait, value ${v+1} → ${v}, so it sleeps`;}else note=`${t}: sem_wait, value ${v+1} → ${v}, returns`;}
    else if(a==='post'){v++;const w=q.shift();if(w)state[w]='ready';note=`${t}: sem_post, value ${v-1} → ${v}${w?`, wakes ${w}`:', wakes nobody'}`;}
    else if(a==='crit')note=`${t}: in critical section`;else note=`${t}: ${a}`;
    rows.push({v,st:{...state},note});});
  return rows;};
const draw=()=>{const S=SC[sc],R=sim(),cur=R.slice(0,s+1);let o='';const cx=[30,90,...S.th.map((_,i)=>170+i*100)],ax=130+S.th.length*100+20;
  o+=`<text class="nl" x="${cx[1]}" y="18" text-anchor="middle">value</text>`;S.th.forEach((t,i)=>o+=`<text class="nl" x="${cx[2+i]}" y="18" text-anchor="middle">${t}</text>`);
  o+=`<text class="nl" x="${ax}" y="18">action</text>`;
  cur.forEach((r,k)=>{const y=26+k*24;o+=`<text class="ix" x="${cx[0]}" y="${y+15}" text-anchor="middle">${k+1}</text><rect class="nd ce ${r.v<0?'h':''}" x="${cx[1]-24}" y="${y}" width="48" height="20"/><text class="el" x="${cx[1]}" y="${y+15}" text-anchor="middle">${r.v}</text>`;
    S.th.forEach((t,i)=>{const st=r.st[t];o+=`<rect class="nd ce ${st==='running'?'b':st==='sleeping'?'h':'g'}" x="${cx[2+i]-44}" y="${y}" width="88" height="20"/><text class="el" x="${cx[2+i]}" y="${y+15}" text-anchor="middle">${st}</text>`;});
    o+=`<text class="el${k===s?'':' m'}" x="${ax}" y="${y+15}">${esc(r.note)}</text>`;});
  const sv=document.getElementById('c31-trace');sv.setAttribute('viewBox',`0 0 ${Math.max(680,ax+300)} ${30+R.length*24}`);sv.innerHTML=o;
  document.getElementById('c31-log').innerHTML=`<b>Step ${s+1} of ${R.length}.</b> ${R[s].note}. Initial value ${S.init}.`;
  document.querySelectorAll('[data-c31s]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c31s===sc)));};
document.querySelectorAll('[data-c31s]').forEach(b=>b.addEventListener('click',()=>{sc=+b.dataset.c31s;s=0;draw();}));
document.getElementById('c31-step').addEventListener('click',()=>{if(s<SC[sc].ops.length-1)s++;draw();});
document.getElementById('c31-back').addEventListener('click',()=>{if(s>0)s--;draw();});
draw();
}

/* Figure 3: deadlock cycle */
drawDiagram('c31-dead',{w:700,h:230,
 nodes:[{id:'c',x:130,y:70,h:48,label:'consumer\nholds mutex',hl:1},{id:'p',x:570,y:70,h:48,label:'producer\nwould post full'},{id:'m',x:350,y:30,h:34,label:'mutex',kind:'ext'},{id:'f',x:350,y:130,h:34,label:'full (= 0)',kind:'ext'}],
 edges:[{from:'c',fs:'b',to:'f',ts:'l',label:'sleeps on',r:1},{from:'p',fs:'t',to:'m',ts:'r',label:'waits for',r:1},{from:'m',fs:'l',to:'c',ts:'t',label:'held by'},{from:'f',fs:'r',to:'p',ts:'b',label:'only posted by'}],
 notes:[{x:350,y:200,text:'fix: wait on full/empty first, then take the mutex just around put/get',c:'m'}]});

/* Figure 4: reader-writer */
{
let o=arrowDefs('c31-rw');
o+=`<rect class="grp" x="200" y="20" width="280" height="140" rx="12"/><text class="gl" x="216" y="42">data structure</text>`;
['R1 (first: took writelock)','R2','R3 (last out releases it)'].forEach((l,i)=>o+=`<rect class="nd ce b" x="220" y="${54+i*34}" width="240" height="28" rx="5"/><text class="el" x="340" y="${73+i*34}" text-anchor="middle">${l}</text>`);
o+=`<rect class="nd ce h" x="530" y="70" width="130" height="40" rx="6"/><text class="el" x="595" y="95" text-anchor="middle">writer: waiting</text><line class="e r" x1="528" y1="90" x2="484" y2="90" marker-end="url(#c31-rw-r)"/>`;
o+=`<rect class="nd ce b" x="30" y="70" width="130" height="40" rx="6"/><text class="el" x="95" y="95" text-anchor="middle">R4: may still enter</text><line class="e" x1="162" y1="90" x2="196" y2="90" marker-end="url(#c31-rw-a)"/>`;
o+=`<text class="el m" x="340" y="182" text-anchor="middle">readers counted under a small lock; writelock held while any reader is inside</text>`;
const sv=document.getElementById('c31-rw');sv.setAttribute('viewBox','0 0 680 192');sv.innerHTML=o;
}

/* Figure 5: dining philosophers */
{
let mode='naive',st,log='';
const order=p=>{const l=p,r=(p+1)%5;return mode==='fix'&&p===4?[r,l]:[l,r];};
const reset=()=>{st={fork:[null,null,null,null,null],pc:[0,0,0,0,0],meals:[0,0,0,0,0],wait:[false,false,false,false,false],steps:0};log='Everyone is thinking.';};
const step=p=>{const o=order(p),pc=st.pc[p];st.steps++;
  if(pc===0||pc===1){const f=o[pc];if(st.fork[f]===null){st.fork[f]=p;st.pc[p]++;st.wait[p]=false;if(st.pc[p]===2)st.meals[p]++;}else st.wait[p]=true;}
  else{o.forEach(f=>st.fork[f]=null);st.pc[p]=0;}};
const dead=()=>[0,1,2,3,4].every(p=>st.pc[p]<2&&st.fork[order(p)[st.pc[p]]]!==null&&st.fork[order(p)[st.pc[p]]]!==p);
const draw=()=>{let o='';const cx=200,cy=150,R=100;
  for(let p=0;p<5;p++){const a=-Math.PI/2+p*2*Math.PI/5,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),eating=st.pc[p]===2;
    o+=`<circle cx="${x}" cy="${y}" r="26" class="nd ce ${eating?'b':st.wait[p]?'h':''}"/><text class="cv" x="${x}" y="${y+1}" text-anchor="middle">P${p}</text><text class="ix" x="${x}" y="${y+15}" text-anchor="middle">${eating?'eating':st.wait[p]?'waiting':st.pc[p]===1?'1 fork':'thinking'}</text>`;}
  for(let f=0;f<5;f++){const a=-Math.PI/2+(f-0.5)*2*Math.PI/5,x=cx+80*Math.cos(a),y=cy+80*Math.sin(a),h=st.fork[f];
    if(h!==null){const ah=-Math.PI/2+h*2*Math.PI/5,px=cx+R*Math.cos(ah),py=cy+R*Math.sin(ah),d=Math.hypot(px-x,py-y);o+=`<line x1="${x}" y1="${y}" x2="${px-(px-x)/d*27}" y2="${py-(py-y)/d*27}" stroke="var(--red)" stroke-width="4" stroke-linecap="round"/>`;}
    o+=`<rect class="nd ce ${h===null?'g':'h'}" x="${x-14}" y="${y-10}" width="28" height="20" rx="4"/><text class="cv" x="${x}" y="${y+5}" text-anchor="middle">f${f}</text>`;}
  const d=dead(),tot=st.meals.reduce((a,b)=>a+b,0);
  o+=`<text class="nl" x="360" y="60">${mode==='fix'?'P4 takes right fork first':'everyone takes left fork first'}</text>`;
  o+=`<text class="el" x="360" y="90">steps run: ${st.steps}</text><text class="el" x="360" y="114">meals eaten: ${tot}  (${st.meals.join(', ')})</text>`;
  o+=`<text class="nl${d?' r':''}" x="360" y="146">${d?'DEADLOCK: each holds one fork':'no deadlock'}</text>`;
  o+=`<text class="el m" x="360" y="176">orange fork = held, red stub points to its holder;</text><text class="el m" x="360" y="192">Pp's left fork is fp, its right is f(p+1) mod 5</text>`;
  const sv=document.getElementById('c31-dine');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  document.getElementById('c31-dlog').innerHTML=log+(d?' <b>Deadlocked.</b>':'');
  document.querySelectorAll('[data-c31d]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c31d===mode)));};
document.querySelectorAll('[data-c31d]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c31d;reset();draw();}));
document.getElementById('c31-worst').addEventListener('click',()=>{reset();for(let r=0;r<3;r++)for(let p=0;p<5;p++){if(!dead())step(p);}log='Each philosopher took a turn, round after round: first forks all go before anyone tries a second.';draw();});
document.getElementById('c31-rand').addEventListener('click',()=>{reset();const R=rng(mode==='fix'?9:9);for(let i=0;i<200&&!dead();i++)step(Math.floor(R()*5));log='200 seeded random steps (or until deadlock).';draw();});
document.getElementById('c31-dreset').addEventListener('click',()=>{reset();draw();});
reset();draw();
}
