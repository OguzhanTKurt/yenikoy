// Giriş ekranı, araba seçimi, telefon kontrolleri ve tam ekran
'use strict';
/* ---------- araba seçimi ---------- */
const GAR={on:true,a:.6,sr:null,acik:!!(GELDI&&ARB[opt.ar]?.sakli)};
function arabaKur(tip,renk){// ilk aracı seçilenle değiştir
  const e=cars[0],c=addCar('araba',e.x,e.z,e.yaw);cars.pop();c.key=e.key;c.ts=e.ts;c.gar=e.gar;scene.remove(e.g);e.g.traverse(o=>{if(o.geometry&&![gBox,gSph,gCyl,gCone,gCyl24].includes(o.geometry))o.geometry.dispose()});cars[0]=c;modKoy(c,modlu(c.tip));place(c,0);return c}
function arabaSec(tip,renk){const n=ARB.length,es=opt.ar||0,yon=tip<es?-1:1;let i=(tip%n+n)%n;for(let k=0;k<n&&ARB[i].sakli&&!GAR.acik;k++)i=(i+yon+n)%n;if(!ARB[es]?.sakli)opt.arE=es;opt.ar=i;if(!ARB[i].sakli)opt.arE=i;opt.rn=renk;arabaKur();arabaYaz();save()}
{// giriş ekranında gizli kelime yazılınca saklı araba açılır
  let yz='',zt=0;const kutu=e=>!!(e&&e.nodeType==1&&(e.isContentEditable||/^(INPUT|TEXTAREA)$/.test(e.tagName)));
  addEventListener('keydown',e=>{if(play||!cars[0]||e.repeat||e.ctrlKey||e.altKey||e.metaKey||kutu(e.target)||kutu(document.activeElement)||!e.key||e.key.length!=1)return;
    const t=performance.now(),h=/^[iIİı]$/.test(e.key)?'i':e.key.toLowerCase();yz=((t-zt>2000?'':yz)+h).slice(-7);zt=t;
    if(yz=='skyline'){yz='';GAR.acik=true;arabaSec(8);if(e.isTrusted)snd.init();if(AC){if(AC.state=='suspended')AC.resume().catch(()=>{});snd.gaz()}}})}
function arabaYaz(){const o=ARB[opt.ar||0],r=opt.rn??o.rk;$('arad').textContent=o.ad;$('arat').textContent=o.tanim;const m=modlu(opt.ar||0),h=MODH[opt.ar||0];$('aro').textContent=`${m?modBg(o):o.bg} bg · ${m?h[0]:o.hiz} km/sa · 0-100 ${String(m?h[1]:o.yuz).replace('.',',')} sn${m?' · modifiyeli':''}`;[...$('renk').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==r))}
// giriş ekranında seçili araba evin önünde yavaşça döner
let GY=[2.9,-6.2];
function garaj(d,t){if(!GAR.on||!cars[0])return false;const c=cars[0],w=innerWidth,h=innerHeight,dik=w<h;if(!c.gar){c.gar=[c.x,c.z,c.yaw,c.koyde];c.g.visible=true}c.x=GY[0];c.z=GY[1];c.v=c.st=0;GAR.a+=d*.32;c.yaw=GAR.a;place(c,0);
  const y=H(GY[0],GY[1]),D=dik?9.8:7.4;cam.position.set(GY[0]-(dik?0:.55)*D*.62,y+(dik?2.5:1.9),GY[1]+D);cam.fov=dik?58:46;cam.updateProjectionMatrix();cam.lookAt(GY[0]-(dik?0:1.5),y+(dik?-.9:.25),GY[1]);pl.x=KOY?0:GY[0];pl.z=KOY?-14:GY[1];followers(d,t);return true}
function garajBit(){GAR.on=false;const c=cars[0];if(c&&c.gar){const ky=c.gar[3];[c.x,c.z,c.yaw]=c.gar;c.gar=null;if(ky)aracGizle(c,0);else place(c,0)}}
function girisKur(){
  RENK.forEach(([ad,k],i)=>{const b=document.createElement('button');b.type='button';b.style.background='#'+k.toString(16).padStart(6,'0');b.title=ad;b.setAttribute('aria-label',ad);b.onclick=()=>arabaSec(opt.ar||0,i);$('renk').append(b)});
  $('arg').onclick=()=>arabaSec((opt.ar||0)-1,opt.rn);$('ari').onclick=()=>arabaSec((opt.ar||0)+1,opt.rn);arabaYaz();show('gar',1);
  if(ODA){show('onl',1);show('ozet',0);$('okod').textContent=ODA;$('oadi').value=opt.ad||'';$('opay').onclick=onPaylas;show('onb',1);$('onb').textContent='Ana menü';$('onb').onclick=()=>{if(KOY)try{localStorage.setItem('yenikoy-son','yenikoy')}catch(e){}location.href=location.pathname+(KOY?'':'?bolge='+BID)};onBak()}else{show('onb',1);$('onb').onclick=onPanel}
}
function girisOnce(){// oyuna girmeden önce: online'da isim gerekir
  if(!ODA)return true;const a=$('oadi').value.trim();if(!a){$('oadi').focus();$('odur').textContent='Önce adını yaz, odadakiler seni tanısın.';return false}opt.ad=a.slice(0,16);opt.oda=ODA;if(HK.on)opt.hoda=ODA;save();return true}
/* ---------- tam ekran ---------- */
const tamEl=()=>document.fullscreenElement||document.webkitFullscreenElement,ekranUyg=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
const tamMi=()=>!!tamEl()||ekranUyg(),tamVar=()=>{const e=document.documentElement;return!!(e.requestFullscreen||e.webkitRequestFullscreen)&&document.fullscreenEnabled!==false};
async function tamEkran(){
  const e=document.documentElement;if(tamEl()){try{screen.orientation?.unlock?.()}catch(x){}await(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
  if(!tamVar()){iosAnlat();return}
  try{await(e.requestFullscreen||e.webkitRequestFullscreen).call(e,{navigationUI:'hide'})}catch(x){toast('Tarayıcı tam ekrana izin vermedi.');return}
  if(touch)try{await screen.orientation.lock('landscape')}catch(x){if(innerWidth<innerHeight)toast('Şimdi telefonu yan çevir.')}
}
function iosAnlat(){menu('Tam ekran',[{t:'iPhone\'da tarayıcı tam ekrana izin vermiyor. Adres çubuğundan kurtulmanın yolu oyunu ana ekrana eklemek:'},{t:'1. Safari\'de Paylaş düğmesine bas.'},{t:'2. "Ana Ekrana Ekle" de.'},{t:'3. Oyunu ana ekrandaki simgesinden aç. Tam ekran gelir.'},{l:'Tamam'}])}
for(const n of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(n,()=>{document.body.classList.toggle('tamekran',!!tamEl());setTimeout(size,60);setTimeout(size,400)});
/* ---------- telefon kontrolleri ---------- */
if(touch)document.body.classList.add('dokun');if(ekranUyg())document.body.classList.add('tamekran');
{// ok tuşları: parmak kaldırılmadan bir oktan öbürüne kayabilir
  const say={},guncel=()=>{const h={};for(const k in say)for(const q of say[k])h[q]=1;joy.x=(h.r?1:0)-(h.l?1:0);joy.y=(h.d?1:0)-(h.u?1:0);for(const b of document.querySelectorAll('#dok [data-y]'))b.classList.toggle('bas',!!h[b.dataset.y])};
  const kur=(id,coz)=>{const e=$(id),m=v=>{const r=e.getBoundingClientRect();say[v.pointerId]=coz((v.clientX-r.left)/r.width*2-1,(v.clientY-r.top)/r.height*2-1);guncel()},b=v=>{if(say[v.pointerId]){delete say[v.pointerId];guncel()}};
    e.addEventListener('pointerdown',v=>{v.preventDefault();e.setPointerCapture(v.pointerId);m(v)});e.addEventListener('pointermove',v=>say[v.pointerId]&&m(v));for(const n of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(n,b)};
  kur('yon',(x,y)=>{if(document.body.classList.contains('arac'))return[x<0?'l':'r'];const q=[];if(x<-.34)q.push('l');if(x>.34)q.push('r');if(y<-.34)q.push('u');if(y>.34)q.push('d');return q});
  kur('pedal',(x,y)=>[x<-.08?'d':'u']);
  addEventListener('blur',()=>{for(const k in say)delete say[k];guncel()});
  for(const b of document.querySelectorAll('#dok [data-k]')){const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(k=='ShiftLeft'){K[k]=K[k]?0:1;b.classList.toggle('sec',!!K[k]);return}K[k]=1;key(k)});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>{if(k!='ShiftLeft')K[k]=0})}
  // düğmeler parmak değince çalışır; aynı dokunuştan bir de tıklama üretilmesin
  for(const e of[...document.querySelectorAll('#dok [data-k],#yon,#pedal'),$('ist')])e.addEventListener('touchend',v=>{if(v.cancelable&&play)v.preventDefault()},{passive:false});
  $('tam').addEventListener('click',()=>tamEkran());$('ist').addEventListener('pointerdown',e=>{if(!touch||!play)return;e.preventDefault();e.stopPropagation();const k=$('ist').dataset.k;key(k=='F'?'KeyF':'KeyE');K.KeyE=0});
  $('dikdevam').onclick=()=>document.body.classList.add('dik');
}
document.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});document.addEventListener('gesturestart',e=>e.preventDefault());
let dokD='';function dokHud(){// düğmeler duruma göre
  const c=pl.car,a=!!c&&!pl.yolcu,near_=!c&&!!binilecek(),q=[a,!!pl.yolcu,near_,!!(c&&c.eng),!!mode].join();if(q==dokD)return;dokD=q;const b=document.body.classList;b.toggle('arac',a);b.toggle('icinde',!!c);b.toggle('motorlu',!!(c&&c.eng));b.toggle('yakin',near_);if(!touch)return;$('dbin').textContent=c?'İn':'Bin'}
