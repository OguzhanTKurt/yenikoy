// KOSTÜ logosu: amblem, yuvarlak mühür ve yatay biçim, tamamı canvas yollarıyla (resim dosyası yok).
'use strict';
const KOSTULOGO=(()=>{
const LAC='#0b3a57',YES='#22a34a',YAZI='"Barlow Condensed","Roboto Condensed","Arial Narrow",sans-serif';
// Amblem 1030x1050'lik çizim biriminde ölçüldü; merkez (0,0), yarıçap 523. Sol üst çeyrek çizilir, dört kez döndürülür.
function amblem(g,cx,cy,R,tek){
  g.save();g.translate(cx,cy);g.scale(R/523,R/523);
  const yes=tek||YES,lac=tek||LAC;
  const P=(x,y)=>[x-510,y-525],Q=(x,y)=>[y-525,x-510];// Q: köşegene göre yansı
  const M=(f,x,y)=>g.moveTo(...f(x,y)),L=(f,x,y)=>g.lineTo(...f(x,y)),Cc=(f,a,b,c,d,e,h)=>g.bezierCurveTo(...f(a,b),...f(c,d),...f(e,h)),Qq=(f,a,b,c,d)=>g.quadraticCurveTo(...f(a,b),...f(c,d));
  g.lineJoin='round';
  for(let i=0;i<4;i++){
    g.save();g.rotate(i*Math.PI/2);
    g.fillStyle=yes;g.beginPath();M(P,510,0);Qq(P,548,112,645,146);L(P,602,160);Qq(P,548,145,510,103);Qq(P,472,145,418,160);L(P,375,146);Qq(P,472,112,510,0);g.fill();
    for(const f of[P,Q]){
      g.strokeStyle=lac;g.lineCap='round';g.lineWidth=24;g.beginPath();M(f,505,304);Qq(f,522,348,556,372);g.stroke();g.lineWidth=50;g.lineCap='butt';g.beginPath();M(f,508,305);Cc(f,475,225,420,193,350,193);Cc(f,272,193,225,204,180,190);g.stroke();
      g.fillStyle=lac;g.beginPath();M(f,136,152);Qq(f,185,178,250,167);L(f,222,216);L(f,150,240);Qq(f,166,195,136,152);g.fill();
      g.fillStyle=yes;g.beginPath();M(f,323,224);L(f,369,224);Qq(f,354,305,373,386);Qq(f,300,362,208,385);L(f,208,340);Qq(f,262,324,314,334);Qq(f,317,280,323,224);g.fill();
      g.strokeStyle=yes;g.lineWidth=19;g.lineCap='round';g.beginPath();M(f,510,415);Cc(f,492,388,470,376,445,383);Cc(f,420,390,398,385,375,388);g.stroke();
    }
    g.fillStyle=lac;g.beginPath();M(P,433,406);L(P,451,408);L(P,449,468);L(P,390,470);L(P,392,450);L(P,432,448);g.closePath();g.fill();
    g.restore();
  }
  g.strokeStyle=lac;g.lineWidth=30;g.beginPath();g.arc(0,0,64,0,Math.PI*2);g.stroke();
  g.restore();
}
// yay üstünde yazı; ust: harf tepeleri dışarı (üst yarı), değilse içeri (alt yarı)
function yayYazi(g,s,r,a0,a1,ust,ara=0){
  const h=[...s].map(c=>g.measureText(c).width),T=h.reduce((a,b)=>a+b+ara,-ara),yay=(a1-a0)*r,k=Math.min(1,yay/T);let u=0;if(k==1&&h.length>1)ara+=(yay-T)/(h.length-1);
  [...s].forEach((c,i)=>{const a=ust?a0+(u+h[i]*k/2)/r:a1-(u+h[i]*k/2)/r;g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.rotate(ust?a+Math.PI/2:a-Math.PI/2);g.scale(k,1);g.textAlign='center';g.textBaseline='middle';g.fillText(c,0,0);g.restore();u+=(h[i]+ara)*k});
}
function muhur(g,cx,cy,R){
  g.save();g.translate(cx,cy);g.scale(R/465,R/465);const D=Math.PI/180;
  const daire=(r,f,s,w)=>{g.beginPath();g.arc(0,0,r,0,Math.PI*2);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
  daire(465,'#fff');daire(461,null,LAC,7);
  g.fillStyle=YES;g.beginPath();g.arc(0,0,448,133*D,47*D);g.arc(0,0,332,47*D,133*D,true);g.closePath();g.fill();
  g.fillStyle=LAC;g.beginPath();g.arc(0,0,448,49*D,131*D);g.arc(0,0,332,131*D,49*D,true);g.closePath();g.fill();
  g.strokeStyle='#fff';g.lineWidth=11;for(const a of[48,132]){g.beginPath();g.moveTo(Math.cos(a*D)*326,Math.sin(a*D)*326);g.lineTo(Math.cos(a*D)*452,Math.sin(a*D)*452);g.stroke()}
  daire(318,null,LAC,6);
  g.fillStyle='#fff';g.font='500 72px '+YAZI;yayYazi(g,'KOCAELİ SAĞLIK VE TEKNOLOJİ ÜNİVERSİTESİ',390,145*D,395*D,true,3);
  g.font='700 92px '+YAZI;yayYazi(g,'KOSTÜ',391,62*D,118*D,false,16);
  g.fillStyle=YES;g.font='600 36px '+YAZI;g.textBaseline='middle';g.textAlign='left';let x=-54;for(const c of'2009'){g.fillText(c,x,283);x+=g.measureText(c).width+13}
  amblem(g,0,-4,262);
  g.restore();
}
// satırı verilen ene harf aralığıyla yayar
function yay(g,s,x,y,w){const h=[...s].map(c=>g.measureText(c).width),T=h.reduce((a,b)=>a+b,0),ara=(w-T)/(h.length-1),k=ara<0?w/T:1;let u=x;g.textAlign='left';[...s].forEach((c,i)=>{g.save();g.translate(u,y);g.scale(k,1);g.fillText(c,0,0);g.restore();u+=h[i]*k+Math.max(0,ara)})}
// yatay biçim: en = 940/520 × boy
function yatay(g,x,y,H,beyaz){
  g.save();g.translate(x,y);g.scale(H/520,H/520);
  amblem(g,229,262,212,beyaz?'#fff':null);
  const ince=(a,b,c)=>{g.fillStyle=beyaz?'#fff':'#5a6b78';g.fillRect(a,b,c,6)};
  ince(432,62,486);ince(432,257,486);ince(432,450,195);ince(724,450,194);
  g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle=beyaz?'#fff':YES;g.font='800 178px "Montserrat","Poppins",Arial,sans-serif';
  const w=g.measureText('KOSTÜ').width;g.save();g.translate(432,226);g.scale(486/w,1);g.fillText('KOSTÜ',0,0);g.restore();
  g.fillRect(416,150,40,17);
  g.fillStyle=beyaz?'#fff':LAC;g.font='600 52px '+YAZI;['KOCAELİ SAĞLIK','VE TEKNOLOJİ','ÜNİVERSİTESİ'].forEach((s,i)=>yay(g,s,432,312+i*55,486));
  g.font='700 38px '+YAZI;g.textAlign='center';g.fillText('2009',675,466);
  g.restore();
}
const onbellek=new Map;
// tur: 'amblem' | 'muhur' | 'yatay' | 'yatayBeyaz'; boy: piksel yüksekliği
function tuval(tur,boy=512){
  const c=document.createElement('canvas');c.height=boy;c.width=tur.startsWith('yatay')?Math.round(boy*940/520):boy;const g=c.getContext('2d');
  if(tur=='muhur')muhur(g,boy/2,boy/2,boy/2-1);else if(tur.startsWith('yatay'))yatay(g,0,0,boy,tur=='yatayBeyaz');else amblem(g,boy/2,boy/2,boy/2-2);
  return c;
}
function doku(tur='amblem',boy=512){const k=tur+boy;let t=onbellek.get(k);if(!t){t=new THREE.CanvasTexture(tuval(tur,boy));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;onbellek.set(k,t)}return t}
return{amblem,muhur,yatay,tuval,doku,LAC,YES,YAZI};
})();
