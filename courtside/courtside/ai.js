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
