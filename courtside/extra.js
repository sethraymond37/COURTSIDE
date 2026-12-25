// Clock, minutes, shot chart, lineups, play-by-play, draw tools, calendar
const lines=$('court').firstElementChild.innerHTML,NS='http://www.w3.org/2000/svg',mmss=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;
const svg=(id,extra='')=>`<svg id="${id}" viewBox="0 0 300 280" style="width:100%;max-width:520px;display:block;margin:12px auto"><g fill="none" stroke="currentColor" opacity=".5" stroke-width="2">${lines}</g>${extra}</svg>`;
$('coach').firstElementChild.insertAdjacentHTML('afterbegin',`<div class="group panel"><h2 id="clock"></h2><button id="cgo">Start</button><button id="czero">Reset clock</button><button id="tout">Timeout</button><span id="touts"></span><div id="court5"></div>
<label>Shot by <select id="who"></select></label><select id="made" aria-label="Result"><option value="1">Made</option><option value="0">Missed</option></select><p class="sub">Tap the court where the shot was taken.</p>${svg('shots','<g id="dots"></g>')}</div>`);
$('team2').insertAdjacentHTML('beforeend',`<div class="group panel"><h2>Shot chart, all saved games</h2><select id="sp" aria-label="Player"></select>${svg('season','<g id="sdots"></g>')}</div><div class="wide" id="lineups"></div><div class="group panel" id="pbp"></div>`);
$('home').insertAdjacentHTML('beforeend',`<div class="group panel"><h2>Next 7 days</h2><div id="week"></div><label>Ladder <textarea id="ladder" rows="5" placeholder="1. Team, W-L"></textarea></label><label>Targets: points scored <input id="kf" type="number"></label><label>Points allowed <input id="ka" type="number"></label><div id="kpi"></div></div>`);
let tick;
const on=()=>Object.keys(coach.on??={}).filter(k=>coach.on[k]);
const dot=([x,y,m])=>`<circle cx="${x}" cy="${y}" r="6" fill="${m?'#00c853':'none'}" stroke="${m?'#00c853':'#ff3b30'}" stroke-width="3"/>`;
function stop(){clearInterval(tick);tick=0;$('cgo').textContent='Start'}
$('cgo').onclick=()=>{if(tick){stop();return save()}$('cgo').textContent='Pause';let t=Date.now();
 tick=setInterval(()=>{const d=Math.round((Date.now()-t)/1000);if(!d)return;t+=d*1000;coach.clock=(coach.clock||0)+d;for(const id of on())(coach.min??={})[id]=(coach.min[id]||0)+d;extra()},500)};
$('czero').onclick=()=>{stop();coach.clock=0;save();extra()};
$('tout').onclick=()=>{coach.to=(coach.to||0)+1;stop();save();extra()};
$('court5').onchange=e=>{coach.on[e.target.dataset.on]=e.target.checked;save();extra()};
const tap=$('coach').onclick;$('coach').onclick=e=>{const n=coach.log.length;tap(e);if(coach.log.length>n){coach.log.at(-1)[2]=on();save()}};
$('shots').onclick=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('shots').getScreenCTM().inverse());(coach.shots??=[]).push([p.x|0,p.y|0,+$('made').value,$('who').value]);save();extra()};
const finish=$('end').onclick;$('end').onclick=()=>{stop();finish();Object.assign(coach.history.at(-1),{min:coach.min||{},shots:coach.shots||[]});coach.min={};coach.shots=[];coach.clock=coach.to=0;save();draw()};
$('sp').onchange=()=>extra();
for(const [id,k] of [['ladder','ladder'],['kf','kf'],['ka','ka']])$(id).oninput=e=>{coach[k]=e.target.value;save();extra()};
function extra(){
 const ps=mine(),h=list('history'),name=id=>ps.find(p=>p.id==id)?.name||'?';
 $('clock').textContent=mmss(coach.clock||0);$('touts').textContent=` ${coach.to||0} used`;
 $('court5').innerHTML=`<p>On court (${on().length})</p>`+ps.map(p=>`<label><input type="checkbox" data-on="${p.id}"${coach.on[p.id]?' checked':''}> ${esc(p.name)} <span class="sub">${mmss(coach.min?.[p.id]||0)}</span></label>`).join('');
 const keepSel=(id,first)=>{const v=$(id).value;$(id).innerHTML=first+ps.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('');if([...$(id).options].some(o=>o.value==v))$(id).value=v};
 keepSel('who','');keepSel('sp','<option value="">Whole team</option>');
 $('dots').innerHTML=(coach.shots||[]).map(dot).join('');
 $('sdots').innerHTML=h.flatMap(g=>g.shots||[]).filter(s=>!$('sp').value||s[3]==$('sp').value).map(dot).join('');
 const L={};for(const g of [...h,{log:coach.log}])for(const [id,k,five] of g.log){if(!five?.length||stats[k]?.[0]!='pts')continue;const key=[...five].sort().join();L[key]??=[0,0];L[key][id=='them'?1:0]+=stats[k][1]}
 $('lineups').innerHTML='<h2 style="padding:8px">Lineups</h2><table><tr><th>Players</th><th>For</th><th>Against</th><th>+/-</th></tr>'+Object.entries(L).sort((a,b)=>b[1][0]-b[1][1]-(a[1][0]-a[1][1])).map(([k,[f,a]])=>`<tr><td>${esc(k.split(',').map(name).join(', '))}</td><td>${f}</td><td>${a}</td><td>${f-a}</td></tr>`).join('')+'</table>';
 const g=coach.log.some(e=>stats[e[1]]?.[0]=='pts')?coach:[...h].reverse().find(g=>!g.box);
 let us=0,them=0,lead=0,changes=0,run=0,side,best={true:0,false:0};
 for(const [id,k] of g?.log||[]){if(stats[k]?.[0]!='pts')continue;const t=id=='them',v=stats[k][1];t?them+=v:us+=v;run=t===side?run+v:v;side=t;best[t]=Math.max(best[t],run);const s=Math.sign(us-them);if(s&&lead&&s!=lead)changes++;if(s)lead=s}
 $('pbp').innerHTML=`<h2>Latest tracked game</h2><p>Our best run: ${best[false]}-0\nTheir best run: ${best[true]}-0\nLead changes: ${changes}</p>`;
 const day=n=>new Date(Date.now()+n*864e5).toLocaleDateString('en-CA');
 $('week').innerHTML=[0,1,2,3,4,5,6].map(day).map(d=>`<p>${new Date(d+'T12:00').toLocaleDateString([],{weekday:'short',day:'numeric'})}: ${esc([...list('fix').filter(f=>f.d==d).map(f=>'Game v '+f.o),coach.sessions?.[d]?.items.length?'Training':''].filter(Boolean).join(', ')||'free')}</p>`).join('');
 for(const k of ['ladder','kf','ka'])if(document.activeElement!=$(k))$(k).value=coach[k]||'';
 const five=h.slice(-5),m=k=>five.reduce((a,g)=>a+g[k],0)/five.length;
 $('kpi').textContent=five.length?`Last ${five.length}: scoring ${m('us').toFixed(1)}${coach.kf?m('us')>=coach.kf?' (on target)':' (below target)':''}, allowing ${m('them').toFixed(1)}${coach.ka?m('them')<=coach.ka?' (on target)':' (above target)':''}`:'';
}
// playbook drawing
$('court').insertAdjacentHTML('beforebegin','<select id="tool" aria-label="Drawing tool"><option value="">Move players</option><option value="pass">Draw pass</option><option value="cut">Draw cut</option><option value="drib">Draw dribble</option><option value="screen">Draw screen</option></select><button id="lundo">Undo line</button><input id="pcat" placeholder="Category: offence, defence, BLOB, SLOB" aria-label="Category">');
$('court').insertAdjacentHTML('beforeend','<g id="ink" stroke="currentColor" stroke-width="3" fill="currentColor" pointer-events="none"></g>');
function ink(){$('ink').innerHTML=play.frames[step].slice(11).map(([t,a,b,c,d])=>{const r=Math.atan2(d-b,c-a),p=(q,n)=>`${c+n*Math.cos(r+q)},${d+n*Math.sin(r+q)}`;return`<path d="M${a} ${b}L${c} ${d}" stroke-dasharray="${t=='pass'?'9 6':t=='drib'?'2 5':''}"/>`+(t=='screen'?`<path d="M${p(1.57,12)}L${p(-1.57,12)}"/>`:`<polygon points="${c},${d} ${p(2.6,11)} ${p(-2.6,11)}"/>`)}).join('');if(document.activeElement!=$('pcat'))$('pcat').value=play.cat||''}
const pl=place;place=()=>{pl();ink()};
const at=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform($('court').getScreenCTM().inverse());return[p.x|0,p.y|0]};
const down=$('court').onpointerdown,up=$('court').onpointerup;let from;
$('court').onpointerdown=e=>{if(!$('tool').value)return down(e);from=at(e);$('court').setPointerCapture(e.pointerId)};
$('court').onpointerup=e=>{if(from){play.frames[step].push([$('tool').value,...from,...at(e)]);from=null;ink()}up(e)};
$('lundo').onclick=()=>{if(play.frames[step].length>11){play.frames[step].pop();ink()}};
$('pcat').oninput=e=>play.cat=e.target.value;
// draw over film
$('v').insertAdjacentHTML('afterend','<canvas id="cv" hidden style="width:100%;border:2px dashed var(--accent);touch-action:none"></canvas><button id="pen">Draw on this frame</button>');
let prev;const cv=$('cv'),cx=cv.getContext('2d');
$('pen').onclick=()=>{const v=$('v');if(!cv.hidden){cv.hidden=true;v.hidden=false;return $('pen').textContent='Draw on this frame'}if(!v.videoWidth)return;v.pause();cv.width=v.videoWidth;cv.height=v.videoHeight;cx.drawImage(v,0,0);v.hidden=true;cv.hidden=false;$('pen').textContent='Back to video'};
const xy=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.x)*cv.width/r.width,(e.clientY-r.y)*cv.height/r.height]};
cv.onpointerdown=e=>{prev=xy(e);cv.setPointerCapture(e.pointerId)};cv.onpointerup=()=>prev=null;
cv.onpointermove=e=>{if(!prev)return;const p=xy(e);cx.strokeStyle='#ffcc00';cx.lineWidth=cv.width/200;cx.lineCap='round';cx.beginPath();cx.moveTo(...prev);cx.lineTo(...p);cx.stroke();prev=p};
// player version of the scout
$('pdf').insertAdjacentHTML('afterend','<button id="pver">Player version PDF</button>');
$('pver').onclick=()=>{const hide=[...document.querySelectorAll('[data-plan]')].filter(t=>!['keys','off','def'].includes(t.dataset.plan)).map(t=>t.closest('label'));hide.forEach(l=>l.hidden=true);print();hide.forEach(l=>l.hidden=false)};
const dc2=drawCoach;drawCoach=()=>{dc2();extra()};
const d2=draw;draw=()=>{d2();extra()};
place();draw();
