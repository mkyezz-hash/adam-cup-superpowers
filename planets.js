// PLANET RULES for live play (live.js): Shadow, Magnet, Fire and Robots. Each planet has its own rule, three attacks of its own and a captain battle in phases.
// Shadow: copies that swap places, lamps that chase them away, defenders you only see by their shadow.
// Magnet: RED pulls the ball, Adam and every shot to the keeper; BLUE lets go, and gives speed next to a magnet.
// Fire: flames cover the top of the goal, walls of fire with a gap, and three different tricks make a fire ball.
// Robots: they learn the last corner and the last trick, and lasers go on and off.
const PCAP={ice:'frost',shadow:'nox',magnet:'rex',fire:'ember',robots:'unit'};
const inLive=()=>G.live&&!!LV,isP=t=>G.live&&!!LV&&G.team===t;
Object.assign(KIND,{
 nox:{sp:5.6,gap:2.0,reach:3.0,warn:.60,hold:1.2,face:'smirk'},
 rex:{sp:4.6,gap:2.8,reach:2.5,warn:.66,hold:2.8,face:'grit'},
 unit:{sp:5.4,gap:2.0,reach:2.9,warn:.58,hold:1.3,face:'fierce'}});

// ---------- things on the grass ----------
let PL=null;
const WALLZ=GOAL-13;
const plFlat=(g,c,o=1)=>{const m=new THREE.Mesh(g.rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hex(c),transparent:true,opacity:o,depthWrite:false}));m.renderOrder=2;return m};
function plMake(){const g=new THREE.Group();S.add(g);const K=inkMat(.03),grey=toonMat(0x7d8aa0),steel=toonMat(0x39465a),grp=()=>{const q=new THREE.Group();q.visible=false;g.add(q);return q};
 const lamps=[0,1,2].map(()=>{const q=grp(),m=toonMat(0x6a5a9a);solid(q,new THREE.CylinderGeometry(.07,.12,1.9,8),steel,K,0,.95,0,0,0,0,3);solid(q,new THREE.SphereGeometry(.27,14,10),m,K,0,2.05,0,0,0,0,3);const f=plFlat(new THREE.CircleGeometry(2.3,32),0xffe88a,.2);f.position.y=.02;const r=plFlat(new THREE.RingGeometry(1.15,1.35,32),0xffe88a,.9);r.position.y=.03;q.add(f,r);return{g:q,m,f,r}});
 const poles=[0,1,2].map(()=>{const q=grp();solid(q,new THREE.CylinderGeometry(.26,.38,1.15,10),grey,K,0,.57,0,0,0,0,3);solid(q,new THREE.TorusGeometry(.36,.14,8,16,Math.PI),trick.red,K,0,1.55,0,0,0,0,3);for(const s of[-1,1])solid(q,new THREE.CylinderGeometry(.14,.14,.3,10),toonMat(0xf4f7ff),K,s*.36,1.4,0,0,0,0,3);const r=plFlat(new THREE.RingGeometry(.90,1,40),0xff3040,.85),r2=plFlat(new THREE.RingGeometry(.93,1,40),0xff3040,.6);r.position.y=.03;r2.position.y=.031;q.add(r,r2);return{g:q,r,r2}});
 const beams=[0,1,2].map(()=>{const q=grp(),m=new THREE.MeshBasicMaterial({color:hex(0xff4030),transparent:true,opacity:1,depthWrite:false}),bars=[.32,.85].map(y=>{const b=new THREE.Mesh(new THREE.BoxGeometry(1,.07,.07),m);b.position.y=y;b.renderOrder=3;q.add(b);return b}),line=plFlat(new THREE.PlaneGeometry(1,.5),0xff4030,.35);line.position.y=.02;q.add(line);const posts=[-1,1].map(()=>solid(q,new THREE.BoxGeometry(.34,1.2,.34),steel,K,0,.6,0,0,0,0,3));return{g:q,m,bars,line,posts}});
 // flat flame tongues in the colours of the fire walls: dark edge, red, orange, yellow
 const fshape=new THREE.Shape();fshape.moveTo(0,0);fshape.bezierCurveTo(-.62,.02,-.62,.42,-.40,.68);fshape.bezierCurveTo(-.38,.52,-.30,.46,-.24,.44);fshape.bezierCurveTo(-.26,.80,-.06,1.02,.10,1.32);fshape.bezierCurveTo(.10,1.04,.20,.92,.30,.78);fshape.bezierCurveTo(.34,.86,.36,.92,.36,1.0);fshape.bezierCurveTo(.60,.66,.62,.02,0,0);
 const fgeo=new THREE.ShapeGeometry(fshape,8),fmat=[0x7a1408,0xe8280e,0xff8a14,0xffe27a].map(c=>new THREE.MeshBasicMaterial({color:hex(c),side:THREE.DoubleSide}));
 const flames=Array.from({length:14},(_,n)=>{const q=grp();[.95,.85,.63,.37].forEach((s,i)=>{const m=new THREE.Mesh(fgeo,fmat[i]);m.scale.set(s*(n%2?-1:1),s,1);m.position.set(0,i?0:-.03,-.012*i);m.renderOrder=3;q.add(m)});return{g:q,t:9}});
 // the shadow of a defender nobody can see
 const marks=[0,1,2].map(()=>{const q=grp(),a=plFlat(new THREE.CircleGeometry(.62,28),0x05010c,.85),b=plFlat(new THREE.RingGeometry(.60,.72,28),0xb98aff,.9);a.position.y=.022;b.position.y=.026;q.add(a,b);return{g:q}});
 const door=grp(),d1=plFlat(new THREE.CircleGeometry(1.1,36),0x0c0418,.85),d2=plFlat(new THREE.RingGeometry(1.08,1.3,36),0xb98aff,1);d1.position.y=.025;d2.position.y=.03;door.add(d1,d2);
 const sweep=grp(),sm=new THREE.MeshBasicMaterial({color:hex(0xff4030),transparent:true,opacity:.95,depthWrite:false});{const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,11),sm),l=plFlat(new THREE.PlaneGeometry(.7,11),0xff4030,.3);b.position.y=.45;b.renderOrder=3;l.position.y=.02;sweep.add(b,l)}
 // the captain's energy wall: closed until he is beaten
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(WIDE*2+2,3.4),new THREE.ShaderMaterial({uniforms:{t:world.T,k:{value:0},c:{value:hex(0xb98aff)},ax:{value:0}},vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec2 p;uniform float t,k,ax;uniform vec3 c;void main(){vec2 q=vec2(p.x*1.1,p.y*1.27);vec2 a=mod(q,vec2(1.,1.732))-vec2(.5,.866),b=mod(q-vec2(.5,.866),vec2(1.,1.732))-vec2(.5,.866);vec2 h=dot(a,a)<dot(b,b)?a:b;h=abs(h);float e=max(h.x,dot(h,vec2(.5,.866)));float line=step(.45,e),near=1.-smoothstep(1.,7.,abs(p.x-ax)),top=1.-smoothstep(2.2,3.2,p.y);float a2=(line*(.30+.55*near)+.10+.12*near)*top*k;gl_FragColor=vec4(mix(c,vec3(1.),line*.35),a2);}',transparent:true,depthWrite:false,side:THREE.DoubleSide}));wall.position.set(0,1.7,WALLZ);wall.renderOrder=6;wall.visible=false;g.add(wall);
 PL={g,marks,lamps,poles,beams,flames,door,ring:d2,sweep,wall}}
// block colours, so the crystals belong to the planet
const ROCK={ice:[0x86d8ff,0xc2f0ff,0x1c5fa8],shadow:[0x5a3fae,0xa98cff,0x1a0a38],magnet:[0x8e9ab0,0xd4dbe6,0x2a3042],fire:[0x7a2c1a,0xe0602a,0x2c0a06],robots:[0x2f8f96,0x8ff2e8,0x0a3238]};
function rockTint(){const c=ROCK[G.team]||ROCK.ice;lvIce.forEach(b=>b.g.children.forEach((q,i)=>{q.children[0].material.uniforms.c.value=hex(c[2]);q.children[1].material.uniforms.c.value=hex(c[i%2?0:1])}))}

function lamp(i,x,z){const q=PL.lamps[i];q.g.visible=true;q.g.position.set(x,0,z);q.lit=0;q.m.uniforms.c.value=hex(0x6a5a9a);q.f.material.opacity=.18;q.r.visible=true;LV.lamps.push(q)}
function pole(i,x,z){const q=PL.poles[i];q.g.visible=true;q.g.position.set(x,0,z);q.cool=0;LV.poles.push(q)}
function beam(i,z,per,ph){const q=PL.beams[i],w=WIDE*2;q.g.visible=true;q.g.position.set(0,0,z);q.bars.forEach(b=>b.scale.x=w);q.line.scale.x=w;q.posts.forEach((p,j)=>p.position.x=(j?1:-1)*(WIDE-.1));Object.assign(q,{per,ph,on:false});LV.beams.push(q)}
function gateAt(i,z,home,amp=0,spd=.8,gw=2.5){const g=trick.gates[i];Object.assign(g,{on:true,shut:false,home,amp,spd});g.m.position.z=z;g.u.gx.value=home;g.u.gw.value=(gw+.25*G.help)*(easy?1:.86);return g}
function flameAt(x,z){const f=PL.flames.reduce((a,b)=>a.t>b.t?a:b);f.t=0;f.g.position.set(x,0,z);f.g.visible=true}

function planetInit(){if(!PL)plMake();planetOff();Object.assign(LV,{lamps:[],poles:[],beams:[],door:LV.door,light:0,heat:0,hot:false,hurt:0,held:0,tug:0,shut:null,sweep:null,swapAt:2.2,fence:false});if(!G.results.length)G.known=[]}
function planetOff(){if(!PL)return;for(const l of[PL.marks,PL.lamps,PL.poles,PL.beams,PL.flames])l.forEach(q=>q.g.visible=false);PL.flames.forEach(f=>f.t=9);PL.door.visible=PL.sweep.visible=PL.wall.visible=false;trick.gates.forEach(g=>g.on=g.shut=false);for(const a of[captain,...foes.map(f=>f.a)]){a.c.root.visible=a.shade.visible=true;a.ghosts?.forEach(g=>g.gone=0)}foes.forEach(f=>f.hid=0)}
// after the scene is laid out: what every attack on this planet has
function planetSet(s){if(!team.wall)LV.wall=false;G.wallGone=!(LV.wall||team.blocked&&!team.wall);rockTint();const D=GOAL-adam.pos.z,z=adam.pos.z+D*.42;
 if(G.team==='shadow')LV.men.forEach(f=>f.a.shade.scale.setScalar(1.45));
 if(G.team==='shadow'&&!LV.lamps.length&&D>24&&!LV.free)lamp(0,-s*6,z);
 if(G.team==='magnet'&&!LV.poles.length&&D>28&&!LV.free&&LV.id!=='slalom')pole(0,-s*4.6,z);
 if(LV.id==='slalom'&&G.team!=='ice')LV.sc={...LV.sc,n:'RUN THROUGH THE ROCKS!',coach:'SLOW DOWN BEFORE THE ROCKS!'};
 if(LV.id==='breakaway'&&G.team==='fire'){LV.keep='line';LV.sc={...LV.sc,tip:'FAKE HIM: SHOOT, THEN DODGE!',coach:'SHOOT LOW, UNDER THE FIRE!'}}
 if(LV.id==='stuck'){LV.own='stuck'}}
// the words at the top: one goal, one tip, and dots for the captain's phases
function taskTip(t){const i=$('task').querySelector('i');if(i)i.textContent=t}
function taskDots(){const N=LV.sc.phases;$('task').querySelector('u')?.remove();if(N){const u=document.createElement('u');u.innerHTML=Array.from({length:N},(_,i)=>`<s class="${i<LV.phase-1?'on':i===LV.phase-1?'now':''}"></s>`).join('');$('task').append(u)}else if(G.team==='robots'&&G.known?.length){const u=document.createElement('u');u.className='known';for(const w of['LEARNED!',...G.known.map(m=>MV[m].n)]){const e=document.createElement('em');e.textContent=w;u.append(e)}$('task').append(u)}}
function fenceUp(){LV.fence=true;const u=PL.wall.material.uniforms;u.c.value=hex({shadow:0xb98aff,magnet:0xff6a70,fire:0xffa030,robots:0x40ffe8}[G.team]);u.k.value=1;PL.wall.visible=true}
function fenceDown(){if(!LV.fence)return;LV.fence=false;Sound.shatter();for(let i=-3;i<=3;i++)fx.spark(v3(adam.pos.x+i*1.3,1.2,WALLZ),8,PL.wall.material.uniforms.c.value.getHex(),5,.32,.9,-6,2)}
// while the wall is up the captain always comes back in front of Adam
function capBack(f,dt){const a=f.a,p=adam.pos;if(!LV.fence||!['mark','press'].includes(f.st)||a.pos.z>p.z+1.2)return;const x=p.x-a.pos.x,s=Math.sign(-x)||1;a.pos.z=Math.min(WALLZ-1,a.pos.z+13*dt);if(Math.abs(x)<1.6)a.pos.x=clamp(a.pos.x+s*5*dt,-WIDE+1,WIDE-1);a.set('sprint');fx.spark(a.pos.clone().setY(.2),1,0xffffff,1.6,.16,.35)}
function phase(n,tip,say){LV.phase=n;taskDots();if(tip)taskTip(tip);if(say)pop(say,'gold');Sound.ready();energy(12);LV.left=Math.max(LV.left,16);if(n===LV.sc.phases)fenceDown()}

// ---------- touching fire or a laser: a hop back, nothing worse ----------
function planetHit(word,col,push){if(LV.hurt>0)return;LV.hurt=.9;const p=adam.pos;comboEnd();LV.mv=null;LV.shield=0;lvAimEnd();adam.upright();p.y=0;adam.shade.position.y=.012;adam.ease=16;vel.copy(push).multiplyScalar(4.5);LV.ouch=easy?.35:.6;adam.face('shock');pop(word,'gold');Sound.bonk();Sound.hiss(2500,500,.4,.3,1);fx.spark(p.clone().setY(.5),18,col,3.5,.24,.6,2,2);
 if(LV.own==='adam'){ball.position.copy(p).addScaledVector(push,.35).setY(BR);bvel.copy(vel);LV.touch=0}}

// ---------- every frame ----------
function planetTick(dt,rdt){const p=adam.pos,T=G.team;LV.hurt=Math.max(0,LV.hurt-dt);if(T==='ice')return;
 {const w=PL.wall,k=w.material.uniforms.k;w.material.uniforms.ax.value=p.x;if(!LV.fence&&w.visible){k.value-=dt*2.2;if(k.value<=0)w.visible=false}if(LV.sc.phases)capBack(LV.men[0],dt)}
 if(T==='shadow'){LV.light=Math.max(0,LV.light-dt);for(const q of LV.lamps)if(!q.lit&&dist2(q.g.position,p)<1.5)lampOn(q);
  LV.men.forEach((f,i)=>{const q=PL.marks[i];if(!q)return;q.g.visible=!!f.hid;if(f.hid)q.g.position.set(f.a.pos.x,0,f.a.pos.z)});
  for(const f of LV.men){const a=f.a,D=dist2(a.pos,p);if(f.hid){const see=D<5.2||f.st==='own'||LV.light>0;if(a.c.root.visible!==see){a.c.root.visible=see;puff(a.pos);if(see&&!LV.boo){LV.boo=1;pop('BOO!','ice')}}if(see)f.hid=0;else continue}
   if(!a.ghosts||LV.light>0||OUT.includes(f.st))continue;
   if(['mark','press'].includes(f.st)&&D<7&&D>2.8&&(f.swapT||0)<LV.t&&LV.t>.6){const g=lvPick(a.ghosts),o=g.u.off.value;if(g.u.k.value>.7&&Math.abs(a.pos.x+o.x)<WIDE-1){f.swapT=LV.t+(easy?4.6:3.2);puff(a.pos);a.pos.add(TMP.copy(o).setY(0));puff(a.pos);Sound.tone(760,300,.14,.07);if(!G.seen.swap){saw('swap');pop('THEY SWAP PLACES!','tip')}}}
   for(const g of a.ghosts)if(g.u.k.value>.6&&!(g.gone>G.t)&&dist2(TMP.copy(a.pos).add(g.u.off.value),p)<.8){g.gone=G.t+3;puff(TMP);energy(6);pop('JUST A SHADOW!','gold');Sound.good()}}}
 if(T==='magnet'){for(const q of LV.poles){const c=q.g.position,D=dist2(c,p);q.g.visible=c.z>p.z-1.6;const col=hex(G.mag?0xff3040:0x3a78ff),k=G.real*.7%1;q.r.material.color.copy(col);q.r2.material.color.copy(col);q.r.scale.setScalar(G.mag?4.2:2.1);q.r2.scale.setScalar(G.mag?4.2*(1-k*.8):.6+1.5*k);
   if(D<.72&&D>.01){p.x=c.x+(p.x-c.x)/D*.72;p.z=c.z+(p.z-c.z)/D*.72}
   if(G.mag&&D<4.2&&!LV.mv){p.x+=(c.x-p.x)/D*1.7*dt;p.z+=(c.z-p.z)/D*1.7*dt}
   else if(!G.mag&&D<2.2&&q.cool<LV.t&&LV.own==='adam'&&Math.hypot(vel.x,vel.z)>3&&!LV.aim){q.cool=LV.t+3;LV.burst=1.0;pop('BOOST!','gold');Sound.whoosh();energy(8);fx.spark(p.clone().setY(.2),20,0x5a9aff,4,.2,.5)}}
  const f=lvNear(8),F=trick.field;F.visible=!!f&&G.mag;if(F.visible){F.position.copy(f.a.pos).setY(.03);F.material.uniforms.k.value=1;if(!(G.hum>G.real)){G.hum=G.real+.5;Sound.tone(70,95,.45,.08,'sawtooth')}}}
 if(T==='fire'){for(const g of trick.gates)if(g.on&&!g.shut)g.u.gx.value=g.home+Math.sin(LV.t*g.spd+g.home)*g.amp;
  for(const f of PL.flames)if(f.t<3){f.t+=dt;const k=Math.min(1,f.t*5,(2.7-f.t)*3);f.g.visible=k>0;f.g.scale.set(.8+.2*k,Math.max(.01,k*(1+.14*Math.sin(G.real*11+f.g.position.z*3))),.8+.2*k);if(f.t>.3&&k>.5&&dist2(f.g.position,p)<.62&&LV.own==='adam'&&LV.safe<=0)planetHit('HOT!',0xffa030,p.clone().sub(f.g.position).setY(0).normalize())}
  for(const f of LV.men)if(f.cap&&f.st==='lunge'&&(f.drop=(f.drop||0)-dt)<=0){f.drop=.08;flameAt(f.a.pos.x,f.a.pos.z)}
  if(LV.heat&&Math.random()<dt*(LV.hot?34:8*LV.heat))fx.spark(ball.position,1,Math.random()<.5?0xffa030:0xffe27a,1.2,LV.hot?.30:.18,.5,1.5,1)}
 if(T==='robots'){for(const q of LV.beams){const c=(LV.t+q.ph)%q.per,on=c<q.per*(easy?.42:.52),soon=q.per-c<.45;if(on!==q.on&&on&&Math.abs(q.g.position.z-p.z)<9)Sound.tone(300,900,.12,.05,'square');q.on=on;q.m.color.copy(hex(on?0xff4030:soon?0xffd21f:0x40ffe8));q.m.opacity=on?1:soon?.7:.18;q.line.material.color.copy(q.m.color);q.line.material.opacity=on?.4:.12}
  if(LV.sweep){const w=LV.sweep;w.t+=dt;w.a+=dt*(easy?.95:1.35)*w.dir;PL.sweep.rotation.y=w.a}}}
function puff(q){fx.spark(TMP2.copy(q).setY(.8),12,0xa678ff,2.4,.26,.5,1)}
function lampOn(q){q.lit=1;q.m.uniforms.c.value=hex(0xffe04a);q.f.material.opacity=.42;q.r.visible=false;Sound.ready();energy(12);fx.spark(q.g.position.clone().setY(2),26,0xffe88a,4,.24,.8,0);LV.light=4;const all=LV.lamps.length>2&&LV.lamps.every(l=>l.lit);
 for(const f of LV.men){f.hid=0;f.a.c.root.visible=true;if(!OUT.includes(f.st)&&f.st!=='own'&&f.kind!=='wallman'&&dist2(f.a.pos,adam.pos)<9){if(f===LV.tackler)lvCalm();f.st='beat';f.how='hit';f.t=0;f.dur=1.1;f.a.face('dizzy')}}
 if(all){LV.light=99;LV.kp.st='down';LV.kp.t=-1.8;keeper.face('dizzy');taskTip('LIGHTS ON! SHOOT!')}pop(all?'LIGHTS ON! SHOOT!':'BRIGHT!','gold')}

// Adam has moved: did he run into something?
function planetRun(dt,z0){const p=adam.pos;if(LV.fence&&p.z>WALLZ-.7){p.z=WALLZ-.7;vel.z=Math.min(vel.z,0);if(!(LV.fenceT>LV.t)){LV.fenceT=LV.t+2.5;pop('BEAT THE CAPTAIN FIRST!','tip');Sound.tone(180,120,.25,.12,'triangle')}}if(G.team==='fire')for(const g of trick.gates){if(!g.on)continue;const z=g.m.position.z,x=g.u.gx.value,w=g.u.gw.value;if(easy&&!g.shut&&z-p.z<5&&z-p.z>0&&Math.abs(x-p.x)>w*.5)p.x+=Math.sign(x-p.x)*2.4*dt;if(z0<z-.35&&p.z>=z-.35&&Math.abs(p.x-x)>w-.15){p.z=z-1;planetHit('HOT!',0xffa030,v3(0,0,-1))}}
 if(G.team==='robots'){for(const q of LV.beams){const z=q.g.position.z;if(q.on&&z0<z-.3&&p.z>=z-.3){p.z=z-.9;planetHit('ZAP!',0x40ffe8,v3(0,0,-1))}}
  if(LV.sweep){const c=PL.sweep.position,x=p.x-c.x,z=p.z-c.z,s=Math.sin(LV.sweep.a),k=Math.cos(LV.sweep.a),along=x*s+z*k,off=x*k-z*s;if(Math.abs(along)<5.5&&Math.abs(off)<.34&&LV.own==='adam'&&!LV.mv)planetHit('ZAP!',0x40ffe8,v3(x,0,z).normalize())}}}
// red magnets tug at the ball on Adam's foot. Holding DODGE keeps it.
function planetTug(dt){if(G.team!=='magnet'||!G.mag||LV.shield||LV.free)return;const f=lvNear(3.8);if(!f)return;const b=ball.position,D=dist2(f.a.pos,b)||1;bvel.x+=(f.a.pos.x-b.x)/D*8*dt;bvel.z+=(f.a.pos.z-b.z)/D*8*dt}

// ---------- the flying or rolling ball ----------
function planetBall(b,v,h,z0){const T=G.team,sh=LV.shot;if(T==='ice')return;if(LV.fence&&b.z>WALLZ-.3){b.z=WALLZ-.32;v.z=-Math.abs(v.z)*.4;LV.shot=null;fx.trail=0;Sound.kick(.3)}
 if(T==='magnet'){if(!sh&&!LV.pass&&G.mag)for(const q of LV.poles){const c=q.g.position,D=dist2(c,b);if(D<4.5&&D>.5){v.x+=(c.x-b.x)/D*7*h;v.z+=(c.z-b.z)/D*7*h}}
  if(sh&&sh.type!=='mate'&&v.z>0&&b.z>GOAL-15){const g=LV.men.find(f=>f.guard)?.a.pos,to=g&&b.z<g.z?g:keeper.pos,d=to.x-b.x;if(G.mag){v.x+=(clamp(d*5,-8,8)-v.x)*(easy?1.9:3)*h;sh.red=1;if(g&&dist2(g,b)<.85&&b.y<2){rebound(b,v,'WAIT FOR BLUE!',0xff3040);return}}}}
 if(T==='fire'){const z=GOAL-1.2;if(z0<z&&b.z>=z&&Math.abs(b.x)<GW&&b.y>fireLine()&&b.y<GH+1.2){b.z=z-.1;rebound(b,v,'SHOOT LOW!',0xffa030);Sound.hiss(2500,500,.4,.3,1)}}
 if(T==='robots'&&sh?.known){const z=GOAL-1;if(z0<z&&b.z>=z&&Math.abs(b.x)<GW&&b.y<GH&&sh.known.includes(zone(b))){b.z=z-.1;rebound(b,v,LV.shut?'FIND THE OPEN CORNER!':'LEARNED! NEW CORNER!',0x40ffe8);Sound.tone(300,120,.3,.15,'square')}}}
function rebound(b,v,word,col){v.z*=-.42;v.x*=.5;v.y=2;LV.shot=null;LV.noTouch=.1;fx.trail=0;Sound.bonk();fx.spark(b,18,col,4,.22,.6);fx.boom(b.clone(),1.2,col);pop(word,'tip')}
function planetShot(K){const sh=LV.shot;if(G.team==='magnet'&&!G.mag)LV.kp.react+=easy?.11:.06;   // blue: the right moment, the keeper is slower
 if(G.team==='fire'&&LV.hot){sh.hot=1;LV.hot=false;LV.heat=0;LV.kp.react+=.09;fx.trailCol(hex(0xff6a10),hex(0xfff0a8));fx.trail=G.lastTrail=2;pop('FIRE BALL!','gold');Sound.thunder()}
 if(G.team==='robots'){LV.kp.react+=.035*(G.known?.length||0);sh.known=LV.shut||G.learned.slice();if(!LV.shut){const z=zone(K.to);wait(900,()=>{G.learned=[...G.learned.filter(q=>q!==z),z].slice(G.help>1||easy?-1:-2)})}}}
// where a shot goes on this planet. With EASY on, a shot nobody steers looks for an open place.
function planetAim(q,type){const T=G.team;if(!inLive()||T==='ice')return q;
 if(T==='fire'&&type!=='chip'&&!(type==='power'&&!easy&&LV.aim?.c>.85))q.y=Math.min(q.y,Math.max(.4,.96-.022*Math.max(0,GOAL-adam.pos.z-10)));
 if(T==='robots'&&(easy||LV.shut)&&Math.abs(input().x)<.28){const no=LV.shut||G.learned;if(no.includes(zone(q))){const y2=q.y>1.17?.8:1.55;for(const[a,y]of[[-1,q.y],[1,y2],[-1,y2]])if(!no.includes(zone({x:q.x*a,y}))){q.x*=a;q.y=y;break}}}
 return q}
const planetOpen=t=>!inLive()||(G.team==='fire'?t.y<fireLine():G.team==='magnet'?!G.mag:G.team==='robots'?!(LV.shut||G.learned).includes(zone(t)):true);

// ---------- the keeper ----------
function planetKeep(dt){const k=LV.kp,p=keeper.pos;if(G.team!=='shadow'||LV.free||LV.light>0||k.st!=='set'||LV.aim||LV.kick||LV.shot||GOAL-adam.pos.z>25){if(G.team==='shadow'&&!LV.free&&!LV.aim&&!LV.kick&&!LV.shot)LV.keepX=null;return}
 // he changes places with one of his copies
 if((LV.swapAt-=dt)<=0){LV.swapAt=easy?2.6:1.9;const x=lvPick([-1.5,0,1.5].filter(x=>Math.abs(x-p.x)>.8));puff(p);p.x=LV.keepX=x;puff(p);Sound.tone(760,300,.14,.07)}}

// ---------- tricks: heat for the ball, memory for the robots ----------
function planetCombo(k){if(G.team!=='fire'||k==='goal'||LV.hot)return;if(++LV.heat>=3){LV.hot=true;pop('THE BALL IS ON FIRE!','gold');Sound.charge();energy(15)}}
const planetKnows=m=>isP('robots')&&!!G.known?.includes(m);
function planetWon(m){if(!isP('robots'))return;G.known=[...G.known.filter(x=>x!==m),m].slice(easy?-1:-2);taskDots()}

// ---------- the planets' own attacks ----------
Object.assign(SCENE,{
 // Shadow
 who:{n:'ONLY ONE IS REAL!',tip:'THE REAL ONE HAS A SHADOW!',T:30,set(s){adam.pos.set(0,0,37);lvMan(0,'patient',0,48);lvMan(1,'aggr',s*2.5,60);lamp(0,-s*5.5,53)}},
 lamps:{n:'LIGHT THE 3 LAMPS!',tip:'RUN TO EVERY LAMP, THEN SHOOT!',T:34,set(s){adam.pos.set(0,0,GOAL-38);lamp(0,s*4.5,GOAL-31);lamp(1,-s*5,GOAL-24.5);lamp(2,s*4,GOAL-18);lvMan(0,'chaser',-s*3,GOAL-45);lvMan(1,'patient',0,GOAL-22);LV.path=[[s*2.2,GOAL-34],[s*4.5,GOAL-31],[0,GOAL-28],[-s*5,GOAL-24.5],[0,GOAL-21],[s*4,GOAL-18]]}},
 dark:{n:'INVISIBLE DEFENDERS!',tip:'LOOK FOR SHADOWS ON THE GRASS!',T:32,set(s){adam.pos.set(-s*1,0,38);palAdd(null,s*5,42);lvMan(0,'patient',-s*1.2,51).hid=1;lvMan(1,'inter',s*3,60).hid=1;if(!easy)lvMan(2,'aggr',-s*4,66).hid=1}},
 // Magnet
 poles:{n:'RUN PAST THE MAGNETS!',tip:'RED PULLS! BLUE GIVES SPEED!',T:28,set(s){adam.pos.set(0,0,GOAL-43);pole(0,s*2.6,GOAL-35);pole(1,-s*2.6,GOAL-28);pole(2,s*2.6,GOAL-21);lvMan(0,'chaser',-s*4,GOAL-49);lvMan(1,'blocker',0,GOAL-11)}},
 stuck:{n:'THE BALL IS STUCK! GET IT!',tip:'IT FALLS WHEN IT IS BLUE!',T:30,set(s){adam.pos.set(-s*1,0,GOAL-35);pole(0,0,GOAL-27);lvMan(0,'inter',s*5,GOAL-20);lvMan(1,'patient',-s*4,GOAL-18)},tick(){if(LV.own!=='stuck')return;const c=LV.poles[0].g.position;ball.position.set(c.x,2.05,c.z);if(!G.mag&&LV.t>1.6){LV.own=null;LV.noTouch=.1;bvel.set((Math.random()-.5)*4,2,-4.2);Sound.bonk();pop('NOW! GO!','gold')}}},
 blue:{n:'THE GOAL IS A MAGNET!',tip:'SHOOT WHEN IT IS BLUE!',T:28,set(s){adam.pos.set(-s*1,0,GOAL-28);palAdd(null,s*5,GOAL-25);lvMan(0,'patient',0,GOAL-19);lvMan(1,'blocker',s*2,GOAL-11)}},
 // Fire
 gates:{n:'RUN THROUGH THE FIRE!',tip:'FIND THE GAP!',T:28,set(s){adam.pos.set(0,0,GOAL-46);gateAt(0,GOAL-38,s*3.6);gateAt(1,GOAL-30,-s*3,1.5,.8);gateAt(2,GOAL-22,s*2,2.4,.8);lvMan(0,'chaser',-s*4,GOAL-54);lvMan(1,'blocker',0,GOAL-11);LV.path=[[s*2,GOAL-42],[s*3.6,GOAL-38],[0,GOAL-34],[-s*3,GOAL-30],[0,GOAL-26],[s*2,GOAL-22]]}},
 heat:{n:'MAKE THE BALL HOT!',tip:'3 TRICKS MAKE A FIRE BALL!',T:34,set(s){adam.pos.set(0,0,35);lvMan(0,'patient',0,45);lvMan(1,'aggr',s*2,55);lvMan(2,'inter',-s*2,64)}},
 firepass:{n:'PASS THROUGH THE FIRE!',tip:'YOUR PASS OPENS THE FIRE!',T:30,set(s){adam.pos.set(-s*1,0,GOAL-37);const g=gateAt(0,GOAL-29,99);g.shut=true;const h=palAdd('santiago',s*4,GOAL-23);h.minz=GOAL-25;lvMan(0,'patient',-s*2,GOAL-19);lvMan(1,'blocker',0,GOAL-10)},tick(dt){const g=trick.gates[0],z=g.m.position.z;if(g.shut&&ball.position.z>z){g.shut=false;g.home=clamp(adam.pos.x,-6,6);g.amp=0;g.u.gx.value=g.home;g.u.gw.value=.2;LV.heat=2;planetCombo('pass')}if(!g.shut)g.u.gw.value=Math.min(3.4,g.u.gw.value+dt*5)}},
 // Robots
 lasers:{n:'LASERS! WAIT, THEN RUN!',tip:'GO WHEN THE LIGHT IS OFF!',T:30,set(s){adam.pos.set(0,0,GOAL-44);beam(0,GOAL-36,2.8,0);beam(1,GOAL-29,2.8,1.2);beam(2,GOAL-22,2.8,2.3);lvMan(0,'chaser',-s*4,GOAL-56);lvMan(1,'blocker',0,GOAL-11)}},
 tricks:{n:'THEY LEARN YOUR TRICKS!',tip:'USE A NEW TRICK EVERY TIME!',T:34,set(s){adam.pos.set(0,0,35);lvMan(0,'patient',0,45);lvMan(1,'inter',s*2,55);lvMan(2,'aggr',-s*1.5,65)}},
 corners:{n:'ONE CORNER IS OPEN!',tip:'LOOK FOR THE GREEN CORNER!',T:28,set(s){adam.pos.set(-s*1,0,GOAL-29);palAdd(null,s*5,GOAL-26);lvMan(0,'patient',0,GOAL-20);lvMan(1,'chaser',-s*5,GOAL-36);LV.turn=0},tick(dt){if(LV.aim||LV.kick||LV.shot)return;if((LV.turn-=dt)<=0){LV.turn=easy?5.5:4;const was=LV.openC,a=[0,1,2,3].filter(x=>x!==was);LV.openC=lvPick(a);LV.shut=[0,1,2,3].filter(x=>x!==LV.openC&&!(G.help&&x===(LV.openC^1)));Sound.tone(500,900,.1,.05,'square')}}},

 // ---------- the captains ----------
 // Nox: a trick beats him, then he dives into the dark and jumps out under Adam's feet, then the goal is open
 nox:{n:'BEAT CAPTAIN NOX!',tip:'FIND THE REAL NOX!',T:46,phases:3,set(s){adam.pos.set(0,0,36);lvMan('cap','nox',0,48);lamp(0,s*6,60);fenceUp()},
  beaten(f){if(LV.phase===1){phase(2,'RUN AWAY FROM THE DARK RING!','INTO THE DARK!');LV.hole={n:2,t:0,st:'go'};PL.door.position.copy(f.a.pos).setY(0);noxHide(f)}},
  tick(dt){const f=LV.men[0],d=LV.hole,a=f.a,p=adam.pos,q=PL.door.position;if(LV.phase!==2)return;if(f.st==='own'||f.st==='lunge'){PL.door.visible=false;return}if(f.st!=='script'){if(!['mark','press'].includes(f.st))return;if(d.n<=0)return noxDone(f);noxHide(f);d.st='go';d.t=0;q.copy(a.pos).setY(0)}
   d.t+=dt;PL.door.visible=true;
   if(d.st==='go'){const x=p.x+vel.x*.35-q.x,z=p.z+vel.z*.35-q.z,l=Math.hypot(x,z)||1,sp=Math.min(l/dt,easy?8:9.5);q.x+=x/l*sp*dt;q.z+=z/l*sp*dt;PL.ring.material.color.copy(hex(0xb98aff));PL.door.scale.setScalar(.8);if(d.t>1.05){d.st='lock';d.t=0;Sound.warn()}}
   else if(d.st==='lock'){PL.ring.material.color.copy(hex(0xffd21f));PL.door.scale.setScalar(.8+.35*clamp(d.t/.3));if(d.t>(easy?.62:.48)+.08*G.help){d.st='pop';d.t=0;a.pos.copy(q);a.c.root.visible=a.shade.visible=true;a.yaw=Math.atan2(p.x-q.x,p.z-q.z);a.face('joy');puff(q);Sound.jump();const D=dist2(q,p);if(D<1.15&&LV.own==='adam'&&!LV.mv&&LV.safe<=0&&!LV.shield){a.pos.y=0;PL.door.visible=false;d.n--;lvRobbed(f);return}if(D<4){energy(10);pop('MISSED YOU!','gold');Sound.good()}}}
   else{const k=clamp(d.t/.65);a.pos.y=Math.sin(k*Math.PI)*1.1;a.shade.position.y=.012-a.pos.y;a.set('cheer');if(k>=1){a.pos.y=0;a.shade.position.y=.012;if(--d.n>0){noxHide(f);d.st='go';d.t=0}else noxDone(f)}}}},
 // Rex: hold the ball while he pulls, twice; then he guards the goal like a giant magnet
 rex:{n:'BEAT CAPTAIN REX!',tip:'RED: HOLD DODGE! KEEP THE BALL!',T:46,phases:3,set(s){adam.pos.set(0,0,38);lvMan('cap','rex',0,50);pole(0,s*7,62);fenceUp()},
  beaten(f){rexDown(f)},
  tick(dt){const f=LV.men[0],a=f.a,p=adam.pos,D=dist2(a.pos,p),b=ball.position;if(LV.phase<3){const on=G.mag&&['mark','press','warn'].includes(f.st)&&D<7&&LV.own==='adam'&&!LV.free;if(!G.mag){LV.held=LV.tug=0;LV.heldOne=0;return}if(!on)return;
    if(LV.shield){LV.tug=0;fx.spark(b,Math.random()<.3?1:0,0xff6a70,2,.16,.4,0,0);if(!LV.heldOne&&(LV.held+=dt)>.55){LV.heldOne=1;pop('YOU HELD IT!','gold');comboAdd('shield');rexDown(f)}}
    else if(!LV.mv&&!LV.aim&&LV.safe<=0){const l=dist2(a.pos,b)||1;bvel.x+=(a.pos.x-b.x)/l*15*dt;bvel.z+=(a.pos.z-b.z)/l*15*dt;hint('dodge',1);if((LV.tug+=dt)>(easy?.95:.65)){LV.tug=0;LV.own=null;LV.noTouch=.5;LV.toFoe=f;bvel.set((a.pos.x-b.x)/l*11,0,(a.pos.z-b.z)/l*11);if(f===LV.tackler)lvCalm();f.st='mark';hint('dodge',0);pop('HOLD DODGE!','tip');Sound.whoosh()}}}
   else if(f.guard){const z=GOAL-3.8,x=Math.sin(LV.t*1.1)*1.8,dx=x-a.pos.x,dz=z-a.pos.z,l=Math.hypot(dx,dz),q=Math.min(8.5,l*4);if(l>.02){a.pos.x+=dx/l*q*dt;a.pos.z+=dz/l*q*dt}a.phase+=q*dt*2.35;a.effort=1;a.yaw=q>3?Math.atan2(dx,dz):Math.PI;a.set(q>3?'sprint':'hold')}
   else if(f.st==='mark'||f.st==='press'){f.st='script';f.guard=1;a.upright();a.face('grit')}}},
 // Ember: three burning slides, then a wall of fire with a moving gap
 ember:{n:'BEAT CAPTAIN EMBER!',tip:'SHE LEAVES FIRE BEHIND HER!',T:42,phases:2,set(s){adam.pos.set(0,0,37);lvMan('cap','captain',0,51);fenceUp()},beaten(f){f.st='tumble';f.dir=v3(0,0,1);emberTwo()},tick(){const f=LV.men[0];if(LV.phase===1&&f.st==='sit')emberTwo()}},
 // Unit 404: he learns the first trick, needs a second one, then he breaks down and spins his laser
 unit:{n:'BEAT ROBOT 404!',tip:'USE 2 DIFFERENT TRICKS!',T:46,phases:3,set(s){adam.pos.set(0,0,34);lvMan('cap','unit',0,46);fenceUp()},
  beaten(f,m){if(LV.phase===1){f.dur=.6;phase(2,m==='tackle'?'ONE MORE TIME!':'HE KNOWS THAT ONE! NEW TRICK!')}else if(LV.phase===2){f.st='script';f.a.upright();phase(3,'WAIT FOR THE LASER, THEN RUN!','ERROR 404!');const z=GOAL-15;if(adam.pos.z>z-6){f.st='sit';f.t=-2;f.a.face('dizzy')}else{LV.sweep={t:-1.1,a:Math.PI/2,dir:LV.s};PL.sweep.position.set(0,0,z);PL.sweep.rotation.y=Math.PI/2}}},
  tick(dt){const f=LV.men[0],a=f.a,w=LV.sweep;
   if(w&&f.st==='script'){const c=PL.sweep.position;if(w.t<0){a.pos.lerp(c,1-Math.exp(-dt*6));a.set('sprint');a.phase+=dt*14}else{PL.sweep.visible=true;a.pos.copy(c);a.yaw=w.a;a.set('cheer');a.face('dizzy');if(Math.random()<dt*12)fx.spark(a.pos.clone().setY(1.3),1,0xffd21f,2,.2,.5);if(w.t>8){LV.sweep=null;PL.sweep.visible=false;f.st='sit';f.t=-1}}}}}});
function noxHide(f){f.st='script';f.a.upright();f.a.pos.y=0;f.a.c.root.visible=f.a.shade.visible=false;puff(f.a.pos);if(f===LV.tackler)lvCalm()}
function noxDone(f){PL.door.visible=false;f.a.upright();f.st='sit';f.t=0;f.a.face('dizzy');phase(3,'NOW BEAT THE REAL KEEPER!','NOW! GO!')}
function rexDown(f){if(LV.phase>2)return;if(LV.phase===1){f.dur=1.3;if(!OUT.includes(f.st)){f.st='beat';f.how='hit';f.t=0;f.a.face('shock');if(f===LV.tackler)lvCalm()}phase(2,'ONE MORE TIME!')}else{f.st='sit';f.t=0;f.a.upright();f.a.face('dizzy');if(f===LV.tackler)lvCalm();phase(3,'SHOOT WHEN IT IS BLUE!','NOW! GO!')}}
function emberTwo(){if(LV.phase>1)return;const z=Math.max(adam.pos.z+8,GOAL-16);phase(2,'FIND THE GAP, THEN SHOOT LOW!','WALL OF FIRE!');if(z<GOAL-10)gateAt(0,z,0,3.4,.9,2.4)}

Object.assign(COACH,{who:'LOOK AT THE GRASS: WHO HAS A SHADOW?',lamps:'A LAMP CHASES THE COPIES AWAY!',dark:'A SHADOW MOVES? DODGE!',poles:'RUN CLOSE WHEN IT IS BLUE!',stuck:'BE READY WHEN IT TURNS BLUE!',blue:'WAIT FOR BLUE!',gates:'SLOW DOWN AND LOOK FOR THE GAP!',heat:'3 DIFFERENT TRICKS!',firepass:'TAP PASS, THEN RUN THROUGH!',lasers:'STOP, WAIT, THEN RUN!',tricks:'NEVER THE SAME TRICK TWICE!',corners:'GREEN IS OPEN! RED IS CLOSED!',nox:'RUN AWAY WHEN THE RING TURNS YELLOW!',rex:'HOLD DODGE WHEN IT IS RED!',ember:'STAY AWAY FROM HER FIRE!',unit:'SWIPE DODGE FOR A NEW TRICK!'});

// ---------- the five attacks of a match ----------
const PSCENE={shadow:['who','lamps','dark'],magnet:['poles','stuck','blue'],fire:['gates','heat','firepass'],robots:['lasers','tricks','corners']};
const PMIX={solo:['breakaway','pair','slalom'],team:['team','onetwo','counter','seconds'],set:['freekick','penalty','corner','rebound','wing'],hunt:['steal','rondo']};
// two attacks that belong to the planet, two from the big mix, and the captain in the second half. Nothing from the match before, except him.
function planetOrder(was){const old=was.split(','),fresh=l=>{const q=l.filter(k=>!old.includes(k));return pickOf(q.length?q:l)},own=PSCENE[G.team],a=old.length>1?fresh(own):own[0],b=pickOf(own.filter(k=>k!==a&&(!old.includes(k)||own.filter(x=>x!==a&&!old.includes(x)).length===0))),fam=Object.keys(PMIX).sort(()=>Math.random()-.5).slice(0,2);if(!fam.includes('team')&&!fam.includes('set'))fam[0]='team';
 const mix=fam.map(k=>fresh(PMIX[k])),rest=[b,...mix].sort(()=>Math.random()-.5),o=[a,...rest];o.splice(3+(Math.random()*2|0),0,PCAP[G.team]);return o}
