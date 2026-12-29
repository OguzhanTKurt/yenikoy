// Kavşaklar, adalar, yol çizgileri, levhalar, trafik ışıkları ve çelik oto korkuluklar.
'use strict';
const KAV={hazir:false,dugum:[],kume:[],ada:[],damla:[],barKutu:[],isik:[],dur:[],levha:[],parca:[],tick:null,
  aGrid:new Map(),dGrid:new Map(),kGrid:new Map(),uGrid:new Map(),yGrid:new Map()};

(()=>{
const RS=[12,9,7,5],CYC=44,G0=22,Y0=3,AR=2,G1=12,Y1=3;// ışık çevrimi: ana 22s yeşil + 3s sarı + 2s tüm kırmızı + tali 12s yeşil + 3s sarı + 2s tüm kırmızı
const gKey=(x,z,sz=80)=>Math.floor(x/sz)*1000+Math.floor(z/sz);
const gPut=(G,x0,x1,z0,z1,o,sz=80)=>{for(let i=Math.floor(x0/sz);i<=Math.floor(x1/sz);i++)for(let j=Math.floor(z0/sz);j<=Math.floor(z1/sz);j++){const k=i*1000+j;(G.get(k)||G.set(k,[]).get(k)).push(o)}};
const aFark=(a,b)=>{let d=b-a;while(d<=-Math.PI)d+=TAU;while(d>Math.PI)d-=TAU;return d};
const segKes=(a,b,c,d)=>{const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],dn=ux*vz-uz*vx;if(Math.abs(dn)<1e-8)return false;const qx=c[0]-a[0],qz=c[1]-a[1],u=(qx*vz-qz*vx)/dn,v=(qx*uz-qz*ux)/dn;return u>1e-4&&u<1-1e-4&&v>1e-4&&v<1-1e-4};
const alan2=P=>{let s=0;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return s*.5};
const icinde=(x,z,P)=>{let inside=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}return inside};
const kenarUz=(x,z,P)=>{let bd=1e9;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<bd)bd=d}return bd};
function kendiKeser(P){const n=P.length;if(n<3)return true;for(let i=0;i<n;i++)if(!Number.isFinite(P[i][0])||!Number.isFinite(P[i][1]))return true;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];for(let j=i+2;j<n;j++){if(i==0&&j==n-1)continue;if(segKes(a,b,P[j],P[(j+1)%n]))return true}}return false}
KAV.kendiKeser=kendiKeser;

// yol üzerinde mesafeye göre konum ve yön
function yolNokta(r,s){
  const p=r.p,L=r._L;s=clamp(s,0,r._tot);let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m]<=s?a=m:b=m}
  const t=(s-L[a])/((L[b]-L[a])||1),dx=p[b][0]-p[a][0],dz=p[b][1]-p[a][1],l=Math.hypot(dx,dz)||1;
  return[lerp(p[a][0],p[b][0],t),lerp(p[a][1],p[b][1],t),dx/l,dz/l];
}
function yolYakinS(r,x,z){
  const p=r.p,L=r._L;let bd=1e9,bs=0;
  for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1),d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(d<bd){bd=d;bs=L[i]+Math.sqrt(l2)*t}}
  return[bs,bd];
}
function yolDilim(r,s0,s1){
  const rev=s1<s0,a=Math.min(s0,s1),b=Math.max(s0,s1),out=[],q0=yolNokta(r,a),q1=yolNokta(r,b);out.push([q0[0],q0[1]]);
  for(let i=1;i<r.p.length-1;i++)if(r._L[i]>a+.3&&r._L[i]<b-.3)out.push([r.p[i][0],r.p[i][1]]);
  out.push([q1[0],q1[1]]);if(rev)out.reverse();return out;
}

/* ---------- 1. düğüm bulma ve yaylı kavşak çokgeni ---------- */
function dugumBul(){
  const yol=YOL.L,segs=[],sg=new Map();
  yol.forEach((r,ri)=>{
    r._idx=ri;const p=r.p,L=new Float64Array(p.length);for(let i=1;i<p.length;i++)L[i]=L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    r._L=L;r._tot=L[p.length-1];if(r.c>3||r.halka||r._tot<1)return;
    for(let i=0;i<p.length-1;i++){
      const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.1)continue;
      const o={ri,r,i,ax:a[0],az:a[1],bx:b[0],bz:b[1],dx,dz,l,hw:r.w*.5,c:r.c};segs.push(o);
      gPut(sg,Math.min(a[0],b[0])-4,Math.max(a[0],b[0])+4,Math.min(a[1],b[1])-4,Math.max(a[1],b[1])+4,o,40);
    }
  });
  const aday=[];
  // kesişen iki farklı yol parçası
  for(const s of segs){
    const seen=new Set();
    for(let ci=Math.floor((Math.min(s.ax,s.bx)-2)/40);ci<=Math.floor((Math.max(s.ax,s.bx)+2)/40);ci++)
      for(let cj=Math.floor((Math.min(s.az,s.bz)-2)/40);cj<=Math.floor((Math.max(s.az,s.bz)+2)/40);cj++){
        const l=sg.get(ci*1000+cj);if(!l)continue;
        for(const q of l){
          if(q.ri<=s.ri||seen.has(q))continue;seen.add(q);
          const dn=s.dx*q.dz-s.dz*q.dx;if(Math.abs(dn)<1e-6)continue;
          const sinA=Math.abs(dn)/(s.l*q.l);if(sinA<.12)continue;
          const rx=q.ax-s.ax,rz=q.az-s.az,u=(rx*q.dz-rz*q.dx)/dn,v=(rx*s.dz-rz*s.dx)/dn;
          if(u>=-.02&&u<=1.02&&v>=-.02&&v<=1.02)aday.push([s.ax+s.dx*clamp(u,0,1),s.az+s.dz*clamp(u,0,1)]);
        }
      }
  }
  // uç noktaların başka yol parçasına bağlanması ve 3+ dereceli ortak düğümler
  const vd=new Map();
  for(let ri=0;ri<yol.length;ri++){
    const r=yol[ri];if(r.c>3||r.halka||r._tot<1)continue;
    for(let i=0;i<r.p.length;i++){
      const q=r.p[i],k=Math.round(q[0])+','+Math.round(q[1]),d=vd.get(k)||vd.set(k,{x:q[0],z:q[1],n:0}).get(k);
      d.n+=i&&i<r.p.length-1?2:1;
    }
    for(const q of[r.p[0],r.p[r.p.length-1]]){
      const l=sg.get(gKey(q[0],q[1],40));if(!l)continue;
      let bd=9,bp=null;
      for(const s of l){
        if(s.ri==ri)continue;
        const t=clamp(((q[0]-s.ax)*s.dx+(q[1]-s.az)*s.dz)/(s.l*s.l),0,1),px=s.ax+s.dx*t,pz=s.az+s.dz*t,d=Math.hypot(q[0]-px,q[1]-pz);
        if(d<Math.min(2.4,s.hw+.8)&&d<bd){bd=d;bp=[px,pz]}
      }
      if(bp)aday.push(bp);
    }
  }
  for(const d of vd.values())if(d.n>2)aday.push([d.x,d.z]);

  // 2,8 m içindeki adayları tek düğümde topla
  const mer=[];const mg=new Map();
  for(const p of aday){
    if(GOB.some(g=>Math.hypot(p[0]-g.x,p[1]-g.z)<g.R+g.w*.5+2.5))continue;
    let bul=null;
    for(let i=-1;i<=1&&!bul;i++)for(let j=-1;j<=1&&!bul;j++){
      const l=mg.get((Math.floor(p[0]/12)+i)*1000+Math.floor(p[1]/12)+j);if(!l)continue;
      for(const m of l)if(Math.hypot(p[0]-m.x,p[1]-m.z)<2.8){bul=m;break}
    }
    if(bul){bul.sx+=p[0];bul.sz+=p[1];bul.n++;bul.x=bul.sx/bul.n;bul.z=bul.sz/bul.n}
    else{const m={x:p[0],z:p[1],sx:p[0],sz:p[1],n:1};mer.push(m);const k=gKey(m.x,m.z,12);(mg.get(k)||mg.set(k,[]).get(k)).push(m)}
  }

  // her düğümden çıkan kolları bul ve açıya göre sırala
  const dugum=[];
  for(const m of mer){
    const rSet=new Set();
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=sg.get((Math.floor(m.x/40)+i)*1000+Math.floor(m.z/40)+j);if(l)for(const s of l)rSet.add(s.ri)}
    const kol=[];
    for(const ri of rSet){
      const r=yol[ri],[s0,d]=yolYakinS(r,m.x,m.z);if(d>Math.max(2.6,r.w*.45))continue;
      const bq=yolNokta(r,s0);
      for(const dir of[-1,1]){
        const kal=dir<0?s0:r._tot-s0;if(kal<1.8)continue;
        const dm=Math.min(kal,Math.max(3.5,r.w*.6)),nq=yolNokta(r,s0+dir*dm);
        let ux=nq[0]-bq[0],uz=nq[1]-bq[1];const ul=Math.hypot(ux,uz);if(ul<.1)continue;ux/=ul;uz/=ul;
        kol.push({ri,r,s0,dir,ux,uz,ang:Math.atan2(uz,ux),hw:r.w*.5,w:r.w,c:r.c,avail:kal,kes:r.w*.5+1,next:-1,nextD:1e9});
      }
    }
    kol.sort((a,b)=>a.ang-b.ang);
    // aynı yöne giden çakışık kolları tekilleştir
    const tek=[];
    for(const k of kol){
      const o=tek.find(q=>Math.abs(aFark(q.ang,k.ang))<.24);
      if(!o)tek.push(k);
      else if(k.c<o.c||(k.c==o.c&&k.w>o.w)){tek[tek.indexOf(o)]=k}
    }
    if(tek.length<3)continue;
    tek.sort((a,b)=>a.ang-b.ang);
    const id=dugum.length,c=Math.min(...tek.map(k=>k.c));
    dugum.push({id,x:m.x,z:m.z,c,kol:tek,poly:[],kenar:[],R:8,x0:m.x,x1:m.x,z0:m.z,z1:m.z,kume:-1,seg:[m.x-.5,m.z,m.x+.5,m.z,Math.max(...tek.map(k=>k.hw)),c]});
  }

  // aynı yol üstündeki komşu düğümlere göre kol boylarını sınırla
  const rDug=new Map();
  for(const d of dugum)for(const k of d.kol){let a=rDug.get(k.ri);if(!a)rDug.set(k.ri,a=[]);if(!a.some(q=>q.id==d.id))a.push({id:d.id,s:k.s0})}
  for(const a of rDug.values())a.sort((x,y)=>x.s-y.s);
  for(const d of dugum)for(const k of d.kol){
    const a=rDug.get(k.ri),idx=a.findIndex(q=>q.id==d.id),ni=idx+k.dir;
    if(ni>=0&&ni<a.length){const dist=Math.abs(a[ni].s-k.s0);if(dist>1){k.next=a[ni].id;k.nextD=dist;k.avail=Math.min(k.avail,dist*.48)}}
  }
  return{dugum,sg};
}

function cokgenKur(d){
  const K=d.kol.length,nx=d.x,nz=d.z;
  const dene=olcek=>{
    const gaps=[],maxA=d.kol.map((k,i)=>{
      const p=d.kol[(i+K-1)%K],q=d.kol[(i+1)%K],r=RS[Math.min(k.c,p.c,q.c)]*olcek;
      return Math.max(1.2,Math.min(k.avail,k.hw+r*1.5+3,25));
    });
    const tR=new Float64Array(K),tL=new Float64Array(K);
    for(let i=0;i<K;i++){
      const A=d.kol[i],B=d.kol[(i+1)%K];
      let dl=B.ang-A.ang;if(dl<=0)dl+=TAU;
      const nAx=-A.uz,nAz=A.ux,nBx=B.uz,nBz=-B.ux,r0=RS[Math.min(A.c,B.c)]*olcek;
      const pts=[];
      if(dl>0.26&&dl<Math.PI-0.14&&olcek>0){
        const det=nAx*nBz-nAz*nBx;
        const c0x=(A.hw*nBz-nAz*B.hw)/det,c0z=(nAx*B.hw-A.hw*nBx)/det;
        const crx=(nBz-nAz)/det,crz=(nAx-nBx)/det;
        const tA0=c0x*A.ux+c0z*A.uz,sB0=c0x*B.ux+c0z*B.uz,kA=crx*A.ux+crz*A.uz,kB=crx*B.ux+crz*B.uz;
        let r=r0;if(kA>1e-4)r=Math.min(r,(maxA[i]-tA0)/kA);if(kB>1e-4)r=Math.min(r,(maxA[(i+1)%K]-sB0)/kB);
        if(r>=.55&&tA0+r*kA>=.4&&sB0+r*kB>=.4){
          const tA=tA0+r*kA,sB=sB0+r*kB,Cx=nx+c0x+r*crx,Cz=nz+c0z+r*crz;
          const a0=Math.atan2(-nAz,-nAx),sw=-(Math.PI-dl),st=Math.max(4,Math.min(9,Math.ceil(Math.abs(sw)*r/1.9)));
          for(let j=0;j<=st;j++){const a=a0+sw*j/st;pts.push([Cx+Math.cos(a)*r,Cz+Math.sin(a)*r])}
          tL[i]=tA;tR[(i+1)%K]=sB;
        }else{
          const tA=clamp(tA0,.8,maxA[i]),sB=clamp(sB0,.8,maxA[(i+1)%K]);
          const p0=[nx+tA*A.ux+A.hw*nAx,nz+tA*A.uz+A.hw*nAz],p2=[nx+sB*B.ux+B.hw*nBx,nz+sB*B.uz+B.hw*nBz];
          const p1=[nx+c0x*.5+(p0[0]+p2[0]-2*nx)*.25,nz+c0z*.5+(p0[1]+p2[1]-2*nz)*.25];
          for(let j=0;j<=4;j++){const q=j/4,e=1-q;pts.push([e*e*p0[0]+2*q*e*p1[0]+q*q*p2[0],e*e*p0[1]+2*q*e*p1[1]+q*q*p2[1]])}
          tL[i]=tA;tR[(i+1)%K]=sB;
        }
      }else if(dl<=Math.PI+0.14){
        const tA=Math.min(maxA[i],Math.max(A.hw,B.hw)+2),sB=Math.min(maxA[(i+1)%K],Math.max(A.hw,B.hw)+2);
        const p0=[nx+tA*A.ux+A.hw*nAx,nz+tA*A.uz+A.hw*nAz],p2=[nx+sB*B.ux+B.hw*nBx,nz+sB*B.uz+B.hw*nBz];
        pts.push(p0,[(p0[0]+p2[0])*.5,(p0[1]+p2[1])*.5],p2);tL[i]=tA;tR[(i+1)%K]=sB;
      }else{
        const tA=Math.min(maxA[i],A.hw+1.4),sB=Math.min(maxA[(i+1)%K],B.hw+1.4),Ro=Math.max(A.hw,B.hw);
        const a0=Math.atan2(nAz,nAx),sw=dl-Math.PI,st=Math.max(3,Math.ceil(sw/.5));
        pts.push([nx+tA*A.ux+A.hw*nAx,nz+tA*A.uz+A.hw*nAz]);
        for(let j=0;j<=st;j++){const a=a0+sw*j/st;pts.push([nx+Math.cos(a)*Ro,nz+Math.sin(a)*Ro])}
        pts.push([nx+sB*B.ux+B.hw*nBx,nz+sB*B.uz+B.hw*nBz]);tL[i]=tA;tR[(i+1)%K]=sB;
      }
      gaps.push(pts);
    }
    const T=d.kol.map((k,i)=>Math.min(maxA[i],Math.max(tR[i],tL[i],k.hw*.65+.8)));
    const raw=[],dis=[];// dis[i]: i -> i+1 kenarı dış yay mı (true) yoksa kol ağzı mı (false)
    const ek=(pt,dFlag)=>{if(raw.length){const o=raw[raw.length-1];if(Math.hypot(pt[0]-o[0],pt[1]-o[1])<.12)return}raw.push(pt);dis.push(dFlag)};
    for(let i=0;i<K;i++){
      const k=d.kol[i],nLx=-k.uz,nLz=k.ux,nRx=k.uz,nRz=-k.ux;
      ek([nx+T[i]*k.ux+k.hw*nRx,nz+T[i]*k.uz+k.hw*nRz],false);
      ek([nx+T[i]*k.ux+k.hw*nLx,nz+T[i]*k.uz+k.hw*nLz],true);
      for(const q of gaps[i])ek(q,true);
    }
    if(raw.length>2&&Math.hypot(raw[0][0]-raw[raw.length-1][0],raw[0][1]-raw[raw.length-1][1])<.12){raw.pop();dis.pop()}
    return{raw,dis,T};
  };
  let son=null;
  for(const ol of[1,.6,.3,0]){
    const q=dene(ol);
    if(q.raw.length>=3&&!kendiKeser(q.raw)&&icinde(nx,nz,q.raw)){son=q;break}
  }
  if(!son){// en kötü durumda garanti basit çokgen
    const R=Math.max(...d.kol.map(k=>k.hw))*1.15+.6,raw=[],dis=[];
    for(let i=0;i<16;i++){const a=i/16*TAU;raw.push([nx+Math.cos(a)*R,nz+Math.sin(a)*R]);dis.push(true)}
    son={raw,dis,T:d.kol.map(()=>R)};
  }
  if(alan2(son.raw)<0){son.raw.reverse();son.dis.reverse()}
  d.poly=son.raw;d.kenar=son.dis;d.kol.forEach((k,i)=>k.kes=son.T[i]);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,R=0;
  for(const q of d.poly){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);R=Math.max(R,Math.hypot(q[0]-nx,q[1]-nz))}
  d.x0=x0;d.x1=x1;d.z0=z0;d.z1=z1;d.R=R;
  gPut(KAV.aGrid,x0-SEV-1,x1+SEV+1,z0-SEV-1,z1+SEV+1,d,80);
  gPut(KAV.kGrid,x0-45,x1+45,z0-45,z1+45,d,80);
}

// basit çokgen üçgenleme (yıldız ya da kulak kesme)
function ucgenle(P,cx,cz){
  const n=P.length,tri=[];
  let yildiz=icinde(cx,cz,P);
  if(yildiz)for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];if((a[0]-cx)*(b[1]-cz)-(a[1]-cz)*(b[0]-cx)<=1e-4){yildiz=false;break}}
  if(yildiz)return{yildiz:true};
  // kulak kesme
  const idx=[...Array(n).keys()];
  const ptIn=(p,a,b,c)=>{const s1=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),s2=(c[0]-b[0])*(p[1]-b[1])-(c[1]-b[1])*(p[0]-b[0]),s3=(a[0]-c[0])*(p[1]-c[1])-(a[1]-c[1])*(p[0]-c[0]);return s1>=0&&s2>=0&&s3>=0};
  let guv=n*n+10;
  while(idx.length>3&&guv-->0){
    let cut=false;
    for(let i=0;i<idx.length;i++){
      const a=idx[(i+idx.length-1)%idx.length],b=idx[i],c=idx[(i+1)%idx.length],A=P[a],B=P[b],C2=P[c];
      if((B[0]-A[0])*(C2[1]-A[1])-(B[1]-A[1])*(C2[0]-A[0])<=1e-6)continue;
      let ok=true;for(const k of idx)if(k!=a&&k!=b&&k!=c&&ptIn(P[k],A,B,C2)){ok=false;break}
      if(ok){tri.push([a,b,c]);idx.splice(i,1);cut=true;break}
    }
    if(!cut)break;
  }
  if(idx.length==3)tri.push([idx[0],idx[1],idx[2]]);
  return{yildiz:false,tri};
}

/* ---------- 2. kümeler ve kapalı boşluk adaları ---------- */
function kumeleriKur(dugum){
  const n=dugum.length,vis=new Uint8Array(n),kume=[];
  for(let i=0;i<n;i++){
    if(vis[i])continue;
    const q=[i],grp=[];vis[i]=1;
    while(q.length){
      const u=q.pop(),du=dugum[u];grp.push(du);
      for(let j=0;j<n;j++){
        if(vis[j])continue;const dv=dugum[j];
        if((du.c==0||dv.c==0)&&Math.hypot(du.x-dv.x,du.z-dv.z)<45){vis[j]=1;q.push(j)}
      }
    }
    const ki=kume.length;let sx=0,sz=0,c=9,has0=false,has12=false,hasDik=false;
    for(const d of grp){d.kume=ki;sx+=d.x;sz+=d.z;c=Math.min(c,d.c);for(const k of d.kol){if(k.c==0)has0=true;if(k.c==1||k.c==2)has12=true}}
    const cx=sx/grp.length,cz=sz/grp.length;let R=0;for(const d of grp)R=Math.max(R,Math.hypot(d.x-cx,d.z-cz)+d.R);
    // kümenin ana eksenini (en geniş 0. sınıf yolun yönü) bul
    let ax=1,az=0,aw=-1;
    for(const d of grp)for(const k of d.kol)if(k.c==c&&k.w>aw){aw=k.w;ax=k.ux;az=k.uz}
    for(const d of grp)for(const k of d.kol)if(Math.abs(k.ux*ax+k.uz*az)<.5)hasDik=true;
    const km={id:ki,dugum:grp,x:cx,z:cz,R,c,ax,az,isikli:has0&&(has12||(grp.length>=4&&hasDik)),faz:karma(Math.round(cx),Math.round(cz))*CYC,adalar:[]};
    kume.push(km);
  }
  return kume;
}

// içe ötelenmiş ve köşeleri yuvarlatılmış ada çokgeni
function icOtele(C,offs){
  const n=C.length,L=[];
  for(let i=0;i<n;i++){
    const a=C[i],b=C[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.1)continue;
    const nx=-dz/l,nz=dx/l,o=offs[i];L.push({ax:a[0]+nx*o,az:a[1]+nz*o,dx:dx/l,dz:dz/l,nx,nz});
  }
  if(L.length<3)return null;
  const V=[];
  for(let i=0;i<L.length;i++){
    const p=L[(i+L.length-1)%L.length],q=L[i],dn=p.dx*q.dz-p.dz*q.dx;
    if(Math.abs(dn)<.08)V.push([q.ax,q.az]);
    else{const t=((q.ax-p.ax)*q.dz-(q.az-p.az)*q.dx)/dn;V.push([p.ax+p.dx*t,p.az+p.dz*t])}
  }
  // köşeleri yumuşat
  const out=[];
  for(let i=0;i<V.length;i++){
    const a=V[(i+V.length-1)%V.length],b=V[i],c=V[(i+1)%V.length];
    const u=Math.hypot(a[0]-b[0],a[1]-b[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]);if(u<.2||v<.2)continue;
    const d=Math.min(1.2,u*.35,v*.35),A=[b[0]+(a[0]-b[0])/u*d,b[1]+(a[1]-b[1])/u*d],B=[b[0]+(c[0]-b[0])/v*d,b[1]+(c[1]-b[1])/v*d];
    for(let k=0;k<=3;k++){const t=k/3,e=1-t;out.push([e*e*A[0]+2*t*e*b[0]+t*t*B[0],e*e*A[1]+2*t*e*b[1]+t*t*B[1]])}
  }
  return out;
}

function adalariBul(kume,dugum,sg){
  const adalar=[];
  const yolDeg=(x,z,m=.25)=>{const l=sg.get(gKey(x,z,40));if(!l)return false;for(let i=0;i<l.length;i++){const s=l[i],t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/(s.l*s.l),0,1);if(Math.hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t)<s.hw+m)return true}return false};
  for(const km of kume){
    if(km.dugum.length<2)continue;
    const idSet=new Set(km.dugum.map(d=>d.id));
    // küme içi kenarlar (iki düğümü bağlayan yol parçaları)
    const edges=[],seenE=new Set();
    for(const d of km.dugum)for(const k of d.kol){
      if(k.next<0||!idSet.has(k.next)||k.nextD>85)continue;
      const key=Math.min(d.id,k.next)+','+Math.max(d.id,k.next)+','+k.ri;
      if(seenE.has(key))continue;seenE.add(key);
      const d2=dugum[k.next],k2=d2.kol.find(q=>q.ri==k.ri&&q.next==d.id);if(!k2)continue;
      edges.push({u:d.id,v:d2.id,hw:k.hw,r:k.r,s0:k.s0,s1:k2.s0});
    }
    if(edges.length<3)continue;
    // yarı kenar grafı
    const he=[],out=new Map();
    for(const id of idSet)out.set(id,[]);
    edges.forEach((e,ei)=>{
      const pUV=yolDilim(e.r,e.s0,e.s1),pVU=[...pUV].reverse();
      const ang=P=>Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);
      const h0={id:he.length,u:e.u,v:e.v,pts:pUV,hw:e.hw,ang:ang(pUV),twin:he.length+1,vis:0};
      const h1={id:he.length+1,u:e.v,v:e.u,pts:pVU,hw:e.hw,ang:ang(pVU),twin:he.length,vis:0};
      he.push(h0,h1);out.get(e.u).push(h0);out.get(e.v).push(h1);
    });
    for(const l of out.values())l.sort((a,b)=>a.ang-b.ang);
    for(const h0 of he){
      if(h0.vis)continue;
      const cyc=[];let cur=h0,ok=false;
      for(let s=0;s<8;s++){
        if(cur.vis)break;cur.vis=1;cyc.push(cur);
        const l=out.get(cur.v),ti=l.findIndex(q=>q.id==cur.twin);if(ti<0)break;
        cur=l[(ti+1)%l.length];if(cur==h0){ok=true;break}
      }
      if(!ok||cyc.length<3)continue;
      // kapalı çevrim çokgeni ve her kenarın yol yarı-genişliği
      const C=[],offs=[];
      for(const h of cyc)for(let i=0;i<h.pts.length-1;i++){C.push(h.pts[i]);offs.push(h.hw+.45)}
      const Araw=alan2(C);if(Araw<=15||Araw>1400)continue;
      const P=icOtele(C,offs);if(!P||P.length<4||kendiKeser(P))continue;
      const A=alan2(P);if(A<5||A>=400)continue;
      let cx=0,cz=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
      for(const q of P){cx+=q[0];cz+=q[1];x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
      cx/=P.length;cz/=P.length;if(!icinde(cx,cz,P))continue;
      if(kenarUz(cx,cz,P)<.55||yolDeg(cx,cz,.1)||P.some(q=>yolDeg(q[0],q[1],.1)))continue;
      const ada={kume:km.id,c:km.c,poly:P,cx,cz,alan:A,cim:A>45,x0,x1,z0,z1,h:.15};
      adalar.push(ada);km.adalar.push(ada);
      gPut(KAV.dGrid,x0-.5,x1+.5,z0-.5,z1+.5,ada,80);
    }
  }
  return adalar;
}

/* ---------- 3. tali kollarda damla biçimli ayırıcı ada ---------- */
function damlalariBul(dugum,kume){
  const L=[];
  for(const d of dugum){
    if(d.c>1)continue;
    for(const k of d.kol){
      if(k.c<=d.c||k.avail<18||k.w<4.5)continue;
      if(k.next>=0&&dugum[k.next].kume==d.kume)continue;// küme içi kısa bağlantı değil
      const sStart=k.kes+1.6,len=clamp(k.avail*.32,6.5,10.5),sEnd=sStart+len;
      if(sEnd>k.avail-3)continue;
      const hw=clamp(k.w*.085,.32,.60),h=k.w>=7.5?.11:.05,P=[];
      // burun kavşağa bakan yarım daire, geriye doğru incelen damla
      const n=12,q0=yolNokta(k.r,k.s0+k.dir*sStart),tx=q0[2]*k.dir,tz=q0[3]*k.dir,nx=-tz,nz=tx;
      for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI;const u=sStart-Math.cos(a)*hw*.8,v=Math.sin(a)*hw;const q=yolNokta(k.r,k.s0+k.dir*u),rx=-q[3]*k.dir,rz=q[2]*k.dir;P.push([q[0]+rx*v,q[1]+rz*v])}
      for(let i=1;i<=n;i++){const t=i/n,u=lerp(sStart,sEnd,t),v=hw*(1-t)**.85;const q=yolNokta(k.r,k.s0+k.dir*u),rx=-q[3]*k.dir,rz=q[2]*k.dir;P.push([q[0]+rx*v,q[1]+rz*v])}
      for(let i=n-1;i>=1;i--){const t=i/n,u=lerp(sStart,sEnd,t),v=-hw*(1-t)**.85;const q=yolNokta(k.r,k.s0+k.dir*u),rx=-q[3]*k.dir,rz=q[2]*k.dir;P.push([q[0]+rx*v,q[1]+rz*v])}
      if(alan2(P)<0)P.reverse();
      if(kendiKeser(P))continue;
      let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,cx=0,cz=0;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);cx+=q[0];cz+=q[1]}cx/=P.length;cz/=P.length;
      const o={d,k,c:k.c,poly:P,cx,cz,h,x0,x1,z0,z1};L.push(o);
      gPut(KAV.yGrid,x0-.5,x1+.5,z0-.5,z1+.5,o,80);
    }
  }
  return L;
}

/* ---------- core.js sorguları (sıfır yeni nesne) ---------- */
KAV.yol=function(x,z){
  if(!KAV.hazir)return null;
  // adanın üstü asfalt değildir
  const dl=KAV.dGrid.get(gKey(x,z,80));
  if(dl)for(let i=0;i<dl.length;i++){const a=dl[i];if(x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1&&icinde(x,z,a.poly))return null}
  const al=KAV.aGrid.get(gKey(x,z,80));if(!al)return null;
  let best=null;
  for(let i=0;i<al.length;i++){
    const d=al[i];if(x<d.x0||x>d.x1||z<d.z0||z>d.z1)continue;
    if(icinde(x,z,d.poly)&&(!best||d.c<best[5]))best=d.seg;
  }
  return best;
};
KAV.adaIc=function(x,z){
  const dl=KAV.dGrid.get(gKey(x,z,80));if(!dl)return false;
  for(let i=0;i<dl.length;i++){const a=dl[i];if(x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1&&icinde(x,z,a.poly))return true}
  return false;
};
KAV.zemin=function(x,z){
  if(!KAV.hazir)return 0;
  let y=0;
  const dl=KAV.dGrid.get(gKey(x,z,80));
  if(dl)for(let i=0;i<dl.length;i++){
    const a=dl[i];if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)continue;
    if(icinde(x,z,a.poly)){const ed=kenarUz(x,z,a.poly);y=Math.max(y,RO[a.c]+.012+a.h*clamp(ed/.22,0,1))}
  }
  const al=KAV.aGrid.get(gKey(x,z,80));
  if(al)for(let i=0;i<al.length;i++){
    const d=al[i];if(x<d.x0-SEV||x>d.x1+SEV||z<d.z0-SEV||z>d.z1+SEV)continue;
    const h=RO[d.c]+.012;
    if(icinde(x,z,d.poly))y=Math.max(y,h);
    else{const u=kenarUz(x,z,d.poly);if(u<SEV)y=Math.max(y,h*(1-u/SEV))}
  }
  const yl=KAV.yGrid.get(gKey(x,z,80));
  if(yl)for(let i=0;i<yl.length;i++){
    const o=yl[i];if(x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;
    if(icinde(x,z,o.poly)){const ed=kenarUz(x,z,o.poly);y=Math.max(y,RO[o.c]+o.h*clamp(ed/.25,0,1))}
  }
  return y;
};
// 0: normal şerit, 1: kavşak içi/ağzı (çizgisiz), 2: 0. sınıf yaklaşma (sık kesik çizgi)
KAV.seritKes=function(x,z,r){
  if(!KAV.hazir||r.c>3)return 0;
  const al=KAV.aGrid.get(gKey(x,z,80));
  if(al)for(let i=0;i<al.length;i++){
    const d=al[i];if(x<d.x0-2||x>d.x1+2||z<d.z0-2||z>d.z1+2)continue;
    if(icinde(x,z,d.poly)||kenarUz(x,z,d.poly)<1.4)return 1;
  }
  if(r.c==0){
    const kl=KAV.kGrid.get(gKey(x,z,80));
    if(kl)for(let i=0;i<kl.length;i++){
      const d=kl[i];if(d.c>0)continue;
      const dist=Math.hypot(x-d.x,z-d.z);
      if(dist<d.R+42)return 2;
    }
  }
  return 0;
};
// tali yol yüksek sınıf kavşağa girerken kotu yumuşak yükselsin
KAV.kot=function(x,z,r){
  const b=RO[r.c];if(!KAV.hazir||r.c==0||r.c>3)return b;
  const al=KAV.aGrid.get(gKey(x,z,80));if(!al)return b;
  let y=b;
  for(let i=0;i<al.length;i++){
    const d=al[i];if(d.c>=r.c||x<d.x0-9||x>d.x1+9||z<d.z0-9||z>d.z1+9)continue;
    const u=icinde(x,z,d.poly)?0:kenarUz(x,z,d.poly);
    if(u<8.5)y=Math.max(y,lerp(RO[d.c],b,sm(0,8.5,u)));
  }
  return y;
};

/* ---------- kavşak asfaltını ribbons 1 km parçalarına doğrudan ekle (0 ek çizim çağrısı) ---------- */
KAV.asfaltEkle=function(B,chunk){
  if(!KAV.hazir)return;
  for(const d of KAV.dugum){
    const key=Math.floor(d.x/chunk)+','+Math.floor(d.z/chunk),o=B.get(key);if(!o)continue;
    const P=d.poly,n=P.length,cl=d.c<2?1.48:d.c==2?1.52:3.2,h=RO[d.c]+.012;
    const tr=ucgenle(P,d.x,d.z);
    if(tr.yildiz){
      const s=o.p.length/3;
      o.p.push(d.x,H(d.x,d.z)+h,d.z);o.u.push(0,0);o.c.push(cl,10,1);
      const RINGS=[.38,.72,1];
      for(const f of RINGS)for(let i=0;i<n;i++){
        const x=lerp(d.x,P[i][0],f),z=lerp(d.z,P[i][1],f);
        o.p.push(x,H(x,z)+h,z);o.u.push(0,0);o.c.push(cl,10,1);
      }
      const tri=(a,b,c)=>{const ax=o.p[a*3],az=o.p[a*3+2],bx2=o.p[b*3],bz2=o.p[b*3+2],cx2=o.p[c*3],cz2=o.p[c*3+2];if((bx2-ax)*(cz2-az)-(bz2-az)*(cx2-ax)>0)o.i.push(a,c,b);else o.i.push(a,b,c)};
      for(let i=0;i<n;i++){const j=(i+1)%n;tri(s,s+1+i,s+1+j)}
      for(let r=0;r<RINGS.length-1;r++)for(let i=0;i<n;i++){
        const j=(i+1)%n,a=s+1+r*n+i,b=s+1+r*n+j,c=a+n,e=b+n;tri(a,b,c);tri(b,e,c);
      }
    }else{
      const s=o.p.length/3;
      for(let i=0;i<n;i++){const x=P[i][0],z=P[i][1];o.p.push(x,H(x,z)+h,z);o.u.push(0,0);o.c.push(cl,10,1)}
      for(const[a,b,c]of tr.tri){
        const ax=P[a][0],az=P[a][1],bx2=P[b][0],bz2=P[b][1],cx2=P[c][0],cz2=P[c][1];
        if((bx2-ax)*(cz2-az)-(bz2-az)*(cx2-ax)>0)o.i.push(s+a,s+c,s+b);else o.i.push(s+a,s+b,s+c);
      }
    }
    // dış yay kenarlarına toprak banket eteği (başka yolun içinde kalmayan yerlerde)
    const scl=d.c<3?.75:3.0;
    for(let i=0;i<n;i++){
      if(!d.kenar[i])continue;
      const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.1)continue;
      const nx=dz/l,nz=-dx/l;// dış normal (+alan için sağ)
      const mx=(a[0]+b[0])*.5+nx*.8,mz=(a[1]+b[1])*.5+nz*.8;
      if(roadAt(mx,mz)||KAV.yol(mx,mz))continue;
      const ax2=a[0]+nx*SEV,az2=a[1]+nz*SEV,bx2=b[0]+nx*SEV,bz2=b[1]+nz*SEV;
      const s=o.p.length/3;
      o.p.push(a[0],H(a[0],a[1])+h,a[1],b[0],H(b[0],b[1])+h,b[1],ax2,H(ax2,az2)-.10,az2,bx2,H(bx2,bz2)-.10,bz2);
      o.u.push(4,0,4,0,4+SEV,0,4+SEV,0);o.c.push(scl,4,0,scl,4,0,scl,4,0,scl,4,0);
      o.k.push(s,s+1,s+2,s+1,s+3,s+2);
    }
  }
};

/* ---------- kavsakHazirla: yolHazirla()'dan hemen sonra ---------- */
KAV._hazirla=function(){
  const{dugum,sg}=dugumBul();KAV.dugum=dugum;
  for(const d of KAV.dugum)cokgenKur(d);
  KAV.kume=kumeleriKur(KAV.dugum);
  KAV.ada=adalariBul(KAV.kume,KAV.dugum,sg);
  KAV.damla=damlalariBul(KAV.dugum,KAV.kume);
  // dere.js maske delikleri için kavşak kaplama dairelerini güncel tut
  YOL.yama=KAV.dugum.map(d=>({x:d.x,z:d.z,R:d.R+1.2,c:d.c}));
  KAV.hazir=true;
};

/* ---------- 4. trafik ışıkları, levhalar ve bariyerler (kavsakKur) ---------- */
const isikDur=(km,faz,t)=>{
  const p=((t+km.faz)%CYC+CYC)%CYC;
  if(faz==0)return p<G0?0:p<G0+Y0?1:2;
  const s1=G0+Y0+AR;return p>=s1&&p<s1+G1?0:p>=s1+G1&&p<s1+G1+Y1?1:2;
};

// tek levha dokusu atlası (256x256): [0,0] DUR, [1,0] Yol Ver, [0,1] Sarı-Siyah, [1,1] Galvaniz
function levhaAtlas(){
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
  g.fillStyle='#8c9297';g.fillRect(0,0,256,256);
  // sol üst (0,0..128): DUR sekizgeni
  g.save();g.translate(64,64);
  const oct=r=>{g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;i?g.lineTo(Math.cos(a)*r,Math.sin(a)*r):g.moveTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath()};
  g.fillStyle='#c4281f';oct(58);g.fill();g.strokeStyle='#fff';g.lineWidth=5;oct(51);g.stroke();
  g.fillStyle='#fff';g.font='800 40px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('DUR',0,3);g.restore();
  // sağ üst (128..256,0..128): Yol Ver üçgeni
  g.save();g.translate(192,64);
  g.fillStyle='#c4281f';g.beginPath();g.moveTo(-54,-46);g.lineTo(54,-46);g.lineTo(0,52);g.closePath();g.fill();
  g.fillStyle='#f6f5ef';g.beginPath();g.moveTo(-36,-35);g.lineTo(36,-35);g.lineTo(0,30);g.closePath();g.fill();g.restore();
  // sol alt (0..128,128..256): sarı siyah ada burnu levhası
  g.save();g.beginPath();g.rect(4,132,120,120);g.clip();
  g.fillStyle='#f0be18';g.fillRect(4,132,120,120);
  g.fillStyle='#191b1e';for(let k=-6;k<8;k++){g.beginPath();g.moveTo(4+k*26,132);g.lineTo(18+k*26,132);g.lineTo(4+k*26-64,252);g.lineTo(4+k*26-78,252);g.closePath();g.fill()}
  g.strokeStyle='#191b1e';g.lineWidth=4;g.strokeRect(6,134,116,116);g.restore();
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;
}

// dörtgen UV eşleme (atlas hücresi u0..u1, v0..v1) ve sabit renk UV
function uvKutu(g,u0,v0,u1,v1){
  const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,lerp(u0,u1,u.getX(i)),lerp(v0,v1,u.getY(i)));
  return g;
}
function uvSabit(g,u0,v0){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u0,v0);return g}
function levhaGeo(tip){// 0: DUR, 1: Yol Ver, 2: sarı siyah ada burnu
  const L=[];
  const direk=(r,h,y)=>uvSabit(put(L,gCyl8,0,y,0,0xffffff,0,0,0,r,h,r),.75,.25);
  if(tip==2){
    direk(.032,1.15,.5);
    uvSabit(put(L,gBox,0,.78,.015,0xffffff,0,0,0,.36,.78,.025),.75,.25);
    uvKutu(put(L,new THREE.PlaneGeometry(.36,.78),0,.78,.032,0xffffff),.03,.03,.47,.47);
  }else if(tip==0){
    direk(.038,2.55,1.2);
    const s=new THREE.Shape();for(let i=0;i<8;i++){const a=(i+.5)*TAU/8,x=Math.cos(a)*.38,y=Math.sin(a)*.38;i?s.lineTo(x,y):s.moveTo(x,y)}
    uvSabit(put(L,new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),0,2.35,.01,0xffffff),.75,.25);
    uvKutu(put(L,new THREE.PlaneGeometry(.76,.76),0,2.35,.04,0xffffff),.02,.52,.48,.98);
  }else{
    direk(.038,2.55,1.2);
    const s=new THREE.Shape();s.moveTo(-.39,.34);s.lineTo(.39,.34);s.lineTo(0,-.38);s.closePath();
    uvSabit(put(L,new THREE.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false}),0,2.35,.01,0xffffff),.75,.25);
    const fg=put(L,new THREE.ShapeGeometry(s),0,2.35,.04,0xffffff);
    const u=fg.attributes.uv,p=fg.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,lerp(.53,.97,(p.getX(i)+.41)/.82),lerp(.53,.97,(p.getY(i)-1.95)/.82));
  }
  return merge(L);
}
function dikmeGeo(){// 50 m'de bir yansıtıcı kenar dikmesi
  const L=[];
  bx(L,.12,.92,.05,0,.42,0,0xeeeef0);
  bx(L,.126,.22,.056,0,.74,0,0x1d1f22);
  bx(L,.06,.14,.012,0,.74,.032,0xe83b2c);
  bx(L,.06,.14,.012,0,.74,-.032,0xf5f5f5);
  return merge(L);
}
function isikDirekGeo(){// konsollu trafik ışığı direği (+Z yaklaşan araca bakar, -X yolun üstüne uzanır)
  const L=[],G=0x4a5056,K=0x1a1c1f;
  cy(L,.095,5.5,0,2.65,0,G);
  bx(L,2.45,.12,.12,-1.18,5.25,0,G);
  bx(L,.32,.14,.14,0,5.25,0,G);
  // üst başlık (yol üstü) ve alt başlık (direk üstü)
  const kafa=(x,y,z,sc)=>{
    bx(L,.36*sc,1.06*sc,.22*sc,x,y,z,K);
    for(const dy of[.32,0,-.32])bx(L,.28*sc,.04*sc,.14*sc,x,y+dy*sc+.12*sc,z+.14*sc,K);
  };
  kafa(-2.0,4.65,.06,1);kafa(0,2.75,.14,.86);
  return merge(L);
}

// 1 km parça toplayıcı (vertex-color ve beyaz çizgi parçaları)
function parcaKoy(M,x,z){
  const k=Math.floor(x/1000)+','+Math.floor(z/1000);let o=M.get(k);
  if(!o)M.set(k,o={p:[],n:[],c:[],i:[],x0:1e9,x1:-1e9,z0:1e9,z1:-1e9});return o;
}
function triEkle(o,A,B,C2,col,ust){
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C2[0]-A[0],vy=C2[1]-A[1],vz=C2[2]-A[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(ust&&ny<0){[B,C2]=[C2,B];nx=-nx;ny=-ny;nz=-nz}
  const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const s=o.p.length/3,K=cA.set(col);
  for(const q of[A,B,C2]){o.p.push(q[0],q[1],q[2]);o.n.push(nx,ny,nz);o.c.push(K.r,K.g,K.b);if(q[0]<o.x0)o.x0=q[0];if(q[0]>o.x1)o.x1=q[0];if(q[2]<o.z0)o.z0=q[2];if(q[2]>o.z1)o.z1=q[2]}
  o.i.push(s,s+1,s+2);
}
function dortEkle(o,A,B,C2,D,col,ust){triEkle(o,A,B,C2,col,ust);triEkle(o,A,C2,D,col,ust)}

function adaCiz(M,ada,levhaY){
  const o=parcaKoy(M,ada.cx,ada.cz),P=ada.poly,n=P.length,hb=RO[ada.c]+.012,ht=hb+ada.h;
  const ic=P.map(q=>{const dx=ada.cx-q[0],dz=ada.cz-q[1],l=Math.hypot(dx,dz)||1,d=Math.min(.22,l*.35);return[q[0]+dx/l*d,q[1]+dz/l*d]});
  // bej beton bordür (dış dik yüzey + üst çerçeve)
  for(let i=0;i<n;i++){
    const a=P[i],b=P[(i+1)%n],ai=ic[i],bi=ic[(i+1)%n];
    const ya=H(a[0],a[1]),yb=H(b[0],b[1]),yai=H(ai[0],ai[1]),ybi=H(bi[0],bi[1]);
    dortEkle(o,[b[0],yb+hb-.03,b[1]],[a[0],ya+hb-.03,a[1]],[a[0],ya+ht,a[1]],[b[0],yb+ht,b[1]],0xb4ac99,false);
    dortEkle(o,[a[0],ya+ht,a[1]],[b[0],yb+ht,b[1]],[bi[0],ybi+ht,bi[1]],[ai[0],yai+ht,ai[1]],0xccc4b0,true);
  }
  // iç dolgu: çim ya da kilit taş
  const tr=ucgenle(ic,ada.cx,ada.cz),yC=H(ada.cx,ada.cz)+ht;
  if(tr.yildiz){
    for(let i=0;i<n;i++){
      const a=ic[i],b=ic[(i+1)%n],k=hash(i,Math.round(ada.cx));
      const col=ada.cim?(k>.5?0x5c7a38:0x688540):(i%2?0x9b978d:0x8c887f);
      triEkle(o,[ada.cx,yC,ada.cz],[a[0],H(a[0],a[1])+ht,a[1]],[b[0],H(b[0],b[1])+ht,b[1]],col,true);
    }
  }else for(let ti=0;ti<tr.tri.length;ti++){
    const[a,b,c]=tr.tri[ti],A=ic[a],B=ic[b],C2=ic[c];
    const col=ada.cim?(ti%2?0x5c7a38:0x688540):(ti%2?0x9b978d:0x8c887f);
    triEkle(o,[A[0],H(A[0],A[1])+ht,A[1]],[B[0],H(B[0],B[1])+ht,B[1]],[C2[0],H(C2[0],C2[1])+ht,C2[1]],col,true);
  }
  // ada burnuna sarı siyah levha
  let b1=0,bd1=-1;for(let i=0;i<n;i++){const d=Math.hypot(P[i][0]-ada.cx,P[i][1]-ada.cz);if(d>bd1){bd1=d;b1=i}}
  let b2=-1,bd2=8;for(let i=0;i<n;i++){const d=Math.hypot(P[i][0]-P[b1][0],P[i][1]-P[b1][1]);if(d>bd2){bd2=d;b2=i}}
  for(const bi of b2>=0?[b1,b2]:[b1]){
    const p=P[bi],dx=ada.cx-p[0],dz=ada.cz-p[1],l=Math.hypot(dx,dz)||1,px=p[0]+dx/l*.55,pz=p[1]+dz/l*.55;
    if(icinde(px,pz,P))levhaY.ekle(px,H(px,pz)+ht,pz,Math.atan2(-dx,-dz),[1,1,1]);
  }
}

function damlaCiz(M,cM,dm){
  const o=parcaKoy(M,dm.cx,dm.cz),P=dm.poly,n=P.length,hb=RO[dm.c]+.01,ht=hb+dm.h;
  for(let i=0;i<n;i++){
    const a=P[i],b=P[(i+1)%n],ya=H(a[0],a[1]),yb=H(b[0],b[1]);
    dortEkle(o,[b[0],yb+hb,b[1]],[a[0],ya+hb,a[1]],[a[0],ya+ht,a[1]],[b[0],yb+ht,b[1]],0xc2baaa,false);
  }
  const yc=H(dm.cx,dm.cz)+ht;
  for(let i=0;i<n;i++){
    const a=P[i],b=P[(i+1)%n];
    triEkle(o,[dm.cx,yc,dm.cz],[a[0],H(a[0],a[1])+ht,a[1]],[b[0],H(b[0],b[1])+ht,b[1]],i%3==0?0xe3dfd2:0xa9a59b,true);
  }
  // çevresine beyaz boya çizgisi
  const co=parcaKoy(cM,dm.cx,dm.cz);
  for(let i=0;i<n;i++){
    const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.08)continue;
    const nx=dz/l*.14,nz=-dx/l*.14,ya=H(a[0],a[1])+hb+.025,yb=H(b[0],b[1])+hb+.025;
    dortEkle(co,[a[0],ya,a[1]],[b[0],yb,b[1]],[b[0]+nx,yb,b[1]+nz],[a[0]+nx,ya,a[1]+nz],0xeaeae6,true);
  }
}

/* ---------- dur çizgileri ve dönüş okları ---------- */
function okEkle(cM,x,z,ax,az,sol,sag,c){// ax,az: gidiş yönü
  const o=parcaKoy(cM,x,z),rx=-az,rz=ax,y0=RO[c]+.030;
  const pt=(u,v)=>{const px=x+ax*u+rx*v,pz=z+az*u+rz*v;return[px,H(px,pz)+y0,pz]};
  // düz gövde ve ok ucu
  dortEkle(o,pt(-2.2,-.11),pt(1.2,-.11),pt(1.2,.11),pt(-2.2,.11),0xededeb,true);
  triEkle(o,pt(1.1,-.36),pt(2.4,0),pt(1.1,.36),0xededeb,true);
  if(sag){
    dortEkle(o,pt(-.4,.05),pt(.3,.05),pt(.6,.75),pt(-.1,.75),0xededeb,true);
    triEkle(o,pt(-.2,.65),pt(.85,.65),pt(.65,1.25),0xededeb,true);
  }
  if(sol){
    dortEkle(o,pt(-.4,-.05),pt(.3,-.05),pt(.6,-.75),pt(-.1,-.75),0xededeb,true);
    triEkle(o,pt(-.2,-.65),pt(.85,-.65),pt(.65,-1.25),0xededeb,true);
  }
}

function durCizgisi(cM,k){
  const s=k.kes+1.2;if(s>k.avail-1)return;
  const q=yolNokta(k.r,k.s0+k.dir*s),ax=-q[2]*k.dir,az=-q[3]*k.dir,rx=-az,rz=ax;// ax,az: kavşağa giren yön
  const o=parcaKoy(cM,q[0],q[1]),y0=RO[k.c]+.030,w0=.12,w1=Math.max(.8,k.hw-.35);
  const pt=(u,v)=>{const px=q[0]+ax*u+rx*v,pz=q[1]+az*u+rz*v;return[px,H(px,pz)+y0,pz]};
  dortEkle(o,pt(-.25,w0),pt(.25,w0),pt(.25,w1),pt(-.25,w1),0xf0f0ec,true);
}

/* ---------- yer adları ve 150 m önceden mavi yön levhaları ---------- */
function yerListesi(){
  const L=(W.places||[]).map(p=>({x:p[0],z:-p[1],n:p[2],t:p[3]}));
  if(KOY){
    L.push({x:0,z:0,n:'Yeniköy',t:'village'},{x:4030,z:-7502,n:'Kılıçkaya Barajı',t:'b'},{x:-5450,z:-6010,n:'Çamlıgöze Barajı',t:'b'},{x:-4810,z:-49,n:'Suşehri Otogarı',t:'b'});
  }
  return L.filter(p=>p.x>X0+60&&p.x<X1-60);
}
function kolYeri(k,yerler){
  // kolun gittiği yönde en yakın yerleşimi bul
  const s1=Math.min(k.r._tot,Math.max(0,k.s0+k.dir*Math.min(k.avail,180)));
  const q=yolNokta(k.r,s1),ox=q[0],oz=q[1],ux=k.ux,uz=k.uz;
  let en=null,es=1e9;
  for(const p of yerler){
    const dx=p.x-ox,dz=p.z-oz,dist=Math.hypot(dx,dz);if(dist<80||dist>9000)continue;
    const dot=(dx*ux+dz*uz)/dist;if(dot<.35)continue;
    const sc=dist/(p.t=='town'?2.2:1)/(dot*dot);
    if(sc<es){es=sc;en=p}
  }
  return en;
}
function yonLevhaYap(x,z,txt,ry){
  const L=label(txt,'#fff','#1c4f8f'),g=new THREE.Group(),h=.82,w=Math.min(4.2,h*L.r);
  const l=[];bx(l,w+.06,h+.06,.05,0,2.35,-.04,0x9aa0a4);
  for(const s of[-1,1])cy(l,.045,2.5,s*w*.32,1.15,-.08,0x8b9296);
  const b=new THREE.Mesh(merge(l),vMat);b.castShadow=false;b.receiveShadow=true;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:L.t}));
  p.position.set(0,2.35,0);g.add(b,p);g.position.set(x,H(x,z),z);g.rotation.y=ry;
  g.matrixAutoUpdate=false;g.updateMatrix();g.visible=false;scene.add(g);
  KAV.levha.push({g,x,z});
}

/* ---------- 5. çelik oto korkuluklar ve yansıtıcı dikmeler ---------- */
function asfaltIcinde(x,z){
  if(roadAt(x,z))return true;
  if(KAV.yol(x,z))return true;
  return false;
}
function kutuYoldaMi(x,z,len,kal,c,s){
  const hw=len*.5,hd=kal*.5,n=Math.max(2,Math.ceil(len/1.5));
  for(let i=0;i<=n;i++){
    const u=lerp(-hw,hw,i/n);
    for(const v of[-hd,0,hd])if(asfaltIcinde(x+u*c+v*s,z-u*s+v*c))return true;
  }
  return false;
}

function bariyerKur(M,dikmeY){
  // yasak bölgeler: kavşak/küme (20 m), göbek (20 m), tali yol ağızları (20 m), otogar, tır, köy, duraklar, usta, meydan, çıkış
  const yasak=[];const yGrid=new Map();
  const yEkle=(x,z,R)=>{const o={x,z,R,R2:R*R};yasak.push(o);gPut(yGrid,x-R,x+R,z-R,z+R,o,80)};
  for(const d of KAV.dugum)yEkle(d.x,d.z,d.R+20);
  for(const g of GOB)yEkle(g.x,g.z,g.R+g.w*.5+20);
  if(CIKIS)yEkle(CIKIS.x,CIKIS.z,65);
  if(KOY){
    yEkle(-4795,-55,70);// otogar girişi ve apron
    yEkle(0,-10,85);// Yeniköy, tır girişi, köy durağı
    yEkle(USTA.x,USTA.z,45);// motor ustası
    yEkle(MEYDAN.x,MEYDAN.z,85);// Suşehri meydanı
  }
  for(const p of W.places||[])yEkle(p[0],-p[1],24);

  // 0 ve 1. sınıf yollara bağlanan ya da yaklaşan her sınıf (0-5) tali yol ağzı: 20 m bariyersiz
  for(const r of YOL.L){
    if(r.c>1||r.halka||r._tot<6)continue;
    for(let s=0;s<=r._tot;s+=6){
      const q=yolNokta(r,s),l=rGrid.get(gKey(q[0],q[1],40));if(!l)continue;
      for(let m=0;m<l.length;m++){
        const seg=l[m];if(seg.r==r)continue;
        const dx=seg[2]-seg[0],dz=seg[3]-seg[1],l2=dx*dx+dz*dz||1;
        const t=clamp(((q[0]-seg[0])*dx+(q[1]-seg[1])*dz)/l2,0,1);
        const ix=seg[0]+dx*t,iz=seg[1]+dz*t,d=Math.hypot(q[0]-ix,q[1]-iz);
        if(d>r.w*.5+seg[4]+4.5)continue;
        // paralel duble yolun öbür yönünü ağız sayma
        const sl=Math.sqrt(l2),dot=Math.abs((dx/sl)*q[2]+(dz/sl)*q[3]);
        if(r.c==0&&seg[5]==0&&dot>.85&&d>r.w*.5+seg[4]+.8)continue;
        yEkle(ix,iz,20);
      }
    }
  }
  const yasakMi=(x,z)=>{
    const l=yGrid.get(gKey(x,z,80));if(!l)return false;
    for(let i=0;i<l.length;i++){const o=l[i],dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz<o.R2)return true}
    return false;
  };
  const kopGrid=new Map();
  for(const k of DERE.kopru||[])gPut(kopGrid,k.x-k.len-22,k.x+k.len+22,k.z-k.len-22,k.z+k.len+22,k,80);
  const kopruDur=(x,z)=>{// 0: uzak, 1: köprü üstü (bariyer koyma), 2: köprü yaklaşımı (bariyer gerekli)
    const l=kopGrid.get(gKey(x,z,80));if(!l)return 0;
    let res=0;
    for(let i=0;i<l.length;i++){
      const k=l[i],d=Math.hypot(x-k.x,z-k.z);
      if(d<k.len*.5+1.2)return 1;
      if(d<k.len*.5+16)res=2;
    }
    return res;
  };
  const ortaDolu=new Set();

  // W kesitli dalgalı çelik korkuluk + 2 m direk + yere eğimli uç + çarpışma kutusu
  const rayCiz=(hat,cift)=>{
    if(hat.length<3)return;
    const PF=[[.44,.04,0xa5acb1],[.50,-.04,0xd0d5d9],[.59,.03,0x899198],[.68,-.04,0xd0d5d9],[.74,.04,0xa5acb1]];
    const yuzDis=(o,A,B,C2,D,col,ox,oz)=>{
      const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C2[0]-A[0],vy=C2[1]-A[1],vz=C2[2]-A[2];
      const nx=uy*vz-uz*vy,nz=ux*vy-uy*vx;
      if(nx*ox+nz*oz<0)dortEkle(o,D,C2,B,A,col,false);else dortEkle(o,A,B,C2,D,col,false);
    };
    const ekRay=(A,B,nyA,nyB,oA,oB,yoA,yoB,side)=>{
      const o=parcaKoy(M,A[0],A[1]),s=side||1,fx=cift?oA[0]*s:-oA[0],fz=cift?oA[1]*s:-oA[1];
      for(let k=0;k<PF.length-1;k++){
        const p0=PF[k],p1=PF[k+1],z0=cift?(p0[1]*-s+.09*s):p0[1],z1=cift?(p1[1]*-s+.09*s):p1[1];
        const a0=[A[0]+oA[0]*z0,nyA+p0[0]+yoA,A[1]+oA[1]*z0],a1=[A[0]+oA[0]*z1,nyA+p1[0]+yoA,A[1]+oA[1]*z1];
        const b0=[B[0]+oB[0]*z0,nyB+p0[0]+yoB,B[1]+oB[1]*z0],b1=[B[0]+oB[0]*z1,nyB+p1[0]+yoB,B[1]+oB[1]*z1];
        yuzDis(o,a0,b0,b1,a1,p1[2],fx,fz);
        if(!cift)yuzDis(o,a0,b0,b1,a1,0x82888e,-fx,-fz);
      }
    };
    const direk=(x,y,z,tx,tz)=>{
      const o=parcaKoy(M,x,z),nx=-tz,nz=tx,w=.045,y0=y-.28,y1=y+.72;
      const c=[[x+tx*w+nx*w,z+tz*w+nz*w],[x-tx*w+nx*w,z-tz*w+nz*w],[x-tx*w-nx*w,z-tz*w-nz*w],[x+tx*w-nx*w,z+tz*w-nz*w]];
      for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];dortEkle(o,[b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],i%2?0x686f75:0x7c8389,false)}
    };
    // önce her parçanın çarpışma kutusunun yola taşmadığını doğrula
    const okSeg=new Uint8Array(hat.length-1);
    for(let i=0;i<hat.length-1;i++){
      const a=hat[i],b=hat[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.3)continue;
      const mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5,ry=Math.atan2(-dz,dx),c=Math.cos(ry),s=Math.sin(ry);
      if(!kutuYoldaMi(mx,mz,len+.16,.32,c,s))okSeg[i]=1;
    }
    // geçerli alt dizileri çiz ve çarpışma kutularını ekle
    let i=0;
    while(i<okSeg.length){
      if(!okSeg[i]){i++;continue}
      let j=i;while(j<okSeg.length&&okSeg[j])j++;
      if(j-i>=2){
        // baş ve son yere eğimli uçlar
        const uc=(p,q,sgn)=>{
          const dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
          const ex=p.x+ux*2.6+(cift?0:p.nx*.24),ez=p.z+uz*2.6+(cift?0:p.nz*.24);
          if(!asfaltIcinde(ex,ez)){
            const ye=H(ex,ez);
            if(sgn<0){ekRay([ex,ez],[p.x,p.z],ye,p.y,[p.nx,p.nz],[p.nx,p.nz],-.52,0,1);if(cift)ekRay([ex,ez],[p.x,p.z],ye,p.y,[p.nx,p.nz],[p.nx,p.nz],-.52,0,-1)}
            else{ekRay([p.x,p.z],[ex,ez],p.y,ye,[p.nx,p.nz],[p.nx,p.nz],0,-.52,1);if(cift)ekRay([p.x,p.z],[ex,ez],p.y,ye,[p.nx,p.nz],[p.nx,p.nz],0,-.52,-1)}
          }
        };
        uc(hat[i],hat[i+1],-1);
        for(let k=i;k<=j;k++){
          const p=hat[k];
          direk(p.x+(cift?0:p.nx*.08),p.y,p.z+(cift?0:p.nz*.08),p.tx,p.tz);
          if(k<j){
            const q=hat[k+1];
            ekRay([p.x,p.z],[q.x,q.z],p.y,q.y,[p.nx,p.nz],[q.nx,q.nz],0,0,1);
            if(cift)ekRay([p.x,p.z],[q.x,q.z],p.y,q.y,[p.nx,p.nz],[q.nx,q.nz],0,0,-1);
          }
        }
        uc(hat[j],hat[j-1],1);
        // 6-8 m birleştirilmiş çarpışma kutuları (uç uca taşmalı -> takılma yok)
        let k=i;
        while(k<j){
          let e=k+1;
          while(e<j&&e-k<4){
            const a=hat[k],b=hat[e],c=hat[e+1],d1x=b.x-a.x,d1z=b.z-a.z,d2x=c.x-b.x,d2z=c.z-b.z;
            const l1=Math.hypot(d1x,d1z)||1,l2=Math.hypot(d2x,d2z)||1;
            if((d1x*d2x+d1z*d2z)/(l1*l2)<.994)break;e++;
          }
          const a=hat[k],b=hat[e],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
          if(len>.4){
            const mx=(a.x+b.x)*.5,mz=(a.z+b.z)*.5,ry=Math.atan2(-dz,dx),c=Math.cos(ry),s=Math.sin(ry),pad=e<j&&k>i?.24:.12;
            const colLen=len+pad;
            if(!kutuYoldaMi(mx,mz,colLen,.30,c,s)){
              const box=boxCollider(mx,mz,colLen,.30,ry,(a.y+b.y)*.5-.4,1.35);
              box.bar=1;KAV.barKutu.push(box);
            }
          }
          k=e;
        }
      }
      i=j;
    }
  };

  // tüm 0 ve 1. sınıf yolları 2 m adımla tara
  for(const r of YOL.L){
    if(r.c>1||r.halka||r._tot<8)continue;
    const N=Math.floor(r._tot/2),hw=r.w*.5,P=[];
    for(let i=0;i<=N;i++){const q=yolNokta(r,i*2);P.push(q)}
    const disHat=[[],[]],ortHat=[];
    const flush=(arr,cift)=>{if(arr.length>=3)rayCiz(arr,cift);arr.length=0};

    for(let i=0;i<=N;i++){
      const[px,pz,tx,tz]=P[i],rx=-tz,rz=tx;
      const a0=P[Math.max(0,i-6)],a1=P[Math.min(N,i+6)];
      const cr=a0[2]*a1[3]-a0[3]*a1[2];// +: sağa dönüş (dış taraf sol s=-1), -: sola dönüş (dış taraf sağ s=+1)
      let medYan=0;

      // duble yol kontrolü (0. sınıf, paralel öbür yön 4-25 m aralığında)
      if(r.c==0&&r.w>=7){
        const l=rGrid.get(gKey(px,pz,40));
        let enD=1e9,enS=0,enR=null;
        if(l)for(let m=0;m<l.length;m++){
          const seg=l[m];if(seg.r==r||seg[5]!=0||seg[4]<3.5)continue;
          const dx=seg[2]-seg[0],dz=seg[3]-seg[1],l2=dx*dx+dz*dz||1,sl=Math.sqrt(l2);
          if(Math.abs((dx/sl)*tx+(dz/sl)*tz)<.86)continue;
          const t=clamp(((px-seg[0])*dx+(pz-seg[1])*dz)/l2,0,1);
          const qx=seg[0]+dx*t,qz=seg[1]+dz*t,lat=(qx-px)*rx+(qz-pz)*rz,ad=Math.abs(lat);
          const bosluk=ad-hw-seg[4];
          if(ad>=4&&ad<=34&&bosluk>=.95&&bosluk<=25&&ad<enD){enD=ad;enS=lat>0?1:-1;enR=seg.r}
        }
        if(enR){
          medYan=enS;
          const mx=px+rx*enS*(enD*.5),mz=pz+rz*enS*(enD*.5);
          const mk=Math.round(mx/3)+','+Math.round(mz/3);
          const al=r._idx<enR._idx&&!ortaDolu.has(mk)&&!yasakMi(mx,mz)&&kopruDur(mx,mz)!=1&&!asfaltIcinde(mx,mz)&&!lakeAt(mx,mz)&&!insideB(mx,mz);
          if(al){ortaDolu.add(mk);ortHat.push({x:mx,z:mz,y:H(mx,mz)+RO[0],tx,tz,nx:rx*enS,nz:rz*enS})}
          else flush(ortHat,true);
        }else flush(ortHat,true);
      }

      // dış kenar korkuluğu ve 50 m'de bir yansıtıcı dikme
      for(let si=0;si<2;si++){
        const s=si?1:-1;
        if(s==medYan){flush(disHat[si],false);continue}
        const ex=px+rx*s*(hw+.60),ez=pz+rz*s*(hw+.60),kd=kopruDur(ex,ez);
        const ysk=yasakMi(ex,ez)||kd==1||asfaltIcinde(ex,ez)||lakeAt(ex,ez)||insideB(ex,ez);
        let lazim=false;
        if(!ysk){
          const yE=H(ex,ez),y5=H(ex+rx*s*5,ez+rz*s*5),y8=H(ex+rx*s*8,ez+rz*s*8),dus=yE-Math.min(y5,y8);
          const su=lakeAt(ex+rx*s*4)||lakeAt(ex+rx*s*10)||dereAt(ex+rx*s*3)||dereAt(ex+rx*s*8);
          const virajDis=Math.abs(cr)>.18&&s*cr<0;
          if(r.c==0)lazim=dus>1.2||!!su||kd==2||virajDis;
          else lazim=(virajDis&&dus>1.3)||kd==2;
        }
        if(lazim)disHat[si].push({x:ex,z:ez,y:H(ex,ez)+RO[r.c],tx,tz,nx:rx*s,nz:rz*s});
        else{
          flush(disHat[si],false);
          // 50 m'de bir yansıtıcı kenar dikmesi (bariyersiz temiz kenarda)
          if(i%25==12&&!ysk&&!dereAt(ex,ez)){
            const dx=px+rx*s*(hw+.55),dz=pz+rz*s*(hw+.55);
            if(!asfaltIcinde(dx,dz))dikmeY.ekle(dx,H(dx,dz)+RO[r.c]*.5,dz,Math.atan2(-tx,-tz),[1,1,1]);
          }
        }
      }
    }
    flush(disHat[0],false);flush(disHat[1],false);flush(ortHat,true);
  }
}

/* ---------- 6. trafik durma ve yol verme (TRDUR) ---------- */
function trDurSorgu(x,z,yaw,v){
  const l=KAV.uGrid.get(gKey(x,z,80));if(!l)return Infinity;
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),t=DT();
  let lim=Infinity;
  for(let i=0;i<l.length;i++){
    const o=l[i];
    if(fx*o.ax+fz*o.az<.72)continue;// yaklaşma yönü uyuşmuyor
    const dist=(o.sx-x)*o.ax+(o.sz-z)*o.az;
    if(dist<=1.0||dist>38)continue;// çizgiyi geçmişse durma -> kavşakta kilitlenme olmaz
    const lat=Math.abs((x-o.sx)*(-o.az)+(z-o.sz)*o.ax);
    if(lat>o.hw)continue;
    if(o.tip=='isik'){
      const st=isikDur(o.km,o.faz,t);
      if(st==0)continue;
      if(st==1&&dist<10&&v>7)continue;// sarıda çok yakınsa geçsin
      lim=Math.min(lim,dist<4.5?0:Math.sqrt(2*3.2*(dist-3.0)));
    }else if(dist<22){
      // tali yolda yol verme: ana yoldan hareketli araç geliyorsa bekle
      let dolu=false;const km=o.km,R=km.R+28;
      for(let j=0;j<traf.length&&!dolu;j++){const c=traf[j];if(!c.on||c.v<1.5)continue;const p=c.g.position;if(Math.hypot(p.x-km.x,p.z-km.z)<R&&(Math.abs(p.x-x)+Math.abs(p.z-z)>3))dolu=true}
      for(let j=0;j<cars.length&&!dolu;j++){const c=cars[j];if(Math.abs(c.v)<1.5)continue;if(Math.hypot(c.x-km.x,c.z-km.z)<R&&(Math.abs(c.x-x)+Math.abs(c.z-z)>3))dolu=true}
      if(dolu&&dist<8)lim=0;
      else if(dist<12)lim=Math.min(lim,Math.max(4,Math.sqrt(2*2.2*(dist-1.5))));
    }
  }
  return lim;
}

/* ---------- 7. ana kurulum (makeRoads ve dereKur'dan sonra, yakKur'dan önce) ---------- */
KAV._kur=function(){
  if(!KAV.hazir)return;
  const statMap=new Map(),cizMap=new Map();
  const atlas=levhaAtlas(),lMat=new THREE.MeshLambertMaterial({map:atlas});
  const durY=yakin(levhaGeo(0),lMat,320,false);
  const yvY=yakin(levhaGeo(1),lMat,320,false);
  const burunY=yakin(levhaGeo(2),lMat,320,false);
  const dikmeY=yakin(dikmeGeo(),vMat,320,false);
  const direkY=yakin(isikDirekGeo(),vMat,380,true);

  // adalar ve damla ayırıcı adalar
  for(const a of KAV.ada)adaCiz(statMap,a,burunY);
  for(const dm of KAV.damla)damlaCiz(statMap,cizMap,dm);

  // levhalar, trafik ışıkları, dur çizgileri ve dönüş okları
  const yerler=yerListesi(),lambaYer=[];
  const yonKondu=new Set();

  for(const km of KAV.kume){
    const idSet=new Set(km.dugum.map(d=>d.id));
    // kümenin dış kollarını topla
    const dis=[];
    for(const d of km.dugum)for(const k of d.kol){
      if(k.next>=0&&idSet.has(k.next))continue;
      const anaHiza=Math.abs(k.ux*km.ax+k.uz*km.az)>=.62;
      dis.push({d,k,faz:anaHiza?0:1,yon:k.ux*km.ax+k.uz*km.az>=0?1:-1});
    }
    // trafik ışığı: bir kümede en çok 4 direk (ana 2 + tali 2; 0. sınıfta geliş yönü öncelikli)
    const direkSec=[];
    if(km.isikli){
      for(const f of[0,1]){
        const gr=dis.filter(q=>q.faz==f).sort((a,b)=>(a.k.c==0&&a.k.dir<0?0:1)-(b.k.c==0&&b.k.dir<0?0:1)||a.k.c-b.k.c||b.k.w-a.k.w);
        const sec=[];
        for(const q of gr){
          if(sec.length>=2)break;
          if(sec.some(o=>Math.abs(aFark(o.k.ang,q.k.ang))<1.2))continue;
          sec.push(q);
        }
        direkSec.push(...sec);
      }
      if(direkSec.length>4)direkSec.length=4;
    }
    const isikKol=new Set(direkSec.map(q=>q.k));

    for(const q of dis){
      const{d,k,faz}=q;
      const durS=Math.min(k.avail-1,k.kes+1.2);if(durS<.5)continue;
      const nq=yolNokta(k.r,k.s0+k.dir*durS),ax=-nq[2]*k.dir,az=-nq[3]*k.dir,rx=-az,rz=ax;// ax,az: kavşağa giren yön; rx,rz: sürücünün sağı
      const ry=Math.atan2(-ax,-az);

      // dur çizgisi: tali kollarda ya da ışıklı küme kollarında
      if(k.c>d.c||km.isikli)durCizgisi(cizMap,k);

      // 0. sınıf yaklaşırken dönüş okları + 150 m önceden mavi yön levhası
      if(k.c==0&&k.avail>22){
        let sol=false,sag=false;
        for(const o of dis){
          if(o.k==k)continue;
          const cr=ax*o.k.uz-az*o.k.ux;
          if(cr>.35)sag=true;else if(cr<-.35)sol=true;
        }
        for(const u of[14,30])if(k.kes+u<k.avail-3){
          const aq=yolNokta(k.r,k.s0+k.dir*(k.kes+u)),tx=-aq[2]*k.dir,tz=-aq[3]*k.dir,nx=-tz,nz=tx;
          okEkle(cizMap,aq[0]+nx*Math.min(2.1,k.hw*.48),aq[1]+nz*Math.min(2.1,k.hw*.48),tx,tz,sol,sag,0);
        }
        // 150 m önceden mavi yön levhası (geliş yönüne öncelik)
        const yanKol=dis.filter(o=>o.k!=k&&Math.abs(ax*o.k.ux+az*o.k.uz)<.75).sort((a,b)=>a.k.c-b.k.c||b.k.w-a.k.w)[0];
        if(yanKol&&k.avail>65&&(k.dir<0||!dis.some(o=>o.k.c==0&&o.k.dir<0&&Math.abs(aFark(o.k.ang,k.ang))<.5))){
          const yer=kolYeri(yanKol.k,yerler),yk=km.id+','+(ax>0?1:0)+','+(az>0?1:0);
          if(yer&&!yonKondu.has(yk)){
            yonKondu.add(yk);
            const su=Math.min(k.avail-8,k.kes+150),lq=yolNokta(k.r,k.s0+k.dir*su);
            const lx=-lq[2]*k.dir,lz=-lq[3]*k.dir,lrx=-lz,lrz=lx;
            const px=lq[0]+lrx*(k.hw+1.5),pz=lq[1]+lrz*(k.hw+1.5);
            if(!asfaltIcinde(px,pz)&&!lakeAt(px,pz)&&!dereAt(px,pz)){
              const cr=ax*yanKol.k.uz-az*yanKol.k.ux,ok=cr>0?' →':' ←';
              yonLevhaYap(px,pz,yer.n.toLocaleUpperCase('tr')+ok,Math.atan2(-lx,-lz));
            }
          }
        }
      }

      // trafik ışığı direği ve TRDUR kontrol noktası
      if(km.isikli){
        if(isikKol.has(k)){
          const px=nq[0]+rx*(k.hw+1.05),pz=nq[1]+rz*(k.hw+1.05);
          if(!asfaltIcinde(px,pz)&&!lakeAt(px,pz)){
            const py=H(px,pz)+RO[k.c]*.5;
            direkY.ekle(px,py,pz,ry,[1,1,1]);
            const cs=Math.cos(ry),sn=Math.sin(ry),lpt=(lx,ly,lz)=>[px+lx*cs+lz*sn,py+ly,pz-lx*sn+lz*cs];
            const bas=lambaYer.length;
            for(const[lx,ly,lz,sc]of[[-2.0,4.65,.185,1],[0,2.75,.245,.86]])
              for(const[dy,ci]of[[.32,2],[0,1],[-.32,0]])lambaYer.push({p:lpt(lx,ly+dy*sc,lz),ry,sc,ci,km,faz});
            KAV.isik.push({km,faz,x:px,z:pz,bas,n:6,son:-1});
          }
        }
        const z={tip:'isik',km,faz,sx:nq[0],sz:nq[1],ax,az,hw:k.hw+1.6};
        KAV.dur.push(z);gPut(KAV.uGrid,nq[0]-42,nq[0]+42,nq[1]-42,nq[1]+42,z,80);
      }else if(k.c>d.c){
        // ışıksız tali kolda DUR ya da yol ver levhası + TRDUR yol verme
        const px=nq[0]+rx*(k.hw+.95),pz=nq[1]+rz*(k.hw+.95);
        if(!asfaltIcinde(px,pz)&&!lakeAt(px,pz)){
          (d.c==0&&k.c>=2?durY:yvY).ekle(px,H(px,pz)+RO[k.c]*.5,pz,ry,[1,1,1]);
        }
        const z={tip:'yolVer',km,faz:1,sx:nq[0],sz:nq[1],ax,az,hw:k.hw+1.4};
        KAV.dur.push(z);gPut(KAV.uGrid,nq[0]-28,nq[0]+28,nq[1]-28,nq[1]+28,z,80);
      }
    }
  }

  // çelik oto korkuluklar ve 50 m kenar dikmeleri
  bariyerKur(statMap,dikmeY);

  // 1 km parçaları sahneye ekle (400 m görünürlük)
  const statMat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.45);
  const cizMat=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-10});
  for(const[M,mat,golge]of[[statMap,statMat,true],[cizMap,cizMat,false]]){
    for(const o of M.values()){
      if(!o.p.length)continue;
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
      g.setIndex(o.i);g.computeBoundingSphere();
      const m=new THREE.Mesh(g,mat);m.castShadow=golge;m.receiveShadow=true;m.matrixAutoUpdate=false;m.visible=false;scene.add(m);
      KAV.parca.push({m,x0:o.x0,x1:o.x1,z0:o.z0,z1:o.z1});
    }
  }

  // trafik ışığı lambaları: tek InstancedMesh (yalnız durum değişince renk güncellenir)
  let lambaM=null;
  if(lambaYer.length){
    const lg=new THREE.CircleGeometry(.115,10),lm=new THREE.MeshBasicMaterial({color:0xffffff});
    lambaM=new THREE.InstancedMesh(lg,lm,lambaYer.length);
    const M4=new THREE.Matrix4,Q=new THREE.Quaternion,E=new THREE.Euler,S3=new V3;
    lambaYer.forEach((l,i)=>{
      Q.setFromEuler(E.set(0,l.ry,0));S3.setScalar(l.sc);
      lambaM.setMatrixAt(i,M4.compose(new V3(...l.p),Q,S3));
      lambaM.setColorAt(i,cA.setHex(0x222222));
    });
    lambaM.computeBoundingSphere();lambaM.frustumCulled=false;lambaM.matrixAutoUpdate=false;scene.add(lambaM);
  }

  // trafik durma kancasını ortak listeye ekle
  (window.TRDUR=window.TRDUR||[]).push(trDurSorgu);

  // 400 m görünürlük ve ışık renk güncellemesi (her karede sıfır yeni nesne)
  const RK=[0x18ee58,0xffbb12,0xff2218],SK=[0x0c2814,0x2e220b,0x2c0e0c];
  KAV.uzak=function(x,z){
    const uz=400*Math.min(U.uzak||1,1.6);
    for(let i=0;i<KAV.parca.length;i++){const c=KAV.parca[i];c.m.visible=x>=c.x0-uz&&x<=c.x1+uz&&z>=c.z0-uz&&z<=c.z1+uz}
    for(let i=0;i<KAV.levha.length;i++){const l=KAV.levha[i];l.g.visible=Math.hypot(l.x-x,l.z-z)<uz}
  };
  KAV.tick=function(t){
    if(!lambaM)return;
    const cx=cam.position.x,cz=cam.position.z,uz=420*Math.min(U.uzak||1,1.6),uz2=uz*uz;
    let deg=false;
    for(let i=0;i<KAV.isik.length;i++){
      const o=KAV.isik[i],dx=o.x-cx,dz=o.z-cz;if(dx*dx+dz*dz>uz2)continue;
      const st=isikDur(o.km,o.faz,t);if(st==o.son)continue;o.son=st;deg=true;
      for(let j=0;j<o.n;j++){const k=o.bas+j,ci=lambaYer[k].ci;lambaM.setColorAt(k,cA.setHex(ci==st?RK[ci]:SK[ci]))}
    }
    if(deg)lambaM.instanceColor.needsUpdate=true;
  };
  anim.push(KAV.tick);
};
})();
function kavsakHazirla(){KAV._hazirla()}
function kavsakKur(){KAV._kur()}
