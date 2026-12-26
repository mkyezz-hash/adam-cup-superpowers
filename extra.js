// Two players on one device, the locker with rewards for cup stars, and the Legend Cup.
// ---------- Legend Cup: the same five clubs, each with two tricks at once ----------
Object.assign(TEAMS,{
 x1:{...TEAMS.ice,name:'PHANTOM',base:'ice',legend:['ice','shadow'],k:1.1,decoys:1,sway:1.6},
 x2:{...TEAMS.shadow,name:'ECLIPSE',base:'shadow',legend:['shadow','magnet'],k:1.1,pull:1,blocked:()=>G.mag},
 x3:{...TEAMS.magnet,name:'POLAR',base:'magnet',legend:['magnet','ice'],k:1.1,cold:1},
 x4:{...TEAMS.fire,name:'STEAM',base:'fire',legend:['fire','ice'],k:1.15,cold:1},
 x5:{...TEAMS.robots,name:'LEGENDS',base:'robots',legend:['robots','fire'],k:1.15,flames:1,decoys:1}});
const LEG=['x1','x2','x3','x4','x5'],cupList=()=>G.cup?LEG:CUP,cupWon=()=>G.cup?G.lw:G.won,totalStars=()=>Object.values(G.stars).reduce((a,b)=>a+b,0);

// a little gold crown on the captain's head, for Legend teams
function addCrown(a,up=0){const g=new THREE.Group(),p=new THREE.CylinderGeometry(.17,.15,.13,20,1,true),q=p.attributes.position;
 for(let i=0;i<q.count;i++)if(q.getY(i)>0&&i%2)q.setY(i,.15);p.computeVertexNormals();solid(g,p,toonMat(0xffc928,{side:THREE.DoubleSide}),inkMat(.014),0,0,0,0,0,0,3);const j=G.models.spiky.joints.findIndex(b=>b.name==='head');g.applyMatrix4(G.models.spiky.joints[j].inv.clone().multiply(new THREE.Matrix4().makeTranslation(0,TUNE.crown+up,-.03)));a.c.rig.bones[j].add(g);return g}

// ---------- two players ----------
const SIDES=[{name:'BLUE',css:'#37a8ff',shirt:KIT_ADAM.cShirt,bolt:KIT_ADAM.cBolt,shorts:KIT_ADAM.cShorts},{name:'RED',css:'#ff5a4a',shirt:hex(0x8a0f1c),bolt:hex(0xffb52e),shorts:hex(0x5c0a14)}];
function wear(i){const s=SIDES[i],u=adam.c.u;u.cShirt.value=s.shirt;u.cBolt.value=s.bolt;u.cShorts.value=s.shorts;u.cSock.value=KIT_ADAM.cSock;u.cNum.value=KIT_ADAM.cNum}
function duoPlay(){Sound.start();G.duo=[[],[]];G.en=[40,40];G.helps=[0,0];G.turn=0;G.learned=[];G.mode='duo';G.best=0;setPick('bolt');turnScreen()}
const good=a=>a.filter(Boolean).length;
function duoNext(){const[a,b]=G.duo,A=good(a),B=good(b),ra=Math.max(0,5-a.length),rb=Math.max(0,5-b.length);if((ra||rb)?(A>B+rb||B>A+ra):(a.length===b.length&&A!==B)){const w=A>B?0:1;if(!G.best)return duoResult(w);wear(best.turn);return startReplay(()=>duoResult(w))}if(a.length===b.length&&a.length>=8){wear(0);return duoResult(-1)}G.turn=1-G.turn;turnScreen()}
function turnScreen(){const n=Math.min(G.duo[0].length,G.duo[1].length)%5,s=SIDES[G.turn];useTeam(CUP[n]);Sound.play('title');G.help=G.helps[G.turn];wear(G.turn);begin(true);go('turn');screens('turnof');pops();camCut=true;$('turnof').querySelector('h2').textContent=s.name+"'S TURN";$('turnof').style.setProperty('--p',s.css);duoBoard($('turnof').querySelector('.duo'))}
function duoBoard(el){el.innerHTML=SIDES.map((s,p)=>`<p class="${p===G.turn?'now':''}" style="--p:${s.css}"><b>${s.name}</b>${Array.from({length:Math.max(5,G.duo[0].length,G.duo[1].length)},(_,i)=>`<i class="${i<G.duo[p].length?(G.duo[p][i]?'yes':'no'):''}"></i>`).join('')}</p>`).join('')}
function duoGo(){if(G.state!=='turn')return;Sound.play(G.team);screens('hud');G.energy=G.en[G.turn];world.score(G.goals=good(G.duo[G.turn]));pips();begin(true)}
MORE.turn=function(){adam.set('hero');adam.face('grin');foes.forEach(f=>f.a.o.visible=false);look(v3(adam.pos.x-.95+Math.sin(G.real*.5)*.2,1.1,adam.pos.z+4.4),v3(adam.pos.x-.95,.85,adam.pos.z),36,99)};
function duoResult(w){wear(Math.max(0,w));begin(false);go('result');G.won_=true;camCut=true;world.score(0,0,w<0?'A TIE!':'WIN!');const r=$('result');r.classList.remove('last');r.querySelector('h2').textContent=w<0?'A TIE!':SIDES[w].name+' WINS!';$('rs').innerHTML='<div class="duo"></div>';G.turn=w;duoBoard($('rs').firstChild);$('prize').hidden=true;$('more').hidden=false;$('more').textContent='AGAIN';screens('result');Sound.play('champion');Sound.goal();fx.conf.visible=true;fx.conf.material.uniforms.o.value.set(0,0,2)}

// ---------- the locker: balls, boots and shot trails, opened by the total of cup stars ----------
const LOOT={ball:[[0,'CLASSIC','#f2f0ec','#17171a'],[4,'LAVA','#3a1512','#ff7a1a'],[10,'GALAXY','#2c1d78','#7af0ff'],[18,'GOLD','#ffc928','#8a5208']],
 boots:[[0,'PURPLE','#573aa3','#f56e14'],[2,'LIME','#8ee01c','#123a8a'],[8,'ICE','#7fd8ff','#ffffff'],[14,'GOLD','#ffc21a','#d02a1a'],[24,'NIGHT','#15102a','#ff4ad8']],
 trail:[[0,'AIR','#ffffff','#bfe8ff'],[6,'FIRE','#ff6a12','#ffe070'],[12,'RAINBOW','#ff4a5a','#40c8ff'],[21,'NEON','#18ff9a','#ffffff']]};
const lootOf=k=>LOOT[k][G.loot[k]||0],css=h=>hex(parseInt(h.slice(1),16));
function dress(){const b=lootOf('boots'),u=adam.c.u;u.cBoot.value=css(b[2]);u.cLace.value=css(b[3]);u.cLaceS.value=css(b[3]).multiplyScalar(.75);const m=spin.children[0].material.uniforms,B=lootOf('ball');m.ca.value=css(B[2]);m.cb.value=css(B[3])}
function shotTrail(){const t=lootOf('trail');if(!G.loot.trail)return G.lastTrail=1;fx.trailCol(css(t[2]),css(t[3]));return G.lastTrail=2}
function trailTick(){if(G.loot.trail===2&&fx.trail===2&&!G.powered&&G.state!=='flash'&&!(G.state==='replay'&&best.bolt)){const h=(G.real*.9)%1;fx.trailCol(new THREE.Color().setHSL(h,1,.55),new THREE.Color().setHSL((h+.35)%1,1,.75))}}
const ICONS={ball:l=>`<circle cx="50" cy="50" r="42" fill="${l[2]}" stroke="#04102b" stroke-width="5"/><path d="M50 30l19 14-7 22H38l-7-22zM50 8v22M91 40L69 44M76 84L62 66M24 84l14-18M9 40l22 4" fill="${l[3]}" stroke="${l[3]}" stroke-width="5"/>`,
 boots:l=>`<path d="M12 26h34l8 20c16 6 34 8 36 28H12z" fill="${l[2]}" stroke="#04102b" stroke-width="5" stroke-linejoin="round"/><path d="M40 34l12-5M45 45l13-6M52 54l12-8" stroke="${l[3]}" stroke-width="6"/><path d="M12 76h78v8H12z" fill="#fff"/>`,
 trail:l=>`<path d="M6 34C34 20 50 52 72 34M4 52c30-12 44 12 66 0M8 70c26-14 44 10 62-4" fill="none" stroke="${l[2]}" stroke-width="9" stroke-linecap="round"/><circle cx="78" cy="50" r="17" fill="${l[3]}" stroke="#04102b" stroke-width="4"/>`};
function locker(){G.lootNew=false;localStorage.removeItem('acs-new');screens('locker');useTeam('red');begin(true);go('locker');camCut=true;pops();lockerDraw()}
function lockerDraw(){const n=totalStars();wearKit();$('ln').textContent=n;$('shelves').innerHTML=PAGES[page].map(k=>`<div>${LOOT[k].map((l,i)=>{const ok=lootOpen(l,n);return `<button data-loot="${k}" data-i="${i}" ${ok?'':'disabled'} class="${(G.loot[k]||0)===i?'now':''}" aria-label="${l[1]} ${k}"><svg viewBox="0 0 100 100">${ok?ICONS[k](l):LOCK}</svg><b>${ok?l[1]:l.ch?'CHAPTER '+l.ch:'★ '+l[0]}</b></button>`}).join('')}</div>`).join('')}
function lockerPick(b){const k=b.dataset.loot;G.loot[k]=+b.dataset.i;localStorage.setItem('acs-loot',JSON.stringify(G.loot));dress();wearKit();Sound.good();lockerDraw();if(k==='trail'){fx.clear();G.demo=G.real}}
MORE.locker=function(){foes.forEach(f=>f.a.o.visible=false);const p=adam.pos;adam.set('hero');adam.face('joy');look(v3(p.x-1.42,1.0,p.z+4.4),v3(p.x-1.42,.78,p.z),36,99);const u=G.real-(G.demo??-9);if(u<1.6){const a=u*7;ball.position.set(p.x+Math.cos(a)*.95,.75+Math.sin(u*4)*.35,p.z+Math.sin(a)*.95);fx.trail=shotTrail()}else{fx.trail=0;ball.position.set(p.x-.37,.18,p.z+.19)}};
// a new item whose star count was just reached
function newLoot(before,after){for(const k in LOOT)for(const l of LOOT[k])if(l[0]>before&&l[0]<=after)return [k,l];return null}
