// AI coach: sends saved data to the "coach" function
$('ops').insertAdjacentHTML('afterend',`<div id="ai" hidden><div class="group panel"><label>Opposition <select id="ateam"></select></label>
<label>Ask <select id="aq">${opt(['Write a full scouting report with three to five keys to winning','How should we defend this team?','What are their three biggest offensive threats?','Suggest defensive matchups and ball screen coverage','Create a 60 minute training session from this scout','What should we adjust at half-time?','Compare our last five games','What are the biggest weaknesses in our offence?','My own question'])}</select></label>
<textarea id="aown" rows="2" placeholder="Extra detail or your own question" aria-label="Your question"></textarea><button id="acopy" class="primary">Ask AI coach</button><p id="am" role="status"></p></div>
<div id="answers" class="group"></div></div>`);
const nb=document.createElement('button');nb.id='bai';nb.textContent=pages.ai='AI coach';bar.append(nb);coachPages.push('ai');nb.onclick=()=>go('ai');
const g0=go;go=p=>{g0(p);$('ai').hidden=p!='ai';if(p=='ai')answers()};
$('mode').addEventListener('change',e=>{if(!e.target.checked)$('ai').hidden=true});
function answers(){
 const v=$('ateam').value;$('ateam').innerHTML='<option value="">None</option>'+Object.entries(coach.opps||{}).map(([k,o])=>`<option value="${esc(k)}">${esc(o.name)}</option>`).join('');$('ateam').value=coach.opps?.[v]?v:'';
 $('answers').innerHTML=list('ai').map((x,i)=>`<article><strong>${esc(x.q)}</strong><p>${esc(x.a)}</p><button data-ax="${i}">Delete</button></article>`).join('');
}
$('acopy').onclick=async()=>{
 const k=$('ateam').value,label=(p,i)=>'Player '+(p.num?'#'+p.num:i+1);
 const data={opposition:coach.opps?.[k],players:players.map((p,i)=>({who:label(p,i),side:p.mine?'ours':(p.team||'other'),position:p.pos,ratings:Object.fromEntries(skills.map((s,j)=>[s,p['r'+j]])),notes:p.notes,strengths:p.good,weaknesses:p.bad,guard:p.dplan,hand:p.hand,ppg:p.ppg})).filter(p=>p.side=='ours'||p.side.toLowerCase()==k),
  ourSeason:[cols,...rows(list('history')).map(r=>[label(mine().find(p=>p.name==r[0])||{},players.findIndex(p=>p.name==r[0])),...r.slice(1)])],ourResults:list('games').slice(0,5),playbook:list('plays').map(p=>p.n),drills:list('drills').map(d=>d.n)};
 let t=`You are helping a basketball coach. ${$('aq').value=='My own question'?'':$('aq').value+'. '}${$('aown').value}\nUse only the data below. Say when it is not enough, and never invent statistics. Each of our results names who we played; never assume two matching scores are the same game. The opposition’s games do not name their opponents, so do not claim we have played them unless ourResults names them.\n${JSON.stringify(data)}`;
 const q=$('aq').value=='My own question'?$('aown').value:$('aq').value;
 $('acopy').disabled=true;$('am').textContent='Thinking…';
 const res=await ask(t);
 $('acopy').disabled=false;
 if(!res.answer)return $('am').textContent=res.error;
 $('am').textContent='';list('ai').unshift({q,a:res.answer});save();answers();
};
$('answers').onclick=e=>{if(e.target.dataset.ax){list('ai').splice(+e.target.dataset.ax,1);save();answers()}};
const d3=draw;draw=()=>{d3();answers()};

// hide player names, then call the "coach" function
async function ask(t,video){
 const label=(p,i)=>'Player '+(p.num?'#'+p.num:i+1);
 players.forEach((p,i)=>{const n=p.name.trim();if(n)t=t.replace(new RegExp(`(?<![\\p{L}\\p{N}])${n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}(?![\\p{L}\\p{N}])`,'giu'),label(p,i))});
 const {data,error}=await db.functions.invoke('coach',{body:{prompt:t,video}});
 if(error||!data?.answer){const why=await error?.context?.json?.().catch(()=>0);return{error:why?.error||'The AI coach is not set up yet, or you are offline.'}}
 // an old function would ignore the video and make things up
 return video&&!data.watched?{error:'Update the coach function in Supabase first.'}:data;
}

// AI builds a practice session from the scout
$('train').insertAdjacentHTML('afterbegin','<div class="group panel"><h2>AI training plan</h2><label>Opponent <select id="topp"></select></label><label>Minutes <input id="tmin" type="number" value="60" min="20" max="180"></label><button id="tai" class="primary">Build from scout</button><p id="tm" role="status"></p></div>');
function opponents(){
 const v=$('topp').value||list('fix').find(f=>f.d>=new Date().toLocaleDateString('en-CA'))?.o.toLowerCase();
 $('topp').innerHTML=Object.entries(coach.opps||{}).map(([k,o])=>`<option value="${esc(k)}">${esc(o.name)}</option>`).join('')||'<option value="">Scout a team first</option>';
 if(coach.opps?.[v])$('topp').value=v;
}
$('tai').onclick=async()=>{
 const o=coach.opps?.[$('topp').value],say=m=>$('tm').textContent=m,mins=+$('tmin').value||60,date=$('sdate').value;
 if(!o)return say('Scout a team first.');
 const them=players.filter(p=>hzSame(p.team||'',o.name)),film=filmData(o.name);
 if(!o.games.length&&!them.length&&!Object.values(o.plan).join('').trim()&&!film.films.some(f=>f.coachTags.length||f.scoring.length))return say('There is nothing in this scout yet. Add games, players, a game plan or film tags.');
 const note=p=>({number:p.num,position:p.pos,notes:p.notes,strengths:p.good,weaknesses:p.bad,guard:p.dplan,development:p.idp});
 const data={opponent:o.name,theirGames:o.games,gamePlan:o.plan,theirPlayers:them.map(note),film,ourPlayers:mine().map(note),ourResults:list('games').slice(0,5),ourDrills:list('drills').filter(d=>!d.ai).map(d=>d.n)};
 $('tai').disabled=true;say('Building the session…');
 const r=await ask(`You are an assistant basketball coach. Build a ${mins} minute training session for an under 18 team to prepare for this opponent, using only the data below about both teams. Each drill must say in its cues which part of the scout it prepares for. Never invent statistics. If the scout is thin, work on our own weaknesses. Reply with JSON only: {"goal":"one sentence","drills":[{"name":"","category":"","minutes":10,"cues":"how to run it and why"}]}\n${JSON.stringify(data)}`);
 $('tai').disabled=false;
 if(!r.answer)return say(r.error);
 let plan;try{plan=JSON.parse(r.answer.match(/\{[\s\S]*\}/)[0]);if(!plan.drills.length)throw 0}catch{return say('The AI reply could not be read. Press again.')}
 const s=(coach.sessions??={})[date]??={goal:'',items:[],here:{}},ai=id=>list('drills').find(d=>d.id==id)?.ai;
 // replace the last AI plan for this date, keep drills added by hand
 s.items=s.items.filter(id=>!ai(id));
 plan.drills.forEach((d,i)=>{const id=uid()+i;list('drills').push({id,n:String(d.name),c:String(d.category),m:Math.round(d.minutes)||5,q:String(d.cues),ai:1});s.items.push(id)});
 const used=Object.values(coach.sessions).flatMap(x=>x.items);coach.drills=coach.drills.filter(d=>!d.ai||used.includes(d.id));
 s.goal=String(plan.goal||'');save();render();say(`Added to the session for ${date}. Check it before you run it.`);
};
const tg=go;go=p=>{tg(p);if(p=='train')opponents()};
