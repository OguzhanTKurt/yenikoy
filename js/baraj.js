// Baraj kıyısı: Kılıçkaya'da piknik alanı (mangal, semaver, kamp, taş, kayık, yüzme, zar, uçurtma, top, piknik), Çamlıgöze'de küçük piknik yeri.
'use strict';
const BARAJ={kurulu:false,etk:null,ms:0};
window.BARAJ=BARAJ;
(()=>{
/* ---------- yer: u kıyı boyunca, v kıyıdan karaya ---------- */
const yerYap=(ox,oz,nx,nz)=>{const sx=-nz,sz=nx;return{ox,oz,nx,nz,sx,sz,th:Math.atan2(-sz,sx),su:0,
  w(u,v){return[ox+u*sx+v*nx,oz+u*sz+v*nz]},y(u,v){const p=this.w(u,v);return H(p[0],p[1])},
  v3(u,v,h=0){const p=this.w(u,v);return new V3(p[0],H(p[0],p[1])+h,p[1])},
  suya:Math.atan2(nx,nz),karaya:Math.atan2(-nx,-nz)}};
const A=yerYap(6744,408,.762,.647),C=yerYap(-5426,-6060,0,1);
BARAJ.A=A;BARAJ.C=C;
let mat,grp,grpC,su=840,anaIsik;
const bv=()=>{if(!S.f.baraj||typeof S.f.baraj!='object')S.f.baraj={};const v=S.f.baraj;for(const k of['komur','kofte','tavuk','sucuk','biber','karpuz','cadir','tas','top','ucurtma','mangal','usta'])if(!Number.isFinite(v[k]))v[k]=0;return v};
const de=(k,f=1)=>{const v=bv();v[k]+=f;save()};
const uzan=(g,x,y,z)=>(g.an.reach||(g.an.reach=new V3)).set(x,y,z);// kolu uzat
/* ---------- baraj sesleri: kayan gürültü parçaları ve kısa darbeler ---------- */
let sesK=1;// çalan sesin düzeyi
const vur=(b,t,a,d,v,...k)=>_darbe(b,t,a,d,v*sesK,...k),ton=(f,g,t,a,d,v,...k)=>_ton(f,g,t,a,d,v*sesK,...k);
const RN=(a,b)=>a+Math.random()*(b-a),sesOl=(sn,o=0)=>AC&&SES.bufW&&_sesIzni(AC.currentTime+sn,o);
// üst üste binen parça: tane/der taneli doku, f eğrisi süzgeci kaydırır; art arda çalınınca kesintisiz duyulur
function srk(buf,t,d,v,f,q=1,ty='bandpass',kn=.15,tane=20,der=0,bas=kn){
  const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=Math.max(24,Math.round(d*Math.max(tane,40))),c=new Float32Array(n);
  for(let i=0;i<n;i++){const x=i/(n-1)*d;c[i]=v*sesK*Math.sqrt(clamp(Math.min(x/bas,(d-x)/kn),0,1))*(1-der*Math.random())}c[0]=c[n-1]=0;
  s.buffer=buf;s.loop=true;b.type=ty;b.Q.value=q;f=[].concat(f);b.frequency.setValueAtTime(_clF(f[0]),t);for(let i=1;i<f.length;i++)b.frequency.exponentialRampToValueAtTime(_clF(f[i]),t+d*i/(f.length-1));
  g.gain.value=0;g.gain.setValueCurveAtTime(c,t,d);s.connect(b).connect(g).connect(mg);s.start(t,Math.random()*2);s.stop(t+d+.02);_temiz(s,g)}
const citir=(t,sn,n,v,a,b,ty='bandpass')=>{for(let i=0;i<n;i++)vur(SES.bufW,t+Math.random()*sn,.001,RN(.003,.011),v*(.25+Math.random()*Math.random()*.75),RN(a,b),0,2.2,ty)};
const damla=(t,sn,n,v,a,b,k=1.8)=>{for(let i=0;i<n;i++){const f=RN(a,b);ton(f,f*RN(1.3,k),t+Math.random()*sn,.003,RN(.014,.04),v*RN(.35,1))}};
const BS={
  // yağlı cızırtı: .5 sn'de bir çağrılır
  cizir(n=1){if(!sesOl(.8))return;const t=_at(),k=.75+.12*n;srk(SES.bufW,t,.75,.15*k,RN(5200,6400),.5,'bandpass',.25,120,.75);srk(SES.bufP,t,.75,.05*k,1700,.7,'bandpass',.25,60,.5);citir(t,.5,5+n*2,.5,3500,7500);if(Math.random()<.3)srk(SES.bufW,t+RN(.05,.3),.3,.3*k,[7000,4200],.7,'bandpass',.22,120,.5,.02)},
  yelle(iyi=1){if(!sesOl(.6))return;const t=_at(),v=iyi?1:.55;srk(SES.bufP,t,.34,1.5*v,[260,RN(900,1150),300],1,'bandpass',.18,40,.12,.1);srk(SES.bufB,t+.02,.26,.5*v,150,.7,'lowpass',.15,40,0,.08);if(iyi){srk(SES.bufW,t+.12,.5,.1,5200,.6,'bandpass',.35,90,.7);citir(t+.1,.4,7,.55,2800,6500)}},
  tutus(){if(!sesOl(2.2,1))return;const t=_at();srk(SES.bufW,t,.26,.7,[3400,5600],1.6,'bandpass',.1,140,.85,.03);srk(SES.bufP,t+.24,1.5,1.25,[220,1300,620,300],.7,'lowpass',1.1,30,.35,.16);srk(SES.bufB,t+.24,1.7,.5,140,.8,'lowpass',1.2,14,.35,.2);citir(t+.5,1.5,20,1.1,2400,6500)},
  suDok(){if(!sesOl(2.3,1))return;const t=_at();srk(SES.bufP,t,2.2,.6,[700,900,1300],1,'bandpass',.3,90,.7,.12);srk(SES.bufP,t,2.2,.4,[420,620,1000],5,'bandpass',.3,70,.6,.12);srk(SES.bufW,t,2.2,.07,3600,.7,'bandpass',.3,110,.8,.12);damla(t+.08,2,60,.15,420,1100,2);damla(t+.3,1.8,24,.07,1100,2100,1.6)},
  // kaynama .45 sn'de bir, k: 0-1
  kayna(k){if(!sesOl(.8))return;const t=_at();srk(SES.bufW,t,.7,.01+.05*k,6200,1.6,'bandpass',.25,60,.3);srk(SES.bufB,t,.7,.22+.16*k,260,2,'bandpass',.25,14,.4);damla(t,.45,3+k*13|0,.12+.16*k,240,560,1.9);for(let i=0;i<k*4;i++)vur(SES.bufP,t+Math.random()*.45,.004,.03,.5*k,RN(300,520),700,4)},
  // çay .15 sn'de bir, b: bardağın doluluğu
  cay(b){if(!sesOl(.35))return;const t=_at(),f=800*Math.pow(2.6,b);srk(SES.bufW,t,.3,.1,2900,1,'bandpass',.14,120,.85);srk(SES.bufP,t,.3,.36,f,5,'bandpass',.14,110,.75);damla(t,.15,7,.17,f*.8,f*1.5,1.6);damla(t,.15,3,.06,2400,3800,1.3)},
  kazik(){if(!sesOl(.4,1))return;const t=_at(),p=RN(.94,1.07);[[1120,.1,.13],[1870,.075,.1],[2740,.05,.075],[3910,.03,.05]].forEach(([f,v,d])=>ton(f*p,f*p*.995,t,.001,d,v));vur(SES.bufW,t,.001,.012,.9,4200,3200,1);vur(SES.bufP,t,.002,.07,1.3,260,150,1,'lowpass');ton(145*p,68,t,.002,.08,.4)},
  bez(){if(!sesOl(.5))return;const t=_at();srk(SES.bufW,t,RN(.3,.42),.3,[1500,RN(2600,3600),1300],.8,'bandpass',.15,60,.85,.05);srk(SES.bufP,t,.3,.35,500,.8,'bandpass',.15,40,.6,.05)},
  cubuk(){if(!sesOl(.3))return;const t=_at(),f=RN(1500,1900);for(const d of[0,RN(.06,.09)]){vur(SES.bufW,t+d,.001,.018,.8,f,f*.9,7);ton(f*1.6,f*1.58,t+d,.001,.06,.05)}},
  // kamp ateşi 1 sn'de bir
  ates(k=1){if(!sesOl(1.4))return;const t=_at();srk(SES.bufB,t,1.4,.75*k,RN(200,280),.6,'lowpass',.4,7,.35);srk(SES.bufP,t,1.4,.2*k,RN(650,1000),.7,'bandpass',.4,9,.5);citir(t,1,8+Math.random()*6|0,.75*k,2200,6500);if(Math.random()<.35){const a=t+RN(.1,.9);vur(SES.bufW,a,.001,.022,.9*k,RN(900,1500),700,2);citir(a,.12,5,.6*k,2500,6000)}},
  // kürek: dalış, suyu itme, damlama
  kurek(){if(!sesOl(1.7))return;const t=_at();vur(SES.bufP,t,.012,.13,1.1,520,280,.9);srk(SES.bufP,t+.05,.95,.85,[300,RN(800,950),380],.9,'bandpass',.5,26,.45,.2);srk(SES.bufW,t+.15,.7,.07,2600,.7,'bandpass',.4,50,.7,.2);damla(t+.9,.6,8,.055,700,1300,1.5);if(Math.random()<.6)srk(SES.bufP,t+.1,.22,.5,[430,560],14,'bandpass',.1,60,.7,.05)},
  tahta(){if(!sesOl(.3))return;const t=_at();vur(SES.bufP,t,.002,.07,1.6,240,150,1.4);ton(150,88,t,.002,.07,.3);vur(SES.bufW,t,.001,.012,.35,1300,900,2)},
  // iri gövde suya: çarpma, sıçrama, dipte kabarcık
  cup(){if(!sesOl(2.4,1))return;const t=_at();ton(115,46,t,.003,.16,.5);vur(SES.bufB,t,.004,.2,1,170,80,.8,'lowpass');srk(SES.bufW,t,1.15,.5,[1900,1100,2400],.5,'bandpass',1,60,.4,.012);srk(SES.bufP,t+.02,.8,.9,[700,380],.7,'bandpass',.65,30,.3,.02);srk(SES.bufB,t+.25,1.4,.5,420,.8,'lowpass',.9,14,.5,.2);damla(t+.3,1.5,20,.09,240,620,2);damla(t+.5,1.3,9,.05,900,1700,1.4)},
  // iki zar: tahtada seken, sıklaşan vuruşlar
  zar(){if(!sesOl(.9,1))return;const t=_at();for(const b of[0,RN(.035,.08)]){let a=b,s=RN(.13,.17),v=1;for(let i=0;i<8;i++){const f=RN(.84,1.18);vur(SES.bufW,t+a,.001,.008,1.2*v,2900*f,2600*f,5);vur(SES.bufW,t+a,.001,.02,1.5*v,1150*f,1000*f,6);vur(SES.bufP,t+a,.001,.035,1*v,420*f,300,2.5);a+=s;s*=RN(.62,.72);v*=.77}}},
  kop(){if(!sesOl(.6,1))return;const t=_at();vur(SES.bufW,t,.0005,.014,1.6,2600,2200,.7,'highpass');vur(SES.bufW,t+.011,.001,.01,1,5200,4200,1.4);vur(SES.bufP,t,.001,.03,1,900,500,2);ton(880,260,t,.001,.09,.08,'triangle');srk(SES.bufP,t+.05,.45,.75,[2200,1100,500],1.6,'bandpass',.35,40,.35,.04)},
  topa(){if(!sesOl(.4,1))return;const t=_at(),p=RN(.92,1.1);vur(SES.bufW,t,.001,.02,1.7,1800*p,1400,1.1);vur(SES.bufP,t,.002,.06,1.5,640*p,420,1.5);ton(205*p,105*p,t,.001,.15,.34);vur(SES.bufP,t+.004,.003,.16,1.1,250*p,190*p,7)},
  // karpuz: kabuk çatlar, bıçak ıslak etten kayar
  karpuz(){if(!sesOl(1,1))return;const t=_at();vur(SES.bufP,t,.002,.06,1.5,420,260,1.3);citir(t,.14,12,1.1,1200,3800);srk(SES.bufP,t+.1,.5,1,[1900,1200,700],1.5,'bandpass',.28,34,.8,.06);damla(t+.15,.5,16,.11,360,950,1.8);vur(SES.bufP,t+.64,.002,.05,1.1,300,190,1.5)}
};
for(const[k,v]of Object.entries({cizir:.9,tutus:.45,yelle:.55,suDok:1.1,kayna:.5,cay:1.7,kazik:.5,bez:1.1,ates:.42,kurek:1.2,tahta:.6,cup:.62,zar:1.5,kop:.48,topa:.75,karpuz:1.5})){const f=BS[k];BS[k]=(...a)=>{sesK=v;f(...a);sesK=1}}
BARAJ.ses=BS;
const gece=()=>S.t>=(S.winter?17.5:19)||S.t<5;

/* ---------- laflar: her kişi sırayla söyler, liste bitmeden tekrar etmez ---------- */
const LAF={
  'Nurcan Abla':['Hoş geldin gardaş, hele bir çayımız var, otur da iç.','Bu havada evde durulur mu? Toplandık geldik baraja.','Dolmayı evde sardım, burada sadece ısıtıyoruz.','Çocuklar suya yanaşmasın diye gözüm hep orada.','Geçen hafta rüzgâr örtüyü göle uçurdu, Rıza yüzüp aldı.','Giderken çöpümüzü alıyoruz, burası hepimizin.','Anam derdi ki piknikte ekmek çok, tuz az götürülmez.','Şu karşı yamaca akşam güneşi vurunca seyrine doyum olmaz.'],
  'Rıza Abi':['Ben mangalın başına geçmem gardaş, hanım yaktırmıyor.','Top oynayacaksan uşaklar hazır, ben hakemim.','Arabayı gölgeye çektin mi? Öğlene direksiyon yanar.','Bizim işyerinde pazartesi herkes bu barajı soracak.','Bir uyku kestireceğim, köfte olunca haber et.','Kayıkla fazla açılma, öğleden sonra yel çıkar.','Taş sektirmede yedi yaparım ben, inanmazsan say.','Semaveri boş bırakma, suyu çekerse vay hâlimize.'],
  'Mangalcı Satılmış Amca':['Köz küllenmeden et konmaz yeğenim, acele etme.','Yelpazeyi tıkır tıkır sallayacaksın, hırsla değil.','Köfte iki kere çevrilir, beş kere değil.','Duman bana geliyorsa köfte de bana gelir, kaide budur.','Balığı közde pişir, derisi kızarınca bil ki olmuştur.','Sucuğun yağı damlayıp alev yaparsa biraz kenara çek.','Elli yıldır mangal yakarım, hâlâ kaşım ütülür.','Biberi en sona koyan, ekmeğin arasını boş yer.','Ateşin başında söz az, göz köz üstünde olur.'],
  'Balıkçı Cemal':['Sabah ayazında sazan daha iyi vuruyor.','İskelenin ucundan at, orası derince.','Şamandıra titrerse bekle, batınca çek.','Bugün üç tane aldım, ikisini geri saldım.','Tuttuğunu mangala atarsan tadı barajda başka olur.','Suyun rengi bulanıksa yayın kıpırdar derler.','Sabırsız adama balık da küser gardaş.','Bu göl doğru tutarsan kimseyi boş çevirmez.'],
  'Büfeci Ayten':['Buyur, kömürüm kuru, közü hemen tutar.','Köfteyi sabah yoğurdum, soğanı bol.','Karpuzlar suyun içinde soğudu, vur bak, tok ses verir.','Çay benden değil semaverden, o da bedava.','Akşama kalacaksan hırka al, göl kenarı serin olur.','Uçurtmayı Elif\'ten iste, ipi sağlamdır.','Çöp kutusu şurada, poşeti yere bırakan olmasın.'],
  'Elif':['Abi uçurtmam geçen sefer ta karşıya kaçtı!','Top yere değerse sayı sayılmaz, baştan.','Ben beş sektirdim, Yusuf iki!','Gece yıldız kayınca dilek tutuyom ben.','Annem suya girme dedi, sadece ayağımı soktum.','Karpuzun göbeği benim, şimdiden söyleyim.'],
  'Yusuf':['Bana bir top at, bak nasıl karşılıyom!','Kayıkta kürek ağır geliyo, sen çek.','Çadırda yatacaz mı? Ben korkmam.','Elif hep kendi saydığını doğru sanıyo.','Köfte ne zaman olacak, karnım zil çalıyo.','Kurbağa gördüm, kocaman!'],
  'Zarcı Nuri Amca':['Gel hele, bir el atalım, çayı yenilene.','Zar küser yeğenim, üflemeden at.','Otuz sene oldu, hâlâ altı altıyı beklerim.','Burada para pul yok, hatırına oynarık.','Yenilen semaveri doldurur, kaide bu.'],
  'Piknikçi Hasan Dede':['Burası eskiden tarlaydı, su altında kaldı köşesi.','Semaver çayı acele sevmez evlat.','Çamlıgöze sessizdir, kafa dinlemeye birebir.','Dizim ağrımasa ben de bir taş sektirirdim.','Odun közü olsun, gerisi kolay.','Akşam oldu mu kurbağalar konsere başlar.']};
const sira={};
function laf(ad){const L=LAF[ad];let q=sira[ad];if(!q||!q.length){q=sira[ad]=L.map((_,i)=>i).sort(()=>Math.random()-.5);if(L.length>1&&q[q.length-1]===sira[ad+'_']){q.unshift(q.pop())}}const i=q.pop();sira[ad+'_']=i;return L[i]}
BARAJ.LAF=LAF;BARAJ.laf=laf;
const kisiler={};
function kisi(yer,ad,u,v,ry,o,extra={}){const p=yer.w(u,v),n=npc(ad,p[0],p[1],ry,o,()=>[[laf(ad)]],{duz:1,...extra});n.tip=o.m;kisiler[ad]=n;return n}
const tepki=(l,ms=4200)=>{const[ad,s]=l[Math.random()*l.length|0];toast(ad+': '+s,'k',ms);const n=kisiler[ad];if(n&&n.g.an){uzan(n.g,.25,1.5,-.4);n.g.an.rt=.62}};

/* ---------- çizim yardımcıları (yerel eksen: x=u, z=-v) ---------- */
let Y=null,L=null;// kurulan yer ve parça listesi
const kutu=(u,v,w,d,h,y0,c,ry=0)=>bx(L,w,h,d,u,Y.y(u,v)+y0+h/2,-v,c,0,ry);
const direk=(u,v,r,h,c,y0=0)=>cy(L,r,h,u,Y.y(u,v)+y0+h/2,-v,c);
const engel=(u,v,w,d,h=1.1)=>{const p=Y.w(u,v);boxCollider(p[0],p[1],w,d,Y.th,H(p[0],p[1])-.3,h+.3)};
const yer_=(u0,u1,v0,v1,c,yk=.03,ad=3)=>{// zemine serili döşeme
  const nu=Math.ceil((u1-u0)/ad),nv=Math.ceil((v1-v0)/ad),g=new THREE.PlaneGeometry(1,1,nu,nv).toNonIndexed(),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const u=u0+(P.getX(i)+.5)*(u1-u0),v=v0+(P.getY(i)+.5)*(v1-v0);P.setXYZ(i,u,Y.y(u,v)+yk,-v)}g.computeVertexNormals();put(L,g,0,0,0,c)};
function masa(u,v,uz=1.7){const y=0;kutu(u,v,uz,.85,.07,.72+y,0x9a6b42);for(const s of[-1,1]){kutu(u+s*(uz/2-.18),v,.09,.6,.72,0,0x6d4a2e);
    kutu(u,v+s*.75,uz,.3,.06,.42,0x8a5d38);for(const t of[-1,1])kutu(u+t*(uz/2-.2),v+s*.75,.08,.24,.42,0,0x5f4029)}engel(u,v,uz,1.8,.8)}
function ocak(u,v){for(const s of[-1,1])for(const t of[-1,1])direk(u+s*.34,v+t*.16,.025,.72,0x35383c);
  kutu(u,v,.86,.44,.04,.70,0x2b2e32);for(const t of[-1,1])kutu(u,v+t*.22,.86,.03,.17,.72,0x3c4045);for(const s of[-1,1])kutu(u+s*.43,v,.03,.44,.17,.72,0x3c4045);engel(u,v,.9,.5,.9)}
function cardak(u,v){for(const s of[-1,1])for(const t of[-1,1]){direk(u+s*2,v+t*1.7,.09,2.5,0x7a5232);engel(u+s*2,v+t*1.7,.2,.2,2.5)}
  const y=Y.y(u,v);for(const t of[-1,1])bx(L,4.7,.08,2.15,u,y+2.78,-(v+t*1.0),0x9b4a34,-t*.22);bx(L,4.75,.1,.16,u,y+3.03,-v,0x7a3a2a);
  for(const t of[-1,1])kutu(u,v+t*1.7,4.2,.12,.14,2.44,0x6d4a2e)}
function cop(u,v){direk(u,v,.24,.72,0x2f6b43);direk(u,v,.27,.07,0x21472e,.72);engel(u,v,.5,.5,.8)}
function lambaDirek(u,v){direk(u,v,.05,3,0x3a4048);kutu(u,v,.22,.22,.22,3,0xffe6a0)}
function tabelaKucuk(u,v,yz,ry){const T=label(yz,'#fff','#6d3a22'),m=new THREE.Mesh(new THREE.PlaneGeometry(.3*T.r,.3),new THREE.MeshLambertMaterial({map:T.t,side:THREE.DoubleSide}));m.position.set(u,Y.y(u,v)+1.35,-v);m.rotation.y=ry||0;direk(u,v,.04,1.25,0x6b4a30);return m}
function kayikGeo(l,renk){// yuvarlak karinalı tekne; baş -z yönünde sivri
  const Z=[-1.72,-1.5,-1.15,-.7,-.2,.35,.9,1.25,1.42],W=[.04,.27,.52,.68,.74,.74,.68,.58,.46],n=8;
  const yuz=(ic,col)=>{const P=[],nk=(i,j)=>{const a=-Math.PI/2+j/n*Math.PI,w=W[i]-(ic?.05:0),uc=Math.pow(Math.abs(Z[i])/1.72,3),ust=.5+uc*.16,dip=(ic?.08:.02)+uc*.17;
      return[Math.sin(a)*w,ust-Math.pow(Math.max(0,Math.cos(a)),.55)*(ust-dip),Z[i]-(ic?Math.sign(Z[i])*.04:0)]};
    for(let i=0;i<Z.length-1;i++)for(let j=0;j<n;j++){const a=nk(i,j),b=nk(i+1,j),c=nk(i+1,j+1),d=nk(i,j+1);P.push(...a,...b,...d,...d,...b,...c)}
    if(ic!=2){const i=Z.length-1;for(let j=1;j<n;j++)P.push(...nk(i,0),...nk(i,j),...nk(i,j+1))}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();put(l,g,0,0,0,col)};
  yuz(0,renk);yuz(1,0xb08a5a);
  for(const s of[-1,1])for(let i=0;i<Z.length-1;i++){const x0=s*(W[i]-.015),x1=s*(W[i+1]-.015),y0=.5+Math.pow(Math.abs(Z[i])/1.72,3)*.16,y1=.5+Math.pow(Math.abs(Z[i+1])/1.72,3)*.16,dx=x1-x0,dz=Z[i+1]-Z[i],dy=y1-y0;
    bx(l,.085,.055,Math.hypot(dx,dy,dz)+.03,(x0+x1)/2,(y0+y1)/2,(Z[i]+Z[i+1])/2,0xf0e6d0,-Math.atan2(dy,dz),Math.atan2(dx,dz),0)}
  bx(l,.94,.055,.08,0,.52,1.42,0xf0e6d0);bx(l,.72,.04,2.3,0,.13,0,0x7a5232);for(const[z,w]of[[-.55,1.24],[.45,1.3],[1.15,1.08]])bx(l,w,.055,.24,0,.35,z,0x9a6b42)}

/* ---------- ağaç ---------- */
function agac(yer,u,v,t=1,s=.9){const p=yer.w(u,v),o={x:p[0],z:p[1],y:H(p[0],p[1])-.05,t,s,r:hash(u,v)*TAU},k=Math.floor(o.x/40)*1000+Math.floor(o.z/40);(tGrid.get(k)||tGrid.set(k,[]).get(k)).push(o)}

/* ---------- ot biçilen yerler: döndürülmüş dikdörtgenler ---------- */
const BICIK=[];
const bicik=(yer,u0,u1,v0,v1)=>BICIK.push([yer,u0,u1,v0,v1,(u0+u1)/2,(v0+v1)/2]);
function otKes(){const eski=cimYok;cimYok=function(x,z){
  for(const[Q,u0,u1,v0,v1]of BICIK){const dx=x-Q.ox,dz=z-Q.oz;if(dx*dx+dz*dz>4900)continue;const u=dx*Q.sx+dz*Q.sz,v=dx*Q.nx+dz*Q.nz;if(u>u0-.6&&u<u1+.6&&v>v0-.6&&v<v1+.6)return true}
  return eski(x,z)}}

/* ---------- süs: ağaç, çim, araba, salıncak, hamak, sepet ---------- */
const gTop=new THREE.IcosahedronGeometry(1,1),gTas=new THREE.IcosahedronGeometry(1,0),gTekerlek=new THREE.CylinderGeometry(1,1,1,10);
const top_=(x,y,z,a,b,c,col,ry=0)=>put(L,gTop,x,y,z,col,0,ry,0,a,b,c);
function sogut(u,v,o=1){const y=Y.y(u,v),r=i=>hash(u*3+i,v*5+i);
  cy(L,.17*o,2.4*o,u,y+1.2*o,-v,0x6d5a42);for(const s of[-1,1])cy(L,.08*o,1.5*o,u+s*.45*o,y+2.6*o,-v,0x6d5a42,0,0,-s*.65);
  for(const[a,h,b,k]of[[0,3.7,0,1.5],[-1.1,3.15,.3,1.05],[1.15,3.2,-.2,1.1],[.15,3.1,1.05,1],[-.2,3.25,-1.1,1]])top_(u+a*o,y+h*o,-v+b*o,k*o,k*.72*o,k*o,h>3.5?0x8fab55:0x7d9c49,r(k));
  for(let i=0;i<34;i++){const a=r(i)*TAU,k=(1.3+r(i+40)*.75)*o,boy=(.9+r(i+80)*1.1)*o;bx(L,.09,boy,.025,u+Math.cos(a)*k,y+3.2*o-boy/2,-v+Math.sin(a)*k,i%3?0x93ad58:0x7b9947,0,-a+Math.PI/2)}
  engel(u,v,.4*o,.4*o,2.4)}
function kavak(u,v,o=1){const y=Y.y(u,v);cy(L,.12*o,1.6*o,u,y+.8*o,-v,0xb7b2a0);
  top_(u,y+3.3*o,-v,.85*o,2.3*o,.85*o,0x6f9343,u);top_(u,y+5*o,-v,.55*o,1.6*o,.55*o,0x7da04c,v);engel(u,v,.3,.3,2)}
const CIM={p:[],c:[]};// kenarı eriyen çim lekeleri: tek saydam ağ, renk köşede
function cimLeke(u,v,a,b,c){const n=28,K=[0,.35,.7,1,1.32],AL=[.96,.95,.88,.5,0],R=new THREE.Color(c),nk=(i,k)=>{const t=i/n*TAU,r=k*(1+(hash(u+i%n,v)-.5)*.34),x=u+Math.cos(t)*a*r,z=v+Math.sin(t)*b*r;return[x,Y.y(x,z)+.022+(1-k)*.004,-z]};
  const ko=(i,k)=>{const p=nk(i,K[k]),t=.9+hash(Math.round(p[0]*3),Math.round(p[2]*3))*.2;CIM.p.push(...p);CIM.c.push(R.r*t,R.g*t,R.b*t,AL[k])};
  for(let i=0;i<n;i++)for(let k=0;k<4;k++){ko(i,k);ko(i,k+1);ko(i+1,k+1);if(k){ko(i,k);ko(i+1,k+1);ko(i+1,k)}}
  const C2=new THREE.Color(c).multiplyScalar(.86).getHex();
  for(let i=0;i<a*b*1.2;i++){const t=hash(i,u)*TAU,k=Math.sqrt(hash(v,i))*1.05,x=u+Math.cos(t)*a*k,z=v+Math.sin(t)*b*k,y=Y.y(x,z);for(let j=0;j<3;j++)bx(L,.018,.07+hash(i,j)*.06,.018,x+(hash(j,i)-.5)*.16,y+.05,-z+(hash(i+j,2)-.5)*.16,j?C2:c,(hash(i,j+3)-.5)*.5,0,(hash(j+4,i)-.5)*.5)}
  bicik(Y,u-a*.8,u+a*.8,v-b*.8,v+b*.8)}
// yuvarlak hatlı park etmiş araba (markasız)
function parkAraba(u,v,renk,yon){const y=Y.y(u,v),ekle=(nk,en,col,pah,yy=0)=>{const s=new THREE.Shape();s.moveTo(nk[0][0],nk[0][1]);for(let i=1;i<nk.length;i++)s.lineTo(nk[i][0],nk[i][1]);
    const g=new THREE.ExtrudeGeometry(s,{depth:en-2*pah,bevelThickness:pah,bevelSize:pah,bevelSegments:2,curveSegments:1});g.translate(0,0,-(en-2*pah)/2);g.rotateY(Math.PI/2*yon);put(L,g,u,y+yy,-v,col)};
  ekle([[-1.95,.42],[1.95,.42],[2,.78],[1.5,.94],[.75,1.0],[-1.9,1.02],[-2,.75]],1.68,renk,.11);
  ekle([[-1.25,1.06],[.72,1.06],[.18,1.46],[-1,1.48]],1.52,0x2c3a46,.08);
  ekle([[-1.02,1.5],[.16,1.48],[.05,1.55],[-.92,1.57]],1.5,renk,.06);
  for(const a of[-1.25,1.28])for(const t of[-1,1]){const x=u+t*.78,z=-v-a*yon;put(L,gTekerlek,x,y+.34,z,0x1d1f22,0,0,Math.PI/2,.34,.24,.34);put(L,gTekerlek,x+t*.13,y+.34,z,0xc4c8cc,0,0,Math.PI/2,.17,.03,.17)}
  for(const t of[-1,1]){bx(L,.34,.13,.06,u+t*.52,y+.72,-v-2.1*yon,0xfff1c0);bx(L,.34,.13,.06,u+t*.55,y+.8,-v+2.1*yon,0xb02a24)}
  engel(u,v,1.8,4.2,1.4)}
function salincak(u,v){const y=Y.y(u,v);for(const s of[-1,1]){for(const t of[-1,1])cy(L,.055,2.5,u+s*1.7,y+1.18,-v+t*.42,0x2f6f8a,-t*.36);engel(u+s*1.7,v,.2,1.1,2)}
  cy(L,.06,3.6,u,y+2.34,-v,0x2f6f8a,0,0,Math.PI/2);for(const[s,c]of[[-.7,0xd8452c],[.7,0xe8a832]]){for(const t of[-.24,.24])cy(L,.012,1.75,u+s+t,y+1.46,-v,0x6a6e72);bx(L,.56,.06,.26,u+s,y+.6,-v,c)}}
function hamak(u0,u1,v){const y=Y.y((u0+u1)/2,v),n=12,P=[];for(const u of[u0,u1]){cy(L,.13,1.9,u,Y.y(u,v)+.95,-v,0x6d5a42);engel(u,v,.3,.3,1.8)}
  const nk=(i,t)=>{const k=i/n,u=u0+.5+(u1-u0-1)*k,s=Math.sin(k*Math.PI);return[u,y+1.15-s*.55+Math.abs(t)*s*.16,-v+t*(.1+s*.36)]};
  for(let i=0;i<n;i++){const a=[nk(i,-1),nk(i,0),nk(i,1)],b=[nk(i+1,-1),nk(i+1,0),nk(i+1,1)],g=new THREE.BufferGeometry(),Q=[];for(let j=0;j<2;j++)Q.push(...a[j],...b[j],...a[j+1],...a[j+1],...b[j],...b[j+1]);
    g.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(24),2));g.computeVertexNormals();put(L,g,0,0,0,i%3==0?0xf0e6d0:i%3==1?0xc0503a:0x2e7c8c)}
  for(const[a,b]of[[u0,u0+.5],[u1,u1-.5]])cy(L,.012,Math.hypot(b-a,.15),(a+b)/2,y+1.22,-v,0xe8e4da,0,0,Math.PI/2-(b-a)*.5)}
function sepet(u,v){const y=Y.y(u,v);cy(L,.24,.24,u,y+.16,-v,0xb08a52);cy(L,.26,.04,u,y+.28,-v,0x8a6434);put(L,new THREE.TorusGeometry(.2,.025,5,10,Math.PI),u,y+.29,-v,0x8a6434);
  bx(L,.3,.05,.2,u+.05,y+.31,-v+.02,0xf0e6d0,0,.4)}
function ortuSus(u,v,c1,c2,don){const y=Y.y(u,v),ca=Math.cos(don),sa=Math.sin(don);for(let i=0;i<5;i++)for(let j=0;j<4;j++){const a=(i-2)*.4,b=(j-1.5)*.4,x=u+a*ca-b*sa,z=v+a*sa+b*ca;bx(L,.4,.012,.4,x,Y.y(x,z)+.045,-z,(i+j)%2?c1:c2,0,don)}
  sepet(u+.45,v+.25);cy(L,.07,.22,u-.4,y+.17,-v+.1,0xd8e4e8);cy(L,.17,.03,u-.05,y+.07,-v-.2,0xe8e4da);sp(L,.07,.06,.07,u-.05,y+.12,-v-.2,0xd83a2a)}
// mangal yanındaki malzeme masası: kömür çuvalı, ekmek, tuz, maşa, yelpaze
function malzeme(u,v){const y=Y.y(u,v);kutu(u,v,.72,.52,.04,.72,0x9a6b42);for(const s of[-1,1])for(const t of[-1,1])direk(u+s*.31,v+t*.2,.025,.72,0x5f4029);kutu(u,v,.66,.46,.025,.24,0x7a5232);
  cy(L,.2,.36,u,y+.45,-v,0x7a6448);top_(u,y+.65,-v,.18,.08,.18,0x1c1a19);for(let i=0;i<5;i++)put(L,gTas,u+(hash(i,3)-.5)*.24,y+.72,-v+(hash(i,4)-.5)*.2,0x232120,i,i,0,.05,.045,.05);
  top_(u-.18,y+.82,-v+.08,.17,.07,.09,0xd8a85c,.5);top_(u-.14,y+.82,-v-.1,.16,.065,.085,0xc89448,-.3);cy(L,.03,.1,u+.22,y+.81,-v+.12,0xf0eee6);
  bx(L,.04,.015,.36,u+.14,y+.77,-v-.04,0xb9c0c4,0,.25);bx(L,.04,.015,.36,u+.19,y+.77,-v-.04,0xb9c0c4,0,.42);bx(L,.2,.02,.22,u+.25,y+.775,-v-.1,0xd9b77a,0,.6);engel(u,v,.7,.5,.9)}
function bufeKur(u,v){const y=Y.y(u,v),b=(w,h,d,x,yy,z,c,rz)=>bx(L,w,h,d,u+x,y+yy,-v+z,c,0,0,rz),E=0xd9c7a0;// z: + göle doğru
  b(3.4,2.4,.14,0,1.2,-1.03,E);for(const s of[-1,1]){b(.14,2.4,2.2,s*1.63,1.2,0,E);b(.4,1.35,.14,s*1.5,1.72,1.03,E)}
  b(3.4,1.05,.14,0,.52,1.03,0xc0ac84);for(let i=0;i<9;i++)b(.05,.9,.03,-1.48+i*.37,.52,1.11,0x9a7a48);b(3.4,.22,.14,0,2.3,1.03,E);b(3.55,.09,.5,0,1.08,1.22,0x8a5a34);
  for(const h of[1.35,1.75]){b(3.1,.05,.3,0,h,-.82,0x7a5232);for(let i=0;i<13;i++){const x=-1.42+i*.236,c=[0xd8452c,0xe8a832,0x3f8a4a,0xf0e6d0,0x2e7c8c][(i*3+(h>1.5?1:0))%5];if(i%3)cy(L,.065,.2,u+x,y+h+.125,-v-.82,c);else b(.17,.24,.17,x,h+.145,-.82,c)}}
  for(let i=0;i<5;i++){cy(L,.07,.16,u-1.1+i*.3,y+1.21,-v+1.2,i%2?0xe8a832:0xd83a2a);cy(L,.075,.03,u-1.1+i*.3,y+1.3,-v+1.2,0xf0eee6)}top_(u+.85,y+1.2,-v+1.2,.24,.08,.13,0xd8a85c);
  b(3.8,.14,2.9,0,2.47,-.1,0x8f3a2a);b(3.9,.08,.2,0,2.56,-1.5,0x7a3020);
  for(let i=0;i<8;i++){const x=-1.68+i*.48,c=i%2?0xf0e6d0:0xb3392e;bx(L,.48,.04,.86,u+x,y+2.24,-v+1.62,c,.38);bx(L,.44,.15,.025,u+x,y+2.0,-v+2.02,c);bx(L,.24,.09,.025,u+x,y+1.89,-v+2.02,c)}
  // buzdolabı
  b(.72,1.75,.64,-2.14,.9,.55,0xeef0f2);b(.6,1.25,.04,-2.14,1.04,.89,0x9cc4d4);for(const h of[.52,.94,1.36]){b(.6,.03,.06,-2.14,h,.9,0xdfe3e6);for(let i=0;i<4;i++)cy(L,.045,.24,u-2.34+i*.135,y+h+.14,-v+.91,[0xe8a832,0x3f8a4a,0xd8452c,0xf4f2ec][(i+Math.round(h*5))%4])}b(.04,.5,.05,-1.84,1.1,.93,0x55595e);
  // karpuz kasası ve tabureler
  b(.8,.3,.62,2.15,.15,.75,0x8a6434);for(let i=0;i<5;i++)top_(u+2.15+((i%3)-1)*.22,y+.4+(i>2?.22:0),-v+.75+(i>2?0:(i%2)*.18-.1),.17,.15,.17,i%2?0x2f6b35:0x3c7a3a);
  engel(u,v,3.5,2.4,2.6);engel(u+2.15,v-.75,.85,.7,.6);engel(u-2.14,v-.55,.75,.65,1.8)}
// bütün yazılar tek dokuda: büfe adı, fiyat listesi, iskele ve otopark tabelaları
function yazilar(){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),l=[];
  const ciz=(x,y,w,h,en,px,py,pz)=>{const q=new THREE.PlaneGeometry(en,en*h/w),uv=q.attributes.uv;for(let i=0;i<4;i++)uv.setXY(i,(x+uv.getX(i)*w)/512,1-(y+(1-uv.getY(i))*h)/512);put(l,q,px,py,pz,0xffffff)};
  const levha=(y,yazi,renk)=>{g.fillStyle=renk;g.fillRect(0,y,512,88);g.strokeStyle='#f0e6d0';g.lineWidth=5;g.strokeRect(6,y+6,500,76);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 62px "Barlow Condensed",sans-serif';g.fillText(yazi,256,y+47)};
  levha(0,'BARAJ BÜFESİ','#8f2b22');levha(90,'İSKELE','#6d3a22');levha(180,'OTOPARK','#6d3a22');
  g.fillStyle='#223326';g.fillRect(0,272,300,240);g.strokeStyle='#8a5a34';g.lineWidth=10;g.strokeRect(5,277,290,230);g.textBaseline='middle';
  g.font='800 30px "Barlow Condensed",sans-serif';g.fillStyle='#ffd97a';g.textAlign='center';g.fillText('FİYATLAR',150,301);g.font='600 27px "Barlow Condensed",sans-serif';
  MAL.forEach((m,i)=>{const y=336+i*29;g.fillStyle='#f4f2ec';g.textAlign='left';g.fillText(m[1].replace(' (3 şiş)',''),22,y);g.textAlign='right';g.fillText(m[2]+' ₺',280,y)});
  const{u,v}=N.bufeY,y=Y.y(u,v);ciz(0,0,512,88,2.3,u,y+2.86,-(v-1.36));bx(L,2.4,.46,.05,u,y+2.86,-(v-1.32),0x6d4a2e);
  {const q=v-1.9,a=u+3.1,h=Y.y(a,q);ciz(0,272,300,240,1.15,a,h+1.05,-q+.04);bx(L,1.2,.98,.05,a,h+1.05,-q,0x6d4a2e);for(const k of[-1,1])direk(a+k*.52,q,.03,.6,0x5f4029);engel(a,q,1.2,.2,1.4)}
  for(const[yy,tu,tv]of[[90,8,5],[180,-14,28]]){direk(tu,tv,.04,1.25,0x6b4a30);ciz(0,yy,512,88,1.5,tu,Y.y(tu,tv)+1.35,-tv+.045);bx(L,1.54,.3,.05,tu,Y.y(tu,tv)+1.35,-tv,0x6d4a2e)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;grp.add(new THREE.Mesh(merge(l),new THREE.MeshLambertMaterial({map:t,emissive:0x333333,emissiveMap:t})))}

/* ---------- kişiler tek çizim: üç doku tek atlasta ---------- */
const TEK={};
function tekCizim(n){const g=n.g,o=g.mesh,m=n.tip;if(!o||!m)return;
  let T=TEK[m];if(!T){const ins=CH.insan[m],c=document.createElement('canvas');c.width=1536;c.height=1024;const q=c.getContext('2d');
    q.drawImage(texC[ins.ten].image,0,0,1024,1024);q.drawImage(texC[m+'_c'].image,1024,0,512,512);q.drawImage(texC[m+'_a'].image,1024,512,512,256);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
    const LG=geoC[ins.ref||m].map(a=>{const h=new THREE.BufferGeometry();for(const k in a.attributes)h.setAttribute(k,a.attributes[k]);h.setIndex(a.index);
      const uv=a.attributes.uv,grup=new Uint8Array(uv.count),U2=new Float32Array(uv.count*2),I=a.index.array;for(const gr of a.groups)for(let i=gr.start;i<gr.start+gr.count;i++)grup[I[i]]=gr.materialIndex;
      for(let i=0;i<uv.count;i++){const k=grup[i],sx=k?1024:0,sy=k==2?512:0,w=k?512:1024,hh=k==0?1024:k==1?512:256;U2[i*2]=(sx+clamp(uv.getX(i),0,1)*w)/1536;U2[i*2+1]=1-(sy+(1-clamp(uv.getY(i),0,1))*hh)/1024}
      h.setAttribute('uv',new THREE.BufferAttribute(U2,2));return h});
    T=TEK[m]={LG,mat:new THREE.MeshLambertMaterial({map:t,alphaTest:.42,side:THREE.DoubleSide})}}
  o.material=T.mat;o.geometry=T.LG[g.li||0];
  // yakın ayrıntı yalnız konuşma mesafesinde, 14 m ötesi en sade ağ
  const w=new V3;g.lod=i=>{const d=cam.position.distanceTo(w.setFromMatrixPosition(g.matrixWorld));i=d<3.6?0:d<14?1:2;if(i!=g.li){g.li=i}if(o.geometry!==T.LG[i])o.geometry=T.LG[i]}}

/* ---------- kurulum ---------- */
const N={};// oynanan nesnelerin yerleri
BARAJ.N=N;
function kurAna(){
  Y=A;L=[];grp=new THREE.Group();grp.position.set(A.ox,0,A.oz);grp.rotation.y=A.th;scene.add(grp);
  su=lakeAt(...A.w(0,-8))||840;A.su=su;
  // zemin: otopark, patika, ateş yeri
  yer_(-38,-15,27,37.5,0x8f877a);for(let u=-36;u<=-18;u+=3.6)yer_(u,u+.12,28,33,0xd8d2c4,.05);
  yer_(-26,34,11.2,12.6,0xa89678,.04);yer_(-27,-25.4,12.6,28,0xa89678,.04);yer_(5.2,6.8,3,11.2,0xa89678,.04);
  // iskele
  const ust=su+.72;N.iskele={u:6,v0:4,v1:-11,ust};
  {const u=6,v=-3.5,boy=15,en=2.2;for(let z=4-.16;z>-11;z-=.34)bx(L,en,.07,.3,u,ust-.035,-z,(Math.round(z*3)&1)?0x9a7048:0x8a623e);
    for(const s of[-1,1]){bx(L,.1,.16,boy,u+s*(en/2-.08),ust-.16,-v,0x5f4029);for(let z=2;z>=-11;z-=2.6){const h=ust-Math.min(Y.y(u+s,z),ust-.4)+.2;cy(L,.09,h,u+s*(en/2),ust-h/2,-z,0x5f4029);cy(L,.07,.75,u+s*(en/2),ust+.36,-z,0x6d4a2e)}
      bx(L,.07,.07,13.2,u+s*(en/2),ust+.75,-(-4.5),0x7a5232)}
    const p=A.w(u,v),o={x:p[0],z:p[1],w:en/2+.06,d:boy/2+.06,c:Math.cos(A.th),s:Math.sin(A.th),y:ust};
    for(let i=Math.floor((p[0]-9)/20);i<=Math.floor((p[0]+9)/20);i++)for(let j=Math.floor((p[1]-9)/20);j<=Math.floor((p[1]+9)/20);j++){const k=i*5000+j;(BAS.get(k)||BAS.set(k,[]).get(k)).push(o)}
    for(const s of[-1,1]){const q=A.w(u+s*(en/2+.08),-4.6);boxCollider(q[0],q[1],.12,13,A.th,su-1.5,ust-su+2.5)}
    const q=A.w(u,-11.05);N.uc=boxCollider(q[0],q[1],en+.2,.12,A.th,su-1.5,ust-su+2.5)}
  // büfe
  N.bufeY={u:-8,v:29};N.bufe={u:-8,v:26.9};bufeKur(-8,29);
  // çardaklar ve masalar
  cardak(-20,18);masa(-20,18,2.2);cardak(-6,18);masa(-6,18,2.2);
  // mangallar
  N.mangal={yer:A,u:-14,v:9};ocak(-14,9);malzeme(-15.2,9);N.amca={u:-3,v:9};ocak(-3,9);
  // semaver masası
  {const u=2,v=17;N.semaver={yer:A,u,v};kutu(u,v,1.5,.8,.07,.74,0x9a6b42);for(const s of[-1,1])kutu(u+s*.6,v,.1,.6,.74,0,0x6d4a2e);engel(u,v,1.5,.8,.9);
    const y=Y.y(u,v)+.81;cy(L,.13,.06,u-.25,y+.03,-v,0xa8742c);cy(L,.19,.36,u-.25,y+.25,-v,0xd09a40);cy(L,.21,.04,u-.25,y+.44,-v,0xa8742c);cy(L,.05,.2,u-.25,y+.55,-v,0x8a6230);sp(L,.11,.1,.11,u-.25,y+.7,-v,0xc0503a);
    bx(L,.12,.03,.03,u-.04,y+.16,-v,0xa8742c);for(let i=0;i<3;i++){cy(L,.028,.09,u+.2+i*.14,y+.05,-v+.1,0xd8e4e8);cy(L,.045,.012,u+.2+i*.14,y+.006,-v+.1,0xf2efe8)}}
  // zar masası
  {const u=-12,v=23.5;N.zar={u,v};direk(u,v,.07,.7,0x5f4029);cy(L,.62,.07,u,Y.y(u,v)+.74,-v,0x2f6b43);for(const s of[-1,1]){direk(u+s*.95,v,.2,.44,0x8a5d38);engel(u+s*.95,v,.4,.4,.5)}engel(u,v,1.1,1.1,.8)}
  // piknik yeri, kamp, taş, uçurtma, top sahası
  N.piknik={u:14,v:17};N.cadir={u:33,v:20};N.ates={u:28,v:14};N.tas={u:19,v:2.2};N.kite={u:-31,v:12};N.top={u:17,v:29};
  {const{u,v}=N.ates;for(let i=0;i<11;i++){const a=i*TAU/11;put(L,gTas,u+Math.cos(a)*.6,Y.y(u,v)+.07,-(v+Math.sin(a)*.6),0x77716a,0,a,0,.14,.1,.12)}
    for(let i=0;i<5;i++)cy(L,.06,.8,u+Math.cos(i*1.26)*.18,Y.y(u,v)+.14,-(v+Math.sin(i*1.26)*.18),0x5a3a24,Math.PI/2-.18,0,i*1.26);
    for(const[du,dv]of[[0,1.7],[-1.7,-.2],[1.7,-.2]]){cy(L,.17,1.3,u+du,Y.y(u,v)+.2,-(v+dv),0x7a5232,du?Math.PI/2:0,0,du?0:Math.PI/2)}engel(u,v,1.1,1.1,.3)}
  {const{u,v}=N.top;yer_(u-6,u+6,v-4,v+4,0xcdb98c,.035);for(const s of[-1,1]){direk(u,v+s*4.2,.05,2.3,0xe8e4da);engel(u,v+s*4.2,.2,.2,2)}const y=Y.y(u,v);for(let i=0;i<5;i++)bx(L,.015,.015,8.4,u,y+1.45+i*.18,-v,0xf4f2ec);for(let i=-4;i<=4;i+=1.05)bx(L,.015,.74,.015,u,y+1.81,-(v+i),0xf4f2ec)}
  // taş yığını
  for(let i=0;i<40;i++){const u=N.tas.u+(hash(i,1)-.5)*4,v=.7+hash(i,2)*2.2;put(L,gTas,u,Y.y(u,v)+.02,-v,[0x9a948a,0x7d776f,0xb0a998][i%3],0,i,0,.07+hash(i,3)*.06,.028,.06+hash(i,4)*.05)}
  // bağlı ikinci kayık
  {const l=[];kayikGeo(l,0x2f6a8a);for(const g of l){g.rotateY(.06);g.translate(2.9,su-.05,7.5);L.push(g)}cy(L,.07,1.1,4.9,su+.6,6,0x5f4029)}
  // kamışlar ve kıyı taşları
  for(let i=0;i<90;i++){const u=-42+hash(i,7)*90,v=-1.6+hash(i,8)*1.9;if(u>1&&u<12||u>16&&u<23||u>-34&&u<-28)continue;const y=Y.y(u,v);if(y<su-.7)continue;for(let k=0;k<4;k++)bx(L,.03,.6+hash(i,k)*.5,.03,u+(hash(k,i)-.5)*.5,y+.35,-v+(hash(i+k,3)-.5)*.5,0x8a8a3c,(hash(k,i+5)-.5)*.35,0,(hash(k+2,i)-.5)*.35)}
  for(const[u,v]of[[-24,25],[10,23],[26,24],[-2,13.5]])cop(u,v);
  for(const[u,v]of[[-27,27],[-2,27.5],[20,14]])lambaDirek(u,v);
  anaIsik=lamba(0xffd08a,0,18,1.5);anaIsik.position.set(-2,Y.y(-2,27.5)+3,-27.5);grp.add(anaIsik);
  // gölgelik: kıyıda söğüt, geride kavak
  for(const[u,v,o]of[[-40,5,.95],[-25,3.6,1.05],[-9.5,3.2,.9],[11.5,3,1],[25.5,3.2,.95],[34,4.2,1.1],[-37,21,1],[9.5,22.5,.9],[40,25,1]])sogut(u,v,o);
  for(const[u,v,o]of[[-43,28,1],[-42.5,33,.9],[-2,34,1.1],[1,34.4,.95],[4,34,1.05],[-14.5,34.5,.9],[42,12,1],[43,18,1.15],[42.5,31,.95]])kavak(u,v,o);
  // biçilmiş çim lekeleri
  for(const[u,v,a,b,c]of[[-20,18,6,4.5,0x8b9656],[-6,18,5.5,4.5,0x939c5c],[6,19,6,5,0x8b9656],[-13,8,6,3,0x939c5c],[-2,8.5,4,3,0x8b9656],[14,16,5,4,0x98a062],[27,14,6,5,0x939c5c],[-22,7,5,3,0x98a062],[15,6.5,5,2.6,0x8b9656],[28,6,7,3,0x939c5c],[34,20,5,4,0x8b9656],[-34,15,5,5,0x939c5c],[-31,11,3,2.5,0x8b9656],[29,29,5,4,0x98a062],[0,25,4.5,3,0x939c5c],[-12,24,3,3,0x8b9656]])cimLeke(u,v,a,b,c);
  // piknik masaları, örtüler, sepetler
  for(const[u,v]of[[-21,6.8],[13,6.8],[27,7.5],[-34.5,16],[.8,24.2]])masa(u,v);
  sepet(-20.6,6.8);sepet(1.3,24.2);for(const[u,v]of[[13,6.8],[-34.5,16]]){const y=Y.y(u,v)+.82;cy(L,.09,.2,u-.3,y+.07,-v,0xc0503a);cy(L,.17,.02,u+.25,y,-v,0xf0eee6);sp(L,.07,.06,.07,u+.25,y+.05,-v,0x3f8a4a)}
  ortuSus(8,19.5,0x2e7c8c,0xf0e6d0,.3);ortuSus(22,7,0xe8a832,0xf0e6d0,-.4);ortuSus(-17,13.8,0x3f8a4a,0xe8e4da,.15);
  salincak(29,29);hamak(35.2,39,9);
  // otoparkta arabalar
  for(const[u,v,c,y]of[[-34.2,30.6,0xc9ccd0,1],[-30.6,30.4,0x9b2f2a,-1],[-23.4,30.7,0x2d5f8a,1],[-19.8,30.5,0xe9e5da,-1]])parkAraba(u,v,c,y);
  yazilar();
  {const g=new THREE.BufferGeometry(),m=CIM.p.length/3,N=new Float32Array(m*3);for(let i=1;i<N.length;i+=3)N[i]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(CIM.p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(CIM.c,4));const q=new THREE.Mesh(g,snowTop(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}),.85));q.receiveShadow=true;q.renderOrder=1;grp.add(q);BARAJ.cim=q}
  const g=mesh(L,mat);grp.add(g);
  for(const[u,v,t,s]of[[-43,19,3,1.1],[-30,23,3,1],[8,16,3,1],[-26,8,3,.9],[10,35,3,1.1],[41,19,1,.85],[38,28,3,1.2],[45,14,3,1]])agac(A,u,v,t,s);
  // ot çıkmayacak yerler
  for(const[u0,u1,v0,v1]of[[-38,-15,27,37.5],[-26,34,11.2,12.6],[-27,-25.4,12.6,28],[5.2,6.8,3,11.2],[N.top.u-6,N.top.u+6,N.top.v-4,N.top.v+4],[-11.5,-4,26,31],[-16,-12.5,8,10],[-4.2,-1.8,8,10],[.8,3.2,16,18],[-13.6,-10.4,22.5,24.5],[12.4,15.6,15.4,18.6],[31.4,34.6,18.4,21.6],[26.4,29.6,12.4,15.6],[17.5,20.5,.5,3.5],[27,31,28,30],[35,39,8.3,9.7]])bicik(A,u0,u1,v0,v1);
  const s=A.w(-39,37);sign(s[0],s[1],'BARAJ PİKNİK ALANI',Math.atan2(A.sx,A.sz),{bg:'#6d3a22',h:.9});
}
function kurCam(){
  Y=C;L=[];grpC=new THREE.Group();grpC.position.set(C.ox,0,C.oz);grpC.rotation.y=C.th;scene.add(grpC);C.su=lakeAt(...C.w(0,-18))||740.8;
  masa(0,2,2);N.mangalC={yer:C,u:-4,v:-2};ocak(-4,-2);
  {const u=4,v=0;N.semaverC={yer:C,u,v};kutu(u,v,1,.7,.07,.74,0x9a6b42);for(const s of[-1,1])kutu(u+s*.4,v,.1,.5,.74,0,0x6d4a2e);engel(u,v,1,.7,.9);const y=Y.y(u,v)+.81;cy(L,.16,.34,u,y+.2,-v,0xd09a40);cy(L,.18,.04,u,y+.39,-v,0xa8742c);sp(L,.1,.09,.1,u,y+.55,-v,0xc0503a)}
  cimLeke(0,1,7,5,0x8b9656);cimLeke(-4,-2,3,2.5,0x939c5c);sepet(.5,2);cop(6,4);for(const[u,v,s]of[[-9,7,1],[9,8,.9],[-11,1,1.1]])agac(C,u,v,1,s);
  grpC.add(tabelaKucuk(7,2,'PİKNİK',0));grpC.add(mesh(L,mat));
}

/* ---------- hareketli parçalar ---------- */
const FX={};
const yeni=(l,m=mat)=>{const o=mesh(l,m);o.visible=false;scene.add(o);return o};
const duz=c=>new THREE.MeshBasicMaterial({color:c});
function kozKur(){const l=[];for(let i=0;i<34;i++)sp(l,.035+hash(i,1)*.022,.025,.035,(hash(i,2)-.5)*.74,hash(i,3)*.025,(hash(i,4)-.5)*.34,0xffffff);return yeni(l,new THREE.MeshBasicMaterial({color:0x222222}))}
function sisKur(){const l=[];cy(l,.007,.66,0,0,0,0xb9c0c4,Math.PI/2);cy(l,.018,.09,0,0,.33,0x6b4a30,Math.PI/2);const o=yeni(l,vMat),et=[];for(let k=0;k<4;k++)sp(et,.045,.036,.05,0,0,-.2+k*.115,0xffffff);const m=new THREE.Mesh(merge(et),new THREE.MeshLambertMaterial({color:0xffffff}));o.add(m);o.et=m;return o}
let dumanDoku=null;
function dumanKur(){
  if(!dumanDoku){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),gr=q.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=gr;q.fillRect(0,0,64,64);dumanDoku=new THREE.CanvasTexture(c)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(46*3),3));
  const o=new THREE.Points(g,new THREE.PointsMaterial({map:dumanDoku,size:.55,transparent:true,opacity:.3,depthWrite:false,color:0xd6d6d6}));o.frustumCulled=false;o.visible=false;scene.add(o);return o}
function fxKur(){
  // köz ve şişler
  FX.koz=kozKur();FX.sis=[0,1,2,3].map(sisKur);FX.duman=dumanKur();
  FX.isik=lamba(0xff8a3a,0,12,1.6);scene.add(FX.isik);
  // kamp ateşi
  let l=[];for(let i=0;i<6;i++)cn(l,.13-i*.008,.5+hash(i,5)*.3,Math.cos(i*1.05)*.17,.3,Math.sin(i*1.05)*.17,[0xff7a1a,0xffb02e,0xff5a10][i%3]);cn(l,.12,.75,0,.4,0,0xffe070);
  FX.alev=yeni(l,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.9}));FX.isik2=lamba(0xff9a40,0,16,1.5);scene.add(FX.isik2);
  {const p=A.v3(N.ates.u,N.ates.v);FX.alev.position.copy(p);FX.isik2.position.set(p.x,p.y+.8,p.z)}
  // çadır: dört aşama
  {const{u,v}=N.cadir,p=A.v3(u,v);FX.cadir=[];const ek=l=>{const o=yeni(l);o.position.copy(p);o.rotation.y=A.th;FX.cadir.push(o)};
    l=[];bx(l,2.5,.05,2.9,0,.04,0,0x33464f);ek(l);
    const yay=(r,d,ry,col,sz)=>{const t=new THREE.TorusGeometry(r,d,5,20,Math.PI);put(l,t,0,.06,0,col,0,ry,0,1,sz,1)};
    l=[];yay(1.34,.022,.72,0xb9c0c4,1.08);yay(1.34,.022,-.72,0xb9c0c4,1.08);ek(l);
    l=[];{const kubbe=(r,ph,pl_,col,y0=.05,th=0,tl=Math.PI/2)=>put(l,new THREE.SphereGeometry(1,pl_>3?22:8,8,ph,pl_,th,tl),0,y0,0,col,0,0,0,1.24*r,1.44*r,1.46*r),K2=Math.PI/2,ac=.5;// kapı +z yüzünde
      kubbe(1,K2+ac,TAU-2*ac,0xd9772e);kubbe(1,K2-ac,2*ac,0xd9772e,.05,0,.62);kubbe(.97,K2-ac,2*ac,0x4a2c18,.05,.62,Math.PI/2-.62);kubbe(1.012,0,TAU,0xf0e6d0,.05,1.36,.07);kubbe(1.018,0,TAU,0x8f4a1c,.05,.16,.05);
      bx(l,.16,.62,.04,-.5,.32,1.42,0xb9621f,-.12,-.3,0)}ek(l);
    l=[];for(const s of[-1,1])for(const t of[-1,1]){cy(l,.02,.24,s*1.6,.08,t*1.6,0x55595e,0,0,s*-.4);bx(l,.012,.012,1.05,s*1.24,.4,t*1.22,0xe8e4da,t*.48,s*t*.78,0)}ek(l);
    N.cadirEngel=boxCollider(p.x,p.z,2.3,2.6,A.th,p.y-.3,1.6);N.cadirEngel.h=bv().cadir>=4?1.6:-9}
  // kayan yıldız
  l=[];bx(l,.5,.5,14,0,0,0,0xffffff);FX.kayan=yeni(l,duz(0xfff4d0));
  // taş, top, karpuz, örtü
  l=[];sp(l,.07,.025,.055,0,0,0,0x8a847a);FX.tas=yeni(l);
  l=[];sp(l,.14,.14,.14,0,0,0,0xf4f2ec);cy(l,.142,.04,0,0,0,0xd8452c);cy(l,.142,.04,0,0,0,0x2a5a9a,Math.PI/2);FX.top=yeni(l);
  {const{u,v}=N.piknik,p=A.v3(u,v);l=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++)bx(l,.3,.012,.3,-1.05+i*.3,0,-1.05+j*.3,(i+j)%2?0xb3392e:0xf0e6d0);bx(l,.4,.28,.3,.8,.15,.8,0x9a7a48);FX.ortu=yeni(l);FX.ortu.position.set(p.x,p.y+.05,p.z);FX.ortu.rotation.y=A.th;
    l=[];sp(l,.24,.2,.24,0,.2,0,0x2f6b35);FX.karpuz=yeni(l);FX.karpuz.position.set(p.x,p.y+.05,p.z);
    l=[];for(let i=0;i<8;i++){const a=i*TAU/8,x=Math.cos(a)*.38,z=Math.sin(a)*.38;bx(l,.22,.09,.05,x,.08,z,0xd83a3a,0,-a);bx(l,.24,.03,.07,x,.025,z,0x2f6b35,0,-a)}FX.dilim=yeni(l);FX.dilim.position.copy(FX.karpuz.position)}
  // uçurtma
  l=[];{const g=new THREE.BufferGeometry(),P=[0,.9,0,-.6,.2,0,.6,.2,0,-.6,.2,0,0,-.8,0,.6,.2,0];g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(12),2));put(l,g,0,0,0,0xd8452c);
    for(let i=1;i<7;i++)bx(l,.2,.08,.01,Math.sin(i*1.4)*.14,-.8-i*.24,0,i%2?0xffcf3f:0x2ea8c5,0,0,i*.7);bx(l,.03,1.7,.02,0,.05,.01,0x5a3a24);bx(l,1.2,.03,.02,0,.2,.01,0x5a3a24)}
  FX.kite=yeni(l,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  const lg=new THREE.BufferGeometry().setFromPoints([new V3,new V3,new V3]);lg.userData.sk=1;FX.ip=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xf0f0f0,transparent:true,opacity:.7}));FX.ip.frustumCulled=false;FX.ip.visible=false;scene.add(FX.ip);
  // kayık ve kürekler
  l=[];kayikGeo(l,0xb3392e);FX.kayik=yeni(l);FX.kurek=[-1,1].map(s=>{const l=[];cy(l,.025,1.9,s*.55,0,0,0xc9a878,0,0,Math.PI/2);bx(l,.45,.03,.18,s*1.6,0,0,0x8a6434);const o=mesh(l);o.position.set(s*.68,.52,.05);FX.kayik.add(o);o.s=s;return o});
  demirle();FX.kayik.visible=true;
}
function demirle(){const p=A.w(8.9,-7);BOT.x=p[0];BOT.z=p[1];BOT.yaw=A.suya;BOT.v=0;botKoy(0)}
const BOT={x:0,z:0,yaw:0,v:0,kur:0};
function botKoy(t){FX.kayik.position.set(BOT.x,su-.05+Math.sin(t*1.6)*.025,BOT.z);FX.kayik.rotation.set(0,BOT.yaw,Math.sin(t*1.2)*.02)}

/* ---------- duman ---------- */
const DM={x:0,y:0,z:0,g:0,p:[]};
function dumanAyar(p,guc){DM.x=p.x;DM.y=p.y;DM.z=p.z;DM.g=guc}
function dumanTick(d,o=FX.duman,DM_=DM){const P=o.geometry.attributes.position;if(!DM_.p.length)for(let i=0;i<46;i++)DM_.p.push({a:i/46,x:0,z:0});
  for(let i=0;i<46;i++){const q=DM_.p[i];q.a+=d*.35;if(q.a>=1){q.a-=1;q.x=(Math.random()-.5)*.4;q.z=(Math.random()-.5)*.2}const a=q.a;P.setXYZ(i,DM_.x+q.x*(1+a*2)+a*a*.9+Math.sin(T0+i)*a*.2,DM_.y+a*2.6,DM_.z+q.z*(1+a*2)+a*a*.5)}
  P.needsUpdate=true;o.material.opacity=.34*clamp(DM_.g,0,1.4);o.visible=DM_.g>.02}

/* ---------- panel ---------- */
let U_=null,sec=0,tut=-1,dugmeler=[];
function uiKur(){
  const st=document.createElement('style');st.textContent=`#bj{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);width:min(430px,94vw);background:#0e1a28ee;border:2px solid #fff;border-radius:12px;padding:8px 11px 10px;z-index:8;pointer-events:auto;text-align:center;touch-action:none}
#bj h3{margin:0 0 2px;font-size:21px;line-height:1.05;color:var(--sari)}#bj p{margin:0 0 4px;font-size:14px;line-height:1.25}
#bj .r{display:flex;align-items:center;gap:7px;margin:3px 0;font-size:13px}#bj .r span{width:96px;text-align:right;white-space:nowrap;overflow:hidden}
#bj .c{flex:1;position:relative;height:13px;border-radius:7px;background:#1d2e42;border:1px solid #ffffff55;overflow:hidden}#bj .c s{position:absolute;top:0;bottom:0}#bj .c i{position:absolute;left:0;top:0;bottom:0;background:#ffffff30}#bj .c b{position:absolute;top:-1px;bottom:-1px;width:6px;margin-left:-3px;background:#fff;border-radius:3px;box-shadow:0 0 4px #000}
#bj .z{font-size:46px;line-height:1.1;letter-spacing:10px}
#bj .d{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px}#bj .d button{flex:1 1 92px;min-height:38px;padding:0 6px;font-size:16px;background:#ffffff1c;border:1.5px solid #ffffff80;touch-action:none}
#bj .d button.sec{background:var(--sari);color:#16202c;border-color:#16202c}#bj .d button.sil{flex:0 0 auto;padding:0 12px}#bj .d button:disabled{opacity:.4}
body.bjoyun #akt{display:none}
@media(max-height:450px){#bj{bottom:6px;padding:5px 9px 7px}#bj.cok .g{display:grid;grid-template-columns:1fr 1fr;column-gap:10px}#bj .r span{width:58px}#bj .d button{flex-basis:70px}#bj h3{font-size:18px}#bj p{font-size:12.5px}#bj .r{margin:2px 0;font-size:12px}#bj .d{margin-top:4px}#bj .d button{min-height:34px;font-size:15px}#bj .z{font-size:36px}}`;
  document.head.append(st);const e=document.createElement('div');e.id='bj';e.className='hid';e.innerHTML='<h3></h3><p></p><div class="g"></div><div class="d"></div>';document.body.append(e);
  U_={e,h:e.querySelector('h3'),p:e.querySelector('p'),g:e.querySelector('.g'),d:e.querySelector('.d'),r:[]};
  for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{tut=-1});
}
// satirlar: {ad,yesil:[a,b],kir:[a,b]} ; dug: {l,f,tut:1,k:'KeyS'}
function panel(baslik,yazi,satirlar=[],dug=[]){
  U_.h.textContent=baslik;U_.p.textContent=yazi;U_.g.textContent='';U_.r=[];tut=-1;
  for(const s of satirlar){const r=document.createElement('div');r.className='r';r.innerHTML='<span></span><div class="c"><i></i><b></b></div>';r.firstChild.textContent=s.ad;const c=r.lastChild;
    for(const[k,renk]of[['yesil','#2ea85dbb'],['kir','#b3261ebb']])if(s[k]){const z=document.createElement('s');z.style.cssText=`left:${s[k][0]*100}%;width:${(s[k][1]-s[k][0])*100}%;background:${renk}`;c.prepend(z)}
    U_.g.append(r);U_.r.push({s:r.firstChild,i:c.querySelector('i'),b:c.querySelector('b')})}
  dugmeler=dug;sec=Math.min(sec,Math.max(0,dug.length-1));U_.d.textContent='';
  dug.forEach((q,i)=>{const b=document.createElement('button');b.type='button';b.textContent=q.l;b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();sec=i;secCiz();if(q.tut)tut=i;else q.f&&q.f()});U_.d.append(b)});
  const x=document.createElement('button');x.type='button';x.className='sil';x.textContent='Vazgeç';x.addEventListener('click',ev=>{ev.stopPropagation();vazgec()});U_.d.append(x);secCiz();U_.e.classList.toggle('cok',satirlar.length>2);document.body.classList.add('bjoyun');show('bj',1);U_.boy=0}
function secCiz(){for(let i=0;i<dugmeler.length;i++){const b=U_.d.children[i];b.className=i==sec?'sec':'';b.textContent=(dugmeler[i].l)+(i==sec&&!touch?` (${tusAd('E')})`:'')}}
const dugAd=(i,l)=>{if(dugmeler[i]&&dugmeler[i].l!=l){dugmeler[i].l=l;secCiz()}};
const bar=(i,v,renk,dolu)=>{const r=U_.r[i];if(!r)return;r.b.style.left=(clamp(v,0,1)*100).toFixed(1)+'%';if(renk)r.b.style.background=renk;if(dolu!==undefined)r.i.style.width=(clamp(dolu,0,1)*100).toFixed(1)+'%'};
const yaz=s=>{if(U_.p.textContent!=s)U_.p.textContent=s};
// basılı mı: ekrandaki düğme, tuş ya da kumanda
function basili(i){if(tut==i)return true;const q=dugmeler[i];if(!q)return false;if(q.k&&K[q.k])return true;if(i==sec&&(K.KeyE||K.Space))return true;const p=PAD.on&&padBul();return !!(p&&i==sec&&(p.buttons[0]?.pressed||p.buttons[2]?.pressed))}

/* ---------- oyun çerçevesi ---------- */
// E: {tick(d,t), tus(k), son()}
function basla(e,yer,u,v,yaw,kam){
  if(mode||busy||pl.car)return false;if(IS.etkin){toast('Önce elindeki işi bitir ya da vazgeç.','n',2800);return false}
  mode='baraj';BARAJ.etk=e;sec=0;menK=performance.now();document.exitPointerLock?.();
  if(u!==undefined){const p=yer.w(u,v);pl.x=p[0];pl.z=p[1];pl.y=groundP(p[0],p[1],H(p[0],p[1])+1.5);pl.yaw=yaw;me.position.set(pl.x,pl.y,pl.z);me.rotation.set(0,yaw,0)}
  pl.vx=pl.vz=0;me.an.mode='gez';e.kam=kam;return true}
function bitir(){const e=BARAJ.etk;if(!e)return;BARAJ.etk=null;if(mode=='baraj')mode=null;show('bj',0);document.body.classList.remove('bjoyun');tut=-1;e.son&&e.son();if(me.an.mode=='otur')me.an.mode='gez';menK=performance.now();lock()}
BARAJ.bitir=bitir;
function vazgec(){const e=BARAJ.etk;e&&e.cik?e.cik():bitir()}// kayıkta çıkmak için kıyı gerekir
window.barajTus=k=>{const e=BARAJ.etk;if(!e){mode=null;return}
  if(k=='Escape'){vazgec();return}
  if(e.tus&&e.tus(k))return;
  const n=dugmeler.length;if(k=='ArrowLeft'||k=='KeyA'){if(n){sec=(sec+n-1)%n;secCiz()}}else if(k=='ArrowRight'||k=='KeyD'){if(n){sec=(sec+1)%n;secCiz()}}
  else if(k=='KeyE'||k=='Space'||k=='Enter'){const q=dugmeler[sec];if(q&&!q.tut)q.f&&q.f()}
  else if(/^Digit[1-9]$/.test(k)){const q=dugmeler[+k[5]-1];if(q&&!q.tut){sec=+k[5]-1;secCiz();q.f&&q.f()}}};
const kamKur=(from,to,fov=52)=>({from,to,fov});
// yer çerçevesinden kamera: bakılan nokta (u,v,h), kamera (du,dv,h) kadar ötede
const kamY=(yer,u,v,h,du,dv,dh,fov)=>{const t=yer.v3(u,v,h),p=yer.w(u+du,v+dv),taban=Math.max(t.y-h,yer.su);t.y=taban+h;return kamKur(new V3(p[0],taban+dh,p[1]),t,fov)};// su üstünde dip değil yüzey esas

/* ---------- 1. mangal ---------- */
const SIS={kofte:{ad:'Köfte',hiz:.075,renk:0xb0605a,pis:0x6e3a1e},tavuk:{ad:'Tavuk',hiz:.062,renk:0xe8b8a0,pis:0xc07a32},sucuk:{ad:'Sucuk',hiz:.1,renk:0x8e2c26,pis:0x5c2416},biber:{ad:'Biber',hiz:.088,renk:0x5a9a3a,pis:0x566a24},balik:{ad:'Balık',hiz:.068,renk:0xb8c0c4,pis:0xb08448}};
const balikVar=()=>(isVeri().balik||[]).length;
const malz=k=>k=='balik'?balikVar():bv()[k];
const pisPuan=x=>x<.6?100*clamp((x-.2)/.4,0,1):x<=.9?100:100*clamp((1.25-x)/.35,0,1);
const renkA=new THREE.Color,renkB=new THREE.Color;
function mangal(yer,M){
  const v=bv(),yi=yer==C?1:0,dolu=mangalda(yi);
  if(dolu){toast(dolu.ad+' mangalın başında.','n',2600);return}
  if(v.komur<1){if(yer!=C){toast('Kömürün yok. Büfeden kömür ve malzeme al.','n',4200);return}v.komur=1;v.kofte+=2;toast('Hasan Dede: Al evlat, bizde kömür de köfte de fazla.','k',4200);save()}
  const e={faz:'yak',koz:0,t:0,im:0,dizi:[],ciz:0};const mp=yer.v3(M.u,M.v,.76);
  if(!basla(e,yer,M.u+.8,M.v-.05,Math.atan2(yer.sx,yer.sz),kamY(yer,M.u+.12,M.v,.72,.15,1.55,2.15,50)))return;
  FX.koz.position.copy(mp);FX.koz.rotation.y=yer.th;FX.koz.visible=true;FX.koz.material.color.setHex(0x222222);FX.isik.position.set(mp.x,mp.y+.3,mp.z);dumanAyar(mp,0);
  const yakF=()=>panel('Mangal','Kömürü tutuştur.',[],[{l:'Tutuştur',f:()=>{v.komur--;save();BS.tutus();e.faz='yelle';e.koz=.18;panel('Yelpazele','İşaret yeşildeyken bas; kor tutunca şişleri diz.',[{ad:'Yelpaze',yesil:[.38,.62]},{ad:'Köz'}],[{l:'Yelle',f:yelle}])}}]);
  const yelle=()=>{const x=.5+.5*Math.sin(e.im);if(e.t-(e.son_||0)<.35)return;e.son_=e.t;uzan(me,.2,1.0,-.45);me.an.rt=.62;
    if(x>.36&&x<.64){e.koz+=.14;BS.yelle();yaz('Güzel, köz canlandı.')}else{e.koz-=.08;BS.yelle(0);yaz('Kaçtı; kül savruldu.')}};
  const dizF=()=>{e.faz='diz';const d=Object.keys(SIS).map(k=>({l:`${SIS[k].ad} (${malz(k)-e.dizi.filter(s=>s.k==k).length})`,f:()=>{
        if(e.dizi.length>=4)return toast('Mangalda yer kalmadı.','n',1800);if(malz(k)-e.dizi.filter(s=>s.k==k).length<1)return toast(k=='balik'?'Balığın yok; iskelede olta at.':SIS[k].ad+' bitti, büfeden al.','n',2600);
        e.dizi.push({k,a:0,b:0,yuz:0,bitti:0});snd.tone(520,.05,.05);sisDiz();dizF()}}));
    d.push({l:'Pişir ▶',f:pisF});panel('Şişleri diz',e.dizi.length?'Dizilen: '+e.dizi.map(s=>SIS[s.k].ad).join(', '):'En çok dört şiş. Seç, sonra Pişir.',[],d)};
  const sisDiz=()=>{FX.sis.forEach((o,i)=>{const s=e.dizi[i];o.visible=!!s&&!s.bitti;if(!s)return;const du=-.3+i*.2,p=yer.w(M.u+du,M.v);o.position.set(p[0],mp.y+.14,p[1]);o.rotation.set(0,yer.th,s.yuz*Math.PI)})};
  const pisF=()=>{if(!e.dizi.length)return toast('Önce şiş diz.','n',1800);
    for(const s of e.dizi){if(s.k=='balik')s.asil=isVeri().balik.pop();else v[s.k]--}save();e.faz='pisir';sisDiz();
    panel('Pişir','Beyaz çizgi yeşile gelince çevir; iki yüz de yeşilse al.',e.dizi.map(s=>({ad:SIS[s.k].ad,yesil:[.6/1.3,.9/1.3],kir:[1.05/1.3,1]})),
      e.dizi.map((s,i)=>({l:SIS[s.k].ad+' çevir',f:()=>cevir(i)})))};
  const cevir=i=>{const s=e.dizi[i];if(s.bitti)return;uzan(me,.15,1.0,-.45);me.an.rt=.62;
    if(s.a>=.6&&s.b>=.6){s.bitti=1;snd.tone(900,.08,.05);sisDiz();dugAd(i,SIS[s.k].ad+' ✓');if(e.dizi.every(x=>x.bitti))sonuc()}
    else{s.yuz^=1;snd.nz(.2,.07,3800,.7,0,'highpass');sisDiz()}};
  const sonuc=()=>{e.faz='sonuc';const p=Math.round(e.dizi.reduce((a,s)=>a+(pisPuan(s.a)+pisPuan(s.b))/2,0)/e.dizi.length);e.puan=p;
    if(p>v.mangal){v.mangal=p}if(p>=75)v.usta++;save();snd.ok();
    const yan=e.dizi.some(s=>s.a>1.05||s.b>1.05),soz=p>=85?'Kıvamında! Kokusu karşı kıyıya gitti.':p>=55?'Fena olmadı, yenir.':yan?'Yanmış bu; ekmek arası idare eder.':'İçi çiğ kalmış.';
    panel(`Puan ${p}`,soz+(p>=85?' En iyi: '+v.mangal:''),[],[{l:'İkram et',f:()=>{ikram(p,e);bitir()}},{l:'Kendin ye',f:()=>{snd.nz(.3,.08,900);uzan(me,.05,1.55,-.2);me.an.rt=.62;toast(p>=55?'Doydun. Göl kenarında köfte başka oluyor.':'Karnın doydu ama damağın küstü.','k',3600);bitir()}}])};
  e.mangal=yi;e.ag=()=>{const r=['m',yi,yuv(e.faz=='yak'?0:clamp(e.koz,0,1)),yuv(DM.g)];for(let i=0;i<e.dizi.length;i++){const s=e.dizi[i];r.push(s.bitti?-1:(e.faz=='pisir'?FX.sis[i].et.material.color.getHex():SIS[s.k].renk)*2+s.yuz)}return r};
  e.tick=(d,t)=>{e.t+=d;
    // aynı anda başına geçildiyse odada önce olan kalır
    if(e.faz=='yak'||e.faz=='yelle'||e.faz=='diz'){const o=mangalda(yi);if(o&&o.j<ON.j){if(e.faz!='yak'){v.komur++;save()}bitir();toast(o.ad+' mangalın başında.','n',2600);return}}
    if(e.faz=='yelle'){e.im+=d*3.6;e.koz-=d*.018;bar(0,.5+.5*Math.sin(e.im));bar(1,e.koz,'#ff8a3a',e.koz);
      if(e.koz<=0){toast('Ateş söndü. Kömür ziyan oldu.','n',3000);bitir();return}if(e.koz>=1){e.koz=1;snd.ok();dizF()}}
    const k=e.faz=='yak'?0:e.koz;FX.koz.material.color.setRGB(.1+k*(.75+.1*Math.sin(t*9)),.08+k*k*.1,.07);FX.isik.intensity=k*9;
    DM.g=e.faz=='yelle'?.35+(1-k)*.6:e.faz=='pisir'?1:k*.25;
    if(e.faz=='pisir'){e.dizi.forEach((s,i)=>{if(s.bitti)return;if(s.yuz)s.b+=d*SIS[s.k].hiz;else s.a+=d*SIS[s.k].hiz;const x=s.yuz?s.b:s.a,o=s.yuz?s.a:s.b;
        bar(i,x/1.3,x>1.05?'#ff4a3a':'#fff',o/1.3);dugAd(i,SIS[s.k].ad+(s.a>=.6&&s.b>=.6?' al':' çevir'));
        const m=(s.a+s.b)/2,S_=SIS[s.k];renkA.setHex(S_.renk).lerp(renkB.setHex(S_.pis),clamp(m/.75,0,1));if(x>.95)renkA.lerp(renkB.setHex(0x151210),clamp((Math.max(s.a,s.b)-.95)/.3,0,1));FX.sis[i].et.material.color.copy(renkA);FX.sis[i].rotation.z=damp(FX.sis[i].rotation.z,s.yuz*Math.PI,14,d)});
      if(e.dizi.some(s=>!s.bitti&&(s.a>1.3||s.b>1.3))&&!e.uyar){e.uyar=1;toast('Bir şiş kömür oluyor!','n',2200)}
      e.ciz-=d;if(e.ciz<0){e.ciz=.5;BS.cizir(e.dizi.filter(s=>!s.bitti).length)}}};
  e.son=()=>{FX.koz.visible=false;FX.sis.forEach(o=>o.visible=false);FX.isik.intensity=0;DM.g=0};
  sisDiz();yakF();
}
function ikram(p,e){const balik=e.dizi.some(s=>s.k=='balik');
  if(p>=75){tepki(balik?[['Balıkçı Cemal','Balığı tam kıvamında yapmışsın, helal.'],['Nurcan Abla','Balık kokusu mis, eline sağlık.']]:[['Mangalcı Satılmış Amca','Aferin yeğenim, maşayı sana bırakırım artık.'],['Nurcan Abla','Eline sağlık, tam kıvamında olmuş.'],['Yusuf','Bi tane daha var mı?'],['Rıza Abi','Vay be, lokanta işi olmuş.']]);const v=bv();v.komur++;save();setTimeout(()=>toast('İkramın karşılığı bir torba kömür geldi.','n',3200),1600)}
  else if(p>=45)tepki([['Rıza Abi','Yenir yenir, açken taş olsa yeriz.'],['Nurcan Abla','Eline sağlık, biraz daha közde kalsa olurmuş.'],['Elif','Benimki güzel olmuş abi.']]);
  else tepki([['Mangalcı Satılmış Amca','Olur böyle yeğenim, ilk şiş ateşin hakkı.'],['Yusuf','Bu biraz kömür tadında.'],['Nurcan Abla','Canın sağ olsun, ekmek bol.']])}

/* ---------- 2. semaver ---------- */
function semaver(yer,M){
  const e={faz:'su',t:0,dem:0,bardak:0,ciz:0},p=yer.v3(M.u-(yer==A?.25:0),M.v,1.5);
  if(!basla(e,yer,M.u+.1,M.v+.8,yer.suya,kamY(yer,M.u-.15,M.v,1.05,-1.35,1.6,1.85,46)))return;
  const F=(b,y,r,d)=>panel(b,y,r,d);
  F('Semaver','Önce suyunu doldur.',[],[{l:'Su doldur',f:()=>{BS.suDok();e.faz='ates';F('Semaver','Maşayla közü at.',[],[{l:'Ateşle',f:()=>{BS.tutus();e.faz='kayna';F('Semaver','Su kaynasın, bekle.',[{ad:'Su'}],[])}}])}}]);
  const dok=()=>{e.faz='doldur';F('Bardağa koy','Basılı tut, yeşilde bırak.',[{ad:'Bardak',yesil:[.72,.9],kir:[.96,1]}],[{l:'Dök',tut:1}])};
  const servis=()=>{e.faz='servis';const x=e.dem,q=x<.45?'açık':x<=.85?'tavşan kanı':'acımış',iyi=q=='tavşan kanı'&&e.bardak>.72&&e.bardak<.92;snd.tone(1900,.18,.05);
    F(`Çay ${q}`,e.bardak>=1?'Bardak taştı ama olsun.':iyi?'Tam kıvamında, ince belli de dolu dolu.':'İçilir.',[],[{l:'İç',f:()=>{snd.nz(.25,.06,1200);uzan(me,.05,1.5,-.2);me.an.rt=.62;toast(iyi?'Ohh. Göl karşısında bir bardak çay, yorgunluk bitti.':q=='açık'?'Biraz açık olmuş, ikinciye demi bekle.':q=='acımış'?'Zehir gibi; şeker attın.':'Sıcacık, iyi geldi.','k',3800);bitir()}},
      {l:'İkram et',f:()=>{tepki(iyi?[['Nurcan Abla','Oh, tavşan kanı. Dem tutturmuşsun.'],['Balıkçı Cemal','Sabahtan beri bunu bekliyordum, sağ ol.'],['Piknikçi Hasan Dede','Semaver çayını bilen genç kalmış demek.']]:q=='açık'?[['Nurcan Abla','Sağ ol, paşa çayı olmuş bu.'],['Rıza Abi','Açık ama sıcak, yeter.']]:[['Mangalcı Satılmış Amca','Demi biraz fazla kaçmış yeğenim, yine de eline sağlık.'],['Piknikçi Hasan Dede','Koyu olmuş evlat, uykumu kaçırır bu.']]);bitir()}}])};
  e.tick=(d,t)=>{e.t+=d;
    if(e.faz=='kayna'){e.k=(e.k||0)+d/9;bar(0,e.k,'#fff',e.k);DM.g=e.k*.5;e.ciz-=d;if(e.ciz<0){e.ciz=.45;BS.kayna(Math.min(1,e.k))}
      if(e.k>=1){snd.tone(1300,.5,.04,'sine',1700);e.faz='dem';F('Su kaynadı','Çayı demliğe at.',[],[{l:'Demle',f:()=>{e.faz='demde';F('Demleniyor','Rengi yeşile gelince koy; bekletirsen acır.',[{ad:'Dem',yesil:[.45,.85],kir:[.86,1]}],[{l:'Bardağa koy',f:dok}])}}])}}
    else if(e.faz=='demde'){e.dem=Math.min(1,e.dem+d/14);bar(0,e.dem,'#fff',e.dem);DM.g=.4}
    else if(e.faz=='doldur'){if(basili(0)){e.bardak=Math.min(1,e.bardak+d*.42);e.akti=1;uzan(me,.15,1.15,-.4);me.an.rt=.31;e.ciz-=d;if(e.ciz<0){e.ciz=.15;BS.cay(e.bardak)}if(e.bardak>=1)servis()}else if(e.akti&&e.bardak>.25)servis();bar(0,e.bardak,'#fff',e.bardak)}};
  e.son=()=>{DM.g=0};const pp=p.clone();pp.y-=.05;dumanAyar(pp,0);
}

/* ---------- 3. kamp ---------- */
const ASAMA=['Zemini ser','Direkleri tak','Brandayı ger','Kazıkları çak'];
function cadirCiz(){const n=bv().cadir;FX.cadir.forEach((o,i)=>o.visible=i<n);N.cadirEngel.h=n>=3?1.6:-9}
function cadirKur(){
  const e={t:0,dolu:0,ses:0},{u,v}=N.cadir;
  if(!basla(e,A,u,v-2.4,A.karaya,kamY(A,u,v,.5,2.6,-4.2,2.4,52)))return;
  const F=()=>{const n=bv().cadir;panel('Çadır '+(n+1)+'/4',ASAMA[n]+': basılı tut.',[{ad:ASAMA[n]}],[{l:ASAMA[n],tut:1}]);e.dolu=0};F();
  e.tick=d=>{if(basili(0)){e.dolu+=d/1.1;uzan(me,.15,.6,-.5);me.an.rt=.31;e.ses-=d;if(e.ses<0){const n=bv().cadir;e.ses=n==3?RN(.42,.54):RN(.3,.42);n==3?BS.kazik():n==1?BS.cubuk():BS.bez()}}
    bar(0,e.dolu,'#fff',e.dolu);if(e.dolu>=1){de('cadir');cadirCiz();snd.coin();if(bv().cadir>=4){bitir();toast('Çadır hazır. Gece içinde uyuyabilirsin.','k',3600)}else F()}};
}
function cadirMenu(){menu('Çadır',[{l:'Uyu, sabah olsun',f:()=>{if(ODA)return toast('Odada saat ortak; biraz uzanıp kalktın.','n',3000);fade(()=>{S.t=7;BARAJ.ates=0;save();toast(S.winter?'Sabah ayazı yüzünü kesti. Günaydın.':'Kuş sesiyle uyandın. Göl dümdüz.','k',4200)})}},
  {l:'Çadırı topla',f:()=>{bv().cadir=0;save();cadirCiz();BS.bez();toast('Çadır toplandı, çantaya girdi.')}},{l:'Kalsın',cls:'ana'}])}
function atesYak(){
  if(!gece()){menu('Kamp ateşi',[{t:'Ateş akşama yakışır. Şimdi yakarsan duman olur.'},...(ODA?[]:[{l:'Akşamı bekle',f:()=>fade(()=>{S.t=S.winter?18.5:21;BARAJ.ates=1;toast('Güneş battı, ateşi çattın.','k',3200)})}]),{l:'Vazgeç',cls:'ana'}]);return}
  BARAJ.ates=1;BS.tutus();toast('Çalılar tutuştu, ateş harladı.','k',2800)}
function atesOtur(){
  const e={t:0,ky:4,kayan:0,dilek:0},{u,v}=N.ates;
  if(!basla(e,A,u,v+1.65,A.suya,kamY(A,u,v-1,1.4,.8,5.2,1.9,62)))return;
  me.an.mode='otur';me.an.o.yuk=.36;me.position.y=pl.y-.02;
  const bak=()=>{e.yildiz=!e.yildiz;const P=A.v3(u,v+2.6,2);e.kam=e.yildiz?kamKur(P,A.v3(u,v-30,17),64):kamY(A,u,v-1,1.4,.8,5.2,1.9,62);dugAd(0,e.yildiz?'Ateşe dön':'Yıldızları izle')};
  const dile=()=>{if(e.kayan>0&&!e.dilek){e.dilek=1;snd.ok();toast(['Dileğini tuttun. Kimseye söyleme.','Yıldız kaydı, içinden bir dilek geçti.','Köy, göl, bu gece: hepsi yerinde kalsın dedin.'][Math.random()*3|0],'k',4200)}else if(!(e.kayan>0))toast('Önce bir yıldız kaysın.','n',1800)};
  const hik=['Samanyolu başının üstünden geçiyor; büyüklerimiz ona saman uğrusunun yolu derdi.','Kuzeyde Kutup Yıldızı. Yolunu şaşıran ona bakar.','Yedi Kardeşler kepçe gibi duruyor.','Kurbağalar sustu, ateş çıtırdıyor.','Karşı kıyıda tek bir ışık yanıyor.'];let hi=0;
  panel('Ateş başı','Otur, ısın. Yıldız kayarsa dilek tut.',[],[{l:'Yıldızları izle',f:bak},{l:'Dilek tut',f:dile},{l:'Dinle',f:()=>{yaz(hik[hi++%hik.length])}}]);
  e.tick=d=>{e.ky-=d;if(e.ky<0&&e.kayan<=0&&gece()){e.kayan=1.3;e.dilek=0;e.ky=6+Math.random()*7;yaz('Bak, yıldız kaydı! Dilek tut.')}
    if(e.kayan>0){e.kayan-=d;const k=1-e.kayan/1.3,o=FX.kayan,a=A.v3(u-40+k*70,v-210,120-k*45);o.position.copy(a);o.lookAt(A.v3(u+30,v-210,75));o.visible=e.kayan>0}};
  e.son=()=>{FX.kayan.visible=false};
}

/* ---------- 4. taş sektirme ---------- */
function tasSektir(){
  const e={faz:'aci',t:0,aci:0,guc:0,s:null},{u,v}=N.tas;
  if(!basla(e,A,u,v,A.suya,kamY(A,u,v-9,.2,2.8,14,2.4,55)))return;
  const acF=()=>{e.faz='aci';e.t=0;FX.tas.visible=false;panel('Taş sektirme','Rekorun: '+bv().tas+'. Önce açıyı tuttur (yassı at).',[{ad:'Açı',yesil:[.28,.46]},{ad:'Güç'}],[{l:'Tuttur',f:bas}])};
  const bas=()=>{if(e.faz=='aci'){e.faz='guc';e.t=0;yaz('Açı '+Math.round(e.aci*50)+'°. Şimdi güç.')}
    else if(e.faz=='guc'){const a=e.aci*50,k=clamp(1-Math.abs(a-18)/20,0,1),n=a>38?0:Math.max(0,Math.round(k*Math.pow(e.guc,1.3)*13+(Math.random()*2-1)*(k>0?1:0)));
      e.faz='ucus';uzan(me,.5,1.1,-.5);me.an.rt=.62;snd.nz(.15,.07,2200);e.s={n,i:0,t:0,d:0,L:3.5+e.guc*4,a};yaz('...')}
    else if(e.faz=='bitti')acF()};
  e.tick=d=>{e.t+=d;
    if(e.faz=='aci'){e.aci=.5+.5*Math.sin(e.t*2.6);bar(0,e.aci)}else if(e.faz=='guc'){e.guc=.5+.5*Math.sin(e.t*3.1);bar(1,e.guc,'#fff',e.guc)}
    else if(e.faz=='ucus'){const s=e.s,sure=Math.max(.16,.5-s.i*.03);s.t+=d/sure;const L=Math.max(.7,s.L*Math.pow(.84,s.i)),w=v-s.d-L*Math.min(1,s.t),p=A.w(u,w),ilk=s.i==0,tepe=(s.a>38?1.4:.12+s.a/120)*Math.max(.25,1-s.i*.1),x=Math.min(1,s.t);
      const y=(ilk?lerp(pl.y+1.1,su,x):su)+Math.sin(Math.PI*x)*tepe;FX.tas.visible=true;FX.tas.position.set(p[0],y,p[1]);FX.tas.rotation.y+=d*30;
      if(s.t>=1){s.d+=L;s.t=0;if(s.i<s.n){halka(p[0],su,p[1],.55);sicra(p[0],su,p[1],.12);s.i++;yaz(s.i+' sektirme')}
        else{sicra(p[0],su,p[1],.55);FX.tas.visible=false;e.faz='bitti';const b=bv();let r='';if(s.n>b.tas){b.tas=s.n;save();r=' Yeni rekor!';snd.ok()}
          panel('Taş sektirme',(s.n?s.n+' kere sekti.':'Cumburlop, dibe gitti.')+r,[],[{l:'Bir daha',f:acF}]);if(s.n>=7)tepki([['Elif','Vaaay, '+s.n+' kere!'],['Rıza Abi','Benim rekoru kırdın galiba.']])}}}};
  e.son=()=>{FX.tas.visible=false};acF();
}

/* ---------- 5. kayık ---------- */
const suda=(x,z,yaw)=>{const s=Math.sin(yaw),c=Math.cos(yaw);for(const[a,b]of[[0,1.75],[0,-1.5],[.72,.6],[-.72,.6],[.72,-.9],[-.72,-.9]]){const X=x+a*c-b*s,Z=z-a*s-b*c;const w=lakeAt(X,Z);if(!w||H(X,Z)>w-.3)return false;
  // iskelenin içinden geçilmez
  const dx=X-A.ox,dz=Z-A.oz,u=dx*A.sx+dz*A.sz,v=dx*A.nx+dz*A.nz;if(u>4.75&&u<7.25&&v>-11.25&&v<5)return false}return true};
BARAJ.suda=suda;BARAJ.BOT=BOT;
const inisYeri=()=>{const dx=BOT.x-A.ox,dz=BOT.z-A.oz,u=dx*A.sx+dz*A.sz,v=dx*A.nx+dz*A.nz;
  if(Math.hypot(u-7,v+7)<6)return{iskele:1,p:A.w(6.2,clamp(v,-10,0))};
  for(let r=1.6;r<=4.4;r+=.4)for(let i=0;i<20;i++){const a=i*TAU/20,x=BOT.x+Math.cos(a)*r,z=BOT.z+Math.sin(a)*r;if(!lakeAt(x,z)&&!insideB(x,z))return{p:[x,z]}}return null};
// kürekler, halkalar ve kayıkta oturan kişi: hem ben hem uzaktaki
function kurekCiz(kur,ceker,bos){for(let i=0;i<2;i++){const o=FX.kurek[i],s=o.s,f=ceker?kur:0;if(bos)o.rotation.set(0,0,0);else o.rotation.set(0,s*Math.sin(f)*.55,-s*(.22+(ceker?Math.max(0,Math.sin(f+1.57))*.16-.08:0)))}}
function kurekHalka(){const p=FX.kayik.position;halka(p.x+Math.cos(BOT.yaw),su,p.z-Math.sin(BOT.yaw),.5);halka(p.x-Math.cos(BOT.yaw),su,p.z+Math.sin(BOT.yaw),.5)}
function oturt(g,kur,ceker){g.position.set(BOT.x+Math.sin(BOT.yaw)*.35,FX.kayik.position.y+.06,BOT.z+Math.cos(BOT.yaw)*.35);g.rotation.set(0,BOT.yaw,0);uzan(g,.2,.9,-.4+Math.sin(kur)*.12);if(ceker)g.an.rt=.31}
const botYeri=()=>[yuv(BOT.x),yuv(BOT.z),yuv(BOT.yaw,3)];
function kayik(){
  const dolu=kayikta();if(dolu){toast(dolu.ad+' kayıkta, sıranı bekle.','n',2600);return}
  const e={t:0,kur:0,uyar:0,bot:1,ceker:0};
  if(!basla(e,A,undefined))return;
  if(ON.on)for(const u of ON.p.values())u.kk=false;
  e.ag=()=>['k',yuv(BOT.x),yuv(BOT.z),yuv(BOT.yaw,3),yuv(e.kur%TAU),e.ceker];
  me.an.mode='otur';me.an.o.yuk=.34;
  const inF=()=>{const q=inisYeri();if(!q)return toast('Kıyıya ya da iskeleye yanaş, öyle in.','n',2600);e.indi=q;bitir()};e.cik=inF;
  panel('Kayık',(touch?'Yön düğmeleriyle':PAD.on?'Sol çubukla':'W A S D ile')+' kürek çek ve dön.',[],[{l:'Kürek çek',tut:1},{l:'İn',f:inF}]);
  e.tus=k=>{if(k=='KeyA'||k=='KeyD'||k=='KeyW'||k=='KeyS'||/^Arrow/.test(k))return true;if(k=='KeyF'){inF();return true}return false};
  e.tick=(d,t)=>{
    const o=kayikta();if(o&&o.j<ON.j){e.birak=1;bitir();toast(o.ad+' kayıkta, sıranı bekle.','n',2600);return}
    let ileri=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-(joy.y||0),don=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(joy.x||0);
    if(basili(0))ileri=1;ileri=clamp(ileri,-1,1);don=clamp(don,-1,1);
    const ceker=ileri!=0||don!=0;e.ceker=ceker?1:0;if(ceker){const o=e.kur;e.kur+=d*3.4;if(Math.floor(e.kur/TAU)!=Math.floor(o/TAU)){BS.kurek();kurekHalka()}}
    BOT.v=damp(BOT.v,ileri*2.3*(.75+.25*Math.max(0,Math.sin(e.kur))),1.4,d);
    const yaw=BOT.yaw-don*d*.9,x=BOT.x-Math.sin(yaw)*BOT.v*d,z=BOT.z-Math.cos(yaw)*BOT.v*d,uzak=Math.hypot(x-A.ox,z-A.oz);
    if(uzak>220&&uzak>Math.hypot(BOT.x-A.ox,BOT.z-A.oz)){BOT.v=0;if(t>e.uyar){e.uyar=t+4;toast('Fazla açıldın, geri dön.','n',2400)}}
    else if(suda(x,z,yaw)){BOT.x=x;BOT.z=z;BOT.yaw=yaw}
    else{if(suda(x,z,BOT.yaw)){BOT.x=x;BOT.z=z}else if(suda(BOT.x,BOT.z,yaw))BOT.yaw=yaw;
      if(Math.abs(BOT.v)>.5){snd.tone(110,.12,.08,'square');if(t>e.uyar){e.uyar=t+4;toast('Kayık karaya çıkmaz.','n',2000)}}BOT.v*=-.3}
    botKoy(t);kurekCiz(e.kur,ceker);
    const s=Math.sin(BOT.yaw),c=Math.cos(BOT.yaw);pl.x=BOT.x;pl.z=BOT.z;pl.y=su;pl.yaw=BOT.yaw;
    oturt(me,e.kur,ceker);
    e.kam=kamKur(new V3(BOT.x+s*6,su+2.9,BOT.z+c*6),new V3(BOT.x-s*2,su+.5,BOT.z-c*2),58);e.sert=5;
    const q=inisYeri();dugAd(1,q?(q.iskele?'İskeleye in':'Kıyıya in'):'İn')};
  e.son=()=>{const q=e.indi;let p;if(q){p=q.p}else if(e.birak){p=A.w(6.2,-5)}else{p=A.w(6,1);demirle()}
    pl.x=p[0];pl.z=p[1];pl.y=groundP(p[0],p[1],su+1.5);pl.yaw=A.karaya;me.an.mode='gez';me.position.set(pl.x,pl.y,pl.z);me.rotation.set(0,pl.yaw,0);BOT.v=0;kurekCiz(0,0,1);if(q&&q.iskele)demirle();
    // bırakılan yer ötekilere bildirilir; kayık başkasınınsa karışılmaz
    if(ON.on&&!e.birak){olay({e:'bjk',k:botYeri(),t:Math.round(performance.now())});ON.uyan&&ON.uyan()}};
}

/* ---------- 6. yüzme ---------- */
function atla(){
  if(S.winter)return toast('Buz gibi! Bu havada göle girilmez.','n',3000);
  const p=A.w(6,-11.75),s=Math.sin(A.suya),c=Math.cos(A.suya);pl.x=p[0];pl.z=p[1];pl.y=N.iskele.ust+.05;pl.yaw=A.suya;pl.vy=3.4;pl.vx=-s*2.6;pl.vz=-c*2.6;pl.gr=false;pl.yuz=false;me.rotation.y=A.suya;atl=1;BS.tahta();
}
function iskeleyeCik(){const p=A.w(6,-10);pl.x=p[0];pl.z=p[1];pl.y=N.iskele.ust;pl.yuz=false;pl.der=0;pl.vy=0;pl.gr=true;pl.vx=pl.vz=0;me.an.mode='gez';snd.su(.6)}

/* ---------- 7. zar ---------- */
const YUZ_=['⚀','⚁','⚂','⚃','⚄','⚅'];
const zarPuan=z=>z[0]==z[1]?20+z[0]:z[0]+z[1];
function zar(){
  const e={el:0,ben:0,o:0,z:[1,1],hak:0,faz:'at',bek:0},{u,v}=N.zar;
  if(!basla(e,A,u+.95,v,Math.atan2(A.sx,A.sz),kamY(A,u,v,.85,.9,2.6,2.1,48)))return;
  me.an.mode='otur';me.an.o.yuk=.44;
  const goster=(b,y,d)=>{panel(b,y,[],d);U_.g.innerHTML='<div class="z">'+e.z.map(x=>YUZ_[x-1]).join('')+'</div>'};
  const at=()=>{e.z=[1+(Math.random()*6|0),1+(Math.random()*6|0)];BS.zar()};
  const basla_=()=>{e.faz='at';goster(`El ${e.el+1}/5 · sen ${e.ben} – amca ${e.o}`,'Çift gelirse en büyüğü; yoksa toplam. Bir zarı bir kez yeniden atabilirsin.',[{l:'Zar at',f:()=>{at();sor()}}])};
  const sor=()=>{e.faz='sec';goster(`Zarın: ${zarPuan(e.z)>=20?'çift '+e.z[0]:zarPuan(e.z)}`,'Birini yeniden at ya da kalsın.',[{l:'Kalsın',f:kapa},{l:'1. zarı at',f:()=>tek(0)},{l:'2. zarı at',f:()=>tek(1)}])};
  const tek=i=>{e.z[i]=1+(Math.random()*6|0);snd.nz(.12,.1,2600,2);kapa()};
  const kapa=()=>{const ben=zarPuan(e.z),bz=e.z.slice();at();let o=zarPuan(e.z);if(o<8){const i=e.z[0]<e.z[1]?0:1;e.z[i]=1+(Math.random()*6|0);o=zarPuan(e.z)}
    const s=ben>o?'Bu el senin.':ben<o?'Bu el amcanın.':'Berabere.';if(ben>o)e.ben++;else if(o>ben)e.o++;e.el++;const oz=e.z.map(x=>YUZ_[x-1]).join('');e.z=bz;
    const bitti=e.el>=5;goster(`${s} (${e.ben} – ${e.o})`,`Amca: ${oz}`+(bitti?(e.ben>e.o?' · Oyun senin!':e.ben<e.o?' · Oyun amcanın.':' · Yenişemediniz.'):''),[{l:bitti?'Yeni oyun':'Sonraki el',f:()=>{if(bitti){e.el=e.ben=e.o=0}basla_()}}]);
    if(bitti){const b=bv();if(e.ben>e.o){b.zar=(b.zar||0)+1;save();snd.ok();tepki([['Zarcı Nuri Amca','Zar da senden yana bugün yeğenim.']])}else if(e.o>e.ben)tepki([['Zarcı Nuri Amca','Darılmaca yok, bir dahakine sen alırsın.']])}};
  basla_();
}

/* ---------- 8. uçurtma ---------- */
function ucurtma(){
  const e={g:.45,ip:8,t:0,ger:0,gev:0,yuk:0,max:0},{u,v}=N.kite,yw=A.suya;
  if(!basla(e,A,u,v,yw,kamY(A,u,v-6,5,3.5,13,2.6,72)))return;
  panel('Uçurtma','Gerginliği yeşilde tut: Çek ('+tusAd('E')+') ve İp ver (S).',[{ad:'Gerginlik',yesil:[.3,.72],kir:[.9,1]},{ad:'İp'}],[{l:'Çek',tut:1},{l:'İp ver',tut:1,k:'KeyS'}]);
  e.tus=k=>k=='KeyS'||k=='ArrowDown';
  FX.kite.visible=FX.ip.visible=true;snd.nz(.6,.07,700);
  e.tick=(d,t)=>{e.t+=d;
    const cek=basili(0)&&!(K.KeyS||tut==1),ver=basili(1)||K.ArrowDown||(joy.y||0)>.5;
    const yel=Math.sin(e.t*.9)*.5+Math.sin(e.t*2.3)*.3+Math.sin(e.t*.31)*.4;
    e.g=clamp(e.g+((cek?.5:0)-(ver?.45:0)+yel*.22-.07)*d,0,1);
    const yesil=e.g>.3&&e.g<.72;
    if(ver&&e.g>.2)e.ip=Math.min(80,e.ip+d*7);if(cek)e.ip=Math.max(6,e.ip-d*1.2);
    if(yesil)e.ip=Math.min(80,e.ip+d*.9);
    const el=.35+clamp(e.g,0,.8)*.85;e.yuk=damp(e.yuk||2,Math.sin(el)*e.ip*.62+1.5-(e.g<.15?6:0),1.2,d);if(e.yuk>e.max)e.max=e.yuk;
    const yan=Math.sin(e.t*.7)*e.ip*.12+Math.sin(e.t*5)*(e.g>.85?.7:.1),uz=Math.cos(el)*e.ip*.6+3,p=A.w(u+yan,v-uz),kx=p[0],ky=pl.y+Math.max(.6,e.yuk),kz=p[1];
    FX.kite.position.set(kx,ky,kz);FX.kite.rotation.set(-.35,A.suya,Math.sin(e.t*2.1)*.22);FX.kite.scale.setScalar(1.25);
    const P=FX.ip.geometry.attributes.position,hx=pl.x,hy=pl.y+1.2,hz=pl.z;P.setXYZ(0,hx,hy,hz);P.setXYZ(1,(hx+kx)/2,(hy+ky)/2-(1-e.g)*e.ip*.09,(hz+kz)/2);P.setXYZ(2,kx,ky,kz);P.needsUpdate=true;
    uzan(me,.12,1.25,-.5);me.an.rt=.31;
    e.kam=kamKur(new V3(pl.x+A.nx*5+A.sx*1.6,pl.y+2.2,pl.z+A.nz*5+A.sz*1.6),new V3((pl.x+kx*2)/3,(pl.y+2+ky*2)/3,(pl.z+kz*2)/3),68);
    bar(0,e.g,e.g>.9?'#ff4a3a':'#fff');bar(1,e.ip/80,'#fff',e.ip/80);yaz(`Yükseklik ${Math.round(e.yuk)} m · ip ${Math.round(e.ip)} m · rekor ${bv().ucurtma} m`);
    e.ger=e.g>.93?e.ger+d:0;e.gev=e.g<.1?e.gev+d:Math.max(0,e.gev-d);
    if(e.ger>1.1){toast('İp koptu, uçurtma göle doğru gitti.','n',3200);BS.kop();bitir()}
    else if(e.gev>2.2){toast('Yel kesildi, uçurtma yere indi.','n',3200);bitir()}};
  e.son=()=>{FX.kite.visible=FX.ip.visible=false;const b=bv(),m=Math.round(e.max);if(m>b.ucurtma){b.ucurtma=m;save();toast('Uçurtma rekoru: '+m+' m','k',3400);if(m>=25)tepki([['Elif','Abi ne kadar yükseldi, görünmüyo nerdeyse!']])}};
}

/* ---------- 9. top ---------- */
function topOyna(){
  const e={faz:'hazir',t:0,say:0,x:0,sure:1.5,geri:0},{u,v}=N.top,yw=Math.atan2(-A.sx,-A.sz);// karşıya: +u
  if(!basla(e,A,u-3.2,v,yw,kamY(A,u,v,1.4,-9.5,-5,4,58)))return;
  const cocuk=A.v3(u+3.2,v,1.35),benim=()=>new V3(pl.x+A.sx*.45,pl.y+1.5,pl.z+A.sz*.45);
  const at=()=>{e.faz='ucus';e.t=0;e.geri=0;e.sure=Math.max(.85,1.7-e.say*.07)+Math.random()*.2;BS.topa()};
  const vur=()=>{if(e.faz=='hazir'||e.faz=='dustu'){e.say=0;e.faz='ucus';panel('Top elden ele','Top sana gelirken işaret yeşildeyken vur.',[{ad:'Zamanlama',yesil:[.74,.97]}],[{l:'Vur',f:vur}]);at();return}
    if(e.faz!='ucus'||e.geri)return;const k=e.t/e.sure;uzan(me,.05,1.9,-.4);me.an.rt=.62;
    if(k>.72&&k<1.02){e.geri=1;e.t=0;e.say++;snd.tone(220,.07,.16,'sine',120);const n=kisiler.Yusuf;if(n){uzan(n.g,.1,1.9,-.4);n.g.an.rt=.62}}else yaz('Erken vurdun, topu bekle.')};
  const son=()=>{e.faz='dustu';const b=bv();let r='';if(e.say>b.top){b.top=e.say;save();r=' Rekor!';snd.ok()}FX.top.position.set(pl.x+A.sx,pl.y+.14,pl.z+A.sz);
    panel('Top yere düştü',`${e.say} karşılama.${r} Rekor: ${b.top}`,[],[{l:'Bir daha',f:vur}]);if(e.say>=10)tepki([['Yusuf','On oldu on! Beraber rekor kırdık.']]);else tepki([['Elif','Olsun, baştan!'],['Yusuf','Bu sefer güneş gözüme geldi.']])};
  panel('Top elden ele','Yusuf ile Elif\'e karşı topu düşürme.',[],[{l:'Servis at',f:vur}]);FX.top.visible=true;FX.top.position.copy(cocuk);
  e.tick=d=>{if(e.faz!='ucus')return;e.t+=d;const a=e.geri?benim():cocuk,b=e.geri?cocuk:benim(),k=e.t/(e.geri?e.sure*.7:e.sure);
    if(e.geri){FX.top.position.lerpVectors(a,b,k);FX.top.position.y+=Math.sin(Math.PI*clamp(k,0,1))*2.2;bar(0,0);if(k>=1){if(e.say==6)tepki([['Elif','Altı! Düşürme sakın!']]);at()}}
    else{FX.top.position.lerpVectors(a,b,Math.min(k,1.06));FX.top.position.y+=Math.sin(Math.PI*clamp(k,0,1))*2.4-Math.max(0,k-1)*6;bar(0,k*.86+.0,k>.86?'#7fe0a0':'#fff');FX.top.rotation.x+=d*5;if(k>1.12)son()}};
  e.son=()=>{FX.top.visible=false};
}

/* ---------- 10. piknik ---------- */
function piknikCiz(){FX.ortu.visible=!!BARAJ.ortu;FX.karpuz.visible=BARAJ.ortu&&BARAJ.karpuz==1;FX.dilim.visible=BARAJ.ortu&&BARAJ.karpuz==2}
function piknik(){
  const e={faz:'otur',t:0,kes:0,fark:0},{u,v}=N.piknik;
  if(!BARAJ.ortu){BARAJ.ortu=1;piknikCiz();BS.bez();toast('Örtü serildi, sepet köşede.','n',2600);return}
  if(!basla(e,A,u,v+.75,A.suya,kamY(A,u,v,.35,2.2,2.6,2.1,50)))return;
  me.an.mode='otur';me.an.o.yuk=.16;
  const ana=()=>{e.faz='otur';const d=[];
    if(BARAJ.karpuz==2)d.push({l:'Dilim ye',f:()=>{snd.nz(.2,.09,700);uzan(me,.05,1.0,-.3);me.an.rt=.62;e.ye=(e.ye||0)+1;yaz(e.ye<4?['Buz gibi, içi kıpkırmızı.','Çekirdeği göle doğru üfledin.','Bal gibiymiş.'][e.ye-1]:'Bir dilim daha yersen yerinden kalkamazsın.')}},{l:'Dağıt',f:()=>{tepki([['Elif','Göbeği benim demiştim!'],['Nurcan Abla','Allah bereket versin, tam da içimiz yanmıştı.'],['Rıza Abi','Kesen de sağ olsun, getiren de.']]);BARAJ.karpuz=0;piknikCiz();bitir()}});
    else d.push({l:`Karpuz kes (${bv().karpuz})`,f:()=>{if(BARAJ.karpuz!=1){if(bv().karpuz<1)return toast('Karpuz yok; büfeden al.','n',2400);de('karpuz',-1);BARAJ.karpuz=1;piknikCiz()}kesF()}});
    d.push({l:'Uzan, gölü seyret',f:()=>yaz(['Rüzgâr kamışları yatırıyor.','Bir sazan suyu yarıp geri daldı.','Karşı yamaçta koyun çanları.','Bulutun gölgesi gölün üstünden geçti.'][e.z=((e.z||0)+1)%4])},{l:'Örtüyü topla',f:()=>{BARAJ.ortu=0;piknikCiz();bitir()}});
    panel('Piknik','Örtünün üstündesin.',[],d)};
  const kesF=()=>{e.faz='kes';e.t=0;e.kes=0;e.fark=0;panel('Karpuz','Çizgi ortadayken kes: 3 kesim.',[{ad:'Bıçak',yesil:[.42,.58]}],[{l:'Kes',f:()=>{const x=.5+.5*Math.sin(e.t*3.4);e.fark+=Math.abs(x-.5);e.kes++;BS.karpuz();uzan(me,.1,.9,-.4);me.an.rt=.62;
      if(e.kes>=3){BARAJ.karpuz=2;piknikCiz();const iyi=e.fark<.3;snd.ok();ana();yaz(iyi?'Dilimler cetvelle çizilmiş gibi.':e.fark<.75?'Biri kalın biri ince; kapışılır.':'Yamuk yumuk ama tadı aynı.')}else yaz('Kalan kesim: '+(3-e.kes))}}])};
  e.tick=d=>{e.t+=d;if(e.faz=='kes')bar(0,.5+.5*Math.sin(e.t*3.4))};
  e.yenile=()=>{if(!BARAJ.ortu)bitir();else if(e.faz=='otur')ana()};
  ana();
}

/* ---------- online: ortak kayık, mangal, ateş ve örtü ---------- */
// arkadaşın son bildirimindeki etkinlik; uzun süredir ses yoksa sayılmaz
const taze=u=>{const s=u.buf[u.buf.length-1];return s&&performance.now()-u.son<8000&&Array.isArray(s.bj)?s.bj:null};
const sayilar=b=>{for(let i=1;i<b.length;i++)if(!Number.isFinite(b[i]))return false;return true};
const botOlur=(x,z)=>Math.hypot(x-A.ox,z-A.oz)<240;
function kayikBj(u){const b=taze(u);return b&&b[0]=='k'&&b.length==6&&sayilar(b)&&botOlur(b[1],b[2])&&!(u.buf[u.buf.length-1].t<=u.bjT)?b:null}
const mangalBj=(u,i)=>{const b=taze(u);return b&&b[0]=='m'&&b[1]===i&&b.length>=4&&b.length<=8&&sayilar(b)?b:null};
// birden çok kişi diyorsa odada önce olan
function kayikta(){if(!ON.on)return null;let r=null;for(const u of ON.p.values())if((!r||u.j<r.j)&&kayikBj(u))r=u;return r}
function mangalda(i){if(!ON.on)return null;let r=null;for(const u of ON.p.values())if((!r||u.j<r.j)&&mangalBj(u,i))r=u;return r}
const benKayikta=()=>!!(BARAJ.etk&&BARAJ.etk.bot);
BARAJ.ag=()=>BARAJ.etk&&BARAJ.etk.ag?BARAJ.etk.ag():null;
// her karede, yaya çizilen arkadaş için: kayıktaysa kayığı sürer ve onu içine oturtur
BARAJ.uzak=(u,d)=>{
  const b=u===kayikta()?kayikBj(u):null;
  if(!b){if(u.kk){const s=u.buf[u.buf.length-1];if(!s.bj||s.bj[0]!='k'){u.kk=false;if(!benKayikta()&&!kayikta())kurekCiz(0,0,1)}}return}
  if(benKayikta())return;
  const uzak=!u.kk||Math.hypot(b[1]-BOT.x,b[2]-BOT.z)>6,k=uzak?1:1-Math.exp(-d*10);
  if(!u.kk){u.kk=true;u.kur=b[4]}
  BOT.x+=(b[1]-BOT.x)*k;BOT.z+=(b[2]-BOT.z)*k;BOT.yaw+=wrap(b[3]-BOT.yaw)*k;BOT.v=0;
  const o=u.kur;if(b[5])u.kur+=d*3.4;u.kur+=wrap(b[4]-u.kur)*Math.min(1,d*6);if(b[5]&&Math.floor(u.kur/TAU)>Math.floor(o/TAU))kurekHalka();
  botKoy(T0);kurekCiz(u.kur,b[5]);oturt(u.g,u.kur,b[5]);u.g.an.mode='otur';u.g.an.o.yuk=.34;u.x=u.g.position.x;u.y=u.g.position.y;u.z=u.g.position.z};
// kayık bırakıldı (ya da odaya yeni girene yeri geldi)
BARAJ.birakAl=(u,k,t)=>{
  if(u){u.kk=false;if(Number.isFinite(t))u.bjT=t}
  if(!Array.isArray(k)||k.length!=3||!k.every(Number.isFinite)||!botOlur(k[0],k[1])||benKayikta()||kayikta())return;
  BOT.x=k[0];BOT.z=k[1];BOT.yaw=k[2];BOT.v=0;botKoy(T0);kurekCiz(0,0,1)};
// kayıktayken kopan arkadaşın kayığı iskeleye döner
BARAJ.gitti=u=>{if(u.kk&&!benKayikta()&&!kayikta()){demirle();kurekCiz(0,0,1)}};
// ateş, örtü ve karpuz oda için ortak: en son değiştirenin dediği geçerli
const OR=[0,0,0];let orTs=0;
BARAJ.fark=()=>{
  const a=BARAJ.ates?1:0,o=BARAJ.ortu?1:0,k=BARAJ.karpuz|0;if(a==OR[0]&&o==OR[1]&&k==OR[2])return null;
  const sondu=!a&&OR[0]&&!gece()&&o==OR[1]&&k==OR[2];OR[0]=a;OR[1]=o;OR[2]=k;
  if(sondu)return null;// gündüz sönmesi herkeste kendiliğinden olur
  orTs=yuv(Math.max(saat(),orTs+.01));return[a,o,k,orTs]};
BARAJ.ortakAl=q=>{
  if(!Array.isArray(q)||q.length!=4||!q.every(Number.isFinite)||q[3]<=orTs||q[3]>saat()+120)return;
  orTs=q[3];BARAJ.ates=OR[0]=q[0]?1:0;BARAJ.ortu=OR[1]=q[1]?1:0;BARAJ.karpuz=OR[2]=q[2]==1||q[2]==2?q[2]:0;
  piknikCiz();const e=BARAJ.etk;e&&e.yenile&&e.yenile()};
BARAJ.tum=()=>({d:orTs?[OR[0],OR[1],OR[2],orTs]:0,k:botYeri()});
// arkadaşın mangalı: köz, duman ve şişler; takım ilk gerektiğinde kurulur
const UM=[null,null];
function umKur(i){
  const yer=i?C:A,M=i?N.mangalC:N.mangal,p=yer.v3(M.u,M.v,.76),m={x:p.x,y:p.y,z:p.z,g:0,p:[],acik:false,koz:kozKur(),duman:dumanKur(),isik:lamba(0xff8a3a,0,12,1.6)};
  m.koz.position.copy(p);m.koz.rotation.y=yer.th;m.isik.position.set(p.x,p.y+.3,p.z);scene.add(m.isik);
  m.sis=[0,1,2,3].map(j=>{const o=sisKur(),q=yer.w(M.u-.3+j*.2,M.v);o.position.set(q[0],p.y+.14,q[1]);o.rotation.set(0,yer.th,0);return o});return m}
function uzakMangal(d,t){
  for(let i=0;i<2;i++){
    const u=mangalda(i),yer=i?C:A,b=u&&!(BARAJ.etk&&BARAJ.etk.mangal===i)&&Math.hypot(cam.position.x-yer.ox,cam.position.z-yer.oz)<150?mangalBj(u,i):null;let m=UM[i];
    if(!b){if(m&&m.acik){m.acik=m.koz.visible=m.duman.visible=false;m.g=m.isik.intensity=0;for(let j=0;j<4;j++)m.sis[j].visible=false}continue}
    if(!m)m=UM[i]=umKur(i);
    const k=clamp(b[2],0,1);m.acik=m.koz.visible=true;m.g=clamp(b[3],0,1.4);m.koz.material.color.setRGB(.1+k*(.75+.1*Math.sin(t*9)),.08+k*k*.1,.07);m.isik.intensity=k*9;
    for(let j=0;j<4;j++){const o=m.sis[j],c=b[4+j],var_=c>=0&&c<0x2000000;if(var_){o.et.material.color.setHex(c>>>1);const z=(c&1)*Math.PI;o.rotation.z=o.visible?damp(o.rotation.z,z,14,d):z}o.visible=var_}
    dumanTick(d,m.duman,m)}}

/* ---------- büfe ---------- */
const MAL=[['komur','Kömür torbası',25,1],['kofte','Köfte (3 şiş)',60,3],['tavuk','Tavuk (3 şiş)',45,3],['sucuk','Sucuk (3 şiş)',50,3],['biber','Biber-domates (3 şiş)',20,3],['karpuz','Karpuz',30,1]];
function bufe(){const v=bv();menu('Baraj büfesi',[{t:`Cebinde ${S.money} ₺. Kömür ${v.komur}, köfte ${v.kofte}, tavuk ${v.tavuk}, sucuk ${v.sucuk}, biber ${v.biber}, karpuz ${v.karpuz}, balık ${balikVar()}.`},
  {l:'Mangal takımı: kömür, köfte, tavuk, biber · 130 ₺',f:()=>al([['komur',1],['kofte',3],['tavuk',3],['biber',3]],130)},
  ...MAL.map(([k,ad,f,n])=>({l:`${ad} · ${f} ₺`,f:()=>al([[k,n]],f)})),
  ...(S.money<25&&v.komur<1?[{l:'Veresiye: kömür ve biber',f:()=>{v.komur++;v.biber+=3;save();toast('Büfeci Ayten: Sonra ödersin, boş dönme.','k',3400)}}]:[]),
  {l:'Kapat',cls:'ana'}])}
function al(l,f){if(S.money<f)return toast('Paran yetmiyor.','n',2400);S.money-=f;const v=bv();for(const[k,n]of l)v[k]+=n;save();snd.coin();bufe()}
BARAJ.al=al;

/* ---------- etkileşim noktaları ---------- */
// kayıktayken ya da yüzerken alınan kayıt en yakın kıyıyı gösterir: açılışta gölün ortasında kalınmaz
function kiyiBul(x,z){for(let r=1;r<260;r+=1.5){const n=Math.max(16,Math.round(r*2));for(let i=0;i<n;i++){const a=i*TAU/n,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;if(!lakeAt(X,Z)&&!insideB(X,Z))return[X,Z]}}return A.w(6,1.5)}
function kayitYeri(){const eski=yerim;yerim=function(){const y=eski();
  if(y&&y.a<0&&(BARAJ.etk&&BARAJ.etk.bot||pl.yuz)&&Math.hypot(pl.x-A.ox,pl.z-A.oz)<300){const q=kiyiBul(pl.x,pl.z);y.p=[+q[0].toFixed(2),+groundP(q[0],q[1],su+1.5).toFixed(2),+q[1].toFixed(2),+A.karaya.toFixed(3)]}
  return y}}
function noktalar(){
  const bos=()=>!mode&&!IS.etkin,P=(yer,u,v,h,l,f,r=2,c)=>{const o={p:yer.v3(u,v,h),l,f,r,c:c?()=>bos()&&c():bos};IT.push(o);return o};
  P(A,N.mangal.u,N.mangal.v,1,'Mangalı yak',()=>mangal(A,N.mangal),1.9);
  P(C,N.mangalC.u,N.mangalC.v,1,'Mangalı yak',()=>mangal(C,N.mangalC),1.9);
  P(A,N.semaver.u,N.semaver.v,1.1,'Semaverde çay demle',()=>semaver(A,N.semaver));
  P(C,N.semaverC.u,N.semaverC.v,1.1,'Semaverde çay demle',()=>semaver(C,N.semaverC));
  P(A,N.bufe.u,N.bufe.v+.4,1.2,'Büfeden alışveriş',bufe,2.2);
  P(A,N.cadir.u,N.cadir.v-1.7,.8,()=>bv().cadir>=4?'Çadır: uyu ya da topla':bv().cadir?'Çadırı kurmaya devam et':'Çadır kur',()=>bv().cadir>=4?cadirMenu():cadirKur(),2.2);
  P(A,N.ates.u,N.ates.v-.7,.7,()=>BARAJ.ates?'Ateşin başına otur':'Kamp ateşi yak',()=>BARAJ.ates?atesOtur():atesYak(),2);
  P(A,N.tas.u,N.tas.v,.9,'Taş sektir',tasSektir,2.2);
  {const q=A.w(8.2,-5);IT.push({p:new V3(q[0],N.iskele.ust+.7,q[1]),l:'Kayığa bin',f:kayik,r:2.4,c:()=>bos()&&!pl.yuz,her:1})}
  {const o={p:new V3(...(p=>[p[0],N.iskele.ust+1,p[1]])(A.w(6,-10.3))),l:'İskeleden göle atla',f:atla,r:1.8,c:()=>bos()&&!pl.yuz};IT.push(o);
    const q=A.w(6,-11.8);IT.push({p:new V3(q[0],su+.5,q[1]),l:'İskeleye çık',f:iskeleyeCik,r:2.6,c:()=>bos()&&pl.yuz,her:1})}
  P(A,N.zar.u,N.zar.v,.9,'Amcayla zar at',zar,2);
  P(A,N.kite.u,N.kite.v,1,'Uçurtma uçur',ucurtma,2.4);
  P(A,N.top.u-3.2,N.top.v,1,'Çocuklarla top oyna',topOyna,2.4);
  P(A,N.piknik.u,N.piknik.v,.6,()=>BARAJ.ortu?'Örtüye otur':'Piknik örtüsünü ser',piknik,2.2);
  // iskele ucundan olta (balık oyunu isler.js'teki oyunun kendisi)
  const o=A.w(5.5,-9.6),w=A.w(2,-16),n={x:o[0],z:o[1],wx:w[0],wz:w[1],wy:su,gol:1,ad:'piknik iskelesi',y:N.iskele.ust,ry:Math.atan2(-(w[0]-o[0]),-(w[1]-o[1]))};
  BARAJ.olta=n;const q=A.w(5.5,-8.4);// IS.balikN'e eklenmez: tabelalı noktalar orada
  IT.push({p:new V3(q[0],N.iskele.ust+1,q[1]),l:'Olta at (piknik iskelesi)',f:()=>isBalikBasla(n),r:1.6,c:()=>bos()&&!pl.yuz});
}
function halk(){
  kisi(A,'Nurcan Abla',-6,18.75,A.suya,{m:'hatice',yuk:.44},{sit:1});
  kisi(A,'Rıza Abi',-5.4,17.25,A.karaya,{m:'veysel',yuk:.44},{sit:1});
  kisi(A,'Mangalcı Satılmış Amca',-3,9.75,A.suya,{m:'huseyin'});
  kisi(A,'Balıkçı Cemal',-9,1.6,A.suya,{m:'memis'});
  kisi(A,'Büfeci Ayten',-6.4,27.2,A.suya,{m:'gelin'});
  for(const[ad,u,v,m]of[['Yusuf',20.2,29,'erkek2'],['Elif',20.6,31,'gelin2']]){const n=kisi(A,ad,u,v,Math.atan2(A.sx,A.sz),{m});n.g.scale.setScalar(.68)}
  kisi(C,'Piknikçi Hasan Dede',.4,2.75,C.suya,{m:'kemal',yuk:.44},{sit:1});
  kisi(A,'Zarcı Nuri Amca',-12.95,23.5,Math.atan2(-A.sx,-A.sz),{m:'erkek',yuk:.44},{sit:1});
  // balıkçının kamışı
  {Y=A;L=[];cy(L,.015,2.6,-8.75,Y.y(-9,1.6)+1.4,-.6,0x8a6434,-1.1);cy(L,.16,.28,-9.7,Y.y(-9.7,1.6)+.14,-1.6,0x7f8890);grp.add(mesh(L,mat))}
}

/* ---------- her kare ---------- */
let son_=0,kamP=new V3,kamT=new V3,kamAc=false,padB=0,padX=0,ateşSes=0,yakin=false,atl=0;
function tick(){
  const d=clamp(T0-son_,0,.05);son_=T0;const t=T0;
  const dA=Math.hypot(cam.position.x-A.ox,cam.position.z-A.oz),dC=Math.hypot(cam.position.x-C.ox,cam.position.z-C.oz);
  grp.visible=dA<400;grpC.visible=dC<400;yakin=dA<400;
  FX.kayik.visible=yakin;for(let i=0;i<4;i++)FX.cadir[i].visible=yakin&&i<bv().cadir;
  FX.ortu.visible=yakin&&!!BARAJ.ortu;FX.karpuz.visible=FX.ortu.visible&&BARAJ.karpuz==1;FX.dilim.visible=FX.ortu.visible&&BARAJ.karpuz==2;
  anaIsik.intensity=yakin&&U.night.value>.35?14:0;
  const e=BARAJ.etk;
  // dışarıdan kesilirse (araç, başka mod) temizle
  if(e&&(mode!='baraj'||pl.car)){if(mode=='baraj')mode=null;bitir()}
  if(!play)return;
  if(atl){atl+=d;if(pl.yuz||pl.y<su-.15){atl=0;BS.cup()}else if(atl>4)atl=0}
  // kamp ateşi
  if(BARAJ.ates&&!gece())BARAJ.ates=0;
  const ates=!!BARAJ.ates&&yakin;FX.alev.visible=ates;FX.isik2.intensity=ates?18+Math.sin(t*11)*3+Math.sin(t*23)*2:0;
  if(ates){FX.alev.scale.set(1+Math.sin(t*9)*.08,1+Math.sin(t*13)*.14+Math.sin(t*7)*.1,1+Math.cos(t*11)*.08);FX.alev.rotation.y=t*1.7;
    ateşSes-=d;if(ateşSes<0&&Math.hypot(pl.x-FX.alev.position.x,pl.z-FX.alev.position.z)<20){ateşSes=1;BS.ates(1-.9*Math.hypot(pl.x-FX.alev.position.x,pl.z-FX.alev.position.z)/20)}}
  // boştayken amcanın mangalı tüter
  if(!BARAJ.etk){if(dA<120)dumanAyar(A.v3(N.amca.u,N.amca.v,.9),.65);else DM.g=0;FX.isik.intensity=0;if(dA<120){const p=A.v3(N.amca.u,N.amca.v,.76);FX.koz.position.copy(p);FX.koz.rotation.y=A.th;FX.koz.material.color.setRGB(.8,.25+Math.sin(t*5)*.05,.08);FX.koz.visible=true}else FX.koz.visible=false}
  if(yakin||dC<150)dumanTick(d);else FX.duman.visible=false;
  if(ON.on)uzakMangal(d,t);
  if(!BARAJ.etk&&yakin&&Math.abs(BOT.v)<.01)botKoy(t);
  const E=BARAJ.etk;if(!E){kamAc=false;padB=1;return}
  if(!busy&&!dlg&&$('har').classList.contains('hid')){// harita açıkken oyun bekler
    const p=PAD.on&&padBul();if(p){const b=p.buttons[1]?.pressed?1:0,x=p.buttons[14]?.pressed?-1:p.buttons[15]?.pressed?1:0;if(b&&!padB){padB=b;vazgec();return}padB=b;if(x&&x!=padX&&dugmeler.length){sec=(sec+x+dugmeler.length)%dugmeler.length;secCiz()}padX=x}else padB=0;
    E.tick&&E.tick(d,t)}
  if(BARAJ.etk!==E)return;
  show('bj',!busy&&$('har').classList.contains('hid'));
  // kamera
  const k=E.kam;if(k){if(!kamAc){kamAc=true;kamP.copy(cam.position);kamT.copy(cam.position).add(cam.getWorldDirection(new V3).multiplyScalar(5))}
    const a=1-Math.exp(-d*(E.sert||4));kamP.lerp(k.from,a);kamT.lerp(k.to,a);cam.position.copy(kamP);cam.lookAt(kamT);
    const dik=innerWidth<innerHeight?16:0;if(Math.abs(cam.fov-k.fov-dik)>.1){cam.fov=lerp(cam.fov,k.fov+dik,a);cam.updateProjectionMatrix()}
    // konu, panelin üstünde kalan boşluğun ortasına gelsin
    const boy=U_.boy||(U_.boy=U_.e.offsetHeight);cam.rotateX(-Math.min(.3,Math.atan(boy/innerHeight*Math.tan(cam.fov*Math.PI/360))));me.visible=true}
}
BARAJ.oyunlar={mangal:()=>mangal(A,N.mangal),mangalC:()=>mangal(C,N.mangalC),semaver:()=>semaver(A,N.semaver),cadirKur,cadirMenu,atesYak,atesOtur,tas:tasSektir,kayik,atla,iskeleyeCik,zar,ucurtma,top:topOyna,piknik,bufe};
BARAJ.panel=()=>({sec,d:dugmeler.map(q=>q.l),h:U_.h.textContent,p:U_.p.textContent});

window.barajKur=function(){
  if(!KOY||BARAJ.kurulu)return;const t0=performance.now();
  mat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),.85);
  uiKur();otKes();kayitYeri();kurAna();kurCam();fxKur();halk();for(const ad in kisiler)tekCizim(kisiler[ad]);noktalar();
  places.push({x:A.w(0,18)[0],z:A.w(0,18)[1],n:'Baraj piknik alanı',r:60,b:1});
  // otobüs durağı: durak listesi bu yer eklenmeden kurulduğu için sona eklenir
  const yer=places[places.length-1],ot=DUR[0],dk=ot&&durakBul(yer.n,yer.x,yer.z,'baraj');BARAJ.durak=dk&&Math.hypot(dk.x-yer.x,dk.z-yer.z)<900?dk:null;
  if(BARAJ.durak){dk.yer=yer;dk.of=DUR.length*47.3%ARA;dk.km=Math.hypot(dk.x-ot.x,dk.z-ot.z)/1000*1.26;dk.fi=fiyat(dk,ot);DUR.push(dk)}
  for(const g of[grp,grpC]){g.updateMatrixWorld(true);dondur(g)}
  anim.push(tick);BARAJ.kurulu=true;BARAJ.grp=grp;BARAJ.grpC=grpC;BARAJ.FX=FX;BARAJ.ms=performance.now()-t0;
};
})();
