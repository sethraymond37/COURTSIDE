// Scout a YouTube game: play-by-play, momentum and quarter scores
$('vf').insertAdjacentHTML('beforebegin','<div class="bar"><input id="yurl" type="url" placeholder="Paste a YouTube link" aria-label="YouTube link"><button id="ygo" class="primary">Load</button></div><select id="yold" aria-label="Saved videos"></select><p id="ym" role="status"></p><div id="ybox" hidden style="aspect-ratio:16/9"><div id="ytp"></div></div><p class="sub">Or use a video file:</p>');
$('tags').insertAdjacentHTML('beforebegin',`<div class="group panel"><h2>Play-by-play</h2><label>Their opponent in this video <input id="yopp"></label><div id="ybtn"></div><div id="ysum"></div><button id="ysave" class="primary">Add to scouting report</button><div id="ylist" style="max-height:320px;overflow:auto"></div></div>`);
let yt,vid='';
const v=$('v'),api=()=>new Promise((ok,no)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=no;document.head.append(s)});
function useFile(){yt?.destroy();yt=null;vid='';for(const k of ['currentTime','playbackRate','pause'])delete v[k];$('ybox').hidden=true;v.hidden=$('pen').hidden=false}
async function load(id){
 useFile();$('ym').textContent='Loading…';
 try{await api()}catch{return $('ym').textContent='YouTube could not load. Check your internet.'}
 $('ybox').innerHTML='<div id="ytp"></div>';$('ybox').hidden=false;v.hidden=$('pen').hidden=true;$('cv').hidden=true;vid=id;file='yt:'+id;
 yt=new YT.Player('ytp',{videoId:id,width:'100%',height:'100%',playerVars:{playsinline:1,rel:0},events:{onReady:()=>$('ym').textContent='',onError:()=>$('ym').textContent='This video cannot be played here. The owner may have blocked it.'}});
 // the film tools read the video element, so point it at YouTube
 Object.defineProperties(v,{currentTime:{configurable:true,get:()=>yt?.getCurrentTime?.()||0,set:t=>yt?.seekTo?.(t,true)},playbackRate:{configurable:true,set:r=>yt?.setPlaybackRate?.(r)},pause:{configurable:true,value:()=>yt?.pauseVideo?.()}});
 $('rate').value=1;const old=list('videos').find(x=>x.id==id);if(old){$('hzt').value=old.team;$('yopp').value=old.opp;$('hzt').dispatchEvent(new Event('input'))}
 render();pbp();
}
$('ygo').onclick=()=>{const id=$('yurl').value.match(/(?:youtu\.be\/|[?&]v=|\/(?:live|shorts|embed)\/)([\w-]{11})/)?.[1];id?load(id):$('ym').textContent='That does not look like a YouTube link.'};
$('yold').onchange=e=>{if(e.target.value)load(e.target.value)};
$('vf').addEventListener('change',()=>{if(yt)useFile();pbp()});
const vteam=()=>$("hzt").value.trim(),opp=()=>$('yopp').value.trim()||'Opponent',vkey=()=>vid||file;
const events=()=>list('pbp').filter(e=>e.vid==vkey()).sort((a,b)=>a.at-b.at);
$('ybtn').onclick=e=>{const {side,pts}=e.target.dataset;if(side==null)return;
 if(!vkey()||!vteam())return $('ym').textContent='Load a video and type the team name (above the court) first.';
 list('pbp').push({id:uid(),vid:vkey(),at:v.currentTime,side,pts:+pts,who:side=='0'?$('hzw').value.trim():''});
 if(vid){coach.videos=[{id:vid,team:vteam(),opp:$('yopp').value.trim()},...list('videos').filter(x=>x.id!=vid)]}
 save();pbp()};
$('ylist').onclick=e=>{const {t,del}=e.target.dataset;if(t)v.currentTime=Math.max(0,t-5);if(del){coach.pbp=list('pbp').filter(x=>x.id!=del);save();pbp()}};
$('ysave').onclick=()=>{const ev=events();if(!vteam()||!ev.some(e=>e.pts))return $('ym').textContent='Record some scores first.';
 const q=[[0],[0]];for(const e of ev){if(e.side=='q'){q[0].push(0);q[1].push(0)}else q[e.side][q[0].length-1]+=e.pts}
 // only a full four quarters is shown quarter by quarter
 const full=q[0].length>=4,sum=a=>a.reduce((x,y)=>x+y,0),cut=a=>full?[...a.slice(0,3),sum(a.slice(3))]:[sum(a)];
 const o=(coach.opps??={})[vteam().toLowerCase()]??={name:vteam(),games:[],plan:{}},old=o.games.find(g=>g.vid==vkey());
 o.games=[{d:old?.d||new Date().toLocaleDateString('en-CA'),h:'',vid:vkey(),f:cut(q[0]),a:cut(q[1])},...o.games.filter(g=>g!=old)];
 save();draw();$('ym').textContent='Added to the Opposition report.'};
function pbp(){
 const ev=events(),who=s=>s=='0'?vteam()||'Their team':opp(),score=[0,0],by={},diff=[0],marks=[];let quarter=1;
 $('ybtn').innerHTML=[0,1].map(s=>`<p>${esc(who(''+s))} ${[1,2,3].map(n=>`<button data-side="${s}" data-pts="${n}">+${n}</button>`).join('')}</p>`).join('')+'<button data-side="q" data-pts="0">End quarter</button>';
 const rows=ev.map(e=>{if(e.side=='q')marks.push(diff.length-1),quarter++;else{score[e.side]+=e.pts;diff.push(score[0]-score[1]);if(e.who)by[e.who]=(by[e.who]||0)+e.pts}
  return`<p><button data-t="${e.at}">${new Date(e.at*1000).toISOString().slice(11,19)}</button> ${e.side=='q'?`End of quarter ${quarter-1}`:`${esc(who(e.side))} +${e.pts}${e.who?' ('+esc(e.who)+')':''}: ${score[0]} to ${score[1]}`} <button data-del="${e.id}">Delete</button></p>`});
 const m=Math.max(10,...diff.map(Math.abs)),x=i=>300*i/Math.max(1,diff.length-1);
 $('ysum').innerHTML=`<h2>${score[0]} to ${score[1]}</h2><b>Momentum</b> (biggest lead ${Math.max(...diff)}, biggest deficit ${-Math.min(...diff)})<svg viewBox="0 -5 300 110" style="width:100%"><path d="M0 50H300${marks.map(i=>`M${x(i)} 0V100`).join('')}" stroke="currentColor" opacity=".3" fill="none"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${diff.map((d,i)=>x(i)+','+(50-50*d/m)).join(' ')}"/></svg><p>${esc(Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([n,p])=>`${n}: ${p} pts`).join('\n'))}</p>`;
 $('ylist').innerHTML=rows.reverse().join('');
 $('yold').innerHTML='<option value="">Saved YouTube games</option>'+list('videos').filter(x=>!x.file).map(x=>`<option value="${x.id}">${esc(x.team+' v '+(x.opp||'opponent'))}</option>`).join('');
}
for(const id of ['hzt','yopp'])$(id).addEventListener('input',pbp);
const d5=draw;draw=()=>{d5();pbp()};
draw();
