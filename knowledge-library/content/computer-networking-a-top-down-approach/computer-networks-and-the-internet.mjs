import { arrowDefs, cellRow, drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 1 figures */
{
/* Figure 1: network of networks */
drawDiagram('c1-net',{w:680,h:326,
 nodes:[
  {id:'t1',x:200,y:40,h:34,label:'tier-1 ISP'},{id:'t2',x:480,y:40,h:34,label:'tier-1 ISP'},
  {id:'r1',x:110,y:140,h:34,label:'regional ISP'},{id:'ix',x:340,y:140,h:34,w:90,label:'IXP',hl:1},{id:'r2',x:570,y:140,h:34,label:'regional ISP'},
  {id:'a1',x:58,y:242,h:34,label:'access ISP'},{id:'a2',x:172,y:242,h:34,label:'access ISP'},
  {id:'cp',x:340,y:242,h:46,label:'content\nprovider network'},
  {id:'a3',x:508,y:242,h:34,label:'access ISP'},{id:'a4',x:622,y:242,h:34,label:'access ISP'}],
 edges:[
  {from:'t1',fs:'r',to:'t2',ts:'l',r:1,na:1,label:'peer'},
  {from:'r1',fs:'t',to:'t1',ts:'b'},{from:'r2',fs:'t',to:'t2',ts:'b'},
  {from:'r1',fs:'r',to:'ix',ts:'l',r:1,na:1,label:'peer'},{from:'r2',fs:'l',to:'ix',ts:'r',r:1,na:1,label:'peer'},
  {from:'a1',fs:'t',to:'r1',ts:'b',tO:-26},{from:'a2',fs:'t',to:'r1',ts:'b',tO:26},
  {from:'a3',fs:'t',to:'r2',ts:'b',tO:-26},{from:'a4',fs:'t',to:'r2',ts:'b',tO:26},
  {from:'cp',fs:'t',to:'ix',ts:'b',r:1,na:1},
  {from:'cp',fs:'l',to:'a2',ts:'r',r:1,na:1},{from:'cp',fs:'r',to:'a3',ts:'l',r:1,na:1}],
 notes:[{x:340,y:296,text:'arrow: customer pays its provider · red: settlement-free peering'},
  {x:340,y:314,text:'the content network also buys transit from tier-1s (not drawn)'}]});

/* Figure 2: human vs network protocol */
drawSeq('c1-proto',{w:680,h:272,
 lanes:[{id:'y',x:70,label:'you'},{id:'s',x:250,label:'stranger'},{id:'c',x:420,label:'client'},{id:'v',x:610,label:'web server'}],
 msgs:[{f:'y',t:'s',y:78,label:'Hi'},{f:'s',t:'y',y:116,label:'Hi'},{f:'y',t:'s',y:154,label:'Got the time?'},{f:'s',t:'y',y:192,label:'2:00'},
  {f:'c',t:'v',y:78,label:'TCP connection request'},{f:'v',t:'c',y:116,label:'TCP connection reply'},{f:'c',t:'v',y:154,label:'GET the page'},{f:'v',t:'c',y:192,label:'the page (file)'}],
 notes:[{x:160,y:240,text:'a human protocol'},{x:515,y:240,text:'a network protocol'}]});

/* Figure 3: store-and-forward pipeline */
{
const sN=document.getElementById('c1-sfn'),sP=document.getElementById('c1-sfp'),bk=document.getElementById('c1-sfbook');
const draw=()=>{
  const N=+sN.value,P=+sP.value,T=N+P-1,cw=Math.min(110,Math.floor(500/T)),x0=150;
  document.getElementById('c1-sfnv').textContent=N;document.getElementById('c1-sfpv').textContent=P;
  bk.setAttribute('aria-pressed',N===2&&P===3?'true':'false');
  let o=arrowDefs('c1-sf');
  const node=i=>i===0?'source':i===N?'dest':'R'+i;
  for(let i=1;i<=N;i++){
    const y=34+(i-1)*48,vals=[];
    for(let s=0;s<T;s++){const p=s-i+2;vals.push(p>=1&&p<=P?'P'+p:'');}
    o+=svgTxt(14,y+23,`link ${i}: ${node(i-1)}→${node(i)}`,'el','start');
    o+=cellRow(x0,y,vals,{w:cw,h:34,idx:i===1?vals.map((_,s)=>`${s+1}L/R`):false,cls:v=>v==='P1'?'h':v===`P${P}`&&P>1?'k':v?'b':''});
  }
  const yb=34+N*48+14,xe=x0+T*cw;
  o+=`<line class="e r" x1="${x0}" y1="${yb}" x2="${xe}" y2="${yb}" marker-end="url(#c1-sf-r)"/>`;
  o+=svgTxt(xe,yb+18,`all ${P} packet${P>1?'s':''} delivered at ${T}·L/R`,'el r','end');
  const sv=document.getElementById('c1-sf');sv.setAttribute('viewBox',`0 0 680 ${yb+28}`);sv.innerHTML=o;
  document.getElementById('c1-sflog').textContent=`${N} link${N>1?'s':''} (${N-1} router${N===2?'':'s'}), ${P} packet${P>1?'s':''}: the last packet arrives after (N + P − 1)·L/R = ${T}·L/R. A single packet would take N·L/R = ${N}·L/R.`+(N===2&&P===3?' This is the book’s example: 4·L/R.':'');
};
sN.oninput=draw;sP.oninput=draw;bk.onclick=()=>{sN.value=2;sP.value=3;draw();};draw();
}

/* Figure 4: packet vs circuit switching (binomial) */
{
const sn=document.getElementById('c1-csn'),sp=document.getElementById('c1-csp');
const lgam=k=>{let s=0;for(let i=2;i<=k;i++)s+=Math.log(i);return s;};
const draw=()=>{
  const n=+sn.value,p=+sp.value/100;
  document.getElementById('c1-csnv').textContent=n;document.getElementById('c1-cspv').textContent=Math.round(p*100)+'%';
  const K=Math.min(n,Math.max(20,Math.ceil(n*p+4*Math.sqrt(n*p*(1-p))))),pr=[];let over=0;
  for(let k=0;k<=n;k++){const v=Math.exp(lgam(n)-lgam(k)-lgam(n-k)+k*Math.log(p)+(n-k)*Math.log(1-p));if(k<=K)pr.push(v);if(k>10)over+=v;}
  const mx=Math.max(...pr),x0=56,y0=210,bw=Math.floor(600/(K+1)),H=160;
  let o=`<line class="gr" x1="${x0}" y1="${y0}" x2="${x0+bw*(K+1)}" y2="${y0}"/>`;
  pr.forEach((v,k)=>{const h=Math.max(v/mx*H,v>0?1:0);o+=`<rect class="${k>10?'fr':'fb'}" x="${x0+k*bw+1}" y="${(y0-h).toFixed(1)}" width="${bw-2}" height="${h.toFixed(1)}"/>`;
    if(k%5===0)o+=svgTxt(x0+k*bw+bw/2,y0+18,k,'ix');});
  const xl=x0+11*bw;if(K>10)o+=`<rect class="fr" opacity=".1" x="${xl}" y="34" width="${bw*(K-10)}" height="${y0-34}"/>`;o+=`<line class="e r" x1="${xl}" y1="${y0}" x2="${xl}" y2="34" stroke-dasharray="4 3"/>`;
  o+=xl>380?svgTxt(xl-6,30,'link full above 10 active (10 × 100 kbps = 1 Mbps)','el r','end'):svgTxt(xl+6,30,'link full above 10 active (10 × 100 kbps = 1 Mbps)','el r','start');
  o+=svgTxt(x0,y0+40,'number of users active at the same moment','el','start');
  const pct=over*100,txt=over<1e-6?'under 0.0001%':pct<0.1?pct.toFixed(3)+'%':pct.toFixed(1)+'%';
  o+=svgTxt(670,y0+40,'overload: '+txt+' of the time','el r','end');
  const sv=document.getElementById('c1-cs');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
  document.getElementById('c1-cslog').textContent=`${n} users, each active ${Math.round(p*100)}% of the time: P(more than 10 active) = ${over<1e-6?'below one in a million':over.toPrecision(2)} (${txt} of the time). Circuit switching would admit only 10 of them.`+(n===35&&Math.round(p*100)===10?' This is the book’s example: about 0.0004.':'');
};
sn.oninput=draw;sp.oninput=draw;draw();
}

/* Figure 5: delay components */
{
const P={lan:{L:1500,R:1e9,dp:1e3/2e8,nm:'campus LAN: 1,500-byte packet, 1 Gbps, 1 km of copper'},
 atl:{L:1500,R:1e10,dp:6e6/2e8,nm:'transatlantic fibre: 1,500 bytes, 10 Gbps, 6,000 km'},
 dial:{L:1500,R:56e3,dp:1e4/2e8,nm:'dial-up modem: 1,500 bytes, 56 kbps, 10 km'},
 sat:{L:1500,R:1e8,dp:0.28,nm:'geostationary satellite hop: 1,500 bytes, 100 Mbps, about 280 ms up and down'}};
let cur='lan';const si=document.getElementById('c1-dli');
const fmt=s=>s>=1?s.toFixed(2)+' s':s>=1e-3?(s*1e3).toPrecision(3)+' ms':s>=1e-6?(s*1e6).toPrecision(3)+' µs':(s*1e9).toPrecision(3)+' ns';
const draw=()=>{
  const c=P[cur],I=+si.value/100,tr=c.L*8/c.R,q=I/(1-I)*tr,pc=1e-6;
  document.getElementById('c1-dliv').textContent=I.toFixed(2);
  const rows=[['processing',pc],['queuing',q],['transmission L/R',tr],['propagation d/s',c.dp]];
  const big=rows.reduce((a,r)=>r[1]>a[1]?r:a);
  let o=svgTxt(20,22,'each delay, log scale (0.1 µs to 1 s)','el','start');
  rows.forEach(([n,v],i)=>{const y=44+i*46,w=Math.max(2,(Math.log10(Math.max(v,1e-7))+7)/7*250);
    o+=svgTxt(20,y+4,n,'el','start');
    o+=`<rect class="${n===big[0]?'fr':'fb'}" x="20" y="${y+10}" width="${w.toFixed(1)}" height="14" rx="2"/>`;
    o+=svgTxt(20+w+6,y+22,v===0?'0':fmt(v),n===big[0]?'el r':'el','start');});
  const tot=rows.reduce((a,r)=>a+r[1],0);
  o+=svgTxt(20,238,'nodal delay ≈ '+fmt(tot),'nl','start');
  /* queuing curve */
  const X0=390,Y0=210,W=260,H=170,f=x=>Math.min(x/(1-x),50);
  o+=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  let d='';for(let k=0;k<=98;k++){const x=k/100;d+=(k?'L':'M')+(X0+x*W).toFixed(1)+','+(Y0-f(x)/50*H).toFixed(1);}
  o+=`<path class="e" d="${d}"/>`;
  const cx=X0+I*W,cy=Y0-f(I)/50*H;o+=`<circle class="fr" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5"/>`;
  o+=svgTxt(X0+W,Y0+18,'traffic intensity La/R → 1','ix','end');o+=svgTxt(X0,Y0+18,'0','ix');
  o+=svgTxt(X0+8,Y0-H-8,'average queuing delay','el','start');
  o+=svgTxt(X0+8,Y0-H+8,'(in units of L/R)','ix','start');
  const sv=document.getElementById('c1-delay');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
  document.getElementById('c1-dlog').textContent=`${c.nm}. Transmission ${fmt(tr)}, propagation ${fmt(c.dp)}, queuing ${fmt(q)} at intensity ${I.toFixed(2)}. Largest: ${big[0]}.`;
};
document.querySelectorAll('.chapter-text [data-p]').forEach(b=>b.onclick=()=>{cur=b.dataset.p;document.querySelectorAll('.chapter-text [data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));draw();});
si.oninput=draw;draw();
}

/* Figure 6: bottleneck throughput */
{
const sr=document.getElementById('c1-tr'),sn=document.getElementById('c1-tn'),Rs=2,Rc=1;
const draw=()=>{
  const R=+sr.value,n=+sn.value,sh=R/n,m=Math.min(Rs,Rc,sh);
  document.getElementById('c1-trv').textContent=R+' Mbps';document.getElementById('c1-tnv').textContent=n;
  const th=v=>Math.max(4,Math.min(90,v*36)),f=v=>(+v.toFixed(2)).toString();
  let o='';
  const box=(x,w,l)=>{o+=`<rect class="nd" x="${x}" y="64" width="${w}" height="96" rx="6"/>`+svgTxt(x+w/2,116,l,'nl');};
  const pipe=(x,w,v,l)=>{const h=th(v),bot=v===m;o+=`<rect class="nd ce ${bot?'h':'b'}" x="${x}" y="${(112-h/2).toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>`;o+=svgTxt(x+w/2,30,l,bot?'el r':'el');};
  box(10,84,'server');pipe(94,150,Rs,`server link\n${Rs} Mbps`);box(244,70,'router');
  pipe(314,160,sh,`core ${R} Mbps ÷ ${n}\n= ${f(sh)} Mbps each`);box(474,70,'router');
  pipe(544,52,Rc,`client\n${Rc} Mbps`);box(596,74,'client');
  const where=m===sh&&sh<Math.min(Rs,Rc)?'the shared core link':m===Rc?'the client’s access link':'the server’s access link';
  o+=svgTxt(340,192,`throughput = min(${Rs}, ${f(sh)}, ${Rc}) = ${f(m)} Mbps: bottleneck is ${where}`,'el r');
  const sv=document.getElementById('c1-tput');sv.setAttribute('viewBox','0 0 680 204');sv.innerHTML=o;
  document.getElementById('c1-tlog').textContent=`Each of ${n} downloads gets ${f(m)} Mbps, limited by ${where}.`+(R===5&&n===10?' This is the book’s example: 500 kbps per download.':'');
};
sr.oninput=draw;sn.oninput=draw;draw();
}

/* Figure 7: encapsulation through the stack */
{
let o=arrowDefs('c1-stack');
const L=['application','transport','network','link','physical'],pk=['M','Ht M','Hn Ht M','Hl Hn Ht M','bits'];
const Y=i=>34+i*38,cols=[[180,[0,1,2,3,4],'source host'],[330,[3,4],'link-layer switch'],[470,[2,3,4],'router'],[610,[0,1,2,3,4],'destination host']];
L.forEach((l,i)=>o+=svgTxt(14,Y(i)+19,l,'el','start'));
cols.forEach(([x,ls,name])=>{ls.forEach(i=>{o+=`<rect class="nd ce ${i===4?'g':'b'}" x="${x-55}" y="${Y(i)}" width="110" height="30" rx="4"/><text class="cv mono" x="${x}" y="${Y(i)+20}" text-anchor="middle">${pk[i]}</text>`;});
  o+=svgTxt(x,Y(4)+52,name,'nl');});
const yp=Y(4)+15,seg=(d,a=1)=>o+=`<path class="e r" d="${d}" fill="none"${a?' marker-end="url(#c1-stack-r)"':''}/>`;
seg(`M245,${Y(0)+15}V${yp}H265V${Y(3)+15}`);
seg(`M395,${Y(3)+15}V${yp}H405V${Y(2)+15}`);
seg(`M535,${Y(2)+15}V${yp}H545V${Y(0)+15}`);
const sv=document.getElementById('c1-stack');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
}
}
