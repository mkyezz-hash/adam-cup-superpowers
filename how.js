// HOW TO PLAY: one short card before the first time of anything: what to do to win, and what each button does. Shown once, then kept behind the ? button and in every pause.
// A card: h = name, g = what to do (may be a function), n = a small extra line, s = pictures with a few words, b = the word on the button.
const HP={btn:(c,t)=>`<span class="hb ${c}">${t}</span>`,svg:(d,c)=>`<svg class="hv" viewBox="0 0 100 100" style="background:${c||'#26406f'}">${d}</svg>`,img:s=>`<img class="hv" src="${s}" alt="">`,
 pips:l=>`<span class="hp">${l.map(k=>`<i class="${k}"></i>`).join('')}</span>`,star:n=>`<span class="hs">${stars(n)}</span>`,orb:id=>`<span class="ho">${orb(id,true)}</span>`};
const HPIC={get stick(){return '<span class="hstick"><i></i></span>'},get dodge(){return HP.btn('blue','DODGE')},get trick(){return HP.btn('sky','TRICK')},get shoot(){return HP.btn('lime','SHOOT')},get pass(){return HP.btn('gold','PASS')},
 get power(){return HP.btn('gold zap',POWERS.bolt.icon)},get hold(){return HP.btn('ink zap',POWERS.bolt.icon)+'<em class="hh">HOLD</em>'},get lock(){return HP.svg(LOCK,'#16244a')},
 get cup(){return `<span class="ho"><span class="orb" style="background-position:100% 100%"></span></span>`},
 get finger(){return HP.svg('<path d="M42 50V22a7 7 0 0114 0v24l20 5q9 3 7 13l-4 22H46L27 63q-3-8 5-9z" fill="#fff"/><circle cx="49" cy="20" r="15" fill="none" stroke="#ffd21f" stroke-width="6"/>')},
 get drag(){return HP.svg('<path d="M42 56V28a7 7 0 0114 0v24l20 5q9 3 7 13l-3 18H46L27 69q-3-8 5-9z" fill="#fff"/><path d="M30 14H10m8-9l-9 9 9 9M70 14h20m-8-9l9 9-9 9" stroke="#ffd21f" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')},
 get ring(){return HP.svg('<circle cx="50" cy="50" r="36" fill="none" stroke="#ffd21f" stroke-width="7"/><circle cx="50" cy="50" r="15" fill="#fff"/>')},
 get swap(){return HP.svg('<circle cx="29" cy="50" r="19" fill="#37a8ff"/><circle cx="71" cy="50" r="19" fill="#ff5a4a"/><path d="M28 20q22-14 42 0m-3-12l4 13-13 1M72 80q-22 14-42 0m3 12l-4-13 13-1" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')},
 get keys(){return '<span class="hk"><i style="background:#37a8ff">◀</i><i style="background:#ffd21f">▲</i><i style="background:#ff5ab0">▶</i></span>'},
 get lamp(){return HP.svg('<path d="M50 10a28 28 0 00-16 51v13h32V61a28 28 0 00-16-51z" fill="#ffd21f"/><path d="M37 82h26M41 91h18" stroke="#fff" stroke-width="6" stroke-linecap="round"/>','#2a1650')},
 dot:c=>HP.svg(`<path d="M16 34a34 34 0 0168 0v44H62V34a12 12 0 00-24 0v44H16z" fill="${c}"/>`),
 get gap(){return HP.svg('<path d="M8 88q-6-30 12-54 14 22 14 54zM66 88q0-32 14-54 18 24 12 54z" fill="#ff7a1a"/><path d="M50 84V38m-12 12l12-13 12 13" stroke="#baff37" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>','#4a1208')},
 get corner(){return HP.svg('<path d="M8 86V18h84v68" fill="none" stroke="#fff" stroke-width="7"/><rect x="58" y="25" width="28" height="25" rx="4" fill="#baff37"/>')},
 get corners(){return HP.svg('<path d="M8 86V18h84v68" fill="none" stroke="#fff" stroke-width="7"/><path d="M27 28l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd21f"/><circle cx="72" cy="38" r="11" fill="#ffc928"/><circle cx="72" cy="70" r="11" fill="#ffc928"/><circle cx="28" cy="70" r="11" fill="#ffc928"/>')},
 get pot(){return HP.svg('<path d="M28 56h44l-7 34H35z" fill="#d8743a"/><path d="M50 56V36" stroke="#2f9a4a" stroke-width="6"/><circle cx="50" cy="26" r="9" fill="#ffd21f"/><g fill="#ff5ab0"><circle cx="50" cy="12" r="8"/><circle cx="64" cy="26" r="8"/><circle cx="50" cy="40" r="8"/><circle cx="36" cy="26" r="8"/></g>','#1f7d4a')},
 key:(t,c)=>`<span class="hb" style="--c:${c};color:${c==='#0b63d8'?'#fff':'#04102b'}">${t}</span>`};
const HOWTO={
 hello:{h:'YOU ARE ADAM!',g:'SCORE GOALS AND WIN THE CUP!',s:()=>[[HP.orb('ice'),'GALAXY CUP','BEAT 5 PLANETS'],[HP.img('comics/faces/adam.webp'),'JOURNEY',"PLAY ADAM'S STORY"],[HP.btn('blue zap',POWERS.bolt.icon),'FREE MATCH','ONE BIG MATCH WITH FRIENDS']]},
 map:{h:'GALAXY CUP',g:'BEAT ALL 5 PLANETS!',s:()=>[[HP.orb(nextTeam()),'TAP THE PLANET THAT SHINES'],[HPIC.lock,'WIN TO OPEN THE NEXT ONE'],[HP.star(3),'FEWER MISSES, MORE STARS'],[HPIC.cup,'WIN ALL 5: THE CUP IS YOURS']]},
 match:{h:'HOW TO PLAY',g:'SCORE 3 GOALS TO WIN!',n:'3 MISSES? NO PROBLEM, TRY AGAIN!',p:['yes','yes','yes'],b:'PLAY',s:()=>[[HPIC.stick,'RUN TO THE GOAL'],[HPIC.dodge,'THEY COME CLOSE? TAP!'],[HPIC.shoot,'HOLD, AIM, LET GO'],[HPIC.pass,'FRIEND IS FREE? TAP!'],[HPIC.power,'FULL? TAP: SUPER POWER!']]},
 shadow:{h:'SHADOW',g:'FIND THE REAL ONE!',b:'PLAY',s:()=>[[HP.orb('shadow'),'THE REAL ONE HAS A SHADOW'],[HPIC.lamp,'YOU SEE LAMPS? RUN TO THEM'],[HPIC.hold,'HOLD IT: CHOOSE YOUR POWER']]},
 magnet:{h:'MAGNET',g:'WAIT FOR BLUE!',b:'PLAY',s:()=>[[HPIC.dot('#ff3a48'),'RED PULLS YOUR BALL'],[HPIC.dot('#37a8ff'),'BLUE? GO!'],[HPIC.shoot,'SHOOT WHEN THE GOAL IS BLUE']]},
 fire:{h:'FIRE',g:'RUN THROUGH THE FIRE!',b:'PLAY',s:()=>[[HPIC.gap,'FIND THE GAP'],[HPIC.dodge,'3 TRICKS MAKE A FIRE BALL'],[HPIC.pass,'YOUR PASS OPENS THE FIRE']]},
 robots:{h:'ROBOTS',g:'USE A NEW TRICK EVERY TIME!',b:'PLAY',s:()=>[[HP.orb('robots'),'THEY LEARN YOUR TRICKS'],[HPIC.stick,'LASER OFF? RUN!'],[HPIC.corner,'SHOOT AT THE GREEN CORNER']]},
 legend:{h:'LEGEND CUP',g:'EVERY TEAM HAS 2 PLANETS!',b:'PLAY',s:()=>[[HP.orb('x1'),'2 PLANETS, 2 RULES'],[HP.pips(['yes','yes','yes']),'SCORE 3 GOALS TO WIN'],[HPIC.hold,'HOLD IT: CHOOSE YOUR POWER'],[HPIC.cup,'WIN ALL 5: A BIG SURPRISE!']]},
 titan:{h:'TROPHY TITAN',g:'FIND THE OPEN CORNER!',b:'PLAY',s:()=>[[HPIC.corners,'HE CLOSES 3 CORNERS'],[HPIC.shoot,'SHOOT AT THE OPEN ONE'],[HP.pips(['yes','yes','yes']),'SCORE 3 GOALS TO WIN']]},
 daily:{h:'PLANET OF THE DAY',g:'A FUNNY NEW RULE EVERY DAY!',b:'PLAY',s:()=>[[HP.pips(['yes','yes','yes']),'SCORE 3 GOALS TO WIN'],[HP.star(1),'WIN AND GET A STAR']]},
 free:{h:'FREE MATCH',g:()=>my.ar.w?'SCORE MORE GOALS THAN THEM!':'IT IS 2-2. SCORE ONE MORE GOAL!',n:'LOST THE BALL? THE SAME BUTTONS WIN IT BACK!',b:'PLAY',s:()=>[[HPIC.stick,'RUN WITH THE BALL'],[HPIC.trick,'THEY COME CLOSE? TAP!'],[HPIC.pass,'GIVE IT TO A FRIEND'],[HPIC.shoot,'HOLD, AIM, LET GO'],[HPIC.power,'FULL? TAP: SUPER POWER!']]},
 duo:{h:'2 PLAYERS',g:'MOST GOALS WINS!',b:'PLAY',s:()=>[[HPIC.swap,'BLUE PLAYS, THEN RED'],[HP.pips(['yes','yes','now','','']),'5 ATTACKS EACH'],[HPIC.dodge,'THEY COME CLOSE? TAP!'],[HPIC.shoot,'HOLD, AIM, LET GO']]},
 train:{h:'TRAINING',g:'TRY EVERYTHING! NOBODY LOSES HERE.',b:'PLAY',s:()=>[[HPIC.stick,'RUN TO THE GOAL'],[HPIC.dodge,'THEY COME CLOSE? TAP!'],[HPIC.shoot,'HOLD, AIM, LET GO'],[HPIC.power,'ALWAYS FULL HERE. TAP IT!'],[HPIC.hold,'HOLD IT: CHOOSE YOUR POWER']]},
 chase:{h:'TURBO CHASE',g:'CATCH TURBO 3 TIMES!',b:'PLAY',s:()=>[[HPIC.drag,'SLIDE YOUR FINGER LEFT AND RIGHT'],[HPIC.key('JUMP','#baff37'),'OVER LOW THINGS'],[HPIC.key('SLIDE','#0b63d8'),'UNDER HIGH THINGS'],[HPIC.key('CATCH','#ffd21f'),'CLOSE TO HIM? PRESS IT!']]},
 keeper:{h:'GOALKEEPER HERO',g:'STOP 10 SHOTS!',b:'PLAY',s:()=>[[HPIC.finger,'TAP WHERE THE BALL GOES'],[HPIC.ring,'THE RING SHOWS YOU WHERE'],[HP.star(3),'8 SAVES: 3 STARS']]},
 style:{h:'FREESTYLE',g:'KEEP THE BALL IN THE AIR!',b:'PLAY',s:()=>[[HPIC.ring,'WAIT UNTIL THE RING CLOSES'],[HPIC.keys,'TAP THE COLOUR OF THE RING'],[HP.star(3),'MISSED ONE? KEEP GOING!']]},
 journey:{h:"ADAM'S JOURNEY",g:"PLAY ADAM'S STORY!",s:()=>[[HPIC.finger,'TAP THE CHAPTER THAT SHINES'],[HP.svg(RICON.comgo.replace(/<path/,'<path fill="#fff"'),'#c8641a'),'READ, THEN PLAY'],[HP.svg(RICON.lockergo.replace(/<path/,'<path fill="#ffd21f"')),'WIN A PRIZE FOR YOUR LOCKER']]},
 q1:{h:'LITTLE CHAMPION',g:'MIND THE FLOWERS!',b:'PLAY',s:()=>[[HPIC.stick,'FOLLOW THE STARS'],[HPIC.pot,'HIT 3 POTS? START AGAIN'],[HPIC.shoot,'HOLD, AIM, LET GO'],[HP.pips(['yes','yes','yes']),'SCORE 3 GOALS']]},
 q2:{h:'SCHOOLYARD LEGENDS',g:'NO PASS, NO GOAL!',b:'PLAY',s:()=>[[HPIC.stick,'RUN TO YOUR FRIEND'],[HPIC.pass,'FRIEND IS FREE? TAP!'],[HPIC.finger,'THE BALL COMES BACK? TAP!'],[HP.pips(['yes','yes','yes']),'SCORE 3 GOALS']]},
 q3:{h:'DESERT STAR',g:'LOOK, THEN SHOOT!',b:'PLAY',s:()=>[[HPIC.stick,'RUN TO THE GOAL'],[HPIC.corners,'THE STAR SHOWS THE OPEN CORNER'],[HPIC.shoot,'HOLD, AIM, LET GO'],[HP.pips(['yes','yes','yes']),'SCORE 3 GOALS']]},
 locker:{h:'LOCKER',g:'STARS OPEN NEW THINGS!',s:()=>[[HP.star(3),'WIN STARS IN EVERY GAME'],[HPIC.lock,'THE NUMBER: STARS YOU NEED'],[HP.svg(RICON.lockergo.replace(/<path/,'<path fill="#37c8ff"')),'TAP IT AND WEAR IT']]},
 badges:{h:'BADGES',g:'DO WHAT IT SAYS AND WIN THE BADGE!',s:()=>[]},
 games:{h:'GAMES',g:'3 SMALL GAMES. NOBODY LOSES HERE!',s:()=>[[HP.svg(MINI.chase.icon,MINI.chase.c),'CATCH TURBO'],[HP.svg(MINI.keeper.icon,MINI.keeper.c),'STOP THE BALL'],[HP.svg(MINI.free.icon,MINI.free.c),'KEEP IT IN THE AIR']]}};

let howOn=null;
const howSeen=k=>!!G.seen['h-'+k];
function howShow(l,then,held=G.hold){howOn={l,i:0,then,held,at:0};G.hold=true;inp.x=inp.y=0;for(const k in keys)keys[k]=0;howDraw()}
function howDraw(){const o=howOn,c=HOWTO[o.l[o.i]],p=$('how'),s=c.s(),last=o.i===o.l.length-1;o.at=performance.now();
 p.innerHTML=`<h2></h2><div class="hgoal">${c.p?HP.pips(c.p):''}<b></b></div><div class="hsteps n${s.length}">${s.map(([q,t,u])=>`<section><div>${q}</div><b>${t}</b>${u?`<small>${u}</small>`:''}</section>`).join('')}</div>${c.n?`<p>${c.n}</p>`:''}<button id="howok">${!last?'NEXT':o.then&&c.b||'GOT IT!'}</button>`;
 p.querySelector('h2').textContent=c.h;p.querySelector('.hgoal b').textContent=typeof c.g==='function'?c.g():c.g;p.dir=arabic?'rtl':'ltr';p.hidden=false}
function howNext(){const o=howOn;if(!o||performance.now()-o.at<450)return;saw('h-'+o.l[o.i]);Sound.start();Sound.good();if(++o.i<o.l.length)return howDraw();howOn=null;$('how').hidden=true;G.hold=o.held;o.then?.()}
// before the first time: show the cards he has not seen, then go on. Nothing is shown while the test player holds the game
function howFirst(l,then){l=l.filter(k=>!howSeen(k));if(!l.length||G.hold||!G.ready)return then?.();howShow(l,then)}
// the cards that belong to what is on the screen now
const howMini=id=>id==='free'?'style':id;
const howTeam=id=>id==='titan'?'titan':LEG.includes(id)?'legend':['shadow','magnet','fire','robots'].includes(id)?id:null;
function howNow(){const s=G.state;if(s==='title')return [$('realms').hidden?'hello':'free'];if(HOWTO[s])return [s];if(G.mode==='arena')return ['free'];if(G.mode==='mini')return [howMini(MG?.id||'chase')];if(G.mode==='duo')return ['duo'];if(G.mode==='training')return ['train'];if(G.mode==='quest')return ['q'+(G.tale?.n||1)];
 const t=howTeam(G.team);return G.daily?['daily','match']:t&&!G.tale?[t,'match']:['match']}

// ---------- where the cards come in: always before the thing starts, never in the middle ----------
{const p=play;play=function(mode,id=nextTeam()){const l=mode==='training'?['train']:mode==='quest'?['q'+(G.tale?.n||1)]:G.nextRule?['match','daily']:['match',G.tale?null:howTeam(id)].filter(Boolean);const rule=G.nextRule;howFirst(l,()=>{G.nextRule=rule;p(mode,id)})}}
{const p=dailyPlay;dailyPlay=function(){if(['map','result'].includes(G.state))howFirst(['match','daily'],p)}}
{const p=miniPlay;miniPlay=function(id,bonus){howFirst([howMini(id)],()=>p(id,bonus))}}
{const p=duoPlay;duoPlay=function(){howFirst(['duo'],p)}}
{const p=RPG.play;RPG.play=()=>howFirst(['free'],p)}
{const p=map;map=function(){p();howFirst(['map'])}}
{const p=locker;locker=function(){p();howFirst(['locker'])}}
{const p=journey;journey=function(){p();if($('letter').hidden)howFirst(['journey'])}}
{const p=mailTitle;mailTitle=function(){if(G.ready&&!G.hold&&G.state==='title'&&$('intro').hidden&&!POST.now&&!howSeen('hello'))return howFirst(['hello'],p);p()}}
{const p=railAt;railAt=function(id){p(id);$('howgo').hidden=$('rail').hidden||id==='comics'||!$('mail').hidden}}
// how many goals are still needed, under the score, until he has won a few times
{const p=pips;pips=function(){p();const e=$('need'),n=3-wins(),on=G.mode==='match'&&my.wins<5&&n>0;e.hidden=!on;if(on)e.textContent=n===3?'3 GOALS TO WIN':n===2?'2 MORE GOALS':'1 MORE GOAL!'}}
// who has already played knows it: only new things get a card
function howOld(){const s=G.seen,set=k=>s['h-'+k]=1;if(s.how)return;if(my.wins||G.won){['hello','map','match'].forEach(set);CUP.slice(0,G.won).forEach(set);if(G.lw)set('legend');if(G.stars.titan)set('titan');if(G.stars.daily)set('daily')}
 if(my.ar.n){set('hello');set('free')}if(my.j.n>1||my.j.step)set('journey');for(let n=1;n<my.j.n||n===my.j.n&&my.j.step>1&&n<4;n++)set('q'+n);for(const k in my.mg)set(howMini(k));if(Object.keys(G.loot).length)set('locker');saw('how')}
function makeHow(){howOld();$('how').onclick=e=>{e.stopPropagation();if(e.target.closest('#howok'))howNext()};
 $('howgo').onclick=()=>{if(!G.hold&&!howOn)howShow(howNow(),null)};$('ghow').onclick=$('phow').onclick=()=>{if(!howOn)howShow(howNow(),null)}}
addEventListener('keydown',e=>{if(!howOn)return;e.stopImmediatePropagation();if(e.repeat||!['Enter','Space','Escape'].includes(e.code))return;e.preventDefault();howNext()},true);
repaint.push(()=>{if(howOn)howDraw()});
