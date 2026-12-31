// Suşehri meydanı: taç kapı, şadırvan, pazar, çay bahçesi, köfteci, kalabalık ve şehir merkezi etkinlikleri.
'use strict';
const MEYDAN={x:-4436,z:1280,r:62};
window.PAZAR=window.PAZAR||[];
function meydanDuzle(){MEYDAN._duzle&&MEYDAN._duzle()}// ustaDuzle() gibi, yollar kurulmadan önce
function meydanHazir(){MEYDAN._hazir&&MEYDAN._hazir()}// ağaç ve çimen kurulmadan önce: yakin() parçaları, noGrass
function meydanKur(){MEYDAN._kur&&MEYDAN._kur()}// ustaKur()'dan sonra

(()=>{
const MX=MEYDAN.x,MZ=MEYDAN.z,HW=37,HD=28;// 74 x 56 m taş meydan (78 x 60 m boşluğun içinde güvenli payla)
const _v1=new V3,_v2=new V3,_v3=new V3;
const CAY={x:17,z:18.5};// çay bahçesinin merkezi (güneydoğu)
const binalar=[],yerler=[];// meydana taşan yapı kutuları ve yerleştirilen her şey (test de bunlara bakar)
const yollar=[];// güney ve doğu yaya yolu şeritleri: {x0,z0,x1,z1,w}
let kurulu=false,meyG=null,isiklar=[],fenerM=null,suAkim=[],suYuz=null,duman=[],dumanM=null,guvercin=[];
let kalabalik=[],kangal=[],asikNpc=null,kaleciNpc=null,elBardak=null,bardakT=0,evKilim=null,evKilimT=null;
let penG=null,penTop=null,penAg=null,penAgBaz=null,penOk=null,penHedef=null;

// yerel koordinatı dünyaya çevir, zemin yüksekliği
const wx=lx=>MX+lx,wz=lz=>MZ+lz,my=(x,z)=>H(x,z)+.04;
const kutu=(x,z,w,d,ry,y,h)=>{boxCollider(x,z,w,d,ry,y,h)};
const seritIc=(x,z,s,p=0)=>{const dx=s.x1-s.x0,dz=s.z1-s.z0,l2=dx*dx+dz*dz||1,t=clamp(((x-s.x0)*dx+(z-s.z0)*dz)/l2,0,1);return Math.hypot(x-s.x0-dx*t,z-s.z0-dz*t)<s.w*.5+p};

// en yakın yapı cephesine uzaklık (yapının içinde eksi)
function binaD(x,z){
  let m=1e3;
  for(const o of binalar){const dx=x-o.x,dz=z-o.z,u=Math.abs(dx*o.c-dz*o.s)-o.w,v=Math.abs(dx*o.s+dz*o.c)-o.d;m=Math.min(m,Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0))}
  return m;
}
// r yarıçaplı bir şey buraya sığıyorsa kaydeder; sığmıyorsa konmaz
function yer(ad,x,z,r){if(binaD(x,z)<r+.4||insideB(x,z)&&ad=='kişi')return false;yerler.push({ad,x,z,r});return true}
function binaTara(){
  binalar.length=0;const gor=new Set;
  for(let i=Math.floor((MX-HW-20)/40);i<=Math.floor((MX+HW+20)/40);i++)for(let j=Math.floor((MZ-HD-20)/40);j<=Math.floor((MZ+HD+20)/40);j++)
    for(const o of bGrid.get(i*1000+j)||[]){const R=Math.hypot(o.w,o.d);if(!gor.has(o)&&o.w>1.5&&o.d>1.5&&Math.abs(o.x-MX)<HW+R+2&&Math.abs(o.z-MZ)<HD+R+2){gor.add(o);binalar.push(o)}}
}
MEYDAN.binalar=binalar;MEYDAN.yerler=yerler;MEYDAN.binaD=binaD;

/* ---------- 1. Arazi düzleme ve hazırlık ---------- */
MEYDAN._duzle=function(){
  const i0=clamp(Math.round((MX-X0)/ST),1,NX-2),j0=clamp(Math.round((MZ-Z0)/ST),1,NZ-2);
  let sum=0,wt=0;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const w=di==0&&dj==0?4:di==0||dj==0?1.5:.6;sum+=HH[(j0+dj)*NX+(i0+di)]*w;wt+=w}
  const h0=sum/wt;
  for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
    const k=(j0+dj)*NX+(i0+di),es=HH[k],w=di==0&&dj==0?1:di==0||dj==0?.45:.22;
    HH[k]=es+clamp(h0-es,-.95,.95)*w;
  }
};

function yolTara(x0,z0,dx,dz,maxU,maxCl){
  let iyi=null,bd=1e9;
  for(let s=4;s<=maxU;s+=3){
    const x=x0+dx*s,z=z0+dz*s;
    const l=rGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));
    if(!l)continue;
    for(const q of l){
      if(q[5]>maxCl)continue;
      const sx=q[2]-q[0],sz=q[3]-q[1],l2=sx*sx+sz*sz||1,t=clamp(((x-q[0])*sx+(z-q[1])*sz)/l2,0,1);
      const px=q[0]+sx*t,pz=q[1]+sz*t,d=Math.hypot(px-x0,pz-z0);
      if(d<bd&&d<maxU+14){bd=d;iyi=[px,pz,q[4],q[5]]}
    }
    if(iyi)break;
  }
  return iyi;
}

MEYDAN._hazir=function(){
  yollar.length=0;binaTara();// meydanın kendi kutuları eklenmeden önce
  // güneydeki 1. sınıf yola (z ~1341) ve doğudaki 3. sınıf yola taş yaya yolu bağlantısı bul
  const guney=yolTara(MX,MZ+HD,0,1,78,2)||yolTara(MX,MZ+HD,0,1,95,3);
  if(guney){
    // düz bağla; arada yapı varsa yatay kaydır
    let bx0=MX;
    for(const ox of[0,-6,6,-12,12,-18,18]){let ok=1;for(let u=0;u<.91;u+=.075)if(binaD(lerp(MX+ox,guney[0],u),lerp(MZ+HD,guney[1],u))<3.6)ok=0;if(ok){bx0=MX+ox;break}}
    yollar.push({x0:bx0,z0:MZ+HD-.4,x1:guney[0],z1:guney[1]-Math.min(guney[2]*.6,2),w:4.4,yon:'g'});
  }
  const dogu=yolTara(MX+HW,MZ,1,0,85,3)||yolTara(MX+HW,MZ,1,0,95,4);
  if(dogu){
    let bz0=MZ;
    for(const oz of[0,8,-8,14,-14,-20,20]){let ok=1;for(let u=.1;u<.9;u+=.15)if(insideB(lerp(MX+HW,dogu[0],u),lerp(MZ+oz,dogu[1],u)))ok=0;if(ok){bz0=MZ+oz;break}}
    yollar.push({x0:MX+HW-.4,z0:bz0,x1:dogu[0]-Math.min(dogu[2]*.6,1.6),z1:dogu[1],w:3.8,yon:'d'});
  }
  noGrass.push([MX-HW-2,MX+HW+2,MZ-HD-2,MZ+HD+2]);
  for(const s of yollar)noGrass.push([Math.min(s.x0,s.x1)-s.w,Math.max(s.x0,s.x1)+s.w,Math.min(s.z0,s.z1)-s.w,Math.max(s.z0,s.z1)+s.w]);
};

MEYDAN.agacYok=function(x,z){
  if(x>MX-HW-3&&x<MX+HW+3&&z>MZ-HD-3&&z<MZ+HD+3)return true;
  for(let i=0;i<yollar.length;i++)if(seritIc(x,z,yollar[i],2.2))return true;
  return false;
};

/* ---------- 2. Kesme taş zemin, Selçuklu yıldızı, bordür ve yaya yolları ---------- */
function tasMat(){
  const m=new THREE.MeshLambertMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  const n=binalar.length;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uNoi:U.noi,uFb:U.fb,uSnow:U.snow,uCen:{value:new THREE.Vector2(MX,MZ)}});
    if(n)Object.assign(s.uniforms,{uBina:{value:binalar.map(o=>new THREE.Vector4(o.x,o.z,o.w,o.d))},uBinaA:{value:binalar.map(o=>new THREE.Vector2(o.c,o.s))}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;uniform float uSnow;uniform vec2 uCen;'+(n?`uniform vec4 uBina[${n}];uniform vec2 uBinaA[${n}];`:'')+NOISE).replace('#include <color_fragment>',`{
      vec2 p=vP.xz,q=p-uCen;
      float bd=1e3;${n?`for(int i=0;i<${n};i++){vec2 e=p-uBina[i].xy,a=uBinaA[i],f=abs(vec2(e.x*a.x-e.y*a.y,e.x*a.y+e.y*a.x))-uBina[i].zw;bd=min(bd,length(max(f,0.))+min(max(f.x,f.y),0.));}`:''}
      if(bd<0.)discard;
      // iki tonlu kesme taş deseni (vn ve fb ile doğal aşınma)
      vec2 st=vec2(q.x/.86+floor(q.y/.56)*.5,q.y/.56),id=floor(st),fg=fract(st);
      float derz=max(smoothstep(.93,.985,fg.x)+(1.-smoothstep(.015,.07,fg.x)),smoothstep(.92,.985,fg.y)+(1.-smoothstep(.015,.08,fg.y)));
      float ton=h1(id+3.7),bul=fb(p*.22),ince=vn(p*2.6);
      vec3 t1=S(.78,.74,.65),t2=S(.66,.63,.56),tKoyu=S(.47,.46,.43);
      vec3 c=mix(t1,t2,step(.46,ton)*.65+bul*.35)*(.90+.20*ince);
      // ortada sekiz köşeli Selçuklu yıldızı (iki 45 derece dönük kare)
      float r=length(q);
      if(r<9.8){
        vec2 qr=vec2(q.x+q.y,q.y-q.x)*.70710678;
        float s1=max(abs(q.x),abs(q.y)),s2=max(abs(qr.x),abs(qr.y)),yildiz=min(s1,s2);
        vec3 acik=S(.87,.83,.73),turk=S(.18,.44,.47),bordo=S(.58,.30,.24);
        float halka=1.-smoothstep(.06,.26,abs(r-9.0));
        float disC=1.-smoothstep(.05,.24,abs(yildiz-6.8));
        float icDol=1.-smoothstep(6.75,6.9,yildiz);
        float ortaC=1.-smoothstep(.05,.22,abs(yildiz-4.6));
        float gobek=1.-smoothstep(4.5,4.65,yildiz);
        c=mix(c,acik,icDol*.72);
        c=mix(c,turk,max(halka*.85,disC*.9));
        c=mix(c,bordo,ortaC*.85);
        c=mix(c,mix(acik,S(.80,.74,.60),bul),gobek*.55);
      }
      // doğu kenarındaki kum saha (lx 17..31, lz -8.5..9.5)
      if(q.x>16.6&&q.x<31.4&&q.y>-8.9&&q.y<9.9){
        vec3 kum=mix(S(.77,.67,.48),S(.68,.58,.41),fb(p*.6))*(.90+.20*vn(p*5.));
        float kc=smoothstep(.0,.45,min(min(q.x-16.6,31.4-q.x),min(q.y+8.9,9.9-q.y)));
        float ciz=max((1.-smoothstep(.04,.12,abs(q.y+7.5)))*step(17.6,q.x)*step(q.x,30.4),(1.-smoothstep(.04,.12,abs(q.x-24.)))*step(-7.5,q.y)*step(q.y,-7.4));
        float penC=1.-smoothstep(.08,.22,length(q-vec2(24.,2.5)));
        float ceza=max((1.-smoothstep(.04,.12,abs(q.y-0.5)))*step(19.2,q.x)*step(q.x,28.8),max(1.-smoothstep(.04,.12,abs(q.x-19.2)),1.-smoothstep(.04,.12,abs(q.x-28.8)))*step(-7.5,q.y)*step(q.y,.5));
        kum=mix(kum,vec3(.92),clamp(ciz+penC+ceza,0.,1.)*.82);
        c=mix(c,kum,kc);derz*=1.-kc;
      }
      c=mix(c,tKoyu,clamp(derz,0.,1.)*.32);
      // yapı cephesi boyunca 1 m yeşil şerit
      if(bd<1.){vec3 top=mix(S(.36,.27,.18),S(.30,.46,.20),smoothstep(.35,.65,vn(p*1.7)));c=top*(.82+.36*vn(p*7.));}
      if(uSnow>.005)c=mix(c,vec3(.84,.89,.96),uSnow*(.78+.18*vn(p*.5)));
      diffuseColor.rgb=c;
    }`);
  };
  return m;
}

function zeminKur(g,mat){
  const nx=37,nz=28,ps=[],ix=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=wx(-HW+i*2*HW/nx),z=wz(-HD+j*2*HD/nz);
    ps.push(x,my(x,z),z);
  }
  const w1=nx+1;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*w1+i;ix.push(a,a+w1,a+1,a+1,a+w1,a+w1+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));geo.setIndex(ix);geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;g.add(m);dondur(m);
  // yaya yolları
  for(const s of yollar){
    const L=Math.hypot(s.x1-s.x0,s.z1-s.z0);if(L<1.5)continue;
    const n=Math.max(2,Math.ceil(L/2.2)),ux=(s.x1-s.x0)/L,uz=(s.z1-s.z0)/L,rx=-uz,rz=ux,p2=[],i2=[];
    for(let i=0;i<=n;i++){
      const t=i/n,cx=lerp(s.x0,s.x1,t),cz=lerp(s.z0,s.z1,t),ek=t>.85?lerp(.04,RO[1]*.85,(t-.85)/.15):.04;
      for(const k of[-.5,0,.5]){const x=cx+rx*s.w*k,z=cz+rz*s.w*k;p2.push(x,H(x,z)+ek,z)}
    }
    for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=i*3+k;i2.push(a,a+1,a+3,a+1,a+4,a+3)}
    const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(p2,3));g2.setIndex(i2);g2.computeVertexNormals();
    const m2=new THREE.Mesh(g2,mat);m2.receiveShadow=true;g.add(m2);dondur(m2);
  }
  // kenar bordürü (yaya geçitlerinde boşluklu)
  const l=[],bR=0xbab3a3,bK=0x9c9586;
  const kenar=(x0,z0,x1,z1)=>{
    const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.6)),ry=-Math.atan2(z1-z0,x1-x0);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);
      if(yollar.some(s=>seritIc(x,z,s,.8))||binaD(x,z)<1.2)continue;
      if(Math.abs(x-MX)<4.2&&Math.abs(z-(MZ-HD))<1.2)continue;// kuzey geçişi
      if(Math.abs(z-MZ)<4.2&&Math.abs(x-(MX-HW))<1.2)continue;// batı geçişi
      bx(l,L/n+.04,.16,.28,x,H(x,z)+.08,z,i%2?bR:bK,0,ry);
    }
  };
  kenar(wx(-HW),wz(-HD),wx(HW),wz(-HD));kenar(wx(-HW),wz(HD),wx(HW),wz(HD));
  kenar(wx(-HW),wz(-HD),wx(-HW),wz(HD));kenar(wx(HW),wz(-HD),wx(HW),wz(HD));
  // yapı cephesi ile taş zemin arasında bordür ve saksılar
  const icte=(x,z)=>Math.abs(x-MX)<HW-.2&&Math.abs(z-MZ)<HD-.2&&!yollar.some(s=>seritIc(x,z,s,.8));
  for(const o of binalar){
    const nok=(u,v)=>[o.x+u*o.c+v*o.s,o.z-u*o.s+v*o.c];
    const cephe=(p,aralik,f)=>{
      const W=o.w+p,D=o.d+p,k=[[-W,-D],[W,-D],[W,D],[-W,D],[-W,-D]];
      for(let i=0;i<4;i++){
        const[a,b]=nok(...k[i]),[c,d]=nok(...k[i+1]),L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/aralik));
        for(let j=0;j<n;j++){const x=lerp(a,c,(j+.5)/n),z=lerp(b,d,(j+.5)/n);if(icte(x,z)&&binaD(x,z)>p-.05)f(x,z,L/n,-Math.atan2(d-b,c-a),j)}
      }
    };
    cephe(1.1,1.3,(x,z,L,ry,j)=>bx(l,L+.04,.18,.22,x,H(x,z)+.09,z,j%2?bR:bK,0,ry));
    cephe(.55,3.4,(x,z,L,ry,j)=>{
      const y=H(x,z)+.04;
      put(l,new THREE.CylinderGeometry(.30,.21,.44,10),x,y+.22,z,0xb5643c);cy(l,.33,.07,x,y+.45,z,0xc4754a);
      for(let k=0;k<14;k++){const a=k*2.4,r=.27*Math.sqrt((k+.5)/14);sp(l,.11,.09,.11,x+Math.cos(a)*r,y+.54+(.27-r)*.7,z+Math.sin(a)*r,[0x3c6a2c,0x4f8338,0x2f5824][k%3]);
        if(k%3==0)sp(l,.045,.04,.045,x+Math.cos(a)*r,y+.64+(.27-r)*.7,z+Math.sin(a)*r,j%2?0xc8402c:0xe3b23a)}
    });
  }
  const bm=mesh(l);g.add(bm);dondur(bm);
}

/* ---------- 3. Taç kapı (9 m özgün Selçuklu kapısı + 17 m iki çinili tuğla minare) ---------- */
function tacKapiKur(g){
  const cx=wx(0),cz=wz(-20.8),y0=my(cx,cz),l=[];
  const TAS=0xd9ccb0,TAS2=0xc7b898,KOY=0x9f8f72,ACIK=0xe8dec6,TUG=0xb4896a,TUG2=0x9d7357,TURK=0x1b9aa0,TURK2=0x16697a,ALT=0xc9a24a;
  // iki yan gövde (içinden 3,4 m genişliğinde, 4,8 m yüksekliğinde yürünür)
  for(const s of[-1,1]){
    bx(l,3.6,9.0,3.2,cx+s*3.5,y0+4.5,cz,TAS);
    bx(l,3.8,.55,3.4,cx+s*3.5,y0+.28,cz,KOY);// kaide
    bx(l,3.8,.36,3.4,cx+s*3.5,y0+9.0,cz,TAS2);// saçak
    // dış ve iç geometrik bordür şeritleri (ön ve arka yüz)
    for(const q of[-1,1]){
      bx(l,.32,8.6,.14,cx+s*5.15,y0+4.4,cz+q*1.62,ACIK);
      bx(l,.24,8.2,.18,cx+s*4.72,y0+4.3,cz+q*1.64,KOY);
      bx(l,.28,7.8,.16,cx+s*2.05,y0+4.1,cz+q*1.63,ACIK);
      // kabartma geometrik sekizgen taş rozetler
      for(let k=0;k<7;k++)bx(l,.28,.28,.12,cx+s*4.72,y0+1.1+k*1.12,cz+q*1.70,k%2?ACIK:TAS2,0,0,Math.PI/4);
      for(let k=0;k<6;k++)bx(l,.22,.22,.10,cx+s*2.05,y0+1.2+k*1.12,cz+q*1.70,k%2?TURK:ACIK,0,0,Math.PI/4);
      // geçit köşe sütunceleri
      cy(l,.13,4.2,cx+s*1.76,y0+2.3,cz+q*1.45,ACIK);
      cy(l,.19,.24,cx+s*1.76,y0+4.45,cz+q*1.45,TAS2);
      cy(l,.18,.26,cx+s*1.76,y0+.32,cz+q*1.45,KOY);
      // yan nişler (süs)
      bx(l,1.0,2.5,.35,cx+s*3.4,y0+2.1,cz+q*1.48,KOY);
      bx(l,.82,2.1,.25,cx+s*3.4,y0+2.05,cz+q*1.52,0x6e604b);
      cn(l,.52,.65,cx+s*3.4,y0+3.55,cz+q*1.48,TAS2);
    }
    // çarpışma kutusu yalnız yan ayaklarda; ortası tam açık
    kutu(cx+s*3.5,cz,3.6,3.2,0,y0-.5,9.5);
  }
  // üst lento ve alınlık (y 4.8..9.0)
  bx(l,3.6,4.2,3.2,cx,y0+6.9,cz,TAS);
  bx(l,10.9,.42,3.5,cx,y0+9.05,cz,ACIK);
  // üst geometrik bordür ve taç frizi
  for(const q of[-1,1]){
    bx(l,10.6,.34,.16,cx,y0+8.62,cz+q*1.63,KOY);
    for(let i=-5;i<=5;i++)bx(l,.30,.30,.12,cx+i*.92,y0+8.62,cz+q*1.70,i%2?ACIK:TURK,0,0,Math.PI/4);
    // tepe dendanları (krenelasyon)
    for(let i=-7;i<=7;i++)bx(l,.34,.34,.22,cx+i*.70,y0+9.36,cz+q*1.55,ACIK,0,0,Math.PI/4);
  }
  // taş yüzey kabartması: geçme kafes, sekiz köşeli yıldızlar ve rozet
  for(const s of[-1,1])for(const q of[-1,1]){
    const px=cx+s*3.4,py=y0+6.3,W=1.0,Hh=1.95,z=cz+q*1.62;
    bx(l,W*2,Hh*2,.05,px,py,cz+q*1.59,0xbdae8e);// gömme zemin
    for(const k of[-1,1]){bx(l,W*2+.14,.09,.11,px,py+k*(Hh+.02),z,ACIK);bx(l,.09,Hh*2+.14,.11,px+k*(W+.02),py,z,ACIK)}
    for(const e of[-1,1])for(let c=-2.5;c<=2.5;c+=.5){// y=e*x+c doğrusunun panoda kalan parçası
      const a=Math.max(-W,e>0?-Hh-c:c-Hh),b=Math.min(W,e>0?Hh-c:c+Hh);
      if(b-a>.12)bx(l,(b-a)*Math.SQRT2,.045,e>0?.07:.085,px+(a+b)/2,py+e*(a+b)/2+c,z,e>0?0xe0d4b8:0xd3c5a4,0,0,e*Math.PI/4);
    }
    const yildiz=(x,y,r,c,c2)=>{for(const a of[0,Math.PI/4])bx(l,r,r,.12,x,y,z+q*.01,c,0,0,a);cy(l,r*.26,.15,x,y,z+q*.012,c2,Math.PI/2)};
    for(const oy of[-1.4,1.4])for(const ox of[-.5,.5])yildiz(px+ox,py+oy,.27,ACIK,TURK2);
    cy(l,.66,.09,px,py,z+q*.01,ACIK,Math.PI/2);cy(l,.55,.11,px,py,z+q*.012,KOY,Math.PI/2);
    for(let k=0;k<8;k++){const a=k/8*TAU;sp(l,.16,.085,.07,px+Math.cos(a)*.31,py+Math.sin(a)*.31,z+q*.07,TAS,0,0,a)}
    yildiz(px,py,.24,ACIK,TURK);
  }
  // alınlık köşelerinde iki rozet
  for(const q of[-1,1])for(const s of[-1,1]){
    const x=cx+s*1.35,y=y0+7.75,z=cz+q*1.62;
    cy(l,.34,.07,x,y,z,ACIK,Math.PI/2);cy(l,.26,.09,x,y,z+q*.005,KOY,Math.PI/2);
    for(let k=0;k<8;k++){const a=k/8*TAU;sp(l,.085,.045,.05,x+Math.cos(a)*.15,y+Math.sin(a)*.15,z+q*.05,TAS,0,0,a)}
    cy(l,.06,.12,x,y,z+q*.03,TURK,Math.PI/2);
  }
  // basamaklı mukarnas nişi (ön ve arka yüz); yukarı ve içeri gittikçe koyulaşır, her basamağın altında gölge
  const KAV=[0xe4d9be,0xd2c4a4,0xbfaf8f,0xac9c7e,0x998a6e,0x86775d],GOL=0x55493a;
  for(const q of[-1,1]){
    for(let t=0;t<6;t++){
      const yy=y0+4.85+t*.52,w=3.35-t*.44,d=.32+t*.14,col=KAV[t];
      bx(l,w,.44,d,cx,yy,cz+q*(1.68-t*.12),col);
      bx(l,w-.04,.09,d-.06,cx,yy-.26,cz+q*(1.66-t*.12),GOL);
      // her basamakta mukarnas hücreleri: sivri kemerli koyu oyuk, arada prizma ve sarkan dil
      const n=6-t,on=1.84-.05*t,ad=w/(n+1);
      for(let i=0;i<=n;i++){
        const x=cx+(i-n/2)*ad,hu=Math.min(.2,ad*.5);
        bx(l,hu,.24,.04,x,yy-.07,cz+q*(on+.005),GOL);bx(l,hu*.7,hu*.7,.04,x,yy+.05,cz+q*(on+.006),GOL,0,0,Math.PI/4);
        for(const k of i<n?[-.5,.5]:[-.5]){if(k>0&&i<n)continue;const u=x+k*ad;
          bx(l,.15,.44,.15,u,yy-.02,cz+q*on,KAV[Math.min(5,t+1)],0,Math.PI/4,0);
          put(l,new THREE.ConeGeometry(.09,.18,4),u,yy-.33,cz+q*on,col,Math.PI)}
      }
      bx(l,.15,.44,.15,cx+w/2,yy-.02,cz+q*on,KAV[Math.min(5,t+1)],0,Math.PI/4,0);
    }
    // niş tepesinde küçük turkuaz çini madalyon
    cy(l,.32,.10,cx,y0+8.05,cz+q*1.62,TURK,Math.PI/2);
    cy(l,.18,.12,cx,y0+8.05,cz+q*1.64,ACIK,Math.PI/2);
  }
  // geçit tavanı kemer kaburgaları
  for(let i=-1;i<=1;i++)bx(l,3.5,.24,.28,cx,y0+4.72,cz+i*1.1,KOY);

  // iki yanında 17 m tuğla minareler, turkuaz çinili kuşaklar
  for(const s of[-1,1]){
    const mx=cx+s*4.55,mz=cz-.2;
    // taş kaide ve sekizgen pabuç (portal üstünden yükselir)
    put(l,new THREE.CylinderGeometry(1.02,1.34,1.3,8),mx,y0+9.65,mz,TAS2,0,Math.PI/8);
    // gövde: tuğla silindir (y 10.3..15.2)
    put(l,new THREE.CylinderGeometry(.82,.96,4.9,16),mx,y0+12.75,mz,TUG);
    // ince tuğla yivleri
    for(let k=0;k<8;k++){const a=k/8*TAU;cy(l,.055,4.8,mx+Math.cos(a)*.88,y0+12.75,mz+Math.sin(a)*.88,TUG2)}
    // turkuaz çinili kuşaklar (4 belirgin kuşak + çini baklavalar)
    for(const[h,r,k]of[[10.65,.965,TURK],[10.95,.955,TURK2],[12.15,.915,TURK],[13.55,.865,TURK],[13.82,.855,TURK2],[14.85,.825,TURK]]){
      put(l,new THREE.CylinderGeometry(r,r,.22,18),mx,y0+h,mz,k);
    }
    for(let k=0;k<12;k++){const a=k/12*TAU;bx(l,.16,.16,.08,mx+Math.cos(a)*.92,y0+12.85,mz+Math.sin(a)*.92,k%2?TURK:ACIK,0,-a,Math.PI/4)}
    // şerefe (y 14.1)
    put(l,new THREE.CylinderGeometry(1.16,.84,.48,16),mx,y0+14.15,mz,TAS2);
    put(l,new THREE.CylinderGeometry(1.18,1.18,.42,16),mx,y0+14.58,mz,ACIK);
    put(l,new THREE.CylinderGeometry(1.20,1.20,.10,16),mx,y0+14.82,mz,TURK);
    // petek ve konik çinili külah (tepe 17 m)
    put(l,new THREE.CylinderGeometry(.68,.72,1.1,16),mx,y0+15.35,mz,TUG);
    put(l,new THREE.CylinderGeometry(.71,.71,.16,16),mx,y0+15.65,mz,TURK);
    cn(l,.74,1.35,mx,y0+16.52,mz,TURK2);
    // pirinç alem (17.2 m)
    sp(l,.10,.10,.10,mx,y0+17.28,mz,ALT);cy(l,.02,.42,mx,y0+17.48,mz,ALT);
  }
  // Âşık Dursun'un sekisi (taç kapının ön solunda, yürüyüş yolunu kapamaz)
  const sx=wx(-3.8),sz=wz(-16.6),sy=my(sx,sz);
  bx(l,2.5,.42,1.7,sx,sy+.21,sz,TAS2);bx(l,2.62,.08,1.82,sx,sy+.42,sz,ACIK);
  bx(l,1.8,.03,1.2,sx,sy+.47,sz,0x8f2b24);// kilim örtü
  bx(l,1.3,.035,.8,sx,sy+.475,sz,0xd9b46a);
  yer('seki',sx,sz,1.5);
  const o=mesh(l,eskiMat());g.add(o);dondur(o);
  // BAS üstüne basılabilen seki (bGrid yerine; böylece Âşık Dursun yapı içinde sayılmaz)
  const bs={x:sx,z:sz,w:1.3,d:.9,c:1,s:0,y:sy+.46};
  const bk=Math.floor(sx/20)*5000+Math.floor(sz/20);(BAS.get(bk)||BAS.set(bk,[]).get(bk)).push(bs);
}

/* ---------- 4. Sekizgen mermer şadırvan ---------- */
function sadirvanKur(g){
  const cx=wx(0),cz=wz(0),y0=my(cx,cz),l=[];
  const MR=0xede7da,MR2=0xd9d1c0,MR3=0xc4bba8,PR=0xc59a3b;
  // sekizgen basamak ve içi oyuk mermer havuz
  put(l,new THREE.CylinderGeometry(2.65,2.75,.16,8),cx,y0+.08,cz,MR3,0,Math.PI/8);
  const tekne=(noktalar,c)=>{const t=new THREE.LatheGeometry(noktalar.map(([r,y])=>new THREE.Vector2(r,y)),8).toNonIndexed();t.computeVertexNormals();put(l,t,cx,y0,cz,c,0,Math.PI/8)};
  tekne([[2.24,.14],[2.24,.86],[2.34,.92],[2.34,1.02],[2.02,1.02],[1.94,.94],[1.94,.60],[.02,.60]],MR);
  put(l,new THREE.CylinderGeometry(1.93,1.93,.02,8),cx,y0+.615,cz,0x4f9aa6,0,Math.PI/8);// çini taban
  for(let i=0;i<8;i++){const a=i/8*TAU;bx(l,1.5,.42,.06,cx+Math.cos(a)*2.085,y0+.52,cz+Math.sin(a)*2.085,MR2,0,Math.PI/2-a)}// yüz panoları
  // orta mermer göbek ve iki kademeli çanak
  put(l,new THREE.CylinderGeometry(.34,.46,1.65,8),cx,y0+1.35,cz,MR,0,Math.PI/8);
  put(l,new THREE.CylinderGeometry(.92,.42,.26,8),cx,y0+1.65,cz,MR2,0,Math.PI/8);
  put(l,new THREE.CylinderGeometry(.56,.26,.20,8),cx,y0+2.28,cz,MR,0,Math.PI/8);
  sp(l,.16,.20,.16,cx,y0+2.56,cz,PR);
  // 8 pirinç musluk ve köşeleri yumuşak mermer tabureler
  const tabure=new THREE.LatheGeometry([[0,0],[.17,0],[.20,.03],[.17,.09],[.16,.28],[.20,.34],[.20,.39],[.17,.43],[.10,.445],[0,.45]].map(([r,y])=>new THREE.Vector2(r,y)),16);
  for(let i=0;i<8;i++){
    const a=i/8*TAU,b=a+Math.PI/8,ca=Math.cos(a),sa=Math.sin(a),tx=cx+Math.cos(b)*3.05,tz=cz+Math.sin(b)*3.05;
    cy(l,.024,.24,cx+ca*2.24,y0+.62,cz+sa*2.24,PR,0,-a,Math.PI/2);sp(l,.04,.04,.04,cx+ca*2.19,y0+.66,cz+sa*2.19,PR);
    if(yer('tabure',tx,tz,.2)){put(l,tabure,tx,H(tx,tz)+.04,tz,i%2?MR:0xe4ded0);cy(l,.165,.012,tx,H(tx,tz)+.135,tz,MR3)}
  }
  const m=mesh(l);g.add(m);dondur(m);
  // görünen su: havuz, çanaklar ve ince akıntılar
  const suM=new THREE.MeshPhongMaterial({color:0x5fbccd,specular:0xffffff,shininess:90,transparent:true,opacity:.6,depthWrite:false});
  const disk=(r,y)=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.02,8),suM);d.position.set(cx,y0+y,cz);d.rotation.y=Math.PI/8;g.add(d);return d};
  suYuz=disk(1.93,.90);dondur(disk(.84,1.79));dondur(disk(.50,2.39));
  const akM=new THREE.MeshBasicMaterial({color:0xd6f4fa,transparent:true,opacity:.62,depthWrite:false});
  const damla=new THREE.SphereGeometry(.028,6,4),halka=new THREE.TorusGeometry(.12,.008,4,14);
  suAkim=[];
  const aksin=(a,p0,p1,p2)=>{
    const n=([r,y])=>new V3(cx+Math.cos(a)*r,y0+y,cz+Math.sin(a)*r),egri=new THREE.QuadraticBezierCurve3(n(p0),n(p1),n(p2));
    const tu=new THREE.Mesh(new THREE.TubeGeometry(egri,10,.013,5),akM);g.add(tu);dondur(tu);
    const d=new THREE.Mesh(damla,akM),h=new THREE.Mesh(halka,akM);h.position.copy(egri.v2);h.rotation.x=Math.PI/2;g.add(d,h);
    suAkim.push({d,h,egri,p:suAkim.length*.137});
  };
  for(let i=0;i<8;i++){
    const a=i/8*TAU;
    aksin(a,[2.36,.62],[2.52,.62],[2.54,.17]);
    aksin(a+Math.PI/8,[.84,1.79],[1.30,1.90],[1.42,.91]);
    if(i%2==0)aksin(a,[.50,2.39],[.74,2.46],[.76,1.80]);
  }
  kutu(cx,cz,3.9,3.9,0,y0-.5,2.6);
  const yikaLaf=['Buz gibi Kelkit suyu. Elini yüzünü yıkadın, ferahladın.','Şadırvanın suyu buz gibi, yorgunluk kalmadı.','Serin su iyi geldi, meydanın havası açıldı.'];
  let yi=0;
  it(new V3(cx,y0+1.1,cz),'Şadırvanda elini yüzünü yıka',()=>{snd.water();toast(yikaLaf[yi++%yikaLaf.length],'n',3200)},3.4);
}

/* ---------- 5. Pazar: 8 tezgâh, 4 satıcı, dışarıya açık PAZAR listesi ---------- */
const TEZGAHLAR=[
  {ad:'Madımak ve Yeşillik',lx:-24.5,lz:-19,ry:Math.PI/2,t1:0x2e7d47,t2:0xf1ead8,fi:25,satici:{ad:'Meryem Teyze',m:'hatice'},urun:'madimak',soz:['Sabah dağdan topladım, taptaze madımak!','Pastırmayla pişirirsen tadına doyum olmaz.']},
  {ad:'Peynir',lx:-24.5,lz:-12.8,ry:Math.PI/2,t1:0x24588a,t2:0xf4f0e4,fi:55,satici:{ad:'Peynirci İsmail',m:'kemal'},urun:'peynir',soz:['Tulum da var çökelek de, yayla sütünden!','Kahvaltıya bundan güzeli olmaz gardaş.']},
  {ad:'Bal',lx:-24.5,lz:-6.6,ry:Math.PI/2,t1:0xd49622,t2:0xf7eed2,fi:60,urun:'bal',soz:['Süzme çiçek balı, Zara yaylası kokar.','Bir kaşık aldın mı kışın üşümezsin.']},
  {ad:'Ceviz ve Kuru Meyve',lx:-24.5,lz:-0.4,ry:Math.PI/2,t1:0x7d2934,t2:0xebdcb8,fi:45,urun:'ceviz',soz:['İnce kabuklu Kelkit cevizi, bir de dut kurusu.','Çayın yanına çerez niyetine götür.']},
  {ad:'Kilim',lx:-13.5,lz:-17.4,ry:-Math.PI/2,t1:0xa32c24,t2:0xe6be68,fi:50,satici:{ad:'Dokumacı Zeynep',m:'gelin'},urun:'kilim',soz:['Kök boyadır, solmaz. İstersen tezgâhta sen de doku!','Her motifin ayrı dili vardır bu topraklarda.']},
  {ad:'Bakır',lx:-13.5,lz:-11.2,ry:-Math.PI/2,t1:0x1b7a7e,t2:0xe9dfc8,fi:60,urun:'bakir',soz:['Kalaylı bakır cezve, kahveyi ağır ağır pişirir.','El dövmesi bakır, ömürlük eşyadır.']},
  {ad:'El Örgüsü Çorap',lx:-13.5,lz:-5,ry:-Math.PI/2,t1:0x633878,t2:0xf1e8d6,fi:30,urun:'corap',soz:['Yün çorap Sivas ayazında ayağı sıcacık tutar.','Göz nuru desenli, hediye de olur.']},
  {ad:'Sebze',lx:-13.5,lz:1.2,ry:-Math.PI/2,t1:0xb84a27,t2:0x4a8240,fi:15,satici:{ad:'Manav Hasan',m:'veysel'},urun:'sebze',sebze:1,soz:['Domates biber tarladan yeni indi, afiyet olsun.','Ovanın mahsulü bu, kokusundan belli olur.']},
];

function pazarKur(g){
  const l=[],AH=0x7c5736,AH2=0x5d4026;
  TEZGAHLAR.forEach((t,idx)=>{
    const x=wx(t.lx),z=wz(t.lz),y=my(x,z);
    if(roadAt(x,z)||!yer('tezgâh',x,z,1.75))return;
    const gr=new THREE.Group();gr.position.set(x,y,z);gr.rotation.y=t.ry;
    const q=[];
    // tezgâh gövdesi ve 4 direk (yerel +Z müşteri tarafı)
    bx(q,3.3,.92,1.05,0,.46,0,AH);bx(q,3.45,.07,1.18,0,.94,0,0x986d45);
    for(const sx of[-1.55,1.55])for(const sz of[-.46,.46])bx(q,.09,2.45,.09,sx,1.22,sz,AH2);
    // renkli şeritli tente
    for(let i=0;i<7;i++)bx(q,.50,.06,2.15,-1.5+i*.50,2.50,.10,i%2?t.t2:t.t1,.18);
    // tezgâh üstü ürünler
    if(t.urun=='madimak'){for(let i=0;i<5;i++){bx(q,.52,.20,.46,-1.15+i*.58,1.06,0,0x8a643d);for(let k=0;k<4;k++)sp(q,.11,.08,.11,-1.25+i*.58+(k%2)*.18,1.18,(k>>1)*.18-.08,[0x3a6e2e,0x4d843a,0x2e5b24][(i+k)%3])}}
    else if(t.urun=='peynir'){for(let i=0;i<6;i++)cy(q,.16,.14,-1.1+i*.44,1.04,(i%2)*.2-.1,i%2?0xf3eee0:0xe6dcbe);cy(q,.24,.34,1.15,1.14,-.15,0xb89668)}
    else if(t.urun=='bal'){for(let i=0;i<7;i++){cy(q,.085,.20,-1.2+i*.40,1.07,.08,0xd98f18);cy(q,.088,.04,-1.2+i*.40,1.18,.08,0xc43a24)}bx(q,.55,.26,.08,0,1.12,-.28,0xe6b83a)}
    else if(t.urun=='ceviz'){for(let i=0;i<4;i++){const u=-1.14+i*.76,c=[0x8a5a30,0xd08a2c,0x5e2622,0xb99463][i];
      put(q,new THREE.CylinderGeometry(.27,.22,.28,12),u,1.11,0,0xb59a6c);put(q,new THREE.TorusGeometry(.26,.035,6,16),u,1.26,0,0xcbb285,Math.PI/2);
      for(let k=0;k<26;k++){const a=k*2.4,r=.22*Math.sqrt((k+.5)/26);sp(q,.052,.044,i==1?.035:.052,u+Math.cos(a)*r,1.25+(.22-r)*.55+hash(k,i)*.02,Math.sin(a)*r,c,0,a,0)}
      bx(q,.22,.10,.015,u,1.08,.262,0xf2ead6)}}
    else if(t.urun=='kilim'){const rk=[0x9c2a24,0x1e3f6e,0xdca43a,0xefe3c8,0x2f6b55];
      // katlanmış dokumalar
      for(let i=0;i<2;i++){const u=-1.18+i*.62;for(let k=0;k<4;k++){const y=1.01+k*.075,c=rk[(i+k)%5],c2=rk[(i+k+2)%5];
        bx(q,.54,.06,.46,u,y,.02,c);cy(q,.035,.54,u,y,.25,c,0,0,Math.PI/2);for(const v of[-.17,.17])bx(q,.05,.064,.53,u+v,y,.025,c2)}}
      // rulo kilimler: kuşaklı gövde, uçlarda sarım halkaları, püskül
      for(const[u,y,v,a,b]of[[.55,1.10,.24,0,3],[.55,1.10,-.04,1,2],[.55,1.31,.10,4,3]]){
        cy(q,.125,1.05,u,y,v,rk[a],0,0,Math.PI/2);for(const k of[-.36,-.12,.12,.36]){cy(q,.129,.07,u+k,y,v,rk[b],0,0,Math.PI/2);cy(q,.131,.02,u+k,y,v,rk[3],0,0,Math.PI/2)}
        for(const k of[-1,1])[[.105,rk[3]],[.078,rk[a]],[.05,rk[b]],[.022,rk[3]]].forEach(([r,c],n)=>cy(q,r,.012,u+k*(.528+n*.004),y,v,c,0,0,Math.PI/2));
      }
      // önden sarkan kilimler: bordür, baklava motifi, saçak
      for(let i=0;i<4;i++){const u=-1.2+i*.80,a=rk[i%3],b=rk[(i+1)%3];
        bx(q,.62,.76,.025,u,.56,.60,a);bx(q,.62,.025,.10,u,.955,.56,a);bx(q,.50,.64,.03,u,.56,.601,rk[3]);bx(q,.44,.58,.035,u,.56,.602,a);
        for(const k of[-.18,0,.18]){bx(q,.13,.13,.04,u,.56+k,.603,rk[3],0,0,Math.PI/4);bx(q,.07,.07,.046,u,.56+k,.604,b,0,0,Math.PI/4)}
        for(let k=0;k<9;k++)bx(q,.018,.09,.012,u-.28+k*.07,.14,.60,rk[3])}}
    else if(t.urun=='bakir'){const BK=0xc46b38,BK2=0xd98348,KU=0x8f4a22;
      for(let i=0;i<4;i++){const u=-1.3+i*.34,v=(i%2)*.16-.02;// cezveler
        put(q,new THREE.CylinderGeometry(.07,.105,.17,12),u,1.06,v,i%2?BK:BK2);cy(q,.082,.02,u,1.15,v,KU);bx(q,.03,.025,.26,u,1.15,v+.19,0x6b3f22,-.25)}
      cy(q,.33,.02,.28,.99,.05,BK2);put(q,new THREE.TorusGeometry(.33,.02,6,24),.28,1.005,.05,KU,Math.PI/2);// tepsi ve fincanlar
      for(let k=0;k<6;k++){const a=k/6*TAU;cy(q,.042,.06,.28+Math.cos(a)*.21,1.03,.05+Math.sin(a)*.21,0xf1ebdd);cy(q,.048,.02,.28+Math.cos(a)*.21,1.005,.05+Math.sin(a)*.21,BK)}
      cy(q,.05,.10,.28,1.06,.05,BK);
      sp(q,.19,.17,.19,.92,1.13,-.08,BK);cy(q,.07,.16,.92,1.33,-.08,BK2);cy(q,.11,.03,.92,1.42,-.08,KU);put(q,new THREE.TorusGeometry(.14,.018,6,16,Math.PI),.92,1.34,-.08,KU);// güğüm
      put(q,new THREE.CylinderGeometry(.22,.16,.18,14),1.4,1.07,.05,BK2);put(q,new THREE.TorusGeometry(.22,.022,6,18),1.4,1.16,.05,KU,Math.PI/2);// kazan
      bx(q,3.0,.03,.03,0,.84,.55,0x3a2414);// askıdaki sahanlar ve kepçeler
      for(let i=0;i<7;i++){const u=-1.25+i*.42,y=.52-(i%2)*.04;
        if(i%2){bx(q,.028,.42,.015,u,.63,.57,KU);sp(q,.085,.085,.05,u,.40,.57,BK2)}
        else{bx(q,.03,.22,.015,u,.74,.565,KU);cy(q,.17,.04,u,y,.565,BK2,Math.PI/2);put(q,new THREE.TorusGeometry(.17,.016,6,20),u,y,.587,KU);cy(q,.075,.008,u,y,.59,0xe09a62,Math.PI/2)}}}
    else if(t.urun=='corap'){const rk=[0x8f2b24,0x24508a,0xd49d2a,0x356e4c,0x733a7a],KR=0xf1e8d6;
      bx(q,3.0,.02,.02,0,2.22,.56,0x5d4026);
      for(let i=0;i<8;i++){const u=-1.25+i*.355,c=rk[i%5];// asılı çoraplar: lastik, konç, topuk, ayak
        cy(q,.062,.30,u,2.02,.56,c);cy(q,.066,.06,u,2.18,.56,KR);for(const y of[2.08,1.98])cy(q,.064,.025,u,y,.56,rk[(i+2)%5]);
        sp(q,.064,.064,.064,u,1.87,.56,KR);cy(q,.056,.14,u+.06,1.845,.56,c,0,0,1.25);sp(q,.056,.056,.056,u+.125,1.825,.56,KR)}
      for(let i=0;i<6;i++){const u=-1.25+i*.50,c=rk[(i+1)%5],c2=rk[(i+3)%5];// katlanmış çiftler: lastik, kuşaklar, yuvarlak burun
        for(let k=0;k<2+(i%2);k++){const y=1.01+k*.075,v=k*.02;bx(q,.32,.065,.24,u,y,v,c);bx(q,.07,.07,.245,u-.15,y,v,KR);for(const d of[-.04,.04])bx(q,.035,.069,.243,u+d,y,v,c2);cy(q,.12,.065,u+.16,y,v,KR)}}}
    else{const rk=[0xc73228,0x3e7d32,0x5e2b6b,0xd48e24];for(let i=0;i<5;i++){bx(q,.54,.22,.50,-1.15+i*.58,1.08,0,0x8a643d);for(let k=0;k<4;k++)sp(q,.09,.08,.09,-1.24+i*.58+(k%2)*.18,1.21,(k>>1)*.18-.08,rk[(i+k)%4])}}
    gr.add(mesh(q));
    const tab=yaziM(t.ad.toLocaleUpperCase('tr'),.24,'#fff','#12243ae0');tab.position.set(0,2.76,.55);gr.add(tab);
    g.add(gr);dondur(gr);
    kutu(x,z,3.35,1.15,t.ry,y-.4,2.6);
    // 4 tezgâhta satıcı
    if(t.satici){
      const sx=x-Math.sin(t.ry)*1.12,sz=z-Math.cos(t.ry)*1.12;
      if(yer('kişi',sx,sz,.3))npc(t.satici.ad,sx,sz,t.ry+Math.PI,{m:t.satici.m,dur:'tezgah'},()=>[[t.soz[Math.random()*t.soz.length|0]]],{y});
    }
    const al=()=>{
      if(S.money<t.fi){toast((t.satici?t.satici.ad+': "':'')+'Paran eksikmiş gardaş, canın sağ olsun.'+(t.satici?'"':''),'n',3000);return}
      S.money-=t.fi;snd.coin();save();
      const s=t.soz[Math.random()*t.soz.length|0];
      toast(`${t.ad} aldın (−${t.fi} ₺). ${t.satici?t.satici.ad+': "'+s+'"':s}`,'n',3600);
    };
    const px=x+Math.sin(t.ry)*.8,pz=z+Math.cos(t.ry)*.8;
    if(t.sebze){
      it(new V3(px,y+1.1,pz),()=>'Sebze tezgâhı',()=>{
        const ek=window.PAZAR.map(p=>({l:typeof p.ad=='function'?p.ad():p.ad,f:p.f})).filter(p=>p.l);
        if(!ek.length){al();return}
        menu('Sebze Tezgâhı',[{l:`Taze sebze al (${t.fi} ₺)`,f:al},...ek,{l:'Vazgeç'}]);
      },2.4);
    }else{
      it(new V3(px,y+1.1,pz),`${t.ad} al (${t.fi} ₺)`,al,2.4);
    }
  });
  // kilim dokuma tezgâhı (kilim standının yanında, açıkta)
  const tx=wx(-9.6),tz=wz(-17.4),ty=my(tx,tz),tl=[];
  yer('tezgâh',tx,tz,1.4);
  const DR=[0x9c2a24,0x1e3f6e,0xdca43a,0xefe3c8];
  for(const s of[-.85,.85]){bx(tl,.10,2.2,.10,s,1.1,0,0x6e4a2b);bx(tl,.16,.08,.7,s,.05,0,0x5a3a20)}
  cy(tl,.07,1.95,0,2.15,0,0x5a3a20,0,0,Math.PI/2);cy(tl,.09,1.95,0,.45,0,0x5a3a20,0,0,Math.PI/2);
  for(let i=0;i<29;i++)bx(tl,.008,1.64,.008,-.70+i*.05,1.33,0,0xe8dcc0);// çözgü telleri
  // dokunmuş alt yarı: kenar suyu, şeritler ve baklava motifi
  bx(tl,1.48,.82,.03,0,.93,0,DR[0]);bx(tl,1.30,.66,.036,0,.93,0,DR[3]);bx(tl,1.22,.58,.042,0,.93,0,DR[1]);
  for(let i=0;i<3;i++){const u=-.4+i*.4;[[.34,DR[2]],[.24,DR[0]],[.13,DR[3]]].forEach(([r,c],n)=>bx(tl,r,r,.048+n*.006,u,.93,0,c,0,0,Math.PI/4))}
  for(let i=0;i<22;i++){const u=-.67+i*.064;bx(tl,.032,.035,.044,u,1.30,0,DR[i%3]);bx(tl,.032,.035,.044,u,.56,0,DR[(i+1)%3])}
  bx(tl,.90,.05,.05,-.29,1.365,0,DR[2]);bx(tl,.45,.05,.07,.40,1.42,.03,0x8a643d);// atkı ve kirkit
  // yün yumaklı sepet ve sarılmış bir kilim
  put(tl,new THREE.CylinderGeometry(.24,.18,.24,12),-.55,.14,.45,0xa9855a);
  [[-.63,.30,.42,0],[-.47,.30,.44,1],[-.56,.31,.55,2],[-.53,.40,.46,3]].forEach(([x,y,z,c])=>sp(tl,.09,.085,.09,x,y,z,DR[c]));
  cy(tl,.11,.80,.45,.13,.42,DR[0],0,0,Math.PI/2);for(const k of[-.25,0,.25])cy(tl,.114,.07,.45+k,.13,.42,DR[k?2:3],0,0,Math.PI/2);
  for(const k of[-1,1]){cy(tl,.085,.012,.45+k*.404,.13,.42,DR[3],0,0,Math.PI/2);cy(tl,.045,.012,.45+k*.408,.13,.42,DR[1],0,0,Math.PI/2)}
  const tg=mesh(tl);tg.position.set(tx,ty,tz);tg.rotation.y=.35;g.add(tg);dondur(tg);
  const kt=yaziM('KİLİM TEZGÂHI',.22,'#ffcf3f','#12243ae0');kt.position.set(tx,ty+2.52,tz);kt.rotation.y=.35;g.add(kt);dondur(kt);
  kutu(tx,tz,1.8,.35,.35,ty-.4,2.2);
  it(new V3(tx,ty+1.1,tz),'Halı dokuma (kilim tezgâhı)',()=>kilimBasla(),2.5);
  if(l.length){const lm=mesh(l);g.add(lm);dondur(lm)}
}

/* ---------- 6. Çay bahçesi (asma çardak, 5 masa, tabureler, semaver) ---------- */
// asma: çardak kirişlerine yayılan küçük yaprak kümeleri (tek InstancedMesh, iki yüzlü)
function asmaKur(g,cx,cz,ty){
  const sk=new THREE.Shape(),uc=[[0,-.07],[.06,-.09],[.11,-.02],[.07,.01],[.10,.07],[.035,.06],[0,.12],[-.035,.06],[-.10,.07],[-.07,.01],[-.11,-.02],[-.06,-.09]];
  uc.forEach(([x,y],i)=>i?sk.lineTo(x,y):sk.moveTo(x,y));
  const yg=new THREE.ShapeGeometry(sk),l=[];
  for(let k=0;k<5;k++){const a=k*2.4,r=k?.17:0;put(l,yg,Math.cos(a)*r,hash(k,3)*.07,Math.sin(a)*r,k%2?0xffffff:0xd6e4b8,-Math.PI/2+(hash(k,5)-.5)*.9,0,a+hash(k,7),1.15,1.15,1.15)}
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x16260c});
  const n=330,I=new THREE.InstancedMesh(merge(l),mat,n),M=new THREE.Matrix4,Q=new THREE.Quaternion,E=new THREE.Euler,RK=[0x4a7d2c,0x5d9136,0x3d6a27,0x74a23e,0x87a83c];
  for(let i=0;i<n;i++){
    const h=k=>hash(i,k);let ox,oz;
    if(i%5<3){ox=(h(2)-.5)*10.8;oz=[-4,0,4][i%3]+(h(3)-.5)*1.1}
    else{ox=((i*7)%11-5)*1.04+(h(2)-.5)*.55;oz=(h(3)-.5)*8.5}
    const s=.8+h(4)*.55;
    Q.setFromEuler(E.set((h(5)-.5)*.5,h(6)*TAU,(h(8)-.5)*.5));
    I.setMatrixAt(i,M.compose(_v3.set(cx+ox,ty+.13+h(9)*.14,cz+oz),Q,_v1.set(s,s,s)));I.setColorAt(i,cA.set(RK[h(11)*5|0]));
  }
  I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();g.add(I);dondur(I);
}

function cayBahcesiKur(g){
  const cx=wx(CAY.x),cz=wz(CAY.z),y0=my(cx,cz),l=[];
  const AH=0x6e4a2c,AH2=0x52361f;
  // asma çardak: 11 x 8,5 m ahşap direkler ve üst kafes
  for(const ox of[-5.2,0,5.2])for(const oz of[-4.0,4.0]){
    const x=cx+ox,z=cz+oz,y=my(x,z);
    if(!yer('çit',x,z,.12))continue;
    bx(l,.16,2.95,.16,x,y+1.45,z,AH2);
    // direğe sarılan asma gövdesi
    const sar=[];for(let k=0;k<=24;k++){const a=k*.55+ox;sar.push(new V3(x+Math.cos(a)*.115,y+k*.12,z+Math.sin(a)*.115))}
    put(l,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sar),48,.022,5),0,0,0,0x6b5636);
    kutu(x,z,.24,.24,0,y-.4,3);
  }
  const ty=y0+2.92;
  for(const oz of[-4.0,0,4.0])bx(l,10.8,.12,.14,cx,ty,cz+oz,AH);
  for(let i=-5;i<=5;i++)bx(l,.10,.10,8.4,cx+i*1.04,ty+.08,cz,AH);
  asmaKur(g,cx,cz,ty);
  // sarkan üzüm salkımları
  const uzum=new THREE.SphereGeometry(1,7,5);
  for(let i=0;i<18;i++){
    const x=cx+((i*4)%11-5)*1.04+(hash(i,41)-.5)*.2,z=cz+(hash(i,43)-.5)*7.6,c=i%3?0x5d2f6a:0x8fae45;
    cy(l,.008,.14,x,ty-.02,z,0x5f4a2e);
    for(let k=0;k<13;k++){const s=k<5?0:k<9?1:k<12?2:3,a=k*2.4,r=[.062,.047,.03,0][s];put(l,uzum,x+Math.cos(a)*r,ty-.11-s*.058-(k%2)*.012,z+Math.sin(a)*r,c,0,0,0,.038,.042,.038)}
  }
  // 5 masa ve tabureler
  const masalar=[[-3.4,-1.8],[.4,-1.8],[4.0,-1.8],[-1.6,2.0],[2.6,2.0]];
  const bosTabure=[];
  masalar.forEach(([ox,oz],mi)=>{
    const x=cx+ox,z=cz+oz,y=my(x,z);
    if(!yer('masa',x,z,.55))return;
    // masa
    cy(l,.48,.05,x,y+.72,z,mi%2?0x9c2e28:0x1e4d7a);
    cy(l,.045,.70,x,y+.35,z,0x3a3e42);cy(l,.26,.04,x,y+.03,z,0x3a3e42);
    // masa üstünde çay tabağı
    cy(l,.045,.008,x+.12,y+.755,z-.08,0xefeae0);cy(l,.022,.06,x+.12,y+.785,z-.08,0x9a2f16);
    kutu(x,z,.95,.95,0,y-.3,.8);
    // 4 tabure (biri kalabalık için, diğerleri boş)
    const aci=[0,Math.PI/2,Math.PI,-Math.PI/2];
    aci.forEach((a,ti)=>{
      const sx=x+Math.cos(a)*.86,sz=z+Math.sin(a)*.86,sy=my(sx,sz);
      if(!yer('tabure',sx,sz,.25))return;
      bx(l,.34,.04,.34,sx,sy+.43,sz,0x9a6d42);
      for(const p of[-.13,.13])for(const q of[-.13,.13])bx(l,.03,.42,.03,sx+p,sy+.21,sz+q,0x6e4b2b);
      if(ti==0||ti==2)bosTabure.push({x:sx,z:sz,y:sy,ry:Math.atan2(-(x-sx),-(z-sz))});
    });
  });
  // semaver tezgâhı (çardağın doğu ucunda)
  const smx=cx+5.9,smz=cz-.6,smy=my(smx,smz);
  yer('tezgâh',smx,smz,.75);
  bx(l,1.2,.88,.75,smx,smy+.44,smz,0x7a5434);bx(l,1.28,.05,.82,smx,smy+.90,smz,0x9e744c);
  cy(l,.17,.42,smx,smy+1.14,smz,0xc98a36);// semaver gövde
  cy(l,.11,.14,smx,smy+1.42,smz,0xd99e42);// demlik
  cy(l,.035,.32,smx,smy+1.56,smz,0xb87a2e);// baca
  for(let i=0;i<4;i++)cy(l,.024,.065,smx-.38+i*.09,smy+.96,smz+.18,0xefeae0);
  kutu(smx,smz,1.25,.82,0,smy-.3,1.5);
  const m=mesh(l);g.add(m);dondur(m);
  const ct=yaziM('ÇAY BAHÇESİ · 10 ₺',.24,'#ffcf3f','#12243ae0');ct.position.set(cx,ty-.3,cz-4.12);ct.rotation.y=Math.PI;g.add(ct);dondur(ct);
  // eldeki çay bardağı (oyuncunun sağ eline takılır, gizli başlar)
  if(me&&!elBardak){
    const ql=[];cy(ql,.021,.064,0,0,0,0x9a2f16);cy(ql,.026,.012,0,.034,0,0xe9e2d0);cy(ql,.017,.012,0,-.034,0,0xe9e2d0);
    const av=avuc(me,'R');elBardak=ek(me,'handR',ql,av.p.x,av.p.y,av.p.z);
    elBardak.quaternion.setFromUnitVectors(AY,av.h);elBardak.visible=false;
  }
  const caySoyle=(tb)=>{
    if(S.money<10){toast('Çay 10 ₺ ama bugün bizden olsun gardaş, afiyet olsun.','n',3200)}
    else{S.money-=10;snd.coin();save();toast('Semaverden taze çay geldi (−10 ₺). Afiyet olsun!','n',3200)}
    if(tb){sit(new V3(tb.x,tb.y,tb.z),tb.ry);me.an.o.cay=1}
    if(elBardak){elBardak.visible=true;bardakT=35}
  };
  bosTabure.forEach((tb,i)=>{
    it(new V3(tb.x,tb.y+.5,tb.z),i%2?'Tabureye otur':'Çay söyle (10 ₺) ve otur',()=>i%2?sit(new V3(tb.x,tb.y,tb.z),tb.ry):caySoyle(tb),1.5);
  });
  it(new V3(smx,smy+1.1,smz),'Semaverden çay söyle (10 ₺)',()=>{
    const yk=bosTabure.reduce((a,b)=>!a||Math.hypot(b.x-pl.x,b.z-pl.z)<Math.hypot(a.x-pl.x,a.z-pl.z)?b:a,null);
    caySoyle(yk);
  },2.3);
}

/* ---------- 7. Köfteci arabası (Sivas köftesi, mangal dumanı, 90 ₺) ---------- */
function kofteciKur(g){
  const cx=wx(-19),cz=wz(-23),y0=my(cx,cz),l=[],RY=.08;
  if(roadAt(cx,cz)||!yer('tezgâh',cx,cz,1.3))return;
  // araba gövdesi, tekerler, camekân, mangal ve köz
  bx(l,2.3,.85,1.0,0,.62,0,0xb53226);bx(l,2.36,.08,1.06,0,1.06,0,0xd4d8dc);
  for(const s of[-.85,.85])put(l,gCyl24,s,.26,.54,0x202226,Math.PI/2,0,0,.26,.07,.26);
  for(const s of[-.85,.85])put(l,gCyl24,s,.26,-.54,0x202226,Math.PI/2,0,0,.26,.07,.26);
  for(const s of[-1.12,1.12])bx(l,.06,1.35,.06,s,1.72,-.46,0x9fa5aa);
  for(const s of[-1.12,1.12])bx(l,.06,1.35,.06,s,1.72,.46,0x9fa5aa);
  bx(l,2.5,.06,1.4,0,2.42,0,0xf0ead8,.08);bx(l,2.5,.16,.05,0,2.35,.70,0xb53226);
  // mangal + köz + köfteler
  bx(l,.95,.24,.64,-.45,1.18,0,0x2b2d30);bx(l,.84,.05,.52,-.45,1.29,0,0xd94b1e);
  for(let i=0;i<6;i++)sp(l,.065,.025,.045,-.72+(i%3)*.22,1.34,(i>>1)*.18-.09,0x5a2d1b);
  bx(l,.7,.04,.45,.55,1.10,0,0xd9d3c3);// ekmek tahtası
  const gr=new THREE.Group();gr.position.set(cx,y0,cz);gr.rotation.y=RY;
  gr.add(mesh(l));
  const kt=yaziM('SİVAS KÖFTESİ · 90 ₺',.22,'#ffcf3f','#8f2b24');kt.position.set(0,2.62,.68);gr.add(kt);
  g.add(gr);dondur(gr);
  kutu(cx,cz,2.4,1.15,RY,y0-.4,2.5);
  // mangal dumanı (havuzlanmış 10 küre, yeni nesne üretmez)
  dumanM=new THREE.MeshBasicMaterial({color:0xe8e6e2,transparent:true,opacity:.35,depthWrite:false});
  const dg=new THREE.SphereGeometry(.14,6,5);
  duman=[];
  for(let i=0;i<10;i++){
    const m=new THREE.Mesh(dg,dumanM.clone());g.add(m);
    duman.push({m,ox:cx-.42,oy:y0+1.45,oz:cz,p:i/10});
  }
  it(new V3(cx,y0+1.1,cz),'Sivas köftesi al (90 ₺)',()=>{
    if(S.money<90){toast('Köfte 90 ₺ gardaş, paran yetmedi.','n',2800);return}
    S.money-=90;snd.coin();snd.nz(.22,.08,1600,1.2);save();
    toast('Tuz, et, köz ateş. Sivas köftesi sade olur, afiyet olsun! (−90 ₺)','n',3800);
  },2.4);
}

/* ---------- 8. Banklar, çınarlar, fenerler (en çok 3 gerçek ışık), güvercinler ---------- */
function cevreKur(g){
  const l=[];
  // 5 ulu çınar: oyunun geniş yapraklı ağacıyla aynı gövde, yaprak ve doku
  const[govde,yaprak]=treeGeo(1);
  yaprak.computeBoundingBox();
  const bb=yaprak.boundingBox,tac=Math.max(-bb.min.x,bb.max.x,-bb.min.z,bb.max.z),doku=pools[1].L.material.map;
  const yM=snowTop(new THREE.MeshLambertMaterial({map:doku,vertexColors:true,alphaTest:.45,side:THREE.DoubleSide}),.6),eski=yM.onBeforeCompile;
  yM.onBeforeCompile=s=>{eski.call(yM,s);FLATN(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>'+LEAF)};
  const cinar=[[-31.5,-20,1.65],[-32,-3,1.55],[13,-22.5,1.5],[33.5,-9,1.6],[33.5,19,1.75]].filter(([lx,lz,s])=>!roadAt(wx(lx),wz(lz))&&yer('ağaç',wx(lx),wz(lz),tac*s));
  const gI=new THREE.InstancedMesh(govde,new THREE.MeshLambertMaterial({vertexColors:true}),cinar.length),yI=new THREE.InstancedMesh(yaprak,yM,cinar.length);
  yI.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:doku,alphaTest:.45,side:THREE.DoubleSide});
  const M=new THREE.Matrix4,Q=new THREE.Quaternion,up=new V3(0,1,0);
  cinar.forEach(([lx,lz,s],i)=>{
    const x=wx(lx),z=wz(lz),y=my(x,z);
    M.compose(_v1.set(x,y-.1,z),Q.setFromAxisAngle(up,i*1.9+.4),_v2.set(s,s,s));gI.setMatrixAt(i,M);yI.setMatrixAt(i,M);
    yI.setColorAt(i,cA.set(0x86985c).multiplyScalar(1.05+.25*hash(i,61)));
    bx(l,1.3,.14,1.3,x,y+.05,z,0x9c9586);bx(l,1.06,.16,1.06,x,y+.06,z,0x5a432c);// ağaç dibi
    kutu(x,z,.8,.8,0,y-.4,4.5);
  });
  for(const I of[gI,yI]){I.castShadow=I.receiveShadow=true;I.computeBoundingSphere();g.add(I);dondur(I)}
  // 8 bank (boş olanlara oturulur); ikisi yapının meydana bakan cephesinin önünde
  const banklar=[[-7,-9,0],[7,-9,0],[7,7,Math.PI],[-30,-11,Math.PI/2],[-30,4,Math.PI/2],[33,4,-Math.PI/2]];
  const bina=binalar.reduce((a,o)=>!a||o.w*o.d>a.w*a.d?o:a,null);
  if(bina){// merkeze bakan uzun cephe
    const o=bina,yon=(MX-o.x)*o.c-(MZ-o.z)*o.s<0?-1:1,nx=o.c*yon,nz=-o.s*yon;
    for(const v of[-10,1.5]){const t=v*yon*-1,x=o.x+nx*(o.w+1.9)+t*o.s,z=o.z+nz*(o.w+1.9)+t*o.c;banklar.push([x-MX,z-MZ,Math.atan2(nx,nz)])}
  }
  banklar.forEach(([lx,lz,ry],bi)=>{
    const x=wx(lx),z=wz(lz),y=my(x,z);
    if(roadAt(x,z)||!yer('bank',x,z,1.05))return;
    const c=Math.cos(ry),s=Math.sin(ry),p=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
    for(const q of[-.8,.8]){const[px,pz]=p(q,0);bx(l,.08,.46,.46,px,y+.23,pz,0x2d3238,0,ry)}
    bx(l,2.0,.06,.44,x,y+.46,z,0x8a5b32,0,ry);
    const[bx2,bz2]=p(0,-.20);bx(l,2.0,.38,.06,bx2,y+.74,bz2,0x8a5b32,-.16,ry);
    // ilk ikisine kalabalık oturuyor; kalan 6 bank oyuncuya açık
    if(bi>=2)it(new V3(x,y+.6,z),'Banka otur',()=>sit(new V3(x,y,z),ry+Math.PI),1.6);
  });
  // 8 fener (gece yanar, en çok 3 gerçek PointLight)
  const fenerYer=[[-8,-15],[8,-15],[-6,-2.5],[6.5,13],[-29,-6],[15,-12],[29,11],[8,26]];
  const camL=[];
  for(const[lx,lz]of fenerYer){
    const x=wx(lx),z=wz(lz),y=my(x,z);
    if(roadAt(x,z)||!yer('fener',x,z,.2))continue;
    cy(l,.10,.65,x,y+.32,z,0x2a2f35);cy(l,.045,3.5,x,y+2.2,z,0x2a2f35);
    bx(l,.28,.06,.28,x,y+4.18,z,0x22262b);
    sp(camL,.15,.22,.15,x,y+3.98,z,0xffe2a4);
    kutu(x,z,.32,.32,0,y-.4,4.2);
  }
  const m=mesh(l);g.add(m);dondur(m);
  fenerM=new THREE.MeshBasicMaterial({color:0x666a70});
  const fm=new THREE.Mesh(merge(camL),fenerM);g.add(fm);dondur(fm);
  // 3 meydan fener ışığı (havuzdan paylaşılır)
  isiklar=[];
  for(const[lx,lz]of[[0,-15],[-19,-7],[17,14]]){
    const x=wx(lx),z=wz(lz),L=lamba(0xffcf82,0,36,1.4);
    L.position.set(x,my(x,z)+4.2,z);g.add(L);dondur(L);isiklar.push(L);
  }
  // 10 güvercin: yaklaşınca havalanıp sonra döner
  guvercin=[];
  const gvG=new THREE.Group();
  for(let i=0;i<10;i++){
    const a=i*2.3,r=3.6+hash(i,9)*5.2,hx=wx(Math.cos(a)*r);let hz=wz(Math.sin(a)*r);
    if(binaD(hx,hz)<1.6)hz=wz(-Math.abs(Math.sin(a)*r));// yapı tarafına konmaz
    const hy=my(hx,hz);
    const pg=new THREE.Group(),bl=[];
    sp(bl,.075,.065,.13,0,.09,0,0x8d9399);sp(bl,.042,.042,.045,0,.155,-.10,0x6e767d);
    cn(bl,.014,.04,0,.15,-.15,0xd49c36,-Math.PI/2);bx(bl,.07,.015,.11,0,.09,.12,0x555c63,.18);
    pg.add(mesh(bl));
    const kan=[];
    for(const s of[-1,1]){const kl=[];bx(kl,.17,.012,.09,s*.085,0,0,0x747c84);const km=mesh(kl);km.position.set(s*.05,.11,-.01);pg.add(km);kan.push(km)}
    pg.position.set(hx,hy,hz);pg.rotation.y=hash(i,4)*TAU;gvG.add(pg);
    guvercin.push({g:pg,kan,hx,hz,x:hx,y:hy,z:hz,st:0,t:0,a:0,R:6+hash(i,7)*5,ph:hash(i,5)*9});
  }
  g.add(gvG);
}

/* ---------- 9. Kangal köşesi (çitli alan, 2 kangal, yetiştirici) ---------- */
function kangalKur(g){
  const cx=wx(22.2),cz=wz(-19.0),y0=my(cx,cz),l=[];
  const x0=cx-4.8,x1=cx+4.8,z0=cz-4.2,z1=cz+4.2;
  // ahşap çit (batı tarafta küçük giriş kapısı)
  const cit=(ax,az,bx2,bz2)=>{
    const L=Math.hypot(bx2-ax,bz2-az),n=Math.max(2,Math.round(L/1.8)),ry=-Math.atan2(bz2-az,bx2-ax);
    for(let i=0;i<=n;i++){const x=lerp(ax,bx2,i/n),z=lerp(az,bz2,i/n);if(yer('çit',x,z,.1))bx(l,.10,1.2,.10,x,my(x,z)+.58,z,0x6e4d2e)}
    for(const h of[.36,.88])bx(l,L,.06,.06,(ax+bx2)/2,my((ax+bx2)/2,(az+bz2)/2)+h,(az+bz2)/2,0x8a643d,0,ry);
    kutu((ax+bx2)/2,(az+bz2)/2,L,.22,ry,y0-.4,1.3);
  };
  cit(x0,z0,x1,z0);cit(x1,z0,x1,z1);cit(x0,z1,x1,z1);cit(x0,z0,x0,z0+5.2);cit(x0,z1-1.6,x0,z1);
  // köpek kulübesi ve su kabı
  const kx=cx+2.6,kz=cz-2.1,ky=my(kx,kz);
  yer('kulübe',kx,kz,.9);
  bx(l,1.5,1.0,1.3,kx,ky+.50,kz,0x8a5e36);bx(l,1.8,.08,1.6,kx,ky+1.06,kz,0x7d3a2c,.14);bx(l,.46,.56,.06,kx-.76,ky+.30,kz,0x1d1814);
  cy(l,.24,.10,cx-1.2,my(cx-1.2,cz+1.8)+.05,cz+1.8,0x7a8086);cy(l,.20,.02,cx-1.2,my(cx-1.2,cz+1.8)+.09,cz+1.8,0x4c8da0);
  kutu(kx,kz,1.6,1.4,0,ky-.3,1.2);
  const m=mesh(l);g.add(m);dondur(m);
  const tab=yaziM('SİVAS KANGALI',.26,'#ffcf3f','#6d3a22');tab.position.set(x0-.08,y0+1.52,cz-.8);tab.rotation.y=-Math.PI/2;g.add(tab);dondur(tab);

  // 2 kangal
  kangal=[];
  const sevLaf=['Bozo kuyruğunu kıvırıp başını eline yasladı. Yumuşak huylu dev!','Aslan hırlamadan gözünün içine baktı, başını okşattı.','Sürüye bekçi, dosta yoldaş: Sivas Kangalı böyle olur.'];
  let si=0;
  [['Bozo',cx-1.0,cz-.6,.6],['Aslan',cx+1.2,cz+1.4,2.2]].forEach(([ad,x,z,r])=>{
    const d=beast('kangal');d.position.set(x,my(x,z),z);d.rotation.y=r;scene.add(d);
    const o={ad,g:d,x,z,hx:x,hz:z,r,tx:x,tz:z,w:1+Math.random()*3,vs:0,mutT:0,x0:x0+.9,x1:x1-.9,z0:z0+.9,z1:z1-.9};
    kangal.push(o);
    const I={p:new V3(x,my(x,z)+.9,z),l:ad+' (Kangal) sev',f:()=>{snd.bark();o.mutT=5;toast(sevLaf[si++%sevLaf.length],'n',3400)},r:3.2};
    IT.push(I);o.it=I;
  });
  // yetiştirici Osman
  const yx=x0-1.1,yz=cz+1.2;
  if(yer('kişi',yx,yz,.3))npc('Yetiştirici Osman',yx,yz,Math.PI/2,{m:'memis',dur:'arka'},()=>[['Hoş geldin gardaş. Bunlar bizim safkan Sivas Kangalları, Bozo ile Aslan.','İstersen çitin kenarından sev, ya da sana Kangal hakkında üç kısa soru sorayım.'],()=>kangalMenu()],{y:my(yx,yz)});
}
function kangalMenu(){
  menu('Yetiştirici Osman',[
    {l:'Kangal hakkında ne biliyorsun? (3 soru)',cls:'ana',f:()=>kangalBasla()},
    {l:'Kangallar hakkında bilgi ver',f:()=>talk('Yetiştirici Osman',['Yetişkin bir Kangal\'ın omuz yüksekliği 65 ile 80 cm arasındadır, iri ve güçlüdür.','Asıl işi sürü korumaktır; yüzünde siyah maskesi, sırtına doğru kıvrık kuyruğu olur.','Sert görünür ama insanına, çocuğa karşı pamuk gibidir.'],kangalMenu)},
    {l:'Eyvallah'}
  ]);
}

/* ---------- 10. Penaltı sahası (doğu kenarı, kale, ağ, kırmızı beyaz kaleci) ---------- */
function kaleciModel(){
  const n='kaleci_sivas';
  if(!CH.insan[n]){
    const b=CH.insan.oyuncu,im=texC.oyuncu_c.image,cv=document.createElement('canvas');
    cv.width=im.width;cv.height=im.height;const cg=cv.getContext('2d');cg.drawImage(im,0,0);
    const D=cg.getImageData(0,0,cv.width,cv.height),a=D.data;
    // gömlek bölgesini kırmızı beyaz çubuklu formaya boya
    for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){
      const i=(y*cv.width+x)*4,r=a[i],e=Math.max(a[i+1],a[i+2]),w=clamp((r-e*1.35-8)/26,0,1);
      if(w>0){
        const serit=((x/18|0)%2)==0,l=clamp(r/190,.45,1.15);
        const tr=serit?208:242,tg=serit?34:240,tb=serit?38:236;
        a[i]=lerp(a[i],Math.min(255,tr*l),w);a[i+1]=lerp(a[i+1],Math.min(255,tg*l),w);a[i+2]=lerp(a[i+2],Math.min(255,tb*l),w);
      }
    }
    cg.putImageData(D,0,0);
    const t=new THREE.CanvasTexture(cv);t.flipY=texC.oyuncu_c.flipY;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    texC[n+'_c']=t;texC[n+'_a']=texC.oyuncu_a;CH.insan[n]={...b,ref:b.ref||'oyuncu'};
  }
  return n;
}

function topDokusu(){
  const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');
  g.fillStyle='#f4f3ee';g.fillRect(0,0,128,64);g.fillStyle='#1b1d22';
  for(let y=0;y<4;y++)for(let x=0;x<6;x++){g.beginPath();g.arc(x*22+(y%2)*11,y*16+8,4.6,0,TAU);g.fill()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

const PEN={cx:wx(24),kz:wz(-7.5),tz:wz(2.5),gw:4.6,gh:2.25,gd:1.5};
function penaltiKur(g){
  const cx=PEN.cx,kz=PEN.kz,tz=PEN.tz,y0=my(cx,kz),l=[];
  // kale direkleri (genişlik 4,6 m, yükseklik 2,25 m, derinlik 1,5 m)
  const hw=PEN.gw/2,gh=PEN.gh,gd=PEN.gd,DR=0xf5f5f2;
  for(const s of[-1,1]){
    cy(l,.065,gh,cx+s*hw,y0+gh/2,kz,DR);
    cy(l,.045,gd,cx+s*hw,y0+.04,kz-gd/2,DR,Math.PI/2);
    cy(l,.045,Math.hypot(gd,gh),cx+s*hw,y0+gh/2,kz-gd/2,0xd8dce0,Math.atan2(gd,gh));
  }
  cy(l,.065,PEN.gw+.13,cx,y0+gh,kz,DR,0,0,Math.PI/2);
  cy(l,.045,PEN.gw,cx,y0+.04,kz-gd,0xd8dce0,0,0,Math.PI/2);
  // kenar ahşap saha sınırı
  for(const s of[-1,1])bx(l,.14,.16,17.2,cx+s*7.0,my(cx+s*7.0,tz-4)+.08,tz-1.5,0x8a643d);
  const gm=mesh(l);g.add(gm);dondur(gm);
  kutu(cx-hw,kz-.4,.22,1.1,0,y0-.3,gh+.2);kutu(cx+hw,kz-.4,.22,1.1,0,y0-.3,gh+.2);kutu(cx,kz-gd,PEN.gw,.2,0,y0-.3,gh);

  // sarsılabilir kale ağı (arka + üst + iki yan)
  const agP=[],agI=[];
  const ekAg=(nx,ny,fn)=>{
    const st=agP.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const p=fn(i/nx,j/ny);agP.push(p[0],p[1],p[2])}
    const w1=nx+1;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=st+j*w1+i;agI.push(a,a+1,a+w1,a+1,a+w1+1,a+w1)}
  };
  ekAg(12,6,(u,v)=>[cx+lerp(-hw,hw,u),y0+lerp(0,gh,v),kz-gd]);
  ekAg(12,4,(u,v)=>[cx+lerp(-hw,hw,u),y0+gh,kz-lerp(0,gd,v)]);
  for(const s of[-1,1])ekAg(4,6,(u,v)=>[cx+s*hw,y0+lerp(0,gh,v),kz-lerp(0,gd,u)]);
  const agG=new THREE.BufferGeometry();agG.userData.sk=1;
  agG.setAttribute('position',new THREE.Float32BufferAttribute(agP,3));
  agG.setIndex(agI);
  penAgBaz=new Float32Array(agP);
  penAg=new THREE.Mesh(agG,new THREE.MeshBasicMaterial({color:0xf2f2ec,wireframe:true,transparent:true,opacity:.68}));
  g.add(penAg);

  // futbol topu
  penTop=new THREE.Mesh(new THREE.SphereGeometry(.125,14,10),new THREE.MeshLambertMaterial({map:topDokusu()}));
  penTop.castShadow=true;penTop.position.set(cx,my(cx,tz)+.125,tz);g.add(penTop);

  // nişan halkası (yalnız penaltı modunda görünür)
  penOk=new THREE.Mesh(new THREE.RingGeometry(.16,.24,20),new THREE.MeshBasicMaterial({color:0xffcf3f,side:THREE.DoubleSide,depthTest:false}));
  penOk.position.set(cx,y0+1.1,kz+.15);penOk.visible=false;penOk.renderOrder=12;g.add(penOk);

  // kırmızı beyaz formalı kaleci
  const km=kaleciModel();yer('kişi',cx,kz+.45,.3);
  kaleciNpc=person({m:km,dur:'bel'});
  kaleciNpc.position.set(cx,y0,kz+.45);kaleciNpc.rotation.y=Math.PI;scene.add(kaleciNpc);
  const pt=yaziM('PENALTI SAHASI',.24,'#ffcf3f','#8f2b24');pt.position.set(cx,y0+gh+.48,kz-.1);g.add(pt);dondur(pt);

  it(new V3(cx,my(cx,tz)+.8,tz),'Penaltı at (5 atış)',()=>penBasla(),3.4);
}

/* ---------- 11. Kalabalık (16 kişi, telefonda 9; 9'u yürür, birbirinden geçmez) ---------- */
const LAFLAR=[
  'Bugün meydan pek şenlikli, çay bahçesinde yer zor bulunuyor.',
  'Taç kapının gölgesinde oturmak yaz sıcağında gibisi yok.',
  'Sivas köftesinin kokusu ta pazarın başına kadar geliyor.',
  'Sabah madımak aldım, akşama pastırmalı pişireceğiz.',
  'Kelkit ovasında hasat yaklaştı, traktörler erken kalkıyor.',
  'Âşık Dursun\'un sazı bugün ayrı bir yanık çalıyor.',
  'Şadırvanın suyu dağdan gelir, yazın bile elini dondurur.',
  'Kışın buralar bembeyaz olur, ayazı adamı kendine getirir.',
  'Pazardaki tulum peynirinden bir kalıp al, pişman olmazsın.',
  'Çay bahçesinde semaver hiç sönmez, her daim taze dem var.',
  'Kangal köşesindeki Bozo\'yu sevdin mi? Koca yürekli hayvandır.',
  'Suşehri\'nin pazarı kuruldu mu civar köylerin yarısı buraya iner.',
  'Çınarların altında oturup güvercinlere bakmak bütün stresi alır.',
  'Penaltı sahasında kaleci bu aralar çok formda, köşeye vurman lazım.',
  'Kilim tezgâhındaki desenleri eskiden ninelerimiz ezbere dokurdu.',
  'Akşam olunca meydanın fenerleri yanar, bir başka güzel olur burası.',
  'Yolun düşerse Kılıçkaya Barajı\'na da çık, manzarası harika.',
  'El örgüsü yün çorap aldım, Sivas kışına hazırlık şimdiden.'
];
const ADLAR=['Ahmet','Fatma','Mustafa','Ayşe','Mehmet','Zehra','Ali','Emine','Hasan','Elif','İbrahim','Havva','Yusuf','Merve','Ömer','Seda'];
const MODS=['erkek','hatice','erkek2','gelin','huseyin','gelin2','veysel','kemal','memis'];

function kalabalikKur(){
  kalabalik=[];
  const topN=touch?9:16,yuruN=touch?5:9;
  const rotalar=[
    [[-10,-14],[-2,-13],[10,-13],[12,4],[5,5],[5,-6],[-8,-6]],
    [[-9,-10],[11,-11],[13,10],[4,10],[3.5,-4]],
    [[-20,-17],[-20,1],[-18,1],[-18,-17]],
    [[-28,-17],[-28,2],[-21,2],[-21,-17]],
    [[-5,-5],[5,-5],[5,5],[3.5,-3]],
    [[11,-12],[14,11],[5,10],[3.5,-4],[-3,-11]],
    [[9,12],[9,25],[27,25],[27,12],[17,11]],
    [[-7,-23.5],[-6.5,-14],[-2.5,-13],[-5,-6.5],[-7,-12]],
    [[-7,-13],[0,-16],[0,-24.5],[0,-16],[7,-13],[8,-6]],
  ];
  MEYDAN.rotalar=rotalar.map(r=>r.map(([a,b])=>[wx(a),wz(b)]));
  // yürüyenler
  for(let i=0;i<yuruN;i++){
    const r=MEYDAN.rotalar[i%rotalar.length];
    const st=i%r.length,p=free(r[st][0],r[st][1],.8);
    const m=MODS[i%MODS.length],g=person({m});
    const y=my(p[0],p[1]);g.position.set(p[0],y,p[1]);scene.add(g);
    const k={ad:ADLAR[i],g,x:p[0],y,z:p[1],ry:0,tip:'yuru',rota:r,wi:(st+1)%r.length,hiz:1.05+(i%3)*.16,vx:0,vz:0,laf:LAFLAR[i%LAFLAR.length],durT:0};
    const I={p:new V3(p[0],y+1.3,p[1]),l:k.ad+' ile konuş',f:()=>{k.face=true;talk(k.ad,[k.laf],()=>{k.face=false});dlg.who=k},r:2.2};
    IT.push(I);k.it=I;kalabalik.push(k);
  }
  // oturanlar (banklar ve çay bahçesi masaları) + ikili sohbet edenler
  const duran=[
    {lx:-7,lz:-9,ry:Math.PI,tip:'otur',yuk:.46},
    {lx:7,lz:-9,ry:Math.PI,tip:'otur',yuk:.46},
    {lx:CAY.x-3.4,lz:CAY.z-.94,ry:0,tip:'otur',yuk:.44,cay:1},
    {lx:CAY.x+.4,lz:CAY.z-.94,ry:0,tip:'otur',yuk:.44,cay:1},
    {lx:CAY.x-1.6,lz:CAY.z+1.14,ry:Math.PI,tip:'otur',yuk:.44,cay:1},
    {lx:9.4,lz:-2,ry:-Math.PI/2,tip:'sohbet'},
    {lx:10.9,lz:-2,ry:Math.PI/2,tip:'sohbet'},
  ];
  for(let j=0;j<topN-yuruN&&j<duran.length;j++){
    const d=duran[j],i=yuruN+j,x=wx(d.lx),z=wz(d.lz);
    let p=d.tip=='otur'?[x,z]:free(x,z,.6),tip=d.tip;
    if(!yer('kişi',p[0],p[1],.3))continue;
    const y=my(p[0],p[1]),o={m:MODS[(i+2)%MODS.length]};
    if(tip=='otur'){o.yuk=d.yuk;if(d.cay)o.cay=1;o.fz=j*1.7}
    else o.dur=j%2?'bel':'arka';
    const g=person(o);g.position.set(p[0],y,p[1]);g.rotation.y=d.ry;
    if(tip=='otur'){g.an.mode='otur';g.an.mw={otur:1}}
    if(tip=='otur'&&d.cay){const ql=[];cy(ql,.021,.062,0,0,0,0x9a2f16);cy(ql,.026,.012,0,.034,0,0xe9e2d0);const av=avuc(g,'R'),bm=ek(g,'handR',ql,av.p.x,av.p.y,av.p.z);bm.quaternion.setFromUnitVectors(AY,av.h)}
    scene.add(g);
    const k={ad:ADLAR[i%ADLAR.length],g,x:p[0],y,z:p[1],ry:d.ry,tip,laf:LAFLAR[i%LAFLAR.length],faz:j*2.1};
    const I={p:new V3(p[0],y+1.3,p[1]),l:k.ad+' ile konuş',f:()=>{k.face=true;talk(k.ad,[k.laf],()=>{k.face=false});dlg.who=k},r:2.2};
    IT.push(I);k.it=I;kalabalik.push(k);
  }
  MEYDAN.kisiler=kalabalik;
}

/* ---------- 12. Âşık Dursun ve Karplus-Strong saz ---------- */
const ASIK_HAVUZ=[
  {konu:'Sivas ayazı',d:['Sivas ayazında dereler donar','Saçaklara ince buzları konar','Dışarıda tipi savrulup durur'],s:[['İçeride odun sobası yanar',1],['Güneşli yaylada kavunlar kanar',0],['İçeride sıcak çayımız tüter',0]]},
  {konu:'Kızılırmak',d:['Kızılırmak kızıla çalıp akar','Kıyısında söğütler suya bakar','Bozkırın bağrından süzülüp gider'],s:[['Köprüler üstünden türküler yakar',1],['Pazarda çömlekçi testiler çakar',0],['Uzak denizlere kavuşup gider',0]]},
  {konu:'Kelkit ovası',d:['Kelkit ovasında başaklar sarı','Çiçekten çiçeğe gezinir arı','İki dağ arası bereket dolmuş'],s:[['Harmana dökülür ovamın varı',1],['Tuzlu okyanusta yüzüyor darı',0],['Harmana dökülür buğdayın çoğu',0]]},
  {konu:'Kangal',d:['Kangal sürüsünün başında durur','Gece kurdu görse göğsünü vurur','Kara maskesinde yiğitlik saklı'],s:[['Sabaha dek bütün yaylayı korur',1],['Denizde yelkenli gemiler kurur',0],['Sabaha dek bütün kuzuyu bekler',0]]},
  {konu:'Gurbet',d:['Gurbetin yolları sılaya ırak','Mektupta kurumuş bir yeşil yaprak','Gönlümde tüter o köyün ocağı'],s:[['Bekliyor beni o mübarek toprak',1],['Tarlada kalıyor kırık bir orak',0],['Bekliyor beni o sevdiğim diyar',0]]},
  {konu:'Madımak',d:['Baharda yamaçlar madımak dolu','Sepeti alanlar tutar dağ yolu','Pastırma doğranır bakır tencere'],s:[['Kokusu sarıyor sağı ve solu',1],['Kışın ortasında yağıyor dolu',0],['Tadıyla şenlenir bütün soframız',0]]},
  {konu:'Halay',d:['Davulun sesiyle gençler el tutar','Mendili sallayan ilk adım atar','Zurna inletirken köy meydanını'],s:[['Her adım gönüle bin neşe katar',1],['Duvarda eski bir saat hep yatar',0],['Her adım yüreğe coşku getirir',0]]},
  {konu:'Sivas ayazı',d:['Yıldız Dağı\'ndan rüzgârı pek serin','Kışın karları olur çokça derin','Atkını sıkıca sarıp yürürsen'],s:[['Kıymetini bilirsin sıcak yerin',1],['Sıcakta kuruyor alnında terin',0],['Kıymetini bilirsin sıcak evin',0]]},
  {konu:'Kızılırmak',d:['Bahar yağmuruyla suları taşar','Kıvrıla kıvrıla tepeler aşar','Kızılırmak can verir toprağına'],s:[['Onun kıyısında nice köy yaşar',1],['Kedi duvarlarda zıplayıp şaşar',0],['Onun kıyısında nice köy durur',0]]},
  {konu:'Kelkit ovası',d:['Akşam olunca Kelkit\'te yel diner','Güneşin kızılı dağlardan iner','Çobanlar dönerken köyün yoluna'],s:[['Semaver başında yorgunluk siner',1],['Gemici limanda vapura biner',0],['Çayların başında yorgunluk geçer',0]]},
  {konu:'Gurbet',d:['Turnalar dizilip sıraya gider','Gurbetçi el açıp bir dua eder','Bir selam yollasan Suşehri\'mize'],s:[['Silinir gönülden biriken keder',1],['Demirci örsünde nalını güder',0],['Silinir gönülden bütün acılar',0]]},
  {konu:'Halay',d:['Meydanda ustalar davulu çalar','Sıraya girenler ezgiye dalar','Sivas\'ın halayı bir başka olur'],s:[['Sesiyle ovaya şenliği salar',1],['Tencere başında kepçeyi yalar',0],['Sesiyle ovaya şenlik getirir',0]]},
];
MEYDAN.asik=ASIK_HAVUZ;

// kısa Karplus-Strong telli saz sentezi (özgün ezgi)
const SAZ_B={};
function sazTel(freq,t=0,v=.26,sur=.75){
  if(!AC)return;
  const fk=Math.round(freq*10)/10;
  let b=SAZ_B[fk];
  if(!b){
    const sr=AC.sampleRate,N=Math.max(2,Math.round(sr/fk)),L=Math.min(sr*1.1|0,Math.round(sr*sur));
    b=SAZ_B[fk]=AC.createBuffer(1,L,sr);
    const d=b.getChannelData(0);let p=0;
    for(let i=0;i<N;i++){p=p*.4+(Math.random()*2-1)*.6;d[i]=p*(i<N*.5?1:.65)}
    for(let i=N;i<L;i++)d[i]=(d[i-N]*.54+d[i-N+1]*.46)*.993;
  }
  const s=AC.createBufferSource(),g=AC.createGain(),f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter();
  f1.type='peaking';f1.frequency.value=1850;f1.gain.value=4.5;
  f2.type='lowshelf';f2.frequency.value=260;f2.gain.value=2.5;
  s.buffer=b;g.gain.value=v;s.connect(f1).connect(f2).connect(g).connect(mg);
  s.start(AC.currentTime+t);
}
const SAZ_DIZI=[0,1.75,3,5,7,8.75,10,12];// özgün deyiş dizisi (D3 tabanlı)
function sazEzgi(tip=0){
  if(!AC)return;
  const motif=tip==1?[0,2,4,5,7,4,2,0]:tip==2?[4,3,2,1,0]:[4,5,4,3,2,3,1,0,2,0];
  const adim=tip==1?.13:.16;
  motif.forEach((n,i)=>{
    const f=293.66*2**(SAZ_DIZI[n]/12);
    sazTel(f,i*adim,.25,.7);
    if(i%2==0)sazTel(146.83,i*adim,.11,.85);// dem teli
  });
}

function asikKur(){
  const sx=wx(-3.8),sz=wz(-16.6),sy=my(sx,sz)+.46;
  yer('kişi',sx,sz,.4);
  asikNpc=npc('Âşık Dursun',sx,sz,Math.PI,{m:'huseyin',yuk:.42},()=>[['Hoş geldin evlat, otur şöyle yanıma. Sazımın teline bir nefes de sen kat.','Üç dize benden, dördüncüsü senden. Kafiyesi de manası da tutsun.'],()=>asikBasla()],{sit:1,y:sy,duz:1});
  // kucağında bağlama/saz
  const sl=[];
  sp(sl,.14,.11,.19,0,0,0,0x9e5e2a);sp(sl,.11,.025,.15,0,.09,0,0xdcb06c);
  bx(sl,.032,.028,.72,0,.02,-.44,0x5a381e);
  for(let i=0;i<5;i++)bx(sl,.036,.006,.008,0,.038,-.22-i*.10,0xdcd6c8);
  for(let i=0;i<3;i++)cy(sl,.008,.07,.035,.02,-.70-i*.04,0x3a2414,0,0,Math.PI/2);
  const sazM=mesh(sl);sazM.position.set(-.05,.82,-.34);sazM.rotation.set(.15,.72,-.24);
  asikNpc.g.add(sazM);
}

/* ---------- 13. Evin oturma odasındaki dokunan kilim (S.f.kilim) ---------- */
const KILIM_R=['#9c2a24','#1e3f6e','#dca43a','#efe3c8'];
const KILIM_AD=['Kırmızı','Mavi','Sarı','Krem'];
function evKilimGuncelle(){
  if(!house||!house.root)return;
  const d=S.f.kilim;
  if(!Array.isArray(d)||d.length!=25){if(evKilim)evKilim.visible=false;return}
  if(!evKilim){
    const c=document.createElement('canvas');c.width=256;c.height=192;
    evKilimT=new THREE.CanvasTexture(c);evKilimT.colorSpace=THREE.SRGBColorSpace;evKilimT.anisotropy=8;
    evKilim=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.8),new THREE.MeshLambertMaterial({map:evKilimT,side:THREE.DoubleSide}));
    evKilim.position.set(-2.1,F1+.017,1.1);evKilim.rotation.x=-Math.PI/2;evKilim.receiveShadow=true;
    house.root.add(evKilim);
  }
  const c=evKilimT.image,g=c.getContext('2d');
  g.fillStyle='#efe3c8';g.fillRect(0,0,256,192);
  g.strokeStyle='#9c2a24';g.lineWidth=10;g.strokeRect(8,8,240,176);
  g.strokeStyle='#1e3f6e';g.lineWidth=4;g.strokeRect(18,18,220,156);
  // 5x5 dokunan motif ortada büyük, iki yanda tekrarlanır
  const ciz5=(ox,oy,w,h)=>{
    const cw=w/5,ch=h/5;
    for(let r=0;r<5;r++)for(let k=0;k<5;k++){
      g.fillStyle=KILIM_R[d[r*5+k]%4];
      g.fillRect(ox+k*cw,oy+r*ch,cw+.6,ch+.6);
    }
  };
  ciz5(26,26,204,140);
  // dokuma iplik çizgileri
  g.fillStyle='rgba(0,0,0,0.08)';for(let y=0;y<192;y+=4)g.fillRect(0,y,256,1);
  evKilimT.needsUpdate=true;evKilim.visible=true;
}

/* ---------- 14. Ortak etkinlik arayüzü ve stiller ---------- */
let uiKok=null,etk=null,etkId=0;// etk: {id, tur, ...}
function stilKur(){
  if($('meydan-stil'))return;
  const s=document.createElement('style');s.id='meydan-stil';
  s.textContent=`
#myd{position:fixed;inset:0;z-index:11;display:grid;place-items:center;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:#0b1726cc}
#myd.pen{background:none;display:block;pointer-events:none}
#myd .kart{background:#12243af5;border:2px solid #ffffff50;border-radius:14px;padding:16px 18px;width:min(540px,100%);max-height:94vh;overflow:auto;display:grid;gap:10px;pointer-events:auto}
#myd header{display:flex;align-items:center;justify-content:space-between;gap:10px}
#myd h2{margin:0;font-size:clamp(22px,5vw,30px);line-height:1;color:var(--sari)}
#myd .alt{margin:0;font-size:14.5px;opacity:.9}
#myd .cik{min-height:44px;min-width:44px;padding:0 14px;font-size:17px;background:#0b1726;border-color:#ffffff70}
#myd .siir{background:#0b1726b0;border-left:4px solid var(--sari);border-radius:8px;padding:10px 13px;font-size:clamp(15px,3.8vw,18px);line-height:1.45}
#myd .siir b{display:block;font-weight:500}
#myd .sec{display:grid;gap:8px}
#myd .sec button{width:100%;min-height:46px;padding:8px 14px;text-align:left;font-size:clamp(16px,4vw,19px);line-height:1.2}
#myd .sec button.dogru{background:#1f7a3d;border-color:#fff}
#myd .sec button.yanlis{background:#9e2a24;border-color:#fff}
#myd .kilim{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;width:min(260px,68vw);margin:0 auto}
#myd .kilim button{min-height:44px;min-width:44px;padding:0;border-radius:6px;border:2px solid #ffffff45;background:#223042;font-size:14px}
#myd .kilim button.aktif{border-color:var(--sari);box-shadow:0 0 0 2px var(--sari)}
#myd .kilim button.kapali{opacity:.38;cursor:default}
#myd .palet{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
#myd .palet button{min-height:46px;padding:4px 6px;font-size:15px;border:2px solid #fff;text-shadow:0 1px 2px #000}
#myd .pen-ust{position:fixed;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));display:flex;justify-content:space-between;align-items:center;gap:10px;pointer-events:auto}
#myd .pen-bil{background:var(--gece);border:2px solid #ffffff70;border-radius:10px;padding:7px 14px;font:700 clamp(17px,4vw,22px)/1.1 "Barlow Condensed",sans-serif}
#myd .pen-bil span{color:var(--sari)}
#myd .pen-alt{position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(440px,calc(100vw - 24px));background:var(--gece);border:2px solid #ffffff70;border-radius:12px;padding:10px 12px;display:grid;gap:8px;pointer-events:auto}
#myd .guc{height:16px;border-radius:8px;background:#0b1726;border:2px solid #ffffff70;overflow:hidden;position:relative}
#myd .guc i{display:block;height:100%;width:0;background:linear-gradient(90deg,#3bc46c 0,#ffcf3f 68%,#d93a2b 100%)}
#myd .pen-tus{display:flex;gap:8px;align-items:center}
#myd .pen-tus button{min-height:46px;min-width:52px;font-size:19px}
#myd .pen-tus .vur{flex:1;background:var(--sari);color:#16202c;border-color:#16202c;font-size:21px}
@media(max-height:480px){
  #myd .kart{padding:10px 14px;gap:6px;width:min(660px,100%)}
  #myd .kilim{width:min(230px,46vh);gap:3px}
  #myd .kilim button{min-height:40px;min-width:40px}
  #myd .siir{padding:6px 10px;line-height:1.3}
  #myd .pen-alt{padding:7px 10px;gap:5px}
}`;
  document.head.append(s);
  uiKok=document.createElement('div');uiKok.id='myd';uiKok.className='hid';document.body.append(uiKok);
}

function etkAc(tur,penMi){
  stilKur();
  if(pl.car)leave(true);
  if(pl.sit)kalk();
  mode=tur;document.body.classList.add('sahne');
  if(!penMi)document.exitPointerLock?.();
  for(const k in K)K[k]=0;
  uiKok.className=penMi?'pen':'';uiKok.textContent='';
  show('myd',1);
}
function etkKapa(){
  if(!etk)return;
  const es=etk.tur;etk=null;mode=null;
  if(penOk)penOk.visible=false;
  if(es=='penalti')penSifirla();
  document.body.classList.remove('sahne');
  if(uiKok){uiKok.textContent='';show('myd',0)}
  for(const k in K)K[k]=0;
  K.KeyE=0;K.Space=0;
  if(!touch&&!PAD.on)lock();
}

/* ---------- Etkinlik 1: Âşık Atışması ---------- */
function asikBasla(){
  const havuz=[...ASIK_HAVUZ];
  for(let i=havuz.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[havuz[i],havuz[j]]=[havuz[j],havuz[i]]}
  etk={id:++etkId,tur:'asik',sorular:havuz.slice(0,5),i:0,dogru:0,kilit:false,sec:[]};
  etkAc('asik',false);
  asikCiz();
}
function asikCiz(){
  if(!etk||etk.tur!='asik')return;
  uiKok.textContent='';
  const k=document.createElement('div');k.className='kart';
  if(etk.i>=etk.sorular.length){
    const g=etk.dogru,kaz=g>=4;
    let odulYazi='Bir dahaki sefere kafiyeler daha kolay gelir evlat.';
    if(kaz){
      const ilk=!S.f.ozan,para=ilk?150:40;
      S.money+=para;if(ilk)S.f.ozan=1;save();snd.ok();sazEzgi(1);
      odulYazi=ilk?`Helal olsun! ${para} ₺ kazandın ve "Halk ozanı" unvanını aldın.`:`Yine güzel atıştık! ${para} ₺ aldın.`;
    }else sazEzgi(2);
    k.innerHTML=`<header><h2>Âşık Atışması Bitti</h2><button class="cik" type="button">Çık</button></header>
      <p class="alt">5 dörtlükten <b>${g}</b> tanesini bildin. ${odulYazi}</p>
      <div class="sec"><button class="ana" type="button">Tekrar atış</button><button type="button">Meydana dön (Esc)</button></div>`;
    k.querySelector('.cik').onclick=etkKapa;
    const bs=k.querySelectorAll('.sec button');bs[0].onclick=asikBasla;bs[1].onclick=etkKapa;
    uiKok.append(k);bs[0].focus();return;
  }
  const q=etk.sorular[etk.i],sec=[...q.s];
  for(let i=sec.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[sec[i],sec[j]]=[sec[j],sec[i]]}
  etk.sec=sec;etk.kilit=false;
  sazEzgi(0);
  k.innerHTML=`<header><h2>Âşık Dursun (${etk.i+1}/5)</h2><button class="cik" type="button">Çık</button></header>
    <p class="alt">Konu: ${q.konu}. Hem kafiyesi hem anlamı tutan dördüncü dizeyi seç.${S.f.ozan?' · Unvan: Halk ozanı':''}</p>
    <div class="siir">${q.d.map(s=>`<b>${s}</b>`).join('')}</div>
    <div class="sec"></div>`;
  k.querySelector('.cik').onclick=etkKapa;
  const sc=k.querySelector('.sec');
  sec.forEach(([yazi,ok],idx)=>{
    const b=document.createElement('button');b.type='button';b.textContent=`${idx+1}. ${yazi}`;
    b.onclick=()=>asikSec(idx,b);sc.append(b);
  });
  uiKok.append(k);sc.firstChild?.focus();
}
function asikSec(idx,btn){
  if(!etk||etk.tur!='asik'||etk.kilit)return;
  const sec=etk.sec[idx];if(!sec)return;
  etk.kilit=true;
  const bs=uiKok.querySelectorAll('.sec button');
  if(sec[1]){etk.dogru++;(btn||bs[idx])?.classList.add('dogru');sazEzgi(1);snd.coin()}
  else{(btn||bs[idx])?.classList.add('yanlis');const d=etk.sec.findIndex(x=>x[1]);if(d>=0)bs[d]?.classList.add('dogru');sazEzgi(2)}
  const id=etk.id;setTimeout(()=>{if(etk&&etk.id==id){etk.i++;asikCiz()}},950);
}

/* ---------- Etkinlik 2: Penaltı (5 atış, fizik, direk, ağ sarsılması, kaleci) ---------- */
function penSifirla(){
  if(penTop){penTop.position.set(PEN.cx,my(PEN.cx,PEN.tz)+.125,PEN.tz);penTop.rotation.set(0,0,0)}
  if(kaleciNpc){kaleciNpc.position.set(PEN.cx,my(PEN.cx,PEN.kz),PEN.kz+.45);kaleciNpc.rotation.set(0,Math.PI,0)}
  if(penAg&&penAgBaz){penAg.geometry.attributes.position.array.set(penAgBaz);penAg.geometry.attributes.position.needsUpdate=true}
}
function penBasla(){
  etk={
    id:++etkId,tur:'penalti',atis:1,gol:0,faz:'nisan',// nisan | ucus | sonuc | bitti
    aim:0,guc:0,sarj:false,dokVur:false,padVur:false,dokYon:0,ucusT:0,
    bx:PEN.cx,by:my(PEN.cx,PEN.tz)+.125,bz:PEN.tz,vx:0,vy:0,vz:0,
    kx:PEN.cx,ky:my(PEN.cx,PEN.kz),kHedef:0,kAtla:0,kYon:0,
    agT:0,bekT:0,mesaj:'Sağa sola nişan al, E veya Boşluk basılı tut, bırakınca vur!'
  };
  etkAc('penalti',true);
  penSifirla();
  if(penOk)penOk.visible=true;
  penUiKur();
}
function penUiKur(){
  uiKok.textContent='';
  const ust=document.createElement('div');ust.className='pen-ust';
  ust.innerHTML=`<div class="pen-bil">Atış <span id="p-at">1/5</span> · Gol <span id="p-gl">0</span> · Rekor <span id="p-rk">${S.f.penRek||0}</span></div><button class="cik" type="button">Çık (Esc)</button>`;
  ust.querySelector('.cik').onclick=etkKapa;
  const alt=document.createElement('div');alt.className='pen-alt';
  alt.innerHTML=`<p class="alt" id="p-ms"></p><div class="guc"><i id="p-gc"></i></div>
    <div class="pen-tus"><button type="button" id="p-sol" aria-label="Sola nişan">◀</button><button type="button" class="vur" id="p-vur">Vur (basılı tut)</button><button type="button" id="p-sag" aria-label="Sağa nişan">▶</button></div>`;
  uiKok.append(ust,alt);
  const bag=(id,yon)=>{const b=$(id);b.onpointerdown=e=>{e.preventDefault();if(etk&&etk.tur=='penalti')etk.dokYon=yon};const b0=()=>{if(etk&&etk.tur=='penalti'&&etk.dokYon==yon)etk.dokYon=0};b.onpointerup=b.onpointerleave=b.onpointercancel=b0};
  bag('p-sol',-1);bag('p-sag',1);
  const vb=$('p-vur');
  vb.onpointerdown=e=>{e.preventDefault();if(etk&&etk.tur=='penalti'&&etk.faz=='nisan'){etk.dokVur=true;etk.sarj=true}};
  const v0=()=>{if(etk&&etk.tur=='penalti'&&etk.dokVur){etk.dokVur=false;if(etk.sarj&&etk.faz=='nisan')penVur()}};
  vb.onpointerup=vb.onpointercancel=vb.onpointerleave=v0;
  penHudYaz();
}
function penHudYaz(){
  if(!etk||etk.tur!='penalti')return;
  if($('p-at'))$('p-at').textContent=`${Math.min(etk.atis,5)}/5`;
  if($('p-gl'))$('p-gl').textContent=String(etk.gol);
  if($('p-rk'))$('p-rk').textContent=String(S.f.penRek||0);
  if($('p-ms'))$('p-ms').textContent=etk.mesaj;
  if($('p-gc'))$('p-gc').style.width=Math.round(etk.guc*100)+'%';
}
function penVur(){
  if(!etk||etk.tur!='penalti'||etk.faz!='nisan')return;
  const g=clamp(etk.guc,.18,1);etk.sarj=false;etk.faz='ucus';
  // atış hızı ve yönü; fazla güç topu üst direğe doğru kaldırır
  const hiz=lerp(13.5,24.5,g),tVaris=10/hiz;
  const hedefX=PEN.cx+etk.aim+(Math.random()-.5)*.22;
  const hedefY=lerp(.42,2.52,Math.pow(g,1.15));
  const y0=my(PEN.cx,PEN.tz)+.125;
  etk.bx=PEN.cx;etk.by=y0;etk.bz=PEN.tz;
  etk.vx=(hedefX-PEN.cx)/tVaris;
  etk.vz=(PEN.kz-PEN.tz)/tVaris;
  etk.vy=(hedefY-y0+.5*9.81*tVaris*tVaris)/tVaris;
  // kaleci tahmini: atış arttıkça daha isabetli ve çevik
  const zor=.24+(etk.atis-1)*.13;// 1. atış %24 -> 5. atış %76
  const bil=Math.random()<zor;
  const gercekYon=Math.abs(etk.aim)<.35?0:Math.sign(etk.aim);
  etk.kYon=bil?gercekYon:[-1,0,1][Math.random()*3|0];
  etk.kHedef=PEN.cx+etk.kYon*(1.25+(etk.atis-1)*.16);
  etk.kAtla=0;etk.carpti=0;etk.golOldu=0;etk.ucusT=0;
  if(penOk)penOk.visible=false;
  snd.nz(.09,.18,220,.8);snd.tone(110,.09,.14,'sine',55);
  etk.mesaj='Top gidiyor!';penHudYaz();
}
function penBitir(){
  etk.faz='bitti';
  const g=etk.gol,bugun=new Date().toISOString().slice(0,10);
  if(g>(S.f.penRek||0))S.f.penRek=g;
  let od=0,not='';
  if(g>=5){
    const ilk=S.f.penGun5!=bugun;od=ilk?200:20;S.f.penGun5=bugun;S.f.penGun3=bugun;
    not=ilk?'Beşte beş! 200 ₺ ödül aldın.':'Beşte beş! Bugünün ödülünü almıştın, 20 ₺ bonus.';
  }else if(g>=3){
    const ilk=S.f.penGun3!=bugun;od=ilk?60:20;S.f.penGun3=bugun;
    not=ilk?`${g} gol attın, 60 ₺ kazandın!`:`${g} gol attın, 20 ₺ aldın.`;
  }else not=`${g} gol oldu. Bir daha dene, ayağın ısınır.`;
  if(od){S.money+=od;snd.ok()}save();
  uiKok.className='';uiKok.textContent='';
  const k=document.createElement('div');k.className='kart';
  k.innerHTML=`<header><h2>Penaltı Sonucu</h2><button class="cik" type="button">Çık</button></header>
    <p class="alt">5 atışta <b>${g} gol</b> · Rekorun: <b>${S.f.penRek||0}</b>. ${not}</p>
    <div class="sec"><button class="ana" type="button">Tekrar oyna</button><button type="button">Meydana dön (Esc)</button></div>`;
  k.querySelector('.cik').onclick=etkKapa;
  const bs=k.querySelectorAll('.sec button');bs[0].onclick=penBasla;bs[1].onclick=etkKapa;
  uiKok.append(k);bs[0].focus();
}
function penTick(d){
  if(!etk||etk.tur!='penalti')return;
  const yK=my(PEN.cx,PEN.kz);
  // ağ sarsılması
  if(etk.agT>0&&penAg&&penAgBaz){
    etk.agT=Math.max(0,etk.agT-d);
    const p=penAg.geometry.attributes.position.array,amp=etk.agT*.16;
    for(let i=0;i<p.length;i+=3){
      const w=Math.max(0,(PEN.kz-penAgBaz[i+2])/PEN.gd);
      p[i]=penAgBaz[i]+Math.sin(T0*34+penAgBaz[i+1]*4)*amp*w;
      p[i+2]=penAgBaz[i+2]-Math.abs(Math.cos(T0*28+penAgBaz[i]*3))*amp*1.4*w;
    }
    penAg.geometry.attributes.position.needsUpdate=true;
  }
  if(etk.faz=='nisan'){
    const yon=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(joy.x||0)+etk.dokYon;
    etk.aim=clamp(etk.aim+yon*d*2.7,-2.55,2.55);
    const bas=!!(K.KeyE||K.Space||etk.dokVur||etk.padVur);
    if(bas){etk.sarj=true;etk.guc=clamp(etk.guc+d*.92,0,1)}
    else if(etk.sarj)penVur();
    if(penOk){penOk.visible=true;penOk.position.set(PEN.cx+etk.aim,yK+lerp(.65,2.25,etk.guc),PEN.kz+.18)}
    if(kaleciNpc){kaleciNpc.position.set(PEN.cx+Math.sin(T0*2.6)*.22,yK,PEN.kz+.45);kaleciNpc.rotation.set(0,Math.PI,0)}
    penHudYaz();
  }else if(etk.faz=='ucus'){
    // top fiziği
    etk.ucusT+=d;
    etk.vy-=9.81*d;
    const oz=etk.bz;
    etk.bx+=etk.vx*d;etk.by+=etk.vy*d;etk.bz+=etk.vz*d;
    const gy=my(etk.bx,etk.bz)+.125;
    if(etk.by<gy){etk.by=gy;etk.vy=Math.abs(etk.vy)*.48;etk.vx*=.82;etk.vz*=.82}
    penTop.position.set(etk.bx,etk.by,etk.bz);
    penTop.rotation.x-=etk.vz*d*6;penTop.rotation.z-=etk.vx*d*6;
    // kaleci atlayışı
    const khiz=4.4+(etk.atis-1)*.55;
    etk.kx=lerp(etk.kx,etk.kHedef,1-Math.exp(-d*khiz));
    etk.kAtla=Math.min(1,etk.kAtla+d*3.4);
    if(kaleciNpc){
      kaleciNpc.position.set(etk.kx,yK+Math.sin(etk.kAtla*Math.PI)*.32*Math.abs(etk.kYon),PEN.kz+.45);
      kaleciNpc.rotation.set(0,Math.PI,-etk.kYon*etk.kAtla*1.12);
    }
    // kaleci kurtarışı (z kale çizgisinin hemen önünde)
    if(!etk.carpti&&!etk.golOldu&&etk.bz<=PEN.kz+.75&&oz>=PEN.kz+.15){
      const eris=.62+(etk.atis-1)*.07;
      if(Math.abs(etk.bx-etk.kx)<eris&&etk.by<yK+1.78+Math.abs(etk.kYon)*.25){
        etk.carpti=1;etk.vz=Math.abs(etk.vz)*.45;etk.vx=(etk.bx-etk.kx)*4;etk.vy=Math.max(2,etk.vy*.4);
        snd.nz(.14,.16,420,.8);etk.mesaj='Kaleci kurtardı!';etk.faz='sonuc';etk.bekT=1.35;penHudYaz();
      }
    }
    // direkler ve üst direk kontrolü
    if(!etk.carpti&&!etk.golOldu&&oz>PEN.kz&&etk.bz<=PEN.kz){
      const hw=PEN.gw/2,gh=PEN.gh,dx=Math.abs(etk.bx-PEN.cx),dy=etk.by-yK;
      const yanDirek=Math.abs(dx-hw)<.19&&dy<=gh+.14;
      const ustDirek=dx<=hw+.15&&Math.abs(dy-gh)<.18;
      if(yanDirek||ustDirek){
        etk.carpti=1;etk.vz=Math.abs(etk.vz)*.55;etk.vx+=(etk.bx-PEN.cx)*.6;etk.vy=ustDirek?Math.abs(etk.vy)*.4+2.2:etk.vy*.5;
        snd.tone(520,.26,.14,'triangle',380);snd.tone(860,.18,.07,'sine');
        etk.mesaj='Direkten döndü!';etk.faz='sonuc';etk.bekT=1.45;penHudYaz();
      }else if(dx<hw-.08&&dy<gh-.08){
        etk.golOldu=1;etk.gol++;etk.agT=1.1;
        snd.nz(.22,.09,1800,1.2);snd.ok();
        etk.mesaj='GOOOL! Ağlar havalandı!';etk.faz='sonuc';etk.bekT=1.45;penHudYaz();
      }else{
        etk.carpti=1;etk.mesaj='Aut! Top dışarı gitti.';etk.faz='sonuc';etk.bekT=1.35;penHudYaz();
      }
    }
    // arka ağa çarpma veya kaleye yetişmeme güvenliği
    if(etk.golOldu&&etk.bz<PEN.kz-PEN.gd+.15){etk.bz=PEN.kz-PEN.gd+.15;etk.vz=Math.abs(etk.vz)*.18;etk.vx*=.4}
    if(etk.ucusT>2.4){etk.mesaj='Top kaleye yetişmedi!';etk.faz='sonuc';etk.bekT=1.1;penHudYaz()}
  }else if(etk.faz=='sonuc'){
    // top yavaşlamaya devam etsin
    etk.vy-=9.81*d;etk.bx+=etk.vx*d;etk.by+=etk.vy*d;etk.bz+=etk.vz*d;
    const gy=my(etk.bx,etk.bz)+.125;
    if(etk.by<gy){etk.by=gy;etk.vy=Math.abs(etk.vy)*.35;etk.vx*=.75;etk.vz*=.75}
    if(etk.golOldu&&etk.bz<PEN.kz-PEN.gd+.15){etk.bz=PEN.kz-PEN.gd+.15;etk.vz=Math.abs(etk.vz)*.15}
    penTop.position.set(etk.bx,etk.by,etk.bz);
    etk.bekT-=d;
    if(etk.bekT<=0){
      if(etk.atis>=5)penBitir();
      else{
        etk.atis++;etk.faz='nisan';etk.guc=0;etk.sarj=false;etk.dokVur=false;
        etk.mesaj=`${etk.atis}. atış: nişan al, basılı tutup bırak!`;
        penSifirla();penHudYaz();
      }
    }
  }
}

/* ---------- Etkinlik 3: Halı Dokuma (5x5 simetrik desen, 3 sn gösterim, 4 tur) ---------- */
function desenUret(){
  // 5x5 yatay simetrik geleneksel motif
  const a=new Array(25).fill(0);
  const bg=Math.random()*2|0,ana=(bg+1+(Math.random()*2|0))%4,vurg=(ana+1)%4,ic=(vurg+1)%4;
  for(let r=0;r<5;r++){
    const c0=r==0||r==4?bg:ana;
    const c1=r==1||r==3?vurg:r==2?ana:ic;
    const c2=r==2?ic:r==0||r==4?vurg:bg;
    a[r*5]=a[r*5+4]=c0;a[r*5+1]=a[r*5+3]=c1;a[r*5+2]=c2;
  }
  // ufak özgün dokunuş (simetriyi koruyarak)
  const rr=Math.random()*5|0,cc=Math.random()*3|0,nk=Math.random()*4|0;
  a[rr*5+cc]=a[rr*5+(4-cc)]=nk;
  return a;
}
function kilimBasla(){
  const desen=desenUret();
  etk={id:++etkId,tur:'kilim',turNo:1,satir:2,desen,doku:new Array(25).fill(-1),goster:3,imlec:0,hata:0,not:''};
  etkAc('kilim',false);
  kilimCiz();
}
function kilimCiz(){
  if(!etk||etk.tur!='kilim')return;
  uiKok.textContent='';
  const k=document.createElement('div');k.className='kart';
  if(etk.turNo>4){
    S.money+=80;S.f.kilim=[...etk.desen];save();evKilimGuncelle();snd.ok();
    k.innerHTML=`<header><h2>Kilim Hazır!</h2><button class="cik" type="button">Çık</button></header>
      <p class="alt">Ellerine sağlık! 80 ₺ kazandın, dokuduğun kilim evin oturma odasına serildi.</p>
      <div class="kilim"></div>
      <div class="sec"><button class="ana" type="button">Yeni desen doku</button><button type="button">Meydana dön (Esc)</button></div>`;
    const iz=k.querySelector('.kilim');
    etk.desen.forEach(c=>{const b=document.createElement('button');b.type='button';b.disabled=true;b.style.background=KILIM_R[c];iz.append(b)});
    k.querySelector('.cik').onclick=etkKapa;
    const bs=k.querySelectorAll('.sec button');bs[0].onclick=kilimBasla;bs[1].onclick=etkKapa;
    uiKok.append(k);bs[0].focus();return;
  }
  const bak=etk.goster>0,lim=etk.satir*5;
  k.innerHTML=`<header><h2>Halı Dokuma (Tur ${etk.turNo}/4)</h2><button class="cik" type="button">Çık</button></header>
    <p class="alt" id="kl-not">${bak?`Desene dikkatle bak (${Math.ceil(etk.goster)} sn): ilk ${etk.satir} satırı dokuyacaksın.`:etk.not||`İlk ${etk.satir} satırı doğru renklerle doku (1-4 tuşları veya renk düğmeleri).`}</p>
    <div class="kilim"></div>
    <div class="palet"></div>`;
  k.querySelector('.cik').onclick=etkKapa;
  const iz=k.querySelector('.kilim');
  for(let i=0;i<25;i++){
    const b=document.createElement('button');b.type='button';
    const acik=i<lim;
    const renk=bak?(acik?etk.desen[i]:-1):etk.doku[i];
    if(renk>=0)b.style.background=KILIM_R[renk];
    if(!acik)b.className='kapali';
    else if(!bak&&i==etk.imlec)b.className='aktif';
    b.disabled=!acik||bak;
    b.onclick=()=>{if(!bak&&acik){etk.imlec=i;kilimCiz()}};
    iz.append(b);
  }
  const pl2=k.querySelector('.palet');
  KILIM_R.forEach((rk,ci)=>{
    const b=document.createElement('button');b.type='button';b.style.background=rk;
    b.style.color=ci>1?'#16202c':'#fff';b.style.textShadow=ci>1?'none':'0 1px 2px #000';
    b.textContent=`${ci+1} ${KILIM_AD[ci]}`;b.disabled=bak;
    b.onclick=()=>kilimBoya(ci);pl2.append(b);
  });
  uiKok.append(k);
  if(!bak)pl2.firstChild?.focus();
}
function kilimBoya(ci){
  if(!etk||etk.tur!='kilim'||etk.goster>0||etk.turNo>4)return;
  const lim=etk.satir*5,idx=clamp(etk.imlec,0,lim-1);
  if(etk.desen[idx]==ci){
    etk.doku[idx]=ci;etk.not='Doğru ilmek!';snd.nz(.06,.05,1300,1.2);snd.tone(540+idx*12,.06,.04);
    // sonraki boş hücreye geç
    let son=-1;
    for(let k=1;k<=lim;k++){const j=(idx+k)%lim;if(etk.doku[j]!=etk.desen[j]){son=j;break}}
    if(son<0){
      snd.coin();etk.turNo++;etk.satir=Math.min(5,etk.satir+1);
      etk.doku.fill(-1);etk.imlec=0;etk.goster=etk.turNo<=4?3:0;etk.not='';
    }else etk.imlec=son;
  }else{
    etk.hata++;etk.not='Bu renk olmadı, deseni hatırla!';snd.tone(170,.12,.06,'square');
  }
  kilimCiz();
}

/* ---------- Etkinlik 4: Kangal Tanıtımı (3 soruluk kısa bilgi) ---------- */
const KANGAL_SORU=[
  {s:'Yetişkin bir Sivas Kangalı\'nın omuz yüksekliği ortalama ne kadardır?',o:[['65-80 cm',1],['35-45 cm',0],['105-120 cm',0]]},
  {s:'Kangal köpeğinin asıl görevi nedir?',o:[['Sürü koruyan çoban köpeğidir',1],['Su kuşu avlayan av köpeğidir',0],['Kızak çeken yarış köpeğidir',0]]},
  {s:'Safkan bir Kangal\'ın en belirgin dış görünüş özellikleri hangileridir?',o:[['Siyah yüz maskesi ve kıvrık kuyruk',1],['Bembeyaz yüz ve yere değen düz kuyruk',0],['Benekli kürk ve kısa dik kulaklar',0]]},
];
function kangalBasla(){
  etk={id:++etkId,tur:'kangal',i:0,dogru:0,kilit:false,sec:[]};
  etkAc('kangal',false);
  kangalCiz();
}
function kangalCiz(){
  if(!etk||etk.tur!='kangal')return;
  uiKok.textContent='';
  const k=document.createElement('div');k.className='kart';
  if(etk.i>=KANGAL_SORU.length){
    let yazi=`3 sorudan ${etk.dogru} doğru. `;
    if(etk.dogru==3){
      if(!S.f.kangal){S.f.kangal=1;S.money+=50;save();yazi+='Kangalı iyi tanıyorsun! Yetiştirici Osman 50 ₺ hediye verdi.'}
      else yazi+='Hepsini bildin, Bozo ile Aslan gurur duydu.';
      snd.ok();snd.bark();
    }else yazi+='Tekrar deneyip üçte üç yapabilirsin.';
    k.innerHTML=`<header><h2>Kangal Bilgisi</h2><button class="cik" type="button">Çık</button></header>
      <p class="alt">${yazi}</p>
      <div class="sec"><button class="ana" type="button">Tekrar çöz</button><button type="button">Meydana dön (Esc)</button></div>`;
    k.querySelector('.cik').onclick=etkKapa;
    const bs=k.querySelectorAll('.sec button');bs[0].onclick=kangalBasla;bs[1].onclick=etkKapa;
    uiKok.append(k);bs[0].focus();return;
  }
  const q=KANGAL_SORU[etk.i],sec=[...q.o];
  for(let i=sec.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[sec[i],sec[j]]=[sec[j],sec[i]]}
  etk.sec=sec;etk.kilit=false;
  k.innerHTML=`<header><h2>Kangal Hakkında (${etk.i+1}/3)</h2><button class="cik" type="button">Çık</button></header>
    <p class="alt">${q.s}</p>
    <div class="sec"></div>`;
  k.querySelector('.cik').onclick=etkKapa;
  const sc=k.querySelector('.sec');
  sec.forEach(([yazi,ok],idx)=>{
    const b=document.createElement('button');b.type='button';b.textContent=`${idx+1}. ${yazi}`;
    b.onclick=()=>kangalSec(idx,b);sc.append(b);
  });
  uiKok.append(k);sc.firstChild?.focus();
}
function kangalSec(idx,btn){
  if(!etk||etk.tur!='kangal'||etk.kilit)return;
  const sec=etk.sec[idx];if(!sec)return;
  etk.kilit=true;
  const bs=uiKok.querySelectorAll('.sec button');
  if(sec[1]){etk.dogru++;(btn||bs[idx])?.classList.add('dogru');snd.coin()}
  else{(btn||bs[idx])?.classList.add('yanlis');const d=etk.sec.findIndex(x=>x[1]);if(d>=0)bs[d]?.classList.add('dogru');snd.tone(170,.12,.06,'square')}
  const id=etk.id;setTimeout(()=>{if(etk&&etk.id==id){etk.i++;kangalCiz()}},850);
}

/* ---------- 15. Klavye, fare, kamera ve oyun kolu bağlantıları ---------- */
MEYDAN.tus=function(k){
  if(!etk)return false;
  if(k=='Escape'){etkKapa();return true}
  if(etk.tur=='asik'){
    const n={Digit1:0,Digit2:1,Digit3:2}[k];
    if(n!==undefined){asikSec(n);return true}
    if(k=='ArrowUp'||k=='ArrowDown'){padOdak(uiKok,k=='ArrowDown'?1:-1,0);return true}
    if(k=='Enter'||k=='Space'){const a=document.activeElement;if(uiKok.contains(a)&&a.tagName=='BUTTON')a.click();return true}
    return true;
  }
  if(etk.tur=='kangal'){
    const n={Digit1:0,Digit2:1,Digit3:2}[k];
    if(n!==undefined){kangalSec(n);return true}
    if(k=='ArrowUp'||k=='ArrowDown'){padOdak(uiKok,k=='ArrowDown'?1:-1,0);return true}
    if(k=='Enter'||k=='Space'){const a=document.activeElement;if(uiKok.contains(a)&&a.tagName=='BUTTON')a.click();return true}
    return true;
  }
  if(etk.tur=='kilim'){
    const n={Digit1:0,Digit2:1,Digit3:2,Digit4:3}[k];
    if(n!==undefined){kilimBoya(n);return true}
    if(etk.goster<=0&&etk.turNo<=4){
      const lim=etk.satir*5;
      if(k=='ArrowRight'||k=='KeyD'){etk.imlec=(etk.imlec+1)%lim;kilimCiz();return true}
      if(k=='ArrowLeft'||k=='KeyA'){etk.imlec=(etk.imlec+lim-1)%lim;kilimCiz();return true}
      if(k=='ArrowDown'||k=='KeyS'){etk.imlec=(etk.imlec+5)%lim;kilimCiz();return true}
      if(k=='ArrowUp'||k=='KeyW'){etk.imlec=(etk.imlec+lim-5)%lim;kilimCiz();return true}
    }
    if(k=='Enter'||k=='Space'){const a=document.activeElement;if(uiKok.contains(a)&&a.tagName=='BUTTON')a.click();return true}
    return true;
  }
  if(etk.tur=='penalti'){
    if(etk.faz=='bitti'&&(k=='Enter'||k=='Space')){const a=document.activeElement;if(uiKok.contains(a)&&a.tagName=='BUTTON')a.click();return true}
    return true;
  }
  return false;
};

MEYDAN.bak=function(dx,dy){
  if(!etk)return false;
  if(etk.tur=='penalti'&&etk.faz=='nisan'){etk.aim=clamp(etk.aim+dx*2.2,-2.55,2.55)}
  return true;
};

MEYDAN.kam=function(d){
  if(!etk||etk.tur!='penalti')return false;
  const y0=my(PEN.cx,PEN.tz);
  _v1.set(PEN.cx+etk.aim*.22,y0+2.15,PEN.tz+4.2);
  cam.position.lerp(_v1,1-Math.exp(-d*8));
  _v2.set(etk.faz=='ucus'?lerp(PEN.cx,etk.bx,.45):PEN.cx+etk.aim*.35,y0+1.15,PEN.kz);
  cam.lookAt(_v2);
  if(Math.abs(cam.fov-56)>.1){cam.fov=lerp(cam.fov,56,1-Math.exp(-d*8));cam.updateProjectionMatrix()}
  return true;
};

MEYDAN.pad=function(d,s,e,bas,birak,lx,ly,yu,yd,yl,yr,gez,bos){
  if(!etk)return false;
  if(bas(1)||bas(9)){bos();etkKapa();return true}
  if(etk.tur=='penalti'&&etk.faz!='bitti'){
    joy.x=lx;joy.y=ly;
    const tut=!!(s[0]||s[2]);
    if(etk.faz=='nisan'){etk.padVur=tut;if(tut)etk.sarj=true}
    else etk.padVur=false;
    return true;
  }
  bos();gez(uiKok);
  return true;
};

// masaüstünde fare kilidi kapalıyken de penaltı nişanı fareyle dönsün
addEventListener('mousemove',e=>{
  if(!etk||etk.tur!='penalti'||etk.faz!='nisan'||document.pointerLockElement||touch)return;
  etk.aim=clamp((e.clientX/Math.max(1,innerWidth)*2-1)*2.55,-2.55,2.55);
});

// test yardımcıları
MEYDAN.ac=t=>{if(t=='asik')asikBasla();else if(t=='penalti')penBasla();else if(t=='kilim')kilimBasla();else if(t=='kangal')kangalBasla()};
MEYDAN.kapa=etkKapa;
MEYDAN.girdi=t=>{
  if(!etk)return;
  if(t=='asik')asikSec(0);
  else if(t=='kangal')kangalSec(0);
  else if(t=='kilim'){etk.goster=0;kilimBoya(etk.desen[etk.imlec])}
  else if(t=='penalti'){etk.aim=.8;etk.guc=.65;penVur()}
};

/* ---------- 16. Her kare güncelleme (uzaktakini güncellemez ve çizmez) ---------- */
let sonT=-1;
function meydanTick(t){
  if(!kurulu)return;
  const d=sonT<0?(dt||1/60):clamp(T0-sonT,0,.05);sonT=T0;
  const uz=Math.hypot(cam.position.x-MX,cam.position.z-MZ);
  if(meyG)meyG.visible=uz<1650;
  // bir kez yer adı bildirimi (places listesine eklemeden)
  if(play&&!S.f.meydan&&Math.hypot(pl.x-MX,pl.z-MZ)<MEYDAN.r){S.f.meydan=1;toast('Suşehri Meydanı','k',4200);snd.ok();save()}
  // eldeki çay bardağı süresi
  if(elBardak&&elBardak.visible){
    if(pl.sit)bardakT=Math.max(bardakT,12);
    else{me.an.o.cay=0;bardakT-=d;if(bardakT<=0||pl.car||mode)elBardak.visible=false}
  }
  // etkinlik güncellemeleri
  if(etk){
    if(etk.tur=='penalti')penTick(d);
    else if(etk.tur=='kilim'&&etk.goster>0&&etk.turNo<=4){
      const es=Math.ceil(etk.goster);etk.goster=Math.max(0,etk.goster-d);
      if(etk.goster<=0)kilimCiz();
      else if(Math.ceil(etk.goster)!=es&&$('kl-not'))$('kl-not').textContent=`Desene dikkatle bak (${Math.ceil(etk.goster)} sn): ilk ${etk.satir} satırı dokuyacaksın.`;
    }
  }
  // gece fener ışıkları (en çok 3 gerçek ışık)
  const gece=U.night.value>.25;
  if(fenerM)fenerM.color.setHex(gece?0xffe49c:0x666a70);
  const iy=gece&&uz<180?26*U.night.value:0;
  for(let i=0;i<isiklar.length;i++)isiklar[i].intensity=iy;

  // 150 m'den uzakta canlıları, dumanı, güvercini güncelleme ve çizme
  const yak=uz<150;
  for(let i=0;i<kalabalik.length;i++)kalabalik[i].g.visible=yak;
  for(let i=0;i<kangal.length;i++)kangal[i].g.visible=yak;
  for(let i=0;i<duman.length;i++)duman[i].m.visible=yak;
  if(kaleciNpc)kaleciNpc.visible=yak;
  if(!yak)return;

  // şadırvan suyu
  if(suYuz)suYuz.position.y=my(MX,MZ)+.90+Math.sin(t*3.5)*.006;
  for(let i=0;i<suAkim.length;i++){const a=suAkim[i],u=(t*1.7+a.p)%1;a.egri.getPoint(u,a.d.position);a.h.scale.setScalar(.4+u*1.1)}
  // mangal dumanı
  for(let i=0;i<duman.length;i++){
    const q=duman[i];q.p=(q.p+d*.28)%1;
    q.m.position.set(q.ox+Math.sin(t*1.6+i)*.16*q.p,q.oy+q.p*1.9,q.oz+Math.cos(t*1.3+i)*.12*q.p);
    const sc=.6+q.p*2.1;q.m.scale.setScalar(sc);q.m.material.opacity=.36*(1-q.p)*(1-q.p);
  }
  // güvercinler
  for(let i=0;i<guvercin.length;i++){
    const q=guvercin[i];
    if(q.st==0){
      const du=Math.hypot(pl.x-q.x,pl.z-q.z);
      if(play&&du<4.5){q.st=1;q.t=0;q.a=Math.atan2(q.z-pl.z,q.x-pl.x);if(i%3==0)snd.nz(.16,.04,1400,.9)}
      else{
        q.g.position.set(q.x,q.y,q.z);
        q.g.rotation.x=Math.sin(t*3.2+q.ph)>.65?.35:0;
        q.kan[0].rotation.z=q.kan[1].rotation.z=0;
      }
    }else{
      q.t+=d;const u=q.t/6.2;
      if(u>=1){q.st=0;q.x=q.hx;q.z=q.hz;q.y=my(q.x,q.z);q.g.position.set(q.x,q.y,q.z);q.g.rotation.x=0;continue}
      const a=q.a+u*TAU,r=Math.sin(Math.PI*u)*q.R;
      let nx=q.hx+Math.cos(a)*r;const nz=q.hz-Math.abs(Math.sin(a))*r;// kaçış kuzeye, cepheye girmez
      if(binaD(nx,nz)<1)nx=2*q.hx-nx;
      const ny=my(nx,nz)+Math.sin(Math.PI*u)*6.2;
      q.g.rotation.y=Math.atan2(-(nx-q.x),-(nz-q.z));
      q.x=nx;q.y=ny;q.z=nz;q.g.position.set(nx,ny,nz);q.g.rotation.x=-.15;
      const fl=Math.sin(t*28+q.ph)*.85;q.kan[0].rotation.z=fl;q.kan[1].rotation.z=-fl;
    }
  }
  // kaleci boşta nefes/animasyon
  if(kaleciNpc&&(!etk||etk.tur!='penalti'||etk.faz=='nisan'))kaleciNpc.an.update(d);
  // 2 kangal
  for(let i=0;i<kangal.length;i++){
    const o=kangal[i],a=o.g.an;
    if(o.mutT>0)o.mutT-=d;
    o.w-=d;
    if(o.w<=0){o.w=4+Math.random()*5;o.tx=lerp(o.x0,o.x1,Math.random());o.tz=lerp(o.z0,o.z1,Math.random())}
    const dx=o.tx-o.x,dz=o.tz-o.z,L=Math.hypot(dx,dz);
    if(L>.25&&o.mutT<=0){
      const sp=Math.min(.9,L);o.vs=damp(o.vs,sp,4,d);
      o.r+=wrap(Math.atan2(-dx,-dz)-o.r)*(1-Math.exp(-d*4));
      o.x=clamp(o.x-Math.sin(o.r)*o.vs*d,o.x0,o.x1);
      o.z=clamp(o.z-Math.cos(o.r)*o.vs*d,o.z0,o.z1);
    }else o.vs=damp(o.vs,0,5,d);
    const py=my(o.x,o.z);o.g.position.set(o.x,py,o.z);o.g.rotation.y=o.r;
    const pd=Math.hypot(pl.x-o.x,pl.z-o.z);
    a.v=o.vs;a.sit=o.vs<.05&&o.w>2.2;a.mut=o.mutT>0||pd<4.5;
    a.lookY=damp(a.lookY,pd<6?clamp(wrap(Math.atan2(-(pl.x-o.x),-(pl.z-o.z))-o.r),-1,1):0,3,d);
    a.update(d);o.it.p.set(o.x,py+.9,o.z);
  }
  // kalabalık: yürüyüş, birbirinden ve oyuncudan kaçınma, yaklaşınca baş çevirme
  for(let i=0;i<kalabalik.length;i++){
    const k=kalabalik[i],a=k.g.an;
    const pdx=pl.x-k.x,pdz=pl.z-k.z,pd=Math.hypot(pdx,pdz);
    if(k.tip=='yuru'){
      if(k.face){k.vx=damp(k.vx,0,8,d);k.vz=damp(k.vz,0,8,d);k.ry+=wrap(Math.atan2(-pdx,-pdz)-k.ry)*(1-Math.exp(-d*6))}
      else{
        const hd=k.rota[k.wi];let dx=hd[0]-k.x,dz=hd[1]-k.z,L=Math.hypot(dx,dz);
        if(L<1.1){k.wi=(k.wi+1)%k.rota.length;const h2=k.rota[k.wi];dx=h2[0]-k.x;dz=h2[1]-k.z;L=Math.hypot(dx,dz)||1}
        let ux=dx/L,uz=dz/L;
        // diğer kişilerden ve oyuncudan ayrılma kuvveti (içinden geçmez)
        let sx=0,sz=0;
        for(let j=0;j<kalabalik.length;j++){
          if(i==j)continue;const o=kalabalik[j],ex=k.x-o.x,ez=k.z-o.z,ed=Math.hypot(ex,ez);
          if(ed<.95&&ed>.001){const f=(.95-ed)/.95;sx+=ex/ed*f*1.8;sz+=ez/ed*f*1.8}
        }
        if(pd<1.05&&pd>.001){const f=(1.05-pd)/1.05;sx+=(-pdx)/pd*f*2.2;sz+=(-pdz)/pd*f*2.2}
        ux+=sx;uz+=sz;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;
        const hedefV=pd<.75?.2:k.hiz;
        k.vx=damp(k.vx,ux*hedefV,5,d);k.vz=damp(k.vz,uz*hedefV,5,d);
        const ox=k.x,oz=k.z;k.x=clamp(k.x+k.vx*d,wx(-HW+2),wx(HW-2));k.z=clamp(k.z+k.vz*d,wz(-HD+2),wz(HD-2));
        pushOut(k,.42,k.y);
        const rv=Math.hypot(k.x-ox,k.z-oz)/Math.max(d,.001);
        a.v=damp(a.v,Math.min(rv,2.2),10,d);
        if(rv>.08)k.ry+=wrap(Math.atan2(-(k.x-ox),-(k.z-oz))-k.ry)*(1-Math.exp(-d*7));
      }
      k.y=my(k.x,k.z);k.g.position.set(k.x,k.y,k.z);k.g.rotation.y=k.ry;k.it.p.set(k.x,k.y+1.3,k.z);
    }else{
      a.v=0;if(k.tip=='sohbet')a.talk=Math.sin(t*.9+k.faz)>0;
      if(k.tip!='otur'&&k.face)k.g.rotation.y+=wrap(Math.atan2(-pdx,-pdz)-k.g.rotation.y)*(1-Math.exp(-d*6));
    }
    const lk=wrap(Math.atan2(-pdx,-pdz)-k.g.rotation.y);
    a.lookY=damp(a.lookY,pd<5.5&&play&&Math.abs(lk)<1.9?clamp(lk,-1.0,1.0):Math.sin(t*.35+i)*.25,3,d);
    a.lookX=damp(a.lookX,pd<5.5?0:.02,3,d);
    if(dlg&&dlg.who==k&&talkT>0)a.talk=true;else if(k.tip!='sohbet')a.talk=false;
    a.update(d);
  }
}

/* ---------- 17. Harita işaretleri (HEK ve MEK) ---------- */
function haritaIsaretEkle(){
  HEK.push((g,X,Y,s,w,h)=>{
    if(!KOY)return;
    const x=X(MX),y=Y(MZ);
    if(x<-80||y<-30||x>w+80||y>h+30)return;
    g.fillStyle='#1b7a7e';g.strokeStyle='#fff';g.lineWidth=2;
    g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.stroke();
    g.fillStyle='#ffcf3f';g.beginPath();g.arc(x,y,3.6,0,TAU);g.fill();
    yaziG(g,'Suşehri Meydanı',x,y-15,'#fff',16);
  });
  MEK.push((g,s,yaw)=>{
    if(!KOY)return;
    const dist=Math.hypot(MX-pl.x,MZ-pl.z);if(dist>480)return;
    let dx=(MX-pl.x)*s,dz=(MZ-pl.z)*s;
    const c=Math.cos(yaw),n=Math.sin(yaw);let x=dx*c-dz*n,y=dx*n+dz*c;
    const l=Math.hypot(x,y);if(l>146){x*=146/l;y*=146/l}
    g.save();g.setTransform(1,0,0,1,168+x,168+y);
    g.fillStyle='#1b7a7e';g.strokeStyle='#fff';g.lineWidth=3;
    g.beginPath();g.arc(0,0,11,0,TAU);g.fill();g.stroke();
    g.fillStyle='#ffcf3f';g.beginPath();g.arc(0,0,4,0,TAU);g.fill();
    g.restore();
  });
}

/* ---------- 18. Ana kurulum ---------- */
MEYDAN._kur=function(){
  if(!KOY||kurulu)return;
  kurulu=true;yerler.length=0;
  meyG=new THREE.Group();meyG.matrixAutoUpdate=false;scene.add(meyG);
  zeminKur(meyG,tasMat());
  tacKapiKur(meyG);
  sadirvanKur(meyG);
  pazarKur(meyG);
  cayBahcesiKur(meyG);
  kofteciKur(meyG);
  cevreKur(meyG);
  kangalKur(meyG);
  penaltiKur(meyG);
  asikKur();
  kalabalikKur();
  evKilimGuncelle();
  haritaIsaretEkle();
  anim.push(meydanTick);
};
})();
