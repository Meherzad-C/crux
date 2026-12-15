import { cellRow, drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 7 figures */
{
/* Figure 1: LTE architecture */
drawDiagram('c7-lte',{w:680,h:256,
 nodes:[{id:'d',x:60,y:176,h:44,label:'mobile\ndevice'},{id:'b',x:200,y:176,h:40,label:'base station'},{id:'s',x:360,y:176,h:44,label:'serving\ngateway'},
  {id:'p',x:510,y:176,h:44,label:'PDN\ngateway'},{id:'i',x:628,y:176,h:34,kind:'ext',label:'Internet'},
  {id:'m',x:300,y:58,h:36,label:'MME',w:80,hl:1},{id:'h',x:500,y:58,h:36,label:'HSS',w:80,hl:1}],
 edges:[{from:'d',fs:'r',to:'b',ts:'l',na:1,label:'radio'},{from:'b',fs:'r',to:'s',ts:'l',r:1,na:1,label:'tunnel'},{from:'s',fs:'r',to:'p',ts:'l',r:1,na:1,label:'tunnel'},
  {from:'p',fs:'r',to:'i',ts:'l',na:1},{from:'b',fs:'t',to:'m',ts:'l',label:'attach'},{from:'m',fs:'r',to:'h',ts:'l',na:1,label:'authenticate'},
  {from:'m',fs:'b',to:'s',ts:'t',label:'set up tunnels',ls:'l'}],
 notes:[{x:340,y:232,text:'red: data plane (tunnelled IP datagrams) · black: control plane (MME, HSS never carry data)'}]});

/* Figure 2: BER vs SNR */
{
const erfc=z=>{const t=1/(1+0.5*z);return t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));};
const Q=x=>x<=0?0.5:0.5*erfc(x/Math.SQRT2);
const M=[['BPSK, 1 Mbps',11,1,'b'],['QAM16, 4 Mbps',0,4,'r'],['QAM256, 8 Mbps',-8,8,'k']];
const ber=(m,s)=>Math.max(1e-12,Q(0.392*(s-6.73+m[1])));
const ss=document.getElementById('c7-snr'),sb=document.getElementById('c7-ber');
const draw=()=>{
  const s=+ss.value,th=+sb.value;document.getElementById('c7-snrv').textContent=s+' dB';
  const X0=70,W=560,Y0=256,H=200,X=v=>X0+v/30*W,Y=b=>Y0-(-Math.log10(b))/10*H;
  let o=`<line class="gr" x1="${X0}" y1="${Y0}" x2="${X0+W}" y2="${Y0}"/><line class="gr" x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0-H}"/>`;
  for(let e=0;e<=10;e+=2)o+=svgTxt(X0-6,Y(Math.pow(10,-e))+4,e?`10⁻${String(e).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`:'1','ix','end');
  for(let v=0;v<=30;v+=5)o+=svgTxt(X(v),Y0+16,v,'ix');
  o+=`<line class="e r" x1="${X0}" y1="${Y(Math.pow(10,-th))}" x2="${X0+W}" y2="${Y(Math.pow(10,-th))}" stroke-dasharray="4 4" opacity=".7"/>`;
  o+=`<line class="e" x1="${X(s)}" y1="${Y0}" x2="${X(s)}" y2="${Y0-H}" stroke-dasharray="3 4" opacity=".6"/>`;
  const ok=M.filter(m=>ber(m,s)<=Math.pow(10,-th)),best=ok.sort((a,b)=>b[2]-a[2])[0];
  M.forEach((m,i)=>{let d='';for(let v=0;v<=30;v+=0.5){d+=(v?'L':'M')+X(v).toFixed(1)+','+Y(ber(m,v)).toFixed(1);}
    const st=m[3]==='b'?'data-appearance="blue-series"':m[3]==='k'?'':'';o+=`<path class="e ${m[3]==='r'?'r':''}" ${st} d="${d}"${best===m?' stroke-width="3"':''}/>`;
    o+=`<circle class="${m[3]==='b'?'fb':m[3]==='r'?'fr':'fk'}" cx="${X(s)}" cy="${Y(ber(m,s))}" r="${best===m?6:4}"/>`;
    o+=svgTxt(X0+8+i*190,18,'— '+m[0],m[3]==='b'?'el b':m[3]==='r'?'el r':'el','start');});
  o+=svgTxt(X0+W,Y0+34,'SNR (dB) →','ix','end')+svgTxt(X0+6,40,'bit error rate (log scale)','ix','start');
  const sv=document.getElementById('c7-bers');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  const f=b=>b<=1e-12?'below 10⁻¹²':b.toExponential(1);
  document.getElementById('c7-blog').textContent=`At ${s} dB: ${M.map(m=>m[0].split(',')[0]+' '+f(ber(m,s))).join(', ')}. `+(best?`Fastest acceptable: ${best[0]}.`:'Nothing meets the target: lower your ambitions or wait for a better signal.')+(s===10?' (The book: BPSK below 10⁻⁷, QAM16 about 10⁻¹.)':s===20?' (The book: QAM16 about 10⁻⁷.)':'');
};
ss.oninput=draw;sb.onchange=draw;draw();
}

/* Figure 3: CDMA */
{
const c1=[1,1,1,-1,1,-1,-1,-1],c2=[1,-1,1,1,1,-1,1,1],d1=[1,-1],d2=[1,1];let on2=true,use2=false;
const b2=document.getElementById('c7-c2'),bd=document.getElementById('c7-cd');
const enc=(d,c)=>d.flatMap(b=>c.map(x=>b*x));
const draw=()=>{
  b2.setAttribute('aria-pressed',on2?'true':'false');bd.setAttribute('aria-pressed',use2?'true':'false');
  const Z1=enc(d1,c1),Z2=enc(d2,c2),ch=Z1.map((v,i)=>v+(on2?Z2[i]:0)),code=use2?c2:c1,pr=ch.map((v,i)=>v*code[i%8]);
  const rec=[0,1].map(k=>pr.slice(k*8,k*8+8).reduce((a,b)=>a+b,0)/8);
  const x0=196,cw=29,f=v=>v>0?'+'+v:v===0?'0':'−'+(-v),cls=v=>v>0?'b':v<0?'':'x';let o='',y=26;
  const row=(lab,vals,lc,idx)=>{o+=svgTxt(14,y+18,lab,lc||'el','start');o+=cellRow(x0,y,vals.map(f),{w:cw,h:26,idx:idx||false,cls:(v,i)=>cls(vals[i])});y+=34;};
  o+=svgTxt(x0+4*cw,16,'bit 1','ix')+svgTxt(x0+12*cw,16,'bit 2','ix');
  o+=`<line class="gr" x1="${x0+8*cw}" y1="20" x2="${x0+8*cw}" y2="330"/>`;
  row(`sender 1 sends ${d1.map(f).join(', ')}`,Z1);
  if(on2)row(`sender 2 sends ${d2.map(f).join(', ')}`,Z2);else{o+=svgTxt(14,y+18,'sender 2 silent','el','start');y+=34;}
  row('channel carries the sum',ch,'nl');
  row(`× ${use2?'sender 2':'sender 1'}’s code`,code.concat(code));
  row('products',pr);
  o+=svgTxt(14,y+18,'average over each bit','nl r','start');
  rec.forEach((r,k)=>o+=svgTxt(x0+(k*8+4)*cw,y+18,r===0?'0 (no signal)':f(r),'nl r'));y+=34;
  const sv=document.getElementById('c7-cdma');sv.setAttribute('viewBox','0 0 680 '+y);sv.innerHTML=o;
  document.getElementById('c7-clog').textContent=`Decoding with ${use2?'sender 2':'sender 1'}’s code recovers ${rec.map(r=>r===0?'0':f(r)).join(', ')}.`+(use2&&!on2?' Sender 2 is silent, so its code finds nothing: sender 1’s signal cancels out.':use2?' That is sender 2’s data, despite sender 1 transmitting at the same time.':on2?' That is sender 1’s data, despite sender 2 transmitting at the same time.':'');
};
b2.onclick=()=>{on2=!on2;draw();};bd.onclick=()=>{use2=!use2;draw();};draw();
}

/* Figure 4: RTS/CTS */
drawSeq('c7-rts',{w:680,h:246,
 lanes:[{id:'a',x:120,label:'H1'},{id:'p',x:340,label:'access point'},{id:'b',x:560,label:'H2'}],
 msgs:[{f:'a',t:'p',y:72,label:'RTS (reserve for DATA + ACK)'},{f:'p',t:'a',y:112,label:'CTS'},{f:'p',t:'b',y:112,label:'CTS (heard by H2 too)'},
  {f:'a',t:'p',y:156,label:'DATA (long frame)',r:1},{f:'p',t:'a',y:198,label:'ACK'},{f:'p',t:'b',y:198,label:'ACK'}],
 marks:[{lane:'b',y:156,text:'defers',r:1}],
 notes:[{x:340,y:236,text:'H1 and H2 are out of each other’s range, but both reach the access point'}]});

/* Figure 5: 802.11 addressing */
{
let dir='down';
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-fd]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.fd===dir?'true':'false'));
  const dn=dir==='down';
  drawDiagram('c7-addr',{w:680,h:290,
   nodes:[{id:'r',x:90,y:56,h:40,label:'router R1'},{id:'a',x:340,y:56,h:40,w:70,label:'AP'},{id:'h',x:590,y:56,h:40,w:70,label:'H1'}],
   edges:dn?[{from:'r',fs:'r',to:'a',ts:'l',label:'Ethernet'},{from:'a',fs:'r',to:'h',ts:'l',r:1,label:'802.11 (wireless)'}]
     :[{from:'h',fs:'l',to:'a',ts:'r',r:1,label:'802.11 (wireless)'},{from:'a',fs:'l',to:'r',ts:'r',label:'Ethernet'}]});
  const sv=document.getElementById('c7-addr');let o='';const x0=230;
  const eth=[[dn?'H1':'R1','destination'],[dn?'R1':'H1','source']],wl=[[dn?'H1':'AP','address 1'],[dn?'AP':'H1','address 2'],['R1','address 3']];
  const block=(y,lab,F,c)=>{o+=svgTxt(14,y+22,lab,'nl','start');o+=cellRow(x0,y,F.map(f=>'MAC of '+f[0]),{w:140,h:34,idx:F.map(f=>f[1]),cls:(v,i)=>c&&i===2?'h':c?'b':''});};
  const first=dn?[130,'Ethernet frame (R1 → AP)',eth,false]:[130,'802.11 frame (H1 → AP)',wl,true],second=dn?[210,'802.11 frame (AP → H1)',wl,true]:[210,'Ethernet frame (AP → R1)',eth,false];
  block(...first);block(...second);
  o+=svgTxt(x0,276,'address 3 (red) carries the router interface’s MAC across the wireless hop','el r','start');
  sv.insertAdjacentHTML('beforeend',o);
  document.getElementById('c7-alog').textContent=dn?'R1 ARPs for H1 and sends an ordinary Ethernet frame. The AP converts it: address 1 = H1 (receiver), address 2 = AP (transmitter), address 3 = R1, so H1 knows which router sent it.':'H1 addresses its 802.11 frame to the AP (address 1), from itself (address 2), with R1 in address 3. The AP builds an Ethernet frame from H1 to R1, taking the destination from address 3.';
};
document.querySelectorAll('.chapter-text [data-fd]').forEach(b=>b.onclick=()=>{dir=b.dataset.fd;draw();});draw();
}

/* Figure 6: indirect vs direct routing */
{
let rt='ind';
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-rt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.rt===rt?'true':'false'));
  const ind=rt==='ind';
  drawDiagram('c7-mob',{w:680,h:316,
   groups:[{x:170,y:14,w:270,h:120,label:'home network'},{x:450,y:150,w:220,h:136,label:'visited network'}],
   nodes:[{id:'c',x:80,y:212,h:40,label:'correspondent'},{id:'s',x:236,y:86,h:36,w:70,label:'HSS'},{id:'g',x:366,y:86,h:36,label:'home gateway'},
     {id:'v',x:520,y:236,h:44,label:'visited\ngateway'},{id:'m',x:630,y:236,kind:'actor',label:'mobile'}],
   edges:ind?[{from:'c',fs:'r',to:'g',ts:'b',r:1,label:'1 to permanent address'},{from:'g',fs:'l',to:'s',ts:'r',na:1,label:'lookup'},
       {from:'g',fs:'r',to:'v',ts:'t',r:1,label:'2 tunnel',seg:0},{from:'v',fs:'r',to:'m',ts:'l',r:1,label:'3'}]
     :[{from:'c',fs:'t',to:'s',ts:'l',label:'1, 2 ask the HSS'},{from:'c',fs:'r',to:'v',ts:'l',r:1,label:'3 tunnel straight to visited network',mid:400},{from:'v',fs:'r',to:'m',ts:'l',r:1,label:'4'}],
   notes:[{x:340,y:304,text:ind?'a triangle: every datagram detours through the home network':'shorter path, but the correspondent must learn of every later move',r:1}]});
  document.getElementById('c7-mlog').textContent=ind?'Indirect: the correspondent just sends to the permanent address. The home gateway, after checking the HSS, tunnels the datagram to the visited gateway, which delivers it. Used by 4G LTE and Mobile IP.':'Direct: the correspondent first asks the HSS which network the mobile is visiting, then tunnels straight there. No triangle, but it needs a location protocol and a way to follow later moves.';
};
document.querySelectorAll('.chapter-text [data-rt]').forEach(b=>b.onclick=()=>{rt=b.dataset.rt;draw();});draw();
}

/* Figure 7: handover */
drawSeq('c7-ho',{w:680,h:302,
 lanes:[{id:'m',x:60,label:'mobile'},{id:'s',x:200,label:'source BS'},{id:'t',x:340,label:'target BS'},{id:'e',x:480,label:'MME'},{id:'g',x:612,label:'S-GW'}],
 msgs:[{f:'s',t:'t',y:70,label:'1 handover request'},{f:'t',t:'s',y:100,label:'2 request ACK'},{f:'s',t:'m',y:130,label:'3 switch to target'},
  {f:'s',t:'t',y:160,label:'4 forward datagrams',r:1},{f:'t',t:'e',y:190,label:'5 path switch'},{f:'e',t:'g',y:220,label:'5 move tunnel'},
  {f:'t',t:'s',y:250,label:'6 release'},{f:'t',t:'m',y:280,label:'7 deliver datagrams',r:1}]});
}
