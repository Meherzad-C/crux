import { drawSeq, arrowDefs } from '../figures.js';

/* Figure 1: v1 vs v2 */
{
let o=arrowDefs('c49-ver');const pan=(x0,title,lines,n,c)=>{o+=`<rect class="grp" x="${x0}" y="10" width="316" height="196" rx="10"/><text class="gl" x="${x0+12}" y="30">${title}</text>`;
  lines.forEach((l,i)=>{o+=`<rect class="nd ce ${l[1]}" x="${x0+14}" y="${42+i*34}" width="288" height="28" rx="4"/><text class="el" x="${x0+158}" y="${61+i*34}" text-anchor="middle">${l[0]}</text>`;});
  o+=`<rect class="nd ce ${c}" x="${x0+14}" y="${42+lines.length*34+4}" width="288" height="30" rx="4"/><text class="cv${c==='k'?' w':''}" x="${x0+158}" y="${42+lines.length*34+24}" text-anchor="middle">${n}</text>`;};
pan(14,'AFSv1',[['open: Fetch("/home/remzi/notes.txt")',''],['server walks the whole path','h'],['re-open: TestAuth "still valid?"','h'],['server: one process per client','h']],'≈ 20 clients per server','g');
pan(350,'AFSv2',[['client walks path: Fetch(dir FID, name)',''],['server finds file by FID','b'],['callback: server will tell you','b'],['re-open with valid callback: no message','b']],'≈ 50 clients per server','k');
const sv=document.getElementById('c49-ver');sv.setAttribute('viewBox','0 0 680 216');sv.innerHTML=o;
}

/* Figure 2: sequence */
drawSeq('c49-seq',{w:680,h:420,
 lanes:[{id:'c',x:140,label:'client C1 (Venus)'},{id:'s',x:540,label:'server (Vice)'}],
 msgs:[{f:'c',t:'s',y:70,label:'Fetch(home FID)'},{f:'s',t:'c',y:100,label:'home dir + FID',r:1},{f:'c',t:'s',y:140,label:'Fetch(home FID, "remzi")'},{f:'s',t:'c',y:170,label:'remzi dir + FID',r:1},{f:'c',t:'s',y:210,label:'Fetch(remzi FID, "notes.txt")'},{f:'s',t:'c',y:240,label:'notes.txt (whole file)',r:1},{f:'c',t:'s',y:330,label:'Store(notes.txt) only if changed'}],
 marks:[{lane:'s',y:120,text:'callback(C1) on home'},{lane:'s',y:190,text:'callback(C1) on remzi'},{lane:'s',y:262,text:'callback(C1) on notes.txt'},{lane:'c',y:290,text:'read/write on local copy'},{lane:'c',y:376,text:'re-open: all callbacks valid'},{lane:'c',y:404,text:'→ zero messages'}]});

/* Figure 3: callback simulator */
{
let S,msg;
const reset=()=>{S={sv:'v1',n:1,cb:new Set(),m:{Fetch:0,Store:0,Break:0,TestAuth:0},c:[0,1].map(()=>({cv:null,cb:false,dirty:false,open:false,suspect:false}))};msg='Server holds F v1. No client has it cached.';};
const open=i=>{const c=S.c[i],id='C'+(i+1);
  if(c.cv&&c.cb&&!c.suspect){c.open=true;msg=`${id} opened F from its local disk: valid callback, so no messages. Reads see ${c.cv}.`;return;}
  if(c.cv&&c.suspect){S.m.TestAuth++;c.suspect=false;if(c.cv===S.sv&&!c.dirty){c.cb=true;S.cb.add(i);c.open=true;msg=`${id}'s cache was suspect after the crash; TestAuth says ${c.cv} is current, so it is reused and the callback re-established.`;return;}}
  if(c.dirty){c.open=true;msg=`${id} reopened its own modified copy (${c.cv}); local processes see local writes immediately.`;return;}
  S.m.Fetch++;c.cv=S.sv;c.cb=true;S.cb.add(i);c.open=true;msg=`${id} sent Fetch and got the whole file (${S.sv}); the server recorded a callback for ${id}.`;};
const write=i=>{const c=S.c[i],id='C'+(i+1);if(!c.open)open(i);S.n++;c.cv=`v${S.n} by ${id}`;c.dirty=true;msg=`${id} wrote F locally: ${c.cv}. Nobody else can see it until ${id} closes.`;};
const close=i=>{const c=S.c[i],id='C'+(i+1);if(!c.open&&!c.dirty){msg=`${id} has F not open.`;return;}c.open=false;if(!c.dirty){msg=`${id} closed F without changes: nothing sent.`;return;}
  S.m.Store++;S.sv=c.cv;c.dirty=false;const broken=[];S.cb.forEach(j=>{if(j!==i){S.m.Break++;S.c[j].cb=false;broken.push('C'+(j+1));}});S.cb=new Set([i]);c.cb=true;
  msg=`${id} closed F: Store sent the whole file (${S.sv}) to the server`+(broken.length?`, which broke the callback for ${broken.join(', ')}.`:'.')+(S.c.some((d,j)=>j!==i&&d.dirty)?' The other client still has unsaved changes; if it closes later, its version will replace this one entirely (last closer wins).':'');};
const crash=()=>{S.cb=new Set();S.c.forEach(c=>{if(c.cv)c.suspect=true;c.cb=false;});msg='The server crashed and rebooted: its in-memory callback lists are gone, so every client must treat its cache as suspect.';};
const draw=()=>{let o='';const box=(x,t,L,hl)=>{o+=`<rect class="nd ce ${hl}" x="${x}" y="32" width="200" height="110" rx="6"/><text class="nl" x="${x+100}" y="52" text-anchor="middle">${t}</text>`;L.forEach((l,k)=>o+=`<text class="el${l[1]?' r':''}" x="${x+100}" y="${76+k*20}" text-anchor="middle">${l[0]}</text>`);};
  S.c.forEach((c,i)=>box(14+i*226,'client C'+(i+1),[[c.cv?`disk cache: F ${c.cv}`:'no cached copy',0],[c.cv?(c.suspect?'cache suspect':c.cb?'callback valid':'callback broken'):'',c.cv&&(!c.cb||c.suspect)],[c.dirty?'unsaved local changes':c.open?'file open':'',0]],c.dirty?'h':''));
  box(466,'server',[[`F ${S.sv}`,0],[S.cb.size?'callbacks: '+[...S.cb].map(j=>'C'+(j+1)).join(', '):'no callbacks',0]],'b');
  o+=`<text class="el m" x="14" y="18">messages: Fetch ${S.m.Fetch} · Store ${S.m.Store} · callback breaks ${S.m.Break} · TestAuth ${S.m.TestAuth}</text>`;
  const sv=document.getElementById('c49-cb');sv.setAttribute('viewBox','0 0 680 152');sv.innerHTML=o;document.getElementById('c49-blog').innerHTML=msg;};
document.querySelectorAll('[data-c49a]').forEach(b=>b.addEventListener('click',()=>{const a=b.dataset.c49a,i=+a[1]-1;
  if(a[0]==='o')open(i);else if(a[0]==='w')write(i);else if(a==='crash')crash();else if(a==='reset')reset();else if(a[0]==='c')close(i);draw();}));
reset();draw();
}

/* Figure 4: recovery */
{
let o=arrowDefs('c49-rec');
o+=`<text class="nl" x="20" y="18">client was rebooting</text>`;
o+=`<rect class="nd ce" x="20" y="28" width="300" height="30" rx="4"/><text class="el" x="170" y="48" text-anchor="middle">server sends callback recall for F</text>`;
o+=`<rect class="nd ce h" x="20" y="66" width="300" height="30" rx="4"/><text class="el" x="170" y="86" text-anchor="middle">C1 is down: recall missed</text>`;
o+=`<rect class="nd ce b" x="20" y="104" width="300" height="30" rx="4"/><text class="el" x="170" y="124" text-anchor="middle">on rejoin: all cached files suspect</text>`;
o+=`<rect class="nd ce" x="20" y="142" width="300" height="30" rx="4"/><text class="el" x="170" y="162" text-anchor="middle">next use of F: TestAuth first</text>`;
o+=`<text class="nl" x="360" y="18">server crashed</text>`;
o+=`<rect class="nd ce h" x="360" y="28" width="300" height="30" rx="4"/><text class="el" x="510" y="48" text-anchor="middle">callback lists were in memory: lost</text>`;
o+=`<rect class="nd ce b" x="360" y="66" width="300" height="30" rx="4"/><text class="el" x="510" y="86" text-anchor="middle">tell every client (or heartbeat)</text>`;
o+=`<rect class="nd ce" x="360" y="104" width="300" height="30" rx="4"/><text class="el" x="510" y="124" text-anchor="middle">clients revalidate everything</text>`;
o+=`<text class="el r" x="510" y="162" text-anchor="middle">a slow notice risks stale reads</text>`;
[[170,58,64],[170,96,102],[170,134,140],[510,58,64],[510,96,102]].forEach(([x,a,b])=>o+=`<line class="e" x1="${x}" y1="${a}" x2="${x}" y2="${b}" marker-end="url(#c49-rec-a)"/>`);
const sv=document.getElementById('c49-rec');sv.setAttribute('viewBox','0 0 680 182');sv.innerHTML=o;
}

/* Figure 5: AFS/NFS ratio */
{
const NL=1000,Ln=2,Ld=1;let o='';const D=[['large re-read',NL*Ld/(NL*Ln)],['most workloads',1],['sequential overwrite',2],['small read, large file',NL],['small write, large file',2*NL]];
const x0=230,lo=-1,hi=4,W=380,X=v=>x0+(Math.log10(v)-lo)/(hi-lo)*W;
[0.1,1,10,100,1000,10000].forEach(v=>o+=`<line x1="${X(v)}" y1="10" x2="${X(v)}" y2="186" stroke="var(--line)"/><text class="ix" x="${X(v)}" y="202" text-anchor="middle">${v}×</text>`);
D.forEach(([l,v],i)=>{const y=16+i*34,a=X(1),b=X(v);o+=`<text class="nl" x="${x0-10}" y="${y+17}" text-anchor="end">${l}</text><rect class="nd ce ${v<1?'b':v===1?'g':'h'}" x="${Math.min(a,b)}" y="${y}" width="${Math.max(Math.abs(b-a),3)}" height="24"/><text class="el" x="${v<1?Math.min(a,b)-6:Math.max(a,b)+6}" y="${y+17}" text-anchor="${v<1?'end':'start'}">${v}</text>`;});
o+=`<text class="el m" x="${x0+W}" y="222" text-anchor="end">AFS cost ÷ NFS cost (log scale; left of 1 = AFS faster)</text>`;
const sv=document.getElementById('c49-cmp');sv.setAttribute('viewBox','0 0 680 232');sv.innerHTML=o;
}
