// Dandenong U18 Boys 2 and next opponent, copied from Season Pass on 25 Dec 2026
$('home').insertAdjacentHTML('afterbegin',`<div class="group panel"><button id="sp1" class="primary">Load Season Pass data</button><p id="spm" role="status" class="sub">Dandenong U18 Boys 2, as of 25 Dec 2026</p>${[['dandenong-u18-boys-2','Our team page'],['eltham-u18-boys-1','Eltham page']].map(([u,t])=>`<a href="https://www.myseasonpass.com.au/team/${u}" target="_blank" rel="noopener">${t}</a> `).join('')}</div>`);
$('sp1').onclick=()=>{
 for(const [d,o,us,them] of [['2026-11-20','Casey 2',61,55],['2026-11-27','Keilor 1',38,47],['2026-12-04','Sunbury 1',54,62],['2026-12-11','Geelong United 1',40,48]])
  if(!list('history').some(g=>g.sp==d)){coach.history.push({d:Date.parse(d),sp:d,us,them,log:[],here:{},box:1});list('games').unshift(`${d}: Us ${us}, ${o} ${them}`)}
 const opp='Eltham U18 Boys 1';
 if(!list('fix').some(f=>f.d=='2027-01-29'))coach.fix.push({id:uid(),d:'2027-01-29',o:opp});
 const e=(coach.opps??={})[opp.toLowerCase()]??={name:opp,games:[],plan:{}};
 for(const [d,f,a] of [['2026-12-11',47,60],['2026-12-04',47,49],['2026-11-27',47,38],['2026-11-20',25,43]])
  if(!e.games.some(g=>g.d==d))e.games.push({d,h:'',f:[f],a:[a]});
 e.games.sort((a,b)=>b.d.localeCompare(a.d));
 coach.ladder||='Pool 1F (W-L, %)\n1. Keilor 1, 3-0, 126.2\n2. Sunbury 1, 2-1, 119.6\n3. Dandenong 2, 1-2, 93.3\n4. Casey 2, 0-3, 71.9';
 save();draw();$('spm').textContent='Loaded. Next game: Eltham, 29 Jan, 9:40 PM, Montmorency court 1.';
};
