// KOSTÜ çevresi mahallesi: Fika Kahve & Mutfak, dükkân vitrinleri, sokak eşyası.
// Her şey 240 m'lik karelerde malzeme başına tek ağa birleştirilir. Yalnız Kocaeli.
'use strict';
const MAH={x:-2600,z:7030,r:1500,fika:{x:-2534,z:7028},dukkan:[],uydurmaDukkan:[],kur:false,ms:0};

// insanlar için arayüz (mahalleKur doldurur). Bütün ry değerleri bakış yönüdür: (sin ry, cos ry), ry=0 → +z
var MAHALLE=null;

// gerçek işyeri noktaları (OpenStreetMap ve uydu görüntüsü): [ad, tür, x, z]
const MAH_GERCEK=[
  ['A101','market',-2142,6742],['BİM','market',-2171,6758],['Pastane','firin',-2165,6740],['Kasap','kasap',-2152,6741],
  ['Derya Deniz Eczanesi','eczane',-2348,6370],['Ceylan Eczanesi','eczane',-2287,6788],['Yeniköy Eczanesi','eczane',-2110,6742],['Âlâ Mekân','kitap',-2243,6763],
  ['Yeniköy Aile Sağlığı Merkezi','saglik',-2533,6320],['Bakkal','market',-2183,6087],['Büfe','market',-2536,6135],
  ['Yeniköy Kültür Merkezi ve Düğün Salonu','kultur',-2254,6763],['ŞOK','market',-1926,7418],['Pidem','doner',-1915,7005],['Derin Market','market',-1222,6518],
  ['Şeref Market','market',-2299,6827],['Yeniköy Yarı Olimpik Havuz','kultur',-2175,6888],['Kocaeli Hastanesi','saglik',-2420,7000]];
// uydurma yerel esnaf: ana caddeler boyunca [ad, tür, x, z]
const MAH_UYDURMA=[
  ['Yeniköy Simit Evi','firin',-2660,7102],['Kampüs Fotokopi','kirtasiye',-2618,7096],['Öğrenci Çay Ocağı','kafe',-2585,7090],['Ilıca Berber','berber',-2720,7110],
  ['Usta Döner','doner',-2492,7077],['Kolej Kırtasiye','kirtasiye',-2440,7075],['Körfez Telefon','telefon',-2396,7074],['Başiskele Emlak','emlak',-2781,7116],
  ['Güzel Fırın','firin',-2340,7032],['Kardeşler Manav','manav',-2302,7012],['Nur Tuhafiye','tuhafiye',-2262,7002],['Akasya Pastanesi','kafe',-2229,6996],
  ['Yıldız Kuaför','berber',-2190,6993],['Ege Nalbur','nalbur',-2140,6990],['Sahil Optik','telefon',-2095,6980],['Köşem Kuruyemiş','market',-2050,6984],
  ['Marmara Terzi','tuhafiye',-2075,6940],['Meydan Pide','doner',-2120,6880],['Sevgi Çiçekçilik','cicek',-2170,6808],['Vatan Büfe','market',-2225,6724],
  ['İskele Lokantası','doner',-2276,6655],['Lale Züccaciye','tuhafiye',-2334,6585],['Hasan Usta Berber','berber',-2420,6490],['Yeşil Vadi Manav','manav',-2495,6408],
  // kampüsün yanı: Ilıca Cd. ve Bizim Sk.
  ['Kampüs Tost Büfe','tost',-2572,7100],['Kampüs Öğrenci Yurdu','yurt',-2648,7112],['Nehir Kuaför','berber',-2525,7094],['Çiğ Köfteci Efe','cigkofte',-2466,7090],['Gonca Çiçekçilik','cicek',-2705,7095],
  ['Pedal Bisiklet','bisiklet',-2545,6985],['Bizim Fotokopi','kirtasiye',-2550,6958],['Pırıl Oto Yıkama','yikama',-2560,6915],['Yeni Nesil Kırtasiye','kirtasiye',-2600,6885],['Dostlar Büfe','tost',-2440,7095]];
// sokak tabelaları: [ad, x, z, sokağın sonraki noktası x, z]
const MAH_SOKAK=[['Ilıca Cd.',-2540,7082,-2492,7077],['Ilıca Cd.',-2671,7104,-2718,7110],['Bizim Sk.',-2541,7077,-2555,7022],['Bizim Sk.',-2562,6986,-2571,6940],
  ['Özel Sk.',-2585,7093,-2591,7154],['Beril Sk.',-2618,7100,-2620,7140],['Asmalı Yuvam Sk.',-2661,7098,-2663,7050],['Tebessüm Sk.',-2771,7110,-2773,7077],
  ['Kolej Cd.',-2361,7050,-2351,7039],['Gümüşlü Sk.',-2366,7045,-2384,6990],['Çınar Cd.',-2346,7079,-2334,7086],['Behram Sk.',-2243,6995,-2302,6848],
  ['Vatan Cd.',-2048,6964,-2063,6952],['Kültür Sk.',-2489,6784,-2383,6736],['Ardıç Sk.',-2692,7192,-2633,7196],['Adalet Sk.',-2777,7043,-2836,7037]];

// tür görünümü: [zemin, yazı, tente, yazı tipi]
const MAH_TUR={market:['#f4f1e8','#1f3d5c',0x2f5f8a,'800 {}px "Barlow Condensed",sans-serif'],firin:['#6d3d1f','#ffe7bd',0xa0522d,'700 {}px Georgia,serif'],
  kasap:['#f6f2ea','#8f1d1d',0x9a2b2b,'800 {}px Georgia,serif'],eczane:['#ffffff','#c8161d',0,'800 {}px "Barlow Condensed",sans-serif'],
  kafe:['#23312b','#f2e6c9',0x2f5a45,'italic 700 {}px Georgia,serif'],berber:['#14233f','#ffffff',0x8a2430,'800 {}px "Barlow Condensed",sans-serif'],
  kirtasiye:['#ffd54a','#222222',0x3b6fb5,'800 {}px "Barlow Condensed",sans-serif'],doner:['#b8261c','#fff3d0',0xc9481f,'900 {}px "Barlow Condensed",sans-serif'],
  telefon:['#101418','#5fe0ff',0,'700 {}px "Barlow Condensed",sans-serif'],emlak:['#e9e4d6','#1d4a3a',0,'700 {}px Georgia,serif'],
  manav:['#2e6b34','#fff7d6',0x3f8a3f,'800 {}px "Barlow Condensed",sans-serif'],tuhafiye:['#7a3e6b','#ffeef8',0x8e4f7e,'italic 700 {}px Georgia,serif'],
  nalbur:['#444a52','#ffcf4a',0x5b6470,'800 {}px "Barlow Condensed",sans-serif'],cicek:['#f3e3e8','#7a2f52',0xc96a8c,'italic 700 {}px Georgia,serif'],
  kitap:['#3a2a1e','#f0dcb0',0x6a4a30,'700 {}px Georgia,serif'],kultur:['#1c4f8f','#ffffff',0,'700 {}px "Barlow Condensed",sans-serif'],
  saglik:['#ffffff','#0b5a7a',0,'700 {}px "Barlow Condensed",sans-serif'],tost:['#f2b33a','#3a1d0a',0xd2691e,'900 {}px "Barlow Condensed",sans-serif'],
  yurt:['#274b7a','#ffffff',0,'700 {}px "Barlow Condensed",sans-serif'],cigkofte:['#8f1d16','#ffffff',0xb52a1c,'900 {}px "Barlow Condensed",sans-serif'],
  yikama:['#1877b8','#ffffff',0,'800 {}px "Barlow Condensed",sans-serif'],bisiklet:['#2e4a3a','#ffe27a',0x3d6b4f,'800 {}px "Barlow Condensed",sans-serif']};

(()=>{
const CH=240,FX=MAH.fika.x,FZ=MAH.fika.z,UI={value:.2},UD={value:.3};
const npcIc=[],npcDis=[];
let G=null,atlas=null,cc=null,cg=null,ax=2,ay=2,ah=0,kareler=new Map(),M={},rastgele=7;
const R=()=>(rastgele=(rastgele*16807)%2147483647)/2147483647;

/* ---------- atlas: bütün yazı ve resimler tek dokuda ---------- */
function yer(w,h,ciz){
  if(ax+w>2046){ax=2;ay+=ah+4;ah=0}
  if(ay+h>2046){MAH.tasma=(MAH.tasma||0)+1;return null}
  const x=ax,y=ay;ax+=w+4;ah=Math.max(ah,h);
  cg.save();cg.translate(x,y);cg.beginPath();cg.rect(0,0,w,h);cg.clip();ciz(cg,w,h);cg.restore();
  return[x/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048];
}
function yazi(g,t,x,y,en,boy,tip,renk){
  g.fillStyle=renk;g.textAlign='center';g.textBaseline='middle';g.font=tip.replace('{}',boy);
  const w=g.measureText(t).width;if(w>en){g.font=tip.replace('{}',Math.floor(boy*en/w))}
  g.fillText(t,x,y);
}
const tabelaR=new Map();
function tabelaResmi(ad,tur){
  const k=ad+'|'+tur;if(tabelaR.has(k))return tabelaR.get(k);
  const[bg,fg,,tip]=MAH_TUR[tur];
  const r=yer(397,64,g=>{const w=496,h=80;g.scale(.8,.8);g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);yazi(g,ad,w/2,h/2+3,w-36,50,tip,fg)});
  tabelaR.set(k,r);return r;
}
function vitrinResmi(tur){
  return yer(256,154,g=>{const w=320,h=192;g.scale(.8,.8);
    const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5d6f7a');gr.addColorStop(1,'#2b343b');g.fillStyle=gr;g.fillRect(0,0,w,h);
    const raf=(y,renk,bw,bh)=>{g.fillStyle='#c9b58c';g.fillRect(8,y,w-116,4);for(let x=12;x<w-124;x+=bw+4){g.fillStyle=renk[(R()*renk.length)|0];const k=bh*(.65+.35*R());g.fillRect(x,y-k,bw,k)}};
    const yuvarlak=(y,renk,r)=>{g.fillStyle='#9a7a50';g.fillRect(8,y+r,w-116,4);for(let x=16+r;x<w-116;x+=r*2+3){g.fillStyle=renk[(R()*renk.length)|0];g.beginPath();g.arc(x,y,r,0,7);g.fill()}};
    const P=['#d7473a','#e8a531','#3f8f5a','#3b74b8','#e9e2d0','#8c4aa0'];
    if(tur=='market'||tur=='tuhafiye'||tur=='nalbur')for(const y of[62,112,166])raf(y,tur=='nalbur'?['#8d949c','#c4492f','#e0b93c','#5a6169']:P,tur=='tuhafiye'?22:16,34);
    else if(tur=='eczane'||tur=='saglik')for(const y of[60,110,160])raf(y,['#ffffff','#dbe9f2','#cde8d5','#f1d4d4'],20,28);
    else if(tur=='firin'||tur=='kafe')for(const y of[50,100,150])yuvarlak(y,['#c98a3d','#e0a95a','#a86a2a','#d9b06a'],13);
    else if(tur=='manav'||tur=='cicek')for(const y of[60,110,160])yuvarlak(y,tur=='cicek'?['#e0527a','#f0c93a','#b55ad0','#ffffff','#4d8a3a']:['#d8352a','#f09a1f','#7cae35','#e8d23a','#6a3a7a'],12);
    else if(tur=='kitap'||tur=='kirtasiye')for(const y of[62,112,166])raf(y,P,8,40);
    else if(tur=='kasap'){g.fillStyle='#d8d8d8';g.fillRect(10,26,w-120,4);for(let x=24;x<w-130;x+=30){g.fillStyle='#9c3b34';g.fillRect(x,30,16,60+R()*24);g.fillStyle='#e9c8bc';g.fillRect(x+4,42,5,40)}raf(170,['#b5443c','#c96058'],26,26)}
    else if(tur=='berber'){for(const x of[50,140]){g.fillStyle='#cfe3ee';g.fillRect(x-30,30,60,80);g.strokeStyle='#d9c08a';g.lineWidth=5;g.strokeRect(x-30,30,60,80);g.fillStyle='#7a1f28';g.fillRect(x-24,130,48,30);g.fillRect(x-24,108,10,30)}}
    else if(tur=='doner'){g.fillStyle='#d9d4c8';g.fillRect(8,120,w-116,64);for(let i=0;i<40;i++){g.fillStyle=i%2?'#8a4b22':'#a8622c';g.fillRect(52-(i<20?i:40-i),24+i*2.3,34+2*(i<20?i:40-i),3)}g.fillStyle='#ff8a2a';g.fillRect(24,30,8,90);yazi(g,'DÖNER • AYRAN',150,60,110,26,'800 {}px sans-serif','#ffe9b0')}
    else if(tur=='telefon')for(let y=40;y<160;y+=56)for(let x=22;x<w-130;x+=34){g.fillStyle='#0c0f12';g.fillRect(x,y,22,42);g.fillStyle=P[(R()*6)|0];g.fillRect(x+2,y+4,18,32)}
    else if(tur=='emlak')for(let y=28;y<160;y+=50)for(let x=14;x<w-140;x+=62){g.fillStyle='#fff';g.fillRect(x,y,54,40);g.fillStyle='#7fa7c4';g.fillRect(x+4,y+4,46,18);g.fillStyle='#b55a3c';g.fillRect(x+14,y+12,24,10);g.fillStyle='#333';g.fillRect(x+6,y+27,40,3);g.fillRect(x+6,y+33,28,3)}
    else if(tur=='tost'){g.fillStyle='#d9d4c8';g.fillRect(8,118,w-116,66);for(let x=20;x<w-140;x+=52){g.fillStyle='#d99a45';g.fillRect(x,96,42,20);g.fillStyle='#f3cf5a';g.fillRect(x,104,42,4)}yazi(g,'TOST • AYRAN • ÇAY',106,52,190,26,'800 {}px sans-serif','#ffe9b0')}
    else if(tur=='cigkofte'){g.fillStyle='#d9d4c8';g.fillRect(8,118,w-116,66);for(let i=0;i<22;i++){g.fillStyle=i%3?'#a83a1c':'#5c9a3a';g.beginPath();g.arc(30+(i%11)*17,104-(i/11|0)*18,10,0,7);g.fill()}yazi(g,'ACILI • ACISIZ DÜRÜM',106,48,190,22,'800 {}px sans-serif','#ffe9b0')}
    else if(tur=='yikama'){g.fillStyle='#223038';g.fillRect(8,20,w-116,164);for(let x=30;x<w-130;x+=46){g.fillStyle='#3fa9e0';g.fillRect(x,20,12,80)}g.fillStyle='#c9ced2';g.fillRect(40,120,120,34);g.fillRect(70,98,60,26);g.fillStyle='#111';for(const x of[66,136]){g.beginPath();g.arc(x,156,14,0,7);g.fill()}g.fillStyle='#fff';for(let i=0;i<60;i++){g.beginPath();g.arc(30+R()*150,90+R()*60,2+R()*4,0,7);g.fill()}}
    else if(tur=='bisiklet'){g.strokeStyle='#e9e2d0';g.lineWidth=5;for(const[x,y]of[[50,70],[140,70],[50,140],[140,140]]){for(const a of[-24,24]){g.beginPath();g.arc(x+a,y,18,0,7);g.stroke()}g.beginPath();g.moveTo(x-24,y);g.lineTo(x-4,y-20);g.lineTo(x+14,y-20);g.lineTo(x+24,y);g.lineTo(x,y);g.closePath();g.stroke()}}
    else if(tur=='yurt'){for(const x of[20,80,140]){g.fillStyle='#f3e3b4';g.fillRect(x,40,46,70);g.fillStyle='#274b7a';g.fillRect(x+21,40,4,70)}yazi(g,'ODALAR • WİFİ • ETÜT',106,146,190,22,'800 {}px sans-serif','#fff')}
    else if(tur=='kultur'){for(let x=16;x<w-130;x+=46){g.fillStyle='#e8e2d0';g.fillRect(x,40,36,56);g.fillStyle=P[(R()*6)|0];g.fillRect(x+4,44,28,30)}raf(166,P,18,30)}
    // cam yansıması, doğrama ve kapı
    g.fillStyle='rgba(255,255,255,.10)';g.beginPath();g.moveTo(20,0);g.lineTo(110,0);g.lineTo(20,h);g.lineTo(-40,h);g.fill();
    g.fillStyle='#22262a';g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7);g.fillRect(0,0,7,h);g.fillRect(w-7,0,7,h);
    g.fillRect(w-106,0,8,h);g.fillStyle='#31424c';g.fillRect(w-94,14,80,h-20);g.strokeStyle='#d8dde0';g.lineWidth=4;g.strokeRect(w-96,12,84,h-18);g.fillStyle='#d8dde0';g.fillRect(w-88,96,6,28);
    yazi(g,'AÇIK',w-54,52,60,22,'800 {}px sans-serif','#ffd76a');
  });
}

/* ---------- parça listeleri ---------- */
const kare=(x,z,ozel)=>{const k=ozel||Math.floor(x/CH)+','+Math.floor(z/CH);let o=kareler.get(k);if(!o)kareler.set(k,o={v:[],a:[],g:[],l:[],c:[],x:0,z:0,ozel});return o};
// yerel çerçeve: +u vitrin boyunca, +v dışarı, ry=atan2(nx,nz)
function cerceve(X,Z,ry,y,ozel){
  const c=Math.cos(ry),s=Math.sin(ry),m=new THREE.Matrix4().makeRotationY(ry).setPosition(X,y,Z),K=kare(X,Z,ozel);
  const F={X,Z,ry,y,K,c,s,
    w:(u,v)=>[X+u*c+v*s,Z-u*s+v*c],
    tas(g,t){g.applyMatrix4(m);K[t].push(g)},
    ekle(l,t){for(const g of l)F.tas(g,t);l.length=0},
    b(w,h,d,u,yy,v,col,rx,ryy,rz,t='v'){const l=[];bx(l,w,h,d,u,yy,v,col,rx,ryy,rz);if(t=='d'){const q=l[0].attributes.uv;for(let i=0;i<q.count;i++)q.setX(i,2);t='v'}F.ekle(l,t)},
    s_(r,h,u,yy,v,col,rx,ryy,rz,t='v'){const l=[];cy(l,r,h,u,yy,v,col,rx,ryy,rz);F.ekle(l,t)},
    k(rx,ry_,rz,u,yy,v,col,t='v'){const l=[];sp(l,rx,ry_,rz,u,yy,v,col);F.ekle(l,t)},
    geo(ge,u,yy,v,col,rx,ryy,rz,sx=1,sy=1,sz=1,t='v'){const l=[];put(l,ge,u,yy,v,col,rx,ryy,rz,sx,sy,sz);F.ekle(l,t)},
    // atlas dörtgeni: yüzü +v yönüne bakar (don: yerel dönüş)
    resim(r,w,h,u,yy,v,don=0){if(!r)return;const ge=new THREE.PlaneGeometry(w,h),uv=ge.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)?r[2]:r[0],uv.getY(i)?r[3]:r[1]);const l=[];put(l,ge,u,yy,v,0xffffff,0,don,0);F.ekle(l,'a')},
    // çarpışma kutusu (yerel eksende)
    kutu(u,v,w,d,h,yy=0){const[x,z]=F.w(u,v);boxCollider(x,z,w,d,ry,y+yy,h)}
  };
  return F;
}
const bos=(x,z,p=0)=>!asfaltta(x,z,-p);// asfalttan p metre uzak mı

/* ---------- sokak eşyaları (yerel çerçevede) ---------- */
function masaTakimi(F,u,v,renk=0x2f4a3a,otur=true,npc){
  F.s_(.36,.04,u,.74,v,0x6f5236);F.s_(.035,.72,u,.37,v,0x26282a);F.s_(.22,.03,u,.02,v,0x26282a);
  for(const s of[-1,1]){const cu=u+s*.72;F.b(.42,.05,.42,cu,.45,v,renk);F.b(.05,.45,.42,cu+s*.2,.7,v,renk);for(const a of[-.18,.18])for(const b of[-.18,.18])F.b(.035,.45,.035,cu+a,.22,v+b,0x1f2123);
    const[x,z]=F.w(cu-s*.03,v),[tx,tz]=F.w(u,v),ry=Math.atan2(x-tx,z-tz);
    if(npc)npc.push({x,z,y:F.y,ry,yuk:.47});else if(otur){const p=new V3(x,F.y,z);it(new V3(x,F.y+1,z),'Masaya otur',()=>sit(p,ry),1.3)}}
  F.kutu(u,v,.6,.6,.8);
}
function semsiye(F,u,v,en=3.6){
  F.s_(.05,2.85,u,1.42,v,0x3a3c3e);F.b(.6,.08,.6,u,.05,v,0x2c2e30);
  const ge=new THREE.ConeGeometry(1,1,4,1,true);ge.rotateY(Math.PI/4);F.geo(ge,u,2.72,v,0xd49a26,0,0,0,en*.707,.75,en*.707);F.geo(ge,u,2.66,v,0x9c7020,0,0,0,en*.70,.70,en*.70);
  for(const s of[-1,1]){F.b(en,.2,.03,u,2.27,v+s*en/2,0xc98f20);F.b(.03,.2,en,u+s*en/2,2.27,v,0xc98f20)}
  for(let i=0;i<4;i++)F.b(.04,.04,en*.68,u,2.5,v,0x3a3c3e,0,Math.PI/4+i*Math.PI/2);
  F.kutu(u,v,.2,.2,2.5);
}
function isitici(F,u,v){F.s_(.24,.5,u,.25,v,0x8a9096);F.s_(.035,1.6,u,1.2,v,0xb8bec4);F.s_(.12,.3,u,1.95,v,0x55595e);F.geo(gCone,u,2.28,v,0xc4cace,0,0,0,.46,.18,.46);F.s_(.09,.16,u,1.95,v,0xffa040,0,0,0,'l');F.kutu(u,v,.45,.45,2.2)}
function koltuk(F,u,v,don){// beyaz ahşap bahçe koltuğu; don: yerelde baktığı yön
  const l=[],W=0xeeece4;for(let i=0;i<5;i++)bx(l,.11,.035,.62,-.26+i*.13,.34,0,W,-.12);for(let i=0;i<5;i++)bx(l,.11,.72,.035,-.26+i*.13,.68,-.36,W,-.35);
  for(const s of[-1,1]){bx(l,.12,.04,.72,s*.4,.54,.02,W);bx(l,.07,.54,.07,s*.4,.27,.3,W);bx(l,.06,.07,.7,s*.33,.24,-.08,W,-.22)}
  const m=new THREE.Matrix4().makeRotationY(don).setPosition(u,0,v);for(const g of l)g.applyMatrix4(m);F.ekle(l,'v');
  const[x,z]=F.w(u,v),ry=F.ry+don+Math.PI,p=new V3(x,F.y-.08,z);it(new V3(x,F.y+1,z),'Koltuğa otur',()=>sit(p,ry),1.3);F.kutu(u,v,.5,.5,.5);
}
function saksi(F,u,v,w=1.4,d=.42){
  F.b(w,.55,d,u,.28,v,0xe9e5da);F.b(w-.08,.04,d-.08,u,.56,v,0x4a3626);
  for(let i=0;i<Math.round(w*12);i++)F.geo(gCone,u+(R()-.5)*(w-.15),.78+R()*.1,v+(R()-.5)*(d-.14),[0x5d7a36,0x7b9446,0x8a9a5a,0x47662f][(R()*4)|0],(R()-.5)*.35,0,(R()-.5)*.35,.035,.4+R()*.35,.035);
  F.kutu(u,v,w,d,.8);
}
function ipIsik(F,a,b,sarkma=.35){// a,b: [u,y,v]
  const L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(3,Math.round(L/.6));let o=null;
  for(let i=0;i<=n;i++){const t=i/n,p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sarkma*4*t*(1-t),lerp(a[2],b[2],t)];F.geo(gCyl8,p[0],p[1]-.06,p[2],0xffd27a,0,0,0,.035,.07,.035,'l');
    if(o){const dx=p[0]-o[0],dy=p[1]-o[1],dz=p[2]-o[2],h=Math.hypot(dx,dz);yatik(F,.012,.012,Math.hypot(h,dy),(p[0]+o[0])/2,(p[1]+o[1])/2,(p[2]+o[2])/2,0x161616,-Math.atan2(dy,h),Math.atan2(dx,dz),'l')}o=p;
  }
}
// eğimli parça: önce kendi ekseninde yatır, sonra döndür
function yatik(F,w,h,d,u,y,v,col,rx,ry=0,t='v'){const ge=new THREE.BoxGeometry(w,h,d);ge.rotateX(rx);if(ry)ge.rotateY(ry);F.geo(ge,u,y,v,col,0,0,0,1,1,1,t)}
function bitki(F,u,v,boy=1){F.s_(.2,.4,u,.2,v,0xb5653c,0,0,0,'c');for(let i=0;i<14;i++){const a=i*2.4,r=.08+R()*.2;F.k(.14*boy,.2*boy,.06,u+Math.cos(a)*r,(.55+R()*.6)*boy+.1,v+Math.sin(a)*r,[0x3f6b34,0x517f3c,0x35592c][i%3],'c')}F.s_(.02,.7*boy,u,.6,v,0x55452f,0,0,0,'c')}

/* ---------- Fika Kahve & Mutfak ---------- */
function fikaKur(){
  let y=-1e9;for(let u=-10;u<=10;u+=5)for(let v=-5.5;v<=5.5;v+=5.5)y=Math.max(y,H(FX-v,FZ+u));y+=.05;MAH.taban=y;
  const F=cerceve(FX,FZ,-Math.PI/2,y,'f'),I=cerceve(FX,FZ,-Math.PI/2,y,'fi');
  const krem=0xe6dccb,ic=0xefe7d6,siyah=0x17181a,ahsap=0x9a6f46;
  F.b(20.2,1.6,11.2,0,-.8,0,0x8f8a80);
  // döşemeye basılabilsin (yokuşta zemin düz kalır); kapıya basamak
  {const o={x:FX,z:FZ,w:5.6,d:10.1,c:1,s:0,y:y+.03};for(let i=Math.floor((FX-6)/20);i<=Math.floor((FX+6)/20);i++)for(let j=Math.floor((FZ-11)/20);j<=Math.floor((FZ+11)/20);j++){const k=i*5000+j;(BAS.get(k)||BAS.set(k,[]).get(k)).push(o)}}
  const D=(u,v)=>{const[x,z]=F.w(u,v);return cerceve(x,z,F.ry,H(x,z)+.03,'f')};// bahçe eşyası kendi zemin kotunda
  const gy=(u,v)=>H(...F.w(u,v))-y;
  const ac=(u,v,p=1.1)=>bos(...F.w(u,v),p);
  const vm=(u,v0,v1)=>{for(let v=v0;v<=v1;v+=.25)if(!ac(u,v,1.7))return v-.25;return v1};// yola doğru en çok kaçıncı v
  F.b(2.4,.5,.8,1.1,gy(1.1,6.1)-.1,5.95,0xa9a49a);
  // zemin: tahta döşeme
  for(let i=0;i<22;i++)I.b(19.5,.02,.49,0,.015,-5.2+i*.495,[0xb08457,0xa47a4f,0xba8f60][i%3],0,0,0,'c');
  // ön duvar boşlukları: [u0,u1,alt,üst]
  const ON=[[-5.8,-1.2,.9,2.75],[.1,2.1,0,2.75],[2.6,9.5,.2,3.0]],YAN=[[-4.6,4.4,.2,2.9]],H0=4.2;
  function duvar(boy,bosluk,koy){
    let a=-boy/2;
    for(const[b0,b1,alt,ust]of bosluk){
      koy((a+b0)/2,b0-a,0,H0,true);if(alt>0)koy((b0+b1)/2,b1-b0,0,alt,false);koy((b0+b1)/2,b1-b0,ust,H0,false);
      // siyah ince doğrama ve cam
      if(ust>0){const n=Math.max(1,Math.round((b1-b0)/1.15)),w=(b1-b0)/n;koy.cerceve(b0,b1,alt,ust,n,w)}
      a=b1;
    }
    koy((a+boy/2)/2,boy/2-a,0,H0,true);
  }
  const onKoy=(u,w,a,b)=>{if(w<=.01)return;F.b(w,b-a,.24,u,(a+b)/2,5.38,krem,0,0,0,'d');I.b(w,b-a,.03,u,(a+b)/2,5.245,ic,0,0,0,'c')};
  onKoy.cerceve=(b0,b1,alt,ust,n,w)=>{
    const kapi=alt==0;
    for(let i=0;i<=n;i++)if(!kapi||i==0||i==n)F.b(.06,ust-alt,.1,b0+i*w,(alt+ust)/2,5.44,siyah);
    F.b(b1-b0,.07,.12,(b0+b1)/2,ust,5.44,siyah);F.b(b1-b0,.07,.12,(b0+b1)/2,alt+.03,5.44,siyah);
    if(!kapi){F.b(b1-b0,.045,.07,(b0+b1)/2,ust-.48,5.44,siyah);for(let i=0;i<n;i++)F.b(w-.06,ust-alt-.08,.01,b0+(i+.5)*w,(alt+ust)/2,5.42,0xbfd6e0,0,0,0,'g')}
    else{// açık duran iki cam kanat
      for(const s of[-1,1]){const h=s<0?b0:b1;F.b(.05,ust-.1,.85,h,ust/2,5.95,0xbfd6e0,0,0,0,'g');for(const q of[5.53,6.37])F.b(.07,ust-.05,.06,h,ust/2,q,siyah);F.b(.07,.08,.85,h,.06,5.95,siyah);F.b(.07,.08,.85,h,ust-.06,5.95,siyah);F.b(.09,.3,.04,h-s*.04,1.1,6.25,0xc9c9c9)}
    }
  };
  duvar(20,ON,onKoy);
  // güney yan duvar (terasa camlı) ve kör kuzey duvarı, arka duvar
  const guneyKoy=(q,w,a,b)=>{if(w<=.01)return;F.b(.24,b-a,w,9.88,(a+b)/2,q,krem,0,0,0,'d');I.b(.03,b-a,w,9.745,(a+b)/2,q,ic,0,0,0,'c')};
  guneyKoy.cerceve=(b0,b1,alt,ust,n,w)=>{for(let i=0;i<=n;i++)F.b(.1,ust-alt,.06,9.94,(alt+ust)/2,b0+i*w,siyah);for(const q of[alt+.03,ust-.48,ust])F.b(.12,.06,b1-b0,9.94,q,(b0+b1)/2,siyah);for(let i=0;i<n;i++)F.b(.01,ust-alt-.08,w-.06,9.92,(alt+ust)/2,b0+(i+.5)*w,0xbfd6e0,0,0,0,'g')};
  duvar(11,YAN,guneyKoy);
  F.b(.24,H0,11,-9.88,H0/2,0,krem,0,0,0,'d');I.b(.03,H0,10.5,-9.745,H0/2,0,ic,0,0,0,'c');
  F.b(20,H0,.24,0,H0/2,-5.38,krem,0,0,0,'d');I.b(19.5,H0,.03,0,H0/2,-5.245,ic,0,0,0,'c');
  // düz çatı, korkuluk duvarı, koyu denizlik, klima
  F.b(20,.15,11,0,H0-.1,0,0x8d8a83);I.b(19.5,.03,10.5,0,H0-.2,0,0xf2ece0,0,0,0,'c');
  for(const s of[-1,1]){F.b(20.28,.38,.28,0,H0+.18,s*5.38,krem,0,0,0,'d');F.b(20.34,.05,.34,0,H0+.38,s*5.38,0x6a6560);F.b(.28,.38,11,s*9.88,H0+.18,0,krem,0,0,0,'d');F.b(.34,.05,11.1,s*9.88,H0+.38,0,0x6a6560)}
  for(const u of[-6,-3.5])F.b(1.1,.6,.7,u,H0+.3,-3,0xcfd2d4);
  // çarpışma: kapı boşluğu dışında her yer
  F.kutu(-4.95,5.38,10.1,.26,H0);F.kutu(6.05,5.38,7.9,.26,H0);F.kutu(9.88,0,.26,11,H0);F.kutu(-9.88,0,.26,11,H0);F.kutu(0,-5.38,20,.26,H0);
  // siyah küçük tenteler
  for(const[u,w,yy]of[[-3.5,5,2.95],[1.1,2.4,2.95]]){yatik(F,w,.04,1.0,u,yy,5.92,0x1b1c1e,.34);F.b(w,.17,.03,u,yy-.24,6.39,0x1b1c1e);for(const s of[-1,1])F.b(.03,.03,1.0,u+s*(w/2-.08),yy-.2,5.95,siyah,-.25)}
  // beyaz ışıklı el yazısı "Fika" (ışıklı boru)
  const harf=(pts)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],p[1],0)),false,'centripetal'),ge=new THREE.TubeGeometry(c,pts.length*7,.058,6,false),m=new THREE.Matrix4().compose(new V3(5.4,2.98,5.57),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,.1)),new V3(.8,.74,1));
    const l=[];put(l,ge,0,0,0,0xffffff);for(const g of l)g.applyMatrix4(m);F.ekle(l,'l');put(l,ge,.06,-.07,-.045,0x574e46);for(const g of l)g.applyMatrix4(m);F.ekle(l,'v')};
  harf([[-1.5,1.55],[-1.15,1.75],[-.55,1.68],[-.05,1.85]]);harf([[-.75,1.68],[-.9,1.0],[-1.1,.35],[-1.4,.12],[-1.6,.3]]);harf([[-1.25,.98],[-.9,1.08],[-.5,1.05]]);// F
  harf([[-.35,.85],[-.45,.45],[-.38,.2],[-.18,.3],[-.02,.55]]);harf([[-.24,1.18],[-.22,1.25]]);// i
  harf([[-.02,.55],[.3,1.15],[.5,1.7],[.38,1.9],[.24,1.6],[.18,.9],[.14,.2],[.2,.55],[.42,.86],[.62,.82],[.5,.58],[.28,.52],[.5,.38],[.64,.2],[.85,.42]]);// k
  harf([[1.38,.78],[1.15,.88],[.95,.62],[.92,.3],[1.08,.2],[1.28,.42],[1.38,.84],[1.34,.4],[1.42,.2],[1.62,.3],[1.85,.55]]);// a
  // soluk yeşil harita ve yaprak deseni
  const mural=yer(384,300,(g,w,h)=>{g.strokeStyle=g.fillStyle='#7f9c7a';g.lineWidth=3;g.lineCap='round';
    for(const[x,yy,r]of[[70,70,34],[104,96,22],[92,150,20],[108,188,13],[200,72,24],[214,130,30],[226,176,16],[262,66,40],[300,90,30],[318,200,18]])for(let i=0;i<r*4;i++){const a=R()*TAU,q=Math.sqrt(R());g.globalAlpha=.85;g.beginPath();g.arc(x+Math.cos(a)*r*q*1.15,yy+Math.sin(a)*r*q*.85,2.6,0,7);g.fill()}
    g.globalAlpha=1;for(const[x0,yy0,dx]of[[30,298,40],[360,298,-55],[190,298,8]]){g.beginPath();g.moveTo(x0,yy0);g.quadraticCurveTo(x0+dx*.2,yy0-80,x0+dx,yy0-130);g.stroke();for(let i=1;i<7;i++){const t=i/7,x=x0+dx*t*t,yy=yy0-130*t;for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*15,yy-6,17,6,-s*.6,0,7);g.stroke()}}}});
  F.resim(mural,3.6,2.8,-8,1.75,5.515);
  // duvar apliği ve menü levhası
  for(const u of[-9.3,-6.4,2.35,9.7]){F.b(.14,.22,.1,u,2.75,5.55,siyah);F.b(.1,.06,.08,u,2.61,5.56,0xffd9a0,0,0,0,'l')}
  const levha=yer(192,256,(g,w,h)=>{g.fillStyle='#1d211f';g.fillRect(0,0,w,h);yazi(g,'Fika',w/2,34,w-20,44,'italic 700 {}px Georgia,serif','#fff');yazi(g,'KAHVE & MUTFAK',w/2,68,w-20,20,'700 {}px sans-serif','#e8d9ae');
    ['Flat white','Filtre kahve','Latte','Çay','Kruvasan','Kahvaltı','San Sebastian'].forEach((s,i)=>yazi(g,s,w/2,102+i*22,w-24,18,'500 {}px sans-serif','#eee'))});
  F.b(.72,.98,.05,-.55,1.35,5.53,0x6b4a2e);F.resim(levha,.64,.9,-.55,1.35,5.565);

  /* --- iç mekân --- */
  // tezgâh: arka duvarın önünde
  I.b(7.2,1.02,.7,-5.6,.51,-2.9,0x5c4330,0,0,0,'c');for(let i=0;i<36;i++)I.b(.1,.96,.03,-9.1+i*.2,.5,-2.535,0x8a6440,0,0,0,'c');I.b(7.35,.06,.85,-5.6,1.06,-2.9,0xd8d2c4,0,0,0,'c');F.kutu(-5.6,-2.9,7.3,.8,1.1);
  // espresso makinesi, değirmen, bardaklar
  I.b(1.0,.42,.5,-7.9,1.33,-2.95,0xc9ced2,0,0,0,'c');I.b(1.04,.08,.54,-7.9,1.58,-2.95,0x222426,0,0,0,'c');for(const s of[-.25,.25]){I.s_(.05,.1,-7.9+s,1.26,-2.66,0x55595e,0,0,0,'c');I.s_(.045,.09,-7.9+s,1.14,-2.64,0xffffff,0,0,0,'c')}
  I.b(.22,.34,.22,-8.75,1.26,-2.95,0x222426,0,0,0,'c');I.geo(gCone,-8.75,1.58,-2.95,0x7a5a3a,Math.PI,0,0,.15,.28,.15,'c');
  for(let i=0;i<6;i++)I.s_(.045,.1,-7.2+i*.13,1.65+(i%2)*.005,-2.95,0xf4f1ea,0,0,0,'c');
  // kruvasan vitrini
  I.b(1.7,.06,.6,-4.2,1.12,-2.88,0x6a4a30,0,0,0,'c');for(const yy of[1.17,1.38])for(let i=0;i<6;i++){const u=-4.9+i*.28;I.k(.11,.055,.07,u,yy,-2.88,0xd28a35,'c');I.k(.05,.045,.09,u,yy+.012,-2.88,0xe3a24a,'c')}
  I.b(1.7,.015,.55,-4.2,1.33,-2.88,0xdfe8ec,0,0,0,'c');F.b(1.72,.5,.62,-4.2,1.35,-2.88,0xd8eef6,0,0,0,'g');
  // kasa
  I.b(.4,.06,.3,-2.6,1.12,-2.9,0x1c1e20,0,0,0,'c');I.b(.36,.26,.03,-2.6,1.3,-3.0,0x2a2e33,-.25,0,0,'c');
  // arka raflar, kavanozlar, menü panosu
  for(const yy of[1.5,2.0])I.b(4.4,.05,.3,-6.9,yy,-5.05,ahsap,0,0,0,'c');for(let i=0;i<22;i++)for(const yy of[1.5,2.0])I.s_(.07,.18+R()*.14,-9+i*.2,yy+.14,-5.05,[0x8a5a32,0xd9c7a0,0x3f5a46,0xe8e4da,0x6a2f22][(R()*5)|0],0,0,0,'c');
  I.b(6.6,.9,.55,-6,.45,-4.9,0x4a3628,0,0,0,'c');F.kutu(-6,-4.9,6.6,.55,.9);
  const menuR=yer(448,224,(g,w,h)=>{g.fillStyle='#1e2421';g.fillRect(0,0,w,h);g.strokeStyle='#b99a6a';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);yazi(g,'Fika  Kahve & Mutfak',w/2,30,w-40,30,'italic 700 {}px Georgia,serif','#fff');
    [['Flat white','140'],['Latte','140'],['Filtre kahve','110'],['Çay','40'],['Kruvasan','120']].forEach(([a,f],i)=>{g.textAlign='left';g.fillStyle='#f1ead6';g.font='500 24px sans-serif';g.fillText(a,40,74+i*30);g.textAlign='right';g.fillText(f+' ₺',w-40,74+i*30)})});
  I.resim(menuR,2.9,1.45,-3,2.45,-5.2);
  // orta ve yan masalar
  const ahsapMasa=(u,v,no)=>{I.b(1.0,.06,.8,u,.75,v,ahsap,0,0,0,'c');for(const a of[-.42,.42])for(const b of[-.32,.32])I.b(.05,.73,.05,u+a,.37,v+b,0x222426,0,0,0,'c');I.s_(.05,.09,u+.2,.83,v,0xf2efe8,0,0,0,'c');
    for(const s of[-1,1]){const cu=u+s*.8;I.b(.42,.05,.42,cu,.45,v,0xc09060,0,0,0,'c');I.b(.05,.5,.4,cu+s*.2,.72,v,0x8a6440,0,0,0,'c');for(const a of[-.17,.17])for(const b of[-.17,.17])I.b(.035,.45,.035,cu+a,.22,v+b,0x222426,0,0,0,'c');
      const[x,z]=F.w(cu-s*.03,v),[tx,tz]=F.w(u,v),ry=Math.atan2(x-tx,z-tz);
      if(s<0||no==0)npcIc.push({x,z,y:y+.025,ry,yuk:.45});else{const p=new V3(x,y,z);it(new V3(x,y+1,z),'Masaya otur',()=>sit(p,ry),1.2)}}
    F.kutu(u,v,.9,.75,.8)};
  for(const[u,v,i]of[[4.3,2.6],[7.6,2.6],[4.3,-.6],[7.6,-.6],[-7.2,2.4],[-3.6,2.4],[3.2,-3.6]].map((q,i)=>[...q,i]))ahsapMasa(u,v,i);
  // pencere kenarı sedir, duvar sanatı, halı
  I.b(3.2,.42,.7,7,.21,-4.85,0x4f6a52,0,0,0,'c');I.b(3.2,.6,.18,7,.72,-5.13,0x5d7a60,0,0,0,'c');F.kutu(7,-4.85,3.2,.7,.5);
  for(const[u,c]of[[1.4,0xc98a4a],[2.6,0x6f8c7a],[3.8,0xd9c9a4]]){I.b(.8,1.0,.04,u,2.2,-5.2,0x2a2622,0,0,0,'c');I.b(.66,.86,.02,u,2.2,-5.17,c,0,0,0,'c')}
  for(const[u,v,b]of[[-9.2,4.6,1.3],[9.2,4.7,1.1],[9.2,-4.4,1.4],[2.4,4.7,.9],[-.9,-4.8,1.2],[-9.2,-1.2,1]]){bitki(I,u,v,b);F.kutu(u,v,.4,.4,1)}
  // yılbaşı ağacı
  I.s_(.16,.3,-9,.15,1,0x8a3a2a,0,0,0,'c');for(let i=0;i<4;i++)I.geo(gCone,-9,.65+i*.38,1,0x2f5a34,0,0,0,.62-i*.12,.62,.62-i*.12,'c');for(let i=0;i<30;i++){const t=R(),a=R()*TAU,r=.55*(1-t)+.05;I.k(.035,.035,.035,-9+Math.cos(a)*r,.55+t*1.35,1+Math.sin(a)*r,[0xff4a3a,0xffd24a,0x6ad0ff,0xffffff][i%4],'l')}
  // sarkıt lambalar ve tavan spotları
  for(const[u,v]of[[-8,-2.9],[-6,-2.9],[-4,-2.9],[4.3,2.6],[7.6,2.6],[4.3,-.6],[7.6,-.6],[-7.2,2.4],[-3.6,2.4]]){I.b(.012,1.25,.012,u,3.37,v,siyah,0,0,0,'c');I.geo(gCone,u,2.68,v,0x1e1f21,0,0,0,.24,.22,.24,'c');I.k(.09,.07,.09,u,2.56,v,0xffe2a8,'l')}
  for(let u=-7.5;u<=8;u+=3.9)I.b(.5,.02,.5,u,3.96,.8,0xfff1d0,0,0,0,'l');

  // alışveriş
  const al=(u,ad,fi,soz)=>{const[x,z]=F.w(u,-2.3);it(new V3(x,y+1.15,z),`${ad} al (${fi} ₺)`,()=>{if(S.money<fi){toast('Paran yetmiyor.');return}S.money-=fi;snd.coin();save();toast(`${soz} (−${fi} ₺)`,'n',3600)},2)};
  al(-7.9,'Flat white',140,'Flat white geldi, üstünde kalp deseni.');al(-6.4,'Filtre kahve',110,'Filtre kahve taze demlenmiş, kokusu mis.');al(-4.2,'Kruvasan',120,'Tereyağlı kruvasan, dışı çıtır.');al(-2.6,'Çay',40,'İnce belli çay. Afiyet olsun!');
  it(new V3(...((p)=>[p[0],y+1.5,p[1]])(F.w(1.1,6.6))),'Fika Kahve & Mutfak\'a bak',()=>toast('Fika Kahve & Mutfak. Ders arası kahvesi buradan.'),1.6,()=>S.t>=7&&S.t<23);

  /* --- teras ve bahçe --- */
  // beton teras ve çakıl bahçe: araziye serili (asfalta taşmaz)
  const dose=(u0,u1,v0,v1,renkler,kalk)=>{for(let u=u0;u<u1-.01;u+=2){const w=Math.min(2,u1-u),s0=vm(u,v0,v1),s1=vm(u+w,v0,v1);if(Math.max(s0,s1)-v0<.2)continue;
      for(let v=v0;v<Math.max(s0,s1)-.01;v+=2){// dört köşe: yol tarafında kırpılır
        const k=[[u,Math.max(v0,Math.min(v,s0))],[u+w,Math.max(v0,Math.min(v,s1))],[u,Math.max(v0,Math.min(v+2,s0))],[u+w,Math.max(v0,Math.min(v+2,s1))]].map(([a,b])=>{const[x,z]=F.w(a,b);return[x,H(x,z)+kalk,z]});
        F.K.v.push(serit(k,renkler[(R()*renkler.length)|0]));
        if(renkler.length>2)for(let i=0;i<8;i++){const a=u+R()*w,b=v+R()*2;if(b>Math.min(s0,s1)-.1)continue;F.b(.08,.03,.065,a,gy(a,b)+kalk+.012,b,[0x837b6a,0xd8d2c2,0x968a72][i%3],0,R()*3)}}}};
  dose(-10,10,5.5,8.5,[0xb9b2a6,0xb3ac9f],.06);
  dose(-10,10,8.5,13.5,[0xb2a78f,0xaca189,0xb7ad96],.04);dose(10,27,-6,14,[0xb2a78f,0xaca189,0xb7ad96],.04);
  // şemsiyeler, masalar, ısıtıcılar
  for(const[u,v]of[[6.2,10.4],[13.5,8.6],[18.5,3.6],[13.8,1.6],[22.5,8.8]]){if(ac(u,v,2.6))semsiye(D(u,v),0,0);for(const[a,b,c,n]of[[-.95,.75,0x2f5a45],[.95,-.8,0x222426],[.9,1.35,0x2f5a45,npcDis]])if(ac(u+a,v+b,2.8))masaTakimi(D(u+a,v+b),0,0,c,true,n)}
  for(const[u,v,c,n]of[[-3.4,7.5,0x222426,npcDis],[-6.4,7.5,0x2f5a45],[4.6,7.3,0x222426,npcDis]])if(ac(u,v,2.8))masaTakimi(D(u,v),0,0,c,true,n);
  for(const[u,v]of[[3.4,11.6],[16.2,6],[20.6,6.2],[-1.6,8.0]])isitici(D(u,v),0,0);
  koltuk(D(-8.4,10.2),0,0,Math.PI*.78);koltuk(D(-6.4,11.2),0,0,-Math.PI*.8);koltuk(D(-5.6,9.3),0,0,-Math.PI*.35);{const S_=D(-7,10.2);S_.s_(.38,.06,0,.4,0,0xeeece4);S_.s_(.05,.4,0,.2,0,0xeeece4)}
  // ateş çukuru
  {const A=D(.2,11.2);A.s_(.55,.28,0,.16,0,0x222325);A.s_(.44,.02,0,.31,0,0x3a2418);for(let i=0;i<4;i++)A.s_(.06,.7,0,.36,0,0x5a3a22,Math.PI/2,i*.8,0);
  for(let i=0;i<7;i++)A.geo(gCone,(R()-.5)*.35,.5+R()*.08,(R()-.5)*.35,i%2?0xff7a1a:0xffb52a,0,0,0,.08,.22+R()*.2,.08,'l');A.kutu(0,0,1,1,.5)}
  for(const[u,a]of[[-1.3,Math.PI/2+.2],[1.7,-Math.PI/2-.2]])koltuk(D(u,11.4),0,0,a);
  // uzun saksılar
  for(const[u,v,w]of[[-9.1,6.3,1.6],[-7,6.1,1.4],[9,6.4,1.6],[8.2,12.6,2],[11.5,12.9,2],[15.5,12.9,2],[19.5,12.9,2],[23.5,12.9,2],[25.6,2,1.4],[25.6,6,1.4]])if(ac(u,v,2.6))saksi(D(u,v),0,0,w);
  // alçak beyaz çit (girişler açık); yol tarafında kaldırımın kıyısını izler
  const cit=(a,b)=>{const[x0,z0]=F.w(...a),[x1,z1]=F.w(...b),L=Math.hypot(x1-x0,z1-z0);if(L<.3)return;const ry=Math.atan2(-(z1-z0),x1-x0),n=Math.max(1,Math.round(L/.28)),m=cerceve(x0,z0,ry,0,'f');
    for(let i=0;i<=n;i++){const u=L*i/n,[x,z]=m.w(u,0);m.b(.07,.75,.03,u,H(x,z)+.37,0,0xf0eee6)}
    for(const q of[.22,.55])m.b(L,.06,.035,L/2,H(...m.w(L/2,0))+q,0,0xf0eee6,0,0,Math.atan2(H(x1,z1)-H(x0,z0),L));
    boxCollider((x0+x1)/2,(z0+z1)/2,L+.08,.1,ry,H((x0+x1)/2,(z0+z1)/2),.8)};
  const yolKiyisi=(u0,u1)=>{let o=null;for(let u=u0;;u=Math.min(u1,u+1.5)){const p=[u,vm(u,-6,13.8)];if(o)cit(o,p);o=p;if(u>=u1)break}return o};
  yolKiyisi(-10.5,-3);yolKiyisi(2.6,12.6);const son=yolKiyisi(15.4,27);if(son[1]>-5)cit(son,[27,-6]);cit([-10.5,vm(-10.5,-6,13.8)],[-10.5,6]);
  // ip ışıkları
  const direk=[[-10.3,13.6],[-1,13.6],[8.6,13.6],[18,13.6],[26.8,13.6],[26.8,2],[26.8,-5.8]].map(([u,v])=>[u,Math.min(v,vm(u,-6,13.8)-.15)]);for(const[u,v]of direk){const h=gy(u,v);F.s_(.045,3.1-h,u,(3.1+h)/2,v,0x2b2d2f);F.kutu(u,v,.12,.12,3,h)}
  for(let i=1;i<direk.length;i++)ipIsik(F,[direk[i-1][0],3.05,direk[i-1][1]],[direk[i][0],3.05,direk[i][1]]);
  for(const[a,b]of[[direk[0],[-9.9,5.6]],[direk[1],[-1,5.6]],[direk[2],[9.8,5.6]],[direk[3],[10,5.4]],[direk[5],[10,-1]]])ipIsik(F,[a[0],3.05,a[1]],[b[0],3.4,b[1]],.25);
  // yol kenarında yaslanan yazı tahtası ve ince ağaç
  const tahta=yer(160,224,(g,w,h)=>{g.fillStyle='#202422';g.fillRect(0,0,w,h);yazi(g,'Fika',w/2,40,w-16,52,'italic 700 {}px Georgia,serif','#fff');yazi(g,'kahve & mutfak',w/2,80,w-16,20,'500 {}px sans-serif','#e8d9ae');yazi(g,'taze kruvasan',w/2,140,w-16,22,'italic 500 {}px Georgia,serif','#fff');yazi(g,'her sabah 08:00',w/2,176,w-16,18,'500 {}px sans-serif','#ddd')});
  {const T=D(2.9,13.2);T.b(.72,1.0,.08,0,.52,0,0x7a5636);T.resim(tahta,.62,.88,0,.55,.045)}
  {const A=D(-2.4,12.6);A.s_(.07,2.6,0,1.3,0,0x6b5642);for(let i=0;i<260;i++){const a=R()*TAU,yy=R(),r=Math.sqrt(R())*.95*(1-Math.abs(yy-.5));A.geo(gCyl8,Math.cos(a)*r,2.2+yy*1.9,Math.sin(a)*r,[0x4e6b33,0x66803c,0x3e5a2c][i%3],(R()-.5)*1.6,R()*3,(R()-.5)*1.6,.1,.012,.07)}for(let i=0;i<6;i++){const a=i*1.05;yatik(A,.03,1.2,.03,Math.cos(a)*.22,2.7,Math.sin(a)*.22,0x6b5642,Math.sin(a)*.55,0)}A.kutu(0,0,.2,.2,2.6)}
  // Fika'nın içine giren ağaç ve çimen olmasın
  const ic_=(x,z)=>x>FX-16&&x<FX+8&&z>FZ-12&&z<FZ+28;
  for(const[k,l]of tGrid)for(let i=l.length-1;i>=0;i--)if(ic_(l[i].x,l[i].z))l.splice(i,1);
  noGrass.push([FX-16,FX+8,FZ-12,FZ+28]);for(const L of CIM)L.gx=1e9;
}

// dört köşeli serili parça: köşeler [x,y,z] (0-1 başlangıç, 2-3 bitiş kenarı), yüzü yukarı
function serit(k,renk){
  const[a,b,c,d]=k,ustte=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0,ix=ustte?[0,1,2,2,1,3]:[0,2,1,2,3,1];
  const g=new THREE.BufferGeometry(),p=new Float32Array(18),n=new Float32Array(18),r=new Float32Array(18),C_=cA.set(renk);
  ix.forEach((q,i)=>{p.set(k[q],i*3);n[i*3+1]=1;r.set([C_.r,C_.g,C_.b],i*3)});
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(r,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(12),2));
  return g;
}
// Bizim Sk.: kampüs kapısı ile Fika arasında iki yanda kaldırım ve yaya geçidi
function gecitKur(){
  const HAT=[[-2563,6984],[-2554.7,7024],[-2540,7081]],eksen=z=>{const i=z<HAT[1][1]?0:1,[x0,z0]=HAT[i],[x1,z1]=HAT[i+1];return x0+(x1-x0)*(z-z0)/(z1-z0)};
  const kiyi=(z,yon)=>{const x=eksen(z);if(!asfaltta(x,z))return null;for(let d=.2;d<9;d+=.1)if(!asfaltta(x+yon*d,z))return x+yon*d;return null};
  const K=kare(-2550,7040,'f'),y=(x,z,h)=>[x,groundT(x,z)+h,z];
  for(const yon of[1,-1]){let o=null;for(let z=7006;z<=7068;z+=1.5){const x=kiyi(z,yon);if(x===null){o=null;continue}
      if(o){const[x0,z0]=o,alcak=Math.abs(z-7042)<2.4?.035:.09;K.v.push(serit([y(x0,z0,alcak),y(x0+yon*.16,z0,alcak+.01),y(x,z,alcak),y(x+yon*.16,z,alcak+.01)],0xd6d1c4),serit([y(x0+yon*.16,z0,alcak),y(x0+yon*1.6,z0,alcak),y(x+yon*.16,z,alcak),y(x+yon*1.6,z,alcak)],Math.round(z)%3?0xa8a196:0x9e978c))}o=[x,z]}}
  const a=kiyi(7042,-1),b=kiyi(7042,1);if(a===null||b===null)return;
  const m=(eksen(7043)-eksen(7041))/2;// yol eğimi
  for(let x=a+.25;x<b-.4;x+=.95){const q=(x_,dz)=>y(x_+m*dz,7042+dz,.05);K.v.push(serit([q(x,-1.5),q(x+.5,-1.5),q(x,1.5),q(x+.5,1.5)],0xf2efe6))}
  MAH.gecit=[a,b];
}

/* ---------- villaların yola bakan bahçe çiti, kapısı ve posta kutusu (ucuz kopya, çarpışmasız) ---------- */
function bahceKur(){
  const birim=(l)=>{const g=merge(l);g.computeBoundingSphere();return g},cit=[],kapi=[];
  {const l=[];for(const h of[.3,.72])bx(l,2,.05,.04,0,h,0,0xe8e4da);for(const u of[-.75,0,.75])bx(l,.09,.9,.03,u,.45,0,0xe8e4da);cit.push(birim(l))}
  {const l=[];for(const u of[-.68,.68])bx(l,.14,1.25,.14,u,.62,0,0x8a857c);bx(l,1.22,.08,.05,0,.95,0,0x2c2e30);bx(l,1.22,.08,.05,0,.25,0,0x2c2e30);for(let i=0;i<5;i++)bx(l,.05,.85,.04,-.48+i*.24,.6,0,0x2c2e30);
    bx(l,.05,1,.05,1.05,.5,.05,0x3a3d40);bx(l,.34,.24,.2,1.05,1.08,.05,0xb5342a);bx(l,.36,.04,.22,1.05,1.22,.05,0x7c231c);kapi.push(birim(l))}
  const up=new V3(0,1,0),tum=[[],[]],ekle=(x,z,ry,sx,tip)=>tum[tip].push({x,z,m:new THREE.Matrix4().compose(new V3(x,H(x,z),z),new THREE.Quaternion().setFromAxisAngle(up,ry),new V3(sx,1,1))});
  let say=0;
  for(const o of[...kutular.values()].flat()){
    if(o.h<3||o.h>11.5||o.w<3||o.w>11||o.d<3||o.d>11||Math.hypot(o.x-MAH.x,o.z-MAH.z)>420)continue;
    let f=null;// en yakın yola bakan yüz
    for(const[nx,nz,yari,boy]of[[o.c,-o.s,o.w,o.d],[-o.c,o.s,o.w,o.d],[o.s,o.c,o.d,o.w],[-o.s,-o.c,o.d,o.w]]){
      for(let d=3;d<=16;d+=.5){const X=o.x+nx*(yari+d),Z=o.z+nz*(yari+d);if(asfaltta(X,Z)){if(!f||d<f.d)f={nx,nz,yari,boy,d};break}}}
    if(!f)continue;const u0=Math.min(f.d-1.2,3.2),cx=o.x+f.nx*(f.yari+u0),cz=o.z+f.nz*(f.yari+u0),ry=Math.atan2(f.nx,f.nz),tx=f.nz,tz=-f.nx,L=f.boy*2+1.6;
    if(x_dolu(cx,cz))continue;say++;
    ekle(cx,cz,ry,1,1);
    for(const s of[-1,1]){const bas=s<0?.75:1.3,boy=L/2-bas;if(boy<.8)continue;const n=Math.max(1,Math.round(boy/2.2));
      for(let i=0;i<n;i++){const t=s*(bas+(i+.5)*boy/n),X=cx+tx*t,Z=cz+tz*t;if(asfaltta(X,Z,-1)||insideB(X,Z,H(X,Z)+.5))continue;ekle(X,Z,ry,boy/n/2,0)}}
  }
  const mat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.8);
  bahce=tum.map((l,i)=>{const m=new THREE.InstancedMesh(i?kapi[0]:cit[0],mat,Math.max(1,l.length));m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.name='mah';m.matrixAutoUpdate=false;G.add(m);return{m,l}});
  MAH.bahce=say;
}
let bahce=[],bx_=1e9,bz_=1e9;
function bahceTik(p){// 110 m içindeki çitler
  if(Math.hypot(p.x-bx_,p.z-bz_)<15)return;bx_=p.x;bz_=p.z;
  for(const{m,l}of bahce){let n=0;for(const q of l)if(Math.hypot(q.x-p.x,q.z-p.z)<110)m.setMatrixAt(n++,q.m);m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true}
}
function bahceGizle(p){const ic=p.x>MAH.fika.x-5.4&&p.x<MAH.fika.x+5.4&&p.z>MAH.fika.z-9.9&&p.z<MAH.fika.z+9.9;for(const{m}of bahce)m.visible=!ic&&m.count>0;
}
// Fika, kampüs ve dükkân önleri çitsiz kalır
const x_dolu=(x,z)=>doluMu(x,z,5)||(x>-2672&&x<-2548&&z>6912&&z<7072);

/* ---------- dükkânlar ---------- */
let kutular=null;const kullanilan=[];
function binalariTopla(){
  kutular=new Map();const gor=new Set();
  for(const l of bGrid.values())for(const o of l){if(gor.has(o))continue;gor.add(o);if(o.h<2.6||o.w<2.4||o.d<2.4||Math.hypot(o.x-MAH.x,o.z-MAH.z)>MAH.r+200)continue;const k=Math.floor(o.x/60)*1000+Math.floor(o.z/60);(kutular.get(k)||kutular.set(k,[]).get(k)).push(o)}
}
function yakinBina(x,z,r){const o=[],i0=Math.floor((x-r)/60),i1=Math.floor((x+r)/60),j0=Math.floor((z-r)/60),j1=Math.floor((z+r)/60);
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const b of kutular.get(i*1000+j)||[])if(Math.hypot(b.x-x,b.z-z)<r)o.push(b);return o}
const doluMu=(x,z,r)=>kullanilan.some(q=>Math.hypot(q[0]-x,q[1]-z)<r)||(x>FX-22&&x<FX+14&&z>FZ-18&&z<FZ+34)||(x>-2665&&x<-2556&&z>6920&&z<7064);// Fika ve kampüs
// yola bakan bina yüzü: {x,z,nx,nz,en,yol}
function yuzBul(x,z,r,minEn){
  let en=null,e=1e9;
  for(const o of yakinBina(x,z,r))for(const[nx,nz,yari,boy]of[[o.c,-o.s,o.w,o.d],[-o.c,o.s,o.w,o.d],[o.s,o.c,o.d,o.w],[-o.s,-o.c,o.d,o.w]]){
    const fx=o.x+nx*yari,fz=o.z+nz*yari;if(boy*2<minEn||doluMu(fx,fz,7))continue;
    let yol=0;for(let d=1;d<=24;d+=1){const X=fx+nx*d,Z=fz+nz*d;if(asfaltta(X,Z)){yol=d;break}if(d<3&&insideB(X,Z,H(X,Z)+1))break}
    if(!yol||yol<1.4||asfaltta(fx,fz,-1))continue;
    const s=Math.hypot(fx-x,fz-z)+yol*1.2;if(s<e){e=s;en={x:fx,z:fz,nx,nz,en:boy*2,yol}}
  }
  return en;
}
// bina yoksa yol kenarında tek katlı dükkân yeri
function yolKenari(x,z){
  const ci=Math.floor(x/40),cj=Math.floor(z/40),ad=[];
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const q of rGrid.get((ci+i)*1000+cj+j)||[]){if(q[5]>3||q.r&&q.r._kopru)continue;const dx=q[2]-q[0],dz=q[3]-q[1],L=Math.hypot(dx,dz)||1;
    const t=clamp(((x-q[0])*dx+(z-q[1])*dz)/(L*L),0,1),px=q[0]+dx*t,pz=q[1]+dz*t;ad.push([Math.hypot(px-x,pz-z),px,pz,-dz/L,dx/L,q[4]])}
  ad.sort((a,b)=>a[0]-b[0]);
  for(const[,px,pz,ux,uz,hw]of ad.slice(0,40))for(const k of((x-px)*ux+(z-pz)*uz>=0?[1,-1]:[-1,1])){
    const nx=-ux*k,nz=-uz*k,fx=px-nx*(hw+2.6),fz=pz-nz*(hw+2.6),cx=fx-nx*2.2,cz=fz-nz*2.2;// ön yüz ve merkez
    if(doluMu(fx,fz,9)||doluMu(cx,cz,9))continue;
    let ok=true;for(const u of[-3.4,-1.7,0,1.7,3.4])for(const v of[.6,-1,-2.5,-4.3]){const X=fx+nz*u+nx*v,Z=fz-nx*u+nz*v;if(asfaltta(X,Z,-.5)||insideB(X,Z,H(X,Z)+1))ok=false}
    if(ok&&Math.hypot(fx-x,fz-z)<50&&Math.abs(H(fx,fz)-H(cx-nx*2,cz-nz*2))<.8)return{x:fx,z:fz,nx,nz,en:6.4,yol:2.6,yeni:true};
  }
  return null;
}
function dukkanKoy(ad,tur,x,z,uydurma){
  const f=yuzBul(x,z,uydurma?45:38,4.4)||yolKenari(x,z);if(!f)return false;
  const[bg,,tente]=MAH_TUR[tur],ry=Math.atan2(f.nx,f.nz),y=Math.max(H(f.x,f.z),H(f.x+f.nx*.8,f.z+f.nz*.8))+.02,F=cerceve(f.x,f.z,ry,y),W=Math.min(f.en-.3,tur=='kultur'?9:7.2);
  if(f.yeni){// tek katlı dükkân gövdesi
    const gov=[0xd9d2c3,0xcdb89a,0xc9ced0,0xd8c3a8,0xbfc7b4][(R()*5)|0];F.b(6.6,3.9,4.2,0,1.75,-2.2,gov);F.b(6.8,.22,4.4,0,3.8,-2.2,0x6a645c);F.b(6.6,.5,4.2,0,-.4,-2.2,0x8a857c);F.kutu(0,-2.2,6.6,4.2,3.9);
    for(const s of[-1,1])F.b(.04,1.1,1.2,s*3.31,1.7,-2.2,0x2d3a42);
  }
  kullanilan.push([f.x,f.z]);
  const zemin=parseInt(bg.slice(1),16);
  F.b(W,3.05,.14,0,1.5,.07,0x35383c);F.b(W+.1,.14,.5,0,.03,.3,0x8f8b84);
  const vit=vitrinR[tur];F.resim(vit,W-.35,2.1,0,1.18,.15);
  F.b(W+.06,.78,.12,0,2.74,.17,zemin);F.resim(tabelaResmi(ad,tur),W-.1,(W-.1)*80/496>.72?.72:(W-.1)*80/496,0,2.74,.235);
  for(const u of[-W/3,0,W/3]){F.b(.06,.06,.34,u,3.2,.34,0x222222);F.b(.2,.06,.1,u,3.16,.52,0xfff0c8,0,0,0,'l')}
  if(tente){const h=new THREE.Color(tente);for(let i=0,n=Math.round(W/.55),w=(W-.1)/n;i<n;i++){const u=-(W-.1)/2+(i+.5)*w,c=i%2?tente:h.clone().lerp(new THREE.Color(0xffffff),.72).getHex();yatik(F,w,.035,.95,u,2.2,.66,c,.36);F.b(w,.14,.02,u,1.96,1.1,c)}}
  // kapı önü eşyası (asfalta taşmıyorsa)
  const uygun=(u,v)=>{const[X,Z]=F.w(u,v);return bos(X,Z,.5)};
  const sol=-W/2+.75;
  if(f.yol>2.4&&uygun(sol,1.2)&&uygun(-sol-1,1.2)){
    if(tur=='market'||tur=='manav'){for(let i=0;i<3;i++){const u=sol-.25+i*.62;if(u>W/2-1.9)break;F.b(.56,.5,.5,u,.25,.62,0x9a6b42);F.b(.52,.03,.46,u,.5,.62,0x3a2a1c);
        const c=[0xd8352a,0xf09a1f,0x7cae35,0xe8d23a][(i+(R()*4|0))%4];for(let j=0;j<12;j++)F.geo(gCyl8,u-.18+(j%4)*.12,.56,.47+(j/4|0)*.13,c,0,0,0,.065,.09,.065)}
      if(tur=='market'){F.b(.7,1.7,.55,-sol+.15-1.55,.85,.5,0x2a6aa0);F.b(.6,1.3,.03,-sol+.15-1.55,1.0,.79,0xbfe0ee,0,0,0,'l');F.kutu(-sol-1.4,.5,.7,.55,1.7)}}
    else if(tur=='kafe'||tur=='firin'){masaTakimi(F,sol+.3,1.1,0x2f4a3a,uygun(sol,1.6));if(tur=='firin'){F.b(.9,1.3,.4,W/2-2.4,.65,.4,0x8a5a32);for(let j=0;j<9;j++)F.k(.13,.08,.09,W/2-2.65+(j%3)*.25,.45+(j/3|0)*.34,.64,0xc9863a)}}
    else if(tur=='doner'){F.b(1.2,.95,.55,sol+.2,.48,.55,0xc9ced2);F.s_(.17,.75,sol,1.45,.55,0x8a4b22);F.s_(.012,1.1,sol,1.4,.55,0x444444);F.b(.07,.7,.3,sol-.32,1.35,.5,0xff7a20,0,0,0,'l');masaTakimi(F,sol+2.1,1.1,0x8a2a22,uygun(sol+2.1,1.6))}
    else if(tur=='cicek'){for(let i=0;i<5;i++){const u=sol-.3+i*.42;F.s_(.16,.35,u,.18,.6,0x8a9096);for(let j=0;j<9;j++)F.k(.07,.07,.07,u+(R()-.5)*.26,.46+R()*.18,.6+(R()-.5)*.24,[0xe0527a,0xf0c93a,0xb55ad0,0xffffff,0xd8352a][i])}}
    else if(tur=='nalbur'){for(let i=0;i<4;i++){F.s_(.17,.3,sol-.2+i*.4,.15,.6,[0x2f6ea0,0xc4492f,0x3f8f5a,0xe0b93c][i])}F.b(.04,1.5,.04,sol+1.4,.75,.3,0x9a6b42,0,0,.08)}
    else if(tur=='kirtasiye'){F.s_(.03,1.4,sol,.7,.8,0x555555);for(let j=0;j<12;j++){const a=j*1.6;F.b(.2,.15,.015,sol+Math.cos(a)*.14,.65+(j/4|0)*.24,.8+Math.sin(a)*.14,[0xe8a531,0x3b74b8,0xd7473a,0x3f8f5a][j%4],0,-a+Math.PI/2)}}
    else if(tur=='emlak'||tur=='telefon'){yatik(F,.6,.9,.03,sol,.46,.95,0x24303a,-.16);F.b(.48,.6,.01,sol,.52,.975,tur=='emlak'?0xe9e4d6:0x5fe0ff,-.16)}
    else if(tur=='tuhafiye'){F.b(1.3,.05,.05,sol+.3,1.45,.6,0x777777);for(const a of[-.65,.65])F.b(.05,1.45,.05,sol+.3+a,.72,.6,0x777777);for(let i=0;i<5;i++)F.b(.2,.75,.08,sol-.2+i*.26,1.05,.6,[0x7a3e6b,0x2f6ea0,0xd7473a,0x444a52,0xe9e2d0][i])}
    else if(tur=='tost'||tur=='cigkofte'){masaTakimi(F,sol+.3,1.1,tur=='tost'?0xb5651d:0x8a2a22,uygun(sol,1.6));F.b(.5,.9,.05,W/2-2.2,.45,.7,tur=='tost'?0xf2b33a:0x8f1d16,-.14)}
    else if(tur=='bisiklet'){for(const u of[sol+.2,sol+2]){for(const a of[-.42,.42]){const ge=new THREE.TorusGeometry(.3,.035,6,14);F.geo(ge,u+a,.34,.75,0x1c1d1f)}F.b(.6,.04,.04,u,.52,.75,0x2f6ea0);F.b(.5,.04,.04,u-.18,.45,.75,0x2f6ea0,0,0,.6);F.b(.5,.04,.04,u+.2,.45,.75,0x2f6ea0,0,0,-.6);F.b(.18,.05,.08,u-.15,.72,.75,0x1c1d1f);F.b(.04,.3,.3,u+.38,.72,.75,0x8a9096,0,Math.PI/2)}}
    else if(tur=='yikama'){for(let i=0;i<3;i++)F.s_(.16,.3,sol-.1+i*.4,.15,.6,[0x2f6ea0,0xd8352a,0xe0b93c][i]);F.b(.5,.8,.4,sol+1.3,.4,.45,0x2a2e33);F.b(.03,1.1,.03,sol+1.3,1.2,.5,0x111111,0,0,.5)}
    else if(tur=='yurt'){for(const u of[sol,sol+.9])saksi(F,u,.55,.7,.35)}
    else if(tur=='kasap'||tur=='kitap'){F.b(1.2,.06,.4,sol+.2,.45,.5,0x7a5636);for(const a of[-.5,.5])F.b(.07,.45,.35,sol+.2+a,.22,.5,0x444444)}
    if(tur!='doner'&&tur!='saglik')F.kutu(sol+.2,.6,1.2,.5,.6);
  }
  if(tur=='eczane'){const e=eRes;for(const don of[Math.PI/2,-Math.PI/2])F.resim(e,.8,.8,W/2-.2+(don>0?.07:-.07),2.9,.85,don);F.b(.12,.84,.84,W/2-.2,2.9,.85,0xc8161d);F.b(.06,.06,.6,W/2-.2,2.9,.3,0x333333)}
  if(tur=='saglik'){F.b(.2,.6,.05,W/2-.5,2.1,.18,0xc8161d);F.b(.6,.2,.05,W/2-.5,2.1,.182,0xc8161d)}
  if(tur=='berber')for(const u of[W/2-.16]){F.b(.2,.06,.2,u,2.05,.25,0x999999);F.b(.2,.06,.2,u,1.15,.25,0x999999);for(let i=0;i<10;i++)F.s_(.085,.09,u,1.225+i*.085,.25,[0xd8352a,0xf4f4f4,0x2a5ab0][i%3],0,0,0,'l')}
  // alışveriş
  const sat={market:['Su al (15 ₺)',15,'Soğuk su iyi geldi.'],firin:['Simit al (25 ₺)',25,'Simit çıtır, susamı bol.'],doner:['Yarım ekmek döner al (180 ₺)',180,'Döner ustadan, yanında ayran.'],berber:['Tıraş ol (200 ₺)',200,'Sıhhatler olsun!'],kirtasiye:['Fotokopi çektir (10 ₺)',10,'Ders notları çoğaltıldı.'],kafe:['Çay iç (30 ₺)',30,'Demli bir çay.'],tost:['Kaşarlı tost al (90 ₺)',90,'Tost kıtır, kaşarı uzuyor.'],cigkofte:['Çiğ köfte dürüm al (110 ₺)',110,'Bol nar ekşili dürüm.'],
    cicek:['Çiçek al (150 ₺)',150,'Küçük bir demet papatya.'],bisiklet:['Lastik şişirt (20 ₺)',20,'Lastikler taş gibi oldu.'],yikama:['Araba yıkat (250 ₺)',250,'Araba pırıl pırıl.']}[tur];
  if(sat){const[X,Z]=F.w(W/2-1.1,.9);it(new V3(X,y+1.2,Z),`${ad}: ${sat[0]}`,()=>{if(S.money<sat[1]){toast('Paran yetmiyor.');return}S.money-=sat[1];snd.coin();save();toast(`${sat[2]} (−${sat[1]} ₺)`)},1.7)}
  const[kx,kz]=F.w(W/2-.7,.5);
  (uydurma?MAH.uydurmaDukkan:MAH.dukkan).push({ad,tur,kapi:{x:kx,z:kz,ry},x:f.x,z:f.z,nx:f.nx,nz:f.nz,yeni:!!f.yeni});
  return true;
}
window.dukkanKoy=(ad,tur,x,z)=>dukkanKoy(ad,tur,x,z,false);
let vitrinR={},eRes=null;

/* ---------- sokak eşyası ---------- */
// (x,z) yakınında, dx,dz doğrultusundaki yolun kenarında boş nokta: {x,z,ry} (ry yola bakar)
function kenar(x,z,tx,tz,yan=1,pay=1.1,r=.5){
  const L=Math.hypot(tx,tz)||1,nx=-tz/L*yan,nz=tx/L*yan;let oldu=false;
  for(let d=0;d<14;d+=.35){const X=x+nx*d,Z=z+nz*d;if(asfaltta(X,Z,-pay)){oldu=true;continue}
    if(!oldu&&d<2)continue;if(!oldu)return null;if(insideB(X,Z,H(X,Z)+.6)||insideB(X+r,Z,H(X,Z)+.6)||insideB(X-r,Z,H(X,Z)+.6)||doluMu(X,Z,3))return null;return{x:X,z:Z,ry:Math.atan2(-nx,-nz)}}
  return null;
}
const koyBank=F=>{for(const v of[-.14,.04,.22])F.b(1.7,.05,.15,0,.46,v,0x8a5f3a);for(const yy of[.68,.86])F.b(1.7,.13,.05,0,yy,-.27,0x8a5f3a);for(const u of[-.72,.72]){F.b(.07,.46,.5,u,.23,-.02,0x2c2e30);F.b(.07,.5,.07,u,.7,-.27,0x2c2e30)}F.kutu(0,0,1.7,.5,.8);
  const[X,Z]=F.w(0,.06),p=new V3(X,F.y,Z);it(new V3(X,F.y+1,Z),'Banka otur',()=>sit(p,F.ry+Math.PI),1.3)};
const koyKonteyner=F=>{F.b(1.5,.9,.9,0,.65,0,0x3f6b4a);yatik(F,1.56,.09,.98,0,1.16,0,0x2f5238,.07);for(const u of[-.6,.6])for(const v of[-.33,.33])F.s_(.1,.08,u,.1,v,0x1c1d1f,0,0,Math.PI/2);F.b(1.52,.07,.04,0,.88,.46,0xd8d8d0);F.kutu(0,0,1.5,.9,1.2)};
const koyPano=F=>{F.b(.9,.1,.35,0,.05,0,0x8a857c);F.b(.75,1.15,.28,0,.68,0,0xb9bdb6);F.b(.82,.07,.36,0,1.29,0,0x9a9e98);F.b(.015,1.05,.01,0,.68,.146,0x6a6e68);F.b(.14,.18,.005,-.18,.9,.143,0xe8c51e);F.kutu(0,0,.75,.3,1.3)};
const koyCop=F=>{F.s_(.045,.9,0,.45,0,0x3a3d40);F.s_(.2,.45,0,.85,0,0x2f5a45);F.s_(.22,.04,0,1.09,0,0x1e2022);F.kutu(0,0,.3,.3,1)};
const koyLamba=F=>{F.s_(.06,3.4,0,1.7,0,0x2c2e30);F.b(.34,.12,.34,0,3.46,0,0x2c2e30);F.b(.26,.2,.26,0,3.3,0,0xffe3a0,0,0,0,'l');F.kutu(0,0,.18,.18,3.4)};
const koyTabela=(F,ad)=>{const r=yer(256,64,(g,w,h)=>{g.fillStyle='#1c4f9f';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8);yazi(g,ad,w/2,h/2+2,w-22,36,'700 {}px "Barlow Condensed",sans-serif','#fff')});
  F.s_(.04,2.7,0,1.35,0,0x8a9096);F.b(1.14,.31,.035,0,2.62,0,0x1c4f9f);F.resim(r,1.12,.28,0,2.62,.022);F.resim(r,1.12,.28,0,2.62,-.022,Math.PI);F.kutu(0,0,.12,.12,2.7)};
function durakKoy(F){
  for(const u of[-1.6,1.6]){F.b(.08,2.4,.08,u,1.2,-.6,0x2c2e30);F.b(.08,2.4,.08,u,1.2,.5,0x2c2e30);F.b(.03,1.6,1.0,u,1.25,-.05,0xbfd6e0,0,0,0,'g')}
  F.b(3.5,.1,1.5,0,2.45,0,0x1c4f9f);F.b(3.2,1.6,.03,0,1.25,-.62,0xbfd6e0,0,0,0,'g');for(const u of[-.9,0,.9]){F.b(.75,.06,.35,u,.47,-.35,0x8a5f3a);F.b(.05,.45,.05,u,.23,-.35,0x2c2e30)}
  const r=yer(256,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);yazi(g,'KOSTÜ Durağı',w/2,h/2+2,w-16,38,'800 {}px "Barlow Condensed",sans-serif','#1c4f9f')});F.resim(r,1.6,.4,0,2.23,.7);
  F.kutu(0,-.62,3.3,.12,2.4);const[X,Z]=F.w(0,-.25),p=new V3(X,F.y,Z);it(new V3(X,F.y+1,Z),'Durakta otur',()=>sit(p,F.ry+Math.PI),1.4);
}
function parkOyun(F){// çocuk parkı 14x10
  F.b(14,.08,10,0,.0,0,0xb5613f);
  for(const u of[-1,1]){F.b(.09,2.6,.09,-4+u*1.6,1.25,-2,0x2f6ea0,0,0,u*.0);for(const v of[-1,1])yatik(F,.08,2.6,.08,-4+u*1.6,1.22,-2+v*.4,0x2f6ea0,-v*.3)}F.b(3.4,.1,.1,-4,2.48,-2,0xd8352a);
  for(const u of[-.7,.7]){for(const a of[-.2,.2])F.b(.02,1.9,.02,-4+u+a,1.5,-2,0x555555);F.b(.46,.05,.22,-4+u,.56,-2,0x222222)}F.kutu(-4,-2,3.4,.9,2.4);
  // kaydırak
  F.b(1,.1,1,2,1.5,-2.4,0xd8a417);for(const a of[-.45,.45])for(const v of[-.45,.45])F.b(.08,2.2,.08,2+a,1.1,-2.4+v,0x3f8f5a);F.geo(gCone,2,2.55,-2.4,0xd8352a,0,Math.PI/4,0,.85,.6,.85);
  yatik(F,.65,.06,2.7,2,.84,-.75,0xd8352a,.54);for(const a of[-.33,.33])yatik(F,.05,.2,2.7,2+a,.93,-.75,0xe9b422,.54);for(let i=0;i<5;i++)F.b(.7,.05,.1,2,.25+i*.27,-3.5+i*.12,0x777777);F.kutu(2,-2,1.1,2.8,2);
  // tahterevalli
  F.b(.25,.45,.4,4.6,.22,2,0x444444);yatik(F,.28,.07,3,4.6,.5,2,0xe9b422,.16);
  for(const[u,v,d]of[[-4,4.2,Math.PI],[3,4.2,Math.PI]]){for(const q of[-.14,.04])F.b(1.7,.05,.15,u,.46,v+q,0x8a5f3a);F.b(1.7,.3,.05,u,.75,v+.2,0x8a5f3a);for(const a of[-.72,.72])F.b(.07,.46,.35,u+a,.23,v,0x2c2e30)}
  for(let u=-7;u<=7;u+=.5)for(const v of[-5,5])if(Math.abs(u)>1.4||v<0)F.b(.06,.8,.04,u,.4,v,[0x3f8f5a,0xe9b422,0x2f6ea0,0xd8352a][Math.abs(u*2)%4]);
  for(const v of[-5,5])for(const[a,b]of v<0?[[-7,7]]:[[-7,-1.6],[1.6,7]]){F.b(b-a,.06,.06,(a+b)/2,.7,v,0x555555);F.kutu((a+b)/2,v,b-a,.1,.8)}
}
function pazarYeri(F,en,boy){// kapalı pazar yeri: direkli, beşik çatılı
  for(let u=-en/2;u<=en/2+.1;u+=en/6)for(const v of[-boy/2,0,boy/2]){const[X,Z]=F.w(u,v);F.b(.28,4.4,.28,u,H(X,Z)-F.y+2.1,v,0x77706a);F.kutu(u,v,.3,.3,4.4)}
  for(const s of[-1,1]){yatik(F,en+1,.12,boy/2+1.2,0,5,s*boy/4,0xa8432f,s*.17);F.b(en,.25,.2,0,4.25,s*boy/2,0x55504a)}F.b(en+1,.16,.5,0,5.52,0,0x8a3624);
  for(let u=-en/2+3;u<en/2-2;u+=5.5)for(const v of[-boy/4,boy/4]){F.b(3,.1,1.2,u,.9,v,0x9a6b42);for(const a of[-1.35,1.35])F.b(.1,.9,1,u+a,.45,v,0x55452f);for(let i=0;i<18;i++)F.geo(gCyl8,u-1.2+(i%9)*.3,1.02,v-.25+(i/9|0)*.5,[0xd8352a,0xf09a1f,0x7cae35,0xe8d23a,0x6a3a7a][(R()*5)|0],0,0,0,.14,.14,.14);F.kutu(u,v,3,1.2,1)}
  const r=yer(496,64,(g,w,h)=>{g.fillStyle='#2e6b34';g.fillRect(0,0,w,h);yazi(g,'Yeniköy Kapalı Pazar Yeri',w/2,h/2+2,w-24,42,'700 {}px "Barlow Condensed",sans-serif','#fff')});
  F.b(8.2,1.1,.1,0,4.3,boy/2+.16,0x2e6b34);F.resim(r,8,1.03,0,4.3,boy/2+.22);
}
// dikdörtgen alan boş mu
function alanBos(x,z,w,d){for(let u=-w/2;u<=w/2;u+=2)for(let v=-d/2;v<=d/2;v+=2)if(asfaltta(x+u,z+v,-1.5)||insideB(x+u,z+v,H(x+u,z+v)+1)||doluMu(x+u,z+v,3))return false;return true}
function bosAlan(x,z,w,d,r){for(let i=0;i<500;i++){const a=i*2.399,q=r*Math.sqrt(i/500),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(alanBos(X,Z,w,d))return[X,Z]}return null}
function altTemizle(x,z,w,d){for(const l of tGrid.values())for(let i=l.length-1;i>=0;i--)if(Math.abs(l[i].x-x)<w/2+2&&Math.abs(l[i].z-z)<d/2+2)l.splice(i,1);noGrass.push([x-w/2,x+w/2,z-d/2,z+d/2])}
function sokakKur(){
  // sokak tabelaları
  for(const[ad,x,z,x2,z2]of MAH_SOKAK){const L=Math.hypot(x2-x,z2-z)||1,tx=(x2-x)/L,tz=(z2-z)/L;
    for(let i=0;i<8;i++){const p=kenar(x+tx*(3+i*3),z+tz*(3+i*3),tx,tz,i%2?-1:1,.8,.2);if(p){koyTabela(cerceve(p.x,p.z,p.ry,H(p.x,p.z)),ad);break}}}
  // kampüs karşısında durak (Ilıca Cd.)
  for(const[x,z]of[[-2628,7098],[-2645,7101],[-2520,7080],[-2700,7108]]){const p=kenar(x,z,45,-7,1,1.9,1.8)||kenar(x,z,45,-7,-1,1.9,1.8);if(p){durakKoy(cerceve(p.x,p.z,p.ry,H(p.x,p.z)+.05));kullanilan.push([p.x,p.z]);break}}
  // bank, çöp, pano, lamba, ağaç: sokaklar boyunca
  let n=0;
  for(const[,x,z,x2,z2]of MAH_SOKAK){const L=Math.hypot(x2-x,z2-z)||1,tx=(x2-x)/L,tz=(z2-z)/L;
    for(let d=10;d<Math.min(L+30,90);d+=13){n++;const p=kenar(x+tx*d,z+tz*d,tx,tz,n%2?1:-1,1.4,.9);if(!p)continue;kullanilan.push([p.x,p.z]);const F=cerceve(p.x,p.z,p.ry,H(p.x,p.z));
      [koyKonteyner,koyLamba,koyBank,koyCop,koyPano,koyLamba][n%6](F)}}
  // Ilıca Caddesi boyunca ağaç sırası (oyunun ağaçlarıyla)
  const cad=[[-2755,7115],[-2660,7102],[-2585,7090],[-2540,7082],[-2471,7075],[-2381,7074]];
  for(let s=1;s<cad.length;s++){const[x0,z0]=cad[s-1],[x1,z1]=cad[s],L=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/L,tz=(z1-z0)/L;
    for(let d=4;d<L;d+=11){const p=kenar(x0+tx*d,z0+tz*d,tx,tz,1,2,.6);if(!p)continue;const k=Math.floor(p.x/40)*1000+Math.floor(p.z/40);(tGrid.get(k)||tGrid.set(k,[]).get(k)).push({x:p.x,y:H(p.x,p.z),z:p.z,t:3,s:.75+R()*.25,r:R()*TAU});kullanilan.push([p.x,p.z]);boxCollider(p.x,p.z,.3,.3,0,H(p.x,p.z),3)}}
  // çocuk parkı ve kapalı pazar yeri
  const cp=bosAlan(-2450,6960,15,11,220);if(cp){altTemizle(cp[0],cp[1],15,11);parkOyun(cerceve(cp[0],cp[1],0,H(...cp)+.03));kullanilan.push(cp);MAH.cocukParki=cp}
  for(const[w,d]of[[36,16],[24,13]]){const pz=bosAlan(-2525,6860,w+2,d+2,110);if(pz){altTemizle(pz[0],pz[1],w,d);pazarYeri(cerceve(pz[0],pz[1],0,H(...pz)),w,d);kullanilan.push(pz);MAH.pazar=pz;break}}
  // apartman girişleri: yola bakan konut yüzlerine saçak, kapı ve numara
  const kapiR=yer(160,192,(g,w,h)=>{g.fillStyle='#3a3f45';g.fillRect(0,0,w,h);for(const x of[10,84]){g.fillStyle='#8fa6b3';g.fillRect(x,30,66,150);g.fillStyle='#3a3f45';g.fillRect(x,100,66,6)}g.fillStyle='#d9d9d9';g.fillRect(70,100,6,30);g.fillRect(84,100,6,30);yazi(g,'APARTMANI',w/2,16,w-16,18,'700 {}px sans-serif','#fff')});
  const ev=[...kutular.values()].flat().filter(o=>o.h>5&&o.w>3&&o.d>3&&Math.hypot(o.x-MAH.x,o.z-MAH.z)<420);let say=0;
  for(let i=0;i<ev.length&&say<60;i+=2){const o=ev[i],f=yuzBul(o.x,o.z,1,3.6);if(!f||f.yol<2.2)continue;say++;kullanilan.push([f.x,f.z]);
    const F=cerceve(f.x,f.z,Math.atan2(f.nx,f.nz),H(f.x,f.z));F.resim(kapiR,1.7,2.15,0,1.1,.06);F.b(2.3,.1,1.0,0,2.38,.5,0x8a3a2e);F.b(1.9,.14,.6,0,.02,.35,0x9a958c);F.b(.16,.1,.08,.98,2.0,.06,0xfff0c8,0,0,0,'l')}
  MAH.apartman=say;
}
function arabalar(){
  const yerl=[],RENK=[0x7b1f24,0x2f4a6b,0xb8bcc0,0x44604a,0xd8d4c8,0x222326,0xe8e8e4];
  const dene=(x,z,ry)=>{const c=Math.cos(ry),s=Math.sin(ry);for(const u of[-2,0,2])for(const v of[-.9,.9]){const X=x+u*c+v*s,Z=z-u*s+v*c;if(asfaltta(X,Z,-.3)||insideB(X,Z,H(X,Z)+.6))return false}
    if(x>-2667&&x<-2556&&z>6920&&z<7066||x>FX-17&&x<FX+9&&z>FZ-13&&z<FZ+29)return false;if(yerl.some(a=>Math.hypot(a.x-x,a.z-z)<2.4)||kullanilan.some(q=>Math.hypot(q[0]-x,q[1]-z)<3.4))return false;if(TR.parkL.some(p=>Math.hypot(p.x-x,p.z-z)<5))return false;
    yerl.push({x,z,ry,y:H(x,z),c:RENK[(R()*RENK.length)|0]});boxCollider(x,z,4,1.7,ry,H(x,z),1.4);return true};
  // Fika'nın kuzeyindeki park sırası
  for(let i=0;i<10;i++)dene(FX-12+i*2.9,FZ-18,Math.PI/2);
  // dükkân önleri
  for(const d of[...MAH.dukkan,...MAH.uydurmaDukkan]){if(R()<.35)continue;const tx=d.nz,tz=-d.nx;for(const[a,b]of[[6,2.6],[-6,2.6],[6,4]])if(dene(d.x+tx*a+d.nx*b,d.z+tz*a+d.nz*b,Math.atan2(-tz,tx)))break}
  const B=new Map();for(const a of yerl){const k=Math.floor(a.x/CH)+','+Math.floor(a.z/CH);(B.get(k)||B.set(k,[]).get(k)).push(a)}
  const geo=parkGeo(),mat=parkMat(),m=new THREE.Matrix4(),q=new THREE.Quaternion(),bir=new V3(1,1,1),up=new V3(0,1,0);
  for(const[k,l]of B){const o=new THREE.InstancedMesh(geo,mat,l.length);l.forEach((a,i)=>{o.setMatrixAt(i,m.compose(new V3(a.x,a.y,a.z),q.setFromAxisAngle(up,a.ry),bir));o.setColorAt(i,cA.set(a.c))});o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;o.name='mah';G.add(o);
    const K=kare(0,0,k.includes(',')?k:null);K.ek=K.ek||[];K.ek.push(o)}
  MAH.araba=yerl.length;
}

/* ---------- ağları kur, görünürlük ---------- */
const parcalar=[];
function malzemeler(){
  M.v=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.85);
  M.c=new THREE.MeshLambertMaterial({vertexColors:true});
  M.c.onBeforeCompile=s=>{s.uniforms.uIc=UI;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uIc;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.86,.66)*uIc;')};
  M.c.customProgramCacheKey=()=>'mahIc';
  atlas=new THREE.CanvasTexture(cc);atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=8;
  {const eski=M.v.onBeforeCompile;
  M.v.onBeforeCompile=s=>{eski.call(M.v,s);s.uniforms.uDg=UD;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vDv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvDv=step(1.5,uv.x);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uDg;varying float vDv;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.9,.89)*uDg*vDv;')};
  M.v.customProgramCacheKey=()=>'mahDis';}
  M.a=new THREE.MeshLambertMaterial({map:atlas,emissiveMap:atlas,emissive:0xffffff,emissiveIntensity:0,alphaTest:.4});
  M.l=new THREE.MeshBasicMaterial({vertexColors:true});
  M.g=new THREE.MeshLambertMaterial({color:0x9fc0cf,emissive:0xffb860,emissiveIntensity:0,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
}
function aglar(){
  for(const[k,K]of kareler){
    const ag=[];
    for(const t of['v','c','a','l','g']){if(!K[t].length)continue;const o=new THREE.Mesh(merge(K[t]),M[t]);K[t]=[];o.geometry.computeBoundingSphere();o.castShadow=t=='v';o.receiveShadow=t=='v'||t=='c';o.name='mah';G.add(o);dondur(o);ag.push(o)}
    if(K.ek){ag.push(...K.ek)}
    if(!ag.length)continue;
    let x,z,r;if(k=='f'||k=='fi'){x=FX;z=FZ+6;r=24}else{const[i,j]=k.split(',').map(Number);x=(i+.5)*CH;z=(j+.5)*CH;r=CH*.5}
    parcalar.push({ag,x,z,r,far:k=='fi'?60:k=='f'?900:350});
  }
  kareler=new Map();
}
let sayac=0,sonGece=-1;
function tik(zorla){
  const p=cam.position;
  if(zorla===1)sayac=0;if(sayac--<=0){sayac=8;for(const q of parcalar){const v=Math.hypot(p.x-q.x,p.z-q.z)-q.r<q.far;for(const o of q.ag)o.visible=v}bahceTik(p);bahceGizle(p)}
  const g=U.night.value;
  if(Math.abs(g-sonGece)>.01){sonGece=g;M.a.emissiveIntensity=g*.62;M.l.color.setScalar(.72+g*1.1);M.g.emissiveIntensity=g*.35;M.g.opacity=.2+g*.06;UI.value=.22+g*.5;UD.value=.34*(1-g)+.06}
}

window.mahalleKur=function(){
  if(MAH.kur||typeof KOY=='undefined'||KOY)return;MAH.kur=true;
  const t0=performance.now();
  G=new THREE.Group();G.name='mahalle';scene.add(G);
  cc=document.createElement('canvas');cc.width=cc.height=2048;cg=cc.getContext('2d');
  malzemeler();
  for(const tur in MAH_TUR)vitrinR[tur]=vitrinResmi(tur);
  eRes=yer(96,96,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#c8161d';g.fillRect(7,7,w-14,h-14);yazi(g,'E',w/2,h/2+5,w,80,'900 {}px sans-serif','#fff')});
  binalariTopla();
  fikaKur();
  gecitKur();
  for(const[ad,tur,x,z]of MAH_GERCEK)dukkanKoy(ad,tur,x,z,false);
  for(const[ad,tur,x,z]of MAH_UYDURMA)dukkanKoy(ad,tur,x,z,true);
  sokakKur();
  arabalar();
  bahceKur();
  aglar();
  for(const L of CIM)L.gx=1e9;updTrees(pl.x,pl.z,1);
  {const F=cerceve(FX,FZ,-Math.PI/2,MAH.taban,'x'),yeri=(u,v,ry,ek)=>{const[x,z]=F.w(u,v);return{x,z,ry,...ek}},ic=npcIc.slice(0,8),dis=npcDis.slice(0,10),otur=[];
    for(const q of[...ic,...dis])q.ry+=Math.PI;// model açısından bakış yönüne
    for(let i=0;i<Math.max(ic.length,dis.length);i++){if(ic[i])otur.push(ic[i]);if(dis[i])otur.push(dis[i])}
    MAHALLE={dukkanlar:[...MAH.dukkan,...MAH.uydurmaDukkan].map(({ad,tur,x,z,kapi})=>({ad,tur,x,z,kapi})),
      fika:{x:FX,z:FZ,y:MAH.taban+.025,ry:-Math.PI/2,barista:yeri(-6,-3.75,-Math.PI/2,{y:MAH.taban+.025}),kuyruk:[-2,-1.2,-.4].map(v=>yeri(-5.3,v,Math.PI/2)),oturma:otur,icYer:ic.length,disYer:dis.length}};}
  anim.push(tik);tik();MAH.tik=()=>tik(1);
  MAH.ms=Math.round(performance.now()-t0);
};
})();
