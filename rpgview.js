// THE LIGHTNING AWAKENS: what you see, hear and touch in the football match. The rules are in rpgsim.js, the numbers in rpgdata.js, the bodies in rpgpose.js.
// Nothing here can change a result. It reads M (the match), sends button presses to it with M.cmd, and shows what happened (M.ev).
(()=>{
const DT=RPG.K.DT,FAR=84,NEAR=42,hy=Math.hypot,el=id=>document.getElementById(id);
my.ar=Object.assign({n:0,w:0,lv:2,h:{},best:0,help:true},my.ar);
if(my.ar.calm==null)my.ar.calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(my.ar.lite==null)my.ar.lite=my.ar.calm;
Object.assign(Sound.SONGS,{arena:{k:233,b:138,c:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],m:[12,,,12,15,,17,,19,,,17,15,,12,,10,,,10,12,,15,,17,,15,,12,,10,]},arenaup:{k:262,b:152,c:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],m:[24,,19,,24,,27,,26,,22,,19,,22,,24,,19,,20,,24,,22,,19,,17,,19,]}});
let M=null,V=null,W=null;                             // the match, the view of it, and the things that are built only once
const rnd=Math.random,X=v3(),Y=v3(),calm=()=>my.ar.calm,lite=()=>my.ar.lite||G.lite,has=k=>my.ar.h[k];
const wx=p=>p.a?p.a.pos:v3(p.x,p.y||0,p.z);

const stageOf=rdt=>({M,V,C:V.cine,rdt,calm:calm(),lite:lite(),r:realm(),g:W.g});
// a team move gets its own picture once in a match; after that only its name. It never comes on top of another picture
function team_(n,o={}){if(calm()||V.cine||V.team?.[n]||!RPG.Scene.has(n))return false;(V.team??={})[n]=1;const h=my.ar.sc??={};V.cine={k:'team',k2:n,t:0,n:h[n]?1:0,...o};h[n]=1;keep();moveName();el('aname').className='';return true}
function teamScene(rdt){if(!RPG.Scene.team(stageOf(rdt)))return;const T=V.cine.t;V.cine=null;for(const k of['s','p','k'])if(hold[k])hold[k].at+=T;RPG.Scene.off();camCut=true}
// ---------- things that are built once ----------
function build(){if(W)return;const g=new THREE.Group();S.add(g);W={g,act:{}};RPG.Scene.build(g);
 // the second goal is the first one in a mirror
 const back=new THREE.Group();back.scale.z=-1;back.position.z=FAR+NEAR;world.goalParts.forEach(o=>{const c=o.clone();c.visible=true;back.add(c)});g.add(back);
 const L=[],bar=(x0,z0,x1,z1)=>L.push([new THREE.PlaneGeometry(Math.abs(x1-x0)+.14,Math.abs(z1-z0)+.14).rotateX(-Math.PI/2),(x0+x1)/2,.012,(z0+z1)/2]);
 for(const[w,d]of[[8.5,13],[4.8,5]]){bar(-w,NEAR+d,w,NEAR+d);for(const s of[-1,1])bar(s*w,NEAR,s*w,NEAR+d)}bar(-13,63,13,63);L.push([new THREE.RingGeometry(4.93,5.07,56).rotateX(-Math.PI/2),0,.012,63]);
 const lines=new THREE.Mesh(join(L),new THREE.MeshBasicMaterial({color:hex(0xf0f8f0)}));lines.renderOrder=-1;g.add(lines);
 // light walls: the ball bounces off them
 const wall=new THREE.ShaderMaterial({uniforms:W.fence={t:{value:0},hit:{value:v3(0,0,9)},c:{value:hex(0x37c8ff)}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying vec3 w;uniform float t;uniform vec3 hit,c;void main(){float y=w.y/1.1,l=step(.92,fract(w.z*.5))+step(.9,y);float h=exp(-distance(w.zy,hit.xy)*.9-hit.z*3.);gl_FragColor=vec4(mix(c,vec3(1.),h),(1.-y)*.22+l*.30+h*.7);}',transparent:true,depthWrite:false,side:THREE.DoubleSide});
 for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(FAR-NEAR,1.1).rotateY(Math.PI/2),wall);m.position.set(s*13.34,.55,(FAR+NEAR)/2);m.renderOrder=2;g.add(m)}
 // ring under the player you control: the bright part is his breath
 W.ru={k:{value:1},c:{value:hex(0x37e0ff)},p:{value:0}};const ring=W.ring=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:W.ru,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k,p;uniform vec3 c;void main(){float r=length(u),a=fract(atan(u.x,u.y)/6.2832+.5);float b=smoothstep(.10,.07,abs(r-.80));if(b<.02)discard;vec3 q=k<.28?vec3(1.,.45,.15):c;gl_FragColor=vec4(a<k?q:vec3(.02,.06,.16),b*(a<k?.95:.55));}',transparent:true,depthWrite:false}));ring.renderOrder=1;g.add(ring);
 const flatRing=(r0,r1,c)=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hex(c),transparent:true,opacity:.9,depthWrite:false}));m.renderOrder=1;m.visible=false;g.add(m);return m};
 W.to=flatRing(.60,.76,0xffd21f);W.land=flatRing(.50,.72,0xff8a1a);W.bs=new THREE.Mesh(new THREE.CircleGeometry(.20,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:hex(0x04141a),transparent:true,opacity:.45,depthWrite:false}));W.bs.renderOrder=2;g.add(W.bs);
 // the dotted line of a shot or a pass
 W.dots=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:hex(0xffffff),depthTest:false,transparent:true,opacity:.92}),14);W.dots.frustumCulled=false;W.dots.renderOrder=28;W.dots.visible=false;g.add(W.dots);
 // people
 const cast=(id,a,label,y)=>{a.o.visible=false;S.add(a.o);if(label){a.tag=sign(label,.19,y||1.78);a.o.add(a.tag)}W.act[id]=a;return a},K=(id,o)=>{const a=new Actor(makeToon(G.models[o.hairdo],rivalKit({...TEAMS.red.kit,id:'rpg-'+id,...o})));a.c.meshes.body.renderOrder=a.c.meshes.line.renderOrder=3;return a};
 cast('wall',K('wall',{hairdo:'short',number:4,skin:3,hair:0x14100e,shine:0x5a4a40,look:{iris:'#3a2412',brow:'#0c0806'}}),'THE WALL');cast('hunter',K('hunter',{hairdo:'spiky',number:7,skin:2,hair:0xe8781a,shine:0xffd080,look:{iris:'#2a7a3a',brow:'#7a3808'}}),'THE HUNTER');
 for(const [id,s,i,o] of [['rocket','fire',0,{number:9,skin:1}],['phantom','shadow',0,{number:13,skin:1}],['strategist','ice',0,{number:8,skin:2}],['mirror','robots',1,{number:10,skin:1}]]){const a=new Actor(makeToon(squadModel(s,i)||G.models.spiky,rivalKit({...TEAMS.red.kit,id:'rpg-'+id,look:{iris:'#3a2412',brow:'#0c0806'},...o})));a.c.meshes.body.renderOrder=a.c.meshes.line.renderOrder=3;cast(id,a,RPG.RIVAL[id].n,1.95)}
 cast('nico',person('nico-rpg',ME.friends.nico));cast('santiago',person('santiago-rpg',ME.friends.santiago));W.mates={};for(const id of['nico','santiago']){W.act[id].o.scale.setScalar(1);const s=W.mates[id]=sign(ME.friends[id].name,.24);s.position.set(0,0,0);s.visible=false;g.add(s)}W.mate=W.mates.nico;
 const y=person('younis-rpg',ME.friends.younis,{shirt:0xd8232a,trim:0x9c1018,shorts:0x16161e,sock:0x16161e,glove:0x25b45a,keeper:1}),cap=new THREE.Group(),red=toonMat(0xe0242c),ink=inkMat(.012);solid(cap,new THREE.SphereGeometry(.262,26,12,0,Math.PI*2,0,1.42).scale(1,.98,1.02),red,ink,0,1.262,-.030,-.16,0,0,3);solid(cap,new THREE.CylinderGeometry(.165,.180,.026,20,1,false,Math.PI/2,Math.PI),red,ink,0,1.245,-.245,-.30,0,0,3);inBone(y,G.models.short,'head',cap);cast('younis',y,'YOUNIS')}
// Layla's face beside her words is the one from the comics
const laylaFace=()=>{el('alay').src=el('elay').src='comics/faces/layla.webp'};

// ---------- start, stop ----------
const realm=()=>RPG.REALM[M?.realm||my.ar.realm||'lightning'],special=k=>!!RPG.SHOT[k]?.special,open_=r=>(my.ar.w||0)>=RPG.NEED[r];
const tintAll=()=>{const r=realm();filmTint(r.film);fx.back.material.uniforms.tc.value=hex(r.tint);fx.orb.material.uniforms.col.value=hex(r.glow);fx.trailCol(hex(r.tint),hex(r.glow));W.fence.c.value=hex(r.tint);M.realm==='lightning'?adam.c.power():adam.c.power(r.tint,r.glow)};
// every realm moves in its own way around Adam
const swirl=(rdt,big)=>{const p=adam.pos,r=realm(),q=lite()?.35:1,T=V.t*1,go=n=>rnd()<rdt*n*q*(big?2.4:1),a=rnd()*6.283,c=Math.cos,s=Math.sin;
 if(M.realm==='fire'){if(go(34))fx.spark(v3(p.x+c(a)*.6,.1+rnd()*.6,p.z+s(a)*.6),1,rnd()<.5?0xff5a10:0xffd23a,.7,.20,.7,4,2)}
 else if(M.realm==='ice'){if(go(26))fx.spark(v3(p.x+c(a)*1.3,1.9+rnd()*.5,p.z+s(a)*1.3),1,0xffffff,.25,.17,1.1,-1.1,0)}
 else if(M.realm==='shadow'){if(go(30))fx.spark(v3(p.x+c(a)*.5,.05+rnd()*.9,p.z+s(a)*.5),1,rnd()<.6?0x2a0a5c:0xb070ff,.5,.34,.8,.6,.3)}
 else if(M.realm==='magnet'){if(go(50)){const u=G.real*7+(rnd()<.5?Math.PI:0),h=.75+s(G.real*3)*.55;fx.spark(v3(p.x+c(u)*.95,h,p.z+s(u)*.95),1,rnd()<.5?0xff4a5c:0xffffff,.05,.17,.35,0,0)}}
 else if(M.realm==='robot'){if(go(60)){const h=(G.real*.9%1)*1.9;fx.spark(v3(p.x+c(a)*.62,h,p.z+s(a)*.62),1,0x7dfbe4,.05,.11,.30,0,0)}}
 else if(M.realm==='golden'){if(go(26))fx.spark(v3(p.x+c(a)*.7,rnd()*1.5,p.z+s(a)*.7),1,0xffe27a,.5,.18,.8,1.2,1);const n=M.ps[1].a.pos;if(M.awake>0&&go(18))fx.spark(v3(n.x+c(a)*.45,rnd()*1.3,n.z+s(a)*.45),1,0xffe27a,.4,.15,.6,1,1)}
 else if(go(24))fx.spark(v3(p.x+(rnd()-.5)*.8,rnd()*1.1,p.z+(rnd()-.5)*.8),1,r.glow,.8,.13,.5,1,.6)};
// the first match is always the showcase; after a win the realms can be picked
RPG.icon=r=>ICON[r];RPG.enter=()=>{if(!my.ar.w)return RPG.play();Sound.good();const p=el('realms');p.hidden=false;const now=open_(my.ar.realm||'lightning')?my.ar.realm||'lightning':'lightning';my.ar.realm=now;el('rlist').innerHTML=RPG.REALMS.map(r=>{const R_=RPG.REALM[r],o=open_(r);return`<button data-r="${r}" class="${o?'':'shut'} ${r===now?'on':''}" style="--c:#${R_.tint.toString(16).padStart(6,'0')}"><i>${o?ICON[r]:LOCK}</i><b>${R_.n}</b></button>`}).join('');rtip(now)};
const rtip=r=>{const o=open_(r),R_=RPG.REALM[r];el('rtip').textContent=o?R_.tip:RPG.NEED[r]-my.ar.w>1?`${RPG.NEED[r]-my.ar.w} MORE WINS`:'1 MORE WIN'};
const svg=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,LOCK=svg('M7 10V7a5 5 0 0110 0v3h2v12H5V10zm2.500 0h5V7a2.500 2.500 0 00-5 0z'),ICON={lightning:svg('M13.500 1 4 14h6.500L9 23 20 9.500h-7z'),fire:svg('M13 1c1 5 7 7 7 14a8 8 0 01-16 0c0-4 2-5 3-8 2 1 3 3 3 4 2-2 3.500-6 3-10z'),ice:svg('M11 1h2v7l6-3.500 1 1.700-6 3.800 6 3.500-1 1.800-6-3.500V23h-2v-11.200l-6 3.500-1-1.800 6-3.500-6-3.800 1-1.700 6 3.500z'),shadow:svg('M12 2c-5 0-8 4-8 8v12l3-2.500L9.500 22l2.500-2.500 2.500 2.500 2.500-2.500 3 2.500V10c0-4-3-8-8-8zM9 9a1.500 2 0 110 4 1.500 2 0 010-4zm6 0a1.500 2 0 110 4 1.500 2 0 010-4z'),magnet:svg('M4 10a8 8 0 0116 0v11h-5.500V10a2.500 2.500 0 00-5 0v11H4z'),robot:svg('M11 1h2v4h6v15H5V5h6zM8 9v4h3V9zm5 0v4h3V9z'),golden:svg('M12 1l3.200 7 7.300.8-5.500 5 1.600 7.700L12 17.500l-6.600 4 1.600-7.700-5.500-5 7.300-.8z')};
RPG.play=()=>{el('realms').hidden=true;Sound.start();G.tale=null;G.bonus=false;wear(0);G.rule=G.nextRule=null;G.daily=false;G.mode='arena';G.results=[];G.energy=0;useTeam('red');begin(true);screens('arena');pops();hush();build();laylaFace();kick_()};
function kick_(){const first=!my.ar.n,quickly=!!V;clearView();const w=my.ar.w||0,i=my.ar.n||0,R_=RPG.REALM[my.ar.realm]&&open_(my.ar.realm)?my.ar.realm:'lightning',st=w?RPG.STARTS[i%RPG.STARTS.length]:RPG.STARTS[0],riv=w?RPG.PAIRS[i%RPG.PAIRS.length]:RPG.PAIRS[0];M=RPG.match({easy:easy&&my.ar.lv<5,lv:my.ar.lv,realm:R_,rivals:riv,mate:w&&i%2?'santiago':'nico',score:[...st.score],time:st.time});RPG.now=M;W.mate.visible=false;W.mate=W.mates[M.ps[1].id];for(const k in W.act)W.act[k].o.visible=false;tintAll();el('rawake').querySelector('.z').innerHTML=/<path.*?\/>/.exec(ICON[R_])[0];el('rawake').querySelector('.z').setAttribute('viewBox',R_==='lightning'?'0 0 24 24':'-1 -1 26 26');el('rawake').style.setProperty('--r','#'+realm().glow.toString(16).padStart(6,'0'));V={t:0,wait:quickly?.35:1.5,acc:0,stop:0,slow:0,sk:1,shake:0,cine:null,cam:null,goal:null,end:0,say:0,mate:0,face:{},side:1,cols:0,first,pw:0};
 M.ps.forEach(p=>p.a=p.id==='adam'?adam:p.id==='guardian'?keeper:W.act[p.id]);W.g.visible=true;pitch.stars.forEach(q=>{q.on=false;q.visible=false});go('arena');camCut=true;el('apause').hidden=el('aend').hidden=el('amoves').hidden=true;el('arena').classList.remove('off');score();hintNext();Sound.play('arena');world.score(0,0,M.score.join(' - '));V.start=st;if(M.realm==='shadow')RPG.Scene.ready();const wk=M.realm==='shadow'?2:1;if((W.warm||0)<wk){W.warm=wk;R.compile(S,cam)}
 if(st.n)pop(st.n,'gold');else if(!quickly)pop(M.score.join(' - '),'ice');layla(w?riv[quickly&&i%2?1:0]:'start',3)}
function clearView(){hold.clear();RPG.Scene.off();moveName();el('aname').className='';el('aname').textContent='';el('alayla').classList.remove('on');if(FM){FM.dim.visible=FM.rays.visible=FM.rings.visible=FM.bolt.visible=false;FM.ink=FM.want=0;FM.dk.value=0}G.arc=false;G.camRoll=0;G.trailAt=null;fx.trail=0;fx.clear();fx.aim.visible=fx.orb.visible=fx.conf.visible=fx.bang.visible=false;adam.c.lean=false;adam.c.u.power.value=0;$('pop').className='';if(W){W.dots.visible=W.to.visible=W.land.visible=false}people.forEach(p=>p.shade.visible=true)}
RPG.off=()=>{if(!M)return;adam.c.power();fx.tint(POWERS[G.pick]||POWERS.bolt);filmTint("bolt");clearView();M=V=null;RPG.now=null;W.g.visible=false;for(const k in W.act)W.act[k].o.visible=false;for(const p of people){p.o.visible=true;p.pos.y=0;p.upright();p.shade.position.y=.012}adam.o.scale.setScalar(1);keeper.o.scale.setScalar(1)};
const paused=()=>!el('apause').hidden||!el('amoves').hidden;

// ---------- words ----------
const setT=(id,s)=>{const e=el(id);if(e.dataset.s!==s){e.dataset.s=s;e.textContent=s}};
function score(){setT('as0',''+M.score[0]);setT('as1',''+M.score[1])}
let label_=0;function label(s,c=''){const e=el('aname');e.className='';e.textContent=s;void e.offsetWidth;e.className='go '+c}
// one line at a time from Layla, and never the same one twice in a row
function layla(k,t=2.4){const l=RPG.LAYLA[k];if(!l||V.say>0&&k!=='full'&&k!=='golden')return;const n=(V[k+'_']??(rnd()*l.length|0))%l.length;V[k+'_']=n+1;V.say=t;setT('alayt',l[n]);el('alayla').classList.add('on')}
// first-time help: one small step after another, and each is shown until it was done once
const STEPS=[['move','rstick','PUSH TO RUN'],['skill','rskill','TAP: TRICK!'],['pass','rpass','TAP: PASS'],['shoot','rshoot','HOLD, AIM, LET GO'],['awake','rawake','AWAKEN!']];
function hintNext(){const s=STEPS.find(([k])=>!has(k)&&(k!=='awake'||M.meter>=100&&!M.awake)&&(k!=='shoot'||M.ps[0].z>62)&&(k!=='skill'||M.danger(M.ps[M.ctrl])||has('pass')));const on=s&&M.phase==='play'&&!V.cine&&(s[0]==='awake'||s[0]==='move'||M.owner===M.ps[M.ctrl]);const id=on?s[1]:'';if(V.hint===id)return;V.hint=id;STEPS.forEach(q=>el(q[1]).classList.toggle('hint',q[1]===id));const h=el('ahint');h.className=on?'on at-'+id:'';if(on)h.textContent=s[2]}
const learned=k=>{if(!has(k)){my.ar.h[k]=1;keep();V.hint=null}};

// ---------- fingers ----------
const hold={s:null,p:null,k:null,st:null,x:0,y:0,clear(){this.s=this.p=this.k=this.st=null;this.x=this.y=0;const i=el('rstick')?.firstChild;if(i)i.style.transform='';el('rstick').style.left=el('rstick').style.bottom=''}};
const stickNow=()=>{let x=hold.x,y=hold.y;const K=keys,aimKey=hold.s?.key,kx=(K.KeyD||!aimKey&&K.ArrowRight?1:0)-(K.KeyA||!aimKey&&K.ArrowLeft?1:0),ky=(K.KeyW||!aimKey&&K.ArrowUp?1:0)-(K.KeyS||!aimKey&&K.ArrowDown?1:0);if(kx||ky){const l=hy(kx,ky);x=kx/l;y=ky/l}if(G.inp.bot){x=G.inp.x;y=G.inp.y}return{x:-x,z:y}};
const mine=()=>M&&M.owner===M.ps[M.ctrl],live=()=>M&&V&&!paused()&&M.phase!=='over';
// where a quick shot goes: the side the thumb points to, or else the side the keeper left open
function autoAim(){const i=stickNow(),k=M.ps[5],p=M.ps[M.ctrl];if(Math.abs(i.x)>.45)return Math.sign(i.x)*.84;if(!my.ar.help)return 0;return(k.x>.06?-1:k.x<-.06?1:p.x>0?-1:1)*.82}
function shootDown(e,key){if(!live())return;const h=hold.s={id:e?.pointerId??'key',key,x0:e?.clientX||0,y0:e?.clientY||0,x:0,y:0,at:G.real,path:[[0,0]],ax:autoAim(),ah:.38,own:mine()};if(!M.attack()){M.cmd('shoot',{});h.used=1}else if(!h.own&&M.owner?.t!==0)h.air=1}
function shootMove(e){const h=hold.s;if(!h||h.id!==e.pointerId)return;h.x=e.clientX-h.x0;h.y=e.clientY-h.y0;const l=h.path[h.path.length-1];if(hy(h.x-l[0],h.y-l[1])>5)h.path.push([h.x,h.y]);if(hy(h.x,h.y)>14){h.drag=1;const u=unit();h.ax=clamp(-h.x/u*1.15,-1,1);h.ah=clamp(.38-h.y/u*.75,0,1)}}
const unit=()=>clamp(innerHeight*.17,74,130),chargeOf=h=>clamp((G.real-h.at-.16)/.75);
// how round was the swipe? >0 or <0: the side it bent to
function bendOf(h){const n=h.path.length;if(n<4)return 0;const L=hy(h.x,h.y);if(L<unit()*.55)return 0;let m=0;for(const[a,b]of h.path){const c=(h.x*b-h.y*a)/L;if(Math.abs(c)>Math.abs(m))m=c}return m/L}
function shootUp(lost){const h=hold.s;hold.s=null;if(!h||!live())return;const T=G.real-h.at;if(h.used)return;if(lost){M.cmd('noaim');return}const u=unit(),L=hy(h.x,h.y),b=bendOf(h),c=chargeOf(h);learned('shoot');
 if(h.air||!mine()&&M.owner?.t!==0){if(!h.sent)M.cmd('shoot',{c:h.y<-u*.35?1:.3,x:h.drag&&Math.abs(h.x)>u*.3?h.ax:h.ax,h:.4});return}
 const d={x:h.ax,h:h.drag?h.ah:undefined,c:Math.max(.35,c)};
 if(Math.abs(b)>.17){d.type='curve';d.b=-Math.sign(b);if(T<.4)d.h=.55;if(T<.4&&Math.abs(h.x)<u*.4)d.x=d.b<0?.86:-.86}
 else if(T<.32&&L>u*.42){const flat=Math.abs(h.x)>Math.abs(h.y);d.h=undefined;if(flat){d.type='finesse';d.x=h.x>0?-.86:.86}else{d.type=h.y<0?'chip':'low';d.x=h.ax&&Math.abs(h.x)>u*.25?h.ax:autoAim()}}
 else if(T<.20)d.type='quick';
 else if(h.drag&&h.ah<.10)d.type='low';else if(T>1.55&&!h.drag)d.type='knuckle';else if(c>.62)d.type='power';else d.type=Math.abs(h.ax)>.5&&h.drag?'finesse':'quick';
 if(M.awake>0&&M.ctrl===0)d.h??=.42;M.cmd('shoot',d)}
function passDown(e){if(!live())return;hold.p={id:e?.pointerId??'key',x0:e?.clientX||0,y0:e?.clientY||0,x:0,y:0,at:G.real};if(!M.attack()){M.cmd('pass',{});hold.p.used=1}}
function passGo(type){const h=hold.p;if(!h||h.used||!live())return;h.used=1;learned('pass');M.cmd('pass',{type})}
function passMove(e){const h=hold.p;if(!h||h.id!==e.pointerId||h.used)return;h.x=e.clientX-h.x0;h.y=e.clientY-h.y0;const u=unit()*.40;if(h.y<-u)passGo('lob');else if(h.y>u)passGo('nolook');else if(Math.abs(h.x)>u*1.2)passGo('through')}
function passUp(lost){if(hold.p&&!lost&&!hold.p.used)passGo(G.real-hold.p.at>.24?'through':'ground');hold.p=null}
function trickGo(g){if(!live())return;learned('skill');if(!M.attack()){M.cmd('skill',{});return}if(!mine()){M.cmd('skill',{});return}if(g==='tap'&&M.awake>0&&M.ctrl===0)return M.cmd('skill',{});M.cmd('skill',RPG.pick(M,g,M.inn))}
function skillDown(e){if(!live())return;const h=hold.k={id:e?.pointerId??'key',x0:e?.clientX||0,y0:e?.clientY||0,at:G.real};if(!M.attack()){h.used=1;return trickGo('tap')}if(G.real-(V.tap||-9)<.30&&mine()){h.used=1;V.tap=-9;return trickGo('two')}V.tap=G.real}
function skillMove(e){const h=hold.k;if(!h||h.id!==e.pointerId||h.used)return;const x=e.clientX-h.x0,y=e.clientY-h.y0,u=unit()*.36;if(hy(x,y)>u){h.used=1;V.tap=-9;trickGo(Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):(y<0?'U':'D'))}}
function skillUp(){const h=hold.k;hold.k=null;if(h&&!h.used)trickGo('tap')}
function awaken(){if(!live()||M.meter<100||M.awake)return;learned('awake');V.wantAwake=G.real+3}
function padDown(e){if(hold.st)return;const s=el('rstick'),b=s.getBoundingClientRect(),h=b.width/2,near=hy(e.clientX-b.x-h,e.clientY-b.y-h)<h*1.5;hold.st={id:e.pointerId,x:near?b.x+h:e.clientX,y:near?b.y+h:e.clientY,h};if(!near){s.style.left=e.clientX-h+'px';s.style.bottom=innerHeight-e.clientY-h+'px'}capture(el('rpad'),e);padMove(e)}
function padMove(e){const s=hold.st;if(!s||s.id!==e.pointerId)return;let x=(e.clientX-s.x)/(s.h*.66),y=(s.y-e.clientY)/(s.h*.66);const l=hy(x,y);if(l>1){x/=l;y/=l}hold.x=x;hold.y=y;el('rstick').firstChild.style.transform=`translate(${x*s.h*.57}px,${-y*s.h*.57}px)`}
function padUp(e){if(hold.st&&e.pointerId===hold.st.id){hold.st=null;hold.x=hold.y=0;const s=el('rstick');s.style.left=s.style.bottom='';s.firstChild.style.transform=''}}
RPG.keydown=k=>{if(G.state!=='arena'||!M)return false;if(k==='KeyP'||k==='Escape'){pause(!paused());return true}if(M.phase==='over'){if((k==='Enter'||k==='Space')&&!el('aend').hidden)kick_();return true}if(skipGoal())return true;if(k==='KeyK')shootDown(null,1);if(k==='KeyJ')passDown();if(k==='KeyL'||k==='Space')skillDown();if(k==='KeyI'||k==='Enter')awaken();const q={KeyU:'U',KeyM:'D',KeyY:'L',KeyO:'R'}[k];if(q)trickGo(q);if(k==='KeyH')M.cmd('pass',{type:'lob'});if(k==='KeyN')M.cmd('pass',{type:'nolook'});return true};
RPG.keyup=k=>{if(G.state!=='arena'||!M)return false;if(k==='KeyK')shootUp();if(k==='KeyJ')passUp();if(k==='KeyL'||k==='Space')skillUp();return true};
function skipGoal(){if(M?.phase==='goal'&&M.pt>.7){M.cheer=M.pt;return true}return false}

function fingers(rdt){const i=stickNow();M.inn.x=i.x;M.inn.z=i.z;if(hy(i.x,i.z)>.5&&M.phase==='play')V.ran=(V.ran||0)+rdt;if(V.ran>.8)learned('move');const h=hold.s;
 if(h&&!h.used){if(h.key){const K=keys,q=rdt*1.6;const kx=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0),ky=(K.ArrowUp?1:0)-(K.ArrowDown?1:0);if(kx||ky){h.drag=1;h.ax=clamp(h.ax-kx*q,-1,1);h.ah=clamp(h.ah+ky*q,0,1)}}
  const T=G.real-h.at;if(h.air&&!h.sent&&T>.17){h.sent=1;M.cmd('shoot',{c:h.y<-unit()*.35?1:.3,x:h.ax,h:.4})}
  if(!h.air&&mine()&&!M.aim&&T>.13&&!M.owner.act)M.cmd('aim');if(!h.drag&&T<.16)h.ax=autoAim();
  if(h.own&&M.owner&&M.owner.t===1){hold.s=null;M.cmd('noaim')}}
 if(hold.p&&!hold.p.used&&G.real-hold.p.at>.75)passGo('through');
 if(V.wantAwake&&M.meter>=100&&G.real<V.wantAwake){if(M.phase==='play'&&!V.cine&&(!M.owner||M.owner.t===0))M.cmd('awake')}else V.wantAwake=0}

// ---------- what happened: pictures and sounds ----------
const stop_=ms=>V.stop=Math.max(V.stop,calm()?ms*.0006:ms/1000),slow_=(t,k)=>{if(!calm()||k>.6){V.slow=t;V.sk=k}},shake=k=>{if(!calm())V.shake=Math.max(V.shake,k)};
const at=(p,y=.6)=>{const a=wx(p);return v3(a.x,y,a.z)},bp=()=>v3(M.ball.x,M.ball.y,M.ball.z),near_=p=>hy(p.x-M.ps[0].x,p.z-M.ps[0].z);
const face=(p,n,t=1)=>{V.face[p.id]={n,t}};
const GOOD={quick:0,first:'FIRST-TIME SHOT!',volley:'VOLLEY!',bicycle:'BICYCLE KICK!',header:'HEADER!',divehead:'DIVING HEADER!'};
const EV={
 touch(){Sound.tone(150,95,.05,.08)},own(e){if(e.p.t===0&&!e.p.keep){V.mate=0}},bounce(e){Sound.tone(170,70,.08,Math.min(.2,e.v*.03))},
 wall(e){Sound.tone(700,220,.16,.12,'triangle');W.fence.hit.value.set(M.ball.z,M.ball.y,0);fx.spark(bp(),8,0x7fe3ff,3,.14,.4)},
 post(e){Sound.tone(980,940,.5,.22,'triangle');Sound.tone(1470,1420,.35,.10,'triangle');Sound.ooh();pop('OFF THE POST!','sad');shake(.16);stop_(60);fx.boom(bp(),1.1,0xffffff)},
 skill(e){if(e.p.t===0){label(RPG.DRIB[e.m].n);Sound.whoosh();fx.spark(at(e.p,.08),6,0xdff4ff,2,.12,.35);V.lastTrick=e.m}},flick(){Sound.kick(.35)},
 beat(e){const n=(V.beats=(V.beats||0)+1);face(e.f,'dizzy',1.2);face(e.p,'joy',.8);Sound.good();Sound.skid();fx.spark(at(e.f,.1),9,0xa9d88a,3,.16,.5);if(e.p.t===0){if(e.big)fx.boom(at(e.f,.12).add(v3(0,0,.5)),.9,0xffd21f);stop_(e.big?70:45);if(e.big||e.late)slow_(.30,.42);if(e.late)label('PERFECT!','gold');else if(e.m==='nutmeg')label('NUTMEG!','gold')}},
 read(e){if(e.p.t===0){label('HE KNOWS IT!','sad');face(e.f,'smirk',1);Sound.bonk();if(V.t>(V.readAt||0)){V.readAt=V.t+14;layla('read')}}},
 tired(){label('CATCH YOUR BREATH!','sad');Sound.tone(300,180,.2,.1)},
 dash(e){Sound.whoosh();Sound.hiss(4200,900,.22,.25,2);const r=realm();label(r.step,'bolt');if(['lightning','fire','shadow'].includes(M.realm))V.dash=.34;fx.boom(at(e.p,.3),M.realm==='ice'?1.6:1.0,r.tint);fx.spark(at(e.p,.5),lite()?8:26,r.glow,M.realm==='ice'?8:5,.18,.6)},copied(e){label('COPYCAT!','sad');layla('copied')},
 lunge(e){if(e.p.t===1){if(M.owner===M.ps[M.ctrl])V.bang={p:e.p,t:e.p.act?.at||.25}}else{e.slide?Sound.slide():Sound.whoosh()}},
 steal(e){Sound.bonk();stop_(60);shake(.10);fx.boom(bp().setY(.4),1.0,e.p.t===0?0x37c8ff:0xff5a4a);fx.spark(at(e.p,.08),12,0xa9d88a,3.4,.16,.5);if(e.c)face(e.c,'shock',1);if(e.p.t===0){label(e.slide?RPG.DEF.slide:RPG.DEF.tackle,'gold');Sound.good();face(e.p,'joy',.8)}},
 evade(e){label('HE STEPPED AWAY!','sad');face(e.p,'smirk',.8);Sound.skid()},shoulder(e){Sound.bonk();shake(.12);if(e.p.t===0)label(e.ok?RPG.DEF.shoulder:'TOO STRONG!',e.ok?'gold':'sad');fx.boom(at(e.c,.9),.8,0xffffff)},
 win(e){label(e.n,'gold');Sound.good()},lose(e){if(near_(e.p)<30)Sound.bonk()},
 clear(e){Sound.kick(.7);if(e.p.t===0)label(e.line?RPG.DEF.line:RPG.DEF.air,'gold')},recover(){Sound.whoosh();label(RPG.DEF.recover)},
 switch(e){Sound.tone(520,780,.08,.10,'triangle');V.ringPop=.3},call(){Sound.tone(900,1200,.1,.10,'triangle');label('OVER HERE!')},nopass(){label('NO WAY THROUGH','sad')},
 pass(e){Sound.kick(.38);if(e.p.t===0&&!e.p.keep){if(!['ground','through'].includes(e.pass))label(RPG.PASS[e.pass]);fx.trail=1;V.tr=.5;if(e.pass==='cross'||e.pass==='lob'){V.crossT=V.t;if(e.pass==='cross'&&M.ps[1].id==='santiago'&&e.p.t===0)label('ROCKET CROSS!','gold')}}},
 triangle(){pop('GOLDEN TRIANGLE!','gold');Sound.good();Sound.cheer(.5);V.comboT=4;if(!team_('triangle')){Sound.ready();M.ps.slice(0,2).forEach(p=>fx.boom(at(p,.8),1.2,0xffd21f))}},
 combo(e){team_('onetwo',{e});pop('ONE-TWO!','gold');Sound.good();Sound.ready();M.ps.slice(0,2).forEach(p=>{fx.boom(at(p,.8),1,0x37e08a);face(p,'joy',1.2)});V.comboT=3},
 full(){Sound.ready();layla('full',3);pop(M.realm==='lightning'?'LIGHTNING READY!':'POWER READY!','gold');V.hint=null},
 awake(){V.wantAwake=0;V.cine={k:'awake',t:0,n:my.ar.seenA?1:0};G.arc=true;hold.s=null;M.aim=null;my.ar.seenA=1;keep();Sound.charge();Sound.play('arenaup')},
 sleep(){G.arc=false;Sound.tone(700,160,.5,.12);Sound.play('arena')},
 thunder(){V.cine={k:'thunder',t:0,n:my.ar.seenT?1:0};my.ar.seenT=1;keep();moveName(RPG.SHOT[realm().shot].n+'!');Sound.charge()},
 shot(e){const s=RPG.SHOT[e.shot],p=e.p;Sound.kick(.55+e.c*.45);fx.trail=e.sp>12||s.quick?1:0;V.shot={k:e.shot,p,t:0,at:G.real};if(p.t===0){const air_=e.via&&['cross','lob'].includes(e.via.k),y_=Math.atan2(-p.x,FAR-p.z);if(air_&&M.ps[1].id==='nico'&&['volley','bicycle'].includes(e.shot))team_('comet',{a:p.a,b:e.via.p.a,yaw:y_});if(air_&&M.ps[1].id==='santiago'&&['header','divehead'].includes(e.shot))team_('sky',{a:p.a,b:e.via.p.a,yaw:y_});const g=GOOD[e.shot];if(!special(e.shot)){if(g)pop(g,'gold');else if(e.shot!=='quick')label(s.n,'gold')}if(['power','knuckle','volley','bicycle','divehead'].includes(e.shot)){stop_(65);shake(.14);if(!V.cine)fx.boom(bp(),.75,0xffd21f);slow_(.35,.5)}else slow_(.25,.7);fx.spark(bp(),12,0xffffff,4,.16,.5)}
  if(special(e.shot)){wait(700,()=>G.state==='arena'&&moveName());fx.trail=2;Sound.thunder();fx.boom(bp(),lite()?2:3.2,realm().tint);fx.spark(bp(),lite()?20:60,realm().glow,8,.2,.7);shake(.3);stop_(85);slow_(.9,calm()?.8:.45);face(M.ps[5],'shock',1.5)}},
 dive(e){if(e.p.t===1){Sound.whoosh();slow_(.5,.5)}else Sound.whoosh()},
 caught(e){Sound.bonk();fx.trail=0;if(e.p.t===1){pop('SAVED!','sad');Sound.ooh();face(e.p,'joy',1.5);face(M.ps[0],'grit',1);layla('saved')}else{const late=M.clock<8||M.golden;if(late&&e.S)team_('rescue',{s:Math.sign(M.ball.x-e.p.x)||1});pop(late?'LAST SECOND RESCUE!':'YOUNIS SAVES!','gold');Sound.cheer(.6);face(e.p,'joy',1.5)}fx.boom(bp(),1.2,0x44e08a);stop_(50)},
 parry(e){this.keepTouch(e,'GREAT SAVE!')},tip(e){this.keepTouch(e,'FINGERTIPS!')},
 keepTouch(e,w){Sound.bonk();Sound.ooh();fx.boom(bp(),1.6,0x44e08a);fx.spark(bp(),18,0xffffff,5,.17,.5);stop_(80);shake(.14);slow_(.4,.45);if(fx.trail===2)fx.trail=1;if(e.p.t===1){pop(w,'sad');if(e.S?.special)layla('saved')}else{const late=(M.clock<8||M.golden)&&e.S;if(late)team_('rescue',{s:Math.sign(M.ball.x-e.p.x)||1});pop(late?'LAST SECOND RESCUE!':'YOUNIS SAVES!','gold');Sound.cheer(.6)}},
 block(e){Sound.bonk();stop_(60);shake(.12);fx.boom(bp(),1.3,0xffd21f);pop('BLOCKED!',e.p.t===0?'gold':'sad');fx.trail=0},rebound(){label('REBOUND!','gold');Sound.good()},
 duel(e){V.duel={t:0,s:M.ps[0].x>0?1:-1};Sound.warn();label('ONE ON ONE!','bolt');face(M.ps[0],'fierce',2);face(e.f,'fierce',2)},dueloff(e){V.duel=null;if(e.won)Sound.cheer(.35)},
 corner(){Sound.whistle();pop('CORNER!','ice');layla('corner')},cut(){camCut=true;fx.trail=0;fx.clear();V.cornerCam=1},miss(){pop('SO CLOSE!','sad');Sound.ooh();fx.trail=0},theirmiss(){pop('PHEW!','ice');fx.trail=0},counter(e){if(e.sv)team_('counter');label('COUNTERATTACK!','bolt')},
 kickoff(e){V.goal=null;camCut=true;fx.trail=0;fx.clear();fx.conf.visible=false;fx.orb.visible=false;V.shot=null;hold.s=null;for(const p of M.ps)p.a.shade.visible=true;$('pop').className=''},go(){Sound.whistle()},golden(){pop('NEXT GOAL WINS!','gold');Sound.warn();layla('golden',3)},
 goal(e){score();const ours=e.t===0;V.goal={t:0,ours,by:ours?e.by&&e.by.t===0?e.by:M.ps[0]:e.by||M.ps[4],how:e.how,z:ours?FAR:NEAR,x:M.ball.x,i:rnd()*4|0};world.score(0,0,M.score.join(' - '));hold.s=null;fx.aim.visible=false;V.duel=null;Sound.goal();world.ripple.value.set(M.ball.x,M.ball.y,0,0);fx.boom(bp(),2,ours?0xbaff37:0xff7a5a);stop_(70);
  if(ours){world.hype.value=1.3;M.cheer=2.7;pop(e.special?M.realm==='lightning'?'THUNDER GOAL!':'POWER GOAL!':['volley','bicycle'].includes(e.how)&&M.ps[1].id==='nico'&&e.via?'TWIN COMET VOLLEY!':['header','divehead'].includes(e.how)&&M.ps[1].id==='santiago'&&e.via?'SKY BREAKER!':e.tri?'GOLDEN TRIANGLE!':e.ctr?'YOUNIS STARTED IT!':'GOAL!','big');fx.spark(bp(),lite()?20:50,e.special?realm().glow:0xbaff37,7,.24,1);slow_(.5,.5);if(e.special)V.th=1;if(['volley','bicycle','header','divehead'].includes(e.how))V.fly=1;if(V.comboT>0||e.tri||e.ctr)V.co=1;layla('up');face(M.ps[5],'dizzy',2)}else{M.cheer=1.7;pop('THEY SCORED','sad');layla('lost')}},
 over(e){V.end=.01;Sound.whistle();wait(350,()=>Sound.whistle())}};

// ---------- the two power scenes ----------
function awakeScene(rdt){if(M.realm!=='lightning'){swirl(rdt,1);if(RPG.Scene.awake(stageOf(rdt))){V.cine=null;RPG.Scene.off();camCut=!calm();moveName();pop(realm().n,'ice')}return}const C=V.cine,F=FM,A=adam,p=A.pos,T=calm()?.8:C.n?.95:1.3,k=clamp(C.t/T),f=M.ps[0];A.c.u.power.value=Math.min(1,k*2.2);F.dim.visible=true;F.dk.value=Math.min(.62,k*1.6);F.rings.visible=!lite();F.gu.k.value=1;F.rings.position.set(p.x,.06,p.z);F.rings.scale.set(.6+k*1.6,.05,.6+k*1.6);fx.orb.visible=false;A.ease=26;A.upright();A.set(k<.82?'charge':'raise',clamp((k-.6)/.35));A.face(k<.45?'fierce':'grit');A.effort=0;
 const d=v3(Math.sin(f.yaw),0,Math.cos(f.yaw)),l=v3(d.z,0,-d.x),cam_=(a,s,h,ty,fv,r=0)=>{G.camRoll=r;look(v3(p.x+d.x*a+l.x*s,h,p.z+d.z*a+l.z*s),v3(p.x+d.x*.02,ty,p.z+d.z*.02),fv,99)};
 if(!calm()){A.c.lean=k<.62;if(k<.30)cam_(1.35-k*.5,-.75,.20,.24,38,.14);else if(k<.62)cam_(1.5-(k-.3)*.4,.24,1.15,1.17,14.5,-.10);else{const q=(k-.62)/.38,a=-.6+q*2.6;G.camRoll=.10*(1-q);look(v3(p.x+Math.sin(f.yaw+a)*(2.6+q*1.4),.45+q*1.5,p.z+Math.cos(f.yaw+a)*(2.6+q*1.4)),v3(p.x,.95,p.z),52,99);if(!lite()&&M.realm==='lightning'){F.bolt.visible=q<.75;F.bolt.position.set(p.x,1.4,p.z);F.bolt.quaternion.copy(cam.quaternion);F.bu.g.value=clamp(q*4);F.bu.k.value=1-smooth(clamp((q-.35)/.4))}}
  if(k>=.62&&!C.hit){C.hit=1;Sound.thunder();fx.boom(v3(p.x,.2,p.z),2.4,realm().tint);fx.spark(v3(p.x,.6,p.z),lite()?18:50,realm().glow,7,.2,.8)}}
 else if(!C.hit){C.hit=1;Sound.thunder()}
 swirl(rdt,1);
 if(C.t>=T){V.cine=null;A.c.lean=false;F.rings.visible=F.bolt.visible=false;G.camRoll=0;camCut=!calm();moveName();pop(realm().n,'ice')}}
function thunderScene(rdt){const C=V.cine,F=FM,A=adam,p=A.pos,T=calm()?.35:C.n?.62:.95,k=clamp(C.t/T),f=M.ps[0],gx=clamp((M.ps[0].act?.aim?.x||0)*2.8,-3,3),yaw=Math.atan2(gx-p.x,FAR-p.z);f.yaw=yaw;if(f.act)f.act.y0=yaw;A.c.u.power.value=1;F.dim.visible=true;F.dk.value=.62+.38*k;A.ease=30;A.yaw=yaw;A.upright();A.face('fierce');const d=v3(Math.sin(yaw),0,Math.cos(yaw));
 ball.position.set(p.x+d.x*.5,.2+(calm()?0:.55*up(k)),p.z+d.z*.5);fx.orb.visible=true;fx.orb.material.uniforms.k.value=1;fx.orb.position.copy(ball.position);fx.orb.scale.setScalar(.27+.10*k);A.set(k<.55?'charge':'kick',k<.55?0:.10+.28*(k-.55)/.45);
 if(!calm()){const s=p.x>0?1:-1;if(k<.45){look(v3(p.x+d.x*1.7-s*.5,.35,p.z+d.z*1.7),v3(p.x,.92,p.z),44,99);G.camRoll=.10*s}else{G.camRoll=-.12*s;look(v3(p.x-d.x*1.0+s*2.5,.30,p.z-d.z*1.0+.4),v3(p.x+d.x*.6,1.25,p.z+d.z*.6),60,99);if(!lite()&&M.realm==='lightning'){F.bolt.visible=true;F.bolt.position.copy(ball.position);F.bolt.quaternion.copy(cam.quaternion);F.bu.g.value=clamp((k-.45)*6);F.bu.k.value=1}if(!C.hit){C.hit=1;Sound.thunder()}}
  F.rings.visible=!lite();F.gu.k.value=.9;F.rings.position.set(ball.position.x,.06,ball.position.z);F.rings.scale.set(.4+k*.9,.05,.4+k*.9)}
 if(!calm()&&M.realm!=='lightning')RPG.Scene.aura(stageOf(rdt),k);if(rnd()<rdt*80)fx.spark(ball.position,1,realm().glow,3,.14,.6,-2);
 if(C.t>=T){V.cine=null;RPG.Scene.hide();F.rings.visible=F.bolt.visible=false;G.camRoll=0;camCut=!calm();V.thunderCam=1}}

// ---------- the camera ----------
function camera(rdt){const B=ball.position,p=M.ps[M.ctrl],o=M.owner,c=v3(),own=o===p,D=V.duel,g=V.goal;let e=7;V.shake=Math.max(0,V.shake-rdt*.9);
 if(g){g.t+=rdt;if(g.ours){if(g.t<.95){look(v3(clamp(g.x,-2.6,2.6)*.4+(g.x>0?-2.3:2.3),1.5,FAR-6),v3(g.x*.7,.9,FAR),50,calm()?5:g.t<.04?99:4)}else{const a=wx(g.by),q=g.t-.95;if(!g.cut){g.cut=1;camCut=true}look(v3(a.x-.6+q*.25,.75,a.z-3.5),v3(a.x-.2,.95,a.z),46,4)}}else look(v3(clamp(g.x,-2,2),4.2,NEAR-6.5),v3(0,.6,NEAR+3.5),54,3);return}
 if(M.phase==='corner'&&V.cornerCam||M.pass?.k==='cross'&&V.cornerCam){const s=M.cs;look(v3(-s*4.6,3.5,FAR-19.5),v3(s*2.2,1.2,FAR-5.5),54,99);if(M.phase!=='corner'&&B.z&&M.pass&&M.t-M.pass.at>.5)V.cornerCam=0;return}V.cornerCam=0;
 const s=V.shot;if(s&&M.shot&&s.p.t===0){s.t+=rdt;if(!calm()&&special(s.k)){if(V.thunderCam&&B.z<FAR-7){look(v3(B.x+1.1,B.y+.75,B.z-3.2),v3(B.x*.85,1.0,B.z+7),66,99)}else look(v3(2.9*(B.x>0?-1:1),1.5,FAR-7.2),v3(B.x*.6,1.0,FAR-.6),52,V.thunderCam?99:5);if(B.z>=FAR-7)V.thunderCam=0;return}
  const a=wx(s.p);look(v3(lerp(a.x,B.x,.35)*.85,2.5,Math.min(FAR-9,lerp(a.z,B.z,.35)-4.8)),v3(B.x*.55,1.0,FAR),50,7);return}V.shot=M.shot?V.shot:null;
 // everyone that matters stays in the picture: the ball, the player you steer, and a team-mate with the ball
 const pa=wx(p),bx=own?pa.x:lerp(pa.x,B.x,.55),bz=own?pa.z:lerp(pa.z,B.z,.5),sep=own?0:Math.min(14,hy(pa.x-B.x,pa.z-B.z)),att=M.attack();V.w=lerp(V.w??1,att?1:0,1-Math.exp(-rdt*2.2));const w=V.w;
 let x=bx*.86,h=lerp(5.6,3.7,w)+sep*.20,back=lerp(9.2,6.7,w)+sep*.38,tx=bx*.90,tz=bz+lerp(2.8,4.6,w),ty=.75,fv=lerp(54,55,w);
 if(hold.s&&!hold.s.used&&own&&G.real-hold.s.at>.16){const q=Math.min(1,chargeOf(hold.s)*1.5);x=lerp(x,pa.x*.95-.7*Math.sign(pa.x||1)*-1,q);h=lerp(h,2.3,q);back=lerp(back,4.4,q);tx=lerp(tx,pa.x*.4,q);tz=lerp(tz,FAR-3,q);ty=1;fv=lerp(fv,48,q)}
 else if(D){D.t+=rdt;if(calm()){back-=.6}else{const f=M.duel?.f;x=pa.x+D.s*1.15;h=1.75;back=3.5;if(f){tx=lerp(pa.x,wx(f).x,.6);tz=wx(f).z+1}ty=.95;fv=48}e=5}
 else if(M.awake>0){h-=.6;back-=.5;fv+=4}
 if(V.wait>0&&V.t<1.4&&V.first!==undefined&&!calm()&&!V.short){const q=smooth(clamp(V.t/1.4));x=lerp(x+5,x,q);h=lerp(9,h,q);back=lerp(15,back,q)}
 let k=V.shake;look(v3(x+(k?(rnd()-.5)*k:0),h+(k?(rnd()-.5)*k:0),Math.max(NEAR-7.5,Math.min(bz-back,own||D?1e3:pa.z-5.4))),v3(tx,ty,tz),fv,e)}

// ---------- every frame ----------
MORE.arena=function(dt,rdt){for(const q of people)if(q!==adam&&q!==keeper)q.o.visible=false;if(mate)mate.o.visible=false;if(!M){return}
 const P=M.ps,A=P[0],hold_=paused();W.fence.t.value=G.real;W.fence.hit.value.z+=rdt;
 if(!hold_){V.t+=rdt;V.say-=rdt;if(V.say<=0)el('alayla').classList.remove('on');fingers(rdt)}
 const D=M.duel,aimS=hold.s&&!hold.s.used&&mine()&&G.real-hold.s.at>.16&&G.real-hold.s.at<1.6;V.slow-=rdt;G.slowTo=V.slow>0?V.sk:aimS?.58:D&&!D.f.act?(calm()?.85:.60):1;if(V.slow>0)G.slow=Math.min(G.slow,lerp(1,V.sk,.8));
 // the clock of the rules: always steps of 1/60 s, whatever the screen does
 if(!hold_&&!V.cine){if(V.wait>0)V.wait-=rdt;else if(V.stop>0)V.stop-=rdt;else{V.acc=Math.min(V.acc+dt,.1);while(V.acc>=DT&&!V.cine&&V.stop<=0){V.acc-=DT;M.step();const l=M.ev;M.ev=[];for(const e of l)EV[e.k]?.call(EV,e);if(!M)return}}}
 const al=V.cine||hold_?1:clamp(V.acc/DT),B=M.ball;
 for(const p of P){const a=p.a;a.o.visible=true;RPG.dress(a,p,al,hold_?0:V.stop>0?0:dt,M);a.shade.position.y=.012-a.pos.y;let f=V.face[p.id];if(f&&(f.t-=rdt)<=0){V.face[p.id]=null;f=null}const n=f?f.n:p.stun>.2?'dizzy':p.act?.k==='skill'||p.act?.k==='shot'?'grit':M.phase==='over'?(p.t===0)===(M.won>0)?'joy':'grit':p.id==='adam'?(M.awake>0?'fierce':(G.real*.27)%1>.97?'blink':'fierce'):p.t===0?'grin':'fierce';a.face(n);if(a.stepped&&p===P[M.ctrl]&&!hold_)Sound.step();if(a.stepped&&hy(p.vx,p.vz)>5&&rnd()<.5)fx.spark(v3(a.pos.x,.06,a.pos.z),1,0xa9d88a,1.2,.11,.35)}
 // the ball
 const was=X.copy(ball.position),bx=lerp(B.px,B.x,al),by=lerp(B.py,B.y,al),bz=lerp(B.pz,B.z,al);ball.position.set(bx,by,bz);const mx=bx-was.x,mz=bz-was.z,md=hy(mx,mz);if(md<3&&!M.owner?.keep){roll(md,Y.set(mx,0,mz).normalize());if(B.spin)spin.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(v3(0,1,0),-B.spin*dt*16))}W.bs.position.set(bx,.022,bz);W.bs.scale.setScalar(clamp(1.1-by*.16,.4,1));W.bs.visible=true;
 if(V.goal&&V.goal.t>.95&&V.goal.ours)party(V.goal,dt);if(M.phase==='over')overScene(dt,rdt);
 // glow, trail, dimmed stadium
 V.dash=(V.dash||0)-rdt;V.comboT=(V.comboT||0)-rdt;V.tr=(V.tr||0)-rdt;G.trailAt=null;if(V.dash>0){fx.trail=2;G.trailAt=v3(adam.pos.x,.75,adam.pos.z)}else if(!M.shot&&V.tr<=0&&!V.cine)fx.trail=0;
 if(!V.cine){const F=FM,want=M.awake>0?(M.shot?.special?.8:.42):M.shot?.special?.8:0;F.dk.value+=(want-F.dk.value)*(1-Math.exp(-rdt*4));F.dim.visible=F.dk.value>.02&&!my.ar.lite;const sp=!!M.shot?.special;fx.orb.visible=sp||M.awake>0&&mine()&&M.ctrl===0;if(fx.orb.visible){fx.orb.material.uniforms.k.value=sp?1:.6;fx.orb.position.copy(ball.position);fx.orb.scale.setScalar((sp?.36:.24)+Math.sin(G.real*30)*.012)}F.rays.visible=sp&&!lite()&&!calm();if(F.rays.visible){const q=ball.position.clone().project(cam);F.ru.c.value.set(q.x,q.y);F.ru.k.value=.8;F.ru.asp.value=cam.aspect}if(M.awake>0)swirl(rdt);G.flare=M.awake>0&&hy(A.vx,A.vz)>5&&!lite()&&!calm()?.1:G.flare}
 marks(rdt);if(!hold_&&V.cine){V.cine.t+=rdt;V.cine.k==='awake'?awakeScene(rdt):V.cine.k==='team'?teamScene(rdt):thunderScene(rdt)}else if(M.phase!=='over')camera(rdt);
 if(V.cine||M.shot?.special)for(const p of P)if(p.id!=='adam'&&!V.cine?.cast?.has(p.a)&&cam.position.distanceTo(p.a.pos)<3.4)p.a.o.visible=false;for(const k in W.act)W.act[k].update(hold_?0:V.cine?rdt:V.stop>0?0:dt,G.t,cam);RPG.Scene.update(rdt,G.real,cam);hud();
 if(V.end&&!hold_){V.end+=rdt;if(V.end>1.5&&!V.shown){V.shown=1;theEnd()}}};

// after a goal: a different party each time
function party(g,dt){const a=g.by.a,o=M.ps[g.by.id==='adam'?1:0].a,w=g.t-.95;const x=clamp(a.pos.x,-9,9),z=Math.min(a.pos.z,FAR-6);a.upright();o.upright();a.pos.set(x,0,z);a.yaw=Math.PI+.2;a.ease=o.ease=14;a.face('joy');o.face('joy');o.pos.set(x+1.35,0,z+.25);o.yaw=Math.PI+.5;o.set('cheer');if(!fx.conf.visible&&!lite()){fx.conf.visible=true;fx.conf.material.uniforms.o.value.set(x,0,z+1)}
 if(g.i===0)a.set('knees');else if(g.i===1){a.set('rpgsky')}else if(g.i===2){const k=clamp((w-.15)/.65);if(k>0&&k<1){a.set('ball');a.tilt(turn(-smooth(k)*Math.PI*2,0,0),.5);a.pos.y=Math.sin(k*Math.PI)*.9}else a.set('cheer')}else{const j=smooth(clamp(w/.35));a.yaw=Math.PI/2+Math.PI;o.yaw=Math.PI/2;a.yaw=Math.PI/2;o.yaw=-Math.PI/2;o.pos.set(x+.74,0,z);a.side=o.side=1;a.set('five',j);o.set('five',j)}
 for(const p of M.ps)if(p.t===1){p.a.upright();p.a.set(p.keep?'sit':'stand');if(p.keep)p.a.pos.y=0;else{p.a.pos.set(x+(p===M.ps[3]?3.6:-3.4),0,z+4.5);p.a.yaw=Math.PI+(p===M.ps[3]?.5:-.5)}p.a.shade.position.y=.012}for(const a_ of[a,o])a_.shade.position.y=.012-a_.pos.y}
function overScene(dt,rdt){const a=adam,w=M.won;if(!V.over){pops();el('aname').className='';V.over={x:clamp(a.pos.x,-8,8),z:clamp(a.pos.z,50,76)};camCut=true;fx.trail=0;if(w>0&&!lite()){fx.conf.visible=true}Sound.cheer(w>0?1:.3)}const{x,z}=V.over;fx.conf.material.uniforms.o.value.set(x,0,z+1);
 [[M.ps[0],0,0],[M.ps[1],1.25,.35],[M.ps[2],-1.25,.35]].forEach(([p,dx,dz],i)=>{const q=p.a;q.upright();q.pos.set(x+dx,0,z+dz);q.yaw=Math.PI+(dx?-dx*.12:0);q.o.scale.setScalar(1);q.shade.position.y=.012;q.ease=14;q.set(w>0?(i?'cheer':'rpgsky'):i?'stand':'hero');q.face(w>0?'joy':i?'grin':'smirk')});for(const p of M.ps)if(p.t===1)p.a.o.visible=false;ball.position.set(x-.5,.18,z-.45);W.bs.position.set(x-.5,.022,z-.45);G.camRoll=0;look(v3(x+1.5+Math.sin(G.real*.5)*.2,1.25,z-6.2),v3(x+1.5,.95,z),40,5)}

// marks on the grass, the target, the dotted line, the name of a friend who is out of the picture
const m4=new THREE.Matrix4();
function dots(f,n){W.dots.visible=true;for(let i=0;i<14;i++){const k=(i+.6+((G.real*2.2)%1))/14;f(k,X);const s=i<n?1:0;m4.makeScale(s,s,s);m4.setPosition(X);W.dots.setMatrixAt(i,m4)}W.dots.instanceMatrix.needsUpdate=true}
function marks(rdt){const p=M.ps[M.ctrl],play=['play','kick','corner'].includes(M.phase)&&!V.cine,a=p.a.pos,n=M.ps[1],na=n.a.pos;V.ringPop=Math.max(0,(V.ringPop||0)-rdt);W.ring.visible=play;W.ring.position.set(a.x,.02,a.z);W.ring.rotation.y=Math.PI;W.ring.scale.setScalar(1+V.ringPop*2.2);W.ru.k.value=p.st;W.ru.c.value=hex(M.awake>0?0x9af6ff:0x37e0ff);
 const h=hold.s,own=mine(),aim=play&&own&&h&&!h.used&&G.real-h.at>.15;fx.aim.visible=aim;W.dots.visible=false;
 if(aim){const u=fx.aim.material.uniforms,tx=h.ax*(3.2-.34),ty=.2+h.ah*(2.35-.46),c=chargeOf(h);fx.aim.position.set(tx,ty,FAR-.15);fx.aim.scale.setScalar(clamp((FAR-a.z)/15,.7,1.5));u.k.value=c;u.open.value=Math.abs(tx-M.ps[5].x)>1.15?1:0;const b=ball.position,bend=-bendOf(h)*5;dots((k,o)=>{o.set(lerp(b.x,tx,k)-bend*Math.sin(k*Math.PI),lerp(b.y,ty,k)+Math.sin(k*Math.PI)*.35,lerp(b.z,FAR,k))},14)}
 const q=hold.p,pa=play&&own&&q&&!q.used;W.to.visible=play&&(pa||M.ctrl===0&&own&&M.lane(p,n,0)>1.2&&hy(p.x-n.x,p.z-n.z)<22);W.to.position.set(na.x,.02,na.z);W.to.material.opacity=pa?1:.55;W.to.scale.setScalar(pa?1.25+Math.sin(G.real*14)*.12:1);if(pa){const t=G.real-q.at>.24,zz=t?Math.min(FAR-4,na.z+6):na.z;dots((k,o)=>o.set(lerp(a.x,na.x*(t?.8:1),k),.12,lerp(a.z,zz,k)),12)}
 // where a high ball comes down
 let L=null;if(play&&!M.owner&&M.ball.y>.8&&!M.shot){L=M.path().find((o,i,l)=>i&&o.y<1.25&&l[i-1].y>o.y)}W.land.visible=!!L;if(L){W.land.position.set(L.x,.025,L.z);W.land.scale.setScalar(1+L.t*1.1)}
 // his name: above his head, or at the edge of the picture with the side he is on
 const s=W.mate,c=n.a;s.visible=play&&M.ctrl===0&&!M.shot?.special;if(s.visible){X.set(na.x,1.86,na.z).project(cam);const beh=X.z>1,ex=clamp(beh?-X.x*9:X.x,-.86,.86),ey=clamp(beh?-.55:X.y,-.62,.72),edge=beh||Math.abs(X.x)>.88||X.y<-.7;if(edge){Y.set(ex,ey,.5).unproject(cam).sub(cam.position).normalize().multiplyScalar(6);s.position.copy(cam.position).add(Y);s.scale.set(1.35,.25,1)}else{const f=clamp(cam.position.distanceTo(na)*.022,.21,.6);s.position.set(na.x,1.72+f*.7,na.z);s.scale.set(f*5.33,f,1)}}
 for(const r of [M.ps[2],M.ps[3],M.ps[4]])r.a.tag.visible=play&&!M.shot?.special&&hy(r.x-p.x,r.z-p.z)<(r.keep?5:8)&&!V.duel;ghosts()
 const w=V.bang;if(w&&(w.t-=rdt*G.slow)>-.1&&w.p.act&&play){fx.bang.visible=true;fx.bang.position.set(w.p.a.pos.x,2.05,w.p.a.pos.z)}else{fx.bang.visible=false;V.bang=null}}

// a picture of Adam that they run after
function ghosts(){const e=M.ghost;if(e&&!V.cine){fx.spark(v3(e.x+e.vx*(1-e.t)+(rnd()-.5)*.6,rnd()*1.3,e.z+e.vz*(1-e.t)+(rnd()-.5)*.6),lite()?1:3,0x3a1470,.4,.30,.4,0,0)}if(M.awake>0&&M.realm==='magnet'&&!M.owner&&rnd()<.5)fx.spark(ball.position,1,0xff5a6a,2,.13,.4)}
// ---------- buttons and numbers on the screen ----------
function hud(){const p=M.ps[M.ctrl],att=M.attack(),own=M.owner===p,o=M.owner,m=M.meter,pal=o?.t===0&&!own;score();const c=M.golden?'★':''+Math.ceil(M.clock);setT('aclock',c);el('aclock').classList.toggle('hot',!M.golden&&M.clock<10.5&&M.clock>0);
 const close=o&&o.t===1&&hy(o.x-p.x,o.z-p.z)<1.8;setT('rshoot',att?'SHOOT':o?.act?.k==='wind'?'BLOCK':'TACKLE');setT('rpass',att?pal?'CALL':'PASS':'SWITCH');setT('rskill',att?M.awake>0&&M.ctrl===0?'DASH':'TRICK':close?'PUSH':'CUT OFF');
 const A=el('arena');if(V.att!==att){V.att=att;A.classList.toggle('def',!att)}A.classList.toggle('cine',!!V.cine||M.phase==='goal'||M.phase==='over');
 const v=Math.round(M.awake>0?M.awake*10:m);if(v!==V.v||V.aw!==M.awake>0){V.v=v;V.aw=M.awake>0;el('rarc').style.strokeDasharray=v+' 100';el('rawake').classList.toggle('full',m>=100&&!M.awake);el('rawake').classList.toggle('on',M.awake>0)}
 const near=M.ps[0].z>64&&own;el('rshoot').classList.toggle('dim',att&&!own&&!(M.pass?.t===0)&&!pal&&false||att&&own&&!near&&!has('shoot'));V.hT=(V.hT||0)-1;if(V.hT<0){V.hT=8;hintNext()}}

// ---------- pause, moves, the end ----------
function pause(on){if(!M||V.end)return;hold.clear();el('amoves').hidden=true;el('apause').hidden=!on;Sound.good();toggles()}
function toggles(){const b=(id,on,a,z)=>{const e=el(id);e.textContent=on?a:z;e.classList.toggle('off',!on)};b('tcalm',my.ar.calm,'CALM CAMERA: ON','CALM CAMERA: OFF');b('tlite',my.ar.lite,'FEWER EFFECTS: ON','FEWER EFFECTS: OFF');b('taim',my.ar.help,'AIM HELP: ON','AIM HELP: OFF')}
const GUIDE=[['SHOOT','#baff37',[['TAP','quick shot'],['HOLD','power shot. Drag to aim'],['HOLD LONG','knuckle ball'],['SWIPE UP','chip'],['SWIPE DOWN','low drive'],['SWIPE SIDE','finesse'],['ROUND SWIPE','curved shot'],['HIGH BALL','header or volley. Swipe up: bicycle kick']]],['PASS','#ffd21f',[['TAP','pass'],['HOLD','through ball'],['SWIPE UP','high pass or cross'],['SWIPE DOWN','no-look pass'],['PASS, RUN, PASS','one-two!']]],
 ['TRICK','#59b8ff',[['TAP','the right trick for now'],['TAP + STICK SIDE','step-over or roulette'],['TAP + STICK BACK','stop and go'],['SWIPE UP','rainbow flick'],['SWIPE SIDE','elastico'],['SWIPE DOWN','drag back'],['TAP TAP','explosive cut'],['HOLD SHOOT, THEN TRICK','fake shot']]],['NO BALL','#ff8a6a',[['TACKLE','close: tackle. Far: slide'],['SWITCH','change player'],['CUT OFF','win the pass, or run back'],['PUSH','shoulder to shoulder'],['⚡','when full: Lightning Realm!']]]];
function moves(){el('agrid').innerHTML=GUIDE.map(([t,c,l])=>`<section style="--c:${c}"><h3>${t}</h3>${l.map(([a,b])=>`<p><b>${a}</b><span>${b}</span></p>`).join('')}</section>`).join('');el('amoves').hidden=false}
function theEnd(){const w=M.won,a=my.ar,had=totalStars(),s=w>0?(V.th||V.co||V.fly?3:2):1;a.n++;if(w>0)a.w++;a.best=Math.max(a.best,M.score[0]);a.lv=clamp(a.lv+(w>0?1:w<0?-1:0),0,8);G.stars['g-arena']=Math.max(s,G.stars['g-arena']||0);localStorage.setItem('acs-stars',JSON.stringify(G.stars));keep();const fresh=w>0&&RPG.REALMS.find(r=>RPG.NEED[r]===a.w);if(fresh)a.realm=fresh;keep();const item=newLoot(had,totalStars());if(item)localStorage.setItem('acs-new',1);
 el('eh').textContent=w>0?'YOU WIN!':w<0?'SO CLOSE!':'A DRAW!';el('es').innerHTML=stars(s);el('en').textContent=M.score.join(' - ');const n=Object.keys(M.stat.beat||{}).length,g=Object.keys(M.stat.goal||{}).length;
 el('el').textContent=w>0?(s<3?'WIN WITH A HEADER, A ONE-TWO OR A POWER SHOT FOR 3 STARS!':'THREE STARS! EVEN TURBO THE TORTOISE CLAPPED!'):w<0?'THEY WERE LUCKY. AND WE ARE STUBBORN. AGAIN!':'NOBODY WON. THE PIZZA IS STILL WAITING!';
 el('ex').textContent=fresh?`NEW: ${RPG.REALM[fresh].n}!`:item?'NEW IN THE LOCKER':n>2?`DIFFERENT TRICKS: ${n}`:'';el('ex').hidden=!el('ex').textContent;el('aend').hidden=false;Sound.play(w>0?'champion':'title');if(w>0)Sound.good()}
const quit=()=>home();
RPG.buttons=()=>{const b=(id,d,u,m)=>{const e=el(id);e.onpointerdown=v=>{v.preventDefault();if(skipGoal())return;capture(e,v);e.classList.add('down');d(v)};e.onpointerup=v=>{e.classList.remove('down');u?.(false)};e.onpointercancel=v=>{e.classList.remove('down');u?.(true)};if(m)e.onpointermove=m};
 b('rshoot',e=>shootDown(e),shootUp,shootMove);b('rpass',passDown,passUp,passMove);b('rskill',skillDown,skillUp,skillMove);b('rawake',awaken);
 const d=el('rpad');d.onpointerdown=e=>{if(!skipGoal())padDown(e)};d.onpointermove=padMove;d.onpointerup=d.onpointercancel=padUp;el('arena').addEventListener('pointerdown',e=>{if(e.target===el('arena'))skipGoal()});
 el('rpause').onclick=()=>pause(true);el('presume').onclick=()=>pause(false);el('pagain').onclick=()=>kick_();el('pmoves').onclick=moves;el('mclose').onclick=()=>{el('amoves').hidden=true};el('pmenu').onclick=quit;el('eagain').onclick=()=>kick_();el('emenu').onclick=quit;
 const t=(id,k)=>el(id).onclick=()=>{my.ar[k]=!my.ar[k];keep();toggles();Sound.good()};t('tcalm','calm');t('tlite','lite');t('taim','help');$('arenago').onclick=()=>G.state==='title'&&RPG.enter();el('rlist').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=b.dataset.r;rtip(r);if(!open_(r))return Sound.bad();Sound.good();my.ar.realm=r;keep();[...el('rlist').children].forEach(q=>q.classList.toggle('on',q===b))};el('rgo').onclick=()=>RPG.play();el('rback').onclick=()=>{el('realms').hidden=true;Sound.good()};
 addEventListener('blur',()=>{if(M&&!V.end&&G.state==='arena'&&!G.hold)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&M&&!V.end&&G.state==='arena'&&!G.hold)pause(true)})};
RPG.test={get V(){return V},get M(){return M},hold,shootDown,shootMove,shootUp,passDown,passMove,passUp,skillDown,skillMove,skillUp,trickGo,awaken,pause,moves,again:()=>kick_()};
})();
