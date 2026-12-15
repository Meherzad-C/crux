import { arrowDefs } from '../figures.js';

/* Figure 1: tree */
{
let o='';const N=[['/',300,30,'d'],['foo',180,100,'d'],['bar',420,100,'d'],['bar.txt',120,170,'f'],['bar',360,170,'d'],['foo',500,170,'d'],['bar.txt',500,240,'f']];const E=[[0,1],[0,2],[1,3],[2,4],[2,5],[5,6]];
E.forEach(([a,b])=>o+=`<line x1="${N[a][1]}" y1="${N[a][2]+14}" x2="${N[b][1]}" y2="${N[b][2]-14}" stroke="var(--muted)"/>`);
N.forEach(([l,x,y,t])=>o+=`<rect class="nd ce ${t==='d'?'b':'h'}" x="${x-40}" y="${y-14}" width="80" height="28" rx="${t==='d'?6:2}"/><text class="cv" x="${x}" y="${y+5}" text-anchor="middle">${l}</text>`);
o+=`<text class="el" x="40" y="200">/foo/bar.txt</text><text class="el" x="560" y="270">/bar/foo/bar.txt</text>`;
o+=`<rect class="nd ce b" x="40" y="250" width="16" height="12"/><text class="el" x="62" y="260">directory</text><rect class="nd ce h" x="140" y="250" width="16" height="12"/><text class="el" x="162" y="260">file</text>`;
const sv=document.getElementById('c39-tree');sv.setAttribute('viewBox','0 0 680 280');sv.innerHTML=o;
}

/* Figure 2: fd table */
{
let o=arrowDefs('c39-fd');o+=`<text class="nl" x="20" y="20">process: fd table</text>`;
['0 stdin','1 stdout','2 stderr','3'].forEach((l,i)=>o+=`<rect class="nd ce ${i===3?'h':''}" x="20" y="${30+i*32}" width="110" height="28"/><text class="cv" x="75" y="${49+i*32}" text-anchor="middle">${l}</text>`);
o+=`<rect class="nd" x="200" y="30" width="140" height="92" rx="6"/><text class="el" x="270" y="66" text-anchor="middle">terminal</text>`;
[0,1,2].forEach(i=>o+=`<line class="e" x1="132" y1="${44+i*32}" x2="196" y2="${60+i*14}" marker-end="url(#c39-fd-a)"/>`);
o+=`<rect class="nd ce b" x="200" y="140" width="190" height="56" rx="6"/><text class="el" x="295" y="162" text-anchor="middle">open file: foo, O_RDONLY</text><text class="el" x="295" y="184" text-anchor="middle">current offset = 6</text>`;
o+=`<line class="e r" x1="132" y1="140" x2="196" y2="162" marker-end="url(#c39-fd-r)"/>`;
o+=`<rect class="nd ce g" x="460" y="140" width="190" height="56" rx="6"/><text class="el" x="555" y="162" text-anchor="middle">inode 67158084</text><text class="el" x="555" y="184" text-anchor="middle">size 6, blocks, owner…</text><line class="e" x1="392" y1="168" x2="456" y2="168" marker-end="url(#c39-fd-a)"/>`;
const sv=document.getElementById('c39-fd');sv.setAttribute('viewBox','0 0 680 206');sv.innerHTML=o;
}

/* Figure 3: atomic */
{
let o=arrowDefs('c39-atomic');const S=[['open foo.txt.tmp','g'],['write new version','g'],['fsync(fd)','b'],['close(fd)','g'],['rename(tmp → foo.txt)','h']];
S.forEach(([l,c],i)=>{const x=10+i*134;o+=`<rect class="nd ce ${c}" x="${x}" y="30" width="120" height="34" rx="6"/><text class="el" x="${x+60}" y="52" text-anchor="middle">${l}</text>`;if(i<4)o+=`<line class="e" x1="${x+122}" y1="47" x2="${x+132}" y2="47" marker-end="url(#c39-atomic-a)"/>`;});
o+=`<text class="el m" x="10" y="92">crash anywhere before the rename: foo.txt is the complete old version</text><text class="el r" x="10" y="112">crash after the rename: foo.txt is the complete new version</text>`;
const sv=document.getElementById('c39-atomic');sv.setAttribute('viewBox','0 0 690 122');sv.innerHTML=o;
}

/* Figure 4: link lab */
{
let st,msg;
const reset=()=>{st={dir:[],inodes:{},next:67158084};msg='An empty directory. Start with echo.';};
const find=n=>st.dir.find(e=>e.n===n);
const cmd=c=>{const I=st.inodes;
  if(c==='echo'){if(find('file')){msg='file already exists.';return;}const id=st.next++;I[id]={t:'file',links:1,data:'hello'};st.dir.push({n:'file',i:id});msg=`Created inode ${id} (links: 1) and linked the name "file" to it.`;}
  else if(c==='ln2'||c==='ln3'){const [src,dst]=c==='ln2'?['file','file2']:['file2','file3'];const s=find(src);if(!s){msg=`ln: ${src}: No such file or directory`;return;}if(find(dst)){msg=`${dst} already exists.`;return;}const t=I[s.i];if(t.t==='sym'){msg='(linking a symlink is not shown here)';return;}t.links++;st.dir.push({n:dst,i:s.i});msg=`New name "${dst}" → same inode ${s.i}; its link count is now ${t.links}. Nothing was copied.`;}
  else if(c==='sym'){if(find('link')){msg='link already exists.';return;}const id=st.next++;I[id]={t:'sym',links:1,data:'file'};st.dir.push({n:'link',i:id});msg=`Created a separate symlink inode ${id} whose data is the 4-byte pathname "file".`;}
  else if(c.startsWith('rm')){const n=c==='rm1'?'file':c==='rm2'?'file2':'file3';const e=find(n);if(!e){msg=`rm: ${n}: No such file or directory`;return;}st.dir=st.dir.filter(x=>x!==e);const t=I[e.i];t.links--;msg=`unlink("${n}"): name removed, inode ${e.i} link count → ${t.links}.`+(t.links===0?' Zero: the inode and its data blocks are freed.':' The data stays.');if(t.links===0)delete I[e.i];}
  else if(c==='cat'){const e=find('link');if(!e){msg='cat: link: No such file or directory';return;}const p=I[e.i].data,tg=find(p);msg=tg?`cat link → follows the path "${p}" → inode ${tg.i}: hello`:`cat: link: No such file or directory. The symlink dangles: "${p}" no longer exists.`;}};
const draw=()=>{let o=arrowDefs('c39-links');const ids=Object.keys(st.inodes);
  o+=`<text class="nl" x="20" y="18">directory entries</text><text class="nl" x="270" y="18">inodes</text><text class="nl" x="520" y="18">data</text>`;
  const iy={};ids.forEach((id,k)=>{const y=30+k*52,n=st.inodes[id];iy[id]=y;o+=`<rect class="nd ce ${n.t==='sym'?'g':'b'}" x="270" y="${y}" width="190" height="42" rx="5"/><text class="el" x="365" y="${y+17}" text-anchor="middle">inode ${id} (${n.t==='sym'?'symlink':'file'})</text><text class="nl" x="365" y="${y+35}" text-anchor="middle">links: ${n.links}</text>`;
    o+=`<rect class="nd ce h" x="520" y="${y+6}" width="140" height="30" rx="4"/><text class="cv" x="590" y="${y+26}" text-anchor="middle">"${n.data}"</text><line class="e" x1="462" y1="${y+21}" x2="516" y2="${y+21}" marker-end="url(#c39-links-a)"/>`;});
  st.dir.forEach((e,k)=>{const y=30+k*36;o+=`<rect class="nd ce" x="20" y="${y}" width="150" height="28" rx="4"/><text class="el" x="95" y="${y+19}" text-anchor="middle">${e.n} → ${e.i}</text>`;if(iy[e.i]!==undefined)o+=`<line class="e" x1="172" y1="${y+14}" x2="266" y2="${iy[e.i]+21}" marker-end="url(#c39-links-a)"/>`;});
  const h=Math.max(30+Math.max(st.dir.length*36,ids.length*52)+10,120);
  const sv=document.getElementById('c39-links');sv.setAttribute('viewBox','0 0 680 '+h);sv.innerHTML=o;document.getElementById('c39-llog').textContent=msg;};
document.querySelectorAll('[data-c39c]').forEach(b=>b.addEventListener('click',()=>{cmd(b.dataset.c39c);draw();}));
document.getElementById('c39-reset').addEventListener('click',()=>{reset();draw();});
reset();['echo','ln2','ln3','sym'].forEach(cmd);msg='After echo, two hard links and one symlink: three names share one inode with link count 3.';draw();
}

/* Figure 5: mount */
{
let o=arrowDefs('c39-mount');
const node=(x,y,l,c)=>o+=`<rect class="nd ce ${c}" x="${x-42}" y="${y-13}" width="84" height="26" rx="5"/><text class="cv" x="${x}" y="${y+5}" text-anchor="middle">${l}</text>`;
const line=(a,b,c,d)=>o+=`<line x1="${a}" y1="${b+13}" x2="${c}" y2="${d-13}" stroke="var(--muted)"/>`;
o+=`<text class="nl" x="90" y="18" text-anchor="middle">/dev/sda1 (unmounted)</text>`;line(90,40,50,100);line(90,40,130,100);line(50,100,50,160);line(130,100,130,160);
node(90,40,'root','h');node(50,100,'a','b');node(130,100,'b','b');node(50,160,'foo','g');node(130,160,'foo','g');
o+=`<line class="e r" x1="190" y1="100" x2="260" y2="100" marker-end="url(#c39-mount-r)"/><text class="el r" x="225" y="90" text-anchor="middle">mount</text>`;
o+=`<text class="nl" x="460" y="18" text-anchor="middle">one tree</text>`;line(460,40,400,90);line(460,40,520,90);line(400,90,400,140);line(400,140,350,190);line(400,140,450,190);line(350,190,350,240);line(450,190,450,240);
node(460,40,'/','b');node(400,90,'home','b');node(520,90,'etc …','');node(400,140,'users','h');node(350,190,'a','b');node(450,190,'b','b');node(350,240,'foo','g');node(450,240,'foo','g');
o+=`<text class="el" x="520" y="145">← mount point: the device's root</text><text class="el m" x="280" y="275">/home/users/a/foo and /home/users/b/foo</text>`;
const sv=document.getElementById('c39-mount');sv.setAttribute('viewBox','0 0 722 284');sv.innerHTML=o;
}
