// The Galaxy Cup stadium: a floating pitch at night, with planets, crowd, energy goals and a hologram scoreboard.
const GOAL=84,WIDE=13,GW=3.2,GH=2.35;                // goal line, half pitch width, half goal width, goal height
const HASH=`float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const BACKS={ice:'ice',shadow:'shadow',magnet:'magnet',fire:'fire',robots:'robots'};let worldPic=()=>{};
function makeWorld(root){
 const scene=new THREE.Group();root.add(scene);
 const T={value:0},hype={value:0},cold={value:0},th={on:{value:0},pa:{value:hex(0)},pb:{value:hex(0)},ca:{value:hex(0)},cb:{value:hex(0)},cc:{value:hex(0)},sk:{value:hex(0)},fans:{value:null},fansOn:{value:0},back:{value:null},backOn:{value:0}},ripple={value:new THREE.Vector4(0,0,0,9)};
 const sh=(vs,fs,o={})=>new THREE.ShaderMaterial({uniforms:{hm,time:T,hype,ripple,cold,...th},vertexShader:vs,fragmentShader:fs,...o});
 const VS=`varying vec3 w;varying vec2 u;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
 const add=(g,m,x=0,y=0,z=0,ro=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.renderOrder=ro;scene.add(o);return o};
 const M={},mark=k=>M[k]=scene.children.length,hm={value:0};
  // drawn pictures (art/game): the fans, and one painted world for each team. The plain drawing stays if a picture is missing.
 const pics={},pic=(n,f)=>{const t=pics[n]??=new THREE.TextureLoader().load('scene/'+n+'.webp',()=>f(t),undefined,()=>{});if(t.image?.width)f(t)};
 pic('fans',t=>{t.anisotropy=4;th.fans.value=t;th.fansOn.value=1});let wanted='';worldPic=n=>{wanted=n;th.backOn.value=0;if(n)pic(n,t=>{if(wanted===n){th.back.value=t;th.backOn.value=1}})};
 // sky
 const sky=add(new THREE.SphereGeometry(400,32,20),sh(`varying vec3 d;void main(){d=mat3(modelMatrix)*position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,`varying vec3 d;uniform float time,cold,backOn;uniform vec3 sk;uniform sampler2D back;${HASH}
  float disc(vec3 n,vec3 c,float r){float a=acos(clamp(dot(n,c),-1.,1.));return smoothstep(r+.0015,r-.0015,a);}
  void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(vec3(.055,.10,.30),vec3(.012,.022,.085),smoothstep(-.05,.55,h));
   float neb=sin(n.x*5.+sin(n.y*7.)*1.4)*sin(n.y*6.-n.x*3.+1.);c+=vec3(.16,.05,.30)*smoothstep(.35,.9,neb)*.55;c+=vec3(.02,.16,.30)*smoothstep(.45,.95,-neb)*.5;
   c+=sk*(1.1-h);if(cold>.5){float w=n.x*3.+sin(n.x*7.+time*.25)*.35,b=h-.34-.07*sin(w*2.+time*.2)-.04*sin(w*5.),r=step(0.,b)*exp(-b*7.)*(.55+.45*step(.4,fract(w*4.+sin(w*3.))));c+=mix(vec3(.05,.75,.55),vec3(.35,.30,.95),clamp(b*4.,0.,1.))*r*.55;}
   vec2 g=vec2(atan(n.x,n.z)*42.,h*46.);vec2 id=floor(g),f=fract(g)-.5;float r=hash(id);if(r>.86){vec2 o=vec2(hash(id+3.),hash(id+7.))-.5;float s=(r-.86)*1.1;c+=vec3(.85,.93,1.)*smoothstep(s,s*.3,length(f-o*.6))*(.65+.35*sin(time*2.+r*90.));}
   vec3 a=normalize(vec3(.46,.36,1.));float ra=.155,p=disc(n,a,ra)*(1.-backOn);if(p>0.){vec3 q=n-a*dot(n,a);float b=q.y*30.+sin(q.x*18.)*.7;vec3 pc=mix(vec3(.96,.52,.25),vec3(.99,.76,.42),step(0.,sin(b)));pc=mix(pc,pc*vec3(.45,.35,.62),step(.035,q.x*-.75-q.y*.6+.02));c=mix(c,pc,p);}
   vec3 q=n-a*dot(n,a);vec2 e=vec2(q.x*.94+q.y*.34,(q.y*.94-q.x*.34)*4.2);float l=length(e),ring=smoothstep(.195,.2,l)*smoothstep(.292,.287,l)*step(.012,abs(l-.246));if(!(p>.5&&e.y>0.))c=mix(c,vec3(.93,.82,.98),ring*.85*(1.-backOn));
   vec3 m=normalize(vec3(-.62,.30,.9));float mp=disc(n,m,.062);vec3 mq=n-m*dot(n,m);vec3 mc=mix(vec3(.55,.80,.98),vec3(.27,.42,.75),step(.012,-mq.x*.8-mq.y*.4));mc=mix(mc,mc*.82,step(length(mq-vec3(.02,.012,0.)),.014));c=mix(c,mc,mp*(1.-backOn));
   if(backOn>0.&&n.z>0.){float roof=(15.4-cameraPosition.y)/length(vec2(15.4-cameraPosition.y,max(24.,112.-cameraPosition.z)));vec2 b=vec2(.5-atan(n.x,n.z)/1.02,(h-roof+.085)/.42);vec2 e2=smoothstep(vec2(0.),vec2(.12,.20),b)*smoothstep(vec2(0.),vec2(.12,.14),1.-b);if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.)c=mix(c,texture2D(back,b).rgb,e2.x*e2.y*backOn);}   // the painted world of each team
   gl_FragColor=vec4(c,1.);}`,{side:THREE.BackSide,depthWrite:false}),0,0,0,-9);sky.frustumCulled=false;
 // pitch
 mark('pitch');add(new THREE.PlaneGeometry(WIDE*2+6,112).rotateX(-Math.PI/2),sh(VS,`varying vec3 w;uniform float time,on,hm;uniform vec3 pa,pb;${HASH}
  float L(float d,float a){float f=fwidth(d);return 1.-smoothstep(a-f,a+f,abs(d));}
  void main(){float s=step(.5,fract(w.z/9.));vec3 c=mix(vec3(.23,.47,.19),vec3(.38,.60,.25),s);c=mix(c,mix(pa,pb,s),on);
   vec2 g=w.xz*vec2(4.2,2.4);float n=hash(floor(g));float near=1.-smoothstep(8.,22.,length(w-cameraPosition));vec2 f=fract(g)-.5;f.x+=(n-.9)*2.4;float tuft=0.,gy=f.y+.34;   // little three-leaf tufts of grass
   for(int i=-1;i<2;i++){float k=float(i),x=f.x-k*(.045+gy*gy*.55),top=.56-abs(k)*.14;tuft=max(tuft,step(0.,gy)*step(gy,top)*step(abs(x),.050*(1.-gy/top)+.006));}
   tuft*=step(.80,n)*step(hm,1.5)*near;c=mix(c,n>.90?c*1.16+.02:c*.80,tuft);
   float o=0.,ax=abs(w.x);float inz=step(-1.,w.z)*step(w.z,${GOAL}.08),inx=step(ax,${WIDE}.07);
   o=max(o,L(ax-${WIDE}.,.07)*inz);o=max(o,L(w.z-${GOAL}.,.07)*inx);o=max(o,L(w.z-42.,.07)*inx);o=max(o,L(length(w.xz-vec2(0.,42.))-6.,.07));
   o=max(o,L(ax-8.5,.07)*step(${GOAL}.-13.,w.z)*inz);o=max(o,L(w.z-${GOAL}.+13.,.07)*step(ax,8.57));o=max(o,L(ax-4.8,.07)*step(${GOAL}.-5.,w.z)*inz);o=max(o,L(w.z-${GOAL}.+5.,.07)*step(ax,4.87));
   o=max(o,L(length(w.xz-vec2(0.,${GOAL}.-10.))-5.2,.07)*step(w.z,${GOAL}.-13.));c=mix(c,vec3(.95,.98,.95),o);
   float edge=smoothstep(1.4,2.8,ax-${WIDE}.);c=mix(c,hm>.5?pa*.92:vec3(.05,.10,.24),step(1.5,ax-${WIDE}.));c+=vec3(.05,.65,1.)*(hm>.5?0.:1.)*L(ax-${WIDE}.-1.6,.09);
   gl_FragColor=vec4(c,1.);}`),0,0,46,-2);
 mark('stands');
 // crowd stands
 const crowd=sh(VS,`varying vec3 w;varying vec2 u;uniform float time,hype,on,fansOn;uniform vec3 ca,cb,cc;uniform sampler2D fans;${HASH}
  void main(){vec2 g=vec2(u.x,u.y);vec2 id=floor(g);float r=hash(id),r2=hash(id+9.);vec2 f=fract(g)-.5;float d=length(fwidth(g));f.y+=.10*abs(sin(time*(3.+hype*6.)+r*6.3))*(.25+hype)-.06;
   vec3 base=vec3(.045,.06,.15)*(.7+.3*step(.5,fract(id.y*.5)));vec3 sc=r<.42?vec3(.10,.36,.80):r<.60?vec3(.86,.88,.92):r<.74?vec3(.80,.18,.20):r<.86?vec3(.93,.70,.16):vec3(.38,.22,.62);sc=mix(sc,r<.45?ca:r<.75?cb:cc,on);
   vec3 sk=mix(vec3(.92,.68,.48),vec3(.45,.28,.18),step(.5,r2));float body=step(length((f+vec2(0.,.34))*vec2(1.,.85)),.36),head=step(length(f-vec2(0.,.13)),.19);
   vec3 c=mix(base,sc,body);c=mix(c,sk,head);
   if(fansOn>.5){vec2 q=vec2(f.x*.94+.5,clamp((f.y+.58)*1.10,0.,1.)),cell=vec2(floor(r2*3.999),floor(hash(id+21.)*3.999));vec4 t=textureGrad(fans,(cell+clamp(q,.02,.98))*.25,dFdx(g)*.25,dFdy(g)*.25);t.a*=step((f.y+.58)*1.10,1.);   // drawn fans; magenta marks what takes the team colour
    float m=clamp((min(t.r,t.b)-t.g)*2.2,0.,1.);c=mix(mix(base,mix(t.rgb,sc*max(t.r,t.b)*1.08,m),t.a),c,smoothstep(.085,.16,d));}vec3 far=mix(base,sc*.55+sk*.25,.62)*(.75+.5*r2);c=mix(c,far,smoothstep(.35,1.1,d));
   if(mod(id.x,26.)<1.5)c=base*1.5;c*=mix(.62,1.,smoothstep(0.,14.,w.y+4.))*(.88+hype*.35);gl_FragColor=vec4(c,1.);}`,{side:THREE.DoubleSide});
 const stand=(x0,z0,x1,z1,y0,y1,dx,dz)=>{const g=new THREE.BufferGeometry(),L=Math.hypot(x1-x0,z1-z0),r=Math.hypot(y1-y0,dx,dz);g.setAttribute('position',new THREE.Float32BufferAttribute([x0,y0,z0,x1,y0,z1,x1+dx,y1,z1+dz,x0+dx,y1,z0+dz],3));const a=L/.62,b=r/.78;g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,a,0,a,b,0,b],2));g.setIndex([0,1,2,0,2,3]);add(g,crowd,0,0,0,-3)};
 for(const s of[-1,1]){stand(s*17.4,-14,s*17.4,GOAL+7,1.1,6.6,s*9,0);stand(s*27.5,-14,s*27.5,GOAL+7,8.4,14.5,s*9,0)}
 stand(-17.4,GOAL+9,17.4,GOAL+9,1.1,6.6,0,9);stand(-27.5,GOAL+19,27.5,GOAL+19,8.4,14.5,0,9);stand(-17.4,-12,17.4,-12,1.1,8,0,-10);
 // light bands and boards
 const c=canvasOf(2048,64),g=c.getContext('2d');g.fillStyle='#071233';g.fillRect(0,0,2048,64);g.font='italic 900 44px Arial Black, Arial, sans-serif';g.textBaseline='middle';
 const words=["GALAXY CUP","★","ADAM 10","▶▶▶","GALAXY CUP","★","SUPERPOWERS","▶▶▶"],bands=[],band_=()=>{g.fillStyle='#071233';g.fillRect(0,0,2048,64);const l=words.map(s=>{g.font='italic 900 44px Arial Black, Arial, sans-serif';s=ink_(g,s);return[s,g.font,g.direction,g.measureText(s).width]}),bw=l.reduce((a,q)=>a+q[3],0);let bx=20;
 l.forEach(([s,f,d,w],i)=>{g.font=f;g.direction=d;g.textAlign='left';g.fillStyle=i%2?'#baff37':'#4fd8ff';g.fillText(s,bx,34);bx+=w+(2048-bw)/8});bands.forEach(t=>t.needsUpdate=true)};band_();repaint.push(band_);
 const bt=texOf(c);bt.wrapS=THREE.RepeatWrapping;const board=(w)=>{const t=bt.clone();bands.push(t);t.needsUpdate=true;t.repeat.x=w/26;return new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide})};
 for(const s of[-1,1]){const m=add(new THREE.PlaneGeometry(105,1.15),board(105),s*17.2,.58,38,-2);m.rotation.y=-s*Math.PI/2}
 const back=add(new THREE.PlaneGeometry(34.4,1.15),board(34.4),0,.58,GOAL+8.6,-2);back.rotation.y=Math.PI;
 add(new THREE.PlaneGeometry(34.4,1.15),board(34.4),0,.58,-11.8,-2);
 const glow=new THREE.MeshBasicMaterial({color:hex(0x37c8ff)}),dark=new THREE.MeshBasicMaterial({color:hex(0x0b1738)}),pink=new THREE.MeshBasicMaterial({color:hex(0xb46bff)});
 for(const s of[-1,1]){add(new THREE.BoxGeometry(1.6,1.6,106),dark,s*27,7.5,39,-3);add(new THREE.BoxGeometry(.18,.22,106),glow,s*26.1,7.5,39,-3);add(new THREE.BoxGeometry(5,.7,108),dark,s*37,15.4,39,-3);add(new THREE.BoxGeometry(.2,.28,108),pink,s*34.4,15.3,39,-3)}
 add(new THREE.BoxGeometry(56,1.6,1.6),dark,0,7.5,GOAL+18.4,-3);add(new THREE.BoxGeometry(56,.22,.18),glow,0,7.5,GOAL+17.5,-3);add(new THREE.BoxGeometry(74,.7,5),dark,0,15.4,GOAL+28.5,-3);add(new THREE.BoxGeometry(74,.28,.2),pink,0,15.3,GOAL+25.9,-3);
 // floodlights
 const gc=canvasOf(256,256),q=gc.getContext('2d');q.translate(128,128);const rg=q.createRadialGradient(0,0,4,0,0,120);rg.addColorStop(0,'rgba(255,250,225,1)');rg.addColorStop(.16,'rgba(255,226,150,.75)');rg.addColorStop(.5,'rgba(255,190,90,.16)');rg.addColorStop(1,'rgba(255,180,80,0)');q.fillStyle=rg;q.fillRect(-128,-128,256,256);
 for(let i=0;i<14;i++){q.save();q.rotate(i*Math.PI/7+(i%2)*.1);q.fillStyle='rgba(255,224,150,.38)';q.beginPath();q.moveTo(-3,0);q.lineTo(0,i%2?-120:-78);q.lineTo(3,0);q.fill();q.restore()}
 const gt=new THREE.CanvasTexture(gc),bulb=new THREE.MeshBasicMaterial({color:hex(0xfffbe8)});
 for(const s of[-1,1])for(const z of[34,GOAL+16]){add(new THREE.CylinderGeometry(.22,.34,9,6),dark,s*31,19,z,-3);const p=add(new THREE.BoxGeometry(4.4,2.7,.4),dark,s*31,24,z,-3);p.rotation.y=-s*.25;for(let i=0;i<12;i++)add(new THREE.CircleGeometry(.42,14).rotateY(Math.PI),bulb,s*31+(i%4-1.5)*1.02,24+((i/4|0)-1)*.86,z-.35,-3);
  const f=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));f.position.set(s*31,24,z-1);f.scale.setScalar(19);f.renderOrder=-1;scene.add(f)}
 mark('goal');
 // energy goal
 const post=new THREE.MeshBasicMaterial({color:hex(0xeafcff)}),halo=new THREE.MeshBasicMaterial({color:hex(0x22b8ff),transparent:true,opacity:.40,blending:THREE.AdditiveBlending,depthWrite:false});
 const bar=(len,x,y,z,rot)=>{for(const[r,m,ro]of[[.075,post,1],[.17,halo,2]]){const b=add(new THREE.CylinderGeometry(r,r,len,10),m,x,y,z,ro);if(rot)b.rotation.z=Math.PI/2}};
 bar(GH,-GW,GH/2,GOAL);bar(GH,GW,GH/2,GOAL);bar(GW*2+.15,0,GH,GOAL,1);
 const net=sh(`varying vec2 u;varying vec3 w;uniform vec4 ripple;void main(){u=uv;vec3 p=position;vec4 q=modelMatrix*vec4(p,1.);float d=distance(q.xy,ripple.xy),e=ripple.w;float k=exp(-d*1.1)*(exp(-e*2.6)*1.5*cos(e*9.-d*2.));q.z+=k*step(e,4.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  `varying vec2 u;varying vec3 w;uniform float time;uniform vec4 ripple;void main(){vec2 g=vec2(w.x+w.z*.9,w.y)*3.4;g.x+=g.y*.5;vec3 h=vec3(g.x,g.y,g.x-g.y);vec3 f=abs(fract(h)-.5);float l=1.-smoothstep(.0,.075+fwidth(g.x),min(min(f.x,f.y),9.));float r=exp(-abs(distance(w.xy,ripple.xy)-ripple.w*5.)*2.2)*exp(-ripple.w*1.2);gl_FragColor=vec4(mix(vec3(.35,.80,1.),vec3(1.),r),l*(.34+.08*sin(time*2.+w.y*3.))+r*.7);}`,{transparent:true,side:THREE.DoubleSide,depthWrite:false});
 add(new THREE.PlaneGeometry(GW*2,GH,26,12),net,0,GH/2,GOAL+1.7,1);for(const s of[-1,1]){const m=add(new THREE.PlaneGeometry(1.7,GH),net,s*GW,GH/2,GOAL+.85,1);m.rotation.y=Math.PI/2}const top=add(new THREE.PlaneGeometry(GW*2,1.7),net,0,GH,GOAL+.85,1);top.rotation.x=Math.PI/2;
 mark('far');
 // hologram scoreboard
 const hc=canvasOf(1024,384),hg=hc.getContext('2d'),ht=texOf(hc);
 const holo=add(new THREE.PlaneGeometry(17,6.4),new THREE.ShaderMaterial({uniforms:{map:{value:ht},time:T},vertexShader:VS,fragmentShader:`uniform sampler2D map;uniform float time;varying vec2 u;void main(){vec4 c=texture2D(map,u);float s=.86+.14*step(.35,fract(u.y*48.-time*.8));gl_FragColor=vec4(c.rgb*s,c.a*.94);}`,transparent:true,depthWrite:false,side:THREE.DoubleSide}),0,11.6,GOAL+13,-1);holo.rotation.y=Math.PI;
 let shown_=[0,0];const board2=(goals,tries,msg)=>{shown_=[goals,tries,msg];hg.clearRect(0,0,1024,384);hg.fillStyle='rgba(8,46,110,.62)';hg.strokeStyle='#58dcff';hg.lineWidth=8;hg.beginPath();hg.moveTo(50,8);hg.lineTo(1016,8);hg.lineTo(974,376);hg.lineTo(8,376);hg.closePath();hg.fill();hg.stroke();hg.textAlign='center';hg.textBaseline='middle';hg.fillStyle='#9deaff';hg.font='italic 900 62px Arial Black, Arial, sans-serif';hg.fillText(ink_(hg,'GALAXY CUP'),512,68);hg.fillStyle='#fff';hg.font='italic 900 168px Arial Black, Arial, sans-serif';hg.fillText(msg?ink_(hg,msg):goals,512,212);if(!msg){hg.fillStyle='#baff37';hg.font='900 50px Arial Black, Arial, sans-serif';hg.fillText(ink_(hg,'GOALS'),512,328)}ht.needsUpdate=true};
 board2(0,0);repaint.push(()=>board2(...shown_));
 // drifting rocks beyond the stadium
 const rock=new THREE.MeshBasicMaterial({color:hex(0x24305f)}),lit=new THREE.MeshBasicMaterial({color:hex(0x3e4f8f)}),rocks=[];
 [[-62,30,120,7],[70,22,150,9],[-85,46,190,12],[30,44,190,5],[-22,52,210,4]].forEach(([x,y,z,s])=>{const a=add(new THREE.ConeGeometry(s,s*1.5,7).rotateX(Math.PI),rock,x,y,z,-8),b=add(new THREE.CylinderGeometry(s*1.02,s,s*.22,7),lit,x,y+s*.8,z,-8);rocks.push([a,b,y,s])});
 const all=[...scene.children],stadium=all.filter((o,i)=>i<M.pitch||i>=M.stands&&i<M.goal||i>=M.far);
 return {place(kind,a,b){stadium.forEach(o=>o.visible=!kind);hm.value=kind;if(kind){th.on.value=1;th.pa.value=hex(a);th.pb.value=hex(b)}},group:scene,goalParts:all.slice(M.goal,M.far),theme(t){cold.value=t.cold?1:0;const q=t.theme;th.on.value=q?1:0;worldPic(BACKS[t.base||G.team]);th.sk.value=hex(q?q.sky:0);if(q){th.pa.value=hex(q.pitch[0]);th.pb.value=hex(q.pitch[1]);['ca','cb','cc'].forEach((k,i)=>th[k].value=hex(q.crowd[i]))}},T,hype,ripple,score:board2,update(dt,t){T.value=t;hype.value*=Math.exp(-dt*.7);ripple.value.w+=dt;rocks.forEach(([a,b,y,s],i)=>{const d=Math.sin(t*.4+i*2)*1.2;a.position.y=y+d;b.position.y=y+s*.8+d})}}
}
