import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

const ys=[80,165,250];
diagram('dg101',{w:900,h:320,
  notes:[{x:80,y:28,text:'HDFS input'},{x:250,y:28,text:'map (near the data)'},{x:450,y:28,text:'shuffle'},{x:650,y:28,text:'reduce'},{x:820,y:28,text:'HDFS output'}],
  nodes:[
    ...ys.map((y,i)=>({id:'b'+i,kind:'store',x:80,y,w:110,h:30,label:`input block ${i+1}`})),
    ...ys.map((y,i)=>({id:'m'+i,x:250,y,w:110,h:40,label:`mapper ${i+1}`})),
    {id:'sh',x:450,y:165,w:150,h:230,label:'Shuffle\npartition by\nhash(key),\nsort, merge',hl:1},
    ...ys.map((y,i)=>({id:'r'+i,x:650,y,w:110,h:40,label:`reducer ${i+1}`})),
    ...ys.map((y,i)=>({id:'o'+i,kind:'store',x:820,y,w:110,h:30,label:`output part ${i+1}`}))],
  edges:[
    ...ys.map((y,i)=>({from:'b'+i,to:'m'+i,fs:'r',ts:'l'})),
    ...ys.map((y,i)=>({from:'m'+i,to:'sh',fs:'r',ts:'l',tO:y-165})),
    ...ys.map((y,i)=>({from:'sh',to:'r'+i,fs:'r',fo:y-165,ts:'l',r:1})),
    ...ys.map((y,i)=>({from:'r'+i,to:'o'+i,fs:'r',ts:'l'}))]
});
diagram('dg102',{w:940,h:300,
  nodes:[
    {id:'ev',kind:'store',x:90,y:80,w:150,h:36,label:'Activity events'},
    {id:'us',kind:'store',x:90,y:220,w:150,h:36,label:'User database'},
    {id:'m1',x:330,y:80,h:40,label:'mapper: key = user ID'},
    {id:'m2',x:330,y:220,h:40,label:'mapper: key = user ID'},
    {id:'rd',x:640,y:150,h:80,label:'reducer for user 104\n1 · date of birth: 1989\n2 · event: /a.html\n3 · event: /b.html',hl:1},
    {id:'out',kind:'store',x:850,y:150,w:150,h:36,label:'URL → viewer age'}],
  edges:[
    {from:'ev',to:'m1',fs:'r',ts:'l'},
    {from:'us',to:'m2',fs:'r',ts:'l'},
    {from:'m1',to:'rd',fs:'r',ts:'l',tO:-16,mid:480,r:1},
    {from:'m2',to:'rd',fs:'r',ts:'l',tO:16,mid:480,r:1},
    {from:'rd',to:'out',fs:'r',ts:'l'}],
  notes:[{x:330,y:116,text:'emits (104, event)'},{x:330,y:256,text:'emits (104, born 1989)'},{x:640,y:212,text:'secondary sort: profile first'}]
});

/* ---- Join strategy picker ---- */
const $=id=>document.getElementById(id);
const J={
  merge:['Map-side merge join','Both inputs are already partitioned and sorted by the join key, so each mapper simply merges its two matching partitions in order, like a reducer would, with no shuffle and no memory limit. It usually means an earlier job prepared the data this way.','Output keeps the layout of the inputs.'],
  part:['Partitioned hash join','Both inputs are split the same way, so mapper <i>k</i> loads only partition <i>k</i> of the smaller side into a hash table and scans partition <i>k</i> of the larger side. No sorting, no shuffle. Hive calls it a bucketed map join.','Output is partitioned like the large input.'],
  bcast:['Broadcast hash join','Every mapper loads the whole small input into an in-memory hash table and streams its block of the large input past it. No sorting, no shuffle: the small dataset is "broadcast" to every partition.','Output follows the large input’s file blocks.'],
  sort:['Reduce-side sort-merge join','No assumptions needed. Mappers tag every record with the join key, and the shuffle partitions, sorts and delivers matching records to the same reducer call. It always works, but it pays for sorting and copying everything over the network.','Output is partitioned and sorted by the join key.']
};
const upd=()=>{
  const s=$('jpSmall').checked,p=$('jpPart').checked;
  $('jpSort').disabled=!p;if(!p)$('jpSort').checked=false;
  const o=$('jpSort').checked;
  const k=p&&o?'merge':p?'part':s?'bcast':'sort';
  $('jpName').textContent=J[k][0];$('jpWhy').innerHTML=J[k][1];$('jpOut').textContent=J[k][2];
};
['jpSmall','jpPart','jpSort'].forEach(id=>$(id).addEventListener('change',upd));
upd();
