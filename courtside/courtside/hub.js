// Home, playbook, practice, film and game stats
const uid=()=>Date.now().toString(36),list=k=>coach[k]??=[],mine=()=>players.filter(p=>p.mine),opt=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
const pages={home:'Home',tp:'Players',to:'Opposition',book:'Playbook',train:'Practice',film:'Film'};
const bar=$('tp').parentElement;bar.style.flexWrap='wrap';
for(const [k,t] of Object.entries(pages))if(!$(k)||k=='home'){const b=document.createElement('button');b.id='b'+k;b.textContent=t;k=='home'?bar.prepend(b):bar.append(b)}
$('ops').insertAdjacentHTML('afterend',`
<div id="home" hidden><div class="group panel"><div id="sum"></div><label>Season goals <textarea id="goals" rows="3"></textarea></label></div>
<form id="fix" class="group panel"><label>Game date <input type="date" name="d" required></label><label>Opponent <input name="o" required></label><button class="primary">Add fixture</button></form><div id="fixes" class="group"></div></div>
<div id="book" hidden><div class="bar"><select id="plays" aria-label="Saved plays"></select><button id="pnew">New</button></div>
<div class="group panel"><input id="pname" placeholder="Play name" aria-label="Play name"><svg id="court" viewBox="0 0 300 280" style="width:100%;max-width:520px;touch-action:none;display:block;margin:12px auto"></svg>
<div id="steps"></div><button id="sadd">Add step</button><button id="sdel">Delete step</button><button id="run">Play</button><button id="psave" class="primary">Save play</button><button id="pdel">Delete play</button><label>Coaching notes <textarea id="pnote" rows="3"></textarea></label></div></div>
<div id="train" hidden><form id="drill" class="group panel"><label>Drill <input name="n" required></label><label>Category <input name="c" placeholder="Shooting, transition, pick and roll"></label><label>Minutes <input name="m" type="number" min="1" value="10" required></label><label>Coaching cues <input name="q"></label><button class="primary">Add to library</button></form>
<div id="drills" class="group"></div><div class="group panel"><label>Session date <input type="date" id="sdate"></label><label>Learning objective <input id="sgoal"></label><div id="plan"></div><div id="att"></div></div></div>
<div id="film" hidden><div class="group panel"><p class="sub">The video stays on this device. Only your tags sync.</p><input type="file" id="vf" accept="video/*"><video id="v" controls playsinline style="width:100%;margin-top:12px"></video>
<select id="rate" aria-label="Speed">${[1,.25,.5,1.5,2].map(r=>`<option value="${r}">${r}×</option>`).join('')}</select><button data-step="-1">Back a frame</button><button data-step="1">Next frame</button>
<div class="bar"><input id="tag" placeholder="What happened?" aria-label="Tag note"><button id="tadd" class="primary">Tag this moment</button></div></div><div id="tags" class="group"></div></div>`);
const coachPages=['home','game','team','book','train'],own=['home','game','team','book','train','film'];
Object.assign(pages,{game:'Assistant scoring',team:'My team'});
for(const k of ['game','team']){const b=document.createElement('button');b.id='b'+k;b.textContent=pages[k];bar.append(b)}
const btn=k=>$(k=='tp'||k=='to'?k:'b'+k),last={true:'home',false:'tp'};
for(const k of ['home','game','team','book','train','tp','to','film'])bar.append(btn(k));
$('film').insertAdjacentHTML('afterend',`<div id="team2" hidden><form id="box3" class="group panel"><h2>Add a finished game</h2><p class="sub">Enter it after the game, or paste it. One player per line: name, free throws made, 2s made, 3s made, fouls</p><label>Date <input type="date" name="d" required></label><label>Opponent <input name="o" required></label><label>Their score <input name="t" type="number" min="0" required></label><textarea name="rows" rows="6" placeholder="Sam, 2, 4, 1, 3" required></textarea><button class="primary">Save game</button><button type="button" id="gdel">Delete latest game</button><p id="bm" role="status"></p></form></div>`);
function go(p){const c=coachPages.includes(p);last[c]=p;$('mode').checked=c;tab(p=='to');bar.hidden=false;
 $('scout').hidden=p!='tp';$('coach').hidden=p!='game';$('team2').hidden=p!='team';for(const k of ['home','book','train','film'])$(k).hidden=k!=p;
 for(const k in pages){btn(k).hidden=coachPages.includes(k)!=c;btn(k).className=k==p?'primary':''}render()}
for(const k in pages)btn(k).onclick=()=>go(k);
$('mode').addEventListener('change',e=>go(last[e.target.checked]));
// playbook
const start=()=>[[150,235],[260,70],[240,170],[60,170],[175,205],[150,205],[235,85],[220,155],[80,155],[160,175],[162,240]];
let play={frames:[start()]},step=0,drag=null,anim;
$('court').innerHTML=`<g fill="none" stroke="currentColor" opacity=".5" stroke-width="2"><path d="M1 1H299V279H1ZM95 1V135H205V1M30 1V55C40 230 260 230 270 55V1M130 22H170"/><circle cx="150" cy="135" r="40"/><circle cx="150" cy="34" r="8"/></g>`+start().map((_,i)=>`<g data-i="${i}" style="cursor:grab">${i==10?'<circle r="7" fill="#ff9500"/>':`<circle r="14" fill="${i<5?'#007aff':'#ff3b30'}"/><text y="5" text-anchor="middle" fill="#fff" font-weight="700">${i<5?i+1:'X'+(i-4)}</text>`}</g>`).join('');
const tokens=[...$('court').querySelectorAll('[data-i]')];
function place(){play.frames[step].slice(0,11).forEach(([x,y],i)=>tokens[i].style.transform=`translate(${x}px,${y}px)`);$('steps').innerHTML=play.frames.map((_,i)=>`<button data-s="${i}"${i==step?' class="primary"':''}>Step ${i+1}</button>`).join('')}
function open_(p){clearInterval(anim);play=structuredClone(p||{frames:[start()]});step=0;$('pname').value=play.n||'';$('pnote').value=play.note||'';tokens.forEach(t=>t.style.transition='');place()}
$('court').onpointerdown=e=>{const t=e.target.closest('[data-i]');if(!t)return;clearInterval(anim);tokens.forEach(t=>t.style.transition='');drag=+t.dataset.i;$('court').setPointerCapture(e.pointerId)};
$('court').onpointermove=e=>{if(drag==null)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('court').getScreenCTM().inverse());play.frames[step][drag]=[Math.min(292,Math.max(8,p.x|0)),Math.min(272,Math.max(8,p.y|0))];place()};
$('court').onpointerup=$('court').onpointercancel=()=>drag=null;
$('steps').onclick=e=>{if(e.target.dataset.s){step=+e.target.dataset.s;place()}};
$('sadd').onclick=()=>{play.frames.splice(step+1,0,structuredClone(play.frames[step]));step++;place()};
$('sdel').onclick=()=>{if(play.frames.length>1){play.frames.splice(step,1);step=Math.max(0,step-1);place()}};
$('run').onclick=()=>{clearInterval(anim);tokens.forEach(t=>t.style.transition='');step=0;place();anim=setInterval(()=>{if(step>=play.frames.length-1)return clearInterval(anim);tokens.forEach(t=>t.style.transition='transform .8s');step++;place()},1000)};
$('psave').onclick=()=>{play.n=$('pname').value.trim()||'Untitled play';play.note=$('pnote').value;play.id??=uid();coach.plays=[...list('plays').filter(p=>p.id!=play.id),structuredClone(play)];save();render()};
$('pnew').onclick=()=>{open_();render()};
$('pdel').onclick=()=>{if(!play.id)return;coach.plays=list('plays').filter(p=>p.id!=play.id);save();open_();render()};
$('plays').onchange=e=>open_(list('plays').find(p=>p.id==e.target.value));

// practice, fixtures, film
const session=()=>{const d=$('sdate').value;return(coach.sessions??={})[d]??={goal:'',items:[],here:{}}};
$('sdate').value=new Date().toLocaleDateString('en-CA');
$('sdate').onchange=()=>render();
$('sgoal').oninput=e=>{session().goal=e.target.value;save()};
$('drill').onsubmit=e=>{e.preventDefault();list('drills').push({id:uid(),...Object.fromEntries(new FormData(e.target))});e.target.reset();save();render()};
$('train').addEventListener('click',e=>{const {use,drop,gone,att}=e.target.dataset;
 if(use)session().items.push(use);else if(drop)session().items.splice(+drop,1);else if(gone)coach.drills=list('drills').filter(d=>d.id!=gone);else if(att)session().here[att]=e.target.checked;else return;save();render()});
$('fix').onsubmit=e=>{e.preventDefault();list('fix').push({id:uid(),...Object.fromEntries(new FormData(e.target))});coach.fix.sort((a,b)=>a.d.localeCompare(b.d));e.target.reset();save();render()};
$('fixes').onclick=e=>{const {sc,rm}=e.target.dataset;if(sc){$('on').value=sc;go('to')}if(rm){coach.fix=list('fix').filter(f=>f.id!=rm);save();render()}};
$('goals').oninput=e=>{coach.goals=e.target.value;save()};
let file='';
$('vf').onchange=e=>{const f=e.target.files[0];if(!f)return;file=f.name;$('v').src=URL.createObjectURL(f);render()};
$('rate').onchange=e=>$('v').playbackRate=+e.target.value;
$('film').addEventListener('click',e=>{const {step:s,at,x}=e.target.dataset,v=$('v');
 if(s){v.pause();v.currentTime+=s/30}else if(at){v.currentTime=+at}else if(x){coach.film=list('film').filter(t=>t.id!=x);save();render()}
 else if(e.target.id=='tadd'&&file&&$('tag').value.trim()){list('film').push({id:uid(),file,at:v.currentTime,note:$('tag').value.trim()});$('tag').value='';save();render()}});

function render(){
 const today=new Date().toLocaleDateString('en-CA'),next=list('fix').find(f=>f.d>=today),h=list('history');
 const w=h.filter(g=>g.us>g.them).length,l=h.filter(g=>g.us<g.them).length;
 $('sum').innerHTML=`<h2>${next?'Next: '+esc(next.o):'No upcoming game'}</h2><p>${next?esc(next.d)+'\n':''}Record from saved games: ${w} wins, ${l} losses</p>`+h.slice(-5).reverse().map(g=>`<p>${new Date(g.d).toLocaleDateString()}: ${g.us} to ${g.them}</p>`).join('')+Object.entries(coach.sessions||{}).filter(([d,x])=>d>=today&&x.items.length).sort().map(([d,x])=>`<p>Training ${esc(d)}: ${esc(x.goal)}</p>`).join('');
 if(document.activeElement!=$('goals'))$('goals').value=coach.goals||'';
 $('fixes').innerHTML=list('fix').map(f=>`<article>${esc(f.d)} <strong>${esc(f.o)}</strong><br><button data-sc="${esc(f.o)}">Scout them</button><button data-rm="${f.id}">Remove</button></article>`).join('');
 $('plays').innerHTML='<option value="">Saved plays</option>'+list('plays').map(p=>`<option value="${p.id}"${p.id==play.id?' selected':''}>${esc(p.n)}</option>`).join('');
 const ds=list('drills'),s=coach.sessions?.[$('sdate').value]||{items:[],here:{}},items=s.items.map(id=>ds.find(d=>d.id==id)).filter(Boolean);
 $('drills').innerHTML=ds.map(d=>`<article><strong>${esc(d.n)}</strong><div class="sub">${esc([d.c,d.m+' min',d.q].filter(Boolean).join(', '))}</div><button data-use="${d.id}">Add to session</button><button data-gone="${d.id}">Delete</button></article>`).join('');
 if(document.activeElement!=$('sgoal'))$('sgoal').value=s.goal||'';
 $('plan').innerHTML=`<h2>${items.reduce((n,d)=>n+ +d.m,0)} min session</h2>`+items.map((d,i)=>`<p>${i+1}. ${esc(d.n)} (${esc(d.m)} min) <button data-drop="${i}">Remove</button></p>`).join('');
 $('att').innerHTML=mine().map(p=>`<label><input type="checkbox" data-att="${p.id}"${s.here[p.id]?' checked':''}> ${esc(p.name)} attended</label>`).join('');
 $('tags').innerHTML=list('film').filter(t=>!file||t.file==file).map(t=>`<article><strong>${new Date(t.at*1000).toISOString().slice(11,19)}</strong> ${esc(t.note)}<div class="sub">${esc(t.file)}</div>${file?`<button data-at="${t.at}">Jump</button>`:''}<button data-x="${t.id}">Delete</button></article>`).join('');
}

// game day: more stats, box score, momentum
Object.assign(stats,{Steal:['stl',1],Block:['blk',1],Turnover:['to',1],'Miss 1':['m1',1],'Miss 2':['m2',1],'Miss 3':['m3',1]});
Object.defineProperty(stats,'Q',{value:['mark',0]});
$('coach').insertAdjacentHTML('beforeend','<div style="grid-column:1/-1"><button id="nq">End quarter</button><button id="csv">Download season CSV</button><div class="group panel" id="flow"></div><div class="wide" id="box2"></div></div>');
const cols=['Player','GP','PTS','REB','AST','STL','BLK','TO','PF','FG%','3P%','FT%'];
function rows(games){return mine().map(p=>{
 const ev=games.flatMap(g=>g.log).filter(e=>e[0]==p.id),c=k=>ev.filter(e=>e[1]==k).length,n=k=>ev.filter(e=>stats[e[1]][0]==k).reduce((a,e)=>a+stats[e[1]][1],0);
 const shots=games.filter(g=>!g.box).flatMap(g=>g.log).filter(e=>e[0]==p.id),s=k=>shots.filter(e=>e[1]==k).length;
 const pct=(m,x)=>m+x?Math.round(100*m/(m+x))+'%':'';
 return[p.name,games.filter(g=>g.here[p.id]||g.log.some(e=>e[0]==p.id)).length,n('pts'),n('reb'),n('ast'),n('stl'),n('blk'),n('to'),n('fouls'),pct(s('+2')+s('+3'),s('Miss 2')+s('Miss 3')),pct(s('+3'),s('Miss 3')),pct(s('+1'),s('Miss 1'))]})}
const table=(t,r)=>`<h2 style="padding:8px">${t}</h2><table><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${r.map(x=>`<tr>${x.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`;
function game(){
 let d=0;const pts=[0],marks=[];
 for(const [id,k] of coach.log){if(k=='Q')marks.push(pts.length-1);else if(stats[k][0]=='pts'){d+=(id=='them'?-1:1)*stats[k][1];pts.push(d)}}
 const m=Math.max(10,...pts.map(Math.abs)),x=i=>300*i/Math.max(1,pts.length-1);
 $('flow').innerHTML=`<b>Momentum</b> (lead ${Math.max(...pts)}, deficit ${-Math.min(...pts)}), quarter ${marks.length+1}<svg viewBox="0 -5 300 110" style="width:100%"><path d="M0 50H300${marks.map(i=>`M${x(i)} 0V100`).join('')}" stroke="currentColor" opacity=".3" fill="none"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${pts.map((v,i)=>x(i)+','+(50-50*v/m)).join(' ')}"/></svg>${mine().filter(p=>total(i=>i==p.id,'fouls')>=4).map(p=>`<p><b>Foul trouble: ${esc(p.name)}</b></p>`).join('')}`;
 $('box2').innerHTML=table('This game',rows([{log:coach.log,here:coach.here}]))+(list('history').length?table('Season totals',rows(coach.history)):'');
}
$('nq').onclick=()=>{coach.log.push(['q','Q']);save();drawCoach()};
$('train').append($('practice').closest('.group'));$('team2').append($('quick'),$('box2'),$('csv'),$('past'));
$('box3').onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
 const r=f.rows.trim().split('\n').map(l=>l.split(/[,\t]/).map(x=>x.trim()));
 if(!r.every(x=>x.length==5&&x[0]&&x.slice(1).every(v=>/^\d{1,2}$/.test(v))))return $('bm').textContent='Each line needs a name and four numbers.';
 const log=[],here={};
 for(const [name,...n] of r){let p=mine().find(p=>p.name.toLowerCase()==name.toLowerCase());
  if(!p){p={id:uid()+players.length,name,mine:'on',team:'',pos:'',notes:'',video:''};skills.forEach((_,i)=>p['r'+i]='3');players.push(p)}
  here[p.id]=true;['+1','+2','+3','Foul'].forEach((k,i)=>{for(let j=0;j<n[i];j++)log.push([p.id,k])})}
 const us=r.reduce((a,x)=>a+ +x[1]+2*x[2]+3*x[3],0);
 list('history').push({d:Date.parse(f.d),us,them:+f.t,log,here,box:1});list('games').unshift(`${f.d}: Us ${us}, ${f.o} ${f.t}`);
 e.target.reset();save();draw();$('bm').textContent=`Saved. Us ${us}, them ${f.t}.`};
$('gdel').onclick=()=>{if(coach.history?.length){coach.history.pop();coach.games.shift();save();draw()}};
$('csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[cols,...rows(list('history'))].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")}"`).join(',')).join('\n')],{type:'text/csv'}));a.download='season.csv';a.click()};
const end=$('end').onclick;$('end').onclick=()=>{list('history').push({d:Date.now(),us:total(i=>i!='them','pts'),them:total(i=>i=='them','pts'),log:coach.log,here:coach.here});end()};
const dc=drawCoach;drawCoach=()=>{dc();game()};
const d1=draw;draw=()=>{d1();render()};
document.querySelector('#f [name=dplan]').closest('label').insertAdjacentHTML('afterend',[['good','Strengths'],['bad','Weaknesses'],['idp','Development plan']].map(([n,t])=>`<label>${t} <input name="${n}"></label>`).join(''));
$('gin').insertAdjacentHTML('beforebegin','<label>Or load a CSV file <input type="file" id="gfile" accept=".csv,.txt"></label>');
$('gfile').onchange=async e=>{if(e.target.files[0])$('gin').value=await e.target.files[0].text()};
open_();draw();go('home');
