// The way round the game: the rail at the side of every menu screen, the three cards on the home screen, one settings panel, and a pause for the matches.
const MENUS=['title','map','journey','games','comics','locker','badges'];
const RICON={home:'<path d="M50 12L10 48h11v38h22V60h14v26h22V48h11z"/>',
 gamego:'<path d="M28 28h44q20 0 24 26 3 26-9 26-7 0-17-15H30Q20 80 13 80 1 80 4 54q4-26 24-26z"/><path d="M30 38v18M21 47h18" stroke="var(--hole)" stroke-width="7"/><circle cx="66" cy="52" r="5.5" fill="var(--hole)"/><circle cx="77" cy="42" r="5.5" fill="var(--hole)"/>',
 comgo:'<path d="M6 20q24-8 41 4v62Q30 75 6 82zM94 20q-24-8-41 4v62q17-11 41-4z"/>',
 lockergo:'<path d="M34 12q16 12 32 0l28 15-9 25-14-5v41H29V47l-14 5-9-25z"/>',
 badgego:'<path d="M26 4h18l8 24-14 6zM74 4H56l-8 24 14 6z"/><circle cx="50" cy="62" r="32"/><path d="M50 42l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="var(--hole)"/>',
 mailgo:'<path d="M6 20h88L50 58z"/><path d="M6 32l44 38 44-38v50H6z"/>'};
const RNAME={home:'HOME',gamego:'GAMES',comgo:'COMICS',lockergo:'LOCKER',badgego:'BADGES',mailgo:'LETTERS'},RAT={title:'home',games:'gamego',comics:'comgo',locker:'lockergo',badges:'badgego'};
const rsvg=k=>`<svg viewBox="0 0 100 100">${RICON[k]}</svg>`;

// which screen is open, what is new, and whether the rail belongs here (never in play, never in a story)
function railAt(id){const mail=!$('mail').hidden,on=MENUS.includes(id)&&(id!=='comics'||!!$('cshelf'));$('rail').hidden=!on;$('gear').hidden=!on;document.body.classList.toggle('railed',on);if(!on)return;
 for(const k in RNAME){const b=$(k==='home'?'railhome':k),now=mail?k==='mailgo':RAT[id]===k;b.classList.toggle('at',now);now?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
 $('lockergo').classList.toggle('new',!!localStorage.getItem('acs-new'));$('badgego').classList.toggle('new',!!my.newB);mailButton()}
function nav(f){if(!G.ready||G.hold||!MENUS.includes(G.state))return;$('realms').hidden=true;if(!$('mail').hidden)mailClose();if(G.state==='comics'&&f!==comics){document.body.classList.remove('reading');CX.book=CX.zoom=null}Sound.pick(2);f()}

// ---------- the cards on the home screen ----------
let jpic=0;
function journeyPic(){if(jpic||!world)return;jpic=1;try{$('jpic').src=picture({a:[['adam',-.36,2.2,'point','joy',.15],['layla',.42,1.9,'cheer','joy',-.25]],c:[[.1,1.0,4.6],[.02,.98,2],40,.62]},360,400)}catch(e){console.warn(e)}}
function homeCards(){const n=nextTeam(),all=cupWon()>=5,j=my.j.n;$('cuporb').innerHTML=all?orb(CUP[0],true):orb(n,true);if(all)$('cuporb').firstChild.style.backgroundPosition='100% 100%';
 $('cupname').textContent=G.cup?'LEGEND CUP':'GALAXY CUP';$('cupsub').textContent=all?'PLAY AGAIN':'NEXT: '+TEAMS[n].name;
 $('jsub').textContent=j>READY?'PLAY AGAIN':ME.story[j-1].name;
 const r=RPG.REALM[my.ar.realm]?my.ar.realm:'lightning',c='#'+RPG.REALM[r].tint.toString(16).padStart(6,'0');$('arenago').style.setProperty('--c',c);$('fmicon').innerHTML=RPG.icon(r);$('fmsub').textContent=RPG.REALM[r].n}

// ---------- settings: everything in one place ----------
const SETS=[['MUSIC AND SOUND',()=>Sound.on,()=>$('mute').click()],['VOICES',()=>Sound.talk,()=>$('voice').click()],['EASY CUP MATCHES',()=>easy,()=>$('easy').click()],['AIM HELP',()=>my.ar.help,()=>{my.ar.help=!my.ar.help;keep()}],['CALM CAMERA',()=>my.ar.calm,()=>{my.ar.calm=!my.ar.calm;keep()}],['FEWER EFFECTS',()=>my.ar.lite,()=>{my.ar.lite=!my.ar.lite;keep()}]];
function setsDraw(){$('setlist').innerHTML=SETS.map(([t,on],i)=>`<button data-s="${i}" role="switch" aria-checked="${!!on()}"><span>${t}</span><i></i></button>`).join('')}
function settings(on){$('sets').hidden=!on;Sound.good();if(on){easyButton();setsDraw()}}

// ---------- pause for cup matches, two players, training and the small games ----------
let leaveTo=null;
function askLeave(f){if(G.hold)return;leaveTo=f;G.hold=true;inp.x=inp.y=0;for(const k in keys)keys[k]=0;if(Sound.shut)Sound.shut();$('gpause').hidden=false;Sound.good()}
function resume(){if($('gpause').hidden)return;$('gpause').hidden=true;G.hold=false;leaveTo=null;Sound.good()}
function makeMenu(){for(const k in RICON)$(k==='home'?'railhome':k).insertAdjacentHTML('afterbegin',rsvg(k));
 $('railhome').onclick=()=>nav(home);$('gamego').onclick=()=>nav(games);$('comgo').onclick=()=>nav(comics);$('lockergo').onclick=()=>nav(locker);$('badgego').onclick=()=>nav(badges);$('mailgo').onclick=()=>nav(()=>{mailbox();railAt(G.state)});
 $('gear').onclick=()=>settings(true);$('setok').onclick=()=>settings(false);$('setlist').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;SETS[b.dataset.s][2]();Sound.good();setsDraw()};
 $('filmgo').addEventListener('click',()=>{$('sets').hidden=true;if(G.state!=='title')home()},true);
 const go_=$('home').onclick;$('home').onclick=()=>askLeave(go_);$('mquit').onclick=()=>askLeave(miniQuit);$('gresume').onclick=resume;$('gleave').onclick=()=>{const f=leaveTo;$('gpause').hidden=true;G.hold=false;leaveTo=null;f?.()};
 $('epower').onclick=()=>{home();if(G.state==='title'){$('letter').hidden||closeLetter();RPG.enter()}};
 addEventListener('keydown',e=>{if($('gpause').hidden&&$('sets').hidden)return;e.stopImmediatePropagation();if(e.repeat||!['Escape','Enter'].includes(e.code)||e.target.closest?.('button')&&e.code==='Enter')return;$('sets').hidden?resume():settings(false)},true)}
