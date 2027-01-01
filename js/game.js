// Oyun: oyuncu, etkileşim, görevler, ses, arayüz
'use strict';
const S={q:0,f:{},t:9.8,winter:false,money:500,inv:{},seen:[],eggs:0,lambs:0,bales:0,v:1};
// adres sonunda ?oda=KOD varsa online ve görevsiz oyun; hikâye kaydına dokunmaz
const ODA=(new URLSearchParams(location.search).get('oda')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);
if(ODA||!KOY)Object.assign(S,{q:23,t:10,money:5000,eggs:5,lambs:3,bales:6,f:{ant:1,tv:1,dem:1,cay:1,yem:1,hat:1,memis:1,kuzu:1,hasat:1,ekmek:1,halay:1}});
if(!ODA)try{const o=JSON.parse(localStorage.getItem(KAYIT)||'null');if(o&&o.v==1)Object.assign(S,o)}catch(e){}
if(!ODA&&!KOY)try{const k=JSON.parse(localStorage.getItem('yenikoy1')||'null');if(k&&k.v==1&&Number.isFinite(k.money))S.money=k.money}catch(e){}
const opt={ses:.7,fare:1,g:-1,ar:0,ad:'',oda:''};try{Object.assign(opt,JSON.parse(localStorage.getItem('yenikoy-ayar')||'{}'))}catch(e){}
if(!GELDI&&ARB[opt.ar]?.sakli)opt.ar=ARB[opt.arE]&&!ARB[opt.arE].sakli?opt.arE:0;// saklı araba yalnız şehir değişirken kalır
const YER_K='yenikoy-yer',YER_GUN=14*86400000;
function yerim(){// son kalınan yer: tek kişilik ve oda için ortak kayıt
  if(!play||mode=='otobus'||busy)return null;
  const sc=surdugum(),ai=sc?cars.indexOf(sc):-1,a=ai>=0&&ai<4?ai:-1,r=v=>+v.toFixed(2),r3=v=>+v.toFixed(3);
  let p;
  if(a>=0)p=[r(sc.x),r(sc.y),r(sc.z),r3(sc.yaw)];
  else if(pl.car&&pl.yolcu){const q=free(pl.x,pl.z,1.2);p=[r(q[0]),r(groundT(q[0],q[1],pl.y)),r(q[1]),r3(pl.yaw)]}
  else p=[r(pl.x),r(pl.y),r(pl.z),r3(pl.yaw)];
  const k=a>=0?sc:cars[0]&&!cars[0].koyde?cars[0]:null;
  const c=k?k.T?[r(k.x),r(k.y),r(k.z),r3(k.yaw),r3(k.T.yaw)]:[r(k.x),r(k.y),r(k.z),r3(k.yaw)]:null;
  // odada öteki araçlar da bırakıldığı yerde kalsın: yerinden oynamış olanlar damgasıyla yazılır
  const o=ODA?cars.slice(0,4).map((q,i)=>q!=k&&!q.koyde&&!q.uz&&q.ts?[i,r(q.x),r(q.y),r(q.z),r3(q.yaw),r3(q.T?q.T.yaw:0),r3(q.ts)]:null).filter(Boolean):[];
  return{p,a,c,o,t:r3(S.t),z:Date.now()}}
// tüneldeyken üstteki göl ve dere sayılmaz
function tunIc(x,z,y){return !KOY&&!!window.OTOYOL&&OTOYOL.hazir&&OTOYOL.tunelKot(x,z,y)!==null}
function yayaEngel(x,y,z){
  if(insideB(x,z,y+.5))return true;
  const lk=!tunIc(x,z,y)&&lakeAt(x,z);if(lk&&groundP(x,z,y)<lk-.5)return true;
  for(const k of cars)if(!k.koyde){const dx=x-k.x,dz=z-k.z,cs=Math.cos(k.yaw),sn=Math.sin(k.yaw);if(Math.abs(dx*cs-dz*sn)<k.Wd/2+.25&&Math.abs(dx*sn+dz*cs)<k.L/2+.2)return true}
  return false}
function aracEngel(c,x,z,yaw,ry){
  if(insideB(x,z,ry+.5))return true;
  const lk=!tunIc(x,z,ry)&&lakeAt(x,z);if(lk&&groundT(x,z,ry)<lk-.5)return true;
  const g={x,z,yaw,w:c.Wd/2+.25,l:c.L/2+.3};
  for(const o of cars)if(o!=c&&!o.koyde&&kutuKes(g,kutu(o)))return true;
  return false}
function yerKoy(y,odaMi){// kayıtlı yere koy; engelse en yakın boş yere, yoksa false
  if(!y||!Array.isArray(y.p)||y.p.length<3||!isFinite(y.p[0]+y.p[1]+y.p[2]))return false;
  if(y.p[0]<X0+40||y.p[0]>X1-40||y.p[2]<Z0+40||y.p[2]>Z1-40)return false;
  if(pl.car)leave(true);
  const ai=Number.isInteger(y.a)&&y.a>=0&&y.a<4&&cars[y.a]?y.a:-1;
  if(Array.isArray(y.c)&&y.c.length>=4&&isFinite(y.c[0]+y.c[1]+y.c[2]+y.c[3])){
    const c=ai>=0?cars[ai]:cars[0];
    if(c&&!(odaMi&&c.uz)){
      let cx=y.c[0],cy=y.c[1],cz=y.c[2],cw=y.c[3];
      if(aracEngel(c,cx,cz,cw,cy)){const b=bosYer(c,cx,cz,cw);if(!b){if(ai>=0)return false;cx=NaN}else{[cx,cz,cw]=b;cy=NaN}}
      if(isFinite(cx)){aracKoy(c,[cx,cz,cw],cy);if(c.T&&isFinite(y.c[4])){c.T.yaw=y.c[4];place(c,0)}if(ai>=0){enter(c);pl.x=c.x;pl.z=c.z;pl.y=c.y;return true}}}}
  if(odaMi&&Array.isArray(y.o))for(const[i,x,h,z,w,tw,ts]of y.o){const c=cars[i];if(!c||c.uz||c==pl.car||!isFinite(x+h+z+w+ts)||c.ts>ts)continue;aracKoy(c,[x,z,w],h);if(c.T){c.T.yaw=tw;place(c,0)}c.ts=ts}
  let px=y.p[0],py=y.p[1],pz=y.p[2],pw=isFinite(y.p[3])?y.p[3]:0;
  if(yayaEngel(px,py,pz)){const q=free(px,pz,1.2);if(yayaEngel(q[0],py,q[1]))return false;px=q[0];pz=q[1]}
  pl.x=px;pl.z=pz;pl.y=groundP(px,pz,py);pl.yaw=pw;pl.vy=0;pl.yuz=false;pl.der=0;pl.sit=null;
  me.position.set(pl.x,pl.y,pl.z);me.rotation.set(0,pl.yaw,0);updTrees(pl.x,pl.z,1);return true}
const odaYerAnahtar=()=>ODA+':'+BID;
function odaYerOku(){try{const a=JSON.parse(localStorage.getItem(YER_K)||'{}')||{},n=Date.now();for(const k in a)if(!a[k]||n-(a[k].z||0)>YER_GUN)delete a[k];return a}catch(e){return{}}}
function odaYerAl(){if(!ODA)return null;const y=odaYerOku()[odaYerAnahtar()];return y&&Array.isArray(y.p)?y:null}
function odaYerYaz(){if(!ODA||!play||noSave)return;const y=yerim();if(!y)return;arabamBurada();try{const a=odaYerOku();a[odaYerAnahtar()]=y;const ks=Object.keys(a).sort((x,b)=>(a[b].z||0)-(a[x].z||0));for(const k of ks.slice(8))delete a[k];localStorage.setItem(YER_K,JSON.stringify(a))}catch(e){}}
const save=()=>{try{if(!ODA&&!noSave&&play){S.p=[pl.x,pl.y,pl.z];const y=yerim();if(y)S.y=y;if(!KOY&&cars.length)S.koyde=cars.map((c,i)=>c.koyde?i:-1).filter(i=>i>=0);localStorage.setItem(KAYIT,JSON.stringify(S));arabamBurada();localStorage.setItem('yenikoy-son',BID);if(!KOY){const r=localStorage.getItem('yenikoy1');if(r){const k=JSON.parse(r);if(k&&k.v==1){k.money=S.money;localStorage.setItem('yenikoy1',JSON.stringify(k))}}}}if(ODA){hkSakla();odaYerYaz()}localStorage.setItem('yenikoy-ayar',JSON.stringify(opt))}catch(e){}};
const K={},pl={x:0,y:0,z:-9,vy:0,yaw:0,pitch:-.03,ph:0,sp:0,gr:true,first:false,car:null,sit:null};
let play=false,busy=false,me,cars=[],tr,npcs=[],anim=[],touch=matchMedia('(pointer:coarse)').matches,mode=null,dt=0,T0=0,places=[],timeScale=1/50;

/* ---------- ses (bkz. js/ses.js) ---------- */

/* ---------- arayüz ---------- */
const show=(i,v)=>$(i).classList.toggle('hid',!v);
function toast(t,c='n',ms=3600){const d=document.createElement('div');d.className='tab '+c;d.textContent=t;$('bil').append(d,document.createElement('br'));while($('bil').children.length>6)$('bil').firstChild.remove();setTimeout(()=>{d.nextSibling?.remove();d.remove()},ms)}
let dlg=null,talkT=0;
function talk(name,lines,cb){dlg={name,lines:[].concat(lines),i:0,cb};busy=true;show('kon',1);nextLine(1)}
function nextLine(f){if(!f)dlg.i++;if(dlg.i>=dlg.lines.length){show('kon',0);const c=dlg.cb;dlg=null;busy=false;c&&c();return}const l=dlg.lines[dlg.i].split('::');talkT=Math.min(5,.8+l[l.length-1].length*.045);$('kon').children[0].textContent=l.length>1?l[0]:dlg.name;$('kon').children[1].textContent=l[l.length-1];snd.konus()}
$('kon').onclick=()=>dlg&&nextLine();
function menu(t,items,cls=''){// t: yazı, g: bölüm başlığı, seg: yan yana seçenekler, bas: basılı tutma süresi
  busy=true;menT=performance.now();menB=null;document.exitPointerLock?.();show('men',1);const M=$('men'),b=M.querySelector('.d');b.className='d '+cls;M.firstElementChild.classList.toggle('genis',cls=='mola');M.querySelector('h2').textContent=t;b.textContent='';const E=(n,o)=>Object.assign(document.createElement(n),o);
  for(const it of items){
    if(it.g)b.append(E('h3',{textContent:it.g}));else if(it.t)b.append(E('p',{textContent:it.t}));else if(it.el)b.append(it.el);
    else if(it.range){const l=E('label',{textContent:it.l}),i=E('input',{type:'range',min:it.range[0],max:it.range[1],step:.05,value:it.v});i.oninput=()=>it.f(+i.value);l.append(i);b.append(l)}
    else if(it.seg){const w=E('div',{className:'seg'}),h=[],y=()=>{const v=it.v();h.forEach(([x,k])=>x.setAttribute('aria-pressed',k===v))};w.setAttribute('role','group');w.setAttribute('aria-label',it.ad);for(const[l,k]of it.seg){const x=E('button',{textContent:l,type:'button'});x.onclick=()=>{it.f(k);y()};h.push([x,k]);w.append(x)}y();b.append(w)}
    else if(it.bas){const x=E('button',{textContent:it.l,className:it.cls+' tut'});let s=0;const dur=()=>{clearTimeout(s);s=0;x.classList.remove('dolu')},bas=e=>{if(e.type=='keydown'&&!/^(Enter|Space)$/.test(e.code)||s)return;e.preventDefault();x.classList.add('dolu');s=setTimeout(()=>{dur();closeMenu();it.f()},it.bas*1000)};x.style.setProperty('--sn',it.bas+'s');x.addEventListener('pointerdown',bas);x.addEventListener('keydown',bas);for(const n of['pointerup','pointerleave','pointercancel','keyup','blur'])x.addEventListener(n,dur);x.oncontextmenu=e=>e.preventDefault();b.append(x)}
    else{const x=E('button',{textContent:it.l,className:it.cls||''});x.onclick=()=>{if(!it.keep)closeMenu();it.f&&it.f(x)};b.append(x)}}
  M.firstElementChild.scrollTop=0;b.querySelector('button')?.focus({preventScroll:true})}
let menT=0,menK=0,menB=null;// menünün açıldığı ve Esc ile kapandığı an, basılan düğme
{const M=$('men');M.addEventListener('pointerdown',e=>{menB=e.target.closest('button')},true);// menüyü açan dokunuş, parmak kalkınca alttaki düğmeye basmasın
  M.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail&&b!=menB){e.preventDefault();e.stopImmediatePropagation()}menB=null},true)}
function closeMenu(){show('men',0);busy=false;K.KeyE=0;lock()}
function lock(son){if(touch||PAD.on||!play||document.pointerLockElement)return;const g=$('g'),tekrar=()=>{if(son!==1&&!lock.t)lock.t=setTimeout(()=>{lock.t=0;if(!busy&&!dlg&&document.hasFocus())lock(1)},1350)};// Esc'ten hemen sonra tarayıcı fareyi 1,25 sn vermez, bir kez daha iste
  try{const p=g.requestPointerLock?.({unadjustedMovement:true});if(p&&p.catch)p.catch(e=>{if(e&&e.name=='NotSupportedError'){const q=g.requestPointerLock();q&&q.catch&&q.catch(tekrar)}else tekrar()})}catch(e){try{g.requestPointerLock()}catch(e){}}}
function fade(cb){$('kar').style.opacity=1;busy=true;setTimeout(()=>{cb();setTimeout(()=>{$('kar').style.opacity=0;busy=!!dlg},250)},520)}
let noSave=false;
function setSeason(w){S.winter=w;toast(w?'Kış geldi. Sivas ayazı bu, atkını sıkı bağla.':'Yaz geldi, ekinler sarardı.')}

/* ---------- görevler ---------- */
const V=(x,z,y=1.4)=>new V3(x,H(x,z)+y,z),hp=(x,y,z)=>new V3(HX+x,HY+y,HZ+z);
let lambs=[],bales=[],flock=[],bakeP,shepP=[-11,-216],hatP=[16,53],DROP=[30,-60],halP=[-6,-13.5];
const Q=[
 ['Köye dönüş','Bahçe kapısını aç.',()=>V(4.6,-21),()=>house.gOpen],
 ['Köye dönüş','Eve gir, birinci kata çık.',()=>pl.y>HY+1?hp(.6,F1+1,-2):hp(2.85,1.2,3),()=>inHouse()&&pl.y>HY+2.7],
 ['Karlı ekran','Oturma odasındaki televizyonu aç.',()=>hp(1.3,F1+1,1.2),()=>house.tv.on],
 ['Karlı ekran','Yayın karlı. Çatıya çıkıp çanak anteni Türksat\'a çevir.',()=>pl.y>HY+F3-.3?hp(2.2,F3+1,3.6):hp(-.6,(pl.y-HY>F1+1?F2:F1)+1,-3.8),()=>S.f.ant],
 ['Karlı ekran','Aşağı in, televizyona bak.',()=>hp(1.3,F1+1,1.2),()=>S.f.tv],
 ['Bir bardak çay','Bahçedeki çeşmeden su doldur.',()=>V(-6.2,-21.9),()=>S.inv.su||S.f.dem],
 ['Bir bardak çay','Sobayı yak.',()=>hp(-4.6,F1+.6,-1.1),()=>house.fire.visible],
 ['Bir bardak çay','Çaydanlığı sobaya koy, çayı demle.',()=>hp(-4.6,F1+1,-1.1),()=>S.f.dem],
 ['Bir bardak çay','Sofraya otur, çayını iç.',()=>hp(-2.1,F1+.6,1.1),()=>S.f.cay],
 ['Kümes','Zemin kattaki depodan yem al.',()=>hp(-4.6,.8,3.2),()=>S.inv.yem||S.f.yem],
 ['Kümes','Kümesin önünde tavuklara yem at.',()=>V(11,-22.6),()=>S.f.yem],
 ['Kümes',()=>`Yumurtaları topla: ${S.eggs}/5`,()=>{const e=eggs.find(e=>e.visible);return e?e.position.clone().setY(e.position.y+.4):null},()=>S.eggs>=5],
 ['Komşu hakkı','Yumurtaları Hatice Teyze\'ye götür.',()=>V(hatP[0],hatP[1],2),()=>S.f.hat],
 ['Kayıp kuzular','Köyün kuzeyindeki Çoban Memiş\'i bul.',()=>V(shepP[0],shepP[1],2.2),()=>S.f.memis],
 ['Kayıp kuzular',()=>`Üç kuzuyu bul: ${S.lambs}/3. Karabaş koku alır, ona sor.`,()=>null,()=>S.lambs>=3],
 ['Kayıp kuzular','Kuzuları sürüye, Memiş\'e getir.',()=>V(shepP[0],shepP[1],2.2),()=>S.f.kuzu],
 ['Hasat','Traktöre bin.',()=>{const p=cars[1];return new V3(p.x,p.y+3.2,p.z)},()=>pl.car&&pl.car.kind=='traktor'||S.bales>0],
 ['Hasat',()=>`Batıdaki tarladan balyaları yükle: ${S.bales}/6`,()=>{const b=nearBal();return b?new V3(b.x,b.y+2,b.z):null},()=>S.bales>=6],
 ['Hasat','Balyaları samanlığa götür.',()=>V(DROP[0],DROP[1],2),()=>S.f.hasat],
 ['Çarşı işi','Suşehri çarşısındaki fırından ekmek al. Yol 5 km.',()=>V(bakeP[0],bakeP[1],2.6),()=>S.inv.ekmek||S.f.ekmek],
 ['Çarşı işi','Sıcak ekmeği eve, sofraya getir.',()=>hp(-2.1,F1+.6,1.1),()=>S.f.ekmek],
 ['Baraj gözü','Kuzeydoğuda Kılıçkaya Barajı\'na çık.',()=>V(4030,-7502,10),()=>Math.hypot(pl.x-4030,pl.z+7502)<330],
 ['Düğün var','Akşam 19.00\'dan sonra evin önündeki halaya katıl.',()=>V(halP[0],halP[1],2.4),()=>S.f.halay],
 ['Köy senin',()=>`Bütün köyleri ve ören yerlerini gez: ${S.seen.length}/${places.length}`,()=>null,()=>false],
];
const near=l=>l.reduce((a,b)=>!a||Math.hypot(b.x-pl.x,b.z-pl.z)<Math.hypot(a.x-pl.x,a.z-pl.z)?b:a,null);
function nearBal(){let a=null,bd=1e9;for(let i=0;i<bales.length;i++){const b=bales[i];if(b.up)continue;const dx=b.x-pl.x,dz=b.z-pl.z,d=dx*dx+dz*dz;if(d<bd){bd=d;a=b}}return a}
function questTick(){const q=Q[S.q];if(q[3]()){const o=q[0];S.q++;const n=Q[S.q];if(n[0]!=o){toast(o+': tamam','',3200);snd.ok()}else snd.coin();save()}
  const c=Q[S.q];$('gorev').children[0].textContent=c[0];$('gorev').children[1].textContent=typeof c[1]=='function'?c[1]():c[1]}
const inHouse=()=>KOY&&pl.x>HX-5.6&&pl.x<HX+5.6&&pl.z>HZ-4.4&&pl.z<HZ+(pl.x<HX+1.9&&pl.y<HY+F2-.3?4.4:pl.x<HX+1.9?2.5:3)&&pl.y<HY+F3-.3&&pl.y>HY-.5;

/* ---------- etkileşimler ---------- */
let eggs=[],hens=[],dog,saz=false,washIn=false;
function it(p,l,f,r=1.7,c){IT.push({p,l,f,r,c})}
function setupIT(){
  const D=house.doors,n={kapı:'Kapıyı',oturma:'Oturma odasını',mutfak:'Mutfağı',balkon1:'Balkon kapısını',yatak:'Yatak odasını',misafir:'Misafir odasını',balkon2:'Balkon kapısını',camasir:'Çamaşırlık kapısını'};
  for(const k in D){const d=D[k];it(d.p,()=>n[k]+(d.open?' kapat':' aç'),()=>{d.open=!d.open;d.c.on=!d.open;snd.door()},1.5)}
  it(V(4.6,-21),()=>'Bahçe kapısını '+(house.gOpen?'kapat':'aç'),()=>{house.gOpen=!house.gOpen;house.gc.on=!house.gOpen;snd.door()},2.4);
  it(hp(1.2,F1+.9,1.2),()=>house.tv.on?(S.f.ant?'Televizyon izle':'Televizyonu kapat'):'Televizyonu aç',()=>{const t=house.tv;if(!t.on){t.on=true;snd.tone(900,.1,.04);if(!S.f.ant){toast('Ekran karıncalı. Çatıdaki çanak dönmüş olmalı.');snd.radyo(1.2)}else tvWatch()}else if(S.f.ant&&!S.f.tv)tvWatch();else{t.on=false}},2);
  it(hp(2.2,F3+1,3.6),'Çanak anteni çevir',()=>{mode='ant';toast('A ve D ile çevir, E ile bırak.')},1.9);
  it(hp(-.9,F3+1.2,2.9),'Güneş enerjisine bak',()=>{const h=U.night.value<.5&&!S.winter;toast(h?`Depo ${Math.round(48+14*Math.max(0,U.sunD.value.y))}°C. Banyo hazır, sırayla girin.`:S.winter?'Borular donmasın diye suyu boşaltmışlar.':'Gece vakti ılık su var, idareli kullan.')},1.8);
  it(hp(-4.6,F1+.9,-1.1),()=>!house.fire.visible?'Sobayı yak':S.inv.su?'Çayı demle':'Sobayı söndür',()=>{if(!house.fire.visible){house.fire.visible=true;snd.nz(.5,.2,1800);toast('Çıra tuttu, soba çıtırdıyor.')}else if(S.inv.su){S.inv.su=0;S.f.dem=1;toast('Çay demini alıyor.');snd.water();setTimeout(()=>{house.glasses.visible=true;toast('Çay hazır, bardaklar sofrada.');snd.coin()},3500);house.glasses.visible=true}else{house.fire.visible=false}},1.7);
  it(hp(-2.1,F1+.5,1.1),()=>S.inv.ekmek?'Ekmeği sofraya koy':S.f.dem&&house.glasses.visible?'Çay iç':'Sofraya bak',()=>{if(S.inv.ekmek){S.inv.ekmek=0;S.f.ekmek=1;talk('Sofra',['Sıcak ekmek, tereyağı, çökelek, bir de tulum peyniri. Köy kahvaltısı kuruldu.','Bir parça ekmeği yolda yemişsin, belli oluyor.'])}else if(S.f.dem&&house.glasses.visible){S.f.cay=1;house.glasses.visible=false;snd.tone(1900,.2,.05);snd.tone(2300,.25,.04,'sine',0,.12);toast('Tavşan kanı. Yanına kıtlama şeker de iyi gider.')}else toast('Sofra boş. Önce çay lazım.')},1.8);
  it(hp(5.1,F1+1.1,-1.5),'Buzdolabını aç',()=>menu('Ne yiyelim?',[['Sivas köftesi','Yanında közlenmiş biber. Baharatsız, etin kendisi.'],['Madımak','Dağdan toplanmış, içine pastırma doğranmış.'],['Peskütan çorbası','Ekşisi yerinde, üstüne nane yakılmış.'],['Hingel','Sarımsaklı yoğurt bolca.']].map(([l,t])=>({l,f:()=>{toast(t);snd.nz(.2,.06,900)}}))),1.6);
  it(hp(5.2,F1+1,2.1),'Musluğu aç',()=>{snd.water();toast('Su buz gibi, dağdan geliyor.')},1.4);
  it(hp(-2.9,F1+1.5,-1.75),()=>music.on=='saz'?'Sazı bırak':'Saz çal',()=>{if(music.on=='saz')setMusic(null);else{setMusic('saz');toast('Teller biraz gevşek ama gönül akordunda.')}},1.6);
  it(hp(-.8,F1+1.75,-1.8),'Fotoğraflara bak',()=>talk('Duvardaki fotoğraflar',['Biri Gök Medrese\'nin çifte minaresi, 1271. Öbürü Kelkit Vadisi\'nin baraj yapılmadan önceki hâli.','Köşesinde kurşun kalemle bir not: "Yol nereye giderse gitsin, dönüş Suşehri."']),1.4);
  it(hp(-3.2,F1+.6,3.8),'Divana otur',()=>sit(hp(-2.6,F1-.02,3.75),0),1.3);
  it(hp(-4.7,F2+.8,-.4),'Yat, uyu',()=>timeMenu('Ne zaman uyanalım?',()=>toast('Yün yorgan gibisi yok.')),1.7);
  it(hp(-1.2,F2+.5,-1.5),'Sandığı aç',()=>{if(!S.f.san){S.f.san=1;S.money+=200;snd.coin();toast('Naftalin kokusu, dantel örtüler ve bayramdan kalma 200 ₺.')}else toast('Dantel örtüler yerli yerinde.')},1.5);
  it(hp(-2.2,F2+1.6,-1.8),'Kilime bak',()=>toast('Kök boya, Sivas işi. Ortadaki göbek motifi elibelinde ile çevrili.'),1.3);
  it(hp(-2.4,F2+1.6,4.2),()=>washIn?'Çamaşırları as':'Çamaşırları topla',()=>{washIn=!washIn;house.wash.visible=!washIn;snd.nz(.2,.06,1200);toast(washIn?'Mis gibi sabun kokuyor.':'Mandallar yetti.')},2);
  it(hp(3.6,F1+1.1,4.8),'Balkondan ovayı seyret',()=>toast('Güneyde Solak ve Suşehri ovası, batıda çarşı. Dürbün için B.'),1.7,()=>pl.z>HZ+3);
  it(hp(-4.6,.7,3.2),'Tavuk yemi al',()=>{S.inv.yem=1;snd.nz(.3,.1,1500);toast('Bir kova buğday aldın.')},1.7);
  it(hp(-5.1,.6,.4),'Turşu küpüne bak',()=>toast('Lahana, acur, biber. Kapağı kapat, hava almasın.'),1.4);
  for(const[y,x,z,l]of[[F1,.05,-1.8,'l1'],[F2,.05,-1.8,'l2']])it(hp(x-.25,y+1.3,z),'Işık',()=>{const o=house[l];o.on=!o.on;snd.tone(1500,.03,.05,'square')},1);
  const[fx,fy,fz]=house.fount;it(new V3(fx,fy+1,fz-.5),()=>S.inv.su?'Elini yüzünü yıka':'Çeşmeden su doldur',()=>{snd.water();if(!S.inv.su){S.inv.su=1;toast('Güğüm doldu.')}else toast('Ohh, ayıldın.')},2.2);
  it(V(11,-22.8,.6),()=>S.inv.yem?'Yem at':'Tavuklara bak',()=>{if(S.inv.yem){S.inv.yem=0;S.f.yem=1;hens.forEach(h=>h.go=[11+Math.random()*2-1,-22.8+Math.random()]);snd.cluck();snd.cluck(.65);layEggs();toast('Bili bili bili!')}else{snd.cluck();toast('Horoz yan yan bakıyor.')}},2.4);
  it(V(9.2,-26.2,.6),'Banka otur',()=>sit(new V3(9.2,H(9.2,-26.2)-.0,-26.2),Math.PI),1.5);
  it(V(-13,-26.6,.5),'Odun yar',()=>{snd.odun();S.f.odun=(S.f.odun||0)+1;toast(`Bir kütük daha: ${S.f.odun}`)},2);
}
function layEggs(){if(!eggs.length)for(const[x,z]of[[11.4,-24],[13.6,-23.9],[8.2,-25.1],[14.2,-22.4],[12.1,-27.2]]){const l=[];sp(l,.06,.075,.06,0,.07,0,0xf0dcc0);for(let i=0;i<8;i++)cy(l,.012,.3,Math.cos(i)*.1,.02,Math.sin(i)*.1,0xc9a75a,Math.PI/2,0,i*.8);const o=mesh(l);o.position.set(x,H(x,z),z);scene.add(o);eggs.push(o);it(o.position.clone().setY(o.position.y+.2),'Yumurtayı al',()=>{o.visible=false;S.eggs++;snd.coin()},1.5,()=>o.visible)}}
function tvWatch(){S.f.tv=1;toast('Net! TRT ayarında görüntü.')}
function sit(p,ry){pl.sit={p,ry};pl.x=p.x;pl.z=p.z;pl.y=p.y;pl.yaw=ry+Math.PI}

/* ---------- kişiler ---------- */
function npc(name,x,z,ry,o,lines,extra={}){const g=person(o),y=extra.y??groundT(x,z);g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);const n={name,g,x,z,ry,...extra};if(extra.sit){g.an.mode='otur';g.an.mw={otur:1}}npcs.push(n);it(new V3(x,y+1.3,z),name+' ile konuş',()=>{n.face=true;const l=lines();talk(name,l[0],()=>{n.face=false;l[1]&&l[1]()});dlg.who=n},2.4);return n}
function free(x,z,r=2){for(let i=0;i<200;i++){const a=i*2.4,d=i*.6,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(insideB(X,Z)||roadAt(X,Z)||dereAt(X,Z))continue;let ok=1;const p={x:X,z:Z};if(treePush(p,r))ok=0;if(pushOut({x:X,z:Z},r,-1e4+1e4*0+H(X,Z)))ok=0;if(ok)return[X,Z]}return[x,z]}
function roadside(x,z,cl=3,off=5){let b=null,bd=1e9;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const l=rGrid.get((Math.floor(x/40)+i)*1000+Math.floor(z/40)+j);if(l)for(const s of l){if(s[5]>cl||s.r&&(s.r._kopru||s.r.br<0))continue;const mx=(s[0]+s[2])/2,mz=(s[1]+s[3])/2,d=Math.hypot(mx-x,mz-z);if(d<bd){const L=Math.hypot(s[2]-s[0],s[3]-s[1])||1;for(const k of[1,-1]){const X=mx-(s[3]-s[1])/L*(s[4]+off)*k,Z=mz+(s[2]-s[0])/L*(s[4]+off)*k;if(!insideB(X,Z)&&!roadAt(X,Z)){bd=d;b=[X,Z,Math.atan2(-(mx-X),-(mz-Z)),mx,mz,Math.atan2(-(s[2]-s[0]),-(s[3]-s[1]))]}}}}}return b||[x,z,0,x,z,0]}
function setupPeople(){
  hatP=free(...hatP);shepP=free(...shepP,3);
  npc('Hatice Teyze',...hatP,.4,{m:'hatice',dur:'bel'},()=>S.q==12?[['Hoş geldin yavrum, hele gel şöyle. Kaç zamandır yolunu gözlüyok.','Yumurtaları da getirmişsin, zahmet etmişsin.','Al bu ketelerden, tandırdan yeni çıktı. Boş elle göndermem seni.','Yukarıda Memiş\'in kuzuları dağılmış diyorlar. Bir bakıver, eli ayağı dolaşmıştır onun.'],()=>{S.f.hat=1;S.eggs=5;S.inv.kete=1;toast('Bir çıkın kete aldın.');save()}]:[[['Kışın soba, yazın gölge. Gerisi laf.','Suyu çeşmeden iç yavrum, şişedekinin tadı yok.','Akşama kalacaksın değil mi? Yatak hazır.'][Math.random()*3|0]]]);
  npc('Hüseyin Emmi',-43.3,6.9,-Math.PI/2,{m:'huseyin',cay:1,yuk:.44},()=>[[['Buyur otur gardaş, çayın benden.','Barajın kapaklarını açmışlar bu sene, ağzına kadar dolu. Kılıçkaya\'ya çık da gör.'],['Bu ovaya bak hele. Eskiden Kelkit serbest akardı, şimdi iki barajın arasında dinleniyor.','Şu Solak\'taki höyük var ya, kim bilir kaç bin yıllık. Üstünden ova avucunun içi gibi görünür.'],['Araban ağır mı geliyor? Küçük Güzel\'den göle inen yolun ucunda Nuri Usta var, motordan anlar.','Bir uğra, çayını iç. Arabanı tanıyamazsın.'],['Çanağın yönünü soruyorsan 174 derece. Türksat tam oradadır, ben kaç kere çevirdim.']][Math.random()*4|0]],{sit:1});
  npc('Veysel Dayı',-37.8,6.9,Math.PI/2,{m:'veysel',cay:1,yuk:.44,fz:2.6},()=>[[['Traktörün mazotu var, anahtarı üstünde. Köyde kilit mi olur?','Balyaları yükleyince yavaş git, viraja hızlı girersen hepsini Gemin Deresi\'ne dökersin.']]][0],{sit:1});
  npc('Çoban Memiş',...shepP,2,{m:'memis',dur:'degnek'},()=>S.q==13?[['Selamünaleyküm gardaş! Yetiş, üç kuzu kaçtı, sürüyü bırakamıyom.','Biri batıda çalılığa vurdu, biri doğuda ağaçların oraya. Öbürü dereye indi galiba, köyün güneyine.','Karabaş\'ı al yanına. Kangaldır, koku aldı mı bırakmaz. Yanına varıp E de, yönü gösterir.'],()=>{S.f.memis=1;dog.follow=true;snd.bark();save()}]:S.q==15?[['Vay aslanım! Üçü de sapasağlam.','Hakkını helal et. Karabaş da sana alıştı, bırak gezsin seninle.','Al şunu, itiraz istemem.'],()=>{S.f.kuzu=1;odul('kod',300,'300 ₺ aldın.');lambs.forEach(l=>{l.fol=false;l.home=true});save()}]:[['Kışın buralar bembeyaz olur, kurt iner. Karabaş varken içim rahat.']]);
  // fırın
  bakeP=roadside(-4575,1325,3,4.5);const[bx0,bz0,br,mx,mz]=bakeP;const g=new THREE.Group(),l=[];bx(l,2.6,1,.7,0,.5,-.5,0x9a6b42);for(const s of[-1,1])bx(l,.08,2.5,.08,s*1.35,1.25,-.8,0x5b4a3a);bx(l,3,.06,2,0,2.55,-.1,0xb3392e,-.12);for(let i=0;i<9;i++)sp(l,.17,.09,.1,-1+i*.25,1.08+(i%2)*.1,-.5,0xc98c43);g.add(mesh(l));g.position.set(bx0,H(bx0,bz0),bz0);g.rotation.y=br;scene.add(g);const L=label('FIRIN','#fff','#8f2b24');const p=new THREE.Mesh(new THREE.PlaneGeometry(.55*L.r,.55),new THREE.MeshLambertMaterial({map:L.t,side:THREE.DoubleSide}));p.position.set(0,2.9,-1.05);p.rotation.y=Math.PI;g.add(p);dondur(g);
  npc('Fırıncı Kemal',bx0-Math.sin(br)*-.45,bz0-Math.cos(br)*-.45,br,{m:'kemal',dur:'tezgah'},()=>S.inv.ekmek||S.q<19?[[S.inv.ekmek?'Sıcağı sıcağına yetiştir gardaş.':'Hoş geldin. Ekmek taze, acelen yoksa bekle bir fırın daha çıkar.']]:[['Yeniköy\'den mi geldin? Selam söyle bizimkilere.','İki ekmek, biri de yolda yemelik. 45 lira yeter.'],()=>{S.inv.ekmek=1;snd.coin();if(S.money>=45){S.money-=45;toast('Üç sıcak ekmek aldın.')}else toast('Paran yetmedi, Kemal deftere yazdı. Ekmekler sende.');save()}]);
}
let halay=[];
function esya(){// ellerdeki eşyalar
  for(const n of npcs){if(n.g.an.o.cay){const l=[];cy(l,.021,.062,0,0,0,0x9a2f16);cy(l,.026,.012,0,.034,0,0xe9e2d0);cy(l,.017,.012,0,-.034,0,0xe9e2d0);const a=avuc(n.g,'R'),m=ek(n.g,'handR',l,a.p.x,a.p.y,a.p.z);m.quaternion.setFromUnitVectors(AY,a.h)}
    if(n.g.an.o.dur=='degnek'){const l=[];cy(l,.014,1.42,0,.71,0,0x7a5a3a);const m=mesh(l);m.position.set(.31,0,-.37);m.rotation.set(.04,0,.02);n.g.add(m)}}
}
function setupAnimals(){
  dog=beast('kangal');dog.o={x:1,z:-17,r:2.4,name:'Karabaş',ph:0};scene.add(dog);dog.follow=S.q>13;if(S.q<=13&&S.q>0){}
  const dI={p:new V3(),l:()=>S.q==14?'Karabaş\'a kuzuları sor':'Karabaş\'ı sev',f:()=>{if(S.q==14){const l=near(lambs.filter(l=>!l.fol));if(l){snd.bark();const a=(Math.atan2(l.x-pl.x,-(l.z-pl.z))*180/Math.PI+360)%360,d=Math.hypot(l.x-pl.x,l.z-pl.z);toast(`Karabaş ${['kuzeye','kuzeydoğuya','doğuya','güneydoğuya','güneye','güneybatıya','batıya','kuzeybatıya'][Math.round(a/45)%8]} bakıyor, ${Math.round(d/10)*10} m kadar.`);if(ODA)kopSahiplen();dog.lead=[l.x,l.z,6]}}else{snd.bark();dog.follow=true;if(ODA)kopSahiplen();else toast('Karabaş kuyruk sallıyor. Artık peşinden gelir.')}},r:2.2};IT.push(dI);dog.it=dI;
  for(let i=0;i<14;i++){const g=beast('koyun'),x=shepP[0]+(hash(i,1)-.5)*34+8,z=shepP[1]+(hash(i,2)-.5)*30-10;scene.add(g);flock.push({g,x,z,hx:x,hz:z,r:hash(i,3)*6,ph:0,w:hash(i,4)*6})}
  [[-92,-208],[96,-196],[46,232]].forEach((p,i)=>{const g=beast('koyun');g.scale.setScalar(.58);const q=free(...p,2),l={g,x:q[0],z:q[1],r:i,ph:0,fol:S.q>14||i<0};if(S.q>15){l.home=true;l.x=shepP[0]+i*2;l.z=shepP[1]-6;l.fol=false}else if(S.q==14)l.fol=false;scene.add(g);lambs.push(l);const I={p:new V3(),l:'Kuzuyu yanına al',f:()=>{l.fol=true;if(ODA)l.sah=ON.id;S.lambs=lambs.filter(l=>l.fol||l.home).length;snd.mee(1.5);toast('Kuzu peşine takıldı.')},r:2.6,c:()=>!l.fol&&S.q==14};IT.push(I);l.it=I});if(S.q==14)S.lambs=0;
  for(let i=0;i<8;i++){const g=beast(i?'tavuk':'horoz'),x=10+hash(i,5)*4,z=-24+hash(i,6)*2.4;scene.add(g);hens.push({g,x,z,r:0,ph:0,w:hash(i,8)*4,hx:10.8,hz:-23.6})}
  for(let i=0;i<4;i++){const p=free(44+i*7,-96-(i%2)*8,3),g=beast('inek');scene.add(g);flock.push({g,x:p[0],z:p[1],hx:p[0],hz:p[1],r:i*2,ph:0,w:i*3,cow:1});const I={p:V(p[0],p[1],1),l:'İneği sağ',f:()=>{snd.moo();S.f.sut=(S.f.sut||0)+1;toast(`Bakraç doldu. Bugün ${S.f.sut} bakraç süt.`)},r:2.6};IT.push(I);flock[flock.length-1].it=I}
  // leylek yuvası
  const l=[];cy(l,.11,10,0,5,0,0x7d6a52);for(let i=0;i<40;i++)cy(l,.03,1.6,Math.cos(i*.7)*.45,10.1+(i%5)*.07,Math.sin(i*.7)*.45,0x6d5a45,Math.PI/2,0,i*1.3);const m=mesh(l);m.position.set(-24.5,H(-24.5,-8),-8);scene.add(m);dondur(m);boxCollider(-24.5,-8,.12,.12,0,H(-24.5,-8),9);const s=beast('leylek');s.position.set(-24.5,H(-24.5,-8)+10.4,-8);scene.add(s);anim.push(t=>{s.head.rotation.x=Math.sin(t*.4)>.86?1.2+Math.sin(t*22)*.25:0;s.rotation.y=Math.sin(t*.07)*2;s.visible=!S.winter});
  // uçan kuşlar
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.3,1.1,.1,.12,0,0,.25,0,0,-.3,0,0,.25,-1.1,.1,.12],3));const bm=new THREE.MeshBasicMaterial({color:0x25262a,side:THREE.DoubleSide}),bs=[];for(let i=0;i<12;i++){const b=new THREE.Mesh(bg,bm);bs.push(b);scene.add(b)}anim.push(t=>{const gnd=H(clamp(pl.x,X0,X1),pl.z),vis=U.night.value<.6;for(let i=0;i<12;i++){const b=bs[i],a=t*.12+i*.5+(i/4|0)*2,R=70+i*9;b.position.set(pl.x+Math.cos(a)*R,gnd+45+i*3+Math.sin(t+i)*2,pl.z+Math.sin(a)*R);b.rotation.y=-a;b.scale.set(1+Math.sin(t*9+i)*.35,1,1);b.visible=vis}});
  // halay ekibi
  [{m:'erkek'},{m:'gelin'},{m:'erkek2'},{m:'gelin2'},{m:'erkek'}].forEach(o=>{const g=person({...o,ara:.40});g.an.mode='halay';g.an.mw={halay:1};scene.add(g);halay.push(g);g.visible=false});
  ['davul','zurna'].forEach((c,i)=>{const g=person({m:i?'erkek':'erkek2',calgi:c});g.an.mode='calgi';g.an.mw={calgi:1};const x=halP[0]+(i?3.6:-4.3),z=halP[1]+1.5;g.position.set(x,H(x,z),z);g.rotation.y=i?2.3:-2.3;g.visible=false;scene.add(g);halay.push(g);
    if(!i){const l=[];put(l,gCyl24,0,1.0,-.40,0x9a4a26,0,0,Math.PI/2,.33,.34,.33);put(l,gCyl24,0,1.0,-.40,0xe9ddc0,0,0,Math.PI/2,.315,.36,.315);for(let k=0;k<10;k++){const a=k*TAU/10;bx(l,.33,.012,.012,0,1+Math.cos(a)*.335,-.40+Math.sin(a)*.335,0xe6dcc6,0,.12)}bx(l,.05,.012,.62,-.15,1.38,-.17,0x2a1c14,-.75);g.add(mesh(l));const st=(k,L,w)=>{const q=[];cy(q,w,L,0,0,0,0xc9a878);const a=avuc(g,k),m=ek(g,'hand'+k,q,a.p.x+a.h.x*L*.32,a.p.y+a.h.y*L*.32,a.p.z+a.h.z*L*.32);m.quaternion.setFromUnitVectors(AY,a.h)};st('R',.42,.013);st('L',.40,.006)}
    else{const l=[],hd=g.J[BI.head];cy(l,.013,.30,0,-.075,-.30,0x4a2a18,1.05);cy(l,.018,.10,0,-.135,-.42,0x4a2a18,1.05);put(l,new THREE.CylinderGeometry(.05,.018,.11,16,1),0,-.185,-.50,0xb88a3a,1.05+Math.PI);cy(l,.004,.06,0,-.022,-.165,0xe8d8a0,1.05);ek(g,'head',l,0,0,0)}});
  const bl=[],bc=[0xffd36b,0xff7a5a,0x7ad0ff,0x9be37a];for(let i=0;i<26;i++)sp(bl,.06,.07,.06,halP[0]-7+i*.56,3.4-Math.sin(i/25*Math.PI)*.7,0,bc[i%4]);const b=new THREE.Mesh(merge(bl),new THREE.MeshBasicMaterial({vertexColors:true}));b.position.set(0,H(...halP),halP[1]-2.4);b.visible=false;scene.add(b);dondur(b);halay.lamp=b;halay.light=lamba(0xffc880,0,16,1.4);halay.light.position.set(halP[0],H(...halP)+3.4,halP[1]);scene.add(halay.light);dondur(halay.light);
  it(V(halP[0],halP[1],1.2),()=>eve()?'Halaya katıl':'Akşamı bekle',()=>{if(eve())startHalay();else fade(()=>{S.t=S.winter?18:19.5;toast('Davulcu geldi, meydan hazırlanıyor.')})},4.5,()=>S.q>=22&&mode!='halay');
}
const eve=()=>S.t>=(S.winter?17:19)||S.t<2;
let hs;
function startHalay(){mode='halay';hs={hit:0,n:0,last:-1};setMusic('halay');toast('Davul vurdukça E veya boşluk. Ritmi tut!','k',5000)}
const halX=i=>halP[0]+2.0-i*.80;
function _halYer(g,i,b){const x=halX(i)-(g.an.dx||0)+.3,z=halP[1];g.position.set(x,H(x,z),z);g.rotation.y=Math.PI;g.an.beat=b}
function halayTick(){const v=S.q>=22&&eve();for(let i=0;i<halay.length;i++)halay[i].visible=v;halay.lamp.visible=v;halay.light.intensity=v?26*U.night.value+4:0;
  if(v&&!music.on&&play&&Math.hypot(pl.x-halP[0],pl.z-halP[1])<45)setMusic('halay');if(music.on=='halay'&&mode!='halay'&&(Math.hypot(pl.x-halP[0],pl.z-halP[1])>60||!v))setMusic(null);
  if(!v)return;const b=AC&&music.on=='halay'?(AC.currentTime-(music.next-music.n*.2))/.8:T0/.8;
  for(let i=0;i<5;i++)_halYer(halay[i],i+(i>2?1:0),b);halay[5].an.beat=halay[6].an.beat=b;
  if(mode=='halay'){me.an.mode='halay';me.an.o.ara=.40;_halYer(me,ODA&&ON.slot?5+ON.slot:3,b);pl.x=me.position.x;pl.z=halP[1];pl.y=me.position.y;
    if(Math.floor(b*2)>=32){mode=null;me.an.mode='gez';const ok=hs.hit>=12;toast(ok?`${hs.hit} vuruş tuttu. Halay başı oldun!`:`${hs.hit} vuruş tuttu. Bir daha dene, ayağın ısındı.`,'k',5000);if(ok){S.f.halay=1;save()}}$('ist').children[1].textContent=`Ritim: ${hs.hit} / 12`}}
function beat(){if(mode!='halay')return;const q=((AC?.currentTime||T0)-(AC?music.next-music.n*.2:0))/.4,t=Math.round(q),b=Math.abs(q-t);if(b<.24&&t!=hs.last){hs.last=t;hs.hit++;snd.tone(880,.06,.05)}else snd.tone(140,.08,.06,'square')}

/* ---------- araçlar ---------- */
function addCar(k,x,z,yaw){const g=k=='araba'?otomobil(opt.ar||0,opt.rn):vehicle(k);scene.add(g);const c={g,kind:k,x,z,yaw,v:0,st:0,y:groundT(x,z),pi:0,ro:0,...g};if(k=='traktor')c.T={g:trailer(),x,z,yaw,TL:2.8,kp:1.55,on:.72,son:4.05,w:.98,iz:1,kg:1.3,m:3200,r:.92,yuk:1.7,nok:[1.7,3.1]};if(!c.sm){const m=TR_STOP.clone();for(const o of[g,c.T&&c.T.g])o&&o.traverse(q=>{if(q.material==TR_STOP){q.material=m;c.sm=m}})}if(c.T){c.T.yaw=yaw;TREY.push(c.T);scene.add(c.T.g)}cars.push(c);return c}
function setupCars(){
  modKoy(addCar('araba',9.5,-15.2,-Math.PI/2),modlu(opt.ar||0));addCar('traktor',25,-18.5,1.1);addCar('bisiklet',1.4,-19.6,Math.PI/2);cars[1].key='T';cars[2].key='B';addCar('tir',...TIRYER());cars[3].key='TIR';if(!KOY)for(const i of[1,2,3])cars[i].key+='2';/* eski sürümle aynı odadaki oyuncu köy araçlarını buraya çağırmasın */
  if(S.cars)S.cars.forEach((a,i)=>{const c=cars[i];if(c){[c.x,c.z,c.yaw]=a;if(c.T)c.T.yaw=a[3]??c.yaw}});tr=cars[1].T;
  [[365,220],[392,232],[360,268],[402,290],[372,316],[416,316]].forEach((p,i)=>{const x=(p[0]-512)/1.083,z=-(384-p[1])/1.083,g=bale();g.rotation.y=i*1.3;g.position.set(x,H(x,z),z);scene.add(g);bales.push({g,x,z,y:H(x,z),up:S.q>18});if(S.q>18)stack(i)});if(S.q<=18)S.bales=0;
  cars.forEach(c=>place(c,0));
}
function stack(i){const b=bales[i],x=DROP[0]+(i%3)*1.35,z=DROP[1]-(i/3|0)*1.4;b.g.position.set(x,H(x,z),z);b.g.rotation.set(0,0,0);if(b.g.parent!=scene)scene.add(b.g)}
// iki tekerlekli dönülen yana yatar; motosiklet park edince yan ayağına yaslanır
const yatis=c=>pl.car!=c&&!c.uz&&Math.abs(c.v)<.3?c.ayakl?.15:0:clamp(Math.atan(c.v*Math.abs(c.v)*Math.tan(c.st)/c.wb*.9/9.81),-c.yat,c.yat);
const yumT=(x,z,feet)=>{const h=H(x,z),g=groundT(x,z,feet);return Math.abs(g-h)>1.0?g:h+(g-h)*.3};// yol kenarındaki basamak eğimi abartmasın; köprü/viyadükte gerçek tabliye kotunu koru
function place(c,d){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),L=c.wb/2,W2=c.Wd*.42,rf=c.y,f=yumT(c.x-s*L,c.z-k*L,rf),b=yumT(c.x+s*L,c.z+k*L,rf),l=yumT(c.x-k*W2,c.z+s*W2,rf),r=yumT(c.x+k*W2,c.z-s*W2,rf);const y=(groundT(c.x-s*L,c.z-k*L,rf)+groundT(c.x+s*L,c.z+k*L,rf))/2,a=d?1-Math.exp(-d*14):1,yg=isFinite(c.yg)?c.yg:y,dg=y-yg,mx=.02+Math.abs(c.v)*d*.4;c.y=d?y+clamp(((isFinite(c.y)?c.y:y)-yg-(dg-clamp(dg,-mx,mx)))*Math.exp(-d*14),-1.2,1.2):y;c.yg=y;c.pi=lerp(c.pi,Math.atan2(f-b,c.wb),a);c.ro=lerp(c.ro,c.iki?yatis(c):Math.atan2(r-l,W2*2),c.iki&&d?1-Math.exp(-d*7):a);c.g.position.set(c.x,c.y,c.z);c.g.rotation.set(c.pi,c.yaw,c.ro,'YXZ');for(const w of c.wh){w.w.rotation.x-=c.v*(d||0)/w.R;if(w.front)w.rotation.y=c.st}if(c.dumen)c.dumen.rotation.y=c.st;if(c.ayakl){const p=pl.car!=c&&!c.uz;c.ayakl.rotation.x=p?0:1.35}if(c.T){treyCek(c.T,c,d);if(d&&!c.uz&&(c.v||c.kx||c.kz))treyEngel(c.T,c);treyKoy(c.T,c,d)}}
// tork eğrisi, 5 vites, hava ve yuvarlanma direnci; değerler arabaya göre (araba.js, ARB)
function motor(c,f,d,yol){
  const M=c.mot,ks=M.kes/5250,V=Math.abs(c.v),dev=i=>V/M.r*M.or[i]*9.549;c.vit=c.vit||0;c.ara=Math.max(0,(c.ara||0)-d);
  if(!c.ara){if(dev(c.vit)>M.kes&&c.vit<M.or.length-1){c.vit++;if(c.mod&&c==pl.car)snd.cuf();c.ara=M.hib?0:M.vs||(M.t>200&&M.m<1300?.22:.38)}else if(c.vit&&dev(c.vit)<(f>0?2500:1500)*ks&&dev(c.vit-1)<4600*ks){c.vit--;c.ara=M.hib?0:.12}}if(M.hib)c.ev=V<(c.ev?9.5:7)||!(f>0)&&V<21;
  const n=Math.max(M.rol||1000,dev(c.vit));c.dev=lerp(c.dev||900,f>0||V>2?n:M.rol||850,1-Math.exp(-d*9));
  const nk=n/ks,tq=M.t*(1-.42*((nk-3400)/2600)**2)*(nk>5900?0:1),ar=M.arazi||1,yy=[[.12,0],[.30*ar,.045*ar],[.62*ar,.125*ar]][yol];// yuvarlanma: asfalt, toprak yol, tarla
  const eg=-Math.sin(c.pi)*9.81*(on2(c,f)?1:0),tu=M.tut||1,cek=M.cek?M.cek+Math.max(0,-eg):[3.6*tu*(M.t>200?1.25:1)*(M.dort?1.25:1),3.1*(M.arazi||M.dort?1.2:1),2.9*(M.arazi||M.dort?1.25:1)][yol];let a=0;if(f>0&&c.v>-.5)a=c.ara?0:Math.min(cek,tq*M.or[c.vit]*.88/M.r/M.m)*f;else if(f<0)a=c.v>.4?-8*tu*-f:c.v>-(M.geri?M.geri[1]:6)?-(M.geri?M.geri[0]+Math.max(0,eg):2.4)*-f:0;else if(c.v<-.4&&f>0)a=6*tu;if(M.sinir&&a>0&&c.v>M.sinir)a=0;
  const di=(yy[0]+yy[1]*V+M.hava*V*V+(f?0:.35));c.v+=(a+eg)*d;const dv=Math.min(V,di*d);c.v-=Math.sign(c.v)*dv;if(!f&&Math.abs(c.v)<.25&&Math.abs(c.pi)<.2)c.v=0}
const on2=(c,f)=>f||Math.abs(c.v)>.4||Math.abs(c.pi)>.2;
function drive(c,d,on){const n=c.motor?Math.ceil(Math.abs(c.v)*d/.55):1;for(let i=0;i<n-1;i++)sur(c,d/n,on);sur(c,d/Math.max(1,n),on)}
const _sp={x:0,z:0};
// menüdeyken araç frenlemez, kendi hızıyla akar; kabaca yolun yönünü ve şeridini izler
function serit(c){
  const V=Math.abs(c.v),s=Math.sin(c.yaw),k=Math.cos(c.yaw),q=6+V*.55,r=roadAt(c.x-s*q,c.z-k*q,c.y)||roadAt(c.x,c.z,c.y);if(!r||c.v<1)return 0;
  const L=Math.hypot(r[2]-r[0],r[3]-r[1])||1;let ux=(r[2]-r[0])/L,uz=(r[3]-r[1])/L;if(ux*-s+uz*-k<0){ux=-ux;uz=-uz}
  const sag=(c.x-s*q-r[0])*-uz+(c.z-k*q-r[1])*ux,en=Math.max(.3,r[4]-c.Wd/2-.5),hd=clamp(sag,r.r&&r.r.tek?-en:.2*en,en);// sag: yol ekseninin sağına uzaklık
  return clamp(wrap(Math.atan2(-ux,-uz)+clamp((sag-hd)/q,-.5,.5)-c.yaw)*2.2,-1,1)}
function sur(c,d,on){// on: 1 sürülüyor, 2 menüde kendi halinde akıyor, 0 boşta
  const ak=on===2;
  const ok=!c.eng,f=on&&!ak?(K.KeyW||ok&&K.ArrowUp?1:0)-(K.KeyS||ok&&K.ArrowDown?1:0)+(joy.y||0)*-1:0,s=ak?serit(c):on?(K.KeyA||ok&&K.ArrowLeft?1:0)-(K.KeyD||ok&&K.ArrowRight?1:0)-(joy.x||0):0;const r=roadAt(c.x,c.z,c.y),bo=K.ShiftLeft||K.ShiftRight?1.25:1;let vm=(r&&r[5]<3?c.vmax:r?lerp(c.vmax,c.off,.65):c.off)*(c.kind=='bisiklet'?bo:1);if(c.kind=='bisiklet')vm*=clamp(1-Math.sin(c.pi)*6,.35,1.9);
  if(c.motor){motor(c,on?f:0,d,r?(r[5]<3?0:1):2);if(K.Space&&on&&!ak)c.v*=Math.exp(-1.6*d)}else{if(f>0)c.v+=c.acc*f*d*(1-c.v/vm);else if(f<0)c.v+=(c.v>0?-11:-c.acc)*d*-f*(c.v<-5?0:1);if(K.Space&&on&&!ak)c.v*=Math.exp(-3*d);c.v-=c.v*(c.v>vm?1.4:.12)*d;if(!f)c.v-=clamp(c.v,-1,1)*(on?1.1:5)*d;if(c.kind!='bisiklet'||!f)c.v-=Math.sin(c.pi)*5*d*(on||Math.abs(c.v)>.4?1:0);if(!on&&Math.abs(c.v)<.3)c.v=0}
  c.frn=on&&!ak&&(K.Space||c.v*f<-.3)?1:0;// frende mi: stop lambası parlar
  const V=Math.abs(c.v),yv=clamp((14-V)/8,0,1),mx=lerp(c.kind=='traktor'||c.T?.72:.55,c.kind=='traktor'?.86:c.T?.80:c.motor?.70:.62,yv),lim=c.motor?Math.atan((r&&r[5]<3?8.2:c.mot.arazi?7:5.8)*(1+(c.T?.25:.7)*yv)*(c.mot.yan||c.mot.tut||1)*c.wb/Math.max(1,V*V)/.9):9,y0=c.yaw;c.st=lerp(c.st,clamp(s,-1,1)*Math.min(mx/(1+(V-Math.min(V,5)*yv)*.075),lim),1-Math.exp(-d*(c.motor?Math.max(c.T?1.9:2.6,(c.T?4.2:7)-V*.11):7)));c.yaw+=c.v*Math.tan(c.st)/c.wb*d*.9;if(c.ark){c.x+=c.ark*(Math.sin(y0)-Math.sin(c.yaw));c.z+=c.ark*(Math.cos(y0)-Math.cos(c.yaw))}
  if(on&&c.motor)cikisYavas(c,d);
  c.x-=Math.sin(c.yaw)*c.v*d;c.z-=Math.cos(c.yaw)*c.v*d;kayma(c,d,r&&r[5]<3);if(!on)c.v*=Math.exp(-d*1.9);
  const sy_=Math.sin(c.yaw),cy_=Math.cos(c.yaw);
  for(let o=-1;o<=1;o+=2){_sp.x=c.x-sy_*c.L*.33*o;_sp.z=c.z-cy_*c.L*.33*o;const x=_sp.x,z=_sp.z;let h=pushOut(_sp,c.Wd*.55,c.y)|treePush(_sp,c.Wd*.45,c.y)|solidPush(_sp,c.Wd*.5,c.y,1.4);if(h){const dx=_sp.x-x,dz=_sp.z-z;c.x+=dx;c.z+=dz;if(h==2){const l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,fx=-Math.sin(c.yaw),fz=-Math.cos(c.yaw),im=Math.abs(fx*nx+fz*nz);let tx=-nz,tz=nx;if(tx*fx+tz*fz<0){tx=-tx;tz=-tz}if(o>0&&Math.abs(c.v)>2)c.yaw+=clamp(wrap(Math.atan2(-tx,-tz)-c.yaw),-.06,.06);c.v*=lerp(1,Math.sqrt(Math.max(0,1-im*im)),.6)*Math.exp(-d*(1+im*3));if(Math.abs(c.v)>3&&T0-(c.bs||-9)>.25){c.bs=T0;snd.nz(.18,.16,650)}}else{if(Math.abs(c.v)>4)snd.carp(Math.abs(c.v)*.65);c.v*=Math.abs(c.v)>4?-.18:.6}}}
  if(on||Math.abs(c.v)>.8||c.kx||c.kz)arabaCarp(c);
  const tn=tunIc(c.x,c.z,c.y),lk=tn?0:lakeAt(c.x,c.z);if(lk&&groundT(c.x,c.z,c.y)<lk-.5){c.x+=Math.sin(c.yaw)*c.v*d*2;c.z+=Math.cos(c.yaw)*c.v*d*2;c.v=0}
  else if(!lk&&!tn){const dr=dereAt(c.x,c.z);if(dr){const wd=dr.su-groundT(c.x,c.z,c.y);if(wd>.03){c.v*=Math.exp(-d*(.9+Math.min(1.4,wd*1.4)));if(wd>.08&&Math.abs(c.v)>1.2&&Math.random()<d*6){halka(c.x,dr.su,c.z,.7);if(c==pl.car)snd.su(.18)}}}}
  if(bounds(c)){c.v*=Math.exp(-d*8);c.kx=c.kz=c.kw=0}place(c,d);
}
const motorHz=c=>c.ev?95+Math.abs(c.v)*21:c.eng==2?24+Math.abs(c.v)*3.4:c.eng==3?(c.dev||650)/23:(c.dev||900)/30;
/* ---------- römorka binme: karşılıklı iki sırada sekiz yer ---------- */
const RSIRA=[1.42,2.08,2.74,3.40],romorkDolu=()=>bales.some(b=>b.g.parent==tr.g);
function koltukYer(c,no){// no 1-3 araç içi, 4-11 römork
  if(no>3){const i=no-4,s=i%2?1:-1;return{ust:tr.g,x:s*.70,z:RSIRA[i>>1],ry:s*Math.PI/2,o:{x:0,y:1.31,z:0,rec:-.10,fx:.10,fy:.925,fz:-.40}}}
  const o=(c.kolt||KOLT(c))[no];return{ust:c.g,x:0,z:0,ry:0,o}}
const koltukVar=c=>c.iki?c.motor?[1]:[]:c.kind=='araba'?[1,2,3]:c.kind=='tir'?[1,2]:[],koltukNo=(c,no)=>no>3?c.kind=='traktor'?clamp(no,4,11):0:koltukVar(c).includes(no)?no:0;
function koltuk(c,no){const y=koltukYer(c,no),r=no>3;pl.yolcu={no,x:r?y.x:y.o.x,z:r?y.z:y.o.z,ry:y.ry};pl.car=c;pl.sit=null;y.ust.add(me);me.position.set(y.x,0,y.z);me.rotation.set(0,y.ry,0);me.an.o.seat=y.o;me.an.mode='yolcu';me.an.mw={yolcu:1};me.an.lookY=0}
function romorkSira(){const m=tr.g.sira;if(m)m.visible=!romorkDolu()}
function romorkBin(u,v){// en yakın boş yere otur
  const d=new Set(ODA?[...ON.p.values()].filter(q=>q.arac==cars[1]).map(q=>q.no):[]),L=[4,5,6,7,8,9,10,11].filter(n=>!d.has(n));if(!L.length){toast('Römork dolu, sekiz kişi oturuyor.');return}
  const uz=n=>Math.hypot((n%2?.7:-.7)-u,RSIRA[(n-4)>>1]-v);koltuk(cars[1],L.sort((a,b)=>uz(a)-uz(b))[0]);pl.cy=0;pl.pitch=-.14;snd.nz(.16,.12,320);const x=cars[1];toast((x.uz?x.uz.ad+' sürüyor, römorktasın':'Römorktasın')+ipucu(['F','in'],['V','kamera']),'n',2800)}
function binilecek(){// yakındaki araç ya da römork: yazısı ve işi
  if(pl.car||pl.sit)return null;if(!cars[1]?.koyde&&Math.abs(tr.g.position.y-pl.y)<2&&!romorkDolu()){const s=Math.sin(tr.yaw),k=Math.cos(tr.yaw),dx=pl.x-tr.x,dz=pl.z-tr.z,u=dx*k-dz*s,v=dx*s+dz*k;if(Math.abs(u)<2.3&&v>.85&&v<5.4)return{l:'Römorka bin',f:()=>romorkBin(u,v)}}
  const c=near(cars.filter(c=>!c.koyde));return c&&Math.hypot(c.x-pl.x,c.z-pl.z)<3.6&&Math.abs(c.y-pl.y)<2?{l:ODA&&c.uz?onYanYazi(c):c.name+(c.ek||'e bin'),f:()=>enter(c)}:null}
function enter(c){if(ODA&&!onBin(c))return;pl.car=c;pl.sit=null;c.g.add(me);me.position.set(0,0,0);me.rotation.set(0,0,0);me.an.o.seat=c.rig;me.an.mode=c.poz||'sur';me.an.mw={[me.an.mode]:1};me.an.lookY=0;pl.cy=0;pl.pitch=c.kind=='tir'?-.2:-.12;c.iki?snd.nz(.12,.10,420):snd.door();if(c.eng)toast(c.name+ipucu(['F','in'],['H','korna']),'n',2200);else toast('Bisiklet · Shift ile yüklen, yokuşta yavaşlar','n',2600)}
function leave(q){const c=pl.car;if(!c)return;const yo=pl.yolcu,rm=yo&&yo.no>3,b=rm?{x:tr.x,z:tr.z,yaw:tr.yaw,Wd:1.96}:c;scene.add(me);pl.car=null;pl.yolcu=null;const s=Math.sin(b.yaw),k=Math.cos(b.yaw);for(const o of yo&&yo.x>0?[1,-1]:[-1,1]){const dz=rm?yo.z:c.giris||(yo&&yo.no>1?.95:0),p={x:b.x+k*(b.Wd*.5+.75)*o+s*dz,z:b.z-s*(b.Wd*.5+.75)*o+k*dz};pl.x=p.x;pl.z=p.z;if(!pushOut({...p},.3,c.y)&&!treePush({...p},.3))break}pl.y=groundT(pl.x,pl.z,c.y);pl.yaw=b.yaw;pl.vx=pl.vz=0;me.position.set(pl.x,pl.y,pl.z);me.rotation.set(0,c.yaw,0);me.an.mode='gez';me.an.mw={gez:1};me.an.v=0;basGizle(false);if(c.iki)place(c,0);else if(!q)snd.door()}
function surucu(d,c=pl.car,a=me.an,uz){a.st=damp(a.st||0,c.st/(c.iki?1:.55),10,d);if(c.dir)c.dir.rotation.z=a.st*1.9;if(c.iki){a.st=c.st;a.yat=c.ro;a.yer=damp(a.yer||0,Math.abs(c.v)<.8?1:0,7,d)}a.shake=Math.min(1,Math.abs(c.v)/8)*(c.eng==2?2:.6);a.lookX=0;a.lookY=damp(a.lookY,0,5,d);if(c.kind=='bisiklet'){const on=uz?c.v>.6:K.KeyW||K.ArrowUp||joy.y<0,st=on&&(!uz&&K.ShiftLeft||c.pi>.05)?1:0;a.stand=damp(a.stand||0,st,4,d);c.pd=damp(c.pd||0,on?clamp(c.v*1.05,4.2,10.5):0,3,d);a.crank=((a.crank||0)+c.pd*d)%(TAU*8);c.crank.rotation.x=-a.crank;c.ped.forEach((m,i)=>{const q=a.crank+(i?Math.PI:0);m.position.set(i?.115:-.115,.28+Math.cos(q)*.165,-.02-Math.sin(q)*.165);m.rotation.x=-.12-.22*Math.sin(q+.5)})}}
const bounds=p=>{const a=p.x,b=p.z;p.x=clamp(p.x,X0+60,X1-60);p.z=clamp(p.z,Z0+60,Z1-60);const k=a!=p.x||b!=p.z;if(k&&T0-(bounds.t||-9)>6){bounds.t=T0;toast('Haritanın sınırı burası. Gerisi başka hikâye.')}return k};
// Ortak zaman: online'da odanın saati, yalnızken bu oturumun süresi. Trafik ve hayvanlar buna göre yürür, herkes aynısını görür.
const DT=()=>ODA&&ON.h?saat()%86400:T0,karma=(a,b=0)=>{let h=Math.imul(a+40503|0,374761393)^Math.imul(b|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

/* ---------- oyuncu ---------- */
const nearH=(x,z)=>KOY&&x>-25&&x<22&&z>-48&&z<-14;
function solidPush(p,r,feet,h=1.7){let hit=0;if(!nearH(p.x,p.z))return 0;for(const s of solids){if(!s.on||s.y1<feet+.45||s.y0>feet+h)continue;const cx=clamp(p.x,s.x0,s.x1),cz=clamp(p.z,s.z0,s.z1),dx=p.x-cx,dz=p.z-cz,d=dx*dx+dz*dz;if(d<r*r){hit=1;if(d>1e-8){const l=Math.sqrt(d);p.x=cx+dx/l*r;p.z=cz+dz/l*r}else{const a=[p.x-s.x0,s.x1-p.x,p.z-s.z0,s.z1-p.z],m=Math.min(...a),i=a.indexOf(m);if(i==0)p.x=s.x0-r;else if(i==1)p.x=s.x1+r;else if(i==2)p.z=s.z0-r;else p.z=s.z1+r}}}return hit}
function groundP(x,z,feet){let g=groundT(x,z,feet);if(nearH(x,z))for(const f of floors){if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue;const y=f.r===null?f.y:lerp(f.y,f.r,(x-f.x0)/(f.x1-f.x0));if(y<=feet+.55&&y>g)g=y}const bs=BAS.get(Math.floor(x/20)*5000+Math.floor(z/20));if(bs)for(const o of bs){if(o.y>feet+.55||o.y<=g)continue;const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c-dz*o.s)<o.w&&Math.abs(dx*o.s+dz*o.c)<o.d)g=o.y}return g}
function tp(x,z,yaw){[pl.x,pl.z]=[x,z];pl.yuz=false;pl.der=0;pl.y=groundT(x,z);pl.yaw=yaw??pl.yaw;pl.vy=0;updTrees(x,z,1)}
let stepA=0;
function walk(d){
  const an=me.an;if(pl.sit){if(K.KeyW||K.KeyS||K.KeyA||K.KeyD||K.Space||joy.x||joy.y)kalk();else{an.mode='otur';an.o.yuk=.42;me.position.set(pl.x,pl.y,pl.z);me.rotation.y=pl.sit.ry;an.lookY=clamp(wrap(pl.yaw-me.rotation.y),-1.1,1.1);an.lookX=clamp(-pl.pitch,-.5,.5);return}}
  if(touch&&!PAD.on){pl.don=joy.x?Math.min(1,(pl.don||0)+d*3.2):0;if(joy.x){pl.yaw=wrap(pl.yaw-joy.x*d*lerp(1.1,2.5,pl.don));if(!joy.y&&pl.sp<.4)me.rotation.y+=wrap(pl.yaw-me.rotation.y)*(1-Math.exp(-d*7))}}
  let fx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+(touch&&!PAD.on?0:joy.x||0),fz=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0)+(joy.y||0);const L=Math.hypot(fx,fz);if(L>1){fx/=L;fz/=L}
  const run=K.ShiftLeft||K.ShiftRight,ins=inHouse(),sp=L>.05?(PAD.on?Math.min(1,.3+L*.75):1)*(pl.yuz?(run?3.1:1.45):(run?(ins?3.2:6.6)*(pl.hizK||1):(ins?1.7:2.1))*(1-.62*clamp((pl.der||0)/1.2,0,1))):0;
  // hız vektörü ivmelenir ve yavaşlar; gövde hareket yönüne yumuşak döner
  const s=Math.sin(pl.yaw),c=Math.cos(pl.yaw),ux=(fx*c+fz*s),uz=(-fx*s+fz*c),acc=pl.yuz?(L>.05?2.6:1.5):pl.gr?(L>.05?9:12):2.5;pl.vx=pl.vx||0;pl.vz=pl.vz||0;let ax=ux*sp-pl.vx,az=uz*sp-pl.vz;const al=Math.hypot(ax,az),am=Math.min(al,acc*(1+pl.sp*.35)*d);if(al>1e-5){pl.vx+=ax/al*am;pl.vz+=az/al*am}
  const v0=Math.hypot(pl.vx,pl.vz),ox=pl.x,oz=pl.z;if(v0>.02){const sl=pl.yuz||tunIc(pl.x,pl.z,pl.y)?1:clamp(1-(H(pl.x+pl.vx/v0,pl.z+pl.vz/v0)-H(pl.x,pl.z))*.9,.3,1.1);pl.x+=pl.vx*d*sl;pl.z+=pl.vz*d*sl;if(L>.05){const q=wrap(Math.atan2(-pl.vx,-pl.vz)-me.rotation.y),st=q*(1-Math.exp(-d*(pl.yuz?4:10)));me.rotation.y+=st;pl.turn=damp(pl.turn||0,st/Math.max(d,.001),8,d)}}else pl.turn=0;
  pushOut(pl,.32,pl.y);treePush(pl,.25,pl.y);solidPush(pl,.28,pl.y);for(const k of cars)if(k!=pl.car&&!k.koyde){const dx=pl.x-k.x,dz=pl.z-k.z,cs=Math.cos(k.yaw),sn=Math.sin(k.yaw),u=dx*cs-dz*sn,v=dx*sn+dz*cs,a=k.Wd/2+.25-Math.abs(u),b=k.L/2+.2-Math.abs(v);if(a>0&&b>0){let U2=u,V2=v;if(a<b)U2=Math.sign(u||1)*(k.Wd/2+.25);else V2=Math.sign(v||1)*(k.L/2+.2);pl.x=k.x+U2*cs+V2*sn;pl.z=k.z-U2*sn+V2*cs}}treyIn(pl,.28);
  bounds(pl);const tn=tunIc(pl.x,pl.z,pl.y),dr=tn?null:dereAt(pl.x,pl.z),lk=!tn&&lakeAt(pl.x,pl.z)||(dr?dr.su:0),g=groundP(pl.x,pl.z,pl.y),der=pl.der=lk?Math.max(0,lk-g):0;
  if(pl.yuz?der<YUZ-.12:der>YUZ&&pl.y<lk-YUZ+.05){pl.yuz=!pl.yuz;if(pl.yuz){suGir(lk);pl.gr=false}else{pl.gr=true;pl.vy=0;pl.y=Math.max(g,pl.y)}}
  if(pl.yuz){yuzTick(d,lk,ox,oz,v0,sp);return}
  if(pl.gr&&K.Space&&!mode){pl.vy=4.6*(1-.4*clamp(der,0,1));pl.gr=false}pl.vy-=13*d;pl.y+=pl.vy*d;if(pl.y<=g||(pl.gr&&pl.y-g<.5&&pl.vy<=0)){if(!pl.gr&&der>.15)sicra(pl.x,lk,pl.z,.7);pl.y=pl.y<g?Math.min(g,pl.y+Math.max(4*d,(g-pl.y)*Math.min(1,d*18))):lerp(pl.y,g,Math.min(1,d*18));pl.vy=0;pl.gr=true}else if(pl.y>g+.05)pl.gr=false;
  const rv=Math.min(Math.hypot(pl.x-ox,pl.z-oz)/Math.max(d,.001),v0);pl.sp=damp(pl.sp,rv,16,d);if(v0>rv+1.5){pl.vx*=.8;pl.vz*=.8}me.position.set(pl.x,pl.y,pl.z);
  an.mode=!pl.gr&&pl.y>g+.12?'hava':'gez';an.vy=pl.vy;an.v=pl.sp;an.run=damp(an.run,sm(2.6,4.4,pl.sp),8,d);an.lean=damp(an.lean,clamp((sp-pl.sp)*.035,-.08,.12),6,d);bak(an,d);me.rotation.z=damp(me.rotation.z,clamp((pl.turn||0)*pl.sp*.006,-.14,.14),8,d);
  ayakYer(me,an,d,true);const hf=an.ph<.5?0:1;if(pl.sp>.35&&pl.gr&&hf!=stepA){stepA=hf;if(der>.06){snd.su(.25+Math.min(.5,der*.5));halka(pl.x,lk,pl.z,.35+der*.5);if(der<.7&&pl.sp>2.5)sicra(pl.x,lk,pl.z,.25)}else if(pl.sp>.5){const rd=roadAt(pl.x,pl.z,pl.y);snd.step(ins||window.KOSTU&&KOSTU.ic?1:rd?(rd[5]<3?1:0):(S.winter||nearH(pl.x,pl.z)?0:2))}}
}
function bak(an,d){const f0=wrap(pl.yaw-me.rotation.y);an.lookY=damp(an.lookY,Math.abs(f0)<2?clamp(f0,-.95,.95)*(pl.sp>.4?.45:1):0,6,d);an.lookX=damp(an.lookX,clamp(-pl.pitch*.6,-.35,.45),6,d)}
/* ---------- yüzme ---------- */
const YUZ=1.25,halk=[],dam=[];let halG,damP;// YUZ: ayağın yerden kesildiği derinlik
function suKur(){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(const[r,w,a]of[[56,5,.9],[40,4,.5],[26,3,.25]]){x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=w;x.beginPath();x.arc(64,64,r,0,TAU);x.stroke()}const t=new THREE.CanvasTexture(c);halG=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  for(let i=0;i<22;i++){const m=new THREE.Mesh(halG,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:0,color:0xdfeef2}));m.visible=false;m.renderOrder=3;scene.add(m);halk.push({m,t:9,k:1})}
  const g=new THREE.BufferGeometry(),p=new Float32Array(70*3).fill(-999);g.setAttribute('position',new THREE.BufferAttribute(p,3));damP=new THREE.Points(g,new THREE.PointsMaterial({color:0xeaf4f7,size:.055,transparent:true,opacity:.85,depthWrite:false}));damP.frustumCulled=false;damP.renderOrder=4;scene.add(damP);for(let i=0;i<70;i++)dam.push({y:-999,l:0})}
let halI=0,damI=0;
function halka(x,y,z,k=1){if(!halG)suKur();const h=halk[halI++%halk.length];h.t=0;h.k=k;h.m.position.set(x,y+.025,z);h.m.visible=true}
function sicra(x,y,z,k=1){if(!halG)suKur();snd.su(k);halka(x,y,z,.8+k);for(let i=0;i<10+24*k;i++){const q=dam[damI++%dam.length],a=Math.random()*TAU,v=.5+Math.random()*1.7*k;Object.assign(q,{x:x+Math.cos(a)*.15,y:y+.03,z:z+Math.sin(a)*.15,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:1.2+Math.random()*3*k,l:(lakeAt(x,z)||dereAt(x,z))?y:-999})}}
function suTick(d){if(!halG)return;for(const h of halk)if(h.m.visible){h.t+=d;const u=h.t/1.7;if(u>=1){h.m.visible=false;continue}const s=h.k*(.25+1.5*u);h.m.scale.set(s,1,s);h.m.material.opacity=.42*(1-u)*(1-u)}
  const p=damP.geometry.attributes.position;let n=0;for(let i=0;i<dam.length;i++){const q=dam[i];if(q.y>-900){q.vy-=9.8*d;q.x+=q.vx*d;q.y+=q.vy*d;q.z+=q.vz*d;if(q.y<q.l&&q.vy<0)q.y=-999;p.setXYZ(i,q.x,q.y,q.z);n++}}if(n||damP.n){p.needsUpdate=true;damP.n=n}}
function suGir(lk){const h=clamp(-pl.vy/7,0,1.2);sicra(pl.x,lk,pl.z,.35+h);me.an.ph=0;if(!S.yuzdu){S.yuzdu=1;toast(S.winter?'Kışın ortasında baraja girdin. Köyde bir hafta bunu konuşurlar.':'Yüzüyorsun. '+(touch?'Koş düğmesi':'Shift')+' ile kulaç atarsın.','n',5200)}else if(S.winter)toast('Su buz gibi!')}
function yuzTick(d,lk,ox,oz,v0,sp){
  const an=me.an,hd=lk-YUZ;if(hd-pl.y>1.6)pl.y=hd-1.6;pl.vy=clamp(pl.vy,-6,4);pl.vy+=((hd-pl.y)*26-pl.vy*5.5)*d;pl.y+=pl.vy*d;pl.gr=false;
  const rv=Math.min(Math.hypot(pl.x-ox,pl.z-oz)/Math.max(d,.001),v0);pl.sp=damp(pl.sp,rv,10,d);if(v0>rv+1.5){pl.vx*=.8;pl.vz*=.8}
  an.mode='yuz';an.v=pl.sp;an.run=damp(an.run,sm(1.7,2.5,pl.sp),4,d);an.dipT=0;an.gy[0]=an.gy[1]=0;bak(an,d);me.position.set(pl.x,pl.y,pl.z);me.rotation.z=damp(me.rotation.z,0,8,d);
  const s=Math.sin(me.rotation.y),c=Math.cos(me.rotation.y),w=sm(.12,.95,pl.sp),kul=an.run>.5;pl.su=(pl.su||0)-d;
  // köpük: kol çekişinde ve ayak vuruşunda
  const h=kul?(an.ph*2|0):(an.ph>.12&&an.ph<.6?1:0);if(w>.4&&h!=pl.sh){pl.sh=h;if(kul){const y=(an.ph*2|0)?1:-1,u=.95,v=y*.22;halka(pl.x-s*u+c*v,lk,pl.z-c*u-s*v,.5);sicra(pl.x+s*.95,lk,pl.z+c*.95,.16);snd.su(.42)}else if(h){halka(pl.x-s*.7,lk,pl.z-c*.7,.75);snd.su(.3)}}
  if(pl.su<0){pl.su=w>.3?.33:.95;halka(pl.x+(w>.3?s*.2:0),lk,pl.z+(w>.3?c*.2:0),w>.3?.75:.6);if(w<.3&&Math.random()<.5)snd.su(.14)}
}
function kalk(){pl.sit=null;pl.z+=pl.z<-28?-.8:.7;me.an.mode='gez'}
function ayakYer(g,an,d,pl_){// ayak altındaki eğim ve basamak
  const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);let lo=0;for(let k=0;k<2;k++){const f=an.foot[k],x=g.position.x+f.x*c+f.z*s,z=g.position.z-f.x*s+f.z*c,y=clamp((pl_?groundP(x,z,g.position.y+.1):groundT(x,z))-g.position.y,-.28,.28);an.gy[k]=damp(an.gy[k],y,16,d);lo=Math.min(lo,an.gy[k])}an.dipT=lo*.85}
const camP=new V3,ray=new V3;let scope=false;
function blocked(p){if(nearH(p.x,p.z)){for(const s of solids)if(s.on&&!s.low&&!s.thin&&p.x>s.x0-.14&&p.x<s.x1+.14&&p.y>s.y0-.1&&p.y<s.y1+.1&&p.z>s.z0-.14&&p.z<s.z1+.14)return true;for(const f of floors)if(f.r===null&&p.x>f.x0&&p.x<f.x1&&p.z>f.z0&&p.z<f.z1&&Math.abs(p.y-f.y+.1)<.22&&f.y>HY+1)return true}const b=insideB(p.x,p.z,p.y);return !!b||!!window.KOSTU&&!!KOSTU.engel&&KOSTU.engel(p)||otoIc(p)||treyKapali(p.x,p.y,p.z)||p.y<H(p.x,p.z)+.25}
function reachCam(ox,oy,oz,dx,dy,dz,D){// engele kadar olan mesafe: önce kaba tara, sonra ikiye bölerek kesinleştir
  let a=.35,b=a;for(;b<D;b+=.18){ray.set(ox+dx*b,oy+dy*b,oz+dz*b);if(blocked(ray))break;a=b}if(b>=D)return D;for(let i=0;i<6;i++){const m=(a+b)/2;ray.set(ox+dx*m,oy+dy*m,oz+dz*m);blocked(ray)?b=m:a=m}return Math.max(.35,a-.12)}
// araç içinden bakış: göz sürücünün göz hizasında, kamera araçla birlikte eğilir
const kamQ=new THREE.Quaternion(),kamE=new THREE.Euler(0,0,0,'YXZ'),_camE=new THREE.Euler(0,0,0,'YXZ'),_rmC={x:0,y:0,z:0,yaw:0,v:0,cam:[6.4,2.9],eye:1.96},_icE=[0,0,0];
function icKam(c,rm,q,d){
  const g=rm?tr.g:pl.car.g,y=pl.yolcu,k=pl.car,o=y&&!rm?koltukYer(k,y.no).o:null;
  let ex,ey,ez;
  if(rm){ex=y.x;ey=2.02;ez=y.z}
  else if(o){ex=o.x;ey=o.goz||o.y+k.goz[1]-k.rig.y+(o.rec>-.3?.02:0);ez=o.z-(k.iki?.10:.06)}
  else{ex=k.goz[0];ey=k.goz[1];ez=k.goz[2]}
  pl.iv=damp(pl.iv||0,clamp((k.v-(pl.v0??k.v))/Math.max(d,.004),-9,6),5,d);pl.v0=k.v;// gaza basınca geri, frende öne esneme
  camP.set(ex,ey-Math.abs(pl.iv)*.0012,ez+pl.iv*.0045).applyQuaternion(g.quaternion).add(g.position);cam.position.copy(camP);cyaw=c.yaw;
  q.x=clamp(pl.pitch+(y?0:k.egim||0),-1.45,1.3);q.y=pl.cy;return k.iki?kamQ.setFromEuler(kamE.set(k.pi,k.yaw,k.ro*.45)):kamQ.copy(g.quaternion)}
let basG=null;function basGizle(on){// kendi başımız görüşü kapatmasın, gölgesi kalsın
  if(basG==on||!me.B)return;basG=on;me.B[BI.neck].scale.setScalar(on?.001:1);if(!me.bg){const m=me.bg=new THREE.Mesh(gSph,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.scale.set(.085,.12,.10);m.position.set(0,.36,-.03);m.castShadow=true;me.B[BI.chest].add(m)}me.bg.visible=on}
let tunSx=1e9,tunSz=1e9,tunK=0;// ağız kesiminin son güncellendiği yer, tünel karanlığı
function camera(d){
  const rm=pl.car&&pl.yolcu&&pl.yolcu.no>3;let c=pl.car;if(rm){_rmC.x=tr.x;_rmC.y=tr.g.position.y;_rmC.z=tr.z;_rmC.yaw=tr.yaw;_rmC.v=pl.car.v;c=_rmC}
  const q=_camE.set(pl.pitch,0,0);let fov=62,govQ=null;for(let i=0;i<cars.length;i++){const k=cars[i],ic=!!(pl.first&&pl.car==k);if(k.cam_)k.cam_.visible=!ic;if(k.gos)k.gos.visible=pl.car==k}IC.value=lerp(.03,.42,U.night?1-U.night.value:1);TIC.value=pl.first&&pl.car&&pl.car.eng==3?IC.value*1.5:0;if(pl.car)gosTick(pl.car);
  if(c){pl.cy=pl.cy||0;if(!drag&&T0-lastLook>1.6)pl.cy*=Math.exp(-d*2.2);const y=c.yaw+pl.cy;q.y=y;if(pl.first){govQ=icKam(c,rm,q,d);basGizle(true);me.visible=true}
    else{basGizle(false);me.visible=true;const D=c.cam[0]+Math.abs(c.v)*.05,h=c.y+c.cam[1];const yy=camYaw(y,d);q.y=yy;const p=Math.min(pl.pitch,.25);ray.set(c.x+Math.sin(yy)*D*Math.cos(p),h-Math.sin(p)*D,c.z+Math.cos(yy)*D*Math.cos(p));if(!(!KOY&&window.OTOYOL&&OTOYOL.hazir&&OTOYOL.tunelKam(c.x,c.z,c.y,ray)))ray.y=Math.max(ray.y,groundT(ray.x,ray.z,c.y)+.6);cam.position.copy(ray)}fov=(!pl.first?62:c.iki?80:66)+Math.min(26,Math.abs(c.v)*.35)}
  else{basGizle(false);const fp=pl.first||inHouse()||scope;q.y=pl.yaw;const ey=pl.sit?1.12:1.62;me.visible=!fp;if(fp&&mode!='halay')cam.position.set(pl.x,lerp(cam.position.y,pl.y+ey+Math.sin(me.an.ph*TAU*2)*.016*Math.min(1,pl.sp),Math.abs(cam.position.y-pl.y-ey)>1.2?1:1-Math.exp(-d*20)),pl.z);
    else{me.visible=true;if(mode=='halay')q.set(-.12,0,0);const D=mode=='halay'?7.5:4.1,s=Math.sin(q.y),k=Math.cos(q.y),cp=Math.cos(q.x),sn=Math.sin(q.x);const om=window.KOSTU&&KOSTU.ic?.12:.42,ox=mode=='halay'?halP[0]:pl.x+k*om,oz=mode=='halay'?halP[1]:pl.z-s*om,oy=(mode=='halay'?H(...halP):pl.y)+1.62;const tn=mode!='halay'&&tunIc(pl.x,pl.z,pl.y),r=tn?D:reachCam(ox,oy,oz,s*cp,-sn,k*cp,D);camR=damp(camR,r,r<camR?16:3.5,d);cam.position.set(ox+s*cp*camR,oy-sn*camR,oz+k*cp*camR);if(window.KOSTU&&KOSTU.ic){if(r<camR){camR=r;cam.position.set(ox+s*cp*r,oy-sn*r,oz+k*cp*r)}if(camR<.75)cam.position.set(pl.x,oy,pl.z)}if(!tn){const dr=dereAt(cam.position.x,cam.position.z),l=lakeAt(cam.position.x,cam.position.z)||(dr?dr.su:0);if(l)cam.position.y=Math.max(cam.position.y,l+.38)}if(!KOY&&mode!='halay'&&window.OTOYOL&&OTOYOL.hazir)OTOYOL.tunelKam(pl.x,pl.z,pl.y,cam.position);if(camR<.75)me.visible=false}}
  if(pl.sars>.002){const s=pl.sars;cam.position.x+=Math.sin(T0*71)*s*.5;cam.position.y+=Math.sin(T0*93+1)*s*.4;q.z+=Math.sin(T0*64)*s*.05;pl.sars*=Math.exp(-d*6)}
  if(scope)fov=9;cam.quaternion.setFromEuler(q);if(govQ)cam.quaternion.premultiply(govQ);if(Math.abs(cam.fov-fov)>.05){cam.fov=lerp(cam.fov,fov,1-Math.exp(-d*9));cam.updateProjectionMatrix()}
  if(!KOY&&window.OTOYOL&&OTOYOL.hazir&&Math.hypot(cam.position.x-tunSx,cam.position.z-tunSz)>25){tunSx=cam.position.x;tunSz=cam.position.z;OTOYOL.tunelAgizGuncelle(tunSx,tunSz)}
}
let camR=4,cyaw=null;function camYaw(y,d){if(cyaw===null)cyaw=y;let q=y-cyaw;q=Math.atan2(Math.sin(q),Math.cos(q));cyaw+=q*(1-Math.exp(-d*(drag?20:6)));return cyaw}

/* ---------- girdi ---------- */
let drag=false,lastLook=-9,joy={x:0,y:0};
// Tarayıcılar kilitli fareyi hızlı çevirirken bazen ters yönde sahte bir sıçrama bildirir: onu ele, kalanı kareye topla
const mb={x:0,y:0,e:0};
function look(dx,dy,m){if(m){if(Math.abs(dx)>90&&Math.abs(mb.e)>6&&Math.sign(dx)!=Math.sign(mb.e)){mb.e=0;return}if(Math.abs(dx)>700||Math.abs(dy)>700)return;mb.e=mb.e*.7+dx*.3}mb.x+=dx;mb.y+=dy}
function applyLook(d){if(!mb.x&&!mb.y){mb.e*=.8;return}const k=.0023*opt.fare*(scope?.18:1),mx=1.1,dx=clamp(mb.x*k,-mx,mx),dy=clamp(mb.y*k,-mx,mx);mb.x=mb.y=0;if(MEYDAN.bak&&MEYDAN.bak(dx,dy))return;if(pl.car){pl.cy=wrap((pl.cy||0)-dx);lastLook=T0}else pl.yaw=wrap(pl.yaw-dx);pl.pitch=clamp(pl.pitch-dy,-1.35,1.3)}
addEventListener('keydown',e=>{if(!play)return;if(/^Arrow/.test(e.code)&&!busy&&radArac()){e.preventDefault();if(!e.repeat||/Up|Down/.test(e.code))radTus(e.code);return}if(RAD.panel&&e.code=='Escape'){e.preventDefault();radPanel(false);return}if(e.repeat){if(/Arrow|Space/.test(e.code))e.preventDefault();return}if(!$('men').classList.contains('hid')){if(e.code=='Escape'){e.preventDefault();if(performance.now()-menT>350){menK=performance.now();closeMenu()}}return}if(/Arrow|Space|Tab/.test(e.code))e.preventDefault();K[e.code]=1;key(e.code)});
addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0});
function key(k){
  if(dlg){if(k=='KeyE'||k=='Space'||k=='Enter')nextLine();return}
  if(MEYDAN.tus&&MEYDAN.tus(k))return;
  if(k=='KeyM'||(k=='Escape'&&!$('har').classList.contains('hid')))return mapToggle();if(harAcik()||busy)return;
  if(mode=='otobus'){if(k=='KeyT'){sohAc();return}if(k=='KeyE'||k=='Space'||k=='Enter')sahneAtla();return}
  if(mode=='halay'){if(k=='KeyE'||k=='Space')beat();if(k=='Escape'){mode=null;me.an.mode='gez'}return}
  if(mode=='ant'){if(k=='KeyE'||k=='Escape'||k=='KeyF')mode=null;return}
  if(mode=='baraj'){barajTus(k);return}
  if(mode&&window.isTus&&isTus(k))return;
  if(k=='KeyE')interact();if(k=='KeyF'){if(pl.car)leave();else{const b=binilecek();if(b)b.f()}}
  if(k=='KeyV')pl.first=!pl.first;if(k=='KeyB'){scope=!scope&&!pl.car;show('dur',scope)}if(k=='KeyR')radPanel();if(k=='KeyT'||k=='Enter'&&ODA)sohAc();if(k=='Escape'||k=='KeyP')pause();
}
$('g').addEventListener('pointerdown',e=>{if(!play||busy)return;if(RAD.panel){radPanel(false);return}if(e.pointerType=='touch'){tl={id:e.pointerId,x:e.clientX,y:e.clientY};return}drag=true;lock()});let tl=null;
addEventListener('pointermove',e=>{if(!play||busy)return;if(e.pointerType=='touch'){if(tl&&tl.id==e.pointerId){look((e.clientX-tl.x)*2.2,(e.clientY-tl.y)*2.2);tl.x=e.clientX;tl.y=e.clientY}return}if(document.pointerLockElement||drag)look(e.movementX,e.movementY,1)});
addEventListener('pointerup',e=>{drag=false;if(tl&&tl.id==e.pointerId)tl=null});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&sohAcik()){lockWas=false;sohKapa();return}if(document.pointerLockElement&&busy&&!$('men').classList.contains('hid'))document.exitPointerLock();if(!document.pointerLockElement&&play&&!busy&&!dlg&&!mode&&!harAcik()&&lockWas&&!RAD.panel&&performance.now()-menK>350){if(yolHar)mapToggle();else pause()}lockWas=!!document.pointerLockElement});let lockWas=false;
let cur=null;const fw=new V3,tv=new V3;
function pick(){cur=null;let best=1e9;if(busy||mode)return;if(pl.car){if(cur=cikisTeklif())return;if(cur=window.isAracSec?.())return;if(pl.car.kind=='traktor'){const b=nearBal();if(S.q==17&&b&&Math.hypot(b.x-pl.car.x,b.z-pl.car.z)<5.5)cur={l:'Balyayı römorka yükle',f:()=>{balyaYukle(b,S.bales++);snd.nz(.25,.2,500);snd.coin()}};else if(S.q==18&&Math.hypot(tr.x-DROP[0],tr.z-DROP[1])<11)cur={l:'Balyaları indir',f:()=>{bales.forEach((b,i)=>stack(i));S.f.hasat=1;odul('yev',400,'Samanlık doldu, 400 ₺ yevmiye.');snd.nz(.4,.25,400);save()}}}return}
  if(pl.sit)return;cam.getWorldDirection(fw);const ey=pl.y+1.5;for(const o of IT){if(o.c&&!o.c())continue;const dx=o.p.x-pl.x,dz=o.p.z-pl.z,h=Math.hypot(dx,dz);if(h>o.r+.2||Math.abs(o.p.y-ey)>1.6)continue;tv.set(dx,(o.p.y-ey)*.6,dz).normalize();const a=tv.dot(fw);if(h>.7&&a<.25&&!o.her)continue;const s=h*.6-a*1.6;if(s<best){best=s;cur=o}}}
function interact(){if(pl.sit){kalk();return}if(cur){if(cur.p&&!pl.car&&!cur.l?.includes?.('otur')){me.worldToLocal(me.an.reach=cur.p.clone());me.an.reach.clampLength(0,2);me.an.rt=.62}cur.f();K.KeyE=0}}

/* ---------- harita ---------- */
let baseMap,mv={x:0,z:0,s:.12};
function makeMap(){const c=document.createElement('canvas'),W2=touch?2048:4096,H2=Math.round(W2*GZ/GX);c.width=W2;c.height=H2;const w=NX-1,q=NZ-1,g=c.getContext('2d'),im=g.createImageData(w,q),h0=KOY?840:0,hSpan=KOY?600:900;for(let j=0;j<q;j++)for(let i=0;i<w;i++){const k=j*NX+i,h=HH[k],s=clamp(.78+(HH[k+1]-h)*-.018+(HH[k+NX]-h)*-.018,.35,1.2),m=lakeM[k]&&h<W.L[lakeM[k]-1]+1,t=clamp((h-h0)/hSpan,0,1),o=(j*w+i)*4;const zc=zoneM?zoneM[Math.min(zoneH-1,(j/q*zoneH)|0)*zoneW+Math.min(zoneW-1,(i/w*zoneW)|0)]:0;const a=m?[72,126,162]:zc==3?[176,174,172]:zc==4?[158,154,166]:zc==5?[128,176,112]:[lerp(156,196,t)*s,lerp(176,170,t)*s,lerp(116,128,t)*s];im.data.set([...a,255],o)}
  const t=document.createElement('canvas');t.width=w;t.height=q;t.getContext('2d').putImageData(im,0,0);g.imageSmoothingQuality='high';g.drawImage(t,0,0,W2,H2);t.width=t.height=1;const kx=W2/GX,ky=H2/GZ;g.setTransform(kx,0,0,ky,-X0*kx,-Z0*ky);g.lineCap=g.lineJoin='round';for(const p of W.res){poly(g,p);g.fillStyle='#c98f6a88';g.fill()}g.fillStyle='#7a3f2e';for(const b of W.b)if(inB(b))g.fillRect(b[0]-7,-b[1]-7,14,14);g.strokeStyle='#4f86a6';for(const w of W.wat){g.lineWidth=Math.max(10,w[0]);line(g,w,1)}
  for(const[cl,w,co]of[[5,6,'#8a7a5a'],[4,7,'#8f7f60'],[3,10,'#f4efe2'],[2,12,'#fff'],[1,20,'#ffe9a8'],[0,36,'#d9542f']]){g.strokeStyle=co;g.lineWidth=w;for(const r of W.roads)if(r[0]==cl)line(g,r,3)}
  if(W.otoyol&&W.otoyol.hat){for(const o of W.otoyol.hat)if(o[0]<=2){g.strokeStyle=o[0]==1?'#158a47':'#1d7874';g.lineWidth=42;line(g,o,3)}}
  if(W.rails&&W.rails.length){g.strokeStyle='#4a525a';g.lineWidth=14;for(const r of W.rails)line(g,r,1)}
  if(W.trams&&W.trams.length){g.strokeStyle='#ffffff';g.lineWidth=30;for(const t of W.trams)line(g,t,2);g.strokeStyle='#00d2e8';g.lineWidth=18;for(const t of W.trams)line(g,t,2)}
  baseMap=c}
let yolHar=false,yhT=0;// yolHar: araçtayken harita şeffaf açılır, sürüş sürer
const harAcik=()=>!$('har').classList.contains('hid')&&!yolHar;// oyunu bekleten tam harita
function mapToggle(){
  const o=$('har').classList.contains('hid');
  if(o&&pl.car&&!mode&&!busy&&!mapSel){yolHar=true;$('har').classList.add('yol');$('har').querySelector('p').textContent=touch?'':PAD.on?'':'Tekerlek ya da + − ile yakınlaştır, M ile kapat';mv.s=opt.hs||.11;show('har',1);yolHarCiz();return}
  if(yolHar){yolHarKapa();lock();return}
  show('har',o);busy=o;if(!o)mapSel=null;if(o){document.exitPointerLock?.();mv.x=pl.x;mv.z=pl.z;$('har').querySelector('p').textContent=haritaYazi();drawMap()}else lock()}
function yolHarKapa(){yolHar=false;$('har').classList.remove('yol');show('har',0)}
function yolHarCiz(){const c=pl.car;yhT=touch?.12:.07;mv.x=c.x-Math.sin(c.yaw)*60/mv.s*.6;mv.z=c.z-Math.cos(c.yaw)*60/mv.s*.6;drawMap()}// gidilen yön biraz daha çok görünsün
function yolHarTick(d){if(!yolHar)return;if(!pl.car||busy||mode){yolHarKapa();return}if((yhT-=d)<0)yolHarCiz()}
function yolHarBoy(k){if(!yolHar)return;opt.hs=mv.s=clamp(mv.s*k,.03,1);yolHarCiz()}
addEventListener('wheel',e=>{if(yolHar)yolHarBoy(Math.exp(-e.deltaY*.0012))},{passive:true});addEventListener('keydown',e=>{if(yolHar&&/^(Numpad(Add|Subtract)|Equal|Minus|Slash)$/.test(e.code)||yolHar&&/^[-+*]$/.test(e.key))yolHarBoy(e.code=='NumpadAdd'||e.key=='+'||e.code=='Equal'?1.3:1/1.3)});
$('hya').onclick=()=>yolHarBoy(1.35);$('huz').onclick=()=>yolHarBoy(1/1.35);
$('hk').onclick=mapToggle;
function drawMap(){const c=$('har').firstChild,r=yolHar?Math.min(1.5,devicePixelRatio||1):devicePixelRatio||1,w=c.clientWidth,h=c.clientHeight,W2=w*r|0,H2=h*r|0;if(c.width!=W2||c.height!=H2){c.width=W2;c.height=H2}const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);if(yolHar)g.clearRect(0,0,w,h);else{g.fillStyle='#22303c';g.fillRect(0,0,w,h)}const s=mv.s,X=x=>w/2+(x-mv.x)*s,Y=z=>h/2+(z-mv.z)*s;g.imageSmoothingEnabled=true;g.drawImage(baseMap,X(X0),Y(Z0),GX*s,GZ*s);
  haritaIsaret(g,X,Y,s,w,h);
  if(ODA)onHarita(g,X,Y);
  g.save();g.translate(X(pl.x),Y(pl.z));g.rotate(-(pl.car?pl.car.yaw:pl.yaw));g.fillStyle='#fff';g.strokeStyle='#b3261e';g.lineWidth=3;g.beginPath();g.moveTo(0,-14);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();g.stroke();g.fill();g.restore();
  if(yolHar)return;const m=[100,200,500,1000,2000,5000].find(m=>m*s>90)||5000,x0=20,y0=h-26;g.fillStyle='#0e1a28d0';g.fillRect(x0-8,y0-24,m*s+16,36);g.fillStyle='#fff';g.fillRect(x0,y0,m*s,4);g.font='700 16px "Barlow Condensed"';g.textAlign='left';g.fillText(m<1000?m+' m':m/1000+' km',x0,y0-6);g.textAlign='right';g.font='13px Barlow';g.fillText('Harita verisi © OpenStreetMap katkıcıları (ODbL). Yükseklik: Terrain Tiles / SRTM',w-12,h-10)}
{const c=$('har').firstChild,ps=new Map();let mvd=0,pd=0;c.addEventListener('pointerdown',e=>{ps.set(e.pointerId,[e.clientX,e.clientY]);c.setPointerCapture(e.pointerId);mvd=0});c.addEventListener('pointermove',e=>{const p=ps.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];mvd+=Math.abs(dx)+Math.abs(dy);if(ps.size==1){mv.x-=dx/mv.s;mv.z-=dy/mv.s}p[0]=e.clientX;p[1]=e.clientY;if(ps.size==2){const[a,b]=[...ps.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)mv.s=clamp(mv.s*d/pd,.018,2);pd=d}drawMap()});
 c.addEventListener('pointerup',e=>{const e0=e;ps.delete(e.pointerId);pd=0;if(mvd<8)haritaSec(e.clientX,e.clientY)});c.addEventListener('wheel',e=>{e.preventDefault();mv.s=clamp(mv.s*Math.exp(-e.deltaY*.0012),.018,2);drawMap()},{passive:false})}
function haritaSec(X,Y){// yalnız otogarda otobüs için yer seçerken; köylere ancak otobüsle gidilir
  if(!mapSel)return;const c=$('har').firstChild,w=c.clientWidth,h=c.clientHeight;let e=null,b=46;for(const q of DUR){if(!q.yer||q.tip=='otogar')continue;const D=Math.hypot(w/2+(q.yer.x-mv.x)*mv.s-X,h/2+(q.yer.z-mv.z)*mv.s-Y);if(D<b){b=D;e=q}}if(e){const f=mapSel;mapToggle();f(e)}}
const miniBoy=()=>document.documentElement.style.setProperty('--mm',clamp(+opt.mm||1,.6,2));miniBoy();
const mmg=$('mm').getContext('2d'),_mSeen=new Set(),_mSg=[],_mBs=new Set(),_mAm=[],_mAp=[],_mCol=['#d9542f','#fff','#f7f2e4','#eee6d2','#c4b48e','#c4b48e'];
function mini(){const g=mmg,R=168,s=pl.car?.75:1.5,yaw=pl.car?pl.car.yaw:pl.yaw;g.setTransform(1,0,0,1,0,0);g.fillStyle=S.winter?'#cfd8df':'#9aa873';g.fillRect(0,0,336,336);g.translate(R,R);g.rotate(yaw);g.scale(s,s);g.translate(-pl.x,-pl.z);g.lineCap='round';const r=R/s*1.1;_mSeen.clear();_mSg.length=0;for(let i=Math.floor((pl.x-r)/40),i1=Math.floor((pl.x+r)/40);i<=i1;i++)for(let j=Math.floor((pl.z-r)/40),j1=Math.floor((pl.z+r)/40);j<=j1;j++){const l=rGrid.get(i*1000+j);if(l)for(let q=0;q<l.length;q++){const a=l[q];if(!_mSeen.has(a)){_mSeen.add(a);_mSg.push(a)}}}
  _mSg.sort((a,b)=>b[5]-a[5]);for(let i=0;i<_mSg.length;i++){const a=_mSg[i];g.strokeStyle=_mCol[a[5]];g.lineWidth=Math.max(a[4]*2,3);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.stroke()}
  g.fillStyle='#7a3f2e';_mBs.clear();for(let i=Math.floor((pl.x-r)/40),i1=Math.floor((pl.x+r)/40);i<=i1;i++)for(let j=Math.floor((pl.z-r)/40),j1=Math.floor((pl.z+r)/40);j<=j1;j++){const l=bGrid.get(i*1000+j);if(l)for(let q=0;q<l.length;q++){const b=l[q];if(!_mBs.has(b)&&!b.bar){_mBs.add(b);g.save();g.translate(b.x,b.z);g.rotate(-Math.atan2(b.s,b.c));g.fillRect(-b.w,-b.d,b.w*2,b.d*2);g.restore()}}}g.fillStyle='#d9593a';g.fillRect(HX-5.7,HZ-4.5,11.4,9);
  for(let i=0;i<DUR.length;i++){const q=DUR[i];if(Math.abs(q.x-pl.x)>r||Math.abs(q.z-pl.z)>r)continue;g.save();g.translate(q.sx||q.x,q.sz||q.z);g.rotate(-yaw);g.scale(1/s,1/s);g.fillStyle='#1c4f8f';g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.roundRect(-13,-13,26,26,5);g.fill();g.stroke();g.fillStyle='#fff';g.font='800 22px "Barlow Condensed"';g.textAlign='center';g.fillText('D',0,8);g.restore()}
  _mAm.length=0;const co=Math.cos(yaw),si=Math.sin(yaw);for(let i=0;i<cars.length;i++){const c=cars[i];if(c==pl.car||c.koyde)continue;let dx=(c.x-pl.x)*s,dz=(c.z-pl.z)*s,x=dx*co-dz*si,y=dx*si+dz*co;const l=Math.hypot(x,y);if(l>144){if(c!=cars[0])continue;x*=144/l;y*=144/l}let e=_mAp[_mAm.length];if(!e)e=_mAp[_mAm.length]={x:0,y:0,c:null};e.x=x;e.y=y;e.c=c;_mAm.push(e)}
  g.setTransform(1,0,0,1,0,0);for(let i=0;i<_mAm.length;i++){const e=_mAm[i];aracSimge(g,R+e.x,R+e.y,ARRENK(e.c.kind),e.c.kind,1.15)}
  for(let i=0;i<MEK.length;i++)MEK[i](g,s,yaw);if(ODA)onMini(g,s,yaw);const q=gorevde()?Q[S.q][2]():null;g.setTransform(1,0,0,1,0,0);if(q){let dx=(q.x-pl.x)*s,dz=(q.z-pl.z)*s,x=dx*co-dz*si,y=dx*si+dz*co;const l=Math.hypot(x,y);if(l>146){x*=146/l;y*=146/l}g.fillStyle='#ffcf3f';g.strokeStyle='#16202c';g.lineWidth=3;g.save();g.translate(R+x,R+y);g.rotate(Math.PI/4);g.fillRect(-9,-9,18,18);g.strokeRect(-9,-9,18,18);g.restore()}
  g.fillStyle='#fff';g.strokeStyle='#b3261e';g.lineWidth=4;g.beginPath();g.moveTo(R,R-15);g.lineTo(R+10,R+11);g.lineTo(R,R+5);g.lineTo(R-10,R+11);g.closePath();g.stroke();g.fill();const nx=R+Math.sin(yaw)*146,ny=R-Math.cos(yaw)*146;g.fillStyle='#b3261e';g.beginPath();g.arc(nx,ny,15,0,TAU);g.fill();g.fillStyle='#fff';g.font='800 22px "Barlow Condensed"';g.textAlign='center';g.fillText('K',nx,ny+8)}

/* ---------- döngü ---------- */
let _fd=0;
function _fGo(o,x,z,sp,ac=3){const d=_fd,dx=x-o.x,dz=z-o.z,l=Math.hypot(dx,dz),w=l>.12?Math.min(sp,l*2.2):0;o.vs=damp(o.vs||0,w,ac,d);if(l>.05){const q=wrap(Math.atan2(-dx,-dz)-o.r);o.r+=q*(1-Math.exp(-d*(3+o.vs)))*(o.vs>.05?1:0);const f=o.vs*d*Math.max(.15,Math.cos(clamp(q,-1.4,1.4)));o.x-=Math.sin(o.r)*f;o.z-=Math.cos(o.r)*f;if(l<.6){o.x+=dx*Math.min(1,d*2);o.z+=dz*Math.min(1,d*2)}}return l}
function _fDur(o){o.vs=damp(o.vs||0,0,6,_fd)}
function _fSet(o,g,k=1){const d=_fd,px=o.px??o.x,pz=o.pz??o.z,rv=Math.min(Math.hypot(o.x-px,o.z-pz)/Math.max(d,.001),14);o.px=o.x;o.pz=o.z;const lk=lakeAt(o.x,o.z),gy=groundT(o.x,o.z),yz=lk&&gy<lk-.62*k;g.position.set(o.x,yz?lk-.62*k+Math.sin(T0*3)*.02:gy,o.z);g.rotation.y=o.r;const a=g.an;if(yz&&rv>.3&&Math.random()<d*3)halka(o.x,lk,o.z,.5);a.v=damp(a.v,rv/k,12,d);const D2=Math.hypot(cam.position.x-o.x,cam.position.z-o.z);g.visible=D2<240;if(D2<110){if(a.L){if(D2<35&&!yz){o._gc=Math.cos(o.r);o._gs=Math.sin(o.r);o._gk=k;o._gy0=g.position.y;if(!o._gy)o._gy=(x,z)=>clamp((groundT(o.x+(x*o._gc+z*o._gs)*o._gk,o.z+(-x*o._gs+z*o._gc)*o._gk)-o._gy0)/o._gk,-.3,.3);a.gy=o._gy}else a.gy=null}a.update(d)}}
function followers(d,t){
  if(!KOY)return;_fd=d;
  // hızlanıp yavaşlayan, dönerek yürüyen hayvanlar; animasyon gerçek hıza bağlı
  if(!kopekTick(d,_fGo,_fDur,_fSet)){const D=dog.o,pd=Math.hypot(pl.x-D.x,pl.z-D.z),A=dog.an;
  if(dog.lead&&(dog.lead[2]-=d)>0){const l=dog.lead,a=Math.atan2(l[0]-pl.x,l[1]-pl.z);_fGo(D,pl.x+Math.sin(a)*9,pl.z+Math.cos(a)*9,6);D.idle=0}
  else if(dog.follow&&!(inHouse()||pl.y>groundT(pl.x,pl.z)+2&&!pl.yuz)&&pd>(D.vs>.3?2.3:3.6)){if(pd>220&&!pl.car){D.x=D.px=pl.x+Math.sin(pl.yaw)*14;D.z=D.pz=pl.z+Math.cos(pl.yaw)*14}const a=Math.atan2(D.x-pl.x,D.z-pl.z);_fGo(D,pl.x+Math.sin(a)*1.9,pl.z+Math.cos(a)*1.9,clamp(pd*1.0,1.6,pl.car?14:8.5));D.idle=0}
  else{_fDur(D);D.idle=(D.idle||0)+d;if(pd<6&&D.vs<.05){const q=wrap(Math.atan2(-(pl.x-D.x),-(pl.z-D.z))-D.r);A.lookY=damp(A.lookY,clamp(q,-1.1,1.1),3,d)}else A.lookY=damp(A.lookY,0,3,d)}
  A.sit=D.idle>3.5;A.mut=pd<3.5;treePush(D,.3);solidPush(D,.3,HY);_fSet(D,dog);dog.it.p.set(D.x,dog.position.y+1,D.z)}
  for(let i=0;i<lambs.length;i++){const l=lambs[i];if(l.fol){const P=kuzuPesi(l),q=Math.hypot(P.x-l.x,P.z-l.z),yw=P==pl?pl.yaw:P.g.rotation.y;if(q>60&&!(P==pl?pl.car:P.arac)){l.x=l.px=P.x+Math.sin(yw)*(7+i);l.z=l.pz=P.z+Math.cos(yw)*(7+i)}q>2.4+i?_fGo(l,P.x,P.z,clamp(q*.9,1,7)):_fDur(l)}else if(l.home&&Math.hypot(l.x-shepP[0]-8,l.z-shepP[1]+8)>3)_fGo(l,shepP[0]+8,shepP[1]-8,2);else{_fDur(l);if(Math.random()<d*.12&&Math.hypot(pl.x-l.x,pl.z-l.z)<50)snd.mee(1.5)}l.g.an.graze=!!l.home;_fSet(l,l.g,.58);l.it.p.set(l.x,l.g.position.y+.8,l.z)}
  const far=Math.hypot(pl.x,pl.z)>700;
  for(let fi=0;fi<flock.length;fi++){const o=flock[fi];if(far){o.g.visible=false;continue}{const i=o.i??(o.i=fi),n=Math.floor(t/(8+8*karma(i,1))+karma(i,2));if(n!==o.n){o.n=n;o.tx=o.hx+(karma(i,n*2+9)-.5)*(o.cow?4:12);o.tz=o.hz+(karma(i,n*2+10)-.5)*(o.cow?4:12);if(Math.hypot(pl.x-o.x,pl.z-o.z)<45&&Math.random()<.3)o.cow?snd.moo():snd.mee()}}const m=o.tx!==undefined&&Math.hypot(o.tx-o.x,o.tz-o.z)>.25;m?_fGo(o,o.tx,o.tz,o.cow?.6:.75,1.5):_fDur(o);o.g.an.graze=!m&&Math.sin(t*.13+o.hx*3)>-.65;_fSet(o,o.g);if(o.it)o.it.p.set(o.x,o.g.position.y+1.2,o.z)}
  for(let hi=0;hi<hens.length;hi++){const h=hens[hi];if(far){h.g.visible=false;continue}{const i=h.i??(h.i=hi+500),n=Math.floor(t/(2.5+3*karma(i,1))+karma(i,2));if(n!==h.n){h.n=n;h.go=[h.hx+(karma(i,n*2+9)-.5)*6,h.hz+(karma(i,n*2+10)-.5)*4]}}const m=h.go&&Math.hypot(h.go[0]-h.x,h.go[1]-h.z)>.15;m?_fGo(h,h.go[0],h.go[1],.75,6):_fDur(h);h.g.an.peck=!m;solidPush(h,.15,HY-.5);_fSet(h,h.g)}
  // köylüler
  talkT-=d;for(let i=0;i<npcs.length;i++){const n=npcs[i],g=n.g,D2=Math.hypot(cam.position.x-n.x,cam.position.z-n.z);g.visible=D2<200;if(D2>90)continue;const a=g.an,dx=pl.x-n.x,dz=pl.z-n.z,near_=Math.hypot(dx,dz)<5&&play,q=wrap(Math.atan2(-dx,-dz)-n.ry);if(!n.sit){n.yr=damp(n.yr??n.ry,n.face&&a.o.dur!='tezgah'?n.ry+q:n.ry,4,d);g.rotation.y=n.yr}const lk=wrap(Math.atan2(-dx,-dz)-g.rotation.y);a.lookY=damp(a.lookY,near_&&Math.abs(lk)<1.9?clamp(lk,-1.05,1.05):Math.sin(t*.31+n.x)*.3,3,d);a.lookX=damp(a.lookX,near_?0:.03,3,d);a.talk=!!(dlg&&dlg.who==n&&talkT>0);if(!n.sit&&!n.duz)ayakYer(g,a,d,false);a.update(d)}
  if(halay.length&&halay[0].visible&&Math.hypot(cam.position.x-halP[0],cam.position.z-halP[1])<110)for(let i=0;i<halay.length;i++)halay[i].an.update(d);
}
function tvTick(t){const v=house.tv;v.m.color.setHex(v.on?0xffffff:0x15181c);if(!v.on||Math.hypot(pl.x-HX,pl.z-HZ)>9)return;const g=v.g,q=S.f.ant?1:mode=='ant'?sig():.06;
  g.fillStyle='#0f2a52';g.fillRect(0,0,256,192);const p=Math.floor(t/9)%3;g.textAlign='center';if(p==0){g.fillStyle='#7ba36a';g.beginPath();g.moveTo(0,150);g.lineTo(60,90);g.lineTo(110,130);g.lineTo(180,70);g.lineTo(256,140);g.lineTo(256,192);g.lineTo(0,192);g.fill();g.fillStyle='#ffd34a';g.beginPath();g.arc(200,44,20,0,TAU);g.fill();g.fillStyle='#fff';g.font='800 24px "Barlow Condensed"';g.fillText('HAVA DURUMU',90,30);g.font='800 54px "Barlow Condensed"';g.fillText(temp()+'°',80,88);g.font='700 20px "Barlow Condensed"';g.fillText('Suşehri',80,112)}
  else if(p==1){g.fillStyle='#8f2b24';g.fillRect(0,0,256,150);for(let i=0;i<6;i++){const x=34+i*38,b=Math.sin(t*8+i*3.1)*6;g.fillStyle=['#fff','#ffd34a','#9fd0e0'][i%3];g.fillRect(x-9,64+b,18,42);g.beginPath();g.arc(x,54+b,10,0,TAU);g.fill();g.fillRect(x-8,104+b,6,30);g.fillRect(x+3,104-b,6,30);g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(x-19,60);g.lineTo(x+19,60);g.stroke()}g.fillStyle='#fff';g.font='700 20px "Barlow Condensed"';g.fillText('Sivas halayları',128,176)}
  else{g.fillStyle='#24426b';g.fillRect(0,0,256,192);g.fillStyle='#d9a27e';g.beginPath();g.arc(128,66,26,0,TAU);g.fill();g.fillStyle='#22252b';g.fillRect(88,94,80,60);g.fillRect(102,38,52,16);g.fillStyle='#fff';g.fillRect(0,146,256,46);g.fillStyle='#8f2b24';g.font='700 18px "Barlow Condensed"';g.textAlign='left';g.fillText('Yeniköy\'de çanak anten tamir edildi, köy halkı rahat bir nefes aldı',250-(t*46)%700,174)}
  if(q<.98){const im=g.getImageData(0,0,256,192),d=im.data;for(let i=0;i<d.length;i+=4){const n=Math.random()*255,a=1-q;d[i]=lerp(d[i],n,a);d[i+1]=lerp(d[i+1],n,a);d[i+2]=lerp(d[i+2],n,a)}g.putImageData(im,0,0)}v.t.needsUpdate=true}
const azi=()=>((-house.dish.rotation.y*180/Math.PI)%360+360)%360,sig=()=>{const a=Math.abs(azi()-174);return Math.exp(-((Math.min(a,360-a)/13)**2))};
let antT=0,antS=0;
function antTick(d){if(mode!='ant')return;const s=(K.KeyD||K.ArrowRight||joy.x>.3?1:0)-(K.KeyA||K.ArrowLeft||joy.x<-.3?1:0);house.dish.rotation.y-=s*d*.45;const q=sig();antT-=d;if(antT<0&&!S.f.ant){antT=2.6;toast('Aşağıdan: "'+(q>.9?'Tamam, bırak! Oynatma!':q>.45?'Geliyor geliyor, azıcık daha!':q<antS?'Yok, bozuldu, geri çevir!':['Yok, daha gelmedi!','Kar yağıyor hâlâ!','Biraz daha çevir!'][Math.random()*3|0])+'"','n',2300);antS=q}
  if(q>.965&&!s&&!S.f.ant){S.f.ant=1;mode=null;toast('174°, Türksat 42° Doğu. Görüntü geldi!','k');snd.ok();save()}}
const temp=()=>{const k=.5-.5*Math.cos((S.t-4)/24*TAU);const b=S.winter?(KOY?lerp(-14,-2,k):lerp(1,9,k)):(KOY?lerp(12,29,k):lerp(18,31,k));return Math.round(b-(clamp(H(clamp(pl.x,X0,X1),clamp(pl.z,Z0,Z1)),0,2000)-(KOY?891:40))*.0065)};
let snowP;
function makeSnow(){const n=2600,p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=Math.random()*40;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));snowP=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,o:{value:0},l:{value:1}},vertexShader:'uniform float t;void main(){vec3 p=position;p.y-=t*1.7;p.x+=sin(t*.6+position.z)*.8+t*.7;vec3 q=mod(p-cameraPosition,40.)-20.;vec4 m=viewMatrix*vec4(q+cameraPosition,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(70./-m.z,1.5,9.);}',fragmentShader:'uniform float o,l;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(l),smoothstep(.5,.1,d)*o);}'}));snowP.frustumCulled=false;scene.add(snowP)}
let hudT=0,head;const spos=new V3;
function setupPlaces(){
  places=W.places.map(p=>({x:p[0],z:-p[1],n:p[2],r:p[3]=='town'?750:300,t:p[3],km:p[4]}));if(KOY)places.push({x:0,z:0,n:'Yeniköy',r:260,km:5.1});else for(const[x,z,n,r]of BOLGE.yerler||[])places.push({x,z,n,r,b:1});if(KOY)for(const[x,z,n,r]of[[-552,981,'Solak Höyüğü',90],[-2341,-1857,'Göllüköy Höyüğü',120],[4030,-7502,'Kılıçkaya Barajı',330],[-5450,-6010,'Çamlıgöze Barajı',330],[-4810,-49,'Suşehri Otogarı',110]])places.push({x,z,n,r,b:1,...(n=='Kılıçkaya Barajı'?{km:18.3,dx:3863,dz:-8030}:n=='Çamlıgöze Barajı'?{km:9.3}:{})});
  places=places.filter(p=>p.x<X1-60&&p.x>X0+60);for(const p of places){const a=p.b?roadside(p.x,p.z,4,3):roadside(p.x+(p.n=='Yeniköy'?-80:0),p.z,3,2.2);if(p.t!='town')sign(a[0],a[1],p.n.toLocaleUpperCase('tr'),a[2]+Math.PI,{bg:p.b?'#6d3a22':'#1c4f8f'})}
  // höyük tepesi görünür kalsın diye tabelaların yanı sıra yön levhası
  if(hedefler().length)for(const q of[CIKIS,GISE])if(q){const s=Math.sin(q.r),k=Math.cos(q.r),yol6=(x,z)=>roadAt(x,z)||roadAt(x+6,z)||roadAt(x-6,z)||roadAt(x,z+6)||roadAt(x,z-6);let sx=q.x+s*25+k*9,sz=q.z+k*25-s*9;if(yol6(sx,sz)||insideB(sx,sz))bul:for(const u of[q==GISE?12:25,0,20,35,-12])for(const o of[9,-9,14,-14,20,-20,28,-28]){const x=q.x+s*u+k*o,z=q.z+k*u-s*o;if(!yol6(x,z)&&!insideB(x,z)){sx=x;sz=z;break bul}}sign(sx,sz,'OTOBAN',q.r,{bg:'#1f7a3d',h:1.1})}
  if(!KOY)return;const g=sign(-42,-5.6,'SUŞEHRİ 5',Math.PI/2+.2);sign(-31.5,5.6,'SOLAK 1',-.3,{h:.6});
}
function hud(d){yolHarTick(d);hudT-=d;if(hudT>0)return;hudT=.12;if(ODA)onListe();if(gorevde())questTick();dokHud();mini();radTick();
  let b=null,bd=1e9;for(const p of places){const q=Math.hypot(p.x-pl.x,p.z-pl.z);if(q<bd){bd=q;b=p}if(q<p.r&&!S.seen.includes(p.n)){S.seen.push(p.n);toast(p.n,p.b?'k':'',4200);snd.ok();save()}}
  const la=W.o[0]-pl.z/111132,lo=W.o[1]+pl.x/(111320*Math.cos(W.o[0]*Math.PI/180)),h=Math.floor(S.t),mi=Math.floor((S.t-h)*60),e=$('yer').children;e[0].textContent=bd<b.r?b.n:`${b.n} ${bd<1000?Math.round(bd/10)*10+' m':(bd/1000).toFixed(1).replace('.',',')+' km'}`;e[1].textContent=`${String(h).padStart(2,'0')}.${String(mi).padStart(2,'0')} · ${temp()}°C · rakım ${Math.round(pl.y)} m · ${S.money} ₺`;e[2].textContent=`${la.toFixed(5).replace('.',',')}° K  ${lo.toFixed(5).replace('.',',')}° D`;
  $('can').textContent='';if(pl.car){const a=document.createElement('div'),s=document.createElement('small');a.className='c';a.textContent=Math.round(Math.abs(pl.car.v)*3.6);s.textContent='km/sa · '+pl.car.name+(pl.car.mod&&!ARB[pl.car.tip].gizli?' · modifiyeli':'')+(pl.car.mot&&pl.car.mot.hib?pl.car.ev?' · elektrik':' · benzin':'');$('can').append(a,s)}
  pick();let t=null;if(mode=='ant')t=['A / D',`Yön ${Math.round(azi())}° · sinyal %${Math.round(sig()*100)} · bırak: E`];else if(mode=='otobus')t=SHN&&!SHN.bitir?['E','Geç']:null;else if(mode=='halay')t=['E',`Ritim: ${hs.hit} / 12`];else if(cur)t=['E',typeof cur.l=='function'?cur.l():cur.l];else if(!pl.car){const b=pl.sit?null:binilecek();if(b)t=['F',b.l];else if(pl.sit)t=['E','Kalk']}show('ist',!!t&&!busy);if(t){$('ist').dataset.k=t[0];$('ist').children[0].textContent=tusAd(t[0]);$('ist').children[1].textContent=t[1]}
  show('nis',!pl.car&&mode!='otobus'&&(pl.first||inHouse())&&!scope);const L=$('lab');L.textContent='';if(scope)for(const p of places){tv.set(p.x,H(p.x,p.z)+12,p.z).project(cam);if(tv.z<1&&Math.abs(tv.x)<.62&&Math.abs(tv.y)<.8){const q=document.createElement('b');q.textContent=`${p.n} ${(Math.hypot(p.x-pl.x,p.z-pl.z)/1000).toFixed(1).replace('.',',')} km`;q.style.left=(tv.x*.5+.5)*100+'%';q.style.top=(-tv.y*.5+.5)*100+'%';L.append(q)}}}
function marker(){const p=Q[S.q][2](),e=$('isr');if(!p||mode||scope){e.style.display='none';return}tv.copy(p).project(cam);const b=tv.z>1,w=innerWidth,h=innerHeight;let x=(tv.x*.5+.5)*w,y=(-tv.y*.5+.5)*h;if(b){x=w-x;y=h*.8}x=clamp(x,40,w-40);y=clamp(y,120,h-(touch?230:120));const d=Math.hypot(p.x-pl.x,p.z-pl.z);e.style.display=d<1.6?'none':'';e.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;e.lastChild.textContent=d<1000?Math.round(d)+' m':(d/1000).toFixed(1).replace('.',',')+' km'}

let over=0,acc=0;
function frame(d){
  T0+=d;padTick(d);hsTick(d);if(play)applyLook(d);if(play&&ODA)saatTick();else if(play&&!busy)S.t=(S.t+d*timeScale)%24;const t=DT();U.t.value=t%7200;
  U.snow.value=lerp(U.snow.value,S.winter?1:0,1-Math.exp(-d*1.2));over=lerp(over,S.winter?.75:0,1-Math.exp(-d));U.cloud.value=lerp(.44,.85,over);const st=setSun(S.t,S.winter,over);if(play&&inHouse()){hemi.groundColor.setRGB(.66,.60,.52);hemi.color.lerp(cA.setRGB(1,.95,.86),.7);hemi.intensity=.5+1.7*st.day}scene.fog.density=U.fogD.value=lerp(4.2e-5,1.7e-4,over);
  tunK=damp(tunK,play&&tunIc(pl.x,pl.z,pl.y)?1:0,3,d);if(tunK>.003){sun.intensity*=lerp(1,.12,tunK);hemi.intensity*=lerp(1,.45,tunK)}
  if(play){if(!busy&&!mode){if(pl.car){if(!pl.yolcu)drive(pl.car,d,true);pl.x=pl.car.x;pl.z=pl.car.z;pl.y=pl.car.y;if(!pl.yolcu)surucu(d);else{const r=pl.yolcu.no>3;me.an.shake=Math.min(1,Math.abs(pl.car.v)/8)*(r?1.6:.6);me.an.lookY=damp(me.an.lookY,clamp(wrap((pl.cy||0)-(pl.yolcu.ry||0)),-1,1),5,d)}}else walk(d)}else if(pl.car&&!mode&&!noSave&&(ODA||surdugum()&&Math.abs(pl.car.v)>.5)){if(!pl.yolcu)drive(pl.car,d,Math.abs(pl.car.v)>.5?2:false);pl.x=pl.car.x;pl.z=pl.car.z;pl.y=pl.car.y}
    for(const c of cars)if(c!=pl.car&&!c.uz&&!c.koyde&&(Math.abs(c.v)>0||c.kx||c.kz||c.kw))drive(c,d,false);kornaTick(d);if(ODA)onTick(d);tirTick(d);if(pl.yolcu&&pl.yolcu.no>3&&romorkDolu()){leave(true);toast('Römorka balya yüklendi, aşağı indin.','n',3000)}romorkSira();antTick(d);halayTick();if(busy||mode){pl.vx=pl.vz=0;if(!pl.car&&mode!='halay'&&mode!='otobus'){me.an.v=pl.sp=damp(pl.sp,0,8,d);me.an.run=damp(me.an.run,0,8,d)}}busTick(d);me.an.update(d);mode=='otobus'&&SHN&&SHN.kam?sahneKam(d):MEYDAN.kam&&MEYDAN.kam(d)?0:camera(d);followers(d,t);traffic(d);if(window.TRAM&&TRAM.hazir)TRAM.tick(d);hud(d);marker()}
  else if(garaj(d,t));else{const a=Math.sin(t*.13)*.05;cam.position.set(-1.2+Math.sin(t*.1)*1.1,H(0,2)+2.6,1.5);cam.rotation.set(.045,(innerWidth>innerHeight*1.2?.05:-.13)+a,0,'YXZ');cam.fov=innerWidth<innerHeight?74:50;cam.updateProjectionMatrix();pl.x=0;pl.z=-14;followers(d,t)}
  for(const f of anim)f(t);suTick(d);
  for(const k in house.doors){const o=house.doors[k];o.a=lerp(o.a,o.open?o.ang:0,1-Math.exp(-d*6));o.o.rotation.y=o.a}house.gA=lerp(house.gA,house.gOpen?1.5:0,1-Math.exp(-d*4));house.gate[0].rotation.y=house.gA;house.gate[1].rotation.y=-house.gA;
  if(house.wash.visible){const wc=house.wash.children;for(let i=0;i<wc.length;i++){const o=wc[i],p=o.geometry.attributes.position,b=o.base;for(let k=0;k<p.count;k++){const y=b[k*3+1];p.setZ(k,Math.sin(t*2.1+i+y*2.4)*y*.22)}p.needsUpdate=true}}
  tvTick(t);const n=U.night.value,l1On=house.l1.on===undefined?n>.35:house.l1.on,l2On=house.l2.on===undefined?n>.35:house.l2.on;house.l1.intensity=l1On?9:0;house.l2.intensity=l2On?9:0;house.bulb.color.setHex(l1On?0xffe2a8:0x777777);if(house.fire.visible){house.fire.material.color.setRGB(1,.42+Math.random()*.2,.1);if(Math.random()<d*2.2&&inHouse())snd.fire()}
  for(let i=0;i<cars.length;i++){const c=cars[i],st_=c==pl.car||c.uz;if(c.sm)stopYak(c.sm,st_,c.frn,d);if(c.fm)c.fm.emissiveIntensity=(n>.25||tunK>.4)&&st_?1:0}head.intensity=pl.car&&pl.car.eng&&(n>.25||tunK>.4)?260:0;if(pl.car){const c=pl.car;head.color.setHex(c.farR||0xffeecb);const o=c.T&&c.motor?2.9:2;head.position.set(c.x-Math.sin(c.yaw)*o,c.y+1,c.z-Math.cos(c.yaw)*o);head.target.position.set(c.x-Math.sin(c.yaw)*30,c.y-.5+Math.sin(c.pi)*28,c.z-Math.cos(c.yaw)*30);head.target.updateMatrixWorld()}
  // gölge: kameraya değil oyuncuya bağlı, ışık uzayında tam piksele oturur; dönerken titremez
  const sx=play?pl.x:KOY?0:GY[0],sz=play?pl.z:KOY?-25:GY[1],sy=play?pl.y:H(sx,sz),q=124/sun.shadow.mapSize.x,lz=t1.copy(sun.dir).normalize(),lx=t2.set(0,1,0).cross(lz).normalize(),ly=t3.crossVectors(lz,lx);spos.set(sx,sy,sz);const a=spos.dot(lx),b=spos.dot(ly);spos.addScaledVector(lx,Math.round(a/q)*q-a).addScaledVector(ly,Math.round(b/q)*q-b);sun.position.copy(spos).addScaledVector(lz,320);sun.target.position.copy(spos);sun.target.updateMatrixWorld();
  const gs=pl.car?2.2:gC;updTrees(play?pl.x:cam.position.x,play?pl.z:cam.position.z);updCells(cam.position.x,cam.position.z);updArazi(cam.position.x,cam.position.z);dereMaske(cam.position.x,cam.position.z);updBodies();updGrass(Math.round((play?pl.x:cam.position.x)/gs)*gs,Math.round((play?pl.z:cam.position.z)/gs)*gs);snowP.material.uniforms.o.value=over*((inHouse()||window.KOSTU&&KOSTU.ic)&&play?0:.95);snowP.visible=over>.05;snowP.material.uniforms.l.value=.15+.85*st.day;
  lambaTick();
  if(AC)sesTick(d,t,n);
}
/* ---------- görüntü ayarı: bilgisayara göre kendini kurar ---------- */
// pr: çözünürlük, mp: en çok milyon piksel, sh: gölge haritası, hz: kaç karede bir gölge, cut: yapraklı ağaç uzaklığı, gr: yakın çimen, cu: uzak çimen (m), uz/det: uzaklık çarpanları
const KAL=[{n:'en hafif',pr:.75,mp:.6,sh:0,hz:1,cut:55,cu:0,near:20,gr:0,uz:.5,det:.45,tr:8},{n:'hafif',pr:1,mp:1.1,sh:1024,hz:2,cut:85,cu:75,near:32,gr:56,uz:.7,det:.7,tr:11},{n:'orta',pr:1,mp:2.1,sh:2048,hz:2,cut:115,cu:120,near:42,gr:84,uz:1,det:1,tr:17},{n:'yüksek',pr:1.5,mp:3.7,sh:2048,hz:1,cut:135,cu:160,near:52,gr:100,uz:1.3,det:1.4,tr:23}];
let kal=2,gO=2,auto=1,kenar=1;// kenar: güçlü kartta görüntü biraz büyük çizilip küçültülür, kenarlar yumuşar (4x yumuşatmadan çok daha ucuz)
const gpu={ad:'',yaz:false,dahili:false};
window.kalNo=()=>kal;
function gpuBak(){try{const x=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'}),e=x.getExtension('WEBGL_debug_renderer_info'),s=String(x.getParameter(e?e.UNMASKED_RENDERER_WEBGL:x.RENDERER));x.getExtension('WEBGL_lose_context')?.loseContext();
  const m=s.match(/ANGLE \([^,]*, (.*?)(?: \(0x| Direct3D| Vulkan|, |\)$)/);gpu.ad=(m?m[1]:s).replace(/^ANGLE Metal Renderer: /,'');gpu.yaz=/swiftshader|llvmpipe|basic render|software/i.test(s);gpu.dahili=/intel(?!.*arc)|radeon(\(tm\))? (graphics|vega|[67]\d0m|8\d0m)|mali|adreno|powervr/i.test(s)}catch(e){}}
function setG(i){kal=i;const q=KAL[i];const m=opt.ciz||1;U.kes=Math.min(q.cut*m,300);U.cut.value=U.kes;U.near.value=q.near*clamp(m,.7,1.3);U.uzak=q.uz*m;U.det=q.det;setGrass(Math.min(GM,Math.round(q.gr*Math.sqrt(m)/2)*2),Math.min(280,q.cu*m));// m: çizim mesafesi ayarı
  const s=sun.shadow;if(q.sh&&s.mapSize.x!=q.sh){s.mapSize.set(q.sh,q.sh);if(s.map){s.map.dispose();s.map=null}}sun.castShadow=q.sh>0;ren.shadowMap.needsUpdate=true;tcx=celX=araX=DERE.kx=1e9;size()}
let glKayip=false,gpuAday=[],gpuT=0;
function glKoptu(e){// ekran kartı bağlantısı kopunca ilerlemeyi sakla, çizimi durdur
  e.preventDefault();if(glKayip)return;glKayip=true;
  try{if(play&&!noSave&&!mode&&!ODA&&cars.length)S.cars=cars.map(c=>c.T?[c.x,c.z,c.yaw,c.T.yaw]:[c.x,c.z,c.yaw]);save();if(typeof hsGonder=='function')hsGonder(true)}catch(x){}
  document.exitPointerLock?.();
  let oto=false;
  if(!document.hidden)try{const k='yenikoy-gl',now=Date.now(),son=+sessionStorage.getItem(k)||0;if(now-son>60000){sessionStorage.setItem(k,String(now));oto=true}}catch(x){}
  if(oto){noSave=true;location.reload();return}
  $('kar').style.opacity=0;
  const p=document.createElement('div');p.className='per';p.style.zIndex='40';
  p.innerHTML='<div class="kut"><h2>Görüntü durdu</h2><div class="d"><p>Ekran kartı bağlantısı koptu. İlerlemen kaydedildi.</p><button class="ana" type="button">Yeniden aç</button></div></div>';
  p.querySelector('button').onclick=()=>{noSave=true;location.reload()};
  document.body.append(p);
}
const gorunurMu=o=>{let p=o;while(p){if(!p.visible)return false;if(p===scene)return true;p=p.parent}return false};
function gpuAdayKur(){// açılışta bir kez: durağan ve 20 KB üstü geometriler
  gpuAday=[];const haric=new Set([...cars.map(c=>c.g),...TREY.map(t=>t.g),...traf.map(c=>c.g),...Object.values(TRH).flat(),OTO.b,IS.yolda&&IS.yolda.g].filter(Boolean));
  const haricMi=o=>{for(let p=o;p;p=p.parent)if(haric.has(p))return true;return false};
  const kul=new Map(),sec=new Set();
  scene.traverse(o=>{if(!o.isMesh||!o.geometry||o.geometry.userData.birak)return;const p=o.geometry.attributes.position;if(!p||!p.array||p.array.byteLength<=20480)return;
    let l=kul.get(o.geometry);if(!l)kul.set(o.geometry,l=[]);l.push(o);
    if(!o.isInstancedMesh&&!o.isSkinnedMesh&&!haricMi(o))sec.add(o.geometry)});
  for(const g of sec)gpuAday.push({g,m:kul.get(g),t:-1,d:false});
}
function gpuBosalt(now=performance.now()/1000){// 8 sn görünmeyen büyük geometrilerin GPU belleğini bırak
  for(let i=0;i<gpuAday.length;i++){const a=gpuAday[i];let v=false;
    for(let j=0;j<a.m.length;j++)if(gorunurMu(a.m[j])){v=true;break}
    if(v){a.t=-1;a.d=false}else if(!a.d){if(a.t<0)a.t=now;else if(now-a.t>=8){a.g.dispose();a.d=true}}}
}
function size(){if(glKayip)return;const w=innerWidth,h=innerHeight,q=KAL[kal];ren.setPixelRatio(Math.min(devicePixelRatio||1,q.pr,Math.sqrt(q.mp*1e6/(w*h)))*auto*kenar);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!$('har').classList.contains('hid'))drawMap()}
// sayaç elle artırılır: gölge çizilmeyen karede de iskelet ve ağaç listeleri güncellensin
// gizli nesnelerin konumu çizim sırasında hesaplanmaz, görünür olunca hesaplanır
let cizimde=false;{const P=THREE.Object3D.prototype,u=P.updateMatrixWorld;P.updateMatrixWorld=function(f){if(cizimde&&!this.visible){if(f)this.matrixWorldNeedsUpdate=true;return}u.call(this,f)}}
const ciz=()=>{if(glKayip)return;ren.info.render.frame++;cizimde=true;try{ren.render(scene,cam)}finally{cizimde=false}};
// iki yüzlü saydam malzeme tek geçişte çizilsin; yoksa üç boyut kitaplığı gölgelendiriciyi her karede iki kez yeniden seçiyor
const tekGecis=k=>k.traverse(o=>{if(o.material)for(const m of[].concat(o.material))if(m.transparent&&m.side==THREE.DoubleSide)m.forceSinglePass=true});
let last=0,slow=1/60,sT=0,fc=0;
function loop(ts){if(glKayip)return;requestAnimationFrame(loop);const raw=(ts-last)/1000;last=ts;dt=clamp(raw,.001,.05);
  // akıcı değilse önce çözünürlük, sonra ayrıntı düşer
  if(play&&raw>0&&raw<1&&!document.hidden){slow=lerp(slow,raw,.05);if(!(opt.gk>=0)){sT=slow>1/42?sT+raw:0;if(sT>1.5){sT=0;slow=1/50;if(auto>.8){auto=.8;size()}else if(kal){auto=1;gO=kal-1;setG(gO);if(opt.gk===undefined){opt.gb=gO;save()}}else if(auto>.65){auto*=.8;size()}}}}
  frame(dt);if(fc++%KAL[kal].hz==0)ren.shadowMap.needsUpdate=true;ciz();
  if(touch&&gpuAday.length&&ts-gpuT>2500){gpuT=ts;gpuBosalt(ts/1000)}}
function olc(){// açılışta birkaç kare çizip süresine göre ayar seç
  if(gpu.yaz)return 0;const x=ren.getContext(),px=new Uint8Array(4),t0=performance.now();let b=1e9;for(let i=0;i<9&&performance.now()-t0<450;i++){const a=performance.now();frame(.001);ren.shadowMap.needsUpdate=true;ciz();x.readPixels(0,0,1,1,x.RGBA,x.UNSIGNED_BYTE,px);b=Math.min(b,performance.now()-a)}
  gpu.ms=b;const k=b<7?3:b<14?2:b<28?1:0;return touch?Math.min(k,1):gpu.dahili?Math.min(k,2):k}
async function warm(){tekGecis(scene);// her şeyi baştan ekran kartına yükle ki dönünce takılmasın
  const ch=[],pc=[],ps=[];
  const derle=()=>ren.compileAsync?ren.compileAsync(scene,cam):ren.compile(scene,cam);
  if(!touch){
    const vs=[];scene.traverse(o=>{if(o.frustumCulled&&(o.isMesh||o.isLine||o.isPoints)){ch.push(o);o.frustumCulled=false}if(!o.visible){vs.push(o);o.visible=true}if(o.isInstancedMesh&&o.instanceMatrix.count>0){pc.push([o,o.count]);o.count=1}});
    for(const p of pools)for(const o of[p.s,p.r])if(o){ps.push([o,o.sn]);o.sn=1}
    cam.position.set(-20,H(-20,30)+3,30);cam.lookAt(0,H(0,-30)+3,-30);cam.updateMatrixWorld();sun.position.set(0,H(0,-25)+300,-25);sun.target.position.set(0,H(0,-25),-26);sun.target.updateMatrixWorld();ren.setSize(64,64,false);
    for(const L of[0,1,2]){for(const b of bodies)b.G.lod(L);for(const c of cells)if(c.lod&&c.lod[L])c.I.geometry=c.lod[L][1];if(L<2)await derle();ren.shadowMap.needsUpdate=true;ciz()}ren.getContext().finish();
    for(const o of ch)o.frustumCulled=true;for(const o of vs)o.visible=false;for(const[o,n]of pc)o.count=n;for(const[o,n]of ps)o.sn=n;celX=1e9;tv0.on=false;size();return}
  // dokunmatikte her gölgelendirici bileşimi için tek nesne görünür olsun, uzak geometriler yüklenmesin
  const seen=new Set(),tut=new Set(),vis=new Map(),setV=(o,v)=>{if(!vis.has(o))vis.set(o,o.visible);o.visible=v};
  const anahtar=o=>{const m=Array.isArray(o.material)?o.material.map(x=>x.id).join(','):(o.material?o.material.id:''),g=o.geometry?Object.keys(o.geometry.attributes).sort().join(','):'';return m+'|'+g+'|'+(o.isInstancedMesh?'I'+(o.instanceColor?1:0):o.isSkinnedMesh?'S':o.isPoints?'P':o.isLine?'L':'M')+'|'+(o.geometry.morphAttributes&&Object.keys(o.geometry.morphAttributes).length?1:0)+'|'+(o.receiveShadow?1:0)+'|'+(o.castShadow?1:0)};
  scene.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints)&&o.geometry&&o.material){const k=anahtar(o);if(!seen.has(k)){seen.add(k);tut.add(o)}}});
  scene.traverse(o=>{if((o.isMesh||o.isLine||o.isPoints||o.isLOD)&&!tut.has(o))setV(o,false)});
  for(const o of tut){if(o.frustumCulled){ch.push(o);o.frustumCulled=false}setV(o,true);for(let p=o.parent;p&&p!==scene;p=p.parent)setV(p,true);if(o.isInstancedMesh&&o.instanceMatrix.count>0){pc.push([o,o.count]);o.count=1}}
  for(const p of pools)for(const o of[p.s,p.r])if(o&&tut.has(o)){ps.push([o,o.sn]);o.sn=1}
  cam.position.set(-20,H(-20,30)+3,30);cam.lookAt(0,H(0,-30)+3,-30);cam.updateMatrixWorld();sun.position.set(0,H(0,-25)+300,-25);sun.target.position.set(0,H(0,-25),-26);sun.target.updateMatrixWorld();ren.setSize(64,64,false);
  for(const L of[0,1,2]){for(const b of bodies)if(tut.has(b.o))b.G.lod(L);for(const c of cells)if(c.lod&&c.lod[L]&&tut.has(c.I))c.I.geometry=c.lod[L][1];if(L<2)await derle();ren.shadowMap.needsUpdate=true;ciz()}ren.getContext().finish();
  for(const o of ch)o.frustumCulled=true;for(const[o,v]of vis)o.visible=v;for(const[o,n]of pc)o.count=n;for(const[o,n]of ps)o.sn=n;celX=1e9;tv0.on=false;size()}

// telefonda Kocaeli: ekran kartına gitmeden büyük resimler yarıya iner (levhalar okunur kalır)
function dokuKucult(){const Y=new Map,gor=new Set;scene.traverse(o=>{for(const m of[].concat(o.material||[]))for(const k in m){const t=m[k];if(!t||!t.isTexture||gor.has(t))continue;gor.add(t);const i=t.image;if(!i||!(Math.max(i.width,i.height)>=1024)||!(i instanceof HTMLImageElement||i instanceof HTMLCanvasElement||typeof ImageBitmap!='undefined'&&i instanceof ImageBitmap))continue;
  let c=Y.get(i);if(!c){c=document.createElement('canvas');c.width=i.width>>1;c.height=i.height>>1;c.getContext('2d').drawImage(i,0,0,c.width,c.height);Y.set(i,c)}t.image=c;t.needsUpdate=true}})}

const nefes=()=>new Promise(r=>setTimeout(r,0));
async function boot(){
  if(await acilisNobeti())return;
  const B=$('bas');
  if(kapali(BID)&&!(YEREL&&BLG.has('zorla'))){// bu telefonun belleği yetmez, sayfa çökmesin
    $('ozet').textContent=BOLGE.ad+' şimdilik yalnız bilgisayarda açılıyor. Telefonun belleği bu kadar büyük bir şehre yetmiyor.';$('ozet').style.display='block';B.textContent="Yeniköy'e git";B.disabled=false;B.onclick=()=>{try{localStorage.setItem('yenikoy-son','yenikoy')}catch(e){}location.href=location.pathname};return}
  const r=await fetch(BOLGE.harita);if(!r.ok)throw Error('Harita dosyası alınamadı');W=await r.json();if(document.readyState=='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r));await hsBasla();bolgeHazir();B.textContent='Dağlar yükseliyor';await new Promise(r=>setTimeout(r,20));
  HH=undelta(await inflate(W.near),NX,NZ,10);if(KOY){ustaDuzle();meydanDuzle();islerDuzle()}const far=undelta(await inflate(W.far),151,151,5);lakeM=await inflate(W.m);const fm=await inflate(W.fm);
  if(W.zone&&W.zdim){zoneM=await inflate(W.zone);zoneW=W.zdim[0];zoneH=W.zdim[1]}
  if(W.orman)W.ormanM=await inflate(W.orman.d);
  try{await Promise.race([Promise.all([document.fonts.load('700 64px "Barlow Condensed"'),document.fonts.load('800 100px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  gpuBak();const zayif=gpu.yaz||gpu.dahili||touch;kenar=zayif?1:1.25;if(zayif)THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replace(/(uv -= f \* texelSize;)[\s\S]*?(#elif defined\( SHADOWMAP_TYPE_VSM \))/,'$1\nshadow=mix(mix(texture2DCompare(shadowMap,uv,shadowCoord.z),texture2DCompare(shadowMap,uv+vec2(dx,0.),shadowCoord.z),f.x),mix(texture2DCompare(shadowMap,uv+vec2(0.,dy),shadowCoord.z),texture2DCompare(shadowMap,uv+texelSize,shadowCoord.z),f.x),f.y);\n$2');noiseTex();
  ren=new THREE.WebGLRenderer({canvas:$('g'),antialias:false,powerPreference:'high-performance'});ren.debug.checkShaderErrors=YEREL;$('g').addEventListener('webglcontextlost',glKoptu,false);ren.shadowMap.autoUpdate=false;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.92;
  scene=new THREE.Scene;scene.matrixAutoUpdate=false;scene.fog=new THREE.FogExp2(0xffffff,4.2e-5);cam=new THREE.PerspectiveCamera(62,1,.12,60000);
  sun=new THREE.DirectionalLight(0xffffff,3);sun.castShadow=true;{const sh=touch?1024:2048;sun.shadow.mapSize.set(sh,sh)}const sc=sun.shadow.camera;sc.left=sc.bottom=-62;sc.right=sc.top=62;sc.near=180;sc.far=470;sun.shadow.bias=-.00025;sun.shadow.normalBias=.03;hemi=new THREE.HemisphereLight(0xffffff,0x888888,1);head=new THREE.SpotLight(0xffeecb,0,90,.5,.6,1.3);scene.add(sun,sun.target,hemi,head,head.target);lambaKur();sun.dir=new V3(0,1,0);
  vMat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.0);vMatC=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.0);
  const skSon=i=>{for(let k=i;k<scene.children.length;k++)sikistir(scene.children[k])},durgun=[],dur=i=>durgun.push(...scene.children.slice(i));
  B.textContent=KOY?'Köylüler geliyor':'Şehir hazırlanıyor';const chP=Promise.all([loadChars(),modelYukle(),!KOY&&window.GLB?GLB.yukle():null]);if(!KOY){await chP;if(window.GLB)GLB.araziAlcalt();if(window.TRAM)TRAM.hazirla()}yolHazirla();if(!KOY&&window.OTOYOL)OTOYOL.hazirla();await nefes();kavsakHazirla();await nefes();tesviyeKur();await nefes();masks();await nefes();makeSky();let sn_=scene.children.length;makeTerrain();skSon(sn_);dur(sn_);await nefes();await chP;sn_=scene.children.length;makeWater(makeFar(far,fm));skSon(sn_);dur(sn_);B.textContent=KOY?'Köy kuruluyor':'Binalar, otoyol ve tramvay kuruluyor';await new Promise(r=>setTimeout(r,20));
  sn_=scene.children.length;makeRoads();skSon(sn_);dur(sn_);await nefes();sn_=scene.children.length;tesviyeCiz(araziMat);skSon(sn_);await nefes();sn_=scene.children.length;dereKur();skSon(sn_);dur(sn_);await nefes();sn_=scene.children.length;kavsakKur();skSon(sn_);dur(sn_);await nefes();if(!KOY&&window.OTOYOL){sn_=scene.children.length;OTOYOL.kur();skSon(sn_);dur(sn_);for(let k=sn_;k<scene.children.length;k++)dondur(scene.children[k]);await nefes()}sn_=scene.children.length;makeBuildings();skSon(sn_);await nefes();if(!KOY){sn_=scene.children.length;if(window.TRAM)TRAM.kur();dur(sn_);if(window.GLB)GLB.kur();skSon(sn_);await nefes()}dereKiyi();trafikKur();await nefes();if(KOY){meydanHazir();islerHazir()}sn_=scene.children.length;yakKur();skSon(sn_);await nefes();sn_=scene.children.length;makeMosques();skSon(sn_);if(KOY)noGrass.push([-22.2,-4.2,2.7,7.5]);sn_=scene.children.length;await makeTrees();skSon(sn_);await nefes();makeGrass();sn_=scene.children.length;makePower();skSon(sn_);await nefes();if(KOY){sn_=scene.children.length;makeDams();skSon(sn_)}makeSnow();
  await hkYukle();if(!KOY)setupPlaces();const cocuk=scene.children.length;koyYok=!KOY;sn_=scene.children.length;buildHouse();skSon(sn_);house.dish.rotation.y=S.f.ant?-174*Math.PI/180:2.2;if(KOY)setupPlaces();if(ODA&&!HK.on)S.seen=places.map(p=>p.n);setupCars();house.l1p=house.l1.position.clone();setupIT();setupPeople();setupAnimals();if(S.q>11||S.f.yem){layEggs();if(S.q>11)eggs.forEach(e=>e.visible=false);else S.eggs=0}if(S.q>7){house.fire.visible=true}if(S.q>2){house.tv.on=S.f.ant?true:false}if(S.q==3||S.q==4)house.tv.on=true;if(S.q>0){house.gOpen=true;house.gc.on=false}if(S.f.dem&&!S.f.cay)house.glasses.visible=true;hkKur();if(!KOY){koyuGizle(cocuk);koyYok=false}
  me=person({m:'oyuncu'});scene.add(me);me.position.set(1,-999,0);esya();if(KOY){sn_=scene.children.length;setupBus();skSon(sn_);sn_=scene.children.length;ustaKur();skSon(sn_);sn_=scene.children.length;meydanKur();skSon(sn_);sn_=scene.children.length;islerKur();skSon(sn_);window.barajKur&&barajKur()}else if(BOLGE.otogar){sn_=scene.children.length;sehirOtogar();skSon(sn_)}await nefes();makeMap();sn_=scene.children.length;await ekYukle();dur(sn_);if(akar()){dokuKucult();for(const o of durgun)o.traverse(birak)}B.textContent='Son hazırlık';await new Promise(r=>setTimeout(r,20));
  if(opt.gk===undefined&&opt.g>=0)opt.gk=opt.g;const ilkG=gpu.yaz?0:opt.gk>=0?opt.gk:opt.gk<0?(touch?1:2):(opt.gb??(touch?1:2));setG(ilkG);
  setSun(S.t,S.winter,0);dereMaske(GY[0],GY[1]-14,1);updTrees(GY[0],GY[1]-14,1);updGrass(GY[0],GY[1]-14);traffic(0);await nefes();await warm();if(touch)gpuAdayKur();await nefes();gO=gpu.yaz?0:opt.gk<0?olc():ilkG;const sonG=opt.gk>=0?opt.gk:gO;if(sonG!=kal)setG(sonG);addEventListener('resize',size);uyar();
  if(glKayip)return;U.snow.value=S.winter?1:0;requestAnimationFrame(loop);B.disabled=false;B.textContent=ODA?'Odaya gir':!KOY||GELDI?'Yola devam et':S.q?'Kaldığın yerden devam':'Köye gir';girisKur();acilisUyari();hsDurum();if(HS.cak)hsSec();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)acilisSil()});// yükleme bitti, arka planda kapatılması çökme sayılmaz
  B.onclick=async()=>{if(play||!girisOnce())return;snd.init();play=true;setTimeout(acilisSil,20000);if(!ODA&&!noSave)try{localStorage.setItem('yenikoy-son',BID)}catch(e){}garajBit();show('ac',0);show('hud',1);if(touch)show('dok',1);let kondu=false;if(ODA)onBasla();else if(!GELDI&&(S.y||S.p)){kondu=yerKoy(S.y||{p:[S.p[0],S.p[1],S.p[2],0],a:-1});if(!kondu&&KOY)tp(4.4,-11.5,0)}else if(KOY)tp(4.4,-11.5,0);if(GELDI||!KOY&&(ODA?!ON.yer:!kondu))vardin();else arabamUygula();updTrees(pl.x,pl.z,1);lock();if(KOY&&!S.q)toast('Yeniköy. Ev hâlâ yerli yerinde.','',4500);if(touch&&tamVar()&&!tamMi())tamEkran()};
  setInterval(()=>{if(play&&ODA)hkSakla();if(play&&!noSave&&!mode&&!ODA){S.cars=cars.map(c=>c.T?[c.x,c.z,c.yaw,c.T.yaw]:[c.x,c.z,c.yaw]);save()}},8000);
  setInterval(()=>{if(play&&ODA&&!noSave)odaYerYaz()},3000);
  const cikKayit=()=>{if(!play||noSave)return;if(ODA){odaYerYaz();hkSakla()}else{if(!mode&&cars.length)S.cars=cars.map(c=>c.T?[c.x,c.z,c.yaw,c.T.yaw]:[c.x,c.z,c.yaw]);save()}};
  addEventListener('pagehide',cikKayit);document.addEventListener('visibilitychange',()=>{if(document.hidden)cikKayit()});
}
function uyar(){const w=/Windows/.test(navigator.userAgent);let s='';if(gpu.yaz)s='Tarayıcın ekran kartını kullanmıyor, oyun ağır çalışır. Tarayıcı ayarlarında Sistem bölümündeki donanım hızlandırmayı aç ve tarayıcıyı yeniden başlat.';else if(gpu.dahili&&w&&!touch)s='Tarayıcın dahili ekran kartını kullanıyor. Ayrı bir ekran kartın varsa: Windows Ayarlar, Sistem, Ekran, Grafikler bölümünde tarayıcını seç, Yüksek performans yap ve tarayıcıyı yeniden başlat.';$('uy').textContent=s;show('uy',!!s)}
boot().catch(e=>{console.error(e);$('bas').textContent='Açılamadı: '+e.message});
