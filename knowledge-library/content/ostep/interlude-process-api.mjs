import { drawDiagram, drawSeq, arrowDefs } from '../figures.js';

/* Figure 1: fork / wait / exec timeline */
drawSeq('c5-seq',{w:680,h:412,
 lanes:[{id:'p',x:110,label:'parent (p3, pid 29146)'},{id:'o',x:340,label:'OS'},{id:'c',x:570,label:'child (pid 29147)'}],
 marks:[{lane:'p',y:66,text:'print "hello world"'},{lane:'c',y:192,text:'fork() returns 0'},{lane:'p',y:258,text:'blocked',r:1},
  {lane:'c',y:290,text:'now running wc'},{lane:'p',y:392,text:'print parent line'}],
 msgs:[{f:'p',t:'o',y:100,label:'fork()'},{f:'o',t:'c',y:128,label:'create copy'},{f:'o',t:'p',y:158,label:'returns 29147',ls:'b'},
  {f:'p',t:'o',y:226,label:'wait()'},{f:'c',t:'o',y:236,label:'exec("wc", "p3.c")',ls:'b'},{f:'c',t:'o',y:328,label:'exit()'},{f:'o',t:'p',y:360,label:'wait() returns 29147',r:1}]});

/* Figure 2: ordering with and without wait */
{
let w=false,first='p';
const draw=()=>{let slots;
  if(!w)slots=first==='p'?[['P','prints parent line'],['C','prints child line']]:[['C','prints child line'],['P','prints parent line']];
  else slots=first==='p'?[['P','wait(): blocked'],['C','prints child line'],['C','exits'],['P','wait() returns, prints']]:[['C','prints child line'],['C','exits'],['P','returns, prints']];
  const x0=110,cw=140;let s='';
  s+=`<text class="nl" x="${x0-12}" y="${48}" text-anchor="end">parent</text><text class="nl" x="${x0-12}" y="${92}" text-anchor="end">child</text>`;
  slots.forEach(([who,txt],i)=>{const x=x0+i*cw;['P','C'].forEach((r,j)=>{const on=r===who,blk=on&&txt.includes('blocked');
    s+=`<rect class="nd ce ${on?(blk?'b':'h'):'g'}" x="${x}" y="${28+j*44}" width="${cw-6}" height="34" rx="4"/>`;
    if(on)s+=`<text class="el" x="${x+(cw-6)/2}" y="${50+j*44}" text-anchor="middle">${txt}</text>`;});});
  s+=`<text class="el m" x="${x0}" y="${22}">time →</text>`;
  const out=slots.filter(([,t])=>t.includes('prints')).map(([who])=>who==='P'?'hello, I am parent of 29147':'hello, I am child');
  s+=`<text class="nl" x="${x0-12}" y="${150}" text-anchor="end">output</text>`;
  ['hello world',...out].forEach((l,i)=>s+=`<text class="el mono" x="${x0}" y="${150+i*20}">${i+1}. ${l}</text>`);
  const sv=document.getElementById('c5-order');sv.setAttribute('viewBox','0 0 680 210');sv.innerHTML=s;
  document.getElementById('c5-olog').innerHTML=!w?`Without wait(), the scheduler decides: here the <b>${first==='p'?'parent':'child'}</b> prints first. Flip the scheduler and the order flips.`:`With wait(), the child's line comes first <b>either way</b>: ${first==='p'?'the parent ran first but simply blocked until the child exited.':'the child ran first, so wait() returns immediately.'}`;
  document.querySelectorAll('[data-c5w]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c5w==='1')===w)));
  document.querySelectorAll('[data-c5f]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c5f===first)));};
document.querySelectorAll('[data-c5w]').forEach(b=>b.addEventListener('click',()=>{w=b.dataset.c5w==='1';draw();}));
document.querySelectorAll('[data-c5f]').forEach(b=>b.addEventListener('click',()=>{first=b.dataset.c5f;draw();}));
draw();
}

/* Figure 3: descriptor table */
{
let s=arrowDefs('c5-fd');
const tab=(x,title,rows)=>{let o=`<text class="nl" x="${x}" y="22">${title}</text>`;rows.forEach(([fd,to,hot],i)=>{const y=34+i*40;
  o+=`<rect class="nd ce" x="${x}" y="${y}" width="44" height="32"/><text class="cv" x="${x+22}" y="${y+21}" text-anchor="middle">${fd}</text>`;
  o+=`<rect class="nd ce ${hot?'h':''}" x="${x+52}" y="${y}" width="170" height="32"/><text class="el" x="${x+137}" y="${y+20}" text-anchor="middle">${to}</text>`;});return o;};
s+=tab(30,'child, just after fork()',[[0,'terminal (keyboard)'],[1,'terminal (screen)'],[2,'terminal (screen)']]);
s+=tab(430,'after close(1); open("newfile.txt")',[[0,'terminal (keyboard)'],[1,'newfile.txt',1],[2,'terminal (screen)']]);
s+=`<line x1="270" y1="90" x2="418" y2="90" stroke="var(--red)" stroke-width="2" marker-end="url(#c5-fd-r)"/><text class="el r" x="344" y="80" text-anchor="middle">before exec()</text>`;
s+=`<text class="el m" x="30" y="170">fd 0 = standard input, 1 = standard output, 2 = standard error; open() takes the lowest free slot</text>`;
const sv=document.getElementById('c5-fd');sv.setAttribute('viewBox','0 0 680 182');sv.innerHTML=s;
}

/* Figure 4: pipe */
drawDiagram('c5-pipe',{w:680,h:230,
 nodes:[{id:'g',x:110,y:60,h:44,label:'grep -o foo file'},{id:'p',x:340,y:60,h:44,label:'pipe (kernel queue)',kind:'ext'},{id:'w',x:570,y:60,h:44,label:'wc -l'},{id:'s',x:340,y:180,h:44,label:'shell'}],
 edges:[{from:'g',fs:'r',to:'p',ts:'l',label:'stdout',r:1},{from:'p',fs:'r',to:'w',ts:'l',label:'stdin',r:1},
  {from:'s',fs:'l',to:'g',ts:'b',label:'fork + exec'},{from:'s',fs:'r',to:'w',ts:'b',label:'fork + exec'}]});
