// Items from Nate's checklist: plus/minus, run alerts, quarter report, last game CSV, scout extras, film stats, play film
cols.push('+/-');cols.splice(1,0,'#');
const r7=rows;rows=g=>{const ev=g.flatMap(x=>x.log).filter(e=>e[2]?.length&&stats[e[1]]?.[0]=='pts');
 return r7(g).map((r,i)=>[r[0],mine()[i].num||'',...r.slice(1),ev.length?ev.filter(e=>e[2].includes(mine()[i].id)).reduce((a,e)=>a+(e[0]=='them'?-1:1)*stats[e[1]][1],0):''])};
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
 const by={},st={lead:[0,0],trail:[0,0],gaps:[],runs:[0,0],con:0,ft:0,win:[],loss:[],n:0};
 for(const f of films(t)){let q=0,run=0,side,last,prev;const s=[0,0],pts={},ev=list('pbp').filter(e=>e.vid==f.id).sort((a,b)=>a.at-b.at),team=sum(ev.filter(e=>e.side=='0').map(e=>e.pts));
  for(const e of ev){if(e.side=='q'){q=Math.min(3,q+1);continue}
   const i=+e.side,d=s[0]-s[1],close=q==3&&Math.abs(d)<=5;if(d)st[d>0?'lead':'trail'][i]+=e.pts;
   if(i&&side===1)st.con++;run=i===side?run+e.pts:e.pts;side=i;st.runs[i]=Math.max(st.runs[i],run);s[i]+=e.pts;
   if(i)continue;if(last!=null)st.gaps.push(e.at-last);last=e.at;if(close&&e.pts==1)st.ft++;if(!e.who){prev=0;continue}
   const r=by[e.who]??={g:[],m:[0,0,0],q:[0,0,0,0],run:0,best:0,cl:0};pts[e.who]=(pts[e.who]||0)+e.pts;r.m[e.pts-1]++;r.q[q]+=e.pts;
   r.run=prev==e.who?r.run+1:1;r.best=Math.max(r.best,r.run);prev=e.who;if(close)r.cl+=e.pts}
  for(const w in pts)by[w].g.push([pts[w],team]);if(s[0]+s[1]){st.n++;(s[0]>s[1]?st.win:st.loss).push(s[0])}}
 if(st.n)h+=`<p><b>From tagged film (${st.n} games)</b>\nBest run ${st.runs[0]}-0, worst run against ${st.runs[1]}-0\nBack-to-back scores against: ${f1(st.con/st.n)} a game\nWhile leading: scored ${st.lead[0]}, conceded ${st.lead[1]}. While trailing: scored ${st.trail[0]}, conceded ${st.trail[1]}\nVideo time between their scores: ${mmss(avg(st.gaps)|0)} on average, longest ${mmss(Math.max(0,...st.gaps)|0)}\nFree throws in close fourth quarters: ${st.ft}\nAverage score in wins ${st.win.length?f1(avg(st.win)):'-'}, in losses ${st.loss.length?f1(avg(st.loss)):'-'}</p>`;
 const rs=Object.entries(by);
 if(rs.length)h+=`<h2>Player scoring from film</h2><div class="wide"><table><tr>${['Player','Films','PPG','High','Last 3','FT, 2s, 3s made','Share','Q1 to Q4','Scores in a row','Close Q4 points'].map(c=>`<th>${c}</th>`).join('')}</tr>${rs.map(([w,r])=>`<tr>${[w,r.g.length,f1(avg(r.g.map(x=>x[0]))),Math.max(...r.g.map(x=>x[0])),f1(avg(r.g.slice(0,3).map(x=>x[0]))),r.m.join(', '),Math.round(100*sum(r.g.map(x=>x[0]))/sum(r.g.map(x=>x[1])))+'%',r.q.join(', '),r.best,r.cl].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;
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
 $('rot').innerHTML=`<b>Rotation plan</b><table><tr><th>Player</th>${n.map((c,q)=>`<th>Q${q+1} (${c})</th>`).join('')}</tr>${mine().map(p=>`<tr><td>${esc(nm(p))}</td>${[0,1,2,3].map(q=>`<td><input type="checkbox" data-rq="${p.id},${q}"${r[p.id]?.[q]?' checked':''}></td>`).join('')}</tr>`).join('')}</table>`}
$('rot').onchange=e=>{const [id,q]=(e.target.dataset.rq||'').split(',');if(!q||!team())return;((rec().rot??={})[id]??=[])[q]=e.target.checked;save();rot()};
$('on').addEventListener('input',rot);
const d8=draw;draw=()=>{d8();rot();$('tsel').innerHTML=[teamNow(),...Object.keys(coach.teams||{})].sort().map(t=>`<option${t==teamNow()?' selected':''}>${esc(t)}</option>`).join('')};
draw();
// player height and defensive notes
$('f').querySelector('[name=pos]').closest('label').insertAdjacentHTML('afterend','<label>Height <input name="ht"></label>');
for(const [n,t] of [['good','Offensive strengths'],['bad','Offensive weaknesses']])$('f').querySelector(`[name=${n}]`).previousSibling.textContent=t+' ';
$('f').querySelector('[name=bad]').closest('label').insertAdjacentHTML('afterend','<label>Defensive strengths <input name="dgood"></label><label>Defensive weaknesses <input name="dbad"></label>');
const ask8=ask;ask=(t,v)=>{const o=coach.opps?.[$('ateam').value||$('topp').value],m=Object.entries(o?.mu||{}).map(([a,b])=>[players.find(p=>p.id==a),players.find(p=>p.id==b)]).filter(x=>x[0]&&x[1]);
 return ask8(v?t:t+'\nMore player details: '+JSON.stringify(players.filter(p=>p.ht||p.dgood||p.dbad).map(p=>({name:p.name,height:p.ht,defensiveStrengths:p.dgood,defensiveWeaknesses:p.dbad})))+(m.length?'\nOur planned matchups: '+JSON.stringify(m.map(([a,b])=>({theirPlayer:a.name,ourDefender:b.name}))):''),v)};
// number when adding a player to your team
$('quick').elements.n.insertAdjacentHTML('beforebegin','<input name="num" placeholder="#" aria-label="Jersey number" style="flex:0 0 72px">');
const qa=$('quick').onsubmit;$('quick').onsubmit=e=>{const n=e.target.elements.num.value.trim();qa(e);if(n){players.at(-1).num=n;save();draw()}};
// read-only view of a whole player scout
document.body.insertAdjacentHTML('beforeend','<dialog id="pview" class="glass" aria-label="Player scout"><div id="pvb"></div><button id="pvedit">Edit</button><button id="pvshut" class="primary">Close</button></dialog>');
function pview(id){const p=players.find(x=>x.id==id);if(!p)return;$('pvedit').dataset.edit=id;
 const rows=[...$('f').elements].filter(e=>e.name&&!['name','num','team','pos','mine','video','notes'].includes(e.name)&&!/^r\d$/.test(e.name)&&p[e.name]).map(e=>`<div><span class="sub">${esc(e.closest('label').firstChild.textContent.trim())}</span><p style="margin:2px 0 12px">${esc(p[e.name])}</p></div>`).join('');
 $('pvb').innerHTML=`<h2>${esc(nm(p))}</h2><p class="sub">${esc([p.pos,p.team||(p.mine&&'My team')].filter(Boolean).join(', '))}</p><div class="ratings">${skills.map((s,i)=>`<div>${s} <b>${esc(p['r'+i])}</b></div>`).join('')}</div>${rows}${p.notes?`<div><span class="sub">Notes</span><p style="margin:2px 0 12px">${esc(p.notes)}</p></div>`:''}${/^https?:/i.test(p.video)?`<a href="${esc(p.video)}" target="_blank" rel="noopener">Watch video</a><br>`:''}`;
 $('pview').showModal()}
$('list').addEventListener('click',e=>{const v=e.target.closest('[data-view]')?.dataset.view;if(v)pview(v)});
$('pvshut').onclick=()=>$('pview').close();
$('pvedit').onclick=e=>{$('pview').close();[...$('list').querySelectorAll('[data-edit]')].find(b=>b.dataset.edit==e.target.dataset.edit)?.click()};
const d9=draw;draw=()=>{d9();$('list').querySelectorAll('article').forEach(a=>{const b=a.querySelector('[data-edit]');if(b){Object.assign(a.querySelector('strong'),{title:'View scout'}).dataset.view=b.dataset.edit;a.querySelector('strong').style.cursor='pointer';b.insertAdjacentHTML('beforebegin',`<button class="primary" data-view="${b.dataset.edit}">View scout</button>`)}})};
draw();
// matchups: our scouted players against theirs
$('rot').insertAdjacentHTML('afterend','<div id="mu" class="wide"></div>');
const edge=(me,th)=>me.r2-Math.max(th.r0,th.r1);
function mu(){const t=team(),th=players.filter(p=>!p.mine&&hzSame(p.team||'',t)).sort((a,b)=>(b.ppg||0)-(a.ppg||0)),m=coach.opps?.[key()]?.mu||{};$('mu').hidden=!t||!th.length;
 $('mu').innerHTML=`<b>Matchups</b> <button type="button" id="muauto">Suggest from scouts</button><table><tr><th>Their player</th><th>Guarded by</th><th>Edge</th></tr>${th.map(p=>{const d=players.find(x=>x.id==m[p.id]),e=d&&edge(d,p);
  return`<tr><td>${esc(nm(p))}<div class="sub">${esc([p.pos,p.ppg&&p.ppg+' PPG',p.dplan].filter(Boolean).join(', '))}</div></td><td><select data-mu="${p.id}" aria-label="Defender"><option value="">Pick</option>${mine().map(x=>`<option value="${x.id}"${x.id==m[p.id]?' selected':''}>${esc(nm(x))}</option>`).join('')}</select></td><td>${d?`<b style="color:${e<0?'#ff6b5e':'#3fd08b'}">${e>0?'+':''}${e}</b><div class="sub">Defence ${esc(d.r2)} v scoring ${Math.max(p.r0,p.r1)}</div>`:''}</td></tr>`}).join('')}</table>`}
$('mu').onchange=e=>{const id=e.target.dataset.mu;if(id&&team()){(rec().mu??={})[id]=e.target.value;save();mu()}};
$('mu').onclick=e=>{if(e.target.id!='muauto')return;const t=team(),th=players.filter(p=>!p.mine&&hzSame(p.team||'',t)).sort((a,b)=>Math.max(b.r0,b.r1)-Math.max(a.r0,a.r1)||(b.ppg||0)-(a.ppg||0)),us=mine().sort((a,b)=>b.r2-a.r2),m=rec().mu={};th.forEach((p,i)=>{if(us[i])m[p.id]=us[i].id});save();mu()};
$('on').addEventListener('input',mu);
const d10=draw;draw=()=>{d10();mu()};
draw();
// AI writes the whole game plan from our scouts and everything saved on this team
$('rot').insertAdjacentHTML('beforebegin','<div id="auto" class="group panel"><h2>AI game plan</h2><p class="sub">Writes the whole plan from your player scouts and everything saved on this team. Check it before you use it.</p><button type="button" id="aigo" class="primary">Write game plan</button><button type="button" id="aiundo" hidden>Undo AI plan</button><p id="aim" role="status"></p></div>');
let undo;const auto=()=>$('auto').hidden=!team();
$('aigo').onclick=async()=>{const t=team(),o=rec(),say=m=>$('aim').textContent=m,them=players.filter(p=>!p.mine&&hzSame(p.team||'',t)),txt=v=>Array.isArray(v)?v.join('\n'):String(v);
 const note=p=>({id:p.id,name:p.name,number:p.num,position:p.pos,height:p.ht,hand:p.hand,ppg:p.ppg,ratings:Object.fromEntries(skills.map((s,i)=>[s,p['r'+i]])),notes:p.notes,offStrengths:p.good,offWeaknesses:p.bad,defStrengths:p.dgood,defWeaknesses:p.dbad,howToGuard:p.dplan});
 if(mine().length<5)return say('Add at least five of your players first.');
 const fs=o.games.map(x=>sum(x.f)),as=o.games.map(x=>sum(x.a)),data={opponent:t,theirSummary:{games:fs.length,wins:fs.filter((f,i)=>f>as[i]).length,pointsFor:f1(avg(fs)),pointsAgainst:f1(avg(as))},theirGames:o.games,theirFilm:filmData(t),theirPlayers:them.map(note),ourPlayers:mine().map(note),ourResults:list('games').slice(0,5),ourSeason:[cols,...rows(list('history'))],ourPlaybook:list('plays').map(p=>p.n),ladder:coach.ladder};
 $('aigo').disabled=true;say('Writing the plan…');
 const r=await ask(`You are an assistant basketball coach for an under 18 team. Write a full, specific game plan against ${t} from the data below. Never invent statistics. If there is little on the opponent, say so once at the start of keys and nowhere else, then still be specific: build every box from our own player scouts (who brings it up, who guards their best scorer, which sets and coverages suit our players), and use their scores for pace and effort. If ourPlaybook is empty, name standard sets that suit our players. In text, refer to players by their name field. Use id only in five, rotation and matchups. Reply with JSON only: {"keys":"3 to 5 numbered keys to winning","off":"offensive approach, naming plays from ourPlaybook where they fit","def":"defensive approach","sets":"their likely sets and tendencies","pnr":"ball screen coverage","press":"press, zone and press break","trans":"transition","end":"end of game","half":"half-time adjustments and backup plan","five":["5 of our ids"],"rotation":{"our id":[true,true,false,true]},"matchups":{"their id":"our id"}}\n${JSON.stringify(data)}`);
 $('aigo').disabled=false;if(!r.answer)return say(r.error);
 let a;try{a=JSON.parse(r.answer.match(/\{[\s\S]*\}/)[0])}catch{return say('The AI reply could not be read. Press again.')}
 const ours=new Set(mine().map(p=>p.id)),five=(a.five||[]).filter(id=>ours.has(id)),rot=Object.entries(a.rotation||{}).filter(([id])=>ours.has(id)),mu=Object.entries(a.matchups||{}).filter(([x,y])=>them.some(p=>p.id==x)&&ours.has(y));
 undo={plan:{...o.plan},rot:o.rot,mu:o.mu};
 const fix=s=>players.reduce((s,p,i)=>s.replace(new RegExp(`(player\\s+)?${p.id}|Player ${p.num?'#'+p.num:i+1}(?!\\d)`,'gi'),nm(p)),s);
 for(const k of ['keys','off','def','sets','pnr','press','trans','end','half'])if(a[k])o.plan[k]=fix(txt(a[k]));
 if(five.length)o.plan.five=five.map(id=>players.find(p=>p.id==id).name).join(', ');
 if(rot.length)o.rot=Object.fromEntries(rot.map(([id,q])=>[id,[0,1,2,3].map(i=>!!q?.[i])]));
 if(mu.length)o.mu=Object.fromEntries(mu);
 save();draw();$('aiundo').hidden=false;say('Done. Check every box and change what you like.')};
$('aiundo').onclick=()=>{if(!undo)return;Object.assign(rec(),undo);undo=null;$('aiundo').hidden=true;save();draw();$('aim').textContent='Your earlier plan is back.'};
$('on').addEventListener('input',auto);
const d11=draw;draw=()=>{d11();auto()};
draw();
// keep the tab bar above every page, Assistant scoring included
$('coach').before(bar);
