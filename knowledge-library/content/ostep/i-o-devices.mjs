import { drawDiagram, cellRow } from '../figures.js';

/* Figure 1: architecture */
drawDiagram('c36-arch',{w:700,h:280,
 nodes:[{id:'cpu',x:120,y:50,h:40,label:'CPU',hl:1},{id:'mem',x:560,y:50,h:40,label:'main memory',kind:'store'},
  {id:'mb',x:340,y:50,h:30,label:'memory bus (fastest)',kind:'ext'},
  {id:'io',x:340,y:140,h:30,label:'general I/O bus, e.g. PCI',kind:'ext'},{id:'gfx',x:120,y:140,h:40,label:'graphics'},
  {id:'pb',x:340,y:230,h:30,label:'peripheral bus: SCSI, SATA, USB',kind:'ext'},{id:'disk',x:600,y:230,h:40,label:'disks, mice, keyboards'}],
 edges:[{from:'cpu',fs:'r',to:'mb',ts:'l',na:1},{from:'mb',fs:'r',to:'mem',ts:'l',na:1},{from:'mb',fs:'b',to:'io',ts:'t',na:1},{from:'io',fs:'l',to:'gfx',ts:'r',na:1},{from:'io',fs:'b',to:'pb',ts:'t',na:1},{from:'pb',fs:'r',to:'disk',ts:'l',na:1}],
 notes:[{x:560,y:140,text:'shorter, faster, costlier ↑',c:'m'},{x:120,y:230,text:'longer, slower, room for many ↓',c:'m'}]});

/* Figure 2: canonical device */
{
let o='';o+=`<text class="nl" x="20" y="34">interface</text>`;
['status','command','data'].forEach((r,i)=>o+=`<rect class="nd ce ${['b','h','g'][i]}" x="${130+i*180}" y="14" width="160" height="34" rx="5"/><text class="cv" x="${210+i*180}" y="36" text-anchor="middle">${r}</text>`);
o+=`<line x1="20" y1="66" x2="660" y2="66" stroke="var(--muted)" stroke-dasharray="5 4"/>`;
o+=`<text class="nl" x="20" y="100">internals</text>`;
['micro-controller (CPU)','memory (DRAM / SRAM)','other device-specific chips'].forEach((r,i)=>o+=`<rect class="nd" x="${130+i*180}" y="80" width="160" height="34" rx="5"/><text class="el" x="${210+i*180}" y="102" text-anchor="middle">${r}</text>`);
o+=`<text class="el m" x="130" y="136">firmware runs here; the OS never sees it</text>`;
const sv=document.getElementById('c36-dev');sv.setAttribute('viewBox','0 0 680 146');sv.innerHTML=o;
}

/* Figure 3: timelines */
{
let mode='poll',spd='slow';
const build=()=>{const D=spd==='slow'?6:1,C=3;const cpu=[],dma=[],disk=[];let t=0;
  const add=(arr,c,n)=>{for(let i=0;i<n;i++)arr.push(c);};
  add(cpu,'1',4);t=4;
  if(mode==='dma'){add(cpu,'i',1);add(dma,'',5);add(dma,'c',C);}
  else{add(cpu,'c',C);}
  const copyEnd=mode==='dma'?5+C:4+C;
  while(disk.length<copyEnd)disk.push('');add(disk,'d',D);const doneAt=copyEnd+D;
  if(mode==='poll'){while(cpu.length<doneAt)cpu.push('p');}
  else{if(mode==='int')add(cpu,'i',1);while(cpu.length<doneAt)cpu.push('2');add(cpu,'i',1);}
  add(cpu,'1',3);
  while(dma.length<cpu.length)dma.push('');while(disk.length<cpu.length)disk.push('');
  return {cpu,dma,disk};};
const draw=()=>{const {cpu,dma,disk}=build(),N=cpu.length,cw=Math.min(34,600/N),x0=70;let o='';
  const cls=v=>v==='1'?'h':v==='2'?'b':v==='p'||v==='c'?'g':v==='i'?'k':v==='d'?'b':'';
  const row=(y,l,a)=>{o+=`<text class="nl" x="${x0-10}" y="${y+18}" text-anchor="end">${l}</text>`+cellRow(x0,y,a.map(v=>v||''),{w:cw,h:26,cls,idx:false});};
  row(14,'CPU',cpu);if(mode==='dma')row(50,'DMA',dma);row(mode==='dma'?86:50,'disk',disk);
  const p2=cpu.filter(v=>v==='2').length,waste=cpu.filter(v=>v==='p'||v==='c'||v==='i').length;
  const y=(mode==='dma'?126:90);o+=`<text class="el m" x="${x0}" y="${y}">1, 2 = processes · p = polling · c = CPU copying data · i = interrupt / switch overhead · d = disk busy</text>`;
  const sv=document.getElementById('c36-tl');sv.setAttribute('viewBox',`0 0 680 ${y+10}`);sv.innerHTML=o;
  document.getElementById('c36-log').innerHTML=`Process 2 got <b>${p2}</b> units of CPU; <b>${waste}</b> CPU units went to polling, copying or overhead. `+(spd==='fast'&&mode==='int'?'With a fast device the interrupt overhead costs more than the brief wait would have.':mode==='poll'?'The CPU spins while the device works.':mode==='int'?'Process 2 runs while the disk works, but the CPU still copies the data.':'The DMA engine copies, so process 2 gets that time too.');
  document.querySelectorAll('[data-c36m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c36m===mode)));document.querySelectorAll('[data-c36s]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c36s===spd)));};
document.querySelectorAll('[data-c36m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c36m;draw();}));
document.querySelectorAll('[data-c36s]').forEach(b=>b.addEventListener('click',()=>{spd=b.dataset.c36s;draw();}));
draw();
}

/* Figure 4: stack */
drawDiagram('c36-stack',{w:700,h:330,
 groups:[{x:150,y:80,w:400,h:200,label:'kernel mode',lx:166,ly:100}],
 nodes:[{id:'app',x:350,y:36,h:36,label:'application (user mode)'},{id:'fs',x:350,y:130,h:36,label:'file system'},{id:'blk',x:350,y:190,h:36,label:'generic block layer',hl:1},
  {id:'drv',x:350,y:250,h:36,label:'device driver: SCSI, ATA, ...'},{id:'hw',x:350,y:310,h:30,label:'disk hardware',kind:'ext'}],
 edges:[{from:'app',fs:'b',to:'fs',ts:'t',label:'POSIX API: open, read, write'},{from:'fs',fs:'b',to:'blk',ts:'t',label:'generic block read / write'},
  {from:'blk',fs:'b',to:'drv',ts:'t',label:'specific block interface'},{from:'drv',fs:'b',to:'hw',ts:'t',label:'protocol-specific commands',r:1}]});
