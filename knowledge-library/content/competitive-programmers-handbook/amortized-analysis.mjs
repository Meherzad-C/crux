import { cellRow } from '../figures.js';

const SUBA=[1,3,2,5,1,1,2,3],TWOA=[1,4,5,6,7,9,9,10];
const subStates=(a,x)=>{const st=[];let R=0,sum=0,rm=0;
  for(let L=0;L<a.length;L++){if(R<L){R=L;sum=0;}let mv=0;while(R<a.length&&sum+a[R]<=x){sum+=a[R];R++;rm++;mv++;}
    st.push({lo:L,hi:R-1,sum,rm,lm:L,mv,found:sum===x&&R>L});if(sum===x&&R>L)break;if(R>L)sum-=a[L];}
  return st;};
const twoStates=(a,x)=>{const st=[];let L=0,R=a.length-1,rm=0;
  while(L<R){let mv=0;while(R>L&&a[L]+a[R]>x){R--;rm++;mv++;}if(R<=L){st.push({lo:L,hi:R,sum:null,rm,lm:L,mv,found:false,end:true});break;}
    const s=a[L]+a[R];st.push({lo:L,hi:R,sum:s,rm,lm:L,mv,found:s===x});if(s===x)break;L++;}
  if(!st.length)st.push({lo:0,hi:0,sum:null,rm:0,lm:0,mv:0,end:true});
  return st;};

/* Figure 1: hero trace */
{
const st=subStates(SUBA,8),x0=170,w=50;let s='';
st.forEach((t,r)=>{const y=24+r*62;
  s+=`<text class="el" x="${x0-14}" y="${y+22}" text-anchor="end">turn ${r+1}: sum ${t.sum}</text>`;
  s+=cellRow(x0,y,SUBA,{w,h:34,idx:r===0,cls:(v,i)=>i>=t.lo&&i<=t.hi?(t.found?'h':'b'):i<t.lo?'g':''});
  s+=`<text class="el ${t.mv?'r':'m'}" x="${x0+8*w+16}" y="${y+22}">right end +${t.mv}</text>`;});
s+=`<text class="el m" x="${x0}" y="${24+st.length*62+6}">target x = 8 · total right-end moves: ${st[st.length-1].rm} (never more than n = 8)</text>`;
const sv=document.getElementById('c8-hero');sv.setAttribute('viewBox',`0 0 720 ${24+st.length*62+20}`);sv.innerHTML=s;
}

/* Figure 2: two pointers stepper */
{
let mode='sub',k=0,st=[];const xs=document.getElementById('c8-x'),xo=document.getElementById('c8-xv');
const rebuild=()=>{const x=+xs.value;xo.textContent=x;st=mode==='sub'?subStates(SUBA,x):twoStates(TWOA,x);k=0;draw();};
const draw=()=>{const a=mode==='sub'?SUBA:TWOA,t=st[k],x0=110,w=56,y=36;let s='';
  const cls=(v,i)=>mode==='sub'?(i>=t.lo&&i<=t.hi?(t.found?'h':'b'):i<t.lo?'g':''):((i===t.lo||i===t.hi)&&!t.end?(t.found?'h':'b'):(i<t.lo||i>t.hi)?'g':'');
  s+=cellRow(x0,y,a,{w,h:38,cls});
  const marks={};const mk=(i,l)=>{if(i>=0&&i<a.length)(marks[i]=marks[i]||[]).push(l);};
  if(!t.end){mk(t.lo,'L');mk(t.hi,'R');}
  Object.entries(marks).forEach(([i,l])=>s+=`<text class="nl" x="${x0+i*w+w/2}" y="${y+60}" text-anchor="middle" data-appearance="fill-red">${l.join(' = ')}</text>`);
  s+=`<text class="nl" x="${x0}" y="${y+100}">${t.sum===null?'pointers met':(mode==='sub'?'window sum = ':'pair sum = ')+t.sum}</text>`;
  s+=`<text class="el m" x="${x0+200}" y="${y+100}">left moves: ${t.lm}   ·   right moves: ${t.rm}   ·   n = ${a.length}</text>`;
  const sv=document.getElementById('c8-tp');sv.setAttribute('viewBox','0 0 680 150');sv.innerHTML=s;
  const x=+xs.value,last=k===st.length-1;let m;
  if(mode==='sub')m=`Turn ${k+1}: the right end moved ${t.mv} step${t.mv===1?'':'s'}; window ${t.lo}…${t.hi} sums to ${t.sum}. `+(t.found?`<b>Found a subarray with sum ${x}.</b>`:last?`<b>No subarray sums to ${x}.</b>`:`Not ${x}, so drop the leftmost element.`);
  else m=t.end?`The pointers met: <b>no two values sum to ${x}.</b>`:`Turn ${k+1}: the right pointer moved ${t.mv} step${t.mv===1?'':'s'} left; ${a[t.lo]} + ${a[t.hi]} = ${t.sum}. `+(t.found?`<b>Found the pair.</b>`:last?`<b>No pair found.</b>`:`Too small, so move the left pointer.`);
  document.getElementById('c8-tlog').innerHTML=m;document.getElementById('c8-step').disabled=last;};
document.getElementById('c8-step').addEventListener('click',()=>{if(k<st.length-1)k++;draw();});
document.getElementById('c8-reset').addEventListener('click',()=>{k=0;draw();});
xs.addEventListener('input',rebuild);
document.querySelectorAll('[data-c8p]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c8p;document.querySelectorAll('[data-c8p]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));xs.value=mode==='sub'?8:12;rebuild();}));
rebuild();
}

/* Figure 3: nearest smaller elements */
{
const A=[1,3,4,2,5,3,4,2],S=[];let stack=[],push=0,pop=0;const ans=[];
S.push({i:-1,stack:[],ans:[],push:0,pop:0,popped:[]});
A.forEach((v,i)=>{const popped=[];while(stack.length&&A[stack[stack.length-1]]>=v){popped.push(A[stack.pop()]);pop++;}
  ans.push(stack.length?A[stack[stack.length-1]]:'–');stack.push(i);push++;S.push({i,stack:stack.slice(),ans:ans.slice(),push,pop,popped});});
let k=0;
const draw=()=>{const t=S[k],x0=170,w=52;let s='';
  s+=`<text class="el" x="${x0-14}" y="${58}" text-anchor="end">array</text>`+cellRow(x0,36,A,{w,cls:(v,i)=>i===t.i?'h':i>t.i?'g':''});
  s+=`<text class="el" x="${x0-14}" y="${116}" text-anchor="end">nearest smaller</text>`+cellRow(x0,94,A.map((v,i)=>i<t.ans.length?t.ans[i]:''),{w,idx:false,cls:(v,i)=>i===t.i?'b':i>t.i?'g':''});
  s+=`<text class="el" x="${x0-14}" y="${174}" text-anchor="end">stack (top at right)</text>`;
  s+=t.stack.length?cellRow(x0,152,t.stack.map(i=>A[i]),{w,idx:false,cls:(v,j)=>j===t.stack.length-1?'h':''}):`<text class="el m" x="${x0}" y="174">(empty)</text>`;
  s+=`<text class="el m" x="${x0}" y="214">pushes: ${t.push}   ·   pops: ${t.pop}   ·   n = ${A.length}</text>`;
  const sv=document.getElementById('c8-nse');sv.setAttribute('viewBox','0 0 680 226');sv.innerHTML=s;
  const v=A[t.i];document.getElementById('c8-nlog').innerHTML=k===0?'The stack starts empty. Press "Next element".':
    (t.popped.length?`Element ${v}: pop ${t.popped.join(', ')} (not smaller than ${v}). `:`Element ${v}: the top is already smaller, nothing to pop. `)+(t.ans[t.i]==='–'?'The stack is empty, so <b>no smaller element</b> exists. ':`Top is <b>${t.ans[t.i]}</b>, the nearest smaller element. `)+`Push ${v}.`;
  document.getElementById('c8-nstep').disabled=k>=S.length-1;document.getElementById('c8-nback').disabled=k<=0;};
document.getElementById('c8-nstep').addEventListener('click',()=>{if(k<S.length-1)k++;draw();});
document.getElementById('c8-nback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c8-nreset').addEventListener('click',()=>{k=0;draw();});
draw();
}

/* Figure 4: sliding window minimum */
{
const A=[2,1,4,5,3,4,1,2],K=4,S=[];let q=[];const mins=[];
S.push({i:-1,q:[],mins:[],back:[],front:null});
A.forEach((v,i)=>{const back=[];while(q.length&&A[q[q.length-1]]>=v)back.push(A[q.pop()]);let front=null;if(q.length&&q[0]<=i-K)front=A[q.shift()];q.push(i);
  if(i>=K-1)mins.push(A[q[0]]);S.push({i,q:q.slice(),mins:mins.slice(),back,front});});
let k=0;
const draw=()=>{const t=S[k],x0=170,w=52;let s='';
  const lo=t.i-K+1;
  s+=`<text class="el" x="${x0-14}" y="${58}" text-anchor="end">array</text>`+cellRow(x0,36,A,{w,cls:(v,i)=>i===t.i?'h':(i>=lo&&i<=t.i)?'b':i>t.i?'g':''});
  if(t.i>=0)s+=`<rect x="${x0+Math.max(0,lo)*w-4}" y="32" width="${(t.i-Math.max(0,lo)+1)*w+8}" height="44" rx="6" fill="none" stroke="var(--blue)" stroke-width="2"/>`;
  s+=`<text class="el" x="${x0-14}" y="${116}" text-anchor="end">window minimum</text>`+cellRow(x0,94,A.map((v,i)=>i>=K-1&&i-K+1<t.mins.length?t.mins[i-K+1]:''),{w,idx:false,cls:(v,i)=>i===t.i&&i>=K-1?'h':v===''?'g':''});
  s+=`<text class="el" x="${x0-14}" y="${174}" text-anchor="end">queue (front at left)</text>`;
  s+=t.q.length?cellRow(x0,152,t.q.map(i=>A[i]),{w,idx:false,cls:(v,j)=>j===0?'h':''}):`<text class="el m" x="${x0}" y="174">(empty)</text>`;
  const sv=document.getElementById('c8-win');sv.setAttribute('viewBox','0 0 680 196');sv.innerHTML=s;
  let m;if(k===0)m='Window size 4. Elements enter from the right; press "Slide".';
  else{const v=A[t.i];m=`Element ${v} enters. `+(t.back.length?`Pop ${t.back.join(', ')} from the back (not smaller than ${v}). `:'')+(t.front!==null?`Pop ${t.front} from the front: it has left the window. `:'')+(t.i>=K-1?`Window minimum = <b>${t.mins[t.mins.length-1]}</b>.`:'The first window is not complete yet.');}
  document.getElementById('c8-wlog').innerHTML=m;
  document.getElementById('c8-wstep').disabled=k>=S.length-1;document.getElementById('c8-wback').disabled=k<=0;};
document.getElementById('c8-wstep').addEventListener('click',()=>{if(k<S.length-1)k++;draw();});
document.getElementById('c8-wback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c8-wreset').addEventListener('click',()=>{k=0;draw();});
draw();
}
