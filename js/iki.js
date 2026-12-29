// İki tekerlekliler: yol bisikleti ve 250'lik naked motosiklet. Ön -Z yönünde, sağ taraf +X, ölçü metre.
'use strict';
/* ---------- çizim yardımcıları ---------- */
const v3=a=>new V3(a[0],a[1],a[2]);
function borucuk(l,a,b,r,c,r2=r,en=1){// iki nokta arası boru; en: yandan görünen derinlik çarpanı
  const A=v3(a),B=v3(b),d=B.clone().sub(A),h=d.length(),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize())),g=new THREE.CylinderGeometry(r2,r,h,14,1);if(en!=1)g.scale(1,1,en);
  put(l,g,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,c,e.x,e.y,e.z)}
const boru=(l,p,r,c,n=24,k=8)=>put(l,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v3),false,'centripetal'),n,r,k),0,0,0,c);
function kabuk(l,S,c,n=20,m=20){// kesitlerden örülen gövde; kesit: [z, orta y, yarım en, yarım boy, köşelik]
  const P=[],I=[],K=(i,a)=>{const t=i/n*(S.length-1),k=Math.min(S.length-2,Math.floor(t)),f=t-k,p=j=>S[clamp(j,0,S.length-1)][a]??1,p0=p(k-1),p1=p(k),p2=p(k+1),p3=p(k+2);return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f)},us=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  for(let i=-1;i<=n+1;i++){const q=clamp(i,0,n),u=i==q?1:0,z=K(q,0),y=K(q,1),w=Math.max(.001,K(q,2))*u,h=Math.max(.001,K(q,3))*u,e=K(q,4);for(let j=0;j<m;j++){const a=j/m*TAU;P.push(us(Math.cos(a),e)*w,y+us(Math.sin(a),e)*h,z)}}
  for(let i=0;i<n+2;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m,d=a+m,e=b+m;I.push(a,b,d,b,e,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();
  const s=S[0][0]<S[S.length-1][0]?1:-1;if(s<0){for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.setIndex(I);g.computeVertexNormals()}put(l,g,0,0,0,c)}
function levha(l,p,x,k,c,ry=0,rz=0){// yandan çizilen panel: [z, y] noktaları, x yerinde k kalınlıkta
  const s=new THREE.Shape();p.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));const g=new THREE.ExtrudeGeometry(s,{depth:k,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,steps:1});g.translate(0,0,-k/2);g.rotateY(Math.PI/2);const z=p.reduce((a,q)=>a+q[0],0)/p.length,y=p.reduce((a,q)=>a+q[1],0)/p.length;g.translate(0,-y,-z);put(l,g,x,y,z,c,0,ry,rz)}
function aero(l,S,c,n=24,m=16){// yassı kesitli karbon boru; nokta: [x, y, z, yarım en, yarım derinlik], c: renk ya da boy oranından renk
  const P=[],I=[],q=S.length-1,K=t=>{t*=q;const k=Math.min(q-1,Math.floor(t)),f=t-k,p=j=>S[clamp(j,0,q)];return S[0].map((_,a)=>{const p0=p(k-1)[a],p1=p(k)[a],p2=p(k+1)[a],p3=p(k+2)[a];return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f*f*f)})};
  for(let i=-2;i<=n+2;i++){const t=clamp(i/n,0,1),u=i<-1||i>n+1?0:i<0||i>n?.72:1,k=K(t),A=K(Math.max(0,t-.01)),B=K(Math.min(1,t+.01)),T=new V3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize(),N=new V3().crossVectors(T,AX).normalize(),e=i<0?-k[4]*(i<-1?.5:.35):i>n?k[4]*(i>n+1?.5:.35):0;
    for(let j=0;j<m;j++){const a=j/m*TAU,w=Math.cos(a)*k[3]*u,h=Math.sin(a)*k[4]*u;P.push(k[0]+w+T.x*e+N.x*h,k[1]+T.y*e+N.y*h,k[2]+T.z*e+N.z*h)}}
  for(let i=0;i<n+4;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();
  const o=put(l,g,0,0,0,typeof c=='function'?0:c);if(typeof c=='function'){const a=o.attributes.color;for(let i=0;i<a.count;i++){const q=C(c(clamp((Math.floor(i/6/m)-1.5)/n,0,1)));a.setXYZ(i,q.r,q.g,q.b)}}return o}
const torna=(l,p,x,y,z,c,n=40)=>put(l,new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(a[0],a[1])),n),x,y,z,c,0,0,-Math.PI/2);// tekerlek kesiti: [yarıçap, x]
const PARLAK=new THREE.MeshPhongMaterial({vertexColors:true,specular:0x5a5f66,shininess:60,side:THREE.DoubleSide}),pMesh=(l,m=PARLAK)=>{const o=new THREE.Mesh(merge(l),m);o.castShadow=o.receiveShadow=true;return o};
/* ---------- gidon: eğik mille döner ---------- */
function dumenKur(g,p,a){// dönen parçalar aracın kendi ölçüleriyle içteki gruba eklenir
  const dis=new THREE.Group(),dn=new THREE.Group(),ic=new THREE.Group(),P=v3(p);dis.position.copy(P);dis.rotation.x=a;ic.rotation.x=-a;ic.position.copy(P).negate().applyAxisAngle(AX,-a);dis.add(dn);dn.add(ic);g.add(dis);g.dumen=dn;g.mil={p:P,a:new V3(0,Math.cos(a),Math.sin(a))};return ic}
const elYer=(s0,s,st)=>new V3(s*s0.tut[0],s0.tut[1],s0.tut[2]).sub(s0.mil.p).applyAxisAngle(s0.mil.a,st).add(s0.mil.p);// gidon dönünce tutma yeri
function tekTak(g,ust,l,R,z,on){const m=pMesh(l),h=new THREE.Group();h.add(m);h.w=m;h.R=R;h.onde=on;h.position.set(0,R,z);g.wh.push(h);ust.add(h);return h}
/* ---------- modern yol bisikleti ---------- */
function yolBisikleti(g){
  const F=0xa8121b,F2=0xeceded,K=0x141518,G=0x26282c,AL=0xb4babf,R=.339,ZA=.415,ZO=-.605,l=[],on=[];g.wh=[];g.kind='bisiklet';
  // kadro: rüzgâr kesen yassı borular, alçaktan bağlanan arka maşa, sele borusu tekerleğe yakın
  aero(l,[[0,.742,-.429,.024,.030],[0,.80,-.411,.021,.032],[0,.888,-.384,.022,.028]],F,12,20);
  aero(l,[[0,.785,-.412,.018,.034],[0,.705,-.362,.025,.042],[0,.47,-.180,.028,.044],[0,.288,-.030,.031,.040]],t=>t>.30&&t<.55||t>.575&&t<.60?F2:F,40,20);
  aero(l,[[0,.850,-.392,.018,.032],[0,.846,-.25,.019,.024],[0,.822,-.03,.016,.019],[0,.803,.128,.013,.020]],F,24);
  aero(l,[[0,.268,-.020,.026,.030],[0,.42,.028,.017,.030],[0,.62,.083,.014,.032],[0,.826,.138,.015,.025]],t=>t>.80&&t<.84?F2:F,30);
  put(l,gCyl24,0,.28,-.02,K,0,0,Math.PI/2,.027,.082,.027);aero(l,[[0,.265,-.055,.030,.026],[0,.262,-.01,.032,.028],[0,.272,.045,.030,.018]],F,10);
  for(const s of[-1,1]){aero(l,[[s*.022,.272,.012,.010,.018],[s*.040,.288,.13,.008,.016],[s*.060,.322,.33,.007,.011],[s*.062,R,ZA,.007,.012]],F,20,12);aero(l,[[s*.006,.655,.092,.007,.014],[s*.034,.590,.165,.006,.010],[s*.056,.44,.315,.005,.009],[s*.062,R,ZA-.002,.006,.011]],F,20,12);cy(l,.012,.010,s*.069,R,ZA,K,0,0,Math.PI/2)}
  aero(l,[[0,.805,.132,.0115,.021],[0,.955,.176,.0105,.019]],K,8);put(l,gCyl24,0,.829,.139,K,.285,0,0,.017,.010,.027);
  // sele: kısa burun, geniş arka, ortası oluklu
  for(const s of[-1,1])boru(l,[[s*.016,.974,.075],[s*.022,.960,.15],[s*.030,.972,.265]],.0035,AL,12,6);bx(l,.052,.014,.040,0,.958,.177,K,.05);
  kabuk(l,[[.030,.984,.015,.011],[.085,.989,.020,.017],[.155,.991,.035,.019,.9],[.225,.995,.069,.019,.85],[.288,1.002,.066,.013,.9]],0x1b1c1f,24,20);kabuk(l,[[.075,1.004,.004,.0035],[.15,1.0075,.009,.0042],[.265,1.0115,.007,.0030]],0x050506,10,10);
  put(l,gCyl24,0,.915,.192,0x7d1016,-.3,0,0,.011,.032,.011);
  // matara ve kafesi
  {const u=t=>[0,lerp(.392,.625,t),lerp(-.068,-.251,t)],w=(t,r)=>[...u(t),r,r];aero(l,[w(0,.033),w(.05,.0365),w(.62,.0365),w(.72,.031),w(.80,.034),w(.86,.030)],t=>t<.70?0xe4e6e6:F,24,20);borucuk(l,u(.86),u(.95),.013,K,.010);
    for(const t of[.12,.60])put(l,new THREE.TorusGeometry(.0385,.0032,6,24),...u(t),K,-.905+Math.PI/2);boru(l,[[0,.374,-.088],[0,.44,-.150],[0,.535,-.224]],.006,K,10,6)}
  // aktarma: zincir dişlilerin çevresinden dolanır, arka vites iki makaralı
  const yay=(c,r,a,b,x,n)=>[...Array(n+1)].map((_,i)=>{const t=lerp(a,b,i/n);return[x,c[0]+Math.cos(t)*r,c[1]+Math.sin(t)*r,.0032,.0042]}),J1=[R-.070,ZA+.020],J2=[R-.130,ZA-.010];
  aero(l,[...yay([.28,-.02],.096,Math.PI,TAU,.047,14),...yay([R,ZA],.040,.05,2.3,.055,8),...yay(J1,.017,-.9,-2.3,.055,4),...yay(J2,.017,1.0,2.9,.055,5),[.050,.216,.18,.0032,.0042],[.047,.184,-.018,.0032,.0042]],t=>0x6a7075,150,8);
  for(let i=0;i<11;i++){const r=.056-i*.0034;torna(l,[[r-.010,.036+i*.0030],[r,.0364+i*.0030],[r,.0376+i*.0030],[r-.010,.038+i*.0030]],0,R,ZA,i%2?0x8d9398:0xb1b6ba,28)}
  borucuk(l,[.064,R-.004,ZA+.004],[.067,R-.030,ZA+.022],.010,K,.012,1.2);aero(l,[[.069,R-.028,ZA+.020,.010,.014],[.070,R-.050,ZA+.030,.012,.015],[.062,J1[0],J1[1],.009,.013]],0x202226,12,12);
  for(const x of[.047,.063])aero(l,[[x,J1[0]+.004,J1[1]+.002,.0016,.013],[x,(J1[0]+J2[0])/2,(J1[1]+J2[1])/2-.002,.0016,.007],[x,J2[0]-.004,J2[1]-.002,.0016,.013]],x>.05?0x33363b:K,12,10);for(const J of[J1,J2])torna(l,[[.004,.050],[.0145,.052],[.0145,.058],[.004,.060]],0,...J,G,18);
  aero(l,[[.030,.415,.030,.006,.012],[.052,.396,.012,.004,.020],[.054,.384,.020,.003,.014]],K,10,10);
  g.add(pMesh(l));
  {const q=[];for(const[r,x,c,n]of[[.092,.046,0x2e3136,46],[.068,.039,0x3a3d42,34]]){torna(q,[[r-.017,x-.0018],[r,x-.0012],[r,x+.0012],[r-.017,x+.0018],[r-.017,x-.0018]],0,0,0,c,56);for(let i=0;i<n;i++){const a=i*TAU/n;bx(q,.0022,.0065,.0055,x,Math.cos(a)*(r+.002),Math.sin(a)*(r+.002),c,a)}}
    for(const a of[.35,1.25,3.49,4.39])aero(q,[[.050,0,0,.006,.016],[.049,Math.cos(a)*.045,Math.sin(a)*.045,.005,.011],[.047,Math.cos(a)*.082,Math.sin(a)*.082,.004,.009]],K,8,10);put(q,gCyl24,.054,0,0,K,0,0,Math.PI/2,.024,.016,.024);put(q,gCyl24,.071,0,0,AL,0,0,Math.PI/2,.010,.003,.010);
    for(const s of[-1,1]){const y=s*-.170;aero(q,[[s*.060,0,0,.009,.018],[s*.064,y*.5,0,.008,.013],[s*.070,y,0,.008,.013]],K,14,14);cy(q,.006,.04,s*.090,y,0,AL,0,0,Math.PI/2)}g.crank=pivot(q,0,.28,-.02);g.add(g.crank);
    g.ped=[-1,1].map(()=>{const p=[];bx(p,.062,.014,.052,0,0,0,G);bx(p,.050,.010,.024,0,0,-.036,K);const m=mesh(p);g.add(m);return m})}
  // ön takım: maşa, tek parça boğaz ve gidon, fren kolları, yol bilgisayarı; kablolar kadronun içinde
  const ic=dumenKur(g,[0,.89,-.383],.297);aero(on,[[0,.752,-.426,.023,.030],[0,.728,-.440,.032,.034],[0,.706,-.452,.026,.026]],F,10,18);
  for(const s of[-1,1]){aero(on,[[s*.018,.730,-.440,.016,.028],[s*.041,.672,-.466,.012,.025],[s*.050,.54,-.513,.0085,.023],[s*.053,.40,-.572,.0075,.017],[s*.053,R,ZO,.0075,.013]],t=>t>.62?K:t>.585?F2:F,30,14);cy(on,.012,.010,s*.060,R,ZO,K,0,0,Math.PI/2)}
  aero(on,[[0,.888,-.384,.021,.028],[0,.918,-.375,.019,.025]],K,6,18);aero(on,[[0,.922,-.368,.018,.016],[0,.930,-.42,.018,.015],[0,.938,-.476,.026,.012]],K,12,16);
  for(const s of[-1,1]){boru(on,[[0,.938,-.474],[s*.10,.940,-.476],[s*.172,.940,-.484],[s*.203,.938,-.520],[s*.209,.930,-.568],[s*.212,.885,-.606],[s*.215,.838,-.592],[s*.217,.812,-.548],[s*.218,.808,-.478]],.0145,K,48,10);
    aero(on,[[s*.206,.944,-.530,.015,.014],[s*.207,.955,-.585,.0165,.019],[s*.206,.975,-.622,.0165,.021],[s*.206,.992,-.636,.013,.017]],0x1e2024,14,14);aero(on,[[s*.208,.955,-.628,.006,.009],[s*.211,.905,-.650,.005,.008],[s*.217,.848,-.640,.007,.006]],0x3a3d42,12,10)}
  bx(on,.012,.010,.07,0,.945,-.515,K);bx(on,.052,.014,.082,0,.955,-.572,0x0d0e10,.16);ic.add(pMesh(on));
  g.gos=gosMesh(.046,.066,0,.9632,-.5733,-Math.PI/2+.16,1);ic.add(g.gos);
  // karbon jantlı ince tekerlekler
  const tek=(on_)=>{const q=[];put(q,new THREE.TorusGeometry(.3255,.0137,10,56),0,0,0,0x1a1b1d,0,Math.PI/2);torna(q,[[.3185,-.0125],[.306,-.0138],[.290,-.0130],[.272,-.006],[.270,0],[.272,.006],[.290,.0130],[.306,.0138],[.3185,.0125]],0,0,0,0x202226,56);for(const s of[-1,1])for(let i=0;i<6;i++){const a=i*TAU/6;put(q,new THREE.TorusGeometry(.2965,.0016,4,6,.42),s*.0136,0,0,0xd9dcdc,a,Math.PI/2)}
    for(let i=0;i<20;i++){const a=i*TAU/20,b=a+(i%4<2?.42:-.42),s=i%2?1:-1;borucuk(q,[s*.026,Math.cos(b)*.018,Math.sin(b)*.018],[0,Math.cos(a)*.272,Math.sin(a)*.272],.0011,0xc3c8cc,.0011)}
    put(q,gCyl24,0,0,0,K,0,0,Math.PI/2,.015,.074,.015);for(const s of[-1,1])put(q,gCyl24,s*.027,0,0,K,0,0,Math.PI/2,.022,.006,.022);put(q,new THREE.TorusGeometry(.068,.009,2,36),-.041,0,0,0x9aa1a6,0,Math.PI/2);for(let i=0;i<5;i++){const a=i*TAU/5;bx(q,.003,.060,.010,-.041,Math.cos(a)*.035,Math.sin(a)*.035,G,a)}return q};
  tekTak(g,g,tek(),R,ZA);tekTak(g,ic,tek(),R,ZO,1);
  return Object.assign(g,{iki:1,poz:'bisiklet',seat:[0,0,.17],eye:1.55,goz:[0,1.56,-.18],egim:-.27,rig:{y:1.055,z:.215,mil:g.mil,tut:[.207,.960,-.585]},L:1.70,Wd:.46,vmax:15.5,off:6.5,acc:2.4,wb:1.02,yat:.62,name:'Yol bisikleti',cam:[4.2,1.9],eng:0})}
/* ---------- 250'lik naked motosiklet ---------- */
function motosiklet(O,tip,renk){
  const g=new THREE.Group(),l=[],on=[],F=[],S=[],C=(RENK[renk??O.rk]||RENK[0])[1],K=0x17181b,G=0x2b2d32,M=0x6f757b,AL=0xaab0b5,RO=.296,RA=.306,ZO=-.722,ZA=.640;g.wh=[];g.kind='araba';
  // kafes şasi
  for(const s of[-1,1]){const b=(a,c,r=.0135)=>borucuk(l,[s*a[0],a[1],a[2]],[s*c[0],c[1],c[2]],r,C);b([.035,.90,-.350],[.135,.735,-.02]);b([.135,.735,-.02],[.125,.60,.17]);b([.035,.755,-.42],[.140,.545,-.13]);b([.140,.545,-.13],[.125,.44,.15]);b([.085,.818,-.185],[.092,.645,-.27],.010);b([.092,.645,-.27],[.135,.735,-.02],.010);b([.135,.735,-.02],[.140,.545,-.13],.010);b([.140,.545,-.13],[.125,.60,.17],.010);b([.125,.60,.17],[.125,.44,.15],.016);
    b([.125,.66,.10],[.080,.835,.62],.010);b([.125,.55,.17],[.080,.80,.56],.009)}
  borucuk(l,[0,.735,-.460],[0,.945,-.364],.030,C,.030);
  // motor: karter, eğik silindir, soğutma kanatları, debriyaj kapağı
  kabuk(l,[[-.235,.385,.085,.085,.6],[-.16,.375,.125,.115,.6],[-.02,.375,.140,.120,.6],[.12,.395,.125,.105,.6],[.185,.41,.095,.075,.6]],0x3a3d42,16,24);
  for(let i=0;i<6;i++)bx(l,.205-.004*i,.012,.185,0,.500+i*.027,-.150-i*.011,i%2?0x33363b:0x4a4e54,.38);bx(l,.17,.17,.15,0,.565,-.178,0x2a2c30,.38);kabuk(l,[[-.32,.672,.09,.035,.6],[-.24,.690,.105,.055,.6],[-.13,.655,.09,.035,.6]],0x3f4247,10,16);
  for(const s of[-1,1]){put(l,gCyl24,s*.142,.365,s>0?-.055:-.075,M,0,0,Math.PI/2,s>0?.088:.075,.028,s>0?.088:.075);put(l,gCyl24,s*.157,.365,s>0?-.055:-.075,G,0,0,Math.PI/2,.055,.012,.055)}put(l,gCyl24,-.135,.405,.115,G,0,0,Math.PI/2,.052,.030,.052);
  // radyatör, alt koruma, egzoz
  bx(l,.27,.185,.032,0,.625,-.395,0x1f2125,-.18);for(let i=0;i<7;i++)bx(l,.245,.004,.036,0,.555+i*.024,-.408+i*.0045,0x51565b,-.18);
  for(const s of[-1,1])levha(l,[[-.33,.345],[-.21,.31],[.13,.275],[.10,.225],[-.22,.215],[-.31,.27]],s*.115,.010,K,0,s*-.10);bx(l,.21,.012,.36,0,.215,-.07,K,.02);
  boru(l,[[.03,.61,-.262],[.055,.555,-.345],[.075,.40,-.345],[.085,.275,-.27],[.10,.235,-.06],[.125,.245,.13],[.150,.285,.225]],.0195,0x8d8174,40,12);
  borucuk(l,[.152,.282,.215],[.186,.395,.485],.047,0x3b3e43,.052,1.15);borucuk(l,[.186,.395,.485],[.190,.408,.515],.052,K,.036,1.15);borucuk(l,[.190,.408,.515],[.191,.411,.523],.022,0x070708,.022);
  // depo ve üstündeki plaka
  kabuk(l,[[-.375,.865,.055,.040,.9],[-.30,.885,.125,.085,.85],[-.18,.890,.152,.105,.85],[-.05,.865,.135,.100,.9],[.045,.825,.090,.065,.95],[.085,.805,.055,.030,1]],K,24,28);put(l,gCyl24,0,.995,-.215,AL,-.06,0,0,.036,.010,.036);
  for(const s of[-1,1]){// yan paneller
    levha(l,[[-.515,.715],[-.440,.835],[-.300,.915],[-.085,.850],[-.135,.775],[-.300,.700],[-.360,.590],[-.440,.610]],s*.168,.014,C,s*.10,s*-.12);levha(l,[[-.475,.700],[-.420,.790],[-.300,.845],[-.185,.815],[-.300,.735],[-.375,.625]],s*.181,.010,K,s*.10,s*-.12);
    levha(l,[[.10,.785],[.34,.835],[.30,.745],[.13,.655]],s*.112,.012,K,s*-.05);
    // kuyruk
    levha(l,[[.28,.835],[.50,.895],[.79,.945],[.80,.915],[.60,.845],[.36,.775]],s*.098,.014,C,s*.10,s*-.10);
    borucuk(l,[s*.12,.375,.215],[s*.235,.370,.215],.0125,AL);bx(l,.012,.095,.035,s*.125,.42,.215,G);borucuk(l,[s*.12,.60,.40],[s*.150,.465,.455],.008,G);borucuk(l,[s*.145,.468,.455],[s*.235,.468,.455],.011,AL);
    // salıncak
    borucuk(l,[s*.095,.425,.135],[s*.105,RA+.004,ZA],.022,G,.017,1.7);cy(l,.018,.022,s*.118,RA,ZA,AL,0,0,Math.PI/2)}
  borucuk(l,[0,.41,.20],[0,.385,.30],.045,G,.040);borucuk(l,[.03,.44,.24],[.03,.70,.17],.022,K,.022);for(let i=0;i<7;i++)put(l,new THREE.TorusGeometry(.033,.0055,6,16),.03,.48+i*.028,.229-i*.0075,0xe9e9e4,Math.PI/2-.26);
  // zincir ve dişlisi (solda)
  for(const y of[.075,-.075])borucuk(l,[-.112,.405+y*.45,.115],[-.112,RA+y,ZA],.006,0x7e858a);
  // iki parçalı sele
  kabuk(l,[[.045,.812,.050,.022,.8],[.12,.805,.105,.026,.75],[.24,.812,.145,.028,.7],[.345,.835,.130,.034,.75],[.385,.858,.105,.030,.8]],0x1d1e21,18,20);kabuk(l,[[.375,.880,.100,.020,.8],[.45,.905,.112,.024,.75],[.60,.930,.098,.024,.75],[.72,.950,.062,.016,.8]],0x1d1e21,14,20);
  // arka çamurluk, plaka yeri, sinyaller, stop
  borucuk(l,[0,.865,.70],[0,.615,.865],.018,K,.013,.5);bx(l,.155,.115,.008,0,.590,.883,K,-.28);for(const s of[-1,1]){borucuk(l,[0,.72,.80],[s*.115,.715,.815],.006,K);bx(l,.045,.018,.030,s*.130,.715,.815,0xd9821e)}bx(S,.105,.018,.020,0,.934,.795,0xd8261c);bx(S,.050,.026,.016,0,.910,.790,0xd8261c);
  g.add(pMesh(l));g.add(new THREE.Mesh(merge(S),g.sm=TR_STOP.clone()));
  // yan ayak: park edince açılır
  {const q=[];borucuk(q,[0,0,0],[-.165,-.262,.035],.012,G,.010);bx(q,.055,.010,.05,-.170,-.265,.035,G);g.ayakl=pivot(q,-.105,.305,.10);g.add(g.ayakl)}
  /* ön takım */
  const ic=dumenKur(g,[0,.945,-.364],.428);
  for(const s of[-1,1]){const x=s*.098;borucuk(on,[x,1.000,-.400],[x,.555,-.603],.0275,0x202227,.0275);borucuk(on,[x,.565,-.598],[x,RO+.01,-.712],.0205,0xa8823c,.0205);bx(on,.050,.085,.060,x,RO+.005,ZO+.006,G,.40);
    // gidon ucu, manetler, ayna
    boru(on,[[s*.02,1.040,-.385],[s*.12,1.045,-.385],[s*.19,1.078,-.372],[s*.27,1.085,-.350],[s*.375,1.080,-.322]],.0115,0x1c1d21,24,10);borucuk(on,[s*.275,1.085,-.349],[s*.392,1.079,-.318],.0170,0x0e0f11);cy(on,.018,.014,s*.398,1.079,-.316,AL,0,s*.26,Math.PI/2);bx(on,.050,.042,.045,s*.240,1.088,-.362,G);
    boru(on,[[s*.235,1.082,-.385],[s*.30,1.078,-.405],[s*.385,1.068,-.385]],.0055,0x9da3a8,14,7);boru(on,[[s*.215,1.10,-.362],[s*.235,1.19,-.372],[s*.295,1.245,-.385]],.0055,K,14,6);kabukAyna(on,s)}
  cy(on,.026,.05,.205,1.118,-.395,0x3a3d42);
  bx(on,.250,.030,.075,0,1.005,-.402,G,.43);bx(on,.250,.034,.085,0,.805,-.490,G,.43);
  // far başlığı: köşeli maske, iki dik ışık çizgisi
  kabuk(on,[[-.480,.875,.085,.060,.6],[-.530,.885,.118,.108,.6],[-.590,.875,.108,.112,.55],[-.635,.858,.075,.085,.55],[-.650,.850,.045,.055,.6]],K,16,24);
  for(const s of[-1,1]){levha(on,[[-.655,.875],[-.560,.985],[-.500,.965],[-.545,.835],[-.625,.770]],s*.108,.010,C,s*-.38,s*-.10);bx(F,.017,.120,.012,s*.060,.872,-.640,0xf4f7fb,.30,s*.35,s*-.32)}bx(F,.052,.050,.012,0,.838,-.652,0xf4f7fb,.18);
  bx(on,.170,.105,.016,0,1.075,-.470,0x0d0e10,-.62);
  // ön çamurluk
  {const c=new THREE.CylinderGeometry(RO+.030,RO+.030,.125,22,1,true,-.35,1.75);put(on,c,0,RO,ZO,K,0,0,Math.PI/2);for(const s of[-1,1])borucuk(on,[s*.064,RO+.31,ZO+.10],[s*.085,RO+.10,ZO+.055],.008,K)}
  ic.add(pMesh(on));g.fm=new THREE.MeshLambertMaterial({vertexColors:true,emissive:O.farC||0xf3f7ff,emissiveIntensity:0});ic.add(new THREE.Mesh(merge(F),g.fm));g.gos=gosMesh(.150,.086,0,1.0835,-.4600,-.62);ic.add(g.gos);
  // tekerlekler: yuvarlak sırtlı lastik, renkli jant, delikli disk
  const tek=(R,w,arka)=>{const q=[],J=.214,p=[];for(let i=0;i<=12;i++){const a=(i/12-.5)*Math.PI*1.06;p.push([lerp(J+.004,R,Math.pow(Math.max(0,Math.cos(a*.94)),.62)),Math.sin(a)*w/2])}torna(q,p,0,0,0,0x18191b,44);torna(q,[[J+.006,-w*.40],[J-.012,-w*.40],[J-.022,-w*.18],[J-.022,w*.18],[J-.012,w*.40],[J+.006,w*.40]],0,0,0,C,44);
    for(let i=0;i<5;i++)for(const k of[-.17,.17]){const a=i*TAU/5;borucuk(q,[0,Math.cos(a)*.035,Math.sin(a)*.035],[0,Math.cos(a+k)*(J-.018),Math.sin(a+k)*(J-.018)],.013,C,.010,1.2)}put(q,gCyl24,0,0,0,G,0,0,Math.PI/2,.042,w*.95,.042);
    const D=arka?.112:.150,x=arka?w*.52:-w*.62;put(q,new THREE.RingGeometry(D*.70,D,40),x,0,0,0xa9afb4,0,Math.PI/2);for(let i=0;i<6;i++){const a=i*TAU/6;bx(q,.005,D*.62,.013,x,Math.cos(a)*D*.42,Math.sin(a)*D*.42,G,a)}if(arka)put(q,gCyl24,-.112,0,0,0x565b60,0,0,Math.PI/2,.078,.006,.078);return q};
  tekTak(g,g,tek(RA,.150,1),RA,ZA);tekTak(g,ic,tek(RO,.112,0),RO,ZO,1);{const q=[];bx(q,.045,.105,.055,-.082,RO+.095,ZO+.105,0x33363b,-.75);ic.add(pMesh(q))}
  // plaka
  {const c=document.createElement('canvas');c.width=256;c.height=180;const x=c.getContext('2d');x.fillStyle='#f6f6f2';x.fillRect(0,0,256,180);x.fillStyle='#1c4f9c';x.fillRect(0,0,34,180);x.strokeStyle='#15161a';x.lineWidth=6;x.strokeRect(3,3,250,174);x.fillStyle='#15161a';x.textAlign='center';x.font='800 84px "Barlow Condensed",sans-serif';x.fillText('58 YK',144,82);x.fillText('250',144,162);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(.15,.105),new THREE.MeshLambertMaterial({map:t}));m.position.set(0,.590,.8885);m.rotation.x=-.28;g.add(m)}
  return Object.assign(g,{iki:1,poz:'motosiklet',tip,renk:renk??O.rk,seat:[0,0,.12],eye:1.60,goz:[0,1.52,-.01],egim:-.13,rig:{y:.905,z:.175,mil:g.mil,tut:[.335,1.083,-.334],ayk:[.185,.385,.265]},kolt:[null,{x:0,y:1.000,z:.50,rec:.16,fx:.12,ax:.185,fy:.482,fz:.495,goz:1.74}],
    L:2.0,Wd:.72,wb:ZA-ZO,yat:.88,name:O.ad,ek:O.ek+' bin',cam:[5.0,2.0],eng:1,vmax:O.hiz/3.6,farR:0xeef3ff,off:13,acc:3,motor:1,mot:O.mot})}
function kabukAyna(l,s){const q=[];kabuk(q,[[-.012,0,.058,.034,.75],[.004,0,.066,.040,.75],[.012,0,.062,.037,.75]],0x17181b,6,20);put(q,gBox,0,0,.0155,0x9fb3c2,0,0,0,.108,.060,.003);for(const o of q){o.applyMatrix4(new THREE.Matrix4().compose(new V3(s*.315,1.265,-.385),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.06,s*-.18,s*.12)),new V3(1,1,1)));l.push(o)}}
// ustadan çıkan motosiklet: uzun susturucu, küçük ön cam
function modMotor(c){const l=[];borucuk(l,[.150,.300,.255],[.215,.560,.660],.050,0xb9bec3,.056,1.1);borucuk(l,[.215,.560,.660],[.221,.584,.697],.056,0x17181b,.040,1.1);bx(l,.30,.020,.20,0,.205,-.05,(RENK[c.renk]||RENK[0])[1]);c.modG=pMesh(l);c.g.add(c.modG)}
/* ---------- gösterge: yalnız sürdüğün aracınki yanar ---------- */
const GOS={t:null,m:null,x:null,at:-9,so:''};
function gosMesh(w,h,x,y,z,rx,dik){// dik: bisikletin küçük bilgisayarı
  if(!GOS.t){const c=document.createElement('canvas');c.width=512;c.height=256;GOS.x=c.getContext('2d');GOS.t=new THREE.CanvasTexture(c);GOS.t.colorSpace=THREE.SRGBColorSpace;GOS.t.generateMipmaps=false;GOS.t.minFilter=THREE.LinearFilter;GOS.m=new THREE.MeshBasicMaterial({map:GOS.t})}
  const g=new THREE.PlaneGeometry(w,h);if(dik){const u=g.attributes.uv;for(let i=0;i<4;i++)u.setX(i,.3125+u.getX(i)*.375)}const m=new THREE.Mesh(g,GOS.m);m.position.set(x,y,z);m.rotation.x=rx;m.visible=false;return m}
function gosTick(c){// saniyede on kez, yalnız yazı değişince çizilir
  if(!c||!c.gos||T0-GOS.at<.1&&T0>=GOS.at)return;GOS.at=T0;const x=GOS.x,V=Math.round(Math.abs(c.v)*3.6),kes=c.mot?c.mot.kes:1,dv=c.mot?clamp((c.dev||850)/kes,0,1.05):0,n=Math.round(dv*24),vt=c.mot?c.ev?'E':c.v<-.3?'R':Math.abs(c.v)<.3?'N':String((c.vit||0)+1):'',so=[V,n,vt,c.kind].join();if(so==GOS.so)return;GOS.so=so;
  x.fillStyle='#0a0d11';x.fillRect(0,0,512,256);x.textAlign='center';x.fillStyle='#f3f6f8';x.font='700 132px "Barlow Condensed",sans-serif';x.fillText(V,256,176);x.font='600 34px "Barlow Condensed",sans-serif';x.fillStyle='#8fa0ad';x.fillText('km/sa',256,220);
  if(c.mot){for(let i=0;i<24;i++){x.fillStyle=i<n?i>20?'#ff4a35':i>16?'#ffb13b':'#58d2ff':'#1d252d';x.fillRect(22+i*19.7,22,15,34)}x.fillStyle='#ffb13b';x.font='700 92px "Barlow Condensed",sans-serif';x.fillText(vt,432,170);x.fillStyle='#8fa0ad';x.font='600 30px "Barlow Condensed",sans-serif';x.fillText('vites',432,214);x.fillText('d/dk',84,214);x.fillStyle='#dfe6eb';x.font='600 54px "Barlow Condensed",sans-serif';x.fillText(Math.round((c.dev||850)/100)*100,84,166)}
  GOS.t.needsUpdate=true}
