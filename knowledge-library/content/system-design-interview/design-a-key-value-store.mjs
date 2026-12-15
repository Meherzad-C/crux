import { drawDiagram, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: quorum explorer (worst-case ordering) */
const nI=document.getElementById('c6-n'),wI=document.getElementById('c6-w'),rI=document.getElementById('c6-r');
const BASE=[8,14,22,35,60];
const qdraw=()=>{
  const N=+nI.value;wI.max=N;rI.max=N;if(+wI.value>N)wI.value=N;if(+rI.value>N)rI.value=N;
  const W=+wI.value,R=+rI.value;['n','w','r'].forEach(k=>document.getElementById('c6-'+k+'v').textContent=document.getElementById('c6-'+k).value);
  const wl=BASE.slice(0,N),rl=wl.slice().reverse();
  const ws=new Set([...Array(N).keys()].slice(0,W)),rs=new Set([...Array(N).keys()].slice(N-R));
  const nodes=[{id:'c',kind:'actor',label:'client',ls:'r',x:70,y:50},{id:'co',label:'Coordinator',x:360,y:50,h:36}],E=[{from:'c',fs:'r',to:'co',ts:'l'}];
  const sp=Math.min(140,640/N),x0=360-sp*(N-1)/2;
  for(let i=0;i<N;i++){const both=ws.has(i)&&rs.has(i);
    nodes.push({id:'n'+i,label:`n${i+1}\nwrite ${wl[i]} ms\nread ${rl[i]} ms`,x:x0+i*sp,y:200,w:Math.min(120,sp-12),h:62,hl:both?1:0});
    E.push({from:'co',fs:'b',to:'n'+i,ts:'t',tO:0,r:both?1:0});}
  const notes=[];for(let i=0;i<N;i++){const t=[ws.has(i)?'W':'',rs.has(i)?'R':''].filter(Boolean).join(' + ');if(t)notes.push({x:x0+i*sp,y:254,text:t,r:ws.has(i)&&rs.has(i)?1:0,c:ws.has(i)?'b':'m'});}
  drawDiagram('c6-qsvg',{w:760,h:270,nodes,edges:E,notes});
  const strong=W+R>N,ov=[...ws].filter(i=>rs.has(i)).length;
  document.getElementById('c6-qlog').innerHTML=`Write waits for the ${W} fastest acknowledgement${W>1?'s':''} (<b>${wl[W-1]} ms</b>); read waits for ${R} repl${R>1?'ies':'y'} (<b>${rl[R-1]} ms</b>). `+
    (strong?`W + R = ${W+R} &gt; N = ${N}: the sets must overlap (${ov} replica${ov>1?'s':''} here), so <b>every read sees the latest write</b>.`
    :`W + R = ${W+R} ≤ N = ${N}: in this worst case the read reaches only replicas the write hadn't confirmed, so it <b>may return stale data</b>.`);
};
[nI,wI,rI].forEach(i=>i.addEventListener('input',qdraw));
document.querySelectorAll('#c6-q [data-pre]').forEach(b=>b.addEventListener('click',()=>{const N=+nI.value;const [w,r]=b.dataset.pre.split(',');wI.value=w==='N'?N:w;rI.value=r==='N'?N:r;qdraw();}));
qdraw();

/* Figure 2: CAP */
{
  const svg=document.getElementById('c6-capfig'),o=[];svg.setAttribute('viewBox','0 0 760 280');
  const P={C:[170,40],A:[60,230],P:[280,230]};
  const edge=(a,b,lab,bad,off)=>{const [x1,y1]=P[a],[x2,y2]=P[b];o.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--${bad?'muted':'ink'})" stroke-width="2" ${bad?'stroke-dasharray="6 5"':''}/>`);
    o.push(svgTxt((x1+x2)/2+off[0],(y1+y2)/2+off[1],lab,bad?'el m':'nl'));};
  edge('C','A','CA (not in practice)',1,[-58,0]);edge('C','P','CP',0,[26,0]);edge('A','P','AP',0,[0,22]);
  [['C','Consistency',[0,-12]],['A','Availability',[0,26]],['P','Partition\ntolerance',[0,32]]].forEach(([k,t,d])=>{const [x,y]=P[k];o.push(`<circle class="fo" cx="${x}" cy="${y}" r="9"/>`);});
  o.push(svgTxt(170,24,'Consistency','nl'));o.push(svgTxt(60,262,'Availability','nl'));o.push(svgTxt(280,262,'Partition tolerance','nl'));
  const n=(x,y,t,hl)=>{o.push(`<rect class="nd${hl?' hl':''}" x="${x-40}" y="${y-18}" width="80" height="36" rx="6"/>`);o.push(svgTxt(x,y+4.5,t,'nl'));};
  n(470,80,'n1');n(650,80,'n2');n(560,220,'n3',1);
  o.push(`<line x1="510" y1="80" x2="610" y2="80" stroke="var(--ink)" stroke-width="1.5"/>`);
  o.push(`<line x1="490" y1="98" x2="540" y2="202" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="5 4"/><line x1="630" y1="98" x2="580" y2="202" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="5 4"/>`);
  o.push(`<path d="M455,150 L665,150" stroke="var(--red)" stroke-width="3"/>`);o.push(svgTxt(560,140,'network partition','el r'));
  o.push(svgTxt(560,264,'CP: block writes to n1, n2.  AP: keep serving, sync n3 later','el m'));
  svg.innerHTML=o.join('');
}

/* Figure 3: replication on the ring, and hinted handoff */
const rdraw=st=>{
  const svg=document.getElementById('c6-ring'),o=[],cx=230,cy=160,R=110,D=Math.PI/180;svg.setAttribute('viewBox','0 0 760 320');
  const pol=(r,a)=>[cx+r*Math.sin(a*D),cy-r*Math.cos(a*D)];
  o.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`);
  const reps=st==='ok'?[1,2,3]:[1,3,4];
  for(let i=0;i<8;i++){const a=i*45,[x,y]=pol(R,a),down=st==='down'&&i===2,rep=reps.includes(i);
    o.push(`<circle cx="${x}" cy="${y}" r="10" class="${down?'fg':rep?'fr':'fo'}"/>`);const [lx,ly]=pol(R+28,a);o.push(svgTxt(lx,ly+4,'s'+i+(down?' (down)':''),down?'el m':rep?'nl r':'nl'));}
  const [kx,ky]=pol(R,22);o.push(`<circle cx="${kx}" cy="${ky}" r="5" class="fb"/>`);const [kl,kly]=pol(R-26,22);o.push(svgTxt(kl,kly+4,'key0','el b'));
  const lines=st==='ok'?['key0 → first 3 distinct servers clockwise:','s1, s2, s3 hold the copies']:['s2 is down: the sloppy quorum takes the','next healthy servers: s1, s3, s4','s4 keeps s2\'s copy with a hint and','hands it back when s2 recovers'];
  lines.forEach((t,i)=>o.push(svgTxt(420,120+i*22,t,i===0?'nl':'el','start')));
  svg.innerHTML=o.join('');
  document.querySelectorAll('#c6-ringfig [data-rs]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rs===st)));
};
document.querySelectorAll('#c6-ringfig [data-rs]').forEach(b=>b.addEventListener('click',()=>rdraw(b.dataset.rs)));
rdraw('ok');

/* Figure 4: vector clocks */
const VS=[
 {log:'Press <b>Next write</b> to follow the book\'s example.'},
 {show:['d1'],log:'A client writes D1 through server Sx. Sx has no entry yet, so the clock is <b>[Sx, 1]</b>.'},
 {show:['d1','d2'],log:'A client reads D1, changes it and writes D2, again through Sx: <b>[Sx, 2]</b>. D2 descends from D1, so it replaces it.'},
 {show:['d1','d2','d3'],log:'A client reads D2 and writes D3 through Sy: <b>[Sx, 2], [Sy, 1]</b>.'},
 {show:['d1','d2','d3','d4'],log:'Another client also read D2 and writes D4 through Sz: <b>[Sx, 2], [Sz, 1]</b>.'},
 {show:['d1','d2','d3','d4'],conf:1,log:'A reader gets both D3 and D4. Neither clock is ≥ the other in every entry (D3 has Sy, D4 has Sz): <b>a conflict</b>. The client must reconcile them.'},
 {show:['d1','d2','d3','d4','d5'],log:'The client merges them and writes D5 through Sx: <b>[Sx, 3], [Sy, 1], [Sz, 1]</b>, which dominates both D3 and D4.'}];
let vi=0;
const vdraw=()=>{const S=VS[vi],sh=new Set(S.show||[]);
  const all=[['d1','D1\n[Sx, 1]',80,150],['d2','D2\n[Sx, 2]',230,150],['d3','D3\n[Sx, 2] [Sy, 1]',420,70],['d4','D4\n[Sx, 2] [Sz, 1]',420,230],['d5','D5\n[Sx, 3] [Sy, 1] [Sz, 1]',630,150]];
  const nodes=all.filter(a=>sh.has(a[0])).map(([id,l,x,y])=>({id,label:l,x,y,h:46,hl:S.conf&&(id==='d3'||id==='d4')?1:0}));
  const E=[['d1','d2','Sx'],['d2','d3','Sy'],['d2','d4','Sz'],['d3','d5','Sx'],['d4','d5','Sx']].filter(([a,b])=>sh.has(a)&&sh.has(b)).map(([a,b,l])=>({from:a,fs:'r',to:b,ts:'l',label:b==='d5'?'':'via '+l,seg:a==='d2'?2:undefined}));
  drawDiagram('c6-vcsvg',{w:760,h:290,nodes,edges:E,notes:[...(S.conf?[{x:420,y:156,text:'conflict',r:1}]:[]),...(sh.has('d5')?[{x:630,y:194,text:'written via Sx',c:'m'}]:[])]});
  document.getElementById('c6-vlog').innerHTML=S.log;document.getElementById('c6-vstep').textContent=`Step ${vi} of ${VS.length-1}`;
  document.getElementById('c6-vnext').disabled=vi===VS.length-1;};
document.getElementById('c6-vnext').addEventListener('click',()=>{if(vi<VS.length-1){vi++;vdraw();}});
document.getElementById('c6-vreset').addEventListener('click',()=>{vi=0;vdraw();});
vdraw();

/* Figure 5: gossip */
{
  const svg=document.getElementById('c6-gossip'),o=[arrowDefs('c6-gossip')];svg.setAttribute('viewBox','0 0 760 300');
  o.push(`<rect class="nd" x="20" y="40" width="330" height="236" rx="8"/>`);o.push(svgTxt(36,64,'s0\'s membership list','nl','start'));
  const rows=[['member','heartbeat','last updated'],['0','10,232','12:00:01'],['1','10,224','12:00:10'],['2','9,908','11:58:02'],['3','10,301','12:00:05'],['4','10,190','12:00:08']];
  rows.forEach((r,i)=>{const y=94+i*26,stale=i===3;r.forEach((c,j)=>o.push(svgTxt(40+j*100,y,c,i===0?'nl':stale?'el r':'el','start')));});
  o.push(svgTxt(185,262,'member 2: heartbeat stuck for minutes','el r'));
  const tgt=[['s1',560,60],['s3',560,140],['s5',560,220]];
  tgt.forEach(([n,x,y])=>{o.push(`<rect class="nd" x="${x-40}" y="${y-16}" width="80" height="32" rx="6"/>`);o.push(svgTxt(x,y+4.5,n,'nl'));
    o.push(`<path class="e" d="M352,${140+(y-140)*0.2} L${x-44},${y}" marker-end="url(#c6-gossip-a)"/>`);});
  o.push(svgTxt(450,40,'gossip to random nodes','el m'));
  o.push(svgTxt(690,140,'they confirm:','el','middle'));o.push(svgTxt(690,158,'s2 marked down','el r','middle'));
  svg.innerHTML=o.join('');
}

/* Figure 6: Merkle trees */
{
  const svg=document.getElementById('c6-merkle'),o=[];svg.setAttribute('viewBox','0 0 760 300');
  const tree=(cx,title,h)=>{o.push(svgTxt(cx,22,title,'nl'));
    const node=(x,y,t,bad)=>{o.push(`<rect class="nd${bad?' hl':''}" x="${x-32}" y="${y-13}" width="64" height="26" rx="5"/>`);o.push(svgTxt(x,y+4.5,t,bad?'el r':'el'));};
    const line=(x1,y1,x2,y2,bad)=>o.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--${bad?'red':'ink'})" stroke-width="${bad?2:1.2}"/>`);
    const B=[cx-135,cx-45,cx+45,cx+135],M=[cx-90,cx+90];
    line(cx,63,M[0],97);line(cx,63,M[1],97,h);M.forEach((m,i)=>{line(m,123,B[i*2],167);line(m,123,B[i*2+1],167,h&&i===1);});
    node(cx,50,h?'root 7f3a':'root 1c9e',h);node(M[0],110,'4d21');node(M[1],110,h?'e08b':'9b44',h);
    ['a1f0','63c2',h?'d57e':'2b19','8e60'].forEach((t,i)=>node(B[i],180,t,h&&i===2));
    ['1 2 3','4 5 6','7 8 9','10 11 12'].forEach((t,i)=>o.push(svgTxt(B[i],214,'keys '+t,h&&i===2?'el r':'el m')));};
  tree(190,'replica A',0);tree(570,'replica B',1);
  o.push(svgTxt(380,262,'roots differ → compare children → left halves match (skip) → only bucket 3 needs syncing','el r'));
  o.push(svgTxt(380,284,'(hash values are illustrative)','el m'));
  svg.innerHTML=o.join('');
}

/* Figure 7: write and read paths */
const pdraw=p=>{
  const nodes=[{id:'c',kind:'actor',label:'client',ls:'b',x:70,y:150},{id:'m',label:'Memory cache',x:300,y:90,h:36,hl:1},
    {id:'l',kind:'store',label:'Commit log',x:300,y:226,h:30,hl:p==='w'?1:0},{id:'b',label:'Bloom filter',x:540,y:90,h:36,hl:p==='r'?1:0},{id:'s',kind:'store',label:'SSTables',x:540,y:226,h:30}];
  const E=p==='w'?[{from:'c',fs:'r',fo:10,to:'l',ts:'l',label:'1. append',seg:2},{from:'c',fs:'r',fo:-10,to:'m',ts:'l',label:'2. store',seg:2},{from:'m',fs:'r',to:'s',ts:'t',label:'3. flush when full',seg:1}]
    :[{from:'c',fs:'r',fo:-10,to:'m',ts:'l',label:'1. in memory?',seg:2},{from:'m',fs:'r',to:'b',ts:'l',label:'2. miss'},{from:'b',fs:'b',to:'s',ts:'t',label:'3. which SSTables?'},{from:'s',fs:'b',to:'c',ts:'b',mid:290,label:'4. result',seg:1,r:1}];
  drawDiagram('c6-path',{w:760,h:310,nodes,edges:E,groups:[{x:160,y:24,w:580,h:278,label:'one storage node'}]});
  document.querySelectorAll('#c6-pathfig [data-pa]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pa===p)));
};
document.querySelectorAll('#c6-pathfig [data-pa]').forEach(b=>b.addEventListener('click',()=>pdraw(b.dataset.pa)));
pdraw('w');
