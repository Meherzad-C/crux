import { drawDiagram, svgTxt } from '../figures.js';

/* Figure 1: time budget planner */
const STEPS=[['1. Scope',3,10,6],['2. High-level design',10,15,12],['3. Deep dive',10,25,20],['4. Wrap up',3,5,4]];
let len=45;const vals=STEPS.map(s=>s[3]);
const host=document.getElementById('c3-sliders');
host.innerHTML=STEPS.map((s,i)=>`<label for="c3-r${i}">${s[0]} <input type="range" id="c3-r${i}" min="${s[1]}" max="${s[2]}" value="${s[3]}"><output id="c3-o${i}">${s[3]}</output> min</label>`).join('');
const draw=()=>{
  const tot=vals.reduce((a,b)=>a+b,0),over=tot>len,svg=document.getElementById('c3-bar'),W=720,X0=20,SC=(W-40)/60,o=[];
  svg.setAttribute('viewBox',`0 0 ${W} 150`);
  const cls=['fo','fb','fk','fg'];let x=0;
  vals.forEach((v,i)=>{o.push(`<rect class="${cls[i]}" x="${X0+x*SC+1}" y="40" width="${v*SC-2}" height="34" rx="4"/>`);
    if(v*SC>34)o.push(svgTxt(X0+(x+v/2)*SC,98,`${i+1}: ${v}m`,'el'));x+=v;});
  o.push(`<line x1="${X0+len*SC}" x2="${X0+len*SC}" y1="28" y2="86" stroke="var(--red)" stroke-width="2" stroke-dasharray="5 3"/>`);
  o.push(svgTxt(X0+len*SC,20,`end of session (${len} min)`,'el r'));
  for(let t=0;t<=60;t+=15){o.push(svgTxt(X0+t*SC,130,t+' min','el m'));}
  if(over)o.push(`<rect class="fr" x="${X0+len*SC}" y="76" width="${(tot-len)*SC}" height="6" rx="2"/>`);
  svg.innerHTML=o.join('');
  const deep=vals[1]+vals[2];
  document.getElementById('c3-log').innerHTML=over?`<b>${tot} minutes planned: ${tot-len} over.</b> Trim the deep dive or tighten scoping.`
    :`${tot} of ${len} minutes planned, ${len-tot} spare for questions. ${Math.round(deep/len*100)}% goes to design and deep dive.`;
};
STEPS.forEach((s,i)=>document.getElementById("c3-r"+i).addEventListener('input',e=>{vals[i]=+e.target.value;document.getElementById('c3-o'+i).textContent=vals[i];draw();}));
document.querySelectorAll('#c3-time [data-len]').forEach(b=>b.addEventListener('click',()=>{len=+b.dataset.len;
  document.querySelectorAll('#c3-time [data-len]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();}));
draw();

/* Figure 2: the four steps */
drawDiagram('c3-steps',{w:760,h:200,
  nodes:[{id:'a',label:'1. Understand the\nproblem, set scope',x:95,y:70,h:52},{id:'b',label:'2. High-level\ndesign, buy-in',x:283,y:70,h:52},
         {id:'c',label:'3. Design\ndeep dive',x:461,y:70,h:52,hl:1},{id:'d',label:'4. Wrap up',x:640,y:70,h:52}],
  edges:[{from:'a',fs:'r',to:'b',ts:'l'},{from:'b',fs:'r',to:'c',ts:'l'},{from:'c',fs:'r',to:'d',ts:'l'}],
  notes:[{x:95,y:130,text:'requirements,\nassumptions written down',c:'m'},{x:283,y:130,text:'box diagram,\nestimates, use cases',c:'m'},
         {x:461,y:130,text:'critical components,\nbottlenecks',c:'m'},{x:640,y:130,text:'bottlenecks, failures,\nnext scale, recap',c:'m'},
         {x:380,y:186,text:'ask for feedback at every step',r:1}]
});

/* Figure 3: news feed high-level flows */
const fdraw=f=>{
  const nodes=[{id:'u',kind:'actor',label:'user (web, mobile)',ls:'r',x:120,y:44},{id:'lb',label:'Load balancer',x:120,y:130,h:34},{id:'w',label:'Web servers',x:120,y:214,h:34}],E=[];
  E.push({from:'u',fs:'b',to:'lb',ts:'t',label:f==='pub'?'POST /v1/me/feed':'GET /v1/me/feed'},{from:'lb',fs:'b',to:'w',ts:'t'});
  if(f==='pub'){
    nodes.push({id:'ps',label:'Post service',x:400,y:130,h:34,hl:1},{id:'fs',label:'Fanout service',x:400,y:214,h:34,hl:1},{id:'ns',label:'Notification service',x:400,y:298,h:34},
      {id:'pc',kind:'store',label:'Post cache + DB',x:640,y:130,h:30},{id:'fc',kind:'store',label:'News feed cache',x:640,y:214,h:30});
    E.push({from:'w',fs:'r',fo:-10,to:'ps',ts:'l'},{from:'w',fs:'r',to:'fs',ts:'l'},{from:'w',fs:'r',fo:10,to:'ns',ts:'l'},
      {from:'ps',fs:'r',to:'pc',ts:'l',label:'save post'},{from:'fs',fs:'r',to:'fc',ts:'l',label:'push to friends'});
  }else{
    nodes.push({id:'nf',label:'News feed service',x:400,y:214,h:34,hl:1},{id:'fc',kind:'store',label:'News feed cache',x:640,y:214,h:30});
    E.push({from:'w',fs:'r',to:'nf',ts:'l'},{from:'nf',fs:'r',to:'fc',ts:'l',label:'read feed'});
  }
  drawDiagram('c3-feed-svg',{w:760,h:340,nodes,edges:E});
  document.querySelectorAll('#c3-feed [data-fl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===f)));
};
document.querySelectorAll('#c3-feed [data-fl]').forEach(b=>b.addEventListener('click',()=>fdraw(b.dataset.fl)));
fdraw('pub');
