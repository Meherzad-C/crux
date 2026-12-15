import {  } from '../figures.js';

/* layouts: returns array of disks, each an array of cell labels by row */
const LAY={
 0:()=>{const D=[[],[],[],[]];for(let r=0;r<4;r++)for(let d=0;d<4;d++)D[d].push(String(r*4+d));return D;},
 1:()=>{const D=[[],[],[],[]];for(let r=0;r<4;r++){D[0].push(String(r*2));D[1].push(String(r*2));D[2].push(String(r*2+1));D[3].push(String(r*2+1));}return D;},
 4:()=>{const D=[[],[],[],[],[]];for(let r=0;r<4;r++){for(let d=0;d<4;d++)D[d].push(String(r*4+d));D[4].push('P'+r);}return D;},
 5:()=>{const R=[['0','1','2','3','P0'],['5','6','7','P1','4'],['10','11','P2','8','9'],['15','P3','12','13','14']];const D=[[],[],[],[],[]];R.forEach(row=>row.forEach((v,d)=>D[d].push(v)));return D;}};
const grid=(o,x0,y0,D,cls,cw=50,title)=>{if(title)o.s+=`<text class="nl" x="${x0}" y="${y0-8}">${title}</text>`;D.forEach((col,d)=>{o.s+=`<text class="ix" x="${x0+d*(cw+6)+cw/2}" y="${y0+10}" text-anchor="middle">disk ${d}</text>`;col.forEach((v,r)=>{const c=cls?cls(d,r,v):(v[0]==='P'?'g':'');o.s+=`<rect class="nd ce ${c}" x="${x0+d*(cw+6)}" y="${y0+16+r*28}" width="${cw}" height="24"/><text class="cv" x="${x0+d*(cw+6)+cw/2}" y="${y0+33+r*28}" text-anchor="middle">${v}</text>`;});});};

/* Figure 1: layouts */
{
const o={s:''};grid(o,20,28,LAY[0](),null,34,'RAID-0 (striping)');grid(o,190,28,LAY[1](),null,34,'RAID-1 (RAID-10)');grid(o,360,28,LAY[4](),null,24,'RAID-4');grid(o,520,28,LAY[5](),null,24,'RAID-5');
const sv=document.getElementById('c38-lay');sv.setAttribute('viewBox','0 0 680 168');sv.innerHTML=o.s;
}

/* Figure 2: mapping explorer */
{
let lvl=0,fail=-1;
const draw=()=>{const blk=+document.getElementById('c38-blk').value;document.getElementById('c38-blkv').textContent=blk;const D=LAY[lvl](),N=D.length;
  let hits=[];const where=v=>{const r=[];D.forEach((col,d)=>col.forEach((x,i)=>{if(x===v)r.push([d,i]);}));return r;};
  let note='';
  const bpos=where(String(blk));
  if(!bpos.length){note=`Block ${blk} isn't in this small example (RAID-1 holds 0–7).`;}
  else if(lvl===0){hits=bpos;note=`Disk = ${blk} mod ${N} = ${blk%N}, offset = ${blk} ÷ ${N} = ${Math.floor(blk/N)}. One physical write.`;}
  else if(lvl===1){hits=bpos;note=`Both copies must be written (disks ${bpos.map(p=>p[0]).join(' and ')}), in parallel: two physical writes.`;}
  else{const [d,r]=bpos[0];const pd=D.findIndex(col=>col[r]==='P'+r);hits=[[d,r],[pd,r]];note=`Subtractive parity: read old block ${blk} (disk ${d}) and old P${r} (disk ${pd}), then write both: four physical I/Os.`;}
  const hs=new Set(hits.map(([d,r])=>d+','+r));
  const o={s:''};grid(o,40,26,D,(d,r,v)=>d===fail?'k':hs.has(d+','+r)?'h':v[0]==='P'?'g':'',64,'');
  if(fail>=0)o.s+=`<line x1="${40+fail*70}" y1="20" x2="${40+fail*70+64}" y2="${42+4*28}" stroke="var(--red)" stroke-width="3"/>`;
  let ftxt='';
  if(fail>=0){if(lvl===0)ftxt=`Disk ${fail} failed: blocks ${D[fail].join(', ')} are LOST. Striping has no redundancy.`;
    else if(lvl===1){const m=fail^1;ftxt=`Disk ${fail} failed: every block on it still has a copy on disk ${m}. A second failure on disk ${m} would lose data; one on another pair would not.`;}
    else ftxt=`Disk ${fail} failed: each lost block is rebuilt by XORing the other blocks of its stripe, parity included. A second failure would lose data.`;}
  o.s+=`<text class="el m" x="400" y="40">red: physical I/Os for this write</text><text class="el m" x="400" y="58">grey: parity blocks</text>`;
  const sv=document.getElementById('c38-map');sv.setAttribute('viewBox','0 0 680 '+(52+4*28));sv.innerHTML=o.s;
  document.getElementById('c38-mlog').innerHTML=`<b>RAID-${lvl}</b>, write block ${blk}: ${note}`+(ftxt?` <br>${ftxt}`:'');
  document.querySelectorAll('[data-c38l]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c38l===lvl)));document.querySelectorAll('[data-c38f]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.c38f===fail)));};
document.querySelectorAll('[data-c38l]').forEach(b=>b.addEventListener('click',()=>{lvl=+b.dataset.c38l;const s=document.getElementById('c38-blk');if(lvl===1&&+s.value>7)s.value=5;draw();}));
document.querySelectorAll('[data-c38f]').forEach(b=>b.addEventListener('click',()=>{fail=+b.dataset.c38f;draw();}));
document.getElementById('c38-blk').addEventListener('input',draw);draw();
}

/* Figure 3: XOR */
{
let o='';const B=[[0,0,1,1],[0,1,0,0],[1,1,1,0],[1,0,0,1]];const P=[0,1,2,3].map(i=>B.reduce((a,b)=>a^b[i],0));
const cell=(x,y,v,c)=>o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="26" height="24"/><text class="cv" x="${x+13}" y="${y+17}" text-anchor="middle">${v}</text>`;
['block 0','block 1','block 2','block 3','parity'].forEach((l,k)=>{const x=20+k*126;o+=`<text class="nl" x="${x+52}" y="18" text-anchor="middle">${l}</text>`;(k<4?B[k]:P).forEach((v,i)=>cell(x+i*27,26,v,k===4?'g':k===2?'h':''));});
o+=`<text class="el" x="20" y="80">parity bit = XOR of the bits above it, so each column holds an even number of 1s</text>`;
o+=`<text class="nl r" x="20" y="108">block 2 lost? XOR blocks 0, 1, 3 and parity:</text>`;
[0,1,2,3].forEach(i=>cell(330+i*27,90,B[0][i]^B[1][i]^B[3][i]^P[i],'h'));o+=`<text class="el" x="448" y="108">= block 2 exactly</text>`;
const sv=document.getElementById('c38-xor');sv.setAttribute('viewBox','0 0 680 124');sv.innerHTML=o;
}

/* Figure 4: small writes */
{
const o={s:''};const D4=LAY[4](),D5=LAY[5]();
const h4=new Set(['0,1','4,1','1,3','4,3']),h5=new Set(['1,0','4,0','0,2','2,2']);
grid(o,20,30,D4,(d,r,v)=>h4.has(d+','+r)?(d===4?'k':'h'):v[0]==='P'?'g':'',50,'RAID-4: writes to 4 and 13');
grid(o,360,30,D5,(d,r,v)=>h5.has(d+','+r)?'h':v[0]==='P'?'g':'',50,'RAID-5: writes to 1 and 10');
o.s+=`<text class="el r" x="20" y="${66+4*28}">both need disk 4 (parity): they serialise</text><text class="el" x="360" y="${66+4*28}">disks 1, 4 and 0, 2: in parallel</text>`;
const sv=document.getElementById('c38-small');sv.setAttribute('viewBox','0 0 680 '+(76+4*28));sv.innerHTML=o.s;
}

/* Figure 5: throughput */
{
const S=10/0.21,R=10/1024/0.010195;let w='rw';
const F={sr:{0:N=>N*S,1:N=>N/2*S,4:N=>(N-1)*S,5:N=>(N-1)*S},sw:{0:N=>N*S,1:N=>N/2*S,4:N=>(N-1)*S,5:N=>(N-1)*S},rr:{0:N=>N*R,1:N=>N*R,4:N=>(N-1)*R,5:N=>N*R},rw:{0:N=>N*R,1:N=>N/2*R,4:N=>R/2,5:N=>N/4*R}};
const FS={sr:{0:'N·S',1:'(N/2)·S',4:'(N−1)·S',5:'(N−1)·S'},sw:{0:'N·S',1:'(N/2)·S',4:'(N−1)·S',5:'(N−1)·S'},rr:{0:'N·R',1:'N·R',4:'(N−1)·R',5:'N·R'},rw:{0:'N·R',1:'(N/2)·R',4:'R/2',5:'(N/4)·R'}};
const CAP={0:'N·B',1:'N·B/2',4:'(N−1)·B',5:'(N−1)·B'},REL={0:'0',1:'1 (maybe N/2)',4:'1',5:'1'};
const draw=()=>{const N=+document.getElementById('c38-n').value;document.getElementById('c38-nv').textContent=N;let o='';const x0=110,W=360;
  const vals=[0,1,4,5].map(l=>F[w][l](N)),mx=Math.max(...vals);
  o+=`<text class="el m" x="${x0}" y="14">throughput (MB/s)</text><text class="el m" x="560" y="14">capacity · failures</text>`;
  [0,1,4,5].forEach((l,i)=>{const v=vals[i],y=22+i*36,wd=Math.max(v/mx*W,2);o+=`<text class="nl" x="${x0-10}" y="${y+18}" text-anchor="end">RAID-${l}</text><rect class="nd ce ${['b','h','g','b'][i]}" x="${x0}" y="${y}" width="${wd}" height="26"/><text class="el" x="${x0+wd+8}" y="${y+18}">${v<10?v.toFixed(2):v.toFixed(0)} = ${FS[w][l]}</text><text class="el" x="560" y="${y+18}">${CAP[l]} · ${REL[l]}</text>`;});
  const sv=document.getElementById('c38-thr');sv.setAttribute('viewBox','0 0 690 172');sv.innerHTML=o;
  document.getElementById('c38-tlog').innerHTML=`${N} disks, ${({sr:'sequential reads',sw:'sequential writes',rr:'random reads',rw:'random writes'})[w]}; S = ${S.toFixed(1)} MB/s and R = ${R.toFixed(2)} MB/s per disk.`;
  document.querySelectorAll('[data-c38w]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c38w===w)));};
document.querySelectorAll('[data-c38w]').forEach(b=>b.addEventListener('click',()=>{w=b.dataset.c38w;draw();}));
document.getElementById('c38-n').addEventListener('input',draw);draw();
}
