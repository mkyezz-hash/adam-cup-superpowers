// THE FOOTBALL MATCH: how a body moves. RPG.dress(actor, player, dt) turns what the rules say a player is doing into a pose.
(()=>{
const s01=step01,T3=turn,arms=(r,L,R)=>{r.arm('L',v3(...L),v3(.4,-.5,-.8),T3(0,0,.4));r.arm('R',v3(...R),v3(-.4,-.5,-.8),T3(0,0,-.4))};
Object.assign(POSES,{
 // the roulette pose turns with the player, from whatever way he was running
 rpgroul(r,t,c){const y=c.yaw;c.yaw=c.turnBy||0;POSES.roulette(r,t,c);c.yaw=y},
 rpgdouble(r,t,c){const s=c.side,a=clamp(c.k/.36),b=clamp((c.k-.34)/.34),p=s01(.70,.92,c.k),l=(-s*up(a)*.9+s*up(b)*.9)*(1-p)+s*p;r.shift.set(l*.13,-.10,.02);spine(r,[.18,-l*.25,-l*.22],[.08],[.03,l*.2,0],[-.05],[-.08,0,l*.12]);
  if(c.k<.35){foot(r,-s,lerp(s*.05,-s*.42,s01(0,.9,a)),.11+.21*up(a),.12+.46*up(a),-.15);foot(r,s,s*.13,.105,-.05)}else{foot(r,s,lerp(-s*.02,s*.44,s01(0,.9,b)),.11+.21*up(b),.12+.46*up(b)*(1-p)+.12*p,-.15);foot(r,-s,lerp(-s*.38,-s*.12,p),.105+.06*up(p),lerp(.05,-.08,p))}wide_(r,l)},
 rpgfeint(r,t,c){const s=c.side,a=up(c.k/.52),g=s01(.45,.85,c.k),l=-s*a*(1-g)+s*g;r.shift.set(l*.19,-.12-.05*a,.03);spine(r,[.16,l*.30,-l*.42],[.08,0,-l*.12],[.04,-l*.25,0],[-.04],[-.08,l*.30,l*.18]);foot(r,-s,lerp(-s*.16,-s*.46,a)*(1-g)-s*.10*g,.105,.10*a);foot(r,s,lerp(s*.12,s*.34,g),.105+.09*up(g),lerp(-.08,.24,g));wide_(r,l*1.2,1.0)},
 rpgfake(r,t,c){const s=c.side,b=s01(0,.24,c.k)*(1-s01(.34,.52,c.k)),g=s01(.50,.85,c.k);r.shift.set(.03+s*.12*g,-.06,.02);spine(r,[.06,-.50*b+s*.2*g,-s*.18*g],[.10*b],[.04,.45*b,0],[0],[-.02+.12*b]);r.leg('L',v3(.10,.105,.04),v3(.15,0,1),v3(.2,0,1));r.leg('R',v3(-.10,.13+.30*b+.06*up(g),lerp(.12,-.42,b)+.10*g),v3(-.25,0,1),v3(-.1,.3,1),1.1*b,-.2*b);arms(r,[.48,1.02,.24*b],[-.44,.95,-.28*b])},
 rpgheel(r,t,c){const s=c.side,a=up(c.k/.34),b=up((c.k-.26)/.36),g=s01(.6,1,c.k);r.shift.set(0,-.07+.04*b,0);spine(r,[.20+.14*b,s*.2*a,0],[.08],[.03],[-.05],[-.14]);foot(r,s,s*.08,.11+.12*a,lerp(.30,-.22,s01(0,.34,c.k))+.40*g,-.2);foot(r,-s,-s*.08,.11+.24*b,lerp(-.12,-.34,b)+.20*g,.9*b);wide_(r,.5*s)},
 rpgstop(r,t,c){const h=1-s01(.44,.60,c.k);if(h<=.02){POSES.sprint(r,t,c);return}r.shift.set(0,-.12*h,-.06*h);spine(r,[-.10*h],[.10],[.04],[0],[-.02]);foot(r,1,.13,.105,-.10);foot(r,-1,-.06,.36*h+.1*(1-h),.40,-.3*h);wide_(r,.3)},
 rpgcut(r,t,c){const s=c.side,k=c.k,p=s01(0,.22,k),g=s01(.30,.70,k),l=-s*.4*p*(1-g)+s*g;r.shift.set(s*.10*g,-.17+.05*g,0);spine(r,[.30,s*.35*g,-s*.40*g],[.10],[.05,s*.15,0],[-.08],[-.20,s*.2,s*.25*g]);foot(r,-s,lerp(-s*.15,-s*.50,p),.105,lerp(0,-.06,p),.1);foot(r,s,lerp(s*.10,s*.40,g),.105+.16*up(g),lerp(.05,.30,g));arms(r,[.52,.94,-.12],[-.52,.94,-.12])},
 rpgcurl(r,t,c){const k=c.k,b=s01(0,.42,k)*(1-s01(.46,.62,k)),f=s01(.46,.68,k);r.shift.set(.07,-.05,.02);spine(r,[.08-.10*f,-.60*b+.62*f,-.26],[.08*b,.05,-.05],[.04,.45*b-.55*f,0],[0],[-.02+.10*b]);r.leg('L',v3(.12,.105,.02),v3(.35,0,1),v3(.3,0,1));r.leg('R',v3(lerp(-.36,.16,f),.14+.20*b+.30*f,-.34*b+.46*f),v3(-.7,0,.7),v3(-.5,.3,1),.8*b-.2*f,-.1);arms(r,[.54,1.04,.16*b-.22*f],[-.52,.90,-.20*b+.34*f])},
 rpgscoop(r,t,c){const k=c.k,b=up(k/.45),f=s01(.42,.62,k);r.shift.set(.02,-.09,-.03);spine(r,[-.10*f+.10*b],[.05],[.04],[0],[.10*b-.20*f]);r.leg('L',v3(.10,.105,0),v3(.2,0,1),v3(.2,0,1));r.leg('R',v3(-.06,.115+.05*b+.20*f,-.20*b+.42*f),v3(-.2,0,1),v3(-.1,.2,1),-.5*f);wide_(r,.3,1.04)},
 rpgvolley(r,t,c){const k=c.k,b=1-s01(.20,.44,k),f=s01(.20,.46,k)*(1-s01(.7,1,k));r.shift.set(.10,-.03,0);spine(r,[0,-.35*b+.35*f,.55*f+.2],[0,0,.12],[0,.25*b-.25*f,.05],[0],[0,0,-.35*f]);r.leg('L',v3(.06,.105,0),v3(.25,0,1),v3(.2,0,1));r.leg('R',v3(lerp(-.44,-.18,f),.34+.34*f,-.34*b+.56*f),v3(-1,0,.4),v3(-.9,.35,.6),.5*b-.3*f);arms(r,[.56,.88,.10],[-.44,1.16,-.16])},
 rpgbike(r,t,c){const k=c.k,a=s01(.02,.30,k),f=s01(.24,.46,k);r.shift.set(0,.02,0);spine(r,[-.15-.15*f],[.18*f],[.14*f],[.1],[.25]);r.leg('L',v3(.10,lerp(.60,.22,f),lerp(.42,.06,f)),v3(.15,0,1),v3(.2,.3,1),.2);r.leg('R',v3(-.08,lerp(.20,.82,f),lerp(-.10,.44,f)),v3(-.1,0,1),v3(-.1,.7,.7),-.2);arms(r,[.56,.90,-.26*a],[-.56,.90,-.26*a])},
 rpgdiveh(r,t,c){const k=c.k;r.shift.set(0,0,0);spine(r,[.05],[-.08],[-.12],[-.15],[-.35+.5*up((k-.2)/.4)]);both((q,m)=>{r.leg(q,v3(m*.09,.14,-.14-.05*m),v3(m*.1,0,1),v3(0,0,1),.8);r.arm(q,v3(m*.42,1.02,.18),v3(m*.6,-.4,-.4))})},
 rpgback(r,t,c){const k=c.k,b=up((k-.05)/.6);r.shift.set(.03,-.07,.02);spine(r,[.16,.25*b,0],[.06],[.03,-.3*b,0],[0,-.3*b,0],[-.05,-.6*b,0]);r.leg('L',v3(.10,.105,.06),v3(.2,0,1),v3(.2,0,1));r.leg('R',v3(-.08,.12+.10*b,lerp(.34,-.36,s01(.05,.42,k))),v3(-.2,0,1),v3(-.1,.1,1),.7*b);wide_(r,-.4,1.0)},
 rpgthrow(r,t,c){const k=c.k,b=1-s01(.15,.45,k),f=s01(.15,.45,k);r.shift.set(0,-.05,.04*f);spine(r,[-.10*b+.20*f,-.35*b+.30*f,0],[0],[-.06*b],[0],[0]);foot(r,1,.12,.105,.24);foot(r,-1,-.12,.105,-.18);r.arm('L',v3(.40,1.06,.24),v3(.5,-.5,-.6));r.arm('R',v3(-.34,lerp(1.30,.96,f),lerp(-.26,.44,f)),v3(-.8,.1,-.5))},
 rpgtackle(r,t,c){const g=s01(.05,.40,c.k)*(1-s01(.75,1,c.k));r.shift.set(0,-.10-.12*g,-.03*g);spine(r,[.10-.12*g],[.10],[.05],[0],[-.05]);r.leg('R',v3(-.06,.115,.06+.50*g),v3(-.15,0,1),v3(-.1,.2,1),-.25*g);r.leg('L',v3(.13,.105,-.14*g),v3(.45,0,1),v3(.5,0,1),.3*g);arms(r,[.50,.92,.14],[-.52,.98,-.18])},
 rpgblock(r,t,c){const b=Math.sin(t*9+(c.seed||0))*.012;r.shift.set(b,-.16,0);spine(r,[.10],[.03],[-.06],[0],[-.06]);both((q,m)=>{r.leg(q,v3(m*.36,.102,0),v3(m*.5,0,1),v3(m*.7,0,1));r.arm(q,v3(m*.28,.66,-.20),v3(m*.7,.1,-.9))})},
 rpgjock(r,t,c){const w=c.phase*1.2,a=Math.sin(w);r.shift.set(0,-.13+Math.abs(a)*.02,0);spine(r,[.24],[.08],[.02],[-.05],[-.18]);both((q,m)=>{r.leg(q,v3(m*(.21+.07*a*m),.105+Math.max(0,m*Math.cos(w))*.07,m*.05),v3(m*.35,0,1),v3(m*.5,0,1));r.arm(q,v3(m*.44,.86,.14),v3(m*.5,-.4,-.8),T3(0,0,m*.4))})},
 rpgbump(r,t,c){const s=c.side,g=up(c.k/.8);r.shift.set(s*.12*g,-.10,0);spine(r,[.14,0,-s*.42*g],[.05],[.03],[0],[-.05,0,s*.2*g]);foot(r,s,s*.12,.105,.10);foot(r,-s,-s*(.16+.18*g),.105,-.10);r.arm(s>0?'L':'R',v3(s*.24,.80,.14),v3(s*.9,.1,-.4));r.arm(s>0?'R':'L',v3(-s*.50,.94,-.08),v3(-s*.4,-.4,-.8))},
 rpgtrap(r,t,c){const g=up(c.k);if(c.hi){r.shift.set(0,-.06,-.03);spine(r,[-.12],[-.16*g],[-.22*g],[.05],[.15*g]);foot(r,1,.14,.105,.08);foot(r,-1,-.14,.105,-.10);arms(r,[.52,.96,-.10],[-.52,.96,-.10]);return}r.shift.set(.03,-.08,0);spine(r,[.10],[.06],[.03],[0],[-.02]);foot(r,1,.11,.105,-.05);r.leg('R',v3(-.10,.12+.12*g,.32-.10*g),v3(-.8,0,.6),v3(-.4,.2,1));wide_(r,.2)},
 rpgwob(r,t,c){const w=Math.sin(c.k*17),d=1-c.k*.5,s=c.side;r.shift.set(s*.10*w*d,-.14,0);spine(r,[.18*w*d,0,-.30*w*d],[.10],[-.10*w,0,0],[0],[-.10,0,.30*w*d]);foot(r,1,.16+.12*w,.105+.10*Math.max(0,w),.12*w);foot(r,-1,-.16+.12*w,.105+.10*Math.max(0,-w),-.12*w);both((q,m)=>r.arm(q,v3(m*.52,1.05+m*w*.22,.10*w),v3(m*.2,-.6,-.7),T3(0,0,m*.6)))},
 rpgsky(r,t,c){const j=Math.abs(Math.sin(t*6))*.04;r.shift.set(0,-.03+j,0);spine(r,[-.04],[-.08],[-.12],[-.10],[-.30]);foot(r,1,.13,.102+j,0);foot(r,-1,-.13,.102+j,0);r.arm('R',v3(-.16,1.46,.10),v3(-.9,.2,-.3));r.arm('L',v3(.30,.76,.10),v3(.9,.1,-.5))}
});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),YAW=v3();
const SHOTP={quick:'kick',power:'kick',low:'kick',knuckle:'kick',first:'kick',thunder:'kick',finesse:'rpgcurl',curve:'rpgcurl',chip:'rpgscoop',volley:'rpgvolley',bicycle:'rpgbike',header:'header',divehead:'rpgdiveh'};
// a: the drawn body. p: the player in the rules. al: how far between two steps. M: the match
RPG.dress=(a,p,al,dt,M)=>{const v=Math.hypot(p.vx,p.vz),A=p.act,k=A?clamp(A.t/A.T):0,big=p.big||1;a.pos.set(lerp(p.px,p.x,al),p.y,lerp(p.pz,p.z,al));a.o.scale.setScalar(big);a.upright();a.yaw=p.yaw;a.lean=0;a.ease=18;a.side=A?.s||1;let air=0;
 const step=a.phase;a.phase+=v*dt*2.35/big;a.stepped=v>1.5&&Math.floor(step/Math.PI)!==Math.floor(a.phase/Math.PI);a.effort=clamp(v/6.6,.2,1.08);
 const along=v>.6?Math.cos(wrap(Math.atan2(p.vx,p.vz)-p.yaw)):1;
 if(!A){
  if(p.keep){a.set(M.owner===p?'hold':v>2.6&&along>.6?'sprint':'keeper');return}
  if(p.stance==='block'&&p.t===1&&v<3.4)a.set('rpgblock');else if(v<.55)a.set(M.phase==='play'&&(M.owner===p||p.t===1)?'ready':'stand');else if(along<.72)a.set('rpgjock');else{const turn_=wrap(p.yaw-(a.yaw0??p.yaw))/Math.max(dt,.001);a.lean=clamp(-turn_*.05,-.32,.32);a.set('sprint')}
  a.yaw0=p.yaw;return}
 a.yaw0=p.yaw;a.ease=30;const y0=A.y0??p.yaw;
 if(A.k==='skill'){const Q=RPG.DRIB[A.m];a.effort=1;if(Q.turn){a.turnBy=smooth(k)*Math.PI*2*A.s;a.yaw=y0+a.turnBy;a.set('rpgroul',k)}else a.set(Q.pose,k);if(A.m==='rainbow')air=.16*up(k);if(A.m==='nutmeg'&&k>.42)a.effort=1}
 else if(A.k==='dash'){a.effort=1.15;a.phase+=dt*20;a.set('sprint');a.tilt(turn(.42,0,0),.3)}
 else if(A.k==='shot'){const h=clamp(A.t/A.at),q=A.t<A.at?.20+h*.36:.56+(A.t-A.at)/(A.T-A.at)*.44,n=A.shot;a.set(SHOTP[n]||'kick',n==='header'?q*.85:q);
  if(n==='bicycle'){a.yaw=Math.atan2(-p.x,(p.t?42:84)-p.z)+Math.PI;const w=up(k*.95);air=.62*w;a.tilt(turn(-1.45*Math.min(1,w*1.15),0,0),.75)}
  else if(n==='header')air=.42*up(k);else if(n==='divehead'){const w=up(k*.9);air=.34*w;a.tilt(turn(1.15*Math.min(1,w*1.2),0,0),.6)}else if(n==='volley'){air=.10*up(k);a.tilt(turn(0,0,-.22*up(k)),.3)}
  else if(n==='power'||n==='thunder')a.tilt(turn(-.10*up(k),0,-.10*up(k)),.2)}
 else if(A.k==='pass'){if(A.pass==='back')a.set('rpgback',k);else a.set(['lob','cross'].includes(A.pass)?'rpgscoop':'kick',.26+k*.62)}
 else if(A.k==='throw')a.set('rpgthrow',k);
 else if(A.k==='wind'){a.set('kick',.42*smooth(Math.min(1,k*1.5)));a.ease=14}
 else if(A.k==='tackle')a.set(A.t<A.at?'ready':'rpgtackle',clamp((A.t-A.at)/(A.T-A.at)));
 else if(A.k==='slide'){a.set(k<.78?'slide':'sit');a.tilt(turn(0,0,0),.6)}
 else if(A.k==='stumble'){a.side=A.dir||1;if(A.T>.6&&k>.42)a.set('sit',0);else if(A.T>.6){a.yaw=p.yaw+smooth(clamp(k/.42))*Math.PI*2*(A.dir||1);a.set('rpgwob',k)}else a.set('rpgwob',k)}
 else if(A.k==='roll'){if(k<.62){a.set('ball');a.tilt(turn(smooth(k/.62)*Math.PI*2,0,0),.45);air=.30*up(k/.62)}else a.set('sit')}
 else if(A.k==='block')a.set('rpgblock');
 else if(A.k==='shoulder'){const o=M.ps.find(q=>q.t!==p.t&&!q.keep&&Math.hypot(q.x-p.x,q.z-p.z)<2.4);a.side=o&&(o.x-p.x)*Math.cos(p.yaw)-(o.z-p.z)*Math.sin(p.yaw)<0?-1:1;a.set('rpgbump',k)}
 else if(A.k==='clear'){a.set(M.ball.y>1?'header':'kick',.2+k*.7);air=M.ball.y>1?.25*up(k):0}
 else if(A.k==='trap'){a.hi=A.hi;a.set('rpgtrap',k)}
 else if(A.k==='evade'){a.side=A.s;a.set('quick',k)}
 else if(A.k==='dive'){const l=A.s*Math.cos(p.yaw),f=Math.min(1,A.t/.17),rise=1-s01(.80,1,k);a.side=l>0?1:-1;a.set('dive');a.tilt(turn(0,0,-a.side*1.34*smooth(f)*rise),.55);air=-.20*f*rise*(p.y<.12?1:0)}
 else if(A.k==='save'){a.set('hold')}
 if(air)a.pos.y+=air};
})();
