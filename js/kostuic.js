// KOSTÜ binasının iç döşemesi. Kat başına tek birleşik ağ, tek malzeme (tek doku atlası + köşe rengi).
// Yer çerçevesi: {x,z,a}; yerel +z odanın içine, +x duvar boyunca. Gerçek ışık yok, gölge köşe rengine işli.
(()=>{
const TAU2=Math.PI*2,AW=2048,AH=2304,IC=.02;// IC: duvar yüzünün oda sınırından payı
let ATL,CX,A={},CUBUK,ALTSIZ,KUTU,SIL,KURE,DISK,DUZ;
/* ---------- atlas ---------- */
let sx=0,sy=0,sh=0;
function yer(w,h){if(sx+w>AW){sx=0;sy+=sh+6;sh=0}const r={x:sx,y:sy,w,h};sx+=w+6;sh=Math.max(sh,h);return r}
function ciz(ad,w,h,f){const r=yer(w,h);CX.save();CX.translate(r.x,r.y);CX.beginPath();CX.rect(0,0,w,h);CX.clip();f(CX,w,h);CX.restore();return A[ad]=r}
const dik=(c,k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
function yaz(c,t,x,y,s,k='#0b3a57',w=700,hz='center',en){c.font=`${w} ${s}px Arial,Helvetica,sans-serif`;c.fillStyle=k;c.textAlign=hz;c.textBaseline='middle';c.fillText(t,x,y,en)}
function satirlar(c,x,y,w,n,ara,k='#555'){for(let i=0;i<n;i++)dik(c,k,x,y+i*ara,w*(i%5==4?.6:.86+.14*((i*7)%3)/2),2)}
function yayYazi(c,t,cx,cy,r,orta,s,k,alt){c.font=`700 ${s}px Arial`;c.fillStyle=k;c.textAlign='center';c.textBaseline='middle';
  const en=[...t].map(h=>c.measureText(h).width*1.04),top=en.reduce((a,b)=>a+b,0);let a=orta+(alt?1:-1)*top/r/2;
  [...t].forEach((h,i)=>{const b=a+(alt?-1:1)*en[i]/r/2;c.save();c.translate(cx+Math.cos(b)*r,cy+Math.sin(b)*r);c.rotate(b+(alt?-1:1)*Math.PI/2);c.fillText(h,0,0);c.restore();a+=(alt?-1:1)*en[i]/r})}
// amblem: dört sivri uçlu lacivert yonca, aralarında yeşil uçlar, ortada yıldız
function amblem(c,cx,cy,R){const L='#0b3a57',Y='#22a34a';c.save();c.translate(cx,cy);c.lineJoin='miter';
  const uc=(k,r0,r1,g)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,-r1);c.quadraticCurveTo(g*.35,-r0-(r1-r0)*.35,g,-r0);c.lineTo(-g,-r0);c.quadraticCurveTo(-g*.35,-r0-(r1-r0)*.35,0,-r1);c.fill()};
  for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);uc(Y,R*.68,R,R*.2);c.restore()}
  const yonca=(r,k,kal)=>{c.strokeStyle=k;c.lineWidth=kal;c.beginPath();c.moveTo(0,-r*.56);for(let i=0;i<4;i++){const a=i*Math.PI/2,d=(q,m)=>[Math.cos(a-Math.PI/2+q)*r*m,Math.sin(a-Math.PI/2+q)*r*m];
    const p=d(Math.PI/4,1.08),s=d(Math.PI/2,.56);c.bezierCurveTo(...d(.12,.98),...d(.55,1.12),...p);c.bezierCurveTo(...d(Math.PI/2-.55,1.12),...d(Math.PI/2-.12,.98),...s)}c.closePath();c.stroke()};
  yonca(R*.76,L,R*.105);for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2+Math.PI/4);c.strokeStyle=Y;c.lineWidth=R*.075;c.beginPath();c.moveTo(-R*.13,-R*.5);c.lineTo(-R*.13,-R*.28);c.moveTo(R*.13,-R*.5);c.lineTo(R*.13,-R*.28);c.stroke();c.restore()}
  yonca(R*.38,Y,R*.07);c.strokeStyle=L;c.lineWidth=R*.055;c.beginPath();c.arc(0,0,R*.11,0,TAU2);c.stroke();c.restore()}
function muhur(c,w){const m=w/2;c.fillStyle='#fff';c.beginPath();c.arc(m,m,m-1,0,TAU2);c.fill();
  const h=(r,k,g,a0=0,a1=TAU2)=>{c.strokeStyle=k;c.lineWidth=g;c.beginPath();c.arc(m,m,r,a0,a1);c.stroke()};
  h(m*.965,'#0b3a57',m*.025);h(m*.83,'#22a34a',m*.2);h(m*.83,'#0b3a57',m*.2,Math.PI*.24,Math.PI*.76);h(m*.69,'#0b3a57',m*.02);
  yayYazi(c,'KOCAELİ SAĞLIK VE TEKNOLOJİ ÜNİVERSİTESİ',m,m,m*.83,-Math.PI/2,w*.056,'#fff');
  yayYazi(c,'KOSTÜ',m,m,m*.83,Math.PI/2,w*.085,'#fff',true);amblem(c,m,m*.94,m*.52);yaz(c,'2009',m,m*1.55,w*.045,'#22a34a')}
function atlasKur(etiketler){
  const cv=document.createElement('canvas');cv.width=AW;cv.height=AH;CX=cv.getContext('2d');sx=sy=sh=0;A={};
  ciz('bos',32,32,(c,w,h)=>dik(c,'#fff',0,0,w,h));
  const LG=typeof KOSTULOGO!='undefined'?KOSTULOGO:null;
  ciz('muhur',512,512,(c,w)=>LG?c.drawImage(LG.tuval('muhur',w),0,0):muhur(c,w));
  ciz('yatay',512,200,(c,w,h)=>{dik(c,'#fff',0,0,w,h);if(LG){const t=LG.tuval('yatay',190),g=Math.min(t.width,w-12),y=g*t.height/t.width;c.drawImage(t,(w-g)/2,(h-y)/2,g,y);return}amblem(c,100,100,88);yaz(c,'KOSTÜ',352,50,80,'#0b3a57',900);['KOCAELİ SAĞLIK','VE TEKNOLOJİ','ÜNİVERSİTESİ'].forEach((t,i)=>yaz(c,t,352,108+i*30,28,'#22a34a',700,'center',290))});
  ciz('mermer',256,256,(c,w,h)=>{dik(c,'#dcd8d0',0,0,w,h);for(let i=0;i<70;i++){c.strokeStyle=`rgba(${120+i%5*12},${118+i%4*10},110,.16)`;c.lineWidth=1+i%3;c.beginPath();const x=(i*97)%w,y=(i*61)%h;c.moveTo(x,y);c.quadraticCurveTo(x+30-(i%7)*9,y+20,x+(i%9)*11-40,y+44);c.stroke()}dik(c,'#aaa49a',0,0,w,3);dik(c,'#aaa49a',0,0,3,h);dik(c,'#aaa49a',127,0,2,h);dik(c,'#aaa49a',0,127,w,2)});
  ciz('karo',256,256,(c,w,h)=>{dik(c,'#bdb8ae',0,0,w,h);for(let i=0;i<900;i++)dik(c,i%2?'#aca69b':'#cbc7be',(i*83)%w,(i*149+i%13*7)%h,2,2);for(let i=0;i<4;i++){dik(c,'#99948b',i*64,0,2,h);dik(c,'#99948b',0,i*64,w,2)}});
  ciz('tavan',256,256,(c,w,h)=>{dik(c,'#e9e8e4',0,0,w,h);for(let i=0;i<1200;i++)dik(c,'#d8d7d2',(i*71)%w,(i*131+i%11*5)%h,2,2);for(let i=0;i<4;i++){dik(c,'#b9b8b3',i*64,0,3,h);dik(c,'#b9b8b3',0,i*64,w,3)}});
  ciz('kitap',1024,300,(c,w,h)=>{const K=['#8c2f2f','#25497a','#2f6b45','#d2a441','#6b4a7a','#d8d2c4','#1f1f24','#b5622a','#3c8c94','#7a7466'];dik(c,'#3a2c1f',0,0,w,h);
    for(let r=0;r<3;r++){let x=4,i=r*37;while(x<w-10){i++;const g=9+(i*13)%17,b=64+(i*29)%26,k=K[(i*7+r)%K.length];if(i%23==0){x+=14;continue}dik(c,k,x,r*100+96-b,g-1,b);dik(c,'rgba(255,255,255,.55)',x+2,r*100+106-b,g-5,3);dik(c,'rgba(255,255,255,.4)',x+2,r*100+78,g-5,6);x+=g}dik(c,'#e9e6de',0,r*100+96,w,4)}});
  const DERS=[['ANATOMİ I','Üst ekstremite kemikleri',['Clavicula ve scapula','Humerus: baş, boyun, gövde','Radius ile ulna','El bileği: 8 karpal kemik']],
    ['FİZYOLOJİ','Kalbin iletim sistemi',['SA düğümü: doğal pil','AV düğümü gecikmesi','His demeti, Purkinje lifleri','EKG: P, QRS, T']],
    ['VERİ YAPILARI','Yığın ve kuyruk',['Yığın: son giren ilk çıkar','Kuyruk: ilk giren ilk çıkar','push / pop: O(1)','Ödev: halka tampon']],
    ['BESLENME İLKELERİ','Makro besin ögeleri',['Karbonhidrat: 4 kkal/g','Protein: 4 kkal/g','Yağ: 9 kkal/g','Posa ve su dengesi']]];
  DERS.forEach(([d,k,m],i)=>ciz('ders'+i,448,252,(c,w,h)=>{dik(c,'#fbfbf8',0,0,w,h);dik(c,'#0b3a57',0,0,w,56);dik(c,'#22a34a',0,56,w,6);yaz(c,d,18,30,28,'#fff',800,'left');yaz(c,'KOSTÜ',w-16,30,20,'#8fe0a6',700,'right');yaz(c,k,18,92,27,'#0b3a57',700,'left');m.forEach((t,j)=>{dik(c,'#22a34a',24,126+j*30,9,9);yaz(c,t,44,131+j*30,21,'#333',400,'left')})}));
  const afis=(ad,k,b,s,alt)=>ciz(ad,192,272,(c,w,h)=>{dik(c,'#fbfaf5',0,0,w,h);dik(c,k,0,0,w,70);yaz(c,b,w/2,28,24,'#fff',800,'center',w-10);yaz(c,s,w/2,54,15,'#fff',600,'center',w-10);if(alt){alt.forEach((t,i)=>{yaz(c,t,12,96+i*26,15,'#222',600,'left',w-22);dik(c,'#ddd',10,108+i*26,w-20,1)})}else{amblem(c,w/2,140,50);satirlar(c,18,204,w-36,4,13)}yaz(c,'KOSTÜ',w/2,h-14,16,k,800)});
  afis('afis0','#1e7a46','YAZILIM KULÜBÜ','Tanışma toplantısı');afis('afis1','#b0322e','SINAV TAKVİMİ','Güz finalleri',['Anatomi      11.01','Fizyoloji    13.01','Biyokimya    14.01','Matematik    18.01','Atatürk İlk. 20.01','İngilizce    21.01']);
  afis('afis2','#7b3f8c','TİYATRO KULÜBÜ','Seçmeler başladı');afis('afis3','#0b6a8c','KAN BAĞIŞI','Kızılay Kulübü');afis('afis4','#c06a12','DOĞA SPORLARI','Kartepe yürüyüşü');afis('afis5','#0b3a57','DERS PROGRAMI','2026-2027 Güz',['Pzt  D 101  09:00','Sal  D 201  10:00','Çar  Lab 2  13:00','Per  Amfi   09:00','Cum  D 301  11:00']);
  ciz('menu',512,300,(c,w,h)=>{dik(c,'#14241d',0,0,w,h);dik(c,'#22a34a',0,0,w,8);yaz(c,'KOSTÜ KANTİN',w/2,40,36,'#f6f3e6',800);[['Çay','10'],['Türk kahvesi','30'],['Filtre kahve','35'],['Kaşarlı tost','60'],['Karışık tost','75'],['Su','8']].forEach(([a,f],i)=>{yaz(c,a,40,92+i*36,26,'#f6f3e6',600,'left');dik(c,'#5b6f65',230,100+i*36,150,2);yaz(c,f+' ₺',w-36,92+i*36,26,'#ffd766',800,'right')})});
  const cerceve=(ad,bas,alt,n)=>ciz(ad,240,340,(c,w,h)=>{dik(c,'#f7f1de',0,0,w,h);c.strokeStyle='#9a7b2f';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);yaz(c,bas,w/2,36,21,'#8a1c1c',800,'center',w-28);if(alt)yaz(c,alt,w/2,58,13,'#333',600);for(let i=0;i<n;i++){const g=w*(.6+.14*((i*5)%3)/2);dik(c,'#6a6152',(w-g)/2,78+i*((h-110)/n),g,2)}});
  cerceve('marsi','İSTİKLAL MARŞI','',24);cerceve('hitabe','GENÇLİĞE HİTABE','M. Kemal Atatürk',20);
  ciz('bayrak',300,200,(c,w,h)=>{dik(c,'#d5101f',0,0,w,h);const d=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,TAU2);c.fill()};d(100,100,50,'#fff');d(112.5,100,40,'#d5101f');c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/5,r=i%2?9.6:25;c.lineTo(162+Math.cos(a)*r,100+Math.sin(a)*r)}c.fill()});
  ciz('duyuru',448,252,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0b3a57');g.addColorStop(1,'#11806a');dik(c,g,0,0,w,h);dik(c,'#d9e84a',24,22,7,26);yaz(c,'KOSTÜ · DUYURU',42,36,20,'#fff',700,'left');yaz(c,'2026-2027 Güz Dönemi',24,104,32,'#fff',400,'left');yaz(c,'Final Programı Açıklandı',24,146,32,'#fff',400,'left');yaz(c,'Kocaeli Sağlık ve Teknoloji Üniversitesi',24,h-26,15,'#cfe',400,'left')});
  ciz('pc',160,100,(c,w,h)=>{dik(c,'#123b5c',0,0,w,h);dik(c,'#e8eef4',10,10,140,66);dik(c,'#0b3a57',10,10,140,12);satirlar(c,18,32,120,5,8,'#7a93a8');dik(c,'#22a34a',10,84,50,8)});
  ciz('tahta',512,220,(c,w,h)=>{dik(c,'#f8f9f8',0,0,w,h);c.strokeStyle='#27476e';c.lineWidth=3;c.beginPath();c.moveTo(40,180);c.lineTo(40,60);c.moveTo(40,180);c.lineTo(200,180);c.moveTo(45,170);c.bezierCurveTo(90,160,110,70,190,75);c.stroke();yaz(c,'Ödev: 4. bölüm, 1-12',250,40,24,'#b0322e',400,'left');['HR = 60 / RR','CO = SV × HR','MAP ≈ D + (S−D)/3'].forEach((t,i)=>yaz(c,t,260,94+i*38,26,'#27476e',400,'left'))});
  ciz('saat',128,128,(c)=>{const d=(r,k)=>{c.fillStyle=k;c.beginPath();c.arc(64,64,r,0,TAU2);c.fill()};d(63,'#333');d(56,'#fff');for(let i=0;i<12;i++){const a=i*Math.PI/6;dik(c,'#222',64+Math.cos(a)*47-2,64+Math.sin(a)*47-2,5,5)}c.strokeStyle='#111';c.lineWidth=6;c.beginPath();c.moveTo(64,64);c.lineTo(64,32);c.moveTo(64,64);c.lineTo(88,74);c.stroke()});
  ciz('otomat',192,360,(c,w,h)=>{dik(c,'#b52b2b',0,0,w,h);dik(c,'#182026',12,44,120,250);yaz(c,'İÇECEK · ATIŞTIRMALIK',w/2,24,15,'#fff',800,'center',w-12);for(let r=0;r<5;r++){for(let i=0;i<4;i++)dik(c,['#e8c13a','#3a8fe8','#e85a3a','#5cc46a'][(i+r)%4],20+i*28,58+r*48,18,32);dik(c,'#aeb6bc',14,92+r*48,116,3)}dik(c,'#222',144,60,36,90);dik(c,'#5f6',150,68,24,12);dik(c,'#111',20,310,100,30)});
  ciz('dolapicecek',256,384,(c,w,h)=>{dik(c,'#20262a',0,0,w,h);dik(c,'#d9eef5',12,52,w-24,h-66);yaz(c,'SOĞUK İÇECEK',w/2,28,24,'#7fd6ff',800);for(let r=0;r<4;r++){for(let i=0;i<7;i++){const k=['#c8352e','#e8a13a','#3a9fd8','#4fae5c','#f2f2f2'][(i+r*2)%5];dik(c,k,22+i*31,78+r*76,22,52);dik(c,k,28+i*31,66+r*76,10,14)}dik(c,'#8a9499',12,132+r*76,w-24,5)}dik(c,'#555',w/2-2,52,4,h-66)});
  ciz('yangin',128,160,(c,w,h)=>{dik(c,'#c4231d',0,0,w,h);dik(c,'#eee',8,30,w-16,h-40);c.strokeStyle='#c4231d';c.lineWidth=10;c.beginPath();c.arc(w/2,94,34,0,TAU2);c.stroke();yaz(c,'YANGIN DOLABI',w/2,16,14,'#fff',800,'center',w-8)});
  ciz('cikis',192,80,(c,w,h)=>{dik(c,'#0d8a45',0,0,w,h);yaz(c,'ÇIKIŞ  ➜',w/2,h/2+2,36,'#fff',800)});
  ciz('yon',384,240,(c,w,h)=>{dik(c,'#0b3a57',0,0,w,h);['Öğrenci İşleri  →','Kütüphane  ↑','← Kantin','Rektörlük  ↑','Amfi  →'].forEach((t,i)=>{yaz(c,t,24,28+i*46,28,'#fff',600,'left');dik(c,'#22a34a',16,50+i*46,w-32,3)})});
  ciz('danisma',320,80,(c,w,h)=>{dik(c,'#0b3a57',0,0,w,h);yaz(c,'DANIŞMA',w/2,h/2+2,46,'#fff',800)});
  ['K:KÂĞIT:#2f6fc4','P:PLASTİK:#e0b51e','C:CAM:#2f9a4a'].forEach(s=>{const[a,t,k]=s.split(':');ciz('cop'+a,128,160,(c,w,h)=>{dik(c,k,0,0,w,h);dik(c,'#111',24,20,80,22);yaz(c,'♻',w/2,86,60,'#fff');yaz(c,t,w/2,136,24,'#fff',800,'center',w-8)})});
  etiketler.forEach((t,i)=>ciz('et'+i,192,52,(c,w,h)=>{dik(c,'#fff',0,0,w,h);dik(c,'#0b3a57',0,0,12,h);dik(c,'#22a34a',12,0,4,h);yaz(c,t,104,h/2+2,28,'#0b3a57',800,'center',w-28)}));
  ATL=new THREE.CanvasTexture(cv);ATL.colorSpace=THREE.SRGBColorSpace;ATL.anisotropy=8;return ATL}
/* ---------- geometri biriktirici ---------- */
let G=null,LOS=1,adet=0,OY=0;
const yeniG=()=>({p:[],c:[],u:[]}),_m=new THREE.Matrix4,_q=new THREE.Quaternion,_e=new THREE.Euler,_v=new THREE.Vector3,_s=new THREE.Vector3,_n=new THREE.Vector3,_k=new THREE.Color;
// yerel → dünya
const dn=(F,lx,lz)=>{const c=Math.cos(F.a),s=Math.sin(F.a);return[F.x+c*lx+s*lz,F.z-s*lx+c*lz]};
const alt=(F,lx,lz,da=0)=>{const[x,z]=dn(F,lx,lz);return{x,z,a:F.a+da,y:F.y}};
// g geometrisini F çerçevesinde (lx,y,lz) konumuna ekle; y kat döşemesinden
function ek(g,F,lx,y,lz,w,h,d,renk,o={}){
  const[x,z]=dn(F,lx,lz);_e.set(o.rx||0,F.a+(o.ry||0),o.rz||0,'YXZ');_m.compose(_v.set(x,OY+y,z),_q.setFromEuler(_e),_s.set(w,h,d));
  const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,r=o.uv||A.bos,ic=o.uv?1:10;_k.set(renk);const nm=new THREE.Matrix3().getNormalMatrix(_m);
  for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(_m);G.p.push(_v.x,_v.y,_v.z);_n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();
    const g_=o.isik?1:(.66+.34*Math.max(0,_n.y)+.1*_n.x*_n.x-.16*Math.max(0,-_n.y))*LOS;G.c.push(_k.r*g_,_k.g*g_,_k.b*g_);
    const uu=o.uv?U.getX(i):.5,vv=o.uv?U.getY(i):.5;G.u.push((r.x+ic+uu*(r.w-2*ic))/AW,1-(r.y+ic+(1-vv)*(r.h-2*ic))/AH)}}
// kutu: y alt yüz
const kt=(F,lx,y,lz,w,h,d,k,o)=>ek(y<1.4?ALTSIZ:KUTU,F,lx,y+h/2,lz,w,h,d,k,o);
const sl=(F,lx,y,lz,r,h,k,o)=>ek(SIL,F,lx,y+h/2,lz,r*2,h,r*2,k,o);
const kr=(F,lx,y,lz,rx,ry,rz,k,o)=>ek(KURE,F,lx,y,lz,rx*2,ry*2,rz*2,k,o);
// dik resim: +z'ye bakar, (lx, orta y)
const rs=(F,lx,y,lz,w,h,ad,o={})=>ek(DUZ,F,lx,y,lz,w,h,1,o.renk||0xffffff,{...o,uv:A[ad],isik:o.isik??true});
// çerçeveli pano
function pano(F,lx,y,lz,w,h,ad,cer=0x3a3f45,o){kt(F,lx,y-h/2-.04,lz+.012,w+.08,h+.08,.024,cer);rs(F,lx,y,lz+.028,w,h,ad,o)}
// çarpışma kutusu (yerel ölçü)
function carp(F,lx,lz,w,d,h=1,y=0){const[x,z]=dn(F,lx,lz),o=boxCollider(x,z,w,d,F.a,OY+y,h);o.kop=o.kat=1;adet++}
/* ---------- oda ve yer tutma ---------- */
let R=null,KP=null;// {o,x0,z0,x1,z1,dolu:[],y}
const duvar=k=>{const{x0,z0,x1,z1}=R,mx=(x0+x1)/2,mz=(z0+z1)/2;// 0 kuzey(z0),1 doğu,2 güney,3 batı
  const F=[{x:mx,z:z0+IC,a:0},{x:x1-IC,z:mz,a:-Math.PI/2},{x:mx,z:z1-IC,a:Math.PI},{x:x0+IC,z:mz,a:Math.PI/2}][k];F.W=(k%2?z1-z0:x1-x0)-2*IC;F.D=(k%2?x1-x0:z1-z0)-2*IC;F.k=k;F.kat=R.o.kat;return F};
const icde=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// dış cephe duvarı (penceresi olabilir)
const disMi=(F,u=0)=>{const P=KP&&KP.govde;if(!P)return false;const[x,z]=dn(F,u,-.55);return!icde(P,x,z)};
// o noktada gerçekten duvar var mı: hol ve koridor birbirine ve boş alana açık
const duvarVar=(F,u)=>{if(R.o.tur!='hol'&&R.o.tur!='koridor')return true;const[x,z]=dn(F,u,-.45),i=a=>x>a.x0-.06&&x<a.x1+.06&&z>a.z0-.06&&z<a.z1+.06;
  const q=KP.odalar.filter(a=>a!=R.o&&a.kat==R.o.kat&&i(a));if(q.some(a=>a.tur=='hol'||a.tur=='koridor'))return false;return q.length>0||disMi(F,u)||!KP.govde||!icde(KP.govde,x,z)};
const dort=(F,lx,lz,w,d)=>{const a=dn(F,lx-w/2,lz-d/2),b=dn(F,lx+w/2,lz+d/2);return[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]};
const kesisir=(a,b)=>a[0]<b[2]-.01&&a[2]>b[0]+.01&&a[1]<b[3]-.01&&a[3]>b[1]+.01;
const bos=r=>r[0]>=R.x0-.01&&r[2]<=R.x1+.01&&r[1]>=R.z0-.01&&r[3]<=R.z1+.01&&!R.dolu.some(q=>kesisir(r,q));
const tut=r=>R.dolu.push(r);
// (lx,lz) merkezli w×d alan boşsa ayır
const al=(F,lx,lz,w,d)=>{const r=dort(F,lx,lz,w,d);if(!bos(r))return false;tut(r);return true};
// duvar boyunca boş yer bul: F çerçevesi (z=0 duvarda) döner
function duvarYer(w,d,sira=[0,1,3,2],bas=0,pencereli=false){for(const k of sira){const F=duvar(k),n=Math.floor((F.W-w)/.4);for(let i=0;i<=n;i++){const j=bas<0?i:(i%2?-(i+1)/2:i/2),u=bas<0?-F.W/2+w/2+i*.4:j*.4;if(Math.abs(u)>F.W/2-w/2||![-w/2,0,w/2].every(e=>duvarVar(F,u+e))||!pencereli&&disMi(F,u))continue;if(al(F,u,d/2,w,d)){F.u=u;return alt(F,u,0)}}}return null}
const yakin=(x,z,p=.5)=>x>R.x0-p&&x<R.x1+p&&z>R.z0-p&&z<R.z1+p;
/* ---------- mobilyalar (yerel: önü -z'ye bakan oturak, +z'de arkalık) ---------- */
const MET=0x8b9096,AHS=0xb07a45,BEYAZ=0xeeede8,TUR=0xf0751c,SIYAH=0x17191c,KOYU=0x3a3f45;
function sandalye(F,lx,lz,k=TUR,y=0){kt(F,lx,y+.43,lz,.44,.05,.42,k);kt(F,lx,y+.62,lz+.2,.44,.32,.04,k);
  for(const a of[-.18,.18])for(const b of[-.17,.18])ek(CUBUK,F,lx+a,y+.215,lz+b,.045,.43,.045,MET)}
function donerSandalye(F,lx,lz,ry=0){const S_=alt(F,lx,lz,ry);S_.kat=F.kat;kt(S_,0,.46,0,.46,.08,.44,TUR);kt(S_,0,.62,.22,.42,.46,.06,SIYAH);kt(S_,0,.66,.188,.3,.34,.01,TUR);kt(S_,0,.5,.22,.08,.14,.03,SIYAH);sl(S_,0,.08,0,.03,.4,MET);kt(S_,0,.04,0,.52,.04,.07,SIYAH);kt(S_,0,.04,0,.07,.04,.52,SIYAH)}
function sira_(F,lx,lz,w,k=BEYAZ){kt(F,lx,.72,lz,w,.035,.5,k);for(const a of[-w/2+.04,w/2-.04]){kt(F,lx+a,0,lz,.04,.72,.04,MET);kt(F,lx+a,0,lz,.05,.04,.46,MET)}kt(F,lx,.5,lz-.22,w-.1,.2,.02,0xd8d6cf)}
function ekran(F,lx,y,lz,ry=0,ac=0){const S_=alt(F,lx,lz,ry);kt(S_,0,y,0,.16,.02,.14,SIYAH);kt(S_,0,y,0,.04,.14,.03,SIYAH);kt(S_,0,y+.12,0,.5,.3,.035,SIYAH);if(ac)rs(S_,0,y+.27,.02,.46,.27,'pc')}
function saksi(F,lx,lz,b=1){sl(F,lx,0,lz,.2*b,.38*b,0xa8572f);sl(F,lx,.36*b,lz,.17*b,.04,0x3b2a1c);for(let i=0;i<5;i++){const a=i*2.5;kr(F,lx+Math.cos(a)*.13*b,(.62+i*.13)*b,lz+Math.sin(a)*.13*b,.19*b,.23*b,.19*b,i%2?0x3f7d3a:0x2f6a33)}}
function kursu(F,lx,lz){kt(F,lx,0,lz,.6,1.02,.45,AHS);kt(F,lx,1.02,lz,.68,.06,.52,0x8a5c33);rs(F,lx,.68,lz+.228,.4,.4,'muhur',{isik:false})}
function masaBilgisayar(F,lx,lz,ry=0){const S_=alt(F,lx,lz,ry);kt(S_,0,.72,0,1.3,.04,.65,AHS);for(const a of[-.62,.62])kt(S_,a,0,0,.04,.72,.6,KOYU);ekran(S_,0,.76,.05,0,1);kt(S_,0,.76,-.18,.36,.02,.13,SIYAH)}
function koltukBuyuk(F,lx,lz,w,k,ry=0){const S_=alt(F,lx,lz,ry);kt(S_,0,.12,0,w,.28,.62,k);kt(S_,0,.4,.26,w,.44,.14,k);for(const a of[-w/2+.07,w/2-.07])kt(S_,a,.12,0,.14,.48,.66,k);kt(S_,0,0,0,w-.15,.12,.5,SIYAH)}
function dolap(F,lx,lz,w,cam){kt(F,lx,0,lz,w,2,.4,cam?0xe4e6e5:0xc9a57a);if(cam){kt(F,lx,.75,lz+.2,w-.08,1.18,.01,0x9fc3cf);for(let i=0;i<3;i++){kt(F,lx,.9+i*.36,lz+.21,w-.1,.02,.02,BEYAZ);for(let j=0;j<Math.floor(w/.2);j++)sl(F,lx-w/2+.16+j*.2,.92+i*.36,lz+.22,.04,.1+((i+j)%3)*.05,[0x8a4b1f,0xe8e4d8,0x2f7ab8,0x4a9a5a][(i*2+j)%4])}}
  else{for(let i=1;i<Math.round(w/.45);i++)kt(F,lx-w/2+i*w/Math.round(w/.45),.05,lz+.2,.015,1.9,.01,0x8a6a45)}for(const a of[-.05,.05])kt(F,lx+a,.5,lz+.21,.02,.14,.02,MET)}
function alcakRaf(F,lx,lz,w,d=.34){for(let i=0;i<3;i++)kt(F,lx,.05+i*.4,lz,w,.04,d,BEYAZ);for(const a of[-w/2,w/2])kt(F,lx+a,0,lz,.04,.89,d,BEYAZ);const q=A.kitap;for(let i=0;i<2;i++){kt(F,lx,.09+i*.4,lz-.02,w-.08,.3,d-.1,0x6a5a4a);A._k={x:q.x+((Math.round(lx*7)+i*3)%7+7)%7*40,y:q.y+i*100+4,w:520,h:94};rs(F,lx,.25+i*.4,lz+d/2-.065,w-.08,.32,'_k',{isik:false})}}
// kitaplık: arkası z=0'da
function raf(F,lx,lz,w,d=.34){const h=2.05;kt(F,lx,0,lz-d/2+.01,w,h,.02,BEYAZ);for(const a of[-w/2,w/2])kt(F,lx+a,0,lz,.04,h,d,BEYAZ);
  for(let i=0;i<5;i++)kt(F,lx,.08+i*.4,lz,w,.03,d,BEYAZ);for(let i=0;i<5;i++){const y=.11+i*.4;if(i==4)break;kt(F,lx,y,lz-.02,w-.08,.3,d-.1,0x6a5a4a);
    const n=Math.max(1,Math.round(w/1.2));for(let j=0;j<n;j++){const q=A.kitap;A._k={x:q.x+((i*3+j*5)%7)*40,y:q.y+((i+j)%3)*100+4,w:Math.min(700,Math.round(w/n*520)),h:94};rs(F,lx-w/2+(j+.5)*w/n,y+.16,lz+d/2-.065,(w-.08)/n,.32,'_k',{isik:false})}}}
function bayrakDirek(F,lx,lz,h=2.1){sl(F,lx,0,lz,.18,.05,KOYU);sl(F,lx,0,lz,.018,h,0xc9a23f);kr(F,lx,h,lz,.04,.04,.04,0xe0bc55);rs(F,lx+.4,h-.3,lz+.005,.76,.5,'bayrak',{isik:false});rs(alt(F,lx,lz,Math.PI),-.4,h-.3,.005,.76,.5,'bayrak',{isik:false})}
function lambalar(F,W,D,h=3.27){const nx=Math.max(1,Math.round(W/3.8)),nz=Math.max(1,Math.round(D/3.4));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=-W/2+(i+.5)*W/nx,v=(j+.5)*D/nz;ek(DUZ,F,u,h,v,1.16,.34,1,0x9a9c9e,{rx:Math.PI/2,isik:true});ek(DUZ,F,u,h-.008,v,1.08,.27,1,0xffffff,{rx:Math.PI/2,isik:true})}}
// döşeme/tavan karoları; merdiven boşlukları atlanır
function ortu(y,ad,renk,adim,tavan){const{x0,z0,x1,z1}=R,nx=Math.max(1,Math.ceil((x1-x0)/adim)),nz=Math.max(1,Math.ceil((z1-z0)/adim)),dx=(x1-x0)/nx,dz=(z1-z0)/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const r=[x0+i*dx,z0+j*dz,x0+(i+1)*dx,z0+(j+1)*dz];if(R.bosluk.some(q=>kesisir(r,q)))continue;
    ek(DUZ,{x:r[0]+dx/2,z:r[1]+dz/2,a:0},0,y,0,dx,dz,1,renk,{rx:tavan?Math.PI/2:-Math.PI/2,uv:ad?A[ad]:undefined,isik:!tavan&&LOS==1})}}
/* ---------- etkileşimler ---------- */
let kalkYeri=null;
const para=(n,msg,cay)=>{if(S.money<n){toast('Paran yetmiyor, '+n+' ₺ lazım.','n',2600);return false}S.money-=n;snd.coin();save();toast(msg+` (−${n} ₺)`,'n',3000);if(cay&&me.an.o)me.an.o.cay=1;return true};
// (sx,sz) sandalye, (cx,cz) kalkınca durulacak boş nokta, f: bakılan yön
function oturak(F,lx,lz,yl,ad='Sıraya otur',y=0,da=0){const p=dn(F,lx,lz),q=dn(F,yl[0],yl[1]),f=F.a+da;
  it(new THREE.Vector3(p[0],OY+y+.8,p[1]),ad,()=>{kalkYeri={x:q[0],z:q[1]};sit(new THREE.Vector3(p[0],OY+y,p[1]),f);pl.yaw=f},1.25)}
const islem=(F,lx,lz,ad,f,r=1.6)=>{const p=dn(F,lx,lz);it(new THREE.Vector3(p[0],OY+1,p[1]),ad,f,r)};
function otomatKoy(F){// F: sırtı duvarda
  kt(F,0,0,.34,.9,1.85,.66,0x8f2222);rs(F,0,.94,.672,.86,1.78,'otomat');carp(F,0,.34,.9,.68,1.9);
  islem(F,0,1,'Otomattan al',()=>menu('Otomat',[{l:'Su (10 ₺)',f:()=>para(10,'Şişe su düştü.')},{l:'Meyve suyu (25 ₺)',f:()=>para(25,'Vişne suyu, buz gibi.')},{l:'Çikolata (30 ₺)',f:()=>para(30,'Takıldı sandın, sonunda düştü.')}]))}
/* ---------- odalar ---------- */
// ders odalarında ön duvar: kapıya yakın uç; kapı uç duvardaysa karşısı (amfide kapı duvarı)
function onDuvar(amfi){const{x0,z0,x1,z1,o}=R,ew=x1-x0,ez=z1-z0,k=o.kapi;let uzun=ew>=ez*1.25?'x':ez>=ew*1.25?'z':null;
  if(!k)return uzun=='x'?3:0;const d=[Math.abs(k.z-z0),Math.abs(k.x-x1),Math.abs(k.z-z1),Math.abs(k.x-x0)],w=d.indexOf(Math.min(...d));
  if(w%2){// kapı doğu/batı duvarında: ön kuzey ya da güney
    return Math.abs(k.z-z0)<Math.abs(k.z-z1)?0:2}
  // kapı kuzey/güneyde
  if(ez>ew*1.25)return amfi?w:(w+2)%4;return Math.abs(k.x-x0)<Math.abs(k.x-x1)?3:1}
function onSec(amfi){const k=onDuvar(amfi);return!amfi&&disMi(duvar(k))&&!disMi(duvar((k+2)%4))?(k+2)%4:k}
// pencereli cephede yarı inik stor
function storlar(){for(let k=0;k<4;k++){const F=duvar(k),n=Math.floor(F.W/1.6);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*(F.W/n);if(!disMi(F,u))continue;kt(F,u,2.74,.06,F.W/n-.25,.1,.1,0xcfd2d4);kt(F,u,2.3,.05,F.W/n-.35,.44,.015,0xd8cdb4)}}}
const kapiU=F=>{const k=R.o.kapi;if(!k)return 1;const c=Math.cos(F.a),s=Math.sin(F.a);return Math.sign((k.x-F.x)*c-(k.z-F.z)*s)||1};
let dersNo=0,anaHol=null;
function onTakim(F,W,ku){// ön duvar: akıllı tahta, beyaz tahta, saat, kürsü
  const sw=Math.min(W>11?3.8:2.6,W*.44),bw=Math.min(W>11?3.4:2.4,W-sw-.9),ay=W>11?1.2:0;
  if(bw>1){pano(F,-ku*(W/2-sw/2-.25-ay*2),1.85,0,sw,sw*.5625,'ders'+(dersNo++%4));pano(F,ku*(W/2-bw/2-.35-ay*3),1.55,0,bw,bw*.43,'tahta',0xaeb4ba);kt(F,ku*(W/2-bw/2-.35-ay*3),1.55-bw*.215-.08,.06,bw,.03,.09,MET)}
  else pano(F,0,1.85,0,Math.min(2.4,W-.8),Math.min(2.4,W-.8)*.5625,'ders'+(dersNo++%4));
  rs(F,0,2.78,.03,.36,.36,'saat')}
function derslik(F){const W=F.W,D=F.D,ku=kapiU(F);onTakim(F,W,ku);
  if(al(F,-ku*(W/2-.75),1,.9,.8)){kursu(F,-ku*(W/2-.75),1);carp(F,-ku*(W/2-.75),1,.7,.55,1.1)}
  const en=1.2,g0=W>12?1.1:.75,n=Math.max(1,Math.floor((W-1.1+g0)/(en+g0))),ara=n>1?Math.min(1.2,(W-1.1-n*en)/(n-1)):0,top=n*en+(n-1)*ara,bas=-top/2-ku*.35;let ilk=0;
  const gen=W>12?1.4:1.3;for(let v=2.15,sr=0;v+.75<=D-.1&&sr<6;v+=gen,sr++)for(let i=0;i<n;i++){const u=bas+i*(en+ara)+en/2;if(!al(F,u,v+.25,en,1.0))continue;sira_(F,u,v,en);sandalye(F,u-.3,v+.46);sandalye(F,u+.3,v+.46);carp(F,u,v,en,.5,.75);
    if(!ilk||(sr==3&&ilk<2&&i==0)){const yan=u+(u>0?-1:1)*(en/2+.4);oturak(F,u-.3,v+.5,[yan,v+.55]);ilk++}}
  lambalar(F,W,D)}
function lab(F){const W=F.W,D=F.D,ku=kapiU(F);onTakim(F,W,ku);let oturdu=0;
  const tezgah=(B,boy,yonler)=>{// B: tezgâhın yerel çerçevesi, x boyunca boy uzunluk, sırtı z=0
    kt(B,0,.84,.34,boy,.06,.68,0xf4f4f1);kt(B,0,0,.2,boy-.04,.84,.04,0xd5d7d6);for(let x=-boy/2+.03;x<=boy/2;x+=Math.max(.6,(boy-.06)/Math.round(boy/1.2||1)))kt(B,x,0,.34,.04,.84,.62,0xc4c7c9);
    kt(B,0,1.62,.18,boy,.05,.32,0xd9dbda);kt(B,0,1.6,.18,boy-.2,.02,.1,0xffffff,{isik:true});for(let x=-boy/2+.05;x<=boy/2;x+=1.9)kt(B,x,.9,.04,.04,.74,.04,MET);
    kt(B,0,1.04,.03,boy,.09,.03,0xc8452f);carp(B,0,.34,boy,.68,.92);
    const n=Math.max(1,Math.floor(boy/1.2));for(let i=0;i<n;i++){const x=-boy/2+(i+.5)*boy/n;ekran(B,x,.9,.2,0,i%4==1);kt(B,x,.9,.5,.34,.02,.12,SIYAH);donerSandalye(B,x,.95,((i*37+oturdu*11)%7-3)*.14);if(oturdu<2){oturak(B,x,.95,[x,1.45],'Bilgisayara otur');B&&oturdu++}}};
  for(const s of[-1,1]){const S_=duvar((F.k+(s>0?1:3))%4);// yan duvar
    // yan duvarda boş aralıklar
    const L=S_.W,adim=.5;let bas=null;const son=u=>{if(bas!==null&&u-bas>=1){const B=alt(S_,(bas+u)/2,0);B.kat=F.kat;tut(dort(B,0,.65,u-bas,1.3));tezgah(B,u-bas)}bas=null};
    for(let u=-L/2+.6;u+adim<=L/2-.5+.01;u+=adim){if(bos(dort(S_,u+adim/2,.65,adim,1.3))){if(bas===null)bas=u}else son(u)}son(-L/2+.6+Math.floor((L-1.1)/adim)*adim)}
  if(W>=7&&D>=5){const boy=Math.min(D-3.6,5),m=Math.max(1,Math.floor((W-3)/4.6));if(boy>=1.2)for(let j=0;j<m;j++)for(const s of[-1,1]){const B=alt(F,(j-(m-1)/2)*(W-3)/m,1.9+boy/2,s*Math.PI/2);B.kat=F.kat;if(bos(dort(B,0,.65,boy,1.3))){tut(dort(B,0,.65,boy,1.3));tezgah(B,boy)}}}
  const A_=duvar((F.k+2)%4);for(const u of[0,-1.3,1.3,-2.6,2.6])if(W>3.6&&Math.abs(u)<W/2-.7&&al(A_,u,.25,1.2,.5)){dolap(A_,u,.22,1.2,1);carp(A_,u,.22,1.2,.42,2)}
  lambalar(F,W,D)}
function yatak(B){// sırtı duvarda, yatak +z'ye uzanır
  kt(B,0,.42,1.05,.92,.14,2,MET);kt(B,0,.56,1.05,.86,.16,1.94,0xf6f7f5);kt(B,0,.72,1.35,.88,.04,1.3,0x8fc0d8);kt(B,0,.72,.35,.6,.1,.36,0xffffff);
  kt(B,0,.4,.04,.94,.62,.05,0xcfd6da);kt(B,0,.4,2.07,.94,.38,.05,0xcfd6da);for(const a of[-.4,.4])for(const z of[.15,1.95]){kt(B,a,.08,z,.05,.36,.05,MET);sl(B,a,0,z,.06,.09,SIYAH)}
  // insan maketi
  kr(B,0,.88,.38,.11,.11,.13,0xd8a98a);kt(B,0,.74,.8,.38,.16,.55,0xd8a98a);
  sl(B,.6,0,.35,.015,1.75,MET);sl(B,.6,0,.35,.16,.04,KOYU);kt(B,.6,1.72,.35,.24,.02,.02,MET);kt(B,.66,1.45,.35,.1,.22,.05,0xcfeaf2);
  kt(B,-.62,0,.25,.34,.72,.36,0xe4e6e5);kt(B,-.62,.72,.25,.2,.14,.18,0x2a6a8a)}
function iskelet(F,lx,lz){const K=0xeae2cc;sl(F,lx,0,lz,.24,.04,KOYU);sl(F,lx,0,lz+.06,.015,1.75,MET);
  for(const a of[-.1,.1]){kt(F,lx+a,.08,lz,.045,.42,.045,K);kt(F,lx+a,.52,lz,.06,.42,.06,K);kt(F,lx+a,.06,lz-.05,.07,.04,.15,K);kt(F,lx+a*2.4,.98,lz,.04,.36,.04,K);kt(F,lx+a*2.7,.62,lz,.032,.34,.032,K)}
  kt(F,lx,.9,lz,.28,.13,.12,K);kt(F,lx,1.02,lz+.03,.05,.52,.05,K);for(let i=0;i<5;i++)kt(F,lx,1.13+i*.07,lz,.3-Math.abs(i-2)*.035,.028,.16,K);kt(F,lx,1.47,lz,.4,.04,.07,K);kr(F,lx,1.66,lz,.1,.12,.11,K);for(const a of[-.04,.04])kt(F,lx+a,1.67,lz-.105,.04,.035,.01,SIYAH)}
function beceri(F){const W=F.W,D=F.D,ku=kapiU(F);onTakim(F,W,ku);
  const yan=duvar((F.k+(ku>0?3:1))%4),L=yan.W;let ilk=0;// yataklar kapının karşısındaki yan duvarda
  if(yan.D>=3.4)for(let u=-L/2+.9;u<=L/2-.9;u+=2.2){if(!al(yan,u,1.1,1.7,2.2))continue;const B=alt(yan,u,0);B.kat=F.kat;yatak(B);carp(B,0,1.05,.95,2.1,.9);
    kt(B,1.02,2.45,1.1,.03,.04,2.2,MET);for(let i=0;i<5;i++)kt(B,1.02+(i%2)*.03,.35,.12+i*.13,.04,2.1,.13,i%2?0x7fb6a8:0x96c9bc);
    if(!ilk++)islem(B,0,2.3,'Maket üstünde nabız bak',()=>toast('Maketin nabzı dakikada 72. Hocadan aferin.','n',3200),1.2)}
  const AR=duvar((F.k+2)%4);if(AR.W>=7&&D>=6)for(let u=-AR.W/2+2.4,i=0;u<=AR.W/2-2.4&&i<6;u+=2.5){if(!al(AR,u,1.1,1.7,2.2))continue;const B=alt(AR,u,0);B.kat=F.kat;yatak(B);carp(B,0,1.05,.95,2.1,.9);i++}
  if(W>=9&&D>=7.5){const m=Math.floor((W-5)/3)+1;for(let i=0;i<m;i++){const u=(i-(m-1)/2)*3,v=3.4;if(!al(F,u,v,1.8,1.4))continue;kt(F,u,.76,v,1.5,.06,.75,0xf4f4f1);for(const a of[-.68,.68])kt(F,u+a,0,v,.06,.76,.65,MET);
    if(i%2){iskelet(F,u+.95,v);kr(F,u,.98,v,.13,.16,.15,0xeae2cc);kt(F,u-.45,.82,v,.3,.1,.2,0xb5433a)}else{kt(F,u,.82,v,.95,.18,.34,0xd8a98a);kr(F,u+.62,.95,v,.11,.11,.11,0xd8a98a);kt(F,u-.62,.82,v,.34,.12,.3,0x2f6fa8)}
    carp(F,u,v,1.5,.75,.95);for(const a of[-.4,.4])donerSandalye(F,u+a,v+.72)}}
  const S2=duvar((F.k+(ku>0?1:3))%4);for(let u=-S2.W/2+.6,i=0;u<=S2.W/2-.6&&i<3;u+=1.5){if(!al(S2,u,.3,1.1,.6))continue;const B=alt(S2,u,0);B.kat=F.kat;
    if(i==0){iskelet(B,0,.35);carp(B,0,.35,.5,.4,1.8)}else if(i==1){kt(B,0,0,.28,1,.8,.52,0xd9dbda);kt(B,0,.8,.28,.36,.42,.2,0xd8a98a);kr(B,0,1.34,.28,.11,.13,.11,0xd8a98a);kt(B,0,.86,.385,.2,.3,.02,0xb5433a);kt(B,-.06,.95,.4,.06,.12,.02,0x3a62b0);carp(B,0,.28,1,.52,1)}
    else{dolap(B,0,.22,1.1,1);carp(B,0,.22,1.1,.42,2)}i++}
  const A_=duvar((F.k+2)%4);for(const u of[-.9,.9,0])if(al(A_,u,.3,.8,.6)){kt(A_,u,.78,.24,.6,.14,.44,0xf7f8f6);kt(A_,u,.921,.24,.42,.004,.28,0x9fb8c4);sl(A_,u,.92,.08,.015,.22,MET);kt(A_,u,1.12,.15,.03,.03,.16,MET);kt(A_,u,0,.15,.14,.78,.14,0xe4e6e5);kt(A_,u,1.35,.03,.22,.3,.07,0xffffff);kt(A_,u,1.4,.07,.1,.08,.02,0x2f8fd0);carp(A_,u,.24,.6,.44,.92);break}
  lambalar(F,W,D)}
// amfi basamakları: groundT sarmalanır
const BAS_=[];let sarili=false;
function basamakEkle(F,v0,v1,y,W){const r=dort(F,0,(v0+v1)/2,W,v1-v0);BAS_.push([...r,OY,y])}
function sar(){if(sarili||!BAS_.length)return;sarili=true;const eski=groundT;
  groundT=function(x,z,feet){const g=eski(x,z,feet);if(feet===undefined)return g;let y=null;for(const b of BAS_)if(x>=b[0]&&x<b[2]&&z>=b[1]&&z<b[3]&&feet>b[4]-.6&&feet<b[4]+b[5]+1.2)y=Math.max(y??-1e9,b[4]+b[5]);return y===null?g:Math.max(g,y)}}
function amfi(F){const W=F.W,D=F.D,ku=kapiU(F);
  const sah=Math.min(2.4,D*.28),ilkV=sah+.9;lambalar(F,W,D);
  // sahne: kapı tarafında boşluk kalır
  const sw=Math.max(1.6,W-2.6);kt(F,-ku*(W-sw)/2,0,sah/2,sw,.18,sah,0x8a5c36);basamakEkle(alt(F,-ku*(W-sw)/2,0),0,sah,.18,sw);
  if(disMi(F))kt(F,0,0,.004,W,3.2,.006,0x2c2a30);
  const ew=Math.min(4,W*.55);pano(F,0,1.95,0,ew,ew*.5625,'ders'+(dersNo++%4),SIYAH);
  for(const s of[-1,1]){const x=s*(W/2-.35);for(let i=0;i<4;i++)kt(F,x+s*(i%2)*.04-s*i*.0,0,.06+i*.035+(i%2)*.03,.6-i*.1,3,.04,i%2?0x7a1d24:0x8e252c)}
  if(sw>2){kursu(F,-ku*(W/2-1.4),sah*.6);carp(F,-ku*(W/2-1.4),sah*.6,.7,.55,1.1,.18)}
  // kademeler: yanlarda ≥1 m geçit, geniş salonda orta geçit
  const yan=1.05,orta=W>=7?1.1:0,blok=orta?[[-W/2+yan,-orta/2],[orta/2,W/2-yan]]:[[-W/2+yan,W/2-(W<5?.15:yan)]];
  let i=0,ot=0;const ad=D>14?1.35:1.05;
  for(let v=ilkV;v+ad<=D+.02;v+=ad,i++){const y=Math.min(i*.16,1.28),son=v+2*ad>D+.02,v1=son?D:v+ad;
    const kapida=R.kapilar.some(q=>{const c=Math.cos(F.a),s=Math.sin(F.a),lz=(q.x-F.x)*s+(q.z-F.z)*c,lx=(q.x-F.x)*c-(q.z-F.z)*s;return Math.abs(lx)>W/2-.6&&lz>v-1.1&&lz<v1+1.1}),gw=kapida?W-1.5:W,gx=kapida?-ku*.75:0;
    if(y>0){kt(F,gx,0,(v+v1)/2,gw,y,v1-v,0x9a8772);basamakEkle(alt(F,gx,0),v,v1,y,gw);kt(F,gx,y-.02,v+.03,gw,.024,.07,0xe0b51e)}
    for(const[a,b]of blok){const w=b-a,m=(a+b)/2;if(w<.6)continue;if(!al(F,m,v+.55,w,.9))continue;
      kt(F,m,y+.72,v+.22,w,.04,.34,0xc48a4e);kt(F,m,y+.22,v+.07,w,.5,.03,0xa56d3a);
      for(let u=a+.04;u<=b;u+=Math.max(1,(w-.08)/Math.round(w/1.3||1))){kt(F,u,y,v+.2,.05,.72,.3,KOYU)}
      const n=Math.max(1,Math.floor(w/.72));for(let j=0;j<n;j++){const u=a+(j+.5)*w/n;kt(F,u,y+.43,v+.66,w/n-.08,.05,.36,0xb57c44);kt(F,u,y+.56,v+.85,w/n-.08,.36,.04,0xb57c44);kt(F,u,y,v+.74,.05,.43,.05,KOYU)}
      carp(F,m,v+.22,w,.34,.75,y);if((i==0||son)&&ot<3){const u=a+w-.3;oturak(F,u,v+.66,[orta?0:b+.5,v+.65],'Sıraya otur',y);ot++}}}}
function kutuphane(F){const W=F.W,D=F.D;
  // sarı kenar şeridi
  for(const s of[-1,1]){kt(F,s*(W/2-.5),.016,D/2,.14,.006,D-1,0xf2c318,{isik:true});kt(F,0,.016,D/2+s*(D/2-.5),W-1,.006,.14,0xf2c318,{isik:true})}
  // duvar rafları
  for(const k of[0,1,3,2]){const S_=duvar(k);for(let u=-S_.W/2+.95;u<=S_.W/2-.95+.01;u+=1.25){if(!al(S_,u,.22,1.2,.44))continue;if(disMi(S_,u)){alcakRaf(S_,u,.19,1.2);carp(S_,u,.19,1.2,.36,.85)}else{raf(S_,u,.19,1.2);carp(S_,u,.19,1.2,.36,2.05)}}}
  // uzun salonun ucu: raf sıraları, iki yanda 1 m geçit
  const son=D>=11?D*.6:D;for(let v=son+.4;v<=D-1.6;v+=1.7){const w=Math.floor((W-2.9)/1.25)*1.25;if(w<1.2||!al(F,0,v,w,.76))continue;for(let i=0;i<Math.round(w/1.25);i++){const u=-w/2+.625+i*1.25;raf(F,u,v+.18,1.2);raf(alt(F,u,v-.18,Math.PI),0,0,1.2)}carp(F,0,v,w,.72,2.05)}
  // bilgisayar masası
  const B=duvarYer(1.4,1.25,[0,2,1,3]);if(B){B.kat=F.kat;masaBilgisayar(B,0,.4,Math.PI);sandalye(B,0,.92,BEYAZ);carp(B,0,.4,1.3,.65,.8);islem(B,0,1.1,'Katalogda kitap ara',()=>toast(['"İnsan Anatomisi Atlası": 2. raf, 3 nüsha rafta.','"Nutuk": ödünç verilebilir.','"Algoritmalara Giriş": hepsi ödünçte, sıraya yazıldın.'][Math.random()*3|0],'n',3400),1.2)}
  // okuma masaları
  let ot=0;const mw=Math.min(2.4,W-3.8);if(mw>=.9){const n=Math.max(1,Math.floor((W-2.4)/(mw+1.2)));
    for(let v=1.9;v<=son-1.1+.01;v+=2.6)for(let i=0;i<n;i++){const u=(i-(n-1)/2)*(mw+1.2);if(!al(F,u,v,mw,1.9))continue;kt(F,u,.72,v,mw,.04,.95,0xf6f6f3);for(const a of[-1,1])for(const b of[-.4,.4])kt(F,u+a*(mw/2-.08),0,v+b,.05,.72,.05,0xd0d2d2);kt(F,u,.76,v,mw-.2,.28,.02,0xd5e3e8);
      const m=Math.max(1,Math.floor(mw/.75));for(let j=0;j<m;j++){const x=u-mw/2+(j+.5)*mw/m;sandalye(alt(F,x,v-.72,Math.PI),0,0,0xf4f4f0);sandalye(F,x,v+.72,0xf4f4f0);if((i+j)%2==0)kt(F,x,.765,v+.22,.24,.03,.18,[0x8c2f2f,0x25497a,0x2f6b45][j%3])}
      carp(F,u,v,mw,.95,.8);if(ot<3){oturak(F,u-mw/2+.4,v+.74,[u-mw/2-.45,v+.8],'Masaya otur');ot++}}}
  lambalar(F,W,D)}
function kantin(F){const W=F.W,D=F.D,ku=kapiU(F);
  const tw=Math.min(W-2.2,5),tx=-ku*(W/2-tw/2-.15);
  if(al(F,tx,.9,tw,1.8)){kt(F,tx,0,1.35,tw,1,.55,0x2d5a4a);kt(F,tx,1,1.35,tw+.06,.05,.66,0xd9d4c8);rs(F,tx,.55,1.63,Math.min(1.4,tw-.2),Math.min(1.4,tw-.2)*.39,'yatay');carp(F,tx,1.35,tw,.62,1.1);
    // arka tezgâh, tost makinesi, çay kazanı, camekân
    kt(F,tx,0,.28,tw,.88,.52,0xbfc3c4);kt(F,tx-tw/2+.5,.88,.3,.46,.14,.34,SIYAH);sl(F,tx+tw/2-.45,.88,.3,.18,.4,0xd7dade);sl(F,tx+tw/2-.45,1.28,.3,.1,.2,0xb8342b);
    for(let i=0;i<Math.min(6,tw/.35|0);i++)sl(F,tx-.6+i*.2,.88,.22,.035,.09,0xf4f4f4);
    kt(F,tx-tw/2+.75,1.05,1.35,1.1,.34,.42,0xbfe0ea);for(let i=0;i<7;i++)kr(F,tx-tw/2+.34+i*.14,1.44,1.35,.065,.05,.065,i%2?0xd59a47:0xb5702c);
    pano(F,tx,2.35,0,Math.min(2.3,tw),Math.min(2.3,tw)*.586,'menu',AHS);
    islem(F,tx,2,'Kantinden bir şey al',()=>menu('KOSTÜ Kantin',[{l:'Çay (10 ₺)',f:()=>para(10,'İnce belli, tavşan kanı.',1)},{l:'Türk kahvesi (30 ₺)',f:()=>para(30,'Köpüklü Türk kahvesi. Vize haftasının yakıtı.',1)},{l:'Filtre kahve (35 ₺)',f:()=>para(35,'Karton bardakta filtre kahve.',1)},{l:'Kaşarlı tost (60 ₺)',f:()=>{if(para(60,'Kaşarı uzayan tost, afiyet olsun.'))snd.nz(.25,.08,1500)}}]),2)}
  const yx=ku*(W/2-.5);
  const yanD=duvar((F.k+(ku>0?3:1))%4);for(let u=yanD.W/2-.6,k=0;u>=-yanD.W/2+.6&&k<2;u-=1.05){if(!al(yanD,u,.4,1,.8))continue;const B=alt(yanD,u,0);B.kat=F.kat;if(!k){kt(B,0,0,.34,.9,1.9,.66,0x1b1f22);rs(B,0,.95,.672,.86,1.82,'dolapicecek');carp(B,0,.34,.9,.68,1.9)}else otomatKoy(B);k++}
  const ar=duvar((F.k+2)%4);if(al(ar,0,.3,1.8,.6))[['K',0x2f6fc4],['P',0xe0b51e],['C',0x2f9a4a]].forEach(([a,k],i)=>{const x=(i-1)*.52;kt(ar,x,0,.25,.46,.85,.4,k);rs(ar,x,.43,.452,.44,.82,'cop'+a);if(i==1)carp(ar,0,.25,1.5,.42,.9)});
  // uzun masalar (v boyunca)
  const boy=Math.min(D-4,4.4);let ot=0;if(boy>=1.2){const n=Math.max(1,Math.floor((W-1.2)/2.7));const satir=Math.max(1,Math.floor((D-2.7-.6)/(boy+1.1)));
    for(let r=0;r<satir;r++)for(let i=0;i<n;i++){const u=(i-(n-1)/2)*Math.max(2.7,(W-1.2)/n),v=2.7+boy/2+r*(boy+1.1);if(!al(F,u,v,1.85,boy))continue;
      kt(F,u,.73,v,.8,.045,boy,0xd7b48a);for(const z of[-boy/2+.15,boy/2-.15]){kt(F,u,0,v+z,.06,.73,.06,MET);kt(F,u,0,v+z,.6,.04,.06,MET)}
      for(let z=v-boy/2+.4;z<=v+boy/2-.35;z+=.75){for(const s of[-1,1])sandalye(alt(F,u+s*.64,z,s*Math.PI/2),0,0,(i+r)%2?TUR:0x2d8a5c);if(((z*7|0)+i)%3==0){sl(F,u-.18,.775,z,.03,.09,0xc0532a);kt(F,u+.15,.775,z,.22,.015,.18,BEYAZ)}}
      carp(F,u,v,.8,boy,.8);if(ot<3){oturak(alt(F,u+.64,v,Math.PI/2),0,0,[0,.7],'Masaya otur');ot++}}}
  lambalar(F,W,D)}
function ofis(F,rek){const W=F.W,D=F.D;// F: ön duvar (makam duvarı)
  const mw=Math.min(rek?2.2:1.6,W-1.4),v=Math.min(1.55,D-1.6);
  if(al(F,0,v-.35,mw,1.5)){kt(F,0,.74,v,mw,.06,.8,rek?0x5a3520:AHS);kt(F,0,0,v+.36,mw-.1,.74,.04,rek?0x4a2a18:0x8a5c36);for(const a of[-mw/2+.05,mw/2-.05])kt(F,a,0,v,.06,.74,.74,rek?0x4a2a18:0x8a5c36);
    ekran(F,-.3,.8,v,Math.PI,1);kt(F,.35,.8,v,.3,.04,.22,BEYAZ);if(rek)kt(F,0,.8,v+.3,.45,.09,.08,0x0b3a57);koltukBuyuk(F,0,v-.72,.75,SIYAH,Math.PI);kt(F,0,.8,v-.98,.6,.5,.12,SIYAH);carp(F,0,v,mw,.8,.85)}
  if(D>=4.2)for(const s of[-1,1])if(al(F,s*.55,v+.9,.7,.7)){sandalye(F,s*.55,v+.85,rek?0x6a2a2a:0x2f4d6a)}
  for(const s of[-1,1]){const x=s*(W/2-.4);if(al(F,x,.35,.6,.6)){if(s<0)bayrakDirek(F,x-.1,.3);else saksi(F,x,.35)}}
  pano(F,0,2.15,0,rek?1.6:1.1,rek?.62:.43,'yatay',0xc9a23f);
  for(const k of[(F.k+1)%4,(F.k+3)%4]){const S_=duvar(k);let n=0;for(let u=-S_.W/2+.65;u<=S_.W/2-.65&&n<(rek?9:5);u+=1.05){if(!al(S_,u,.24,1,.48))continue;if(k==(F.k+1)%4){dolap(S_,u,.22,1,rek&&n%2);carp(S_,u,.22,1,.42,2)}else{raf(S_,u,.19,1);carp(S_,u,.19,1,.36,2)}n++}}
  if(rek&&D>=5){const S_=duvar((F.k+2)%4);if(al(S_,0,.75,2.2,1.5)){koltukBuyuk(S_,0,.4,2,0x5a3520);kt(S_,0,.3,1.15,1,.06,.5,0x5a3520);carp(S_,0,.4,2,.65,.85)}}
  const ren_=rek?0x6a2a2a:0x2f4d6a,bw=Math.min(3,W-3.4);
  if(D>=6&&bw>1)for(let z=Math.min(D-2.2,5),n=0;z<=D-2.2;z+=4.6,n++){if(n%2){for(const s of[-1,1]){const B=alt(F,0,z+s*1.1,s>0?Math.PI:0);if(al(B,0,0,2.1,.7)){koltukBuyuk(B,0,0,2,rek?0x5a3520:0x0b3a57,Math.PI);carp(B,0,0,2,.66,.85)}}if(al(F,0,z,1.1,.6)){kt(F,0,.34,z,1,.06,.55,AHS);kt(F,0,0,z,.5,.34,.3,KOYU)}continue}
    if(!al(F,0,z,bw+.4,2.2))continue;kt(F,0,.73,z,bw,.06,1,rek?0x5a3520:AHS);for(const a of[-bw/2+.3,bw/2-.3])kt(F,a,0,z,.1,.73,.6,KOYU);
    for(let x=-bw/2+.4;x<=bw/2-.3;x+=.75){sandalye(alt(F,x,z-.75,Math.PI),0,0,ren_);sandalye(F,x,z+.75,ren_)}carp(F,0,z,bw,1,.85)}
  islem(F,0,v+.9,rek?'Rektörlüğü ziyaret et':'Hocaya danış',()=>toast(rek?'"Gençler, başarılar dilerim. Kampüs sizin." ':'Hoca görüşme saatinde değil, kapıdaki programa bak.','n',3400),1.3);
  lambalar(F,W,D)}
function wc(F){const W=F.W,D=F.D;const ar=duvar(F.k);const cw=1,n=Math.floor((W-.2)/cw),der=Math.min(1.3,D-1.5);
  if(der>=.8)for(let i=0;i<n;i++){const u=-W/2+.1+cw*(i+.5);if(!al(ar,u,der/2,cw,der))continue;for(const s of[-cw/2,cw/2])kt(ar,u+s,.15,der/2,.04,1.9,der,0x9fb3bd);kt(ar,u,.15,der,cw-.1,1.9,.04,0x4a7d94);kt(ar,u+.3,1.05,der+.03,.07,.07,.03,MET);sl(ar,u,0,.4,.19,.4,0xfafafa);kt(ar,u,.4,.14,.4,.38,.17,0xfafafa);carp(ar,u,der/2,cw,der,2.1)}
  const S_=duvar((F.k+2)%4);for(let u=-S_.W/2+.6,i=0;u<=S_.W/2-.6&&i<7;u+=.8){if(!al(S_,u,.28,.75,.56))continue;kt(S_,u,.78,.23,.6,.12,.42,0xfafafa);kt(S_,u,.901,.24,.4,.004,.26,0xa8c0cc);sl(S_,u,.9,.08,.015,.18,MET);if(!disMi(S_,u)){kt(S_,u,1.2,.02,.62,.8,.02,0xcfe6ee,{isik:true});kt(S_,u,1.3,.035,.03,.5,.005,0xffffff,{isik:true})}carp(S_,u,.23,.6,.42,.92);i++}
  lambalar(F,W,D)}
// hol ve koridor ortakları
function panoKoy(w,i){const F=duvarYer(w,.14);if(!F)return;kt(F,0,.85,.03,w,1.3,.04,0x9b7a52);kt(F,0,.9,.055,w-.1,1.2,.01,0x2f5f50);
  const n=Math.floor((w-.1)/.55);for(let j=0;j<n;j++){const x=-(n-1)*.27+j*.54;rs(F,x,1.5+(j%2)*.07,.07,.46,.65,'afis'+((i+j)%6),{isik:false})}}
function yanginKoy(){const F=duvarYer(.8,.25);if(!F)return;kt(F,0,.7,.08,.62,.8,.16,0xb01f1a);rs(F,0,1.1,.163,.6,.78,'yangin',{isik:false});sl(F,.36,.45,.1,.07,.4,0xd8261e)}
function cikisKoy(){const F=duvarYer(.7,.1);if(F)pano(F,0,2.75,0,.6,.25,'cikis',0x0a5a2d)}
function bankKoy(F){kt(F,0,.43,.27,1.6,.06,.42,AHS);kt(F,0,.62,.08,1.6,.34,.05,AHS);for(const a of[-.7,.7])kt(F,a,0,.27,.07,.43,.4,KOYU);carp(F,0,.27,1.6,.45,.9);oturak(F,.3,.3,[.3,1],'Banka otur',0,Math.PI)}
// F yön düzeltmesi: oturakta karakter duvardan dışarı bakar
function supurgelik(){for(let k=0;k<4;k++){const F=duvar(k),adim=.5,n=Math.ceil(F.W/adim),a=F.W/n;let bas=null;for(let i=0;i<=n;i++){const u=-F.W/2+(i+.5)*a,p=dn(F,u,0),yok=i==n||!duvarVar(F,u)||R.kapilar.some(q=>Math.hypot(q.x-p[0],q.z-p[1])<.9)||R.bosluk.some(q=>p[0]>q[0]-.3&&p[0]<q[2]+.3&&p[1]>q[1]-.3&&p[1]<q[3]+.3);
  if(!yok){if(bas===null)bas=u-a/2}else if(bas!==null){const son=u-a/2;kt(F,(bas+son)/2,0,.012,son-bas,.11,.02,0x6c655c);bas=null}}}}
function koridor(F){supurgelik();const L=Math.max(F.W,F.D),dar=Math.min(F.W,F.D);
  if(dar>=1.5){for(let i=0;i<Math.max(1,L/16|0);i++){const B=duvarYer(1.8,dar>=2.1?.6:.5,[0,2,1,3],-1);if(B&&dar>=1.9){B.kat=F.kat;bankKoy(B)}}
    const O=duvarYer(1,.75,[2,0,3,1]);if(O&&dar>=2){O.kat=F.kat;otomatKoy(O)}}
  for(let i=0;i<Math.max(1,L/9|0);i++)panoKoy(1.75,i*3);yanginKoy();for(let i=0;i<Math.max(1,L/20|0);i++)cikisKoy();
  const S_=duvarYer(.7,.7);if(S_&&dar>=2.4){saksi(S_,0,.34);S_.kat=F.kat;carp(S_,0,.34,.4,.4,1)}
  // tavan lambaları koridor boyunca
  const Y=duvar(R.x1-R.x0>=R.z1-R.z0?0:3);lambalar(Y,Y.W,Y.D)}
function hol(F){supurgelik();const K=F.kat,zemin=R.o==anaHol;
  const genis=(w,d,s,b,p)=>{const B=duvarYer(w,d,s,b,p);if(B)B.kat=K;return B};
  if(zemin){
    // Atatürk köşesi
    const T=genis(3.6,1.4,[0,3,1,2])||genis(2.4,1.2,[0,3,1,2]);if(T){const dar=!bos(dort(T,0,.5,3.5,.1))&&false;
      kt(T,0,0,.45,.7,.12,.6,0x8d8a85);kt(T,0,.12,.45,.46,1.08,.4,0xe6e2da);kt(T,0,1.2,.45,.56,.06,.5,0x8d8a85);
      const B=0x8a6a3a;kt(T,0,1.26,.45,.44,.16,.24,B);kr(T,0,1.46,.45,.2,.13,.13,B);sl(T,0,1.5,.45,.06,.12,B);kr(T,0,1.72,.46,.115,.15,.13,B);kr(T,0,1.8,.43,.125,.085,.125,0x6e532c);kt(T,0,1.7,.575,.035,.07,.04,B);kt(T,0,1.64,.575,.09,.022,.02,0x5a4222);for(const a of[-.045,.045])kt(T,a,1.76,.575,.045,.015,.015,0x5a4222);
      rs(T,0,.75,.653,.34,.34,'muhur',{isik:false});pano(T,-1.05,1.65,0,.7,.99,'marsi',0xb8902f);pano(T,1.05,1.65,0,.7,.99,'hitabe',0xb8902f);pano(T,0,2.5,0,.9,.6,'bayrak',0xb8902f);
      bayrakDirek(T,-1.65,.4,2.4);saksi(T,1.65,.4);kt(T,0,.005,.7,2.4,.012,1.4,0x8e1f27);carp(T,0,.45,.75,.65,1.9)}
    // mühür
    const M=genis(2.2,.5,[0,1,3,2]);if(M){ek(DISK,M,0,1.9,.05,2,2,1,0xffffff,{uv:A.muhur,isik:true});ek(DISK,M,0,1.9,.03,2.1,2.1,1,0xc9a23f,{isik:true})}
    // danışma
    const D_=genis(3,2,[1,3,0,2]);if(D_){kt(D_,0,0,1.25,2.6,1.05,.5,0x0b3a57);kt(D_,0,1.05,1.27,2.72,.05,.62,BEYAZ);kt(D_,0,.14,1.505,2.6,.05,.01,0x22a34a,{isik:true});
      for(const s of[-1.28,1.28])kt(D_,s,0,.7,.08,1.05,.65,0x0b3a57);rs(D_,0,.62,1.51,1.6,.4,'danisma');kt(D_,0,.72,.9,2.4,.04,.4,AHS);ekran(D_,-.6,.76,.88,Math.PI,1);ekran(D_,.6,.76,.88,Math.PI,1);donerSandalye(D_,0,.45,Math.PI);
      pano(D_,0,2.2,0,1.5,.59,'yatay',0xd0d0cc);carp(D_,0,1,2.65,1.05,1.15);
      islem(D_,0,1.9,'Danışmaya selam ver',()=>{snd.coin();menu('Danışma',[{t:'"KOSTÜ\'ye hoş geldin! Nasıl yardımcı olabilirim?"'},{l:'Derslikler nerede?',f:()=>toast('D 101 ve sonrası üst katlarda, merdivenden çık.','n',3600)},{l:'Kantin nerede?',f:()=>toast('Tabelaları izle; çay 10 ₺.','n',3200)},{l:'Teşekkürler',f:()=>toast('İyi dersler!','n',2200)}])},2.2)}
    // turnikeler: ana girişin iç tarafında; girişi yoksa holün ortasında
    const gi=R.girisler[0];let B=null;if(gi){const d=[gi.z-R.z0,R.x1-gi.x,R.z1-gi.z,gi.x-R.x0],k=d.map(Math.abs),w=k.indexOf(Math.min(...k)),S_=duvar(w),c=Math.cos(S_.a),s=Math.sin(S_.a),u=(gi.x-S_.x)*c-(gi.z-S_.z)*s;B=alt(S_,u,Math.min(3.2,S_.D*.45))}
    if(B){B.kat=K;for(let n=4;n>=2;n--){const ad=1.3,top=(n-1)*ad+.24;if(!bos(dort(B,0,0,top,1.2)))continue;tut(dort(B,0,0,top,1.6));
        for(let i=0;i<n;i++){const x=(i-(n-1)/2)*ad;kt(B,x,0,0,.22,.98,1.05,0xb9bec4);kt(B,x,.98,0,.24,.04,1.1,SIYAH);kt(B,x,1.021,.3,.14,.006,.16,0x2ee66a,{isik:true});for(const s of[-1,1])if((i+s>=0&&i+s<n))kt(B,x+s*.24,.62,0,.26,.06,.06,MET);carp(B,x,0,.22,1.05,1.05)}break}}
    // dijital ekran, yön tabelası
    const E=genis(2.1,.2,[3,1,2,0]);if(E)pano(E,0,2,0,1.9,1.07,'duyuru',SIYAH);
    const Y=genis(1.4,.2,[3,1,0,2]);if(Y)pano(Y,0,1.7,0,1.2,.75,'yon',MET)}
  else{const E=genis(2,.2);if(E)pano(E,0,1.9,0,1.8,1.01,'duyuru',SIYAH);const Y=genis(1.4,.2);if(Y)pano(Y,0,1.7,0,1.2,.75,'yon',MET);const M=genis(1.6,.4);if(M)ek(DISK,M,0,1.85,.04,1.3,1.3,1,0xffffff,{uv:A.muhur,isik:true})}
  for(let i=0;i<2;i++){const B=genis(2.9,1.5,[2,3,1,0],0,true);if(!B)break;koltukBuyuk(B,0,.4,2.1,i?0x22734a:0x0b3a57,Math.PI);kt(B,0,.36,1.15,1,.05,.5,BEYAZ);kt(B,0,0,1.15,.08,.36,.08,MET);saksi(B,1.3,.35);carp(B,0,.4,2.1,.65,.85);oturak(B,-.4,.5,[-1.4,1.2],'Koltuğa otur',0,Math.PI)}
  panoKoy(2.3,0);panoKoy(1.75,3);yanginKoy();cikisKoy();for(let i=0;i<2;i++){const B=genis(.7,.7,[0,1,2,3],-1,true);if(B){saksi(B,0,.34,1.2);carp(B,0,.34,.45,.45,1)}}
  const Y_=duvar(R.x1-R.x0>=R.z1-R.z0?0:3);lambalar(Y_,Y_.W,Y_.D)}
/* ---------- kurulum ---------- */
const DOSE={derslik:['karo',0xffffff,2],lab:['karo',0xe8f0f2,2],beceri:['karo',0xdff0ea,2],hol:['mermer',0xffffff,2],koridor:['mermer',0xf2eee6,2],amfi:['karo',0xb09a80,2],kutuphane:[null,0x3b7fc4,2],kantin:['mermer',0xf0dcc0,2],ofis:['karo',0xc8a883,2],rektorluk:['karo',0xa87c58,2],wc:['karo',0xcfe0e6,1]};
const sayi=v=>Array.isArray(v)?v:[];
function rectler(l,y){return sayi(l).map(m=>{if(m.x0===undefined)return null;return[Math.min(m.x0,m.x1),Math.min(m.z0,m.z1),Math.max(m.x0,m.x1),Math.max(m.z0,m.z1),m]}).filter(Boolean)}
window.kostuIc=function(){
  const K=window.KOSTU||(typeof KOSTU!='undefined'?KOSTU:null);if(!K||!K.odalar||!K.odalar.length||window.KOSTUIC)return;const t0=performance.now();
  KUTU=new THREE.BoxGeometry(1,1,1).toNonIndexed();ALTSIZ=KUTU.clone();for(const n in ALTSIZ.attributes){const a=ALTSIZ.attributes[n],m=a.itemSize,v=[...a.array];v.splice(18*m,6*m);ALTSIZ.setAttribute(n,new THREE.Float32BufferAttribute(v,m))}SIL=new THREE.CylinderGeometry(.5,.5,1,6).toNonIndexed();CUBUK=new THREE.CylinderGeometry(.5,.5,1,3,1,true).toNonIndexed();KURE=new THREE.SphereGeometry(.5,7,5).toNonIndexed();DISK=new THREE.CircleGeometry(.5,40).toNonIndexed();DUZ=new THREE.PlaneGeometry(1,1).toNonIndexed();
  // oda numaraları
  const say={},etk=[],etNo=new Map(),ON={derslik:'D',lab:'Lab',beceri:'Beceri',amfi:'Amfi',kutuphane:'Kütüphane',kantin:'Kantin',ofis:'Ofis',wc:'WC',rektorluk:'Rektörlük'};
  for(const o of K.odalar){if(!ON[o.tur])continue;const n=say[o.tur+o.kat]=(say[o.tur+o.kat]||0)+1;let t=o.ad&&o.ad.length<=22?o.ad:o.tur=='derslik'?`D ${o.kat}${String(n).padStart(2,'0')}`:['wc','kantin','kutuphane','rektorluk'].includes(o.tur)?ON[o.tur]:`${ON[o.tur]} ${o.kat}${String(n).padStart(2,'0')}`;
    let i=etk.indexOf(t);if(i<0){i=etk.length;etk.push(t)}etNo.set(o,i)}
  const tex=atlasKur(etk),mat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true,toneMapped:false,alphaTest:.3});
  const katlar=[],mr=K.merdivenler,kapilar=K.odalar.filter(o=>o.kapi).map(o=>({x:o.kapi.x,z:o.kapi.z,kat:o.kat,o}));
  let bx0=1e9,bz0=1e9,bx1=-1e9,bz1=-1e9;dersNo=0;
  KP=K;anaHol=K.odalar.find(o=>o.tur=='hol'&&o.kat==0&&sayi(K.girisler).some(g=>g.x>o.x0-1&&g.x<o.x1+1&&g.z>o.z0-1.5&&g.z<o.z1+1.5))||K.odalar.find(o=>o.tur=='hol'&&o.kat==0);
  for(const o of K.odalar){const k=o.kat|0;G=katlar[k]||(katlar[k]=yeniG());OY=K.kat[k];
    R={o,x0:Math.min(o.x0,o.x1),x1:Math.max(o.x0,o.x1),z0:Math.min(o.z0,o.z1),z1:Math.max(o.z0,o.z1),dolu:[],kapilar:[],girisler:[],bosluk:[]};
    // komşu odayla arada duvar kalınlığından az pay varsa duvarın içine eşya girmesin
    for(const a of K.odalar){if(a==o||a.kat!=o.kat||a.tur=='hol'||a.tur=='koridor')continue;const zz=a.z0<R.z1-.5&&a.z1>R.z0+.5,xx=a.x0<R.x1-.5&&a.x1>R.x0+.5;let g;
      if(zz){g=a.x0-R.x1;if(g>-.05&&g<.19)R.x1-=.2-g;g=R.x0-a.x1;if(g>-.05&&g<.19)R.x0+=.2-g}
      if(xx){g=a.z0-R.z1;if(g>-.05&&g<.19)R.z1-=.2-g;g=R.z0-a.z1;if(g>-.05&&g<.19)R.z0+=.2-g}}
    bx0=Math.min(bx0,R.x0);bz0=Math.min(bz0,R.z0);bx1=Math.max(bx1,R.x1);bz1=Math.max(bz1,R.z1);
    // merdivenler: ayrılmış ve örtüsüz
    for(const r of rectler(mr)){if(kesisir(r,[R.x0,R.z0,R.x1,R.z1])){R.bosluk.push(r);tut([r[0]-1.1,r[1]-1.1,r[2]+1.1,r[3]+1.1])}}
    for(const m of sayi(mr))if(m.giris){const q=m.giris;if(yakin(q.x,q.z,.35))tut([q.x-1.7,q.z-1.2,q.x+1.7,q.z+1.2])}
    for(const q of kapilar)if(q.kat==k&&yakin(q.x,q.z,.35)){R.kapilar.push(q);tut([q.x-1.1,q.z-1.1,q.x+1.1,q.z+1.1])}
    if(k==0)for(const g of sayi(K.girisler))if(g.x!==undefined&&yakin(g.x,g.z,1)){R.girisler.push(g);R.kapilar.push(g);const w=(g.en||g.w||3)/2+.3;tut([g.x-w,g.z-1.8,g.x+w,g.z+1.8])}
    const d=DOSE[o.tur]||DOSE.koridor;LOS=o.tur=='amfi'?.72:1;
    ortu(.02,d[0],d[1],d[2]);LOS=1;ortu(3.3,'tavan',o.tur=='amfi'?0xb9b4ac:0xffffff,2.4,true);LOS=o.tur=='amfi'?.72:1;
    try{
      if(o.tur=='hol')hol(Object.assign(duvar(0),{kat:k}));
      else if(o.tur=='koridor')koridor(Object.assign(duvar(0),{kat:k}));
      else{const F=duvar(onSec(o.tur=='amfi'));if(o.tur!='amfi'&&o.tur!='wc'&&o.tur!='kutuphane')storlar();
        ({derslik,lab,beceri,amfi,kutuphane,kantin,wc,ofis:F=>ofis(F),rektorluk:F=>ofis(F,1)}[o.tur]||koridor)(F)}
    }catch(e){console.error('kostuIc',o.ad,o.tur,e)}
    LOS=1;
    // kapı yanında oda numarası (içte ve dışta)
    const kp=o.kapi;if(kp&&etNo.has(o)){const u=[Math.abs(kp.z-R.z0),Math.abs(kp.x-R.x1),Math.abs(kp.z-R.z1),Math.abs(kp.x-R.x0)],w=u.indexOf(Math.min(...u)),F=duvar(w),c=Math.cos(F.a),s=Math.sin(F.a),lu=(kp.x-F.x)*c-(kp.z-F.z)*s,yon=lu+1.15<F.W/2?1:-1;
      // dış yüz: duvarın öbür tarafı
      const D2=alt(F,lu+yon*.95,-(.2+2*IC),Math.PI);pano(D2,0,1.65,0,.54,.146,'et'+etNo.get(o),MET)}}
  const aglar=katlar.map((g,k)=>{if(!g)return null;const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));b.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));b.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));b.computeBoundingSphere();
    const m=new THREE.Mesh(b,mat);m.name='kostuic'+k;m.matrixAutoUpdate=false;m.visible=false;scene.add(m);return m});
  sar();
  const ucgen=katlar.reduce((a,g)=>a+(g?g.p.length/9:0),0);
  const guncelle=()=>{const dx=Math.max(bx0-pl.x,0,pl.x-bx1),dz=Math.max(bz0-pl.z,0,pl.z-bz1),yak=Math.hypot(dx,dz)<60;let k=0;for(let i=1;i<K.kat.length;i++)if(pl.y>K.kat[i]-.6)k=i;
    for(let i=0;i<aglar.length;i++)if(aglar[i])aglar[i].visible=yak&&Math.abs(i-k)<=1;
    if(kalkYeri&&!pl.sit){pl.x=kalkYeri.x;pl.z=kalkYeri.z;kalkYeri=null}};
  anim.push(guncelle);guncelle();
  window.KOSTUIC={aglar,ucgen,ms:Math.round(performance.now()-t0),carpisma:adet,atlasAlt:sy+sh};
};
})();
