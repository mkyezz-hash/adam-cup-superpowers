// Cartoon characters: loads the rigged model, draws faces and kit, and shades everything in two flat tones with ink outlines.
// All colours are worked out from the unposed ("rest") position, so the kit needs no texture maps.
const PARTS=['skin','face','hair','shirt','collar','shorts','sock','boot','sole','laces'];
const REF=1363,GROUND=1480;                         // reference.png pixels: x = REF + 1000x, y = GROUND - 1000y
const FACES=["grin","fierce","shock","joy","blink","grit","dizzy","smirk"];

// Claude pages do not hand .glb files to every visitor, so that copy carries them as text files instead (adam.glb.json).
const modelBytes=async url=>{if(document.documentElement.dataset.models!=='text')return (await fetch(url)).arrayBuffer();const s=atob((await (await fetch(url+'.json')).json())[0]),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer};
async function loadModel(url,skip=""){            // skip: leave out one hair style

 const buf=await modelBytes(url),dv=new DataView(buf),n=dv.getUint32(12,true);
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,n))),bin=28+n;
 const T={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},C={SCALAR:1,VEC3:3,VEC4:4,MAT4:16};
 const read=i=>{const a=g.accessors[i],b=g.bufferViews[a.bufferView],k=C[a.type],A=T[a.componentType],o=bin+(b.byteOffset||0)+(a.byteOffset||0);return new A(buf.slice(o,o+a.count*k*A.BYTES_PER_ELEMENT))};
 let P=[],N=[],J=[],W=[],I=[],part=[],off=0;
 for(const nd of g.nodes){if(nd.mesh===undefined)continue;for(const pr of g.meshes[nd.mesh].primitives){
  const p=read(pr.attributes.POSITION),w=read(pr.attributes.WEIGHTS_0),ws=w instanceof Float32Array?1:w instanceof Uint8Array?255:65535,mat=g.materials[pr.material].name,id=mat==="hair2"?2:PARTS.indexOf(mat);if(mat===skip)continue;
  P.push(p);N.push(read(pr.attributes.NORMAL));J.push(read(pr.attributes.JOINTS_0));W.push(Float32Array.from(w,x=>x/ws));part.push(new Float32Array(p.length/3).fill(id));
  I.push(Uint32Array.from(read(pr.indices),x=>x+off));off+=p.length/3}}
 const cat=(l,A)=>{const o=new A(l.reduce((s,x)=>s+x.length,0));let k=0;for(const x of l){o.set(x,k);k+=x.length}return o};
 const geo=new THREE.BufferGeometry(),at=(k,d,s)=>geo.setAttribute(k,new THREE.BufferAttribute(d,s));
 at('position',cat(P,Float32Array),3);at('normal',cat(N,Float32Array),3);at('skinIndex',cat(J,Uint16Array),4);at('skinWeight',cat(W,Float32Array),4);at('part',cat(part,Float32Array),1);
 geo.setIndex(new THREE.BufferAttribute(cat(I,Uint32Array),1));
 const sk=g.skins[0],ib=read(sk.inverseBindMatrices),parent={};g.nodes.forEach((nd,i)=>(nd.children||[]).forEach(c=>parent[c]=i));
 const joints=sk.joints.map((j,i)=>({name:g.nodes[j].name,parent:sk.joints.indexOf(parent[j]),inv:new THREE.Matrix4().fromArray(ib,i*16)}));
 return {geo,joints}
}

// ---------- drawings (all in reference.png pixels) ----------
const canvasOf=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const texOf=c=>{const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
function poly(g,pts,fill){g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill()}
function robotFace(g,kind,c){                               // a dark visor with light-up eyes
 g.lineCap=g.lineJoin='round';g.fillStyle='#10161f';g.strokeStyle='#0c0807';g.lineWidth=5;g.beginPath();g.roundRect(1246,238,240,112,44);g.fill();g.stroke();g.strokeStyle=g.fillStyle=c;
 for(const s of[-1,1]){g.save();g.translate(1366+s*62,294);g.scale(s,1);g.lineWidth=11;g.beginPath();if(kind==='dizzy'){g.moveTo(-20,-20);g.lineTo(20,20);g.moveTo(20,-20);g.lineTo(-20,20);g.stroke()}else if(kind==='joy'){g.arc(0,12,24,3.4,6);g.stroke()}else if(kind==='blink'){g.moveTo(-24,0);g.lineTo(24,0);g.stroke()}else if(kind==='shock'){g.arc(0,0,25,0,7);g.stroke()}else if(kind==='grin'){g.roundRect(-20,-24,40,48,10);g.fill()}else{g.moveTo(-28,-4);g.lineTo(28,-24);g.lineTo(24,22);g.lineTo(-22,22);g.closePath();g.fill()}g.restore()}
 g.strokeStyle='#0c0807';g.lineWidth=5;g.fillStyle='#39465a';g.beginPath();g.roundRect(1322,372,88,26,9);g.fill();g.stroke();g.lineWidth=3.5;g.beginPath();for(let x=1340;x<1408;x+=17){g.moveTo(x,374);g.lineTo(x,396)}g.stroke()}
function drawFace(g,kind,look={}){
 if(look.robot)return robotFace(g,kind,look.robot);
 const ink='#0c0807',white='#f3f1ec',cx=1366;g.lineCap='round';g.lineJoin='round';
 const wide=kind==='shock',fierce=["fierce","grit","smirk"].includes(kind),shut=kind==="blink",dizzy=kind==="dizzy";
 for(const s of[-1,1]){
  g.save();g.translate(cx+s*5,0);g.scale(s,1);
  g.fillStyle='rgba(226,98,66,.62)';g.beginPath();g.ellipse(100,345,20,8.5,0,0,7);g.fill();
  if(dizzy){g.strokeStyle=ink;g.lineWidth=5.5;g.beginPath();for(let a=0;a<15;a+=.3){const r=3+a*2,x=72+Math.cos(a)*r,y=294+Math.sin(a)*r;a?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
  else if(shut){g.strokeStyle=ink;g.lineWidth=6.5;g.beginPath();g.moveTo(38,300);g.quadraticCurveTo(70,324,102,299);g.stroke()}
  else{
   const ex=76,ey=wide?290:294,rx=wide?35:32.5,ry=wide?42:36;
   g.save();
   if(fierce){g.beginPath();g.moveTo(20,275);g.lineTo(60,268);g.lineTo(125,246);g.lineTo(125,345);g.lineTo(20,345);g.clip()}
   g.fillStyle=white;g.beginPath();g.ellipse(ex,ey,rx,ry,0,0,7);g.fill();
   const ix=ex-4,ir=wide?13:18,ih=wide?21:31,iy=ey+(wide?2:0);
   g.save();g.beginPath();g.ellipse(ex,ey,rx,ry,0,0,7);g.clip();
   g.fillStyle='#090605';g.beginPath();g.ellipse(ix,iy,ir,ih,0,0,7);g.fill();
   g.fillStyle=''+(look.iris||"#5b2c1c")+'';g.beginPath();g.ellipse(ix,iy+ih*.56,ir*.74,ih*.36,0,0,7);g.fill();
   g.fillStyle='#090605';g.beginPath();g.ellipse(ix,iy+ih*.18,ir*.42,ih*.34,0,0,7);g.fill();
   g.restore();
   g.fillStyle='#fff';g.beginPath();g.ellipse(ix+s*1.5,iy-ih*.38,ir*.40,ih*.33,0,0,7);g.fill();
   g.restore();
   g.strokeStyle=ink;
   if(fierce){g.lineWidth=7;g.beginPath();g.moveTo(35,274);g.lineTo(60,268);g.lineTo(103,254);g.stroke()}
   else{g.lineWidth=5.5;g.beginPath();g.ellipse(ex,ey,rx+1,ry+1,0,Math.PI*1.0,Math.PI*1.93);g.stroke()}
   g.lineWidth=3;g.beginPath();g.ellipse(ex,ey,rx,ry+1,0,Math.PI*.36,Math.PI*.64);g.stroke();
  }
  if(look.lash&&!shut&&!dizzy){g.strokeStyle=ink;g.lineWidth=6;g.beginPath();g.moveTo(104,276);g.lineTo(118,264);g.moveTo(108,288);g.lineTo(123,281);g.stroke()}
  // brow
  const d=wide?-20:kind==='joy'?-8:0,t=fierce?9:0;
  g.fillStyle=look.brow||"#17100a";g.beginPath();g.moveTo(40,250+d+t);g.quadraticCurveTo(66,226+d+t*.4,92,222+d);g.quadraticCurveTo(108,224+d,115,240+d);g.quadraticCurveTo(98,236+d,86,240+d);g.quadraticCurveTo(66,243+d+t*.5,46,263+d+t);g.quadraticCurveTo(38,260+d+t,40,250+d+t);g.fill();
  g.restore();
 }
 g.strokeStyle=ink;g.lineWidth=3.2;g.beginPath();g.moveTo(1357,325);g.quadraticCurveTo(1349,331,1350,334);g.quadraticCurveTo(1351,340,1358,343);g.stroke();
 g.lineWidth=4.4;
 if(dizzy){g.beginPath();g.moveTo(1332,392);for(let i=0;i<=24;i++)g.lineTo(1332+i*3,392+Math.sin(i*.95)*7);g.stroke()}
 else if(kind==="smirk"){g.beginPath();g.moveTo(1330,386);g.quadraticCurveTo(1375,404,1416,370);g.stroke();g.lineWidth=2.6;g.beginPath();g.moveTo(1412,364);g.lineTo(1424,374);g.stroke()}
 else if(kind==="grin"||kind==="blink"){
  const m=()=>{g.beginPath();g.moveTo(1313,372);g.quadraticCurveTo(1372,362,1429,360);g.quadraticCurveTo(1432,386,1408,403);g.quadraticCurveTo(1368,424,1335,403);g.quadraticCurveTo(1318,391,1313,372);g.closePath()};
  m();g.fillStyle=white;g.fill();if(look.gap){g.save();g.clip();g.fillStyle='#5a1512';g.fillRect(1350,355,20,28);g.restore()}g.stroke();g.lineWidth=2.4;g.beginPath();g.moveTo(1321,391);g.lineTo(1337,390);g.moveTo(1398,383);g.lineTo(1424,380);g.stroke();
  g.beginPath();g.moveTo(1371,428);g.lineTo(1382,426);g.stroke()
 }else if(kind==='joy'){
  const m=()=>{g.beginPath();g.moveTo(1306,358);g.quadraticCurveTo(1366,370,1428,356);g.quadraticCurveTo(1430,424,1368,430);g.quadraticCurveTo(1308,426,1306,358);g.closePath()};
  m();g.fillStyle='#5a1512';g.fill();g.save();g.clip();g.fillStyle='#e2716b';g.beginPath();g.ellipse(1368,424,40,28,0,0,7);g.fill();g.fillStyle=white;g.beginPath();g.moveTo(1296,350);g.lineTo(1440,350);g.lineTo(1430,374);g.quadraticCurveTo(1366,386,1304,376);g.fill();if(look.gap){g.fillStyle='#5a1512';g.fillRect(1344,360,20,24)}g.restore();m();g.stroke()
 }else if(kind==='shock'){
  g.beginPath();g.ellipse(1367,388,23,27,0,0,7);g.fillStyle='#5a1512';g.fill();g.save();g.clip();g.fillStyle='#e2716b';g.beginPath();g.ellipse(1367,412,20,14,0,0,7);g.fill();g.fillStyle=white;g.fillRect(1340,355,60,14);g.restore();g.beginPath();g.ellipse(1367,388,23,27,0,0,7);g.stroke()
 }else if(kind==='grit'){
  const m=()=>{g.beginPath();g.moveTo(1322,374);g.quadraticCurveTo(1366,364,1412,372);g.quadraticCurveTo(1420,390,1408,400);g.quadraticCurveTo(1366,392,1326,402);g.quadraticCurveTo(1314,390,1322,374);g.closePath()};
  m();g.fillStyle=white;g.fill();g.stroke();g.lineWidth=2.2;g.beginPath();g.moveTo(1322,386);g.lineTo(1412,384);for(const x of[1344,1367,1390]){g.moveTo(x,369);g.lineTo(x,397)}g.stroke()
 }else{g.beginPath();g.moveTo(1334,392);g.quadraticCurveTo(1367,380,1402,390);g.stroke();g.lineWidth=2.4;g.beginPath();g.moveTo(1358,408);g.lineTo(1378,408);g.stroke()}
}
const faceTex={};
function faceAtlas(id="adam",look={},S=768){
 if(faceTex[id])return faceTex[id];const c=canvasOf(S*4,S*2),g=c.getContext("2d");
 FACES.forEach((k,i)=>{g.save();g.beginPath();g.rect(i%4*S,(i/4|0)*S,S,S);g.clip();g.translate(i%4*S,(i/4|0)*S);g.scale(S/320,S/320);g.translate(-1206,-160);g.translate(1366,330);g.scale(1.05,1.05);g.translate(-1366,-330);drawFace(g,k,look);
  if(look.plaster){g.save();g.translate(1366,322);g.rotate(-.08);g.fillStyle="#f3f1ec";g.strokeStyle="#0c0807";g.lineWidth=2.5;g.beginPath();g.rect(-26,-7,52,14);g.fill();g.stroke();g.restore()}
  g.restore()});
 const t=texOf(c);t.premultiplyAlpha=true;return faceTex[id]=t
}
const BOLTS=[[[1245,452],[1268,450],[1243,505],[1262,497],[1250,538],[1297,502],[1253,600],[1290,578],[1290,612],[1248,700],[1215,690],[1250,635],[1210,657],[1205,630],[1235,540],[1190,568],[1207,535]],
 [[1225,695],[1248,705],[1237,728],[1214,718]],[[1528,445],[1543,442],[1540,478],[1562,463],[1547,505],[1543,548],[1475,627],[1517,515],[1455,547],[1490,500]],
 [[1552,597],[1574,608],[1523,668],[1564,652],[1545,702],[1559,715],[1540,745],[1475,772],[1510,695],[1470,710]],[[1333,763],[1420,740],[1497,710],[1440,747],[1400,762]]];
const ONE=[[1298,569],[1328,569],[1328,695],[1339,695],[1339,723],[1283,723],[1283,695],[1296,695],[1296,613],[1280,615],[1280,586],[1294,582]];
const ZERO=[[1373,569],[1436,569],[1454,588],[1454,702],[1434,724],[1374,724],[1355,704],[1355,588]],HOLE=[[1393,602],[1415,602],[1420,607],[1420,688],[1415,693],[1392,693],[1387,688],[1387,607]];
const kitTex={};
function kitAtlas(num=10){                                 // red = bolts, green = number, blue = ink lines; left half front, right half back
 if(kitTex[num])return kitTex[num];const S=num===10?1024:512,c=canvasOf(S*2,S),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,S*2,S);g.globalCompositeOperation='lighter';
 for(let b=0;b<2;b++){g.save();g.beginPath();g.rect(b*S,0,S,S);g.clip();g.translate(b*S,0);g.scale(S/420,S/420);g.translate(-1153,-400);
  if(num===10)for(const p of BOLTS)poly(g,p,"#f00");else for(const y of[500,590,680]){poly(g,[[1150,y+70],[1363,y+130],[1576,y+70],[1576,y+30],[1363,y+90],[1150,y+30]],"#f00")}
  g.globalCompositeOperation='source-over';if(b){g.translate(1363,640);g.scale(1.12,1.12);g.translate(-1367,-646)}
  if(num!==10){g.fillStyle="#0f0";g.font=`900 ${num>99?120:178}px Arial Black, Arial, sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(num,1363,650)}else{poly(g,ONE,"#0f0");g.beginPath();for(const q of[ZERO,HOLE]){q.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()}g.fillStyle='#0f0';g.fill("evenodd")}
  g.restore();g.globalCompositeOperation='lighter'}
 return kitTex[num]=texOf(c)
}

// ---------- shading ----------
const VERT=`
attribute float part;attribute vec3 tint;varying vec3 vC;varying vec3 vP;varying vec3 vR;varying vec3 vN;varying vec3 vV;flat varying int vPart;uniform float power,time;
#include <common>
#include <skinning_pars_vertex>
vec3 shape(vec3 p){                                   // powered up: hair lifts and sways
 if(part>1.5&&part<2.5){float o=smoothstep(.17,.27,length((p-vec3(0.,1.25,-.02))*vec3(1.,.85,1.)))*smoothstep(.06,-.10,p.z);p+=vec3(p.x*.30,.075+.012*sin(time*9.+p.x*18.),-.02)*o*power;}
 return p;}
`,SKIN=`
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 vec3 transformed=shape(position);
 #include <skinning_vertex>
`;
const FRAG=`
varying vec3 vC;varying vec3 vP;varying vec3 vR;varying vec3 vN;varying vec3 vV;flat varying int vPart;
uniform sampler2D faces,kit;uniform vec3 sun;uniform float face,power,time;uniform vec3 pa,pg;
uniform vec3 cShirt,cBolt,cShorts,cSock,cBoot,cSkin,cSkinS,cHair,cHairS,cHairH,cHairI,cLace,cLaceS,cGlove,cNum;uniform float armband,keeper;
float aa(float e,float x){float w=fwidth(x)*.75+1e-5;return smoothstep(e-w,e+w,x);}
float band(float a,float b,float x){return aa(a,x)*(1.-aa(b,x));}
float line(float at,float w,float x){return band(at-w,at+w,x);}
void main(){
 vec3 n=normalize(vN),v=normalize(vV),p=vP;float q=abs(p.x),l=dot(n,sun),glow=0.;
 vec3 lit,dark;const vec3 W=vec3(.93,.92,.90),WS=vec3(.70,.67,.67),K=vec3(.03,.025,.03);float ink=0.,cut=.05;
 float t=dot(vec2(q-.150,p.y-.985),vec2(.8660,-.5));         // distance along the arm
 if(vPart<=1){lit=cSkin;dark=cSkinS;
  if(vPart==1){cut=-.32;vec2 uv=vec2(p.x*1000.+${REF}.-1206.,${GROUND}.-p.y*1000.-160.)/320.;
   if(n.x*0.+vR.z>.12&&uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){vec2 c=vec2(mod(face,4.),floor(face/4.));vec2 g=(c+uv)/vec2(4.,2.);vec4 f=texture2D(faces,vec2(g.x,1.-g.y));lit=lit*(1.-f.a)+f.rgb;dark=dark*(1.-f.a)+f.rgb*.86;}
   float e=length((vec2(q,p.y)-vec2(.182,1.138))*vec2(1.,.62));if(p.z>-.03&&q>.150){ink=line(.0165,.0016,e)*step(1.112,p.y);float e2=length((vec2(q,p.y)-vec2(.176,1.124))*vec2(1.,.75));lit=mix(lit,dark,(1.-aa(.0150,e))*aa(.0085,e2));ink=max(ink,line(.0085,.0012,e2)*(1.-aa(.0150,e)));}
  }else{if(keeper>1.5&&p.y<.62&&q<.3){lit=cShorts;dark=cShorts*.55;}if(q<.12&&p.y>.9)l=min(l,p.z>-.02&&(p.y>.985||p.x<-.02)?-1.:l);
   if(p.y>.40&&p.y<.60&&q<.2)l=min(l,p.y>.448?-1.:l);if(q>.17&&t<.166)l=-1.;if(keeper>.5&&q>.17&&p.y>.6){float gl=aa(.335,t);lit=mix(cShirt,cGlove,gl);dark=lit*.6;ink=line(.335,.003,t);}}
 }else if(vPart==2){lit=cHair;dark=cHairS;
  float a=atan(p.x,p.z),z=abs(fract(a*2.6+.2)-.5)*2.,z2=abs(fract(a*6.1)-.5)*2.;
  float si=smoothstep(.12,.75,abs(a));float lo=1.352-.050*si+.034*z+.014*z2,hi=1.372+.012*z2;float h=band(lo,hi,p.y)*step(.12,abs(a))*step(.16,length(vec2(p.x,p.z)));
  float rim=1.-aa(.42,dot(n,v));h=max(h,rim*aa(.12,n.y));lit=mix(lit,cHairH,h);dark=mix(dark,cHairI,h);cut=-.05;
 }else if(vPart==3){vec2 uv=vec2((vR.z>0.?p.x:-p.x)*1000.+${REF}.-1153.,${GROUND}.-p.y*1000.-400.)/420.;
  lit=cShirt;dark=cShirt*.55;vec3 k=texture2D(kit,vec2((uv.x+(vR.z>0.?0.:1.))*.5,1.-uv.y)).rgb;
  float on=step(t,.034+.2*step(p.y,.9))*smoothstep(.10,.16,abs(vR.z));float b=aa(.5,k.r)*on;lit=mix(lit,cBolt,b);dark=mix(dark,cBolt*.62,b);glow=b;
  float m=aa(.5,k.g)*on;lit=mix(lit,cNum,m);dark=mix(dark,cNum*.72,m);
  if(q>.13&&p.y>.72)ink=max(ink,line(.036,.0016,t)*step(.86,p.y));
  float s=band(.004,.017,abs(p.z+.002))*step(.25,vR.y)*step(.085,q);lit=mix(lit,W,s);dark=mix(dark,WS,s);
  if(q>.15&&abs(dot(vec2(q-.150,p.y-.985),vec2(.5,.8660)))<.097){if(keeper>.5){}else if(p.x<0.||armband<.5){float h=aa(.118,t);lit=mix(lit,W,h);dark=mix(dark,WS,h);ink=max(ink,line(.118,.0016,t));}
   else{float h=aa(.074,t);lit=mix(lit,vec3(.98,.80,.06),h);dark=mix(dark,vec3(.78,.60,.03),h);ink=max(ink,line(.074,.0020,t));}}
 }else if(vPart==4){lit=W;dark=WS;}
 else if(vPart==5){lit=cShorts;dark=cShorts*.55;float a=atan(p.z,q-.06);float s=max(band(.30,.56,a),band(-.02,.18,a))*step(.08,q);s=max(s,1.-aa(.494,p.y));
  float e=max(max(line(.30,.022,a),line(.56,.022,a)),max(line(-.02,.022,a),line(.18,.022,a)))*step(.494,p.y)*step(.08,q);
  lit=mix(lit,W,s);dark=mix(dark,WS,s);ink=max(e,line(.494,.0016,p.y));
  vec2 o=vec2(q-(.080+(.63-p.y)*.218),p.z);float in_=step(p.y,.56)*step(dot(normalize(o),vec2(vR.x*sign(p.x),vR.z)),-.25);lit=mix(lit,cShorts*.42,in_);dark=mix(dark,cShorts*.42,in_);ink*=1.-in_;ink=max(ink,line(0.,.0016,p.x)*step(.57,p.y)*step(.0,p.z)*.8);
 }else if(vPart==6){lit=cSock;dark=cSock*.66;float a=atan(p.z,q-.095);float r=line(0.,.05,abs(fract(a*2.4)-.5)-.0)*.28;lit*=1.-r;dark*=1.-r;ink=line(.286,.0018,p.y);}
 else if(vPart==7){lit=cBoot;dark=cBoot*.66;float e=p.z+.004+.75*(p.y-.03);float w=1.-aa(-.012,e);lit=mix(lit,W,w);dark=mix(dark,WS,w);ink=line(-.012,.0018,e);
  float c=p.z-.062+.9*(p.y-.04)+ .35*abs(q-.095);ink=max(ink,line(0.,.0014,c)*step(p.y,.085));glow=(1.-w)*.55;}
 else if(vPart==8){lit=cBoot*.80;dark=cBoot*.5;glow=.9*band(.014,.030,p.y);}
 else if(vPart==10){lit=vC;dark=vC*vec3(.60,.62,.72);lit=mix(lit,lit*1.25+.10,aa(.86,l));cut=-.02;}   // hair and outfits of the captains (captains.js)
 else{lit=cLace;dark=cLaceS;cut=-.1;}
 float s=aa(cut,l);if(!gl_FrontFacing)s=0.;
 vec3 c=mix(dark,lit,s);c=mix(c,K,ink);
 float pulse=.82+.18*sin(time*7.+p.y*9.);
 c=mix(c,vPart==3?pg:vec3(.50,.38,1.),glow*power*pulse);
 float f=1.-max(dot(n,v),0.);c+=pa*smoothstep(.55,.95,f)*power*.75;
 gl_FragColor=vec4(c,1.);}
`;
const hex=h=>new THREE.Color().setRGB((h>>16)/255,(h>>8&255)/255,(h&255)/255,THREE.LinearSRGBColorSpace);
const SUN=new THREE.Vector3(.45,.75,.62).normalize();
const SUNU={value:SUN.clone()};                      // one light for every cartoon thing
const KIT_ADAM={cShirt:hex(0x05234f),cBolt:hex(0x0b84d2),cShorts:hex(0x06204a),cSock:hex(0xd01a14),cBoot:hex(0x573aa3),cSkin:hex(0xe09a64),cSkinS:hex(0xb0683c),cHair:hex(0x20160d),cHairS:hex(0x100b07),cHairH:hex(0x5e3624),cHairI:hex(0x3d2217),cLace:hex(0xf56e14),cLaceS:hex(0xc24d0a),cGlove:hex(0xffffff),cNum:hex(0xedebe6),armband:1,keeper:0};

function makeToon(model,kit){
 const u={faces:{value:faceAtlas(kit.id,kit.look||{gap:typeof ME!=='undefined'&&ME.toothGap},kit.look?kit.look.size||384:768)},kit:{value:kitAtlas(kit.number)},sun:SUNU,face:{value:0},power:{value:0},time:{value:0},ink:{value:.0044},pa:{value:new THREE.Color(.10,.55,1)},pg:{value:new THREE.Color(.36,.90,1)}};
 for(const k in kit)if(!["id","look","number"].includes(k))u[k]={value:kit[k]};
 const body=new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:VERT+`void main(){
  vec3 objectNormal=normal;if(part>.5&&part<1.5)objectNormal=normalize(mix(normal,normalize(position-vec3(0.,1.19,-.03)),.72));
  vR=normal;vP=position;vC=tint;vPart=int(part+.5);${SKIN}
  vec4 w=modelMatrix*vec4(transformed,1.);vN=mat3(modelMatrix)*objectNormal;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:FRAG});
 const line=new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,vertexShader:VERT+`uniform float ink;void main(){
  vec3 objectNormal=normal;${SKIN}
  vec4 m=modelViewMatrix*vec4(transformed,1.);float w=ink*clamp(-m.z*.30,.55,2.2);if(part>8.5&&part<9.5)w*=.55;m.xyz+=normalize(normalMatrix*objectNormal)*w;gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float power;uniform vec3 pa;void main(){gl_FragColor=vec4(mix(vec3(.03,.025,.03),pa*.30,power),1.);}`});
 const bones=model.joints.map(j=>{const b=new THREE.Bone();b.name=j.name;return b}),rest=model.joints.map(j=>j.inv.clone().invert());
 model.joints.forEach((j,i)=>{const m=j.parent<0?rest[i].clone():model.joints[j.parent].inv.clone().multiply(rest[i]);m.decompose(bones[i].position,bones[i].quaternion,bones[i].scale);if(j.parent>=0)bones[j.parent].add(bones[i])});
 const sk=new THREE.Skeleton(bones,model.joints.map(j=>j.inv)),root=new THREE.Group();root.add(...bones.filter((b,i)=>model.joints[i].parent<0));
 const layer=(m,geo=model.geo)=>{const s=new THREE.SkinnedMesh(geo,m);s.bind(sk,new THREE.Matrix4());s.frustumCulled=false;root.add(s);return s};
 const meshes={body:layer(body),line:layer(line)};
 return {root,u,meshes,layer,rig:makeRig(model,bones)}
}

// ---------- posing: rotations are given in model axes (x his left, y up, z forward) ----------
const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),QI=new THREE.Quaternion();
const turn=(x=0,y=0,z=0)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));
function frame(d,pole){const a=d.clone().normalize(),c=v3().crossVectors(a,pole).normalize(),b=v3().crossVectors(c,a);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a,b,c))}
function makeRig(model,bones){
 const id={},R=[],P0=[],D=[],P=[];model.joints.forEach((j,i)=>{id[j.name]=i;const m=j.inv.clone().invert();R[i]=new THREE.Quaternion().setFromRotationMatrix(m);P0[i]=v3().setFromMatrixPosition(m);D[i]=new THREE.Quaternion();P[i]=v3()});
 const par=i=>model.joints[i].parent,shift=v3();
 const place=i=>{const p=par(i);if(p<0)P[i].copy(P0[i]);else P[i].copy(P0[i]).sub(P0[p]).applyQuaternion(D[p]).add(P[p]);if(model.joints[i].name==='hips')P[i].add(shift)};
 const put=(i,q)=>{D[i].copy(q);const p=par(i);bones[i].quaternion.copy(p<0?QI:D[p].clone().multiply(R[p])).invert().multiply(D[i].clone().multiply(R[i]));if(model.joints[i].name==='hips'){const pr=par(i);bones[i].position.copy(P[i]).sub(P[pr]).applyQuaternion(D[pr].clone().multiply(R[pr]).invert())}};
 const set=(n,q)=>{const i=id[n];place(i);put(i,q)};
 const rel=(n,q)=>{const i=id[n];place(i);put(i,D[par(i)].clone().multiply(q))};
 // two-bone reach: puts the end of a limb at a point, bending towards the pole
 const reach=(a,b,end,to,pole,poleRest)=>{const i=id[a],j=id[b],k=id[end],A=P0[j].distanceTo(P0[i]),B=P0[k].distanceTo(P0[j]);place(i);
  const d=to.clone().sub(P[i]),L=Math.min(Math.max(d.length(),Math.abs(A-B)+.01),(A+B)*.998);d.normalize();const x=(A*A-B*B+L*L)/(2*L),h=Math.sqrt(Math.max(A*A-x*x,0));
  const s=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),e=d.clone().multiplyScalar(x).addScaledVector(s,h),f=d.clone().multiplyScalar(L).sub(e);
  const aim=(n,dir)=>{const o=n===i?P0[j].clone().sub(P0[i]):P0[k].clone().sub(P0[j]);return frame(dir,s).multiply(frame(o,poleRest).invert())};
  put(i,aim(i,e));place(j);put(j,aim(j,f));place(k)};
 const prev=bones.map(b=>b.quaternion.clone()),hp=v3();
 return {bones,id,P,D,shift,set,rel,reach,
  smooth(k){bones.forEach((b,i)=>{prev[i].slerp(b.quaternion,k);b.quaternion.copy(prev[i])});const h=bones[id.hips];hp.lerp(h.position,k);h.position.copy(hp)},   // eases from one pose into the next
  arm(s,to,pole,hand){reach('arm.'+s,'fore.'+s,'hand.'+s,to,pole,v3(0,0,-1));rig_hand(s,hand)},
  leg(s,to,dir,pole,pitch=0,toe=0){reach('thigh.'+s,'shin.'+s,'foot.'+s,to,pole,v3(0,0,1));const y=Math.atan2(dir.x,dir.z);const q=turn(pitch,y,0);set('foot.'+s,q);rel('toe.'+s,turn(toe))}};
 function rig_hand(s,q){rel('hand.'+s,q||QI)}
}
