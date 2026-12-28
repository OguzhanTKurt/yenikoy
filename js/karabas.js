// Karabaş araçta: her araca göre yeri var, insanların oturduğu yere binmez. Online'da tek Karabaş vardır, sahibi hareket ettirir.
'use strict';
const KB={faz:null,t:0,c:null,y:null,p0:new V3,p1:new V3,ag:null};
function kopDolu(c){const s=new Set();if(pl.car==c&&pl.yolcu)s.add(pl.yolcu.no);if(ODA)for(const u of ON.p.values())if(u.arac==c&&u.no)s.add(u.no);return s}
function kopYer(c){
  if(c.kind=='bisiklet')return null;
  if(c.kind=='traktor'){const n=bales.filter(b=>b.g.parent==tr.g&&Math.abs(b.g.position.z-1.35)<.2).length;return{no:'r'+n,ust:tr.g,k:'R',p:[0,n?.88+(n-1)*1.15+1.19:.90,n?1.5:1.12],ry:0,ad:n?'balyaların üstüne kuruldu':'römorka atladı',gir:[1.7,0,2.4],sc:1}}
  if(c.kind=='tir'){const d=kopDolu(c),u={ust:c.g,k:c.key,gir:[1.9,0,-1.2],sc:.8};return!d.has(1)?{...u,no:'f',p:[.62,1.93,-1.20],ry:0,ad:'muavin koltuğuna kuruldu'}:!d.has(2)?{...u,no:'y',p:[-.1,1.95,-.72],ry:0,ad:'yatağa kuruldu'}:null}
  const O=ARB[c.tip],lf=O.yuk||0,d=kopDolu(c),u={ust:c.g,k:c.key};
  if(!O.dek&&O.ZB>1.9&&!O.egik){const a=Math.min(.86,O.ZB-.62)+.34;return{...u,no:'b',p:[0,.47+lf,(a+O.ZB-.16)/2-.10],ry:Math.PI,ad:'bagaja atladı',gir:[0,0,O.ZB+1],sc:c.tip==4?.80:.74}}
  const z=Math.min(.86,(O.dek||O.ZB)-.62)-.06,y=.41+(O.otur||0)*.6,sc=c.tip==3?.66:.72;
  if(!d.has(2)&&!d.has(3))return{...u,no:'o',p:[0,y,z],ry:0,ad:'arka koltuğa kuruldu',gir:[1.6,0,.6],sc};
  if(!d.has(3))return{...u,no:'l',p:[-.38,y,z],ry:.22,ad:'arka koltuğa kuruldu',gir:[-1.6,0,.6],sc};
  if(!d.has(2))return{...u,no:'g',p:[.38,y,z],ry:-.22,ad:'arka koltuğa kuruldu',gir:[1.6,0,.6],sc};
  if(!d.has(1))return{...u,no:'f',p:[.36,y-.02,c.seat[2]+.04],ry:0,ad:'ön koltuğa geçti',gir:[1.6,0,0],sc};
  return null}
const kopBenim=()=>!ODA||(ON.kop&&(ON.kop.id==ON.id||ON.p.has(ON.kop.id))?ON.kop.id==ON.id:sahip());
function kopAl(id,ts){if(!ON.kop||ts>ON.kop.ts)ON.kop={id,ts}}
function kopSahiplen(){// seven kişinin peşine takılır
  if(!ODA)return;const once=kopBenim(),ts=saat();kopAl(ON.id,ts);olay({e:'kop',id:ON.id,ts});if(!once)toast('Karabaş artık senin peşinde.')}
function kopBirak(){// yere indir
  const D=dog.o;if(dog.parent!=scene){dog.updateMatrixWorld();dog.getWorldPosition(KB.p0);const q=new THREE.Euler().setFromQuaternion(dog.getWorldQuaternion(new THREE.Quaternion()),'YXZ');scene.add(dog);dog.position.copy(KB.p0);dog.rotation.set(0,q.y,0);D.r=q.y;D.x=D.px=KB.p0.x;D.z=D.pz=KB.p0.z}D.vs=0}
function kopKoy(y,w=1){dog.position.lerp(KB.p1.set(...y.p),w);dog.rotation.set(0,dog.rotation.y+wrap(y.ry-dog.rotation.y)*w,0);dog.scale.setScalar(lerp(dog.scale.x,y.sc,w))}
function kopTak(y){// araca bağla, dünyadaki yerini koru
  if(dog.parent==y.ust)return;y.ust.updateMatrixWorld(true);dog.updateMatrixWorld(true);y.ust.attach(dog);dog.rotation.set(0,new THREE.Euler().setFromQuaternion(dog.quaternion,'YXZ').y,0)}
function kopekTick(d,go,dur,set){// true: köpeği burası yürüttü
  if(!play||!dog)return false;const D=dog.o,A=dog.an,c=pl.car,otb=mode=='otobus';
  const icte=()=>{A.v=0;A.sit=true;A.st=Math.max(A.st,.0);A.gy=null;A.mut=true;dog.updateMatrixWorld();dog.getWorldPosition(KB.p0);D.x=D.px=KB.p0.x;D.z=D.pz=KB.p0.z;D.vs=0;dog.visible=true;A.lookY=damp(A.lookY,Math.sin(T0*.5)*.5,2,d);A.update(d);dog.it.p.set(D.x,-999,D.z)};
  if(!kopBenim()){// başkasının Karabaş'ı: bildirilen yerde göster
    const g=KB.ag;KB.faz=null;if(!g)return true;if(g[5]=='O'){dog.visible=false;dog.it.p.y=-999;return true}
    if(g[5]){const u=g[5]=='R'?tr.g:cars.find(q=>q.key==g[5])?.g;if(u&&Array.isArray(g[6])){const y={ust:u,p:g[6].slice(0,3),ry:g[6][3],sc:g[6][4]};if(dog.parent!=u){kopTak(y);KB.t=0}KB.t+=d;kopKoy(y,1-Math.exp(-d*9));icte();return true}}
    if(dog.parent!=scene)kopBirak();dog.scale.setScalar(damp(dog.scale.x,1,8,d));const n=(performance.now()-KB.at)/1000,yas=Math.min(.5,n),x=g[0]-Math.sin(g[2])*g[3]*yas,z=g[1]-Math.cos(g[2])*g[3]*yas;if(Math.hypot(x-D.x,z-D.z)>12){D.x=D.px=x;D.z=D.pz=z}else{D.x=damp(D.x,x,8,d);D.z=damp(D.z,z,8,d)}D.r+=wrap(g[2]-D.r)*(1-Math.exp(-d*8));D.vs=g[3];A.sit=!!g[4];A.mut=Math.hypot(pl.x-D.x,pl.z-D.z)<3.5;set(D,dog);dog.it.p.set(D.x,dog.position.y+1,D.z);return true}
  if(otb&&dog.follow){// otobüste koridora oturur
    if(SHN&&SHN.ic&&KB.faz!='o'&&Math.hypot(D.x-pl.x,D.z-pl.z)<40){KB.faz='o';if(dog.parent!=OTO.b){OTO.b.add(dog)}dog.position.set(0,BY,.55);dog.rotation.set(0,0,0);dog.scale.setScalar(.92)}
    if(KB.faz=='o'){if(SHN&&!SHN.ic&&SHN.son){OTO.b.updateMatrixWorld();kopBirak();KB.faz=null;dog.scale.setScalar(1);const p=OTO.b.localToWorld(new V3(3.4,0,-1.2));D.x=D.px=p.x;D.z=D.pz=p.z;return false}icte();return true}}
  else if(KB.faz=='o'){kopBirak();KB.faz=null;dog.scale.setScalar(1);D.x=D.px=pl.x+Math.sin(pl.yaw)*1.8;D.z=D.pz=pl.z+Math.cos(pl.yaw)*1.8;return false}
  if(!dog.follow&&!KB.faz)return false;
  if(c&&!otb){
    if(KB.c!=c){if(KB.faz=='i'||KB.faz=='a')kopBirak();KB.c=c;KB.faz='k';KB.t=0;KB.y=null}
    const y=kopYer(c);if(!y){if(KB.faz!='y'){if(KB.faz=='i'||KB.faz=='a')kopBirak();KB.faz='y';KB.y=null;toast(c.kind=='bisiklet'?'Karabaş yanından koşacak.':'Araçta yer yok, Karabaş yanından koşacak.','n',2600)}dog.scale.setScalar(damp(dog.scale.x,1,8,d));return false}
    if(KB.faz=='y'){KB.faz='k';KB.t=0}
    KB.t+=d;
    if(KB.faz=='k'){// araca koş
      y.ust.updateMatrixWorld();const g=y.ust.localToWorld(KB.p1.set(...y.gir)),l=Math.hypot(g.x-D.x,g.z-D.z);if(l>.7&&KB.t<2.4&&l<30&&Math.abs(c.v)<2.5){go(D,g.x,g.z,8.5,6);D.idle=0;A.sit=false;set(D,dog);dog.it.p.y=-999;return true}
      kopTak(y);KB.faz='a';KB.t=0;KB.y=y;KB.p0b=dog.position.clone();KB.r0=dog.rotation.y;if(!KB.dedi||T0-KB.dedi>40){KB.dedi=T0;toast('Karabaş '+y.ad+'.','n',2400)}}
    if(KB.faz=='a'){// zıpla
      const u=Math.min(1,KB.t/.42),e=sm(0,1,u);dog.position.lerpVectors(KB.p0b,KB.p1.set(...y.p),e);dog.position.y+=Math.sin(Math.PI*u)*.45;dog.rotation.y=KB.r0+wrap(y.ry-KB.r0)*e;dog.scale.setScalar(lerp(1,y.sc,e));if(u>=1){KB.faz='i';A.st=.6}A.sit=u>.6;A.v=0;A.gy=null;A.update(d);dog.visible=true;KB.y=y;return true}
    if(dog.parent!=y.ust)kopTak(y);KB.y=y;kopKoy(y,1-Math.exp(-d*8));icte();return true}
  if(KB.faz=='i'||KB.faz=='a'){// in: yanına atla
    const k=KB.c;kopBirak();KB.faz='d';KB.t=0;KB.p0b=dog.position.clone();const q=(KB.y&&KB.y.ust||k.g).localToWorld(new V3(...(KB.y?KB.y.gir:[1.6,0,1])));D.x=q.x;D.z=q.z}
  if(KB.faz=='d'){KB.t+=d;const u=Math.min(1,KB.t/.4),gy=groundT(D.x,D.z);dog.position.set(lerp(KB.p0b.x,D.x,u),lerp(KB.p0b.y,gy,u*u)+Math.sin(Math.PI*u)*.22,lerp(KB.p0b.z,D.z,u));dog.scale.setScalar(lerp(dog.scale.x,1,u));A.sit=false;A.v=0;A.update(d);D.px=D.x;D.pz=D.z;D.vs=0;D.idle=0;if(u>=1){KB.faz=null;KB.c=null;KB.y=null}return true}
  if(KB.faz){KB.faz=null}KB.c=null;if(dog.scale.x!=1)dog.scale.setScalar(1);return false}
function kopDurum(){// online bildirimi
  const D=dog.o,i=KB.faz=='i'||KB.faz=='a';return[yuv(D.x),yuv(D.z),yuv(D.r),yuv(D.vs||0,1),dog.an.sit?1:0,KB.faz=='o'?'O':i&&KB.y?KB.y.k:'',i&&KB.y?[...KB.y.p,KB.y.ry,KB.y.sc].map(v=>yuv(v)):0]}
