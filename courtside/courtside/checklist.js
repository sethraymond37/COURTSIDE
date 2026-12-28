// Items from Nate's checklist: plus/minus, run alerts, quarter report, last game CSV, scout extras, film stats, play film
cols.push('+/-');
const r7=rows;rows=g=>{const ev=g.flatMap(x=>x.log).filter(e=>e[2]?.length&&stats[e[1]]?.[0]=='pts');
 return r7(g).map((r,i)=>[...r,ev.length?ev.filter(e=>e[2].includes(mine()[i].id)).reduce((a,e)=>a+(e[0]=='them'?-1:1)*stats[e[1]][1],0):''])};
const g7=game;game=()=>{g7();const q=[[0,0]],them=esc(coach.opp||'them');let run=0,side;
 for(const [id,k] of coach.log){if(k=='Q'){q.push([0,0]);continue}if(stats[k]?.[0]!='pts')continue;const t=+(id=='them'),v=stats[k][1];q.at(-1)[t]+=v;run=t===side?run+v:v;side=t}
 const half=q.slice(0,2).reduce((a,x)=>[a[0]+x[0],a[1]+x[1]]);
 $('flow').insertAdjacentHTML('beforeend',(run>=6?`<p><b>Run alert: ${side?them:'us'} on a ${run}-0 run</b></p>`:'')+`<p>${q.map((x,i)=>`Q${i+1}: us ${x[0]}, ${them} ${x[1]}`).join('\n')}${q.length>2?`\nHalf-time: us ${half[0]}, ${them} ${half[1]}`:''}</p>`)};
const csv7=(r,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[cols,...r].map(r=>r.map(v=>`"${String(v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")}"`).join(',')).join('\n')],{type:'text/csv'}));a.download=n;a.click()};
$('csv').insertAdjacentHTML('afterend','<button id="csv1">Download last game CSV</button>');
$('csv1').onclick=()=>{const g=list('history').at(-1);if(g)csv7(rows([g]),`game-${new Date(g.d).toLocaleDateString('en-CA')}.csv`)};
// scout: made shots a game, reliance on top scorers, player scoring from film
$('rep').insertAdjacentHTML('afterend','<div class="group panel" id="smore"></div>');
function scoutMore(){
 const t=$('on').value.trim(),g=(coach.opps?.[t.toLowerCase()]?.games||[]).slice(0,+$('last').value),s=g.filter(x=>x.s),ppg=avg(g.map(x=>sum(x.f)));let h='';
 if(s.length)h+=`<p>Made a game (${s.length} games): ${['twos','threes','free throws'].map((n,i)=>f1(avg(s.map(x=>x.s[i])))+' '+n).join(', ')}</p>`;
 const ps=players.filter(p=>hzSame(p.team||'',t)&&+p.ppg>0).sort((a,b)=>b.ppg-a.ppg),pc=n=>Math.round(100*n/ppg)+'%';
 if(ps.length&&ppg)h+=`<p>Top three scorers make ${pc(sum(ps.slice(0,3).map(p=>+p.ppg)))} of their points\n${esc(ps.map(p=>`${p.name}: ${pc(p.ppg)}`).join('\n'))}</p>`;
 const by={};
 for(const f of films(t)){let q=0;const pts={},ev=list('pbp').filter(e=>e.vid==f.id&&e.side!='1').sort((a,b)=>a.at-b.at),team=sum(ev.map(e=>e.pts||0));
  for(const e of ev){if(e.side=='q'){q=Math.min(3,q+1);continue}if(!e.who)continue;const r=by[e.who]??={g:[],m:[0,0,0],q:[0,0,0,0]};pts[e.who]=(pts[e.who]||0)+e.pts;r.m[e.pts-1]++;r.q[q]+=e.pts}
  for(const w in pts)by[w].g.push([pts[w],team])}
 const rs=Object.entries(by);
 if(rs.length)h+=`<h2>Player scoring from film</h2><div class="wide"><table><tr>${['Player','Films','PPG','High','Last 3','FT, 2s, 3s made','Share','Q1 to Q4'].map(c=>`<th>${c}</th>`).join('')}</tr>${rs.map(([w,r])=>`<tr>${[w,r.g.length,f1(avg(r.g.map(x=>x[0]))),Math.max(...r.g.map(x=>x[0])),f1(avg(r.g.slice(0,3).map(x=>x[0]))),r.m.join(', '),Math.round(100*sum(r.g.map(x=>x[0]))/sum(r.g.map(x=>x[1])))+'%',r.q.join(', ')].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;
 $('smore').innerHTML=h;$('smore').hidden=!h;
}
$('on').addEventListener('input',scoutMore);$('last').addEventListener('change',scoutMore);
// film stats: threes and effective field goal %
const hs7=hzShow;hzShow=(id,s)=>{hs7(id,s);const t=s.filter(x=>zone(x)=='three'),tm=t.filter(x=>x.m).length;
 if(s.length)$(id+'n').textContent+=`. Threes ${tm} of ${t.length}${t.length?` (${Math.round(100*tm/t.length)}%)`:''}, effective FG ${Math.round(100*(s.filter(x=>x.m).length+tm/2)/s.length)}%`};
// home: recent film
$('home').insertAdjacentHTML('beforeend','<div class="group panel" id="hfilm"></div>');
$('hfilm').onclick=e=>{const t=e.target.dataset.hf;if(t){$('on').value=t;go('to');$('on').dispatchEvent(new Event('input'))}};
const hf=()=>$('hfilm').innerHTML='<h2>Recent film</h2>'+(list('videos').slice(0,3).map(v=>`<p>${esc(v.team)}: ${esc(v.file?v.id:'YouTube'+(v.opp?' v '+v.opp:''))} <button data-hf="${esc(v.team)}">Open</button></p>`).join('')||'<p class="sub">No film yet.</p>');
// playbook: film example for each play
$('pnote').closest('label').insertAdjacentHTML('afterend','<label>Film example <input id="pfilm" type="url" placeholder="Link to a clip of this play"></label><a id="pwatch" target="_blank" rel="noopener">Watch film example</a>');
const pw=()=>{const u=play.film||'';$('pwatch').hidden=!/^https?:/i.test(u);$('pwatch').href=u};
$('pfilm').oninput=e=>{play.film=e.target.value.trim();pw()};
const op7=open_;open_=p=>{op7(p);$('pfilm').value=play.film||'';pw()};
const d7=draw;draw=()=>{d7();scoutMore();hf()};
const go7=go;go=p=>{go7(p);scoutMore();hf()};
open_();draw();go('home');
// staff: the head coach shares this book by email
$('home').insertAdjacentHTML('beforeend','<form id="staff" class="group panel"><h2>Staff</h2><div id="slist"></div><div class="bar"><input name="e" type="email" placeholder="Staff email" aria-label="Staff email" required><button class="primary">Add</button></div></form>');
async function staff(){
 $('staff').hidden=book!=user.id;if(book!=user.id)return;
 const {data}=await db.from('members').select('email').eq('book',user.id);
 $('slist').innerHTML=(data||[]).map(m=>`<p>${esc(m.email)} <button type="button" data-rm="${esc(m.email)}">Remove</button></p>`).join('')||'<p class="sub">Only you so far.</p>';
}
$('staff').onsubmit=async e=>{e.preventDefault();await db.from('members').insert({email:e.target.elements.e.value.trim().toLowerCase()});e.target.reset();staff()};
$('slist').onclick=async e=>{const r=e.target.dataset.rm;if(r){await db.from('members').delete().eq('book',user.id).eq('email',r);staff()}};
if(book)staff();
// more than one team: other teams are kept in coach.teams and swapped in
$('home').insertAdjacentHTML('afterbegin','<div class="bar"><select id="tsel" aria-label="Team"></select><input id="tnew" placeholder="New team name" aria-label="New team name"><button id="tmadd">Add team</button></div>');
const teamNow=()=>coach.team||'My team';
function swap(name){stop();const {teams={},team,...rest}=coach;teams[teamNow()]={players,coach:rest};const n=teams[name]||{players:[],coach:{}};delete teams[name];
 players=n.players;coach={...n.coach,teams,team:name};picked.clear();$('f').reset();save();open_();draw()}
$('tsel').onchange=e=>swap(e.target.value);
$('tmadd').onclick=()=>{const n=$('tnew').value.trim();if(n&&n!=teamNow()&&!coach.teams?.[n]){$('tnew').value='';swap(n)}};
// rotation planner in the game plan
document.querySelector('[data-plan=five]').closest('label').insertAdjacentHTML('afterend','<div id="rot" class="wide"></div>');
function rot(){const t=team(),r=coach.opps?.[key()]?.rot||{},n=[0,1,2,3].map(q=>mine().filter(p=>r[p.id]?.[q]).length);$('rot').hidden=!t;
 $('rot').innerHTML=`<b>Rotation plan</b><table><tr><th>Player</th>${n.map((c,q)=>`<th>Q${q+1} (${c})</th>`).join('')}</tr>${mine().map(p=>`<tr><td>${esc(p.name)}</td>${[0,1,2,3].map(q=>`<td><input type="checkbox" data-rq="${p.id},${q}"${r[p.id]?.[q]?' checked':''}></td>`).join('')}</tr>`).join('')}</table>`}
$('rot').onchange=e=>{const [id,q]=(e.target.dataset.rq||'').split(',');if(!q||!team())return;((rec().rot??={})[id]??=[])[q]=e.target.checked;save();rot()};
$('on').addEventListener('input',rot);
const d8=draw;draw=()=>{d8();rot();$('tsel').innerHTML=[teamNow(),...Object.keys(coach.teams||{})].sort().map(t=>`<option${t==teamNow()?' selected':''}>${esc(t)}</option>`).join('')};
draw();
