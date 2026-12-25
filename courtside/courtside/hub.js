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
<div id="steps"></div><button id="sadd">Add step</button><button id="sdel">Delete step</button><button id="sundo">Undo action</button><button id="run">Play</button><button id="psave" class="primary">Save play</button><button id="pdel">Delete play</button><button id="pprint">Print playbook</button><label>Coaching notes <textarea id="pnote" rows="3"></textarea></label></div></div>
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
// playbook: draw an action and it animates
const spots={'5-out':[[150,215],[255,165],[45,165],[280,30],[20,30]],Horns:[[150,230],[280,30],[20,30],[190,135],[110,135]],'4-out 1-in':[[110,215],[190,215],[270,110],[30,110],[185,60]],'1-4 high':[[150,240],[265,130],[35,130],[195,135],[105,135]],'Box (BLOB)':[[150,8],[190,130],[110,130],[195,55],[105,55]]};
const setup=k=>{const o=spots[k];return[...o,...o.map(([x,y])=>[x+(150-x)*.2|0,y+(34-y)*.2|0])]};
const blank=()=>({start:setup('5-out'),ball:0,steps:[[]]});
let play=blank(),step=0,drag=null,anim;
$('court').insertAdjacentHTML('beforebegin','<select id="form5" aria-label="Formation"><option value="">Formation</option></select><select id="tool" aria-label="Tool"><option value="">Move players</option><option value="ball">Give ball</option><option value="cut">Cut</option><option value="drib">Dribble</option><option value="pass">Pass</option><option value="screen">Screen</option><option value="hand">Handoff</option><option value="shot">Shot</option></select><button id="flip">Flip</button><input id="pcat" placeholder="Folder: offence, defence, BLOB, SLOB" aria-label="Folder"><p class="sub" id="hint">Pick an action, then drag from a player.</p>');
$('form5').insertAdjacentHTML('beforeend',Object.keys(spots).map(k=>`<option>${k}</option>`).join(''));
$('court').innerHTML=`<g fill="none" stroke="currentColor" opacity=".5" stroke-width="2"><path d="M1 1H299V279H1ZM95 1V135H205V1M30 1V55C40 230 260 230 270 55V1M130 22H170"/><circle cx="150" cy="135" r="40"/><circle cx="150" cy="34" r="8"/></g><g id="ink" stroke="currentColor" stroke-width="3" fill="currentColor"></g>`+[0,1,2,3,4,5,6,7,8,9,10].map(i=>`<g data-i="${i}">${i==10?'<circle r="7" fill="#ff9500"/>':`<circle r="14" fill="${i<5?'#007aff':'#ff3b30'}"/><text y="5" text-anchor="middle" fill="#fff" font-weight="700">${i<5?i+1:'X'+(i-4)}</text>`}</g>`).join('');
const tokens=[...$('court').querySelectorAll('[data-i]')];
$('court').style.cssText+=';user-select:none;-webkit-user-select:none';
// positions and ball holder after the first n steps
function stateAt(p,n){const pos=p.start.map(a=>[...a]);let ball=p.ball;for(const s of p.steps.slice(0,n))for(const a of s){if(a.t=='pass')ball=a.to;else if(a.t=='hand'){ball=a.to;pos[a.to]=[pos[a.p][0]+14,pos[a.p][1]+8]}else if(a.t=='shot')ball=null;else pos[a.p]=[a.x,a.y]}return{pos,ball}}
const moveTo=({pos,ball})=>{pos.forEach(([x,y],i)=>tokens[i].style.transform=`translate(${x}px,${y}px)`);const b=ball==null?[150,34]:[pos[ball][0]+12,pos[ball][1]+10];tokens[10].style.transform=`translate(${b[0]}px,${b[1]}px)`};
function paths(p,n){const s=stateAt(p,n).pos,e=stateAt(p,n+1).pos;return p.steps[n].map(q=>{const[a,b]=s[q.p],[c,d]=q.t=='pass'||q.t=='hand'?e[q.to]:q.t=='shot'?[150,34]:[q.x,q.y],r=Math.atan2(d-b,c-a),end=(t,l)=>`${c+l*Math.cos(r+t)},${d+l*Math.sin(r+t)}`;return`<path fill="none" d="M${a} ${b}L${c} ${d}" stroke-dasharray="${{pass:'9 6',drib:'2 5',hand:'14 4 3 4',shot:'3 3'}[q.t]||''}"/>`+(q.t=='screen'?`<path d="M${end(1.57,12)}L${end(-1.57,12)}"/>`:`<polygon points="${c},${d} ${end(2.6,11)} ${end(-2.6,11)}"/>`)}).join('')}
const noAnim=()=>tokens.forEach(t=>t.style.transition='');
function place(){clearInterval(anim);noAnim();moveTo(stateAt(play,step));$('ink').innerHTML=paths(play,step);$('steps').innerHTML=play.steps.map((_,i)=>`<button data-s="${i}"${i==step?' class="primary"':''}>Step ${i+1}</button>`).join('')}
// slide players and ball from where the last step started to where it ended
function glide(){noAnim();moveTo(stateAt(play,step-1));$('court').getBoundingClientRect();tokens.forEach(t=>t.style.transition='transform .9s');moveTo(stateAt(play,step))}
function open_(p){play=p?structuredClone(p):blank();if(!play.steps)Object.assign(play,{start:play.frames[0].slice(0,10),ball:0,steps:[[]]});step=0;$('pname').value=play.n||'';$('pnote').value=play.note||'';$('pcat').value=play.cat||'';place()}
const courtPt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('court').getScreenCTM().inverse());return[Math.min(292,Math.max(8,p.x|0)),Math.min(272,Math.max(8,p.y|0))]};
const near=([x,y],pos,not)=>pos.findIndex(([a,b],i)=>i!=not&&Math.hypot(a-x,b-y)<22);
$('court').onpointerdown=e=>{const tool=$('tool').value;if(!tool&&step){step=0;place()}const i=near(courtPt(e),stateAt(play,step).pos);if(i<0)return;if(tool=='ball'){play.ball=i;step=0;return place()}clearInterval(anim);noAnim();drag=i;$('court').setPointerCapture(e.pointerId)};
$('court').onpointermove=e=>{if(drag!=null&&!$('tool').value){play.start[drag]=courtPt(e);moveTo(stateAt(play,0))}};
$('court').onpointerup=e=>{const t=$('tool').value,p=drag;drag=null;if(p==null)return;if(!t)return place();
 const[x,y]=courtPt(e),{pos,ball}=stateAt(play,step),to=near([x,y],pos,p);
 if(['pass','hand','shot','drib'].includes(t)&&p!==ball)return $('hint').textContent='Start this from the player with the ball.';
 if((t=='pass'||t=='hand')&&to<0)return $('hint').textContent='Drop it on the player receiving the ball.';
 play.steps[step].push({t,p,x,y,to});$('hint').textContent='Add another action, or Add step for what happens next.';place()};
$('court').onpointercancel=()=>drag=null;
$('form5').onchange=e=>{if(e.target.value){play.start=setup(e.target.value);play.ball=0;play.steps=[[]];step=0;e.target.value='';place()}};
$('flip').onclick=()=>{play.start.forEach(a=>a[0]=300-a[0]);play.steps.flat().forEach(a=>a.x=300-a.x);place()};
$('steps').onclick=e=>{if(e.target.dataset.s){const next=+e.target.dataset.s==step+1;step=+e.target.dataset.s;place();if(next)glide()}};
$('sadd').onclick=()=>{play.steps.splice(++step,0,[]);place();glide()};
$('sdel').onclick=()=>{if(play.steps.length>1){play.steps.splice(step,1);step=Math.max(0,step-1)}else play.steps=[[]];place()};
$('sundo').onclick=()=>{play.steps[step].pop();place()};
$('run').onclick=()=>{step=0;place();let going=false;anim=setInterval(()=>{if(!going){tokens.forEach(t=>t.style.transition='transform .9s');$('ink').innerHTML=paths(play,step);moveTo(stateAt(play,step+1));going=true}else if(step<play.steps.length-1){step++;going=false;$('ink').innerHTML=paths(play,step)}else clearInterval(anim)},1000)};
$('psave').onclick=()=>{Object.assign(play,{n:$('pname').value.trim()||'Untitled play',note:$('pnote').value,cat:$('pcat').value.trim()});play.id??=uid();coach.plays=[...list('plays').filter(p=>p.id!=play.id),structuredClone(play)];save();render()};
$('pnew').onclick=()=>{open_();render()};
$('pdel').onclick=()=>{if(!play.id)return;coach.plays=list('plays').filter(p=>p.id!=play.id);save();open_();render()};
$('plays').onchange=e=>open_(list('plays').find(p=>p.id==e.target.value));
// printable playbook
document.body.insertAdjacentHTML('beforeend','<div id="pbook"></div>');
document.head.insertAdjacentHTML('beforeend','<style>#pbook{display:none}@media print{body.pb main{display:none!important}body.pb #pbook{display:block}#pbook svg{width:46%;margin:1%}#pbook section{break-inside:avoid}}</style>');
$('pprint').onclick=()=>{const court=$('court').firstElementChild.outerHTML;$('pbook').innerHTML=list('plays').filter(p=>p.steps).map(p=>`<section><h2>${esc(p.n)} ${esc(p.cat||'')}</h2><p>${esc(p.note)}</p>${p.steps.map((_,n)=>{const{pos,ball}=stateAt(p,n);return`<svg viewBox="0 0 300 280">${court}<g stroke="#000" stroke-width="2">${paths(p,n)}</g>${pos.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="12" fill="${i==ball?'#ffc266':'#fff'}" stroke="#000"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11">${i<5?i+1:'X'+(i-4)}</text>`).join('')}</svg>`}).join('')}</section>`).join('');document.body.classList.add('pb');print();document.body.classList.remove('pb')};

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
 $('plays').innerHTML='<option value="">Saved plays</option>'+[...list('plays')].sort((a,b)=>(a.cat||'').localeCompare(b.cat||'')).map(p=>`<option value="${p.id}"${p.id==play.id?' selected':''}>${esc([p.cat,p.n].filter(Boolean).join(': '))}</option>`).join('');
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
