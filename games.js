// THE SMALL GAMES: Turbo Chase, Goalkeeper Hero and Freestyle. Adam does something else than attack and shoot.
// They are bonus rounds between the matches of a cup, and they can be played again from GAMES on the title screen. Nobody can lose one: finishing always gives a star.
const MINI={
 chase:{name:'TURBO CHASE',c:'#1f9d58',low:1,unit:'s',icon:'<path d="M14 62a34 30 0 0166 0z" fill="#baff37"/><path d="M30 60l8-18h18l8 18M38 42l-6-8M56 42l6-8" fill="none" stroke="#04102b" stroke-width="5"/><circle cx="88" cy="52" r="10" fill="#ffe0a0"/><circle cx="91" cy="50" r="3" fill="#04102b"/><circle cx="28" cy="72" r="11" fill="#e3202c"/><circle cx="66" cy="72" r="11" fill="#e3202c"/>'},
 keeper:{name:'GOALKEEPER HERO',c:'#c8641a',unit:'',icon:'<path d="M26 88V56L14 40q-3-8 5-9l11 12V17q6-8 12 0v20-24q6-8 12 0v24-20q6-7 12 0v24-13q6-6 11 1v35L68 88z" fill="#fff"/><path d="M27 74h42" stroke="#0b63d8" stroke-width="10"/>'},
 free:{name:'FREESTYLE',c:'#8a2ad0',unit:'',icon:'<circle cx="50" cy="24" r="17" fill="#fff"/><path d="M50 14l9 7-3 11H44l-3-11z" fill="#04102b"/><path d="M14 80q10-34 30-34M86 80q-10-34-30-34" fill="none" stroke="#ffd21f" stroke-width="9" stroke-linecap="round"/><path d="M34 66v18a7 6 0 11-6-6M34 66l30-6v18a7 6 0 11-6-6" fill="none" stroke="#fff" stroke-width="6"/>'}};
const MINIS=Object.keys(MINI);let MG=null;my.mg=my.mg||{};my.mt=my.mt||0;
Object.assign(Sound.SONGS,{chase:{k:247,b:152,c:[[0,4,7],[5,9,12],[0,4,7],[7,11,14]],m:[12,,16,12,19,,16,,17,,14,17,21,,19,,12,,16,12,19,,24,,23,21,19,17,14,,11,]},
 keeper:{k:196,b:124,c:[[0,3,7],[-4,0,3],[-2,2,5],[0,3,7]],m:[12,,,12,15,,,,17,,15,,14,,,,12,,,12,19,,,,17,15,14,,12,,,]}});

// ---------- screens ----------
function games(){G.tale=null;G.bonus=false;wear(0);G.rule=null;G.daily=false;G.mode='training';G.results=[];useTeam('red');begin(true);screens('games');pops();go('games');camCut=true;Sound.play('title');
 $('cards').innerHTML=MINIS.map(id=>{const g=MINI[id],b=my.mg[id];return `<button data-mini="${id}" style="--c:${g.c}"><svg viewBox="0 0 100 100">${g.icon}</svg><b>${g.name}</b><em>${stars(b?b.s:0)}</em><small>${b?'BEST: '+b.b+g.unit:'NEW!'}</small></button>`}).join('')}
MORE.games=function(){foes.forEach(f=>f.a.o.visible=false);captain.o.visible=keeper.o.visible=false;adam.pos.set(0,0,1);adam.yaw=0;adam.set('hero');adam.face(G.real%4>3.86?'blink':'grin');ball.position.set(-.37,.18,1.19);look(v3(Math.sin(G.real*.4)*.2,1.2,6.4),v3(0,.30,1),40,99)};
function miniPlay(id,bonus=false){Sound.start();G.tale=null;G.bonus=false;wear(0);G.rule=G.nextRule=null;G.daily=false;G.mode='mini';G.results=[];G.energy=0;useTeam('red');begin(true);screens('mini');pops();hush();
 MG={id,bonus,t:0,st:'ready',n:0,back:G.go};$('mscore').innerHTML='';$('mdots').innerHTML='';$('mkeys').innerHTML='';$('mtip').textContent='';$('mbar').hidden=true;$('mini').className=id;go('mini');camCut=true;GAMES_[id].start();pop(MINI[id].name+'!','ice')}
function miniQuit(){const b=MG?.bonus;b?map():games()}
function miniOff(){if(!MG)return;const g=GAMES_[MG.id];MG=null;g.off?.();miniSongStop();world.group.visible=true;adam.shade.position.y=.012;for(const k in miniCast)miniCast[k].o.visible=false;miniMark.forEach(m=>m.visible=false);miniBalls.forEach(b=>b.visible=false);fx.trail=0}
MORE.mini=function(dt,rdt){if(!MG)return;for(const p of people)if(p!==adam)p.o.visible=false;if(mate)mate.o.visible=false;MG.t+=dt;MG.now=[];GAMES_[MG.id].tick(dt,rdt);for(const k in miniCast)miniCast[k].o.visible=false;for(const a of MG?.now||[]){a.o.visible=true;a.update(dt,G.t,cam)}};
const mtip=t=>{if($('mtip').textContent!==tr(t))$('mtip').textContent=t};
const mdots=(l,n)=>$('mdots').innerHTML=Array.from({length:n},(_,i)=>`<i class="${l[i]==null?(i===l.length?'now':''):l[i]?'yes':'no'}"></i>`).join('');
// the end of a small game: stars, best result, and on with the cup
function miniEnd(s,score,word){const id=MG.id,g=MINI[id],was=my.mg[id],had=totalStars(),best=!was||(g.low?score<was.b:score>was.b);s=clamp(s,1,3);my.mg[id]={s:Math.max(s,was?.s||0),b:best?score:was.b,n:(was?.n||0)+1};keep();G.stars['g-'+id]=my.mg[id].s;localStorage.setItem('acs-stars',JSON.stringify(G.stars));
 const item=newLoot(had,totalStars());if(item)localStorage.setItem('acs-new',1);miniSongStop();MG.st='over';MG.won=s;go('miniend');camCut=true;pops();GAMES_[id].over?.();G.wonMini=1;
 const r=$('result');r.classList.remove('last');r.querySelector('h2').textContent=word;$('rs').innerHTML=stars(s);const p=$('prize');p.hidden=false;p.innerHTML=item?`<svg viewBox="0 0 100 100" style="background:#26406f;padding:8px">${ICONS[item[0]](item[1])}</svg><span>NEW IN THE LOCKER<b>${item[1][1]} ${LNAME[item[0]]}</b></span>`:`<svg viewBox="0 0 100 100" style="background:${g.c};padding:9px">${g.icon}</svg><span>${best&&was?'NEW RECORD!':g.name}<b>${score}${g.unit}</b></span>`;
 $('more').hidden=false;$('more').textContent=MG.bonus?'NEXT':'AGAIN';screens('result');Sound.play('champion');Sound.goal();fx.conf.visible=true;fx.conf.material.uniforms.o.value.set(adam.pos.x,0,adam.pos.z+1)}
function miniMore(){const b=MG?.bonus,id=MG?.id,to=MG?.back;if(!id)return;b?play('match',to||nextTeam()):miniPlay(id)}
MORE.miniend=function(dt){if(!MG)return;for(const p of people)if(p!==adam)p.o.visible=false;if(mate)mate.o.visible=false;const p=adam.pos;p.y=0;adam.shade.position.y=.012;adam.upright();adam.yaw=0;adam.ease=14;adam.set('cheer');adam.face('joy');MG.now=[];GAMES_[MG.id].party?.(dt);look(v3(p.x-.8+Math.sin(G.real*.5)*.25,1.1,p.z+5.1),v3(p.x-.8,.95,p.z),40,99);for(const k in miniCast)miniCast[k].o.visible=false;for(const a of MG.now){a.o.visible=true;a.update(dt,G.t,cam)}};
// after a cup match that was won, NEXT opens a small game first; a different one each time
function bonusSet(won,last,day){G.bonus=!!won&&!last&&!day&&!G.tale&&G.mode==='match'&&cupList().includes(G.team);if(G.bonus)$('more').textContent='BONUS!'}
function bonusGo(){G.bonus=false;miniPlay(MINIS[my.mt++%3],true);keep()}

// people of the small games: friends in their shirts, captains in their own kit
const miniCast={},miniMark=[],miniBalls=[];
function miniActor(id){return miniCast[id]??=(()=>{let a;if(ME.friends[id])a=person(id,ME.friends[id]);else{const T=TEAMS[id];a=new Actor(makeToon(captainModel(id)||G.models.spiky,rivalKit({...T.kit,id:id+'cap',captain:1,...T.captain})));a.c.meshes.body.renderOrder=a.c.meshes.line.renderOrder=3}a.o.visible=false;S.add(a.o);return a})()}
function miniRing(i,col){let m=miniMark[i];if(!m){m=miniMark[i]=new THREE.Mesh(new THREE.RingGeometry(.80,1,40),new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,depthTest:false,depthWrite:false}));m.renderOrder=32;m.visible=false;S.add(m)}m.material.color.copy(hex(col));m.visible=true;return m}
function miniBall(i){let b=miniBalls[i];if(!b){b=miniBalls[i]=makeBall();b.children.forEach(m=>m.renderOrder=6);S.add(b)}b.visible=true;return b}
// fingers: the whole screen is the pad; each game says what a press, a drag and a key mean
const mev={id:null,x:0,y:0};
addEventListener('keydown',e=>{if(!MG||G.state!=='mini'||e.repeat)return;const k={ArrowLeft:'L',ArrowRight:'R',ArrowUp:'U',Space:'U',ArrowDown:'D',KeyA:'L',KeyD:'R',KeyW:'U',KeyS:'D'}[e.code];if(k)GAMES_[MG.id].key(k,true)});
const mkeys=l=>$('mkeys').innerHTML=l.map(([k,w,c])=>`<button data-k="${k}" class="mk${k}" style="--c:${c}">${w}</button>`).join('');
const mhint=(k,on)=>$('mkeys').querySelector('.mk'+k)?.classList.toggle('hint',!!on);

const GAMES_={};
// ====================================================================================================
// 1. TURBO CHASE: the toy tortoise has stolen the ball. Run after him, jump, slide, and catch him three times.
// ====================================================================================================
const ROAD=4.4,SEG=64;let TK=null;
const THEMES=[{sky:[0x3aa4ea,0xc8f0ff,0xfff2a0],road:[0xe8c88a,0xdab876],side:0x58a53c},{sky:[0x5a3c9c,0xffb26a,0xffe9a0],road:[0xc8a27a,0xb8906a],side:0x9a6a4a},{sky:null,road:[0x5a3ad0,0x3a7ae8],side:0}];
function makeTrack(){const g=new THREE.Group();S.add(g);TK={g,themes:[],pool:{},rows:[]};
 const u=TK.u={a:{value:hex(0)},b:{value:hex(0)},s:{value:hex(0)},sp:{value:0},t:world.T};
 const road=TK.road=new THREE.Mesh(new THREE.PlaneGeometry(420,420).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:true,vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`varying vec3 w;uniform vec3 a,b,s;uniform float sp,t;void main(){float x=abs(w.x);vec3 c=mix(a,b,step(.5,fract(w.z/8.)));if(sp>.5){if(x>4.9)discard;float h=fract((w.x+4.4)/8.8+w.z*.012);c=.52+.42*cos(6.283*(h+vec3(0.,.33,.67)));c=mix(c,c*.78,step(.5,fract(w.z/8.)));}
   c=mix(c,vec3(1.),step(abs(x-4.6),.12));if(x>4.9)c=mix(s,s*1.12,step(.5,fract(w.z/8.)));float d=smoothstep(.08,.04,min(abs(x-1.45),9.))*step(.5,fract(w.z*.25));c=mix(c,mix(c,vec3(1.),.6),d*step(x,4.4));gl_FragColor=vec4(c,1.);}`}));road.renderOrder=-4;road.frustumCulled=false;g.add(road);
 for(let k=0;k<3;k++){const T=new THREE.Group(),segs=[];const th=THEMES[k];if(th.sky)T.add(daySky(...th.sky));else T.add(spaceSky());const one=[parkSeg,souqSeg,spaceSeg][k]();for(let i=0;i<4;i++){const s=i?one.clone():one;T.add(s);segs.push(s)}T.visible=false;g.add(T);TK.themes.push({T,segs})}
 TK.turbo=makeTurbo();g.add(TK.turbo.g);
 const K=inkMat(.03),P=(n,k,f)=>TK.pool[n]=Array.from({length:k},()=>{const q=new THREE.Group();f(q);q.visible=false;g.add(q);return q});
 const yel=toonMat(0xffd82a),red=toonMat(0xe3202c),wh=toonMat(0xffffff),wood=toonMat(0xb87a3a),grey=toonMat(0x8a96aa),blu=toonMat(0x2a8af0),gr=toonMat(0x2f9a4a),pk=toonMat(0xff5ab0);
 const peel=[];for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;peel.push([new THREE.CapsuleGeometry(.085,.42,3,8),Math.sin(a)*.24,.13,Math.cos(a)*.24,Math.PI/2-.35,a,0])}peel.push([new THREE.CapsuleGeometry(.10,.26,3,8),0,.30,0]);const pg=join(peel.map(([q,x,y,z,rx=0,ry=0])=>[q.clone().applyMatrix4(new THREE.Matrix4().makeRotationX(rx)).applyMatrix4(new THREE.Matrix4().makeRotationY(ry)),x,y,z])),tip=new THREE.SphereGeometry(.07,8,6);
 P('ban',9,q=>{solid(q,pg,yel,K);solid(q,tip,wood,K,0,.52,0);q.scale.setScalar(1.35)});
 const pole=join(both_(s=>[[new THREE.CylinderGeometry(.09,.11,.95,8),s*ROAD,.47,0]])),bar1=join([0,2,4,6].map(i=>[box(1.1,.24,.14),-ROAD+.55+i*1.1,.62,0])),bar2=join([1,3,5,7].map(i=>[box(1.1,.24,.14),-ROAD+.55+i*1.1,.62,0]));
 P('hur',4,q=>{solid(q,pole,grey,K);solid(q,bar1,red,K);solid(q,bar2,wh,K)});
 const hp=join(both_(s=>[[new THREE.CylinderGeometry(.13,.15,3.0,8),s*(ROAD+.1),1.5,0]])),hb=join([0,2,4,6].map(i=>[box(1.1,1.25,.16),-ROAD+.55+i*1.1,1.92,0])),hc=join([1,3,5,7].map(i=>[box(1.1,1.25,.16),-ROAD+.55+i*1.1,1.92,0]));
 P('bar',4,q=>{solid(q,hp,grey,K);solid(q,hb,pk,K);solid(q,hc,yel,K)});
 const cr=join([[box(1.5,.95,1.1),0,.48,0],[box(1.2,.8,1.0),.08,1.36,0]]),slats=join([.25,.7,1.2,1.52].map((y,i)=>[box(i>1?1.24:1.54,.09,i>1?1.04:1.14),i>1?.08:0,y,0])),fr=join([[-.3,1.86,.1],[.12,1.9,-.1],[.45,1.85,.15],[.1,2.1,.05]].map(([x,y,z])=>[ball_(.21,10,8),x,y,z]));
 P('cra',7,q=>{solid(q,cr,wood,K);solid(q,slats,toonMat(0x8a5a2a),inkMat(.012));solid(q,fr,toonMat(0xff8a1a),K)});
 const jet=join(Array.from({length:14},(_,i)=>{const a=i*2.4;return[ball_(.17-.004*i,8,6),Math.sin(a)*(.12+i*.045),.35+i*.155,Math.cos(a)*(.12+i*.045)]}));
 P('spr',5,q=>{solid(q,join([[new THREE.CylinderGeometry(.30,.36,.22,12),0,.11,0],[new THREE.CylinderGeometry(.10,.12,.3,8),0,.3,0]]),gr,K);q.jet=solid(q,jet,toonMat(0x8ae0ff),inkMat(.02,0x1c6ab8))});
 const mel=ball_(.52,16,12),ms=join(Array.from({length:7},(_,i)=>[new THREE.TorusGeometry(.525,.035,5,24),0,0,0,0,i*Math.PI/7,0]));
 P('mel',4,q=>{q.r=new THREE.Group();q.r.position.y=.52;solid(q.r,mel,gr,K);solid(q.r,ms,toonMat(0x9ae04a),inkMat(.001));q.add(q.r)});
 const sg=starShape();P('star',16,q=>{solid(q,sg,yel,K);q.scale.setScalar(.75)});
 const pt=TK.portal=new THREE.Group();solid(pt,new THREE.TorusGeometry(4.6,.42,12,48),toonMat(0xffd21f),inkMat(.06));const disc=new THREE.Mesh(new THREE.CircleGeometry(4.5,48),new THREE.ShaderMaterial({uniforms:{t:world.T},side:THREE.DoubleSide,vertexShader:'varying vec2 u;void main(){u=position.xy/4.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float r=length(u),a=atan(u.y,u.x);float s=.5+.5*sin(a*4.+r*11.-t*3.);gl_FragColor=vec4(mix(mix(vec3(.10,.30,.95),vec3(.35,.80,1.),step(.5,s)),vec3(1.),smoothstep(.22,.05,r)),1.);}'}));disc.renderOrder=6;pt.add(disc);pt.position.y=2.6;pt.visible=false;g.add(pt)}
function spaceSky(){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.SphereGeometry(390,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:`varying vec3 d;${HASH}void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.30,.10,.52),vec3(.03,.03,.16),smoothstep(-.35,.5,n.y));c+=vec3(.05,.22,.40)*smoothstep(.3,.95,sin(n.x*5.+sin(n.y*7.)*1.4)*sin(n.y*6.-n.x*3.+1.));vec2 g=vec2(atan(n.x,n.z)*36.,n.y*40.),id=floor(g),f=fract(g)-.5;float r=hash(id);if(r>.80)c+=vec3(.9,.95,1.)*smoothstep((r-.8)*1.1,0.,length(f));
  vec3 a=normalize(vec3(-.42,.30,1.)),o=n-a;float l=length(o);if(l<.20)c=mix(vec3(1.,.55,.30),vec3(1.,.80,.45),step(0.,sin(o.y*60.)));vec2 e=vec2(o.x*.94+o.y*.34,(o.y*.94-o.x*.34)*4.2);float R=length(e);if(R>.26&&R<.38&&!(l<.20&&e.y>0.))c=vec3(.95,.85,1.);
  vec3 b=normalize(vec3(.60,.34,1.));if(length(n-b)<.09)c=mix(vec3(.35,.90,.75),vec3(.15,.60,.65),step(.02,(n-b).x));gl_FragColor=vec4(c,1.);}`}));m.renderOrder=-9;m.frustumCulled=false;g.add(m);return g}
function parkSeg(){const g=new THREE.Group(),K=inkMat(.03);trees(g,both_(s=>[4,20,36,52].map((z,i)=>[s*(9.5+(i*5+s*2)%4),z+(s>0?5:0),.8+.12*(i%3)])));
 solid(g,join(both_(s=>line_(1,63,2).map(z=>[box(.16,.95,.30),s*5.6,.47,z]))),toonMat(0xffffff),K,0,0,0,0,0,0,-2);solid(g,join(both_(s=>[.35,.72].map(y=>[box(.10,.13,SEG),s*5.6,y,SEG/2]))),toonMat(0xffffff),inkMat(.02),0,0,0,0,0,0,-2);
 [0xff5a7a,0xffd21f,0x9a5aff].forEach((c,i)=>solid(g,join(both_(s=>line_(2+i*2,62,6).map(z=>[ball_(.22,8,6),s*(6.5+(z*7%10)/9),.32,z]))),toonMat(c),inkMat(.02),0,0,0,0,0,0,-2));return g}
function souqSeg(){const g=new THREE.Group(),K=inkMat(.04),Z=[6,17,28,39,50,61];solid(g,join(both_(s=>Z.map(z=>[box(1.8,1.0,5),s*6.8,.5,z]))),toonMat(0x9a6234),K,0,0,0,0,0,0,-2);solid(g,join(both_(s=>Z.flatMap(z=>[-2.4,2.4].map(d=>[box(.14,3.1,.14),s*5.9,1.55,z+d])))),toonMat(0x6a4020),inkMat(.02),0,0,0,0,0,0,-2);
 for(const o of[0,1])solid(g,join(both_(s=>Z.flatMap(z=>[0,1,2].map(i=>[box(2.7,.12,.88),s*6.9,3.25,z-2.2+(i*2+o)*.88,0,0,s*.22])))),toonMat(o?0xffffff:0xe0402c),inkMat(.02),0,0,0,0,0,0,-2);
 [0xff8a1a,0xe3202c,0x6ac83a,0xffd21f].forEach((c,k)=>solid(g,join(both_(s=>Z.flatMap((z,i)=>[0,1,2,3,4].map(j=>[ball_(.24,8,6),s*(6.3+(j%2)*.42),1.16,z-2+((i+k)%4)*1.12+(j>>1)*.42])))),toonMat(c),inkMat(.02),0,0,0,0,0,0,-2));
 [0xe8c090,0xd8a878,0xf0d8b0].forEach((c,k)=>solid(g,join(both_(s=>[0,1].map(i=>[box(6,7+((k*3+i*2+(s>0?1:0))%4)*1.6,10.2),s*13.5,3.5,5.3+(k+i*3)*10.66]))),toonMat(c),K,0,0,0,0,0,0,-3));solid(g,join(both_(s=>line_(2,62,4).flatMap(z=>[2.2,4.8].map(y=>[box(.12,1.2,1.0),s*10.46,y+1,z])))),toonMat(0x3a6a9a),inkMat(.03),0,0,0,0,0,0,-2);
 solid(g,join(line_(8,60,13).flatMap(z=>line_(-5,5,1.25).map(x=>[ball_(.17,8,6),x,4.5-Math.cos(x*.3)*.7,z]))),toonMat(0xffe070),inkMat(.02),0,0,0,0,0,0,-2);return g}
function spaceSeg(){const g=new THREE.Group(),K=inkMat(.06);const cone=(r,h)=>new THREE.ConeGeometry(r,h,6);[[0x6a4ae0,0],[0x18b8c8,1],[0xff5ab0,2]].forEach(([c,k])=>solid(g,join(both_(s=>[0,1,2].map(i=>{const z=4+(i*3+k)*7+(s>0?3:0),x=s*(8+(i*5+k*3)%7),y=-1+(i*7+k*5)%4;return[cone(1.1+.3*(i%2),2.6),x,y+1.2,z]}))),toonMat(c),K,0,0,0,0,0,0,-2));
 solid(g,join(both_(s=>[0,1,2,3,4].map(i=>[ball_(1.2+.5*(i%3),9,6),s*(9+(i*4)%8),-1.6+(i*3)%4,8+i*12]))),toonMat(0x39406a),K,0,0,0,0,0,0,-3);solid(g,new THREE.TorusGeometry(6.6,.22,8,40),toonMat(0x40ffe8),K,0,1.6,32,0,0,0,-2);return g}
// a toy tortoise on wheels, with a wind-up key and two rockets
function makeTurbo(){const g=new THREE.Group(),b=new THREE.Group(),K=inkMat(.022),skin=toonMat(0xf4d68c),shell=toonMat(0x27a856),spot=toonMat(0x7fe06a),red=toonMat(0xe3202c),yel=toonMat(0xffc928),wh=toonMat(0xffffff),bk=toonMat(0x0a0a12),grey=toonMat(0xb8c4d4);g.add(b);
 solid(b,new THREE.SphereGeometry(.56,22,12,0,Math.PI*2,0,Math.PI/2).scale(1,.86,1.16),shell,K,0,.34,0);solid(b,new THREE.CylinderGeometry(.60,.60,.13,26).scale(1,1,1.16),skin,K,0,.31,0);
 const hexa=[[0,.80,0,0,0]];for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;hexa.push([Math.sin(a)*.40,.62,Math.cos(a)*.46,Math.cos(a)*.75,-Math.sin(a)*.75])}solid(b,join(hexa.map(([x,y,z,rx,rz])=>[new THREE.CylinderGeometry(.13,.16,.06,6),x,y,z,rx,0,rz])),spot,inkMat(.012));
 const wheels=[];for(const s of[-1,1])for(const z of[-.42,.42]){const w=new THREE.Group();w.position.set(s*.56,.20,z);solid(w,new THREE.CylinderGeometry(.20,.20,.13,18).rotateZ(Math.PI/2),red,K);solid(w,join([[box(.15,.26,.05),0,0,0],[box(.15,.05,.26),0,0,0]]),yel,inkMat(.008));b.add(w);wheels.push(w)}
 const h=new THREE.Group();h.position.set(0,.46,.66);solid(b,new THREE.CapsuleGeometry(.11,.26,4,10).rotateX(1.0),skin,K,0,.42,.60);solid(h,new THREE.SphereGeometry(.25,18,14).scale(1,.94,1.05),skin,K,0,.16,.14);for(const s of[-1,1]){solid(h,ball_(.095,12,9),wh,inkMat(.014),s*.12,.26,.32);solid(h,ball_(.045,8,6),bk,inkMat(.001),s*.12,.27,.405);solid(h,box(.15,.035,.05),bk,inkMat(.001),s*.12,.385,.34,0,0,-s*.35)}
 const smile=solid(h,new THREE.TorusGeometry(.10,.018,6,14,Math.PI),bk,inkMat(.001),0,.13,.375,.1,0,Math.PI),tongue=solid(h,new THREE.CapsuleGeometry(.05,.10,4,8),toonMat(0xff5a7a),inkMat(.012),0,.02,.42,1.1);b.add(h);
 const key=new THREE.Group();key.position.set(0,.55,-.66);solid(key,join([[new THREE.CylinderGeometry(.03,.03,.24,8).rotateX(Math.PI/2),0,0,.05],[new THREE.TorusGeometry(.09,.035,7,16),-.10,0,-.08],[new THREE.TorusGeometry(.09,.035,7,16),.10,0,-.08]]),yel,K);b.add(key);
 const fl=[],fm=new THREE.MeshBasicMaterial({color:hex(0xffb020)}),f2=new THREE.MeshBasicMaterial({color:hex(0xfff2a0)});for(const s of[-1,1]){solid(b,join([[new THREE.CylinderGeometry(.11,.13,.52,12).rotateX(Math.PI/2),s*.66,.50,-.12],[new THREE.ConeGeometry(.11,.2,12).rotateX(Math.PI/2),s*.66,.50,.24]]),grey,K);const f=new THREE.Group();f.position.set(s*.66,.50,-.38);const c=new THREE.ConeGeometry(.12,.6,10).rotateX(-Math.PI/2).translate(0,0,-.3),x=new THREE.Mesh(c,fm),y=new THREE.Mesh(c,f2);y.scale.set(.5,.5,.62);x.renderOrder=7;y.renderOrder=8;f.add(x,y);b.add(f);fl.push(f)}
 const sh=new THREE.Mesh(Actor.disc,Actor.dark);sh.scale.setScalar(2);sh.position.y=.02;sh.renderOrder=2;g.add(sh);g.scale.setScalar(1.45);return {g,b,h,key,wheels,fl,tongue,smile,sh,look:0,y:0,vy:0,x:0}}
const chItem=(n,x,z,o={})=>{const q=TK.pool[n].find(q=>!q.visible);if(!q)return null;q.visible=true;q.position.set(x,n==='star'?1:0,z);q.rotation.set(0,0,0);return {n,x,z,q,...o}};
const TRACK3=[-2.8,0,2.8];
GAMES_.chase={
 start(){if(!TK)makeTrack();TK.g.visible=true;Object.assign(MG,{st:'ready',z:0,gap:13,ph:0,tx:0,y:0,vy:0,sl:0,hit:0,safe:0,v:0,next:34,stars:0,hits:0,row:0,last:'',clock:0});this.clear();this.theme(0);adam.pos.set(0,0,0);TK.turbo.x=0;TK.turbo.g.rotation.y=0;TK.turbo.look=0;TK.turbo.y=TK.turbo.vy=0;TK.portal.visible=false;mkeys([['D','SLIDE','#0b63d8'],['U','JUMP','#baff37']]);mdots([],3);$('mscore').innerHTML='<b>0</b><u class="on">★</u>';Sound.play('chase');mtip('TURBO HAS YOUR BALL!')},
 off(){if(TK){this.clear();TK.g.visible=false}adam.upright();adam.pos.y=0},
 clear(){for(const k in TK.pool)TK.pool[k].forEach(q=>q.visible=false);TK.rows=[]},
 theme(k){TK.k=k;TK.themes.forEach((t,i)=>t.T.visible=i===k);const t=THEMES[k];TK.u.a.value=hex(t.road[0]);TK.u.b.value=hex(t.road[1]);TK.u.s.value=hex(t.side);TK.u.sp.value=k===2?1:0},
 // one row of things on the road; Turbo always takes the free way, so the way he goes is the way to go
 row(){const M=MG,z=M.next,kinds=[['ban','hur','spr'],['ban','hur','cra','mel','bar'],['bar','hur','cra','spr','mel','ban']][M.ph];let n;do n=pickOf(kinds);while(n===M.last);if(M.row===0)n='ban';if(M.row===1&&M.ph===0)n='hur';if(M.row===1&&M.ph===1)n='bar';M.last=n;M.row++;
  const free=pickOf(TRACK3),shut=TRACK3.filter(x=>x!==free),two=!easy||M.ph>1||Math.random()<.4,it=[];if(n==='hur'||n==='bar')it.push(chItem(n,0,z));else(two?shut:[pickOf(shut)]).forEach((x,i)=>it.push(chItem(n,x,z+(n==='mel'?i*2.5:0),n==='mel'?{v:3.4}:{})));
  const full=n==='hur'||n==='bar',sx=full?pickOf(TRACK3):free;for(let i=0;i<4;i++)it.push(chItem('star',sx,z+(full?4.2+i*1.5:-2.2+i*1.5)));TK.rows.push({n,z,free:sx,it:it.filter(Boolean)});M.next+=(easy?17:14.5)-M.ph*.6},
 key(k,real){const M=MG;if(M.st==='can'&&k!=='L'&&k!=='R')return this.grab();if(k==='L'||k==='R')return;if(M.st!=='run'||M.hit>0)return;if(k==='U'&&M.y<=0&&!M.sl){M.vy=6.6;M.y=.01;Sound.jump();mhint('U',0)}if(k==='D'&&!M.sl){if(M.y>0)M.vy=-9;M.sl=.80;Sound.slide();mhint('D',0)}},
 down(x,y){MG.x0=MG.tx;if(MG.st==='can')this.grab()},
 move(dx,dy){const M=MG;M.tx=clamp(M.x0-dx*8.4/Math.min(innerWidth*.42,460),-ROAD+.7,ROAD-.7);if(!mev.used&&Math.abs(dy)>46&&Math.abs(dy)>Math.abs(dx)*1.2){mev.used=1;this.key(dy<0?'U':'D')}},
 bump(o){const M=MG;if(M.safe>0)return;M.hit=.8;M.safe=1.5;M.hits++;M.gap=Math.min(15,M.gap+(easy?1.6:1.9));M.sl=0;Sound.bonk();adam.face('shock');fx.boom(adam.pos.clone().setY(1),1.6,0xffd21f);pop({ban:'WHOOPS!',spr:'SPLASH!',mel:'SPLAT!'}[o.n]||'BONK!','sad');TK.turbo.laugh=1.6;if(o.n==='spr')fx.spark(adam.pos.clone().setY(1),30,0x8ae0ff,4,.3,.8);if(o.n==='mel'){o.q.visible=false;fx.spark(adam.pos.clone().setY(.6),30,0xff4a5a,4,.3,.8);o.done=1}},
 grab(){const M=MG,T=TK.turbo;if(M.st!=='can')return;$('mkeys').classList.remove('catch');if(Math.abs(T.x-adam.pos.x)<(easy?2.6:1.5)){M.st='got';M.w=0;M.y=0;M.sl=0;M.n++;mdots(Array(M.n).fill(1),3);Sound.good();Sound.ready();pop(M.n>2?'GOT YOU!':'GOTCHA!','gold');fx.boom(v3(T.x,1,M.z+M.gap),2.4,0xffd21f);this.clear()}else{M.st='run';M.gap+=3;pop('SO CLOSE!','sad');Sound.whoosh();T.laugh=1.2}},
 tick(dt,rdt){const M=MG,A=adam,T=TK.turbo,p=A.pos;world.group.visible=false;ball.visible=true;M.safe=Math.max(0,M.safe-dt);if(M.st!=='ready'&&M.st!=='end')M.clock+=dt;
  if(M.st==='ready'){M.v=0;A.yaw=0;A.set('ready');A.face('shock');T.laugh=1;if(M.t>1.6){M.st='run';Sound.whistle();mtip(easy?'SLIDE YOUR FINGER LEFT AND RIGHT!':'CATCH TURBO!')}}
  if(M.st==='run'||M.st==='can'){const i=input();if(Math.abs(i.x)>.2)M.tx=clamp(M.tx-i.x*8.5*dt,-ROAD+.7,ROAD-.7);const top=(easy?8.6:9.8)+M.ph*.6;M.v+=((M.hit>0?3.6:top)-M.v)*(1-Math.exp(-dt*5));M.gap-=M.hit>0?0:dt*(.78+(M.clock>60?.3:0));M.hit=Math.max(0,M.hit-dt)}
  // running, jumping, sliding
  M.z+=M.v*dt;const was=p.x;p.z=M.z;p.x+=clamp((M.tx-p.x)*14,-10,10)*dt;if(M.y>0||M.vy>0){M.vy-=17.5*dt;M.y+=M.vy*dt;if(M.y<=0){M.y=M.vy=0;Sound.step()}}M.sl=Math.max(0,M.sl-dt);p.y=M.y;A.shade.position.y=.012-M.y;
  if(M.st==='run'||M.st==='can'){A.ease=18;A.yaw=clamp((p.x-was)/Math.max(dt,.001)*.07,-.5,.5);if(M.hit>0){const k=1-M.hit/.8;A.set('ball');tumble(A,k,1,.7)}else{A.upright();if(M.sl>0)A.set('slide');else if(M.y>.12){A.set('cheer');A.phase=0}else{const f=A.phase;A.phase+=M.v*dt*2.1;A.effort=1.1;A.lean=0;A.set('sprint');if(Math.floor(f/Math.PI)!==Math.floor(A.phase/Math.PI))Sound.step()}A.face(M.st==='can'?'joy':'fierce')}}
  // the road ahead
  while(M.st==='run'&&M.next<M.z+74&&!(TK.portal.visible&&M.next<TK.portal.position.z+14))this.row();if(TK.portal.visible&&M.next<TK.portal.position.z+16)M.next=TK.portal.position.z+16;
  let near=null;for(const r of TK.rows){for(const o of r.it){const q=o.q;if(o.v&&M.st==='run'&&o.z<M.z+34){o.z-=o.v*dt;q.position.z=o.z;q.r.rotation.x-=o.v*dt/.52}if(o.n==='star'){q.rotation.y=G.real*3+o.z;const d=Math.abs(o.z-M.z);if(q.visible&&d<.8&&Math.abs(o.x-p.x)<(easy?1.35:1.0)){q.visible=false;M.stars++;M.gap-=.38;$('mscore').firstChild.textContent=M.stars;Sound.pick(M.stars%12);fx.spark(q.position,8,0xffe070,3,.2,.5)}}else if(o.n==='spr')q.jet.scale.set(1+Math.sin(G.real*14)*.07,1+Math.sin(G.real*9+o.z)*.08,1);
    if(o.n!=='star'&&!o.done&&M.st==='run'&&Math.abs(o.z-M.z)<.55){const dx=Math.abs(o.x-p.x),bad=o.n==='hur'?M.y<.38:o.n==='bar'?M.sl<=0:o.n==='ban'?dx<.80&&M.y<.25:o.n==='mel'?dx<1.0&&M.y<.5:dx<1.15;if(bad)this.bump(o)}
    if(o.z<M.z-7)q.visible=false}
   if(!near&&Math.max(...r.it.filter(o=>o.n!=='star').map(o=>o.z),-1e9)>M.z+.3)near=r}
  TK.rows=TK.rows.filter(r=>r.it.some(o=>o.q.visible&&o.z>M.z-7));
  if(M.st==='run'){const D=near?near.z-M.z:99,want=near?.n==='hur'?'U':near?.n==='bar'?'D':'',on=want&&D<M.v*1.15&&D>1;mhint('U',on&&want==='U');mhint('D',on&&want==='D');if(on&&near.told!==1&&(easy||M.ph===0)){near.told=1;pop(want==='U'?'JUMP!':'SLIDE!','tip')}if(M.clock>7&&M.clock<7.1)mtip('CATCH TURBO!')}
  // Turbo: takes the free way, hops, looks back and laughs
  const tz=M.z+M.gap,nx=TK.rows.find(r=>r.z>tz-1&&r.z<tz+17);let gx=nx?(nx.n==='hur'||nx.n==='bar'?T.x*.6:nx.free):Math.sin(M.t*1.2)*1.8;if(M.st==='can')gx=Math.sin(M.t*1.7)*1.6;
  if(M.st!=='got'){T.x+=clamp((gx-T.x)*4,-6,6)*dt;if(nx?.n==='hur'&&Math.abs(nx.z-tz)<2.3&&T.y<=0){T.vy=5.6;T.y=.01}}if(T.y>0){T.vy-=16*dt;T.y+=T.vy*dt;if(T.y<0)T.y=T.vy=0}T.laugh=Math.max(0,(T.laugh||0)-dt);
  if(M.st==='run'&&!(M.jet>0)&&M.gap<3.0){M.st='can';M.w=0;$('mkeys').dataset.c=tr('CATCH');$('mkeys').classList.add('catch');mtip('PRESS CATCH!');pop('CATCH HIM!','gold');Sound.warn();this.clear();M.next=M.z+30}
  if(M.st==='can'){M.w+=dt;M.gap=2.6+Math.sin(M.t*3)*.3;if(M.w>(easy?3.2:2.2)){$('mkeys').classList.remove('catch');M.st='run';M.gap=7;pop('HE GOT AWAY!','sad');T.laugh=2;mtip('CATCH TURBO!')}}
  if(M.st==='got'){M.w+=dt;M.v=Math.max(0,M.v-dt*14);A.upright();A.yaw=0;const w=M.w;if(w<.42){A.set('sprint');A.phase+=dt*16;p.x=lerp(p.x,T.x,1-Math.exp(-dt*12));p.y=Math.sin(w/.42*Math.PI)*.5;M.gap=lerp(M.gap,1.75,1-Math.exp(-dt*10))}else{A.set('treat');A.face('joy');T.x=p.x;M.gap=1.75}M.tx=p.x;T.spin=1;
   if(M.n>2){if(w>.6&&!M.ta){M.ta=1;Sound.cheer(1)}if(w>2.0){M.st='end';const c=Math.round(M.clock);miniEnd(c<72?3:c<98?2:1,c,'YOU GOT HIM!');return}}
   else if(w>1.35){M.st='run';M.ph=M.n;M.row=0;M.gap=1.8;M.jet=1.6;M.safe=1.5;pop('ROCKET POWER!','ice');Sound.thunder();T.laugh=2.4;TK.portal.visible=true;TK.portal.position.z=M.z+34;M.next=M.z+52;mtip(M.ph===1?'SLIDE UNDER THE SIGNS!':'THE LAST ONE! CATCH HIM!')}}
  if(M.jet>0){M.jet-=dt;M.gap+=dt*(7.2+M.ph*.6)}
  if(TK.portal.visible){TK.portal.rotation.z=G.real*.6;if(cam.position.z>TK.portal.position.z-.4){TK.portal.visible=false;this.theme(M.ph);Sound.whoosh();fx.spark(p.clone().setY(1),30,0x8ae0ff,5,.3,.7)}}
  if(M.clock>110&&M.st==='run'){miniEnd(M.n>1?2:1,Math.round(M.clock),'WHAT A RUN!');return}
  this.pose(dt,tz);const S_=TK.themes[TK.k].segs,b0=Math.floor((M.z-10)/SEG);S_.forEach((s,i)=>s.position.z=(b0+i)*SEG);TK.road.position.set(0,TK.k===2?-.01:-.02,M.z+100);
  G.trailAt=null;look(M.st==='ready'?v3(2.2,2.2,M.z-4.4):M.st==='got'?v3(p.x+2.6,1.8,M.z-2.6):v3(p.x*.72,3.15,M.z-5.0),M.st==='got'?v3(p.x,.9,M.z+.7):v3(p.x*.80,1.0,M.z+(M.st==='ready'?8:6)),M.st==='got'?48:62,M.st==='got'?5:10)},
 pose(dt,tz){const T=TK.turbo,g=T.g,v=MG.v;g.position.set(T.x,0,tz);T.b.position.y=T.y+Math.abs(Math.sin(G.real*17))*.02;T.b.rotation.set(T.y>0?-.18:Math.sin(G.real*13)*.02,0,Math.sin(G.real*11)*.03);T.sh.scale.setScalar(2/(1+T.y));T.wheels.forEach(w=>w.rotation.x+=dt*(v*5+(MG.st==='got'?40:4)));T.key.rotation.z+=dt*9;const jet=MG.jet>0||MG.st==='ready'&&MG.t>1.2;T.fl.forEach((f,i)=>{f.scale.set(1,1,(jet?2.2:.75)+Math.sin(G.real*40+i*2)*.2)});
  const back=T.laugh>0||MG.st==='can'||MG.st==='got'?1:0;T.look+=(back-T.look)*(1-Math.exp(-dt*8));T.h.rotation.set(Math.sin(G.real*14)*.12*T.look,T.look*Math.PI,0);T.tongue.visible=T.laugh>0;if(MG.st==='got')T.b.rotation.z=Math.sin(G.real*22)*.10;
  const s=g.scale.x;ball.position.set(T.x+Math.sin(G.real*9)*.03,(T.y+.98)*s+.10,tz-.05);spin.rotation.y+=dt*2},
 over(){this.clear();TK.portal.visible=false;MG.v=0;adam.pos.set(0,0,MG.z);TK.turbo.y=0;TK.turbo.laugh=0;MG.gap=.3},
 party(dt){world.group.visible=false;TK.turbo.x=1.75;TK.turbo.g.rotation.y=-.45;this.pose(dt,adam.pos.z-2.3);TK.turbo.h.rotation.y=0;TK.turbo.tongue.visible=false;ball.position.set(-.55,.18,adam.pos.z+.5)}};

// ====================================================================================================
// 2. GOALKEEPER HERO: ten shots. Tap the place in the goal where the ball is going.
// ====================================================================================================
const KZ=GOAL-.55,SHOTS={ice:['FROST','FROST SLIDE',0x9fe4ff],shadow:['NOX','NIGHT SPLIT',0x8a4dff],magnet:['REX','MAGNET BEND',0xff3a48],fire:['EMBER','BLAZE DASH',0xff7a1a],robots:['UNIT 404','LASER ZIGZAG',0x20e8d8],santiago:['SANTIAGO','ROCKET VOLLEY',0xff7a1a],nico:['NICO','BIG BRAIN BEND',0x37e08a],younis:['YOUNIS','WOBBLE BALL',0xffd21f],layla:['LAYLA','NOODLE TWIST',0xff5ab0]};
GAMES_.keeper={
 start(){const caps=CUP.slice(0,Math.max(1,G.won)).sort(()=>Math.random()-.5).slice(0,3),pals=['santiago','nico','younis','layla'].sort(()=>Math.random()-.5),l=[];for(let i=0;i<10;i++)l.push(i%2||i<1?pals[i%4]:caps[(i>>1)%caps.length]);[...new Set(l)].forEach(miniActor);
  Object.assign(MG,{l,i:-1,res:[],saves:0,st:'ready',d:null,w:0,help:0,food:3+(Math.random()*4|0)});adam.pos.set(0,0,KZ);adam.yaw=Math.PI;mdots([],10);$('mscore').innerHTML='<b>0</b><span>SAVES</span>';Sound.play('keeper');mtip('TAP WHERE THE BALL GOES!');G.trailAt=null},
 off(){pie.visible=false;adam.upright();adam.pos.y=0},
 key(k){const x={L:-2.3,R:2.3}[k]??adam.pos.x;this.dive(x,k==='U'?2.0:k==='D'?.3:1.0)},
 down(x,y){const r=v3(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position),k=(KZ-cam.position.z)/r.z,q=cam.position.clone().addScaledVector(r,k);this.dive(clamp(q.x,-GW+.15,GW-.15),clamp(q.y,.2,GH-.1))},
 dive(x,y){const M=MG;if(M.d&&M.d.t<.42||!['wait','run','fly'].includes(M.st))return;M.d={t:0,x0:adam.pos.x,x,y,s:Math.sign(x-adam.pos.x)||1,far:Math.abs(x-adam.pos.x)};Sound.whoosh()},
 next(){const M=MG;M.i++;if(M.i>=10){const s=M.saves;miniEnd(s>=8?3:s>=5?2:1,s,s>=8?'WHAT A KEEPER!':'GREAT SAVES!');return}
  M.who=M.l[M.i];M.st='run';M.w=0;M.a=miniActor(M.who);M.food_=M.i===M.food;const fast=(easy?1.45:1.12)-M.i*.035+M.help*.07;M.T=fast;const c=[[-2.4,.4],[2.4,.4],[-2.2,1.8],[2.2,1.8],[0,1.9],[-1.3,.9],[1.3,.9]].filter(q=>!M.to||Math.abs(q[0]-M.to.x)>.5||Math.abs(q[1]-M.to.y)>.5),q=pickOf(M.who==='ice'?c.filter(q=>q[1]<1):c);M.to=v3(q[0]+(Math.random()-.5)*.4,q[1]+(Math.random()-.5)*.2,KZ-.1);M.dir=Math.random()<.5?-1:1;M.sx=(1.4+Math.random()*1.3)*(Math.random()<.5?-1:1);
  M.a.upright();M.a.pos.set(M.sx+1.0,0,KZ-14.2);M.a.face('fierce');ball.visible=true;fx.trail=0;fx.clear();pop(tr(SHOTS[M.who][0])+'!','ice');if(M.i===2)mtip('LOOK FOR THE RING!')},
 path(k){const M=MG,b=v3().lerpVectors(M.from,M.to,k),h=Math.sin(k*Math.PI),d=M.dir,id=M.who;b.y+=h*(id==='ice'?0:.75);
  if(M.food_){b.y+=h*.5}else if(id==='ice')b.y=k<.7?.2:lerp(.2,M.to.y,(k-.7)/.3);else if(id==='magnet')b.x+=d*Math.sin(Math.min(1,k/.75)*Math.PI)*2.3;else if(id==='robots'){const q=Math.abs((k*2.5)%1-.5)*2;b.x+=(q-.5)*2.6*Math.min(1,k*5)*(1-k)*1.5}else if(id==='nico')b.x+=d*h*2.2;else if(id==='younis'){b.x+=Math.sin(k*22)*.55*h;b.y+=Math.abs(Math.sin(k*11))*.7*h}else if(id==='layla'){b.x+=Math.cos(k*20)*.7*h;b.y+=Math.sin(k*20)*.55*h}else if(id==='fire')b.y+=Math.sin(k*16)*.35*h;b.y=Math.max(.18,b.y);return b},
 tick(dt,rdt){const M=MG,A=adam,p=A.pos;M.w+=dt;A.shade.position.y=.012-p.y;
  if(M.st==='ready'){A.face('fierce');if(M.t>1.9)this.next()}
  if(!M.a&&M.st!=='ready')return;const a=M.a;
  if(M.st==='run'){const u=clamp(M.w/1.0),z=KZ-14.2+u*2.6;a.pos.set(M.sx+1.0*(1-u),0,z);a.yaw=0;a.phase+=dt*12;a.set(u<.98?'sprint':'kick',.4);ball.position.set(M.sx-.1,.18,KZ-11.1);if(M.w>1.0){M.st='fly';M.w=0;M.k0=0;M.from=ball.position.clone();a.set('kick',.5);Sound.kick(.9);if(!M.food_)fx.trail=2;const c=hex(SHOTS[M.who][2]);fx.trailCol(c,new THREE.Color(0xffffff));fx.boom(ball.position.clone(),1.6,SHOTS[M.who][2]);moveName(M.food_?'FLYING PIZZA':SHOTS[M.who][1]);if(M.who==='fire')Sound.hiss(900,300,.6,.2)}}
  if(M.st==='fly'){const k=M.w/M.T;a.set('kick',Math.min(1,.5+M.w*1.6));const b=this.path(Math.min(1,k));ball.position.copy(b);ball.visible=!M.food_;pie.visible=M.food_;if(M.food_){pie.position.copy(b);pie.rotation.set(0,0,G.real*7);pie.scale.setScalar(1.3)}spin.rotation.x+=dt*14;
   if(M.who==='shadow'&&!M.food_)[-1,1].forEach((s,i)=>{const c=miniBall(i);c.position.copy(b);c.position.x+=s*Math.sin(Math.min(1,k)*Math.PI*.5)*2.2*(k<.8?1:1);c.visible=k<.72;c.scale.setScalar(.8)});if(M.who==='fire'||M.who==='santiago')fx.spark(b,1,0xff8a1a,1.5,.3,.4,1,0);
   const show=easy?k>.12:k>.5,m=miniRing(0,k>.72?0xbaff37:0xffd21f);m.visible=show;m.position.copy(M.to).setZ(KZ+.35);m.scale.setScalar(.34+.75*(1-Math.min(1,k)));
   if(k>=1)this.judge()}
  // Adam's dive
  const d=M.d;if(d){d.t+=dt;const s=smooth(clamp(d.t/.24)),r=smooth(clamp((d.t-.95)/.3));A.ease=30;if(d.far<.85){p.x=lerp(d.x0,d.x,s);p.y=(d.y>1.35?.45*Math.sin(clamp(d.t/.55)*Math.PI):0);A.upright();A.set(d.y>1.35?'cheer':'hold')}else{p.x=lerp(d.x0,d.x-d.s*.95,s);p.y=lerp(0,clamp(d.y-.55,0,1.4),s)*(1-smooth(clamp((d.t-.45)/.35)))-.25*smooth(clamp((d.t-.55)/.3))*(1-r);A.set(r>.4?'keeper':'dive');A.side=-d.s;A.tilt(turn(0,0,d.s*1.32*s*(1-r)),.55)}A.face('grit');if(d.t>1.28){M.d=null;A.upright();p.y=0}}
  else{A.ease=16;A.upright();p.y=0;A.set('keeper');if(M.st==='run'||M.st==='wait')p.x+=(0-p.x)*(1-Math.exp(-dt*3));if(M.st==='run')A.face('fierce')}A.yaw=Math.PI;
  if(M.st==='wait'){miniMark.forEach(m=>m.visible=false);miniBalls.forEach(b=>b.visible=false);if(M.held){const s=d?.s||1;ball.position.set(p.x+(d&&d.far>=.85&&d.t<.9?s*.85:0),p.y+(d&&d.far>=.85&&d.t<.9?.55:1.05),p.z-.35)}else{physics(dt);if(!M.ok&&ball.position.z>GOAL+1.4){ball.position.z=GOAL+1.4;bvel.z*=-.1}}if(M.food_&&M.ok)pie.visible=false;a.set(M.ok?'stand':'cheer');a.face(M.ok?'shock':'joy');if(M.w>(M.ok?1.0:1.25))this.next()}
  if(MG?.st!=='over'&&a)M.now.push(a);look(v3(p.x*.12,2.05,GOAL+4.3),v3(p.x*.12,1.12,GOAL-8),50,8)},
 judge(){const M=MG,d=M.d,r=easy?1.05:.80,D=d&&d.t>.10&&d.t<1.05?Math.hypot(d.x-M.to.x,(d.y-M.to.y)*.8):Math.hypot(adam.pos.x-M.to.x,M.to.y>1.75?1.2:0)*1.5;M.ok=D<r;M.st='wait';M.w=0;M.held=0;M.res.push(M.ok);mdots(M.res,10);moveName();fx.trail=0;
  if(M.ok){M.saves++;M.help=Math.max(0,M.help-1);$('mscore').firstChild.textContent=M.saves;Sound.kick(.6);Sound.good();adam.face('joy');world.hype.value=1;Sound.cheer(.6);fx.boom(M.to.clone(),1.7,0xbaff37);M.held=!M.food_&&D<.5;pop(M.food_?'YUM!':M.held?'CAUGHT IT!':'WHAT A SAVE!','gold');if(!M.held)bvel.set((d?.s||1)*3,3.4,-7)}
  else{M.help=Math.min(4,M.help+1);pie.visible=false;ball.visible=true;bvel.set(0,0,9);world.ripple.value.set(M.to.x,M.to.y,0,0);Sound.ooh();Sound.bad();adam.face('shock');pop(M.food_?'NO! THE PIZZA!':'NEXT ONE!','sad')}},
 over(){pie.visible=false;adam.pos.set(0,0,GOAL-10);fx.trail=0;miniMark.forEach(m=>m.visible=false)},
 party(){ball.position.set(-.55,.18,adam.pos.z+.35);ball.visible=true;const a=miniActor(MG.l[9]);a.upright();a.pos.set(1.25,0,adam.pos.z-.3);a.yaw=-.2;a.set('stand');a.face('grin');MG.now.push(a)}};

// ====================================================================================================
// 3. FREESTYLE: keep the ball in the air, on the beat of Adam's own song.
// ====================================================================================================
POSES.juggle=(r,t,c)=>{const k=c.k,m=c.side,s=m>0?'L':'R',o=m>0?'R':'L';if(c.kind===2){r.shift.set(0,-.09+.10*k,0);spine(r,[-.03],[-.10+.12*k],[-.10+.14*k],[-.08],[-.34+.30*k]);both((q,n)=>r.leg(q,v3(n*.15,.102,n*.03),v3(n*.25,0,1),v3(n*.3,0,1)))}
 else{r.shift.set(-m*.045,-.035+.01*k,0);spine(r,[0,0,0],[.05],[.03],[.05],[.20]);r.leg(o,v3(-m*.10,.102,0),v3(-m*.25,0,1),v3(-m*.2,0,1));if(c.kind===1)r.leg(s,v3(m*.12,.104+.30*k,.02-.02*k),v3(m*.1,0,1),v3(0,.5,1),.7*k);else r.leg(s,v3(m*.13,.104+.24*k,.05+.36*k),v3(m*.1,0,1),v3(m*.1,.4,1),-.25*k)}
 both((q,n)=>r.arm(q,v3(n*(.43+.03*k),.90+.05*Math.sin(t*4.5),.06),v3(n*.3,-.5,-1),turn(0,0,n*.5)))};
const BEAT=60/72.2,BEAT0=.267,FZ=40;                    // measured in theme.mp3: the first beat, and the time between beats
const TOUCH={L:[0x37a8ff,-1],U:[0xffd21f,0],R:[0xff5ab0,1]};
function miniSongStop(){const s=Sound.solo;if(s&&s!==1){try{s.g.gain.setTargetAtTime(0,Sound.ac.currentTime,.12);s.stop(Sound.ac.currentTime+.6)}catch{}}Sound.solo=null}
GAMES_.free={
 start(){const N=[];let b=6;const put=(k,n=1)=>{N.push({b,k,kind:k==='U'?2:N.length%4===3?1:0});b+=n};
  'LLLLRRRR'.split('').forEach(k=>put(k));put('U',2);'LRLRLURU'.split('').forEach(k=>put(k));put('U',2);
  while(b<64){const four=pickOf(['LLRR','LRLR','LURU','RRLU','ULUR','LRUU']);[...four].forEach((k,i)=>{if(!easy&&N.length>26&&i===1&&Math.random()<.6){put(k,.5);put(k,.5)}else put(k)});if(N.length%3===0)put('U',2)}
  N.forEach(n=>n.t=BEAT0+n.b*BEAT);Object.assign(MG,{N,i:0,hit:0,perf:0,combo:0,best:0,T:-9,st:'load',press:-9,side:1,kind:0,drop:0});adam.pos.set(0,0,FZ);adam.yaw=Math.PI;
  mkeys([['L','◀','#37a8ff'],['U','▲','#ffd21f'],['R','▶','#ff5ab0']]);$('mscore').innerHTML='<b>0</b><span>TOUCHES</span>';$('mbar').hidden=false;mtip('TAP WHEN THE RING CLOSES!');
  Sound.solo=1;['santiago','nico','younis','layla'].forEach(miniActor);const M=MG,ac=Sound.ac;M.load=0;if(ac)Sound.loadTune().then(()=>{M.tune=Sound.tune||false});else M.tune=false},
 off(){adam.upright()},
 key(k){const M=MG;if(k==='D')k='U';if(M.st!=='play')return;const n=M.N[M.i];if(!n)return;M.press=M.T;M.side=k==='L'?-1:1;M.kind=k==='U'?2:n.k===k?n.kind:0;const e=M.T-n.t,W=easy?.27:.18;if(Math.abs(e)>W){if(e<-W&&e>-W*2.2){pop('WAIT…','tip')}return}
  if(n.k!==k){M.combo=0;Sound.tone(300,200,.12,.12,'triangle');pop('OTHER SIDE!','tip');return}
  n.ok=1;const good=Math.abs(e)<(easy?.13:.085);M.hit++;M.combo++;if(good)M.perf++;M.best=Math.max(M.best,M.combo);M.i++;$('mscore').firstChild.textContent=M.hit;Sound.kick(.35);Sound.pick(M.combo%12);const p=this.at(n);fx.spark(p,good?16:8,TOUCH[k][0],3.4,.24,.5);if(good)fx.boom(p,.8,TOUCH[k][0]);
  if([10,20,30,40,50].includes(M.combo)){pop(M.combo+' '+tr('IN A ROW!'),'gold');Sound.cheer(.9);world.hype.value=1.4;fx.conf.visible=true;fx.conf.material.uniforms.o.value.set(0,0,FZ+1)}else if(good&&M.combo%4===0)pop(pickOf(['PERFECT!','COOL!','WOW!']),'gold')},
 down(x){this.key(x<innerWidth*.36?'L':x>innerWidth*.64?'R':'U')},
 // where the ball meets foot, knee or head. He faces us, so his left is on the right of the screen
 at(n){const s=n.k==='L'?-1:1,q=n.kind===2?[0,1.62,.10]:n.kind===1?[s*.12,.86,.30]:[s*.14,.50,.45];return v3(adam.pos.x-q[0],q[1],FZ-q[2])},
 tick(dt,rdt){const M=MG,A=adam;M.now=[];A.yaw=Math.PI;
  if(M.st==='load'){M.load+=rdt;A.set('ready');A.face('grin');ball.position.set(0,.18,FZ-.6);if(M.load>1.5&&(M.tune!==undefined||M.load>4)){M.st='play';M.T=0;M.own=true;const ac=Sound.ac;if(M.tune&&ac?.state==='running'){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=M.tune;g.gain.value=.62;s.g=g;s.connect(g);g.connect(Sound.out);M.at=ac.currentTime+.06;s.start(M.at);Sound.solo=s;M.own=false}else Sound.solo=1}}
  if(M.st==='play'){if(!M.own){const ac=Sound.ac,t=ac.currentTime-M.at-(ac.outputLatency||0);if(t>M.T+.0001){M.T=t;M.stuck=0}else if((M.stuck=(M.stuck||0)+rdt)>.8)M.own=true}else M.T+=rdt;
   const T=M.T;let n=M.N[M.i];const W=easy?.27:.18;if(n&&T>n.t+W){n.ok=0;M.i++;M.combo=0;M.dropT=T;Sound.bonk();A.face('shock');n=M.N[M.i]}
   const last=M.N[M.N.length-1];$('mbar').firstChild.style.transform=`scaleX(${clamp(T/last.t).toFixed(3)})`;
   // the ball: a throw from one touch to the next, or a bounce off the grass after a miss
   const a=M.N[M.i-1],b=ball.position;if(n){const from=a?this.at(a):v3(0,.18,FZ-.6),to=this.at(n),t0=a?a.t:n.t-BEAT*1.2,D=n.t-t0,k=clamp((T-t0)/D,0,1.12),h=Math.min(1.9,4.4*(D/2)**2);
     if(!a&&T<t0)b.set(0,.18,FZ-.6);else if(a&&a.ok===0){const m=W/D,q=clamp((k-m)/(1-m));b.lerpVectors(from,to,k);b.y=q<.4?lerp(b.y,.18,(q/.4)**2):lerp(.18,to.y,(q-.4)/.6)+Math.sin((q-.4)/.6*Math.PI)*.55}else{b.lerpVectors(from,to,k);b.y+=4*h*k*(1-k)}
     spin.rotation.x+=dt*7;const m=miniRing(0,TOUCH[n.k][0]),left=(n.t-T)/BEAT,m2=miniRing(1,0xffffff);m.visible=m2.visible=left<1.15&&T>t0;m.position.copy(to);m2.position.copy(to);m2.scale.setScalar(.20);m.scale.setScalar(.20+.55*Math.max(0,left));m.material.opacity=1;m.rotation.y=m2.rotation.y=Math.PI;for(const k_ of['L','U','R'])mhint(k_,n.k===k_&&left<.55)}
   else{miniMark.forEach(m=>m.visible=false);if(!M.fin){M.fin=T;Sound.cheer(1);pop('WHAT A SHOW!','gold')}b.y=1.62+Math.max(0,.9*Math.sin(clamp((T-M.fin)/.9)*Math.PI));if(T-M.fin>.9){b.y=1.62;b.x=Math.sin(T*3)*.03}if(T-M.fin>2.2){const r=M.hit/M.N.length;miniEnd(r>.82?3:r>.55?2:1,M.hit,r>.82?'FREESTYLE KING!':'GREAT SHOW!');return}}
   // Adam's body follows the next touch, and jumps to it when he is told
   const e=n?n.t-T:1,pr=T-M.press;if(pr<.26){A.kind=M.kind;A.side=M.side;A.ease=34;A.set('juggle',Math.sin(clamp(pr/.26+.25)*Math.PI*.8))}else if(n){A.kind=n.kind;A.side=n.k==='L'?-1:1;A.ease=16;A.set('juggle',e<.3?.35*(1-e/.3):0)}else{A.kind=2;A.set('juggle',.6)}if(!(M.dropT>T-.5))A.face(M.combo>=10?'joy':M.combo>=4?'grin':'smirk')}
  const beat=Math.sin((M.T-BEAT0)/BEAT*Math.PI);['santiago','nico','younis','layla'].forEach((id,i)=>{const a=miniActor(id),s=i%2?1:-1;a.pos.set(s*(1.75+(i>>1)*1.05),Math.abs(beat)*(M.combo>=10?.16:.04),FZ+1.3+(i>>1)*.5);a.yaw=Math.PI-s*.25;a.ease=12;a.set(M.combo>=10?'cheer':M.combo>=4?'treat':'stand');a.face(M.combo>=4?'joy':'grin');M.now.push(a)});
  if(M.combo>=10)world.hype.value=Math.max(world.hype.value,.8);const up=Math.max(0,ball.position.y-2)*.5;look(v3(Math.sin(G.real*.35)*.5,1.35,FZ-5.0-up),v3(0,(innerHeight<500?.82:1.05)+up*.55,FZ),44,4)},
 over(){miniMark.forEach(m=>m.visible=false);adam.pos.set(0,0,FZ)},
 party(){ball.position.set(-.55,.18,FZ+.5);[['santiago',1.2,-.4],['layla',2.1,-.9]].forEach(([id,x,z])=>{const a=miniActor(id);a.pos.set(x,0,FZ+z);a.yaw=-.15;a.set('cheer');a.face('joy');MG.now.push(a)})}};
function makeGames(){$('gamego').onclick=()=>G.state==='title'&&games();$('gback').onclick=()=>home();$('mquit').onclick=miniQuit;$('cards').onclick=e=>{const b=e.target.closest('[data-mini]');if(b&&G.state==='games')miniPlay(b.dataset.mini)};
$('mini').onpointerdown=e=>{if(!MG||e.target.closest('#mquit'))return;const b=e.target.closest('[data-k]');if(b){b.classList.add('down');setTimeout(()=>b.classList.remove('down'),140);return GAMES_[MG.id].key(b.dataset.k)}capture($('mini'),e);Object.assign(mev,{id:e.pointerId,x:e.clientX,y:e.clientY,used:0});GAMES_[MG.id].down?.(e.clientX,e.clientY)};
$('mini').onpointermove=e=>{if(MG&&e.pointerId===mev.id)GAMES_[MG.id].move?.(e.clientX-mev.x,e.clientY-mev.y)};
$('mini').onpointerup=$('mini').onpointercancel=e=>{if(e.pointerId===mev.id){mev.id=null;if(MG)GAMES_[MG.id].up?.()}};
}
