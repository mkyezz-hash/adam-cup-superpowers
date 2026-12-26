// Spoken lines: Dad, Adam and the kids read the captions and the comics. There is no running commentary. The speech button turns only the voices off.
// VOICES (voices.js) finds a recording by the exact words of the line, so if you change a line in me.js it goes quiet instead of saying the old words.
Object.assign(Sound,{talk:localStorage.getItem('acs-voice')!=='0',turn:0,
 loadVoices(){return this.words??=modelBytes('voices.mp3').then(b=>new Promise((y,n)=>this.ac.decodeAudioData(b,y,n))).catch(()=>null)},
 // lines: words to say one after the other. The music and the crowd get quieter while someone speaks.
 // stay: the line may carry on while play begins (a captain's greeting); it stops when the attack is over.
 async speak(lines,late=0,stay=false){this.shut();const a=this.ac,n=this.turn,l=lines.map(t=>VOICES[t]).filter(Boolean),from=G.state;if(!a||!this.talk||!this.on||!l.length)return;const t0=a.currentTime,b=await this.loadVoices();
  if(!b||n!==this.turn||!this.talk||!stay&&G.state!==from||a.currentTime-t0>2.5)return;let at=Math.max(a.currentTime+.05,t0+late);this.said=l.map(([s,e])=>{const q=a.createBufferSource(),g=a.createGain();q.buffer=b;g.gain.value=1;q.connect(g);g.connect(this.main);q.start(at,s,e-s);q.g=g;at+=e-s+.3;return q});
  this.from=stay?null:from;this.till=at;this.out.gain.cancelScheduledValues(0);this.out.gain.setTargetAtTime(.38,t0+late,.08);this.out.gain.setTargetAtTime(1,at,.25)},
 shut(){this.turn++;if(!this.said)return;const t=this.ac.currentTime;for(const q of this.said){q.g.gain.setTargetAtTime(0,t,.03);q.stop(t+.15)}this.said=null;this.out.gain.cancelScheduledValues(0);this.out.gain.setTargetAtTime(1,t,.1)},
 talking(){return !!this.said&&this.ac.state==='running'&&this.ac.currentTime<this.till-.1},
 talkTick(){if(G.greet&&(told()||!['start','run','show'].includes(G.state))){G.greet=false;$('say').hidden=true}if(this.ac?.currentTime>1&&this.talk)this.loadVoices();if(!this.said)return;if(this.from?G.state!==this.from:['title','map','journey','comics','lost','saved','goal','result','champion'].includes(G.state))this.shut();else if(this.ac.currentTime>this.till)this.said=null},
 voices(){this.talk=!this.talk;localStorage.setItem('acs-voice',this.talk?'1':'0');if(!this.talk)this.shut();return this.talk}});
$('voice').onclick=e=>{e.stopPropagation();Sound.start();$('voice').classList.toggle('off',!Sound.voices())};$('voice').classList.toggle('off',!Sound.talk);
