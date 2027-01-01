// Yamaç yolları: enine eğik yerde yol düz bir sekiye oturur, alt yanı toprak setle araziye iner.
// H() bu yüzeyi verir; araç, trafik, korkuluk ve ağaçlar aynı zemini kullanır. Çizilen arazi (HH, H0) değişmez.
'use strict';
const TS={b:null,co:null,ci:null,seg:null,sno:null,w:0,h:0,n:0,B:16,E:9};// b: hücrede sekili yol indeksi (+1), co/ci/seg/sno: düz tipli ızgara, E: setin en çok uzandığı yer (m)
// yol ekseninin 4 m'lik noktaları ve enine yönleri
function tsNokta(rp){const p=[];rp.forEach((q,i)=>{if(!i){p.push(q);return}const a=rp[i-1],n=Math.max(1,Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])/4));for(let k=1;k<=n;k++)p.push([lerp(a[0],q[0],k/n),lerp(a[1],q[1],k/n)])});return p}
function tsYon(p){const n=p.length;return p.map((_,i)=>{const a=p[Math.max(0,i-1)],c=p[Math.min(n-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1;return[-(c[1]-a[1])/l,(c[0]-a[0])/l]})}
// telefonda noktalar saklanmaz, isteyene yol çizgisinden yeniden hesaplanır (yalnız son yol durur)
let tsSon=null;const tsDiz=q=>{if(!tsSon||tsSon.q!==q){const p=tsNokta(q.r.p);tsSon={q,p,N:tsYon(p)}}return tsSon};
const TS_TEMBEL={get p(){return tsDiz(this).p},get N(){return tsDiz(this).N}};
function tesviyeKur(){
  const NB=TS.B,w=TS.w=Math.ceil(GX/NB),h=TS.h=Math.ceil(GZ/NB),N=w*h,mark=new Uint8Array(N),cnt=new Int32Array(N),cok=new Uint8Array(N),ilkNo=new Int32Array(N),R=[];
  // dere geçişleri olduğu gibi kalır (köprü ve yatak kendi kotunu kullanır)
  const su=new Set(),sk=(x,z)=>Math.floor(x/20)*5000+Math.floor(z/20);for(const q of W.wat||[]){const p=pts(q,1);for(let i=1;i<p.length;i++){const a=p[i-1],c=p[i],n=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/15));for(let k=0;k<=n;k++)for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)su.add(sk(lerp(a[0],c[0],k/n)+u*20,lerp(a[1],c[1],k/n)+v*20))}}
  const serbest=(x,z)=>{if(su.has(sk(x,z)))return 0;let f=KOY?sm(130,210,Math.hypot(x,z)):1;for(const g of GOB)f*=sm(g.R+14,g.R+45,Math.hypot(x-g.x,z-g.z));if(window.OTOYOL&&OTOYOL.rampaPay)f*=OTOYOL.rampaPay(x,z);return f};
  const yay=(a,r,tek)=>{const n=a.length,al=i=>i<0?(tek?2*a[0]-a[Math.min(n-1,-i)]:a[Math.min(n-1,-i)]):i>=n?(tek?2*a[n-1]-a[Math.max(0,2*n-2-i)]:a[Math.max(0,2*n-2-i)]):a[i];return a.map((_,i)=>{let s=0,t=0;for(let k=-r;k<=r;k++){const q=r+1-Math.abs(k);s+=al(i+k)*q;t+=q}return s/t})};
  YOL.L.forEach((r,no)=>{
    if(r.c>4||r.halka||r._kopru||r.br<0||r.p.length<2)return;const hb=r.w/2+(r.c<4?SEV:.3),p=tsNokta(r.p);
    const n=p.length,N2=tsYon(p),M=[],K0=[],G=[];let var_=0;
    for(let i=0;i<n;i++){const[nx,nz]=N2[i],px=p[i][0],pz=p[i][1];
      const y0=H0(px-nx*hb,pz-nz*hb),y1=H0(px-nx*hb*.5,pz-nz*hb*.5),y2=H0(px,pz),y3=H0(px+nx*hb*.5,pz+nz*hb*.5),y4=H0(px+nx*hb,pz+nz*hb);
      const cs=Math.abs(y4-y0)/(2*hb),k=sm(.07,.16,cs)*serbest(px,pz);M.push(Math.max(y0,y1,y2,y3,y4));K0.push(k);G.push(clamp(1+2*cs,1.2,3));if(k>.02)var_=1}
    let Y=M,K=K0;if(var_){K=yay(K0,3).map((k,i)=>k*serbest(p[i][0],p[i][1]));Y=yay(yay(M,3,1),2,1);for(let t=0;t<2;t++){const e=Y.map((y,i)=>Math.max(0,M[i]-y)),m=e.map((_,i)=>Math.max(e[i],e[i-1]||0,e[i+1]||0)),s=yay(m,2);Y=Y.map((y,i)=>y+s[i])}Y=Y.map((y,i)=>Math.max(y,M[i]-.04))}
    R.push({no,r,hb,p,N:N2,Y,K,G,var_})});
  const alan=(q,i,f)=>{const a=q.p[i],c=q.p[i+1],e=q.hb+TS.E,v0=clamp(Math.floor((Math.min(a[1],c[1])-e-Z0)/NB),0,h-1),v1=clamp(Math.floor((Math.max(a[1],c[1])+e-Z0)/NB),0,h-1),u0=clamp(Math.floor((Math.min(a[0],c[0])-e-X0)/NB),0,w-1),u1=clamp(Math.floor((Math.max(a[0],c[0])+e-X0)/NB),0,w-1);for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++)f(v*w+u)};
  const bIdx=new Int32Array(N);
  const kur=()=>{// düz tipli hücre ızgarası; cok: birden çok yolun geçtiği hücreler
    cnt.fill(0);cok.fill(0);ilkNo.fill(-1);
    for(const q of R)if(q.var_)for(let i=0;i<q.p.length-1;i++)if(q.K[i]>.01||q.K[i+1]>.01)alan(q,i,k=>{mark[k]=1});
    let nSeg=0,nRef=0;
    for(const q of R)for(let i=0;i<q.p.length-1;i++){let varK=0;alan(q,i,k=>{if(!mark[k])return;varK=1;cnt[k]++;nRef++;if(ilkNo[k]<0)ilkNo[k]=q.no;else if(ilkNo[k]!=q.no)cok[k]=1});if(varK)nSeg++}
    let nCel=0;bIdx.fill(0);
    for(let k=0;k<N;k++)if(cnt[k])bIdx[k]=++nCel;
    const co=new Int32Array(nCel+1),cur=new Int32Array(nCel),ci=new Int32Array(nRef),seg=new Float64Array(nSeg*12),sno=new Int32Array(nSeg);
    let pos=0;for(let k=0;k<N;k++){const id=bIdx[k];if(id){co[id-1]=cur[id-1]=pos;pos+=cnt[k]}}co[nCel]=pos;
    let si=0;
    for(const q of R){const hb=q.hb,m2=(hb+TS.E)*(hb+TS.E);for(let i=0;i<q.p.length-1;i++){
      let id=-1;
      alan(q,i,k=>{const c=bIdx[k];if(!c)return;if(id<0){id=si++;const o=id*12,a=q.p[i],d=q.p[i+1],dx=d[0]-a[0],dz=d[1]-a[1];seg[o]=a[0];seg[o+1]=a[1];seg[o+2]=dx;seg[o+3]=dz;seg[o+4]=dx*dx+dz*dz||1;seg[o+5]=hb;seg[o+6]=m2;seg[o+7]=q.Y[i];seg[o+8]=q.Y[i+1];seg[o+9]=q.K[i];seg[o+10]=q.K[i+1];seg[o+11]=(q.G[i]+q.G[i+1])/2;sno[id]=q.no}ci[cur[c-1]++]=id});
    }}
    TS.b=bIdx;TS.co=co;TS.ci=ci;TS.seg=seg;TS.sno=sno};
  kur();
  // birleşen ya da bitişik giden yollar aynı kota gelir, fark %10 rampayla erir
  for(let t=0;t<2;t++){const seg=TS.seg;for(const q of R){const n=q.p.length,E=new Float32Array(n),O=new Float64Array(n);let v=0;
      for(let i=0;i<n;i++){const x=q.p[i][0],z=q.p[i][1],h0=H0(x,z);O[i]=h0+(q.Y[i]-h0)*q.K[i];const tk=tesviyeK(x,z);if(tk<0||!cok[tk])continue;
        for(let ei=0;ei<3;ei++){const e=ei==0?-.97:ei==1?0:.97,X=x+q.N[i][0]*q.hb*e,Z=z+q.N[i][1]*q.hb*e,kk=tesviyeK(X,Z);if(kk<0)continue;const m=tesviyeBul(X,Z,kk),hh=H0(X,Z);for(let j=0;j<m;j++){const o=TS_S[j];if(TS_N[j]==q.no||TS_D[j]>seg[o+5])continue;const a=TS_T[j];E[i]=Math.max(E[i],hh+(lerp(seg[o+7],seg[o+8],a)-hh)*lerp(seg[o+9],seg[o+10],a)-O[i])}}
        if(E[i]>.04&&serbest(x,z)>0)v=1;else E[i]=0}
      if(!v)continue;const ds=i=>Math.hypot(q.p[i][0]-q.p[i-1][0],q.p[i][1]-q.p[i-1][1])*.1;for(let i=1;i<n;i++)E[i]=Math.max(E[i],E[i-1]-ds(i));for(let i=n-2;i>=0;i--)E[i]=Math.max(E[i],E[i+1]-ds(i+1));
      q.Y2=q.Y.map((y,i)=>E[i]>0?O[i]+E[i]:y);q.K2=q.K.map((k,i)=>Math.max(k,clamp(E[i]/.25,0,1))*(E[i]>0?serbest(q.p[i][0],q.p[i][1]):1));q.var_=1}
    for(const q of R)if(q.Y2){q.Y=q.Y2;q.K=q.K2;q.Y2=null}kur()}
  // yalnız çizimde gerekenler kalır; K ve G tipli dizide
  TS.R=R.filter(q=>q.var_).map(q=>{const o=Object.create(akar()?TS_TEMBEL:Object.prototype),s={no:q.no,r:q.r,hb:q.hb,K:Float64Array.from(q.K),G:Float64Array.from(q.G)};if(!akar()){s.p=q.p;s.N=q.N}return Object.assign(o,s)})}
const TS_N=new Int32Array(16),TS_D=new Float64Array(16),TS_D2=new Float64Array(16),TS_T=new Float64Array(16),TS_S=new Int32Array(16);
function tesviyeBul(x,z,k){// noktaya yakın her yolun en yakın parçası
  const cid=TS.b[k];if(!cid)return 0;
  const co=TS.co,ci=TS.ci,seg=TS.seg,sno=TS.sno;let n=0;
  for(let p=co[cid-1],end=co[cid];p<end;p++){
    const id=ci[p],o=id*12,x0=seg[o],z0=seg[o+1],dx=seg[o+2],dz=seg[o+3];
    let t=((x-x0)*dx+(z-z0)*dz)/seg[o+4];if(t<0)t=0;else if(t>1)t=1;
    const ex=x-x0-dx*t,ez=z-z0-dz*t,d2=ex*ex+ez*ez;if(d2>seg[o+6])continue;
    const no=sno[id];let j=0;while(j<n&&TS_N[j]!=no)j++;
    if(j==n){if(n==16)continue;n++;TS_N[j]=no;TS_D2[j]=1e18}
    if(d2<TS_D2[j]){TS_D2[j]=d2;TS_T[j]=t;TS_S[j]=o}
  }
  for(let j=0;j<n;j++)TS_D[j]=Math.sqrt(TS_D2[j]);
  return n}
function tesviyeY(x,z,k){
  const h=H0(x,z),n=tesviyeBul(x,z,k);if(!n)return h;
  const seg=TS.seg;let A=0,P=0,y=h;
  for(let j=0;j<n;j++){const o=TS_S[j],u=TS_D[j]-seg[o+5];if(u<=0){const t=TS_T[j],w=.001-u;A+=w;P+=w*(h+(lerp(seg[o+7],seg[o+8],t)-h)*lerp(seg[o+9],seg[o+10],t))}}
  if(A)return Math.max(h,P/A);
  if(KAV.hazir&&KAV.kapla(x,z)){for(let j=0;j<n;j++){const o=TS_S[j],u=TS_D[j]-seg[o+5]+.3,t=TS_T[j],w=1/u/u;A+=w;P+=w*(h+(lerp(seg[o+7],seg[o+8],t)-h)*lerp(seg[o+9],seg[o+10],t))}return Math.max(h,P/A)}// kavşak ağzı yolla aynı düzlükte
  for(let j=0;j<n;j++){const o=TS_S[j],t=TS_T[j],K=lerp(seg[o+9],seg[o+10],t);if(K<.01)continue;const d=TS_D[j],hb=seg[o+5],q=hb/d,cx=seg[o]+seg[o+2]*t,cz=seg[o+1]+seg[o+3]*t,e=H0(cx+(x-cx)*q,cz+(z-cz)*q);y=Math.max(y,e+(lerp(seg[o+7],seg[o+8],t)-e)*K-(d-hb)*seg[o+11])}
  return y}
const tesviyeK=(x,z)=>{const u=Math.floor((x-X0)*.0625),v=Math.floor((z-Z0)*.0625);return u<0||v<0||u>=TS.w||v>=TS.h?-1:v*TS.w+u};
function baskaYol(x,z,no){const k=tesviyeK(x,z);if(k<0||!TS.b[k])return false;const n=tesviyeBul(x,z,k),seg=TS.seg;for(let j=0;j<n;j++)if(TS_N[j]!=no&&TS_D[j]<=seg[TS_S[j]+5])return true;return false}
function tesviyeCiz(mat,tek){// tek: telefonda akışın istediği 1 km'lik parça// yolun altı ve setleri: arazinin kendi malzemesi (normali yumuşak: kaya değil toprak görünsün), 1 km'lik parçalar
  const B=new Map(),al=(x,z)=>{const gx=Math.floor(x/1000),gz=Math.floor(z/1000),k=(gx+500)*1000+(gz+500);let o=B.get(k);if(!o)B.set(k,o={p:[],i:[],gx,gz});return o},dort=(a,b,c,d)=>{const o=al(a[0],a[2]),s=o.p.length/3;o.p.push(...a,...b,...c,...d);o.i.push(s,s+2,s+1,s+1,s+2,s+3)};
  if(!tek&&akar()){const D=new Map();for(const q of TS.R){if(q.r._kopru||q.r.br<0)continue;for(let i=0;i<q.p.length;i++){if(!(Math.max(q.K[i],q.K[i-1]||0,q.K[i+1]||0)>.01))continue;const[x,z]=q.p[i];for(const a of[-20,20])for(const b of[-20,20]){const gx=Math.floor((x+a)/1000),gz=Math.floor((z+b)/1000),k=(gx+500)*1000+(gz+500);let d=D.get(k);if(!d)D.set(k,d={gx,gz,l:new Set});d.l.add(q)}}}
    for(const d of D.values())akis((d.gx+.5)*1000,(d.gz+.5)*1000,0,1000,()=>tesviyeCiz(mat,d));return}
  const cikan=[];
  for(const q of tek?tek.l:TS.R){if(q.r._kopru||q.r.br<0)continue;let o=null;
    for(let i=0;i<q.p.length;i++){if(!(Math.max(q.K[i],q.K[i-1]||0,q.K[i+1]||0)>.01)){o=null;continue}
      const[x,z]=q.p[i],[nx,nz]=q.N[i],kes=[];if(tek&&(x<tek.gx*1000-40||x>tek.gx*1000+1040||z<tek.gz*1000-40||z>tek.gz*1000+1040)){o=null;continue}for(const s of[-1,1]){const e=q.hb*.995*s,ex=x+nx*e,ez=z+nz*e,y=H(ex,ez);let u=0;const bas=baskaYol(ex+nx*s*.1,ez+nz*s*.1,q.no);if(!bas)for(u=.35;u<TS.E;u+=.35){const X=ex+nx*s*u,Z=ez+nz*s*u;if(y-u*q.G[i]<=H0(X,Z)||baskaYol(X,Z,q.no))break}
        const X=ex+nx*s*u,Z=ez+nz*s*u,h=H0(X,Z);kes.push({s,ust:[ex,y-.13,ez],alt:[X,Math.max(y-u*q.G[i]-.13,h-.3),Z],dip:[X,h-.6,Z],duv:y-u*q.G[i]>h+.12,bos:bas||y-H0(ex,ez)<.05})}
      const alt=[-.995,-.5,0,.5,.995].map(e=>{const X=x+nx*q.hb*e,Z=z+nz*q.hb*e;return[X,H(X,Z)-.2,Z]});kes[0].ust=alt[0];kes[1].ust=alt[4];kes.alt=alt;
      kes.duz=Math.max(...alt.map(a=>a[1]))-Math.min(...alt.map(a=>a[1]))<.06;if(o){const D=o.duz&&kes.duz?4:1;for(let j=0;j<4;j+=D)dort(o.alt[j],alt[j],o.alt[j+D],alt[j+D]);
        for(const j of[0,1])if(!(o[j].bos&&kes[j].bos)){const a=o[j],b=kes[j];const w=a.duv||b.duv;if(j){dort(a.ust,b.ust,a.alt,b.alt);if(w)dort(a.alt,b.alt,a.dip,b.dip)}else{dort(a.alt,b.alt,a.ust,b.ust);if(w)dort(a.dip,b.dip,a.alt,b.alt)}}}
      o=kes}}
  for(const o of B.values()){if(tek&&(o.gx!=tek.gx||o.gz!=tek.gz))continue;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setIndex(o.i);g.computeVertexNormals();{const n=g.attributes.normal.array;for(let i=0;i<n.length;i+=3){const y=n[i+1]+.75,l=Math.hypot(n[i],y,n[i+2]);n[i]/=l;n[i+1]=y/l;n[i+2]/=l}}const m=new THREE.Mesh(g,mat);m.receiveShadow=true;if(tek){cikan.push(m);continue}scene.add(m);dondur(m);cells.push({yol:1,I:m,x:(o.gx+.5)*1000,z:(o.gz+.5)*1000,min:0,far:1000});TS.n+=o.i.length/3}
  return cikan}
