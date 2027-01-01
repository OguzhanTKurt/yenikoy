// Evler: duvar ve çatı gölgelendirmesi, yakında beliren gerçek ayrıntılar (pencere, kapı, balkon, oluk), köydeki müştemilat ve bahçe duvarları.
'use strict';
/* ---------- yakındaki ayrıntılar: her tür tek çizimde, oyuncunun çevresindeki kareler doldurulur ---------- */
// telefonda matris saklanmaz: yer, açı, ölçek, eğim ve renk kodu; matris çizilecekken kurulur
const YAK=[],yakP=()=>akar()?9:19,yakK=(i,j)=>(i+5000)*10000+(j+5000);// parça başına 16 matris + 3 renk
function yakin(geo,mat,uz,golge=true){const y={geo,mat,uz,B:new Map(),n:0,golge,I:null};YAK.push(y);
  y.ekle=(x,yy,z,r,s,c,e=0)=>{const YP=yakP(),k=yakK(Math.floor(x/80),Math.floor(z/80));let q=y.B.get(k);if(!q)y.B.set(k,q={a:new Float32Array(YP*2),n:0});if(q.n+YP>q.a.length){const b=new Float32Array(q.a.length*2);b.set(q.a);q.a=b}
    const a=q.a,o=q.n;q.n=o+YP;if(YP==9){a[o]=x;a[o+1]=yy;a[o+2]=z;a[o+3]=r;a[o+4]=s[0];a[o+5]=s[1];a[o+6]=s[2];a[o+7]=e;a[o+8]=c===undefined?-1:cA.set(c).getHex();return}
    const C2=Math.cos(r),S2=Math.sin(r),ce=Math.cos(e),se=Math.sin(e);a[o]=C2*ce*s[0];a[o+1]=se*s[0];a[o+2]=-S2*ce*s[0];a[o+3]=0;a[o+4]=-C2*se*s[1];a[o+5]=ce*s[1];a[o+6]=S2*se*s[1];a[o+7]=0;a[o+8]=S2*s[2];a[o+9]=0;a[o+10]=C2*s[2];a[o+11]=0;a[o+12]=x;a[o+13]=yy;a[o+14]=z;a[o+15]=1;
    if(c===undefined){a[o+16]=a[o+17]=a[o+18]=1}else{cA.set(c);a[o+16]=cA.r;a[o+17]=cA.g;a[o+18]=cA.b}};return y}
function yakMat(M,mi,K2,ci,q,o){const r=q[o+3],e=q[o+7],c=Math.cos(r),s=Math.sin(r),ce=Math.cos(e),se=Math.sin(e),x=q[o+4],y=q[o+5],z=q[o+6],h=q[o+8];
  M[mi]=c*ce*x;M[mi+1]=se*x;M[mi+2]=-s*ce*x;M[mi+4]=-c*se*y;M[mi+5]=ce*y;M[mi+6]=s*se*y;M[mi+8]=s*z;M[mi+9]=0;M[mi+10]=c*z;M[mi+3]=M[mi+7]=M[mi+11]=0;M[mi+12]=q[o];M[mi+13]=q[o+1];M[mi+14]=q[o+2];M[mi+15]=1;
  if(h<0)K2[ci]=K2[ci+1]=K2[ci+2]=1;else{cA.setHex(h);K2[ci]=cA.r;K2[ci+1]=cA.g;K2[ci+2]=cA.b}}
function yakKur(){const YP=yakP();for(const y of YAK){let m=0;const R=Math.ceil(y.uz*2/80),L=[];for(const[k,q]of y.B){const a=q.a?q.n==q.a.length?q.a:q.a.slice(0,q.n):q;y.B.set(k,a);L.push([Math.floor(k/10000)-5000,k%10000-5000,a.length/YP])}
  let i0=1e9,j0=1e9,i1=-1e9,j1=-1e9;for(const[i,j]of L){i0=Math.min(i0,i);i1=Math.max(i1,i);j0=Math.min(j0,j);j1=Math.max(j1,j)}
  if(L.length){const w=i1-i0+2,h=j1-j0+2,T=new Int32Array(w*h);for(const[i,j,n]of L)T[(j-j0+1)*w+i-i0+1]=n;for(let b=1;b<h;b++)for(let a=1;a<w;a++)T[b*w+a]+=T[b*w+a-1]+T[(b-1)*w+a]-T[(b-1)*w+a-1];const c=(a,b)=>T[clamp(b,0,h-1)*w+clamp(a,0,w-1)];for(const[i,j]of L){const a=i-i0+1,b=j-j0+1;m=Math.max(m,c(a+R,b+R)-c(a-R-1,b+R)-c(a+R,b-R-1)+c(a-R-1,b-R-1))}}// en kalabalık yerde kaç parça gerekir
  y.cap=Math.min(m+4,9000);const I=y.I=new THREE.InstancedMesh(y.geo,y.mat,y.cap);I.frustumCulled=false;I.castShadow=y.golge;I.receiveShadow=true;I.setColorAt(0,cA.set(0xffffff));I.count=0;scene.add(I);dondur(I)}}
const HS_=[],halkaSira=R=>HS_[R]||(HS_[R]=[...Array((2*R+1)**2)].map((_,i)=>[i%(2*R+1)-R,(i/(2*R+1)|0)-R]).sort((a,b)=>a[0]**2+a[1]**2-b[0]**2-b[1]**2));// yakından uzağa: tavan dolarsa en uzaktakiler eksilsin
function updYak(x,z){const YP=yakP(),dar=YP==9,ox=dar?0:12,oz=dar?2:14,k=Math.min(U.uzak||1,2),ci=Math.floor(x/80),cj=Math.floor(z/80);for(let yi=0;yi<YAK.length;yi++){const y=YAK[yi];if(!y.I)continue;const uz=y.uz*k,u2=uz*uz,R=Math.ceil(uz/80),M=y.I.instanceMatrix.array,K2=y.I.instanceColor.array,hs=halkaSira(R),cap=y.cap,B=y.B;let n=0;
  for(let hi=0,hL=hs.length;hi<hL;hi++){const ab=hs[hi],q=B.get(yakK(ci+ab[0],cj+ab[1]));if(!q)continue;for(let o=0,L=q.length;o<L;o+=YP){if(n>=cap)break;const dx=q[o+ox]-x,dz=q[o+oz]-z;if(dx*dx+dz*dz>u2)continue;const mi=n*16,ci2=n*3;if(dar)yakMat(M,mi,K2,ci2,q,o);else{for(let i=0;i<16;i++)M[mi+i]=q[o+i];K2[ci2]=q[o+16];K2[ci2+1]=q[o+17];K2[ci2+2]=q[o+18]}n++}if(n>=cap)break}
  y.I.count=n;y.I.instanceMatrix.needsUpdate=y.I.instanceColor.needsUpdate=true}}
/* ---------- duvar ---------- */
// tur: 0 sıva, 1 sac baraka, 2 (boş), 3 taş, 4 sıvasız tuğla. Sayıya ön yüz ve ev numarası da katılır: tur + 10*yüz + 100*no
const evNo=(x,z)=>Math.floor(hash(Math.round(x*3),Math.round(z*3))*97);
const H1=(x,y)=>{const f=v=>v-Math.floor(v);let a=f(x*.1031),b=f(y*.1030);const d=a*(b+33.33)+b*(a+33.33);a+=d;b+=d;return f((a+b)*b)};
function duvarMat(){
  const m=new THREE.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uN:U.night,uSnow:U.snow,uNoi:U.noi,uFb:U.fb});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;varying vec3 vL,vNl;varying float vK;varying vec2 vSz;').replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vL=vec3(position.x*sc.x,(position.y+.5)*sc.y,position.z*sc.z);vNl=normal;vK=kind;vSz=abs(normal.x)>.5?vec2(sc.z,sc.y):vec2(sc.x,sc.y);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vL,vNl;varying float vK;varying vec2 vSz;uniform float uN,uSnow;float lit;'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
      lit=0.;{float K=floor(vK+.5),no=floor(K/100.),F=floor(mod(K,100.)/10.),T=mod(K,10.),vH=no/97.;vec3 N=floor(vNl+.5);float sd=N.z>.5?0.:N.x>.5?1.:N.z<-.5?2.:3.,fl=vL.y-4.,ust=vSz.y-4.-fl;vec2 q=abs(N.x)>.5?vec2(vL.z,fl):vec2(vL.x,fl);vec3 c=diffuseColor.rgb;float pw=max(fwidth(q.x),fwidth(q.y));
      float on=sd==F?1.:0.,ev=T<.5||(T>3.5&&T<4.5)?1.:0.;
      // sıvasız tuğla: köy evinin kendisi ya da yalnız yan ve arka yüzü
      float tg=(T>3.5&&T<4.5)||(T<.5&&on<.5&&mod(no,7.)<1.)?1.:0.;
      if(tg>.5){vec2 b=vec2(q.x/.31+floor(q.y/.20)*.5,q.y/.20),g=fract(b);float r=h1(floor(b)+no),y=smoothstep(.5,.12,pw/.2);vec3 t=mix(vec3(.50,.20,.11),vec3(.66,.33,.20),r);t=mix(t,vec3(.52,.48,.42),mix(.12,max(step(.92,g.x),step(.84,g.y)),y));t*=.9+.1*mix(1.,step(.25,fract(g.y*3.)),y);float ks=vSz.x*.5-abs(q.x),kr=min(ks,min(abs(fract(q.y/2.9+.06)-.06)*2.9,ust));c=kr<.26?vec3(.47,.455,.42)*(.85+.3*vn(q*6.)):t*(.82+.3*fb(q*.8+no));}
      else if(ev>.5){c*=.86+.20*fb(q*.75+vH*40.);c*=.965+.06*vn(q*19.);}
      if(ev>.5){// eğik saçak izi, ıslanma ve çamur sıçraması
        c*=1.-.26*smoothstep(.52,.86,vn(vec2(q.x*2.6,vH*77.)))*exp(-max(ust,0.)*.75);
        c=mix(c,vec3(.33,.27,.20),.55*smoothstep(1.05,.45,fl+.45*fb(q*1.7+vH*9.)));
        if(fl<.42)c=vec3(.40,.385,.36)*(.72+.5*vn(q*3.+vH*30.))*(.9+.14*vn(q*17.));
        float n=max(1.,floor(vSz.x/3.1+.003)),cw=vSz.x/n,x=q.x+vSz.x*.5,i=floor(x/cw),f=x-(i+.5)*cw,k=floor(fl/2.9),v=fl-k*2.9,hs=h1(vec2(i+k*7.,vH*91.)+N.xz*3.);
        if(k>.5)c*=1.-.16*smoothstep(.10,.0,abs(v-.05));
        float ww=.62,wh=.62,vc=1.55,kapi=0.;if(k<.5&&i==floor(n*.5)&&on>.5){ww=.5;wh=1.05;vc=1.05;hs=1.;kapi=1.;}
        if(hs>.12&&fl>0.&&ust>.3){vec2 p=vec2(f,v-vc),a=abs(p)-vec2(ww,wh);float e=max(a.x,a.y);
          if(kapi<.5&&abs(f)<ww+.16&&p.y<-wh-.07&&p.y>-wh-.75)c*=1.-.30*exp((p.y+wh+.07)*3.6)*(.6+.4*vn(vec2(f*9.,vH*31.)));
          if(e<.08)c=vec3(.74,.735,.71);
          if(e<0.){float mu=smoothstep(.045,.03,abs(f)),tr=smoothstep(.04,.025,abs(p.y-.28)),pd=floor(h1(vec2(i*3.+k,vH*53.))*4.);
            vec3 g=mix(vec3(.030,.042,.052),vec3(.25,.33,.40),smoothstep(-.7,.9,p.y+f*.55+.35*vn(p*2.+no)));
            float tl=pd<1.?1.:pd<2.?step(.20,abs(f)):pd<3.?step(-.05,p.y):0.;vec3 pr=vec3(.64,.62,.565)*(.86+.14*sin(f*46.+1.1*vn(p*3.)));g=mix(g,pr,tl*.72);
            g*=mix(.45,1.,smoothstep(0.,.17,wh-p.y))*mix(.62,1.,smoothstep(0.,.10,ww+p.x*1.));
            c=mix(g,vec3(.76,.755,.73),max(mu,tr*step(.5,fract(vH*13.))));lit=step(.62,hs)*(1.-mu)*uN*mix(.75,1.,tl);
            if(kapi>.5){lit=0.;vec2 pn=abs(fract(vec2(p.x/ww*.5+.5,(p.y+wh)/2.1*2.))-.5);c=vec3(.13,.07,.04)*(1.+.5*step(.40,max(pn.x,pn.y)));}}}
      }
      if(T>.5&&T<1.5){float y=smoothstep(.5,.15,pw/.2),r=.5+.5*sin(q.x*31.4);c*=mix(.86,.66+.34*r,y);c*=.88+.16*h1(vec2(floor(q.x/1.05),no));c=mix(c,vec3(.27,.14,.07),.75*smoothstep(.60,.80,fb(q*vec2(1.4,.8)+no*3.))+.45*smoothstep(.55,.0,fl));}
      if(T>2.5&&T<3.5){float rw=floor(q.y/.27);vec2 b=vec2(q.x/.46+rw*.37+h1(vec2(rw,no))*.6,q.y/.27),g=fract(b);float r=h1(floor(b)+7.),y=smoothstep(.5,.12,pw/.27);c=mix(vec3(.37,.29,.21),vec3(.62,.53,.40),r)*(.78+.38*vn(q*9.));c*=1.-.45*y*max(smoothstep(.86,.97,max(g.x,g.y)),smoothstep(.14,.03,min(g.x,g.y)));}
      if(T>4.5&&T<5.5){// şehir apartmanı: temiz sıva, kat silmeleri, modern pencere, zemin kat dükkan vitrini
        c*=.92+.12*fb(q*.45+vH*31.);c*=.97+.05*vn(q*14.);
        float k=floor(fl/3.0),v=fl-k*3.0,n=max(1.,floor(vSz.x/3.3+.003)),cw=vSz.x/n,x=q.x+vSz.x*.5,i=floor(x/cw),f=x-(i+.5)*cw;
        if(fl<.42)c=vec3(.44,.44,.43)*(.9+.15*vn(q*8.));
        if(k>.5)c*=1.-.18*smoothstep(.11,.0,abs(v-.06));
        float dukkan=(k<.5&&vSz.y>14.5&&on>.5)?1.:0.;
        if(dukkan>.5&&fl>.15&&fl<2.85){
          if(fl>2.35){vec3 tnt=mix(vec3(.12,.28,.48),vec3(.62,.20,.16),step(.5,fract(vH*7.)));c=mix(tnt,vec3(.88,.86,.82),step(.88,fract(q.x*1.2))*.2);}
          else{vec2 p=vec2(f,fl-1.25),a=abs(p)-vec2(cw*.42,.95);float e=max(a.x,a.y);if(e<.06)c=vec3(.22,.24,.27);if(e<0.){c=mix(vec3(.07,.10,.13),vec3(.26,.35,.42),smoothstep(-.8,.9,p.y+f*.3));lit=.78*uN;}}
        }else if(fl>0.&&ust>.35){
          float hs=h1(vec2(i+k*9.,vH*73.)+N.xz*5.),ww=.78,wh=.70,vc=1.58,giris=0.;
          if(k<.5&&i==floor(n*.5)&&on>.5){ww=.72;wh=1.18;vc=1.18;hs=1.;giris=1.;}
          if(hs>.08){vec2 p=vec2(f,v-vc),a=abs(p)-vec2(ww,wh);float e=max(a.x,a.y);
            vec3 cer=mod(no,3.)<1.?vec3(.22,.24,.27):vec3(.82,.82,.80);
            if(e<.08)c=cer;
            if(e<0.){float mu=smoothstep(.04,.025,abs(f)),tr=smoothstep(.035,.02,abs(p.y-.25));
              vec3 g=mix(vec3(.05,.08,.11),vec3(.30,.40,.49),smoothstep(-.7,.9,p.y+f*.45+.25*vn(p*2.+no)));
              c=mix(g,cer,max(mu,tr*.6));lit=(giris>.5?.45:step(.58,hs)*(1.-mu))*uN;}}
        }
      }
      if(T>5.5&&T<6.5){// ticari / AVM / hastane / kamu: kompozit panel + geniş şerit cam
        vec2 pn=fract(vec2(q.x/2.2,fl/1.7));float derz=max(smoothstep(.96,.99,pn.x),smoothstep(.95,.99,pn.y));
        c=c*(.92+.10*fb(q*.25+vH*19.))*(1.-derz*.16);
        float k=floor(fl/3.4),v=fl-k*3.4,n=max(1.,floor(vSz.x/3.4+.003)),cw=vSz.x/n,x=q.x+vSz.x*.5,i=floor(x/cw),f=x-(i+.5)*cw;
        if(fl<.5)c=vec3(.38,.40,.42);
        if(fl>.3&&ust>.45){vec2 p=vec2(f,v-1.75),a=abs(p)-vec2(cw*.44,.88);float e=max(a.x,a.y);
          if(e<.07)c=vec3(.24,.27,.30);
          if(e<0.){float mu=smoothstep(.04,.02,abs(f));vec3 g=mix(vec3(.08,.15,.22),vec3(.36,.49,.59),smoothstep(-.8,.9,p.y+.3*sin(q.x*.35+vH*12.)));
            c=mix(g,vec3(.28,.31,.35),mu);lit=step(.35,h1(vec2(i+k*5.,vH*61.)))*uN*.85;}}
      }
      if(T>6.5&&T<7.5){// sanayi / fabrika / hangar: sandviç panel + üst bant pencere + yükleme kapısı
        float y=smoothstep(.5,.14,pw/.25),rib=.5+.5*sin(q.x*18.);
        c=mix(c,c*(.82+.20*rib),y)*.96;c*=1.-.12*smoothstep(.96,.99,fract(q.x/1.2));
        if(fl<1.15)c=vec3(.46,.47,.46)*(.9+.14*vn(q*5.));
        if(ust>.45&&ust<1.45){float b=abs(fract(q.x/3.6)-.5);if(b<.42){c=mix(vec3(.14,.20,.26),vec3(.38,.46,.52),.5);lit=.35*uN;}}
        if(fl<3.6&&on>.5&&abs(fract((q.x+vSz.x*.5)/10.)-.5)<.18){c=vec3(.28,.30,.32)*(.88+.14*sin(fl*16.));}
      }
      if(T>7.5){// yüksek kule / rezidans: tam cam giydirme cephe + alüminyum kayıtlar
        float k=floor(fl/3.1),v=fl-k*3.1,sp=step(v,.72)+step(2.92,v),mu=step(abs(fract(q.x/1.6)-.5),.045);
        vec3 spC=mix(c*.65,vec3(.26,.30,.35),.5);
        vec3 gl=mix(vec3(.07,.13,.20),vec3(.38,.52,.64),smoothstep(.6,3.0,v+.35*sin(q.x*.25+vH*19.)));
        float hs=h1(vec2(floor(q.x/3.2)+k*11.,vH*83.)+N.xz*7.);
        c=mix(gl,spC,clamp(sp+mu,0.,1.));lit=(1.-clamp(sp+mu,0.,1.))*step(.50,hs)*uN*.92;
      }
      diffuseColor.rgb=c;}`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.64,.30)*lit*.85;')};
  return m}
/* ---------- çatı: 0 kiremit, 1 sac, 2 yıpranmış oluklu levha, 3 sera naylonu ---------- */
function catiMat(){
  const m=snowTop(new THREE.MeshLambertMaterial({color:0xffffff})),old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);Object.assign(s.uniforms,{uNoi:U.noi,uFb:U.fb});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kind;varying vec3 vR,vTx;varying float vK,vAl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vR=vec3(position.x*sc.x+instanceMatrix[3].x,position.y*sc.y,position.z*sc.z);vTx=normalize((modelViewMatrix*instanceMatrix*vec4(1.,0.,0.,0.)).xyz);vK=kind;vAl=normal.y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR,vTx;varying float vK,vAl;float bmp;'+NOISE).replace('#include <color_fragment>',`#include <color_fragment>
      bmp=0.;{vec3 c=diffuseColor.rgb;float px=max(fwidth(vR.x),fwidth(vR.z));if(vAl>.12){
        if(vK<.5){float u=fract(vR.x/.21),w=fract(abs(vR.z)/.31),y=smoothstep(.55,.12,px/.21);vec2 id=floor(vec2(vR.x/.21,abs(vR.z)/.31));c*=mix(1.,.72+.42*h1(id),.55+.45*y)*(.80+.34*fb(vR.xz*.35));c*=mix(.90,1.-.42*smoothstep(.80,.98,w)-.30*smoothstep(.16,.0,min(u,1.-u)),y);c=mix(c,c*vec3(.55,.60,.50),.55*smoothstep(.52,.86,fb(vR.xz*.55+9.)));bmp=y*cos(u*3.1416)*.85;}
        else if(vK<2.5){float ad=vK<1.5?.25:.14,u=fract(vR.x/ad),y=smoothstep(.55,.14,px/ad),rb=vK<1.5?smoothstep(.0,.10,u)-smoothstep(.24,.34,u):.5-.5*cos(u*6.283);float lv=h1(vec2(floor(vR.x/1.),floor(vR.z/2.4)));c*=.88+.16*lv;c*=mix(1.,.90+.18*rb,y);c*=.86+.22*fb(vR.xz*.28+3.);c*=1.-.28*smoothstep(.035,.0,abs(fract(vR.z/2.4)-.5)*2.4)*smoothstep(.5,.2,px);
          float ps=smoothstep(vK<1.5?.66:.50,vK<1.5?.86:.74,fb(vec2(vR.x*.8,vR.z*.32)+17.));c=mix(c,vec3(.30,.15,.08),ps*.62);bmp=y*(vK<1.5?(smoothstep(.0,.05,u)*smoothstep(.10,.05,u)*-1.+smoothstep(.24,.29,u)*smoothstep(.34,.29,u))*.8:-sin(u*6.283)*.55);}
        else{float r=smoothstep(.93,.97,fract(vR.x/1.9));c=mix(c*(.86+.2*fb(vR.xz*.6)),vec3(.50,.53,.52),r);}
      }else c=vAl<-.2?vec3(.30,.255,.205)*(.7+.3*step(.12,fract(vR.x*1.6))):c*.80;diffuseColor.rgb=c;}`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(normal+vTx*bmp*.55);')
      // kar ve desen aynı sırada: desen kardan önce gelsin
    };return m}
const CATI=(()=>{// birim çatı: x boyu, z eni, y yüksekliği; alt yüzü ve alın tahtası var
  const Q3=(P,L)=>{const p=[];for(const[a,b,c,d]of L){for(const i of d===undefined?[a,b,c]:[a,b,c,a,c,d])p.push(...P[i])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g},k=.085;
  const besik=()=>{const P=[];for(const x of[-.5,.5])for(const y of[0,-k])P.push([x,y,-.5],[x,1+y,0],[x,y,.5]);// x-: 0-2 üst, 3-5 alt; x+: 6-8 üst, 9-11 alt
    return Q3(P,[[0,1,7,6],[2,8,7,1],[3,9,10,4],[5,4,10,11],[0,6,9,3],[2,5,11,8],[0,3,4,1],[1,4,5,2],[6,7,10,9],[7,8,11,10]])};
  const kirma=e=>{const P=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[-.5+e,1,0],[.5-e,1,0],[-.5,-k,-.5],[.5,-k,-.5],[.5,-k,.5],[-.5,-k,.5]];return Q3(P,[[3,2,5,4],[1,0,4,5],[0,3,4],[2,1,5],[6,7,8,9],[0,1,7,6],[1,2,8,7],[2,3,9,8],[3,0,6,9]])};
  const tek=()=>{const P=[];for(const x of[-.5,.5])for(const y of[0,-k*1.6])P.push([x,y,-.5],[x,1+y,.5]);return Q3(P,[[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5],[0,2,3,1],[4,5,7,6]])};
  const kemer=()=>{const p=[],n=10;for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,A=[Math.cos(a)*.5,Math.sin(a)],B=[Math.cos(b)*.5,Math.sin(b)];p.push(-.5,A[1],A[0],.5,A[1],A[0],.5,B[1],B[0],-.5,A[1],A[0],.5,B[1],B[0],-.5,B[1],B[0]);for(const x of[-.5,.5])x>0?p.push(x,0,0,x,B[1],B[0],x,A[1],A[0]):p.push(x,0,0,x,A[1],A[0],x,B[1],B[0])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
  const ucgen=()=>Q3([[-.5,0,-.5],[-.5,1,0],[-.5,0,.5],[.5,0,-.5],[.5,1,0],[.5,0,.5]],[[2,1,0],[3,4,5]]);
  return{besik:besik(),k5:kirma(.499),k36:kirma(.36),k24:kirma(.24),tek:tek(),kemer:kemer(),ucgen:ucgen()}})();
/* ---------- uydu görüntüsünden köydeki evler: çatı biçimi (h kırma, x/z sırt yönü, m tek eğim, y yok), çatı türü, sıva ---------- */
const KOYE={3:['h',1],4:['m',1],5:['z',1],6:['z',2],7:['m',1],9:['z',1],11:['x',0],12:['h',1],13:['x',1],14:['x',2],15:['z',1],16:['m',2],17:['x',1],18:['z',1],19:['m',1],20:['z',1],21:['z',0],22:['h',1],23:['h',1],24:['z',0],25:['z',1],26:['z',1],27:['h',1],29:['x',0],32:['z',1],33:['z',1],34:['m',1],35:['m',1],36:['y',2],37:['z',0],38:['x',2],39:['z',1],40:['x',0],41:['m',1]};
const piks=(x,y,o=0)=>[((x+80)/2-512)/4.33,-((384-(y+60)/2)/4.33+o)];// uydu karesindeki noktadan dünyaya
// uyduda görünen, listede olmayan ek yapılar: merkez, en, boy, açı, yükseklik, çatı, tür, duvar
const EK=[[630,455,-141.9,13,37,-8,2.7,'z',2,4],[648,572,-141.9,30,13,-6,2.8,'m',1,1],[622,640,-141.9,8.5,14,-4,2.3,'m',2,3],[1490,1310,0,10,26,0,2.6,'m',1,1],[1284,190,0,22,18,-4,.5,'y',2,3],[701,1303,0,10,10,-3,2.4,'x',0,4],[965,128,0,7,20,4,2.4,'z',1,1],[905,195,0,6,9,8,2.0,'m',2,4],[985,450,-141.9,5,30,-1,2.2,'m',1,1],[1075,1310,141.5,12,18,2,1.3,'y',2,3],[1068,1150,141.5,13,26,2,1.1,'y',2,3]].map(([x,y,o,a,d,r,h,ct,tk,dt])=>{const p=piks(x,y,o);return{x:p[0],z:p[1],a:a*2/4.33/2*1.0,d:d*2/4.33/2*1.0,r,h,ct,tk,dt}});
function onYuz(x,z,c,s,a,d){// en yakın yola bakan yüz: 0 +z, 1 +x, 2 -z, 3 -x
  let b=null,bd=1e9;const ci=Math.floor(x/40),cj=Math.floor(z/40);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const l=rGrid.get((ci+i)*1000+cj+j);if(l)for(const q of l){if(q.r&&q.r._kopru)continue;const dx=q[2]-q[0],dz=q[3]-q[1],t=clamp(((x-q[0])*dx+(z-q[1])*dz)/(dx*dx+dz*dz||1),0,1),X=q[0]+dx*t-x,Z=q[1]+dz*t-z,D=X*X+Z*Z;if(D<bd){bd=D;b=[X,Z]}}}
  if(!b)return 0;const u=(b[0]*c-b[1]*s)/a,v=(b[0]*s+b[1]*c)/d;return Math.abs(u)>Math.abs(v)?(u>0?1:3):v>0?0:2}
/* ---------- kapı önü: sahanlık ve basamaklar her zaman yere iner ---------- */
const KAPIL=[],BAS=new Map();// BAS: üstüne basılabilen kutular
function merdiven(B,x,y,z,r,no){
  const c=Math.cos(r),s=Math.sin(r),yer=(u,v)=>[x+u*c+v*s,z-u*s+v*c],g=(u,v)=>groundT(...yer(u,v)),ust=y+.02,BY=.18,EN=.30,renk=[0xa9a49a,0x9d988e,0xb1aa9c][no%3];
  const kutu=(u,v,w,d,t)=>{let a=1e9;for(const i of[-1,1])for(const j of[-1,1])a=Math.min(a,g(u+i*w/2,v+j*d/2));const p=yer(u,v),h=Math.max(.16,t-a+.25);B.ekle(p[0],t-h/2,p[1],r,[w,h,d],renk);if(t-a<.12)return;
    const o={x:p[0],z:p[1],w:w/2+.05,d:d/2+.05,c,s,y:t};for(const k of new Set([-1,1].flatMap(i=>[-1,1].map(j=>Math.floor((p[0]+i*1.3)/20)*5000+Math.floor((p[1]+j*1.3)/20)))))(BAS.get(k)||BAS.set(k,[]).get(k)).push(o);if(t-a>.45)boxCollider(p[0],p[1],w,d,r,a,t-a)};
  // Kocaeli: asfalta 0,5 m'den çok taşan sahanlık ve basamak konmaz
  const yolda=(u,v,w,d)=>!KOY&&[-.5,0,.5].some(i=>[-.5,0,.5].some(j=>asfaltta(...yer(u+i*w,v+j*d),.5)));
  if(yolda(0,.56,1.9,1.14))return;
  kutu(0,.56,1.9,1.14,ust);
  // öne, sağa ya da sola: engelsiz ve en az basamakla inen yön
  let iyi=null;for(const[m,n]of[[0,1],[1,0],[-1,0]]){const L=[];let k=0,p=0;for(;k<30;k++){const a=(n?1.13:.95)+EN*(k+.5),u=m*a,v=n?a:.56,t=ust-BY*(k+1);let yk=-1e9;for(const e of[-.5,.5])yk=Math.max(yk,g(n?u+e:u,n?v:v+e*.8));if(t<yk+.05)break;const q=yer(u,v);if(roadAt(...q)||insideB(...q)||lakeAt(...q))p+=30;L.push([u,v,t])}
    p+=k+(n?0:2)+(k>29?60:0);if(L.some(([u,v])=>yolda(u,v,n?1.5:EN,n?EN:1.04)))p+=1e3;if(!iyi||p<iyi.p)iyi={p,L,m,n}}
  const{L,m,n}=iyi;if(iyi.p>=1e3)return;for(const[u,v,t]of L)kutu(u,v,n?1.5:EN+.02,n?EN+.02:1.04,t);
  // yüksekse korkuluk
  const dus=ust-Math.min(g(-.95,1.1),g(.95,1.1));if(dus<.75)return;const dem=(u,v,t)=>{const p=yer(u,v);B.ekle(p[0],t+.45,p[1],r,[.045,.9,.045],0x4b5054)},ray=(u0,v0,t0,u1,v1,t1)=>{const p=yer((u0+u1)/2,(v0+v1)/2),W2=Math.hypot(u1-u0,v1-v0),a=Math.atan2(-(v1-v0),u1-u0);for(const h of[.9,.48])B.ekle(p[0],(t0+t1)/2+h,p[1],r+a,[Math.hypot(W2,t1-t0),.045,.045],0x4b5054,Math.atan2(t1-t0,W2))};
  for(const k of[-1,1])if(k!=m){dem(k*.91,.10,ust);dem(k*.91,1.08,ust);ray(k*.91,.08,ust,k*.91,1.08,ust)}
  if(!n){dem(m*.91,1.08,ust);dem(0,1.08,ust);ray(-.91,1.08,ust,.91,1.08,ust)}else for(const k of[-1,1])ray(k*.91,1.08,ust,k*.72,1.08,ust);
  if(L.length>2){const e=L[L.length-1];for(const k of n?[-1,1]:[1]){const A=n?[k*.72,1.10]:[m*.91,1.06],C2=n?[k*.72,e[1]]:[e[0],1.06];ray(A[0],A[1],ust,C2[0],C2[1],e[2]);for(let i=2;i<L.length;i+=4)dem(n?k*.72:L[i][0],n?L[i][1]:1.06,L[i][2]);dem(C2[0],C2[1],e[2])}}}
function makeBuildings(){
  const WC=[0xe6dcc2,0xe9e6dd,0xdfb964,0x9c8d78,0x8f9aa0,0xb9cfca,0x9a7a55,0xd09c8c,0xc4704c,0xb9b4a6],RC=[0x7d4030,0x8aa2b0,0x7a5b48,0xa29c92,0xdfe8e6,0x4b4746];
  const w=[],kd=[],ct={},duz=[],uc=[],sol=[],wm=duvarMat(),cm=catiMat(),pm=snowTop(new THREE.MeshLambertMaterial({color:0xffffff}));
  const cati=(ad,o,k)=>{const q=ct[ad]=ct[ad]||{l:[],k:[]};q.l.push(o);q.k.push(k)};
  /* ayrıntı parçaları */
  const beyaz=snowTop(new THREE.MeshLambertMaterial({color:0xffffff})),KP=(g,f)=>{const l=[];f(l);return merge(l)};
  const pn=(()=>{const p=[],nr=[],q=(a,b,c,d,n)=>{for(const v of[a,b,c,a,c,d]){p.push(...v);nr.push(...n)}},O=[.71,.71],I=[.62,.62],zf=.055;// pencere çerçevesi: yalnız görünen yüzler
    for(const s of[1,-1]){q([-O[0],s>0?I[1]:-O[1],zf],[O[0],s>0?I[1]:-O[1],zf],[O[0],s>0?O[1]:-I[1],zf],[-O[0],s>0?O[1]:-I[1],zf],[0,0,1]);q([s>0?I[0]:-O[0],-I[1],zf],[s>0?O[0]:-I[0],-I[1],zf],[s>0?O[0]:-I[0],I[1],zf],[s>0?I[0]:-O[0],I[1],zf],[0,0,1])}
    q([-.035,-I[1],zf-.012],[.035,-I[1],zf-.012],[.035,I[1],zf-.012],[-.035,I[1],zf-.012],[0,0,1]);
    q([-O[0],O[1],zf],[O[0],O[1],zf],[O[0],O[1],0],[-O[0],O[1],0],[0,1,0]);q([O[0],-O[1],zf],[O[0],-O[1],0],[O[0],O[1],0],[O[0],O[1],zf],[1,0,0]);q([-O[0],-O[1],0],[-O[0],-O[1],zf],[-O[0],O[1],zf],[-O[0],O[1],0],[-1,0,0]);
    q([-I[0],I[1],zf],[-I[0],I[1],.004],[I[0],I[1],.004],[I[0],I[1],zf],[0,-1,0]);
    const a=.82,y0=-.79,y1=-.71,z1=.15;q([-a,y0,z1],[a,y0,z1],[a,y1,z1],[-a,y1,z1],[0,0,1]);q([-a,y1,z1],[a,y1,z1],[a,y1,0],[-a,y1,0],[0,1,0]);q([a,y0,z1],[a,y0,0],[a,y1,0],[a,y1,z1],[1,0,0]);q([-a,y0,0],[-a,y0,z1],[-a,y1,z1],[-a,y1,0],[-1,0,0]);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));return g})();
  const kpg=col=>KP(0,l=>{bx(l,1.16,.09,.1,0,2.14,.03,0xd8d4c8);for(const s of[-1,1])bx(l,.08,2.1,.1,s*.54,1.05,.03,0xd8d4c8);bx(l,1,2.1,.05,0,1.05,.015,col);for(const y of[.55,1.5])bx(l,.66,.70,.03,0,y,.045,C(col).multiplyScalar(1.35));bx(l,.05,.16,.06,.38,1.02,.07,0xc9ccd0);bx(l,1.9,.09,1.05,0,2.62,.5,0xb9b4a8);bx(l,1.9,.04,1.09,0,2.685,.5,0x6f4136);for(const s of[-1,1])bx(l,.05,.05,.98,s*.85,2.38,.45,0x5b5f63,-.42)});
  const blk=KP(0,l=>{bx(l,3,.15,1.25,0,-.08,.62,0xb4afa3);bx(l,3.02,.05,.05,0,.95,1.2,0x4b5054);bx(l,3.02,.04,.04,0,.52,1.2,0x4b5054);for(let i=0;i<=10;i++)bx(l,.025,.95,.025,-1.48+i*.296,.47,1.2,0x4b5054);for(const s of[-1,1]){bx(l,.05,.05,1.2,s*1.48,.95,.6,0x4b5054);for(let i=1;i<4;i++)bx(l,.025,.95,.025,s*1.48,.47,i*.3,0x4b5054)}bx(l,1.0,2.1,.06,0,1.05,.02,0xe4e1d8);bx(l,.78,1.2,.08,0,1.35,.02,0x2a363e);bx(l,.78,.42,.075,0,.42,.02,0xcfcbbf)});
  const bca=KP(0,l=>{bx(l,.52,1.5,.52,0,.35,0,0xa56a50);bx(l,.60,.10,.60,0,1.08,0,0xb3ada0);for(const a of[-.2,.2])for(const b of[-.2,.2])bx(l,.08,.18,.08,a,1.2,b,0xa56a50);bx(l,.66,.06,.66,0,1.31,0,0x9f9a8e);bx(l,.545,.5,.545,0,.82,0,0x4a3d36)});
  const cnk=KP(0,l=>{const g=new THREE.SphereGeometry(.42,12,5,0,TAU,0,.85);put(l,g,0,-.30,0,0xd6d8d9,0,0,0,1,1,1);cy(l,.02,.42,0,.18,.10,0x9aa0a4,.5);cy(l,.04,.10,0,.36,.2,0xe9ecee);cy(l,.025,.7,0,-.28,0,0x7f8589)});cnk.rotateX(.95);
  const odn=KP(0,l=>{const g=new THREE.CylinderGeometry(1,1,1,5,1);for(let r=0;r<4;r++)for(let i=0;i<9-(r%2);i++)put(l,g,-.88+i*.22+(r%2)*.11,.11+r*.195,0,[0x8b6a48,0xa07c55,0x6f5439][(i*7+r*3)%3],Math.PI/2,(i+r)*.7,0,.112,.95,.112);for(const s of[-1,1])bx(l,.08,1.0,.08,s*1.08,.45,0,0x5c4833);bx(l,2.5,.03,1.25,0,.98,0,0x7f9096,.10)});
  const Y={pen:yakin(pn,beyaz,115,false),kap:[0x4a2c1b,0x6b3526,0x35505c].map(c=>yakin(kpg(c),vMat,170)),bal:yakin(blk,vMat,190),oluk:yakin(gBox,pm,150,false),bac:yakin(bca,vMat,330),cnk:yakin(cnk,vMat,150),odn:yakin(odn,vMat,95),bas:yakin(gBox,pm,190),gun:yakin((()=>{const l=[];solar(l,0,0,0,1);return merge(l)})(),vMat,380)};
  const UC=[0xeae8e3,0xe2dfd7,0xd5d8dc,0xcbc7be,0xdcd4c4,0xc8d0d6,0xd8cfc2,0xc5b8aa,0xbcc2c8,0xd2c4b4];
  function ev(i,x,z,a,d,r,f,rf,wl,ek,tur=0){
    const R=r*Math.PI/180,c=Math.cos(R),s=Math.sin(R),yer=(u,v)=>[x+u*c+v*s,z-u*s+v*c];let hy=-1e9,ly=1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const p=yer(u*a/2,v*d/2),q=H(...p);hy=Math.max(hy,q);ly=Math.min(ly,q)}
    const h=hash(x,z),no=evNo(x,z);
    if(rf==4){// sera: kemerli naylon, enliyse yan yana birkaç göz
      const y=ly+.02,Lx=a>=d,L=Math.max(a,d),En=Math.min(a,d),n=Math.max(1,Math.round(En/7.5)),e=En/n;for(let k=0;k<n;k++){const o=-En/2+(k+.5)*e,p=Lx?yer(0,o):yer(o,0);cati('kemer',{x:p[0],y:H(...p)-.05,z:p[1],r:Lx?R:R+Math.PI/2,s:[L,Math.min(2.9,e*.55),e*.99],c:RC[4]},3)}boxCollider(x,z,a,d,R,y,2.6);return}
    const sehir=tur>=1&&tur<=4,shed=!sehir&&(ek?ek.dt!=0:wl==4),ko=KOY&&i<W.nh?KOYE[i]:null;
    const katH=tur==3?4.4:tur==2?3.4:tur==4?3.1:tur==1?3.0:2.9;
    const ht=ek?ek.h:shed?3:tur==3?Math.max(5.4,f*katH):f*katH+(sehir?.45:.25),y=hy+.05;
    const kd4=[[0,d/2+1.3],[a/2+1.3,0],[0,-d/2-1.3],[-a/2-1.3,0]].map(([u,v])=>y-H(...yer(u,v)));let yz=onYuz(x,z,c,s,a,d);if(kd4[yz]>1.1){const e=kd4.map((v,i)=>v+(i==yz?-.5:0)+(insideB(...yer(...[[0,d/2+1.3],[a/2+1.3,0],[0,-d/2-1.3],[-a/2-1.3,0]][i]))?20:0));yz=e.indexOf(Math.min(...e))}
    let T=sehir?(tur+4):(ek?ek.dt:wl==4?1:wl==3?3:(wl==8&&h<.30)||(!ko&&f<3&&h>.84)?4:0);
    const renk=sehir?(tur==3?[0xb5bcc2,0xc4c8cc,0xa8b2ba][no%3]:tur==2?[0xdce0e4,0xd4d0c6,0xc8d2da][no%3]:UC[(wl+no)%UC.length]):(T==4?0xffffff:T==1?[0x93a0a6,0xa3a59f,0x7d8f98][no%3]:WC[wl]);
    w.push({x,y:y+ht/2-2,z,r:R,s:[a,ht+4,d],c:renk});kd.push(T+10*yz+100*no);boxCollider(x,z,a,d,R,y,ht);
    // çatı
    let bic=sehir?(tur>=2||rf==3||f>=5?'d':h<.65?'h':a>d?'x':'z'):(ek?ek.ct:ko?ko[0]:rf==3?'d':h<.5&&rf!=2?'h':a>d?'x':'z');
    let tk=sehir?(tur==3?1:rf==0?0:1):(ek?ek.tk:ko?ko[1]:rf==0?0:rf==2||rf==3?2:1);
    if(shed&&!ko&&!ek&&h>.4)bic='m';const cr=ek?RC[tk==0?0:tk==2?2:1]:KOY&&i==29?RC[5]:RC[rf];
    const sac=C(cr).lerp(cA.set(tk==1&&no%4==0?0xb9c2c6:tk==0&&no%3==0?0x8f5644:cr),.6).getHex();let tepe=y+ht;
    if(bic=='d'){
      const prp=sehir?.75:.5;
      duz.push({x,y:y+ht+.10,z,r:R,s:[a+.4,.24,d+.4],c:sehir?0x686c70:0x9b968d});
      for(const[u,v,A,D]of[[0,d/2+.10,a+.4,.22],[0,-d/2-.10,a+.4,.22],[a/2+.10,0,.22,d+.4],[-a/2-.10,0,.22,d+.4]]){const p=yer(u,v);duz.push({x:p[0],y:y+ht+prp*.65,z:p[1],r:R,s:[A,prp,D],c:renk==0xffffff?0xa9a49a:renk})}
      // şehir apartman ve kulelerinde çatı üstü asansör kulesi / klima ünitesi
      if(sehir&&a>9&&d>9){const kw=Math.min(4.2,a*.28),kd_=Math.min(3.6,d*.28),kh=tur==3?1.2:tur==4?2.8:2.1;const p=yer(a*.14,-d*.12);duz.push({x:p[0],y:y+ht+kh*.5+.1,z:p[1],r:R,s:[kw,kh,kd_],c:tur==3?0x7d848a:0xc8c6bf})}
    }
    else if(bic!='y'){const ov=shed?.28:sehir?.38:.55,sx=bic=='z'?0:bic=='x'?1:a>=d,L=(sx?a:d),En=(sx?d:a),eg=bic=='m'?.13:sehir?.24:tk==0?.42:bic=='h'?.36:.30,rr=sx?R:R+Math.PI/2;
      if(bic=='m'){const e=En+2*ov,hh=e*eg;cati('tek',{x,y:y+ht-ov*eg+.16*hh,z,r:rr,s:[L+2*ov,hh,e],c:sac},tk);uc.push({x,y:y+ht-.02,z,r:rr,s:[L-.02,En*eg,En-.02],c:renk==0xffffff?0x9a5a42:renk,m:1})}
      else{const hh=eg*(En/2+ov);tepe=y+ht+eg*En/2;const o={x,y:y+ht-eg*ov+.09*hh,z,r:rr,s:[L+2*ov,hh,En+2*ov],c:sac};
        if(bic=='h'){const e=(En/2+ov)/(L+2*ov);cati(e>.43?'k5':e>.30?'k36':'k24',o,tk)}else{cati('besik',o,tk);uc.push({x,y:y+ht-.01,z,r:rr,s:[L-.02,eg*En/2,En],c:T==4||h>.72?0x9c5c44:renk})}}
      if(!shed&&!sehir){const p=(u,v)=>yer(u,v);for(const[u,v]of[[-1,1],[1,-1]]){const q=p(u*(a/2+.06),v*(d/2-.12));Y.oluk.ekle(q[0],y+ht/2-.05,q[1],R,[.09,ht,.09],0xd3d4d0)}
        const g=sx?[0,En/2+ov-.02]:[En/2+ov-.02,0];for(const k of[-1,1]){const q=p(g[0]*k,g[1]*k);Y.oluk.ekle(q[0],y+ht-eg*ov-.03,q[1],rr,[L+2*ov,.11,.13],0xc9ccca)}}}
    else{// çatısız yıkık: taş duvarların içi boş görünsün
      duz.push({x,y:y+ht+.01,z,r:R,s:[Math.max(.2,a-.9),.05,Math.max(.2,d-.9)],c:0x5a4c3a})}
    if(shed)return;
    const yan=[[0,d/2,0,a],[a/2,0,Math.PI/2,d],[0,-d/2,Math.PI,a],[-a/2,0,-Math.PI/2,d]];
    if(sehir){
      // şehir apartmanlarına üst kat balkonları (ticari/sanayi/kulelerde gölgelendirici yeterli)
      if(tur==1&&a<55&&d<55){
        const[u0,v0,ry,len]=yan[yz],nx=[0,1,0,-1][yz],n=Math.max(1,Math.floor(len/3.3+.003)),cw=len/n,kat=Math.min(f,7);
        for(let k=1;k<kat;k++){
          const jList=n>=3?[0,n-1]:[Math.floor(n*.5)];
          for(const j of jList){if(H1(j+k*3,no*.31)<.22)continue;const t=(j+.5)*cw-len/2,[u,v]=nx?[u0,t]:[t,v0],p=yer(u,v);Y.bal.ekle(p[0],y+k*katH+.05,p[1],R+ry,[Math.min(1.15,cw*.36),1,1])}
        }
      }
      return;
    }
    // köy evi: pencere, kapı, balkon, baca, güneş enerjisi, çanak, odunluk
    const cer=no%5==0?0x7a5236:0xe9e6de;let kapi=null;
    if(d<120)for(let q=0;q<4;q++){const[u0,v0,ry,len]=yan[q],n=Math.max(1,Math.floor(len/3.1+.003)),cw=len/n,nx=[0,1,0,-1][q],nz=[1,0,-1,0][q],kat=ht>2.9?Math.max(1,Math.floor((ht-.1)/2.9)):1;
      for(let k=0;k<Math.min(kat,6);k++)for(let j=0;j<n;j++){const t=(j+.5)*cw-len/2,[u,v]=nx?[u0,t]:[t,v0],p=yer(u,v);
        if(k==0&&q==yz&&j==Math.floor(n*.5)){kapi=[u,v,ry,q];KAPIL.push([p[0],y,p[1],R+ry,no]);Y.kap[no%3].ekle(p[0],y+.0,p[1],R+ry,[1,1,1]);continue}
        if(H1(j+k*7+nx*3,no/97*91+nz*3)<=.12)continue;if(k==1&&f==2&&q==yz&&j==Math.floor(n*.5)&&no%5<3){Y.bal.ekle(p[0],y+2.92,p[1],R+ry,[Math.min(1.25,len/3.2),1,1]);continue}
        Y.pen.ekle(p[0],y+k*2.9+1.55,p[1],R+ry,[1,1,1],cer)}}
    const by=yer(-a*.22,d*.12);if(h>.12)Y.bac.ekle(by[0],bic=='d'?y+ht+.3:lerp(y+ht,tepe,.62)+.12,by[1],R,[1,1,1]);
    if(h>.42&&bic!='y'){const g=yer(a*.16,-d*.1);Y.gun.ekle(g[0],bic=='d'?y+ht+.2:lerp(y+ht,tepe,.55),g[1],h>.7?.15:-.1,[1,1,1])}
    if(no%2){const g=yer(a*.34,d*.22);Y.cnk.ekle(g[0],bic=='d'?y+ht+.8:lerp(y+ht,tepe,.45)+.75,g[1],2.6,[1,1,1])}
    if(f<3&&h>.35&&h<.75){const q=(yz+1)%4,[u0,v0,ry]=yan[q],g=yer(u0+[0,1,0,-1][q]*.75,v0+[1,0,-1,0][q]*.75);if(!roadAt(g[0],g[1])&&!insideB(g[0],g[1])){Y.odn.ekle(g[0],H(g[0],g[1])-.03,g[1],R+ry,[1,1,1]);boxCollider(g[0],g[1],2.4,1.1,R+ry,H(g[0],g[1]),1)}}
  }
  // harita kutusu yolun üstüne binen bina, yolun dışında kalan en geniş parçasına küçülür; parça kalmıyorsa konmaz
  const yoldanCek=b=>{
    const[x,n,a,d,r]=b,z=-n,R=r*Math.PI/180,c=Math.cos(R),s=Math.sin(R),taban=H(x,z),keser=(X,Z)=>{const y=OTOYOL.zemin(X,Z,taban+6);return y!==null&&y>taban-3},Q=Math.hypot(a,d)/2+8,gor=new Set(),P=[];let ic=false,orta=false;
    for(let i=Math.floor((x-Q)/40);i<=Math.floor((x+Q)/40);i++)for(let j=Math.floor((z-Q)/40);j<=Math.floor((z+Q)/40);j++)for(const q of rGrid.get(i*1000+j)||[]){
      if(q[5]>3||gor.has(q)||q.r&&q.r._kopru&&(KOY||!keser((q[0]+q[2])/2,(q[1]+q[3])/2)))continue;gor.add(q);const L=Math.hypot(q[2]-q[0],q[3]-q[1]),N=Math.max(1,Math.ceil(L/3));
      for(let k=0;k<=N;k++){const X=lerp(q[0],q[2],k/N)-x,Z=lerp(q[1],q[3],k/N)-z,u=X*c-Z*s,v=X*s+Z*c,w=q[4]+.4,e=Math.max(Math.abs(u)-a/2,Math.abs(v)-d/2);if(e<w){P.push([u,v,w]);if(e<-.4)orta=true;if(e<q[4]-.5)ic=true}}}
    if(!ic)return b;let K=[-a/2,a/2,-d/2,d/2];
    for(let t=0;t<40;t++){const p=P.find(([u,v,w])=>u+w>K[0]+.01&&u-w<K[1]-.01&&v+w>K[2]+.01&&v-w<K[3]-.01);if(!p)break;const[u,v,w]=p,al=k=>Math.max(0,k[1]-k[0])*Math.max(0,k[3]-k[2]);K=[[u+w,K[1],K[2],K[3]],[K[0],u-w,K[2],K[3]],[K[0],K[1],v+w,K[3]],[K[0],K[1],K[2],v-w]].sort((p,q)=>al(q)-al(p))[0]}
    const A=K[1]-K[0],D=K[3]-K[2];if(A<3.2||D<3.2||P.some(([u,v,w])=>u+w>K[0]+.01&&u-w<K[1]-.01&&v+w>K[2]+.01&&v-w<K[3]-.01))return null;
    const u=(K[0]+K[1])/2,v=(K[2]+K[3])/2,y=[...b];y[0]=x+u*c+v*s;y[1]=-(z-u*s+v*c);y[2]=A;y[3]=D;return y};
  W.b.forEach((b,i)=>{if(!inB(b))return;if(!KOY){if(b[8]==7){const m=[...b];m[2]+=5;if(!(b=yoldanCek(m)))return;b=[...b];b[2]=Math.max(6,b[2]-5)}else if(!(b=yoldanCek(b)))return}const[x,n,a,d,r,f,rf,wl,k]=b;if(k==9||k==8||wl==6)return;if(window.GLB&&GLB.kesBina(x,-n,a,d))return;const R=r*Math.PI/180;
    if(k==7){let hy=-1e9;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]])hy=Math.max(hy,H(x+(u*a*Math.cos(R)+v*d*Math.sin(R))/2,-n+(-u*a*Math.sin(R)+v*d*Math.cos(R))/2));mosques.push({x,z:-n,w:a,d,r:R,y:hy,hero:KOY&&i==2});boxCollider(x,-n,a,d,R,hy,9);return}
    ev(i,x,-n,a,d,r,f,rf,wl,null,k||0)});
  if(KOY)for(const e of EK)ev(-1,e.x,e.z,e.a,e.d,e.r,1,1,1,e);
  for(const k of KAPIL)merdiven(Y.bas,...k);
  // büyük şehirde her bina haritanın öbür ucundan çizilmesin: önce çatı kenarları, sonra çatılar, en son duvarlar kapanır
  const uz=KOY?[{},{},{}]:[{far:7000},{far:5000},{far:1300,cell:700}];inst(gBox,wm,w,{kind:kd,...uz[0]});for(const k in ct)inst(CATI[k],cm,ct[k].l,{kind:ct[k].k,...uz[1]});inst(gBox,pm,duz,uz[2]);inst(CATI.ucgen,pm,uc.filter(o=>!o.m),{far:1500});
  if(KOY)avlular();
}
/* ---------- bahçe duvarı, tel çit, müştemilat (uydu karesinden) ---------- */
function avlular(){
  const l=[],duv=(P,h,k,kal=.22,cap)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/2.2)),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let j=0;j<n;j++){const t=(j+.5)/n,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);if(roadAt(x,z))continue;const y=H(x,z),hh=h*(k?1-.35*hash(j,i+L):1),c=C(k==1?[0x8f8371,0x7d7262,0x9a8e7b][(i+j)%3]:k==2?0xe4e0d6:0x9b9a94);bx(l,L/n+.03,hh+.5,kal,x,y+hh/2-.25,z,c,0,ry);if(cap)bx(l,L/n+.03,.07,kal+.1,x,y+hh+.03,z,0xb9b4a8,0,ry);boxCollider(x,z,L/n,kal,ry,y-.3,hh+.3)}}};
  const tel=P=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/2.6)),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]);for(let j=0;j<=n;j++){const x=lerp(a[0],b[0],j/n),z=lerp(a[1],b[1],j/n);if(roadAt(x,z))continue;bx(l,.07,1.5,.07,x,H(x,z)+.6,z,0x9a9790);if(j<n){const X=lerp(a[0],b[0],(j+.5)/n),Z=lerp(a[1],b[1],(j+.5)/n);if(roadAt(X,Z))continue;const y=H(X,Z),e=Math.atan2(H(lerp(a[0],b[0],(j+1)/n),lerp(a[1],b[1],(j+1)/n))-H(x,z),L/n);for(const h of[.3,.62,.94,1.24])bx(l,L/n,.018,.018,X,y+h,Z,0x8b9296,0,ry,e);boxCollider(X,Z,L/n,.1,ry,y-.2,1.4)}}}},p=(o,...q)=>q.map(([x,y])=>piks(x,y,o));
  // eski evin batısındaki taş avlu ve ön bahçeler
  duv(p(0,[738,288],[728,400],[716,498],[798,522]),1.15,1,.4);duv(p(0,[738,288],[800,300]),1.15,1,.4);
  // villanın beyaz bahçe duvarları (doğu)
  duv(p(0,[1604,705],[1660,820],[1728,975],[1818,1040]),1.7,2,.24,1);duv(p(0,[1752,745],[1800,860],[1868,990]),1.7,2,.24,1);
  // ana yola bakan bahçeler, caminin arkası
  tel(p(0,[1015,772],[1160,768]));tel(p(0,[1225,775],[1400,772],[1420,900]));tel(p(0,[1425,910],[1430,1130],[1650,1150]));tel(p(0,[560,985],[550,1120],[640,1130]));tel(p(0,[828,985],[822,1090]));duv(p(0,[985,1190],[1010,1190]),1.1,3,.2,1);
  duv(p(0,[830,1165],[960,1172]),1.0,3,.2,1);duv(p(0,[1025,1178],[1145,1180]),1.0,3,.2,1);tel(p(0,[395,440],[600,470]));tel(p(0,[615,235],[625,455]));
  tel(p(-141.9,[845,520],[990,560]));tel(p(-141.9,[850,350],[845,520]));duv(p(-141.9,[770,560],[766,615]),1.2,1,.35);duv(p(-141.9,[850,720],[985,745]),1.0,3,.2,1);tel(p(141.5,[960,985],[1040,965],[1050,860]));
  // römork, su deposu, tekerlekli el arabası, briket yığını: birkaç avluya
  const yig=(x,y,o,f)=>{const q=piks(x,y,o);if(!insideB(q[0],q[1])&&!roadAt(q[0],q[1]))f(q[0],H(q[0],q[1]),q[1])};
  const depo=(x,y,z)=>{for(const a of[-.45,.45])for(const b of[-.45,.45])bx(l,.07,1.5,.07,x+a,y+.7,z+b,0x6d7276);bx(l,1.15,.07,1.15,x,y+1.45,z,0x7d8589);cy(l,.52,1.05,x,y+2.0,z,0x2f6ea0);cy(l,.2,.12,x,y+2.58,z,0x24567e);boxCollider(x,z,1.1,1.1,0,y,2.5)},brk=(x,y,z)=>{for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)for(let k=0;k<2;k++)bx(l,.38,.18,.18,x+j*.40+i*.2,y+.1+i*.19,z+k*.2,0x9fa09b);boxCollider(x+.8,z+.1,2,.5,0,y,.6)};
  yig(1190,1010,0,depo);yig(1395,1330,0,depo);yig(640,300,-141.9,depo);yig(985,700,0,brk);yig(870,1120,0,brk);yig(1130,1040,0,brk);yig(1290,1120,0,brk);yig(1000,1130,141.5,brk);
  const m=new THREE.Mesh(merge(l),vMat);m.castShadow=m.receiveShadow=true;scene.add(m);dondur(m)}

/* ---------- cami ---------- */
const eskiMat=()=>{const m=snowTop(new THREE.MeshLambertMaterial({vertexColors:true})),old=m.onBeforeCompile;m.onBeforeCompile=s=>{old(s);Object.assign(s.uniforms,{uNoi:U.noi,uFb:U.fb});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;'+NOISE).replace('#include <color_fragment>','#include <color_fragment>\n{vec2 q=vec2(vQ.x+vQ.z,vQ.y);diffuseColor.rgb*=(.84+.24*fb(q*.8))*(.95+.08*vn(q*13.))*(1.-.16*smoothstep(.5,.85,vn(vec2(q.x*2.4,1.7)))*smoothstep(8.,3.,vQ.y)*0.6);}')};return m};
function kemerG(w,h,t){const s=new THREE.Shape(),r=w/2;s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.lineTo(-r,0);const g=new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:6});return g}// alt ortası 0, +z'ye çıkıntı
function makeMosques(){
  const lead=0x7f8a91,tas=0xd8ccb0,ks=0xb8a98a,em=eskiMat();
  // ortak geometrileri önbellekle, klonsuz doğrudan diziye yaz (çıktı birebir aynı)
  const ni=g=>{const q=g.index?g.toNonIndexed():g;return{p:q.attributes.position.array,n:q.attributes.normal.array,u:q.attributes.uv.array,cnt:q.attributes.position.count}};
  const B_BOX=ni(gBox),B_SPH=ni(gSph),B_CONE=ni(gCone);
  const kC=new Map(),cC=new Map(),sC=new Map(),tC=new Map();
  const getK=(w,h,t)=>{const k=w+','+h+','+t;let g=kC.get(k);if(!g)kC.set(k,g=ni(kemerG(w,h,t)));return g};
  const getC=(r1,r2,h,sg,op=false)=>{const k=r1+','+r2+','+h+','+sg+','+(op?1:0);let g=cC.get(k);if(!g)cC.set(k,g=ni(new THREE.CylinderGeometry(r1,r2,h,sg,1,op)));return g};
  const getS=(n,hs)=>{const k=n+','+hs;let g=sC.get(k);if(!g)sC.set(k,g=ni(new THREE.SphereGeometry(1,n,hs,0,TAU,0,Math.PI/2)));return g};
  const getT=(R,tb,rs,ts,ar=TAU)=>{const k=R+','+tb+','+rs+','+ts+','+ar;let g=tC.get(k);if(!g)tC.set(k,g=ni(new THREE.TorusGeometry(R,tb,rs,ts,ar)));return g};
  const _M=new THREE.Matrix4(),_NM=new THREE.Matrix3(),_V=new V3(),_S=new V3(),_Q=new THREE.Quaternion(),_E=new THREE.Euler(),_C=new THREE.Color();
  const buf=bos=>({p:[],n:[],c:[],u:[],bos});
  const mPut=(o,src,x,y,z,col,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{
    if(o.bos)return;
    _M.compose(_V.set(x,y,z),_Q.setFromEuler(_E.set(rx,ry,rz)),_S.set(sx,sy,sz));
    _NM.getNormalMatrix(_M);
    const e=_M.elements,ne=_NM.elements,sp_=src.p,sn_=src.n,su_=src.u,cnt=src.cnt;
    const e0=e[0],e1=e[1],e2=e[2],e4=e[4],e5=e[5],e6=e[6],e8=e[8],e9=e[9],e10=e[10],e12=e[12],e13=e[13],e14=e[14];
    const n0=ne[0],n1=ne[1],n2=ne[2],n3=ne[3],n4=ne[4],n5=ne[5],n6=ne[6],n7=ne[7],n8=ne[8];
    _C.set(col);const cr=_C.r,cg=_C.g,cb=_C.b,op=o.p,on=o.n,oc=o.c,ou=o.u;
    for(let i=0;i<cnt;i++){
      const k=i*3,px=sp_[k],py=sp_[k+1],pz=sp_[k+2];
      op.push(e0*px+e4*py+e8*pz+e12,e1*px+e5*py+e9*pz+e13,e2*px+e6*py+e10*pz+e14);
      const nx=sn_[k],ny=sn_[k+1],nz=sn_[k+2];
      const tx=n0*nx+n3*ny+n6*nz,ty=n1*nx+n4*ny+n7*nz,tz=n2*nx+n5*ny+n8*nz;
      const nl=Math.sqrt(tx*tx+ty*ty+tz*tz)||1;
      on.push(tx/nl,ty/nl,tz/nl);
      oc.push(cr,cg,cb);
      const uk=i*2;ou.push(su_[uk],su_[uk+1]);
    }
  };
  const mMerge=o=>{
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));
    return g;
  };
  const mbx=(l,w,h,d,x,y,z,c,rx,ry,rz)=>mPut(l,B_BOX,x,y,z,c,rx,ry,rz,w,h,d);
  const msp=(l,a,b,c,x,y,z,col,rx,ry,rz)=>mPut(l,B_SPH,x,y,z,col,rx,ry,rz,a,b,c);
  const mcn=(l,r,h,x,y,z,c,rx,ry,rz)=>mPut(l,B_CONE,x,y,z,c,rx,ry,rz,r,h,r);
  const C24=getC(1,1,1,24),C16=getC(1,1,1,16),CPAB=getC(.99,1.85,1.7,8);
  const pen=(l,x,y,z,ry,w,h)=>{const a=(g,c)=>mPut(l,g,x,y,z,c,0,ry);a(getK(w+.30,h+.17,.07),0xe9e1cd);a(getK(w,h,.09),0x18242b);const cx=Math.cos(ry),sx=Math.sin(ry),b=(u,v,ww,hh)=>mbx(l,ww,hh,.03,x+cx*u+sx*.10,y+v,z-sx*u+cx*.10,0x8d8a7c,0,ry);b(0,h/2,.04,h-.06);b(0,h-w/2,w-.05,.04);b(0,(h-w/2)/2,w-.05,.04);mbx(l,w+.42,.09,.16,x+sx*.07,y-.05,z+cx*.07,ks,0,ry)};
  // h1 yoksa hepsi bir kerede; telefonda 0: yalnız çarpışma ve bahçe, 'yk' yakın model, 'ua' uzak model
  const kur=(m,h1)=>{const tam=h1===undefined,kol=tam||h1===0,l=buf(!tam&&h1!=='yk'),hero=m.hero,h=hero?6.2:7,W=m.w,D=m.d,ek=hero?3.7:0,Dg=D-ek,zc=-ek/2,cr=hero?tas:0xddd5c2;// ek: güneydeki alçak, kiremitli bölüm
    mbx(l,W,h+3,Dg,0,h/2-1.5,zc,cr);mbx(l,W+.10,1.0,Dg+.10,0,.05,zc,0x9b9080);for(const[o,t,y]of[[.24,.14,-.22],[.44,.16,-.08],[.60,.12,.06]])mbx(l,W+o,t,Dg+o,0,h+y,zc,ks);
    for(const s of[-1,1])for(const t of[-1,1])mbx(l,.42,h+1,.42,s*(W/2-.17),h/2-.5,zc+t*(Dg/2-.17),0xc9bb9b);
    const R=Math.min(W,Dg)*.41,dz=hero?zc+1.5:0;// kasnak ve kubbe
    mPut(l,C24,0,h+.62,dz,cr,0,0,0,R*1.06,1.25,R*1.06);mPut(l,C24,0,h+1.24,dz,ks,0,0,0,R*1.12,.12,R*1.12);
    const kK1=getK(.62,.90,.05),kK2=getK(.42,.74,.08);
    for(let i=0;i<12;i++){const a=i/12*TAU,px=Math.sin(a)*R*1.04,pz=dz+Math.cos(a)*R*1.04;mPut(l,kK1,px,h+.24,pz,0xe9e1cd,0,a);mPut(l,kK2,px,h+.30,pz,0x18242b,0,a)}
    const kb=(x,y,z,r,k,n)=>{mPut(l,getS(n,12),x,y,z,lead,0,0,0,r,r*k,r);if(r>2&&hero){const tg=getT(1,.008,3,9,Math.PI/2);for(let i=0;i<16;i++){const a=i/16*TAU;mPut(l,tg,x,y,z,0x6d777e,0,a,0,r,r*k,r)}}mcn(l,.09*Math.min(1,r/2.5)+.03,.25,x,y+r*k+.12,z,0xc9a24a);msp(l,.13,.13,.13,x,y+r*k+.34,z,0xc9a24a);mcn(l,.05,.8,x,y+r*k+.8,z,0xc9a24a)};
    kb(0,h+1.28,dz,R,.86,32);
    if(hero)for(let i=-1;i<=1;i++){mPut(l,C16,i*W*.315,h+.22,-D/2+1.55,cr,0,0,0,1.32,.34,1.32);kb(i*W*.315,h+.38,-D/2+1.55,1.24,.8,18)}
    // pencereler: altta ve üstte kemerli iki sıra
    const z0=zc-Dg/2,z1=zc+Dg/2;for(const s of[-1,1])for(let z=z0+2;z<z1-1;z+=2.55){pen(l,s*W/2,3.75,z,s*Math.PI/2,.86,1.7);pen(l,s*W/2,.95,z,s*Math.PI/2,.92,1.75)}
    const nx=Math.max(1,Math.floor((W-1.6)/2.5)),kz=hero?z0:z1,kr=hero?Math.PI:0;for(let i=0;i<nx;i++){const x=(i-(nx-1)/2)*2.5;pen(l,x,3.75,z0,Math.PI,.86,1.7);pen(l,x,3.75,z1,0,.86,1.7);if(Math.abs(x)>1){pen(l,x,.95,z0,Math.PI,.92,1.75);if(!hero)pen(l,x,.95,z1,0,.92,1.75)}}
    {// taç kapı
      const a=(g,c,o=0)=>mPut(l,g,0,-.05,kz+(hero?-1:1)*o,c,0,kr);a(getK(2.5,3.35,.22),0xe4dabf);a(getK(1.9,2.95,.26),0x8d7f63);a(getK(1.56,2.72,.29),0x4b2f1c);const f=hero?-1:1;mbx(l,.05,2.0,.06,0,1.0,kz+f*.31,0x2c1a0e);for(const s of[-1,1])for(const y of[.55,1.45])mbx(l,.52,.62,.05,s*.38,y,kz+f*.31,0x6a4529);mbx(l,3.2,.18,1.5,0,-.12,kz+f*.75,0xa9a292);mbx(l,2.6,.18,1.0,0,.04,kz+f*.5,0xb4ad9c);mbx(l,2.4,.42,.05,0,3.05,kz+f*.27,0x1f5a4a)}
    if(hero){const z=D/2-ek/2;mbx(l,W,5.9,ek,0,.0,z,0xcfc2a6);const t=Math.atan2(1.25,ek+.7);mbx(l,W+.8,.12,Math.hypot(ek+.7,1.25),0,3.55,z+.2,0x7d4030,t);for(let i=0;i<18;i++)mbx(l,.10,.05,Math.hypot(ek+.7,1.25)-.05,-W/2-.2+i*(W+.4)/17,3.63,z+.2,0x92503d,t);for(const s of[-1,1])pen(l,s*W/2,1.0,z,s*Math.PI/2,.8,1.4);pen(l,-W*.25,1,D/2,0,.8,1.4);pen(l,W*.25,1,D/2,0,.8,1.4)}
    // minare: kare kaide, pabuç, çokgen gövde, mukarnaslı iki şerefe
    let mx=W/2+1.15,mz=hero?-1:-D/2+1.4,minare=true;
    if(!KOY){const c=Math.cos(m.r),s=Math.sin(m.r),x1=W/2+1.15,z1=D/2-1.4,v=[[x1,-z1],[-x1,-z1],[x1,z1],[-x1,z1]].find(([u,v])=>!asfaltta(m.x+u*c+v*s,m.z-u*s+v*c,-1));if(v)[mx,mz]=v;else minare=false}
    const T=hero?28.5:25,go=0xddd2b8,ko=0x7c3a31,G=(r1,r2,y0,y1,c)=>mPut(l,getC(r2,r1,y1-y0,16),mx,(y0+y1)/2,mz,c);
    mbx(l,2.7,h+2.4,2.7,mx,h/2-1.2,mz,cr);mbx(l,2.95,.2,2.95,mx,h+.05,mz,ks);mPut(l,CPAB,mx,h+.95,mz,go,0,Math.PI/8);
    const s1=hero?14.2:12.8,s2=hero?20.2:18;G(1.0,.94,h+1.7,s1-1,go);G(.84,.79,s1+.2,s2-1,go);G(.70,.66,s2+.2,T-4.4,go);
    for(const[y,r]of[[s1,.94],[s2,.80]]){for(let i=0;i<5;i++)G(r+i*.115,r+.08+i*.125,y-1+i*.2,y-.8+i*.2,i%2?0xe8dfc8:go);const R2=r+.66;G(R2,R2,y,y+.12,ks);for(let i=0;i<16;i++){const a=(i+.5)/16*TAU;mbx(l,R2*.40,.82,.07,mx+Math.sin(a)*(R2-.06),y+.52,mz+Math.cos(a)*(R2-.06),i%2?0xe6dcc4:0xd9cdb1,0,a)}mPut(l,getT(R2-.05,.055,5,20),mx,y+.95,mz,ks,Math.PI/2);mbx(l,.55,1.5,.1,mx,y+.85,mz+r*.86,0x2a1d14)}
    const ust=T-4.4;G(.92,.92,ust-.12,ust,ks);mcn(l,.90,4.3,mx,ust+2.15,mz,lead);for(let i=0;i<3;i++)msp(l,.15-.03*i,.15-.03*i,.15-.03*i,mx,ust+4.35+i*.26,mz,0xc9a24a);
    if(hero)for(const[y,r]of[[10.1,.985],[10.9,.98],[11.7,.975],[12.5,.965],[16,.835],[16.8,.83],[17.6,.825],[18.4,.82],[22.2,.70],[23,.695]])G(r+.012,r+.012,y,y+.36,ko);
    const uz=buf(!tam&&h1!=='ua'),g8=(r1,r2,y0,y1,c)=>mPut(uz,getC(r2,r1,y1-y0,8,true),mx,(y0+y1)/2,mz,c);mbx(uz,W,h+3,D,0,h/2-1.5,0,cr);mPut(uz,getS(12,6),0,h+.7,dz,lead,0,0,0,R,R*1.05,R);g8(1.4,.95,0,s1-1,go);g8(1.55,1.55,s1-.6,s1+.9,go);g8(.84,.79,s1+.9,s2-1,go);g8(1.4,1.4,s2-.6,s2+.9,go);g8(.70,.66,s2+.9,ust,go);mcn(uz,.9,4.3,mx,ust+2.15,mz,lead);
    if(h1){const s=new THREE.Mesh(mMerge(h1=='yk'?l:uz),em);if(h1=='yk')s.castShadow=s.receiveShadow=true;s.position.set(m.x,m.y,m.z);s.rotation.y=m.r;return[s]}
    if(tam){const o=new THREE.LOD(),yk=new THREE.Mesh(mMerge(l),em),ua=new THREE.Mesh(mMerge(uz),em);yk.castShadow=yk.receiveShadow=true;o.addLevel(yk,0);o.addLevel(ua,380);o.position.set(m.x,m.y,m.z);o.rotation.y=m.r;scene.add(o);dondur(o);if(!KOY)cells.push({yol:1,I:o,x:m.x,z:m.z,min:0,far:3500})}
    const cx=Math.cos(m.r),sx=Math.sin(m.r);if(minare&&kol)boxCollider(m.x+mx*cx+mz*sx,m.z-mx*sx+mz*cx,2.7,2.7,m.r,m.y,25);
    if(hero&&kol){// bahçedeki tuğla odunluk ve mavi demir çit (yoldan görünen)
      const q=buf(),X=-9.6,Z=17.2,y=H(X,Z);mbx(q,3.4,2.3,2.5,X,y+.95,Z,0x9a5c43);mbx(q,3.9,.08,3.1,X,y+2.2,Z,0x8f9da4,.09);mbx(q,.9,1.75,.06,X-.6,y+.85,Z-1.27,0x5b4633);boxCollider(X,Z,3.4,2.5,0,y,2.2);
      for(let i=0;i<9;i++){const x=-24.4+i*1.15,z=14.6;if(roadAt(x,z))continue;const g=H(x,z);mbx(q,.05,1.1,.05,x,g+.5,z,0x2f6b9a);if(i<8){mbx(q,1.15,.04,.04,x+.57,g+.95,z,0x2f6b9a);mbx(q,1.15,.04,.04,x+.57,g+.35,z,0x2f6b9a);for(let k=1;k<6;k++)mbx(q,.02,.7,.02,x+k*.19,g+.62,z,0x3f7fae)}}
      const o2=new THREE.Mesh(mMerge(q),em);o2.castShadow=o2.receiveShadow=true;scene.add(o2);dondur(o2)}
  };
  for(const m of mosques){if(!akar()){kur(m);continue}kur(m,0);akis(m.x,m.z,0,380,()=>kur(m,'yk'));akis(m.x,m.z,380,3500,()=>kur(m,'ua'))}
}
