// Kemikli karakterler: yükleme, ters kinematik ve hareketler. Karakter -Z yönüne bakar, ölçü metre.
'use strict';
let CH;const BI={},texC={},geoC={};
const q3=(x,y,z,w)=>new THREE.Quaternion(x,y,z,w),AX=new V3(1,0,0),AY=new V3(0,1,0),AZ=new V3(0,0,1);
const rx=a=>q3().setFromAxisAngle(AX,a),eul=(x,y,z,o='YXZ')=>q3().setFromEuler(new THREE.Euler(x,y,z,o));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),damp=(a,b,k,d)=>lerp(a,b,1-Math.exp(-k*d));
async function loadChars(){
  const r=await fetch('chars.json');if(!r.ok)throw Error('Karakter dosyası alınamadı');CH=await r.json();CH.kem.forEach((n,i)=>BI[n]=i);
  const load=async(n,c,k)=>{
    if(c.ref)return;const u=await inflate(c.d);let o=0;const N=c.nv,g=new THREE.BufferGeometry(),pick=(T,n)=>{const s=T.BYTES_PER_ELEMENT;const a=new T(u.buffer.slice(o,o+n*s));o+=n*s;return a};
    const p=pick(Uint16Array,N*3),P=new Float32Array(N*3);for(let i=0;i<N;i++)for(let a=0;a<3;a++)P[i*3+a]=c.lo[a]+(c.hi[a]-c.lo[a])*p[a*N+i]/65535;
    if(k=='insan'){const w=pick(Uint16Array,N*2),U=new Float32Array(N*2);for(let i=0;i<N;i++){U[i*2]=w[i]/65535;U[i*2+1]=w[N+i]/65535}g.setAttribute('uv',new THREE.BufferAttribute(U,2))}
    const t=pick(Int16Array,c.ni),I=new Uint16Array(c.ni);let s=0;for(let i=0;i<c.ni;i++)I[i]=s=(s+t[i])&65535;
    const mo=c.mo.map(([m,sc])=>{const k=pick(Uint16Array,m),d=pick(Int16Array,m*3),a=new Float32Array(N*3);for(let i=0;i<m;i++)for(let e=0;e<3;e++)a[k[i]*3+e]=d[e*m+i]*sc;return new THREE.BufferAttribute(a,3)});
    const il=(T,m,f)=>{const a=pick(T,N*m),b=new T(N*m);for(let i=0;i<N;i++)for(let e=0;e<m;e++)b[i*m+e]=a[e*N+i];return b};
    g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(il(Int8Array,3),3,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(il(Uint8Array,4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(il(Uint8Array,4),4,true));
    if(k!='insan'){const a=il(Uint8Array,3),F=new Float32Array(a.length);for(let i=0;i<a.length;i++)F[i]=Math.pow(a[i]/255,2.2);g.setAttribute('color',new THREE.BufferAttribute(F,3))}
    g.setIndex(new THREE.BufferAttribute(I,1));if(mo.length){g.morphAttributes.position=mo;g.morphTargetsRelative=true}
    for(const[a,b,m]of c.gr)g.addGroup(a,b,m);g.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.6);geoC[n]=[g];
    for(const l of c.l){const v=await inflate(l.d),t=new Int16Array(v.buffer),I=new Uint16Array(l.n);let s=0;for(let i=0;i<l.n;i++)I[i]=s=(s+t[i])&65535;const h=new THREE.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(new THREE.BufferAttribute(I,1));for(const[a,b,m]of l.gr)h.addGroup(a,b,m);h.boundingSphere=g.boundingSphere;geoC[n].push(h)}};
  await Promise.all([...Object.entries(CH.insan).map(([n,c])=>load(n,c,'insan')),...Object.entries(CH.hayvan).map(([n,c])=>load(n,c,'hayvan'))]);
  const L=new THREE.TextureLoader(),tx=(k,f)=>L.loadAsync('img/'+f).then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texC[k]=t});
  const w=[];for(const n in CH.insan){w.push(tx(n+'_c',n+'_cloth.jpg'),tx(n+'_a',n+'_alpha.webp'));const t=CH.insan[n].ten;if(!texC[t]){texC[t]=1;w.push(tx(t,'ten_'+t+'.jpg'))}}await Promise.all(w);
}
function furMat(){const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uNoi=U.noi;s.uniforms.uFb=U.fb;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;'+NOISE).replace('#include <color_fragment>','#include <color_fragment>\n{float f=vn(vec2(vR.x*90.+vR.y*60.,vR.z*46.-vR.y*30.))*.6+vn(vec2(vR.y*150.,vR.z*110.+vR.x*140.))*.4;diffuseColor.rgb*=.70+.55*f;}')};return m}
let fur;const matC={},bodies=[];
function govde(n){// iskeletli ağ kur
  const ins=CH.insan[n],c=ins&&ins.ref?CH.insan[ins.ref]:ins||CH.hayvan[n],LG=geoC[ins&&ins.ref||n],g=LG[0];
  const J=[];for(let i=0;i<c.J.length;i+=3)J.push(new V3(c.J[i],c.J[i+1],c.J[i+2]));const par=ins?CH.par:J.length==18?CH.qpar:CH.cpar;
  const B=J.map((p,i)=>{const b=new THREE.Bone();b.position.copy(p);if(par[i]>=0)b.position.sub(J[par[i]]);return b});B.forEach((b,i)=>par[i]>=0&&B[par[i]].add(b));
  let m;if(ins){m=matC[n]||(matC[n]=[new THREE.MeshLambertMaterial({map:texC[ins.ten]}),new THREE.MeshLambertMaterial({map:texC[n+'_c'],side:THREE.DoubleSide}),new THREE.MeshLambertMaterial({map:texC[n+'_a'],alphaTest:.42,side:THREE.DoubleSide})])}else m=fur||(fur=furMat());
  const o=new THREE.SkinnedMesh(g,m);o.add(B[0]);o.updateMatrixWorld(true);o.bind(new THREE.Skeleton(B),new THREE.Matrix4());o.boundingSphere=new THREE.Sphere(new V3(0,.8,0),1.8);o.castShadow=o.receiveShadow=true;
  const G=new THREE.Group();G.add(o);G.mesh=o;const ks=ins?1:n=='kangal'||n=='inek'?.8:n=='koyun'?.7:.35;G.li=0;G.lod=i=>{if(i!=G.li){G.li=i;o.geometry=LG[i]}};bodies.push({G,o,ks});G.B=B;G.J=J;G.par=par;return G}
// uzaklığa göre sade ağ ve gölge
function updBodies(){const c=cam.position,k=U.det||1;for(const b of bodies){if(!b.G.visible)continue;const e=b.G.matrixWorld.elements,d=Math.hypot(e[12]-c.x,e[13]-c.y,e[14]-c.z)/(b.ks*k),l=b.G.li;b.G.lod(d<(l==0?7.5:6.5)?0:d<(l<=1?27:24)?1:2);b.o.castShadow=d<55}}
/* --- ortak çözücü --- */
const t1=new V3,t2=new V3,t3=new V3,t4=new V3,t5=new V3,qa=q3(),qb=q3(),mA=new THREE.Matrix4;
function frameQ(o,d,h){t4.copy(d).normalize();t5.copy(h).addScaledVector(t4,-h.dot(t4)).normalize();const c=t3.crossVectors(t5,t4);mA.makeBasis(t5,t4,c);return o.setFromRotationMatrix(mA)}
class Coz{// model uzayında duruş hesabı
  constructor(G){this.G=G;this.J=G.J;this.par=G.par;const n=G.J.length;this.q=[...Array(n)].map(()=>q3());this.w=[...Array(n)].map(()=>q3());this.p=[...Array(n)].map(()=>new V3);this.hip=G.J[0].clone()}
  fk(i){const p=this.par[i];if(p<0){this.p[i].copy(this.hip);this.w[i].copy(this.q[i])}else{this.p[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(this.w[p]).add(this.p[p]);this.w[i].multiplyQuaternions(this.w[p],this.q[i])}}
  world(i,q){const p=this.par[i];this.w[i].copy(q);this.q[i].copy(this.w[p]).invert().multiply(q);this.p[i].copy(this.J[i]).sub(this.J[p]).applyQuaternion(this.w[p]).add(this.p[p])}
  limb(a,b,c,rest){// iki kemikli uzuv tanımı: rest menteşe
    const J=this.J,u=J[b].clone().sub(J[a]),f=J[c].clone().sub(J[b]);return{a,b,c,lu:u.length(),lf:f.length(),qu:frameQ(q3(),u,rest).clone().invert(),qf:frameQ(q3(),f,rest).clone().invert()}}
  aim(L,du,df,h){this.world(L.a,frameQ(qa,du,h).multiply(L.qu));this.world(L.b,frameQ(qa,df,h).multiply(L.qf));this.fk(L.c)}
  ik(L,T,F){// T: hedef eklem konumu, F: dirsek/diz yönü
    const p=this.par[L.a],S=t1.copy(this.J[L.a]).sub(this.J[p]).applyQuaternion(this.w[p]).add(this.p[p]);const d=t2.copy(T).sub(S);let D=clamp(d.length(),Math.abs(L.lu-L.lf)+.01,(L.lu+L.lf)*.9985);d.normalize();
    const ca=clamp((L.lu*L.lu+D*D-L.lf*L.lf)/(2*L.lu*D),-1,1),a=Math.acos(ca);const f=new V3().copy(F).addScaledVector(d,-F.dot(d)).normalize(),h=new V3().crossVectors(d,f);
    const du=new V3().copy(d).multiplyScalar(ca).addScaledVector(f,Math.sin(a)),K=new V3().copy(S).addScaledVector(du,L.lu),df=new V3().copy(S).addScaledVector(d,D).sub(K).normalize();this.aim(L,du,df,h)}
  put(){const B=this.G.B;for(let i=0;i<B.length;i++)B[i].quaternion.copy(this.q[i]);B[0].position.copy(this.hip)}
}
const FWD=new V3(0,0,-1),BACK=new V3(0,0,1);
class Insan{
  constructor(n,o={}){const G=this.g=govde(n),C=this.c=new Coz(G),J=G.J,b=BI;this.o=o;this.t=Math.random()*50;this.ph=0;this.v=0;this.run=0;this.mode='gez';this.mw={gez:1};this.lean=0;this.air=0;this.lookY=0;this.lookX=0;this.tl=0;this.jaw=0;this.bl=2;this.gy=[0,0];
    this.leg=['L','R'].map(s=>C.limb(b['thigh'+s],b['calf'+s],b['foot'+s],AX));this.arm=['L','R'].map(s=>{const u=J[b['farm'+s]].clone().sub(J[b['uarm'+s]]),f=J[b['hand'+s]].clone().sub(J[b['farm'+s]]);return C.limb(b['uarm'+s],b['farm'+s],b['hand'+s],new V3().crossVectors(f,u).normalize())});
    this.fx=['L','R'].map(s=>{const f=J[b['fing2'+s]].clone().sub(J[b['fing1'+s]]).normalize(),h=J[b['thumb'+s]].clone().sub(J[b['hand'+s]]);h.addScaledVector(f,-h.dot(f)).normalize();return h});
    this.hh=J[0].y;this.ank=J[b.footL].y;this.ball=J[b.footL].z-J[b.toeL].z;this.dip=0;this.hw=Math.abs(J[b.thighL].x);this.heel=.065;this.pose=[...Array(J.length)].map(()=>q3());this.ph0=new V3;this.foot=[new V3,new V3];this.fp=[0,0];this.fy=[0,0]}
  // ayak: a=bilek hedefi, pitch (+ parmak yukarı), yaw
  setLeg(k,x,y,z,pitch,yaw,knee){const C=this.c,s=k?'R':'L',c=Math.cos(pitch),n=Math.sin(pitch),A=this.ank;let oy,oz;// topuk ya da parmak ucu etrafında döner, yere basan nokta kaymaz
    if(pitch<0){const by=A-.02,bz=this.ball;oy=by*c-bz*n-by;oz=bz*c+by*n-bz}else{const hz=-this.heel;const ry=A*c+hz*(-n),rz=hz*c+A*n;oy=ry-A;oz=rz-hz}
    const cy=Math.cos(yaw),sy=Math.sin(yaw);t1.set(x+oz*sy,y+A+oy,z+oz*cy);const T=t1.clone(),F=knee||new V3(-Math.sin(yaw)+(k?.06:-.06),.15,-Math.cos(yaw));C.ik(this.leg[k],T,F);
    qb.setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));C.world(BI['foot'+s],qb);C.q[BI['toe'+s]].setFromAxisAngle(AX,pitch<0?-pitch*.85:0);C.fk(BI['toe'+s])}
  spine(px,py,pz,sx,sy,sz,hx=0,hy=0){// pelvis ve gövde eğimleri (öne eğim +)
    const C=this.c,b=BI;C.q[0].copy(eul(-px,py,pz));if(this.bur)C.q[0].multiply(qb.setFromAxisAngle(AY,this.bur));C.fk(0);const d=(i,x,y,z)=>{C.q[i].copy(eul(-x,y,z));C.fk(i)};d(b.spine1,sx*.3,sy*.25,sz*.3);d(b.spine2,sx*.35,sy*.35,sz*.35);d(b.chest,sx*.35,sy*.4,sz*.35);
    const ty=py+sy,tx=px+sx,tz=pz+sz;d(b.neck,-tx*.35+hx*.35,-ty*.45+hy*.4,-tz*.4);d(b.head,-tx*.45+hx*.65,-ty*.5+hy*.6,-tz*.5)}
  clav(k,up,fw){const i=BI['clav'+(k?'R':'L')],s=k?1:-1;this.c.q[i].copy(eul(0,-s*fw,s*up));this.c.fk(i)}
  armD(k,flex,abd,el,tw=0,elo=0){// omuz açısı ile kol: flex öne, abd yana, el dirsek
    const s=k?1:-1,cq=this.c.w[BI.chest];const d=t1.set(0,-1,0).applyAxisAngle(AX,flex).applyAxisAngle(AZ,s*abd).applyQuaternion(cq).clone(),h=t2.set(1,0,0).applyAxisAngle(AY,-s*(.25+elo)).applyAxisAngle(AZ,s*abd).applyQuaternion(cq).clone();h.addScaledVector(d,-h.dot(d)).normalize();
    const df=d.clone().applyAxisAngle(h,el);this.c.aim(this.arm[k],d,df,h.negate());this.hand(k,tw)}
  armT(k,T,pole,tw=0,wr=0){this.c.ik(this.arm[k],T,pole);this.hand(k,tw,wr)}
  hand(k,tw,wr=0){const C=this.c,i=BI['hand'+(k?'R':'L')],p=C.par[i],f=t1.copy(this.G().J[i]).sub(this.G().J[p]).normalize();C.q[i].setFromAxisAngle(f,(k?-1:1)*tw);if(wr)C.q[i].multiply(qb.setFromAxisAngle(this.fx[k],(k?1:-1)*wr));C.fk(i)}
  G(){return this.g}
  kavra(k,Y,h,p,pole,a){// çubuğu tut. Y: çubuğun yeri, h: başparmak yönü, p: avucun baktığı yön
    const C=this.c,J=C.J,s=k?'R':'L',i=BI['hand'+s],f0=J[BI['fing1'+s]].clone().sub(J[i]),h0=this.fx[k],p0=new V3().crossVectors(h0,f0).normalize().multiplyScalar(k?1:-1),f=k?new V3().crossVectors(p,h):new V3().crossVectors(h,p);
    const Q=frameQ(q3(),f,h).clone().multiply(frameQ(qa,f0,h0).invert());C.ik(this.arm[k],Y.clone().sub(f0.multiplyScalar(1.02).addScaledVector(p0,.026).applyQuaternion(Q)),pole);C.world(i,Q);this.curl(k,a)}
  curl(k,a,th=a*.5){const C=this.c,s=k?'R':'L',g=k?1:-1;for(const[n,m]of[['fing1',1],['fing2',1.15]]){const i=BI[n+s];C.q[i].setFromAxisAngle(this.fx[k],g*a*m)}C.q[BI['thumb'+s]].setFromAxisAngle(this.fx[k],g*th*.4)}
  /* --- duruşlar --- */
  gez(d){
    const v=this.v,W=sm(.06,.55,v),r=this.run,t=this.t,C=this.c,o=this.o;const fr=lerp(v<1.4?.62+.30*v:1.04+(v-1.4)*.17,1.28+.045*v,r);if(v>.05)this.ph=(this.ph+fr*d)%1;
    const st=lerp(.62,.37,r),L=v/fr,A=L*st/2,p=this.ph,c2=Math.cos(TAU*p),s2=Math.sin(TAU*p),lean=lerp(.035+v*.012,.13+v*.008,r)*W+this.lean;
    const br=Math.sin(t*1.7),sh=Math.sin(t*.43)*.6+Math.sin(t*.19)*.4,idle=1-W;
    const bob=lerp(-(.013+.007*v)*Math.cos(2*TAU*p),-.042*Math.cos(2*TAU*(p-.17)),r);
    C.hip.set(lerp(sh*.022,.022*(1-r*.6)*-Math.sin(TAU*(p+.02)),W),this.hh-lerp(.012,lerp(.028+.006*v,.055,r),W)+bob*W+this.dip,-.01-lean*.10);
    const yaw=-.10*c2*W*(1+r*.6),roll=-(.045*s2*W)*(1-r*.4)+sh*.02*idle;
    this.spine(lean*.45+.02*idle,yaw,roll,lean*.75+br*.010*(1-r*.5),-yaw*2.1,-roll*1.1,this.lookX+lean*.0,this.lookY);
    for(let k=0;k<2;k++){// bacaklar
      let q=(p+(k?.5:0))%1,z,y=0,pi=0;const s=k?1:-1;
      if(q<st){const u=q/st;z=A-2*A*u;const on=lerp(.10,.16,r),hs=lerp(.30,.02,r);pi=u<on?hs*(1-sm(0,on,u)):0;const off=lerp(.62,.45,r);if(u>off){const e=(u-off)/(1-off);pi=-lerp(.72,.95,r)*Math.pow(e,1.5)}}
      else{const u=(q-st)/(1-st),m=-2*A*(1-st)/st*lerp(1,.55,r),u2=u*u,u3=u2*u;z=(2*u3-3*u2+1)*-A+(u3-2*u2+u)*m+(-2*u3+3*u2)*A+(u3-u2)*m;const pk=lerp(.72,.95,r),hs=lerp(.30,.02,r);
        y=lerp(.045,.05,r)*Math.sin(Math.PI*u)+r*(.30+.02*v)*Math.pow(Math.sin(Math.PI*Math.pow(u,.72)),1.5);pi=u<.18?-pk*(1+u*.9*r):lerp(-pk*(1+.16*r),hs,sm(.18,lerp(.80,.92,r),u))}
      const x=s*lerp(.115,lerp(.088,.055,r),W),iz=k?.035:-.045,iy=(k?-.20:.16);const g=this.gy[k];this.foot[k].set(x,0,lerp(iz,-z,W));
      this.setLeg(k,x,y*W+g,lerp(iz,-z,W),pi*W,lerp(iy,-s*.06,W));
    }
    for(let k=0;k<2;k++){// kollar
      const s=k?1:-1,a=(k?1:-1)*c2,amp=lerp(.10+.13*v,.60,r)*W;this.clav(k,-.13+br*.012*idle+r*.02,a*.06*W);
      const fl=a*amp+lerp(0,.05,r)*W+(k?.03:-.02)*idle,el=lerp(.20+.05*br*idle+W*(.08+Math.max(0,a)*.22),1.52+a*.30,r*W);this.armD(k,fl-.04*idle,lerp(.115,.10+r*.10,W),el,.1);this.curl(k,lerp(.58,1.15,r))}
    if(idle>.02&&o.dur)this.durus(o.dur,idle);
  }
  durus(n,w){// köylüye özgü bekleme duruşları
    const C=this.c,b=BI,H=C.hip,br=Math.sin(this.t*1.7)*.008;if(w<.5)return;
    if(n=='arka'){for(let k=0;k<2;k++){const s=k?1:-1;this.armT(k,new V3(s*-.015+(k?.02:0),H.y+.03+br+(k?.03:0),H.z+.185),new V3(s*1,-.2,.55),1.1);this.curl(k,.9)}}
    if(n=='bel'){for(let k=0;k<2;k++){const s=k?1:-1;this.armT(k,new V3(s*.205,H.y+.13+br,H.z-.02),new V3(s*1,.05,.45),-.5,.5);this.curl(k,.5)}}
    if(n=='bag'){this.armT(0,new V3(.09,H.y+.33+br,H.z-.235),new V3(-1,-.5,.1),.2);this.armT(1,new V3(-.10,H.y+.30+br,H.z-.20),new V3(1,-.5,.1),.2);this.curl(0,.7);this.curl(1,.7)}
    if(n=='degnek'){this.armT(1,new V3(.285,1.08+br,-.235),new V3(1,-.4,.4),-1.2);this.curl(1,1.25);this.armT(0,new V3(-.205,H.y+.12,H.z-.02),new V3(-1,.05,.45),-.5,.5)}
    if(n=='tezgah'){for(let k=0;k<2;k++){const s=k?1:-1;this.armT(k,new V3(s*.26,1.07,-.42),new V3(s*.8,.1,.8),1.2,-.9);this.curl(k,.15)}}
  }
  otur(d){// sandalye / divan: o.yuk oturma yüksekliği
    const t=this.t,o=this.o,C=this.c,br=Math.sin(t*1.5),h=(o.yuk??.46)+.085,sip=o.cay?Math.max(0,Math.sin(t*.55+(o.fz||0))-.72)/.28:0;C.hip.set(0,h,.02);
    const ln=.16+.03*Math.sin(t*.23);this.spine(-.22,0,0,ln+.26,.10*Math.sin(t*.31),.02*Math.sin(t*.27),this.lookX-sip*.12,this.lookY);
    for(let k=0;k<2;k++){const s=k?1:-1;this.setLeg(k,s*(k?.17:.15),0,k?-.40:-.33,0,-s*.22,new V3(s*.32,.9,-1));this.clav(k,-.05+br*.01,0)}
    this.armT(0,new V3(-.14,h+.075,-.26),new V3(-1,-.3,.6),.75,.1);this.curl(0,.55);
    const hd=C.p[BI.head],a=new V3(.15,h+.08,-.24),m=new V3(.078,hd.y-.098,hd.z-.192);if(o.cay)a.set(.20,.80,-.44);this.armT(1,a.lerp(m,sm(0,1,sip)),new V3(1,-.5,.35),o.cay?-1.25:.75);this.curl(1,o.cay?.95:.55);this.sip=sip}
  sur(d){// araba ve traktör
    const s0=this.o.seat,C=this.c,t=this.t,v=this.shake||0;C.hip.set(s0.x,s0.y+Math.sin(t*23)*.004*v,s0.z);this.spine(s0.rec,0,0,.10-s0.rec*.35,-this.st*.10,this.st*.06,0,this.st*.5+this.lookY);
    for(let k=0;k<2;k++){const s=k?1:-1;this.setLeg(k,s0.x+s*s0.fx,s0.fy,s0.fz,.25,-s*.1,new V3(s*.25,1,-.5));this.clav(k,0,.08);const a=(k?.10:Math.PI-.10)+this.st*1.9,w=s0.w;const X=Math.cos(a),Y=Math.sin(a),e=(x,y,z)=>new V3(x,y,z).applyAxisAngle(AX,w.t);this.kavra(k,e(X*w.r,Y*w.r,0).add(t1.set(w.x,w.y,w.z)),e(-Y*s,X*s,0),e(-X*.9,-Y*.9,-.45),new V3(s*.8,-1,.2),1.35)}}
  yolcu(d){// yan ya da arka koltuk: eller dizde
    const s0=this.o.seat,C=this.c,v=this.shake||0;C.hip.set(s0.x,s0.y+Math.sin(this.t*21+1)*.004*v,s0.z);this.spine(s0.rec,0,0,.10-s0.rec*.35,0,0,this.lookX,this.lookY);
    for(let k=0;k<2;k++){const s=k?1:-1;this.setLeg(k,s0.x+s*(s0.ax||.12),s0.fy,s0.fz,.12,-s*.1,new V3(s*.25,1,-.5));this.clav(k,0,.04);this.armT(k,new V3(s0.x+s*.13,s0.y+.13,s0.z-.33),new V3(s*1,-.5,.7),.75,.1);this.curl(k,.45)}}
  bisiklet(d){const C=this.c,a=this.crank||0,s0=this.o.seat,pw=this.stand||0;C.hip.set(Math.sin(a)*.018*(1+pw),s0.y+.03+pw*.10,s0.z-pw*.12);this.spine(.66,0,Math.sin(a)*.03,.40,-this.st*.2,-Math.sin(a)*.03,-.02+this.lookX,this.st*.4+this.lookY);
    for(let k=0;k<2;k++){const s=k?1:-1,q=a+(k?Math.PI:0),px=s*.115,py=.28+Math.cos(q)*.165,pz=-.02+Math.sin(q)*-.165;const pt=-.12-.22*Math.sin(q+.5);this.setLeg(k,px,py+.018,pz+this.ball*.86,pt,0,new V3(s*.05,.35,-1));this.clav(k,.03,.12);this.kavra(k,elYer(s0,s,this.st),new V3(-s*.45,.85,.25),new V3(-s*.85,-.50,0),new V3(s*.75,-1,.35),1.05)}}
  motosiklet(d){// dizler depoda, durunca sol ayak yerde
    const C=this.c,s0=this.o.seat,A=s0.ayk,v=this.shake||0,r=this.yat||0,yr=this.yer||0;C.hip.set(-r*.05,s0.y+Math.sin(this.t*31)*.002*v,s0.z);this.spine(.10,0,0,.16,-this.st*.25,-r*.10,this.lookX-.02,this.st*.5+clamp(r*.35,-.3,.3)+this.lookY);
    for(let k=0;k<2;k++){const s=k?1:-1,w=k?0:yr;this.setLeg(k,lerp(s*A[0],-.33,w),lerp(A[1],0,w),lerp(A[2],.10,w),lerp(-.10,0,w),-s*lerp(.10,.25,w),new V3(s*lerp(.16,.5,w),.55,-1));this.clav(k,0,.06);this.kavra(k,elYer(s0,s,this.st),new V3(-s,.0,-s*this.st-.12),new V3(0,-1,.22),new V3(s*1,-.55,.45),1.45)}}
  hava(d){const C=this.c,u=clamp(this.vy/4,-1,1);C.hip.set(0,this.hh-.01,0);this.spine(.10,0,0,.10+.08*u,0,0,-.05,this.lookY);for(let k=0;k<2;k++){const s=k?1:-1;this.setLeg(k,s*.10,.10+.10*(1-Math.abs(u))+(k?.07:0),k?.10:-.16,-.35-.2*u,-s*.1);this.clav(k,.05,0);this.armD(k,(k?-.35:.45),.42+.15*u,.75,.1);this.curl(k,.5)}}
  halay(d){// adımlar: b = vuruş (0..8), eller komşuyla tutuşur
    const b=((this.beat%8)+8)%8,C=this.c,i=Math.floor(b),f=b-i,o=this.o,e=sm(0,1,f),sp=.36;
    // ayak yerleri (dünya x'e göre): sağa sağ, çapraz sol, sağa sağ, sol tekme, sola sol, sağ tekme, sol diz, sağ diz
    const RX=[1,1,2,2,2,1,1,1],LX=[0,1.18,1.18,1.18,.0,0,0,0];const at=(A,j)=>A[(j+8)%8]*sp;
    const x0=[(at(RX,i-1)+at(LX,i-1))/2,(at(RX,i)+at(LX,i))/2];const bx=lerp(x0[0],x0[1],e);this.dx=bx;const act=[1,0,1,2,0,3,2,3][i],kick=Math.sin(Math.PI*f),bn=Math.abs(Math.sin(Math.PI*f));
    C.hip.set(0,this.hh-.055+.035*bn,0);const sw=Math.sin(b*Math.PI/4);this.spine(.03,sw*.10,Math.sin(b*Math.PI)*.03,.03,-sw*.10,-Math.sin(b*Math.PI)*.03,-.03,sw*.15);
    for(let k=0;k<2;k++){const A=k?RX:LX,mv=act==(k?1:0),kc=act==(k?3:2),fx=lerp(at(A,i-1),at(A,i),e)-bx-(k?sp/2:-sp/2)*0;const s=k?1:-1;let y=mv?.09*kick:0,z=mv&&!k?-.05*kick:0,pi=mv?-.25*kick:0,kn=null;if(kc){y=(i>5?.30:.22)*kick;z=-(i>5?.16:.36)*kick;pi=i>5?-.3*kick:.25*kick}else if(!mv)pi=-.12*bn;this.setLeg(k,fx+s*.02,y,z,pi,-s*.12,kn)}
    const hy=1.13+.055*Math.sin(b*Math.PI*2)+(i>5?.10*kick:0);for(let k=0;k<2;k++){const s=k?1:-1;this.clav(k,.10,0);this.armT(k,new V3(s*(o.ara||.43),hy,-.10),new V3(s*.35,-1,.35),-.9,-.2);this.curl(k,1.1)}}
  calgi(d){// davul, zurna
    const o=this.o,C=this.c,b=this.beat||0,sw=Math.sin(b*Math.PI);C.hip.set(sw*.03,this.hh-.03+.015*Math.abs(Math.sin(b*Math.PI)),0);this.spine(.0,sw*.08,sw*.04,o.calgi=='davul'?.02:-.10,-sw*.05,-sw*.04,o.calgi=='davul'?.05:-.10,0);
    for(let k=0;k<2;k++){const s=k?1:-1;this.setLeg(k,s*.14,(k?Math.max(0,sw):Math.max(0,-sw))*.05,k?.02:-.03,0,-s*.2);this.clav(k,0,.05)}
    if(o.calgi=='davul'){const h=Math.abs(Math.sin(b*Math.PI));this.armT(1,new V3(.47,1.05+.24*h,-.34),new V3(1,-.4,.5),0,-.3*h);this.armT(0,new V3(-.45,1.02+.10*Math.abs(Math.sin(b*TAU)),-.36),new V3(-1,-.4,.5),0);this.curl(0,1.2);this.curl(1,1.2)}
    else{const hd=C.p[BI.head];this.armT(0,new V3(-.035,hd.y-.03,hd.z-.36),new V3(-1,-.55,.1),-.9);this.armT(1,new V3(.035,hd.y-.09,hd.z-.47),new V3(1,-.55,.1),-.9);this.curl(0,.75+.15*Math.sin(this.t*17));this.curl(1,.75+.15*Math.sin(this.t*13))}}
  // yüzme: su yüzeyi model yüksekliği SU. Yavaşken kurbağalama, hızlıyken kulaç, dururken su çiğneme
  bacak(k,T,F,p){const C=this.c,s=k?'R':'L';C.ik(this.leg[k],T,F);qb.setFromEuler(new THREE.Euler(p,0,0));C.world(BI['foot'+s],qb);C.q[BI['toe'+s]].identity();C.fk(BI['toe'+s])}
  yuz(d){
    const C=this.c,b=BI,t=this.t,v=this.v,w=sm(.12,.95,v),k0=this.run,SU=1.25,mix=(a,b,q)=>a+(b-a)*q;if(v>.1)this.ph=(this.ph+d*lerp(.62,.80,k0))%1;const p=this.ph;
    const K=(u,a)=>{// kapalı çevrim anahtarları: [an,x,y,z]
      u=((u%1)+1)%1;let i=a.length-1;for(let j=0;j<a.length;j++)if(u>=a[j][0])i=j;const A=a[i],B=a[(i+1)%a.length],l=((B[0]-A[0])+1)%1||1,q=sm(0,1,(((u-A[0])+1)%1)/l);return[mix(A[1],B[1],q),mix(A[2],B[2],q),mix(A[3],B[3],q)]};
    const cek=Math.exp(-Math.pow((p-.20)/.12,2)),bob=lerp(.02*Math.sin(t*1.9),lerp(.055*cek,.015*Math.sin(TAU*2*p),k0),w),yat=lerp(.16+.03*Math.sin(t*1.1),lerp(1.32-.11*cek,1.47,k0),w);
    this.bur=w*k0*.42*Math.sin(TAU*p);C.hip.set(0,lerp(SU-.53,lerp(SU-.19-.03*cek,SU-.075,k0),w)+bob,lerp(0,.25,w));
    this.spine(yat,0,0,lerp(.06,lerp(-.20-.15*cek,-.05,k0),w),0,0,lerp(this.lookX,lerp(-.25,.35,k0),w),lerp(this.lookY,k0*(Math.sin(TAU*p)>.55?-.85:0),w));this.bur=0;
    const H=C.hip,c=Math.cos,s=Math.sin;
    for(let k=0;k<2;k++){const S=k?1:-1,q=p+(k?.5:0);
      // bacak: durak, kurbağa, çırpma
      const a0=t*4.2+(k?Math.PI:0),A=[S*(.17+.09*c(a0)),-.66+.07*s(a0),-.04+.13*s(a0)],B=K(p,[[0,.07,-.06,.80],[.26,.07,-.05,.80],[.46,.20,-.17,.44],[.56,.38,-.12,.52],[.72,.13,-.06,.79]]),D=[S*.07,-.05+.12*s(TAU*(q*3)),.79],bx=lerp(S*B[0],D[0],k0),by=lerp(B[1],D[1],k0),bz=lerp(B[2],D[2],k0);
      t1.set(H.x+lerp(A[0],bx,w),H.y+lerp(A[1],by,w),H.z+lerp(A[2],bz,w));const aç=w*(1-k0)*sm(.30,.46,p)*(1-sm(.56,.74,p));this.bacak(k,t1.clone(),new V3(S*lerp(.5,.10+aç*1.2,w),lerp(.15,-1,w),lerp(-1,-.12,w)),lerp(-.55,lerp(-2.75+aç*1.2,-2.85+.3*s(TAU*q*3),k0),w));
      // kol
      this.clav(k,.02,w*lerp(.10,.25*c(TAU*q),k0));const u=C.p[b['uarm'+(k?'R':'L')]],a1=t*2.6;
      const E=[S*(.34+.13*s(a1)),-.20+.03*c(a1),-.34],G=K(p,[[0,.05,-.02,-.60],[.14,.40,-.06,-.44],[.25,.26,-.24,-.20],[.34,.07,-.20,-.22],[.52,.05,-.03,-.60]]),L=K(q,[[0,.04,.01,-.62],[.16,.05,-.28,-.48],[.34,-.02,-.46,-.05],[.50,.12,-.10,.42],[.63,.30,.27,.14],[.80,.22,.30,-.30]]),hav=k0*sm(.5,.6,q%1)*(1-sm(.88,1,q%1));
      t1.set(u.x+lerp(E[0],lerp(S*G[0],S*L[0],k0),w),u.y+lerp(E[1],lerp(G[1],L[1],k0),w),u.z+lerp(E[2],lerp(G[2],L[2],k0),w));this.armT(k,t1.clone(),new V3(S*1,lerp(-.35,lerp(.12,.35+hav*1.1,k0),w),lerp(.5,.18,w)),lerp(.2,.5,w),0);this.curl(k,.12,.2)}
  }
  jest(d){// konuşma el hareketi ve uzanma: kolların üstüne eklenir
    const C=this.c;if(this.tw>.02){const t=this.t,g=Math.sin(t*2.3)*.5+Math.sin(t*3.7)*.3,H=C.hip,k=1,T=new V3(.23+.05*Math.sin(t*1.9),H.y+.30+.07*g,H.z-.30-.04*g);const w=this.tw*sm(-.35,.25,Math.sin(t*.8+.6));if(w>.02){const q=[BI.uarmR,BI.farmR,BI.handR].map(i=>C.q[i].clone());this.armT(k,T,new V3(1,-.8,.3),1.3+.3*g,-.2);[BI.uarmR,BI.farmR,BI.handR].forEach((i,j)=>C.q[i].copy(q[j].slerp(C.q[i],w)));this.curl(k,.3)}}
    if(this.rt>0){const w=Math.sin(Math.PI*clamp(1-this.rt/.62,0,1));const q=[BI.uarmR,BI.farmR,BI.handR].map(i=>C.q[i].clone());this.armT(1,this.reach,new V3(1,-.7,.4),.5);[BI.uarmR,BI.farmR,BI.handR].forEach((i,j)=>C.q[i].copy(q[j].slerp(C.q[i],w)));this.rt-=d}}
  update(d){
    this.t+=d;this.dip=damp(this.dip||0,this.dipT||0,12,d);this.tw=damp(this.tw||0,this.talk?1:0,5,d);const M=this.mw,C=this.c;let sum=0;M[this.mode]=M[this.mode]||0;for(const m in M){M[m]=damp(M[m],m==this.mode?1:0,this.mode=='hava'?14:this.mode=='yuz'?7:9,d);if(M[m]<.004&&m!=this.mode)delete M[m]}
    const ks=Object.keys(M).sort((a,b)=>(a==this.mode?1:0)-(b==this.mode?1:0));let a=0;const hp=this.ph0;
    for(const m of ks){this[m](d);if(ks.length==1)break;a+=M[m];const w=M[m]/a;if(a==M[m]){C.q.forEach((q,i)=>this.pose[i].copy(q));hp.copy(C.hip)}else{C.q.forEach((q,i)=>this.pose[i].slerp(q,w));hp.lerp(C.hip,w)}}
    if(ks.length>1){C.q.forEach((q,i)=>q.copy(this.pose[i]));C.hip.copy(hp);C.par.forEach((_,i)=>C.fk(i))}
    this.jest(d);C.put();
    const mi=this.g.mesh.morphTargetInfluences;if(mi){this.bl-=d;if(this.bl<-.16)this.bl=1.6+Math.random()*4;mi[0]=this.bl<0?Math.sin(Math.PI*clamp(-this.bl/.16,0,1)):0;const j=this.talk?Math.max(0,Math.sin(this.t*11)*.5+Math.sin(this.t*17.3)*.4+.15):0;mi[1]=damp(mi[1],j,18,d)}
  }
}
/* --- dört ayaklılar --- */
class Dort{
  constructor(n){const G=this.g=govde(n),C=this.c=new Coz(G),J=G.J;this.n=n;this.t=Math.random()*40;this.ph=Math.random();this.v=0;this.gr=0;this.st=0;this.L=[[6,7,8,BACK],[9,10,11,BACK],[12,13,14,FWD],[15,16,17,FWD]].map(([a,b,c,F])=>({l:C.limb(a,b,c,new V3().crossVectors(J[c].clone().sub(J[a]).normalize(),F).normalize()),F,c,x:J[c].x,y:J[c].y,z:J[c].z}));this.len=Math.abs(J[8].z-J[14].z);this.lookY=0}
  update(d){this.t+=d;const C=this.c,J=C.J,t=this.t,v=this.v,W=sm(.03,.35,v),big=this.n=='inek',dog=this.n=='kangal',S=J[8].y/.16,H=J[6].y;const g=dog?sm(4,6.5,v):0,tr=sm(1.3,2.2,v)*(1-g);
    const f=Math.min(.9+.75*Math.pow(v,.7),2.5)*(big?.7:1);if(v>.02)this.ph=(this.ph+f*d)%1;const st=lerp(lerp(.66,.48,tr),.32,g),A=Math.min(v/f*st/2,H*.62),p=this.ph;
    const ph=[lerp(lerp(.25,.5,tr),.55,g),lerp(lerp(.75,0,tr),.65,g),lerp(lerp(0,0,tr),.05,g),lerp(lerp(.5,.5,tr),.15,g)];
    const gr=this.gr=damp(this.gr,this.graze&&v<.05?1:0,2.2,d),si=this.st=damp(this.st,this.sit&&v<.05?1:0,3.5,d),br=Math.sin(t*(dog?3.2:1.6)),gal=g*Math.sin(TAU*p);
    C.hip.copy(J[0]);C.hip.y+=W*(.010*S*Math.cos(2*TAU*p)+g*.05*Math.sin(TAU*p+1))-si*H*.60-.004*S;C.hip.z+=-si*.03;C.q[0].copy(eul(gal*.16+si*.78,.03*Math.sin(TAU*p)*W,.025*Math.sin(TAU*p)*W));C.fk(0);C.q[1].copy(eul(-gal*.26-si*.10-gr*.10+br*.004,-.04*Math.sin(TAU*p)*W,0));C.fk(1);
    const nod=W*.05*Math.sin(2*TAU*p),lk=(Math.sin(t*.37)*.6+Math.sin(t*.71)*.4)*(1-W)*(1-gr);const nk=big?-1.02:this.n=='koyun'?-1.18:-.9;C.q[2].copy(eul(gr*nk+nod-si*.30-g*.35-tr*.12,lk*.35+this.lookY*.5,0));C.fk(2);C.q[3].copy(eul(gr*(big?-.10:.15)-nod*.8-si*.32+g*.25+(gr>.6?Math.sin(t*5)*.05:0),lk*.4+this.lookY*.5,lk*.08));C.fk(3);
    const wg=dog?Math.sin(t*(this.mut?13:7))*(this.mut?.55:.22)*(1-g):Math.sin(t*1.3)*.12;C.q[4].copy(eul(dog?-g*.8-si*.3:0,wg,wg*.4));C.fk(4);C.q[5].copy(eul(dog?-g*.4:0,wg*.8,0));C.fk(5);
    this.L.forEach((o,i)=>{const fr=i<2,q=(p+ph[i])%1;let z,y=0,pi=0;if(q<st)z=A-2*A*q/st;else{const u=(q-st)/(1-st);z=-A+2*A*sm(0,1,u);y=(.055+.05*tr+.09*g)*S*Math.sin(Math.PI*u)*(big?.55:1);pi=(fr?-1.05:-.55)*Math.sin(Math.PI*Math.pow(u,.8))*(.75+.5*(tr+g))}
      z*=W;y*=W;pi*=W;const ps=fr?0:si*1.05,X=o.x,c=Math.cos(pi+ps),s=Math.sin(pi+ps),h=o.y;let tx=X*(1+(fr?0:si*.35)),ty=y+h*c,tz=o.z-z+h*s-(fr?-si*.02:si*.20);if(this.gy)ty+=this.gy(X,o.z-z);C.ik(o.l,t4.set(tx,ty,tz).clone(),o.F);C.world(o.c,rx(pi+ps))});
    C.put()}
}
class Kus{constructor(n){this.g=govde(n);this.c=new Coz(this.g);this.t=Math.random()*9;this.ph=0;this.v=0;this.pk=0}
  update(d){this.t+=d;const C=this.c,J=C.J,B=this.g.B,W=sm(.02,.3,this.v);this.ph+=d*this.v*17;const pk=this.pk=damp(this.pk,this.peck&&W<.1&&Math.sin(this.t*1.1)>-.2?1:0,8,d),tap=pk*(.85+.15*Math.sin(this.t*16));B[0].position.set(0,J[0].y+W*.004*Math.cos(this.ph*2)-pk*.02,J[0].z);B[0].quaternion.copy(eul(-tap*.62,0,W*.05*Math.sin(this.ph)));const hb=W*Math.sin(this.ph*2)*.22;B[1].quaternion.copy(eul(-tap*.95-hb,0,0));B[2].quaternion.copy(eul(-tap*.35+hb*1.1,(1-W)*(1-pk)*Math.round(Math.sin(this.t*1.7)*2)*.32,0));
    for(const[i,s]of[[3,1],[5,-1]]){const a=Math.sin(this.ph)*s*W;B[i].quaternion.copy(eul(a*.62+tap*.62,0,0));B[i+1].quaternion.copy(eul(-Math.max(0,Math.cos(this.ph)*s)*W*.9,0,0))}B[7].quaternion.copy(eul(.05*Math.sin(this.t*3),0,0))}}
