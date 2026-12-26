// Adam's five powers. "shot" powers change the next strike; "move" powers work while running.
const icon=d=>`<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${d}"/></svg>`;
const POWERS={
 bolt:{name:'LIGHTNING SHOT',kind:'shot',cost:100,col:0x0a5cea,glow:0x1a73ff,trail:[0x1b7dff,0xbdf4ff],icon:icon('M13.5 1 4 14h6.5L9 23 20 9.5h-7z')},
 flash:{name:'FLASH STEP',kind:'move',cost:50,col:0x0aa6d8,glow:0x18c8ff,trail:[0x12c4ff,0xffffff],icon:icon('M12 3l9 9-9 9v-5.5H8v-7h4z M1 8.5h5V11H1z M3 13h3v2.500H3z')},
 comet:{name:'COMET CURVE',kind:'shot',cost:100,col:0xe8590c,glow:0xff8a1a,trail:[0xff6a10,0xfff0a8],icon:icon('M2 2c7 0 13 2 16.500 7.500A6.500 6.500 0 1 1 9 17C8.500 11 6 6 2 2z M15 12.500a3 3 0 1 0 .01 0z')},
 lift:{name:'GRAVITY LIFT',kind:'move',cost:75,col:0x7a2be0,glow:0xa24dff,trail:[0x8a3cff,0xf0d8ff],icon:icon('M12 1l8 9h-5v6H9v-6H4z M4 18.500h16V21H4z')},
 dragon:{name:'THUNDER DRAGON',kind:'shot',cost:100,col:0x067a86,glow:0x20e0c8,trail:[0x10d8c0,0xffffff],icon:icon('M2 15l6-5-3-8 6 5 2-6 3 6.500 4 2.500 3 5-3 2.500-5-1 2 2.500-6 1-3 3.500-1-5z M14.500 9.500l-1 2.500 3 .2z')}
};
const ORDER=['bolt','flash','comet','lift','dragon'];
const owned=()=>G.mode!=='match'||G.cup?ORDER:ORDER.slice(0,1+G.won);
const cost=()=>POWERS[G.pick].cost;
function setPick(p){G.pick=p;$('power').querySelector('b').innerHTML=POWERS[p].icon;$('hold').hidden=owned().length<2||!!G.seen.pick;energy(0)}

// ---------- the POWER button: tap to use, hold to choose ----------
let holdT=0;
function powerDown(){if(G.picking)return closePick();if(owned().length<2)return usePower();holdT=G.real+.32;G.holding=true}
function powerUp(e){if(!G.holding)return;if(G.picking){G.holding=false;const o=e&&e.clientX!=null&&document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-p]');if(o)choose(o.dataset.p);return}G.holding=false;usePower()}
function openPick(){if(!['run','live','start'].includes(G.state)||G.powered){G.holding=false;return}G.picking=true;saw('pick');$('hold').hidden=true;const b=$('picker');b.innerHTML=owned().map(p=>`<button data-p="${p}" class="${p===G.pick?'now':''}" style="--c:#${POWERS[p].glow.toString(16).padStart(6,'0')}">${POWERS[p].icon}<span>${tr(POWERS[p].name).replace(' ','<br>')}</span></button>`).join('');b.hidden=false}
function closePick(){G.picking=G.holding=false;$('picker').hidden=true}
function choose(p){if(owned().includes(p)){setPick(p);G.chosen=p;Sound.good()}closePick()}
function pickTick(){if(G.holding&&!G.picking&&G.real>holdT)openPick();if(G.picking&&!['run','live','start'].includes(G.state))closePick()}

function usePower(){const P=POWERS[G.pick];if(G.energy<P.cost||G.powered||!['run','live'].includes(G.state)||G.dodge||LV?.mv||LV?.own==='mate'||LV?.pass||LV?.free&&POWERS[G.pick].kind!=='shot')return;hint('power',0);
 fx.tint(P);if(P.kind==='move'){energy(-P.cost);G.short=!!G.seen['cast-'+G.pick];return startCast()}
 G.powered=G.pick;$('power').classList.remove('full');$('power').classList.add('on');Sound.charge();fx.boom(adam.pos.clone().setY(.8),2.6,P.glow);fx.spark(adam.pos.clone().setY(.7),40,P.glow,6,.22,.8);adam.face('grit');world.hype.value=.6;saw('power');G.flare=.9}

// ---------- cut-in shared by all powers ----------
function hideWorld(){fx.back.visible=true;world.group.visible=false;fx.warn.forEach(w=>w.visible=false);fx.bang.visible=false;people.forEach(p=>{p.o.visible=p===adam;p.shade.visible=false})}
function showWorld(){fx.back.visible=false;world.group.visible=true;people.forEach(p=>{p.o.visible=p.shade.visible=true});moveName()}
function startCast(){if(G.air)land();FM.vis=people.map(q=>q.o.visible);FM.gone=0;go('cast');G.cast=G.pick;moveName(POWERS[G.cast].name);Sound.charge();hideWorld();G.slowTo=1}
const targets=r=>foes.filter(f=>!['sit','late','tumble','float'].includes(f.st)&&f.a.pos.z>adam.pos.z-1&&f.a.pos.z<adam.pos.z+r);
const captainNear=r=>!G.beaten&&captain.pos.z>adam.pos.z&&captain.pos.z<adam.pos.z+r;

// ---------- Comet Curve: swipe to bend the ball ----------
function swipe(s){if(G.state!=='bend'||G.st<.12)return false;if(s!==-G.cs){pop('OTHER WAY!','sad');return true}fx.arrow.visible=false;$('tap').hidden=true;pop('CURVE!','gold');Sound.whoosh();Sound.good();G.bent=true;G.from=ball.position.clone();go('home');return true}
const curve=(a,b,c,d,k,o)=>{const i=1-k;return o.set(0,0,0).addScaledVector(a,i*i*i).addScaledVector(b,3*i*i*k).addScaledVector(c,3*i*k*k).addScaledVector(d,k*k*k)};
function glow(k=1){fx.orb.visible=true;fx.orb.material.uniforms.k.value=1;fx.orb.position.copy(ball.position);fx.orb.scale.setScalar(.36*k+Math.sin(G.real*47)*.03)}
function flop(k){const s=smooth(clamp(k));keeper.ease=30;keeper.set('dive');keeper.side=G.cs;keeper.tilt(turn(0,0,-G.cs*1.32*s),.55);keeper.pos.x=lerp(G.kx,-G.cs*2.3,s);keeper.pos.y=Math.sin(s*Math.PI*.8)*.3}

const MORE={
 cast(dt,rdt){castScene(rdt)},
 flash(dt){const L=G.path,n=L.length-1,k=clamp(G.st/(.15*n)),i=Math.min(n-1,Math.floor(k*n)),q=k*n-i,p=adam.pos;p.lerpVectors(L[i],L[i+1],q);adam.yaw=Math.atan2(L[i+1].x-L[i].x,L[i+1].z-L[i].z);adam.phase+=dt*30;adam.effort=1.2;adam.lean=0;adam.ease=40;adam.set('sprint');vel.set(0,0,6);dribble(.2);
  G.trailAt=p.clone().setY(.75);fx.spark(G.trailAt,2,POWERS.flash.glow,2.5,.2,.4,0,0);if(i!==G.sub){G.sub=i;Sound.whoosh();fx.boom(p.clone().setY(.7),1.1,POWERS.flash.glow)}
  G.hits=G.hits.filter(h=>{if(h.a.pos.z>p.z)return true;Sound.bonk();h.a.face('dizzy');if(h.f){h.f.dir=v3(0,0,-1);h.f.st='tumble';h.f.t=0}else{G.beaten=true;drop(h.a)}energy(5);fx.spark(h.a.pos.clone().setY(1),14,0xffd21f,3,.22,.7);return false});
  if(!frontCam("flash",k))look(v3(p.x*.6,3.4,p.z-5.4),v3(p.x*.8,.8,p.z+4),62,10);if(k>=1){G.hits.forEach(h=>{if(!h.f){G.beaten=true;drop(h.a)}});G.trailAt=null;adam.yaw=0;adam.ease=16;fx.trail=0;pop('FLASH!','gold');G.slow=.5;go('run')}},
 comet(dt){G.ft+=dt;const k=clamp(G.ft/.62);G.slowTo=.55;adam.set('kick',Math.min(1,.62+G.st));curve(G.from,G.c1,G.c1,G.mid,smooth(k)*.5+k*.5,ball.position);ball.position.y+=Math.sin(k*Math.PI)*.4;glow();roll(dt*26,v3(-G.cs,0,.3).normalize());fx.spark(ball.position,1,0xffa040,1.6,.22,.5,0,0);keeper.pos.x=lerp(G.kx,-G.cs*1.3,smooth(k));keeper.set('keeper');
  if(!frontCam("comet",k))look(v3(ball.position.x*.7,2.4,ball.position.z-5.2),v3(ball.position.x*.72,1.2,GOAL),60,9);if(k>=1){go('bend');fx.arrow.visible=true;fx.arrow.scale.set(-G.cs*.72,.72,1);$("tap").style.top="84%";$('tap').textContent='SWIPE!';$('tap').style.left='50%';$('tap').hidden=false;Sound.warn()}},
 bend(dt,rdt){G.slowTo=.05;ball.position.addScaledVector(v3(-G.cs*.6,.05,2.2),dt);glow(1.15);if(Math.random()<.6)fx.spark(ball.position,1,0xffd070,2,.2,.4,0,0);flop(G.st/1.4*.45);fx.arrow.position.x=-G.cs*((G.real*1.1)%1*.5-.25);look(v3(0,2.3,GOAL-15),v3(ball.position.x*.55,1.2,GOAL),58,4);
  if(G.st>2.6+.4*G.help){fx.arrow.visible=false;$('tap').hidden=true;G.bent=false;G.from=ball.position.clone();go('home')}},
 home(dt){const k=clamp(G.st/.5),w=G.bent;G.slowTo=.62;glow();fx.spark(ball.position,1,0xffa040,1.6,.22,.5,0,0);flop(.45+k*.55);
  if(w)curve(G.from,v3(G.from.x-G.cs*1.6,2.6,GOAL-5),v3(G.to.x*.4-G.cs*1.4,2.5,GOAL-2.2),G.to,k,ball.position);else ball.position.lerpVectors(G.from,v3(-G.cs*7,3,GOAL+3),k);
  look(v3(G.cs*1.5,2.0,GOAL-11),v3(ball.position.x*.4,1.2,GOAL),52,5);if(k>=1){if(w)return goal();fx.orb.visible=false;saved('SO CLOSE!')}},
 dragon(dt){const T=1.05,k=clamp(G.st/T),e=k*k*.45+k*.55;G.slowTo=k<.8?.62:.5;adam.set('kick',Math.min(1,.62+G.st));ball.position.lerpVectors(G.from,G.to,e);ball.position.y+=Math.sin(e*Math.PI)*1.3;glow(1.1);roll(dt*30,v3(0,0,1));
  dragon.fly(ball.position,G.from,G.real,k);if(Math.random()<.8)fx.spark(ball.position,2,0x7ffbe6,3,.22,.5,0,0);world.hype.value=1;
  if(k>.35){keeper.face('shock');keeper.set('ready')}if(k>.72){if(!G.sub){G.sub=1;shatter();Sound.bonk()}const q=clamp((k-.72)/.28);keeper.set('ball');tumble(keeper,q,1,.8);keeper.pos.x=G.kx+(G.to.x>G.kx?-1:1)*q*1.6}
  const b=ball.position;if(!frontCam("dragon",k))look(v3(b.x*.5+3.4,2.7+k*.4,Math.min(b.z-5.8,GOAL-8)),v3(b.x*.7,1.5,b.z+1.5),62,8);if(k>=1){drop(keeper);dragon.leave=1;goal()}}
};
// the road of the Flash Step: also drawn on the grass before it starts
function flashPlan(){const p=adam.pos,h=targets(15).map(f=>({f,a:f.a}));if(captainNear(17))h.push({a:captain});h.sort((a,b)=>a.a.pos.z-b.a.pos.z);const hits=h.slice(0,2),end=clamp(Math.max(p.z+9,...hits.map(q=>q.a.pos.z+2.6)),0,GOAL-13),n=4,s=p.x>0?-1:1,path=[p.clone()];for(let i=1;i<=n;i++)path.push(v3(clamp(p.x*(1-i/n)+(i<n?(i%2?s:-s)*3.1:0),-WIDE+1,WIDE-1),0,lerp(p.z,end,i/n)));return {hits,path}}
function startFlash(){G.dazzle=true;const p=adam.pos,P=flashPlan();G.hits=P.hits;G.path=P.path;G.sub=0;go('flash');G.slowTo=1;G.trailAt=p.clone().setY(.75);fx.trail=2;Sound.thunder()}
function startLift(){G.dazzle=true;go('run');Sound.lift();const h=targets(50);h.forEach(f=>{f.st='float';f.t=0;f.top=2.1+Math.random()*.7;f.a.face('shock')});if(captainNear(24)){G.capT=0;G.beaten=true;captain.face('shock')}
 fx.wave.position.set(adam.pos.x,.05,adam.pos.z);fx.wave.visible=true;fx.wave.t=0;pop('UP!','gold');world.hype.value=.7;if(!h.length&&G.capT==null)fx.spark(adam.pos,20,0xa24dff,4,.2,.8,3)}
// weightless: up, bob and roll about, then a soft bump back down. Returns true when finished.
function float(a,t,top,seed){const up=smooth(clamp(t/.7)),down=smooth(clamp((t-4.6)/.45)),h=(up*(1-down))*(top+Math.sin(t*2+seed)*.15);a.set('ball');if(t>.5)a.set('dive');a.tilt(turn(Math.sin(t*.9+seed)*.7*up*(1-down),t*.8,Math.sin(t*1.3+seed)*.6*up*(1-down)),.6);a.c.root.position.y+=h;a.shade.scale.setScalar(1-.45*up*(1-down));if(Math.random()<.5)fx.spark(a.pos.clone().setY(Math.random()*h),1,0xc98bff,.7,.34,.7,2.5,.6);if(t>5.05){a.shade.scale.setScalar(1);Sound.bonk();fx.boom(a.pos.clone().setY(.4),.8,0xa24dff);drop(a);return true}return false}

// ---------- effects that belong to the powers ----------
const toonMat=(c,o={})=>new THREE.ShaderMaterial({uniforms:{c:{value:hex(c)},a:{value:1},sun:SUNU},vertexShader:'varying vec3 n;void main(){n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c,sun;uniform float a;varying vec3 n;void main(){float d=dot(normalize(n),sun);gl_FragColor=vec4(d>.62?mix(c,vec3(1.),.35):d>.05?c:c*.58,a);}',...o});
const inkMat=(w,c=0x04122b)=>new THREE.ShaderMaterial({uniforms:{c:{value:hex(c)}},vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*${w.toFixed(3)},1.);}`,fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}',side:THREE.BackSide});
function solid(parent,geo,mat,ink,x=0,y=0,z=0,rx=0,ry=0,rz=0,ro=7){const g=new THREE.Group();for(const m of[ink,mat]){const o=new THREE.Mesh(geo,m);o.renderOrder=ro;o.frustumCulled=false;g.add(o)}g.position.set(x,y,z);g.rotation.set(rx,ry,rz);parent.add(g);return g}
let dragon;
function makeDragon(scene){
 const N=84,M=9,root=new THREE.Group(),P=new Float32Array(N*M*3),Nn=new Float32Array(N*M*3),U=new Float32Array(N*M*2),ix=[];
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){U.set([j/(M-1),i/(N-1)],(i*M+j)*2);if(i<N-1&&j<M-1){const a=i*M+j;ix.push(a,a+1,a+M,a+1,a+M+1,a+M)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(ix);
 const vs=w=>`varying vec3 n;varying vec2 u;void main(){n=normal;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*${w},1.);}`;
 const body=new THREE.ShaderMaterial({uniforms:{sun:SUNU,t:{value:0},a:{value:1}},vertexShader:vs('0.'),side:THREE.DoubleSide,fragmentShader:`varying vec3 n;varying vec2 u;uniform vec3 sun;uniform float t;void main(){float top=abs(u.x-.5)*2.;vec3 c=vec3(.06,.62,.70);float s=u.y*46.;vec2 q=vec2(fract(u.x*8.+.5*mod(floor(s),2.))-.5,fract(s));c=mix(c,vec3(.03,.42,.56),step(.40,length(q-vec2(0.,.1))));if(top<.10)c=vec3(1.,.80,.16);if(top>.68)c=mix(vec3(.98,.90,.62),vec3(.86,.70,.38),step(.78,fract(u.y*60.)));c*=dot(normalize(n),sun)>.0?1.:.62;float z=abs(fract(u.y*5.-t*1.6)-.5);c=mix(c,vec3(.75,1.,.95),step(z,.05));gl_FragColor=vec4(c,1.);}`});
 const ink=new THREE.ShaderMaterial({vertexShader:vs('.035'),fragmentShader:'void main(){gl_FragColor=vec4(.01,.06,.14,1.);}',side:THREE.BackSide});
 const flip=new THREE.Mesh(g,ink),skin=new THREE.Mesh(g,body);for(const m of[flip,skin]){m.frustumCulled=false;m.renderOrder=7;root.add(m)}
 // head: looks towards +Z
 const H=new THREE.Group(),teal=toonMat(0x10a0b4),pale=toonMat(0xf6e2a0),gold=toonMat(0xffc928),white=toonMat(0xffffff),black=new THREE.MeshBasicMaterial({color:hex(0x14060a)}),red=toonMat(0xd8283c),mane=toonMat(0x7dfbe4),K=inkMat(.028),k2=inkMat(.014);
 solid(H,new THREE.SphereGeometry(.42,20,14).scale(1,.86,1.05),teal,K);solid(H,new THREE.CapsuleGeometry(.23,.34,6,14).rotateX(Math.PI/2).scale(1.12,.72,1),teal,K,0,.02,.52);solid(H,new THREE.SphereGeometry(.13,12,8),teal,k2,.13,.13,.80);solid(H,new THREE.SphereGeometry(.13,12,8),teal,k2,-.13,.13,.80);
 const jaw=new THREE.Group();jaw.position.set(0,-.16,.12);H.add(jaw);solid(jaw,new THREE.CapsuleGeometry(.19,.36,6,12).rotateX(Math.PI/2).scale(1.05,.5,1),pale,K,0,-.10,.34);solid(jaw,new THREE.CapsuleGeometry(.11,.30,4,10).rotateX(Math.PI/2).scale(1,.4,1),red,k2,0,-.01,.36);jaw.rotation.x=.38;
 for(const s of[-1,1]){solid(H,new THREE.ConeGeometry(.05,.17,6),white,k2,s*.15,-.17,.74,Math.PI);solid(H,new THREE.ConeGeometry(.04,.13,6),white,k2,s*.19,-.15,.52,Math.PI);solid(H,new THREE.ConeGeometry(.085,.72,8),gold,k2,s*.24,.50,-.28,-.95,0,-s*.25);solid(H,new THREE.ConeGeometry(.05,.30,6),gold,k2,s*.32,.62,-.20,-.1,0,-s*.7);
  solid(H,new THREE.SphereGeometry(.165,14,10).scale(1,1,.6),white,k2,s*.24,.27,.27,-.25,s*.35);const e=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),black);e.position.set(s*.25,.28,.375);e.renderOrder=7;H.add(e);solid(H,new THREE.BoxGeometry(.36,.07,.14),teal,k2,s*.25,.43,.28,-.1,s*.3,s*.38);
  for(let i=0;i<4;i++)solid(H,new THREE.ConeGeometry(.12,.55+.1*(i%2),5),mane,k2,s*(.20+.09*i),.24-.18*i,-.34,-1.75,0,-s*(.15+.28*i));
  const w=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(s*.18,.06,.82),v3(s*.5,.16,.80),v3(s*.75,.02,.45),v3(s*.95,.22,.05)]),16,.022,5);const m=new THREE.Mesh(w,gold);m.renderOrder=7;H.add(m)}
 root.add(H);root.visible=false;scene.add(root);
 const pts=Array.from({length:N},()=>v3()),up=v3(),t=v3(),r=v3(),b=v3(),q=v3();
 function build(size){for(let i=0;i<N;i++){const u=i/(N-1);t.subVectors(pts[Math.max(0,i-1)],pts[Math.min(N-1,i+1)]);if(t.lengthSq()<1e-8)t.set(0,0,1);t.normalize();r.crossVectors(v3(0,1,0),t);if(r.lengthSq()<1e-4)r.set(1,0,0);r.normalize();b.crossVectors(t,r);const R=size*(.30*Math.pow(1-u,.55)*(.72+.28*smooth(clamp(u*7)))+.012);
   for(let j=0;j<M;j++){const a=j/(M-1)*Math.PI*2-Math.PI,c=Math.cos(a),s=Math.sin(a),fin=j===(M-1)/2&&i%4<1&&i>2?1.75:1;q.copy(r).multiplyScalar(s).addScaledVector(b,c);const k=(i*M+j)*3;P[k]=pts[i].x+q.x*R*fin;P[k+1]=pts[i].y+q.y*R*fin;P[k+2]=pts[i].z+q.z*R*fin;Nn[k]=q.x;Nn[k+1]=q.y;Nn[k+2]=q.z}}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;H.position.copy(pts[0]);t.subVectors(pts[0],pts[3]).normalize();up.copy(pts[0]).add(t);H.lookAt(up);H.scale.setScalar(size)}
 return {root,leave:0,
  // wraps round Adam during the cut-in
  coil(p,k,time){root.visible=true;body.uniforms.t.value=time;jaw.rotation.x=.25+.3*smooth(k);for(let i=0;i<N;i++){const u=i/(N-1),h=smooth(clamp(k*1.25)),a=1.15+(1-h)*3-u*8.6+Math.sin(time*2+u*5)*.06,rad=.95+.35*Math.sin(u*3.1);pts[i].set(p.x+Math.sin(a)*rad,lerp(-1.2,1.95,h)*(1-u)+.1*Math.sin(time*3+u*9),p.z-.35+Math.cos(a)*rad*.8)}
   pts[0].set(p.x+.98,lerp(-1,1.50,smooth(clamp(k*1.25))),p.z+.50);for(let i=1;i<9;i++)pts[i].lerp(v3(pts[0].x+.02*i,pts[0].y-.02*i*i*.25,pts[0].z-.085*i),1-i/9);build(.82);H.lookAt(p.x-2.2,1.75,p.z+4.2)},
  // any path: f(0..1) gives the points from head to tail, aim the point it looks at
  shape(f,size,time,aim,open=.4){root.visible=true;body.uniforms.t.value=time;jaw.rotation.x=open;for(let i=0;i<N;i++)pts[i].set(...f(i/(N-1)));build(size);H.lookAt(aim())},
  // the ball rides in its jaws; the body winds along the path behind
  fly(ballP,from,time,k){root.visible=true;body.uniforms.t.value=time;jaw.rotation.x=.55;const d=v3().subVectors(ballP,from).setY(0);d.lengthSq()<.01?d.set(0,0,1):d.normalize();const side=v3(d.z,0,-d.x),L=2+k*7;for(let i=0;i<N;i++){const u=i/(N-1),a=u*10-time*7,w=.95*smooth(clamp(u*3));pts[i].copy(ballP).addScaledVector(d,-.95-u*L).addScaledVector(side,Math.sin(a)*w);pts[i].y=Math.max(.32,ballP.y+.25+Math.cos(a)*w*.8+smooth(clamp(u*2))*.7)}build(1.15);H.lookAt(v3().copy(H.position).add(d))},
  // after the goal it swoops up into the sky
  update(dt,time){if(!this.leave)return;this.leave+=dt;const s=this.leave-1;if(s>2.2){this.leave=0;root.visible=false;return}body.uniforms.t.value=time;const o=v3(0,2,GOAL+1);for(let i=0;i<N;i++){const u=i/(N-1),z=s*1.25-u*1.1,a=z*5.5;z>0?pts[i].set(o.x+Math.sin(a)*(1.5+z*1.8),o.y+z*z*5.5,o.z+1.8-Math.cos(a)*(1+z)):pts[i].set(o.x,o.y+z*.3,o.z+z*8)}build(1.25)},
  hide(){root.visible=false;this.leave=0}}
}
function makePowerFX(){
 const s=new THREE.Shape([[-.42,-.10],[.08,-.10],[.08,-.28],[.46,0],[.08,.28],[.08,.10],[-.42,.10]].map(p=>new THREE.Vector2(...p))),a=new THREE.Group();
 for(const[k,c]of[[1.0,0xffd21f]]){const g=new THREE.ShapeGeometry(s),back=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:hex(0x04102b),depthTest:false,side:THREE.DoubleSide}));back.scale.set(1.13,1.28,1);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:hex(c),depthTest:false,side:THREE.DoubleSide}));m.renderOrder=2;back.renderOrder=1;a.add(back,m)}
 a.position.y=-.34;a.visible=false;fx.hud.add(a);fx.arrow=a;
 fx.wave=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.ShaderMaterial({uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){float r=length(u);float a=step(abs(r-.90),.06)+step(abs(r-.72),.025)+.18*step(r,.9);if(r>1.)discard;gl_FragColor=vec4(.64,.30,1.,a*(1.-k)*.9);}',transparent:true,depthWrite:false}));fx.wave.renderOrder=2;fx.wave.visible=false;S.add(fx.wave);
 dragon=makeDragon(S)
}
