import { arrowDefs, cellRow, drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 3 figures */
{
/* Figure 1: demultiplexing by four-tuple */
drawDiagram('c3-mux',{w:680,h:300,
 groups:[{x:376,y:16,w:296,h:270,label:'server B (IP address B), port 80'}],
 nodes:[{id:'c',x:100,y:80,h:60,w:90,label:'host C\nIP: C'},{id:'a',x:100,y:230,h:44,w:90,label:'host A\nIP: A'},
  {id:'s1',x:524,y:70,h:34,label:'socket (C, 26145, B, 80)'},{id:'s2',x:524,y:150,h:34,label:'socket (C, 7532, B, 80)'},{id:'s3',x:524,y:230,h:34,label:'socket (A, 26145, B, 80)'}],
 edges:[{from:'c',fs:'r',to:'s1',ts:'l',fo:-10,label:'source port 26145'},{from:'c',fs:'r',to:'s2',ts:'l',fo:10,mid:290,seg:2,label:'source port 7532'},
  {from:'a',fs:'r',to:'s3',ts:'l',r:1,label:'source port 26145 (same!)'}],
 notes:[{x:100,y:150,text:'two connections'},{x:100,y:280,text:'one connection'}]});

/* Figure 2: Internet checksum */
{
const ids=['c3-w1','c3-w2','c3-w3'],fl=document.getElementById('c3-flip');let flip=false,last=['0110011001100000','0101010101010101','1000111100001100'];
const add=(a,b)=>{let s=a+b;if(s>0xffff)s=(s&0xffff)+1;return s;};
const bits=v=>v.toString(2).padStart(16,'0');
const draw=()=>{
  const raw=ids.map(i=>document.getElementById(i).value.trim());
  const ok=raw.every(w=>/^[01]{16}$/.test(w));if(ok)last=raw;
  const W=last.map(w=>parseInt(w,2));
  const s12=add(W[0],W[1]),sum=add(s12,W[2]),cs=(~sum)&0xffff;
  const R=W.slice();if(flip)R[1]^=1<<5;
  const rs=add(add(add(R[0],R[1]),R[2]),cs),good=rs===0xffff;
  fl.setAttribute('aria-pressed',flip?'true':'false');
  const x0=228,cw=26;let o='';
  const row=(y,lab,v,cls,first,lc)=>{o+=svgTxt(14,y+18,lab,lc||'el','start');o+=cellRow(x0,y,bits(v).split(''),{w:cw,h:26,idx:first?[...Array(16)].map((_,i)=>15-i):false,cls:typeof cls==='function'?cls:()=>cls});};
  const one=b=>b==='1'?'b':'';
  row(30,'word 1',W[0],one,true);row(62,flip?'word 2 (bit 5 flipped)':'word 2',flip?R[1]:W[1],(b,i)=>flip&&i===10?'h':one(b));row(94,'word 3',W[2],one);
  o+=`<line class="e" x1="${x0}" y1="${128}" x2="${x0+16*cw}" y2="${128}"/>`;
  row(136,'sum, carry wrapped',sum,one);
  row(176,'checksum = complement',cs,'h',false,'el r');
  row(222,'receiver: sum of all four',rs,good?()=> 'g':(b=>b==='0'?'h':'g'),false,good?'el':'el r');
  const sv=document.getElementById('c3-csum');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
  const book=last.join()===['0110011001100000','0101010101010101','1000111100001100'].join();
  document.getElementById('c3-clog').textContent=(ok?'':'Each word must be exactly 16 zeros and ones; showing the last valid words. ')+`Checksum ${bits(cs)}. Receiver's sum ${bits(rs)}: `+(good?'all 1s, no error detected.':'not all 1s, so the receiver knows the segment was corrupted.')+(book&&!flip?' These are the book’s words.':'');
};
ids.forEach(i=>document.getElementById(i).oninput=draw);
fl.onclick=()=>{flip=!flip;draw();};
document.getElementById('c3-book').onclick=()=>{['0110011001100000','0101010101010101','1000111100001100'].forEach((w,i)=>document.getElementById(ids[i]).value=w);flip=false;draw();};
draw();
}

/* Figure 3: stop-and-wait vs pipelining utilisation */
{
const NS=[1,2,3,5,10,20,50,100,200,500,1000,2000,3750,4000],sn=document.getElementById('c3-un'),sr=document.getElementById('c3-ur'),bk=document.getElementById('c3-ubook');
const draw=()=>{
  const N=NS[+sn.value],rtt=+sr.value/1000,tx=8000/1e9,cyc=rtt+tx,busy=N*tx,U=Math.min(1,busy/cyc);
  document.getElementById('c3-unv').textContent=N;document.getElementById('c3-urv').textContent=sr.value+' ms';
  bk.setAttribute('aria-pressed',N===1&&+sr.value===30?'true':'false');
  const X0=100,W=540;let o='';
  o+=svgTxt(14,52,'one cycle','el','start');
  o+=`<rect class="fm" x="${X0}" y="36" width="${W}" height="26" rx="3"/><rect class="fr" x="${X0}" y="36" width="${Math.max(2,U*W).toFixed(1)}" height="26" rx="3"/>`;
  o+=svgTxt(X0,82,'first bit sent','ix','start')+svgTxt(X0+W,82,`first ACK back: RTT + L/R = ${(cyc*1000).toFixed(3)} ms`,'ix','end');
  o+=svgTxt(X0,112,`red: sender busy transmitting ${N} packet${N>1?'s':''} × 8 µs = ${(busy*1e6).toFixed(0)} µs`+(busy>cyc?' (more than the cycle: the pipe is full)':''),'el r','start');
  o+=svgTxt(14,158,'utilisation','el','start');
  o+=`<rect class="fm" x="${X0}" y="142" width="${W}" height="22" rx="3"/><rect class="fb" x="${X0}" y="142" width="${Math.max(2,U*W).toFixed(1)}" height="22" rx="3"/>`;
  const us=U>=0.01?(U*100).toFixed(1)+'%':(U*100).toPrecision(2)+'%';
  o+=svgTxt(X0,192,`U = ${N} × 0.008 ÷ ${(cyc*1000).toFixed(3)} = ${us}`,'nl','start');
  const thr=U*1e9,ts=thr>=1e9?'1 Gbps':thr>=1e6?(thr/1e6).toPrecision(3)+' Mbps':(thr/1e3).toPrecision(3)+' kbps';
  o+=svgTxt(X0+W,192,'throughput ≈ '+ts,'nl','end');
  const sv=document.getElementById('c3-util');sv.setAttribute('viewBox','0 0 680 206');sv.innerHTML=o;
  document.getElementById('c3-ulog').textContent=`${N} packet${N>1?'s':''} in flight, RTT ${sr.value} ms: utilisation ${us}, throughput about ${ts} on a 1 Gbps link.`+(N===1&&+sr.value===30?' This is the book’s stop-and-wait example: 0.00027 and 267 kbps.':'');
};
sn.oninput=draw;sr.oninput=draw;bk.onclick=()=>{sn.value=0;sr.value=30;draw();};draw();
}

/* Figure 4: Go-Back-N vs selective repeat simulator */
{
const N=4,TOT=10,D=2,TO=6;
const sim=(pr,lost)=>{
  let base=0,next=0,timer=null,tx=0,exp=0,rb=0;const acked=[],sentAt=[],tried=[],buf=new Set(),dl=new Set(),pk=[],ak=[],snaps=[],log=[];
  const send=(t,s,re)=>{tx++;const l=s===lost&&!tried[s];tried[s]=1;log.push(`t=${t} sender: ${re?'resend':'send'} pkt${s}`+(l?' (lost!)':''));if(!l)pk.push({s,at:t+D});if(pr==='sr')sentAt[s]=t;};
  for(let t=0;t<60;t++){
    pk.filter(p=>p.at===t).forEach(p=>{const s=p.s;
      if(pr==='gbn'){if(s===exp){exp++;log.push(`t=${t} receiver: pkt${s} in order, deliver, ACK${s}`);ak.push({n:s,at:t+D});}
        else{log.push(`t=${t} receiver: pkt${s} out of order, discard`+(exp>0?`, re-ACK${exp-1}`:''));if(exp>0)ak.push({n:exp-1,at:t+D});}}
      else{if(s>=rb&&s<rb+N){ak.push({n:s,at:t+D});if(!buf.has(s)&&!dl.has(s))buf.add(s);
          if(s===rb){const d=[];while(buf.has(rb)){buf.delete(rb);dl.add(rb);d.push(rb);rb++;}log.push(`t=${t} receiver: pkt${s}, deliver ${d.map(x=>'pkt'+x).join(' ')}, ACK${s}`);}
          else log.push(`t=${t} receiver: pkt${s} out of order, buffer, ACK${s}`);}
        else if(s<rb){ak.push({n:s,at:t+D});log.push(`t=${t} receiver: old pkt${s}, re-ACK${s}`);}}});
    ak.filter(a=>a.at===t).forEach(a=>{
      if(pr==='gbn'){if(a.n>=base){base=a.n+1;log.push(`t=${t} sender: ACK${a.n}, window base → ${base}`);timer=base===next?null:t;}else log.push(`t=${t} sender: duplicate ACK${a.n}, ignored`);}
      else{if(a.n>=base&&!acked[a.n]){acked[a.n]=1;while(acked[base])base++;log.push(`t=${t} sender: ACK${a.n}, base → ${base}`);}}});
    if(pr==='gbn'){if(timer!==null&&t-timer>=TO){log.push(`t=${t} sender: TIMEOUT, go back to pkt${base}`);timer=t;for(let s=base;s<next;s++)send(t,s,1);}}
    else for(let s=base;s<next;s++)if(!acked[s]&&t-sentAt[s]>=TO){log.push(`t=${t} sender: timer for pkt${s} expires`);send(t,s,1);}
    if(next<base+N&&next<TOT){if(pr==='gbn'&&base===next)timer=t;send(t,next,0);next++;}
    snaps.push({t,base,next,acked:acked.slice(),exp,rb,buf:new Set(buf),dl:new Set(dl),tx,n:log.length});
    if(base>=TOT&&!pk.some(p=>p.at>t)&&!ak.some(a=>a.at>t))break;
  }
  return {snaps,log};
};
let pr='gbn',R=null,k=0;const sel=document.getElementById('c3-gl');
const run=()=>{R=sim(pr,+sel.value);};
const draw=()=>{
  const S=R.snaps[k],x0=120,cw=50;let o='';
  o+=svgTxt(14,52,'sender','nl','start');o+=svgTxt(14,132,'receiver','nl','start');
  o+=cellRow(x0,30,[...Array(TOT)].map((_,i)=>i),{w:cw,h:34,idx:false,cls:(v,i)=>pr==='gbn'?(i<S.base?'k':i<S.next?'b':i<S.base+N?'':'x'):(S.acked[i]?'k':i<S.next?'b':i<S.base+N?'':'x')});
  o+=`<rect class="grp" x="${x0+S.base*cw-3}" y="24" width="${Math.min(N,TOT-S.base)*cw+6}" height="46" rx="6"/>`;
  o+=cellRow(x0,110,[...Array(TOT)].map((_,i)=>i),{w:cw,h:34,idx:false,cls:(v,i)=>pr==='gbn'?(i<S.exp?'k':i===S.exp?'h':''):(S.dl.has(i)?'k':S.buf.has(i)?'b':i===S.rb?'h':'')});
  if(pr==='sr')o+=`<rect class="grp" x="${x0+S.rb*cw-3}" y="104" width="${Math.max(0,Math.min(N,TOT-S.rb))*cw+6}" height="46" rx="6"/>`;
  o+=svgTxt(x0,92,'dark: ACKed · blue: in flight · white: may send · dashed: outside window','ix','start');
  o+=svgTxt(x0,172,pr==='gbn'?'dark: delivered · red: next expected (out-of-order packets are discarded)':'dark: delivered · blue: buffered · red: next expected','ix','start');
  const ev=R.log.slice(Math.max(0,S.n-5),S.n);ev.forEach((e,i)=>o+=svgTxt(14,200+i*18,e,i===ev.length-1?'el r':'el','start'));
  const sv=document.getElementById('c3-gbn');sv.setAttribute('viewBox','0 0 680 292');sv.innerHTML=o;
  const done=k===R.snaps.length-1;
  document.getElementById('c3-glog').textContent=`${pr==='gbn'?'Go-Back-N':'Selective repeat'}, tick ${S.t}: ${S.tx} transmissions so far.`+(done?` Finished: 10 packets took ${S.tx} transmissions (${S.tx-10} retransmission${S.tx-10===1?'':'s'}).`:'');
};
document.querySelectorAll('.chapter-text [data-pr]').forEach(b=>b.onclick=()=>{pr=b.dataset.pr;document.querySelectorAll('.chapter-text [data-pr]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));run();k=R.snaps.length-1;draw();});
sel.onchange=()=>{run();k=R.snaps.length-1;draw();};
document.getElementById('c3-gstep').onclick=()=>{k=k>=R.snaps.length-1?0:k+1;draw();};
document.getElementById('c3-gend').onclick=()=>{k=R.snaps.length-1;draw();};
document.getElementById('c3-greset').onclick=()=>{k=0;draw();};
run();k=R.snaps.length-1;draw();
}

/* Figure 5: connection life */
drawSeq('c3-hs',{w:680,h:428,
 lanes:[{id:'c',x:200,label:'client'},{id:'s',x:480,label:'server'}],
 msgs:[{f:'c',t:'s',y:72,label:'SYN, seq = client_isn'},{f:'s',t:'c',y:108,label:'SYNACK, seq = server_isn, ack = client_isn + 1'},{f:'c',t:'s',y:144,label:'ACK, ack = server_isn + 1'},
  {f:'c',t:'s',y:190,label:"Seq 42, ACK 79, data 'C'",r:1},{f:'s',t:'c',y:226,label:"Seq 79, ACK 43, data 'C' (echo)",r:1},{f:'c',t:'s',y:262,label:'Seq 43, ACK 80',r:1},
  {f:'c',t:'s',y:308,label:'FIN'},{f:'s',t:'c',y:340,label:'ACK'},{f:'s',t:'c',y:372,label:'FIN'},{f:'c',t:'s',y:404,label:'ACK'}],
 notes:[{x:186,y:76,text:'SYN_SENT',a:'end'},{x:186,y:148,text:'ESTABLISHED',a:'end'},{x:186,y:312,text:'FIN_WAIT_1',a:'end'},{x:186,y:344,text:'FIN_WAIT_2',a:'end'},{x:186,y:408,text:'TIME_WAIT',a:'end'},
  {x:494,y:60,text:'LISTEN',a:'start'},{x:494,y:112,text:'SYN_RCVD',a:'start'},{x:494,y:148,text:'ESTABLISHED',a:'start'},{x:494,y:344,text:'CLOSE_WAIT',a:'start'},{x:494,y:376,text:'LAST_ACK',a:'start'},{x:494,y:412,text:'CLOSED',a:'start'}]});

/* Figure 6: RTT estimation */
{
const sa=document.getElementById('c3-ra'),sb=document.getElementById('c3-rb'),sj=document.getElementById('c3-rjump');let spike=false;
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const base=[];for(let i=0;i<60;i++)base.push(280+40*Math.sin(i/7)+(rnd()-0.5)*120+(rnd()<0.08?90:0));
const draw=()=>{
  const a=+sa.value/100*1,b=+sb.value/100;const al=a,be=b;
  document.getElementById('c3-rav').textContent=al.toFixed(3);document.getElementById('c3-rbv').textContent=be.toFixed(2);
  sj.setAttribute('aria-pressed',spike?'true':'false');
  const S=base.map((v,i)=>v+(spike&&i>=30&&i<42?220:0));
  let E=S[0],Dv=S[0]/2;const Es=[],Ts=[];let miss=0;
  S.forEach((s,i)=>{if(i){Dv=(1-be)*Dv+be*Math.abs(s-E);E=(1-al)*E+al*s;}Es.push(E);Ts.push(E+4*Dv);if(i>5&&s>Ts[i-1])miss++;});
  const ym=Math.max(...S,...Ts.slice(3))*1.05,X0=60,W=590,Y0=250,H=210,X=i=>X0+i/59*W,Y=v=>Y0-Math.min(v,ym)/ym*H;
  let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  const step=ym>800?200:100;for(let v=step;v<ym;v+=step)o+=svgTxt(X0-6,Y(v)+4,v,'ix','end');
  S.forEach((s,i)=>o+=`<circle class="fb" cx="${X(i).toFixed(1)}" cy="${Y(s).toFixed(1)}" r="3"/>`);
  const pl=A=>A.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join('');
  o+=`<path class="e" d="${pl(Es)}" data-appearance="thick-series"/><path class="e r" d="${pl(Ts)}" stroke-dasharray="6 4"/>`;
  o+=svgTxt(X0+6,18,'● SampleRTT (ms)','el b','start')+svgTxt(X0+170,18,'— EstimatedRTT','el','start')+svgTxt(X0+320,18,'- - TimeoutInterval','el r','start');
  o+=svgTxt(X0+W,Y0+18,'segment number →','ix','end');
  const sv=document.getElementById('c3-rtt');sv.setAttribute('viewBox','0 0 680 274');sv.innerHTML=o;
  document.getElementById('c3-rlog').textContent=`α = ${al.toFixed(3)}, β = ${be.toFixed(2)}: final EstimatedRTT ${E.toFixed(0)} ms, DevRTT ${Dv.toFixed(0)} ms, TimeoutInterval ${(E+4*Dv).toFixed(0)} ms. ${miss} sample${miss===1?'':'s'} after the first few exceeded the timeout in force (each would cause a needless retransmission).`;
};
sa.oninput=draw;sb.oninput=draw;sj.onclick=()=>{spike=!spike;draw();};draw();
}

/* Figure 7: Tahoe vs Reno */
{
let lt='dup';const sl=document.getElementById('c3-cl'),bk=document.getElementById('c3-cbook');
const series=(reno)=>{const L=+sl.value,cw=[];let w=1,ss=8;
  for(let r=1;r<=16;r++){cw.push(w);
    if(r===L){ss=Math.max(2,Math.floor(w/2));w=(reno&&lt==='dup')?ss+3:1;continue;}
    w=w<ss?Math.min(2*w,ss):w+1;}
  return cw;};
const draw=()=>{
  const L=+sl.value;document.getElementById('c3-clv').textContent=L;
  document.querySelectorAll('.chapter-text [data-lt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.lt===lt?'true':'false'));
  bk.setAttribute('aria-pressed',L===8&&lt==='dup'?'true':'false');
  const T=series(false),Rn=series(true),ym=Math.max(16,...T,...Rn)+1,X0=60,W=590,Y0=240,H=200,X=r=>X0+(r-1)/15*W,Y=v=>Y0-v/ym*H;
  let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  for(let v=2;v<ym;v+=2)o+=svgTxt(X0-6,Y(v)+4,v,'ix','end');
  for(let r=1;r<=16;r++)o+=svgTxt(X(r),Y0+16,r,'ix');
  const ss1=8,ss2=Math.max(2,Math.floor(T[L-1]/2));
  o+=`<line class="e" x1="${X(1)}" y1="${Y(ss1)}" x2="${X(L)}" y2="${Y(ss1)}" stroke-dasharray="3 4" opacity=".6"/><line class="e" x1="${X(L)}" y1="${Y(ss2)}" x2="${X(16)}" y2="${Y(ss2)}" stroke-dasharray="3 4" opacity=".6"/>`;
  o+=svgTxt(X(1)+4,Y(ss1)-6,'ssthresh 8','ix','start')+svgTxt(X(16),Y(ss2)-6,'ssthresh '+ss2,'ix','end');
  const pl=A=>A.map((v,i)=>(i?'L':'M')+X(i+1).toFixed(1)+','+Y(v).toFixed(1)).join('');
  o+=`<path class="e" data-appearance="blue-series" stroke-dasharray="6 4" d="${pl(T)}"/><path class="e r" d="${pl(Rn)}"/>`;
  T.forEach((v,i)=>o+=`<circle class="fb" cx="${X(i+1)}" cy="${Y(v)}" r="3.5"/>`);Rn.forEach((v,i)=>o+=`<circle class="fr" cx="${X(i+1)}" cy="${Y(v)}" r="3.5"/>`);
  o+=svgTxt(X0+6,16,'— TCP Reno','el r','start')+svgTxt(X0+120,16,'- - TCP Tahoe','el b','start')+svgTxt(X0+W,16,'cwnd in segments, per round','ix','end');
  const sv=document.getElementById('c3-cwnd');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
  document.getElementById('c3-cwlog').textContent=`Loss in round ${L} at cwnd = ${T[L-1]} (${lt==='dup'?'three duplicate ACKs':'timeout'}): ssthresh becomes ${ss2}. Next round, Reno ${Rn[L]} and Tahoe ${T[L]}.`+(L===8&&lt==='dup'?' This is the book’s example: Reno 9, Tahoe 1.':'');
};
document.querySelectorAll('.chapter-text [data-lt]').forEach(b=>b.onclick=()=>{lt=b.dataset.lt;draw();});
sl.oninput=draw;bk.onclick=()=>{lt='dup';sl.value=8;draw();};draw();
}

/* Figure 8: AIMD fairness */
{
const s1=document.getElementById('c3-f1'),s2=document.getElementById('c3-f2');
const draw=()=>{
  let x=+s1.value/100,y=+s2.value/100;document.getElementById('c3-f1v').textContent=s1.value+'% of R';document.getElementById('c3-f2v').textContent=s2.value+'% of R';
  const X0=60,Y0=262,S=240,P=(a,b)=>`${(X0+a*S).toFixed(1)},${(Y0-b*S).toFixed(1)}`;
  const pts=[P(x,y)],gaps=[Math.abs(x-y)];
  for(let i=0;i<8;i++){const d=Math.max(0,1-x-y);x+=d/2;y+=d/2;pts.push(P(x,y));x/=2;y/=2;pts.push(P(x,y));gaps.push(Math.abs(x-y));}
  let o=arrowDefs('c3-fair');
  o+=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+S}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-S}"/>`;
  o+=`<line class="e" x1="${X0+S}" y1="${Y0}" x2="${X0}" y2="${Y0-S}" opacity=".7"/><line class="e" data-appearance="blue-series" stroke-dasharray="5 4" x1="${X0}" y1="${Y0}" x2="${X0+S}" y2="${Y0-S}"/>`;
  o+=`<polyline class="e r" fill="none" points="${pts.join(' ')}"/>`;
  o+=`<circle class="fk" cx="${pts[0].split(',')[0]}" cy="${pts[0].split(',')[1]}" r="5"/><circle class="fr" cx="${pts[pts.length-2].split(',')[0]}" cy="${pts[pts.length-2].split(',')[1]}" r="5"/>`;
  o+=svgTxt(X0+S,Y0+18,'connection 1 → R','ix','end')+svgTxt(X0+4,Y0-S-6,'connection 2','ix','start')+svgTxt(X0+S/2+40,Y0-S/2-24,'full use: sum = R','ix','start');
  o+=svgTxt(X0+S-10,Y0-S+14,'equal share','el b','end');
  const tx=340;o+=svgTxt(tx,40,'gap between the two after each loss','nl','start');
  gaps.slice(0,7).forEach((g,i)=>{o+=svgTxt(tx,68+i*24,i?`after loss ${i}`:'start','el','start');o+=`<rect class="${i?'fr':'fk'}" x="${tx+96}" y="${56+i*24}" width="${Math.max(1,g*220).toFixed(1)}" height="14" rx="2"/>`;o+=svgTxt(tx+100+Math.max(1,g*220),68+i*24,Math.round(g*100)+'% of R','ix','start');});
  const sv=document.getElementById('c3-fair');sv.setAttribute('viewBox','0 0 680 290');sv.innerHTML=o;
  document.getElementById('c3-flog').textContent=`Starting at ${s1.value}% and ${s2.value}% of R, the gap halves at every loss: ${gaps.slice(0,5).map(g=>Math.round(g*100)+'%').join(' → ')}. Both end up oscillating around R/2 each.`;
};
s1.oninput=draw;s2.oninput=draw;draw();
}
}
