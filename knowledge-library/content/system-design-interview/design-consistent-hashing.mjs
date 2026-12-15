import { svgTxt, arrowDefs } from '../figures.js';

/* shared helpers */
const H32=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return h>>>0;};
const COL=['var(--olive)','var(--blue)','light-dark(#b07d12,#e5b44d)','var(--ink)','light-dark(#8a4fb0,#c79ae6)','var(--muted)','light-dark(#2f8a4a,#6fd18e)','light-dark(#a33b6b,#ec8bb7)'];
const pol=(cx,cy,r,a)=>[cx+r*Math.sin(a),cy-r*Math.cos(a)];

/* Figure 1: live hash ring */
const VNS=[1,3,10,100,200];const KEYS=Array.from({length:10000},(_,i)=>H32('key-'+i));
let servers=[0,1,2,3],nextId=4,vn=1,prevOwner=null,lastMove=null;
const owners=()=>{const pts=[];servers.forEach(s=>{for(let v=0;v<vn;v++)pts.push([H32(`server-${s}#${v}`),s]);});pts.sort((a,b)=>a[0]-b[0]);
  const own=KEYS.map(k=>{let lo=0,hi=pts.length;while(lo<hi){const m=(lo+hi)>>1;if(pts[m][0]<k)hi=hi,lo=m+1;else hi=m;}return pts[lo%pts.length][1];});return {pts,own};};
const draw=()=>{
  const {pts,own}=owners(),svg=document.getElementById('c5-ring'),o=[],cx=180,cy=172,R=125,TAU=Math.PI*2,N=servers.length;
  const VH=Math.max(350,48+N*36+34);svg.setAttribute('viewBox',`0 0 720 ${VH}`);
  o.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`);
  o.push(svgTxt(cx,cy-4,'hash ring','el m'));o.push(svgTxt(cx,cy+12,`${N} servers × ${vn} point${vn>1?'s':''}`,'el m'));
  const ci=s=>COL[s%COL.length];
  KEYS.slice(0,60).forEach((k,i)=>{const [x,y]=pol(cx,cy,R-16,k/4294967296*TAU);o.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${ci(own[i])}"/>`);});
  pts.forEach(([p,s])=>{const a=p/4294967296*TAU;
    if(vn===1){const [x,y]=pol(cx,cy,R,a);o.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="${ci(s)}" stroke="var(--bg)" stroke-width="2"/>`);}
    else{const [x1,y1]=pol(cx,cy,R-6,a),[x2,y2]=pol(cx,cy,R+6,a);o.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ci(s)}" stroke-width="${vn>=100?1:2}"/>`);}});
  const cnt={};servers.forEach(s=>cnt[s]=0);own.forEach(s=>cnt[s]++);
  const BX=430,BW=230,mx=Math.max(...Object.values(cnt),10000/N*1.5);
  o.push(svgTxt(BX-40,24,'keys held (of 10,000)','nl','start'));
  servers.forEach((s,i)=>{const y=48+i*36;o.push(svgTxt(BX-40,y+13,'s'+s,'nl','start'));
    o.push(`<rect x="${BX}" y="${y}" width="${Math.max(2,cnt[s]/mx*BW)}" height="18" rx="3" fill="${ci(s)}"/>`);o.push(svgTxt(BX+cnt[s]/mx*BW+6,y+13,String(cnt[s]),'el','start'));});
  const ix=BX+10000/N/mx*BW;o.push(`<line x1="${ix}" x2="${ix}" y1="40" y2="${48+N*36}" stroke="var(--red)" stroke-dasharray="4 3" stroke-width="1.2"/>`);
  o.push(svgTxt(ix,48+N*36+16,'even share','el r'));
  svg.innerHTML=o.join('');
  const vals=servers.map(s=>cnt[s]),mean=10000/N,sd=Math.sqrt(vals.reduce((a,v)=>a+(v-mean)**2,0)/N);
  let mv='';if(lastMove)mv=`<span><b>${lastMove.c}</b>keys moved last change (consistent)</span><span><b data-appearance="metric-accent">${lastMove.m}</b>would move with hash % N</span>`;
  document.getElementById('c5-stats').innerHTML=`<span><b>${Math.round(sd/mean*100)}%</b>std. deviation of load vs mean</span>${mv}`;
  document.getElementById('c5-log').innerHTML=lastMove?`The change moved <b>${lastMove.c}</b> of 10,000 keys (only the affected arc). Re-placing with <code>hash % N</code> would have moved <b>${lastMove.m}</b>.`
    :(vn===1?'One point per server: partitions are uneven, so some servers hold far more keys than others.':`${vn} points per server: each server owns many small arcs, so loads are closer to the even share.`);
  document.querySelectorAll('#c5-vn button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.v===vn)));
  document.getElementById('c5-rem').disabled=N<=2;document.getElementById('c5-add').disabled=N>=8;
  prevOwner=own;
};
const change=fn=>{const before=prevOwner,oldN=servers.length;fn();const {own}=owners();const newN=servers.length;
  let c=0,m=0;KEYS.forEach((k,i)=>{if(own[i]!==before[i])c++;if(k%oldN!==k%newN)m++;});lastMove={c,m};draw();};
document.getElementById('c5-vn').innerHTML=VNS.map(v=>`<button class="btn" data-v="${v}">${v}</button>`).join('');
document.querySelectorAll('#c5-vn button').forEach(b=>b.addEventListener('click',()=>{vn=+b.dataset.v;lastMove=null;draw();}));
document.getElementById('c5-add').addEventListener('click',()=>change(()=>servers.push(nextId++)));
document.getElementById('c5-rem').addEventListener('click',()=>change(()=>servers.splice(1,1)));
document.getElementById('c5-reset').addEventListener('click',()=>{servers=[0,1,2,3];nextId=4;lastMove=null;draw();});
draw();

/* Figure 2: the book's rehashing example */
{
  const K=[18358617,26143584,18131146,35863496,34085809,27581703,38164978,22530351],svg=document.getElementById('c5-rehash'),o=[];
  svg.setAttribute('viewBox','0 0 720 300');
  const row=(y,N,title)=>{o.push(svgTxt(16,y+20,title,'nl','start'));const w=(720-170)/N;
    for(let s=0;s<N;s++){const x=150+s*w;o.push(`<rect class="nd" x="${x+8}" y="${y}" width="${w-16}" height="30" rx="6"/>`);o.push(svgTxt(x+w/2,y+20,`server index ${s}`,'nl'));
      let r=0;K.forEach((h,i)=>{if(h%N===s){const moved=N===3&&h%4!==s;o.push(svgTxt(x+w/2,y+52+r*16,`key${i}`,moved?'el r':'el'));r++;}});}};
  row(30,4,'hash % 4');row(170,3,'hash % 3');
  o.push(svgTxt(16,286,'orange: key now has a different server index (6 of 8)','el r','start'));
  svg.innerHTML=o.join('');
}

/* Figure 3: clockwise lookup, then adding s4 */
{
  const svg=document.getElementById('c5-two'),o=[arrowDefs('c5-two')],R=100,D=Math.PI/180;
  svg.setAttribute('viewBox','0 0 760 316');
  const ring=(cx,cy,servers,keys,arc,title)=>{
    o.push(svgTxt(cx,24,title,'nl'));
    o.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--muted)" stroke-width="1.5"/>`);
    if(arc){const [a0,a1]=arc,[x0,y0]=pol(cx,cy,R,a0*D),[x1,y1]=pol(cx,cy,R,a1*D);o.push(`<path d="M${x0},${y0}A${R},${R} 0 0 1 ${x1},${y1}" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round"/>`);}
    keys.forEach(([n,a,to])=>{const [x,y]=pol(cx,cy,R,a*D);o.push(`<circle cx="${x}" cy="${y}" r="4" class="fb"/>`);const [lx,ly]=pol(cx,cy,R-24,a*D);o.push(svgTxt(lx,ly+4,n,'el b'));
      const [ax,ay]=pol(cx,cy,R+10,(a+3)*D),[bx,by]=pol(cx,cy,R+10,(to-4)*D);o.push(`<path d="M${ax},${ay}A${R+10},${R+10} 0 0 1 ${bx},${by}" fill="none" stroke="var(--blue)" stroke-width="1.3" marker-end="url(#c5-two-b)"/>`);});
    servers.forEach(([n,a,hl])=>{const [x,y]=pol(cx,cy,R,a*D);o.push(`<circle cx="${x}" cy="${y}" r="8" class="${hl?'fr':'fo'}"/>`);const [lx,ly]=pol(cx,cy,R+30,a*D);o.push(svgTxt(lx,ly+4,n,hl?'nl r':'nl'));});
  };
  ring(190,174,[['s0',35],['s1',125],['s2',215],['s3',305]],[['key0',345,35],['key1',95,125],['key2',185,215],['key3',275,305]],null,'4 servers: go clockwise');
  ring(570,174,[['s0',35],['s1',125],['s2',215],['s3',305],['s4',8,1]],[['key0',345,8],['key1',95,125],['key2',185,215],['key3',275,305]],[305,368],'add s4: only key0 moves');
  o.push(svgTxt(570,306,'affected range: s4 back (anticlockwise) to s3','el r'));
  svg.innerHTML=o.join('');
}
