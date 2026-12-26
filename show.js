// Captain showdowns: on some attacks the rival captain uses a super move, and Adam answers it with a swipe, fast taps, or a sharp eye.
const SHOW={ice:['FROST SLIDE','up',0x0a5ea8],shadow:['NIGHT SPLIT','who',0x3c1a80],magnet:['IRON PULL','mash',0x8a1420],fire:['BLAZE DASH','side',0xa83408],robots:['LASER SCAN','code',0x0a6a70],red:['POWER PUSH','mash',0x8a1420]};
const show={on:false,want:'',n:0,t:0,slot:1,tries:0,taps:0};
function showdown(){const d=SHOW[team.base||G.team]||SHOW.red;show.kind=d[1];show.tries=0;show.on=show.ready=false;G.short=!!G.seen['show-'+d[0]];G.ps=adam.pos.x>0?-1:1;adam.yaw=0;adam.pos.x=captain.pos.x;adam.pos.z=captain.pos.z-3.4;ball.position.set(adam.pos.x-.05,.18,adam.pos.z+.6);
 hideWorld();adam.o.visible=false;captain.o.visible=true;fx.back.material.uniforms.tc.value=hex(d[2]);G.slow=G.slowTo=1;pops();go('show');moveName(d[0]);Sound.roar();captain.face('fierce');camCut=true;saw('show-'+d[0])}
const sideX=()=>-Math.min(.72,cam.aspect-.55);            // arrows sit on the left, so the rival stays in view
function showPrompt(text,top='84%'){$('tap').textContent=text;$('tap').style.top=top;$('tap').style.left=['mash','who'].includes(show.kind)?'50%':50+sideX()*50/cam.aspect+'%';$('tap').hidden=false}
const ARROW={L:[-1,0],R:[1,0],U:[1,Math.PI/2]};
function showArrow(w){show.want=w;const[a,b]=ARROW[w];fx.arrow.visible=true;fx.arrow.scale.set(a*.72,.72,1);fx.arrow.rotation.z=b;fx.arrow.position.x=sideX()}
function showBegin(){show.on=true;show.t=0;show.n=0;show.taps=0;const k=show.kind,rnd=a=>a[Math.random()*a.length|0];
 if(k==='up'){showArrow('U');showPrompt('SWIPE UP!')}else if(k==='side'){showArrow(rnd(['L','R']));showPrompt('SWIPE!')}else if(k==='code'){show.code=[rnd(['L','R','U']),rnd(['L','R','U']),rnd(['L','R','U'])];showArrow(show.code[0]);showPrompt('1 / 3')}
 else if(k==='mash'){fx.ring.visible=true;fx.ring.position.x=0;fx.ring.material.uniforms.r.value=.95;showPrompt('TAP TAP TAP!','50%')}
 else{show.slot=Math.random()*3|0;show.from=[0,1,2].sort(()=>Math.random()-.5);showPrompt('')}}
const showLimit=()=>({up:2.4,side:2.2,code:4.6,mash:4.2,who:4.4})[show.kind]*(1+.2*G.help);
function showEnd(ok,msg){if(!show.on)return;show.on=false;fx.arrow.visible=fx.ring.visible=false;fx.arrow.rotation.z=0;$('tap').hidden=true;captain.ghosts?.forEach(g=>g.u.k.value=0);
 if(ok){captain.pos.x=adam.pos.x;adam.pos.z=Math.min(adam.pos.z,captain.pos.z-1.6);G.beaten=false;return duelWon(2)}
 if(!show.tries++){pop(msg||'AGAIN!',msg?'sad':'');Sound.warn();wait(650,()=>G.state==='show'&&showBegin())}else{adam.o.visible=true;captain.face('joy');lose(v3(-.5,0,-.6))}}
function showSwipe(w){if(G.state!=='show'||!show.on||!['up','side','code'].includes(show.kind)||show.t<.1)return;
 if(w!==show.want){pop('OTHER WAY!','sad');Sound.bonk();return}
 Sound.good();fx.spark(adam.pos.clone().setY(.8),14,0xffd21f,4,.22,.5);if(show.kind==='code'&&++show.n<3){showArrow(show.code[show.n]);showPrompt(show.n+1+' / 3');Sound.whoosh();return}showEnd(true)}
const slotX=i=>adam.pos.x+(1-i)*1.75;
function showTap(e){if(G.state!=='show')return false;if(!show.on){if(G.st>.25&&!show.tries&&!show.ready){G.st=9}return true}
 if(show.kind==='mash'){show.taps++;Sound.kick(.35);fx.spark(adam.pos.clone().setY(.7),6,0xffd21f,4,.2,.4);return true}
 if(show.kind==='who'&&show.t>1.15){const v=v3(),d=[0,1,2].map(i=>Math.abs((v.set(slotX(i),.8,captain.pos.z).project(cam).x*.5+.5)*innerWidth-e.clientX)),i=d.indexOf(Math.min(...d));i===show.slot?showEnd(true):showEnd(false,'NOT THAT ONE!');return true}return false}
MORE.show=function(dt,rdt){const u=G.st,c=captain.pos,p=adam.pos,cut=G.short?.75:1.35;
 if(world.group.visible===false){captain.yaw=Math.PI;captain.set(u<cut*.55?'ready':'charge');look(v3(c.x-.4,1.18,c.z-1.75+u*.12),v3(c.x-.05,1.12,c.z),38,99);captain.o.visible=true;if(Math.random()<.5)fx.spark(v3(c.x+(Math.random()-.5),Math.random()*1.4,c.z),1,0xffffff,1,.2,.5,1,1);
  if(u>cut){showWorld();adam.face('fierce');foes.forEach(f=>f.a.o.visible=false);camCut=true;show.ready=true;showBegin()}return}
 adam.phase+=dt*3;captain.phase+=dt*12;adam.set('ready');if(show.on)show.t+=rdt;const t=show.t,T=showLimit(),k=clamp(t/T),K=show.kind;G.slowTo=.5;p.z=c.z-3.4;
 if(K==='who'){captain.set('ready');const m=smooth(clamp(t/1.1)),X=i=>slotX(i),pos=j=>lerp(X(show.from[j]),X(j),m)+Math.sin(m*Math.PI)*(j-1)*.5;c.x=show.on?pos(show.slot):p.x;if(show.on&&t>1.1&&$('tap').textContent==='')showPrompt('WHO IS REAL?');
  const other=[0,1,2].filter(i=>i!==show.slot);captain.ghosts?.forEach((g,i)=>{g.u.k.value=show.on?1:0;g.m.visible=show.on;g.u.off.value.set(pos(other[i])-c.x,0,Math.sin(m*Math.PI)*(i?.6:-.6))});adam.o.visible=false;look(v3(p.x,1.35,p.z-.7),v3(p.x,.78,c.z),50,G.st<.05?99:9)}
 else if(K==='mash'){captain.set('hold');adam.set('sprint');const r=clamp(.95-show.taps*(.075+.012*G.help)+t*.045,.3,.98);fx.ring.material.uniforms.r.value=r;fx.ring.material.uniforms.ok.value=r<.42?1:0;p.z+=(1-r)*1.1;look(v3(p.x+4.9,1.5,c.z-1.7),v3(p.x,1.2,c.z-1.7),50,G.st<.05?99:6);if(show.on&&r<=.33)return showEnd(true)}
 else{const rush=0;if(K!=='code')p.z=c.z-3.4+k*1.3;captain.set(K==='up'?'slide':K==='code'?'charge':'sprint');if(K==='up')captain.pos.z=TUNE.captain;fx.arrow.position.x=sideX()+(show.want==='U'?0:ARROW[show.want][0])*((G.real*1.1)%1*.4-.2);fx.arrow.position.y=show.want==='U'?-.40+((G.real*1.1)%1)*.22:-.34;
  if(Math.random()<rdt*40)fx.spark(v3(c.x+(Math.random()-.5)*.8,.2+Math.random()*.8,c.z),1,K==='up'?0xc8f4ff:K==='side'?0xff9a2a:0x50ffe8,2,.26,.5,1,1);look(v3(p.x+1.9,1.7,p.z-2.9),v3(p.x-.1,.9,c.z-rush),50,G.st<.05?99:6)}
 ball.position.set(p.x-.05,.18,p.z+.55);if(show.on&&t>T)showEnd(false)};

// ---------- goal replay: every shot is recorded, and the best goal of a won match is shown again ----------
const REC=300,mkRec=()=>({n:0,time:0,t:new Float32Array(REC),f:[]});let rec=mkRec(),best=mkRec(),rp=null;
function recStart(){rec.n=0;rec.time=0;rec.done=false}
const bonesOf=a=>a.c.meshes.body.skeleton.bones,sizeOf=a=>13+bonesOf(a).length*7;
function grab(a,F,o){F.set([a.pos.x,a.pos.y,a.pos.z,a.o.rotation.y,...a.c.root.position.toArray(),a.c.root.quaternion.x,a.c.root.quaternion.y,a.c.root.quaternion.z,a.c.root.quaternion.w,a.c.u.face.value,a.c.u.power.value],o);o+=13;for(const b of bonesOf(a)){F[o++]=b.position.x;F[o++]=b.position.y;F[o++]=b.position.z;F[o++]=b.quaternion.x;F[o++]=b.quaternion.y;F[o++]=b.quaternion.z;F[o++]=b.quaternion.w}return o}
function put(a,A,B,k,o){const m=i=>A[o+i]+(B[o+i]-A[o+i])*k,q=(Q,i)=>{const s=A[o+i]*B[o+i]+A[o+i+1]*B[o+i+1]+A[o+i+2]*B[o+i+2]+A[o+i+3]*B[o+i+3]<0?-1:1;const h=j=>A[o+i+j]*(1-k)+s*B[o+i+j]*k;Q.set(h(0),h(1),h(2),h(3)).normalize()};
 a.pos.set(m(0),m(1),m(2));a.o.rotation.y=A[o+3];a.c.root.position.set(m(4),m(5),m(6));q(a.c.root.quaternion,7);a.c.u.face.value=A[o+11];a.c.u.power.value=A[o+12];o+=13;for(const b of bonesOf(a)){b.position.set(m(0),m(1),m(2));q(b.quaternion,3);o+=7}return o}
const RECS=['strike','drawn','flight','clash','burst','comet','bend','home','dragon','cross','volley'];
function recTick(dt){if(G.mode==='training'||rec.done)return;const s=G.state,end=s==='goal'&&G.st<.8;if(!(RECS.includes(s)||s==='live'&&(LV?.shot||LV?.kick)||s==='cutin'&&G.sub||end)){if(s==='goal'&&rec.n>10){rec.done=true;const v=(G.wild&&G.line?3.2:G.volley?2.6:G.bolt?3:1)+G.results.length*.1;if(!G.best||v>=G.best){G.best=v;[rec,best]=[best,rec];best.trail=G.lastTrail;best.bolt=G.bolt;best.cols=fx.cols.map(u=>u.value);best.turn=G.turn;best.end=best.time;rec.done=true}}return}
 rec.time+=dt;if(rec.n>=REC||rec.n&&rec.time-rec.t[rec.n-1]<.007)return;const L=6+sizeOf(adam)+sizeOf(keeper);let F=rec.f[rec.n];if(!F||F.length!==L)F=rec.f[rec.n]=new Float32Array(L);F.set([ball.position.x,ball.position.y,ball.position.z],0);F[3]=end?1:0;grab(keeper,F,grab(adam,F,6));rec.t[rec.n++]=rec.time}
function startReplay(then){rp={t:0,i:0,then,s:best.trail};begin(false);go('replay');pops();$('replay').hidden=false;fx.trail=0;fx.trailCol(...best.cols);camCut=true;Sound.whoosh();world.score(0,0,'REPLAY')}
function endReplay(){const f=rp?.then;rp=null;$('replay').hidden=true;fx.orb.visible=false;fx.trail=0;f?.()}
MORE.replay=function(dt,rdt){if(!rp)return;foes.forEach(f=>f.a.o.visible=false);captain.o.visible=false;G.slowTo=1;const hit=best.f[rp.i]?.[3];rp.t+=rdt*(hit?.4:.62);while(rp.i<best.n-2&&best.t[rp.i+1]<rp.t)rp.i++;const A=best.f[rp.i],B=best.f[rp.i+1];rp.k=clamp((rp.t-best.t[rp.i])/Math.max(1e-4,best.t[rp.i+1]-best.t[rp.i]));
 if(B[2]<A[2]-2||Math.abs(B[0]-A[0])>4)rp.k=0;ball.position.set(lerp(A[0],B[0],rp.k),lerp(A[1],B[1],rp.k),lerp(A[2],B[2],rp.k));roll(rdt*14,v3(0,0,1));if(rp.t>.1)fx.trail=rp.s||1;fx.orb.visible=!!best.bolt&&!hit;fx.orb.material.uniforms.k.value=1;fx.orb.position.copy(ball.position);fx.orb.scale.setScalar(.36);if(hit&&!rp.hit){rp.hit=1;Sound.cheer(.8);fx.boom(ball.position.clone(),1.8,0xbaff37);world.ripple.value.set(ball.position.x,ball.position.y,0,0)}
 const b=ball.position;look(v3((best.f[best.n-1][0]>0?-1:1)*2.6,1.75,GOAL+3.6),v3(b.x*.55,1.15,Math.min(b.z,GOAL-2.5)),52,camCut?99:6);if(rp.t>=best.end)endReplay()};
function replayApply(){if(G.state!=='replay'||!rp)return;const A=best.f[rp.i],B=best.f[rp.i+1];put(keeper,A,B,rp.k,put(adam,A,B,rp.k,6))}
