// Sürülebilir kırmızı çekici ve beyaz brandalı kırmızı dorse; çekilen her şeyin (dorse, traktör römorku) ortak hareketi ve çarpışması.
// Yerel eksen: -Z ön, +X sağ. Marka taşımaz, çizim bu oyuna özgüdür.
'use strict';
/* ---------- çekilenler: x,z bağlantı noktası, yaw yönü; TL bağlantıdan dingile, kp araç ortasından bağlantıya, on/son gövdenin uçları ---------- */
const TREY=[];
function treyKutu(T){const o=(T.on+T.son)/2;return{x:T.x+Math.sin(T.yaw)*o,z:T.z+Math.cos(T.yaw)*o,yaw:T.yaw,w:T.w,l:(T.son-T.on)/2}}
const treyNokta=(T,t)=>({x:T.x+Math.sin(T.yaw)*t,z:T.z+Math.cos(T.yaw)*t});
function treyCek(T,c,d){// dingil izinde kalır, bağlantı noktası aracı izler
  const b=treyNokta(T,T.TL),x=c.x+Math.sin(c.yaw)*T.kp,z=c.z+Math.cos(c.yaw)*T.kp;if(d)T.yaw=Math.atan2(b.x-x,b.z-z);T.x=x;T.z=z;const g=wrap(T.yaw-c.yaw);if(Math.abs(g)>T.kg){T.yaw=c.yaw+Math.sign(g)*T.kg;if(c.v<0)c.v*=.7}}
function treyKoy(T,c,d){
  const a=d?1-Math.exp(-d*14):1,b=treyNokta(T,T.TL),s=Math.sin(T.yaw),k=Math.cos(T.yaw),q=T.iz,y=c.y-Math.sin(c.pi)*T.kp;
  const l=yumT(b.x-k*q,b.z+s*q),r=yumT(b.x+k*q,b.z-s*q),yb=(groundT(b.x-k*q,b.z+s*q)+groundT(b.x+k*q,b.z-s*q))/2;T.y=y;T.pi=lerp(T.pi||0,Math.atan2(y-yb,T.TL),a);T.ro=lerp(T.ro||0,Math.atan2(r-l,q*2),a);
  T.g.position.set(T.x,y,T.z);T.g.rotation.set(T.pi,T.yaw,T.ro,'YXZ');const v=c.v*Math.cos(wrap(T.yaw-c.yaw));for(const w of T.g.wh)w.w.rotation.x-=v*(d||0)/w.R}
function treyIt(T,c,t,ex,ez){// t metre geride, (ex,ez) kadar itildi: yana olan döndürür, boyuna olan aracı durdurur
  const s=Math.sin(T.yaw),k=Math.cos(T.yaw),yan=ex*k-ez*s,boy=ex*s+ez*k;T.yaw+=clamp(yan/Math.max(1.4,t),-.09,.09);if(boy){c.x+=s*boy;c.z+=k*boy;T.x+=s*boy;T.z+=k*boy;c.g.position.x+=s*boy;c.g.position.z+=k*boy}
  const V=Math.abs(c.v);if(Math.abs(boy)>Math.abs(yan)*.7&&boy*c.v>0)c.v*=V>3?-.12:.2;else c.v*=.985;if(V>2.5&&T0-(T.ct||-9)>.35){T.ct=T0;snd.nz(.25,.2,220);if(c==pl.car)pl.sars=Math.min(.35,(pl.sars||0)+V*.012)}}
function treyEngel(T,c){// yapılar, ağaçlar, öbür çekilenler ve otobüs
  const y=c.y;for(const t of T.nok){const p=treyNokta(T,t),x=p.x,z=p.z;if(pushOut(p,T.r,y)|treePush(p,T.r*.8,y)|solidPush(p,T.r,y,T.yuk))treyIt(T,c,t,p.x-x,p.z-z)}
  const kes=(B,yy)=>{if(Math.abs(yy-y)>3)return;const A=treyKutu(T);if(Math.hypot(A.x-B.x,A.z-B.z)>A.l+B.l+2)return;const k=kutuKes(A,B);if(k)treyIt(T,c,Math.max(1.4,(k.x-T.x)*Math.sin(T.yaw)+(k.z-T.z)*Math.cos(T.yaw)),k.nx*k.d,k.nz*k.d)};
  for(const U2 of TREY)if(U2!=T&&U2.g.visible)kes(treyKutu(U2),U2.y||0);const B=OTO.b;if(B&&B.visible)kes({x:B.position.x,z:B.position.z,yaw:B.rotation.y,w:1.17,l:3.95},B.position.y)}
function treyCarp(T,c){// dorsenin ya da römorkun arabalara ve trafiğe çarpması
  const A=treyKutu(T),v=c.v*Math.cos(wrap(T.yaw-c.yaw)),vx=-Math.sin(T.yaw)*v,vz=-Math.cos(T.yaw)*v;
  const vur=(B,m,hx,hz,it)=>{if(Math.hypot(A.x-B.x,A.z-B.z)>A.l+B.l+1)return;const k=kutuKes(B,A);if(!k)return;const rel=(hx-vx)*k.nx+(hz-vz)*k.nz,j=rel<0?-1.15*rel:0;it(k,k.nx*j,k.nz*j);if(j){c.v*=1-Math.min(.5,m/(m+T.m+kutle(c)));if(-rel>.7&&T0-(T.cz||-9)>.15){T.cz=T0;snd.carp(-rel)}}};
  for(const k of cars){if(k==c||k.uz||k.koyde||Math.abs((k.y||0)-(c.y||0))>2.5)continue;const s=Math.sin(k.yaw),q=Math.cos(k.yaw);vur(kutu(k),kutle(k),-s*(k.v||0)+(k.kx||0),-q*(k.v||0)+(k.kz||0),(t,ix,iz)=>{k.x+=t.nx*t.d;k.z+=t.nz*t.d;arIt(k,ix,iz,t);if(!k.kx&&!k.kz&&!k.kw)place(k,0)})}
  for(const k of traf){if(!k.on)continue;const t=boyT[k.g.kind]||boyT.taksi,h=k.g.rotation.y,p=k.g.position;vur({x:p.x,z:p.z,yaw:h,w:t[0]/2,l:t[1]/2},AGIR[k.g.kind]||1150,-Math.sin(h)*k.v,-Math.cos(h)*k.v,(q,ix,iz)=>{k.ox=(k.ox||0)+q.nx*q.d;k.oz=(k.oz||0)+q.nz*q.d;if(ix||iz){const w=[ix,iz,q.x-p.x,q.z-p.z];trafVur(k,...w);if(ODA)olay({e:'trf',a:[k.c,k.k,...w.map(n=>yuv(n))]})}})}}
function treyIn(p,r){// yürüyeni gövdenin dışında tut
  for(const T of TREY){if(!T.g.visible||Math.abs((T.y||0)-p.y)>3.5)continue;const A=treyKutu(T),dx=p.x-A.x,dz=p.z-A.z,s=Math.sin(A.yaw),k=Math.cos(A.yaw),u=dx*k-dz*s,v=dx*s+dz*k,a=A.w+r-Math.abs(u),b=A.l+r-Math.abs(v);if(a>0&&b>0){let U2=u,V2=v;if(a<b)U2=Math.sign(u||1)*(A.w+r);else V2=Math.sign(v||1)*(A.l+r);p.x=A.x+U2*k+V2*s;p.z=A.z-U2*s+V2*k}}}
const treyKapali=(x,y,z)=>{for(const T of TREY){if(!T.g.visible)continue;const A=treyKutu(T),dx=x-A.x,dz=z-A.z;if(Math.abs(dx)>14||Math.abs(dz)>14)continue;const s=Math.sin(A.yaw),k=Math.cos(A.yaw);if(Math.abs(dx*k-dz*s)<A.w+.15&&Math.abs(dx*s+dz*k)<A.l+.15&&y<(T.y||0)+T.yuk+.2)return true}return false};
/* ---------- çekici ve dorse ---------- */
const TIC={value:0},TO=5.58,DO=3.6;// çizim eksenindeki çekici ortası ve bağlantı pimi
function tirArac(PL='58 SF 958'){
  let K=[],SY=[],CM=[];const SL=[];const W=[],KIR=0xa3161a,KIR2=0x86121a,ALU=0xb3b9bd,GRI=0x4a4e52,KOYU=0x17181a;// K boya, SY mat plastik ve şasi, CM lamba ve cam, W saydam cam
  const kes=(pts,delik)=>{const f=(s,P)=>P.forEach(([a,h],i)=>i?s.lineTo(-a,h):s.moveTo(-a,h)),s=new THREE.Shape();f(s,pts);for(const d of delik||[]){const p=new THREE.Path();f(p,d);s.holes.push(p)}return s};
  const ex=(L,pts,w,b,x,y,z,c,ry2=0,delik)=>{const g=new THREE.ExtrudeGeometry(kes(pts,delik),{depth:w-2*b,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,steps:1});g.translate(0,0,-(w-2*b)/2);g.rotateY(Math.PI/2);put(L,g,x,y,z,c,0,ry2)};// pts: [z, y] yan kesit
  /* çekici kabini: içi boş kabuk, camlardan sürücü görünür */
  const c1=[[-7.80,2.18],[-7.58,3.02],[-6.92,3.02],[-6.92,2.18]],c2=[[-6.72,2.45],[-6.72,2.98],[-6.24,2.98],[-6.24,2.45]];
  for(const s of[-1,1]){ex(K,[[-8.10,1.02],[-8.12,1.95],[-8.02,2.20],[-7.76,3.16],[-7.52,3.52],[-7.05,3.78],[-6.06,3.78],[-6.02,1.02]],.16,.05,s*1.17,0,0,KIR,0,[c1,c2]);ex(W,c1,.012,0,s*1.17,0,0,0xffffff);ex(W,c2,.012,0,s*1.17,0,0,0xffffff)}
  ex(K,[[-8.13,1.02],[-8.16,1.95],[-8.06,2.21],[-7.92,2.21],[-7.98,1.02]],2.30,.02,0,0,0,KIR);
  ex(K,[[-7.80,3.14],[-7.55,3.54],[-7.06,3.83],[-6.03,3.83],[-6.03,3.73],[-7.03,3.73],[-7.48,3.46],[-7.70,3.12]],2.30,.02,0,0,0,KIR);
  bx(W,2.20,1.02,.012,0,2.68,-7.915,0xffffff,.262);
  ex(K,[[-7.42,3.62],[-6.95,3.90],[-6.45,4.0],[-6.02,4.0],[-6.02,3.62]],2.2,.06,0,0,0,KIR);// tavan rüzgârlığı
  ex(K,[[-8.16,.42],[-8.22,.62],[-8.20,.98],[-7.62,.98],[-7.62,.42]],2.44,.07,0,0,0,KIR);// ön tampon
  bx(SY,2.22,.05,.05,0,2.20,-8.13,KOYU,.26);
  for(const s of[-1,1]){// kapı, yan cam, basamak, ayna
    for(const[z,h,y]of[[-6.83,2.1,2.1],[-7.90,1.1,1.62]])bx(SY,.012,h,.018,s*1.224,y,z,0x4d0b0e);bx(SY,.012,.018,1.07,s*1.224,1.06,-7.36,0x4d0b0e);bx(SY,.03,.05,.22,s*1.235,1.92,-7.02,KOYU);
    ex(SY,[[-8.02,.42],[-8.02,.98],[-7.50,.98],[-7.42,.42]],.10,.02,s*1.17,0,0,GRI);for(const y of[.50,.76])bx(SY,.16,.05,.42,s*1.19,y,-7.76,0x26282b);
    bx(SY,.36,.05,.05,s*1.36,3.12,-7.86,KOYU);bx(SY,.09,.62,.22,s*1.50,2.72,-7.86,KIR2);bx(CM,.07,.54,.02,s*1.50,2.72,-7.742,0x2a3238);bx(SY,.09,.24,.22,s*1.50,2.27,-7.86,KOYU);
    // çamurluk kemeri
    for(let i=0;i<9;i++){const a=.12+i/8*2.9;bx(SY,.44,.05,.24,s*1.02,.50+Math.sin(a)*.60,-6.76-Math.cos(a)*.60,KOYU,-(Math.PI/2-a))}
    // yan rüzgârlık ve etek
    ex(K,[[-5.98,1.05],[-5.98,3.70],[-5.62,3.60],[-5.52,1.05]],.05,.01,s*1.19,0,0,KIR);ex(K,[[-5.95,.42],[-5.95,1.02],[-4.36,1.02],[-4.36,.42]],.06,.015,s*1.18,0,0,KIR2);
    // far: iki katlı mercek, gündüz çubuğu, sinyal
    ex(SY,[[-8.20,1.02],[-8.20,1.42],[-7.86,1.42],[-7.90,1.02]],.44,.03,s*.98,0,0,KOYU);for(const x of[.86,1.06])put(CM,gCyl24,s*x,1.17,-8.235,0xe9eef2,Math.PI/2,0,0,.075,.03,.075);bx(CM,.40,.035,.03,s*.97,1.35,-8.235,0xf6f8fa);bx(CM,.07,.16,.03,s*1.17,1.17,-8.225,0xe08a20);put(CM,gCyl24,s*.92,.60,-8.29,0xdfe6ea,Math.PI/2,0,0,.07,.03,.07);
    bx(CM,.10,.05,.05,s*.9,3.95,-6.98,0xf0a030);bx(CM,.10,.05,.05,s*.32,4.0,-6.90,0xf0a030);
    put(SY,gCyl24,s*.42,4.08,-6.55,ALU,Math.PI/2,0,0,.05,.62,.05);cn(SY,.10,.18,s*.42,4.08,-6.94,ALU,Math.PI/2)}
  // ızgara: yatay çıtalar; silecek, güneşlik, tampon hava girişi
  ex(SY,[[-8.15,1.02],[-8.17,1.98],[-8.02,1.98],[-8.02,1.02]],1.44,.02,0,0,0,KOYU);for(let i=0;i<7;i++)bx(SY,1.36,.045,.05,0,1.10+i*.125,-8.20,i==6?ALU:0x5d6367);bx(SY,1.5,.22,.05,0,.64,-8.285,KOYU);bx(SY,2.18,.18,.30,0,3.34,-7.86,0x1c1f22,-.35);for(const x of[-.55,.35])bx(SY,.72,.02,.02,x,2.32,-8.13,KOYU,0,0,.22);
  bx(SY,2.2,2.6,.04,0,2.4,-5.99,0x7a1015);
  /* kabin içi: döşeme, gösterge, direksiyon, iki koltuk, yatak */
  for(const s of[-1,1])ex(SY,[[-7.94,1.52],[-7.94,2.22],[-7.70,3.14],[-7.44,3.50],[-7.02,3.72],[-6.05,3.72],[-6.05,1.52]],.012,0,s*1.078,0,0,0x57554f,0,[c1,c2]);bx(SY,2.14,.02,.34,0,2.225,-7.86,0x202125,.05);ex(SY,[[-7.80,3.12],[-7.66,3.12],[-7.46,3.43],[-7.02,3.70],[-7.00,3.67],[-7.43,3.39],[-7.62,3.08],[-7.80,3.08]],2.14,.004,0,0,0,0x57554f);
  for(const s of[-1,1]){ex(SY,c1,.155,0,s*1.17,0,0,0x46464a,0,[[[-7.70,2.265],[-7.515,2.935],[-7.005,2.935],[-7.005,2.265]]]);ex(SY,c2,.155,0,s*1.17,0,0,0x1b1c1f,0,[[[-6.635,2.535],[-6.635,2.895],[-6.325,2.895],[-6.325,2.535]]])}
  bx(SY,2.18,.06,1.95,0,1.50,-6.98,0x2a2b2f);bx(SY,2.14,2.2,.03,0,2.62,-6.03,0x8b8579);bx(SY,2.14,.02,1.2,0,3.70,-6.62,0xb7b1a3);for(const s of[-1,1])bx(SY,.02,.62,1.80,s*1.075,1.86,-6.96,0x3b3c41);
  ex(SY,[[-7.96,2.16],[-7.62,2.22],[-7.46,2.12],[-7.44,1.80],[-7.66,1.55],[-7.96,1.55]],2.14,.02,0,0,0,0x26272b);bx(SY,.66,.17,.12,-.62,2.29,-7.60,0x1c1d20,-.25);bx(CM,.52,.10,.01,-.62,2.295,-7.535,0x9fd0c0,-.25);bx(SY,.44,.30,.16,-.06,2.08,-7.44,0x1f2024,-.3);bx(CM,.26,.15,.01,-.06,2.15,-7.352,0x5b8fb0,-.3);for(let i=0;i<4;i++)bx(CM,.05,.03,.01,-.16+i*.07,1.98,-7.30,i==1?0xc23a2a:0xb9bdb8,-.3);
  bx(SY,.34,.20,.5,0,1.63,-6.95,0x303136);cy(SY,.012,.26,-.02,1.84,-6.92,0x1a1b1f);sp(SY,.032,.032,.032,-.02,1.98,-6.92,0x1a1b1f);cy(SY,.03,.62,-.62,2.13,-7.42,0x1a1b1f,-.62);
  for(const s of[-1,1]){bx(SY,.42,.30,.42,s*.62,1.68,-6.78,0x202125);bx(SY,.52,.15,.52,s*.62,1.94,-6.80,0x33353b);bx(SY,.24,.02,.46,s*.62,2.02,-6.80,0x7a1a1e);bx(SY,.50,.74,.13,s*.62,2.36,-6.49,0x33353b,.12);bx(SY,.24,.66,.02,s*.62,2.36,-6.565,0x7a1a1e,.12);bx(SY,.30,.18,.09,s*.62,2.83,-6.43,0x2b2d32,.12);bx(SY,.06,.05,.36,s*.33,2.20,-6.74,0x26272b)}
  bx(SY,2.10,.36,.40,0,1.72,-6.24,0x2b2c31);bx(SY,2.06,.13,.46,0,1.97,-6.26,0xa8a294);bx(SY,.52,.11,.34,.72,2.08,-6.24,0xd9d3c4);bx(SY,.9,.025,.42,-.35,2.045,-6.26,0x8a2f2a);
  /* çekici şasisi */
  for(const s of[-1,1]){bx(SY,.10,.28,4.6,s*.42,.88,-5.15,0x232528);put(SY,gCyl24,s*.92,.68,-5.18,ALU,Math.PI/2,0,0,.31,1.35,.31);for(const z of[-5.6,-4.76])put(SY,gCyl24,s*.92,.68,z,0x33373a,Math.PI/2,0,0,.322,.06,.322);for(let i=0;i<7;i++){const a=.35+i/6*2.45;bx(SY,.62,.04,.27,s*.94,.51+Math.sin(a)*.60,-3.55-Math.cos(a)*.60,KOYU,-(Math.PI/2-a))}bx(SY,.55,.42,.03,s*.94,.52,-2.86,0x1d1e20)}
  bx(SY,.9,.12,1.0,0,1.07,-3.6,0x2a2c2f);bx(SY,1.9,.10,.12,0,.84,-2.95,0x2a2c2f);
  const cek=[K,SY,CM];K=[];SY=[];CM=[];const br=[];
  /* dorse: taban, yan ray, ön duvar, arka kapı */
  bx(K,2.52,.20,13.55,0,1.20,1.45,KIR);for(const s of[-1,1]){bx(SY,.14,.40,12.6,s*.48,.92,1.9,0x7d1116);bx(K,.05,.09,13.5,s*1.255,3.98,1.45,0xd9d9d4)}
  bx(K,2.54,2.82,.09,0,2.62,-5.33,KIR);for(const x of[-.8,-.27,.27,.8])bx(K,.05,2.7,.03,x,2.62,-5.385,KIR2);
  for(const s of[-1,1]){bx(K,1.20,2.62,.06,s*.62,2.63,8.21,KIR);for(const y of[1.75,2.6,3.45])bx(K,1.12,.05,.03,s*.62,y,8.245,KIR2);for(const x of[.22,.86]){put(SY,gCyl24,s*x,2.62,8.28,ALU,0,0,0,.018,2.58,.018);for(const y of[1.42,3.84])bx(SY,.09,.07,.06,s*x,y,8.275,ALU);bx(SY,.05,.30,.05,s*x,1.95,8.30,ALU,0,0,.5*s)}for(const y of[1.6,2.3,3.0,3.7])bx(SY,.10,.09,.05,s*1.24,y,8.235,0x64080c);bx(K,.09,2.82,.12,s*1.235,2.62,8.19,KIR2)}
  bx(K,2.55,.12,.14,0,3.99,8.19,KIR2);bx(SY,2.5,.16,.12,0,1.12,8.22,0x2a2c2f);
  /* branda: hafif büzgülü beyaz örtü, kayışlar, tokalar */
  {const n=132,m2=8,p=[],cl=[],nr=[],ix=[],z0=-5.28,z1=8.14,y0=1.24,y1=3.99,w=[],BZ=C(0xe9e8e1),KR=C(0xb9b2a2);
    for(const s of[-1,1]){const b=p.length/3;for(let i=0;i<=n;i++)for(let j=0;j<=m2;j++){const z=lerp(z0,z1,i/n),v=j/m2,k=Math.sin(Math.PI*Math.min(1,v*1.02)),g=.011*Math.sin(z*11.3+Math.sin(z*1.7)*2)+.016*Math.sin(z*2.32+s)*k+.012*hash(i,s*3+7)*k;p.push(s*(1.262+g),lerp(y0,y1,v),z);const kr=clamp(.62*Math.exp(-v*4.5)+.30*hash(i>>2,j)*Math.exp(-v*2.5)+.25*sm(6.8,8.1,z)*(1-v),0,1);cA.copy(BZ).lerp(KR,kr);cl.push(cA.r,cA.g,cA.b)}
      for(let i=0;i<n;i++)for(let j=0;j<m2;j++){const a=b+i*(m2+1)+j,c=a+m2+1;s>0?ix.push(a,a+1,c,a+1,c+1,c):ix.push(a,c,a+1,a+1,c,c+1)}}
    const b=p.length/3,t=26;for(let i=0;i<=t;i++)for(const x of[-1.262,0,1.262]){const z=lerp(z0,z1,i/t);p.push(x,x?3.99:4.035+.012*(i%2),z);cA.copy(BZ).lerp(KR,.18+.2*hash(i,x*3+5));cl.push(cA.r,cA.g,cA.b)}for(let i=0;i<t;i++)for(const j of[0,1]){const a=b+i*3+j;ix.push(a,a+3,a+1,a+1,a+3,a+4)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(ix);g.computeVertexNormals();br.push(g)}
  bx(SY,2.34,2.62,13.3,0,2.60,1.43,0xbdbcb6);// brandanın içi: gölgeyi bu düşürür
  for(const s of[-1,1]){for(let i=0;i<22;i++){const z=-5.0+i*.615;bx(SY,.012,.62,.05,s*1.288,1.52,z,0x8b8e8c);bx(SY,.03,.10,.075,s*1.292,1.27,z,0xc2c6c8);bx(SY,.02,.13,.03,s*1.290,1.15,z,0x55595c)}for(let i=0;i<9;i++)bx(CM,.012,.05,.75,s*1.265,1.20,-4.5+i*1.5,i%2?0xd8d8d2:0xc23a2a);
    // yan koruma, palet kutusu, ayak, stop lambası, paçalık
    for(const y of[.55,.86])bx(SY,.05,.13,4.0,s*1.17,y,.85,ALU);for(const z of[-1.0,.9,2.75])bx(SY,.05,.55,.06,s*1.15,.80,z,0x8d9397);bx(SY,.17,.62,.17,s*.92,.86,-2.35,0x3a3d40);
    bx(SY,.52,.16,.06,s*.92,.92,8.27,0x202224);bx(SL,.24,.12,.03,s*1.03,.92,8.305,0xb3121a);bx(CM,.12,.12,.03,s*.83,.92,8.305,0xd8871c);bx(CM,.09,.12,.03,s*.71,.92,8.305,0xe6e6e2);bx(SY,.48,.50,.03,s*.98,.50,7.35,0x1d1e20);
    for(let i=0;i<3;i++)for(let k=0;k<5;k++){const a=.6+k/4*1.95;bx(SY,.44,.035,.30,s*1.0,.50+Math.sin(a)*.58,3.95+i*1.32-Math.cos(a)*.58,0x26282a,-(Math.PI/2-a))}}
  bx(SY,2.1,.50,1.1,0,.72,-.35,0x2a2c2f);bx(SY,2.38,.12,.10,0,.52,8.20,0xe4e2da);for(let i=0;i<8;i++)bx(CM,.15,.122,.012,-1.05+i*.30,.52,8.257,0xb8231f);bx(SY,1.3,.07,.05,0,.72,8.2,0x2a2c2f);
  /* sahneye hazırla */
  const dm=[{specular:0x6a5a5c,shininess:55},{specular:0x26282a,shininess:18},{specular:0x4c565e,shininess:70}].map(o=>new THREE.MeshPhongMaterial({vertexColors:true,...o})),_i=dm[1].onBeforeCompile=s=>{s.uniforms.uIc=TIC;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uIc;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=(diffuseColor.rgb+.012)*uIc;')},ek=(g,geo,m,kay)=>{geo.translate(0,0,kay);const o=new THREE.Mesh(geo,m);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  const gd=new THREE.Group(),dg=new THREE.Group();gd.wh=[];dg.wh=[];cek.forEach((l,i)=>ek(gd,merge(l),dm[i],TO));[K,SY,CM].forEach((l,i)=>ek(dg,merge(l),dm[i],DO));ek(dg,merge(SL),gd.sm=TR_STOP.clone(),DO);
  ek(dg,br[0],new THREE.MeshPhongMaterial({vertexColors:true,specular:0x1c1c1a,shininess:12,side:THREE.DoubleSide}),DO).castShadow=false;
  gd.cam_=ek(gd,merge(W),new THREE.MeshPhongMaterial({color:0x33414c,transparent:true,opacity:.34,side:THREE.DoubleSide,specular:0xaab8c4,shininess:90,depthWrite:false}),TO);gd.cam_.castShadow=false;
  {const l=[];for(const s of[-1,1]){bx(l,.12,.62,.12,s*.92,.45,-2.35,0x55595d);bx(l,.30,.05,.30,s*.92,.13,-2.35,0x3a3d40)}gd.ayak=ek(dg,merge(l),dm[1],DO)}
  // tekerler: [x, genişlik, renk, çift mi]
  const tek=(L,x,w,c,cift)=>{const s=Math.sign(x),t=(X2,W2)=>{put(L,new THREE.CylinderGeometry(1,1,1,22),X2,0,0,0x18181a,0,0,Math.PI/2,.50,W2,.50);put(L,new THREE.CylinderGeometry(1,1,1,22),X2,0,0,0x26262a,0,0,Math.PI/2,.455,W2+.02,.455)};t(x,w);if(cift)t(x-s*(w+.05),w);const F=x+s*w/2;
    put(L,gCyl24,F-s*.02,0,0,c,0,0,Math.PI/2,.30,.07,.30);put(L,gCyl24,F-s*.004,0,0,0x3a3d40,0,0,Math.PI/2,.215,.075,.215);put(L,gCyl24,F+s*.03,0,0,c,0,0,Math.PI/2,.115,.10,.115);for(let i=0;i<10;i++){const a=i/10*TAU;bx(L,.05,.034,.034,F+s*.022,Math.cos(a)*.165,Math.sin(a)*.165,0xd5d8da,a)}};
  const dgl=(g,x,z,f,on)=>{const l=[];f(l);const h=new THREE.Group(),m=new THREE.Mesh(merge(l),dm[1]);m.castShadow=m.receiveShadow=true;h.add(m);h.w=m;h.R=.5;h.front=on;h.position.set(x,.5,z);g.wh.push(h);g.add(h)};
  for(const s of[-1,1])dgl(gd,s*1.06,-6.76+TO,l=>tek(l,s*.0001,.32,ALU),true);dgl(gd,0,-3.55+TO,l=>{for(const s of[-1,1])tek(l,s*1.09,.27,0x9da3a7,true);put(l,gCyl24,0,0,0,0x2a2c2f,0,0,Math.PI/2,.09,1.9,.09)});
  const ucL=[];for(const s of[-1,1])tek(ucL,s*1.05,.38,0x9da3a7);put(ucL,gCyl24,0,0,0,0x2a2c2f,0,0,Math.PI/2,.09,1.9,.09);for(let i=0;i<3;i++)dgl(dg,0,3.95+i*1.32+DO,l=>l.push(...ucL.map(g=>g.clone())));
  // direksiyon ayrı durur, ellerle birlikte döner
  {const l=[];put(l,new THREE.TorusGeometry(.215,.017,8,26),0,0,0,0x17181b);bx(l,.40,.04,.022,0,0,0,0x1d1e22);bx(l,.04,.20,.022,0,-.10,0,0x1d1e22);put(l,gCyl24,0,0,.004,0x26272b,Math.PI/2,0,0,.062,.034,.062);const a=new THREE.Group(),m=new THREE.Mesh(merge(l),dm[1]);a.position.set(-.62,2.40,-7.30+TO);a.rotation.x=-1.0;a.add(m);gd.add(a);gd.dir=m;gd.gos=gosMesh(.30,.105,-.62,2.297,-7.528+TO,-.25);gd.add(gd.gos)}
  // plaka
  {const c=document.createElement('canvas');c.width=520;c.height=112;const q=c.getContext('2d');q.fillStyle='#f4f4f0';q.fillRect(0,0,520,112);q.fillStyle='#173f9a';q.fillRect(0,0,50,112);q.fillStyle='#fff';q.font='700 27px Barlow,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('TR',25,90);q.fillStyle='#111';q.font='800 98px "Barlow Condensed",sans-serif';q.save();q.translate(286,60);q.scale(Math.min(1.12,430/q.measureText(PL).width),1);q.fillText(PL,0,0);q.restore();q.strokeStyle='#111';q.lineWidth=5;q.strokeRect(2.5,2.5,515,107);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    const m=new THREE.MeshLambertMaterial({map:t});for(const[g,y,z,r]of[[gd,.52,-8.315+TO,Math.PI],[dg,.735,8.31+DO,0]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.52,.112),m);p.position.set(0,y,z);p.rotation.y=r;g.add(p)}}
  gd.kind='tir';const T={g:dg,x:0,z:0,yaw:0,TL:5.27+DO,kp:TO-DO,on:-5.38+DO,son:8.34+DO,w:1.29,iz:1.05,kg:1.28,m:14000,r:1.2,yuk:3.8,nok:[2.4,4.4,6.4,8.4,10.6]};
  return Object.assign(gd,{T,seat:[-.62,0,-6.66+TO],eye:2.80,goz:[-.62,2.80,-6.88+TO],egim:-.02,rig:{x:-.62,y:2.04,z:-6.80+TO,rec:-.24,fx:.13,fy:1.55,fz:-7.44+TO,w:{x:-.62,y:2.40,z:-7.30+TO,r:.215,t:-1.0}},kolt:[null,{x:.62,y:2.04,z:-6.80+TO,rec:-.24,fx:.12,fy:1.55,fz:-7.40+TO},{x:0,y:2.05,z:-6.40+TO,rec:-.10,fx:.10,fy:1.74,fz:-6.92+TO}],
    L:5.45,Wd:2.5,wb:3.21,ark:2.03,giris:-1.2,name:'Kırmızı tır',ek:'a bin',cam:[21.5,5.3],eng:3,vmax:25,off:9,acc:1.5,motor:1,
    mot:{or:[26,17,11.5,8.2,6,4.5,3.5,2.9],r:.5,m:24000,t:2500,hava:.00015,kes:2100,tut:.72,yan:.46,cek:1.7,sinir:25.2,geri:[1.2,3.4],rol:650}})}
const TIRYER=()=>{const X=-13.2,Z=5.1,r=-Math.PI/2+.033;return[X-Math.sin(r)*TO,Z-Math.cos(r)*TO,r]};
/* ---------- her kare: ayaklar, direksiyon, hava freni, geri vites ---------- */
function tirTick(d){const c=cars[3];if(!c||c.kind!='tir'||c.koyde)return;const b=pl.car==c&&!pl.yolcu||!!c.uz,V=Math.abs(c.v),ses=kornaUz(c.x,c.z);c.ayak.position.y=damp(c.ayak.position.y,b||V>.3?.44:0,2.2,d);
  if(V>2)c.hiz=1;else if(V<.12&&c.hiz){c.hiz=0;if(ses>.02)snd.havaFreni(ses)}
  if(c.sb&&!b&&ses>.02)snd.havaFreni(ses*1.05);c.sb=b;if(b&&c.v<-.25&&ses>.03){c.bt=(c.bt||0)-d;if(c.bt<0){c.bt=.82;snd.geriVites(ses)}}else c.bt=0}
