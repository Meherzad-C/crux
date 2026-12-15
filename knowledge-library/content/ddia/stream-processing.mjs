import { drawDiagram, drawSequence } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);
const sequence = (id, spec) => drawSequence(document.getElementById(id), spec);

/* ---- Figure 1: partitioned log ---- */
{
  const svg=document.getElementById('dg111');
  const rows=[{y:70,n:12},{y:150,n:9},{y:230,n:11}],X0=130,BW=44;
  let s=`<defs><marker id="lgA" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0,0L10,5L0,10z" fill="var(--ink)"/></marker></defs>`;
  rows.forEach((r,p)=>{
    s+=`<text class="nl" x="20" y="${r.y+4.5}">Partition ${p}</text>`;
    for(let i=0;i<r.n;i++)s+=`<rect class="nd" x="${X0+i*BW}" y="${r.y-17}" width="${BW-4}" height="34" rx="4"/><text class="el" x="${X0+i*BW+(BW-4)/2}" y="${r.y+4.5}" text-anchor="middle">${i}</text>`;
    const end=X0+r.n*BW;
    s+=`<line class="e" x1="790" y1="${r.y}" x2="${end+6}" y2="${r.y}" marker-end="url(#lgA)"/>`;
  });
  s+=`<text class="nl" x="800" y="${154.5}">producers</text><text class="el" x="800" y="172">append</text>`;
  const mark=(p,off,label,above,red)=>{const r=rows[p],x=X0+off*BW+(BW-4)/2,y=above?r.y-24:r.y+24,d=above?-1:1;
    return `<path d="M${x},${y} l-6,${d*10} l12,0 z" fill="var(${red?'--red':'--ink'})"/><text class="el${red?' r':''}" x="${x}" y="${y+d*22+(above?0:4)}" text-anchor="middle">${label}</text>`;};
  s+=mark(0,7,'A1 @ 7',true,true)+mark(1,5,'A1 @ 5',true,true)+mark(2,9,'A2 @ 9',true,true)+mark(0,3,'B @ 3',false,false)+mark(2,2,'B @ 2',false,false);
  s+=`<text class="el" x="20" y="316">A1, A2: one consumer group, each partition read by one member · B: an independent consumer, further behind</text>`;
  svg.innerHTML=s;
}
sequence('dg112',{w:880,h:270,
  lanes:[{id:'c1',x:100,label:'Client 1'},{id:'db',x:330,label:'Database'},{id:'ix',x:560,label:'Search index'},{id:'c2',x:780,label:'Client 2'}],
  msgs:[{f:'c1',t:'db',y:80,label:'set X = A'},{f:'c2',t:'db',y:110,label:'set X = B'},{f:'c2',t:'ix',y:148,label:'set X = B'},{f:'c1',t:'ix',y:186,label:'set X = A',r:1}],
  marks:[{lane:'db',y:232,text:'final: X = B'},{lane:'ix',y:232,text:'final: X = A',r:1}]
});
diagram('dg113',{w:900,h:300,
  notes:[{x:760,y:24,text:'derived data systems'}],
  nodes:[
    {id:'ap',kind:'actor',x:60,y:150,label:'application',ls:'b'},
    {id:'db',kind:'store',x:230,y:150,w:170,h:44,label:'Database\n(system of record)'},
    {id:'lg',x:480,y:150,w:130,h:52,label:'Change log\n(ordered)',hl:1},
    {id:'ix',x:760,y:66,w:150,h:40,label:'Search index'},
    {id:'ca',x:760,y:150,w:150,h:40,label:'Cache'},
    {id:'wh',x:760,y:234,w:150,h:40,label:'Data warehouse'}],
  edges:[
    {from:'ap',to:'db',fs:'r',ts:'l',label:'writes'},
    {from:'db',to:'lg',fs:'r',ts:'l',label:'capture changes'},
    {from:'lg',to:'ix',fs:'r',ts:'l',mid:620,r:1},
    {from:'lg',to:'ca',fs:'r',ts:'l',r:1,label:'apply in order'},
    {from:'lg',to:'wh',fs:'r',ts:'l',mid:620,r:1}]
});
/* ---- Figure 4: state as the integral of events ---- */
{
  const svg=document.getElementById('dg114');
  const d=[5,3,-2,4,-6,2,-1,6,-3,-2,4,1];let tot=0;const T=d.map(v=>tot+=v);
  const x=i=>110+i*58,B=200;
  let s=`<line x1="90" x2="820" y1="${B}" y2="${B}" stroke="var(--muted)" stroke-width="1"/>`;
  d.forEach((v,i)=>{const h=Math.abs(v)*8;s+=`<rect x="${x(i)-12}" y="${v>0?B-h:B}" width="24" height="${h}" rx="2" fill="${v>0?'var(--ink)':'var(--red)'}" opacity="${v>0?0.35:0.85}"/>`;});
  const ly=v=>B-14-v*12.5;
  s+=`<path d="${T.map((v,i)=>(i?'L':'M')+x(i)+','+ly(v)).join('')}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`;
  T.forEach((v,i)=>s+=`<circle cx="${x(i)}" cy="${ly(v)}" r="4" fill="var(--blue)"/><text class="el" x="${x(i)}" y="${ly(v)-10}" text-anchor="middle">${v}</text>`);
  s+=`<text class="el" x="90" y="244">bars: each event, stock in (grey) or out (red)</text><text class="el" x="820" y="244" text-anchor="end" fill="var(--blue)">line: current stock = sum of events so far</text>`;
  svg.innerHTML=s;
}
/* ---- Figure 5: window types ---- */
{
  const svg=document.getElementById('winSvg'),txt=document.getElementById('winTxt');
  const ev=[[0.4,'r'],[0.9,'r'],[1.3,'r'],[2.2,'r'],[4.8,'r'],[5.1,'r'],[5.6,'r'],[1.8,'b'],[3.1,'b'],[3.4,'b'],[7.2,'b'],[7.5,'b'],[9.1,'b'],[9.6,'b']];
  const X=t=>60+t*76,YR=150,YB=180;
  const cnt=(a,b,u)=>ev.filter(([t,w])=>t>=a&&t<b&&(!u||w===u)).length;
  const br=(a,b,y,label,col)=>`<path d="M${X(a)+2},${y+8} v-8 H${X(b)-2} v8" fill="none" stroke="var(${col||'--ink'})" stroke-width="1.75"/><text class="el" x="${(X(a)+X(b))/2}" y="${y-5}" text-anchor="middle" fill="var(${col||'--ink'})">${label}</text>`;
  const modes={
    T:['Tumbling, 2-minute windows: fixed, back to back, so every event lands in exactly one window.',()=>[0,2,4,6,8].map(a=>br(a,a+2,64,cnt(a,a+2))).join('')],
    H:['Hopping, 4-minute windows starting every 2 minutes: they overlap, which smooths the counts. Each event falls in two windows.',()=>[0,2,4,6].map((a,i)=>br(a,Math.min(a+4,10),i%2?82:50,cnt(a,a+4))).join('')],
    S:['Sliding, 2 minutes: any group of events within 2 minutes of each other counts together, with no fixed boundaries. Shown: the 2 minutes before three chosen events.',()=>[[1.3,40],[5.6,62],[9.6,84]].map(([t,y])=>br(t-2,t+0.05,y,cnt(t-2,t+0.01)+' in the 2 min before '+t+'m','--red')).join('')],
    X:['Session windows, closed after 1.5 minutes of inactivity per user: no fixed length. Each bracket is one user session.',()=>[[0.4,2.2,'r'],[4.8,5.6,'r'],[1.8,3.4,'b'],[7.2,7.5,'b'],[9.1,9.6,'b']].map(([a,b,u])=>br(a-0.1,b+0.1,u==='r'?YR-24:YB+30,cnt(a,b+0.01,u),u==='r'?'--red':'--blue')).join('')]
  };
  const draw=m=>{
    let s=`<line x1="60" x2="820" y1="212" y2="212" stroke="var(--muted)"/>`;
    for(let t=0;t<=10;t+=2)s+=`<line x1="${X(t)}" x2="${X(t)}" y1="208" y2="216" stroke="var(--muted)"/><text class="el" x="${X(t)}" y="234" text-anchor="middle">${t} min</text>`;
    s+=`<text class="el" x="8" y="${YR+4}" fill="var(--red)">user 1</text><text class="el" x="8" y="${YB+4}" fill="var(--blue)">user 2</text>`;
    ev.forEach(([t,u])=>s+=`<circle cx="${X(t)}" cy="${u==='r'?YR:YB}" r="6" fill="var(${u==='r'?'--red':'--blue'})"/>`);
    s+=modes[m][1]();svg.innerHTML=s;txt.textContent=modes[m][0];
    ['T','H','S','X'].forEach(k=>document.getElementById('win'+k).setAttribute('aria-pressed',k===m));
  };
  ['T','H','S','X'].forEach(k=>document.getElementById('win'+k).addEventListener('click',()=>draw(k)));
  draw('T');
}
