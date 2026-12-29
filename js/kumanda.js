// Oyun kumandası: telefona Bluetooth ile, bilgisayara kabloyla ya da Bluetooth ile bağlanan her standart kumanda.
'use strict';
const PAD={on:false,ps:false,eski:[],tut:{},kos:0,tek:{},n:0,uyku:null,gor:false};
const TUSAD={E:['X','□'],F:['Y','△'],A:['A','✕'],B:['B','○'],H:['LB','L1'],R:['RB','R1'],V:['R3','R3']},padAd=k=>(TUSAD[k]||[k,k])[PAD.ps?1:0];
const tusAd=k=>PAD.on&&TUSAD[k]?padAd(k):k,ipucu=(...l)=>PAD.on?' · '+l.map(([k,y])=>padAd(k)+' '+y).join(', '):touch?'':' · '+l.map(([k,y])=>k+' '+y).join(', ');
function padAc(v){if(PAD.on==v)return;PAD.on=v;document.body.classList.toggle('pad',v);if(!v){for(const k in PAD.tut)if(PAD.tut[k])K[k]=0;PAD.tut={};joy.x=joy.y=0;PAD.kos=0}$('kon').querySelector('small').textContent=v?'Devam: '+padAd('A'):'Devam: E veya dokun';hudT=0;padUyku()}
// kumandayla oynarken ekrana dokunulmaz; telefonun ekranı kendiliğinden kapanmasın
async function padUyku(){try{if(PAD.on&&play&&!document.hidden){if(!PAD.uyku||PAD.uyku.released)PAD.uyku=await navigator.wakeLock.request('screen')}else if(PAD.uyku){PAD.uyku.release();PAD.uyku=null}}catch(e){}}
document.addEventListener('visibilitychange',padUyku);addEventListener('touchstart',()=>padAc(false),{capture:true,passive:true});addEventListener('keydown',e=>{if(e.isTrusted)padAc(false)},true);
addEventListener('gamepadconnected',e=>{if(padUygun(e.gamepad))toast('Kumanda bağlandı.','n',2600)});addEventListener('gamepaddisconnected',()=>{if(PAD.on){padAc(false);toast('Kumanda ayrıldı.','n',2600);if(play&&!busy&&!mode)pause()}});
const padUygun=p=>p&&p.connected&&p.buttons.length>=10&&p.axes.length>=2;
function padBul(){let b=null;try{for(const p of navigator.getGamepads?.()||[])if(padUygun(p)&&(!b||p.mapping=='standard'&&b.mapping!='standard'||p.mapping==b.mapping&&p.timestamp>b.timestamp))b=p}catch(e){}return b}
const cubuk=(x=0,y=0)=>{const l=Math.hypot(x,y),o=.17;if(l<o)return[0,0];const k=Math.min(1,(l-o)/(.95-o))/l;return[x*k,y*k]};
/* ---------- menülerde gezinme: yön tuşları odağı, A seçimi yapar ---------- */
function padOdak(kok,y,x){const L=[...kok.querySelectorAll('button,input')].filter(e=>!e.disabled&&e.offsetParent);if(!L.length)return;const a=document.activeElement,i=L.indexOf(a);let e=null;
  if(i<0)e=L[0];else if(x&&a.type=='range'){a.value=+a.value+x*(a.max-a.min)/10;a.dispatchEvent(new Event('input',{bubbles:true}));return}
  else{const r=a.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let b=1e9;for(const q of L){if(q==a)continue;const s=q.getBoundingClientRect(),dx=s.left+s.width/2-cx,dy=s.top+s.height/2-cy,il=y?dy*y:dx*x,yan=y?Math.max(0,Math.abs(dx)-(s.width+r.width)/2):Math.abs(dy);if(il<4||x&&yan>r.height*.7)continue;const p=il+yan*2.5+(y?Math.abs(dx)*.05:0);if(p<b){b=p;e=q}}}
  if(e){e.focus({focusVisible:true});e.scrollIntoView({block:'nearest'})}}
function padBas(kok,bas,birak){const a=document.activeElement;if(!kok.contains(a)||a==document.body){if(bas)padOdak(kok,1,0);return}
  if(a.classList.contains('tut')){if(bas)a.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}));if(birak)a.dispatchEvent(new KeyboardEvent('keyup',{code:'Enter',bubbles:true}));return}if(bas&&a.tagName=='BUTTON')a.click()}
/* ---------- her kare ---------- */
function padTick(d){
  const p=padBul();if(!p){PAD.eski=[];return}const B=i=>{const b=p.buttons[i];return!!b&&(b.pressed||b.value>.5)},D=i=>p.buttons[i]?p.buttons[i].value||(p.buttons[i].pressed?1:0):0;
  const s=[];for(let i=0;i<17;i++)s[i]=B(i);const e=PAD.eski;PAD.eski=s;const bas=i=>s[i]&&e.length&&!e[i],birak=i=>!s[i]&&e[i];const[lx,ly]=cubuk(p.axes[0],p.axes[1]),[rx,ry]=cubuk(p.axes[2],p.axes[3]);
  if(!PAD.on){if(!(e.length&&s.some((v,i)=>v&&!e[i])||lx||ly||rx||ry))return;PAD.ps=/054c|dualshock|dualsense|playstation/i.test(p.id);padAc(true)}
  if(play!=PAD.gor){PAD.gor=play;padUyku()}
  const yon=(ad,v)=>{const q=PAD.tek;if(!v){q[ad]=0;return false}if(!q[ad]){q[ad]=.38;return true}q[ad]-=d;if(q[ad]<=0){q[ad]=.13;return true}return false};// basılı tutunca yinele
  const tut=(k,v)=>{if(!!PAD.tut[k]!=!!v){PAD.tut[k]=!!v;K[k]=v?1:0}},bos=()=>{for(const k in PAD.tut)tut(k,0);joy.x=joy.y=0};
  const acik=n=>!$(n).classList.contains('hid'),yu=yon('u',s[12]||ly<-.6),yd=yon('d',s[13]||ly>.6),yl=yon('l',s[14]||lx<-.6),yr=yon('r',s[15]||lx>.6),gez=k=>{if(yu||yd)padOdak(k,yd?1:-1,0);else if(yl||yr)padOdak(k,0,yr?1:-1);padBas(k,bas(0),birak(0))};
  if(acik('men')){bos();gez($('men'));if((bas(1)||bas(9))&&performance.now()-menT>250){menK=performance.now();closeMenu()}return}
  if(!play){bos();if(bas(4))$('arg').click();if(bas(5))$('ari').click();if(bas(9))$('bas').click();else gez($('ac'));return}
  if(RAD.panel){bos();gez($('rp'));if(bas(1)||bas(5)||bas(9))radPanel(false);return}
  if(acik('har')){bos();const z=Math.exp((D(7)-D(6)-ry)*d*1.6);if(lx||ly||z!=1){mv.x+=lx*d*620/mv.s;mv.z+=ly*d*620/mv.s;mv.s=clamp(mv.s*z,.018,2);drawMap()}padArti();if(bas(0)){const c=$('har').firstChild;haritaSec(c.clientWidth/2,c.clientHeight/2)}if(bas(1)||bas(8)||bas(9))if(acik('har'))mapToggle();return}
  if(dlg){bos();if(bas(0)||bas(2))nextLine();return}
  if(MEYDAN.pad&&MEYDAN.pad(d,s,e,bas,birak,lx,ly,yu,yd,yl,yr,gez,bos))return;
  if(busy){bos();return}
  // oyun
  const c=surdugum();if(c){joy.x=Math.sign(lx)*Math.pow(Math.abs(lx),1.5);joy.y=Math.pow(D(6),.6)-Math.pow(D(7),.6)}else{joy.x=lx;joy.y=ly}
  if(bas(10))PAD.kos=PAD.kos?0:1;if(!lx&&!ly)PAD.kos=0;tut('ShiftLeft',!pl.car&&(PAD.kos||D(7)>.3)||c&&c.kind=='bisiklet'&&s[0]);
  tut('Space',s[0]&&(PAD.tut.Space||bas(0))&&!mode&&!(c&&c.kind=='bisiklet'));tut('KeyH',c&&s[4]);if(rx||ry){const h=x=>Math.sign(x)*Math.pow(Math.abs(x),1.6)*d*1200;look(h(rx),h(ry)*.72)}
  if(bas(0)&&mode)key('Space');if(bas(2))key('KeyE');if(bas(3))key('KeyF');if(bas(1)&&(mode=='ant'||mode=='halay'))key('Escape');
  if(bas(5))key(radArac()?'KeyR':'KeyB');if(bas(11))key('KeyV');if(bas(8))key('KeyM');if(bas(9)){if(mode)key('Escape');else pause()}
  if(radArac()){for(const[i,k]of[[12,'ArrowUp'],[13,'ArrowDown'],[14,'ArrowLeft'],[15,'ArrowRight']])if(bas(i))radTus(k)}else if(bas(13)&&!mode)arabaCagir()}
function padArti(){// haritada seçilecek nokta
  if(PAD.n++%6&&PAD.ar==mv.x+mv.z+mv.s)return;PAD.ar=mv.x+mv.z+mv.s;const c=$('har').firstChild,g=c.getContext('2d'),x=c.clientWidth/2,y=c.clientHeight/2;g.strokeStyle='#ffcf3f';g.lineWidth=3;g.beginPath();g.moveTo(x-14,y);g.lineTo(x+14,y);g.moveTo(x,y-14);g.lineTo(x,y+14);g.stroke()}
function kumandaMenu(){const a=padAd;menu('Kumanda',[{t:'Kumandayı telefonun ya da bilgisayarın Bluetooth ayarından eşleştir, sonra bir tuşuna bas. Xbox, PlayStation ve standart kumandalar çalışır.'},
  {g:'Yürürken'},{t:`Sol çubuk yürü, sağ çubuk bak. ${a('A')} zıpla, ${a('E')} etkileşim ve konuşma, ${a('F')} araca bin. Koşmak için sol çubuğa bas ya da ${PAD.ps?'R2':'RT'} tut. Aşağı yön tuşu arabanı çağırır.`},
  {g:'Araçta'},{t:`${PAD.ps?'R2 gaz, L2':'RT gaz, LT'} fren ve geri. ${a('A')} el freni, ${a('H')} korna, ${a('R')} radyo, yön tuşları kanal ve ses, ${a('F')} in.`},
  {g:'Her yerde'},{t:`Sağ çubuğa bas: kamera. ${PAD.ps?'Share harita, Options':'View harita, Menu'} menü. Menülerde ${a('A')} seçer, ${a('B')} kapatır.`},{l:'Tamam',cls:'ana'}])}
