import { drawDiagram, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: stack pointer into heap */
{
let o=arrowDefs('c14-sh');
o+=`<rect class="grp" x="30" y="20" width="250" height="150" rx="12"/><text class="gl" x="46" y="44">stack: func()'s frame</text>`;
o+=`<rect class="nd ce b" x="70" y="80" width="170" height="40"/><text class="nl" x="155" y="105" text-anchor="middle">x = 0x2000</text>`;
o+=`<text class="el m" x="155" y="150" text-anchor="middle">gone when func returns</text>`;
o+=`<rect class="grp" x="400" y="20" width="250" height="150" rx="12"/><text class="gl" x="416" y="44">heap</text>`;
o+=`<rect class="nd ce h" x="460" y="80" width="130" height="40"/><text class="nl" x="525" y="105" text-anchor="middle">4-byte int</text><text class="ix" x="525" y="138" text-anchor="middle">address 0x2000</text>`;
o+=`<text class="el m" x="525" y="160" text-anchor="middle">stays until free(x)</text>`;
o+=`<line class="e r" x1="242" y1="100" x2="456" y2="100" marker-end="url(#c14-sh-r)"/><text class="el r" x="340" y="90" text-anchor="middle">points to</text>`;
o+=`<text class="el" x="340" y="200" text-anchor="middle">int *x = malloc(sizeof(int));   // one stack slot, one heap block</text>`;
const sv=document.getElementById('c14-sh');sv.setAttribute('viewBox','0 0 680 214');sv.innerHTML=o;
}

/* Figure 2: sizeof */
{
let o=arrowDefs('c14-sizeof');
o+=`<text class="nl" x="20" y="24">int *x = malloc(10 * sizeof(int));</text>`;
o+=`<rect class="nd ce b" x="20" y="40" width="60" height="30"/><text class="cv" x="50" y="60" text-anchor="middle">x</text>`;
o+=`<line class="e" x1="82" y1="55" x2="118" y2="55" marker-end="url(#c14-sizeof-a)"/>`+cellRow(120,40,Array(10).fill('int'),{w:40,h:30,cls:()=>'g',idx:false});
o+=`<text class="el r" x="20" y="96">sizeof(x) = 8: the size of the pointer, not of the 40-byte block</text>`;
o+=`<text class="nl" x="20" y="136">int x[10];</text>`+cellRow(120,150,Array(10).fill('int'),{w:40,h:30,cls:()=>'h',idx:false});
o+=`<text class="el" x="20" y="206">sizeof(x) = 40: the compiler knows the array's full size</text>`;
const sv=document.getElementById('c14-sizeof');sv.setAttribute('viewBox','0 0 680 218');sv.innerHTML=o;
}

/* Figure 3: bug gallery */
{
const E=(n)=>Array(n).fill(['','']);
const put=(arr,i,vals,cls)=>{arr=arr.slice();vals.forEach((v,k)=>arr[i+k]=[v,cls]);return arr;};
const H=['h','e','l','l','o','\\0'];
const base=put(E(14),0,H,'b');
const BUGS=[
 [{c:base,p:[['src',0],['dst',null]],m:'<code>src</code> points at "hello"; <code>dst</code> was declared but never given memory, so it holds a garbage address.'},
  {c:base,p:[['src',0],['dst',null,1]],m:'<code>strcpy(dst, src)</code> writes to that garbage address: <b>segmentation fault</b>. Fix: <code>dst = malloc(strlen(src) + 1)</code>, or <code>strdup(src)</code>.'}],
 [{c:put(put(base,7,['','','','',''],'g'),12,['n=7'],'h'),p:[['src',0],['dst',7],['n',12]],m:'<code>dst = malloc(strlen(src))</code>: 5 bytes, one short, because the end-of-string byte was forgotten. Variable <code>n</code> happens to live right after it.'},
  {c:put(put(base,7,['h','e','l','l','o'],'b'),12,['\\0'],'r'),p:[['src',0],['dst',7],['n',12,1]],m:'<code>strcpy</code> writes six bytes: the last one lands on <code>n</code>. A <b>buffer overflow</b>. It may go unnoticed, corrupt data, crash, or be exploited.'}],
 [{c:put(E(14),0,['?','?','?','?'],'g'),p:[['p',0]],m:'<code>p = malloc(4 * sizeof(int))</code>. The block holds whatever bytes were there before.'},
  {c:put(E(14),0,['219','?','?','?'],'r'),p:[['p',0,1]],m:'Reading <code>p[0]</code> before writing it is an <b>uninitialized read</b>: here it returns 219. Use <code>calloc()</code> or initialize explicitly.'}],
 [{c:put(E(14),0,['A','A','A','A'],'b'),p:[['p',0]],m:'<code>p = malloc(...)</code> gets block A.'},
  {c:put(put(E(14),0,['A','A','A','A'],'r'),5,['B','B','B','B'],'b'),p:[['p',5]],m:'<code>p = malloc(...)</code> again, without freeing A. Nothing points at A any more: it is <b>leaked</b>.'},
  {c:put(put(put(E(14),0,['A','A','A','A'],'r'),5,['B','B','B','B'],'r'),10,['C','C','C','C'],'b'),p:[['p',10]],m:'Repeat in a long-running server and the leaks pile up until memory runs out. (A short program is rescued when the OS reclaims everything at exit.)'}],
 [{c:put(E(14),0,['42','42','42','42'],'b'),p:[['p',0]],m:'<code>p</code> points at a live block.'},
  {c:put(E(14),0,['','','',''],'g'),p:[['p',0]],m:'<code>free(p)</code>, but <code>p</code> still holds the address: a <b>dangling pointer</b>.'},
  {c:put(E(14),0,['q','q','q','q'],'b'),p:[['p',0],['q',0]],m:'<code>q = malloc(...)</code> recycles the same bytes for something else.'},
  {c:put(put(E(14),0,['q','q','q','q'],'b'),0,['0'],'r'),p:[['p',0,1],['q',0]],m:'<code>*p = 0</code> silently overwrites <code>q</code>\'s data. Crashes or corruption follow, far from the cause.'}],
 [{c:put(E(14),0,['42','42','42','42'],'b'),p:[['p',0]],m:'<code>p</code> points at a live block.'},
  {c:put(E(14),0,['','','',''],'g'),p:[['p',0]],m:'<code>free(p)</code> puts the block on the allocator\'s free list.'},
  {c:put(E(14),0,['!','!','!','!'],'r'),p:[['p',0,1]],m:'<code>free(p)</code> again: a <b>double free</b>. The free list now contains the block twice; behaviour is undefined, and crashes are common.'}],
 [{c:put(E(14),0,['42','42','42','42'],'b'),p:[['p',0],['q',2]],m:'<code>p</code> points at a block; <code>q = p + 2</code> points into its middle.'},
  {c:put(E(14),0,['42','42','!','!'],'r'),p:[['p',0],['q',2,1]],m:'<code>free(q)</code>: <code>q</code> was never returned by malloc. An <b>invalid free</b>; the allocator misreads its own bookkeeping.'}]];
let b=0,s=0;
const draw=()=>{const F=BUGS[b],f=F[s],x0=40,cw=42,y=110;let o=arrowDefs('c14-bug');
  o+=cellRow(x0,y,f.c.map(c=>c[0]),{w:cw,h:34,cls:(v,i)=>f.c[i][1],idx:false,mono:true});
  o+=`<text class="el m" x="${x0}" y="${y+56}">heap (one cell per byte)</text>`;
  f.p.forEach(([n,at,bad],k)=>{const px=at===null?x0+14*cw+30:x0+at*cw+cw/2,ly=26+k*0;const lx=at===null?px:px+(f.p.filter(q=>q[1]===at).indexOf(f.p[k]))*30;
    const tx=lx,ty=36;
    o+=`<rect class="nd ce ${bad?'h':'b'}" x="${tx-22}" y="${ty-18}" width="44" height="26" rx="5"/><text class="nl" x="${tx}" y="${ty}" text-anchor="middle">${n}</text>`;
    if(at===null){o+=`<line class="e${bad?' r':''}" x1="${tx}" y1="${ty+10}" x2="${tx}" y2="${y-4}" marker-end="url(#c14-bug-${bad?'r':'a'})"/><text class="cv${bad?' r':''}" x="${tx}" y="${y+22}" text-anchor="middle">?</text>`;}
    else o+=`<line class="e${bad?' r':''}" x1="${tx}" y1="${ty+10}" x2="${px}" y2="${y-4}" marker-end="url(#c14-bug-${bad?'r':'a'})"/>`;});
  const sv=document.getElementById('c14-bug');sv.setAttribute('viewBox','0 0 680 180');sv.innerHTML=o;
  document.getElementById('c14-log').innerHTML=`<b>Step ${s+1} of ${F.length}.</b> ${f.m}`;
  document.querySelectorAll('[data-c14b]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.c14b===b)));};
document.querySelectorAll('[data-c14b]').forEach(x=>x.addEventListener('click',()=>{b=+x.dataset.c14b;s=0;draw();}));
document.getElementById('c14-step').addEventListener('click',()=>{if(s<BUGS[b].length-1)s++;draw();});
document.getElementById('c14-back').addEventListener('click',()=>{if(s>0)s--;draw();});
draw();
}

/* Figure 4: two levels */
drawDiagram('c14-levels',{w:680,h:290,
 groups:[{x:20,y:14,w:420,h:180,label:'process address space'}],
 nodes:[{id:'prog',x:120,y:70,h:40,label:'your code'},{id:'lib',x:120,y:150,h:40,label:'malloc library',hl:1},
  {id:'heap',x:330,y:110,h:56,label:'heap\n(ends at the break)'},{id:'mm',x:330,y:168,h:30,label:'anonymous region',kind:'ext'},
  {id:'os',x:560,y:250,h:40,label:'OS kernel'}],
 edges:[{from:'prog',fs:'b',to:'lib',ts:'t',label:'malloc / free'},{from:'lib',fs:'r',fo:-10,to:'heap',ts:'l',tO:30,label:'carves up'},
  {from:'lib',fs:'b',to:'os',ts:'l',label:'brk / sbrk, mmap',r:1},{from:'os',fs:'t',to:'heap',ts:'r',label:'moves the break',ls:'r'}]});
