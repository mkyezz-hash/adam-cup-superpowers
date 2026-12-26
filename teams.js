// Rival teams. Each has a trick, and a weakness a child can spot.
const TEAMS={
 red:{name:'TRAINING',hands:0x19b859,kit:{shirt:0xd2202c,trim:0x7c0d1c,shorts:0x2a0a16,sock:0x24101c,boot:0x22222c,look:{iris:'#6b1f12'}},
  foes:[[4,1,0x2a2030,0x5b4a66,1],[7,0,0x7a3b16,0xb8662c,0],[5,3,0x15151c,0x3d3d52,1]],
  captain:{number:9,skin:2,hair:0xd9dfee,shine:0xffffff,look:{iris:'#a01818',brow:'#6d7488',plaster:1}},
  keeper:{skin:0,hair:0xc4501a,shine:0xf08a3c,shirt:0x1c9a50,trim:0x0d5f34,shorts:0x0d3b28,sock:0x1c9a50,glove:0xf2f2f2,look:{iris:'#1d5a2c',brow:'#7a2c0c'}}},
 // Ice: slippery patches slow Adam. Weakness: steer round the ice, and shoot OVER the low ice wall. A powered-up Adam melts the ice.
 ice:{name:'ICE',cold:1,wall:1,hint:'up',blocked:p=>p.y<1.62&&Math.abs(p.x)<2.3,theme:{pitch:[0x4d8f99,0x78b5b8],crowd:[0x6bc7fa,0xe6f5ff,0x295ccc],sky:0x000000,air:0xf2fcff,fall:-1.2},kit:{num:0x16305f,shirt:0x8fdcff,trim:0xffffff,shorts:0xeaf7ff,sock:0x4fb4ea,boot:0x2a4f9c,look:{iris:'#1b62b8',brow:'#3a5d8c'}},
  foes:[[3,2,0xbfe4ff,0xffffff,0],[6,1,0x3f8fe0,0xa8e0ff,1],[8,0,0xe6f4ff,0xffffff,0]],
  captain:{number:11,num:0xffffff,skin:2,shirt:0x1b3a7a,trim:0x2f74c8,shorts:0x16305f,sock:0x8fdcff,hair:0xe4f5ff,shine:0xffffff,look:{iris:'#0d7fd0',brow:'#6f9cc4',lash:1}},
  keeper:{skin:0,hair:0xe6f4ff,shine:0xffffff,shirt:0x3a63c8,trim:0x9fe4ff,shorts:0x22418c,sock:0x3a63c8,glove:0xc8f2ff,look:{iris:'#1b62b8',brow:'#6f8fb4'}}},
 // Shadow: every defender and the keeper bring two see-through copies. Weakness: copies have no shadow on the grass and cannot touch the ball.
 shadow:{name:'SHADOW',k:1.1,sway:2.0,decoys:1,hands:0x8a4dff,theme:{pitch:[0x3a3a6e,0x4d4d8a],crowd:[0x7a4fd0,0x2c2350,0xb89cff],sky:0x1c0636,air:0xa678ff,fall:.35},kit:{shirt:0x3a2670,trim:0x9a6bff,shorts:0x1c1436,sock:0x6a45c0,boot:0x120c20,look:{iris:'#7a3cff',brow:'#1a1030'}},
  foes:[[2,2,0x241a3c,0x6a4fae,0],[4,0,0x18122a,0x4a3a80,1],[6,3,0x5a3fae,0xa98cff,0]],
  captain:{number:13,skin:2,hair:0x140e24,shine:0x8a5cff,look:{iris:'#9a4dff',brow:'#140e24'}},
  keeper:{skin:0,hair:0x3a2670,shine:0x9a6bff,shirt:0x15101f,trim:0x9a6bff,shorts:0x15101f,sock:0x3a2670,glove:0xb89cff,look:{iris:'#7a3cff',brow:'#1a1030'}}},
 // Magnet: while the magnets are RED they pull Adam and the ball. Weakness: wait for BLUE, then run past and shoot.
 magnet:{name:'MAGNET',k:1.0,pull:1,hands:0xff4a4a,blocked:()=>G.mag,theme:{pitch:[0x55707c,0x6d8a94],crowd:[0xe0404a,0xc9d2dc,0x3a6ad0],sky:0x14060c,air:0xffb0a8,fall:0},kit:{num:0x20283c,shirt:0xc4ccd8,trim:0xe0323c,shorts:0x2b3350,sock:0xe0323c,boot:0x30343e,look:{iris:'#b02028',brow:'#20242e'}},
  foes:[[5,1,0x20242e,0x5c6678,1],[8,0,0xb02a30,0xff7a70,0],[3,3,0x15181f,0x4a5262,1]],
  captain:{number:12,num:0xffffff,skin:0,shirt:0xc8242e,trim:0x8e1620,shorts:0xaab3c2,hair:0xc8202c,shine:0xff8a80,look:{iris:'#2050c0',brow:'#5a1018'}},
  keeper:{skin:1,hair:0x2a50b0,shine:0x7aa4ff,shirt:0xd02a34,trim:0xffffff,shorts:0x30343e,sock:0xd02a34,glove:0x4a7af0,look:{iris:'#2050c0',brow:'#15244e'}}},
 // Fire: lines of flame with one gap; flames cover the top of the goal. Weakness: run through the gap and shoot LOW.
 fire:{name:'FIRE',k:1.1,flames:1,hint:'down',hands:0xff8a1a,blocked:p=>p.y>fireLine(),theme:{pitch:[0x7a4430,0x935a3c],crowd:[0xff7a1a,0xffd21f,0xb02418],sky:0x3a0e04,air:0xffa030,fall:1.4},kit:{num:0x5a100c,shirt:0xf0641a,trim:0xffd21f,shorts:0x7a1410,sock:0xffb01a,boot:0x2a1010,look:{iris:'#b84a08',brow:'#5a1c08'}},
  foes:[[7,1,0xd83a10,0xffa030,0],[2,0,0x7a1c0c,0xe0602a,1],[9,3,0xff9a1a,0xffe070,0]],
  captain:{number:14,num:0xffffff,trim:0xa82014,skin:1,hair:0xff5a10,shine:0xffe060,look:{iris:'#a8480a',brow:'#7a1c08',lash:1}},
  keeper:{skin:3,hair:0xffc21a,shine:0xfff0a0,shirt:0x9a1a14,trim:0xffb01a,shorts:0x2a1010,sock:0x9a1a14,glove:0xffb01a,look:{iris:'#b84a08',brow:'#8a5a08'}}},
 // Robots: they learn where Adam shot and guard that corner. Weakness: shoot somewhere new.
 robots:{name:'ROBOTS',k:1.05,learn:1,hands:0x20e0d0,blocked:p=>G.learned.includes(zone(p)),theme:{pitch:[0x1c6670,0x258088],crowd:[0xdfe7ee,0x19c8c0,0x5a6a80],sky:0x02161c,air:0x50ffe8,fall:.8},kit:{shirt:0x6f8299,trim:0x149a96,shorts:0x39465a,sock:0xaab6c4,boot:0x232c3a,look:{robot:'#40ffe8'}},
  foes:[[101,4,0x5a6a80,0x9fb0c4,1],[202,4,0x19a8a0,0x80fff0,0],[303,4,0x5a6a80,0x9fb0c4,1]],
  captain:{number:404,skin:4,shirt:0x149a96,trim:0x0d7a78,shorts:0xd4dee8,hair:0x18c8ff,shine:0xe0fcff,look:{robot:'#ffcf30'}},
  keeper:{skin:4,hair:0x39465a,shine:0x8ea0b8,shirt:0x2a3648,trim:0x40ffe8,shorts:0x1a2230,sock:0x2a3648,glove:0x40ffe8,look:{robot:'#ff5a4a'}}}
};
const CUP=['ice','shadow','magnet','fire','robots'];
const squads={};let team=TEAMS.red,ice;
function useTeam(id){
 people.forEach(p=>S.remove(p.o));team=TEAMS[id];G.team=id;id=team.base||id;
 const Q=squads[id]??=(()=>{const mk=(m,o)=>{const c=makeToon(m,rivalKit({...team.kit,...o}));c.meshes.body.renderOrder=c.meshes.line.renderOrder=3;return new Actor(c)};
  const q={foes:team.foes.map(([number,skin,hair,shine,short],i)=>{const girl=SQUAD[id]?.girls.includes(i);return{a:mk(squadModel(id,i)||G.models[short?'short':'spiky'],{id:girl?id+'g':id,number,skin,hair,shine,...girl&&{look:{...team.kit.look,lash:1}}})}}),captain:mk(captainModel(id)||G.models[team.captain.short?'short':'spiky'],{id:id+'cap',captain:1,...team.captain}),keeper:mk(squadModel(id,'k')||G.models.short,{id:id+'gk',number:1,keeper:1,...team.keeper})};
  return q})();
 if(id==='magnet')Q.captain.o.scale.set(1.13,1.05,1.12);if(team.family)dressFamily(Q);if(team.big)dressBig(Q);if(team.decoys)for(const a of[...Q.foes.map(f=>f.a),Q.captain,Q.keeper])a.ghosts??=[-1,1].map(s=>addGhost(a,s));if(team.legend)Q.crown??=addCrown(Q.captain,{ice:-.03,shadow:-.03,magnet:-.05,fire:.20}[id]);if(Q.crown)Q.crown.visible=!!team.legend;
 foes=Q.foes;captain=Q.captain;keeper=Q.keeper;people.length=0;people.push(adam,captain,keeper,...foes.map(f=>f.a));people.forEach(p=>S.add(p.o));G.people={adam,captain,keeper};G.foes=foes;
 world.theme(team);fx.handsC.value=hex(team.hands||0x19b859);const T=team.theme;ice.snow.visible=!!T&&!G.lite;if(T){ice.air.c.value=hex(T.air);ice.air.fall.value=T.fall}setPlace()}

// ---------- ice ----------
function makeIce(){
 const mat=()=>new THREE.ShaderMaterial({uniforms:{m:{value:0},sd:{value:Math.random()*9}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv*2.-1.;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec2 u;varying vec3 w;uniform float m,sd;void main(){float a=atan(u.y,u.x),r=length(u)/(.86+.07*sin(a*5.+sd)+.05*sin(a*9.-sd*2.))+m*1.1;if(r>1.)discard;vec3 c=vec3(.66,.90,1.);float s=fract((w.x+w.z*.55)*.42);c=mix(c,vec3(.93,.99,1.),step(.62,s)*step(s,.80)+step(.86,s)*step(s,.90));float k=min(abs(sin(w.x*1.7+sin(w.z*1.3)*1.6+sd)),abs(sin(w.z*1.1-w.x*.7+sd*3.)));c=mix(c,vec3(.40,.70,.92),step(k,.035));c=mix(c,vec3(.98),step(.90,r));c=mix(c,vec3(.25,.55,.85),step(.965,r));gl_FragColor=vec4(c,.93);}',transparent:true,depthWrite:false});
 const g0=new THREE.Group();S.add(g0);const geo=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),patches=Array.from({length:10},()=>{const p=new THREE.Mesh(geo,mat());p.renderOrder=1;p.visible=false;g0.add(p);return p});
 // the keeper's ice wall
 const wall=new THREE.Group(),c1=toonMat(0x86d8ff,{transparent:true}),c2=toonMat(0xc2f0ff,{transparent:true}),K=inkMat(.035,0x1c5fa8);[-1.95,-1.45,-.95,-.5,0,.5,.95,1.45,1.95].forEach((x,i)=>{const h=[1.15,1.4,1.2,1.5,1.3,1.5,1.2,1.4,1.1][i];const g=new THREE.CylinderGeometry(.27,.36,h,6);const a=g.attributes.position;for(let j=0;j<a.count;j++)if(a.getY(j)>h/2-.01&&Math.hypot(a.getX(j),a.getZ(j))<.01)a.setY(j,h/2+.22);g.computeVertexNormals();solid(wall,g,i%2?c1:c2,K,x,h/2,(i%2)*.16,0,i*.7,(i-4)*-.015,3)});
 wall.position.set(0,0,GOAL-1.75);wall.visible=false;S.add(wall);c1.uniforms.a.value=c2.uniforms.a.value=.90;
 const up=new THREE.Sprite(new THREE.SpriteMaterial({map:(()=>{const c=canvasOf(128,128),g=c.getContext('2d');g.lineJoin='round';g.lineWidth=16;g.strokeStyle='#04102b';g.fillStyle='#ffd21f';g.beginPath();g.moveTo(64,14);g.lineTo(112,66);g.lineTo(82,66);g.lineTo(82,114);g.lineTo(46,114);g.lineTo(46,66);g.lineTo(16,66);g.closePath();g.stroke();g.fill();return texOf(c)})(),depthTest:false}));up.renderOrder=33;up.scale.setScalar(.75);up.visible=false;S.add(up);
 // snow drifts past the camera, wrapping round it
 const air={t:world.T,h:{value:900},c:{value:hex(0xffffff)},fall:{value:-1.2}},n=260,p=new Float32Array(n*3).map(Math.random),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const snow=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:air,vertexShader:'uniform float t,h,fall;void main(){vec3 b=vec3(26.,12.,26.);vec3 q=position*b+vec3(sin(t*.7+position.y*20.)*.8,t*fall*(.7+position.x),t*.5);q=mod(q-cameraPosition,b)-b*.5+cameraPosition;vec4 v=viewMatrix*vec4(q,1.);gl_PointSize=min(14.,.055*h/max(.5,-v.z));gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 c;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(c,.85);}',transparent:true,depthWrite:false}));snow.frustumCulled=false;snow.renderOrder=8;S.add(snow);
 return {group:g0,patches,wall,up,snow,air}}
function layIce(){ice.patches.forEach((p,i)=>{p.visible=!!team.cold&&i<7;p.material.uniforms.m.value=0;p.melt=0;if(i>=7)return;const z=[9,20,26,36,41,50,65][i]+Math.random()*2,s=i%2?1:-1;p.position.set(s*(1.2+Math.random()*4.2),.014+i*.001,z);p.scale.set(2.3+Math.random()*1.2,1,1.9+Math.random()*1);p.rotation.y=Math.random()*3});ice.wall.visible=ice.up.visible=false;G.wall=0}
const LP=v3();
function onIce(dt){if(!team.cold)return false;let on=false;for(const p of ice.patches){if(!p.visible)continue;if(p.melt){p.melt+=dt*1.6;p.material.uniforms.m.value=p.melt;if(p.melt>1)p.visible=false;continue}LP.copy(adam.pos).sub(p.position).applyAxisAngle(v3(0,1,0),-p.rotation.y);if(Math.hypot(LP.x/p.scale.x,LP.z/p.scale.z)<.86){if(G.powered){p.melt=.01;Sound.hiss(3000,600,.5,.2,1);fx.spark(p.position.clone().setY(.2),24,0xe8fbff,3,.3,.9,1.5,1.5)}else on=true}}return on}
function iceTrail(f,n){if(!team.cold)return;const p=ice.patches[7+n];p.visible=true;p.melt=0;p.material.uniforms.m.value=0;p.position.copy(f.a.pos).addScaledVector(f.dir,2.6).setY(.03);p.scale.set(.75,1,3);p.rotation.y=Math.atan2(f.dir.x,f.dir.z)}
const walled=p=>!G.wallGone&&!!team.blocked?.(p);
function wallTick(rdt){ice.group.visible=world.group.visible;if(!team.wall||G.wallGone)return;const want=['aim','strike','cutin','flight','clash','saved','comet','bend','home','dragon','cross','volley','draw','drawn'].includes(G.state)||G.state==='live'&&LV?.wall?1:0;G.wall+=(want-G.wall)*(1-Math.exp(-rdt*7));ice.wall.visible=G.wall>.02;ice.wall.scale.y=Math.max(.01,G.wall);
 if(want&&!G.sangWall){G.sangWall=true;Sound.freeze();fx.spark(ice.wall.position.clone().setY(.5),40,0xc8f4ff,5,.22,.8)}
 }
function shatter(){if(team.blocked&&!team.wall)G.wallGone=true;if(!ice.wall.visible||G.wallGone)return;G.wallGone=true;G.wall=0;keeper.pos.y=0;ice.wall.visible=false;Sound.shatter();for(let i=-4;i<=4;i++)fx.spark(ice.wall.position.clone().add(v3(i*.5,.7,0)),12,i%2?0x9fe4ff:0xe8fbff,7,.42,1.1,-9,2.5)}
