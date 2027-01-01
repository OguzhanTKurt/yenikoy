// Köy otobüsleri: özgün midibüs, duraklar, otogar, iki dakikada bir sefer, binme ve inme sahnesi
'use strict';
let midG=null;
const KAPI=[-3.30,-2.42],BY=.78;// kapı aralığı ve döşeme yüksekliği; ön -Z, kapı sağda (+X)
function midiGeo(){const SL=[];
  const L=[],I=[],G=[],AK=0xf1efe7,BN=0x1c6f86,KR=0xb8322a,SY=0x1b1c1f,GR=0x3a3c40;
  const O=[[-3.80,.40],[-3.88,.55],[-3.92,.75],[-3.925,1.02],[-3.92,1.12],[-3.90,1.25],[-3.875,1.33],[-3.78,1.60],[-3.68,1.88],[-3.58,2.14],[-3.52,2.28],[-3.49,2.35],[-3.44,2.50],[-3.36,2.62],[-3.18,2.72],[-2.9,2.765],[-1.5,2.79],[0,2.80],[1.5,2.79],[2.9,2.765],[3.3,2.72],[3.55,2.62],[3.69,2.46],[3.76,2.30],[3.82,2.0],[3.86,1.65],[3.885,1.42],[3.90,1.12],[3.91,1.02],[3.90,.75],[3.86,.55],[3.78,.40]],n=O.length;
  const nr=O.map((p,i)=>{const a=O[Math.max(0,i-1)],b=O[Math.min(n-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[-y/l,x/l]});
  const X=[[-1.15,.10],[-1.138,.05],[-1.10,.014],[-1.04,0],[-.97,0],[-.92,0],[-.45,0],[0,0],[.45,0],[.92,0],[.97,0],[1.04,0],[1.10,.014],[1.138,.05],[1.15,.10]];
  const P=(i,j,o=0)=>{const[x,d]=X[j],q=d-o,on=i<14?.055*(1-Math.min(1,(x/1.04)**2))*sm(14,9,i):0;return new V3(x,O[i][1]+nr[i][1]*-q,O[i][0]+nr[i][0]*-q-on)};
  // dış kabuk: ön, tavan, arka tek yüzey; iç yüzü ayrıca örülür
  const yuzey=(list,i0,i1,j0,j1,o,renk,cift)=>{const ps=[],ns=[],cs=[],K=new THREE.Color;for(let i=i0;i<i1;i++)for(let j=j0;j<j1;j++){const k=renk(i,j);if(k<0)continue;const q=[P(i,j,o),P(i+1,j,o),P(i+1,j+1,o),P(i,j+1,o)],N=(a,b)=>{const p=nr[a],x=X[b],e=b<4?-(1-b/4):b>10?(b-10)/4:0,v=new V3(e*1.1,p[1]*(1-Math.abs(e)*.6),p[0]*(1-Math.abs(e)*.6));return v.normalize()},m=[N(i,j),N(i+1,j),N(i+1,j+1),N(i,j+1)];K.set(k);
      for(const t of cift?[[0,2,1],[0,3,2],[0,1,2],[0,2,3]].map((a,u)=>[a,u>1?1:0]):[[[0,1,2],0],[[0,2,3],0]]){const a=q[t[0][0]],b=q[t[0][1]],c=q[t[0][2]];const f=b.clone().sub(a).cross(c.clone().sub(a)).dot(m[0]);const s=f>0?1:-1;for(const w of t[0]){ps.push(q[w].x,q[w].y,q[w].z);ns.push(m[w].x*s,m[w].y*s,m[w].z*s);cs.push(K.r,K.g,K.b)}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(ps.length/3*2),2));list.push(g)};
  const camOn=(i,j)=>i>=6&&i<10&&j>=5&&j<9,camAr=(i,j)=>i>=23&&i<26&&j>=5&&j<9;
  yuzey(L,0,n-1,0,14,0,(i,j)=>camOn(i,j)||camAr(i,j)?-1:(i>=6&&i<10&&j>=4&&j<10)||(i>=23&&i<26&&j>=4&&j<10)||i==5&&j>3&&j<10?SY:i>9&&i<12&&j>3&&j<10?SY:i<3||i>27?BN:i==3||i==27?KR:AK,true);
  yuzey(G,6,10,5,9,-.012,()=>0xffffff,false);yuzey(G,23,26,5,9,-.012,()=>0xffffff,false);
  // yan sac: pencere, kapı ve tekerlek boşluklu
  const zf=y=>{for(let i=0;i<14;i++)if(y<=O[i+1][1]){const t=(y-O[i][1])/(O[i+1][1]-O[i][1]);return lerp(O[i][0],O[i+1][0],t)+.055}return-3.3},zr=y=>{for(let i=n-1;i>19;i--)if(y<=O[i-1][1]){const t=(y-O[i][1])/(O[i-1][1]-O[i][1]);return lerp(O[i][0],O[i-1][0],t)-.055}return 3.6};
  const ust=O.slice(12,23).map((p,i)=>[p[0]-nr[i+12][0]*.10,p[1]-nr[i+12][1]*.10]);
  const sac=(s,p,col,del=[])=>{const S=new THREE.Shape(p.map(q=>new THREE.Vector2(q[0],q[1])));for(const[a,b,c,d,r]of del){const h=new THREE.Path();h.moveTo(a+r,c);h.lineTo(b-r,c);h.quadraticCurveTo(b,c,b,c+r);h.lineTo(b,d-r);h.quadraticCurveTo(b,d,b-r,d);h.lineTo(a+r,d);h.quadraticCurveTo(a,d,a,d-r);h.lineTo(a,c+r);h.quadraticCurveTo(a,c,a+r,c);S.holes.push(h)}const g=new THREE.ExtrudeGeometry(S,{depth:.045,bevelEnabled:false,curveSegments:4});put(L,g,s>0?1.15:-1.105,0,0,col,0,-Math.PI/2)};
  const kem=(z,r=.53)=>[...Array(13)].map((_,i)=>[z+Math.cos(i/12*Math.PI)*r,.42+Math.sin(i/12*Math.PI)*r]),WZ=[-1.62,2.35],D=KAPI;
  const pen=[[-2.14,-.74,1.40,2.27,.07],[-.62,.78,1.40,2.27,.07],[.90,2.30,1.40,2.27,.07],[2.42,3.52,1.40,2.27,.07]];
  for(const s of[-1,1]){const alt=(a,b)=>[...(b>3?[[zr(1.02),1.02],[zr(.42),.42],...kem(WZ[1])]:[]),...kem(WZ[0])];
    if(s>0){sac(1,[[zf(.42),.42],[D[0],.42],[D[0],1.02],[zf(1.02),1.02]],BN);sac(1,[[D[1],1.02],...alt(0,4),[D[1],.42]],BN);
      sac(1,[[zf(1.02),1.02],[D[0],1.02],[D[0],2.30],[D[1],2.30],[D[1],1.02],[zr(1.02),1.02],[zr(1.5),1.5],[zr(2),2],...ust.slice().reverse(),[zf(2.2),2.2],[zf(1.6),1.6]],AK,pen)}
    else{sac(-1,[[zf(1.02),1.02],...alt(0,4),[zf(.42),.42]],BN);sac(-1,[[zf(1.02),1.02],[zr(1.02),1.02],[zr(1.5),1.5],[zr(2),2],...ust.slice().reverse(),[zf(2.2),2.2],[zf(1.6),1.6]],AK,[...pen,[-3.28,-2.30,1.24,2.22,.08]])}
    const w=s*1.152;if(s>0)bx(L,.006,.10,6.2,w,1.07,.72,KR),bx(L,.006,.10,.42,w,1.07,-3.56,KR);else bx(L,.006,.10,7.6,w,1.07,0,KR);
    for(const p of pen)bx(G,.008,p[3]-p[2],p[1]-p[0],s*1.128,(p[2]+p[3])/2,(p[0]+p[1])/2,0xffffff);if(s<0)bx(G,.008,.98,.98,-1.128,1.73,-2.79,0xffffff);
    for(const p of pen)bx(I,.012,.16,p[1]-p[0]+.04,s*1.085,2.24,(p[0]+p[1])/2,0x9c2a2f);// perde saçağı
    for(const p of pen)for(const z of[p[0]+.06,p[1]-.06])bx(I,.03,.84,.10,s*1.08,1.82,z,0x9c2a2f);
    for(const z of WZ){put(I,new THREE.CylinderGeometry(.55,.55,.34,12,1,true,0,Math.PI),s*.95,.42,z,0x232427,0,0,Math.PI/2)}
    // ayna, farlar, stoplar
    cy(L,.016,.34,s*1.06,2.10,-3.78,SY,-.9,0,s*.5);bx(L,.05,.36,.22,s*1.24,1.92,-3.92,SY,0,s*.25);bx(L,.012,.30,.17,s*1.235,1.92,-3.90,0x9fb4bd,0,s*.25);
    cy(L,.125,.05,s*.80,.78,-3.955,0xd5d9dc,Math.PI/2);cy(L,.105,.06,s*.80,.78,-3.96,0xfbf6e2,Math.PI/2);cy(L,.09,.05,s*.55,.78,-3.965,0xe8e6da,Math.PI/2);bx(L,.12,.10,.05,s*1.0,.80,-3.92,0xe08a1e,0,-s*.4);
    bx(SL,.15,.42,.03,s*.92,.86,3.915,0xa81f1c);bx(L,.15,.12,.03,s*.92,1.14,3.905,0xe08a1e)}
  // ön ızgara, tampon, silecek, plaka yerleri
  for(let i=0;i<4;i++)bx(L,.74,.022,.03,0,.70+i*.055,-3.985,0x202225);bx(L,2.28,.20,.16,0,.46,-3.93,GR);bx(L,2.28,.20,.14,0,.46,3.90,GR);bx(L,.05,1.0,.03,0,1.80,-3.77,SY,.36);for(const s of[-1,1])bx(L,.02,.62,.015,s*.42,1.52,-3.875,SY,.35,0,s*.9);
  bx(L,1.2,.10,1.0,0,2.83,.5,0xdcdad2);bx(L,.62,.04,.62,0,2.80,-1.6,0xcfcdc5);
  // iç: döşeme, basamak, koltuklar
  const kt=0x35557f,kt2=0x27405f;bx(I,2.2,.06,6.0,0,BY-.03,.72,0x55585c);bx(I,1.72,.06,1.36,-.24,BY-.03,-2.94,0x55585c);bx(I,.44,.012,6.1,0,BY+.006,.5,0x7a2b2b);bx(I,.30,.30,.92,1.0,.21,-2.86,0x44474b);bx(I,.25,.22,.92,.725,.46,-2.86,0x44474b);bx(I,.02,.42,.92,.60,.57,-2.86,0x3a3c40);for(const[x,y]of[[.86,.363],[.605,.573],[.60,BY]])bx(I,.03,.014,.92,x+.012,y,-2.86,0xe5b52b);
  bx(I,2.18,.02,6.9,0,2.66,.05,0xe9e5da);bx(I,2.2,.62,.04,0,1.09,3.72,0x8d9196);for(const s of[-1,1])bx(I,.03,.05,5.6,s*.62,2.62,.6,0xf6f0d8);
  const kol=(x,z,w=.42)=>{bx(I,w,.13,.44,x,BY+.40,z,kt);bx(I,w,.66,.10,x,BY+.76,z+.25,kt,.16);bx(I,w*.72,.20,.105,x,BY+1.02,z+.293,0xe9e6dc,.16);bx(I,w*.9,.34,.30,x,BY+.17,z+.02,kt2);};
  for(const z of[-.95,-.12,.71,1.54,2.37]){kol(-.84,z);kol(-.40,z);kol(.84,z);kol(.40,z)}for(const x of[-.86,-.43,0,.43,.86])kol(x,3.28);
  bx(I,.03,.80,.86,-.18-.02,BY+.40,-1.62,0x8d9196);// kaptan bölmesi yan duvarı değil: koruma demiri altlığı
  bx(I,.90,.86,.03,-.66,BY+.43,-1.98,0xb9b4a6);for(const s of[-1.06,-.22])cy(I,.017,1.86,s,BY+.93,-1.98,0xd9a51f);
  for(const z of[-2.36,-.55,1.1,2.8])cy(I,.017,1.86,.22,BY+.93,z,0xd9a51f);cy(I,.015,5.6,.22,2.52,.2,0xd9a51f,Math.PI/2);cy(I,.015,5.6,-.22,2.52,.2,0xd9a51f,Math.PI/2);for(let i=0;i<7;i++)bx(I,.02,.16,.05,.22,2.43,-2+i*.7,0x222326);
  cy(I,.017,.95,.62,1.25,-2.36,0xd9a51f);cy(I,.017,.62,.90,1.18,-2.36,0xd9a51f,0,0,1.0);
  // kaptan yeri: koltuk, göğüs, direksiyon, para gözü
  bx(I,.50,.14,.48,-.62,BY+.40,-2.62,0x2b2d31);bx(I,.50,.74,.11,-.62,BY+.80,-2.33,0x2b2d31,.12);bx(I,.40,.34,.36,-.62,BY+.16,-2.62,0x232427);
  bx(I,2.1,.34,.42,-.0,1.16,-3.60,0x2d3034);bx(I,.86,.13,.34,-.62,1.36,-3.52,0x232529,.35);bx(I,.30,.16,.02,-.62,1.41,-3.36,0x0e1113,-.6);for(const x of[-.72,-.52])put(I,gCyl24,x,1.43,-3.35,0xd8dccf,.97,0,0,.058,.012,.058);
  put(I,new THREE.TorusGeometry(.225,.017,6,20),-.62,1.50,-3.17,0x17181a,-.95);bx(I,.42,.02,.03,-.62,1.50,-3.17,0x17181a,-.95);cy(I,.03,.42,-.62,1.36,-3.30,0x232427,.6);cy(I,.012,.42,-.24,1.18,-2.92,0x9ba0a4,.12);sp(I,.032,.032,.032,-.24,1.40,-2.94,0x17181a);
  bx(I,.30,.10,.24,-.20,1.18,-3.20,0x6b4a2c);bx(I,.26,.02,.20,-.20,1.235,-3.20,0xc9a03a);cy(I,.045,.10,-.05,1.38,-3.50,0xb23a2c);for(const x of[-.05,0,.05])sp(I,.03,.03,.03,x-.03,1.46,-3.50,0xd94a5a);
  bx(I,.72,.34,.02,0,2.50,-3.33,0x2d3034,-.3);
  return{L:merge(L),I:merge(I),G:merge(G),S:merge(SL)}
}
const yaziM=(t,h,c='#fff',b='rgba(0,0,0,0)')=>{const c2=document.createElement('canvas'),g=c2.getContext('2d'),F='700 64px "Barlow Condensed",sans-serif';g.font=F;const w=Math.ceil(g.measureText(t).width+30);c2.width=w;c2.height=84;g.font=F;g.fillStyle=b;g.fillRect(0,0,w,84);g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,45);const x=new THREE.CanvasTexture(c2);x.colorSpace=THREE.SRGBColorSpace;x.anisotropy=8;return new THREE.Mesh(new THREE.PlaneGeometry(h*w/84,h),new THREE.MeshLambertMaterial({map:x,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}))};
function midibus(can){// can: şoför, yolcu ve açılan kapı
  midG=midG||midiGeo();const g=new THREE.Group(),m=o=>{const k=new THREE.Mesh(o,vMat);k.castShadow=k.receiveShadow=true;return k};g.add(m(midG.L),m(midG.I),new THREE.Mesh(midG.S,g.sm=TR_STOP.clone()));const cam_=new THREE.Mesh(midG.G,glassM());cam_.material.opacity=.20;g.add(cam_);g.wh=[];
  for(const[x,z]of[[-1.0,-1.62],[1.0,-1.62],[-1.0,2.35],[1.0,2.35]]){const w=wheel(.42,.26,0xc9ccce);w.position.set(x,.42,z);w.front=z<0;g.wh.push(w);g.add(w)}
  const y=(t,h,x,Y,z,r,c,b)=>{const p=yaziM(t,h,c,b);p.position.set(x,Y,z);p.rotation.set(0,r,0);g.add(p);return p};y(KOY?'KÖY OTOBÜSÜ':'ŞEHİRLERARASI',.24,-1.156,.74,.40,-Math.PI/2);y(KOY?'KÖY OTOBÜSÜ':'ŞEHİRLERARASI',.24,1.156,.74,.40,Math.PI/2);y('58 KY 058',.13,0,.50,-4.016,Math.PI,'#111','#fff');y('58 KY 058',.13,0,.72,3.925,0,'#111','#fff');y(KOY?'SUŞEHRİ':'İZMİT',.22,0,1.25,3.912,0,'#1c6f86');
  g.kap=[];for(const s of[0,1]){const l=[],q=s?-1:1,w=.435;for(const a of[.02,w-.02])bx(l,.035,1.84,.04,0,.92,q*a,0xf1efe7);for(const a of[.03,.62,1.82])bx(l,.035,.06,w,0,a,q*w/2,0xf1efe7);bx(l,.03,.56,w-.06,0,.33,q*w/2,0x1c6f86);bx(l,.02,.03,.26,-.04,1.0,q*w/2,0xd9a51f);const o=mesh(l),gl=[];bx(gl,.008,1.16,w-.05,0,1.22,q*w/2,0xffffff);const c=new THREE.Mesh(merge(gl),glassM());c.material.opacity=.22;o.add(c);o.position.set(1.13,.44,KAPI[s]);g.add(o);g.kap.push(o)}
  g.levha=null;g.yaz=t=>{if(g.lt==t)return;g.lt=t;if(g.levha){g.remove(g.levha);g.levha.material.map.dispose();g.levha.geometry.dispose()}const p=g.levha=yaziM(t.toLocaleUpperCase('tr'),.19,'#ffc93c');const w=p.geometry.parameters.width;if(w>1.7)p.scale.setScalar(1.7/w);p.position.set(0,2.425,-3.545);p.rotation.set(0,Math.PI,0);p.rotateX(-.33);g.add(p)};
  if(can){g.sof=person({m:'erkek2',seat:{x:-.62,y:BY+.56,z:-2.62,rec:-.10,fx:.13,fy:BY+.02,fz:-3.12,w:{x:-.62,y:1.50,z:-3.17,r:.215,t:-.95}}});g.sof.an.mode='sur';g.sof.an.mw={sur:1};g.sof.an.st=0;g.add(g.sof);
    g.yol=[['hatice',-.84,.71],['memis',.84,1.54],['gelin2',-.40,2.37],['erkek',-.84,-.95]].map(([m,x,z])=>{const p=person({m,yuk:.46,fz:Math.random()*6});p.position.set(x,BY,z);p.an.mode='otur';p.an.mw={otur:1};g.add(p);return p})}
  return g}

/* ---------- duraklar ve sefer saati ---------- */
const DUR=[],OTO={t:0,b:null,dk:null,park:[],ac:0,f:0,v:0},ARA=120;// iki dakikada bir
let APR=null,SHN=null,mapSel=null;// otogar sahası, süren sahne, haritadan seçim
const bekler=dk=>dk.tip=='otogar'?55:32,faz=dk=>((OTO.t+dk.of)%ARA+ARA)%ARA,fazAyar=(dk,f)=>{dk.of=((f-OTO.t)%ARA+ARA)%ARA;if(ODA&&dk.od===undefined)dk.od=-9};
function aprH(x,z){if(!APR)return 0;const a=x-APR.x,b=z-APR.z,u=a*APR.u[0]+b*APR.u[1],v=a*APR.n[0]+b*APR.n[1];if(v>.2&&v<3.72&&u>-26&&u<18)return APR.y0+.19-H(x,z);return u>-37&&u<33&&v>.5&&v<33-Math.max(0,u-4)*.42?.10:0}
const yolSeg=(x,z,r=1)=>{const s=new Set();for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(const q of rGrid.get((Math.floor(x/40)+i)*1000+Math.floor(z/40)+j)||[])s.add(q);return s};
function yolBoyu(q,dir,need){// yol parçasından başlayıp kavşaklarda en düz devamı seçerek ilerle
  const p=[];let c=q,a=dir>0?[q[2],q[3]]:[q[0],q[1]],b=dir>0?[q[0],q[1]]:[q[2],q[3]],L=0;const used=new Set([q]);p.push(a);
  for(let i=0;i<200&&L<need;i++){let hx=a[0]-b[0],hz=a[1]-b[1];const hl=Math.hypot(hx,hz)||1;let en=null,eb=.25;for(const s of yolSeg(a[0],a[1])){if(used.has(s)||s[5]>Math.max(3,q[5]))continue;for(const[m,n]of[[[s[0],s[1]],[s[2],s[3]]],[[s[2],s[3]],[s[0],s[1]]]]){if(Math.hypot(m[0]-a[0],m[1]-a[1])>.8)continue;const l=Math.hypot(n[0]-m[0],n[1]-m[1]);if(l<.05)continue;const k=((n[0]-m[0])*hx+(n[1]-m[1])*hz)/l/hl+(s[5]==c[5]?.05:0);if(k>eb){eb=k;en=[s,n,l]}}}
    if(!en)break;used.add(en[0]);b=a;a=en[1];c=en[0];L+=en[2];p.push(a)}return p}
function hat(p,s0,o){const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return Object.assign(o,{p,L,len:L[L.length-1],s0})}
function hAt(d,s){const p=d.p,L=d.L;s=clamp(s,0,d.len);let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m]<=s?a=m:b=m}const t=(s-L[a])/((L[b]-L[a])||1);return[lerp(p[a][0],p[b][0],t),lerp(p[a][1],p[b][1],t)]}
function durakBul(ad,x,z,tip){// merkeze yakın, düz, boş bir yol kenarı
  const ad_=[];let en=null,eb=1e9;for(const R of tip=='baraj'?[2,5,9,15,22]:[2,5,9]){for(const cl of[3,4]){for(const q of yolSeg(x,z,R)){if(q[5]>cl||(tip!='carsi'&&tip!='baraj'&&q[5]==0))continue;const L=Math.hypot(q[2]-q[0],q[3]-q[1]);if(L<3)continue;const ux=(q[2]-q[0])/L,uz=(q[3]-q[1])/L;for(let t=L<14?.5:.2;t<.9;t+=L<14?1:Math.min(.6,14/L))for(const k of[1,-1]){
      const mx=lerp(q[0],q[2],t),mz=lerp(q[1],q[3],t),D=Math.hypot(mx-x,mz-z);if(D>eb+90)continue;const dx=ux*k,dz=uz*k,rx=-dz,rz=dx;// gidiş yönü ve sağ
      const w=q[4]+1.7,X=mx+rx*w,Z=mz+rz*w;let ok=1;for(const a of[-2.6,0,2.6])for(const b of[-.7,1.1])if(ok){const e=X+dx*a+rx*b,f=Z+dz*a+rz*b;if(insideB(e,f)||roadAt(e,f)||wGrid.has(Math.floor(e/2)*10000+Math.floor(f/2))||lakeAt(e,f)||Math.abs(H(e,f)-H(mx,mz))>(tip=='baraj'?2.2:.8))ok=0}if(!ok)continue;
      for(let a=-5;a<=4;a+=1.5)if(insideB(mx+dx*a+rx*q[4],mz+dz*a+rz*q[4])||treePush({x:X+dx*a,z:Z+dz*a},1.4)){ok=0;break}if(!ok)continue;
      const e=Math.abs(H(mx+dx*4,mz+dz*4)-H(mx-dx*4,mz-dz*4))/8;if(e>(tip=='baraj'?.21:.11))continue;const s=D+e*500+(q[5]==4?60:0);eb=Math.min(eb,s);ad_.push([q,k,mx,mz,s])}}if(ad_.length)break}if(ad_.length)break}
  if(!ad_.length)return null;ad_.sort((a,b)=>a[4]-b[4]);const boy=(a,o)=>{let l=0;for(let i=1;i<a.length;i++)l+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);return l-Math.hypot(o[2]-a[0][0],o[3]-a[0][1])*0};let geri,ileri;for(const c of[...ad_.slice(0,40),ad_[0]]){const[q,k]=c;geri=yolBoyu(q,-k,190);ileri=yolBoyu(q,k,190);en=c;if(boy(geri,c)>55&&boy(ileri,c)>55)break}geri.reverse();const[q,k,mx,mz]=en,p=[...geri,...ileri];let s0=0;{const i=geri.length-1;for(let j=1;j<=i;j++)s0+=Math.hypot(p[j][0]-p[j-1][0],p[j][1]-p[j-1][1]);s0+=Math.hypot(mx-p[i][0],mz-p[i][1])}
  const d=hat(p,s0,{ad,tip,hw:q[4],lat:q[4]-1.2,seyir:clamp(q[4]-1.3,0,2)});d.x=mx;d.z=mz;return d}
function yerles(d,D){// durağa göre yol üstündeki yer: arka dingil ve ön dingil yolu izler
  const lt=lerp(d.lat,d.seyir,sm(6,42,Math.abs(D))),q=s=>{const a=hAt(d,s-2),b=hAt(d,s+2),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,m=hAt(d,s);return[(m[0]+(a[0]+b[0])/2)/2-(b[1]-a[1])/l*lt,(m[1]+(a[1]+b[1])/2)/2+(b[0]-a[0])/l*lt]};const s=d.s0+D,f=q(s+1.62),r=q(s-2.35),yf=groundT(f[0],f[1]),yr=groundT(r[0],r[1]),l=Math.hypot(f[0]-r[0],f[1]-r[1])||1,k=2.35/l;
  return{x:lerp(r[0],f[0],k),z:lerp(r[1],f[1],k),y:lerp(yr,yf,2.35/3.97),r:Math.atan2(-(f[0]-r[0]),-(f[1]-r[1])),p:Math.atan2(yf-yr,3.97)}}
const gelis=t=>t<9.1?.55*t*t:45.5+10*(t-9.1),gidis=t=>t<10?.5*t*t:50+10*(t-10);
function durakYap(d){// barınak, bank, levha
  const g=new THREE.Group(),l=[],P=yerles(d,0),r=[Math.cos(P.r),-Math.sin(P.r)],w=d.hw-d.lat+1.7;d.bus=P;d.sx=P.x+r[0]*w;d.sz=P.z+r[1]*w;
  if(d.tip!='otogar'){const y=Math.max(H(d.sx,d.sz),H(d.sx+r[0]*.8,d.sz+r[1]*.8)-.2)+.05;d.sy=y;g.position.set(d.sx,y,d.sz);g.rotation.y=P.r;// yerel: +X yoldan dışarı, -Z otobüsün önü
    bx(l,1.7,.5,4.2,.1,-.25,0,0xa9a69d);for(const z of[-1.75,0,1.75])bx(l,.07,2.3,.07,.72,1.15,z,0x3f464c);for(const z of[-1.75,1.75])bx(l,.07,2.42,.07,-.62,1.21,z,0x3f464c);bx(l,1.75,.08,4.1,.06,2.42,0,0x1c6f86,0,0,-.05);bx(l,.06,.16,4.1,-.80,2.45,0,0xb8322a);bx(l,.04,.55,3.5,.72,.34,0,0xd9d5c8);
    for(const y2 of[.46,.50])bx(l,.40,.03,2.9,.40,y2,0,0x8a5a34);bx(l,.03,.30,2.9,.63,.80,0,0x8a5a34);for(const z of[-1.2,0,1.2])bx(l,.34,.44,.05,.42,.23,z,0x55595d);cy(l,.035,2.9,-.55,1.2,-3.1,0x8b9296);bx(l,.05,.62,.62,-.55,2.52,-3.1,0x1c4f8f);bx(l,.05,.62,.44,.69,1.55,1.2,0xf4f1e6);
    g.add(mesh(l));const c=[];bx(c,.02,1.3,3.4,.72,1.62,0,0xffffff);const m=new THREE.Mesh(merge(c),glassM());m.material.opacity=.22;g.add(m);
    const L=label(d.ad,'#fff','#1c4f8f'),h=.42,W2=Math.min(3.2,h*L.r);for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(W2,h),new THREE.MeshLambertMaterial({map:L.t}));p.position.set(-.55,2.02,-3.1-s*.02);p.rotation.y=s>0?Math.PI:0;p.scale.setScalar(.62);g.add(p)}
    const p=new THREE.Mesh(new THREE.PlaneGeometry(W2,h),new THREE.MeshLambertMaterial({map:L.t}));p.position.set(-.85,2.78,0);p.rotation.y=-Math.PI/2;g.add(p);const D=yaziM('D',.52,'#fff');for(const s of[-1,1]){const q=s>0?D:D.clone();q.position.set(-.55+s*.028,2.52,-3.1);q.rotation.y=s*Math.PI/2;g.add(q)}const T=yaziM(d.tip=='sehir'?'ŞEHİRLERARASI':'OTOGAR · 2 DK',.13,'#1b2733');T.position.set(.655,1.72,1.2);T.rotation.y=-Math.PI/2;g.add(T);
    const c2=Math.cos(P.r),s2=Math.sin(P.r),o={x:d.sx+c2*.74,z:d.sz-s2*.74,c:c2,s:s2,w:.06,d:1.8,y:y-.5,h:3};for(const a of[-1.7,0,1.7]){const k=Math.floor((o.x+s2*a)/40)*1000+Math.floor((o.z+c2*a)/40);if(!bGrid.has(k))bGrid.set(k,[]);const b=bGrid.get(k);if(!b.includes(o))b.push(o)}
    scene.add(g);dondur(g)}
  d.g=g;return g}
function otogarKur(){// peron sahası binanın kuzey cephesinde: haritadaki bina ile D100 arası
  const M=[-4804,-62.5],u=[.875,.484],n=[.484,-.875];APR={x:M[0],z:M[1],u,n,y0:0};const W2=(a,b)=>[M[0]+u[0]*a+n[0]*b,M[1]+u[1]*a+n[1]*b];
  const ps=[],ix=[],cs=[],C1=new THREE.Color(0x5b5e62),id=new Map(),nk=(a,b)=>{const k=a*100+b;if(!id.has(k)){const[x,z]=W2(a,b);id.set(k,ps.length/3);ps.push(x,H(x,z)+.10,z);const t=.94+Math.random()*.1;cs.push(C1.r*t,C1.g*t,C1.b*t)}return id.get(k)};
  for(let a=-37;a<33;a+=2)for(let b=.5;b<33;b+=2.5){if(b+2.5>33-Math.max(0,a+2-4)*.42)continue;const A=nk(a,b),B2=nk(a+2,b),C2=nk(a,b+2.5),D=nk(a+2,b+2.5);ix.push(A,B2,C2,B2,D,C2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeVertexNormals();{const N=g.attributes.normal;if(N.getY(0)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals()}}const s=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));s.receiveShadow=true;scene.add(s);dondur(s);
  const ry=Math.atan2(-u[1],u[0]),l=[],K=new THREE.Group(),y0=APR.y0=Math.max(...[-24,-14,-4,6,16].map(a=>H(...W2(a,3.6))));K.position.set(M[0],y0,M[1]);K.rotation.y=ry;// yerel +X doğu, -Z sahaya doğru
  bx(l,44,.34,3.4,-4,.02,-2.0,0xb9b6ad);bx(l,44,.05,.18,-4,.20,-3.65,0xe5b52b);for(let i=0;i<8;i++){cy(l,.09,3.4,-24.5+i*5.9,1.8,-3.3,0x2f4d63);bx(l,1.5,.08,.4,-24.5+i*5.9,.60,-1.0,0x8a5a34);bx(l,.08,.42,.36,-25.1+i*5.9,.38,-1.0,0x55595d);bx(l,.08,.42,.36,-23.9+i*5.9,.38,-1.0,0x55595d)}bx(l,45,.16,4.4,-4,3.52,-1.9,0x1c6f86,-.05);bx(l,45,.42,.08,-4,3.50,-4.12,0xf1efe7);bx(l,45,.08,.09,-4,3.32,-4.13,0xb8322a);
  bx(l,2.6,2.3,2.0,6,1.3,-1.2,0xe9e4d6);bx(l,1.8,1.0,.05,6,1.55,-2.22,0x24303a);bx(l,2.1,.08,.5,6,1.05,-2.4,0x8a5a34);K.add(mesh(l));
  const T=label('SUŞEHRİ OTOGARI','#fff','#8f2b24');for(const[x,h]of[[-4,1.25]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(h*T.r,h),new THREE.MeshLambertMaterial({map:T.t}));p.position.set(x,4.35,-4.15);p.rotation.y=Math.PI;K.add(p);const q=[];for(const a of[-3,3])bx(q,.08,1.3,.08,x+a,4.2,-4.0,0x55595d);K.add(mesh(q))}
  const B=yaziM('BİLET',.34,'#fff','#1c4f8f');B.position.set(6,2.32,-2.24);B.rotation.y=Math.PI;K.add(B);scene.add(K);
  for(let i=0;i<5;i++){const t=yaziM(String(i+1),.5,'#1b2733','#ffc93c');t.position.set(-22+i*8,3.0,-3.45);t.rotation.y=Math.PI;K.add(t)}
  dondur(K);
  // sefer yolu: yan yoldan gir, dışarıdan dolan, cephe boyunca doğuya dönüp perona yanaş
  const p=[[-4749,-75],[-4757,-63],[-4762,-55.5],W2(33,12),W2(29,17),W2(22,19.5),W2(8,20.5),W2(-10,20.5),W2(-22,20.5),W2(-28,18.8),W2(-31.5,15),W2(-31.8,10.8),W2(-29,7.0),W2(-22,5.4),W2(-10,5.2),W2(6,5.2),W2(20,5.4),W2(28,6.8),W2(35,7.5),[-4763.5,-49],[-4783,-4],[-4795,20],[-4803,32]],d=hat(p,0,{ad:'Suşehri Otogarı',tip:'otogar',hw:2.2,lat:0,seyir:0});
  d.s0=d.L[14]+3;[d.x,d.z]=W2(-7,5.2);DUR.push(d);d.b=0;durakYap(d);d.sx=W2(-9,2.4)[0];d.sz=W2(-9,2.4)[1];
  for(const[a,ad]of[[-22,'Akşar yolu'],[-15.5,'Garaj'],[-9,'Köyler']]){const[x,z]=W2(a,28.2),b=midibus(false);b.yaz(ad);b.kap[0].rotation.y=b.kap[1].rotation.y=0;b.rotation.y=Math.atan2(-n[0],-n[1])+Math.PI;b.position.set(x,H(x,z)+.10,z);scene.add(b);dondur(b);OTO.park.push(b);const c=Math.cos(b.rotation.y),e=Math.sin(b.rotation.y),o={x,z,c,s:e,w:1.17,d:3.95,y:H(x,z)-1,h:3.8};for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=Math.floor((x+i*4)/40)*1000+Math.floor((z+j*4)/40);if(!bGrid.has(k))bGrid.set(k,[]);if(!bGrid.get(k).includes(o))bGrid.get(k).push(o)}}
  // yazıhane ve bekleyenler
  const yer=(a,b)=>{const q=W2(a,b);return[q[0],q[1],H(q[0],q[1])]},kp=W2(6,3.35),me_=yer(6,1.6),R=ry;
  {const[x,z]=W2(6,1.2),o={x,z,c:Math.cos(ry),s:Math.sin(ry),w:1.3,d:1.0,y:H(x,z)-1,h:4};const k=Math.floor(x/40)*1000+Math.floor(z/40);if(!bGrid.has(k))bGrid.set(k,[]);bGrid.get(k).push(o)}
  npc('Yazıhaneci Kadir',...W2(3.6,2.6),Math.atan2(-n[0],-n[1]),{m:'kemal',dur:'arka'},()=>['Hoş geldin yeğenim. Buradan her köye araba var, iki dakikada bir kalkar.',()=>otoMenu(d)],{y:y0+.19,duz:1});
  it(new V3(kp[0],y0+1.5,kp[1]),'Sefer listesine bak',()=>otoMenu(d),2);
  for(const[a,m]of[[-18.9,'hatice'],[-12.5,'erkek']]){const[x,z]=W2(a,1.05),g=person({m,yuk:.47});g.position.set(x,y0+.17,z);g.rotation.y=Math.atan2(-n[0],-n[1]);g.an.mode='otur';g.an.mw={otur:1};scene.add(g);OTO.park.push(g)}
}
const yolKm=(a,b)=>(a.tip=='otogar'?b.km:b.tip=='otogar'?a.km:0)||Math.hypot(a.x-b.x,a.z-b.z)/1000*1.26,fiyat=(a,b)=>{const k=yolKm(a,b);return a.tip=='carsi'||b.tip=='carsi'?10:clamp(Math.round((12+1.7*k)/5)*5,15,70)};
function setupBus(){
  otogarKur();const o=DUR[0];for(const p of places){if(p.n=='Suşehri Otogarı'){o.yer=p;continue}const d=durakBul(p.t=='town'?'Suşehri Çarşı':p.n,p.n=='Yeniköy'?-8:p.dx??p.x,p.n=='Yeniköy'?-14:p.dz??p.z,p.t=='town'?'carsi':p.b?'baraj':'koy');if(!d||p.b&&Math.hypot(d.x-p.x,d.z-p.z)>900)continue;d.yer=p;d.km=p.km;DUR.push(d)}
  DUR.forEach((d,i)=>{d.of=(i*47.3)%ARA;d.km=d.km||Math.hypot(d.x-o.x,d.z-o.z)/1000*1.26;d.fi=fiyat(d,o)});const y=DUR.find(d=>d.ad=='Yeniköy');if(y)y.of=20;
  OTO.b=midibus(true);OTO.b.visible=false;scene.add(OTO.b);OTO.kp=new V3(0,-999,0);
  it(OTO.kp,()=>OTO.dk.tip=='otogar'?(OTO.hdf?`Otobüse bin · ${OTO.hdf.ad} ${OTO.hdf.fi} ₺`:'Otobüse bin · yer seç'):`Otobüse bin · Otogar ${OTO.dk.fi} ₺`,()=>{const d=OTO.dk;if(d.tip!='otogar')otoBin(d,DUR[0]);else if(OTO.hdf)otoBin(d,OTO.hdf);else otoMenu(d)},2.6,()=>OTO.dk&&OTO.ac&&!SHN&&!mode);IT[IT.length-1].her=1;
  const h=document.createElement('div');h.id='oto';h.className='hid';h.innerHTML='<b></b><span></span>';document.body.append(h);
}
function sehirOtogar(){// Yeniköy dışında: şehirlerarası otogar durağı
  const o=BOLGE.otogar;if(!o||o.x===undefined)return;
  const d=durakBul(o.ad,o.x,o.z,'carsi');if(!d){console.warn('Otogar durağı bulunamadı:',o.ad);return}
  d.tip='sehir';d.of=5;DUR.push(d);durakYap(d);
  for(const k of BOLGE.duraklar||[]){const e=durakBul(k.ad,k.x,k.z,'carsi');if(e&&Math.hypot(e.x-k.x,e.z-k.z)<400){e.tip='ilce';e.of=DUR.length*47%ARA;DUR.push(e)}else console.warn('Durak bulunamadı:',k.ad)}// bölge içi duraklar
  OTO.b=midibus(true);OTO.b.visible=false;scene.add(OTO.b);OTO.kp=new V3(0,-999,0);
  it(OTO.kp,()=>OTO.hdf?`Otobüse bin · ${OTO.hdf.ad} ${OTO.hdf.fi} ₺`:OTO.dk.tip=='ilce'?'Otobüse bin · yer seç':'Otobüse bin · şehir seç',()=>OTO.hdf&&OTO.hdf!=OTO.dk?otoBin(OTO.dk,OTO.hdf):sehirMenu(OTO.dk),2.6,()=>OTO.dk&&OTO.ac&&!SHN&&!mode);IT[IT.length-1].her=1;
  if(!$('oto')){const h=document.createElement('div');h.id='oto';h.className='hid';h.innerHTML='<b></b><span></span>';document.body.append(h)}
}
const sehirHedef=()=>hedefler().filter(k=>BOLGELER[k].otogar);
const sehirDurak=k=>({ad:BOLGELER[k].ad,sehir:k,fi:biletFiyat(k),km:kmArasi(BOLGE.yer,BOLGELER[k].yer)});
function sehirMenu(d=DUR[0]){
  const L=d.tip=='ilce'?[]:sehirHedef(),Y=DUR.filter(x=>x!=d);
  const bin=k=>{const x=k.p?k:sehirDurak(k);if(OTO.dk!=d||!OTO.ac){OTO.hdf=x;const s=otoKalan(d);toast(`${x.ad} otobüsü ${s<1?'durağa geldi':sure(s)+' sonra yanaşır'}. Kapıdan bin.`,'n',5200);if(OTO.b)OTO.b.yaz(x.ad)}else otoBin(d,x)};
  menu('Nereye gidiyoruz?',[...Y.map(x=>({l:`${x.ad} · ${Math.round(yolKm(d,x))} km · ${fiyat(d,x)} ₺`,f:()=>bin(x)})),...L.map(k=>({l:`${BOLGELER[k].ad} · ${kmArasi(BOLGE.yer,BOLGELER[k].yer)} km · bilet ${biletFiyat(k)} ₺`,f:()=>bin(k)})),{l:'Vazgeç'}]);
}
function otoIc(p){// kamera için: otobüsün içi mi
  const B=OTO.b;if(SHN||!B||!B.visible)return false;const c=Math.cos(B.rotation.y),s=Math.sin(B.rotation.y),dx=p.x-B.position.x,dz=p.z-B.position.z;return Math.abs(dx*c-dz*s)<1.35&&Math.abs(dx*s+dz*c)<4.15&&p.y<B.position.y+3}
/* yer seçme */
function otoMenu(d){
  const o=DUR[0],hd=DUR.filter(x=>x!=d&&x.tip!='otogar').sort((a,b)=>(a.tip=='carsi'?0:a.tip=='baraj'?1:2)-(b.tip=='carsi'?0:b.tip=='baraj'?1:2)||a.ad.localeCompare(b.ad,'tr'));
  const sh=d.tip=='otogar'?sehirHedef().map(sehirDurak):[],tum=[...sh,...hd];
  const bin=x=>{if(OTO.dk!=d||!OTO.ac){OTO.hdf=x;const s=otoKalan(d);toast(`${x.ad} otobüsü ${s<1?'perona geldi':sure(s)+' sonra perona yanaşır'}. Kapıdan bin.`,'n',5200);if(d.tip=='otogar'&&OTO.b)OTO.b.yaz(x.ad)}else otoBin(d,x)};
  menu('Nereye gidiyoruz?',[{l:'Haritadan seç',f:()=>{mapSel=bin;mv.s=Math.min(innerWidth/GX,innerHeight/GZ)*1.15;const sx=pl.x,sz=pl.z;mapToggle();mv.x=X0+GX/2;mv.z=Z0+GZ/2;mv.s=Math.min(innerWidth/GX,innerHeight/GZ)*.98;drawMap();toast('Gitmek istediğin yere dokun.','n',4200)}},...tum.map(x=>({l:x.ad,f:()=>bin(x),d:x}))]);
  const b=$('men').querySelector('.d'),bs=[...b.querySelectorAll('button')];b.classList.add('otl');bs.slice(1).forEach((q,i)=>{const x=tum[i],s=document.createElement('small');s.textContent=x.sehir?`${x.km} km · bilet ${x.fi} ₺`:`${x.km.toFixed(x.km<10?1:0).replace('.',',')} km · ${x.fi} ₺`;q.append(s)});
  const f=document.createElement('input');f.type='search';f.placeholder='Yer ara';f.setAttribute('aria-label','Yer ara');f.oninput=()=>{const t=f.value.toLocaleLowerCase('tr');bs.slice(1).forEach((q,i)=>q.style.display=tum[i].ad.toLocaleLowerCase('tr').includes(t)?'':'none')};f.onkeydown=e=>{e.stopPropagation();if(e.key=='Escape')closeMenu();if(e.key=='Enter'){const q=bs.slice(1).find(q=>q.style.display!='none');q&&q.click()}};b.prepend(f);if(!touch)f.focus()}
const sure=s=>{s=Math.max(1,Math.ceil(s));return s<60?s+' sn':Math.floor(s/60)+' dk '+(s%60?s%60+' sn':'')},otoKalan=d=>{const f=faz(d);return f<bekler(d)-3?0:ARA-f};
/* ---------- her kare ---------- */
const kapiT=[0,0];let otoSes=null,otoW=0;
function busTick(d){
  if(!DUR.length)return;OTO.t=ODA&&ON.h?saat()%ARA:OTO.t+d;const px=pl.x,pz=pl.z;if((otoW-=d)<0&&!SHN){otoW=.4;let e=null,ed=620;for(const q of DUR){const D=Math.hypot(q.x-px,q.z-pz);if(!q.g&&D<800)durakYap(q);if(q.g&&q.tip!='otogar')q.g.visible=D<800;if(D<ed){ed=D;e=q}}OTO.dk=e;const o=DUR[0],D=Math.hypot(o.x-px,o.z-pz);for(const b of OTO.park)b.visible=D<700}
  for(const g of OTO.park)if(g.an&&g.visible&&Math.hypot(g.position.x-px,g.position.z-pz)<60)g.an.update(d);
  const q=OTO.dk,B=OTO.b;let ac=0,v=0;if(!q){B.visible=false;OTO.ac=0;OTO.kp.y=-999}
  else{if(!q.g)durakYap(q);const f=faz(q),dw=bekler(q);let D=null;if(f<dw){D=0;ac=f>1.2&&f<dw-3?1:0}else if(f<dw+26){D=gidis(f-dw);v=Math.min(10,f-dw)}else if(f>ARA-20){D=-gelis(ARA-f);v=Math.min(10,(ARA-f)*1.1)}
    if(D!==null&&(q.s0+D<3||q.s0+D>q.len-3))D=null;B.visible=D!==null;if(!SHN)B.yaz(q.tip=='otogar'?(OTO.hdf?OTO.hdf.ad:'Köyler'):q.tip=='sehir'?(OTO.hdf?OTO.hdf.ad:'Şehirlerarası'):'Otogar');
    if(D!==null){const P=yerles(q,D);B.position.set(P.x,P.y,P.z);B.rotation.set(P.p,P.r,0,'YXZ');for(const w of B.wh)w.w.rotation.x-=v*d/w.R;B.sof.an.st=clamp(wrap(P.r-(B.r0??P.r))/Math.max(d,.004)*.5,-.9,.9)*.3+(B.sof.an.st||0)*.7;B.r0=P.r;B.position.y+=v?Math.sin(T0*21)*.006:Math.sin(T0*52)*.002}
    B.ki=ac;if(ac!=OTO.ac){snd.oto&&snd.oto();OTO.ac=ac}B.updateMatrixWorld();if(ac)B.localToWorld(OTO.kp.set(1.45,1.35,-2.86));else OTO.kp.y=-999;
    const cd=Math.hypot(cam.position.x-B.position.x,cam.position.z-B.position.z);if(B.visible&&cd<70){B.sof.an.update(d);for(const p of B.yol)if(p.visible)p.an.update(d)}
    // gövdeye çarpma
    if(B.visible&&!SHN&&!pl.car){const c=Math.cos(B.rotation.y),s=Math.sin(B.rotation.y),dx=pl.x-B.position.x,dz=pl.z-B.position.z,u=dx*c-dz*s,w=dx*s+dz*c,a=1.45-Math.abs(u),b=4.2-Math.abs(w);if(a>0&&b>0&&pl.y<B.position.y+2.6){let U2=u,V2=w;if(a<b)U2=Math.sign(u||1)*1.45;else V2=Math.sign(w||1)*4.2;pl.x=B.position.x+U2*c+V2*s;pl.z=B.position.z-U2*s+V2*c}}
  }
  stopYak(B.sm,1,v<OTO.v-1e-4||v<.1,d);OTO.v=v;for(const i of[0,1])kapiT[i]=damp(kapiT[i],B.ki?1:0,4.5,d);B.kap[0].rotation.y=kapiT[0]*1.62;B.kap[1].rotation.y=-kapiT[1]*1.62;
  if(AC)sesMotorUzak('oto',B.visible&&play,B.position.x,B.position.z,v,!!(SHN&&SHN.ic),d);
  // durak saati
  const e=$('oto');if(e){let a='',b='';if(SHN){a=SHN.a||'';b=SHN.y||''}else if(q&&play&&!pl.car){const D=Math.hypot(q.sx-px,q.sz-pz),L=q.tip=='otogar'?26:11;if(D<L){const k=otoKalan(q);a=q.tip=='otogar'?'Otogar':q.tip=='sehir'?q.ad:q.ad+' durağı';b=k?`Otobüs ${sure(k)} sonra`:'Otobüs geldi'}}const on=!!(a||b)&&play&&!(busy&&!SHN);e.classList.toggle('hid',!on);if(on){if(e.firstChild.textContent!=a)e.firstChild.textContent=a;if(e.lastChild.textContent!=b)e.lastChild.textContent=b}}
  if(SHN)sahneTick(d);
}
/* ---------- binme ve inme sahnesi ---------- */
const lw=(a,o=new V3)=>OTO.b.localToWorld(o.set(...a));
function basamak(x){return x>1.16?0:x>.86?.36:x>.605?.57:BY}
function kamera(a,t,f=55,w){SHN.kam={a,t,f,w}}
function disKam(list,t){// önü açık olan ilk bakış yeri
  const T=lw(t).clone();for(const a of list){const p=lw(a).clone();p.y=Math.max(p.y,groundT(p.x,p.z)+.7);let ok=1;const D=p.distanceTo(T);for(let s=0;s<D-1.6;s+=.4){ray.copy(p).lerp(T,s/D);if(blocked(ray)||treePush({x:ray.x,z:ray.z},.5)){ok=0;break}}if(ok)return p}const p=lw(list[0]).clone();p.y=Math.max(p.y,groundT(p.x,p.z)+.7);return p}
function*bekle(t,f){for(let u=0;u<t;){const d=yield;u+=d;f&&f(Math.min(u/t,1),d)}}
function*yuru(ps,v=1.45){const a=me.an;a.mode='gez';for(const p of ps){for(let i=0;i<900;i++){const dx=p[0]-me.position.x,dz=p[1]-me.position.z,l=Math.hypot(dx,dz);if(l<.03)break;const d=yield,s=Math.min(l,v*d);me.position.x+=dx/l*s;me.position.z+=dz/l*s;const X=me.position.x,y=X>1.16?SHN.yer(me.position):basamak(X);me.position.y=damp(me.position.y,y,11,d);const q=wrap(Math.atan2(-dx,-dz)-me.rotation.y);if(l>.12)me.rotation.y+=q*(1-Math.exp(-d*9));a.v=damp(a.v,v,8,d);a.run=0;a.dipT=0;a.gy[0]=a.gy[1]=0;a.lookY=a.lookX=0}}}
function*don(r,t=.45){const r0=me.rotation.y,q=wrap(r-r0);yield*bekle(t,(u,d)=>{me.rotation.y=r0+q*sm(0,1,u);me.an.v=damp(me.an.v,0,9,d)})}
function*uzan(p,g=me){g.updateMatrixWorld();g.an.reach=g.worldToLocal(lw(p).clone());g.an.reach.clampLength(0,2.4);g.an.rt=.62}
function*sefer(a,b,fi){
  const B=OTO.b,an=me.an;pl.sit=null;pl.yuz=false;SHN.yer=p=>{const w=lw([p.x,0,p.z],new V3);return groundT(w.x,w.z)-B.position.y};SHN.dur=1;
  B.yaz(b.ad);B.updateMatrixWorld();const w=B.worldToLocal(new V3(pl.x,pl.y,pl.z)),ry=me.rotation.y-B.rotation.y;{w.x=Math.max(w.x,1.9);const dx=w.x-1.95,dz=w.z+2.86,l=Math.hypot(dx,dz);if(l>3.2){w.x=1.95+dx/l*3.2;w.z=-2.86+dz/l*3.2}w.y=0}B.add(me);me.position.copy(w);me.position.y=SHN.yer(w);document.body.classList.add('sahne');me.rotation.set(0,wrap(ry),0);an.mode='gez';me.visible=true;for(const p of B.yol)p.visible=Math.random()<.72;
  SHN.a=a.tip=='otogar'?'Suşehri Otogarı':a.tip=='sehir'?a.ad:a.ad+' durağı';SHN.y='';const K=disKam([[5.2,2.1,-6.6],[4.6,2.2,-7.6],[6.2,2.3,-3.2],[3.6,2.4,-7.8],[5.4,2.6,1.5]],[.6,1.35,-2.8]);SHN.kam={W:K,t:[.55,1.4,-2.8],f:46};
  // kapıya yürü, basamakları çık
  const gir=[];gir.push([1.95,-2.86],[1.0,-2.86],[.42,-2.86],[.12,-2.80]);yield*yuru(gir,1.6);
  // şoföre dön, parayı uzat
  SHN.ic=1;kamera([.80,2.02,-1.75],[-.38,1.62,-2.86],64);SHN.a='Şoför';SHN.y=S.winter?'Gel yeğenim, içerisi sıcak.':'Hoş geldin yeğenim.';yield*don(Math.PI/2+.25);yield*bekle(.35);
  const var_=S.money>=fi;SHN.y=`${b.ad}, ${fi} ₺.`;yield*bekle(.55);yield*uzan([-.20,1.42,-3.02]);yield*uzan([-.16,1.40,-2.98],B.sof);yield*bekle(.34);
  if(var_){S.money-=fi;SHN.odendi=1;snd.coin();toast(`−${fi} ₺ · cebinde ${S.money} ₺`,'n',2600);SHN.y='Bereket versin, geç otur.'}else SHN.y='Üstün kalsın, sonra verirsin. Geç otur.';yield*bekle(.75);
  // koridor ve koltuk
  kamera([.98,2.20,-3.20],[.02,1.38,-.7],62);yield*yuru([[0,-2.45],[0,-.62]],1.35);SHN.a='';SHN.y='';yield*yuru([[.34,-.60]],1.0);yield*don(0,.35);yield*otur_(.40,-.93);SHN.kalk=1;
  // kapı kapanır, kalkış
  kamera([-.62,2.0,-1.9],[.55,1.52,-.6],62);fazAyar(a,bekler(a)-1.1);SHN.dur=0;yield*bekle(3.6);SHN.a=b.ad;SHN.y='Yola çıktık';
  {const p=disKam([[3.4,2.6,13],[5,3.4,16],[-6,2.8,12],[0,3.8,17]],[0,1.6,3]);SHN.ic=0;SHN.kam={W:p,t:[0,1.5,0],f:50,iz:1};yield*bekle(2.5)}
  $('kar').style.opacity=1;yield*bekle(.6);
  if(b.sehir){pl.x=a.sx;pl.z=a.sz;pl.y=groundT(a.sx,a.sz);SHN.gitti=1;yolaCik(b.sehir,'otobus');return}
  // varış
  const saat=yolKm(a,b)/42;if(!ODA)S.t=(S.t+saat)%24;OTO.dk=b;OTO.hdf=null;if(!b.g)durakYap(b);const tg=Math.min(4.8,Math.sqrt(Math.max(1,b.s0-5)/.55));fazAyar(b,ARA-tg);{const P=yerles(b,0);pl.x=P.x;pl.z=P.z;pl.y=P.y;updTrees(pl.x,pl.z,1)}yield;yield;
  const P=yerles(b,0);B.position.set(P.x,P.y,P.z);B.rotation.set(P.p,P.r,0,'YXZ');B.updateMatrixWorld();const kv=disKam([[5.4,2.0,-9.5],[4.4,2.4,-11],[7,2.6,-7],[-5.5,2.4,-10],[2,3,-13]],[.4,1.5,-2]);SHN.kam={W:kv,t:[0,1.5,-1.6],f:50,iz:1};SHN.a=b.tip=='otogar'?'Suşehri Otogarı':b.ad;SHN.y=Math.round(saat*60)+' dakikada geldik';
  $('kar').style.opacity=0;yield*bekle(tg+.35);SHN.dur=1;fazAyar(b,2);
  // ayağa kalk, koridordan öne, basamaklardan aşağı
  SHN.ic=1;kamera([.98,2.20,-3.20],[.05,1.38,-.7],62);me.position.set(.40,BY,-.93);yield*bekle(.3);an.mode='gez';yield*bekle(.4,u=>{me.position.z=lerp(-.93,-.62,u)});yield*yuru([[0,-.62],[0,-2.0]],1.4);SHN.a='Şoför';SHN.y='Güle güle yeğenim.';
  SHN.ic=0;SHN.son=1;{const p=disKam([[4.8,1.9,-6.2],[4.4,2.2,-7.4],[6,2.3,-3.0],[5.2,2.6,1.2]],[.8,1.3,-2.8]);SHN.kam={W:p,t:[.9,1.25,-2.8],f:48}}yield*yuru([[.05,-2.70],[.45,-2.86],[1.0,-2.86],[1.75,-2.86],[2.35,-2.80]],1.45);yield*bekle(.25,(u,d)=>{an.v=damp(an.v,0,9,d)});
}
function*otur_(x,z){const x0=me.position.x,z0=me.position.z;me.an.o.yuk=.46;me.an.mode='otur';yield*bekle(.55,u=>{me.position.x=lerp(x0,x,u);me.position.z=lerp(z0,z,u);me.an.v=0})}
function otoBin(a,b){if(SHN)return;if(pl.car)leave(true);SHN={a:'',y:'',from:a,to:b,once:S.money,fi:b.sehir?biletFiyat(b.sehir):fiyat(a,b),kam:null,at:cam.position.clone()};mode='otobus';busy=false;for(const k in K)K[k]=0;document.exitPointerLock&&touch;SHN.it=sefer(a,b,SHN.fi);SHN.it.next()}
function sahneTick(d){
  const s=SHN;if(s.dur)fazAyar(OTO.dk,Math.max(2,Math.min(4,faz(OTO.dk))));const r=s.it.next(d);me.updateMatrixWorld();const w=me.getWorldPosition(new V3);pl.x=w.x;pl.z=w.z;pl.y=w.y;pl.vx=pl.vz=0;
  if(U.night.value>.35&&house.l1.parent){house.l1.parent.worldToLocal(lw([0,2.4,-1.2],house.l1.position));s.isik=1}if(r.done)sahneBit()}
function sahneKam(d){// sahne kamerası; yerel noktalar otobüsle gider
  const k=SHN&&SHN.kam;if(!k)return;const p=k.W?tv.copy(k.W):lw(k.a,tv);cam.position.copy(p);fw.set(...k.t);OTO.b.localToWorld(fw);if(k.f0===undefined)k.f0=0;k.f0+=d;cam.lookAt(fw);if(!k.W)cam.position.y+=Math.sin(T0*17)*.0025*Math.min(1,OTO.v);if(cam.fov!=k.f){cam.fov=k.f;cam.updateProjectionMatrix()}}
function sahneBit(){// oyuncuyu kapının önüne bırak
  if(SHN.gitti){SHN=null;return}
  const b=SHN.to,B=OTO.b,sk=SHN.isik;$('kar').style.opacity=0;if(!b.g)durakYap(b);OTO.dk=b;if(faz(b)>10)fazAyar(b,3);const P=yerles(b,0);B.position.set(P.x,P.y,P.z);B.rotation.set(P.p,P.r,0,'YXZ');B.updateMatrixWorld();const w=lw([2.35,0,-2.8]).clone();scene.add(me);SHN=null;document.body.classList.remove('sahne');mode=null;busy=false;tp(w.x,w.z,wrap(P.r-.35));pl.pitch=-.12;pl.vx=pl.vz=pl.sp=0;pl.gr=true;pushOut(pl,.32,pl.y);me.rotation.set(0,pl.yaw,0);me.position.set(pl.x,pl.y,pl.z);Object.assign(me.an,{mode:'gez',mw:{gez:1},v:0});camR=4;cyaw=null;otoW=0;if(sk)house.l1.position.copy(house.l1p);if(!touch)lock();if(b.tip=='otogar')toast('Çarşıya ya da başka köye gitmek için otobüse yeniden bin, yer seç.','n',5600);save()}
function sahneAtla(){// E ile geç
  if(!SHN||SHN.bitir)return;SHN.bitir=1;const{from:a,to:b,once,fi}=SHN,s=SHN;$('kar').style.opacity=1;s.dur=0;s.it=(function*(){yield*bekle(.55);if(!s.odendi&&S.money>=fi){S.money-=fi;s.odendi=1;snd.coin();toast(`−${fi} ₺ · cebinde ${S.money} ₺`,'n',2600)}if(b.sehir){pl.x=a.sx;pl.z=a.sz;pl.y=groundT(a.sx,a.sz);s.gitti=1;yolaCik(b.sehir,'otobus');return}if(OTO.dk!=b&&!ODA)S.t=(S.t+yolKm(a,b)/42)%24;OTO.dk=b;OTO.hdf=null;fazAyar(b,2);OTO.b.yaz(b.ad);yield;yield})();s.it.next()}
