import { arrowDefs } from '../figures.js';

const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* Figure 1: sloppy structure */
{
let o=arrowDefs('c29-sloppy');
for(let i=0;i<4;i++){const x=20+i*165;o+=`<text class="nl" x="${x+70}" y="18" text-anchor="middle">CPU ${i+1}</text><rect class="nd ce b" x="${x}" y="28" width="140" height="44"/><text class="el m" x="${x+70}" y="45" text-anchor="middle">local L${i+1}</text><text class="nl" x="${x+70}" y="64" text-anchor="middle">${[3,0,4,1][i]}</text><text class="ix" x="${x+70}" y="88" text-anchor="middle">+ its own lock</text>`;
 o+=`<line class="e${i===2?' r':''}" x1="${x+70}" y1="94" x2="${280+i*40}" y2="132" marker-end="url(#c29-sloppy-${i===2?'r':'a'})"/>`;}
o+=`<rect class="nd ce h" x="250" y="136" width="180" height="48"/><text class="el m" x="340" y="154" text-anchor="middle">global G (+ global lock)</text><text class="nl" x="340" y="174" text-anchor="middle">40</text>`;
o+=`<text class="el r" x="450" y="128">when a local count reaches S,</text><text class="el r" x="450" y="144">lock G, add it, reset local</text>`;
o+=`<text class="el m" x="20" y="206">true count = G + L1 + L2 + L3 + L4 = 48; reading G alone says 40 (lags by at most 4 × S)</text>`;
const sv=document.getElementById('c29-sloppy');sv.setAttribute('viewBox','0 0 680 216');sv.innerHTML=o;
}

/* Figure 2: trace */
{
let st,S=5;const reset=()=>{const R=rng(42);st={rows:[],L:[0,0,0,0],G:0,tot:0,glock:0,R};};
const step=()=>{const c=Math.floor(st.R()*4);st.L[c]++;st.tot++;let tr=false;if(st.L[c]>=S){st.G+=st.L[c];st.L[c]=0;st.glock++;tr=true;}st.rows.push({c,L:st.L.slice(),G:st.G,tr,tot:st.tot});};
const draw=()=>{S=+document.getElementById('c29-s').value;document.getElementById('c29-sv').textContent=S;let o='';
  const cx=[40,110,180,250,320,400,480,560];['time','L1','L2','L3','L4','G','true','lag'].forEach((h,i)=>o+=`<text class="nl" x="${cx[i]}" y="18" text-anchor="middle">${h}</text>`);
  const R=st.rows.slice(-10);R.forEach((r,k)=>{const y=26+k*22,t=st.rows.length-R.length+k+1;
    o+=`<text class="ix" x="${cx[0]}" y="${y+15}" text-anchor="middle">${t}</text>`;
    r.L.forEach((v,i)=>{const hit=i===r.c;o+=`<rect class="nd ce ${hit?(r.tr?'h':'b'):''}" x="${cx[i+1]-28}" y="${y}" width="56" height="20"/><text class="el" x="${cx[i+1]}" y="${y+15}" text-anchor="middle">${hit&&r.tr?'0 → G':v}</text>`;});
    o+=`<text class="el${r.tr?' r':''}" x="${cx[5]}" y="${y+15}" text-anchor="middle">${r.G}</text><text class="el" x="${cx[6]}" y="${y+15}" text-anchor="middle">${r.tot}</text><text class="el m" x="${cx[7]}" y="${y+15}" text-anchor="middle">${r.tot-r.G}</text>`;});
  const sv=document.getElementById('c29-trace');sv.setAttribute('viewBox','0 0 680 '+(30+10*22));sv.innerHTML=o;
  document.getElementById('c29-log').innerHTML=st.tot?`After <b>${st.tot}</b> updates: global lock taken <b>${st.glock}</b> times (a precise counter would take its one lock ${st.tot} times); G lags the true count by ${st.tot-st.G}, at most 4 × S = ${4*S} in the worst case.`:'Press Step or Run 20.';};
document.getElementById('c29-s').addEventListener('input',()=>{reset();draw();});
document.getElementById('c29-step').addEventListener('click',()=>{S=+document.getElementById('c29-s').value;step();draw();});
document.getElementById('c29-run').addEventListener('click',()=>{S=+document.getElementById('c29-s').value;for(let i=0;i<20;i++)step();draw();});
document.getElementById('c29-reset').addEventListener('click',()=>{reset();draw();});
reset();S=5;for(let i=0;i<20;i++)step();draw();
}

/* Figure 3: hand-over-hand */
{
let o=arrowDefs('c29-hoh');
for(let i=0;i<5;i++){const x=30+i*130,held=i===1||i===2,h2=i===0;o+=`<rect class="nd ce ${held?'h':h2?'b':''}" x="${x}" y="50" width="90" height="44" rx="6"/><text class="nl" x="${x+45}" y="70" text-anchor="middle">node ${i+1}</text><text class="ix" x="${x+45}" y="86" text-anchor="middle">${held?'lock held by T1':h2?'lock held by T2':'lock free'}</text>`;
 if(i<4)o+=`<line class="e" x1="${x+92}" y1="72" x2="${x+128}" y2="72" marker-end="url(#c29-hoh-a)"/>`;}
o+=`<path class="e r" d="M${30+130+45},${110} q65,30 130,0" fill="none" marker-end="url(#c29-hoh-r)"/><text class="el r" x="${30+130+110}" y="150" text-anchor="middle">T1: lock node 4, then release node 2</text>`;
o+=`<text class="el" x="75" y="30" text-anchor="middle">T2 follows behind</text><text class="el r" x="${30+130+110}" y="30" text-anchor="middle">T1 holds two adjacent locks</text>`;
const sv=document.getElementById('c29-hoh');sv.setAttribute('viewBox','0 0 680 162');sv.innerHTML=o;
}

/* Figure 4: Michael and Scott */
{
let o=arrowDefs('c29-ms');
[['dummy','g'],['A','b'],['B','b']].forEach(([l,c],i)=>{const x=200+i*140;o+=`<rect class="nd ce ${c}" x="${x}" y="70" width="100" height="40" rx="6"/><text class="nl" x="${x+50}" y="95" text-anchor="middle">${l}</text>`;if(i<2)o+=`<line class="e" x1="${x+102}" y1="90" x2="${x+138}" y2="90" marker-end="url(#c29-ms-a)"/>`;});
o+=`<rect class="nd ce h" x="30" y="20" width="130" height="36"/><text class="el" x="95" y="43" text-anchor="middle">head + head lock</text><path class="e" d="M160,38 H250 V66" fill="none" marker-end="url(#c29-ms-a)"/>`;
o+=`<rect class="nd ce h" x="30" y="130" width="130" height="36"/><text class="el" x="95" y="153" text-anchor="middle">tail + tail lock</text><path class="e" d="M160,148 H530 V114" fill="none" marker-end="url(#c29-ms-a)"/>`;
o+=`<text class="el m" x="560" y="40">dequeue: head lock only</text><text class="el m" x="560" y="160">enqueue: tail lock only</text>`;
const sv=document.getElementById('c29-ms');sv.setAttribute('viewBox','0 0 720 176');sv.innerHTML=o;
}

/* Figure 5: hash table */
{
let o=arrowDefs('c29-hash');const L=[2,1,0,3,2,1,2,0],T={1:'T1',4:'T2',6:'T3'};
for(let b=0;b<8;b++){const y=14+b*30,busy=T[b]!==undefined;o+=`<rect class="nd ce ${busy?'h':''}" x="40" y="${y}" width="110" height="26"/><text class="el" x="95" y="${y+18}" text-anchor="middle">bucket ${b} + lock</text>`;
 for(let k=0;k<L[b];k++){const x=180+k*80;o+=`<line class="e" x1="${x-28}" y1="${y+13}" x2="${x-2}" y2="${y+13}" marker-end="url(#c29-hash-a)"/><rect class="nd ce b" x="${x}" y="${y+3}" width="50" height="20" rx="4"/>`;}
 if(busy)o+=`<text class="el r" x="440" y="${y+18}">← ${T[b]} holds this bucket's lock</text>`;}
const sv=document.getElementById('c29-hash');sv.setAttribute('viewBox','0 0 680 '+(20+8*30));sv.innerHTML=o;
}
