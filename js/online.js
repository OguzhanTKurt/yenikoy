// Online: oda, oyuncular arası doğrudan bağlantı (WebRTC), olmazsa oda.php üzerinden aktarım.
// Herkes kendi karakterini ve sürdüğü aracı bildirir; duran araçlarda en son dokunanın dediği geçerlidir.
'use strict';
const rasgele=(n,h='abcdefghijkmnpqrstuvwxyz23456789')=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>h[b%h.length]).join('');
const ON={id:rasgele(1,'abcdefghjkmnpqrstuvwxyz')+rasgele(7),an:rasgele(16),slot:-1,p:new Map(),al:0,cik:[],fark:0,rtt:1e9,on:false,hata:0,sp:0,ag:0,ev:null,St:null,h:null,hg:null,uyari:0};
const ORENK=['#ff5a4d','#4da3ff','#5fd07a','#ffb13d','#c98bff','#c9d3da','#35d0c4','#ff8fc4','#d9e04a','#c08a5a'],GOMLEK=[null,[.16,.36,.78],[.13,.52,.27],[.86,.45,.10],[.47,.22,.66],[.42,.46,.50],[.05,.55,.55],[.90,.40,.62],[.70,.70,.12],[.46,.28,.14]];// en çok on kişi
const saat=()=>Date.now()/1000+ON.fark,yuv=(v,n=2)=>+v.toFixed(n);
// aracın yerini yalnız süren ya da iten damgalar; damga cihaz saati geride kalsa da geriye gitmez
const damga=c=>c.ts=Math.max(saat(),(c.ts||0)+.01);
/* ---------- gömlek rengi ---------- */
function gomlek(s){// aynı gömleğin başka rengi
  const n='oyuncu'+s;if(!s)return'oyuncu';if(CH.insan[n])return n;const b=CH.insan.oyuncu,im=texC.oyuncu_c.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,c.width,c.height),a=D.data,k=GOMLEK[s%GOMLEK.length]||[.5,.5,.5];
  for(let i=0;i<a.length;i+=4){const r=a[i],e=Math.max(a[i+1],a[i+2]),w=clamp((r-e*1.35-8)/26,0,1);if(w>0){const l=r*1.12;for(let j=0;j<3;j++)a[i+j]=lerp(a[i+j],Math.min(255,l*k[j]*1.25+e*.3),w)}}g.putImageData(D,0,0);
  const t=new THREE.CanvasTexture(c);t.flipY=texC.oyuncu_c.flipY;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texC[n+'_c']=t;texC[n+'_a']=texC.oyuncu_a;CH.insan[n]={...b,ref:b.ref||'oyuncu'};return n}
function benGomlek(s){const n=gomlek(s);if(!matC[n]){const g=govde(n);bodies.splice(bodies.findIndex(b=>b.G==g),1)}me.mesh.material=matC[n]}
function etiket(ad,renk){const c=document.createElement('canvas'),g=c.getContext('2d'),F='700 44px "Barlow Condensed",sans-serif';g.font=F;const w=Math.ceil(g.measureText(ad).width)+54;c.width=w;c.height=62;g.font=F;g.fillStyle='#0e1a28d8';g.beginPath();g.roundRect(0,0,w,62,14);g.fill();g.fillStyle=renk;g.beginPath();g.arc(24,31,9,0,TAU);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(ad,42,34);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));s.renderOrder=20;s.or=w/62;return s}
// baraj kıyısı yalnız köyde kurulu
const onBaraj=()=>window.BARAJ&&BARAJ.kurulu?BARAJ:null;
/* ---------- giriş ekranı ---------- */
async function onSor(q){const r=await fetch('oda.php',{method:'POST',headers:{'Content-Type':'application/json','X-Oda':'1'},body:JSON.stringify(q),cache:'no-store'});if(!r.ok)throw Error('sunucu '+r.status);return r.json()}
async function onVar(){try{const r=await fetch('oda.php',{cache:'no-store'});return r.ok&&(await r.json()).var==1}catch(e){return false}}
const onAdres=k=>location.origin+location.pathname+'?'+bolgeAdres()+'oda='+k+(BLG.has('ev')?'&ev='+BLG.get('ev'):''),onGit=k=>{location.href=location.pathname+'?'+bolgeAdres()+'oda='+k};
async function onPanel(){
  const t=$('onb').textContent;$('onb').disabled=true;const v=await onVar();$('onb').disabled=false;$('onb').textContent=t;
  if(!v){$('uy').textContent='Online oyun yalnızca sivas.oguzhankurt.online adresinde çalışır.';show('uy',true);return}
  let tur=0;const acik=['Görev yok, köy sizin. Oda boşalınca kapanır.','Görevler ortak: kim yaparsa herkes için sayılır. İlerleme odada kalır, sonra kaldığınız yerden sürersiniz.'];
  menu('Online oyna',[{t:'Oda aç, linki kuzenine gönder. Tıklayınca yanına gelir.'},...(KOY?[{seg:[['Hikâyesiz',0],['Hikâyeli',1]],ad:'Oda türü',v:()=>tur,f:v=>{tur=v;yz.textContent=acik[v]}}]:[]),{t:acik[0]},{l:'Yeni oda aç',cls:'ana',keep:1,f:x=>onAc(tur,x)},...(KOY&&opt.hoda?[{l:'Hikâyeli odaya dön: '+opt.hoda,f:()=>onGit(opt.hoda)}]:[]),...(KOY&&opt.oda&&opt.oda!=opt.hoda?[{l:'Son odaya dön: '+opt.oda,f:()=>onGit(opt.oda)}]:[])]);busy=false;const yz=$('men').querySelectorAll('.d p')[1];
  const b=$('men').querySelector('.d'),f=document.createElement('form');f.className='kodf';f.innerHTML='<input maxlength="8" autocapitalize="characters" autocomplete="off" placeholder="Oda kodu" aria-label="Oda kodu"><button>Katıl</button>';f.onsubmit=e=>{e.preventDefault();const k=f.firstChild.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(k.length>=4)onGit(k);else f.firstChild.focus()};b.append(f,Object.assign(document.createElement('button'),{textContent:'Vazgeç',onclick:closeMenu}))}
async function onAc(tur,x){// hikâyeli oda önce sunucuda açılır, linke tıklayan herkes türünü oradan öğrenir
  const kod=()=>rasgele(5,'ABCDEFGHJKLMNPRSTUVYZ23456789');if(!tur)return onGit(kod());x.disabled=true;x.textContent='Oda açılıyor';
  for(let i=0;i<4;i++)try{const k=kod(),c=await onSor({o:k,k:'ac'});if(c.tamam){opt.hoda=k;save();return onGit(k)}if(c.hata!='var')break}catch(e){await new Promise(r=>setTimeout(r,600))}
  x.disabled=false;x.textContent='Oda açılamadı, tekrar dene'}
async function onBak(){// odada kim var
  if(play)return;try{const c=await onSor({o:ODA,k:'bak'});$('odur').textContent=(c.tur?'Hikâyeli oda, sıradaki: '+Q[hkTemiz(c.hk).q][0]+'. ':'')+(c.p&&c.p.length?'Odada: '+c.p.join(', '):'Oda boş, ilk sen giriyorsun.')}catch(e){$('odur').textContent='Oda sunucusuna ulaşılamadı.'}if(!play)setTimeout(onBak,6000)}
async function onPaylas(){const u=onAdres(ODA);if(touch&&navigator.share)try{await navigator.share({title:'Yeniköy',text:'Köydeyim, sen de gel:',url:u});return}catch(e){if(e.name=='AbortError')return}
  let ok=false;try{await navigator.clipboard.writeText(u);ok=true}catch(e){const i=document.createElement('input');i.value=u;document.body.append(i);i.select();ok=document.execCommand('copy');i.remove()}const m=ok?'Link kopyalandı, kuzenine gönder.':'Link: '+u;play?toast(m,'n',5000):$('odur').textContent=m}
/* ---------- sunucu döngüsü ---------- */
function onBasla(){
  ON.on=true;cars[0].key='A'+ON.id;cars[0].ts=0;cars.forEach(c=>c.uz=null);
  const y=!GELDI?odaYerAl():null;
  if(y&&yerKoy(y,true)){ON.yer=y;if(!cars[0].koyde)cars[0].ts=saat()}
  else{ON.yer=null;if(KOY)tp(4.4,-11.5,0);else tp(...basla())}
  ON.yerP=[pl.x,pl.z];ON.ev=evDurum();ON.St=S.t;onDongu();
  addEventListener('pagehide',ONcik);toast('Oda '+ODA+'. Çağırmak için menüden linki gönder.'+(touch?'':' Yazışmak için T.'),'n',6000);sohKur();if(HK.on)toast('Görevler ortak, kim yaparsa herkes için sayılır.','n',6500);if(HK.pay)toast(`Sen yokken iş bitti, payın ayrılmış: ${HK.pay} ₺.`,'n',6500)}
function ONcik(){if(!ON.on)return;try{fetch('oda.php',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Oda':'1'},body:JSON.stringify({o:ODA,k:'cik',id:ON.id,an:ON.an})})}catch(e){}for(const u of ON.p.values())u.pc&&u.pc.close()}
async function onDongu(){
  while(ON.on){let bek=1500;const ms=ON.cik.splice(0,12),t0=Date.now();
    try{const uz=[...ON.p.values()],dol=uz.some(u=>!u.acik);const q={o:ODA,k:'y',id:ON.id,an:ON.an,ad:opt.ad,a:[opt.ar||0,opt.rn??ARB[opt.ar||0].rk],al:ON.al,m:ms};if(ON.hg)q.h=ON.hg;if(HK.on&&HK.gon)q.hk=HK.d;if(ON.slot<0||dol||T0-(ON.st||-9)>3){q.s=JSON.stringify(tagDurum(durum(true),1));ON.st=T0}
      const c=await onSor(q);const t1=Date.now(),rtt=t1-t0;
      if(c.hata){ON.cik.unshift(...ms);if(c.hata=='dolu'){toast('Oda dolu, en çok 10 kişi girebiliyor.','k',6000);bek=6000}else if(c.hata=='kimlik'){ON.id=rasgele(1,'abcdefghjkmnpqrstuvwxyz')+rasgele(7);cars[0].key='A'+ON.id}else throw Error(c.hata)}
      else{if(rtt<=ON.rtt*1.2){ON.rtt=Math.min(ON.rtt,rtt);ON.fark=c.t-(t0+rtt/2)/1000}if(ON.hata>2)toast('Bağlantı geri geldi.');ON.hata=0;if(c.h){if(ON.hg&&c.h[3]>=ON.hg[3]-.0005)ON.hg=null;saatAl(c.h)}onListeAl(c);for(const m of c.m){ON.al=Math.max(ON.al,m[0]);const u=ON.p.get(m[1]);if(u)onMesaj(u,m[2])}hkAl(c.hk);
        const n=ON.p.size,hep=[...ON.p.values()].every(u=>u.acik);bek=ON.cik.length?30:!n?1600:hep?2500:[...ON.p.values()].some(u=>u.kur)?90+30*n:110+35*n}
    }catch(e){ON.cik.unshift(...ms);if(++ON.hata==3)toast('Oda sunucusuyla bağlantı koptu, yeniden deneniyor.','k',5000);bek=Math.min(8000,700*ON.hata)}
    await new Promise(r=>{ON.uyan=r;setTimeout(r,bek)})}}
function gonderS(u,o){ON.cik.push([u.id,JSON.stringify(o)]);ON.uyan&&ON.uyan()}
function olay(o,kime){for(const u of kime?[kime]:ON.p.values())if(u.acik)u.olay.send(JSON.stringify(o));else gonderS(u,o)}
function onListeAl(c){
  const ilk=ON.slot<0;ON.j=c.j;if(ON.slot!=c.y){ON.slot=c.y;benGomlek(c.y);if(ilk)yerlestir()}
  const g=new Set();for(const[id,y,ad,a,s,yas,j]of c.p){g.add(id);let u=ON.p.get(id);if(!u){u=uzakKur(id,y,ad,a,j);if(!ilk)toast(ad+' köye geldi.','k',4200)}if(u.ad!=ad)uzakAd(u,ad);if(u.a[0]!=a[0]||u.a[1]!=a[1]){u.a=a;uzakAraba(u)}if(s&&!u.acik&&yas<6000)try{durumAl(u,JSON.parse(s),1)}catch(e){}}
  for(const[id,u]of ON.p)if(!g.has(id)){toast(u.ad+' ayrıldı.','n',3600);uzakSil(u)}
  if(ilk&&ON.p.size)toast('Köyde: '+[...ON.p.values()].map(u=>u.ad).join(', '),'k',4500)}
const PARK=[[9.5,-15.4],[9.5,-12.6],[3.6,-15],[-2.4,-11.4],[-8.6,-10.8],[-14.6,-10.2],[-20.6,-9.8],[-8.6,-13.6],[-14.6,-13.0],[-20.6,-12.6]].map(p=>[...p,-Math.PI/2]);
const parkYeri=s=>KOY?PARK[s]||PARK[0]:siraYer(s);
function yerlestir(){const s=ON.slot;if(ON.yer){if(!cars[0].koyde)cars[0].ts=saat();return}
  const har=ON.yerP&&Math.hypot(pl.x-ON.yerP[0],pl.z-ON.yerP[1])>1.5;
  if(OTOGEL||ON.yolcu){if(KOY&&!cars[0].koyde&&!ON.arabaYerinde){const c=cars[0],p=parkYeri(s);[c.x,c.z,c.yaw]=p;c.v=0;place(c,0);c.ts=saat()}if(!har&&!ON.yolcu){const d=DUR[0],q=d?free(d.sx+s%4*1.2,d.sz+(s/4|0)*1.2,1.2):basla();tp(q[0],q[1],d&&d.bus?d.bus.r:0)}return}
  if(GELDI){const c=surdugum();if(c&&!har)aracKoy(c,siraYer(s));else if(!c&&!cars[0].koyde&&!har)aracKoy(cars[0],siraYer(s));return}
  if(!cars[0].koyde&&!har){const c=cars[0],p=parkYeri(s);[c.x,c.z,c.yaw]=p;c.v=0;place(c,0);c.ts=saat()}
  if(!pl.car&&KOY&&!har)tp(4.4+s%5*1.2,-11.5+(s/5|0)*1.2,0)}
/* ---------- doğrudan bağlantı ---------- */
const BUZ=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
function pcKur(u){pcKapat(u);const pc=u.pc=new RTCPeerConnection({iceServers:BUZ}),k=u.konum=pc.createDataChannel('k',{negotiated:true,id:1,ordered:false,maxRetransmits:0}),o=u.olay=pc.createDataChannel('o',{negotiated:true,id:2});u.kur=1;
  const ac=()=>{if(k.readyState=='open'&&o.readyState=='open'&&!u.acik){u.acik=true;u.kur=0;u.yol='p2p';u.buf.length=0;u.off=null;clearTimeout(u.sure)}};k.onopen=o.onopen=ac;const kap=()=>{if(u.pc==pc)pcDus(u)};k.onclose=o.onclose=kap;
  k.onmessage=e=>{try{durumAl(u,JSON.parse(e.data),0)}catch(x){}};o.onmessage=e=>onMesaj(u,e.data);pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed')kap()};clearTimeout(u.sure);u.sure=setTimeout(()=>{if(!u.acik&&u.pc==pc)pcDus(u)},14000);return pc}
function pcKapat(u){const p=u.pc;u.pc=null;u.acik=false;u.kur=0;u.konum=u.olay=null;if(p)try{p.close()}catch(e){}}
function pcDus(u){pcKapat(u);u.yol='sunucu';u.off=null;u.dene=(u.dene||0)+1;if(ON.p.get(u.id)==u&&ON.id<u.id&&u.dene<4)setTimeout(()=>{if(ON.p.get(u.id)==u&&!u.acik)teklif(u)},u.dene*12000)}
const buzBek=pc=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();const t=setTimeout(r,1800);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);r()}})});
async function teklif(u){if(!window.RTCPeerConnection||window.__p2pYok)return;try{const pc=pcKur(u),n=u.n=(u.n||0)+1;await pc.setLocalDescription(await pc.createOffer());await buzBek(pc);if(u.pc==pc)gonderS(u,{e:'tk',n,s:pc.localDescription.sdp})}catch(e){pcDus(u)}}
async function onMesaj(u,h){let m;try{m=JSON.parse(h)}catch(e){return}
  try{switch(m.e){
    case'yol':yolGel(u,m);break;
    case'yolT':{const G=ON.gidis;if(G&&m.y===G.y&&G.bek.delete(u.id)&&!m.ok)G.yok.push(u.ad);break}
    case'tk':{if(window.__p2pYok)return;const pc=pcKur(u);await pc.setRemoteDescription({type:'offer',sdp:String(m.s)});await pc.setLocalDescription(await pc.createAnswer());await buzBek(pc);if(u.pc==pc)gonderS(u,{e:'cv',n:m.n,s:pc.localDescription.sdp});break}
    case'cv':if(u.pc&&m.n==u.n&&u.pc.signalingState=='have-local-offer')await u.pc.setRemoteDescription({type:'answer',sdp:String(m.s)});break;
    case'ev':evAl(m.d);break;
    case'bjs':onBaraj()&&BARAJ.ortakAl(m.d);break;
    case'bjk':onBaraj()&&BARAJ.birakAl(u,m.k,m.t);break;
    case'tum':evAl(m.d);otoAl(m.o);if(m.bj&&onBaraj()){BARAJ.ortakAl(m.bj.d);BARAJ.birakAl(null,m.bj.k)}if(m.kop)kopAl(String(m.kop.id),+m.kop.ts);break;
    case'kop':kopAl(String(m.id),+m.ts);toast('Karabaş '+u.ad+' ile takılıyor.','n',2600);break;
    case'saat':saatAl(m.h,u);break;
    case'hk':hkAl(m.d,u);break;
    case'oto':otoAl(m.o);break;
    case'trf':{const[c,k,...v]=m.a;const q=traf.find(q=>q.on&&q.c==c&&q.k==k);if(q&&v.length==4&&v.every(isFinite))trafVur(q,...v);break}
    case'yks':if(Number.isFinite(m.no))isYoldaSil(m.no);break;
    case'tdv':tagDevir(u,m.a);break;
    case'tkr':if(boyT[m.a[0]]&&isFinite(m.a[1]+m.a[2]+m.a[3]))snd.korna(m.a[0],clamp(m.a[1],0,.6),kornaUz(m.a[2],m.a[3]));break;
    case'yaz':sohAl(u,m.t);break;
    case'korna':clearTimeout(u.kt);u.kd&&u.kd();u.kd=null;if(m.a&&u.arac){u.kd=snd.kornaAc(kornaTip(u.arac),u.arac==pl.car?1:kornaUz(u.x,u.z));u.kt=setTimeout(()=>{u.kd&&u.kd();u.kd=null},5000)}break}}catch(e){if(m.e=='tk'||m.e=='cv')pcDus(u)}}
/* ---------- ortak ev, otobüs, saat ---------- */
function otoAl(l){if(Array.isArray(l))for(const[i,o]of l){const q=DUR[i];if(q&&isFinite(o)&&!(SHN&&OTO.dk==q)){q.of=o;q.od=o}}}// durağında beklettiğin otobüs herkeste bekler
function evDurum(){const d=house.doors,r=[];for(const k in d)r.push(d[k].open?1:0);const l=o=>o.on===undefined?2:o.on?1:0;r.push(house.gOpen?1:0,l(house.l1),l(house.l2),house.fire.visible?1:0,house.tv.on?1:0);return r}
function evAl(d){if(!Array.isArray(d))return;const ks=Object.keys(house.doors),n=ks.length;for(const[i,v]of d){if(i<n){const o=house.doors[ks[i]];if(!!o.open!=!!v){o.open=!!v;o.c.on=!v;if(Math.hypot(pl.x-HX,pl.z-HZ)<16)snd.door()}}else{const j=i-n,l=v==2?undefined:!!v;if(j==0){house.gOpen=!!v;house.gc.on=!v}else if(j==1)house.l1.on=l;else if(j==2)house.l2.on=l;else if(j==3)house.fire.visible=!!v;else if(j==4)house.tv.on=!!v}}ON.ev=evDurum()}
// Odanın tek saati var: [oyun saati, ayarlandığı an, kış mı, sürüm]. Herkes şimdiki saati bundan hesaplar;
// menüde beklemek, sekmeyi değiştirmek ya da geç katılmak saati kaydırmaz. En son ayarlanan geçerlidir.
const odaSaat=h=>((h[0]+(saat()-h[1])*timeScale)%24+24)%24;
function saatAl(h,u){if(!Array.isArray(h)||h.length!=4||!h.every(isFinite)||ON.h&&h[3]<=ON.h[3]+.0005)return;const ilk=!ON.h,es=ilk?0:Math.abs(odaSaat(h)-S.t);ON.h=h;S.t=ON.St=odaSaat(h);const w=!!h[2];if(w!=S.winter){if(ilk)S.winter=w;else setSeason(w)}else if(u&&es>.05&&es<23.95)toast(u.ad+' saati değiştirdi.','n',2600);ON.kis=S.winter}
function saatTick(){if(!ON.h){S.t=ON.St??S.t;return}
  if(S.t!==ON.St||S.winter!==ON.kis){const n=saat();ON.h=ON.hg=[yuv(S.t,4),yuv(n,3),S.winter?1:0,yuv(Math.max(n,ON.h[3]+.01),3)];olay({e:'saat',h:ON.h});ON.uyan&&ON.uyan()}
  S.t=ON.St=odaSaat(ON.h);ON.kis=S.winter}
const sahip=()=>[...ON.p.values()].every(u=>u.j>ON.j);
/* ---------- kendi durumum ---------- */
function durum(tam){const a=me.an,c=pl.car,s={t:Math.round(performance.now()),x:yuv(pl.x),y:yuv(pl.y),z:yuv(pl.z),r:yuv(c?0:me.rotation.y),v:yuv(pl.sp||0),k:yuv(a.run||0),m:mode=='otobus'?'yok':a.mode,l:yuv(a.lookY||0,1),e:yuv(a.lookX||0,1)};
  if(c){if(pl.yolcu)s.c=[c.key,pl.yolcu.no];else{s.c=[c.key,0,yuv(c.x),yuv(c.z),yuv(c.yaw,3),yuv(c.v),yuv(c.st,3),Math.round(c.dev||900)];if(c.T)s.c.push(yuv(c.T.yaw,3));if(c.eng==1||c.eng==3)s.rd=opt.ra?radI():-1;if(c.frn)s.fr=1;s.ct=yuv(damga(c),3)}}
  // indiğim araç: son yerini de yollarım (kayıyorsa durana kadar)
  const sur=c&&!pl.yolcu?c:null;if(ON.sur!=sur){const e=ON.sur;if(e&&!e.uz){e.itB=T0;ON.bir=e}ON.sur=sur}
  const b=ON.bir;if(b&&b!=c&&!b.uz&&(Math.abs(b.v)>.05||b.kx||b.kz))b.itB=T0;
  if(ON.yol)s.yl=[ON.yol.y,ON.yol.arac.key];if(ON.bekle)s.yb=ON.bekle.y;if(AZ_BELLEK)s.ab=1;// birlikte yolculuk
  if(ON.arabaYok&&cars[0].koyde)s.ay=1;// arabam öteki şehirde, ötekiler de göstermesin
  const bj=onBaraj()&&BARAJ.ag();if(bj)s.bj=bj;// kayık ya da mangal başındayken
  if(a.mode=='otur'&&a.o.yuk!==undefined&&a.o.yuk!=.42)s.ot=yuv(a.o.yuk);// yerde mi sandalyede mi
  isYoldaYaz(s);if(cars[0].mod)s.mo=1;if(KOY&&kopBenim())s.k_=kopDurum();const it=cars.filter(k=>k.itB&&T0-k.itB<4&&k!=c&&!k.uz);it.forEach(damga);// ittiğim ve indiğim araçlar
  if(it.length&&!tam)s.p=it.map(k=>[k.key,yuv(k.x),yuv(k.z),yuv(k.yaw),yuv(k.ts,3),...(k.T?[yuv(k.T.yaw)]:[])]);
  if(tam){s.p=cars.filter(k=>k.ts&&!k.uz).map(k=>[k.key,yuv(k.x),yuv(k.z),yuv(k.yaw),yuv(k.ts),...(k.T?[yuv(k.T.yaw)]:[])])}return s}
/* ---------- uzaktaki oyuncu ---------- */
function uzakKur(id,slot,ad,a,j){const g=person({m:gomlek(slot)});g.visible=false;scene.add(g);const u={id,slot,ad,a,j,g,buf:[],off:null,x:0,y:-999,z:0,yol:'sunucu',ara:200,son:0};u.et=etiket(ad,ORENK[slot%10]);scene.add(u.et);ON.p.set(id,u);uzakAraba(u);
  if(ON.id<id)teklif(u);
  if(j>ON.j&&sahip())setTimeout(()=>ON.p.has(id)&&olay({e:'tum',d:evDurum().map((v,i)=>[i,v]),o:DUR.map((q,i)=>[i,yuv(q.of)]).filter(([i])=>DUR[i].od!==undefined),kop:ON.kop,bj:onBaraj()?BARAJ.tum():undefined},u),600);// en eski oyuncu yeni gelene evin ve saatin durumunu yollar
  return u}
function uzakAraba(u){const key='A'+u.id;let i=cars.findIndex(c=>c.key==key);const e=i>=0?cars[i]:null,p=parkYeri(u.slot);if(e&&(e==pl.car||e.uz))return;const q=[opt.ar,opt.rn];opt.ar=u.a[0];opt.rn=u.a[1];const c=addCar('araba',e?e.x:p[0],e?e.z:p[1],e?e.yaw:p[2]);[opt.ar,opt.rn]=q;c.key=key;c.sah=u.ad;c.ts=e?e.ts:0;modKoy(c,u.mo);if(e){scene.remove(e.g);cars.pop();cars[i]=c}if(!KOY&&(!e||e.koyde))aracGizle(c,cars.indexOf(c));else place(c,0)}
function uzakSil(u){pcKapat(u);uzakBirak(u);uzakIn(u);scene.remove(u.g,u.et);const b=bodies.findIndex(b=>b.G==u.g);if(b>=0)bodies.splice(b,1);u.et.material.map.dispose();ON.p.delete(u.id);onBaraj()&&BARAJ.gitti(u);const i=cars.findIndex(c=>c.key=='A'+u.id);if(i>=0){const c=cars[i];if(pl.car==c){if(pl.yolcu)yolKenari(c.x,c.z,c.y);else leave(true)}if(!c.uz){scene.remove(c.g);cars.splice(i,1)}}}
function uzakIn(u){if(u.arac){const c=u.arac;u.arac=null;u.no=0;if(c.uz==u){c.uz=null;c.st=0}scene.add(u.g);u.g.rotation.set(0,0,0);u.g.an.mw={gez:1};u.g.an.mode='gez'}}
// başkasının bildirdiği kesin yer; damgası eskiyse alınmaz
function aracKon(c,x,z,r,ts,ty,kesin){
  if(!(ts>(c.ts||0)+(kesin?-.002:.002))||!isFinite(x+z+r))return;c.ts=ts;c.itB=0;if(c.koyde&&(x>X0+200||z>Z0+200)){c.koyde=0;c.g.visible=true;if(c.T)c.T.g.visible=true}
  if(kesin||Math.hypot(c.x-x,c.z-z)>.03||Math.abs(wrap(c.yaw-r))>.02){[c.x,c.z,c.yaw]=[x,z,r];c.v=c.kx=c.kz=c.kw=0;if(c.T)c.T.yaw=isFinite(ty)?ty:r;place(c,0)}}
function uzakBirak(u){// sürücü indi ya da koptu: araç son bildirdiği yerde kalır (gecikmeli görüntüde değil)
  const a=u.ar;u.ar=null;if(!a)return;const c=cars.find(c=>c.key==a[0]);if(!c)return;if(u.arac==c&&!u.no)uzakIn(u);if(!c.uz&&!(c==pl.car&&!pl.yolcu))aracKon(c,...a.slice(1),true)}
function durumAl(u,s,sun){if(typeof s!='object'||!s||!isFinite(s.t)||!isFinite(s.x)||!isFinite(s.z))return;const n=performance.now();const e=u.buf[u.buf.length-1];if(e&&s.t<=e.t){if(e.t-s.t>4000)u.buf.length=0;else return}
  const f=n-s.t;if(u.off===null||f<u.off)u.off=f;else u.off+=Math.min(2,(f-u.off)*.02);if(e)u.ara=lerp(u.ara,clamp(s.t-e.t,30,900),.15);u.gec=damp(u.gec??f-u.off,f-u.off,2,.1);s.alt=n;if(u.mo!==!!s.mo){u.mo=!!s.mo;modKoy(cars.find(c=>c.key=='A'+u.id),u.mo)}tagAl(u,s);u.yk=s.yk;if(s.ay){const c=cars.find(c=>c.key=='A'+u.id);if(c&&!c.koyde&&!c.uz&&c!=pl.car){aracGizle(c,cars.indexOf(c));c.ts=0}}u.buf.push(s);if(u.buf.length>24)u.buf.shift();u.son=n;
  if(Array.isArray(s.k_)&&!kopBenim()&&(ON.kop&&ON.p.has(ON.kop.id)?ON.kop.id==u.id:[...ON.p.values()].every(q=>q==u||q.j>u.j))){KB.ag=s.k_;KB.at=n}
  const h=Array.isArray(s.c)&&!s.c[1]&&s.c.length>5&&isFinite(s.c[2]+s.c[3]+s.c[4])?s.c:null;if(u.ar&&(!h||h[0]!=u.ar[0]))uzakBirak(u);
  if(h){const c=cars.find(c=>c.key==h[0]),ts=Number.isFinite(s.ct)?s.ct:saat();u.ar=null;
    if(c&&!(c==pl.car&&!pl.yolcu)){u.ar=[h[0],h[2],h[3],h[4],ts,h[8]];if(c.uz==u)c.ts=Math.max(c.ts||0,ts);else if(!c.uz)aracKon(c,...u.ar.slice(1))}}
  if(s.p)for(const[k,x,z,r,ts,ty]of s.p){const c=cars.find(c=>c.key==k);if(c&&!c.uz&&!(c==pl.car&&!pl.yolcu))aracKon(c,x,z,r,ts,ty)}}
const KOLT=c=>{const r=c.rig,arka=Math.min(.86,(ARB[c.tip].dek||ARB[c.tip].ZB)-.62),f=c.rig.y-.5-(ARB[c.tip].otur||0)+(ARB[c.tip].arkaY||0);return[null,{x:.36,y:r.y,z:r.z,rec:r.rec,fx:.12,fy:r.fy,fz:r.z-.65},{x:.38,y:.56+f,z:arka+.02,rec:-.22,fx:.12,fy:r.fy,fz:arka-.46},{x:-.38,y:.56+f,z:arka+.02,rec:-.22,fx:.12,fy:r.fy,fz:arka-.46}]};
const MODL=new Set(['gez','hava','yuz','otur','halay']);
function uzakTick(u,d){
  const b=u.buf,g=u.g,a=g.an,n=performance.now();if(!b.length){g.visible=false;u.et.visible=false;return}const s=b[b.length-1],gizli=s.m=='yok';
  // araçta mı
  const ck=!gizli&&s.c?s.c[0]:null,c=ck?cars.find(c=>c.key==ck):null;if(u.arac&&u.arac!=c)uzakIn(u);
  if(c){const no=koltukNo(c,s.c[1]|0);if(u.arac!=c||u.no!=no){u.arac=c;u.no=no;const y=no?koltukYer(c,no):{ust:c.g,x:0,z:0,ry:0};y.ust.add(g);g.position.set(y.x,0,y.z);g.rotation.set(0,y.ry,0);if(no){a.o.seat=y.o;a.mode='yolcu'}else{a.o.seat=c.rig;a.mode=c.poz||'sur'}a.mw={[a.mode]:1}}
    if(!no){// aynı aracı iki kişi tutuyorsa odada önce olan sürer
      if(pl.car==c&&!pl.yolcu&&u.j<ON.j){leave(true);toast(u.ad+' direksiyonda.')}
      if(pl.car!=c||pl.yolcu){c.uz=u;aracAg(u,c,s,n,d);surucu(d,c,a,1)}if(pl.car==c&&pl.yolcu&&s.rd!==undefined&&s.rd!==u.rd){u.rd=s.rd;if(s.rd>=0&&RAD.L[s.rd]){if(!opt.ra||opt.rk!=RAD.L[s.rd][0])radSec(RAD.L[s.rd][0])}else if(opt.ra)radAc(false)}}
    else{a.shake=Math.min(1,Math.abs(c.v)/8)*(no>3?1.6:.6);a.lookY=s.l||0}
    g.visible=true;u.x=c.x;u.z=c.z;u.y=c.y;if(no>3){const p=treyNokta(tr,g.position.z);u.x=p.x+Math.cos(tr.yaw)*g.position.x;u.z=p.z-Math.sin(tr.yaw)*g.position.x;u.y=tr.g.position.y}}
  else{// yürüyüş: iki bildirimin arasını doldur
    const ge=clamp(u.ara*1.5+(u.gec||0)*1.2+15,70,700),t=n-u.off-ge;let i=b.length-1;while(i>0&&b[i-1].t>t)i--;const q=b[i],o=b[Math.max(0,i-1)],w=q==o?1:clamp((t-o.t)/(q.t-o.t),0,1),uzun=Math.hypot(q.x-o.x,q.z-o.z)>18;
    const k=uzun?1:w,ex=t-q.t>0?Math.min(.25,(t-q.t)/1000):0;u.x=lerp(o.x,q.x,k)-Math.sin(q.r)*q.v*ex;u.z=lerp(o.z,q.z,k)-Math.cos(q.r)*q.v*ex;u.y=lerp(o.y,q.y,k);const ry=o.r+wrap(q.r-o.r)*k;
    g.position.set(u.x,u.y,u.z);g.rotation.set(0,ry,0);a.mode=MODL.has(q.m)?q.m:'gez';if(a.mode=='otur')a.o.yuk=Number.isFinite(q.ot)?clamp(q.ot,0,.8):.42;if(a.mode=='halay'){a.o.ara=.40;a.beat=me.an.beat??T0/.8}a.v=damp(a.v||0,lerp(o.v,q.v,k),12,d);a.run=lerp(o.k,q.k,k);a.lookY=damp(a.lookY,q.l||0,6,d);a.lookX=damp(a.lookX,q.e||0,6,d);a.vy=0;
    g.visible=!gizli&&n-u.son<15000;if(g.visible&&a.mode=='gez'&&Math.hypot(u.x-cam.position.x,u.z-cam.position.z)<60)ayakYer(g,a,d,true);else a.gy=[0,0];if(a.mode=='yuz'&&a.v>.4&&(u.su=(u.su||0)-d)<0){u.su=.45;const l=lakeAt(u.x,u.z);if(l)halka(u.x,l,u.z,.7)}
    onBaraj()&&BARAJ.uzak(u,d)}
  const D=Math.hypot(u.x-cam.position.x,u.y-cam.position.y,u.z-cam.position.z);if(g.visible&&D<160)a.update(d);
  const e=u.et,by=c?u.no>3?u.y+2.25:c.y+(c.kind=='araba'?1.95:c.kind=='tir'?4.25:c.kind=='traktor'?3.1:2.6)+(u.no?.34:0):u.y+(s.m=='otur'?1.6:2.05);e.visible=g.visible&&D<2500&&!(pl.car&&pl.car==c&&pl.first);const h=clamp(D*.030,.17,60);e.scale.set(h*e.or,h,1);e.position.set(u.x,by+h*.5,u.z)}
function aracAg(u,c,s,n,d){// sürülen aracı bugüne kestir, görüneni oraya yumuşak çek
  const h=s.c,yas=clamp((n-(s.t+u.off))/1000+(u.acik?.02:.05),0,1.1),V=+h[5]||0,St=clamp(+h[6]||0,-.9,.9);if(!isFinite(h[2]+h[3]+h[4]))return;if(c.koyde&&(h[2]>X0+200||h[3]>Z0+200)){c.koyde=0;c.g.visible=true;if(c.T)c.T.g.visible=true}let x=h[2],z=h[3],y=h[4];const y0=y,yc=c.yaw,w=V*Math.tan(St)/c.wb*.9,N=4;for(let i=0;i<N;i++){y+=w*yas/N/2;x-=Math.sin(y)*V*yas/N;z-=Math.cos(y)*V*yas/N;y+=w*yas/N/2}if(c.ark){x+=c.ark*(Math.sin(y0)-Math.sin(y));z+=c.ark*(Math.cos(y0)-Math.cos(y))}
  c.frn=s.fr?1:0;c.v=damp(c.v,V,9,d);c.st=damp(c.st,St,11,d);c.dev=+h[7]||900;c.yaw+=c.v*Math.tan(c.st)/c.wb*d*.9;if(c.ark){c.x+=c.ark*(Math.sin(yc)-Math.sin(c.yaw));c.z+=c.ark*(Math.cos(yc)-Math.cos(c.yaw))}c.x-=Math.sin(c.yaw)*c.v*d;c.z-=Math.cos(c.yaw)*c.v*d;const ex=x-c.x,ez=z-c.z,l=Math.hypot(ex,ez),k=l>14?1:1-Math.exp(-d*(5+l));c.x+=ex*k;c.z+=ez*k;c.yaw+=wrap(y-c.yaw)*(l>14?1:1-Math.exp(-d*6));if(c.T&&isFinite(h[8]))c.T.yaw+=wrap(h[8]-c.T.yaw)*(l>14?1:1-Math.exp(-d*3));place(c,l>14?0:d)}
/* ---------- binme ---------- */
function onYanYazi(c){return koltukVar(c).length?`${c.uz.ad} sürüyor, ${c.iki?'arkasına':'yanına'} bin`:`${c.uz.ad} kullanıyor`}
const bosKoltuk=c=>{const d=new Set([...ON.p.values()].filter(u=>u.arac==c).map(u=>u.no));return(pl.yolcu&&pl.yolcu.no>3?[4,5,6,7,8,9,10,11]:koltukVar(c)).find(i=>!d.has(i))};
function onBin(c){// başkası sürüyorsa yolcu ol
  pl.yolcu=null;if(!c.uz)return true;if(!koltukVar(c).length){toast(c.uz.ad+' kullanıyor, sıranı bekle.');return false}
  const no=bosKoltuk(c);if(!no){toast('Arabada yer yok.');return false}
  koltuk(c,no);pl.cy=0;pl.pitch=-.12;snd.door();c.uz.rd=undefined;toast(`${c.uz.ad} ile yoldasın`+ipucu(['F','in'],['V','kamera']),'n',2600);return false}
/* ---------- her kare ---------- */
let onSes=null;
function onTick(d){
  if(!ON.on)return;hkTick(d);for(const u of ON.p.values())uzakTick(u,d);yolTick();
  // iki yolcu aynı anda aynı koltuğa oturduysa sonra gelen kayar
  if(pl.yolcu&&pl.car)for(const u of ON.p.values())if(u.arac==pl.car&&u.no==pl.yolcu.no&&u.j<ON.j){const b=bosKoltuk(pl.car);if(b)koltuk(pl.car,b);else{leave(true);toast('Arabada yer kalmadı.')}break}
  // gönder: doğrudan bağlantıda saniyede ~16
  if((ON.sp-=d)<0){ON.sp=.06;ON.ag=(ON.ag||0)+1;const tam=ON.ag%30==0;let s=null;for(const u of ON.p.values())if(u.acik&&u.konum.readyState=='open'&&u.konum.bufferedAmount<20000)try{u.konum.send(s=s||JSON.stringify(tagDurum(durum(tam))))}catch(e){}}
  const bf=onBaraj()&&BARAJ.fark();if(bf)olay({e:'bjs',d:bf});
  // evde bir şey değişti mi
  if((ON.eb=(ON.eb||0)-d)<0){ON.eb=.25;const y=evDurum(),f=[];y.forEach((v,i)=>{if(v!==ON.ev[i])f.push([i,v])});if(f.length){ON.ev=y;olay({e:'ev',d:f})}
    const o=[];DUR.forEach((q,i)=>{if(q.od!==undefined&&Math.abs(q.od-q.of)>.4){q.od=q.of;o.push([i,yuv(q.of)])}});if(o.length)olay({e:'oto',o})}
  // yakındaki arkadaş arabasının sesi (ortak motor üreticisi + Doppler)
  if(AC){let e=null,ed=140;for(const u of ON.p.values())if(u.arac&&!u.no&&u.arac.eng&&u.arac!=pl.car){const D=Math.hypot(u.x-cam.position.x,u.z-cam.position.z);if(D<ed){ed=D;e=u.arac}}sesMotorUzak('on',!!e,e?e.x:0,e?e.z:0,e?e.v:0,false,d,e)}
}
/* ---------- arayüz ---------- */
let onLs='';function onListe(){const g=$('gorev'),l=[...ON.p.values()].map(u=>{const D=Math.hypot(u.x-pl.x,u.z-pl.z);return[u.ad,ORENK[u.slot%10],u.y<-900?'geliyor':u.arac&&u.arac==pl.car?'yanında':u.buf.length&&u.buf[u.buf.length-1].m=='yok'?'otobüste':D<1000?Math.round(D/5)*5+' m':(D/1000).toFixed(1).replace('.',',')+' km']}),k=JSON.stringify(l);if(k==onLs)return;onLs=k;if(!HK.on)g.children[0].textContent='Oda '+ODA;const p=g.children[HK.on?2:1];p.textContent=l.length?'':'Yalnızsın. Menüden linki gönder.';for(const[a,r,m]of l){const s=document.createElement('span'),i=document.createElement('i');s.className='ark';i.style.background=r;s.append(i,a+' ',Object.assign(document.createElement('small'),{textContent:m}));p.append(s)}}
function adMenu(){// odadayken isim değiştir; ötekilere birkaç saniyede ulaşır
  menu('Adını değiştir',[{t:'Odadakiler seni bu adla görür.'}]);const b=$('men').querySelector('.d'),f=document.createElement('form'),i=document.createElement('input'),k=document.createElement('button');f.className='kodf adf';Object.assign(i,{maxLength:16,value:opt.ad||'',autocomplete:'nickname'});i.setAttribute('aria-label','Adın');k.textContent='Kaydet';f.append(i,k);
  i.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')closeMenu()};f.onsubmit=e=>{e.preventDefault();const a=i.value.trim().slice(0,16);if(!a)return i.focus();if(a!=opt.ad){opt.ad=a;save();ON.uyan&&ON.uyan();toast('Adın artık '+a+'.')}closeMenu()};
  b.append(f,Object.assign(document.createElement('button'),{textContent:'Vazgeç',onclick:closeMenu}));i.focus();i.select()}
function uzakAd(u,ad){toast(u.ad+' adını '+ad+' yaptı.','n',3200);u.ad=ad;const e=etiket(ad,ORENK[u.slot%10]);e.visible=u.et.visible;e.position.copy(u.et.position);scene.remove(u.et);u.et.material.map.dispose();u.et.material.dispose();scene.add(u.et=e);const c=cars.find(c=>c.key=='A'+u.id);if(c)c.sah=ad}
function onMenu(){return[{l:'Kuzenini çağır: linki gönder',f:onPaylas},{l:'Adını değiştir: '+opt.ad,keep:1,f:adMenu}]}
function onHarita(g,X,Y){for(const u of ON.p.values()){if(u.y<-900)continue;const x=X(u.x),y=Y(u.z);g.fillStyle=ORENK[u.slot%10];g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(x,y,8,0,TAU);g.fill();g.stroke();yaziG(g,u.ad,x,y-14,'#fff',18)}}
function onMini(g,s,yaw){for(const u of ON.p.values()){if(u.y<-900)continue;let dx=(u.x-pl.x)*s,dz=(u.z-pl.z)*s;const c=Math.cos(yaw),n=Math.sin(yaw);let x=dx*c-dz*n,y=dx*n+dz*c;const l=Math.hypot(x,y);if(l>146){x*=146/l;y*=146/l}g.setTransform(1,0,0,1,168+x,168+y);g.fillStyle=ORENK[u.slot%10];g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.stroke()}g.setTransform(1,0,0,1,0,0)}
