import { cellRow, drawGraph, esc } from '../figures.js';

/* Figure 1: Z-algorithm */
{
const zi=document.getElementById('c26-zs');let s,F,k;
const build=()=>{s=(zi.value||'A').slice(0,20);const n=s.length,z=Array(n).fill(0);let x=0,y=0;F=[{z:z.slice(),done:0,x,y,k:null,msg:'z[0] is undefined (–). The window [x, y] starts empty.'}];
  for(let i=1;i<n;i++){const inWin=i<=y,src=i-x,z0=Math.max(0,Math.min(z[src]??0,y-i+1));z[i]=z0;let cmp=0;
    const copy=inWin&&z[src]<y-i+1;
    while(i+z[i]<n&&s[z[i]]===s[i+z[i]]){x=i;y=i+z[i];z[i]++;cmp++;}if(i+z[i]<n)cmp++;
    const msg=copy?`k = ${i} lies inside the window [${x}, ${y}]: it mirrors position ${src}, and k + z[${src}] stays inside, so z[${i}] = z[${src}] = <b>${z[i]}</b> with no comparisons.`
      :`k = ${i}: `+(inWin?`the window guarantees at least ${z0} matching characters; `:'outside the window, so start from 0; ')+`compare further: ${cmp} comparison${cmp===1?'':'s'}, z[${i}] = <b>${z[i]}</b>.`+(z[i]>0&&y===i+z[i]-1?` New window [${x}, ${y}].`:'');
    F.push({z:z.slice(),done:i,x,y,k:i,src:inWin?src:null,copy,msg});}
  k=0;};
const draw=()=>{const f=F[k],n=s.length,w=Math.min(40,640/n),x0=(680-n*w)/2;let o='';
  o+=cellRow(x0,34,[...s],{w,h:34,cls:(v,i)=>i===f.k?'h':''});
  o+=cellRow(x0,94,f.z.map((v,i)=>i===0?'–':i<=f.done?v:'?'),{w,h:34,idx:false,cls:(v,i)=>i===f.k?'h':i===f.src&&f.copy?'b':i>f.done?'g':''});
  if(f.y>f.x||f.z[f.x]>0){const X=x0+f.x*w,Wd=(f.y-f.x+1)*w;o+=`<rect x="${X-3}" y="30" width="${Wd+6}" height="42" rx="5" fill="none" stroke="var(--blue)" stroke-width="2.2"/><text class="el b" x="${X+Wd/2}" y="${86}" text-anchor="middle" data-appearance="size-11">x … y</text>`;
    o+=`<rect x="${x0-3}" y="30" width="${Wd+6}" height="42" rx="5" fill="none" stroke="var(--blue)" stroke-width="1.4" stroke-dasharray="4 3"/>`;}
  o+=`<text class="el m" x="${x0-8}" y="56" text-anchor="end">s</text><text class="el m" x="${x0-8}" y="116" text-anchor="end">z</text>`;
  const sv=document.getElementById('c26-z');sv.setAttribute('viewBox','0 0 680 140');sv.innerHTML=o;
  document.getElementById('c26-zlog').innerHTML=f.msg+(k===F.length-1&&k?' <b>Done.</b>':'');
  document.getElementById('c26-zstep').disabled=k>=F.length-1;document.getElementById('c26-zall').disabled=k>=F.length-1;document.getElementById('c26-zback').disabled=k<=0;};
document.getElementById('c26-zstep').addEventListener('click',()=>{if(k<F.length-1)k++;draw();});
document.getElementById('c26-zback').addEventListener('click',()=>{if(k>0)k--;draw();});
document.getElementById('c26-zall').addEventListener('click',()=>{k=F.length-1;draw();});
zi.addEventListener('input',()=>{build();draw();});
document.getElementById('c26-zex1').addEventListener('click',()=>{zi.value='ACBACDACBACBACDA';build();k=6;draw();});
document.getElementById('c26-zex2').addEventListener('click',()=>{zi.value='ATT#HATTIVATTI';build();k=F.length-1;draw();});
build();k=6;draw();
}

/* Figure 2: borders and period */
{
const x0=180,w=40;let o='';const A='ABACABA';
o+=cellRow(x0,40,[...A],{w,h:34,idx:false});
[[1,0],[3,1]].forEach(([L,i])=>{const top=34-i*12,bot=80+i*12;
  o+=`<path d="M${x0+2},${top} v-6 H${x0+L*w-2} v6" fill="none" stroke="var(--blue)" stroke-width="2"/><path d="M${x0+(7-L)*w+2},${bot} v6 H${x0+7*w-2} v-6" fill="none" stroke="var(--red)" stroke-width="2"/>`;
  o+=`<text class="el b" x="${x0+L*w+8}" y="${top}">${A.slice(0,L)}</text><text class="el r" x="${x0+(7-L)*w-8}" y="${bot+10}" text-anchor="end">${A.slice(7-L)}</text>`;});
o+=`<text class="nl" x="${x0-14}" y="62" text-anchor="end">borders</text>`;
const B='ABCABCA',y2=150;o+=cellRow(x0,y2,[...B],{w,h:34,idx:false,cls:(v,i)=>Math.floor(i/3)%2?'b':''});
[0,1,2].forEach(r=>{const L=Math.min(3,7-r*3);o+=`<path d="M${x0+r*3*w+2},${y2+40} v6 H${x0+(r*3+L)*w-2} v-6" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`;});
o+=`<text class="nl" x="${x0-14}" y="${y2+22}" text-anchor="end">period ABC</text><text class="el m" x="${x0+7*w+16}" y="${y2+22}">3 copies, the last one partial</text>`;
const sv=document.getElementById('c26-terms');sv.setAttribute('viewBox','0 0 680 206');sv.innerHTML=o;
}

/* Figure 3: trie */
{
const START=['CANAL','CANDY','THE','THERE'];let words,path=[],tw=document.getElementById('c26-tw');
const build=()=>{let id=0;const root={c:'',k:{},end:false,cnt:0,id:'t'+id++};for(const w of words){let v=root;v.cnt++;for(const ch of w){if(!v.k[ch])v.k[ch]={c:ch,k:{},end:false,cnt:0,id:'t'+id++};v=v.k[ch];v.cnt++;}v.end=true;}return root;};
const draw=msg=>{const root=build(),nodes=[],edges=[];let slot=0,maxD=0;const onP=new Set(path);
  const lay=(v,d,pre)=>{maxD=Math.max(maxD,d);const ks=Object.keys(v.k).sort();if(!ks.length){v.x=40+slot*44;slot++;}else{ks.forEach(c=>lay(v.k[c],d+1,pre+c));v.x=(v.k[ks[0]].x+v.k[ks[ks.length-1]].x)/2;}
    v.y=26+d*46;nodes.push({id:v.id,x:v.x,y:v.y,label:v.c||'·',r:15,cls:onP.has(pre)&&d?'b':v.end?'h':'',sub:d?String(v.cnt):undefined,sx:20,sy:4,sc:'m'});
    ks.forEach(c=>edges.push({a:v.id,b:v.k[c].id,cls:onP.has(pre+c)?'b':''}));};
  lay(root,0,'');
  const W=Math.max(680,60+slot*44);drawGraph('c26-trie',{w:W,h:52+maxD*46,r:15,nodes,edges});
  document.getElementById('c26-tlog').innerHTML=msg||`The set {${words.join(', ')}}: ${nodes.length-1} nodes for ${words.join('').length} characters, thanks to shared prefixes.`;};
const clean=()=>(tw.value||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,10);
document.getElementById('c26-tadd').addEventListener('click',()=>{const w=clean();if(!w)return;const had=words.includes(w);if(!had&&words.length<14)words.push(w);path=[...w].map((_,i)=>w.slice(0,i+1));draw(had?`${w} is already in the set.`:words.length>=14&&!had?'The demo holds at most 14 words.':`Added ${w}: followed the existing path as far as possible, then created new nodes.`);});
document.getElementById('c26-tfind').addEventListener('click',()=>{const w=clean();if(!w)return;let v=build(),ok=true;for(const ch of w){if(!v.k[ch]){ok=false;break;}v=v.k[ch];}
  path=[];let p='';for(const ch of w){p+=ch;path.push(p);}
  const root=build();let u=root,len=0;for(const ch of w){if(!u.k[ch])break;u=u.k[ch];len++;}path=path.slice(0,len);
  draw(ok?`Prefix ${w} found: <b>${v.cnt}</b> stored word${v.cnt===1?'':'s'} start with it${v.end?`, and ${w} itself is in the set`:''}.`:`No stored word starts with ${w}; the path stops after ${len} character${len===1?'':'s'}.`);});
document.getElementById('c26-treset').addEventListener('click',()=>{words=START.slice();path=[];draw();});
words=START.slice();draw();
}

/* Figure 4: polynomial hashing */
{
const ids=['c26-hs','c26-ha','c26-hb','c26-hx','c26-hy'].map(i=>document.getElementById(i));
const draw=()=>{const chars=[...(ids[0].value||'A')].slice(0,12),s=chars.join(''),A=BigInt(Math.max(2,Math.trunc(+ids[1].value||3))),B=BigInt(Math.max(2,Math.trunc(+ids[2].value||97))),n=chars.length;
  let a=Math.max(0,Math.min(n-1,Math.trunc(+ids[3].value||0))),b=Math.max(a,Math.min(n-1,Math.trunc(+ids[4].value||0)));
  const substring=esc(chars.slice(a,b+1).join(''));
  const c=chars.map(ch=>BigInt(ch.codePointAt(0))),h=[],p=[1n];c.forEach((v,i)=>{h.push(i?(h[i-1]*A+v)%B:v%B);if(i)p.push(p[i-1]*A%B);});
  const sub=(((h[b]-(a?h[a-1]*p[b-a+1]:0n))%B)+B)%B;let direct=0n;for(let i=a;i<=b;i++)direct=(direct*A+c[i])%B;
  const x0=150,w=Math.min(52,520/n);let o='';
  const row=(y,lab,vals,cls)=>{o+=`<text class="el" x="${x0-12}" y="${y+20}" text-anchor="end">${lab}</text>`+cellRow(x0,y,vals,{w,h:30,idx:y===30,cls});};
  row(30,'s',chars,(v,i)=>i>=a&&i<=b?'b':'');row(70,'code',c.map(String),()=>'');row(110,'h[k] prefix hash',h.map(String),(v,i)=>i===b||(a&&i===a-1)?'h':'');row(150,'p[k] = A^k mod B',p.map(String),(v,i)=>a&&i===b-a+1?'h':'');
  o+=`<text class="nl" x="20" y="214">hash(s[${a}…${b}]) = ${a?`(h[${b}] − h[${a-1}]·p[${b-a+1}]) mod B = (${h[b]} − ${h[a-1]}·${p[b-a+1]}) mod ${B}`:`h[${b}]`} = ${sub}</text>`;
  o+=`<text class="el ${sub===direct?'b':'r'}" x="20" y="238">direct hash of "${substring}" = ${direct} ${sub===direct?'✓ same':'✗'}</text>`;
  const sv=document.getElementById('c26-hash');sv.setAttribute('viewBox','0 0 680 250');sv.innerHTML=o;
  document.getElementById('c26-hlog').innerHTML=`hash("${esc(s)}") = h[${n-1}] = <b>${h[n-1]}</b> with A = ${A}, B = ${B}. The substring "${substring}" hashes to ${sub} using one subtraction and one multiplication.`;};
ids.forEach(el=>el.addEventListener('input',draw));draw();
}
