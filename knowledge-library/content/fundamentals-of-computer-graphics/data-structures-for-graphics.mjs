import { arrowDefs, svgTxt } from '../figures.js';

/* Chapter 12 figures */
{
const $=id=>document.getElementById(id);
const fx=(v,d=2)=>{let s=(+v).toFixed(d);if(/^-0\.?0*$/.test(s))s=s.slice(1);return s.replace('-','−');};
const svgPt=(sv,e,W,H)=>{const m=sv.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [q.x,q.y];};
/* Figure 1: storage */
{
let o='';const V={a:[40,190],b:[150,150],c:[100,60],d:[190,230]};
[['a','b','c'],['b','d','c'],['a','d','b']].forEach(t=>o+=`<path d="M${t.map(k=>V[k]).join('L')}Z" class="fm" data-figure-style="opacity:.6;stroke:var(--ink)"/>`);
Object.entries(V).forEach(([k,p],i)=>o+=`<circle class="fr" cx="${p[0]}" cy="${p[1]}" r="5"/>`+svgTxt(p[0]+(k==='a'?-10:10),p[1]+4,`${k} (${i})`,'ix',k==='a'?'end':'start'));
o+=svgTxt(110,268,'separate: 9 positions stored','ix')+svgTxt(110,284,'indexed: 4 positions + (0,1,2) (1,3,2) (0,3,1)','ix');
// fan
const fc=[330,150];o+=svgTxt(330,40,'fan [0 1 2 3 4 5]','el');
const fp=[0,1,2,3,4].map(k=>{const a=Math.PI*(0.15+k*0.17);return [fc[0]+80*Math.cos(a),fc[1]-80*Math.sin(a)];});
for(let k=0;k<4;k++)o+=`<path d="M${fc}L${fp[k]}L${fp[k+1]}Z" class="fb" data-figure-style="opacity:${0.3+k*0.12};stroke:var(--ink)"/>`;
o+=svgTxt(fc[0],fc[1]+16,'0','ix');fp.forEach((p,k)=>o+=svgTxt(p[0],p[1]-6,k+1,'ix'));
// strip
o+=svgTxt(330,190,'strip [0 1 2 3 4 5 6 7]','el');for(let k=0;k<6;k++){const P=i=>[255+Math.floor(i/2)*45+(i%2)*22,i%2?255:215];o+=`<path d="M${P(k)}L${P(k+1)}L${P(k+2)}Z" class="fr" data-figure-style="opacity:${0.25+0.1*(k%3)};stroke:var(--ink)"/>`;}
for(let i=0;i<8;i++){const p=[255+Math.floor(i/2)*45+(i%2)*22,i%2?255:215];o+=svgTxt(p[0],p[1]+(i%2?14:-5),i,'ix');}
// bars
o+=svgTxt(570,40,'relative index storage','el');const L=[1,2,3,4,8,16,100];L.forEach((n,i)=>{const v=(n+2)/(3*n),h=v*150;o+=`<rect x="${486+i*24}" y="${210-h}" width="18" height="${h}" class="fb" data-figure-style="opacity:.75"/>`+svgTxt(495+i*24,226,n,'ix')+svgTxt(495+i*24,204-h,v.toFixed(2).replace('0.','.'),'ix');});
o+=svgTxt(570,244,'strip length n','ix');
const sv=$('c12-store');sv.setAttribute('viewBox','0 0 680 294');sv.innerHTML=o;
}

/* Figure 2: half-edge structure */
{
const P=[[0,0]];for(let k=0;k<6;k++){const a=k*Math.PI/3;P.push([Math.cos(a),Math.sin(a)]);}P.push([1.9,0.55],[1.9,-0.75],[-0.2,-1.75]);
const T=[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,6],[0,6,1],[1,7,2],[1,8,7],[6,8,1],[5,9,6]];
const H=[];T.forEach((t,f)=>{const b=H.length;for(let k=0;k<3;k++)H.push({from:t[k],to:t[(k+1)%3],f,next:b+(k+1)%3,pair:-1});});
const key={};H.forEach((h,i)=>key[h.from+','+h.to]=i);H.forEach(h=>{const q=key[h.to+','+h.from];h.pair=q===undefined?-1:q;});
const out=P.map((_,v)=>H.findIndex(h=>h.from===v));
let sel={type:'v',id:0};
const S=95,O=[260,170],X=p=>[O[0]+p[0]*S,O[1]-p[1]*S];
const draw=()=>{const step=+$('c12-hstep').value;let seq=[],note='';
  if(sel.type==='v'){let h=out[sel.id];const start=h;let guard=0;
    // at a boundary vertex, start from the most counterclockwise outgoing half-edge so the clockwise walk covers the whole fan
    let s0=H.findIndex(hh=>hh.from===sel.id&&H[hh.next]&&H[H[hh.next].next].pair===-1);
    h=s0>=0?s0:start;const st=h;
    do{seq.push(h);const pr=H[h].pair;if(pr<0){note=' Reached a boundary edge (no pair), so the walk stops.';break;}h=H[pr].next;guard++;}while(h!==st&&guard<20);
  }else{let h=T[sel.id]?H.findIndex(hh=>hh.f===sel.id):0;const st=h;do{seq.push(h);h=H[h].next;}while(h!==st);}
  const shown=seq.slice(0,step>=8?seq.length:step+1);$('c12-hstepv').textContent=step>=8?'all':step;
  let o=arrowDefs('c12-h');
  T.forEach((t,f)=>{const c=t.map(v=>X(P[v]));o+=`<path data-f="${f}" d="M${c.join('L')}Z" data-figure-style="fill:${sel.type==='f'&&sel.id===f?'var(--blue-soft)':'var(--surface)'};stroke:var(--line);cursor:pointer"/>`;});
  H.forEach((h,i)=>{const a=X(P[h.from]),b=X(P[h.to]),c=X(T[h.f].map(v=>P[v]).reduce((s,p)=>[s[0]+p[0]/3,s[1]+p[1]/3],[0,0]));
    const sh=(p)=>[p[0]+(c[0]-p[0])*0.16,p[1]+(c[1]-p[1])*0.16],A=sh(a),B=sh(b),m=[A[0]+(B[0]-A[0])*0.12,A[1]+(B[1]-A[1])*0.12],n=[A[0]+(B[0]-A[0])*0.82,A[1]+(B[1]-A[1])*0.82];
    const k=shown.indexOf(i),on=k>=0;o+=`<path d="M${m}L${n}" class="e${on?' r':''}" data-figure-style="stroke-width:${on?2.6:1};opacity:${on?1:.45}" marker-end="url(#c12-h-${on?'r':'a'})"/>`;
    if(on)o+=svgTxt((m[0]+n[0])/2,(m[1]+n[1])/2-4,k+1,'ix r');});
  P.forEach((p,v)=>{const q=X(p);o+=`<circle data-v="${v}" cx="${q[0]}" cy="${q[1]}" r="8" data-figure-style="fill:${sel.type==='v'&&sel.id===v?'var(--red)':'var(--ink)'};stroke:var(--bg);stroke-width:2;cursor:pointer"/>`;});
  o+=svgTxt(520,40,`${H.length} half-edges, ${T.length} faces`,'ix','start')+svgTxt(520,60,`${H.filter(h=>h.pair<0).length} boundary half-edges`,'ix','start');
  const sv=$('c12-he');sv.setAttribute('viewBox','0 0 680 360');sv.innerHTML=o;
  $('c12-hlog').textContent=sel.type==='v'?`Around vertex ${sel.id}: ${seq.length} outgoing half-edges found by h = h.pair.next, each in constant time.${note}`:`Face ${sel.id}: 3 half-edges found by h = h.next.`;};
$('c12-he').addEventListener('click',e=>{const v=e.target.getAttribute('data-v'),f=e.target.getAttribute('data-f');if(v!==null)sel={type:'v',id:+v};else if(f!==null)sel={type:'f',id:+f};draw();});
$('c12-hstep').oninput=draw;draw();
}

/* Figure 3: scene graph pendulum */
{
const R=a=>[[Math.cos(a),-Math.sin(a),0],[Math.sin(a),Math.cos(a),0],[0,0,1]],Tr=(x,y)=>[[1,0,x],[0,1,y],[0,0,1]];
const mm=(A,B)=>A.map((r,i)=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0))),ap=(M,p)=>[M[0][0]*p[0]+M[0][1]*p[1]+M[0][2],M[1][0]*p[0]+M[1][1]*p[1]+M[1][2]];
const draw=()=>{const th=+$('c12-th').value*Math.PI/180,ph=+$('c12-ph').value*Math.PI/180,px=+$('c12-px').value/10;$('c12-thv').textContent=$('c12-th').value+'°';$('c12-phv').textContent=fx($('c12-ph').value,0)+'°';$('c12-pxv').textContent=fx(px,1);
  const M3=mm(Tr(px,0),R(th)),b=[0,-1.6],Md=mm(M3,mm(Tr(...b),R(ph)));
  const S=70,O=[200,40],X=p=>[O[0]+p[0]*S,O[1]-p[1]*S];let o='';
  o+=`<line class="e" x1="60" y1="${O[1]}" x2="340" y2="${O[1]}" data-figure-style="stroke-width:3"/>`;
  const piece=(M,len,cls)=>{const q=[[-0.12,0.1],[0.12,0.1],[0.12,-len-0.1],[-0.12,-len-0.1]].map(p=>X(ap(M,p)));return `<path d="M${q.join('L')}Z" class="${cls}" data-figure-style="opacity:.8;stroke:var(--ink)"/>`;};
  o+=piece(M3,1.6,'fb')+piece(Md,1.2,'fr');[[M3,[0,0]],[M3,b]].forEach(([M,p])=>{const q=X(ap(M,p));o+=`<circle cx="${q[0]}" cy="${q[1]}" r="5" class="fk"/>`;});
  o+=svgTxt(X(ap(M3,[0,0]))[0]+10,O[1]+16,'p','ix','start')+svgTxt(X(ap(M3,b))[0]+10,X(ap(M3,b))[1],'b','ix','start');
  // graph
  const nd=(x,y,t,hl)=>`<rect x="${x-62}" y="${y-14}" width="124" height="28" rx="6" class="nd ce${hl?' h':''}"/>`+svgTxt(x,y+5,t,'ix');
  o+=nd(500,40,'root: translate(p)')+`<line class="e" x1="500" y1="54" x2="500" y2="76"/>`+nd(500,90,'rotate(θ): top piece')+`<line class="e" x1="500" y1="104" x2="500" y2="126"/>`+nd(500,140,'translate(b)')+`<line class="e" x1="500" y1="154" x2="500" y2="176"/>`+nd(500,190,'rotate(φ): bottom piece',1);
  o+=svgTxt(420,236,'stack while drawing the bottom piece:','ix','start')+svgTxt(420,254,'T(p) · R(θ) · T(b) · R(φ)','nl mono','start');
  const sv=$('c12-pend');sv.setAttribute('viewBox','0 0 680 270');sv.innerHTML=o;
  const tip=ap(Md,[0,-1.2]);$('c12-plog').textContent=`Bottom tip in world coordinates: (${fx(tip[0])}, ${fx(tip[1])}), from M_d = M₃ · translate(b) · rotate(φ) applied to its local point (0, −1.2).`;};
['th','ph','px'].forEach(k=>$('c12-'+k).oninput=draw);draw();
}

/* Figure 4: slab test */
{
const draw=()=>{const ang=+$('c12-ra').value*Math.PI/180,y0=+$('c12-ry').value/10,vert=$('c12-vert').checked;$('c12-rav').textContent=$('c12-ra').value+'°';$('c12-ryv').textContent=fx(y0,1);
  const B={x0:-1,x1:1.4,y0:-0.6,y1:0.7};let e,d;if(vert){e=[y0,-1.6];d=[0,1];}else{e=[-2.6,y0];d=[Math.cos(ang),Math.sin(ang)];}
  const ax=1/d[0],ay=1/d[1];let tx0,tx1,ty0,ty1;
  if(ax>=0){tx0=ax*(B.x0-e[0]);tx1=ax*(B.x1-e[0]);}else{tx0=ax*(B.x1-e[0]);tx1=ax*(B.x0-e[0]);}
  if(ay>=0){ty0=ay*(B.y0-e[1]);ty1=ay*(B.y1-e[1]);}else{ty0=ay*(B.y1-e[1]);ty1=ay*(B.y0-e[1]);}
  const hit=!(tx0>ty1||ty0>tx1),S=70,O=[200,150],X=p=>[O[0]+p[0]*S,O[1]-p[1]*S];let o=arrowDefs('c12-sl');
  o+=`<rect x="${X([B.x0,0])[0]}" y="0" width="${(B.x1-B.x0)*S}" height="300" data-figure-style="fill:var(--blue);opacity:.12"/><rect x="0" y="${X([0,B.y1])[1]}" width="400" height="${(B.y1-B.y0)*S}" data-figure-style="fill:var(--red);opacity:.12"/>`;
  o+=`<rect x="${X([B.x0,B.y1])[0]}" y="${X([B.x0,B.y1])[1]}" width="${(B.x1-B.x0)*S}" height="${(B.y1-B.y0)*S}" fill="none" class="e" data-figure-style="stroke-width:2.4"/>`;
  o+=`<path class="e${hit?' r':''}" data-figure-style="stroke-width:2" marker-end="url(#c12-sl-${hit?'r':'a'})" d="M${X(e)}L${X([e[0]+d[0]*6,e[1]+d[1]*6])}"/><circle class="fk" cx="${X(e)[0]}" cy="${X(e)[1]}" r="5"/>`;
  const L0=430,LW=230,tr=[-1,6],T=t=>L0+(Math.max(tr[0]-0.3,Math.min(tr[1]+0.3,t))-tr[0])/(tr[1]-tr[0])*LW;
  const bar=(a,b,y,col,lab)=>{const empty=a>b;return `<line x1="${T(a)}" y1="${y}" x2="${T(b)}" y2="${y}" data-figure-style="stroke:${col};stroke-width:8;opacity:${empty?0.25:0.8}"/>`+svgTxt(L0-6,y+4,lab,'ix','end')+svgTxt(L0,y+20,`[${f(a)}, ${f(b)}]`,'ix','start');};
  const f=v=>v===Infinity?'+∞':v===-Infinity?'−∞':Number.isNaN(v)?'NaN':fx(v,2);
  o+=`<line class="e" x1="${L0}" y1="230" x2="${L0+LW}" y2="230"/>`;for(let t=-1;t<=6;t++)o+=svgTxt(T(t),246,t,'ix');o+=svgTxt(L0+LW/2,262,'t','ix');
  o+=bar(tx0,tx1,120,'var(--blue)','x slab')+bar(ty0,ty1,160,'var(--red)','y slab');
  if(hit){const a=Math.max(tx0,ty0),b=Math.min(tx1,ty1);o+=`<line x1="${T(a)}" y1="200" x2="${T(b)}" y2="200" data-figure-style="stroke:var(--ink);stroke-width:8"/>`+svgTxt(L0-6,204,'overlap','ix','end');}
  const sv=$('c12-slab');sv.setAttribute('viewBox','0 0 690 272');sv.innerHTML=o;
  $('c12-slog').textContent=`${vert?'Vertical ray: 1/dₓ = +∞, so the x interval is '+(tx0===-Infinity?'(−∞, +∞): the origin is inside the x slab.':'empty or infinite: the origin is outside the x slab.')+' ':''}x interval [${f(tx0)}, ${f(tx1)}], y interval [${f(ty0)}, ${f(ty1)}]: ${hit?'they overlap, so the ray hits the box.':'no overlap, so it misses.'}`;};
['ra','ry'].forEach(k=>$('c12-'+k).oninput=draw);$('c12-vert').onchange=draw;draw();
}

/* Figure 5: acceleration structures */
{
let ac=1;let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const ALL=[];for(let i=0;i<200;i++)ALL.push({x:0.6+rnd()*9.2,y:0.4+rnd()*5.2,r:0.1+rnd()*0.22});
const draw=()=>{const ang=+$('c12-ba').value*Math.PI/180,N=+$('c12-bn').value,G=+$('c12-gc').value;$('c12-bav').textContent=$('c12-ba').value+'°';$('c12-bnv').textContent=N;$('c12-gcv').textContent=G;
  document.querySelectorAll('.chapter-text [data-ac]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ac===ac?'true':'false'));
  const objs=ALL.slice(0,N),e=[-0.3,2.4],d=[Math.cos(ang),Math.sin(ang)],S=60,X=p=>[20+p[0]*S,20+(6-p[1])*S];
  const hitC=c=>{const ox=e[0]-c.x,oy=e[1]-c.y,b=ox*d[0]+oy*d[1],cc=ox*ox+oy*oy-c.r*c.r,D=b*b-cc;if(D<0)return Infinity;const t=-b-Math.sqrt(D);return t>0?t:Infinity;};
  const boxHit=(B,t1)=>{let a=-Infinity,b=t1;for(const k of [0,1]){const inv=1/d[k],o=e[k];let p=(B[k][0]-o)*inv,q=(B[k][1]-o)*inv;if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q);}return a<=b&&b>0;};
  let o='',tested=new Set(),boxes=0,best=Infinity,bestObj=null;const visBoxes=[],visCells=[];
  if(ac===0){objs.forEach((c,i)=>{tested.add(i);const t=hitC(c);if(t<best){best=t;bestObj=i;}});}
  else if(ac===1){const build=(ids,axis)=>{const bx=[[Infinity,-Infinity],[Infinity,-Infinity]];ids.forEach(i=>{const c=objs[i];bx[0][0]=Math.min(bx[0][0],c.x-c.r);bx[0][1]=Math.max(bx[0][1],c.x+c.r);bx[1][0]=Math.min(bx[1][0],c.y-c.r);bx[1][1]=Math.max(bx[1][1],c.y+c.r);});
      if(ids.length<=2)return {box:bx,leaf:ids};const s=ids.slice().sort((a,b)=>(axis?objs[a].y-objs[b].y:objs[a].x-objs[b].x)),m=s.length>>1;return {box:bx,l:build(s.slice(0,m),1-axis),r:build(s.slice(m),1-axis)};};
    const root=build(objs.map((_,i)=>i),0);const all=[];const collect=n=>{all.push(n.box);if(!n.leaf){collect(n.l);collect(n.r);}};collect(root);
    all.forEach(B=>o+=`<rect x="${X([B[0][0],B[1][1]])[0]}" y="${X([B[0][0],B[1][1]])[1]}" width="${(B[0][1]-B[0][0])*S}" height="${(B[1][1]-B[1][0])*S}" fill="none" data-figure-style="stroke:var(--line);stroke-width:.8"/>`);
    const trav=n=>{boxes++;if(!boxHit(n.box,best))return;visBoxes.push(n.box);if(n.leaf){n.leaf.forEach(i=>{tested.add(i);const t=hitC(objs[i]);if(t<best){best=t;bestObj=i;}});return;}trav(n.l);trav(n.r);};trav(root);}
  else{const W=10,H=6,gx=G,gy=Math.max(2,Math.round(G*0.6)),cw=W/gx,ch=H/gy,cells=Array.from({length:gx*gy},()=>[]);
    objs.forEach((c,i)=>{for(let a=Math.max(0,Math.floor((c.x-c.r)/cw));a<=Math.min(gx-1,Math.floor((c.x+c.r)/cw));a++)for(let b=Math.max(0,Math.floor((c.y-c.r)/ch));b<=Math.min(gy-1,Math.floor((c.y+c.r)/ch));b++)cells[b*gx+a].push(i);});
    for(let a=0;a<=gx;a++)o+=`<line x1="${X([a*cw,0])[0]}" y1="${X([0,0])[1]}" x2="${X([a*cw,0])[0]}" y2="${X([0,6])[1]}" data-figure-style="stroke:var(--line);stroke-width:.7"/>`;
    for(let b=0;b<=gy;b++)o+=`<line x1="${X([0,0])[0]}" y1="${X([0,b*ch])[1]}" x2="${X([10,0])[0]}" y2="${X([0,b*ch])[1]}" data-figure-style="stroke:var(--line);stroke-width:.7"/>`;
    // walk cells (entry at x = 0)
    let t=(0-e[0])/d[0],p=[e[0]+t*d[0],e[1]+t*d[1]];let i=0,j=Math.floor(p[1]/ch);const sx=1,sy=d[1]>=0?1:-1;
    let txn=((i+1)*cw-e[0])/d[0],tyn=d[1]!==0?(((j+(sy>0?1:0))*ch-e[1])/d[1]):Infinity;const dtx=cw/Math.abs(d[0]),dty=d[1]!==0?ch/Math.abs(d[1]):Infinity;let tc=t;
    while(i>=0&&i<gx&&j>=0&&j<gy){visCells.push([i,j]);boxes++;const tExit=Math.min(txn,tyn);let cellBest=Infinity,cb=null;cells[j*gx+i].forEach(k=>{tested.add(k);const tt=hitC(objs[k]);if(tt<cellBest){cellBest=tt;cb=k;}});
      if(cellBest<=tExit+1e-9){best=cellBest;bestObj=cb;break;}if(txn<tyn){i+=sx;txn+=dtx;}else{j+=sy;tyn+=dty;}}
    visCells.forEach(([a,b])=>o+=`<rect x="${X([a*cw,(b+1)*ch])[0]}" y="${X([a*cw,(b+1)*ch])[1]}" width="${cw*S}" height="${ch*S}" data-figure-style="fill:var(--blue);opacity:.15"/>`);}
  visBoxes.forEach(B=>o+=`<rect x="${X([B[0][0],B[1][1]])[0]}" y="${X([B[0][0],B[1][1]])[1]}" width="${(B[0][1]-B[0][0])*S}" height="${(B[1][1]-B[1][0])*S}" fill="none" data-figure-style="stroke:var(--blue);stroke-width:1.6"/>`);
  objs.forEach((c,i)=>{const q=X([c.x,c.y]);o+=`<circle cx="${q[0]}" cy="${q[1]}" r="${c.r*S}" data-figure-style="fill:${i===bestObj?'var(--red)':'var(--muted)'};opacity:${i===bestObj?0.9:0.35};stroke:${tested.has(i)?'var(--ink)':'none'};stroke-width:1.4"/>`;});
  const end=best<Infinity?best:14;o+=`<line x1="${X(e)[0]}" y1="${X(e)[1]}" x2="${X([e[0]+d[0]*end,e[1]+d[1]*end])[0]}" y2="${X([e[0]+d[0]*end,e[1]+d[1]*end])[1]}" class="e r" data-figure-style="stroke-width:2"/>`;
  const sv=$('c12-accel');sv.setAttribute('viewBox','0 0 640 400');sv.innerHTML=`<clipPath id="c12-acc"><rect x="0" y="0" width="640" height="400"/></clipPath><g clip-path="url(#c12-acc)">${o}</g>`;
  $('c12-alog').textContent=`${['Brute force','BVH','Uniform grid'][ac]}: ${tested.size} of ${N} circles tested`+(ac===1?`, ${boxes} box tests`:ac===2?`, ${visCells.length} cells walked`:'')+`. ${bestObj!==null?'First hit found.':'The ray misses everything.'}`;};
document.querySelectorAll('.chapter-text [data-ac]').forEach(b=>b.onclick=()=>{ac=+b.dataset.ac;draw();});['ba','bn','gc'].forEach(k=>$('c12-'+k).oninput=draw);draw();
}

/* Figure 6: 2D BSP tree */
{
const SEG=[[[1,1],[3.2,1.4]],[[4,0.6],[4.4,3.2]],[[1.4,3],[3.2,2.2]],[[2.2,4.4],[5.2,4]],[[5.4,1.4],[6.6,2.8]],[[0.6,2],[1.6,4.2]]];
const ORD=[[0,1,2,3,4,5],[1,0,3,2,5,4],[2,4,0,5,1,3],[3,5,1,0,4,2],[4,2,5,3,0,1],[5,3,4,1,2,0]];
let eye=[5.6,4.5],tree=null,pieces=0,cuts=0;
const side=(n,p)=>{const [a,b]=n.seg,nx=-(b[1]-a[1]),ny=b[0]-a[0];return nx*(p[0]-a[0])+ny*(p[1]-a[1]);};
const insert=(node,seg,label)=>{if(!node){pieces++;return {seg,label,neg:null,pos:null};}
  const fa=side(node,seg[0]),fb=side(node,seg[1]),z=v=>Math.abs(v)<1e-6?0:v,A=z(fa),B=z(fb);
  if(A<=0&&B<=0)node.neg=insert(node.neg,seg,label);else if(A>=0&&B>=0)node.pos=insert(node.pos,seg,label);
  else{cuts++;const t=A/(A-B),m=[seg[0][0]+t*(seg[1][0]-seg[0][0]),seg[0][1]+t*(seg[1][1]-seg[0][1])];const s1=[seg[0],m],s2=[m,seg[1]];
    if(A<0){node.neg=insert(node.neg,s1,label+'a');node.pos=insert(node.pos,s2,label+'b');}else{node.pos=insert(node.pos,s1,label+'a');node.neg=insert(node.neg,s2,label+'b');}}
  return node;};
const build=k=>{tree=null;pieces=0;cuts=0;ORD[k].forEach(i=>{tree=insert(tree,SEG[i],String.fromCharCode(65+i));});};
const S=64,O=[20,352],X=p=>[O[0]+p[0]*S,O[1]-p[1]*S],U=q=>[(q[0]-O[0])/S,(O[1]-q[1])/S];
const draw=()=>{const k=+$('c12-bso').value;$('c12-bsov').textContent=k;build(k);
  const order=[];const walk=n=>{if(!n)return;if(side(n,eye)<0){walk(n.pos);order.push(n);walk(n.neg);}else{walk(n.neg);order.push(n);walk(n.pos);}};walk(tree);
  let o=`<rect x="${O[0]}" y="${O[1]-5*S}" width="${7*S}" height="${5*S}" class="nd" data-figure-style="opacity:.3"/>`;
  const lines=n=>{if(!n)return;const [a,b]=n.seg,d=[b[0]-a[0],b[1]-a[1]];o+=`<line x1="${X([a[0]-d[0]*8,a[1]-d[1]*8])[0]}" y1="${X([a[0]-d[0]*8,a[1]-d[1]*8])[1]}" x2="${X([a[0]+d[0]*8,a[1]+d[1]*8])[0]}" y2="${X([a[0]+d[0]*8,a[1]+d[1]*8])[1]}" data-figure-style="stroke:var(--line);stroke-dasharray:3 4"/>`;lines(n.neg);lines(n.pos);};
  o+=`<clipPath id="c12-bc"><rect x="${O[0]}" y="${O[1]-5*S}" width="${7*S}" height="${5*S}"/></clipPath><g clip-path="url(#c12-bc)">`;lines(tree);o+='</g>';
  order.forEach((n,i)=>{const [a,b]=n.seg,h=i/(order.length-1||1);o+=`<line x1="${X(a)[0]}" y1="${X(a)[1]}" x2="${X(b)[0]}" y2="${X(b)[1]}" data-figure-style="stroke:hsl(${20+h*190} 75% 48%);stroke-width:4"/>`;
    if($('c12-bspn').checked){const m=X([(a[0]+b[0])/2,(a[1]+b[1])/2]);o+=`<circle cx="${m[0]}" cy="${m[1]}" r="9" data-figure-style="fill:var(--bg);stroke:var(--ink)"/>`+svgTxt(m[0],m[1]+4,i+1,'ix');}});
  const q=X(eye);o+=`<circle id="c12-eye" cx="${q[0]}" cy="${q[1]}" r="9" data-figure-style="fill:var(--ink);cursor:grab"/>`+svgTxt(q[0]+12,q[1]+4,'eye','ix','start');
  // tree diagram
  let ty=0;const place=(n,depth)=>{if(!n)return null;const l=place(n.neg,depth+1);const me={n,x:0,y:depth};me.x=ty++;const r=place(n.pos,depth+1);me.l=l;me.r=r;return me;};
  const pt=place(tree,0);const TX=x=>592+(x-(pieces-1)/2)*17,TY=y=>44+y*44;
  const dt=m=>{if(!m)return;[m.l,m.r].forEach((c,j)=>{if(c){o+=`<line x1="${TX(m.x)}" y1="${TY(m.y)}" x2="${TX(c.x)}" y2="${TY(c.y)}" class="e" data-figure-style="stroke-dasharray:${j?'0':'4 2'}"/>`;dt(c);}});o+=`<circle cx="${TX(m.x)}" cy="${TY(m.y)}" r="9" class="nd ce"/>`+svgTxt(TX(m.x),TY(m.y)+4,m.n.label,'ix');};dt(pt);
  o+=svgTxt(592,16,'tree (dashed = negative side)','ix');
  const sv=$('c12-bsp');sv.setAttribute('viewBox','0 0 690 372');sv.innerHTML=o;
  $('c12-blog').textContent=`Build order ${ORD[k].map(i=>String.fromCharCode(65+i)).join(', ')}: ${cuts} cut${cuts===1?'':'s'}, ${pieces} nodes. Drawing order from this eye: ${order.map(n=>n.label).join(' → ')}.`;};
let dragging=false;const sv=$('c12-bsp');sv.style.touchAction='none';
sv.addEventListener('pointerdown',e=>{if(e.target.id==='c12-eye'||true){dragging=true;eye=U(svgPt(sv,e));eye=[Math.max(0,Math.min(7,eye[0])),Math.max(0,Math.min(5,eye[1]))];draw();}});
sv.addEventListener('pointermove',e=>{if(!dragging)return;eye=U(svgPt(sv,e));eye=[Math.max(0,Math.min(7,eye[0])),Math.max(0,Math.min(5,eye[1]))];draw();});
window.addEventListener('pointerup',()=>dragging=false);
$('c12-bso').oninput=draw;$('c12-bspn').onchange=draw;draw();
}

/* Figure 7: tiled arrays */
{
let tl=1,sel=[3,2];const NX=8,NY=6;
const idx=(x,y)=>{if(tl===0)return x+NX*y;const n=tl===1?2:4,Bx=NX/n;return n*n*(Bx*Math.floor(y/n)+Math.floor(x/n))+(y%n)*n+(x%n);};
const draw=()=>{document.querySelectorAll('.chapter-text [data-tl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tl===tl?'true':'false'));
  const C=44,O=[30,20];let o='';const n=tl===0?0:tl===1?2:4;
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const X=O[0]+x*C,Y=O[1]+(NY-1-y)*C,isSel=x===sel[0]&&y===sel[1],nb=Math.abs(x-sel[0])+Math.abs(y-sel[1])===1;
    const tint=n?((Math.floor(x/n)+Math.floor(y/n))&1?'var(--surface)':'var(--blue-soft)'):'var(--surface)';
    o+=`<rect data-c="${x},${y}" x="${X}" y="${Y}" width="${C-2}" height="${C-2}" data-figure-style="fill:${isSel?'var(--red-soft)':tint};stroke:${isSel?'var(--red)':nb?'var(--ink)':'var(--line)'};stroke-width:${isSel||nb?2:1};cursor:pointer"/>`+svgTxt(X+C/2-1,Y+C/2+4,idx(x,y),isSel?'nl r':'ix').replace('<text','<text data-figure-style="pointer-events:none"');}
  const nbrs=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[sel[0]+dx,sel[1]+dy]).filter(([x,y])=>x>=0&&x<NX&&y>=0&&y<NY);
  const ds=nbrs.map(([x,y])=>Math.abs(idx(x,y)-idx(...sel)));
  const Fx=[...Array(NX).keys()].map(x=>idx(x,0)),Fy=[...Array(NY).keys()].map(y=>idx(0,y));
  o+=svgTxt(400,40,'Fₓ(x) = index(x, 0)','ix','start')+svgTxt(400,58,Fx.join('  '),'ix mono','start')+svgTxt(400,86,'F_y(y) = index(0, y)'.replace('F_y','Fᵧ'),'ix','start')+svgTxt(400,104,Fy.join('  '),'ix mono','start');
  o+=svgTxt(400,140,`cell (${sel[0]}, ${sel[1]}) → ${Fx[sel[0]]} + ${Fy[sel[1]]} = ${idx(...sel)}`,'nl r','start');
  const sv=$('c12-tilefig');sv.setAttribute('viewBox','0 0 680 300');sv.innerHTML=o;
  $('c12-tlog').textContent=`${['Row-major','2 × 2 tiles','4 × 4 tiles (rows padded to 8)'][tl]}: neighbours of (${sel[0]}, ${sel[1]}) are ${ds.join(', ')} addresses away (average ${(ds.reduce((a,b)=>a+b,0)/ds.length).toFixed(1)}).`;};
$('c12-tilefig').addEventListener('click',e=>{const c=e.target.getAttribute('data-c');if(c){sel=c.split(',').map(Number);draw();}});
document.querySelectorAll('.chapter-text [data-tl]').forEach(b=>b.onclick=()=>{tl=+b.dataset.tl;draw();});draw();
}
}
