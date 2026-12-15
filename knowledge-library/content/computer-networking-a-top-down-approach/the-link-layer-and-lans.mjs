import { arrowDefs, cellRow, drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 6 figures */
{
/* Figure 1: day in the life */
drawSeq('c6-day',{w:680,h:392,
 lanes:[{id:'l',x:64,label:'Bob’s laptop'},{id:'r',x:250,label:'school router'},{id:'d',x:440,label:'Comcast DNS'},{id:'g',x:612,label:'google.com'}],
 msgs:[{f:'l',t:'r',y:70,label:'DHCP request (broadcast)'},{f:'r',t:'l',y:100,label:'DHCP ACK: IP, gateway, DNS'},
  {f:'l',t:'r',y:138,label:'ARP: who has 68.85.2.1?'},{f:'r',t:'l',y:168,label:'ARP reply: gateway MAC'},
  {f:'l',t:'d',y:206,label:'DNS query: www.google.com'},{f:'d',t:'l',y:236,label:'DNS reply: 64.233.169.105'},
  {f:'l',t:'g',y:274,label:'TCP SYN to port 80'},{f:'g',t:'l',y:304,label:'TCP SYNACK'},
  {f:'l',t:'g',y:342,label:'HTTP GET'},{f:'g',t:'l',y:372,label:'HTTP response: the page',r:1}]});

/* Figure 2: two-dimensional parity */
{
const D=['101011','111100','011101'].map(r=>r.split('').map(Number));const fr=1,fc=1;
const rp=D.map(r=>r.reduce((a,b)=>a^b,0)),cp=D[0].map((_,j)=>D.reduce((a,r)=>a^r[j],0)),cor=rp.reduce((a,b)=>a^b,0);
const R=D.map(r=>r.slice());R[fr][fc]^=1;
let o='';const x0=230,cw=40;
o+=svgTxt(x0+3*cw,22,'data bits','el')+svgTxt(x0+6*cw+cw/2,22,'row parity','el b');
R.forEach((row,i)=>{const y=34+i*44,bad=row.reduce((a,b)=>a^b,0)!==rp[i];
  o+=cellRow(x0,y,row.concat([rp[i]]),{w:cw,h:36,idx:false,cls:(v,j)=>j===6?'b':(i===fr&&j===fc?'h':'')});
  if(bad)o+=svgTxt(x0+7*cw+10,y+23,'← row parity fails','el r','start');
  o+=svgTxt(x0-12,y+23,'row '+(i+1),'el','end');});
const yp=34+3*44+6;o+=cellRow(x0,yp,cp.concat([cor]),{w:cw,h:36,idx:false,cls:()=>'b'});
o+=svgTxt(x0-12,yp+23,'column parity','el b','end');
o+=svgTxt(x0+fc*cw+cw/2,yp+64,'↑ column parity fails','el r');
o+=svgTxt(x0+fc*cw+cw/2,yp+84,'the bit where they cross is wrong: flip it back','el r');
const sv=document.getElementById('c6-par');sv.setAttribute('viewBox','0 0 680 '+(yp+98));sv.innerHTML=o;
}

/* Figure 3: CRC calculator */
{
const di=document.getElementById('c6-cd'),gi=document.getElementById('c6-cg'),fb=document.getElementById('c6-cflip');let flip=false,last=['101110','1001'];
const xor=(a,b)=>a.split('').map((c,i)=>c===b[i]?'0':'1').join('');
const rem=(bits,G)=>{const r=G.length-1;let w=bits,steps=[];for(let i=0;i+G.length<=w.length;i++){if(w[i]==='1'){steps.push([w,i]);w=w.slice(0,i)+xor(w.slice(i,i+G.length),G)+w.slice(i+G.length);}}return {rem:w.slice(-r),steps,final:w};};
const draw=()=>{
  const d=di.value.trim(),g=gi.value.trim(),ok=/^[01]{2,10}$/.test(d)&&/^1[01]{1,4}$/.test(g);if(ok)last=[d,g];
  const [D,G]=last,r=G.length-1,div=D+'0'.repeat(r),res=rem(div,G),R=res.rem,T=D+R;
  fb.setAttribute('aria-pressed',flip?'true':'false');
  const x0=210,cw=26;let o='',y=24;
  o+=svgTxt(14,y+18,`D·2^${r} ÷ G (${G})`,'nl','start');o+=cellRow(x0,y,div.split(''),{w:cw,h:26,idx:false,cls:(v,i)=>i>=D.length?'g':''});y+=34;
  res.steps.forEach(([w,i],k)=>{if(k===0)return;o+=svgTxt(14,y+18,'after XOR '+k,'el','start');o+=cellRow(x0,y,w.split(''),{w:cw,h:26,idx:false,cls:(v,j)=>j>=i&&j<i+G.length?'b':''});y+=30;});
  if(res.steps.length)res.steps.forEach(()=>{});
  o+=svgTxt(14,y+18,'remainder R','nl r','start');o+=cellRow(x0,y,res.final.split(''),{w:cw,h:26,idx:false,cls:(v,j)=>j>=div.length-r?'h':'g'});y+=44;
  const sent=flip?T.slice(0,2)+(T[2]==='1'?'0':'1')+T.slice(3):T;
  o+=svgTxt(14,y+18,'sent: D then R','nl','start');o+=cellRow(x0,y,T.split(''),{w:cw,h:26,idx:false,cls:(v,j)=>j>=D.length?'h':''});y+=34;
  const chk=rem(sent,G).rem,good=/^0+$/.test(chk);
  o+=svgTxt(14,y+18,flip?'received (bit 3 flipped)':'received','el','start');o+=cellRow(x0,y,sent.split(''),{w:cw,h:26,idx:false,cls:(v,j)=>flip&&j===2?'h':''});y+=34;
  o+=svgTxt(14,y+18,`receiver’s remainder ${chk}: `+(good?'no error detected':'error detected'),good?'nl':'nl r','start');y+=30;
  const sv=document.getElementById('c6-crc');sv.setAttribute('viewBox',`0 0 680 ${y}`);sv.innerHTML=o;
  document.getElementById('c6-clog').textContent=(ok?'':'D must be 2–10 bits and G 2–5 bits starting with 1; showing the last valid values. ')+`D = ${D}, G = ${G}, r = ${r}: R = ${R}, so the sender transmits ${T}.`+(D==='101110'&&G==='1001'?' This is the book’s example.':'')+(flip?` A flipped bit leaves remainder ${chk}.`:'');
};
di.oninput=draw;gi.oninput=draw;fb.onclick=()=>{flip=!flip;draw();};
document.getElementById('c6-cbook').onclick=()=>{di.value='101110';gi.value='1001';flip=false;draw();};draw();
}

/* Figure 4: ALOHA efficiency */
{
const sn=document.getElementById('c6-an'),sp=document.getElementById('c6-ap');
const draw=()=>{
  const N=+sn.value,p=+sp.value/100;document.getElementById('c6-anv').textContent=N;document.getElementById('c6-apv').textContent=p.toFixed(2);
  const sl=q=>N*q*Math.pow(1-q,N-1),pu=q=>N*q*Math.pow(1-q,2*(N-1));
  const X0=70,W=560,Y0=230,H=196,X=q=>X0+q/0.6*W,Y=v=>Y0-v/0.5*H;
  let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  [0.1,0.2,0.3,0.4,0.5].forEach(v=>o+=svgTxt(X0-6,Y(v)+4,v.toFixed(1),'ix','end'));[0,0.1,0.2,0.3,0.4,0.5,0.6].forEach(q=>o+=svgTxt(X(q),Y0+16,q.toFixed(1),'ix'));
  [[1/Math.E,'1/e ≈ 0.37'],[1/(2*Math.E),'1/(2e) ≈ 0.18']].forEach(([v,l])=>o+=`<line class="gr" x1="${X0}" y1="${Y(v)}" x2="${X0+W}" y2="${Y(v)}" stroke-dasharray="4 4"/>`+svgTxt(X0+W,Y(v)-5,l,'ix','end'));
  let a='',b='';for(let i=0;i<=120;i++){const q=i/200;a+=(i?'L':'M')+X(q).toFixed(1)+','+Y(sl(q)).toFixed(1);b+=(i?'L':'M')+X(q).toFixed(1)+','+Y(pu(q)).toFixed(1);}
  o+=`<path class="e r" d="${a}"/><path class="e" data-appearance="blue-series" stroke-dasharray="6 4" d="${b}"/>`;
  o+=`<circle class="fr" cx="${X(p)}" cy="${Y(sl(p))}" r="5"/><circle class="fb" cx="${X(p)}" cy="${Y(pu(p))}" r="5"/>`;
  o+=svgTxt(X0+8,18,'— slotted ALOHA','el r','start')+svgTxt(X0+150,18,'- - pure ALOHA','el b','start')+svgTxt(X0+W,Y0+34,'transmit probability p →','ix','end')+svgTxt(X0+6,Y0-H-2,'efficiency','ix','start');
  const sv=document.getElementById('c6-aloha');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
  const ps=1/N,pp=1/(2*N-1);
  document.getElementById('c6-alog').textContent=`N = ${N}, p = ${p.toFixed(2)}: slotted ${(sl(p)*100).toFixed(1)}%, pure ${(pu(p)*100).toFixed(1)}% of the time doing useful work. Best possible with ${N} nodes: slotted ${(sl(ps)*100).toFixed(1)}% at p = ${ps.toFixed(3)}, pure ${(pu(pp)*100).toFixed(1)}% at p = ${pp.toFixed(3)}.`;
};
sn.oninput=draw;sp.oninput=draw;draw();
}

/* Figure 5: ARP across subnets */
drawDiagram('c6-arp',{w:680,h:290,
 groups:[{x:10,y:12,w:250,h:196,label:'subnet 111.111.111/24'},{x:420,y:12,w:250,h:196,label:'subnet 222.222.222/24'}],
 nodes:[{id:'a',x:135,y:82,h:44,label:'IP 111.111.111.111\nMAC 74-29-9C-E8-FF-55'},{id:'b',x:545,y:82,h:44,label:'IP 222.222.222.222\nMAC 49-BD-D2-C7-56-2A'},
  {id:'r',x:340,y:166,w:96,h:40,label:'router',hl:1}],
 edges:[{from:'a',fs:'b',to:'r',ts:'l',r:1,label:'frame 1',seg:1},{from:'r',fs:'r',to:'b',ts:'b',r:1,label:'frame 2',seg:0}],
 notes:[{x:340,y:232,text:'frame 1: to MAC E6-E9-00-17-BB-4B, the router’s interface 111.111.111.110',r:1},
  {x:340,y:252,text:'frame 2: from interface 222.222.222.220 (1A-23-F9-CD-06-9B) to MAC 49-BD-D2-C7-56-2A',r:1},
  {x:340,y:274,text:'the datagram inside both frames is addressed to IP 222.222.222.222'}]});

/* Figure 6: self-learning switch */
{
const H={A:[90,48,1],B:[90,178,2],E:[90,246,2],C:[590,48,3],D:[590,200,4]};
const port={1:[286,102],2:[286,142],3:[394,102],4:[394,142]},hub=[190,212];
const seq=[['A','D'],['D','A'],['C','A'],['A','C'],['B','*'],['E','B'],['A','D']];
let k=0,table={},msg='';
const send=([s,d],t)=>{const inP=H[s][2];table[s]={p:inP,t};let out;
  if(d==='*'){out=[1,2,3,4].filter(p=>p!==inP);msg=`${s} broadcasts: the switch floods it out of every other port, and learns ${s} is on port ${inP}.`;}
  else if(!table[d]){out=[1,2,3,4].filter(p=>p!==inP);msg=`${s} → ${d}: ${d} is unknown, so the switch floods ports ${out.join(', ')} and learns ${s} is on port ${inP}.`;}
  else if(table[d].p===inP){out=[];msg=`${s} → ${d}: ${d} is on port ${inP}, the same port the frame arrived on, so the switch filters (drops) it. It already reached ${d} through the hub.`;}
  else{out=[table[d].p];msg=`${s} → ${d}: the table says port ${table[d].p}, so the switch forwards only there.`+(table[s]?'':'');}
  return {s,d,inP,out};};
let last=null;
const draw=()=>{
  let o=arrowDefs('c6-sw');
  const lk=(h,c)=>{const [x,y,p]=H[h];if(p===2){o+=`<line class="ge ${c}" x1="${x+28}" y1="${y}" x2="${hub[0]}" y2="${hub[1]}"/>`;}else o+=`<line class="ge ${c}" x1="${x+(x<300?28:-28)}" y1="${y}" x2="${port[p][0]}" y2="${port[p][1]}"/>`;};
  const used=new Set(),src=last?last.s:null;if(last)last.out.forEach(p=>used.add(p));
  Object.keys(H).forEach(h=>{const p=H[h][2];lk(h,h===src?'b':(used.has(p)&&(p!==2||last.d==='*'||last.d===h||!table[last.d]))?'r':'g');});
  o+=`<line class="ge ${(last&&(used.has(2)||last.inP===2))?(last.inP===2?'b':'r'):'g'}" x1="${hub[0]}" y1="${hub[1]}" x2="${port[2][0]}" y2="${port[2][1]}"/>`;
  o+=`<rect class="nd" x="296" y="90" width="88" height="64" rx="6"/>`+svgTxt(340,127,'switch','nl');
  o+=`<circle class="gn g" cx="${hub[0]}" cy="${hub[1]}" r="10"/>`+svgTxt(hub[0]+14,hub[1]+22,'hub','ix','start');
  Object.entries(port).forEach(([p,[x,y]])=>o+=svgTxt(x+(x<340?-4:4),y-6,p,'ix',x<340?'end':'start'));
  Object.entries(H).forEach(([h,[x,y]])=>{o+=`<circle class="gn ${h===src?'b':last&&(last.d===h||last.d==='*')?'h':''}" cx="${x}" cy="${y}" r="18"/>`+svgTxt(x,y+5,h,'nl');});
  const tx=430;o+=svgTxt(tx,214,'switch table','nl','start')+svgTxt(tx,236,'MAC','el','start')+svgTxt(tx+80,236,'port','el','start')+svgTxt(tx+140,236,'time','el','start');
  Object.entries(table).forEach(([m,{p,t}],i)=>{const y=258+i*20;o+=svgTxt(tx,y,m,'el','start')+svgTxt(tx+80,y,p,'el','start')+svgTxt(tx+140,y,t,'el','start');});
  if(!Object.keys(table).length)o+=svgTxt(tx,258,'(empty)','ix','start');
  o+=svgTxt(14,300,last?`frame ${k}: ${last.s} → ${last.d==='*'?'everyone':last.d}`:'no frames yet','nl','start')+svgTxt(14,320,'blue: sender · red: links the frame is sent on','ix','start');
  const sv=document.getElementById('c6-sw');sv.setAttribute('viewBox','0 0 680 '+Math.max(340,270+Object.keys(table).length*20));sv.innerHTML=o;
  document.getElementById('c6-slog').textContent=last?msg:'The table is empty. Press “Send next frame”.';
};
document.getElementById('c6-snext').onclick=()=>{if(k>=seq.length){k=0;table={};}last=send(seq[k],'9:'+String(30+k).padStart(2,'0'));k++;draw();};
document.getElementById('c6-sreset').onclick=()=>{k=0;table={};last=null;draw();};
for(let i=0;i<3;i++){last=send(seq[k],'9:'+String(30+k).padStart(2,'0'));k++;}draw();
}

/* Figure 7: data centre hierarchy */
{
const T=[100,165,230,295,385,450,515,580];
drawDiagram('c6-dc',{w:680,h:402,
 nodes:[{id:'i',x:340,y:24,h:30,kind:'ext',label:'Internet'},{id:'br',x:340,y:76,h:30,label:'border router'},{id:'ar',x:340,y:128,h:30,label:'access router'},
  {id:'B',x:340,y:184,h:32,label:'tier-1 switch B',hl:1},{id:'A',x:197,y:244,h:32,label:'tier-2 switch A'},{id:'C',x:483,y:244,h:32,label:'tier-2 switch C'},
  ...T.map((x,i)=>({id:'t'+i,x,y:310,w:54,h:30,label:'TOR'}))],
 edges:[{from:'i',fs:'b',to:'br',ts:'t',na:1},{from:'br',fs:'b',to:'ar',ts:'t',na:1},{from:'ar',fs:'b',to:'B',ts:'t',na:1},
  {from:'A',fs:'t',to:'B',ts:'l',r:1,na:1,label:'100 Gbps'},{from:'B',fs:'r',to:'C',ts:'t',r:1,na:1,label:'100 Gbps'},
  ...T.map((x,i)=>({from:'t'+i,fs:'t',to:i<4?'A':'C',ts:'b',tO:[-45,-15,15,45][i%4],na:1}))],
 notes:[{x:197,y:348,text:'racks 1–4 (10 Gbps per host)'},{x:483,y:348,text:'racks 5–8'},
  {x:340,y:378,text:'40 flows from racks 1–4 to racks 5–8 share A→B→C: 100 ÷ 40 = 2.5 Gbps each',r:1}]});
}
}
