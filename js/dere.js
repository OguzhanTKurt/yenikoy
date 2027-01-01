// Gerçekçi dereler: arazide delik maskesi, oyulmuş yatak, akarsu gölgelendiricisi, kıyı taşı/sazı/otu, köprüler.
'use strict';
const _derBos=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);
_derBos.minFilter=_derBos.magFilter=THREE.LinearFilter;_derBos.generateMipmaps=false;_derBos.colorSpace=THREE.NoColorSpace;_derBos.needsUpdate=true;
U.derM={value:_derBos};U.derO={value:new THREE.Vector4(1e9,1e9,640,0)};

const DERE={list:[],grid:new Map(),kGrid:new Map(),mDere:new Map(),mYol:new Map(),mYama:[],kMask:[],cv:null,ctx:null,tex:null,mx:1e9,mz:1e9,kx:1e9,kz:1e9,st:0,yChunks:[],kChunks:[],kopru:[]};
const _dr={su:0,dip:0,y:0,en:0,d:0};
const _v1=(s,sd)=>{const x=s/14,k=Math.floor(x),f=x-k,u=f*f*(3-2*f);return lerp(hash(k,sd),hash(k+1,sd),u)};
const _fb1=(s,sd)=>_v1(s,sd)*.65+_v1(s*2.3,sd+19)*.35;

/* ---------- göl kotu (arazi hafif üstte olsa da yakın göl hücresinin kotu) ---------- */
function _golKot(x,z){
  const i=Math.floor((x-X0)/ST),j=Math.floor((z-Z0)/ST);if(i<0||j<0||i>=NX-1||j>=NZ-1)return 0;
  let m=0;for(let b=-1;b<=2&&!m;b++)for(let a=-1;a<=2&&!m;a++){const I=i+a,J=j+b;if(I>=0&&J>=0&&I<NX&&J<NZ)m=lakeM[J*NX+I]}
  if(!m||KOY&&x>3600&&x<4560&&z<-7545-(x-4030)*.2)return 0;
  return W.L[m-1];
}

/* ---------- köprü tabliye sorgusu (40 m ızgara, sıfır yeni nesne) ---------- */
function kopruAt(x,z){
  const l=DERE.kGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(!l)return null;
  let best=null,bd=1e9;
  for(let n=0;n<l.length;n++){
    const k=l[n],st=k.st,last=st.length-2;
    for(let m=0;m<=last;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
      const u=((x-A.x)*dx+(z-A.z)*dz)/l2;
      if((m==0?u<0:u<-.06)||(m==last?u>1:u>1.06))continue;
      const t=clamp(u,0,1),px=A.x+dx*t,pz=A.z+dz*t,rx=lerp(A.rx,B.rx,t),rz=lerp(A.rz,B.rz,t);
      const e=(x-px)*rx+(z-pz)*rz,ae=Math.abs(e);if(ae>k.hb)continue;
      const d2=(x-px)*(x-px)+(z-pz)*(z-pz);
      if(d2<bd){bd=d2;const y0=lerp(A.y0,B.y0,t),cs=lerp(A.cs,B.cs,t);best=y0+cs*e-(ae>k.rw*.5?.03:0)}
    }
  }
  return best;
}

/* ---------- dere sorgusu (40 m ızgara, sıfır yeni nesne) ---------- */
function dereAt(x,z){
  const l=DERE.grid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(!l)return 0;
  let hit=0,by=1e9,bsu=0,bdip=0,ben=0,bd=0;
  for(let m=0;m<l.length;m++){
    const s=l[m],r=s.r,dx=s.dx,dz=s.dz,t=clamp(((x-s.x0)*dx+(z-s.z0)*dz)/s.l2,0,1);
    const ex=x-s.x0-dx*t,ez=z-s.z0-dz*t,d2=ex*ex+ez*ez;if(d2>=r.delYari2)continue;
    const i=s.i,d=Math.sqrt(d2),su=lerp(r.su[i],r.su[i+1],t),dip=lerp(r.dip[i],r.dip[i+1],t);
    const nx=lerp(r.Nn[i][0],r.Nn[i+1][0],t),nz=lerp(r.Nn[i][1],r.Nn[i+1][1],t),sag=ex*nx+ez*nz>=0;
    const rim=(sag?lerp(r.HR[i],r.HR[i+1],t):lerp(r.HL[i],r.HL[i+1],t))+.02;
    const mf=sag?lerp(r.mFR[i],r.mFR[i+1],t):lerp(r.mFL[i],r.mFL[i+1],t);
    const my=sag?lerp(r.mYR[i],r.mYR[i+1],t):lerp(r.mYL[i],r.mYL[i+1],t);
    const midD=r.yari+r.kiyi*mf,yToe=su-r.toeD,yMid=lerp(yToe,rim,my);
    let y;
    if(d<=r.sig)y=lerp(dip,su-r.derin*.62,d/(r.sig||1));
    else if(d<=r.yari)y=lerp(su-r.derin*.62,yToe,(d-r.sig)/((r.yari-r.sig)||1));
    else if(d<=midD)y=lerp(yToe,yMid,(d-r.yari)/((midD-r.yari)||1));
    else y=lerp(yMid,rim,(d-midD)/((r.delYari-midD)||1));
    if(!hit||y<by){hit=1;by=y;bsu=su;bdip=dip;ben=r.en;bd=d}
  }
  if(!hit)return 0;
  _dr.su=bsu;_dr.dip=bdip;_dr.y=by;_dr.en=ben;_dr.d=bd;return _dr;
}

/* ---------- dere ve yol alt parçalarını kaba 256 m ızgaraya dizme ---------- */
function _kabaDiz(grid,p,w){
  const SZ=256,pad=w*.5+2;
  for(let i=0;i<p.length-1;i+=15){
    const sub=p.slice(i,Math.min(p.length,i+16));if(sub.length<2)continue;
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(const q of sub){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]}
    const o={p:sub,w,x0:x0-pad,x1:x1+pad,z0:z0-pad,z1:z1+pad,m:0};
    for(let a=Math.floor(o.x0/SZ);a<=Math.floor(o.x1/SZ);a++)for(let b=Math.floor(o.z0/SZ);b<=Math.floor(o.z1/SZ);b++){
      const k=a*1000+b;(grid.get(k)||grid.set(k,[]).get(k)).push(o);
    }
  }
}

/* ---------- arazide delik maskesi (640x640 m, 1024x1024 px, 0,625 m/px) ---------- */
function dereMaske(x,z,force){
  const glbVar=!!(window.GLB&&GLB.araziKesVar);
  if(!DERE.list.length&&!glbVar)return;
  if(!DERE.cv){
    const cv=DERE.cv=document.createElement('canvas');cv.width=cv.height=1024;
    DERE.ctx=cv.getContext('2d');DERE.ctx.fillStyle='#000';DERE.ctx.fillRect(0,0,1024,1024);
    const tx=DERE.tex=new THREE.CanvasTexture(cv);
    tx.generateMipmaps=false;tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.flipY=false;tx.colorSpace=THREE.NoColorSpace;tx.needsUpdate=true;
    U.derM.value=tx;
  }
  if(force||Math.hypot(x-DERE.kx,z-DERE.kz)>40){
    DERE.kx=x;DERE.kz=z;const k=U.uzak||1;
    for(let i=0;i<DERE.kChunks.length;i++){const c=DERE.kChunks[i];c.m.visible=Math.hypot(c.x-x,c.z-z)<1600*k}
  }
  if(!force&&Math.hypot(x-DERE.mx,z-DERE.mz)<=90)return;
  const mx=Math.round(x/.625)*.625,mz=Math.round(z/.625)*.625,g=DERE.ctx,SZ=256;
  DERE.mx=mx;DERE.mz=mz;
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#000';g.fillRect(0,0,1024,1024);
  g.setTransform(1.6,0,0,1.6,(320-mx)*1.6,(320-mz)*1.6);g.lineCap=g.lineJoin='round';
  const x0=mx-336,x1=mx+336,z0=mz-336,z1=mz+336,a0=Math.floor(x0/SZ),a1=Math.floor(x1/SZ),b0=Math.floor(z0/SZ),b1=Math.floor(z1/SZ);
  const ciz=(grid,col,bx0=x0,bx1=x1,bz0=z0,bz1=z1)=>{
    const st=++DERE.st,ga0=Math.floor(bx0/SZ),ga1=Math.floor(bx1/SZ),gb0=Math.floor(bz0/SZ),gb1=Math.floor(bz1/SZ);
    g.strokeStyle=col;
    for(let a=ga0;a<=ga1;a++)for(let b=gb0;b<=gb1;b++){
      const l=grid.get(a*1000+b);if(!l)continue;
      for(let i=0;i<l.length;i++){
        const o=l[i];if(o.m==st||o.x1<bx0||o.x0>bx1||o.z1<bz0||o.z0>bz1)continue;o.m=st;
        g.lineWidth=o.w;g.beginPath();const p=o.p;g.moveTo(p[0][0],p[0][1]);
        for(let j=1;j<p.length;j++)g.lineTo(p[j][0],p[j][1]);g.stroke();
      }
    }
  };
  ciz(DERE.mDere,'#fff');ciz(DERE.mYol,'#000');
  if(DERE.mYama.length){
    g.fillStyle='#000';
    for(let i=0;i<DERE.mYama.length;i++){const y=DERE.mYama[i];if(y.x+y.R<x0||y.x-y.R>x1||y.z+y.R<z0||y.z-y.R>z1)continue;g.beginPath();g.arc(y.x,y.z,y.R,0,TAU);g.fill()}
  }
  // köprü altından dere kesintisiz geçsin: c<4 köprü boyunca dereyi yeniden beyaza boya
  for(let i=0;i<DERE.kMask.length;i++){
    const k=DERE.kMask[i];if(k.x1<x0||k.x0>x1||k.z1<z0||k.z0>z1)continue;
    const st=k.st,w=k.hb+1.2;g.save();g.beginPath();
    for(let m=0;m<st.length;m++){const q=st[m],px=q.x-q.rx*w,pz=q.z-q.rz*w;m?g.lineTo(px,pz):g.moveTo(px,pz)}
    for(let m=st.length-1;m>=0;m--){const q=st[m];g.lineTo(q.x+q.rx*w,q.z+q.rz*w)}
    g.closePath();g.clip();ciz(DERE.mDere,'#fff',k.x0,k.x1,k.z0,k.z1);g.restore();
  }
  // GLB boolean arazi kesim poligonlarını beyaza boya (terrain shader discard eder)
  if(window.GLB&&GLB.maskeCiz)GLB.maskeCiz(g,x0,x1,z0,z1);
  DERE.tex.needsUpdate=true;U.derO.value.set(mx,mz,640,1);
  const wx0=mx-306,wx1=mx+306,wz0=mz-306,wz1=mz+306;
  for(let i=0;i<DERE.yChunks.length;i++){
    const c=DERE.yChunks[i],v=c.x1>=wx0&&c.x0<=wx1&&c.z1>=wz0&&c.z0<=wz1;c.b.visible=c.w.visible=v;
  }
}

/* ---------- yatak gölgelendiricisi (ortak arazi rengi + yumuşak yuvarlak çakıl) ---------- */
function yatakMat(){
  const m=new THREE.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uMask:U.mask,uVil:U.vil,uZone:U.zone,uHasZone:U.hasZone,uSnow:U.snow,uNoi:U.noi,uFb:U.fb,uDerO:U.derO});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNn;varying vec2 vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNn=normal;vD=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNn;varying vec2 vD;uniform sampler2D uMask,uVil,uZone;uniform float uSnow,uHasZone;uniform vec4 uDerO;'+NOISE+`
    vec4 ckl(vec2 p,float sc,float sd,vec3 bg){
      vec2 gp=p*sc,gi=floor(gp),gf=fract(gp);
      vec3 fCol=bg,bCol=bg;float fCov=0.,fZ=-1.,bZ=-1.;
      for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
        vec2 id=gi+vec2(i,j),ctr=vec2(i,j)+.14+.72*h2(id+sd),dv=gf-ctr;
        float ang=h1(id+sd+3.1)*6.283,asp=.68+.30*h1(id+sd+7.7),ca=cos(ang),sa=sin(ang);
        vec2 e=vec2(dv.x*ca-dv.y*sa,(dv.x*sa+dv.y*ca)/asp);
        float rad=.24+.24*h1(id+sd+11.3),u=length(e)/rad;
        if(u<1.){
          float cov=1.-smoothstep(.58,1.,u),z=h1(id+sd+19.7);
          float t1=h1(id+sd+29.3),t2=h1(id+sd+41.1);
          vec3 tc=mix(S(.38,.37,.35),S(.49,.45,.38),t1);
          tc=mix(tc,S(.41,.34,.27),smoothstep(.62,.95,t2)*.50);
          tc*=.86+.18*(1.-u*u);
          if(z>fZ){if(fZ>bZ){bZ=fZ;bCol=mix(bCol,fCol,fCov);}fZ=z;fCol=tc;fCov=cov;}
          else if(z>bZ){bZ=z;bCol=mix(bg,tc,cov);}
        }
      }
      return vec4(mix(bCol,fCol,fCov),max(fCov,step(0.,bZ)));
    }`)
    .replace('#include <color_fragment>',`{
      vec2 p=vP.xz,dp=p-uDerO.xy;if(uDerO.w<.5||max(abs(dp.x),abs(dp.y))>uDerO.z*.5-19.5)discard;
      float dist=length(vP-cameraPosition),vH=vD.x,vLip=vD.y;vec3 n=normalize(vNn);float sl=1.-n.y;
      vec3 cim=vec3(0.);float fine0=.5;
      if(vLip>.01){${araziRenk(false)}cim=c;fine0=fine;}else if(dist<120.)fine0=vn(p*.9)*.6+vn(p*3.7)*.4;
      vec3 top=mix(S(.53,.44,.32),S(.43,.35,.25),fb(p*.42))*(.86+.26*vn(p*3.1));
      vec3 cam=mix(S(.25,.21,.16),S(.18,.15,.11),vn(p*2.6));
      vec3 kum=mix(S(.42,.38,.31),S(.34,.30,.24),fb(p*1.2))*(.92+.16*vn(p*4.5));
      vec3 cak=mix(kum,mix(S(.39,.37,.33),S(.46,.42,.36),fb(p*.55)),.45);
      if(dist<25.&&vH<.24){
        float kumM=smoothstep(.42,.68,fb(p*.16+3.7)),wL=(1.-smoothstep(14.,25.,dist))*(1.-kumM),wS=(1.-smoothstep(5.,13.,dist))*(1.-kumM);
        vec3 pb=kum;
        if(wS>.01){vec4 sm1=ckl(p,16.5,11.3,kum);pb=mix(pb,sm1.rgb,wS*.85);}
        if(wL>.01){vec4 lg1=ckl(p,4.6,3.7,pb);pb=mix(pb,lg1.rgb,wL);}
        cak=mix(cak,pb,max(wL,wS));
      }
      float wet=1.-smoothstep(-.04,.18+(vn(p*1.8)-.5)*.09,vH),sub=1.-smoothstep(-.08,.06,vH);
      vec3 c=mix(top,cam,wet);c=mix(c,cak*(.80+.20*smoothstep(-.22,.05,vH)),sub);
      float grM=smoothstep(.10,.82,vLip+(fine0-.5)*.18)*smoothstep(.01,.09,vH);
      c=mix(c,cim,grM);
      if(uSnow>.005){float sn=uSnow*(1.-smoothstep(.25,.62,sl+(fine0-.5)*.2))*(.86+.14*vn(p*.4))*smoothstep(.02,.14,vH);c=mix(c,vec3(.82,.87,.95),clamp(sn,0.,.97));}
      diffuseColor.rgb=c;
    }`);
  };
  return m;
}

/* ---------- dere suyu gölgelendiricisi (yakın ve uzak şerit aynı görünüm, göle yumuşak karışım) ---------- */
function dereSuMat(yakin){
  return new THREE.ShaderMaterial({
    uniforms:{t:U.t,sunD:U.sunD,sunC:U.sunC,skyC:U.skyC,horC:U.horC,fogD:U.fogD,uNoi:U.noi,uFb:U.fb,uDerO:U.derO},
    transparent:true,depthWrite:false,polygonOffset:!yakin,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide,
    vertexShader:yakin
      ?`attribute vec4 dat;attribute float gol;varying vec3 p;varying vec2 u;varying vec4 vD;varying float vG;void main(){p=position;u=uv;vD=dat;vG=gol;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`
      :`attribute vec3 cls;varying vec3 p;varying vec2 u;varying float hw;void main(){p=position;u=uv;hw=cls.y;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`${yakin?'varying vec4 vD;varying float vG;':'varying float hw;'}varying vec3 p;varying vec2 u;uniform float t,fogD;uniform vec3 sunD,sunC,skyC,horC;uniform vec4 uDerO;${NOISE}
    void main(){
      vec2 dp=p.xz-uDerO.xy;float lim=uDerO.z*.5-20.;bool inW=uDerO.w>.5&&max(abs(dp.x),abs(dp.y))<lim;
      ${yakin?'if(!inW)discard;':'if(inW)discard;'}
      vec3 v=normalize(cameraPosition-p);float d=length(cameraPosition-p);
      ${yakin
        ?`float dep=max(vD.x,0.),eg=vD.y,gl=vG;vec2 fw=normalize(vD.zw+vec2(1e-5,0.));vec2 rt=vec2(-fw.y,fw.x);
          vec2 q1=vec2(u.x*1.85,(u.y-t)*1.65),q2=vec2(u.x*3.4-u.y*.35,(u.y-t*1.28)*2.85);`
        :`float ef=clamp(1.-abs(u.x)/max(hw,.1),0.,1.),dep=ef*clamp(.25+hw*.1,.3,1.3),eg=.01,gl=1.;vec2 fw=vec2(0.,1.),rt=vec2(1.,0.);
          vec2 q1=vec2(u.x*1.85,u.y*1.6-t*1.25),q2=vec2(u.x*3.3-u.y*.3,u.y*2.8-t*2.1);`}
      float k=1./(1.+d*.012);
      vec2 g1=vec2(vn(q1)-vn(q1+vec2(.22,0.)),vn(q1)-vn(q1+vec2(0.,.22)))*.42;
      vec2 g2=vec2(vn(q2)-vn(q2+vec2(.16,0.)),vn(q2)-vn(q2+vec2(0.,.16)))*.26;
      vec2 g=g1+g2;vec2 gn=rt*g.x+fw*g.y;
      vec3 n=normalize(vec3(gn.x*k,1.,gn.y*k));
      float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);
      vec3 lit=sunC*.78+skyC*.55+horC*.15;
      float td=1.-exp(-dep*2.6);
      vec3 body=mix(vec3(.14,.21,.16),vec3(.028,.072,.060),td)*lit;
      vec3 c=mix(body,mix(horC,skyC,clamp(r.y*1.6,0.,1.)),clamp(f*.88,0.,1.));
      c+=sunC*pow(max(dot(r,sunD),0.),260.)*2.6;
      float fn1=vn(q1*2.7+vec2(1.7,.9)),fn2=vn(q2*3.6+vec2(4.3,2.1)),fp=fn1*.55+fn2*.45;
      float kiyi=(1.-smoothstep(.02,.16,dep))*smoothstep(.0,.02,dep)*smoothstep(.58,.78,fp);
      float hizK=smoothstep(.012,.055,eg)*smoothstep(.50,.73,fp)*smoothstep(.02,.12,dep);
      float tasK=smoothstep(.66,.84,fn1*fn2*1.45)*(1.-smoothstep(.04,.35,dep))*.38;
      float kop=clamp(kiyi*.52+hizK*.5+tasK,0.,.82)*(1.-smoothstep(15.,240.,d))*gl;
      c=mix(c,vec3(.82,.86,.88)*lit,kop);
      c=mix(c,horC,1.-exp(-fogD*fogD*d*d));
      float al=${yakin
        ?'clamp(mix(.30,.92,td)+f*.48+kop*.45,0.,.96)*smoothstep(.0,.018,dep)*gl'
        :'clamp(mix(.30,.92,td)+f*.45+kop*.35,0.,.95)*smoothstep(.0,.65,hw-abs(u.x)+(vn(p.xz*1.4)-.5)*.45)'};
      gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
}

/* ---------- dere kurulumu: kesitler, ızgaralar, yatak/su ağları, köprüler ---------- */
function dereKur(){
  if(!W.wat||!W.wat.length)return;
  const CH=600,bMap=new Map(),wMap=new Map(),ym=yatakMat(),sm_=dereSuMat(true);
  const getCh=(M,k)=>{let o=M.get(k);if(!o)M.set(k,o={p:[],n:[],u:[],d:[],g:[],i:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});return o};
  const bnd=(o,x,z)=>{if(x<o.x0)o.x0=x;if(x>o.x1)o.x1=x;if(z<o.z0)o.z0=z;if(z>o.z1)o.z1=z};
  const hNor=(x,z)=>{const gx=(H(x-1,z)-H(x+1,z))*.5,gz=(H(x,z-1)-H(x,z+1))*.5,l=Math.hypot(gx,1,gz);return[gx/l,1/l,gz/l]};

  for(let rNo=0;rNo<W.wat.length;rNo++){
    const rawW=W.wat[rNo],en=rawW[0],yari=en*.5,raw=pts(rawW,1);if(raw.length<2)continue;
    if(H(raw[0][0],raw[0][1])<H(raw[raw.length-1][0],raw[raw.length-1][1]))raw.reverse();
    const RL=[0];for(let i=1;i<raw.length;i++)RL.push(RL[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
    const tot=RL[RL.length-1];if(tot<2)continue;
    const N=Math.max(2,Math.round(tot/2.5)),ds=tot/N,P=[],S=new Float32Array(N+1);
    let ri=0;
    for(let i=0;i<=N;i++){
      const s=i*ds;S[i]=s;while(ri<RL.length-2&&RL[ri+1]<s)ri++;
      const f=(s-RL[ri])/((RL[ri+1]-RL[ri])||1);P.push([lerp(raw[ri][0],raw[ri+1][0],f),lerp(raw[ri][1],raw[ri+1][1],f)]);
    }
    const T=[],Nn=[];
    for(let i=0;i<=N;i++){
      const a=P[Math.max(0,i-1)],b=P[Math.min(N,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
      T.push([tx,tz]);Nn.push([-tz,tx]);
    }
    const drop=clamp(.22+en*.035,.28,.8),kiyi=drop*1.25+.25,delYari=yari+kiyi,delEn=en+2*kiyi;
    const sig=yari*.55,lip=1.15,derin=clamp(.25+en*.05,.3,1.3),toeD=Math.min(.11,derin*.28);
    const HL=new Float32Array(N+1),HR=new Float32Array(N+1),lowB=new Float32Array(N+1),rawSu=new Float32Array(N+1);
    const mFL=new Float32Array(N+1),mFR=new Float32Array(N+1),mYL=new Float32Array(N+1),mYR=new Float32Array(N+1);
    for(let i=0;i<=N;i++){
      const[cx,cz]=P[i],[nx,nz]=Nn[i],hc=H(cx,cz),hl=H(cx-nx*delYari,cz-nz*delYari),hr=H(cx+nx*delYari,cz+nz*delYari);
      HL[i]=hl;HR[i]=hr;lowB[i]=Math.min(hl,hr);rawSu[i]=Math.min(hc,hl,hr)-drop;
      mFL[i]=.34+.32*_fb1(S[i],rNo*17+3);mYL[i]=.28+.36*_fb1(S[i],rNo*17+11);
      mFR[i]=.34+.32*_fb1(S[i],rNo*17+23);mYR[i]=.28+.36*_fb1(S[i],rNo*17+31);
    }
    const ps=new Float64Array(N+2);for(let i=0;i<=N;i++)ps[i+1]=ps[i]+rawSu[i];
    const win=Math.max(1,Math.round(25/ds)),su=new Float32Array(N+1),dip=new Float32Array(N+1);
    for(let i=0;i<=N;i++){const a=Math.max(0,i-win),b=Math.min(N,i+win);su[i]=Math.min((ps[b+1]-ps[a])/(b-a+1),lowB[i]-.12);dip[i]=su[i]-derin}
    const egim=new Float32Array(N+1),tau=new Float32Array(N+1),dLk=new Float32Array(N+1),golF=new Float32Array(N+1);
    for(let i=0;i<=N;i++){
      const a=Math.max(0,i-3),b=Math.min(N,i+3);egim[i]=Math.abs(su[a]-su[b])/Math.max(1,S[b]-S[a]);
      if(i){const sp=clamp(.4+egim[i]*18,.4,1.6);tau[i]=tau[i-1]+ds/sp}
      const[cx,cz]=P[i],lk=lakeAt(cx,cz),gk=_golKot(cx,cz);
      dLk[i]=lk>0||(gk>0&&gk>=su[i]-.05)?0:99;
    }
    for(let i=1;i<=N;i++)if(dLk[i-1]+ds<dLk[i])dLk[i]=dLk[i-1]+ds;
    for(let i=N-1;i>=0;i--)if(dLk[i+1]+ds<dLk[i])dLk[i]=dLk[i+1]+ds;
    for(let i=0;i<=N;i++)golF[i]=sm(0,6,dLk[i]);

    const riv={en,yari,kiyi,delYari,delYari2:delYari*delYari,delEn,sig,lip,derin,toeD,P,S,T,Nn,HL,HR,mFL,mFR,mYL,mYR,su,dip,egim,tau,golF};
    DERE.list.push(riv);
    _kabaDiz(DERE.mDere,raw,delEn);

    // 40 m dere ızgarası + çimen engelleyici wGrid (dereye dik iki eksende, yeni kıyı dahil)
    const pad=delYari+1,wHw=delYari+lip+.3;
    for(let i=0;i<N;i++){
      const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,seg={r:riv,i,x0:a[0],z0:a[1],dx,dz,l2};
      const x0=Math.min(a[0],b[0])-pad,x1=Math.max(a[0],b[0])+pad,z0=Math.min(a[1],b[1])-pad,z1=Math.max(a[1],b[1])+pad;
      for(let ci=Math.floor(x0/40);ci<=Math.floor(x1/40);ci++)for(let cj=Math.floor(z0/40);cj<=Math.floor(z1/40);cj++){
        const gk=ci*1000+cj;(DERE.grid.get(gk)||DERE.grid.set(gk,[]).get(gk)).push(seg);
      }
      const len=Math.sqrt(l2),ux=dx/len,uz=dz/len,nx=-uz,nz=ux;
      for(let s=0;s<=len+.01;s+=1){const bx0=a[0]+ux*s,bz0=a[1]+uz*s;for(let e=-wHw;e<=wHw+.01;e+=1)wGrid.set(Math.floor((bx0+nx*e)/2)*10000+Math.floor((bz0+nz*e)/2),1)}
    }

    // yatak kesiti (11 nokta/kesit: dış dudak -4 cm, delik kenarı +2 cm, değişken orta şev, su çizgisi, sığ dip, derin dip)
    const L11=[1,1,0,0,0,0,0,0,0,1,1];
    const BX=new Float32Array((N+1)*11),BY2=new Float32Array((N+1)*11),BZ=new Float32Array((N+1)*11);
    for(let i=0;i<=N;i++){
      const[cx,cz]=P[i],[nx,nz]=Nn[i],sy=su[i],dy=dip[i],yToe=sy-toeD,o=i*11;
      const eMidL=yari+kiyi*mFL[i],eMidR=yari+kiyi*mFR[i];
      const E11=[-(delYari+lip),-delYari,-eMidL,-yari,-sig,0,sig,yari,eMidR,delYari,delYari+lip];
      for(let j=0;j<11;j++){
        const x=cx+nx*E11[j],z=cz+nz*E11[j];let y;
        if(j==0||j==10)y=H(x,z)-.04;
        else if(j==1||j==9){const rd=roadAt(x,z);y=(j==1?HL[i]:HR[i])+(rd&&rd[5]>=4?-.02:.02)}
        else if(j==2)y=lerp(yToe,HL[i]+.02,mYL[i]);
        else if(j==8)y=lerp(yToe,HR[i]+.02,mYR[i]);
        else if(j==3||j==7)y=yToe;
        else if(j==4||j==6)y=sy-derin*.62;
        else y=dy;
        BX[o+j]=x;BY2[o+j]=y;BZ[o+j]=z;
      }
    }
    const BNX=new Float32Array((N+1)*11),BNY=new Float32Array((N+1)*11),BNZ=new Float32Array((N+1)*11);
    for(let i=0;i<=N;i++){
      const i0=Math.max(0,i-1),i1=Math.min(N,i+1);
      for(let j=0;j<11;j++){
        const k=i*11+j;
        if(j<=1||j>=9){const hn=hNor(BX[k],BZ[k]);BNX[k]=hn[0];BNY[k]=hn[1];BNZ[k]=hn[2];continue}
        const a=i*11+j-1,b=i*11+j+1,c=i0*11+j,d=i1*11+j;
        const ux=BX[b]-BX[a],uy=BY2[b]-BY2[a],uz=BZ[b]-BZ[a],vx=BX[d]-BX[c],vy=BY2[d]-BY2[c],vz=BZ[d]-BZ[c];
        let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1;
        if(ny<0){nx=-nx;ny=-ny;nz=-nz}
        BNX[k]=nx/nl;BNY[k]=ny/nl;BNZ[k]=nz/nl;
      }
    }

    // yatak ve yakın su şeritlerini 600 m karelere bölerek ör
    const ext=Math.min(.22,kiyi*.35),E7=[-(yari+ext),-yari,-sig,0,sig,yari,yari+ext],D7=[0,toeD,derin*.62,derin,derin*.62,toeD,0];
    let curB=null,prevB=0,curW=null,prevW=0;
    const emitB=(o,i)=>{
      const st=o.p.length/3,b=i*11,sy=su[i];
      for(let j=0;j<11;j++){const k=b+j,x=BX[k],y=BY2[k],z=BZ[k];o.p.push(x,y,z);o.n.push(BNX[k],BNY[k],BNZ[k]);o.u.push(y-sy,L11[j]);bnd(o,x,z)}
      return st;
    };
    const emitW=(o,i)=>{
      const st=o.p.length/3,[cx,cz]=P[i],[nx,nz]=Nn[i],[tx,tz]=T[i],sy=su[i],tu=tau[i],eg=egim[i],gf=golF[i];
      for(let j=0;j<7;j++){const x=cx+nx*E7[j],z=cz+nz*E7[j];o.p.push(x,sy,z);o.u.push(E7[j],tu);o.d.push(D7[j],eg,tx,tz);o.g.push(gf);bnd(o,x,z)}
      return st;
    };
    const bag=(o,a,b,m)=>{for(let j=0;j<m-1;j++)o.i.push(a+j,a+j+1,b+j,a+j+1,b+j+1,b+j)};
    for(let i=0;i<=N;i++){
      const key=Math.floor(P[i][0]/CH)+','+Math.floor(P[i][1]/CH),ob=getCh(bMap,key),ow=getCh(wMap,key);
      if(curB&&curB!==ob){const s=emitB(curB,i);bag(curB,prevB,s,11);prevB=emitB(ob,i)}else{const s=emitB(ob,i);if(curB)bag(ob,prevB,s,11);prevB=s}
      if(curW&&curW!==ow){const s=emitW(curW,i);bag(curW,prevW,s,7);prevW=emitW(ow,i)}else{const s=emitW(ow,i);if(curW)bag(ow,prevW,s,7);prevW=s}
      curB=ob;curW=ow;
    }
  }

  for(const[key,ob]of bMap){
    const ow=wMap.get(key),gb=new THREE.BufferGeometry(),gw=new THREE.BufferGeometry();
    gb.setAttribute('position',new THREE.Float32BufferAttribute(ob.p,3));gb.setAttribute('normal',new THREE.Float32BufferAttribute(ob.n,3));gb.setAttribute('uv',new THREE.Float32BufferAttribute(ob.u,2));gb.setIndex(ob.i);gb.computeBoundingSphere();
    gw.setAttribute('position',new THREE.Float32BufferAttribute(ow.p,3));gw.setAttribute('uv',new THREE.Float32BufferAttribute(ow.u,2));gw.setAttribute('dat',new THREE.Float32BufferAttribute(ow.d,4));gw.setAttribute('gol',new THREE.Float32BufferAttribute(ow.g,1));gw.setIndex(ow.i);gw.computeBoundingSphere();
    const mb=new THREE.Mesh(gb,ym),mw=new THREE.Mesh(gw,sm_);
    mb.receiveShadow=true;mb.visible=mw.visible=false;mw.renderOrder=1;
    scene.add(mb,mw);dondur(mb);dondur(mw);
    DERE.yChunks.push({b:mb,w:mw,x0:Math.min(ob.x0,ow.x0),x1:Math.max(ob.x1,ow.x1),z0:Math.min(ob.z0,ow.z0),z1:Math.max(ob.z1,ow.z1)});
  }

  // maske için yolları kaba ızgaraya diz ve 1024x1024 maske tuvalini kur
  if(YOL){
    for(const r of YOL.L)if(!r._kopru)_kabaDiz(DERE.mYol,r.p,r.c<4?r.w+2*SEV:r.w);
    DERE.mYama=YOL.yama||[];
  }
  const cv=DERE.cv=document.createElement('canvas');cv.width=cv.height=1024;
  DERE.ctx=cv.getContext('2d');DERE.ctx.fillStyle='#000';DERE.ctx.fillRect(0,0,1024,1024);
  const tx=DERE.tex=new THREE.CanvasTexture(cv);
  tx.generateMipmaps=false;tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.flipY=false;tx.colorSpace=THREE.NoColorSpace;tx.needsUpdate=true;
  U.derM.value=tx;

  kopruKur();
}

/* ---------- köprüler (kapalı kutu tabliye <=2,5 m parçalar) ve tarla yolu büzleri (1 km parçalar) ---------- */
function _quad(l,A,B,C2,D,col){
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C2[0]-A[0],vy=C2[1]-A[1],vz=C2[2]-A[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  const g=new THREE.BufferGeometry(),K=C(col),ps=[],ns=[],cs=[],uv=[];
  for(const q of[A,B,C2,A,C2,D]){ps.push(q[0],q[1],q[2]);ns.push(nx,ny,nz);cs.push(K.r,K.g,K.b);uv.push(0,0)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  l.push(g);
}
function _yolSerit(p,seg,u,len){
  const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const tot=L[L.length-1],sC=L[seg]+u*(L[seg+1]-L[seg]),s0=sC-len*.5,s1=sC+len*.5,M=Math.max(2,Math.ceil(len/2.5));
  const atS=s=>{
    if(s<=0){const dx=p[1][0]-p[0][0],dz=p[1][1]-p[0][1],l=Math.hypot(dx,dz)||1;return[p[0][0]+dx/l*s,p[0][1]+dz/l*s]}
    if(s>=tot){const n=p.length-1,dx=p[n][0]-p[n-1][0],dz=p[n][1]-p[n-1][1],l=Math.hypot(dx,dz)||1;return[p[n][0]+dx/l*(s-tot),p[n][1]+dz/l*(s-tot)]}
    let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m]<=s?a=m:b=m}
    const f=(s-L[a])/((L[b]-L[a])||1);return[lerp(p[a][0],p[b][0],f),lerp(p[a][1],p[b][1],f)];
  };
  const P=[];for(let m=0;m<=M;m++)P.push(atS(lerp(s0,s1,m/M)));
  const st=[];
  for(let m=0;m<=M;m++){
    const a=P[Math.max(0,m-1)],b=P[Math.min(M,m+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    st.push({x:P[m][0],z:P[m][1],tx,tz,rx:-tz,rz:tx,y0:0,cs:0});
  }
  return st;
}
function kopruKur(){
  if(!YOL||!DERE.list.length)return;
  const aday=[];
  for(let ri=0;ri<YOL.L.length;ri++){
    const r=YOL.L[ri],p=r.p;if(r._kopru||r.br<0)continue;
    for(let j=0;j<p.length-1;j++){
      const ax=p[j][0],az=p[j][1],bx2=p[j+1][0],bz2=p[j+1][1],rdx=bx2-ax,rdz=bz2-az,rl=Math.hypot(rdx,rdz);if(rl<.2)continue;
      const x0=Math.min(ax,bx2)-2,x1=Math.max(ax,bx2)+2,z0=Math.min(az,bz2)-2,z1=Math.max(az,bz2)+2,seen=new Set();
      for(let ci=Math.floor(x0/40);ci<=Math.floor(x1/40);ci++)for(let cj=Math.floor(z0/40);cj<=Math.floor(z1/40);cj++){
        const l=DERE.grid.get(ci*1000+cj);if(!l)continue;
        for(let m=0;m<l.length;m++){
          const s=l[m];if(seen.has(s))continue;seen.add(s);
          const den=rdx*s.dz-rdz*s.dx;if(Math.abs(den)<1e-6)continue;
          const qx=s.x0-ax,qz=s.z0-az,u=(qx*s.dz-qz*s.dx)/den,v=(qx*rdz-qz*rdx)/den;
          if(u<0||u>1||v<0||v>1)continue;
          const ix=ax+rdx*u,iz=az+rdz*u;if(lakeAt(ix,iz))continue;
          const rtx=rdx/rl,rtz=rdz/rl,wl=Math.sqrt(s.l2)||1,wtx=s.dx/wl,wtz=s.dz/wl;
          const sinA=Math.max(.35,Math.abs(rtx*wtz-rtz*wtx)),ew=s.r.delEn;
          const len=clamp(ew/sinA+2,5,52),su=lerp(s.r.su[s.i],s.r.su[s.i+1],v),dip=lerp(s.r.dip[s.i],s.r.dip[s.i+1],v);
          aday.push({x:ix,z:iz,ri,seg:j,u,c:r.c,rw:r.w,ew,len,tx:rtx,tz:rtz,wtx,wtz,su,dip});
        }
      }
    }
  }
  aday.sort((a,b)=>a.c-b.c||b.ew-a.ew);
  const L=[];
  for(const k of aday){
    let e=null;
    for(let i=0;i<L.length;i++){
      const o=L[i],d=Math.hypot(k.x-o.x,k.z-o.z);
      if(d<6||(k.ri==o.ri&&(k.seg==o.seg||d<Math.max(o.len,k.len)*.65))){e=o;break}
    }
    if(e){
      const d=Math.hypot(k.x-e.x,k.z-e.z);
      e.ew=Math.max(e.ew,k.ew);e.len=clamp(Math.max(e.len,k.len,d+e.ew+2),5,52);
      e.dip=Math.min(e.dip,k.dip);e.su=Math.min(e.su,k.su);
    }else L.push(k);
  }
  DERE.kopru=L;if(!L.length)return;

  const chMap=new Map(),putCh=(x,z)=>{const key=Math.floor(x/1000)+','+Math.floor(z/1000);let o=chMap.get(key);if(!o)chMap.set(key,o={l:[],x:(Math.floor(x/1000)+.5)*1000,z:(Math.floor(z/1000)+.5)*1000});return o.l};
  for(const k of L){
    const l=putCh(k.x,k.z),{x,z,tx,tz,rw,ew,len,c,su,dip}=k;
    if(c<4){
      const bw=rw+2*SEV+.3,hb=bw*.5,tK=.35,hw=rw*.5,st=_yolSerit(YOL.L[k.ri].p,k.seg,k.u,len);
      k.bw=bw;k.hb=hb;k.st=st;
      let kx0=1e9,kx1=-1e9,kz0=1e9,kz1=-1e9;
      for(let m=0;m<st.length;m++){
        const q=st[m];q.y0=H(q.x,q.z)+RO[c];
        q.cs=(H(q.x+q.rx*hw,q.z+q.rz*hw)-H(q.x-q.rx*hw,q.z-q.rz*hw))/(hw*2||1);
        const pad=hb+2;if(q.x-pad<kx0)kx0=q.x-pad;if(q.x+pad>kx1)kx1=q.x+pad;if(q.z-pad<kz0)kz0=q.z-pad;if(q.z+pad>kz1)kz1=q.z+pad;
      }
      DERE.kMask.push({x0:kx0,x1:kx1,z0:kz0,z1:kz1,st,hb});
      for(let ci=Math.floor(kx0/40);ci<=Math.floor(kx1/40);ci++)for(let cj=Math.floor(kz0/40);cj<=Math.floor(kz1/40);cj++){
        const gk=ci*1000+cj;(DERE.kGrid.get(gk)||DERE.kGrid.set(gk,[]).get(gk)).push(k);
      }
      // kapalı kutu beton tabliye (<=2,5 m parçalar, yol eğimini izler)
      const pt=(q,e,dy)=>[q.x+q.rx*e,q.y0+q.cs*e+dy,q.z+q.rz*e];
      for(let m=0;m<st.length-1;m++){
        const A=st[m],B=st[m+1];
        const TL0=pt(A,-hb,-.03),TR0=pt(A,hb,-.03),BR0=pt(A,hb,-.03-tK),BL0=pt(A,-hb,-.03-tK);
        const TL1=pt(B,-hb,-.03),TR1=pt(B,hb,-.03),BR1=pt(B,hb,-.03-tK),BL1=pt(B,-hb,-.03-tK);
        _quad(l,TL0,TR0,TR1,TL1,0x9b978e);
        _quad(l,BL0,BL1,BR1,BR0,0x747068);
        _quad(l,BR0,BR1,TR1,TR0,0x8b877e);
        _quad(l,BL0,TL0,TL1,BL1,0x8b877e);
        if(m==0)_quad(l,BL0,BR0,TR0,TL0,0x7f7b72);
        if(m==st.length-2)_quad(l,BL1,TL1,TR1,BR1,0x7f7b72);
      }
      // tabliye kenarında 0,8 m korkuluk ve çarpışma kutuları
      const lat=hb-.12;
      for(const s of[-1,1]){
        for(let m=0;m<st.length;m++){
          const q=st[m],px=q.x+q.rx*lat*s,pz=q.z+q.rz*lat*s,py=q.y0+q.cs*lat*s-.03,ry=Math.atan2(-q.tz,q.tx);
          // Kocaeli: köprüye bağlanan başka yolun ağzı korkulukla kapanmasın
          if(!KOY){const u=st[Math.min(m+1,st.length-1)];if(asfaltta((px+u.x+u.rx*lat*s)/2,(pz+u.z+u.rz*lat*s)/2,.6)||asfaltta(px,pz,.6))continue}
          bx(l,.16,.80,.16,px,py+.40,pz,0x9f9b92,0,ry,0);
          if(m<st.length-1){
            const q2=st[m+1],px2=q2.x+q2.rx*lat*s,pz2=q2.z+q2.rz*lat*s,py2=q2.y0+q2.cs*lat*s-.03;
            const ddx=px2-px,ddz=pz2-pz,sL=Math.hypot(ddx,ddz)||.1,ryS=Math.atan2(-ddz,ddx),egS=Math.atan2(py2-py,sL);
            const mx=(px+px2)*.5,mz=(pz+pz2)*.5,my=(py+py2)*.5;
            bx(l,sL+.04,.20,.24,mx,my+.10,mz,0xa8a49a,0,ryS,egS);
            bx(l,sL+.04,.11,.15,mx,my+.78,mz,0xb6b2a8,0,ryS,egS);
            bx(l,sL+.04,.07,.08,mx,my+.47,mz,0x6e7378,0,ryS,egS);
            boxCollider(mx,mz,sL,.22,ryS,Math.min(py,py2)+.05,1.0).kop=1;
          }
        }
      }
      // iki uçta taş ayak (su kanalının dışında, kıyıya gömülü)
      for(const idx of[0,st.length-1]){
        const q=st[idx],ry=Math.atan2(-q.tz,q.tx),yU=q.y0-.03-tK*.5,yD=Math.min(dip-.9,yU-1.3),ah=Math.max(.9,yU-yD);
        bx(l,.95,ah,bw+.45,q.x,yD+ah*.5,q.z,0x7c7568,0,ry,0);
        bx(l,1.06,.18,bw+.65,q.x,yU-.05,q.z,0x918a7d,0,ry,0);
      }
    }else{
      // tarla yolu: kısa büz ve iki yanda taş ağız
      const rx2=-tz,rz2=tx,ry=Math.atan2(-tz,tx),yM=H(x,z)+RO[c];
      const R=clamp(ew*.18,.28,.62),bl=rw+1.6,by=Math.min(yM-R-.14,su+R*.25),ryB=Math.atan2(-tx,-tz);
      put(l,gCyl24,x,by,z,0x9c988f,0,ryB,Math.PI/2,R,bl,R);
      for(const s of[-1,1]){
        const d0=rw*.5+.55,px=x+rx2*d0*s,pz=z+rz2*d0*s,agW=clamp(ew*.55,1.4,3.2),yT=H(px,pz)+.18,yD=Math.min(dip-.4,by-R-.2),ah=Math.max(.7,yT-yD);
        put(l,gCyl24,x+rx2*(bl*.5+.01)*s,by,z+rz2*(bl*.5+.01)*s,0x1a1c1e,0,ryB,Math.PI/2,R*.78,.04,R*.78);
        bx(l,agW,ah,.44,px,yD+ah*.5,pz,0x7d7567,0,ry,0);
        bx(l,agW+.12,.14,.52,px,yT,pz,0x8f887a,0,ry,0);
      }
    }
  }
  const bm=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.5);
  for(const o of chMap.values()){
    if(!o.l.length)continue;
    const g=merge(o.l);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,bm);m.castShadow=m.receiveShadow=true;m.visible=false;scene.add(m);dondur(m);
    DERE.kChunks.push({m,x:o.x,z:o.z});
  }
}

/* ---------- kıyı ayrıntısı: yumuşak koyu taşlar, sazlar, şev üstü ot öbekleri (yakKur öncesi) ---------- */
function dereKiyi(){
  if(!DERE.list.length)return;
  // yumuşak yuvarlak taş geometrisi: alt yarısı ıslak koyu
  const tg=new THREE.SphereGeometry(1,10,7),tp=tg.attributes.position,tc=new Float32Array(tp.count*3);
  for(let i=0;i<tp.count;i++){
    const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),k=1+.11*Math.sin(x*2.4+z*1.7)+.08*Math.cos(z*2.8-y*2.1)+.05*Math.sin(x*3.7-z*3.1);
    const py=y*k*.44;tp.setXYZ(i,x*k,py,z*k);
    const isl=lerp(.52,1.,sm(-.16,.20,py));tc[i*3]=tc[i*3+1]=tc[i*3+2]=isl;
  }
  tg.setAttribute('color',new THREE.BufferAttribute(tc,3));tg.computeVertexNormals();
  const tm=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.28);
  const tasY=yakin(tg,tm,110,false);

  const yaprak=(sl,ox,oz,a,eg,h,w,col)=>{
    const c=Math.cos(a),s=Math.sin(a),d1=eg*h*.45,d2=eg*h,p=[
      [-w*.5,0,0],[w*.5,0,0],[-w*.34,h*.55,d1],[w*.34,h*.55,d1],[0,h,d2]
    ].map(([u,y,v])=>[ox+u*c+v*s,y,oz-u*s+v*c]);
    const g=new THREE.BufferGeometry(),ps=[],ns=[],cs=[],uv=[],K=C(col);
    const tri=(A,B,C2)=>{for(const q of[A,B,C2]){ps.push(...q);ns.push(0,1,0);const b=.68+.40*q[1]/h;cs.push(K.r*b,K.g*b,K.b*b);uv.push(0,q[1]/h)}};
    tri(p[0],p[1],p[2]);tri(p[1],p[3],p[2]);tri(p[2],p[3],p[4]);
    g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    sl.push(g);
  };
  const ruzMat=(amt,k)=>{
    const m=snowTop(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),amt),old=m.onBeforeCompile;
    m.onBeforeCompile=s=>{old&&old(s);FLATN(s);s.uniforms.uT=U.t;s.uniforms.uWi=U.wind;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uWi;').replace('#include <begin_vertex>',`#include <begin_vertex>\n{vec3 o=instanceMatrix[3].xyz;float sw=max(position.y,0.);transformed.x+=sin(uT*2.1+o.x*.7+o.z*.5)*${k}*sw*sw*uWi;}`)};
    return m;
  };

  // saz kümesi (1,2-1,9 m)
  const sl=[],sc=[0x4d6b2e,0x5b7a35,0x6a843d,0x768842];
  for(let i=0;i<13;i++){const a=i*2.4+hash(i,3)*.5,r=.04+hash(i,7)*.22,h=.72+hash(i,11)*.28;yaprak(sl,Math.cos(a)*r,Math.sin(a)*r,a,.14+hash(i,15)*.22,h,.042+hash(i,19)*.016,sc[i%4])}
  for(let i=0;i<3;i++){const a=i*2.1+.6,r=.05+i*.05,ox=Math.cos(a)*r,oz=Math.sin(a)*r,h=.82+i*.07;cy(sl,.009,h,ox,h*.5,oz,0x557031);put(sl,gCyl8,ox,h-.08,oz,0x5a341c,0,0,0,.021,.15,.021);cy(sl,.005,.09,ox,h+.03,oz,0x7a6544)}
  const sazY=yakin(merge(sl),ruzMat(.25,'.08'),110,false);

  // şev üst kenarı ot öbeği (20-50 cm, 70 m)
  const ol2=[],oc=[0x4b6327,0x5f7432,0x74823d,0x858a46];
  for(let i=0;i<11;i++){const a=i*2.3+hash(i,9)*.6,r=.03+hash(i,13)*.18,h=.65+hash(i,17)*.35;yaprak(ol2,Math.cos(a)*r,Math.sin(a)*r,a,.30+hash(i,21)*.35,h,.065+hash(i,25)*.025,oc[i%4])}
  const otY=yakin(merge(ol2),ruzMat(.35,'.11'),70,false);

  const TCOL=[0x464846,0x56544e,0x645d52,0x4f524f,0x5f594c],SCOL=[0xf2f6ec,0xe6eedc,0xf8f3e4],OCOL=[0xf0f4e4,0xe8ebd2,0xf6eed8];
  const kGrid=new Map();
  for(const k of DERE.kopru){const R=k.len*.55+3;for(let a=Math.floor((k.x-R)/80);a<=Math.floor((k.x+R)/80);a++)for(let b=Math.floor((k.z-R)/80);b<=Math.floor((k.z+R)/80);b++){const g=a*1000+b;(kGrid.get(g)||kGrid.set(g,[]).get(g)).push(k)}}
  const kopYakin=(x,z)=>{const l=kGrid.get(Math.floor(x/80)*1000+Math.floor(z/80));if(!l)return false;for(let i=0;i<l.length;i++){const k=l[i];if(Math.hypot(x-k.x,z-k.z)<k.len*.55+2)return true}return false};
  const taban=(r,i,d,sag)=>{
    const su=r.su[i],dip=r.dip[i],rim=(sag?r.HR[i]:r.HL[i])+.02,yToe=su-r.toeD;
    const mf=sag?r.mFR[i]:r.mFL[i],my=sag?r.mYR[i]:r.mYL[i],midD=r.yari+r.kiyi*mf,yMid=lerp(yToe,rim,my);
    if(d<=r.sig)return lerp(dip,su-r.derin*.62,d/(r.sig||1));
    if(d<=r.yari)return lerp(su-r.derin*.62,yToe,(d-r.sig)/((r.yari-r.sig)||1));
    if(d<=midD)return lerp(yToe,yMid,(d-r.yari)/((midD-r.yari)||1));
    return lerp(yMid,rim,clamp((d-midD)/((r.delYari-midD)||1),0,1));
  };

  for(let ri=0;ri<DERE.list.length;ri++){
    const r=DERE.list[ri],N=r.P.length-1;
    for(let i=1;i<N;i++){
      const[cx,cz]=r.P[i],[nx,nz]=r.Nn[i],[tx,tz]=r.T[i],su=r.su[i];
      if(r.golF[i]<.5)continue;
      // taş öbekleri: 8-45 cm arası çeşitli boylar, öbek öbek
      const tOb=hash(Math.floor(i/3)*5.1,ri*9.7),tn=tOb>.58?3+(tOb>.82?2:0):tOb>.26?1:0;
      for(let k=0;k<tn;k++){
        const h1=hash(i*13+k*7,ri*19+1),h2=hash(i*17+k*11,ri*23+3),h3=hash(i*29+k*5,ri*31+7);
        const sag=tOb>.58?(hash(Math.floor(i/3)*7.3,ri*4.1)>.5?1:-1):(h1>.5?1:-1);
        const kiyi=h2>.32,dist=kiyi?clamp(r.yari+(h3-.35)*.6,0,r.delYari-.1):r.yari*.9*h3;
        const along=(h1-.5)*2.1,x=cx+nx*sag*dist+tx*along,z=cz+nz*sag*dist+tz*along;
        if(roadAt(x,z)||insideB(x,z)||kopYakin(x,z))continue;
        const y=taban(r,i,dist,sag>0),rad=lerp(.04,.225,Math.pow(h2,1.5));
        tasY.ekle(x,y+rad*.14,z,h3*TAU,[rad*(.85+h1*.35),rad*(.8+h3*.4),rad*(.82+h2*.36)],TCOL[Math.floor(h1*15)%TCOL.length]);
      }
      // saz kümeleri (su çizgisinde daha sık öbekler, 1,2-1,9 m)
      for(const sag of[-1,1]){
        const obek=hash(Math.floor(i/3)*3.7+sag,ri*11.3);
        if(obek<.28||hash(i*19.3+sag*5,ri*13.7)<.36)continue;
        const sn=obek>.76?2:1;
        for(let q=0;q<sn;q++){
          const h1=hash(i*7.1+sag*3+q*11,ri*5.3),h2=hash(i*11.7+sag*9+q*13,ri*17.1);
          const dist=clamp(r.yari+(h1-.15)*.65,0,r.delYari-.05),along=(h2-.5)*2.0;
          const x=cx+nx*sag*dist+tx*along,z=cz+nz*sag*dist+tz*along;
          if(roadAt(x,z)||insideB(x,z)||kopYakin(x,z))continue;
          const y=taban(r,i,dist,sag>0),boy=lerp(1.2,1.9,h2),gen=.75+h1*.55;
          sazY.ekle(x,y-.06,z,h1*TAU,[gen,boy,gen],SCOL[Math.floor(h2*9)%3]);
        }
      }
      // şevin üst kenarında 20-50 cm ot öbekleri
      for(const sag of[-1,1]){
        const obek=hash(Math.floor(i/4)*4.3+sag*2,ri*13.1);
        if(obek<.22||hash(i*23.1+sag*7,ri*19.7)<.34)continue;
        const h1=hash(i*9.3+sag*5,ri*7.9),h2=hash(i*15.1+sag*11,ri*29.3);
        const dist=r.delYari+lerp(-.45,.25,h1),along=(h2-.5)*2.2;
        const x=cx+nx*sag*dist+tx*along,z=cz+nz*sag*dist+tz*along;
        if(roadAt(x,z)||insideB(x,z)||kopYakin(x,z))continue;
        const y=dist<r.delYari?taban(r,i,dist,sag>0):H(x,z),boy=lerp(.20,.50,h2),gen=lerp(.32,.68,h1);
        otY.ekle(x,y-.03,z,h1*TAU,[gen,boy,gen],OCOL[Math.floor(h2*9)%3]);
      }
    }
  }
}
