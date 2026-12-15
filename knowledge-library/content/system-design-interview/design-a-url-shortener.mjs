import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

const AL='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
/* Figure 1: base-62 long division */
const idI=document.getElementById('c8-id');
const bdraw=()=>{
  const v=idI.value.trim(),svg=document.getElementById('c8-div'),o=[];
  if(!/^\d{1,18}$/.test(v)){svg.setAttribute('viewBox','0 0 720 60');svg.innerHTML=svgTxt(360,34,'Enter a whole number (up to 18 digits)','el r');document.getElementById('c8-blog').textContent='';return;}
  let n=BigInt(v);const steps=[];if(n===0n)steps.push([0n,0n]);while(n>0n){steps.push([n,n%62n]);n=n/62n;}
  const H=56+steps.length*30+20;svg.setAttribute('viewBox',`0 0 720 ${H}`);
  o.push(svgTxt(40,28,'divide by 62','nl','start'));o.push(svgTxt(330,28,'remainder','nl','start'));o.push(svgTxt(470,28,'base-62 digit','nl','start'));
  steps.forEach(([q,r],i)=>{const y=58+i*30;o.push(svgTxt(40,y,`62 ) ${q.toLocaleString()}`,'el','start'));o.push(svgTxt(330,y,String(r),'el','start'));o.push(svgTxt(470,y,AL[Number(r)],'nl r','start'));});
  o.push(svgTxt(470,58+steps.length*30+6,'↑ read upward','el m','start'));
  svg.innerHTML=o.join('');
  const code=steps.map(s=>AL[Number(s[1])]).reverse().join('');
  document.getElementById('c8-blog').innerHTML=`Short code: <b>${code}</b> (${code.length} character${code.length>1?'s':''}) → <code>https://tinyurl.com/${code}</code>`;
};
idI.addEventListener('input',bdraw);
document.querySelectorAll('#c8-b62 [data-ex]').forEach(b=>b.addEventListener('click',()=>{idI.value=b.dataset.ex;bdraw();}));
bdraw();

/* Figure 2: 301 vs 302 */
const rdraw=k=>{
  const p=k==='301';
  drawSeq('c8-rsvg',{w:740,h:300,
    lanes:[{id:'b',label:'browser',x:110},{id:'s',label:'URL shortener',x:380},{id:'l',label:'long URL server',x:640}],
    msgs:[{f:'b',t:'s',y:80,label:'1st click: GET /zn9edcu'},{f:'s',t:'b',y:110,label:p?'301 + long URL (cached)':'302 + long URL'},{f:'b',t:'l',y:146,label:'GET long URL'},
      p?{f:'b',t:'l',y:206,label:'2nd click: straight to long URL',r:1}:{f:'b',t:'s',y:196,label:'2nd click: GET /zn9edcu',r:1},
      ...(p?[]:[{f:'s',t:'b',y:226,label:'302 + long URL'},{f:'b',t:'l',y:258,label:'GET long URL'}])],
    notes:[{x:380,y:290,text:p?'less load on the shortener, but it never sees the 2nd click':'every click is counted, at the cost of more load',c:'m'}]});
  document.querySelectorAll('#c8-redir [data-rd]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rd===k)));
};
document.querySelectorAll('#c8-redir [data-rd]').forEach(b=>b.addEventListener('click',()=>rdraw(b.dataset.rd)));
rdraw('301');

/* Figure 3: hash + collision resolution with real CRC32 */
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
const crc32=s=>{const b=new TextEncoder().encode(s);let c=0xFFFFFFFF;for(const x of b)c=CT[(c^x)&255]^(c>>>8);return ((c^0xFFFFFFFF)>>>0).toString(16).padStart(8,'0');};
const db=new Map();const SALT='#retry';
const hdraw=trace=>{
  drawDiagram('c8-hsvg',{w:760,h:250,
    nodes:[{id:'in',label:'long URL',x:90,y:60,h:36},{id:'h',label:'CRC32, keep\nfirst 7 chars',x:290,y:60,h:48},{id:'q',label:'code already\nin database?',x:500,y:60,h:48,hl:trace&&trace.length>1?1:0},
           {id:'s',kind:'store',label:'save to database',x:500,y:190,h:30},{id:'r',label:'append a string\nto the URL',x:290,y:190,h:48,hl:trace&&trace.length>1?1:0}],
    edges:[{from:'in',fs:'r',to:'h',ts:'l'},{from:'h',fs:'r',to:'q',ts:'l'},{from:'q',fs:'b',to:'s',ts:'t',label:'no'},{from:'q',fs:'b',fo:-40,to:'r',ts:'r',label:'yes',ls:'l',seg:0,r:1},{from:'r',fs:'l',to:'in',ts:'b',label:'retry',seg:0,r:1}]});
};
const hlog=document.getElementById('c8-hlog');
document.getElementById('c8-hgo').addEventListener('click',()=>{
  let url=document.getElementById('c8-url').value.trim()||'https://example.com';const orig=url,trace=[];let code;
  for(let i=0;i<20;i++){const h=crc32(url);code=h.slice(0,7);trace.push(`try ${i+1}: CRC32("${url.length>50?url.slice(0,47)+'…':url}") = ${h} → ${code}${db.has(code)?'  taken!':'  free'}`);if(!db.has(code))break;url+=SALT;}
  db.set(code,orig);hlog.textContent=trace.join('\n')+`\n\nsaved: ${code} → ${orig}\ncodes in database: ${db.size}`;hdraw(trace);});
document.getElementById('c8-hreset').addEventListener('click',()=>{db.clear();hlog.textContent='Database emptied.';hdraw(null);});
hdraw(null);hlog.textContent=`CRC32 of the book's URL: ${crc32('https://en.wikipedia.org/wiki/Systems_design')} (book: 5cb54054). Press Shorten twice to force a collision.`;

/* Figure 4: shortening flow */
drawDiagram('c8-short',{w:760,h:330,
  nodes:[{id:'a',label:'1. input: long URL',x:100,y:50,h:36},{id:'b',label:'2. long URL\nalready in DB?',x:340,y:50,h:48,hl:1},{id:'c',label:'3. return its\nshort URL',x:600,y:50,h:48},
         {id:'d',label:'4. generate a new ID',x:340,y:150,h:36},{id:'e',label:'5. convert ID to base 62',x:340,y:220,h:36},{id:'f',kind:'store',label:'6. save id, shortURL, longURL',x:340,y:296,h:30}],
  edges:[{from:'a',fs:'r',to:'b',ts:'l'},{from:'b',fs:'r',to:'c',ts:'l',label:'yes'},{from:'b',fs:'b',to:'d',ts:'t',label:'no'},{from:'d',fs:'b',to:'e',ts:'t'},{from:'e',fs:'b',to:'f',ts:'t'}],
  notes:[{x:560,y:150,text:'from the unique ID generator',c:'m',a:'start'},{x:560,y:220,text:'e.g. 2009215674938 → zn9edcu',c:'m',a:'start'}]});

/* Figure 5: redirect flow */
drawDiagram('c8-red',{w:760,h:260,
  nodes:[{id:'u',kind:'actor',label:'user',ls:'b',x:80,y:70},{id:'lb',label:'Load balancer',x:280,y:70,h:36},{id:'w',label:'Web servers',x:480,y:70,h:36},
         {id:'c',kind:'store',label:'Cache',x:660,y:70,w:100,h:30,hl:1},{id:'d',kind:'store',label:'Database',x:480,y:200,h:30}],
  edges:[{from:'u',fs:'r',to:'lb',ts:'l'},{from:'lb',fs:'r',to:'w',ts:'l'},{from:'w',fs:'r',to:'c',ts:'l',label:'1. hit?'},{from:'w',fs:'b',to:'d',ts:'t',label:'2. on a miss',ls:'r'}],
  notes:[{x:20,y:132,text:'clicks tinyurl.com/zn9edcu',c:'m',a:'start'},{x:660,y:200,text:'not in DB either:',c:'m'},{x:660,y:218,text:'likely an invalid link',c:'m'}]});
