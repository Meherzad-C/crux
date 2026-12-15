import { svgTxt } from '../figures.js';

/* Figure 1: estimation calculator */
const F=['mau','dau','ppd','med','msz','yrs'].reduce((o,k)=>(o[k]=document.getElementById('c2-'+k),o),{});
const fmtB=mb=>{const u=[['PB',1e9],['TB',1e6],['GB',1e3],['MB',1]];for(const [n,v] of u)if(mb>=v)return (mb/v).toLocaleString(undefined,{maximumFractionDigits:mb/v<10?1:0})+' '+n;return mb.toFixed(2)+' MB';};
const calc=()=>{
  const v=k=>Math.max(0,+F[k].value||0);
  const dau=v('mau')*1e6*v('dau')/100,posts=dau*v('ppd'),qps=posts/86400,peak=qps*2,media=posts*v('med')/100*v('msz'),total=media*365*v('yrs');
  document.getElementById('c2-out').innerHTML=`<span><b>${(dau/1e6).toLocaleString(undefined,{maximumFractionDigits:1})} M</b>daily active users</span><span><b>~${Math.round(qps).toLocaleString()}</b>posts per second</span><span><b>~${Math.round(peak).toLocaleString()}</b>peak per second</span><span><b>${fmtB(media)}</b>new media per day</span><span><b>${fmtB(total)}</b>media over ${v('yrs')} years</span>`;
  document.getElementById('c2-work').textContent=
`DAU        = ${v('mau')} M × ${v('dau')}%                    = ${(dau/1e6).toLocaleString()} M
QPS        = ${(dau/1e6).toLocaleString()} M × ${v('ppd')} ÷ 24 h ÷ 3,600 s          ≈ ${Math.round(qps).toLocaleString()}
Peak QPS   = 2 × QPS                              ≈ ${Math.round(peak).toLocaleString()}
Media/day  = ${(dau/1e6).toLocaleString()} M × ${v('ppd')} × ${v('med')}% × ${v('msz')} MB       = ${fmtB(media)}
Media total= ${fmtB(media)} × 365 × ${v('yrs')}                  ≈ ${fmtB(total)}`;
};
Object.values(F).forEach(i=>i.addEventListener('input',calc));
document.getElementById('c2-book').addEventListener('click',()=>{F.mau.value=300;F.dau.value=50;F.ppd.value=2;F.med.value=10;F.msz.value=1;F.yrs.value=5;calc();});
calc();

/* Figure 2: latency numbers on a log scale */
{
  const D=[['L1 cache reference',0.5],['Branch mispredict',5],['L2 cache reference',7],['Mutex lock/unlock',100],['Main memory reference',100],
    ['Compress 1 KB (Zippy)',1e4],['Send 2 KB over 1 Gbps network',2e4],['Read 1 MB sequentially from memory',2.5e5],['Round trip within a data centre',5e5],
    ['Disk seek',1e7,1],['Read 1 MB sequentially from network',1e7],['Read 1 MB sequentially from disk',3e7,1],['Packet California → Netherlands → California',1.5e8,1]];
  const svg=document.getElementById('c2-lat-svg'),W=720,L=270,R=W-80,T=34,RH=24,H=T+D.length*RH+40,o=[];
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const X=ns=>L+(Math.log10(ns)+1)/(9.2)*(R-L);
  const fmt=ns=>ns<1e3?ns+' ns':ns<1e6?(ns/1e3)+' µs':(ns/1e6)+' ms';
  [0.1,1,10,100,1e3,1e4,1e5,1e6,1e7,1e8].forEach(v=>{o.push(`<line x1="${X(v)}" x2="${X(v)}" y1="${T-6}" y2="${T+D.length*RH}" stroke="var(--line)" stroke-width="1"/>`);});
  [[1,'1 ns'],[1e3,'1 µs'],[1e6,'1 ms'],[1e8,'100 ms']].forEach(([v,t])=>o.push(svgTxt(X(v),T+D.length*RH+18,t,'el m')));
  D.forEach(([n,v,slow],i)=>{const y=T+i*RH;o.push(svgTxt(L-10,y+16,n,'el','end'));
    o.push(`<rect class="${slow||v>=1e7?'fr':'fb'}" x="${L}" y="${y+5}" width="${Math.max(2,X(v)-L)}" height="14" rx="2"/>`);
    o.push(svgTxt(X(v)+6,y+16,fmt(v),'el m','start'));});
  o.push(svgTxt(L,T-12,'log scale: each gridline is 10× the previous','el m','start'));
  svg.innerHTML=o.join('');
}
