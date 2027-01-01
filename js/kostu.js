// KOSTÜ kampüsü (Kocaeli Sağlık ve Teknoloji Üniversitesi): dış cepheler, bahçe ve gezilebilir kabuk.
// Her şey tek köke göre yereldir: yerel x = plan x + 2600, yerel z = plan z − 7000.
'use strict';
var KOSTU=null;
const KOSTU_YER=[-2600,7000];
// yapı verisi (three.js gerektirmez): odalar, merdivenler, girişler dünya koordinatında
function kostuPlan(x,z,taban){
  const kat=[0,1,2,3].map(k=>+(taban+.12+k*3.6).toFixed(3)),PI=Math.PI;
  const odalar=[],W=(ad,tur,k,x0,z0,x1,z1,kx,kz,yon)=>odalar.push({ad,tur,kat:k,x0:x+x0,z0:z+z0,x1:x+x1,z1:z+z1,kapi:{x:x+kx,z:z+kz,yon}});
  // köşeleri yerel verilen odalar; kapılar koridora bakar (yon: kapının yüzü, three.js rotation.y)
  const A=(ad,t,k)=>W(ad,t,k,-46.85,22.1,-30.55,30.9,-34,31,0),E1=(ad,t,k)=>W(ad,t,k,-12.9,22.15,-.6,30.9,-6.5,31,0),E2=(ad,t,k)=>W(ad,t,k,-.4,22.15,11.85,30.9,5.5,31,0),
    E=(ad,t,k)=>W(ad,t,k,-12.9,22.15,11.85,30.9,-6.5,31,0),S1=(ad,t,k)=>W(ad,t,k,-46.85,34.1,-35.1,42.85,-40,34,PI),S2=(ad,t,k)=>W(ad,t,k,-34.9,34.1,-23.1,42.85,-29,34,PI),
    S3=(ad,t,k)=>W(ad,t,k,-12.9,34.1,-.6,42.85,-6.5,34,PI),S4=(ad,t,k)=>W(ad,t,k,-.4,34.1,11.85,42.85,5.5,34,PI),S34=(ad,t,k)=>W(ad,t,k,-12.9,34.1,11.85,42.85,-6.5,34,PI),
    B1=(ad,t,k)=>W(ad,t,k,-46.85,-8.85,-27.1,1.5,-27,-3,PI/2),B2=(ad,t,k)=>W(ad,t,k,-46.85,1.7,-27.1,11.9,-27,7,PI/2),B3=(ad,t,k)=>W(ad,t,k,-46.85,12.1,-27.1,21.9,-27,17,PI/2),B12=(ad,t,k)=>W(ad,t,k,-46.85,-8.85,-27.1,11.9,-27,-3,PI/2);
  for(let k=0;k<4;k++){
    W(k?'Orta Hol':'Giriş Holü','hol',k,-22.9,34,-13,44,-18,34,PI);
    W(k?'Avlu Holü':'Avlu Girişi','hol',k,-22.85,22,-13,31,-18,31,0);
    W('Ön Koridor','koridor',k,-46.85,31.1,11.85,33.9,-18,32.5,0);
    W('Batı Koridoru','koridor',k,-26.9,-3.5,-23.15,31,-25,31,0);
    A(k?'WC '+k:'WC','wc',k);
  }
  B12('Amfi','amfi',0);B3('Z01 Derslik','derslik',0);E('Kantin','kantin',0);S1('Öğrenci İşleri','ofis',0);S2('Danışma','ofis',0);S3('Z02 Derslik','derslik',0);S4('Z03 Derslik','derslik',0);
  B1('D101 Derslik','derslik',1);B2('D102 Derslik','derslik',1);B3('D103 Derslik','derslik',1);E1('Bölüm Başkanlığı','ofis',1);E2('Öğretim Elemanları','ofis',1);S1('D104 Derslik','derslik',1);S2('D105 Derslik','derslik',1);S3('D106 Derslik','derslik',1);S4('D107 Derslik','derslik',1);
  B12('Mikrobiyoloji Laboratuvarı','lab',2);B3('Hemşirelik Beceri Laboratuvarı','beceri',2);E1('Bilgisayar Laboratuvarı','lab',2);E2('Anatomi Laboratuvarı','beceri',2);S1('Diş Protez Laboratuvarı','lab',2);S2('Biyokimya Laboratuvarı','lab',2);S34('Kütüphane','kutuphane',2);
  B1('D301 Derslik','derslik',3);B2('D302 Derslik','derslik',3);B3('D303 Derslik','derslik',3);E1('D304 Derslik','derslik',3);E2('D305 Derslik','derslik',3);S1('Dekanlık','ofis',3);S2('Genel Sekreterlik','ofis',3);S34('Rektörlük','rektorluk',3);
  // U dönüşlü merdivenler: a kolu (x0 yanı) çıkar, b kolu (x1 yanı) geri dönüp üst kata varır; giriş z1'de, sahanlık z0'da
  const merdivenler=[['Avlu merdiveni',-26.7,-8.7,-23.3,-3.6],['Ön merdiven',-30.4,25.9,-27,31]].map(([ad,x0,z0,x1,z1])=>({ad,x0:x+x0,z0:z+z0,x1:x+x1,z1:z+z1,giris:{x:x+(x0+x1)/2,z:z+z1,yon:0},katlar:[0,1,2,3]}));
  const girisler=[{ad:'Ön giriş',x:x-18,z:z+44.2,y:kat[0],aci:0,en:3,yazi:'AVRUPA MESLEK YÜKSEKOKULU'},{ad:'Avlu girişi',x:x-18,z:z+17,y:kat[0],aci:3*PI/4,en:2.6,yazi:'SAĞLIK BİLİMLERİ FAKÜLTESİ'}];
  return{x,z,taban,kat,katYuksek:3.6,duvarKalin:.3,odalar,merdivenler,girisler,
    alan:[x-62,x+46,z-76,z+66],// kampüsün kapladığı yer
    govde:[[-47,-9],[-23,-9],[-23,12],[-13,22],[12,22],[12,43],[-13,43],[-13,44.2],[-23,44.2],[-23,43],[-47,43]].map(p=>[x+p[0],z+p[1]])};
}
// === plan sonu
function kostuKur(){
  if(typeof BID=='undefined'||BID!='kocaeli'||KOSTU)return;
  const t0=performance.now(),q=(BLG.get('kostu')||'').split(',').map(Number),[RX,RZ]=q.length==2&&q.every(isFinite)?q:KOSTU_YER;
  let TB=-1e9;for(let x=-62;x<=46;x+=6)for(let z=-76;z<=66;z+=6)TB=Math.max(TB,H(RX+x,RZ+z));
  const K=KOSTU=kostuPlan(RX,RZ,TB),PI=Math.PI;K.ic=false;K.logo=(tur,boy)=>KOSTULOGO.doku(tur,boy);
  const EXT=[],IC=[],DET=[],basligi=[],CAM=[[],[]],ISIK=[],CER=[],YAZ=[],AG=[];
  const KREM=0xd9cdae,BEYAZ=0xf4f3ee,KIRMIZI=0xa93b34,KIREMIT=0x8f2f2b,GRI=0xaeb2b4,KOYU=0x4a4f55,MERMER=0xd6d2c8,TAVAN=0xeef2fa,ICDUVAR=0xece4cf,TAS=0xc2b8a6,CIM=0x5f8f3e,CAM_R=0x5b7f9f;
  /* ---------- yardımcılar (yerel koordinat, y tabana göre) ---------- */
  const B=(l,x0,x1,y0,y1,z0,z1,c)=>bx(l,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,c);
  const kutu=(x,z,w,d,ry,y0,h,kat)=>{const o=boxCollider(RX+x,RZ+z,w,d,ry,TB+y0,h);if(kat)o.kop=o.kat=1;return o};
  const col=(x0,x1,y0,y1,z0,z1,kat)=>kutu((x0+x1)/2,(z0+z1)/2,x1-x0,z1-z0,0,y0,y1-y0,kat);
  const bas=(x0,z0,x1,z1,ust)=>{const o={x:RX+(x0+x1)/2,z:RZ+(z0+z1)/2,w:(x1-x0)/2+.02,d:(z1-z0)/2+.02,c:1,s:0,y:TB+ust};
    for(let i=Math.floor((RX+x0-.1)/20);i<=Math.floor((RX+x1+.1)/20);i++)for(let j=Math.floor((RZ+z0-.1)/20);j<=Math.floor((RZ+z1+.1)/20);j++){const k=i*5000+j;(BAS.get(k)||BAS.set(k,[]).get(k)).push(o)}};
  const geo=(l,v,c)=>{const g=new THREE.BufferGeometry(),a=new Float32Array(v.length),r=C(c);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();for(let i=0;i<a.length;i+=3){a[i]=r.r;a[i+1]=r.g;a[i+2]=r.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(v.length/3*2),2));l.push(g);return g};
  const dortgen=(v,a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
  // kırma çatı / kesik piramit
  const kirma=(l,x0,x1,z0,z1,y0,y1,ix,iz,c)=>{const b=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],t=[[x0+ix,y1,z0+iz],[x1-ix,y1,z0+iz],[x1-ix,y1,z1-iz],[x0+ix,y1,z1-iz]],v=[];
    dortgen(v,b[1],b[0],t[0],t[1]);dortgen(v,b[3],b[2],t[2],t[3]);dortgen(v,b[2],b[1],t[1],t[2]);dortgen(v,b[0],b[3],t[3],t[0]);dortgen(v,t[0],t[3],t[2],t[1]);geo(l,v,c)};
  // kırmızı kırma çatı: saçak altı, gövde, mahya ve kiremit sıraları
  const cati=(x0,x1,z0,z1,y,h)=>{const dx=(x1-x0)/2,dz=(z1-z0)/2,m=Math.min(dx,dz),ix=dx<=dz?dx:m,iz=dz<=dx?dz:m;kirma(EXT,x0,x1,z0,z1,y,y+h,ix,iz,KIRMIZI);B(EXT,x0,x1,y-.16,y+.02,z0,z1,BEYAZ);
    for(let i=1;i<6;i++){const f=i/6,yy=y+h*f,a=x0+ix*f,b=x1-ix*f,c=z0+iz*f,d=z1-iz*f;for(const z of[c,d])bx(EXT,b-a,.05,.09,(a+b)/2,yy+.02,z,KIREMIT);for(const x of[a,b])bx(EXT,.09,.05,d-c,x,yy+.02,(c+d)/2,KIREMIT)}
    B(EXT,x0+ix-.15,x1-ix+.15,y+h-.05,y+h+.16,z0+iz-.15,z1-iz+.15,KIREMIT)};
  // üçgen prizma: taban en 1, yükseklik 1, derinlik 1 (ekseni z)
  const uc=(()=>{const l=[];const v=[];dortgen(v,[-.5,0,-.5],[-.5,0,.5],[0,1,.5],[0,1,-.5]);dortgen(v,[.5,0,.5],[.5,0,-.5],[0,1,-.5],[0,1,.5]);geo(l,v,0xffffff);const a=[];a.push(-.5,0,.5,.5,0,.5,0,1,.5,.5,0,-.5,-.5,0,-.5,0,1,-.5);geo(l,a,0xffffff);return l})();
  const prizma=(l,x,y,z,ry,w,h,d,cCati,cAlin)=>{put(l,uc[0],x,y,z,cCati,0,ry,0,w,h,d);put(l,uc[1],x,y,z,cAlin,0,ry,0,w,h,d)};
  // yatay çokgen levha
  const levha=(l,pts,y0,y1,c)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false});g.rotateX(PI/2);put(l,g,0,y1,0,c)};
  // pencere: camı ve (ayrıntı olarak) doğraması
  const pencere=(x,y,z,ry,w,h,dis=.06)=>{bx(CAM[hash(x*3.1+y,z*1.7)<.4?1:0],w,h,.04,x,y,z,CAM_R,0,ry);CER.push([x+Math.sin(ry)*dis,y,z+Math.cos(ry)*dis,ry,w/2.3,h/1.9])};
  /* ---------- ana bina dış duvarları ---------- */
  const G=K.govde.map(p=>[p[0]-RX,p[1]-RZ]),TIP=['std','genis','cam','std','std','std','dolu','orta','dolu','std','std'],KAPI={7:3,2:2.6},UST=14.4;
  G.forEach((a,no)=>{
    const b=G[(no+1)%G.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,nx=dz,nz=-dx,th=Math.atan2(nx,nz),tip=TIP[no],kap=KAPI[no];
    const P=(u,o=0)=>[a[0]+dx*u+nx*o,a[1]+dz*u+nz*o],E=(l,u0,u1,y0,y1,o,t,c)=>{if(u1-u0<.01)return;const[x,z]=P((u0+u1)/2,o);bx(l,u1-u0,y1-y0,t,x,(y0+y1)/2,z,c,0,th)};
    const Ec=(u0,u1,y0,h)=>{const[x,z]=P((u0+u1)/2);kutu(x,z,u1-u0,.3,th,y0,h,1)};
    const n=tip=='orta'?3:tip=='cam'?5:Math.max(1,Math.round(L/(tip=='genis'?4.2:3.5))),bw=L/n,ww0=tip=='orta'?1.3:tip=='genis'?bw-.9:tip=='cam'?bw-.06:Math.min(2.35,bw-.75),pen=tip!='dolu'&&bw>1.6;
    const kb=kap?[L/2-kap/2,L/2+kap/2]:null;
    for(let k=0;k<4;k++){const y=k*3.6,alt=tip=='cam'?.14:.95,ust=tip=='cam'?3.5:2.85;
      if(!pen){E(EXT,-.14,L+.14,y,y+3.6,0,.3,KREM)}
      else{let u=-.14;for(let i=0;i<n;i++){const orta=tip=='orta',m=orta?[1.3,5,8.7][i]:bw*(i+.5),ww=orta?[1.3,4.5,1.3][i]:ww0,kapida=kb&&!k&&i==(n-1)/2;
          if(kapida){E(EXT,u,kb[0],y,y+3.6,0,.3,KREM);E(EXT,kb[0],kb[1],y+2.85,y+3.6,0,.3,KREM);u=kb[1];continue}
          E(EXT,u,m-ww/2,y+alt,y+ust,0,.3,tip=='cam'?BEYAZ:KREM);u=m+ww/2;const[x,z]=P(m,tip=='cam'?.02:-.02);
          if(tip=='cam'){bx(CAM[hash(i,k)<.45?1:0],ww,ust-alt,.04,x,y+(alt+ust)/2,z,0x6f97b8,0,th);for(const s of[-ww/6,ww/6]){const[x2,z2]=P(m+s,.05);bx(DET,.05,ust-alt,.06,x2,y+(alt+ust)/2,z2,BEYAZ,0,th)}const[x3,z3]=P(m,.05);bx(DET,ww,.06,.06,x3,y+2.4,z3,BEYAZ,0,th)}
          else{pencere(x,y+1.9,z,th,ww,1.9,.1);E(DET,m-ww/2-.08,m+ww/2+.08,y+.88,y+.97,.2,.16,BEYAZ)}}
        E(EXT,u,L+.14,y+alt,y+ust,0,.3,KREM);
        const bant=(y0,y1,c)=>{if(kb&&!k&&y0<2){E(EXT,-.14,kb[0],y0,y1,0,.3,c);E(EXT,kb[1],L+.14,y0,y1,0,.3,c)}else E(EXT,-.14,L+.14,y0,y1,0,.3,c)};
        bant(y,y+alt,tip=='cam'?BEYAZ:KREM);if(!(kb&&!k))bant(y+ust,y+3.6,tip=='cam'?BEYAZ:KREM);else{E(EXT,-.14,kb[0],y+ust,y+3.6,0,.3,KREM);E(EXT,kb[1],L+.14,y+ust,y+3.6,0,.3,KREM)}}
      if(kb&&!k){Ec(-.1,kb[0],y,3.6);Ec(kb[1],L+.1,y,3.6)}else Ec(-.1,L+.1,y,3.6);
      if(k&&tip!='dolu')E(EXT,-.1,L+.1,y-.16,y+.14,tip=='cam'?.25:.2,.12,BEYAZ)}
    // beyaz dikmeler (pilastr) ve cam cephenin payandaları
    if(pen)for(let i=0;i<=n;i++){const u=clamp(tip=='orta'?[0,2.45,7.55,10][i]:bw*i,.2,L-.2);if(tip=='cam')E(EXT,u-.09,u+.09,0,UST,.4,.55,BEYAZ);else{E(EXT,u-.24,u+.24,0,UST-.3,.25,.22,BEYAZ);E(DET,u-.31,u+.31,UST-.62,UST-.34,.28,.3,BEYAZ);E(DET,u-.31,u+.31,0,.7,.28,.28,GRI)}}
    if(kb){E(EXT,-.1,kb[0],0,.5,.18,.08,GRI);E(EXT,kb[1],L+.1,0,.5,.18,.08,GRI)}else E(EXT,-.1,L+.1,0,.5,.18,.08,GRI);
    E(EXT,-.65,L+.65,14.02,14.28,.38,.75,BEYAZ);E(EXT,-.75,L+.75,14.28,14.52,.42,.9,BEYAZ);E(EXT,-.2,L+.2,13.55,14.02,.2,.12,BEYAZ);
    if(tip=='orta'||tip=='cam'){E(EXT,-.2,L+.2,14.5,tip=='cam'?15.6:15.35,0,.35,KREM);E(EXT,-.4,L+.4,tip=='cam'?15.6:15.35,tip=='cam'?15.82:15.55,.05,.55,BEYAZ)}
  });
  /* ---------- döşemeler ve tavanlar ---------- */
  const ZEMIN=[[-47,-9,-23,43],[-23,22,12,43],[-23,43,-13,44.15]],delik=K.merdivenler.map(m=>[m.x0-RX,m.z0-RZ,m.x1-RX,m.z1-RZ]);
  const cikar=(r,h)=>{if(h[0]>=r[2]||h[2]<=r[0]||h[1]>=r[3]||h[3]<=r[1])return[r];const o=[];if(r[1]<h[1])o.push([r[0],r[1],r[2],h[1]]);if(h[3]<r[3])o.push([r[0],h[3],r[2],r[3]]);const a=Math.max(r[1],h[1]),b=Math.min(r[3],h[3]);if(r[0]<h[0])o.push([r[0],a,h[0],b]);if(h[2]<r[2])o.push([h[2],a,r[2],b]);return o};
  for(let k=0;k<=4;k++){const ust=k*3.6+.12;let R=ZEMIN;if(k>0&&k<4)for(const h of delik)R=R.flatMap(r=>cikar(r,h));
    for(const[x0,z0,x1,z1]of R){if(k<4){B(IC,x0,x1,ust-.07,ust,z0,z1,k?MERMER:0xdcd7cc);bas(x0,z0,x1,z1,ust)}if(k)B(IC,x0,x1,ust-.16,ust-.07,z0,z1,TAVAN)}
    const uc3=[[-23,12],[-13,22],[-23,22]];if(k<4)levha(IC,uc3,ust-.07,ust,k?MERMER:0xdcd7cc);if(k)levha(IC,uc3,ust-.16,ust-.07,TAVAN);
    if(k<4){for(let i=0;i<10;i++)bas(-23,12+i,-23+i+.6,13+i,ust);
      // zemin derzleri ve koridor şeridi
      for(let x=-45;x<12;x+=2.4)B(DET,x,x+.02,ust,ust+.004,31.15,33.85,0xbcb7ab);for(const z of[31.35,33.65])B(DET,-46.8,11.8,ust,ust+.005,z,z+.08,0x8d9a96);for(const x of[-26.65,-23.45])B(DET,x,x+.08,ust,ust+.005,-3.4,31,0x8d9a96)}}
  for(let k=0;k<4;k++){const y=k*3.6+3.555;for(let x=-43;x<10;x+=6)B(basligi,x,x+1.2,y-.015,y,32.2,32.8,0xfffbea);for(const z of[3,11,19,27])B(basligi,-25.3,-24.7,y-.015,y,z,z+1.2,0xfffbea);for(const z of[27,38])B(basligi,-18.6,-17.4,y-.015,y,z,z+.6,0xfffbea)}
  /* ---------- iç bölme duvarları ---------- */
  const IW=(k,eks,v,a,b,kapilar=[],t=.2)=>{const y=k*3.6,par=(u0,u1,y0,y1,carp)=>{if(u1-u0<.02)return;const[x0,x1,z0,z1]=eks=='x'?[u0,u1,v-t/2,v+t/2]:[v-t/2,v+t/2,u0,u1];B(IC,x0,x1,y+y0,y+y1,z0,z1,ICDUVAR);if(carp){col(x0,x1,y,y+3.6,z0,z1,1);B(DET,x0-.012,x1+.012,y+.12,y+.24,z0-.012,z1+.012,0x8a8478)}};
    let u=a;for(const m of kapilar){if(m<a||m>b)continue;par(u,m-.65,.12,3.52,1);par(m-.65,m+.65,2.45,3.52,0);u=m+.65;
      for(const s of[-1,1]){const p=m+s*.68;eks=='x'?B(DET,p-.06,p+.06,y+.12,y+2.5,v-t/2-.03,v+t/2+.03,0x7a5a3c):B(DET,v-t/2-.03,v+t/2+.03,y+.12,y+2.5,p-.06,p+.06,0x7a5a3c)}
      eks=='x'?B(DET,m-.74,m+.74,y+2.45,y+2.55,v-t/2-.03,v+t/2+.03,0x7a5a3c):B(DET,v-t/2-.03,v+t/2+.03,y+2.45,y+2.55,m-.74,m+.74,0x7a5a3c)}
    par(u,b,.12,3.52,1)};
  const asar=(k,x,z)=>K.odalar.some(o=>o.kat==k&&o.x0<RX+x-.2&&o.x1>RX+x+.2&&o.z0<RZ+z&&o.z1>RZ+z);// iki odayı birleştiren oda
  for(let k=0;k<4;k++){
    IW(k,'x',31,-46.85,-30.4,[-34]);IW(k,'x',31,-13,11.85,[-6.5,5.5]);IW(k,'x',34,-46.85,-23,[-40,-29]);IW(k,'x',34,-13,11.85,[-6.5,5.5]);
    IW(k,'z',-27,-8.85,22,[-3,7,17]);IW(k,'x',22,-46.85,-27);IW(k,'x',12,-46.85,-27);if(!asar(k,-40,1.6))IW(k,'x',1.6,-46.85,-27);
    IW(k,'z',-35,34,42.85);IW(k,'z',-23,34,43);IW(k,'z',-13,34,43);IW(k,'z',-13,22,31);if(!asar(k,-.5,38))IW(k,'z',-.5,34,42.85);if(!asar(k,-.5,26))IW(k,'z',-.5,22.15,31);
    for(const m of delik){const[x0,z0,x1,z1]=m,o=(x0+x1)/2;IW(k,'z',x0,z0,z1);IW(k,'z',x1,z0,z1);IW(k,'x',z0,x0,x1);IW(k,'z',o,z0+1.8,z1,[],.12)}}
  /* ---------- merdivenler ---------- */
  const R=1.8/11,korkuluk=(x0,x1,y,z)=>{B(DET,x0,x1,y+1,y+1.07,z-.03,z+.03,0x6b4a30);for(let x=x0+.05;x<x1;x+=.3)B(DET,x,x+.04,y,y+1,z-.015,z+.015,0x8f9498)};
  for(const[x0,z0,x1,z1]of delik){const o=(x0+x1)/2,a=[x0+.1,o-.06],b=[o+.06,x1-.1];
    for(let k=0;k<3;k++){const t=k*3.6+.12;
      for(let i=0;i<11;i++)for(const[[u0,u1],za,y]of[[a,z1-.3*(i+1),t+R*(i+1)],[b,z1-3.3+.3*i,t+1.8+R*(i+1)]]){B(IC,u0,u1,y-.3,y,za,za+.3,0xbfb9ab);bas(u0,za,u1,za+.3,y);B(DET,u0,u1,y,y+.008,za+(u0<o?.25:0),za+(u0<o?.3:.05),0x55504a)}
      B(IC,x0+.1,x1-.1,t+1.62,t+1.8,z0+.1,z1-3.3,0xbfb9ab);bas(x0,z0,x1,z1-3.3,t+1.8);
      const egim=Math.atan2(1.8,3.3),boy=Math.hypot(1.8,3.3);for(const[x,s,y0]of[[o-.12,1,t],[o+.12,-1,t+1.8]])bx(DET,.07,.07,boy,x,y0+.9+1.0,z1-1.65,0x6b4a30,s*egim)}
    col(o,x1,0,2.8,z1-.05,z1+.05,1);korkuluk(b[0],b[1],.12,z1);col(x0,o,10.8,14.4,z1-.05,z1+.05,1);korkuluk(a[0],a[1],10.92,z1)}
  /* ---------- çatılar ---------- */
  cati(-47.8,-29,21.2,43.8,14.5,3.6);cati(-47.8,-22.2,-9.8,22.6,14.5,3.4);cati(-17,12.8,21.2,43.8,14.5,3.6);
  B(EXT,-29,-17,14.42,15.2,21.6,43.4,0x9aa0a4);B(EXT,-28.6,-17.4,15.2,15.28,22,43,0x8b9196);for(const[x,z]of[[-26,27],[-21,35],[-25,39]]){B(EXT,x-.8,x+.8,15.28,15.9,z-.6,z+.6,0xc7cbce)}
  levha(EXT,[[-23,12],[-13,22],[-13,23],[-23,23]],14.4,14.75,0x9aa0a4);B(EXT,-23,-13,14.5,15.5,43.9,44.35,KREM);
  // çatı pencereleri: güneyde üç, batıda üç
  for(const x of[-11,-2.5,6]){const z=40.4;B(EXT,x-1,x+1,15,16.1,z-1,z,BEYAZ);prizma(EXT,x,16.1,z-1.3,0,2.5,.9,3,KIRMIZI,BEYAZ);pencere(x,15.6,z+.03,0,1.2,.75,.04)}
  for(const z of[-3,6,15]){const x=-44.6;B(EXT,x,x+1,15,16.1,z-1,z+1,BEYAZ);prizma(EXT,x+1.3,16.1,z,PI/2,2.5,.9,3,KIRMIZI,BEYAZ);pencere(x-.03,15.6,z,-PI/2,1.2,.75,.04)}
  /* ---------- konferans salonu: üç katlı kademeli çatı ---------- */
  const salon=(x0,x1,z0,z1,y0,y1,n=1)=>{B(EXT,x0,x1,y0,y1,z0,z1,KREM);B(EXT,x0-.15,x1+.15,y1-.25,y1,z0-.15,z1+.15,BEYAZ);
    const h=Math.min(2.4,(y1-y0)-.7),y=(y0+y1)/2-.05;for(let x=x0+2;x<x1-1.5;x+=3.5)for(const[z,ry]of[[z0-.03,PI],[z1+.03,0]])pencere(x,y,z,ry,1.9,h);for(let z=z0+2;z<z1-1.5;z+=3.5)for(const[x,ry]of[[x0-.03,-PI/2],[x1+.03,PI/2]])pencere(x,y,z,ry,1.9,h)};
  salon(-50,-15,-35,-9.4,0,5);col(-50,-15,0,12,-35,-9.4);
  for(const[x0,x1,z0,z1,y]of[[-50,-15,-35,-9.4,5],[-46,-19,-31.4,-13,7.5],[-42,-23,-27.4,-17,9.9]]){const s=y<9;if(y>5)salon(x0,x1,z0,z1,y-1.15,y);
    kirma(EXT,x0-.9,x1+.9,z0-.9,z1+.9,y,y+(s?1.4:2),s?4.8:(x1-x0)/2-3,s?4.8:(z1-z0)/2+.9,KIRMIZI);B(EXT,x0-.9,x1+.9,y-.14,y+.02,z0-.9,z1+.9,BEYAZ)}
  /* ---------- gri çatılı iki büyük salon ---------- */
  for(const[x0,x1]of[[-60,-28.5],[-24.5,6]]){const o=(x0+x1)/2,w=x1-x0;salon(x0,x1,-75,-35.3,0,5);col(x0,x1,0,9,-75,-35.3);
    prizma(EXT,o,5,-55.15,0,w+.7,3,40.6,0x969da2,KREM);for(let i=1;i<14;i++)for(const s of[-1,1]){const u=(w+.7)/2;bx(EXT,Math.hypot(u,3),.06,.08,o+s*u/2,6.54,-75.4+i*3,0x767d83,0,0,-s*Math.atan2(3,u))}
    // güney alınlığında üçgen camlar
    const z=-34.8,v=[];v.push(o-7,5.5,z,o+7,5.5,z,o,7.45,z);geo(CAM[0],v,CAM_R);for(let i=-2;i<=2;i++){const h=1.95*(1-Math.abs(i)*2.8/7);B(DET,o+i*2.8-.05,o+i*2.8+.05,5.5,5.5+h,z,z+.06,BEYAZ)}B(DET,o-7.1,o+7.1,5.4,5.52,z,z+.08,BEYAZ);for(const s of[-1,1])bx(DET,7.3,.14,.08,o+s*3.5,6.48,z+.03,BEYAZ,0,0,-s*Math.atan2(1.95,7))}
  /* ---------- sundurmalar ve kapılar ---------- */
  const yazilar={AVRUPA:[0,0,1024,128],SAGLIK:[1024,0,1024,128],AD:[0,128,2048,128],POSTER:[0,256,512,640],MUHUR:[512,256,512,512],YATAY:[1024,256,1024,566]};
  const tabela=(ad,x,y,z,ry,w,h)=>{const[u,v,uw,vh]=yazilar[ad],g=new THREE.PlaneGeometry(1,1),a=g.attributes.uv;for(let i=0;i<4;i++)a.setXY(i,(u+a.getX(i)*uw)/2048,1-(v+(1-a.getY(i))*vh)/1024);put(YAZ,g,x,y,z,0xffffff,0,ry,0,w,h,1)};
  const kapilar=[];
  K.girisler.forEach((g,no)=>{const x=g.x-RX,z=g.z-RZ,th=g.aci,s=Math.sin(th),c=Math.cos(th),P=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
    const E=(l,u,v,y0,y1,w,d,r)=>{const[a,b]=P(u,v);bx(l,w,y1-y0,d,a,(y0+y1)/2,b,r,0,th)};
    E(EXT,0,2.45,0,.1,7.6,4.9,0xb8b2a6);E(EXT,0,2.55,3.3,3.5,7.2,4.9,BEYAZ);E(EXT,0,2.55,3.5,4.12,7,4.7,BEYAZ);E(EXT,0,2.55,4.12,4.3,7.6,5.2,BEYAZ);E(EXT,0,2.55,4.3,4.36,7,4.6,GRI);
    for(const u of[-3.1,-1.9,1.9,3.1]){const[a,b]=P(u,4.6);cy(EXT,.19,3.2,a,1.7,b,BEYAZ);E(EXT,u,4.6,.1,.38,.52,.52,BEYAZ);E(EXT,u,4.6,3.1,3.32,.5,.5,BEYAZ);kutu(a,b,.34,.34,th,0,3.3,1)}
    const[tx,tz]=P(0,4.91);tabela(no?'SAGLIK':'AVRUPA',tx,3.81,tz,th,6.4,.62);
    // kapı kasası, kanatlar
    for(const u of[-g.en/2-.06,g.en/2+.06])E(EXT,u,.05,.1,2.85,.14,.42,KOYU);E(EXT,0,.05,2.78,2.9,g.en+.26,.42,KOYU);
    const o=kutu(x,z,g.en,.16,th,0,3,1),kp={o,acik:0,a:0,x,z,th,en:g.en};kapilar.push(kp);g.open=false;
    const[ix,iz]=P(0,0);it(new V3(RX+ix,TB+1.3,RZ+iz),()=>kp.acik?'Kapıyı kapat':'Kapıyı aç',()=>{kp.acik^=1;g.open=!!kp.acik;o.h=kp.acik?-1e4:3;snd.door()},2.6);
    const[lx,lz]=P(0,2.5),lm=lamba(0xffe2b0,0,12);lm.position.set(RX+lx,TB+3,RZ+lz);scene.add(lm);ISIK.push([lm,0,14]);
    E(DET,0,2.55,3.26,3.3,.9,.9,0xfff3d0)});
  // cam cephede Türk bayrağı ve Atatürk posteri
  const cph=(u,o)=>[-18+.7071*u+.7071*o,17+.7071*u-.7071*o],CTH=3*PI/4;
  {const[x,z]=cph(0,.75);tabela('POSTER',x,9.1,z,CTH,4.4,5.5);const[x2,z2]=cph(0,.7);bx(EXT,4.65,5.75,.05,x2,9.1,z2,BEYAZ,0,CTH)}
  /* ---------- zemin, yollar ---------- */
  B(EXT,-62,46,-3,.02,-76,66,CIM);bas(-62,-76,46,66,.02);
  const dose=(x0,x1,z0,z1,c,ara)=>{B(EXT,x0,x1,0,.05,z0,z1,c);noGrass.push([RX+x0-.4,RX+x1+.4,RZ+z0-.4,RZ+z1+.4]);if(ara){for(let x=x0+ara;x<x1;x+=ara)B(DET,x,x+.05,.05,.056,z0,z1,0x9a9284);for(let z=z0+ara;z<z1;z+=ara)B(DET,x0,x1,.05,.057,z,z+.05,0x9a9284)}};
  dose(-22,-14,44,49.5,TAS,1.6);dose(-48,13,43.4,46,0xaaa498);dose(-22,15,49.5,60,TAS,2.4);dose(-19.5,-16.5,60,66,TAS,0);dose(12,46,38,48,0xa9a397,2.6);
  dose(-23,17,-9,22,TAS,3);dose(-14.9,17,-35,-9,0x77777a);dose(13,17,22,38,TAS,2);
  for(let x=-8;x<=14;x+=3.2)B(DET,x,x+.1,.05,.058,-33,-28,0xe8e6de);
  noGrass.push([RX-50,RX+13,RZ-35,RZ+45],[RX-60,RX+7,RZ-76,RZ-34],[RX+18,RX+35,RZ-12,RZ+17]);
  /* ---------- havuz ---------- */
  const HV=[[-10,-1],[-5,-4],[2,-3.4],[8,-1],[9.5,4],[7.5,8],[10,13],[7,17.5],[1,18],[-4,15.5],[-9,16],[-9.5,11],[-7,7],[-11,3]];
  HV.forEach((a,i)=>{const b=HV[(i+1)%HV.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),th=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;bx(EXT,L+.3,.3,.55,x,.15,z,0xd9d4c6,0,th);kutu(x,z,L,.45,th,0,.5)});
  levha(EXT,HV,.04,.07,0x1b9fa8);
  const suG=new THREE.ShapeGeometry(new THREE.Shape(HV.map(p=>new THREE.Vector2(p[0],p[1]))));suG.rotateX(PI/2);{const i=suG.index.array;for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}suG.computeVertexNormals();if(suG.attributes.normal.getY(0)<0){for(let k=0;k<i.length;k+=3){const t=i[k];i[k]=i[k+1];i[k+1]=t}suG.computeVertexNormals()}}
  /* ---------- basket sahası, tel çit ---------- */
  const AGL=(x0,z0,x1,z1,y0,y1)=>{const v=[],L=Math.hypot(x1-x0,z1-z0),g=new THREE.BufferGeometry();dortgen(v,[x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y1,z0]);g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const u=L/.6,w=(y1-y0)/.6;g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,u,0,u,w,0,0,u,w,0,w],2));g.computeVertexNormals();AG.push(g);
    const n=Math.ceil(L/2.5);for(let i=0;i<=n;i++)cy(DET,.045,y1,x0+(x1-x0)*i/n,y1/2,z0+(z1-z0)*i/n,0x6d7478);bx(DET,L,.06,.06,(x0+x1)/2,y1,(z0+z1)/2,0x6d7478,0,Math.atan2(-(z1-z0),x1-x0));kutu((x0+x1)/2,(z0+z1)/2,L,.12,Math.atan2(-(z1-z0),x1-x0),0,y1)};
  B(EXT,19,33,0,.06,-10,15,0x3f8a5c);B(EXT,20,32,.06,.065,-9,14,0x4d9b69);
  for(const[x0,x1,z0,z1]of[[20,32,-9,-8.9],[20,32,13.9,14],[20,20.1,-9,14],[31.9,32,-9,14],[20,32,2.45,2.55]])B(DET,x0,x1,.065,.07,z0,z1,0xf0f0ea);
  {const t=new THREE.TorusGeometry(1.8,.05,3,24);put(DET,t,26,.07,2.5,0xf0f0ea,PI/2)}
  for(const[z,s]of[[-8.3,1],[13.3,-1]]){cy(DET,.08,3.2,26,1.6,z-s*.3,0x55595e);B(DET,25.1,26.9,2.8,3.9,z-.04,z+.04,0xf4f4f4);put(DET,new THREE.TorusGeometry(.23,.025,4,16),26,3.0,z+s*.28,0xd9672b,PI/2);kutu(26,z-s*.3,.2,.2,0,0,3)}
  AGL(19,-10,33,-10,0,3.5);AGL(33,-10,33,15,0,3.5);AGL(33,15,19,15,0,3.5);AGL(19,15,19,5,0,3.5);AGL(19,1.6,19,-10,0,3.5);
  /* ---------- bayrak direği, güvenlik kulübesi, bariyer, çevre ---------- */
  cy(DET,.16,22,33,11,25,0xd8dade);put(DET,new THREE.IcosahedronGeometry(1,1),33,22.1,25,0xd9b44a,0,0,0,.26,.26,.26);cy(EXT,1.1,.5,33,.25,25,0xd9d4c6);kutu(33,25,1.8,1.8,0,0,2);
  B(EXT,40,43.4,0,1,33.5,36.9,BEYAZ);B(EXT,40,43.4,2.3,2.8,33.5,36.9,BEYAZ);B(EXT,39.6,43.8,2.8,3,33.1,37.3,KIRMIZI);
  for(const[x,z]of[[40.1,33.6],[43.3,33.6],[40.1,36.8],[43.3,36.8]])B(EXT,x-.1,x+.1,1,2.3,z-.1,z+.1,BEYAZ);
  for(const[x,y,z,ry]of[[41.7,1.65,33.55,PI],[41.7,1.65,36.85,0],[40.05,1.65,35.2,-PI/2],[43.35,1.65,35.2,PI/2]])bx(CAM[0],3,1.3,.04,x,y,z,CAM_R,0,ry);
  col(40,43.4,0,3,33.5,36.9);bx(EXT,.5,1.1,.5,44,.55,38.3,0xd7a528);bx(EXT,.3,1,.3,44,.5,48.2,KOYU);
  const barO=kutu(44,43.2,.3,9.4,0,0,1.2);
  tabela('YATAY',41.7,3.55,36.9,0,1.9,1.05);B(EXT,40.7,42.7,3,4.1,36.7,36.86,BEYAZ);
  // çevre duvarı ve parmaklık (güney ve doğu)
  const parmak=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),th=Math.atan2(-(z1-z0),x1-x0),x=(x0+x1)/2,z=(z0+z1)/2;bx(EXT,L,.6,.3,x,.3,z,0xcfc8b6,0,th);bx(DET,L,.06,.06,x,1.45,z,0x2f3a36,0,th);
    const n=Math.round(L/.35);for(let i=0;i<=n;i++)bx(DET,.035,.9,.035,x0+(x1-x0)*i/n,1.05,z0+(z1-z0)*i/n,0x2f3a36);const m=Math.round(L/4);for(let i=0;i<=m;i++)B(EXT,x0+(x1-x0)*i/m-.2,x0+(x1-x0)*i/m+.2,0,1.6,z0+(z1-z0)*i/m-.2,z0+(z1-z0)*i/m+.2,BEYAZ);kutu(x,z,L,.3,th,0,1.6)};
  parmak(-61.5,65.5,-20,65.5);parmak(-16,65.5,45.5,65.5);parmak(45.5,65.5,45.5,48.6);parmak(45.5,37.6,45.5,-75.5);
  /* ---------- banklar, lambalar, çöp kutuları, öğrenciler, otopark ---------- */
  const bank=(x,z,ry)=>{const s=Math.sin(ry),c=Math.cos(ry),E=(u,v,y,w,h,d,r)=>bx(DET,w,h,d,x+c*u+s*v,y,z-s*u+c*v,r,0,ry);for(let i=0;i<3;i++)E(0,-.14+i*.15,.46,1.9,.05,.12,0x8a5a34);for(let i=0;i<2;i++)E(0,-.25,.68+i*.18,1.9,.13,.04,0x8a5a34);for(const u of[-.8,.8]){E(u,0,.23,.08,.46,.46,0x333a3f);E(u,-.26,.7,.07,.55,.06,0x333a3f)}kutu(x,z,1.9,.55,ry,0,.9)};
  for(const[x,z,r]of[[-9,60.8,PI],[6,60.8,PI],[-30,50,0],[-38,50,0],[15.8,8,-PI/2],[15.8,-2,-PI/2],[-14,-6,0],[13,30,-PI/2]])bank(x,z,r);
  for(const[x,z]of[[-11.5,60.8],[9,60.8],[-23,49],[15.8,12],[-10,-6]]){cy(DET,.24,.8,x,.4,z,0x2f5a45);cy(DET,.27,.08,x,.84,z,KOYU)}
  for(const[x,z]of[[-24,52],[-24,60],[17,52],[17,60],[-12,60.5],[4,49.8],[16,28],[16,-6],[-21,-7],[38,36],[38,49.5],[-40,60]]){cy(DET,.07,3.8,x,1.9,z,0x2f3a36);cy(DET,.16,.3,x,.15,z,0x2f3a36);bx(DET,.5,.08,.5,x,4.22,z,0x2f3a36);bx(basligi,.34,.36,.34,x,3.98,z,0xfff1c8);kutu(x,z,.2,.2,0,0,4)}
  for(const[x,z]of[[-24,56],[17,56],[4,49.8],[16,-6]]){const l=lamba(0xffd9a0,0,18);l.position.set(RX+x,TB+3.8,RZ+z);scene.add(l);ISIK.push([l,0,16])}
  const ogrenci=(x,z,ry,ust,alt,y=0)=>{const s=Math.sin(ry),c=Math.cos(ry),P=(u,v)=>[x+c*u+s*v,z-s*u+c*v],E=(u,v,h,w,yk,d,r,rx=0)=>{const[a,b]=P(u,v);bx(DET,w,yk,d,a,y+h,b,r,rx,ry)};
    for(const u of[-.13,.13]){E(u,.24,.13,.15,.15,.52,alt);E(u,.55,.16,.14,.14,.36,alt,-.7);E(u*1.9,.05,.38,.09,.42,.1,ust,-.35)}E(0,-.05,.42,.42,.56,.24,ust,-.08);const[a,b]=P(0,-.08),ik=new THREE.IcosahedronGeometry(1,1);put(DET,ik,a,y+.88,b,0xd9a886,0,0,0,.13,.15,.13);put(DET,ik,a,y+.97,b,[0x2a1c14,0x4a3020,0x151515][Math.floor(hash(x,z)*3)],0,0,0,.145,.11,.145)};
  for(const[x,z,r,u,a]of[[-34,56,.4,0xb8433a,0x2d3a55],[-32.8,56.6,-.9,0x2f6d8f,0x333333],[-33.9,57.6,2.8,0xe0d8c8,0x2d3a55],[26,56,1.2,0x3f7d54,0x222a38],[27.2,55.2,-.4,0xd9a23a,0x3a3a42],[-9,54,3.3,0x6a4c86,0x2d3a55]])ogrenci(x,z,r,u,a,.02);
  for(const[x,z,r,c]of[[-6,-30.5,0,0xb23a34],[.4,-30.5,0,0xdfe2e5],[6.8,-30.5,0,0x2b4f7c],[13.2,-30.5,0,0x33363b]]){B(DET,x-.9,x+.9,.38,.95,z-2.1,z+2.1,c);kirma(DET,x-.86,x+.86,z-1.1,z+1.3,.95,1.48,.14,.42,0x27343f);B(DET,x-.72,x+.72,1.47,1.52,z-.68,z+.88,c);for(const a of[-.82,.82])for(const b of[-1.35,1.35])cy(DET,.34,.24,x+a,.34,z+b,0x181a1c,0,0,PI/2);col(x-.9,x+.9,0,1.5,z-2.1,z+2.1)}
  /* ---------- I ♥ KOSTÜ ---------- */
  {const YS=0x1d6b3c,IX=0,IZ=62.3,ry=PI/5,s=Math.sin(ry),c=Math.cos(ry),V=(x,y)=>new THREE.Vector2(x,y);
    const harf=(sh,u,r)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:.28,bevelEnabled:false,curveSegments:10});g.translate(u,0,-.14);const m=new THREE.Matrix4().makeRotationY(ry).setPosition(IX,.58,IZ);g.applyMatrix4(m);put(DET,g,0,0,0,r)};
    const cokgen=p=>new THREE.Shape(p.map(a=>V(...a)));
    // çizgiyi kalınlaştırıp harf yap
    const serit=(p,t)=>{const a=[],b=[];p.forEach((q,i)=>{const o=p[Math.max(0,i-1)],r=p[Math.min(p.length-1,i+1)],L=Math.hypot(r[0]-o[0],r[1]-o[1])||1,nx=-(r[1]-o[1])/L*t/2,ny=(r[0]-o[0])/L*t/2;a.push([q[0]+nx,q[1]+ny]);b.push([q[0]-nx,q[1]-ny])});return cokgen(a.concat(b.reverse()))};
    const yay=(cx,cy,rx,ry2,a,b,n=14)=>Array.from({length:n+1},(_,i)=>{const t=(a+(b-a)*i/n)*PI/180;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry2]});
    let u=-2.45;
    harf(cokgen([[0,0],[.23,0],[.23,1.2],[0,1.2]]),u,YS);u+=.38;
    const kalp=(cx,cy,k,P)=>{P.moveTo(cx,cy-.56*k);P.bezierCurveTo(cx-.2*k,cy-.36*k,cx-.56*k,cy-.12*k,cx-.56*k,cy+.2*k);P.bezierCurveTo(cx-.56*k,cy+.62*k,cx-.1*k,cy+.66*k,cx,cy+.3*k);P.bezierCurveTo(cx+.1*k,cy+.66*k,cx+.56*k,cy+.62*k,cx+.56*k,cy+.2*k);P.bezierCurveTo(cx+.56*k,cy-.12*k,cx+.2*k,cy-.36*k,cx,cy-.56*k);return P};
    {const h=kalp(.54,.62,1,new THREE.Shape);h.holes.push(kalp(.54,.64,.6,new THREE.Path));harf(h,u,0xd3262f)}u+=1.18;
    harf(cokgen([[0,0],[.21,0],[.21,.45],[.34,.6],[.63,0],[.88,0],[.49,.76],[.86,1.2],[.6,1.2],[.21,.72],[.21,1.2],[0,1.2]]),u-.05,YS);u+=.9;
    {const o=new THREE.Shape;o.absellipse(.4,.6,.4,.61,0,PI*2);const h=new THREE.Path;h.absellipse(.4,.6,.19,.41,0,PI*2,true);o.holes.push(h);harf(o,u,YS)}u+=.88;
    harf(serit([...yay(.31,.89,.22,.21,25,270),...yay(.31,.47,.24,.22,90,-150).slice(1)],.19),u,YS);u+=.68;
    harf(cokgen([[.22,0],[.44,0],[.44,1],[.66,1],[.66,1.2],[0,1.2],[0,1],[.22,1]]),u,YS);u+=.73;
    harf(serit([[.1,1.2],...yay(.37,.38,.27,.28,180,360),[.64,1.2]],.2),u,YS);for(const a of[.2,.52])harf(cokgen([[a-.08,1.26],[a+.08,1.26],[a+.08,1.42],[a-.08,1.42]]),u,YS);
    bx(DET,5.3,.56,.46,IX,.3,IZ,0x35393d,0,ry);tabela('AD',IX+s*.24,.3,IZ+c*.24,ry,5.15,.322);kutu(IX,IZ,5.3,.5,ry,0,1.8)}
  /* ---------- ağaçlar ---------- */
  const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
  const palmiye=()=>{const l=[];for(let i=0;i<14;i++)put(l,gCyl8,0,.2+i*.4,0,i%2?0x6e5638:0x594428,0,0,0,.33-.007*i+(i%2)*.04,.42,.33-.007*i+(i%2)*.04);
    put(l,new THREE.IcosahedronGeometry(1,0),0,5.7,0,0x7a6038,0,0,0,.5,.55,.5);for(let i=0;i<10;i++){const a=i*.63;bx(l,.16,1.1,.05,Math.cos(a)*.42,5.2,Math.sin(a)*.42,0x8a744a,Math.sin(a)*.5,0,-Math.cos(a)*.5)}
    // yelpaze yapraklar: sap ve uçta ışınsal dilimler
    for(let i=0;i<22;i++){const a=i*2.4,e=-.55+(i%7)*.28+rnd()*.15,ca=Math.cos(a),sa=Math.sin(a),d=[ca*Math.cos(e),Math.sin(e),sa*Math.cos(e)],yan=[-sa,0,ca],us=[-ca*Math.sin(e),Math.cos(e),-sa*Math.sin(e)],o=[0,5.95,0],m=[d[0]*1.25,o[1]+d[1]*1.25,d[2]*1.25];
      const v=[];v.push(o[0]+yan[0]*.04,o[1],o[2]+yan[2]*.04,o[0]-yan[0]*.04,o[1],o[2]-yan[2]*.04,...m);geo(l,v,0x5d6b2c);
      const yap=[];for(let j=-5;j<=5;j++){const b=j*.25,r=1.5-Math.abs(j)*.09,uc=[0,1,2].map(k=>m[k]+(d[k]*Math.cos(b)+yan[k]*Math.sin(b))*r+us[k]*(.05+(j&1)*.14));uc[1]-=.38;const y=[0,1,2].map(k=>m[k]+(d[k]*Math.cos(b)+yan[k]*Math.sin(b))*r*.55+us[k]*.12),g=.1;
        yap.push(...m,...[0,1,2].map(k=>y[k]-(yan[k]*Math.cos(b)-d[k]*Math.sin(b))*g),...uc,...m,...uc,...[0,1,2].map(k=>y[k]+(yan[k]*Math.cos(b)-d[k]*Math.sin(b))*g))}
      geo(l,yap,[0x3f5f27,0x4b6e2c,0x35521f][i%3])}return l};
  const servi=()=>{const l=[];cy(l,.14,1,0,.5,0,0x5a4630);cn(l,.78,1.1,0,1.15,0,0x24442a,PI);for(const[r,y,h,c]of[[.8,3.3,3.4,0x274a2a],[.68,4.4,3.2,0x2c5230],[.5,5.6,2.7,0x264829],[.3,6.7,2,0x2f5732]])cn(l,r,h,0,y,0,c);return l};
  const camAg=()=>{const l=[];cy(l,.2,3.4,0,1.7,0,0x5c4330);const g=new THREE.IcosahedronGeometry(1,0);for(let i=0;i<22;i++){const f=i/21,y=2.3+f*4.6,a=i*2.4,r=(1.5-f*1.05)*(.6+rnd()*.5),b=1.08-f*.55;put(l,g,Math.cos(a)*r,y+rnd()*.5,Math.sin(a)*r,[0x24492a,0x2b552f,0x1f3f26,0x325e33][i%4],rnd(),rnd()*3,0,b,b*.5,b)}return l};
  const ihlamur=()=>{const l=[];cy(l,.18,2.8,0,1.4,0,0x5a4430);const g=new THREE.IcosahedronGeometry(1,0);for(let i=0;i<23;i++){const y=1-2*(i+.5)/23,r=Math.sqrt(1-y*y),a=i*2.4,k=1.25+rnd()*.5,b=.68+rnd()*.38;put(l,g,Math.cos(a)*r*k,4.1+y*k*.9,Math.sin(a)*r*k,[0x3f6a2c,0x4b7a33,0x35592a,0x588538][i%4],rnd()*3,rnd()*3,0,b,b*.75,b)}put(l,g,0,4.1,0,0x3a6029,0,0,0,1.3,1.15,1.3);return l};
  const agacYeri=[[],[],[],[]],ag=(t,x,z,s=1)=>{agacYeri[t].push([x,z,s]);kutu(x,z,.4*s,.4*s,0,0,3)};
  for(const[x,z,s]of[[-43,48,1.05],[-34,49,1.2],[-26,47,1],[-10,47.5,1.15],[1,46.8,1],[8,48.2,1.25],[-39,46.5,.8],[12.6,18,.95],[14.5,1,.85],[-12,-7,.8]])ag(0,x,z,s);
  for(const[x,z,s]of[[-29.5,46.8,1.15],[-24,46,.8],[-6,46.5,1.1],[11,45,1.2],[-45,47,1],[14.8,23,.9],[14,-6,1.1],[-19,-7.5,1],[-55,40,1.2],[-56,30,1.3],[37,60,1],[-52,62,1.1]])ag(1,x,z,s);
  for(let i=0,x=-58;x<44;x+=5.6,i++)if(x<-27||x>9)ag(i%3==0?3:2,x+rnd(),62+rnd()*1.4,.85+rnd()*.35);
  for(let i=0,z=-68;z<32;z+=7,i++)ag(i%2?2:3,40+rnd()*2,z+rnd()*2,.85+rnd()*.35);
  for(let i=0,z=-30;z<58;z+=8,i++)ag(i%2?3:2,-55+rnd()*3,z+rnd()*2+4,.9+rnd()*.3);
  ag(2,13.5,12,.85);ag(1,12.5,-2,.9);ag(1,11,21,.8);ag(2,-9,-9,.8);ag(1,15,10,1.1);
  {const ik=new THREE.IcosahedronGeometry(1,0);for(let i=0,x=-45;x<12;x+=3.4,i++){if(x>-25&&x<-11)continue;put(DET,ik,x,.35,45.2,i%2?0x3d6b2a:0x4d7c30,0,i,0,.8,.5,.6);if(i%2)put(DET,ik,x+.2,.62,45.4,0xc0392f,i,0,0,.28,.2,.28)}}
  ag(3,36,-14,1);ag(3,36,6,1.1);ag(2,36,18,.9);ag(1,17.4,16,1);ag(1,-47,56,1.2);ag(2,26,60,.9);
  /* ---------- malzemeler ve ağlar ---------- */
  const grup=new THREE.Group,ince=new THREE.Group,mesh_=(g,m,ana=grup,golge=true)=>{const o=new THREE.Mesh(g,m);o.position.set(RX,TB,RZ);o.castShadow=o.receiveShadow=golge;ana.add(o);dondur(o);return o};
  const mDis=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.85),mIc=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x35332e}),mDet=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.4);
  mesh_(merge(EXT),mDis);mesh_(merge(IC),mIc);mesh_(merge(DET),mDet,ince);
  const camM=[0,1].map(()=>new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,emissive:0x101c28}));
  CAM.forEach((l,i)=>mesh_(merge(l),camM[i],grup,false).renderOrder=2);
  mesh_(suG,new THREE.MeshPhongMaterial({color:0x2cc0c4,shininess:90,transparent:true,opacity:.85}),grup,false).position.y=TB+.09;
  const isikM=new THREE.MeshBasicMaterial({vertexColors:true});mesh_(merge(basligi),isikM,ince,false);
  // doğramalar: tek geometri, çok kopya
  {const l=[],W=2.3,h=1.9;for(const y of[-h/2+.035,h/2-.035])bx(l,W,.09,.1,0,y,0,0xfbfbf8);for(const x of[-W/2+.045,-W/6,W/6,W/2-.045])bx(l,.09,h,.1,x,0,0,0xfbfbf8);bx(l,W,.05,.07,0,h*.22,0,0xfbfbf8);
    const m=new THREE.InstancedMesh(merge(l),mDet,CER.length),M=new THREE.Matrix4,Q=new THREE.Quaternion,U3=new V3(0,1,0);CER.forEach(([x,y,z,ry,sx,sy],i)=>m.setMatrixAt(i,M.compose(new V3(RX+x,TB+y,RZ+z),Q.setFromAxisAngle(U3,ry),new V3(sx,sy,1))));m.receiveShadow=true;m.computeBoundingSphere();ince.add(m);dondur(m)}
  // ağaçlar
  const yapM=snowTop(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),.35);
  [palmiye,servi,camAg,ihlamur].forEach((f,t)=>{const l=agacYeri[t],m=new THREE.InstancedMesh(merge(f()),yapM,l.length),M=new THREE.Matrix4,Q=new THREE.Quaternion,U3=new V3(0,1,0);l.forEach(([x,z,s],i)=>m.setMatrixAt(i,M.compose(new V3(RX+x,TB,RZ+z),Q.setFromAxisAngle(U3,rnd()*6.3),new V3(s,s*(.92+rnd()*.16),s))));m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();grup.add(m);dondur(m)});
  // haritanın ağaçları kampüsten kaldırılır
  {const[x0,x1,z0,z1]=K.alan;for(const l of tGrid.values())for(let i=l.length-1;i>=0;i--){const t=l[i];if(t.x>x0&&t.x<x1&&t.z>z0&&t.z<z1)l.splice(i,1)}}
  // tel çit dokusu
  {const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#8b949a';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(64,64);g.moveTo(64,0);g.lineTo(0,64);g.stroke();g.strokeRect(0,0,64,64);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
    const n=AG.reduce((s,g)=>s+g.attributes.position.count,0),o=new THREE.BufferGeometry;for(const[k,s]of[['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*s);let p=0;for(const q of AG){a.set(q.attributes[k].array,p);p+=q.attributes[k].array.length}o.setAttribute(k,new THREE.BufferAttribute(a,s))}mesh_(o,new THREE.MeshLambertMaterial({map:t,alphaTest:.35,side:THREE.DoubleSide}),ince,false)}
  // yazılar, logo ve poster: tek doku atlası
  const atlas=kostuAtlas(yazilar);
  const yaziM=new THREE.MeshLambertMaterial({map:atlas,alphaTest:.4,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.08});mesh_(merge(YAZ),yaziM,ince,false);
  // bayraklar
  const fc=document.createElement('canvas');fc.width=600;fc.height=400;kostuBayrak(fc.getContext('2d'),400);const fT=new THREE.CanvasTexture(fc);fT.colorSpace=THREE.SRGBColorSpace;fT.anisotropy=4;
  const fM=new THREE.MeshLambertMaterial({map:fT,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:fT,emissiveIntensity:.15});
  const fG=new THREE.PlaneGeometry(9,6,20,10);fG.translate(4.5,0,0);fG.userData.sk=1;const bayrak=new THREE.Mesh(fG,fM);bayrak.position.set(RX+33.15,TB+18.8,RZ+25);bayrak.rotation.y=.35;bayrak.castShadow=true;grup.add(bayrak);
  const f0=Float32Array.from(fG.attributes.position.array);
  {const g=new THREE.PlaneGeometry(2.7,1.8);g.userData.sk=1;const m=new THREE.Mesh(g,fM),[x,z]=cph(0,.8);m.position.set(RX+x,TB+13.05,RZ+z);m.rotation.y=CTH;ince.add(m);dondur(m)}
  // giriş kapıları: dört kanat
  const kanat=(()=>{const l=[];for(const y of[.06,1,2.62])bx(l,.72,.11,.07,.36,y,0,0x2e3942);for(const x of[.04,.68])bx(l,.09,2.65,.07,x,1.33,0,0x2e3942);bx(l,.62,1.55,.03,.36,1.82,0,0x7f9fb4);bx(l,.62,.9,.04,.36,.53,0,0x44525e);bx(l,.04,.4,.14,.6,1.1,0,0xd8dcdf);return merge(l)})();
  const kM=new THREE.InstancedMesh(kanat,new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x0c1218}),4);kM.castShadow=true;grup.add(kM);
  const _m=new THREE.Matrix4,_q=new THREE.Quaternion,_u=new V3(0,1,0),_p=new V3,_s=new V3;
  const kanatKoy=()=>{kapilar.forEach((k,i)=>{for(const y of[0,1]){const s=y?1:-1,u=s*k.en/2,c=Math.cos(k.th),sn=Math.sin(k.th);_p.set(RX+k.x+c*u,TB+.12,RZ+k.z-sn*u);_q.setFromAxisAngle(_u,k.th+(y?PI:0)+(y?1:-1)*k.a*1.75);_s.set(k.en/2/.73,1,1);kM.setMatrixAt(i*2+y,_m.compose(_p,_q,_s))}});kM.instanceMatrix.needsUpdate=true};
  kanatKoy();kM.computeBoundingSphere();kM.boundingSphere.radius+=3;
  // bariyer kolu
  const bar=(()=>{const l=[];for(let i=0;i<9;i++)bx(l,.12,.12,1.02,0,0,.51+i*1.02,i%2?0xf2f2f2:0xd2322d);const m=new THREE.Mesh(merge(l),vMat);m.position.set(RX+44,TB+1,RZ+38.5);m.castShadow=true;grup.add(m);return m})();
  // iç ışıklar
  for(let k=0;k<4;k++)for(const[x,z]of[[-18,36],[-36,32.5],[-1,32.5],[-25,8],[-18,20],[-28.6,28.5],[-25,-6]]){const l=lamba(0xfff0d6,0,11,1.6);l.position.set(RX+x,TB+k*3.6+3,RZ+z);scene.add(l);ISIK.push([l,1,5])}
  scene.add(grup,ince);K.gruplar=[grup,ince];
  /* ---------- kamera, güncelleme ---------- */
  const icinde=(x,z)=>{let c=false;for(let i=0,j=G.length-1;i<G.length;j=i++){const a=G[i],b=G[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  K.icinde=(x,y,z)=>y>TB-.5&&y<TB+14.4&&icinde(x-RX,z-RZ);
  // kamera döşemeden, tavandan ve sundurma çatısından geçmesin
  K.engel=p=>{const x=p.x-RX,z=p.z-RZ,y=p.y-TB;if(x<-55||x>15||z<-12||z>52)return false;
    if(y>3.25&&y<4.4)for(const g of K.girisler){const dx=p.x-g.x,dz=p.z-g.z,s=Math.sin(g.aci),c=Math.cos(g.aci),u=dx*c-dz*s,v=dx*s+dz*c;if(Math.abs(u)<3.9&&v>.2&&v<5.3)return true}
    if(y>15||!icinde(x,z))return false;if(y>14.25)return true;const h=((y-.12)%3.6+3.6)%3.6;if(y<3.3||h>.2&&h<3.38)return false;for(const[x0,z0,x1,z1]of delik)if(x>x0&&x<x1&&z>z0&&z<z1)return false;return true};
  const cx=RX-15,cz=RZ;let son=0;
  anim.push(t=>{
    const d=Math.hypot(cam.position.x-cx,cam.position.z-cz);ince.visible=d<350;const dt_=Math.min(.05,Math.max(0,t-son));son=t;
    K.ic=!pl.car&&K.icinde(pl.x,pl.y+.5,pl.z);
    const n=U.night.value;camM[1].emissive.setRGB(.06+n*.95,.11+n*.68,.16+n*.22);camM[1].opacity=.62+n*.3;isikM.color.setScalar(.55+n*.85);yaziM.emissiveIntensity=.08+n*.35;fM.emissiveIntensity=.15+n*.25;
    for(const[l,ic,s]of ISIK)l.intensity=ic?(d<90?s*(.35+n*.65):0):s*n;
    if(d<420){const a=fG.attributes.position,v=a.array;for(let i=0;i<v.length;i+=3){const x=f0[i],w=x/9;v[i+2]=Math.sin(x*1.15-t*4.2+f0[i+1]*.35)*.55*w+Math.sin(x*2.3-t*6.1)*.14*w;v[i+1]=f0[i+1]-w*w*.5}a.needsUpdate=true;fG.computeVertexNormals()}
    let o=false;for(const k of kapilar){const h=k.acik?1:0;if(Math.abs(k.a-h)>.002){k.a+=(h-k.a)*Math.min(1,dt_*6);o=true}}if(o)kanatKoy();
    const yakin=Math.hypot((pl.car?pl.car.x:pl.x)-RX-44,(pl.car?pl.car.z:pl.z)-RZ-43)<12,hedef=yakin?-1.45:0;bar.rotation.x+=(hedef-bar.rotation.x)*Math.min(1,dt_*3);barO.h=yakin?-1e4:1.2});
  K.ms=+(performance.now()-t0).toFixed(0);
}
// Türk bayrağı: ölçüler genişliğe (G) göre
function kostuBayrak(g,G){g.fillStyle='#e30a17';g.fillRect(0,0,G*1.5,G);const d=(x,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x*G,G/2,r*G,0,Math.PI*2);g.fill()};d(.5,.25,'#fff');d(.5625,.2,'#e30a17');
  g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const a=Math.PI+i*Math.PI/5,r=(i%2?.0477:.125)*G,x=.82*G+Math.cos(a)*r,y=G/2+Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}g.fill()}
function kostuAtlas(Y){
  const c=document.createElement('canvas');c.width=2048;c.height=1024;const g=c.getContext('2d'),F=KOSTULOGO.YAZI;
  const yaz=(s,[x,y,w,h],renk,zemin,boy,fnt='700')=>{if(zemin){g.fillStyle=zemin;g.fillRect(x,y,w,h)}g.fillStyle=renk;g.font=`${fnt} ${boy}px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x+w/2,y+h/2+4,w-40)};
  yaz('AVRUPA MESLEK YÜKSEKOKULU',Y.AVRUPA,'#23303c','#f4f3ee',82);yaz('SAĞLIK BİLİMLERİ FAKÜLTESİ',Y.SAGLIK,'#23303c','#f4f3ee',82);yaz('KOCAELİ SAĞLIK VE TEKNOLOJİ ÜNİVERSİTESİ',Y.AD,'#fff','#35393d',104);
  {const[x,y,w,h]=Y.POSTER;g.save();g.translate(x,y);const z=g.createLinearGradient(0,0,0,h);z.addColorStop(0,'#33658c');z.addColorStop(.6,'#9fbdd2');z.addColorStop(1,'#e8e2d2');g.fillStyle=z;g.fillRect(0,0,w,h);
    // Kocatepe'deki yürüyüş: eğik gövde, eli çenesinde, kalpaklı silüet
    g.fillStyle='#1b2a36';g.beginPath();g.moveTo(0,h);g.lineTo(0,505);g.bezierCurveTo(120,470,250,478,340,505);g.bezierCurveTo(420,525,470,540,w,535);g.lineTo(w,h);g.fill();
    g.beginPath();[[262,122],[300,112],[318,132],[312,152],[320,168],[306,180],[300,196],[282,200],[300,222],[318,262],[316,308],[292,318],[280,282],[272,300],[286,352],[300,392],[332,446],[350,482],[356,492],[322,497],[310,468],[272,418],[250,380],[228,428],[196,470],[186,498],[152,494],[166,474],[190,430],[206,366],[200,330],[170,352],[146,350],[190,300],[196,252],[214,220],[246,198],[262,188],[254,168],[250,140]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();
    g.strokeStyle='#1b2a36';g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(232,236);g.lineTo(268,286);g.lineTo(312,196);g.stroke();
    g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='700 58px '+F;g.fillText('K. ATATÜRK',w/2,566,w-30);g.font='600 30px '+F;g.fillText('Hayatta en hakiki mürşit ilimdir.',w/2,612,w-30);g.restore()}
  {const[x,y,w,h]=Y.MUHUR;KOSTULOGO.muhur(g,x+w/2,y+h/2,w/2-2)}
  {const[x,y,w,h]=Y.YATAY;g.fillStyle='#fff';g.fillRect(x,y,w,h);KOSTULOGO.yatay(g,x+4,y+1,h-2)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
