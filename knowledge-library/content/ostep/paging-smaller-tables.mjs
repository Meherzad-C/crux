import { arrowDefs, cellRow } from '../figures.js';

/* Figure 1: linear vs multi-level */
{
let o=arrowDefs('c20-ml');const pg=(x,y,valid,lab)=>{o+=`<rect class="nd ce ${valid?'b':'g'}" x="${x}" y="${y}" width="120" height="56"/>`;for(let r=0;r<4;r++){const v=valid&&(lab==='first'?r<2||r===3:r>=2);o+=`<rect class="nd ce ${v?'h':''}" x="${x+8}" y="${y+6+r*12}" width="104" height="10"/>`;}};
o+=`<text class="nl" x="110" y="20" text-anchor="middle">linear page table</text>`;
[['first',1],['',0],['',0],['last',1]].forEach(([l,v],i)=>{pg(50,30+i*64,v,l);o+=`<text class="ix" x="42" y="${62+i*64}" text-anchor="end">PFN ${201+i}</text>`;});
o+=`<text class="el m" x="110" y="${30+4*64+14}" text-anchor="middle">middle pages: all invalid, still allocated</text>`;
o+=`<text class="nl" x="370" y="20" text-anchor="middle">page directory</text>`;
for(let i=0;i<4;i++){const v=i===0||i===3;o+=`<rect class="nd ce ${v?'h':''}" x="310" y="${30+i*30}" width="120" height="26"/><text class="cv" x="370" y="${48+i*30}" text-anchor="middle">${v?`valid → PFN ${i?204:201}`:'invalid'}</text>`;}
o+=`<text class="nl" x="580" y="20" text-anchor="middle">pages of the page table</text>`;
pg(520,30,1,'first');pg(520,210,1,'last');o+=`<text class="ix" x="580" y="100" text-anchor="middle">PFN 201</text><text class="ix" x="580" y="280" text-anchor="middle">PFN 204</text>`;
o+=`<line class="e r" x1="432" y1="43" x2="516" y2="58" marker-end="url(#c20-ml-r)"/><line class="e r" x1="432" y1="133" x2="516" y2="236" marker-end="url(#c20-ml-r)"/>`;
o+=`<text class="el m" x="580" y="150" text-anchor="middle">(no pages for the</text><text class="el m" x="580" y="166" text-anchor="middle">invalid middle)</text>`;
o+=`<text class="el m" x="370" y="170" text-anchor="middle">red rows = valid PTEs</text>`;
const sv=document.getElementById('c20-ml');sv.setAttribute('viewBox','-12 0 702 '+(30+4*64+24));sv.innerHTML=o;
}

/* Figure 2: hybrid */
{
let o=arrowDefs('c20-hyb');
o+=`<rect class="nd ce h" x="40" y="24" width="60" height="32"/><text class="cv" x="70" y="45" text-anchor="middle">seg</text><rect class="nd ce b" x="100" y="24" width="300" height="32"/><text class="cv" x="250" y="45" text-anchor="middle">VPN (18 bits)</text><rect class="nd ce" x="400" y="24" width="200" height="32"/><text class="cv" x="500" y="45" text-anchor="middle">offset (12 bits)</text>`;
['01 code','10 heap','11 stack'].forEach((l,i)=>{const y=96+i*40;o+=`<rect class="nd ce ${i===1?'h':''}" x="40" y="${y}" width="200" height="30"/><text class="el" x="140" y="${y+20}" text-anchor="middle">${l}: base, bounds</text>`;});
o+=`<path class="e r" d="M70,58 V90" fill="none" marker-end="url(#c20-hyb-r)"/>`;
o+=`<line class="e r" x1="242" y1="151" x2="356" y2="151" marker-end="url(#c20-hyb-r)"/><text class="el r" x="300" y="143" text-anchor="middle">base</text>`;
for(let r=0;r<4;r++)o+=`<rect class="nd ce ${r<3?'b':'g'}" x="360" y="${110+r*22}" width="170" height="20"/><text class="el" x="445" y="${125+r*22}" text-anchor="middle">${r<3?`heap PTE ${r}`:'beyond bounds: fault'}</text>`;
o+=`<text class="el m" x="560" y="140">heap's own</text><text class="el m" x="560" y="156">page table</text>`;
const sv=document.getElementById('c20-hyb');sv.setAttribute('viewBox','0 0 680 220');sv.innerHTML=o;
}

/* Figure 3: two-level walk */
{
const PD={0:100,15:101};const PT={100:{0:[10,'r-x'],1:[23,'r-x'],4:[80,'rw-'],5:[59,'rw-']},101:{14:[55,'rw-'],15:[45,'rw-']}};
let va=16256;
const draw=()=>{const vpn=va>>6,off=va&63,pdi=vpn>>4,pti=vpn&15;let o=arrowDefs('c20-walk');
  const b=va.toString(2).padStart(14,'0');
  o+=`<text class="el m" x="20" y="16">virtual 0x${va.toString(16).toUpperCase().padStart(4,'0')} = VPN ${vpn}, offset ${off}</text>`;
  o+=cellRow(20,22,b.split(''),{w:22,h:26,cls:(x,i)=>i<4?'h':i<8?'b':'',idx:false,mono:true});
  o+=`<text class="el r" x="64" y="64" text-anchor="middle">PD index ${pdi}</text><text class="el" x="152" y="64" text-anchor="middle">PT index ${pti}</text><text class="el m" x="262" y="64" text-anchor="middle">offset</text>`;
  o+=`<text class="nl" x="400" y="16">page directory</text>`;
  for(let i=0;i<16;i++){const x=400+(i%8)*34,y=22+Math.floor(i/8)*30,v=PD[i]!==undefined,hit=i===pdi;o+=`<rect class="nd ce ${hit?'h':v?'b':''}" x="${x}" y="${y}" width="32" height="26"/><text class="el" x="${x+16}" y="${y+18}" text-anchor="middle">${v?PD[i]:'–'}</text>`;}
  o+=`<text class="el m" x="400" y="100">entry = PFN of a page of the page table (– = invalid)</text>`;
  const pfn=PD[pdi];let ok=false,res;
  if(pfn===undefined){res=`PDE ${pdi} is invalid: the whole page of the page table for VPNs ${pdi*16}–${pdi*16+15} doesn't exist → fault.`;}
  else{o+=`<text class="nl" x="20" y="124">page of the page table in frame ${pfn} (VPNs ${pdi*16}–${pdi*16+15})</text>`;
    for(let i=0;i<16;i++){const e=PT[pfn][i],x=20+i*40,hit=i===pti;o+=`<rect class="nd ce ${hit?'h':e?'b':''}" x="${x}" y="130" width="38" height="34"/><text class="el" x="${x+19}" y="146" text-anchor="middle">${e?e[0]:'–'}</text><text class="ix" x="${x+19}" y="160" text-anchor="middle">${e?e[1]:''}</text>`;}
    const e=PT[pfn][pti];
    if(!e)res=`PDE ${pdi} is valid (frame ${pfn}), but PTE ${pti} on that page is invalid: VPN ${vpn} is unused → fault.`;
    else{ok=true;const pa=(e[0]<<6)|off;res=`PDE ${pdi} → table page in frame ${pfn}; PTE ${pti} → frame ${e[0]} (${e[1]}). Physical address = ${e[0]} × 64 + ${off} = <b>${pa}</b> (0x${pa.toString(16).toUpperCase().padStart(4,'0')}).`;
      o+=`<text class="nl r" x="20" y="194">physical = (PFN ${e[0]} « 6) | ${off} = ${pa} = 0x${pa.toString(16).toUpperCase().padStart(4,'0')}</text>`;}}
  if(!ok)o+=`<text class="nl r" x="20" y="194">fault: the OS will likely terminate the process</text>`;
  o+=`<text class="el m" x="20" y="214">memory accesses on a TLB miss: ${pfn===undefined?'1 (the PDE)':'2 (the PDE, then the PTE)'}${ok?', then the data itself':''}</text>`;
  const sv=document.getElementById('c20-walk');sv.setAttribute('viewBox','0 0 708 222');sv.innerHTML=o;
  document.getElementById('c20-log').innerHTML=res;
  document.querySelectorAll('[data-c20v]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.c20v===va)));};
document.querySelectorAll('[data-c20v]').forEach(x=>x.addEventListener('click',()=>{va=+x.dataset.c20v;document.getElementById('c20-va').value=va;draw();}));
document.getElementById('c20-va').addEventListener('input',e=>{va=+e.target.value;draw();});
draw();
}

/* Figure 4: three-level */
{
let o='';const F=[['PD index 0 (7)',7,'h'],['PD index 1 (7)',7,'h'],['PT index (7)',7,'b'],['offset (9)',9,'']];let x=20;
F.forEach(([l,n,c])=>{const w=n*21;o+=`<rect class="nd ce ${c}" x="${x}" y="30" width="${w}" height="36"/><text class="cv" x="${x+w/2}" y="53" text-anchor="middle">${l}</text>`;x+=w;});
o+=`<text class="ix" x="20" y="22">29</text><text class="ix" x="${x}" y="22" text-anchor="end">0</text>`;
o+=`<text class="el m" x="20" y="90">512-byte pages hold 128 four-byte entries, so each index is 7 bits: 3 lookups before the data on a TLB miss</text>`;
const sv=document.getElementById('c20-three');sv.setAttribute('viewBox','0 0 680 100');sv.innerHTML=o;
}

/* Figure 5: inverted */
{
let o=arrowDefs('c20-inv');
o+=`<rect class="nd" x="20" y="60" width="150" height="40" rx="6"/><text class="nl" x="95" y="85" text-anchor="middle">(PID, VPN)</text>`;
o+=`<line class="e" x1="172" y1="80" x2="226" y2="80" marker-end="url(#c20-inv-a)"/><rect class="nd hl" x="230" y="60" width="90" height="40" rx="6"/><text class="nl" x="275" y="85" text-anchor="middle">hash</text>`;
const R=[['frame 0','OS',''],['frame 1','P2, VPN 7','b'],['frame 2','P1, VPN 3','h'],['frame 3','free',''],['frame 4','P1, VPN 9','b']];
R.forEach(([f,c,k],i)=>{const y=14+i*30;o+=`<text class="ix" x="404" y="${y+18}" text-anchor="end">${f}</text><rect class="nd ce ${k}" x="410" y="${y}" width="160" height="26"/><text class="el" x="490" y="${y+18}" text-anchor="middle">${c}</text>`;});
o+=`<line class="e r" x1="322" y1="80" x2="406" y2="87" marker-end="url(#c20-inv-r)"/><text class="el r" x="586" y="91">match → PFN 2</text>`;
const sv=document.getElementById('c20-inv');sv.setAttribute('viewBox','0 0 690 170');sv.innerHTML=o;
}
