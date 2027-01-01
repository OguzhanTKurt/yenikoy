// KOSTÜ bahçesinin tavus kuşları: iki erkek, bir dişi.
// Kuş başına bir gövde ağı (kemikli) ve erkekte bir kuyruk ağı (tüy başına bir kemik). Yalnız Kocaeli'de.
'use strict';
const TAVUS={kuslar:[],kuruldu:false,ms:0,kare:0,ses:0};
function tavusKur(){
  if(TAVUS.kuruldu||typeof BID=='undefined'||BID!='kocaeli'||typeof KOSTU=='undefined'||!KOSTU)return;TAVUS.kuruldu=true;
  const t0=performance.now(),K=KOSTU,RX=K.x,RZ=K.z,TB=K.taban,TAU2=Math.PI*2;
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),renk=h=>new THREE.Color(h),kar=(a,b,t)=>renk(a).lerp(renk(b),clamp(t,0,1));
  const rast=(a,b)=>a+Math.random()*(b-a);

  /* ---------- gövde geometrisi: halkalardan örülen yuvarlak parçalar ---------- */
  function ag(){
    const P=[],C=[],SI=[],SW=[],IX=[];
    // hal: [x,y,z,rx,ry] dizisi; boya(halkaNo01, açıSin, açıCos) renk; kemik: sayı ya da t => [a,b,ağırlık b]
    const ek=(hal,seg,boya,kemik)=>{const bas=P.length/3,n=hal.length;let once=null;
      for(let i=0;i<n;i++){const[x,y,z,rx,ry]=hal[i],o=hal[Math.max(0,i-1)],s=hal[Math.min(n-1,i+1)],T=V(s[0]-o[0],s[1]-o[1],s[2]-o[2]).normalize();
        const yan=Math.abs(T.x)>.9?V(0,0,1):V(1,0,0);yan.addScaledVector(T,-yan.dot(T)).normalize();const ust=V(0,0,0).crossVectors(T,yan).normalize();// kesit yönü ilk halkada seçilir, sonrakiler onu izler (dik giden boyun burulmasın)
        if(once?ust.dot(once)<0:ust.y<-.01||Math.abs(ust.y)<=.01&&ust.z<0)ust.negate();once=ust;
        const t=i/(n-1),k=typeof kemik=='function'?kemik(t):[kemik,kemik,0];
        for(let j=0;j<seg;j++){const a=j/seg*TAU2,c=Math.cos(a),q=Math.sin(a),col=typeof boya=='function'?boya(t,c,q,j,i):renk(boya);
          P.push(x+yan.x*c*rx+ust.x*q*ry,y+yan.y*c*rx+ust.y*q*ry,z+yan.z*c*rx+ust.z*q*ry);C.push(col.r,col.g,col.b);if(k.length>3){SI.push(k[0],k[1],k[2],0);SW.push(k[3],k[4],k[5],0)}else{SI.push(k[0],k[1],0,0);SW.push(1-k[2],k[2],0,0)}}}
      // yüzler dışarı baksın
      const p=i=>V(P[i*3],P[i*3+1],P[i*3+2]),m=(n-1)>>1,a=bas+m*seg,A=p(a),nr=p(a+1).sub(A).cross(p(a+seg).sub(A)),ters=nr.dot(A.clone().sub(V(hal[m][0],hal[m][1],hal[m][2])))<0;
      for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=bas+i*seg+j,b=bas+i*seg+(j+1)%seg,c=a+seg,d=b+seg;if(ters)IX.push(a,c,b,b,c,d);else IX.push(a,b,c,b,d,c)}};
    const yumru=(x,y,z,rx,ry,rz,c,kemik,seg=8,kat=5)=>{const h=[];for(let i=0;i<kat;i++){const a=-Math.PI/2+Math.PI*i/(kat-1),r=Math.max(.04,Math.cos(a));h.push([x,y,z+Math.sin(a)*rz,rx*r,ry*r])}ek(h,seg,c,kemik)};
    const bitir=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
      g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));g.setIndex(IX);g.computeVertexNormals();return g};
    return{ek,yumru,bitir}}
  // kemikler: 0 ayak ucu (sabit), 1 gövde, 2-3 boyun, 4 baş, 5-6 bacak, 7-8 kanat
  const KEMIK=[[0,0,0,-1],[0,.56,.02,0],[0,.62,-.17,1],[0,.83,-.25,2],[0,.98,-.27,3],[-.07,.47,.03,0],[.07,.47,.03,0],[-.11,.66,-.1,1],[.11,.66,-.1,1]];
  const puf=(i,j)=>hash(i*7.3+1,j*3.1+2);
  // halka dizisine iki ara halka (Catmull-Rom); bükülünce köşe yapmasın
  function sik(h){const o=[],n=h.length;for(let i=0;i<n-1;i++){const a=h[Math.max(0,i-1)],b=h[i],c=h[i+1],d=h[Math.min(n-1,i+2)];
    for(let s=0;s<3;s++){const t=s/3;o.push(b.map((v,k)=>.5*(2*v+(c[k]-a[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t*t+(3*v-a[k]-3*c[k]+d[k])*t*t*t)))}}o.push(h[n-1]);return o}
  function govde(erkek){
    const a=ag();
    // gövde: göğüs mavi, sırt yeşil pullu; dişide kahve-gri, karın açık
    a.ek([[0,.6,-.27,.02,.02],[0,.6,-.245,.07,.075],[0,.595,-.2,.105,.117],[0,.58,-.14,.127,.142],[0,.57,-.08,.138,.153],[0,.568,-.02,.142,.155],[0,.572,.04,.138,.148],[0,.58,.1,.127,.137],[0,.595,.16,.108,.118],[0,.612,.22,.083,.093],[0,.628,.28,.055,.065],[0,.638,.34,.012,.012]],14,(t,c,q,j,i)=>{
      const p=puf(i,j);
      if(!erkek)return q<-.45?kar(0xcfc5ae,0xb3a68c,p):t<.24?kar(0x6d6a4c,0x4f6a4e,p):kar(0x6f5a45,0x94805f,p);
      if(t<.34&&q<.75||t<.5&&q<-.1&&q>-.75)return kar(0x0b4fae,0x0a86c0,(q+.4)*.7+p*.25);
      if(q<-.6)return kar(0x152226,0x24342c,p);
      return[renk(0x1f7a4a),renk(0x2f9c5c),renk(0x12685e),renk(0x7d8c2c),renk(0x0f5648)][p*5|0]},1);
    // boyun
    // boyun boyunca kemik sırası (1..4) ve çevresindeki üç kemiğe yumuşak ağırlık
    const boyun=t=>{const p=t<.16?1+t/.16:t<.56?2+(t-.16)/.4:Math.min(4,3+(t-.56)/.34),m=clamp(Math.round(p),2,3),u=p-m,w=[.5*clamp(.5-u,0,1)**2,0,.5*clamp(.5+u,0,1)**2];w[1]=1-w[0]-w[2];
      if(p<1.5)return[1,2,p-1];if(p>3.5)return[3,4,p-3];return[m-1,m,m+1,...w]};
    a.ek(sik([[0,.585,-.16,.085,.09],[0,.66,-.225,.074,.079],[0,.72,-.262,.059,.063],[0,.79,-.27,.048,.051],[0,.86,-.263,.04,.043],[0,.92,-.265,.035,.038],[0,.97,-.278,.031,.034],[0,1.005,-.295,.032,.034]]),8,
      (t,c,q,j,i)=>erkek?kar(0x0b4fae,0x0aa0c8,t*.9+puf(i,j)*.06):t<.62?kar(0x2e6b4a,0x4d8a5c,puf(i,j)):kar(0x8a7458,0xa08d6c,puf(i,j)),boyun);
    // baş, gaga, göz çizgileri, sorguç
    const bas=erkek?0x0c46a0:0x7d5f40;
    a.ek([[0,1.005,-.258,.012,.012],[0,1.012,-.275,.035,.037],[0,1.014,-.3,.042,.042],[0,1.01,-.328,.035,.034],[0,1.003,-.352,.022,.022]],12,bas,4);
    a.ek([[0,1.004,-.345,.019,.018],[0,.998,-.375,.012,.012],[0,.989,-.402,.005,.006],[0,.981,-.415,.001,.001]],6,0x9a8a6a,4);
    for(const e of[-1,1]){a.yumru(e*.036,1.031,-.316,.0085,.0065,.03,0xf2f0e6,4,5,4);a.yumru(e*.035,.995,-.314,.011,.01,.03,erkek?0xf2f0e6:0xe2d8c2,4,5,4);a.yumru(e*.041,1.013,-.318,.0078,.0095,.0095,0x08080a,4,5,4)}
    for(let i=0;i<7;i++){const u=(i-3)/3,x=u*.034,z=-.28+Math.abs(u)*.012,y=1.12-Math.abs(u)*.018,tz=z+.008;
      a.ek([[u*.008,1.045,-.295,.0025,.0025],[x*.6,1.085,z,.002,.002],[x,y,tz,.0018,.0018]],4,erkek?0x2a4a50:0x6b5238,4);
      a.yumru(x,y+.008,tz,.008,.014,.008,erkek?0x0c7fc0:0x8a6a48,4,5,4)}
    // bacaklar ve parmaklar
    for(const e of[-1,1]){const k=e<0?5:6,x=e*.07;
      a.ek([[x,.52,.02,.045,.05],[x,.43,.035,.035,.042],[x,.35,.062,.018,.022],[x,.3,.072,.013,.015]],8,erkek?0x2a3836:0x8a7a62,k);
      a.ek([[x,.31,.072,.017,.017],[x,.18,.045,.014,.015],[x,.07,.018,.013,.013],[x,.022,.005,.015,.014]],6,0x8d8e8c,k);
      for(const[dx,dz]of[[-.055,-.085],[0,-.115],[.055,-.085],[0,.06]])a.ek([[x,.028,.006,.015,.013],[x+dx*.6,.019,dz*.6,.012,.01],[x+dx*1.1,.009,dz*1.1,.004,.004]],5,0x77787a,k)}
    // katlı kanatlar: kahve üzerine koyu-krem çizgiler, uçta tarçın
    for(const e of[-1,1]){const h=[];
      for(let i=0;i<14;i++){const t=i/13,r=Math.sin(Math.PI*Math.min(.97,.08+t*.9));h.push([e*(.118+.022*Math.sin(Math.PI*t)-(t>.75?(t-.75)*.28:0)),.628-.025*Math.sin(Math.PI*t)+t*.015,-.165+t*.49,.012+.024*r,.018+.085*r*(1-t*.45)])}
      a.ek(h,8,(t,c,q,j,i)=>{if(erkek){if(t>.68)return kar(0x8a4a22,0x5a3018,puf(i,j));if(t<.2)return kar(0x0f4f60,0x1f6a4a,puf(i,j));return(i+(q>0?0:1))%2?kar(0x3a2a1c,0x4d3a26,puf(i,j)):kar(0xa8906a,0x8a7250,puf(i,j))}
        return(i+j)%3?kar(0x6a543e,0x7e6850,puf(i,j)):renk(0x55432f)},e<0?7:8)}
    // kuyruk: dişide kısa ve düz, erkekte örtü tüylerinin altındaki destek tüyleri
    a.ek(erkek?[[0,.63,.24,.07,.045],[0,.6,.37,.075,.022],[0,.545,.52,.055,.012],[0,.5,.63,.01,.004]]:[[0,.63,.22,.09,.07],[0,.615,.36,.12,.046],[0,.575,.52,.125,.028],[0,.53,.66,.095,.016],[0,.505,.74,.035,.006]],10,
      (t,c,q,j,i)=>erkek?kar(0x1d4436,0x4a3a26,puf(i,j)):i%2?kar(0x5c4631,0x6e563d,puf(i,j)):renk(0x8d7657),1);
    return a.bitir()}

  /* ---------- kuyruk tüyü dokusu (solda gözlü, sağda düz tüy) ---------- */
  function tuyDoku(){
    const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647;g.lineCap='round';
    const YESIL=['#1d7a4c','#2c9a5e','#157064','#5f8a2c','#0f5c52','#3da06a','#8a7a28'];
    for(const goz of[1,0]){const cx=goz?64:192;
      // gövde rengi: tüy ortası dolu, kenarları saçaklı
      g.fillStyle=goz?'#1c6a48':'#18603f';g.beginPath();g.moveTo(cx-3,512);g.bezierCurveTo(cx-16,340,cx-46,220,cx-42,110);g.bezierCurveTo(cx-38,30,cx+38,30,cx+42,110);g.bezierCurveTo(cx+46,220,cx+16,340,cx+3,512);g.fill();
      for(let y=505;y>34;y-=4.2)for(const e of[-1,1]){const t=1-y/512,en=Math.min(60,8+t*t*92+t*14),L=en*(.75+R()*.25);g.strokeStyle=YESIL[R()*YESIL.length|0];g.lineWidth=2.6+R()*1.6;
        g.beginPath();g.moveTo(cx,y);g.quadraticCurveTo(cx+e*L*.6,y-L*.25,cx+e*L,Math.max(4,y-L*(.62+R()*.35)));g.stroke()}
      g.strokeStyle='#b8a468';g.lineWidth=2.4;g.beginPath();g.moveTo(cx,512);g.lineTo(cx,goz?130:40);g.stroke();
      if(goz){const el=(rx,ry,y,r)=>{g.fillStyle=r;g.beginPath();g.ellipse(cx,y,rx,ry,0,0,7);g.fill()};
        el(45,58,98,'#4f7a2a');el(40,52,98,'#c79a2e');el(33,43,99,'#8a5a1e');el(28,36,100,'#14c2b4');el(22,28,104,'#0d7fc0');el(16,20,106,'#101a5c');
        g.fillStyle='#14c2b4';g.beginPath();g.moveTo(cx-6,130);g.lineTo(cx,112);g.lineTo(cx+6,130);g.fill();el(5,6,99,'#2a3aa0')}}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
  // tüyler: üç sıra; kapalıyken yerde sürünen örtü, açıkken yarım daire yelpaze
  const TUY=[];[[19,1.4,.98,.2,0],[16,1.16,.76,.23,0],[13,.9,.53,.25,1]].forEach(([n,kL,aL,egim,duz],s)=>{for(let i=0;i<n;i++){const u=i/(n-1)*2-1,j=hash(i+s*31,s+5);
    TUY.push({u,s,kL:kL*(1-Math.abs(u)*.12-j*.08),aL,egim:egim+j*.05,j,duz:duz&&i%2})}});
  function kuyrukGeo(){
    const P=[],U=[],SI=[],SW=[],IX=[],N=[],S_=3;
    TUY.forEach((f,no)=>{const bas=P.length/3,u0=f.duz?.5:0;
      for(let i=0;i<=S_;i++){const t=i/S_,L=f.kL;for(const e of[-1,1]){P.push(e*.088*(1-(f.s*.08)),-.22*t*t*L+(e*e)*.004,t*L);U.push(u0+(e+1)*.25,t);SI.push(no,0,0,0);SW.push(1,0,0,0);N.push(0,1,0)}
        if(i<S_){const a=bas+i*2;IX.push(a,a+2,a+1,a+1,a+2,a+3)}}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));g.setIndex(IX);return g}
  // açık ve kapalı duruş yönleri bir kez hesaplanır
  {const M=new THREE.Matrix4,E=new THREE.Euler;for(const f of TUY){const fi=f.u*(1.9-f.s*.05),z=V(Math.sin(fi),Math.cos(fi),.13).normalize(),y=V(0,.12,-1);y.addScaledVector(z,-y.dot(z)).normalize();
    f.acik=new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(V(0,0,0).crossVectors(y,z),y,z));
    f.kapali=new THREE.Quaternion().setFromEuler(E.set(f.egim+(f.j-.5)*.16,f.u*.11,-f.u*.55,'YXZ'));
    f.tunek=new THREE.Quaternion().setFromEuler(E.set(1.12+f.j*.06,f.u*.16,-f.u*.2,'YXZ'));f.fi=fi}}

  const doku=tuyDoku(),gG=[govde(true),govde(false)],kG=kuyrukGeo();
  const gM=new THREE.MeshPhongMaterial({vertexColors:true,shininess:36,specular:0x14343c,emissive:0x0a0c0e});
  const kM=new THREE.MeshLambertMaterial({map:doku,alphaTest:.42,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:doku,emissiveIntensity:.08});
  const kure=new THREE.Sphere(V(0,.7,.3),1.7);
  function kusAgi(erkek){
    const g=new THREE.Group,B=KEMIK.map(()=>new THREE.Bone);
    KEMIK.forEach(([x,y,z,p],i)=>{const q=KEMIK[p];B[i].position.set(x-(q?q[0]:0),y-(q?q[1]:0),z-(q?q[2]:0));if(q)B[p].add(B[i])});
    const m=new THREE.SkinnedMesh(gG[erkek?0:1],gM);m.add(B[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(B));m.boundingSphere=kure.clone();m.receiveShadow=false;g.add(m);
    let T=null,km=null;
    if(erkek){T=TUY.map(()=>new THREE.Bone);km=new THREE.SkinnedMesh(kG,kM);const kok=new THREE.Group;for(const b of T)km.add(b);km.bind(new THREE.Skeleton(T,T.map(()=>new THREE.Matrix4)),new THREE.Matrix4);km.boundingSphere=kure.clone();g.add(km)}
    else g.scale.setScalar(.88);
    scene.add(g);return{g,m,B,T,km}}
  const pivot=V(0,.645,.2);
  function kuyrukPoz(k,t){// açıklık k.ac (0..1), tünekte sarkma k.sark
    const a=k.ac,e=a*a*(3-2*a),s=k.sark;
    for(let i=0;i<TUY.length;i++){const f=TUY[i],b=k.T[i];
      b.quaternion.copy(f.kapali);if(s>0)b.quaternion.slerp(f.tunek,s);if(e>0)b.quaternion.slerp(f.acik,e);
      if(e>.6){const r=Math.sin(t*23+f.fi*5+f.s)*.012*(e-.6)*2.5*k.titre;_q.setFromAxisAngle(_z,-r);b.quaternion.premultiply(_q)}
      b.position.set(pivot.x+f.u*.05*(1-e),pivot.y+f.s*.026*(1-e)-Math.abs(f.u)*.03*(1-e)+e*.02,pivot.z+(1-e)*f.s*-.02+e*(-f.s*.012+f.u*f.u*.004));
      const boy=lerp(1,f.aL/f.kL,e);b.scale.set(lerp(1.5-f.s*.08,f.s?1.25:1.35,e),1-e*.96,boy)}}
  const _q=new THREE.Quaternion,_z=V(0,0,1);

  /* ---------- yürünebilir yer ---------- */
  const HAVUZ=new THREE.CatmullRomCurve3([[-10,-1],[-5,-4],[2,-3.4],[8,-1],[9.5,4],[7.5,8],[10,13],[7,17.5],[1,18],[-4,15.5],[-9,16],[-9.5,11],[-7,7],[-11,3]].map(p=>V(p[0],0,p[1])),true).getPoints(52).slice(1).map(p=>[RX+p.x,RZ+p.z]);
  const COP=[[-11.5,60.8],[9,60.8],[-23,49],[15.8,12],[-10,-6]].map(p=>[RX+p[0],RZ+p[1]]);
  function havuzda(x,z,r){if(Math.abs(x-RX)>13+r||z-RZ<-6-r||z-RZ>20+r)return false;let ic=false;for(let i=0,j=HAVUZ.length-1;i<HAVUZ.length;j=i++){const a=HAVUZ[i],b=HAVUZ[j],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<r+.3)return true;if((a[1]>z)!=(b[1]>z)&&x<dx*(z-a[1])/dz+a[0])ic=!ic}return ic}
  const dolu=(x,z)=>!!(insideB(x,z,TB+.3)||roadAt(x,z));
  function serbest(x,z,r){
    const lx=x-RX,lz=z-RZ;if(lx<-52||lx>30||lz<-38||lz>63.6-r*.5)return false;
    if(havuzda(x,z,r)||dolu(x,z))return false;
    for(const c of COP)if(Math.hypot(x-c[0],z-c[1])<r*.6+.3)return false;
    for(let i=0;i<8;i++){const a=i*TAU2/8,s=Math.sin(a),c=Math.cos(a);if(dolu(x+s*r,z+c*r)||dolu(x+s*r*.5,z+c*r*.5))return false}
    return true}
  const izgara=[new Map,new Map];// 1 m'lik hücreler, sorulunca hesaplanır
  const hucre=(i,j,d)=>{const M=izgara[d],n=i*100000+j;let v=M.get(n);if(v===undefined){v=serbest(i,j,d?.65:.95);M.set(n,v)}return v};
  const pay=b=>b.erkek?.95:.65;
  // bahçenin görünen yüzeyi: çim +2 cm, döşeme +5 cm (ayaklar taşın altında kalmasın); ölçüler js/kostu.js'teki döşemeler
  const DOSEME=[[-22,-14,44,49.5],[-48,13,43.4,45.4],[-28,-8,49.5,58],[-8,46,49.5,53.5],[-19.5,-16.5,58,66],[12,41,38,48],[-23,17,-9,22],[-14.9,17,-35,-9],[13,17,22,38]];
  const zemin=(x,z)=>Math.max(groundT(x,z),TB+(DOSEME.some(([a,b,c,d])=>x-RX>a&&x-RX<b&&z-RZ>c&&z-RZ<d)?.052:.022));
  // dışarıda görünen insanlar; durgun olanlar yol bulurken engel sayılır
  const kisiler=[],durgun=[];
  function insanlar(){kisiler.length=durgun.length=0;const L=typeof KOSTUNPC!='undefined'&&KOSTUNPC.kisiler;if(!L)return;
    for(const o of L){if(!o.g||!o.acik||o.ic>0||o.oda||Math.abs(o.x-RX+15)>75||Math.abs(o.z-RZ)>90)continue;kisiler.push(o);if(o.poz!='yuru'&&o.tur!='basket')durgun.push(o)}}
  const yaninda=(x,z,r,l=durgun)=>{for(const o of l)if(Math.abs(o.x-x)<r&&Math.abs(o.z-z)<r&&Math.hypot(o.x-x,o.z-z)<r)return true;return false};
  function duz(x0,z0,x1,z1,r){const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/.4);for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;if(!serbest(x,z,r)||yaninda(x,z,.9))return false}return true}
  function enYakin(x,z,d){const X=Math.round(x),Z=Math.round(z);for(let r=0;r<7;r++){let en=null,e=1e9;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!=r||!hucre(X+i,Z+j,d))continue;const q=Math.hypot(X+i-x,Z+j-z);if(q<e){e=q;en=[X+i,Z+j]}}if(en)return en}return null}
  // engelin çevresinden dolaşan yol (ızgarada genişlik öncelikli arama), sonra köşeler seyreltilir
  function yolBul(b,tx,tz){
    const r=pay(b),d=b.erkek?0:1;if(duz(b.x,b.z,tx,tz,r))return[[tx,tz]];
    const A=enYakin(b.x,b.z,d),H_=enYakin(tx,tz,d);if(!A||!H_)return null;
    const key=(i,j)=>i*100000+j,on=new Map([[key(...A),null]]),s=[A];let bulundu=false;
    for(let q=0;q<s.length&&q<3500;q++){const p=s[q];if(p[0]==H_[0]&&p[1]==H_[1]){bulundu=true;break}
      for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=p[0]+i,z=p[1]+j,k=key(x,z);if(on.has(k)||!hucre(x,z,d)||yaninda(x,z,1)||i&&j&&(!hucre(x,p[1],d)||!hucre(p[0],z,d)))continue;on.set(k,p);s.push([x,z])}}
    if(!bulundu)return null;
    const y=[];for(let p=H_;p;p=on.get(key(...p)))y.push(p);y.reverse();
    const o=[];let x=b.x,z=b.z,i=0;while(i<y.length){let j=Math.min(y.length-1,i+12);while(j>i&&!duz(x,z,y[j][0],y[j][1],r))j--;o.push(y[j]);[x,z]=y[j];i=j+1}
    return o}

  /* ---------- kuşlar ve tünekler ---------- */
  const W=(lx,lz)=>[RX+lx,RZ+lz];
  // güney parmaklığının taş dikmeleri: çarpışma kutusundan yerleri bulunur
  const dikme=(()=>{const[x,z]=W(6,65.5);let o=null;for(let dx=-40;dx<=40&&!o;dx+=40){const l=bGrid.get(Math.floor((x+dx)/40)*1000+Math.floor(z/40));if(l)o=l.find(q=>Math.abs(q.z-z)<.05&&Math.abs(q.d-.15)<.02&&Math.abs(q.x-x)<=q.w+3)}
    if(!o)return[W(4,65.5),W(12,65.5)];const L=o.w*2,x0=o.x-o.w,n=Math.max(1,Math.round(L/4)),i=clamp(Math.round((x-x0)/(L/n)),1,n-1);return[[x0+L*i/n,z],[x0+L*(i-1)/n,z]]})();
  const bank=K.banklar&&K.banklar[6];
  const tunekler=[
    {x:dikme[0][0],z:dikme[0][1],y:TB+1.6,ry:0,on:[dikme[0][0],dikme[0][1]-1.25]},
    bank?{x:bank.x,z:bank.z-.25,y:TB+.94,ry:Math.PI,on:[bank.x,bank.z-1.25]}:{x:W(-16,3)[0],z:W(-16,3)[1],y:TB,ry:0,on:W(-16,3)},
    {x:dikme[1][0],z:dikme[1][1],y:TB+1.6,ry:0,on:[dikme[1][0],dikme[1][1]-1.25]}];
  const TANIM=[{erkek:true,ev:W(7,53),r:6.5},{erkek:true,ev:W(-16,2),r:7},{erkek:false,ev:W(10.5,52),r:6}];
  TANIM.forEach((d,i)=>{const o=kusAgi(d.erkek),bas=enYakin(d.ev[0],d.ev[1],d.erkek?0:1)||[d.ev[0],d.ev[1]];
    const k={...d,...o,no:i,x:bas[0],z:bas[1],y:zemin(bas[0],bas[1]),ry:rast(-3.1,3.1),v:0,hiz:.35,yol:[],durum:'dur',sure:rast(1,4),faz:rast(0,6),ac:0,acHedef:0,titre:1,sark:0,tunek:tunekler[i],
      acBek:d.erkek?rast(8,30)+i*18:1e9,yemBek:0,bas:0,egil:0,bak:0,bakH:0,bakBek:0,otur:0,gizli:false,bek:0,kacBek:0,takSay:0,px:0,pz:0};
    TAVUS.kuslar.push(k);
    const I={p:V(k.x,k.y+.7,k.z),l:'Tavus kuşuna yem ver',r:2.2,c:()=>k.g.visible&&!pl.car&&k.yemBek<=0&&!TUNEKTE(k),f:()=>yemVer(k)};k.I=I;IT.push(I)});
  function TUNEKTE(k){return k.durum=='tunek'||k.durum=='zipla'||k.durum=='in'}

  /* ---------- davranış ---------- */
  const yonu=(dx,dz)=>Math.atan2(-dx,-dz);
  function git(k,tx,tz,hiz,durum){const y=yolBul(k,tx,tz);if(!y||!y.length)return false;k.yol=y;k.hiz=hiz;k.durum=durum;k.takSay=0;k.px=k.x;k.pz=k.z;k.acHedef=0;return true}
  function dur(k,s){k.durum='dur';k.sure=s??rast(3,9);k.yol=[]}
  function yeniHedef(k,hiz=.35){
    for(let i=0;i<8;i++){const a=rast(0,TAU2),r=Math.sqrt(Math.random())*k.r,tx=k.ev[0]+Math.sin(a)*r,tz=k.ev[1]+Math.cos(a)*r;
      const m=Math.hypot(tx-k.x,tz-k.z);if(m<1.2||m>(i<5?4.5:30)||!serbest(tx,tz,pay(k))||yaninda(tx,tz,2)||TAVUS.kuslar.some(o=>o!=k&&Math.hypot(tx-o.x,tz-o.z)<1.8))continue;
      if(git(k,tx,tz,hiz,'gez'))return true}
    return false}
  // yelpaze için arkada ve yanlarda yer olmalı
  const genis=k=>serbest(k.x,k.z,1.05)&&!yaninda(k.x,k.z,2,kisiler);
  function yelpaze(k,sure){k.durum='ac';k.sure=sure??rast(8,12);k.acHedef=1;k.yol=[];k.don=k.ry}
  function yemVer(k){
    k.yemBek=25;const dx=k.x-pl.x,dz=k.z-pl.z,L=Math.hypot(dx,dz)||1,hx=pl.x+dx/L*.85,hz=pl.z+dz/L*.85;
    k.acHedef=0;if(serbest(hx,hz,.4)&&duz(k.x,k.z,hx,hz,.4)){k.yol=[[hx,hz]];k.hiz=.55;k.durum='gel';k.sure=6;k.takSay=0}else{k.durum='yem';k.sure=3;k.elde=1;k.yol=[]}
    toast('Avucuna biraz yem koydun.','n',2200)}
  // tehdit: oyuncu ya da yürüyen öğrenci
  function tehdit(k){
    const dx=k.x-pl.x,dz=k.z-pl.z,d=Math.hypot(dx,dz),kos=pl.sp>3.6||pl.car&&Math.abs(pl.car.v)>1.5;
    if(Math.abs(pl.y-k.y)<2.5&&(kos?d<3.6:d<1.5&&pl.sp>.2||d<.8)&&k.durum!='gel'&&k.durum!='yem')return[dx,dz,d,kos?2.4:.9];
    return null}
  function kac(k,[dx,dz,d,hiz]){
    const a0=Math.atan2(dx,dz);
    for(const s of[0,.7,-.7,1.4,-1.4,2.1,-2.1]){const a=a0+s,tx=k.x+Math.sin(a)*3,tz=k.z+Math.cos(a)*3;
      if(!serbest(tx,tz,pay(k))||!duz(k.x,k.z,tx,tz,.5))continue;k.yol=[[tx,tz]];k.hiz=hiz;k.durum='kac';k.acHedef=0;k.takSay=0;k.px=k.x;k.pz=k.z;k.kacBek=1;return}
    k.kacBek=1}
  // 1,3 m'ye giren ya da üstüne yürüyen kişiden yana çekilir; yelpazesini kapatır
  const ACI=[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.7,-2.7];
  function kacin(k,d){
    let sx=0,sz=0,var_=false,en=9;const yakin=[];
    for(const o of kisiler){const rx=k.x-o.x,rz=k.z-o.z;if(Math.abs(rx)>3||Math.abs(rz)>3)continue;const m=Math.hypot(rx,rz),hiz=o.poz=='yuru'||o.tur=='basket'?Math.min(o.vx||0,2.4):0,vx=-Math.sin(o.ry||0)*hiz,vz=-Math.cos(o.ry||0)*hiz;
      yakin.push([o.x,o.z,vx,vz]);
      // en yakın geçiş: 1 sn ilerisi
      const t=hiz>.05?clamp((rx*vx+rz*vz)/(hiz*hiz),0,1):0;let qx=rx-vx*t,qz=rz-vz*t,q=Math.hypot(qx,qz);
      if(m>=1.3&&q>=.9)continue;var_=true;en=Math.min(en,m);
      if(q<.15){const y=rx*-vz+rz*vx<0?-1:1;qx=-vz*y||rx;qz=vx*y||rz;q=Math.hypot(qx,qz)||1}
      const w=1.6-Math.min(m,q,1.4);sx+=qx/q*w;sz+=qz/q*w}
    if(!var_)return false;
    const a0=Math.atan2(sx,sz),hiz=en<.9?2.5:1.4,adim=hiz*d;let en_=-1e9,sec=null;
    for(const s of ACI){const a=a0+s,ux=Math.sin(a),uz=Math.cos(a),ix=k.x+ux*.45,iz=k.z+uz*.45;
      let ac_=9;for(const[ox,oz,vx,vz]of yakin)ac_=Math.min(ac_,Math.hypot(ix-ox-vx*.3,iz-oz-vz*.3));
      const puan=Math.min(ac_,1.6)-Math.abs(s)*.12;if(puan<=en_||!serbest(ix,iz,.4))continue;en_=puan;sec=[a,ux,uz]}
    k.acHedef=0;if(k.durum=='ac'){k.acBek=rast(15,40);dur(k)}else if(k.durum=='yem'&&!k.elde)dur(k);
    k.itildi=.3;
    if(!sec){k.v=0;return true}
    const[a,ux,uz]=sec;k.x+=ux*adim;k.z+=uz*adim;k.v=hiz;k.ry+=clamp(wrap(yonu(ux,uz)-k.ry),-d*9,d*9);return true}
  function yurut(k,d){// yol boyunca ilerler; bitince true
    if(!k.yol.length){k.v=0;return true}
    const[tx,tz]=k.yol[0],dx=tx-k.x,dz=tz-k.z,L=Math.hypot(dx,dz);
    if(L<.08){k.yol.shift();return!k.yol.length}
    const h=yonu(dx,dz),f=wrap(h-k.ry);k.ry+=clamp(f,-d*(k.hiz>1?7:2.4),d*(k.hiz>1?7:2.4));
    k.v=damp(k.v,Math.abs(f)>.7?0:k.hiz,5,d);
    const a=Math.min(L,k.v*d);k.x+=dx/L*a;k.z+=dz/L*a;
    k.takSay+=d;if(k.takSay>3){if(Math.hypot(k.x-k.px,k.z-k.pz)<.15){k.yol=[];return true}k.takSay=0;k.px=k.x;k.pz=k.z}
    return false}
  const geceMi=()=>{const T=(S.t+24)%24;return T>=18.4||T<6.6};
  function tuneğeKoy(k){const t=k.tunek;k.x=t.x;k.z=t.z;k.ry=t.ry;k.y=t.y-.4;k.otur=1;k.sark=t.y>TB+.5?1:0;k.durum='tunek';k.ac=k.acHedef=0;k.yol=[];k.v=0}
  function yereKoy(k){const p=enYakin(k.tunek.on[0],k.tunek.on[1],k.erkek?0:1)||k.ev;k.x=p[0];k.z=p[1];k.y=zemin(k.x,k.z);k.otur=k.sark=0;dur(k,1)}
  function ziplat(k,x,y,z,ry,son){k.durum=son=='tunek'?'zipla':'in';k.z0=[k.x,k.y,k.z,k.ry,k.otur];k.z1=[x,y,z,ry];k.zt=0;k.acHedef=0;k.yol=[];k.v=0}
  function dusun(k,d,gece){
    k.yemBek-=d;k.kacBek-=d;if(k.erkek&&k.durum!='ac')k.acBek-=d;
    if(k.durum=='zipla'||k.durum=='in'){
      k.zt=Math.min(1,k.zt+d/1.2);const t=k.zt,u=t*t*(3-2*t),[x0,y0,z0,r0]=k.z0,[x1,y1,z1,r1]=k.z1,yuks=Math.max(y0,y1)+.35;
      k.x=lerp(x0,x1,u);k.z=lerp(z0,z1,u);k.y=lerp(lerp(y0,yuks,u),lerp(yuks,y1,u),u);k.ry=r0+wrap(r1-r0)*u;
      k.otur=k.durum=='zipla'?clamp((t-.7)/.3,0,1):1-clamp(t/.3,0,1);k.sark=k.durum=='zipla'&&k.tunek.y>TB+.5?u:Math.min(k.sark,1-u);
      if(t>=1){if(k.durum=='zipla'){k.durum='tunek'}else{k.sark=k.otur=0;dur(k,1.5)}}return}
    if(k.durum=='tunek'){if(!gece){const o=k.tunek.on;ziplat(k,o[0],zemin(o[0],o[1]),o[1],yonu(o[0]-k.x,o[1]-k.z),'yer')}return}
    if(kacin(k,d))return;
    // çekildikten sonra yolu yeniden bulur
    if(k.itildi>0){k.itildi-=d;if(k.itildi>0){k.v=damp(k.v,0,8,d);return}
      if(k.yol.length){const h=k.yol[k.yol.length-1];k.yol=yolBul(k,h[0],h[1])||[]}k.takSay=0;k.px=k.x;k.pz=k.z}
    // durup sohbet edenlerin dibinde beklemez
    if((k.durum=='dur'||k.durum=='yem')&&!k.elde&&yaninda(k.x,k.z,1.8)&&yeniHedef(k,.5))return;
    if(k.kacBek<=0){const t=tehdit(k);if(t){kac(k,t);}}
    // akşam olunca tüneğe yürür
    if(gece&&k.durum!='tune'&&k.durum!='kac'&&k.durum!='gel'&&k.durum!='yem'){
      const o=k.tunek.on,m=Math.hypot(o[0]-k.x,o[1]-k.z),p=enYakin(o[0],o[1],k.erkek?0:1);
      if(p&&git(k,p[0],p[1],.5,'tune'))k.yol.push([o[0],o[1]]);else if(m<2.5){k.yol=[[o[0],o[1]]];k.durum='tune'}}
    const bitti=k.durum=='gez'||k.durum=='kac'||k.durum=='tune'||k.durum=='gel'?yurut(k,d):false;
    if(k.durum=='gez'){if(bitti){if(Math.random()<.55){k.durum='yem';k.sure=rast(3,8)}else dur(k)}}
    else if(k.durum=='kac'){if(bitti)dur(k,rast(1,2.5))}
    else if(k.durum=='tune'){if(bitti){const t=k.tunek;if(Math.hypot(t.x-k.x,t.z-k.z)<2.2)ziplat(k,t.x,t.y-.4,t.z,t.ry,'tunek');else dur(k,2)}}
    else if(k.durum=='gel'){k.sure-=d;if(bitti||k.sure<0){k.durum='yem';k.sure=3.4;k.elde=1}}
    else{k.v=0;k.sure-=d;
      if(k.elde){k.ry+=clamp(wrap(yonu(pl.x-k.x,pl.z-k.z)-k.ry),-d*3,d*3)}
      if(k.durum=='ac'){k.don+=0;k.ry=k.don+Math.sin((k.faz+=d*.35))*.7;if(k.sure<=0&&k.acHedef){k.acHedef=0;k.sure=1.8}else if(k.sure<=0&&k.ac<.02){k.acBek=rast(35,80);dur(k)}}
      else if(k.sure<=0){
        if(k.elde){k.elde=0;toast(k.erkek?'Yemini bitirdi, teşekkür eder gibi kuyruğunu açtı.':'Yemini bitirip sana şöyle bir baktı.','n',3000);if(k.erkek&&genis(k)){yelpaze(k);return}dur(k,3)}
        else if(k.erkek&&k.acBek<=0&&genis(k))yelpaze(k);else if(!yeniHedef(k))dur(k,2)}}}

  /* ---------- duruş ---------- */
  function poz(k,d,t){
    const B=k.B,yur=k.v>.05,ad=k.v>1?9:11;k.faz+=yur?k.v*d*ad:0;const f=k.faz,gen=Math.min(1,k.v/.35);
    let egil=0,boyun=0,bas=0;
    if(k.durum=='yem'){const p=Math.sin(t*5.2+k.no*2);egil=1;bas=p>.35?(p-.35)*.6:0;boyun=egil}
    k.egil=damp(k.egil,egil,6,d);
    k.bakBek-=d;if(k.bakBek<=0){k.bakBek=rast(.8,3);k.bakH=yur||Math.random()<.3?0:rast(-1.3,1.3)}
    k.bak=damp(k.bak,k.durum=='yem'||k.elde?0:k.bakH,9,d);
    const E=k.egil,o=k.otur,salin=yur?Math.sin(f*2)*gen:0,nefes=Math.sin(t*1.9+k.no)*.012;
    B[1].rotation.x=-.6*E+(k.v>1?-.25:0);B[1].position.y=.56+(yur?Math.abs(Math.cos(f))*.012*gen:0)-E*.04;
    // baş ileri geri: boyun öne giderken baş aynı düzlemde kalır
    const it_=salin*.17;
    B[2].rotation.x=-1.25*E+it_+nefes-(k.v>1?.35:0)+o*.18;
    B[3].rotation.x=-.9*E-it_*1.2-bas*.5+(k.v>1?.15:0)-o*.12;
    B[4].rotation.x=.75*E-bas+it_*.4+(k.v>1?.2:0);
    B[3].rotation.y=k.bak*.45;B[4].rotation.y=k.bak*.55;
    for(let i=0;i<2;i++){const b=B[5+i],s=yur?Math.sin(f+i*Math.PI):0;b.rotation.x=s*(k.v>1?.75:.42)*gen;b.position.y=.47+(yur?Math.max(0,Math.cos(f+i*Math.PI))*.045*gen:0);b.scale.y=1-o*.82}
    const uc=k.durum=='zipla'||k.durum=='in',kanat=uc?Math.sin(Math.PI*k.zt)*(.7+Math.sin(t*22)*.6):k.v>1.6?.25+Math.sin(t*18)*.2:0;
    B[7].rotation.z=-kanat*1.25;B[8].rotation.z=kanat*1.25;
    if(k.T){k.ac=clamp(k.ac+(k.acHedef?d/1.6:-d/1.2),0,1);
      const imza=k.ac>.6?-1:k.ac+k.sark*2;if(imza!==k.imza){k.imza=imza;kuyrukPoz(k,t)}}}

  /* ---------- çığlık ---------- */
  function ciglik(ses){
    if(typeof AC=='undefined'||!AC||typeof mg=='undefined'||typeof _sesIzni!='function')return false;
    const t0_=AC.currentTime+.02;if(!_sesIzni(t0_+2))return false;
    const cikis=AC.createGain(),bp=AC.createBiquadFilter(),bp2=AC.createBiquadFilter(),g2=AC.createGain();cikis.gain.value=ses;
    bp.type='bandpass';bp.frequency.value=1250;bp.Q.value=2.2;bp2.type='bandpass';bp2.frequency.value=2600;bp2.Q.value=4;g2.gain.value=.5;
    bp.connect(cikis);bp2.connect(g2).connect(cikis);cikis.connect(mg);
    if(typeof SES!='undefined'&&SES.air){const a=AC.createGain();a.gain.value=.3;cikis.connect(a).connect(SES.air)}
    // "mii-aav": yükselip inen genizden bağırış, iki üç kez
    const n=2+(Math.random()*2|0),taban=rast(560,640);let s=t0_,son=null;
    for(let i=0;i<n;i++){const o=AC.createOscillator(),g=AC.createGain(),tr=AC.createOscillator(),tg=AC.createGain(),sur=i==n-1?.62:.42;
      o.type='sawtooth';o.frequency.setValueAtTime(taban*.95,s);o.frequency.exponentialRampToValueAtTime(taban*1.75,s+sur*.22);o.frequency.exponentialRampToValueAtTime(taban*1.45,s+sur*.55);o.frequency.exponentialRampToValueAtTime(taban*.9,s+sur);
      tr.frequency.value=31;tg.gain.value=22;tr.connect(tg).connect(o.frequency);
      _zarf(g.gain,s,.05,sur*.45,sur*.5,1);o.connect(g);g.connect(bp);g.connect(bp2);o.start(s);tr.start(s);o.stop(s+sur+.05);tr.stop(s+sur+.05);son=o;s+=sur+.12}
    _temiz(son,cikis);TAVUS.ses++;return true}

  /* ---------- her kare ---------- */
  let son=null,sesBek=rast(8,20),uzakta=true,eskiT=null;
  function kare(t){
    const p0=performance.now(),d=son===null?.016:Math.min(.1,Math.max(0,t-son));son=t;
    const cx=cam.position.x,cz=cam.position.z,gece=geceMi(),T=S.t,atladi=eskiT!==null&&Math.abs(wrap((T-eskiT)*TAU2/24))>.07;eskiT=T;
    let enYak=1e9;insanlar();
    for(const k of TAVUS.kuslar){
      const m=Math.hypot(k.x-cx,k.z-cz);
      if(m>120){if(k.g.visible)k.g.visible=false;k.gizli=true;continue}
      // uzaktan dönüşte ve saat atlayınca yerine hemen konur
      if(k.gizli||atladi){k.gizli=false;if(gece)tuneğeKoy(k);else if(TUNEKTE(k)||k.durum=='tune')yereKoy(k)}
      k.g.visible=true;enYak=Math.min(enYak,Math.hypot(k.x-pl.x,k.z-pl.z));
      dusun(k,d,gece);
      if(k.durum!='tunek'&&k.durum!='zipla'&&k.durum!='in')k.y=zemin(k.x,k.z);
      k.g.position.set(k.x,k.y,k.z);k.g.rotation.y=k.ry;
      k.m.castShadow=m<22;
      // uzaktakinin duruşu seyrek yenilenir
      k.bek+=d;if(m<45||(TAVUS.kare+k.no)%4==0){poz(k,Math.min(k.bek,.1),t);k.bek=0}
      k.I.p.set(k.x,k.y+.7,k.z)}
    sesBek-=d;
    if(sesBek<=0){sesBek=3;const m=enYak;if(m<60&&!gece&&ciglik(.22*Math.pow(1-m/60,1.4)+.004))sesBek=rast(42,100)}
    TAVUS.ms+=performance.now()-p0;TAVUS.kare++}
  Object.assign(TAVUS,{serbest,havuzda,yemVer,yelpaze,ciglik,yolBul,tunekler});
  anim.push(kare);
  if(geceMi())for(const k of TAVUS.kuslar)tuneğeKoy(k);
  TAVUS.kurMs=+(performance.now()-t0).toFixed(1);
}
