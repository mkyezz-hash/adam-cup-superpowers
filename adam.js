// Adam: poses and the powered-up look.
const smooth=x=>x*x*(3-2*x);
const POSES={
 hero(r,t){const b=Math.sin(t*2.2)*.004;r.shift.set(.045,-.018+b,0);r.set('root',QI);r.rel('hips',turn(0,-.05,.03));r.rel('spine',turn(.02,.04,-.03));r.rel('chest',turn(-.04+b,.03,-.01));r.rel('neck',turn(.02,0,0));r.rel('head',turn(.03,-.02,.05+b));
  r.leg("L",v3(.235,.105,.0),v3(.36,0,.93),v3(.25,0,1));r.leg("R",v3(-.300,.455,.16),v3(-.85,0,.50),v3(-.75,.8,.75));
  r.arm('L',v3(.262,.752,.055),v3(.8,.12,-.55),turn(-.2,-.9,-.75));r.arm('R',v3(-.262,.752,.055),v3(-.8,.05,-.55),turn(-.2,.9,.75))},
 stand(r,t){const b=Math.sin(t*2.2);r.shift.set(0,-.012+b*.003,0);r.set('root',QI);r.rel('hips',QI);r.rel('spine',turn(.01));r.rel('chest',turn(-.02+b*.012));r.rel('neck',QI);r.rel('head',turn(.01-b*.008));
  for(const[s,m]of[['L',1],['R',-1]]){r.leg(s,v3(m*.115,.102,0),v3(m*.22,0,1),v3(m*.15,0,1));r.arm(s,v3(m*.315,.690+b*.003,.045),v3(m*.5,0,-1),turn(0,0,-m*.35))}},
 charge(r,t){const b=Math.sin(t*16)*.0025;r.shift.set(0,-.065+b,0);r.set('root',QI);r.rel('hips',turn(.10,0,0));r.rel('spine',turn(.04));r.rel('chest',turn(-.10));r.rel('neck',QI);r.rel('head',turn(.04));
  for(const[s,m]of[['L',1],['R',-1]]){r.leg(s,v3(m*.215,.102,m*.03),v3(m*.55,0,1),v3(m*.7,0,1));r.arm(s,v3(m*.345,.800+b,.115),v3(m*.65,-.55,-.8),turn(-.25,m*-.2,m*.55))}},
 run(r,t){const w=t*9.5;r.set('root',QI);r.shift.set(0,-.035+Math.abs(Math.sin(w))*.045,0);r.rel('hips',turn(.16,Math.sin(w)*.16,0));r.rel('spine',turn(.10,-Math.sin(w)*.12));r.rel('chest',turn(.04,-Math.sin(w)*.22));r.rel('neck',turn(-.08,Math.sin(w)*.12));r.rel('head',turn(-.16,Math.sin(w)*.06));
  for(const[s,m,o]of[['L',1,0],['R',-1,Math.PI]]){const a=w+o,z=Math.sin(a),lift=Math.max(0,Math.cos(a));
   r.leg(s,v3(m*.075,.112+lift*.24+Math.max(0,-z)*.10,z*.27-.03-lift*.05),v3(m*.05,0,1),v3(0,.15,1),(z<0?.75:-.30)*Math.abs(z)+lift*.35,z<0?-.35*-z:0);
   r.arm(s,v3(m*(.245-.05*Math.max(0,-z)),.80-z*.02+Math.max(0,-z)*.09,-z*.23+.05).add(v3(0,0,.02)),v3(m*.55,-.3,-1),turn(-.5,0,0))}},
};
const AURA_V=`attribute float part;uniform float time,power,size;varying float vA;varying vec3 vP;varying float vF;
#include <common>
#include <skinning_pars_vertex>
void main(){vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 vec3 transformed=position;
 #include <skinning_vertex>
 vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);
 float f=sin(w.x*21.+time*3.)*sin(w.z*19.-time*2.)*sin(w.y*13.-time*11.);float lick=.5+.5*f;
 w.xyz+=n*size*(.55+.75*lick)*power;w.y+=size*power*(1.+2.4*lick)*smoothstep(-.1,.7,n.y+.35);
 vP=w.xyz;vF=abs(dot(n,normalize(cameraPosition-w.xyz)));vA=1.;gl_Position=projectionMatrix*viewMatrix*w;}`;
function addAura(c,geo){                              // geo: a lighter body for the glow to use
 const mk=(size,col,a)=>{const m=new THREE.ShaderMaterial({uniforms:{time:c.u.time,power:c.u.power,size:{value:size},col:{value:hex(col)},al:{value:a}},vertexShader:AURA_V,blending:THREE.CustomBlending,blendSrc:THREE.SrcAlphaFactor,blendDst:THREE.OneMinusSrcAlphaFactor,depthWrite:false,side:THREE.BackSide,
  fragmentShader:`uniform vec3 col;uniform float al,power;varying float vF;void main(){gl_FragColor=vec4(col,al*power*smoothstep(0.,.18,vF));}`});const s=c.layer(m,geo);s.renderOrder=5;return s};
 c.meshes.body.renderOrder=c.meshes.line.renderOrder=6;          // drawn after the aura, so the glow always stays behind him
 const a=[mk(.060,0x1267ff,.42),mk(.030,0x55d4ff,.80)];
 // small lightning bolts that jump around the body
 const N=7,S=9,pos=new Float32Array(N*S*6),ix=[];for(let b=0;b<N;b++)for(let i=0;i<S-1;i++){const o=(b*S+i)*2;ix.push(o,o+1,o+2,o+1,o+3,o+2)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(ix);
 const arcs=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:hex(0xd8fbff),side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));arcs.frustumCulled=false;c.root.add(arcs);
 const seeds=Array.from({length:N},()=>({t:0}));let last=0;
 // the colour of his power: none given = lightning blue
 c.power=(tint,glow)=>{const d=tint==null;a[0].material.uniforms.col.value=hex(d?0x1267ff:tint);a[1].material.uniforms.col.value=hex(d?0x55d4ff:glow);arcs.material.color=hex(d?0xd8fbff:glow);if(d){c.u.pa.value.setRGB(.10,.55,1);c.u.pg.value.setRGB(.36,.90,1)}else{c.u.pa.value.copy(hex(tint));c.u.pg.value.copy(hex(glow))}};
 c.spark=(time,cam)=>{const on=c.u.power.value>.05;a.forEach((m,i)=>m.visible=on&&(i>0||!c.lean));arcs.visible=on;if(!on)return;if(time-last<.085&&time>=last)return;last=time;
  const eye=cam?c.root.worldToLocal(cam.position.clone()):v3(0,1,4);
  seeds.forEach((s,b)=>{if(--s.t<=0||!s.a){s.t=2+Math.random()*4;const h=.12+Math.random()*1.15,an=Math.random()*6.28,rr=.24+.10*Math.random();s.a=v3(Math.cos(an)*rr,h,Math.sin(an)*rr*.8);s.b=s.a.clone().add(v3((Math.random()-.5)*.34,(Math.random()-.35)*.42,(Math.random()-.5)*.3))}
   const d=s.b.clone().sub(s.a),side=v3().crossVectors(d,eye.clone().sub(s.a)).normalize();
   for(let i=0;i<S;i++){const k=i/(S-1),p=s.a.clone().addScaledVector(d,k),j=(i%(S-1)?1:0)*(Math.random()-.5)*.075;p.addScaledVector(side,j);const w=.0052*(1-Math.abs(2*k-1)*.85);
    for(const e of[0,1]){const q=p.clone().addScaledVector(side,e?w:-w);pos.set([q.x,q.y,q.z],((b*S+i)*2+e)*3)}}});
  g.attributes.position.needsUpdate=true};
}
function makeAdam(model,lite){const c=makeToon(model,KIT_ADAM);addAura(c,lite&&lite.geo);c.pose='stand';
 c.face=n=>c.u.face.value=FACES.indexOf(n);
 c.update=(t,cam)=>{c.u.time.value=t;POSES[c.pose](c.rig,t);c.spark(t,cam)};return c}
// A real football: 12 black pentagons, ink seams.
function makeBall(r=.18){
 const g=(1+Math.sqrt(5))/2,c=[];for(const a of[-1,1])for(const b of[-g,g])c.push([0,a,b],[a,b,0],[b,0,a]);const L=Math.hypot(1,g);
 const cs=c.map(p=>`vec3(${p.map(x=>(x/L).toFixed(5)).join(',')})`);
 const m=new THREE.ShaderMaterial({uniforms:{sun:SUNU,ca:{value:hex(0xf2f0ec)},cb:{value:hex(0x17171a)}},vertexShader:`varying vec3 vP,vN;void main(){vP=normalize(position);vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 vP,vN;uniform vec3 sun,ca,cb;void main(){vec3 C[12]=vec3[12](${cs.join(',')});vec3 p=normalize(vP);float a=-1.,b=-1.;vec3 A,B;
  for(int i=0;i<12;i++){float d=dot(p,C[i]);if(d>a){b=a;B=A;a=d;A=C[i];}else if(d>b){b=d;B=C[i];}}
  // corners of the pentagon point at the neighbouring centres
  vec3 u=normalize(B-A*dot(A,B));vec3 q=p-A*dot(p,A);float an=acos(clamp(dot(normalize(q),u),-1.,1.));float rad=acos(clamp(a,-1.,1.));float edge=.348*cos(.6283)/cos(.6283-an)*1.0;
  float w=fwidth(rad)*.8+.001;float pent=1.-smoothstep(edge-w,edge+w,rad);
  float seam=1.-smoothstep(.006,.006+w*1.5,an*sin(rad));seam*=step(edge,rad);float mid=0.;
  float third=-1.;for(int i=0;i<12;i++){float d=dot(p,C[i]);if(d<b-1e-5&&d>third)third=d;}
  float s=smoothstep(-.02,.02,dot(normalize(vN),sun)-.05);vec3 c=ca*mix(.70,1.,s);c=mix(c,cb*(.6+.4*s),pent);c=mix(c,vec3(.1),max(seam,line3(rad-edge,w)));gl_FragColor=vec4(c,1.);}`.replace('void main(){vec3 C','float line3(float x,float w){return 1.-smoothstep(.008,.008+w*1.5,abs(x));}\nvoid main(){vec3 C')});
 const o=new THREE.Group(),s=new THREE.SphereGeometry(r,40,28);o.add(new THREE.Mesh(s,m));const h=new THREE.Mesh(s,new THREE.MeshBasicMaterial({color:hex(0x080708),side:THREE.BackSide}));h.scale.setScalar(1.028);o.add(h);return o
}
