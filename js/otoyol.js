// Anadolu Otoyolu (O-4), Kuzey Marmara (O-7), köprüler, viyadükler, tüneller, gişeler ve yaya üstgeçitleri.
'use strict';
var OTOYOL=window.OTOYOL={
  hazir:false,
  kopruler:[],   // yükseltilmiş karayolu köprüleri, viyadükler ve üstgeçitler
  rampalar:[],   // köprü yaklaşım rampaları
  kGrid:new Map(),
  tuneller:[],
  giseler:[],
  tabelalar:[],
  ustgecitler:[],
  parca:[],
  lambaMat:null,
  tick:null
};

(()=>{
const zeminH=(x,z)=>typeof H0=='function'?H0(x,z):H(x,z);
const GKEY=(x,z,sz=40)=>Math.floor(x/sz)*1000+Math.floor(z/sz);
const gPut=(G,x0,x1,z0,z1,o,sz=40)=>{
  for(let i=Math.floor(x0/sz);i<=Math.floor(x1/sz);i++)
    for(let j=Math.floor(z0/sz);j<=Math.floor(z1/sz);j++){
      const k=i*1000+j;(G.get(k)||G.set(k,[]).get(k)).push(o);
    }
};
// Köprü/rampa istasyonlarını 8'lik dilimlerle ızgaraya ekle (sorguda tüm koridor gezilmesin)
const kGridEkle=k=>{
  const st=k.st,hb=k.hb+2,last=st.length-2;
  for(let i0=0;i0<=last;i0+=8){
    const i1=Math.min(last,i0+7);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let m=i0;m<=i1+1;m++){
      const q=st[m];
      if(q.x-hb<x0)x0=q.x-hb;if(q.x+hb>x1)x1=q.x+hb;
      if(q.z-hb<z0)z0=q.z-hb;if(q.z+hb>z1)z1=q.z+hb;
    }
    gPut(OTOYOL.kGrid,x0,x1,z0,z1,{k,i0,i1,x0,x1,z0,z1},40);
  }
};
const segKes=(a,b,c,d)=>{
  const ux=b[0]-a[0],uz=b[1]-a[1],vx=d[0]-c[0],vz=d[1]-c[1],dn=ux*vz-uz*vx;
  if(Math.abs(dn)<1e-6)return null;
  const qx=c[0]-a[0],qz=c[1]-a[1],u=(qx*vz-qz*vx)/dn,v=(qx*uz-qz*ux)/dn;
  if(u>=0&&u<=1&&v>=0&&v<=1)return[a[0]+ux*u,a[1]+uz*u,u,v];
  return null;
};
const polyLen=p=>{let L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return L};
const polyAt=(p,L,s)=>{
  const tot=L[L.length-1];s=clamp(s,0,tot);
  let a=0,b=L.length-1;while(b-a>1){const m=(a+b)>>1;L[m]<=s?a=m:b=m}
  const f=(s-L[a])/((L[b]-L[a])||1),dx=p[b][0]-p[a][0],dz=p[b][1]-p[a][1],l=Math.hypot(dx,dz)||1;
  return[lerp(p[a][0],p[b][0],f),lerp(p[a][1],p[b][1],f),dx/l,dz/l];
};
const resamp=(p,step)=>{
  const L=polyLen(p),tot=L[L.length-1];if(tot<.4)return{p:p.slice(),L,tot};
  const n=Math.max(2,Math.ceil(tot/step)),out=[],Ls=[0];
  for(let i=0;i<=n;i++){
    const q=polyAt(p,L,tot*i/n);out.push([q[0],q[1]]);
    if(i)Ls.push(Ls[i-1]+Math.hypot(out[i][0]-out[i-1][0],out[i][1]-out[i-1][1]));
  }
  return{p:out,L:Ls,tot:Ls[Ls.length-1]};
};

// 1 km parça toplayıcı
const getCh=(M,x,z)=>{
  const k=Math.floor(x/1000)+','+Math.floor(z/1000);let o=M.get(k);
  if(!o)M.set(k,o={p:[],n:[],c:[],i:[],x:(Math.floor(x/1000)+.5)*1000,z:(Math.floor(z/1000)+.5)*1000});
  return o;
};
const quadEkle=(o,A,B,C2,D,col,up)=>{
  const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=C2[0]-A[0],vy=C2[1]-A[1],vz=C2[2]-A[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(up&&ny<0){[B,D]=[D,B];nx=-nx;ny=-ny;nz=-nz}
  const nl=Math.hypot(nx,ny,nz)||1;nx/=nl;ny/=nl;nz/=nl;
  const s=o.p.length/3,K=cA.set(col);
  for(const q of[A,B,C2,D]){o.p.push(q[0],q[1],q[2]);o.n.push(nx,ny,nz);o.c.push(K.r,K.g,K.b)}
  o.i.push(s,s+1,s+2,s,s+2,s+3);
};
const kutuEkle=(o,w,h,d,x,y,z,col,rx=0,ry=0,rz=0)=>{
  const hw=w*.5,hh=h*.5,hd=d*.5;
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new V3(1,1,1));
  const e=m.elements,tr=(a,b,c)=>[e[0]*a+e[4]*b+e[8]*c+e[12],e[1]*a+e[5]*b+e[9]*c+e[13],e[2]*a+e[6]*b+e[10]*c+e[14]];
  const v=[
    tr(-hw,-hh,-hd),tr(hw,-hh,-hd),tr(hw,hh,-hd),tr(-hw,hh,-hd),
    tr(-hw,-hh,hd),tr(hw,-hh,hd),tr(hw,hh,hd),tr(-hw,hh,hd)
  ];
  quadEkle(o,v[3],v[2],v[6],v[7],col,false);// üst
  quadEkle(o,v[0],v[4],v[5],v[1],col,false);// alt
  quadEkle(o,v[4],v[7],v[6],v[5],col,false);// +z
  quadEkle(o,v[1],v[2],v[3],v[0],col,false);// -z
  quadEkle(o,v[1],v[5],v[6],v[2],col,false);// +x
  quadEkle(o,v[0],v[3],v[7],v[4],col,false);// -x
};

/* ---------- 1. Köprü, viyadük ve üstgeçit kotlarının hazırlanması (kavsakHazirla öncesi) ---------- */
OTOYOL.hazirla=function(){
  OTOYOL.kopruler=[];OTOYOL.rampalar=[];OTOYOL.kGrid.clear();
  OTOYOL.tuneller=[];OTOYOL.giseler=[];OTOYOL.tabelalar=[];OTOYOL.ustgecitler=[];OTOYOL.parca=[];
  OTOYOL.hazir=false;OTOYOL.tick=null;
  if(KOY||!YOL||!YOL.L||!YOL.L.length)return;
  const brRaw=YOL.L.filter(r=>r.br>0&&r.c<=4&&r.p.length>=2);
  if(!brRaw.length&&!W.otoyol&&!(W.ustgecit&&W.ustgecit.length))return;

  // Zemin yolları ve dere çizgileri için hızlı uzamsal ızgara (hangi köprünün neyin üstünden geçtiğini bul)
  const gRoad=new Map(),gWat=new Map();
  if(brRaw.length){
    for(const r of YOL.L){
      if(r.br>0||r.c>4)continue;
      for(let i=1;i<r.p.length;i++){
        const a=r.p[i-1],b=r.p[i],o={a,b,c:r.c,w:r.w,r};
        gPut(gRoad,Math.min(a[0],b[0])-2,Math.max(a[0],b[0])+2,Math.min(a[1],b[1])-2,Math.max(a[1],b[1])+2,o,60);
      }
    }
    if(W.wat)for(const w of W.wat){
      const p=pts(w,1);
      for(let i=1;i<p.length;i++){
        const a=p[i-1],b=p[i],o={a,b,w:w[0]};
        gPut(gWat,Math.min(a[0],b[0])-2,Math.max(a[0],b[0])+2,Math.min(a[1],b[1])-2,Math.max(a[1],b[1])+2,o,60);
      }
    }
  }
  const kesimBul=(p,rOwn)=>{
    const hits=[];let dereVar=false;
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i],seen=new Set();
      for(let ci=Math.floor((Math.min(a[0],b[0])-2)/60);ci<=Math.floor((Math.max(a[0],b[0])+2)/60);ci++)
        for(let cj=Math.floor((Math.min(a[1],b[1])-2)/60);cj<=Math.floor((Math.max(a[1],b[1])+2)/60);cj++){
          const l=gRoad.get(ci*1000+cj);
          if(l)for(let k=0;k<l.length;k++){
            const s=l[k];if(s.r===rOwn||seen.has(s))continue;seen.add(s);
            const h=segKes(a,b,s.a,s.b);
            if(h){
              // Uç noktada (gerçek bağlantı) kesişimi üstgeçit sayma
              const dEnd=Math.min(
                Math.hypot(h[0]-p[0][0],h[1]-p[0][1]),
                Math.hypot(h[0]-p[p.length-1][0],h[1]-p[p.length-1][1])
              );
              if(dEnd>2.5)hits.push({x:h[0],z:h[1],y:zeminH(h[0],h[1])+RO[s.c],w:s.w,c:s.c});
            }
          }
          if(!dereVar){
            const wl=gWat.get(ci*1000+cj);
            if(wl)for(let k=0;k<wl.length;k++)if(segKes(a,b,wl[k].a,wl[k].b)){dereVar=true;break}
          }
        }
    }
    // Tramvay veya demiryolu üstünden geçiyor mu?
    if(window.TRAM&&TRAM.hazir){
      const Ls=polyLen(p),tot=Ls[Ls.length-1];
      for(let s=3;s<tot-3;s+=5){
        const q=polyAt(p,Ls,s);
        if(TRAM.yakin(q[0],q[1],.5))hits.push({x:q[0],z:q[1],y:zeminH(q[0],q[1])+.4,w:6,c:1,ray:1});
      }
    }
    return{hits,dereVar};
  };

  // Uç uca bağlı köprü ve dolgu seti parçalarını (aynı sınıf ve katman; br=1 ile br=3 birlikte zincirlenir) tek kesintisiz hatta birleştir
  const ucMap=new Map(),uKey=(q,r)=>Math.round(q[0]/2)+','+Math.round(q[1]/2)+','+r.c+','+(r.br==2?2:1);
  for(const r of brRaw){
    for(const q of[r.p[0],r.p[r.p.length-1]]){const k=uKey(q,r);(ucMap.get(k)||ucMap.set(k,[]).get(k)).push(r)}
  }
  const used=new Set(),gruplar=[];
  for(const r0 of brRaw){
    if(used.has(r0))continue;
    used.add(r0);let p=r0.p.slice(),parcalar=[r0];
    for(const dir of[1,-1]){
      let dev=true;
      while(dev){
        dev=false;
        const son=dir>0?p[p.length-1]:p[0],prev=dir>0?p[p.length-2]:p[1];
        const vx=son[0]-prev[0],vz=son[1]-prev[1],vl=Math.hypot(vx,vz)||1;
        const aday=ucMap.get(uKey(son,r0))||[];
        let iyi=null,bestD=.72;
        for(const n of aday){
          if(used.has(n)||Math.abs(n.w-r0.w)>4.2)continue;
          const d0=Math.hypot(n.p[0][0]-son[0],n.p[0][1]-son[1]);
          const d1=Math.hypot(n.p[n.p.length-1][0]-son[0],n.p[n.p.length-1][1]-son[1]);
          if(d0>3.5&&d1>3.5)continue;
          const ters=d1<d0,a=ters?n.p[n.p.length-1]:n.p[0],b=ters?n.p[n.p.length-2]:n.p[1];
          const nx=b[0]-a[0],nz=b[1]-a[1],nl=Math.hypot(nx,nz)||1;
          const dot=(vx/vl)*(nx/nl)+(vz/vl)*(nz/nl);
          if(dot>bestD){bestD=dot;iyi={n,ters}}
        }
        if(iyi){
          used.add(iyi.n);parcalar.push(iyi.n);
          const ek=iyi.ters?iyi.n.p.slice().reverse():iyi.n.p.slice();
          p=dir>0?p.concat(ek.slice(1)):ek.slice(0,-1).concat(p);
          dev=true;
        }
      }
    }
    const dolgu=parcalar.some(x=>x.br===3);
    const brEff=parcalar.some(x=>x.br===2)?2:(dolgu?3:1);
    gruplar.push({r0,parcalar,p,c:r0.c,w:Math.max(...parcalar.map(x=>x.w)),br:brEff,dolgu});
  }

  // Zemin yollarının uç bağlantı haritası (yaklaşım rampası uzatmak için)
  const gEnd=new Map(),geKey=q=>Math.round(q[0]/3)+','+Math.round(q[1]/3);
  if(gruplar.length)for(const r of YOL.L){
    if(r.br!==0||r.c>3||r.halka||r.p.length<2)continue;
    for(const q of[r.p[0],r.p[r.p.length-1]]){const k=geKey(q);(gEnd.get(k)||gEnd.set(k,[]).get(k)).push(r)}
  }
  const rampaYolBul=(pt,vx,vz,rC,rW)=>{
    // pt noktasından (vx,vz) dışa doğru devam eden en uyumlu zemin yolunu izle (en fazla 46 m)
    const aday=[];
    const cx=Math.round(pt[0]/3),cz=Math.round(pt[1]/3);
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const l=gEnd.get((cx+dx)+','+(cz+dz));if(l)aday.push(...l);
    }
    let iyi=null,best=.55;
    for(const r of aday){
      if(Math.abs(r.c-rC)>1)continue;
      const d0=Math.hypot(r.p[0][0]-pt[0],r.p[0][1]-pt[1]);
      const d1=Math.hypot(r.p[r.p.length-1][0]-pt[0],r.p[r.p.length-1][1]-pt[1]);
      if(d0>5.5&&d1>5.5)continue;
      const ters=d1<d0,p=ters?r.p.slice().reverse():r.p;
      const tx=p[1][0]-p[0][0],tz=p[1][1]-p[0][1],tl=Math.hypot(tx,tz)||1;
      const dot=(tx/tl)*vx+(tz/tl)*vz;
      if(dot>best){best=dot;iyi=p}
    }
    if(!iyi)return null;
    const L=polyLen(iyi),tot=L[L.length-1];
    if(tot<8)return null;
    return{p:iyi,L,tot};
  };

  // Her köprü grubunu sınıflandır: sürekli dolgu seti (br=3), vadi viyadüğü, karayolu/ray üstgeçidi veya küçük dere köprüsü
  for(const grp of gruplar){
    const Lraw=polyLen(grp.p),tot=Lraw[Lraw.length-1];
    if(tot<5)continue;
    const{hits,dereVar}=kesimBul(grp.p,grp.parcalar[0]);
    const hA=zeminH(grp.p[0][0],grp.p[0][1])+RO[grp.c];
    const hB=zeminH(grp.p[grp.p.length-1][0],grp.p[grp.p.length-1][1])+RO[grp.c];
    let maxDrop=0;
    const nChk=Math.max(4,Math.min(60,Math.ceil(tot/8)));
    for(let i=1;i<nChk;i++){
      const t=i/nChk,q=polyAt(grp.p,Lraw,tot*t);
      const drop=lerp(hA,hB,t)-(zeminH(q[0],q[1])+RO[grp.c]);
      if(drop>maxDrop)maxDrop=drop;
    }
    const dolgu=!!grp.dolgu;
    const vadi=!dolgu&&(maxDrop>2.8||tot>120);
    const ustgecit=hits.length>0||grp.br===2;
    // Altında yol/ray geçmeyen ve vadi de olmayan düz menfez/küçük köprüleri gereksiz yükseltme (dere.js veya zemin halletsin)
    if(!dolgu&&!vadi&&!ustgecit)continue;

    // Köprüyü / dolgu setini örnekle
    const step=dolgu?5.5:tot>250?4.5:tot>80?3.2:2.4;
    const rs=resamp(grp.p,step),P=rs.p,Ls=rs.L,N=P.length;
    const clear=grp.br===2?11.2:5.95;
    const yArr=new Float32Array(N),gArr=new Float32Array(N);
    for(let i=0;i<N;i++)gArr[i]=zeminH(P[i][0],P[i][1])+RO[grp.c];

    // Her kesit için gereken minimum tabliye yüksekliği
    const reqY=new Float32Array(N);
    for(let i=0;i<N;i++){
      const t=Ls[i]/(tot||1),chord=lerp(gArr[0],gArr[N-1],t);
      let y=dolgu?(gArr[i]+clear):(vadi?Math.max(chord,gArr[i]+.25):gArr[i]+(ustgecit?clear:.2));
      if(hits.length){
        for(const h of hits){
          const d=Math.hypot(P[i][0]-h.x,P[i][1]-h.z);
          if(d<h.w*.5+7.5)y=Math.max(y,h.y+clear);
        }
      }
      reqY[i]=y;
    }

    // Uç kotları ve yaklaşım rampaları
    let y0=gArr[0],y1=gArr[N-1];
    if(dolgu){
      // Sürekli yüksek toprak dolgu seti: tüm koridor boyunca yumuşak otoyol eğimiyle ~6 m yüksekte kalır
      for(let i=0;i<N;i++)yArr[i]=reqY[i];
      for(let pass=0;pass<12;pass++){
        const tmp=yArr.slice();
        for(let i=1;i<N-1;i++){
          let v=(tmp[i-1]+tmp[i]*2+tmp[i+1])*.25;
          // Alt geçitlerin üstünde net 5.85 m gabariyi asla düşürme
          for(const h of hits)if(Math.hypot(P[i][0]-h.x,P[i][1]-h.z)<h.w*.5+7)v=Math.max(v,h.y+clear);
          yArr[i]=Math.max(gArr[i]+3.8,v);
        }
      }
    }else if(ustgecit){
      // Köprü kısa ise (ör. 30-75 m) tüm açıklık boyunca tam gabari (5.95 m) koru, inişi yaklaşım rampasında yap
      const kisaUst=tot<95;
      const hitS=hits.map(h=>{
        let bs=tot*.5,bd=1e9;
        for(let i=0;i<N;i++){const d=Math.hypot(P[i][0]-h.x,P[i][1]-h.z);if(d<bd){bd=d;bs=Ls[i]}}
        return bs;
      });
      const minHit=hitS.length?Math.min(...hitS):tot*.35;
      const maxHit=hitS.length?Math.max(...hitS):tot*.65;
      const tepeY=Math.max(...reqY);
      for(let i=0;i<N;i++){
        const s=Ls[i];
        if(kisaUst){
          yArr[i]=Math.max(reqY[i],lerp(tepeY,reqY[i],.25));
        }else{
          // Uzun açıklıklarda uçlara doğru 40 m içinde yumuşakça zemine in (ama kesişim noktalarına <12 m yaklaşmadan)
          const rIn=Math.max(0,Math.min(44,minHit-12));
          const rOut=Math.max(0,Math.min(44,tot-maxHit-12));
          let y=reqY[i];
          if(rIn>10&&s<rIn)y=lerp(gArr[0],reqY[Math.min(N-1,Math.ceil(rIn/step))],sm(0,1,s/rIn));
          if(rOut>10&&s>tot-rOut)y=lerp(gArr[N-1],reqY[Math.max(0,N-1-Math.ceil(rOut/step))],sm(0,1,(tot-s)/rOut));
          yArr[i]=Math.max(y,reqY[i]-(s<rIn||s>tot-rOut?clear:0));
          for(const h of hits)if(Math.hypot(P[i][0]-h.x,P[i][1]-h.z)<h.w*.5+5)yArr[i]=Math.max(yArr[i],h.y+clear);
        }
      }
      for(let pass=0;pass<4;pass++){
        const tmp=yArr.slice();
        for(let i=1;i<N-1;i++)yArr[i]=Math.max(reqY[i]-.25,(tmp[i-1]+tmp[i]*2+tmp[i+1])*.25);
      }
    }else{
      // Vadi viyadüğü (maxDrop > 2.8 m): gerçek vadi kiriş hattı
      for(let i=0;i<N;i++){
        const t=Ls[i]/(tot||1),chord=lerp(y0,y1,t);
        yArr[i]=Math.max(chord,gArr[i]+.15);
      }
      for(let pass=0;pass<3;pass++){
        const tmp=yArr.slice();
        for(let i=1;i<N-1;i++)yArr[i]=Math.max(gArr[i]+.12,(tmp[i-1]+tmp[i]*2+tmp[i+1])*.25);
      }
      yArr[0]=gArr[0];yArr[N-1]=gArr[N-1];
    }

    // İstasyon listesi (x,z,y,tx,tz,rx,rz,s)
    const st=[];
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    const hw=grp.w*.5,bw=grp.w+1.6,hb=bw*.5;
    for(let i=0;i<N;i++){
      const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)];
      let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
      const x=P[i][0],z=P[i][1];
      st.push({x,z,y:yArr[i],tx,tz,rx:-tz,rz:tx,s:Ls[i]});
      x0=Math.min(x0,x-hb-2);x1=Math.max(x1,x+hb+2);z0=Math.min(z0,z-hb-2);z1=Math.max(z1,z+hb+2);
    }

    // Uçlarda kot farkı > 0.45 m ise bağlı zemin yoluna yaklaşım rampası (dolgu rampa) oluştur!
    const ucRampalar=[];
    for(const[endIdx,sgn]of[[0,-1],[N-1,1]]){
      const qEnd=st[endIdx],dh=qEnd.y-gArr[endIdx];
      if(dh<.45)continue;
      const vx=qEnd.tx*sgn,vz=qEnd.tz*sgn;
      const hedefBoy=dolgu?clamp(dh/.06,48,75):clamp(dh/.085,22,48);
      const bag=rampaYolBul([qEnd.x,qEnd.z],vx,vz,grp.c,grp.w);
      let rpPts=[],rpLen=hedefBoy;
      if(bag){
        rpLen=Math.min(hedefBoy,Math.max(16,bag.tot-2));
        const rn=Math.max(6,Math.ceil(rpLen/3));
        for(let k=0;k<=rn;k++){
          const q=polyAt(bag.p,bag.L,rpLen*k/rn);
          rpPts.push([q[0],q[1]]);
        }
      }else{
        rpLen=clamp(dh/.095,20,38);
        const rn=Math.max(6,Math.ceil(rpLen/3));
        for(let k=0;k<=rn;k++)rpPts.push([qEnd.x+vx*(rpLen*k/rn),qEnd.z+vz*(rpLen*k/rn)]);
      }
      rpPts[0]=[qEnd.x,qEnd.z];
      const rSt=[];
      let rx0=1e9,rx1=-1e9,rz0=1e9,rz1=-1e9;
      for(let k=0;k<rpPts.length;k++){
        const f=k/(rpPts.length-1);
        const a=rpPts[Math.max(0,k-1)],b=rpPts[Math.min(rpPts.length-1,k+1)];
        let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
        const x=rpPts[k][0],z=rpPts[k][1],gy=zeminH(x,z)+RO[grp.c]+.03;
        const y=lerp(qEnd.y,gy,sm(0,1,f));
        rSt.push({x,z,y,tx,tz,rx:-tz,rz:tx,s:f*rpLen});
        rx0=Math.min(rx0,x-hb-2);rx1=Math.max(rx1,x+hb+2);rz0=Math.min(rz0,z-hb-2);rz1=Math.max(rz1,z+hb+2);
      }
      const rampa={c:grp.c,w:grp.w,hw,bw,hb,br:grp.br,tot:rpLen,st:rSt,rampa:true,dolgu,x0:rx0,x1:rx1,z0:rz0,z1:rz1};
      ucRampalar.push(rampa);
      OTOYOL.rampalar.push(rampa);
      kGridEkle(rampa);
    }

    // Asıl yol parçalarını _kopru olarak işaretle (makeRoads bunları zemine düz çizmesin, kavsak bunlara ışık koymasın)
    for(const rp of grp.parcalar)rp._kopru=true;
    const kop={c:grp.c,w:grp.w,hw,bw,hb,br:grp.br,tot,st,vadi,ustgecit,dolgu,maxDrop,x0,x1,z0,z1,rampalar:ucRampalar};
    OTOYOL.kopruler.push(kop);
    kGridEkle(kop);
  }

  // Yüksek dolgu seti (br=3) otoyoluna yandan bağlanan kavşak kollarını (Kandıra Kavşağı vb.) yumuşak rampayla otoyol kotuna çıkar
  const dolguList=OTOYOL.kopruler.filter(k=>k.dolgu);
  if(dolguList.length){
    for(const r of YOL.L){
      if(r.br!==0||r.c!==0||r._kopru||r.halka||r.p.length<2)continue;
      const Lr=polyLen(r.p),totR=Lr[Lr.length-1];if(totR<15)continue;
      for(const endIdx of[0,r.p.length-1]){
        const pt=r.p[endIdx];
        let bestY=null,bd=5.5;
        for(const dk of dolguList){
          if(pt[0]<dk.x0-6||pt[0]>dk.x1+6||pt[1]<dk.z0-6||pt[1]>dk.z1+6)continue;
          for(let i=0;i<dk.st.length;i++){
            const d=Math.hypot(pt[0]-dk.st[i].x,pt[1]-dk.st[i].z);
            if(d<bd){bd=d;bestY=dk.st[i].y}
          }
        }
        if(bestY===null)continue;
        const dh=bestY-(zeminH(pt[0],pt[1])+RO[0]);
        if(dh<.6)continue;
        const rpLen=Math.min(Math.max(25,dh/.075),totR-2);
        const pOrd=endIdx===0?r.p:r.p.slice().reverse(),Lo=polyLen(pOrd);
        const rn=Math.max(8,Math.ceil(rpLen/3.5)),rSt=[];
        const hw=r.w*.5,bw=r.w+1.4,hb=bw*.5;
        let rx0=1e9,rx1=-1e9,rz0=1e9,rz1=-1e9;
        for(let k=0;k<=rn;k++){
          const f=k/rn,q=polyAt(pOrd,Lo,rpLen*f);
          const gy=zeminH(q[0],q[1])+RO[0]+.03,y=lerp(bestY,gy,sm(0,1,f));
          rSt.push({x:q[0],z:q[1],y,tx:q[2],tz:q[3],rx:-q[3],rz:q[2],s:f*rpLen});
          rx0=Math.min(rx0,q[0]-hb-2);rx1=Math.max(rx1,q[0]+hb+2);rz0=Math.min(rz0,q[1]-hb-2);rz1=Math.max(rz1,q[1]+hb+2);
        }
        const mr={c:0,w:r.w,hw,bw,hb,br:3,tot:rpLen,st:rSt,rampa:true,dolgu:true,x0:rx0,x1:rx1,z0:rz0,z1:rz1};
        OTOYOL.rampalar.push(mr);
        kGridEkle(mr);
      }
    }
  }

  // W.otoyol ve W.ustgecit verilerini ayıkla
  if(W.otoyol){
    for(const g of W.otoyol.giseler||[])OTOYOL.giseler.push({x:g[0],z:-g[1],aci:g[2]*Math.PI/180,en:g[3],ad:g[4]||'Otoyol Gişeleri'});
    for(const t of W.otoyol.tuneller||[])OTOYOL.tuneller.push({x0:t[0],z0:-t[1],x1:t[2],z1:-t[3],ad:t[4]||'Tünel'});
    for(const tb of W.otoyol.tabelalar||[])OTOYOL.tabelalar.push({x:tb[0],z:-tb[1],aci:tb[2]*Math.PI/180,kod:tb[3],kavsak:tb[4],yon:tb[5]});
  }
  if(W.ustgecit){
    for(const u of W.ustgecit){
      const p=pts(u,1);if(p.length>=2)OTOYOL.ustgecitler.push({ad:u[0]||'',p});
    }
  }
  OTOYOL.hazir=OTOYOL.kopruler.length>0||OTOYOL.ustgecitler.length>0||!!W.otoyol;
};

/* ---------- Çok katmanlı köprü zemin sorgusu (altından ve üstünden geçiş!) ---------- */
OTOYOL.zemin=function(x,z,feet){
  if(!OTOYOL.hazir||!OTOYOL.kGrid.size)return null;
  const l=OTOYOL.kGrid.get(GKEY(x,z,40));if(!l)return null;
  let best=null;
  for(let n=0;n<l.length;n++){
    const ch=l[n];
    if(x<ch.x0||x>ch.x1||z<ch.z0||z>ch.z1)continue;
    const k=ch.k,st=k.st,last=st.length-2;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
      const u=((x-A.x)*dx+(z-A.z)*dz)/l2;
      if((m==0?u<-.04:u<-.08)||(m==last?u>1.04:u>1.08))continue;
      const t=clamp(u,0,1),px=A.x+dx*t,pz=A.z+dz*t;
      const rx=lerp(A.rx,B.rx,t),rz=lerp(A.rz,B.rz,t);
      const lat=Math.abs((x-px)*rx+(z-pz)*rz);
      if(lat>k.hw+.65)continue;
      const ky=lerp(A.y,B.y,t);
      // Çok katmanlı mantık:
      // - feet verilmişse: araç tabliyenin altından (ky - 2.0 m'den aşağıda) geçiyorsa bu tabliyeyi YOKSAY!
      // - araç tabliyenin üstünde/rampasındaysa (feet >= ky - 2.0) en yakın uygun tabliyeyi seç.
      if(feet!==undefined&&feet<ky-2.0)continue;
      if(best===null||(feet!==undefined?Math.abs(ky-feet)<Math.abs(best-feet):ky>best))best=ky;
    }
  }
  return best;
};

OTOYOL.kopruMu=function(x,z){
  if(!OTOYOL.hazir||!OTOYOL.kGrid.size)return false;
  const l=OTOYOL.kGrid.get(GKEY(x,z,40));if(!l)return false;
  for(let n=0;n<l.length;n++){
    const ch=l[n];if(x<ch.x0||x>ch.x1||z<ch.z0||z>ch.z1)continue;
    const k=ch.k,st=k.st;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
      const t=clamp(((x-A.x)*dx+(z-A.z)*dz)/l2,0,1);
      if(Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<k.hb+1.0)return true;
    }
  }
  return false;
};

// Yaklaşım rampası üstünde tesviye sekisi erisin, yolun kalanı sekilenmeye devam etsin
OTOYOL.rampaPay=function(x,z){
  if(!OTOYOL.hazir||!OTOYOL.rampalar.length)return 1;
  const ci=Math.floor(x/40),cj=Math.floor(z/40);let f=1;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const l=OTOYOL.kGrid.get((ci+a)*1000+cj+b);if(!l)continue;
    for(let n=0;n<l.length;n++){
      const ch=l[n],k=ch.k;if(!k.rampa)continue;
      if(x<ch.x0-10||x>ch.x1+10||z<ch.z0-10||z>ch.z1+10)continue;
      const st=k.st;
      for(let m=ch.i0;m<=ch.i1;m++){
        const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
        const t=clamp(((x-A.x)*dx+(z-A.z)*dz)/l2,0,1);
        const d=Math.hypot(x-A.x-dx*t,z-A.z-dz*t);
        if(d<k.hb+10)f=Math.min(f,sm(k.hb,k.hb+10,d));
      }
    }
  }
  return f;
};

// Alt yoldan araç geçiyor mu? (ayakların alt yolun ortasına dikilmemesi için)
function altYolVar(x,z,pay=2.2){
  const l=rGrid.get(GKEY(x,z,40));
  if(l)for(let i=0;i<l.length;i++){
    const s=l[i];if(s.r&&s.r._kopru)continue;
    const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1);
    if(Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)<s[4]+pay)return true;
  }
  if(window.TRAM&&TRAM.yakin&&TRAM.yakin(x,z,pay))return true;
  return false;
}

/* ---------- 2. 3B Kurulum: Viyadükler, Köprüler, Tüneller, Gişeler, O-4 Detayları, Yaya Üstgeçitleri ---------- */
function otoyolAsfaltMat(){
  const m=new THREE.MeshLambertMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  m.onBeforeCompile=s=>{
    FLATN(s);s.uniforms.uSnow=U.snow;s.uniforms.uNoi=U.noi;s.uniforms.uFb=U.fb;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 cls;varying vec2 vC,vU;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=cls.xy;vU=uv;vP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vC,vU;varying vec3 vP;uniform float uSnow;'+NOISE).replace('#include <color_fragment>',`{
      float d=length(vP-cameraPosition),a=abs(vU.x),hw=vC.y,e=hw-a;
      float n=vn(vP.xz*1.7)*.5+vn(vP.xz*.35)*.5,g=mix(vn(vP.xz*9.),.5,smoothstep(20.,90.,d));
      vec3 c=mix(S(.33,.34,.36),S(.45,.45,.46),n)*(.88+g*.22);
      if(vC.x<.5){
        // Otoyol 3 şerit + emniyet şeridi çizgileri (hw >= 5.5 m) veya 2 şerit ana yol
        float l=smoothstep(.11,.06,abs(e-.38));
        if(hw>=5.5){
          float dsh=step(.42,fract(vU.y/15.));
          l=max(l,smoothstep(.10,.05,abs(vU.x-hw+2.2)));// emniyet şeridi çizgisi
          l=max(l,smoothstep(.09,.05,abs(vU.x+1.9))*dsh);
          l=max(l,smoothstep(.09,.05,abs(vU.x-1.6))*dsh);
        }else{
          l=max(l,smoothstep(.10,.06,a)*step(.5,fract(vU.y/12.)));
        }
        c=mix(c,vec3(.86),l*.90);
      }else if(vC.x<2.5){
        float l=smoothstep(.09,.05,a)*step(.5,fract(vU.y/8.));
        c=mix(c,vec3(.78),l*.65);
      }
      c=mix(c,vec3(.72,.77,.85),uSnow*(.32+.35*smoothstep(1.2,.2,e)));
      diffuseColor=vec4(c,1.);
    }`);
  };
  return m;
}

// Çift kollu modern otoyol LED aydınlatma direği (10.5 m)
function lambaDirekGeo(){
  const l=[],G=0x9098a0,K=0x565e66,B=0x2a3036;
  bx(l,.52,.45,.52,0,.22,0,0xa8a69e);// beton kaide
  cy(l,.11,10.2,0,5.2,0,G);
  // iki yana kıvrılan kollar
  for(const s of[-1,1]){
    bx(l,2.4,.08,.08,s*1.2,10.15,0,G,0,0,-s*.16);
    bx(l,.95,.10,.36,s*2.35,10.32,0,B,0,0,-s*.08);// armatür gövdesi
  }
  return merge(l);
}
function lambaIsikGeo(){
  const l=[];
  for(const s of[-1,1])bx(l,.82,.05,.28,s*2.35,10.26,0,0xfff3d0);
  return merge(l);
}

// Yeşil KGM otoyol portal tabelası dokusu
function portalTabelaTex(kod,kavsak,yon){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=320;const g=cv.getContext('2d');
  g.fillStyle='#0c6b37';g.fillRect(0,0,1024,320);
  g.strokeStyle='#ffffff';g.lineWidth=12;g.strokeRect(14,14,996,292);
  // O-4 / O-7 turuncu otoyol kalkanı
  g.fillStyle='#f2a900';g.strokeStyle='#14181c';g.lineWidth=5;
  g.beginPath();g.roundRect(38,38,148,88,14);g.fill();g.stroke();
  g.fillStyle='#14181c';g.font='800 58px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(kod||'O-4',112,85);
  // E80 küçük yeşil kutu
  if((kod||'O-4')=='O-4'){
    g.fillStyle='#148547';g.strokeStyle='#fff';g.lineWidth=4;
    g.beginPath();g.roundRect(202,48,108,68,10);g.fill();g.stroke();
    g.fillStyle='#fff';g.font='800 40px "Barlow Condensed",sans-serif';g.fillText('E80',256,84);
  }
  // Ana başlık ve yön
  g.fillStyle='#ffffff';g.textAlign='left';g.font='800 66px "Barlow Condensed",sans-serif';
  g.fillText((kavsak||'ANADOLU OTOYOLU').slice(0,26),334,86);
  g.font='700 46px "Barlow Condensed",sans-serif';g.fillStyle='#e8f5ec';
  g.fillText((yon||'ANKARA · İSTANBUL').slice(0,36),44,186);
  // 3 şerit aşağı okları
  g.fillStyle='#ffffff';
  for(const ax of[220,512,804]){
    g.fillRect(ax-12,226,24,38);
    g.beginPath();g.moveTo(ax-30,260);g.lineTo(ax+30,260);g.lineTo(ax,294);g.closePath();g.fill();
  }
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;
}

// HGS Gişe üst alınlık tabelası
function giseTabelaTex(ad){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=192;const g=cv.getContext('2d');
  g.fillStyle='#0d6e3a';g.fillRect(0,0,1024,192);
  g.fillStyle='#ffffff';g.fillRect(0,0,1024,14);g.fillRect(0,178,1024,14);
  // HGS mavi/turuncu rozeti
  g.fillStyle='#0077b6';g.beginPath();g.roundRect(34,36,184,120,16);g.fill();
  g.strokeStyle='#fff';g.lineWidth=6;g.stroke();
  g.fillStyle='#ffcf3f';g.font='800 72px "Barlow Condensed",sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('HGS',126,98);
  g.fillStyle='#ffffff';g.textAlign='left';g.font='800 66px "Barlow Condensed",sans-serif';
  g.fillText((ad||'OTOYOL GİŞELERİ').toLocaleUpperCase('tr').slice(0,28),248,98);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;
}

// Tünel portal tabelası
function tunelTabelaTex(ad,boy){
  const cv=document.createElement('canvas');cv.width=768;cv.height=192;const g=cv.getContext('2d');
  g.fillStyle='#0c6b37';g.fillRect(0,0,768,192);
  g.strokeStyle='#ffffff';g.lineWidth=10;g.strokeRect(10,10,748,172);
  g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';
  g.font='800 62px "Barlow Condensed",sans-serif';
  g.fillText((ad||'TÜNEL').toLocaleUpperCase('tr').slice(0,24),384,74);
  g.font='700 40px "Barlow Condensed",sans-serif';g.fillStyle='#ffdf5d';
  g.fillText(Math.round(boy)+' m  ·  FARLARINIZI YAKINIZ',384,138);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;return tx;
}

OTOYOL.kur=function(){
  if(KOY||!OTOYOL.hazir)return;
  const asfB=new Map();// asfalt üst yüzeyler (otoyolAsfaltMat)
  const betB=new Map();// beton tabliye, ayaklar, bariyerler, tüneller, üstgeçitler (vertex-color)
  const isikB=new Map();// tünel tavan ışıkları (emissive basic)
  const lambaL=[];     // otoyol aydınlatma direkleri

  const getAsf=(x,z)=>{
    const k=Math.floor(x/1000)+','+Math.floor(z/1000);let o=asfB.get(k);
    if(!o)asfB.set(k,o={p:[],u:[],c:[],i:[],x:(Math.floor(x/1000)+.5)*1000,z:(Math.floor(z/1000)+.5)*1000});
    return o;
  };

  /* --- A. Tüm yükseltilmiş köprüler, viyadükler ve yaklaşım rampaları --- */
  const tumKop=[...OTOYOL.kopruler,...OTOYOL.rampalar];
  for(const k of tumKop){
    const st=k.st,N=st.length,hw=k.hw,bw=k.bw,hb=k.hb,tK=k.c==0?1.35:.95;
    let curA=null,prevA=0;
    for(let i=0;i<N;i++){
      const q=st[i],oA=getAsf(q.x,q.z);
      const emit=o=>{
        const s=o.p.length/3;
        for(const e of[-hw,0,hw]){
          const x=q.x+q.rx*e,z=q.z+q.rz*e;
          o.p.push(x,q.y,z);o.u.push(e,q.s);o.c.push(k.c,hw,0);
        }
        return s;
      };
      const bag=(o,a,b)=>{for(let j=0;j<2;j++)o.i.push(a+j,a+j+1,b+j,a+j+1,b+j+1,b+j)};
      if(curA&&curA!==oA){const s=emit(curA);bag(curA,prevA,s);prevA=emit(oA)}
      else{const s=emit(oA);if(curA)bag(oA,prevA,s);prevA=s}
      curA=oA;
    }

    // Beton tabliye kutu kesiti, toprak dolgu seti (şev), korkuluklar ve köprü ayakları
    const acikSeg=new Uint8Array(Math.max(1,N-1));
    if(k.dolgu){
      for(let i=0;i<N-1;i++){
        const A=st[i],B=st[i+1],mx=(A.x+B.x)*.5,mz=(A.z+B.z)*.5;
        if(altYolVar(mx,mz,6.5)||dereAt(mx,mz))acikSeg[i]=1;
      }
    }
    for(let i=0;i<N-1;i++){
      const A=st[i],B=st[i+1],mx=(A.x+B.x)*.5,mz=(A.z+B.z)*.5;
      const o=getCh(betB,mx,mz);
      const pt=(q,e,dy)=>[q.x+q.rx*e,q.y+dy,q.z+q.rz*e];
      const dolguParca=k.dolgu&&!acikSeg[i];

      if(dolguParca){
        // Yüksek toprak/çim dolgu seti: üst omuz betonu + iki yana eğimli toprak/çim şev (altı boş değil!)
        const TL0=pt(A,-hb,-.04),TR0=pt(A,hb,-.04),TL1=pt(B,-hb,-.04),TR1=pt(B,hb,-.04);
        quadEkle(o,TL0,TR0,TR1,TL1,0xa3a199,true);
        for(const s of[-1,1]){
          const yukA=Math.max(0.5,A.y-zeminH(A.x,A.z)),yukB=Math.max(0.5,B.y-zeminH(B.x,B.z));
          const toeA=hb+Math.max(1.8,yukA*1.35),toeB=hb+Math.max(1.8,yukB*1.35);
          const ax=A.x+A.rx*s*hb,az=A.z+A.rz*s*hb,bx2=B.x+B.rx*s*hb,bz2=B.z+B.rz*s*hb;
          const tax=A.x+A.rx*s*toeA,taz=A.z+A.rz*s*toeA,tbx=B.x+B.rx*s*toeB,tbz=B.z+B.rz*s*toeB;
          // Yandan geçen paralel bir yol varsa şevi o yola taşırmadan dik istinat duvarına çevir!
          const dar=altYolVar(tax,taz,1.5)||altYolVar(tbx,tbz,1.5);
          const ex0=dar?ax:tax,ez0=dar?az:taz,ex1=dar?bx2:tbx,ez1=dar?bz2:tbz;
          const g0=zeminH(ex0,ez0)-.75,g1=zeminH(ex1,ez1)-.75;
          const t0=[ax,A.y-.04,az],t1=[bx2,B.y-.04,bz2],b0=[ex0,g0,ez0],b1=[ex1,g1,ez1];
          const col=dar?0x8c8a83:((i%3==0)?0x687645:(i%3==1?0x717d4c:0x787654));
          if(s>0)quadEkle(o,b0,b1,t1,t0,col,false);
          else quadEkle(o,b1,b0,t0,t1,col,false);
        }
      }else{
        // Açık köprü/viyadük kutu kiriş tabliyesi
        const TL0=pt(A,-hb,-.04),TR0=pt(A,hb,-.04),BR0=pt(A,hb,-.04-tK),BL0=pt(A,-hb,-.04-tK);
        const TL1=pt(B,-hb,-.04),TR1=pt(B,hb,-.04),BR1=pt(B,hb,-.04-tK),BL1=pt(B,-hb,-.04-tK);
        const BBL0=pt(A,-hb*.78,-.04-tK),BBR0=pt(A,hb*.78,-.04-tK),BBL1=pt(B,-hb*.78,-.04-tK),BBR1=pt(B,hb*.78,-.04-tK);
        quadEkle(o,TL0,TR0,TR1,TL1,0xa7a59e,true);
        quadEkle(o,BBL0,BBL1,BBR1,BBR0,0x6e6e6a,false);
        quadEkle(o,TR0,BBR0,BBR1,TR1,0x8a8984,false);
        quadEkle(o,BBL0,TL0,TL1,BBL1,0x8a8984,false);
        quadEkle(o,BR0,BR1,TR1,TR0,0x94938e,false);
        quadEkle(o,BL0,TL0,TL1,BL1,0x94938e,false);

        // Yaklaşım rampası ise iki yanda zemine inen beton istinat duvarı (alt yoldan geçen yeri asla kapatma!)
        if(k.rampa&&!altYolVar(mx,mz,3.0)){
          for(const s of[-1,1]){
            const e=s*(hb-.08);
            const x0=A.x+A.rx*e,z0=A.z+A.rz*e,x1=B.x+B.rx*e,z1=B.z+B.rz*e;
            if(altYolVar(x0,z0,2.2)||altYolVar(x1,z1,2.2))continue;
            const g0=zeminH(x0,z0)-.45,g1=zeminH(x1,z1)-.45;
            if(A.y-g0>.25||B.y-g1>.25){
              const t0=[x0,A.y-.04,z0],t1=[x1,B.y-.04,z1],b0=[x0,g0,z0],b1=[x1,g1,z1];
              if(s>0)quadEkle(o,b0,b1,t1,t0,0x8d8b84,false);
              else quadEkle(o,b1,b0,t0,t1,0x8d8b84,false);
            }
          }
        }
      }

      // Dolgu seti -> alt geçit köprü geçişinde temiz beton kenar ayak (kanat duvarı)
      if(k.dolgu&&i>0&&acikSeg[i]!==acikSeg[i-1]){
        const q=A,gY=zeminH(q.x,q.z),yuk=q.y-gY;
        if(yuk>1.5&&!altYolVar(q.x,q.z,2.4)){
          kutuEkle(o,1.6,yuk+1.6,bw+.4,q.x,gY-.8+(yuk+1.6)*.5,q.z,0x83827c,0,Math.atan2(-q.tz,q.tx),0);
        }
      }

      // New Jersey beton yan bariyer + kop=1 çarpışma kutusu
      const segL=Math.hypot(B.x-A.x,B.z-A.z);
      if(segL>.2){
        for(const s of[-1,1]){
          const e0=s*(hb-.34),e1=s*(hb-.05);
          const a0=pt(A,e0,-.02),a1=pt(A,e1,-.02),a2=pt(A,e1,.90),a3=pt(A,e0+s*.12,.90);
          const b0=pt(B,e0,-.02),b1=pt(B,e1,-.02),b2=pt(B,e1,.90),b3=pt(B,e0+s*.12,.90);
          quadEkle(o,a3,a2,b2,b3,0xd2d1cc,true);
          if(s>0){quadEkle(o,a0,b0,b3,a3,0xc0bfb9,false);quadEkle(o,b1,a1,a2,b2,0xa2a19c,false)}
          else{quadEkle(o,b0,a0,a3,b3,0xc0bfb9,false);quadEkle(o,a1,b1,b2,a2,0xa2a19c,false)}
          if(i%2==0||i==N-2){
            const j2=Math.min(N-1,i+2),C3=st[j2],dx2=C3.x-A.x,dz2=C3.z-A.z,l2=Math.hypot(dx2,dz2);
            if(l2>.4){
              const cx=(A.x+C3.x)*.5+lerp(A.rx,C3.rx,.5)*s*(hb-.18);
              const cz=(A.z+C3.z)*.5+lerp(A.rz,C3.rz,.5)*s*(hb-.18);
              const box=boxCollider(cx,cz,l2+.25,.36,Math.atan2(-dz2,dx2),Math.min(A.y,C3.y)-.05,1.25);
              box.kop=1;box.bar=1;
            }
          }
        }
      }
    }

    // Köprü ayakları (yalnız gerçek köprü/viyadüklerde; dolgu seti kısımlarında toprak dolgu var, ayak konmaz!)
    if(!k.rampa&&!k.dolgu){
      const aralik=k.vadi?30:24;
      let sonS=-999;
      for(let i=0;i<N;i++){
        const q=st[i],uc=(i==0||i==N-1);
        if(!uc&&q.s-sonS<aralik)continue;
        if(!uc&&k.tot-q.s<12)continue;
        const gY=zeminH(q.x,q.z),yuk=q.y-tK-gY;
        if(yuk<1.5)continue;
        const o=getCh(betB,q.x,q.z),ry=Math.atan2(-q.tz,q.tx);
        const ciftKolon=k.w>=8.5;
        const ofsetler=ciftKolon?[-hw*.62,hw*.62]:[0];
        let kuruldu=false;
        for(const of of ofsetler){
          const px=q.x+q.rx*of,pz=q.z+q.rz*of;
          if(altYolVar(px,pz,2.2))continue;
          const pzH=zeminH(px,pz),pyG=(lakeAt(px,pz)?pzH-3.5:pzH)-1.5;
          const pyU=q.y-tK+.15,ah=pyU-pyG;if(ah<1.4)continue;
          const kW=k.vadi?1.85:1.35,kD=k.vadi?2.2:1.55;
          kutuEkle(o,kD,ah,kW,px,pyG+ah*.5,pz,0x858580,0,ry,0);
          kutuEkle(o,kD+.5,1.1,kW+.5,px,pyG+1.2,pz,0x767570,0,ry,0);
          boxCollider(px,pz,kD,kW,ry,pyG,Math.max(1,ah-1.2));
          kuruldu=true;
        }
        if(kuruldu){
          kutuEkle(o,2.1,1.05,bw-.3,q.x,q.y-tK-.35,q.z,0x979690,0,ry,0);
          sonS=q.s;
        }
      }
      // Köprü başı/sonu mesnet ayakları (alt yoldan uzak ise!)
      for(const idx of[0,N-1]){
        const q=st[idx],gY=zeminH(q.x,q.z),yuk=q.y-gY;
        if(yuk>1.2&&!altYolVar(q.x,q.z,2.5)){
          const o=getCh(betB,q.x,q.z),ry=Math.atan2(-q.tz,q.tx);
          kutuEkle(o,1.8,yuk+2.0,bw+.2,q.x,gY-1.0+(yuk+2.0)*.5,q.z,0x81807a,0,ry,0);
        }
      }
    }
  }

  /* --- B. Anadolu Otoyolu (O-4) & Kuzey Marmara (O-7) Detaylandırması --- */
  const giseYakin=(x,z)=>OTOYOL.giseler.some(g=>Math.hypot(x-g.x,z-g.z)<55);
  if(W.otoyol&&W.otoyol.hat){
    const otoHat=W.otoyol.hat.map(h=>({tip:h[0],serit:h[1],bk:h[2],p:pts(h,3)}));
    // Paralel karşı şerit araması için ızgara
    const oGrid=new Map();
    for(const h of otoHat){
      if(h.tip>2)continue;
      for(let i=1;i<h.p.length;i++){
        const a=h.p[i-1],b=h.p[i],o={a,b,h};
        gPut(oGrid,Math.min(a[0],b[0])-4,Math.max(a[0],b[0])+4,Math.min(a[1],b[1])-4,Math.max(a[1],b[1])+4,o,60);
      }
    }
    const ortaDolu=new Set();
    for(const h of otoHat){
      if(h.tip>2||h.bk<0)continue;// tünellerde ayrı donatı var
      const rs=resamp(h.p,6),P=rs.p,Ls=rs.L,tot=rs.tot;
      let sonLamba=-999,sonKm=-999;
      for(let i=0;i<P.length-1;i++){
        const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.5)continue;
        const tx=dx/l,tz=dz/l,rx=-tz,rz=tx,mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;
        // Karşı yön şeridi bul (6-28 m yanda) -> orta refüj New Jersey beton bariyer + çift kollu otoyol direği
        let es=null,bd=28;
        const cand=oGrid.get(GKEY(mx,mz,60))||[];
        for(const s of cand){
          if(s.h===h)continue;
          const sdx=s.b[0]-s.a[0],sdz=s.b[1]-s.a[1],sl2=sdx*sdx+sdz*sdz||1,sl=Math.sqrt(sl2);
          if((sdx/sl)*tx+(sdz/sl)*tz>-.65)continue;// ters yön olmalı
          const t=clamp(((mx-s.a[0])*sdx+(mz-s.a[1])*sdz)/sl2,0,1);
          const ox=s.a[0]+sdx*t,oz=s.a[1]+sdz*t,lat=(ox-mx)*rx+(oz-mz)*rz,ad=Math.abs(lat);
          if(ad>=7&&ad<bd){bd=ad;es={lat,ox,oz}}
        }
        if(es&&!giseYakin(mx,mz)){
          const refX=mx+rx*(es.lat*.5),refZ=mz+rz*(es.lat*.5);
          const rk=Math.round(refX/8)+','+Math.round(refZ/8);
          if(!ortaDolu.has(rk)){
            ortaDolu.add(rk);
            const ry=Math.atan2(-tz,tx);
            const kyA=OTOYOL.zemin(mx,mz),kyB=OTOYOL.zemin(es.ox,es.oz);
            const yBase=(kyA!==null&&kyB!==null)?(kyA+kyB)*.5:(kyA??kyB??(zeminH(refX,refZ)+RO[0]));
            // Yüksek dolgu setinde iki paralel şerit arasındaki orta refüj boşluğunu çim/toprak dolgu ile birleştir
            if(h.bk===3&&yBase-zeminH(refX,refZ)>1.2&&!altYolVar(refX,refZ,5.0)&&!dereAt(refX,refZ)){
              const o=getCh(betB,refX,refZ),medW=Math.max(1.5,Math.abs(es.lat)-10.5);
              kutuEkle(o,l+.4,.35,medW,refX,yBase-.22,refZ,0x6a7846,0,ry,0);
            }
            // Yüzeyde ve dolgu setinde orta New Jersey beton bariyer
            if((h.bk===0||h.bk===3)&&!roadAt(refX,refZ)){
              const o=getCh(betB,refX,refZ);
              kutuEkle(o,l+.35,.86,.52,refX,yBase+.40,refZ,0xc8c7c1,0,ry,0);
              kutuEkle(o,l+.35,.16,.24,refX,yBase+.88,refZ,0xdcdbd5,0,ry,0);
              if(i%2==0){
                const bx0=boxCollider(refX,refZ,l*1.9,.55,ry,yBase-.2,1.15);
                bx0.bar=1;if(h.bk===3)bx0.kop=1;
              }
            }
            // Her 54 m'de bir çift kollu modern otoyol LED aydınlatma direği (viyadük/dolgu kotuna tam oturur!)
            if(Ls[i]-sonLamba>=54){
              sonLamba=Ls[i];
              lambaL.push({x:refX,y:yBase,z:refZ,r:ry+Math.PI/2,s:[1,1,1]});
            }
          }
        }
        // Dış kenar otoyol acil/bilgi direği (her 2.4 km'de bir O-4 Anadolu Otoyolu levhası)
        if(h.tip===1&&h.bk===0&&Ls[i]-sonKm>=2400&&!giseYakin(mx,mz)){
          sonKm=Ls[i];
          const lx=mx+rx*8.6,lz=mz+rz*8.6;
          if(!altYolVar(lx,lz,1.2)&&!insideB(lx,lz)){
            sign(lx,lz,'O-4 ANADOLU OTOYOLU · E80',Math.atan2(-tx,-tz),{bg:'#0c6b37',h:.92});
          }
        }
      }
    }
  }

  /* --- C. Yeşil KGM Otoyol Portal Yön Tabelaları --- */
  for(const tb of OTOYOL.tabelalar){
    if(giseYakin(tb.x,tb.z))continue;
    const y0=OTOYOL.zemin(tb.x,tb.z)??(zeminH(tb.x,tb.z)+RO[0]);
    const g=new THREE.Group(),l=[];
    const span=15.8,hClear=6.4,G=0x828b92,K=0x5f6870;
    // Sağ ve sol kafes çelik ayakları (otoyolun dışında)
    for(const s of[-1,1]){
      bx(l,.38,hClear+1.6,.38,s*span*.5,(hClear+1.6)*.5-.4,0,G);
      bx(l,.85,.75,.85,s*span*.5,.32,0,0x9e9c95);// beton kaide
    }
    // Üst kafes kiriş
    bx(l,span+.8,.22,.36,0,hClear+.2,0,G);
    bx(l,span+.8,.22,.36,0,hClear+1.25,0,G);
    for(let x=-span*.45;x<=span*.45;x+=2.2)bx(l,.10,1.05,.10,x,hClear+.72,0,K);
    g.add(mesh(l));
    // Yeşil KGM yön tabelası panosu
    const tx=portalTabelaTex(tb.kod,tb.kavsak,tb.yon);
    const pMat=new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide});
    const pano=new THREE.Mesh(new THREE.PlaneGeometry(8.6,2.7),pMat);
    pano.position.set(0,hClear+.95,.24);
    g.add(pano);
    // Tabelayı yolun geliş yönüne baktır
    const dx=Math.cos(tb.aci),dz=-Math.sin(tb.aci);
    g.position.set(tb.x,y0,tb.z);
    g.rotation.y=Math.atan2(-dx,-dz);
    g.matrixAutoUpdate=false;g.updateMatrix();scene.add(g);
    OTOYOL.parca.push({m:g,x:tb.x,z:tb.z,far:1400});
  }

  /* --- D. HGS Otoyol Gişeleri (İzmit Batı, Kandıra, İzmit Doğu, İzmit Kuzey vb.) --- */
  for(const gs of OTOYOL.giseler){
    const y0=OTOYOL.zemin(gs.x,gs.z)??(zeminH(gs.x,gs.z)+RO[0]);
    const g=new THREE.Group(),l=[];
    const en=clamp(gs.en,20,58),der=10.5,hCat=5.6;
    // Geniş modern beyaz/yeşil gişe çatısı (tüm peronların üstünde yüksek sundurma)
    bx(l,en+2,.45,der,0,hCat+.25,0,0xe8ecee);
    bx(l,en+2.2,.68,der+.25,0,hCat+.78,0,0x0d6e3a);// KGM yeşil alınlık
    bx(l,en+2.3,.14,der+.32,0,hCat+1.16,0,0xffcf3f);// sarı şerit
    // Gişe adaları (her 5.6 m'de bir ince ada -> arada 4.4 m rahat araç geçiş şeridi!)
    const nPer=Math.max(3,Math.min(10,Math.floor(en/5.6)));
    const aralik=en/nPer;
    const ry=gs.aci; // gişe genişlik ekseni açı boyunca
    const cs=Math.cos(ry),sn=Math.sin(ry);
    for(let i=0;i<=nPer;i++){
      const lx=-en*.5+i*aralik;
      // Dar beton çarpışma adası (genişlik 1.1 m, boy 8.2 m)
      bx(l,1.12,.92,8.4,lx,.46,0,0xc5c4be);
      bx(l,1.18,.22,1.6,lx,.48,4.5,0xf0b818);// sarı çarpışma tamponu ön
      bx(l,1.18,.22,1.6,lx,.48,-4.5,0xf0b818);// sarı çarpışma tamponu arka
      // Çatı destek kolonu
      bx(l,.38,hCat,.38,lx,hCat*.5,0,0xd6dce0);
      // Küçük cam gişe kabini (sadece kenar ve ara adalarda)
      if(i>0&&i<nPer){
        bx(l,1.02,2.45,2.4,lx,2.10,0,0xeef2f5);
        bx(l,1.06,1.10,2.2,lx,2.45,0,0x2b4558);// cam
      }
      // Yalnızca dar adaya çarpışma kutusu koy (şeritler 100% açık, araba rahatça geçer!)
      const wx=gs.x+lx*cs,wz=gs.z-lx*sn;
      boxCollider(wx,wz,1.15,8.6,ry,y0-.2,3.2);
    }
    // Her geçiş şeridinin üstüne ışıklı HGS yeşil ok levhası
    for(let i=0;i<nPer;i++){
      const lx=-en*.5+(i+.5)*aralik;
      for(const s of[-1,1]){
        bx(l,1.45,.62,.10,lx,hCat-.25,s*(der*.5+.02),0x122638);
        bx(l,.55,.32,.14,lx,hCat-.25,s*(der*.5+.03),0x18e05a);// yeşil açık şerit göstergesi
      }
    }
    g.add(mesh(l));
    // Çatı ön/arka yüzüne HGS + gişe adı tabelası
    const tx=giseTabelaTex(gs.ad);
    const pMat=new THREE.MeshLambertMaterial({map:tx});
    const tw=Math.min(en*.85,18),th=tw*(192/1024);
    for(const s of[-1,1]){
      const tb=new THREE.Mesh(new THREE.PlaneGeometry(tw,th),pMat);
      tb.position.set(0,hCat+.78,s*(der*.5+.18));
      if(s<0)tb.rotation.y=Math.PI;
      g.add(tb);
    }
    g.position.set(gs.x,y0,gs.z);
    g.rotation.y=ry;
    g.matrixAutoUpdate=false;g.updateMatrix();scene.add(g);
    OTOYOL.parca.push({m:g,x:gs.x,z:gs.z,far:1800});
  }

  /* --- E. Otoyol ve Ana Yol Tünelleri (Korutepe, Gültepe, Seka, O-7 Tünelleri) --- */
  const tunAdBul=(x,z)=>{
    let best='TÜNEL',bd=400;
    for(const t of OTOYOL.tuneller){
      const d=Math.min(Math.hypot(x-t.x0,z-t.z0),Math.hypot(x-t.x1,z-t.z1),Math.hypot(x-(t.x0+t.x1)*.5,z-(t.z0+t.z1)*.5));
      if(d<bd){bd=d;best=t.ad}
    }
    return best;
  };
  for(const r of YOL.L){
    if(r.br>=0||r.p.length<2)continue;
    const rs=resamp(r.p,6.5),P=rs.p,Ls=rs.L,tot=rs.tot;
    if(tot<18)continue;
    const hw=r.w*.5+1.35,hWall=3.4,hTop=6.4;
    // Nal kemer kesit profili (7 nokta: sol taban -> duvar -> kemer -> tavan -> sağ)
    const prof=[
      [-hw,-.4],[-hw,hWall],[-hw*.72,hTop-.65],[0,hTop],[hw*.72,hTop-.65],[hw,hWall],[hw,-.4]
    ];
    const icRenk=[0xddddda,0x6e7174,0x585b5f,0x585b5f,0x6e7174,0xddddda];
    const disRenk=0x76756e;
    for(let i=0;i<P.length-1;i++){
      const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.5)continue;
      const tx=dx/l,tz=dz/l,rx=-tz,rz=tx,mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;
      const yA=zeminH(a[0],a[1])+RO[r.c],yB=zeminH(b[0],b[1])+RO[r.c];
      const o=getCh(betB,mx,mz);
      for(let k=0;k<prof.length-1;k++){
        const p0=prof[k],p1=prof[k+1];
        // İç tünel duvarı
        const A0=[a[0]+rx*p0[0],yA+p0[1],a[1]+rz*p0[0]];
        const A1=[a[0]+rx*p1[0],yA+p1[1],a[1]+rz*p1[0]];
        const B0=[b[0]+rx*p0[0],yB+p0[1],b[1]+rz*p0[0]];
        const B1=[b[0]+rx*p1[0],yB+p1[1],b[1]+rz*p1[0]];
        quadEkle(o,A0,B0,B1,A1,icRenk[k],false);
        // Dış beton tüp kabuğu (+0.65 m kalınlık)
        const d0x=Math.sign(p0[0])*.65,d1x=Math.sign(p1[0])*.65;
        const d0y=p0[1]>hWall?.65:0,d1y=p1[1]>hWall?.65:0;
        const OA0=[a[0]+rx*(p0[0]+d0x),yA+p0[1]+d0y,a[1]+rz*(p0[0]+d0x)];
        const OA1=[a[0]+rx*(p1[0]+d1x),yA+p1[1]+d1y,a[1]+rz*(p1[0]+d1x)];
        const OB0=[b[0]+rx*(p0[0]+d0x),yB+p0[1]+d0y,b[1]+rz*(p0[0]+d0x)];
        const OB1=[b[0]+rx*(p1[0]+d1x),yB+p1[1]+d1y,b[1]+rz*(p1[0]+d1x)];
        quadEkle(o,OA1,OB1,OB0,OA0,disRenk,false);
      }
      // Her 20 m'de bir tavan parlak LED aydınlatma şeridi
      if(i%3==1){
        const oi=getCh(isikB,mx,mz);
        const yM=(yA+yB)*.5+hTop-.16;
        const lx0=[a[0]+rx*-.45,yM,a[1]+rz*-.45],lx1=[a[0]+rx*.45,yM,a[1]+rz*.45];
        const rx0=[b[0]+rx*-.45,yM,b[1]+rz*-.45],rx1=[b[0]+rx*.45,yM,b[1]+rz*.45];
        quadEkle(oi,lx0,rx0,rx1,lx1,0xfff3cf,false);
      }
      // Tünel yan duvar çarpışma kutuları
      if(i%2==0){
        const ry=Math.atan2(-tz,tx);
        for(const s of[-1,1]){
          const wx=mx+rx*s*(hw+.25),wz=mz+rz*s*(hw+.25);
          const bx0=boxCollider(wx,wz,l*2.05,.55,ry,(yA+yB)*.5-.2,hWall);
          bx0.bar=1;
        }
      }
    }
    // Giriş & Çıkış beton portalları + yeşil/sarı tünel adı tabelası
    const adT=tunAdBul(P[0][0],P[0][1]);
    const txT=tunelTabelaTex(adT,tot),matT=new THREE.MeshLambertMaterial({map:txT});
    for(const[idx,dir]of[[0,1],[P.length-1,-1]]){
      const q=P[idx],qn=P[idx+dir];
      const dx=qn[0]-q[0],dz=qn[1]-q[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
      const y0=zeminH(q[0],q[1])+RO[r.c],g=new THREE.Group(),pl=[];
      // Portal alın duvarı (üst kiriş + iki yan beton kanat)
      bx(pl,hw*2+3.6,2.6,1.2,0,hTop+1.1,0,0x92918b);
      for(const s of[-1,1]){
        bx(pl,1.9,hTop+2.4,1.3,s*(hw+1.05),(hTop+2.4)*.5-.4,0,0x84837d);
        bx(pl,.45,3.2,.18,s*(hw+.15),1.6,-.66,0xf2c21a);// sarı-siyah kenar işareti
      }
      g.add(mesh(pl));
      const tb=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(hw*1.7,7.6),1.9),matT);
      tb.position.set(0,hTop+1.1,-.66);tb.rotation.y=Math.PI;
      g.add(tb);
      g.position.set(q[0],y0,q[1]);
      g.rotation.y=Math.atan2(ux,uz);
      g.matrixAutoUpdate=false;g.updateMatrix();scene.add(g);
      OTOYOL.parca.push({m:g,x:q[0],z:q[1],far:1500});
    }
  }

  /* --- F. Yaya Üstgeçitleri (Turgut Özal, Kara Fatma, Şirintepe, Cumhuriyet, Yeniköy vb. tümü) --- */
  for(const ug of OTOYOL.ustgecitler){
    const Lraw=polyLen(ug.p),tot=Lraw[Lraw.length-1];
    if(tot<8)continue;
    const rs=resamp(ug.p,4.0),P=rs.p,N=P.length;
    // Altından geçen yol/zemin en yüksek kotunu bul -> +5.5 m gabari
    let maxG=-1e9;
    for(const q of P)maxG=Math.max(maxG,zeminH(q[0],q[1]));
    const yDeck=maxG+5.55,hw=1.55,tD=.55,hKork=1.22;
    for(let i=0;i<N-1;i++){
      const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.2)continue;
      const tx=dx/l,tz=dz/l,rx=-tz,rz=tx,mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;
      const o=getCh(betB,mx,mz);
      const pt=(q,e,y)=>[q[0]+rx*e,y,q[1]+rz*e];
      // Yürüyüş tabliyesi (açık beton + koyu alt kiriş)
      quadEkle(o,pt(a,-hw,yDeck),pt(a,hw,yDeck),pt(b,hw,yDeck),pt(b,-hw,yDeck),0xd4d6d8,true);
      quadEkle(o,pt(a,-hw,yDeck-tD),pt(b,-hw,yDeck-tD),pt(b,hw,yDeck-tD),pt(a,hw,yDeck-tD),0x6f757a,false);
      quadEkle(o,pt(a,hw,yDeck-tD),pt(b,hw,yDeck-tD),pt(b,hw,yDeck),pt(a,hw,yDeck),0x2d6999,false);// mavi/turkuaz yan kuşak
      quadEkle(o,pt(b,-hw,yDeck-tD),pt(a,-hw,yDeck-tD),pt(a,-hw,yDeck),pt(b,-hw,yDeck),0x2d6999,false);
      // İki yanda çelik korkuluk + üst tırabzan
      const ry=Math.atan2(-tz,tx);
      for(const s of[-1,1]){
        const kx=mx+rx*s*(hw-.08),kz=mz+rz*s*(hw-.08);
        kutuEkle(o,l+.05,.09,.08,kx,yDeck+hKork,kz,0xbec6cc,0,ry,0);
        kutuEkle(o,l+.05,.06,.06,kx,yDeck+hKork*.55,kz,0x8c969e,0,ry,0);
        kutuEkle(o,.08,hKork,.08,a[0]+rx*s*(hw-.08),yDeck+hKork*.5,a[1]+rz*s*(hw-.08),0x6e7880,0,ry,0);
      }
      // Uzun/isimli üstgeçitlerde modern çelik kemer üst kaburgalar
      if((tot>=26||ug.ad)&&i%2==0){
        kutuEkle(o,.12,2.75,.12,a[0]-rx*hw,yDeck+1.4,a[1]-rz*hw,0xd8e0e6,0,ry,0);
        kutuEkle(o,.12,2.75,.12,a[0]+rx*hw,yDeck+1.4,a[1]+rz*hw,0xd8e0e6,0,ry,0);
        kutuEkle(o,.14,.14,hw*2+.2,a[0],yDeck+2.75,a[1],0xd8e0e6,0,ry,0);
      }
    }
    // İki uçta beton destek ayakları ve zemine inen merdiven kolları
    for(const[idx,sgn]of[[0,-1],[N-1,1]]){
      const q=P[idx],qn=P[idx-sgn];
      const dx=q[0]-qn[0],dz=q[1]-qn[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
      const gY=zeminH(q[0],q[1]),ah=yDeck-tD-gY+1.0;
      const o=getCh(betB,q[0],q[1]),ry=Math.atan2(-uz,ux);
      if(ah>1.2&&!altYolVar(q[0],q[1],1.2)){
        kutuEkle(o,.75,ah,.75,q[0],gY-1.0+ah*.5,q[1],0x8b9094,0,ry,0);
      }
      // Zemine inen eğimli merdiven gövdesi (8.5 m uzanır)
      const mBoy=Math.max(6.5,Math.min(11,ah*1.55));
      const ex=q[0]+ux*mBoy,ez=q[1]+uz*mBoy,ey=zeminH(ex,ez);
      if(!altYolVar(ex,ez,1.0)){
        const mdx=ex-q[0],mdz=ez-q[1],ml=Math.hypot(mdx,mdz),mHip=Math.hypot(ml,yDeck-ey);
        const pitch=Math.atan2(yDeck-ey,ml);
        kutuEkle(o,mHip,.42,1.9,(q[0]+ex)*.5,(yDeck+ey)*.5-.2,(q[1]+ez)*.5,0xb8bcc0,0,ry,-pitch);
      }
    }
    // İsimli yaya üstgeçidi tabelası (Turgut Özal, Fatma Seher Kara Fatma, Şirintepe, Cumhuriyet vb.)
    if(ug.ad){
      const mid=P[N>>1],mn=P[Math.min(N-1,(N>>1)+1)];
      const dx=mn[0]-mid[0],dz=mn[1]-mid[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,rx=-uz,rz=ux;
      const L=label(ug.ad.toLocaleUpperCase('tr'),'#fff','#1c4f8f');
      const tw=Math.min(tot*.65,Math.max(4.5,.85*L.r)),th=.85;
      const tm=new THREE.MeshLambertMaterial({map:L.t,side:THREE.DoubleSide});
      for(const s of[-1,1]){
        const tb=new THREE.Mesh(new THREE.PlaneGeometry(tw,th),tm);
        tb.position.set(mid[0]+rx*s*(hw+.14),yDeck+.45,mid[1]+rz*s*(hw+.14));
        tb.rotation.y=Math.atan2(-uz,ux)+(s<0?Math.PI:0);
        tb.matrixAutoUpdate=false;tb.updateMatrix();scene.add(tb);
        OTOYOL.parca.push({m:tb,x:mid[0],z:mid[1],far:900});
      }
    }
  }

  /* --- Sahneye yükle (1 km parçalı görünürlük) --- */
  const aMat=otoyolAsfaltMat();
  for(const o of asfB.values()){
    if(!o.p.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.p.map((_,i)=>i%3==1?1:0),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));
    g.setAttribute('cls',new THREE.Float32BufferAttribute(o.c,3));
    g.setIndex(o.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,aMat);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);
    cells.push({yol:1,I:m,x:o.x,z:o.z,min:0,far:3800});
  }
  const bMat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.35);
  for(const o of betB.values()){
    if(!o.p.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
    g.setIndex(o.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,bMat);m.castShadow=true;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);
    cells.push({yol:1,I:m,x:o.x,z:o.z,min:0,far:2600});
  }
  const iMat=new THREE.MeshBasicMaterial({vertexColors:true});
  for(const o of isikB.values()){
    if(!o.p.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
    g.setIndex(o.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,iMat);m.matrixAutoUpdate=false;scene.add(m);
    cells.push({yol:1,I:m,x:o.x,z:o.z,min:0,far:1200});
  }
  if(lambaL.length){
    inst(lambaDirekGeo(),vMat,lambaL,{cell:1000,far:950});
    const lm=OTOYOL.lambaMat=new THREE.MeshBasicMaterial({color:0xfff1c4});
    inst(lambaIsikGeo(),lm,lambaL,{cell:1000,far:950});
    let sonGece=-1;
    OTOYOL.tick=()=>{const g=U.night.value>.25?1:0;if(g!==sonGece){sonGece=g;if(OTOYOL.lambaMat)OTOYOL.lambaMat.color.setHex(g?0xffe8a8:0x9aa4ac)}};
    anim.push(OTOYOL.tick);
  }

  // Büyük haritada O-4 / O-7 otoyol vurgusu, tüneller ve HGS gişe rozetleri (ekran dışı hatları atla)
  if(W.otoyol){
    const o4Hat=(W.otoyol.hat||[]).filter(h=>h[0]<=2).map(h=>{
      const p=pts(h,3);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
      for(let i=0;i<p.length;i++){const q=p[i];if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]}
      return{tip:h[0],bk:h[2],p,x0,x1,z0,z1};
    });
    HEK.push((g,X,Y,s,w,h)=>{
      g.lineWidth=Math.max(2.6,s*6.0);g.lineCap='round';g.lineJoin='round';
      for(let i=0;i<o4Hat.length;i++){
        const r=o4Hat[i];if(X(r.x1)<-20||X(r.x0)>w+20||Y(r.z1)<-20||Y(r.z0)>h+20)continue;
        g.strokeStyle=r.tip==1?'#158a47':'#1d7874';
        if(r.bk<0)g.setLineDash([7,5]);else g.setLineDash([]);
        const p=r.p;g.beginPath();g.moveTo(X(p[0][0]),Y(p[0][1]));for(let j=1;j<p.length;j++)g.lineTo(X(p[j][0]),Y(p[j][1]));g.stroke();
      }
      g.setLineDash([]);
      if(s>.032){
        for(let i=0;i<OTOYOL.giseler.length;i++){
          const gs=OTOYOL.giseler[i],px=X(gs.x),py=Y(gs.z);if(px<-20||py<-20||px>w+20||py>h+20)continue;
          g.fillStyle='#0d6e3a';g.strokeStyle='#ffcf3f';g.lineWidth=2;
          g.beginPath();g.roundRect(px-14,py-8,28,16,4);g.fill();g.stroke();
          g.fillStyle='#fff';g.font='800 10px "Barlow Condensed"';g.textAlign='center';g.fillText('HGS',px,py+3.5);
        }
      }
    });
  }
  // Portal tabelaları ve gişelerin uzaklık görünürlüğü
  if(OTOYOL.parca.length){
    for(const o of OTOYOL.parca)cells.push({yol:1,I:o.m,x:o.x,z:o.z,min:0,far:o.far||1500});
  }
};
})();
