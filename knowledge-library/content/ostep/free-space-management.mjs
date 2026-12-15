import { arrowDefs } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

/* Figure 1: heap with embedded free list */
{
let o=arrowDefs('c17-heap');const x0=20,X=b=>b<=332?x0+b/332*380:x0+380+(b-332)/3764*260;
// scale: non-linear (sqrt) so small chunks are visible; mark offsets
const parts=[[0,8,'hdr','g'],[8,108,'used 100','h'],[108,116,'node','b'],[116,216,'free 100','b'],[216,224,'hdr','g'],[224,324,'used 100','h'],[324,332,'node','b'],[332,4096,'free 3764','b']];
parts.forEach(([a,b,l,c])=>{const w=X(b)-X(a);o+=`<rect class="nd ce ${c}" x="${X(a)}" y="80" width="${w}" height="40"/>`;if(w>34)o+=`<text class="cv" x="${(X(a)+X(b))/2}" y="105" text-anchor="middle">${l}</text>`;});
o+=`<text class="ix" x="${X(0)}" y="138" text-anchor="start">16384</text><text class="ix" x="${X(108)}" y="138" text-anchor="middle">16492</text><text class="ix" x="${X(216)}" y="138" text-anchor="middle">16600</text><text class="ix" x="${X(324)+10}" y="138" text-anchor="start">16708</text><text class="ix" x="${X(4096)}" y="138" text-anchor="end">20480</text>`;
o+=`<rect class="nd" x="30" y="16" width="60" height="28" rx="5"/><text class="nl" x="60" y="35" text-anchor="middle">head</text>`;
o+=`<path class="e r" d="M90,30 H${X(112)} V76" fill="none" marker-end="url(#c17-heap-r)"/>`;
o+=`<path class="e r" d="M${X(112)+6},122 V160 H${X(328)} V124" fill="none" marker-end="url(#c17-heap-r)"/><text class="el r" x="${(X(112)+X(328))/2}" y="176" text-anchor="middle">next</text>`;
o+=`<text class="el" x="${X(328)+16}" y="172">size 3764, next = NULL</text><text class="el m" x="${X(112)+12}" y="56">size 100</text>`;
o+=`<text class="el m" x="${x0}" y="200">not to scale: the first 332 bytes are drawn much wider than the rest</text>`;
const sv=document.getElementById('c17-heap');sv.setAttribute('viewBox','0 0 680 210');sv.innerHTML=o;
}

/* Figure 2: header */
{
let o=arrowDefs('c17-hdr');
o+=`<rect class="nd ce g" x="160" y="60" width="120" height="44"/><text class="el" x="220" y="79" text-anchor="middle">size: 20</text><text class="el" x="220" y="96" text-anchor="middle">magic: 1234567</text>`;
o+=`<rect class="nd ce h" x="280" y="60" width="260" height="44"/><text class="cv" x="410" y="87" text-anchor="middle">the 20 bytes returned to the user</text>`;
o+=`<text class="nl" x="300" y="26" text-anchor="middle">ptr</text><line class="e r" x1="300" y1="32" x2="282" y2="58" marker-end="url(#c17-hdr-r)"/>`;
o+=`<text class="nl" x="150" y="26" text-anchor="middle">hptr = ptr − sizeof(header)</text><line class="e" x1="160" y1="32" x2="161" y2="58" marker-end="url(#c17-hdr-a)"/>`;
o+=`<text class="el m" x="160" y="126">8-byte header</text><text class="el m" x="540" y="126" text-anchor="end">a free chunk must fit 20 + 8 = 28 bytes</text>`;
const sv=document.getElementById('c17-hdr');sv.setAttribute('viewBox','0 0 680 138');sv.innerHTML=o;
}

/* Figure 3: fits */
{
let o=arrowDefs('c17-fits');
const lst=(y,label,items,hi)=>{o+=`<text class="nl" x="150" y="${y+20}" text-anchor="end">${label}</text>`;let x=170;items.forEach((v,i)=>{o+=`<rect class="nd ce ${hi===i?'h':'b'}" x="${x}" y="${y}" width="60" height="30"/><text class="cv" x="${x+30}" y="${y+20}" text-anchor="middle">${v}</text>`;if(i<items.length-1)o+=`<line class="e" x1="${x+62}" y1="${y+15}" x2="${x+86}" y2="${y+15}" marker-end="url(#c17-fits-a)"/>`;x+=90;});o+=`<line class="e" x1="${x-28}" y1="${y+15}" x2="${x-4}" y2="${y+15}" marker-end="url(#c17-fits-a)"/><text class="el m" x="${x}" y="${y+20}">NULL</text>`;};
lst(16,'free list',[10,30,20]);
lst(66,'best fit',[10,30,5],2);lst(106,'worst fit',[10,15,20],1);lst(146,'first fit',[10,15,20],1);
o+=`<text class="el m" x="540" y="86">full search</text><text class="el m" x="540" y="126">full search</text><text class="el m" x="540" y="166">stops at the 30</text>`;
const sv=document.getElementById('c17-fits');sv.setAttribute('viewBox','0 0 680 190');sv.innerHTML=o;
}

/* Figure 4: allocator simulator */
{
const N=100;let pol='best',coal=true,seed=3,ops,st;
const genOps=()=>{const R=rng(seed),L=[];let live=[],id=0;for(let i=0;i<26;i++){if(live.length&&R()<0.42){const k=Math.floor(R()*live.length);L.push({t:'f',id:live[k]});live.splice(k,1);}else{const n=3+Math.floor(R()*16);L.push({t:'a',id:String.fromCharCode(65+id%26),n});live.push(String.fromCharCode(65+id%26));id++;}}return L;};
const reset=()=>{st={free:[{a:0,n:N}],used:{},i:0,fails:0,nf:0,last:'Ready: an empty 100-byte heap, one free chunk.'};};
const step=()=>{if(st.i>=ops.length)return;const op=ops[st.i++];
  if(op.t==='a'){if(st.dead&&st.dead[op.id])return;const C=st.free.map((c,k)=>({c,k})).filter(x=>x.c.n>=op.n);let pick=null;
    if(C.length){if(pol==='best')pick=C.reduce((m,x)=>x.c.n<m.c.n?x:m);else if(pol==='worst')pick=C.reduce((m,x)=>x.c.n>m.c.n?x:m);else if(pol==='first')pick=C[0];else{pick=C.find(x=>x.k>=st.nf)||C[0];}}
    if(!pick){st.fails++;st.dead=st.dead||{};st.dead[op.id]=1;st.last=`malloc(${op.n}) for ${op.id} <b>fails</b>: no single free chunk is big enough (largest is ${Math.max(0,...st.free.map(c=>c.n))}, total free ${st.free.reduce((s,c)=>s+c.n,0)}).`;return;}
    const c=pick.c;st.used[op.id]={a:c.a,n:op.n};c.a+=op.n;c.n-=op.n;if(c.n===0)st.free.splice(pick.k,1);st.nf=pick.k;st.last=`malloc(${op.n}) for ${op.id}: placed at ${st.used[op.id].a}.`;}
  else{const u=st.used[op.id];if(!u){st.last=`free(${op.id}): skipped (it was never allocated).`;return;}delete st.used[op.id];st.free.push({a:u.a,n:u.n});st.free.sort((x,y)=>x.a-y.a);
    if(coal){const F=[];st.free.forEach(c=>{const l=F[F.length-1];if(l&&l.a+l.n===c.a)l.n+=c.n;else F.push({...c});});st.free=F;}
    st.last=`free(${op.id}): ${u.n} bytes at ${u.a} returned${coal?' and merged with any free neighbours':''}.`;}};
const draw=()=>{let o='';const x0=20,W=640,X=a=>x0+a*W/N;
  st.free.forEach(c=>{o+=`<rect class="nd ce" x="${X(c.a)}" y="30" width="${X(c.a+c.n)-X(c.a)}" height="40"/>`;});
  Object.entries(st.used).forEach(([k,u])=>{const w=X(u.a+u.n)-X(u.a);o+=`<rect class="nd ce h" x="${X(u.a)}" y="30" width="${w}" height="40"/>`;if(w>=14)o+=`<text class="cv" x="${X(u.a)+w/2}" y="55" text-anchor="middle">${k}</text>`;});
  if(!coal)st.free.forEach((c,i)=>{if(i&&st.free[i-1].a+st.free[i-1].n===c.a)o+=`<line x1="${X(c.a)}" y1="26" x2="${X(c.a)}" y2="74" stroke="var(--red)" stroke-width="2"/>`;});
  for(let a=0;a<=N;a+=20)o+=`<text class="ix" x="${X(a)}" y="88" text-anchor="middle">${a}</text>`;
  o+=`<text class="el m" x="${x0}" y="20">heap (bytes 0 to 100): red = allocated, plain = free</text>`;
  const nx=x0;let lx=nx+70;o+=`<text class="nl" x="${nx}" y="124">free list</text>`;
  st.free.slice(0,8).forEach(c=>{o+=`<rect class="nd ce b" x="${lx}" y="108" width="58" height="24"/><text class="el" x="${lx+29}" y="125" text-anchor="middle">${c.a}:${c.n}</text>`;lx+=64;});
  if(st.free.length>8)o+=`<text class="el m" x="${lx}" y="125">+${st.free.length-8} more</text>`;
  const largest=Math.max(0,...st.free.map(c=>c.n)),tot=st.free.reduce((s,c)=>s+c.n,0);
  o+=`<text class="el" x="${x0}" y="160">step ${st.i} of ${ops.length} · failed requests: </text><text class="nl r" x="${x0+210}" y="160">${st.fails}</text><text class="el" x="${x0+240}" y="160">· free chunks: ${st.free.length} · largest free: ${largest} of ${tot}</text>`;
  o+=`<text class="el m" x="${x0}" y="182">entries are start:size</text>`;
  const sv=document.getElementById('c17-sim');sv.setAttribute('viewBox','0 0 680 190');sv.innerHTML=o;
  document.getElementById('c17-log').innerHTML=st.last;
  document.querySelectorAll('[data-c17p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c17p===pol)));
  document.querySelectorAll('[data-c17c]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c17c==='1')===coal)));};
const restart=()=>{reset();draw();};
document.querySelectorAll('[data-c17p]').forEach(b=>b.addEventListener('click',()=>{pol=b.dataset.c17p;restart();}));
document.querySelectorAll('[data-c17c]').forEach(b=>b.addEventListener('click',()=>{coal=b.dataset.c17c==='1';restart();}));
document.getElementById('c17-step').addEventListener('click',()=>{step();draw();});
document.getElementById('c17-all').addEventListener('click',()=>{while(st.i<ops.length)step();draw();});
document.getElementById('c17-reset').addEventListener('click',restart);
document.getElementById('c17-new').addEventListener('click',()=>{seed++;ops=genOps();restart();});
ops=genOps();restart();
}

/* Figure 5: buddy */
{
let o='';const lv=[[64],[32,32],[16,16],[8,8]],W=600,x0=40;
const rows=[[[0,64,'64 KB','']],[[0,32,'32 KB',''],[32,64,'32 KB','b']],[[0,16,'16 KB',''],[16,32,'16 KB','b']],[[0,8,'8 KB: allocated (7 KB used)','h'],[8,16,'8 KB','b']]];
rows.forEach((r,i)=>r.forEach(([a,b,l,c])=>{const x=x0+a/64*W,w=(b-a)/64*W;o+=`<rect class="nd ce ${c}" x="${x}" y="${20+i*44}" width="${w}" height="34"/><text class="${w<100?'el':'cv'}" x="${x+w/2}" y="${41+i*44}" text-anchor="middle">${w<100?l.split(':')[0]:l}</text>`;}));
o+=`<text class="el m" x="${x0}" y="${20+4*44+10}">blue = free buddy left over by a split; buddies' addresses differ in one bit</text>`;
const sv=document.getElementById('c17-buddy');sv.setAttribute('viewBox','0 0 680 '+(20+4*44+20));sv.innerHTML=o;
}
