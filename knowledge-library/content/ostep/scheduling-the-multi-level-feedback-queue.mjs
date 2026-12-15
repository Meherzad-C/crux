import { arrowDefs } from '../figures.js';

/* Figure 1: queue snapshot */
{
let o=arrowDefs('c8-queues');const Q={8:['A','B'],4:['C'],1:['D']};
o+=`<text class="el m" x="40" y="20">high priority</text><text class="el m" x="40" y="${36+8*30+6}">low priority</text>`;
for(let q=8;q>=1;q--){const y=32+(8-q)*30;o+=`<text class="nl" x="70" y="${y+18}" text-anchor="end">Q${q}</text><line x1="80" y1="${y+13}" x2="${(Q[q]?130:620)}" y2="${y+13}" stroke="var(--line)"/>`;
 (Q[q]||[]).forEach((j,i)=>{const x=130+i*70;if(i)o+=`<line class="e" x1="${x-20}" y1="${y+13}" x2="${x-2}" y2="${y+13}" marker-end="url(#c8-queues-a)"/>`;o+=`<rect class="nd ce ${q===8?'h':'g'}" x="${x}" y="${y}" width="50" height="26" rx="5"/><text class="cv" x="${x+25}" y="${y+18}" text-anchor="middle">${j}</text>`;});}
o+=`<text class="el r" x="290" y="50">runs: A and B take turns (rules 1 and 2)</text><text class="el m" x="220" y="152">C waits</text><text class="el m" x="220" y="242">D waits</text>`;
const sv=document.getElementById('c8-queues');sv.setAttribute('viewBox','0 0 640 296');sv.innerHTML=o;
}

/* Figure 2: MLFQ simulator */
{
const SC=[{H:200,jobs:[{n:'A',a:0,rem:1e9}]},
 {H:200,jobs:[{n:'A',a:0,rem:1e9},{n:'B',a:100,rem:20}]},
 {H:200,jobs:[{n:'A',a:0,rem:1e9},{n:'B',a:50,rem:1e9,run:1,iod:9}]},
 {H:300,jobs:[{n:'A',a:0,rem:1e9},{n:'B',a:100,rem:1e9,run:5,iod:5},{n:'C',a:105,rem:1e9,run:5,iod:5}]},
 {H:300,jobs:[{n:'A',a:0,rem:1e9},{n:'B',a:100,rem:1e9,run:9,iod:1}]}];
let boost=false,rule='old';const QN=3,SL=10,AL=10,BP=50;
const sim=sc=>{const J=sc.jobs.map(j=>({...j,lvl:QN-1,used:0,burst:0,io:0,blk:-1,done:false,cpu:0}));const Q=[[],[],[]];const rec=[];let cur=null,sl=0;
  for(let t=0;t<sc.H;t++){
    J.forEach(j=>{if(j.a===t)Q[QN-1].push(j);});
    if(boost&&t>0&&t%BP===0){for(const q of Q)q.length=0;J.forEach(j=>{if(j.done||j.a>t)return;j.lvl=QN-1;j.used=0;if(j!==cur&&j.io===0)Q[QN-1].push(j);});if(cur)sl=0;}
    let h=-1;for(let l=QN-1;l>=0;l--)if(Q[l].length){h=l;break;}
    if(cur&&h>cur.lvl){Q[cur.lvl].unshift(cur);cur=null;}
    if(!cur&&h>=0){cur=Q[h].shift();sl=0;}
    if(cur){const j=cur;rec.push([j.n,j.lvl]);j.rem--;j.used++;j.cpu++;sl++;j.burst++;
      if(j.rem<=0){j.done=true;cur=null;}
      else{let blocked=j.run&&j.burst>=j.run;
        if(j.used>=AL&&(rule==='new'||!blocked)){j.lvl=Math.max(0,j.lvl-1);j.used=0;if(!blocked){Q[j.lvl].push(j);cur=null;}}
        if(blocked){j.burst=0;j.io=j.iod;j.blk=t;if(rule==='old')j.used=0;cur=null;}
        else if(cur&&sl>=SL){Q[j.lvl].push(j);cur=null;}}
    }else rec.push(null);
    J.forEach(j=>{if(j.io>0&&j.blk<t){j.io--;if(j.io===0)Q[j.lvl].push(j);}});
  }
  return {rec,J};};
const draw=()=>{const sc=SC[+document.getElementById('c8-sc').value],{rec,J}=sim(sc);const x0=60,W=600,k=W/sc.H,rowY=l=>24+(QN-1-l)*44;let o='';
  for(let l=QN-1;l>=0;l--){o+=`<text class="nl" x="${x0-10}" y="${rowY(l)+22}" text-anchor="end">Q${l}</text><line x1="${x0}" y1="${rowY(l)+34}" x2="${x0+W}" y2="${rowY(l)+34}" stroke="var(--line)"/>`;}
  if(boost)for(let t=BP;t<sc.H;t+=BP)o+=`<line x1="${x0+t*k}" y1="16" x2="${x0+t*k}" y2="${rowY(0)+34}" stroke="var(--red)" stroke-dasharray="3 3"/>`;
  let s=0;for(let i=1;i<=rec.length;i++){const a=rec[s],b=rec[i];if(i===rec.length||!a||!b||a[0]!==b[0]||a[1]!==b[1]){if(a){const c=a[0]==='A'?'k':a[0]==='B'?'h':'b',w=(i-s)*k;o+=`<rect class="nd ce ${c}" x="${x0+s*k}" y="${rowY(a[1])+8}" width="${w}" height="26"/>`;if(w>=16)o+=`<text class="cv${c==='k'?' w':''}" x="${x0+s*k+w/2}" y="${rowY(a[1])+26}" text-anchor="middle">${a[0]}</text>`;}s=i;}}
  for(let t=0;t<=sc.H;t+=50)o+=`<text class="ix" x="${x0+t*k}" y="${rowY(0)+52}" text-anchor="middle">${t}</text>`;
  o+=`<text class="el m" x="${x0+W}" y="${rowY(0)+68}" text-anchor="end">time (ms)</text>`;
  if(boost)o+=`<text class="el r" x="${x0}" y="${rowY(0)+68}">dashed: priority boost</text>`;
  const sv=document.getElementById('c8-sim');sv.setAttribute('viewBox',`0 0 680 ${rowY(0)+76}`);sv.innerHTML=o;
  const from=J.length>1?J[1].a:0,win=rec.slice(from),share=n=>Math.round(100*win.filter(r=>r&&r[0]===n).length/win.length);
  const B=J.find(j=>j.n==='B');
  document.getElementById('c8-log').innerHTML=`CPU share ${from?`after ${from} ms`:'overall'}: `+J.map(j=>`<b>${j.n} ${share(j.n)}%</b>`).join(', ')+(B&&B.done?`. B finished at ${rec.reduce((m,r,i)=>r&&r[0]==='B'?i+1:m,0)} ms.`:'.');
  document.querySelectorAll('[data-c8b]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c8b==='1')===boost)));
  document.querySelectorAll('[data-c8r]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c8r===rule)));};
document.getElementById('c8-sc').addEventListener('change',draw);
document.querySelectorAll('[data-c8b]').forEach(b=>b.addEventListener('click',()=>{boost=b.dataset.c8b==='1';draw();}));
document.querySelectorAll('[data-c8r]').forEach(b=>b.addEventListener('click',()=>{rule=b.dataset.c8r;draw();}));
draw();
}

/* Figure 3: longer slices lower down */
{
let o='';const x0=150,k=2.15,rowY=l=>20+(2-l)*40;
for(let l=2;l>=0;l--)o+=`<text class="nl" x="${x0-12}" y="${rowY(l)+20}" text-anchor="end">Q${l} · ${[10,20,40][2-l]} ms slice</text>`;
let t=0;const seg=(l,len,n)=>{o+=`<rect class="nd ce ${n==='A'?'k':'h'}" x="${x0+t*k}" y="${rowY(l)+2}" width="${len*k}" height="26"/><text class="cv${n==='A'?' w':''}" x="${x0+(t+len/2)*k}" y="${rowY(l)+20}" text-anchor="middle">${n}</text>`;t+=len;};
seg(2,10,'A');seg(2,10,'B');seg(1,20,'A');seg(1,20,'B');seg(0,40,'A');seg(0,40,'B');seg(0,40,'A');seg(0,40,'B');
for(let s=0;s<=240;s+=40)o+=`<text class="ix" x="${x0+s*k}" y="150" text-anchor="middle">${s}</text>`;
o+=`<text class="el m" x="${x0}" y="168">time (ms)</text>`;
const sv=document.getElementById('c8-slices');sv.setAttribute('viewBox','0 0 680 176');sv.innerHTML=o;
}
