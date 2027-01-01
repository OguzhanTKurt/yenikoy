// Anadolu Otoyolu (O-4), Kuzey Marmara (O-7), köprüler, viyadükler, tüneller, gişeler ve yaya üstgeçitleri.
'use strict';
var OTOYOL=window.OTOYOL={
  hazir:false,
  kopruler:[],   // yükseltilmiş karayolu köprüleri, viyadükler ve üstgeçitler
  rampalar:[],   // köprü yaklaşım rampaları
  kGrid:new Map(),
  tunelL:[],     // gerçek dağ tünelleri
  tGrid:new Map(),
  agizlar:[],    // tünel ağızları (arazi kesimi için)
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
const tGridEkle=t=>{
  const st=t.st,hw=t.hw+2.5,last=st.length-2;
  for(let i0=0;i0<=last;i0+=8){
    const i1=Math.min(last,i0+7);
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let m=i0;m<=i1+1;m++){
      const q=st[m];
      if(q.x-hw<x0)x0=q.x-hw;if(q.x+hw>x1)x1=q.x+hw;
      if(q.z-hw<z0)z0=q.z-hw;if(q.z+hw>z1)z1=q.z+hw;
    }
    gPut(OTOYOL.tGrid,x0,x1,z0,z1,{t,i0,i1,x0,x1,z0,z1},40);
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
/* ---------- Dik araziyi izleyen otoyol kesimleri gerçekte viyadük: br=1 sayılır, yol kesim sınırlarından bölünür ----------
   Kiriş: arazinin altına inmeyen, en çok %6,5 eğimli en alçak çizgi (bütün otoyol ağı boyunca, çatallardan da geçer).
   Dönen işlev bir noktadaki kiriş yüksekliğini verir (köprü boy kesiti uçlarını buna oturtur) */
function dikViyaduk(){
  const L=YOL.L.filter(r=>r.br===0&&r.c===0&&!r.halka&&!r._kopru&&r.p.length>=2);
  const N=[],uc=new Map(),izgara=new Map(),gk=(x,z)=>Math.floor(x/8)*100000+Math.floor(z/8),yollar=[];
  const dugum=(x,z)=>{const n={x,z,g:zeminH(x,z),E:0,k:[],ic:0};n.E=n.g;N.push(n);const k=gk(x,z);(izgara.get(k)||izgara.set(k,[]).get(k)).push(n);return n};
  const ucDugum=q=>{const k=Math.round(q[0])+','+Math.round(q[1]);let n=uc.get(k);if(!n)uc.set(k,n=dugum(q[0],q[1]));return n};
  for(const r of L){
    const l=polyLen(r.p),len=l[l.length-1];if(len<1)continue;
    const n=Math.max(1,Math.ceil(len/6)),ad=len/n,d=[ucDugum(r.p[0])];
    for(let i=1;i<n;i++){const q=polyAt(r.p,l,i*ad);d.push(dugum(q[0],q[1]))}
    d.push(ucDugum(r.p[r.p.length-1]));
    for(let i=1;i<=n;i++){d[i-1].k.push([d[i],ad]);d[i].k.push([d[i-1],ad])}
    yollar.push({r,l,len,n,ad,d});
  }
  // yan yana giden iki yön aynı kotta yükselsin
  for(const a of N)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const b of izgara.get(gk(a.x+i*8,a.z+j*8))||[]){
    if(b!==a&&(a.x-b.x)**2+(a.z-b.z)**2<100&&Math.abs(a.g-b.g)<6&&!a.k.some(e=>e[0]===b))a.k.push([b,0]),b.k.push([a,0]);
  }
  const sira=N.slice().sort((a,b)=>b.g-a.g);
  for(let i=0;i<sira.length;i++){const a=sira[i];for(const[b,d]of a.k){const v=a.E-.065*d;if(v>b.E+.02){b.E=v;sira.push(b)}}}
  const hav=n=>n.E-n.g>.4,is=[];
  // yalnız tünel ağzına bağlanan dik kesim viyadük olur; 35 m'den yüksek ayak isteyen yamaç da arazide kalır
  const agizda=n=>OTOYOL.agizlar.some(a=>(a.x-n.x)**2+(a.z-n.z)**2<3600);
  const gor=new Set();
  for(const n0 of N){
    if(gor.has(n0)||!hav(n0))continue;
    const ob=[n0];gor.add(n0);let en=0,ag=false;
    for(let i=0;i<ob.length;i++){const a=ob[i];en=Math.max(en,a.E-a.g);ag=ag||agizda(a);for(const[b]of a.k)if(!gor.has(b)&&hav(b)){gor.add(b);ob.push(b)}}
    if(en>35||!ag)for(const a of ob){a.E=a.g;a.kaba=1}
  }
  for(const y of yollar){
    const W4=Math.min(y.n,Math.max(1,Math.round(24/y.ad)));if(W4*y.ad<12)continue;
    for(let i=0;i+W4<=y.n;i++){
      if(Math.abs(y.d[i+W4].g-y.d[i].g)<=.09*W4*y.ad)continue;
      if(y.d.slice(i,i+W4+1).some(n=>n.kaba))continue;
      for(let k=i;k<=i+W4;k++)if(!y.d[k].ic){y.d[k].ic=1;is.push(y.d[k])}
    }
  }
  for(let i=0;i<is.length;i++)for(const[b]of is[i].k)if(!b.ic&&hav(b)){b.ic=1;is.push(b)}
  // iki yana 30 m pay
  let on=is;
  for(let h=0;h<5;h++){const yeniOn=[];for(const a of on)for(const[b]of a.k)if(!b.ic&&!b.kaba){b.ic=1;yeniOn.push(b)}on=yeniOn}
  const yeni=new Map();
  for(const{r,l,len,n,ad,d}of yollar){
    const ara=[];
    for(let i=0;i<=n;i++){
      if(!d[i].ic)continue;
      let j=i;while(j<n&&d[j+1].ic)j++;
      const a=i*ad,b=j*ad,son=ara[ara.length-1];
      if(son&&a-son[1]<80)son[1]=b;else ara.push([a,b]);
      i=j;
    }
    const kes=ara.map(([a,b])=>[a<8?0:a,b>len-8?len:b]).filter(([a,b])=>b-a>4);
    if(!kes.length)continue;
    const parca=(a,b,br)=>{
      if(b-a<.5)return null;
      const q=polyAt(r.p,l,a),e=polyAt(r.p,l,b),pp=[[q[0],q[1]]];
      for(let i=0;i<r.p.length;i++)if(l[i]>a+.5&&l[i]<b-.5)pp.push(r.p[i]);
      pp.push([e[0],e[1]]);
      if(a<=0)pp[0]=r.p[0];if(b>=len)pp[pp.length-1]=r.p[r.p.length-1];
      return br?{...r,p:pp,br:1,_dik:true}:{...r,p:pp};
    };
    const out=[];let s=0;
    for(const[a,b]of kes){out.push(parca(s,a,0),parca(a,b,1));s=b}
    out.push(parca(s,len,0));
    yeni.set(r,out.filter(Boolean));
  }
  if(yeni.size)YOL.L=YOL.L.flatMap(r=>yeni.get(r)||[r]);
  return(x,z)=>{
    let en=null,bd=36;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const n of izgara.get(gk(x+a*8,z+b*8))||[]){const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;en=n}}
    return en?en.E:null;
  };
}

// gece lambaları: ayrı işlevde durur, kurulum dizilerini tutmaz
function lambaTik(){let sonGece=-1;return()=>{const g=U.night.value>.25?1:0;if(g!==sonGece){sonGece=g;if(OTOYOL.lambaMat)OTOYOL.lambaMat.color.setHex(g?0xffe8a8:0x9aa4ac)}}}
OTOYOL.hazirla=function(){
  OTOYOL.kopruler=[];OTOYOL.rampalar=[];OTOYOL.kGrid.clear();
  OTOYOL.tunelL=[];OTOYOL.tGrid.clear();OTOYOL.agizlar=[];OTOYOL.yerUc=[];
  OTOYOL.tuneller=[];OTOYOL.giseler=[];OTOYOL.tabelalar=[];OTOYOL.ustgecitler=[];OTOYOL.parca=[];
  OTOYOL.hazir=false;OTOYOL.tick=null;
  if(KOY||!YOL||!YOL.L||!YOL.L.length)return;

  // 1. br<0 yolları ucu ucuna grupla ve gerçek dağ tüneli / düz yol olarak sınıfla
  const tunRaw=[];
  for(const r of YOL.L){
    if(r.br<0){
      if(r.p.length>=2)tunRaw.push(r);
      else r.br=0;
    }
  }
  if(tunRaw.length){
    const tUc=new Map(),tKey=(x,z)=>Math.floor(x/2)*100000+Math.floor(z/2);
    for(const r of tunRaw){
      for(const q of[r.p[0],r.p[r.p.length-1]]){const k=tKey(q[0],q[1]);(tUc.get(k)||tUc.set(k,[]).get(k)).push(r)}
    }
    const ucV=(arr,sonMu)=>{
      const n=arr.length;
      if(sonMu){const a=arr[n-1];for(let i=n-2;i>=0;i--){const dx=a[0]-arr[i][0],dz=a[1]-arr[i][1],l=Math.hypot(dx,dz);if(l>.05)return[dx/l,dz/l]}}
      else{const a=arr[0];for(let i=1;i<n;i++){const dx=a[0]-arr[i][0],dz=a[1]-arr[i][1],l=Math.hypot(dx,dz);if(l>.05)return[dx/l,dz/l]}}
      return[1,0];
    };
    const tUsed=new Set();
    for(const r0 of tunRaw){
      if(tUsed.has(r0))continue;
      tUsed.add(r0);let p=r0.p.slice(),parcalar=[r0];
      for(const dir of[1,-1]){
        let dev=true;
        while(dev){
          dev=false;
          const son=dir>0?p[p.length-1]:p[0];
          const[vx,vz]=ucV(p,dir>0);
          const ci=Math.floor(son[0]/2),cj=Math.floor(son[1]/2);
          let iyi=null,bestD=.2;
          for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
            const aday=tUc.get((ci+a)*100000+(cj+b));if(!aday)continue;
            for(const n of aday){
              if(tUsed.has(n))continue;
              const d0=Math.hypot(n.p[0][0]-son[0],n.p[0][1]-son[1]);
              const d1=Math.hypot(n.p[n.p.length-1][0]-son[0],n.p[n.p.length-1][1]-son[1]);
              if(d0>1.0&&d1>1.0)continue;
              const ters=d1<d0,[ox,oz]=ucV(n.p,ters);
              const dot=vx*(-ox)+vz*(-oz);
              if(dot>bestD){bestD=dot;iyi={n,ters}}
            }
          }
          if(iyi){
            tUsed.add(iyi.n);parcalar.push(iyi.n);
            const rev=dir>0?iyi.ters:!iyi.ters;
            const ek=rev?iyi.n.p.slice().reverse():iyi.n.p.slice();
            p=dir>0?p.concat(ek.slice(1)):ek.slice(1).reverse().concat(p);   // başa eklerken parça ters çevrilir: uzak ucu öne
            dev=true;
          }
        }
      }
      const Lraw=polyLen(p),totRaw=Lraw[Lraw.length-1];
      let h0=zeminH(p[0][0],p[0][1]),h1=zeminH(p[p.length-1][0],p[p.length-1][1]);
      let gercek=totRaw>250;
      if(gercek){
        for(let s=60;s<=totRaw-60;s+=4){
          const q=polyAt(p,Lraw,s),ortu=zeminH(q[0],q[1])-lerp(h0,h1,s/totRaw);
          if(ortu<=6){gercek=false;break}
        }
        if(gercek){
          const q=polyAt(p,Lraw,totRaw-60);
          if(zeminH(q[0],q[1])-lerp(h0,h1,(totRaw-60)/totRaw)<=6)gercek=false;
        }
      }
      if(!gercek){
        for(const r of parcalar)r.br=0;
        continue;
      }
      const c=Math.min(...parcalar.map(x=>x.c)),w=Math.max(...parcalar.map(x=>x.w));
      const rw=w*.5,hw=rw+1.35,ro=RO[c];
      const rs=resamp(p,6),P=rs.p,Ls=rs.L,tot=rs.tot,N=P.length;
      const st=[];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
      for(let i=0;i<N;i++){
        const a=P[Math.max(0,i-1)],b=P[Math.min(N-1,i+1)];
        let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
        const x=P[i][0],z=P[i][1],s=Ls[i],y=lerp(h0,h1,s/(tot||1))+ro;
        st.push({x,z,y,s,tx,tz,rx:-tz,rz:tx});
        if(x-hw-2<x0)x0=x-hw-2;if(x+hw+2>x1)x1=x+hw+2;
        if(z-hw-2<z0)z0=z-hw-2;if(z+hw+2>z1)z1=z+hw+2;
      }
      const agizOlc=(bas)=>{
        const lim=Math.min(120,totRaw*.5);let res=lim;
        for(let d=0;d<=lim;d+=2){
          const s=bas?d:totRaw-d,q=polyAt(p,Lraw,s),rx=-q[3],rz=q[2],yl=lerp(h0,h1,s/totRaw);
          const cov=Math.min(zeminH(q[0],q[1]),zeminH(q[0]+rx*hw,q[1]+rz*hw),zeminH(q[0]-rx*hw,q[1]-rz*hw))-yl;
          if(cov>7.3){res=Math.max(8,d);break}
        }
        return res;
      };
      const a0=agizOlc(true),a1=agizOlc(false);
      const t={st,hw,rw,c,tot,a0,a1,x0,x1,z0,z1};
      // ağız kotları sonradan yükselirse boru ve ağız boyları yeni doğruya oturur
      t.kotla=(y0,y1)=>{
        h0=y0-ro;h1=y1-ro;
        for(const q of st)q.y=lerp(y0,y1,q.s/(tot||1));
        t.a0=agizOlc(true);t.a1=agizOlc(false);
      };
      OTOYOL.tunelL.push(t);
      tGridEkle(t);
      for(const r of parcalar){r._kopru=true;r._tunel=t}
      const q0=st[0],q1=st[1],qn=st[N-1],qp=st[N-2];
      const d0x=q1.x-q0.x,d0z=q1.z-q0.z,l0=Math.hypot(d0x,d0z)||1;
      const d1x=qp.x-qn.x,d1z=qp.z-qn.z,l1=Math.hypot(d1x,d1z)||1;
      const eg=(qn.y-q0.y)/(tot||1);
      OTOYOL.agizlar.push(
        {x:q0.x,z:q0.z,tx:d0x/l0,tz:d0z/l0,hw:hw+.6,boy:Math.min(120,tot*.5),y0:q0.y,egim:eg,t},
        {x:qn.x,z:qn.z,tx:d1x/l1,tz:d1z/l1,hw:hw+.6,boy:Math.min(120,tot*.5),y0:qn.y,egim:-eg,t}
      );
    }
  }

  const kiris=dikViyaduk();
  // ağız, bağlandığı viyadükten alçakta kalmasın; tünel eğimi %6'yı geçecekse yükselen uç orada durur
  for(const t of OTOYOL.tunelL){
    const uc=[t.st[0],t.st[t.st.length-1]];
    const[y0,y1]=uc.map(q=>{const e=kiris(q.x,q.z);return e===null?q.y:Math.max(q.y,e+RO[t.c])});
    const sin=.06*t.tot,n0=Math.max(uc[0].y,Math.min(y0,y1+sin)),n1=Math.max(uc[1].y,Math.min(y1,y0+sin));
    if(n0===uc[0].y&&n1===uc[1].y)continue;
    t.kotla(n0,n1);
    for(const a of OTOYOL.agizlar){
      if(a.t!==t)continue;
      const bas=Math.hypot(a.x-uc[0].x,a.z-uc[0].z)<1;
      a.y0=bas?n0:n1;a.egim=(bas?n1-n0:n0-n1)/(t.tot||1);
    }
  }
  for(const t of OTOYOL.tunelL)delete t.kotla;// tuttuğu kurulum dizileri bellekte kalmasın

  const brRaw=YOL.L.filter(r=>r.br>0&&r.c<=4&&r.p.length>=2);
  if(!brRaw.length&&!OTOYOL.tunelL.length&&!W.otoyol&&!(W.ustgecit&&W.ustgecit.length))return;

  // Zemin yolları ve dere çizgileri için hızlı uzamsal ızgara (hangi köprünün neyin üstünden geçtiğini bul)
  const gRoad=new Map(),gWat=new Map();
  if(brRaw.length){
    for(const r of YOL.L){
      if(r.br>0||r.br<0||r._kopru||r.c>4)continue;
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
          p=dir>0?p.concat(ek.slice(1)):ek.slice(1).reverse().concat(p);   // başa eklerken parça ters çevrilir: uzak ucu öne
          dev=true;
        }
      }
    }
    const dolgu=parcalar.some(x=>x.br===3);
    const brEff=parcalar.some(x=>x.br===2)?2:(dolgu?3:1);
    gruplar.push({r0,parcalar,p,c:r0.c,w:Math.max(...parcalar.map(x=>x.w)),br:brEff,dolgu});
  }

  // Zemin yollarının uç bağlantı haritası (yaklaşım rampasını birden fazla parçaya uzatmak için)
  const gEnd=new Map(),geKey=(x,z)=>Math.round(x/3)*100000+Math.round(z/3);
  if(gruplar.length)for(const r of YOL.L){
    if(r.br!==0||r.c>4||r.halka||r.p.length<2)continue;
    for(const q of[r.p[0],r.p[r.p.length-1]]){const k=geKey(q[0],q[1]);(gEnd.get(k)||gEnd.set(k,[]).get(k)).push(r)}
  }
  const gobIcinde=(x,z)=>{for(let i=0;i<GOB.length;i++){const g=GOB[i],rr=g.R+g.w*.5+2.5;if((x-g.x)**2+(z-g.z)**2<rr*rr)return true}return false};
  const rampaYolBul=(pt,vx,vz,rC,maxLen=180,ilkR=null)=>{
    // pt noktasından (vx,vz) dışa doğru bağlı zemin yollarını zincirleyerek izle
    const out=[[pt[0],pt[1]]],vis=new Set();
    if(ilkR)vis.add(ilkR);
    let cur=[pt[0],pt[1]],cvx=vx,cvz=vz,tot=0;
    for(let adim=0;adim<24&&tot<maxLen;adim++){
      const cx=Math.round(cur[0]/3),cz=Math.round(cur[1]/3),esik=adim?3.5:5.5,esik2=esik*esik;
      let iyi=null,best=adim?.50:.55;
      for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
        const l=gEnd.get((cx+dx)*100000+(cz+dz));if(!l)continue;
        for(let m=0;m<l.length;m++){
          const r=l[m];if(vis.has(r)||Math.abs(r.c-rC)>1)continue;
          const p0=r.p[0],p1=r.p[r.p.length-1];
          const d0=(p0[0]-cur[0])**2+(p0[1]-cur[1])**2,d1=(p1[0]-cur[0])**2+(p1[1]-cur[1])**2;
          if(d0>esik2&&d1>esik2)continue;
          const ters=d1<d0,a=ters?p1:p0,b=ters?r.p[r.p.length-2]:r.p[1];
          const tx=b[0]-a[0],tz=b[1]-a[1],tl=Math.hypot(tx,tz)||1;
          const dot=(tx/tl)*cvx+(tz/tl)*cvz+(r.c===rC?.06:0);
          if(dot>best){best=dot;iyi={r,ters}}
        }
      }
      if(!iyi)break;
      vis.add(iyi.r);
      const p=iyi.ters?iyi.r.p.slice().reverse():iyi.r.p;
      let dur=false;
      for(let i=1;i<p.length;i++){
        const q=p[i];
        if(gobIcinde(q[0],q[1])){dur=true;break}
        const dx=q[0]-cur[0],dz=q[1]-cur[1],dl=Math.hypot(dx,dz);
        if(dl<.1)continue;
        if(tot+dl>=maxLen){
          const f=(maxLen-tot)/dl;
          out.push([cur[0]+dx*f,cur[1]+dz*f]);
          tot=maxLen;dur=true;break;
        }
        out.push([q[0],q[1]]);tot+=dl;cvx=dx/dl;cvz=dz/dl;cur=q;
      }
      if(dur)break;
    }
    if(tot<8)return null;
    const L=polyLen(out);
    return{p:out,L,tot:L[L.length-1],yol:vis};
  };

  // Boy kesitini yumuşat: en çok %7 eğim, kırılmalarda en az 25 m düşey kurp, uçlar zemine oturur, gabari korunur
  const boxAvg=(src,dst,h,s0,s1)=>{
    const M=src.length,w=2*h+1;
    const at=k=>k<0?src[0]+k*s0:(k>=M?src[M-1]+(k-M+1)*s1:src[k]);
    let sum=0;for(let k=-h;k<=h;k++)sum+=at(k);
    dst[0]=sum/w;
    for(let i=1;i<M;i++){sum+=at(i+h)-at(i-h-1);dst[i]=sum/w}
  };
  const profilYumusat=(S,g,req,hard,step,gLim=.062,topPin0=false)=>{
    const M=S.length,target=new Float64Array(req),env=new Float64Array(M),tmp=new Float64Array(M),y=new Float64Array(M);
    const h1=Math.max(1,Math.ceil(13/step)),h2=Math.max(1,Math.round(6/step));
    const k0=Math.min(M-1,Math.max(1,Math.round(10/step)));
    const s0=topPin0?0:clamp((g[k0]-g[0])/k0,-gLim*step,gLim*step);
    const s1=clamp((g[M-1]-g[M-1-k0])/k0,-gLim*step,gLim*step);
    let ilkH=M-1,sonH=0;
    for(let i=0;i<M;i++)if(hard[i]){if(i<ilkH)ilkH=i;if(i>sonH)sonH=i}
    const b0=Math.max(2,Math.min(ilkH,Math.round(30/step)));
    const b1=Math.max(2,Math.min(M-1-sonH,Math.round(30/step)));
    const yBas=topPin0?req[0]:g[0],ySon=g[M-1];
    for(let it=0;it<6;it++){
      for(let i=0;i<M;i++)env[i]=target[i];
      for(let i=1;i<M;i++){const mn=env[i-1]-gLim*(S[i]-S[i-1]);if(env[i]<mn)env[i]=mn}
      for(let i=M-2;i>=0;i--){const mn=env[i+1]-gLim*(S[i+1]-S[i]);if(env[i]<mn)env[i]=mn}
      boxAvg(env,tmp,h1,s0,s1);
      boxAvg(tmp,y,h2,s0,s1);
      const e0=y[0]-yBas;if(Math.abs(e0)>1e-6){const n0=Math.abs(e0)>.15?Math.max(2,ilkH):b0;for(let i=0;i<n0;i++)y[i]-=e0*(1-sm(0,n0,i))}
      const e1=y[M-1]-ySon;if(Math.abs(e1)>1e-6){const n1=Math.abs(e1)>.15?Math.max(2,M-1-sonH):b1;for(let i=0;i<n1;i++)y[M-1-i]-=e1*(1-sm(0,n1,i))}
      let maxDef=0;
      for(let i=1;i<M-1;i++){
        const def=req[i]-y[i];
        if(def>.008){target[i]+=def*1.15;if(def>maxDef)maxDef=def}
      }
      if(maxDef<=.01)break;
    }
    y[0]=yBas;y[M-1]=ySon;
    for(let i=1;i<M-1;i++)if(y[i]<g[i])y[i]=g[i];
    for(let i=1;i<M-1;i++)if(hard[i]&&y[i]<req[i])y[i]=req[i];
    return y;
  };
  const stOlustur=(ptsL,yL,sL,i0,i1,hb)=>{
    const st=[],sBas=sL[i0];
    let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
    for(let i=i0;i<=i1;i++){
      const a=ptsL[Math.max(0,i-1)],b=ptsL[Math.min(ptsL.length-1,i+1)];
      let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
      const x=ptsL[i][0],z=ptsL[i][1];
      st.push({x,z,y:yL[i],tx,tz,rx:-tz,rz:tx,s:sL[i]-sBas});
      if(x-hb-2<x0)x0=x-hb-2;if(x+hb+2>x1)x1=x+hb+2;
      if(z-hb-2<z0)z0=z-hb-2;if(z+hb+2>z1)z1=z+hb+2;
    }
    return{st,tot:sL[i1]-sBas,x0,x1,z0,z1};
  };

  // Her köprü grubunu sınıflandır: sürekli dolgu seti (br=3), vadi viyadüğü, karayolu/ray üstgeçidi veya küçük dere köprüsü
  // Çatal: bir parça ucu başka bir köprünün ortasına bağlanıyorsa o köprü önce kurulur, kol o noktada onun tabliye kotuna oturur
  for(const g of gruplar)g.ana=g.parcalar.flatMap(r=>[r.p[0],r.p[r.p.length-1]]).flatMap(([x,z])=>{
    const h=gruplar.find(h=>h!==g&&h.c===g.c&&[0,h.p.length-1].every(j=>Math.hypot(h.p[j][0]-x,h.p[j][1]-z)>4)&&h.p.some((b,j)=>{
      if(!j)return false;
      const a=h.p[j-1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/((dx*dx+dz*dz)||1),0,1);
      return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<1.2;
    }));
    return h?[{x,z,h}]:[];
  });
  gruplar.sort((a,b)=>(a.ana.length?1:0)-(b.ana.length?1:0));
  const tabliyeKot=(k,x,z)=>{
    let y=null,bd=3;
    for(let i=1;i<k.st.length;i++){
      const a=k.st[i-1],b=k.st[i],dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/((dx*dx+dz*dz)||1),0,1),d=Math.hypot(x-a.x-dx*t,z-a.z-dz*t);
      if(d<bd){bd=d;y=lerp(a.y,b.y,t)}
    }
    return y;
  };

  // pay kadar koşut giden yolun asfaltına binen örneklerin oranı
  const yanOran=(p,w,yol,dmin=.85)=>{const{p:P}=resamp(p,4);let n=0;
    for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],ux=b[0]-a[0],uz=b[1]-a[1],ul=Math.hypot(ux,uz)||1,[x,z]=P[i];
      if(yol(x,z).some(s=>{const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1],l=Math.hypot(dx,dz)||1,t=clamp(((x-s.a[0])*dx+(z-s.a[1])*dz)/(l*l),0,1);
        return Math.abs(dx*ux+dz*uz)/l/ul>dmin&&Math.hypot(x-s.a[0]-dx*t,z-s.a[1]-dz*t)<(w+s.w)/2}))n++}
    return n/P.length;
  };
  // yan yana binen köprülerden biri üst katmandaysa alt katmana iner; yoksa biri ötekinin şeridinde asılı kalır
  if(!KOY)for(const g of gruplar)if(g.br===2&&gruplar.some(h=>h!==g&&h.br===1&&yanOran(g.p,g.w,()=>h.p.slice(1).map((b,i)=>({a:h.p[i],b,w:h.w})))>.6))g.br=1;

  for(const grp of gruplar){
    const Lraw=polyLen(grp.p),tot=Lraw[Lraw.length-1];
    if(tot<5)continue;
    const{hits,dereVar}=kesimBul(grp.p,grp.parcalar[0]);
    if(!KOY&&grp.c>=3&&yanOran(grp.p,grp.w,(x,z)=>(gRoad.get(Math.floor(x/60)*1000+Math.floor(z/60))||[]).filter(s=>s.c<=1))>.6)continue;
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
    const vadi=!dolgu&&(maxDrop>2.8||tot>120||grp.parcalar.some(x=>x._dik));
    const ustgecit=hits.length>0||grp.br===2;
    // Altında yol/ray geçmeyen ve vadi de olmayan düz menfez/küçük köprüleri gereksiz yükseltme (dere.js veya zemin halletsin)
    if(!dolgu&&!vadi&&!ustgecit&&!grp.ana.some(a=>a.h.kop))continue;

    const tK=grp.c==0?1.35:.95;
    // Tabliye altı net boşluk en az 4,8 m (payla >= 4,9 m) korunsun
    const minClear=grp.br===2?11.2:Math.max(5.95,tK+4.95);
    const step=dolgu?3.5:tot>300?3.5:2.5;
    const rsB=resamp(grp.p,step),PB=rsB.p,LsB=rsB.L,NB=PB.length;

    // İki uçta gereken yaklaşım rampası boyunu kestir
    const ucUzat=(endIdx,sgn)=>{
      const p0=PB[endIdx],p1=PB[endIdx===0?1:NB-2];
      let vx=(p0[0]-p1[0]),vz=(p0[1]-p1[1]);const vl=Math.hypot(vx,vz)||1;vx/=vl;vz/=vl;
      const gU=zeminH(p0[0],p0[1])+RO[grp.c];
      let dhNeed=0;
      if(dolgu){dhNeed=minClear}
      else if(ustgecit){
        if(hits.length){
          for(const h of hits){
            let bs=tot*.5,bd=1e9;
            for(let i=0;i<NB;i++){const d=Math.hypot(PB[i][0]-h.x,PB[i][1]-h.z);if(d<bd){bd=d;bs=LsB[i]}}
            const dUc=Math.max(0,(endIdx===0?bs:tot-bs)-(h.w*.5+7.5));
            dhNeed=Math.max(dhNeed,(h.y+minClear-.056*dUc)-gU);
          }
        }else{dhNeed=minClear}
      }
      const maxLen=vadi?28:(dhNeed>-1?clamp((Math.max(0,dhNeed)+1.5)/.052+36,36,240):0);
      if(maxLen<8)return null;
      const bag=rampaYolBul(p0,vx,vz,grp.c,maxLen);
      if(bag){const q=resamp(bag.p,step).p;q.yol=bag.yol;return q}
      if(vadi||dhNeed<.25)return null;
      const rl=clamp((dhNeed+1.0)/.056+32,36,165),rn=Math.max(8,Math.ceil(rl/step)),ptsE=[];
      for(let k=0;k<=rn;k++)ptsE.push([p0[0]+vx*(rl*k/rn),p0[1]+vz*(rl*k/rn)]);
      return ptsE;
    };
    const catal=grp.ana.flatMap(a=>{const y=a.h.kop?tabliyeKot(a.h.kop,a.x,a.z):null;return y===null?[]:[{...a,y}]});
    const ucta=q=>catal.some(a=>Math.hypot(a.x-q[0],a.z-q[1])<4); // çataldan biten uca yaklaşım rampası gerekmez
    const basE=ucta(PB[0])?null:ucUzat(0,-1),sonE=ucta(PB[NB-1])?null:ucUzat(NB-1,1);

    // altından yol geçmeyen üstgeçidin rampası kavşakta yarım kalacaksa köprü kurulmaz, yol zeminde kalır
    if(!KOY&&ustgecit&&!vadi&&!dolgu&&!hits.length&&!catal.length&&[basE,sonE].some(e=>e&&(e.length-1)*step<minClear/.12))continue;

    // Baş rampa + köprü + son rampa tek kesintisiz boy kesitinde birleştirilir
    const U=[];
    let iStart=0;
    if(basE&&basE.length>=2){
      for(let k=basE.length-1;k>=1;k--)U.push(basE[k]);
      iStart=U.length;
    }
    for(let i=0;i<NB;i++)U.push(PB[i]);
    const iEnd=U.length-1;
    if(sonE&&sonE.length>=2){
      for(let k=1;k<sonE.length;k++)U.push(sonE[k]);
    }
    const M=U.length,S=new Float64Array(M),g=new Float64Array(M),req=new Float64Array(M),hard=new Uint8Array(M);
    for(let i=1;i<M;i++)S[i]=S[i-1]+Math.hypot(U[i][0]-U[i-1][0],U[i][1]-U[i-1][1]);
    for(let i=0;i<M;i++){
      g[i]=zeminH(U[i][0],U[i][1])+RO[grp.c]+.02;
      req[i]=g[i];
    }
    // Köprü içi minimum kot ve alt geçit gabarisi (en az 4,8 m net boşluk)
    const hitPad=Math.max(7.5,grp.w*.5+2.0);
    for(let i=iStart;i<=iEnd;i++){
      if(dolgu){req[i]=Math.max(req[i],g[i]+minClear)}
      else if(vadi){
        const t=(S[i]-S[iStart])/((S[iEnd]-S[iStart])||1);
        req[i]=Math.max(req[i],lerp(g[iStart],g[iEnd],t));
      }else if(ustgecit&&!hits.length){
        req[i]=Math.max(req[i],g[i]+minClear);hard[i]=1;
      }
      if(hits.length){
        for(const h of hits){
          const d=Math.hypot(U[i][0]-h.x,U[i][1]-h.z);
          if(d<h.w*.5+hitPad){req[i]=Math.max(req[i],h.y+minClear);hard[i]=1}
        }
      }
    }
    if(grp.c==0){// dik kesim: tabliye kirişin altına inmez, uçlar (çatal, gerçek köprü eki) kirişe oturur
      const dik=grp.parcalar.some(x=>x._dik);
      for(let i=0;i<M;i++){
        if(!dik&&i&&i<M-1)continue;
        const e=kiris(U[i][0],U[i][1]);if(e===null||e+RO[0]+.02<=g[i]+.3)continue;
        req[i]=Math.max(req[i],e+RO[0]+.02);if(!i||i===M-1)g[i]=req[i];
      }
    }
    let catalEg=0; // fark %6,2 ile kapanmıyorsa çatal kolu biraz daha dik olabilir
    for(const a of catal){
      let i=iStart;for(let k=iStart;k<=iEnd;k++)if(Math.hypot(U[k][0]-a.x,U[k][1]-a.z)<Math.hypot(U[i][0]-a.x,U[i][1]-a.z))i=k;
      a.i=i;req[i]=a.y;hard[i]=1;if(!i||i===M-1)g[i]=a.y;
      for(const j of[0,M-1])if(j!==i)catalEg=Math.max(catalEg,Math.min(.1,Math.abs(a.y-g[j])/(Math.abs(S[i]-S[j])||1)+.004));
    }
    const gChord=vadi?Math.abs(g[iEnd]-g[iStart])/((S[iEnd]-S[iStart])||1):0;
    const gLim=Math.max(catalEg,vadi?clamp(Math.max(.062,gChord+.002),.062,.069):.062);
    const yAll=profilYumusat(S,g,req,hard,step,gLim,false);

    // Zemine düz oturmuş fazla rampa kuyruklarını kırp (uç yine zemine ve eğime sıfır oturur)
    let s0Idx=iStart;
    if(iStart>0){
      let a=-1;
      for(let i=0;i<iStart;i++){
        const ds=S[i+1]-S[i]||1;
        if(yAll[i]-g[i]>.008||Math.abs((yAll[i+1]-yAll[i])-(g[i+1]-g[i]))>.004*ds){a=i;break}
      }
      if(a>=0&&iStart-Math.max(0,a-1)>=2&&yAll[iStart]-g[iStart]>.06){
        s0Idx=Math.max(0,a-1);yAll[s0Idx]=g[s0Idx];
      }
    }
    let s1Idx=iEnd;
    if(iEnd<M-1){
      let b=-1;
      for(let i=M-1;i>iEnd;i--){
        const ds=S[i]-S[i-1]||1;
        if(yAll[i]-g[i]>.008||Math.abs((yAll[i]-yAll[i-1])-(g[i]-g[i-1]))>.004*ds){b=i;break}
      }
      if(b>=0&&Math.min(M-1,b+1)-iEnd>=2&&yAll[iEnd]-g[iEnd]>.06){
        s1Idx=Math.min(M-1,b+1);yAll[s1Idx]=g[s1Idx];
      }
    }

    // viyadüğün yerde biten ucundan devam eden yol seki yapılmaz, yoksa yol tabliyeden yukarıda kalır
    if(grp.c==0&&grp.parcalar.some(x=>x._dik))for(const i of[s0Idx,s1Idx]){
      const[x,z]=U[i];
      if(yAll[i]-g[i]<.5&&YOL.L.some(r=>r.c===0&&r.br===0&&!r._kopru&&[r.p[0],r.p[r.p.length-1]].some(q=>Math.hypot(q[0]-x,q[1]-z)<1)))OTOYOL.yerUc.push({x,z});
    }

    const hw=grp.w*.5,bw=grp.w+1.6,hb=bw*.5;
    const ucRampalar=[];
    if(s0Idx<iStart){
      const r0=stOlustur(U,yAll,S,s0Idx,iStart,hb);
      const rampa={c:grp.c,w:grp.w,hw,bw,hb,br:grp.br,...r0,rampa:true,dolgu,oz:basE&&basE.yol};
      ucRampalar.push(rampa);OTOYOL.rampalar.push(rampa);kGridEkle(rampa);
    }
    if(s1Idx>iEnd){
      const r1=stOlustur(U,yAll,S,iEnd,s1Idx,hb);
      const rampa={c:grp.c,w:grp.w,hw,bw,hb,br:grp.br,...r1,rampa:true,dolgu,oz:sonE&&sonE.yol};
      ucRampalar.push(rampa);OTOYOL.rampalar.push(rampa);kGridEkle(rampa);
    }
    const kb=stOlustur(U,yAll,S,iStart,iEnd,hb);
    // Asıl yol parçalarını _kopru olarak işaretle (makeRoads bunları zemine düz çizmesin, kavsak bunlara ışık koymasın)
    for(const rp of grp.parcalar)rp._kopru=true;
    const kop={c:grp.c,w:grp.w,hw,bw,hb,br:grp.br,...kb,vadi,ustgecit,dolgu,maxDrop,rampalar:ucRampalar,catal:catal.map(a=>({i:a.i-iStart,kop:a.h.kop}))};
    OTOYOL.kopruler.push(kop);grp.kop=kop;
    kGridEkle(kop);
  }

  /* Tabliyenin altında kalan ya da asfaltı ona binen zemin yolu (rampanın izlemediği devam yolu, kavşaktan geçen yol):
     tabliyeyle aynı kottan gider, ayrıldıktan sonra en çok %10 (kısa yerde %12) ile iner */
  const eslikRampa=()=>{
    const ek=[];
    for(const r of YOL.L){
      if(r.br!==0||r.c>1||r.halka||r._kopru||r.p.length<2)continue;
      const uclar=[r.p[0],r.p[r.p.length-1]],R=resamp(r.p,2.5),ust=new Set(),bagli=new Map();
      // yapı, yolun bir ucundan geçiyorsa yol ona bağlıdır
      const bagliMi=k=>{let b=bagli.get(k);if(b===undefined){b=uclar.some(([x,z])=>k.st.some((A,i)=>{const B=k.st[i+1];if(!B)return false;const dx=B.x-A.x,dz=B.z-A.z,t=clamp(((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<3}));bagli.set(k,b)}return b};
      let kay;
      const ara=(P,i)=>{
        const[x,z]=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],ux=b[0]-a[0],uz=b[1]-a[1],ul=Math.hypot(ux,uz)||1,g=zeminH(x,z)+RO[r.c]+.02;
        let h=null;kay=1e9; // kay: en yakın tabliye ekseninden yana uzaklık
        for(const c of OTOYOL.kGrid.get(GKEY(x,z,40))||[]){const k=c.k;if(k.oz&&k.oz.has(r)||r.c<k.c)continue;
          for(let m=c.i0;m<=c.i1;m++){const A=k.st[m],B=k.st[m+1],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,t=((x-A.x)*dx+(z-A.z)*dz)/(l*l);
            const yan=Math.hypot(x-A.x-dx*t,z-A.z-dz*t);if(t<-.02||t>1.02||yan>k.hw+r.w/2-.5)continue;
            const y=lerp(A.y,B.y,clamp(t,0,1)),dot=Math.abs(dx*ux+dz*uz)/l/ul;
            if(y-g<1.5||dot<(bagliMi(k)?.3:.8)||y-g>6)continue;
            if(h===null||y>h)h=y;if(yan<kay)kay=yan;ust.add(k)}}
        return h;
      };
      if(!R.p.some((q,i)=>OTOYOL.kGrid.has(GKEY(q[0],q[1],40))&&ara(R.p,i)!==null))continue;
      // iniş boyu yetsin diye iki uçtan bağlı yollara uzat
      const oz=new Set([r]);let P=R.p.map(q=>[q[0],q[1]]);
      for(const yon of[0,1]){
        if(yon===0)P.reverse();
        const a=P[P.length-2],b=P[P.length-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,bag=rampaYolBul(b,(b[0]-a[0])/l,(b[1]-a[1])/l,r.c,80,r);
        if(bag){P=P.concat(resamp(bag.p,2.5).p.slice(1));for(const q of bag.yol)oz.add(q)}
        if(yon===0)P.reverse();
      }
      const M=P.length,S=new Float64Array(M),g=new Float64Array(M),h=new Array(M),K=new Float64Array(M); // K: yolu ekseninde taşıyan tabliyeye eşlik gerekmez
      for(let i=0;i<M;i++){if(i)S[i]=S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);g[i]=zeminH(P[i][0],P[i][1])+RO[r.c]+.02;h[i]=ara(P,i);K[i]=h[i]===null?0:kay}
      let y,acik;
      for(const eg of[.098,.118]){
        y=Float64Array.from(g,(v,i)=>h[i]===null?v:Math.max(v,h[i]));
        for(let i=1;i<M;i++)y[i]=Math.max(y[i],y[i-1]-eg*(S[i]-S[i-1]));
        for(let i=M-2;i>=0;i--)y[i]=Math.max(y[i],y[i+1]-eg*(S[i+1]-S[i]));
        acik=[0,M-1].some(i=>y[i]-g[i]>.5&&!(h[i]!==null&&[...ust].some(k=>k.w>=r.w+2))&&![...ust].some(k=>[k.st[0],k.st[k.st.length-1]].some(q=>Math.hypot(q.x-P[i][0],q.z-P[i][1])<5)));
        if(!acik)break;
      }
      if(acik)continue;
      for(let i=0;i<M;i++){
        if(y[i]-g[i]<.05)continue;
        let j=i;while(j+1<M&&y[j+1]-g[j+1]>=.05)j++;
        const i0=Math.max(0,i-1),i1=Math.min(M-1,j+1);
        if(i1-i0>1&&K.subarray(i,j+1).some(v=>v>1.5)){
          const hw=r.w*.5,bw=r.w+1.6,hb=bw*.5;
          ek.push({k:{c:r.c,w:r.w,hw,bw,hb,br:1,...stOlustur(P,y,S,i0,i1,hb),rampa:true,eslik:true,oz},ust});
        }
        i=j;
      }
    }
    for(const{k,ust}of ek){
      for(const u of ust)if(u.oz)for(const r of u.oz)k.oz.add(r);
      for(const u of ust){u.oz=new Set(u.oz);for(const r of k.oz)u.oz.add(r)}
      OTOYOL.rampalar.push(k);kGridEkle(k);
    }
    OTOYOL.eslik=ek.length;
  };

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
        const pOrd=endIdx===0?r.p:r.p.slice().reverse(),step=2.5;
        const maxLen=clamp(dh/.052+40,40,220);
        // İlk parça yetmiyorsa bağlı zemin yollarına devam et
        const pSon=pOrd[pOrd.length-1],pOnc=pOrd[pOrd.length-2];
        let cvx=pSon[0]-pOnc[0],cvz=pSon[1]-pOnc[1];const cl=Math.hypot(cvx,cvz)||1;cvx/=cl;cvz/=cl;
        let tamP=pOrd.slice();const oz=new Set([r]);
        if(totR<maxLen){
          const ek=rampaYolBul(pSon,cvx,cvz,0,maxLen-totR,r);
          if(ek&&ek.p.length>1){tamP=tamP.concat(ek.p.slice(1));for(const q of ek.yol)oz.add(q)}
        }
        const Ltam=polyLen(tamP),rpLen=Math.min(maxLen,Math.max(15,Ltam[Ltam.length-1]-2));
        const rn=Math.max(8,Math.ceil(rpLen/step)),ptsR=[];
        for(let k=0;k<=rn;k++){const q=polyAt(tamP,Ltam,rpLen*k/rn);ptsR.push([q[0],q[1]])}
        // Üst uçta bestY'ye sıfır kırılmayla oturması için sanal tepe düzlüğü ekleyip yumuşat
        const h1=Math.max(1,Math.ceil(13/step)),h2=Math.max(1,Math.round(6/step));
        const pad=Math.min(h1+h2,Math.max(0,Math.floor((ptsR.length-3)/3)));
        const M=ptsR.length+pad,S=new Float64Array(M),g=new Float64Array(M),req=new Float64Array(M),hard=new Uint8Array(M);
        for(let i=0;i<pad;i++){S[i]=i*step;g[i]=bestY;req[i]=bestY;hard[i]=1}
        for(let k=0;k<ptsR.length;k++){
          const i=pad+k;
          S[i]=i===0?0:(k===0?pad*step:S[i-1]+Math.hypot(ptsR[k][0]-ptsR[k-1][0],ptsR[k][1]-ptsR[k-1][1]));
          g[i]=zeminH(ptsR[k][0],ptsR[k][1])+RO[0]+.03;
          req[i]=k<=pad?Math.max(g[i],bestY):g[i];
          if(k===0)hard[i]=1;
        }
        const yPad=profilYumusat(S,g,req,hard,step,.062,true);
        const yR=yPad.subarray(pad),sR=new Float64Array(ptsR.length),gR=g.subarray(pad);
        for(let k=1;k<ptsR.length;k++)sR[k]=S[pad+k]-S[pad];
        let sonIdx=ptsR.length-1;
        for(let k=ptsR.length-1;k>2;k--){
          const ds=sR[k]-sR[k-1]||1;
          if(yR[k]-gR[k]>.008||Math.abs((yR[k]-yR[k-1])-(gR[k]-gR[k-1]))>.004*ds){sonIdx=Math.min(ptsR.length-1,k+1);break}
        }
        yR[0]=bestY;yR[sonIdx]=gR[sonIdx];
        const hw=r.w*.5,bw=r.w+1.4,hb=bw*.5;
        const rb=stOlustur(ptsR,yR,sR,0,sonIdx,hb);
        const mr={c:0,w:r.w,hw,bw,hb,br:3,...rb,rampa:true,dolgu:true,oz};
        OTOYOL.rampalar.push(mr);
        kGridEkle(mr);
      }
    }
  }

  if(!KOY)eslikRampa();
  kotUzlas(gRoad);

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
  OTOYOL.hazir=OTOYOL.kopruler.length>0||OTOYOL.tunelL.length>0||OTOYOL.ustgecitler.length>0||!!W.otoyol;
  if(OTOYOL.agizlar.length)OTOYOL.tunelAgizGuncelle(0,0);
};

/* ---------- Kot uzlaştırma: yan yana ya da üst üste binen kollar ayrılana kadar aynı kotta gider, sonra yükselir ---------- */
function kotUzlas(gRoad){
  const K=[...OTOYOL.kopruler,...OTOYOL.rampalar];if(!K.length)return;
  const T0_=performance.now();let N=0;for(const k of K){k._b=N;N+=k.st.length}
  const Y=new Float64Array(N),Y0=new Float64Array(N),MN=new Float64Array(N),ES=[],AR=[],SB=[],EG=[];
  for(const k of K)k.st.forEach((q,i)=>{const n=k._b+i;Y[n]=Y0[n]=q.y;MN[n]=zeminH(q.x,q.z)+RO[k.c]+.02;if(window.TRAM&&TRAM.hazir&&TRAM.yakin&&TRAM.yakin(q.x,q.z,k.hw+2))MN[n]=q.y;if(i)EG.push(n-1,n,Math.max(.5,q.s-k.st[i-1].s)*(k.c>=2?.104:.088)/* eğim sınırı: ara yol köprüsü %12, otoyol %10 */)});
  const YA=Y0.slice(); // ilk kotlar: kesişme açıklığı bunlara göre aranır
  // düğümler: aynı noktada biten uçlar bağlıdır. Zemin yolu da oradaysa hepsi yere iner; yoksa alçakta kalan uç yükseğe çıkar
  const PIN=new Set(),oz=new Set();for(const k of K)if(k.oz)for(const r of k.oz)oz.add(r);
  const zUc=new Map();for(const r of YOL.L){if(r.br!==0||r._kopru||r.c>4||r.halka||r.p.length<2)continue;for(const p of[r.p[0],r.p[r.p.length-1]]){const a=Math.round(p[0]/4)+','+Math.round(p[1]/4);(zUc.get(a)||zUc.set(a,[]).get(a)).push({p,r})}}
  const zVar=(q,f,d)=>{const a=Math.round(q.x/4),b=Math.round(q.z/4);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const o of zUc.get((a+u)+','+(b+v))||[])if(Math.hypot(o.p[0]-q.x,o.p[1]-q.z)<d&&f(o.r))return true;return false};
  const DG=[],DH=new Map();for(const k of K)for(const i of[0,k.st.length-1]){const q=k.st[i],a=Math.round(q.x/3),c=Math.round(q.z/3);let d;for(let u=-1;u<=1&&!d;u++)for(let v=-1;v<=1&&!d;v++)d=(DH.get((a+u)+','+(c+v))||[]).find(d=>Math.hypot(d.q.x-q.x,d.q.z-q.z)<1.2);if(!d){d={q,u:[]};DG.push(d);(DH.get(a+','+c)||DH.set(a+','+c,[]).get(a+','+c)).push(d)}d.u.push({k,i})}
  const acik=[];for(const d of DG){
    const yer=zVar(d.q,r=>!oz.has(r),1.5),fark=Math.max(...d.u.map(({k,i})=>Y0[k._b+i]-MN[k._b+i]));
    if(yer&&fark<3||d.u.length<2&&fark<.5){for(const{k,i}of d.u){const n=k._b+i;Y[n]=Y0[n]=MN[n];PIN.add(n)}}else if(d.u.length>1)acik.push(d)}
  const BAG=new Set(); // düğümde birleşen yapılar arasında açıklık aranmaz
  for(const d of acik)for(const a of d.u)for(const b of d.u)BAG.add(a.k._b+','+b.k._b);
  for(const d of acik){
    let h=-1e9;for(const{k,i}of d.u){const M=k.st.length-1;h=Math.max(h,Y0[k._b+i],Y0[k._b+(i?Math.max(0,M-3):Math.min(M,3))])}
    for(const{k,i}of d.u){if(h-Y0[k._b+i]<1.2)continue;const s=k.st[i].s;k.st.forEach((q,j)=>{const n=k._b+j,y=h-.06*Math.abs(q.s-s);if(y>Y0[n]&&!PIN.has(n))Y[n]=Y0[n]=y})}}
  // rampa, kendi izlemediği bir zemin yolunun bağlandığı kavşaktan yerden geçer
  for(const k of K)if(k.oz)k.st.forEach((q,i)=>{const n=k._b+i;if(Y0[n]-MN[n]<3&&zVar(q,r=>!k.oz.has(r),3))SB.push(n)});
  // yol çiftleri: paralel ve asfaltı çakışan -> eşit kot; kesişen -> aradaki açıklık korunur
  for(const k of K){let yer=[];k.st.forEach((q,i)=>{
    const n=k._b+i,l=OTOYOL.kGrid.get(GKEY(q.x,q.z,40)),gor=new Map();
    if(l)for(const ch of l){const o=ch.k;if(o===k)continue;for(let m=ch.i0;m<=ch.i1;m++){const A=o.st[m],B=o.st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1,u=((q.x-A.x)*dx+(q.z-A.z)*dz)/l2;if(u<-.02||u>1.02)continue;const t=clamp(u,0,1),la=Math.hypot(q.x-A.x-dx*t,q.z-A.z-dz*t);if(la>k.hw+o.hw+.4)continue;const e=gor.get(o);if(!e||la<e.la)gor.set(o,{la,a:o._b+m,t,dot:Math.abs((dx*q.tx+dz*q.tz)/Math.sqrt(l2))})}}
    for(const[o,e]of gor){const fark=Y0[n]-lerp(Y0[e.a],Y0[e.a+1],e.t);if(e.dot>.82&&Math.abs(fark)<4.4)ES.push([n,e.a,e.t]);else if(e.dot<=.82){const f=YA[n]-lerp(YA[e.a],YA[e.a+1],e.t);if(f>=4.4&&!BAG.has(k._b+','+o._b))AR.push([n,e.a,e.t,Math.min(f,5.6)])}}
    // zemin yolu: kendi izlediği yol değilse ve kol henüz ondan ayrılmamışsa zeminde kalır
    let bit=false;const g=gRoad.get(GKEY(q.x,q.z,60));if(g)for(const r of g){if(r.r._kopru||r.c>2||k.oz&&k.oz.has(r.r))continue;const dx=r.b[0]-r.a[0],dz=r.b[1]-r.a[1],l2=dx*dx+dz*dz||1,u=((q.x-r.a[0])*dx+(q.z-r.a[1])*dz)/l2;if(u<0||u>1)continue;const la=Math.hypot(q.x-r.a[0]-dx*u,q.z-r.a[1]-dz*u);if(la>k.hw+r.w/2+.2)continue;const dt=Math.abs((dx*q.tx+dz*q.tz)/Math.sqrt(l2));if(dt>.82&&la>.7)bit=true;else if(dt<=.82&&Y0[n]-MN[n]>4.2)MN[n]=Math.max(MN[n],Math.min(Y0[n],MN[n]+5.4))}
    yer.push(bit&&Y0[n]-(zeminH(q.x,q.z)+RO[k.c])<3.4)});
    // yalnız zemine değen uçtan başlayan kesintisiz çakışma
    for(const yon of[1,-1]){const M=yer.length;let i=yon>0?0:M-1;if(Y0[k._b+i]-MN[k._b+i]>.5)continue;let bos=0;for(;i>=0&&i<M;i+=yon){if(yer[i]){SB.push(k._b+i);bos=0}else if(++bos>4&&Y0[k._b+i]-MN[k._b+i]>.4)break}}}
  // uç uca gelen parçalar
  const uc=new Map();for(const k of K)for(const i of[0,k.st.length-1]){const q=k.st[i],a=Math.round(q.x),b=Math.round(q.z);for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)for(const o of uc.get((a+u)+','+(b+v))||[]){const p=o.q;if(Math.hypot(p.x-q.x,p.z-q.z)<1.2)ES.push([k._b+i,o.n,0])}(uc.get(a+','+b)||uc.set(a+','+b,[]).get(a+','+b)).push({q,n:k._b+i})}
  // çatal: kol, ayrıldığı tabliyeyle aynı kotta kalır
  for(const k of K)for(const{i,kop}of k.catal||[]){
    const q=k.st[i];let j=0;for(let m=1;m<kop.st.length;m++)if(Math.hypot(kop.st[m].x-q.x,kop.st[m].z-q.z)<Math.hypot(kop.st[j].x-q.x,kop.st[j].z-q.z))j=m;
    ES.push([k._b+i,kop._b+j,0]);
  }
  const ZM=new Float64Array(N);for(const k of K)k.st.forEach((q,i)=>ZM[k._b+i]=zeminH(q.x,q.z)+RO[k.c]+.02);
  // zorunlu açıklık yere sabit noktalardan en çok %8 ile yükselir, komşulara da aynı eğimle yayılır
  const EY=.078/.068,tara=f=>{for(let t=0,d=true;d&&t<60;t++){d=false;for(let j=0;j<EG.length;j+=3){const i=t%2?EG.length-3-j:j;if(f(EG[i],EG[i+1],EG[i+2]*EY))d=true;if(f(EG[i+1],EG[i],EG[i+2]*EY))d=true}for(const[n,a,w]of ES)if(!w){if(f(n,a,0))d=true;if(f(a,n,0))d=true}}};
  const koni=l=>{const U=new Float64Array(N).fill(1e9);for(const n of l)U[n]=PIN.has(n)?MN[n]:ZM[n];tara((a,b,h)=>{if(U[a]+h<U[b]-.001){U[b]=U[a]+h;return true}});return U};
  const UP=koni(PIN);
  for(let i=0;i<N;i++)if(!PIN.has(i))MN[i]=Math.max(ZM[i],Math.min(MN[i],UP[i]));
  tara((a,b,h)=>{const y=Math.min(MN[a]-h,UP[b]);if(!PIN.has(b)&&y>MN[b]+.001){MN[b]=y;return true}});
  const coz=(say,duz)=>{for(let it=0;it<say;it++){
    for(const n of SB)Y[n]+=(ZM[n]-Y[n])*.8;
    for(let i=0;i<ES.length;i++){const[n,a,t]=ES[i],b=t>0?a+1:a,f=lerp(Y[a],Y[b],t)-Y[n],w=f*.5;Y[n]+=w;Y[a]-=w*(1-t);if(t>0)Y[b]-=w*t}
    for(let i=0;i<EG.length;i+=3){const a=EG[i],b=EG[i+1],h=Y[b]-Y[a],m=EG[i+2];if(h>m){const c=(h-m)/2;Y[a]+=c;Y[b]-=c}else if(h<-m){const c=(h+m)/2;Y[a]+=c;Y[b]-=c}}
    for(let i=EG.length-3;i>=0;i-=3){const a=EG[i],b=EG[i+1],h=Y[b]-Y[a],m=EG[i+2];if(h>m){const c=(h-m)/2;Y[a]+=c;Y[b]-=c}else if(h<-m){const c=(h+m)/2;Y[a]+=c;Y[b]-=c}}
    for(let i=0;i<AR.length;i++){const[n,a,t,h]=AR[i],e=h-(Y[n]-lerp(Y[a],Y[a+1],t));if(e>0){Y[n]+=e*.7;Y[a]-=e*.3*(1-t);Y[a+1]-=e*.3*t}}
    if(it<say-duz)for(const k of K)for(let i=k._b+1,e=k._b+k.st.length-1;i<e;i++)Y[i]+=((Y[i-1]+Y[i+1])/2-Y[i])*.3;
    for(let i=0;i<N;i++){const u=PIN.has(i)?MN[i]:Math.max(MN[i],Math.min(Y0[i]+1.2,UP[i]));if(Y[i]>u)Y[i]=u;if(Y[i]<MN[i])Y[i]=MN[i]}}};
  coz(260,40);
  if(arada(K,{Y,MN,ZM,UP,PIN,SB,ES,EG,EY,AR,tara}))coz(90,45);
  // son geçiş: kırpmanın bıraktığı basamaklar yalnız yükseltilerek %8'e indirilir
  const yuk=(n,y)=>{y=Math.min(y,Math.max(MN[n],UP[n]));if(PIN.has(n)||y<=Y[n]+.001)return false;Y[n]=y;return true};
  for(let t=0;t<6;t++){
    for(const[n,a,w]of ES)if(w){const f=lerp(Y[a],Y[a+1],w)-Y[n];if(f>0)yuk(n,Y[n]+f);else{yuk(a,Y[a]-f);yuk(a+1,Y[a+1]-f)}}
    tara((a,b,h)=>yuk(b,Y[a]-h))}
  for(const k of K){k.st.forEach((q,i)=>q.y=Y[k._b+i]);delete k._b}
  OTOYOL.uzlas={N,es:ES.length,ar:AR.length,zemin:SB.length,ms:Math.round(performance.now()-T0_)};
}


/* Altından yol geçen ama arabanın sığmadığı yerler: eğim yetiyorsa tabliye 4,6 m açılır, yetmiyorsa o noktada hemzemin olur */
function arada(K,{Y,MN,ZM,UP,PIN,SB,ES,EG,EY,AR,tara}){
  const N=Y.length,AC=4.65,G=new Map(),hucre=(x,z)=>Math.floor(x/40)*1000+Math.floor(z/40);
  for(const r of YOL.L){if(r._kopru||r.c>3||r.p.length<2)continue;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];
    for(let u=Math.floor(Math.min(a[0],b[0])/40);u<=Math.floor(Math.max(a[0],b[0])/40);u++)for(let v=Math.floor(Math.min(a[1],b[1])/40);v<=Math.floor(Math.max(a[1],b[1])/40);v++){const h=u*1000+v;(G.get(h)||G.set(h,[]).get(h)).push({r,a,b})}}}
  // yol gerçekten alttan geçiyor mu: kesişmenin iki yanında 14 m ötede de sürüyor.
  // Harita yolu kavşakta ya da köprü altında böler: aynı doğrultuda giden başka zemin yolu da sürme sayılır
  const ayni=(r,x,z)=>r.p.some((b,i)=>{if(!i)return false;const a=r.p[i-1],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=((x-a[0])*dx+(z-a[1])*dz)/l2;return t>-.05&&t<1.05&&Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<4});
  const surer=(r,x,z,ux,uz,oz)=>{if(ayni(r,x,z))return true;
    for(const u of[-4,4])for(const v of[-4,4])for(const{r:o,a,b}of G.get(hucre(x+u,z+v))||[]){if(o===r||oz&&oz.has(o))continue;
      const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(l*l),0,1);
      if(Math.abs(dx*ux+dz*uz)/l>.8&&Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<4)return true}
    return false};
  const X=[],koru=[];
  for(const k of K){const st=k.st;for(let i=1;i<st.length;i++){const A=st[i-1],B=st[i],ex=B.x-A.x,ez=B.z-A.z,el=Math.hypot(ex,ez)||1;
    for(const g of G.get(hucre((A.x+B.x)/2,(A.z+B.z)/2))||[]){if(k.oz&&k.oz.has(g.r))continue;
      const dx=g.b[0]-g.a[0],dz=g.b[1]-g.a[1],d=ex*dz-ez*dx;if(Math.abs(d)<1e-6)continue;
      const t=((g.a[0]-A.x)*dz-(g.a[1]-A.z)*dx)/d,u=((g.a[0]-A.x)*ez-(g.a[1]-A.z)*ex)/d;if(t<0||t>=1||u<0||u>=1)continue;
      const dl=Math.hypot(dx,dz),ux=dx/dl,uz=dz/dl,dot=Math.abs(ux*ex+uz*ez)/el;if(dot>.82)continue;
      const x=A.x+ex*t,z=A.z+ez*t;if(!surer(g.r,x+ux*14,z+uz*14,ux,uz,k.oz)||!surer(g.r,x-ux*14,z-uz*14,ux,uz,k.oz))continue;
      const zr=zeminH(x,z)+RO[g.r.c]+.02,s=lerp(A.s,B.s,t),pay=g.r.w/2/Math.sqrt(1-dot*dot)+1.5,l=[];
      for(let j=i-1;j>=0&&s-st[j].s<pay;j--)l.push(k._b+j);for(let j=i;j<st.length&&st[j].s-s<pay;j++)l.push(k._b+j);
      if(!l.length)l.push(k._b+i-1,k._b+i);
      X.push({l,zr,a:lerp(Y[k._b+i-1],Y[k._b+i],t)-zr,n:k._b+(t<.5?i-1:i)})}}}
  // köprü-köprü: arada kalan üst yapı yükselir, yetmiyorsa eşit kota iner
  const KK=[];for(const k of K)k.st.forEach((q,i)=>{for(const ch of OTOYOL.kGrid.get(GKEY(q.x,q.z,40))||[]){const o=ch.k;if(o===k)continue;for(let m=ch.i0;m<=ch.i1;m++){const A=o.st[m],B=o.st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1,t=((q.x-A.x)*dx+(q.z-A.z)*dz)/l2;
    if(t<0||t>1||Math.hypot(q.x-A.x-dx*t,q.z-A.z-dz*t)>1.6)continue;const n=k._b+i,alt=lerp(Y[o._b+m],Y[o._b+m+1],t),a=Y[n]-alt;
    // yan yana giden alt yol: üstteki tabliye onun üstüne inmesin
    if(Math.abs(dx*q.tx+dz*q.tz)/Math.sqrt(l2)>.82){if(a>2.2)koru.push([n,alt+Math.min(a,4.4)]);continue}
   
    if(a>=4.4)koru.push([n,alt+4.4]);else if(a>.5)KK.push([n,o._b+m,t,alt])}}});
  // korunacaklar: yeterince açık kesişmeler, dere üstü ve tren hattı
  for(const c of X)if(c.a>=4.4)koru.push([c.n,c.zr+4.4]);
  for(const k of K)k.st.forEach((q,i)=>{const n=k._b+i,dr=typeof dereAt=='function'&&dereAt(q.x,q.z);if(dr&&Y[n]-dr.y>1.5)koru.push([n,Math.min(Y[n],dr.y+2.5)]);else if(window.TRAM&&TRAM.hazir&&TRAM.yakin&&TRAM.yakin(q.x,q.z,k.hw+2))koru.push([n,MN[n]])});
  // yere sabit ucun dibindeki kesişme şu an alçak olsa da hemzemine sabitlenir, yoksa ikinci turda yarım kalkar
  const dipte=c=>K.some(k=>c.n>=k._b&&c.n<k._b+k.st.length&&k.st.some((q,j)=>PIN.has(k._b+j)&&Math.abs(q.s-k.st[c.n-k._b].s)<12));
  const yuk=[],in_=[];for(const c of X){if(c.a>=4.5||c.a<=.35&&c.l.some(n=>UP[n]<1e8)&&!(c.a>-.5&&dipte(c)))continue;if(c.l.every(n=>PIN.has(n)))continue;
    if(c.a>.35&&c.l.every(n=>UP[n]>=c.zr+AC-.1)){yuk.push(c);koru.push([c.n,c.zr+4.4])}else in_.push(c)}
  for(const [n,a,t,alt] of KK)if(UP[n]>=alt+AC){yuk.push({l:[n],zr:alt});koru.push([n,alt+4.4])}else ES.push([n,a,t]);
  // hemzemin: koni yalnız bu noktadan yayılır; korunan bir yer alçalacaksa dokunulmaz
  const K_=Array.from({length:N},()=>[]);for(let j=0;j<EG.length;j+=3){const h=EG[j+2]*EY;K_[EG[j]].push([EG[j+1],h]);K_[EG[j+1]].push([EG[j],h])}
  for(const [n,a,w] of ES)if(!w){K_[n].push([a,0]);K_[a].push([n,0])}
  const es_=new Map();for(const [n,h] of koru)es_.set(n,Math.max(h,es_.get(n)||-1e9));
  // %10 ile olmuyorsa ve altı 3 m'den alçaksa, yalnız bu kısa parçada %14
  const E0=EG.slice(),dene=(c,k)=>{const D=new Map(),q=[];for(const n of c.l){D.set(n,c.zr);q.push(n)}
    for(let h=0;h<q.length;h++){const n=q[h],v=D.get(n);if(es_.has(n)&&v<es_.get(n)-.05||PIN.has(n)&&v<MN[n]-.3)return null;
      for(const [m,e] of K_[n]){const y=v+e*k;if(y<UP[m]-.001&&!(D.get(m)<=y+.001)){D.set(m,y);q.push(m)}}}
    return D};
  let hz=0;for(const c of in_){let D=dene(c,1);
    if(!D&&c.a<3){D=dene(c,1.4);if(D)for(let j=0;j<EG.length;j+=3)if(D.has(EG[j])&&D.has(EG[j+1]))EG[j+2]=E0[j+2]*1.4}
    if(!D)continue;hz++;
    for(const [n,v] of D)UP[n]=Math.min(UP[n],v);
    for(const n of c.l){const y=Math.max(c.zr,ZM[n]);PIN.add(n);UP[n]=Math.max(UP[n],y);MN[n]=y;Y[n]=y}}// yokuşta arazinin altına girmesin
  for(const [n,h] of es_)if(!PIN.has(n))MN[n]=Math.max(MN[n],Math.min(h,Y[n],UP[n])); // açık duran yer ikinci turda alçalmasın
  const sil=new Set();
  for(const c of yuk)for(const n of c.l)if(!PIN.has(n)){MN[n]=Math.max(MN[n],Math.min(c.zr+AC,UP[n]));sil.add(n)}
  for(let i=SB.length-1;i>=0;i--)if(sil.has(SB[i]))SB.splice(i,1);
  for(let i=0;i<N;i++)if(!PIN.has(i))MN[i]=Math.max(ZM[i],Math.min(MN[i],UP[i]));
  tara((a,b,h)=>{const y=Math.min(MN[a]-h,UP[b]);if(!PIN.has(b)&&y>MN[b]+.001){MN[b]=y;return true}});
  OTOYOL.arada={yuk:yuk.length,aday:in_.length,hemzemin:hz};
  return yuk.length+hz>0;
}

/* ---------- Gerçek tünel kot, ağız ve kamera sorguları ---------- */
const _tb={t:null,ky:0,lat:0,px:0,pz:0,rx:0,rz:1,tx:1,tz:0,s:0,hw:0};
OTOYOL.tunelBilgi=function(x,z,feet){
  if(!OTOYOL.hazir||!OTOYOL.tGrid.size)return null;
  const l=OTOYOL.tGrid.get(GKEY(x,z,40));if(!l)return null;
  let found=false,bestD=1e9;
  for(let n=0;n<l.length;n++){
    const ch=l[n];
    if(x<ch.x0||x>ch.x1||z<ch.z0||z>ch.z1)continue;
    const t=ch.t,st=t.st,last=st.length-2;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
      const u=((x-A.x)*dx+(z-A.z)*dz)/l2;
      if((m==0?u<-.04:u<-.08)||(m==last?u>1.04:u>1.08))continue;
      const f=clamp(u,0,1),px=A.x+dx*f,pz=A.z+dz*f;
      const rx=lerp(A.rx,B.rx,f),rz=lerp(A.rz,B.rz,f),rl=Math.hypot(rx,rz)||1;
      const nrx=rx/rl,nrz=rz/rl,lat=(x-px)*nrx+(z-pz)*nrz,alat=Math.abs(lat);
      if(alat>t.hw+.4)continue;
      const ky=lerp(A.y,B.y,f);
      if(feet!==undefined&&!(feet>ky-3&&feet<ky+4.5))continue;
      const d=feet!==undefined?Math.abs(ky-feet):alat;
      if(!found||d<bestD){
        found=true;bestD=d;
        _tb.t=t;_tb.ky=ky;_tb.lat=lat;_tb.px=px;_tb.pz=pz;
        _tb.rx=nrx;_tb.rz=nrz;_tb.tx=nrz;_tb.tz=-nrx;
        _tb.s=lerp(A.s,B.s,f);_tb.hw=t.hw;
      }
    }
  }
  return found?_tb:null;
};

OTOYOL.tunelKot=function(x,z,feet){
  const b=OTOYOL.tunelBilgi(x,z,feet);
  return b?b.ky:null;
};

OTOYOL.tunelAgizMi=function(x,z){
  if(!OTOYOL.hazir||!OTOYOL.tGrid.size)return false;
  const l=OTOYOL.tGrid.get(GKEY(x,z,40));if(!l)return false;
  for(let n=0;n<l.length;n++){
    const ch=l[n];
    if(x<ch.x0-2||x>ch.x1+2||z<ch.z0-2||z>ch.z1+2)continue;
    const t=ch.t,st=t.st;
    if(st[ch.i0].s>t.a0+8&&st[ch.i1+1].s<t.tot-t.a1-8)continue;
    const lim=t.hw+2.2;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1];
      if(A.s>t.a0+8&&B.s<t.tot-t.a1-8)continue;
      const dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
      const u=((x-A.x)*dx+(z-A.z)*dz)/l2;
      if(u<-.1||u>1.1)continue;
      const f=clamp(u,0,1),s=lerp(A.s,B.s,f);
      if(s>t.a0+6&&s<t.tot-t.a1-6)continue;
      const px=A.x+dx*f,pz=A.z+dz*f,rx=lerp(A.rx,B.rx,f),rz=lerp(A.rz,B.rz,f);
      if(Math.abs((x-px)*rx+(z-pz)*rz)<=lim)return true;
    }
  }
  return false;
};

OTOYOL.tunelAgizGuncelle=function(x,z){
  if(KOY||!U.tunA||!U.tunB)return;
  const L=OTOYOL.agizlar,aU=U.tunA.value,bU=U.tunB.value;
  if(!L.length){for(let i=0;i<6;i++)bU[i].set(0,0,0,0);return}
  const sec=L.slice().sort((a,b)=>((a.x-x)**2+(a.z-z)**2)-((b.x-x)**2+(b.z-z)**2));
  const n=Math.min(6,sec.length);
  for(let i=0;i<n;i++){
    const a=sec[i];
    aU[i].set(a.x,a.z,a.tx,a.tz);
    bU[i].set(a.hw,a.boy,a.y0,a.egim);
  }
  for(let i=n;i<6;i++)bU[i].set(0,0,0,0);
};

OTOYOL.tunelKamKisit=function(t,p){
  const st=t.st,last=st.length-2;
  let bi=0,bf=0,bd2=1e18;
  for(let m=0;m<=last;m++){
    const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1;
    const f=clamp(((p.x-A.x)*dx+(p.z-A.z)*dz)/l2,0,1);
    const ex=p.x-A.x-dx*f,ez=p.z-A.z-dz*f,d2=ex*ex+ez*ez;
    if(d2<bd2){bd2=d2;bi=m;bf=f}
  }
  const A=st[bi],B=st[bi+1];
  const px=lerp(A.x,B.x,bf),pz=lerp(A.z,B.z,bf),ky=lerp(A.y,B.y,bf);
  const rx=lerp(A.rx,B.rx,bf),rz=lerp(A.rz,B.rz,bf),rl=Math.hypot(rx,rz)||1;
  const nrx=rx/rl,nrz=rz/rl,lat=(p.x-px)*nrx+(p.z-pz)*nrz,lim=Math.max(.4,t.hw-.4);
  if(Math.abs(lat)>lim){
    const dLat=Math.sign(lat)*lim-lat;
    p.x+=nrx*dLat;p.z+=nrz*dLat;
  }
  p.y=clamp(p.y,ky+.8,ky+5.6);
};

// hedef tüneldeyse ya da ağzının hemen içine bakılıyorsa kamerayı tünelde tut
OTOYOL.tunelKam=function(x,z,y,p){
  if(KOY||!OTOYOL.hazir)return false;
  const b=OTOYOL.tunelBilgi(x,z,y);let t=b&&b.t;
  if(!t){let bd=25;for(const a of OTOYOL.agizlar){const d=Math.hypot(x-a.x,z-a.z);if(d<bd&&(p.x-a.x)*a.tx+(p.z-a.z)*a.tz>0&&Math.abs(p.y-a.y0)<8){bd=d;t=a.t}}}
  if(!t)return false;
  OTOYOL.tunelKamKisit(t,p);return true;
};

/* ---------- Çok katmanlı köprü ve tünel zemin sorgusu ---------- */
OTOYOL.zemin=function(x,z,feet){
  if(!OTOYOL.hazir)return null;
  if(feet!==undefined&&OTOYOL.tGrid.size){
    const ty=OTOYOL.tunelKot(x,z,feet);
    if(ty!==null)return ty;
  }
  if(!OTOYOL.kGrid.size)return null;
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

// Yaklaşım rampası ve tünel portallarında tesviye sekisi erisin, yolun kalanı sekilenmeye devam etsin
OTOYOL.rampaPay=function(x,z){
  if(!OTOYOL.hazir||(!OTOYOL.rampalar.length&&!OTOYOL.agizlar.length))return 1;
  let f=1;
  for(const a of OTOYOL.yerUc||[]){const d=Math.hypot(x-a.x,z-a.z);if(d<80)f=Math.min(f,sm(20,80,d))}
  if(OTOYOL.agizlar.length){
    for(let i=0;i<OTOYOL.agizlar.length;i++){
      const a=OTOYOL.agizlar[i],d=Math.hypot(x-a.x,z-a.z);
      if(d<35)f=Math.min(f,sm(10,35,d));
    }
  }
  if(!OTOYOL.rampalar.length)return f;
  const ci=Math.floor(x/40),cj=Math.floor(z/40);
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

// Araba 2 m'ye kadar alttan tabliyeye çıkabiliyor: o yolun önüne de korkuluk konmaz
const ayniKot=(yol,y)=>y-yol<2.2&&yol-y<1.6;
// Nokta, aynı kottaki başka bir yolun üstünde mi? (ayrılan ve birleşen kolların korkuluğu öbür yolu kesmesin)
function baskaYolIci(x,z,y,own,pay=.35,karsi=false){
  const l=OTOYOL.kGrid.get(GKEY(x,z,40));
  if(l)for(let n=0;n<l.length;n++){
    const ch=l[n],k=ch.k;if(k===own||x<ch.x0||x>ch.x1||z<ch.z0||z>ch.z1)continue;
    const st=k.st;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1,u=((x-A.x)*dx+(z-A.z)*dz)/l2;
      if(u<-.02||u>1.02)continue;
      const t=clamp(u,0,1);
      if(Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<(karsi?2.6:k.hw+pay)&&ayniKot(lerp(A.y,B.y,t),y))return true;
    }
  }
  const g=rGrid.get(GKEY(x,z,40));
  if(g&&(ayniKot(zeminH(x,z),y)||ayniKot(H(x,z)+.1,y)))for(let i=0;i<g.length;i++){
    const s=g[i];if(s[5]>3||s.r&&s.r._kopru)continue;
    const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1);
    if(Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)<s[4]+pay)return true;
  }
  return false;
}

// Yanındaki karşı yön kolu: asfaltlar çakışıyorsa iki eksenin arası (orta bariyer oraya konur)
function karsiKol(q,s,own){
  const l=OTOYOL.kGrid.get(GKEY(q.x,q.z,40));let en=null;
  if(l)for(const ch of l){
    const k=ch.k;if(k===own)continue;const st=k.st;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1,u=((q.x-A.x)*dx+(q.z-A.z)*dz)/l2;
      if(u<-.02||u>1.02||(dx*q.tx+dz*q.tz)/Math.sqrt(l2)>-.9)continue;
      const t=clamp(u,0,1),lat=((A.x+dx*t-q.x)*q.rx+(A.z+dz*t-q.z)*q.rz)*s;
      if(lat>Math.max(5,own.hw+k.hw-2)&&lat<own.hw+k.hw+1.4&&Math.abs(lerp(A.y,B.y,t)-q.y)<1.6&&(!en||lat<en.lat))en={lat,k};
    }
  }
  return en;
}

// Altta (ya da birleşirken hemen yanında) başka bir köprü tabliyesi var mı? Ayak, istinat ve set onun içinden çıkmasın
function altKopVar(x,z,ust,own,pay=1.6){
  const l=OTOYOL.kGrid.get(GKEY(x,z,40));if(!l)return false;
  for(let n=0;n<l.length;n++){
    const ch=l[n],k=ch.k;if(KOY&&k===own||x<ch.x0-pay||x>ch.x1+pay||z<ch.z0-pay||z>ch.z1+pay)continue;
    const st=k.st;
    for(let m=ch.i0;m<=ch.i1;m++){
      const A=st[m],B=st[m+1],dx=B.x-A.x,dz=B.z-A.z,l2=dx*dx+dz*dz||1,u=((x-A.x)*dx+(z-A.z)*dz)/l2;
      if(u<-.05||u>1.05)continue;const t=clamp(u,0,1);
      if(Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<k.hw+pay&&lerp(A.y,B.y,t)<(k===own?ust-4:ust+.1))return true;// kendi altından geçen kol da sayılır
    }
  }
  return false;
}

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
  const betB=new Map();// beton tabliye, ayaklar, bariyerler, üstgeçitler (vertex-color)
  const tAsfB=new Map();// tünel tabanı asfaltı (yakın görünürlük)
  const tBetB=new Map();// tünel iç kemer ve ağız dış kabuğu (yakın görünürlük)
  const isikB=new Map();// tünel tavan ışıkları (emissive basic)
  const lambaL=[];     // otoyol aydınlatma direkleri

  const getAsf=(x,z,M=asfB)=>{
    const k=Math.floor(x/1000)+','+Math.floor(z/1000);let o=M.get(k);
    if(!o)M.set(k,o={p:[],u:[],c:[],i:[],x:(Math.floor(x/1000)+.5)*1000,z:(Math.floor(z/1000)+.5)*1000});
    return o;
  };

  /* --- A. Tüm yükseltilmiş köprüler, viyadükler ve yaklaşım rampaları --- */
  const tumKop=[...OTOYOL.kopruler,...OTOYOL.rampalar];

  // Yolların gerçekte sürüldüğü kot: her yol iki yönden yürünür; korkuluk bu şeritlerin içine konmaz
  const surus=new Map(),hucre=(x,z)=>Math.floor(x/40)*1000+Math.floor(z/40);
  // yolun kendi tabliyesi: aynı genişlik, eksende, koşut
  const kendi=(x,z,ux,uz,w,f)=>{let b=null;for(const c of OTOYOL.kGrid.get(hucre(x,z))||[]){const k=c.k;if(Math.abs(k.w-w)>.1)continue;
    for(let m=c.i0;m<=c.i1;m++){const A=k.st[m],B=k.st[m+1],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1,t=((x-A.x)*dx+(z-A.z)*dz)/l/l;
      if(t<-.05||t>1.05||Math.abs(dx*ux+dz*uz)/l<.9||Math.hypot(x-A.x-dx*t,z-A.z-dz*t)>1)continue;const y=lerp(A.y,B.y,clamp(t,0,1));
      if(b===null||(f===null?y>b:Math.abs(y-f)<Math.abs(b-f)))b=y}}return b};
  for(const r of YOL.L){
    if(r.c>3||r.halka||r.p.length<2)continue;
    for(const p of[r.p,[...r.p].reverse()]){
      let f=null,on=null;
      for(let i=1;i<p.length;i++){
        const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/3)),ux=(b[0]-a[0])/(L||1),uz=(b[1]-a[1])/(L||1);
        for(let j=0;j<n;j++){
          const x=lerp(a[0],b[0],j/n),z=lerp(a[1],b[1],j/n);
          if(!OTOYOL.kGrid.has(hucre(x,z))){f=on=null;continue}
          const y=kendi(x,z,ux,uz,r.w,f)??groundT(x,z,f===null?(r.br>0?undefined:H(x,z)+.3):f+.3),q={x,z,y,hw:r.w/2};f=y;
          if(on){const s=[on,q],k1=hucre(on.x,on.z),k2=hucre(x,z);for(const k of k1===k2?[k1]:[k1,k2])(surus.get(k)||surus.set(k,[]).get(k)).push(s)}
          on=q;
        }
      }
    }
  }
  const seritte=(x,z,y)=>{for(const[A,B]of surus.get(hucre(x,z))||[]){const dx=B.x-A.x,dz=B.z-A.z,t=clamp(((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1),0,1);
    if(Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<A.hw-.3&&Math.abs(lerp(A.y,B.y,t)-y)<.7)return true}return false};
  // Kocaeli: kendi üstüne kıvrılan tabliyede korkuluk noktası yapının öbür kolunun içinde mi
  const kendiIci=(x,z,y,k,s0)=>{if(KOY)return false;const st=k.st;for(const c of OTOYOL.kGrid.get(Math.floor(x/40)*1000+Math.floor(z/40))||[]){if(c.k!==k)continue;
    for(let m=c.i0;m<=c.i1;m++){const A=st[m],B=st[m+1];if(Math.abs(A.s-s0)<k.hw*2+4)continue;const dx=B.x-A.x,dz=B.z-A.z,t=clamp(((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz||1),0,1);
      if(Math.hypot(x-A.x-dx*t,z-A.z-dz*t)<k.hw-.3&&Math.abs(lerp(A.y,B.y,t)-y)<.7)return true}}return false};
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
          if(altKopVar(ax,az,A.y,k,.2)&&altKopVar(bx2,bz2,B.y,k,.2))continue;// birleşen kolun altında set yok
          const dar=altYolVar(tax,taz,1.5)||altYolVar(tbx,tbz,1.5)||altKopVar(tax,taz,A.y,k,.5)||altKopVar(tbx,tbz,B.y,k,.5);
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
            if(altYolVar(x0,z0,2.2)||altYolVar(x1,z1,2.2)||altKopVar(x0,z0,A.y,k,.3)||altKopVar(x1,z1,B.y,k,.3))continue;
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
        if(yuk>1.5&&![0,-hw,hw].some(e=>altYolVar(q.x+q.rx*e,q.z+q.rz*e,2.4)||altKopVar(q.x+q.rx*e,q.z+q.rz*e,q.y-.3,k))){
          kutuEkle(o,1.6,yuk+1.6,bw+.4,q.x,gY-.8+(yuk+1.6)*.5,q.z,0x83827c,0,Math.atan2(-q.tz,q.tx),0);
        }
      }

      // New Jersey beton yan bariyer + kop=1 çarpışma kutusu
      const segL=Math.hypot(B.x-A.x,B.z-A.z);
      // Kocaeli: çizgi kendi üstüne kıvrılan (yönü ters dönen) parçada korkuluk yolu enine keser, konmaz
      if(segL>.2&&(KOY||A.rx*B.rx+A.rz*B.rz>.3&&A.rx*st[i+1].rx+A.rz*st[i+1].rz>.3)){
        for(const s of[-1,1]){
          const kr=karsiKol(A,s,k)||karsiKol(B,s,k);let bE=hb;
          if(kr){if(kr.lat<k.hw+kr.k.hw||tumKop.indexOf(k)>tumKop.indexOf(kr.k))continue;bE=(kr.lat+k.hw-kr.k.hw)*.5+.2}// iki asfaltın sınırı: dar kol yüzünden geniş şeride girmesin
          const kapa=q=>{const x=q.x+q.rx*s*(bE-.2),z=q.z+q.rz*s*(bE-.2);return baskaYolIci(x,z,q.y,k,.35,!!kr)||q.s!==undefined&&kendiIci(x,z,q.y,k,q.s)||q.y-H(x+q.rx*s*3,z+q.rz*s*3)<3&&seritte(x,z,q.y)};
          // bitişik iki tabliye birbirine güvenip uçurum kenarını boş bırakmasın: sonra kurulan, yakında korkuluk yoksa koyar
          const acikta=q=>{const ex=q.x+q.rx*s*(hb-.2),ez=q.z+q.rz*s*(hb-.2),x=ex+q.rx*s*3,z=ez+q.rz*s*3;
            if(q.y-H(x,z)<3)return false;const y=OTOYOL.zemin(x,z,q.y+.5);if(y!==null&&q.y-y<2.4)return false;
            for(const o of bGrid.get(Math.floor(ex/40)*1000+Math.floor(ez/40))||[])if(o.bar&&Math.abs(o.y-q.y)<2&&Math.hypot(o.x-ex,o.z-ez)<3.4)return false;
            const no=tumKop.indexOf(k);for(const c of OTOYOL.kGrid.get(GKEY(ex,ez,40))||[])if(c.k!==k&&tumKop.indexOf(c.k)>no)for(let m=c.i0;m<=c.i1;m++){const p=c.k.st[m];if(Math.abs(p.y-q.y)<1.5&&Math.hypot(p.x-ex,p.z-ez)<c.k.hb+.5)return false}
            return true};
          if((kapa(A)||kapa(B)||kapa({x:(A.x+B.x)/2,z:(A.z+B.z)/2,y:(A.y+B.y)/2,rx:A.rx,rz:A.rz}))&&!acikta(A)&&!acikta(B))continue;
          const e0=s*(bE-.34),e1=s*(bE-.05);
          const a0=pt(A,e0,-.02),a1=pt(A,e1,-.02),a2=pt(A,e1,.90),a3=pt(A,e0+s*.12,.90);
          const b0=pt(B,e0,-.02),b1=pt(B,e1,-.02),b2=pt(B,e1,.90),b3=pt(B,e0+s*.12,.90);
          quadEkle(o,a3,a2,b2,b3,0xd2d1cc,true);
          if(s>0){quadEkle(o,a0,b0,b3,a3,0xc0bfb9,false);quadEkle(o,b1,a1,a2,b2,0xa2a19c,false)}
          else{quadEkle(o,b0,a0,a3,b3,0xc0bfb9,false);quadEkle(o,a1,b1,b2,a2,0xa2a19c,false)}
          {// kutu her parçada ayrı: açık bırakılan yere taşmasın
            const j2=i+1,C3=st[j2],dx2=C3.x-A.x,dz2=C3.z-A.z,l2=Math.hypot(dx2,dz2);
            if(l2>.4){
              const cx=(A.x+C3.x)*.5+lerp(A.rx,C3.rx,.5)*s*(bE-.18);
              const cz=(A.z+C3.z)*.5+lerp(A.rz,C3.rz,.5)*s*(bE-.18);
              const box=boxCollider(cx,cz,l2+.1,.36,Math.atan2(-dz2,dx2),Math.min(A.y,C3.y)-.05,1.25);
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
          if(altYolVar(px,pz,2.2)||altKopVar(px,pz,q.y,k))continue;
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
        if(yuk>1.2&&![0,-hw,hw].some(e=>altYolVar(q.x+q.rx*e,q.z+q.rz*e,2.5)||altKopVar(q.x+q.rx*e,q.z+q.rz*e,q.y-.3,k))){
          const o=getCh(betB,q.x,q.z),ry=Math.atan2(-q.tz,q.tx);
          kutuEkle(o,1.8,yuk+.85,bw+.2,q.x,gY-1.0+(yuk+.85)*.5,q.z,0x81807a,0,ry,0);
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
            if((h.bk===0||h.bk===3)&&!roadAt(refX,refZ)&&(KOY||![-1,0,1].some(u=>asfaltta(refX+tx*l*u,refZ+tz*l*u,.3)))&&!baskaYolIci(refX,refZ,yBase,null)&&!baskaYolIci(refX+tx*l,refZ+tz*l,yBase,null)&&!baskaYolIci(refX-tx*l,refZ-tz*l,yBase,null)){
              const o=getCh(betB,refX,refZ);
              kutuEkle(o,l+.35,.86,.52,refX,yBase+.40,refZ,0xc8c7c1,0,ry,0);
              kutuEkle(o,l+.35,.16,.24,refX,yBase+.88,refZ,0xdcdbd5,0,ry,0);
              if(i%2==0){
                const bx0=boxCollider(refX,refZ,l*1.9,.55,ry,yBase-.2,1.15);
                bx0.bar=1;bx0.kop=1;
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
    const nPer=Math.max(3,Math.min(10,Math.floor(en/5.6)));let ada=0;
    const aralik=en/nPer;
    const ry=gs.aci; // gişe genişlik ekseni açı boyunca
    const cs=Math.cos(ry),sn=Math.sin(ry);
    for(let i=0;i<=nPer;i++){
      const lx=-en*.5+i*aralik;
      if([-4.2,-2.8,-1.4,0,1.4,2.8,4.2].some(v=>{const x=gs.x+lx*cs+v*sn,z=gs.z-lx*sn+v*cs,q=asfaltta(x,z,.5);if(!q)return false;
        const dx=q[2]-q[0],dz=q[3]-q[1];return Math.abs(dx*cs-dz*sn)>.7*Math.hypot(dx,dz)||!!asfaltta(x,z,q[4]-2.2)}))continue;
      ada++;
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
    if(!ada)continue;// hiç ayağı kalmayan gişe (yol boyuna dönük) kurulmaz, çatı havada durmasın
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

  /* --- E. Gerçek Dağ Tünelleri (Korutepe, Gültepe, Hereke, O-7 Tünelleri) --- */
  const tunAdBul=(x,z)=>{
    let best='TÜNEL',bd=400;
    for(const t of OTOYOL.tuneller){
      const d=Math.min(Math.hypot(x-t.x0,z-t.z0),Math.hypot(x-t.x1,z-t.z1),Math.hypot(x-(t.x0+t.x1)*.5,z-(t.z0+t.z1)*.5));
      if(d<bd){bd=d;best=t.ad}
    }
    return best;
  };
  for(const t of OTOYOL.tunelL){
    const st=t.st,N=st.length,hw=t.hw,rw=t.rw,tot=t.tot,hWall=3.4,hTop=6.4;
    // Tünel asfalt tabanı (köprü tabliyesiyle aynı malzeme)
    let curA=null,prevA=0;
    for(let i=0;i<N;i++){
      const q=st[i],oA=getAsf(q.x,q.z,tAsfB);
      const emit=o=>{
        const s=o.p.length/3;
        for(const e of[-hw,0,hw]){
          const x=q.x+q.rx*e,z=q.z+q.rz*e;
          o.p.push(x,q.y,z);o.u.push(e,q.s);o.c.push(t.c,rw,0);
        }
        return s;
      };
      const bag=(o,a,b)=>{for(let j=0;j<2;j++)o.i.push(a+j,a+j+1,b+j,a+j+1,b+j+1,b+j)};
      if(curA&&curA!==oA){const s=emit(curA);bag(curA,prevA,s);prevA=emit(oA)}
      else{const s=emit(oA);if(curA)bag(oA,prevA,s);prevA=s}
      curA=oA;
    }
    // Nal kemer kesit profili (7 nokta: sol taban -> duvar -> kemer -> tavan -> sağ)
    const prof=[
      [-hw,-.4],[-hw,hWall],[-hw*.72,hTop-.65],[0,hTop],[hw*.72,hTop-.65],[hw,hWall],[hw,-.4]
    ];
    const icRenk=[0xddddda,0x6e7174,0x585b5f,0x585b5f,0x6e7174,0xddddda];
    const disRenk=0x76756e;
    for(let i=0;i<N-1;i++){
      const A=st[i],B=st[i+1],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz);if(l<.5)continue;
      const mx=(A.x+B.x)*.5,mz=(A.z+B.z)*.5,o=getCh(tBetB,mx,mz);
      const disKabuk=A.s<=t.a0+8||B.s>=tot-t.a1-8;
      for(let k=0;k<prof.length-1;k++){
        const p0=prof[k],p1=prof[k+1];
        // İç tünel duvarı (normaller içeri bakar)
        const A0=[A.x+A.rx*p0[0],A.y+p0[1],A.z+A.rz*p0[0]];
        const A1=[A.x+A.rx*p1[0],A.y+p1[1],A.z+A.rz*p1[0]];
        const B0=[B.x+B.rx*p0[0],B.y+p0[1],B.z+B.rz*p0[0]];
        const B1=[B.x+B.rx*p1[0],B.y+p1[1],B.z+B.rz*p1[0]];
        quadEkle(o,A0,B0,B1,A1,icRenk[k],false);
        // Dış beton kabuk yalnız ağız bölgesi + 8 m boyunca
        if(disKabuk){
          const d0x=Math.sign(p0[0])*.65,d1x=Math.sign(p1[0])*.65;
          const d0y=p0[1]>hWall?.65:0,d1y=p1[1]>hWall?.65:0;
          const OA0=[A.x+A.rx*(p0[0]+d0x),A.y+p0[1]+d0y,A.z+A.rz*(p0[0]+d0x)];
          const OA1=[A.x+A.rx*(p1[0]+d1x),A.y+p1[1]+d1y,A.z+A.rz*(p1[0]+d1x)];
          const OB0=[B.x+B.rx*(p0[0]+d0x),B.y+p0[1]+d0y,B.z+B.rz*(p0[0]+d0x)];
          const OB1=[B.x+B.rx*(p1[0]+d1x),B.y+p1[1]+d1y,B.z+B.rz*(p1[0]+d1x)];
          quadEkle(o,OA1,OB1,OB0,OA0,disRenk,false);
        }
      }
      // yamaçtan dışarıda kalan boru boşlukta durmasın: iki yanda zemine inen beton duvar
      for(const s of[-1,1]){
        const e=s*(hw+.5),ust=q=>[q.x+q.rx*e,q.y-.4,q.z+q.rz*e];
        const a=ust(A),b=ust(B),ga=zeminH(a[0],a[2]),gb=zeminH(b[0],b[2]);
        if(a[1]-ga<.6&&b[1]-gb<.6||altYolVar(mx+A.rx*e,mz+A.rz*e,1))continue;
        const a2=[a[0],Math.min(a[1],ga-1.5),a[2]],b2=[b[0],Math.min(b[1],gb-1.5),b[2]];
        quadEkle(o,a,b,b2,a2,0x81807a,false);quadEkle(o,b,a,a2,b2,0x81807a,false);
      }
      // Her ~18 m'de bir tavan parlak LED aydınlatma şeridi
      if(i%3==1){
        const oi=getCh(isikB,mx,mz),yA=A.y+hTop-.16,yB=B.y+hTop-.16;
        const lx0=[A.x+A.rx*-.45,yA,A.z+A.rz*-.45],lx1=[A.x+A.rx*.45,yA,A.z+A.rz*.45];
        const rx0=[B.x+B.rx*-.45,yB,B.z+B.rz*-.45],rx1=[B.x+B.rx*.45,yB,B.z+B.rz*.45];
        quadEkle(oi,lx0,rx0,rx1,lx1,0xfff3cf,false);
      }
      // İç duvar çarpışma kutuları (kop=1, bar=1: üstteki dağı etkilemez)
      const ry=Math.atan2(-dz,dx),rxM=(A.rx+B.rx)*.5,rzM=(A.rz+B.rz)*.5,rlM=Math.hypot(rxM,rzM)||1;
      const ky=Math.min(A.y,B.y);
      for(const s of[-1,1]){
        const wx=mx+(rxM/rlM)*s*(hw+.275),wz=mz+(rzM/rlM)*s*(hw+.275);
        const bx0=boxCollider(wx,wz,l+.20,.55,ry,ky-.2,hWall);
        bx0.kop=1;bx0.bar=1;bx0.tun=1;
      }
    }
    // Giriş & Çıkış beton portalları + yeşil/sarı tünel adı tabelası
    const adT=tunAdBul(st[0].x,st[0].z);
    const txT=tunelTabelaTex(adT,tot),matT=new THREE.MeshLambertMaterial({map:txT});
    for(const[idx,dir]of[[0,1],[N-1,-1]]){
      const q=st[idx],qn=st[idx+dir];
      const dx=qn.x-q.x,dz=qn.z-q.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
      const y0=q.y,g=new THREE.Group(),pl=[];
      // Portal alın duvarı (üst kiriş + iki yan beton kanat)
      bx(pl,hw*2+3.6,2.6,1.2,0,hTop+1.1,0,0x92918b);
      // kemerle kiriş arasındaki köşeler kapalı, arkası görünmesin
      {const kg=new THREE.PlaneGeometry(1,1,4,1),kp=kg.attributes.position;[[-hw,hWall],[-hw*.72,hTop-.65],[0,hTop],[hw*.72,hTop-.65],[hw,hWall]].forEach(([x,y],i)=>{kp.setXYZ(i,x,hTop+.1,0);kp.setXYZ(i+5,x,y,0)});put(pl,kg,0,0,-.3,0x92918b,0,Math.PI);put(pl,kg,0,0,-.3,0x92918b)}
      for(const s of[-1,1]){
        bx(pl,1.9,hTop+2.4,1.3,s*(hw+1.05),(hTop+2.4)*.5-.4,0,0x84837d);
        bx(pl,.45,3.2,.18,s*(hw+.15),1.6,-.66,0xf2c21a);// sarı-siyah kenar işareti
      }
      g.add(mesh(pl));
      const tb=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(hw*1.7,7.6),1.9),matT);
      tb.position.set(0,hTop+1.1,-.66);tb.rotation.y=Math.PI;
      g.add(tb);
      g.position.set(q.x,y0,q.z);
      g.rotation.y=Math.atan2(ux,uz);
      g.matrixAutoUpdate=false;g.updateMatrix();scene.add(g);
      OTOYOL.parca.push({m:g,x:q.x,z:q.z,far:1400});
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
  for(const[M,far]of[[asfB,3800],[tAsfB,1500]])for(const o of M.values()){
    if(!o.p.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.p.map((_,i)=>i%3==1?1:0),3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));
    g.setAttribute('cls',new THREE.Float32BufferAttribute(o.c,3));
    g.setIndex(o.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,aMat);m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);
    if(M===tAsfB)OTOYOL.parca.push({m,x:o.x,z:o.z,far});
    else cells.push({yol:1,I:m,x:o.x,z:o.z,min:0,far});
  }
  const bMat=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.35);
  for(const[M,far,golge]of[[betB,2600,true],[tBetB,1500,false]])for(const o of M.values()){
    if(!o.p.length)continue;
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));
    g.setIndex(o.i);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,bMat);m.castShadow=golge;m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m);
    if(M===tBetB)OTOYOL.parca.push({m,x:o.x,z:o.z,far});
    else cells.push({yol:1,I:m,x:o.x,z:o.z,min:0,far});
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
    OTOYOL.tick=lambaTik();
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
  // ağlar kuruldu: çizim dizileri bırakılır (tick bu kapsamı canlı tutuyor)
  for(const M of[surus,asfB,tAsfB,betB,tBetB,isikB])M.clear();lambaL.length=0;
};
})();
