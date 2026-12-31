// Büyük haritadaki işaretler: göl adları, yerler, duraklar, araçlar, görev
'use strict';
const HEK=[],MEK=[];// ek işaretler: büyük harita f(g,X,Y,s,w,h), mini harita f(g,s,yaw)
const kes=(D,x,y,w,h)=>{for(const r of D)if(Math.abs(r[0]-x)<(r[2]+w)/2&&Math.abs(r[1]-y)<(r[3]+h)/2)return true;D.push([x,y,w,h]);return false};
const ARRENK=k=>k=='araba'?'#2f7d4f':k=='traktor'?'#a8322a':k=='tir'?'#7d1f2e':'#1f6f8b';
function aracSimge(g,x,y,renk,tip,b=1){// yuvarlak içinde küçük araç
  g.save();g.translate(x,y);g.scale(b,b);g.fillStyle=renk;g.strokeStyle='#fff';g.lineWidth=2.5;g.beginPath();g.arc(0,0,13,0,TAU);g.fill();g.stroke();g.strokeStyle=g.fillStyle='#fff';g.lineWidth=2;
  if(tip=='bisiklet'){for(const s of[-1,1]){g.beginPath();g.arc(s*4.6,2.4,3.4,0,TAU);g.stroke()}g.beginPath();g.moveTo(-4.6,2.4);g.lineTo(-1,-3);g.lineTo(3,-3);g.lineTo(4.6,2.4);g.stroke()}
  else if(tip=='traktor'){g.fillRect(-1,-3,8,4);g.fillRect(-6,-7,6,8);g.beginPath();g.arc(-3.5,3.4,4.2,0,TAU);g.fill();g.beginPath();g.arc(5,4.4,2.6,0,TAU);g.fill()}
  else if(tip=='tir'){g.fillRect(-9.5,-5,11,7);g.fillRect(2.6,-3.4,5.6,5.4);for(const x of[-7,-3.6,4.6]){g.fillStyle='#fff';g.beginPath();g.arc(x,3.6,2.1,0,TAU);g.fill();g.fillStyle=renk;g.beginPath();g.arc(x,3.6,.8,0,TAU);g.fill()}}
  else{g.beginPath();g.moveTo(-8,3);g.lineTo(-7.4,-1);g.lineTo(-4.6,-1.6);g.lineTo(-2.6,-5);g.lineTo(3,-5);g.lineTo(5.4,-1.4);g.lineTo(8,-.6);g.lineTo(8,3);g.closePath();g.fill();for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(s*4.4,3.4,2.6,0,TAU);g.fill();g.fillStyle=renk;g.beginPath();g.arc(s*4.4,3.4,1.1,0,TAU);g.fill()}}
  g.restore()}
const yaziG=(g,t,x,y,r='#fff',b=16)=>{g.font=`700 ${b}px "Barlow Condensed"`;g.textAlign='center';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#0e1a28';g.strokeText(t,x,y);g.fillStyle=r;g.fillText(t,x,y)};
const uzakYaz=m=>m<1000?Math.round(m/10)*10+' m':(m/1000).toFixed(1).replace('.',',')+' km';
function haritaYazi(){const q=gorevde()?Q[S.q]:null,m=q&&(typeof q[1]=='function'?q[1]():q[1]);return mapSel?'Gitmek istediğin yere dokun. Yakınlaştırınca bütün köylerin adı çıkar.':(q?`Görev: ${m} `+(q[2]()?'':'(Haritada tek bir yeri yok.) '):'')+(!KOY?'Başka şehre gitmek için otoban çıkışına sür.':'Başka yere gitmek için duraktan (D) otobüse bin, otogardan aktarma yap.')}
function haritaIsaret(g,X,Y,s,w,h){
  const D=[],q=gorevde()?Q[S.q][2]():null,A=[],dur=s>.05&&!mapSel;
  // önce oyuncu, görev, araç ve durakların yerini ayır, yazılar üstüne binmesin
  D.push([X(pl.x),Y(pl.z),34,34]);if(q)D.push([X(q.x),Y(q.z)-22,46,60]);
  if(!mapSel)cars.forEach((c,i)=>{if(c==pl.car||c.koyde)return;let x=X(c.x),y=Y(c.z)+30;for(let n=0;n<4&&A.some(a=>Math.hypot(a[0]-x,a[1]-y)<56);n++)x+=58;A.push([x,y,c,i]);D.push([x,y+8,56,46])});
  if(dur)for(const d of DUR)D.push([X(d.x),Y(d.z),18,18]);
  g.save();for(const[x,z,ad]of W.gol||[]){const b=clamp(s*330,13,30);g.font=`italic 600 ${b}px Barlow`;g.textAlign='center';g.fillStyle='#e6f4ff';g.strokeStyle='#1d4d72';g.lineWidth=4;g.lineJoin='round';const t=ad.split(' '),px=X(x),py=Y(-z);[t[0],t.slice(1).join(' ')].forEach((q,j)=>{g.strokeText(q,px,py+j*b*1.05);g.fillText(q,px,py+j*b*1.05)});D.push([px,py+b*.2,b*6.4,b*2.2])}g.restore();
  g.textAlign='center';const on=p=>(p.n=='Yeniköy'?9:0)+(p.b&&p.r>300?6:0)+(p.t=='town'?7:0)+(p.n=='Suşehri Otogarı'?5:0)+(S.seen.includes(p.n)?1:0);
  for(const p of[...places].sort((a,b)=>on(b)-on(a))){const k=mapSel||S.seen.includes(p.n),x=X(p.x),y=Y(p.z);if(x<-80||y<-20||x>w+80||y>h+20)continue;g.font='700 16px "Barlow Condensed"';const t=k?p.n:p.n+' ?',W2=g.measureText(t).width+14,re=k?(p.b?'#6d3a22':'#1c4f8f'):'#5b6570';
    let yy=null;for(const o of[0,-25,25,-50,50])if(!kes(D,x,y+o,W2+4,26)){yy=y+o;break}g.strokeStyle='#fff';g.lineWidth=1.5;g.fillStyle=re;if(yy===null){g.beginPath();g.arc(x,y,4.5,0,TAU);g.fill();g.stroke();continue}
    if(yy!=y){g.beginPath();g.moveTo(x,y);g.lineTo(x,yy);g.stroke();g.beginPath();g.arc(x,y,3.5,0,TAU);g.fill();g.stroke()}g.beginPath();g.roundRect(x-W2/2,yy-12,W2,23,5);g.fill();g.stroke();g.fillStyle='#fff';g.fillText(t,x,yy+5)}
  if(dur)for(const d of DUR){const x=X(d.x),y=Y(d.z);if(x<-9||y<-9||x>w+9||y>h+9)continue;g.fillStyle='#1c4f8f';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.roundRect(x-8,y-8,16,16,3);g.fill();g.stroke();g.fillStyle='#fff';g.font='800 13px "Barlow Condensed"';g.fillText('D',x,y+4.5)}
  if(mapSel)return;if(hedefler().length)for(const q of[CIKIS,GISE])if(q){const x=X(q.x),y=Y(q.z);g.fillStyle='#1f7a3d';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.stroke();yaziG(g,'Otoban çıkışı',x,y-15,'#fff',16)}
  if(KOY){const x=X(USTA.x),y=Y(USTA.z);g.fillStyle='#8f2b24';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.stroke();yaziG(g,'Motor ustası',x,y-15,'#fff',16)}
  for(const f of HEK)f(g,X,Y,s,w,h);
  // ekran dışında kalan hedef: kenarda ok ve uzaklık
  const kenar=(x,z,renk,ad)=>{const px=X(x),py=Y(z);if(px>18&&py>70&&px<w-18&&py<h-18)return false;const cx=w/2,cy=h/2,dx=px-cx,dy=py-cy,k=Math.min((w/2-46)/Math.abs(dx||.01),(h/2-(dy<0?92:48))/Math.abs(dy||.01)),ex=cx+dx*k,ey=cy+dy*k;g.save();g.translate(ex,ey);g.save();g.rotate(Math.atan2(dy,dx));g.fillStyle=renk;g.strokeStyle='#16202c';g.lineWidth=2.5;g.beginPath();g.moveTo(17,0);g.lineTo(-9,-12);g.lineTo(-4,0);g.lineTo(-9,12);g.closePath();g.fill();g.stroke();g.restore();yaziG(g,ad+' '+uzakYaz(Math.hypot(x-pl.x,z-pl.z)),clamp(0,96-ex,w-96-ex),dy>0?-22:32,renk,18);g.restore();return true};
  for(const[x,y,c,i]of A){const ad=c.kind=='araba'?(i==0?'Araban':c.sah?c.sah+' arabası':c.name):c.name;if(i==0&&!pl.car&&kenar(c.x,c.z,'#8fe0ac',ad))continue;const X2=X(c.x),Y2=Y(c.z);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(X2,Y2);g.lineTo(x,y);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(X2,Y2,3.5,0,TAU);g.fill();aracSimge(g,x,y,ARRENK(c.kind),c.iki?'bisiklet':c.kind,1.1);if(s>.03)yaziG(g,ad,x,y+29,'#fff',15)}
  if(q&&!kenar(q.x,q.z,'#ffcf3f','Görev')){const x=X(q.x),y=Y(q.z);g.save();g.translate(x,y);g.fillStyle='#ffcf3f38';g.strokeStyle='#ffcf3f';g.lineWidth=2;g.beginPath();g.arc(0,0,17,0,TAU);g.fill();g.stroke();g.fillStyle='#ffcf3f';g.strokeStyle='#16202c';g.lineWidth=2.5;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-4,-12,-15,-16,-15,-28);g.arc(0,-28,15,Math.PI,0);g.bezierCurveTo(15,-16,4,-12,0,0);g.fill();g.stroke();g.fillStyle='#16202c';g.font='800 24px "Barlow Condensed"';g.textAlign='center';g.fillText('!',0,-20);g.restore();yaziG(g,'Görev',x,y-49,'#ffcf3f',18)}
}
