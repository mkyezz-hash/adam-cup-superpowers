// ADAM'S FILE: everything personal in the game is here, so it can change as he grows. Change words, colours or names and reload.
// Keep it to first names. No surname, age, school, address, photo, or business names: the game may be shared one day.
// Colours are 0xRRGGBB. skin: 0 light, 1 brown, 2 fair, 3 dark. hair: 'short' or 'spiky'. extra: 'pigtails', 'scarf' (hijab), 'cone' (ice cream).
const ME={
 name:'ADAM',
 toothGap:true,        // a front tooth is missing in his big smile
 friends:{             // they pass to Adam. shot: the name of the goal they make together. move: rocket, curve, wobble or noodle
  santiago:{name:'SANTIAGO',shot:'ROCKET VOLLEY',move:'rocket',number:9,skin:0,hair:'spiky',col:0x3a2214,shine:0x7a4a2a,trim:0xff7a1a},
  nico:{name:'NICO',shot:'BIG BRAIN BEND',move:'curve',number:8,skin:2,hair:'short',col:0x8a5a24,shine:0xd09a50,trim:0x37e08a},
  younis:{name:'YOUNIS',shot:'WOBBLE BALL',move:'wobble',number:1,skin:1,hair:'short',col:0x17100a,shine:0x5a3a28,trim:0xffd21f},
  layla:{name:'LAYLA',shot:'NOODLE TWIST',move:'noodle',number:11,skin:0,hair:'short',col:0x2a170c,shine:0x6e4428,trim:0xff5ab0,extra:'pigtails'}},
 family:{              // they cheer from the flying balcony
  mum:{name:'MUM',skin:0,extra:'scarf',scarf:0xe8a0b4,col:0x20140c,shine:0x5a3a28,shirt:0x7a3a6a,trim:0xffd7a8,tall:1.12},
  dad:{name:'DAD',skin:0,hair:'short',col:0x17100a,shine:0x4a3426,shirt:0x05234f,trim:0x0b84d2,tall:1.18},
  layla:{same:'layla',shirt:0x6a2ad0,trim:0xff5ab0},
  teta:{name:'TETA',skin:0,extra:'scarf',scarf:0xcfc4ea,col:0x888888,shine:0xbbbbbb,shirt:0x2a7a78,trim:0xffffff,tall:1.06},
  gedo:{name:'GEDO',skin:0,hair:'short',col:0xb9bcc4,shine:0xffffff,shirt:0x6a4a2a,trim:0xffd21f,tall:1.1},
  uncle:{name:'UNCLE AHMED',skin:1,hair:'short',col:0x17100a,shine:0x4a3426,shirt:0xb01824,trim:0xffffff,tall:1.18,extra:'cone'}},
 balcony:['GO ADAM!','يلا يا آدم!'],
 // one line under each goal party: [English, Arabic]. {F} is the friend who passed. Dad says them aloud, in the language chosen on the title screen. A line you change goes silent until it is recorded again (voices.js).
 say:{
  pocket:[['HANDS IN HIS POCKETS. EASY!','حاطط إيده في جيبه وكأنه معملش حاجة!']],
  pizza:[['SOMEONE PROMISED ADAM PIZZA!','حد يوعد الواد ده ببيتزا كل ماتش!']],
  family:[['DAD IS GOING CRAZY UP HERE!','يا نهار أبيض يا آدم! إيه الجول ده!'],['EVEN LAYLA STOPPED LAUGHING!','ليلى بطلت ضحك من كتر الانبهار!']],
  knees:[['ADAAAAM! WHAT A FINISH!','ده إنت لعيب تقيل أوي!'],['FROM THE DESERT TO THE STARS!','إيه الحلاوة دي يا نجم!']],
  five:[['GREAT PASS, {F}!','الله عليك يا آدم، أهو ده اللعب الجماعي!'],['A GOAL FOR TWO HEROES!','الله عليكم يا أبطال!']],
  miss:[['THE NEXT BALL IS YOURS!','معلش يا بطل، الكورة الجاية بتاعتك!'],['GOOD TRY! GO AGAIN!','ولا يهمك، يلا تاني!'],['SHAKE IT OFF, CHAMP!','معلش يا بطل!']]},
 // what a rival captain says aloud when the match starts: [English, Arabic]. Only teams with a recording are here.
 boast:{ice:['BRRR! CAREFUL, ADAM! MY ICE IS VERY SLIPPERY!','بررر! خلي بالك يا آدم! التلج بتاعي بيزحلق أوي!']},
 dad:{ice:'SHOOT OVER THE ICE!',shadow:'REAL ONES HAVE A SHADOW!',magnet:'WAIT FOR BLUE, THEN SHOOT!',fire:'SHOOT LOW!',robots:'TRY A NEW CORNER!',family:'PRESS DODGE WHEN THEY SLIDE!',any:'PRESS DODGE WHEN THEY SLIDE!'},
 // LETTERS to Adam. Each comes once and stays in his mailbox. Change any words here and reload; everybody who has the link can read them.
 // face: a picture in comics/faces, or uncle. art: the joke picture, in letters/. when: start (first time in the game), c1 (before chapter 1), d1 (after chapter 1), lost (first lost match). ps is the joke at the end.
 letters:[
  {id:'start',from:'dad',face:'dad',col:'#0b63d8',art:'lamp',
   en:['ADAM!','Breaking news: the goalkeepers had a meeting. Now they wear two pairs of gloves when you play!','I am proud of you before the match, not only when you win. Go and have fun!'],enps:'No shooting in the living room. The lamp remembers!',
   ar:['يا آدم!','خبر عاجل: حراس المرمى عملوا اجتماع. من النهارده هيلبسوا جوانتيين فوق بعض وإنت بتلعب!','أنا فخور بيك من قبل الماتش، مش بس لما تكسب. يلا العب وانبسط!'],arps:'ممنوع الشوط في الصالة. الأباجورة لسه فاكرة!'},
  {id:'c1',from:'mum',face:'mum',col:'#1f9d78',art:'pot',
   en:['MY CHAMPION!','My flowers asked me to write to you. They saw your ball. They are shaking!','Run around them, please. I know you can do it! But the sunflower is wearing a helmet.'],enps:'The cactus wants to play in defence!',
   ar:['يا بطلي!','الورد بتاعي طلب مني أكتبلك. شاف الكورة بتاعتك وبيترعش!','لف حواليه من فضلك. أنا عارفة إنك قدها! بس عباد الشمس لابس خوذة.'],arps:'الصبارة عايزة تلعب في الدفاع!'},
  {id:'d1',from:'layla',face:'layla',col:'#ff5ab0',art:'noodle',
   en:['HEY, ADAM!','I laughed at you one time. Okay, ten times.','Then you scored, and I forgot to laugh! You are really good.'],enps:'I clapped seventeen times. Don\'t tell anyone!',
   ar:['إنت يا آدم!','ضحكت عليك مرة. ماشي، عشر مرات.','بعدين جبت جول ونسيت أضحك! إنت جامد بجد.'],arps:'سقفتلك سبعتاشر مرة. أوعى تقول لحد!'},
  {id:'c2',from:'santiago',face:'santiago',col:'#ff7a1a',art:'pigeon',
   en:['CAPTAIN ADAM!','The big kids are BIG! I looked up at one, and my neck still hurts.','But we know a secret: we pass! Pass to me. Pass to Nico. Do not pass to the pigeon.'],enps:'The pigeon is offside!',
   ar:['يا كابتن آدم!','العيال الكبار كبار أوي! بصيت لفوق على واحد فيهم ورقبتي لسه بتوجعني.','بس إحنا عندنا سر: بنباصي! باصيلي. باصي لنيكو. أوعى تباصي للحمامة!'],arps:'الحمامة واقفة تسلل!'},
  {id:'d2',from:'younis',face:'younis',col:'#d8232a',art:'post',
   en:['WOW, ADAM!','You had the ball, and you gave it to a friend. That is what a captain does!','I was so happy that I hugged the goalpost. It did not hug me back.'],enps:'Next time I hug you. You are softer!',
   ar:['إيه ده يا آدم!','الكورة كانت معاك وباصيتها لصاحبك. هو ده الكابتن!','من فرحتي حضنت القايم. بس هو ما حضننيش!'],arps:'المرة الجاية هحضنك إنت. إنت أطرى!'},
  {id:'c3',from:'uncle',face:'uncle',col:'#8a4fd8',art:'cone',
   en:['ADAM, MY FRIEND!','The desert is very hot. I bought you an ice cream. It melted! I bought another one. I ate it, to save it from the sun.','Remember: stop, look, then shoot. You can do it!'],enps:'A camel just asked me for strawberry!',
   ar:['يا آدم يا صاحبي!','الصحرا حر أوي. جبتلك آيس كريم، ساح! جبت واحد تاني، وأكلته عشان أنقذه من الشمس.','افتكر: اقف، بص، وبعدين شوط. إنت قدها!'],arps:'فيه جمل لسه طالب مني آيس كريم فراولة!'},
  {id:'d3',from:'dad',face:'dad',col:'#0b63d8',art:'camel',
   en:['ADAM, MY STAR!','You hit the wall. Then you stopped, you looked, and you tried again. That is the part I love most!','I shouted so loudly that the camel dropped his ice cream!'],enps:'The camel is not angry. He is your fan now!',
   ar:['يا نجمي يا آدم!','الكورة جت في الحيطة. بعدها وقفت، وبصيت، وجربت تاني. دي أكتر حتة حبيتها!','زعقت من الفرحة لدرجة إن الجمل وقّع الآيس كريم بتاعه!'],arps:'الجمل مش زعلان. ده بقى من جمهورك!'},
  {id:'lost',from:'mum',face:'mum',col:'#1f9d78',art:'hug',
   en:['MY LOVE!','Champions miss too. They drink water, laugh and try again.','I love you with ten goals, and with zero goals.'],enps:'Hugs do not need a scoreboard!',
   ar:['يا حبيبي!','الأبطال كمان بيضيعوا كور. بيشربوا ميه، ويضحكوا، ويجربوا تاني.','بحبك بعشر أجوال، ومن غير ولا جول.'],arps:'الأحضان مش محتاجة نتيجة!'}],
 // one short note on the title screen, a new one each time: [face, English, Arabic]
 notes:[
  ['dad','The goal is big. The keeper is small. You know what to do!','الجول كبير والحارس صغير. إنت عارف هتعمل إيه!'],
  ['layla','I hid your left boot. Just joking! Or am I?','خبيت فردة جزمتك الشمال. بهزر! ولا مش بهزر؟'],
  ['mum','Water first. Then goals!','اشرب ميه الأول. وبعدين الأجوال!'],
  ['uncle','Every goal is one ice cream. Please, go slowly!','كل جول بآيس كريم. بالراحة عليا!'],
  ['santiago','I dreamed I was a rocket. I fell out of bed!','حلمت إني صاروخ. وقعت من على السرير!'],
  ['younis','My gloves are clean. My socks? Do not ask!','الجوانتي نضيف. الشراب؟ ما تسألش!'],
  ['nico','I counted the stars. You are number ten!','عديت النجوم. إنت رقم عشرة!'],
  ['dad','A mistake? Good! Now you know one more thing.','غلطت؟ حلو! كده عرفت حاجة جديدة.'],
  ['layla','You are the best brother. This note will explode now!','إنت أحسن أخ. الورقة دي هتنفجر دلوقتي!'],
  ['mum','Brave is when you try again.','الشجاع هو اللي بيجرب تاني.']],
 // badges are only ever won, never taken away: [name, how to win it, picture]
 // Adam's Journey: [who speaks, English, Arabic]. who: '' is the story itself
 story:[
  {name:'LITTLE CHAMPION',tip:'MIND THE FLOWERS!',
   open:[['','ADAM HAS A BIG DREAM.','آدم عنده حلم كبير.'],['','EVERY MORNING, HE RUNS TO THE GARDEN.','كل يوم الصبح بيجري على الجنينة.'],['ADAM','ONE DAY I WILL PLAY IN THE STARS!','في يوم هلعب بين النجوم!'],['LAYLA','THE STARS? FIRST, PASS THE FLOWERPOTS!','نجوم إيه؟ عدي من الزرع الأول!'],['ADAM','WATCH ME, LAYLA!','طب اتفرجي عليا يا ليلى!'],['DAD','KEEP THE BALL CLOSE. AND MIND MUM\'S FLOWERS!','خلي الكورة قريبة. وخلي بالك من ورد ماما!']],
   mid:[['','LEFT! RIGHT! LEFT! ADAM IS SO FAST!','شمال! يمين! شمال! آدم سريع أوي!'],['LAYLA','OKAY. THAT WAS GOOD. A LITTLE!','ماشي. كانت حلوة. شوية!'],['DAD','GREAT DRIBBLING! NOW BEAT US ALL!','مراوغة جامدة! يلا العب ضدنا كلنا!']],
   end:[['MUM','MY CHAMPION! COME AND DRINK SOME WATER!','بطلي حبيبي! تعالى اشرب ميه!'],['LAYLA','CAN YOU TEACH ME THAT TRICK?','ممكن تعلمني الحركة دي؟'],['ADAM','YES! LET\'S PLAY TOGETHER!','أيوه! يلا نلعب سوا!'],['DAD','WELL PLAYED, CHAMP!','برافو يا بطل!']],prize:['ball','GARDEN BALL']},
  {name:'SCHOOLYARD LEGENDS',tip:'NO PASS, NO GOAL!',
   open:[['','A NEW DAY. A TEAM OF FRIENDS.','يوم جديد. وفريق أصحاب.'],['SANTIAGO','LOOK! THE BIG KIDS HAVE THE PITCH!','بصوا! العيال الكبار واخدين الملعب!'],['ADAM','CAN WE PLAY TOO?','ممكن نلعب إحنا كمان؟'],['BIG KIDS','TOO SMALL TO BEAT US!','إنتوا صغيرين علينا!'],['','ADAM IS SAD. BUT ONLY FOR A MOMENT.','آدم زعل. بس لحظة واحدة.'],['NICO','THEY ARE BIG. BUT WE CAN PASS!','هما كبار. بس إحنا بنعرف نباصي!']],
   mid:[['','PASS! RUN! PASS! GOAL!','باصي! اجري! باصي! جول!'],['ADAM','I PASS TO YOU. YOU PASS TO ME!','أباصيلك، وتباصيلي!'],['SANTIAGO','WE ARE A TEAM! LET\'S PLAY THEM!','إحنا فريق! يلا نلعب ضدهم!']],
   end:[['','THE SMALL TEAM WINS THE BIG GAME!','الفريق الصغير كسب الماتش الكبير!'],['BIG KIDS','WOW! CAN WE PLAY WITH YOU?','إيه الجمال ده! ممكن نلعب معاكم؟'],['ADAM','OF COURSE! FOOTBALL IS FOR EVERYONE!','أكيد! الكورة للكل!'],['NICO','TOMORROW, WE PLAY AGAIN!','بكرة نلعب تاني!']],prize:['kit','TEAM KIT']},
  {name:'DESERT STAR',tip:'LOOK, THEN SHOOT!',
   open:[['','ADAM GOES TO THE DESERT.','آدم راح الصحرا.'],['','THE PITCH IS ON A ROOF!','الملعب فوق السطح!'],['ADAM','WOW! I CAN SEE THE STARS!','الله! أنا شايف النجوم!'],['SAIF','WE ARE THE STARS HERE!','إحنا النجوم هنا!'],['','ADAM SHOOTS. OH NO! HE HITS THE WALL.','آدم شاط. يا خسارة! جت في الحيطة.'],['DAD','STOP. LOOK. THEN SHOOT!','اقف. بص. وبعدين شوط!']],
   mid:[['','HE LOOKS UP. HE SEES THE EMPTY CORNER.','رفع عينه. شاف الزاوية الفاضية.'],['LAYLA','YOU LOOK, THEN YOU SCORE! COOL!','بتبص، وبعدين بتجيب جول! جامد!'],['SAIF','GOOD SHOT! NOW PLAY MY TEAM!','شوطة حلوة! يلا العب ضد فريقي!']],
   end:[['','THE LITTLE STAR SHINES!','النجم الصغير نوّر!'],['SAIF','YOU ARE A REAL STAR, ADAM!','إنت نجم بجد يا آدم!'],['ADAM','WE ALL SHINE TOGETHER!','كلنا بننوّر سوا!'],['SAIF','TAKE THESE GOLDEN BOOTS!','خد الجزمة الدهبي دي!']],prize:['boots','GOLDEN BOOTS']},{name:'THE NILE DREAM'},{name:'THE WHITE CITY'},{name:'THE WORLD STAGE'},{name:'THE LEGEND'}],
 badges:{
  goal1:['DESERT WONDERKID','Win a cup match','star'],pocket:['THE POCKET','3 tricks, then a goal','pocket'],pizza:['PIZZA POWER','Score 10 goals','pizza'],
  assist:['ASSIST MACHINE','5 goals from a pass','pass'],together:['BETTER TOGETHER','Score with all 4 friends','team'],never:['NEVER GIVE UP','Beat a team that beat you','up'],
  comeback:['COMEBACK KID','Win after 2 misses','back'],dad:['DAD\'S MVP','Win the family match','cup'],layla:['LAYLA\'S NIGHTMARE','Beat the family 3-0','noodle'],
  mum:['MUM\'S CHAMPION','Win wearing Mum\'s crochet','yarn'],ice:['ICE CREAM CHAMPION','Win a Planet of the Day','cone'],royal:['ROYAL DREAMER','Win in the white kit','crown'],
  pharaoh:['PHARAOH IN TRAINING','Win the Galaxy Cup','pyramid'],captain:['CAPTAIN ADAM','Win 10 matches','band'],
  combo:['LEGENDARY','Make a combo of 5','star'],onetwo:['BEST FRIENDS','5 one-two passes','team'],thief:['BALL THIEF','Win the ball back 10 times','back'],moves:['TRICK MASTER','Use 7 different tricks','up']}
};
