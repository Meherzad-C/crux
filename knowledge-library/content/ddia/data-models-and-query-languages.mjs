import { drawDiagram } from '../../../assets/diagram.js';

const diagram = (id, spec) => drawDiagram(document.getElementById(id), spec);

diagram('dg21',{w:860,h:290,
  groups:[{x:16,y:16,w:420,h:258,label:'Relational: one profile, four tables'},{x:452,y:16,w:392,h:258,label:'Document: one self-contained tree'}],
  nodes:[
    {id:'u',x:226,y:96,w:200,h:50,label:'users\nuser_id · name · region_id'},
    {id:'p',x:88,y:218,w:130,h:50,label:'positions\nuser_id → users'},
    {id:'e',x:226,y:218,w:130,h:50,label:'education\nuser_id → users'},
    {id:'c',x:364,y:218,w:130,h:50,label:'contact_info\nuser_id → users'},
    {id:'d',x:648,y:96,w:200,h:50,label:'profile 251\nname · region_id'},
    {id:'dp',x:520,y:218,w:110,h:40,label:'positions[ ]'},
    {id:'de',x:648,y:218,w:110,h:40,label:'education[ ]'},
    {id:'dc',x:776,y:218,w:110,h:40,label:'contact_info'}],
  edges:[
    {from:'p',to:'u',fs:'t',ts:'b',tO:-60,mid:160},
    {from:'e',to:'u',fs:'t',ts:'b',label:'foreign keys'},
    {from:'c',to:'u',fs:'t',ts:'b',tO:60,mid:160},
    {from:'d',to:'dp',fs:'b',ts:'t',mid:166,r:1},
    {from:'d',to:'de',fs:'b',ts:'t',r:1,label:'nested inside',ls:'r'},
    {from:'d',to:'dc',fs:'b',ts:'t',mid:166,r:1}]
});
diagram('dg22',{w:820,h:240,
  notes:[{x:90,y:22,text:'documents'},{x:270,y:22,text:'map (pure)'},{x:520,y:22,text:'group by key'},{x:720,y:22,text:'reduce (pure)'}],
  nodes:[
    {id:'a',x:90,y:80,w:120,h:48,label:'25 Dec 1995\nsharks: 3'},
    {id:'b',x:90,y:190,w:120,h:48,label:'12 Dec 1995\nsharks: 4'},
    {id:'ma',x:270,y:80,w:70,h:40,label:'map()'},
    {id:'mb',x:270,y:190,w:70,h:40,label:'map()'},
    {id:'g',x:520,y:135,w:150,h:48,label:'1995-12\n[3, 4]'},
    {id:'r',x:720,y:135,w:150,h:48,label:'3 + 4 = 7',hl:1}],
  edges:[
    {from:'a',to:'ma',fs:'r',ts:'l'},
    {from:'b',to:'mb',fs:'r',ts:'l'},
    {from:'ma',to:'g',fs:'r',ts:'l',tO:-12,mid:425,seg:0,label:'emit("1995-12", 3)'},
    {from:'mb',to:'g',fs:'r',ts:'l',tO:12,mid:425,seg:0,label:'emit("1995-12", 4)',ls:'b'},
    {from:'g',to:'r',fs:'r',ts:'l',r:1}]
});
diagram('dg23',{w:680,h:460,
  nodes:[
    {id:'na',x:110,y:40,h:36,label:'North America'},
    {id:'eu',x:440,y:40,h:36,label:'Europe'},
    {id:'us',x:110,y:130,h:36,label:'United States'},
    {id:'uk',x:330,y:130,h:36,label:'United Kingdom'},
    {id:'fr',x:550,y:130,h:36,label:'France'},
    {id:'id',x:110,y:220,h:36,label:'Idaho'},
    {id:'en',x:330,y:220,h:36,label:'England'},
    {id:'bg',x:550,y:220,h:36,label:'Bourgogne'},
    {id:'ld',x:330,y:310,h:36,label:'London'},
    {id:'bn',x:550,y:310,h:36,label:'Beaune'},
    {id:'lu',x:180,y:420,w:80,h:36,label:'Lucy',hl:1},
    {id:'al',x:480,y:420,w:80,h:36,label:'Alain',hl:1}],
  edges:[
    {from:'us',to:'na',fs:'t',ts:'b',label:'within'},
    {from:'id',to:'us',fs:'t',ts:'b',label:'within'},
    {from:'uk',to:'eu',fs:'t',ts:'l',label:'within'},
    {from:'fr',to:'eu',fs:'t',ts:'r',label:'within'},
    {from:'en',to:'uk',fs:'t',ts:'b',label:'within'},
    {from:'bg',to:'fr',fs:'t',ts:'b',label:'within'},
    {from:'ld',to:'en',fs:'t',ts:'b',label:'within'},
    {from:'bn',to:'bg',fs:'t',ts:'b',label:'within'},
    {from:'lu',to:'id',fs:'t',ts:'b',fo:-20,mid:372,r:1,label:'born in'},
    {from:'lu',to:'ld',fs:'t',ts:'b',fo:20,tO:-18,mid:372,r:1,label:'lives in'},
    {from:'al',to:'ld',fs:'t',ts:'b',fo:-20,tO:18,mid:372,r:1,label:'lives in'},
    {from:'al',to:'bn',fs:'t',ts:'b',fo:20,mid:372,r:1,seg:2,label:'born in'},
    {from:'lu',to:'al',fs:'r',ts:'l',r:1,label:'married to'}]
});
const Q={
cypher:`MATCH (who:Person)
        -[:BORN_IN]->()-[:WITHIN*0..]->(:Location {name: 'United States'}),
      (who)
        -[:LIVES_IN]->()-[:WITHIN*0..]->(:Location {name: 'Europe'})
RETURN who.name`,
sparql:`PREFIX : <urn:example:>
SELECT ?name WHERE {
  ?who :name ?name ;
       :bornIn  / :within* / :name "United States" ;
       :livesIn / :within* / :name "Europe" .
}`,
datalog:`inside(Place, Name) :- name(Place, Name).
inside(Place, Name) :- within(Place, Up), inside(Up, Name).

emigrant(Who, From, To) :-
    name(P, Who),
    born_in(P, B),  inside(B, From),
    lives_in(P, L), inside(L, To).

?- emigrant(Who, 'United States', 'Europe').`,
sql:`WITH RECURSIVE
  inside(vertex_id, root) AS (
    SELECT vertex_id, properties->>'name' FROM vertices
     WHERE properties->>'name' IN ('United States', 'Europe')
    UNION
    SELECT e.tail_vertex, i.root
      FROM edges e JOIN inside i ON e.head_vertex = i.vertex_id
     WHERE e.label = 'within'
  ),
  born_us(person) AS (
    SELECT e.tail_vertex
      FROM edges e JOIN inside i ON e.head_vertex = i.vertex_id
     WHERE e.label = 'born_in' AND i.root = 'United States'
  ),
  lives_eu(person) AS (
    SELECT e.tail_vertex
      FROM edges e JOIN inside i ON e.head_vertex = i.vertex_id
     WHERE e.label = 'lives_in' AND i.root = 'Europe'
  )
SELECT v.properties->>'name'
  FROM vertices v
  JOIN born_us  b ON b.person = v.vertex_id
  JOIN lives_eu l ON l.person = v.vertex_id;`};
const names={cypher:'Cypher',sparql:'SPARQL',datalog:'Datalog',sql:'SQL'};
const lines=k=>Q[k].split('\n').filter(l=>l.trim()).length;
const maxL=Math.max(...Object.keys(Q).map(lines));
const code=document.getElementById('q2-code'),bars=document.getElementById('q2-bars');
let cur='cypher';
const show=k=>{
  cur=k;code.textContent=Q[k];
  Object.keys(Q).forEach(x=>document.getElementById('q2-'+x).setAttribute('aria-pressed',x===k));
  bars.innerHTML=Object.keys(Q).map(x=>`<div class="qb${x===k?' on':''}"><span>${names[x]}</span><i data-width="${lines(x)/maxL*100}%"></i><b>${lines(x)}</b></div>`).join('');
  for (const item of bars.querySelectorAll('i')) item.style.width = item.dataset.width;
};
Object.keys(Q).forEach(k=>document.getElementById('q2-'+k).addEventListener('click',()=>show(k)));
show(cur);
