// The cartoon film. It plays by itself the first time only; after that the FILM button shows it. iPads allow no sound before a touch, so it waits for one tap.
const film=$('film'),opening=$('intro');let filmUrl='',filmTurn=0,filmEnd=0;
const filmSound=()=>{Sound.filming=false;if(Sound.src)Sound.src.g.gain.setTargetAtTime(.5,Sound.ac.currentTime,.6);saw('film');Sound.hush(false)};
function closeFilm(){if(opening.hidden)return;clearTimeout(filmEnd);filmTurn++;film.pause();if(melt){melt=null;thin()}landed();opening.hidden=true;opening.className='';adam&&(adam.pos.y=0);filmSound();if(G.ready){G.hold=false;camCut=true;mailTitle()}}
// The film's last slide turns into the menu: the 3D Adam takes over in the same place and pose, then jumps up onto his ball while the camera swings round.
POSES.glide=(r,t)=>{const b=Math.sin(t*9)*.008;r.shift.set(.03,-.345,0);spine(r,[-.16,0,.12],[-.10,0,.10],[-.08+b,0,.08],[-.02,0,-.06],[-.08,0,-.08]);both((q,m)=>{r.leg(q,v3(m*.21,.075,-.235),v3(m*.1,0,1),v3(m*.5,-.55,1),1.35);r.arm(q,v3(m*.58,.66+b*2+(m<0?-.06:0),.12),v3(0,-.8,-.6),turn(0,0,m*.35))})};
const LAND={az:-.5,d:3.4,h:.47,tx:-.27,ty:.57,fov:21};let melt=null;
function landed(){const h=opening.querySelector('h1');h.style.cssText='';$('title').classList.remove('land')}
// drawn once behind the film, so the iPad has everything ready when the slide comes
let warm=false;function warmUp(){if(warm||!G.ready||G.state!=='title')return;warm=true;fx.conf.visible=true;adam.set('glide');tick(.001);draw();fx.conf.visible=false}
function landFilm(){if(melt||opening.hidden)return;if(!G.ready||G.state!=='title')return closeFilm();clearTimeout(filmEnd);
 melt={t:0,n:0,st:G.st,x:adam.pos.x,z:adam.pos.z,calm:my.ar.calm};$('title').classList.remove('pop');$('title').classList.add('land');$('note').hidden=true;
 if(!melt.calm){adam.set('glide');adam.face('joy');fx.conf.visible=true;fx.conf.material.uniforms.o.value.set(melt.x,0,melt.z-5)}
 camCut=true;tick(.001);people.forEach(p=>p.update(.01,G.real,cam,true));draw();G.hold=false;filmSound()}
function meltGo(){opening.className='title land';
 const h=opening.querySelector('h1'),to=$('title').querySelector('h1'),a=h.getBoundingClientRect(),b=to.getBoundingClientRect(),s=getComputedStyle(to),k=parseFloat(s.fontSize)/parseFloat(getComputedStyle(h).fontSize);
 h.style.transform=`translate(${b.left-a.left}px,${b.top-a.top}px) scale(${k})`;h.style.webkitTextStrokeWidth=parseFloat(s.webkitTextStrokeWidth)/k+'px';h.style.letterSpacing='-.02em'}
// the confetti runs out piece by piece
function thin(){const g=fx.conf.geometry,n=170,id=setInterval(()=>{const on=G.state==="title"&&!melt&&fx.conf.visible;g.instanceCount-=3;if(on&&g.instanceCount>0)return;clearInterval(id);g.instanceCount=n;if(on)fx.conf.visible=false},60)}
const menuShot=STATES.title;STATES.title=(dt,rdt)=>{menuShot(dt,rdt);if(!melt)return;if(G.st<melt.st){melt=null;return}
 const L=melt,p=adam.pos;L.st=G.st;if(L.n<3){if(++L.n===3)meltGo()}else L.t+=rdt;const t=L.t,far=t>=2.1;
 if(!L.calm){const k=smooth(clamp((t-.3)/1.55)),up=clamp((t-.62)/.5),s=Math.max(innerWidth/1276,innerHeight/720),f0=2*Math.atan(Math.tan(LAND.fov*Math.PI/360)*innerHeight/720/s)*180/Math.PI;
  const a1=.28+Math.sin(G.real*.35)*.10,a=lerp(LAND.az,a1,k),d=lerp(LAND.d,4.4,k),ox=lerp(LAND.tx,-.85,k);
  p.y=Math.sin(up*Math.PI)*.13;adam.ease=t<.62?16:9;if(t<.62){adam.set('glide');adam.face('joy')}
  if(t<.5&&Math.random()<rdt*40)fx.spark(v3(p.x+(Math.random()-.5)*.6,.05,p.z+.1),1,0xa9d88a,2,.15,.4);
  if(up>=1&&!L.hit){L.hit=1;Sound.whoosh();fx.spark(p.clone().setY(.06),14,0xa9d88a,2.6,.16,.45)}
  const b=clamp((t-.45)/.7),bx=-.37-(1-smooth(b))*3.2;roll(Math.abs(bx-ball.position.x),v3(1,0,0));ball.position.set(bx,.18,L.z+.19);
  look(v3(p.x+Math.sin(a)*d+ox,lerp(LAND.h,1.15,k),L.z+Math.cos(a)*d),v3(p.x+ox,lerp(LAND.ty,.80,k),L.z),lerp(f0,34,smooth(clamp((t-.2)/.9))),99);camCut=true}
 if(t>1.3&&!opening.hidden){landed();$('title').classList.add('pop');filmTurn++;film.pause();opening.hidden=true;opening.className=''}
 if(far){melt=null;$('title').classList.remove('pop');p.y=0;adam.ease=16;camCut=true;mailTitle();thin()}};
async function openFilm(tapped){const turn=++filmTurn,live=()=>turn===filmTurn&&!opening.hidden;clearTimeout(filmEnd);opening.hidden=false;opening.className='';G.hold=true;Sound.hush(true);Sound.filming=true;Sound.tuneRaw??=modelBytes('theme.mp3');
 try{ // played from memory: iPad video asks for parts of a file, which a saved offline copy cannot answer
  if(!filmUrl){const r=await fetch('intro.mp4');if(!r.ok)throw Error('film');filmUrl=URL.createObjectURL(new Blob([await r.blob()],{type:'video/mp4'}));film.src=filmUrl}
  if(!live())return;film.currentTime=0;if(Sound.on&&Sound.ac?.state!=='running'){Sound.start();await pause_(250);if(!live())return;if(Sound.ac?.state!=='running'){opening.className='wait';if(Sound.ac)Sound.loadTune();return}}
  await roll_(turn)}catch{if(live())closeFilm()}}
// The Adam FC song starts with the first picture and carries on into the menu. The film's own sound is used only if the song cannot load.
const pause_=ms=>new Promise(r=>setTimeout(r,ms));
async function roll_(turn){const live=()=>turn===filmTurn&&!opening.hidden;opening.className='';film.muted=true;if(!Sound.on)return film.play();
 for(let i=0;i<20&&Sound.ac?.state!=='running';i++)await pause_(50);if(Sound.ac)await Promise.race([Sound.loadTune(),pause_(4000)]);if(!live())return;
 if(!Sound.tune)film.muted=false;await film.play().catch(()=>{film.muted=true;return film.play()});if(live()&&Sound.tune&&!Sound.src)Sound.sing(.7)}
film.ontimeupdate=()=>{if(melt)return;warmUp();opening.classList.toggle('title',film.currentTime>12.9);if(film.currentTime>14.5)landFilm()};
film.onended=()=>landFilm();film.onerror=()=>{if(filmUrl)closeFilm()};
opening.onclick=()=>{if(melt)return closeFilm();if(!opening.classList.contains('wait'))return;Sound.start();roll_(filmTurn).catch(()=>closeFilm())};
$('skip').onclick=e=>{e.stopPropagation();closeFilm()};$('filmgo').onclick=()=>openFilm();
addEventListener('keydown',e=>{if(opening.hidden)return;e.stopImmediatePropagation();if(opening.classList.contains('wait')&&e.code!=='Escape')opening.click();else closeFilm()},true);
document.addEventListener('visibilitychange',()=>{if(opening.hidden||film.ended||melt)return;if(document.hidden)film.pause();else if(!opening.classList.contains('wait'))film.play().catch(()=>opening.className='wait')});
if(!G.seen.film&&!Q.has('nofilm'))openFilm();
// Offline: once everything is saved on the iPad, a small note says so. If saving is cut short, it starts again and carries on with the files still missing.
try{if('serviceWorker' in navigator&&(location.protocol==='https:'||Q.has('sw'))){let again=0;const watched=new WeakSet(),
 watch=r=>{const w=r.installing;if(!w||watched.has(w))return;watched.add(w);let ok=false;w.addEventListener('statechange',()=>{if(w.state==='installed')ok=true;else if(w.state==='redundant'&&!ok&&again++<15)setTimeout(()=>save_().catch(()=>{}),2500)})},
 save_=async()=>{const r=await navigator.serviceWorker.register('sw.js');r.addEventListener('updatefound',()=>watch(r));watch(r);if(again)r.update().catch(()=>{})};
 save_().catch(()=>{});navigator.serviceWorker.ready.then(r=>{const c=new MessageChannel();c.port1.onmessage=e=>{$('offline').hidden=!e.data};r.active.postMessage('verify',[c.port2])}).catch(()=>{})}}catch{}
