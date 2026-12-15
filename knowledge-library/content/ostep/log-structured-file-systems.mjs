import { arrowDefs } from '../figures.js';

/* Figure 1: layout */
{
let o=arrowDefs('c43-lay');const box=(x,l,sub,c)=>{o+=`<rect class="nd ce ${c}" x="${x}" y="70" width="80" height="36"/><text class="cv${c==='k'?' w':''}" x="${x+40}" y="93" text-anchor="middle">${l}</text><text class="ix" x="${x+40}" y="124" text-anchor="middle">${sub}</text>`;};
box(20,'CR','address 0','k');o+=`<text class="el m" x="160" y="93" text-anchor="middle">· · ·</text>`;
box(220,'D','A0','');box(300,'I[k]','A1','b');box(380,'imap','A2','h');o+=`<text class="el m" x="500" y="93">· · · log continues →</text>`;
o+=`<path class="e" d="M60,68 C60,20 420,10 420,66" fill="none" marker-end="url(#c43-lay-a)"/><text class="el" x="240" y="26" text-anchor="middle">CR: latest imap pieces at A2</text>`;
o+=`<path class="e" d="M410,108 C410,150 350,150 342,110" fill="none" marker-end="url(#c43-lay-a)"/><text class="el" x="430" y="154">imap[k] = A1</text>`;
o+=`<path class="e" d="M330,108 C330,150 270,150 262,110" fill="none" marker-end="url(#c43-lay-a)"/><text class="el" x="150" y="154">inode k: block 0 at A0</text>`;
o+=`<rect x="216" y="64" width="248" height="48" rx="6" fill="none" stroke="var(--red)" stroke-dasharray="5 4"/><text class="el r" x="340" y="58" text-anchor="middle">written together, sequentially</text>`;
const sv=document.getElementById('c43-lay');sv.setAttribute('viewBox','0 0 680 166');sv.innerHTML=o;
}

/* Figure 2: buffer size */
{
const T=document.getElementById('c43-t'),R=document.getElementById('c43-r'),F=document.getElementById('c43-f');
const draw=()=>{const t=+T.value/1000,r=+R.value,f=+F.value/100;document.getElementById('c43-tv').textContent=T.value+' ms';document.getElementById('c43-rv').textContent=r+' MB/s';document.getElementById('c43-fv').textContent=F.value+'%';
  const need=f/(1-f)*r*t;const x0=70,W=560,y0=180,H=150,lo=-2,hi=3,X=d=>x0+(Math.log10(d)-lo)/(hi-lo)*W,Y=p=>y0-p*H;let o='';
  [0,0.25,0.5,0.75,1].forEach(p=>o+=`<line x1="${x0}" y1="${Y(p)}" x2="${x0+W}" y2="${Y(p)}" stroke="var(--line)"/><text class="ix" x="${x0-6}" y="${Y(p)+4}" text-anchor="end">${p*100}%</text>`);
  [0.1,1,10,100,1000].forEach(d=>o+=`<text class="ix" x="${X(d)}" y="${y0+16}" text-anchor="middle">${d<1?d*1000+' KB':d+' MB'}</text>`);
  let p='';for(let e=lo;e<=hi+1e-9;e+=0.05){const d=10**e;p+=(e===lo?'M':'L')+X(d).toFixed(1)+','+Y(d/(d+t*r)).toFixed(1);}o+=`<path d="${p}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`;
  const nx=Math.min(X(Math.max(need,0.01)),x0+W);o+=`<line x1="${nx}" y1="${y0}" x2="${nx}" y2="${Y(f)}" stroke="var(--red)" stroke-dasharray="4 3"/><line x1="${x0}" y1="${Y(f)}" x2="${nx}" y2="${Y(f)}" stroke="var(--red)" stroke-dasharray="4 3"/><circle cx="${nx}" cy="${Y(f)}" r="5" fill="var(--red)"/>`;
  const lab=need>=1?need.toFixed(need<10?1:0)+' MB':(need*1024).toFixed(0)+' KB';
  o+=`<text class="el r" x="${nx>x0+W-150?nx-10:nx+10}" y="${Y(f)+(f>0.9?20:-8)}" text-anchor="${nx>x0+W-150?'end':'start'}">buffer ${lab}</text>`;
  o+=`<text class="el m" x="${x0+W}" y="${y0+34}" text-anchor="end">segment size (log scale)</text>`;
  const sv=document.getElementById('c43-buf');sv.setAttribute('viewBox','0 0 680 222');sv.innerHTML=o;
  document.getElementById('c43-blog').innerHTML=`To get <b>${F.value}%</b> of ${r} MB/s with ${T.value} ms positioning, buffer about <b>${lab}</b>: each write then spends ${T.value} ms positioning and ${(need/r*1000).toFixed(0)} ms transferring.`;};
[T,R,F].forEach(e=>e.addEventListener('input',draw));draw();
}

/* Figure 3: recursive update */
{
let o=arrowDefs('c43-rec');const b=(x,y,l,c)=>o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="150" height="30" rx="4"/><text class="cv" x="${x+75}" y="${y+20}" text-anchor="middle">${l}</text>`;
o+=`<text class="nl" x="20" y="18">without an imap</text>`;
b(20,30,'root rewritten','h');b(20,80,'/home rewritten','h');b(20,130,'/home/dir rewritten','h');b(20,180,'inode f moved','h');
[[95,175],[95,125],[95,75]].forEach(([x,y])=>o+=`<line class="e r" x1="${x}" y1="${y}" x2="${x}" y2="${y-11}" marker-end="url(#c43-rec-r)"/>`);
o+=`<text class="el r" x="182" y="110">each parent must point</text><text class="el r" x="182" y="126">to the moved child</text>`;
o+=`<text class="nl" x="340" y="18">with the imap</text>`;
b(340,80,'/home/dir: f → inode 7','');b(340,180,'inode 7 moved','h');b(520,130,'imap[7] = new addr','h');
o+=`<line class="e" x1="415" y1="112" x2="415" y2="176" marker-end="url(#c43-rec-a)"/><text class="ix" x="422" y="150">by number</text><line class="e r" x1="560" y1="162" x2="494" y2="184" marker-end="url(#c43-rec-r)"/>`;
o+=`<text class="el m" x="340" y="236">directory unchanged; only an imap piece is written</text>`;
const sv=document.getElementById('c43-rec');sv.setAttribute('viewBox','0 0 680 246');sv.innerHTML=o;
}

/* Figure 4: toy LFS */
{
const S=5,N=8;let disk,files,imap,imapAt,cur,msg;
const reset=()=>{disk=Array(S*N).fill(null);files={k:[],j:[]};imap={};imapAt=-1;cur=-1;msg='';};
const segFree=s=>disk.slice(s*N,s*N+N).every(v=>!v);
const live=a=>{const v=disk[a];if(!v)return false;if(v.t==='D')return files[v.f][v.off]===a;if(v.t==='I')return imap[v.f]===a;if(v.t==='M')return imapAt===a;const s=Math.floor(a/N);for(let i=s*N+1;i<s*N+N;i++)if(disk[i]&&live(i))return true;return false;};
const pos=()=>{if(cur<0)return N;let p=0;while(p<N&&disk[cur*N+p])p++;return p;};
const cap=()=>{let c=cur<0?0:N-pos();for(let s=0;s<S;s++)if(s!==cur&&segFree(s))c+=N-1;return c;};
const put=b=>{if(cur<0||pos()===N){let s=-1;for(let q=0;q<S;q++){const t=(Math.max(cur,0)+q)%S;if(t!==cur&&segFree(t)){s=t;break;}}cur=s;disk[cur*N]={t:'SS'};}
  const a=cur*N+pos();disk[a]=b;if(b.t==='D')files[b.f][b.off]=a;else if(b.t==='I')imap[b.f]=a;else imapAt=a;};
const write=list=>{const need=list.length+1;if(cap()<need){msg='Disk full: run the cleaner first.';return false;}list.forEach(put);return true;};
const op=o=>{msg='';if(o==='reset'){reset();['appk','appj','appk'].forEach(op);msg='Three appends: each wrote a data block, the file\'s inode and an imap chunk.';return;}
  if(o==='appk'||o==='appj'){const f=o[3];if(write([{t:'D',f,off:files[f].length},{t:'I',f},{t:'M'}]))msg=msg||`Appended block ${files[f].length-1} to ${f}: the old inode and imap chunk are now dead.`;return;}
  if(o==='ovk'){if(!files.k.length){msg='k has no blocks yet.';return;}if(write([{t:'D',f:'k',off:0},{t:'I',f:'k'},{t:'M'}]))msg='Overwrote k block 0: new data, inode and imap chunk; the old three are garbage.';return;}
  if(o==='clean'){let best=-1,bl=1e9;for(let s=0;s<S;s++){if(s===cur||segFree(s))continue;let l=0;for(let i=s*N+1;i<s*N+N;i++)if(live(i))l++;if(l<bl){bl=l;best=s;}}
    if(best<0){msg='Nothing to clean: only the segment being written holds data.';return;}
    const L=[];const fs=new Set();let m=false;for(let i=best*N+1;i<best*N+N;i++){if(!live(i))continue;const v=disk[i];if(v.t==='D'){L.push({...v});fs.add(v.f);}else if(v.t==='I')fs.add(v.f);else m=true;}
    fs.forEach(f=>L.push({t:'I',f}));if(fs.size||m)L.push({t:'M'});
    for(let i=best*N;i<best*N+N;i++)disk[i]=null;
    if(cap()<L.length+1){msg='Not enough free space to compact into; this toy disk is too full.';return;}
    L.forEach(put);msg=bl?`Cleaned segment ${best}: ${bl} live block(s) rewritten at the log head (plus a fresh inode and imap chunk), and the whole segment freed.`:`Cleaned segment ${best}: nothing in it was live, so the whole segment is simply freed.`;}};
const draw=()=>{let o='';const x0=74,w=58;
  for(let s=0;s<S;s++){const y=10+s*34;let l=0,u=0;o+=`<text class="nl" x="${x0-10}" y="${y+19}" text-anchor="end">seg ${s}</text>`;
    for(let i=0;i<N;i++){const a=s*N+i,v=disk[a],lv=v&&live(a);if(v&&v.t!=='SS'){u++;if(lv)l++;}
      const c=!v?'':!lv?'g':v.t==='D'?'':v.t==='I'?'b':v.t==='M'?'h':'k';
      o+=`<rect class="nd ce ${c}" x="${x0+i*w}" y="${y}" width="${w-2}" height="26" data-appearance="${v&&!lv?'opacity-55':''}"/>`;
      if(v)o+=`<text class="cv${c==='k'?' w':''}" x="${x0+i*w+28}" y="${y+18}" text-anchor="middle" data-appearance="${lv?'':'opacity-60'}">${v.t==='SS'?'SS':v.t==='D'?v.f+'['+v.off+']':v.t==='I'?'I['+v.f+']':'imap'}</text>`;}
    o+=`<text class="ix" x="${x0+N*w+8}" y="${y+18}">${segFree(s)?'free':l+'/'+u+' live'}${s===cur?' ◂ head':''}</text>`;}
  const sv=document.getElementById('c43-log');sv.setAttribute('viewBox','0 0 680 182');sv.innerHTML=o;
  document.getElementById('c43-llog').innerHTML=msg;};
document.querySelectorAll('[data-c43op]').forEach(b=>b.addEventListener('click',()=>{op(b.dataset.c43op);draw();}));
op('reset');draw();
}

/* Figure 5: liveness */
{
let o=arrowDefs('c43-live');const b=(x,l1,l2,c)=>o+=`<rect class="nd ce ${c}" x="${x}" y="40" width="140" height="48" rx="5"/><text class="cv" x="${x+70}" y="60" text-anchor="middle">${l1}</text><text class="ix" x="${x+70}" y="78" text-anchor="middle">${l2}</text>`;
b(20,'SS: A0 → (k, 0)','segment summary','k');b(190,'imap[k] = A1','inode map','h');b(360,'inode k: [0] = A0','read from A1','b');b(530,'A0 == A0','so the block is live','');
[[160,186],[330,356],[500,526]].forEach(([a,c])=>o+=`<line class="e" x1="${a}" y1="64" x2="${c}" y2="64" marker-end="url(#c43-live-a)"/>`);
o+=`<text class="el m" x="20" y="116">a mismatch means the file has moved on: the block at A0 is garbage. A version-number check can skip the inode read.</text>`;
const sv=document.getElementById('c43-live');sv.setAttribute('viewBox','0 0 710 126');sv.innerHTML=o;
}
