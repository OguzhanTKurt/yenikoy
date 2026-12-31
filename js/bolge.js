// Bölgeler: hangi şehirde olduğumuz, otoban çıkışından başka bölgeye geçiş, varış.
// Her bölge aynı boyda bir haritadır (32 x 18 km). Köyün evi, hikâyesi ve otobüsleri yalnızca Yeniköy'de vardır.
'use strict';
const BLG=new URLSearchParams(location.search),BID=Object.hasOwn(BOLGELER,BLG.get('bolge')||'')?BLG.get('bolge'):'yenikoy',BOLGE=BOLGELER[BID],KOY=BID=='yenikoy',GELDI=BLG.has('gel'),OTOGEL=BLG.get('gel')=='oto';
const YEREL=/^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.host),KAYIT=KOY?'yenikoy1':'yenikoy1-'+BID;
let CIKIS=null,koyYok=false;// koyYok: köye özgü şeyler kurulurken çarpışma kutusu eklenmesin
const hedefler=()=>Object.keys(BOLGELER).filter(k=>k!=BID&&(BOLGELER[k].hazir||YEREL)&&!(BOLGELER[k].agir&&touch));
function bolgeHazir(){const c=BOLGE.cikis||W.cikis;CIKIS=c&&{x:c[0],z:c[1],r:c[2]};if(!KOY){const[x,z,r]=basla();GY=[x+Math.cos(r)*9,z-Math.sin(r)*9]}}
const basla=()=>!GELDI&&BOLGE.basla?BOLGE.basla:CIKIS?[CIKIS.x+Math.sin(CIKIS.r)*45-Math.cos(CIKIS.r)*(BOLGE.gir||0),CIKIS.z+Math.cos(CIKIS.r)*45+Math.sin(CIKIS.r)*(BOLGE.gir||0),wrap(CIKIS.r+Math.PI)]:[0,0,0];// başlangıç noktası veya çıkışın içerisi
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
function cikisTeklif(){const c=surdugum();return c&&!c.uz&&c.kind!='bisiklet'&&cikisUzak()<60&&hedefler().length?{l:'Şehirlerarası yola çık',f:yolMenu}:null}
function yolMenu(){const c=surdugum();if(c){c.v=0}menu('Nereye?',[...(ODA?[{t:'Odadakiler de aynı çıkıştan gelirse orada yine buluşursunuz.'}]:[]),...hedefler().map(k=>{const km=kmArasi(BOLGE.yer,BOLGELER[k].yer),fi=c?benzin(c,k):0;return{l:`${BOLGELER[k].ad} · ${km} km · benzin ${fi} ₺`,f:()=>{const eksik=benzinOde(fi);snd.coin();yolaCik(k,'arac',`${km} km · benzin ${fi} ₺`+(eksik?' · paran yetmedi, kalanı veresiye':', yolun açık olsun'))}}}),{l:'Vazgeç'}])}
function odaKod(k){// aynı odadan aynı bölgeye gidenler aynı odaya düşsün
  const ev=(BLG.get('ev')||ODA).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);return k=='yenikoy'?ev:ev.slice(0,6)+BOLGELER[k].kod}
function yolaCik(k,tip='arac',alt=''){
  const h=BOLGELER[k],q=new URLSearchParams();if(k!='yenikoy')q.set('bolge',k);if(ODA){q.set('oda',odaKod(k));if(k!='yenikoy')q.set('ev',odaKod('yenikoy'));hkSakla();try{sessionStorage.setItem('yenikoy-cuzdan',JSON.stringify([odaKod('yenikoy'),S.money]))}catch(e){}}q.set('gel',tip=='otobus'?'oto':'1');
  if(!ODA&&!noSave){S.cars=cars.map(c=>c.T?[c.x,c.z,c.yaw,c.T.yaw]:[c.x,c.z,c.yaw]);save()}noSave=true;busy=true;const y=$('yolk');y.querySelector('b').textContent=h.ad;y.querySelector('span').textContent=alt||`${kmArasi(BOLGE.yer,h.yer)} km, yolun açık olsun`;show('yolk',1);
  if(ODA)ONcik();setTimeout(()=>{location.href=location.pathname+'?'+q},2200)}
const bolgeAdres=()=>KOY?'':'bolge='+BID+'&';// online linklerine eklenir
/* ---------- varış ve kurulum ---------- */
function vardin(){// otobüsle geldiyse otogarda yaya, araçla geldiyse yolun başında
  if(ODA&&(GELDI||!KOY))try{const v=JSON.parse(sessionStorage.getItem('yenikoy-cuzdan')||'null');if(v&&v[0]==odaKod('yenikoy')&&Number.isFinite(v[1])&&v[1]>=0){S.money=v[1]+(HK.pay||0);hkSakla()}}catch(e){}// odadaki cüzdan yolculukta seninle gelir
  if(OTOGEL){if(pl.car)leave(true);const d=DUR[0],p=d?free(d.sx,d.sz,1.2):basla();tp(p[0],p[1],d&&d.bus?d.bus.r:0);history.replaceState(null,'',location.pathname+(BLG.delete('gel'),String(BLG)?'?'+BLG:''));toast(BOLGE.otogar?BOLGE.otogar.ad:BOLGE.ad,'',4500);return}
  const c=cars[0],[x,z,r]=ODA?siraYer(Math.max(0,ON.slot)):basla();aracKoy(c,[x,z,r]);if(pl.car!=c){if(pl.car)leave(true);enter(c)}history.replaceState(null,'',location.pathname+(BLG.delete('gel'),String(BLG)?'?'+BLG:''));toast(BOLGE.ad,'',4500)}
async function ekYukle(){if(!BOLGE.ek)return;await new Promise(r=>{const s=document.createElement('script');s.src=BOLGE.ek;s.onload=r;s.onerror=()=>{console.error('Bölge scripti yüklenemedi: '+BOLGE.ek);r()};document.head.append(s)});try{await window.bolgeKur?.()}catch(e){console.error('Bölge scripti hata verdi',e)}}
function koyuGizle(n){// Yeniköy dışında: köye özgü kurulanları sahneden çıkar, araçları yola koy
  const kal=new Set(cars.map(c=>c.g));for(const T of TREY)kal.add(T.g);for(const o of scene.children.slice(n))if(!kal.has(o))scene.remove(o);
  solids.length=floors.length=IT.length=npcs.length=anim.length=0;
  if(KAV.tick)anim.push(KAV.tick);if(window.OTOYOL&&OTOYOL.tick)anim.push(OTOYOL.tick);if(window.TRAM&&TRAM.anim)anim.push(TRAM.anim);
  const[x,z,r]=basla();cars.forEach((c,i)=>{const y=bosYer(c,...(i?[x-Math.sin(r)*(22+i*16)+Math.cos(r)*10,z-Math.cos(r)*(22+i*16)-Math.sin(r)*10]:[x,z]),r,i?1:0);if(y)aracKoy(c,y)})}
if(!KOY){document.title=BOLGE.ad+': Açık Dünya';document.querySelector('#ac h1').textContent=BOLGE.ad.toLocaleUpperCase('tr');document.querySelector('#ac .tab p').textContent=BOLGE.alt;$('ozet').textContent=OTOGEL&&BOLGE.otogar?BOLGE.otogar.ad+'\'na geldin. Dönüş otobüsü de aynı duraktan kalkar.':GELDI?'Yeniköy\'den geldiğin yolun ucundasın. Geri dönmek için otoban çıkışına sür.':BOLGE.ad+' birebir ölçekte: 32 × 18 km, şehir merkezi, tramvay hattı, sanayi ve çevre köyler. Başka bölgeye geçmek için otoban çıkışına sür.'}
/* ---------- yerel deneme: ?test ---------- */
if(YEREL&&BLG.has('test')){window.TEST={hata:[]};const ek=m=>TEST.hata.push(String(m).slice(0,300));addEventListener('error',e=>ek(e.message?e.message+' ('+(e.filename||'').split('/').slice(-2).join('/').split('?')[0]+':'+e.lineno+')':'Dosya yüklenemedi: '+(e.target.src||e.target.href||'')),true);addEventListener('unhandledrejection',e=>ek(e.reason&&e.reason.message||e.reason));const ce=console.error;console.error=(...a)=>{ek(a.map(x=>x&&x.message||x).join(' '));ce(...a)};
  addEventListener('DOMContentLoaded',()=>document.head.append(Object.assign(document.createElement('script'),{src:'js/test.js'})))}
