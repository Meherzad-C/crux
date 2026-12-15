import { cellRow, drawGraph } from '../figures.js';

/* Figure 1: subset recursion tree */
{
const lv=[[380],[200,560],[110,290,470,650],[]];for(let i=0;i<8;i++)lv[3].push(65+i*90);
const ys=[40,110,180,250],nodes=[],edges=[],notes=[];
lv.forEach((xs,d)=>xs.forEach((x,i)=>{
  if(d<3)nodes.push({id:d+'-'+i,x,y:ys[d],label:'k='+d,r:20});
  else{nodes.push({id:d+'-'+i,x,y:ys[d],label:'',r:11,cls:'b'});
    const t=[(i>>2)&1,(i>>1)&1,i&1],els=t.map((v,k)=>v?k:null).filter(v=>v!==null);
    notes.push({x,y:ys[d]+32,text:'{'+els.join(',')+'}'});notes.push({x,y:ys[d]+50,text:''+t[2]+t[1]+t[0],c:'m'});}
  if(d){const right=i%2===1;edges.push({a:(d-1)+'-'+Math.floor(i/2),b:d+'-'+i,label:(right?'take ':'skip ')+(d-1),cls:right?'r':'',lo:right?-13:13});}
}));
notes.push({x:752,y:30,text:'left: skip element k',a:'end',c:'m'},{x:752,y:48,text:'right: take element k',a:'end',r:1});
notes.push({x:8,y:300,text:'bitmask',a:'start',c:'m'});
drawGraph('c5-hero',{w:760,h:316,nodes,edges,notes});
}

/* Figure 2: n queens backtracking */
{
let n=4,cols,y,x,sols,steps,last,done;
const reset=()=>{cols=[];y=0;x=0;sols=0;steps=0;last=null;done=false;draw();};
const attacked=(cx,cy)=>cols.some((qx,qy)=>qx===cx||qx+qy===cx+cy||qx-qy===cx-cy);
const step=()=>{if(done)return;steps++;
  if(y===n){last={t:'sol'};y--;x=cols.pop()+1;return;}
  if(x>=n){if(y===0){done=true;last={t:'end'};return;}y--;const px=cols.pop();last={t:'back',row:y,col:px};x=px+1;return;}
  if(attacked(x,y)){last={t:'bad',x,y};x++;}
  else{last={t:'place',x,y};cols.push(x);y++;x=0;if(y===n){last.full=true;sols++;}}};
const draw=()=>{const S=n===6?42:n===5?48:54,X0=40,Y0=20;let s='';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    const isQ=cols[r]===c,tried=last&&(last.t==='bad'||last.t==='place')&&last.x===c&&last.y===r;
    const att=!isQ&&r>=cols.length&&attacked(c,r);
    const cl=tried?(last.t==='bad'?'h':'b'):att?'g':'';
    s+=`<rect class="nd ce ${cl}" x="${X0+c*S}" y="${Y0+r*S}" width="${S}" height="${S}" ${!cl&&(r+c)%2?'style="fill:var(--surface)"':''}/>`;
    if(isQ)s+=`<text class="cv" x="${X0+c*S+S/2}" y="${Y0+r*S+S/2+6}" text-anchor="middle" data-appearance="size-20">Q</text>`;
    else if(tried&&last.t==='bad')s+=`<text class="cv" x="${X0+c*S+S/2}" y="${Y0+r*S+S/2+6}" text-anchor="middle" data-appearance="size-18 fill-red">×</text>`;}
  for(let r=0;r<n;r++)s+=`<text class="ix" x="${X0-10}" y="${Y0+r*S+S/2+4}" text-anchor="end">${r}</text>`;
  const tx=X0+6*42+50;
  s+=`<text class="nl" x="${tx}" y="44">solutions found</text><text class="cv" x="${tx+150}" y="44" data-appearance="fill-red size-20">${sols}</text>`;
  s+=`<text class="nl" x="${tx}" y="76">steps taken</text><text class="cv" x="${tx+150}" y="76">${steps}</text>`;
  s+=`<text class="nl" x="${tx}" y="108">queens placed</text><text class="cv" x="${tx+150}" y="108">${cols.length} of ${n}</text>`;
  s+=`<text class="el m" x="${tx}" y="146">row being filled: ${done?'—':Math.min(y,n-1)}</text>`;
  s+=`<text class="el m" x="${tx}" y="166">next column to try: ${done||y===n?'—':x}</text>`;
  const sv=document.getElementById('c5-q');sv.setAttribute('viewBox','0 0 680 296');sv.innerHTML=s;
  let m='Empty board. The search will try row 0, column 0 first.';
  if(last){if(last.t==='bad')m=`Square (column ${last.x}, row ${last.y}) is attacked by an earlier queen: skip it.`;
    else if(last.t==='place')m=last.full?`Queen on column ${last.x}, row ${last.y}: all ${n} queens are placed. <b>That's solution ${sols}.</b>`:`Square (column ${last.x}, row ${last.y}) is safe: place a queen and move down to row ${last.y+1}.`;
    else if(last.t==='back')m=`Row ${last.row+1} has no safe column left. <b>Backtrack:</b> lift the queen from row ${last.row} (column ${last.col}) and try further right.`;
    else if(last.t==='sol')m=`Backtracking from the full board to look for more solutions.`;
    else if(last.t==='end')m=`Row 0 has run out of columns: the search is complete. q(${n}) = <b>${sols}</b> after ${steps} steps.`;}
  document.getElementById('c5-qlog').innerHTML=m;
  document.getElementById('c5-step').disabled=done;document.getElementById('c5-sol').disabled=done;};
document.getElementById('c5-step').addEventListener('click',()=>{step();draw();});
document.getElementById('c5-sol').addEventListener('click',()=>{let g=0;while(!done&&g++<20000){step();if(last&&last.full)break;}draw();});
document.getElementById('c5-reset').addEventListener('click',reset);
document.querySelectorAll('[data-c5n]').forEach(b=>b.addEventListener('click',()=>{n=+b.dataset.c5n;document.querySelectorAll('[data-c5n]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));reset();}));
reset();
}

/* Figure 3: diagonal numbering */
{
const n=4,S=34,qx=1,qy=2;let s='';
const grids=[['column = x',(x,y)=>x],['diag1 = x + y',(x,y)=>x+y],['diag2 = x − y + 3',(x,y)=>x-y+n-1]];
grids.forEach(([t,f],g)=>{const X0=60+g*210,Y0=20,qv=f(qx,qy);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=f(x,y),on=v===qv,q=x===qx&&y===qy;
    s+=`<rect class="nd ce ${q?'h':on?'b':''}" x="${X0+x*S}" y="${Y0+y*S}" width="${S}" height="${S}"/><text class="cv" x="${X0+x*S+S/2}" y="${Y0+y*S+S/2+5}" text-anchor="middle">${v}</text>`;}
  s+=`<text class="nl" x="${X0+n*S/2}" y="${Y0+n*S+24}" text-anchor="middle">${t}</text>`;});
const sv=document.getElementById('c5-diag');sv.setAttribute('viewBox','0 0 680 186');sv.innerHTML=s;
}

/* Figure 4: pruning measurements */
{
const R=[['Basic backtracking',483,'76 billion'],['+ symmetry',244,'38 billion'],['+ stop at corner early',119,'20 billion'],['+ no split at a wall',1.8,'221 million'],['+ no split anywhere',0.6,'69 million']];
const X0=190,X1=600,lo=-1,hi=3,sc=v=>X0+(X1-X0)*(Math.log10(v)-lo)/(hi-lo);let s='';
[0.1,1,10,100,1000].forEach(v=>{s+=`<line class="gr" x1="${sc(v)}" y1="14" x2="${sc(v)}" y2="196"/><text class="ix" x="${sc(v)}" y="212" text-anchor="middle">${v} s</text>`;});
R.forEach(([l,t,c],i)=>{const y=22+i*35;
  s+=`<text class="nl" x="${X0-10}" y="${y+15}" text-anchor="end">${l}</text>`;
  s+=`<rect x="${X0}" y="${y}" width="${sc(t)-X0}" height="22" rx="3" fill="var(${i>=3?'--red':'--blue'})" opacity=".8"/>`;
  s+=`<text class="el" x="${sc(t)+8}" y="${y+15}">${t} s · ${c} calls</text>`;});
const sv=document.getElementById('c5-prunefig');sv.setAttribute('viewBox','0 0 780 222');sv.innerHTML=s;
}

/* Figure 5: meet in the middle */
{
const SA=[[0,'{}'],[2,'{2}'],[4,'{4}'],[6,'{2,4}']],SB=[[0,'{}'],[5,'{5}'],[9,'{9}'],[14,'{5,9}']];
const xs=document.getElementById('c5-x'),xo=document.getElementById('c5-xv');
const draw=()=>{const x=+xs.value;xo.textContent=x;
  let i=0,j=SB.length-1,chk=0,hit=null;
  while(i<SA.length&&j>=0){chk++;const v=SA[i][0]+SB[j][0];if(v===x){hit=[i,j];break;}if(v<x)i++;else j--;}
  const x0=250,w=64;let s='';
  s+=`<text class="el" x="${x0-14}" y="${50}" text-anchor="end">A = [2, 4]   sums S_A</text>`;
  s+=cellRow(x0,28,SA.map(p=>p[0]),{w,idx:false,cls:(v,k)=>hit&&k===hit[0]?'h':''});
  SA.forEach((p,k)=>s+=`<text class="ix" x="${x0+k*w+w/2}" y="${80}" text-anchor="middle">${p[1]}</text>`);
  s+=`<text class="el" x="${x0-14}" y="${132}" text-anchor="end">B = [5, 9]   sums S_B</text>`;
  s+=cellRow(x0,110,SB.map(p=>p[0]),{w,idx:false,cls:(v,k)=>hit&&k===hit[1]?'h':''});
  SB.forEach((p,k)=>s+=`<text class="ix" x="${x0+k*w+w/2}" y="${162}" text-anchor="middle">${p[1]}</text>`);
  if(hit){const ax=x0+hit[0]*w+w/2,bx=x0+hit[1]*w+w/2;s+=`<path d="M${ax},64 C${ax},96 ${bx},80 ${bx},108" fill="none" stroke="var(--red)" stroke-width="2"/>`;}
  s+=`<text class="nl" x="${x0}" y="196">${hit?`${SA[hit[0]][0]} + ${SB[hit[1]][0]} = ${x}`:`no pair adds to ${x}`}</text><text class="el m" x="${x0+180}" y="196">pairs checked: ${chk} of 16</text>`;
  const sv=document.getElementById('c5-mm');sv.setAttribute('viewBox','0 0 680 210');sv.innerHTML=s;
  document.getElementById('c5-mlog').innerHTML=hit?`Yes: take ${SA[hit[0]][1]} from A and ${SB[hit[1]][1]} from B. The subset adds up to <b>${x}</b>.`:`<b>No</b> subset of [2, 4, 5, 9] sums to ${x}. The two pointers crossed without finding a pair.`;};
xs.addEventListener('input',draw);draw();
}
