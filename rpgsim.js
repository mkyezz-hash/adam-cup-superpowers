// THE FOOTBALL MATCH: the rules. Nothing is drawn here, and nothing that is drawn can change a result: the pictures only read this.
// Fixed steps of 1/60 s. Adam's team (0) plays towards z = 84, the rivals (1) towards z = 42. s = +1 is a player's own left.
(()=>{
const DT=1/60,FAR=84,NEAR=42,SIDE=13.3,HW=3.2,HH=2.35,R=.18,GR=11,CAP=1.15;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),st=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},hy=Math.hypot,near=a=>Math.atan2(Math.sin(a),Math.cos(a));RPG.st=st;
const goalOf=t=>t?NEAR:FAR,ownOf=t=>t?FAR:NEAR,dirOf=t=>t?-1:1;                 // where a team shoots, what it defends, and the way it runs
const dist=(a,b)=>hy(a.x-b.x,a.z-b.z);
RPG.K={DT,FAR,NEAR,SIDE,HW,HH,R,goalOf,ownOf};

RPG.match=(o={})=>{
 let seed=o.seed??(Math.random()*1e9|0);const rnd=()=>{seed=seed*16807%2147483647||7;return seed/2147483647};
 const pl=(id,t,x,z,q={})=>({id,t,x,z,y:0,px:x,pz:z,vx:0,vz:0,yaw:t?Math.PI:0,st:1,act:null,cool:0,stun:0,boost:0,free:0,sp:6.8,stance:'jockey',held:0,...q});
 const M={t:0,clock:o.time??60,score:o.score??[2,2],phase:'kick',pt:0,ev:[],q:[],inn:{x:0,z:0},ctrl:0,meter:o.meter??15,awake:0,realm:o.realm||'lightning',owner:null,last:0,touch:null,hist:[],good:[],aims:[],kinds:[],aim:null,call:0,hold:false,golden:false,stat:{},won:0,easy:o.easy??true,lv:o.lv??2,
  ball:{x:0,y:R,z:54,vx:0,vy:0,vz:0,spin:0,wob:0,px:0,py:R,pz:54},
  ps:[pl('adam',0,0,53.4,{sp:7.1}),pl(o.mate||'nico',0,-6,58,o.mate==='santiago'?{sp:7.3}:{}),pl('younis',0,0,43.2,{keep:1,sp:4.6}),...(o.rivals||['wall','hunter']).map((r,i)=>pl(r,1,i?-3:2,i?63:68,{...RPG.RIVAL[r]})),pl('guardian',1,0,82.6,{keep:1,sp:4.8})]};
 const B=M.ball,P=M.ps,ADAM=P[0];M.rnd=rnd;
 const emit=(k,d={})=>M.ev.push({k,...d}),count=(k,n)=>{(M.stat[k]??={})[n]=(M.stat[k][n]||0)+1};
 const field=t=>P.filter(p=>p.t===t&&!p.keep),keeper=t=>P.find(p=>p.t===t&&p.keep),me=()=>P[M.ctrl],mateOf=p=>P.find(q=>q.t===p.t&&!q.keep&&q!==p);
 const foesOf=p=>P.filter(q=>q.t!==p.t),nearestFoe=(p,max=99,front=false)=>{let b=null,d=max;for(const q of foesOf(p)){if(q.keep||q.stun>0)continue;const D=dist(p,q);if(front&&(q.z-p.z)*dirOf(p.t)<-.6)continue;if(D<d){d=D;b=q}}return b};
 const fwd=p=>[Math.sin(p.yaw),Math.cos(p.yaw)];
 // ---------- energy: variety is worth more than repeating ----------
 const gain=(k,n=1)=>{const r=M.good.filter(g=>g===k).length;M.good.push(k);if(M.good.length>6)M.good.shift();if(M.awake>0)return;const was=M.meter,g=(RPG.GAIN[k]||0)*n*.5**r;M.meter=cl(M.meter+g,0,100);if(was<100&&M.meter>=100)emit('full')};
 const tire=(p,c)=>p.st=cl(p.st-c*(M.awake>0&&p===ADAM?.5:1));

 // ---------- the ball: where will it be? ----------
 const accel=(b,o)=>{const v=hy(b.vx,b.vz);o[0]=-b.vz*b.spin*.42;o[1]=b.vx*b.spin*.42;if(b.wob){const w=Math.sin(M.t*17+b.wob*9)*7*Math.min(1,v/18);o[0]+=w}return v};
 const A=[0,0];
 function fly(b,dt){const v=accel(b,A);if(b.y>R+.02||b.vy>0){b.vy-=GR*dt;b.vx+=A[0]*dt;b.vz+=A[1]*dt}else{const f=Math.max(0,1-(.30+1.5/Math.max(.6,v))*dt);b.vx=b.vx*f+A[0]*dt*.5;b.vz=b.vz*f+A[1]*dt*.5;b.spin*=1-dt*1.6;b.wob=0}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;let hit=0;if(b.y<R){b.y=R;if(b.vy<-1.1){hit=-b.vy;b.vy*=-.56;b.vx*=.84;b.vz*=.84;b.spin*=.6;b.wob=0}else b.vy=0}return hit}
 function path(n=26,d=.08){const b={...B},o=[];for(let i=0;i<n;i++){for(let j=0;j<2;j++)fly(b,d/2);if(Math.abs(b.x)>SIDE-R){b.x=Math.sign(b.x)*(SIDE-R);b.vx*=-.62}o.push({x:b.x,y:b.y,z:b.z,t:(i+1)*d})}return o}
 M.path=path;
 const meet=(p,W,top=1.0)=>{for(const q of W){if(q.y>top)continue;if(hy(q.x-p.x,q.z-p.z)<(p.sp||6.5)*q.t+.7)return q}return W[W.length-1]};

 // ---------- owning the ball ----------
 // who of us touched it since the rivals had it: Younis, a friend and Adam in one move is the Golden Triangle
 M.link=new Set();
 function links(p){if(p.t===1){M.link.clear();M.tri=M.ctr=0;return}if(M.last===1&&!M.link.has(p.id))M.link.clear();M.link.add(p.id);if(p===ADAM&&!M.tri&&M.link.size>2){M.tri=1;p.boost=Math.max(p.boost,1.1);count('team','triangle');gain('triangle');emit('triangle',{p})}}
 function give(p){const was=M.owner;links(p);M.owner=p;M.last=p.t;M.touchT=0;p.held=0;B.spin=B.wob=0;if(was!==p)emit('own',{p});
  if(M.shot&&M.shot.p.t!==p.t)M.shot=null;const pa=M.pass;M.pass=null;
  if(p.t===0&&!p.keep){if(pa&&pa.to===p&&pa.from!==p){if(p===ADAM&&M.one&&M.t-M.one.t<3.4&&hy(ADAM.x-M.one.x,ADAM.z-M.one.z)>2.4){emit('combo',{n:RPG.PASS.onetwo,from:{x:M.one.x,z:M.one.z}});count('pass','onetwo');gain('onetwo');p.boost=1.1}else{gain('pass');count('got',pa.k)}M.one=pa.from===ADAM&&p!==ADAM?{t:M.t,x:ADAM.x,z:ADAM.z}:null}
   if(p===ADAM)M.ctrl=0;if(pa&&pa.t!==0){emit('win',{p,n:RPG.DEF.intercept});gain('intercept');count('def','intercept')}M.call=0}
  else if(p.t===1&&pa?.t===0){emit('lose',{p})}if(p.t===1&&was?.t===0||p.keep)M.one=null;if(p.t===1)M.fresh=M.t}
 const free_=(p,t)=>{p.free=t;if(M.owner===p)M.owner=null};
 // the foot pushes the ball, the ball rolls, the player catches up: between two touches it can be taken
 function carry(p,dt){const D=dist(B,p);M.touchT-=dt;p.held+=dt;if(D>(M.easy&&p.t===0?2.5:1.9)||B.y>1.3){M.owner=null;p.free=.05;emit('loose',{p});return}if(M.touchT>0)return;const v=hy(p.vx,p.vz),[fx,fz]=fwd(p),wild=p===ADAM&&M.awake>0?.8:1,T=v>4?.25:.17,lead=(v<.8?.48:.50+v*.055)*wild,q=.3*T/(1-Math.exp(-.3*T))*1.03;M.touchT=T;const tx=p.x+p.vx*T+fx*lead,tz=p.z+p.vz*T+fz*lead;B.vx=(tx-B.x)/T*q;B.vz=(tz-B.z)/T*q;const l=hy(B.vx,B.vz);if(l>12){B.vx*=12/l;B.vz*=12/l}B.vy=0;B.y=Math.max(R,Math.min(B.y,.3));if(v>4)emit('touch')}
 function putAt(p,l,dt,f=22){const [fx,fz]=fwd({yaw:p.act.y0}),x=p.x+fz*l[0]+fx*l[2],z=p.z-fx*l[0]+fz*l[2];let vx=(x-B.x)*f,vz=(z-B.z)*f;const n=hy(vx,vz);if(n>17){vx*=17/n;vz*=17/n}B.vx=vx;B.vz=vz;B.y=R+(l[1]||0);B.vy=0}

 // ---------- moving ----------
 const top=p=>p.sp*(M.owner===p?.91:1)*(.84+.16*cl(p.st/.4))*(p===ADAM&&M.awake>0?RPG.REALM[M.realm].speed:1)*(p.boost>0?1.24:1)*(p===me()&&M.aim?.5:1)*(p.t===1?M.skill*(M.awake>0&&!p.keep?RPG.REALM[M.realm].slow||1:1):1)*(p===P[1]&&M.awake>0?RPG.REALM[M.realm].team||1:1);
 function run(p,dx,dz,k,dt,face){const n=hy(dx,dz)||1,m=top(p)*k;const tx=dx/n*m,tz=dz/n*m,ax=tx-p.vx,az=tz-p.vz,a=hy(ax,az),mx=(k<.1?30:p===ADAM&&M.awake>0?38:M.owner===p?24:28)*dt;const f=a>mx?mx/a:1;p.vx+=ax*f;p.vz+=az*f;
  const v=hy(p.vx,p.vz);let y=face??(v>.7?Math.atan2(p.vx,p.vz):p.yaw);p.yaw=near(p.yaw+near(y-p.yaw)*(1-Math.exp(-dt*13)));if(k>.1)p.st=cl(p.st+dt*(p.boost>0?.0:.055));else p.st=cl(p.st+dt*.13)}
 const goTo=(p,x,z,k,dt,face)=>{const dx=x-p.x,dz=z-p.z,d=hy(dx,dz);run(p,dx,dz,d<.25?0:Math.min(1,d/1.1)*k,dt,face)};
 const facing=p=>Math.atan2(B.x-p.x,B.z-p.z);
 const act=(p,k,T,o={})=>{p.act={k,t:0,T,y0:p.yaw,s:1,...o};return p.act};
 const down=(p,T,k='stumble')=>{p.stun=T;act(p,k,T);if(M.owner===p)free_(p,T)};

 // ---------- tricks ----------
 const danger=p=>{let b=null,d=3.4;for(const q of foesOf(p)){if(q.keep||q.stun>0)continue;const D=dist(p,q),[fx,fz]=fwd(p),f=((q.x-p.x)*fx+(q.z-p.z)*fz)/(D||1);if(D<d&&(f>-.25||q.act)){d=D;b=q}}return b};M.danger=danger;
 function trick(p,m,s){const Q=RPG.DRIB[m];if(!Q||p.act||M.owner!==p&&!(dist(p,B)<1.1&&B.y<.8))return false;if(p.st<Q.cost*.6){emit('tired',{p});return false}
  M.owner=p;tire(p,Q.cost);act(p,'skill',Q.T,{m,s,y0:p.yaw,near:danger(p)});emit('skill',{p,m,s});count('skill',m);return true}
 function judge(p,a){const Q=RPG.DRIB[a.m],f=danger(p)||a.near;a.done=1;if(!f||f.stun>0||dist(p,f)>4)return;const n=M.hist.slice(f.study?-9:-4).filter(x=>x===a.m).length+(f.copy&&M.hist[M.hist.length-1]===a.m?1:0),late=f.act?.k==='tackle'&&f.act.t<.30;let v=Q.win[f.act?.k==='tackle'?'lunge':f.stance]??0;
  if(a.m==='fake'&&hy(p.x,goalOf(p.t)-p.z)>24)v-=.25;v-=n*.24;if(p.st<.3)v-=.18;if(late)v+=.14;if(M.awake>0)v+=RPG.REALM[M.realm].skill;v-=.035*Math.max(0,M.lv-2);if(f.big>1&&a.m==='rainbow')v-=.12;if(f.over&&(a.m==='stopgo'||a.m==='drag'))v+=.25;if(f.like==='lane')v+=.10;if(f.study&&!M.hist.includes(a.m))v+=.10;const [fx,fz]=fwd({yaw:a.y0}),mom=(f.vx*fz-f.vz*fx)*a.s;v+=mom<-.8?.08:mom>1.6?-.08:0;
  M.hist.push(a.m);if(M.hist.length>12)M.hist.shift();
  if(v>0){down(f,cl(.32+v*.75,.34,.85));f.act.dir=-a.s;emit('beat',{p,f,m:a.m,late,big:v>.4});gain('beat',late?1.3:1);count('beat',a.m);p.boost=Math.max(p.boost,.35+(Q.boost||0));if(M.duel){M.duel.won=1;gain('duel')}}
  else{emit('read',{p,f,m:a.m,n});f.cool=0;f.sure=.6}}
 function skillStep(p,a,k,dt){const Q=RPG.DRIB[a.m],[fx,fz]=fwd({yaw:a.y0}),in_=k<.3?.55:1;let f=Q.fwd,s=Q.side*a.s*in_;if(Q.stop)f=k<Q.stop?.3:Q.fwd;if(a.m==='nutmeg')s*=Math.cos(k*3.14)*1.2;if(M.awake>0){f*=1.12;s*=1.12}p.vx+=((fx*f+fz*s)-p.vx)*(1-Math.exp(-dt*20));p.vz+=((fz*f-fx*s)-p.vz)*(1-Math.exp(-dt*20));p.yaw=a.y0;
  if(!a.done&&k>.34)judge(p,a);
  if(Q.off&&k>Q.off){if(!a.off){a.off=1;M.owner=null;p.free=a.m==='rainbow'?.44:.26;M.last=p.t;const v=a.m==='rainbow'?7.6:9.2;B.vx=fx*v+(a.m==='nutmeg'?0:0);B.vz=fz*v;if(a.m==='rainbow'){B.y=.5;B.vy=4.9}emit('flick',{p,m:a.m})}}
  else if(M.owner===p)putAt(p,Q.b(k,a.s),dt);
  if(k>=1){p.act=null;p.cool=.10;M.touchT=0}}
 // the realm's own move: a dash that carries the ball past people. Twice is fine; after that they wait for him
 function dash(p){if(p.act||M.owner!==p||p.st<.08)return false;const L=M.realm;tire(p,L==='golden'?.10:.16);M.stepT=M.t;
  if(L==='robot'){const f=danger(p);if(f){const st=f.act?.k==='tackle'?'lunge':f.stance,l=Object.keys(RPG.DRIB).filter(m=>m!=='drag'&&!M.hist.slice(-2).includes(m)).sort((x,y)=>(RPG.DRIB[y].win[st]||0)-(RPG.DRIB[x].win[st]||0)),[fx,fz]=fwd(p);emit('dash',{p});return trick(p,l[0],((f.x-p.x)*fz-(f.z-p.z)*fx)>0?-1:1)}p.boost=.6;emit('dash',{p});return true}
  if(L==='golden'){const q=P[1];q.boost=1.4;if(q.stun<=0){emit('dash',{p,q});q.want=null;return pass(p,'through')||true}}
  if(L==='ice'){let n=0;for(const q of foesOf(p))if(!q.keep&&q.stun<=0&&dist(p,q)<4.6){down(q,.75);emit('beat',{p,f:q,m:'freeze'});n++}p.boost=.7;emit('dash',{p,n});return true}
  if(L==='magnet'){for(const q of foesOf(p)){const d=dist(p,q);if(!q.keep&&d<3.6){q.vx+=(q.x-p.x)/d*9;q.vz+=(q.z-p.z)/d*9;if(!q.act)q.stun=.35}}p.boost=.8;emit('dash',{p});return true}
  if(L==='shadow'){M.fool=.95;M.ghost={x:p.x,z:p.z,vx:p.vx,vz:p.vz,t:.95}}const i=M.inn,m=hy(i.x,i.z),y=m>.25?Math.atan2(i.x,i.z):p.yaw;p.yaw=y;M.steps=(M.steps||0)+1;act(p,'dash',L==='shadow'?.20:.27,{y0:y,x0:p.x,z0:p.z});emit('dash',{p});count('skill','thunderstep');return true}
 function dashStep(p,a,k){const [fx,fz]=fwd({yaw:a.y0}),v=17.5*(1-k*.5);p.vx=fx*v;p.vz=fz*v;B.x=p.x+fx*.62;B.z=p.z+fz*.62;B.y=R;B.vx=p.vx;B.vz=p.vz;B.vy=0;
  if(!a.done)for(const q of foesOf(p))if(!q.keep&&q.stun<=0&&dist(p,q)<(M.realm==='fire'?2.1:1.5)){if(M.realm==='shadow'){a.done=1;continue}if(M.steps>2&&q===P[4]){a.done=1;emit('read',{p,f:q,m:'step',n:M.steps-2});q.sure=.6;q.cool=0}else{if(M.realm==='fire'){const d=dist(p,q)||1;down(q,1.0);q.vx=(q.x-p.x)/d*7;q.vz=(q.z-p.z)/d*7}else down(q,.75);emit('beat',{p,f:q,m:'thunderstep'})}}
  if(k>=1){p.act=null;p.cool=.08;p.vx*=.6;p.vz*=.6;M.touchT=0}}

 // ---------- shooting ----------
 // aim.x -1..1 across the goal (+ = left on the pitch), aim.h 0..1; charge 0..1
 function shoot(p,k,aim={},o={}){const Q=RPG.SHOT[k],gz=goalOf(p.t),d=hy(p.x,gz-B.z),c=cl(aim.c??.45);tire(p,Q.cost||.03);let sp=Q.v*(k==='power'?.85+.2*c:k==='quick'?.9+.2*c:1);if(p.t===1)sp*=.78*M.skill;const press=nearestFoe(p,1.7),turned=Math.abs(near(Math.atan2(-p.x,gz-p.z)-p.yaw));
  let x=cl(aim.x??0,-1,1)*(HW-.34),y=aim.h!=null?.2+aim.h*(HH-.46):Q.up;if(k==='low')y=R+.03;
  let err=.10+(press?.22:0)+(turned>1?.25:0)+Math.max(0,d-20)*.05+(p.st<.25?.2:0)+(o.err||0);if(Q.exact){err=.02;const kx=keeper(1-p.t).x;if(Math.abs(x)<1.6)x=(kx>0?-1:1)*(HW-.42)}if(Q.sharp)err*=.5;if(Q.special)err*=.45;if(M.easy&&p.t===0)err*=.65;if(p.t===1)err+=.32-.04*M.lv;
  const a1=rnd()*6.283,e=err*Math.sqrt(rnd());x+=Math.cos(a1)*e*1.4;y+=Math.sin(a1)*e*.7;y=Math.max(R+.02,y);
  const dx=x-B.x,dz=gz-B.z,D=hy(dx,dz);let T;
  if(Q.loft){T=cl(.62+D*.034,.75,1.5);y=1.0;B.vx=dx/T;B.vz=dz/T;B.spin=0}
  else{T=D/sp;B.vx=dx/T;B.vz=dz/T;const b=(Q.bend||0)*(aim.b||(x-p.x>0?-1:1))*(k==='curve'||k==='orbit'?1:.7);B.spin=b;if(b){const f=.42*b*sp*T*.5;const cx=B.vx+B.vz*f/sp*1.0,cz=B.vz-B.vx*f/sp;B.vx=cx;B.vz=cz}}
  B.vy=(y-B.y+.5*GR*T*T)/T;B.wob=Q.wobble?.6+rnd():0;
  // one correction, so that the ball goes where it was aimed, also with spin
  if(Q.bend){for(let i=0;i<3;i++){const b={...B};let n=0;while((gz-b.z)*dirOf(p.t)>0&&n++<150)fly(b,DT);const w=x-b.x;B.vx+=w/T;const g=y-b.y;B.vy+=g/T*.8}}
  const pa=M.pass,via=pa&&pa.t===p.t&&o.air?{p:pa.from,k:pa.k}:null;M.owner=null;p.free=.45;M.last=p.t;M.shot={via,p,k,t:0,T,x,y,from:{x:B.x,z:B.z},quick:!!Q.quick||!!o.quick,special:!!Q.special};M.pass=null;M.aim=null;if(p.t===0){M.aims.push(Math.sign(x)*(Math.abs(x)>1?1:0));if(M.aims.length>8)M.aims.shift();M.kinds.push(k);if(M.kinds.length>8)M.kinds.shift();count('shot',k);if(Math.abs(x)<HW&&y<HH)gain('shot');if(['volley','header','divehead','bicycle'].includes(k))gain('aerial')}
  emit('shot',{p,shot:k,c,sp,via});return true}
 const SWING={quick:.13,power:.20,finesse:.14,low:.15,chip:.14,curve:.16,knuckle:.19,first:.08,volley:.09,bicycle:.16,header:.10,divehead:.14,thunder:.16,meteor:.20,arctic:.14,ghost:.14,orbit:.17,precision:.17,ultimate:.18};
 function swing(p,k,aim,o={}){if(p.act&&p.act.k!=='trap')return false;act(p,'shot',SWING[k]+.26,{shot:k,aim,at:SWING[k],air:o.air,err:o.err,y0:p.yaw});if(!o.air){const y=Math.atan2(cl(aim.x||0,-1,1)*2.6-p.x,goalOf(p.t)-p.z);p.act.y0=y}M.aim=null;return true}
 function shotStep(p,a,k,dt){p.yaw=near(p.yaw+near(a.y0-p.yaw)*(1-Math.exp(-dt*26)));p.vx*=Math.exp(-dt*(a.air?2:6));p.vz*=Math.exp(-dt*(a.air?2:6));
  if(!a.hit){if(a.air){const w=a.t/a.at;B.vx*=.90;B.vz*=.90;B.vy=B.vy*.86;if(dist(p,B)>.5)p.vx+=(B.x-p.x)*8*dt,p.vz+=(B.z-p.z)*8*dt}else if(M.owner===p)putAt(p,[-.10,0,.5],dt);
   if(a.t>=a.at){a.hit=1;if(M.owner===p||a.air&&dist(p,B)<2.0||dist(p,B)<1.4)shoot(p,a.shot,a.aim,{err:a.err,air:a.air})}}
  if(k>=1){p.act=null;p.cool=.05}}
 // a ball in the air or rolling past: which kick fits?
 function airKick(p,aim){const D=dist(p,B),v=hy(B.vx,B.vz),far=M.easy&&p.t===0?1.5:1.2;if(M.owner||p.act||p.stun>0||B.y>1.95&&(aim.c||0)<=.6||D>far||B.y>2.5||p.free>.05)return false;const [fx,fz]=fwd(p),front=((B.x-p.x)*fx+(B.z-p.z)*fz),run_=hy(p.vx,p.vz),gz=goalOf(p.t),back=Math.abs(near(Math.atan2(-p.x,gz-p.z)-p.yaw))>1.7,err=.12+Math.max(0,D-.6)*.45;let k,err_=0;
  if(B.y>1.45)k=(aim.c||0)>.6||back?'bicycle':'header';else if(B.y>1.0)k='header';else if(B.y>.42)k=run_>4.2&&front>.75&&B.y>.5?'divehead':'volley';else if(v>3.5)k='first';else return false;
if((k==='header'||k==='divehead')&&p===ADAM&&P[1].id==='santiago')err_=-.06;if(k==='bicycle')err_=.24+(nearestFoe(p,2)?.2:0);return swing(p,k,aim,{air:1,err:err+err_})}

 // ---------- passing ----------
 function pass(p,k,o={}){const q=o.to||mateOf(p);if(!q||q.stun>0&&!q.keep)return false;const [fx,fz]=fwd(p),dx=q.x-p.x,dz=q.z-p.z,d=hy(dx,dz),behind=(dx*fx+dz*fz)/(d||1)<-.35,first=o.first;let n=k;
  if(k==='ground'&&behind)n='back';if(k==='lob'&&Math.abs(p.x)>6.5&&(p.z-ownOf(p.t))*dirOf(p.t)>25)n='cross';if(first&&n==='ground')n='first';
  act(p,'pass',.34,{pass:n,to:q,at:first?.05:.10,y0:n==='back'||n==='nolook'?p.yaw:Math.atan2(dx,dz),first});return true}
 function kickPass(p,a){const q=a.to,n=a.pass,g=dirOf(p.t);let x=q.x,z=q.z,d=dist(B,q);M.owner=null;p.free=.35;M.last=p.t;B.wob=B.spin=0;
  if(n==='lob'||n==='cross'){if(n==='cross'){x=cl(q.x+q.vx*.8,-4.5,4.5);z=goalOf(p.t)-g*6.2;z=q.z*.35+z*.65;q.spot={x,z,t:2}}else{x+=q.vx*.75;z+=q.vz*.75+g*1.2}d=hy(x-B.x,z-B.z);const T=cl(.62+d*.036,.75,1.45);B.vx=(x-B.x)/T;B.vz=(z-B.z)/T;B.y=Math.max(B.y,.25);B.vy=((n==='cross'?1.05:.5)-B.y+.5*GR*T*T)/T;q.spot={x,z,t:T+.4}}
  else{if(n==='through'){const gx=x*.75,gz=cl(z+g*7.5,NEAR+3,FAR-4.5);x=gx;z=gz;q.spot={x,z,t:1.6}}let T=.5;for(let i=0;i<3;i++){d=hy(x-B.x,z-B.z);T=d/(6.5+d*.48);if(n!=='through'){x=cl(q.x+q.vx*T*.9,-SIDE+.6,SIDE-.6);z=cl(q.z+q.vz*T*.9,NEAR+.8,FAR-.8)}}d=hy(x-B.x,z-B.z)||1;const v=(7.4+d*.50)*(n==='first'?1.15:n==='back'?.92:n==='through'?.94:1);B.vx=(x-B.x)/d*v;B.vz=(z-B.z)/d*v;B.vy=0;B.y=R}
  M.pass={from:p,to:q,t:p.t,k:n,at:M.t};M.fool=n==='nolook'||n==='back'?.38:n==='first'?.22:0;tire(p,.015);if(p.t===0&&!p.keep)count('pass',n);emit('pass',{p,q,pass:n})}
 function passStep(p,a,k,dt){p.vx*=Math.exp(-dt*3);p.vz*=Math.exp(-dt*3);if(!(a.pass==='back'||a.pass==='nolook'))p.yaw=near(p.yaw+near(a.y0-p.yaw)*(1-Math.exp(-dt*24)));if(!a.hit){if(M.owner===p&&!p.keep)putAt(p,[-.05,0,.5],dt);if(a.t>=a.at){a.hit=1;if(M.owner===p||dist(p,B)<1.5)kickPass(p,a)}}if(k>=1)p.act=null}

 // ---------- defending ----------
 function lunge(p,slide){if(p.act||p.cool>0||p.stun>0)return false;const c=M.owner,ld=slide?.28:.16,tx=B.x+(c?c.vx:B.vx)*ld,tz=B.z+(c?c.vz:B.vz)*ld,d=hy(tx-p.x,tz-p.z)||1;tire(p,slide?.12:.06);act(p,slide?'slide':'tackle',slide?.62:.44,{dx:(tx-p.x)/d,dz:(tz-p.z)/d,d,at:p.t===1?p.wind:slide?.05:.04,y0:Math.atan2(tx-p.x,tz-p.z)});emit('lunge',{p,slide});if(p.t===0&&c&&c.t===1&&!c.act&&!c.keep){const L=(M.tk??=[]).filter(t=>M.t-t<4.5);M.tk=[...L,M.t];const f=Math.cos(near(Math.atan2(p.x-c.x,p.z-c.z)-c.yaw));if(f>-.2&&(L.length>0||(slide||hy(p.x-c.x,p.z-c.z)>1.45)&&(c.like==='press'||c.copy))){if(c.copy&&M.hist.length)emit('copied',{p:c,m:M.hist[M.hist.length-1]});act(c,'evade',.40,{s:c.x>0?1:-1,y0:c.yaw});emit('evade',{p:c})}}return true}
 function lungeStep(p,a,k,dt){const sl=a.k==='slide',on=a.t-a.at,go=on>0&&on<(sl?.42:.20);p.yaw=near(p.yaw+near(a.y0-p.yaw)*(1-Math.exp(-dt*20)));const v=go?(sl?9.6:cl(a.d/.20,4,9))*(1-cl(on/(sl?.6:.3))*.6):0;p.vx+=(a.dx*v-p.vx)*(1-Math.exp(-dt*(go?24:10)));p.vz+=(a.dz*v-p.vz)*(1-Math.exp(-dt*(go?24:10)));
  if(p.t===1&&on<0&&a.t<a.at*.7){const c=M.owner,l=-on+.07,tx=B.x+(c?c.vx:B.vx)*l-p.x,tz=B.z+(c?c.vz:B.vz)*l-p.z,d=hy(tx,tz)||1;a.dx=tx/d;a.dz=tz/d;a.d=d;a.y0=Math.atan2(tx,tz)}
  if(go&&!a.hit&&B.y<.95){const fx=p.x+a.dx*(sl?.65:.40),fz=p.z+a.dz*(sl?.65:.40),c=M.owner;let r=p.t===1?(p.reach||.9)*.86:(M.easy?.84:.80)-.025*M.lv;if(sl)r+=.05;
   if(c&&c.t!==p.t){if(c.act?.k==='dash')r=0;const Q=c.act?.k==='skill'&&RPG.DRIB[c.act.m];if(Q&&(Q.safe||c.act.m==='rainbow'))r*=.5;const db=dist(p,B),dc=dist(p,c);if(db>dc+.12)r*=.62;if(c===ADAM&&M.awake>0)r*=.8}
   if((!c||c.t!==p.t)&&hy(B.x-fx,B.z-fz)<r)won(p,a)}
  if(k>=1){p.act=null;p.cool=a.hit?.1:p.t===1?1.05/(p.dare||1)*(1-.05*Math.max(0,M.lv-2)):.35;if(!a.hit&&p.t===1){p.stun=Math.max(p.stun,p.over||.22)}}}
 function won(p,a){a.hit=1;const c=M.owner,sl=a.k==='slide',id=RPG.RIVAL[c?.id];const loose=sl||c?.t===0&&M.easy;M.owner=null;B.vx=a.dx*(sl?5:2.6)+p.vx*.3;B.vz=a.dz*(sl?5:2.6)+p.vz*.3;B.vy=sl?1.2:0;B.spin=0;if(M.shot)M.shot=null;M.pass=null;M.last=p.t;
  if(c){c.free=.55;down(c,sl?.62:.42,sl?'roll':'stumble');M.aim=c===me()?null:M.aim}p.free=0;if(!sl)M.owner=null;emit('steal',{p,c,slide:sl});if(p.t===0){gain(sl?'slide':'tackle');count('def',a.k);if(M.ctrl<2&&P[M.ctrl]!==p)M.ctrl=P.indexOf(p)}else if(c)M.lost=(M.lost||0)+1}
 function shoulder(p){const c=M.owner;if(!c||c.t===p.t||c.keep||dist(p,c)>1.7||p.act||p.cool>0)return false;act(p,'shoulder',.36,{y0:Math.atan2(c.x-p.x,c.z-p.z)});tire(p,.10);const beside=Math.abs(Math.sin(near(Math.atan2(c.x-p.x,c.z-p.z)-c.yaw))),v=(p.st-c.st)*.5+beside*.55+(hy(p.vx,p.vz)>3?.15:0)-(c.big>1?.40:.12)-(c.act?.k==='shoulder'?0:0);emit('shoulder',{p,c,ok:v>0});
  if(v>0){const dx=c.x-p.x,dz=c.z-p.z,d=hy(dx,dz)||1;M.owner=null;down(c,.55);c.vx=dx/d*3.4;c.vz=dz/d*3.4;c.free=.6;p.free=0;B.vx*=.4;B.vz*=.4;if(p.t===0){gain('shoulder');count('def','shoulder')}}else{down(p,.45);if(c.big>1)emit('read',{p,f:c,m:'shoulder',n:0})}return true}
 const guard=p=>{if(p.act||p.stun>0)return false;act(p,'block',.55,{y0:facing(p)});return true};
 function clear(p){const g=dirOf(p.t),line=Math.abs(p.z-ownOf(p.t))<2.4&&Math.abs(B.x)<HW+.5&&M.shot;act(p,'clear',.40,{y0:p.yaw});M.owner=null;p.free=.4;M.last=p.t;M.shot=M.pass=null;const q=mateOf(p);let dx=(q?.x||0)-B.x,dz=g*18;B.vx=dx*.7;B.vz=dz*.75;B.vy=6;B.y=Math.max(B.y,.3);B.spin=0;if(p.t===0){gain(line?'line':'air');count('def',line?'line':'air')}emit('clear',{p,line});return true}

 // ---------- buttons: every press is kept for a moment, so an early press still counts ----------
 M.cmd=(k,d={})=>{if(M.phase==='over')return;if(k==='aim'){M.aim={t:0};return}if(k==='noaim'){M.aim=null;return}M.q=M.q.filter(c=>c.k!==k);M.q.push({k,d,t:k==='shoot'?.75:.42})};
 const attack=()=>M.owner?.t===0||!M.owner&&(M.pass?.t===0||M.last===0&&!M.shot);M.attack=()=>attack();
 function command(p,c){const own=M.owner===p,d=c.d,W=c.k;
  if(W==='awake'){if(M.meter<100||M.awake>0)return true;if(M.phase!=='play'||!(M.owner?.t===0||!M.owner))return false;M.meter=0;M.awake=RPG.REALM[M.realm].time;M.steps=0;ADAM.st=1;if(M.ctrl){if(M.owner===P[1]){M.call=1.5}M.ctrl=0}emit('awake');return true}
  if(W==='skill'&&d.m==='cut'&&p.act?.k==='skill'&&p.act.m!=='cut'&&p.act.t<.24)p.act=null;
  if(p.stun>0||p.act&&!(p.act.k==='trap'))return false;
  if(own){
   if(W==='shoot'){if(p===ADAM&&M.awake>0){swing(p,RPG.REALM[M.realm].shot,{x:d.x??0,h:d.h,c:1});M.awake=Math.min(M.awake,1.2);emit('thunder',{p});return true}return swing(p,d.type||'quick',d)}
   if(W==='pass'){if(!pass(p,d.type||'ground'))emit('nopass');return true}
   if(W==='skill'){if(p.cool>0)return false;if(p===ADAM&&M.awake>0&&!d.m)return dash(p);let m=d.m||'feint',s=d.s;if(!s){const f=danger(p),[fx,fz]=fwd(p);s=f?(((f.x-p.x)*fz-(f.z-p.z)*fx)>0?-1:1):p.x>0?(fz>0?-1:1):(fz>0?1:-1);const nx=p.x+fz*s*2.4;if(Math.abs(nx)>SIDE-1)s=-s}trick(p,m,s);return true}return true}
  if(attack()||M.owner===null&&dist(p,B)<3){                                     // the ball is ours or loose, but not at this foot
   if(W==='shoot'){if(M.owner)return M.owner.t===0&&(M.call=1.2,false);return airKick(p,d)}
   if(W==='pass'){if(M.owner?.t===0&&M.owner!==p){M.call=1.6;M.callType=d.type;emit('call',{p});return true}if(!M.owner&&dist(p,B)<1.4&&B.y<1&&p.free<=0){B.y=Math.min(B.y,.4);pass(p,d.type||'ground',{first:1});return true}return false}
   if(W==='skill'){if(!M.owner&&B.y>.9&&dist(p,B)<1.9&&(p.z-NEAR)<18)return clear(p);return false}}
  if(W==='shoot'){const o=M.owner,D=dist(p,B);if(o?.act?.k==='wind'&&dist(p,o)<4.5&&D>1.3)return guard(p);if(o&&o.keep)return true;if(D<2.1)return lunge(p,false);if(D<4.6)return lunge(p,true);p.boost=.5;return true}
  if(W==='pass'){const q=mateOf(p);M.ctrl=P.indexOf(q);emit('switch',{p:q});return true}
  if(W==='skill'){if(M.shot&&M.shot.p.t===1||!M.owner&&B.y>.9){if(dist(p,B)<2.2)return clear(p)}if(M.owner&&dist(p,M.owner)<1.7)return shoulder(p);if(M.pass?.t===1||!M.owner){const q=meet(p,path());p.zip={x:q.x,z:q.z,t:.8};p.boost=.8;return true}if(p.boost<=0&&p.st>.15){p.boost=1.0;tire(p,.14);emit('recover',{p});count('def','recover')}return true}
  return true}

 // ---------- the controlled player ----------
 function human(p,dt){const i=M.inn;let m=hy(i.x,i.z),x=i.x,z=i.z;if(p.zip&&(p.zip.t-=dt)<=0)p.zip=null;
  if(p.zip&&!M.owner){const dx=p.zip.x-p.x,dz=p.zip.z-p.z;return run(p,dx,dz,hy(dx,dz)<.3?0:1,dt)}
  // help: walk under a ball that is meant for him, unless the thumb says something else
  if(!M.owner&&(M.pass?.to===p||p.spot)&&(m<.2||M.easy)){const q=meet(p,path(),1.7),dx=q.x-p.x,dz=q.z-p.z,d=hy(dx,dz)||1;if(m<.2||(dx*x+dz*z)/d/m>.15){const k=m<.2?1:.72;x=x*(1-k)+dx/d*k;z=z*(1-k)+dz/d*k;m=Math.max(m,Math.min(1,d/.7))}}
  const o=M.owner;run(p,x,z,m<.16?0:cl(.35+m*.7),dt,m<.16&&o!==p?facing(p):M.aim&&o===p?Math.atan2(-p.x*.6,goalOf(p.t)-p.z):undefined)}
 // ---------- a team-mate without the ball: finds a free place ----------
 const lane=(a,b,t)=>{let w=9;for(const q of P){if(q.t===t||q.keep||q.stun>0)continue;const dx=b.x-a.x,dz=b.z-a.z,L=hy(dx,dz)||1,u=cl(((q.x-a.x)*dx+(q.z-a.z)*dz)/L/L,.08,1);w=Math.min(w,hy(a.x+dx*u-q.x,a.z+dz*u-q.z))}return w};M.lane=lane;
 function support(p,dt){const c=M.owner||B,g=dirOf(p.t);if(p.spot){p.spot.t-=dt;if(p.spot.t<=0)p.spot=null;else{if(!M.owner&&M.pass?.to===p){const q=meet(p,path(),1.6);return goTo(p,q.x,q.z,1,dt)}return goTo(p,p.spot.x,p.spot.z,1,dt)}}
  if(!M.owner&&M.pass?.to===p){const q=meet(p,path(),1.2);return goTo(p,q.x,q.z,1,dt)}
  p.think=(p.think||0)-dt;if(p.think<=0||!p.want){p.think=.55;let b=-99;const deep=(c.z-ownOf(p.t))*g,wide=Math.abs(c.x)>6.5&&deep>26;const L=wide?[[c.x>0?-1.6:1.6,goalOf(p.t)-g*6],[c.x>0?-4:4,goalOf(p.t)-g*8]]:[];for(const ax of[-9.5,-6,-2.5,2.5,6,9.5])for(const az of[-3,2,6,10])L.push([ax,c.z+g*az]);
   for(const [x,z0] of L){const z=cl(z0,NEAR+5,FAR-5),d=hy(x-c.x,z-c.z);if(d<4.5)continue;let op=9;for(const q of foesOf(p))if(!q.keep)op=Math.min(op,hy(q.x-x,q.z-z));const v=Math.min(op,5)*.5+Math.min(lane(c,{x,z},p.t),2.4)*1.0+(z-c.z)*g*.10-Math.abs(d-9)*.10-Math.abs(Math.abs(x)-5)*.05-hy(x-p.x,z-p.z)*.07+(L.indexOf(L.find(l=>l[0]===x&&l[1]===z0))<(wide?2:0)?1.5:0);if(v>b){b=v;p.want=[x,z]}}}
  goTo(p,p.want[0],p.want[1],.95,dt,hy(p.vx,p.vz)<1.5?facing(p):undefined)}
 // ---------- a computer player with the ball ----------
 function carryAI(p,dt){const g=dirOf(p.t),gz=goalOf(p.t),q=mateOf(p),left=(gz-p.z)*g,f=nearestFoe(p,3.4,true),k=p.t===1?(.86+.025*M.lv):.88;p.held+=0;const lq=q&&q.stun<=0?lane(p,q,p.t):0;
  if(p.act)return;
  if(p.t===0){const near_=dist(p,q)<20,ahead=(q.z-p.z)*g,box=(gz-q.z)*g<15&&Math.abs(q.x)<7;
   if(M.call>0&&p.held>.12){M.call=0;const up=M.callType==='lob'||box&&Math.abs(p.x)>(p.id==='santiago'?1.5:4.5);return void pass(p,up?'lob':M.callType==='through'||q.boost>0||hy(q.vx,q.vz)>5&&ahead>-3?'through':'ground')}
   if(left<17&&Math.abs(p.x)<8&&p.held>.9&&lane(p,{x:0,z:gz},0)>1.2&&!(lq>1.6&&ahead>0)){const kx=keeper(1).x;return void act(p,'wind',.32,{aim:{x:kx>0?-.85:.85,c:.6},shot:'finesse',y0:Math.atan2(-p.x,gz-p.z)})}
   if(near_&&p.held>(f&&dist(p,f)<2.3?.35:1.25)&&lq>1.05)return void pass(p,box&&Math.abs(p.x)>(p.id==='santiago'?1.5:5)?'lob':ahead>1&&hy(q.vx,q.vz)>4?'through':'ground');}
  else{
   if(left<14.5+.4*Math.max(0,M.lv-2)&&Math.abs(p.x)<8.5&&p.held>.45-.03*Math.max(0,M.lv-2)&&(left<9||lane(p,{x:0,z:gz},1)>.9)){const kx=keeper(0).x;return void act(p,'wind',Math.max(.36,.56-.04*M.lv),{aim:{x:(kx>0?-1:1)*(.55+.35*rnd()),c:.5},shot:M.lv>4&&rnd()<.6?rnd()<.5?'finesse':'power':rnd()<.5?'low':'quick',y0:Math.atan2(-p.x,gz-p.z)})}
   if(p.held>.7&&(f&&dist(p,f)<2.6||p.held>2.6)&&lq>1.2&&(q.z-p.z)*g>-7)return void pass(p,'ground')}
  let tx=-p.x*.35,tz=g*4;if(f){const s=(f.x-p.x)*g>0?-1:1;tx+=s*g*4.2*(Math.abs(p.x+s*g*3)>SIDE-1?-1:1)}run(p,tx,tz,k,dt)}
 // ---------- a defender ----------
 function defend(p,dt){const g=-dirOf(p.t),gz=ownOf(p.t),c=M.owner,D=dist(p,B);p.stance='jockey';if(p.sure>0)p.sure-=dt;
  if(!c||c.keep){if(c?.keep){return goTo(p,p===P[3]?2.5:-3,gz-g*(p===P[3]?17:22),.8,dt)}
   const seen=M.fool>0?{x:p.x,z:p.z+g}:null,W=path(),q=seen||meet(p,W),other=mateOf(p),mine=M.first===p;if(M.shot&&M.shot.p.t!==p.t&&dist(M.shot.p,p)<9&&D<7&&Math.abs(B.z-gz)>Math.abs(p.z-gz)){p.stance='block';return run(p,W[1].x-p.x,0,.7,dt,facing(p))}
   if(mine)return goTo(p,q.x,q.z,1,dt);const m=mark(p);return goTo(p,m[0],m[1],.9,dt,facing(p))}
  if(M.ghost&&c===ADAM){const e=M.ghost;return goTo(p,e.x+e.vx*(1-e.t),e.z+e.vz*(1-e.t),1,dt)}
  const presser=M.first===p,gx=0-c.x,gzz=gz-c.z,L=hy(gx,gzz)||1,ux=gx/L,uz=gzz/L,dc=dist(p,c),goalside=(p.z-c.z)*g>-.3;
  if(!presser){const m=mark(p);return goTo(p,m[0],m[1],.95,dt,facing(p))}
  if(p.cool<=0&&!p.act&&M.phase==='play'){const open=dist(B,c)>.72,sure=p.sure>0,busy=c.act?.k==='skill'&&!sure;
   if(!busy&&D<(p.like==='press'?1.75:1.35)&&(sure||p.like==='press'||p.near>p.wait*(1-.07*Math.max(0,M.lv-2))||open&&p.near>.35)&&goalside&&(M.graceT||0)<=0){p.near=0;return void lunge(p,false)}}
  p.near=dc<2.8?(p.near||0)+dt*(p.dare||1):0;
  const range=(gz-c.z)*g<19&&Math.abs(c.x)<10;
  if((M.aim&&c===me()||c.act?.k==='shot'||c.act?.m==='fake'&&c.act.t<.2||p.like==='block'&&range&&(gz-c.z)*g<14)&&dc<5.5){p.stance='block';return goTo(p,c.x+ux*1.5,c.z+uz*1.5,1,dt,facing(p))}
  if(p.like==='press'&&(dc>1.9||!goalside)){p.stance=dc<4.5?'press':'jockey';return goTo(p,B.x+c.vx*.28+ux*.6,B.z+c.vz*.28+uz*.6,1,dt,facing(p))}
  if(!goalside)return goTo(p,c.x+c.vx*.45+ux*2.2,c.z+c.vz*.45+uz*2.2,1,dt);
  const gap=p.like==='press'?1.25:1.75;goTo(p,c.x+c.vx*.18+ux*gap,c.z+c.vz*.18+uz*gap,1,dt,facing(p))}
 const mark=p=>{const g=-dirOf(p.t),gz=ownOf(p.t),opp=field(1-p.t),c=M.owner&&M.owner.t!==p.t?M.owner:opp.reduce((a,b)=>dist(a,B)<dist(b,B)?a:b),q=opp.find(o=>o!==c)||c,deep=(gz-B.z)*g;let u=p.like==='lane'?.52:.32,x=q.x*(1-u)+B.x*u,z=p.like==='lane'?q.z*.62+B.z*.38+g*.5:q.z+g*1.8;if(deep<18){x=x*.6;z=Math.min(z*g,(gz-g*6)*g)*g}z=cl(z*g,(B.z+g*1.2)*g,(gz-g*3.2)*g)*g;return[x,z]};

 // ---------- goalkeepers ----------
 function keep(p,dt){const g=-dirOf(p.t),gz=ownOf(p.t),front=-g,S=M.shot;p.sig=0;
  if(M.owner===p){p.vx*=.8;p.vz*=.8;p.y=Math.max(0,p.y-dt*4);p.yaw=near(p.yaw+near((front>0?0:Math.PI)-p.yaw)*(1-Math.exp(-dt*8)));B.x=p.x+Math.sin(p.yaw)*.36;B.z=p.z+Math.cos(p.yaw)*.36;B.y=.95;B.vx=B.vy=B.vz=0;p.held+=dt;
   if(p.held>(p.t?1.1:.9)&&M.phase==='play'){const l=field(p.t).filter(q=>q.stun<=0).sort((a,b)=>open_(b)-open_(a)),q=l[0]||field(p.t)[0];act(p,'throw',.4);p.act.hit=1;B.y=1.2;kickPass(p,{to:q,pass:dist(p,q)>13?'lob':'ground'});if(p.t===0){M.ctrl=P.indexOf(q);for(const q of field(0))q.boost=1.1;const sv=M.t-(M.savedAt??-9)<3.5;if(sv){M.ctr=M.t;count('team','counter')}emit('counter',{p,q,sv})}}return}
  if(p.act?.k==='dive'||p.act?.k==='save'){const a=p.act;p.vx*=Math.exp(-dt*(a.t>.42?7:1.2));p.vz*=.9;p.vy=(p.vy||0)-GR*dt;p.y=Math.max(0,p.y+p.vy*dt);reach(p);if(a.t>=a.T){p.act=null;p.y=0;p.seen=null}return}
  p.y=0;
  // a shot is coming: see it, then go. A shot without a run-up is seen later; a bending or wobbling one is misjudged at first
  if(S&&S.p.t!==p.t&&!M.owner&&(gz-B.z)*g>-.2&&B.vz*g>4){const b={...B};let n=0;while((gz-b.z)*g>.5&&n++<130)fly(b,DT);const T=n*DT;
   if(p.seen!==S){p.seen=S;p.wait_=(p.t?.20:.17+.012*Math.max(0,M.lv-2))+(S.quick?.05:0)+(S.k==='chip'?.12:0)-(S.special?.05:0)+(RPG.SHOT[S.k].late||0)+(p.lean>0?.12:0);const fav=M.aims.slice(-4,-1).filter(a=>a&&a===Math.sign(b.x)).length;if(p.t===1&&fav>1)p.wait_-=.05*fav;if(p.t===1)p.wait_-=.045*M.kinds.slice(-4,-1).filter(k=>k===S.k).length;if(p.t===1)p.wait_+=.045-Math.min(.115,.014*M.lv);p.off=(S.k==='curve'?.65:S.k==='orbit'?.55:S.k==='finesse'?.35:0)*Math.sign(B.spin||1);if(S.k==='low')p.wait_+=.05;p.wait_+=(rnd()-.5)*.10;p.fast=.92+rnd()*.16}
   p.wait_-=dt;if(p.wait_>0){p.vx*=.85;return}
   const x=b.x+(p.off||0)*cl(T/.5)+(B.wob?Math.sin(M.t*9)*.35:0),y=b.y,dx=x-p.x;if(Math.abs(x)>HW+1.2||y>HH+1)return;
   if(T>.55&&(Math.abs(dx)>.3||RPG.SHOT[S.k].loft&&Math.abs(gz-p.z)>.6)){run(p,dx,RPG.SHOT[S.k].loft?(gz-p.z)*1.4:0,1,dt,front>0?0:Math.PI);reach(p);return}
   if(Math.abs(dx)<.55&&y<1.7){p.vx=dx/Math.max(.08,T);p.vx=cl(p.vx,-4.6,4.6);p.sig=1;reach(p);return}
   const sp=(S.special?4.7:5.3)*p.fast,want=(Math.abs(dx)-.48)/Math.max(.10,T)*1.3;act(p,'dive',.95,{s:Math.sign(dx),h:y,y0:p.yaw});p.vx=Math.sign(dx)*Math.min(sp,Math.max(1.2,want));p.vy=y>1.0?cl((y-.95+.5*GR*T*T)/Math.max(.12,T),0,4.0):1.4;emit('dive',{p});return}
  p.seen=null;p.lean=Math.max(0,(p.lean||0)-dt);const c=M.owner;
  // a loose ball near him, or one man alone: come out
  const W=!M.owner&&!(M.pass&&M.pass.t===p.t)?path(8):null,near_=W&&W.find(q=>q.y<1.9&&hy(q.x-p.x,q.z-p.z)<p.sp*q.t+.5&&Math.abs(q.z-gz)<7);if(near_&&(M.last!==p.t||dist(p,B)<3)){const o=foesOf(p).filter(q=>!q.keep).reduce((a,q)=>Math.min(a,hy(q.x-near_.x,q.z-near_.z)/q.sp),9);if(o>near_.t-.05){run(p,near_.x-p.x,near_.z-p.z,1,dt);return reach(p,1)}}
  const dx=B.x,dz=B.z-gz,L=hy(dx,dz)||1;let out=cl(L*.09,.7,2.6);if(c&&c.t!==p.t&&L<13&&!field(p.t).some(q=>(q.z-c.z)*g>0&&dist(q,c)<5))out=Math.min(L-2.2,cl(5.2-L*.2,1,4.4));if(M.phase==='corner')out=.7;
  let tx=dx/L*out,tz=gz+dz/L*out;if(p.t===1){const f=M.aims.slice(-4).reduce((a,b)=>a+b,0);if(Math.abs(f)>2)tx+=Math.sign(f)*.35}goTo(p,cl(tx,-HW,HW),tz,.9,dt,facing(p));reach(p,1)}
 const open_=q=>foesOf(q).reduce((a,o)=>o.keep?a:Math.min(a,dist(o,q)),12)+(q===ADAM?1:0);
 // his gloves meet the ball: catch, push away, or only a fingertip
 function reach(p,calm){if(M.owner||p.free>0||M.phase!=='play'&&M.phase!=='corner')return;const a=p.act,S=M.shot,cx=p.x+(a?.k==='dive'?a.s*.50*cl(a.t/.16):0),cy=(a?.k==='dive'?.55+p.y+(a.h>1.2?.35:0):.80),dx=B.x-cx,dy=B.y-cy,dz=B.z-p.z,rx=a?.k==='dive'?.80:.60,ry=a?.k==='dive'?.62:1.0;if(Math.abs(dz)>.60||B.y>2.55)return;const m=1-hy(dx/rx,dy/ry);if(m<0)return;const v=hy(B.vx,B.vy,B.vz),Q=S&&RPG.SHOT[S.k],hard=(v-15)*.022+(Q?.hit||0)+(p.t===0?-.15+.035*Math.max(0,M.lv-2):-.012*Math.max(0,M.lv-2));const g=-dirOf(p.t),side=Math.sign(B.x-p.x)||1;
  if(!S||m>.30+hard){give(p);p.act=p.act?.k==='dive'?p.act:null;if(S){if(p.t===0)M.savedAt=M.t;emit('caught',{p,S});M.shot=null;if(p.t===1)M.saves=(M.saves||0)+1}return}
  p.free=.5;M.last=p.t;M.touch=p.t;if(m>.05+hard*.35){B.vx=side*(4.5+v*.13)+(rnd()-.5)*2;B.vz=-g*(3.2+v*.17);B.vy=2.2+rnd()*1.6;B.spin=B.wob=0;emit('parry',{p,S});if(S.special){p.vz=g*2.2;act(p,'save',.7)}}
  else{B.vx+=side*(4.5+v*.24);B.vy=Math.max(B.vy,0)+3.2+rnd()*1.6;B.vz*=.62;B.spin=B.wob=0;emit('tip',{p,S})}M.shot=null;M.last_=S;M.reb=M.t;if(p.t===1)M.saves=(M.saves||0)+1}

 // ---------- the ball meets bodies, posts and walls ----------
 function bodies(){if(M.owner)return;const v=hy(B.vx,B.vz);for(const p of P){if(p.keep||p.free>0||p.stun>0&&p.act?.k!=='slide')continue;const S=M.shot,dx=B.x-p.x,dz=B.z-p.z,D=hy(dx,dz);
   if(S&&v>9){if(S.p===p||D>(p.act?.k==='block'||p.stance==='block'&&p.t===1?.62:.36)||B.y>1.35)continue;if(p.t===S.p.t)continue;const n=D||1,nx=dx/n,nz=dz/n,d=B.vx*nx+B.vz*nz;if(d>0)continue;B.vx=(B.vx-1.5*d*nx)*.42+(rnd()-.5)*4;B.vz=(B.vz-1.5*d*nz)*.42;B.vy=1.5+rnd()*2.4;B.spin=B.wob=0;p.free=.35;M.last=p.t;M.shot=null;M.reb=M.t;down(p,.4);emit('block',{p});if(p.t===0){gain('block');count('def','block')}return}
   if(p.t===1&&!S&&B.y>1.0&&B.y<1.9&&D<.85&&M.t-(M.pass?.at||0)>.4&&!p.act){clear(p);return}
   if(D<(p.t===0&&M.easy?1.0:p.like==='lane'?1.02:.78)&&B.y<(p===me()?1.15:1.0)&&v<(M.pass?.to===p?24:13)&&!(p.act&&!['trap','block'].includes(p.act.k))){
    if(p===me()&&M.q.some(c=>c.k==='shoot'))if(airKick(p,M.q.find(c=>c.k==='shoot').d)){M.q=M.q.filter(c=>c.k!=='shoot');return}
    if(p===me()&&M.q.some(c=>c.k==='pass')&&M.pass?.t!==1){const c=M.q.find(c=>c.k==='pass');M.q=M.q.filter(q=>q!==c);give(p);pass(p,c.d.type||'ground',{first:1});return}
    if(M.fool>0&&p.t===1)continue;const hi=B.y>.55,quick=v>8;if(hi||quick){act(p,'trap',.18,{hi});B.vx=p.vx*.8;B.vz=p.vz*.8;B.vy=Math.min(0,B.vy*.2)}const reb=M.reb&&M.t-M.reb<2.2&&p.t===0;give(p);if(reb){gain('rebound');emit('rebound',{p});M.reb=0}return}}}
 function frame(gz){                                                          // posts and bar
  for(const s of[-1,1]){const px=s*(HW+.06),dx=B.x-px,dz=B.z-gz,d=hy(dx,dz),r=R+.08;if(d<r&&B.y<HH+.1){const nx=dx/d,nz=dz/d,v=B.vx*nx+B.vz*nz;if(v<0){B.vx-=1.75*v*nx;B.vz-=1.75*v*nz;B.x=px+nx*r;B.z=gz+nz*r;return-v>3}}}
  if(Math.abs(B.x)<HW+.1){const dy=B.y-(HH+.06),dz=B.z-gz,d=hy(dy,dz),r=R+.08;if(d<r){const ny=dy/d,nz=dz/d,v=B.vy*ny+B.vz*nz;if(v<0){B.vy-=1.75*v*ny;B.vz-=1.75*v*nz;B.y=HH+.06+ny*r;B.z=gz+nz*r;return-v>3}}}return false}
 function ballStep(dt){const n=Math.max(1,Math.ceil(hy(B.vx,B.vz)*dt/.14));for(let i=0;i<n;i++){const h=fly(B,dt/n);if(h>2)emit('bounce',{v:h});if(M.owner)continue;
   for(const gz of[FAR,NEAR])if(Math.abs(B.z-gz)<.5&&frame(gz)){emit('post',{v:hy(B.vx,B.vz)});M.reb=M.t;if(M.shot)M.shot.post=1;M.pass=null}
   if(Math.abs(B.x)>SIDE-R){B.x=Math.sign(B.x)*(SIDE-R);const v=Math.abs(B.vx);B.vx*=-.62;B.spin=0;if(v>2)emit('wall',{v})}
   for(const t of[0,1]){const gz=goalOf(t),g=dirOf(t),past=(B.z-gz)*g;if(past>R*.9){if(Math.abs(B.x)<HW&&B.y<HH){goal(t);return}if(past>1.0){out(t);return}}}}}

 // ---------- goals, corners, restarts ----------
 function goal(t){if(M.phase!=='play'&&M.phase!=='corner')return;const S=M.shot||(M.last_&&M.last_.p.t===t&&M.t-M.reb<1.2?M.last_:null);M.score[t]++;M.scorer=t;M.phase="goal";M.pt=0;M.owner=null;M.aim=null;M.q=[];const by=S?.p||(t===0?ADAM:null),how=S?S.k:'tap';M.by=by;if(t===0){gain('goal');count('goal',how);M.how=how}emit('goal',{t,by,how,special:S?.special,via:S?.via,tri:t===0&&M.tri,ctr:t===0&&M.ctr&&M.t-M.ctr<10});M.tri=M.ctr=0;M.link.clear();M.shot=M.pass=null;M.awake=t===0?Math.min(M.awake,.01):M.awake}
 function out(t){const S=M.shot;M.shot=M.pass=null;M.aim=null;M.q=[];if(M.last!==t&&t===0){M.phase='corner';M.pt=0;M.cs=Math.sign(B.x)||1;M.owner=null;emit('corner');return}if(M.last===t)emit(t===0?'miss':'theirmiss',{S});M.phase='goalkick';M.pt=0;M.gk=keeper(1-t);B.vx=B.vy=B.vz=0}
 function place(p,x,z,y){Object.assign(p,{x,z,px:x,pz:z,y:0,vx:0,vz:0,vy:0,yaw:y??(p.t?Math.PI:0),act:null,stun:0,cool:.3,free:0,boost:0,spot:null,zip:null,want:null,near:0,sure:0,seen:null})}
 function kickoff(t){const [a,n,y,w,h,k]=P;place(y,0,NEAR+1.2);place(k,0,FAR-1.4);if(t===0){place(a,0,54);place(n,-6,59);place(w,1.5,70);place(h,-2.5,65.5)}else{place(a,1,53);place(n,-5,51);place(w,4.5,71);place(h,-1,66)}const c=t===0?a:h;Object.assign(B,{x:c.x,y:R,z:c.z+(t?-.5:.5),vx:0,vy:0,vz:0,spin:0,wob:0});B.px=B.x;B.py=B.y;B.pz=B.z;M.owner=null;M.pass=M.shot=null;M.ctrl=0;give(c);M.phase='kick';M.pt=0;M.graceT=.5;M.duel=null;emit('kickoff',{t})}
 M.kickoff=kickoff;
 function over(){M.phase='over';M.pt=0;M.aim=null;M.awake=0;M.won=M.score[0]>M.score[1]?1:M.score[0]<M.score[1]?-1:0;emit('over',{won:M.won})}

 // ---------- one step ----------
 const UP=Math.max(0,M.lv-2);M.skill=o.skill??1+.018*UP;
 M.step=()=>{const dt=DT;for(const p of P){p.px=p.x;p.pz=p.z}B.px=B.x;B.py=B.y;B.pz=B.z;M.t+=dt;M.pt+=dt;const f=M.phase;
  if(f==='over')return;
  if(f==='kick'){if(M.pt>.7){M.phase='play';emit('go')}for(const p of P){p.vx*=.8;p.vz*=.8;p.yaw+=near(facing(p)-p.yaw)*.1}return}
  if(f==='goal'){fly(B,dt);const g=B.z>63?1:-1,gz=g>0?FAR:NEAR;B.z=g>0?cl(B.z,gz+.2,gz+1.3):cl(B.z,gz-1.3,gz-.2);B.x=cl(B.x,-HW+.2,HW-.2);if(Math.abs(B.z-gz)>1.25)B.vz*=-.1;B.vx*=.97;for(const p of P){if(p.act){p.act.t+=dt;if(p.act.t>p.act.T)p.act=null}p.vx*=.94;p.vz*=.94;p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.keep)p.y=Math.max(0,p.y-dt*3)}
   if(M.pt>(M.cheer??2.7)){if(M.golden||M.clock<=0)return over();kickoff(1-M.scorer)}return}
  if(f==='goalkick'){if(M.pt>.75){const k=M.gk;place(k,0,k.t?FAR-1.6:NEAR+1.6);B.x=k.x;B.z=k.z;give(k);k.held=.35;M.phase='play'}else{fly(B,dt);for(const p of field(0).concat(field(1)))run(p,0,0,0,dt);move(dt)}return}
  if(f==='corner'){const [a,n,,w,h,k]=P;if(M.pt<.9){fly(B,dt);for(const p of P)run(p,0,0,0,dt);move(dt);return}if(!M.set){M.set=1;const s=M.cs;place(n,s*(SIDE-.7),FAR-.5);n.yaw=Math.atan2(-s,-.5);place(a,-s*1.4,FAR-10.2);place(w,s*.4,FAR-7.8);place(h,-s*2.6,FAR-7.6);place(k,s*.3,FAR-.8);M.ctrl=0;B.x=n.x-s*.5;B.z=n.z-.25;B.y=R;B.vx=B.vy=B.vz=0;B.px=B.x;B.pz=B.z;emit('cut')}
   if(M.pt>1.9){M.set=0;M.phase='play';const s=M.cs,x=cl(a.x*.5-s*.3,-2.5,2.5),z=FAR-9.4,T=1.18;M.owner=null;M.last=0;B.vx=(x-B.x)/T;B.vz=(z-B.z)/T;B.vy=(1.25-B.y+.5*GR*T*T)/T;a.spot={x,z,t:T+.3};M.pass={from:n,to:a,t:0,k:'cross',at:M.t};n.free=.6;act(n,'pass',.34,{hit:1,y0:n.yaw});emit('pass',{p:n,q:a,pass:'cross'});count('pass','cross')}return}
  // play
  if(!M.golden)M.clock-=dt;else M.gold=(M.gold||0)+dt;if(M.clock<=0&&!M.golden){M.clock=0;const live=M.shot||M.owner?.act?.k==='shot'||M.pass&&B.y>.6;if(!live){if(M.score[0]===M.score[1]){M.golden=true;emit('golden')}else return over()}}
  if(M.golden&&M.gold>40&&!M.shot)return over();
  M.fool=Math.max(0,(M.fool||0)-dt);M.graceT=Math.max(0,(M.graceT||0)-dt);M.call=Math.max(0,M.call-dt);if(M.awake>0&&!(M.awake-=dt,M.awake>0)){M.awake=0;emit('sleep')}if(M.aim){M.aim.t+=dt;if(M.owner!==me()&&!(!M.owner&&M.attack()))M.aim=null}if(M.shot){M.shot.t+=dt;if(M.shot.t>2.2||hy(B.vx,B.vz)<3)M.shot=null}if(M.pass&&M.t-M.pass.at>2.6)M.pass=null;
  if(M.awake>0&&M.realm==='magnet'&&!M.shot&&M.owner!==ADAM&&!M.owner?.keep&&ADAM.stun<=0){const d=dist(ADAM,B);if(d<8&&d>.6&&(!M.owner||M.owner.t===1&&d<3.2&&(M.owner=null,M.pass=null,1))){const k=1-Math.exp(-dt*9);B.vx+=((ADAM.x-B.x)/d*12-B.vx)*k;B.vz+=((ADAM.z-B.z)/d*12-B.vz)*k}}
  if(M.ghost&&((M.ghost.t-=dt)<=0))M.ghost=null;
  // who goes to the ball for each team
  if(!M.pickT||(M.pickT-=dt)<=0){M.pickT=.12;const W=path(18);for(const t of[0,1]){const l=field(t).filter(p=>p.stun<=0.15);if(!l.length)continue;const c=p=>{const q=M.owner?B:meet(p,W);return hy(q.x-p.x,q.z-p.z)-(M.firsts?.[t]===p?1.1:0)-((p.z-B.z)*-dirOf(t)>0?1:0)};(M.firsts??=[])[t]=l.reduce((a,b)=>c(a)<=c(b)?a:b)}}
  // duel: face to face with a defender between Adam and the goal
  duels(dt);
  for(const c of [...M.q]){c.t-=dt;if(command(me(),c)||c.t<=0)M.q=M.q.filter(q=>q!==c)}
  for(const p of P){p.cool=Math.max(0,p.cool-dt);p.free=Math.max(0,p.free-dt);p.boost=Math.max(0,p.boost-dt);M.first=M.firsts[p.t];
   if(p.keep){if(p.act&&p.act.k!=='dive'&&p.act.k!=='save'){p.act.t+=dt;if(p.act.t>=p.act.T)p.act=null}else if(p.act)p.act.t+=dt;keep(p,dt);continue}
   const a=p.act;if(a){a.t+=dt;const k=a.t/a.T;
    if(a.k==='skill')skillStep(p,a,k,dt);else if(a.k==='dash')dashStep(p,a,k);else if(a.k==='shot')shotStep(p,a,k,dt);else if(a.k==='pass')passStep(p,a,k,dt);else if(a.k==='tackle'||a.k==='slide')lungeStep(p,a,k,dt);
    else if(a.k==='wind'){run(p,0,0,0,dt,a.y0);if(M.owner!==p)p.act=null;else{putAt(p,[-.1,0,.5],dt);if(k>=1){p.act=null;swing(p,a.shot,a.aim)}}}
    else if(a.k==='evade'){const [fx,fz]=fwd({yaw:a.y0});p.vx+=(fz*a.s*5.4+fx*2.4-p.vx)*(1-Math.exp(-dt*22));p.vz+=(-fx*a.s*5.4+fz*2.4-p.vz)*(1-Math.exp(-dt*22));if(M.owner===p)putAt(p,[a.s*.45,0,.35],dt);if(k>=1){p.act=null;M.touchT=0}}
    else if(a.k==='trap'){p.act=k>=1?null:a;p===me()?human(p,dt):run(p,p.vx,p.vz,.6,dt)}
    else{if(a.k==='stumble'||a.k==='roll'){p.vx*=Math.exp(-dt*4);p.vz*=Math.exp(-dt*4)}else run(p,0,0,0,dt,a.y0);p.stun=Math.max(0,p.stun-dt);if(k>=1){p.act=null;p.stun=0}}continue}
   if(p.stun>0){p.stun-=dt;run(p,0,0,0,dt);continue}
   if(p===me()){human(p,dt);continue}
   if(M.owner===p){carryAI(p,dt);continue}
   const ours=M.owner?M.owner.t===p.t:M.pass?M.pass.t===p.t:M.last===p.t&&!M.shot;
   if(!M.owner&&!M.pass&&M.first===p){const q=meet(p,path());goTo(p,q.x,q.z,1,dt)}else if(ours)support(p,dt);else defend(p,dt)}
  M.first=null;move(dt);if(M.owner&&!M.owner.keep&&!M.owner.act)carry(M.owner,dt);ballStep(dt);if(M.phase==='play')bodies();
  if(!isFinite(B.x+B.y+B.z+ADAM.x+ADAM.z)){emit('bug');kickoff(0)}};
 function duels(dt){const p=ADAM,D=M.duel;M.duelRest=Math.max(0,(M.duelRest||0)-dt);if(D){D.t+=dt;if(D.t>(o.duel??.95)||M.owner!==p&&!p.act||D.f.stun>0&&D.t>.1){M.duel=null;M.duelRest=5;emit('dueloff',{won:D.won})}return}
  if(M.owner!==p||M.duelRest>0||M.ctrl||p.act||M.awake>0||M.aim)return;const f=danger(p);if(!f||f.act||p.z<56)return;const d=dist(p,f);if(d>2.0&&d<3.3&&f.z>p.z+1.2&&Math.abs(f.x-p.x)<2){M.duel={f,t:0};emit('duel',{f})}}
 function move(dt){for(const p of P){p.x+=p.vx*dt;p.z+=p.vz*dt;if(p.keep){p.x=cl(p.x,-9,9);p.z=p.t?cl(p.z,FAR-9,FAR-.35):cl(p.z,NEAR+.35,NEAR+9)}else{p.x=cl(p.x,-SIDE+.4,SIDE-.4);p.z=cl(p.z,NEAR+.3,FAR-.3)}}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dz=b.z-a.z,d=hy(dx,dz)||.01,m=.62;if(d<m&&![a,b].some(q=>q.act?.k==='dash'||q.act?.k==='skill'&&q.act.t/q.act.T>.3||q.stun>0)){const u=(m-d)/2/d;a.x-=dx*u;a.z-=dz*u;b.x+=dx*u;b.z+=dz*u}}}
 kickoff(0);M.ev=[];return M};

// which trick a tap, a swipe or the stick asks for. stick: x + = left on the pitch, z + = towards the goal
RPG.pick=(M,g,i)=>{const p=M.ps[M.ctrl],f=M.danger(p),m=Math.hypot(i.x,i.z),y=p.yaw,s=m>.3?(i.x*Math.cos(y)-i.z*Math.sin(y)>0?1:-1):0,a=m>.3?Math.abs(Math.atan2(Math.sin(Math.atan2(i.x,i.z)-y),Math.cos(Math.atan2(i.x,i.z)-y))):-1;
 if(g==='two')return{m:'cut',s};if(g==='U')return{m:'rainbow'};if(g==='D')return{m:'drag'};if(g==='L'||g==='R')return{m:'elastico',s:(g==='L'?1:-1)*(Math.cos(y)>=0?1:-1)};if(M.aim)return{m:'fake',s};
 if(a<0)return{m:'feint'};if(a>2.3)return{m:'stopgo',s};if(a>1.25)return{m:'roulette',s};if(a>.45)return{m:Math.hypot(p.vx,p.vz)<3.2?'double':'step',s};
 if(!f)return{m:'heel'};const d=Math.hypot(f.x-p.x,f.z-p.z),st=f.act?.k==='tackle'?'lunge':f.stance;return{m:d<2.6&&(st==='block'||st==='lunge')?'nutmeg':st==='press'?'heel':M.hist[M.hist.length-1]==='step'?'nutmeg':'step'}};
})();
