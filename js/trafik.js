// Trafik: ana yollar, çarşı ve köy yolları, park hâlindeki araçlar.
'use strict';
window.TRDUR=window.TRDUR||[];
const traf=[],TRH={},TRK=[
  ['taksi',0],['taksi',1],['taksi',2],['taksi',3],['taksi',4],
  ['sari',0],['kamyonet',0],['kamyonet',1],['minibus',0],['kamyon',0],['kamyon',1],['traktor',1]
];
const TR={w:0,kal:-1,merk:[],koy:[],parkY:null,parkL:[],durTemiz:0,en:[],aday:[],ap:[],gobIc:[],silT:new Map(),cd:new V3,
  p0:[0,0],p1:[0,0],p2:[0,0],q0:{x:0,z:0,h:0,hw:3,off:1.5},qa:{x:0,z:0,h:0,hw:3,off:1.5},qb:{x:0,z:0,h:0,hw:3,off:1.5},qc:{x:0,z:0,h:0,hw:3,off:1.5},qd:{x:0,z:0,h:0,hw:3,off:1.5},qn:{x:0,z:0,h:0,hw:3,off:1.5}};
const TR_DON=6;// uçtaki dönüş bölgesi (m)

/* ---------- yol uzunluğu ve örnekleme ---------- */
function trDiz(p){const a=new Float64Array(p.length);for(let i=1;i<p.length;i++)a[i]=a[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return a}
function trAt(p,a,s,out){
  const n=p.length-1;if(s<=0){out[0]=p[0][0];out[1]=p[0][1];return out}if(s>=a[n]){out[0]=p[n][0];out[1]=p[n][1];return out}
  let i=0,j=n;while(j-i>1){const m=i+j>>1;if(a[m]<=s)i=m;else j=m}
  const t=(s-a[i])/(a[j]-a[i]||1);out[0]=lerp(p[i][0],p[j][0],t);out[1]=lerp(p[i][1],p[j][1],t);return out
}
function at(ch,s){if(!ch.a)ch.a=trDiz(ch.p);const o=[0,0];return trAt(ch.p,ch.a,s,o)}
function trHwAt(hw,a,s){
  const n=hw.length-1;if(s<=0)return hw[0];if(s>=a[n])return hw[n];
  let i=0,j=n;while(j-i>1){const m=i+j>>1;if(a[m]<=s)i=m;else j=m}
  return lerp(hw[i],hw[j],(s-a[i])/(a[j]-a[i]||1))
}
// yol eni yettiğince karşı şeritlerin arası en az 2,3 m olsun (yarım şerit >= 1,18 m)
const trSerit=(hw,cl)=>cl==0?clamp(hw*.45,1.40,2.05):Math.min(Math.max(.90,hw-.32),clamp(hw*.50,1.18,1.85));
const trPer=ch=>ch.tek?ch.len:2*ch.len;

/* ---------- şehir ve köy merkezleri ---------- */
function trMerkezKur(){
  TR.merk=[];TR.koy=[];
  if(KOY){
    TR.merk.push({x:-4589,z:1339,r:1500,pr:1300});
    for(const p of W.places)if(p[3]!='town')TR.koy.push({x:p[0],z:-p[1]});
    TR.koy.push({x:0,z:0});
  }else{
    const tw=W.places.filter(p=>p[3]=='town');
    if(tw.length){
      for(const p of tw)TR.merk.push({x:p[0],z:-p[1],r:600,pr:600});
      for(const p of W.places)if(p[3]!='town')TR.koy.push({x:p[0],z:-p[1]});
    }else for(const p of W.places)TR.merk.push({x:p[0],z:-p[1],r:600,pr:600});
  }
}
function trMerkezde(x,z,park){
  for(let i=0;i<TR.merk.length;i++){const m=TR.merk[i],r=park?m.pr:m.r,dx=x-m.x,dz=z-m.z;if(dx*dx+dz*dz<=r*r)return true}
  return false
}
function trIcMerkez(x,z){// merkezin 250 m içi (göbek çevresi)
  for(let i=0;i<TR.merk.length;i++){const m=TR.merk[i],dx=x-m.x,dz=z-m.z;if(dx*dx+dz*dz<=62500)return true}
  return false
}

/* ---------- zincir yardımcıları ---------- */
function trBbox(p){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<p.length;i++){const q=p[i];if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]}return{x0,x1,z0,z1}}
function trHwOlc(p,def){const hw=new Float32Array(p.length);for(let i=0;i<p.length;i++){const r=roadAt(p[i][0],p[i][1]);hw[i]=r?r[4]:def}return hw}
function trKirp(p,hw,bas,kes){// göbekten önce dönmek için uçtan kısalt
  const n=p.length;if(n<2)return 0;const a=trDiz(p),L=a[n-1];if(L<=kes+20)return 0;
  if(bas){
    let i=0;while(i<n-1&&a[i+1]<kes)i++;
    const t=(kes-a[i])/(a[i+1]-a[i]||1);
    const nx=[lerp(p[i][0],p[i+1][0],t),lerp(p[i][1],p[i+1][1],t)],nh=lerp(hw[i],hw[i+1],t);
    p.splice(0,i+1,nx);hw.splice(0,i+1,nh);
  }else{
    const hedef=L-kes;let i=n-2;while(i>0&&a[i]>hedef)i--;
    const t=(hedef-a[i])/(a[i+1]-a[i]||1);
    const nx=[lerp(p[i][0],p[i+1][0],t),lerp(p[i][1],p[i+1][1],t)],nh=lerp(hw[i],hw[i+1],t);
    p.splice(i+1,n-i-1,nx);hw.splice(i+1,n-i-1,nh);
  }
  return kes;
}
function trGobekBul(q){for(let i=0;i<GOB.length;i++){const g=GOB[i],r=g.R+g.w/2+2.5,dx=q[0]-g.x,dz=q[1]-g.z;if(dx*dx+dz*dz<r*r)return g}return null}
function trGobekYay(g,q1,q2,a1,a2){// tek şerit (dünya yarıçapı g.R), saat yönünün tersi (açı azalır)
  let da=((a2-a1)%TAU+TAU)%TAU-TAU;if(da>-.25)da-=TAU;
  const w=g.w/2,offR=trSerit(w,1),rArc=Math.max(g.ic+.4,g.R-offR),pts=[];
  const T1=Math.hypot(q1[0]-g.x,q1[1]-g.z),T2=Math.hypot(q2[0]-g.x,q2[1]-g.z);
  if(T1>rArc+.4)pts.push([g.x+Math.cos(a1+da*.04)*lerp(T1,rArc,.58),g.z+Math.sin(a1+da*.04)*lerp(T1,rArc,.58)]);
  const adim=Math.max(8,Math.round(Math.abs(da)*g.R/2.8));
  for(let i=1;i<adim;i++){const a=a1+da*(i/adim);pts.push([g.x+Math.cos(a)*rArc,g.z+Math.sin(a)*rArc])}
  if(T2>rArc+.4)pts.push([g.x+Math.cos(a2-da*.04)*lerp(T2,rArc,.58),g.z+Math.sin(a2-da*.04)*lerp(T2,rArc,.58)]);
  return{pts,hw:w}
}
function trUcYon(p,son){// uçtan içeri ya da dışarı doğru ~4 m'lik birim teğet
  const n=p.length;let x0,z0,x1,z1,top=0;
  if(!son){x0=p[0][0];z0=p[0][1];x1=p[1][0];z1=p[1][1];for(let i=1;i<n;i++){top+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);x1=p[i][0];z1=p[i][1];if(top>=4)break}}
  else{x0=p[n-1][0];z0=p[n-1][1];x1=p[n-2][0];z1=p[n-2][1];for(let i=n-2;i>=0;i--){top+=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);x1=p[i][0];z1=p[i][1];if(top>=4)break}}
  const dx=x1-x0,dz=z1-z0,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l]
}

/* ---------- sıfır bellekli dönük kutu kesişim hesabı (kutuKes ile birebir aynı eksenler) ---------- */
function trKutuKes(ax,az,ay,aw,al,bx,bz,by,bw,bl){
  const dx=ax-bx,dz=az-bz,sa=Math.sin(ay),ca=Math.cos(ay),sb=Math.sin(by),cb=Math.cos(by);
  const c1=Math.abs(sa*sb+ca*cb),c2=Math.abs(ca*sb-sa*cb);
  let en=al+bl*c1+bw*c2-Math.abs(dx*sa+dz*ca);if(en<=0)return 0;
  let o=aw+bl*c2+bw*c1-Math.abs(dx*ca-dz*sa);if(o<=0)return 0;if(o<en)en=o;
  o=bl+al*c1+aw*c2-Math.abs(dx*sb+dz*cb);if(o<=0)return 0;if(o<en)en=o;
  o=bw+al*c2+aw*c1-Math.abs(dx*cb-dz*sb);if(o<=0)return 0;
  return o<en?o:en;
}

/* ---------- 0. sınıf bölünmüş yol kontrolü, 1. ve 2. sınıf zincir ekleme ---------- */
function trBolunmus(){
  chains.forEach(ch=>{ch.cl=0;ch.a=trDiz(ch.p);ch.len=ch.a[ch.a.length-1];ch.hw=trHwOlc(ch.p,4.5);ch.w=ch.hw[ch.hw.length>>1]*2;ch.gobs=[];Object.assign(ch,trBbox(ch.p))});
  chains.sort((a,b)=>Math.round((b.len-a.len)*10)||Math.round((a.p[0][0]-b.p[0][0])*10)||Math.round((a.p[0][1]-b.p[0][1])*10));
  const p0=[0,0],pa=[0,0],pb=[0,0];
  for(let i=0;i<chains.length;i++){
    const A=chains[i];let top=0,bol=0;
    for(let s=30;s<A.len-30;s+=30){
      trAt(A.p,A.a,s,p0);trAt(A.p,A.a,s-3,pa);trAt(A.p,A.a,s+3,pb);
      let tx=pb[0]-pa[0],tz=pb[1]-pa[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;top++;
      let var_=0;
      for(let j=0;j<chains.length&&!var_;j++){
        if(j==i)continue;const B=chains[j];
        if(p0[0]<B.x0-45||p0[0]>B.x1+45||p0[1]<B.z0-45||p0[1]>B.z1+45)continue;
        const bp=B.p;
        for(let m=0;m<bp.length-1;m++){
          const x1=bp[m][0],z1=bp[m][1],dx=bp[m+1][0]-x1,dz=bp[m+1][1]-z1,l2=dx*dx+dz*dz;if(l2<1e-4)continue;
          let t=((p0[0]-x1)*dx+(p0[1]-z1)*dz)/l2;if(t<0)t=0;else if(t>1)t=1;
          const ex=p0[0]-x1-dx*t,ez=p0[1]-z1-dz*t,d2=ex*ex+ez*ez;
          if(d2>=121&&d2<=1764){const dt=dx*tx+dz*tz;if(dt<0&&dt*dt>.4225*l2){var_=1;break}}
        }
      }
      if(var_)bol++;
    }
    A.tek=top>0&&bol/top>.45;
  }
}

function trZincirEkle(){
  if(!YOL)return;
  const parcalar=[];
  for(const r of YOL.L){
    if((r.c!=1&&r.c!=2)||r.halka||r.p.length<2)continue;
    const a=trDiz(r.p),l=a[a.length-1];if(l<1)continue;
    parcalar.push({c:r.c,w:r.w,p:r.p,l,u0:r.p[0],u1:r.p[r.p.length-1],t0:trUcYon(r.p,false),t1:trUcYon(r.p,true)});
  }
  parcalar.sort((a,b)=>a.c-b.c||Math.round((b.l-a.l)*10)||Math.round((a.u0[0]-b.u0[0])*10)||Math.round((a.u0[1]-b.u0[1])*10));
  const uGrid=new Map(),gMap=new Map(),ekU=(pt,seg,uc)=>{
    const k=Math.floor(pt[0]/4)*100000+Math.floor(pt[1]/4);(uGrid.get(k)||uGrid.set(k,[]).get(k)).push([seg,uc]);
    const g=trGobekBul(pt);if(g)(gMap.get(g)||gMap.set(g,[]).get(g)).push([seg,uc,Math.atan2(pt[1]-g.z,pt[0]-g.x)])
  };
  for(const s of parcalar){ekU(s.u0,s,0);ekU(s.u1,s,1)}
  const used=new Set(),ekler=[];
  const tersParca=L=>{const r=[];for(let i=L.length-1;i>=0;i--){const o=L[i];r.push(o.tip=='yol'?{tip:'yol',p:[...o.p].reverse(),w:o.w,c:o.c,l:o.l}:{tip:'gob',g:o.g,q1:o.q2,q2:o.q1,a1:o.a2,a2:o.a1})}return r};
  const uzat=L=>{
    for(let ad=0;ad<240;ad++){
      const son=L[L.length-1],uc=son.p[son.p.length-1],tG=trUcYon(son.p,true),fx=-tG[0],fz=-tG[1];
      const ci=Math.floor(uc[0]/4),cj=Math.floor(uc[1]/4);let iyi=null,ip=-1e9;
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        const l=uGrid.get((ci+a)*100000+cj+b);if(!l)continue;
        for(const[seg,u]of l){
          if(used.has(seg))continue;
          const pt=u?seg.u1:seg.u0,ex=pt[0]-uc[0],ez=pt[1]-uc[1],d2=ex*ex+ez*ez;if(d2>2.25)continue;
          const tt=u?seg.t1:seg.t0,dot=fx*tt[0]+fz*tt[1];if(dot<.25)continue;
          const puan=dot+(seg.c==son.c?.35:0)-Math.sqrt(d2)*.05;
          if(puan>ip){ip=puan;iyi=[seg,u]}
        }
      }
      if(iyi){const[seg,u]=iyi;used.add(seg);L.push({tip:'yol',p:u?[...seg.p].reverse():[...seg.p],w:seg.w,c:seg.c,l:seg.l});continue}
      const g=trGobekBul(uc);if(!g)break;
      const a1=Math.atan2(uc[1]-g.z,uc[0]-g.x),gl=gMap.get(g)||[];let giyi=null,gp=-1e9;
      for(const[seg,u,a2]of gl){
        if(used.has(seg))continue;
        const fark=Math.abs(wrap(a2-(a1+Math.PI)));if(fark>.85)continue;
        const tt=u?seg.t1:seg.t0,rx=Math.cos(a2),rz=Math.sin(a2);if(tt[0]*rx+tt[1]*rz<.25)continue;
        const puan=-fark+(seg.c==son.c?.4:0);
        if(puan>gp){gp=puan;giyi=[seg,u,a2]}
      }
      if(!giyi)break;
      const[seg,u,a2]=giyi;used.add(seg);
      L.push({tip:'gob',g,q1:uc,q2:u?seg.u1:seg.u0,a1,a2},{tip:'yol',p:u?[...seg.p].reverse():[...seg.p],w:seg.w,c:seg.c,l:seg.l});
    }
  };
  for(const s of parcalar){
    if(used.has(s))continue;used.add(s);
    let L=[{tip:'yol',p:[...s.p],w:s.w,c:s.c,l:s.l}];
    uzat(L);L=tersParca(L);uzat(L);L=tersParca(L);
    while(L.length>2&&L[1].tip=='gob'&&L[0].l<16)L.splice(0,2);
    while(L.length>2&&L[L.length-2].tip=='gob'&&L[L.length-1].l<16)L.splice(L.length-2,2);
    let gobVar=false,l1=0,l2=0;
    for(const o of L){if(o.tip=='gob')gobVar=true;else if(o.c==1)l1+=o.l;else l2+=o.l}
    const birlestir=liste=>{
      const P=[],HW=[],GB=[];let top=0;
      const ek=(pt,hw)=>{if(P.length){const pr=P[P.length-1],ex=pt[0]-pr[0],ez=pt[1]-pr[1],dl2=ex*ex+ez*ez;if(dl2<.0225){HW[HW.length-1]=Math.min(HW[HW.length-1],hw);return}top+=Math.sqrt(dl2)}P.push(pt);HW.push(hw)};
      for(const o of liste){
        if(o.tip=='yol'){const hw=o.w/2;for(let i=0;i<o.p.length;i++)ek(o.p[i],hw)}
        else{
          const s0=top,y=trGobekYay(o.g,o.q1,o.q2,o.a1,o.a2);
          for(const pt of y.pts)ek(pt,y.hw);
          GB.push({gi:GOB.indexOf(o.g),s0,s1:top+Math.hypot(o.q2[0]-P[P.length-1][0],o.q2[1]-P[P.length-1][1]),aIn:o.a1,aOut:o.a2});
        }
      }
      return[P,HW,GB];
    };
    const[P,HW,GBF]=birlestir(L);if(P.length<2)continue;
    let PR=null,HWR=null,GBR=[];
    if(gobVar){const q=birlestir(tersParca(L));PR=q[0];HWR=q[1];GBR=q[2]}
    let kBas=0,kRBas=0;
    if(trGobekBul(P[0])){kBas=trKirp(P,HW,true,8);if(PR)trKirp(PR,HWR,false,8)}
    if(trGobekBul(P[P.length-1])){trKirp(P,HW,false,8);if(PR)kRBas=trKirp(PR,HWR,true,8)}
    const a=trDiz(P),len=a[a.length-1];if(len<250)continue;
    const ch={p:P,a,len,hw:new Float32Array(HW),cl:l1>=l2?1:2,tek:false,w:HW[HW.length>>1]*2,gobs:[],...trBbox(P)};
    if(PR&&PR.length>1){ch.pr=PR;ch.ar=trDiz(PR);ch.lenR=ch.ar[ch.ar.length-1];ch.hwr=new Float32Array(HWR)}
    // her göbek geçişinin döngü (u) aralığını ve çıkış kolunu sakla
    const D=TR_DON;
    for(const gb of GBF){
      const s0=gb.s0-kBas,s1=gb.s1-kBas;if(s0>D&&s1<len-D)ch.gobs.push({gi:gb.gi,s0,s1,aIn:gb.aIn,aOut:gb.aOut});
    }
    if(ch.pr)for(const gb of GBR){
      const sr0=gb.s0-kRBas,sr1=gb.s1-kRBas,pay=ch.lenR-2*D;
      if(pay>1&&sr0>D&&sr1<ch.lenR-D){
        const u0=len+D+(sr0-D)/pay*(len-2*D),u1=len+D+(sr1-D)/pay*(len-2*D);
        ch.gobs.push({gi:gb.gi,s0:u0,s1:u1,aIn:gb.aIn,aOut:gb.aOut});
      }
    }
    ekler.push(ch);
  }
  ekler.sort((a,b)=>a.cl-b.cl||Math.round((b.len-a.len)*10)||Math.round((a.p[0][0]-b.p[0][0])*10)||Math.round((a.p[0][1]-b.p[0][1])*10));
  for(const ch of ekler)chains.push(ch);
}

function trZincirAyarla(){
  const pt=[0,0];
  chains.forEach((ch,c)=>{
    let merN=0,top=0;
    for(let s=0;s<=ch.len;s+=40){trAt(ch.p,ch.a,s,pt);top++;if(trMerkezde(pt[0],pt[1],false))merN++}
    ch.mer=merN>0;ch.merTam=top>0&&merN/top>.6;
    const L=trPer(ch);
    let ara=ch.cl==0?340:ch.mer?160:ch.cl==1?420:840;// araçlar arası ortalama yol (m)
    ch.ara=ara;ch.n=Math.max(ch.tek?1:2,Math.round(L/ara));
    ch.vc=ch.cl==0?(70+25*karma(c,7))/3.6:ch.cl==1&&!ch.merTam?(45+15*karma(c,7))/3.6:(28+12*karma(c,7))/3.6;
    // göbek çıkış noktalarını önceden hesapla
    for(const gb of ch.gobs){
      trYer(ch,gb.s1+5,TR.q0);gb.exX=TR.q0.x;gb.exZ=TR.q0.z;gb.exFx=-Math.sin(TR.q0.h);gb.exFz=-Math.cos(TR.q0.h);
    }
  });
}

/* ---------- konum, yön, saat ve tür hesabı ---------- */
function trNokta(ch,u,out,ken=0){// şeritteki dünya konumu; ken: dar yolda kenara yanaşma payı
  const L=trPer(ch);u=((u%L)+L)%L;
  const p0=TR.p0,p1=TR.p1,p2=TR.p2,len=ch.len;
  if(ch.tek){
    trAt(ch.p,ch.a,u,p0);trAt(ch.p,ch.a,Math.max(0,u-1.5),p1);trAt(ch.p,ch.a,Math.min(len,u+1.5),p2);
    let tx=p2[0]-p1[0],tz=p2[1]-p1[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const hw=trHwAt(ch.hw,ch.a,u),off=trSerit(hw,0),o=off+Math.min(ken,Math.max(0,hw-off-.22));
    out.x=p0[0]-tz*o;out.z=p0[1]+tx*o;out.hw=hw;out.off=o;return out;
  }
  const D=TR_DON;
  if(u>=D&&u<=len-D){
    trAt(ch.p,ch.a,u,p0);trAt(ch.p,ch.a,u-1.5,p1);trAt(ch.p,ch.a,u+1.5,p2);
    let tx=p2[0]-p1[0],tz=p2[1]-p1[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const hw=trHwAt(ch.hw,ch.a,u),off=trSerit(hw,ch.cl),o=off+Math.min(ken,Math.max(0,hw-off-.22));
    out.x=p0[0]-tz*o;out.z=p0[1]+tx*o;out.hw=hw;out.off=o;return out;
  }
  if(u>len-D&&u<len+D){
    const th=((u-(len-D))/(2*D))*Math.PI,s=len-D+Math.sin(th)*D;
    trAt(ch.p,ch.a,s,p0);trAt(ch.p,ch.a,Math.max(0,s-1.5),p1);trAt(ch.p,ch.a,Math.min(len,s+1.5),p2);
    let tx=p2[0]-p1[0],tz=p2[1]-p1[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const hw=trHwAt(ch.hw,ch.a,s),off=trSerit(hw,ch.cl),lat=Math.cos(th)*off;
    out.x=p0[0]-tz*lat;out.z=p0[1]+tx*lat;out.hw=hw;out.off=off;return out;
  }
  if(u>=len+D&&u<=L-D){
    if(ch.pr){
      const sr=lerp(D,ch.lenR-D,(u-(len+D))/(len-2*D));
      trAt(ch.pr,ch.ar,sr,p0);trAt(ch.pr,ch.ar,Math.max(0,sr-1.5),p1);trAt(ch.pr,ch.ar,Math.min(ch.lenR,sr+1.5),p2);
      let tx=p2[0]-p1[0],tz=p2[1]-p1[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
      const hw=trHwAt(ch.hwr,ch.ar,sr),off=trSerit(hw,ch.cl),o=off+Math.min(ken,Math.max(0,hw-off-.22));
      out.x=p0[0]-tz*o;out.z=p0[1]+tx*o;out.hw=hw;out.off=o;return out;
    }
    const s=L-u;
    trAt(ch.p,ch.a,s,p0);trAt(ch.p,ch.a,s-1.5,p1);trAt(ch.p,ch.a,s+1.5,p2);
    let tx=p2[0]-p1[0],tz=p2[1]-p1[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
    const hw=trHwAt(ch.hw,ch.a,s),off=trSerit(hw,ch.cl),o=off+Math.min(ken,Math.max(0,hw-off-.22));
    out.x=p0[0]+tz*o;out.z=p0[1]-tx*o;out.hw=hw;out.off=o;return out;
  }
  const du=u<D?u+D:u-(L-D),th=(du/(2*D))*Math.PI,s=D-Math.sin(th)*D;
  trAt(ch.p,ch.a,s,p0);trAt(ch.p,ch.a,Math.max(0,s-1.5),p1);trAt(ch.p,ch.a,Math.min(len,s+1.5),p2);
  let tx=p2[0]-p1[0],tz=p2[1]-p1[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
  const hw=trHwAt(ch.hw,ch.a,s),off=trSerit(hw,ch.cl),lat=-Math.cos(th)*off;
  out.x=p0[0]-tz*lat;out.z=p0[1]+tx*lat;out.hw=hw;out.off=off;return out;
}
// göbeğe giriş ve çıkışta şerit çizgisi köşede kendi üstüne katlanıyordu; araç orada ters döner, bekleyene takılıp göbeği kilitlerdi.
// Köşenin iki yanı yumuşak bir eğriyle bağlanır.
function trYumusat(ch){
  const Y=[];for(const gb of ch.gobs||[])for(const c of[0,1]){const j=c?gb.s1:gb.s0,w=Math.min(10,(gb.s1-gb.s0)/2-.5),a=j-(c?w:5),b=j+(c?5:w);if(w<2)continue;// halkaya katılma payı 10 m'yi bulur
    const A={},B={};trHam(ch,a,A,0);trHam(ch,b,B,0);const k=Math.hypot(B.x-A.x,B.z-A.z)*.40;
    Y.push({a,b,X:[A.x,A.x-Math.sin(A.h)*k,B.x+Math.sin(B.h)*k,B.x],Z:[A.z,A.z-Math.cos(A.h)*k,B.z+Math.cos(B.h)*k,B.z]})}
  return ch.yum=Y}
function trYer(ch,u,out,ken=0){
  trHam(ch,u,out,ken);const Y=ch.yum||trYumusat(ch);
  for(let i=0;i<Y.length;i++){const y=Y[i];if(u<=y.a||u>=y.b)continue;
    const t=(u-y.a)/(y.b-y.a),v=1-t,p=q=>v*v*v*q[0]+3*v*v*t*q[1]+3*v*t*t*q[2]+t*t*t*q[3],e=q=>v*v*(q[1]-q[0])+2*v*t*(q[2]-q[1])+t*t*(q[3]-q[2]),kn=Math.min(ken,Math.max(0,out.hw-out.off-.22));
    out.h=Math.atan2(-e(y.X),-e(y.Z));out.x=p(y.X)+Math.cos(out.h)*kn;out.z=p(y.Z)-Math.sin(out.h)*kn;break}
  return out;
}
function trHam(ch,u,out,ken=0){
  trNokta(ch,u,out,ken);
  const L=trPer(ch);
  const ua=ch.tek?Math.max(0,u-.8):u-.8,ub=ch.tek?Math.min(L,u+.8):u+.8;
  trNokta(ch,ua,TR.qa,ken);trNokta(ch,ub,TR.qb,ken);
  out.h=Math.atan2(-(TR.qb.x-TR.qa.x),-(TR.qb.z-TR.qa.z));
  return out;
}
function trTipSec(ch,c,k){const y=trTipHam(ch,c,k);return!KOY&&y==11?5:y}// şehirde traktör trafiğe çıkmaz
function trTipHam(ch,c,k){
  const h=karma(c,k+5000);
  if(ch.cl==0){if(h<.54)return Math.floor(h/.54*5);if(h<.62)return 5;if(h<.76)return h<.69?6:7;if(h<.87)return 8;return h<.94?9:10}
  if(ch.cl==1){if(h<.48)return Math.floor(h/.48*5);if(h<.59)return 5;if(h<.76)return h<.68?6:7;if(h<.86)return 8;if(h<.94&&ch.w>=6)return h<.90?9:10;return 11}
  if(ch.merTam){if(h<.52)return Math.floor(h/.52*5);if(h<.67)return 5;if(h<.83)return h<.75?6:7;if(h<.93)return 8;if(h<.96&&ch.w>=6.5)return 9;return 11}
  if(h<.42)return Math.floor(h/.42*5);if(h<.48)return 5;if(h<.74)return h<.61?6:7;if(h<.84)return 8;return 11
}
const trGece=(c,k)=>karma(c,k+7919)<1/3;
const trSaatV=(ch,c,k)=>trTipSec(ch,c,k)==11?25/3.6:ch.vc;
const trS=(ch,c,k,t)=>{const L=trPer(ch);return(((k+.45*karma(c,k+100))*L/ch.n+trSaatV(ch,c,k)*t)%L+L)%L};
function trAl(ch,c,k){const y=trTipSec(ch,c,k),h=TRH[y]=TRH[y]||[];let g=h.pop();if(!g){g=vehicle(...TRK[y]);scene.add(g)}g.visible=true;return{g,y}}
function trSil(i){const c=traf[i];c.on=false;c.g.visible=false;TRH[c.y].push(c.g);traf.splice(i,1)}

/* ---------- park hâlinde araçlar (yakin() ile tek çizim, 5 renk) ---------- */
function parkGeo(){
  const l=[],pb=(w,h,d,x,y,z,col,boya,rx,ry,rz)=>{const g=bx(l,w,h,d,x,y,z,col,rx,ry,rz),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,boya?1:0)};
  const pw=(x,z)=>{const g=put(l,gCyl,x,.31,z,0x1b1b1d,Math.PI/2,0,0,.31,.18,.31),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,0);
    const g2=put(l,gCyl,x,.31,z,0x9aa0a4,Math.PI/2,0,0,.18,.19,.18),u2=g2.attributes.uv;for(let i=0;i<u2.count;i++)u2.setX(i,0)};
  pb(3.96,.48,1.62,0,.64,0,0xffffff,1);pb(1.16,.15,1.56,-1.32,.91,0,0xffffff,1,0,0,.05);pb(.86,.17,1.56,1.50,.93,0,0xffffff,1);pb(1.50,.08,1.34,.14,1.39,0,0xffffff,1);
  for(const s of[-1,1]){pb(.07,.50,.06,-.72,1.18,s*.68,0xffffff,1,0,0,-.52);pb(.08,.44,.06,.12,1.18,s*.68,0xffffff,1);pb(.10,.48,.06,.98,1.18,s*.68,0xffffff,1,0,0,.44);
    pb(3.86,.05,.03,0,.64,s*.82,0x26272a,0);pb(.09,.10,.16,-.62,1.01,s*.90,0x26272a,0);
    pb(.05,.16,.32,-1.99,.76,s*.57,0xeee9d4,0);pb(.05,.16,.32,1.99,.76,s*.57,0x9e221b,0)}
  pb(1.62,.42,1.30,.12,1.15,0,0x24313b,0);pb(.04,.14,.78,-1.99,.76,0,0x242629,0);pb(.12,.14,1.66,-2.00,.48,0,0x2b2c2f,0);pb(.12,.14,1.66,2.00,.48,0,0x2b2c2f,0);pb(.02,.11,.48,2.01,.60,0,0xf0f0f0,0);
  for(const[x,z]of[[-1.24,-.75],[-1.24,.75],[1.24,-.75],[1.24,.75]])pw(x,z);
  return merge(l);
}
function parkMat(){
  const m=snowTop(new THREE.MeshLambertMaterial({vertexColors:true}),.55),old=m.onBeforeCompile;
  m.onBeforeCompile=s=>{old&&old.call(m,s);s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#ifdef USE_COLOR\nvColor=color;\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz*=mix(vec3(1.),instanceColor.xyz,uv.x);\n#endif\n#endif')};
  return m;
}
function parkKur(){
  if(!YOL)return;
  const RENKLER=[0x7b1f24,0x2f4a6b,0xb8bcc0,0x44604a,0xd8d4c8];
  const py=TR.parkY=yakin(parkGeo(),parkMat(),260,true);
  const kGrid=new Map(),kEkle=(x,z,r)=>{const k=Math.floor(x/40)*1000+Math.floor(z/40);(kGrid.get(k)||kGrid.set(k,[]).get(k)).push([x,z,r*r])};
  for(const y of YOL.yama||[])kEkle(y.x,y.z,14);
  for(const g of GOB)kEkle(g.x,g.z,g.R+g.w/2+14);
  if(!KOY)for(const p of KAV.dikili)kEkle(p.x,p.z,3.4);// levhanın üstüne araba park etmesin
  const kavYakin=(x,z)=>{const ci=Math.floor(x/40),cj=Math.floor(z/40);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=kGrid.get((ci+a)*1000+cj+b);if(!l)continue;for(let i=0;i<l.length;i++){const q=l[i],dx=x-q[0],dz=z-q[1];if(dx*dx+dz*dz<q[2])return true}}return false};
  // cami yakınlığı: sayı anahtarlı 40 m ızgarası + kare karşılaştırma
  const mGrid=new Map();
  for(let i=0;i<mosques.length;i++){
    const m=mosques[i],mr=Math.max(m.w,m.d)*.68+4.5,o={x:m.x,z:m.z,r2:mr*mr};
    for(let a=Math.floor((m.x-mr)/40);a<=Math.floor((m.x+mr)/40);a++)
      for(let b=Math.floor((m.z-mr)/40);b<=Math.floor((m.z+mr)/40);b++){
        const k=a*1000+b;(mGrid.get(k)||mGrid.set(k,[]).get(k)).push(o);
      }
  }
  const camiYakin=(x,z)=>{const l=mGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(l)for(let i=0;i<l.length;i++){const m=l[i],dx=x-m.x,dz=z-m.z;if(dx*dx+dz*dz<m.r2)return true}return false};
  const pGrid=new Map(),pYakin=(x,z,R)=>{const R2=R*R,ci=Math.floor(x/20),cj=Math.floor(z/20);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=pGrid.get((ci+a)*1000+cj+b);if(!l)continue;for(let i=0;i<l.length;i++){const q=l[i],dx=x-q[0],dz=z-q[1];if(dx*dx+dz*dz<R2)return true}}return false};
  const yasak=(x,z)=>{
    if(KOY){
      let dx=x+4436,dz=z-1280;if(dx*dx+dz*dz<4225)return true;
      dx=x+4804;dz=z+62.5;if(dx*dx+dz*dz<3025)return true;
      dx=x+4575;dz=z-1325;if(dx*dx+dz*dz<196)return true;
      if(x>-30&&x<30&&z>-48&&z<16)return true;
      dx=x-USTA.x;dz=z-USTA.z;if(dx*dx+dz*dz<1600)return true;
    }
    return false;
  };
  const UA=[-2.05,0,2.05],UB=[-.85,.85];
  // 6 nokta ve eğim denetimi: sıralama sonrası yalnızca seçilecek adaylarda çalışır (sonuç birebir aynı)
  const uygunYer=(x,z,tx,tz,nx,nz)=>{
    if(Math.abs(H(x+tx*2,z+tz*2)-H(x-tx*2,z-tz*2))>.75)return false;
    if(Math.abs(H(x+nx*.85,z+nz*.85)-H(x-nx*.85,z-nz*.85))>.45)return false;
    for(let ia=0;ia<3;ia++){
      const a=UA[ia],bx1=x+tx*a,bz1=z+tz*a;
      for(let ib=0;ib<2;ib++){
        const b=UB[ib],px=bx1+nx*b,pz=bz1+nz*b;
        if(insideB(px,pz)||lakeAt(px,pz)||dereAt(px,pz)||roadAt(px,pz))return false;
      }
    }
    return true;
  };
  const eklePark=(x,z,tx,tz)=>{
    const dir=hash(Math.round(x*5),Math.round(z*5)+7)>.5?1:-1,dx=tx*dir,dz=tz*dir;
    const r=-Math.atan2(dz,dx),y=groundT(x,z),e=Math.atan2(H(x+dx*2,z+dz*2)-H(x-dx*2,z-dz*2),4);
    const col=RENKLER[Math.floor(hash(Math.round(x*7)+3,Math.round(z*7)+5)*5)];
    py.ekle(x,y,z,r,[1,1,1],col,e);
    const k=yakK(Math.floor(x/80),Math.floor(z/80));
    const box=boxCollider(x,z,4.05,1.66,r,y-.3,1.6);
    const pk=Math.floor(x/20)*1000+Math.floor(z/20);(pGrid.get(pk)||pGrid.set(pk,[]).get(pk)).push([x,z]);
    TR.parkL.push({x,z,k,box});
  };
  // şehir merkezleri ve köyler için kare/ızgara araması
  const merkPr2=TR.merk.map(m=>m.pr*m.pr);
  const vGrid=new Map();
  for(let j=0;j<TR.koy.length;j++){
    const v=TR.koy[j],k=Math.floor(v.x/260)*10000+Math.floor(v.z/260);
    (vGrid.get(k)||vGrid.set(k,[]).get(k)).push({x:v.x,z:v.z,j});
  }
  const sehirA=[],koyA=TR.koy.map(()=>[]);
  for(const r of YOL.L){
    if(r.halka||r.c==0||r.c>3||r.p.length<2)continue;
    for(let i=0;i<r.p.length-1;i++){
      const a=r.p[i],b=r.p[i+1],dx0=b[0]-a[0],dz0=b[1]-a[1],l2=dx0*dx0+dz0*dz0;if(l2<36)continue;
      const mx=(a[0]+b[0])*.5,mz=(a[1]+b[1])*.5;
      let md2=1e18,koyI=-1;
      for(let j=0;j<TR.merk.length;j++){const m=TR.merk[j],dx=mx-m.x,dz=mz-m.z,d2=dx*dx+dz*dz;if(d2<merkPr2[j]&&d2<md2)md2=d2}
      if(md2>=1e18){
        const ci=Math.floor(mx/260),cj=Math.floor(mz/260);let bestJ=1e9;
        for(let da=-1;da<=1;da++)for(let db=-1;db<=1;db++){
          const l=vGrid.get((ci+da)*10000+(cj+db));if(!l)continue;
          for(let m=0;m<l.length;m++){
            const v=l[m];if(v.j>=bestJ)continue;
            const dx=mx-v.x,dz=mz-v.z,d2=dx*dx+dz*dz;
            if(d2<67600){bestJ=v.j;md2=d2}
          }
        }
        if(bestJ<1e9)koyI=bestJ;
      }
      if(md2>=1e18)continue;
      const L=Math.sqrt(l2),md=Math.sqrt(md2);
      const tx=dx0/L,tz=dz0/L,nx=-tz,nz=tx,lat=r.w/2+1.06,adim=koyI<0?9:8,mdOff=md/1800;
      for(let s=3+hash(Math.round(a[0]),Math.round(a[1]))*4;s<L-3;s+=adim){
        const bx0=a[0]+tx*s,bz0=a[1]+tz*s;
        for(let yi=0;yi<2;yi++){
          const yan=yi?1:-1,x=bx0+nx*lat*yan,z=bz0+nz*lat*yan;
          if(yasak(x,z)||kavYakin(x,z)||camiYakin(x,z))continue;
          const sc=hash(Math.round(x*3.7),Math.round(z*3.7))+mdOff;
          if(koyI<0)sehirA.push([sc,x,z,tx,tz]);else koyA[koyI].push([sc,x,z,tx,tz]);
        }
      }
    }
  }
  sehirA.sort((a,b)=>a[0]-b[0]);
  const sHedef=KOY?160:Math.min(160,Math.max(40,TR.merk.length*60));
  let sN=0;
  for(let i=0;i<sehirA.length;i++){
    if(sN>=sHedef)break;
    const q=sehirA[i],x=q[1],z=q[2],tx=q[3],tz=q[4];
    if(pYakin(x,z,6.8)||!uygunYer(x,z,tx,tz,-tz,tx))continue;
    eklePark(x,z,tx,tz);sN++;
  }
  TR.koy.forEach((v,i)=>{
    const list=koyA[i];if(!list.length)return;
    list.sort((a,b)=>a[0]-b[0]);
    const hedef=2+Math.floor(hash(Math.round(v.x),Math.round(v.z))*3);let n=0;
    for(let j=0;j<list.length;j++){
      if(n>=hedef)break;
      const q=list[j],x=q[1],z=q[2],tx=q[3],tz=q[4];
      if(pYakin(x,z,7.2)||!uygunYer(x,z,tx,tz,-tz,tx))continue;
      eklePark(x,z,tx,tz);n++;
    }
  });
}

function parkDurakTemizle(){
  if(TR.durTemiz||!DUR.length||!TR.parkL.length)return;TR.durTemiz=1;let deg=0;
  for(let i=TR.parkL.length-1;i>=0;i--){
    const p=TR.parkL[i];let sil=false;
    for(let j=0;j<DUR.length;j++){const d=DUR[j];if(Math.hypot(p.x-d.x,p.z-d.z)<14||d.sx!==undefined&&Math.hypot(p.x-d.sx,p.z-d.sz)<10){sil=true;break}}
    if(!sil)continue;deg=1;
    const q=TR.parkY.B.get(p.k);if(q){const YP=yakP(),ox=YP==9?0:12,oz=YP==9?2:14,fx=Math.fround(p.x),fz=Math.fround(p.z);for(let o=0;o<q.length;o+=YP)if(q[o+ox]==fx&&q[o+oz]==fz){if(q.length==YP)TR.parkY.B.delete(p.k);else{const b=new Float32Array(q.length-YP);b.set(q.subarray(0,o));b.set(q.subarray(o+YP),o);TR.parkY.B.set(p.k,b)}break}}
    if(p.box&&p.box.x!==undefined){
      const R=3.5;for(let a=Math.floor((p.x-R)/40);a<=Math.floor((p.x+R)/40);a++)for(let b=Math.floor((p.z-R)/40);b<=Math.floor((p.z+R)/40);b++){
        const l=bGrid.get(a*1000+b);if(l){const bi=l.indexOf(p.box);if(bi>=0)l.splice(bi,1)}
      }
    }
    TR.parkL.splice(i,1);
  }
  if(deg)celX=1e9;
}

/* ---------- kurulum: yollar ve yapılar kurulduktan sonra, yakKur()'dan önce ---------- */
function trafikKur(){
  trMerkezKur();
  trBolunmus();
  trZincirEkle();
  trZincirAyarla();
  TR.gobIc=GOB.map(()=>[]);
  parkKur();
}

/* ---------- göbekte halka listesi ve açı yardımcıları ---------- */
const trYayIleri=(a0,a1,R)=>(((a0-a1)%TAU+TAU)%TAU)*R;// saat yönünün tersi (açı azalır): a0'dan a1'e ilerideki yay
const trYayGeri=(a0,a1,R)=>(((a1-a0)%TAU+TAU)%TAU)*R;// a0'a geriden yaklaşan a1'in yayı

function trGobekTarama(){// her göbekteki araçları tek listede topla (zincirden bağımsız)
  for(let gi=0;gi<TR.gobIc.length;gi++)TR.gobIc[gi].length=0;
  for(let i=0;i<traf.length;i++){
    const c=traf[i];c.gi=-1;c.gb=null;c.gGir=null;c.gMes=1e9;
    const gs=c.ch.gobs;
    if(gs&&gs.length)for(let j=0;j<gs.length;j++){
      const gb=gs[j];
      if(c.s>=gb.s0-1.0&&c.s<=gb.s1+1.5){c.gi=gb.gi;c.gb=gb;break}
      const dm=gb.s0-c.s;if(dm>0&&dm<14&&dm<c.gMes){c.gGir=gb;c.gMes=dm}
    }
    if(c.gi<0)for(let gi=0;gi<GOB.length;gi++){
      const g=GOB[gi],r=g.R+g.w/2+.9;
      if((c.x-g.x)**2+(c.z-g.z)**2<r*r){c.gi=gi;break}
    }
    if(c.gi>=0){
      const g=GOB[c.gi];c.ga=Math.atan2(c.z-g.z,c.x-g.x);
      TR.gobIc[c.gi].push(c);
    }
  }
}

/* ---------- araç ekle, yerine koy ---------- */
function trEkle(c,k,s,v){
  const ch=chains[c],tip=trTipSec(ch,c,k),bt=boyT[TRK[tip][0]]||boyT.taksi;if(!ch.tek){const L=trPer(ch);s=((s%L)+L)%L}
  trYer(ch,s,TR.q0);const x=TR.q0.x,z=TR.q0.z,h=TR.q0.h;
  const al=trAl(ch,c,k),v0=al.y==11?25/3.6:ch.cl==1&&trMerkezde(x,z,false)?(28+12*karma(c,7))/3.6:ch.vc;
  const fx=-Math.sin(h),fz=-Math.cos(h);
  const tb=!KOY&&window.OTOYOL&&OTOYOL.hazir?OTOYOL.tunelBilgi(x,z):null,gy=tb&&Math.abs(tb.tx*fx+tb.tz*fz)>.8?tb.ky:groundT(x,z);// tüneldeki araç dağın üstüne konmasın
  al.g.position.set(x,gy,z);al.g.rotation.set(0,h,0,'YXZ');
  traf.push({...al,on:true,c,k,ch,s,vm:v0,v:v??v0,x,z,h,fx,fz,rx:Math.cos(h),rz:-Math.sin(h),hw:bt[0]*.5,hl:bt[1]*.5,ken:0,
    gy,gpi:0,gt:0,sh:null,tdt:karma(c,k+99)*.2,tdv:Infinity,durT:0,gi:-1,gb:null,gGir:null,gMes:1e9,ga:0,
    kaza:0,kx:0,kz:0,kw:0,ox:0,oz:0,or:0});
}
function trCiz(c,d){// TR.qn: şeritteki yeri; dönen değer kameraya uzaklığı
  const x=TR.qn.x+c.ox,z=TR.qn.z+c.oz,h=TR.qn.h;
  c.x=x;c.z=z;c.h=h;c.fx=-Math.sin(h);c.fz=-Math.cos(h);c.rx=Math.cos(h);c.rz=-Math.sin(h);
  const camD=Math.hypot(x-cam.position.x,z-cam.position.z),shOn=camD<260;
  if(shOn!==c.sh){c.sh=shOn;const sm_=c.g.shM;if(sm_)for(let j=0;j<sm_.length;j++)sm_[j].castShadow=shOn}
  if(shOn||(c.gt-=d)<=0){
    c.gt=shOn?0:.35;c.gy=groundT(x,z,c.gy);
    c.gpi=Math.atan2(groundT(x+c.fx*2,z+c.fz*2,c.gy)-groundT(x-c.fx*2,z-c.fz*2,c.gy),4);
  }
  c.g.position.set(x,c.gy,z);c.g.rotation.set(c.gpi,h+c.or,0,'YXZ');
  // stop lambası: yavaşlarken ve dururken parlar
  if(c.v<(c.fv??c.v)-.9*d||c.v<.25)c.frT=.3;else c.frT=(c.frT||0)-d;c.fv=c.v;if(c.g.stm)c.g.stm.material=c.frT>0?TR_FREN:TR_STOP;
  if(shOn&&c.v>.01){const wh=c.g.wh;for(let j=0;j<wh.length;j++)wh[j].w.rotation.x-=c.v*d/wh[j].R}
  return camD;
}

/* ---------- her kare trafik ---------- */
function traffic(d){
  if(!traf.hazir){traf.hazir=1;TRK.forEach((q,i)=>{const g=vehicle(...q);g.visible=false;scene.add(g);TRH[i]=[g]})}
  if(!TR.durTemiz&&DUR.length)parkDurakTemizle();
  const ne=U.night.value>.25?clamp((U.night.value-.25)/.35,0,1):0;
  TR_FAR.emissiveIntensity=ne*1.45;TR_STOP.emissiveIntensity=ne*.24;if(TR_TAK)TR_TAK.emissiveIntensity=ne*1.15;
  const t=DT(),gece=S.t>=23||S.t<5,kn=kalNo(),lim0=(KAL[kn]&&KAL[kn].tr)||22;
  if(tagTick(d)){tagIzle(d,Math.max(lim0,16));return}// online: araçları yakındaki başka oyuncu yürütüyor
  const YL=TAG.yolla;let lim=lim0;
  if(YL.length){let uzN=0;for(let i=0;i<YL.length;i++){const dx=YL[i].x-pl.x,dz=YL[i].z-pl.z;if(dx*dx+dz*dz>62500)uzN++}lim=Math.min(40,Math.max(lim0,14)+8*uzN)}
  if(TR.kal!=kn){TR.kal=kn;TR.w=0}
  while(traf.length>lim){
    let bi=-1,bd=-1;for(let i=0;i<traf.length;i++){const q=traf[i],D=tagUzak(q.x,q.z);if(D>bd){bd=D;bi=i}}
    if(bi<0)break;trSil(bi);
  }
  const en=TR.en;let enN=0;
  // engel: gerçek en kadar daire, hızı ve oyuncunun aracı olup olmadığı (uzun araç boyunca iki daire)
  const ekE=(x,z,r,vx=0,vz=0,oy=0)=>{let o=en[enN];if(!o)o=en[enN]={x:0,z:0,r:0,vx:0,vz:0,oy:0};o.x=x;o.z=z;o.r=r;o.vx=vx;o.vz=vz;o.oy=oy;enN++};
  if(!pl.car&&mode!='otobus')ekE(pl.x,pl.z,.4,0,0,1);// araçtaki ya da otobüsteki yaya sayılmaz
  if(ODA)for(const u of ON.p.values())if(u.y>-900&&!u.arac&&u.g.visible)ekE(u.x,u.z,.4,0,0,1);
  for(let i=0;i<cars.length;i++){const k=cars[i];if(k.koyde)continue;const s=Math.sin(k.yaw),c=Math.cos(k.yaw),a=Math.max(0,k.L*.5-k.Wd*.5),v=k.v||0,oy=k==pl.car||k.uz?1:0;ekE(k.x-s*a,k.z-c*a,k.Wd*.5,-s*v,-c*v,oy);ekE(k.x+s*a,k.z+c*a,k.Wd*.5,-s*v,-c*v,oy)}
  for(let i=0;i<TREY.length;i++){const T=TREY[i];if(!T.g.visible)continue;const s=Math.sin(T.yaw),c=Math.cos(T.yaw),m1=T.on-T.kp-1.5,m2=(T.on+T.son)*.5,m3=T.son-.8;ekE(T.x+s*m1,T.z+c*m1,1.25);ekE(T.x+s*m2,T.z+c*m2,1.25);ekE(T.x+s*m3,T.z+c*m3,1.25)}
  if(OTO.b&&OTO.b.visible&&OTO.v>.5){const B=OTO.b,s=Math.sin(B.rotation.y),c=Math.cos(B.rotation.y);ekE(B.position.x-s*2.1,B.position.z-c*2.1,1.4);ekE(B.position.x+s*2.1,B.position.z+c*2.1,1.4)}

  // araç doğurma: en yakınlar önce; merkezin 250 m içinde 130 m sıklık; göbek içinde doğma yok
  if((TR.w-=d)<=0){
    TR.w=.38;const R=880,L=TR.aday;L.length=0;
    for(const[k,bit]of TR.silT)if(bit<=T0)TR.silT.delete(k);
    for(let c=0;c<chains.length;c++){
      const ch=chains[c],x0=ch.x0-R,x1=ch.x1+R,z0=ch.z0-R,z1=ch.z1+R;
      let ic=pl.x>=x0&&pl.x<=x1&&pl.z>=z0&&pl.z<=z1;
      for(let ui=0;!ic&&ui<YL.length;ui++){const u=YL[ui];if(u.x>=x0&&u.x<=x1&&u.z>=z0&&u.z<=z1)ic=true}
      if(!ic)continue;
      for(let k=0,n=ch.n;k<n;k++){
        if(gece&&!trGece(c,k))continue;
        if(TR.silT.has(c*10000+k))continue;
        const s=trS(ch,c,k,t);if(ch.tek&&s>ch.len-30)continue;
        trYer(ch,s,TR.q0);const x=TR.q0.x,z=TR.q0.z,D=tagUzak(x,z);if(D>=R)continue;
        if(ch.ara==160&&trIcMerkez(x,z)&&karma(c,k+419)>=80/130)continue;
        if(ch.mer&&!ch.merTam&&!trMerkezde(x,z,false)&&karma(c,k+313)>=(ch.cl==1?80/210:80/420))continue;
        // göbeğin içinde ya da tam ağzında doğmasın
        let gobIci=0;for(let gi=0;gi<GOB.length;gi++){const g=GOB[gi],gr=g.R+g.w/2+10;if((x-g.x)**2+(z-g.z)**2<gr*gr){gobIci=1;break}}
        if(gobIci)continue;
        let var_=0;for(let j=0;j<traf.length;j++)if(traf[j].c==c&&traf[j].k==k){var_=1;break}
        if(var_)continue;
        let a=TR.ap[L.length];if(!a)a=TR.ap[L.length]={D:0,c:0,k:0,s:0,x:0,z:0,h:0};
        a.D=D;a.c=c;a.k=k;a.s=s;a.x=x;a.z=z;a.h=TR.q0.h;L.push(a);
      }
    }
    L.sort((a,b)=>a.D-b.D);
    for(let i=0;i<L.length;i++){
      const a=L[i],D=a.D,c=a.c,k=a.k,s=a.s,x=a.x,z=a.z,h=a.h;
      if(traf.length>=lim){
        let fi=-1,fd=-1;for(let j=0;j<traf.length;j++){const q=traf[j],qd=tagUzak(q.x,q.z);if(qd>fd){fd=qd;fi=j}}
        if(fi>=0&&fd>Math.max(300,D+140))trSil(fi);else break;
      }
      const ch=chains[c],tip=trTipSec(ch,c,k),bt=boyT[TRK[tip][0]]||boyT.taksi,hw=bt[0]*.5,hl=bt[1]*.5;
      let dolu=0;
      for(let j=0;j<traf.length;j++){
        const o=traf[j];
        if(Math.hypot(o.x-x,o.z-z)<13||trKutuKes(x,z,h,hw+1.5,hl+2.5,o.x,o.z,o.h+o.or,o.hw,o.hl)){dolu=1;break}
      }
      if(!dolu)for(let j=0;j<enN;j++){if(Math.hypot(en[j].x-x,en[j].z-z)<10){dolu=1;break}}
      if(dolu)continue;
      trEkle(c,k,s);
    }
  }

  trGobekTarama();
  cam.getWorldDirection(TR.cd);
  const cxCam=cam.position.x,cyCam=cam.position.y,czCam=cam.position.z,TL=window.TRDUR;

  // her aracı yürüt
  for(let i=traf.length-1;i>=0;i--){
    const c=traf[i],ch=c.ch,L=trPer(ch);
    trafKaza(c,d);
    trYer(ch,c.s,TR.q0,c.ken);
    const px=TR.q0.x,pz=TR.q0.z,h=TR.q0.h,fx=-Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h),yolHw=TR.q0.hw;
    let baseV=c.y==11?25/3.6:ch.cl==0?ch.vc:ch.cl==1?(trMerkezde(px,pz,false)?(28+12*karma(c.c,7))/3.6:(45+15*karma(c.c,7))/3.6):ch.vc;
    // saatten 60 m'den fazla geri kalırsa en çok %25 hızlan
    let fk=trS(ch,c.c,c.k,t)-c.s;if(fk>L/2)fk-=L;if(fk<-L/2)fk+=L;
    if(fk>60)baseV*=1+Math.min(.25,(fk-60)/120*.25);
    else if(fk<-25)baseV*=clamp(1+(fk+25)/200,.88,1);
    // keskin dönüş yavaşlaması (ilerideki 12 m)
    const s12=ch.tek?Math.min(L-.5,c.s+12):c.s+12,s6=ch.tek?Math.min(L-.5,c.s+6):c.s+6;
    trYer(ch,s12,TR.qc,c.ken);trYer(ch,s6,TR.qd,c.ken);
    const ang=Math.max(Math.abs(wrap(TR.qc.h-h)),Math.abs(wrap(TR.qd.h-h))*1.15);
    if(ang>.12)baseV=Math.min(baseV,Math.max(4.4,baseV/(1+(ang-.12)*2.1)));
    let vm=c.kaza>0?0:baseV;
    // TRDUR: araç başına en çok 0,2 sn'de bir
    if((c.tdt-=d)<=0){
      c.tdt=.2;let lv=Infinity;
      if(TL&&TL.length)for(let j=0;j<TL.length;j++){const r=TL[j](px,pz,h,c.v,c);if(r<lv)lv=r}
      c.tdv=lv;
    }
    c.durT2=c.v<.6&&c.tdv<1?(c.durT2||0)+d:0;// yol verirken bekleme süresi
    if(c.tdv<vm)vm=c.tdv;
    // oyuncu, arabalar, traktör, römork, tır ve hareketli otobüs
    let disEngel=c.kaza>0||c.tdv<1,kapali=0,ani=0;
    for(let j=0;j<enN;j++){
      const o=en[j],dx=o.x-px,dz=o.z-pz;if(dx*dx+dz*dz>2000)continue;
      const fwd=dx*fx+dz*fz,lat=dx*rx+dz*rz;
      if(fwd<.5||fwd>10+c.v*1.7+o.r||Math.abs(lat)>c.hw+o.r+.3)continue;
      // önündeki aynı yöne gidiyorsa hızına uy, duruyorsa arkasında dur
      const ov=o.vx*fx+o.vz*fz,ara=fwd-c.hl-o.r-2;
      vm=Math.min(vm,ara<=0?0:Math.max(0,ov)+ara*.6);
      if(vm<.5)disEngel=true;
      if(o.oy&&ov<1.5&&ara<3)kapali=1;
      if(o.oy&&c.v>7&&c.v-ov>5&&ara<c.v*.45)ani=1;
    }
    // korna: önü birkaç saniyedir kapalıysa ya da aniden önüne çıkıldıysa; hep birden çalmazlar
    c.kb=kapali&&c.v<1?(c.kb||0)+d:0;
    if((ani||c.kb>3.2+2*karma(c.c,c.k+41))&&T0-(c.kt??-99)>(ani?6:11)&&T0-(TR.kt??-99)>4){c.kt=TR.kt=T0;const g=ani?.55:.25+Math.random()*.25;snd.korna(c.g.kind,g,kornaUz(px,pz));for(const u of YL)if(Math.hypot(px-u.x,pz-u.z)<150)olay({e:'tkr',a:[c.g.kind,yuv(g),yuv(px,0),yuv(pz,0)]},u)}

    /* --- 1) Göbek kuralı --- */
    if(c.gi>=0){
      // halkanın içindeyiz: ortak halka listesinde açı sırasına göre öndekini takip et
      const g=GOB[c.gi],hlk=TR.gobIc[c.gi];
      vm=Math.min(vm,7.2);
      for(let j=0;j<hlk.length;j++){
        const o=hlk[j];if(o==c||!o.on)continue;
        const yay=trYayIleri(c.ga,o.ga,g.R);
        if(yay<.1||yay>18+c.hl+o.hl)continue;
        const durY=c.hl+o.hl+2.1,takY=durY+5.5+c.v*.65;
        if(yay<durY)vm=0;
        else if(yay<takY)vm=Math.min(vm,o.v*(.25+.75*(yay-durY)/(takY-durY)));
      }
    }else if(c.gGir){
      // göbeğe 3-9 m kala bekleme denetimi
      const gb=c.gGir,g=GOB[gb.gi],hlk=TR.gobIc[gb.gi],dGir=c.gMes;
      let bekle=hlk.length>=4;
      if(!bekle)for(let j=0;j<hlk.length;j++){
        const o=hlk[j];if(o==c||!o.on)continue;
        if(trYayGeri(gb.aIn,o.ga,g.R)<=12+o.hl||trYayIleri(gb.aIn,o.ga,g.R)<=4+c.hl+o.hl){bekle=true;break}
      }
      // çıkış kolu doluysa halkaya girme ki kilitlenmesin (yalnız çıkış yönündeki araçlar)
      if(!bekle)for(let j=0;j<traf.length;j++){
        const o=traf[j];if(o==c||!o.on||o.gi==gb.gi)continue;
        if(o.fx*gb.exFx+o.fz*gb.exFz<.35)continue;
        const ex=o.x-gb.exX,ez=o.z-gb.exZ;if(ex*ex+ez*ez>150)continue;
        const ef=ex*gb.exFx+ez*gb.exFz,el=ex*(-gb.exFz)+ez*gb.exFx;
        if(ef>-4&&ef<10&&Math.abs(el)<2.0&&(o.v<2.8||ef<3.5)){bekle=true;break}
      }
      // aynı göbeğe öteki koldan aynı anda girmeye çalışan yakın araç varsa küçük (c,k) öncelikli
      if(!bekle&&dGir<9.5)for(let j=0;j<traf.length;j++){
        const o=traf[j];if(o==c||!o.gGir||o.gGir.gi!=gb.gi||o.gMes>9.5)continue;
        if(trYayGeri(gb.aIn,o.gGir.aIn,g.R)<=12&&(o.gMes<dGir-.8||(Math.abs(o.gMes-dGir)<=.8&&(o.c<c.c||(o.c==c.c&&o.k<c.k))))){bekle=true;break}
      }
      if(bekle){
        if(dGir<=4.2)vm=0;
        else if(dGir<=9.5)vm=Math.min(vm,baseV*clamp((dGir-4)/5.5,0,1));
      }
    }

    /* --- 2) Öteki araçlar: aynı şerit/paylaşılan yol takibi, karşıdan dar yol yanaşması, kesişim --- */
    let hedefKen=0;
    const donuste=!ch.tek&&(c.s<TR_DON||c.s>L-TR_DON||(c.s>ch.len-TR_DON&&c.s<ch.len+TR_DON));
    for(let j=0;j<traf.length;j++){
      const o=traf[j];if(o==c)continue;
      const dot=fx*o.fx+fz*o.fz;
      // aynı zincirde aynı yön
      if(o.ch==ch){
        let ds=o.s-c.s;if(ds<0)ds+=L;
        const ext=c.hl+o.hl-4.1,minG=7+ext+c.v*.85;
        if(ds>0&&ds<minG&&(dot>.2||ds<18)){
          const durD=Math.max(5.5+ext,c.hl+o.hl+1.5);
          if(ds<durD)vm=0;
          else vm=Math.min(vm,o.v*(.30+.70*clamp((ds-durD)/(minG-durD),0,1)));
          continue;
        }
      }
      const dx=o.x-px,dz=o.z-pz;if(dx*dx+dz*dz>680)continue;
      let fwd=dx*fx+dz*fz,lat=dx*rx+dz*rz;
      // farklı zincir ama aynı yol parçasında aynı yön -> tek şerit sırası gibi takip
      if(dot>.55&&fwd>0&&Math.abs(lat)<c.hw+o.hw+.55){
        const ext=c.hl+o.hl-4.1,minG=7+ext+c.v*.85,durD=Math.max(5.5+ext,c.hl+o.hl+1.5);
        if(fwd<durD)vm=0;
        else if(fwd<minG)vm=Math.min(vm,o.v*(.30+.70*clamp((fwd-durD)/(minG-durD),0,1)));
        continue;
      }
      // karşı yön: dar yolda (<= 5,8 m) yavaşla ve kenara yanaş
      if(dot<-.55){
        if(fwd>-3&&fwd<26&&Math.abs(lat)<3.4&&c.gi<0&&!donuste){
          if(yolHw<=2.9){hedefKen=.55;vm=Math.min(vm,5.2)}
          if(Math.abs(lat)<c.hw+o.hw+.35&&fwd>.5&&fwd<clamp(6+c.v*.65,6,16)+c.hl+o.hl-4.1){
            const kucuk=c.c<o.c||(c.c==o.c&&c.k<o.k);
            if(!kucuk){const durD=c.hl+o.hl+2.2;vm=fwd<durD?0:Math.min(vm,baseV*clamp((fwd-durD)/8,0,1))}
          }
        }
        continue;
      }
      // göbek içinde zaten açı sırası işliyor; sadece çıkışta önü tıkanan varsa aşağısı tutar
      if(c.gi>=0&&o.gi==c.gi)continue;
      // kesişim: 2 m yanal, 6-16 m ileri + dikey yaklaşanı 0,65 sn önden gör
      const bak=clamp(6+c.v*.65,6,16)+c.hl+o.hl-4.1,yan=2+(c.hw+o.hw-1.7)*.5;
      let gor=fwd>.5&&fwd<bak&&Math.abs(lat)<yan;
      if(!gor&&Math.abs(dot)<=.55&&o.v>.8){
        const pD=Math.min(o.v*.65,7.5),px2=dx+o.fx*pD,pz2=dz+o.fz*pD,pf=px2*fx+pz2*fz,pl2=px2*rx+pz2*rz;
        if(pf>.5&&pf<bak&&Math.abs(pl2)<yan){gor=true;fwd=pf;lat=pl2}
      }
      if(!gor)continue;
      // halkanın içindekinin önceliği var
      if(o.gi>=0&&c.gi<0){const durD=c.hl+o.hl+2.4;vm=fwd<durD?0:Math.min(vm,baseV*clamp((fwd-durD)/(bak-durD),0,1));continue}
      // girişte durup bekleyene halkadaki yol vermez, yoksa ikisi birbirini bekler; değecekse aşağıdaki gövde denetimi durdurur
      if(c.gi>=0&&o.gGir&&o.gGir.gi==c.gi&&o.v<.8)continue;
      const ofwd=-dx*o.fx-dz*o.fz,olat=-dx*o.rx-dz*o.rz;
      const karsi=(ofwd>.5&&ofwd<17&&Math.abs(olat)<2.3)||(Math.abs(dot)<=.55&&c.v>.8&&(-dx+fx*Math.min(c.v*.65,7.5))*o.fx+(-dz+fz*Math.min(c.v*.65,7.5))*o.fz>.5&&Math.abs((-dx+fx*Math.min(c.v*.65,7.5))*o.rx+(-dz+fz*Math.min(c.v*.65,7.5))*o.rz)<2.3);
      const kucuk=c.c<o.c||(c.c==o.c&&c.k<o.k);
      if(karsi&&kucuk&&!(o.gi>=0&&c.gi<0)){
        if(fwd<c.hl+o.hl+.8&&Math.abs(lat)<c.hw+o.hw+.25)vm=0;
        continue;
      }
      const durD=c.hl+o.hl+2.3;
      if(fwd<durD)vm=0;
      else vm=Math.min(vm,baseV*clamp((fwd-durD)/(bak-durD),0,1));
    }

    // kenara yanaşmayı yumuşat
    const yeniKen=damp(c.ken,hedefKen,5,d);
    const iv=vm<c.v?(vm<.5?6.5:3.6):1.4;
    let nv=lerp(c.v,vm,1-Math.exp(-d*iv));if(nv<.02&&vm<.02)nv=0;
    let ns=c.s+nv*d;if(!ch.tek)ns=((ns%L)+L)%L;

    /* --- 3) Son güvenlik: ilerleyince gövde kutusu (0,25 m pay) başka araçla kesişecekse ilerleme --- */
    trYer(ch,ns,TR.qn,yeniKen);
    const nx=TR.qn.x+c.ox,nz=TR.qn.z+c.oz,nh=TR.qn.h+c.or;
    let carpar=false;const py=c.sikB>T0?.04:.25;// 3 sn sıkışan, gövdeler değmeden sıyrılıp geçer
    for(let j=0;j<traf.length;j++){
      const o=traf[j];if(o==c)continue;
      const R=c.hl+o.hl+1.4,dx=nx-o.x,dz=nz-o.z;if(dx*dx+dz*dz>R*R)continue;
      const d1=trKutuKes(nx,nz,nh,c.hw+py,c.hl+py,o.x,o.z,o.h+o.or,o.hw,o.hl);
      if(d1>0){
        const d0=trKutuKes(c.x,c.z,c.h+c.or,c.hw+py,c.hl+py,o.x,o.z,o.h+o.or,o.hw,o.hl);
        if(d0<=0||d1>=d0-.002){carpar=true;break}
      }
    }
    c.sik=carpar?(c.sik||0)+d:0;if(c.sik>3){c.sik=0;c.sikB=T0+5}
    if(carpar){
      nv=0;ns=c.s;
      trYer(ch,ns,TR.qn,yeniKen);
      let kenOk=yeniKen!=c.ken;
      if(kenOk)for(let j=0;j<traf.length;j++){
        const o=traf[j];if(o==c)continue;
        const R=c.hl+o.hl+1.4,dx=TR.qn.x+c.ox-o.x,dz=TR.qn.z+c.oz-o.z;if(dx*dx+dz*dz>R*R)continue;
        if(trKutuKes(TR.qn.x+c.ox,TR.qn.z+c.oz,TR.qn.h+c.or,c.hw+py,c.hl+py,o.x,o.z,o.h+o.or,o.hw,o.hl)>0){kenOk=false;break}
      }
      if(kenOk)c.ken=yeniKen;else trYer(ch,ns,TR.qn,c.ken);
    }else c.ken=yeniKen;

    c.v=nv;c.s=ns;
    const camD=trCiz(c,d),x=c.x,z=c.z;

    // kilitlenme çözümü: iç içe geçirmeden, 40 m'den uzaktayken ya da kamera görmezken kaldır
    if(!disEngel&&c.v<.35){
      c.durT+=d;
      if(c.durT>6.5&&tagKonuk(x,z)>60){
        let gor=false;
        if(camD<=40){const dx=x-cxCam,dy=c.gy+1-cyCam,dz=z-czCam,l=Math.hypot(dx,dy,dz)||1;gor=(dx*TR.cd.x+dy*TR.cd.y+dz*TR.cd.z)/l>.50}
        if(!gor){TR.silT.set(c.c*10000+c.k,T0+18);trSil(i);continue}
      }
    }else c.durT=0;

    const oyD=tagUzak(x,z);
    if((ch.tek&&c.s>ch.len-8)||oyD>960||(gece&&!trGece(c.c,c.k)&&oyD>250))trSil(i);
  }
}
