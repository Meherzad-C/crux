import { drawDiagram, svgTxt, arrowDefs } from '../figures.js';

/* Figure 1: fanout model explorer */
const FS=[50,500,5000,100000,1000000,10000000],T=10000,RATE=100000,FOLLOWS=300;
const fmt=n=>Math.round(n).toLocaleString('en-US');
const dur=s=>s<1?(s*1000<1?'&lt;1 ms':Math.round(s*1000)+' ms'):s<120?(+s.toFixed(1))+' s':Math.round(s/60)+' min';
let fm='hybrid';
const fdraw=()=>{
  const F=FS[+document.getElementById('c11-f').value],a=+document.getElementById('c11-a').value/100;
  document.getElementById('c11-fv').textContent=fmt(F);document.getElementById('c11-av').textContent=Math.round(a*100)+'%';
  const push=fm==='push'||(fm==='hybrid'&&F<=T);
  const o=[arrowDefs('c11m')],N=10,act=Math.round(a*N),Y=i=>34+i*28;
  o.push(`<rect class="nd" x="20" y="142" width="120" height="48" rx="6"/>`,svgTxt(80,162,'poster','nl'),svgTxt(80,180,fmt(F)+' followers','el'));
  o.push(`<rect class="nd" x="180" y="60" width="130" height="40" rx="6"/>`,svgTxt(245,85,'post store','nl'));
  o.push(`<rect class="nd${push?' hl':''}" x="180" y="232" width="130" height="40" rx="6"/>`,svgTxt(245,257,'fanout service','nl'));
  o.push(`<path class="e" d="M140,155 H160 V80 H178" marker-end="url(#c11m-a)"/>`);
  if(push)o.push(`<path class="e" d="M140,177 H160 V252 H178" marker-end="url(#c11m-a)"/>`);
  for(let i=0;i<N;i++){const y=Y(i),on=i<act;
    o.push(`<rect x="470" y="${y-10}" width="90" height="20" rx="4" class="${push||on?'fo':'fm'}" opacity="${push||on?.35:.6}"/>`,svgTxt(515,y+4,push||on?'post 9013':'—','el'));
    o.push(`<circle cx="600" cy="${y}" r="8" class="${on?'fo':'fm'}"/>`,svgTxt(616,y+4,on?'opens app today':'inactive',on?'el':'el m','start'));
    if(push)o.push(`<path class="e${on?'':' r'}" d="M310,252 L468,${y}" marker-end="url(#c11m-${on?'a':'r'})"/>`);
    else if(on)o.push(`<path class="e" data-appearance="blue-dash" d="M310,80 L468,${y}" marker-end="url(#c11m-b)"/>`);}
  o.push(svgTxt(515,14,'feed caches','el m'),svgTxt(390,326,push?'written at publish time':'filled at read time, only for readers',push?'el':'el b'));
  const svg=document.getElementById('c11-fsvg');svg.setAttribute('viewBox','0 0 760 340');svg.innerHTML=o.join('');
  const writes=push?F:0,waste=push?F*(1-a):0;
  document.getElementById('c11-fstats').innerHTML=`<span><b>${fmt(writes)}</b>feed-cache writes at publish</span><span><b${waste?' data-appearance="metric-accent"':''}>${fmt(waste)}</b>wasted on inactive followers</span><span><b>${push?dur(F/RATE):'none'}</b>fanout time</span><span><b>${fm==='pull'?'~'+FOLLOWS+' lookups':fm==='hybrid'?'1 read + celebs':'1 read'}</b>work per feed load</span>`;
  document.getElementById('c11-flog').innerHTML=
    fm==='push'?(F>T?`Pushing to ${fmt(F)} followers takes <b>${dur(F/RATE)}</b> of writes for one post: the hot-key problem. ${fmt(waste)} of them go to people who won't look today.`:`Every follower's feed is ready before they open the app, and reading it is a single cache lookup. The cost: ${fmt(waste)} writes to inactive followers.`)
    :fm==='pull'?`Nothing is written at publish time. Each reader's feed is assembled when they open the app by pulling recent posts from <b>everyone they follow</b> (about ${FOLLOWS} accounts) and merging, so every feed load is slow.`
    :F>T?`Above ${fmt(T)} followers the poster counts as a celebrity, so the post is <b>not pushed</b>. Followers pull it when they load their feed, merging it with their pre-computed feed.`
        :`An ordinary poster, so the post is <b>pushed</b> into followers' feed caches. Readers pull only from the few celebrities they follow.`;
  document.querySelectorAll('#c11-fan [data-fm]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fm===fm)));
};
document.querySelectorAll('#c11-fan [data-fm]').forEach(b=>b.addEventListener('click',()=>{fm=b.dataset.fm;fdraw();}));
['c11-f','c11-a'].forEach(id=>document.getElementById(id).addEventListener('input',fdraw));
fdraw();

/* Figure 2: detailed publish / retrieve */
const SPEC={
 pub:{w:780,h:380,nodes:[
   {id:'u',kind:'actor',label:'user',x:50,y:190},{id:'lb',label:'Load balancer',x:170,y:190,h:36},{id:'ws',label:'Web servers\n(auth, rate limit)',x:320,y:190,h:52,hl:1},
   {id:'ps',label:'Post service',x:500,y:70,h:36},{id:'fs',label:'Fanout service',x:500,y:190,h:36,hl:1},{id:'ns',label:'Notification service',x:500,y:310,h:36},
   {id:'pc',kind:'store',label:'Post cache',x:690,y:40,h:28},{id:'pd',kind:'store',label:'Post DB',x:690,y:100,h:28},
   {id:'nfc',kind:'store',label:'News feed cache',x:690,y:190,h:28}],
  edges:[{from:'u',fs:'r',to:'lb',ts:'l',label:'POST'},{from:'lb',fs:'r',to:'ws',ts:'l'},{from:'ws',fs:'r',fo:-10,to:'ps',ts:'l',mid:415},{from:'ws',fs:'r',to:'fs',ts:'l'},{from:'ws',fs:'r',fo:10,to:'ns',ts:'l',mid:415},
   {from:'ps',fs:'r',fo:-8,to:'pc',ts:'l',mid:600},{from:'ps',fs:'r',fo:8,to:'pd',ts:'l',mid:600},{from:'fs',fs:'r',to:'nfc',ts:'l'}],
  notes:[{x:500,y:240,text:'see Figure 3',c:'m'}]},
 get:{w:780,h:380,nodes:[
   {id:'u',kind:'actor',label:'user',x:50,y:200},{id:'cdn',kind:'ext',label:'CDN',x:170,y:60,w:90,h:36},{id:'lb',label:'Load balancer',x:170,y:200,h:36},{id:'ws',label:'Web servers',x:320,y:200,h:36},
   {id:'nf',label:'News feed service',x:500,y:200,h:36,hl:1},
   {id:'nfc',kind:'store',label:'News feed cache',x:690,y:200,h:28},{id:'uc',kind:'store',label:'User cache',x:690,y:80,h:28},{id:'pc',kind:'store',label:'Post cache',x:690,y:320,h:28}],
  edges:[{from:'u',fs:'t',to:'cdn',ts:'l',label:'images, video'},{from:'u',fs:'r',to:'lb',ts:'l',label:'1'},{from:'lb',fs:'r',to:'ws',ts:'l',label:'2'},{from:'ws',fs:'r',to:'nf',ts:'l',label:'3'},
   {from:'nf',fs:'r',to:'nfc',ts:'l',label:'4'},{from:'nf',fs:'t',to:'uc',ts:'l',label:'5 users'},{from:'nf',fs:'b',to:'pc',ts:'l',label:'5 posts'}],
  notes:[{x:320,y:290,text:'6: hydrated feed returned as JSON',r:1}]}};
const LOG={pub:'Web servers <b>authenticate</b> and <b>rate-limit</b> posting. The post service saves the post to its cache and database; the fanout service delivers it to friends\' feeds; the notification service alerts them.',
  get:'Steps 1–3 route the request to the news feed service, which <b>gets post IDs</b> from the feed cache (4), <b>fills in users and posts</b> from their caches (5) and returns the hydrated feed (6). Media loads from the CDN.'};
const ddraw=fl=>{drawDiagram('c11-dsvg',SPEC[fl]);document.getElementById('c11-dlog').innerHTML=LOG[fl];
  document.querySelectorAll('#c11-det [data-fl]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fl===fl)));};
document.querySelectorAll('#c11-det [data-fl]').forEach(b=>b.addEventListener('click',()=>ddraw(b.dataset.fl)));
ddraw('pub');

/* Figure 3: fanout service */
drawDiagram('c11-fs',{w:760,h:300,
  nodes:[{id:'f',label:'Fanout service',x:100,y:150,h:40,hl:1},{id:'g',kind:'store',label:'Graph DB',x:330,y:50,h:28},{id:'uc',kind:'store',label:'User cache',x:330,y:150,h:28},
         {id:'q',kind:'store',label:'Message queue',x:330,y:250,h:28},{id:'w',label:'Fanout workers',x:530,y:250,h:36},{id:'c',kind:'store',label:'News feed cache',x:680,y:150,h:28}],
  edges:[{from:'f',fs:'r',fo:-12,to:'g',ts:'l',mid:210,label:'1 friend IDs'},{from:'f',fs:'r',to:'uc',ts:'l',label:'2 filter'},{from:'f',fs:'r',fo:12,to:'q',ts:'l',mid:210,label:'3 friends + post ID'},
         {from:'q',fs:'r',to:'w',ts:'l',label:'4'},{from:'w',fs:'r',to:'c',ts:'b',label:'5'}]});

/* Figure 4: cache layers */
{const R=[['News feed',['news feed (post IDs)']],['Content',['hot cache','normal']],['Social graph',['followers','following']],['Action',['liked','replied','others']],['Counters',['likes','replies','others']]];
 const o=[];R.forEach(([n,cs],i)=>{const y=14+i*54;o.push(`<rect x="10" y="${y}" width="740" height="44" rx="6" class="fm" opacity=".45"/>`,svgTxt(24,y+27,n,'nl','start'));
   const W=(560-(cs.length-1)*12)/cs.length;cs.forEach((c,j)=>{const x=176+j*(W+12);o.push(`<rect class="nd" x="${x}" y="${y+7}" width="${W}" height="30" rx="5"/>`,svgTxt(x+W/2,y+27,c,'el'));});});
 const s=document.getElementById('c11-layers');s.setAttribute('viewBox','0 0 760 286');s.innerHTML=o.join('');}
