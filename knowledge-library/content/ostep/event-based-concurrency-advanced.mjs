import { drawDiagram, esc, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: event loop */
drawDiagram('c33-loop',{w:700,h:272,
 nodes:[{id:'g',x:120,y:120,h:56,label:'getEvents()\nselect / poll',hl:1},{id:'q',x:330,y:120,h:44,label:'ready events'},
  {id:'h1',x:560,y:50,h:36,label:'handler: new message'},{id:'h2',x:560,y:120,h:36,label:'handler: read done'},{id:'h3',x:560,y:190,h:36,label:'handler: timer'},
  {id:'net',x:120,y:30,h:30,label:'network, disk, timers',kind:'ext'}],
 edges:[{from:'net',fs:'b',to:'g',ts:'t'},{from:'g',fs:'r',to:'q',ts:'l'},{from:'q',fs:'r',to:'h1',ts:'l'},{from:'q',fs:'r',to:'h2',ts:'l',label:'one at a time',r:1},{from:'q',fs:'r',to:'h3',ts:'l'},
  {from:'h3',fs:'b',to:'g',ts:'b',label:'return to the loop (never block)',ls:'b',mid:240}]});

/* Figure 2: select */
{
let o=arrowDefs('c33-select');const D=[3,4,5,6,7],R=[4,6];
o+=`<text class="nl" x="20" y="22">readfds passed in</text>`+cellRow(20,30,D.map(d=>'fd '+d),{w:62,h:30,cls:()=>'b',idx:false});
o+=`<line class="e r" x1="340" y1="45" x2="388" y2="45" marker-end="url(#c33-select-r)"/><text class="el r" x="364" y="34" text-anchor="middle">select</text>`;
o+=`<text class="nl" x="392" y="22">readfds on return</text>`+cellRow(392,30,D.map(d=>R.includes(d)?'fd '+d:'–'),{w:56,h:30,cls:v=>v==='–'?'g':'h',idx:false});
o+=`<text class="el" x="20" y="96">returns 2: for each fd, if FD_ISSET(fd, &amp;readfds), read and process its message</text>`;
const sv=document.getElementById('c33-select');sv.setAttribute('viewBox','0 0 680 106');sv.innerHTML=o;
}

/* Figure 3: server simulation */
{
let mode='block';
const sim=nd=>{const N=10,req=Array.from({length:N},(_,i)=>({id:i+1,arr:i*2,disk:[1,4,6,8,2,9].slice(0,nd).includes(i)}));
  const cpu=[],disk=[];let t=0;
  if(mode==='block'){req.forEach(r=>{t=Math.max(t,r.arr);if(r.disk){disk.push([t,t+10,r.id]);cpu.push([t,t+10,r.id,'blocked']);t+=10;}cpu.push([t,t+1,r.id,'run']);t+=1;r.done=t;});}
  else{let ev=req.map(r=>({t:r.arr,r,ph:0}));let diskFree=0;
    while(ev.length){ev.sort((a,b)=>a.t-b.t||a.r.id-b.r.id);const e=ev.shift();t=Math.max(t,e.t);
      if(e.r.disk&&e.ph===0){cpu.push([t,t+0.5,e.r.id,'run']);t+=0.5;const st=mode==='aio'?t:t;const s=Math.max(st,diskFree);diskFree=s+10;disk.push([s,s+10,e.r.id]);ev.push({t:s+10,r:e.r,ph:1});}
      else{cpu.push([t,t+(e.r.disk?0.5:1),e.r.id,'run']);t+=e.r.disk?0.5:1;e.r.done=t;}}}
  return {req,cpu,disk,end:Math.max(...req.map(r=>r.done))};};
const draw=()=>{const nd=+document.getElementById('c33-d').value;document.getElementById('c33-dv').textContent=nd;const {req,cpu,disk,end}=sim(nd);
  let o='';const x0=70,W=580,T=Math.max(end,30),X=t=>x0+t/T*W;
  o+=`<text class="nl" x="${x0-8}" y="40" text-anchor="end">CPU</text><text class="nl" x="${x0-8}" y="80" text-anchor="end">disk</text>`;
  cpu.forEach(([a,b,id,k])=>{const w=X(b)-X(a);o+=`<rect class="nd ce ${k==='blocked'?'g':'h'}" x="${X(a)}" y="22" width="${Math.max(w,1)}" height="28"/>`;if(w>=14)o+=`<text class="el" x="${(X(a)+X(b))/2}" y="41" text-anchor="middle">${k==='blocked'?'idle, '+id+' blocked':id}</text>`;});
  disk.forEach(([a,b,id])=>{const w=X(b)-X(a);o+=`<rect class="nd ce b" x="${X(a)}" y="62" width="${w}" height="28"/><text class="el" x="${(X(a)+X(b))/2}" y="81" text-anchor="middle">read ${id}</text>`;});
  for(let t=0;t<=T;t+=10)o+=`<text class="ix" x="${X(t)}" y="106" text-anchor="middle">${t}</text>`;o+=`<text class="el m" x="${x0+W}" y="122" text-anchor="end">time (ms)</text>`;
  req.forEach((r,i)=>{const x=x0+i*58;o+=`<text class="ix" x="${x+20}" y="146" text-anchor="middle">#${r.id}${r.disk?' (disk)':''}</text><text class="el" x="${x+20}" y="164" text-anchor="middle">${(r.done-r.arr).toFixed(1)} ms</text>`;});
  const avg=req.reduce((s,r)=>s+r.done-r.arr,0)/req.length;
  const sv=document.getElementById('c33-sim');sv.setAttribute('viewBox','0 0 680 172');sv.innerHTML=o;
  document.getElementById('c33-log').innerHTML=`Average response time <b>${avg.toFixed(1)} ms</b>; all done at ${end.toFixed(1)} ms. `+({block:'Every disk read stalls the entire loop, so later requests queue up behind it.',aio:'The handler issues the read and returns; a later completion event finishes the request. Other requests keep flowing.',thr:'The requesting thread sleeps during its read while other threads run: the same overlap, written in plain blocking code.'})[mode];
  document.querySelectorAll('[data-c33m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c33m===mode)));};
document.querySelectorAll('[data-c33m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c33m;draw();}));
document.getElementById('c33-d').addEventListener('input',draw);
draw();
}

/* Figure 4: continuation */
{
let o=arrowDefs('c33-cont');
o+=`<text class="nl" x="20" y="20">thread-based</text>`;
[['rc = read(fd, buf, n);  // sleeps','g'],['stack still holds sd','b'],['write(sd, buf, n);','h']].forEach(([t,c],i)=>o+=`<rect class="nd ce ${c}" x="20" y="${32+i*40}" width="280" height="30" rx="5"/><text class="el mono" x="30" y="${52+i*40}">${esc(t)}</text>`);
o+=`<text class="nl" x="360" y="20">event-based</text>`;
[['table[fd] = sd;  aio_read(fd...)','g'],['return to the event loop','b'],['on completion: sd = table[fd]','b'],['write(sd, buf, n);','h']].forEach(([t,c],i)=>o+=`<rect class="nd ce ${c}" x="360" y="${32+i*40}" width="300" height="30" rx="5"/><text class="el mono" x="370" y="${52+i*40}">${esc(t)}</text>`);
o+=`<text class="el m" x="360" y="208">the table entry is the continuation</text>`;
const sv=document.getElementById('c33-cont');sv.setAttribute('viewBox','0 0 680 218');sv.innerHTML=o;
}
