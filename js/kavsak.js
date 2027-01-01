// Kavşaklar, adalar, yol çizgileri, levhalar, trafik ışıkları ve çelik oto korkuluklar.
'use strict';
const KAV={hazir:false,dugum:[],kume:[],ada:[],damla:[],barKutu:[],boya:[],dikili:[],isik:[],dur:[],levha:[],parca:[],tick:null,
  aGrid:new Map(),dGrid:new Map(),kGrid:new Map(),uGrid:new Map(),yGrid:new Map()};

(()=>{
const RS=[12,9,7,5],CYC=44,G0=22,Y0=3,AR=2,G1=12,Y1=3;// ışık çevrimi: ana 22s yeşil + 3s sarı + 2s tüm kırmızı + tali 12s yeşil + 3s sarı + 2s tüm kırmızı
const gKey=(x,z,sz=80)=>Math.floor(x/sz)*1000+Math.floor(z/sz);
const gPut=(G,x0,x1,z0,z1,o,sz=80)=>{for(let i=Math.floor(x0/sz);i<=Math.floor(x1/sz);i++)for(let j=Math.floor(z0/sz);j<=Math.floor(z1/sz);j++){const k=i*1000+j;(G.get(k)||G.set(k,[]).get(k)).push(o)}};
const aFark=(a,b)=>{let d=b-a;while(d<=-Math.PI)d+=TAU;while(d>Math.PI)d-=TAU;return d};
const segKes=(a,b,c,d)=>{const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],dn=ux*vz-uz*vx;if(Math.abs(dn)<1e-8)return false;const qx=c[0]-a[0],qz=c[1]-a[1],u=(qx*vz-qz*vx)/dn,v=(qx*uz-qz*ux)/dn;return u>1e-4&&u<1-1e-4&&v>1e-4&&v<1-1e-4};
const alan2=P=>{let s=0;for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n];s+=a[0]*b[1]-b[0]*a[1]}return s*.5};
const icinde=(x,z,P)=>{let inside=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)inside=!inside}return inside};
const kenarE=P=>{let e=P._e;if(!e){const n=P.length;e=P._e=new Float64Array(n*5);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,o=i*5;e[o]=a[0];e[o+1]=a[1];e[o+2]=dx;e[o+3]=dz;e[o+4]=1/l2}}return e};
const kenarUz2=(x,z,P)=>{const e=kenarE(P);let bd=1e18;for(let o=0,m=e.length;o<m;o+=5){const ax=e[o],az=e[o+1],dx=e[o+2],dz=e[o+3];let t=((x-ax)*dx+(z-az)*dz)*e[o+4];if(t<0)t=0;else if(t>1)t=1;const ex=x-ax-dx*t,ez=z-az-dz*t,d=ex*ex+ez*ez;if(d<bd)bd=d}return bd};
const kenarUz=(x,z,P)=>Math.sqrt(kenarUz2(x,z,P));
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
    r._L=L;r._tot=L[p.length-1];if(r.c>3||r.halka||r._tot<1||r._kopru||r.br<0)return;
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
          if((s.r.br||0)!==(q.r.br||0))continue;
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
    const r=yol[ri];if(r.c>3||r.halka||r._tot<1||r._kopru||r.br<0)continue;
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
  // 45 m sayı anahtarlı ızgara: komşular O(1), indeks sıralanarak sıra korunur
  const gAll=new Map(),g0=new Map(),SZ=45,R2=2025;
  for(let i=0;i<n;i++){
    const d=dugum[i],k=Math.floor(d.x/SZ)*100000+Math.floor(d.z/SZ);
    let a=gAll.get(k);if(!a)gAll.set(k,a=[]);a.push(i);
    if(d.c==0){let b=g0.get(k);if(!b)g0.set(k,b=[]);b.push(i)}
  }
  const nbr=[];
  for(let i=0;i<n;i++){
    if(vis[i])continue;
    const q=[i],grp=[];vis[i]=1;
    while(q.length){
      const u=q.pop(),du=dugum[u];grp.push(du);
      const G=du.c==0?gAll:g0,ci=Math.floor(du.x/SZ),cj=Math.floor(du.z/SZ);
      nbr.length=0;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        const l=G.get((ci+a)*100000+(cj+b));if(!l)continue;
        for(let m=0;m<l.length;m++){
          const j=l[m];if(vis[j])continue;
          const dv=dugum[j],dx=du.x-dv.x,dz=du.z-dv.z;
          if(dx*dx+dz*dz<R2){vis[j]=1;nbr.push(j)}
        }
      }
      if(nbr.length>1)nbr.sort((a,b)=>a-b);
      for(let m=0;m<nbr.length;m++)q.push(nbr[m]);
    }
    const ki=kume.length;let sx=0,sz=0,c=9,has0=false,has12=false;
    for(const d of grp){d.kume=ki;sx+=d.x;sz+=d.z;c=Math.min(c,d.c);for(const k of d.kol){if(k.c==0)has0=true;if(k.c==1||k.c==2)has12=true}}
    const cx=sx/grp.length,cz=sz/grp.length;let R=0;for(const d of grp)R=Math.max(R,Math.hypot(d.x-cx,d.z-cz)+d.R);
    // kümenin ana eksenini (en geniş 0. sınıf yolun yönü) bul
    let ax=1,az=0,aw=-1;
    for(const d of grp)for(const k of d.kol)if(k.c==c&&k.w>aw){aw=k.w;ax=k.ux;az=k.uz}
    const km={id:ki,dugum:grp,x:cx,z:cz,R,c,ax,az,isikli:false,has0,has12,faz:karma(Math.round(cx),Math.round(cz))*CYC,adalar:[]};
    kume.push(km);
  }
  isikSec(kume);
  return kume;
}
// ışık yalnız ana yolun 1-2. sınıfla kesiştiği, ilçeye yakın ya da çok kollu kavşaklarda; en çok 12, aralarında 300 m
const disKol=km=>{const ids=new Set(km.dugum.map(d=>d.id));return km.dugum.flatMap(d=>d.kol.filter(k=>!(k.next>=0&&ids.has(k.next))))};
function isikSec(kume){
  const uzk=km=>KOY?Math.hypot(km.x-MEYDAN.x,km.z-MEYDAN.z):1e9,sart=km=>KOY&&Math.hypot(km.x+565,km.z-1115)<75;
  const aday=kume.filter(km=>km.has0&&km.has12).map(km=>({km,n:disKol(km).length,u:uzk(km),s:sart(km)?1:0})).filter(a=>a.s||a.u<2200||a.n>=6)
    .sort((a,b)=>b.s-a.s||(b.u<2200)-(a.u<2200)||b.n-a.n||a.u-b.u),sec=[];
  for(const{km}of aday){if(sec.length>=12)break;if(sec.every(o=>Math.hypot(o.x-km.x,o.z-km.z)>=300)){km.isikli=true;sec.push(km)}}
}

/* kapalı boşluklar ve orta refüj uçları: küme çevresinde 0,65 m'lik "yolda mı" maskesi */
function dpSade(P,a,b,out,tol){let bd=0,bi=-1;const A=P[a],B=P[b%P.length],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1;for(let i=a+1;i<b;i++){const d=Math.abs((P[i][0]-A[0])*dz-(P[i][1]-A[1])*dx)/l;if(d>bd){bd=d;bi=i}}if(bd>tol){dpSade(P,a,bi,out,tol);dpSade(P,bi,b,out,tol)}else out.push(A)}
// ızgara bileşeninin dış sınırı: yumuşat, sadeleştir, köşeleri yuvarlat
function adaSinir(hucre,icte,W,x0,z0,S){
  const cik=new Map(),V=W+1,ek=(i,j,di,dj)=>{const k=j*V+i;(cik.get(k)||cik.set(k,[]).get(k)).push([di,dj,false])};
  for(const c of hucre){const i=c%W,j=c/W|0;if(!icte(c-W))ek(i,j,1,0);if(!icte(c+1))ek(i+1,j,0,1);if(!icte(c+W))ek(i+1,j+1,-1,0);if(!icte(c-1))ek(i,j+1,0,-1)}
  let en=null,ea=0;
  for(const[bas,l]of cik)for(const ilk of l){
    if(ilk[2])continue;const P=[];let k=bas,e=ilk;
    while(e&&!e[2]){e[2]=true;const i=k%V,j=k/V|0;P.push([x0+i*S,z0+j*S]);k=(j+e[1])*V+i+e[0];const[di,dj]=e,n=(cik.get(k)||[]).filter(q=>!q[2]);e=n.find(q=>q[0]==-dj&&q[1]==di)||n[0]}
    const a=alan2(P);if(a>ea){ea=a;en=P}
  }
  if(!en||en.length<8)return null;
  let P=en;for(let t=0;t<9;t++)P=P.map((q,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length];return[(a[0]+2*q[0]+b[0])/4,(a[1]+2*q[1]+b[1])/4]});
  let u=0,ud=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[0][0],P[i][1]-P[0][1]);if(d>ud){ud=d;u=i}}
  const Q=[];dpSade(P,0,u,Q,.25);dpSade(P,u,P.length,Q,.25);
  const out=[],n=Q.length;if(n<3)return null;
  for(let i=0;i<n;i++){
    const a=Q[(i+n-1)%n],b=Q[i],c=Q[(i+1)%n],p=Math.hypot(a[0]-b[0],a[1]-b[1])||1,q=Math.hypot(c[0]-b[0],c[1]-b[1])||1,d=Math.min(1.4,p*.45,q*.45);
    const A=[b[0]+(a[0]-b[0])/p*d,b[1]+(a[1]-b[1])/p*d],B=[b[0]+(c[0]-b[0])/q*d,b[1]+(c[1]-b[1])/q*d];
    for(let k=0;k<=3;k++){const t=k/3,e=1-t,x=e*e*A[0]+2*t*e*b[0]+t*t*B[0],z=e*e*A[1]+2*t*e*b[1]+t*t*B[1],o=out[out.length-1];if(!o||Math.hypot(x-o[0],z-o[1])>.15)out.push([x,z])}
  }
  return out;
}

function adalariBul(kume){
  const adalar=[],S=.65,G=new Map();
  for(const r of YOL.L)for(let i=1;i<r.p.length;i++){
    const a=r.p[i-1],b=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],hw=r.w*.5+(r.c<4?.35:.2),l2=dx*dx+dz*dz||1;
    const x0=Math.min(a[0],b[0])-hw,x1=Math.max(a[0],b[0])+hw,z0=Math.min(a[1],b[1])-hw,z1=Math.max(a[1],b[1])+hw;
    const o={ax:a[0],az:a[1],dx,dz,invL2:1/l2,l:Math.sqrt(l2),hw,h2:hw*hw,c:r.c,x0,x1,z0,z1};
    gPut(G,x0-1,x1+1,z0-1,z1+1,o,80);
  }
  for(const km of kume){
    if(km.c!=0)continue;
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const d of km.dugum){x0=Math.min(x0,d.x0);x1=Math.max(x1,d.x1);z0=Math.min(z0,d.z0);z1=Math.max(z1,d.z1)}
    x0=Math.floor(x0-27);z0=Math.floor(z0-27);x1+=27;z1+=27;
    const W=Math.ceil((x1-x0)/S),Hh=Math.ceil((z1-z0)/S),N=W*Hh,yol=new Uint8Array(N),dis=new Uint8Array(N),ad=new Uint8Array(N);
    // yol hücreleri: 2 ana yol, 1 diğer
    const segler=new Set(),gi0=Math.floor(x0/80),gi1=Math.floor(x1/80),gj0=Math.floor(z0/80),gj1=Math.floor(z1/80);
    for(let i=gi0;i<=gi1;i++)for(let j=gj0;j<=gj1;j++){const l=G.get(i*1000+j);if(l)for(let m=0;m<l.length;m++)segler.add(l[m])}
    for(const o of segler){
      const i0=Math.max(0,Math.floor((o.x0-x0)/S)),i1=Math.min(W-1,Math.ceil((o.x1-x0)/S));
      const j0=Math.max(0,Math.floor((o.z0-z0)/S)),j1=Math.min(Hh-1,Math.ceil((o.z1-z0)/S));
      if(i0>i1||j0>j1)continue;
      const v=o.c==0?2:1,ax=o.ax,az=o.az,dx=o.dx,dz=o.dz,invL2=o.invL2,h2=o.h2;
      for(let j=j0;j<=j1;j++){
        const ez0=z0+(j+.5)*S-az,row=j*W;
        for(let i=i0;i<=i1;i++){
          const c=row+i;if(yol[c]>=v)continue;
          const ex0=x0+(i+.5)*S-ax;
          let t=(ex0*dx+ez0*dz)*invL2;if(t<0)t=0;else if(t>1)t=1;
          const ex=ex0-dx*t,ez=ez0-dz*t;
          if(ex*ex+ez*ez<h2)yol[c]=v;
        }
      }
    }
    const dugSet=new Set();
    for(let i=gi0;i<=gi1;i++)for(let j=gj0;j<=gj1;j++){const l=KAV.aGrid.get(i*1000+j);if(l)for(let m=0;m<l.length;m++)dugSet.add(l[m])}
    for(const d of dugSet)if(d.x1>x0&&d.x0<x1&&d.z1>z0&&d.z0<z1){
      const P=d.poly,j1=Math.min(Hh-1,Math.ceil((d.z1-z0)/S));
      for(let j=Math.max(0,Math.floor((d.z0-z0)/S));j<=j1;j++){
        const z=z0+(j+.5)*S,X=[];for(let i=0,k=P.length-1;i<P.length;k=i++){const a=P[i],b=P[k];if((a[1]>z)!=(b[1]>z))X.push(a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))}
        X.sort((a,b)=>a-b);for(let t=0;t+1<X.length;t+=2)for(let i=Math.max(0,Math.ceil((X[t]-x0)/S-.5));i<Math.min(W,(X[t+1]-x0)/S-.5);i++)if(!yol[j*W+i])yol[j*W+i]=1;
      }
    }
    // kenardan ulaşılan boşluk dışarısıdır
    const yig=new Int32Array(N);let ny=0;const it=c=>{if(!yol[c]&&!dis[c]){dis[c]=1;yig[ny++]=c}};
    for(let i=0;i<W;i++){it(i);it(N-W+i)}for(let j=0;j<Hh;j++){it(j*W);it(j*W+W-1)}
    while(ny){const c=yig[--ny],i=c%W;if(i>0)it(c-1);if(i<W-1)it(c+1);if(c>=W)it(c-W);if(c<N-W)it(c+W)}
    // orta refüj ucu: kavşağa 25 m'den yakın ve iki yanında ana yol olan yer
    const yon=[];for(const d of km.dugum)for(const k of d.kol)if(k.c==0&&!yon.some(u=>Math.abs(u[0]*k.ux+u[1]*k.uz)>.98))yon.push([k.ux,k.uz]);
    const isin=(i,j,dx,dz)=>{for(let t=2;t<=25;t+=2){const a=Math.round(i+dx*t),b=Math.round(j+dz*t);if(a<0||b<0||a>=W||b>=Hh)return 99;if(yol[b*W+a]==2)return t*S}return 99};
    // 8 hücrelik kaba süzgeç: yakınında ana yol olmayan hücreden ışın atılmaz
    const KB=8*S,KW=(W>>3)+2,yakinA=new Uint8Array(KW*((Hh>>3)+1));
    for(const o of segler)if(o.c==0){const n=Math.ceil(o.l/4)||1,u=o.hw+12;for(let t=0;t<=n;t++){const x=o.ax+o.dx*t/n,z=o.az+o.dz*t/n;for(let j=Math.max(0,Math.floor((z-u-z0)/KB));j<=Math.min(Hh>>3,Math.floor((z+u-z0)/KB));j++)for(let i=Math.max(0,Math.floor((x-u-x0)/KB));i<=Math.min(W>>3,Math.floor((x+u-x0)/KB));i++)yakinA[j*KW+i]=1}}
    for(const d of km.dugum){
      const R2=(d.R+25)**2,i1=Math.min(W-2,Math.ceil((d.x1+25-x0)/S)),j1=Math.min(Hh-2,Math.ceil((d.z1+25-z0)/S));
      for(let j=Math.max(0,Math.floor((d.z0-25-z0)/S))&~1;j<=j1;j+=2)for(let i=Math.max(0,Math.floor((d.x0-25-x0)/S))&~1;i<=i1;i+=2){
        const c=j*W+i;if(yol[c]||dis[c]!=1||ad[c]||!yakinA[(j>>3)*KW+(i>>3)])continue;// 2: daha önce sınandı, tutmadı
        const x=x0+(i+1)*S,z=z0+(j+1)*S;if((x-d.x)**2+(z-d.z)**2>R2)continue;
        let tut=false;for(const[ux,uz]of yon){const a=isin(i,j,-uz,ux);if(a<99&&a+isin(i,j,uz,-ux)<=20){tut=true;if(icinde(x,z,d.poly)||kenarUz2(x,z,d.poly)<=625){if(!yol[c])ad[c]=1;if(!yol[c+1])ad[c+1]=1;if(!yol[c+W])ad[c+W]=1;if(!yol[c+W+1])ad[c+W+1]=1}break}}if(!tut)dis[c]=2;
      }
    }
    for(let c=0;c<N;c++)if(!yol[c]&&!dis[c])ad[c]=1;
    // komşu kümenin adası olan yer yeniden ada olmaz (dGrid üzerinden)
    const adaSet=new Set();
    for(let i=gi0;i<=gi1;i++)for(let j=gj0;j<=gj1;j++){const l=KAV.dGrid.get(i*1000+j);if(l)for(let m=0;m<l.length;m++)adaSet.add(l[m])}
    for(const a of adaSet)if(a.x1>x0&&a.x0<x1&&a.z1>z0&&a.z0<z1){
      const i0=Math.max(0,Math.floor((a.x0-1-x0)/S)),i1=Math.min(W-1,Math.ceil((a.x1+1-x0)/S));
      const j0=Math.max(0,Math.floor((a.z0-1-z0)/S)),j1=Math.min(Hh-1,Math.ceil((a.z1+1-z0)/S));
      for(let j=j0;j<=j1;j++){const z=z0+(j+.5)*S,row=j*W;for(let i=i0;i<=i1;i++){const c=row+i;if(ad[c]){const x=x0+(i+.5)*S;if(icinde(x,z,a.poly)||kenarUz2(x,z,a.poly)<1)ad[c]=0}}}
    }
    // açma işlemi: ince kıymıklar gider, köşeler yuvarlanır (3x3 disk)
    const ic=new Uint8Array(N),son=new Uint8Array(N);
    for(let c=2*W+2,u=N-2*W-2;c<u;c++){if(ad[c]&&ad[c-W-1]&&ad[c-W]&&ad[c-W+1]&&ad[c-1]&&ad[c+1]&&ad[c+W-1]&&ad[c+W]&&ad[c+W+1])ic[c]=1}
    for(let c=0;c<N;c++)if(ic[c]){son[c-W-1]=1;son[c-W]=1;son[c-W+1]=1;son[c-1]=1;son[c]=1;son[c+1]=1;son[c+W-1]=1;son[c+W]=1;son[c+W+1]=1}
    for(let c=0;c<N;c++){
      if(son[c]!=1)continue;
      const L=[c];son[c]=3;for(let q=0;q<L.length;q++){const u=L[q];if(son[u-1]==1){son[u-1]=3;L.push(u-1)}if(son[u+1]==1){son[u+1]=3;L.push(u+1)}if(son[u-W]==1){son[u-W]=3;L.push(u-W)}if(son[u+W]==1){son[u+W]=3;L.push(u+W)}}
      const alan=L.length*S*S;if(alan<6||alan>500){for(let q=0;q<L.length;q++)son[L[q]]=2;continue}
      const P=adaSinir(L,v=>son[v]==3,W,x0,z0,S);
      for(let q=0;q<L.length;q++)son[L[q]]=2;
      if(!P||P.length<6||kendiKeser(P))continue;
      let cx=0,cz=0,a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
      for(const q of P){cx+=q[0];cz+=q[1];a0=Math.min(a0,q[0]);a1=Math.max(a1,q[0]);b0=Math.min(b0,q[1]);b1=Math.max(b1,q[1])}
      const ada={kume:km.id,c:0,poly:P,cx:cx/P.length,cz:cz/P.length,alan,cim:alan>45,x0:a0,x1:a1,z0:b0,z1:b1,h:.15};
      adalar.push(ada);km.adalar.push(ada);
      gPut(KAV.dGrid,a0-.5,a1+.5,b0-.5,b1+.5,ada,80);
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
      if(k.c<=d.c||k.c>2||k.avail<18||k.w<=5.5)continue;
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
      if(kendiKeser(P)||P.some(q=>KAV.adaIc(q[0],q[1])))continue;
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
KAV.kapla=function(x,z){// kavşak sahası (adalar içinde): yamaç sekisi bütün sahada aynı kotta durur
  const l=KAV.aGrid.get(gKey(x,z,80));if(l)for(const d of l)if(x>=d.x0&&x<=d.x1&&z>=d.z0&&z<=d.z1&&icinde(x,z,d.poly))return true;return false;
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
    else{const u2=kenarUz2(x,z,d.poly);if(u2<SEV*SEV)y=Math.max(y,h*(1-Math.sqrt(u2)/SEV))}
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
    if(icinde(x,z,d.poly)||kenarUz2(x,z,d.poly)<1.96)return 1;
  }
  if(r.c==0){
    const kl=KAV.kGrid.get(gKey(x,z,80));
    if(kl)for(let i=0;i<kl.length;i++){
      const d=kl[i];if(d.c>0)continue;
      const dx=x-d.x,dz=z-d.z,rr=d.R+42;
      if(dx*dx+dz*dz<rr*rr)return 2;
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
    const u2=icinde(x,z,d.poly)?0:kenarUz2(x,z,d.poly);
    if(u2<72.25)y=Math.max(y,lerp(RO[d.c]-.03,b,sm(0,8.5,Math.sqrt(u2))));// kavşak asfaltının hemen altında: üstüne taşmasın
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
    let pH=null;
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
      const s=o.p.length/3;pH=new Float64Array(n);
      for(let i=0;i<n;i++){const x=P[i][0],z=P[i][1],hi=pH[i]=H(x,z);o.p.push(x,hi+h,z);o.u.push(0,0);o.c.push(cl,10,1)}
      for(const[a,b,c]of tr.tri){
        const ax=P[a][0],az=P[a][1],bx2=P[b][0],bz2=P[b][1],cx2=P[c][0],cz2=P[c][1];
        if((bx2-ax)*(cz2-az)-(bz2-az)*(cx2-ax)>0)o.i.push(s+a,s+c,s+b);else o.i.push(s+a,s+b,s+c);
      }
    }
    // dış yay kenarlarına toprak banket eteği (başka yolun içinde kalmayan yerlerde)
    const scl=d.c<3?.75:3.0;
    for(let i=0;i<n;i++){
      if(!d.kenar[i])continue;
      const j=(i+1)%n,a=P[i],b=P[j],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.1)continue;
      const nx=dz/l,nz=-dx/l;// dış normal (+alan için sağ)
      const mx=(a[0]+b[0])*.5+nx*.8,mz=(a[1]+b[1])*.5+nz*.8;
      if(roadAt(mx,mz)||KAV.yol(mx,mz))continue;
      if(!pH){pH=new Float64Array(n);pH.fill(NaN)}
      let ha=pH[i];if(ha!==ha)ha=pH[i]=H(a[0],a[1]);
      let hb=pH[j];if(hb!==hb)hb=pH[j]=H(b[0],b[1]);
      const ax2=a[0]+nx*SEV,az2=a[1]+nz*SEV,bx2=b[0]+nx*SEV,bz2=b[1]+nz*SEV;
      const s=o.p.length/3;
      o.p.push(a[0],ha+h,a[1],b[0],hb+h,b[1],ax2,H(ax2,az2)-.10,az2,bx2,H(bx2,bz2)-.10,bz2);
      o.u.push(4,0,4,0,4+SEV,0,4+SEV,0);o.c.push(scl,4,0,scl,4,0,scl,4,0,scl,4,0);
      o.k.push(s,s+1,s+2,s+1,s+3,s+2);
    }
  }
  gecisEkle(B,chunk);
};

// stabilizeye geçiş: asfalt ağzı 6 m içeri girer, kenarı düzensizce erir (cls 1.52: yamasız asfalt, saydamlık kenar uzaklığından)
let gecisler=null;// geçiş yerleri bir kez bulunur: akış her parçada yeniden sorar
function gecisEkle(B,chunk){
  const dil=(r,s0,dir,kes,uz,h0)=>{
    const q0=yolNokta(r,s0),o=B.get(Math.floor(q0[0]/chunk)+','+Math.floor(q0[1]/chunk));if(!o)return;
    const hw=r.w/2,V=[-hw-.5,-hw+.6,0,hw-.6,hw+.5],bas=o.p.length/3,N=Math.min(8,Math.floor(uz-kes));if(N<3)return;
    for(let j=0;j<=N;j++){
      const t=j-.4,q=yolNokta(r,s0+dir*(kes+t)),tx=q[2]*dir,tz=q[3]*dir;
      V.forEach((v,i)=>{
        const x=q[0]-tz*v,z=q[1]+tx*v,boy=4+2.6*hash(i*7+3,Math.round(q0[0]+q0[1]));
        const e=Math.min(i==0||i==4?-.3+.5*hash(j,i+Math.round(q0[0])):1,clamp(1-(t-boy+2.5)*.45,-.4,1),j==N?-.4:1);
        o.p.push(x,H(x,z)+lerp(h0,Math.max(KAV.kot(x,z,r),RO[r.c])+.05,sm(0,6,t)),z);o.u.push(1-e,t);o.c.push(1.52,1,0);
      });
    }
    for(let j=0;j<N;j++)for(let i=0;i<4;i++){const a=bas+j*5+i,b=a+5;o.i.push(a,a+1,b,a+1,b+1,b)}
  };
  if(!gecisler){gecisler=[];
  for(const d of KAV.dugum)if(d.c<3)for(const k of d.kol)if(k.c==3)gecisler.push([k.r,k.s0,k.dir,k.kes,k.avail,RO[d.c]+.03]);
  // kavşaksız ek yeri: asfaltın ucu doğrudan stabilizeye değiyorsa
  const uc=new Map(),key=q=>Math.round(q[0])+','+Math.round(q[1]);
  for(const r of YOL.L)if(r.c<3&&!r.halka)for(const q of[r.p[0],r.p[r.p.length-1]])uc.set(key(q),r.c);
  for(const r of YOL.L)if(r.c==3&&r._tot>8)for(const[q,s0,dir]of[[r.p[0],0,1],[r.p[r.p.length-1],r._tot,-1]]){
    const c=uc.get(key(q));if(c!==undefined&&!KAV.dugum.some(d=>Math.hypot(d.x-q[0],d.z-q[1])<d.R+3))gecisler.push([r,s0,dir,0,r._tot,RO[c]+.03]);
  }}
  for(const a of gecisler)dil(...a);
}

/* ---------- kavsakHazirla: yolHazirla()'dan hemen sonra ---------- */
KAV._hazirla=function(){
  tekMap.clear();tyGrid=null;binaG=null;gecisler=null;
  const{dugum,sg}=dugumBul();KAV.dugum=dugum;
  for(const d of KAV.dugum)cokgenKur(d);
  KAV.kume=kumeleriKur(KAV.dugum);
  KAV.ada=adalariBul(KAV.kume);
  KAV.hazir=true;KAV.damla=damlalariBul(KAV.dugum,KAV.kume);KAV.hazir=false;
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
  // bordürün iç kenarı: her köşe kendi içe dik yönünde
  const ic=P.map((q,i)=>{const a=P[(i+n-1)%n],b=P[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[q[0]-dz/l*.22,q[1]+dx/l*.22]});
  // açık gri beton bordür (dış dik yüzey + üst çerçeve)
  for(let i=0;i<n;i++){
    const a=P[i],b=P[(i+1)%n],ai=ic[i],bi=ic[(i+1)%n];
    const ya=H(a[0],a[1]),yb=H(b[0],b[1]),yai=H(ai[0],ai[1]),ybi=H(bi[0],bi[1]);
    dortEkle(o,[b[0],yb+hb-.08,b[1]],[a[0],ya+hb-.08,a[1]],[a[0],ya+ht,a[1]],[b[0],yb+ht,b[1]],0xb9bab6,false);
    dortEkle(o,[a[0],ya+ht,a[1]],[b[0],yb+ht,b[1]],[bi[0],ybi+ht,bi[1]],[ai[0],yai+ht,ai[1]],i%2?0xd2d3cf:0xc8c9c5,true);
  }
  // iç dolgu: çim ya da kilit taş
  THREE.ShapeUtils.triangulateShape(ic.map(q=>new THREE.Vector2(q[0],q[1])),[]).forEach((t,ti)=>{
    const[A,B,C2]=t.map(i=>[ic[i][0],H(ic[i][0],ic[i][1])+ht,ic[i][1]]);
    triEkle(o,A,B,C2,ada.cim?0x648239:0x979389,true);
  });
  // burunlara sarı siyah levha
  const uzak=(x,z)=>{let bi=0,bd=-1;for(let i=0;i<n;i++){const d=Math.hypot(P[i][0]-x,P[i][1]-z);if(d>bd){bd=d;bi=i}}return[bi,bd]};
  const[b1]=uzak(ada.cx,ada.cz),[b2,bd2]=uzak(P[b1][0],P[b1][1]);
  for(const bi of bd2>8?[b1,b2]:[b1]){
    const p=P[bi],dx=ada.cx-p[0],dz=ada.cz-p[1],l=Math.hypot(dx,dz)||1;
    for(let u=.7;u<3&&u<l;u+=.4){const px=p[0]+dx/l*u,pz=p[1]+dz/l*u;if(icinde(px,pz,P)&&kenarUz2(px,pz,P)>.09&&!binada(px,pz,KOY?.3:2.2,!KOY)&&(KOY||!asfaltIcinde(px,pz))){levhaY.ekle(px,H(px,pz)+ht,pz,Math.atan2(-dx,-dz),[1,1,1]);KAV.dikili.push({x:px,z:pz});break}}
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

function durCizgisi(cM,k,tek){
  const s=k.kes+1.2;if(s>k.avail-1)return;
  const q=yolNokta(k.r,k.s0+k.dir*s),ax=-q[2]*k.dir,az=-q[3]*k.dir,rx=-az,rz=ax;// ax,az: kavşağa giren yön
  const o=parcaKoy(cM,q[0],q[1]),y0=RO[k.c]+.030,w1=Math.max(.8,k.hw-.35),w0=tek?-w1:.12;
  const pt=(u,v)=>{const px=q[0]+ax*u+rx*v,pz=q[1]+az*u+rz*v;return[px,H(px,pz)+y0,pz]};
  dortEkle(o,pt(-.25,w0),pt(.25,w0),pt(.25,w1),pt(-.25,w1),0xf0f0ec,true);
  KAV.boya.push({tip:'dur',x:q[0]+rx*(w0+w1)*.5,z:q[1]+rz*(w0+w1)*.5});
}
// 0. sınıf yol tek yönlü mü: yanında ters yöne çizilmiş eşi varsa ya da bağlantı koluysa evet, gidiş yönü nokta sırasıdır
const tekMap=new Map();
let tyGrid=null;
function tekYon(r){
  if(tekMap.has(r))return tekMap.get(r);
  if(r.w<6.5){tekMap.set(r,true);return true}
  if(!tyGrid){
    tyGrid=new Map();
    for(const o of YOL.L){
      if(o.c!=0||!o._L)continue;
      const p=o.p;
      for(let i=0;i<p.length-1;i++){
        const a=p[i],c=p[i+1],dx=c[0]-a[0],dz=c[1]-a[1],l2=dx*dx+dz*dz;if(l2<1e-4)continue;
        const invL=1/Math.sqrt(l2),s={o,ax:a[0],az:a[1],dx,dz,invL2:1/l2,ux:dx*invL,uz:dz*invL};
        const i0=Math.floor(Math.min(a[0],c[0])/50),i1=Math.floor(Math.max(a[0],c[0])/50);
        const j0=Math.floor(Math.min(a[1],c[1])/50),j1=Math.floor(Math.max(a[1],c[1])/50);
        for(let ci=i0;ci<=i1;ci++)for(let cj=j0;cj<=j1;cj++){const k=ci*100000+cj;(tyGrid.get(k)||tyGrid.set(k,[]).get(k)).push(s)}
      }
    }
  }
  let top=0,bul=0;const adim=Math.max(8,Math.min(30,r._tot/4));
  for(let s=Math.min(adim*.5,r._tot*.5);s<r._tot;s+=adim){
    const q=yolNokta(r,s),qx=q[0],qz=q[1],qtx=q[2],qtz=q[3];let v=0;top++;
    const ci=Math.floor(qx/50),cj=Math.floor(qz/50);
    for(let a=-1;a<=1&&!v;a++)for(let b=-1;b<=1&&!v;b++){
      const l=tyGrid.get((ci+a)*100000+(cj+b));if(!l)continue;
      for(let i=0;i<l.length;i++){
        const o=l[i];if(o.o===r)continue;
        if(o.ux*qtx+o.uz*qtz>=-.65)continue;
        let t=((qx-o.ax)*o.dx+(qz-o.az)*o.dz)*o.invL2;if(t<0)t=0;else if(t>1)t=1;
        const ex=qx-o.ax-o.dx*t,ez=qz-o.az-o.dz*t,m2=ex*ex+ez*ez;
        if(m2>=64&&m2<=2304){v=1;break}
      }
    }
    bul+=v;
  }
  const tek=top>0&&bul/top>.4;tekMap.set(r,tek);return tek;
}
// duble yolun öbür şeridi: 4-34 m yanda, paralel. yan: (tx,tz) yönüne göre +1 sağda, -1 solda
function esYol(r,px,pz,tx,tz,kendi){
  const l=rGrid.get(gKey(px,pz,40)),rx=-tz,rz=tx,hw=r.w*.5;let en=null;
  if(l)for(let m=0;m<l.length;m++){
    const seg=l[m];if(seg.r==r||seg.r._kopru||kendi?.has(seg.r)||seg[5]!=0||seg[4]<3.5)continue;
    const dx=seg[2]-seg[0],dz=seg[3]-seg[1],l2=dx*dx+dz*dz||1,sl=Math.sqrt(l2);
    if(Math.abs((dx/sl)*tx+(dz/sl)*tz)<.86)continue;
    const t=clamp(((px-seg[0])*dx+(pz-seg[1])*dz)/l2,0,1),lat=(seg[0]+dx*t-px)*rx+(seg[1]+dz*t-pz)*rz,ad=Math.abs(lat),bos=ad-hw-seg[4];
    if(ad>=4&&ad<=34&&bos>=.95&&bos<=25&&(!en||ad<en.d))en={d:ad,yan:lat>0?1:-1};
  }
  return en;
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
  g.visible=false;scene.add(g);dondur(g);
  KAV.levha.push({g,x,z});
}

/* ---------- 5. çelik oto korkuluklar ve yansıtıcı dikmeler ---------- */
let binaG=null;
function binada(x,z,pay=.3,dik=false){
  if(!binaG){
    binaG=new Map();
    for(const b of W.b){
      const bx0=b[0],bz0=-b[1],bw=b[2]/2,bd=b[3]/2,R=b[4]*Math.PI/180,c=Math.cos(R),s=Math.sin(R);
      let ek=0;
      if(!KOY&&!b[8]&&b[6]!=4&&b[7]!=4&&b[7]!=6){
        // köy tipi evlerde sonradan eklenen merdiven ve odunluk taşma payı
        let hy=-1e9,ly=1e9;
        for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){const q=H(bx0+u*bw*c+v*bd*s,bz0-u*bw*s+v*bd*c);if(q>hy)hy=q;if(q<ly)ly=q}
        for(const[u,v]of[[0,bd+3.5],[bw+3.5,0],[0,-bd-3.5],[-bw-3.5,0]]){const q=H(bx0+u*c+v*s,bz0-u*s+v*c);if(q<ly)ly=q}
        ek=hy-ly>.35?Math.min(7.5,2.2+(hy-ly)*2.2):2.2;
      }
      const o={x:bx0,z:bz0,w:bw,d:bd,c,s,ek},u=Math.hypot(bw,bd)+(KOY?2:Math.max(4,ek+2));
      gPut(binaG,bx0-u,bx0+u,bz0-u,bz0+u,o,40);
      if(!KOY&&b[8]==7){
        // cami minaresi kaidesi
        const mx=bw+1.15,mz=-bd+1.4,mo={x:bx0+mx*c+mz*s,z:bz0-mx*s+mz*c,w:1.35,d:1.35,c,s,ek:0};
        gPut(binaG,mo.x-5,mo.x+5,mo.z-5,mo.z+5,mo,40);
      }
    }
  }
  const l=binaG.get(gKey(x,z,40));
  if(l)for(let i=0;i<l.length;i++){
    const o=l[i],p=dik&&!KOY&&o.ek>pay?o.ek:pay,dx=x-o.x,dz=z-o.z;
    if(Math.abs(dx*o.c-dz*o.s)<o.w+p&&Math.abs(dx*o.s+dz*o.c)<o.d+p)return true;
  }
  if(dik&&!KOY&&window.OTOYOL&&OTOYOL.hazir){
    for(let i=0;i<OTOYOL.giseler.length;i++){
      const gs=OTOYOL.giseler[i],dx=x-gs.x,dz=z-gs.z,cs=Math.cos(gs.aci),sn=Math.sin(gs.aci);
      if(Math.abs(dx*cs-dz*sn)<clamp(gs.en,20,58)*.5+2&&Math.abs(dx*sn+dz*cs)<7)return true;
    }
    const kl=OTOYOL.kGrid.get(gKey(x,z,40));
    if(kl)for(let n=0;n<kl.length;n++){
      const ch=kl[n],k=ch.k;if(k.rampa||k.dolgu||x<ch.x0-2||x>ch.x1+2||z<ch.z0-2||z>ch.z1+2)continue;
      const st=k.st,r2=(k.hb+2.2)*(k.hb+2.2);
      for(let m=ch.i0;m<=ch.i1;m++){
        const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
        let t=((x-A.x)*dx+(z-A.z)*dz)/l2;if(t<0)t=0;else if(t>1)t=1;
        const ex=x-A.x-dx*t,ez=z-A.z-dz*t;if(ex*ex+ez*ez<r2)return true;
      }
    }
  }
  const k=insideB(x,z);return!!k&&!k.bar;
}
// levha ve direk yeri: yolun, suyun, binanın dışında; gerekirse biraz daha sağa
function bosYer(x,z,rx,rz){for(let u=0;u<=2;u+=.5){const px=x+rx*u,pz=z+rz*u;if(!asfaltIcinde(px,pz)&&!lakeAt(px,pz)&&!binada(px,pz,2.2))return[px,pz]}return null}// 2,2 m: duvar dibine sonradan odun yığını gelebiliyor
// şehirde direk/levha binaya denk gelirse yol boyunca veya öbür kenara kaydır, olmuyorsa koyma
function direkYer(k,sBas,kenarPay,kayL,sMin=.5,sMax=k.avail-1){
  for(const yan of[1,-1])for(let i=0;i<kayL.length;i++){
    const s=sBas+kayL[i];if(s<sMin||s>sMax)continue;
    const nq=yolNokta(k.r,k.s0+k.dir*s),ax=-nq[2]*k.dir,az=-nq[3]*k.dir,rx=-az*yan,rz=ax*yan;
    for(let u=0;u<=2;u+=.5){
      const px=nq[0]+rx*(k.hw+kenarPay+u),pz=nq[1]+rz*(k.hw+kenarPay+u);
      if(!asfaltIcinde(px,pz)&&!lakeAt(px,pz)&&!dereAt(px,pz)&&!binada(px,pz,2.2,true))return[px,pz,Math.atan2(-ax,-az)];
    }
  }
  return null;
}
function asfaltIcinde(x,z){
  if(roadAt(x,z))return true;
  if(KAV.yol(x,z))return true;
  return false;
}
function kutuYoldaMi(x,z,len,kal,c,s){
  const hw=len*.5,hd=kal*.5,n=Math.max(2,Math.ceil(len/1.5));
  for(let i=0;i<=n;i++){
    const u=lerp(-hw,hw,i/n),bx2=x+u*c,bz2=z-u*s;
    for(let vi=-1;vi<=1;vi++){const v=vi*hd,px=bx2+v*s,pz=bz2+v*c;if(asfaltIcinde(px,pz)||binada(px,pz,.2))return true}
  }
  return false;
}

const PF=[[.44,.04,0xa5acb1],[.50,-.04,0xd0d5d9],[.59,.03,0x899198],[.68,-.04,0xd0d5d9],[.74,.04,0xa5acb1]];
const yuzDis=(o,A,B,C2,D,col,ox,oz)=>{
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C2[0]-A[0],vy=C2[1]-A[1],vz=C2[2]-A[2];
  const nx=uy*vz-uz*vy,nz=ux*vy-uy*vx;
  if(nx*ox+nz*oz<0)dortEkle(o,D,C2,B,A,col,false);else dortEkle(o,A,B,C2,D,col,false);
};
const rayParca=(M,cift,A,B,nyA,nyB,oA,oB,yoA,yoB,side)=>{
  const o=parcaKoy(M,A[0],A[1]),s=side||1,fx=cift?oA[0]*s:-oA[0],fz=cift?oA[1]*s:-oA[1];
  for(let k=0;k<PF.length-1;k++){
    const p0=PF[k],p1=PF[k+1],z0=cift?(p0[1]*-s+.09*s):p0[1],z1=cift?(p1[1]*-s+.09*s):p1[1];
    const a0=[A[0]+oA[0]*z0,nyA+p0[0]+yoA,A[1]+oA[1]*z0],a1=[A[0]+oA[0]*z1,nyA+p1[0]+yoA,A[1]+oA[1]*z1];
    const b0=[B[0]+oB[0]*z0,nyB+p0[0]+yoB,B[1]+oB[1]*z0],b1=[B[0]+oB[0]*z1,nyB+p1[0]+yoB,B[1]+oB[1]*z1];
    yuzDis(o,a0,b0,b1,a1,p1[2],fx,fz);
    if(!cift)yuzDis(o,a0,b0,b1,a1,0x82888e,-fx,-fz);
  }
};
const direkParca=(M,x,y,z,tx,tz)=>{
  const o=parcaKoy(M,x,z),nx=-tz,nz=tx,w=.045,y0=y-.28,y1=y+.72;
  const c=[[x+tx*w+nx*w,z+tz*w+nz*w],[x-tx*w+nx*w,z-tz*w+nz*w],[x-tx*w-nx*w,z-tz*w-nz*w],[x+tx*w-nx*w,z+tz*w-nz*w]];
  for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];dortEkle(o,[b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],i%2?0x686f75:0x7c8389,false)}
};
// kayıttan ağ: bariyerKur'un içinde durmaz ki kurulum dizileri bellekte tutulmasın
const kayitCiz=d=>{const m=new Map;for(let i=0;i<d.length;){if(d[i]){direkParca(m,d[i+1],d[i+2],d[i+3],d[i+4],d[i+5]);i+=6}else{rayParca(m,d[i+1],[d[i+2],d[i+3]],[d[i+4],d[i+5]],d[i+6],d[i+7],[d[i+8],d[i+9]],[d[i+10],d[i+11]],d[i+12],d[i+13],d[i+14]);i+=15}}return m};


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

  // 0 ve 1. sınıf yollara bağlanan ya da yaklaşan her sınıf (0-5) tali yol ağzı: 20 m bariyersiz
  for(const r of YOL.L){
    if(r.c>1||r.halka||r._tot<6)continue;
    for(let s=0;s<=r._tot;s+=6){
      const q=yolNokta(r,s),l=rGrid.get(gKey(q[0],q[1],40));if(!l)continue;
      for(let m=0;m<l.length;m++){
        const seg=l[m];if(seg.r==r||seg.r._kopru||seg.r.br<0)continue;
        const dx=seg[2]-seg[0],dz=seg[3]-seg[1],l2=dx*dx+dz*dz||1;
        const t=clamp(((q[0]-seg[0])*dx+(q[1]-seg[1])*dz)/l2,0,1);
        const ix=seg[0]+dx*t,iz=seg[1]+dz*t,ex2=q[0]-ix,ez2=q[1]-iz,d2=ex2*ex2+ez2*ez2,lim=r.w*.5+seg[4]+4.5;
        if(d2>lim*lim)continue;
        // paralel duble yolun öbür yönünü ağız sayma
        const sl=Math.sqrt(l2),dot=Math.abs((dx/sl)*q[2]+(dz/sl)*q[3]);
        if(r.c==0&&seg[5]==0&&dot>.85&&d2>(r.w*.5+seg[4]+.8)**2)continue;
        if(dot>.9&&seg[5]<=1)continue;// yolun devamı ağız değildir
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
  for(const k of DERE.kopru||[]){const o={x:k.x,z:k.z,r1:(k.len*.5+1.2)**2,r2:(k.len*.5+16)**2};gPut(kopGrid,k.x-k.len-22,k.x+k.len+22,k.z-k.len-22,k.z+k.len+22,o,80)}
  const kopruDur=(x,z)=>{// 0: uzak, 1: köprü üstü (bariyer koyma), 2: köprü yaklaşımı (bariyer gerekli)
    if(window.OTOYOL&&OTOYOL.kopruMu&&OTOYOL.kopruMu(x,z))return 1;
    const l=kopGrid.get(gKey(x,z,80));if(!l)return 0;
    let res=0;
    for(let i=0;i<l.length;i++){
      const k=l[i],dx=x-k.x,dz=z-k.z,d2=dx*dx+dz*dz;
      if(d2<k.r1)return 1;
      if(d2<k.r2)res=2;
    }
    return res;
  };
  const ortaG=new Map();
  // telefonda korkuluk ağı hemen kurulmaz: parça başına kısa bir kayıt tutulur, yaklaşınca aynı işlevlerle çizilir
  const kayit=akar()?new Map:null,yaz=(x,z,v)=>{const k=Math.floor(x/1000)+','+Math.floor(z/1000);let d=kayit.get(k);if(!d)kayit.set(k,d=[]);d.push(...v)};
  // W kesitli dalgalı çelik korkuluk + 2 m direk + yere eğimli uç + çarpışma kutusu
  const rayCiz=(hat,cift)=>{
    if(hat.length<3)return;
    const ekRay=(A,B,nyA,nyB,oA,oB,yoA,yoB,side)=>kayit?yaz(A[0],A[1],[0,+cift,A[0],A[1],B[0],B[1],nyA,nyB,oA[0],oA[1],oB[0],oB[1],yoA,yoB,side||1]):rayParca(M,cift,A,B,nyA,nyB,oA,oB,yoA,yoB,side);
    const direk=(x,y,z,tx,tz)=>kayit?yaz(x,z,[1,x,y,z,tx,tz]):direkParca(M,x,y,z,tx,tz);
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
      if(j-i>=12){// en kısa parça 24 m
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
        // direk 4 m'de bir; düz yerde ray 6 m'ye kadar tek parça
        for(let k=i;k<=j;k++){const p=hat[k];if((k-i)%2==0||k==j)direk(p.x+(cift?0:p.nx*.08),p.y,p.z+(cift?0:p.nz*.08),p.tx,p.tz)}
        for(let k=i;k<j;){
          const p=hat[k];let e=k+1;
          while(e<j&&e-k<3){const m=hat[e],n=hat[e+1],t=(e-k)/(e-k+1);if(p.tx*n.tx+p.tz*n.tz<.999||Math.abs(lerp(p.y,n.y,t)-m.y)>.04)break;e++}
          const q=hat[e];
          ekRay([p.x,p.z],[q.x,q.z],p.y,q.y,[p.nx,p.nz],[q.nx,q.nz],0,0,1);
          if(cift)ekRay([p.x,p.z],[q.x,q.z],p.y,q.y,[p.nx,p.nz],[q.nx,q.nz],0,0,-1);
          k=e;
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

  // aynı yönde süren yol parçalarını uç uca ekle: korkuluk parça sınırında kopmasın
  const zincir=[];
  {const anaL=YOL.L.filter(r=>r.c<=1&&!r.halka&&!r._kopru&&r.br>=0&&r._tot>=1),key=(q,r)=>Math.round(q[0])+','+Math.round(q[1])+','+r.c+','+r.w,bas=new Map(),son=new Set(),kul=new Set();
    for(const r of anaL){const k=key(r.p[0],r);(bas.get(k)||bas.set(k,[]).get(k)).push(r);son.add(key(r.p[r.p.length-1],r))}
    for(const r0 of[...anaL].sort((a,b)=>son.has(key(a.p[0],a))-son.has(key(b.p[0],b)))){
      if(kul.has(r0))continue;kul.add(r0);let p=[...r0.p],parca=[r0];
      for(let r=r0;;){const a=r.p[r.p.length-2],b=r.p[r.p.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
        r=(bas.get(key(b,r))||[]).find(q=>!kul.has(q)&&((q.p[1][0]-q.p[0][0])*(b[0]-a[0])+(q.p[1][1]-q.p[0][1])*(b[1]-a[1]))/(l*(Math.hypot(q.p[1][0]-q.p[0][0],q.p[1][1]-q.p[0][1])||1))>.8);
        if(!r)break;kul.add(r);parca.push(r);p=p.concat(r.p.slice(1))}
      const L=new Float64Array(p.length);for(let i=1;i<p.length;i++)L[i]=L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
      zincir.push({p,_L:L,_tot:L[p.length-1],w:r0.w,c:r0.c,kendi:new Set(parca)});
    }}
  // kısa boşlukları kapat, kısa parçaları 24 m'ye tamamla (yalnız izinli yerde)
  const tamamla=(gerek,izin)=>{
    const n=gerek.length;let son=-1;
    for(let i=0;i<n;i++)if(gerek[i]){if(son>=0&&i-son>1&&i-son<=9&&izin.slice(son+1,i).every(Boolean))gerek.fill(true,son+1,i);son=i}
    for(let i=0;i<n;i++){
      if(!gerek[i])continue;let a=i,b=i;while(b+1<n&&gerek[b+1])b++;
      while(b-a<12){if(b+1<n&&izin[b+1])gerek[++b]=true;else if(a>0&&izin[a-1])gerek[--a]=true;else break}
      i=b;
    }
  };
  const ciz=(hat,gerek,cift)=>{let a=[];for(let i=0;i<=hat.length;i++){if(i<hat.length&&gerek[i])a.push(hat[i]);else{if(a.length>12)rayCiz(a,cift);a=[]}}};
  let zi=0;
  for(const r of zincir){
    zi++;if(r._tot<8)continue;
    const N=Math.floor(r._tot/2),hw=r.w*.5,P=[],rp=r.p,rL=r._L,rLast=rL.length-1;
    let sa=0;
    for(let i=0;i<=N;i++){
      const s=i*2;while(sa+1<rLast&&rL[sa+1]<=s)sa++;
      const sb=sa+1,t=(s-rL[sa])/((rL[sb]-rL[sa])||1),dx=rp[sb][0]-rp[sa][0],dz=rp[sb][1]-rp[sa][1],l=Math.hypot(dx,dz)||1;
      P.push([lerp(rp[sa][0],rp[sb][0],t),lerp(rp[sa][1],rp[sb][1],t),dx/l,dz/l]);
    }
    // duble yolda öbür şeridin yanı ve uzaklığı
    const es=P.map(([px,pz,tx,tz])=>{if(r.c||r.w<7)return null;return esYol(r,px,pz,tx,tz,r.kendi)});
    for(let i=1,son=es[0]?0:-1;i<=N;i++)if(es[i]){
      if(son>=0&&i-son>1&&i-son<=8&&es[son].yan==es[i].yan)for(let j=son+1;j<i;j++)es[j]={d:lerp(es[son].d,es[i].d,(j-son)/(i-son)),yan:es[i].yan};
      son=i}
    // orta korkuluk
    const orta=[],oG=[];
    for(let i=0;i<=N;i++){
      const[px,pz,tx,tz]=P[i],e=es[i];let q=null;
      if(e){
        const nx=-tz*e.yan,nz=tx*e.yan,mx=px+nx*e.d*.5,mz=pz+nz*e.d*.5,dolu=ortaG.get(gKey(mx,mz,8));
        let var1=false;for(let a=-1;a<=1&&!var1;a++)for(let b=-1;b<=1&&!var1;b++)var1=!!ortaG.get((Math.floor(mx/8)+a)*1000+Math.floor(mz/8)+b)?.some(o=>o.zi!=zi&&Math.hypot(o.x-mx,o.z-mz)<4);
        if(!var1&&!yasakMi(mx,mz)&&kopruDur(mx,mz)!=1&&!asfaltIcinde(mx,mz)&&!KAV.adaIc(mx,mz)&&!lakeAt(mx,mz)&&!binada(mx,mz))q={x:mx,z:mz,y:H(mx,mz)+RO[0],tx,tz,nx,nz};
      }
      orta.push(q);oG.push(!!q);
    }
    {let a=0;for(let i=0;i<=N+1;i++)if(!oG[i]){if(i-a>12)for(let j=a;j<i;j++){const q=orta[j],k=gKey(q.x,q.z,8);(ortaG.get(k)||ortaG.set(k,[]).get(k)).push({x:q.x,z:q.z,zi})}a=i+1}}
    ciz(orta,oG,true);
    // dış kenar korkuluğu ve 50 m'de bir yansıtıcı dikme
    for(let si=0;si<2;si++){
      const s=si?1:-1,hat=[],izin=[],gerek=[];
      for(let i=0;i<=N;i++){
        const[px,pz,tx,tz]=P[i],rx=-tz,rz=tx,ox=rx*s,oz=rz*s;
        const ex=px+ox*(hw+.60),ez=pz+oz*(hw+.60),kd=kopruDur(ex,ez);
        const ok=!(es[i]&&es[i].yan==s)&&!yasakMi(ex,ez)&&kd!=1&&!asfaltIcinde(ex,ez)&&!lakeAt(ex,ez)&&!binada(ex,ez)&&!dereAt(ex,ez);
        let lazim=false,yE=0;
        if(ok){
          yE=H(ex,ez);
          if(kd==2)lazim=true;
          else if(r.c==0){const a0=P[Math.max(0,i-6)],a1=P[Math.min(N,i+6)],cr=a0[2]*a1[3]-a0[3]*a1[2];if(Math.abs(cr)>.18&&s*cr<0)lazim=true}
          if(!lazim&&(yE-H(ex+ox*3,ez+oz*3)>1.2||yE-H(ex+ox*5,ez+oz*5)>1.2||yE-H(ex+ox*8,ez+oz*8)>1.2))lazim=true;
          if(!lazim&&(lakeAt(ex+ox*4,ez+oz*4)||lakeAt(ex+ox*9,ez+oz*9)))lazim=true;
          if(!lazim){
            const c1x=Math.floor((ex+ox)/40),c1z=Math.floor((ez+oz)/40),c8x=Math.floor((ex+ox*8)/40),c8z=Math.floor((ez+oz*8)/40);
            if(c1x!=c8x||c1z!=c8z||DERE.grid.get(c1x*1000+c1z)){
              lazim=!!(dereAt(ex+ox,ez+oz)||dereAt(ex+ox*2.5,ez+oz*2.5)||dereAt(ex+ox*4,ez+oz*4)||dereAt(ex+ox*6,ez+oz*6)||dereAt(ex+ox*8,ez+oz*8));
            }
          }
        }
        hat.push({x:ex,z:ez,y:ok?yE+RO[r.c]:0,tx,tz,nx:ox,nz:oz});izin.push(ok);gerek.push(lazim);
      }
      tamamla(gerek,izin);ciz(hat,gerek,false);
      // 50 m'de bir yansıtıcı kenar dikmesi (bariyersiz temiz kenarda)
      for(let i=12;i<=N;i+=25)if(izin[i]&&!gerek[i]){
        const q=hat[i],x=q.x-q.nx*.05,z=q.z-q.nz*.05;
        if(!asfaltIcinde(x,z))dikmeY.ekle(x,H(x,z)+RO[r.c]*.5,z,Math.atan2(-q.tx,-q.tz),[1,1,1]);
      }
    }
  }
  return kayit;
}

/* ---------- 6. trafik durma ve yol verme (TRDUR) ---------- */
function trDurSorgu(x,z,yaw,v,ben){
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
      // tali yolda yol verme: yalnız kavşağa yaklaşan ya da içinden geçen araç beklenir; geçip giden ve arkada sıraya giren beklenmez
      const km=o.km,bk=ben&&ben.v<.6?ben.durT2||0:0,pay=bk>9?1.8:3.4;// çok bekleyen daha kısa boşluğa girer
      const gelen=(cx,cz,ax,az,cv)=>{
        const dx=km.x-cx,dz=km.z-cz,m=Math.hypot(dx,dz);if(m>km.R+60||Math.abs(cx-x)+Math.abs(cz-z)<3)return false;
        if(ax*fx+az*fz>.7&&(cx-x)*fx+(cz-z)*fz<2)return false;// aynı kolda arkamda
        if((cx-o.sx)*o.ax+(cz-o.sz)*o.az<-1&&ax*o.ax+az*o.az<-.7)return false;// aynı koldan çıkıp giden
        const ic=dx*ax+dz*az;
        return ic>-2&&(ic-km.R)/cv<pay;
      };
      let dolu=false;
      for(let j=0;j<traf.length&&!dolu;j++){const c=traf[j];if(c.on&&c!=ben&&c.v>=1.5)dolu=gelen(c.x,c.z,c.fx,c.fz,c.v)}
      for(let j=0;j<cars.length&&!dolu;j++){const c=cars[j],h=c.v<0?-1:1;if(Math.abs(c.v)>=1.5)dolu=gelen(c.x,c.z,-Math.sin(c.yaw)*h,-Math.cos(c.yaw)*h,Math.abs(c.v))}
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
  const dikmeY=yakin(dikmeGeo(),vMatC,320,false);
  const direkY=yakin(isikDirekGeo(),vMatC,380,true);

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

      // kavşağa giren kol mu: tek yönlü yolda sonu kavşağa varan kol giriştir
      const es=k.c==0?esYol(k.r,nq[0],nq[1],ax,az):null,giris=k.c==0&&tekYon(k.r)?k.dir<0:!es||es.yan<0,asf=k.c<=2&&k.w>5.5;
      // dur çizgisi: tali kollarda ya da ışıklı küme kollarında
      if(asf&&giris&&(k.c>km.c||km.isikli))durCizgisi(cizMap,k,!!es);

      // 0. sınıf yaklaşırken dönüş oku + 150 m önceden mavi yön levhası
      if(k.c==0&&k.avail>22){
        let sol=false,sag=false;
        for(const o of dis){
          if(o.k==k)continue;
          const cr=ax*o.k.uz-az*o.k.ux;
          if(cr>.35)sag=true;else if(cr<-.35)sol=true;
        }
        if(asf&&giris&&(tekYon(k.r)||k.r._tot>120)&&(k.next<0?k.avail:k.nextD)>40){
          const u=Math.min(14,k.avail-k.kes-3),aq=yolNokta(k.r,k.s0+k.dir*(k.kes+u)),tx=-aq[2]*k.dir,tz=-aq[3]*k.dir,v=k.hw*.5,ox=aq[0]-tz*v,oz=aq[1]+tx*v;
          if(u>5){okEkle(cizMap,ox,oz,tx,tz,sol,sag,0);KAV.boya.push({tip:'ok',x:ox,z:oz})}
        }
        // 150 m önceden mavi yön levhası (geliş yönüne öncelik)
        const yanKol=dis.filter(o=>o.k!=k&&Math.abs(ax*o.k.ux+az*o.k.uz)<.75).sort((a,b)=>a.k.c-b.k.c||b.k.w-a.k.w)[0];
        if(yanKol&&k.avail>65&&(k.dir<0||!dis.some(o=>o.k.c==0&&o.k.dir<0&&Math.abs(aFark(o.k.ang,k.ang))<.5))){
          const yer=kolYeri(yanKol.k,yerler),yk=km.id+','+(ax>0?1:0)+','+(az>0?1:0);
          if(yer&&!yonKondu.has(yk)){
            yonKondu.add(yk);
            const su=Math.min(k.avail-8,k.kes+150);
            if(KOY){
              const lq=yolNokta(k.r,k.s0+k.dir*su),lx=-lq[2]*k.dir,lz=-lq[3]*k.dir,lrx=-lz,lrz=lx;
              const px=lq[0]+lrx*(k.hw+1.5),pz=lq[1]+lrz*(k.hw+1.5);
              if(!asfaltIcinde(px,pz)&&!lakeAt(px,pz)&&!dereAt(px,pz)&&!binada(px,pz,1.5)){
                const cr=ax*yanKol.k.uz-az*yanKol.k.ux,ok=cr>0?' →':' ←';
                KAV.dikili.push({x:px,z:pz});yonLevhaYap(px,pz,yer.n.toLocaleUpperCase('tr')+ok,Math.atan2(-lx,-lz));
              }
            }else{
              const yr=direkYer(k,su,1.5,[0,-10,10,-20,20,-35,35,-55],k.kes+15,k.avail-5);
              if(yr){
                const cr=ax*yanKol.k.uz-az*yanKol.k.ux,ok=cr>0?' →':' ←';
                KAV.dikili.push({x:yr[0],z:yr[1]});yonLevhaYap(yr[0],yr[1],yer.n.toLocaleUpperCase('tr')+ok,yr[2]);
              }
            }
          }
        }
      }

      // trafik ışığı direği ve TRDUR kontrol noktası
      if(km.isikli){
        if(isikKol.has(k)){
          const yr=KOY?bosYer(nq[0]+rx*(k.hw+1.05),nq[1]+rz*(k.hw+1.05),rx,rz):direkYer(k,durS,1.05,[0,2,4,6,9,-1.5,12,16]);
          if(yr){
            const px=yr[0],pz=yr[1],pry=KOY?ry:yr[2];KAV.dikili.push({x:px,z:pz});
            const py=H(px,pz)+RO[k.c]*.5;
            direkY.ekle(px,py,pz,pry,[1,1,1]);
            const cs=Math.cos(pry),sn=Math.sin(pry),lpt=(lx,ly,lz)=>[px+lx*cs+lz*sn,py+ly,pz-lx*sn+lz*cs];
            const bas=lambaYer.length;
            for(const[lx,ly,lz,sc]of[[-2.0,4.65,.185,1],[0,2.75,.245,.86]])
              for(const[dy,ci]of[[.32,2],[0,1],[-.32,0]])lambaYer.push({p:lpt(lx,ly+dy*sc,lz),ry:pry,sc,ci,km,faz});
            KAV.isik.push({km,faz,x:px,z:pz,bas,n:6,son:-1});
          }
        }
        const z={tip:'isik',km,faz,sx:nq[0],sz:nq[1],ax,az,hw:k.hw+1.6};
        KAV.dur.push(z);gPut(KAV.uGrid,nq[0]-42,nq[0]+42,nq[1]-42,nq[1]+42,z,80);
      }else if(k.c>km.c&&giris){
        // ışıksız tali kolda DUR ya da yol ver levhası + TRDUR yol verme
        const yr=KOY?bosYer(nq[0]+rx*(k.hw+.95),nq[1]+rz*(k.hw+.95),rx,rz):direkYer(k,durS,.95,[0,2,4,6,9,-1.5,12,16]);
        if(yr){const px=yr[0],pz=yr[1],pry=KOY?ry:yr[2];KAV.dikili.push({x:px,z:pz});
          (km.c==0&&k.c>=2?durY:yvY).ekle(px,H(px,pz)+RO[k.c]*.5,pz,pry,[1,1,1]);
        }
        const z={tip:'yolVer',km,faz:1,sx:nq[0],sz:nq[1],ax,az,hw:k.hw+1.4};
        KAV.dur.push(z);gPut(KAV.uGrid,nq[0]-28,nq[0]+28,nq[1]-28,nq[1]+28,z,80);
      }
    }
  }

  // çelik oto korkuluklar ve 50 m kenar dikmeleri
  const kor=bariyerKur(statMap,dikmeY);

  // 1 km parçaları sahneye ekle (400 m görünürlük)
  // ada çimi: yalnız yeşil yüzeylere iri ve ince leke
  const cimMat=new THREE.MeshLambertMaterial({vertexColors:true});cimMat.onBeforeCompile=s=>{Object.assign(s.uniforms,{uNoi:U.noi,uFb:U.fb});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vXZ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvXZ=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vXZ;'+NOISE).replace('#include <color_fragment>','#include <color_fragment>\nif(diffuseColor.g>diffuseColor.b*2.2){float n=vn(vXZ*2.1)*.5+vn(vXZ*7.7)*.3+vn(vXZ*23.)*.2;diffuseColor.rgb*=.58+.62*n;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.09),smoothstep(.52,.78,vn(vXZ*.55+4.))*.42);}')};
  const statMat=snowTop(cimMat,.45);
  const cizMat=new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-10});
  const ag=(o,mat,golge)=>{
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
      g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
      g.setIndex(o.i);g.computeBoundingSphere();
      const m=new THREE.Mesh(g,mat);m.castShadow=golge;m.receiveShadow=true;return m};
  for(const[M,mat,golge]of[[statMap,statMat,true],[cizMap,cizMat,false]])for(const o of M.values()){if(!o.p.length)continue;const m=ag(o,mat,golge);m.visible=false;scene.add(m);dondur(m);KAV.parca.push({m,x0:o.x0,x1:o.x1,z0:o.z0,z1:o.z1})}
  if(kor)for(const[k,d]of kor){const[gx,gz]=k.split(',').map(Number),v=Float64Array.from(d);kor.delete(k);akis((gx+.5)*1000,(gz+.5)*1000,0,1100,()=>[...kayitCiz(v).values()].map(o=>ag(o,statMat,true)))}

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
    lambaM.computeBoundingSphere();lambaM.frustumCulled=false;scene.add(lambaM);dondur(lambaM);
  }

  // trafik durma kancasını ortak listeye ekle
  (window.TRDUR=window.TRDUR||[]).push(trDurSorgu);
  tyGrid=null;binaG=null;tekMap.clear();// yalnız kurulumda gerekir (istenirse yeniden dizilir)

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
