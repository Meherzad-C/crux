import { svgTxt, arrowDefs, cellRow, drawGraph } from '../figures.js';

/* Figure 1: merge sort diamond */
{
const rows=[[[1,3,6,2,8,2,5,9]],[[1,3,6,2],[8,2,5,9]],[[1,3],[6,2],[8,2],[5,9]],[[1],[3],[6],[2],[8],[2],[5],[9]],
 [[1,3],[2,6],[2,8],[5,9]],[[1,2,3,6],[2,5,8,9]],[[1,2,2,3,5,6,8,9]]];
const W=30,H=28,cx=390,gapFor={8:0,4:64,2:38,1:24};let s='',boxes=[];
rows.forEach((gs,r)=>{const g=gs[0].length,gap=gapFor[g],tot=gs.length*g*W+(gs.length-1)*gap;let x=cx-tot/2;const y=26+r*54;boxes[r]=[];
  gs.forEach(grp=>{s+=cellRow(x,y,grp,{w:W,h:H,idx:false,cls:()=>r===3?'b':r===6?'h':r>3?'':''});boxes[r].push([x+grp.length*W/2,y]);x+=grp.length*W+gap;});});
let ln='';
for(let r=0;r<6;r++){boxes[r+1].forEach((c,i)=>{const p=r<3?boxes[r][Math.floor(i/2)]:null;
  if(r<3)ln+=`<line class="ge" data-appearance="thin muted-edge" x1="${p[0]}" y1="${p[1]+H}" x2="${c[0]}" y2="${c[1]}"/>`;});
  if(r>=3)boxes[r].forEach((c,i)=>{const p=boxes[r+1][Math.floor(i/2)];ln+=`<line class="ge" data-appearance="thin muted-edge" x1="${c[0]}" y1="${c[1]+H}" x2="${p[0]}" y2="${p[1]}"/>`;});}
s=ln+s;
s+=svgTxt(20,26+1.5*54+18,'split\n(log n levels)','el m','start');
s+=svgTxt(20,26+4.5*54+18,'merge\n(n work per level)','el r','start');
const sv=document.getElementById('c3-hero');sv.setAttribute('viewBox','0 0 720 380');sv.innerHTML=s;
}

/* Figure 2: bubble sort and inversions */
{
const book=[1,3,8,2,9,2,5,6];let a,i,j,sw,cmp,last,start;
const inv=()=>{let c=0;for(let p=0;p<a.length;p++)for(let q=p+1;q<a.length;q++)if(a[p]>a[q])c++;return c;};
const reset=src=>{a=src.slice();i=0;j=0;sw=0;cmp=0;last=null;start=inv();draw();};
const done=()=>i>=a.length-1;
const step=()=>{if(done())return;const n=a.length;cmp++;
  if(a[j]>a[j+1]){[a[j],a[j+1]]=[a[j+1],a[j]];sw++;last={j,swap:true};}else last={j,swap:false};
  j++;if(j>=n-1-i){i++;j=0;last.round=true;}};
const draw=()=>{const n=a.length,x0=150,w=52;let s='';
  s+=cellRow(x0,40,a,{w,h:40,cls:(v,k)=>k>=n-i||done()?'g':(!done()&&(k===j||k===j+1))?'b':(last&&last.swap&&(k===last.j||k===last.j+1)&&!last.round)?'h':''});
  if(!done())s+=`<path d="M${x0+j*w+w/2},92 v8 H${x0+(j+1)*w+w/2} v-8" fill="none" stroke="var(--blue)" stroke-width="1.6"/><text class="el b" x="${x0+(j+1)*w}" y="118" text-anchor="middle">next comparison</text>`;
  const I=inv();
  s+=`<text class="nl" x="${x0}" y="152">inversions left</text><text class="cv" x="${x0+120}" y="152" data-appearance="fill-red">${I}</text>`;
  s+=`<text class="nl" x="${x0+170}" y="152">swaps made</text><text class="cv" x="${x0+262}" y="152">${sw}</text>`;
  s+=`<text class="nl" x="${x0+300}" y="152">comparisons</text><text class="cv" x="${x0+398}" y="152">${cmp}</text>`;
  s+=`<text class="el m" x="${x0}" y="178">round ${Math.min(i+1,n-1)} of ${n-1}  ·  start: ${start} inversions = ${sw} swaps + ${I} left</text>`;
  const sv=document.getElementById('c3-bub');sv.setAttribute('viewBox','0 0 720 192');sv.innerHTML=s;
  let m;
  if(done())m=`Sorted after ${cmp} comparisons and <b>${sw} swaps</b>, exactly the ${start} inversions the array started with.`;
  else if(!last)m=`The array starts with <b>${start} inversions</b>. Bubble sort compares neighbours and swaps them if they're out of order.`;
  else m=last.swap?`Swapped positions ${last.j} and ${last.j+1}: that pair was inverted, and fixing it removed <b>exactly one</b> inversion.`:`Positions ${last.j} and ${last.j+1} were already in order: no swap.`;
  if(last&&last.round&&!done())m+=` Round finished: the largest remaining value is now in place (grey).`;
  document.getElementById('c3-blog').innerHTML=m;
  document.getElementById('c3-bstep').disabled=done();document.getElementById('c3-bround').disabled=done();};
document.getElementById('c3-bstep').addEventListener('click',()=>{step();draw();});
document.getElementById('c3-bround').addEventListener('click',()=>{const r=i;while(!done()&&i===r)step();draw();});
document.getElementById('c3-breset').addEventListener('click',()=>reset(book));
document.getElementById('c3-brand').addEventListener('click',()=>{const b=book.slice();for(let k=b.length-1;k>0;k--){const r=Math.floor(Math.random()*(k+1));[b[k],b[r]]=[b[r],b[k]];}reset(b);});
reset(book);
}

/* Figure 3: decision tree for 3 elements */
{
const N=(id,x,y,label,leaf)=>({id,x,y,label,r:leaf?20:24,cls:leaf?'b':''});
const nodes=[N('r',360,40,'a<b?'),N('l',190,112,'b<c?'),N('rr',530,112,'a<c?'),
 N('abc',100,186,'abc',1),N('l2',280,186,'a<c?'),N('bac',440,186,'bac',1),N('r2',620,186,'b<c?'),
 N('acb',220,262,'acb',1),N('cab',340,262,'cab',1),N('bca',560,262,'bca',1),N('cba',680,262,'cba',1)];
const Y=(a,b)=>({a,b,label:'yes'}),No=(a,b)=>({a,b,label:'no',lo:-13});
drawGraph('c3-dtree',{w:740,h:318,nodes,edges:[Y('r','l'),No('r','rr'),Y('l','abc'),No('l','l2'),Y('rr','bac'),No('rr','r2'),Y('l2','acb'),No('l2','cab'),Y('r2','bca'),No('r2','cba')],
 notes:[{x:370,y:306,text:'6 leaves = 3! possible orders  ·  height 3 ≥ log₂ 6 ≈ 2.58',r:1}]});
}

/* Figure 4: counting sort */
{
const inp=[1,3,6,9,9,3,5,9],cnt=Array(9).fill(0);inp.forEach(v=>cnt[v-1]++);const out=inp.slice().sort((p,q)=>p-q);
const x0=230,w=40;let s='';
s+=`<text class="el" x="${x0-14}" y="${52}" text-anchor="end">input</text>`+cellRow(x0,30,inp,{w,idx:false,cls:v=>v===3||v===9?'b':''});
s+=`<text class="el" x="${x0-14}" y="${132}" text-anchor="end">count (index = value)</text>`+cellRow(x0,110,cnt,{w,i0:1,cls:v=>v?'h':'g'});
s+=`<text class="el" x="${x0-14}" y="${212}" text-anchor="end">sorted output</text>`+cellRow(x0,190,out,{w,idx:false});
s+=svgTxt(x0+9*w+24,82,'pass 1: count each value','el','start');
s+=svgTxt(x0+9*w+24,168,'pass 2: write value v\ncount[v] times','el','start');
const sv=document.getElementById('c3-cnt');sv.setAttribute('viewBox','0 0 780 236');sv.innerHTML=s;
}

/* Figure 5: binary search, two methods */
{
const A=[3,8,12,15,21,24,30,37,41,46,52,58,63,70,77,85],n=A.length;let meth=1,st,x;
const xi=document.getElementById('c3-x');
const reset=()=>{x=Math.trunc(+xi.value||0);st=meth===1?{a:0,b:n-1,k:null,probes:0,done:false,found:null}:{k:0,b:n/2,probes:0,done:false,found:null,last:null};draw();};
const step=()=>{if(st.done)return;
  if(meth===1){if(st.a>st.b){st.done=true;return;}st.k=(st.a+st.b)>>1;st.probes++;const v=A[st.k];
    if(v===x){st.done=true;st.found=st.k;st.msg=`Middle element A[${st.k}] = ${v} is the target. Found.`;}
    else if(v>x){st.msg=`A[${st.k}] = ${v} is bigger than ${x}, so the target can only be left of it: region becomes ${st.a}…${st.k-1}.`;st.b=st.k-1;}
    else{st.msg=`A[${st.k}] = ${v} is smaller than ${x}, so the target can only be right of it: region becomes ${st.k+1}…${st.b}.`;st.a=st.k+1;}
    if(!st.done&&st.a>st.b){st.done=true;st.msg+=' The region is empty: '+x+' is not in the array.';}}
  else{if(st.b<1){st.done=true;return;}const t=st.k+st.b;st.probes++;
    if(t<n&&A[t]<=x){st.msg=`A[${t}] = ${A[t]} ≤ ${x}: jump ${st.b} to position ${t}.`;st.last=[st.k,t];st.k=t;}
    else{st.msg=t<n?`A[${t}] = ${A[t]} > ${x}: a jump of ${st.b} would overshoot, so halve the jump length to ${st.b/2>=1?st.b/2:'0 (stop)'}.`:`Position ${t} is past the end; halve the jump length.`;st.last=null;st.b=st.b/2;}
    if(st.b<1){st.done=true;st.found=A[st.k]===x?st.k:null;st.msg+=st.found!==null?` No jumps left. A[${st.k}] = ${x}: found.`:` No jumps left. A[${st.k}] = ${A[st.k]} ≠ ${x}, so ${x} is not in the array.`;}}
  draw();};
const draw=()=>{const x0=40,w=40,y=62;let s=arrowDefs('c3-bs');
  const marks={};const mk=(i,l)=>{if(i>=0&&i<n)(marks[i]=marks[i]||[]).push(l);};
  let cls;
  if(meth===1){cls=(v,i)=>st.found===i?'h':i===st.k&&!st.done?'h':(i>=st.a&&i<=st.b)?'b':'g';
    if(st.a<=st.b){mk(st.a,'a');mk(st.b,'b');}if(st.k!==null&&!(st.done&&st.found===null))mk(st.k,'mid');}
  else{cls=(v,i)=>i===st.k?'h':(!st.done&&i===st.k+st.b)?'b':i<st.k?'g':'';mk(st.k,'k');
    if(!st.done&&st.k+st.b<n)mk(st.k+st.b,'k+'+st.b);
    if(st.last){const [p,q]=st.last,px=x0+p*w+w/2,qx=x0+q*w+w/2;s+=`<path d="M${px},${y-20}Q${(px+qx)/2},${y-52} ${qx-2},${y-21}" fill="none" stroke="var(--red)" stroke-width="1.8" marker-end="url(#c3-bs-r)"/>`;}}
  s+=cellRow(x0,y,A,{w,cls});
  Object.entries(marks).forEach(([i,l])=>s+=`<text class="el ${meth===1&&l.includes('mid')||meth===2&&l.includes('k')?'r':'b'}" x="${x0+i*w+w/2}" y="${y+56}" text-anchor="middle">${l.join(' = ')}</text>`);
  s+=`<text class="nl" x="${x0}" y="${y+92}">probes: ${st.probes}</text><text class="el m" x="${x0+110}" y="${y+92}">${meth===1?'region a…b shown in blue':'jump length now '+(st.b>=1?st.b:'—')}</text>`;
  const sv=document.getElementById('c3-bs');sv.setAttribute('viewBox','0 0 720 168');sv.innerHTML=s;
  document.getElementById('c3-slog').innerHTML=st.msg?st.msg.replace(/(Found\.|found\.|not in the array\.)/,'<b>$1</b>'):(meth===1?`Searching for ${x}. The active region is the whole array, 0…15.`:`Searching for ${x}. Start at position 0 with jump length 8.`);
  document.getElementById('c3-sstep').disabled=st.done;};
document.getElementById('c3-sstep').addEventListener('click',step);
document.getElementById('c3-sreset').addEventListener('click',()=>{st.msg='';reset();});
xi.addEventListener('change',reset);
const m1=document.getElementById('c3-m1'),m2=document.getElementById('c3-m2');
m1.addEventListener('click',()=>{meth=1;m1.setAttribute('aria-pressed','true');m2.setAttribute('aria-pressed','false');reset();});
m2.addEventListener('click',()=>{meth=2;m2.setAttribute('aria-pressed','true');m1.setAttribute('aria-pressed','false');reset();});
reset();
}
