import { drawDiagram, svgTxt, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: choosing a container */
drawDiagram('c4-hero',{w:812,h:276,
 nodes:[{id:'q',x:400,y:36,h:40,label:'Which operations must be fast?',hl:1},
  {id:'p',x:98,y:124,h:48,label:'Access by\nposition'},{id:'v',x:351,y:124,h:48,label:'Lookup by\nvalue'},{id:'e',x:638,y:124,h:48,label:'Only an end,\nor the max'},
  {id:'vec',x:48,y:232,h:48,label:'vector'},{id:'deq',x:148,y:232,h:48,label:'deque\nboth ends'},
  {id:'set',x:277,y:232,h:48,label:'set, map\nsorted · log n'},{id:'un',x:425,y:232,h:60,label:'unordered_set,\nunordered_map\nO(1) average'},
  {id:'st',x:540,y:232,h:48,label:'stack\nLIFO'},{id:'qu',x:621,y:232,h:48,label:'queue\nFIFO'},{id:'pq',x:735,y:232,h:48,label:'priority_queue\nmax first'}],
 edges:[{from:'q',fs:'b',to:'p',ts:'t',mid:80},{from:'q',fs:'b',to:'v',ts:'t',mid:80},{from:'q',fs:'b',to:'e',ts:'t',mid:80},
  {from:'p',fs:'b',to:'vec',ts:'t',mid:180},{from:'p',fs:'b',to:'deq',ts:'t',mid:180},
  {from:'v',fs:'b',to:'set',ts:'t',mid:180},{from:'v',fs:'b',to:'un',ts:'t',mid:180},
  {from:'e',fs:'b',to:'st',ts:'t',mid:180},{from:'e',fs:'b',to:'qu',ts:'t',mid:180},{from:'e',fs:'b',to:'pq',ts:'t',mid:180}]});

/* Figure 2: vector growth */
{
const base=184,u=13,x0=56,st=38,bw=28;let s='',cap=0,size=0,copies=0;
for(let k=1;k<=16;k++){let c=0;if(size===cap){c=size;cap=Math.max(1,cap*2);}size++;copies+=c;
  const x=x0+(k-1)*st;
  s+=`<rect x="${x}" y="${base-u}" width="${bw}" height="${u}" fill="var(--blue)" opacity=".85"/>`;
  if(c){s+=`<rect x="${x}" y="${base-u-c*u}" width="${bw}" height="${c*u}" fill="var(--red)" opacity=".8"/><text class="el r" x="${x+bw/2}" y="${base-u-c*u-6}" text-anchor="middle">+${c}</text>`;}
  s+=`<text class="ix" x="${x+bw/2}" y="${base+16}" text-anchor="middle">${k}</text>`;}
s+=`<line class="ax" x1="${x0-8}" y1="${base}" x2="${x0+16*st}" y2="${base}"/>`;
s+=svgTxt(x0+8*st,base+36,'push number','el m');
s+=svgTxt(700,40,'16 writes + 15 copies = 31 steps','el r','end');
s+=svgTxt(700,58,'under 2 per push on average','el','end');
const sv=document.getElementById('c4-grow');sv.setAttribute('viewBox','0 0 720 232');sv.innerHTML=s;
}

/* Figure 3: nearest element with lower_bound */
{
const S=[3,4,6,8,12,13,14,17],xs=document.getElementById('c4-x'),xo=document.getElementById('c4-xv');
const draw=()=>{const x=+xs.value;xo.textContent=x;
  let k=S.findIndex(v=>v>=x);if(k<0)k=S.length;
  let near;if(k===0)near=0;else if(k===S.length)near=S.length-1;else near=(x-S[k-1]<S[k]-x)?k-1:k;
  const x0=90,w=56,y=56;let s=arrowDefs('c4-near');
  s+=cellRow(x0,y,S,{w,h:40,idx:false,cls:(v,i)=>i===near?'h':(i===k||i===k-1)?'b':''});
  s+=`<rect class="ex" x="${x0+8*w}" y="${y}" width="${w}" height="40"/>`;
  const ax=x0+k*w+w/2;
  s+=`<line class="e" data-appearance="blue-edge" x1="${ax}" y1="22" x2="${ax}" y2="${y-4}" marker-end="url(#c4-near-b)"/><text class="el b" x="${k>=6?ax-8:ax+8}" y="30" text-anchor="${k>=6?'end':'start'}">lower_bound(${x})${k===S.length?' = end()':''}</text>`;
  s+=`<text class="el m" x="${x0+w/2}" y="${y+58}" text-anchor="middle">begin()</text><text class="el m" x="${x0+8*w+w/2}" y="${y+58}" text-anchor="middle">end()</text>`;
  if(k>0)s+=`<text class="el b" x="${x0+(k-1)*w+w/2}" y="${y+78}" text-anchor="middle">one step back</text>`;
  s+=`<text class="nl" x="${x0}" y="${y+112}">nearest to ${x}: </text><text class="cv" x="${x0+104}" y="${y+112}" data-appearance="fill-red">${S[near]}</text>`;
  const sv=document.getElementById('c4-near');sv.setAttribute('viewBox','0 0 680 184');sv.innerHTML=s;
  let m;if(k===0)m=`<code>lower_bound(${x})</code> is <code>begin()</code>: nothing is smaller, so the first element, <b>${S[0]}</b>, is nearest.`;
  else if(k===S.length)m=`<code>lower_bound(${x})</code> is <code>end()</code>, which points at no element. Step back once to the largest element, <b>${S[S.length-1]}</b>.`;
  else m=`<code>lower_bound(${x})</code> points at ${S[k]}; one step back is ${S[k-1]}. Distances: ${x-S[k-1]} and ${S[k]-x}, so the nearest is <b>${S[near]}</b>${x-S[k-1]===S[k]-x?' (a tie; this code keeps the larger)':''}.`;
  document.getElementById('c4-nlog').innerHTML=m;};
xs.addEventListener('input',draw);draw();
}

/* Figure 4: container playground */
{
const IN=[3,5,7,2,6,8,1,4];let kind='stack',c=[],nx=0,out=[];
const pf=document.getElementById('c4-pushf'),pb=document.getElementById('c4-popf');
const view=()=>kind==='pq'?c.slice().sort((a,b)=>b-a):c;
const draw=msg=>{const x0=170,w=46;let s='';
  s+=`<text class="el" x="${x0-14}" y="${46}" text-anchor="end">still to push</text>`;
  s+=nx<IN.length?cellRow(x0,26,IN.slice(nx),{w,h:32,idx:false,cls:(v,i)=>i===0?'b':'g'}):`<text class="el m" x="${x0}" y="${46}">(input used up)</text>`;
  const V=view();
  s+=`<text class="el" x="${x0-14}" y="${118}" text-anchor="end">${kind==='pq'?'priority_queue':kind}</text>`;
  s+=V.length?cellRow(x0,96,V,{w,h:36,idx:false,cls:(v,i)=>(kind==='stack'&&i===V.length-1)||(kind!=='stack'&&i===0)?'h':''}):`<text class="el m" x="${x0}" y="${118}">(empty)</text>`;
  if(V.length){const L=x0+w/2,R=x0+(V.length-1)*w+w/2;
    if(kind==='stack')s+=`<text class="el r" x="${R}" y="152" text-anchor="middle">top</text>`;
    else if(kind==='pq')s+=`<text class="el r" x="${L}" y="152" text-anchor="middle">top (max)</text>`;
    else{s+=`<text class="el r" x="${L}" y="152" text-anchor="middle">front</text>`;if(V.length>1)s+=`<text class="el" x="${R}" y="152" text-anchor="middle">back</text>`;}}
  s+=`<text class="el" x="${x0-14}" y="${194}" text-anchor="end">popped, in order</text>`;
  s+=out.length?cellRow(x0,172,out,{w,h:32,idx:false,cls:(v,i)=>i===out.length-1?'h':''}):`<text class="el m" x="${x0}" y="${194}">(nothing yet)</text>`;
  const sv=document.getElementById('c4-cont');sv.setAttribute('viewBox','0 0 720 216');sv.innerHTML=s;
  document.getElementById('c4-clog').innerHTML=msg||({stack:'A stack: push adds on top, pop removes the newest element (last in, first out).',queue:'A queue: push joins the back, pop serves the front (first in, first out).',pq:'A priority queue: whatever order you push, pop always removes the largest. Elements are drawn sorted here; inside it is a heap.',deque:'A deque: push and pop at either end in O(1).'})[kind];
  document.getElementById('c4-push').disabled=nx>=IN.length;pf.disabled=nx>=IN.length;
  document.getElementById('c4-pop').disabled=!c.length;pb.disabled=!c.length;};
const reset=()=>{c=[];nx=0;out=[];draw();};
document.getElementById('c4-push').addEventListener('click',()=>{if(nx>=IN.length)return;const v=IN[nx++];c.push(v);draw(`${kind==='deque'?'push_back':'push'}(${v}).`);});
pf.addEventListener('click',()=>{if(nx>=IN.length)return;const v=IN[nx++];c.unshift(v);draw(`push_front(${v}).`);});
document.getElementById('c4-pop').addEventListener('click',()=>{if(!c.length)return;let v;
  if(kind==='stack'||kind==='deque')v=c.pop();else if(kind==='queue')v=c.shift();else{const m=Math.max(...c);c.splice(c.indexOf(m),1);v=m;}
  out.push(v);draw(`${kind==='deque'?'pop_back':'pop'}() removed <b>${v}</b>`+(kind==='stack'?', the most recent push.':kind==='queue'?', the oldest element.':kind==='pq'?', the largest element present.':' from the back.'));});
pb.addEventListener('click',()=>{if(!c.length)return;const v=c.shift();out.push(v);draw(`pop_front() removed <b>${v}</b> from the front.`);});
document.getElementById('c4-clear').addEventListener('click',reset);
document.querySelectorAll('[data-c4k]').forEach(b=>b.addEventListener('click',()=>{kind=b.dataset.c4k;
  document.querySelectorAll('[data-c4k]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
  pf.hidden=pb.hidden=kind!=='deque';reset();}));
reset();
}

/* Figure 5: benchmark */
{
const D=[[1.5,3.7,5.7,7.7,10.0],[0.3,0.8,1.3,1.7,2.3],[0.2,0.3,0.5,0.7,0.9]],C=['--muted','--blue','--red'],L=['set','unordered_set','sort + scan'];
const base=244,top=54,sc=v=>base-(base-top)*v/10;let s='';
[0,2,4,6,8,10].forEach(v=>{s+=`<line class="gr" x1="70" y1="${sc(v)}" x2="660" y2="${sc(v)}"/><text class="ix" x="62" y="${sc(v)+4}" text-anchor="end">${v} s</text>`;});
for(let g=0;g<5;g++){const cx=125+g*118;
  D.forEach((d,a)=>{const x=cx-40+a*27;s+=`<rect x="${x}" y="${sc(d[g])}" width="24" height="${base-sc(d[g])}" fill="var(${C[a]})" opacity=".85"/>`;});
  s+=`<text class="ix" x="${cx}" y="${base+18}" text-anchor="middle">n = ${g+1}·10⁶</text>`;}
L.forEach((l,a)=>{const x=290+a*130;s+=`<rect x="${x}" y="14" width="14" height="14" fill="var(${C[a]})"/><text class="el" x="${x+20}" y="26">${l}</text>`;});
s+=`<text class="el r" x="${125+4*118+8}" y="${sc(0.9)-8}" text-anchor="middle">0.9 s</text><text class="el m" x="${125+4*118-32}" y="${sc(10)-8}" text-anchor="middle">10 s</text>`;
const sv=document.getElementById('c4-bench');sv.setAttribute('viewBox','0 0 680 274');sv.innerHTML=s;
}
