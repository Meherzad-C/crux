import { cellRow } from '../figures.js';

/* Figure 1: Nim game */
{
let H,turn,last,over;const sv=document.getElementById('c25-nim');
const nsum=()=>H.reduce((a,b)=>a^b,0);
const reset=()=>{H=[10,12,5];turn='you';last=null;over=false;draw('Your move. The nim sum is 3 ≠ 0, so you can win: find the move that makes it 0.');};
const finish=who=>{over=true;return `${who==='you'?'You take':'The computer takes'} the last stick: <b>${who==='you'?'you win':'the computer wins'}</b>. Press "New game" to play again.`;};
const draw=msg=>{const s0=nsum(),x0=130,w=24;let s='';
  H.forEach((h,i)=>{const y=24+i*52;s+=`<text class="nl" x="${x0-14}" y="${y+22}" text-anchor="end">heap ${i+1}: ${h}</text>`;
    for(let j=0;j<12;j++){if(j<h)s+=`<rect class="nd ce ${last&&last[0]===i&&j>=h?'':''}" x="${x0+j*w+4}" y="${y}" width="${w-8}" height="32" rx="3" data-h="${i}" data-j="${j}" data-appearance="pointer fill-blue blue-edge"/>`;
      else if(last&&last[0]===i&&j<last[1])s+=`<rect x="${x0+j*w+4}" y="${y}" width="${w-8}" height="32" rx="3" fill="none" stroke="var(--red)" stroke-dasharray="3 3"/>`;}
    s+=`<text class="el mono" x="480" y="${y+22}">${h.toString(2).padStart(4,'0')}</text>`;});
  const y=24+3*52;s+=`<line class="ax" x1="470" y1="${y-6}" x2="540" y2="${y-6}"/><text class="el mono ${s0?'r':'b'}" x="480" y="${y+14}">${s0.toString(2).padStart(4,'0')}</text><text class="nl" x="560" y="${y+14}" data-appearance="${s0?'fill-red':'fill-blue'}">⊕ = ${s0}</text>`;
  s+=`<text class="el m" x="480" y="14">binary</text>`;
  sv.setAttribute('viewBox','0 0 680 210');sv.innerHTML=s;
  document.getElementById('c25-nlog').innerHTML=msg;document.getElementById('c25-ai').disabled=over||turn!=='cpu';};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-h]');if(!t||over)return;if(turn!=='you'){draw('It is the computer\'s turn: press "Computer\'s move".');return;}
  const i=+t.dataset.h,j=+t.dataset.j,took=H[i]-j;last=[i,H[i]];H[i]=j;turn='cpu';
  if(H.every(v=>!v)){draw(finish('you'));return;}
  const s0=nsum();draw(`You took ${took} from heap ${i+1}. Nim sum now ${s0}: `+(s0?'nonzero, so the computer has a winning move.':'<b>zero</b>, a losing position for the computer.'));});
document.getElementById('c25-ai').addEventListener('click',()=>{if(over||turn!=='cpu')return;const s0=nsum();let i,to;
  if(s0){i=H.findIndex(h=>(h^s0)<h);to=H[i]^s0;}else{i=H.indexOf(Math.max(...H));to=H[i]-1;}
  const took=H[i]-to;last=[i,H[i]];H[i]=to;turn='you';
  if(H.every(v=>!v)){draw(finish('cpu'));return;}
  draw(s0?`Computer shrinks heap ${i+1} from ${to+took} to ${to} (${to+took} ⊕ ${s0} = ${to}): nim sum <b>0</b>, so you are now in a losing position.`:`The nim sum was 0, so the computer has no winning move; it stalls by taking ${took} from heap ${i+1}. Your move.`);});
document.getElementById('c25-reset').addEventListener('click',reset);
reset();
}

/* Figure 2: W/L states */
{
const x0=20,w=40;let s=cellRow(x0,30,[...Array(16).keys()].map(k=>k%4?'W':'L'),{w,h:36,cls:(v,i)=>i%4?'b':'h'});
s+=`<text class="el m" x="${x0}" y="96">state = sticks left; L at every multiple of 4</text>`;
const sv=document.getElementById('c25-wl');sv.setAttribute('viewBox','0 0 680 108');sv.innerHTML=s;
}

/* Figure 3: Grundy maze */
{
const R=5,W=new Set(['0,2','1,0','1,4','2,2','3,0']),G={};let fig=[4,4];const sv=document.getElementById('c25-maze');
const moves=(r,c)=>{const out=[];for(let x=c-1;x>=0&&!W.has(r+','+x);x--)out.push([r,x]);for(let y=r-1;y>=0&&!W.has(y+','+c);y--)out.push([y,c]);return out;};
for(let r=0;r<R;r++)for(let c=0;c<R;c++){if(W.has(r+','+c))continue;const st=new Set(moves(r,c).map(([a,b])=>G[a+','+b]));let m=0;while(st.has(m))m++;G[r+','+c]=m;}
const draw=()=>{const cs=60,x0=(680-R*cs)/2,y0=10,mv=moves(...fig);let s='';
  for(let r=0;r<R;r++)for(let c=0;c<R;c++){const k=r+','+c,wall=W.has(k),isF=r===fig[0]&&c===fig[1],reach=mv.some(([a,b])=>a===r&&b===c),win=reach&&G[k]===0;
    s+=`<rect class="nd ce ${wall?'k':isF?'b':win?'h':''}" x="${x0+c*cs}" y="${y0+r*cs}" width="${cs}" height="${cs}" ${wall?'':`data-r="${r}" data-c="${c}" data-appearance="pointer ${reach&&!win?'strong-blue-edge':''}"`}/>`;
    if(!wall)s+=`<text class="cv" x="${x0+c*cs+cs/2}" y="${y0+r*cs+cs/2+6}" text-anchor="middle" data-appearance="ignore-pointer size-${isF?18:15}">${isF?'@ '+G[k]:G[k]}</text>`;}
  sv.setAttribute('viewBox',`0 0 680 ${y0*2+R*cs}`);sv.innerHTML=s;
  const g=G[fig.join(',')],vals=mv.map(([a,b])=>G[a+','+b]),wins=mv.filter(([a,b])=>G[a+','+b]===0);
  document.getElementById('c25-mlog').innerHTML=!mv.length?'No move is possible from here: Grundy number 0, a <b>losing</b> square.':
    `Reachable Grundy numbers {${[...new Set(vals)].sort((a,b)=>a-b).join(', ')}}, so this square's Grundy number is mex = <b>${g}</b>. `+(g?`Winning: move to a 0 square (${wins.map(([a,b])=>a===fig[0]?`${fig[1]-b} left`:`${fig[0]-a} up`).join(' or ')}).`:'Every move reaches a nonzero square: a <b>losing</b> position.');};
sv.addEventListener('click',e=>{const t=e.target.closest('[data-r]');if(t){fig=[+t.dataset.r,+t.dataset.c];draw();}});
draw();
}

/* Figure 4: Grundy's game */
{
const f=[0,0,0];for(let n=3;n<=20;n++){const st=new Set();for(let a=1;a<n-a;a++)st.add(f[a]^f[n-a]);let m=0;while(st.has(m))m++;f[n]=m;}
const x0=20,w=32;let s=cellRow(x0,30,f.slice(1,21),{w,h:34,i0:1,cls:(v,i)=>i+1===8?'h':v===0?'g':''});
s+=`<text class="el m" x="${x0}" y="84">f(n) for n = 1 … 20 (grey: losing heaps)</text>`;
[[1,7],[2,6],[3,5]].forEach(([a,b],i)=>{const v=f[a]^f[b];s+=`<text class="el ${v===0?'r':''}" x="${x0+i*215}" y="116">${a} + ${b}: f(${a}) ⊕ f(${b}) = ${f[a]} ⊕ ${f[b]} = ${v}</text>`;});
s+=`<text class="nl" x="${x0}" y="146" data-appearance="fill-red">f(8) = mex{0, 1, 3} = 2: win by splitting into 1 + 7</text>`;
const sv=document.getElementById('c25-gg');sv.setAttribute('viewBox','0 0 680 160');sv.innerHTML=s;
}
