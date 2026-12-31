// Araçla ışınlanma (eve dön, arkadaşının yanına git) ve arabanı yanına çağırma.
'use strict';
const surdugum=()=>pl.car&&!pl.yolcu?pl.car:null;
function govdeler(c,x,z,yaw){// aracın ve çektiğinin düz dururken kapladığı kutular
  const r=[{x,z,yaw,w:c.Wd/2,l:c.L/2}],T=c.T;if(T){const o=T.kp+(T.on+T.son)/2;r.push({x:x+Math.sin(yaw)*o,z:z+Math.cos(yaw)*o,yaw,w:T.w,l:(T.son-T.on)/2})}return r}
const evBahce=(x,z)=>KOY&&x>-20&&x<16&&z>-43&&z<-20.6;// evin içi ve çitli bahçesi: araba buraya konmaz, çıkamaz
function sigar(c,x,z,yaw,kac){// yapı, ağaç, su, yamaç, başka araç ya da insan yoksa
  let en=1e9,ek=-1e9;const B=govdeler(c,x,z,yaw);
  for(const b of B){const s=Math.sin(yaw),k=Math.cos(yaw),nl=Math.ceil(b.l*2/1.1),W2=b.w+.25,L2=b.l+.3;
    for(let i=0;i<=nl;i++)for(const j of[-1,0,1]){const v=-L2+i/nl*L2*2,X=b.x+s*v+k*W2*j,Z=b.z+k*v-s*W2*j,h=H(X,Z),p={x:X,z:Z};if(insideB(X,Z)||evBahce(X,Z)||lakeAt(X,Z)||dereAt(X,Z)||treePush(p,.25)||solidPush(p,.25,h))return false;en=Math.min(en,h);ek=Math.max(ek,h)}
    const g={...b,w:b.w+.3,l:b.l+.4};for(const o of cars)if(o!=c&&!o.koyde&&kutuKes(g,kutu(o)))return false;for(const T of TREY)if(T!=c.T&&T.g.visible&&kutuKes(g,treyKutu(T)))return false;
    for(const q of kac){const dx=q.x-b.x,dz=q.z-b.z;if(Math.abs(dx*k-dz*s)<b.w+.55&&Math.abs(dx*s+dz*k)<b.l+.55)return false}}
  return ek-en<.5+.14*(B.length>1?16:c.L)}
function bosYer(c,x,z,yaw,r0=0,bas=0){// (x,z) çevresinde aracın sığdığı en yakın yer; önce ana yolun dışı
  const kac=[...(pl.car?[]:[pl]),...(ODA?[...ON.p.values()].filter(u=>!u.arac&&u.y>-900):[])];if(!r0&&sigar(c,x,z,yaw,kac))return[x,z,yaw];
  for(const son of[24,110])for(let r=Math.max(r0,2.5);r<son;r+=r<14?1.3:4){const n=Math.max(10,Math.round(r*1.3));for(let i=0;i<n;i++){const a=bas+(i%2?1:-1)*Math.ceil(i/2)/n*TAU,X=x-Math.sin(a)*r,Z=z-Math.cos(a)*r;if(insideB(X,Z)||lakeAt(X,Z)||dereAt(X,Z))continue;const q=roadAt(X,Z);if(q&&q[5]<4&&son==24)continue;
    const y=q?Math.atan2(-(q[2]-q[0]),-(q[3]-q[1])):yaw;for(const w of q?[y,y+Math.PI]:[y,y+Math.PI/2,y+.8,y-.8])if(sigar(c,X,Z,w,kac))return[X,Z,wrap(w)]}}
  return null}
function aracKoy(c,[x,z,yaw],rf){// şehirde viyadük varsa altına değil üstüne; rf verilirse o kotta tut
  c.koyde=0;c.g.visible=true;if(c.T)c.T.g.visible=true;c.x=x;c.z=z;c.yaw=yaw;c.v=c.st=c.kx=c.kz=c.kw=0;if(c.T)c.T.yaw=yaw;if(isFinite(rf))c.y=groundT(x,z,rf);else if(!KOY)c.y=groundT(x,z);place(c,0);c.itB=T0;if(ODA)c.ts=saat();if(pl.car==c){pl.x=x;pl.z=z;pl.y=c.y;pl.cy=0;cyaw=yaw;updTrees(x,z,1)}}
const evYeri=c=>!KOY?ODA&&c==cars[0]?siraYer(ON.slot):basla():c.kind=='traktor'?[25,-18.5,1.1]:c.kind=='tir'?TIRYER():c.kind=='bisiklet'?[1.4,-19.6,Math.PI/2]:c==cars[0]&&ODA?parkYeri(ON.slot):[9.5,-15.2,-Math.PI/2];
function eveDon(){fade(()=>{const c=surdugum(),y=c&&bosYer(c,...evYeri(c));if(y)return aracKoy(c,y);leave(true);if(KOY)tp(4.6+(ODA?ON.slot*1.1:0),-17,0);else tp(...basla())})}
function yaninaGit(u){fade(()=>{const c=surdugum(),y=c&&bosYer(c,u.x,u.z,u.arac?u.arac.yaw:c.yaw,c.T?9:5.5);if(y)return aracKoy(c,y);leave(true);const q=free(u.x+1.6,u.z+1.2,.6);tp(q[0],q[1],Math.atan2(-(u.x-q[0]),-(u.z-q[1])))})}
function arabaCagir(){// kendi araban: hikâyede de odada da ilk araç
  const c=cars[0];if(!c||pl.car==c)return;if(mode){toast('Önce işini bitir, sonra çağır.');return}if(c.uz){toast(c.uz.ad+' arabanı kullanıyor, bırakınca çağırırsın.');return}
  const kor=(t=0)=>snd.korna(kornaTip(c),.14,.7,t);if(Math.hypot(c.x-pl.x,c.z-pl.z)<7&&Math.abs(c.y-pl.y)<3){kor();toast('Araban zaten yanında.');return}
  const ev=evBahce(pl.x,pl.z),q=evYeri(c);if(ev&&Math.hypot(c.x-q[0],c.z-q[1])<8){kor();toast('Araban zaten evin önünde.');return}
  const y=ev?bosYer(c,...q):bosYer(c,pl.x,pl.z,pl.yaw+Math.PI/2,3.6,pl.yaw);if(!y){toast('Buraya araba sığmıyor, biraz açıklığa çık.');return}aracKoy(c,y);kor(0);kor(.24);toast(ev?'Araban evin önüne geldi.':'Araban geldi.')}
