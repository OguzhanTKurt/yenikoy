// Açık dünya işleri: kurye, balık, madımak, yolda kalanlar, sürü geçişi, kaplıca, süre denemesi.
'use strict';
const IS={
  etkin:null,hedef:null,hizB:0,gun:0,sonSaat:null,
  panolar:[],alici:null,kuryeTek:[],kurye:null,
  balikN:[],balik:null,
  madN:[],madM:null,
  yolda:null,yoldaBek:420,yoldaSon:new Set(),
  suru:null,suruBek:210,
  kap:null,
  parkur:null,
  ui:null,sonSay:'',sonBuf:'',sonPx:0,sonPz:0,sonV:0,carpisT:0,madT:0,padB1:0,
  _v:new V3,_m:new THREE.Matrix4,_q:new THREE.Quaternion,_e:new THREE.Euler,_s:new V3,_y:new V3(0,1,0)
};
const isVeri=()=>{if(!S.f.is||typeof S.f.is!='object')S.f.is={};return S.f.is};
const isVir=(v,n=1)=>v.toFixed(n).replace('.',',');
const isDk=s=>{s=Math.max(0,s);const m=Math.floor(s/60),k=Math.floor(s%60);return`${String(m).padStart(2,'0')}:${String(k).padStart(2,'0')}`};
const isSn=s=>{s=Math.max(0,s);const m=Math.floor(s/60),k=(s%60).toFixed(1).replace('.',',');return`${String(m).padStart(2,'0')}:${k.length<4?'0'+k:k}`};
const isTemiz=(x,z,r=1.2,yolIzin=false)=>{
  if(!isFinite(x)||!isFinite(z)||x<X0+150||x>X1-150||z<Z0+150||z>Z1-150)return false;
  if(lakeAt(x,z)||dereAt(x,z)||wGrid.has(Math.floor(x/2)*10000+Math.floor(z/2)))return false;
  if(insideB(x,z)||evBahce(x,z))return false;
  if(!yolIzin&&roadAt(x,z))return false;
  if(r>0&&treePush({x,z},r))return false;
  return true;
};
const isBosYer=(x,z,r=1.6)=>{
  if(isTemiz(x,z,r))return[x,z];
  for(let i=1;i<220;i++){const a=i*2.4,d=.9+i*.55,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(isTemiz(X,Z,r))return[X,Z]}
  const f=free(x,z,r);return isTemiz(f[0],f[1],0)?f:[x,z];
};
const isMesgul=()=>{if(!IS.etkin)return false;toast('Önce elindeki işi bitir ya da vazgeç.','n',2800);return true};

/* ========== 1. KURULUM AŞAMALARI ========== */
function islerDuzle(){
  if(!KOY)return;
  // Akçaağıl kaplıcası için uygun, yapılardan ve yollardan uzak düzlük
  const ak=(W.places||[]).find(p=>p[2]=='Akçaağıl'),ax=ak?ak[0]:-6480,az=ak?-ak[1]:-3850;
  const evler=(W.b||[]).filter(b=>Math.abs(b[0]-ax)<240&&Math.abs(-b[1]-az)<240);
  const yollar=[];for(const r of W.roads||[]){const p=pts(r,3);if(p.some(q=>Math.abs(q[0]-ax)<240&&Math.abs(q[1]-az)<240))yollar.push({w:r[1]*.5,p})}
  const sular=[];for(const w of W.wat||[]){const p=pts(w,1);if(p.some(q=>Math.abs(q[0]-ax)<240&&Math.abs(q[1]-az)<240))sular.push({w:w[0]*.5,p})}
  const cizgiUzak=(list,x,z)=>{for(const o of list){const p=o.p,m=o.w+10;for(let i=1;i<p.length;i++){const dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],t=clamp(((x-p[i-1][0])*dx+(z-p[i-1][1])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x-p[i-1][0]-dx*t,z-p[i-1][1]-dz*t)<m)return false}}return true};
  let kx=ax,kz=az,bul=0;
  for(let r=12;r<=160&&!bul;r+=7){
    const n=Math.max(12,Math.round(r*.7));
    for(let i=0;i<n;i++){
      const a=i/n*TAU+.3,x=ax+Math.cos(a)*r,z=az+Math.sin(a)*r;
      if(x<X0+160||x>X1-160||z<Z0+160||z>Z1-160)continue;
      if(evler.some(b=>Math.hypot(b[0]-x,-b[1]-z)<Math.hypot(b[2],b[3])*.5+12))continue;
      if(!cizgiUzak(yollar,x,z)||!cizgiUzak(sular,x,z))continue;
      kx=x;kz=z;bul=1;break;
    }
  }
  const ky=H(kx,kz),i0=clamp(Math.floor((kx-14-X0)/ST),1,NX-2),i1=clamp(Math.ceil((kx+14-X0)/ST),1,NX-2),j0=clamp(Math.floor((kz-14-Z0)/ST),1,NZ-2),j1=clamp(Math.ceil((kz+14-Z0)/ST),1,NZ-2);
  for(let j=Math.max(1,j0-2);j<=Math.min(NZ-2,j1+2);j++)for(let i=Math.max(1,i0-2);i<=Math.min(NX-2,i1+2);i++){
    const x=X0+i*ST,z=Z0+j*ST;
    if(i>=i0&&i<=i1&&j>=j0&&j<=j1)HH[j*NX+i]=ky;
    else{const d=Math.hypot(x-kx,z-kz);if(d<85)HH[j*NX+i]=lerp(ky,HH[j*NX+i],sm(32,85,d))}
  }
  IS.kap={x:kx,z:kz,y:ky};
}

function islerHazir(){
  if(!KOY)return;
  if(IS.kap)noGrass.push([IS.kap.x-11,IS.kap.x+11,IS.kap.z-10,IS.kap.z+11]);
}

function islerKur(){
  if(!KOY)return;
  const v=isVeri();IS.gun=isFinite(v.gun)?v.gun:0;IS.sonSaat=S.t;
  isArayuzKur();
  isPazarKur();
  isKuryeKur();
  isBalikKur();
  isMadimakKur();
  isYoldaKur();
  isSuruKur();
  isKaplicaKur();
  isParkurKur();
  isHaritaKur();
  anim.push(t=>isTick(t));
}

/* ========== ARAYÜZ ========== */
function isArayuzKur(){
  const st=document.createElement('style');
  st.textContent=`
#isIsr{position:absolute;left:0;top:0;text-align:center;font:700 17px/1 "Barlow Condensed";color:#2ee6c5;display:none}
#isIsr i{display:block;width:14px;height:14px;margin:0 auto 4px;background:#2ee6c5;transform:rotate(45deg);border:2px solid #16202c}
#isSay{position:fixed;left:50%;top:16px;transform:translateX(-50%);background:var(--gece);border-left:4px solid #2ee6c5;border-radius:8px;padding:7px 12px;display:flex;align-items:center;gap:10px;z-index:4;pointer-events:auto;max-width:min(480px,66vw);font-size:15px;line-height:1.25}
#isSay b{font:700 18px/1.05 "Barlow Condensed",sans-serif;color:#2ee6c5;display:block}
#isSay button{min-height:32px;padding:0 11px;font-size:15px;background:#ffffff18;border:1.5px solid #ffffff70}
#isSay button:hover{background:#b3261e;border-color:#fff}
#isBuf{position:fixed;right:16px;top:92px;background:#6d3a22e8;border:1.5px solid #ffcf3f;border-radius:7px;padding:4px 10px;font:700 15px/1.2 "Barlow Condensed",sans-serif;color:#fff;z-index:3;pointer-events:none}
#isOyun{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);width:min(390px,92vw);background:#0e1a28f5;border:2px solid #fff;border-radius:12px;padding:12px 15px;z-index:8;pointer-events:auto;text-align:center}
#isOyun h3{margin:0 0 4px;font-size:24px;line-height:1;color:var(--sari)}
#isOyun p{margin:0 0 8px;font-size:15px;min-height:21px}
#isOyun .cb{position:relative;height:20px;border-radius:10px;background:#1d2e42;border:1.5px solid #ffffff66;overflow:hidden;margin:7px 0}
#isOyun .ys{position:absolute;top:0;bottom:0;background:#2ea85d88;border-left:2px solid #7fe0a0;border-right:2px solid #7fe0a0}
#isOyun .ib{position:absolute;top:0;bottom:0;width:8px;margin-left:-4px;background:#ffcf3f;border-radius:4px;box-shadow:0 0 6px #000}
#isOyun .il{height:8px;border-radius:4px;background:#ffffff24;overflow:hidden;margin:6px 0 10px}
#isOyun .il i{display:block;height:100%;background:#2ee6c5;width:0}
#isOyun .dug{display:flex;gap:8px;justify-content:center}
#isOyun .dug button{flex:1;min-height:46px;font-size:19px}
#isOyun .dug .ana{background:var(--sari);color:#16202c;border-color:#16202c}
#isOyun .dug .sil{flex:0 0 auto;background:#ffffff18;border-color:#ffffff70}
.dokun #isSay{top:max(8px,env(safe-area-inset-top));padding:5px 9px;font-size:13px;max-width:46vw}
.dokun #isSay b{font-size:16px}
.dokun #isBuf{right:max(14px,env(safe-area-inset-right));top:102px;font-size:13.5px}
@media(orientation:portrait){.dokun #isSay{top:110px;max-width:86vw}.dokun #isOyun{bottom:max(18px,env(safe-area-inset-bottom))}}
@media(max-height:450px){#isOyun{bottom:10px;padding:8px 12px}#isOyun h3{font-size:20px}#isOyun .dug button{min-height:40px;font-size:17px}}`;
  document.head.append(st);
  const hudEl=$('hud');
  const isr=document.createElement('div');isr.id='isIsr';isr.innerHTML='<i></i><span></span>';hudEl.append(isr);
  const say=document.createElement('div');say.id='isSay';say.className='hid';
  say.innerHTML='<div><b></b><span></span></div><button type="button">Vazgeç</button>';
  say.querySelector('button').onclick=()=>isVazgec();
  document.body.append(say);
  const buf=document.createElement('div');buf.id='isBuf';buf.className='hid';document.body.append(buf);
  const oy=document.createElement('div');oy.id='isOyun';oy.className='hid';
  oy.innerHTML='<h3></h3><p></p><div class="cb"><div class="ys"></div><div class="ib"></div></div><div class="il"><i></i></div><div class="dug"><button type="button" class="ana"></button><button type="button" class="sil">Vazgeç</button></div>';
  const bAna=oy.querySelector('.ana'),bSil=oy.querySelector('.sil');
  bAna.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();IS.ui.tut=1;isTus('KeyE')});
  for(const n of['pointerup','pointercancel','pointerleave'])bAna.addEventListener(n,()=>{IS.ui.tut=0});
  bSil.addEventListener('click',e=>{e.stopPropagation();isVazgec()});
  document.body.append(oy);
  IS.ui={isr,say,sayB:say.querySelector('b'),sayS:say.querySelector('span'),buf,oy,oyH:oy.querySelector('h3'),oyP:oy.querySelector('p'),oyCb:oy.querySelector('.cb'),oyYs:oy.querySelector('.ys'),oyIb:oy.querySelector('.ib'),oyIl:oy.querySelector('.il'),oyIi:oy.querySelector('.il i'),bAna,tut:0};
}

function isVazgec(sessiz){
  const e=IS.etkin;if(!e)return;
  IS.etkin=null;IS.hedef=null;IS.ui&&(IS.ui.tut=0);
  if(e=='kurye')isKuryeTemiz();
  if(e=='balik')isBalikBit();
  if(e=='yolda')isYoldaVazgec();
  if(e=='parkur')isParkurTemiz();
  show('isSay',0);show('isOyun',0);
  if(!sessiz)toast('İşten vazgeçtin.','n',2400);
}

/* ========== PAZAR SATIŞ (BALIK & MADIMAK) ========== */
const IS_BALIK=[
  {ad:'Alabalık',min:350,max:1450,f:48,g:0},
  {ad:'Sazan',min:800,max:4200,f:36,g:1},
  {ad:'Tatlısu kefali',min:300,max:1650,f:34,g:0},
  {ad:'Büyük yayın',min:3600,max:18500,f:58,g:2}
];
const isBalikFiyat=()=>((isVeri().balik||[]).reduce((a,b)=>a+b[2],0));
const isBalikSatYazi=()=>{const l=isVeri().balik||[];return l.length?`Balık sat (${l.length} adet · ${isBalikFiyat()} ₺)`:''};
function isBalikSat(){
  const v=isVeri(),l=v.balik||[];if(!l.length){toast('Satacak balığın yok.');return}
  const top=isBalikFiyat(),n=l.length;v.balik=[];S.money+=top;snd.coin();save();
  toast(`${n} balığı sattın: +${top} ₺`,'k',3200);
}
const isMadSatYazi=()=>{const n=isVeri().mad||0;return n?`Madımak sat (${n} demet · ${n*25} ₺)`:''};
function isMadSat(){
  const v=isVeri(),n=v.mad||0;if(!n){toast('Satacak madımak yok.');return}
  const top=n*25;v.mad=0;S.money+=top;snd.coin();save();
  toast(`${n} demet madımak sattın: +${top} ₺`,'k',3200);
}
function isPazarKur(){
  (window.PAZAR=window.PAZAR||[]).push(
    {ad:isBalikSatYazi,f:isBalikSat},
    {ad:isMadSatYazi,f:isMadSat}
  );
}
function isAliciMenu(){
  const v=isVeri(),l=v.balik||[],m=v.mad||0,rk=v.rekor||{};
  const rkYaz=Object.keys(rk).length?Object.entries(rk).map(([i,g])=>`${IS_BALIK[i].ad}: ${isVir(g/1000,2)} kg`).join(' · '):'Henüz balık rekoru yok.';
  menu('Pazar tezgâhı',[
    {t:`Sepette ${l.length} balık, ${m} demet madımak var. Madımak demeti 25 ₺.`},
    ...(l.length?[{l:isBalikSatYazi(),cls:'ana',f:isBalikSat}]:[]),
    ...(m?[{l:isMadSatYazi(),cls:l.length?'':'ana',f:isMadSat}]:[]),
    ...(m>=10?[{t:'10 demet madımağı Hatice Teyze\'ye götürürsen yemek yapar, tarifini anlatır.'}]:[]),
    {g:'Balık rekorların'},{t:rkYaz},
    {l:'Eyvallah'}
  ]);
}

/* ========== 1. KURYE İŞİ & İŞ PANOLARI ========== */
const IS_MAL=[
  ['Sivas köftesi','Kutu soğumadan yetişsin.'],
  ['Bal','Kavanozlar cam, kasiste yavaşla.'],
  ['Peynir','Tulum peyniri, serin yere gidecek.'],
  ['Kilim','Katlı kilim, ıslanmasın.'],
  ['El örgüsü çorap','Köyden ısmarladılar.'],
  ['Fidan','Saksı devrilmesin.'],
  ['Ekmek','Fırından yeni çıktı, mis gibi.']
];
const IS_ALICI_AD=['İbrahim','Mustafa','Hasan','Ayşe','Fatma','Selim','Ahmet','Zeynep'];
function isPanoMesh(x,z,y,ry){
  const g=new THREE.Group(),l=[];
  for(const s of[-.72,.72])bx(l,.10,2.25,.10,s,1.12,0,0x6b4a30);
  bx(l,1.72,1.18,.08,0,1.45,0,0xc9a878);
  bx(l,1.82,.09,.12,0,2.08,0,0x5a3c26);bx(l,1.82,.09,.12,0,.84,0,0x5a3c26);
  bx(l,1.98,.08,.56,0,2.28,.02,0x8f2b24,.18);
  for(const[a,b,c]of[[-.48,1.56,0xf4efe2],[0,1.52,0xfff3c4],[.46,1.58,0xe6f2ff],[-.24,1.16,0xf7e6dc],[.32,1.18,0xe8f4e2]])bx(l,.34,.36,.015,a,b,.048,c);
  g.add(mesh(l));
  const L=label('İŞ PANOSU','#fff','#1c4f8f'),h=.32,p=new THREE.Mesh(new THREE.PlaneGeometry(h*L.r,h),new THREE.MeshLambertMaterial({map:L.t}));
  p.position.set(0,2.14,.07);g.add(p);
  g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);dondur(g);
  return g;
}
function isKuryeKur(){
  // 1. Meydan panosu (güney girişi, çay bahçesinin önü)
  const p1=isBosYer(MEYDAN.x+8,MEYDAN.z+27,1),y1=groundT(p1[0],p1[1]);
  const g1=isPanoMesh(p1[0],p1[1],y1,0);
  IS.panolar.push({ad:'Meydan iş panosu',x:p1[0],z:p1[1],y:y1,g:g1});
  it(new V3(p1[0],y1+1.3,p1[1]),'İş panosuna bak',()=>isPanoMenu(IS.panolar[0]),2.6);
  // Meydan panosunun yanına kendi pazar alıcımız
  const a1=isBosYer(p1[0]+3.8,p1[1],1);
  {const al=[],ay=groundT(a1[0],a1[1]);bx(al,1.6,.82,.65,0,.41,-.48,0x8a5a34);bx(al,.48,.24,.36,-.42,.92,-.48,0x3f6b42);bx(al,.48,.24,.36,.38,.92,-.48,0x2f6a8a);const m=mesh(al);m.position.set(a1[0],ay,a1[1]);m.rotation.y=0;scene.add(m);dondur(m);
    const n=npc('Pazarcı Osman',a1[0],a1[1],0,{m:'veysel',dur:'tezgah'},()=>[['Balık mı getirdin, madımak mı? Ne varsa alırım gardaş.'],()=>isAliciMenu()]);IS.alici={x:a1[0],z:a1[1],n,m}}
  // 2. Otogar panosu
  let ox=-4790,oz=-55,oy=0,ory=0;
  if(APR){
    const W2=(a,b)=>[APR.x+APR.u[0]*a+APR.n[0]*b,APR.z+APR.u[1]*a+APR.n[1]*b];
    const q=W2(13.8,2.4);ox=q[0];oz=q[1];oy=APR.y0+.19;ory=Math.atan2(-APR.n[0],-APR.n[1]);
    if(insideB(ox,oz)||roadAt(ox,oz)||lakeAt(ox,oz)||dereAt(ox,oz)){const b=isBosYer(ox,oz,1.6);ox=b[0];oz=b[1];oy=groundT(ox,oz)}
  }else{const q=isBosYer(-4804,-55,2);ox=q[0];oz=q[1];oy=groundT(ox,oz)}
  const g2=isPanoMesh(ox,oz,oy,ory);
  IS.panolar.push({ad:'Otogar iş panosu',x:ox,z:oz,y:oy,g:g2});
  it(new V3(ox,oy+1.3,oz),'İş panosuna bak',()=>isPanoMenu(IS.panolar[1]),2.6);
  // Alıcı NPC havuzu (kurye teslimatı için tek yeniden kullanılan kişi)
  const kg=person({m:'kemal',dur:'bel'});kg.visible=false;scene.add(kg);
  const kl=[];bx(kl,.52,.38,.44,.65,.19,0,0x9a6b42);const km=mesh(kl);km.visible=false;scene.add(km);
  const ki={p:new V3(0,-999,0),l:'Paketi teslim et',f:()=>isKuryeTeslim(),r:3.2,c:()=>IS.etkin=='kurye'&&IS.kurye&&kg.visible};
  IT.push(ki);
  IS.kuryeHavuz={g:kg,kutu:km,it:ki};
  isKuryeYenile(IS.panolar[0]);
}
function isKuryeYenile(pano){
  const px=pano?pano.x:MEYDAN.x,pz=pano?pano.z:MEYDAN.z;
  const aday=places.filter(p=>!p.b&&p.t!='town'&&isFinite(p.x+p.z)).map(p=>{
    const d=Math.hypot(p.x-px,p.z-pz)*1.24;return{p,km:Math.round(d/100)/10};
  });
  let hav=aday.filter(o=>o.km>=1.5&&o.km<=9);
  if(hav.length<3)hav=aday.filter(o=>o.km>=1.0&&o.km<=11);
  if(hav.length<3)hav=aday;
  // karıştır ve 3 farklı köy seç
  const sec=[];const kopya=[...hav];
  while(sec.length<3&&kopya.length){
    const i=Math.floor(Math.random()*kopya.length),o=kopya.splice(i,1)[0];
    const mal=IS_MAL[Math.floor(Math.random()*IS_MAL.length)],km=clamp(o.km,1.5,9);
    const ucret=40+Math.round(km*35),sure_=Math.max(120,Math.round(km/45*3600));
    sec.push({mal:mal[0],not:mal[1],yer:o.p,km,ucret,sure:sure_});
  }
  IS.kuryeTek=sec;IS.kuryePano=pano;
}
function isPanoMenu(pano){
  if(IS.etkin=='kurye'){
    const k=IS.kurye;
    menu('İş panosu',[
      {t:`Eldeki iş: ${k.mal} · ${k.yer.n} (${isVir(k.km)} km).`},
      {l:'Kurye işinden vazgeç',cls:'sil',f:()=>isVazgec()},
      {l:'Devam et',cls:'ana'}
    ]);return;
  }
  if(IS.etkin)return isMesgul();
  if(!IS.kuryeTek.length||IS.kuryePano!=pano)isKuryeYenile(pano);
  menu(pano.ad,[
    {t:'Zamanında varana %30 bahşiş. Çarparsan malzeme sarsılır, bahşiş azalır. Süre bitse de teslimat sürer.'},
    ...IS.kuryeTek.map(j=>({l:`${j.mal} -> ${j.yer.n} · ${isVir(j.km)} km · ${isDk(j.sure)} · ${j.ucret} ₺`,cls:'ana',f:()=>isKuryeBasla(j)})),
    {l:'Yeni işlere bak',keep:1,f:()=>{isKuryeYenile(pano);isPanoMenu(pano)}},
    {l:'Kapat'}
  ]);
}
function isKuryeBasla(j){
  if(isMesgul())return;
  const r=roadside(j.yer.x,j.yer.z,3,3.2);
  let rx=r[0],rz=r[1],ry=r[2];
  if(!isTemiz(rx,rz,.8)){const b=isBosYer(j.yer.x,j.yer.z,1.4);rx=b[0];rz=b[1];ry=0}
  const y=groundT(rx,rz),ad=IS_ALICI_AD[(Math.abs(Math.round(rx+rz)))%IS_ALICI_AD.length];
  const H2=IS.kuryeHavuz;H2.g.position.set(rx,y,rz);H2.g.rotation.y=ry;H2.g.visible=true;
  H2.kutu.position.set(rx,y,rz);H2.kutu.rotation.y=ry;H2.kutu.visible=true;
  H2.it.p.set(rx,y+1.3,rz);H2.it.l=`${ad}'a teslim et (${j.mal})`;
  IS.kurye={...j,rx,rz,ry,ad,kalan:j.sure,bahsis:.30,bittiUyari:0,sars:0};
  IS.etkin='kurye';
  IS.hedef={x:rx,z:rz,y:y+2.2,ad:`${j.yer.n} (${j.mal})`,renk:'#2ee6c5'};
  IS.sonPx=pl.x;IS.sonPz=pl.z;IS.sonV=pl.car?pl.car.v:0;
  toast(`${j.mal} yüklendi. ${j.yer.n} yol kenarında ${ad} bekliyor. ${j.not}`,'k',4800);
}
function isKuryeTemiz(){
  const H2=IS.kuryeHavuz;if(H2){H2.g.visible=H2.kutu.visible=false;H2.it.p.y=-999}
  IS.kurye=null;
}
function isKuryeTeslim(){
  const k=IS.kurye;if(!k||IS.etkin!='kurye')return;
  const bah=k.kalan>0?Math.round(k.ucret*k.bahsis):0,top=k.ucret+bah;
  const v=isVeri();v.kurye=(v.kurye||0)+1;S.money+=top;snd.ok();save();
  const soz=bah>0?`Sağ olasın gardaş, ${k.mal.toLocaleLowerCase('tr')} sapasağlam geldi. ${k.ucret} ₺ ücretin, ${bah} ₺ de bahşişin olsun.`
    :k.kalan<=0?`Geç oldu ama sağ salim getirdin, eline sağlık. ${k.ucret} ₺ ücretin burada.`
    :`Biraz sarsılmış ama idare eder. Buyur ${k.ucret} ₺ ücretin.`;
  isKuryeTemiz();IS.etkin=null;IS.hedef=null;show('isSay',0);isKuryeYenile(IS.kuryePano||IS.panolar[0]);
  talk(k.ad,[soz],()=>toast(`Teslimat tamam: +${top} ₺`,'k',3400));
}

/* ========== 2. BALIK TUTMA ========== */
function isBalikKur(){
  const yerAd=(x,z)=>{let b=places[0],bd=1e9;for(const p of places){const d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;b=p}}return b?b.n:'Kıyı'};
  const sec=[];
  const ekle=(o,minAra)=>{if(sec.some(q=>Math.hypot(q.x-o.x,q.z-o.z)<minAra))return false;sec.push(o);return true};
  // 1) Baraj gölü kıyıları (hedef 4 nokta: Kılıçkaya ve Çamlıgöze)
  const golAday=[];
  for(let j=4;j<NZ-5;j+=2)for(let i=4;i<NX-5;i+=2){
    const m=lakeM[j*NX+i];if(!m)continue;
    const wx0=X0+i*ST,wz0=Z0+j*ST,su=W.L[m-1];if(!lakeAt(wx0,wz0)||H(wx0,wz0)>=su-.3)continue;
    for(const[di,dj]of[[2,0],[-2,0],[0,2],[0,-2]]){
      const ni=i+di,nj=j+dj,dx0=X0+ni*ST,dz0=Z0+nj*ST;if(lakeAt(dx0,dz0))continue;
      // kıyı çizgisini ikiye bölerek bul
      let a=0,b=1;for(let k=0;k<9;k++){const u=(a+b)/2;lakeAt(lerp(wx0,dx0,u),lerp(wz0,dz0,u))?a=u:b=u}
      const lx=lerp(wx0,dx0,b),lz=lerp(wz0,dz0,b),ux=(dx0-wx0)/(Math.hypot(dx0-wx0,dz0-wz0)||1),uz=(dz0-wz0)/(Math.hypot(dx0-wx0,dz0-wz0)||1);
      const x=lx+ux*2.6,z=lz+uz*2.6,wx=lx-ux*5.5,wz=lz-uz*5.5,wy=lakeAt(wx,wz);
      if(!wy||H(wx,wz)>wy-.4||!isTemiz(x,z,1.2)||slope(x,z)>.45||Math.abs(H(x,z)-wy)>2.8)continue;
      const dUsta=Math.hypot(x-USTA.x,z-USTA.z),dBar=Math.min(Math.hypot(x-4030,z+7502),Math.hypot(x+5450,z+6010));
      golAday.push({x,z,wx,wz,wy,gol:1,puan:Math.min(dUsta,dBar),ad:x<-1000?'Çamlıgöze kıyısı':'Kılıçkaya kıyısı'});
    }
  }
  golAday.sort((a,b)=>a.puan-b.puan);
  // En az biri Çamlıgöze'den olsun
  const cam=golAday.find(o=>o.x<-1000);if(cam)ekle(cam,100);
  for(const o of golAday){if(sec.length>=4)break;ekle(o,900)}
  // 2) Dere kıyıları (toplam 9'a tamamla)
  const dereAday=[];
  for(const r of DERE.list||[]){
    const st=Math.max(4,Math.floor(r.P.length/18));
    for(let i=3;i<r.P.length-3;i+=st){
      const[cx,cz]=r.P[i],[nx,nz]=r.Nn[i],wy=r.su[i];
      if(lakeAt(cx,cz))continue;
      for(const s of[-1,1])for(const off of[r.yari+2.2,r.yari+3.0]){
        const x=cx+nx*s*off,z=cz+nz*s*off;
        if(!isTemiz(x,z,1.1)||slope(x,z)>.36||Math.abs(H(x,z)-wy)>2.4)continue;
        const dMer=Math.min(Math.hypot(x,z),Math.hypot(x-MEYDAN.x,z-MEYDAN.z));
        dereAday.push({x,z,wx:cx,wz:cz,wy,gol:0,puan:dMer-r.en*120,ad:yerAd(x,z)+' deresi'});
        break;
      }
    }
  }
  dereAday.sort((a,b)=>a.puan-b.puan);
  for(const o of dereAday){if(sec.length>=9)break;ekle(o,550)}
  for(const o of dereAday){if(sec.length>=9)break;ekle(o,200)}
  for(const o of golAday){if(sec.length>=9)break;ekle(o,300)}
  // Kazıkta olta tabelası ve kova
  const L=label('OLTA','#fff','#1f6f8b'),matT=new THREE.MeshLambertMaterial({map:L.t,side:THREE.DoubleSide});
  for(const n of sec){
    const y=groundT(n.x,n.z),ry=Math.atan2(-(n.wx-n.x),-(n.wz-n.z));
    const g=new THREE.Group(),l=[];
    cy(l,.045,1.55,0,.76,0,0x6b4a30);
    bx(l,.58,.30,.04,0,1.32,0,0x1f6f8b);
    cy(l,.15,.26,.42,.13,.15,0x7f8890);cy(l,.13,.02,.42,.25,.15,0x2a4a5e);
    cy(l,.012,1.9,.22,.92,.16,0x9a7a48,.18,0,-.22);
    g.add(mesh(l));
    const p=new THREE.Mesh(new THREE.PlaneGeometry(.24*L.r,.24),matT);p.position.set(0,1.32,.025);g.add(p);
    const p2=p.clone();p2.position.z=-.025;p2.rotation.y=Math.PI;g.add(p2);
    g.position.set(n.x,y,n.z);g.rotation.y=ry;g.visible=false;scene.add(g);dondur(g);
    n.y=y;n.ry=ry;n.g=g;
    it(new V3(n.x,y+1.1,n.z),'Olta at ('+n.ad+')',()=>isBalikBasla(n),2.8,()=>!IS.etkin&&!mode);
  }
  IS.balikN=sec;
  // Olta kamışı, şamandıra ve misina (oyuncu kullanırken görünür)
  const ol=[];cy(ol,.014,2.8,0,1.4,0,0x8a6434);cy(ol,.035,.10,0,.38,.04,0x2a2c30,Math.PI/2);
  const kamis=mesh(ol);kamis.visible=false;scene.add(kamis);
  const sl=[];sp(sl,.04,.065,.04,0,.04,0,0xd83a2c);sp(sl,.04,.055,.04,0,-.02,0,0xf4f2ec);cy(sl,.006,.11,0,.10,0,0x222);
  const sam=mesh(sl);sam.visible=false;scene.add(sam);
  const lg=new THREE.BufferGeometry().setFromPoints([new V3,new V3,new V3]);lg.userData.sk=1;
  const ip=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xe8f0f4,transparent:true,opacity:.75}));
  ip.frustumCulled=false;ip.visible=false;scene.add(ip);
  IS.oltaG={kamis,sam,ip};
}
function isBalikBasla(n){
  if(isMesgul())return;
  if(pl.car)leave(true);
  menK=performance.now();document.exitPointerLock?.();
  IS.etkin='balik';mode='balik';
  pl.yaw=n.ry;me.rotation.y=n.ry;
  const O=IS.oltaG;O.kamis.visible=O.sam.visible=O.ip.visible=true;
  isBalikAt(n);
}
function isBalikAt(n){
  IS.balik={n,faz:'bekle',t:2.5+Math.random()*3.8,halkaT:.4,ger:.45,iler:.25,asiri:0,hamle:0,tip:0,kg:0};
  snd.su(.25);halka(n.wx,n.wy,n.wz,.6);
  const u=IS.ui;show('isOyun',1);u.oyH.textContent='Balık tutma · '+n.ad;
  u.oyP.textContent='Şamandırayı izle. Batınca hemen '+tusAd('E')+' bas.';
  u.oyCb.style.display='none';u.oyIl.style.display='none';u.bAna.textContent='Çek ('+tusAd('E')+')';
}
function isBalikSec(gol){
  const r=Math.random();
  let t=r<(gol?.11:.06)?3:r<.42?(gol?1:0):r<.72?2:(gol?1:0);
  const B=IS_BALIK[t],g=Math.round(lerp(B.min,B.max,Math.pow(Math.random(),1.35)));
  return{t,g,f:Math.max(15,Math.round(g/1000*B.f))};
}
function isBalikTus(k){
  const b=IS.balik;if(!b)return;
  if(k=='Escape'){isVazgec();return}
  if(k!='KeyE'&&k!='Space')return;
  if(b.faz=='bekle'){
    toast('Erken çektin, balık henüz vurmadı.','n',2000);isBalikAt(b.n);
  }else if(b.faz=='vurdu'){
    const s=isBalikSec(b.n.gol);b.tip=s.t;b.kg=s.g;b.fiyat=s.f;b.faz='cek';b.ger=.48;b.iler=.26;b.asiri=0;b.hamle=.8;
    snd.su(.6);sicra(b.n.wx,b.n.wy,b.n.wz,.6);
    const u=IS.ui;u.oyP.textContent='Gerginliği yeşilde tut: '+tusAd('E')+' basılı tut ya da bırak.';
    u.oyCb.style.display='';u.oyYs.style.left='30%';u.oyYs.style.width='42%';u.oyIl.style.display='';
    u.bAna.textContent='Basılı tut ('+tusAd('E')+')';
  }
}
function isBalikTick(d,t){
  const b=IS.balik;if(!b||mode!='balik')return;
  const n=b.n,O=IS.oltaG;
  // kamış ve şamandıra konumu
  const sx=-Math.sin(n.ry),sz=-Math.cos(n.ry),rx=Math.cos(n.ry),rz=-Math.sin(n.ry);
  const kx=pl.x+rx*.32+sx*.28,ky=pl.y+1.15,kz=pl.z+rz*.32+sz*.28;
  O.kamis.position.set(kx,ky,kz);O.kamis.rotation.set(b.faz=='cek'?-1.05+Math.sin(t*18)*.08:-.92,n.ry,0,'YXZ');
  const uc=IS._v.set(0,2.75,0).applyEuler(O.kamis.rotation).add(O.kamis.position);
  let by=n.wy+Math.sin(t*3.2)*.025,bx2=n.wx,bz2=n.wz;
  if(b.faz=='bekle'){
    b.t-=d;b.halkaT-=d;if(b.halkaT<0){b.halkaT=1.1+Math.random()*1.2;halka(n.wx,n.wy,n.wz,.35)}
    if(b.t<=0){b.faz='vurdu';b.t=1.5;snd.su(.55);sicra(n.wx,n.wy,n.wz,.55);IS.ui.oyP.textContent='VURDU! Şimdi '+tusAd('E')+' bas!';IS.ui.bAna.textContent='ŞİMDİ ÇEK!'}
  }else if(b.faz=='vurdu'){
    by=n.wy-.15+Math.sin(t*28)*.03;b.t-=d;
    if(b.t<=0){toast('Geç kaldın, balık kaçtı.','n',2200);isBalikAt(n);return}
  }else if(b.faz=='cek'){
    const p=padBul(),padTut=p&&(p.buttons[0]?.pressed||p.buttons[2]?.pressed);
    const cek=!!(K.KeyE||K.Space||IS.ui.tut||padTut);
    const zor=b.tip==3?1.35:b.tip==1?1.08:.92;
    b.hamle-=d;if(b.hamle<0)b.hamle=1.2+Math.random()*1.4;
    const cirp=b.hamle<.45?.28*zor:0;
    b.ger=clamp(b.ger+(cek?.58*zor+cirp:-.46+.16*cirp)*d,0,1);
    const yesil=b.ger>=.30&&b.ger<=.72;
    b.iler=clamp(b.iler+(yesil?.27/zor:-.11)*d,0,1);
    if(b.ger>.95)b.asiri+=d;else b.asiri=Math.max(0,b.asiri-d*2);
    bx2=lerp(n.wx,pl.x+sx*1.8,b.iler*.65)+Math.sin(t*9)*.35*(1-b.iler*.5);
    bz2=lerp(n.wz,pl.z+sz*1.8,b.iler*.65)+Math.cos(t*7.5)*.35*(1-b.iler*.5);
    by=n.wy-.08+Math.sin(t*24)*.05;
    if(Math.random()<d*4)halka(bx2,n.wy,bz2,.45);
    IS.ui.oyIb.style.left=(b.ger*100).toFixed(1)+'%';
    IS.ui.oyIi.style.width=(b.iler*100).toFixed(1)+'%';
    if(b.asiri>.45){toast('Misina koptu, balık kaçtı.','n',2400);isBalikAt(n);return}
    if(b.iler<=0){toast('Balık oltadan kurtuldu.','n',2400);isBalikAt(n);return}
    if(b.iler>=1){isBalikYakala(b);return}
  }
  O.sam.position.set(bx2,by,bz2);
  const pa=O.ip.geometry.attributes.position;
  pa.setXYZ(0,uc.x,uc.y,uc.z);pa.setXYZ(1,(uc.x+bx2)*.5,Math.min(uc.y,by)+.15,(uc.z+bz2)*.5);pa.setXYZ(2,bx2,by+.08,bz2);
  pa.needsUpdate=true;
}
function isBalikYakala(b){
  const v=isVeri(),B=IS_BALIK[b.tip];
  v.balik=v.balik||[];v.rekor=v.rekor||{};v.balikSay=(v.balikSay||0)+1;
  v.balik.push([b.tip,b.kg,b.fiyat]);
  const rek=b.kg>(v.rekor[b.tip]||0);if(rek)v.rekor[b.tip]=b.kg;
  save();snd.ok();sicra(b.n.wx,b.n.wy,b.n.wz,.8);
  toast(`${B.ad} tuttun: ${isVir(b.kg/1000,2)} kg (${b.fiyat} ₺)${rek?' · Yeni rekor!':''}`,'k',4400);
  isBalikBit();IS.etkin=null;show('isOyun',0);
}
function isBalikBit(){
  const O=IS.oltaG;if(O)O.kamis.visible=O.sam.visible=O.ip.visible=false;
  IS.balik=null;if(mode=='balik')mode=null;show('isOyun',0);menK=performance.now();lock();
}

/* ========== 3. MADIMAK TOPLAMA ========== */
function isMadimakKur(){
  const sec=[],ekle=(x,z)=>{
    if(!isTemiz(x,z,.9)||slope(x,z)>.40)return false;
    if(sec.some(q=>Math.hypot(q.x-x,q.z-z)<16))return false;
    sec.push({x,z,y:groundT(x,z),i:sec.length});return true;
  };
  // Köylerin çevresinden ~36 küme
  const koyler=places.filter(p=>!p.b&&p.t!='town');
  for(let tur=0;tur<6&&sec.length<36;tur++){
    for(let ki=0;ki<koyler.length&&sec.length<36;ki++){
      const p=koyler[ki];
      for(let d=0;d<8;d++){
        const a=hash(ki*13+tur,d*7+1)*TAU,r=28+hash(ki*19+d,tur*11+3)*115;
        if(ekle(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r))break;
      }
    }
  }
  // Derelerin çevresinden 60'a tamamla
  for(let ri=0;ri<(DERE.list||[]).length&&sec.length<60;ri++){
    const r=DERE.list[ri],st=Math.max(4,Math.floor(r.P.length/10));
    for(let i=2;i<r.P.length-2&&sec.length<60;i+=st){
      const[cx,cz]=r.P[i],[nx,nz]=r.Nn[i],s=hash(ri,i)>.5?1:-1,o=r.yari+2.8+hash(i,ri+5)*10;
      ekle(cx+nx*s*o,cz+nz*s*o);
    }
  }
  // Eksik kaldıysa Yeniköy ve Solak çevresinden tamamla
  for(let k=0;k<400&&sec.length<60;k++){
    const a=k*2.4,r=35+k*3.2;ekle(Math.cos(a)*r,Math.sin(a)*r);
  }
  // Yere yakın, sivri yapraklı madımak kümesi geometrisi (tek InstancedMesh)
  const l=[];
  const yaprak=(a,r,boy,eg,col)=>{
    const c=Math.cos(a),s=Math.sin(a),w=.034;
    const p=[[-w,0,0],[w,0,0],[0,eg*boy,boy]].map(([u,y,v])=>[Math.cos(a)*r+u*c+v*s,.02+y,Math.sin(a)*r-u*s+v*c]);
    const g=new THREE.BufferGeometry(),ps=[],ns=[],cs=[],uv=[],K2=C(col);
    for(const q of p){ps.push(...q);ns.push(0,1,0);cs.push(K2.r,K2.g,K2.b);uv.push(0,0)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    l.push(g);
  };
  const rc=[0x3b6e2c,0x497d34,0x2f5e24,0x55873b];
  for(let i=0;i<18;i++){
    const a=i/18*TAU+hash(i,2)*.3,r=.04+hash(i,5)*.16,boy=.18+hash(i,9)*.14;
    yaprak(a,r,boy,.22+hash(i,13)*.22,rc[i%4]);
    if(i%3==0)sp(l,.018,.018,.018,Math.cos(a)*(r+boy*.75),.06,Math.sin(a)*(r+boy*.75),0xf0d6dc);
  }
  const geo=merge(l),mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  const im=new THREE.InstancedMesh(geo,mat,sec.length);im.frustumCulled=false;scene.add(im);dondur(im);
  IS.madN=sec;IS.madM=im;
  sec.forEach((m,i)=>{
    it(new V3(m.x,m.y+.25,m.z),'Madımak topla',()=>isMadTopla(i),1.9,()=>isMadVar(i));
  });
  isMadYenile();
  // Hatice Teyze ile 10 demet madımak yemeği ve tarif sohbeti
  const hi=IT.find(o=>o.l=='Hatice Teyze ile konuş');
  if(hi){
    const esF=hi.f;
    hi.l=()=>S.q!=12&&(isVeri().mad||0)>=10?'Hatice Teyze\'ye 10 demet madımak ver':'Hatice Teyze ile konuş';
    hi.f=()=>{
      if(S.q==12||(isVeri().mad||0)<10)return esF();
      const n=npcs.find(q=>q.name=='Hatice Teyze');if(n)n.face=true;
      talk('Hatice Teyze',[
        'Aaa, tazecik madımak toplamışsın yavrum! Şunların yaprağına bak, tam mevsimi.',
        'Hemen yıkayıp incecik doğrayayım. Sivas\'ta madımak pastırmayla, biraz da tereyağıyla kavrulur; içine bir avuç bulgur atılır.',
        'Üstüne de sarımsaklı yoğurt gezdirdin mi, yanına tandır ekmeği... Ohh, buyur otur, tabağını doldurdum.',
        'Ellerin dert görmesin yavrum. Yine toplarsan getir, tencere hep kaynar.'
      ],()=>{
        if(n)n.face=false;
        const v=isVeri();v.mad=Math.max(0,(v.mad||0)-10);v.madHat=(v.madHat||0)+1;
        S.money+=150;snd.ok();save();
        toast('Sıcacık madımak yemeği yedin, Hatice Teyze 150 ₺ harçlık sıkıştırdı.','k',4800);
      });
      if(n&&dlg)dlg.who=n;
    };
  }
}
function isMadVar(i){const top=(isVeri().madTop||{})[i];return top===undefined||IS.gun-top>=1}
function isMadYenile(){
  if(!IS.madM)return;
  const v=isVeri(),top=v.madTop||{};
  for(let i=0;i<IS.madN.length;i++){
    const m=IS.madN[i],var_=top[i]===undefined||IS.gun-top[i]>=1;
    if(var_&&top[i]!==undefined)delete top[i];
    const s=var_?1.15:0;
    IS._q.setFromAxisAngle(IS._y,hash(i,41)*TAU);
    IS._m.compose(IS._v.set(m.x,m.y,m.z),IS._q,IS._s.set(s,s,s));
    IS.madM.setMatrixAt(i,IS._m);
  }
  IS.madM.instanceMatrix.needsUpdate=true;
}
function isMadTopla(i){
  if(!isMadVar(i))return;
  const v=isVeri();v.mad=(v.mad||0)+1;v.madTop=v.madTop||{};v.madTop[i]=IS.gun;
  snd.nz(.18,.08,1800,1.2);isMadYenile();save();
  toast(`Madımak topladın (${v.mad} demet)${v.mad==10?' · 10 demet oldu, Hatice Teyze\'ye götürebilirsin!':''}`,'n',3200);
}

/* ========== 4. YOLDA KALANLAR ========== */
function isYoldaKur(){
  const g=vehicle('taksi',1);
  // açık kaput ve dörtlü sinyal lambaları + üçgen reflektör
  const kl=[];bx(kl,1.46,.06,1.02,0,1.38,-1.22,0x2f4a6b,.58);bx(kl,.02,.64,.02,-.58,1.18,-1.52,0x222);
  const kaput=mesh(kl);g.add(kaput);
  const dl=[];for(const s of[-.66,.66]){bx(dl,.16,.11,.06,s,.78,-2.03,0xff9900);bx(dl,.16,.11,.06,s,.78,2.03,0xff9900)}
  const dort=new THREE.Mesh(merge(dl),new THREE.MeshBasicMaterial({color:0xffaa00}));g.add(dort);
  const ul=[];for(const[a,b,c]of[[-.22,.06,0],[.22,.06,0],[0,.42,0]])bx(ul,.06,.06,.04,a,b,c,0xe63224);
  bx(ul,.44,.05,.04,0,.06,0,0xe63224);bx(ul,.42,.05,.04,-.11,.24,0,0xe63224,0,0,1.05);bx(ul,.42,.05,.04,.11,.24,0,0xe63224,0,0,-1.05);
  const ucg=mesh(ul);ucg.position.set(0,0,4.2);g.add(ucg);
  g.visible=false;scene.add(g);
  const sur=person({m:'erkek2'});sur.visible=false;sur.an.reach=new V3(.34,1.72,-.22);scene.add(sur);
  const yi={p:new V3(0,-999,0),l:'Yolda kalana yardım et',f:()=>isYoldaKonus(),r:3.4,c:()=>IS.yolda&&IS.yolda.on&&!IS.yolda.yar&&IS.yolda.faz!='gotur'&&IS.yolda.faz!='bitti'};
  IT.push(yi);
  IS.yolda={on:0,g,kaput,dort,sur,it:yi,x:0,z:0,ry:0,tip:'aku',faz:'bekle',hedef:null,ad:'Sürücü',bijon:0,pos:.5,yon:1};
  IS.yoldaBek=360+Math.random()*240;
}
function isYoldaCikar(zorTip){
  const Y=IS.yolda;if(!Y||Y.on)return false;
  const yaw=pl.car?pl.car.yaw:pl.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  let en=null,eb=1e9;
  // 250-500 m önünde yol kenarı bul
  for(const mes of[360,290,440,260]){
    const tx=pl.x+fx*mes,tz=pl.z+fz*mes;
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const l=rGrid.get((Math.floor(tx/40)+i)*1000+Math.floor(tz/40)+j);if(!l)continue;
      for(const s of l){
        if(s[5]>3)continue;
        const mx=(s[0]+s[2])/2,mz=(s[1]+s[3])/2,dx=mx-pl.x,dz=mz-pl.z,D=Math.hypot(dx,dz);
        if(D<250||D>500)continue;
        const dot=(dx*fx+dz*fz)/D;if(!zorTip&&dot<.55)continue;
        const L=Math.hypot(s[2]-s[0],s[3]-s[1])||1,ux=(s[2]-s[0])/L,uz=(s[3]-s[1])/L;
        for(const k of[1,-1]){
          const X=mx-uz*(s[4]+2.1)*k,Z=mz+ux*(s[4]+2.1)*k;
          if(!isTemiz(X,Z,1.6)||slope(X,Z)>.22)continue;
          const sc=Math.abs(D-370)+(1-dot)*200;
          if(sc<eb){eb=sc;en=[X,Z,Math.atan2(-ux,-uz),mx,mz]}
        }
      }
    }
    if(en)break;
  }
  if(!en&&zorTip){// testte ya da yoldan uzakta yakındaki yol kenarını bul
    const r=roadside(pl.x+fx*60,pl.z+fz*60,3,2.5);
    const b=isTemiz(r[0],r[1],1.2)?r:[...isBosYer(pl.x+10,pl.z+10,1.8),0,pl.x,pl.z,0];
    en=[b[0],b[1],b[5]||0,b[3]||b[0],b[4]||b[1]];
  }
  if(!en)return false;
  isYoldaKoy(Math.floor(Math.random()*1e9),en[0],en[1],en[2],zorTip||YK_TIP[Math.floor(Math.random()*3)],YK_AD[Math.floor(Math.random()*5)]);
  return true;
}
const YK_TIP=['aku','lastik','yolcu'],YK_AD=['Mehmet','Ali','Ömer','Yusuf','Murat'];
function isYoldaKoy(no,x,z,ry,tip,ad){// aracı ve sürücüsünü yol kenarına koy
  const Y=IS.yolda,y=groundT(x,z);
  Y.on=1;Y.x=x;Y.z=z;Y.y=y;Y.ry=ry;Y.faz='bekle';Y.hedef=null;
  Y.no=no;Y.tip=tip;Y.ad=ad;Y.yar=null;
  Y.g.position.set(x,y,z);Y.g.rotation.set(0,ry,0);Y.g.visible=true;Y.kaput.visible=true;
  const sx=x+Math.cos(ry)*1.7,sz=z-Math.sin(ry)*1.7,sy=groundT(sx,sz);
  Y.sur.position.set(sx,sy,sz);Y.sur.rotation.y=Math.atan2(-(pl.x-sx),-(pl.z-sz));Y.sur.visible=true;
  Y.it.p.set(sx,sy+1.3,sz);
}
/* odadaki herkes aynı yolda kalanı görür: gören herkes bildirir, yaklaşan listeye katılır */
function isYoldaYaz(s){// kendi bildirimime: [no, x, z, yön, dert, ad, bitti mi, ben ne yapıyorum]
  const Y=IS.yolda;if(!Y||!Y.on)return;
  s.yk=[Y.no,+Y.x.toFixed(2),+Y.z.toFixed(2),+Y.ry.toFixed(3),YK_TIP.indexOf(Y.tip),YK_AD.indexOf(Y.ad),Y.faz=='bitti'?1:0,Y.faz=='gotur'||Y.faz=='teslim'?2:Y.faz=='calis'||Y.faz=='lastik'?1:0];
}
const isYoldaGec=k=>Array.isArray(k)&&k.length==8&&k.every(Number.isFinite)&&!!YK_TIP[k[4]]&&!!YK_AD[k[5]];
function isYoldaSil(no){IS.yoldaSon.add(no);if(IS.yolda&&IS.yolda.on&&IS.yolda.no==no)isYoldaKaldir()}// yolcu köyüne bırakıldı, herkeste kalkar
function isYoldaAg(){
  const Y=IS.yolda,n=performance.now(),L=[];
  for(const u of ON.p.values())if(n-u.son<4000&&isYoldaGec(u.yk)&&!IS.yoldaSon.has(u.yk[0]))L.push([u,u.yk]);
  const yakin=k=>{let D=Math.hypot(pl.x-k[1],pl.z-k[2]);for(const u of ON.p.values())if(u.y>-900)D=Math.min(D,Math.hypot(u.x-k[1],u.z-k[2]));return D};
  // önce yardım edilen, sonra numarası küçük olan: iki ayrı kişi aynı anda çıktıysa herkes aynısını seçer
  const yard=no=>L.some(([,k])=>k[0]==no&&k[7])||Y.on&&Y.no==no&&/calis|lastik|gotur|teslim/.test(Y.faz)?0:1;
  if(IS.etkin!='yolda'){
    let e=Y.on&&Math.hypot(pl.x-Y.x,pl.z-Y.z)<680?[yard(Y.no),Y.no]:null,s=null;
    for(const[,k]of L){if(Math.hypot(pl.x-k[1],pl.z-k[2])>680||k[6]&&yakin(k)>110)continue;const q=[yard(k[0]),k[0]];if(!e||q[0]<e[0]||q[0]==e[0]&&q[1]<e[1]){e=q;s=k}}
    if(s&&!(Y.on&&s[0]==Y.no)){if(Y.on)isYoldaKaldir();isYoldaKoy(s[0],s[1],s[2],s[3],YK_TIP[s[4]],YK_AD[s[5]])}
  }
  if(!Y.on)return;
  let yar=null;for(const[u,k]of L)if(k[0]==Y.no){if(k[7]&&(!yar||u.j<yar.j))yar=u;if(k[6]&&Y.faz!='bitti'){isYoldaBirak();Y.faz='bitti';Y.kaput.visible=false}}
  const ben=/calis|lastik|gotur|teslim/.test(Y.faz);
  if(yar&&ben&&ON.j<yar.j)yar=null;// ikisi aynı anda başladıysa odada önce olan sürdürür
  if(yar&&IS.etkin=='yolda'){isYoldaBirak();Y.faz='bekle';toast(yar.ad+' yardım ediyor.','n',2600)}
  Y.yar=yar;Y.sur.visible=!(yar&&yar.yk[7]==2)&&Y.faz!='gotur'&&Y.faz!='teslim';
}
function isYoldaBirak(){// başkası üstlendi ya da bitirdi: bendeki iş kapanır
  if(IS.etkin!='yolda')return;if(mode=='lastik'){mode=null;menK=performance.now();lock()}
  if(dlg&&dlg.name==IS.yolda.ad){dlg=null;busy=false;show('kon',0)}IS.etkin=null;IS.hedef=null;show('isSay',0);show('isOyun',0);
}
function isYoldaOdul(){
  const Y=IS.yolda,v=isVeri();v.yolda=(v.yolda||0)+1;
  const ekmek=Math.random()<.30;
  if(ekmek){S.inv.koyEkmek=(S.inv.koyEkmek||0)+1;snd.ok();toast('Teşekkür olarak bir somun taze köy ekmeği verdi!','k',4200)}
  else{const p=(6+Math.floor(Math.random()*10))*10;S.money+=p;snd.coin();toast(`Teşekkür etti, ${p} ₺ verdi.`,'k',3800)}
  save();Y.faz='bitti';Y.kaput.visible=false;IS.etkin=null;IS.hedef=null;show('isSay',0);show('isOyun',0);
}
function isYoldaKonus(){
  const Y=IS.yolda;if(!Y||!Y.on||Y.faz=='bitti')return;
  if(IS.etkin&&IS.etkin!='yolda')return isMesgul();
  if(Y.tip=='aku'){
    const yakin=cars.find(c=>c.eng&&Math.hypot(c.x-Y.x,c.z-Y.z)<6);
    if(!yakin){
      IS.etkin='yolda';Y.faz='aku';IS.hedef={x:Y.x,z:Y.z,y:Y.y+2,ad:'Takviye yapılacak araç',renk:'#2ee6c5'};
      talk(Y.ad,['Sağ olasın gardaş! Akü bitti, marş basmıyor.','Arabanı 6 metreden yakına çek, takviye kablosunu bağlayalım.']);
    }else{
      IS.etkin='yolda';Y.faz='calis';
      snd.tone(110,.6,.10,'sawtooth',170);snd.nz(.35,.10,900,1,.35);
      talk(Y.ad,['Tamam, araban yakın duruyor. Kabloyu tutturdum, marşa basıyorum...','Çalıştı! Allah razı olsun gardaş, yolda bırakmadın.'],isYoldaOdul);
    }
  }else if(Y.tip=='lastik'){
    talk(Y.ad,['Lastik yarıldı gardaş, yedek hazır ama bijonlar sıkı.','Bir el at, dört bijonu ritimle sıkalım.'],()=>{
      if(pl.car)leave(true);
      menK=performance.now();document.exitPointerLock?.();
      IS.etkin='yolda';mode='lastik';Y.faz='lastik';Y.bijon=0;Y.pos=.15;Y.yon=1;
      const u=IS.ui;show('isOyun',1);u.oyH.textContent='Lastik değiştirme';
      u.oyP.textContent='İşaret yeşildeyken '+tusAd('E')+' bas (0/4 bijon).';
      u.oyCb.style.display='';u.oyYs.style.left='36%';u.oyYs.style.width='28%';
      u.oyIl.style.display='';u.oyIi.style.width='0%';u.bAna.textContent='Sık ('+tusAd('E')+')';
    });
  }else{
    // En yakın köy
    const koy=places.filter(p=>!p.b&&Math.hypot(p.x-Y.x,p.z-Y.z)>400).sort((a,b)=>Math.hypot(a.x-Y.x,a.z-Y.z)-Math.hypot(b.x-Y.x,b.z-Y.z))[0]||places[0];
    const r=roadside(koy.x,koy.z,3,3.5),hx=isTemiz(r[0],r[1],.8)?r[0]:koy.x,hz=isTemiz(r[0],r[1],.8)?r[1]:koy.z;
    talk(Y.ad,[`Motor hararet yaptı, buradan yürünmez. Beni en yakın köye, ${koy.n}'e bırakabilir misin?`],()=>{
      IS.etkin='yolda';Y.faz='gotur';Y.hedef={x:hx,z:hz,ad:koy.n};Y.sur.visible=false;
      IS.hedef={x:hx,z:hz,y:groundT(hx,hz)+2.2,ad:koy.n+' (yolcu)',renk:'#2ee6c5'};
      toast(`${Y.ad} yanına geldi, ${koy.n}'e götür.`,'k',3800);
    });
  }
}
function isLastikTus(k){
  const Y=IS.yolda;if(!Y||mode!='lastik')return;
  if(k=='Escape'){isVazgec();return}
  if(k!='KeyE'&&k!='Space')return;
  if(Y.pos>=.34&&Y.pos<=.66){
    Y.bijon++;snd.tone(720+Y.bijon*110,.09,.08,'triangle');
    IS.ui.oyIi.style.width=(Y.bijon/4*100)+'%';
    IS.ui.oyP.textContent=`Tamam! (${Y.bijon}/4 bijon)`;
    if(Y.bijon>=4){
      mode=null;show('isOyun',0);menK=performance.now();lock();
      talk(Y.ad,['Eline sağlık gardaş, taş gibi sıktın.'],isYoldaOdul);
    }
  }else{
    snd.tone(170,.12,.07,'square');IS.ui.oyP.textContent=`Kaçırdın, yeşili bekle (${Y.bijon}/4 bijon).`;
  }
}
function isYoldaVazgec(){
  const Y=IS.yolda;if(!Y)return;
  if(mode=='lastik'){mode=null;menK=performance.now();lock()}
  if(Y.faz=='gotur'){Y.sur.visible=true}
  Y.faz='bekle';
}
function isYoldaKaldir(){
  const Y=IS.yolda;if(!Y)return;
  if(IS.etkin=='yolda'){IS.etkin=null;IS.hedef=null;show('isSay',0);show('isOyun',0);if(mode=='lastik')mode=null}
  Y.on=0;Y.g.visible=Y.sur.visible=false;Y.it.p.y=-999;IS.yoldaBek=360+Math.random()*240;
}

/* ========== 5. SÜRÜ GEÇİŞİ ========== */
function isSuruKur(){
  const koyun=[];for(let i=0;i<12;i++){const g=beast('koyun');g.visible=false;scene.add(g);koyun.push({g,ox:(i%4-1.5)*1.45,oz:Math.floor(i/4)*1.65-1.6,x:0,z:0,r:0})}
  const coban=person({m:'memis',dur:'degnek'});coban.visible=false;coban.an.reach=new V3(.35,1.72,-.25);scene.add(coban);
  {const dl=[];cy(dl,.014,1.4,0,.7,0,0x7a5a3a);const dm=mesh(dl);dm.position.set(.30,0,-.34);coban.add(dm)}
  const kangal=beast('kangal');kangal.visible=false;scene.add(kangal);
  IS.suru={on:0,koyun,coban,kangal,cx:0,cz:0,tx:0,tz:1,nx:1,nz:0,hw:3.5,u:-14,hizK:1,korna:0,sabir:0,selam:0};
  // Trafiği durduran ortak liste
  (window.TRDUR=window.TRDUR||[]).push((x,z,yaw,v)=>{
    const S2=IS.suru;if(!S2||!S2.on||S2.u>S2.hw+6||S2.u<-(S2.hw+10))return Infinity;
    const dx=S2.cx-x,dz=S2.cz-z,ileri=-dx*Math.sin(yaw)-dz*Math.cos(yaw),yan=dx*Math.cos(yaw)-dz*Math.sin(yaw);
    if(Math.abs(yan)<10&&ileri>0&&ileri<38)return ileri<14?0:Math.min(v||10,(ileri-12)*.4);
    return Infinity;
  });
}
function isSuruCikar(zor){
  const S2=IS.suru;if(!S2||S2.on)return false;
  const yaw=pl.car?pl.car.yaw:pl.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  let en=null,eb=1e9;
  const tx=pl.x+fx*(zor?35:95),tz=pl.z+fz*(zor?35:95);
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    const l=rGrid.get((Math.floor(tx/40)+i)*1000+Math.floor(tz/40)+j);if(!l)continue;
    for(const s of l){
      if(s[5]<2||s[5]>3)continue;
      const mx=(s[0]+s[2])/2,mz=(s[1]+s[3])/2;
      if(!zor&&(Math.hypot(mx-MEYDAN.x,mz-MEYDAN.z)<400||Math.hypot(mx+4804,mz+62)<300))continue;
      const D=Math.hypot(mx-pl.x,mz-pl.z);if(!zor&&(D<65||D>150))continue;
      const L=Math.hypot(s[2]-s[0],s[3]-s[1])||1;
      if(D<eb){eb=D;en=[mx,mz,(s[2]-s[0])/L,(s[3]-s[1])/L,s[4]]}
    }
  }
  if(!en&&zor){
    const r=roadside(pl.x,pl.z,3,0);en=[r[3],r[4],-Math.sin(r[5]||0),-Math.cos(r[5]||0),3.2];
  }
  if(!en)return false;
  const[cx,cz,ux,uz,hw]=en;
  Object.assign(S2,{on:1,cx,cz,tx:ux,tz:uz,nx:-uz,nz:ux,hw,u:-hw-8,hizK:1,korna:0,sabir:0,selam:0});
  for(const k of S2.koyun)k.g.visible=true;
  S2.coban.visible=S2.kangal.visible=true;
  snd.mee();
  return true;
}
function isSuruBit(){
  const S2=IS.suru;if(!S2)return;
  S2.on=0;for(const k of S2.koyun)k.g.visible=false;
  S2.coban.visible=S2.kangal.visible=false;
  IS.suruBek=210+Math.random()*150;
}
function isSuruTick(d,t){
  const S2=IS.suru;if(!S2)return;
  if(!S2.on){
    if(play&&!busy){const r=roadAt(pl.x,pl.z);if(r&&r[5]>=2&&r[5]<=3)IS.suruBek-=d;if(IS.suruBek<=0){IS.suruBek=45;isSuruCikar(false)}}
    return;
  }
  const D=Math.hypot(pl.x-S2.cx,pl.z-S2.cz);
  if(D>240||S2.u>S2.hw+18){isSuruBit();return}
  // Korna veya sabır
  if(D<46){
    if(KRN.b&&!S2.korna){
      S2.korna=1;S2.hizK=2.55;snd.mee(1.1);snd.bark();
      toast(['Çoban: "Acelen ne gardaş, iki dakka bekle geçsin hayvanlar!"','Çoban: "Kornayla koyun uçmaz, dur hele geçiyorlar!"','Çoban: "Yavaş gardaş, ürküttün sürüyü!"'][Math.random()*3|0],'n',4200);
    }else if(!S2.korna&&!S2.selam&&D<38&&(pl.car?Math.abs(pl.car.v):pl.sp)<2.5){
      S2.sabir+=d;
      if(S2.sabir>=10){S2.selam=1;S2.coban.an.rt=.62;snd.ok();toast('Çoban el salladı: "Sağ olasın gardaş, yolun açık olsun!"','k',4200)}
    }
  }
  const v=1.05*S2.hizK;S2.u+=v*d;
  const ry=Math.atan2(-S2.nx,-S2.nz);
  for(let i=0;i<S2.koyun.length;i++){
    const k=S2.koyun[i],uu=S2.u+k.oz+Math.sin(t*1.3+i)*.2,tt=k.ox+Math.sin(t*.9+i*2.1)*.25;
    const x=S2.cx+S2.nx*uu+S2.tx*tt,z=S2.cz+S2.nz*uu+S2.tz*tt,y=groundT(x,z);
    k.x=x;k.z=z;k.g.position.set(x,y,z);k.g.rotation.y=ry+Math.sin(t*2+i)*.08;
    k.g.an.v=v;k.g.an.graze=false;if(D<120)k.g.an.update(d);
    // Oyuncu arabası koyunlara çok yaklaşırsa frenlesin
    if(pl.car&&!pl.yolcu&&Math.hypot(pl.car.x-x,pl.car.z-z)<2.3&&Math.abs(pl.car.v)>1.5){pl.car.v*=.25;snd.mee(1.2)}
  }
  const cu=S2.u-3.6,cx=S2.cx+S2.nx*cu-S2.tx*1.2,cz=S2.cz+S2.nz*cu-S2.tz*1.2;
  S2.coban.position.set(cx,groundT(cx,cz),cz);S2.coban.rotation.y=ry;S2.coban.an.v=v;S2.coban.an.mode='gez';if(D<120)S2.coban.an.update(d);
  const ku=S2.u+2.8,kx=S2.cx+S2.nx*ku+S2.tx*2.4,kz=S2.cz+S2.nz*ku+S2.tz*2.4;
  S2.kangal.position.set(kx,groundT(kx,kz),kz);S2.kangal.rotation.y=ry;S2.kangal.an.v=v*1.15;S2.kangal.an.sit=false;if(D<120)S2.kangal.an.update(d);
}

/* ========== 6. AKÇAAĞIL KAPLICASI ========== */
function isKaplicaKur(){
  const K2=IS.kap;if(!K2)return;
  const x=K2.x,z=K2.z,y=K2.y=H(x,z);
  const g=new THREE.Group(),l=[];g.position.set(x,y,z);
  // Taş avlu
  bx(l,13.5,.12,11.5,0,.04,0,0x9e9788);
  // Taş havuz duvarları (6.4 x 4.4 m, ortası su)
  bx(l,6.8,.62,.42,-1.6,.34,-2.4,0x857d70);bx(l,6.8,.62,.42,-1.6,.34,2.4,0x857d70);
  bx(l,.42,.62,4.4,-4.8,.34,0,0x857d70);bx(l,.42,.62,2.8,1.6,.34,-.8,0x857d70);
  bx(l,6.4,.08,4.6,-1.6,.12,0,0x3a6e6a);
  // Havuz kenarı merdiveni
  bx(l,.7,.26,1.2,1.6,.16,1.4,0xa39b8c);bx(l,.45,.16,1.1,1.1,.18,1.4,0x7d8a84);
  // Ahşap soyunma kulübesi (4.2 x 2.8 m)
  bx(l,3.6,2.55,4.2,4.2,1.3,-1.2,0x8a5e39);
  for(let i=0;i<6;i++)bx(l,3.66,.05,4.26,4.2,.35+i*.38,-1.2,0x6e4a2b);
  bx(l,4.1,.12,4.7,4.2,2.75,-1.2,0x7d3b2c,0,0,.14);
  bx(l,.08,1.95,.95,2.38,1.02,-.6,0x4a2e1b);// kapı
  bx(l,1.8,.08,.44,4.2,.46,1.6,0x8a5a34);for(const s of[-.7,.7])bx(l,.08,.44,.38,4.2+s,.22,1.6,0x5a3c24);// bank
  g.add(mesh(l));
  // Mineral sıcak su yüzeyi
  const suM=new THREE.Mesh(new THREE.PlaneGeometry(6.0,4.3).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:0x368c87,transparent:true,opacity:.82}));
  suM.position.set(-1.6,.52,0);g.add(suM);
  // Buhar parçacıkları
  const bc=document.createElement('canvas');bc.width=bc.height=64;const bg=bc.getContext('2d'),gr=bg.createRadialGradient(32,32,4,32,32,30);
  gr.addColorStop(0,'rgba(245,250,252,.55)');gr.addColorStop(1,'rgba(245,250,252,0)');bg.fillStyle=gr;bg.fillRect(0,0,64,64);
  const bTex=new THREE.CanvasTexture(bc),bN=20,bPos=new Float32Array(bN*3),bDat=[];
  for(let i=0;i<bN;i++)bDat.push({x:-1.6+(hash(i,1)-.5)*5.2,z:(hash(i,2)-.5)*3.4,ph:hash(i,3)});
  const bGeo=new THREE.BufferGeometry();bGeo.userData.sk=1;bGeo.setAttribute('position',new THREE.BufferAttribute(bPos,3));
  const buhar=new THREE.Points(bGeo,new THREE.PointsMaterial({map:bTex,size:1.75,transparent:true,depthWrite:false,opacity:.52,color:0xf2f8fa}));
  buhar.renderOrder=4;g.add(buhar);
  // Tabela ve gece lambası
  const L=label('AKÇAAĞIL KAPLICASI','#fff','#6d3a22'),h=.62,tp2=new THREE.Mesh(new THREE.PlaneGeometry(h*L.r,h),new THREE.MeshLambertMaterial({map:L.t,side:THREE.DoubleSide}));
  tp2.position.set(1.2,2.45,4.6);g.add(tp2);
  const tl=[];for(const s of[-1,1])cy(tl,.045,2.5,1.2+s*h*L.r*.35,1.2,4.6,0x5a3c24);g.add(mesh(tl));
  const isik=lamba(0xffd699,0,18,1.4);isik.position.set(2,2.9,.5);g.add(isik);
  scene.add(g);dondur(g);
  // Çarpışma kutuları: kulübe ve arka havuz duvarları
  boxCollider(x+4.2,z-1.2,3.6,4.2,0,y-.3,3);
  boxCollider(x-1.6,z-2.4,6.8,.45,0,y-.3,.9);boxCollider(x-4.8,z,0.45,4.6,0,y-.3,.9);
  // İşletmeci NPC
  const nx=x+2.0,nz=z+2.9;
  const op=npc('Kaplıca İşletmecisi Hasan',nx,nz,0,{m:'huseyin',dur:'bag'},()=>[
    ['Hoş geldin gardaş. Akçaağıl\'ın suyu romatizmaya da yorgunluğa da birebirdir.'],()=>isKaplicaMenu()
  ],{y:groundT(nx,nz)});
  IS.kap={x,z,y,g,buhar,bDat,isik,op};
}
function isKaplicaMenu(){
  menu('Akçaağıl Kaplıcası',[
    {t:'50 ₺ ile girip dinlenirsin. 10 dakika boyunca koşma hızın %12 artar.'+(ODA?' (Online odada saat ilerlemez.)':' Saat 2 saat ilerler.')},
    {l:'Kaplıcaya gir (50 ₺)',cls:'ana',f:isKaplicaGir},
    {l:'Suyun hikâyesini dinle',f:()=>talk('Kaplıca İşletmecisi Hasan',['Bu su yerin altından kükürtlü gelir, kışın karın ortasında bile buharı tüter.','Eskiler harman sonu buraya inip iki saat yatarmış, çıkınca delikanlı gibi yürürlermiş.'],isKaplicaMenu)},
    {l:'Sonra gelirim'}
  ]);
}
function isKaplicaGir(){
  if(S.money<50){toast('50 ₺ lazım gardaş, cebinde yetmiyor.');return}
  S.money-=50;snd.coin();
  const v=isVeri();v.kap=(v.kap||0)+1;
  fade(()=>{
    snd.water();
    if(!ODA)S.t=(S.t+2)%24;
    IS.hizB=600;pl.hizK=1.12;save();
    toast('Şifa olsun! 10 dakika boyunca %12 daha hızlı koşarsın.'+(ODA?'':' İki saat geçti.'),'k',4600);
  });
}

/* ========== 7. BARAJIN YOLU, SÜRE DENEMESİ ========== */
function isParkurYolBul(){
  // Nuri Usta'dan Kılıçkaya Barajı yönüne gerçek yollar üstünden A* rota
  const nodes=[],nmap=new Map(),adj=[];
  const ekle=(x,z)=>{
    const gx=Math.round(x/4),gz=Math.round(z/4),k=gx*100000+gz;
    let id=nmap.get(k);
    if(id===undefined){id=nodes.length;nodes.push([x,z]);adj.push([]);nmap.set(k,id)}
    return id;
  };
  const kutu=(x,z)=>x>-2000&&x<14000&&z>-9500&&z<6800;
  for(const r of YOL.L){
    if(r.c>4||r.p.length<2)continue;
    if(!r.p.some(q=>kutu(q[0],q[1])))continue;
    const pen=r.c==4?1.35:1;
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<.1)continue;
      const u=ekle(a[0],a[1]),v=ekle(b[0],b[1]);if(u==v)continue;
      adj[u].push([v,d*pen,d]);adj[v].push([u,d*pen,d]);
    }
  }
  // 14 m içindeki kopuk uçları bağla (küçük kavşak boşlukları için)
  const bagla=(mes)=>{
    const cM=new Map();
    for(let i=0;i<nodes.length;i++){const[x,z]=nodes[i],k=Math.floor(x/mes)*10000+Math.floor(z/mes);(cM.get(k)||cM.set(k,[]).get(k)).push(i)}
    for(let i=0;i<nodes.length;i++){
      if(adj[i].length>1)continue;
      const[x,z]=nodes[i],ci=Math.floor(x/mes),cj=Math.floor(z/mes);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const j of cM.get((ci+a)*10000+(cj+b))||[]){
        if(j==i)continue;const d=Math.hypot(nodes[j][0]-x,nodes[j][1]-z);
        if(d<mes&&!adj[i].some(e=>e[0]==j)){adj[i].push([j,d*1.5,d]);adj[j].push([i,d*1.5,d])}
      }
    }
  };
  bagla(14);
  const enYakin=(tx,tz)=>{let b=-1,bd=1e9;for(let i=0;i<nodes.length;i++){const d=Math.hypot(nodes[i][0]-tx,nodes[i][1]-tz);if(d<bd){bd=d;b=i}}return b};
  const bas=enYakin(USTA.x,USTA.z),son=enYakin(4030,-7502);
  if(bas<0||son<0)return null;
  const ara=()=>{
    const g=new Float64Array(nodes.length).fill(1e18),prev=new Int32Array(nodes.length).fill(-1);
    const h=i=>Math.hypot(nodes[i][0]-nodes[son][0],nodes[i][1]-nodes[son][1]);
    g[bas]=0;const heap=[[h(bas),bas]],push=x=>{heap.push(x);let i=heap.length-1;while(i>0){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
    const pop=()=>{const t=heap[0],e=heap.pop();if(heap.length){heap[0]=e;let i=0;for(;;){let l=i*2+1,r=l+1,m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m==i)break;[heap[i],heap[m]]=[heap[m],heap[i]];i=m}}return t};
    let best=bas,bestH=h(bas),adim=0;
    while(heap.length&&adim++<90000){
      const[,u]=pop();if(u==son){best=son;break}
      const hu=h(u);if(hu<bestH){bestH=hu;best=u}
      for(const[v,w]of adj[u]){const ng=g[u]+w;if(ng<g[v]){g[v]=ng;prev[v]=u;push([ng+h(v),v])}}
    }
    const P=[];for(let u=best;u>=0;u=prev[u])P.push(nodes[u]);P.reverse();return P;
  };
  let P=ara();
  if(P.length<4||uzun(P)<600){bagla(32);P=ara()}
  if(P.length<4)return null;
  const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const top=L[L.length-1];if(top<600)return null;
  const sBas=Math.min(55,top*.05),sSon=Math.min(top-20,top>7800?6400:top-20);
  const ornek=s=>{let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m]<=s?a=m:b=m}const u=(s-L[a])/((L[b]-L[a])||1);return[lerp(P[a][0],P[b][0],u),lerp(P[a][1],P[b][1],u)]};
  const kapilar=[];
  for(let k=0;k<12;k++){
    const s=lerp(sBas,sSon,k/11),p=ornek(s),p2=ornek(Math.min(top,s+6)),p0=ornek(Math.max(0,s-6));
    const dx=p2[0]-p0[0],dz=p2[1]-p0[1],dl=Math.hypot(dx,dz)||1,tx=dx/dl,tz=dz/dl,rx=-tz,rz=tx;
    const rd=roadAt(p[0],p[1]),hw=clamp(rd?rd[4]:3.0,2.6,6.2);
    kapilar.push({x:p[0],z:p[1],y:groundT(p[0],p[1]),tx,tz,rx,rz,hw,i:k});
  }
  const km=(sSon-sBas)/1000;
  return{kapilar,km,bronz:km/60*3600,gumus:km/80*3600,altin:km/100*3600};
}
function isParkurKur(){
  const R=isParkurYolBul();if(!R)return;
  // Kapı bayrakları: her kapıda yolun iki yanında 2 bayrak
  const mAktif=new THREE.MeshLambertMaterial({color:0xff7a3c,side:THREE.DoubleSide});
  const mSon=new THREE.MeshLambertMaterial({color:0xffcf3f,side:THREE.DoubleSide});
  const mBek=new THREE.MeshLambertMaterial({color:0xe8edf2,side:THREE.DoubleSide});
  const bayrakG=new THREE.PlaneGeometry(1.15,.62);
  for(const k of R.kapilar){
    const grp2=new THREE.Group(),l=[],fl=[];
    for(const s of[-1,1]){
      let off=k.hw+1.0,fx=k.x+k.rx*s*off,fz=k.z+k.rz*s*off;
      if(insideB(fx,fz)||lakeAt(fx,fz)){off=k.hw+.35;fx=k.x+k.rx*s*off;fz=k.z+k.rz*s*off}
      const fy=groundT(fx,fz);
      cy(l,.04,3.8,fx,fy+1.9,fz,0xe8eaec);cy(l,.08,.12,fx,fy+3.82,fz,0xff7a3c);
      const b=new THREE.Mesh(bayrakG,k.i==11?mSon:k.i==0?mAktif:mBek);
      b.position.set(fx+k.rx*s*.58,fy+3.42,fz+k.rz*s*.58);
      b.rotation.y=Math.atan2(-k.tx,-k.tz)+Math.PI/2;
      grp2.add(b);fl.push(b);
    }
    grp2.add(mesh(l));grp2.visible=k.i==0;scene.add(grp2);dondur(grp2);k.g=grp2;k.fl=fl;
  }
  // Başlangıç panosu (Nuri Usta avlusunun girişinde, yoldan ve yapıdan temiz)
  const sp2=isBosYer(USTA.x+9.5,USTA.z+17.5,1.6),sy=groundT(sp2[0],sp2[1]);
  const sg=new THREE.Group(),sl=[];
  for(const s of[-.7,.7])cy(sl,.045,2.4,s,1.2,0,0x4a4f55);
  sg.add(mesh(sl));
  const L=label('BARAJIN YOLU','#fff','#b3391e'),h=.52,pm=new THREE.Mesh(new THREE.PlaneGeometry(h*L.r,h),new THREE.MeshLambertMaterial({map:L.t,side:THREE.DoubleSide}));
  pm.position.set(0,2.15,0);sg.add(pm);sg.position.set(sp2[0],sy,sp2[1]);sg.rotation.y=-.4;scene.add(sg);dondur(sg);
  it(new V3(sp2[0],sy+1.3,sp2[1]),'Barajın yolu · Süre denemesi',()=>isParkurMenu(),3.2);
  IS.parkur={...R,bx:sp2[0],bz:sp2[1],by:sy,mAktif,mSon,mBek,no:0,t:0,basladi:0,px:0,pz:0};
}
function isParkurMenu(){
  const P=IS.parkur;if(!P)return;
  if(IS.etkin=='parkur'){
    menu('Barajın yolu',[
      {t:`Deneme sürüyor: ${P.no}/12 kapı, ${isSn(P.t)}`},
      {l:'Süre denemesinden vazgeç',cls:'sil',f:()=>isVazgec()},
      {l:'Devam et',cls:'ana'}
    ]);return;
  }
  if(IS.etkin)return isMesgul();
  const v=isVeri(),rk=v.parkur?`Rekorun: ${isSn(v.parkur)} (${['','Bronz','Gümüş','Altın'][v.madalya||0]||'madalyasız'})`:'Henüz rekor yok.';
  menu('Barajın yolu · Süre denemesi',[
    {t:`${isVir(P.km)} km, 12 kapı. Bronz ${isSn(P.bronz)} · Gümüş ${isSn(P.gumus)} · Altın ${isSn(P.altin)}.`},
    {t:rk},
    {l:'Süre denemesini başlat',cls:'ana',f:isParkurBasla},
    {l:'Vazgeç'}
  ]);
}
function isParkurBasla(){
  const P=IS.parkur;if(!P||isMesgul())return;
  IS.etkin='parkur';P.no=0;P.t=0;P.basladi=0;P.px=pl.x;P.pz=pl.z;
  for(const k of P.kapilar){k.g.visible=true;for(const b of k.fl)b.material=k.i==0?P.mAktif:k.i==11?P.mSon:P.mBek}
  const k0=P.kapilar[0];
  IS.hedef={x:k0.x,z:k0.z,y:k0.y+3.2,ad:'Kapı 1/12',renk:'#ff7a3c'};
  toast('1. kapıdan geçince süre başlar!','k',3800);
}
function isParkurTemiz(){
  const P=IS.parkur;if(!P)return;
  for(const k of P.kapilar){k.g.visible=k.i==0;for(const b of k.fl)b.material=k.i==0?P.mAktif:k.i==11?P.mSon:P.mBek}
  P.no=0;P.t=0;P.basladi=0;
}
function isParkurTick(d){
  const P=IS.parkur;if(!P||IS.etkin!='parkur')return;
  if(P.basladi)P.t+=d;
  const k=P.kapilar[P.no];if(!k)return;
  // Yüksek hızda kapı atlanmasın diye önceki kareden şimdiki kareye doğru parçası uzaklığı
  const ax=P.px,az=P.pz,bx2=pl.x,bz2=pl.z,dx=bx2-ax,dz=bz2-az,u=clamp(((k.x-ax)*dx+(k.z-az)*dz)/(dx*dx+dz*dz||1),0,1);
  const dist=Math.hypot(k.x-ax-dx*u,k.z-az-dz*u);
  P.px=bx2;P.pz=bz2;
  if(dist<k.hw+4.5){
    if(P.no==0){P.basladi=1;P.t=0;snd.coin();toast('Süre başladı!','k',2000)}
    else snd.coin();
    k.g.visible=false;P.no++;
    if(P.no>=P.kapilar.length){
      const sure_=P.t,mad=sure_<=P.altin?3:sure_<=P.gumus?2:sure_<=P.bronz?1:0;
      const madAd=['','Bronz','Gümüş','Altın'][mad];
      const v=isVeri(),rek=!v.parkur||sure_<v.parkur;
      if(rek)v.parkur=sure_;
      const once=v.madalya||0;
      if(mad>once){const od=[0,150,300,500][mad];S.money+=od;v.madalya=mad;toast(`${madAd} madalya! +${od} ₺`,'k',4500)}
      snd.ok();save();
      isParkurTemiz();IS.etkin=null;IS.hedef=null;show('isSay',0);
      toast(`Barajın yolu bitti: ${isSn(sure_)}${mad?' · '+madAd:''}${rek?' · Yeni rekor!':''}`,'k',5200);
      return;
    }
    const nk=P.kapilar[P.no];
    for(const b of nk.fl)b.material=P.no==11?P.mSon:P.mAktif;
    IS.hedef={x:nk.x,z:nk.z,y:nk.y+3.2,ad:`Kapı ${P.no+1}/12`,renk:'#ff7a3c'};
  }
}

/* ========== HARİTA & MİNİ HARİTA İŞARETLERİ ========== */
function isHaritaKur(){
  HEK.push((g,X,Y,s,w,h)=>{
    if(mapSel)return;
    // Yakınlaştırınca küçük iş işaretleri
    if(s>.06){
      const ikon=(x,z,renk,harf,ad,minS=.14)=>{
        const px=X(x),py=Y(z);if(px<-16||py<-16||px>w+16||py>h+16)return;
        g.fillStyle=renk;g.strokeStyle='#fff';g.lineWidth=1.5;
        g.beginPath();g.arc(px,py,7.5,0,TAU);g.fill();g.stroke();
        g.fillStyle='#16202c';if(renk=='#2980b9'||renk=='#c45a3b')g.fillStyle='#fff';
        g.font='800 11px "Barlow Condensed"';g.textAlign='center';g.fillText(harf,px,py+4);
        if(ad&&s>minS)yaziG(g,ad,px,py-12,'#fff',14);
      };
      for(const p of IS.panolar)ikon(p.x,p.z,'#2ee6c5','İ','İş panosu',.12);
      for(const b of IS.balikN)ikon(b.x,b.z,'#2980b9','B','Balık',.16);
      if(IS.kap)ikon(IS.kap.x,IS.kap.z,'#c45a3b','K','Kaplıca',.09);
      if(IS.parkur)ikon(IS.parkur.bx,IS.parkur.bz,'#ff7a3c','P','Barajın yolu',.09);
    }
    // Etkin iş hedefi (her yakınlıkta, görev sarısından ayrı renk)
    const H2=IS.hedef;if(!H2)return;
    const px=X(H2.x),py=Y(H2.z),r=H2.renk||'#2ee6c5';
    if(px>18&&py>70&&px<w-18&&py<h-18){
      g.save();g.translate(px,py);
      g.fillStyle=r+'44';g.strokeStyle=r;g.lineWidth=2;g.beginPath();g.arc(0,0,15,0,TAU);g.fill();g.stroke();
      g.fillStyle=r;g.strokeStyle='#16202c';g.lineWidth=2.5;g.rotate(Math.PI/4);g.fillRect(-8,-8,16,16);g.strokeRect(-8,-8,16,16);
      g.restore();yaziG(g,H2.ad,px,py-22,r,16);
    }else{
      const cx=w/2,cy=h/2,dx=px-cx,dy=py-cy,k=Math.min((w/2-46)/Math.abs(dx||.01),(h/2-(dy<0?92:48))/Math.abs(dy||.01)),ex=cx+dx*k,ey=cy+dy*k;
      g.save();g.translate(ex,ey);g.save();g.rotate(Math.atan2(dy,dx));
      g.fillStyle=r;g.strokeStyle='#16202c';g.lineWidth=2.5;g.beginPath();g.moveTo(16,0);g.lineTo(-8,-11);g.lineTo(-4,0);g.lineTo(-8,11);g.closePath();g.fill();g.stroke();g.restore();
      yaziG(g,H2.ad+' '+uzakYaz(Math.hypot(H2.x-pl.x,H2.z-pl.z)),clamp(0,96-ex,w-96-ex),dy>0?-22:32,r,17);g.restore();
    }
  });
  MEK.push((g,s,yaw)=>{
    const H2=IS.hedef;if(!H2)return;
    const dx=(H2.x-pl.x)*s,dz=(H2.z-pl.z)*s,c=Math.cos(yaw),n=Math.sin(yaw);
    let x=dx*c-dz*n,y=dx*n+dz*c;const l=Math.hypot(x,y);if(l>146){x*=146/l;y*=146/l}
    g.setTransform(1,0,0,1,0,0);g.save();g.translate(168+x,168+y);g.rotate(Math.PI/4);
    g.fillStyle=H2.renk||'#2ee6c5';g.strokeStyle='#16202c';g.lineWidth=3;g.fillRect(-8,-8,16,16);g.strokeRect(-8,-8,16,16);
    g.restore();g.setTransform(1,0,0,1,0,0);
  });
}

/* ========== GİRDİ KANCA İŞLEVLERİ (game.js) ========== */
function isTus(k){
  if(mode=='balik'){isBalikTus(k);return true}
  if(mode=='lastik'){isLastikTus(k);return true}
  return false;
}
function isAracSec(){
  if(!KOY||!pl.car||pl.yolcu)return null;
  const c=pl.car;
  if(IS.etkin=='kurye'&&IS.kurye&&Math.abs(c.v)<2.2&&Math.hypot(c.x-IS.kurye.rx,c.z-IS.kurye.rz)<8.5)
    return{l:`Paketi teslim et (${IS.kurye.ad})`,f:isKuryeTeslim};
  if(IS.parkur&&(!IS.etkin||IS.etkin=='parkur')&&Math.hypot(c.x-IS.parkur.bx,c.z-IS.parkur.bz)<18)
    return{l:'Barajın yolu · Süre denemesi',f:isParkurMenu};
  return null;
}

/* ========== HER KARE GÜNCELLEME ========== */
function isTick(t){
  const d=IS.sonT0!==undefined?clamp(T0-IS.sonT0,.001,.05):(dt||1/60);IS.sonT0=T0;
  // Oyun günü sayacı (madımak 1 oyun günü sonra yeniden çıkar)
  if(IS.sonSaat!==null&&S.t!==IS.sonSaat){
    let dh=S.t-IS.sonSaat;if(dh<-12)dh+=24;
    if(dh>0&&dh<24){IS.gun+=dh/24;isVeri().gun=IS.gun}
    IS.sonSaat=S.t;
  }
  if((IS.madT-=d)<0){IS.madT=4;isMadYenile()}
  // Kaplıca koşu hızı etkisi (10 dk, +12%)
  if(IS.hizB>0){
    IS.hizB=Math.max(0,IS.hizB-d);pl.hizK=IS.hizB>0?1.12:1;
    const yz='Kaplıca +%12 · '+isDk(IS.hizB);
    if(yz!=IS.sonBuf){IS.sonBuf=yz;IS.ui.buf.textContent=yz}
    show('isBuf',play&&IS.hizB>0);
  }else{pl.hizK=1;if(IS.sonBuf){IS.sonBuf='';show('isBuf',0)}}
  // Kaplıca görünürlük ve buharı
  if(IS.kap&&IS.kap.g){
    const D=Math.hypot(cam.position.x-IS.kap.x,cam.position.z-IS.kap.z);
    IS.kap.g.visible=D<1100;
    IS.kap.isik.intensity=D<140&&U.night.value>.3?18:0;
    if(D<120){
      const pa=IS.kap.buhar.geometry.attributes.position,bd=IS.kap.bDat;
      for(let i=0;i<bd.length;i++){const q=bd[i],u=(t*.26+q.ph)%1;pa.setXYZ(i,q.x+Math.sin(t*1.1+i)*.25,0.55+u*2.1,q.z+Math.cos(t*.9+i)*.25)}
      pa.needsUpdate=true;
    }
  }
  // Balık tabelaları yakınlık görünürlüğü
  for(let i=0;i<IS.balikN.length;i++){const b=IS.balikN[i];if(b.g)b.g.visible=Math.hypot(cam.position.x-b.x,cam.position.z-b.z)<320}
  if(!play)return;
  // Kumanda B düğmesiyle mini oyundan çıkış
  if((mode=='balik'||mode=='lastik')&&PAD.on){
    const p=padBul(),b1=!!(p&&p.buttons[1]?.pressed);
    if(b1&&!IS.padB1)isVazgec();IS.padB1=b1;
  }else IS.padB1=0;
  // 1. Kurye takibi
  if(IS.etkin=='kurye'&&IS.kurye){
    const k=IS.kurye;
    // Işınlanma kontrolü (otobüs / eve dön)
    if(Math.hypot(pl.x-IS.sonPx,pl.z-IS.sonPz)>240){
      toast('Işınlanınca kurye işi iptal oldu.','n',3400);isVazgec(true);
    }else{
      IS.sonPx=pl.x;IS.sonPz=pl.z;
      if(!busy){
        k.kalan=Math.max(0,k.kalan-d);
        if(k.kalan<=0&&!k.bittiUyari){k.bittiUyari=1;k.bahsis=0;toast('Süre doldu, bahşiş gitti ama teslimat sürüyor.','n',3600)}
      }
      // Çarpışma kontrolü
      const v=pl.car&&!pl.yolcu?pl.car.v:0;
      if(IS.sonCar!==pl.car){IS.sonCar=pl.car;IS.sonV=v}
      else if(pl.car&&!pl.yolcu&&IS.carpisT<=0&&Math.abs(v-IS.sonV)>4.0){
        IS.carpisT=1.2;k.sars++;
        if(k.bahsis>0){k.bahsis=Math.max(0,k.bahsis-.08);toast('Çarptın! Malzeme sarsıldı, bahşiş azaldı.','k',2400)}
      }
      IS.sonV=v;if(IS.carpisT>0)IS.carpisT-=d;
      const H2=IS.kuryeHavuz;
      if(H2.g.visible&&Math.hypot(cam.position.x-k.rx,cam.position.z-k.rz)<80){
        H2.g.an.lookY=clamp(wrap(Math.atan2(-(pl.x-k.rx),-(pl.z-k.rz))-H2.g.rotation.y),-1,1);
        H2.g.an.update(d);
      }
    }
  }
  // 2. Balık mini oyunu
  if(mode=='balik')isBalikTick(d,t);
  // 4. Yolda kalanlar
  const Y=IS.yolda;
  if(Y){
    if(ODA&&ON.on&&(IS.yoldaW=(IS.yoldaW||0)-d)<=0){IS.yoldaW=.3;isYoldaAg()}
    if(!Y.on){
      if(pl.car&&!pl.yolcu&&Math.abs(pl.car.v)>4&&!IS.etkin&&!busy){
        IS.yoldaBek-=d;
        if(IS.yoldaBek<=0){if(!isYoldaCikar(false))IS.yoldaBek=35}
      }
    }else{
      const dy=Math.hypot(pl.x-Y.x,pl.z-Y.z);let bx_=pl.x,bz_=pl.z,by_=dy;// sürücü en yakın oyuncuya bakar
      if(ODA)for(const u of ON.p.values())if(u.y>-900){const D=Math.hypot(u.x-Y.x,u.z-Y.z);if(D<by_){by_=D;bx_=u.x;bz_=u.z}}
      Y.dort.visible=Math.floor(t*2.4)%2==0&&Y.faz!='bitti';
      if(Y.sur.visible&&dy<90){
        Y.sur.rotation.y=Math.atan2(-(bx_-Y.sur.position.x),-(bz_-Y.sur.position.z));
        Y.sur.an.talk=Y.faz=='bekle'&&Math.sin(t*3)>0;
        if(Y.faz=='bekle'){Y.sur.an.reach.set(.32+Math.sin(t*7)*.18,1.72+Math.cos(t*7)*.08,-.22);Y.sur.an.rt=.31}
        Y.sur.an.update(d);
      }
      if(mode=='lastik'){
        Y.pos+=Y.yon*d*1.15;if(Y.pos>=.96){Y.pos=.96;Y.yon=-1}else if(Y.pos<=.04){Y.pos=.04;Y.yon=1}
        IS.ui.oyIb.style.left=(Y.pos*100).toFixed(1)+'%';
      }
      if(Y.faz=='gotur'&&Y.hedef&&!busy){
        const dh=Math.hypot(pl.x-Y.hedef.x,pl.z-Y.hedef.z);
        if(dh<18||(dh<36&&(!pl.car||Math.abs(pl.car.v)<2.5))){
          Y.faz='teslim';
          talk(Y.ad,[`${Y.hedef.ad}'e getirdin, büyük iyilik ettin gardaş. Sağ olasın.`],()=>{const no=Y.no;isYoldaOdul();isYoldaKaldir();if(ODA){isYoldaSil(no);olay({e:'yks',no})}});
        }
      }else if(((Y.faz=='bekle'||Y.faz=='aku')&&dy>720)||(Y.faz=='bitti'&&by_>120))isYoldaKaldir();
    }
  }
  // 5. Sürü geçişi
  isSuruTick(d,t);
  // 7. Barajın yolu
  if(IS.etkin=='parkur')isParkurTick(d);
  // Mola menüsünde kumandayla da işten vazgeçilebilsin
  if(IS.etkin&&!$('men').classList.contains('hid')&&$('men').querySelector('h2').textContent=='Mola'&&!$('men').querySelector('.is-vaz')){
    const b=document.createElement('button');b.className='sil is-vaz';b.textContent='Etkin işten vazgeç';
    b.onclick=()=>{closeMenu();isVazgec()};$('men').querySelector('.d').children[0]?.after(b);
  }
  // Ekrandaki küçük sayaç ve hedef işareti
  isHudGuncelle();
}

function isHudGuncelle(){
  const u=IS.ui;if(!u)return;
  const goster=play&&!!IS.etkin&&mode!='balik'&&mode!='lastik'&&mode!='otobus'&&!busy;
  let b='',s='',renk='#2ee6c5';
  if(IS.etkin=='kurye'&&IS.kurye){
    const k=IS.kurye;b=`Kurye · ${k.mal} -> ${k.yer.n}`;
    s=k.kalan>0?`${isDk(k.kalan)} · Bahşiş %${Math.round(k.bahsis*100)}`:'Süre bitti · Bahşişsiz teslimat';
  }else if(IS.etkin=='parkur'&&IS.parkur){
    const P=IS.parkur;renk='#ff7a3c';b=`Barajın yolu · Kapı ${P.no+1}/12`;
    s=P.basladi?isSn(P.t):'1. kapıdan geçince başlar';
  }else if(IS.etkin=='yolda'&&IS.yolda){
    const Y=IS.yolda;b='Yolda kalan · '+Y.ad;
    s=Y.faz=='gotur'&&Y.hedef?Y.hedef.ad+' köyüne bırak':'Arabanı 6 m yakına çek, konuş';
  }
  show('isSay',goster&&!!b);
  if(goster&&b){
    const k=b+'|'+s+renk;
    if(k!=IS.sonSay){IS.sonSay=k;u.sayB.textContent=b;u.sayS.textContent=s;u.say.style.borderLeftColor=renk;u.sayB.style.color=renk}
  }
  // Ekrandaki hedef işareti (görev işaretinden ayrı renk)
  const H2=IS.hedef,el=u.isr;
  if(!H2||!play||mode||scope){el.style.display='none';return}
  IS._v.set(H2.x,H2.y,H2.z).project(cam);
  const arka=IS._v.z>1,w=innerWidth,h=innerHeight;
  let x=(IS._v.x*.5+.5)*w,y=(-IS._v.y*.5+.5)*h;
  if(arka){x=w-x;y=h*.8}
  x=clamp(x,42,w-42);y=clamp(y,120,h-(touch?230:120));
  const dist=Math.hypot(H2.x-pl.x,H2.z-pl.z);
  el.style.display=dist<2?'none':'';
  const r=H2.renk||'#2ee6c5';el.style.color=r;el.firstChild.style.background=r;
  el.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;
  el.lastChild.textContent=dist<1000?Math.round(dist)+' m':isVir(dist/1000)+' km';
}
