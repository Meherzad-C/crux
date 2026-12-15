import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

diagram('dg41',{w:860,h:330,
  groups:[{x:16,y:30,w:320,h:290,label:"Writer's schema"},{x:524,y:30,w:320,h:290,label:"Reader's schema"}],
  nodes:[
    {id:'w1',x:176,y:90,h:40,label:'userName : string'},
    {id:'w2',x:176,y:160,h:40,label:'favoriteNumber : long'},
    {id:'w3',x:176,y:230,h:40,label:'photoUrl : string'},
    {id:'r1',x:684,y:90,h:40,label:'favoriteNumber : long'},
    {id:'r2',x:684,y:160,h:40,label:'userName : string'},
    {id:'r3',x:684,y:290,h:40,label:'interests : array'},
    {id:'ig',kind:'ext',x:430,y:230,h:36,label:'ignored'},
    {id:'df',kind:'ext',x:430,y:290,h:36,label:'default: [ ]'}],
  edges:[
    {from:'w1',to:'r2',fs:'r',ts:'l',mid:400},
    {from:'w2',to:'r1',fs:'r',ts:'l',mid:460},
    {from:'w3',to:'ig',fs:'r',ts:'l'},
    {from:'df',to:'r3',fs:'r',ts:'l',r:1,label:'filled in'}],
  notes:[{x:430,y:60,text:'matched by field name, in any order'}]
});
diagram('dg42',{w:860,h:350,
  notes:[{x:40,y:30,text:'Through a database',a:'start'},{x:40,y:140,text:'Through a service (REST / RPC)',a:'start'},{x:40,y:244,text:'Through a message broker',a:'start'}],
  nodes:[
    {id:'a',x:140,y:70,h:40,label:'Process A (v2)'},
    {id:'db',kind:'store',x:430,y:70,w:140,h:34,label:'Database'},
    {id:'b',x:720,y:70,h:40,label:'Process B (v1)'},
    {id:'cl',x:140,y:180,h:40,label:'Client'},
    {id:'sv',x:720,y:180,h:40,label:'Server (service API)'},
    {id:'p',x:140,y:290,h:40,label:'Producer'},
    {id:'mb',x:430,y:290,h:40,label:'Message broker',hl:1},
    {id:'c1',x:720,y:266,h:36,label:'Consumer 1'},
    {id:'c2',x:720,y:318,h:36,label:'Consumer 2'}],
  edges:[
    {from:'a',to:'db',fs:'r',ts:'l',label:'encode, write'},
    {from:'db',to:'b',fs:'r',ts:'l',label:'read, decode later'},
    {from:'cl',to:'sv',fs:'r',fo:-8,ts:'l',tO:-8,label:'request'},
    {from:'sv',to:'cl',fs:'l',fo:8,ts:'r',tO:8,label:'response',ls:'b'},
    {from:'p',to:'mb',fs:'r',ts:'l',label:'publish'},
    {from:'mb',to:'c1',fs:'r',ts:'l',mid:590,r:1,seg:2,label:'deliver'},
    {from:'mb',to:'c2',fs:'r',ts:'l',mid:590,r:1}]
});
diagram('dg43',{w:920,h:150,
  nodes:[
    {id:'v2',x:100,y:70,h:40,label:'New code (v2)'},
    {id:'s1',kind:'store',x:330,y:70,w:150,h:34,label:'name + photo'},
    {id:'v1',x:570,y:70,h:48,label:'Old code (v1)\nobject: name only'},
    {id:'s2',kind:'store',x:810,y:70,w:150,h:34,label:'name only',hl:1}],
  edges:[
    {from:'v2',to:'s1',fs:'r',ts:'l',label:'writes'},
    {from:'s1',to:'v1',fs:'r',ts:'l',label:'reads'},
    {from:'v1',to:'s2',fs:'r',ts:'l',r:1,label:'writes back'}],
  notes:[{x:810,y:132,text:'photo silently lost',r:1}]
});

/* ---- Encoding size explorer ---- */
const $=id=>document.getElementById(id);
const te=new TextEncoder();
const blen=s=>te.encode(s).length;
const vsz=u=>{let n=1;while(u>=128){u=Math.floor(u/128);n++;}return n;};
const zz=n=>n>=0?2*n:-2*n-1;
const S=(k,t,n)=>({k,t,n});
const enc={
  json:r=>[S('val','JSON text',blen(JSON.stringify({userName:r.name,favoriteNumber:r.num,interests:r.ints})))],
  msgpack:r=>{
    const sh=l=>l<=31?1:l<=255?2:l<=65535?3:5;
    const str=(s,k)=>{const l=blen(s);return k?[S('name',`"${s}"`,sh(l)+l)]:[S('len','len',sh(l)),S('val',`"${s}"`,l)];};
    const int=v=>v===null?1:(v>=0?(v<=127?1:v<=255?2:v<=65535?3:v<=4294967295?5:9):(v>=-32?1:v>=-128?2:v>=-32768?3:v>=-2147483648?5:9));
    const a=r.ints.length;
    return [S('ctl','map, 3 fields',1),...str('userName',1),...str(r.name),...str('favoriteNumber',1),S('val',r.num===null?'nil':String(r.num),int(r.num)),...str('interests',1),S('len',`array(${a})`,a<=15?1:3),...r.ints.flatMap(s=>str(s))];
  },
  thrift:r=>{
    const out=[S('tag','tag 1 · string',1),S('len','len',vsz(blen(r.name))),S('val',`"${r.name}"`,blen(r.name))];
    if(r.num!==null)out.push(S('tag','tag 2 · i64',1),S('val',String(r.num),vsz(zz(r.num))));
    if(r.ints.length){const a=r.ints.length;out.push(S('tag','tag 3 · list',1),S('len',`${a} × string`,a<=14?1:1+vsz(a)));r.ints.forEach(s=>out.push(S('len','len',vsz(blen(s))),S('val',`"${s}"`,blen(s))));}
    out.push(S('ctl','stop',1));return out;
  },
  proto:r=>{
    const out=[S('tag','tag 1 · string',1),S('len','len',vsz(blen(r.name))),S('val',`"${r.name}"`,blen(r.name))];
    if(r.num!==null)out.push(S('tag','tag 2 · varint',1),S('val',String(r.num),r.num<0?10:vsz(r.num)));
    r.ints.forEach(s=>out.push(S('tag','tag 3 · string',1),S('len','len',vsz(blen(s))),S('val',`"${s}"`,blen(s))));
    return out;
  },
  avro:r=>{
    const out=[S('len','len',vsz(zz(blen(r.name)))),S('val',`"${r.name}"`,blen(r.name))];
    out.push(S('ctl',r.num===null?'union: null':'union: long',1));
    if(r.num!==null)out.push(S('val',String(r.num),vsz(zz(r.num))));
    const a=r.ints.length;
    if(a){out.push(S('len',`block of ${a}`,vsz(zz(a))));r.ints.forEach(s=>out.push(S('len','len',vsz(zz(blen(s)))),S('val',`"${s}"`,blen(s))));}
    out.push(S('ctl','end of array',1));return out;
  }
};
const labels={json:'JSON (minified)',msgpack:'MessagePack',thrift:'Thrift Compact',proto:'Protocol Buffers',avro:'Avro'};
let tab='proto';
const read=()=>{
  const n=$('encNum').value.trim(),p=n===''?null:parseInt(n,10);
  return {name:$('encName').value,num:Number.isFinite(p)?p:null,ints:$('encInt').value.split(',').map(s=>s.trim()).filter(Boolean)};
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const render=()=>{
  const r=read(),sizes={};
  Object.keys(enc).forEach(k=>sizes[k]=enc[k](r).reduce((a,s)=>a+s.n,0));
  const mx=Math.max(...Object.values(sizes));
  $('encBars').innerHTML=Object.keys(enc).map(k=>`<div class="qb${k===tab?' on':''}"><span>${labels[k]}</span><i data-width="${sizes[k]/mx*100}%"></i><b>${sizes[k]} B</b></div>`).join('');
  for (const item of $('encBars').querySelectorAll('i')) item.style.width = item.dataset.width;
  const segs=enc[tab](r);
  $('encBytes').innerHTML=segs.map(s=>`<span class="byte k-${s.k}" data-grow="${s.n}"><em>${esc(s.t)}</em><small>${s.n} B</small></span>`).join('');
  for (const item of $('encBytes').querySelectorAll('.byte')) item.style.flexGrow = item.dataset.grow;
  ['msgpack','thrift','proto','avro'].forEach(k=>$('encT-'+k).setAttribute('aria-pressed',k===tab));
};
['encName','encNum','encInt'].forEach(id=>$(id).addEventListener('input',render));
['msgpack','thrift','proto','avro'].forEach(k=>$('encT-'+k).addEventListener('click',()=>{tab=k;render();}));
$('encBook').addEventListener('click',()=>{$('encName').value='Martin';$('encNum').value='1337';$('encInt').value='daydreaming, hacking';render();});
render();
