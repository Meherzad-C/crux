import { drawDiagram, arrowDefs, cellRow } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

/* Figure 1: one lottery decision */
{
let o=arrowDefs('c9-draw');const J=[['A',100],['B',50],['C',250]];
o+=`<text class="nl" x="30" y="56">head</text>`;
J.forEach(([n,t],i)=>{const x=110+i*170;o+=`<line class="e" x1="${i?x-40:72}" y1="50" x2="${x-2}" y2="50" marker-end="url(#c9-draw-a)"/>`;
 o+=`<rect class="nd${i===2?' hl':''}" x="${x}" y="30" width="110" height="40" rx="6"/><text class="nl" x="${x+55}" y="55" text-anchor="middle">${n}: ${t} tickets</text>`;});
o+=`<line class="e" x1="560" y1="50" x2="598" y2="50" marker-end="url(#c9-draw-a)"/><text class="el m" x="604" y="55">NULL</text>`;
const scale=x=>110+x*1.35;let acc=0;
o+=`<text class="el m" x="30" y="134">tickets</text>`;
J.forEach(([n,t],i)=>{const c=['h','b','g'][i];o+=`<rect class="nd ce ${c}" x="${scale(acc)}" y="110" width="${t*1.35}" height="34"/><text class="cv" x="${scale(acc+t/2)}" y="132" text-anchor="middle">${n} ${acc}–${acc+t-1}</text>`;acc+=t;
 o+=`<text class="ix" x="${scale(acc)}" y="164" text-anchor="middle">${acc}</text>`;});
o+=`<text class="ix" x="${scale(0)}" y="164" text-anchor="middle">0</text>`;
o+=`<line x1="${scale(300)}" y1="98" x2="${scale(300)}" y2="150" stroke="var(--red)" stroke-width="2.5"/><text class="el r" x="${scale(300)}" y="92" text-anchor="middle">winner = 300</text>`;
o+=`<text class="el" x="30" y="196">counter: 100 (A, not past 300) → 150 (B, not past 300) → 400 (C, past 300: C runs)</text>`;
const sv=document.getElementById('c9-draw');sv.setAttribute('viewBox','0 0 680 210');sv.innerHTML=o;
}

/* Figure 2: currency */
drawDiagram('c9-cur',{w:680,h:270,
 nodes:[{id:'ua',x:180,y:40,h:40,label:'User A: 100 tickets'},{id:'ub',x:530,y:40,h:40,label:'User B: 100 tickets'},
  {id:'a1',x:90,y:140,h:44,label:'A1: 500 of 1000\n(A currency)'},{id:'a2',x:270,y:140,h:44,label:'A2: 500 of 1000\n(A currency)'},{id:'b1',x:530,y:140,h:44,label:'B1: 10 of 10\n(B currency)'},
  {id:'g1',x:90,y:235,h:36,label:'50 global',hl:1},{id:'g2',x:270,y:235,h:36,label:'50 global',hl:1},{id:'g3',x:530,y:235,h:36,label:'100 global',hl:1}],
 edges:[{from:'ua',fs:'b',to:'a1',ts:'t'},{from:'ua',fs:'b',to:'a2',ts:'t'},{from:'ub',fs:'b',to:'b1',ts:'t'},
  {from:'a1',fs:'b',to:'g1',ts:'t',r:1},{from:'a2',fs:'b',to:'g2',ts:'t',r:1},{from:'b1',fs:'b',to:'g3',ts:'t',r:1,label:'convert'}]});

/* Figure 3: unfairness */
{
const R=rng(7),Ls=[1,2,5,10,20,50,100,200,500,1000];
const pts=Ls.map(L=>{let s=0;for(let t=0;t<30;t++){let a=L,b=L,time=0,first=0;while(a>0&&b>0){time++;if(R()<0.5)a--;else b--;}first=time;time+=(a||b);s+=first/time;}return [L,s/30];});
const x0=70,y0=200,W=560,H=170,X=L=>x0+Math.log10(L)/3*W,Y=u=>y0-(u-0.4)/0.6*H;let o='';
for(let u=0.4;u<=1.001;u+=0.2){o+=`<line x1="${x0}" y1="${Y(u)}" x2="${x0+W}" y2="${Y(u)}" stroke="var(--line)"/><text class="ix" x="${x0-8}" y="${Y(u)+4}" text-anchor="end">${u.toFixed(1)}</text>`;}
[1,10,100,1000].forEach(L=>o+=`<text class="ix" x="${X(L)}" y="${y0+18}" text-anchor="middle">${L}</text>`);
o+=`<path d="${pts.map(([L,u],i)=>(i?'L':'M')+X(L)+','+Y(u)).join('')}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
pts.forEach(([L,u])=>o+=`<circle cx="${X(L)}" cy="${Y(u)}" r="3.5" fill="var(--red)"/>`);
o+=`<text class="el m" x="${x0+W}" y="${y0+36}" text-anchor="end">job length (time slices, log scale)</text><text class="el m" x="${x0}" y="14">average unfairness U (1 = perfectly fair)</text>`;
const sv=document.getElementById('c9-unfair');sv.setAttribute('viewBox','0 0 680 246');sv.innerHTML=o;
}

/* Figure 4: stride trace */
{
const S={A:100,B:200,C:40},P={A:0,B:0,C:0},rows=[];
for(let i=0;i<8;i++){const m=Math.min(P.A,P.B,P.C),w=['A','B','C'].find(n=>P[n]===m);rows.push([P.A,P.B,P.C,w]);P[w]+=S[w];}
rows.push([P.A,P.B,P.C,'']);
let o='';const cx=[90,200,310,440];['pass(A)','pass(B)','pass(C)','who runs'].forEach((h,i)=>o+=`<text class="el m" x="${cx[i]}" y="20" text-anchor="middle">${h}</text>`);
o+=`<text class="el m" x="560" y="20" text-anchor="middle">strides: 100, 200, 40</text>`;
rows.forEach((r,i)=>{const y=30+i*26;r.forEach((v,c)=>{const hl=c===3&&v;o+=`<rect class="nd ce ${hl?(v==='A'?'h':v==='B'?'b':'g'):''}" x="${cx[c]-45}" y="${y}" width="90" height="24"/><text class="cv" x="${cx[c]}" y="${y+17}" text-anchor="middle">${v===''?'…':v}</text>`;});});
const sv=document.getElementById('c9-stride');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
}

/* Figure 5: lottery vs stride */
{
let seed=1;
const draw=()=>{const T={A:+document.getElementById('c9-ta').value,B:+document.getElementById('c9-tb').value,C:+document.getElementById('c9-tc').value};
  ['a','b','c'].forEach(k=>document.getElementById('c9-t'+k+'v').textContent=T[k.toUpperCase()]);
  const tot=T.A+T.B+T.C,N=['A','B','C'],R=rng(seed);
  const lot=[];for(let i=0;i<400;i++){let w=Math.floor(R()*tot),c=0;lot.push(N.find(n=>(c+=T[n])>w));}
  const st={A:10000/T.A,B:10000/T.B,C:10000/T.C},ps={A:0,B:0,C:0},str=[];for(let i=0;i<400;i++){const m=Math.min(ps.A,ps.B,ps.C),w=N.find(n=>ps[n]===m);str.push(w);ps[w]+=st[w];}
  const cls=v=>v==='A'?'h':v==='B'?'b':'g';let o='';
  o+=`<text class="nl" x="80" y="38" text-anchor="end">lottery</text>`+cellRow(90,22,lot.slice(0,40),{w:14.5,h:26,cls,idx:false});
  o+=`<text class="nl" x="80" y="74" text-anchor="end">stride</text>`+cellRow(90,58,str.slice(0,40),{w:14.5,h:26,cls,idx:false});
  o+=`<text class="el m" x="90" y="14">first 40 time slices</text>`;
  const share=(a,n,k)=>a.slice(0,k).filter(x=>x===n).length/k;
  const bx=150,bw=480;const rows=[['tickets',n=>T[n]/tot],['lottery, 40',n=>share(lot,n,40)],['stride, 40',n=>share(str,n,40)],['lottery, 400',n=>share(lot,n,400)],['stride, 400',n=>share(str,n,400)]];
  rows.forEach(([l,f],i)=>{const y=106+i*30;let x=bx;o+=`<text class="el" x="${bx-10}" y="${y+17}" text-anchor="end">${l}</text>`;N.forEach(n=>{const w=f(n)*bw;if(w>0){o+=`<rect class="nd ce ${cls(n)}" x="${x}" y="${y}" width="${w}" height="24"/>`;if(w>44)o+=`<text class="cv" x="${x+w/2}" y="${y+17}" text-anchor="middle">${n} ${Math.round(f(n)*100)}%</text>`;}x+=w;});});
  const sv=document.getElementById('c9-cmp');sv.setAttribute('viewBox','0 0 680 262');sv.innerHTML=o;
  const err=k=>Math.max(...N.map(n=>Math.abs(share(lot,n,k)-T[n]/tot)))*100,errS=k=>Math.max(...N.map(n=>Math.abs(share(str,n,k)-T[n]/tot)))*100;
  document.getElementById('c9-log').innerHTML=`Largest gap from the ticket share: lottery <b>${err(40).toFixed(1)} points</b> after 40 slices and <b>${err(400).toFixed(1)}</b> after 400; stride <b>${errS(40).toFixed(1)}</b> and <b>${errS(400).toFixed(1)}</b>.`;};
['c9-ta','c9-tb','c9-tc'].forEach(id=>document.getElementById(id).addEventListener('input',draw));
document.getElementById('c9-again').addEventListener('click',()=>{seed++;draw();});
draw();
}
