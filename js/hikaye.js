// Hikâyeli online: görevler odadaki herkesin ortağıdır, kim yaparsa herkes için sayılır. İlerleme sunucuda durur.
// Belge yalnızca ileri gider (bkz. oda.php hk_bir); aynı anda iki kişi bir şey yapsa da biri öbürünü ezmez.
'use strict';
const HK={on:false,d:null,s:'',gon:false,t:0,yer:null};
const HKF=['ant','tv','dem','cay','yem','hat','memis','kuzu','hasat','ekmek','halay'],SUB=1<<11,YEMB=1<<12,EKB=1<<13;
const HKS={ant:'çanağı ayarladı',dem:'çayı demledi',yem:'tavukları yemledi',hat:'yumurtaları Hatice Teyze\'ye verdi',memis:'Memiş\'le konuştu',kuzu:'kuzuları teslim etti',hasat:'balyaları indirdi',ekmek:'ekmeği sofraya koydu',halay:'halay başı oldu'};
const hkBos=()=>({q:0,f:0,eg:0,la:[[0,''],[0,''],[0,'']],ba:[],se:[]});
const gorevde=()=>KOY&&(!ODA||HK.on);// ekranda görev var mı
function hkTemiz(h){const t=hkBos(),n=(v,e)=>Number.isInteger(v)?clamp(v,0,e):0;if(!h||typeof h!='object')return t;t.q=n(h.q,23);t.f=n(h.f,16383);t.eg=n(h.eg,31);if(Array.isArray(h.la))for(let i=0;i<3;i++){const l=h.la[i];if(Array.isArray(l))t.la[i]=[n(l[0],2),/^[a-z0-9]{8}$/.test(l[1])?l[1]:'']}const z=(a,e)=>Array.isArray(a)?[...new Set(a.filter(v=>Number.isInteger(v)&&v>=0&&v<=e))]:[];t.ba=z(h.ba,5);t.se=z(h.se,199).sort((a,b)=>a-b);return t}
function hkBir(a,b){const A=a.ba.join(''),B=b.ba.join('');return{q:Math.max(a.q,b.q),f:a.f|b.f,eg:a.eg|b.eg,la:a.la.map((x,i)=>{const y=b.la[i];return x[0]!=y[0]?(x[0]>y[0]?x:y):x[1]==''||y[1]!=''&&y[1]<x[1]?y:x}),ba:b.ba.length>a.ba.length||b.ba.length==a.ba.length&&B<A?b.ba:a.ba,se:[...new Set([...a.se,...b.se])].sort((x,y)=>x-y)}}
/* ---------- bu tarayıcıdaki kopya: kendi paran ve yedek ilerleme ---------- */
const hkOku=()=>{try{return JSON.parse(localStorage.getItem('yenikoy-hk')||'{}')||{}}catch(e){return{}}};
function hkSakla(){if(!HK.on||noSave)return;try{const a=hkOku();a[ODA]={z:Date.now(),d:HK.d,para:S.money,ben:{san:S.f.san,odun:S.f.odun,sut:S.f.sut,kod:S.f.kod,yev:S.f.yev},inv:S.inv.kete?{kete:1}:{}};const k=Object.keys(a).sort((x,y)=>a[y].z-a[x].z);for(const x of k.slice(8))delete a[x];localStorage.setItem('yenikoy-hk',JSON.stringify(a))}catch(e){}}
/* ---------- açılış ---------- */
async function hkYukle(){// dünya kurulmadan önce: oda hikâyeli mi, nerede kalmış
  if(!ODA)return;const y=hkOku()[ODA];let c=null;for(let i=0;i<3&&!c;i++)try{c=await onSor({o:ODA,k:'bak'})}catch(e){await new Promise(r=>setTimeout(r,700))}
  let d=c&&c.tur?hkTemiz(c.hk):null;
  if(!d&&y&&(!c||!(c.p||[]).length)){d=hkTemiz(y.d);if(c)try{const r=await onSor({o:ODA,k:'ac'});if(!r.tamam)d=null}catch(e){}}// sunucudaki silinmişse buradaki yedekten sürdür
  if(!d)return;HK.on=true;HK.d=y?hkBir(d,hkTemiz(y.d)):d;HK.s=JSON.stringify(HK.d);HK.gon=true;const m=HK.d,b=i=>m.f>>i&1;
  Object.assign(S,{q:m.q,t:9.8,money:y&&isFinite(y.para)?y.para:500,eggs:0,lambs:0,bales:0,seen:[],inv:{...(y&&y.inv)},f:{...(y&&y.ben)}});HKF.forEach((k,i)=>{if(b(i))S.f[k]=1});hkCanta(m);
  if(y)for(const[k,o,p]of[['kuzu','kod',300],['hasat','yev',400]])if(S.f[k]&&!S.f[o]){S.f[o]=1;S.money+=p;HK.pay=(HK.pay||0)+p}}// sen yokken bitirilen işin payı
function hkCanta(m){// su, yem ve ekmek ortak: alan çıkıp gitse de görev takılmaz
  S.inv.su=m.f&SUB&&!S.f.dem?1:0;S.inv.yem=m.f&YEMB&&!S.f.yem?1:0;S.inv.ekmek=m.f&EKB&&!S.f.ekmek?1:0}
function hkKur(){// dünya kurulduktan sonra yarım kalan görevi yerleştir
  if(!HK.on)return;HK.yer=places.map(p=>p.n);const m=HK.d;hkUygula(hkBos(),m,null,true);if(m.q==7)house.fire.visible=true;S.q=m.q}
/* ---------- eşitleme ---------- */
function hkBak(){// dünyanın şu anki hâlinden belge
  let f=0;HKF.forEach((k,i)=>{if(S.f[k])f|=1<<i});if(S.inv.su)f|=SUB;if(S.inv.yem)f|=YEMB;if(S.inv.ekmek)f|=EKB;let eg=0;eggs.forEach((e,i)=>{if(!e.visible)eg|=1<<i});
  const ba=[...HK.d.ba];bales.forEach((b,i)=>{if(b.up&&!ba.includes(i))ba.push(i)});
  return{q:S.q,f,eg,la:lambs.map(l=>l.home?[2,'']:l.fol?[1,l.sah||'']:[0,'']),ba,se:S.seen.map(n=>HK.yer.indexOf(n)).filter(i=>i>=0).sort((a,b)=>a-b)}}
function hkTick(d){if(!HK.on||(HK.t-=d)>0)return;HK.t=.2;const m=hkBir(HK.d,hkBak()),s=JSON.stringify(m);if(s==HK.s)return;HK.d=m;HK.s=s;HK.gon=true;olay({e:'hk',d:m});ON.uyan&&ON.uyan();hkSakla()}
function hkAl(h,u){if(!HK.on||!h)return;const g=hkTemiz(h),m=hkBir(HK.d,g),s=JSON.stringify(m);if(!u&&s==JSON.stringify(g))HK.gon=false;if(s==HK.s)return;const o=HK.d;HK.d=m;HK.s=s;hkUygula(o,m,u);hkSakla()}
function hkUygula(o,m,u,ilk){// başkasının yaptığını bu dünyaya işle
  const yeni=m.f&~o.f,ne=[];HKF.forEach((k,i)=>{if(!(yeni>>i&1))return;const vardi=S.f[k];S.f[k]=1;if(vardi&&!ilk)return;if(HKS[k])ne.push(HKS[k]);
    if(k=='ant'){house.dish.rotation.y=-174*Math.PI/180;if(mode=='ant')mode=null}
    if(k=='dem'&&!S.f.cay)house.glasses.visible=true;
    if(k=='yem'){layEggs();if(!ilk)snd.cluck()}
    if(k=='memis'){dog.follow=true}
    if(k=='kuzu'){lambs.forEach(l=>{l.fol=false;l.home=true});if(!ilk)odul('kod',300,'Memiş sana da 300 ₺ verdi.')}
    if(k=='hasat'){bales.forEach((b,i)=>{b.up=true;stack(i)});if(!ilk)odul('yev',400,'Samanlık doldu, sana da 400 ₺ yevmiye.')}});
  if(yeni&SUB&&!S.f.dem)ne.push('çeşmeden su getirdi');if(yeni&YEMB&&!S.f.yem)ne.push('tavuk yemini aldı');if(yeni&EKB&&!S.f.ekmek)ne.push('fırından ekmeği aldı');if(yeni)hkCanta(m);
  const eg=m.eg&~o.eg;if(eg){layEggs();eggs.forEach((e,i)=>{if(eg>>i&1&&e.visible){e.visible=false;if(!ilk)snd.coin()}})}if(eggs.length)S.eggs=Math.max(S.q>11?5:0,eggs.filter(e=>!e.visible).length);
  m.la.forEach(([k,id],i)=>{const l=lambs[i];if(!l||k<=(l.home?2:l.fol?1:0)&&!(k==1&&l.sah!=id))return;if(k==2){l.fol=false;l.home=true}else{if(!l.fol)ne.push('bir kuzu buldu');l.fol=true;l.sah=id}});S.lambs=lambs.filter(l=>l.fol||l.home).length;
  if(!S.f.hasat)m.ba.forEach((b,i)=>{if(!bales[b].up){balyaYukle(bales[b],i);if(!ilk)ne.push('balya yükledi')}});S.bales=Math.max(S.bales,m.ba.length);
  for(const i of m.se){const n=HK.yer[i];if(n&&!S.seen.includes(n))S.seen.push(n)}
  if(ilk)return;if(u&&ne.length)toast(u.ad+' '+ne[ne.length-1]+'.','n',2800);
  if(m.q>S.q){const e=Q[S.q][0];S.q=m.q;if(Q[S.q][0]!=e){toast(e+': tamam','',3200);snd.ok()}else snd.coin()}}
const kuzuPesi=l=>{// kuzu kimin peşinde; o oyuncu çıktıysa odadaki en eskinin
  if(!HK.on||l.sah==ON.id)return pl;const u=ON.p.get(l.sah);if(u&&u.y>-900)return u;return sahip()?pl:[...ON.p.values()].filter(u=>u.y>-900).sort((a,b)=>a.j-b.j)[0]||pl};
function odul(k,para,yazi){if(S.f[k])return;S.f[k]=1;S.money+=para;snd.coin();toast(yazi)}// ödül herkese bir kez
function balyaYukle(b,i){b.up=true;tr.g.add(b.g);b.g.position.set(0,.9+(i/3|0)*1.15,1.35+(i%3)*1.1);b.g.rotation.set(0,0,0)}
/* ---------- traktör bir yere sıkıştıysa ---------- */
const traktorUzak=()=>{const c=cars[1];return S.q>=16&&S.q<=18&&c&&!c.uz&&pl.car!=c&&Math.hypot(c.x-25,c.z+18.5)>40};
function traktorGetir(){const c=cars[1];if(c.uz||pl.car==c)return;c.x=25;c.z=-18.5;c.yaw=1.1;c.v=c.kx=c.kz=c.kw=0;tr.x=c.x+Math.sin(c.yaw)*1.6;tr.z=c.z+Math.cos(c.yaw)*1.6;tr.yaw=c.yaw;place(c,0);if(ODA){c.itB=T0;c.ts=saat()}toast('Traktör evin yanında.')}
