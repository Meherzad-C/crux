import { arrowDefs, cellRow } from '../figures.js';

const PT=[3,7,5,2];
/* Figure 1: mapping */
{
let o=arrowDefs('c18-map');const vx=60,px=440,w=150,h=30;
o+=`<text class="nl" x="${vx+w/2}" y="18" text-anchor="middle">address space (64 bytes)</text><text class="nl" x="${px+w/2}" y="18" text-anchor="middle">physical memory (128 bytes)</text>`;
const cl=['h','b','g','k'];
for(let v=0;v<4;v++){const y=30+v*(h+14);o+=`<rect class="nd ce ${cl[v]}" x="${vx}" y="${y}" width="${w}" height="${h}"/><text class="cv${v===3?' w':''}" x="${vx+w/2}" y="${y+20}" text-anchor="middle">page ${v}</text><text class="ix" x="${vx-8}" y="${y+4}" text-anchor="end">${v*16}</text>`;}
for(let f=0;f<8;f++){const y=30+f*(h+6),v=PT.indexOf(f);const c=f===0?'k':v>=0?cl[v]:'';o+=`<rect class="nd ce ${c}" x="${px}" y="${y}" width="${w}" height="${h}"/><text class="cv${c==='k'?' w':''}" x="${px+w/2}" y="${y+20}" text-anchor="middle">${f===0?'reserved for OS':v>=0?`page ${v} of AS`:'(free)'}</text><text class="ix" x="${px+w+8}" y="${y+19}">frame ${f}</text>`;}
for(let v=0;v<4;v++){const y1=30+v*(h+14)+h/2,y2=30+PT[v]*(h+6)+h/2;o+=`<line class="e${v===1?' r':''}" x1="${vx+w+4}" y1="${y1}" x2="${px-4}" y2="${y2}" marker-end="url(#c18-map-${v===1?'r':'a'})"/>`;}
const sv=document.getElementById('c18-map');sv.setAttribute('viewBox','0 0 680 '+(30+8*(h+6)+6));sv.innerHTML=o;
}

/* Figure 2: translator */
{
let v2=true;
const draw=()=>{const va=+document.getElementById('c18-va').value;document.getElementById('c18-vav').textContent=va;
  const vpn=va>>4,off=va&15,valid=vpn!==2||v2,pfn=PT[vpn],pa=(pfn<<4)|off;let o=arrowDefs('c18-tx');
  const vb=va.toString(2).padStart(6,'0');
  o+=`<text class="el m" x="40" y="20">virtual address ${va}</text>`+cellRow(40,28,vb.split(''),{w:34,h:32,cls:(x,i)=>i<2?'h':'b',idx:false,mono:true});
  o+=`<text class="el r" x="74" y="78" text-anchor="middle">VPN ${vpn}</text><text class="el" x="176" y="78" text-anchor="middle">offset ${off}</text>`;
  o+=`<text class="nl" x="340" y="20">page table</text>`;
  for(let i=0;i<4;i++){const y=28+i*30,hit=i===vpn,ok=i!==2||v2;o+=`<rect class="nd ce ${hit?(ok?'h':'h'):''}" x="300" y="${y}" width="60" height="26"/><text class="cv" x="330" y="${y+18}" text-anchor="middle">VP ${i}</text><rect class="nd ce ${hit?'h':''}" x="360" y="${y}" width="100" height="26"/><text class="cv" x="410" y="${y+18}" text-anchor="middle">${ok?`valid, PF ${PT[i]}`:'invalid'}</text>`;}
  o+=`<path class="e" d="M74,84 V104 H296" fill="none" marker-end="url(#c18-tx-a)"/>`;
  if(valid){const pb=pa.toString(2).padStart(7,'0');o+=`<text class="el m" x="40" y="168">physical address ${pa}</text>`+cellRow(40,176,pb.split(''),{w:34,h:32,cls:(x,i)=>i<3?'h':'b',idx:false,mono:true});
    o+=`<text class="el r" x="91" y="226" text-anchor="middle">PFN ${pfn}</text><text class="el" x="210" y="226" text-anchor="middle">offset ${off} (copied)</text>`;
    o+=`<path class="e r" d="M462,${28+vpn*30+13} H520 V192 H284" fill="none" marker-end="url(#c18-tx-r)"/>`;}
  else o+=`<text class="nl r" x="40" y="196">VPN 2 is invalid: the hardware traps to the OS, which likely kills the process.</text>`;
  const sv=document.getElementById('c18-tx');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=o;
  document.getElementById('c18-log').innerHTML=valid?`Virtual <b>${va}</b> = page ${vpn}, byte ${off} → frame ${pfn}, byte ${off} = physical <b>${pa}</b>.`:`Virtual <b>${va}</b> is on page 2, which is marked invalid: <b>trap</b>.`;
  document.querySelectorAll('[data-c18v]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c18v==='1')===v2)));};
document.getElementById('c18-va').addEventListener('input',draw);
document.querySelectorAll('[data-c18v]').forEach(b=>b.addEventListener('click',()=>{v2=b.dataset.c18v==='1';draw();}));
draw();
}

/* Figure 3: size */
{
let o='';o+=`<rect class="nd ce h" x="40" y="30" width="400" height="34"/><text class="cv" x="240" y="52" text-anchor="middle">VPN: 20 bits</text><rect class="nd ce b" x="440" y="30" width="200" height="34"/><text class="cv" x="540" y="52" text-anchor="middle">offset: 12 bits (4 KB)</text>`;
o+=`<text class="ix" x="40" y="22">31</text><text class="ix" x="640" y="22" text-anchor="end">0</text>`;
o+=`<text class="nl" x="40" y="100">2²⁰ entries × 4 bytes per PTE = 4 MB per process</text><text class="nl r" x="40" y="126">× 100 processes = 400 MB of page tables</text>`;
const sv=document.getElementById('c18-size');sv.setAttribute('viewBox','0 0 680 140');sv.innerHTML=o;
}

/* Figure 4: x86 PTE */
{
let o='';const F=[['PFN (bits 31–12)',20,'h'],['avail',3,''],['G',1,'g'],['PAT',1,'g'],['D',1,'b'],['A',1,'b'],['PCD',1,'g'],['PWT',1,'g'],['U/S',1,'b'],['R/W',1,'b'],['P',1,'b']];
let x=12;const wOf=n=>n>1?n*16:32;F.forEach(([l,n,c])=>{const w=wOf(n);o+=`<rect class="nd ce ${c}" x="${x}" y="30" width="${w}" height="36"/><text class="el" x="${x+w/2}" y="53" text-anchor="middle">${l}</text>`;x+=w;});
o+=`<text class="ix" x="12" y="22">31</text><text class="ix" x="${x}" y="22" text-anchor="end">0</text><text class="ix" x="${12+320}" y="22" text-anchor="middle">12</text>`;
o+=`<text class="el m" x="20" y="92">D = dirty, A = accessed, U/S = user or supervisor, R/W = writable, P = present; PWT, PCD, PAT, G control caching</text>`;
const sv=document.getElementById('c18-x86');sv.setAttribute('viewBox','0 0 680 104');sv.innerHTML=o;
}

/* Figure 5: trace */
{
const acc=[];for(let i=0;i<5;i++){[[0,'mov'],[1,'inc'],[2,'cmp'],[3,'jne']].forEach(([k,n])=>{acc.push(['pt',1028]);acc.push(['in',4096+k*4]);if(k===0){acc.push(['pt',1024+39*4]);acc.push(['ar',7232+i*4]);}});}
let o='';const x0=90,W=560,X=i=>x0+i*W/50;
const panel=(y0,h,label,kind,lo,hi,cls,ticks)=>{o+=`<text class="nl" x="${x0-12}" y="${y0+h/2+4}" text-anchor="end">${label}</text><rect x="${x0}" y="${y0}" width="${W}" height="${h}" fill="none" stroke="var(--line)"/>`;
  ticks.forEach(t=>o+=`<text class="ix" x="${x0+W+6}" y="${y0+h-(t-lo)/(hi-lo)*h+4}">${t}</text>`);
  acc.forEach(([k,a],i)=>{if(k===kind)o+=`<rect class="nd ce ${cls}" x="${X(i)+1}" y="${y0+h-(a-lo)/(hi-lo)*h-5}" width="${W/50-2}" height="10"/>`;});};
panel(16,70,'page table','pt',1000,1200,'g',[1028,1180]);
panel(106,70,'array','ar',7220,7260,'h',[7232,7248]);
panel(196,70,'code','in',4090,4115,'b',[4096,4108]);
for(let i=0;i<=50;i+=10)o+=`<text class="ix" x="${X(i)}" y="284" text-anchor="middle">${i}</text>`;
o+=`<text class="el m" x="${x0+W}" y="300" text-anchor="end">memory access number (physical addresses at right)</text>`;
const sv=document.getElementById('c18-trace');sv.setAttribute('viewBox','0 0 690 308');sv.innerHTML=o;
}
