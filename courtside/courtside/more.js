// Player form, opposition extras, custom stats, practice concepts, seasons, presentation
const KPI=['Paint touches','Deflections','Contested shots','Transition stops','Off. rebounds conceded','Advantages created'];
$('coach').firstElementChild.insertAdjacentHTML('beforeend','<div class="group panel" id="tally"></div>');
$('team2').insertAdjacentHTML('beforeend',`<div class="wide" id="form"></div><div class="group panel" id="custom"></div>
<div class="group panel"><h2>Seasons</h2><input id="sname" placeholder="Season name, e.g. Grading 2027" aria-label="Season name"><button id="sarch">Archive this season and start fresh</button><div id="old"></div></div>`);
$('rep').insertAdjacentHTML('afterend','<div class="group panel" id="more"></div><button id="present" class="primary">Presentation mode</button>');
$('train').insertAdjacentHTML('beforeend','<div class="group panel" id="concepts"></div>');
document.body.insertAdjacentHTML('beforeend','<dialog id="show2" class="glass" style="width:min(900px,100%);font-size:1.4rem"><div id="slide"></div><button id="sprev">Back</button><button id="snext" class="primary">Next</button><button id="sshut">Close</button></dialog>');
$('tally').onclick=e=>{const k=e.target.dataset.k;if(k){(coach.tally??={})[k]=Math.max(0,(coach.tally[k]||0)+ +e.target.dataset.v);save();more()}};
const end3=$('end').onclick;$('end').onclick=()=>{const t=coach.tally||{};end3();coach.history.at(-1).tally=t;coach.tally={};save();draw()};
$('sarch').onclick=()=>{const b=$('sarch');if(!list('history').length)return;if(!b.dataset.sure){b.dataset.sure=1;return b.textContent='Tap again to archive'}
 list('seasons').push({name:$('sname').value.trim()||new Date().toLocaleDateString(),history:coach.history,games:coach.games});coach.history=[];coach.games=[];delete b.dataset.sure;b.textContent='Archive this season and start fresh';save();draw()};
let slides=[],n=0;
const slide=()=>{$('slide').innerHTML=`<p class="sub">${n+1} of ${slides.length}</p><h2>${esc(slides[n][0])}</h2><p>${esc(slides[n][1])}</p>`};
$('present').onclick=()=>{slides=[...document.querySelectorAll('[data-plan]')].filter(t=>t.value.trim()).map(t=>[t.parentElement.firstChild.textContent,t.value]);if(!slides.length)slides=[['Game plan','Fill in the game plan boxes first.']];n=0;slide();$('show2').showModal()};
$('sprev').onclick=()=>{n=Math.max(0,n-1);slide()};$('snext').onclick=()=>{n=Math.min(slides.length-1,n+1);slide()};$('sshut').onclick=()=>$('show2').close();
function more(){
 const h=list('history'),rows2=a=>a.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('');
 $('tally').innerHTML='<h2>Coaching stats</h2>'+KPI.map(k=>`<p>${k}: <b>${coach.tally?.[k]||0}</b> <button data-k="${k}" data-v="1">+1</button><button data-k="${k}" data-v="-1">-1</button></p>`).join('');
 const last=h.filter(g=>g.tally&&Object.keys(g.tally).length).slice(-5);
 $('custom').innerHTML=`<h2>Coaching stats, last ${last.length} games</h2>`+KPI.map(k=>`<p>${k}: ${last.length?(last.reduce((a,g)=>a+(g.tally[k]||0),0)/last.length).toFixed(1):'-'} a game</p>`).join('');
 const all=h.reduce((a,g)=>a+g.us,0);
 $('form').innerHTML='<h2 style="padding:8px">Player form</h2><table><tr><th>Player</th><th>Season high</th><th>Last 3 avg</th><th>Share of points</th><th>Fouls a game</th></tr>'+rows2(mine().map(p=>{
  const gs=h.filter(g=>g.here[p.id]||g.log.some(e=>e[0]==p.id)),sumOf=(g,k)=>g.log.filter(e=>e[0]==p.id&&stats[e[1]]?.[0]==k).reduce((a,e)=>a+stats[e[1]][1],0),pts=gs.map(g=>sumOf(g,'pts')),l=pts.slice(-3);
  return[p.name,pts.length?Math.max(...pts):'-',l.length?(l.reduce((a,b)=>a+b,0)/l.length).toFixed(1):'-',all?Math.round(100*pts.reduce((a,b)=>a+b,0)/all)+'%':'-',gs.length?(gs.reduce((a,g)=>a+sumOf(g,'fouls'),0)/gs.length).toFixed(1):'-']}))+'</table>';
 $('old').innerHTML=list('seasons').map(s=>`<p>${esc(s.name)}: ${s.history.filter(g=>g.us>g.them).length} wins, ${s.history.filter(g=>g.us<g.them).length} losses</p>`).join('');
 const o=coach.opps?.[$('on').value.trim().toLowerCase()],g=o?.games||[],diff=g.map(x=>x.f.reduce((a,b)=>a+b,0)-x.a.reduce((a,b)=>a+b,0)),mean=a=>a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):'-',scored=g.map(x=>x.f.reduce((a,b)=>a+b,0));
 const h2h=o?list('games').filter(t=>t.toLowerCase().includes(o.name.toLowerCase())):[];
 $('more').hidden=!g.length;
 $('more').innerHTML=`<h2>Trends</h2><p>Average winning margin: ${mean(diff.filter(d=>d>0))}\nAverage losing margin: ${mean(diff.filter(d=>d<0).map(d=>-d))}\nLowest to highest score: ${g.length?Math.min(...scored)+' to '+Math.max(...scored):'-'}\nNewest first: ${esc(diff.map(d=>d>0?'W':d<0?'L':'D').join(' '))}</p><p>${h2h.length?'Against us:\n'+esc(h2h.join('\n')):'No games against us saved.'}</p>`;
 const c={};for(const s of Object.values(coach.sessions||{}))for(const id of s.items){const d=list('drills').find(d=>d.id==id);if(d)c[d.c||'Other']=(c[d.c||'Other']||0)+ +d.m}
 $('concepts').innerHTML='<h2>Time on each concept</h2>'+(Object.entries(c).map(([k,m])=>`<p>${esc(k)}: ${m} min</p>`).join('')||'<p class="sub">Add drills to a session to see this.</p>');
}
$('on').addEventListener('input',more);
const d4=draw;draw=()=>{d4();more()};
const g4go=go;go=p=>{g4go(p);more()};
draw();
