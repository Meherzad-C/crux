import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

const gx=[10,305,600],roles=[['leader','follower','follower'],['follower','leader','follower'],['follower','follower','leader']];
const nodes=[];
gx.forEach((x,g)=>[0,1,2].forEach(p=>nodes.push({id:`n${g}p${p}`,x:x+50+p*95,y:110,w:87,h:50,label:`P${p+1}\n${roles[g][p]}`,hl:roles[g][p]==='leader'?1:0})));
diagram('dg61',{w:900,h:190,
  groups:gx.map((x,i)=>({x,y:30,w:290,h:140,label:`Node ${i+1}`})),
  nodes,edges:[],
  notes:[{x:450,y:16,text:'each partition: one leader, two followers on other nodes'}]
});
diagram('dg62',{w:900,h:300,
  groups:[{x:10,y:16,w:430,h:270,label:'Local index (by document)'},{x:460,y:16,w:430,h:270,label:'Global index (by term)'}],
  nodes:[
    {id:'c1',kind:'actor',x:225,y:72,label:'color = red ?',ls:'r'},
    {id:'p0',x:120,y:212,w:150,h:64,label:'Partition 0\ncars 0–499\nred → 191, 306'},
    {id:'p1',x:330,y:212,w:150,h:64,label:'Partition 1\ncars 500–999\nred → 768'},
    {id:'c2',kind:'actor',x:675,y:72,label:'color = red ?',ls:'r'},
    {id:'i0',x:570,y:212,h:52,label:'Index a – r\nred → 191, 306, 768',hl:1},
    {id:'i1',x:785,y:212,h:52,label:'Index s – z\nsilver → 515, …'}],
  edges:[
    {from:'c1',to:'p0',fs:'b',fo:-8,ts:'t',mid:140,r:1,seg:1,label:'scatter …',ls:'b'},
    {from:'c1',to:'p1',fs:'b',fo:8,ts:'t',mid:140,r:1,seg:1,label:'… gather',ls:'b'},
    {from:'c2',to:'i0',fs:'b',ts:'t',mid:140,seg:1,label:'one partition',ls:'b'}],
  notes:[{x:675,y:272,text:'but one car write may update several index partitions'}]
});
diagram('dg63',{w:900,h:300,
  groups:[{x:10,y:16,w:290,h:270,label:'1 · Any node forwards'},{x:305,y:16,w:290,h:270,label:'2 · Routing tier'},{x:600,y:16,w:290,h:270,label:'3 · Partition-aware client'}],
  nodes:[
    {id:'a',kind:'actor',x:90,y:80,label:'client',ls:'r'},
    {id:'a1',x:90,y:236,w:90,h:40,label:'Node A'},
    {id:'a2',x:225,y:236,w:90,h:40,label:'Node B',hl:1},
    {id:'b',kind:'actor',x:450,y:72,label:'client',ls:'r'},
    {id:'bt',x:450,y:150,w:150,h:40,label:'Routing tier'},
    {id:'b1',x:385,y:240,w:90,h:40,label:'Node A'},
    {id:'b2',x:515,y:240,w:90,h:40,label:'Node B',hl:1},
    {id:'c',kind:'actor',x:680,y:80,label:'client + map',ls:'r'},
    {id:'c1',x:680,y:236,w:90,h:40,label:'Node A'},
    {id:'c2',x:810,y:236,w:90,h:40,label:'Node B',hl:1}],
  edges:[
    {from:'a',to:'a1',fs:'b',ts:'t',label:'any node'},
    {from:'a1',to:'a2',fs:'r',ts:'l',r:1,label:'forward'},
    {from:'b',to:'bt',fs:'b',ts:'t'},
    {from:'bt',to:'b2',fs:'b',fo:30,ts:'t',r:1,label:'forward'},
    {from:'c',to:'c2',fs:'b',ts:'t',mid:150,r:1,seg:1,label:'direct'}]
});

/* ---- Rebalancing simulator ---- */
const $=id=>document.getElementById(id);
const K=160,P=64;
const h=i=>(Math.imul(i+1,2654435761)>>>0);
const assignFor=N=>{
  let a=Array.from({length:P},(_,p)=>p%3);
  for(let n=3;n<N;n++){
    const cnt=Array(n+1).fill(0);a.forEach(x=>cnt[x]++);
    const target=Math.floor(P/(n+1));
    for(let t=0;t<target;t++){
      let big=0;for(let j=1;j<n;j++)if(cnt[j]>cnt[big])big=j;
      const p=a.findIndex(x=>x===big);a[p]=n;cnt[big]--;cnt[n]++;
    }
  }
  return a;
};
let N=4,mode='mod';
const color=n=>`hsl(${(n*67+200)%360} 55% 52%)`;
const draw=()=>{
  $('rbFrom').textContent=N;$('rbTo').textContent=N+1;
  const aB=assignFor(N),aA=assignFor(N+1);
  const own={mod:(i,n)=>h(i)%n,fix:(i,n)=>(n===N?aB:aA)[h(i)%P]};
  const moved=m=>{let c=0;for(let i=0;i<K;i++)if(own[m](i,N)!==own[m](i,N+1))c++;return c;};
  const mm=moved('mod'),mf=moved('fix');
  $('rbBars').innerHTML=[['mod','hash mod N',mm],['fix','64 fixed partitions',mf]].map(([k,l,v])=>`<div class="qb${k===mode?' on':''}"><span>${l}</span><i data-width="${v/K*100}%"></i><b>${Math.round(v/K*100)}% moved</b></div>`).join('');
  for (const item of $('rbBars').querySelectorAll('i')) item.style.width = item.dataset.width;
  $('rbGrid').innerHTML=Array.from({length:K},(_,i)=>{const a=own[mode](i,N+1),b=own[mode](i,N);return `<span class="rk${a!==b?' mv':''}" data-color="${color(a)}"></span>`;}).join('');
  for (const item of $('rbGrid').querySelectorAll('.rk')) item.style.backgroundColor = item.dataset.color;
  $('rbMod').setAttribute('aria-pressed',mode==='mod');$('rbFix').setAttribute('aria-pressed',mode==='fix');
  $('rbMinus').disabled=N<=3;$('rbPlus').disabled=N>=10;
};
$('rbMinus').addEventListener('click',()=>{if(N>3){N--;draw();}});
$('rbPlus').addEventListener('click',()=>{if(N<10){N++;draw();}});
$('rbMod').addEventListener('click',()=>{mode='mod';draw();});
$('rbFix').addEventListener('click',()=>{mode='fix';draw();});
draw();
