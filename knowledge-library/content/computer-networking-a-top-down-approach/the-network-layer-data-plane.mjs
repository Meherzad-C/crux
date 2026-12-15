import { arrowDefs, cellRow, drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 4 figures */
{
/* Figure 1: per-router vs SDN control plane */
drawDiagram('c4-planes',{w:680,h:252,
 groups:[{x:10,y:10,w:320,h:200,label:'per-router control plane'},{x:350,y:10,w:320,h:200,label:'SDN: remote controller'}],
 nodes:[{id:'a1',x:80,y:80,h:44,label:'routing\nalgorithm'},{id:'a2',x:260,y:80,h:44,label:'routing\nalgorithm'},
  {id:'f1',x:80,y:170,h:44,label:'forwarding\ntable'},{id:'f2',x:260,y:170,h:44,label:'forwarding\ntable'},
  {id:'c',x:510,y:72,h:40,label:'remote controller',hl:1},
  {id:'f3',x:430,y:170,h:44,label:'forwarding\ntable'},{id:'f4',x:590,y:170,h:44,label:'forwarding\ntable'}],
 edges:[{from:'a1',fs:'r',to:'a2',ts:'l',r:1,na:1,label:'messages'},{from:'a1',fs:'b',to:'f1',ts:'t'},{from:'a2',fs:'b',to:'f2',ts:'t'},
  {from:'c',fs:'b',to:'f3',ts:'t',fo:-40},{from:'c',fs:'b',to:'f4',ts:'t',fo:40}],
 notes:[{x:170,y:232,text:'each router computes its own table'},{x:510,y:232,text:'the controller computes and installs every table'}]});

/* Figure 2: router architecture */
drawDiagram('c4-rtr',{w:680,h:312,
 nodes:[{id:'rp',x:340,y:46,h:40,label:'routing processor'},
  {id:'i1',x:110,y:150,h:50,label:'input port\n(lookup)'},{id:'i2',x:110,y:232,h:50,label:'input port\n(lookup)'},
  {id:'sf',x:340,y:191,h:150,w:130,label:'switching\nfabric',hl:1},
  {id:'o1',x:570,y:150,h:50,label:'output port\n(queues)'},{id:'o2',x:570,y:232,h:50,label:'output port\n(queues)'}],
 edges:[{from:'i1',fs:'r',to:'sf',ts:'l',tO:-41},{from:'i2',fs:'r',to:'sf',ts:'l',tO:41},{from:'sf',fs:'r',to:'o1',ts:'l',fo:-41},{from:'sf',fs:'r',to:'o2',ts:'l',fo:41},
  {from:'rp',fs:'l',to:'i1',ts:'t',r:1,label:'forwarding table copy'}],
 notes:[{x:340,y:296,text:'data plane: hardware, nanoseconds'},{x:500,y:51,text:'control plane: software, ms',a:'start'}]});

/* Figure 3: longest-prefix match */
{
const T=[['110010000001011100010',0],['110010000001011100011000',1],['110010000001011100011',2]];
const inp=document.getElementById('c4-la');let lastBits='11001000000101110001100010101010';
const parse=s=>{s=s.trim();if(/^[01 ]+$/.test(s)){const b=s.replace(/ /g,'');return b.length===32?b:null;}
  const m=s.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);if(!m)return null;const o=m.slice(1).map(Number);if(o.some(x=>x>255))return null;return o.map(x=>x.toString(2).padStart(8,'0')).join('');};
const dotted=b=>[0,8,16,24].map(i=>parseInt(b.slice(i,i+8),2)).join('.');
const draw=()=>{
  const p=parse(inp.value),ok=!!p;if(ok)lastBits=p;const a=lastBits;
  const x0=124,cw=17;let o='';
  o+=svgTxt(14,62,'address','nl','start');
  o+=cellRow(x0,44,a.split(''),{w:cw,h:28,idx:[...Array(32)].map((_,i)=>i%8===0?i:''),cls:()=>''});
  const res=T.map(([pre,l])=>({pre,l,match:a.startsWith(pre)}));
  const win=res.filter(r=>r.match).sort((u,v)=>v.pre.length-u.pre.length)[0];
  res.forEach((r,i)=>{const y=96+i*48;let mis=-1;for(let k=0;k<r.pre.length;k++)if(r.pre[k]!==a[k]){mis=k;break;}
    o+=svgTxt(14,y+18,`link ${r.l} (/${r.pre.length})`,r===win?'nl r':'el','start');
    o+=cellRow(x0,y,r.pre.split(''),{w:cw,h:28,idx:false,cls:(v,k)=>mis===-1?(r===win?'h':'b'):k<mis?'b':k===mis?'h':'g'});
    o+=svgTxt(x0+r.pre.length*cw+8,y+18,r.match?(r===win?'longest match':'matches'):'no match',r===win?'el r':'el','start');
    if(r===win)o+=`<rect class="grp" x="${x0-4}" y="${y-4}" width="${r.pre.length*cw+8}" height="36" rx="6"/>`;});
  o+=svgTxt(14,256,win?'otherwise → link 3 (not needed here)':'otherwise → link 3 (chosen: no prefix matches)',win?'el':'nl r','start');
  const sv=document.getElementById('c4-lpm');sv.setAttribute('viewBox','0 0 680 272');sv.innerHTML=o;
  const ms=res.filter(r=>r.match);
  document.getElementById('c4-llog').textContent=(ok?'':'Enter a dotted-decimal address or 32 binary digits; showing the last valid one. ')+`${dotted(a)} matches ${ms.length?ms.map(r=>'the /'+r.pre.length+' prefix (link '+r.l+')').join(' and '):'no prefix'}, so it goes to link ${win?win.l:3}.`;
  document.querySelectorAll('.chapter-text [data-la]').forEach(b=>b.setAttribute('aria-pressed',dotted(a)===b.dataset.la?'true':'false'));
};
inp.oninput=draw;document.querySelectorAll('.chapter-text [data-la]').forEach(b=>b.onclick=()=>{inp.value=b.dataset.la;draw();});draw();
}

/* Figure 4: packet scheduling */
{
const A=[0,1,2,7,13],S=3,hi=new Set([1,3,4]),c1=new Set([1,2,4]);let d='fifo';
const sched=()=>{const done=new Set(),out=[];let t=0,lastCls=2;
  while(done.size<5){const q=[1,2,3,4,5].filter(p=>!done.has(p)&&A[p-1]<=t);
    if(!q.length){t=Math.min(...[1,2,3,4,5].filter(p=>!done.has(p)).map(p=>A[p-1]));continue;}
    let p;if(d==='fifo')p=q[0];else if(d==='prio'){const h=q.filter(x=>hi.has(x));p=h.length?h[0]:q[0];}
    else{const want=lastCls===1?2:1,w=q.filter(x=>(c1.has(x)?1:2)===want);p=w.length?w[0]:q[0];lastCls=c1.has(p)?1:2;}
    out.push([p,t]);done.add(p);t+=S;}
  return out;};
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-sd]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.sd===d?'true':'false'));
  const X0=92,U=33,X=t=>X0+t*U,cls=p=>d==='fifo'?'k':d==='prio'?(hi.has(p)?'h':'b'):(c1.has(p)?'h':'b');
  const out=sched();let o=arrowDefs('c4-sched');
  o+=svgTxt(14,58,'arrivals','nl','start')+svgTxt(14,122,'link','nl','start');
  A.forEach((a,i)=>{o+=`<line class="e" x1="${X(a)}" y1="40" x2="${X(a)}" y2="74" marker-end="url(#c4-sched-a)"/>`;o+=svgTxt(X(a)+(i===1?4:i===2?10:0),32,i+1,'nl'+(cls(i+1)==='h'?' r':cls(i+1)==='b'?' b':''),i===1?'start':i===2?'start':'middle');});
  let prev=0;out.forEach(([p,t])=>{if(t>prev)o+=svgTxt((X(prev)+X(t))/2,126,'idle','ix');
    o+=`<rect class="nd ce ${cls(p)}" x="${X(t)}" y="100" width="${S*U}" height="36" rx="3"/><text class="cv${cls(p)==='k'?' w':''}" x="${X(t)+S*U/2}" y="123" text-anchor="middle">${p}</text>`;prev=t+S;});
  o+=`<line class="gr" x1="${X(0)}" y1="150" x2="${X(17)}" y2="150"/>`;for(let t=0;t<=17;t++)o+=`<line class="gr" x1="${X(t)}" y1="146" x2="${X(t)}" y2="154"/>`+(t%2===0?svgTxt(X(t),170,t,'ix'):'');
  o+=svgTxt(X(17),190,'time (each packet takes 3 units to send)','ix','end');
  if(d!=='fifo')o+=svgTxt(14,190,d==='prio'?'red: high priority (1, 3, 4) · blue: low (2, 5)':'red: class 1 (1, 2, 4) · blue: class 2 (3, 5)','el','start');
  const sv=document.getElementById('c4-sched');sv.setAttribute('viewBox','0 0 680 200');sv.innerHTML=o;
  const name={fifo:'FIFO',prio:'Priority',rr:'Round robin'}[d];
  document.getElementById('c4-slog').textContent=`${name}: departure order ${out.map(x=>x[0]).join(', ')}. Waits: ${out.map(([p,t])=>'packet '+p+' '+(t-A[p-1])).join(', ')} time units.`+(d==='prio'?' Packet 3 jumps ahead of 2, but 4 cannot interrupt 2 (non-preemptive).':d==='rr'?' After 1, the scheduler serves class 2 (packet 3), then class 1 (packet 2), then the only packet left queued (4).':' The link idles between packets 4 and 5.');
};
document.querySelectorAll('.chapter-text [data-sd]').forEach(b=>b.onclick=()=>{d=b.dataset.sd;draw();});draw();
}

/* Figure 5: IPv4 header */
{
const B=16,x0=84,R=[[['version',4],['hdr len',4],['type of service',8],['datagram length (bytes)',16]],[['16-bit identifier',16],['flags',3],['fragment offset',13]],
 [['time-to-live',8,'h'],['protocol',8],['header checksum',16,'h']],[['32-bit source IP address',32]],[['32-bit destination IP address',32]],[['options (if any)',32,'g']],[['data: typically a TCP or UDP segment',32,'b']]];
let o='';[0,8,16,24,31].forEach(b=>o+=svgTxt(x0+b*B+(b===31?B:0),22,b,'ix',b===31?'end':'start'));
R.forEach((row,i)=>{let x=x0;const y=30+i*34,h=i===6?44:30;row.forEach(([l,w,c])=>{o+=`<rect class="nd ce ${c||''}" x="${x}" y="${y}" width="${w*B}" height="${h}"/>`+svgTxt(x+w*B/2,y+h/2+5,l,'nl');x+=w*B;});});
o+=`<line class="e r" x1="${x0+32*B+12}" y1="30" x2="${x0+32*B+12}" y2="${30+5*34-4}"/>`;
o+=svgTxt(x0+32*B+18,104,'20-byte','el r','start')+svgTxt(x0+32*B+18,120,'header','el r','start');
const sv=document.getElementById('c4-ipv4');sv.setAttribute('viewBox','0 0 680 284');sv.innerHTML=o;
}

/* Figure 6: CIDR calculator */
{
const inp=document.getElementById('c4-sa'),sp=document.getElementById('c4-ssplit');let split=true,last=[200,23,16,0,20];
const ip=n=>[24,16,8,0].map(s=>(n>>>s)&255).join('.');
const draw=()=>{
  const m=inp.value.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\/(\d+)$/);let ok=false;
  if(m){const v=m.slice(1).map(Number);if(v.slice(0,4).every(x=>x<=255)&&v[4]<=32){last=v;ok=true;}}
  const [a,b,c,dd,x]=last,addr=((a<<24)|(b<<16)|(c<<8)|dd)>>>0,mask=x?((0xffffffff<<(32-x))>>>0):0,net=(addr&mask)>>>0,size=2**(32-x),bc=(net+size-1)>>>0;
  const canSplit=x<=29;if(!canSplit)split=false;sp.setAttribute('aria-pressed',split?'true':'false');
  const bits=net.toString(2).padStart(32,'0'),x0=124,cw=17;let o='';
  o+=svgTxt(14,58,'network','nl','start');
  o+=cellRow(x0,40,bits.split(''),{w:cw,h:28,idx:[...Array(32)].map((_,i)=>i%8===0?i:''),cls:(v,i)=>i<x?'h':''});
  o+=svgTxt(x0,90,`prefix: first ${x} bits (red) · host part: ${32-x} bits`,'el','start');
  const L=[['block',`${ip(net)}/${x}`],['mask',ip(mask)],['first',ip(net)],['last',ip(bc)],['size',size.toLocaleString('en-US')+' addresses']];
  L.forEach(([k,v],i)=>{o+=svgTxt(14,126+i*24,k,'el','start')+svgTxt(70,126+i*24,v,'nl','start');});
  if(split){o+=svgTxt(380,126,`split 3 bits deeper: eight /${x+3} blocks`,'el r','start');
    for(let i=0;i<8;i++){const s=(net+i*size/8)>>>0;o+=svgTxt(380,150+i*20,`block ${i}: ${ip(s)}/${x+3}`,'el','start');}}
  const sv=document.getElementById('c4-sub');sv.setAttribute('viewBox','0 0 680 312');sv.innerHTML=o;
  document.getElementById('c4-sublog').textContent=(ok?'':'Enter a block like 200.23.16.0/20; showing the last valid one. ')+`${ip(net)}/${x} covers ${ip(net)} to ${ip(bc)}, ${size.toLocaleString('en-US')} addresses.`+(split?` Split into eight /${x+3} blocks of ${(size/8).toLocaleString('en-US')} each.`:'')+(net===0xC8171000&&x===20?' This is the book’s Fly-By-Night-ISP block.':'');
};
inp.oninput=draw;sp.onclick=()=>{split=!split;draw();};
document.querySelectorAll('.chapter-text [data-sb]').forEach(b=>b.onclick=()=>{inp.value=b.dataset.sb;split=b.dataset.sb.endsWith('/20');draw();});draw();
}

/* Figure 7: DHCP */
drawSeq('c4-dhcp',{w:680,h:222,
 lanes:[{id:'c',x:140,label:'arriving client'},{id:'s',x:530,label:'DHCP server 223.1.2.5'}],
 msgs:[{f:'c',t:'s',y:72,label:'discover: 0.0.0.0:68 → 255.255.255.255:67, ID 654'},{f:'s',t:'c',y:114,label:'offer: yiaddr 223.1.2.4, ID 654, lifetime 3600 s',r:1},
  {f:'c',t:'s',y:156,label:'request: yiaddr 223.1.2.4, ID 655'},{f:'s',t:'c',y:198,label:'ACK: yiaddr 223.1.2.4, ID 655, lifetime 3600 s',r:1}]});

/* Figure 8: NAT */
{
drawDiagram('c4-nat',{w:680,h:262,
 groups:[{x:10,y:10,w:300,h:140,label:'home network 10.0.0.0/24'}],
 nodes:[{id:'h',x:90,y:90,h:44,label:'host\n10.0.0.1'},{id:'n',x:330,y:90,h:44,label:'NAT router\n138.76.29.7',hl:1},{id:'s',x:590,y:90,h:44,label:'web server\n128.119.40.186'}],
 edges:[{from:'h',fs:'r',to:'n',ts:'l',fo:-10,tO:-10,label:'S 10.0.0.1:3345'},{from:'n',fs:'r',to:'s',ts:'l',fo:-10,tO:-10,r:1,label:'S 138.76.29.7:5001'},
  {from:'s',fs:'l',to:'n',ts:'r',fo:10,tO:10,r:1,ls:'b',label:'D 138.76.29.7:5001'},{from:'n',fs:'l',to:'h',ts:'r',fo:10,tO:10,ls:'b',label:'D 10.0.0.1:3345'}]});
const sv=document.getElementById('c4-nat');
let o=svgTxt(340,176,'NAT translation table','nl');
o+=`<rect class="nd ce k" x="160" y="186" width="180" height="28"/><rect class="nd ce k" x="340" y="186" width="180" height="28"/>`+`<text class="cv w" x="250" y="205" text-anchor="middle">WAN side</text><text class="cv w" x="430" y="205" text-anchor="middle">LAN side</text>`;
o+=`<rect class="nd ce h" x="160" y="214" width="180" height="30"/><rect class="nd ce" x="340" y="214" width="180" height="30"/>`+`<text class="cv" x="250" y="234" text-anchor="middle">138.76.29.7, 5001</text><text class="cv" x="430" y="234" text-anchor="middle">10.0.0.1, 3345</text>`;
sv.insertAdjacentHTML('beforeend',o);
}
}
