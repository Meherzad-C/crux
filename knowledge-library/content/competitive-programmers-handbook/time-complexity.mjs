import { svgTxt, arrowDefs, cellRow, drawGraph } from '../figures.js';

/* Figure 1: input limits per class */
{
const rows=[['O(n!)',1,'n ≤ 10'],['O(2ⁿ)',Math.log10(20),'n ≤ 20'],['O(n³)',Math.log10(500),'n ≤ 500'],['O(n²)',Math.log10(5000),'n ≤ 5,000'],
 ['O(n log n)',6,'n ≤ 10⁶'],['O(n)',6,'n ≤ 10⁶'],['O(log n), O(1)',9.6,'any n']];
const X0=130,X1=640,sc=v=>X0+(X1-X0)*v/9.6;let s=arrowDefs('c2-hero');
for(let e=0;e<=9;e++){const x=sc(e);s+=`<line class="gr" x1="${x}" y1="18" x2="${x}" y2="262"/><text class="ix" x="${x}" y="280" text-anchor="middle">${e===0?'1':e===1?'10':'10^'+e}</text>`;}
rows.forEach(([c,v,l],i)=>{const y=30+i*33,last=i===rows.length-1;
  s+=`<text class="nl" x="${X0-12}" y="${y+15}" text-anchor="end">${c}</text>`;
  s+=`<rect x="${X0}" y="${y}" width="${sc(v)-X0}" height="22" rx="3" fill="var(${i<3?'--red':'--blue'})" opacity="${i<3?.8:.75}"/>`;
  s+=`<text class="el" x="${sc(v)+8}" y="${y+15}">${l}</text>`;});
s+=svgTxt(X1,300,'largest n for a one-second limit (log scale)','el m','end');
s+=svgTxt(X0,300,'red: exponential or worse','el r','start');
const sv=document.getElementById('c2-hero');sv.setAttribute('viewBox','0 0 720 312');sv.innerHTML=s;
}

/* Figure 2: call tree of g(n) twice-recursive */
{
const nodes=[],edges=[];const lv=[[365],[185,545],[95,275,455,635],[]];
for(let i=0;i<8;i++)lv[3].push(50+i*90);
lv.forEach((xs,d)=>xs.forEach((x,i)=>{nodes.push({id:d+'-'+i,x,y:40+d*66,label:'g('+(4-d)+')',r:20,cls:d===3?'b':''});if(d)edges.push({a:(d-1)+'-'+Math.floor(i/2),b:d+'-'+i});}));
const notes=[0,1,2,3].map(d=>({x:775,y:44+d*66,text:(1<<d)+(d?' calls':' call'),a:'end',c:'b'}));
notes.push({x:365,y:282,text:'total: 1 + 2 + 4 + 8 = 15 = 2⁴ − 1 calls',r:1});
drawGraph('c2-tree',{w:780,h:296,r:20,nodes,edges,notes});
}

/* Figure 3: will it pass? */
{
const L10=Math.log10,cls=[
 ['O(n!)',n=>{if(n<=1)return 0;if(n<=2000){let s=0;for(let k=2;k<=n;k++)s+=L10(k);return s;}return n*L10(n/Math.E)+0.5*L10(2*Math.PI*n);}],
 ['O(2ⁿ)',n=>n*L10(2)],['O(n³)',n=>3*L10(n)],['O(n²)',n=>2*L10(n)],['O(n log n)',n=>L10(n*Math.max(1,Math.log2(n)))],
 ['O(n)',n=>L10(n)],['O(√n)',n=>0.5*L10(n)],['O(log n)',n=>L10(Math.max(1,Math.log2(n)))],['O(1)',()=>0]];
const sl=document.getElementById('c2-n'),ov=document.getElementById('c2-nv');
const fmtN=n=>n.toLocaleString('en-US');
const fmtOps=l=>l<6?fmtN(Math.round(10**l)):(l>99?'10^'+Math.round(l):'10^'+l.toFixed(1));
const fmtT=l=>{const s=10**(l-8);if(l-8>18)return 'forever';if(s<1e-3)return '< 1 ms';if(s<1)return Math.round(s*1000)+' ms';if(s<120)return s.toFixed(s<10?1:0)+' s';if(s<7200)return Math.round(s/60)+' min';if(s<172800)return Math.round(s/3600)+' hours';if(s<3.15e7*2)return Math.round(s/86400)+' days';return (s/3.15e7).toExponential(0).replace('e+',' × 10^')+' years';};
const draw=()=>{
  const n=Math.max(1,Math.round(10**(sl.value/10)));ov.textContent=fmtN(n);
  const X0=110,X1=460,sc=v=>X0+(X1-X0)*Math.min(v,20)/20;let s=arrowDefs('c2-calc');
  const sec=sc(8);
  s+=`<line x1="${sec}" y1="20" x2="${sec}" y2="${36+cls.length*28}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="el r" x="${sec}" y="16" text-anchor="middle">1 second</text>`;
  s+=`<text class="el m" x="${X0}" y="16">operations (log scale)</text><text class="el m" x="${X1+20}" y="16" text-anchor="start">ops</text><text class="el m" x="640" y="16" text-anchor="end">time</text>`;
  let fits=[];
  cls.forEach(([c,f],i)=>{const l=Math.max(0,f(n)),ok=l<=8.0001,y=30+i*28;if(ok)fits.push(c);
    s+=`<text class="nl" x="${X0-10}" y="${y+14}" text-anchor="end">${c}</text>`;
    s+=`<rect x="${X0}" y="${y+2}" width="${Math.max(2,sc(l)-X0)}" height="18" rx="3" fill="var(${ok?'--blue':'--red'})" opacity=".8"/>`;
    if(l>20)s+=`<path d="M${X1+2},${y+4}l8,7l-8,7z" class="fr"/>`;
    s+=`<text class="el mono" x="${X1+20}" y="${y+15}">${fmtOps(l)}</text><text class="el" x="640" y="${y+15}" text-anchor="end">${fmtT(l)}</text><text class="el ${ok?'b':'r'}" x="712" y="${y+15}" text-anchor="end">${ok?'fits':'too slow'}</text>`;});
  const sv=document.getElementById('c2-calc');sv.setAttribute('viewBox',`0 0 720 ${40+cls.length*28}`);sv.innerHTML=s;
  document.getElementById('c2-log').innerHTML=fits.length===cls.length?`With n = ${fmtN(n)} everything fits, even O(n!). Small inputs forgive anything.`
   :`With n = ${fmtN(n)}, the slowest class that still fits in a second is <b>${fits[0]}</b>. Anything above it in the list needs a better idea.`;
};
sl.addEventListener('input',draw);draw();
}

/* Figure 4: Kadane stepper */
{
const book=[-1,2,4,-3,5,2,-5,2];let arr=book.slice(),k=0;
const run=K=>{let end=0,ans=0,st=0,best=null;const ends=[],restart=[];
  for(let i=0;i<K;i++){const prev=end;if(prev<=0)st=i;restart.push(prev<=0);end=Math.max(arr[i],prev+arr[i]);ends.push(end);if(end>ans){ans=end;best=[st,i];}}
  return {end,ans,best,ends,restart};};
const draw=()=>{
  const n=arr.length,r=run(k),x0=170,w=56;let s='';
  s+=`<text class="el" x="${x0-14}" y="${62}" text-anchor="end">array</text>`;
  s+=cellRow(x0,40,arr,{w,cls:(v,i)=>i===k-1?'h':i<k?'':'g'});
  s+=`<text class="el" x="${x0-14}" y="${122}" text-anchor="end">best ending here</text>`;
  s+=cellRow(x0,100,arr.map((v,i)=>i<k?r.ends[i]:''),{w,idx:false,cls:(v,i)=>i>=k?'g':r.restart[i]?'b':''});
  if(r.best){const [a,b]=r.best;s+=`<rect x="${x0+a*w-4}" y="${36}" width="${(b-a+1)*w+8}" height="${44}" rx="6" fill="none" stroke="var(--red)" stroke-width="2.4"/>`;}
  s+=`<text class="nl" x="${x0}" y="${170}">answer so far: </text><text class="cv" x="${x0+118}" y="${170}" data-appearance="fill-red">${r.ans}</text>`;
  const a1=n*(n+1)*(n+2)/6,a2=n*(n+1)/2;
  s+=`<text class="el m" x="20" y="${200}">element visits for n = ${n}:  Algorithm 1 = ${a1}   ·   Algorithm 2 = ${a2}   ·   Algorithm 3 = ${n}</text>`;
  const sv=document.getElementById('c2-kad');sv.setAttribute('viewBox','0 0 680 214');sv.innerHTML=s;
  let msg;
  if(k===0)msg='Nothing read yet. "Best ending here" starts at 0 (the empty subarray). Press Step.';
  else{const i=k-1,prev=i?r.ends[i-1]:0;
    msg=r.restart[i]?`Position ${i}: the previous best was ${prev}, which can only hurt, so <b>start fresh</b> at ${arr[i]}.`
                    :`Position ${i}: extend: ${prev} + ${arr[i]} = ${r.ends[i]} beats ${arr[i]} alone.`;
    msg+=` Best overall: <b>${r.ans}</b>`+(r.best?` (positions ${r.best[0]}–${r.best[1]}).`:' (empty).');
    if(k===n)msg+=' Done after a single pass.';}
  document.getElementById('c2-klog').innerHTML=msg;
  document.getElementById('c2-step').disabled=k>=n;document.getElementById('c2-back').disabled=k<=0;
};
document.getElementById('c2-step').addEventListener('click',()=>{if(k<arr.length){k++;draw();}});
document.getElementById('c2-back').addEventListener('click',()=>{if(k>0){k--;draw();}});
document.getElementById('c2-reset').addEventListener('click',()=>{k=0;draw();});
const b1=document.getElementById('c2-arr1'),b2=document.getElementById('c2-arr2');
b1.addEventListener('click',()=>{arr=book.slice();k=0;b1.setAttribute('aria-pressed','true');b2.setAttribute('aria-pressed','false');draw();});
b2.addEventListener('click',()=>{arr=Array.from({length:8},()=>{let v=0;while(!v)v=Math.floor(Math.random()*15)-7;return v;});k=0;b2.setAttribute('aria-pressed','true');b1.setAttribute('aria-pressed','false');draw();});
draw();
}
