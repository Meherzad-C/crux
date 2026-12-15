import { arrowDefs, cellRow } from '../figures.js';

/* shared: draw the 3-track disk */
const disk=(o,cx,cy,mark)=>{const R=[150,110,70];
  R.forEach((r,t)=>{o.s+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--line)"/>`;
    for(let k=0;k<12;k++){const sec=t*12+k,a=Math.PI/2+k*2*Math.PI/12,rr=r-20,x=cx+rr*Math.cos(a),y=cy-rr*Math.sin(a),m=mark?mark(sec):null;
      if(m)o.s+=`<circle cx="${x}" cy="${y}" r="13" class="nd ce ${m.c}"/>`;o.s+=`<text class="${m?'nl':'ix'}" x="${x}" y="${y+4}" text-anchor="middle">${m&&m.l!==undefined?m.l:sec}</text>`;}});
  o.s+=`<circle cx="${cx}" cy="${cy}" r="18" class="nd ce g"/><text class="ix" x="${cx}" y="${cy+4}" text-anchor="middle">spindle</text>`;};

/* Figure 1: geometry */
{
const o={s:arrowDefs('c37-geo')};const cx=180,cy=170;disk(o,cx,cy,s=>s===30?{c:'h'}:s===11?{c:'b'}:null);
const a=Math.PI/2+6*2*Math.PI/12,hx=cx+64*Math.cos(a),hy=cy-64*Math.sin(a);
o.s+=`<line x1="${hx}" y1="${hy}" x2="${cx+170}" y2="${cy+150}" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><rect x="${hx-8}" y="${hy-6}" width="16" height="12" fill="var(--red)"/>`;
o.s+=`<path class="e" d="M${cx+120},${cy-110} A 162 162 0 0 0 ${cx-20},${cy-160}" fill="none" marker-end="url(#c37-geo-a)"/><text class="el m" x="${cx+100}" y="${cy-150}">rotation</text>`;
[['head over sector 30 (inner track)',40],['arm moves across tracks: a seek',64],['sector 11 is on the outer track',88],['tracks: 0–11 outer, 12–23 middle, 24–35 inner',120],['10,000 RPM ≈ 6 ms per rotation',152]].forEach(([t,y],i)=>o.s+=`<text class="el${i===0?' r':''}" x="380" y="${y}">${t}</text>`);
const sv=document.getElementById('c37-geo');sv.setAttribute('viewBox','0 0 680 340');sv.innerHTML=o.s;
}

/* Figure 2: skew */
{
let o='';const row=(y,l,a)=>{o+=`<text class="nl" x="100" y="${y+19}" text-anchor="end">${l}</text>`+cellRow(110,y,a.map(String),{w:44,h:28,cls:(v,i)=>v==='11'||v==='12'?'h':'',idx:false});};
row(20,'outer track',[0,1,2,3,4,5,6,7,8,9,10,11]);row(60,'middle track',[22,23,12,13,14,15,16,17,18,19,20,21]);
o+=`<text class="el m" x="110" y="110">the head finishes 11, moves in during two sector-times, and finds 12 arriving rather than just gone</text>`;
const sv=document.getElementById('c37-skew');sv.setAttribute('viewBox','0 0 680 120');sv.innerHTML=o;
}

/* Figure 3: I/O time */
{
const D={ch:{n:'Cheetah 15K.5',seek:4,rpm:15000,xfer:125,cap:'300 GB, SCSI'},ba:{n:'Barracuda',seek:9,rpm:7200,xfer:105,cap:'1 TB, SATA'}};
const SZ=[4,16,64,256,1024,4096,16384,65536,102400,262144,1048576];let d='ch';
const draw=()=>{const k=+document.getElementById('c37-sz').value,sz=SZ[k],dr=D[d];const lab=sz>=1024?(sz/1024)+' MB':sz+' KB';document.getElementById('c37-szv').textContent=lab;
  const rot=60000/dr.rpm/2,xf=sz/1024/dr.xfer*1000,T=dr.seek+rot+xf,R=(sz/1024)/(T/1000);let o='';const x0=150,W=480,mx=Math.max(T,14),X=t=>t/mx*W;
  o+=`<text class="nl" x="${x0-10}" y="38" text-anchor="end">one I/O</text>`;
  [[dr.seek,'seek','h'],[rot,'rotation','b'],[xf,'transfer','g']].reduce((x,[v,l,c])=>{const w=X(v);o+=`<rect class="nd ce ${c}" x="${x0+x}" y="20" width="${Math.max(w,1)}" height="28"/>`;if(w>96)o+=`<text class="el" x="${x0+x+w/2}" y="39" text-anchor="middle">${l} ${v<1?(v*1000).toFixed(0)+' µs':v.toFixed(1)+' ms'}</text>`;return x+w;},0);
  o+=`<text class="el" x="${x0}" y="70">T = ${dr.seek} + ${rot.toFixed(2)} + ${xf<1?xf.toFixed(3):xf.toFixed(1)} = ${T.toFixed(T<100?2:0)} ms</text>`;
  const L=v=>Math.log10(v/0.1)/Math.log10(2000)*W;
  o+=`<text class="nl" x="${x0-10}" y="108" text-anchor="end">throughput</text><rect class="nd ce h" x="${x0}" y="90" width="${Math.max(L(R),2)}" height="26"/><text class="el" x="${x0+Math.max(L(R),2)+8}" y="108">${R<10?R.toFixed(2):R.toFixed(0)} MB/s</text>`;
  o+=`<text class="nl" x="${x0-10}" y="144" text-anchor="end">peak</text><rect class="nd ce b" x="${x0}" y="126" width="${L(dr.xfer)}" height="26"/><text class="el" x="${x0+L(dr.xfer)+8}" y="144">${dr.xfer} MB/s</text>`;
  [0.1,1,10,100].forEach(v=>o+=`<text class="ix" x="${x0+L(v)}" y="170" text-anchor="middle">${v} MB/s</text>`);
  const sv=document.getElementById('c37-io');sv.setAttribute('viewBox','0 0 680 180');sv.innerHTML=o;
  document.getElementById('c37-iolog').innerHTML=`<b>${dr.n}</b> (${dr.cap}, ${dr.rpm.toLocaleString('en-US')} RPM): a ${lab} request takes <b>${T.toFixed(T<100?1:0)} ms</b> and achieves <b>${R<10?R.toFixed(2):R.toFixed(0)} MB/s</b>, ${(100*R/dr.xfer).toFixed(R/dr.xfer<0.01?2:0)}% of peak.`;
  document.querySelectorAll('[data-c37d]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c37d===d)));};
document.querySelectorAll('[data-c37d]').forEach(b=>b.addEventListener('click',()=>{d=b.dataset.c37d;draw();}));
document.getElementById('c37-sz').addEventListener('input',draw);draw();
}

/* Figure 4: scheduler */
{
const REQ=[16,8,33,5,21,2,34];let pol='fifo';
const trk=s=>Math.floor(s/12);
const run=(S)=>{let t=0,tr=2,ang=7;/* head just finished sector 30 at angle 6 */const out=[];let pend=REQ.slice();let dir=-1;
  const cost=s=>{const st=Math.abs(trk(s)-tr)*S,arr=(ang+st)%12,w=((s%12)-arr+120)%12;return {st,w,tot:st+w+1};};
  while(pend.length){let pick;
    if(pol==='fifo')pick=pend[0];
    else if(pol==='sptf')pick=pend.reduce((b,s)=>cost(s).tot<cost(b).tot?s:b);
    else if(pol==='sstf'){const md=Math.min(...pend.map(s=>Math.abs(trk(s)-tr)));pick=pend.find(s=>Math.abs(trk(s)-tr)===md);}
    else{let cand=pend.filter(s=>trk(s)===tr);
      if(!cand.length){if(pol==='scan'){let nt=tr;for(;;){if(nt+dir<0||nt+dir>2)dir=-dir;nt+=dir;if(pend.some(s=>trk(s)===nt))break;}cand=pend.filter(s=>trk(s)===nt);}
        else{const order=[0,1,2];const after=order.filter(x=>x>tr),cyc=after.concat(order.filter(x=>x<=tr));const nt=cyc.find(x=>pend.some(s=>trk(s)===x));cand=pend.filter(s=>trk(s)===nt);}}
      pick=Math.min(...cand);}
    const c=cost(pick);out.push({s:pick,...c,start:t});t+=c.tot;ang=(pick%12+1)%12;tr=trk(pick);pend=pend.filter(x=>x!==pick);}
  return {out,t};};
const draw=()=>{const S=+document.getElementById('c37-seek').value;document.getElementById('c37-seekv').textContent=S;const {out,t}=run(S);
  const ord={};out.forEach((r,i)=>ord[r.s]=i+1);const o={s:''};disk(o,170,170,s=>s===30?{c:'h',l:'H'}:ord[s]?{c:'b',l:ord[s]}:null);
  o.s+=`<text class="el m" x="170" y="336" text-anchor="middle">numbers = service order; H = head (after sector 30)</text>`;
  let y=24;o.s+=`<text class="nl" x="370" y="${y}">order</text><text class="nl" x="440" y="${y}">seek</text><text class="nl" x="500" y="${y}">rotate</text><text class="nl" x="570" y="${y}">done at</text>`;
  out.forEach((r,i)=>{y=46+i*24;o.s+=`<text class="el" x="370" y="${y}">${i+1}. sector ${r.s}</text><text class="el" x="450" y="${y}" text-anchor="middle">${r.st}</text><text class="el" x="515" y="${y}" text-anchor="middle">${r.w}</text><text class="el" x="595" y="${y}" text-anchor="middle">${r.start+r.tot}</text>`;});
  const seek=out.reduce((a,r)=>a+r.st,0),rot=out.reduce((a,r)=>a+r.w,0);
  o.s+=`<text class="nl r" x="370" y="${y+34}">total: ${t} sector-times</text><text class="el m" x="370" y="${y+54}">seeking ${seek}, rotating ${rot}, transferring ${out.length}</text>`;
  const sv=document.getElementById('c37-sched');sv.setAttribute('viewBox','0 0 680 346');sv.innerHTML=o.s;
  const all={};['fifo','sstf','scan','cscan','sptf'].forEach(p=>{const sv2=pol;pol=p;all[p]=run(S).t;pol=sv2;});
  document.getElementById('c37-slog').innerHTML=`Totals with seek ${S} per track: `+Object.entries(all).map(([p,v])=>`${{fifo:'FIFO',sstf:'SSTF',scan:'SCAN',cscan:'C-SCAN',sptf:'SPTF'}[p]} ${v}`).join(' · ')+'.';
  document.querySelectorAll('[data-c37p]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c37p===pol)));};
document.querySelectorAll('[data-c37p]').forEach(b=>b.addEventListener('click',()=>{pol=b.dataset.c37p;draw();}));
document.getElementById('c37-seek').addEventListener('input',draw);draw();
}
