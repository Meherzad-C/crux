import { svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: address space */
{
let o=arrowDefs('c13-as');const x=230,w=200,Y=kb=>20+kb*17;
const seg=(a,b,l,c)=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${Y(a)}" width="${w}" height="${Y(b)-Y(a)}"/>`+svgTxt(x+w/2,(Y(a)+Y(b))/2+5,l,'nl');};
seg(0,1,'program code','h');seg(1,2,'heap','b');seg(2,15,'(free)','');seg(15,16,'stack','b');
[0,1,2,15,16].forEach(k=>o+=`<text class="ix" x="${x-10}" y="${Y(k)+4}" text-anchor="end">${k} KB</text>`);
o+=`<line class="e" x1="${x+w+20}" y1="${Y(1.5)}" x2="${x+w+20}" y2="${Y(4)}" marker-end="url(#c13-as-a)"/><text class="el" x="${x+w+30}" y="${Y(2.8)}">heap grows down (malloc)</text>`;
o+=`<line class="e" x1="${x+w+20}" y1="${Y(15.5)}" x2="${x+w+20}" y2="${Y(13)}" marker-end="url(#c13-as-a)"/><text class="el" x="${x+w+30}" y="${Y(14.2)}">stack grows up (calls)</text>`;
o+=`<text class="el m" x="${x-90}" y="${Y(0.6)}" text-anchor="end">instructions</text><text class="el m" x="${x-90}" y="${Y(15.6)}" text-anchor="end">locals, arguments,</text><text class="el m" x="${x-90}" y="${Y(15.6)+15}" text-anchor="end">return values</text>`;
const sv=document.getElementById('c13-as');sv.setAttribute('viewBox','0 0 680 310');sv.innerHTML=o;
}

/* Figure 2: three processes in physical memory */
{
let p='A';const BASE={A:320,B:192,C:128};
const draw=()=>{const va=+document.getElementById('c13-va').value;document.getElementById('c13-vav').textContent=va+' KB';
  let o=arrowDefs('c13-map');const px=420,pw=180,Y=kb=>16+kb*0.56;
  const slots=[[0,64,'operating system','k'],[64,128,'(free)',''],[128,192,'process C','C'],[192,256,'process B','B'],[256,320,'(free)',''],[320,384,'process A','A'],[384,448,'(free)',''],[448,512,'(free)','']];
  slots.forEach(([a,b,l,c])=>{const cls=c==='k'?'k':c===p?'h':c?'b':'';o+=`<rect class="nd ce ${cls}" x="${px}" y="${Y(a)}" width="${pw}" height="${Y(b)-Y(a)}"/><text class="cv${cls==='k'?' w':''}" x="${px+pw/2}" y="${(Y(a)+Y(b))/2+5}" text-anchor="middle">${l}</text><text class="ix" x="${px+pw+8}" y="${Y(a)+4}">${a} KB</text>`;});
  o+=`<text class="ix" x="${px+pw+8}" y="${Y(512)+4}">512 KB</text><text class="nl" x="${px+pw/2}" y="${Y(512)+22}" text-anchor="middle">physical memory</text>`;
  const vx=80,vw=150,VY=kb=>Y(BASE[p])-40+kb*(Y(64)-Y(0))/64*3;
  o+=`<rect class="nd ce h" x="${vx}" y="${VY(0)}" width="${vw}" height="${VY(64)-VY(0)}"/><text class="nl" x="${vx+vw/2}" y="${VY(0)-8}" text-anchor="middle">process ${p}'s address space</text>`;
  o+=`<text class="ix" x="${vx-8}" y="${VY(0)+4}" text-anchor="end">0</text><text class="ix" x="${vx-8}" y="${VY(64)+4}" text-anchor="end">64 KB</text>`;
  const pa=BASE[p]+va;
  o+=`<line x1="${vx}" y1="${VY(va)}" x2="${vx+vw}" y2="${VY(va)}" stroke="var(--red)" stroke-width="2"/><text class="el r" x="${vx+vw/2}" y="${VY(va)+(va<32?16:-6)}" text-anchor="middle">virtual ${va} KB</text>`;
  o+=`<line class="e r" x1="${vx+vw+4}" y1="${VY(va)}" x2="${px-4}" y2="${Y(pa)}" marker-end="url(#c13-map-r)"/><line x1="${px}" y1="${Y(pa)}" x2="${px+pw}" y2="${Y(pa)}" stroke="var(--red)" stroke-width="2.5"/>`;
  const sv=document.getElementById('c13-map');sv.setAttribute('viewBox','0 0 680 330');sv.innerHTML=o;
  document.getElementById('c13-log').innerHTML=`Process ${p} accesses <b>virtual ${va} KB</b>; the data is really at <b>physical ${pa} KB</b> (its region starts at ${BASE[p]} KB). Process ${p} never sees the number ${pa}.`;
  document.querySelectorAll('[data-c13p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c13p===p)));};
document.querySelectorAll('[data-c13p]').forEach(b=>b.addEventListener('click',()=>{p=b.dataset.c13p;draw();}));
document.getElementById('c13-va').addEventListener('input',draw);
draw();
}

/* Figure 3: printed addresses */
{
let o=arrowDefs('c13-print');const x0=40,W=600;
o+=`<rect class="nd ce" x="${x0}" y="70" width="${W}" height="34"/><rect class="nd ce h" x="${x0+18}" y="70" width="30" height="34"/><rect class="nd ce b" x="${x0+W-60}" y="70" width="30" height="34"/>`;
o+=`<text class="el" x="${x0+10}" y="40">code 0x1095afe50</text><text class="el" x="${x0+10}" y="58">heap 0x1096008c0</text><line class="e" x1="${x0+33}" y1="62" x2="${x0+33}" y2="68" />`;
o+=`<text class="el" x="${x0+W-45}" y="58" text-anchor="middle">stack 0x7fff691aea64</text>`;
o+=`<text class="el m" x="${x0+W/2}" y="92" text-anchor="middle">… tens of terabytes of unused virtual space …</text>`;
o+=`<text class="ix" x="${x0}" y="122">low addresses</text><text class="ix" x="${x0+W}" y="122" text-anchor="end">high addresses</text>`;
const sv=document.getElementById('c13-print');sv.setAttribute('viewBox','0 0 680 132');sv.innerHTML=o;
}

/* Figure 4: roadmap */
{
let o=arrowDefs('c13-road');const C=[['14','memory API'],['15','base and bounds'],['16','segmentation'],['17','free space'],['18','paging'],['19','TLBs'],['20','smaller tables'],['21','swapping'],['22','replacement'],['23','VAX/VMS']];
C.forEach(([n,l],i)=>{const r=i<5?0:1,c=i%5,x=20+c*132,y=24+r*80;
 o+=`<rect class="nd${n==='23'?' hl':''}" x="${x}" y="${y}" width="112" height="46" rx="6"/><text class="ix" x="${x+56}" y="${y+18}" text-anchor="middle">ch ${n}</text><text class="nl" x="${x+56}" y="${y+36}" text-anchor="middle">${l}</text>`;
 if(c<4)o+=`<line class="e" x1="${x+114}" y1="${y+23}" x2="${x+130}" y2="${y+23}" marker-end="url(#c13-road-a)"/>`;});
o+=`<path class="e" d="M${20+4*132+56},70 V86 H76 V102" fill="none" marker-end="url(#c13-road-a)"/>`;
const sv=document.getElementById('c13-road');sv.setAttribute('viewBox','0 0 680 160');sv.innerHTML=o;
}
