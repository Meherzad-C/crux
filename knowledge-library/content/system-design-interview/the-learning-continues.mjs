import {  } from '../figures.js';

/* Figure 1: reading map */
const R=[
 ['Facebook',[['Timeline and denormalization',['feed']],['Scale at Facebook',['scale']],['Building Timeline',['feed']],['Erlang at Facebook (chat)',['chat']],['Facebook Chat',['chat']],['Haystack photo storage',['video','storage']],['Serving Multifeed',['feed']],['Scaling Memcache',['scale']],['TAO social-graph store',['feed','storage']]]],
 ['Amazon',[['Amazon architecture',['scale']],['Dynamo key-value store',['storage']]]],
 ['Netflix',[['The whole Netflix stack',['video']],['Experimentation platform',['beyond']],['Recommendations, parts 1 and 2',['beyond']]]],
 ['Google',[['Google architecture',['scale']],['The Google File System',['storage','sync']],['Differential synchronization',['sync']],['Bigtable',['storage']]]],
 ['YouTube',[['YouTube architecture',['video']],['YouTube scalability talk',['video']]]],
 ['Twitter',[['Architecture for 150M users',['feed']],['Making Twitter 10,000% faster',['scale']],['Snowflake ID service',['ids']],['Timelines at scale',['feed']]]],
 ['Others',[['Instagram architecture',['scale']],['Uber real-time market platform',['beyond']],['Scaling Pinterest, and an update',['scale']],['History of scaling LinkedIn',['scale']],['Flickr architecture',['scale','ids']],['How Dropbox scaled',['sync']],['WhatsApp architecture',['chat']]]]];
const T=[['all','All'],['scale','Scaling (Ch 1)'],['storage','Storage (Ch 5–6)'],['ids','IDs (Ch 7)'],['feed','Feeds (Ch 11)'],['chat','Chat (Ch 12)'],['video','Video (Ch 14)'],['sync','File sync (Ch 15)'],['beyond','Beyond the book']];
let tp='all';
document.getElementById('c16-tb').innerHTML=T.map(([k,l])=>`<button class="btn" data-tp="${k}">${l}</button>`).join('');
const total=R.reduce((n,[,l])=>n+l.length,0);
const rdraw=()=>{let n=0;
  document.getElementById('c16-grid').innerHTML=R.map(([co,list])=>`<div data-appearance="topic-card"><div data-appearance="topic-heading">${co}</div>`+
    list.map(([t,tags])=>{const on=tp==='all'||tags.includes(tp);if(on)n++;return `<div data-appearance="topic-entry ${on&&tp!=='all'?'topic-match':''} ${on?'':'topic-dim'}">${t}</div>`;}).join('')+'</div>').join('');
  document.getElementById('c16-log').innerHTML=tp==='all'?`All <b>${total}</b> readings. Pick a topic to see which go deeper on a chapter.`:`<b>${n}</b> of ${total} readings relate to <b>${T.find(t=>t[0]===tp)[1]}</b>.`;
  document.querySelectorAll('#c16-tb [data-tp]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tp===tp)));};
document.querySelectorAll('#c16-tb [data-tp]').forEach(b=>b.addEventListener('click',()=>{tp=b.dataset.tp;rdraw();}));
rdraw();
