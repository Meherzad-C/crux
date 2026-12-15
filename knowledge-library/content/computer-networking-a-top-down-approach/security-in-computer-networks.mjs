import { cellRow, drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Chapter 8 figures */
{
/* Figure 1: Alice, Bob, Trudy */
drawDiagram('c8-trudy',{w:680,h:236,
 nodes:[{id:'a',x:56,y:80,kind:'actor',label:'Alice'},{id:'s',x:190,y:80,h:40,label:'secure sender'},{id:'c',x:340,y:80,h:34,kind:'ext',label:'channel'},
  {id:'r',x:488,y:80,h:44,label:'secure\nreceiver'},{id:'b',x:624,y:80,kind:'actor',label:'Bob'},{id:'t',x:340,y:184,kind:'actor',label:'Trudy',ls:'r'}],
 edges:[{from:'a',fs:'r',to:'s',ts:'l'},{from:'s',fs:'r',to:'c',ts:'l'},{from:'c',fs:'r',to:'r',ts:'l'},{from:'r',fs:'r',to:'b',ts:'l'},
  {from:'t',fs:'t',to:'c',ts:'b',r:1,ls:'r',label:'eavesdrop, insert, delete, modify'}],
 notes:[{x:340,y:30,text:'data and control messages'}]});

/* Figure 2: block cipher, ECB vs CBC */
{
const K={'000':'110','001':'111','010':'101','011':'100','100':'011','101':'010','110':'000','111':'001'};
const xr=(a,b)=>a.split('').map((c,i)=>c===b[i]?'0':'1').join('');
const pi=document.getElementById('c8-cp'),ii=document.getElementById('c8-civ');let mode='cbc',last=['010010010','001'];
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-cm]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cm===mode?'true':'false'));
  const p=pi.value.replace(/\s/g,''),iv=ii.value.trim(),ok=/^([01]{3}){1,6}$/.test(p)&&/^[01]{3}$/.test(iv);if(ok)last=[p,iv];
  const [P,IV]=last,M=P.match(/.{3}/g);let prev=IV;const X=[],C=[];
  M.forEach(m=>{const x=mode==='cbc'?xr(m,prev):m;const c=K[x];X.push(x);C.push(c);prev=c;});
  const x0=230,cw=66;let o='';
  const row=(y,lab,vals,cls,lc)=>{o+=svgTxt(14,y+22,lab,lc||'el','start');o+=cellRow(x0,y,vals,{w:cw,h:32,idx:false,mono:true,cls:typeof cls==='function'?cls:()=>cls});};
  row(20,'plaintext blocks m(i)',M,'');
  if(mode==='cbc'){o+=svgTxt(14,88,'IV c(0) = '+IV,'el b','start');row(96,'m(i) ⊕ c(i − 1)',X,'b');}
  const yc=mode==='cbc'?150:76;
  const dup=v=>C.filter(c=>c===v).length>1;
  row(yc,'ciphertext c(i)',C,v=>dup(v)?'h':'k','nl');
  if(C.some(dup))o+=svgTxt(x0,yc+52,'red: repeated ciphertext blocks leak that the plaintext repeats','el r','start');
  const ym=yc+70;o+=svgTxt(14,ym+20,'the cipher (book’s table)','el','start');
  o+=cellRow(x0,ym,Object.keys(K),{w:52,h:24,idx:false,mono:true,cls:()=>'g'});o+=cellRow(x0,ym+26,Object.values(K),{w:52,h:24,idx:false,mono:true,cls:()=>''});
  const sv=document.getElementById('c8-cbc');sv.setAttribute('viewBox','0 0 680 '+(ym+60));sv.innerHTML=o;
  document.getElementById('c8-clog').textContent=(ok?'':'Plaintext must be 1–6 blocks of three bits and the IV three bits; showing the last valid values. ')+`${mode==='cbc'?'CBC with IV '+IV:'Block by block'}: ${M.join(' ')} → ${C.join(' ')}.`+(P==='010010010'&&mode==='ecb'?' The book’s result: 101 101 101.':P==='010010010'&&IV==='001'&&mode==='cbc'?' The book’s result: 100 000 101.':'');
};
pi.oninput=draw;ii.oninput=draw;document.querySelectorAll('.chapter-text [data-cm]').forEach(b=>b.onclick=()=>{mode=b.dataset.cm;draw();});draw();
}

/* Figure 3: RSA */
{
const ip=document.getElementById('c8-rp'),iq=document.getElementById('c8-rq'),ie=document.getElementById('c8-re'),im=document.getElementById('c8-rm');
const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const inv=(e,z)=>{let [a,b,x0,x1]=[e,z,1,0];while(b){const q=Math.floor(a/b);[a,b]=[b,a-q*b];[x0,x1]=[x1,x0-q*x1];}return ((x0%z)+z)%z;};
const pw=(b,e,m)=>{let r=1n,B=BigInt(b)%BigInt(m),E=BigInt(e);const M=BigInt(m);while(E>0n){if(E&1n)r=r*B%M;B=B*B%M;E>>=1n;}return r;};
let last={p:5,q:7,e:5,msg:'love'};
const draw=()=>{
  const p=+ip.value,q=+iq.value,e=+ie.value,msg=im.value.toLowerCase().replace(/[^a-z]/g,'').slice(0,8);
  let err='';const z=(p-1)*(q-1),n=p*q;
  if(!isP(p)||!isP(q)||p===q)err='p and q must be different primes.';else if(n<27)err='n must exceed 26 so every letter (1–26) fits.';else if(e<=1||e>=n||gcd(e,z)!==1)err=`e must be less than n and share no factor with z = ${z}.`;else if(!msg)err='Type a message of letters.';
  if(!err)last={p,q,e,msg};const L=last,N=L.p*L.q,Z=(L.p-1)*(L.q-1),D=inv(L.e,Z);
  let o=svgTxt(14,24,`n = ${L.p} × ${L.q} = ${N}    z = (${L.p} − 1)(${L.q} − 1) = ${Z}    public key (n, e) = (${N}, ${L.e})`,'nl','start');
  o+=svgTxt(14,46,`private d = ${D}, because ${L.e} × ${D} = ${L.e*D} = ${Math.floor(L.e*D/Z)} × ${Z} + 1`,'nl r','start');
  const cols=[['letter',14],['m',80],['m^e',140],['c = m^e mod n',300],['c^d mod n',470],['letter',590]];
  cols.forEach(([h,x])=>o+=svgTxt(x,80,h,'el b','start'));
  L.msg.split('').forEach((ch,i)=>{const m=ch.charCodeAt(0)-96,y=106+i*24,me=(BigInt(m)**BigInt(L.e)).toString(),c=pw(m,L.e,N),back=Number(pw(c,D,N));
    const show=me.length<=14?me:me.slice(0,6)+'… ('+me.length+' digits)';
    [[ch,14],[m,80],[show,140],[String(c),300],[back,470],[String.fromCharCode(96+back),590]].forEach(([v,x],j)=>o+=svgTxt(x,y,v,j===3?'el r':'el','start'));});
  const sv=document.getElementById('c8-rsa');sv.setAttribute('viewBox','0 0 680 '+(120+L.msg.length*24));sv.innerHTML=o;
  const cs=L.msg.split('').map(ch=>String(pw(ch.charCodeAt(0)-96,L.e,N)));
  document.getElementById('c8-rlog').textContent=(err?err+' Showing the last valid values. ':'')+`“${L.msg}” encrypts to ${cs.join(', ')} and decrypts back.`+(L.p===5&&L.q===7&&L.e===5&&L.msg==='love'?' This is the book’s example: 17, 15, 22, 10.':'');
};
[ip,iq,ie,im].forEach(x=>x.oninput=draw);document.getElementById('c8-rbook').onclick=()=>{ip.value=5;iq.value=7;ie.value=5;im.value='love';draw();};draw();
}

/* Figure 4: digital signature */
drawDiagram('c8-sig',{w:680,h:282,
 nodes:[{id:'m',x:80,y:64,h:44,label:'long\nmessage m'},{id:'h',x:236,y:64,h:40,label:'hash H'},{id:'k',x:412,y:64,h:44,label:'encrypt with\nBob’s private key'},
  {id:'p',x:600,y:64,h:44,label:'send m +\nsignature'},
  {id:'h2',x:236,y:194,h:40,label:'hash H'},{id:'u',x:412,y:194,h:44,label:'decrypt with\nBob’s public key'},{id:'c',x:600,y:194,h:40,label:'equal?',hl:1}],
 edges:[{from:'m',fs:'r',to:'h',ts:'l'},{from:'h',fs:'r',to:'k',ts:'l',label:'H(m)'},{from:'k',fs:'r',to:'p',ts:'l'},
  {from:'p',fs:'b',to:'u',ts:'t',r:1,label:'signature',seg:1,mid:128},{from:'m',fs:'b',to:'h2',ts:'l',label:'m (in clear)',ls:'l'},
  {from:'u',fs:'r',to:'c',ts:'l',label:'digest'},{from:'h2',fs:'b',to:'c',ts:'b',mid:252,label:'H(m) recomputed'}],
 notes:[{x:14,y:24,text:'Bob signs',a:'start'},{x:14,y:274,text:'Alice verifies',a:'start'}]});

/* Figure 5: authentication protocols */
{
const V={
 '1':{m:[['A','B','“I am Alice”']],t:[['T','B','“I am Alice”',1]],v:'Broken: anyone can just claim to be Alice.'},
 '2':{m:[['A','B','“I am Alice”, from Alice’s IP address']],t:[['T','B','“I am Alice”, spoofed source IP',1]],v:'Broken: IP source addresses are easy to forge (IP spoofing).'},
 '3':{m:[['A','B','“I am Alice” + password']],mk:'sniffs password',t:[['T','B','“I am Alice” + stolen password',1]],v:'Broken: Trudy sniffs the password and reuses it.'},
 '31':{m:[['A','B','“I am Alice” + encrypted password']],mk:'records it',t:[['T','B','replays the encrypted password',1]],v:'Broken: a playback attack. Bob can’t tell a recording from a live Alice.'},
 '4':{m:[['A','B','“I am Alice”'],['B','A','nonce R (fresh, never reused)'],['A','B','K_A-B(R), encrypted with shared key']],mk:'records it',t:[['T','B','replays last session’s K_A-B(R′)',1]],v:'Works: Bob’s nonce is new, so an old reply doesn’t match. Trudy also can’t encrypt R without the key.'}};
let k='4';
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-ap]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.ap===k?'true':'false'));
  const P=V[k],msgs=[];let y=72;P.m.forEach(([f,t,l])=>{msgs.push({f,t,y,label:l});y+=40;});
  const marks=P.mk?[{lane:'T',y:y-6,text:P.mk}]:[];if(P.mk)y+=34;
  P.t.forEach(([f,t,l])=>{msgs.push({f,t,y,label:l,r:1});y+=40;});
  drawSeq('c8-ap',{w:680,h:y+36,lanes:[{id:'A',x:110,label:'Alice'},{id:'B',x:340,label:'Bob'},{id:'T',x:580,label:'Trudy'}],msgs,marks,
    notes:[{x:340,y:y+18,text:P.v,r:k!=='4'}]});
  document.getElementById('c8-aplog').textContent=`ap${k==='31'?'3.1':k+'.0'}: ${P.v}`;
};
document.querySelectorAll('.chapter-text [data-ap]').forEach(b=>b.onclick=()=>{k=b.dataset.ap;draw();});draw();
}

/* Figure 6: TLS handshake */
drawSeq('c8-tls',{w:680,h:322,
 lanes:[{id:'c',x:120,label:'client (Bob)'},{id:'s',x:560,label:'server (Alice)'}],
 msgs:[{f:'c',t:'s',y:72,label:'algorithms I support + client nonce'},{f:'s',t:'c',y:110,label:'chosen algorithms + certificate + server nonce'},
  {f:'c',t:'s',y:148,label:'pre-master secret, encrypted with server’s public key',r:1},
  {f:'c',t:'s',y:226,label:'HMAC of all handshake messages'},{f:'s',t:'c',y:262,label:'HMAC of all handshake messages'},
  {f:'c',t:'s',y:300,label:'records: encrypt(data + HMAC over data and seq #)',r:1}],
 marks:[{lane:'c',y:188,text:'derive MS, 4 keys'},{lane:'s',y:188,text:'derive MS, 4 keys'}]});

/* Figure 7: IPsec datagram */
{
const F=[['new IP header',110,'g'],['ESP header',96,'b'],['original IP datagram',176,'h'],['ESP trailer',104,'h'],['ESP MAC',84,'b']];
let o='',x=60;const X=[];F.forEach(([l,w,c])=>{X.push(x);o+=`<rect class="nd ce ${c}" x="${x}" y="110" width="${w}" height="44"/>`+svgTxt(x+w/2,137,l,'nl');x+=w;});
const br=(x1,x2,y,l,c)=>{o+=`<path class="e${c?' r':''}" d="M${x1},${y+10}V${y}H${x2}V${y+10}" fill="none"/>`+svgTxt((x1+x2)/2,y-6,l,c?'el r':'el');};
br(X[2],X[3]+104,86,'encrypted',1);br(X[1],X[3]+104,50,'the “enchilada”: authenticated by the ESP MAC');
o+=svgTxt(X[0]+55,180,'200.168.1.100 →','ix')+svgTxt(X[0]+55,196,'193.68.2.23, proto 50','ix');
o+=svgTxt(X[1]+48,180,'SPI, seq #','ix');
o+=svgTxt(X[2]+88,180,'172.16.1.17 →','ix')+svgTxt(X[2]+88,196,'172.16.2.48 (hidden)','ix');
o+=svgTxt(X[3]+52,180,'padding, pad len,','ix')+svgTxt(X[3]+52,196,'next header','ix');
o+=svgTxt(340,236,'Internet routers see only the outer header: R1 to R2, protocol 50','el');
const sv=document.getElementById('c8-ipsec');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
}

/* Figure 8: firewall ACL */
{
const IN=a=>a.startsWith('222.22.');
const R=[{a:'allow',s:'in',d:'out',p:'TCP',sp:'>1023',dp:'80',f:'any'},{a:'allow',s:'out',d:'in',p:'TCP',sp:'80',dp:'>1023',f:'ACK',ck:1},
 {a:'allow',s:'in',d:'out',p:'UDP',sp:'>1023',dp:'53',f:'—'},{a:'allow',s:'out',d:'in',p:'UDP',sp:'53',dp:'>1023',f:'—',ck:1},{a:'deny',s:'all',d:'all',p:'all',sp:'all',dp:'all',f:'all'}];
const PK=[{s:'222.22.1.7',d:'37.96.87.123',p:'TCP',sp:12699,dp:80,ack:0,conn:0},{s:'37.96.87.123',d:'222.22.1.7',p:'TCP',sp:80,dp:12699,ack:1,conn:1},
 {s:'150.23.23.155',d:'222.22.1.7',p:'TCP',sp:80,dp:12543,ack:1,conn:0},{s:'150.23.23.155',d:'222.22.1.7',p:'TCP',sp:1035,dp:80,ack:0,conn:0},
 {s:'222.22.1.7',d:'68.87.71.226',p:'UDP',sp:5555,dp:53,ack:0,conn:0},{s:'93.184.216.34',d:'222.22.1.7',p:'UDP',sp:7070,dp:7070,ack:0,conn:0}];
let st=0;const sel=document.getElementById('c8-fp');
const pm=(rule,v)=>rule==='all'||(rule==='>1023'?v>1023:+rule===v);
const am=(r,a)=>r==='all'||(r==='in'?IN(a):!IN(a));
const draw=()=>{
  document.querySelectorAll('.chapter-text [data-fs]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.fs===st?'true':'false'));
  const P=PK[+sel.value];let hit=-1,why='';
  R.forEach((r,i)=>{if(hit>=0)return;const m=am(r.s,P.s)&&am(r.d,P.d)&&(r.p==='all'||r.p===P.p)&&pm(r.sp,P.sp)&&pm(r.dp,P.dp)&&(r.f!=='ACK'||P.ack);
    if(m&&st&&r.ck&&!P.conn){why=`rule ${i+1} matches the headers, but the connection table has no such connection, so it is skipped`;return;}
    if(m)hit=i;});
  let o=svgTxt(14,24,`packet: ${P.p} ${P.s}:${P.sp} → ${P.d}:${P.dp}`+(P.p==='TCP'?`, ACK = ${P.ack}`:''),'nl','start');
  if(st)o+=svgTxt(14,46,'connection table: '+(P.conn?'this connection was opened from inside':'no matching connection'),P.conn?'el':'el r','start');
  const C=[['#',14],['action',40],['source',100],['dest',180],['proto',260],['src port',320],['dst port',400],['flag',480],['check conn.',548]];
  C.forEach(([h,x])=>o+=svgTxt(x,80,h,'el b','start'));
  R.forEach((r,i)=>{const y=92+i*30;if(i===hit)o+=`<rect class="nd ce ${r.a==='allow'?'b':'h'}" x="8" y="${y}" width="664" height="26" rx="4"/>`;
    const nm=v=>v==='in'?'222.22/16':v==='out'?'outside':v;
    [[i+1,14],[r.a,40],[nm(r.s),100],[nm(r.d),180],[r.p,260],[r.sp,320],[r.dp,400],[r.f,480],[st&&r.ck?'yes':'—',548]].forEach(([v,x])=>o+=svgTxt(x,y+18,v,i===hit?'nl':'el','start'));});
  const ok=hit>=0&&R[hit].a==='allow';
  o+=svgTxt(14,262,`verdict: ${ok?'ALLOW':'DENY'} (rule ${hit+1})`,ok?'nl b':'nl r','start');
  const sv=document.getElementById('c8-fw');sv.setAttribute('viewBox','0 0 680 276');sv.innerHTML=o;
  document.getElementById('c8-flog').textContent=`${st?'Stateful':'Stateless'} filter: ${ok?'allowed':'denied'} by rule ${hit+1}.`+(why?` (${why}.)`:'')+(+sel.value===2&&!st?' This crafted packet gets in: the weakness stateful filters fix.':'');
};
sel.onchange=draw;document.querySelectorAll('.chapter-text [data-fs]').forEach(b=>b.onclick=()=>{st=+b.dataset.fs;draw();});draw();
}
}
