// The five rival captains, each with their own hair and outfit (design sheet: art/game/captains.png).
// The pieces are built from simple shapes and joined to the player model itself, so outlines, shading, poses and Nox's copies need nothing extra.
const HC=[0,1.250,-.018],HR=[.184,.196,.188];         // middle and size of a head with hair; x = the player's left, z = forward
const onHead=(az,el,k=1)=>{const a=az*Math.PI/180,e=el*Math.PI/180;return v3(HC[0]+Math.sin(a)*Math.cos(e)*HR[0]*k,HC[1]+Math.sin(e)*HR[1]*k,HC[2]+Math.cos(a)*Math.cos(e)*HR[2]*k)};
const geoOf=(P,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g};
// a hair cap whose lower edge runs higher at the face than at the back
function hairCap(front=1.335,side=1.17,back=1.06,k=1){const P=[],I=[],A=40,B=12;for(let i=0;i<A;i++){const a=i/A*Math.PI*2,c=Math.cos(a),y=c>0?lerp(side,front,smooth(clamp(c*1.5-.25))):lerp(side,back,smooth(clamp(-c*1.4))),m=Math.acos(clamp((y-HC[1])/(HR[1]*k),-.98,.98));
  for(let j=0;j<=B;j++){const p=m*j/B;P.push(HC[0]+Math.sin(a)*Math.sin(p)*HR[0]*k,HC[1]+Math.cos(p)*HR[1]*k,HC[2]+c*Math.sin(p)*HR[2]*k)}}
 for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*(B+1)+j,b=(i+1)%A*(B+1)+j;I.push(a,a+1,b,b,a+1,b+1)}
 const g=geoOf(P,I),n=g.attributes.normal;for(let i=0;i<A;i++)n.setXYZ(i*(B+1),0,1,0);return g}
// a lock of hair, a ribbon or a horn: a bent tube. r = widest part, flat = thickness against the head, tip = width at the end
function lock(pts,r,{flat=.55,tip=0,root=.7,n=10,s=8,from=HC}={}){const c=new THREE.CatmullRomCurve3(pts.map(p=>p.isVector3?p:v3(...p))),P=[],I=[],o=v3(...from);
 for(let i=0;i<=n;i++){const t=i/n,p=c.getPoint(t),T=c.getTangent(t),N=p.clone().sub(o);N.addScaledVector(T,-N.dot(T));if(N.lengthSq()<1e-6)N.set(0,0,1);N.normalize();const W=v3().crossVectors(T,N),w=r*(t<.35?lerp(root,1,smooth(t/.35)):lerp(1,tip,((t-.35)/.65)**1.35));
  for(let j=0;j<s;j++){const a=j/s*Math.PI*2,q=p.clone().addScaledVector(W,Math.cos(a)*w).addScaledVector(N,Math.sin(a)*w*flat);P.push(q.x,q.y,q.z)}}
 for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*s+j,b=i*s+(j+1)%s;I.push(a,a+s,b,b,a+s,b+s)}
 for(const[i,f]of[[0,1],[n,0]]){const p=c.getPoint(i/n),k=P.length/3;P.push(p.x,p.y,p.z);for(let j=0;j<s;j++){const a=i*s+j,b=i*s+(j+1)%s;f?I.push(k,a,b):I.push(k,b,a)}}
 return geoOf(P,I)}
const bead=(x,y,z,r,sy=1)=>new THREE.SphereGeometry(r,10,8).scale(1,sy,1).translate(x,y,z);
const cuff=(m,d,r,h)=>new THREE.CylinderGeometry(r,r*1.06,h,14).rotateZ(m*Math.PI/3).translate(m*(.150+.866*d),.985-.5*d,0);  // round a forearm; d = distance along the arm

const CAPTAINS={
 // FROST: an icicle ponytail, a snowflake, a furry collar and a scarf
 ice(){const a=0xe4f5ff,b=0x9fd8f6,c=0x5fb2e6,H='head',C='chest',l=[[H,hairCap(1.325,1.16,1.06),a]];
  for(const[k,p,r]of[[a,[[40,62],[10,42,1.11],[-26,11,1.13]],.064],[b,[[36,68],[-20,48,1.10],[-54,6,1.14]],.060],[a,[[38,62],[46,34,1.11],[60,0,1.13]],.060],[a,[[32,58],[20,34,1.12],[4,13,1.11]],.050],[b,[[36,56],[36,32,1.12],[32,13,1.11]],.040]])l.push([H,lock(p.map(q=>onHead(...q)),r),k]);
  for(const s of[-1,1])l.push([H,lock([onHead(s*66,16,1.06),onHead(s*70,-20,1.16),[s*.165,1.045,.075]],.030),s<0?b:a]);
  const tail=[[-.05,1.42,-.10],[-.17,1.60,-.12],[-.34,1.53,-.13],[-.42,1.27,-.12],[-.37,.90,-.10]];
  l.push([H,lock(tail,.118,{flat:.75,s:6,n:9,from:[0,1.1,-.1]}),a],[H,lock(tail.map(([x,y,z])=>[x*.93+.035,y-.045,z+.045]),.062,{flat:.8,s:5,n:9,from:[0,1.1,-.1]}),b],[H,lock([[-.28,1.52,-.06],[-.345,1.32,-.045],[-.335,1.06,-.05]],.034,{s:5,from:[0,1.1,-.1]}),c]);
  for(let i=0;i<3;i++)l.push([H,new THREE.BoxGeometry(.135,.022,.022).rotateZ(i*Math.PI/3).rotateY(-.35).translate(-.085,1.475,.045),c]);l.push([H,bead(-.085,1.475,.055,.022),0xffffff]);
  for(let i=0;i<13;i++){const t=i/13*Math.PI*2;l.push([C,bead(Math.sin(t)*.128,.992-Math.cos(t)*.022,Math.cos(t)*.098-.005,.046),0xffffff])}
  l.push([C,new THREE.TorusGeometry(.120,.034,8,22).rotateX(Math.PI/2-.16).scale(1.05,1,.95).translate(0,.945,0),0x7fd0f4],[C,lock([[-.10,.94,-.09],[-.20,.84,-.17],[-.27,.64,-.21],[-.31,.46,-.20]],.062,{flat:.28,tip:1.15,s:8,from:[0,.8,0]}),0x9fe0fb]);
  for(const m of[-1,1])l.push([m>0?'fore.L':'fore.R',cuff(m,.345,.052,.036),0xffffff]);return l},
 // NOX: hair over one eye, and a cape with its hood down
 shadow(){const a=0x1d1630,b=0x2b2147,c=0x8a4dff,H='head',C='chest',l=[[H,hairCap(1.330,1.14,1.05),a]];
  for(const[k,p,r]of[[a,[[34,62],[-6,46,1.12],[-22,4,1.16],[-14,-24,1.10]],.060],[b,[[24,68],[-26,48,1.13],[-46,4,1.16],[-40,-30,1.12]],.056],[c,[[30,70],[-14,56,1.16],[-36,24,1.20],[-30,-6,1.20]],.024],[a,[[36,60],[42,36,1.12],[52,6,1.12]],.046],[b,[[20,66],[24,46,1.12],[26,26,1.10]],.034]])l.push([H,lock(p.map(q=>onHead(...q)),r),k]);
  [[-150,40],[-120,30],[-92,34],[-74,56],[-40,72],[10,80],[60,70],[78,46],[100,30],[128,32],[155,42],[180,30],[180,62],[-165,8],[165,8],[120,4],[-118,4]].forEach(([z,e],i)=>l.push([H,lock([onHead(z,e,.9),onHead(z-10,e+8,1.24),onHead(z-26,e+(e>50?6:-4),1.62)],.062),i%5===2?c:i%2?b:a]));
  l.push([C,new THREE.TorusGeometry(.128,.050,9,24).rotateX(Math.PI/2-.34).scale(1.10,1,1.0).translate(0,.970,-.020),0x4a2d92],[C,lock([[0,1.0,-.10],[0,.99,-.18],[0,.90,-.21],[0,.82,-.18]],.10,{flat:.5,tip:.2,from:[0,.9,0]}),0x4a2d92]);
  const P=[],I=[],U=16,V=8;for(let v=0;v<=V;v++)for(let u=0;u<=U;u++){const t=v/V,s=u/U*2-1,w=.165+.150*t,e=t===1?.045*Math.abs(Math.sin(s*Math.PI*2.5)):0;P.push(s*w,.975-.60*t+e,-.105-.115*t+.085*s*s*(1-t*.3)+.014*Math.sin(s*9)*t)}
  for(let v=0;v<V;v++)for(let u=0;u<U;u++){const k=v*(U+1)+u;I.push(k,k+1,k+U+1,k+1,k+U+2,k+U+1)}l.push([C,geoOf(P,I),0x5a35ad]);l.push([C,bead(0,.945,.135,.024),0xd8d4e8]);return l},
 // REX: magnet hair, half red and half blue, and metal wrist bands
 magnet(){const R=0xdc2430,B=0x2458c8,W=0xd6dce6,H='head',l=[],cap=hairCap(1.325,1.17,1.07),p=cap.attributes.position,ix=[[],[]];for(let i=0;i<cap.index.count;i+=3){const t=[0,1,2].map(k=>cap.index.getX(i+k));ix[t.reduce((s,k)=>s+p.getX(k),0)<0?0:1].push(...t)}
  ix.forEach((q,i)=>{const g=cap.clone();g.setIndex(q);l.push([H,g,i?B:R])});
  for(const s of[-1,1]){const k=s<0?R:B,h=[[s*.080,1.37,-.03],[s*.165,1.47,-.03],[s*.188,1.56,-.03],[s*.155,1.645,-.03]],o={flat:1,root:1.1,tip:1,s:12,n:12,from:[0,1.5,-.2]};l.push([H,lock(h,.066,o),k],[H,lock([[s*.164,1.630,-.03],[s*.132,1.677,-.03],[s*.084,1.694,-.03]],.068,{...o,root:1,n:4}),W]);
   for(const[z,e,r]of[[62,18,.040],[80,6,.040],[98,10,.040],[30,32,.050],[11,36,.050],[48,24,.048],[125,6,.040],[150,2,.040]])l.push([H,lock([onHead(s*z,e+8,.94),onHead(s*z,e+6,1.10),onHead(s*(z+(z<55?14:6)),e+(z<55?20:22),1.24)],r),k]);
   const f=s>0?'fore.L':'fore.R';l.push([f,cuff(s,.330,.070,.090),W],[f,cuff(s,.330,.074,.026),k])}return l},
 // EMBER: curls that rise like a flame, with a yellow headband
 fire(){const a=0xb8320e,b=0xf0641a,c=0xffb428,H='head',l=[[H,hairCap(1.330,1.15,1.05),a]];let q=7;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;
  for(const[e,n,r,L]of[[-20,9,.080,1.62],[8,11,.092,1.84],[34,11,.098,2.02],[58,8,.100,2.18],[84,4,.100,2.34]])for(let i=0;i<n;i++){let z=i/n*360+e*2;z=((z+180)%360+360)%360-180;const face=Math.abs(z)<(e<20?62:e<50?40:0);if(face)continue;const y=e<20?14:30,s=rnd()*24-12;l.push([H,lock([onHead(z,e,.80),onHead(z+s,e+3,1.24),onHead(z-s,e+y*.4,lerp(1.2,L,.66)),onHead(z+s*.6,e+y*.8,L)],r,{flat:.8,tip:.05}),[a,b,b,c][rnd()*4|0]])}
  for(const[z,k]of[[-40,a],[-22,b],[-5,a],[12,b],[28,a],[43,b]])l.push([H,lock([onHead(z,58,.98),onHead(z*1.1,44,1.20),onHead(z*1.3+4,33,1.34)],.056),k]);
  l.push([H,new THREE.TorusGeometry(.193,.021,8,34).scale(1,1.02,1.9).rotateX(Math.PI/2-.34).translate(0,1.282,-.022),0xffd21f]);
  for(const m of[-1,1])l.push([m>0?'fore.L':'fore.R',cuff(m,.340,.050,.045),0x9a1a14]);return l},
 // UNIT 404: a round helmet, ear discs and an antenna with a lamp
 robots(){const W=0xe6edf4,T=0x19b8b0,D=0x4a5870,H='head',l=[[H,hairCap(1.345,1.09,1.03,1.09),W]];
  l.push([H,lock([onHead(-62,28,1.08),onHead(-36,42,1.09),onHead(0,48,1.09),onHead(36,42,1.09),onHead(62,28,1.08)],.020,{flat:.8,root:1,tip:.9}),T]);
  for(const s of[-1,1])l.push([H,new THREE.CylinderGeometry(.078,.078,.040,18).rotateZ(Math.PI/2).translate(s*.205,1.185,-.015),T],[H,new THREE.CylinderGeometry(.046,.046,.060,16).rotateZ(Math.PI/2).translate(s*.212,1.185,-.015),W]);
  l.push([H,new THREE.CylinderGeometry(.060,.084,.036,16).translate(0,1.465,-.02),T],[H,new THREE.CylinderGeometry(.013,.013,.16,8).translate(0,1.55,-.02),D],[H,bead(0,1.655,-.02,.048),0xffcf30]);
  for(const m of[-1,1])l.push([m>0?'fore.L':'fore.R',cuff(m,.320,.064,.070),T]);return l}
};

const bareHead=()=>bald||=(()=>{const m=G.models.short,g=m.geo.clone(),pt=g.attributes.part.array,o=g.index.array,ix=[];for(let i=0;i<o.length;i+=3)if(pt[o[i]]!==2)ix.push(o[i],o[i+1],o[i+2]);g.setIndex(ix);return {geo:g,joints:m.joints}})();
const capModels={};
const captainModel=id=>CAPTAINS[id]?headModel(id,CAPTAINS[id]):null;
function headModel(id,make){return capModels[id]??=(()=>{const m=bareHead(),g0=m.geo,l=make().map(([b,g,c])=>{if(!g.index)g.setIndex([...Array(g.attributes.position.count).keys()]);return[b,g,c]}),n0=g0.attributes.position.count,n=n0+l.reduce((s,[,g])=>s+g.attributes.position.count,0),g=new THREE.BufferGeometry(),col=new Float32Array(n*3),I=[...g0.index.array];
 const put=(k,A,w)=>{const d=new A(n*w);d.set(g0.attributes[k].array);g.setAttribute(k,new THREE.BufferAttribute(d,w));return d},P=put('position',Float32Array,3),N=put('normal',Float32Array,3),J=put('skinIndex',Uint16Array,4),W=put('skinWeight',Float32Array,4),T=put('part',Float32Array,1);let o=n0;
 for(const[bone,q,c]of l){const j=m.joints.findIndex(b=>b.name===bone),k=q.attributes.position.count,h=hex(c);P.set(q.attributes.position.array,o*3);N.set(q.attributes.normal.array,o*3);for(let i=0;i<k;i++){J[(o+i)*4]=j;W[(o+i)*4]=1;T[o+i]=10;col[(o+i)*3]=h.r;col[(o+i)*3+1]=h.g;col[(o+i)*3+2]=h.b}for(const i of q.index.array)I.push(i+o);o+=k}
 g.setAttribute('tint',new THREE.BufferAttribute(col,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));return {geo:g,joints:m.joints}})()}
