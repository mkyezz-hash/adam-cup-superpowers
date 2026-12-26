// Letters to Adam and the mailbox. The words are in me.js (letters, notes). my.mail remembers them: 1 waiting, 2 read. Letters never run out or go away.
my.mail=my.mail||{};my.note=my.note||0;
const POST={now:null,then:null,at:0,box:false};
const letterOf=id=>ME.letters.find(l=>l.id===id),letterName=l=>tr((ME.friends[l.from]||ME.family[l.from]).name),unread=()=>ME.letters.filter(l=>my.mail[l.id]===1);
// pictures: a family face from the comics, or a joke picture from the letters folder
const PORTRAITS=['adam','dad','layla','mum','nico','santiago','younis'],doodle=k=>`<img src="letters/${k}.jpg" alt="">`,faceOf=l=>PORTRAITS.includes(l.face)?`<img src="comics/faces/${l.face}.webp" alt="">`:doodle(l.face);

function mailButton(){const n=unread().length,b=$('mailgo');b.classList.toggle('new',n>0);b.querySelector('b').textContent=n||'';b.hidden=!G.ready||!Object.keys(my.mail).length}
// put a letter in the box; show it at once when the moment is right
function deliver(id,then){const l=letterOf(id);if(!l||my.mail[id])return false;my.mail[id]=1;keep();mailButton();envelope(l,then);return true}
function envelope(l,then){POST.now=l;POST.then=then||null;POST.at=performance.now();const e=$('letter');e.className='shut';e.hidden=false;e.style.setProperty('--c',l.col);e.dir=arabic?'rtl':'ltr';
 e.innerHTML=`<button class="env"><i class="flap"></i><span class="seal">${faceOf(l)}</span><em>${tr('TO: ADAM')}</em></button><h3>${tr('A LETTER FOR ADAM!')}</h3><b class="tapit">${tr('TAP TO OPEN')}</b>`;Sound.whoosh()}
function openLetter(l){const k=arabic?'ar':'en',t=l[k];POST.now=l;POST.at=performance.now();my.mail[l.id]=2;keep();mailButton();const e=$('letter');e.className='open';e.hidden=false;e.style.setProperty('--c',l.col);e.dir=arabic?'rtl':'ltr';
 e.innerHTML=`<article lang="${k}"><span class="stamp">${faceOf(l)}</span><h3></h3><p></p><p></p><div class="sign"></div><footer>${doodle(l.art)}<p class="ps"></p></footer></article><button class="okay">${tr('GREAT!')}</button>`;
 const a=e.querySelector('article'),p=a.querySelectorAll('p');a.querySelector('h3').textContent=t[0];p[0].textContent=t[1];p[1].textContent=t[2];a.querySelector('.sign').textContent=letterName(l)+' ♥';p[2].textContent=(arabic?'ملحوظة: ':'P.S. ')+l[k+'ps'];Sound.good()}
function closeLetter(){const t=POST.then;POST.now=POST.then=null;$('letter').hidden=true;$('letter').innerHTML='';Sound.whoosh();if(POST.box)return mailbox();t?.()}
function mailbox(){POST.box=true;const m=$('mail');m.hidden=false;m.dir=arabic?'rtl':'ltr';$('mails').innerHTML=ME.letters.map(l=>{const s=my.mail[l.id];return s?`<button data-l="${l.id}" class="${s===1?'new':''}" style="--c:${l.col}"><span class="seal">${faceOf(l)}</span><b>${letterName(l)}</b></button>`:`<i><b>?</b></i>`}).join('')}
function mailClose(){POST.box=false;$('mail').hidden=true;mailButton()}
// the note on the title screen: a new one each time he comes back to it
function noteShow(next){if(next){my.note=(my.note+1)%ME.notes.length;keep()}const n=ME.notes[my.note%ME.notes.length],e=$('note');e.dir=arabic?'rtl':'ltr';e.innerHTML=`${faceOf({face:n[0]})}<p lang="${arabic?'ar':'en'}"></p>`;e.lastChild.textContent=n[arabic?2:1];e.hidden=!G.ready||!my.mail.start}
// ---------- when letters come ----------
function mailTitle(){if(!G.ready||G.state!=='title'||!$('intro').hidden||POST.now)return;mailButton();if(!deliver('start',()=>{noteShow();mailButton()}))noteShow(true)}
function mailChapter(n,then){if(n!==my.j.n||my.j.step||!deliver('c'+n,then))then()}
function mailJourney(){const l=[3,2,1].filter(n=>my.j.n>n&&!my.mail['d'+n]);l.slice(1).forEach(n=>{my.mail['d'+n]=1});if(l.length)deliver('d'+l[0])}
function mailLost(){if(G.mode==='match'&&!my.mail.lost)deliver('lost')}   // after the high five with the other captain
function makeLetters(){
$('letter').onclick=e=>{e.stopPropagation();if(!POST.now||performance.now()-POST.at<450)return;if($('letter').className==='shut')openLetter(POST.now);else if(e.target.closest('.okay'))closeLetter()};
$('mailgo').onclick=()=>{if(G.state==='title'){Sound.good();mailbox()}};$('mailback').onclick=mailClose;
$('mails').onclick=e=>{const b=e.target.closest('[data-l]');if(b){$('mail').hidden=true;openLetter(letterOf(b.dataset.l))}};}
addEventListener('keydown',e=>{const open=!$('letter').hidden,box=!$('mail').hidden;if(!open&&!box)return;e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape'&&!open)return mailClose();if(open&&['Enter','Space'].includes(e.code)){e.preventDefault();if(performance.now()-POST.at>450)$('letter').className==='shut'?openLetter(POST.now):closeLetter()}},true);
repaint.push(()=>{if(G.ready)noteShow()});
