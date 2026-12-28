// Online sohbet: yazılanlar doğrudan odadakilere gider, hiçbir yerde saklanmaz.
'use strict';
const SOH={son:0,gel:new Map()},sohAcik=()=>!$('sohf').classList.contains('hid');
function sohKur(){show('sohb',1)}
function sohEkle(ad,renk,t){// yazı düz metin olarak konur, en son sekiz satır durur
  const l=$('sohl'),p=document.createElement('p'),b=document.createElement('b');b.style.color=renk;b.textContent=ad;p.append(b,' '+t);l.append(p);while(l.children.length>8)l.firstChild.remove();setTimeout(()=>p.classList.add('es'),12000)}
const sohTemiz=t=>String(t).replace(/[\p{C}\s]+/gu,' ').trim().slice(0,160);
function sohAl(u,t){// çok hızlı yazan birinin fazlası atılır
  if(typeof t!='string'||!(t=sohTemiz(t)))return;const n=performance.now(),g=(SOH.gel.get(u.id)||[]).filter(a=>n-a<8000);if(g.length>=8)return;g.push(n);SOH.gel.set(u.id,g);sohEkle(u.ad,ORENK[u.slot%10],t);snd.tone(640,.07,.035,'triangle')}
function sohAc(){
  if(!ODA){toast('Sohbet online odada açılır.','n',2600);return}if(sohAcik()||busy)return;for(const k in K)K[k]=0;show('sohf',1);$('soh').classList.add('acik');document.body.classList.add('yazar');const i=$('sohi');i.value='';if(touch)i.focus();else setTimeout(()=>i.focus(),0)}// T harfi kutuya yazılmasın
function sohKapa(){if(!sohAcik())return;show('sohf',0);$('soh').classList.remove('acik');document.body.classList.remove('yazar');$('sohi').blur()}
$('sohf').onsubmit=e=>{e.preventDefault();const t=sohTemiz($('sohi').value),n=performance.now();if(!t)return sohKapa();if(n-SOH.son<600)return;SOH.son=n;olay({e:'yaz',t});sohEkle(opt.ad,ORENK[Math.max(0,ON.slot)%10],t);if(!ON.p.size)toast('Odada senden başka kimse yok.','n',2600);sohKapa()};
$('sohi').onkeydown=e=>{e.stopPropagation();if(e.key=='Escape'){e.preventDefault();menK=performance.now();sohKapa()}};
$('sohi').onblur=()=>setTimeout(()=>{if(document.activeElement!=$('sohi'))sohKapa()},150);$('sohb').onclick=()=>sohAcik()?sohKapa():sohAc();
