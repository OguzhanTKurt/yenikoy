// Bölgeler: hangi şehirde olduğumuz, otoban çıkışından başka bölgeye geçiş, varış.
// Bölge haritaları 32 x 18 km'dir; güneye uzatılanlar (liste.js: guney) daha uzundur. Köyün evi, hikâyesi ve otobüsleri yalnızca Yeniköy'de vardır.
'use strict';
// Ağır bölge (agir) telefonda: belleği 3 GB altı bildiren cihazda kapalı kalır
const TELEFON=matchMedia('(pointer:coarse)').matches,AZ_BELLEK=TELEFON&&navigator.deviceMemory<3,kapali=k=>!!BOLGELER[k].agir&&AZ_BELLEK;
if(!location.search)try{const k=localStorage.getItem('yenikoy-son');if(k&&k!='yenikoy'&&Object.hasOwn(BOLGELER,k)&&BOLGELER[k].hazir&&!kapali(k))location.replace(location.pathname+'?bolge='+k)}catch(e){}
const BLG=new URLSearchParams(location.search),BID=Object.hasOwn(BOLGELER,BLG.get('bolge')||'')?BLG.get('bolge'):'yenikoy',BOLGE=BOLGELER[BID],KOY=BID=='yenikoy',GELDI=BLG.has('gel'),OTOGEL=BLG.get('gel')=='oto';
const YEREL=/^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.host),KAYIT=KOY?'yenikoy1':'yenikoy1-'+BID;
/* ---------- açılış nöbeti: sayfa ağır bölgeyi yüklerken çökerse sonraki açılış Yeniköy'e döner ---------- */
// işaret açılışta konur; oyun 20 sn çalışınca ya da sayfadan normal çıkılınca silinir. Duruyorsa ve onu koyan sayfa yaşamıyorsa çökmüş demektir.
// yaşadığı, tarayıcı kilidinden anlaşılır: sayfa çökünce ya da tarayıcı kapanınca kilit kendiliğinden düşer. İkinci sekme çökme sayılmaz.
let nobette=false,kilitBirak=null;// nobette: işareti bu sayfa koydu, yalnız o siler
const ACILIS='yenikoy-acilis',ACILAMADI='yenikoy-acilamadi';
const acilisSil=()=>{if(nobette)try{localStorage.removeItem(ACILIS)}catch(e){}kilitBirak?.()};
async function acilisNobeti(){// true: Yeniköy'e dönülüyor, yükleme yapılmasın
  if(!(BOLGE.agir&&TELEFON&&!AZ_BELLEK))return false;
  const ad=ACILIS+'-'+BID,L=navigator.locks;let yasayan=false;
  try{yasayan=!!L&&(await L.query()).held.some(k=>k.name==ad)}catch(e){}
  try{
    if(localStorage.getItem(ACILIS)==BID&&!yasayan){localStorage.removeItem(ACILIS);localStorage.setItem('yenikoy-son','yenikoy');sessionStorage.setItem(ACILAMADI,BID);
      const oda=(BLG.get('oda')||'').toUpperCase().replace(/[^A-Z0-9]/g,''),ev=(BLG.get('ev')||oda).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
      location.replace(location.pathname+(ev?'?oda='+ev+'&gel=1':''));return true}
    if(L)await new Promise(ok=>L.request(ad,{mode:'shared'},()=>new Promise(r=>{kilitBirak=r;ok()})).catch(ok));// kilit alınmadan işaret konmaz
    localStorage.setItem(ACILIS,BID);nobette=true;addEventListener('pagehide',acilisSil)
  }catch(e){}
  return false}
function acilisUyari(){// Yeniköy'e düşüldüyse bilgi ver, istenirse bir kez daha denensin
  let k=null;try{k=sessionStorage.getItem(ACILAMADI);sessionStorage.removeItem(ACILAMADI)}catch(e){}
  if(!KOY||!k||!Object.hasOwn(BOLGELER,k))return;
  const p=$('uy'),b=document.createElement('button');b.type='button';b.id='tekrar';b.textContent='Yine de dene';b.style.cssText='display:block;margin-top:8px';
  b.onclick=()=>{const q=new URLSearchParams({bolge:k});if(ODA){q.set('oda',odaKod(k));q.set('ev',odaKod('yenikoy'))}location.href=location.pathname+'?'+q};
  p.textContent=BOLGELER[k].ad+' bu telefonda açılamadı, Yeniköy\'desin. '+p.textContent;p.append(b);show('uy',1)}
let CIKIS=null,GISE=null,koyYok=false,cikisKilit=false;// koyYok: köye özgü şeyler kurulurken çarpışma kutusu eklenmesin
const hedefler=()=>Object.keys(BOLGELER).filter(k=>k!=BID&&(BOLGELER[k].hazir||YEREL)&&!kapali(k));
function bolgeHazir(){const c=BOLGE.cikis||W.cikis,g=BOLGE.gise;CIKIS=c&&{x:c[0],z:c[1],r:c[2]};GISE=g&&{x:g[0],z:g[1],r:g[2]};if(!KOY){const[x,z,r]=basla();GY=[x+Math.cos(r)*9,z-Math.sin(r)*9]}}
const basla=()=>GELDI&&BOLGE.varis?BOLGE.varis:!GELDI&&BOLGE.basla?BOLGE.basla:CIKIS?[CIKIS.x+Math.sin(CIKIS.r)*45-Math.cos(CIKIS.r)*(BOLGE.gir||0),CIKIS.z+Math.cos(CIKIS.r)*45+Math.sin(CIKIS.r)*(BOLGE.gir||0),wrap(CIKIS.r+Math.PI)]:[0,0,0];// başlangıç noktası veya çıkışın içerisi
const siraYer=n=>{const[x,z,r]=basla();return[x-Math.sin(r)*9*n+Math.cos(r)*2,z-Math.cos(r)*9*n-Math.sin(r)*2,r]};
const kmArasi=(a,b)=>{const k=Math.PI/180,p=a[0]*k,q=b[0]*k,h=Math.sin((q-p)/2)**2+Math.cos(p)*Math.cos(q)*Math.sin((b[1]-a[1])*k/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h))*1.28/10)*10};// yol payıyla
/* ---------- çıkış, bilet ve benzin ---------- */
const biletFiyat=k=>Math.round(kmArasi(BOLGE.yer,BOLGELER[k].yer)*.35/10)*10;
function benzin(c,k){
  const km=kmArasi(BOLGE.yer,BOLGELER[k].yer);
  let lt=c.iki?3.5:c.mot&&c.mot.hib?4.5:c.kind=='traktor'||c.kind=='tir'?25:5+(ARB[c.tip]?.bg||90)/40;
  if(c.mod)lt*=1.4;
  return Math.round(lt*km/100*8/10)*10;
}
function benzinOde(fi){const eksik=S.money<fi;S.money=Math.max(0,S.money-fi);return eksik}
const cikisUzak=()=>CIKIS?Math.hypot(pl.x-CIKIS.x,pl.z-CIKIS.z):1e9;
function cikisYavas(c,d){// harita ucuna yaklaşırken yavaşlat, durunca menüyü bir kez aç
  if(!CIKIS)return;
  const ox=-Math.sin(CIKIS.r),oz=-Math.cos(CIKIS.r),dx=CIKIS.x-c.x,dz=CIKIS.z-c.z,u=dx*ox+dz*oz,yan=Math.abs(dx*oz-dz*ox),dot=Math.cos(c.yaw-CIKIS.r);
  if(cikisKilit&&(Math.hypot(dx,dz)>120||dot<=0))cikisKilit=false;
  if(dot>.3&&u<700&&yan<60+Math.max(0,u)*.35){
    if(c.v>0){const r=roadAt(c.x,c.z,c.y);if(r&&r[5]==0){const s=Math.max(0,u-8);c.v=Math.min(c.v,Math.sqrt(2*8*s))}}
    if(!cikisKilit&&u<30&&c.v>=0&&c.v<5&&!mode&&!busy&&$('men').classList.contains('hid')&&cikisTeklif()){cikisKilit=true;yolMenu()}
  }
}
function cikisTeklif(){const c=surdugum();if(!c||c.uz||c.kind=='bisiklet'||!hedefler().length)return null;const g=GISE&&Math.hypot(c.x-GISE.x,c.z-GISE.z)<45&&Math.cos(c.yaw-GISE.r)>.3;return cikisUzak()<60||g?{l:'Şehirlerarası yola çık',f:yolMenu}:null}
function yolMenu(){const c=surdugum();if(c){c.v=0}menu('Nereye?',[...(ODA?[{t:'Odadakiler de aynı çıkıştan gelirse orada yine buluşursunuz.'}]:[]),...hedefler().map(k=>{const km=kmArasi(BOLGE.yer,BOLGELER[k].yer),fi=c?benzin(c,k):0;return{l:`${BOLGELER[k].ad} · ${km} km · benzin ${fi} ₺`,f:()=>{const eksik=benzinOde(fi);snd.coin();yolaCik(k,'arac',`${km} km · benzin ${fi} ₺`+(eksik?' · paran yetmedi, kalanı veresiye':', yolun açık olsun'))}}}),{l:'Vazgeç'}])}
function odaKod(k){// aynı odadan aynı bölgeye gidenler aynı odaya düşsün
  const ev=(BLG.get('ev')||ODA).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);return k=='yenikoy'?ev:ev.slice(0,6)+BOLGELER[k].kod}
function yolaCik(k,tip='arac',alt=''){
  const h=BOLGELER[k],q=new URLSearchParams();if(k!='yenikoy')q.set('bolge',k);if(ODA){q.set('oda',odaKod(k));if(k!='yenikoy')q.set('ev',odaKod('yenikoy'));hkSakla();try{sessionStorage.setItem('yenikoy-cuzdan',JSON.stringify([odaKod('yenikoy'),S.money]))}catch(e){}}q.set('gel',tip=='otobus'?'oto':'1');
  if(tip=='arac'){const i=cars.indexOf(surdugum());try{sessionStorage.setItem('yenikoy-arac',String(i>=0&&i<4?i:0))}catch(e){}}
  if(!ODA&&!noSave){S.cars=cars.map(c=>c.T?[c.x,c.z,c.yaw,c.T.yaw]:[c.x,c.z,c.yaw]);if(!KOY)S.koyde=cars.map((c,i)=>c.koyde?i:-1).filter(i=>i>=0);save()}noSave=true;busy=true;const y=$('yolk');y.querySelector('b').textContent=h.ad;y.querySelector('span').textContent=alt||`${kmArasi(BOLGE.yer,h.yer)} km, yolun açık olsun`;show('yolk',1);
  if(ODA)ONcik();setTimeout(()=>{location.href=location.pathname+'?'+q},2200)}
const bolgeAdres=()=>KOY?'':'bolge='+BID+'&';// online linklerine eklenir
function aracGizle(c,i=cars.indexOf(c)){c.koyde=1;c.g.visible=false;if(c.T)c.T.g.visible=false;c.x=X0+80+(i>=0?i:0)*25;c.z=Z0+80;c.v=c.st=c.kx=c.kz=c.kw=0;place(c,0)}
/* ---------- varış ve kurulum ---------- */
function vardin(){// otobüsle geldiyse otogarda yaya, araçla geldiyse yolun başında
  if(ODA&&(GELDI||!KOY))try{const v=JSON.parse(sessionStorage.getItem('yenikoy-cuzdan')||'null');if(v&&v[0]==odaKod('yenikoy')&&Number.isFinite(v[1])&&v[1]>=0){S.money=v[1]+(HK.pay||0);hkSakla()}}catch(e){}// odadaki cüzdan yolculukta seninle gelir
  let ai=0;try{const v=sessionStorage.getItem('yenikoy-arac');sessionStorage.removeItem('yenikoy-arac');const n=parseInt(v,10);if(n>=0&&n<4&&cars[n])ai=n}catch(e){}
  if(OTOGEL){if(pl.car)leave(true);const d=DUR[0],p=d?free(d.sx,d.sz,1.2):basla();tp(p[0],p[1],d&&d.bus?d.bus.r:0);history.replaceState(null,'',location.pathname+(BLG.delete('gel'),String(BLG)?'?'+BLG:''));toast(BOLGE.otogar?BOLGE.otogar.ad:BOLGE.ad,'',4500);return}
  const c=cars[ai],[x,z,r]=ODA?siraYer(Math.max(0,ON.slot)):basla();aracKoy(c,[x,z,r]);if(pl.car!=c){if(pl.car)leave(true);enter(c)}history.replaceState(null,'',location.pathname+(BLG.delete('gel'),String(BLG)?'?'+BLG:''));toast(BOLGE.ad,'',4500)}
async function ekYukle(){if(!BOLGE.ek)return;await new Promise(r=>{const s=document.createElement('script');s.src=BOLGE.ek;s.onload=r;s.onerror=()=>{console.error('Bölge scripti yüklenemedi: '+BOLGE.ek);r()};document.head.append(s)});try{await window.bolgeKur?.()}catch(e){console.error('Bölge scripti hata verdi',e)}}
function koyuGizle(n){// Yeniköy dışında: köye özgü kurulanları sahneden çıkar, araçları yerleştir
  const kal=new Set(cars.map(c=>c.g));for(const T of TREY)kal.add(T.g);for(const o of scene.children.slice(n))if(!kal.has(o))scene.remove(o);
  solids.length=floors.length=IT.length=npcs.length=anim.length=0;
  if(KAV.tick)anim.push(KAV.tick);if(window.OTOYOL&&OTOYOL.tick)anim.push(OTOYOL.tick);if(window.TRAM&&TRAM.anim)anim.push(TRAM.anim);
  if(!ODA&&!GELDI&&S.cars){const ky=new Set(Array.isArray(S.koyde)?S.koyde:[1,2,3]);cars.forEach((c,i)=>{const a=S.cars[i];if(ky.has(i)||!a)aracGizle(c,i);else{aracKoy(c,[a[0],a[1],a[2]]);if(c.T&&isFinite(a[3])){c.T.yaw=a[3];place(c,0)}}});return}
  cars.forEach((c,i)=>aracGizle(c,i))}
if(!KOY){let devam=false;if(!BLG.has('oda')&&!GELDI)try{const o=JSON.parse(localStorage.getItem(KAYIT)||'null');devam=!!(o&&o.v==1&&o.p)}catch(e){}
  document.title=BOLGE.ad+': Açık Dünya';document.querySelector('#ac h1').textContent=BOLGE.ad.toLocaleUpperCase('tr');document.querySelector('#ac .tab p').textContent=BOLGE.alt;$('ozet').textContent=OTOGEL&&BOLGE.otogar?BOLGE.otogar.ad+'\'na geldin. Dönüş otobüsü de aynı duraktan kalkar.':GELDI?(BOLGE.varis?'Kandıra Gişeleri\'ndesin, şehir merkezi 4 km. Geri dönmek için gişelerden otobana çık.':'Yeniköy\'den geldiğin yolun ucundasın. Geri dönmek için otoban çıkışına sür.'):devam?BOLGE.ad+'\'de kaldığın yerden devam ediyorsun.':BOLGE.ad+' birebir ölçekte: 32 × 18 km, şehir merkezi, tramvay hattı, sanayi ve çevre köyler. Başka bölgeye geçmek için otoban çıkışına sür.'}
/* ---------- yerel deneme: ?test ---------- */
if(YEREL&&BLG.has('test')){window.TEST={hata:[]};const ek=m=>TEST.hata.push(String(m).slice(0,300));addEventListener('error',e=>ek(e.message?e.message+' ('+(e.filename||'').split('/').slice(-2).join('/').split('?')[0]+':'+e.lineno+')':'Dosya yüklenemedi: '+(e.target.src||e.target.href||'')),true);addEventListener('unhandledrejection',e=>ek(e.reason&&e.reason.message||e.reason));const ce=console.error;console.error=(...a)=>{ek(a.map(x=>x&&x.message||x).join(' '));ce(...a)};
  addEventListener('DOMContentLoaded',()=>document.head.append(Object.assign(document.createElement('script'),{src:'js/test.js'})))}
