// COMICS: the bookshelf and the reader. Stories are in comics/en.json and comics/ar.json (same pages, same picture names); comics/art.json lists the pictures that exist.
// A panel without a picture shows its words with the speaker's face, and says that the picture is coming. How to add pictures and new stories: art/comics/HOW-TO.md
const CX={en:null,ar:null,art:null,book:null,at:0,zoom:null,turn:0},cx=Object.assign({at:{},marks:{},done:[],last:null,chosen:false},JSON.parse(localStorage.getItem('acs-comics')||'{}')),cxKeep=()=>localStorage.setItem('acs-comics',JSON.stringify(cx));
const cxLang=()=>arabic?'ar':'en',cxBooks=()=>CX[cxLang()],cxFile=f=>'comics/'+f,cxHas=f=>CX.art.files.includes(f),cxNo=b=>b.pages[0].panels[0].art.split('/')[1],cxNum=n=>arabic?String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):n;
const cxEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CXFACE={Adam:'adam',Layla:'layla',Younis:'younis',Dad:'dad',Mum:'mum',Nico:'nico',Santiago:'santiago',Ahmed:'ahmed','Tiny Adam':'adam'};
const RIB='<svg viewBox="0 0 60 80"><path d="M10 6h40v66L30 54 10 72z"/></svg>';
async function cxLoad(){const get=f=>fetch(cxFile(f)).then(r=>{if(!r.ok)throw f;return r.json()});if(!CX.art)[CX.en,CX.ar,CX.art]=await Promise.all(['en.json','ar.json','art.json'].map(get));try{await Promise.all([document.fonts.load('700 20px "Baloo 2"'),document.fonts.load('700 20px "Baloo Bhaijaan 2"','ا')])}catch(e){}}
async function comics(){const b=$('comgo');if(b.classList.contains('dim'))return;b.classList.add('dim');try{await cxLoad()}catch(e){Sound.bad();return}finally{b.classList.remove('dim')}if(G.state!=='title')return;screens('comics');pops();go('comics');document.body.classList.add('reading');CX.book=null;cxDraw()}
function cxLeave(){document.body.classList.remove('reading');CX.book=CX.zoom=null;home()}
MORE.comics=function(){look(v3(0,1,5),v3(0,1,1),44,99)};
function cxDraw(){const c=$('comics');c.dir=arabic?'rtl':'ltr';c.lang=arabic?'ar-EG':'en';if(!cx.chosen)c.innerHTML=`<div id="cpick"><button data-ed="en" lang="en">ENGLISH</button><button data-ed="ar" lang="ar-EG">عربي</button></div><button class="cround cx" data-do="out" aria-label="✕">✕</button>`;else if(CX.book===null)cxShelf(c);else cxReader(c)}

// ---------- the bookshelf ----------
function cxShelf(c){const L=cxBooks(),last=L.find(b=>b.id===cx.last&&!(cx.done.includes(b.id)&&!cx.at[b.id])),n=L.filter(b=>cx.done.includes(b.id)).length;
 c.innerHTML=`<header><button class="cround" data-do="out" aria-label="✕">✕</button><h2>COMICS</h2><button class="cswap" data-do="lang">${arabic?'ENGLISH':'عربي'}</button></header>
 <div id="cshelf">${L.map(b=>{const no=cxNo(b),at=cx.at[b.id]||0,done=cx.done.includes(b.id),pc=done&&!at?100:Math.round(100*at/(b.pages.length-1)),m=(cx.marks[b.id]||[]).length,f=`covers/${no}.webp`;return `<button class="cbook${done?' done':''}" data-book="${b.id}"><span class="cover">${cxHas(f)?`<img src="${cxFile(f)}" alt="">`:''}<i>${cxNum(+no)}</i><b>${cxEsc(b.title)}</b>${m?`<u class="rib">${RIB}</u>`:''}${done?'<em>★</em>':''}</span><span class="cbar"><u style="width:${pc}%"></u></span></button>`}).join('')}</div>
 <footer>${last?`<button id="ccont" data-book="${last.id}"><svg viewBox="0 0 100 100"><path d="M28 14v72l58-36z"/></svg><span>CONTINUE</span><b>${cxEsc(last.title)}</b><small>${cxNum((cx.at[last.id]||0)+1)}</small></button>`:''}<div id="ccol" class="${n===L.length?'all':''}"><span>MY COLLECTION</span>${L.map(b=>`<i class="${cx.done.includes(b.id)?'on':''}">★</i>`).join('')}</div></footer>`}

// the biggest letters that fit the empty bubble in the drawing, never bigger than on the other panels. Sizes are percent of the panel width.
const CXF='"Baloo 2","Baloo Bhaijaan 2",sans-serif';
function cxFit(text,s){const g=cxFit.g||(cxFit.g=document.createElement('canvas').getContext('2d'));g.font='700 100px '+CXF;const W=s.in[2]*1.05,H=s.in[3]*1.08/s.a,lh=arabic?1.25:1.06,ws=text.split(' ').map(w=>g.measureText(w).width/100),sp=g.measureText(' ').width/100;
 for(let f=5;f>2;f-=.1){let n=1,x=0,ok=true;for(const w of ws){if(w*f>W)ok=false;if(x&&(x+sp+w)*f>W){n++;x=w}else x+=(x?sp:0)+w}if(ok&&n*lh*f<=H)return +f.toFixed(1)}return 2}

// ---------- one panel: finished picture, picture with the words already in it, or the words alone ----------
function cxPanel(q,k,en){const own=q.art.replace('art/',`art/${cxLang()}/`),say=`${q.speaker}: ${q.text}`;if(!cxHas(q.art)&&cxHas(own))return `<img src="${cxFile(own)}" alt="${cxEsc(say)}">`;
 const long=q.text.length>95?" xl":q.text.length>50?" lg":"";const t=`<p class="who">${cxEsc(q.speaker)}</p><p>${cxEsc(q.text)}</p>`;if(cxHas(q.art)){const s=CX.art.bubbles?.[q.art]||{};if(s.in)return `<div class="cin" style="--a:${s.a}"><img src="${cxFile(q.art)}" alt=""><div class="cword" style="left:${s.in[0]-s.in[2]*.035}%;top:${s.in[1]-s.in[3]*.04}%;width:${s.in[2]*1.07}%;height:${s.in[3]*1.08}%;font-size:${cxFit(q.text,s)}cqw"><p class="who">${cxEsc(q.speaker)}</p><p>${cxEsc(q.text)}</p></div></div>`;return `<img src="${cxFile(q.art)}" alt=""><div class="cbub art${long}${s.side==='left'?' tl':s.side==='none'?' tn':''}" style="left:${s.x??3}%;top:${s.y??4}%;width:${s.w??42}%;--t:${s.tail??45}%">${t}</div>`}
 const f=CXFACE[en.speaker],face=f&&cxHas(`faces/${f}.webp`);return `<div class="cwait w${k%3}${k%2?' flip':''}${face?'':' solo'}">${face?`<img src="${cxFile(`faces/${f}.webp`)}" alt="">`:''}<div class="cbub${long}">${t}</div><small>PICTURE COMING SOON</small></div>`}
const cxPair=(p,k)=>[CX.book.pages[p].panels[k],CX.en.find(b=>b.id===CX.book.id).pages[p].panels[k]];

// ---------- the reader: real finger scrolling, two pages side by side when there is room ----------
const cxWide=()=>innerWidth>innerHeight*1.15&&innerHeight>500?2:1;
function cxOpen(id){CX.book=cxBooks().find(b=>b.id===id);CX.at=cx.at[id]||0;cx.last=id;cxKeep();Sound.whoosh();cxDraw()}
function cxReader(c){const b=CX.book=cxBooks().find(x=>x.id===CX.book.id),N=b.pages.length;c.innerHTML=`<header><button class="cround" data-do="shelf" aria-label="✕">✕</button><h3>${cxEsc(b.title)}</h3><button class="cswap" data-do="lang">${arabic?'ENGLISH':'عربي'}</button><button class="cround" id="cmark" data-do="mark" aria-label="★">${RIB}</button></header>
 <div id="cpages">${b.pages.map((p,i)=>`<section><div class="cpage">${p.panels.map((q,k)=>`<figure data-p="${i}" data-k="${k}">${cxPanel(q,i+k,cxPair(i,k)[1])}</figure>`).join('')}${i===N-1?`<div class="cmoral">${cxEsc(b.moral)}</div>`:''}</div></section>`).join('')}</div>
 <footer><button class="cround" data-do="prev" aria-label="‹"><svg viewBox="0 0 100 100"><path d="M66 14v72L16 50z"/></svg></button><div id="cdots">${b.pages.map((p,i)=>`<button data-page="${i}">${cxNum(i+1)}</button>`).join('')}</div><button class="cround go" data-do="next" aria-label="›"><svg viewBox="0 0 100 100"><path d="M34 14v72l50-36z"/></svg></button></footer>`;
 const s=$('cpages');cxGo(CX.at,false);s.onscroll=()=>{if(s.busy||!s.isConnected||!s.clientWidth)return;const i=Math.round(Math.abs(s.scrollLeft)/(s.clientWidth/cxWide()));if(i!==CX.at){CX.at=clamp(i,0,N-1);cxSeen()}};cxSeen();if(CX.zoom)cxZoom(...CX.zoom)}
function cxGo(i,smooth=true){const s=$('cpages'),w=cxWide(),n=CX.book.pages.length;i=clamp(i,0,n-1);i-=i%w;const x=(arabic?-1:1)*i*s.clientWidth/w;CX.at=i;if(smooth)s.scrollTo({left:x,behavior:'smooth'});else{s.busy=1;s.style.scrollBehavior='auto';s.scrollLeft=x;requestAnimationFrame(()=>s.busy=0)}cxSeen()}
function cxSeen(){const b=CX.book,n=b.pages.length,w=cxWide(),end=CX.at+w>=n,m=cx.marks[b.id]||[];cx.at[b.id]=CX.at;if(end&&!cx.done.includes(b.id)){cx.done.push(b.id);Sound.good()}cxKeep();
 $('cdots').querySelectorAll('button').forEach((d,i)=>{d.className=(i>=CX.at&&i<CX.at+w?'now ':'')+(i<CX.at?'read ':'')+(m.includes(i)?'mark':'')});$('cmark').classList.toggle('on',m.some(i=>i>=CX.at&&i<CX.at+w));$('comics').querySelector('.go').classList.toggle('end',end)}
function cxMark(){const id=CX.book.id,w=cxWide(),m=cx.marks[id]||[],here=m.filter(i=>i>=CX.at&&i<CX.at+w);cx.marks[id]=here.length?m.filter(i=>!here.includes(i)):[...m,CX.at].sort((a,b)=>a-b);Sound.pick(here.length?0:4);cxSeen()}
// finishing a book: the place goes back to the start, the star stays in the collection
function cxNext(){const w=cxWide();if(CX.at+w>=CX.book.pages.length){cx.at[CX.book.id]=0;cx.last=null;cxKeep();CX.book=null;Sound.goal();return cxDraw()}Sound.whoosh();cxGo(CX.at+w)}

// ---------- one panel, big ----------
function cxZoom(p,k){CX.zoom=[p,k];let z=$('czoom');if(!z){z=document.createElement('div');z.id='czoom';$('comics').append(z)}const last=p===CX.book.pages.length-1&&k===2;z.innerHTML=`<figure>${cxPanel(...[cxPair(p,k)[0],p+k,cxPair(p,k)[1]])}</figure><button class="cround cx" data-do="small" aria-label="✕">✕</button>${p||k?'<button class="cround zb" data-do="zprev" aria-label="‹"><svg viewBox="0 0 100 100"><path d="M66 14v72L16 50z"/></svg></button>':''}${last?'':'<button class="cround zn" data-do="znext" aria-label="›"><svg viewBox="0 0 100 100"><path d="M34 14v72l50-36z"/></svg></button>'}`}
function cxStep(d){const i=clamp(CX.zoom[0]*3+CX.zoom[1]+d,0,CX.book.pages.length*3-1),p=i/3|0;Sound.pick(i%8);cxZoom(p,i%3);if(p<CX.at||p>=CX.at+cxWide())cxGo(p,false)}
function cxSmall(){CX.zoom=null;$('czoom')?.remove()}
function makeComics(){$('comics').onclick=e=>{if(G.state!=='comics')return;const t=e.target.closest('button,figure');if(!t)return;const d=t.dataset;Sound.start();
 if(d.ed){cx.chosen=true;cxKeep();setLang(d.ed==='ar');Sound.good();cxDraw()}else if(d.book)cxOpen(d.book);else if(d.page)cxGo(+d.page);else if(d.k&&!CX.zoom){Sound.pick(5);cxZoom(+d.p,+d.k)}
 else({out:cxLeave,shelf(){CX.book=CX.zoom=null;cxDraw()},lang(){setLang(!arabic);Sound.good();cxDraw()},mark:cxMark,next:cxNext,prev(){Sound.whoosh();cxGo(CX.at-cxWide())},small:cxSmall,znext(){cxStep(1)},zprev(){cxStep(-1)}})[d.do]?.()};
$('comgo').onclick=()=>G.state==='title'&&comics();
addEventListener('resize',()=>{if(G.state==='comics'&&CX.book)cxGo(CX.zoom?CX.zoom[0]:CX.at,false)});
addEventListener('keydown',e=>{if(G.state!=='comics'||!CX.book)return;const f={ArrowRight:1,ArrowLeft:-1}[e.key]*(arabic?-1:1);if(f)CX.zoom?cxStep(f):f>0?cxNext():cxGo(CX.at-cxWide());else if(e.key==='Escape')CX.zoom?cxSmall():(CX.book=null,cxDraw())});}
