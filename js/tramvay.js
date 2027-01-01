// Tramvay (Akçaray) ve demiryolu: raylar, viyadükler, traversler, katener direkleri, duraklar, 2B harita ve hareketli tramvaylar.
'use strict';
var TRAM=window.TRAM={hatlar:[],raylar:[],duraklar:[],zincir:[],araclar:[],kopruler:[],grid:new Map(),kGrid:new Map(),hazir:false};

(()=>{
const GKEY=(x,z)=>Math.floor(x/40)*1000+Math.floor(z/40);
const _q0=[0,0,0,0],_q1=[0,0,0,0],_qa=[0,0,0,0],_qb=[0,0,0,0];
const bboxP=p=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<p.length;i++){const q=p[i];if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]}return{x0,x1,z0,z1}};
const ekleGrid=(p,yari)=>{
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;
    const o={ax:a[0],az:a[1],dx,dz,l2,r:yari};
    const x0=Math.min(a[0],b[0])-yari-2,x1=Math.max(a[0],b[0])+yari+2;
    const z0=Math.min(a[1],b[1])-yari-2,z1=Math.max(a[1],b[1])+yari+2;
    for(let ci=Math.floor(x0/40);ci<=Math.floor(x1/40);ci++)
      for(let cj=Math.floor(z0/40);cj<=Math.floor(z1/40);cj++){
        const k=ci*1000+cj;(TRAM.grid.get(k)||TRAM.grid.set(k,[]).get(k)).push(o);
      }
  }
};

TRAM.yakin=function(x,z,ek=0){
  if(!TRAM.hazir||!TRAM.grid.size)return false;
  const l=TRAM.grid.get(GKEY(x,z));if(!l)return false;
  for(let i=0;i<l.length;i++){
    const s=l[i];let t=((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2;if(t<0)t=0;else if(t>1)t=1;
    const ex=x-s.ax-s.dx*t,ez=z-s.az-s.dz*t,r=s.r+ek;
    if(ex*ex+ez*ez<r*r)return true;
  }
  return false;
};

// Parçalı tramvay çizgilerini sürekli güzergâh zincirlerine birleştir (hareketli tramvay için)
function zincirKur(hatlar){
  const parcalar=hatlar.map((h,i)=>({i,p:h.p,used:false}));
  const uc=new Map();
  const kKey=q=>Math.round(q[0]/3)+','+Math.round(q[1]/3);
  parcalar.forEach(o=>{
    for(const q of[o.p[0],o.p[o.p.length-1]]){const k=kKey(q);(uc.get(k)||uc.set(k,[]).get(k)).push(o)}
  });
  const son=[];
  for(const o of parcalar){
    if(o.used)continue;
    o.used=true;let p=o.p.slice();
    for(const dir of[1,-1]){
      let devam=true;
      while(devam){
        devam=false;
        const sonN=dir>0?p[p.length-1]:p[0];
        const prevN=dir>0?p[p.length-2]:p[1];
        const vx=sonN[0]-prevN[0],vz=sonN[1]-prevN[1],vl=Math.hypot(vx,vz)||1;
        const aday=uc.get(kKey(sonN))||[];
        let iyi=null,enDot=.35;
        for(const n of aday){
          if(n.used)continue;
          const d0=Math.hypot(n.p[0][0]-sonN[0],n.p[0][1]-sonN[1]);
          const d1=Math.hypot(n.p[n.p.length-1][0]-sonN[0],n.p[n.p.length-1][1]-sonN[1]);
          if(d0>5&&d1>5)continue;
          const ters=d1<d0;
          const a=ters?n.p[n.p.length-1]:n.p[0],b=ters?n.p[n.p.length-2]:n.p[1];
          const nx=b[0]-a[0],nz=b[1]-a[1],nl=Math.hypot(nx,nz)||1;
          const dot=(vx/vl)*(nx/nl)+(vz/vl)*(nz/nl);
          if(dot>enDot){enDot=dot;iyi={n,ters}}
        }
        if(iyi){
          iyi.n.used=true;
          const ek=iyi.ters?iyi.n.p.slice().reverse():iyi.n.p.slice();
          if(dir>0)p=p.concat(ek.slice(1));else p=ek.slice(0,-1).concat(p);
          devam=true;
        }
      }
    }
    const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    const tot=L[L.length-1];
    if(tot>250)son.push({p,L,tot});
  }
  son.sort((a,b)=>b.tot-a.tot);
  return son;
}

function zincirNokta(z,s,out){
  s=clamp(s,0,z.tot);
  let a=0,b=z.L.length-1;while(b-a>1){const m=(a+b)>>1;z.L[m]<=s?a=m:b=m}
  const f=(s-z.L[a])/((z.L[b]-z.L[a])||1);
  const p0=z.p[a],p1=z.p[b],dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz)||1;
  const o=out||[0,0,0,0];
  o[0]=lerp(p0[0],p1[0],f);o[1]=lerp(p0[1],p1[1],f);o[2]=dx/l;o[3]=dz/l;
  return o;
}

TRAM.hazirla=function(){
  TRAM.hatlar=[];TRAM.raylar=[];TRAM.duraklar=[];TRAM.zincir=[];TRAM.araclar=[];TRAM.kopruler=[];TRAM.grid.clear();TRAM.kGrid.clear();TRAM.hazir=false;
  if(KOY||!W||(!(W.trams&&W.trams.length)&&!(W.rails&&W.rails.length)))return;
  if(W.trams&&W.trams.length){
    for(const t of W.trams){
      const p=pts(t,2);if(p.length<2)continue;
      TRAM.hatlar.push({tip:t[0],kop:t[1],p,...bboxP(p)});
      ekleGrid(p,2.3);
    }
  }
  if(W.rails&&W.rails.length){
    for(const r of W.rails){
      const p=pts(r,1);if(p.length<2)continue;
      TRAM.raylar.push({kop:r[0],p,...bboxP(p)});
      ekleGrid(p,3.0);
    }
  }
  if(W.tram_stops&&W.tram_stops.length){
    for(const s of W.tram_stops)TRAM.duraklar.push({x:s[0],z:-s[1],ad:s[2]});
  }
  TRAM.zincir=zincirKur(TRAM.hatlar);
  TRAM.hazir=TRAM.hatlar.length>0||TRAM.raylar.length>0;
};

/* ---------- Tramvay ve Demiryolu Köprü/Viyadükleri (Kuruçeşme 465 m Viyadüğü vb.) ---------- */
TRAM.zeminAt=function(x,z){
  if(!TRAM.hazir||!TRAM.kGrid.size)return null;
  const l=TRAM.kGrid.get(GKEY(x,z));if(!l)return null;
  let best=null;
  for(let n=0;n<l.length;n++){
    const ch=l[n];if(x<ch.x0||x>ch.x1||z<ch.z0||z>ch.z1)continue;
    const k=ch.k,st=k.st,r2=(k.hw+.6)*(k.hw+.6);
    for(let i=ch.i0;i<=ch.i1;i++){
      const A=st[i],B=st[i+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
      const u=((x-A.x)*dx+(z-A.z)*dz)/l2;if(u<-.06||u>1.06)continue;
      const t=u<0?0:u>1?1:u,ex=x-A.x-dx*t,ez=z-A.z-dz*t;
      if(ex*ex+ez*ez<=r2){const y=lerp(A.y,B.y,t);if(best===null||y>best)best=y}
    }
  }
  return best;
};
function rayKot(x,z,yOff){
  const ky=TRAM.zeminAt(x,z);
  if(ky!==null)return ky+.04;
  const hz=H(x,z);
  return Math.max(hz+yOff,groundT(x,z,hz)+.028);
}
function rayViyadukKur(B,p,hw,isTram,yolSor=roadAt){
  const Ls=[0];for(let i=1;i<p.length;i++)Ls.push(Ls[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  const tot=Ls[Ls.length-1];if(tot<12)return;
  const n=Math.max(4,Math.ceil(tot/3.5)),P=[],S=[];
  for(let i=0;i<=n;i++){
    const s=tot*i/n;S.push(s);
    let a=0,b=Ls.length-1;while(b-a>1){const m=(a+b)>>1;Ls[m]<=s?a=m:b=m}
    const f=(s-Ls[a])/((Ls[b]-Ls[a])||1);
    P.push([lerp(p[a][0],p[b][0],f),lerp(p[a][1],p[b][1],f)]);
  }
  const h0=H(P[0][0],P[0][1])+.35,h1=H(P[n][0],P[n][1])+.35;
  let ust=tot>=35,maxDrop=0;
  for(let i=1;i<n;i++){
    const g=H(P[i][0],P[i][1]),ch=lerp(h0,h1,i/n);
    if(ch-g>maxDrop)maxDrop=ch-g;
    if(!ust&&yolSor(P[i][0],P[i][1]))ust=true;
  }
  if(!ust&&maxDrop<2.2)return;
  const clear=ust?5.75:2.0,rLen=Math.min(34,tot*.26),yA=new Float32Array(n+1);
  for(let i=0;i<=n;i++){
    const s=S[i],g=H(P[i][0],P[i][1])+.35,ch=lerp(h0,h1,i/n);
    const rF=Math.min(sm(0,rLen,s),sm(0,rLen,tot-s));
    yA[i]=Math.max(ch,g+clear*rF);
  }
  for(let k=0;k<3;k++){const t=yA.slice();for(let i=1;i<n;i++)yA[i]=(t[i-1]+t[i]*2+t[i+1])*.25}
  const st=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  for(let i=0;i<=n;i++){
    const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    st.push({x:P[i][0],z:P[i][1],y:yA[i],tx,tz,rx:-tz,rz:tx,s:S[i]});
    x0=Math.min(x0,P[i][0]-hw-2);x1=Math.max(x1,P[i][0]+hw+2);z0=Math.min(z0,P[i][1]-hw-2);z1=Math.max(z1,P[i][1]+hw+2);
  }
  const kop={st,hw,x0,x1,z0,z1};TRAM.kopruler.push(kop);
  // 8 istasyonluk dilimler halinde ızgaraya ekle (zeminAt tam listeyi gezmesin)
  for(let i0=0;i0<st.length-1;i0+=8){
    const i1=Math.min(st.length-2,i0+7);
    let cx0=1e9,cx1=-1e9,cz0=1e9,cz1=-1e9;
    for(let m=i0;m<=i1+1;m++){const q=st[m];cx0=Math.min(cx0,q.x-hw-2);cx1=Math.max(cx1,q.x+hw+2);cz0=Math.min(cz0,q.z-hw-2);cz1=Math.max(cz1,q.z+hw+2)}
    const ch={k:kop,i0,i1,x0:cx0,x1:cx1,z0:cz0,z1:cz1};
    for(let ci=Math.floor(cx0/40);ci<=Math.floor(cx1/40);ci++)for(let cj=Math.floor(cz0/40);cj<=Math.floor(cz1/40);cj++){
      const gk=ci*1000+cj;(TRAM.kGrid.get(gk)||TRAM.kGrid.set(gk,[]).get(gk)).push(ch);
    }
  }
  // Beton viyadük tabliyesi, yan korkuluklar ve ayaklar
  const tD=.85,K1=cA.set(0x9a9992),c1=[K1.r,K1.g,K1.b],K2=cA.set(0x76756f),c2=[K2.r,K2.g,K2.b],K3=cA.set(isTram?0x008fa0:0x8a8984),c3=[K3.r,K3.g,K3.b];
  const qE=(o,A,B2,C2,D,col)=>{
    const ux=B2[0]-A[0],uy=B2[1]-A[1],uz=B2[2]-A[2],vx=C2[0]-A[0],vy=C2[1]-A[1],vz=C2[2]-A[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
    const s=o.p.length/3;for(const q of[A,B2,C2,D]){o.p.push(q[0],q[1],q[2]);o.n.push(nx,ny,nz);o.c.push(col[0],col[1],col[2])}
    o.i.push(s,s+1,s+2,s,s+2,s+3);
  };
  let sonP=-999;
  for(let i=0;i<n;i++){
    const A=st[i],B2=st[i+1],ci=Math.floor((A.x+B2.x)*.5/1000),cj=Math.floor((A.z+B2.z)*.5/1000),key=ci*1000+cj;
    let o=B.get(key);if(!o)B.set(key,o={p:[],n:[],c:[],i:[],ci,cj});
    const pt=(q,e,dy)=>[q.x+q.rx*e,q.y+dy,q.z+q.rz*e];
    qE(o,pt(A,-hw,0),pt(A,hw,0),pt(B2,hw,0),pt(B2,-hw,0),c1);
    qE(o,pt(A,-hw,-tD),pt(B2,-hw,-tD),pt(B2,hw,-tD),pt(A,hw,-tD),c2);
    qE(o,pt(A,hw,-tD),pt(B2,hw,-tD),pt(B2,hw,.52),pt(A,hw,.52),c3);
    qE(o,pt(B2,-hw,-tD),pt(A,-hw,-tD),pt(A,-hw,.52),pt(B2,-hw,.52),c3);
    // 22 m'de bir beton viyadük ayağı (alt yola dikilmez!)
    if(A.s-sonP>=22&&A.y-tD-H(A.x,A.z)>1.8&&!yolSor(A.x,A.z)){
      sonP=A.s;const gY=H(A.x,A.z)-1.2,yU=A.y-tD+.1,pw=.65;
      const c=[[A.x-A.tx*pw-A.rx*pw,A.z-A.tz*pw-A.rz*pw],[A.x+A.tx*pw-A.rx*pw,A.z+A.tz*pw-A.rz*pw],[A.x+A.tx*pw+A.rx*pw,A.z+A.tz*pw+A.rz*pw],[A.x-A.tx*pw+A.rx*pw,A.z-A.tz*pw+A.rz*pw]];
      for(let k=0;k<4;k++){const p0=c[k],p1=c[(k+1)%4];qE(o,[p0[0],gY,p0[1]],[p1[0],gY,p1[1]],[p1[0],yU,p1[1]],[p0[0],yU,p0[1]],c2)}
    }
  }
}

/* ---------- 3B Ray, Travers, Katener ve Durak Kurulumu ---------- */
function ornekle(p,adim){
  const pts2=[p[0]];
  for(let i=1;i<p.length;i++){
    const A=p[i-1],B2=p[i],L=Math.hypot(B2[0]-A[0],B2[1]-A[1]),n=Math.max(1,Math.ceil(L/adim));
    for(let k=1;k<=n;k++)pts2.push([lerp(A[0],B2[0],k/n),lerp(A[1],B2[1],k/n)]);
  }
  const N=pts2.length,tx=new Float64Array(N),tz=new Float64Array(N);
  for(let i=0;i<N;i++){
    const a=pts2[i>0?i-1:0],bn=pts2[i<N-1?i+1:N-1];
    const dx=bn[0]-a[0],dz=bn[1]-a[1],l=Math.hypot(dx,dz)||1;
    tx[i]=dx/l;tz[i]=dz/l;
  }
  return{pts2,tx,tz};
}
function seritOr(B,p,adim,yOff,yarilar,renk,kotFn=rayKot,pre=null){
  const K=cA.set(renk),r=K.r,g=K.g,b=K.b;
  const{pts2,tx,tz}=pre||ornekle(p,adim);
  let cur=null,prev=0;const m=yarilar.length;
  for(let i=0;i<pts2.length;i++){
    const px0=pts2[i][0],pz0=pts2[i][1],dx=tx[i],dz=tz[i];
    const ci=Math.floor(px0/1000),cj=Math.floor(pz0/1000),key=ci*1000+cj;
    let o=B.get(key);if(!o)B.set(key,o={p:[],n:[],c:[],i:[],ci,cj});
    const emit=o=>{
      const s=o.p.length/3;
      for(let j=0;j<m;j++){
        const e=yarilar[j][0],dy=yarilar[j][1];
        const x=px0-dz*e,z=pz0+dx*e;
        const gy=kotFn(x,z,yOff);
        o.p.push(x,gy+dy,z);o.n.push(0,1,0);o.c.push(r,g,b);
      }
      return s;
    };
    const bag=(o,a0,b0)=>{for(let j=0;j<m-1;j++)o.i.push(a0+j,a0+j+1,b0+j,a0+j+1,b0+j+1,b0+j)};
    if(cur&&cur!==o){const s=emit(cur);bag(cur,prev,s);prev=emit(o)}
    else{const s=emit(o);if(cur)bag(o,prev,s);prev=s}
    cur=o;
  }
}

function katenerDirekGeo(){
  const l=[],G=0x6f777e,K=0x484f56;
  cy(l,.095,6.2,0,3.1,0,G);
  bx(l,.32,.36,.32,0,.18,0,0x949a9e);// beton kaide
  bx(l,2.45,.07,.07,-1.15,5.75,0,G);
  bx(l,1.85,.045,.045,-.85,5.38,0,K,0,0,.22);
  cy(l,.05,.18,-2.15,5.55,0,0x2a3642);// izolatör
  return merge(l);
}

function tramvayAracGeo(){
  // Akçaray 1 modül gövdesi: 9.2 m uzunluk, 2.55 m genişlik, 3.25 m yükseklik (turkuaz + beyaz + koyu cam)
  const l=[];
  const TURK=0x009fb3,KTURK=0x007687,BEY=0xf0f2f4,CAM=0x16222c,ALT=0x2a2f34,TAV=0xd5dade;
  bx(l,2.52,.52,9.0,0,.58,0,ALT);// şasi / etek
  bx(l,2.54,.72,9.1,0,1.16,0,TURK);// alt turkuaz bant
  bx(l,2.55,.14,9.12,0,1.56,0,BEY);// ince beyaz kuşak
  bx(l,2.50,1.24,8.9,0,2.22,0,CAM);// panoramik koyu cam kuşağı
  bx(l,2.54,.36,9.05,0,2.98,0,BEY);// üst alınlık
  bx(l,2.30,.24,8.4,0,3.24,0,TAV);// tavan klima kapağı
  bx(l,2.56,.10,9.12,0,2.85,0,KTURK);// üst turkuaz şerit
  // kapı sütunları ve cam direkleri
  for(const z of[-3.6,-1.8,0,1.8,3.6])bx(l,2.53,1.22,.16,0,2.22,z,BEY);
  // alt boji ve tekerlekler
  for(const z of[-2.5,2.5])for(const s of[-.72,.72])put(l,gCyl24,s,.30,z,0x1d2024,0,0,Math.PI/2,.28,.12,.28);
  // pantograf (tavan üstü elektrik kolu -> havai tele uzanır)
  bx(l,.70,.08,.70,0,3.40,0,0x454c52);
  bx(l,.05,1.35,.05,-.22,4.05,-.30,0x555d64,.45);bx(l,.05,1.35,.05,.22,4.05,-.30,0x555d64,.45);
  bx(l,.05,1.35,.05,-.22,4.95,.22,0x555d64,-.42);bx(l,.05,1.35,.05,.22,4.95,.22,0x555d64,-.42);
  bx(l,1.25,.04,.08,0,5.42,.48,0x8b9298);// temas pabucu
  // ön/arka far ve led hat tabelası
  for(const z of[-4.57,4.57]){
    for(const s of[-.85,.85])bx(l,.32,.14,.04,s,.96,z,z<0?0xfff1c4:0xd82a24);
    bx(l,1.45,.26,.04,0,2.95,z,0x111518);
    bx(l,1.25,.12,.05,0,2.95,z+(z<0?-.01:.01),0xffb928);
  }
  return merge(l);
}

TRAM.kur=function(){
  if(KOY||!TRAM.hazir)return;
  const B=new Map(),telNok=[],direkL=[],travL=[];
  // kurulum boyunca göbek ve yol hücre önbelleği (groundT ile birebir aynı sonuç)
  const gobG=new Map();
  for(let i=0;i<GOB.length;i++){
    const g=GOB[i],rr=g.ic+.05,o={x:g.x,z:g.z,ic:g.ic,r2:rr*rr};
    for(let a=Math.floor((g.x-rr)/40);a<=Math.floor((g.x+rr)/40);a++)
      for(let b=Math.floor((g.z-rr)/40);b<=Math.floor((g.z+rr)/40);b++){
        const k=a*1000+b;(gobG.get(k)||gobG.set(k,[]).get(k)).push(o);
      }
  }
  const rCache=new Map();
  const getRC=ck=>{
    let a=rCache.get(ck);if(a!==undefined)return a;
    const l=rGrid.get(ck);if(!l){rCache.set(ck,null);return null}
    a=[];
    for(let i=0;i<l.length;i++){
      const s=l[i];if(s.r&&s.r._kopru)continue;
      const dx=s[2]-s[0],dz=s[3]-s[1],l2=dx*dx+dz*dz||1,hw=s[4],c=s[5],rM=hw+SEV;
      a.push({ax:s[0],az:s[1],dx,dz,invL2:1/l2,hw,hw2:hw*hw,c,r:s.r,rM2:rM*rM,ro:RO[c],maxH:c>0&&c<4?Math.max(RO[c],RO[0]-.03):RO[c]});
    }
    if(a.length>1)a.sort((x,y)=>x.c-y.c);
    rCache.set(ck,a.length?a:null);return a.length?a:null;
  };
  const rayRoadAt=(x,z)=>{
    if(KAV.hazir&&KAV.adaIc(x,z))return false;
    const rl=getRC(GKEY(x,z));
    if(rl)for(let i=0;i<rl.length;i++){
      const s=rl[i],ex0=x-s.ax,ez0=z-s.az;
      let t=(ex0*s.dx+ez0*s.dz)*s.invL2;if(t<0)t=0;else if(t>1)t=1;
      const ex=ex0-s.dx*t,ez=ez0-s.dz*t;
      if(ex*ex+ez*ez<s.hw2)return true;
    }
    return!!KAV.yol(x,z);
  };
  const hasGlb=!!(window.GLB&&GLB.zGrid.size),hasOto=!!(window.OTOYOL&&OTOYOL.hazir),kavH=KAV.hazir,ro0=RO[0];
  const rayGroundT=(x,z,hz)=>{
    if(hasGlb){const gy=GLB.zemin(x,z,hz);if(gy!==null)return gy}
    if(hasOto){const oy=OTOYOL.zemin(x,z,hz);if(oy!==null)return oy}
    const ck=GKEY(x,z),gl=gobG.get(ck);
    if(gl)for(let i=0;i<gl.length;i++){const g=gl[i],dx=x-g.x,dz=z-g.z,d2=dx*dx+dz*dz;if(d2<g.r2)return hz+RO[1]+lerp(.42,.2,Math.sqrt(d2)/g.ic)}
    const ky=kopruAt(x,z);if(ky!==null){if(hz>=ky-.38)return ky;const dr=dereAt(x,z);return dr?dr.y:hz}
    let y=KAV.zemin(x,z);
    if(y<ro0){
      const rl=getRC(ck);
      if(rl)for(let i=0;i<rl.length;i++){
        const s=rl[i];if(s.maxH<=y)continue;
        const ex0=x-s.ax,ez0=z-s.az;
        let t=(ex0*s.dx+ez0*s.dz)*s.invL2;if(t<0)t=0;else if(t>1)t=1;
        const ex=ex0-s.dx*t,ez=ez0-s.dz*t,d2=ex*ex+ez*ez;
        if(d2>=s.rM2)continue;
        const d=Math.sqrt(d2)-s.hw;
        const h=s.c>0&&s.c<4&&kavH?KAV.kot(x,z,s.r):s.ro;
        if(h>y&&d<SEV){const v=d<0?h:s.c<4?h*(1-d/SEV):0;if(v>y){y=v;if(y>=ro0)break}}
      }
    }
    if(y)return hz+y;
    const a=aprH(x,z);if(a)return hz+a;
    const dr=dereAt(x,z);return dr?dr.y:hz;
  };
  const rayKotKur=(x,z,yOff)=>{
    const ky=TRAM.zeminAt(x,z);if(ky!==null)return ky+.04;
    const hz=H(x,z);return Math.max(hz+yOff,rayGroundT(x,z,hz)+.028);
  };
  // Önce tramvay ve demiryolu köprü/viyadüklerini yükselt (raylar üstüne otursun)
  for(const h of TRAM.hatlar)if(h.kop)rayViyadukKur(B,h.p,1.95,true,rayRoadAt);
  for(const r of TRAM.raylar)if(r.kop)rayViyadukKur(B,r.p,2.35,false,rayRoadAt);
  const rayCift=(p,y0,tip)=>{
    const en=tip==0?1.24:1.52,renk=tip==0?0x3a3e44:0x767066;
    seritOr(B,p,2.4,y0,[[-en,-.03],[-en*.88,0],[0,0],[en*.88,0],[en,-.03]],renk,rayKotKur);
    // 1435 mm standart ray açıklığı (±0.7175 m): parlak metalik ray + koyu oluk gölgesi
    const pre22=ornekle(p,2.2);
    for(const s of[-1,1]){
      const r0=s*.7175;
      seritOr(B,p,2.2,y0+.02,[[r0-.09,.005],[r0-.065,.01],[r0+.065,.01],[r0+.09,.005]],0x1e2226,rayKotKur,pre22);
      seritOr(B,p,2.2,y0+.032,[[r0-.055,0],[r0-.04,.055],[r0+.04,.055],[r0+.055,0]],0xd4dce3,rayKotKur,pre22);
    }
  };
  for(const h of TRAM.hatlar){
    const y0=h.tip==0?RO[0]+.035:.24;
    rayCift(h.p,y0,h.tip);
    // traversler (yol dışındaki ayrı hatlarda 1.25 m arayla) ve katener direkleri + havai tel (32 m arayla)
    let birik=0,trB=0,sonTel=null;
    for(let i=1;i<h.p.length;i++){
      const a=h.p[i-1],b=h.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.2)continue;
      const ux=dx/L,uz=dz/L,ry=Math.atan2(-uz,ux);
      if(h.tip==1){
        for(let s=trB;s<L;s+=1.25){
          const x=a[0]+ux*s,z=a[1]+uz*s;
          if(h.kop||!rayRoadAt(x,z)){
            const ty=rayKotKur(x,z,y0);
            travL.push({x,y:ty+.02,z,r:ry+Math.PI/2,s:[2.12,.065,.24],c:0xa8a49c});
          }
        }
        trB=(L-trB)%1.25;if(trB<0)trB+=1.25;
      }
      // havai katener teli
      const nTel=Math.max(1,Math.ceil(L/14));
      for(let k=0;k<=nTel;k++){
        const x=lerp(a[0],b[0],k/nTel),z=lerp(a[1],b[1],k/nTel),ty=rayKotKur(x,z,y0),q=[x,ty+5.45,z];
        if(sonTel)telNok.push(...sonTel,...q);sonTel=q;
      }
      // 34 m arayla katener direği
      for(let s=birik;s<L;s+=34){
        const x=a[0]+ux*s-uz*2.15,z=a[1]+uz*s+ux*2.15;
        const ky=TRAM.zeminAt(a[0]+ux*s,a[1]+uz*s);
        if(ky!==null)direkL.push({x:a[0]+ux*s-uz*1.75,y:ky-.1,z:a[1]+uz*s+ux*1.75,r:-Math.atan2(uz,ux)+Math.PI/2,s:[1,1,1]});
        else if(!insideB(x,z)&&!rayRoadAt(x,z))direkL.push({x,y:H(x,z)-.1,z,r:-Math.atan2(uz,ux)+Math.PI/2,s:[1,1,1]});
      }
      birik=34-((L-birik)%34);if(birik>=34)birik=0;
    }
  }
  // Ana hat demiryolu (YHT / TCDD)
  for(const r of TRAM.raylar){
    seritOr(B,r.p,3.0,.24,[[-1.95,-.05],[-1.65,0],[0,0],[1.65,0],[1.95,-.05]],0x5e5850,rayKotKur);
    const pre28=ornekle(r.p,2.8);
    for(const s of[-1,1]){
      const r0=s*.7175;
      seritOr(B,r.p,2.8,.28,[[r0-.06,0],[r0-.04,.055],[r0+.04,.055],[r0+.06,0]],0xc6cdd4,rayKotKur,pre28);
    }
  }

  // Ray ve yatak ağlarını sahneye ekle (renderOrder=2 ile saydam yol asfaltının üstünde net çizilir)
  const rMat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-10}),.35);
  for(const o of B.values()){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
    g.setIndex(o.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,rMat);m.receiveShadow=true;m.renderOrder=2;m.matrixAutoUpdate=false;scene.add(m);
    cells.push({yol:1,I:m,x:(o.ci+.5)*1000,z:(o.cj+.5)*1000,min:0,far:3500});
  }
  B.clear();
  if(travL.length)inst(gBox,new THREE.MeshLambertMaterial({color:0xffffff}),travL,{cell:600,far:260});
  if(direkL.length)inst(katenerDirekGeo(),vMat,direkL,{cell:700,far:700});
  if(telNok.length){
    const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(telNok,3));
    const tm=new THREE.LineSegments(tg,new THREE.LineBasicMaterial({color:0x22262b,transparent:true,opacity:.65}));
    tm.frustumCulled=false;scene.add(tm);
  }

  // Tramvay durakları: peron, Akçaray turkuaz sundurma ve ışıklı isim tabelası (uzaklık kırpmalı)
  for(const d of TRAM.duraklar){
    // En yakın tramvay hattının yönünü bul
    let ry=0,bd2=1e18,nx=0,nz=1;
    const l=TRAM.grid.get(GKEY(d.x,d.z));
    if(l)for(const s of l){
      let t=((d.x-s.ax)*s.dx+(d.z-s.az)*s.dz)/s.l2;if(t<0)t=0;else if(t>1)t=1;
      const ex=d.x-s.ax-s.dx*t,ez=d.z-s.az-s.dz*t,d2=ex*ex+ez*ez;
      if(d2<bd2){bd2=d2;const ll=Math.sqrt(s.l2)||1;ry=Math.atan2(-s.dz/ll,s.dx/ll);nx=-s.dz/ll;nz=s.dx/ll}
    }
    const px=d.x+nx*2.6,pz=d.z+nz*2.6,y=Math.max(H(px,pz),groundT(px,pz));
    const q=[];
    bx(q,18,.34,2.3,0,.17,0,0xc6c4bc);// peron betonu
    bx(q,18,.04,.16,0,.35,1.02,0xf0c228);// sarı güvenlik şeridi
    for(const sx of[-3.6,0,3.6])bx(q,.12,2.75,.12,sx,1.65,-.82,0x3a4046);// sundurma direkleri
    bx(q,8.6,.14,2.1,0,3.02,-.05,0x009fb3);// Akçaray turkuaz çatı
    bx(q,8.4,.08,1.9,0,2.94,-.05,0xeef2f5);
    bx(q,7.2,1.9,.06,0,1.45,-.86,0x7da4b8);// arka cam pano
    bx(q,3.2,.10,.48,0,.78,-.56,0x6e4a2b);// bekleme bankı
    const sg=new THREE.Group();
    const m=mesh(q);sg.add(m);
    const L=label(d.ad.toLocaleUpperCase('tr'),'#fff','#007a8c');
    const tb=new THREE.Mesh(new THREE.PlaneGeometry(.46*L.r,.46),new THREE.MeshLambertMaterial({map:L.t,side:THREE.DoubleSide}));
    tb.position.set(0,3.36,0);sg.add(tb);
    sg.position.set(px,y,pz);sg.rotation.y=ry;sg.matrixAutoUpdate=false;sg.updateMatrix();scene.add(sg);
    cells.push({yol:1,I:sg,x:px,z:pz,min:0,far:1100});
  }

  // Hareketli Akçaray tramvayları (en uzun hatlara toplam 6 adet 3 modüllü set)
  if(TRAM.zincir.length){
    const mGeo=tramvayAracGeo(),tMat=new THREE.MeshLambertMaterial({vertexColors:true});
    const adet=Math.min(6,Math.max(2,Math.round(TRAM.zincir.reduce((a,z)=>a+z.tot,0)/2400)));
    for(let i=0;i<adet;i++){
      const z=TRAM.zincir[i%TRAM.zincir.length];
      if(z.tot<300)continue;
      const mods=[0,1,2].map(()=>{const m=new THREE.Mesh(mGeo,tMat);m.castShadow=m.receiveShadow=true;scene.add(m);return m});
      const durS=[];
      for(const d of TRAM.duraklar){
        // durağın zincir üzerindeki s konumu
        let bs=-1,bd2=324;
        for(let s=40;s<z.tot-40;s+=15){const q=zincirNokta(z,s,_q0),ex=q[0]-d.x,ez=q[1]-d.z,d2=ex*ex+ez*ez;if(d2<bd2){bd2=d2;bs=s}}
        if(bs>0)durS.push(bs);
      }
      TRAM.araclar.push({z,mods,s:(i+.5)/adet*(z.tot-80)+40,dir:i%2?1:-1,v:8,bekle:0,sonDur:-999,durS,zilT:0,gor:true});
    }
  }

  // Büyük harita ve mini harita katmanına tramvay hattı + durakları ekle (ekran dışı hatları atla)
  HEK.push((g,X,Y,s,w,h)=>{
    if(TRAM.raylar.length){
      g.strokeStyle='#4a525a';g.lineWidth=Math.max(1.5,s*2.2);g.setLineDash([6,4]);
      g.beginPath();
      for(let i=0;i<TRAM.raylar.length;i++){
        const r=TRAM.raylar[i];if(X(r.x1)<-20||X(r.x0)>w+20||Y(r.z1)<-20||Y(r.z0)>h+20)continue;
        const p=r.p;g.moveTo(X(p[0][0]),Y(p[0][1]));for(let j=1;j<p.length;j++)g.lineTo(X(p[j][0]),Y(p[j][1]));
      }
      g.stroke();g.setLineDash([]);
    }
    if(TRAM.hatlar.length){
      g.strokeStyle='#00d2e8';g.lineWidth=Math.max(2.6,s*4.2);g.lineCap='round';g.lineJoin='round';
      g.beginPath();
      for(let i=0;i<TRAM.hatlar.length;i++){
        const r=TRAM.hatlar[i];if(X(r.x1)<-20||X(r.x0)>w+20||Y(r.z1)<-20||Y(r.z0)>h+20)continue;
        const p=r.p;g.moveTo(X(p[0][0]),Y(p[0][1]));for(let j=1;j<p.length;j++)g.lineTo(X(p[j][0]),Y(p[j][1]));
      }
      g.stroke();
    }
    if(s>.045){
      for(let i=0;i<TRAM.duraklar.length;i++){
        const d=TRAM.duraklar[i],px=X(d.x),py=Y(d.z);if(px<-12||py<-12||px>w+12||py>h+12)continue;
        g.fillStyle='#008fa0';g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.roundRect(px-7,py-7,14,14,3);g.fill();g.stroke();
        g.fillStyle='#fff';g.font='800 11px "Barlow Condensed"';g.textAlign='center';g.fillText('T',px,py+4);
      }
    }
  });
  MEK.push((g,s,yaw)=>{
    if(!TRAM.hatlar.length)return;
    const R=168,rad=R/s*1.1,x0=pl.x-rad,x1=pl.x+rad,z0=pl.z-rad,z1=pl.z+rad;
    g.save();g.setTransform(1,0,0,1,0,0);g.translate(R,R);g.rotate(yaw);g.scale(s,s);g.translate(-pl.x,-pl.z);
    g.strokeStyle='#00d2e8';g.lineWidth=Math.max(2.5,3/s);g.lineCap='round';
    g.beginPath();
    for(let i=0;i<TRAM.hatlar.length;i++){
      const r=TRAM.hatlar[i];if(r.x1<x0||r.x0>x1||r.z1<z0||r.z0>z1)continue;
      const p=r.p;g.moveTo(p[0][0],p[0][1]);for(let j=1;j<p.length;j++)g.lineTo(p[j][0],p[j][1]);
    }
    g.stroke();
    g.restore();
  });
};

TRAM.tick=function(d){
  if(!TRAM.hazir||!TRAM.araclar.length)return;
  const cx=cam.position.x,cz=cam.position.z;
  for(let i=0;i<TRAM.araclar.length;i++){
    const tr=TRAM.araclar[i],z=tr.z,q0=zincirNokta(z,tr.s,_q0);
    const dxC=q0[0]-cx,dzC=q0[1]-cz,d2C=dxC*dxC+dzC*dzC,uz=d2C<1400*1400;
    // Uzak tramvaylarda durak/engel taraması ve modül hesabı yapma
    if(!uz){
      if(tr.gor){tr.gor=false;for(let k=0;k<3;k++)tr.mods[k].visible=false}
      if(tr.bekle>0){tr.bekle-=d;tr.v=lerp(tr.v,0,Math.min(1,d*4))}
      else{
        tr.v=lerp(tr.v,10.5,Math.min(1,d*1.8));
        tr.s+=tr.v*tr.dir*d;
        if(tr.s>z.tot-22){tr.s=z.tot-22;tr.dir=-1;tr.bekle=4;tr.sonDur=-999}
        else if(tr.s<22){tr.s=22;tr.dir=1;tr.bekle=4;tr.sonDur=-999}
      }
      continue;
    }
    // Oyuncu/araç rayın hemen önündeyse yavaşla ve zil çal
    const dxP=pl.x-q0[0],dzP=pl.z-q0[1];
    let engel=false;
    if(dxP*dxP+dzP*dzP<3600){
      const onX=q0[0]+q0[2]*tr.dir*14,onZ=q0[1]+q0[3]*tr.dir*14;
      engel=Math.hypot(pl.x-onX,pl.z-onZ)<7.5;
      if(engel&&T0-tr.zilT>3.2&&play&&dxP*dxP+dzP*dzP<2025){tr.zilT=T0;snd.zil&&snd.zil(.8)}
    }
    if(tr.bekle>0){tr.bekle-=d;tr.v=lerp(tr.v,0,Math.min(1,d*4))}
    else if(engel){tr.v=lerp(tr.v,0,Math.min(1,d*5))}
    else{
      // Durağa yaklaşıyorsa yavaşla ve 5 sn bekle
      let dur=false;
      for(let j=0;j<tr.durS.length;j++){
        const ds=tr.durS[j];
        if(Math.abs(ds-tr.sonDur)<30)continue;
        const fark=(ds-tr.s)*tr.dir;
        if(fark>0&&fark<22){tr.v=lerp(tr.v,Math.max(1.8,fark*.42),Math.min(1,d*3));dur=true;if(fark<2.5){tr.bekle=5.2;tr.sonDur=ds}break}
      }
      if(!dur)tr.v=lerp(tr.v,10.5,Math.min(1,d*1.8));
      tr.s+=tr.v*tr.dir*d;
      if(tr.s>z.tot-22){tr.s=z.tot-22;tr.dir=-1;tr.bekle=4;tr.sonDur=-999}
      else if(tr.s<22){tr.s=22;tr.dir=1;tr.bekle=4;tr.sonDur=-999}
    }
    // 3 mafsallı modülü rayın eğrisine ve eğimine oturt (sıfır yeni dizi)
    const egimHesap=d2C<350*350;
    tr.gor=true;
    for(let k=0;k<3;k++){
      const m=tr.mods[k];m.visible=true;
      const sm_=clamp(tr.s+(k-1)*9.6*tr.dir,2,z.tot-2);
      const q=zincirNokta(z,sm_,_q1),y=rayKot(q[0],q[1],RO[0])+.05;
      let eg=0;
      if(egimHesap){
        const qa=zincirNokta(z,sm_-3.5,_qa),qb=zincirNokta(z,sm_+3.5,_qb);
        eg=Math.atan2(rayKot(qb[0],qb[1],RO[0])-rayKot(qa[0],qa[1],RO[0]),7.0)*tr.dir;
      }
      m.position.set(q[0],y,q[1]);
      m.rotation.set(eg,Math.atan2(-q[2]*tr.dir,-q[3]*tr.dir),0,'YXZ');
    }
  }
};
})();
