// Aracı bir yere koyma ve sıkışanı kurtarma. Oyunda ışınlanma yok: araç bırakıldığı yerde kalır, yanına yürünür.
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
function bosYer(c,x,z,yaw){// kayıtlı yer doluysa (x,z) çevresinde aracın sığdığı en yakın yer; önce ana yolun dışı
  const kac=[...(pl.car?[]:[pl]),...(ODA?[...ON.p.values()].filter(u=>!u.arac&&u.y>-900):[])];if(sigar(c,x,z,yaw,kac))return[x,z,yaw];
  for(const son of[24,110])for(let r=2.5;r<son;r+=r<14?1.3:4){const n=Math.max(10,Math.round(r*1.3));for(let i=0;i<n;i++){const a=(i%2?1:-1)*Math.ceil(i/2)/n*TAU,X=x-Math.sin(a)*r,Z=z-Math.cos(a)*r;if(insideB(X,Z)||lakeAt(X,Z)||dereAt(X,Z))continue;const q=roadAt(X,Z);if(q&&q[5]<4&&son==24)continue;
    const y=q?Math.atan2(-(q[2]-q[0]),-(q[3]-q[1])):yaw;for(const w of q?[y,y+Math.PI]:[y,y+Math.PI/2,y+.8,y-.8])if(sigar(c,X,Z,w,kac))return[X,Z,wrap(w)]}}
  return null}
function aracKoy(c,[x,z,yaw],rf){// şehirde viyadük varsa altına değil üstüne; rf verilirse o kotta tut
  c.koyde=0;c.g.visible=true;if(c.T)c.T.g.visible=true;c.x=x;c.z=z;c.yaw=yaw;c.v=c.st=c.kx=c.kz=c.kw=0;if(c.T)c.T.yaw=yaw;if(isFinite(rf))c.y=groundT(x,z,rf);else if(!KOY)c.y=groundT(x,z);place(c,0);c.itB=T0;if(ODA)c.ts=saat();if(pl.car==c){pl.x=x;pl.z=z;pl.y=c.y;pl.cy=0;cyaw=yaw;updTrees(x,z,1)}}
/* ---------- sıkışan aracı ya da oyuncuyu kurtarma ---------- */
// Yalnız gerçekten sıkışmışken menüde çıkar, birkaç saniye sürer, en yakın boş yere koyar; yol almaya yaramaz.
const KURTAR={arac:-1e9,yaya:-1e9,is:0},KBEK=60,KSURE=3500;// ms cinsinden son kullanım; KBEK saniye
function derinSu(x,z,y){if(tunIc(x,z,y))return false;const h=groundT(x,z,y),lk=lakeAt(x,z),dr=dereAt(x,z);return!!(lk&&h<lk-.5||dr&&dr.su-h>.6)}
function onuKapali(c,yon){// araç bu yöne (1 ileri, -1 geri) 1,2 m gidemiyor mu
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw),x=c.x-s*1.2*yon,z=c.z-k*1.2*yon;
  for(const o of[-1,1]){const p={x:x-s*c.L*.33*o,z:z-k*c.L*.33*o},x0=p.x,z0=p.z;pushOut(p,c.Wd*.5,c.y);treePush(p,c.Wd*.4,c.y);solidPush(p,c.Wd*.45,c.y,1.4);if(Math.hypot(p.x-x0,p.z-z0)>.12||derinSu(x0,z0,c.y))return true}
  const g={x,z,yaw:c.yaw,w:c.Wd/2-.1,l:c.L/2-.1};for(const o of cars)if(o!=c&&!o.koyde&&Math.abs(o.y-c.y)<2.5&&kutuKes(g,kutu(o)))return true;
  return(groundT(x,z,c.y)-groundT(c.x,c.z,c.y))/1.2>.45}// çıkamayacağı yokuş
function aracSikisik(c){
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw),y=c.y,g=(u,v)=>groundT(c.x+k*u-s*v,c.z-s*u-k*v,y);
  for(const v of[0,c.L*.25,-c.L*.25])if(insideB(c.x-s*v,c.z-k*v,y+.5))return true;// yapının içinde
  if(derinSu(c.x,c.z,y)||evBahce(c.x,c.z))return true;
  if(!tunIc(c.x,c.z,y)&&(Math.abs(g(0,c.wb/2)-g(0,-c.wb/2))/c.wb>.8||Math.abs(g(c.Wd*.4,0)-g(-c.Wd*.4,0))/(c.Wd*.8)>.7))return true;// uçurum gibi yamaç
  return onuKapali(c,1)&&onuKapali(c,-1)}
function aracSigar(c,x,z,yaw,y){// kurtarmada konacak yer: yapı, su, ağaç, dik yer, araç ve insan yok
  const kac=[pl,...(ODA?[...ON.p.values()].filter(u=>u.y>-900):[])].filter(q=>q!=pl||!pl.car),tn=tunIc(x,z,y);
  for(const b of govdeler(c,x,z,yaw)){const s=Math.sin(yaw),k=Math.cos(yaw),nl=Math.ceil(b.l*2/1.1);let en=1e9,ek=-1e9;
    for(let i=0;i<=nl;i++)for(const j of[-1,0,1]){const v=-b.l-.2+i/nl*(b.l+.2)*2,w=(b.w+.2)*j,X=b.x+s*v+k*w,Z=b.z+k*v-s*w,h=groundT(X,Z,y),p={x:X,z:Z};
      if(insideB(X,Z,h+.5)||pushOut(p,.05,h)||treePush(p,.25,h)||solidPush(p,.25,h)||derinSu(X,Z,h)||evBahce(X,Z))return false;en=Math.min(en,h);ek=Math.max(ek,h)}
    if(!tn&&ek-en>.4+.1*b.l*2)return false;
    const g={...b,w:b.w+.2,l:b.l+.3};for(const o of cars)if(o!=c&&!o.koyde&&Math.abs(o.y-y)<2.5&&kutuKes(g,kutu(o)))return false;for(const T of TREY)if(T!=c.T&&T.g.visible&&kutuKes(g,treyKutu(T)))return false;
    for(const q of kac){const dx=q.x-b.x,dz=q.z-b.z;if(Math.abs(dx*k-dz*s)<b.w+.5&&Math.abs(dx*s+dz*k)<b.l+.5)return false}}
  return true}
function kurtarYeri(c){// en çok 12 m; sudaysa kıyı 12 m'den uzak olabilir
  const y=c.y;for(let r=1;r<=(derinSu(c.x,c.z,y)?60:12);r+=1){const n=Math.max(12,Math.round(r*3));for(let i=0;i<n;i++){const a=c.yaw+(i%2?1:-1)*Math.ceil(i/2)/n*TAU,X=c.x+Math.sin(a)*r,Z=c.z+Math.cos(a)*r,ry=Math.abs(groundT(X,Z,y)-y)<4?y:groundT(X,Z);
    for(const w of[c.yaw,c.yaw+Math.PI,c.yaw+Math.PI/2,c.yaw-Math.PI/2])if(aracSigar(c,X,Z,w,ry)&&!aracSikisik({...c,x:X,z:Z,yaw:w,y:groundT(X,Z,ry)}))return[[X,Z,wrap(w)],ry]}}
  return null}
const aracBasinda=c=>!!c.uz||ODA&&[...ON.p.values()].some(u=>u.arac==c||u.y>-900&&Math.hypot(u.x-c.x,u.z-c.z)<6);
function kurtarAday(){// sürdüğüm ya da 6 m içindeki kendi aracım (başkasınınki değil), sıkışmışsa
  if(mode||pl.yolcu)return null;const L=pl.car?[pl.car]:cars.filter(c=>Math.hypot(c.x-pl.x,c.z-pl.z)<6&&Math.abs(c.y-pl.y)<5);
  return L.find(c=>!c.sah&&!c.koyde&&Math.abs(c.v)<1&&!aracBasinda(c)&&aracSikisik(c))||null}
function yayaKapali(x,z,y){// sekiz yönde de adım atılamıyor ya da bir yapının içinde
  if(!inHouse()&&!(window.KOSTU&&KOSTU.ic)&&insideB(x,z,y+.5))return true;
  for(let i=0;i<8;i++){const p={x:x+Math.sin(i/8*TAU)*.8,z:z+Math.cos(i/8*TAU)*.8},x0=p.x,z0=p.z;pushOut(p,.32,y);treePush(p,.25,y);solidPush(p,.28,y);
    if(Math.hypot(p.x-x0,p.z-z0)<.4&&!cars.some(o=>!o.koyde&&Math.abs(o.y-y)<2&&kutuKes({x:p.x,z:p.z,yaw:0,w:.25,l:.25},kutu(o))))return false}
  return true}
const yayaSikisik=()=>!pl.car&&!pl.sit&&!mode&&yayaKapali(pl.x,pl.z,pl.y);
function yayaYeri(){for(let r=.8;r<=5;r+=.4){const n=Math.round(r*8);for(let i=0;i<n;i++){const a=i/n*TAU,x=pl.x+Math.sin(a)*r,z=pl.z+Math.cos(a)*r,y=groundP(x,z,pl.y),p={x,z};
    if(!yayaEngel(x,y,z)&&!derinSu(x,z,y)&&!pushOut(p,.32,y)&&!treePush(p,.25,y)&&!solidPush(p,.28,y)&&!yayaKapali(x,z,y))return[x,z]}}return null}
function kurtarBaslat(tur,c){
  if(KURTAR.is)return;const kalan=Math.ceil(KBEK-(performance.now()-KURTAR[tur])/1000);if(kalan>0){toast(`Az önce kurtarıldın, ${kalan} sn bekle.`);return}
  const o=c||pl,x=o.x,z=o.z;toast(c?'Aracı itip çekiyorsun, kıpırdama.':'Kendini kurtarmaya çalışıyorsun, kıpırdama.','n',KSURE);
  KURTAR.is=setTimeout(()=>{KURTAR.is=0;
    if(Math.hypot(o.x-x,o.z-z)>2||mode||(c?Math.abs(c.v)>1||aracBasinda(c)||!aracSikisik(c):!yayaSikisik())){toast('Kurtarma yarıda kaldı.');return}
    const q=c?kurtarYeri(c):yayaYeri();if(!q){toast('Yakında boş yer yok.');return}
    KURTAR[tur]=performance.now();fade(()=>{if(c)aracKoy(c,q[0],q[1]);else{tp(q[0],q[1]);pl.y=groundP(q[0],q[1],pl.y+.5);pl.vx=pl.vz=0;me.position.set(pl.x,pl.y,pl.z)}toast('Kurtuldun.')})},KSURE)}
function kurtarMenu(){const c=kurtarAday();return[...(c?[{l:c==pl.car||c.kind=='araba'?'Aracı kurtar':'Aracı kurtar: '+c.name,f:()=>kurtarBaslat('arac',c)}]:[]),...(yayaSikisik()?[{l:'Sıkıştım',f:()=>kurtarBaslat('yaya')}]:[])]}
