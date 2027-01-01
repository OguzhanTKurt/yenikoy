// KOSTÜ kampüsü ve çevresinin insanları: öğrenciler, görevliler, yayalar, esnaf, köpekler.
// Köydeki karakter modelleri ve hareketleri kullanılır; giysi rengi, çanta, önlük, saç tek ağa eklenir (kişi başı tek çizim).
'use strict';
const KOSTUNPC={kisiler:[],kuyruk:[],kuruldu:false,ms:0,kare:0};
function kostuNpcKur(){
  if(KOSTUNPC.kuruldu||typeof BID=='undefined'||BID!='kocaeli')return;KOSTUNPC.kuruldu=true;
  const N=KOSTUNPC,ks=N.kisiler,is=N.kuyruk;
  // gerçek yer; ?npc=x,z ile deneme için boş bir düzlüğe taşınır
  const q=(new URLSearchParams(location.search).get('npc')||'').split(',').map(Number),
    DX=q.length==2&&isFinite(q[0])&&isFinite(q[1])?q[0]+2600:0,DZ=DX?q[1]-7030:0,MX=-2600+DX,MZ=7030+DZ;
  N.merkez=[MX,MZ];
  let tohum=230501;const R=()=>{tohum=tohum+0x6D2B79F5|0;let t=Math.imul(tohum^tohum>>>15,1|tohum);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};
  const sec=a=>a[R()*a.length|0],ac=(dx,dz)=>Math.atan2(-dx,-dz);

  /* ---------- laflar ---------- */
  const OGR=['Vize haftası ne ara geldi ya?','Tavus kuşu yine kuyruğunu açtı, derse geç kalacağım.','Sabah tavusun sesine sıçradım, kedi sandım.','Tavusa tost vermeye kalkma, yem versen yeter.','Mavi boyunlu olan bana bakıp poz veriyor gibi.','Akşam tavusu bankın üstünde uyurken gördüm.','Sekiz buçuk dersine kim uyanabiliyor, merak ediyorum.','Devamsızlığım sınırda, bu dersi kaçıramam.','Kantinde tost yine zamlanmış.','Staj yeri arıyorum, duyduğun bir yer var mı?','Kütüphanede boş yer kalmamış, koridorda çalışacağız.','Servisi iki dakikayla kaçırdım.','Ders çıkışı Fika’da buluşuyoruz, gelirsen gel.','Hava bozacak gibi, şemsiye de almadım.','Finale üç hafta var, daha notları toplamadım.','Fotokopici kapanmadan slaytları bastırmam lazım.','Bu kahve olmasa ilk derste uyurdum.','Anatomi ezberi bitmiyor, kemikler rüyama giriyor.','Grup ödevinde yine her şey bir kişiye kaldı.','Ders programı yine değişmiş, baktın mı?','Bütünlemeye kalmayayım, başka bir şey istemiyorum.','Yemekhane sırası kapıya kadar uzamış.','Laboratuvar önlüğümü evde unuttum.','Şarjım yüzde beş, priz bilen var mı?','İzmit’e dönüş otobüsü kaçtaydı?','Bugün ders erken biterse sahile ineriz.','Sunum sırası bana geliyor, elim ayağım titriyor.','Notlar açıklanmış, bakmaya cesaretim yok.','Yurttan buraya yürümek spor yerine geçiyor.','Hoca yoklamayı dersin sonunda aldı, iyi ki çıkmamışım.','Quiz varmış, kimse söylemedi.','Beceri sınavında kan basıncı ölçeceğiz, koluna ihtiyacım var.','Bahçede oturmak dersten güzel.','Kampüs kartımı nereye koydum ben?','Bir ekmek arası yiyip derse yetişeceğim.','Kulüp toplantısı perşembeymiş, geliyor musun?','Bahar şenliği için şimdiden gün sayıyorum.','Dün gece üçe kadar rapor yazdım.','Öğrenci işlerinde sıra numarası aldım, hâlâ bekliyorum.','Amfinin arkasından tahta hiç görünmüyor.','Kalem ödünç alabilir miyim? Söz, geri veririm.','Bu dönem ortalamayı yükselteceğim, ciddiyim.','Akşam halı saha var, bir kişi eksik.','Potaya bir basket atamadan gitmem.','Çay mı kahve mi? Kantine iniyorum.','Wi-Fi yine nazlanıyor.','Ders kitabının ikinci elini bulan haber versin.','Hastane stajında ayakta durmaktan bacaklarım koptu.','Diş protez labında bugün alçıyla boğuştum.','Mikroskopta gördüğüm şey meğer kirpiğimmiş.','İlk ders boşmuş, boşuna koşmuşum.','Yağmurda Ilıca Caddesi’ni yürümek ayrı dert.','Eve gidince uyuyacağım, ders falan yok.','Sınav takvimi asılmış, iki sınav aynı günde.','Biraz güneş görelim, bütün gün sınıftayız.','Arkadaş, şu özeti bana da atsana.','Mezun olunca bu bahçeyi özleyeceğim galiba.','Otoparkta yer bulmak ayrı bir başarı.','Bugün kendime ödül: kantinden poğaça.','Körfez’den esiyor, mont şart.','Hazırlıktan arkadaşımı gördüm, boyu uzamış resmen.','Proje teslimi cumaya, ben daha başlıktayım.','Danışmana mail attım, cevabı bekliyorum.','Yeni döneme yeni defter aldım, ilk sayfa güzel, sonrası karışık.','Tanıştığımıza sevindim, derste görüşürüz.','Bir gün de derse erken geleyim dedim, sınıf boş.','Kantinde sıra bana gelene kadar teneffüs bitiyor.'],
    GOR=['Hoş geldin, kolay gelsin.','Kimliğini yanında taşı evladım, giriş kartsız olmuyor.','Koridorda koşmayın, yeni sildim.','Çay taze, istersen bir bardak koyayım.','Poğaçalar sabah geldi, sıcakken al.','Bozuk paran var mı? Üstü kalmadı.','Bu aralar herkes tost istiyor, makine soğumuyor.','Güller bu sene erken açtı, dalını koparma.','Çimi yeni biçtim, mis gibi koktu.','Yaprak süpürmekle bitmiyor, rüzgâr geri getiriyor.','Çöpü kutuya atarsan bana iş kalmaz.','Ziyaretçiysen kapıdaki deftere yazılman lazım.','Araç girişi Bizim Sokak’tan.','Aradığın sınıf koridorun sonunda, sağda.','Danışma burası, ne soracaksın?','Ders başladı, sessiz geçelim lütfen.','Sorusu olan ders sonunda gelsin.','Okuyun gençler, sınav slayttan ibaret değil.','Yoklama kâğıdı dolaşıyor, imzayı unutma.','Kayıp anahtarlık bulundu, sahibi danışmaya gelsin.','Akşam kapıyı onda kapatıyoruz.','Havuzun kenarı kaygan, dikkat et.','Bugün hava güzel, dersi bahçede yapasım var.','Kolay gelsin, sınavlar nasıl gidiyor?',
      'Kayıt haftası bitti, biraz nefes aldık.','Asansör yaşlılara ve yük taşıyanlara, gençler merdivene.','Projeksiyonu kapatmayı unutmayın.','Laboratuvara önlüksüz almıyoruz.','Kantin beşte kapanıyor, haberin olsun.','Bahçe sulanıyor, ıslanmak istemiyorsan yandan geç.','Ödevini son güne bırakma, sonra kapımda beklersin.'],
    MAH=['Hoş geldin komşu, buyur içeri bak.','Öğrenciler gelince mahalle şenleniyor.','Yazın buralar sessiz, dükkân bir başına.','Taze geldi, dilediğini al.','Vize haftasında fotokopi makinesi hiç durmuyor.','Öğrenciye indirim yaparız, söylemen yeter.','Ekmek bitmeden al, akşama kalmaz.','Ilıca Caddesi bu saatte hep kalabalık.','Körfez’in havası işte, bir açar bir kapar.','Servis şurada duruyor, kaçırma.','Akşam yağmur var diyorlar.','Bizim sokakta park yeri arama, bulamazsın.','Köpekler uysaldır, korkma.','Yürüyüşe çıktım, dizler açılsın.','Markete gidiyorum, liste uzun.','Torun bu okulda okuyacağım diyor.','Latte mi olsun, filtre mi?','Fika demek mola demek, otur biraz.','San Sebastian yeni çıktı, bitmeden dene.','Cam kenarı boşaldı, geç otur.','Burada ders çalışan çok, prizleri kapışıyorlar.','Bir Türk kahvesi içmeden kalkma.',
      'Bozuk yoksa sonra verirsin, öğrencisin.','Simit fırından yeni geldi.','Kampüs tarafı bu saatte cıvıl cıvıl.','Poşet ister misin?','Akşamüstü sahil yolu güzel olur.','Kargo bekliyorum, kapıdan ayrılamıyorum.','Yine beklerim, kolay gelsin.'];
  const ADLI={'Derin':['Derin::Fizyoloji vizesinden çıktım, beynim yandı.','Derin::Son iki soruyu boş bıraktım, olsun artık.','Derin::Fika’ya geçiyorum, bir şey ısmarlarsan affederim.'],
    'Bartu':['Bartu::Hocam staj dosyası cumaya mıydı, pazartesiye mi?','Bartu::Neyse, ben bugün teslim edeyim de kafam rahat olsun.'],
    'Nehir':['Nehir::Kütüphanede yer tutmuştum, montumu bırakıp çıktım.','Nehir::Döndüğümde hâlâ benimse mucize.','Nehir::Sen de gel, karşılıklı çalışırız.'],
    'Ilgaz':['Ilgaz::Basket oynuyoruz, bir kişi lazım.','Ilgaz::Gelmiyorsan bari skoru tut.'],
    'Ecrin':['Ecrin::Servis yine doluydu, ayakta geldim.','Ecrin::Yarın bir önceki seferi deneyeceğim.']};
  const deste=a=>{let d=[];return()=>{if(!d.length){d=a.slice();for(let i=d.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[d[i],d[j]]=[d[j],d[i]]}}return d.pop()}},laf={ogr:deste(OGR),gor:deste(GOR),mah:deste(MAH)};

  /* ---------- görünüm: atlas, parça bölgeleri, giysi ağı ---------- */
  const ATL={},BOLUM={},AG={};
  const tuval=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
  function atlas(n){// ten | düzleştirilmiş kumaş | gri saç ve gözler
    if(ATL[n])return ATL[n];
    const kadin=n=='gelin'||n=='hatice',c=tuval(1536,1024),g=c.getContext('2d',{willReadFrequently:true});
    g.fillStyle='#fff';g.fillRect(0,0,1536,1024);g.drawImage(texC[CH.insan[n].ten].image,0,0,1024,1024);
    if(!kadin){// kumaşın renk farkları silinir, kıvrım ve dikiş kalır
      g.drawImage(texC[n+'_c'].image,1024,0,512,512);const k=tuval(32,32);k.getContext('2d').drawImage(texC[n+'_c'].image,0,0,32,32);const b=tuval(512,512),bg=b.getContext('2d',{willReadFrequently:true});bg.drawImage(k,0,0,512,512);
      const A=g.getImageData(1024,0,512,512),B=bg.getImageData(0,0,512,512).data,a=A.data;for(let i=0;i<a.length;i+=4){const v=clamp(225+((a[i]-B[i])*.3+(a[i+1]-B[i+1])*.6+(a[i+2]-B[i+2])*.1)*1.1,170,255);a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}g.putImageData(A,1024,0);
      if(n=='oyuncu'||n=='kiz'){g.fillStyle='#e1e1e1';g.fillRect(1024+28,52,76,50);g.fillRect(1024+220,46,32,24)}}// forma numarası silinir
    g.clearRect(1024,512,512,256);g.drawImage(texC[n+'_a'].image,1024,512,512,256);
    {const A=g.getImageData(1024,512,384,256),a=A.data;let s=0,m=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>128){s+=a[i]*.3+a[i+1]*.6+a[i+2]*.1;m++}const o=s/(m||1)||40;
      for(let i=0;i<a.length;i+=4){const v=clamp((a[i]*.3+a[i+1]*.6+a[i+2]*.1)/o*205,90,255);a[i]=a[i+1]=a[i+2]=v}g.putImageData(A,1024,512)}
    {g.fillStyle='#d2d2d2';g.fillRect(1088,768,448,256);let h=7;const rs=()=>(h=(h*137+29)%1009)/1009;for(let i=0;i<420;i++){const v=150+rs()*105|0;g.strokeStyle=`rgb(${v},${v},${v})`;g.lineWidth=1+rs()*2;const x=1090+rs()*440,y=768+rs()*120;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+rs()*8-4,y+70,x+rs()*10-5,y+100+rs()*140);g.stroke()}}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return ATL[n]=t}
  // bölgeler: 0 ten/göz, 1 üst, 2 alt, 3 ayakkabı, 4 saç, 5 şapka, 6 başörtüsü, 7 çanta, 8 önlük, 9 koyu, 10 beyaz, 11 kahverengi
  function kizModel(){// erkek gövdesi (aynı iskelet, pantolon) daraltılır, baş yerine kadın yüzü ve gözleri konur
    if(CH.insan.kiz)return;
    const E=CH.insan.oyuncu,K=CH.insan.gelin,kol=/^(uarm|farm|hand|thumb|fing)/,J=E.J.slice(),KAY=.025;
    CH.kem.forEach((ad,i)=>{if(kol.test(ad))J[i*3]-=Math.sign(J[i*3])*KAY;else if(/^clav/.test(ad))J[i*3]*=.88});
    const fark=[0,1,2].map(e=>J[BI.head*3+e]-K.J[BI.head*3+e]);
    const eg=geoC.oyuncu[0],kg=geoC.gelin[0],ne=eg.attributes.position.count,top=ne+kg.attributes.position.count;
    const P=new Float32Array(top*3),Nr=new Float32Array(top*3),U=new Float32Array(top*2),SI=new Uint8Array(top*4),SW=new Uint8Array(top*4),bas=new Uint8Array(top),kolW=new Float32Array(top);
    const grupBul=g=>{const a=new Uint8Array(g.attributes.position.count),I=g.index.array;for(const gr of g.groups)for(let i=gr.start;i<gr.start+gr.count;i++)a[I[i]]=gr.materialIndex;return a};
    const eGrup=grupBul(eg);
    for(const[g,b]of[[eg,0],[kg,ne]]){const a=g.attributes;for(let i=0;i<a.position.count;i++){const j=b+i;
      let x=a.position.getX(i),y=a.position.getY(i),z=a.position.getZ(i),en=0,k=0;
      for(let e=0;e<4;e++){const s_=a.skinIndex.array[i*4+e],w=a.skinWeight.array[i*4+e];SI[j*4+e]=s_;SW[j*4+e]=w;if(w>en){en=w;k=s_}if(kol.test(CH.kem[s_]))kolW[j]+=w/255}
      bas[j]=k;Nr[j*3]=a.normal.getX(i);Nr[j*3+1]=a.normal.getY(i);Nr[j*3+2]=a.normal.getZ(i);U[j*2]=a.uv.getX(i);U[j*2+1]=a.uv.getY(i);
      if(b){x+=fark[0];y+=fark[1];z+=fark[2]}else{const w=kolW[j],ax=Math.abs(x);
        x=x*lerp(1-.12*sm(1.08,1.36,y),1,w)-Math.sign(x)*KAY*w;
        x*=1-(1-w)*.07*Math.exp(-(((y-1.12)/.09)**2));
        if(/^(uarm|farm|clav)/.test(CH.kem[k])&&!/^clav/.test(CH.kem[k])){const o=CH.kem.indexOf(CH.kem[k]),c=o+1,ax_=J[o*3],ay=J[o*3+1],az=J[o*3+2],dx=J[c*3]-ax_,dy=J[c*3+1]-ay,dz=J[c*3+2]-az,t=clamp(((x-ax_)*dx+(y-ay)*dy+(z-az)*dz)/(dx*dx+dy*dy+dz*dz),0,1),f=CH.kem[k][0]=='u'?.8:.88,qx=ax_+dx*t,qy=ay+dy*t,qz=az+dz*t;x=qx+(x-qx)*f;y=qy+(y-qy)*f;z=qz+(z-qz)*f}
        else if(y>1.02&&y<1.42&&!/neck|head/.test(CH.kem[k]))z*=1-(1-w)*.07;
        if(eGrup[i]==1&&y>1.0){x+=Nr[j*3]*.004;z+=Nr[j*3+2]*.004}
        if(eGrup[i]==1&&z<0)z-=.022*Math.exp(-(((ax-.065)/.055)**2+((y-1.27)/.065)**2));
        if(CH.kem[k]=='neck'){x*=.84;z=-.02+(z+.02)*.86}}
      P[j*3]=x;P[j*3+1]=y;P[j*3+2]=z}}
    const LOD=geoC.oyuncu.map((lg,l)=>{const G=[[],[],[]];
      for(const[g,b]of[[lg,0],[geoC.gelin[l],ne]]){const I=g.index.array;for(const gr of g.groups){const m=gr.materialIndex;for(let i=gr.start;i<gr.start+gr.count;i+=3){const t=[I[i]+b,I[i+1]+b,I[i+2]+b];
        if(!b){if(m==2||m==0&&t.some(v=>CH.kem[bas[v]]=='head'||P[v*3+1]>1.565))continue}else if(m==1||m==0&&!t.every(v=>/head|neck/.test(CH.kem[bas[v]])))continue;
        G[m].push(...t)}}}return G});
    // kullanılmayan köşeler atılır
    const yer=new Int32Array(top).fill(-1),sira_=[];for(const G of LOD)for(const l of G)for(const v of l)if(yer[v]<0){yer[v]=sira_.length;sira_.push(v)}
    const al=(A,m)=>{const R_=new A.constructor(sira_.length*m);sira_.forEach((v,i)=>{for(let e=0;e<m;e++)R_[i*m+e]=A[v*m+e]});return R_};
    const attr={position:new THREE.BufferAttribute(al(P,3),3),normal:new THREE.BufferAttribute(al(Nr,3),3),uv:new THREE.BufferAttribute(al(U,2),2),skinIndex:new THREE.BufferAttribute(al(SI,4),4),skinWeight:new THREE.BufferAttribute(al(SW,4),4,true)};
    CH.insan.kiz={J,ten:K.ten};
    geoC.kiz=LOD.map(G=>{const h=new THREE.BufferGeometry();for(const k in attr)h.setAttribute(k,attr[k]);const ix=[];G.forEach((l,m)=>{h.addGroup(ix.length,l.length,m);for(const v of l)ix.push(yer[v])});h.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1));return h});
    texC.kiz_c=texC.oyuncu_c;texC.kiz_a=texC.gelin_a}

  /* saç ve eşarp: kafayı saran ızgara; ön sütunlar alın çizgisinde, yanlar kulak altında biter, kenar düzgündür */
  const KAFA=J=>({cy:J[BI.head*3+1]+.04,cz:J[BI.head*3+2]-.012});
  const kenarAci=(a,on,yan,arka)=>{const c=Math.cos(a);return c<-.75?on:c<0?lerp(on,yan,sm(-.75,0,c)):lerp(yan,arka,c)};
  function ortu(k,rx,ry,rz,aci){
    const N_=24,M=8,P=[],U=[],ix=[];
    for(let i=0;i<=N_;i++){const a=i/N_*TAU,son=aci(a);for(let j=0;j<=M;j++){const t=j/M*son,s_=Math.sin(t);P.push(Math.sin(a)*s_*rx,k.cy+Math.cos(t)*ry,k.cz+Math.cos(a)*s_*rz);U.push(i/N_,j/M)}}
    for(let i=0;i<N_;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}
    return geom(P,U,ix)}
  function geom(P,U,ix){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(ix);g.computeVertexNormals();return g}
  function serit(sutun,satir,nokta){// sutun x satir noktadan şerit yüzey
    const P=[],U=[],ix=[];for(let i=0;i<=sutun;i++)for(let j=0;j<=satir;j++){P.push(...nokta(i/sutun,j/satir));U.push(i/sutun,j/satir)}
    for(let i=0;i<sutun;i++)for(let j=0;j<satir;j++){const a=i*(satir+1)+j,b=a+satir+1;ix.push(a,a+1,b,b,a+1,b+1)}return geom(P,U,ix)}

  function bolum(n){// ağın bağlı parçalarını giysi bölgelerine ayırır
    if(BOLUM[n])return BOLUM[n];
    const g=geoC[n][0],nv=g.attributes.position.count,I=g.index.array,uv=g.attributes.uv,si=g.attributes.skinIndex,P=g.attributes.position,kadin=n=='gelin'||n=='hatice';
    const par=new Int32Array(nv).map((v,i)=>i),bul=x=>{while(par[x]!=x)x=par[x]=par[par[x]];return x};
    for(let i=0;i<I.length;i+=3){const a=bul(I[i]);par[bul(I[i+1])]=a;par[bul(I[i+2])]=a}
    const grup=new Uint8Array(nv);for(const gr of g.groups)for(let i=gr.start;i<gr.start+gr.count;i++)grup[I[i]]=gr.materialIndex;
    const Q=new Map();for(let i=0;i<nv;i++){const r=bul(i);let o=Q.get(r);if(!o)Q.set(r,o={u:0,v:0,y:0,m:0,b:{}});o.u+=uv.getX(i);o.v+=uv.getY(i);o.y+=P.getY(i);o.m++;const b=CH.kem[si.getX(i)];o.b[b]=(o.b[b]||0)+1}
    const reg=new Uint8Array(nv),biy=new Uint8Array(nv),kus=new Uint8Array(nv);let tepe=0,arka=-9,on=9,yan=0;
    for(let i=0;i<nv;i++){
      const o=Q.get(bul(i)),u=o.u/o.m,v=o.v/o.m,b=Object.keys(o.b).sort((a,c)=>o.b[c]-o.b[a])[0];
      if(grup[i]==0){if(CH.kem[si.getX(i)]=='head'){tepe=Math.max(tepe,P.getY(i));if(P.getY(i)>CH.insan[n].J[5*3+1]+.06){arka=Math.max(arka,P.getZ(i));on=Math.min(on,P.getZ(i));yan=Math.max(yan,Math.abs(P.getX(i)))}}continue}
      if(grup[i]==2){reg[i]=uv.getX(i)<.75?4:0;continue}
      if(v<.25&&/toe|calf|foot/.test(b))reg[i]=3;
      else if(kadin)reg[i]=b=='head'?6:b=='hips'||/thigh|calf/.test(b)?2:1;
      else if(b=='head'&&u>.73){if(v>.87)reg[i]=5;else{reg[i]=4;biy[i]=1}}
      else if(/thigh|calf/.test(b))reg[i]=2;
      else{reg[i]=1;if(n=='erkek'&&u>.73)kus[i]=1;if(n=='veysel'&&o.m<60)kus[i]=1}
    }
    return BOLUM[n]={reg,biy,kus,bas:{tepe,arka,on,yan}}}
  function ag(n,kit){// kit: {sapka,biyik,sac:'kisa'|'uzun'|'kuyruk'|'topuz',esarp,tunik,uzunKol,mont,kapson,canta,onluk,el:'kahve'|'telefon'|'dosya'}
    const ad=n+JSON.stringify(kit);if(AG[ad])return AG[ad];
    const kaynak=geoC[n],g=kaynak[0],B=bolum(n),nv=g.attributes.position.count,J=CH.insan[n].J,V=i=>new V3(J[i*3],J[i*3+1],J[i*3+2]),kadin=n=='gelin'||n=='hatice';
    const P=Array.from(g.attributes.position.array),Nr=[],U=[],SI=Array.from(g.attributes.skinIndex.array),SW=Array.from(g.attributes.skinWeight.array),Rg=Array.from(B.reg),ek=[];
    const na=g.attributes.normal;for(let i=0;i<nv;i++)Nr.push(na.getX(i),na.getY(i),na.getZ(i));
    const uv=g.attributes.uv,grup=new Uint8Array(nv);{const I=g.index.array;for(const gr of g.groups)for(let i=gr.start;i<gr.start+gr.count;i++)grup[I[i]]=gr.materialIndex}
    for(let i=0;i<nv;i++){const u=uv.getX(i),v=uv.getY(i),m=grup[i],sx=m==0?0:1024,sy=m==2?512:0,w=m==0?1024:512,h=m==0?1024:m==1?512:256;U.push((sx+clamp(u,0,1)*w)/1536,1-(sy+(1-clamp(v,0,1))*h)/1024)}
    {let bz=9,by=0;for(let i=0;i<nv;i++)if(grup[i]==0&&SI[i*4]==BI.head&&Math.abs(P[i*3])<.008&&P[i*3+2]<bz){bz=P[i*3+2];by=P[i*3+1]}
      for(let i=0;i<nv;i++){const x=Math.abs(P[i*3]),u=uv.getX(i);
        if(grup[i]==2&&u>.5&&u<.75)P[i*3+1]+=.0055*clamp(1-x/.062,0,1)-.0004;
        else if(grup[i]==0&&P[i*3+2]<bz+.06)P[i*3+1]+=.0036*Math.exp(-(((x-.025)/.011)**2+((P[i*3+1]-by+.033)/.011)**2))}}
    const parca=(geo,reg,kemik,tel)=>{// ek parça: kemik sabit ya da köşeye göre işlev
      const p=geo.attributes.position,nm=geo.attributes.normal,bas=P.length/3,ix=geo.index?geo.index.array:[...Array(p.count).keys()];
      for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));Nr.push(nm.getX(i),nm.getY(i),nm.getZ(i));if(tel){const q_=geo.attributes.uv;U.push((1100+q_.getX(i)*420)/1536,1-(780+q_.getY(i)*228)/1024)}else U.push(1056/1536,1-992/1024);const k=typeof kemik=='function'?kemik(p.getX(i),p.getY(i),p.getZ(i)):[kemik,255,0,0];SI.push(k[0],k[2],0,0);SW.push(k[1],k[3],0,0);Rg.push(reg)}
      for(const i of ix)ek.push(bas+i);geo.dispose()};
    const kabuk=(uygun,kay,reg)=>{// gövde ağının bir bölümünü biraz dışarı taşırıp ayrı bölge yapar
      const I=g.index.array,p=g.attributes.position,yeni=new Map(),sw=g.attributes.skinWeight.array,si=g.attributes.skinIndex.array;
      const al=i=>{let j=yeni.get(i);if(j===undefined){j=P.length/3;yeni.set(i,j);const nx=na.getX(i),ny=na.getY(i),nz=na.getZ(i),l=Math.hypot(nx,ny,nz)||1;P.push(p.getX(i)+nx/l*kay,p.getY(i)+ny/l*kay,p.getZ(i)+nz/l*kay);Nr.push(nx,ny,nz);U.push(1056/1536,1-992/1024);for(let k=0;k<4;k++){SI.push(si[i*4+k]);SW.push(sw[i*4+k])}Rg.push(reg)}return j};
      for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2];if(uygun(a)&&uygun(b)&&uygun(c))ek.push(al(a),al(b),al(c))}};
    const kutu=(w,h,d,x,y,z,reg,k,rx=0,rz=0)=>{const b=new THREE.BoxGeometry(w,h,d);if(rx)b.rotateX(rx);if(rz)b.rotateZ(rz);b.translate(x,y,z);parca(b,reg,k)};
    const C=V(3),H=B.bas,gv=BI.chest;
    if(kit.canta){// sırtta çanta ve askıları: gövdenin o yükseklikteki en arka ve en ön noktasına oturur
      let arka=.05,on=-.05;const p=g.attributes.position;for(let i=0;i<nv;i++)if(Math.abs(p.getX(i))<.13&&p.getY(i)>C.y-.18&&p.getY(i)<C.y+.14&&grup[i]<2){arka=Math.max(arka,p.getZ(i));on=Math.min(on,p.getZ(i))}
      const s=new THREE.SphereGeometry(1,10,8),a=s.attributes.position;for(let i=0;i<a.count;i++){const f=v=>Math.sign(v)*Math.pow(Math.abs(v),.5);a.setXYZ(i,f(a.getX(i))*.14,f(a.getY(i))*.18,f(a.getZ(i))*.075)}s.computeVertexNormals();s.translate(0,C.y-.04,arka+.038);parca(s,7,gv);
      const p0=g.attributes.position;kabuk(i=>grup[i]<2&&!B.kus[i]&&Math.abs(Math.abs(p0.getX(i))-.088)<.018&&p0.getY(i)>C.y-.13&&p0.getY(i)<C.y+.2&&(B.reg[i]==1||B.reg[i]==6),.009,7)}
    const ortKopya=(ustY,altY,kay,reg,uygun,ac,taban)=>{// gövde köşeleri kemik ağırlıklarıyla kopyalanır, dışarı şişirilir, kenarlar düzlemde kesilir
      const I=g.index.array,p=g.attributes.position,yer_=new Map(),sw=g.attributes.skinWeight.array,si=g.attributes.skinIndex.array;
      const al=(i,yan)=>{const ad_=i*3+yan+1;let j=yer_.get(ad_);if(j!==undefined)return j;j=P.length/3;yer_.set(ad_,j);
        const nx=na.getX(i),ny=na.getY(i),nz=na.getZ(i),l=Math.hypot(nx,nz)||1,x0=p.getX(i),y=clamp(p.getY(i),altY(x0,p.getZ(i)),ustY),m_=taban+(kay-taban)*clamp((ustY-y)/.1,0,1);
        let x=x0+nx/l*m_;const z=p.getZ(i)+nz/l*m_;if(yan&&z<0&&x*yan<.038)x=yan*.038;
        P.push(x,y,z);Nr.push(nx,ny,nz);U.push(1056/1536,1-992/1024);for(let k=0;k<4;k++){SI.push(si[i*4+k]);SW.push(sw[i*4+k])}Rg.push(reg);return j};
      for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]];if(!v.every(uygun))continue;
        if(v.every(i=>p.getY(i)>ustY)||v.every(i=>p.getY(i)<altY(p.getX(i),p.getZ(i))))continue;
        const yan=ac?(p.getX(v[0])+p.getX(v[1])+p.getX(v[2])<0?-1:1):0;ek.push(al(v[0],yan),al(v[1],yan),al(v[2],yan))}};
    const govdeMi=i=>grup[i]==1&&!B.kus[i]&&/^(hips|spine|thigh)/.test(CH.kem[g.attributes.skinIndex.getX(i)]);
    const etek=(reg,alt,ac)=>ortKopya(V(0).y+.14,()=>alt,.018,reg,govdeMi,ac,.003);
    if(kit.onluk)etek(8,V(0).y-.27,true);
    else if(kit.tunik)etek(1,V(0).y-.17,false);
    if(kit.uzunKol||kit.mont){// sweatshirt ve mont: kol derisi ve gövde kumaş gibi boyanır, hafif kabartılır
      for(let i=0;i<nv;i++){const b=CH.kem[SI[i*4]],kolu=grup[i]==0&&/^(uarm|farm)/.test(b),ust=grup[i]==1&&B.reg[i]==1;if(!kolu&&!ust)continue;
        const m_=(kit.mont?.011:0)+(kolu?.004:0);for(let e=0;e<3;e++)P[i*3+e]+=Nr[i*3+e]*m_;if(kolu){Rg[i]=1;U[i*2]=1056/1536;U[i*2+1]=1-992/1024}}}
    if(kit.kapson){let a_=.05;for(let i=0;i<nv;i++)if(grup[i]<2&&Math.abs(P[i*3])<.08&&Math.abs(P[i*3+1]-V(BI.neck).y+.08)<.05)a_=Math.max(a_,P[i*3+2]);
      const s_=new THREE.SphereGeometry(1,12,8);s_.scale(.1,.075,.042);s_.translate(0,V(BI.neck).y-.075,a_+.012);parca(s_,1,BI.chest)}
    if(kit.sac=='kisa'&&n!='kiz'){// erkek: kafa derisinin tepe ve ense kısmı kabartılır
      const cz=(H.arka+H.on)/2,rz=(H.arka-H.on)/2,rx=H.yan,cy=H.tepe-.11,p0=g.attributes.position,si=g.attributes.skinIndex;
      kabuk(i=>{if(grup[i]!=0||CH.kem[si.getX(i)]!='head')return false;const x=p0.getX(i)/rx,y=(p0.getY(i)-cy)/.11,z=(p0.getZ(i)-cz)/rz;return y>.5||z>.2&&y>-.35||z>-.3&&y>.2},.007,4)}
    else if(kit.sac||kit.esarp){
      const k=KAFA(J),p0=g.attributes.position;
      // sırtın o yükseklikteki en arka noktası (saç perdesi gövdeye girmesin)
      const sirt=y=>{let m_=.02;for(let i=0;i<nv;i++)if(grup[i]<2&&Math.abs(P[i*3])<.13&&Math.abs(P[i*3+1]-y)<.035&&P[i*3+2]>m_)m_=P[i*3+2];return m_+(kit.mont?.01:0)};
      const boyun=(x,y)=>{const w=Math.round(clamp((k.cy-.1-y)/.16,0,1)*255);return[BI.head,255-w,BI.chest,w]};
      if(kit.esarp){// tek parça eşarp: başı saran örtü ve çene altından omuza inen kısım
        const aci=a=>kenarAci(a,.98,2.25,2.5);parca(ortu(k,.102,.122,.12,aci),6,BI.head);
        const ense=V(BI.neck).y;
        ortKopya(ense+.05,(x,z)=>ense-(z<0?.17-.35*Math.abs(x):.13-.2*Math.abs(x)),.022,6,i=>grup[i]<2&&Math.abs(g.attributes.position.getX(i))<.2&&/^(spine|chest|neck|clav|uarm)/.test(CH.kem[g.attributes.skinIndex.getX(i)]),false,.022);
        const H_=[[k.cy-.1,-.058,.085,.084],[k.cy-.16,-.044,.125,.112],[k.cy-.23,-.024,.168,.14],[k.cy-.31,-.008,.192,.16]];
        parca(serit(24,3,(u,v)=>{const a=u*TAU,q_=H_[Math.round(v*3)],c=Math.cos(a);return[Math.sin(a)*q_[2],q_[0]+(c>0?.02*c:0)+.055*v*v*Math.abs(Math.sin(a)),q_[1]+c*q_[3]]}),6,boyun)}
      else{
        const s_=kit.sac,yan=s_=='kuyruk'||s_=='topuz'?1.72:2.02,aci=a=>kenarAci(a,.95+.2*Math.sin(a),yan,s_=='kuyruk'||s_=='topuz'?2.2:2.35),RX=.099,RY=.121,RZ=.117;
        parca(ortu(k,RX,RY,RZ,aci),4,BI.head,1);
        if(s_=='kisa'||s_=='uzun'){// omuz hizası küt kesim ya da sırta inen düz saç
          let son=s_=='kisa'?k.cy-.19:k.cy-.4;if(kit.canta)son=Math.max(son,V(3).y+.14);
          const A=2.25,sirtK=[];for(let j=0;j<=6;j++)sirtK.push(sirt(lerp(k.cy-.02,son,j/6))+(kit.kapson?.04:0));
          parca(serit(16,6,(u,v)=>{const a=lerp(-A,A,u),t=aci(a)*.86,x0=Math.sin(a)*Math.sin(t)*RX,y0=k.cy+Math.cos(t)*RY,z0=k.cz+Math.cos(a)*Math.sin(t)*RZ,y=lerp(y0,son,v),j=Math.round(clamp((k.cy-.02-y)/(k.cy-.02-son),0,1)*6),c=Math.cos(a);
            const alt=sm(0,.5,v),x=lerp(x0,Math.sin(a)*(s_=='kisa'?.112:.128)*(1-.1*v),alt),arka=sirtK[j]+.018+.022*Math.max(0,c),hedef=y<k.cy-.13?Math.max(arka-(1-Math.max(0,c))*.06,k.cz+c*RZ*.8):k.cz+c*RZ*1.02+.008;
            return[x,y,lerp(z0,hedef,alt)]}),4,boyun,1)}
        else if(s_=='topuz'){const t=new THREE.SphereGeometry(1,12,9);t.scale(.062,.056,.056);t.translate(0,k.cy+.062,k.cz+RZ*.92);parca(t,4,BI.head,1)}
        else{// at kuyruğu
          const a0=k.cz+RZ*.9,yol_=new THREE.CatmullRomCurve3([new V3(0,k.cy+.045,a0),new V3(0,k.cy+.035,a0+.075),new V3(0,k.cy-.07,a0+.09),new V3(0,k.cy-.21,a0+.055)]);
          parca(serit(10,10,(u,v)=>{const m_=yol_.getPointAt(v),t_=yol_.getTangentAt(v),n1=new V3(1,0,0),n2=new V3().crossVectors(t_,n1),r_=.028+.019*Math.sin(Math.PI*Math.min(1,v*1.15))-.024*v*v*v,a=u*TAU;return m_.addScaledVector(n1,Math.cos(a)*r_).addScaledVector(n2,Math.sin(a)*r_*.8).toArray()}),4,boyun,1)}}}
    if(kit.el){// elde tutulan: avucun içine, el kemiğine bağlı
      const sol=kit.el=='dosya',k=sol?'L':'R',j=V(BI['hand'+k]),f=V(BI['fing1'+k]).sub(j),h=V(BI['fing2'+k]).sub(V(BI['fing1'+k])),t=V(BI['thumb'+k]).sub(j);h.copy(f).normalize();t.addScaledVector(h,-t.dot(h)).normalize();
      const nrm=new V3().crossVectors(t,h).normalize().multiplyScalar(sol?-1:1),o=j.clone().addScaledVector(f,1.02).addScaledVector(nrm,.032),mat=new THREE.Matrix4().makeBasis(nrm,t,new V3().crossVectors(nrm,t)).setPosition(o),b=BI['hand'+k];
      const koy=(geo,reg)=>{geo.applyMatrix4(mat);parca(geo,reg,b)};
      if(kit.el=='kahve'){koy(new THREE.CylinderGeometry(.033,.026,.11,10),10);const l=new THREE.CylinderGeometry(.036,.036,.014,10);l.translate(0,.062,0);koy(l,11);koy(new THREE.CylinderGeometry(.032,.03,.04,10),11)}
      else if(kit.el=='telefon')koy(new THREE.BoxGeometry(.012,.145,.07),9);
      else{koy(new THREE.BoxGeometry(.022,.31,.23),7);const s=new THREE.BoxGeometry(.014,.29,.21);s.translate(0,.016,.004);koy(s,10)}}
    const at=(A,T,m,norm)=>new THREE.BufferAttribute(new T(A),m,norm),yeni=new THREE.BufferGeometry();
    const attr={position:at(P,Float32Array,3),normal:new THREE.BufferAttribute(Float32Array.from(Nr),3),uv:at(U,Float32Array,2),skinIndex:at(SI,Uint8Array,4),skinWeight:at(SW,Uint8Array,4,true),reg:at(Rg,Uint8Array,1)};
    const atla=i=>B.kus[i]||!kit.sapka&&B.reg[i]==5||!kit.biyik&&B.biy[i]||kadin&&kit.sac&&B.reg[i]==6;
    return AG[ad]=kaynak.map(lg=>{const I=lg.index.array,ix=[];for(let i=0;i<I.length;i+=3)if(!atla(I[i])&&!atla(I[i+1])&&!atla(I[i+2]))ix.push(I[i],I[i+1],I[i+2]);for(const i of ek)ix.push(i);
      const h=new THREE.BufferGeometry();for(const k in attr)h.setAttribute(k,attr[k]);h.setIndex(at(ix,Uint16Array,1));h.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.5);return h})}
  function boya(n,renk){
    const u={value:renk.map(c=>new THREE.Color(c))},m=new THREE.MeshLambertMaterial({map:atlas(n),alphaTest:.42,side:THREE.DoubleSide});
    m.onBeforeCompile=s=>{s.uniforms.uC=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float reg;uniform vec3 uC[12];varying vec3 vC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=uC[int(reg+.5)];');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vC;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vC;')};
    m.customProgramCacheKey=()=>'kostunpc';return m}

  /* ---------- kişi tanımı ---------- */
  const UST=[0x8f2f36,0x2f4f7d,0x2e6b52,0x2b2d33,0xb9bcc2,0xd9c7a3,0x5b4a7d,0xc2622d,0x3d7f8c,0x7d8a4a,0xd58f9c,0xe8e4da,0x0b3a57,0x22a34a],
    ALT=[0x3c5f8c,0x2c4466,0x6f8fb4,0x26272c,0x8a7a5e,0x4b4f57],SAC=[0x1b1512,0x2c1d14,0x4a2f1c,0x6e4a28,0x8c6a3e,0x121012,0x3a231a,0x7a3a22],
    ORTU=[0x7a2b3c,0x1f3a5f,0x6a5a7a,0x2f4a3d,0x22232a,0x9c7a8e,0x8a8f99,0xb5653f],CANTA=[0x23262d,0x7a2b2b,0x24456b,0x2f5a48,0x6a5a42,0x8a8d93,0xb8863a];
  const ortuSec=ust=>{const uzak=ORTU.filter(c=>Math.hypot((c>>16)-(ust>>16),(c>>8&255)-(ust>>8&255),(c&255)-(ust&255))>80);return sec(uzak)};
  let sira=0,ksira=0,ssira=0,gsira=0;
  function ogrenci(o={}){// yarısı kadın, kadınların dörtte biri başörtülü
    const kadin=o.kadin??(sira++%2==1),ortulu=kadin&&(ksira++%4==2),onluk=o.onluk??(R()<.16),el=o.el!==undefined?o.el:sec(['kahve','telefon','dosya',null,null]);
    const n=kadin?'kiz':sec(['oyuncu','oyuncu','kemal','erkek','memis']),ust=onluk?0xf4f4f1:sec(UST);
    const kit={};if(kadin){if(ortulu){kit.esarp=1;if(!onluk){kit.tunik=1;kit.uzunKol=1}}else kit.sac=['uzun','kuyruk','kisa','uzun','topuz','kuyruk','kisa'][ssira++%7]}else if(n!='oyuncu')kit.sac='kisa';
    const giy=onluk?'':['sweat','tisort','mont','sweat','tisort'][gsira++%5];if(giy=='sweat'){kit.uzunKol=1;if(kadin&&!ortulu&&kit.sac!='uzun')kit.kapson=1}if(giy=='mont'){kit.mont=1;kit.uzunKol=1}
    if(onluk&&(ortulu||R()<.5))kit.uzunKol=1;
    if(o.canta??(R()<.6))kit.canta=1;if(onluk)kit.onluk=1;if(el)kit.el=el;
    const alt=R()<.65?sec([0x35557f,0x25395a,0x5f7fa6,0x1f242c]):sec(ALT);
    return{n,kit,kadin,ortulu,el,onluk,rol:'ogr',boy:(.965+R()*.07)*(kadin?.945:1),renk:[0xffffff,ust,alt,sec([0xe8e6e0,0x222226,0x6a4a33,0x3a3d45,0x9aa0a8]),sec(SAC),0x222222,ortuSec(ust),sec(CANTA),0xf4f4f1,0x17181c,0xefece4,0x6a4a33]}}
  function gorevli(tip,o={}){
    const kadin=!!o.kadin,n=o.n||(kadin?'kiz':sec(['kemal','memis','erkek','huseyin','veysel'])),gri=n=='huseyin'||n=='veysel'||n=='hatice';
    const T={guvenlik:[0x1c2a47,0x161a22,0x131418],hoca:[sec([0x3a3f4a,0x5a4636,0x2f3d52,0x6b2f3a]),sec([0x2b2d33,0x4a4438]),0x2a1e18],kantin:[0xeeece6,0x26272c,0x222226],temizlik:[0x2a7a86,0x235a66,0x2c2c30],bahcivan:[0x5f7a3a,0x5a4a34,0x3a2c1e],ofis:[0x3f5f8a,0x2b2d33,0x222226],esnaf:[sec(UST),sec(ALT),0x2a2220],barista:[0x1f3d33,0x26272c,0x222226]}[tip];
    const kit={};if(tip=='guvenlik')kit.sapka=1;if(!kadin&&R()<.5)kit.biyik=1;if(tip=='bahcivan')kit.sapka=1;if(o.onluk){kit.onluk=1}if(o.el)kit.el=o.el;
    if(n=='kiz'){if(o.sac)kit.sac=o.sac;else{kit.esarp=1;kit.tunik=1}kit.uzunKol=1}else if(!kadin&&!kit.sapka&&(!gri||R()<.5))kit.sac='kisa';
    return{n,kit,kadin,ortulu:kadin&&!kit.sac,el:o.el,onluk:!!o.onluk,rol:'gor',tip,boy:(.97+R()*.05)*(n=='kiz'?.945:1),
      renk:[0xffffff,o.onluk?0xf4f4f1:T[0],T[1],T[2],gri?0x9a9a98:sec(SAC),tip=='guvenlik'?0x1c2a47:0x6a5a38,ortuSec(T[0]),sec(CANTA),0xf4f4f1,0x17181c,0xefece4,0x6a4a33]}}

  /* ---------- yer yardımcıları ---------- */
  const yerY=(x,z)=>groundT(x,z);
  function kisi(tanim,yer){// yer: {x,z,ry,poz:'dur'|'otur'|'yuru', yuk, y, ...}; kişi sonradan (yaklaşınca) kurulur
    const k=Object.assign({},yer,{d:tanim,hz:yer.hz||1.05+R()*.4,faz:R()*40,serit:(R()-.5)*.9+.35,vakit:yer.vakit??1,gun:1,y:yer.y??null,ry:yer.ry||0,a:null,g:null,bek:0,vx:0,acik:true,son:0,kac:0});
    ks.push(k);is.push(k);return k}
  function yap(k){
    const t=k.d,ms=t.n;if(ms=='kiz')kizModel();const g=person({m:ms,yuk:k.yuk,dur:k.dur}),a=g.an,o=g.mesh;
    const i=bodies.findIndex(b=>b.G==g);if(i>=0)bodies.splice(i,1);
    k.geo=ag(ms,t.kit);k.lod=2;o.geometry=k.geo[2];o.material=boya(ms,t.renk);o.morphTargetInfluences=undefined;o.castShadow=false;o.boundingSphere=new THREE.Sphere(new V3(0,.8,0),1.5);
    g.scale.setScalar(t.boy);g.visible=false;scene.add(g);k.g=g;k.a=a;a.o.fz=k.faz;a.t=k.faz;
    // kemik dokusu yalnız duruş değişince yeniden yazılır
    {const sk=o.skeleton,yaz=sk.update;k.kirli=1;sk.update=function(){if(k.kirli){yaz.call(this);k.kirli=0}}}
    const y=k.y??yerY(k.x,k.z);k.yy=y;g.position.set(k.x,y,k.z);g.rotation.y=k.ry;
    if(k.poz=='otur'){a.mode='otur';a.mw={otur:1}}
    const gez=a.gez,otur=a.otur,el=t.el;
    a.gez=function(d){gez.call(this,d);const H=this.c.hip;
      if(this.atis>0){for(let s=0;s<2;s++){const e=s?1:-1;this.armT(s,new V3(e*.11,1.72+.12*Math.sin(Math.PI*clamp(this.atis,0,1)),-.22),new V3(e,-.6,.2),0,-.3)}}
      else if(el=='kahve'){const y=Math.max(0,Math.sin(this.t*.45)-.86)*7;this.armT(1,new V3(.17-.11*y,H.y+.2+.34*y,-.22+.05*y),new V3(1,-.6,.4),-.9,-.3);this.curl(1,.95)}
      else if(el=='telefon'){this.armT(1,new V3(.08,H.y+.31,-.27),new V3(1,-.6,.4),.3,-.2);this.curl(1,.8)}
      else if(el=='dosya')this.curl(0,1.1);
      if(k.poz=='sira'){this.armD(0,.05,.1,.35);this.curl(0,.6)}};
    a.otur=function(d){otur.call(this,d);
      if(el=='telefon'){this.armT(1,new V3(.07,this.c.hip.y+.3,-.28),new V3(1,-.6,.4),.35,-.2);this.curl(1,.8)}
      else if(el=='kahve'){const y=Math.max(0,Math.sin(this.t*.4)-.82)*5.5;this.armT(1,new V3(.16-.09*y,this.c.hip.y+.14+.4*y,-.3+.08*y),new V3(1,-.6,.4),-.9,-.3);this.curl(1,.95)}};
    a.v=0;a.update(.5);a.update(.5);
    // konuşma
    const ad=k.ad,etiket=ad?ad+' ile konuş':t.rol=='ogr'?'Öğrenciyle konuş':({guvenlik:'Güvenlikle konuş',hoca:'Hocayla konuş',kantin:'Kantinciyle konuş',temizlik:'Görevliyle konuş',bahcivan:'Bahçıvanla konuş',ofis:'Görevliyle konuş',barista:'Baristayla konuş',esnaf:'Esnafla konuş'}[t.tip]||'Selam ver');
    const I={p:new V3(k.x,y+(k.poz=='otur'?(k.yuk??.46)+.6:1.35),k.z),l:etiket,r:1.9,c:()=>g.visible,f:()=>{k.face=true;
      const lines=ad?ADLI[ad]:[laf[k.soz||t.rol]()];talk(ad||(t.rol=='ogr'?'Öğrenci':k.unvan||'Mahalleli'),lines,()=>{k.face=false});dlg.who=k}};
    IT.push(I);k.I=I}

  /* ---------- kampüs yol ağı ---------- */
  const DU=[[-2549,7043],[-2560,7042],[-2576,7047],[-2587,7054],[-2602,7055],[-2617,7053],[-2618,7045.5],[-2633,7055],[-2652,7053],[-2645,7068],[-2615,7069],[-2585,7066],[-2573,7057],[-2585,7040],[-2585.5,7020.5],[-2585.5,6993.5],[-2616.5,6993.5],[-2615.5,7014.5],[-2612.8,7020.3],[-2583,6975],[-2583,7002]].map(p=>[p[0]+DX,p[1]+DZ]);
  const KOM=DU.map(()=>[]);for(const e of'0-1 1-2 2-3 2-13 3-4 4-5 5-6 5-7 7-8 8-9 9-10 10-11 10-4 11-3 11-12 12-2 13-3 13-14 14-15 14-18 15-16 16-17 17-18 15-19 15-20 14-20'.split(' ')){const[a,b]=e.split('-').map(Number);KOM[a].push(b);KOM[b].push(a)}
  const KAPI=[6,17,0];
  function yol(a,b){const on=new Map([[a,-1]]),s=[a];for(let i=0;i<s.length&&!on.has(b);i++)for(const n of KOM[s[i]])if(!on.has(n)){on.set(n,s[i]);s.push(n)}const r=[];for(let n=b;n>=0;n=on.get(n))r.push(n);return r.reverse()}
  const P=(x,z)=>({x:x+DX,z:z+DZ});

  /* --- dolaşanlar --- */
  for(let i=0;i<13;i++){const n=(i*5+2)%DU.length,kap=i<9;
    kisi(ogrenci(),{x:DU[n][0],z:DU[n][1],poz:'yuru',tur:kap?'kapi':'bahce',dugum:n,yol:[],ad:i==2?'Derin':i==5?'Ecrin':null,vakit:i<3?2:1,hz:.95+R()*.5})}
  /* --- çimde oturan gruplar --- */
  [[-2640,7060,4],[-2573,7063,3],[-2657,7061,3],[-2575,7033,3]].forEach(([x,z,m],g)=>{for(let i=0;i<m;i++){const a=i/m*TAU+g+R()*.4,r=.78;
    kisi(ogrenci({canta:false,el:i==1?'kahve':i==2?'telefon':null}),{...P(x+Math.cos(a)*r,z+Math.sin(a)*r),ry:ac(-Math.cos(a),-Math.sin(a)),poz:'otur',yuk:.04,grup:'cim'+g,vakit:g==0?2:1})}});
  /* --- banklar --- */
  const banklar=typeof KOSTU!='undefined'&&KOSTU&&KOSTU.banklar||null,BK=[[-2610,7059.6,0],[-2594,7059.6,0],[-2627,7061,0],[-2579,7044,Math.PI/2],[-2589.5,6978,-Math.PI/2]];
  const bankL=banklar?banklar.map(b=>[b.x,b.z,(b.ry??0)+Math.PI,b.yuk]):BK.map(b=>[b[0]+DX,b[1]+DZ,b[2]]);
  if(!banklar){const l=[];for(const[x,z,r]of bankL){const y=yerY(x,z),c=Math.cos(r),s=Math.sin(r),kt=(w,h,d,lx,ly,lz,col)=>bx(l,w,h,d,x+lx*c+lz*s,y+ly,z-lx*s+lz*c,col,0,r);
      kt(1.7,.06,.46,0,.43,.02,0x8a5c38);kt(1.7,.34,.05,0,.74,.27,0x8a5c38);for(const e of[-.72,.72]){kt(.07,.43,.42,e,.21,.02,0x34373b);kt(.06,.46,.06,e,.66,.27,0x34373b)}}
    const m=mesh(l);scene.add(m);dondur(m);N.banklar=m}
  bankL.slice(0,6).forEach(([x,z,r,yuk],i)=>{const c=Math.cos(r),s=Math.sin(r),koy=(lx,o)=>kisi(ogrenci(o),{x:x+lx*c,z:z-lx*s,ry:r,poz:'otur',yuk:yuk??.44,vakit:i==0?2:1});
    koy(-.4,{el:'telefon',ad:0});if(i%2==0)koy(.42,{el:i?'kahve':null})});
  if(bankL.length)ks[ks.length-1].ad='Nehir';
  /* --- giriş önünde sohbet --- */
  [[-2611.5,7051.5,2],[-2624.5,7051,3],[-2609,7016,2]].forEach(([x,z,m],g)=>{if(g==2){x=-2605;z=7020.6}for(let i=0;i<m;i++){const a=i/m*TAU+.3,r=m==2?.55:.68;
    kisi(ogrenci(),{...P(x+Math.cos(a)*r,z+Math.sin(a)*r*(g==2?.45:1)),ry:ac(-Math.cos(a),-Math.sin(a)),poz:'dur',sohbet:1,ad:g==0&&i==0?'Bartu':null,vakit:g==1&&i<2?2:1})}});
  /* --- basket --- */
  const topM=new THREE.Mesh(new THREE.SphereGeometry(.12,12,10),new THREE.MeshLambertMaterial({color:0xd56a24}));topM.visible=false;scene.add(topM);
  const basket=[];for(let i=0;i<4;i++){const d=ogrenci({kadin:false,canta:false,el:null,onluk:false});delete d.kit.onluk;
    basket.push(kisi(d,{...P(-2574+(i%2?3:-3),6999+(i>1?8:0)),poz:'dur',tur:'basket',hz:2.1,ad:i==0?'Ilgaz':null,y:null}))}
  const top={x:-2574+DX,z:7002+DZ,kim:0,t:0,sure:1,hx:0,hz:0,sx:0,sz:0,sy:1.1,hy:1.1,tepe:.6,pota:0};
  /* --- görevliler --- */
  const gv=(tip,o,yer,unvan,vakit=1)=>{const k=kisi(gorevli(tip,o),{vakit,...yer});k.unvan=unvan;return k};
  gv('guvenlik',{n:'kemal'},{...P(-2559,7039),ry:ac(0,1),poz:'dur',dur:'arka'},'Güvenlik',3);
  gv('guvenlik',{n:'erkek'},{...P(-2562.5,7046),ry:ac(1,0),poz:'dur',dur:'bel'},'Güvenlik',1);
  gv('temizlik',{kadin:true},{...P(-2606,7048.5),ry:ac(0,1),poz:'dur',dur:'degnek',sup:1},'Temizlik görevlisi');
  gv('bahcivan',{n:'memis'},{...P(-2651,7066),ry:ac(1,-.4),poz:'dur',dur:'degnek',sup:1},'Bahçıvan');
  gv('hoca',{n:'veysel',el:'dosya'},{...P(-2600,7051),poz:'yuru',tur:'bahce',dugum:4,yol:[],hz:.85},'Hoca');

  /* ---------- içeri: derslik, lab, kantin, danışma ---------- */
  const K_=typeof KOSTU!='undefined'&&KOSTU&&KOSTU.odalar?KOSTU:null;
  if(K_){
    const otur=K_.oturma||[];
    const yerler=(o,m)=>{const y=K_.kat[o.kat],ic=otur.filter(s=>s.x>o.x0&&s.x<o.x1&&s.z>o.z0&&s.z<o.z1&&(s.kat!==undefined?s.kat==o.kat:s.y===undefined||Math.abs(s.y-y)<1.5));
      let l=ic.map(s=>({x:s.x,z:s.z,y:s.y,ry:s.ry===undefined?Math.PI/2:s.ry+Math.PI,yuk:s.yuk??.46}));
      if(!l.length)for(let x=o.x0+3;x<o.x1-1;x+=1.7)for(let z=o.z0+1.6;z<o.z1-1.2;z+=1.6)if(Math.hypot(x-o.kapi.x,z-o.kapi.z)>2)l.push({x,z,ry:Math.PI/2,yuk:.46});
      for(let i=l.length-1;i>0;i--){const j=R()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}return l.slice(0,m).map(s=>({...s,y:s.y??y,oda:o}))};
    const bos=(o,x,z)=>({x:clamp(x,o.x0+.7,o.x1-.7),z:clamp(z,o.z0+.7,o.z1-.7),y:K_.kat[o.kat],oda:o});
    const OD=K_.odalar,ilk=(t,m)=>OD.filter(o=>o.tur==t).sort((a,b)=>a.kat-b.kat).slice(0,m);
    for(const o of ilk('derslik',3)){for(const s of yerler(o,8+(R()*5|0)))kisi(ogrenci({el:R()<.25?'telefon':null,canta:false}),{...s,poz:'otur'});
      const s=bos(o,o.x0+1.3,(o.z0+o.z1)/2);gv('hoca',{},{...s,ry:ac(1,0),poz:'dur',dur:'bel',anlat:1},'Hoca')}
    for(const o of[...ilk('lab',2),...ilk('beceri',1)])for(let i=0;i<5;i++){const s=bos(o,lerp(o.x0+1.4,o.x1-1.4,i/4),i%2?o.z0+1.2:o.z1-1.2);
      kisi(ogrenci({onluk:true,canta:false,el:null}),{...s,ry:ac(0,i%2?-1:1),poz:'dur',sohbet:i==2?1:0})}
    for(const o of ilk('kantin',1)){for(const s of yerler(o,10))kisi(ogrenci({el:R()<.5?'kahve':'telefon',canta:R()<.3}),{...s,poz:'otur',vakit:1});
      const bx_=o.x0+1.4,bz=(o.z0+o.z1)/2;gv('kantin',{n:'kemal'},{...bos(o,bx_,bz),ry:ac(1,0),poz:'dur',dur:'tezgah'},'Kantinci');
      for(let i=0;i<3;i++)kisi(ogrenci({el:null}),{...bos(o,bx_+1.3+i*.7,bz+i*.08),ry:ac(-1,0),poz:'sira'})}
    for(const o of OD.filter(o=>o.ad=='Danışma'))gv('ofis',{kadin:true,sac:'topuz'},{...bos(o,(o.x0+o.x1)/2,(o.z0+o.z1)/2),ry:ac(o.kapi.x-(o.x0+o.x1)/2,o.kapi.z-(o.z0+o.z1)/2),poz:'dur',dur:'arka'},'Danışma görevlisi');
  }

  /* ---------- mahalle ---------- */
  const SOKAK=[[[-2760,7115.4],[-2671,7103.5],[-2618,7096.3],[-2585,7089.8],[-2540,7081.9],[-2492,7077],[-2440,7074.8]],[[-2583.7,6880],[-2571,6944.5],[-2563,6984],[-2554.7,7024],[-2540,7081]]].map(l=>l.map(p=>[p[0]+DX,p[1]+DZ]));
  // kaldırım: yol ekseninden yana, asfaltın ve binaların dışına
  const kaldirim=[];SOKAK.forEach(l=>{for(const yan of[1,-1]){const h=[];for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*yan,nz=(b[0]-a[0])/L*yan,m=Math.ceil(L/7);
      for(let j=i>1?1:0;j<=m;j++){let x=lerp(a[0],b[0],j/m),z=lerp(a[1],b[1],j/m),o=4.6;while(o<9&&roadAt(x+nx*(o-.7),z+nz*(o-.7)))o+=.5;h.push({x:x+nx*o,z:z+nz*o})}}
    for(const p of h)if(insideB(p.x,p.z))pushOut(p,.5,yerY(p.x,p.z));kaldirim.push(h.map(p=>[p.x,p.z]))}});
  N.kaldirim=kaldirim;
  for(let i=0;i<24;i++){const l=kaldirim[i%4],j=(i*7+(i>>2)*3)%l.length,yasli=i%6==5;
    const yn=yasli?sec(['huseyin','veysel','hatice']):null,t=yasli?gorevli('esnaf',{n:yn,kadin:yn=='hatice'}):ogrenci({canta:R()<.35,onluk:false});
    if(yasli){t.kadin=t.ortulu=t.n=='hatice';t.tip=null}if(!yasli){t.rol='mah'}else t.rol='mah';delete t.kit.onluk;
    kisi(t,{x:l[j][0],z:l[j][1],poz:'yuru',tur:'sokak',hat:l,i:j,yon:R()<.5?1:-1,hz:yasli?.75:.95+R()*.45,soz:'mah',vakit:i<6?3:i<14?2:1,serit:(R()-.5)*1.1})}
  const M_=typeof MAHALLE!='undefined'&&MAHALLE||{},yonu=s=>s.ry??s.yon??0;
  const dk=Array.isArray(M_.dukkanlar)?M_.dukkanlar:[];
  dk.filter(s=>Math.hypot(s.x-MX,s.z-MZ)<600&&s!=M_.fika).sort((a,b)=>Math.hypot(a.x-MX,a.z-MZ)-Math.hypot(b.x-MX,b.z-MZ)).slice(0,10).forEach(s=>{const p=s.kapi||s,r=p.yon??yonu(s),kd=R()<.3;
    const k=gv('esnaf',kd?{kadin:true,sac:'uzun'}:{},{x:p.x+Math.sin(r)*.6+Math.cos(r)*.9,z:p.z+Math.cos(r)*.6-Math.sin(r)*.9,ry:r+Math.PI,poz:'dur',dur:R()<.5?'bel':'arka'},'Esnaf');k.soz='mah';k.y=null});
  if(M_.fika){const f=M_.fika,r=yonu(f),c=Math.cos(r),s=Math.sin(r),yr=(lx,lz)=>({x:f.x+lx*c+lz*s,z:f.z-lx*s+lz*c});// yon: kapının baktığı taraf (yerel +z)
    const b=f.barista||yr(0,-1.2),k=gv('barista',{kadin:true,sac:'topuz'},{x:b.x,z:b.z,y:b.y??f.y,ry:(b.ry??r)+Math.PI,poz:'dur',dur:'tezgah'},'Barista');k.soz='mah';
    const ot=(f.oturma||M_.oturma||[]).slice(0,7);
    if(ot.length)for(const o of ot)kisi(ogrenci({el:R()<.5?'kahve':'telefon'}),{x:o.x,z:o.z,y:o.y,ry:(o.ry??o.yon??0)+Math.PI,poz:'otur',yuk:o.yuk??.46});
    else for(let i=0;i<4;i++){const p=yr((i<2?-2.2:2.2)+(i%2)*.8,1.8);kisi(ogrenci({el:'kahve'}),{...p,ry:r+(i%2?Math.PI/2:-Math.PI/2),poz:'dur',sohbet:1})}}
  /* --- mahalle köpekleri --- */
  const itler=[[-2650,7084],[-2546,6990],[-2700,7122]].map(([x,z],i)=>({i,hx:x+DX,hz:z+DZ,x:x+DX,z:z+DZ,tx:x+DX,tz:z+DZ,w:R()*4,r:R()*6,vs:0,g:null,bek:0}));

  /* ---------- her kare ---------- */
  N.ist={takilma:0,duvar:0};
  const DUVAR=[[-2647,7022,-2588,7043],[-2647,6991,-2623,7022],[-2650,6965,-2615,6991],[-2660,6925,-2594,6965],[-2612,6996,-2590,7018]].map(b=>[b[0]+DX,b[1]+DZ,b[2]+DX,b[3]+DZ]);
  N.duvarda=(x,z)=>DUVAR.some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]);
  const acikMi=(k,T)=>{const gece=T>=22||T<7,aksam=T>=18&&!gece;return gece?(k.tur=='sokak'?k.vakit==3&&T>=22&&T<23:k.vakit==3):aksam?k.vakit>=2:true};
  function ilerle(k,tx,tz,d,hiz){// hedefe yürür; kişilere, oyuncuya ve arabaya yol verir. Varınca true
    let dx=tx-k.x,dz=tz-k.z;const L=Math.hypot(dx,dz);if(L<.7)return true;let ux=dx/L,uz=dz/L;
    let sx=0,sz=0,fren=1;
    for(const o of N.yakin){if(o==k||!o.g.visible)continue;const ex=k.x-o.x,ez=k.z-o.z,e2=ex*ex+ez*ez;if(e2>1.44||e2<1e-6||Math.abs(o.yy-k.yy)>1.5)continue;const e=Math.sqrt(e2),f=(1.2-e)/1.2;
      sx+=(ex/e-ez/e*.6)*f*1.7;sz+=(ez/e+ex/e*.6)*f*1.7}
    const px=k.x-pl.x,pz=k.z-pl.z,pd=Math.hypot(px,pz);
    if(pl.car){if(pd<7&&pd>.01){const h=pl.car,fx=-Math.sin(h.yaw),fz=-Math.cos(h.yaw),yan=px*-fz+pz*fx>0?1:-1,g=(7-pd)/7*(Math.abs(h.v)>.5?5:1.5);sx+=-fz*yan*g+px/pd*g*.4;sz+=fx*yan*g+pz/pd*g*.4;hiz*=1.7}}
    else if(pd<1.4&&pd>.01){const f=(1.4-pd)/1.4;sx+=(px/pd-pz/pd*.8)*f*2.2;sz+=(pz/pd+px/pd*.8)*f*2.2;if(ux*px+uz*pz<0&&pd<.8)fren=.15}
    ux+=sx;uz+=sz;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;
    const v=k.vx=damp(k.vx,hiz*fren,5,d);let nx=k.x+ux*v*d,nz=k.z+uz*v*d;
    if(k.tur!='kapi'&&k.tur!='bahce'||!N.duvarda(nx,nz)){const p={x:nx,z:nz};if(k.tur=='sokak')pushOut(p,.3,k.yy);k.x=p.x;k.z=p.z}else{k.x+=dx/L*v*d;k.z+=dz/L*v*d}
    k.ry+=wrap(ac(ux,uz)-k.ry)*(1-Math.exp(-d*7));return false}
  function hedefSec(k){// sıradaki düğüm
    if(!k.yol.length){let b;const T=S.t%24,dk=(T%1)*60;
      if(k.tur=='kapi'&&Math.random()<(giris(dk)?.9:.2))b=sec2(KAPI);else b=Math.random()*DU.length|0;
      if(b==k.dugum)b=KOM[b][0];k.yol=yol(k.dugum,b).slice(1);k.amac=b}
    k.sonraki=k.yol.shift()}
  const giris=dk=>dk>=55||dk<5,sec2=a=>a[Math.random()*a.length|0];
  function yuru(k,d){
    if(k.tur=='sokak'){const h=k.hat;let j=k.i+k.yon;if(j<0||j>=h.length){k.yon*=-1;j=k.i+k.yon}
      const a=h[k.i],b=h[j],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=k.serit;
      if(ilerle(k,b[0]-(b[1]-a[1])/L*o,b[1]+(b[0]-a[0])/L*o,d,k.hz))k.i=j;else if(k.sayac>4){k.i=j;N.ist.takilma++;k.sayac=0}return}
    if(k.ic>0){const dk=(S.t%1)*60;k.ic-=d*(dk>=50&&dk<55?8:giris(dk)?.2:1);if(k.ic<=0){k.ic=0;k.yol=[];hedefSec(k)}return}
    if(k.sonraki===undefined)hedefSec(k);
    {const var_=k.tur=='kapi'&&giris((S.t%1)*60);// ders başı: yoldakiler en yakın kapıya döner
      if(var_&&!k.derse){const y=KAPI.map(n=>yol(k.sonraki,n)).sort((a,b)=>a.length-b.length)[0];k.yol=y.slice(1);k.amac=y[y.length-1]}k.derse=var_}
    const n=k.sonraki,a=DU[k.dugum],b=DU[n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=KAPI.includes(n)?0:k.serit*.8;
    if(ilerle(k,b[0]-(b[1]-a[1])/L*o,b[1]+(b[0]-a[0])/L*o,d,k.hz)){k.dugum=n;
      if(k.tur=='kapi'&&!k.yol.length&&KAPI.includes(n)){k.ic=4+Math.random()*30;k.x=DU[n][0];k.z=DU[n][1];k.sonraki=undefined}else hedefSec(k)}
    else if(k.sayac>4){k.x=b[0];k.z=b[1];N.ist.takilma++;k.sayac=0}}
  function oyun(d){// dört kişi: topu tutan biraz bekler, paslar ya da potaya atar
    const cx=-2574+DX,cz=7002+DZ,b=basket;if(!b[0].g||!b[3].g){topM.visible=false;return}
    topM.visible=b[0].g.visible;if(!topM.visible)return;
    b.forEach((k,i)=>{if(!k.hd||Math.hypot(k.hd[0]-k.x,k.hd[1]-k.z)<.75&&Math.random()<d*.8){k.hd=[cx+(i%2?1:-1)*(1.2+Math.random()*4)*(i<2?1:.8),cz+(i<2?-1:1)*(1+Math.random()*7)]}
      const tut=top.kim==i&&top.t<=0;const var_=ilerle(k,k.hd[0],k.hd[1],d,tut?1.1:k.hz);if(var_)k.vx=0;k.a.atis=Math.max(0,(k.a.atis||0)-d*1.6);if(var_||tut)k.ry+=wrap(ac(top.x-k.x,top.z-k.z)-k.ry)*(1-Math.exp(-d*5))});
    let y;const y0=b[0].yy;
    if(top.t>0){top.t-=d/top.sure;const u=1-Math.max(0,top.t);top.x=lerp(top.sx,top.hx,u);top.z=lerp(top.sz,top.hz,u);y=y0+lerp(top.sy,top.hy,u)+Math.sin(Math.PI*u)*top.tepe;
      if(top.t<=0){if(top.pota){top.pota=0;const j=Math.random()*4|0;top.kim=j;top.sx=top.x;top.sz=top.z;top.hx=b[j].x;top.hz=b[j].z;top.sy=3;top.hy=1.15;top.tepe=0;top.sure=.9;top.t=1}else top.bek=.7+Math.random()*1.8}}
    else{const k=b[top.kim],fx=-Math.sin(k.ry),fz=-Math.cos(k.ry);top.x=k.x+fx*.35+fz*-.22;top.z=k.z+fz*.35+fx*.22;y=y0+.12+Math.abs(Math.sin(performance.now()*.0055))*.78;
      top.bek=(top.bek??1)-d;if(top.bek<=0){const at=Math.random()<.35;k.a.atis=1.3;top.sx=top.x;top.sz=top.z;top.sy=2.0;top.t=1;
        if(at){top.pota=1;top.hx=cx;top.hz=cz+(top.kim<2?-11.4:11.4);top.hy=3.05;top.tepe=1.6;top.sure=1.15}
        else{let j=(top.kim+1+(Math.random()*3|0))%4;top.kim=j;top.hx=b[j].x;top.hz=b[j].z;top.hy=1.15;top.sy=1.35;top.tepe=.55;top.sure=.55}}}
    topM.position.set(top.x,y,top.z)}
  function itTick(o,d,yak){
    if(!o.g){if(!yak)return;const g=o.g=beast('kangal');g.scale.setScalar(.66+.06*o.i);scene.add(g);o.a=g.an;o.I={p:new V3(),l:'Köpeği sev',r:1.6,c:()=>g.visible,f:()=>{snd.bark();toast('Kuyruk sallayıp bacağına sürtündü.')}};IT.push(o.I)}
    const dc=Math.hypot(o.x-cam.position.x,o.z-cam.position.z);o.g.visible=dc<120;if(!o.g.visible)return;
    o.w-=d;if(o.w<=0){o.w=5+Math.random()*8;o.tx=o.hx+(Math.random()-.5)*14;o.tz=o.hz+(Math.random()-.5)*8;if(roadAt(o.tx,o.tz)||insideB(o.tx,o.tz)){o.tx=o.x;o.tz=o.z}}
    const dx=o.tx-o.x,dz=o.tz-o.z,L=Math.hypot(dx,dz);o.vs=damp(o.vs,L>.3?.8:0,4,d);
    if(o.vs>.03){o.r+=wrap(ac(dx,dz)-o.r)*(1-Math.exp(-d*4));o.x-=Math.sin(o.r)*o.vs*d;o.z-=Math.cos(o.r)*o.vs*d}
    o.g.position.set(o.x,yerY(o.x,o.z),o.z);o.g.rotation.y=o.r;o.a.v=o.vs;o.a.sit=o.vs<.05&&o.w>3;o.bek+=d;if(dc<35||o.bek>.12){o.a.update(Math.min(o.bek,.2));o.bek=0}o.I.p.set(o.x,o.g.position.y+.8,o.z)}

  /* ---------- uzaktakiler: iskeletsiz sade beden, hepsi altı çizimde ---------- */
  const UZAK=[0,1].map(otur=>{
    const ust=[],alt=[],kafa=[],K=0xffffff,ik=new THREE.IcosahedronGeometry(1,1),y=otur?-.44:0;
    put(ust,gCyl8,0,1.17+y,0,K,0,0,0,.19,.6,.13);for(const e of[-1,1]){bx(ust,.09,.58,.1,e*.23,1.17+y,0,K,0,0,e*.08);
      if(otur){bx(alt,.15,.15,.46,e*.1,.5,-.2,K);bx(alt,.13,.5,.14,e*.1,.25,-.4,K)}else bx(alt,.15,.88,.17,e*.1,.44,0,K)}
    put(kafa,ik,0,1.62+y,0,0xc99a7a,0,0,0,.11,.13,.11);put(kafa,ik,0,1.68+y,.015,0x2a1e18,0,0,0,.125,.1,.125);
    return[ust,alt,kafa].map((l,i)=>{const m=new THREE.InstancedMesh(merge(l),new THREE.MeshLambertMaterial({vertexColors:true}),220);m.count=0;m.visible=false;m.frustumCulled=false;if(i<2)for(let n=0;n<220;n++)m.setColorAt(n,C(0xffffff));scene.add(m);return m})});
  const uSay=[0,0],uM=new THREE.Matrix4,uQ=new THREE.Quaternion,uP=new V3,uS=new V3,uY=new V3(0,1,0);
  const uzakEkle=(k,ry)=>{const o=k.poz=='otur'?1:0,n=uSay[o]++;if(n>=220)return;const b=k.d.boy;uM.compose(uP.set(k.x,k.yy+(o?(k.yuk??.46)-.46:0),k.z),uQ.setFromAxisAngle(uY,ry),uS.set(b,b,b));
    UZAK[o].forEach((m,i)=>{m.setMatrixAt(n,uM);if(i<2)m.setColorAt(n,C(k.d.renk[i+1]))})};
  const uzakBitir=()=>UZAK.forEach((l,o)=>l.forEach(m=>{m.count=Math.min(uSay[o],220);m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}));

  let son=null,no=0,takSay=0,sonT=null;N.yakin=[];
  function kare(t){
    const t0=performance.now(),d=son===null?.016:Math.min(.1,Math.max(0,t-son));son=t;no++;
    const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,uz=Math.hypot(cx-MX,cz-MZ);
    if(uz>520){if(N.gorunur){uSay[0]=uSay[1]=0;uzakBitir();for(const k of ks)if(k.g)k.g.visible=false;for(const o of itler)if(o.g)o.g.visible=false;topM.visible=false;if(N.banklar)N.banklar.visible=false;N.gorunur=0}return}
    N.gorunur=1;if(N.banklar)N.banklar.visible=uz<350;
    // yavaş yavaş kurulum: karede en çok ~4 ms
    while(is.length&&uz<420&&performance.now()-t0<4){yap(is.shift())}
    const T=(S.t+24)%24,atladi=sonT!==null&&Math.abs(T-sonT)>.25;sonT=T;// uyku, saat değişimi: hemen uygula
    N.yakin.length=0;for(const k of ks)if(k.g&&k.g.visible&&k.poz!='otur'&&Math.hypot(k.x-cx,k.z-cz)<70)N.yakin.push(k);
    takSay+=d;const tk=takSay>1;if(tk)takSay=0;
    const icerde=!!(window.KOSTU&&KOSTU.ic);uSay[0]=uSay[1]=0;
    for(let i=0;i<ks.length;i++){const k=ks[i];if(!k.g)continue;
      const dx=k.x-cx,dz=k.z-cz,m=Math.hypot(dx,dz);
      // saat: uzaktayken hemen, yakındayken göz önünde kaybolmasın
      const acik=acikMi(k,T);if(acik!=k.acik&&(m>35||atladi||!k.son))k.acik=acik;k.son=1;
      if(k.poz=='yuru'&&k.acik){
        if(tk){if(!(k.ic>0)&&!k.face&&k.px!==undefined&&Math.hypot(k.x-k.px,k.z-k.pz)<.25)k.sayac=(k.sayac||0)+1;else k.sayac=0;k.px=k.x;k.pz=k.z}
        if(k.face){k.vx=damp(k.vx,0,8,d);k.ry+=wrap(ac(pl.x-k.x,pl.z-k.z)-k.ry)*(1-Math.exp(-d*6))}
        else if(m<200||(no+i)%10==0)yuru(k,m<200?d:d*10)}
      let gor=k.acik&&m<150&&!(k.ic>0);
      // oda içindekiler: dışarıdan yalnız dibindeyken, içeride yalnız aynı katta
      if(k.oda)gor=gor&&m<(icerde?32:14)&&cy>k.y-2.5&&cy<k.y+5.5&&cx>k.oda.x0-12&&cx<k.oda.x1+12&&cz>k.oda.z0-12&&cz<k.oda.z1+12;
      if(gor&&icerde&&(Math.abs(k.yy-pl.y)>2.6||!k.oda&&m>60))gor=false;
      const g=k.g;if(!gor){g.visible=false;k.bek=0;continue}
      const hareketli=k.poz=='yuru'||k.tur=='basket';
      if(k.y===null&&hareketli&&(no+i)%6==0)k.yy=yerY(k.x,k.z);
      if(m>(g.visible?40:36)){g.visible=false;k.bek=0;uzakEkle(k,hareketli?k.ry:g.rotation.y);continue}
      const yeni=!g.visible;g.visible=true;
      if(yeni&&k.y===null&&hareketli)k.yy=yerY(k.x,k.z);
      const a=k.a;g.position.set(k.x,k.yy,k.z);
      // yakında yürüyenin matrisleri her kare; ötekilerin yalnız duruşu değişince
      g.matrixWorldAutoUpdate=hareketli&&m<18;if(g.matrixWorldAutoUpdate)k.kirli=1;
      const lod=m<9?0:m<26?1:2;if(lod!=k.lod){k.lod=lod;g.mesh.geometry=k.geo[lod]}
      g.mesh.castShadow=m<22&&!k.oda;
      // hareket sıklığı: yakın her kare, orta 3 karede bir, uzak 12 karede bir
      k.bek+=d;const sik=m<22?1:m<60?4:14;
      if(!yeni&&(no+i)%sik){if(k.poz=='yuru'||k.tur=='basket')g.rotation.y=k.ry;continue}
      const dd=Math.min(k.bek,.25);k.bek=0;k.kirli=1;
      const pdx=pl.x-k.x,pdz=pl.z-k.z,pd=Math.hypot(pdx,pdz);
      if(k.poz=='yuru'||k.tur=='basket'){a.v=k.face?0:Math.min(k.vx,2.4);g.rotation.y=k.ry;a.run=k.tur=='basket'?clamp((a.v-1.4),0,.7):0}
      else{a.v=0;
        if(k.face&&k.poz!='otur')g.rotation.y+=wrap(ac(pdx,pdz)-g.rotation.y)*(1-Math.exp(-dd*6));
        else if(k.poz!='otur')g.rotation.y+=wrap(k.ry-g.rotation.y)*(1-Math.exp(-dd*3));
        if(k.sup)a.lean=.1+.08*Math.sin(t*2.2+k.faz)}
      a.talk=!!(dlg&&dlg.who==k&&talkT>0)||!!(k.sohbet&&Math.sin(t*.8+k.faz)>.2)||!!(k.anlat&&Math.sin(t*.5)>-.5);
      const lk=wrap(ac(pdx,pdz)-g.rotation.y);
      a.lookY=damp(a.lookY,pd<4.5&&Math.abs(lk)<1.7?clamp(lk,-.9,.9):Math.sin(t*.3+k.faz)*.22,3,dd);
      a.lookX=damp(a.lookX,k.d.el=='telefon'&&!k.face?.38:.02,3,dd);
      a.update(dd);if(!g.matrixWorldAutoUpdate)g.updateMatrixWorld(true);
      if(k.I)k.I.p.set(k.x,k.yy+(k.poz=='otur'?(k.yuk??.46)+.6:1.35),k.z)}
    uzakBitir();
    // herkes kurulunca gölgelendiriciler bir kerede derlenir; ilk bakışta takılma olmasın
    if(!is.length&&!N.derlendi&&uz<420){N.derlendi=1;ren.compileAsync?ren.compileAsync(scene,cam):ren.compile(scene,cam)}
    if(acikMi(basket[0],T)&&uz<260)oyun(d);else topM.visible=false;
    for(const o of itler)itTick(o,d,uz<420&&!is.length);
    N.ms+=performance.now()-t0;N.kare++}
  N.kareF=kare;anim.push(kare)}
// bölge kurulumu çağırmazsa oyun başlayınca kendiliğinden kurulur
if(typeof BID!='undefined'&&BID=='kocaeli'){const b=setInterval(()=>{if(KOSTUNPC.kuruldu)return clearInterval(b);if(typeof play!='undefined'&&play){clearInterval(b);kostuNpcKur()}},700)}
