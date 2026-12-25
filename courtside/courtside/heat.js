// Hot spots for any team, built from film and live tracking
const hzView=id=>`<p id="${id}n"></p>`+svg(id,`<g id="${id}d"></g>`);
$('film').insertAdjacentHTML('beforeend',`<div class="group panel"><h2>Shots from film</h2><p class="sub">Pause on a shot, then tap the court where it was taken.</p>
<label>Team <input id="hzt" list="hzl" placeholder="Our team or their name"></label><datalist id="hzl"></datalist><label>Player or number <input id="hzw"></label>
<select id="hzm" aria-label="Result"><option value="1">Made</option><option value="0">Missed</option></select><button id="hzu">Undo last shot</button>${hzView('hzf')}</div>`);
const hzPick=(id,title)=>`<div class="group panel"><h2>${title}</h2><select id="${id}t" aria-label="Team"></select><select id="${id}p" aria-label="Player"></select>${hzView(id)}</div>`;
$('team2').insertAdjacentHTML('afterbegin',hzPick('hzc','Hot spots, any team'));
$('rep').insertAdjacentHTML('afterend',`<div class="group panel"><h2>Their hot spots</h2>${hzView('hzo')}</div>`);
const US='Our team',hzSame=(a,b)=>a.trim().toLowerCase()==b.trim().toLowerCase();
function hzAll(){
 const tracked=[...list('history').flatMap(g=>g.shots||[]),...(coach.shots||[])].map(([x,y,m,id])=>({x,y,m,team:US,who:players.find(p=>p.id==id)?.name||''}));
 return[...tracked,...list('vshots')];
}
function hzShow(id,shots){
 $(id+'d').innerHTML=shots.map(s=>`<circle cx="${s.x}" cy="${s.y}" r="22" fill="#ff9500" opacity=".2"/>`).join('')+shots.map(s=>dot([s.x,s.y,s.m])).join('');
 const made=shots.filter(s=>s.m).length;$(id+'n').textContent=shots.length?`${made} of ${shots.length} made (${Math.round(100*made/shots.length)}%)`:'No shots marked yet.';
}
const hzFill=(id,items,first='')=>{const v=$(id).value;$(id).innerHTML=first+items.map(t=>`<option>${esc(t)}</option>`).join('');if(items.includes(v))$(id).value=v};
function hz(){
 const all=hzAll(),teams=[...new Set([US,...Object.values(coach.opps||{}).map(o=>o.name),...all.map(s=>s.team)])];
 $('hzl').innerHTML=teams.map(t=>`<option value="${esc(t)}">`).join('');
 hzFill('hzct',teams);const mineT=all.filter(s=>hzSame(s.team,$('hzct').value));
 hzFill('hzcp',[...new Set(mineT.map(s=>s.who).filter(Boolean))],'<option value="">Whole team</option>');
 hzShow('hzc',mineT.filter(s=>!$('hzcp').value||s.who==$('hzcp').value));
 hzShow('hzf',$('hzt').value.trim()?all.filter(s=>hzSame(s.team,$('hzt').value)):[]);
 hzShow('hzo',$('on').value.trim()?all.filter(s=>hzSame(s.team,$('on').value)):[]);
}
$('hzf').onclick=e=>{
 const team=$('hzt').value.trim();if(!team)return $('hzfn').textContent='Type the team name first.';
 const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('hzf').getScreenCTM().inverse());
 list('vshots').push({x:p.x|0,y:p.y|0,m:+$('hzm').value,team,who:$('hzw').value.trim(),at:$('v').currentTime||0,file});save();hz();
};
$('hzu').onclick=()=>{if(list('vshots').pop()){save();hz()}};
for(const id of ['hzt','on'])$(id).addEventListener('input',hz);
for(const id of ['hzct','hzcp'])$(id).onchange=hz;
const hd=draw;draw=()=>{hd();hz()};
const hg=go;go=p=>{hg(p);hz()};
draw();
