// Gerçekçi dereler: arazide delik maskesi, oyulmuş yatak, akarsu gölgelendiricisi, kıyı taşı/sazı, köprüler.
'use strict';
const _derBos=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);
_derBos.minFilter=_derBos.magFilter=THREE.LinearFilter;_derBos.generateMipmaps=false;_derBos.colorSpace=THREE.NoColorSpace;_derBos.needsUpdate=true;
U.derM={value:_derBos};U.derO={value:new THREE.Vector4(1e9,1e9,640,0)};

const DERE={list:[],grid:new Map(),mDere:new Map(),mYol:new Map(),mYama:[],cv:null,ctx:null,tex:null,mx:1e9,mz:1e9,kx:1e9,kz:1e9,st:0,yChunks:[],kChunks:[],kopru:[]};
const _dr={su:0,dip:0,y:0,en:0,d:0};

/* ---------- dere sorgusu (40 m ızgara, sıfır yeni nesne) ---------- */
function dereAt(x,z){
  const l=DERE.grid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(!l)return 0;
  let hit=0,by=1e9,bsu=0,bdip=0,ben=0,bd=0;
  for(let m=0;m<l.length;m++){
    const s=l[m],r=s.r,dx=s.dx,dz=s.dz,t=clamp(((x-s.x0)*dx+(z-s.z0)*dz)/s.l2,0,1);
    const ex=x-s.x0-dx*t,ez=z-s.z0-dz*t,d2=ex*ex+ez*ez;if(d2>=r.yari2)continue;
    const i=s.i,d=Math.sqrt(d2),su=lerp(r.su[i],r.su[i+1],t),dip=lerp(r.dip[i],r.dip[i+1],t);
    const nx=lerp(r.Nn[i][0],r.Nn[i+1][0],t),nz=lerp(r.Nn[i][1],r.Nn[i+1][1],t);
    const rim=(ex*nx+ez*nz>=0?lerp(r.HR[i],r.HR[i+1],t):lerp(r.HL[i],r.HL[i+1],t))+.01;
    let y;
    if(d<=r.sig)y=lerp(dip,su-r.derin*.62,d/(r.sig||1));
    else if(d<=r.toe)y=lerp(su-r.derin*.62,su-r.toeD,(d-r.sig)/((r.toe-r.sig)||1));
    else y=lerp(su-r.toeD,rim,(d-r.toe)/(r.sev||1));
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
  if(!DERE.list.length)return;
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
  const ciz=(grid,col)=>{
    const st=++DERE.st;g.strokeStyle=col;
    for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){
      const l=grid.get(a*1000+b);if(!l)continue;
      for(let i=0;i<l.length;i++){
        const o=l[i];if(o.m==st||o.x1<x0||o.x0>x1||o.z1<z0||o.z0>z1)continue;o.m=st;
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
  DERE.tex.needsUpdate=true;U.derO.value.set(mx,mz,640,1);
  const wx0=mx-306,wx1=mx+306,wz0=mz-306,wz1=mz+306;
  for(let i=0;i<DERE.yChunks.length;i++){
    const c=DERE.yChunks[i],v=c.x1>=wx0&&c.x0<=wx1&&c.z1>=wz0&&c.z0<=wz1;c.b.visible=c.w.visible=v;
  }
}

/* ---------- yatak gölgelendiricisi ---------- */
function yatakMat(){
  const m=new THREE.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uMask:U.mask,uVil:U.vil,uSnow:U.snow,uNoi:U.noi,uFb:U.fb,uDerO:U.derO});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNn;varying vec2 vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNn=normal;vD=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNn;varying vec2 vD;uniform sampler2D uMask,uVil;uniform float uSnow;uniform vec4 uDerO;'+NOISE)
    .replace('#include <color_fragment>',`{
      vec2 p=vP.xz,dp=p-uDerO.xy;if(uDerO.w<.5||max(abs(dp.x),abs(dp.y))>uDerO.z*.5-19.5)discard;
      float dist=length(vP-cameraPosition),vH=vD.x,vLip=vD.y;vec3 n=normalize(vNn);float sl=1.-n.y;
      float big=fb(p*.0016),mid=fb(p*.012),fine=.5;if(dist<350.)fine=mix(vn(p*.9)*.6+vn(p*3.7)*.4,.5,smoothstep(55.,350.,dist));
      vec3 dry=mix(S(.71,.62,.40),S(.62,.56,.34),mid),grn=mix(S(.42,.47,.22),S(.34,.43,.19),mid);
      float g=smoothstep(.50,.80,big+(vP.y-1050.)*.00030+mid*.25-.08);vec3 cim=mix(dry,grn,g);
      vec4 k=texture2D(uMask,vec2((p.x-(${X0}.))/${GX}.,(p.y-(${Z0}.))/${GZ}.));
      cim=mix(cim,mix(S(.30,.41,.16),S(.38,.47,.20),fine),k.g*.8);
      if(k.r>.01)cim=mix(cim,mix(S(.60,.53,.41),S(.44,.47,.27),smoothstep(.4,.6,fb(p*.05))),k.r*.85);
      cim=mix(cim,S(.36,.44,.22),k.b*.8);
      ${KOY?`vec2 vu=vec2((p.x+480.)/960.,(p.y+320.)/640.);if(vu.x>0.&&vu.x<1.&&vu.y>0.&&vu.y<1.){vec4 v=texture2D(uVil,vu);float ed=smoothstep(0.,.05,vu.x)*smoothstep(1.,.95,vu.x)*smoothstep(0.,.05,vu.y)*smoothstep(1.,.95,vu.y);cim=mix(cim,pow(v.rgb,vec3(2.2)),v.a*ed);}`:''}
      cim*=.80+fine*.40;
      vec3 top=mix(S(.54,.44,.32),S(.42,.34,.24),fb(p*.42))*(.82+.34*vn(p*3.4));
      vec3 cam=mix(S(.22,.18,.13),S(.14,.12,.09),vn(p*2.8));
      vec3 cak=mix(S(.32,.30,.27),S(.50,.47,.41),vn(p*4.8));
      if(dist<85.&&vH<.20){
        vec2 gp=p*3.6,gi=floor(gp),gf=fract(gp);float d1=9.,d2=9.;vec2 pid=vec2(0);
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),r=o+.15+.7*h2(gi+o)-gf;float d=dot(r,r);if(d<d1){d2=d1;d1=d;pid=gi+o;}else if(d<d2)d2=d;}
        float ph=h1(pid+5.3),ed=smoothstep(.04,.19,sqrt(d2)-sqrt(d1));
        vec3 st=mix(S(.34,.33,.31),S(.54,.50,.43),ph);st=mix(st,S(.43,.36,.28),h1(pid+19.1)*.45);
        vec3 pb=mix(S(.14,.12,.10),st*(.82+.32*vn(p*13.)),ed);
        cak=mix(pb,cak,smoothstep(55.,85.,dist));
      }
      float wet=1.-smoothstep(-.04,.20+(vn(p*1.8)-.5)*.10,vH),sub=1.-smoothstep(-.10,.08,vH);
      vec3 c=mix(top,cam,wet);c=mix(c,cak*(.76+.24*smoothstep(-.25,.05,vH)),sub);
      float grM=smoothstep(.05,.72,vLip+(fine-.5)*.22)*smoothstep(.02,.18,vH);
      c=mix(c,cim,grM);
      if(uSnow>.005){float sn=uSnow*(1.-smoothstep(.25,.62,sl+(fine-.5)*.2))*(.86+.14*vn(p*.4))*smoothstep(.02,.18,vH);c=mix(c,vec3(.82,.87,.95),clamp(sn,0.,.97));}
      diffuseColor.rgb=c;
    }`);
  };
  return m;
}

/* ---------- dere suyu gölgelendiricisi (yakın ve uzak şerit aynı görünüm) ---------- */
function dereSuMat(yakin){
  return new THREE.ShaderMaterial({
    uniforms:{t:U.t,sunD:U.sunD,sunC:U.sunC,skyC:U.skyC,horC:U.horC,fogD:U.fogD,uNoi:U.noi,uFb:U.fb,uDerO:U.derO},
    transparent:true,depthWrite:false,polygonOffset:!yakin,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide,
    vertexShader:yakin
      ?`attribute vec4 dat;varying vec3 p;varying vec2 u;varying vec4 vD;void main(){p=position;u=uv;vD=dat;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`
      :`attribute vec3 cls;varying vec3 p;varying vec2 u;varying float hw;void main(){p=position;u=uv;hw=cls.y;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`${yakin?'varying vec4 vD;':'varying float hw;'}varying vec3 p;varying vec2 u;uniform float t,fogD;uniform vec3 sunD,sunC,skyC,horC;uniform vec4 uDerO;${NOISE}
    void main(){
      vec2 dp=p.xz-uDerO.xy;float lim=uDerO.z*.5-20.;bool inW=uDerO.w>.5&&max(abs(dp.x),abs(dp.y))<lim;
      ${yakin?'if(!inW)discard;':'if(inW)discard;'}
      vec3 v=normalize(cameraPosition-p);float d=length(cameraPosition-p);
      ${yakin
        ?`float dep=max(vD.x,0.),eg=vD.y;vec2 fw=normalize(vD.zw+vec2(1e-5,0.));vec2 rt=vec2(-fw.y,fw.x);
          vec2 q1=vec2(u.x*1.85,(u.y-t)*1.65),q2=vec2(u.x*3.4-u.y*.35,(u.y-t*1.28)*2.85);`
        :`float ef=clamp(1.-abs(u.x)/max(hw,.1),0.,1.),dep=ef*clamp(.25+hw*.1,.3,1.3),eg=.01;vec2 fw=vec2(0.,1.),rt=vec2(1.,0.);
          vec2 q1=vec2(u.x*1.85,u.y*1.6-t*1.25),q2=vec2(u.x*3.3-u.y*.3,u.y*2.8-t*2.1);`}
      float k=1./(1.+d*.012);
      vec2 g1=vec2(vn(q1)-vn(q1+vec2(.22,0.)),vn(q1)-vn(q1+vec2(0.,.22)))*.44;
      vec2 g2=vec2(vn(q2)-vn(q2+vec2(.16,0.)),vn(q2)-vn(q2+vec2(0.,.16)))*.28;
      vec2 g=g1+g2;vec2 gn=rt*g.x+fw*g.y;
      vec3 n=normalize(vec3(gn.x*k,1.,gn.y*k));
      float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);
      vec3 lit=sunC*.78+skyC*.55+horC*.15;
      float td=1.-exp(-dep*2.5);
      vec3 body=mix(vec3(.13,.17,.11),vec3(.028,.070,.058),td)*lit;
      vec3 c=mix(body,mix(horC,skyC,clamp(r.y*1.6,0.,1.)),clamp(f*.88,0.,1.));
      c+=sunC*pow(max(dot(r,sunD),0.),260.)*2.6;
      float fn1=vn(q1*1.55+vec2(1.7,.9)),fn2=vn(q2*1.95+vec2(4.3,2.1)),fp=fn1*.55+fn2*.45;
      float kiyi=(1.-smoothstep(.02,.17,dep))*smoothstep(.0,.025,dep)*smoothstep(.57,.77,fp);
      float hizK=smoothstep(.012,.055,eg)*smoothstep(.50,.73,fp)*smoothstep(.02,.12,dep);
      float tasK=smoothstep(.66,.84,fn1*fn2*1.45)*(1.-smoothstep(.04,.35,dep))*.40;
      float kop=clamp(kiyi*.55+hizK*.72+tasK,0.,.82)*(1.-smoothstep(15.,240.,d));
      c=mix(c,vec3(.82,.86,.88)*lit,kop);
      c=mix(c,horC,1.-exp(-fogD*fogD*d*d));
      float al=${yakin
        ?'clamp(mix(.20,.92,td)+f*.45+kop*.45,0.,.96)*smoothstep(.0,.022,dep)'
        :'clamp(mix(.26,.92,td)+f*.45+kop*.35,0.,.95)*smoothstep(.0,.65,hw-abs(u.x)+(vn(p.xz*1.4)-.5)*.45)'};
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
  const getCh=(M,k)=>{let o=M.get(k);if(!o)M.set(k,o={p:[],n:[],u:[],d:[],i:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});return o};
  const bnd=(o,x,z)=>{if(x<o.x0)o.x0=x;if(x>o.x1)o.x1=x;if(z<o.z0)o.z0=z;if(z>o.z1)o.z1=z};

  for(const rawW of W.wat){
    const en=rawW[0],yari=en*.5,raw=pts(rawW,1);if(raw.length<2)continue;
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
    const k=clamp(en/4,.45,2.2),sev=Math.min(.35*k,yari*.30),toe=yari-sev,sig=yari*.55,lip=Math.min(.9,Math.max(.65,yari*.85));
    const derin=clamp(.25+en*.05,.3,1.3),drop=clamp(.22+en*.035,.28,.8),toeD=Math.min(.08,derin*.22);
    const HL=new Float32Array(N+1),HR=new Float32Array(N+1),lowB=new Float32Array(N+1),rawSu=new Float32Array(N+1);
    for(let i=0;i<=N;i++){
      const[cx,cz]=P[i],[nx,nz]=Nn[i],hc=H(cx,cz),hl=H(cx-nx*yari,cz-nz*yari),hr=H(cx+nx*yari,cz+nz*yari);
      HL[i]=hl;HR[i]=hr;lowB[i]=Math.min(hl,hr);rawSu[i]=Math.min(hc,hl,hr)-drop;
    }
    const ps=new Float64Array(N+2);for(let i=0;i<=N;i++)ps[i+1]=ps[i]+rawSu[i];
    const win=Math.max(1,Math.round(25/ds)),su=new Float32Array(N+1),dip=new Float32Array(N+1);
    for(let i=0;i<=N;i++){const a=Math.max(0,i-win),b=Math.min(N,i+win);su[i]=Math.min((ps[b+1]-ps[a])/(b-a+1),lowB[i]-.12);dip[i]=su[i]-derin}
    const egim=new Float32Array(N+1),tau=new Float32Array(N+1);
    for(let i=0;i<=N;i++){
      const a=Math.max(0,i-3),b=Math.min(N,i+3);egim[i]=Math.abs(su[a]-su[b])/Math.max(1,S[b]-S[a]);
      if(i){const sp=clamp(.4+egim[i]*18,.4,1.6);tau[i]=tau[i-1]+ds/sp}
    }
    const riv={en,yari,yari2:yari*yari,sev,toe,sig,lip,derin,toeD,P,S,T,Nn,HL,HR,su,dip,egim,tau};
    DERE.list.push(riv);
    _kabaDiz(DERE.mDere,raw,en);

    // 40 m dere ızgarası + çimen engelleyici wGrid (dereye dik iki eksende)
    const pad=yari+1,wHw=yari+lip+.4;
    for(let i=0;i<N;i++){
      const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,seg={r:riv,i,x0:a[0],z0:a[1],dx,dz,l2};
      const x0=Math.min(a[0],b[0])-pad,x1=Math.max(a[0],b[0])+pad,z0=Math.min(a[1],b[1])-pad,z1=Math.max(a[1],b[1])+pad;
      for(let ci=Math.floor(x0/40);ci<=Math.floor(x1/40);ci++)for(let cj=Math.floor(z0/40);cj<=Math.floor(z1/40);cj++){
        const gk=ci*1000+cj;(DERE.grid.get(gk)||DERE.grid.set(gk,[]).get(gk)).push(seg);
      }
      const len=Math.sqrt(l2),ux=dx/len,uz=dz/len,nx=-uz,nz=ux;
      for(let s=0;s<=len+.01;s+=1){const bx0=a[0]+ux*s,bz0=a[1]+uz*s;for(let e=-wHw;e<=wHw+.01;e+=1)wGrid.set(Math.floor((bx0+nx*e)/2)*10000+Math.floor((bz0+nz*e)/2),1)}
    }

    // yatak kesit noktalarını ve yumuşak normalleri hesapla (9 nokta/kesit)
    const E9=[-(yari+lip),-yari,-toe,-sig,0,sig,toe,yari,yari+lip],L9=[1,.55,0,0,0,0,0,.55,1];
    const BX=new Float32Array((N+1)*9),BY2=new Float32Array((N+1)*9),BZ=new Float32Array((N+1)*9);
    for(let i=0;i<=N;i++){
      const[cx,cz]=P[i],[nx,nz]=Nn[i],sy=su[i],dy=dip[i],o=i*9;
      for(let j=0;j<9;j++){
        const x=cx+nx*E9[j],z=cz+nz*E9[j];let y;
        if(j==0||j==8)y=H(x,z)+(roadAt(x,z)?-.02:.03);
        else if(j==1||j==7)y=(j==1?HL[i]:HR[i])+(roadAt(x,z)?-.02:.01);
        else if(j==2||j==6)y=sy-toeD;
        else if(j==3||j==5)y=sy-derin*.62;
        else y=dy;
        BX[o+j]=x;BY2[o+j]=y;BZ[o+j]=z;
      }
    }
    const BNX=new Float32Array((N+1)*9),BNY=new Float32Array((N+1)*9),BNZ=new Float32Array((N+1)*9);
    for(let i=0;i<=N;i++){
      const i0=Math.max(0,i-1),i1=Math.min(N,i+1);
      for(let j=0;j<9;j++){
        const j0=Math.max(0,j-1),j1=Math.min(8,j+1),a=i*9+j0,b=i*9+j1,c=i0*9+j,d=i1*9+j;
        const ux=BX[b]-BX[a],uy=BY2[b]-BY2[a],uz=BZ[b]-BZ[a],vx=BX[d]-BX[c],vy=BY2[d]-BY2[c],vz=BZ[d]-BZ[c];
        let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1;
        if(ny<0){nx=-nx;ny=-ny;nz=-nz}
        BNX[i*9+j]=nx/nl;BNY[i*9+j]=ny/nl;BNZ[i*9+j]=nz/nl;
      }
    }

    // yatak ve yakın su şeritlerini 600 m karelere bölerek ör
    const E7=[-yari,-toe,-sig,0,sig,toe,yari],D7=[0,toeD,derin*.62,derin,derin*.62,toeD,0];
    let curB=null,prevB=0,curW=null,prevW=0;
    const emitB=(o,i)=>{
      const st=o.p.length/3,b=i*9,sy=su[i];
      for(let j=0;j<9;j++){const k=b+j,x=BX[k],y=BY2[k],z=BZ[k];o.p.push(x,y,z);o.n.push(BNX[k],BNY[k],BNZ[k]);o.u.push(y-sy,L9[j]);bnd(o,x,z)}
      return st;
    };
    const emitW=(o,i)=>{
      const st=o.p.length/3,[cx,cz]=P[i],[nx,nz]=Nn[i],[tx,tz]=T[i],sy=su[i],tu=tau[i],eg=egim[i];
      for(let j=0;j<7;j++){const x=cx+nx*E7[j],z=cz+nz*E7[j];o.p.push(x,sy,z);o.u.push(E7[j],tu);o.d.push(D7[j],eg,tx,tz);bnd(o,x,z)}
      return st;
    };
    const bag=(o,a,b,m)=>{for(let j=0;j<m-1;j++)o.i.push(a+j,a+j+1,b+j,a+j+1,b+j+1,b+j)};
    for(let i=0;i<=N;i++){
      const key=Math.floor(P[i][0]/CH)+','+Math.floor(P[i][1]/CH),ob=getCh(bMap,key),ow=getCh(wMap,key);
      if(curB&&curB!==ob){const s=emitB(curB,i);bag(curB,prevB,s,9);prevB=emitB(ob,i)}else{const s=emitB(ob,i);if(curB)bag(ob,prevB,s,9);prevB=s}
      if(curW&&curW!==ow){const s=emitW(curW,i);bag(curW,prevW,s,7);prevW=emitW(ow,i)}else{const s=emitW(ow,i);if(curW)bag(ow,prevW,s,7);prevW=s}
      curB=ob;curW=ow;
    }
  }

  for(const[key,ob]of bMap){
    const ow=wMap.get(key),gb=new THREE.BufferGeometry(),gw=new THREE.BufferGeometry();
    gb.setAttribute('position',new THREE.Float32BufferAttribute(ob.p,3));gb.setAttribute('normal',new THREE.Float32BufferAttribute(ob.n,3));gb.setAttribute('uv',new THREE.Float32BufferAttribute(ob.u,2));gb.setIndex(ob.i);gb.computeBoundingSphere();
    gw.setAttribute('position',new THREE.Float32BufferAttribute(ow.p,3));gw.setAttribute('uv',new THREE.Float32BufferAttribute(ow.u,2));gw.setAttribute('dat',new THREE.Float32BufferAttribute(ow.d,4));gw.setIndex(ow.i);gw.computeBoundingSphere();
    const mb=new THREE.Mesh(gb,ym),mw=new THREE.Mesh(gw,sm_);
    mb.receiveShadow=true;mb.matrixAutoUpdate=mw.matrixAutoUpdate=false;mb.visible=mw.visible=false;mw.renderOrder=1;
    scene.add(mb,mw);
    DERE.yChunks.push({b:mb,w:mw,x0:Math.min(ob.x0,ow.x0),x1:Math.max(ob.x1,ow.x1),z0:Math.min(ob.z0,ow.z0),z1:Math.max(ob.z1,ow.z1)});
  }

  // maske için yolları kaba ızgaraya diz ve 1024x1024 maske tuvalini kur
  if(YOL){
    for(const r of YOL.L)_kabaDiz(DERE.mYol,r.p,r.c<4?r.w+2*SEV:r.w);
    DERE.mYama=YOL.yama||[];
  }
  const cv=DERE.cv=document.createElement('canvas');cv.width=cv.height=1024;
  DERE.ctx=cv.getContext('2d');DERE.ctx.fillStyle='#000';DERE.ctx.fillRect(0,0,1024,1024);
  const tx=DERE.tex=new THREE.CanvasTexture(cv);
  tx.generateMipmaps=false;tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.flipY=false;tx.colorSpace=THREE.NoColorSpace;tx.needsUpdate=true;
  U.derM.value=tx;

  kopruKur();
}

/* ---------- köprüler ve tarla yolu büzleri (1 km parçalar) ---------- */
function kopruKur(){
  if(!YOL||!DERE.list.length)return;
  const aday=[];
  for(let ri=0;ri<YOL.L.length;ri++){
    const r=YOL.L[ri],p=r.p;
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
          const sinA=Math.max(.35,Math.abs(rtx*wtz-rtz*wtx)),ew=s.r.en;
          const len=clamp(ew/sinA+2,4,46),su=lerp(s.r.su[s.i],s.r.su[s.i+1],v),dip=lerp(s.r.dip[s.i],s.r.dip[s.i+1],v);
          aday.push({x:ix,z:iz,ri,seg:j,c:r.c,rw:r.w,ew,len,tx:rtx,tz:rtz,su,dip});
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
      if(k.ri==e.ri){e.x=(e.x+k.x)*.5;e.z=(e.z+k.z)*.5}
      e.ew=Math.max(e.ew,k.ew);e.len=clamp(Math.max(e.len,k.len,d+e.ew+2),4,46);
      e.dip=Math.min(e.dip,k.dip);e.su=Math.min(e.su,k.su);
    }else L.push(k);
  }
  DERE.kopru=L;if(!L.length)return;

  const chMap=new Map(),putCh=(x,z)=>{const key=Math.floor(x/1000)+','+Math.floor(z/1000);let o=chMap.get(key);if(!o)chMap.set(key,o={l:[],x:(Math.floor(x/1000)+.5)*1000,z:(Math.floor(z/1000)+.5)*1000});return o.l};
  for(const k of L){
    const l=putCh(k.x,k.z),{x,z,tx,tz,rw,ew,len,c,su,dip}=k,rx2=-tz,rz2=tx,ry=Math.atan2(-tz,tx);
    const ax=x-tx*len*.5,az=z-tz*len*.5,bx2=x+tx*len*.5,bz2=z+tz*len*.5;
    const yA=H(ax,az)+RO[c],yB=H(bx2,bz2)+RO[c],yM=H(x,z)+RO[c],eg=Math.atan2(yB-yA,len);
    const yC=Math.min(yM,(yA+yB)*.5);

    if(c<4){
      const bw=rw+.84,tK=.32;
      // beton tabliye (yolun hemen altında; yerel +X yol boyu, +Z enine)
      bx(l,len,tK,bw,x,yC-.04-tK*.5,z,0x9b978e,0,ry,eg);
      // iki yanda kaldırım bordürü ve 0,8 m korkuluk (yolun dışında)
      const lat=rw*.5+.26,nd=Math.max(2,Math.round(len/2.2));
      for(const s of[-1,1]){
        const lx=x+rx2*lat*s,lz=z+rz2*lat*s;
        bx(l,len,.20,.24,lx,yC+.06,lz,0xa8a49a,0,ry,eg);
        bx(l,len,.11,.15,lx,yC+.75,lz,0xb6b2a8,0,ry,eg);
        bx(l,len,.07,.08,lx,yC+.44,lz,0x6e7378,0,ry,eg);
        for(let i=0;i<=nd;i++){
          const f=i/nd-.5,px=lx+tx*f*len,pz=lz+tz*f*len,py=lerp(yA,yB,i/nd);
          bx(l,.16,.80,.16,px,py+.38,pz,0x9f9b92,0,ry,0);
        }
        // korkuluk çarpışma kutusu: iç yüzü rw/2 + 0,16'da, yola taşmaz
        boxCollider(lx,lz,len,.20,ry,yC-.5,1.4);
      }
      // iki uçta taş ayak
      for(const s of[-1,1]){
        const u=len*.5-.35,px=x+tx*u*s,pz=z+tz*u*s,yU=(s>0?yB:yA)-.05,yD=Math.min(dip-.8,yU-1.2),ah=Math.max(.8,yU-yD);
        bx(l,.90,ah,bw+.5,px,yD+ah*.5,pz,0x7d7669,0,ry,0);
        bx(l,1.02,.18,bw+.7,px,yU-.09,pz,0x938c7f,0,ry,0);
      }
    }else{
      // tarla yolu: kısa büz ve iki yanda taş ağız
      const R=clamp(ew*.22,.28,.60),bl=rw+1.5,by=Math.min(yM-R-.14,su+R*.25),ryB=Math.atan2(-tx,-tz);
      put(l,gCyl24,x,by,z,0x9c988f,0,ryB,Math.PI/2,R,bl,R);
      for(const s of[-1,1]){
        const d0=rw*.5+.55,px=x+rx2*d0*s,pz=z+rz2*d0*s,agW=clamp(ew*.65,1.4,3.0),yT=H(px,pz)+.18,yD=Math.min(dip-.4,by-R-.2),ah=Math.max(.7,yT-yD);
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
    const m=new THREE.Mesh(g,bm);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;m.visible=false;scene.add(m);
    DERE.kChunks.push({m,x:o.x,z:o.z});
  }
}

/* ---------- kıyı ayrıntısı: yassı gri taşlar ve saz kümeleri (yakKur öncesi) ---------- */
function dereKiyi(){
  if(!DERE.list.length)return;
  // yassı gri taş geometrisi
  const tg=new THREE.IcosahedronGeometry(1,1),tp=tg.attributes.position;
  for(let i=0;i<tp.count;i++){
    const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),k=.78+.38*hash(Math.round(x*31)+13,Math.round(y*29+z*47));
    tp.setXYZ(i,x*k,y*k*.42,z*k);
  }
  tg.computeVertexNormals();
  const tm=snowTop(new THREE.MeshLambertMaterial({color:0xffffff}),.30);
  const tasY=yakin(tg,tm,110,false);

  // saz kümesi: ince yapraklar, birkaçında kahverengi püskül (birim boy ~1 m, 1,2-1,9 m ölçeklenir)
  const sl=[];
  const yaprak=(ox,oz,a,eg,h,w,col)=>{
    const c=Math.cos(a),s=Math.sin(a),d1=eg*h*.45,d2=eg*h,p=[
      [-w*.5,0,0],[w*.5,0,0],[-w*.34,h*.55,d1],[w*.34,h*.55,d1],[0,h,d2]
    ].map(([u,y,v])=>[ox+u*c+v*s,y,oz-u*s+v*c]);
    const g=new THREE.BufferGeometry(),ps=[],ns=[],cs=[],uv=[],K=C(col);
    const tri=(A,B,C2)=>{for(const q of[A,B,C2]){ps.push(...q);ns.push(0,1,0);const b=.72+.36*q[1]/h;cs.push(K.r*b,K.g*b,K.b*b);uv.push(0,q[1]/h)}};
    tri(p[0],p[1],p[2]);tri(p[1],p[3],p[2]);tri(p[2],p[3],p[4]);
    g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    sl.push(g);
  };
  const sc=[0x4d6b2e,0x5b7a35,0x6a843d,0x768842];
  for(let i=0;i<13;i++){
    const a=i*2.4+hash(i,3)*.5,r=.04+hash(i,7)*.22,h=.72+hash(i,11)*.28;
    yaprak(Math.cos(a)*r,Math.sin(a)*r,a,.14+hash(i,15)*.22,h,.042+hash(i,19)*.016,sc[i%4]);
  }
  for(let i=0;i<3;i++){// birkaç sapta kahverengi püskül
    const a=i*2.1+.6,r=.05+i*.05,ox=Math.cos(a)*r,oz=Math.sin(a)*r,h=.82+i*.07;
    cy(sl,.009,h,ox,h*.5,oz,0x557031);
    put(sl,gCyl8,ox,h-.08,oz,0x5a341c,0,0,0,.021,.15,.021);
    cy(sl,.005,.09,ox,h+.03,oz,0x7a6544);
  }
  const sg=merge(sl),sm2=snowTop(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),.25);
  {const old=sm2.onBeforeCompile;sm2.onBeforeCompile=s=>{old&&old(s);FLATN(s);s.uniforms.uT=U.t;s.uniforms.uWi=U.wind;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uWi;').replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 o=instanceMatrix[3].xyz;float sw=max(position.y,0.);transformed.x+=sin(uT*2.1+o.x*.7+o.z*.5)*.08*sw*sw*uWi;}')}}
  const sazY=yakin(sg,sm2,110,false);

  const TCOL=[0x6b6d6a,0x82847f,0x999a93],SCOL=[0xf2f6ec,0xe6eedc,0xf8f3e4],kGrid=new Map();
  for(const k of DERE.kopru){const R=k.len*.55+3;for(let a=Math.floor((k.x-R)/80);a<=Math.floor((k.x+R)/80);a++)for(let b=Math.floor((k.z-R)/80);b<=Math.floor((k.z+R)/80);b++){const g=a*1000+b;(kGrid.get(g)||kGrid.set(g,[]).get(g)).push(k)}}
  const kopYakin=(x,z)=>{const l=kGrid.get(Math.floor(x/80)*1000+Math.floor(z/80));if(!l)return false;for(let i=0;i<l.length;i++){const k=l[i];if(Math.hypot(x-k.x,z-k.z)<k.len*.55+2)return true}return false};
  const taban=(r,i,d,sag)=>{
    const su=r.su[i],dip=r.dip[i],rim=(sag?r.HR[i]:r.HL[i])+.01;
    if(d<=r.sig)return lerp(dip,su-r.derin*.62,d/(r.sig||1));
    if(d<=r.toe)return lerp(su-r.derin*.62,su-r.toeD,(d-r.sig)/((r.toe-r.sig)||1));
    return lerp(su-r.toeD,rim,clamp((d-r.toe)/(r.sev||1),0,1));
  };

  for(let ri=0;ri<DERE.list.length;ri++){
    const r=DERE.list[ri],N=r.P.length-1,ol=clamp(r.en/6,.55,1.45);
    for(let i=1;i<N;i++){
      const[cx,cz]=r.P[i],[nx,nz]=r.Nn[i],su=r.su[i];
      if(lakeAt(cx,cz)>su+.15)continue;
      // kıyı ve su içi taşlar (her kesitte 1-2 adet, hash ile sabit)
      const tn=1+(hash(i*3.1,ri*7.3)>.48?1:0)+(r.en>8&&hash(i*5.7,ri*2.9)>.55?1:0);
      for(let k=0;k<tn;k++){
        const h1=hash(i*13+k*7,ri*19+1),h2=hash(i*17+k*11,ri*23+3),h3=hash(i*29+k*5,ri*31+7);
        const sag=h1>.5?1:-1,kiyi=h2>.38;
        const dist=kiyi?lerp(r.toe-.15,r.yari-.05,h3):r.toe*h3;
        const x=cx+nx*sag*dist,z=cz+nz*sag*dist;
        if(roadAt(x,z)||insideB(x,z,1e4)||kopYakin(x,z))continue;
        const y=taban(r,i,dist,sag>0),sc=(.18+h2*.26)*ol;
        tasY.ekle(x,y+sc*.12,z,h3*TAU,[sc*(.85+h1*.4),sc*(.75+h3*.5),sc*(.8+h2*.45)],TCOL[Math.floor(h1*9)%3]);
      }
      // saz kümeleri (su çizgisinde öbek öbek, 1,2 ile 1,9 m boy)
      for(const sag of[-1,1]){
        const obek=hash(Math.floor(i/4)*3.7+sag,ri*11.3);
        if(obek<.42||hash(i*19.3+sag*5,ri*13.7)<.52)continue;
        const h1=hash(i*7.1+sag*3,ri*5.3),h2=hash(i*11.7+sag*9,ri*17.1);
        const dist=lerp(r.toe,r.yari+.15,h1),x=cx+nx*sag*dist,z=cz+nz*sag*dist;
        if(roadAt(x,z)||insideB(x,z,1e4)||kopYakin(x,z))continue;
        const y=taban(r,i,Math.min(dist,r.yari),sag>0),boy=lerp(1.2,1.9,h2),gen=.75+h1*.55;
        sazY.ekle(x,y-.06,z,h1*TAU,[gen,boy,gen],SCOL[Math.floor(h2*9)%3]);
      }
    }
  }
}
