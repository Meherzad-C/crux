import { arrowDefs, cellRow } from '../figures.js';

/* Figure 1: before/after */
{
let o='';const fs=(y,title,ib,db,iv,ptr,d5)=>{o+=`<text class="nl" x="20" y="${y-8}">${title}</text>`;
  o+=`<text class="ix" x="20" y="${y+18}">inode bmap</text>`+cellRow(92,y,ib.split(''),{w:15,h:26,cls:v=>v==='1'?'h':'',idx:false});
  o+=`<text class="ix" x="232" y="${y+18}">data bmap</text>`+cellRow(298,y,db.split(''),{w:15,h:26,cls:v=>v==='1'?'h':'',idx:false});
  o+=`<rect class="nd ce b" x="440" y="${y}" width="90" height="26"/><text class="cv" x="485" y="${y+18}" text-anchor="middle">inode 2: ${iv}</text>`;
  o+=`<text class="ix" x="440" y="${y+42}">${ptr}</text>`;
  o+=cellRow(548,y,['Da',d5],{w:52,h:26,cls:v=>v==='Db'?'h':v==='Da'?'b':'',idx:false});o+=`<text class="ix" x="574" y="${y+42}" text-anchor="middle">block 4</text><text class="ix" x="626" y="${y+42}" text-anchor="middle">block 5</text>`;};
fs(30,'before the append','00100000','00001000','I[v1]','size 1 · ptrs 4,–,–,–','');
fs(112,'after (all three writes on disk)','00100000','00001100','I[v2]','size 2 · ptrs 4,5,–,–','Db');
const sv=document.getElementById('c42-before');sv.setAttribute('viewBox','0 0 680 166');sv.innerHTML=o;
}

/* Figure 2: crash subsets */
{
const on={D:false,I:true,B:false};
const V={'':['Consistent: the old state, as if nothing happened.','ok'],D:['Consistent: Db is on disk but nothing refers to it, so the write simply vanished (bad for the user, fine for the file system).','ok'],
 I:['Inconsistent: the inode says block 5 is used, the bitmap says free. And reading the file returns garbage from block 5.','bad'],B:['Inconsistent: block 5 is marked used but no inode points to it, a space leak.','bad'],
 IB:['Metadata consistent, yet the inode points at garbage in block 5. fsck cannot notice this.','bad'],DI:['Inconsistent: the inode correctly points to Db, but the bitmap still says block 5 is free.','bad'],
 BD:['Inconsistent: block 5 is marked used and holds Db, but no inode points to it; we can\'t tell which file it belongs to.','bad'],BDI:['Consistent: the new state. The update completed.','ok']};
const draw=()=>{let o='';const k=['B','D','I'].filter(x=>on[x]).join('');const key=k==='DI'?'DI':k==='BI'?'IB':k==='BD'?'BD':k;
  const bm=on.B?'00001100':'00001000',iv=on.I?'I[v2] · ptrs 4,5':'I[v1] · ptr 4',d5=on.D?'Db':'??';
  o+=`<text class="ix" x="20" y="34">data bitmap</text>`+cellRow(100,16,bm.split(''),{w:20,h:28,cls:(v,i)=>i===5?(v==='1'?'h':'g'):v==='1'?'b':'',idx:false});
  o+=`<rect class="nd ce ${on.I?'h':'b'}" x="290" y="16" width="160" height="28"/><text class="cv" x="370" y="35" text-anchor="middle">${iv}</text>`;
  o+=`<text class="ix" x="480" y="34">block 5</text><rect class="nd ce ${on.D?'h':'g'}" x="534" y="16" width="70" height="28"/><text class="cv" x="569" y="35" text-anchor="middle">${d5}</text>`;
  const [msg,c]=V[key];o+=`<text class="el ${c==='ok'?'':'r'}" x="20" y="74">${c==='ok'?'✓ ':'✗ '}${key===''?'no writes':key==='BDI'?'all three writes':'reached disk: '+k.split('').map(x=>({B:'B[v2]',D:'Db',I:'I[v2]'})[x]).join(' + ')}</text>`;
  const sv=document.getElementById('c42-sub');sv.setAttribute('viewBox','0 0 680 86');sv.innerHTML=o;
  document.getElementById('c42-slog').innerHTML=msg;
  document.querySelectorAll('[data-c42w]').forEach(b=>b.setAttribute('aria-pressed',String(on[b.dataset.c42w])));};
document.querySelectorAll('[data-c42w]').forEach(b=>b.addEventListener('click',()=>{on[b.dataset.c42w]=!on[b.dataset.c42w];draw();}));
draw();
}

/* Figure 3: journaling crash simulator */
{
const P={data:['J:TxB','J:I','J:B','J:Db','J:TxE','F:I','F:B','F:Db','free'],unsafe:['J:TxB','J:I','J:B','J:TxE','J:Db','F:I','F:B','F:Db','free'],ordered:['F:Db','J:TxB','J:I','J:B','J:TxE','F:I','F:B','free']};
const NAME={'J:TxB':'TxB → journal','J:I':'I[v2] → journal','J:B':'B[v2] → journal','J:Db':'Db → journal','J:TxE':'TxE → journal (commit)','F:I':'I[v2] → in place','F:B':'B[v2] → in place','F:Db':'Db → in place','free':'free (journal superblock)'};
let mode='data';const K=document.getElementById('c42-k');
const draw=()=>{const ev=P[mode];K.max=ev.length;if(+K.value>ev.length)K.value=ev.length;const k=+K.value;document.getElementById('c42-kv').textContent=k;
  const done=new Set(ev.slice(0,k));let o='';
  ev.forEach((e,i)=>{const y=14+i*22,ph=e==='free'?'g':e[0]==='J'?'b':'';o+=`<rect class="nd ce ${i<k?(e==='J:TxE'?'h':ph||'b'):''}" x="20" y="${y}" width="200" height="19" rx="3" data-appearance="${i<k?'':'opacity-45'}"/><text class="el" x="30" y="${y+14}">${i+1}. ${NAME[e]}</text>`;});
  const yc=14+k*22-2;o+=`<line class="e r" x1="14" y1="${yc}" x2="236" y2="${yc}" stroke-dasharray="5 3"/><text class="el r" x="242" y="${yc+4}">crash</text>`;
  const jl=mode==='ordered'?['TxB','I[v2]','B[v2]','TxE']:['TxB','I[v2]','B[v2]','Db','TxE'];
  const jstate=n=>{const key={TxB:'J:TxB','I[v2]':'J:I','B[v2]':'J:B',Db:'J:Db',TxE:'J:TxE'}[n];return done.has('free')?'freed':done.has(key)?n:(n==='Db'&&mode==='unsafe'&&done.has('J:TxE')?'??':'');};
  o+=`<text class="nl" x="300" y="26">journal on disk</text>`+cellRow(300,34,jl.map(jstate),{w:68,h:26,cls:v=>v==='freed'?'g':v==='??'?'k':v?'b':'',idx:false,mono:true});
  const committed=done.has('J:TxE')&&!done.has('free');
  const fsv=n=>{const key={I:'F:I',B:'F:B',Db:'F:Db'}[n];return done.has(key)?n:'';};
  o+=`<text class="nl" x="300" y="94">file system in place (before recovery)</text>`+cellRow(300,102,[fsv('I')?'I[v2]':'I[v1]',fsv('B')?'B[v2]':'B[v1]',fsv('Db')?'Db':'old'],{w:90,h:26,cls:v=>/v2|Db/.test(v)?'h':'',idx:false});
  let res,cls;const jDb=done.has('J:Db');
  if(done.has('free')){res='All done before the crash: the transaction was already checkpointed and freed.';cls='';}
  else if(committed){if(mode==='unsafe'&&!jDb){res='TxE is on disk, so recovery replays the transaction and copies the garbage block ?? to where Db belongs. Corruption!';cls='r';}
    else{res='Committed: recovery replays I[v2], B[v2]'+(mode==='ordered'?' (Db is already in place, written first)':' and Db')+' from the journal. Result: the new state.';cls='';}}
  else{res='Not committed (no TxE): recovery skips the transaction. Result: the old, consistent state'+(done.has('F:Db')?'; the Db written in place is simply unreferenced.':'.');cls='';}
  o+=`<text class="el ${cls?'r':''}" x="300" y="160">after recovery: ${cls?'garbage replayed':committed||done.has('free')?'new state':'old state'}</text>`;
  const sv=document.getElementById('c42-jnl');sv.setAttribute('viewBox',`0 0 680 ${Math.max(176,24+ev.length*22)}`);sv.innerHTML=o;
  document.getElementById('c42-jlog').innerHTML=`Crash after ${k} of ${ev.length} writes. ${res}`;
  document.querySelectorAll('[data-c42m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c42m===mode)));};
document.querySelectorAll('[data-c42m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c42m;draw();}));
K.addEventListener('input',draw);draw();
}

/* Figure 4: circular log */
{
let o=arrowDefs('c42-circ');
o+=`<rect class="nd ce k" x="20" y="40" width="80" height="34"/><text class="cv w" x="60" y="62" text-anchor="middle">Journal SB</text>`;
const T=['Tx1','Tx2','Tx3','Tx4','Tx5','free','free'];T.forEach((t,i)=>{const x=110+i*78;o+=`<rect class="nd ce ${i<2?'g':t==='free'?'':'b'}" x="${x}" y="40" width="74" height="34"/><text class="cv" x="${x+37}" y="62" text-anchor="middle">${i<2?t+' (done)':t}</text>`;});
o+=`<path class="e" d="M60,76 C60,110 250,110 263,78" fill="none" marker-end="url(#c42-circ-a)"/><text class="el" x="150" y="118" text-anchor="middle">oldest live: Tx3</text>`;
o+=`<path class="e" d="M60,38 C60,10 410,6 421,36" fill="none" marker-end="url(#c42-circ-a)"/><text class="el" x="300" y="16" text-anchor="middle">newest live: Tx5</text>`;
o+=`<path class="e r" d="M650,76 C650,140 150,140 145,78" fill="none" marker-end="url(#c42-circ-r)"/><text class="el r" x="420" y="134" text-anchor="middle">next writes wrap around into freed space</text>`;
const sv=document.getElementById('c42-circ');sv.setAttribute('viewBox','0 0 680 146');sv.innerHTML=o;
}

/* Figure 5: revoke */
{
let o='';const row=(y,l,v,c)=>{o+=`<text class="nl" x="20" y="${y+18}">${l}</text>`+cellRow(98,y,v,{w:71,h:26,cls:c,idx:false});};
row(14,'journal',['TxB 1','I[foo]','D[foo]','TxE 1','Revoke','TxB 2','I[foobar]','TxE 2'],v=>v==='Revoke'?'h':v==='D[foo]'?'b':/Tx/.test(v)?'g':'');
o+=`<text class="ix" x="275" y="56" text-anchor="middle">block 1000</text><text class="ix" x="418" y="56" text-anchor="middle">foo deleted</text>`;
o+=`<text class="el m" x="20" y="84">meanwhile, foobar's data (not journaled) is written in place at block 1000.</text>`;
o+=`<text class="el r" x="20" y="106">without the revoke: replay copies D[foo] over block 1000, clobbering foobar.</text>`;
o+=`<text class="el" x="20" y="128">with it: recovery skips any logged copy of block 1000 made before the revoke.</text>`;
const sv=document.getElementById('c42-rev');sv.setAttribute('viewBox','0 0 680 138');sv.innerHTML=o;
}
