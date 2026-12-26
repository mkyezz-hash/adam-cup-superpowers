// LIVE PLAY: the second match engine. The ball is free, Adam runs any way he likes, defenders think, and nothing about a shot is decided before it flies.
// Used on all five planets of the Galaxy Cup (planet rules: planets.js). Legend Cup, Journey, 2 Players, Family and Planet of the Day use the first engine in game.js.
// World: the goal is at +Z, the right of the screen is -X. "s" is a side: +1 is Adam's left.
let LV=null;                                                    // everything about the attack being played
const liveHere=()=>G.mode==='match'&&CUP.includes(G.team)&&!G.tale&&!G.daily;
let easy=localStorage.getItem('acs-easy')!=='0';               // EASY MODE: a tap on DODGE picks a move that fits, and shots get a little help
const dist2=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),leftOf=y=>v3(Math.cos(y),0,-Math.sin(y)),fwdOf=y=>v3(Math.sin(y),0,Math.cos(y)),near0=a=>Math.atan2(Math.sin(a),Math.cos(a));
const OUT=['sit','tumble','float','beat','capfloat','script'];     // states in which a rival cannot take part
const LG=11,BR=.18;                                            // gravity, ball radius

// ---------- the moves: how long, how fast (sideways, forward), how long until the next one ----------
const MV={
 side:{n:'SIDESTEP',pose:'quick',T:.42,side:7.4,fwd:4.4,rest:.14},
 stepover:{n:'STEP-OVER',pose:'stepover',T:.52,side:1.6,fwd:3.4,rest:.12},
 nutmeg:{n:'NUTMEG',pose:'nutmeg',T:.60,side:5.2,fwd:6.6,rest:.10},
 roulette:{n:'ROULETTE',pose:'roulette',T:.68,side:4.0,fwd:4.4,rest:.24},
 rainbow:{n:'RAINBOW',pose:'rainbow',T:.80,side:0,fwd:7.0,rest:.10},
 drag:{n:'DRAG BACK',pose:'drag',T:.58,side:3.4,fwd:-2.6,rest:.12},
 fake:{n:'FAKE SHOT',pose:'kick',T:.40,side:3.0,fwd:4.6,rest:.12},
 tackle:{n:'TACKLE',pose:'kick',T:.42,side:0,fwd:8.6,rest:.34}};
// ---------- the defenders: speed, how far they stand off, when they go, how long they warn ----------
const KIND={
 aggr:{sp:5.6,gap:0,reach:4.4,warn:.60,slide:1,face:'fierce'},          // slides early, then sits on the grass
 patient:{sp:5.4,gap:2.1,reach:2.8,warn:.52,hold:1.9,face:'smirk'},     // stands off and waits for a mistake
 chaser:{sp:7.3,gap:0,reach:2.3,warn:.46,face:'grit'},                  // comes from behind
 inter:{sp:5.8,gap:3.0,reach:2.6,warn:.46,hold:1.0,face:'fierce'},      // jumps on loose touches
 blocker:{sp:4.4,gap:6,reach:2.6,warn:.56,slide:1,face:'grit'},         // guards the shot
 captain:{sp:6.0,gap:0,reach:5.4,warn:.52,slide:1,face:'smirk'}};       // three slides in a row, then dizzy

// Does this move beat this defender right now? This is the heart of the game: every move has a job and a weakness.
function beats(m,f,s){const st=f.st,up=['mark','press','block'].includes(st),K=KIND[f.kind];
 if(['sit','tumble','float','beat'].includes(st))return true;if(planetKnows(m))return false;
 if(['patient','inter','captain','trick','nox','rex','unit'].includes(f.kind)&&LV.log.length>2&&LV.log.slice(-3).every(x=>x===m+(m==='side'?s:'')))return false;   // the same move three times: they know it
 if(m==='side')return (st==='warn'||st==='lunge')&&f.lean!==s;
 if(m==='stepover')return up;
 if(m==='nutmeg')return up||st==='warn';
 if(m==='roulette')return st==='press'||st==='warn'||st==='lunge'&&!K.slide;
 if(m==='rainbow')return st==='lunge'||st==='warn'||f.kind==='blocker';
 if(m==='drag')return st==='lunge'||st==='press'||f.kind==='chaser';
 if(m==='fake')return st==='block'||st==='warn'||st==='mark'&&f.kind==='blocker';
 return false}

// ---------- the attacks ----------
const lvPick=a=>a[Math.random()*a.length|0];
const SCENE={
 breakaway:{n:'ONE ON ONE! BEAT THE KEEPER!',tip:'SWIPE SHOOT UP: CHIP!',T:20,set(s){if(G.shots.includes('chip'))LV.sc={...LV.sc,tip:'FAKE HIM: SHOOT, THEN DODGE!'};adam.pos.set(s*2,0,42);lvMan(0,'chaser',s*4.5,36.5);if(G.help<2)lvMan(1,'chaser',-s*5,33);LV.keep=!my.wins||Math.random()<.75?'rush':'line';if(LV.keep==='line')LV.sc={...LV.sc,tip:'FAKE HIM: SHOOT, THEN DODGE!'};lvBlock(0,-s*2.5,56);lvBlock(1,s*3,62)}},
 pair:{n:'BEAT TWO DEFENDERS!',tip:'SWIPE DODGE: BIG TRICKS!',T:32,set(s){adam.pos.set(0,0,36);lvMan(0,'aggr',s*2,51);lvMan(1,'patient',-s*1.6,61);LV.wall=Math.random()<.5;lvBlock(0,-s*5,48)}},
 freekick:{n:'FREE KICK! BEND IT!',tip:'HOLD SHOOT, SWIPE SIDEWAYS!',T:22,set(s){adam.pos.set(s*(2+Math.random()*2.5),0,GOAL-19);LV.free=true;const b=v3(adam.pos.x,0,adam.pos.z+.6),d=v3(s*1.9-b.x,0,GOAL-b.z).normalize(),l=v3(d.z,0,-d.x);for(let i=0;i<3;i++){const q=b.clone().addScaledVector(d,7.6).addScaledVector(l,(i-1)*.7);lvMan(i,'wallman',q.x,q.z)}LV.keepX=-s*(easy?1.15:.9)}},
 steal:{n:'WIN THE BALL, THEN SCORE!',tip:'CLOSE TO HIM: TAP TACKLE!',T:32,set(s){adam.pos.set(-s*3,0,46);const f=lvMan(0,'inter',s*1.5,54);LV.own=f;f.st='own';lvMan(1,'blocker',-s*2,68);lvBlock(0,-s*5.5,58)}},
 rebound:{n:'YOUR FRIEND SHOOTS! FOLLOW IT!',tip:'PRESS SHOOT AS THE BALL COMES!',T:20,set(s){adam.pos.set(-s*2.5,0,GOAL-19);lvMan(0,'blocker',-s*4.5,GOAL-10);lvMate(s*5.5,GOAL-17);LV.own='mate';LV.feed=1.9},tick(dt){if(LV.feed>0&&G.state==='live'){const s=LV.s;mate.yaw=Math.atan2(-mate.pos.x,GOAL-mate.pos.z);mate.set('kick',clamp(1-LV.feed*.9,0,1)*.6);ball.position.set(mate.pos.x-s*.1,BR,mate.pos.z+.5);if((LV.feed-=dt)<=0){mate.set('kick',.8);LV.own=null;Sound.kick(.9);fx.trail=1;LV.shot={type:'mate',t:0};const T=.62,q=v3(keeper.pos.x+s*.5,1.0,keeper.pos.z);bvel.set((q.x-ball.position.x)/T,(q.y-BR+.5*LG*T*T)/T,(q.z-ball.position.z)/T);LV.noTouch=.7}}}},
 frost:{n:'BEAT CAPTAIN FROST!',tip:'SHE SLIDES 3 TIMES. THEN GO!',T:36,phases:2,set(s){adam.pos.set(0,0,38);lvMan('cap','captain',0,54);LV.wall=false;ice.patches.forEach((p,i)=>{if(i<7)p.position.set((i%2?1:-1)*(1+i*.6),p.position.y,50+i*3.2)})}},
};
// a mixed order: never the same twice in a row, a new order each match, and Frost only once the match is going
// the captain guards the winning goal: he comes as soon as Adam has two goals, so every win goes through him
function liveNext(){const n=G.results.length;if(!n||!G.order){G.seq=[];const ice_=G.team==='ice',key=ice_?'acs-order':'acs-order-'+G.team,o=(ice_?teamOrder:planetOrder)(localStorage.getItem(key)||'');G.order=o;localStorage.setItem(key,o.join())}if(G.seq[n])return G.seq[n];const cap=G.team==='ice'?'frost':PCAP[G.team],rest=G.order.filter(k=>k!==cap),met=G.seq.includes(cap);return G.seq[n]=wins()>=2&&!met?cap:rest[(n-met)%rest.length]}

function lvMan(i,kind,x,z){const f=i==='cap'?{a:captain,cap:1}:foes[i];Object.assign(f,{hid:0,guard:0,swapT:0,kind,st:'mark',t:0,wait:0,lean:0,left:3,near:9,keep:0,close:0,jump:0,dir:v3(0,0,-1)});const a=f.a;a.pos.set(x,0,z);a.upright();a.yaw=Math.PI;a.o.visible=true;a.set('ready');a.face(KIND[kind]?.face||'grit');LV.men.push(f);return f}
function lvMate(x,z){mate.on=true;mate.upright();mate.pos.set(x,0,z);mate.yaw=0;mate.set('ready');mate.face('joy');mate.side_=Math.sign(x)||1}
let lvIce=null;
function lvBlock(i,x,z){const b=lvIce[i];b.on=true;b.g.visible=true;b.g.position.set(x,0,z)}
function lvMake(){const c1=toonMat(0x86d8ff,{transparent:true}),c2=toonMat(0xc2f0ff,{transparent:true}),K=inkMat(.035,0x1c5fa8);c1.uniforms.a.value=c2.uniforms.a.value=.92;lvIce=[0,1,2,3,4,5].map(()=>{const g=new THREE.Group();[[0,1.25,0,.36],[-.38,.85,.1,.27],[.36,.95,-.05,.28],[.08,.6,.36,.24]].forEach(([x,h,z,r],i)=>{const q=new THREE.CylinderGeometry(r*.72,r,h,6),a=q.attributes.position;for(let j=0;j<a.count;j++)if(a.getY(j)>h/2-.01&&Math.hypot(a.getX(j),a.getZ(j))<.01)a.setY(j,h/2+.2);q.computeVertexNormals();solid(g,q,i%2?c1:c2,K,x,h/2,z,0,i,x*-.2,3)});g.visible=false;S.add(g);return {g,on:false}})}

function liveSetup(){
 if(!liveHere())return;if(!lvIce)lvMake();const id=G.testScene||liveNext(),sc=SCENE[id],s=Math.random()<.5?1:-1;
 LV={id,sc,s,men:[],pals:[],holder:null,pass:null,land:null,own:'adam',wall:false,keep:'line',keepX:null,T:sc.T+4*G.help,t:0,mv:null,cool:0,aim:null,kick:null,buf:0,shot:null,log:[],sides:easy?[]:(G.sides=G.results.length?(G.sides||[]).slice(-2):[]),used:{},chain:0,safe:0,noTouch:0,touch:0,slow:0,burst:0,burstCool:0,shield:0,guard:0,press:null,near:0,fakes:0,kp:{st:'set',t:0},free:false,phase:1};LV.left=LV.T;
 G.live=true;G.flip=false;G.volley=false;if(!G.results.length)G.passes=G.skyed=0;G.beaten=true;G.wallGone=true;mate.on=false;captain.pos.set(0,0,-60);foes.forEach(f=>{f.a.pos.set(0,0,-60);f.st='late'});keeper.pos.set(0,0,GOAL-.8);keeper.upright();
 ice.patches.forEach((p,i)=>{if(i<3)p.position.z=[55,60,71][i]+Math.random()*2});
 if(!G.results.length||!G.shots)G.shots=[];planetInit();sc.set(s);planetSet(s);adam.yaw=LV.free?Math.atan2(-adam.pos.x*.6,GOAL-adam.pos.z):0;vel.set(0,0,0);bvel.set(0,0,0);if(LV.own==='adam')ball.position.copy(adam.pos).addScaledVector(fwdOf(adam.yaw),.55).setY(BR);else if(LV.own.a)ball.position.copy(LV.own.a.pos).add(v3(0,BR,-.55));else ball.position.copy((LV.holder?.a||mate).pos).add(v3(-s*.1,BR,.5));
 pitch.stars.forEach((q,i)=>{q.on=q.visible=false;if(LV.free||i>5||['rebound','corner'].includes(id))return;const w=LV.path?.[i];if(LV.path&&!w)return;if(w)q.position.set(w[0],.75,w[1]);else q.position.set(clamp(-s*(1+i%3)+(i>2?s*4:0),-WIDE+2,WIDE-2),.75,adam.pos.z+5+i*3.2);q.y0=.75;q.on=q.visible=true;q.scale.setScalar(1)});
 $('task').innerHTML='';for(const[t,x]of[['b',LV.sc.n],['i',LV.sc.tip]]){const e=document.createElement(t);e.textContent=x;$('task').append(e)}taskDots();$('task').hidden=false;$('hud').classList.add('live');lvCam(99);camCut=true}
function liveOff(){palsOff();planetOff();G.live=false;G.sky=0;fx.warn[0].scale.z=1;LV=null;$('task').hidden=true;$('hud').classList.remove('live');lvIce?.forEach(b=>{b.on=b.g.visible=false});$('dodge').textContent='DODGE';$('pass').textContent='PASS';hint('pass',0)}
// another moment takes over (a power, a goal, a pass): leave things as that moment expects them
function liveLeave(to){if(!LV)return;LV.pass=LV.land=LV.pp=LV.holder=null;LV.toFoe=null;if(PL)PL.door.visible=false;fx.warn[1].visible=false;hint('pass',0);fx.aim.visible=false;fx.warn[0].visible=fx.bang.visible=false;G.warned=null;lvAimEnd();LV.press=null;LV.shield=0;if(!['cast','pass'].includes(to)&&LV.mv){LV.mv=null}LV.mv=null;LV.kick=null;adam.upright();adam.pos.y=0;adam.shade.position.y=.012;adam.ease=16;$('task').hidden=true;hint('dodge',0);
 if(['goal','saved','liveend'].includes(to))return;if(LV.own!=='adam'&&LV.own!=='mate')LV.own='adam';if(to!=='cast'){keeper.upright();keeper.pos.z=GOAL-.7;LV.kp.st='set'}}
function liveBack(){if(!LV)return;LV.own='adam';LV.safe=.6;LV.kp.st='set';if(G.capT!=null||G.beaten&&LV.men.some(f=>f.cap&&f.a.pose==='sit')){const c=LV.men.find(f=>f.cap);if(c&&c.st!=='float'){c.st=G.capT!=null?'capfloat':'sit';c.t=0}}$('task').hidden=false;if(LV.pals[0])palStar(LV.pals[0].a)}

// ---------- fingers: tap, hold and swipe on two buttons ----------
const SWIPE=34;
function lvDodgeDown(e){if(!LV)return;if(LV.own!=='adam')return lvTackle();LV.press={id:e?.pointerId,x:e?.clientX,y:e?.clientY,at:G.real,used:false}}
function lvDodgeMove(e){const q=LV?.press;if(!q||q.used||e.pointerId!==q.id)return;const x=e.clientX-q.x,y=e.clientY-q.y;if(Math.hypot(x,y)<SWIPE)return;q.used=true;LV.shield=0;lvGesture(Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):y<0?'U':'D')}
function lvDodgeUp(){const q=LV?.press;if(!q)return;LV.press=null;if(LV.shield){LV.shield=0;return}if(!q.used)lvTap()}
function lvGesture(w){if(LV.aim)return lvMove('fake');if(LV.own!=='adam')return;if(w==='U')lvMove('rainbow');else if(w==='D')lvMove('drag');else lvMove('roulette',lvSide(w==='R'?1:-1))}
const lvSide=scr=>{const l=leftOf(adam.yaw);return Math.sign(-scr*l.x)||-scr};                  // a side on the screen, turned into Adam's own left or right
function lvNear(r=3.4){let b=null,D=r;for(const f of LV.men){if(OUT.includes(f.st))continue;const d=dist2(f.a.pos,adam.pos);if(d<D){D=d;b=f}}return b}
function lvAway(f){const i=input();if(Math.abs(i.x)>.35)return lvSide(Math.sign(i.x));if(!f)return adam.pos.x>0?-Math.sign(Math.cos(adam.yaw))||-1:1;const d=f.a.pos.clone().sub(adam.pos).dot(leftOf(adam.yaw));if(f.lean)return -f.lean;return Math.abs(d)>.15?-Math.sign(d):adam.pos.x*leftOf(adam.yaw).x>0?-1:1}
function lvTap(){if(LV.aim)return lvMove('fake');const f=lvNear(easy?4.6:3.4),s=lvAway(f),i=input(),ahead=f&&f.a.pos.clone().sub(adam.pos).normalize().dot(fwdOf(adam.yaw))>.7;
 if(!f)return lvMove(Math.abs(i.x)>.3?'side':'stepover',s);
 if(easy){const o=['side','nutmeg','stepover','drag','roulette','rainbow'].filter(m=>beats(m,f,s)&&(m!=='nutmeg'||ahead&&dist2(f.a.pos,adam.pos)<3)&&(m!=='rainbow'||ahead)).sort((a,b)=>LV.log.lastIndexOf(a+(a==='side'?s:''))-LV.log.lastIndexOf(b+(b==='side'?s:''))||Math.random()-.5);return lvMove(o[0]||'side',s)}
 if(i.y>.6&&ahead&&dist2(f.a.pos,adam.pos)<2.7&&f.st!=='lunge')return lvMove('nutmeg',s);lvMove(Math.hypot(i.x,i.y)<.25?'stepover':'side',s)}
function lvMove(m,s=lvAway(lvNear())){if(LV.free||LV.mv||LV.kick||LV.ouch>0)return;if(LV.cool>0){LV.later={m,s,t:.22};return}
 const aim=LV.aim&&lvTarget().x;if(LV.aim){lvAimEnd();m='fake'}LV.shield=0;const y=Math.abs(near0(adam.yaw))<1.1&&m!=='tackle'?adam.yaw*.6:adam.yaw;LV.mv={m,s,t:0,yaw:y,done:false,aim};adam.ease=30;adam.side=m==='fake'?1:s;Sound.whoosh();fx.spark(adam.pos.clone().setY(.1),8,0xdff4ff,2.2,.14,.4);hint('dodge',0);if(m==='fake')LV.fakes++}
function lvTackle(){const h=LV.own;if(LV.ouch>0||h?.a&&h.st!=='own'){LV.early=.45;return}LV.early=0;if(LV.mv||LV.cool>0||LV.free||LV.own==='mate')return;const f=LV.men.find(f=>f===LV.own),b=ball.position;adam.yaw=Math.atan2(b.x-adam.pos.x,b.z-adam.pos.z);LV.mv={m:'tackle',s:1,t:0,yaw:adam.yaw,done:false,f};Sound.whoosh()}

// the moment a move meets the defenders
function lvJudge(M){const p=adam.pos,F=fwdOf(M.yaw);let won=0,read=false,perfect=false;for(const f of LV.men){const d=dist2(f.a.pos,p);if(!KIND[f.kind]||OUT.includes(f.st)||d>3.7)continue;const to=f.a.pos.clone().sub(p).setY(0).normalize(),front=to.dot(F);if(M.m!=='drag'&&M.m!=='roulette'&&front<-.1)continue;if(M.m==='nutmeg'&&(front<.55||d>3.1))continue;
  if(beats(M.m,f,M.s)){won++;perfect||=f.st==='lunge'&&f.t<.22||f.st==='warn'&&f.t>KIND[f.kind].warn*.72;lvBeaten(f,M.m)}else{if(f.st!=='mark'||d<2.6)read=true;if(M.m==='nutmeg'&&f.st==='lunge')M.fail=f}}
 if(M.m==='fake'&&GOAL-p.z<19){const k=LV.kp;if(k.st==='set'&&(LV.fakes<2||LV.fakes%3===0)){k.st='fooled';k.t=0;k.dir=Math.sign((M.aim??0)-keeper.pos.x)||1;keeper.face('shock');won++}else read=true}
 const sig=M.m+(M.m==='side'?M.s:'');const same=LV.log[LV.log.length-1]===sig;LV.log.push(sig);if(M.m==='side')LV.sides.push(M.s);
 if(won){LV.safe=Math.max(LV.safe,MV[M.m].T*(1-M.t)+.32);LV.chain+=same?0:1;const id=MV[M.m].pose==='quick'?'quick':M.m;if(!G.style.includes(id))G.style.push(id);G.lastSkill=id;my.tricks=(my.tricks||0)+1;planetWon(M.m);energy((same?8:20)+(perfect?8:0));charge2(same?0:1);comboAdd(M.m);pop(MV[M.m].n+(LV.chain>1?' x'+LV.chain:'')+'!','gold');Sound.good();world.hype.value=Math.max(world.hype.value,.3+.15*LV.chain);if(perfect)G.slow=.45;snap('skill',lvPick(['WHOOSH!','ZIP!','ZOOM!']),.05);saw('dodge')}
 else if(read&&planetKnows(M.m))pop('LEARNED! NEW TRICK!','tip');
 else if(read&&LV.log.length>2&&LV.log.slice(-3).every(x=>x===sig)){pop('NEW TRICK!','tip')}}
function lvBeaten(f,m){f.t=0;if(f.st==='lunge'&&KIND[f.kind].slide){f.st='tumble';f.dir??=v3(0,0,-1)}else{f.st='beat';f.how=m;f.dur=1.25+.2*G.help}f.a.face('shock');fx.boom(f.a.pos.clone().setY(1.2),.8,0xffd21f);if(LV.press0===f)LV.press0=null;if(f===LV.tackler)lvCalm();if(f.cap&&LV.sc.beaten)LV.sc.beaten(f,m);else if(f.cap&&LV.phase===1){LV.phase=2;taskDots();f.st='tumble';f.dir=v3(0,0,1);wait(700,()=>{if(LV&&G.state==='live'&&!LV.shot){LV.wall=true;G.wall=0;G.wallGone=false;G.sangWall=false;pop('ICE WALL! SHOOT HIGH!','tip')}})}}
function lvCalm(){LV.tackler=null;fx.warn[0].visible=fx.bang.visible=false;hint('dodge',0)}

// ---------- shooting ----------
const lvRange=()=>GOAL-adam.pos.z<33;
function lvShootDown(e){if(!LV||LV.kick||LV.ouch>0)return false;if(LV.own!=='adam'){if(LV.own==='mate'&&LV.holder)return palShoot();LV.buf=easy?1.1:.75;return true}if(LV.fence&&!G.powered){pop('BEAT THE CAPTAIN FIRST!','tip');return false}if(G.drawOK&&!G.powered&&!LV.free&&lvRange())return startDraw();if(!lvRange()){pop('GET CLOSER!','tip');return false}
 if(LV.mv&&LV.mv.t<.75)return false;LV.mv=null;adam.upright();adam.pos.y=0;LV.shield=0;LV.aim={corner:lvOpen(),t:0,id:e?.pointerId,x:e?.clientX||0,y:e?.clientY||0,dx:0,dy:0,c:0};fx.aim.visible=true;hint('shoot',0);Sound.charge();return true}
function lvShootMove(e){const a=LV?.aim;if(!a||e.pointerId!==a.id)return;const k=Math.min(innerWidth,1180)/1180;a.dx=(e.clientX-a.x)/k;a.dy=(e.clientY-a.y)/k}
function lvShootUp(lost){const a=LV?.aim;if(!a)return;if(lost)return lvAimEnd();let type=lvType();if(type==='curve')LV.lastBend=-Math.sign(a.dx)||1;else if(easy&&LV.free&&!LV.pen&&(type==='normal'||type==='power')){type='curve';LV.lastBend=-LV.s}const to=lvTarget(type);lvAimEnd();lvStrike(type,to,a.c)}
function lvAimEnd(){if(!LV?.aim)return;LV.aim=null;fx.aim.visible=false;const b=$('shoot');b.textContent=G.drawOK?'DRAW':'SHOOT'}
const lvType=()=>{const a=LV.aim,x=Math.abs(a.dx),y=Math.abs(a.dy);return Math.max(x,y)>30?(x>y?'curve':a.dy<0?'chip':'low'):a.c>.42?'power':'normal'};
const NAMES={normal:'SHOOT',power:'POWER',chip:'CHIP',curve:'CURVE',low:'LOW'};
// the open corner when nobody steers: picked once, so a long aim gives the keeper time to read it
function lvOpen(){const k=LV.kp.st==='fooled'?keeper.pos.x+LV.kp.dir:keeper.pos.x;return k>.12?-1:k<-.12?1:adam.pos.x>0?-1:1}
function lvTarget(type=LV.aim?lvType():'normal'){let y;const i=input();y={normal:.85,power:1.45,chip:1.75,curve:1.25,low:.24,volley:1.0,header:1.3,bicycle:1.6}[type]||.9;let x;if(Math.abs(i.x)>.28&&!LV.free||Math.abs(i.x)>.5)x=-Math.sign(i.x)*lerp(1.2,GW-.38,clamp((Math.abs(i.x)-.28)/.5));else x=(LV.kp.st==='fooled'?lvOpen():LV.aim?.corner||lvOpen())*(GW-(easy?.42:.8));
 if(type==='curve'&&LV.wall&&!G.wallGone)y=1.8;
 if(type==='chip')x*=.55;if(type==='header'||type==='bicycle')x*=.84;return planetAim(v3(x,y,GOAL),type)}
function lvStrike(type,to,c=0){if(G.powered){G.to=v3(to.x,clamp(to.y,.5,1.6),GOAL+.1);G.sp=30;recStart();G.charge=1;adam.yaw=0;keeper.upright();keeper.pos.z=GOAL-.7;G.short=!!G.seen['cut-'+G.powered];const P=POWERS[G.powered];go('cutin');moveName(P.name);Sound.charge();if(G.powered==='dragon')Sound.roar();return hideWorld()}
 recStart();LV.kick={type,to,c,t:0,done:false,bend:LV.lastBend||1};snap('shot',lvPick(['BOOM!','KAPOW!']),.12)}
function lvLaunch(K){const b=ball.position,{type,to,c}=K;let sp={normal:19.5,power:18+9*c,chip:9,curve:18.5,low:23,volley:23,header:17,bicycle:21}[type];const dx=to.x-b.x,dz=GOAL-b.z,D=Math.hypot(dx,dz),T=type==='chip'?clamp(D/9,1.4,2):D/sp;let ax=0;if(type==='curve'){ax=17*(K.bend||1)}
 if(D>25&&type!=='power'&&type!=='curve'&&!easy)to.y+=.5;bvel.set((dx-.5*ax*T*T)/T,type==='low'?.35:(to.y-b.y+.5*LG*T*T)/T,dz/T);LV.own=null;LV.shot={type,t:0,ax,T,to:to.clone(),c,read:v3(dx/T,0,0)};LV.noTouch=.45;LV.buf=0;const same=G.shots.filter(x=>x===type).length;G.shots.push(type);LV.kp.react=.21-.035*Math.min(2,same)-.022*Math.min(3,G.results.filter(Boolean).length)+.05*G.help+(type==='volley'||type==='header'||type==='bicycle'?.07:0)+(easy?.03:0);
 LV.tried=(LV.tried||0)+1;Sound.kick(type==='chip'?.35:.5+.5*c);fx.boom(b.clone(),type==='power'?1.9:K.first?.8:1.2,0xffd21f);fx.spark(b,type==='power'?26:14,0xffffff,4,.2,.6);fx.clear();fx.trail=shotTrail();if(type==='power')G.slow=.5;planetShot(K);
 LV.men.forEach(f=>{if(f.kind==='wallman')f.jump=.0001;if(f.st==='block'){f.st='blocking';f.t=0;f.bx=Math.sign(b.x+bvel.x*.25-f.a.pos.x)||1}})}
// a ball in the air or on the run, hit without stopping it
function lvFirst(){const b=ball.position,D=dist2(b,adam.pos);if(LV.buf<=0||LV.own||LV.kick||LV.noTouch>0||D>(easy&&LV.pass?2.3:1.75)||b.y>(LV.pass?.hit||2.3)||!lvRange())return;const y=b.y,type=y<.55?'normal':y<1.1?'volley':y>1.95||fwdOf(adam.yaw).z<-.35?'bicycle':'header';LV.buf=0;LV.mv=null;const hd=LV.pass;palGot();comboAdd(type==='normal'?hd?'first':'rebound':type);recStart();adam.pos.x=lerp(adam.pos.x,b.x,.6);adam.pos.z=lerp(adam.pos.z,b.z-.45,.6);const to=lvTarget(type);LV.kick={type,to,c:.7,t:.02,done:false,first:true};G.slow=.3;pop(type==='normal'?'FIRST TIME!':{volley:'VOLLEY!',header:'HEADER!',bicycle:'BICYCLE KICK!'}[type],'gold');energy(12);charge2(1);snap('shot','KAPOW!',.06)}

// ---------- the ball ----------
const iceAt=(x,z)=>ice.patches.some(p=>p.visible&&!p.melt&&(((x-p.position.x)*Math.cos(p.rotation.y)-(z-p.position.z)*Math.sin(p.rotation.y))/p.scale.x)**2+(((x-p.position.x)*Math.sin(p.rotation.y)+(z-p.position.z)*Math.cos(p.rotation.y))/p.scale.z)**2<.72);
function lvBall(dt){const b=ball.position,v=bvel,n=Math.max(1,Math.ceil(v.length()*dt/.14)),h=dt/n,was=TMP.copy(b).clone();
 for(let i=0;i<n;i++){const z0=b.z;if(b.y>BR+.002||v.y>0)v.y-=LG*h;if(LV.shot?.ax)v.x+=LV.shot.ax*h;b.addScaledVector(v,h);
  if(b.y<BR){b.y=BR;if(v.y<-1.3){v.y*=-.55;if(v.y>2)Sound.kick(.12)}else v.y=0}
  if(b.y<=BR+.01){const f=Math.exp(-h*(LV.shot?.12:LV.pass||LV.toFoe?.35:iceAt(b.x,b.z)?.25:1.0));v.x*=f;v.z*=f}
  if(Math.abs(b.x)>WIDE-.4){b.x=Math.sign(b.x)*(WIDE-.4);v.x*=-.6;LV.shot=null}if(b.z<1){b.z=1;v.z=Math.abs(v.z)*.6}
  for(const q of lvIce)if(q.on&&b.y<1.1){const d=dist2(b,q.g.position);if(d<.62+BR){const nx=(b.x-q.g.position.x)/(d||1),nz=(b.z-q.g.position.z)/(d||1),hit=v.x*nx+v.z*nz;if(hit<0){if(v.length()>20){lvSmash(q);v.multiplyScalar(.8)}else{v.x-=1.6*hit*nx;v.z-=1.6*hit*nz;Sound.kick(.3);LV.shot=null}}}}
  if(LV.wall&&!G.wallGone&&G.wall>.3&&z0<GOAL-1.75&&b.z>=GOAL-1.75&&Math.abs(b.x)<2.3&&b.y<1.5*G.wall){if(LV.shot?.type==='power'&&LV.shot.c>.75){shatter();v.multiplyScalar(.72);pop('SMASH!','gold')}else{b.z=GOAL-1.95;v.z*=-.42;v.x*=.5;v.y=2;Sound.bonk();fx.spark(b,16,0xc8f4ff,4,.22,.6);pop('SHOOT HIGH!','tip');LV.shot=null;LV.noTouch=.1}}
  planetBall(b,v,h,z0);if(lvBodies(b,v))return;if(LV.kp.st!=='down'&&lvSave(b,v))return;
  if(z0<GOAL&&b.z>=GOAL){const X=Math.abs(b.x),post=Math.abs(X-GW)<.17&&b.y<GH+.1||Math.abs(b.y-GH)<.15&&X<GW+.1;if(post){b.z=GOAL-.05;v.z*=-.45;v.x*=.6;Sound.bonk();pop('OFF THE POST!','sad');Sound.ooh();LV.shot=null;LV.noTouch=.1;fx.boom(b.clone(),1.2,0xffffff);continue}
   if(X<GW&&b.y<GH)return lvGoal();return liveLost(b.y>GH?'TOO HIGH!':'SO CLOSE!')}}
 roll(was.distanceTo(b),v3(v.x||.001,0,v.z).normalize())}
function lvSmash(q){q.on=q.g.visible=false;Sound.shatter();const c_=ROCK[G.team]||ROCK.ice;for(let i=0;i<4;i++)fx.spark(q.g.position.clone().setY(.3+i*.25),12,i%2?c_[0]:c_[1],6,.36,1,-9,2)}
function lvBodies(b,v){for(const f of LV.men){if(['float','capfloat','script'].includes(f.st)||f===LV.own)continue;const a=f.a.pos,d=dist2(b,a),low=['sit','tumble','lunge'].includes(f.st),R=(f.st==='blocking'?.72:.40)+BR,H=low?.7:1.5;if(d>R||b.y>a.y+H||b.y<a.y-.06)continue;if(LV.shot&&LV.shot.t<.05||LV.nut===f||v.length()<6)continue;const nx=(b.x-a.x)/(d||1),nz=(b.z-a.z)/(d||1),hit=v.x*nx+v.z*nz;if(hit>=0)continue;if(LV.toFoe)continue;if(LV.pass&&!low){palCut(f);return true}v.x-=1.5*hit*nx;v.z-=1.5*hit*nz;v.multiplyScalar(.5);v.y=Math.max(v.y,1.6);if(LV.shot&&LV.shot.type!=='mate'){pop('BLOCKED!','sad');f.a.face('shock')}LV.shot=null;LV.noTouch=.12;Sound.bonk();fx.boom(b.clone(),1,0x9fe4ff);if(!low){f.st='beat';f.t=0;f.dur=.8;f.how='hit'}return true}return false}
function lvGoal(){const b=ball.position,sh=LV.shot,n={chip:'CHIP GOAL',curve:'CURVE GOAL',low:'LOW DRIVE',power:'POWER GOAL',volley:'VOLLEY GOAL',header:'HEADER GOAL',bicycle:'BICYCLE GOAL'}[sh?.type];G.to=b.clone();G.bolt=false;const as=LV.assist&&LV.t-LV.assistT<7?LV.assist:null;G.volley=!!as;if(as){palStar(as.a);if(!n)moveName(volleyName()),wait(950,()=>moveName())}comboGoal();G.dive=LV.kp.dir||1;G.sp=v3().copy(bvel).length();goal();if(n){moveName(n+'!');wait(950,()=>moveName())}my.how??={};my.how[sh?.type||'tap']=1;keep()}

// ---------- the keeper ----------
function lvKeeper(dt){const k=LV.kp,p=keeper.pos,b=ball.position,sh=LV.shot;k.t+=dt;planetKeep(dt);keeper.yaw=Math.PI+clamp((p.x-b.x)*.09,-.5,.5);
 if(k.st==='set'){let z=GOAL-.8;const D=GOAL-adam.pos.z;if(LV.keep==='rush'&&LV.own==='adam'&&D<21)z=GOAL-clamp(G.shots.includes('chip')?(21-D)*.4:D-3.1,.8,G.shots.includes('chip')?2.2:9);else if(LV.own==='adam'&&D<17&&!LV.wall&&!LV.free)z=GOAL-clamp((17-D)*.4,.8,2.3);const f=clamp((GOAL-p.z)/Math.max(6,GOAL-b.z),0,1);let x=LV.keepX??clamp(b.x*(.16+f*.8),-1.5,1.5);x+=Math.sin(G.t*1.6)*.22;const slowpoke=easy?.3+.15*G.help:.15;k.lean=LV.aim?(LV.aim.t>slowpoke&&!LV.free?Math.sign(lvTarget().x)*Math.min(1.3,(LV.aim.t-slowpoke)*2.6):0):LV.kick||sh?k.lean:0;x+=k.lean||0;if(!(LV.kick||sh)||sh?.type==='mate'){p.x+=clamp(x-p.x,-.6,.6)*(LV.aim?8:5)*dt;p.z+=clamp(z-p.z,-1,1)*(LV.keep==='rush'?LV.aim?(easy?.8:2.4):5.4:4.2)*dt}p.y=LV.wall?G.wall*.5:0;keeper.phase+=dt*8;keeper.set('keeper');if(!LV.aim)keeper.face('fierce');
  if(sh&&sh.t>(k.react||.2)&&bvel.z>3){k.st='dive';k.t=0;k.x0=p.x;lvRead()}
  // a loose ball close by: he comes for it
  else if(!sh&&!LV.own&&b.z>GOAL-6&&Math.abs(b.x)<5&&b.y<1){const d=v3(b.x-p.x,0,b.z-p.z),l=d.length();p.addScaledVector(d.normalize(),Math.min(l,4.4*dt));if(l<.7){LV.own='keeper';return lvCaught()}}
  else if(LV.own==='adam'&&dist2(b,p)<.95&&!LV.mv&&LV.safe<=0&&b.y<.8){return lvCaught()}}
 else if(k.st==='dive'){if(sh?.type==='curve'&&k.t>.24&&!k.again){k.again=1;lvRead(true)}const dx=k.to-p.x,sp=(4.2-.4*G.help)*(G.dazzle?.6:1)*(sh?.type==='low'?.86:1);if(Math.abs(dx)>.6)p.x+=Math.sign(dx)*Math.min(Math.abs(dx)-.55,sp*dt);const s=smooth(clamp(k.t/.34));keeper.ease=30;if(!k.still&&k.t<.12&&Math.abs(dx)<.6)k.still=true;if(k.slow&&!k.still){if(Math.abs(dx)<.62)k.still=true;keeper.set('keeper')}else if(k.still){if(Math.abs(dx)>.08)p.x+=Math.sign(dx)*Math.min(Math.abs(dx),2.6*dt);keeper.upright();keeper.set('hold');if(k.hy>1.6&&b.z>p.z-3.2)p.y=Math.min(GOAL-p.z<2.4?.55:.15,p.y+dt*3)}else{keeper.set('dive');keeper.side=-k.dir;keeper.tilt(turn(0,0,k.dir*1.32*s),.55);p.y=Math.sin(clamp(k.t/.7)*Math.PI)*(.18+.35*clamp(k.hy-.6))}if(k.t>(k.slow?3:.95)||!sh&&k.t>.5){k.st='down';k.t=0}}
 else if(k.st==='fooled'){const s=smooth(clamp(k.t/.3));keeper.ease=26;keeper.set('dive');keeper.side=-k.dir;keeper.tilt(turn(0,0,k.dir*1.3*s),.55);if(k.t<.4)p.x+=k.dir*3*dt;p.y=k.t<.5?Math.sin(clamp(k.t/.5)*Math.PI)*.3:0;if(k.t>.6){k.st='down';k.t=-.15}}
 else if(k.st==='down'){p.y=Math.max(-.28,p.y-dt*2.4);if(k.t>.55){keeper.upright();p.y=0;keeper.set('sit');keeper.face('dizzy')}if(k.t>1.05+.15*G.help){keeper.upright();keeper.ease=16;keeper.face('fierce');k.st='set';k.t=0;k.again=0}}}
// where will the ball cross? He reads a curve too late, and jumps wrong if he dived for a fake.
function lvRead(full){const k=LV.kp,b=ball.position,T=Math.max(.02,(keeper.pos.z-b.z)/Math.max(3,bvel.z)),ax=LV.shot?.ax||0;k.to=clamp(b.x+bvel.x*T+(full?.5*ax*T*T:0),-GW-.2,GW+.2);k.hy=b.y+bvel.y*T-.5*LG*T*T;k.dir=Math.sign(k.to-keeper.pos.x)||1;k.still=Math.abs(k.to-keeper.pos.x)<.55;k.slow=T>.62}
function lvSave(b,v){const k=LV.kp,p=keeper.pos;if(!LV.shot||v.z<=0||Math.abs(b.z-p.z)>.32)return false;let reach;const dx=b.x-p.x,y=b.y-p.y;if(k.st==='dive'&&k.slow&&!k.still)reach=Math.abs(dx)<.8&&y<1.9;else if(k.st==='dive'&&!k.still){const s=clamp(k.t/.34);reach=dx*k.dir>-.35&&dx*k.dir<.35+.80*s&&y<1.05+.45*s;if(LV.shot.type==='low'&&dx*k.dir>.62)reach=false}else if(k.st==='fooled')reach=false;else reach=Math.abs(dx)<(GOAL-p.z>3?.92:.50)&&y<1.95;   // out of his goal he makes himself big
 if(reach&&LV.shot.hot&&Math.abs(dx)>.38){pop('TOO HOT TO HOLD!','gold');k.st='down';k.t=0;return false}
 if(!reach)return false;const fast=v.length()>20.5,far=Math.abs(dx)>.72,mateShot=LV.shot.type==='mate';
 if(fast||far||mateShot||LV.wall){Sound.bonk();fx.boom(b.clone(),1.4,0x44e08a);pop(mateShot?'REBOUND!':'PARRIED!',mateShot?'gold':'sad');Sound.ooh();const s=mateShot?-LV.s:Math.sign(dx)||k.dir;v.set(mateShot?(adam.pos.x-b.x)*.75:s*2.6,mateShot?5.2:3.4,mateShot?-Math.max(4.5,(b.z-adam.pos.z-1.5)*.72):-5.4);LV.shot=null;LV.noTouch=.12;b.z=p.z-.4;k.st='down';k.t=0;G.slow=.55;return true}
 LV.own='keeper';lvCaught();return true}
function lvCaught(){G.plan='save';G.to=ball.position.clone();G.dive=Math.sign(ball.position.x-keeper.pos.x)||1;keeper.upright();keeper.pos.y=0;keeper.set('hold');saved()}

// ---------- the defenders ----------
function lvMen(dt){let slow=1;const p=adam.pos,b=ball.position,G_=v3(-p.x*.55,0,GOAL-p.z).normalize(),loose=!LV.own&&!(LV.shot&&LV.shot.t<1.1),awake=LV.men.filter(f=>KIND[f.kind]&&['mark','press','block'].includes(f.st));palJobs(dt);let first=null,fd=99;if(loose&&LV.toFoe&&awake.includes(LV.toFoe)){first=LV.toFoe;fd=dist2(first.a.pos,b)}else if(loose)for(const f of awake){const d=dist2(f.a.pos,b);if(d<fd){fd=d;first=f}}
 for(const f of LV.men){const a=f.a,K=KIND[f.kind],D=dist2(a.pos,p);f.t+=dt;const face=o=>{const y=Math.atan2(o.x-a.pos.x,o.z-a.pos.z);a.yaw+=near0(y-a.yaw)*(1-Math.exp(-dt*12))};
  const run=(x,z,sp)=>{const dx=x-a.pos.x,dz=z-a.pos.z,l=Math.hypot(dx,dz);if(l<.18){a.set('ready');return 0}const q=Math.min(sp,l*5);a.pos.x+=dx/l*q*dt;a.pos.z+=dz/l*q*dt;a.phase+=q*dt*2.35;a.effort=clamp(q/6.4,.2,1);a.lean=0;a.set(q>1?'sprint':'ready');return q};
  if(f.kind==='wallman'){if(f.jump){f.jump+=dt;a.pos.y=Math.max(0,Math.sin(clamp(f.jump/.62)*Math.PI)*.62);a.set('cheer');a.shade.position.y=.012-a.pos.y;if(f.jump>.9){f.jump=0;f.kind='inter';f.st='beat';f.dur=.5;f.t=0;a.pos.y=0;a.shade.position.y=.012}}else if(f.st==='float');else{a.set('stand');face(b)}continue}
  if(f.st==='float'||f.st==='capfloat'){if(f.st==='capfloat'&&G.capT==null){f.st='sit';f.t=0}continue}
  if(f.st==='script')continue;
  if(f.st==='tumble'){const k=clamp(f.t/.7);a.set('ball');tumble(a,k,1,.6);a.pos.addScaledVector(f.dir,2.4*dt*(1-k));if(k>=1){drop(a);f.st='sit';f.t=0}continue}
  if(f.st==='sit'){a.set('sit');if(Math.random()<dt*5)fx.spark(a.pos.clone().add(v3((Math.random()-.5)*.6,1.05,0)),1,0xffd21f,.5,.2,.6,0,.2);if(f.t>(f.cap?2.6:2.1)+.4*G.help){a.upright();a.face(K.face);f.st='mark';f.t=f.wait=0;f.left=3}continue}
  if(f.st==='beat'){const w=Math.sin(f.t*16)*.16*Math.max(0,1-f.t);a.set(f.how==='nutmeg'?'spin':'ready',.3);a.side=1;a.lean=0;if(f.how!=='nutmeg')a.tilt(turn(0,0,w),.1);else a.yaw+=dt*3;if(f.t>(f.dur||1.2)){a.upright();a.face(K.face);f.st='mark';f.t=f.wait=0;f.lean=0}continue}
  if(f.st==='own'){ // he has the ball: he wriggles away from Adam, then clears it
   f.keep=(f.keep||0)+dt;const away=v3(a.pos.x-p.x,0,a.pos.z-p.z).normalize(),q=v3(away.x*.5-a.pos.x*.07+Math.sin(G.t*1.7)*.8,0,away.z*.35-.25*(a.pos.z>66?1:-.2)).normalize(),sp=(f.keep<1.6?5:4.2)-.4*G.help;run(a.pos.x+q.x*3,clamp(a.pos.z+q.z*3,30,76),sp);a.pos.x=clamp(a.pos.x,-WIDE+1.5,WIDE-1.5);a.yaw+=near0(Math.atan2(q.x,q.z)-a.yaw)*(1-Math.exp(-dt*7));const F=fwdOf(a.yaw);b.lerp(TMP2.copy(a.pos).addScaledVector(F,.55).setY(BR),1-Math.exp(-dt*16));roll(sp*dt,F);a.face('joy');if(easy&&D<1.35&&(f.close=(f.close||0)+dt)>1.05){lvWon(f);return slow}if(f.keep>(LV.id==='steal'||LV.id==='rondo'?22:LV.fence?15:7)){Sound.kick(.8);return liveLost('THEY CLEARED IT!')}continue}
  if(f.st==='blocking'){a.pos.x+=f.bx*5*dt*Math.max(0,1-f.t*2);a.set('slide');a.yaw=f.bx*Math.PI/2;if(f.t>.7){f.st='sit';f.t=1}continue}
  if(f.st==='warn'){a.set('ready');if(LV.own!=='adam'&&LV.own){lvCalm();f.st='mark';continue}
   const s=LV.sides.slice(-2);if(f.t<=dt*1.5)f.lean=f.kind!=='aggr'&&s.length>1&&s[0]===s[1]?s[0]:0;let lead=.3;const wait=Math.max(0,K.warn+.08*G.help-f.t);for(let i=0;i<4;i++)lead=wait+Math.min(.8,Math.hypot(b.x+vel.x*lead-a.pos.x,b.z+vel.z*lead-a.pos.z)/(K.slide?TUNE.slide*.8:5));const to=v3(b.x+vel.x*lead,0,b.z+vel.z*lead);if(f.lean)to.addScaledVector(leftOf(adam.yaw),f.lean*1.35);if(f.t<K.warn*.72)f.dir.copy(to.sub(a.pos).setY(0).normalize());a.yaw+=near0(Math.atan2(f.dir.x,f.dir.z)-a.yaw)*.4;
   const w=fx.warn[0];w.visible=fx.bang.visible=easy||!team.decoys||LV.light>0;w.position.copy(a.pos).setY(.03);w.rotation.y=a.yaw;w.scale.z=K.slide?1:.6;fx.bang.position.copy(a.pos).setY((team.pull?2.75:1.95)+Math.abs(Math.sin(G.real*12))*.12);if(!G.seen.dodge)hint('dodge',1);slow=Math.min(slow,G.seen.dodge?.72:.42);
   if(f.t>K.warn+.08*G.help&&K.feint&&!f.feinted&&Math.random()<.6){f.feinted=1;f.st='mark';f.t=0;f.wait=K.hold-.3;LV.next=LV.t+.4;a.face('joy');pop('HE FAKED!','tip');lvCalm();continue}
   if(f.t>K.warn+.08*G.help){f.feinted=0;f.st='lunge';f.t=0;f.near=9;w.visible=fx.bang.visible=false;Sound.slide();a.ease=26;if(K.slide)iceTrail(f,Math.max(0,foes.indexOf(f)))}continue}
  if(f.st==='lunge'){const icy=iceAt(a.pos.x,a.pos.z),v=K.slide?TUNE.slide*Math.max(.15,1-f.t*(icy?.55:.95)):6.4*Math.max(0,1-f.t*2.4),end=K.slide?.85:.40;a.set(K.slide?'slide':'kick',clamp(.35+f.t*1.6));a.pos.addScaledVector(f.dir,v*dt);if(K.slide&&Math.random()<dt*30)fx.spark(a.pos.clone().setY(.05),1,icy?0xe8fbff:0xa9d88a,2.5,.17,.5);f.near=Math.min(f.near,D);
   for(const q of lvIce)if(q.on&&dist2(a.pos,q.g.position)<.9){lvSmash(q);f.st='tumble';f.t=0;a.face('dizzy');pop('CRASH!','gold');energy(15);break}
   if(f.st!=='lunge'){lvCalm();a.ease=16;continue}
   const foot=TMP2.copy(a.pos).addScaledVector(f.dir,.5);if(LV.own==='adam'&&LV.safe<=0&&b.y<.75&&(Math.hypot(b.x-foot.x,b.z-foot.z)<(K.slide?.66:.7)||D<.62)&&!lvGuarded(f)){lvRobbed(f);if(f.st==='own')continue}
   else if(LV.own==='adam'&&LV.shield&&D<1.0){f.st='beat';f.how='bump';f.dur=1.1;f.t=0;a.pos.addScaledVector(f.dir,-.6);pop('SHIELD!','gold');comboAdd('shield');energy(12);LV.chain++;LV.log.push('shield');Sound.bonk();lvCalm();a.ease=16;continue}
   if(LV.own===f){b.lerp(TMP2.copy(a.pos).addScaledVector(f.dir,.6).setY(BR),1-Math.exp(-dt*14));if(f.t>end*.75){a.ease=16;a.upright();f.st='own';f.t=f.keep=f.close=0;lvCalm()}continue}
   if(f.t>end){a.ease=16;const missed=LV.own==='adam';if(f.cap&&--f.left>0&&missed&&D<9){f.st='mark';f.wait=9;f.t=0;a.yaw=Math.atan2(p.x-a.pos.x,p.z-a.pos.z)}else if(K.slide){f.st='sit';f.t=f.cap?0:.5;a.face(missed?'dizzy':'joy');if(f.cap&&missed)pop('NOW! GO!','gold')}else{f.st='beat';f.how='miss';f.t=0;f.dur=.7}if(missed&&f.near<1.9&&LV.safe<=0){Sound.good();energy(8)}lvCalm()}continue}
  // awake: find a place, then decide
  if(first===f&&fd<(LV.pass?2.6:11)){run(b.x+bvel.x*.25,b.z+bvel.z*.25,K.sp);face(b);if(fd<.72&&b.y<.9&&bvel.length()<10){LV.own=f;f.st='own';f.keep=0;f.close=0;LV.chain=0;LV.pass=null;LV.land=null;if(LV.toFoe)LV.toFoe=null;else{comboEnd();pop('WIN IT BACK!','tip')}Sound.kick(.3)}continue}
  const job=palJob(f,D);if(job){run(job.x,job.z,K.sp*job.k);face(b);f.st='mark';f.wait=0;if(job.at)palPress(f,job.at,dt);continue}
  let x,z,sp=K.sp;const g=K.gap;
  if(f.kind==='blocker'){const t=clamp((GOAL-9-p.z)/Math.max(1,GOAL-p.z),.3,.75);x=lerp(p.x,0,t);z=lerp(p.z,GOAL,t)}else if(g){const side=f.kind==='inter'?1.1:0;x=p.x+G_.x*g+vel.x*.25+side*Math.sign(a.pos.x-p.x||1);z=p.z+G_.z*g}else{x=b.x+vel.x*.35;z=b.z+vel.z*.35}
  if(LV.own!=='adam'){sp*=.6}if(p.z<a.pos.z-15&&!['chaser'].includes(f.kind)){a.set('ready');face(p);continue}
  const q=run(x,z,sp);face(b);f.st=q>2.5&&!g?'press':D<2.6&&q>3.4?'press':'mark';if(LV.aim&&D<9&&D>1.6&&a.pos.z>p.z+1&&Math.abs(a.pos.x-lerp(p.x,lvTarget().x,clamp((a.pos.z-p.z)/(GOAL-p.z))))<1.7)f.st='block';if(f.st==='block'){a.set('hold');continue}
  if(D<4)f.wait+=dt;else f.wait=Math.max(0,f.wait-dt);
  if(LV.own==='adam'&&!LV.tackler&&D<K.reach+Math.max(0,((a.pos.x-p.x)*vel.x+(a.pos.z-p.z)*vel.z)/(D||1))*K.warn*(K.hold?.35:.7)&&!LV.kick&&!LV.free&&LV.t>.8&&(LV.next||0)<LV.t){const sep=dist2(b,p);if(!K.hold||f.wait>K.hold||Math.hypot(vel.x,vel.z)>5.4&&f.wait>.35||sep>1.35||LV.slow>.8){f.st='warn';f.t=0;f.wait=0;LV.tackler=f;LV.next=LV.t+1.15+.35*G.help;Sound.warn();G.warned=f}}}
 for(let i=0;i<LV.men.length;i++)for(let j=i+1;j<LV.men.length;j++){const A=LV.men[i].a.pos,B=LV.men[j].a.pos,d=dist2(A,B);if(d<1&&d>.01&&LV.men[i].kind!=='wallman'){const k=(1-d)*.5/d;A.x+=(A.x-B.x)*k;A.z+=(A.z-B.z)*k;B.x-=(A.x-B.x)*k;B.z-=(A.z-B.z)*k}}
 if(!LV.mv&&LV.safe<=0)for(const f of LV.men){if(['sit','tumble','float','lunge','capfloat','script'].includes(f.st))continue;const d=dist2(f.a.pos,p);if(d<.62&&d>.01){const k=(.62-d)/d;p.x+=(p.x-f.a.pos.x)*k*.6;p.z+=(p.z-f.a.pos.z)*k*.6}}
 return slow}
// with his back to the defender and the ball in front, Adam keeps it
function lvGuarded(f){if(!LV.shield)return false;const b=ball.position,p=adam.pos;return (f.a.pos.x-p.x)*(b.x-p.x)+(f.a.pos.z-p.z)*(b.z-p.z)<.12}
function lvRobbed(f){comboEnd();LV.pp=null;LV.own=null;LV.chain=0;LV.noTouch=.38;LV.ouch=easy?.55:.8;LV.shield=0;LV.mv=null;lvAimEnd();adam.upright();adam.pos.y=0;adam.face('shock');pop('CAREFUL!','sad');Sound.bonk();fx.boom(ball.position.clone().setY(.5),1,0xffd21f);const s=Math.sign((adam.pos.x-f.a.pos.x)||1);f.a.face('joy');vel.multiplyScalar(.2);
 LV.sides=[];if(KIND[f.kind].slide){LV.own=f;pop('WIN IT BACK!','tip')}                             // he hooks it away and gets up with it
 else{LV.own=f;f.st='own';f.keep=0;f.close=0;f.a.ease=16;f.a.upright();lvCalm();pop('WIN IT BACK!','tip')}}
function lvWon(f){LV.own='adam';LV.safe=.7;LV.noTouch=0;f.st='beat';f.how='nutmeg';f.t=0;f.dur=1.5;f.a.face('shock');LV.log.push('tackle');comboAdd('tackle');LV.toFoe=null;LV.chain=1;pop('GOT IT!','gold');Sound.good();Sound.kick(.5);energy(20);charge2(1);if(f.cap)LV.sc.beaten?.(f,'tackle');bvel.copy(fwdOf(adam.yaw)).multiplyScalar(5);snap('skill','ZIP!',.05)}

// ---------- Adam ----------
function lvAdam(dt,rdt){const p=adam.pos,b=ball.position;LV.safe=Math.max(0,LV.safe-dt);LV.noTouch=Math.max(0,LV.noTouch-dt);LV.ouch=Math.max(0,(LV.ouch||0)-dt);LV.buf=Math.max(0,LV.buf-rdt);if(LV.early>0){LV.early-=rdt;if(LV.ouch<=0&&(!LV.own?.a||LV.own.st==='own')&&LV.own!=='adam')lvTackle()}LV.burst=Math.max(0,LV.burst-dt);LV.burstCool=Math.max(0,LV.burstCool-dt);
 let i=palHelp(input());if(LV.aim&&(keys.ArrowUp||keys.ArrowDown||keys.ArrowLeft||keys.ArrowRight)&&!stick)i={x:(keys.KeyD?1:0)-(keys.KeyA?1:0),y:(keys.KeyW?1:0)-(keys.KeyS?1:0)};let m=Math.hypot(i.x,i.y);if(m<.2){if(!LV.aim&&!LV.free){G.idle=(G.idle||0)+dt;}$('stick').classList.toggle('show',G.idle>(G.seen.move?3:.6)&&!LV.free)}else{G.idle=0;$('stick').classList.remove('show');if(!G.seen.move&&LV.t>2)saw('move')}
 const mag=m<.2?0:clamp((m-.1)/.75),wx=m?-i.x/m:0,wz=m?i.y/m:0,sp0=Math.hypot(vel.x,vel.z);
 // stop and go: stand still for a moment, then push the stick
 if(LV.own==='adam'&&!LV.mv&&!LV.aim&&!LV.free){if(sp0<1.6)LV.slow+=dt;else{if(LV.slow>.16&&mag>.8&&LV.burstCool<=0){LV.burst=.95;LV.burstCool=2.6;const f=lvNear(3.4);Sound.whoosh();fx.spark(p.clone().setY(.1),16,0xdff4ff,3,.18,.5);if(f&&f.st!=='lunge'){if(beats('stepover',f)||f.kind==='chaser'){lvBeaten(f,'go');LV.chain++;LV.log.push('go');pop('STOP AND GO!','gold');comboAdd('go');energy(18);charge2(1);Sound.good()}}}LV.slow=0}}
 const M=LV.mv,K=LV.kick,icy=onIce(dt);let yaw=adam.yaw;
 if(LV.free&&!LV.shot&&LV.own==='adam'){vel.set(0,0,0);yaw=Math.atan2((LV.aim?lvTarget().x:0)-p.x,GOAL-p.z)*.9}
 else if(M){const Q=MV[M.m],F=fwdOf(M.yaw),S=leftOf(M.yaw);M.t+=dt/Q.T;const k=clamp(M.t);let f=Q.fwd,s=Q.side*M.s*(M.m==='nutmeg'?Math.cos(k*Math.PI)*1.3:M.m==='drag'?step01(.35,.6,k):M.m==='stepover'?step01(.5,.8,k):1);if(M.m==='drag')f=lerp(-3.4,5,step01(.42,.8,k));if(M.m==='tackle')f*=1-k*.8;if(M.m==='fake')f*=step01(.2,.5,k);
  if(M.m!=='pass')vel.lerp(P0.copy(F).multiplyScalar(f).addScaledVector(S,s),1-Math.exp(-dt*18));if(!M.done&&k>.18&&M.m!=='tackle'){M.done=true;lvJudge(M)}yaw=M.yaw}
 else{let top=6.7*(G.powered?1.1:1);if(LV.burst>0)top=8.9;if(LV.aim)top=2.0;if(K)top=1.5;if(LV.shield)top=1.9;if(LV.ouch>0)top=1.6;const tx=wx*mag*top,tz=wz*mag*top;vel.lerp(P0.set(tx,0,tz),1-Math.exp(-dt*(icy?1.5:mag?7.5:9)));if(sp0>.5&&!LV.aim&&!K&&!LV.shield)yaw=Math.atan2(vel.x,vel.z);else if(LV.aim||K)yaw=Math.atan2((K?.to||lvTarget()).x-p.x,GOAL-p.z)}
 if(icy&&sp0>2){if(!G.slip)Sound.slip();if(Math.random()<dt*20)fx.spark(p.clone().setY(.08),1,0xe8fbff,1.6,.16,.4)}G.slip=icy;
 p.x+=vel.x*dt;p.z+=vel.z*dt;planetRun(dt,p.z-vel.z*dt);p.x=clamp(p.x,-WIDE+.6,WIDE-.6);p.z=clamp(p.z,2,GOAL-1.2);for(const q of lvIce)if(q.on){const d=dist2(p,q.g.position);if(d<.95&&d>.01){const k=(.95-d)/d;p.x+=(p.x-q.g.position.x)*k;p.z+=(p.z-q.g.position.z)*k}}
 if(M){lvPose(M,dt)}
 else if(K){K.t+=dt;adam.yaw+=near0(yaw-adam.yaw)*(1-Math.exp(-dt*20));lvKick(K,dt)}
 else{adam.yaw+=near0(yaw-adam.yaw)*(1-Math.exp(-dt*(LV.shield?0:13)));const sp=Math.hypot(vel.x,vel.z),was=adam.phase;adam.phase+=sp*dt*2.35;if(sp>1&&Math.floor(was/Math.PI)!==Math.floor(adam.phase/Math.PI))Sound.step();adam.effort=clamp(sp/6.4,.2,1.1);adam.lean=clamp(near0(yaw-adam.yaw)*.5,-.25,.25)+(icy?Math.sin(G.real*9)*.14:0);
  if(LV.aim){adam.ease=12;adam.side=1;adam.set('kick',.40*smooth(clamp(LV.aim.c*1.6)))}else if(LV.shield){adam.ease=16;adam.set('shield')}else{adam.ease=16;adam.set(sp>.6?'sprint':'ready')}adam.face(LV.ouch>0?'shock':G.powered||LV.aim?'grit':LV.chain>1?'smirk':'fierce');if(sp>5.5&&Math.random()<dt*14)fx.spark(p.clone().setY(.06),1,0xa9d88a,1.4,.12,.4)}
 LV.cool=Math.max(0,LV.cool-dt);if(LV.later){LV.later.t-=dt;if(LV.cool<=0&&!LV.mv){const q=LV.later;LV.later=null;if(LV.own==='adam')lvMove(q.m,q.s)}else if(LV.later.t<=0)LV.later=null}
 // hold DODGE: shield
 const q=LV.press;if(q&&!q.used&&!LV.mv&&!LV.aim&&!LV.free&&LV.own==='adam'&&G.real-q.at>.24&&LV.guard<=0){if(!LV.shield){LV.shield=.01;const f=lvNear(6);LV.shYaw=f?Math.atan2(p.x-f.a.pos.x,p.z-f.a.pos.z):adam.yaw}}
 if(LV.shield){LV.shYaw??=adam.yaw;LV.shield+=dt;const f=lvNear(5);if(f)LV.shYaw+=near0(Math.atan2(p.x-f.a.pos.x,p.z-f.a.pos.z)-LV.shYaw)*(1-Math.exp(-dt*6));adam.yaw+=near0(LV.shYaw-adam.yaw)*(1-Math.exp(-dt*12));if(LV.shield>2.6){LV.shield=0;LV.guard=1.2;if(LV.press)LV.press.used=true;pop('MOVE!','tip')}}LV.guard=Math.max(0,LV.guard-dt)}
// body and ball during a move
function lvPose(M,dt){const Q=MV[M.m],k=clamp(M.t),b=ball.position,p=adam.pos,F=fwdOf(M.yaw),S=leftOf(M.yaw);
 if(M.m==='tackle'){adam.yaw=M.yaw;adam.set('kick',.3+k*.5);if(LV.own!=='adam'&&!M.done&&k<.85&&dist2(b,p)<1.25&&b.y<1){M.done=true;const f=LV.men.find(f=>f===LV.own);if(f)lvWon(f);else if(LV.own===null){LV.own='adam';LV.noTouch=0}}}
 else if(M.m==='pass'){adam.yaw+=near0(M.yaw-adam.yaw)*(1-Math.exp(-dt*26));adam.ease=28;adam.set('kick',.42+k*.5);if(!M.off&&k>.3){M.off=1;if(LV.own==='adam')palKick(M)}}
 else if(M.m==='fake'){adam.yaw=M.yaw;adam.ease=26;adam.set('kick',k<.45?.42:lerp(.42,0,step01(.45,.8,k)))}
 else{adam.yaw=M.yaw+(M.m==='roulette'?smooth(k)*Math.PI*2*M.s:0);adam.side=M.s;adam.lean=0;adam.set(Q.pose,k);if(M.m==='rainbow'){p.y=.22*Math.sin(k*Math.PI);adam.shade.position.y=.012-p.y}}
 if(LV.own==='adam'){
  if(M.m==='rainbow'&&k>.24){if(!M.up){M.up=1;const f=lvNear(4.5),reach=f?dist2(f.a.pos,p)+1.8:4.2;const T=.88;bvel.copy(F).multiplyScalar(Math.min(clamp((reach+.6)/T,4.5,7.2),Math.max(1.5,(GOAL-2.2-b.z)/T)));bvel.y=.5*LG*T;LV.own=null;LV.noTouch=.42;LV.safe=Math.max(LV.safe,.5);b.y=.5;Sound.kick(.3);fx.trail=1}}
  else if(M.m==='nutmeg'&&k>.22){if(!M.up){M.up=1;const bad=M.fail,f=lvNear(3.4)||LV.men.find(f=>f.how==='nutmeg'&&f.t<.4);LV.nut=bad?null:f;const d=f&&!bad?f.a.pos.clone().sub(b).setY(0).normalize():F;bvel.copy(d).multiplyScalar(8.6);bvel.y=0;LV.own=null;LV.noTouch=.24;LV.safe=Math.max(LV.safe,.4);Sound.kick(.35);wait(700,()=>{if(LV)LV.nut=null})}}
  else{const l=(SK[Q.pose]?.ball||((k,s,o)=>o.set(s*.4*step01(.3,.7,k),BR,.5)))(k,M.s,TMP2),x=l.x,z=l.z;TMP.copy(b);b.lerp(P0.copy(p).addScaledVector(S,x).addScaledVector(F,z).setY(BR),1-Math.exp(-dt*30));roll(TMP.distanceTo(b),F);bvel.copy(vel).setY(0)}}
 if(M.t>=1){LV.mv=null;LV.cool=Q.rest;p.y=0;adam.shade.position.y=.012;adam.yaw=near0(adam.yaw);adam.ease=16;fx.trail=0}}
function lvKick(K,dt){const p=adam.pos,b=ball.position,at=K.first?.08:.10,k=clamp(K.t/.42);adam.ease=28;adam.side=1;
 if(K.type==='header'){adam.set('header',k);p.y=Math.sin(k*Math.PI)*.55}else{adam.set('kick',clamp(.44+K.t*1.7));if(K.type==='volley'){adam.tilt(turn(-.2,0,-.6*Math.sin(k*Math.PI)),.8);p.y=.35*Math.sin(k*Math.PI)}if(K.type==='bicycle'){adam.tilt(turn(-Math.PI*2*smooth(k),0,0),.75);p.y=.75*Math.sin(k*Math.PI)}}adam.shade.position.y=.012-p.y;
 if(!K.done&&K.t>=at){K.done=true;if(K.first||dist2(b,p)<2.2)lvLaunch(K);else{LV.kick=null}}if(K.t>.46){LV.kick=null;adam.upright();p.y=0;adam.shade.position.y=.012;adam.ease=16;if(LV.free&&LV.shot)LV.free=false}}
// real touches: the foot pushes the ball, the ball rolls, Adam catches up
function lvTouch(dt){if(LV.own!=='adam'||LV.mv||LV.kick)return false;const p=adam.pos,b=ball.position,D=dist2(b,p);LV.touch-=dt;if(D>(easy?2.5:2.0)){LV.own=null;return false}
 const sp=Math.hypot(vel.x,vel.z),i=input(),m=Math.hypot(i.x,i.y),d=LV.shield||LV.aim||LV.free||m<.2?fwdOf(adam.yaw):v3(-i.x/m,0,i.y/m),turned=LV.dir&&d.dot(LV.dir)<.82;
 if((LV.touch<=0||turned&&LV.touch<.17)&&D<1.5){LV.dir=d;const icy=iceAt(b.x,b.z),fr=icy?.25:1,T=.25,lead=sp<.8?.44:.46+sp*.085;LV.touch=T;const tx=p.x+vel.x*T+d.x*lead,tz=p.z+vel.z*T+d.z*lead,q=fr*T/(1-Math.exp(-fr*T));bvel.set((tx-b.x)/T*q,0,(tz-b.z)/T*q);const l=bvel.length();if(l>12)bvel.multiplyScalar(12/l);if(sp>4&&!LV.shield)Sound.hiss(700,300,.04,.05,1)}planetTug(dt);return true}

function lvCam(e=6){const p=adam.pos,b=ball.position;if(LV.free&&!LV.shot){const d=v3(-p.x*.8,0,GOAL-p.z).normalize();return look(v3(p.x-d.x*4.4-.5,2.35,p.z-d.z*4.4),v3(p.x+d.x*9,1.0,p.z+d.z*9),50,e)}
 if(LV.shot&&LV.shot.t<1.4&&LV.own!=='mate')return look(v3(lerp(p.x,b.x,.25)*.9,2.9,Math.min(p.z-3.6,GOAL-9)),v3(b.x*.6,1.1,Math.min(b.z+3,GOAL)),54,5);
 if(LV.sc.cam?.())return;const f=LV.own&&LV.own.a?LV.own.a.pos:LV.own==='mate'&&LV.holder?LV.holder.a.pos:null,cx=f?lerp(p.x,f.x,.35):p.x,back=clamp((p.z-(GOAL-10))/9,0,1),far=LV.pals.length?1:0;look(v3(cx*.88,3.25+back*.8+far*.75,p.z-5.1-back*1.2-far*1.7),v3(cx*.92+clamp(b.x-p.x,-2,2)*.2,.75,p.z+4.3-back*1.2),57,e)}

MORE.live=function(dt,rdt){if(!LV)return;LV.t+=dt;if(!LV.shot&&!LV.kick)LV.left-=dt;G.clock=TUNE.time*clamp(LV.left/LV.T);if(LV.left<=0)return liveLost("TIME'S UP!");
 if(LV.shot){LV.shot.t+=dt;if(LV.shot.t>2.4||LV.shot.t>.4&&bvel.length()<2.5)LV.shot=null}
 if(LV.aim){const a=LV.aim;a.t+=rdt;a.c=clamp(a.t/.85);if(!stick||1){a.dx+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*rdt*300;a.dy+=((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*rdt*300}const ty=lvType(),t=lvTarget(ty);LV.lastBend=-Math.sign(a.dx)||1;$('shoot').textContent=NAMES[ty];fx.aim.position.copy(t).setZ(GOAL-.15);fx.aim.scale.setScalar(clamp((GOAL-adam.pos.z)/15,.7,1.4));fx.aim.material.uniforms.k.value=a.c;fx.aim.material.uniforms.open.value=ty==='chip'?(GOAL-keeper.pos.z>2.4?1:0):planetOpen(t)&&Math.abs(t.x-keeper.pos.x)>1.9&&!(LV.wall&&!G.wallGone&&Math.abs(t.x)<2.3&&t.y<1.5)?1:0;if(a.t>3)lvShootUp()}
 planetTick(dt,rdt);LV.sc.tick?.(dt);if(G.state!=='live')return;lvAdam(dt,rdt);if(G.state!=='live')return;comboTick(rdt);lvPals(dt);if(G.state!=='live')return;
 const slow=lvMen(dt);if(G.state!=='live')return;
 const touching=lvTouch(dt);if(LV.own===null||touching)lvBall(dt);else if(LV.free&&LV.own==='adam');if(G.state!=='live')return;
 lvKeeper(dt);if(G.state!=='live')return;lvFirst();
 // who gets a loose ball
 if(LV.own===null&&LV.noTouch<=0&&!(LV.shot&&LV.shot.t<.5)&&!LV.kick){const D=dist2(ball.position,adam.pos);if(D<(easy?1.15:.85)&&ball.position.y<1.0&&bvel.length()<15&&LV.buf<=0){LV.own='adam';LV.touch=0;LV.shot=null;fx.trail=0;if(LV.toFoe){pop('INTERCEPTED!','gold');Sound.good();energy(15);comboAdd('steal')}palGot();if(ball.position.y>.4)ball.position.y*=.6;Sound.kick(.2);adam.face('grin')}}
 if(!LV.shot&&LV.own===null&&fx.trail&&bvel.length()<8)fx.trail=0;
 for(const q of pitch.stars)if(q.on){const d=dist2(q.position,adam.pos);if(d<2.2){const m=1-Math.exp(-dt*7);q.position.x+=(adam.pos.x-q.position.x)*m;q.position.z+=(adam.pos.z-q.position.z)*m}if(d<1){q.on=false;Sound.pick(G.got++);energy(6);fx.spark(q.position,8,0xffe27a,3,.2,.45,0,.5)}}
 lvCam();const mine=LV.own==='adam'||LV.shot||LV.own==='mate'||LV.pass||!LV.men.length,tk=!mine&&LV.id!=='rebound'||LV.own&&LV.own.a;$('dodge').textContent=tk?'TACKLE':LV.aim?'FAKE':'DODGE';$('dodge').classList.toggle('dim',!!LV.free);$('shoot').classList.toggle('dim',!lvRange()||!!LV.fence);if(tk&&LV.own?.a)hint('dodge',dist2(ball.position,adam.pos)<1.9);
 palButtons();if(LV.pass?.air&&LV.pass.to==='adam'&&LV.pass.T-LV.pass.t<.45&&LV.pass.t<LV.pass.T&&easy){G.slowTo=.6;return}
 G.slowTo=LV.aim?(LV.aim.t<1.3?.45:.8):slow};
// ---------- when the chance is gone: friendly, short, with one useful tip ----------
const COACH={breakaway:'CHIP HIM WHEN HE RUNS OUT!',pair:'SWIPE DODGE UP: OVER HIM!',freekick:'SWIPE SHOOT SIDEWAYS TO BEND IT!',steal:'GET CLOSE, THEN TACKLE!',rebound:'RUN IN AND PRESS SHOOT EARLY!',frost:'WAIT FOR SLIDE 3, THEN GO!',team:'PASS WHEN NOBODY IS BETWEEN!'};
function liveLost(msg){if(G.state!=='live')return;const id=LV.id,say_=LV.sc.coach||COACH[id];record(false);G.help=Math.min(3,G.help+1);G.rest=2.4;go('liveend');G.slow=G.slowTo=1;fx.trail=0;pop(msg,'sad');Sound.bad();Sound.ooh();adam.face('grit');if(G.powered){G.powered=false;$('power').classList.remove('on');energy(0)}wait(1000,()=>G.state==='liveend'&&pop(say_,'tip'))}
MORE.liveend=function(dt){rest();if(LV&&LV.own===null||ball.position.z>GOAL)physics(dt);adam.set('stand');for(const f of LV?.men||[]){if(!['sit','tumble','float','capfloat'].includes(f.st)){f.a.upright();f.a.pos.y=0;f.a.set('cheer')}else if(f.st==='tumble'){drop(f.a);f.st='sit'}}if(LV?.kp.st!=='set'){keeper.upright();keeper.pos.y=0}keeper.set('cheer');look(v3(adam.pos.x+1.1,1.5,adam.pos.z+3.4),v3(adam.pos.x+.1,.85,adam.pos.z),46,4)};

Object.assign(POSES,{
 shield(r,t,c){const w=c.phase,b=Math.sin(t*6)*.01;r.shift.set(0,-.13+b,-.02);spine(r,[-.10],[.12],[.10],[-.05],[-.05]);both((q,m)=>{r.leg(q,v3(m*.20,.105+Math.max(0,Math.sin(w+(m>0?0:Math.PI)))*.06,m*.05),v3(m*.35,0,1),v3(m*.5,0,1));r.arm(q,v3(m*.50,.98+b,-.16),v3(m*.2,-.5,-.9),turn(0,0,m*.5))})},
 header(r,t,c){const k=c.k,s=step01(.05,.35,k)-step01(.35,.6,k);r.shift.set(0,-.03,0);spine(r,[-.34*s+.20*(1-s)],[-.18*s+.10*(1-s)],[-.12*s+.08],[0],[-.28*s+.18*(1-s)]);both((q,m)=>{r.leg(q,v3(m*.11,.16,-.16),v3(m*.1,0,1),v3(0,.1,1),.7);r.arm(q,v3(m*.46,1.02,-.04),v3(m*.2,-.5,-.8),turn(0,0,m*.6))})}});

// keys for testing at a desk: Space tap/hold, U over, M back, Y and I spin, K shoot (arrows while held: chip, low, curve)
function liveKey(k){if(!LV||G.state!=='live')return false;if(k==='Space'){lvDodgeDown();return true}const g={KeyU:'U',KeyM:'D',KeyY:'L',KeyI:'R'}[k];if(g){lvGesture(g);return true}if(k==='KeyK'){lvShootDown();return true}if(k==='KeyJ'){lvPassDown();return true}if(k==='KeyO'){palSky();return true}return false}
function liveKeyUp(k){if(!LV||G.state!=='live')return false;if(k==='Space'){lvDodgeUp();return true}if(k==='KeyK'){lvShootUp();return true}if(k==='KeyJ'){lvPassUp();return true}return false}
function easyButton(){const b=$('easy');b.textContent=easy?'EASY: ON':'EASY: OFF';b.classList.toggle('off',!easy);b.onclick=()=>{easy=!easy;localStorage.setItem('acs-easy',easy?'1':'0');Sound.good();easyButton()}}
