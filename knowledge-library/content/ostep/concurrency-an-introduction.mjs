import { esc, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: address spaces */
{
let o='';const Y=k=>30+k*15;
const col=(x,title,R)=>{o+=`<text class="nl" x="${x+90}" y="18" text-anchor="middle">${title}</text>`;R.forEach(([a,b,l,c])=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${Y(a)}" width="180" height="${Y(b)-Y(a)}"/>`;if(l)o+=`<text class="cv" x="${x+90}" y="${(Y(a)+Y(b))/2+5}" text-anchor="middle">${l}</text>`;});
 [0,16].forEach(k=>o+=`<text class="ix" x="${x-8}" y="${Y(k)+4}" text-anchor="end">${k} KB</text>`);};
col(90,'single-threaded',[[0,1.5,'program code','h'],[1.5,3,'heap ↓','b'],[3,14.5,'(free)',''],[14.5,16,'stack ↑','g']]);
col(420,'two threads',[[0,1.5,'program code','h'],[1.5,3,'heap ↓','b'],[3,7,'(free)',''],[7,8.5,'stack of thread 2','g'],[8.5,14.5,'(free)',''],[14.5,16,'stack of thread 1','g']]);
const sv=document.getElementById('c26-as');sv.setAttribute('viewBox','0 0 680 '+(Y(16)+12));sv.innerHTML=o;
}

/* Figure 2: orderings */
{
let o='';const O=[
 [['M','begin'],['M','create T1'],['M','create T2'],['M','join T1'],['1','print A'],['M','join T2'],['2','print B'],['M','end']],
 [['M','begin'],['M','create T1'],['1','print A'],['M','create T2'],['2','print B'],['M','join T1'],['M','join T2'],['M','end']],
 [['M','begin'],['M','create T1'],['M','create T2'],['2','print B'],['M','join T1'],['1','print A'],['M','join T2'],['M','end']]];
const rows={M:0,'1':1,'2':2},lab=['main','T1','T2'],cw=72,x0=70;
O.forEach((ev,k)=>{const y0=14+k*112;o+=`<text class="el m" x="${x0}" y="${y0+4}">ordering ${k+1}</text>`;
 lab.forEach((l,r)=>o+=`<text class="nl" x="${x0-8}" y="${y0+26+r*26}" text-anchor="end">${l}</text><line x1="${x0}" y1="${y0+21+r*26}" x2="${x0+8*cw}" y2="${y0+21+r*26}" stroke="var(--line)"/>`);
 ev.forEach(([t,s],i)=>{const r=rows[t],x=x0+i*cw,c=t==='M'?'g':t==='1'?'h':'b';o+=`<rect class="nd ce ${c}" x="${x+2}" y="${y0+10+r*26}" width="${cw-4}" height="22" rx="4"/><text class="el" x="${x+cw/2}" y="${y0+26+r*26}" text-anchor="middle">${s}</text>`;});});
o+=`<text class="el m" x="${x0}" y="${14+3*112-4}">time →</text>`;
const sv=document.getElementById('c26-orders');sv.setAttribute('viewBox','0 0 680 '+(14+3*112));sv.innerHTML=o;
}

/* Figure 3: you are the scheduler */
{
const I=[['100','mov [counter] → eax'],['105','add 1 → eax'],['108','mov eax → [counter]']];
let st;const reset=()=>{st={pc:[0,0],eax:[null,null],c:50,log:[]};};
const exec=t=>{const p=st.pc[t];if(p>=3)return;if(p===0)st.eax[t]=st.c;else if(p===1)st.eax[t]++;else st.c=st.eax[t];st.pc[t]++;st.log.push(`T${t+1}: ${I[p][1]}  (eax = ${st.eax[t]}, counter = ${st.c})`);};
const draw=()=>{let o=arrowDefs('c26-race');
  [0,1].forEach(t=>{const x=t?440:20;o+=`<text class="nl" x="${x+110}" y="18" text-anchor="middle">thread ${t+1}</text>`;
    I.forEach(([a,s],i)=>{const cur=st.pc[t]===i,done=st.pc[t]>i;o+=`<rect class="nd ce ${cur?'h':done?'g':''}" x="${x}" y="${28+i*30}" width="220" height="26"/><text class="ix" x="${x+8}" y="${45+i*30}">${a}</text><text class="el" x="${x+44}" y="${45+i*30}">${s}</text>`;});
    o+=`<text class="el" x="${x}" y="134">eax (private): </text><text class="nl" x="${x+96}" y="134">${st.eax[t]===null?'–':st.eax[t]}</text><text class="el m" x="${x+150}" y="134">${st.pc[t]>=3?'done':'PC '+I[st.pc[t]][0]}</text>`;});
  o+=`<rect class="nd ce b" x="270" y="52" width="140" height="50"/><text class="el m" x="340" y="70" text-anchor="middle">counter (shared)</text><text class="nl" x="340" y="92" text-anchor="middle">${st.c}</text>`;
  st.log.slice(-6).forEach((l,i)=>o+=`<text class="el mono" x="20" y="${164+i*18}">${st.log.length-Math.min(6,st.log.length)+i+1}. ${esc(l)}</text>`);
  const sv=document.getElementById('c26-race');sv.setAttribute('viewBox','0 0 680 274');sv.innerHTML=o;
  const done=st.pc[0]>=3&&st.pc[1]>=3;
  document.getElementById('c26-log').innerHTML=done?(st.c===52?'Both increments counted: <b>counter = 52</b>. This interleaving was safe.':`Both threads ran their three instructions, yet <b>counter = ${st.c}</b>: one update was lost because both loaded the same old value.`):`Counter is ${st.c}. Pick which thread runs next.`;
  document.getElementById('c26-t1').disabled=st.pc[0]>=3;document.getElementById('c26-t2').disabled=st.pc[1]>=3;};
document.getElementById('c26-t1').addEventListener('click',()=>{exec(0);draw();});
document.getElementById('c26-t2').addEventListener('click',()=>{exec(1);draw();});
document.getElementById('c26-bad').addEventListener('click',()=>{reset();[0,0,1,1,1,0].forEach(exec);draw();});
document.getElementById('c26-reset').addEventListener('click',()=>{reset();draw();});
reset();draw();
}

/* Figure 4: all interleavings */
{
const seqs=[];const gen=(s,a,b)=>{if(a===3&&b===3){seqs.push(s);return;}if(a<3)gen(s+'1',a+1,b);if(b<3)gen(s+'2',a,b+1);};gen('',0,0);
let o='';const cw=30,ch=20;let good=0;
seqs.forEach((s,k)=>{let c=50,e=[0,0],pc=[0,0];for(const t of s){const i=+t-1;if(pc[i]===0)e[i]=c;else if(pc[i]===1)e[i]++;else c=e[i];pc[i]++;}if(c===52)good++;
  const col=Math.floor(k/10),row=k%10,x=30+col*330,y=26+row*(ch+6);
  o+=cellRow(x,y,s.split('').map((t,j)=>{const n=s.slice(0,j+1).split('').filter(q=>q===t).length;return 'T'+t+['L','A','S'][n-1];}),{w:cw,h:ch,cls:v=>v[1]==='1'?'g':'',idx:false});
  o+=`<rect class="nd ce ${c===52?'b':'h'}" x="${x+6*cw+8}" y="${y}" width="54" height="${ch}"/><text class="el" x="${x+6*cw+35}" y="${y+14}" text-anchor="middle">${c}</text>`;});
o+=`<text class="el m" x="30" y="16">L = load, A = add, S = store; grey = thread 1</text><text class="nl r" x="360" y="16">${good} of ${seqs.length} orderings give 52</text>`;
const sv=document.getElementById('c26-all');sv.setAttribute('viewBox','0 0 680 '+(26+10*(ch+6)+4));sv.innerHTML=o;
}
