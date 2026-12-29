// Online trafik: yakındaki oyunculardan biri (odaya ilk giren) araçları yürütür, ötekiler onun araçlarını aynı yerde gösterir.
// Yürüten uzaklaşır, çıkar ya da sekmesini gizlerse görev sıradaki oyuncuya geçer; araçlar kaldıkları yerden sürer.
'use strict';
const TAG={ev:null,yolla:[],liste:null,u:null,kare:0,bek:0,ks:0,gecis:0,U:750,UZ:950};// ev: trafiği yürüten oyuncu, U ve UZ: birleşme ve ayrılma uzaklığı (m)
const tagSik=()=>performance.now()-TAG.kare<1000;
const tagUzak=(x,z)=>{let D=Math.hypot(x-pl.x,z-pl.z);for(const u of TAG.yolla)D=Math.min(D,Math.hypot(x-u.x,z-u.z));return D};// en yakın oyuncuya uzaklık
const tagKonuk=(x,z)=>{let D=1e9;for(const u of TAG.yolla)D=Math.min(D,Math.hypot(x-u.x,z-u.z));return D};
/* ---------- kim yürütecek ---------- */
function tagSec(){
  const n=performance.now(),A=[];TAG.yolla=[];if(ON.slot<0||!ON.p.size){TAG.ev=ON.id;return}
  for(const u of ON.p.values())if(u.te&&n-u.son<2500&&u.y>-900)A.push(u);// eski sürümle girene ve sekmesi gizli olana trafik emanet edilmez
  // birbirine yakın oyuncular bir küme olur, uzaktakiler kendi trafiğini yürütür
  const K=[],S=[{x:pl.x,z:pl.z,te:TAG.ev}];while(S.length){const a=S.pop();for(let i=A.length-1;i>=0;i--){const u=A[i];if(Math.hypot(u.x-a.x,u.z-a.z)<(u.te==a.te?TAG.UZ:TAG.U)){A.splice(i,1);K.push(u);S.push(u)}}}
  if(!K.length){TAG.ev=ON.id;return}
  const ben={id:ON.id,j:ON.j,te:TAG.ev},H=[ben,...K],Y=H.filter(q=>q.te==q.id),e=(Y.length?Y:n<TAG.bek?K:H).reduce((a,b)=>b.j<a.j?b:a);
  if(e==ben)TAG.ev=ON.id;
  else if(TAG.ev!=e.id){TAG.ev=e.id;TAG.liste=null;TAG.gecis=n+1800;if(traf.length)olay({e:'tdv',a:traf.filter(c=>c.on).map(c=>[c.c,c.k,yuv(c.s,1),yuv(c.v,1)])},e)}// gördüğüm araçları devrederim, yok olmasınlar
  if(TAG.ev==ON.id)TAG.yolla=K}
function tagTick(d){// her kare, trafikten önce; true: araçları başkası yürütüyor
  if(!ODA||!ON.on)return false;const n=performance.now();if(TAG.kare&&n-TAG.kare>2000&&ON.p.size){TAG.ev='-';TAG.bek=n+1200;TAG.ks=0}TAG.kare=n;
  if((TAG.ks-=d)<=0){TAG.ks=.25;tagSec()}
  const L=TAG.liste;return TAG.ev!=ON.id&&!!L&&L.id==TAG.ev&&n-L.al<3000}
/* ---------- yürüten: araç listesi ---------- */
function tagListe(en){// konuklara en yakın araçlar; sondaki sıfırlar yazılmaz
  return traf.filter(c=>c.on).map(c=>[tagKonuk(c.x,c.z),c]).sort((a,b)=>a[0]-b[0]).slice(0,en).map(([,c])=>{const r=[c.c,c.k,yuv(c.s),yuv(c.v),yuv(c.ken||0),yuv(c.ox||0),yuv(c.oz||0),yuv(c.or||0),yuv(Math.max(0,c.kaza||0),1)];while(r.length>4&&!r[r.length-1])r.pop();return r})}
function tagDurum(s,sunucu){// kendi bildirimime eklenir
  s.te=tagSik()?TAG.ev||'-':'';const S2=typeof IS=='undefined'?null:IS.suru;if(S2&&S2.on)s.su=[yuv(S2.cx,1),yuv(S2.cz,1)];
  if(s.te!=ON.id||!TAG.yolla.length||!sunucu&&ON.ag%2)return s;
  s.tr=tagListe(48);if(sunucu){const top=JSON.stringify(s).length;if(top>1550){let y=top;while(y>1550&&s.tr.length)y-=JSON.stringify(s.tr.pop()).length+1}}return s}// sunucu en çok 1600 harf saklar
function tagAl(u,s){// karşıdan gelen bildirim
  u.te=s.te;u.su=Array.isArray(s.su)?s.su:null;if(!Array.isArray(s.tr)||s.te!=u.id||TAG.ev!=u.id)return;
  const M=new Map();for(const r of s.tr)if(Array.isArray(r)&&r.length>3&&r.every(isFinite)&&chains[r[0]]&&r[1]>=0&&r[1]<chains[r[0]].n)M.set(r[0]+':'+r[1],r);
  TAG.liste={id:u.id,u,t:s.t,al:performance.now(),M}}
function tagDevir(u,a){// yanıma gelen oyuncunun araçları: onun çevresindekilerde onun gördüğü geçerli
  if(!Array.isArray(a)||TAG.ev!=ON.id)return;
  for(const r of a.slice(0,60)){if(!Array.isArray(r)||r.length!=4||!r.every(isFinite)||!chains[r[0]]||!(r[1]>=0&&r[1]<chains[r[0]].n))continue;const[c,k,s,v]=r,ch=chains[c],q=traf.find(q=>q.c==c&&q.k==k);
    trYer(ch,s,TR.q0);const x=TR.q0.x,z=TR.q0.z,D=Math.hypot(x-u.x,z-u.z);if(D>880||D>Math.hypot(x-pl.x,z-pl.z))continue;
    if(traf.some(o=>o!=q&&Math.hypot(o.x-x,o.z-z)<9))continue;if(q){q.s=s;q.v=v;q.x=x;q.z=z}else if(traf.length<48)trEkle(c,k,s,v)}}
/* ---------- izleyen: araçları yürütenin söylediği yere götür ---------- */
function tagIzle(d,lim){
  const L=TAG.liste,u=L.u,n=performance.now(),yas=clamp((n-(L.t+(u.off||0)))/1000+(u.acik?.02:.05),0,3),gecis=n<TAG.gecis;
  if(L.sr!==L.al){L.sr=L.al;// yeni liste: bana ve gördüğüm oyunculara en yakınlar gösterilir
    const A=[],Y=[...ON.p.values()].filter(o=>o.y>-900&&Math.hypot(o.x-pl.x,o.z-pl.z)<450);for(const[id,r]of L.M){trYer(chains[r[0]],r[2],TR.q0);let D=Math.hypot(TR.q0.x-pl.x,TR.q0.z-pl.z);for(const o of Y)D=Math.min(D,Math.hypot(TR.q0.x-o.x,TR.q0.z-o.z)+20);A.push([D,id,r])}A.sort((a,b)=>a[0]-b[0]);L.sira=new Map(A.map((a,i)=>[a[1],i]));
    for(let i=traf.length-1;i>=0;i--){const c=traf[i],y=L.sira.get(c.c+':'+c.k);if(y===undefined?!gecis:y>lim+4)trSil(i)}
    const var_=new Set(traf.map(c=>c.c+':'+c.k));for(let i=0;i<A.length&&i<lim;i++){const[D,id,r]=A[i];if(D<960&&!var_.has(id))trEkle(r[0],r[1],r[2]+r[3]*yas,r[3])}}
  for(let i=0;i<traf.length;i++){
    const c=traf[i],ch=c.ch,r=L.M.get(c.c+':'+c.k),P=trPer(ch);trafKaza(c,d);let ns=c.s+c.v*d;
    if(r){let e=r[2]+r[3]*yas-c.s;if(!ch.tek){e%=P;if(e>P/2)e-=P;if(e<-P/2)e+=P}
      if(Math.abs(e)>25){ns=c.s+e;c.v=r[3]}else{c.v=damp(c.v,r[3],9,d);ns=c.s+Math.max(-.8*d,c.v*d+(e-c.v*d)*(1-Math.exp(-d*4)))}
      c.ken=damp(c.ken,r[4]||0,5,d);
      if(T0-(c.vt??-9)>.7){c.kx=c.kz=c.kw=0;c.ox=damp(c.ox||0,r[5]||0,8,d);c.oz=damp(c.oz||0,r[6]||0,8,d);c.or=damp(c.or||0,r[7]||0,8,d);c.kaza=r[8]||0}}// az önce ben çarptıysam önce kendi savrulmam görünür
    c.s=ch.tek?clamp(ns,0,ch.len-.5):((ns%P)+P)%P;trYer(ch,c.s,TR.qn,c.ken);trCiz(c,d)}}
// öteki oyuncunun önündeki sürü de aracı durdurur
(window.TRDUR=window.TRDUR||[]).push((x,z,yaw,v)=>{if(!ODA)return Infinity;let en=Infinity;for(const u of TAG.yolla){if(!u.su)continue;const dx=u.su[0]-x,dz=u.su[1]-z,f=-dx*Math.sin(yaw)-dz*Math.cos(yaw),y=dx*Math.cos(yaw)-dz*Math.sin(yaw);if(Math.abs(y)<10&&f>0&&f<38)en=Math.min(en,f<14?0:Math.min(v||10,(f-12)*.4))}return en});
