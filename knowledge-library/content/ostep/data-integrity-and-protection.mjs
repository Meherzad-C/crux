import { arrowDefs, cellRow } from '../figures.js';

/* Figure 1: frequency */
{
let o='';const D=[['Cheap','LSEs',9.40],['Cheap','corruption',0.50],['Costly','LSEs',1.40],['Costly','corruption',0.05]];const x0=200,k=44;
D.forEach(([g,t,v],i)=>{const y=16+i*36+(i>1?14:0),w=Math.max(v*k,2);o+=`<text class="nl" x="${x0-10}" y="${y+18}" text-anchor="end">${g} drives · ${t}</text><rect class="nd ce ${t==='LSEs'?'b':'h'}" x="${x0}" y="${y}" width="${w}" height="26"/><text class="el" x="${x0+w+8}" y="${y+18}">${v.toFixed(2)}%</text>`;});
o+=`<text class="el m" x="${x0}" y="184">share of drives with at least one such fault over about three years</text>`;
const sv=document.getElementById('c44-freq');sv.setAttribute('viewBox','0 0 680 194');sv.innerHTML=o;
}

/* Figure 2: RAID rebuild with LSE */
{
let o=arrowDefs('c44-rdp');const lab=['disk 0','disk 1','disk 2','disk 3','parity P','parity Q','spare'];
lab.forEach((l,i)=>{const x=20+i*92,c=i===1?'k':i===5?'b':i===6?'g':'';o+=`<text class="ix" x="${x+40}" y="18" text-anchor="middle">${l}</text>`;
  for(let r=0;r<3;r++){const y=26+r*32,bad=i===1,lse=i===3&&r===1,v=bad?'✗':lse?'LSE':i===6?(r===1?'?':'rebuilt'):i===4?'P'+r:i===5?'Q'+r:'D'+r;o+=`<rect class="nd ce ${lse?'h':c}" x="${x}" y="${y}" width="80" height="26"/><text class="cv${c==='k'?' w':''}" x="${x+40}" y="${y+18}" text-anchor="middle">${v}</text>`;}});
o+=`<text class="el" x="20" y="146">disk 1 failed: rebuild each stripe from the other disks into the spare.</text>`;
o+=`<text class="el r" x="20" y="166">stripe 1: disk 3 returns an LSE, so two blocks are missing. Single parity P cannot recover both.</text>`;
o+=`<text class="el" x="20" y="186">with a second parity Q (as in RAID-DP), both can be solved, and the rebuild completes.</text>`;
const sv=document.getElementById('c44-rdp');sv.setAttribute('viewBox','0 0 680 196');sv.innerHTML=o;
}

/* Figure 3: checksum lab */
{
const ORIG=[0x7a,0x31,0xc5,0x08,0x9e,0x44,0x12,0xd3,0x5b,0xf0,0x26,0x6c,0x83,0x1f,0xa9,0x47];let B=ORIG.slice(),last='reset';
const words=b=>[0,1,2,3].map(i=>((b[i*4]<<24)|(b[i*4+1]<<16)|(b[i*4+2]<<8)|b[i*4+3])>>>0);
const xor=b=>words(b).reduce((a,w)=>(a^w)>>>0,0),add=b=>words(b).reduce((a,w)=>(a+w)>>>0,0);
const fl=b=>{let s1=0,s2=0;b.forEach(d=>{s1=(s1+d)%255;s2=(s2+s1)%255;});return(s2<<8)|s1;};
const crc=b=>{let c=0xffffffff;b.forEach(d=>{c^=d;for(let k=0;k<8;k++)c=(c>>>1)^(0xedb88320&-(c&1));});return(c^0xffffffff)>>>0;};
const F=[['XOR',xor,8],['addition',add,8],['Fletcher-16',fl,4],['CRC-32',crc,8]];const hx=(v,n)=>'0x'+v.toString(16).padStart(n,'0');
const act=d=>{B=ORIG.slice();last=d;if(d==='flip')B[6]^=0x08;else if(d==='pair'){B[1]^=0x20;B[9]^=0x20;}else if(d==='swap'){for(let i=0;i<4;i++){const t=B[4+i];B[4+i]=B[12+i];B[12+i]=t;}}};
const draw=()=>{let o='';
  for(let r=0;r<4;r++){o+=`<text class="ix" x="20" y="${34+r*30}">word ${r}</text>`+cellRow(70,16+r*30,B.slice(r*4,r*4+4).map(v=>v.toString(16).padStart(2,'0')),{w:40,h:26,cls:(v,i)=>B[r*4+i]!==ORIG[r*4+i]?'h':'',idx:false,mono:true});}
  o+=`<text class="nl" x="270" y="16">checksum</text><text class="nl" x="380" y="16">stored</text><text class="nl" x="490" y="16">now</text><text class="nl" x="590" y="16">verdict</text>`;
  let miss=[];F.forEach(([n,f,w],i)=>{const y=40+i*30,s=f(ORIG),c=f(B),same=s===c,changed=last!=='reset';if(changed&&same)miss.push(n);
    o+=`<text class="el" x="270" y="${y}">${n}</text><text class="cv mono" x="380" y="${y}">${hx(s,w)}</text><text class="cv mono" x="490" y="${y}" data-appearance="${same?'':'orange-fill'}">${hx(c,w)}</text><text class="el ${changed&&same?'r':''}" x="590" y="${y}">${!changed?'clean':same?'missed':'detected'}</text>`;});
  const sv=document.getElementById('c44-lab');sv.setAttribute('viewBox','0 0 680 140');sv.innerHTML=o;
  const what={reset:'The block is intact: every recomputed checksum equals the stored one.',flip:'One bit flipped (word 1, byte 2).',pair:'Bit 5 flipped in byte 1 of word 0 and of word 2, the same column.',swap:'Words 1 and 3 exchanged: same bytes, different order.'}[last];
  document.getElementById('c44-llog').innerHTML=what+(last==='reset'?'':miss.length?` Missed by: <b>${miss.join(', ')}</b>.`:' Every checksum detected it.');
  document.querySelectorAll('[data-c44d]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c44d===last)));};
document.querySelectorAll('[data-c44d]').forEach(b=>b.addEventListener('click',()=>{act(b.dataset.c44d);draw();}));
draw();
}

/* Figure 4: layouts */
{
let o='';o+=`<text class="nl" x="20" y="16">one checksum per block (e.g. 520-byte sectors)</text>`;
o+=cellRow(20,24,['C[D0]','D0','C[D1]','D1','C[D2]','D2','C[D3]','D3','C[D4]','D4'],{w:64,h:28,cls:v=>v[0]==='C'?'h':'',idx:false});
o+=`<text class="nl" x="20" y="88">checksums packed into one sector</text>`;
o+=cellRow(20,96,['C[D0]','C[D1]','C[D2]','C[D3]','C[D4]'],{w:52,h:28,cls:()=>'h',idx:false})+cellRow(290,96,['D0','D1','D2','D3','D4'],{w:72,h:28,cls:v=>v==='D1'?'b':'',idx:false});
o+=`<rect x="18" y="94" width="264" height="32" rx="3" fill="none" stroke="var(--ink)" stroke-dasharray="4 3"/><text class="ix" x="150" y="144" text-anchor="middle">one 512-byte sector</text>`;
o+=`<text class="el m" x="290" y="144">overwrite D1: read the checksum sector, write it and D1</text>`;
const sv=document.getElementById('c44-lay');sv.setAttribute('viewBox','0 0 680 154');sv.innerHTML=o;
}

/* Figure 5: misdirected write */
{
let o='';const cols=['block 3','block 4','block 5','block 6','block 7'];
cols.forEach((c,i)=>{const x=20+i*130,bad=i===1,stale=i===4;o+=`<text class="ix" x="${x+60}" y="16" text-anchor="middle">disk 10, ${c}</text>`;
  o+=`<rect class="nd ce ${bad?'h':''}" x="${x}" y="24" width="120" height="28"/><text class="cv" x="${x+60}" y="43" text-anchor="middle">${bad?'data for 7':stale?'old data':'data'}</text>`;
  o+=`<rect class="nd ce ${bad?'h':'g'}" x="${x}" y="54" width="120" height="24"/><text class="ix" x="${x+60}" y="70" text-anchor="middle">C(D) ${bad?'matches it':'ok'}</text>`;
  o+=`<rect class="nd ce ${bad?'k':'b'}" x="${x}" y="80" width="120" height="24"/><text class="${bad?'cv w':'ix'}" x="${x+60}" y="96" text-anchor="middle">ID: disk 10, blk ${bad?7:3+i}</text>`;});
o+=`<text class="el r" x="20" y="130">reading block 4: checksum fine, but the ID says block 7, so this is a misdirected write.</text>`;
o+=`<text class="el m" x="20" y="150">meanwhile block 7 never got its new data, and its stale contents still pass both checks.</text>`;
const sv=document.getElementById('c44-mis');sv.setAttribute('viewBox','0 0 680 160');sv.innerHTML=o;
}
