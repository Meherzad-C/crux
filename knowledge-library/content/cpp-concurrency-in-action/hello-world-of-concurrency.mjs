import { drawDiagram, drawSeq, svgTxt } from '../figures.js';

/* Figure 1: task switching vs hardware concurrency simulator */
const S={t:2,c:1};
const g=document.getElementById('c1-gantt'),cost=document.getElementById('c1-cost'),costv=document.getElementById('c1-costv');
const stats=document.getElementById('c1-stats'),log=document.getElementById('c1-log');
const F=['fo','fb','fg','fk'],NM=['A','B','C','D'];
const W=720,X0=78,MAXU=64,PX=(W-X0-16)/MAXU;
const coreTime=(m,s)=>m<=1?10*m:10*m+(10*m-1)*s;
const draw=()=>{
  const T=S.t,C=S.c,s=cost.value/100;
  costv.textContent=cost.value+'%';
  const RH=44,top=44,H=top+C*RH+42,o=[];
  g.setAttribute('viewBox',`0 0 ${W} ${H}`);
  // legend
  for(let i=0;i<T;i++){o.push(`<rect class="${F[i]}" x="${X0+i*82}" y="10" width="14" height="14" rx="2"/>`);o.push(svgTxt(X0+i*82+20,22,'Task '+NM[i],'el','start'));}
  o.push(`<rect class="fr" x="${X0+T*82}" y="13" width="14" height="8" rx="2"/>`);o.push(svgTxt(X0+T*82+20,22,'context switch','el r','start'));
  let finish=0,lost=0;
  for(let j=0;j<C;j++){
    const y=top+j*RH,L=[];for(let t=j;t<T;t+=C)L.push(t);
    o.push(svgTxt(10,y+RH/2+4,'Core '+(j+1),'nl','start'));
    o.push(`<line class="ax" x1="${X0}" x2="${W-16}" y1="${y+RH-4}" y2="${y+RH-4}"/>`);
    if(!L.length){o.push(svgTxt(X0+8,y+RH/2+4,'idle: no task to run','el m','start'));continue;}
    let u=0;
    for(let i=0;i<10;i++)for(let q=0;q<L.length;q++){
      if(L.length>1&&u>0){o.push(`<rect class="fr" x="${X0+u*PX}" y="${y+RH/2-5}" width="${Math.max(s*PX,0)}" height="8" rx="1"/>`);u+=s;}
      o.push(`<rect class="${F[L[q]]}" x="${X0+u*PX+.6}" y="${y+8}" width="${PX-1.2}" height="${RH-18}" rx="2"/>`);u+=1;
    }
    finish=Math.max(finish,u);if(L.length>1)lost=Math.max(lost,(10*L.length-1)*s);
  }
  const ay=top+C*RH+6;
  for(let v=0;v<=60;v+=10){o.push(`<line class="ax" x1="${X0+v*PX}" x2="${X0+v*PX}" y1="${ay-4}" y2="${ay+2}"/>`);o.push(svgTxt(X0+v*PX,ay+16,String(v),'el m'));}
  o.push(svgTxt(W-16,ay+32,'time, in chunks of work','el m','end'));
  g.innerHTML=o.join('');
  const single=coreTime(T,s),speed=single/finish;
  stats.innerHTML=`<span><b>${finish.toFixed(1)}</b>finish time (chunks)</span><span><b>${Math.round(lost/finish*100)}%</b>of the busiest core spent switching</span><span><b>${speed.toFixed(2)}×</b>faster than one core</span>`;
  let m;
  if(C>=T)m=`Every task has its own core: <b>true hardware concurrency</b>, no switching at all, done in 10 chunks.`+(C>T?` ${C-T} core${C-T>1?'s sit':' sits'} idle: more hardware than work.`:'');
  else if(C===1)m=`One core <b>fakes</b> concurrency by interleaving ${T} tasks. The work alone needs ${10*T} chunks; the ${10*T-1} switches add ${((10*T-1)*s).toFixed(1)} more.`;
  else m=`${T} tasks on ${C} cores: real parallelism between cores, <b>task switching</b> within each one (two tasks per core).`;
  log.innerHTML=m;
};
document.querySelectorAll('#c1-sim [data-t],#c1-sim [data-c]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.t?'t':'c';S[k]=+b.dataset[k];
  document.querySelectorAll(`#c1-sim [data-${k}]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();
}));
cost.addEventListener('input',draw);
draw();

/* Figure 2: processes vs threads */
drawDiagram('c1-procthr',{w:720,h:262,
  groups:[{x:20,y:16,w:150,h:100,label:'Process 1'},{x:20,y:134,w:150,h:100,label:'Process 2'},{x:380,y:16,w:320,h:218,label:'One process'}],
  nodes:[
    {id:'t1',label:'Thread',x:95,y:82,w:100,h:34},
    {id:'t2',label:'Thread',x:95,y:200,w:100,h:34},
    {id:'os',label:'Operating system\npipes, sockets,\nfiles, signals',x:290,y:157,h:70,hl:1},
    {id:'a',label:'Thread 1',x:470,y:82,w:100,h:34},
    {id:'b',label:'Thread 2',x:470,y:192,w:100,h:34},
    {id:'m',kind:'store',label:'Shared memory',x:625,y:137,h:56}],
  edges:[
    {from:'t1',fs:'r',to:'os',ts:'l',tO:-20,r:1},
    {from:'os',fs:'l',fo:20,to:'t2',ts:'r',r:1},
    {from:'a',fs:'r',to:'m',ts:'l',tO:-12},
    {from:'b',fs:'r',to:'m',ts:'l',tO:12}],
  notes:[{x:170,y:254,text:'separate memory; the OS sits between them'},{x:540,y:254,text:'one address space; threads read and write it directly'}]
});

/* Figure 3: DVD player split by concern */
drawDiagram('c1-dvd',{w:760,h:290,
  nodes:[
    {id:'u',kind:'actor',label:'User',x:46,y:110},
    {id:'ui',label:'Interface thread\nclicks, menus, busy cursor',x:230,y:110,h:52},
    {id:'pb',label:'Playback thread\nread, decode, deliver',x:540,y:110,h:52},
    {id:'d',kind:'store',label:'Disc',x:400,y:250,h:34},
    {id:'sc',label:'Screen + speakers',x:670,y:250,h:36}],
  edges:[
    {from:'u',fs:'r',to:'ui',ts:'l',label:'click'},
    {from:'ui',fs:'r',to:'pb',ts:'l',label:'pause, stop',r:1},
    {from:'d',fs:'r',to:'pb',ts:'b',tO:-40,label:'data',seg:0},
    {from:'pb',fs:'b',fo:40,to:'sc',ts:'t',label:'frames, sound',seg:1}],
  notes:[{x:385,y:60,text:'the only point where the two concerns meet',r:1}]
});

/* Figure 4: history timeline */
drawDiagram('c1-hist',{w:760,h:300,
  nodes:[
    {id:'a',label:'1998\nno threads in\nthe standard',x:90,y:70,h:62},
    {id:'b',label:'1998 to 2011\nPOSIX, Win32 APIs\nBoost, ACE, MFC',x:300,y:70,h:62},
    {id:'c',label:'C++11\nstd::thread, mutex,\nfutures, atomics,\nmemory model',x:560,y:70,h:78,hl:1},
    {id:'d',label:'C++14\nshared_timed_mutex',x:560,y:230,h:48},
    {id:'e',label:'C++17\nparallel algorithms\nshared_mutex',x:300,y:230,h:62},
    {id:'f',label:'Concurrency TS\nlatches, barriers,\ncontinuations',x:90,y:230,h:62,kind:'ext'}],
  edges:[
    {from:'a',fs:'r',to:'b',ts:'l'},{from:'b',fs:'r',to:'c',ts:'l'},
    {from:'c',fs:'b',to:'d',ts:'t'},{from:'d',fs:'l',to:'e',ts:'r'},{from:'e',fs:'l',to:'f',ts:'r'}]
});

/* Figure 5: Hello concurrent world as a sequence */
drawSeq('c1-seq',{w:640,h:310,
  lanes:[{id:'m',label:'main thread',x:170},{id:'w',label:'new thread',x:480}],
  marks:[{lane:'m',y:66,text:'main() starts'},{lane:'w',y:150,text:'greet() prints'},{lane:'m',y:150,text:'join(): waiting',r:1},{lane:'m',y:250,text:'main() returns'}],
  msgs:[{f:'m',t:'w',y:104,label:'std::thread worker(greet)'},{f:'w',t:'m',y:200,label:'greet() returns, thread ends'}],
  notes:[{x:320,y:296,text:'Without join(), main() could return while greet() is still running',r:1}]
});
