import { drawDiagram, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: modes and traps */
drawDiagram('c6-modes',{w:700,h:320,
 groups:[{x:20,y:14,w:330,h:100,label:'user mode'},{x:20,y:150,w:660,h:156,label:'kernel mode'}],
 nodes:[{id:'p',x:170,y:64,h:40,label:'user program'},{id:'t',x:560,y:64,h:40,label:'timer device',kind:'ext'},
  {id:'tt',x:350,y:205,h:48,label:'trap table\n(installed at boot)',hl:1},
  {id:'sh',x:150,y:270,h:36,label:'system-call handler'},{id:'th',x:560,y:270,h:36,label:'timer handler'}],
 edges:[{from:'p',fs:'r',to:'tt',ts:'t',tO:-30,label:'trap (system call)',ls:'l',r:1},
  {from:'t',fs:'l',to:'tt',ts:'t',tO:30,label:'interrupt',ls:'b',r:1},
  {from:'tt',fs:'b',fo:-20,to:'sh',ts:'r'},{from:'tt',fs:'b',fo:20,to:'th',ts:'l'},
  {from:'sh',fs:'t',to:'p',ts:'b',tO:-20,label:'return-from-trap'}],
 notes:[{x:560,y:200,text:'I/O and other privileged\ninstructions allowed',c:'m'}]});

/* Figure 2: LDE protocol stepper */
{
const BOOT_SYS=[
 {c:0,t:'★ initialize trap table',k:'k',why:'At boot the OS runs in kernel mode and tells the hardware where its trap handlers are. Installing the table is a privileged instruction.'},
 {c:1,t:'remember address of\nsyscall handler',k:'h',why:'The hardware keeps the handler addresses until the next reboot.'}];
const RUN_SYS=[
 {c:0,t:'create process entry;\nallocate, load program',k:'k',why:'To start a program, the OS creates a process-list entry, allocates memory and loads the code.'},
 {c:0,t:'set up stack with argv;\n★ return-from-trap',k:'k',why:'The OS fills the kernel stack with initial registers and a PC pointing at main, then uses return-from-trap to start the process, as if returning from a trap that never happened.'},
 {c:1,t:'restore regs; user mode;\njump to main',k:'h',why:'The hardware restores the registers, drops to user mode and jumps to main().'},
 {c:2,t:'run main() …\ncall read(): trap',k:'u',why:'The program runs at full speed, directly on the CPU. To do I/O it calls a library routine that executes the trap instruction.'},
 {c:1,t:'save regs → kernel stack;\nkernel mode; to handler',k:'h',why:'The trap saves the user registers on the process\'s kernel stack, raises the privilege level and jumps to the registered handler, not anywhere the program chooses.'},
 {c:0,t:'handle trap, do the work;\n★ return-from-trap',k:'k',why:'The OS checks the request, performs the privileged work and returns.'},
 {c:1,t:'restore regs; user mode;\njump to PC after trap',k:'h',why:'Back in user mode, the program continues just after its trap.'},
 {c:2,t:'… return from main:\ntrap via exit()',k:'u',why:'When main returns, a stub calls exit(), one more system call.'},
 {c:0,t:'free memory; remove\nfrom process list',k:'k',why:'The OS cleans up. Done: the program ran directly, but every privileged step went through the OS.'}];
const BOOT_TMR=[
 {c:0,t:'★ initialize trap table',k:'k',why:'At boot the OS installs its handlers, this time for the timer interrupt too.'},
 {c:1,t:'remember syscall and\ntimer handler addresses',k:'h',why:'The hardware remembers both handler addresses.'},
 {c:0,t:'★ start interrupt timer',k:'k',why:'Starting the timer is privileged. From now on the OS knows it will get the CPU back.'},
 {c:1,t:'start timer: interrupt\nthe CPU every X ms',k:'h',why:'The timer will fire every few milliseconds, whatever the running program does.'}];
const RUN_TMR=[
 {c:2,t:'process A running …',k:'u',why:'Process A runs directly on the CPU, maybe in an endless loop that never makes a system call.'},
 {c:1,t:'timer interrupt: regs(A)\n→ k-stack(A); kernel mode',k:'h',why:'The timer fires. The hardware saves A\'s user registers on A\'s kernel stack and jumps to the OS\'s timer handler in kernel mode.'},
 {c:0,t:'handle trap; scheduler\npicks B: call switch()',k:'k',why:'The OS is in control again. The scheduler decides to switch to B.'},
 {c:0,t:'save regs(A) → proc(A);\nrestore regs(B) ← proc(B)',k:'k',why:'switch() saves A\'s kernel registers into A\'s process structure and loads B\'s.'},
 {c:0,t:'switch to k-stack(B);\n★ return-from-trap',k:'k',why:'Changing the stack pointer to B\'s kernel stack is the switch: the OS entered as A and now leaves as B.'},
 {c:1,t:'regs(B) ← k-stack(B);\nuser mode; jump to B\'s PC',k:'h',why:'Return-from-trap pops B\'s user registers from B\'s kernel stack.'},
 {c:2,t:'process B running …',k:'u',why:'B continues exactly where it was interrupted last time. That is a context switch.'}];
let mode='sys',s=0;
const rows=()=>mode==='sys'?[...BOOT_SYS,...RUN_SYS]:[...BOOT_TMR,...RUN_TMR];
const nb=()=>mode==='sys'?BOOT_SYS.length:BOOT_TMR.length;
const COLX=[20,250,470],COLW=[220,210,210],HEAD=['OS (kernel mode)','Hardware','Program (user mode)'];
const draw=()=>{const R=rows();let o='';
  HEAD.forEach((h,i)=>o+=`<text class="nl" x="${COLX[i]+COLW[i]/2}" y="24" text-anchor="middle">${h}</text>`);
  const yOf=i=>40+i*44+(i>=nb()?26:0);
  for(let i=0;i<s;i++){const r=R[i],y=yOf(i),cls=r.k==='k'?'h':r.k==='u'?'b':'g';
    o+=`<rect class="nd ce ${cls}${i===s-1?' hl':''}" x="${COLX[r.c]}" y="${y}" width="${COLW[r.c]}" height="38" rx="5"/>`;
    o+=svgTxt(COLX[r.c]+COLW[r.c]/2,y+23,r.t,'el');}
  if(s>nb())o+=`<text class="el m" x="340" y="${yOf(nb())-9}" text-anchor="middle">at run time</text>`;
  const sv=document.getElementById('c6-proto');sv.setAttribute('viewBox',`0 0 680 ${yOf(R.length-1)+48}`);sv.innerHTML=o;
  document.getElementById('c6-log').innerHTML=s===0?`Press <b>Step</b> to start at boot. ${R.length} steps in this scenario.`:`<b>Step ${s} of ${R.length}${s<=nb()?' (boot)':''}.</b> ${R[s-1].why}`;
  document.querySelectorAll('[data-c6m]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c6m===mode)));};
document.querySelectorAll('[data-c6m]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c6m;s=0;draw();}));
document.getElementById('c6-step').addEventListener('click',()=>{if(s<rows().length)s++;draw();});
document.getElementById('c6-back').addEventListener('click',()=>{if(s>0)s--;draw();});
document.getElementById('c6-reset').addEventListener('click',()=>{s=0;draw();});
draw();
}

/* Figure 3: the two saves of a context switch */
{
let o=arrowDefs('c6-ctx');
const box=(x,y,w,h,l,c)=>`<rect class="nd${c?' '+c:''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`+svgTxt(x+w/2,y+h/2+5,l,'nl');
o+=box(40,40,180,40,"A's kernel stack")+box(40,200,180,40,"A's process struct")+box(480,40,180,40,"B's kernel stack")+box(480,200,180,40,"B's process struct")+box(270,110,160,60,'CPU registers','hl');
const arr=(x1,y1,x2,y2,n,cx,cy,red)=>`<line class="e${red?' r':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#c6-ctx-${red?'r':'a'})"/><circle cx="${cx}" cy="${cy}" r="10" fill="var(--bg)" stroke="var(--${red?'red':'ink'})"/><text class="el${red?' r':''}" x="${cx}" y="${cy+4.5}" text-anchor="middle">${n}</text>`;
o+=arr(270,120,222,74,'1',246,97,1)+arr(270,160,222,206,'2',246,183)+arr(480,206,432,160,'3',456,183)+arr(480,74,432,120,'4',456,97,1);
o+=`<text class="el m" x="350" y="192" text-anchor="middle">stack pointer switches at 3</text>`;
['1  timer interrupt: the hardware saves A’s user registers on A’s kernel stack','2  switch(): the OS saves A’s kernel registers into A’s process structure','3  switch(): the OS loads B’s kernel registers, including B’s kernel stack pointer','4  return-from-trap: the hardware restores B’s user registers and B resumes']
 .forEach((t,i)=>o+=`<text class="el${i%3===0?' r':''}" x="40" y="${276+i*20}">${t}</text>`);
const sv=document.getElementById('c6-ctx');sv.setAttribute('viewBox','0 0 700 346');sv.innerHTML=o;
}

/* Figure 4: costs */
{
let o='';const x0=200,k=60;
[['1996: system call',4,'≈ 4 µs'],['1996: context switch',6,'≈ 6 µs'],['today: system call',0.4,'< 1 µs'],['today: context switch',0.6,'< 1 µs']].forEach(([l,v,t],i)=>{const y=20+i*40;
 o+=`<text class="el" x="${x0-10}" y="${y+19}" text-anchor="end">${l}</text><rect class="nd ce ${i<2?'h':'b'}" x="${x0}" y="${y}" width="${v*k}" height="28"/><text class="el" x="${x0+v*k+8}" y="${y+19}">${t}</text>`;});
for(let t=0;t<=6;t+=2)o+=`<line x1="${x0+t*k}" y1="178" x2="${x0+t*k}" y2="184" stroke="var(--muted)"/><text class="ix" x="${x0+t*k}" y="198" text-anchor="middle">${t}</text>`;
o+=`<line x1="${x0}" y1="178" x2="${x0+6*k}" y2="178" stroke="var(--muted)"/><text class="el m" x="${x0+6*k+14}" y="198">µs</text>`;
const sv=document.getElementById('c6-cost');sv.setAttribute('viewBox','0 0 640 210');sv.innerHTML=o;
}
