// One attack: run, dodge sliding defenders, beat their captain in a timing duel, then shoot past the keeper.
// World: Adam runs towards +Z, so the right of the screen is -X.
const $=id=>document.getElementById(id),Q=new URLSearchParams(location.search);
const TUNE={run:7.2,side:6.2,warn:.62,slide:8.6,captain:58,range:60,charge:.85,ring:1.35,band:.095,perfect:.04,keeperSpeed:2.7,time:60,crown:1.56};
const G=window.G={state:'load',st:0,t:0,slow:1,slowTo:1,goals:0,tries:0,help:0,energy:0,mode:'training',pick:'bolt',results:[],won:+(localStorage.getItem('acs-won')||0),stars:JSON.parse(localStorage.getItem('acs-stars')||'{}'),cup:0,lw:+(localStorage.getItem('acs-legend')||0),loot:JSON.parse(localStorage.getItem('acs-loot')||'{}'),extra:'none',air:null,best:0,learned:[],powered:false,aim:{x:0,y:1},charge:0,seen:JSON.parse(localStorage.getItem('acs-seen')||'{}')};
const saw=k=>{G.seen[k]=1;localStorage.setItem('acs-seen',JSON.stringify(G.seen))};
THREE.ColorManagement.enabled=false;
const R=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=false;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(56,1.4,.08,900);
// sharpness steps; the last two also halve the sparks and remove snow and embers
const LEVELS=[2,1.6,1.3,1];let level=Q.has('q')?+Q.get('q'):0;
let titleX=1;function resize(){G.lite=level>1;titleX=1+(parseFloat(getComputedStyle($('mute')).right)>40?.45:0);const pr=Math.min(devicePixelRatio||1,LEVELS[level]);R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();fx?.size(innerWidth,innerHeight,pr)}
let world,fx,adam,keeper,captain,foes=[],ball,spin;const vel=v3(),bvel=v3(),people=[];

// ---------- words, buttons ----------
function pop(s,c=''){const p=$('pop');p.className='';p.textContent=s;void p.offsetWidth;p.className='go '+c}
function moveName(s){const n=$('name');n.className='';n.textContent=s||'';if(s){void n.offsetWidth;n.className='go'}}
const hint=(id,on)=>$(id).classList.toggle('hint',!!on);
function energy(n){const c=cost(),was=G.energy;G.energy=clamp(G.energy+n,0,100);$('arc').style.strokeDasharray=Math.min(100,G.energy/c*100)+' 100';const f=G.energy>=c&&!G.powered;$('power').classList.toggle('full',f);if(f&&was<c){Sound.ready();fx.spark(adam.pos.clone().setY(1),24,0x55d4ff,4,.2)}hint('power',f)}
const go=s=>{if(s==='run'&&G.live){s='live';if(G.state!=='start')liveBack()}else if(G.state==='live'&&s!=='live')liveLeave(s);$('hud').classList.toggle('cine',!['start','run','live','aim','strike'].includes(s));if(s==='cutin'||s==='start')$('pop').className='';G.state=s;G.st=0;G.sub=0};
const wait=(ms,f)=>{const n=G.round;G.later.push({at:G.real+ms/1000,f:()=>n===G.round&&f()})};G.later=[];G.real=0;G.round=0;

// ---------- input ----------
const capture=(el,e)=>{try{el.setPointerCapture(e.pointerId)}catch{}};
const inp={x:0,y:0},keys={};let stick=null,shot=null;
$('pad').onpointerdown=e=>{if(stick)return;const s=$('stick'),b=s.getBoundingClientRect(),h=b.width/2,near=Math.hypot(e.clientX-b.x-h,e.clientY-b.y-h)<h*1.43;stick={id:e.pointerId,x:near?b.x+b.width/2:e.clientX,y:near?b.y+b.height/2:e.clientY};if(!near){s.style.left=e.clientX-h+'px';s.style.bottom=innerHeight-e.clientY-h+'px'}capture($('pad'),e);moveStick(e)};
function moveStick(e){if(!stick||e.pointerId!==stick.id)return;let x=(e.clientX-stick.x)/56,y=(stick.y-e.clientY)/56;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}inp.x=x;inp.y=y;$('stick').firstChild.style.transform=`translate(${x*48}px,${-y*48}px)`}
$('pad').onpointermove=moveStick;const endStick=e=>{if(stick&&e.pointerId===stick.id){stick=null;inp.x=inp.y=0;const s=$('stick');s.style.left=s.style.bottom='';s.firstChild.style.transform=''}};$('pad').onpointerup=$('pad').onpointercancel=endStick;
const press=(id,down,up,move)=>{const b=$(id);b.onpointerdown=e=>{if(G.tapped===e.timeStamp)return;capture(b,e);b.classList.add('down');down(e)};b.onpointerup=b.onpointercancel=e=>{b.classList.remove('down');up?.(e,e.type==='pointercancel')};if(move)b.onpointermove=move};
press('dodge',e=>G.state==='live'?lvDodgeDown(e):dodge(),()=>lvDodgeUp(),e=>lvDodgeMove(e));press('pass',e=>G.state==='live'?lvPassDown(e):pass(),(e,lost)=>lvPassUp(lost),e=>lvPassMove(e));press('power',()=>powerDown(),e=>powerUp(e));
press('shoot',e=>{if(G.state==='live')return lvShootDown(e);if(startAim())shot={id:e.pointerId,x:e.clientX,y:e.clientY}},(e,lost)=>{if(LV?.aim)return lvShootUp(lost);if(shot&&e.pointerId===shot.id){shot=null;lost?cancelAim():strike()}},e=>{if(LV?.aim)return lvShootMove(e);if(shot&&e.pointerId===shot.id){const k=Math.min(innerWidth,1180)/1180*105;G.aim.x=clamp((e.clientX-shot.x)/k,-1,1);G.aim.y=clamp(.42+(shot.y-e.clientY)/k*.6,0,1)}});
// a tap skips the cut-in and the goal party
function skip(){if((G.state==="cutin"&&!G.sub||G.state==="cast")&&G.st>.2){G.st=9;return true}if(G.state==="goal"&&G.st>1.6&&!G.over){G.over=true;again(300);return true}if((G.state==='saved'||G.state==='lost')&&G.st>1.4&&!G.over){G.over=true;again(250);return true}if(G.state==="replay"&&rp?.t>.25){endReplay();return true}return false}
addEventListener('click',()=>Sound.start(),true);addEventListener("pointerdown",e=>{Sound.start();if(G.hold)return;if(ringTap()||showTap(e)||skip())G.tapped=e.timeStamp},true);
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.code;keys[k]=1;Sound.start();if(RPG.keydown(k)){e.preventDefault();return}if(G.state==='title'&&(k==='Enter'||k==='Space'))return $('play').click();if(['Space','Enter','KeyK','KeyL'].includes(k)){e.preventDefault();if(ringTap()||showTap(e)||skip())return}if(liveKey(k))return;if(k==='Space')dodge();if(k==='KeyJ')pass();if(k==='KeyL')usePower();if(/^Digit[1-5]$/.test(k)&&!G.powered)choose(ORDER[k[5]-1]);if(k==='ArrowLeft'){swipe(-1);showSwipe('L')}if(k==='ArrowRight'){swipe(1);showSwipe('R')}if(k==='ArrowUp')showSwipe('U');if(k==='KeyK')startAim()});
addEventListener('keyup',e=>{keys[e.code]=0;if(RPG.keyup(e.code)||liveKeyUp(e.code))return;if(e.code==='KeyK'&&G.state==='aim')strike()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;if(LV){LV.press=LV.pp=null;lvAimEnd()}if(shot){shot=null;cancelAim()}});
function input(){const x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),y=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);return x||y?{x:x/(Math.hypot(x,y)||1),y:y/(Math.hypot(x,y)||1)}:inp}
$('mute').onclick=e=>{e.stopPropagation();Sound.start();$('mute').classList.toggle('off',!Sound.mute())};$('mute').classList.toggle('off',!Sound.on);
$('play').onclick=()=>G.state==='title'&&map();$('teams').onclick=e=>{const b=e.target.closest('[data-team]');if(b&&!b.disabled&&G.state==='map')play('match',b.dataset.team)};$('back').onclick=home;$('train').onclick=()=>G.state==='title'&&play('training');$('more').onclick=()=>G.mode==='mini'?miniMore():G.bonus?bonusGo():G.tale?(G.won_?done_():step()):G.mode==='duo'?duoPlay():G.daily?dailyPlay():play('match',G.go);$('menu').onclick=()=>G.mode==='mini'?miniQuit():G.tale?journey():G.mode==='duo'?home():map();$('home').onclick=()=>G.tale?journey():G.mode==='match'?map():home();$('duo').onclick=()=>G.state==='title'&&duoPlay();$('duogo').onclick=duoGo;$('duoback').onclick=home;$('daily').onclick=dailyPlay;$('comic').onclick=()=>{if(G.state==='comic'&&G.st>.5)comicEnd()};$('lback').onclick=map;$('cupflip').onclick=()=>{G.cup=G.cup?0:1;Sound.whoosh();map()};$('shelves').onclick=e=>{const b=e.target.closest('[data-loot]');if(b&&!b.disabled)lockerPick(b)};document.addEventListener('visibilitychange',()=>Sound.sleep(document.hidden));
// swipes, for bending the Comet Curve; a tap on the picker or beside it
let sw=null;addEventListener('pointerdown',e=>{if(G.hold)return;sw={id:e.pointerId,x:e.clientX,y:e.clientY};if(G.picking&&!G.holding){const o=e.target.closest?.('[data-p]');o?choose(o.dataset.p):closePick();G.tapped=e.timeStamp}},true);
addEventListener('pointermove',e=>{if(sw&&e.pointerId===sw.id&&G.state==='show'){const x=e.clientX-sw.x,y=e.clientY-sw.y;if(Math.max(Math.abs(x),-y)>42){sw=null;showSwipe(Math.abs(x)>-y?(x>0?'R':'L'):'U')}return}if(sw&&e.pointerId===sw.id&&Math.abs(e.clientX-sw.x)>46){const s=Math.sign(e.clientX-sw.x);sw.x=e.clientX;swipe(s)}},true);

// ---------- starting an attack ----------
function begin(first){liveOff();miniOff();RPG.off();
 G.round++;G.tries++;G.clock=TUNE.time;G.dodge=null;G.cool=0;G.charge=0;G.launched=G.over=false;G.stumble=0;G.slow=G.slowTo=1;G.beaten=false;G.tried=0;shot=null;moveName();fx.trail=0;fx.clear();fx.conf.visible=fx.hands.visible=fx.aim.visible=fx.ring.visible=fx.back.visible=fx.orb.visible=fx.bang.visible=false;fx.warn.forEach(w=>w.visible=false);$('tap').hidden=$('replay').hidden=true;show.on=false;fx.arrow.rotation.z=0;fx.arrow.position.y=-.34;world.group.visible=true;
 people.forEach(p=>{p.upright();p.o.visible=true;p.pos.y=0;p.ease=16;p.shade.visible=true});
 adam.pos.set(0,0,first?1:4);adam.yaw=0;adam.set('hero');$('shoot').classList.add('dim');G.style=[];G.idle=0;adam.face('grin');adam.c.u.power.value=0;vel.set(0,0,0);bvel.set(0,0,0);
 let s=Math.random()<.5?1:-1;foes.forEach((f,i)=>{s=-s;f.a.pos.set(s*(1.5+Math.random()*4),0,[17,31,45][i]+Math.random()*2);f.a.yaw=Math.PI;f.a.set('ready');f.a.face('fierce');f.st="wait";f.t=0;f.near=9;f.bot=0});
 captain.pos.set(0,0,TUNE.captain);captain.yaw=Math.PI;captain.set('stand');captain.face('smirk');keeper.pos.set(0,0,GOAL-.7);keeper.yaw=Math.PI;keeper.set('keeper');keeper.face('fierce');
 ball.position.set(-.37,.18,adam.pos.z+.19);if(G.powered){G.powered=false;$('power').classList.remove('on')}energy(0);G.fromTitle=first;go('start');$('fade').classList.remove('on');['dodge','shoot','power'].forEach(b=>hint(b,b==='power'&&G.energy>=100));camCut=!first;setup()
}
// A scene stays until its spoken line is finished and there was time to read the words. A tap moves on sooner.
const told=()=>G.real>=(G.readTill||0)&&!Sound.talking();
function rest(){if(!G.over&&(G.st>G.rest&&told()||G.st>8)){G.over=true;again(250)}}
function again(ms){wait(ms-230,()=>$('fade').classList.add('on'));wait(ms,next)}

// ---------- actions ----------
function dodge(){if(G.state!=='run'||G.dodge||G.cool>0||G.air)return;const i=input();let s=Math.abs(i.x)>.3?-Math.sign(i.x):0;
 if(!s){const f=foes.filter(f=>f.st==='warn'||f.st==='slide').sort((a,b)=>a.a.pos.distanceTo(adam.pos)-b.a.pos.distanceTo(adam.pos))[0];s=f?(f.a.pos.x>adam.pos.x?-1:1):(adam.pos.x>0?-1:1)}
 if(Math.abs(adam.pos.x+s*2.4)>WIDE-.6)s=-s;G.dodge={t:0,s};const near_=foes.filter(f=>['warn','slide','chase'].includes(f.st)).sort((a,b)=>a.a.pos.distanceTo(adam.pos)-b.a.pos.distanceTo(adam.pos))[0];G.dodge.m=G.lastSkill=pickSkill(i,near_);Sound.whoosh();fx.spark(adam.pos.clone().setY(.1),10,0xdff4ff,2.4,.14,.4);hint('dodge',0)}
const inRange=()=>!quest(2)&&adam.pos.z>TUNE.range&&(G.beaten||captain.pos.z<adam.pos.z-1);
function startAim(){if(G.state==='run'&&quest(2)&&adam.pos.z>20)pop('PASS FIRST!','tip');if(G.state!=='run'||G.dodge||!inRange())return false;if(G.drawOK&&!G.powered)return startDraw();go('aim');G.charge=0;G.aim.x=0;G.aim.y=.42;fx.aim.visible=true;Sound.charge();hint('shoot',0);saw('shoot');return true}
function cancelAim(){if(G.state==='aim'){fx.aim.visible=false;go('run')}}
const target=()=>v3(-G.aim.x*(GW-.22),.24+G.aim.y*(GH-.48),GOAL+.1);
const keeperSpeed=()=>TUNE.keeperSpeed*(team.k||1)*(1-.14*G.help)*(G.dazzle?.6:1);   // G.help: 0-3, grows after a failed attack and shrinks after a goal
const speed=()=>12+14*Math.max(.12,G.charge);
function open(p,sp){if(walled(p))return false;if(team.boss||team.look&&Math.abs(p.x)>.5)return true;const T=ball.position.distanceTo(p)/sp,lx=Math.abs(p.x-keeper.pos.x),reach=p.y>1.6?.62:.95;return lx-reach>keeperSpeed()*Math.max(0,T-.15)}
// a shot that is nearly right is nudged into the nearest gap; more so after misses
function nudge(){const sp=speed();if(open(target(),sp))return;const ax=G.aim.x,ay=G.aim.y;for(let r=.08;r<=.20+.17*G.help;r+=.06)for(let i=0;i<12;i++){G.aim.x=clamp(ax+Math.cos(i*.524)*r,-1,1);G.aim.y=clamp(ay+Math.sin(i*.524)*r,0,1);if(open(target(),sp))return}G.aim.x=ax;G.aim.y=ay}
function strike(){if(G.state!=='aim')return;recStart();snap('shot','BOOM!',.42);fx.aim.visible=false;if(!G.powered)nudge();G.to=target();G.sp=speed();if(G.powered){G.short=!!G.seen['cut-'+G.powered];go('cutin');moveName(POWERS[G.powered].name);Sound.charge();if(G.powered==='dragon')Sound.roar();hideWorld()}else go('strike')}
function launch(){G.launched=true;G.from=ball.position.clone();G.ft=0;const b=G.bolt;Sound.kick(b?1:.5+G.charge*.5);if(b)Sound.thunder();const P=POWERS[G.powered||'bolt'];fx.boom(ball.position.clone(),b?3.4:1.3,b?P.glow:0xffd21f);fx.spark(ball.position,b?60:18,b?P.glow:0xffffff,b?8:4,.2,.7);fx.trail=b?G.lastTrail=2:shotTrail();
 const lx=Math.abs(G.to.x-keeper.pos.x);G.kx=keeper.pos.x;G.dive=Math.sign(G.to.x-G.kx)||1;G.far=lx;
 if(b){energy(-P.cost);if(G.powered==='comet'){const s=G.cs=Math.abs(G.to.x)>.4?Math.sign(G.to.x):G.dive;G.dive=s;if(Math.abs(G.to.x)<1.6)G.to.x=s*1.6;G.c1=v3(-s*7.5,1.4,GOAL-13);G.mid=v3(-s*5.4,1.9,GOAL-7);return go('comet')}if(G.powered==='dragon'){dragon.hide();return go('dragon')}}
 const shut=walled(G.to);if(b){G.sp=34;G.plan=shut?'clash':team.wall||lx>2.0?'goal':'clash'}else if(shut&&team.pull){G.to.set(G.kx,1.0,GOAL-.95);G.far=0;G.plan='save'}else G.plan=shut?'block':open(G.to,G.sp)?'goal':'save';if(G.plan==='goal')saw('hint-'+G.team);teamShot(G.to);G.T=G.from.distanceTo(G.to)/G.sp;go('flight')}
function ringStart(then){$('tap').textContent='TAP!';G.ring={r:1,then,done:0};fx.ring.visible=true;const x=G.state==="clash"?-.62:0;fx.ring.position.x=x;$("tap").style.top="50%";$("tap").style.left=50+x*50/cam.aspect+"%";$("tap").hidden=false}
function ringTap(){const g=G.ring;if(!g||g.done||g.r>.93)return false;const e=Math.abs(g.r-.32);g.done=e<TUNE.band?(e<TUNE.perfect?2:1):-1;G.ringEnd();return true}
G.ringEnd=()=>{const g=G.ring;fx.ring.visible=false;$('tap').hidden=true;G.ring=null;g.then(g.done)};
function ringTick(rdt){const g=G.ring;if(!g)return;g.r-=rdt/TUNE.ring/(1+.2*G.help)*(g.r>.45?1:.72);const u=fx.ring.material.uniforms;u.r.value=Math.max(0,g.r);u.ok.value=Math.abs(g.r-.32)<TUNE.band?1:0;if(g.r<.12){g.done=-1;G.ringEnd()}}
function lose(from){if(G.state==="lost")return;G.rest=2.3;if(G.air)land();skillEnd();record(false);G.help=Math.min(3,G.help+1);go("lost");G.slow=G.slowTo=1;adam.face('shock');Sound.bonk();Sound.bad();pop('OOPS!','sad');fx.boom(ball.position.clone().setY(.5),1.8,0xffd21f);bvel.copy(from).multiplyScalar(5).setY(3.4);if(G.powered){G.powered=false;$('power').classList.remove('on');energy(0)}if(team.decoys)tip();else wait(600,()=>say('miss'))}
function goal(){record(true);homeGoal();snap('goal','GOAL!',.12);petGoal();G.help=Math.max(0,G.help-1);G.goals++;$('gn').textContent=G.goals;world.score(G.goals);world.ripple.value.set(ball.position.x,ball.position.y,0,0);world.hype.value=1.3;Sound.goal();fx.trail=0;fx.boom(ball.position.clone(),G.bolt?2.3:1.6,0xbaff37);fx.spark(ball.position,50,0xbaff37,7,.24,1);pop(G.volley?'TEAM GOAL!':'GOAL!',G.volley?'big team':'big');go('goal');G.slow=.5;G.slowTo=1;G.wow=G.bolt&&!G.seen.wow;if(G.bolt)saw('wow')}
function saved(msg='SAVED!'){G.rest=2.1;record(false);if(G.plan==='block'){msg=team.learn?'LEARNED!':'BLOCKED!';keeper.set('hold')}G.help=Math.min(3,G.help+1);pop(msg,'sad');if(G.plan==='block'||walled(G.to)||team.pull&&G.mag)tip();else wait(450,()=>say('miss'));Sound.bonk();Sound.ooh();fx.trail=0;fx.orb.visible=false;fx.boom(ball.position.clone(),1.8,0x44e08a);keeper.face('joy');adam.face('grit');go('saved');G.slow=G.slowTo=1;const s=G.dive;bvel.set(s*3.4,3.2,-4.5)}

// ---------- each moment of the game ----------
const cp=v3(),cl=v3(),P0=v3(),L0=v3();let cf=56,camCut=true,camEase=6;
const look=(p,l,f=56,e=6)=>{cp.copy(p);cl.copy(l);cf=f;camEase=e};
const tumble=(a,k,dir=1,h=.7)=>{a.tilt(turn(dir*k*Math.PI*2,0,0),.45);a.c.root.position.y+=Math.sin(k*Math.PI)*h};
function dribble(dt){const f=v3(Math.sin(adam.yaw),0,Math.cos(adam.yaw)),sp=vel.length(),w=.46+.20*(.5+.5*Math.sin(adam.phase));P0.copy(adam.pos).addScaledVector(f,w).addScaledVector(v3(f.z,0,-f.x),-.08);P0.y=.18;ball.position.lerp(P0,1-Math.exp(-dt*22));roll(sp*dt,f)}
function roll(d,f){if(d>1e-5)spin.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v3(f.z,0,-f.x).normalize(),d/.18))}
const chase=()=>look(v3(adam.pos.x*.86,2.75,adam.pos.z-3.8),v3(adam.pos.x*.93,.85,adam.pos.z+3.6),56,9);
const STATES={
 title(){adam.set('hero');adam.face(G.real%3.6>3.48?'blink':'grin');const a=.28+Math.sin(G.real*.35)*.10;look(v3(adam.pos.x+Math.sin(a)*4.4-titleX,1.15,adam.pos.z+Math.cos(a)*4.4),v3(adam.pos.x-titleX,.80,adam.pos.z),34,3)},
 start(dt){const d=G.live?1.5:G.fromTitle?1.3:.8;if(G.live)lvCam();else if(G.st<d*.45){if(G.fromTitle)look(v3(adam.pos.x+2.6,1.3,adam.pos.z+1.2),v3(0,.9,adam.pos.z+.4),48,5);else chase()}else chase();if(G.st>d){Sound.whistle();adam.face('fierce');go('run')}},
 run(dt){
  G.clock-=dt;if(G.clock<=0){G.clock=0;return lose(v3(0,0,-.4))}
  const i=helpRun(input(),dt),m=Math.hypot(i.x,i.y),k=m>.2?1/Math.max(m,.75):0,b=(G.powered?1.1:1)*(G.rule==='turbo'?1.35:1);let tx=-i.x*k*TUNE.side*b,tz=(i.y>0?i.y*TUNE.run:i.y*3)*k*b;if(G.ouch>0){tx*=.3;tz*=.3}
  if(Math.abs(i.x)>.2&&i.y>-.3)tz=Math.max(tz,2.4);
  const d=G.dodge;if(d){const K=SK[d.m];d.t+=dt/K.T;tx=d.s*K.side*(K.out?Math.cos(Math.min(1,d.t)*Math.PI)*1.25:1);tz=K.fwd<3?lerp(K.fwd,6,step01(.4,.8,d.t)):Math.max(tz,K.fwd);if(d.t>=1){G.dodge=null;G.cool=.18;skillEnd()}else skillPose(d.m,d.t,d.s)}else G.cool-=dt;
  const icy=onIce(dt);if(icy&&!d){tz*=.55;tx*=.6;if(!G.slip)Sound.slip();if(Math.random()<dt*20)fx.spark(adam.pos.clone().setY(.08),1,0xe8fbff,1.6,.16,.4)}G.slip=icy;
  vel.lerp(P0.set(tx,0,tz),1-Math.exp(-dt*(d?16:icy?1.8:9)));const wasZ=adam.pos.z;adam.pos.addScaledVector(vel,dt);if(team.pull||team.flames)teamRun(dt,wasZ);adam.pos.x=clamp(adam.pos.x,-WIDE+.5,WIDE-.5);adam.pos.z=clamp(adam.pos.z,.5,GOAL-8.5);
  const sp=vel.length(),was=adam.phase;let y=sp>.4?Math.atan2(vel.x,Math.max(vel.z,.6)):0;adam.yaw=G.dodge?adam.yaw:lerp(Math.atan2(Math.sin(adam.yaw),Math.cos(adam.yaw)),y,1-Math.exp(-dt*12));
  adam.phase+=sp*dt*2.35;if(sp>1&&Math.floor(was/Math.PI)!==Math.floor(adam.phase/Math.PI)&&!G.dodge)Sound.step();
  if(!G.dodge){adam.effort=icy?1.25:clamp(sp/6.4,.2,1);if(icy)adam.phase+=dt*13;adam.lean=vel.x*-.03+(icy?Math.sin(G.real*9)*.16:0);adam.set(sp>.6?'sprint':'ready')}
  if(sp>5&&Math.random()<dt*14)fx.spark(adam.pos.clone().setY(.06),1,0xa9d88a,1.4,.12,.4);
  if(G.dodge)skillBall(d.m,d.t,d.s,dt);else dribble(dt);chase();G.ouch=Math.max(0,(G.ouch||0)-dt);if(G.ouch>0){adam.set("ready");tz=0}else if(!G.warned)adam.face(G.air?'joy':G.powered?'grit':'fierce');pitchRun(dt);
  let slow=1;foes.forEach((f,n)=>{slow=Math.min(slow,foe(f,n,dt))});if(G.state!=='run')return;
  if(!G.beaten)captain.pos.x=lerp(captain.pos.x,clamp(adam.pos.x,-8,8),1-Math.exp(-dt*2.4));
  if(!G.beaten){if(captain.pos.z-adam.pos.z<12)captain.set('ready');if(captain.pos.z-adam.pos.z<3.6)return G.extra==='show'?showdown():duel()}
  foes.forEach(f=>f.a.o.visible=f.a.pos.z>adam.pos.z-4.5);G.slowTo=slow;hint('shoot',inRange());$('shoot').classList.toggle('dim',!inRange())},
 duel(dt,rdt){const m=v3((adam.pos.x+captain.pos.x)/2,.95,(adam.pos.z+captain.pos.z)/2);look(v3(m.x+4.1,1.15,m.z-.9),m,46,G.st<.05?99:3);adam.phase+=rdt*1.2;ringTick(rdt)},
 past(dt){const k=clamp(G.st/.75);adam.pos.z+=dt*7.4;adam.pos.x+=dt*G.ps*3.2*(1-k);vel.set(0,0,6);if(k<1){skillPose(G.beat,k,G.ps);skillBall(G.beat,k,G.ps,dt)}else dribble(dt);tumble(captain,clamp(G.st/.7),1,.8);captain.set(k<1?'ball':'sit');look(v3(adam.pos.x*.5+3.0,1.5,adam.pos.z-3.6),v3(adam.pos.x,.85,adam.pos.z+1),52,5);if(G.st>.85){skillEnd();adam.yaw=0;G.beaten=true;drop(captain);go('run')}},
 aim(dt,rdt){G.slowTo=.28;const i=input();G.charge=Math.min(1,G.charge+rdt/TUNE.charge);G.aim.x=clamp(G.aim.x+i.x*rdt*1.9,-1,1);G.aim.y=clamp(G.aim.y+i.y*rdt*1.5,0,1);vel.multiplyScalar(Math.exp(-rdt*3));adam.pos.addScaledVector(vel,dt);adam.yaw=lerp(adam.yaw,Math.atan2(target().x-adam.pos.x,GOAL-adam.pos.z),1-Math.exp(-rdt*8));
  adam.ease=10;adam.set('kick',.42*smooth(Math.min(1,G.charge*1.6)));const f=v3(Math.sin(adam.yaw),0,Math.cos(adam.yaw));ball.position.lerp(P0.copy(adam.pos).addScaledVector(f,.50).addScaledVector(v3(f.z,0,-f.x),-.10).setY(.18),1-Math.exp(-rdt*14));
  const t=target(),u=fx.aim.material.uniforms;fx.aim.position.copy(t).setZ(GOAL-.15);fx.aim.scale.setScalar(clamp((GOAL-adam.pos.z)/15,.7,1.5));u.k.value=G.charge;u.open.value=G.powered?(Math.abs(t.x-keeper.pos.x)>2?1:0):(open(t,speed())?1:0);
  if(G.powered&&Math.random()<rdt*30)fx.spark(ball.position,2,0x7fe3ff,2.5,.16,.4,2);
  look(v3(adam.pos.x-.95,1.75,adam.pos.z-3.1),v3(lerp(adam.pos.x-.95,t.x,.22),1.0,GOAL-4),50,7);foes.forEach(f=>['sit','float'].includes(f.st)||(f.a.set('stand')))},
 strike(dt,rdt){G.slowTo=.75;adam.ease=26;adam.set('kick',.42+G.st/.34*.58);if(adam.k>.56&&!G.launched){G.bolt=false;launch()}},
 cutin(dt,rdt){                                      // face close-up, energy burst, then the strike in slow motion
  return ({bolt:boltScene,dragon:dragonScene,comet:cometScene})[G.powered](rdt);
  const big=G.powered==='dragon',tint=POWERS[G.powered].glow;G.slowTo=.25;const a=G.short?.55:.75,b=G.short?(big?.45:0):big?.95:.62,u=G.st,p=adam.pos;adam.ease=30;adam.yaw=0;adam.c.u.power.value=1;fx.orb.visible=true;fx.orb.material.uniforms.k.value=1;fx.orb.position.copy(ball.position);
  if(u<a){adam.set('charge');adam.face(u<a*.55?'fierce':'grit');const z=1.62-u*.34;look(v3(p.x+.34,1.16,p.z+z),v3(p.x+.05,1.16,p.z),36,99);ball.position.set(p.x,.18,p.z+.55);fx.orb.scale.setScalar(.26)}
  else if(u<a+b){const k=(u-a)/b;adam.set('charge');adam.face('grit');ball.position.set(p.x-.06,.18+k*.16,p.z+.78);fx.orb.scale.setScalar(.26+k*.20+Math.sin(u*50)*.02);if(big){look(v3(p.x+.5,.62,p.z+4.5-k*.3),v3(p.x+.12,1.02,p.z),46,99);dragon.coil(p,k,G.real)}else look(v3(p.x-1.05+k*.25,.34,p.z+2.7-k*.35),v3(p.x+.05,.70,p.z+.1),46,99);if(Math.random()<.7){const o=v3(Math.random()-.5,Math.random()*.8,Math.random()-.5).multiplyScalar(2.4).add(ball.position);fx.spark(o,1,tint,.4,.22,.35,0,0)}}
  else{if(!G.sub){G.sub=u;showWorld();dragon.hide();saw('cut-'+G.powered);Sound.whoosh()}
   const k=(u-G.sub)/.62;adam.ease=26;adam.yaw=Math.atan2(G.to.x-p.x,GOAL-p.z);const f=v3(Math.sin(adam.yaw),0,Math.cos(adam.yaw));ball.position.copy(p).addScaledVector(f,.52).setY(.2);fx.orb.scale.setScalar(.34);adam.set('kick',k<.5?k*.84:.42+(k-.5)*1.1);look(v3(p.x+2.5,.62,p.z+1.5-k*.4),v3(p.x+.1,.72,p.z+.35),44,99);if(adam.k>.56&&!G.launched){G.bolt=true;launch();camCut=true}}},
 flight(dt,rdt){G.ft+=dt;const k=Math.min(1,G.ft/G.T),b=G.bolt;adam.set('kick',Math.min(1,.62+G.st*.8));G.slowTo=b?(G.plan==='clash'&&k>.82?.2:.42):.8;
  ball.position.lerpVectors(G.from,G.to,k);ball.position.y+=Math.sin(k*Math.PI)*(b?.10:.55);if(b&&k<.97)ball.position.x+=Math.sin(G.real*60)*.035;roll(dt*G.sp,v3(0,0,1));fx.orb.visible=b;fx.orb.position.copy(ball.position);fx.orb.scale.setScalar(.36+Math.sin(G.real*47)*.03);if(b)fx.spark(ball.position,1,0x7fe3ff,1.6,.2,.45,0,0);if(G.volley&&mate.kind&&G.plan==='goal')comboFX(k);if(G.plan==='block'&&ball.position.z>GOAL-2.3)return saved();
  // keeper
  const need=Math.max(0,G.far-(G.plan==='save'?.55:1.0)),tr=clamp((G.ft-.15)/Math.max(.2,G.T-.15));
  if(b&&G.plan==='clash'){keeper.pos.x=lerp(G.kx,G.to.x,smooth(clamp(k*1.5)));keeper.set('hold');keeper.face('grit');fx.hands.visible=k>.3&&!team.wall;fx.handsK.value=clamp((k-.3)*4);fx.hands.scale.setScalar(clamp((k-.3)*3,.2,1)*1.05);fx.hands.position.set(keeper.pos.x,1.15,GOAL-1.9);if(k>.5&&!G.sub){G.sub=1;Sound.clash()}if(ball.position.z>GOAL-2.5){G.at=ball.position.clone();go('clash');ringStart(clashEnd)}}
  else if(G.far<.65&&G.plan==='save'){keeper.set('hold');keeper.pos.x=lerp(G.kx,G.to.x,smooth(tr))}
  else if(tr>0&&G.plan!=='block'){const s=smooth(tr);keeper.ease=30;keeper.set('dive');keeper.side=-G.dive;keeper.tilt(turn(0,0,G.dive*1.32*Math.min(1,s*1.3)),.55);keeper.pos.x=G.kx+G.dive*(G.plan==='save'?Math.max(0,G.far-1.0):Math.min(need,keeperSpeed()*.8*Math.max(0,G.T-.15)))*s;keeper.pos.y=G.wall*.72*(1-s)+Math.sin(s*Math.PI*.8)*.35+(G.to.y>1.4?.35*s:0)}
  if(b&&boltFlight(k));else if(b)look(v3(ball.position.x*.8+1.3,ball.position.y+.65,ball.position.z-3.1),v3(ball.position.x,1.0,ball.position.z+6),64,12);else look(v3(adam.pos.x+.9,1.6,adam.pos.z-2.2+k*4),v3(lerp(ball.position.x,0,.3),1,GOAL),46,6);
  if(k>=1&&G.state==='flight'){if(G.plan==='goal')goal();else saved()}},
 clash(dt,rdt){G.slowTo=.15;ball.position.copy(G.at).add(v3(Math.sin(G.real*70)*.04,Math.sin(G.real*83)*.04,0));fx.orb.position.copy(ball.position);fx.orb.scale.setScalar(.45+Math.sin(G.real*40)*.05);if(Math.random()<.8)fx.spark(ball.position,2,Math.random()<.5?0x7fe3ff:0x8dffb4,5,.2,.18,0,0);look(v3(G.at.x+2.7,1.35,GOAL-4.4),v3(G.at.x,1.15,GOAL-1.6),50,G.st<.05?99:3);ringTick(rdt)},
 burst(dt){const k=clamp(G.st/.55);G.slowTo=.6;ball.position.lerpVectors(G.at,v3(G.to.x,Math.max(G.to.y,.6),GOAL+1.2),smooth(k));fx.orb.position.copy(ball.position);fx.hands.scale.setScalar(1.05+k*1.2);fx.handsK.value=1-k;keeper.set('ball');keeper.face('dizzy');tumble(keeper,k,-1,.9);keeper.pos.z=GOAL-.7+k*1.3;look(v3(G.at.x+2.4,1.3,GOAL-4.8),v3(G.at.x,1.1,GOAL),52,4);if(k>=1){fx.hands.visible=false;fx.orb.visible=false;keeper.set('sit');drop(keeper);goal()}},
 goal(dt,rdt){const u=G.st;fx.orb.visible=false;ball.position.z=Math.min(GOAL+1.45,ball.position.z+dt*5);ball.position.y=Math.max(.18,ball.position.y-dt*(1+u*7));if(keeper.pose==='dive'){keeper.pos.y=Math.max(-.28,keeper.pos.y-dt*2.2)}
  if(boltNet(u))adam.set("ready");
  else if(u<1.0){look(v3(G.to.x*.4+1.6,1.7,GOAL-6.4),v3(G.to.x*.6,1.0,GOAL),50,3);adam.set('ready')}
  else if(G.wow&&u<1.8){$('pop').className='';people.forEach(p=>p.o.visible=p===adam);adam.set('stand');adam.face('shock');adam.yaw=0;look(v3(adam.pos.x+.15,1.18,adam.pos.z+1.6),v3(adam.pos.x,1.16,adam.pos.z),34,99)}
  else{if(!G.sub){people.forEach(p=>p.o.visible=true);G.sub=u;adam.pos.set(1.4,0,GOAL-9);adam.yaw=Math.PI+.35;adam.face('joy');adam.ease=14;fx.conf.visible=true;fx.conf.material.uniforms.o.value.set(.5,0,GOAL-12);camCut=true;Sound.cheer(.8);$('pop').className='';partyStart();snap('party',G.party==='pizza'?'YUM!':G.party==='pocket'?'EASY!':'YES!',1.2);G.powered=false;$('power').classList.remove('on')}
   const w=u-G.sub;if(G.party&&G.party!=='knees'){partyTick(w,dt);if((w>2.7&&told()||w>8)&&!G.over){G.over=true;again(300)}return}const sl=4.6*Math.exp(-w*1.7);adam.pos.z-=sl*dt;adam.pos.x-=sl*.36*dt;adam.set(w<.12?'sprint':'knees');if(sl>.8)fx.spark(adam.pos.clone().setY(.05),1,0xa9d88a,2,.16,.4);look(v3(adam.pos.x-.5+w*.12,.62,adam.pos.z-3.0),v3(adam.pos.x-.1,.74,adam.pos.z),44,camCut?99:5);if((w>2.5&&told()||w>8)&&!G.over){G.over=true;again(300)}}},
 saved(dt){rest();physics(dt);if(G.st<.12)return;adam.set('stand');look(v3(adam.pos.x+.9,1.5,adam.pos.z+Math.min(6,GOAL-adam.pos.z-7)-2),v3(keeper.pos.x*.7,.9,GOAL),46,3);if(keeper.pose==='hold')keeper.set('cheer');else if(keeper.pose==='dive')keeper.pos.y=Math.max(-.28,keeper.pos.y-dt*2.2)},
 lost(dt){rest();physics(dt);const k=clamp(G.st/.7);if(k<1){adam.set('ball');tumble(adam,k,1,.75);adam.pos.z+=dt*2.2}else{adam.upright();adam.set('sit');adam.face('dizzy');if(Math.random()<dt*9)fx.spark(adam.pos.clone().add(v3((Math.random()-.5)*.6,1.15,(Math.random()-.5)*.4)),1,0xffd21f,.5,.24,.7,0,.2)}look(v3(adam.pos.x+1.3,1.35,adam.pos.z+3.1),v3(adam.pos.x,.65,adam.pos.z),46,4)}
};
function physics(dt){bvel.y-=11*dt;ball.position.addScaledVector(bvel,dt);if(ball.position.y<.18){ball.position.y=.18;bvel.y=Math.abs(bvel.y)*.5;bvel.x*=.8;bvel.z*=.8}roll(Math.hypot(bvel.x,bvel.z)*dt,v3(bvel.x||.01,0,bvel.z).normalize())}
function drop(a){a.upright();a.set('sit');a.face('dizzy');a.st='sit'}
function duelWon(r){adam.o.visible=true;pop(r>1?'PERFECT!':'GOOD!',r>1?'gold':'');Sound.good();energy(r>1?35:25);G.slow=.35;G.slowTo=.8;captain.face('shock');fx.boom(captain.pos.clone().setY(.7),2);{const l=['rainbow','roulette','snake','nutmeg','stepover'].filter(m=>m!==G.beat);G.beat=l[Math.random()*l.length|0]}adam.pos.y=0;snap('duel','CLASH!',.18);go('past');Sound.whoosh();Sound.skid()}
function duel(){go('duel');G.slow=G.slowTo=.06;Sound.warn();captain.set('ready');captain.face('fierce');adam.face('fierce');G.ps=adam.pos.x>0?-1:1;camCut=true;adam.yaw=0;adam.pos.z=captain.pos.z-1.9;adam.pos.x=captain.pos.x;ball.position.set(adam.pos.x-.05,.18,adam.pos.z+.6);
 ringStart(function end(r){if(r>0){saw('ring');duelWon(r)}
  else if(!G.tried++){pop('AGAIN!');Sound.warn();wait(420,()=>G.state==='duel'&&ringStart(end))}else{captain.face('joy');lose(v3(-.5,0,-.6))}})}
function clashEnd(r){if(r>0){pop(r>1?'PERFECT!':'SMASH!','gold');Sound.thunder();shatter();fx.boom(G.at,2.6);fx.spark(G.at,70,0x8dffb4,9,.24,.8);go('burst')}else{fx.hands.visible=false;saved()}}
function foe(f,n,dt){                                // returns how much to slow time
 const a=f.a,d=v3().subVectors(adam.pos,a.pos),D=Math.hypot(d.x,d.z);f.t+=dt;f.near=Math.min(f.near,D);const face=()=>{a.yaw=Math.atan2(d.x,d.z)};
 if(f.st==='wait'){face();a.set('ready');if(D<15&&d.z<0)f.st='chase'}
 else if(f.st==='chase'){if(d.z>-1.5){f.st='late';a.set('stand');a.face('shock');return 1}face();const aimx=adam.pos.x+vel.x*.5,mx=clamp(aimx-a.pos.x,-1,1);a.pos.x+=mx*4.0*dt;a.pos.z-=2.2*dt;a.phase+=dt*11;a.set('sprint');if(D<7.6){f.st='warn';f.t=0;f.near=9;f.dodged=false;Sound.warn();G.warned=f}}
 else if(f.st==='float')return 1;
 else if(f.st==='warn'){a.set('ready');const w=fx.warn[n%2],lead=.34,to=v3(adam.pos.x+vel.x*lead,0,adam.pos.z+Math.max(vel.z,1)*lead);if(f.t<TUNE.warn*.7)f.dir=to.sub(a.pos).setY(0).normalize();a.yaw=Math.atan2(f.dir.x,f.dir.z);w.visible=true;w.position.copy(a.pos).setY(.03);w.rotation.y=a.yaw;fx.bang.visible=true;fx.bang.position.copy(a.pos).setY((team.pull?2.75:1.95)+Math.abs(Math.sin(G.real*12))*.12);if(!G.seen.dodge)hint('dodge',1);if(G.dodge)f.dodged=true;
  if(f.t>TUNE.warn+.08*G.help){f.st='slide';f.t=0;w.visible=false;fx.bang.visible=false;Sound.slide();a.ease=26;iceTrail(f,n)}return G.seen.dodge?.62:.34}
 else if(f.st==='slide'){a.set('slide');a.pos.addScaledVector(f.dir,TUNE.slide*Math.max(.15,1-f.t*.9)*dt);if(G.dodge)f.dodged=true;if(Math.random()<dt*30)fx.spark(a.pos.clone().setY(.05),1,0xa9d88a,2.5,.17,.5);
  if(D<.80&&!G.dodge&&!G.air&&G.cool<=0.08&&!f.dodged){a.face('joy');fx.warn.forEach(w=>w.visible=false);fx.bang.visible=false;G.warned=null;hint("dodge",0);if(G.stumble++)return lose(f.dir),1;
   pop("CAREFUL!","sad");Sound.bonk();adam.face("shock");G.ouch=.7;vel.set(-f.dir.x*2,0,1.2);fx.boom(ball.position.clone().setY(.5),.9,0xffd21f);f.st="tumble";f.t=0;a.face("shock");return .5}
  if(d.z>.4||f.t>.85){G.warned=null;hint('dodge',0);if(f.near<2.5){const g=f.dodged;if(g)skillWin();else{pop('CLOSE!');energy(12)}Sound.good();Sound.skid();if(g){saw('dodge');G.slow=.4}fx.boom(a.pos.clone().setY(.5),.8,0xffd21f);f.st='tumble'}else f.st='tumble';f.t=0;a.face('shock')}
  return f.dodged?.55:G.seen.dodge?.8:.5}
 else if(f.st==='tumble'){const k=clamp(f.t/.7);a.set('ball');tumble(a,k,1,.6);a.pos.addScaledVector(f.dir,2.4*dt*(1-k));if(k>=1){drop(a);f.st='sit'}}
 return 1}

// ---------- every frame ----------
function tick(rdt){
 G.real+=rdt;G.slow+=(G.slowTo-G.slow)*(1-Math.exp(-rdt*11));Sound.talkTick();Sound.beat();if(G.picking){rdt*=.05}const dt=rdt*G.slow;G.t+=dt;G.st+=['duel','aim','cutin','clash','goal','title','start','cast','bend','result','show','volley','draw','comic','miniend'].includes(G.state)?rdt:dt;pickTick();
 G.later=G.later.filter(l=>l.at>G.real||(l.f(),false));STATES[G.state]?.(dt,rdt);
 if(!['cast','cutin'].includes(G.state)){foes.forEach((f,i)=>{if(f.st==='float'){f.t+=dt;if(float(f.a,f.t,f.top,i*2))f.st='sit'}});if(G.capT!=null){G.capT+=dt;if(float(captain,G.capT,2.4,5))G.capT=null}}
 teamTick(rdt);pitchTick(dt,rdt);wonderTick(dt,rdt);trailTick();dragon.update(dt,G.real);if(fx.wave.visible){fx.wave.t+=dt;const k=clamp(fx.wave.t/.9);fx.wave.scale.setScalar(1+k*15);fx.wave.material.uniforms.k.value=k;if(k>=1)fx.wave.visible=false}
 if(!['arena','mini','miniend','live','liveend','flight','clash','burst','goal','saved','comet','bend','home','dragon','drawn'].includes(G.state)){keeper.pos.x=Math.sin(G.t*1.25+1)*(team.sway||1.25)+(team.look?G.lean||0:0);keeper.pos.y=team.wall?G.wall*.72:0;keeper.set('keeper')}
 const pw=adam.c.u.power;if(!['cutin','cast'].includes(G.state))pw.value+=(((G.arc||G.powered||G.state==='flash')&&G.state!=='goal'?.85:0)-pw.value)*(1-Math.exp(-rdt*7));
 if(camCut){cam.position.copy(cp);L0.copy(cl);cam.fov=cf;camCut=false}else{const k=1-Math.exp(-rdt*camEase);cam.position.lerp(cp,k);L0.lerp(cl,k);cam.fov+=(cf-cam.fov)*k}
 G.flare=Math.max(0,(G.flare||0)-rdt);cam.lookAt(L0);if(G.camRoll)cam.rotateZ(G.camRoll);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const e=cam.matrixWorld.elements;SUNU.value.set(e[0]*.45+e[8]*.62,.75,e[2]*.45+e[10]*.62).normalize();
 people.forEach(p=>p.update(['duel','clash'].includes(G.state)?rdt*.3:p===adam&&['cutin','cast'].includes(G.state)?rdt:dt,p===adam?G.real:G.t,cam));if(mate.o.visible)mate.update(dt,G.t,cam);palTick(dt);recTick(dt);replayApply();petTick(rdt);world.update(rdt,G.real);sceneTick(rdt);
 const fast=G.state==='cutin'&&G.sub||G.state==='flight'&&G.bolt||['past','burst','flash','comet','home','dragon','drawn'].includes(G.state)?1:G.dodge?.7:G.flare?.9:G.powered&&G.state==='run'?.45:['duel','clash','show','volley'].includes(G.state)?.55:0,lk=fx.lines.material.uniforms.k;lk.value+=(fast-lk.value)*(1-Math.exp(-rdt*9));fx.lines.visible=lk.value>.02;
 fx.update(dt,rdt,G.real,cam,G.trailAt||ball.position);
 const c=Math.ceil(G.clock*2)/2;if(c!==G.shown){G.shown=c;$('clock').firstChild.style.transform=`scaleX(${c/TUNE.time})`}
}
function draw(){R.clear();R.render(S,cam);inkDraw();takeSnap();if(fx.ring.visible||fx.arrow.visible||pen.on)R.render(fx.hud,fx.hc)}
let last=0,slowN=0,frames=0;
function loop(now){requestAnimationFrame(loop);if(document.hidden||G.hold||innerHeight>innerWidth&&G.state!=='comics'){last=now;return}const ms=now-last;last=now;
 frames++;slowN=ms>120?slowN:ms>21?slowN+1:Math.max(0,slowN-1.5);if(!Q.has('q')&&slowN>75&&level<LEVELS.length-1){level++;slowN=0;resize()}   // sharpness steps down if the iPad cannot keep up
 tick(Math.min(.05,ms/1000));if(G.state!=='comics')draw()}
G.tick=tick;G.draw=draw;Object.assign(STATES,MORE);Object.assign(G,{pass,showSwipe,showTap,begin,dodge,power:usePower,setPick,swipe,play,home,startAim,strike,ringTap,inp,foes,TUNE,target,open,speed});
(async()=>{
 const [hero,spiky,short]=await Promise.all([loadModel('adam.glb'),loadModel('rival.glb','hair2'),loadModel('rival.glb','hair')]);
 world=makeWorld(S);fx=makeFX(S);adam=new Actor(makeAdam(hero,spiky));
 G.models={spiky,short};G.hero=hero;makePowerFX();makeFilm();ice=makeIce();trick=makeTricks();useTeam('red');pitch=makePitch();makeWonders();makeComics();makeHome(hero);
 ball=new THREE.Group();spin=makeBall();ball.add(spin);S.add(ball);G.ball=ball;makePet();spin.children.forEach(m=>m.renderOrder=6);dress();
 makeLetters();makeGames();RPG.buttons();makeMenu();makeHow();resize();addEventListener('resize',resize);useTeam(nextTeam());setPick('bolt');home();for(let i=0;i<40;i++)tick(.03);R.compile(S,cam);R.compile(fx.hud,fx.hc);draw();$('train').hidden=$('filmgo').hidden=$('duo').hidden=$('jour').hidden=$('comgo').hidden=$('gamego').hidden=$('arenago').hidden=false;$('play').disabled=false;homeCards();G.ready=true;if($('intro').hidden)G.hold=false;mailTitle();requestAnimationFrame(t=>{last=t;loop(t)});
})().catch(e=>{console.error(e);$('play').textContent='RELOAD';$('play').disabled=false;$('play').onclick=()=>location.reload()});
