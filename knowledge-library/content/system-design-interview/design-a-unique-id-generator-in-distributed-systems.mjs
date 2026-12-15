import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: Snowflake generator and decoder */
const EPOCH=1288834974657n;let lastMs=-1n,seq=0n,cur=null;
const dcI=document.getElementById('c7-dc'),mcI=document.getElementById('c7-mc'),out=document.getElementById('c7-out');
const clamp=v=>BigInt(Math.max(0,Math.min(31,Math.floor(+v||0))));
const make=()=>{const now=BigInt(Date.now());if(now===lastMs){seq=(seq+1n)&4095n;}else{seq=0n;lastMs=now;}
  return ((now-EPOCH)<<22n)|(clamp(dcI.value)<<17n)|(clamp(mcI.value)<<12n)|seq;};
const parts=id=>({ts:(id>>22n)&((1n<<41n)-1n),dc:(id>>17n)&31n,mc:(id>>12n)&31n,sq:id&4095n,sign:(id>>63n)&1n});
const F=[['sign',1,'var(--muted)'],['timestamp',41,'var(--olive)'],['data centre',5,'var(--blue)'],['machine',5,'light-dark(#b07d12,#e5b44d)'],['sequence',12,'var(--red)']];
const draw=(id,list)=>{
  const svg=document.getElementById('c7-bits'),o=[],bits=id.toString(2).padStart(64,'0'),W=720,X0=12,BW=(W-24)/64;
  svg.setAttribute('viewBox',`0 0 ${W} 150`);
  let pos=0;F.forEach(([n,len,col])=>{const x=X0+pos*BW;
    for(let i=0;i<len;i++){o.push(`<rect x="${x+i*BW+0.5}" y="44" width="${BW-1}" height="24" rx="2" fill="${col}" opacity="${bits[pos+i]==='1'?1:0.25}"/>`);}
    o.push(`<path d="M${x+1},76v6H${x+len*BW-1}v-6" fill="none" stroke="${col}" stroke-width="1.5"/>`);
    if(len>=5)o.push(svgTxt(x+len*BW/2,98,`${n}`,'el'));if(len>=5)o.push(svgTxt(x+len*BW/2,114,`${len} bits`,'el m'));
    pos+=len;});
  o.push(svgTxt(X0,30,'bit 63','el m','start'));o.push(svgTxt(W-12,30,'bit 0','el m','end'));o.push(svgTxt(X0+2,134,'sign: 1 bit, always 0','el m','start'));
  o.push(svgTxt(W/2,30,'filled squares are 1s','el m'));
  svg.innerHTML=o.join('');
  const p=parts(id),date=new Date(Number(p.ts+EPOCH));
  out.textContent=(list?list.map(x=>x.toString()).join('\n')+'\n\n':'')+
`ID           ${id.toString()}
timestamp    ${p.ts} ms after epoch  →  ${date.toISOString().replace('T',' ').replace('Z',' UTC')}
data centre  ${p.dc}
machine      ${p.mc}
sequence     ${p.sq}`;
};
document.getElementById('c7-gen').addEventListener('click',()=>{cur=make();draw(cur);});
document.getElementById('c7-burst').addEventListener('click',()=>{const L=[];const t=BigInt(Date.now());for(let i=0;i<5;i++){if(t===lastMs)seq=(seq+1n)&4095n;else{seq=0n;lastMs=t;}
  L.push(((t-EPOCH)<<22n)|(clamp(dcI.value)<<17n)|(clamp(mcI.value)<<12n)|seq);}cur=L[L.length-1];draw(cur,L);});
document.getElementById('c7-dec').addEventListener('click',()=>{const v=document.getElementById('c7-in').value.trim();
  if(!/^\d{1,20}$/.test(v)){out.textContent='Enter a positive whole number (up to 20 digits).';return;}
  const id=BigInt(v);if(id>=(1n<<63n)){out.textContent='That needs more than 63 bits: the sign bit would be 1.';return;}draw(id);});
cur=make();draw(cur);

/* Figure 2: the three rejected designs */
drawDiagram('c7-alts',{w:760,h:300,
  groups:[{x:12,y:14,w:240,h:272,label:'Multi-master'},{x:262,y:14,w:240,h:272,label:'UUID'},{x:512,y:14,w:236,h:272,label:'Ticket server'}],
  nodes:[
    {id:'w1',label:'Web servers',x:132,y:80,h:34},{id:'d1',kind:'store',label:'DB 1',x:80,y:200,w:80,h:30},{id:'d2',kind:'store',label:'DB 2',x:184,y:200,w:80,h:30},
    {id:'a',label:'Web server\n+ ID gen',x:322,y:110,h:46},{id:'b',label:'Web server\n+ ID gen',x:442,y:110,h:46},
    {id:'w3',label:'Web servers',x:630,y:80,h:34},{id:'t',kind:'store',label:'Ticket server',x:630,y:200,h:30,hl:1}],
  edges:[{from:'w1',fs:'b',fo:-30,to:'d1',ts:'t'},{from:'w1',fs:'b',fo:30,to:'d2',ts:'t'},{from:'w3',fs:'b',to:'t',ts:'t',label:'next ID?'}],
  notes:[{x:80,y:250,text:'1, 3, 5…',c:'m'},{x:184,y:250,text:'2, 4, 6…',c:'m'},{x:382,y:190,text:'each makes its own',c:'m'},{x:382,y:208,text:'128-bit IDs',c:'m'},
         {x:630,y:252,text:'single point of failure',r:1}]
});
