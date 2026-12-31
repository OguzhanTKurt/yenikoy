// Google ile giriş: ilerleme sunucuda da durur, aynı hesapla girilen her cihazda kaldığı yerden sürer (bkz. kayit.php).
'use strict';
const HS={id:'',h:null,t:4,mes:false,gid:'',iz:'',son:0,cak:null,hata:false,bak:0};// h: {u,o,ad,n sürüm,r son yazım işareti,d gönderilmemiş değişiklik var,z son eşitleme}
try{HS.h=JSON.parse(localStorage.getItem('yenikoy-hesap')||'null')}catch(e){}
const hsYaz=()=>{try{HS.h?localStorage.setItem('yenikoy-hesap',JSON.stringify(HS.h)):localStorage.removeItem('yenikoy-hesap')}catch(e){}hsDurum()};
async function hsSor(q,keep){const r=await fetch('kayit.php',{method:'POST',keepalive:!!keep,headers:{'Content-Type':'application/json','X-Oda':'1'},body:JSON.stringify(q),cache:'no-store'});if(!r.ok)throw Error('sunucu '+r.status);return r.json()}
/* ---------- kayıt paketi: hikâye, araba ve ad, hikâyeli odalardaki pay ---------- */
const hsHik=()=>{try{const s=JSON.parse(localStorage.getItem('yenikoy1')||'null');return s&&s.v==1?s:null}catch(e){return null}};
const hsPaket=()=>JSON.stringify({s:hsHik(),a:{ad:opt.ad,ar:ARB[opt.ar]?.sakli?opt.arE||0:opt.ar,rn:opt.rn,hoda:opt.hoda,mod:opt.mod},hk:hkOku()});
const hsCoz=c=>{try{const p=JSON.parse(c.s);return p&&typeof p=='object'?p:null}catch(e){return null}};
const hsBosmu=s=>!s||!s.q&&!Object.keys(s.f||{}).length&&(s.seen||[]).length<2;
function hsUygula(c,hikaye=true){// sunucudakini bu cihaza yaz; üstüne yazılan ilerleme yedekte kalır
  const p=hsCoz(c);if(!p)return false;const es=hsHik();
  try{if(hikaye){if(es&&!hsBosmu(es)&&JSON.stringify(es)!=JSON.stringify(p.s))localStorage.setItem(YEDEK,JSON.stringify({z:Date.now(),s:es}));if(p.s&&p.s.v==1)localStorage.setItem('yenikoy1',JSON.stringify(p.s));else localStorage.removeItem('yenikoy1')}
    const a=hkOku(),b=p.hk&&typeof p.hk=='object'?p.hk:{};for(const k in b)if(/^[A-Z0-9]{4,8}$/.test(k)&&b[k]&&(!a[k]||b[k].z>a[k].z))a[k]=b[k];localStorage.setItem('yenikoy-hk',JSON.stringify(a));
    const q=p.a||{};if(typeof q.ad=='string'&&q.ad)opt.ad=q.ad.slice(0,16);if(Number.isInteger(q.ar)&&ARB[q.ar]&&!ARB[q.ar].sakli)opt.ar=q.ar;opt.rn=Number.isInteger(q.rn)&&RENK[q.rn]?q.rn:undefined;if(/^[A-Z0-9]{4,8}$/.test(q.hoda||''))opt.hoda=q.hoda;opt.mod=Array.isArray(q.mod)?q.mod.filter(i=>ARB[i]):undefined;localStorage.setItem('yenikoy-ayar',JSON.stringify(opt))}catch(e){return false}
  const h=HS.h;h.n=c.n;h.r=c.r;h.d=0;h.z=Date.now();HS.gid=hsPaket();hsYaz();return true}
const hsYenile=()=>{noSave=true;$('kar').style.opacity=1;location.reload()};
/* ---------- gönderme ---------- */
async function hsGonder(keep){
  const h=HS.h;if(!h||HS.mes||HS.cak||!HS.id)return;save();const s=hsPaket();if(s==HS.gid&&!h.d)return;HS.mes=true;const r=h.r2=rasgele(10);h.d=1;hsYaz();
  try{const c=await hsSor({k:'yaz',u:h.u,o:h.o,n:h.n,r,s},keep);HS.hata=false;
    if(c.tamam){h.n=c.n;h.r=r;h.d=0;h.z=Date.now();HS.gid=s}else if(c.hata=='eski'){HS.mes=false;hsYeni(c);return}else if(c.hata=='oturum')hsDus();else HS.hata=true}catch(e){HS.hata=true}
  HS.mes=false;HS.son=T0;hsYaz()}
function hsYeni(c){// sunucuda bu cihazın bilmediği bir sürüm var
  const h=HS.h;if(!h)return;if(c.r&&(c.r==h.r||c.r==h.r2)){h.n=c.n;h.r=c.r;hsYaz();if(h.d)hsGonder();return}// kendi yazdığım, yanıtı görememişim
  const p=hsCoz(c);if(!p){h.n=c.n;return hsGonder()}
  if(ODA){hsUygula(c);HS.gid='';h.d=1;return hsGonder()}// odadayken buradaki hikâye değişmez, öbürü geçerli
  const b=hsHik();if(h.d&&hsBosmu(p.s)&&!hsBosmu(b)){h.n=c.n;return hsGonder()}
  if(!h.d||hsBosmu(b)&&!hsBosmu(p.s)){if(!play&&KOY){if(hsUygula(c))hsYenile();return}}else if(JSON.stringify(b)==JSON.stringify(p.s)){h.n=c.n;h.r=c.r;h.d=0;hsYaz();return}
  HS.cak=c;hsSec()}
function hsSec(){// iki cihazda ayrı ayrı ilerlenmiş: karar oyuncunun
  const c=HS.cak,p=c&&hsCoz(c);if(!c||!HS.id||busy&&!play||!$('men').classList.contains('hid'))return;if(play&&KOY)save();const b=play&&KOY?S:hsHik(),z=new Date(c.z*1000),gun=z.toLocaleDateString('tr',{day:'numeric',month:'long'})+' '+z.toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'}),oku=s=>s?ilerleme(s):'yeni başlangıç';
  menu('Hangisinden devam edilsin?',[{t:'Bu hesapla başka bir cihazda da ilerlemişsin. Seçmediğin ilerleme bu cihazda yedeklenir.'},
    {l:'Öbür cihazdaki: '+oku(p.s)+' ('+gun+')',cls:'ana',f:()=>{HS.cak=null;if(hsUygula(c))hsYenile()}},
    {l:'Bu cihazdaki: '+oku(b),f:()=>{HS.cak=null;if(p.s&&!hsBosmu(p.s))try{localStorage.setItem(YEDEK,JSON.stringify({z:Date.now(),s:p.s}))}catch(e){}HS.h.n=c.n;HS.h.d=1;hsGonder()}}]);if(!play)busy=false}
async function hsKontrol(){// açılışta ve sekmeye dönünce: başka cihazda ilerlenmiş mi
  const h=HS.h;if(!h||!HS.id||HS.mes)return;try{const c=await hsSor({k:'al',u:h.u,o:h.o});HS.hata=false;if(HS.h!=h)return;if(c.hata=='oturum')return hsDus();if(c.hata)return;if(c.n==h.n){if(!c.n)h.d=1;h.z=h.d?h.z:Date.now();hsYaz();if(h.d)await hsGonder();else HS.gid=HS.gid||hsPaket()}else hsYeni(c)}catch(e){HS.hata=true;hsDurum()}}
/* ---------- giriş, çıkış ---------- */
function hsDus(){HS.h=null;HS.cak=null;hsYaz();const m='Hesap oturumu kapanmış, yeniden giriş yap.';play?toast(m,'n',5000):0}
async function hsGiris(r){// Google düğmesinden dönen kimlik
  const e=$('hesy');if(e)e.textContent='Giriş yapılıyor';try{const c=await hsSor({k:'gir',jeton:r.credential});
    if(c.hata){if(e)e.textContent=c.hata=='jeton'?'Google girişi doğrulanamadı, tekrar dene.':'Şu an giriş yapılamıyor, biraz sonra tekrar dene.';return}
    HS.h={u:c.u,o:c.o,ad:String(c.ad||'').slice(0,20),n:0,r:'',d:1,z:0};hsYaz();if(!$('men').classList.contains('hid'))closeMenu();if(play)toast('Giriş yapıldı, ilerlemen artık hesabında.','n',4000);if(c.n)hsYeni(c);else hsGonder()}catch(x){if(e)e.textContent='Sunucuya ulaşılamadı, tekrar dene.'}}
async function hsCikis(){const h=HS.h;if(!h)return;await hsGonder();try{await hsSor({k:'cik',u:h.u,o:h.o})}catch(e){}try{google.accounts.id.disableAutoSelect()}catch(e){}HS.h=null;hsYaz();if(play)toast('Hesaptan çıktın. İlerlemen bu cihazda da duruyor.','n',4000)}
let gsiS=null;const gsi=()=>gsiS||(gsiS=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>{google.accounts.id.initialize({client_id:HS.id,callback:hsGiris,auto_select:false,use_fedcm_for_button:true});ok()};s.onerror=()=>{gsiS=null;no(Error('gsi'))};document.head.append(s)}));
async function hsDugme(e){try{await gsi();e.textContent='';google.accounts.id.renderButton(e,{type:'standard',theme:'filled_blue',size:'large',text:'signin_with',shape:'rectangular',locale:'tr',width:260})}catch(x){e.textContent='Google düğmesi yüklenemedi. Reklam engelleyici açıksa bu site için kapat.'}}
function hesapMenu(){const e=document.createElement('div');e.className='gdg';menu('Google ile giriş',[{t:'Aynı Google hesabıyla telefonda da bilgisayarda da girersen hikâyen kaldığı yerden sürer. Google\'dan yalnızca kim olduğun sorulur, e-postan saklanmaz.'},{el:e},{l:'Vazgeç'}]);if(!play)busy=false;hsDugme(e)}
const hsYazi=()=>{const h=HS.h;if(!h)return'';if(HS.hata)return'Sunucuya ulaşılamıyor, ilerlemen bu cihazda duruyor.';if(!h.z)return'Eşitleniyor';const s=(Date.now()-h.z)/1000;return'İlerlemen hesabında'+(s<90?', az önce eşitlendi.':s<5400?`, ${Math.round(s/60)} dk önce eşitlendi.`:'.')};
const hesapKal=()=>!HS.id?[]:[{g:'Kayıt'},...(HS.h?[{t:(HS.h.ad?HS.h.ad+'. ':'')+hsYazi()},{l:'Google hesabından çık',f:hsCikis}]:[{l:'Google ile giriş yap',keep:1,f:hesapMenu}])];
function hsDurum(){const e=$('hes');if(!e||play)return;show('hes',!!HS.id);if(!HS.id)return;const h=HS.h;$('hesy').textContent=h?(h.ad?h.ad+'. ':'')+hsYazi():'Telefonda da bilgisayarda da aynı yerden devam et:';$('hesb').textContent=h?'Çıkış yap':'Google ile giriş';$('hesb').onclick=h?hsCikis:hesapMenu}
function hsTick(d){if(!HS.h||!HS.id||(HS.t-=d)>0)return;HS.t=2;const iz=JSON.stringify([S.q,S.f,S.money,S.inv,S.seen.length,S.eggs,S.lambs,S.bales]);if(HS.cak){if(!busy&&!mode&&!dlg&&!ODA)hsSec();return}if(iz!=HS.iz||T0-HS.son>40&&performance.now()-HS.gir<45000){HS.iz=iz;hsGonder()}}
for(const n of['pointerdown','keydown','pointermove'])addEventListener(n,()=>HS.gir=performance.now(),{passive:true});
async function hsBasla(){// dünya kurulmadan önce; sunucuda daha yenisi varsa onunla açılır
  try{const r=await fetch('kayit.php',{cache:'no-store'});const c=r.ok?await r.json():{};if(c.var==1)HS.id=String(c.id||'')}catch(e){}hsDurum();if(HS.id&&HS.h)await Promise.race([hsKontrol(),new Promise(r=>setTimeout(r,3500))])}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hsGonder(true);else if(performance.now()-HS.bak>15000){HS.bak=performance.now();hsKontrol()}});addEventListener('pagehide',()=>hsGonder(true));
