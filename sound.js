// Most sounds are made here with Web Audio. The recordings are: the title song (theme.mp3), the Ice tune (ice.mp3), the crowd and ice sounds (sounds.mp3, made by art/sounds/build.pl) and the spoken lines (voices.mp3, see voice.js).
const Sound={on:localStorage.getItem('acs-mute')!=='1',ac:null,
 start(){try{if(!this.ac){this.ac=new(window.AudioContext||window.webkitAudioContext)();const a=this.ac;this.main=a.createGain();this.main.gain.value=this.on?.8:0;this.out=a.createGain();this.out.connect(this.main);const c=a.createDynamicsCompressor();this.main.connect(c);c.connect(a.destination);
   const n=a.sampleRate*2,b=this.noise=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   const s=a.createBufferSource(),f=a.createBiquadFilter();s.buffer=b;s.loop=true;f.type='bandpass';f.frequency.value=620;f.Q.value=.6;this.crowd=a.createGain();this.crowd.gain.value=.05;s.connect(f);f.connect(this.crowd);this.crowd.connect(this.out);s.start()}
  this.ac.resume();this.loadClips()}catch{}},
 mute(){this.on=!this.on;localStorage.setItem('acs-mute',this.on?'0':'1');if(this.main)this.main.gain.setTargetAtTime(this.on?.8:0,this.ac.currentTime,.03);return this.on},
 tone(f0,f1,d,v=.2,type='sine',at=0){if(!this.ac)return;const a=this.ac,t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.out);o.start(t);o.stop(t+d+.05)},
 hiss(f0,f1,d,v=.2,q=1,at=0,type='bandpass'){if(!this.ac)return;const a=this.ac,t=a.currentTime+at,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+Math.min(.05,d*.3));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(this.out);s.start(t,Math.random());s.stop(t+d+.05)},
 sleep(h){if(this.ac)h?this.ac.suspend():this.ac.resume()},hush(h){this.quiet=h;if(h)this.endTheme(.1);if(h)this.shut();if(this.crowd)this.crowd.gain.setTargetAtTime(h?0:.05,this.ac.currentTime,.05)},
 // Music: a small step sequencer. Each song has four bars of chords (semitones from the key), a tune, and a speed.
 SONGS:{title:{k:220,b:104,soft:1,c:[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],m:[12,,,16,,,19,,16,,,14,,,12,,9,,,12,,,16,,14,,,12,,,11,]},
  red:{k:220,b:132,c:[[0,3,7],[0,3,7],[-4,0,3],[-2,2,5]],m:[12,,12,,15,,,12,,,17,,15,,,,12,,12,,15,,,19,,,17,,14,,,,]},
  champion:{k:262,b:126,c:[[0,4,7],[5,9,12],[-3,0,4],[7,11,14]],m:[12,,12,12,16,,19,,24,,,,19,,16,,17,,17,17,21,,24,,23,,19,,14,,19,]}},
 // Recorded match tunes: file, where the repeat starts and ends (seconds, exactly 29 bars), loudness. A team with no file here keeps its made-in-code tune.
 TUNES:{ice:['ice.mp3',.12,53.045,.34]},
 endTrack(){const s=this.band;if(!s)return;this.band=null;s.g.gain.setTargetAtTime(0,this.ac.currentTime,.12);s.stop(this.ac.currentTime+.6)},
 track(){const a=this.ac,id=this.id,T=this.TUNES[id];if(!T||!a||a.state!=='running')return false;if(this.quiet){this.endTrack();return true}if(this.band)return true;
  if(this.reel?.id!==id){const r=this.reel={id};modelBytes(T[0]).then(b=>new Promise((y,n)=>a.decodeAudioData(b,y,n))).then(b=>r.b=b).catch(()=>r.b=false)}
  const b=this.reel.b;if(!b)return b===undefined;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;s.loop=true;s.loopStart=T[1];s.loopEnd=T[2];g.gain.value=T[3];s.g=g;s.connect(g);g.connect(this.out);s.start();this.band=s;return true},
 // Recorded sounds: where each one starts and ends in sounds.mp3. clip() says false when it cannot play, and the made-in-code sound is used instead.
 CLIPS:{goal:[.09,5.99],miss:[6.17,9.87],wall:[10.04,11.39],slip:[11.58,13.83]},
 loadClips(){this.pack??=modelBytes('sounds.mp3').then(b=>new Promise((y,n)=>this.ac.decodeAudioData(b,y,n))).then(b=>this.packed=b).catch(()=>{})},
 clip(n,v){const a=this.ac,b=this.packed;if(!a||!b)return false;const [f,e]=this.CLIPS[n],t=a.currentTime,s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+(e-f)*.7);g.gain.linearRampToValueAtTime(0,t+e-f);s.connect(g);g.connect(this.out);s.start(t,f,e-f);return true},
 // The big crowd is only in the stadium, not in the garden or the schoolyard.
 ooh(){G.mode!=='quest'&&this.clip('miss',.7)||this.cheer(.25)},skid(){const t=this.ac?.currentTime;if(team.cold&&!(t<this.skidAt)&&this.clip('slip',2.4))this.skidAt=t+9},
 play(id){const S=this.SONGS,i=['ice','shadow','magnet','fire','robots'].indexOf(id);if(this.id===id)return;this.endTrack();this.id=id;this.song=S[id]||{...S.red,k:220*2**([2,-2,0,3,5][i]/12),b:[128,124,134,140,136][i]};this.n=0;this.at=0},
 beat(){if(this.solo||this.theme()||this.track())return;const a=this.ac,s=this.song;if(!a||!s||this.quiet||a.state!=='running')return;const d=15/s.b;if(this.at<a.currentTime)this.at=a.currentTime+.05;
  while(this.at<a.currentTime+.18){const n=this.n++,q=n%16,bar=(n>>4)%4,c=s.c[bar],t=this.at-a.currentTime,f=x=>s.k*2**(x/12);this.at+=d;
   if(s.soft?q%8===0:q%4===0)this.tone(130,45,.13,s.soft?.10:.17,'sine',t);if(!s.soft&&q%8===4)this.hiss(1900,1100,.09,.05,.8,t);if(q%4===2)this.hiss(7500,8500,.04,.018,1,t);
   if([0,3,6,8,11,14].includes(q))this.tone(f(c[0])/4,f(c[0])/4,d*1.8,.12,'triangle',t);if(q%2===0)this.tone(f(c[(q>>1)%3])*1,f(c[(q>>1)%3])*1,d*1.5,.026,s.soft?'triangle':'square',t);
   const m=s.m[(bar%2)*16+q];if(m!=null&&(s.soft||(n>>6)%2||s===this.SONGS.champion))this.tone(f(m),f(m),d*2.6,.045,s.soft?'triangle':'square',t)}},
 // The title song: sung once each time Adam comes back to the title screen, and it carries on through the menus. The soft tune follows it.
 endTheme(d=.5){const s=this.src;this.sung=false;if(!s)return;this.src=null;s.onended=null;s.g.gain.setTargetAtTime(0,this.ac.currentTime,d/3);s.stop(this.ac.currentTime+d)},
 // loads the title song; the bytes are fetched early, so it can start together with the opening film
 loadTune(){this.tuneRaw??=modelBytes('theme.mp3');return this.tuneGot??=this.tuneRaw.then(b=>new Promise((y,n)=>this.ac.decodeAudioData(b,y,n))).then(b=>this.tune=b).catch(()=>this.tune=false)},
 sing(v=.5){const a=this.ac,p=a.createBufferSource(),g=a.createGain();g.gain.value=v;p.buffer=this.tune;p.g=g;p.connect(g);g.connect(this.out);p.onended=()=>{if(this.src===p)this.src=null};p.start();this.src=p;this.sung=true},
 theme(){const a=this.ac;if(this.filming)return true;if(!a||a.state!=='running')return false;const s=G.state;if(this.quiet||!['title','journey','comics','map','locker','badges','games'].includes(s)){if(this.src||this.sung)this.endTheme();return false}
  if(this.src)return true;if(this.sung||s!=='title')return false;
  if(!this.tune){this.loadTune();return this.tune!==false}
  this.sing();return true},
 step(){this.hiss(420,180,.07,.05,1)},
 kick(p=1){this.tone(190,48,.16,.45*p+.15);this.hiss(1800,500,.06,.22*p)},
 pick(n){const f=523*2**([0,2,4,7,9,12,14,16,19,21,24,26][n%12]/12);this.tone(f,f,.16,.13,'triangle');this.tone(f*2,f*2,.12,.05,'sine',.03)},jump(){this.tone(260,900,.35,.18,'triangle');this.hiss(600,2600,.35,.12,2)},
 whoosh(){this.hiss(500,2400,.28,.22,2)},slide(){this.hiss(900,260,.5,.18,1)},warn(){this.tone(660,660,.09,.12,'square');this.tone(880,880,.12,.12,'square',.1)},
 good(){[660,880,1320].forEach((f,i)=>this.tone(f,f,.16,.14,'triangle',i*.06))},bad(){this.tone(330,110,.4,.2,'triangle')},bonk(){this.tone(420,90,.18,.3,'triangle');this.tone(700,200,.12,.12,'square',.04)},
 charge(){this.tone(110,880,.9,.10,'sawtooth');this.hiss(400,4200,.9,.10,4)},ready(){[523,784,1047,1568].forEach((f,i)=>this.tone(f,f*1.01,.2,.11,'square',i*.05))},
 thunder(){this.hiss(3800,70,1.3,.75,.5,0,'lowpass');this.tone(130,32,.9,.55,'sawtooth');for(let i=0;i<5;i++)this.hiss(5000,1500,.05,.3,3,i*.07)},
 lift(){this.tone(90,620,.9,.2,'sine');this.tone(135,930,.9,.1,'triangle',.08)},freeze(){this.hiss(5000,9000,.5,.12,5);[1800,2400,3100].forEach((f,i)=>this.tone(f,f,.18,.05,'triangle',i*.07))},slip(){this.tone(900,1500,.22,.07,'sine')},
 shatter(){if(this.clip('wall',.8))return;for(let i=0;i<8;i++)this.tone(1500+Math.random()*2600,900+Math.random()*900,.18,.09,'triangle',i*.035);this.hiss(6000,1800,.5,.35,1)},roar(){this.tone(95,55,1.2,.5,'sawtooth');this.tone(142,70,1.1,.3,'square',.05);this.hiss(700,160,1.2,.5,1)},
 clash(){this.tone(220,240,.8,.12,'sawtooth');this.hiss(1500,3200,.8,.16,3)},
 goal(){this.tone(196,196,.7,.16,'sawtooth');this.tone(294,294,.7,.13,'sawtooth');[523,659,784,1047].forEach((f,i)=>this.tone(f,f,.3,.14,'square',.25+i*.11));G.mode!=='quest'&&this.clip('goal',1.1)||this.cheer(1)},
 cheer(k=.5){if(!this.ac)return;const g=this.crowd.gain,t=this.ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(.05+.42*k,t,.08);g.setTargetAtTime(.05,t+.5+1.8*k,.8)},
 whistle(){this.tone(2300,2350,.34,.10,'square');this.tone(2420,2380,.34,.08,'square')}
};
