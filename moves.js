// Moves used in a match, and the Actor that performs them. c.k runs 0..1 through a move; c.side is -1 or 1 (his left is +1).
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),step01=(a,b,x)=>smooth(clamp((x-a)/(b-a)));
const both=f=>{f('L',1);f('R',-1)};
const spine=(r,h=[0,0,0],s=[0,0,0],c=[0,0,0],n=[0,0,0],d=[0,0,0])=>{r.set('root',QI);r.rel('hips',turn(...h));r.rel('spine',turn(...s));r.rel('chest',turn(...c));r.rel('neck',turn(...n));r.rel('head',turn(...d))};
Object.assign(POSES,{
 sprint(r,t,c){const w=c.phase,s=Math.sin(w),e=c.effort??1;r.shift.set(0,-.04+Math.abs(Math.cos(w))*.05*e,0);spine(r,[.14+.10*e,s*.18,c.lean||0],[.10,-s*.12,0],[.05,-s*.24,0],[-.08,s*.12,0],[-.16-.06*e,s*.06,-(c.lean||0)*.6]);
  both((q,m)=>{const a=w+(m>0?0:Math.PI),z=Math.sin(a),l=Math.max(0,Math.cos(a));
   r.leg(q,v3(m*.075,.112+l*.25+Math.max(0,-z)*.12,z*.31*(.55+.45*e)-.04-l*.05),v3(m*.05,0,1),v3(0,.15,1),(z<0?.8:-.32)*Math.abs(z)+l*.35,z<0?-.35*-z:0);
   r.arm(q,v3(m*(.25-.05*Math.max(0,-z)),.79+Math.max(0,-z)*.10,-z*.24+.06),v3(m*.55,-.3,-1),turn(-.5))})},
 ready(r,t,c){const b=Math.sin(t*5+(c.seed||0));r.shift.set(b*.012,-.075+Math.abs(b)*.008,0);spine(r,[.22],[.08],[.02],[-.05],[-.18]);both((q,m)=>{r.leg(q,v3(m*.17,.102,m*.03),v3(m*.3,0,1),v3(m*.4,0,1));r.arm(q,v3(m*.34,.74+b*.01,.16),v3(m*.7,-.3,-.8),turn(-.3,0,m*.2))})},
 kick(r,t,c){const k=c.k,back=step01(0,.42,k)*(1-step01(.46,.62,k)),thru=step01(.46,.66,k)*(1-step01(.82,1,k)*.5);r.shift.set(.03,-.045,.02);spine(r,[.05-.16*thru,-.45*back+.40*thru,0],[.10*back-.05,.05,0],[.04,.40*back-.45*thru,0],[0],[-.02+.12*back]);
  r.leg('L',v3(.10,.105,.02),v3(.15,0,1),v3(.2,0,1));r.leg('R',v3(lerp(-.10,.02,thru),.13+.26*back+.36*thru,-.36*back+.50*thru),v3(-.25,0,1),v3(-.1,.3,1),1.0*back-.35*thru,-.2*back);
  r.arm('L',v3(.46,.98,.20*back-.12*thru),v3(.2,-.4,-1),turn(0,0,.5));r.arm('R',v3(-.42,.93,-.24*back+.22*thru),v3(-.2,-.4,-1),turn(0,0,-.5))},
 spin(r,t,c){const s=c.side;r.shift.set(0,-.05+Math.sin(c.k*Math.PI)*.10,0);spine(r,[.10,0,-s*.12],[.05,0,-s*.1],[0,0,0],[0],[-.05]);both((q,m)=>{r.leg(q,v3(m*.10,.13+(m*s>0?.16:.02)*Math.sin(c.k*Math.PI),m*.12),v3(m*.2,0,1),v3(m*.2,0,1));r.arm(q,v3(m*.46,.98,.05),v3(m*.2,-.6,-.8),turn(0,0,m*.4))})},
 slide(r,t,c){r.shift.set(0,-.46,-.10);spine(r,[-.85],[.18],[.22],[.15],[.25]);r.leg('R',v3(-.09,.10,.40),v3(-.1,0,1),v3(0,1,.2),-.75);r.leg('L',v3(.16,.09,.10),v3(.5,0,1),v3(.8,.8,.5),-.2);r.arm('L',v3(.42,.36,-.24),v3(.4,.2,-1));r.arm('R',v3(-.42,.40,-.20),v3(-.4,.2,-1))},
 sit(r,t,c){const b=Math.sin(t*3)*.05;r.shift.set(0,-.50,-.05);spine(r,[-.05],[.10,0,b],[.16,0,b],[.1,0,b],[.15,0,b*2]);both((q,m)=>{r.leg(q,v3(m*.24,.075,.36),v3(m*.5,0,1),v3(m*.3,1,.2),-1.0);r.arm(q,v3(m*.27,.13,.16),v3(m*.8,.1,-.5),turn(.4))})},
 ball(r,t,c){r.shift.set(0,-.08,0);spine(r,[.55],[.40],[.30],[.2],[.2]);both((q,m)=>{r.leg(q,v3(m*.12,.34,.20),v3(m*.2,0,1),v3(m*.3,.4,1),.3);r.arm(q,v3(m*.24,.55,.32),v3(m*.9,-.1,-.3))})},
 keeper(r,t,c){const b=Math.sin(t*7);r.shift.set(0,-.12+Math.abs(b)*.02,0);spine(r,[.26],[.06],[-.04],[-.05],[-.16]);both((q,m)=>{r.leg(q,v3(m*.22,.102,0),v3(m*.35,0,1),v3(m*.5,0,1));r.arm(q,v3(m*.40,.92+b*.015,.20),v3(m*.7,-.7,-.4),turn(-.4,0,m*.9))})},
 dive(r,t,c){r.shift.set(0,0,0);spine(r,[-.06],[-.05],[-.05],[-.1],[-.15]);both((q,m)=>{r.leg(q,v3(m*.10,.10+(m*c.side<0?.12:0),-.05-(m*c.side<0?.10:0)),v3(m*.1,0,1),v3(0,0,1),.6);r.arm(q,v3(m*.13,1.34,.12),v3(m*.8,.2,-.4))})},
 hold(r,t,c){const b=Math.sin(t*30)*.004;r.shift.set(b,-.13,-.02);spine(r,[.18],[.05],[0],[0],[-.10]);both((q,m)=>{r.leg(q,v3(m*.24,.102,m*.10-.08),v3(m*.35,0,1),v3(m*.5,0,1));r.arm(q,v3(m*.14+b,1.0,.42),v3(m*.9,-.5,-.1),turn(-1.2,0,0))})},
 knees(r,t,c){const b=Math.sin(t*9)*.012;r.shift.set(0,-.345,0);spine(r,[-.20],[-.12],[-.10+b],[-.05],[-.10]);both((q,m)=>{r.leg(q,v3(m*.17,.075,-.235),v3(m*.1,0,1),v3(m*.35,-.55,1),1.35);r.arm(q,v3(m*.54,.80+b*2,.10),v3(0,-.8,-.6),turn(0,0,m*.7))})},
 cheer(r,t,c){const j=Math.abs(Math.sin(t*7));r.shift.set(0,-.04+j*.05,0);spine(r,[0],[-.05],[-.08],[-.05],[-.12]);both((q,m)=>{r.leg(q,v3(m*.12,.102+j*.05,0),v3(m*.25,0,1),v3(m*.2,0,1),j*.4);r.arm(q,v3(m*.36,1.30,.06),v3(m*.9,0,-.5),turn(0,0,m*.3))})}
});

class Actor{
 constructor(c){this.c=c;this.o=new THREE.Group();this.o.add(c.root);this.pos=this.o.position;this.yaw=0;this.phase=0;this.k=0;this.side=1;this.effort=1;this.pose='stand';this.ease=16;this.seed=Math.random()*9;
  this.shade=new THREE.Mesh(Actor.disc??=new THREE.CircleGeometry(.34,24).rotateX(-Math.PI/2),Actor.dark??=new THREE.MeshBasicMaterial({color:hex(0x04141a),transparent:true,opacity:.42,depthWrite:false}));this.shade.position.y=.012;this.shade.renderOrder=2;this.o.add(this.shade)}
 face(n){this.c.u.face.value=FACES.indexOf(n)}
 set(p,k=0){if(this.pose!==p)this.pose=p;this.k=k}
 tilt(q,piv=.6){const r=this.c.root,o=v3(0,piv,0);r.quaternion.copy(q);r.position.copy(o).sub(o.clone().applyQuaternion(q))}
 upright(){this.c.root.quaternion.identity();this.c.root.position.set(0,0,0)}
 update(dt,t,cam,snap){this.c.u.time.value=t;POSES[this.pose](this.c.rig,t,this);this.c.rig.smooth(snap?1:1-Math.exp(-dt*this.ease));this.o.rotation.y=this.yaw;this.c.spark?.(t,cam)}
}
const SKINS=[[0xe8ab7c,0xb8744a],[0xa56a42,0x74452a],[0xf0c09a,0xc08862],[0x7a4a2e,0x54301d],[0xc3ced8,0x8795a5]];
function rivalKit(o){const s=SKINS[o.skin||0],d=(h,k)=>hex(h).multiplyScalar(k);return {id:o.id,number:o.number,look:o.look||{},cShirt:hex(o.shirt),cBolt:hex(o.trim),cShorts:hex(o.shorts),cSock:hex(o.sock),cBoot:hex(o.boot),cSkin:hex(s[0]),cSkinS:hex(s[1]),cHair:hex(o.hair),cHairS:d(o.hair,.55),cHairH:hex(o.shine),cHairI:d(o.shine,.6),cLace:hex(0xf0f0f0),cLaceS:hex(0xb0b0b8),cGlove:hex(o.glove||0xffffff),cNum:hex(o.num||0xedebe6),armband:o.captain?1:0,keeper:+o.keeper||0}}
