// Opposition scout (Phase 1)
$('scout').insertAdjacentHTML('afterbegin',`<div class="bar"><button id="tp" class="primary">Players</button><button id="to">Opposition</button></div>`);
$('scout').insertAdjacentHTML('afterend',`<div id="ops" hidden>
<div class="bar"><input id="on" list="ol" placeholder="Opposition team name" aria-label="Opposition team"><datalist id="ol"></datalist><select id="last" aria-label="Games shown"><option value="3">Last 3</option><option value="5" selected>Last 5</option><option value="10">Last 10</option><option value="999">All</option></select></div>
<div id="rep"></div>
<details><summary>Add games</summary><p class="sub">One game per line, separated by commas (or paste from Excel):
date, H or A, their Q1, Q2, Q3, Q4, opponent Q1, Q2, Q3, Q4, then optional made 2s, 3s, free throws</p>
<textarea id="gin" rows="4" placeholder="2026-11-06,H,15,18,23,15,17,16,14,16,21,7,9"></textarea><button id="gadd" class="primary">Add games</button><button id="gundo">Remove latest</button><p id="gm" role="status"></p></details>
<div class="group panel">${[['keys','Three to five keys to winning'],['off','Offensive approach'],['def','Defensive approach and matchups'],['sets','Their set plays and tendencies'],['five','Starting five and rotation'],['pnr','Ball screen coverage'],['press','Press, zone and press break'],['trans','Transition priorities'],['end','Situations and end of game'],['half','Half-time adjustments and backup plan'],['review','After the game: did the plan work?']].map(([k,t])=>`<label>${t}<textarea data-plan="${k}" rows="3"></textarea></label>`).join('')}</div>
<button id="pdf">Print or save as PDF</button></div>`);
document.querySelector('#f label:has([name=pos])').insertAdjacentHTML('afterend',[['num','Jersey number'],['hand','Dominant hand'],['ppg','Points per game'],['threes','Made 3s per game'],['dplan','How to guard them']].map(([n,t])=>`<label>${t} <input name="${n}"></label>`).join(''));
document.head.insertAdjacentHTML('beforeend',`<style>.q{height:8px;border-radius:4px;background:var(--accent)}.q.a{background:var(--dim)}
@media print{:root{--ink:#000;--dim:#444;--card:#fff;--bg:#fff}body{background:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact;box-shadow:none!important}h1,.mode,.bar,details,#pdf,#out,#sync,#scout{display:none!important}textarea{border:0;field-sizing:content}}</style>`);

const team=()=>$('on').value.trim(),key=()=>team().toLowerCase();
const rec=()=>((coach.opps??={})[key()]??={name:team(),games:[],plan:{}});
const sum=a=>a.reduce((x,y)=>x+y,0),avg=a=>a.length?sum(a)/a.length:0,f1=n=>n.toFixed(1);
function report(){
 const names=Object.values(coach.opps||{}).map(o=>o.name);
 $('ol').innerHTML=names.map(n=>`<option value="${esc(n)}">`).join('');
 const o=coach.opps?.[key()];
 document.querySelectorAll('[data-plan]').forEach(t=>{const v=o?.plan[t.dataset.plan]||'';if(t.value!==v)t.value=v;t.disabled=!team()});
 if(!team())return $('rep').innerHTML='<div class="group panel">Type a team name to start a scout.</div>';
 const g=(o?.games||[]).slice(0,+$('last').value),ps=players.filter(p=>(p.team||'').trim().toLowerCase()===key());
 let h=`<div class="group panel"><h2>${esc(team())}</h2>`;
 if(g.length){
  const us=g.map(x=>sum(x.f)),them=g.map(x=>sum(x.a)),wins=us.filter((s,i)=>s>them[i]).length,draws=us.filter((s,i)=>s==them[i]).length;
  const g4=g.filter(x=>x.f.length==4),q=[0,1,2,3].map(i=>[avg(g4.map(x=>x.f[i])),avg(g4.map(x=>x.a[i]))]),max=Math.max(1,...q.flat());
  const s=g.filter(x=>x.s),pts=[2,3,1].map((v,i)=>v*sum(s.map(x=>x.s[i]))),tot=sum(pts);
  const best=q.findIndex(v=>v[0]==Math.max(...q.map(x=>x[0]))),leak=q.findIndex(v=>v[1]==Math.max(...q.map(x=>x[1])));
  const side=v=>{const l=g.filter(x=>x.h==v);return l.length?f1(avg(l.map(x=>sum(x.f)))):'no games'};
  h+=`<div class="ratings">${[['Games',g.length],['Record (W-L-D)',`${wins}-${g.length-wins-draws}-${draws}`],['Points per game',f1(avg(us))],['Points against',f1(avg(them))],['Average margin',f1(avg(us)-avg(them))],['Home PPG',side('H')],['Away PPG',side('A')]].map(([a,b])=>`<div>${a} <b>${b}</b></div>`).join('')}</div>`;
  if(tot)h+=`<p>Scoring mix (${s.length} games): ${['twos','threes','free throws'].map((n,i)=>`${Math.round(100*pts[i]/tot)}% ${n}`).join(', ')}</p>`;
  if(g4.length)h+=q.map(([a,b],i)=>`<p>Q${i+1}: scored ${f1(a)}, conceded ${f1(b)}</p><div class="q" style="width:${100*a/max}%"></div><div class="q a" style="width:${100*b/max}%"></div>`).join('');
  if(g4.length)h+=`<p><b>From your numbers:</b> they score most in Q${best+1} (${f1(q[best][0])}) and concede most in Q${leak+1} (${f1(q[leak][1])}).</p>`;
 }else h+='<p>No games yet. Add them below.</p>';
 h+=ps.map(p=>`<p><b>#${esc(p.num||'?')} ${esc(p.name)}</b> ${esc([p.pos,p.ht,p.hand&&p.hand+' hand',p.ppg&&p.ppg+' PPG',p.threes&&p.threes+' threes a game'].filter(Boolean).join(', '))}\n${esc([p.notes,p.good&&'Offensive strengths: '+p.good,p.bad&&'Offensive weaknesses: '+p.bad,p.dgood&&'Defensive strengths: '+p.dgood,p.dbad&&'Defensive weaknesses: '+p.dbad,p.dplan&&'Guard: '+p.dplan].filter(Boolean).join('\n'))}</p>`).join('')||'<p class="sub">To add personnel, save players with this team name.</p>';
 $('rep').innerHTML=h+'</div>';
}
let tab;
// keep the tab buttons outside the hidden list
$('scout').before($('tp').parentElement);
const tabs=$('tp').parentElement;
tab=o=>{$('ops').hidden=!o;$('scout').hidden=o;$('tp').className=o?'':'primary';$('to').className=o?'primary':'';report()};
$('tp').onclick=()=>tab(false);$('to').onclick=()=>tab(true);
$('mode').addEventListener('change',e=>{tabs.hidden=e.target.checked;if(e.target.checked)$('ops').hidden=true;else tab(false)});
$('on').oninput=$('last').onchange=report;
$('ops').addEventListener('input',e=>{const k=e.target.dataset.plan;if(k&&team()){rec().plan[k]=e.target.value;save()}});
$('gadd').onclick=()=>{
 if(!team())return $('gm').textContent='Type the team name first.';
 const rows=$('gin').value.trim().split('\n').map(l=>l.split(/[,\t]/).map(s=>s.trim()));
 const ok=rows.every(r=>(r.length==10||r.length==13)&&!isNaN(Date.parse(r[0]))&&/^[ha]$/i.test(r[1])&&r.slice(2).every(v=>/^\d+$/.test(v)));
 if(!ok)return $('gm').textContent='Check each line: date, H or A, 8 quarter scores, then 3 made-shot totals or none.';
 const o=rec(),n=r=>r.map(Number);
 o.games.push(...rows.map(r=>({d:r[0],h:r[1].toUpperCase(),f:n(r.slice(2,6)),a:n(r.slice(6,10)),...(r.length==13&&{s:n(r.slice(10))})})));
 o.games.sort((a,b)=>Date.parse(b.d)-Date.parse(a.d));
 $('gin').value='';$('gm').textContent='Added.';save();report();
};
$('gundo').onclick=()=>{const o=coach.opps?.[key()];if(o?.games.length){$('gm').textContent='Removed '+o.games.shift().d;save();report()}};
$('pdf').onclick=()=>print();
const base=draw;draw=()=>{base();report()};
tab(false);
