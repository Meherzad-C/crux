import { cellRow } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* Figure 1: layouts */
{
let o='';const seg=(x,y,w,l,c)=>{o+=`<rect class="nd ce ${c}" x="${x}" y="${y}" width="${w}" height="30"/>`;if(w>14)o+=`<text class="${w>40?'cv':'ix'}" x="${x+w/2}" y="${y+20}" text-anchor="middle">${l}</text>`;};
o+=`<text class="nl" x="20" y="18">old UNIX file system</text>`;seg(20,26,30,'S','k');seg(50,26,120,'inodes','b');seg(170,26,490,'data blocks','');
o+=`<text class="nl" x="20" y="88">FFS: cylinder groups</text>`;
for(let g=0;g<4;g++){const x=20+g*162;o+=`<text class="ix" x="${x+78}" y="104" text-anchor="middle">group ${g}</text>`;seg(x,110,16,'S','k');seg(x+16,110,18,'ib','h');seg(x+34,110,18,'db','h');seg(x+52,110,40,'inodes','b');seg(x+92,110,64,'data','');}
o+=`<text class="el m" x="20" y="164">S = superblock copy · ib, db = inode and data bitmaps · each group a self-contained mini file system</text>`;
const sv=document.getElementById('c41-groups');sv.setAttribute('viewBox','0 0 680 174');sv.innerHTML=o;
}

/* Figure 2: fragmentation */
{
let o='';const row=(y,l,a)=>{o+=`<text class="nl" x="130" y="${y+19}" text-anchor="end">${l}</text>`+cellRow(140,y,a,{w:52,h:28,cls:v=>v[0]==='A'?'h':v[0]==='B'?'b':v[0]==='C'?'g':v[0]==='D'?'b':v[0]==='E'?'k':'',idx:false});};
row(10,'four files',['A1','A2','B1','B2','C1','C2','D1','D2']);row(48,'delete B, D',['A1','A2','','','C1','C2','','']);row(86,'allocate E',['A1','A2','E1','E2','C1','C2','E3','E4']);
o+=`<text class="el r" x="348" y="132" text-anchor="middle">E is split: read E1, E2, seek, read E3, E4</text>`;
const sv=document.getElementById('c41-frag');sv.setAttribute('viewBox','0 0 680 142');sv.innerHTML=o;
}

/* Figure 3: allocator */
{
const G=8,B=12;let alg='ffs',ex=true;
const sim=()=>{const R=rng(17),disk=Array(G*B).fill(null);for(let i=0;i<G*B;i++)if(R()<(i<4*B?0.5:0.08))disk[i]='x';
  const dirs={},gdirs=Array(G).fill(0),place={};
  const freeIn=g=>{let c=0;for(let i=g*B;i<g*B+B;i++)if(!disk[i])c++;return c;};
  const take=(name,n,pref)=>{const got=[];if(alg==='naive'){for(let i=0;i<G*B&&got.length<n;i++)if(!disk[i]){disk[i]=name;got.push(i);}return got;}
    let g=pref;for(let tries=0;tries<G&&got.length<n;tries++,g=(g+1)%G)for(let i=g*B;i<g*B+B&&got.length<n;i++)if(!disk[i]){disk[i]=name;got.push(i);}return got;};
  const mkdir=d=>{if(alg==='naive'){dirs[d]=0;return;}let best=0;for(let g=1;g<G;g++){if(gdirs[g]<gdirs[best]||(gdirs[g]===gdirs[best]&&freeIn(g)>freeIn(best)))best=g;}dirs[d]=best;gdirs[best]++;};
  const create=(d,name,n,big)=>{let got;
    if(big&&alg==='ffs'&&ex){got=take(name,Math.min(4,n),dirs[d]);let left=n-got.length;while(left>0){let best=-1;for(let g=0;g<G;g++){if(g===dirs[d])continue;if(best<0||freeIn(g)>freeIn(best))best=g;}const c=take(name,Math.min(8,left),best);if(!c.length)break;got=got.concat(c);left-=c.length;}}
    else got=take(name,n,dirs[d]);place[name]={d,blocks:got};};
  mkdir('a');create('a','a1',3);create('a','a2',2);mkdir('b');create('b','b1',3);create('a','BIG',24,true);create('a','a3',3);create('b','b2',2);
  return {disk,place,dirs};};
const draw=()=>{const {disk,place}=sim();let o='';const cw=13;
  for(let g=0;g<G;g++){const gx=20+(g%4)*164,gy=20+Math.floor(g/4)*60;o+=`<text class="ix" x="${gx}" y="${gy-4}">group ${g}</text>`;
    for(let i=0;i<B;i++){const v=disk[g*B+i],c=v==='x'?'g':v==='BIG'?'k':v&&v[0]==='a'?'h':v&&v[0]==='b'?'b':'';o+=`<rect class="nd ce ${c}" x="${gx+i*cw}" y="${gy}" width="${cw-1}" height="26" data-appearance="${v?'':'opacity-25'}"/>`;
      if(v==='BIG')o+=`<text class="cv w" x="${gx+i*cw+6}" y="${gy+17}" text-anchor="middle">L</text>`;else if(v&&v!=='x')o+=`<text class="ix" x="${gx+i*cw+6}" y="${gy+17}" text-anchor="middle">${v[1]}</text>`;}}
  const span=pre=>new Set(Object.entries(place).filter(([n])=>n[0]===pre&&n!=='BIG').flatMap(([,p])=>p.blocks.map(b=>Math.floor(b/B)))).size;
  const runs=n=>{const b=place[n].blocks.slice().sort((x,y)=>x-y);let r=b.length?1:0;for(let i=1;i<b.length;i++)if(b[i]!==b[i-1]+1)r++;return r;};
  o+=`<rect class="nd ce h" x="20" y="148" width="12" height="12"/><text class="el" x="38" y="158">/a files</text><rect class="nd ce b" x="110" y="148" width="12" height="12"/><text class="el" x="128" y="158">/b files</text><rect class="nd ce k" x="200" y="148" width="12" height="12"/><text class="el" x="218" y="158">L = /a/big (24 blocks)</text><rect class="nd ce g" x="380" y="148" width="12" height="12"/><text class="el" x="398" y="158">earlier files</text><rect class="nd ce" x="500" y="148" width="12" height="12" data-appearance="opacity-25"/><text class="el" x="518" y="158">free</text>`;
  const sv=document.getElementById('c41-alloc');sv.setAttribute('viewBox','0 0 680 168');sv.innerHTML=o;
  const a3g=new Set(place.a3.blocks.map(b=>Math.floor(b/B))),ag=new Set(place.a1.blocks.map(b=>Math.floor(b/B)));
  document.getElementById('c41-alog').innerHTML=`/a's small files span <b>${span('a')}</b> group(s); /b's span <b>${span('b')}</b>. Pieces per file: a1 ${runs('a1')}, a2 ${runs('a2')}, a3 ${runs('a3')}, b1 ${runs('b1')}, big ${runs('BIG')}.`+(alg==='ffs'&&!ex&&[...a3g].some(g=>!ag.has(g))?' The big file filled /a\'s group, so a3 was pushed elsewhere.':'');
  document.querySelectorAll('[data-c41a]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c41a===alg)));document.querySelectorAll('[data-c41x]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.c41x==='1')===ex)));};
document.querySelectorAll('[data-c41a]').forEach(b=>b.addEventListener('click',()=>{alg=b.dataset.c41a;draw();}));
document.querySelectorAll('[data-c41x]').forEach(b=>b.addEventListener('click',()=>{ex=b.dataset.c41x==='1';draw();}));
draw();
}

/* Figure 4: amortization */
{
let o='';const x0=80,W=520,y0=190,H=160,X=f=>x0+f/100*W,lo=Math.log10(10),hi=Math.log10(100000),Y=kb=>y0-(Math.log10(kb)-lo)/(hi-lo)*H;
const need=f=>f/(100-f)*10/1000*40*1024; /* KB */
[10,100,1000,10000,100000].forEach(k=>o+=`<line x1="${x0}" y1="${Y(k)}" x2="${x0+W}" y2="${Y(k)}" stroke="var(--line)"/><text class="ix" x="${x0-6}" y="${Y(k)+4}" text-anchor="end">${k>=1024?(k/1024).toFixed(k>=10240?0:1)+' MB':k+' KB'}</text>`);
let d='';for(let f=10;f<=99.5;f+=0.5)d+=(f===10?'M':'L')+X(f)+','+Y(need(f));o+=`<path d="${d}" fill="none" stroke="var(--red)" stroke-width="2.5"/>`;
[[50,'50%: 409.6 KB'],[90,'90%: 3.69 MB'],[99,'99%: 40.6 MB']].forEach(([f,l])=>o+=`<circle cx="${X(f)}" cy="${Y(need(f))}" r="4" fill="var(--red)"/><text class="el" x="${X(f)-8}" y="${Y(need(f))-6}" text-anchor="end">${l}</text>`);
[10,25,50,75,100].forEach(f=>o+=`<text class="ix" x="${X(f)}" y="${y0+16}" text-anchor="middle">${f}%</text>`);
o+=`<text class="el m" x="${x0+W}" y="${y0+34}" text-anchor="end">share of peak bandwidth (10 ms positioning, 40 MB/s)</text>`;
const sv=document.getElementById('c41-amort');sv.setAttribute('viewBox','0 0 680 232');sv.innerHTML=o;
}

/* Figure 5: parameterization */
{
let o='';const ring=(cx,title,lab)=>{o+=`<text class="nl" x="${cx}" y="16" text-anchor="middle">${title}</text>`;for(let k=0;k<12;k++){const a=-Math.PI/2+k*2*Math.PI/12,x=cx+80*Math.cos(a),y=126+80*Math.sin(a),v=lab[k];o+=`<circle cx="${x}" cy="${y}" r="15" class="nd ce ${v===''?'g':'b'}"/><text class="cv" x="${x}" y="${y+5}" text-anchor="middle">${v}</text>`;}};
ring(170,'standard: consecutive',['0','1','2','3','4','5','6','7','8','9','10','11']);
ring(500,'parameterized: skip one',['0','6','1','7','2','8','3','9','4','10','5','11']);
o+=`<text class="el m" x="170" y="244" text-anchor="middle">block 1 passes before the host asks</text><text class="el m" x="500" y="244" text-anchor="middle">a gap gives the host time</text>`;
const sv=document.getElementById('c41-param');sv.setAttribute('viewBox','0 0 680 254');sv.innerHTML=o;
}
