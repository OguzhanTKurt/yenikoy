// Araç radyosu: gerçek radyoların kendi canlı yayınları. Ses dosyası oyunda durmaz, doğrudan radyonun sunucusundan gelir.
'use strict';
const KANAL=[
 ['Memleket ve türkü',[['Sivas FM','https://yayin2.canliyayin.org:10960/;stream'],['TRT Türkü','https://rd-trtturku.medya.trt.com.tr/master_128.m3u8'],['Radyo Seymen','https://yayin.radyoseymen.com.tr:1070/stream'],['Radyo 7 Türkü','https://moondigitaledge2.radyotvonline.net/radyo7turku/playlist.m3u8'],['Türkülerle Türkiye','https://moondigitaledge.radyotvonline.net/turkulerleturkiye/playlist.m3u8'],['Turkuvaz Anadolu','https://trkvz-radyolar.ercdn.net/turkuvazanadolu/playlist.m3u8'],['Karadeniz FM','https://moondigitaledge.radyotvonline.net/karadenizfm/playlist.m3u8']]],
 ['TRT',[['TRT FM','https://trt.radyotvonline.net/trtfm'],['TRT Nağme','https://rd-trtnagme.medya.trt.com.tr/master.m3u8'],['TRT Radyo 1','https://trt.radyotvonline.net/trt1'],['TRT Memleketim FM','https://radio-trtmemleketimfm.medya.trt.com.tr/master.m3u8']]],
 ['Türkçe pop ve yabancı',[['Kral FM','https://dygedge2.radyotvonline.net/kralfm/playlist.m3u8'],['Kral Pop','https://ssldyg.radyotvonline.com/smil/smil:kralpop.smil/playlist.m3u8'],['Süper FM','https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FM_SC'],['Joy Türk','https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK_SC'],['PowerTürk','https://live.powerapp.com.tr/powerturk/abr/playlist.m3u8'],['Best FM','https://ssldyg.radyotvonline.com/best/bestfm.stream/playlist.m3u8'],['Alem FM','https://turkmedya.radyotvonline.net/alemfmaac'],['Show Radyo','https://edge1.radyotvonline.net/shoutcast/play/showradyo'],['SlowTürk','https://stream.radyotvonline.net/hls/play/slowturk.m3u8'],['İstanbul FM','https://yayin.istanbulfm.com.tr/istanbulfm/playlist.m3u8'],['Radyo 7','https://moondigitaledge.radyotvonline.net/radyo7/playlist.m3u8'],['TGRT FM','https://icecasttgrt.ihlasdigitalassets.com/tgrtfm'],['Kafa Radyo','https://moondigitalmaster.radyotvonline.net/kafaradyo/playlist.m3u8'],['Radyo Fenomen','https://live.radyofenomen.com/fenomen/128/icecast.audio'],['Metro FM','https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FM_SC'],['Power FM','https://live.powerapp.com.tr/powerfmadver/mpeg/icecast.audio'],['Virgin Radio','https://playerservices.streamtheworld.com/api/livestream-redirect/VIRGIN_RADIO_SC']]],
 ['Nostalji ve damar',[['Radyo 45lik','https://stream.radyo45lik.com:4545/'],["90'lar Türkçe Pop",'https://moondigitalmaster.radyotvonline.net/90lar/playlist.m3u8'],['Pal Nostalji','https://moondigitalmaster.radyotvonline.net/palnostalji/playlist.m3u8'],['Turkuvaz Nostalji','https://trkvz-radyolar.ercdn.net/turkuvaznostalji/playlist.m3u8'],['Damar Türk FM','https://live.radyositesihazir.com:10997/stream'],['Joy Türk Akustik','https://playerservices.streamtheworld.com/api/livestream-redirect/JOYTURK_AKUSTIK128AAC.aac']]],
 ['Haber ve spor',[['TRT Haber','https://trt.radyotvonline.net/trthaber'],['Radyo Spor','https://moondigitaledge.radyotvonline.net/radyospor/playlist.m3u8'],['Radyo Gol','https://edge1.radyotvonline.net/shoutcast/play/radyogol']]],
];
const RAD={L:KANAL.flatMap(g=>g[1]),panel:false,durum:'',no:0,au:null,h:null,to:0,ciz:0,cz:null};
{// kayıtlı ayar: rk kanal adı, rv ses, ra açık mı
  if(typeof opt.rk!='string'||!RAD.L.some(k=>k[0]==opt.rk))opt.rk=RAD.L[0][0];if(!(opt.rv>=0&&opt.rv<=1))opt.rv=.6;opt.ra=!!opt.ra;
}
const radArac=()=>play&&pl.car&&pl.car.eng?pl.car:null,radI=()=>RAD.L.findIndex(k=>k[0]==opt.rk);
function radSes(){if(RAD.au)RAD.au.volume=clamp(opt.rv*clamp(opt.ses/.7,0,1),0,1)}
function cizirti(on){// kanal aranırken gelen cızırtı
  if(!AC||!snd.noise)return;if(!RAD.cz){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=snd.noise;s.loop=true;s.playbackRate.value=2.2;b.type='bandpass';b.frequency.value=2300;b.Q.value=.6;g.gain.value=0;s.connect(b).connect(g).connect(mg);s.start();RAD.cz=g}
  RAD.cz.gain.setTargetAtTime(on?.55*opt.rv:0,AC.currentTime,.06)}
function radSus(){RAD.no++;clearTimeout(RAD.to);if(RAD.h){RAD.h.destroy();RAD.h=null}if(RAD.au){RAD.au.onplaying=RAD.au.onerror=RAD.au.onended=null;RAD.au.pause();RAD.au.removeAttribute('src');RAD.au.load();RAD.au=null}cizirti(false);RAD.durum=''}
const hlsYukle=()=>window.Hls?Promise.resolve():RAD.hp||(RAD.hp=new Promise((r,j)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/hls.js@1.5.20/dist/hls.light.min.js';s.onload=r;s.onerror=()=>{RAD.hp=null;j()};document.head.append(s)}));
async function radCal(url,yedek){
  radSus();const no=RAD.no,k=RAD.L[radI()];url=url||k[1];RAD.durum='ara';cizirti(true);radYaz();
  const a=RAD.au=new Audio(),olmadi=async()=>{if(no!=RAD.no)return;RAD.no++;const n2=RAD.no;clearTimeout(RAD.to);
    // adres değişmişse açık radyo rehberinden güncelini sor, bir kez dene
    if(!yedek)try{const x=await fetch('https://all.api.radio-browser.info/json/stations/search?countrycode=TR&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=5&name='+encodeURIComponent(k[0])),q=(await x.json()).map(s=>s.url_resolved||s.url).find(u=>/^https:/.test(u)&&u!=url);if(n2==RAD.no&&q&&opt.ra&&radArac()){radCal(q,1);return}}catch(e){}
    if(n2!=RAD.no)return;radSus();RAD.durum='yok';radYaz()};
  a.preload='none';radSes();a.onplaying=()=>{if(no!=RAD.no)return;clearTimeout(RAD.to);RAD.durum='cal';cizirti(false);radYaz()};a.onerror=olmadi;a.onended=olmadi;RAD.to=setTimeout(olmadi,13000);
  const oynat=()=>a.play().catch(e=>{if(no==RAD.no&&e.name=='NotAllowedError'){radSus();RAD.durum='yok';radYaz()}});
  if(/\.m3u8/.test(url)){try{await hlsYukle()}catch(e){}if(no!=RAD.no)return;if(window.Hls&&Hls.isSupported()){const h=RAD.h=new Hls({enableWorker:false,maxBufferLength:20});h.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal)olmadi()});h.on(Hls.Events.MANIFEST_PARSED,oynat);h.loadSource(url);h.attachMedia(a);return}}
  a.src=url;oynat()}
function radAc(v){opt.ra=v;if(v)radCal();else radSus();radYaz();save()}
function radSec(ad){opt.rk=ad;radAc(true)}
function radTus(k){// araçta ok tuşları
  if(k=='ArrowLeft'||k=='ArrowRight'){if(opt.ra)opt.rk=RAD.L[(radI()+(k=='ArrowRight'?1:-1)+RAD.L.length)%RAD.L.length][0];radAc(true)}
  else{if(!opt.ra){radAc(true);return}opt.rv=clamp(Math.round((opt.rv+(k=='ArrowUp'?.05:-.05))*20)/20,0,1);radSes();if(RAD.durum=='ara')cizirti(true);radYaz();save()}}
function radPanel(v=!RAD.panel){
  if(v&&!radArac()){toast('Radyo araçlarda. Arabaya ya da traktöre bin.','n',2600);return}if(v==RAD.panel)return;RAD.panel=v;show('rp',v);if(v){document.exitPointerLock?.();radYaz();$('rp').querySelector('.sec')?.scrollIntoView({block:'center'})}else lock();radYaz()}
function radYaz(){// gösterge ve liste
  const a=radArac(),e=$('rad');show('rad',!!a&&!RAD.panel);if(!a){if(RAD.panel){RAD.panel=false;show('rp',0)}return}
  e.children[0].textContent=opt.ra?opt.rk:'Radyo kapalı';e.children[1].textContent=!opt.ra?(PAD.on?padAd('R')+' veya yön tuşları':touch?'':'R veya ok tuşları'):RAD.durum=='ara'?'kanal aranıyor':RAD.durum=='yok'?'yayın alınamıyor':'canlı yayın';e.children[2].firstChild.style.width=opt.ra?opt.rv*100+'%':'0';e.classList.toggle('kis',!opt.ra);
  if(RAD.panel){$('rps').value=opt.rv;$('rpk').textContent=opt.ra?'Kapat':'Aç';$('rpd').textContent=opt.ra?opt.rk+', '+e.children[1].textContent:'Bir kanal seç.';for(const b of $('rpl').querySelectorAll('button')){const s=opt.ra&&b.dataset.r==opt.rk;b.classList.toggle('sec',s);b.setAttribute('aria-pressed',s);if(s&&RAD.gos!=opt.rk){RAD.gos=opt.rk;b.scrollIntoView({block:'nearest'})}}}}
function radTick(){// araca binince açılır, inince susar
  const a=radArac();if(a===RAD.son)return;RAD.son=a;if(a&&opt.ra)radCal();else if(!a)radSus();radYaz()}
{const l=$('rpl');for(const[g,k]of KANAL){const h=document.createElement('h3');h.textContent=g;l.append(h);for(const[ad]of k){const b=document.createElement('button');b.textContent=ad;b.dataset.r=ad;b.onclick=()=>{radSec(ad);b.blur()};l.append(b)}}
 $('rpk').onclick=e=>{radAc(!opt.ra);e.target.blur()};$('rpx').onclick=()=>radPanel(false);$('rps').oninput=e=>{opt.rv=+e.target.value;radSes();radYaz()};$('rps').onchange=e=>{save();e.target.blur()}}
