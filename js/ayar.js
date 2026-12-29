// Mola menüsü, ayarlar ve ilerlemenin korunması.
'use strict';
const YEDEK='yenikoy1-yedek',SAATLER=[['Gün doğumu',5.6,7.4],['Sabah',8.5,8.5],['Öğle',12.5,12.5],['Gün batımı',19.4,16.6],['Gece',22.5,22.5]];
const saatSec=i=>{S.t=SAATLER[i][S.winter?2:1]},saatNo=()=>{let b=0,e=99;SAATLER.forEach((q,i)=>{let f=Math.abs(q[S.winter?2:1]-S.t);f=Math.min(f,24-f);if(f<e){e=f;b=i}});return e<.6?b:-1};
function timeMenu(t='Saat kaç olsun?',cb){menu(t,SAATLER.map((q,i)=>({l:q[0],f:()=>fade(()=>{saatSec(i);cb&&cb()})})))}
function pause(){
  const kal=[['Otomatik',-1],['En hafif',0],['Hafif',1],['Orta',2],['Yüksek',3]],yd=yedekOku();
  menu('Mola',[
    {l:'Devam et',cls:'ana'},
    {l:ODA?'Odadan çık, ana menüye dön':'Ana menüye dön',keep:1,f:anaMenu},
    {g:'Ulaşım'},
    ...(ODA&&HK.on?[]:[{l:(KOY?'Evin önüne dön':'Yolun başına dön')+(surdugum()?', '+(surdugum().kind=='araba'?'arabayla':surdugum().name.toLocaleLowerCase('tr')+' ile'):''),f:eveDon}]),// hikâyeli odada ışınlanma yok
    ...(pl.car!=cars[0]?[{l:'Arabamı yanıma çağır',f:arabaCagir}]:[]),
    ...(ODA?[{g:(HK.on?'Hikâyeli oda ':'Oda ')+ODA},...onMenu()]:[]),
    {g:'Zaman'+(ODA?' (odadaki herkes için)':'')},
    {seg:[['Yaz',0],['Kış',1]],ad:'Mevsim',v:()=>S.winter?1:0,f:v=>{if(!!v!=S.winter)setSeason(!!v)}},
    {seg:SAATLER.map((q,i)=>[q[0],i]),ad:'Saat',v:saatNo,f:saatSec},
    {g:'Ses ve kontrol'},
    {l:'Ses',range:[0,1],v:opt.ses,f:v=>{opt.ses=v;if(mg)mg.gain.value=v;radSes()}},
    {l:touch?'Bakış hassasiyeti':'Fare hassasiyeti',range:[.3,2.5],v:opt.fare,f:v=>opt.fare=v},
    {l:'Kumanda nasıl kullanılır',keep:1,f:kumandaMenu},
    ...hesapKal(),
    {g:'Görüntü'},
    {seg:kal,ad:'Kalite',v:()=>opt.gk??kalNo(),f:v=>{opt.gk=v;auto=1;setG(v<0?gO:v);save()}},
    {t:`${opt.gk<0?'Otomatik seçim: '+KAL[kalNo()].n+'. ':opt.gk===undefined?'Ortada başlar, cihaz zorlanırsa kendiliğinden düşer. ':''}${(gpu.ad||'Ekran kartı okunamadı').slice(0,70)}, saniyede ${Math.round(1/slow)} kare`},
    {g:'Çizim mesafesi'},
    {seg:[['Yakın',.6],['Normal',1],['Uzak',1.6],['Çok uzak',2.5]],ad:'Çizim mesafesi',v:()=>opt.ciz||1,f:v=>{opt.ciz=v;setG(kalNo());save()}},
    {t:'Ağaçlar, ev ayrıntıları ve çimen ne kadar uzağa çizilsin. Oyun kasarsa Yakın seç.'},
    {g:'Oyun'},
    ...(tamVar()&&!ekranUyg()?[{l:tamMi()?'Tam ekrandan çık':'Tam ekran',f:tamEkran}]:[]),
    ...(gorevde()&&traktorUzak()?[{l:'Traktörü eve getir',f:traktorGetir}]:[]),
    ...(ODA?[]:[...(yd?[{l:'Silinen ilerlemeyi geri getir',keep:1,f:geriMenu}]:[]),{l:'Baştan başla…',cls:'sil',keep:1,f:silMenu}])],'mola')}
// ana menüden hikâyeye de online'a da girilir; hikâye çıkarken kaydedilir
function anaMenu(){if(ODA)ONcik();else save();noSave=true;$('kar').style.opacity=1;location.href=location.pathname}
/* ---------- baştan başlama: basılı tutmadan silmez, silineni yedekler ---------- */
function yedekOku(){try{const y=JSON.parse(localStorage.getItem(YEDEK)||'null');return y&&y.s&&y.s.v==1?y:null}catch(e){return null}}
const ilerleme=s=>`${Q[clamp(s.q|0,0,Q.length-1)][0]}, ${Math.round(s.money||0)} ₺`;
function silMenu(){menu('Baştan başlansın mı?',[
  {t:`Şu anki ilerlemen: ${ilerleme(S)}. Baştan başlarsan görevler en başa döner.`},
  {l:'Vazgeç, oyuna dön',cls:'ana'},
  {l:'Baştan başlamak için 2 saniye basılı tut',cls:'sil',bas:2,f:()=>{try{save();const s=localStorage.getItem('yenikoy1');if(s)localStorage.setItem(YEDEK,JSON.stringify({z:Date.now(),s:JSON.parse(s)}));localStorage.removeItem('yenikoy1')}catch(e){}if(HS.h)HS.h.d=1;noSave=true;location.reload()}},
  {t:'Eski ilerlemen bu tarayıcıda yedeklenir. Fikrini değiştirirsen bu menüden geri getirebilirsin.'}])}
function geriMenu(){const y=yedekOku();if(!y)return pause();menu('Geri getirilsin mi?',[
  {t:`Yedek: ${ilerleme(y.s)} (${new Date(y.z).toLocaleDateString('tr',{day:'numeric',month:'long'})}). Şu anki ilerlemen onun yerine yedeğe alınır: ${ilerleme(S)}.`},
  {l:'Vazgeç',cls:'ana'},
  {l:'Geri getir',f:()=>{try{save();const s=localStorage.getItem('yenikoy1');localStorage.setItem('yenikoy1',JSON.stringify(y.s));if(s)localStorage.setItem(YEDEK,JSON.stringify({z:Date.now(),s:JSON.parse(s)}))}catch(e){}if(HS.h)HS.h.d=1;noSave=true;location.reload()}}])}
