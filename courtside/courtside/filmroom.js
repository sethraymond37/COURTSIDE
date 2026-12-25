// Film room for each team: films, tags and AI
$('rep').insertAdjacentHTML('beforebegin','<div class="bar" id="teams" style="flex-wrap:wrap"></div>');
$('rep').insertAdjacentHTML('afterend','<div class="group panel" id="room"></div>');
$('film').insertAdjacentHTML('beforeend',`<div class="group panel"><h2>AI watch</h2><p class="sub">Type the team name above the court first. It watches from where you pause to the end; press Stop any time. Long games can hit the free daily limit. The free AI may keep and review what it sees, so only send footage you are allowed to share.</p>
<label>Which team to watch <input id="fcol" placeholder="e.g. white jerseys"></label><button id="fai" class="primary">Ask AI to watch</button><p id="fm" role="status"></p></div>`);
document.head.insertAdjacentHTML('beforeend','<style>@media print{#room,#teams{display:none!important}}</style>');
const films=t=>list('videos').filter(x=>hzSame(x.team,t)),fkey=x=>x.file?x.id:'yt:'+x.id;
function claim(){
 const team=$('hzt').value.trim(),id=vid||file;if(!team||!id)return;
 const x=list('videos').find(x=>x.id==id);
 if(x)x.team=team;else coach.videos.unshift({id,team,opp:'',...(!vid&&{file:1})});
 save();
}
function zone({x,y}){return x<30||x>270||Math.hypot(x-150,y-34)>135?'three':x>=95&&x<=205&&y<=135?'paint':'mid range'}
function filmData(t){
 const tally=(a,k)=>a.reduce((o,s)=>{const v=o[k(s)]??=[0,0];v[0]+=s.m;v[1]++;return o},{});
 const shots=hzAll().filter(s=>hzSame(s.team,t));
 return{shotsMadeAndTaken:{byZone:tally(shots,s=>zone(s)+(s.x<110?' left':s.x>190?' right':' middle')),byPlayer:tally(shots,s=>s.who||'unknown')},
  films:films(t).map(f=>({against:f.opp,coachTags:list('film').filter(n=>n.file==fkey(f)).map(n=>n.note),
   scoring:list('pbp').filter(e=>e.vid==f.id).sort((a,b)=>a.at-b.at).map(e=>e.side=='q'?'end of quarter':`${e.side=='0'?'them':'opponent'} +${e.pts} ${e.who}`)}))};
}
function room(){
 const t=$('on').value.trim(),names=['Our team',...new Set([...Object.values(coach.opps||{}).map(o=>o.name),...list('videos').map(x=>x.team)].filter(n=>!hzSame(n,'Our team')))];
 $('teams').innerHTML=names.map(n=>`<button data-team="${esc(n)}"${hzSame(n,t)?' class="primary"':''}>${esc(n)}</button>`).join('');
 $('room').hidden=!t;if(!t||$('room').contains(document.activeElement)&&document.activeElement.type=='url')return;
 $('room').innerHTML=`<h2>Film room</h2><div class="bar"><input id="rurl" type="url" placeholder="YouTube link" aria-label="YouTube link"><button id="radd">Add</button></div><label>Or your own video <input type="file" id="rfile" accept="video/*"></label><p id="rm" role="status"></p>`+
  (films(t).map(f=>`<p>${esc(f.file?f.id:'YouTube '+(f.opp?'v '+f.opp:f.id))}\n<span class="sub">${list('film').filter(n=>n.file==fkey(f)).length} tags, ${list('pbp').filter(e=>e.vid==f.id&&e.pts).length} scores</span>\n<button data-open="${esc(f.id)}">Watch and tag</button><button data-off="${esc(f.id)}">Remove</button></p>`).join('')||'<p class="sub">No film for this team yet.</p>')+
  '<button id="rai" class="primary">AI report from this film</button>'+
  list('ai').filter(a=>a.team&&hzSame(a.team,t)).map(a=>`<details><summary>${esc(a.q)}</summary><p>${esc(a.a)}</p></details>`).join('');
}
const show=t=>{$('hzt').value=t;$('hzt').dispatchEvent(new Event('input'));go('film')};
$('teams').onclick=e=>{const t=e.target.dataset.team;if(t){$('on').value=t;$('on').dispatchEvent(new Event('input'))}};
$('room').onchange=e=>{if(e.target.id!='rfile'||!e.target.files[0])return;const f=e.target.files;show($('on').value.trim());$('vf').files=f;$('vf').dispatchEvent(new Event('change'));claim()};
$('room').onclick=async e=>{
 const t=$('on').value.trim(),{open,off}=e.target.dataset;
 if(e.target.id=='radd'){const id=$('rurl').value.match(/(?:youtu\.be\/|[?&]v=|\/(?:live|shorts|embed)\/)([\w-]{11})/)?.[1];if(!id)return $('rm').textContent='That does not look like a YouTube link.';
  coach.videos=[{id,team:t,opp:''},...list('videos').filter(x=>x.id!=id)];$('rurl').value='';e.target.blur();save();room()}
 if(open){const f=list('videos').find(x=>x.id==open);show(t);f.file?$('vf').click():load(f.id)}
 if(off){coach.videos=list('videos').filter(x=>x.id!=off);save();room()}
 if(e.target.id=='rai'){
  const data={team:t,...filmData(t),games:coach.opps?.[t.toLowerCase()]?.games,coachPlan:coach.opps?.[t.toLowerCase()]?.plan,
   players:players.filter(p=>hzSame(t,'Our team')?p.mine:hzSame(p.team||'',t)).map(p=>({name:p.name,number:p.num,position:p.pos,notes:p.notes,strengths:p.good,weaknesses:p.bad}))};
  if(!data.films.some(f=>f.coachTags.length||f.scoring.length)&&!Object.keys(data.shotsMadeAndTaken.byZone).length&&!list('ai').some(a=>a.team&&hzSame(a.team,t)))return $('rm').textContent='Tag some film first, or use AI watch.';
  data.aiNotes=list('ai').filter(a=>a.team&&hzSame(a.team,t)).slice(0,4).map(a=>a.a.slice(0,15000));
  e.target.disabled=true;$('rm').textContent='Thinking…';
  const r=await ask(`You are helping a basketball coach. ${hzSame(t,'Our team')?'Review our own team: strengths, weaknesses and what to train next':'Scout '+t+': how they score, who to stop, how to defend and attack them'}. Use only the data below, say when it is not enough, and never invent statistics. aiNotes are unchecked AI observations.\n${JSON.stringify(data)}`);
  e.target.disabled=false;if(!r.answer)return $('rm').textContent=r.error;
  list('ai').unshift({q:'Film report: '+t,a:r.answer,team:t});save();room();
 }
};
const b64=blob=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(blob)});
// watches from the paused spot to the end, one section at a time
let busy=false;
const seek=t=>new Promise(ok=>{$('v').onseeked=ok;$('v').currentTime=t});
async function frames(from,to){
 const v=$('v'),c=document.createElement('canvas'),out=[];c.width=Math.min(960,v.videoWidth);c.height=v.videoHeight*c.width/v.videoWidth;
 for(let t=from;t<to;t+=2){await seek(t);c.getContext('2d').drawImage(v,0,0,c.width,c.height);out.push({inline_data:{mime_type:'image/jpeg',data:c.toDataURL('image/jpeg',.7).split(',')[1]}})}
 return out;
}
$('fai').onclick=async()=>{
 if(busy){busy=false;return $('fm').textContent='Stopping after this section…'}
 const t=$('hzt').value.trim(),v=$('v'),f=$('vf').files[0],say=m=>$('fm').textContent=m;
 if(!t||!(vid||f))return say('Load a video and type the team name first.');
 v.pause();const length=vid?yt?.getDuration?.():v.duration;
 if(!length)return say('Press play once so the video loads, then pause and try again.');
 let at=v.currentTime<length-1?v.currentTime|0:0;
 const clip=!vid&&f.size<14e6&&!at,size=vid?120:clip?length:60,entry={q:`AI watched ${vid?'YouTube':f.name} from ${mmss(at)}`,a:'',team:t};
 busy=true;$('fai').textContent='Stop';
 while(busy&&at<length){
  const end=Math.min(length,at+size);say(`Watching ${mmss(at)} to ${mmss(end|0)} of ${mmss(length|0)}…\n\n${entry.a}`);
  const video=vid?{file_data:{file_uri:'https://www.youtube.com/watch?v='+vid},video_metadata:{start_offset:at+'s',end_offset:Math.ceil(end)+'s'}}
   :clip?{inline_data:{mime_type:f.type=='video/quicktime'?'video/mov':f.type||'video/mp4',data:await b64(f)}}:await frames(at,end);
  const prompt=`Basketball scouting. Watch only the team described as "${$('fcol').value||t}". This section starts at ${mmss(at)} of the video${Array.isArray(video)?' and is given as still frames 2 seconds apart':''}. List every possession you can see, in order: time, jersey numbers, what each player did (bring up, pass, screen, cut, drive, shot and whether it went in, rebound, turnover) and the defence. Write #? when a number is not readable and "unclear" when you cannot tell what happened. Never guess. End with which numbers stood out and why.`;
  let r=await ask(prompt,video);
  if(!r.answer)r=await ask(prompt,video);
  if(!r.answer){say(`Stopped at ${mmss(at)}: ${r.error} Pause there and press again to carry on.\n\n${entry.a}`);break}
  if(!entry.a)list('ai').unshift(entry);
  entry.a+=`— From ${mmss(at)} —\n${r.answer}\n\n`;claim();save();say(entry.a);at=Math.ceil(end);
 }
 busy=false;$('fai').textContent='Ask AI to watch';
};
$('film').addEventListener('click',e=>{if(e.target.closest('#tadd,#hzf,#ybtn'))claim()});
$('on').addEventListener('input',room);
const d6=draw;draw=()=>{d6();room()};
const g6=go;go=p=>{g6(p);room()};
draw();
