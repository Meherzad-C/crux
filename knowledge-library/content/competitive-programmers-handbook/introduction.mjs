import { drawDiagram, svgTxt, arrowDefs, cellRow } from '../figures.js';

/* Figure 1: contest loop */
drawDiagram('c1-loop',{w:780,h:228,
 nodes:[{id:'rd',x:70,y:60,h:48,label:'Read the\nproblem'},{id:'ds',x:220,y:60,h:48,label:'Design an\nalgorithm'},
  {id:'cd',x:370,y:60,h:48,label:'Write the\ncode'},{id:'jg',x:590,y:60,h:48,label:'Judge runs\nhidden tests',hl:1},
  {id:'ac',x:722,y:60,h:48,label:'Accepted',hl:1}],
 edges:[{from:'rd',fs:'r',to:'ds',ts:'l'},{from:'ds',fs:'r',to:'cd',ts:'l'},{from:'cd',fs:'r',to:'jg',ts:'l',label:'submit'},
  {from:'jg',fs:'r',to:'ac',ts:'l',r:1},
  {from:'jg',fs:'b',fo:-20,to:'cd',ts:'b',mid:135,label:'Wrong answer: fix the bug',seg:1},
  {from:'jg',fs:'b',fo:20,to:'ds',ts:'b',mid:188,label:'Too slow: find a faster idea',seg:1,ls:'b'}]});

/* Figure 2: overflow lab */
const M=1000000007n,LIM=2147483647;
const fmt=b=>{const s=(b<0n?-b:b).toString().replace(/\B(?=(\d{3})+(?!\d))/g,',');return (b<0n?'−':'')+s;};
const ia=document.getElementById('c1-a'),ib=document.getElementById('c1-b');
const draw=()=>{
  let a=Math.trunc(+ia.value||0),b=Math.trunc(+ib.value||0);
  a=Math.max(-LIM-1,Math.min(LIM,a));b=Math.max(-LIM-1,Math.min(LIM,b));
  const A=BigInt(a),B=BigInt(b),tru=A*B,i32=BigInt(Math.imul(a,b));
  let md=((A%M)*(B%M))%M;if(md<0n)md+=M;
  const ok=i32===tru;
  const X0=40,X1=640,sc=v=>X0+(X1-X0)*Math.min(20,v)/20;
  const lg=x=>x<=0n?0:Math.log10(Number(x));
  const abs=tru<0n?-tru:tru;
  let s=arrowDefs('c1-ov');
  s+=`<line class="ax" x1="${X0}" y1="52" x2="${X1}" y2="52"/>`;
  [0,5,10,15,20].forEach(e=>{s+=`<line class="ax" x1="${sc(e)}" y1="48" x2="${sc(e)}" y2="56"/><text class="ix" x="${sc(e)}" y="70" text-anchor="middle">${e?'10^'+e:'1'}</text>`;});
  const li=sc(Math.log10(2147483647)),ll=sc(Math.log10(9.22e18));
  s+=`<line x1="${li}" y1="30" x2="${li}" y2="58" stroke="var(--blue)" stroke-width="2" stroke-dasharray="4 3"/><text class="el b" x="${li}" y="24" text-anchor="middle">int limit ≈ 2.1·10^9</text>`;
  s+=`<line x1="${ll}" y1="30" x2="${ll}" y2="58" stroke="var(--blue)" stroke-width="2" stroke-dasharray="4 3"/><text class="el b" x="${ll}" y="24" text-anchor="end">long long limit ≈ 9.2·10^18</text>`;
  const px=sc(lg(abs));
  s+=`<path d="M${px},58 l-6,10 h12z" class="fr"/><text class="el r" x="${Math.min(Math.max(px,60),600)}" y="84" text-anchor="middle">|a·b|</text>`;
  const rows=[['int (32-bit)',fmt(i32),ok?'correct':'wrapped around: wrong',ok?'':'r'],
              ['long long (64-bit)',fmt(tru),'correct',''],
              ['mod 10^9+7',fmt(md),'safe: reduced each step','b']];
  rows.forEach((r,i)=>{const y=118+i*30;
    s+=`<text class="el" x="40" y="${y}">${r[0]}</text><text class="cv mono" x="190" y="${y}" data-appearance="size-13">${r[1]}</text><text class="el ${r[3]}" x="640" y="${y}" text-anchor="end">${r[2]}</text>`;});
  const svg=document.getElementById('c1-ov');svg.setAttribute('viewBox','0 0 680 200');svg.innerHTML=s;
  document.getElementById('c1-log').innerHTML=ok
    ?`The true product ${fmt(tru)} fits in 32 bits, so <code>int</code> and <code>long long</code> agree. Push a or b higher to see the wrap-around.`
    :`The true product needs more than 31 bits, so <code>int</code> keeps only the low 32 bits and reports <b>${fmt(i32)}</b>. Writing <code>(long long)a*b</code> widens one operand first and gives ${fmt(tru)}.`;
};
ia.addEventListener('input',draw);ib.addEventListener('input',draw);
const set=(a,b)=>{ia.value=a;ib.value=b;draw();};
document.getElementById('c1-book').addEventListener('click',()=>set(123456789,123456789));
document.getElementById('c1-small').addEventListener('click',()=>set(1000,2000));
document.getElementById('c1-edge').addEventListener('click',()=>set(46341,46341));
draw();

/* Figure 3: Gauss pairing */
{
const x0=210,w=60;let s='';
s+=`<text class="el" x="${x0-14}" y="${42}" text-anchor="end">forwards</text>`+cellRow(x0,20,[3,7,11,15],{w,idx:false});
s+=`<text class="el" x="${x0-14}" y="${92}" text-anchor="end">backwards</text>`+cellRow(x0,70,[15,11,7,3],{w,idx:false,cls:()=>'b'});
s+=`<line class="ax" x1="${x0}" y1="120" x2="${x0+4*w}" y2="120"/>`;
s+=`<text class="el" x="${x0-14}" y="${150}" text-anchor="end">column sums</text>`+cellRow(x0,128,[18,18,18,18],{w,idx:false,cls:()=>'h'});
s+=svgTxt(x0+4*w+26,92,'every column = a + b = 3 + 15','el','start');
s+=svgTxt(x0+4*w+26,150,'4 columns × 18 = 72 = 2 × sum','el r','start');
s+=svgTxt(x0+4*w+26,180,'so the sum is 36 = n(a+b)/2','el r','start');
const sv=document.getElementById('c1-gauss');sv.setAttribute('viewBox','0 0 720 196');sv.innerHTML=s;
}

/* Figure 4: harmonic bound */
{
const base=172,H=120,bx=k=>40+(k-1)*74,bw=46;let s='';
const p2=k=>{let p=1;while(p*2<=k)p*=2;return p;};
s+=`<line class="ax" x1="30" y1="${base}" x2="640" y2="${base}"/>`;
for(let k=1;k<=8;k++){
  const t=H/k,r=H/p2(k),x=bx(k);
  s+=`<rect class="ex" x="${x}" y="${base-r}" width="${bw}" height="${r}"/>`;
  s+=`<rect x="${x+6}" y="${base-t}" width="${bw-12}" height="${t}" fill="var(--blue)" opacity=".75"/>`;
  s+=`<text class="ix" x="${x+bw/2}" y="${base+16}" text-anchor="middle">1/${k}</text>`;
}
const blocks=[[1,1,'1'],[2,3,'2 × 1/2 = 1'],[4,7,'4 × 1/4 = 1'],[8,8,'1/8']];
blocks.forEach(([a,b,l])=>{const x1=bx(a),x2=bx(b)+bw;
  s+=`<path d="M${x1},${base+26}v6H${x2}v-6" fill="none" stroke="var(--red)" stroke-width="1.5"/>`;
  s+=`<text class="el r" x="${(x1+x2)/2}" y="${base+50}" text-anchor="middle">${l}</text>`;});
s+=svgTxt(640,30,'solid: true term 1/k','el b','end');
s+=svgTxt(640,48,'dashed: k rounded down to a power of 2','el m','end');
const sv=document.getElementById('c1-harm');sv.setAttribute('viewBox','0 0 680 236');sv.innerHTML=s;
}
