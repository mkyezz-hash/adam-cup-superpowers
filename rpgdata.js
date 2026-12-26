// THE FOOTBALL MATCH: all the numbers and words. Change them here; the rules are in rpgsim.js and the pictures in rpgview.js.
const RPG={};
// How good a trick is against what the defender is doing: jockey (waits), press (runs in), lunge (tackles), block (legs wide in front of a shot).
// Above 0 he is beaten, and the number is roughly the head start. Below 0 he reads it. side/fwd: speed of the move. b: where the ball goes (left, up, ahead).
RPG.DRIB={
 step:{n:'STEP-OVER',pose:'stepover',T:.46,side:4.4,fwd:4.6,cost:.07,win:{jockey:.28,press:.15,lunge:.35,block:-.10},b:(k,s)=>[s*.42*RPG.st(.5,.85,k),0,.52]},
 double:{n:'DOUBLE STEP-OVER',pose:'rpgdouble',T:.70,side:4.6,fwd:3.6,cost:.11,win:{jockey:.50,press:-.15,lunge:.10,block:.22},b:(k,s)=>[s*.46*RPG.st(.68,.92,k),0,.52]},
 roulette:{n:'ROULETTE',pose:'roulette',turn:1,safe:1,T:.62,side:3.6,fwd:4.6,cost:.13,win:{jockey:-.10,press:.42,lunge:.60,block:-.10},b:(k,s)=>[s*.18*Math.sin(k*3.14),0,.42-.22*Math.sin(k*3.14)]},
 rainbow:{n:'RAINBOW FLICK',pose:'rainbow',off:.26,T:.72,side:1.0,fwd:6.4,cost:.20,win:{jockey:.35,press:.28,lunge:.20,block:.55},b:(k,s)=>[0,.1*k,.40-.55*RPG.st(0,.26,k)]},
 elastico:{n:'ELASTICO',pose:'snake',T:.50,side:5.4,fwd:4.4,cost:.16,win:{jockey:.42,press:.20,lunge:.15,block:.30},b:(k,s)=>[-s*.36*RPG.st(0,.34,k)+s*.86*RPG.st(.38,.7,k),0,.46]},
 nutmeg:{n:'NUTMEG',pose:'nutmeg',off:.24,T:.60,side:4.8,fwd:6.4,cost:.12,win:{jockey:-.15,press:.10,lunge:.48,block:.65},b:(k,s)=>[0,0,.48+.4*k]},
 feint:{n:'BODY FEINT',pose:'rpgfeint',T:.36,side:4.8,fwd:5.0,cost:.05,win:{jockey:.20,press:.30,lunge:.26,block:-.05},b:(k,s)=>[s*.34*RPG.st(.45,.9,k),0,.54]},
 fake:{n:'FAKE SHOT',pose:'rpgfake',T:.46,side:4.6,fwd:3.2,cost:.07,win:{jockey:.26,press:.10,lunge:.22,block:.62},b:(k,s)=>[s*.48*RPG.st(.55,.9,k),0,.50]},
 heel:{n:'HEEL-TO-HEEL',pose:'rpgheel',T:.44,side:1.8,fwd:7.6,cost:.12,win:{jockey:.15,press:.45,lunge:.36,block:0},b:(k,s)=>[s*.08,0,.40-.42*Math.sin(Math.min(1,k*1.8)*3.14)+.5*RPG.st(.55,1,k)]},
 drag:{n:'DRAG BACK',pose:'drag',safe:1,T:.54,side:4.8,fwd:-2.6,cost:.06,win:{jockey:-.20,press:.45,lunge:.65,block:-.20},b:(k,s)=>[s*.4*RPG.st(.5,.85,k),0,.50-.40*RPG.st(.05,.4,k)+.36*RPG.st(.55,.95,k)]},
 stopgo:{n:'STOP AND GO',pose:'rpgstop',T:.60,side:1.2,fwd:8.0,stop:.5,cost:.12,win:{jockey:.12,press:.50,lunge:.30,block:-.10},b:(k,s)=>[0,0,.34+.24*k]},
 cut:{n:'EXPLOSIVE CUT',pose:'rpgcut',T:.40,side:8.4,fwd:3.4,boost:.5,cost:.24,win:{jockey:.14,press:.22,lunge:.55,block:.12},b:(k,s)=>[s*.55*RPG.st(.1,.5,k),0,.44]}};
// v: speed (m/s); up: usual height at the goal; hit: how hard it is to hold
RPG.SHOT={
 quick:{n:'SHOT',v:18,up:.7},power:{n:'POWER SHOT',v:27,up:1.1,hit:.10,cost:.10},finesse:{n:'FINESSE',v:18,up:.9,bend:.45,sharp:1},low:{n:'LOW DRIVE',v:22,up:.12},
 chip:{n:'CHIP',v:11,up:1.2,loft:1},curve:{n:'CURVED SHOT',v:20,up:1.0,bend:1},knuckle:{n:'KNUCKLE BALL',v:24,up:1.2,wobble:1,cost:.08},
 first:{n:'FIRST-TIME SHOT',v:21,up:.6,quick:1},volley:{n:'VOLLEY',v:22,up:.9,quick:1},bicycle:{n:'BICYCLE KICK',v:17,up:1.1,cost:.12},
 header:{n:'HEADER',v:15,up:1.2,quick:1},divehead:{n:'DIVING HEADER',v:18,up:.7,quick:1,cost:.10},
 // the realms' own shots. late: seconds the keeper sees it later; bend: how round it flies
 thunder:{n:'THUNDER STRIKE',v:32,up:1.2,hit:.22,special:1},meteor:{n:'METEOR STRIKE',v:29,up:1.3,hit:.42,special:1},arctic:{n:'ARCTIC FINISH',v:26,up:.35,hit:.05,late:.10,special:1},ghost:{n:'GHOST FINISH',v:23,up:.9,late:.16,special:1},
 orbit:{n:'ORBIT SHOT',v:23,up:1.1,bend:1.7,late:.02,special:1},precision:{n:'PRECISION STRIKE',v:27,up:1.0,exact:1,special:1},ultimate:{n:'ULTIMATE COMBINATION',v:30,up:1.2,hit:.25,late:.03,special:1}};
RPG.PASS={ground:'PASS',through:'THROUGH BALL',lob:'LOBBED PASS',back:'BACKHEEL',onetwo:'ONE-TWO!',cross:'CROSS',first:'FIRST-TIME PASS',nolook:'NO-LOOK PASS'};
RPG.DEF={tackle:'TACKLE!',slide:'SLIDE TACKLE!',intercept:'INTERCEPTED!',shoulder:'SHOULDER!',block:'BLOCKED!',recover:'RECOVERY RUN',air:'CLEARED!',line:'OFF THE LINE!'};
// Rival players. dare: how soon he tackles; wait: how long he holds back; reach: length of a tackle
RPG.RIVAL={wall:{n:'THE WALL',sp:6.1,dare:1.1,wait:1.0,reach:.90,wind:.30,big:1.14,like:'block'},hunter:{n:'THE HUNTER',sp:7.0,dare:2.0,wait:.25,reach:.95,wind:.24,big:1,like:'press'},
 rocket:{n:'THE ROCKET',sp:8.3,dare:3.2,wait:.15,reach:.95,wind:.19,big:.94,like:'press',over:.55},phantom:{n:'THE PHANTOM',sp:6.9,dare:1.4,wait:.6,reach:.95,wind:.24,big:1,like:'lane'},
 strategist:{n:'THE STRATEGIST',sp:6.5,dare:1.5,wait:.55,reach:.95,wind:.24,big:1,like:'jockey',study:1},mirror:{n:'THE MIRROR',sp:6.9,dare:1.6,wait:.45,reach:.95,wind:.24,big:1,like:'jockey',copy:1}};
// Who plays, and how the match starts. The first match is always the first line of both.
RPG.PAIRS=[['wall','hunter'],['strategist','rocket'],['wall','phantom'],['mirror','hunter'],['strategist','phantom'],['wall','rocket'],['mirror','phantom']];
RPG.STARTS=[{score:[2,2],time:60},{score:[1,2],time:60,n:'ONE GOAL DOWN!'},{score:[0,0],time:75,n:'A FRESH START!'},{score:[3,2],time:50,n:'HOLD THE LEAD!'},{score:[2,2],time:.05,n:'NEXT GOAL WINS!'}];
RPG.REALM={lightning:{n:'LIGHTNING REALM',time:10,speed:1.14,skill:.22,step:'THUNDER STEP',shot:'thunder',tint:0x1973ff,glow:0x59e6ff,film:'bolt',tip:'DASH PAST THEM. HARD SHOT.'},
 fire:{n:'FIRE REALM',time:9,speed:1.10,skill:.18,step:'FLAME DASH',shot:'meteor',tint:0xff5a10,glow:0xffc23a,film:'comet',tip:'BUMPS RIVALS AWAY. HEAVIEST SHOT.'},
 ice:{n:'ICE REALM',time:11,speed:1.04,skill:.20,step:'FROZEN FOCUS',shot:'arctic',tint:0x35b8f0,glow:0xd6f6ff,film:'flash',slow:.70,tip:'RIVALS SLIP AND SLOW DOWN.'},
 shadow:{n:'SHADOW REALM',time:10,speed:1.10,skill:.24,step:'PHANTOM DRIBBLE',shot:'ghost',tint:0x7a2be0,glow:0xd9a8ff,film:'lift',tip:'THEY CHASE YOUR SHADOW.'},
 magnet:{n:'MAGNET REALM',time:10,speed:1.05,skill:.16,step:'GRAVITY CONTROL',shot:'orbit',tint:0xe0283c,glow:0xffb0b8,film:'magnet',pull:8,tip:'PULLS THE BALL TO YOU.'},
 robot:{n:'ROBOT REALM',time:12,speed:1.06,skill:.40,step:'PERFECT VISION',shot:'precision',tint:0x0fb8a8,glow:0x7dfbe4,film:'dragon',tip:'TRICKS ALWAYS FIT. EXACT SHOT.'},
 golden:{n:'GOLDEN CAPTAIN',time:12,speed:1.10,skill:.20,step:'TEAM SYNC',shot:'ultimate',tint:0xf0a010,glow:0xfff0a8,film:'golden',team:1.22,tip:'YOUR FRIEND GETS THE POWER TOO!'}};
RPG.REALMS=Object.keys(RPG.REALM);RPG.NEED={lightning:0,fire:1,ice:2,shadow:3,magnet:4,robot:5,golden:7};
// Energy: a new kind of good play is worth the most; the same thing again is worth half, then a quarter.
RPG.GAIN={triangle:18,beat:15,onetwo:17,pass:6,tackle:14,slide:14,intercept:15,shoulder:12,block:13,air:14,line:20,shot:9,aerial:16,goal:22,rebound:10,duel:8,clear:6};
// Layla's notebook. One short line at a time, only when the ball is dead or something important is new.
RPG.LAYLA={
 wall:['THE WALL WILL NOT BE PUSHED. GO AROUND HIM!'],hunter:['THE HUNTER BITES EARLY. SPIN AWAY!'],rocket:['THE ROCKET CANNOT BRAKE. STOP AND LET HIM FLY BY!'],phantom:['THE PHANTOM STEALS PASSES. DRIBBLE PAST HIM!'],strategist:['THE STRATEGIST WRITES EVERYTHING DOWN. NEVER REPEAT!'],mirror:['THE MIRROR COPIES YOUR LAST TRICK. CHANGE IT!'],
 copied:['HEY! THAT WAS YOUR TRICK!'],
 start:['TWO ALL! ONE MINUTE! NO PRESSURE. OKAY, A LITTLE PRESSURE!','I DREW A PLAN. THEN I SPILLED NOODLES ON IT. JUST PLAY!','THE WALL IS SLOW. THE HUNTER IS FAST. YOU ARE FASTER!'],
 read:['HE KNOWS THAT TRICK NOW. SHOW HIM A NEW ONE!','SAME TRICK AGAIN? EVEN TURBO THE TORTOISE SAW IT COMING!'],
 full:['YOUR BOOTS ARE GLOWING! PRESS THE LIGHTNING!'],
 saved:['SAVED! GO WHERE HE IS NOT!','HE HAS GOOD GLOVES. AIM FOR THE CORNER!'],
 lost:['THEY SCORED. BREATHE. OUR BALL!'],up:['WE LEAD! NOW KEEP THE BALL, LIKE THE LAST SLICE OF PIZZA!'],corner:['CORNER! GET READY TO JUMP!'],golden:['NEXT GOAL WINS. MY PEN IS SHAKING!']};
