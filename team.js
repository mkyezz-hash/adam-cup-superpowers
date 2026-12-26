// TEAM PLAY for live play (live.js): friends who run, pass and cross, the PASS button, rivals who mark, combos, and nine more attacks.
// LV.pals = the friends in this attack. LV.own is 'mate' while a friend has the ball, and LV.holder is that friend.
// Names, colours and looks of the friends are in me.js.
const ROLE={                                                   // how each friend plays
 santiago:{sp:8.3,hold:1.5,ahead:9},                           // the fastest: runs in behind, crosses
 nico:{sp:6.9,hold:.75,ahead:5,first:1},                       // gives it straight back
 younis:{sp:6.4,hold:2.2,ahead:3,strong:1},                    // nobody takes the ball from him
 layla:{sp:7.2,hold:1.4,ahead:6,eye:1},                        // sees the free friend and shouts
 star:{sp:7.3,hold:1.6,ahead:6,shot:1}};                       // a beaten captain: shoots hard
Object.assign(MV,{pass:{n:'PASS',pose:'kick',T:.30,side:0,fwd:0,rest:.05}});
Object.assign(KIND,{trick:{sp:5.7,gap:1.7,reach:2.9,warn:.52,hold:1.2,feint:1,face:'joy'}});   // pretends to tackle, then really does

// ---------- friends ----------
const palActor=id=>mates['me-'+id]??=(()=>{const a=person(id,ME.friends[id]);a.kind='me-'+id;a.friend=id;a.o.add(sign(ME.friends[id].name));S.add(a.o);return a})();
let rings=null;
function makeRings(){const g=new THREE.RingGeometry(.62,.82,36).rotateX(-Math.PI/2),m=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95,depthWrite:false});rings=[0xffd21f,0xbaff37].map(c=>{const q=new THREE.Mesh(g,m(c));q.renderOrder=2;q.visible=false;S.add(q);return q})}
// id: a friend's name, or nothing for the partner the game already picked (a friend or a beaten captain)
function palAdd(id,x,z,o={}){const a=id?palActor(id):mate.kind?mate:palActor(pickOf(Object.keys(ME.friends).filter(k=>!LV.pals.some(q=>q.id===k))));if(LV.pals.some(q=>q.a===a))return null;
 const h={a,id:a.friend||'star',R:ROLE[a.friend]||ROLE.star,side:Math.sign(x)||1,t:0,think:0,tx:x,tz:z,v:v3(),near:0,...o};a.upright();a.pos.set(x,0,z);a.yaw=0;a.ease=16;a.set('ready');a.face('joy');a.side_=h.side;LV.pals.push(h);if(LV.pals.length===1)palStar(a);return h}
// the friend who shares the goal party and the team volley
function palStar(a){if(mate!==a){mate.on=false;mate.o.visible=false;mate=a}mate.on=true;mate.side_=Math.sign(a.pos.x)||1}
function palsOff(){for(const h of LV?.pals||[]){h.a.upright();h.a.pos.y=0;if(h.a!==mate)h.a.o.visible=false}if(rings)rings.forEach(r=>r.visible=false);comboHide()}
function palTick(dt){if(!LV)return;const on=['start','live','liveend'].includes(G.state)&&world.group.visible;for(const h of LV.pals){if(h.a===mate)continue;h.a.o.visible=on;if(on)h.a.update(dt,G.t,cam)}if(rings&&G.state!=='live')rings.forEach(r=>r.visible=false)}
const lvUp=f=>!['sit','tumble','float','beat','capfloat'].includes(f.st);
// is a rival standing on the line from a to b?
function laneShut(a,b,w=.8){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1;return LV.men.some(f=>{if(!lvUp(f)||f.kind==='wallman')return false;const x=f.a.pos.x-a.x,z=f.a.pos.z-a.z,t=(x*dx+z*dz)/l;return t>.5&&t<l+.3&&Math.abs(x*dz-z*dx)/l<w})}
const openAt=q=>LV.men.reduce((m,f)=>lvUp(f)?Math.min(m,dist2(f.a.pos,q)):m,6);

function palMove(h,x,z,sp,dt){const a=h.a,dx=x-a.pos.x,dz=z-a.pos.z,l=Math.hypot(dx,dz);if(l<.25)h.v.multiplyScalar(Math.exp(-dt*9));else{const q=Math.min(sp,l*4);h.v.lerp(TMP2.set(dx/l*q,0,dz/l*q),1-Math.exp(-dt*8))}a.pos.addScaledVector(h.v,dt);a.pos.x=clamp(a.pos.x,-WIDE+.6,WIDE-.6);a.pos.z=clamp(a.pos.z,2,GOAL-1);const s=h.v.length();a.phase+=s*dt*2.35;a.effort=clamp(s/6.4,.2,1.1);if(s>1)a.yaw+=near0(Math.atan2(h.v.x,h.v.z)-a.yaw)*(1-Math.exp(-dt*12));if(h.kick>0){h.kick-=dt;a.ease=28;a.set('kick',clamp(1-h.kick*1.3))}else{a.ease=16;a.set(s>.8?'sprint':'ready')}return l}

function lvPals(dt){const p=adam.pos,b=ball.position,P=LV.pass,foe=LV.own?.a?LV.own:null;
 if(P){P.t+=dt;const left=P.T-P.t;
  // a pass bends a little into the run of the one who gets it
  if(left>.1&&!P.box){const w=P.to==='adam'?p:P.to.a.pos,u=P.to==='adam'?vel:P.to.v;if(P.to==='adam'||!P.land){const x=w.x+u.x*left*.85,z=Math.min(GOAL-4,w.z+u.z*left*.85),k=1-Math.exp(-dt*(easy?7:3));bvel.x+=((x-b.x)/left-bvel.x)*k;bvel.z+=((z-b.z)/left-bvel.z)*k;const l=Math.hypot(bvel.x,bvel.z);if(l>16){bvel.x*=16/l;bvel.z*=16/l}if(P.to==='adam'&&LV.land)LV.land.set(x,0,z)}}if(P.t>P.T+1.3||LV.shot||P.t>.3&&bvel.length()<1.2){LV.pass=null;LV.land=null}}
 for(const h of LV.pals){const a=h.a,R=h.R;h.t+=dt;
  if(LV.holder===h&&LV.own==='mate'){palHold(h,dt);continue}
  if(h.stay){a.set(h.kick>0?'kick':'ready');h.kick=Math.max(0,(h.kick||0)-dt);a.yaw=Math.atan2(b.x-a.pos.x,b.z-a.pos.z);continue}
  if(P&&P.to===h){const D=dist2(b,a.pos),go=P.land&&P.t<P.T*.75?P.land:TMP.copy(b).addScaledVector(bvel,.18);palMove(h,go.x,go.z,R.sp+1.4,dt);
   if(D<1.05&&b.y<1.4&&P.t>.1){LV.own='mate';LV.holder=h;LV.pass=null;LV.land=null;LV.passed=1;h.t=0;h.call=P.back?1:0;h.near=0;fx.trail=0;bvel.set(0,0,0);Sound.kick(.25);a.face('joy');my.passes=(my.passes||0)+1;G.passes=(G.passes||0)+1;comboAdd(P.kind);energy(6);if(!P.back)hint('pass',1)}continue}
  // a rival has it: the closest friend helps to win it back
  if(foe&&LV.id!=='rondo'&&!LV.pals.some(q=>q!==h&&!q.stay&&dist2(q.a.pos,foe.a.pos)<dist2(a.pos,foe.a.pos))){palMove(h,foe.a.pos.x,foe.a.pos.z,R.sp*.86,dt);h.near=dist2(a.pos,foe.a.pos)<1.15?h.near+dt:0;if(h.near>.8&&foe.st==='own'){foe.st='beat';foe.how='nutmeg';foe.t=0;foe.dur=1.4;foe.a.face('shock');LV.own='mate';LV.holder=h;h.t=0;h.near=0;h.call=0;pop('YOUR FRIEND GOT IT!','gold');Sound.good();comboAdd('help')}continue}
  // find a free place that Adam can see
  if((h.think-=dt)<=0){h.think=.35+Math.random()*.2;let best=-99;for(const x of[4.6,3.2,5.8])for(const z of[2.5,5.5,9]){const q=TMP.set(clamp(p.x*.75+h.side*x,-WIDE+1.5,WIDE-1.5),0,clamp(p.z+z,h.minz||10,GOAL-7));const s=(laneShut(p,q)?0:2.2)+Math.min(5,openAt(q))*.45-Math.abs(z-R.ahead)*.12-dist2(q,a.pos)*.09-(dist2(q,p)<3.5?2:0)-LV.pals.reduce((m,k)=>k!==h&&Math.hypot(k.tx-q.x,k.tz-q.z)<3?m+1.5:m,0);if(s>best){best=s;h.tx=q.x;h.tz=q.z}}}
  palMove(h,h.tx,h.tz,R.sp,dt)}
 // Layla sees when a friend is free
 const eye=LV.pals.find(h=>h.R.eye);if(eye&&LV.own==='adam'&&!LV.eyed&&LV.t>1.2){const q=palPick();if(q&&!laneShut(p,q.a.pos)&&openAt(q.a.pos)>2.6){LV.eyed=1;pop('NOW! PASS!','tip');hint('pass',1);eye.a.face('joy')}}
 palRings()}

// a friend with the ball: runs on, then gives it back at the right moment
function palHold(h,dt){const a=h.a,p=adam.pos,b=ball.position,R=h.R,F=fwdOf(a.yaw),D=GOAL-a.pos.z;
 if(h.wait>0){h.wait-=dt;a.set('ready');a.yaw=Math.atan2(p.x-a.pos.x,p.z-a.pos.z);b.lerp(TMP2.copy(a.pos).addScaledVector(fwdOf(a.yaw),.5).setY(BR),1-Math.exp(-dt*14));if(h.wait<=0)palGive(h);return}
 const wing=h.wing||D<19;palMove(h,wing?h.side*Math.max(4.6,Math.min(7.6,Math.abs(a.pos.x))):a.pos.x,Math.min(a.pos.z+4,GOAL-5.5),R.sp*.8,dt);b.lerp(TMP2.copy(a.pos).addScaledVector(F,.55).setY(BR),1-Math.exp(-dt*16));roll(h.v.length()*dt,F);
 const late=h.t>(h.wing?3.6:R.hold)+1.6,due=h.call&&h.t>.12||h.t>(h.wing?3.6:R.hold)||D<6.4;if(!due||h.kick>0)return;
 if(D>18&&!late&&(laneShut(a.pos,p)||p.z<a.pos.z-9))return;palGive(h)}
// back to Adam: on the ground into his run, or through the air when the friend is out wide near the goal
function palGive(h){const a=h.a,p=adam.pos,b=ball.position,D=GOAL-a.pos.z,air=h.high||D<18&&Math.abs(a.pos.x)>3.4||laneShut(a.pos,p,.7);let T,to;hint('pass',0);
 if(air){T=h.high?1.55:clamp(dist2(a.pos,p)/9,.95,1.4);to=h.spot?h.spot.clone():v3(p.x+vel.x*T*.7,0,p.z+vel.z*T*.7+.8);if(D<20){to.x=clamp(to.x,-4,4);to.z=clamp(to.z,GOAL-13,GOAL-6.2)}
  const y=D<20?1.15:.3;bvel.set((to.x-b.x)/T,(y-b.y+.5*LG*T*T)/T,(to.z-b.z)/T)}
 else{T=clamp(dist2(a.pos,p)/11.5,.35,1.1);to=v3(p.x+vel.x*T*.9,0,Math.min(GOAL-5,p.z+vel.z*T*.9+(R_first(h)?2:1)));palRoll(to,T)}
 LV.own=null;LV.holder=null;LV.pass={to:'adam',from:h,t:0,T,air,land:to,box:air&&D<20,hit:pickOf([1.08,1.6,1.75,2.25]),kind:h.gave?'onetwo':air?'cross':'pass'};LV.land=to;LV.noTouch=air?T*.55:.12;h.kick=.42;h.call=0;h.wing=h.high=0;h.spot=null;h.stay=h.stays||0;a.yaw=Math.atan2(to.x-a.pos.x,to.z-a.pos.z);Sound.kick(air?.7:.45);fx.trail=air?1:0;if(air&&D<20){pop('SHOOT IN THE AIR!','tip');hint('shoot',1)}}
const R_first=h=>h.R.first;
// a rolling ball that arrives after T seconds
function palRoll(to,T){const b=ball.position,k=.35/(1-Math.exp(-.35*T));bvel.set((to.x-b.x)*k,0,(to.z-b.z)*k)}
// Adam has the ball from a friend
function palGot(){const P=LV.pass;LV.toFoe=null;if(!P)return;if(P.to==='adam'){LV.assist=P.from;LV.assistT=LV.t;comboAdd(P.kind);energy(6);if(P.kind==='onetwo'){pop('ONE-TWO!','gold');my.wall=(my.wall||0)+1;if(my.wall>=5)award('onetwo')}}LV.pass=null;LV.land=null;hint('shoot',0)}
// SHOOT while a friend has the ball: he shoots himself, if he can
function palShoot(){const h=LV.holder;if(!h||h.wing||h.wait>0||GOAL-h.a.pos.z>24||Math.abs(h.a.pos.x)>7){LV.buf=1;return true}const k=keeper.pos.x,to=v3((k>.1?-1:k<-.1?1:-h.side)*(GW-(easy?.45:.75)),.9,GOAL);LV.holder=null;h.kick=.5;h.a.yaw=Math.atan2(to.x-h.a.pos.x,GOAL-h.a.pos.z);lvLaunch({type:h.R.shot?'power':'normal',to,c:.5});LV.shot.by=h;LV.assist=h;LV.assistT=LV.t;pop('GO, SHOOT!','gold');comboAdd('trust');return true}

// ---------- the PASS button: tap, hold, swipe up, double tap ----------
const palFree=()=>LV&&LV.own==='adam'&&!LV.kick&&!LV.free&&!G.powered&&LV.pals.some(h=>!h.stay);
// which friend: the one the stick points at, otherwise the one who is free
function palPick(){const i=input(),m=Math.hypot(i.x,i.y),p=adam.pos;let best=null,B=-99;for(const h of LV.pals){if(h.stay)continue;const q=h.a.pos,D=dist2(p,q)||1,s=(m>.3?((q.x-p.x)*-i.x+(q.z-p.z)*i.y)/D/m*1.6:0)+(laneShut(p,q)?0:1)+Math.min(4,openAt(q))*.2+(q.z>p.z?.5:0)-(D>16?1:0)+(h===LV.aimPal?.25:0);if(s>B){B=s;best=h}}return LV.aimPal=best}
function lvPassDown(e){if(!LV)return;if(LV.own==='mate'){if(LV.holder)LV.holder.call=1;return}if(LV.mv?.m==='pass'){LV.mv.back=1;return}if(LV.pass&&LV.pass.to!=='adam'){LV.pass.back=1;pop('ONE-TWO!','gold');return}if(!palFree())return;LV.pp={id:e?.pointerId,x:e?.clientX||0,y:e?.clientY||0,at:G.real}}
function lvPassMove(e){const q=LV?.pp;if(!q||e.pointerId!==q.id)return;if(q.y-e.clientY>SWIPE&&q.y-e.clientY>Math.abs(e.clientX-q.x)){LV.pp=null;palSky()}}
function lvPassUp(lost){const q=LV?.pp;if(!q)return;LV.pp=null;if(!lost)palPass(G.real-q.at>.28)}
function palPass(long){if(!palFree()||LV.mv&&LV.mv.t<.6)return false;const h=palPick();if(!h)return false;if(LV.aim)lvAimEnd();LV.shield=0;LV.press=null;adam.upright();adam.pos.y=0;const q=h.a.pos;LV.mv={m:'pass',s:1,t:0,yaw:Math.atan2(q.x-adam.pos.x,q.z-adam.pos.z),done:true,h,long};adam.ease=30;adam.side=1;hint('pass',0);if(!G.seen.pass)saw('pass');return true}
// the ball leaves Adam's foot
function palKick(M){const h=M.h,a=h.a,b=ball.position,p=adam.pos;let to,T,air=false;
 if(M.long){const z=Math.min(GOAL-7.5,a.pos.z+8.5);to=v3(clamp(a.pos.x+(Math.abs(a.pos.x)<4?h.side*1.2:0),-WIDE+1.4,WIDE-1.4),0,z);T=clamp(Math.max(dist2(a.pos,to)/(h.R.sp+1),dist2(b,to)/15),.5,1.5)}else{T=clamp(dist2(b,a.pos)/12,.3,1.2);to=v3(a.pos.x+h.v.x*T*.6,0,a.pos.z+h.v.z*T*.6)}
 if(easy&&laneShut(p,to,.7)){air=true;T=Math.max(T,1.15);bvel.set((to.x-b.x)/T,(.3-b.y+.5*LG*T*T)/T,(to.z-b.z)/T)}else palRoll(to,T);
 LV.own=null;LV.noTouch=.45;h.gave=1;LV.pass={to:h,t:0,T,air,back:M.back,land:M.long?to:null,kind:M.long?'through':'pass'};LV.land=M.long?to:null;Sound.kick(M.long?.7:.5);if(M.long)fx.trail=1;pop(M.back?'ONE-TWO!':M.long?'THROUGH BALL!':'PASS!',M.long||M.back?'gold':'');fx.boom(b.clone(),.7,0xffd21f)}
// swipe up: a high ball, and the flying volley of the two of them (pitch.js)
// once a match, and only after a pass in this attack has worked
const skyReady=()=>LV.passed&&!G.skyed&&GOAL-adam.pos.z<34;
function palSky(){if(!palFree()||LV.mv)return;const z=GOAL-adam.pos.z;if(z>34){pop('GET CLOSER!','tip');return}if(!skyReady()){pop(G.skyed?'NEW TRICK!':'PASS FIRST!','tip');return}const h=palPick();if(!h)return;G.skyed=1;palStar(h.a);h.a.upright();G.wallGone=true;comboAdd('sky');LV.own='mate';LV.holder=null;G.sky=1;pass()}
function livePass(){if(G.sky){G.sky=0;return true}palPass(false);return false}
function palButtons(){const b=$('pass'),on=LV.pals.some(h=>!h.stay)&&!LV.free&&!G.powered,mine=LV.own==='mate'&&!!LV.holder&&!LV.holder.wait;if(b.hidden===on)b.hidden=!on;if(!on)return;const w=mine?'HERE!':'PASS';if(LV.pw!==w){LV.pw=w;b.textContent=w}b.classList.toggle('sky',!mine&&LV.own==='adam'&&skyReady());b.classList.toggle('dim',!mine&&(LV.own!=='adam'||!easy&&laneShut(adam.pos,palPick()?.a.pos||adam.pos)));if(LV.own==='adam'&&!G.seen.pass&&LV.t>1)hint('pass',1);if(LV.pp&&G.real-LV.pp.at>.62)lvPassUp()}
function palRings(){if(!rings)makeRings();const[A,B]=rings,h=LV.own==='adam'&&!LV.free&&!G.powered?palPick():null;A.visible=!!h;if(h){A.position.copy(h.a.pos).setY(.035);A.scale.setScalar(1+Math.sin(G.real*7)*.06);A.material.opacity=laneShut(adam.pos,h.a.pos)?.35:.95}const L=LV.land;B.visible=!!L;if(L){B.position.copy(L).setY(.04);B.scale.setScalar(1.25+Math.sin(G.real*12)*.12)}}
// EASY: Adam runs to where the ball will come down
function palHelp(i){const P=LV.pass,L=LV.land;if(!easy||!P||P.to!=='adam'||!L)return i;const x=L.x-adam.pos.x,z=L.z-.35-adam.pos.z,l=Math.hypot(x,z);if(l<.3)return Math.hypot(i.x,i.y)<.9?{x:0,y:0}:i;const k=Math.min(1,l*.6),q={x:-x/l*k,y:z/l*k};if(Math.hypot(i.x,i.y)<.2)return q;return{x:i.x*.45+q.x*.55,y:i.y*.45+q.y*.55}}

// ---------- rivals against a team: one goes to the ball, the others mark ----------
function palJobs(dt){if((LV.jobT=(LV.jobT||0)-dt)>0)return;LV.jobT=.5;const at=LV.own==='mate'&&LV.holder?LV.holder.a.pos:adam.pos,L=LV.men.filter(f=>KIND[f.kind]&&lvUp(f)&&!['captain','blocker'].includes(f.kind)).sort((a,b)=>dist2(a.a.pos,at)-dist2(b.a.pos,at)),free=LV.pals.filter(h=>h!==LV.holder&&!h.stay);LV.men.forEach(f=>f.mark=null);
 L.forEach((f,i)=>{if(!i||f.kind==='chaser')return;const h=free.sort((a,b)=>dist2(a.a.pos,f.a.pos)-dist2(b.a.pos,f.a.pos))[0];if(h){f.mark=h;free.shift()}})}
// where this rival wants to stand; nothing when he plays against Adam himself
function palJob(f,D){if(!LV.pals.length||f.kind==='captain')return null;const H=LV.own==='mate'?LV.holder:null;
 if(f.mark&&!(LV.own==='adam'&&D<3)){const q=f.mark.a.pos,reads=(G.passes||0)>=(easy?8:4),o=reads?ball.position:TMP.set(q.x*.4,0,GOAL),l=dist2(q,o)||1;return{x:q.x+(o.x-q.x)/l*1.7,z:q.z+(o.z-q.z)/l*1.7,k:easy?.78:.92}}   // if Adam passes a lot, he steps between them
 if(H&&f.kind!=='blocker')return{x:H.a.pos.x+(H.R.strong?1:0),z:H.a.pos.z+.5,k:easy?.62:.82,at:H};return null}
// close to a friend for too long: he takes the ball
function palPress(f,h,dt){if(h.R.strong||h.wait>0||dist2(f.a.pos,h.a.pos)>1.15){f.close=0;return}f.close=(f.close||0)+dt;if(f.close>(easy?1.3:.8)){f.close=0;h.call=0;LV.holder=null;LV.own=f;f.st='own';f.keep=0;comboEnd();h.a.face('shock');pop('WIN IT BACK!','tip');Sound.bonk()}}
// a pass runs into a rival
function palCut(f){LV.pass=null;LV.land=null;LV.own=f;f.st='own';f.keep=f.close=0;bvel.set(0,0,0);fx.trail=0;comboEnd();f.a.face('joy');pop('PASS WAS BLOCKED!','sad');Sound.bonk();hint('shoot',0)}

// ---------- combos: different things in a row count, the same thing again counts less ----------
const CNAME={side:'SIDESTEP',stepover:'STEP-OVER',nutmeg:'NUTMEG',roulette:'ROULETTE',rainbow:'RAINBOW',drag:'DRAG BACK',fake:'FAKE SHOT',go:'STOP AND GO',shield:'SHIELD',tackle:'TACKLE',steal:'INTERCEPTION',help:'TEAMWORK',pass:'PASS',through:'THROUGH BALL',onetwo:'ONE-TWO',cross:'CROSS',sky:'TEAM VOLLEY',trust:'TEAMWORK',volley:'VOLLEY',header:'HEADER',bicycle:'BICYCLE KICK',first:'FIRST TIME',rebound:'REBOUND',goal:'GOAL'};
const CTOP=[[7,'LEGENDARY COMBO!'],[5,'MEGA COMBO!'],[4,'SUPER COMBO!'],[3,'COMBO!']],MASTER=[10,30,75];
function comboAdd(k){if(!LV||!CNAME[k])return;const C=LV.cb??={n:0,l:[],t:0},rep=C.l.filter(x=>x===k).length,was=Math.floor(C.n);C.l.push(k);C.n+=rep?rep>1?0:.5:1;C.t=7;const n=Math.floor(C.n);if(n>was){planetCombo(k);energy(2+n);world.hype.value=Math.max(world.hype.value,Math.min(1.2,.25+.14*n))}
 my.mv??={};const m=my.mv[k]=(my.mv[k]||0)+1,star=MASTER.indexOf(m)+1;if(k==='steal'||k==='tackle'){my.won=(my.won||0)+1;if(my.won>=10)award('thief')}if(Object.keys(my.mv).filter(x=>MV[x]&&x!=='pass'&&x!=='tackle').length>=7)award('moves');
 if(n>=2||star)comboShow(n,C.l,star?k:null);const top=CTOP.find(c=>c[0]===n);if(n>was&&top&&k!=='goal'){Sound.good();G.slow=Math.min(G.slow,.55)}if(n>=5)award('combo');if(star)Sound.ready()}
function comboShow(n,l,star){const e=$('combo');e.innerHTML='<b></b><span></span><i></i>';e.children[0].textContent=n>=2?'x'+n:'';e.children[1].textContent=star?CNAME[star]:(CTOP.find(c=>n>=c[0])||[0,'GOOD!'])[1];e.children[2].textContent=star?'★'.repeat(MASTER.indexOf(my.mv[star])+1):'';e.className=n>=7?'c4':n>=5?'c3':n>=4?'c2':n>=3?'c1':'';e.hidden=false;void e.offsetWidth;e.classList.add('go')}
function comboHide(){const e=$('combo');if(e&&!e.hidden)e.hidden=true}
function comboEnd(){if(LV)LV.cb=null;comboHide()}
function comboTick(rdt){const C=LV.cb;if(!C)return;if(LV.shot||LV.kick)return;if((C.t-=rdt)<=0)comboEnd()}
// the goal closes the combo: energy, and a record to beat
function comboGoal(){comboAdd('goal');const C=LV.cb,n=C?Math.floor(C.n):0;if(n<3)return comboHide();energy(4*n);if(n>(my.combo||0)){const first=!my.combo;my.combo=n;if(!first)wait(1700,()=>pop('NEW RECORD!','gold'))}}

// ---------- nine more attacks ----------
function lvBlocks(l){l.forEach(([x,z],i)=>lvBlock(i,x,z))}
Object.assign(SCENE,{
 onetwo:{n:'ONE-TWO WITH YOUR FRIEND!',tip:'TAP PASS TWO TIMES!',T:28,set(s){adam.pos.set(-s*1,0,GOAL-34);palAdd('nico',s*4.8,GOAL-28);lvMan(0,'patient',-s*1,GOAL-25);lvMan(1,'blocker',0,GOAL-12)}},
 counter:{n:'3 AGAINST 2! GO FAST!',tip:'HOLD PASS: LONG BALL!',T:27,set(s){adam.pos.set(0,0,GOAL-47);palAdd('santiago',s*6,GOAL-43);palAdd('layla',-s*6,GOAL-44);const y=palAdd('younis',s*2.4,GOAL-50);y.stay=y.stays=1;y.wait=.9;LV.own='mate';LV.holder=y;lvMan(0,'patient',s*1.5,GOAL-30);lvMan(1,'inter',-s*2.5,GOAL-22);lvMan(2,'chaser',0,GOAL-56)}},
 corner:{n:'CORNER KICK!',tip:'RUN TO THE GREEN RING, THEN SHOOT!',T:18,set(s){adam.pos.set(-s*2.4,0,GOAL-13);const h=palAdd('nico',s*(WIDE-1.2),GOAL-1.1);h.stay=h.stays=1;h.wait=1.6;h.high=1;h.spot=v3(s*(Math.random()*2.6-1.6),0,GOAL-7.6);LV.land=h.spot;LV.own='mate';LV.holder=h;lvMan(0,'patient',s*3.6,GOAL-10.5);lvMan(1,'blocker',-s*4.6,GOAL-6)},cam(){const s=LV.s,p=adam.pos;if(LV.shot||LV.own==='adam')return false;look(v3(-s*1.6+p.x*.3,3.7,GOAL-18),v3(s*1.5,.8,GOAL-4.5),60,5);return true}},
 wing:{n:'RUN INTO THE BOX!',tip:'SHOOT WHEN THE BALL COMES!',T:20,set(s){adam.pos.set(-s*2,0,GOAL-29);const h=palAdd('santiago',s*6.6,GOAL-28);h.wing=1;LV.own='mate';LV.holder=h;lvMan(0,'chaser',-s*3.5,GOAL-33);lvMan(1,'blocker',s*1,GOAL-9)}},
 penalty:{n:'PENALTY!',tip:'LOOK WHERE HE GOES, THEN SHOOT!',T:18,set(s){adam.pos.set(0,0,GOAL-11.5);LV.free=true;LV.pen=1;LV.keepX=0;keeper.pos.x=0},tick(){if(LV.free&&!LV.shot&&!LV.kick)LV.keepX=Math.sin(LV.t*2.1)*(easy?1.45:1.2)}},
 seconds:{n:'LAST SECONDS! SCORE!',tip:'QUICK! PASS OR RUN!',T:13,set(s){adam.pos.set(s*1.5,0,GOAL-29);palAdd(null,-s*5,GOAL-26);lvMan(0,'trick',s*1,GOAL-19);lvMan(1,'chaser',s*4.5,GOAL-35)}},
 rondo:{n:'STEAL THEIR PASS!',tip:'STAND BETWEEN THEM!',T:32,set(s){adam.pos.set(0,0,GOAL-31);const f=lvMan(0,'patient',-s*4.4,GOAL-25);lvMan(1,'inter',s*4.4,GOAL-23.5);LV.own=f;f.st='own';LV.rn=0},tick(){const f=LV.own;if(!f?.a||f.st!=='own'||f.keep<1.5)return;const g=LV.men.find(q=>q!==f&&lvUp(q)&&KIND[q.kind]);if(!g){f.keep=Math.min(f.keep,4);return}
   if(f.keep<1.95){fx.warn[1].visible=true;fx.warn[1].position.copy(f.a.pos).setY(.03);fx.warn[1].rotation.y=f.a.yaw=Math.atan2(g.a.pos.x-f.a.pos.x,g.a.pos.z-f.a.pos.z);return}
   fx.warn[1].visible=false;const T=dist2(f.a.pos,g.a.pos)/(easy?7:8.4);palRoll(g.a.pos,T);LV.own=null;LV.noTouch=.1;LV.toFoe=g;f.st='mark';f.t=f.wait=f.keep=0;f.a.set('kick',.7);Sound.kick(.4);LV.rn++}},
 keep:{n:'KEEP THE BALL! THE ICE WILL BREAK!',tip:'HOLD DODGE, PASS AND RUN!',T:34,set(s){adam.pos.set(0,0,GOAL-27);palAdd('younis',s*5,GOAL-25);lvMan(0,'aggr',-s*3,GOAL-17);lvMan(1,'trick',s*2,GOAL-16);LV.wall=true;LV.door=easy?6:8},tick(dt){if(LV.door===null||G.wallGone)return;if(LV.own!=='adam'&&LV.own!=='mate'&&!LV.pass)return;const was=Math.ceil(LV.door);LV.door-=dt;const n=Math.ceil(LV.door);if(n!==was&&n>0&&n<=3){pop(String(n),'gold');Sound.pick(3-n)}if(LV.door<=0){LV.door=null;shatter();LV.kp.st='down';LV.kp.t=-1.6;keeper.face('dizzy');pop('NOW! GO!','gold');energy(15);comboAdd('shield')}}},
 slalom:{n:'RUN THROUGH THE ICE!',tip:'FOLLOW THE STARS!',T:25,set(s){adam.pos.set(0,0,GOAL-41);const g=[[s*2.4,-34],[-s*1.6,-29.5],[s*1.8,-25],[-s*2.2,-20.5]];lvBlocks(g.flatMap(([x,z],i)=>i<2?[[x-1.55,GOAL+z],[x+1.55,GOAL+z]]:[[x+(i%2?1.7:-1.7),GOAL+z]]));LV.path=g.map(([x,z])=>[x,GOAL+z]);lvMan(0,'chaser',-s*4,GOAL-47);lvMan(1,'aggr',s*1,GOAL-14)}}});
SCENE.team={n:'2 AGAINST 2! USE YOUR FRIEND!',tip:'TAP PASS WHEN YOUR FRIEND IS FREE!',T:34,set(s){adam.pos.set(-s*2,0,38);palAdd(null,s*5,41);lvMan(0,'patient',-s*1.5,54);lvMan(1,Math.random()<.5?'inter':'trick',s*2.5,62);LV.wall=Math.random()<.35}};
Object.assign(COACH,{team:'PASS, THEN RUN TO THE GOAL!',onetwo:'TAP PASS TWICE, THEN RUN!',counter:'HOLD PASS: HE RUNS BEHIND THEM!',corner:'STAND IN THE RING, THEN SHOOT!',wing:'RUN TO THE GREEN RING!',penalty:'SHOOT WHERE HE IS NOT!',seconds:'BE QUICK: SHOOT EARLY!',rondo:'WAIT IN THE MIDDLE!',keep:'HOLD DODGE TO SAVE THE BALL!',slalom:'SLOW DOWN BEFORE THE ICE!'});
// Five attacks for a match: one of each family, none from the last match, Frost in the second half.
const FAMILY_={solo:['breakaway','pair','slalom'],team:['team','onetwo','counter','seconds','keep'],set:['freekick','penalty','corner','rebound','wing'],hunt:['steal','rondo']};
function teamOrder(was){const old=was.split(','),take=l=>pickOf(l.filter(k=>!old.includes(k)).length?l.filter(k=>!old.includes(k)):l);if(!G.seen.pass)return[pickOf(['breakaway','pair']),'onetwo','frost',take(FAMILY_.set),take(FAMILY_.hunt)];const o=Object.values(FAMILY_).map(take).sort(()=>Math.random()-.5);o.splice(2+(Math.random()*2|0),0,'frost');return o}
