import { arrowDefs } from '../figures.js';

/* Figure 1: layout */
{
let o='';const x0=20,cw=10;
for(let b=0;b<64;b++){const t=b===0?'S':b===1?'i':b===2?'d':b<8?'I':'D',c=t==='S'?'k':t==='i'||t==='d'?'h':t==='I'?'b':'',x=x0+b*cw;
 o+=`<rect class="nd ce ${c}" x="${x}" y="40" width="${cw}" height="40"/>`;}
[[0,1,'S'],[1,2,'i'],[2,3,'d'],[3,8,'inode table'],[8,64,'data region (56 blocks)']].forEach(([a,b,l],i)=>{const x=x0+a*cw,w=(b-a)*cw;o+=`<text class="${w>40?'el':'ix'}" x="${x+w/2}" y="${i<3?30:100}" text-anchor="middle">${l}</text>`;});
[0,8,16,24,32,40,48,56,63].forEach(b=>o+=`<text class="ix" x="${x0+b*cw+cw/2}" y="118" text-anchor="middle">${b}</text>`);
o+=`<text class="el m" x="${x0}" y="140">S = superblock · i = inode bitmap · d = data bitmap · blocks 3–7 = 80 inodes of 256 bytes · blocks 8–63 = user data</text>`;
const sv=document.getElementById('c40-layout');sv.setAttribute('viewBox','0 0 680 148');sv.innerHTML=o;
}

/* Figure 2: inode locator */
{
const draw=()=>{const i=+document.getElementById('c40-i').value;document.getElementById('c40-iv').textContent=i;let o='';
  const blk=Math.floor(i*256/4096),byte=12*1024+i*256,sec=Math.floor(byte/512);
  for(let b=0;b<5;b++){const x=20+b*132;o+=`<text class="nl" x="${x+60}" y="18" text-anchor="middle">block ${b+3}</text>`;
    for(let k=0;k<16;k++){const n=b*16+k,cx=x+(k%4)*30,cy=26+Math.floor(k/4)*26;o+=`<rect class="nd ce ${n===i?'h':b===blk?'b':''}" x="${cx}" y="${cy}" width="28" height="22"/><text class="ix" x="${cx+14}" y="${cy+15}" text-anchor="middle">${n}</text>`;}}
  o+=`<text class="el" x="20" y="150">offset in table = ${i} × 256 = ${i*256} bytes → table block ${blk} (disk block ${blk+3})</text>`;
  o+=`<text class="el" x="20" y="172">byte address = 12 KB + ${i*256} = ${byte} (${(byte/1024).toFixed(2)} KB) → sector ${byte} ÷ 512 = ${sec}</text>`;
  const sv=document.getElementById('c40-itab');sv.setAttribute('viewBox','0 0 680 182');sv.innerHTML=o;
  document.getElementById('c40-ilog').innerHTML=`Inode <b>${i}</b> lives in disk block <b>${blk+3}</b>, at byte ${byte}; the file system reads sector ${sec - (sec%8)} onwards (the whole 4 KB block).`;};
document.getElementById('c40-i').addEventListener('input',draw);draw();
}

/* Figure 3: multi-level index */
{
const S=[0,1,5,11,12,13,100,500,1035,1036,1037,2000,5000,50000,100000,300000,500000,700000,900000,1000000,1049000,1049611,1049612,2000000];
const draw=()=>{const k=+document.getElementById('c40-b').value,n=S[k];document.getElementById('c40-bv').textContent=n.toLocaleString('en-US');let o=arrowDefs('c40-idx');
  let kind,extra,detail;if(n<12){kind='d';extra=0;detail=`direct pointer ${n}`;}else if(n<12+1024){kind='i';extra=1;detail=`indirect block, entry ${n-12}`;}else if(n<12+1024+1048576){kind='dd';extra=2;const m=n-1036;detail=`double-indirect block, entry ${Math.floor(m/1024)}, then indirect entry ${m%1024}`;}else{kind='t';extra=3;detail='beyond 4 GB: would need a triple-indirect pointer';}
  o+=`<rect class="nd" x="20" y="20" width="150" height="280" rx="8"/><text class="nl" x="95" y="40" text-anchor="middle">inode</text>`;
  for(let p=0;p<12;p++){const y=48+p*17;o+=`<rect class="nd ce ${kind==='d'&&p===n?'h':''}" x="34" y="${y}" width="122" height="15"/><text class="ix" x="95" y="${y+12}" text-anchor="middle">direct ${p}</text>`;}
  o+=`<rect class="nd ce ${kind==='i'?'h':''}" x="34" y="256" width="122" height="15"/><text class="ix" x="95" y="268" text-anchor="middle">indirect</text><rect class="nd ce ${kind==='dd'?'h':''}" x="34" y="276" width="122" height="15"/><text class="ix" x="95" y="288" text-anchor="middle">double indirect</text>`;
  const blk=(x,y,l,on)=>o+=`<rect class="nd ce ${on?'b':''}" x="${x}" y="${y}" width="150" height="34" rx="4"/><text class="el" x="${x+75}" y="${y+21}" text-anchor="middle">${l}</text>`;
  blk(230,200,'indirect (1,024 ptrs)',kind==='i');blk(230,256,'double indirect',kind==='dd');blk(410,256,'indirect (1,024 ptrs)',kind==='dd');
  o+=`<line class="e${kind==='i'?' r':''}" x1="158" y1="263" x2="226" y2="217" marker-end="url(#c40-idx-${kind==='i'?'r':'a'})"/><line class="e${kind==='dd'?' r':''}" x1="158" y1="283" x2="226" y2="273" marker-end="url(#c40-idx-${kind==='dd'?'r':'a'})"/><line class="e${kind==='dd'?' r':''}" x1="382" y1="273" x2="406" y2="273" marker-end="url(#c40-idx-${kind==='dd'?'r':'a'})"/>`;
  o+=`<rect class="nd ce h" x="570" y="120" width="100" height="40" rx="4"/><text class="nl" x="620" y="145" text-anchor="middle">data block</text>`;
  const from=kind==='d'?[158,56+n*17]:kind==='i'?[382,217]:kind==='dd'?[562,273]:null;if(from)o+=`<line class="e r" x1="${from[0]}" y1="${from[1]}" x2="566" y2="140" marker-end="url(#c40-idx-r)"/>`;
  o+=`<text class="el" x="230" y="40">file block ${n.toLocaleString('en-US')}: ${detail}</text><text class="el m" x="230" y="62">extra block reads beyond the inode: ${extra}</text><text class="el m" x="230" y="84">reach: direct 48 KB · + indirect 4 MB · + double ≈ 4 GB</text>`;
  const sv=document.getElementById('c40-idx');sv.setAttribute('viewBox','0 0 680 310');sv.innerHTML=o;
  document.getElementById('c40-blog').innerHTML=`Byte offset ≈ ${(n*4/1024).toLocaleString('en-US',{maximumFractionDigits:1})} MB into the file → ${detail}.`;};
document.getElementById('c40-b').addEventListener('input',draw);draw();
}

/* Figure 4: I/O timelines */
{
let op='read',cache='cold';
const COLS=['data bmap','inode bmap','root inode','foo inode','bar inode','root data','foo data','bar data[0]','bar data[1]','bar data[2]'];
const ci=n=>COLS.indexOf(n);
const plan=()=>{const R=[],add=(sys,ev)=>R.push({sys,ev});const walk=cache==='cold'?[['root inode','R'],['root data','R'],['foo inode','R'],['foo data','R']]:[];
  if(op==='read'){add('open(bar)',walk.concat([['bar inode','R']]));for(let k=0;k<3;k++)add('read()',[['bar inode','R'],[`bar data[${k}]`,'R'],['bar inode','W']]);}
  else{add('create(/foo/bar)',walk.concat([['inode bmap','R'],['inode bmap','W'],['foo data','W'],['bar inode','R'],['bar inode','W'],['foo inode','W']]));for(let k=0;k<3;k++)add('write()',[['bar inode','R'],['data bmap','R'],['data bmap','W'],[`bar data[${k}]`,'W'],['bar inode','W']]);}
  return R;};
const draw=()=>{const P=plan();let o='';const x0=120,cw=54;
  COLS.forEach((c,i)=>o+=`<text class="ix" x="${x0+i*cw+cw/2}" y="12" text-anchor="middle">${c.split(' ')[0]}</text><text class="ix" x="${x0+i*cw+cw/2}" y="28" text-anchor="middle">${c.split(' ')[1]||''}</text>`);
  let y=36,tot=0;P.forEach((s,k)=>{o+=`<text class="nl" x="${x0-8}" y="${y+16}" text-anchor="end">${s.sys}</text>`;
    s.ev.forEach(([c,rw],j)=>{const x=x0+ci(c)*cw;o+=`<rect class="nd ce ${rw==='W'?'h':'b'}" x="${x+4}" y="${y}" width="${cw-8}" height="18" rx="3"/><text class="el" x="${x+cw/2}" y="${y+13}" text-anchor="middle">${rw}</text>`;y+=20;tot++;});
    o+=`<line x1="${x0}" y1="${y+2}" x2="${x0+COLS.length*cw}" y2="${y+2}" stroke="var(--line)"/>`;y+=6;});
  const sv=document.getElementById('c40-tl');sv.setAttribute('viewBox',`0 0 680 ${y+6}`);sv.innerHTML=o;
  const first=P[0].ev.length;
  document.getElementById('c40-tlog').innerHTML=`<b>${tot}</b> disk I/Os in all: <b>${first}</b> for the ${op==='read'?'open':'create'}, then ${P[1].ev.length} per ${op==='read'?'read':'write'} call.`+(op==='read'?' Note: no bitmap is ever read.':'')+(cache==='warm'?' With directory inodes and data cached, path traversal costs nothing.':'');
  document.querySelectorAll('[data-c40o]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c40o===op)));document.querySelectorAll('[data-c40c]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c40c===cache)));};
document.querySelectorAll('[data-c40o]').forEach(b=>b.addEventListener('click',()=>{op=b.dataset.c40o;draw();}));
document.querySelectorAll('[data-c40c]').forEach(b=>b.addEventListener('click',()=>{cache=b.dataset.c40c;draw();}));
draw();
}

/* Figure 5: op costs */
{
let o='';const D=[['open /foo/bar',5],['read 4 KB',3],['create /foo/bar',10],['allocating write',5],['open 100 levels deep',202]];const x0=170,k=2.2;
D.forEach(([l,v],i)=>{const y=14+i*34,w=v*k;o+=`<text class="nl" x="${x0-10}" y="${y+18}" text-anchor="end">${l}</text><rect class="nd ce ${i===4?'h':'b'}" x="${x0}" y="${y}" width="${w}" height="24"/><text class="el" x="${x0+w+8}" y="${y+17}">${i===4?'≈ ':''}${v} I/Os</text>`;});
const sv=document.getElementById('c40-ops');sv.setAttribute('viewBox','0 0 680 186');sv.innerHTML=o;
}
