// Adam's dribbling tricks. Each has a time, a sideways and forward speed, a pose, and a path for the ball (x his left, y up, z ahead).
// s is the side he escapes to (+1 his left). k runs 0..1.
const SK={
 stepover:{n:'STEP-OVER',T:.60,side:4.6,fwd:4.8,ball:(k,s,o)=>o.set(s*.40*step01(.55,.85,k),.18,.50)},
 snake:{n:'SNAKE',T:.58,side:5.0,fwd:4.8,ball:(k,s,o)=>o.set(-s*.40*step01(.02,.36,k)+s*.86*step01(.40,.70,k),.18,.46)},
 quick:{n:'QUICK FEET',T:.56,side:5.0,fwd:5.0,ball:(k,s,o)=>o.set(-s*.24*step01(0,.16,k)+s*.56*step01(.20,.48,k)-s*.14*step01(.6,.9,k),.18,.40)},
 roll:{n:'SOLE ROLL',T:.60,side:4.8,fwd:4.4,ball:(k,s,o)=>o.set(-s*.16*step01(0,.15,k)+s*.58*step01(.18,.66,k),.18,.34)},
 roulette:{n:'ROULETTE',T:.70,side:4.2,fwd:4.4,turn:1,ball:(k,s,o)=>o.set(s*.16*Math.sin(k*Math.PI),.18,.42-.22*Math.sin(k*Math.PI))},
 drag:{n:'DRAG BACK',T:.64,side:5.0,fwd:1.8,ball:(k,s,o)=>o.set(s*.46*step01(.48,.8,k),.18,.52-.46*step01(.05,.38,k)+.38*step01(.5,.9,k))},
 nutmeg:{n:'NUTMEG',T:.66,side:5.4,fwd:6.2,out:1,ball:(k,s,o)=>o.set(-s*.95*Math.sin(k*Math.PI),.18,.48+2.4*step01(.10,.50,k)-2.3*step01(.55,1,k))},
 rainbow:{n:'RAINBOW',T:.82,side:1.6,fwd:5.8,hop:.22,ball:(k,s,o)=>{const u=clamp((k-.24)/.70);return k<.24?o.set(0,.18+.22*step01(.10,.24,k),.46-.66*step01(0,.22,k)):o.set(0,.40+2.05*Math.sin(u*Math.PI)-.22*u,-.20+u*.74)}},
 hop:{n:'FLICK HOP',T:.62,side:1.8,fwd:6.2,hop:.75,ball:(k,s,o)=>o.set(0,.18+.62*Math.sin(clamp((k-.06)/.9)*Math.PI),.50)}
};
const legOf=s=>s>0?'L':'R',foot=(r,s,x,y,z,p=0,out=.15)=>r.leg(legOf(s),v3(x,y,z),v3(s*out,0,1),v3(s*(out+.08),.1,1),p);
const wide_=(r,k=0,y=.98)=>both((q,m)=>r.arm(q,v3(m*.46,y+m*k*.12,.06-m*k*.12),v3(m*.2,-.6,-.8),turn(0,0,m*.4)));
const up=k=>Math.sin(clamp(k)*Math.PI);
Object.assign(POSES,{
 stepover(r,t,c){const k=c.k,s=c.side,a=step01(0,.50,k),p=step01(.52,.86,k),l=-s*up(k/.55)*(1-p)+s*p*.8;r.shift.set(l*.12,-.085,.02);spine(r,[.16,-s*.25*up(k/.55),-l*.22],[.08,0,-l*.06],[.03,s*.2*up(k/.55),0],[-.05],[-.06,0,l*.12]);foot(r,-s,lerp(s*.06,-s*.40,a),.11+.20*up(a),lerp(.16,.10,a)+.46*up(a),-.15*up(a));foot(r,s,lerp(s*.13,s*.40,p),.105+.09*up(p),lerp(-.06,.24,p),0,.4);wide_(r,l)},
 snake(r,t,c){const k=c.k,s=c.side,b=SK.snake.ball(k,s,TMP),g=step01(.42,.72,k),l=-s*up(k/.5)*(1-g)+s*g;r.shift.set(l*.13,-.10,0);spine(r,[.18,l*.25,-l*.24],[.08],[.03,-l*.2,0],[-.05],[-.08,0,l*.14]);foot(r,-s,b.x-s*.10*(1-2*step01(.36,.46,k)),.12+.03*up(k*2),b.z-.10,-.1,k<.4?.7:-.5);foot(r,s,lerp(s*.12,s*.34,g),.105+.07*up(g),lerp(-.05,.10,g));wide_(r,l)},
 quick(r,t,c){const k=c.k,s=c.side,a=step01(.08,.36,k),b=step01(.36,.62,k);r.shift.set(s*(-.10+.24*b),-.09+.05*up((k-.3)/.4),0);spine(r,[.14,0,s*(.16-.34*b)],[.08],[.02],[-.05],[-.08]);foot(r,-s,lerp(-s*.34,s*.02,a),.105+.10*up(a),.12+.16*up(a),0,-.4);foot(r,s,lerp(s*.10,s*.36,b),.105+.12*up(b),.02+.20*b,0,-.3);wide_(r,b-a)},
 roll(r,t,c){const k=c.k,s=c.side,b=SK.roll.ball(k,s,TMP),on=1-step01(.70,.86,k);r.shift.set(s*.10*step01(.2,.7,k),-.06,-.02);spine(r,[.05,s*.12,-s*.12*k],[.05],[.02],[-.02],[.02]);foot(r,-s,b.x,lerp(.12,.37,on*step01(0,.12,k)),b.z-.02,-.25*on);foot(r,s,lerp(s*.10,s*.40,step01(.45,.8,k)),.105+.08*up((k-.45)/.35),-.04);wide_(r,.5)},
 roulette(r,t,c){const k=c.k,s=c.side,f=c.yaw,z=.42-.22*up(k),x=s*.16*up(k),lx=x*Math.cos(f)-z*Math.sin(f),lz=x*Math.sin(f)+z*Math.cos(f),A=k<.42,on=up(A?k/.42:(k-.46)/.44);r.shift.set(0,-.05+.06*up(k),0);spine(r,[.10,0,-s*.10],[.05,s*.12,0],[0,s*.15,0],[0],[-.04,s*.35,0]);
  foot(r,-s,A?lerp(-s*.09,lx,on):-s*.12,A?.11+.26*on:.11,A?lerp(.04,lz,on):-.02,A?-.2:0);foot(r,s,A?s*.12:lerp(s*.09,lx,on),A?.11:.11+.26*Math.max(0,on),A?-.04:lerp(.04,lz,Math.max(0,on)),A?0:-.2);wide_(r,.8*s,1.02)},
 drag(r,t,c){const k=c.k,s=c.side,a=step01(.02,.38,k),g=step01(.48,.82,k),b=SK.drag.ball(k,s,TMP);r.shift.set(s*.10*g,-.10,-.10*up(k/.55));spine(r,[-.14*up(k/.5)+.20*g,s*.2*g,-s*.2*g],[.05],[.04],[0],[.05]);foot(r,-s,k<.46?b.x:lerp(b.x,-s*.10,step01(.46,.6,k)),lerp(.37,.11,step01(.40,.52,k)),k<.46?b.z:.08,-.3*(1-g));foot(r,s,lerp(s*.12,s*.38,g),.105+.08*up(g),lerp(-.12,.18,g),0,.5);wide_(r,s*g)},
 nutmeg(r,t,c){const k=c.k,s=c.side;if(k>.42)return POSES.sprint(r,t,c);const a=k/.42;r.shift.set(0,-.06,0);spine(r,[.12,-s*.3*up(a),-s*.10*a],[.08],[.03,s*.2*up(a),0],[-.05],[-.12]);foot(r,-s,lerp(-s*.12,-s*.02,a),.11+.08*up(a),lerp(-.22,.46,step01(.05,.6,a)),-.1,1.1);foot(r,s,s*.12,.105,-.02);wide_(r,-.6*s)},
 rainbow(r,t,c){const k=c.k,s=c.side,a=step01(0,.22,k),h=step01(.16,.34,k)*(1-step01(.5,.8,k));r.shift.set(0,-.07,.04*h);spine(r,[.16+.26*h],[.10],[.03],[-.08],[-.12+.5*up((k-.3)/.6)*-1]);foot(r,s,s*.07,.105+.10*up(k),lerp(.34,.10,a));foot(r,-s,-s*.06,lerp(.12,.52,h),lerp(.24,-.30,a),1.0*h);both((q,m)=>r.arm(q,v3(m*(.44+.06*h),.98+.18*h,-.05),v3(m*.2,-.5,-.8),turn(0,0,m*.5)))},
 hop(r,t,c){const k=c.k,u=up(k);r.shift.set(0,-.05-.10*(1-u)*(k<.2||k>.85?1:0),0);spine(r,[.20+.12*u],[.14*u],[.08*u],[-.05],[-.14]);both((q,m)=>{foot(r,m,m*.10,.11+.30*u,.10+.18*u,.35*u);r.arm(q,v3(m*.44,1.0+.22*u,.04),v3(m*.3,-.5,-.8),turn(0,0,m*.6))})}
});
const TMP=v3(),TMP2=v3();
// choose a trick from where the thumb points, never the same one twice in a row
function pickSkill(i,f){const D=f?f.a.pos.distanceTo(adam.pos):99,set=Math.abs(i.x)>.3?['stepover','snake','quick','roll']:i.y>.5?D<7?['nutmeg','rainbow','hop','roulette','stepover']:['stepover','hop','roulette','snake']:['drag','roulette','roll'];
 const h=G.skills??=[];const o=[...set].sort((a,b)=>h.lastIndexOf(a)-h.lastIndexOf(b)||Math.random()-.5)[0];h.push(o);if(h.length>30)h.splice(0,15);return o}
// one step of a trick: pose, spin, hop. The ball is placed after the normal dribble.
function skillPose(m,k,s){const K=SK[m];adam.ease=30;adam.side=s;adam.yaw=K.turn?smooth(k)*Math.PI*2*s:0;adam.lean=0;adam.set(m,k);adam.pos.y=(K.hop||0)*up(k)*(G.rule==='moon'?2.6:1);adam.shade.position.y=.012-adam.pos.y}
function skillBall(m,k,s,dt){const b=SK[m].ball(k,s,TMP2),was=TMP.copy(ball.position);ball.position.lerp(P0.copy(b).add(adam.pos).setY(b.y+(m==='hop'?adam.pos.y*.6:0)),1-Math.exp(-dt*34));if(m==='rainbow'||m==='hop')fx.spark(ball.position,1,0xffe27a,.8,.16,.4,0,0);roll(was.distanceTo(ball.position),v3(0,0,1))}
function skillEnd(){adam.pos.y=0;adam.shade.position.y=.012;adam.ease=16}
function skillWin(){const m=G.lastSkill,fresh=!G.style.includes(m);if(fresh)G.style.push(m);pop(SK[m].n+'!','gold');energy(fresh?28:20);charge2(2);my.tricks++;if(G.style.length===3)wait(700,()=>G.state==='run'&&pop('STYLE x3!','ice'));snap('skill',['WHOOSH!','ZIP!','ZOOM!'][Math.random()*3|0],.05)}
