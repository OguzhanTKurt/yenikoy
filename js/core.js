// Dünya: arazi, yollar, su, binalar, ağaçlar, gökyüzü. 1 birim = 1 metre. +X doğu, -Z kuzey.
'use strict';
const $=i=>document.getElementById(i),V3=THREE.Vector3,TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const hash=(a,b)=>{let h=Math.sin(a*127.1+b*311.7)*43758.5453;return h-Math.floor(h)};
const C=h=>new THREE.Color(h);
// Bölge güneye uzatılmışsa (liste.js: guney) harita ona göre büyür; ötekilerde 32 x 18 km.
const _bk=new URLSearchParams(location.search).get('bolge')||'';
const X0=-7000,X1=25000,Z0=-11000,Z1=Object.hasOwn(BOLGELER,_bk)&&BOLGELER[_bk].guney||7000,ST=31.25,NX=1025,NZ=(Z1-Z0)/ST+1,GX=X1-X0,GZ=Z1-Z0;
let W,HH,lakeM,zoneM=null,zoneW=0,zoneH=0,scene,cam,ren,sun,hemi,sky;
const _zBos=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);_zBos.needsUpdate=true;
const U={kes:135,t:{value:0},snow:{value:0},night:{value:0},mask:{value:null},vil:{value:null},zone:{value:_zBos},hasZone:{value:0},sunD:{value:new V3(0,1,0)},sunC:{value:new THREE.Color(1,1,1)},skyC:{value:new THREE.Color(.5,.7,1)},horC:{value:new THREE.Color(.8,.85,.9)},fogD:{value:4.2e-5},wind:{value:1},cloud:{value:.45},cut:{value:135},near:{value:52},gr:{value:35},noi:{value:null},fb:{value:null},tunA:{value:Array.from({length:6},()=>new THREE.Vector4())},tunB:{value:Array.from({length:6},()=>new THREE.Vector4())}};

async function inflate(b64){
  const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
function undelta(u,nx,nz,q){const d=new Int16Array(u.buffer),o=new Float32Array(nx*nz);for(let j=0;j<nz;j++){let p=0;for(let i=0;i<nx;i++){p+=d[j*nx+i];o[j*nx+i]=p/q}}return o}

// Arazi yüksekliği: çizilen üçgenlerle birebir aynı ara değer
function H0(x,z){
  let u=(x-X0)/ST,v=(z-Z0)/ST;const i=clamp(u|0,0,NX-2),j=clamp(v|0,0,NZ-2);u-=i;v-=j;
  const k=j*NX+i,a=HH[k],b=HH[k+1],c=HH[k+NX],d=HH[k+NX+1];
  return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
}
function H(x,z){// yamaç yollarının sekisiyle birlikte (tesviye.js)
  const b=TS.b;if(b){const u=Math.floor((x-X0)*.0625),v=Math.floor((z-Z0)*.0625);if(u>=0&&v>=0&&u<TS.w&&v<TS.h){const k=v*TS.w+u;if(b[k])return tesviyeY(x,z,k)}}return H0(x,z)}
// durağan nesneyi ve alt ağacını dondur: matris hesabı her karede atlanır
function dondur(o){if(!o)return o;o.updateMatrixWorld(true);o.traverse(q=>{q.matrixAutoUpdate=false;q.matrixWorldAutoUpdate=false});return o}
/* ---------- ışık havuzu: sahnede hep sabit sayıda PointLight durur ---------- */
const LAMB=[],LHAV=[],_lv=new V3,_ls=[];
function lamba(renk=0xffffff,siddet=0,uzaklik=0,sonum=2){
  const o=new THREE.Object3D();o.color=new THREE.Color(renk);o.intensity=siddet;o.distance=uzaklik;o.decay=sonum;LAMB.push(o);return o;
}
function lambaKur(){
  LHAV.length=0;const n=touch?2:4;
  for(let i=0;i<n;i++){const L=new THREE.PointLight(0xffffff,0,10,2);L.visible=true;scene.add(L);LHAV.push(L)}
}
function lambaTick(){
  const n=LHAV.length;if(!n)return;
  const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;let m=0;
  for(let i=0;i<LAMB.length;i++){
    const o=LAMB[i];if(!(o.intensity>0))continue;
    let p=o,ok=false;while(p){if(!p.visible)break;if(p===scene){ok=true;break}p=p.parent}
    if(!ok)continue;
    o.getWorldPosition(_lv);
    const dx=_lv.x-cx,dy=_lv.y-cy,dz=_lv.z-cz,d2=dx*dx+dy*dy+dz*dz,lim=o.distance+60;
    if(d2>=lim*lim)continue;
    let e=_ls[m];if(!e)e=_ls[m]={o:null,d2:0,x:0,y:0,z:0};
    e.o=o;e.d2=d2;e.x=_lv.x;e.y=_lv.y;e.z=_lv.z;m++;
  }
  for(let i=1;i<m;i++){const e=_ls[i];let j=i-1;while(j>=0&&_ls[j].d2>e.d2){_ls[j+1]=_ls[j];j--}_ls[j+1]=e}
  for(let i=0;i<n;i++){
    const L=LHAV[i];L.visible=true;
    if(i<m){const e=_ls[i],o=e.o;L.position.set(e.x,e.y,e.z);L.color.copy(o.color);L.intensity=o.intensity;L.distance=o.distance;L.decay=o.decay}
    else L.intensity=0;
  }
}
/* ---------- geometri sıkıştırma: dizinleme + Int8 normal + Uint16 renk ---------- */
let _skTab=new Int32Array(0),_skMap=new Int32Array(0),_skIdx=new Uint32Array(0);
function _skAl(n,cap){
  if(_skTab.length<cap)_skTab=new Int32Array(cap);
  if(_skMap.length<n)_skMap=new Int32Array(n);
  if(_skIdx.length<n)_skIdx=new Uint32Array(n);
  _skTab.fill(-1,0,cap);
}
function _skNorm(arr,n,map){
  const b=new Int8Array(n*4);
  if(map)for(let i=0,j=0;i<n;i++,j+=4){const k=map[i]*3;b[j]=Math.round(clamp(arr[k],-1,1)*127);b[j+1]=Math.round(clamp(arr[k+1],-1,1)*127);b[j+2]=Math.round(clamp(arr[k+2],-1,1)*127);b[j+3]=0}
  else for(let i=0,j=0;i<n;i++,j+=4){const k=i*3;b[j]=Math.round(clamp(arr[k],-1,1)*127);b[j+1]=Math.round(clamp(arr[k+1],-1,1)*127);b[j+2]=Math.round(clamp(arr[k+2],-1,1)*127);b[j+3]=0}
  return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b,4),3,0,true);
}
function _skCol(arr,n,map){
  const b=new Uint16Array(n*4);
  if(map)for(let i=0,j=0;i<n;i++,j+=4){const k=map[i]*3;b[j]=Math.round(arr[k]*65535);b[j+1]=Math.round(arr[k+1]*65535);b[j+2]=Math.round(arr[k+2]*65535);b[j+3]=65535}
  else for(let i=0,j=0;i<n;i++,j+=4){const k=i*3;b[j]=Math.round(arr[k]*65535);b[j+1]=Math.round(arr[k+1]*65535);b[j+2]=Math.round(arr[k+2]*65535);b[j+3]=65535}
  return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(b,4),3,0,true);
}
function sikistir(kok){
  if(!kok)return;
  const geolar=new Map(),ph=m=>m&&(m.isMeshPhongMaterial||m.isMeshStandardMaterial||m.isMeshPhysicalMaterial);
  kok.traverse(o=>{
    if(!o.isMesh||!o.geometry)return;const g=o.geometry;if(g.userData.sk)return;
    let d=geolar.get(g);if(!d)geolar.set(g,d={skip:false,noN:false});
    if(o.isSkinnedMesh||g.morphAttributes&&Object.keys(g.morphAttributes).length)d.skip=true;
    const m=o.material;if(Array.isArray(m)?m.some(ph):ph(m))d.noN=true;
  });
  for(const[g,d]of geolar){
    g.userData.sk=1;if(d.skip)continue;
    const attrs=g.attributes,pos=attrs.position;if(!pos||pos.isInterleavedBufferAttribute||!(pos.array instanceof Float32Array))continue;
    const N=pos.count;if(N<3)continue;
    const nAt=attrs.normal,cAt=attrs.color;
    const doN=!d.noN&&!!nAt&&!nAt.isInterleavedBufferAttribute&&!nAt.isInstancedBufferAttribute&&nAt.itemSize===3&&nAt.array instanceof Float32Array;
    let doC=!!cAt&&!cAt.isInterleavedBufferAttribute&&!cAt.isInstancedBufferAttribute&&cAt.itemSize===3&&cAt.array instanceof Float32Array;
    if(doC){const ca=cAt.array;for(let i=0;i<ca.length;i++){const v=ca[i];if(!(v>=0&&v<=1)){doC=false;break}}}
    let indexed=false;
    if(!g.index&&!(g.groups&&g.groups.length)&&N>=6&&N%3===0){
      const ak=[],aa=[],as=[];let okI=true,vBytes=0;
      for(const k in attrs){
        const a=attrs[k];if(a.isInstancedBufferAttribute)continue;
        if(a.isInterleavedBufferAttribute||!a.array){okI=false;break}
        if(k!='position'){ak.push(k);aa.push(a.array);as.push(a.itemSize)}
        vBytes+=k=='normal'&&doN?4:k=='color'&&doC?8:a.itemSize*a.array.BYTES_PER_ELEMENT;
      }
      if(okI){
        let cap=16;while(cap<N*2)cap<<=1;const mask=cap-1;_skAl(N,cap);
        const tab=_skTab,vmap=_skMap,idx=_skIdx,pa=pos.array,pb=new Uint32Array(pa.buffer,pa.byteOffset,pa.length);
        const nb=nAt&&!nAt.isInstancedBufferAttribute&&nAt.count===N&&nAt.array instanceof Float32Array&&nAt.itemSize===3?new Uint32Array(nAt.array.buffer,nAt.array.byteOffset,nAt.array.length):null;
        const uAt=attrs.uv,ub=uAt&&!uAt.isInstancedBufferAttribute&&uAt.count===N&&uAt.array instanceof Float32Array&&uAt.itemSize===2?new Uint32Array(uAt.array.buffer,uAt.array.byteOffset,uAt.array.length):null;
        const na=ak.length;let u=0;
        for(let i=0;i<N;i++){
          const pi=i*3;let h=2166136261,w=pb[pi];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619);
          w=pb[pi+1];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619);w=pb[pi+2];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619);
          if(nb){w=nb[pi];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619);w=nb[pi+1];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619);w=nb[pi+2];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619)}
          if(ub){const ui=i*2;w=ub[ui];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619);w=ub[ui+1];if((w<<1)===0)w=0;h=Math.imul(h^w,16777619)}
          h^=h>>>16;let slot=h&mask,found=-1;
          while(true){
            const uid=tab[slot];if(uid<0)break;
            const j=vmap[uid],pj=j*3;
            if(pa[pi]===pa[pj]&&pa[pi+1]===pa[pj+1]&&pa[pi+2]===pa[pj+2]){
              let eq=true;
              for(let a=0;a<na;a++){const arr=aa[a],sz=as[a],o1=i*sz,o2=j*sz;for(let c=0;c<sz;c++)if(arr[o1+c]!==arr[o2+c]){eq=false;break}if(!eq)break}
              if(eq){found=uid;break}
            }
            slot=(slot+1)&mask;
          }
          if(found<0){found=u;tab[slot]=u;vmap[u++]=i}
          idx[i]=found;
        }
        const oldB=N*vBytes,iB=u<=65535?2:4,newB=u*vBytes+N*iB;
        if(oldB-newB>=oldB*.15){
          indexed=true;
          const np=new Float32Array(u*3);for(let i=0;i<u;i++){const s=vmap[i]*3,t=i*3;np[t]=pa[s];np[t+1]=pa[s+1];np[t+2]=pa[s+2]}
          g.setAttribute('position',new THREE.BufferAttribute(np,3));
          for(let a=0;a<na;a++){
            const k=ak[a],arr=aa[a],sz=as[a];
            if(k=='normal'&&doN)g.setAttribute('normal',_skNorm(arr,u,vmap));
            else if(k=='color'&&doC)g.setAttribute('color',_skCol(arr,u,vmap));
            else{const out=new arr.constructor(u*sz);for(let i=0;i<u;i++){const s=vmap[i]*sz,t=i*sz;for(let c=0;c<sz;c++)out[t+c]=arr[s+c]}g.setAttribute(k,new THREE.BufferAttribute(out,sz,attrs[k].normalized))}
          }
          const oi=u<=65535?new Uint16Array(N):new Uint32Array(N);for(let i=0;i<N;i++)oi[i]=idx[i];
          g.setIndex(new THREE.BufferAttribute(oi,1));
        }
      }
    }
    if(!indexed){
      if(doN)g.setAttribute('normal',_skNorm(nAt.array,N,null));
      if(doC)g.setAttribute('color',_skCol(cAt.array,N,null));
    }
  }
}
function slope(x,z){return Math.hypot(H(x+20,z)-H(x-20,z),H(x,z+20)-H(x,z-20))/40}
function lakeAt(x,z){const i=Math.floor((x-X0)/ST),j=Math.floor((z-Z0)/ST);if(i<0||j<0||i>=NX-1||j>=NZ-1)return 0;const k=j*NX+i,m=lakeM[k]||lakeM[k+1]||lakeM[k+NX]||lakeM[k+NX+1];if(!m||KOY&&x>3600&&x<4560&&z<-7545-(x-4030)*.2)return 0;return H(x,z)<W.L[m-1]?W.L[m-1]:0}
// Uydu+OSM bölge sınıfı: 0 doğa, 1 köy, 2 banliyö, 3 şehir merkezi, 4 sanayi/ticari, 5 şehir parkı
function zoneAt(x,z){if(!zoneM)return 0;const i=clamp(((x-X0)/GX*zoneW)|0,0,zoneW-1),j=clamp(((z-Z0)/GZ*zoneH)|0,0,zoneH-1);return zoneM[j*zoneW+i]}

/* ---------- parça birleştirici ---------- */
const P=[];// {g,c}
function put(list,g,x,y,z,col,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
  const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz));
  g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(m);const n=g.attributes.position.count,c=C(col),a=new Float32Array(n*3);
  for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));list.push(g);return g;
}
const gBox=new THREE.BoxGeometry(1,1,1),gSph=new THREE.SphereGeometry(1,12,9),gCyl=new THREE.CylinderGeometry(1,1,1,12),gCone=new THREE.ConeGeometry(1,1,10),gCyl24=new THREE.CylinderGeometry(1,1,1,24);
for(const g of[gBox,gSph,gCyl,gCone,gCyl24])g.userData.sk=1;
const bx=(l,w,h,d,x,y,z,c,rx,ry,rz)=>put(l,gBox,x,y,z,c,rx,ry,rz,w,h,d);
const sp=(l,a,b,c,x,y,z,col,rx,ry,rz)=>put(l,gSph,x,y,z,col,rx,ry,rz,a,b,c);
const cy=(l,r,h,x,y,z,c,rx,ry,rz)=>put(l,gCyl,x,y,z,c,rx,ry,rz,r,h,r);
const cn=(l,r,h,x,y,z,c,rx,ry,rz)=>put(l,gCone,x,y,z,c,rx,ry,rz,r,h,r);
function merge(list){
  let n=0;for(const g of list)n+=g.attributes.position.count;const o=new THREE.BufferGeometry();
  for(const[k,s]of[['position',3],['normal',3],['color',3],['uv',2]]){const a=new Float32Array(n*s);let p=0;for(const g of list){a.set(g.attributes[k].array,p);p+=g.attributes[k].count*s}o.setAttribute(k,new THREE.BufferAttribute(a,s))}
  return o;
}
// gürültü dokusu: ekran kartı her pikselde yüzlerce işlem yerine tek okuma yapar
function noiseTex(){const n=256,a=new Uint16Array(n*n*4),h=THREE.DataUtils.toHalfFloat;let s=12345;for(let i=0;i<a.length;i++){s=(s*16807)%2147483647;a[i]=h(s/2147483647)}const t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;U.noi.value=t;
  // dört katmanlı bulutsu desen tek dokuda: 32 birimde bir yinelenir, birim başına 16 nokta
  const m=512,b=new Uint16Array(m*m),r=new Float32Array(65536);for(let i=0;i<65536;i++){s=(s*16807)%2147483647;r[i]=s/2147483647}
  const v=(x,y,p,o)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const q=(a,b)=>r[((((a%p)+p)%p)+(((b%p)+p)%p)*256+o)&65535],A=q(i,j),B=q(i+1,j),C=q(i,j+1),D=q(i+1,j+1);return A+(B-A)*f+(C-A)*g+(A-B-C+D)*f*g};
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=i/16,y=j/16;b[j*m+i]=h(v(x,y,32,0)*.5+v(x*2,y*2,64,9001)*.28+v(x*4,y*4,128,20011)*.15+v(x*8+.5,y*8+.5,256,40009)*.07)}
  const u=new THREE.DataTexture(b,m,m,THREE.RedFormat,THREE.HalfFloatType);u.wrapS=u.wrapT=THREE.RepeatWrapping;u.minFilter=u.magFilter=THREE.LinearFilter;u.generateMipmaps=false;u.needsUpdate=true;U.fb.value=u}
const NOISE=`
uniform sampler2D uNoi,uFb;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
vec2 h2(vec2 p){return texture2D(uNoi,(p+.5)/256.).gb;}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(uNoi,(i+f+.5)/256.).r;}
float fb(vec2 p){return texture2D(uFb,p/32.+.001).r;}
vec3 S(float r,float g,float b){return pow(vec3(r,g,b),vec3(2.2));}
`;
THREE.Material.prototype.customProgramCacheKey=function(){return this.onBeforeCompile===THREE.Material.prototype.onBeforeCompile?'':'m'+this.id};
const FLATN=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
const LEAF='\ndiffuseColor.rgb/=max(diffuseColor.a,.25);';
let vMat,vMatC;// genel köşe renkli malzeme; vMatC aynısı, çoğaltılan nesneler için
function snowTop(m,amt=1){// üst yüzlere kar
  const old=m.onBeforeCompile;
  m.onBeforeCompile=s=>{old&&old.call(m,s);s.uniforms.uSnow=U.snow;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vUp;').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\nvUp=(vec4(transformedNormal,0.)*viewMatrix).y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vUp;uniform float uSnow;').replace('#include <color_fragment>',`#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),uSnow*smoothstep(.35,.75,vUp)*${amt.toFixed(2)});`)};
  return m;
}

/* ---------- arazi ---------- */
function araziRenk(far){return`
      float big=fb(p*.0016),mid=fb(p*.012),fine=.5,gr=.5;if(dist<400.)fine=mix(vn(p*.9)*.6+vn(p*3.7)*.4,.5,smoothstep(60.,400.,dist));if(dist<45.)gr=mix(vn(p*11.)*.6+vn(p*27.)*.4,.5,smoothstep(8.,45.,dist));fine=clamp(fine*.72+gr*.6-.16,0.,1.);
      vec3 dry=mix(S(.71,.62,.40),S(.62,.56,.34),mid),grn=mix(S(.42,.47,.22),S(.34,.43,.19),mid);
      float g=smoothstep(.50,.80,big+(vP.y-1050.)*.00030+mid*.25-.08);
      vec3 c=mix(dry,grn,g);
      c=mix(c,mix(S(.56,.49,.40),S(.66,.55,.43),vn(p*.05)),smoothstep(.10,.30,sl+mid*.08-.03));
      c=mix(c,S(.55,.53,.50),smoothstep(.34,.5,sl+(fine-.5)*.1));
      float f=${far?'smoothstep(.0045,.0012,sl)*step(vP.y,1000.)':'smoothstep(.009,.003,sl)*smoothstep(1010.,960.,vP.y)'};
      vec4 k=vec4(0),zn=vec4(0);
      ${far?'':`vec2 muv=vec2((p.x-(${X0}.))/${GX}.,(p.y-(${Z0}.))/${GZ}.);k=texture2D(uMask,muv);if(uHasZone>.5)zn=texture2D(uZone,muv);`}
      float cityM=clamp(zn.r+zn.g+zn.b,0.,1.);
      if(f>.01){
        vec2 q=mat2(.985,.174,-.174,.985)*p/vec2(150.,82.)+vec2(vn(p*.004),vn(p*.004+9.))*.55,ip=floor(q),fp=fract(q);float d1=9.,d2=9.;vec2 id=vec2(0);
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(i,j),r=o+.2+.6*h2(ip+o)-fp;float d=max(abs(r.x),abs(r.y))*.75+dot(r,r)*.35;if(d<d1){d2=d1;d1=d;id=ip+o;}else if(d<d2)d2=d;}
        float h=h1(id+3.1),a=h1(id+8.)<.5?.17:1.74;vec2 dir=vec2(cos(a),sin(a));
        vec3 fc=h<.40?S(.80,.68,.43):h<.60?S(.38,.47,.22):h<.76?S(.50,.39,.27):h<.88?S(.38,.50,.33):S(.60,.56,.34);
        float row=sin(dot(p,dir)*(h<.4?1.4:3.2));fc*=1.+row*.10*smoothstep(260.,20.,dist)+(vn(p*.06)-.5)*.22;
        float e=smoothstep(.05,.012,d2-d1);fc=mix(fc,S(.30,.38,.17),e*.85);
        c=mix(c,fc,f*(1.-k.r*.9)*(1.-cityM*.96)*${far?'1.':'(uHasZone>.5?smoothstep(3.,18.,vP.y):1.)'});
      }
      c=mix(c,mix(S(.30,.41,.16),S(.38,.47,.20),fine),k.g*.8);
      if(uHasZone>.5){
        if(zn.a>.01)c=mix(c,mix(S(.58,.52,.40),S(.43,.47,.27),smoothstep(.4,.6,fb(p*.05))),zn.a*.68);
        if(zn.r>.01){vec3 urb=mix(S(.47,.48,.49),S(.59,.59,.57),fb(p*.08))*(.90+.18*vn(p*2.4));c=mix(c,urb,clamp(zn.r*1.12,0.,.92));}
        if(zn.b>.01){vec3 ind=mix(S(.37,.38,.40),S(.48,.49,.48),fb(p*.05))*(.88+.20*vn(p*1.9));c=mix(c,ind,clamp(zn.b*1.12,0.,.94));}
        if(zn.g>.01){vec3 prk=mix(S(.24,.45,.18),S(.34,.53,.22),fb(p*.06))*(.92+.16*vn(p*3.1));c=mix(c,prk,clamp(zn.g*1.15,0.,.92));}
      }else if(k.r>.01)c=mix(c,mix(S(.60,.53,.41),S(.44,.47,.27),smoothstep(.4,.6,fb(p*.05))),k.r*.85);
      ${KOY?'c=mix(c,S(.36,.44,.22),k.b*.8);':'if(k.b>.01){vec3 cim=mix(S(.31,.42,.18),S(.43,.49,.25),fb(p*.06)+(vn(p*.9)-.5)*.35),orm=mix(S(.17,.27,.11),S(.29,.40,.16),smoothstep(.35,.65,fb(p*.045)));c=mix(c,mix(cim,orm,smoothstep(.6,.92,k.b)),smoothstep(.04,.55,k.b)*.93);}'}
      ${far&&!KOY?'float dag=smoothstep(8600.,9300.,p.y)*smoothstep(60.,150.,vP.y)*(1.-smoothstep(9000.,13000.,abs(p.x+2600.)))*smoothstep(.30,.48,fb(p*.0021)+.14);c=mix(c,mix(S(.17,.27,.11),S(.29,.40,.16),mid),dag*.92);':''}
      ${!KOY?'':'if(p.y<-7000.){float dz=-7495.-(p.x-4030.)*.2-p.y,w=mix(205.,70.,clamp(dz/290.,0.,1.));float dm=step(-20.,dz)*step(dz,290.)*smoothstep(w+8.,w-8.,abs(p.x-4030.+dz*.05)+(fine-.5)*14.);c=mix(c,mix(S(.50,.47,.43),S(.66,.62,.56),h1(floor(p*.5))*.6+fine*.4)*(.9+.14*step(.93,fract(dz/60.))),dm);}'}
      ${far||!KOY?'':`vec2 vu=vec2((p.x+480.)/960.,(p.y+320.)/640.);if(vu.x>0.&&vu.x<1.&&vu.y>0.&&vu.y<1.){vec4 v=texture2D(uVil,vu);vec3 vc=pow(v.rgb,vec3(2.2));float ed=smoothstep(0.,.05,vu.x)*smoothstep(1.,.95,vu.x)*smoothstep(0.,.05,vu.y)*smoothstep(1.,.95,vu.y);c=mix(c,vc,v.a*ed);}`}
      c*=.80+fine*.40;`}
function terrainMat(far){
  const m=new THREE.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{uMask:U.mask,uVil:U.vil,uZone:U.zone,uHasZone:U.hasZone,uSnow:U.snow,uNoi:U.noi,uFb:U.fb,...(far?{}:{uDerM:U.derM,uDerO:U.derO}),...(KOY?{}:{uTunA:U.tunA,uTunB:U.tunB})});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNn=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vNn;uniform sampler2D uMask,uVil,uZone;uniform float uSnow,uHasZone;'+(far?'':'uniform sampler2D uDerM;uniform vec4 uDerO;')+(KOY?'':'uniform vec4 uTunA[6],uTunB[6];')+NOISE)
    .replace('#include <color_fragment>',`
    {
      vec2 p=vP.xz;${KOY?'':'for(int i=0;i<6;i++){vec4 A=uTunA[i],B=uTunB[i];if(B.x>0.){vec2 d=vP.xz-A.xy;float u=dot(d,A.zw),v=abs(d.x*A.w-d.y*A.z),yol=B.z+B.w*u;if(u>0.&&u<B.y&&v<B.x+max(0.,u-40.)*.06&&vP.y>yol-.6&&vP.y<yol+7.05)discard;if(u<=0.&&u>-14.&&v<B.x-1.95&&vP.y>yol+.15&&vP.y<yol+7.05)discard;}}'}${far?'':'if(uDerO.w>.5){vec2 dp=p-uDerO.xy;if(max(abs(dp.x),abs(dp.y))<uDerO.z*.5-20.&&texture2D(uDerM,dp/uDerO.z+.5).r>.5)discard;}'}float dist=length(vP-cameraPosition);vec3 n=normalize(vNn);float sl=1.-n.y;
      ${araziRenk(far)}
      if(uSnow>.005){float sn=uSnow*smoothstep(.62,.25,sl+(fine-.5)*.2)*(.86+.14*vn(p*.4));c=mix(c,vec3(.82,.87,.95),clamp(sn,0.,.97));}
      float cap=smoothstep(2150.,2500.,vP.y+mid*300.)*(1.-smoothstep(.25,.45,sl));c=mix(c,vec3(.85,.89,.95),cap);
      diffuseColor.rgb=c;
    }`);
  };
  return m;
}
// 1x1 km'lik parçalar; uzaktakiler seyrek örneklenir, kenar etekleri aradaki çatlağı kapatır
let araziMat=null;const arazi=[],buyA=[],tabela=[];let araX=1e9,araZ=1e9;
function makeTerrain(){
  const mat=araziMat=terrainMat(false),C=32,w=C+1,ix=[];
  for(const s of[1,2,4,8]){const I=[],kn=(a,b)=>{const A=a,B=b,A2=w*w+kenar(a),B2=w*w+kenar(b);I.push(A,B,A2,B,B2,A2,A,A2,B,B,A2,B2)},kenar=k=>{const i=k%w,j=k/w|0;return j==0?i:j==C?w+i:i==0?2*w+j:3*w+j};
    for(let j=0;j<C;j+=s)for(let i=0;i<C;i+=s){const a=j*w+i,b=a+s,c=a+s*w,d=c+s;I.push(a,c,b,b,c,d)}
    const e=(f)=>{for(let k=0;k<C;k+=s)kn(f(k),f(k+s))};if(s>0){e(k=>k);e(k=>C*w+k)}
    // yan kenarlar: köşeler üst/alt şeritle ortak, ayrı etek noktası kullanır
    for(let k=0;k<C;k+=s)for(const[x,o]of[[0,2],[C,3]]){const A=k*w+x,B=(k+s)*w+x,A2=w*w+o*w+k,B2=w*w+o*w+k+s;I.push(A,B,A2,B,B2,A2,A,A2,B,B,A2,B2)}
    ix.push(new THREE.BufferAttribute(new Uint16Array(I),1))}
  const nr=(i,j,n,k)=>{const a=(ii,jj)=>HH[clamp(jj,0,NZ-1)*NX+clamp(ii,0,NX-1)],x=a(i-1,j)-a(i+1,j),z=a(i,j-1)-a(i,j+1),y=2*ST,l=Math.hypot(x,y,z);n[k]=x/l*127;n[k+1]=y/l*127;n[k+2]=z/l*127};
  for(let cj=0;cj<(NZ-1)/C;cj++)for(let ci=0;ci<(NX-1)/C;ci++){
    const N=w*w+4*w,p=new Float32Array(N*3),n=new Int8Array(N*4);let k=0,lo=1e9,hi=-1e9;const put=(i,j,dy)=>{const I=ci*C+i,J=cj*C+j,h=HH[J*NX+I];p[k*3]=X0+I*ST;p[k*3+1]=h-dy;p[k*3+2]=Z0+J*ST;nr(I,J,n,k*4);k++;lo=Math.min(lo,h);hi=Math.max(hi,h)};
    for(let j=0;j<=C;j++)for(let i=0;i<=C;i++)put(i,j,0);const et=ci==0||cj==0||ci==(NX-1)/C-1||cj==(NZ-1)/C-1?250:28;for(let i=0;i<=C;i++)put(i,0,et);for(let i=0;i<=C;i++)put(i,C,et);for(let j=0;j<=C;j++)put(0,j,et);for(let j=0;j<=C;j++)put(C,j,et);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,4,true));g.setIndex(ix[0]);const cx=X0+(ci+.5)*C*ST,cz=Z0+(cj+.5)*C*ST;g.boundingSphere=new THREE.Sphere(new V3(cx,(lo+hi)/2,cz),Math.hypot(C*ST*.7072,(hi-lo)/2+et));
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);dondur(m);arazi.push({g,m,x:cx,z:cz,ix,l:0,b:(cj/3|0)*8+(ci/4|0)})}
  // çok uzakta 4x3 parça tek seyrek yüzey olur
  for(let cj=0,sira=Math.ceil((NZ-1)/96);cj<sira;cj++)for(let ci=0;ci<8;ci++){const nx=16,nz=Math.min(12,(NZ-1-cj*96)/8),p=[],n=[],I=[],q=[0,0,0,0];let lo=1e9,hi=-1e9;const put=(i,j,dy)=>{const a=ci*128+i*8,b=cj*96+j*8,h=HH[b*NX+a];p.push(X0+a*ST,h-dy-4,Z0+b*ST);nr(a,b,q,0);n.push(q[0],q[1],q[2],0);lo=Math.min(lo,h);hi=Math.max(hi,h);return p.length/3-1},id=[];
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)id.push(put(i,j,0));const w1=nx+1;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*w1+i;I.push(a,a+w1,a+1,a+1,a+w1,a+w1+1)}
    const et=(f,m)=>{let o=null;for(let k=0;k<=m;k++){const[i,j]=f(k),a=j*w1+i,b=put(i,j,ci==0||cj==0||ci==7||cj==sira-1?250:70);if(o)I.push(o[0],a,o[1],a,b,o[1],o[0],o[1],a,a,o[1],b);o=[a,b]}};et(k=>[k,0],nx);et(k=>[k,nz],nx);et(k=>[0,k],nz);et(k=>[nx,k],nz);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(n),4,true));g.setIndex(I);const x=X0+(ci*4+2)*1000,z=Z0+(cj*96+nz*4)*ST;g.boundingSphere=new THREE.Sphere(new V3(x,(lo+hi)/2,z),Math.hypot(2500,(hi-lo)/2+250));const m=new THREE.Mesh(g,mat);m.visible=false;scene.add(m);dondur(m);buyA.push({m,x,z,on:false})}
}
function updArazi(x,z,f){if(!f&&Math.hypot(x-araX,z-araZ)<60)return;araX=x;araZ=z;const k=clamp(U.uzak||1,.7,2);for(const b of buyA){b.on=Math.max(Math.abs(b.x-x)-2000,Math.abs(b.z-z)-1500)>8500*k;b.m.visible=b.on}for(const t of tabela)t.visible=Math.hypot(t.position.x-x,t.position.z-z)<1100;for(const a of arazi){if(a.m.visible=!buyA[a.b].on);else continue;const d=Math.max(Math.abs(a.x-x),Math.abs(a.z-z))-500,l=d<2200*k?0:d<5200*k?1:d<11000*k?2:3;if(l!=a.l){a.l=l;a.g.setIndex(a.ix[l])}}}
function makeFar(far,fm){
  const N=151,p=[],ix=[],wi=[],wp=[],L=W.L[0];
  const inside=(x,z)=>x>X0+50&&x<X1-50&&z>Z0+50&&z<Z1-50;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-31000+i*400,z=-31750+j*400;p.push(x,far[j*N+i]-(inside(x,z)?90:0),z)}
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+1,c=a+N,d=c+1;
    const x=-31000+i*400,z=-31750+j*400;if(inside(x,z)&&inside(x+400,z+400))continue;ix.push(a,c,b,b,c,d);
    if((fm[a]||fm[b]||fm[c]||fm[d])&&(!KOY||x>=4990)){const s=wp.length/3;wp.push(x,L,z,x+400,L,z,x,L,z+400,x+400,L,z+400);wi.push(s,s+2,s+1,s+1,s+2,s+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,terrainMat(true));m.frustumCulled=false;scene.add(m);
  return[wp,wi];
}
/* ---------- maske dokuları ---------- */
function masks(){
  const c=document.createElement('canvas');c.width=touch?2048:4096;c.height=Math.round(c.width*GZ/GX);const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);{const k=c.width/GX,q=c.height/GZ;g.setTransform(k,0,0,q,-X0*k,-Z0*q)}g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';
  for(const w of W.wat){g.strokeStyle='rgba(0,110,0,1)';for(const k of[60,28]){g.lineWidth=k+w[0]*2;line(g,w,1);}}
  for(const p of W.res){poly(g,p);g.fillStyle='#a00000';g.fill();g.strokeStyle='#500000';g.lineWidth=30;g.stroke()}
  for(const p of W.cem){poly(g,p);g.fillStyle='#0000ff';g.fill()}
  if(W.ormanM){const o=W.orman,k=document.createElement('canvas');k.width=o.w;k.height=o.h;const q=k.getContext('2d'),im=q.createImageData(o.w,o.h);for(let i=0;i<W.ormanM.length;i++){im.data[i*4+2]=W.ormanM[i];im.data[i*4+3]=255}q.putImageData(im,0,0);g.drawImage(k,X0,o.z0,o.w*ST,o.h*ST)}// yeşillik: çim ve orman (mavi kanal)
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=4;t.onUpdate=()=>{c.width=c.height=1;t.onUpdate=null};U.mask.value=t;
  // köyün ayrıntılı zemini (uydu görüntüsünden ölçülen tarlalar)
  const v=document.createElement('canvas');v.width=2048;v.height=1365;const q=v.getContext('2d'),s=v.width/960;q.setTransform(s,0,0,s,480*s,320*s);
  q.fillStyle='rgba(112,118,62,.8)';q.fillRect(-480,-320,960,640);
  const col={W:'#cbb07a',G:'#5b7a36',D:'#8b745a',T:'#6d9078',S:'#ac9a70',O:'#4d6c34'},alt={W:'#bfa06a',G:'#4e6d2d',D:'#7d6750',T:'#5b7f64',S:'#a08e66',O:'#5d7a3e'};
  for(const[t,p]of W.fields){q.save();q.beginPath();p.forEach((a,i)=>i?q.lineTo(a[0],-a[1]):q.moveTo(a[0],-a[1]));q.closePath();q.fillStyle=col[t];q.fill();q.strokeStyle='#4c5f2c';q.lineWidth=2.4;q.stroke();q.clip();
    const a=Math.atan2(-(p[1][1]-p[0][1]),p[1][0]-p[0][0]),cx=p.reduce((s,a)=>s+a[0],0)/p.length,cz=-p.reduce((s,a)=>s+a[1],0)/p.length;q.translate(cx,cz);q.rotate(a);q.strokeStyle=alt[t];q.lineWidth=t=='W'?1.3:1;const st=t=='W'?4:2.4;q.globalAlpha=.7;
    if(t!='S')for(let y=-130;y<130;y+=st){q.beginPath();q.moveTo(-140,y);q.lineTo(140,y);q.stroke()}q.restore()}
  const dirt=(pts,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();pts.forEach((a,i)=>i?q.lineTo(...a):q.moveTo(...a));q.stroke()};
  // avlular ve ara yollar
  for(const b of W.b)if(Math.abs(b[0])<460&&Math.abs(b[1])<300){q.save();q.translate(b[0],-b[1]);q.rotate(-b[4]*Math.PI/180);q.fillStyle='rgba(158,143,116,.75)';q.fillRect(-b[2]/2-3,-b[3]/2-3,b[2]+6,b[3]+6);q.restore()}
  for(const[w,c]of[[7,'#9c8d72'],[4,'#b0a083']]){dirt([[-28,-13],[-10,-13.5],[12,-14.5],[24,-19],[30,-21],[32,-10]],w,c);dirt([[28,-19],[18,-33],[13,-48],[6,-60],[-2,-70]],w-1,c);dirt([[34,1],[30,-4],[27,12],[28,30],[20,50],[-10,52],[-22,50]],w,c);dirt([[28,52],[46,58],[48,78],[40,95]],w,c);dirt([[29,-22],[33,-60],[28,-86]],w,c)}
  q.fillStyle='rgba(120,128,70,.9)';q.fillRect(-20,-28,34,7);q.fillStyle='rgba(165,150,120,.95)';q.fillRect(-3,-28,18,9);
  const vt=new THREE.CanvasTexture(v);vt.flipY=false;vt.anisotropy=8;vt.onUpdate=()=>{v.width=v.height=1;vt.onUpdate=null};U.vil.value=vt;
  if(zoneM&&zoneW&&zoneH){
    const d=new Uint8Array(zoneW*zoneH*4);
    for(let i=0;i<zoneW*zoneH;i++){const z=zoneM[i];d[i*4]=z==3?255:z==2?140:0;d[i*4+1]=z==5?255:0;d[i*4+2]=z==4?255:0;d[i*4+3]=z==1?255:0}
    const zt=new THREE.DataTexture(d,zoneW,zoneH,THREE.RGBAFormat);zt.flipY=false;zt.minFilter=zt.magFilter=THREE.LinearFilter;zt.generateMipmaps=false;zt.needsUpdate=true;U.zone.value=zt;U.hasZone.value=1;
  }
}
function line(g,a,o){g.beginPath();let x=0,y=0;for(let i=o;i<a.length;i+=2){x+=a[i];y+=a[i+1];i==o?g.moveTo(x/10,-y/10):g.lineTo(x/10,-y/10)}g.stroke()}
function poly(g,p){g.beginPath();p.forEach((a,i)=>i?g.lineTo(a[0],-a[1]):g.moveTo(a[0],-a[1]));g.closePath()}
const pts=(a,o)=>{const r=[];let x=0,y=0;for(let i=o;i<a.length;i+=2){x+=a[i];y+=a[i+1];r.push([x/10,-y/10])}return r};

/* ---------- yollar ve dereler ---------- */
// tam sayı kümesi: komşu 32 anahtar tek girdide (çimen engeli ızgarası, Map'ten çok küçük)
function bitKume(){const m=new Map;return{set(k){m.set(k>>5,m.get(k>>5)|1<<(k&31))},has(k){return(m.get(k>>5)&1<<(k&31))!==0}}}
const RO=[.30,.28,.26,.20,.15,.12],SEV=1.2,rGrid=new Map(),wGrid=bitKume(),chains=[],GOB=[];let YOL=null;// SEV: banketin eni, GOB: döner kavşaklar
const uzun=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
function yumusat(p,w){// keskin köşeyi kısa bir yaya çevir; uçlar yerinde kalır
  if(p.length<3)return p;const r=[p[0]];for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],c=p[i+1],u=Math.hypot(a[0]-b[0],a[1]-b[1]),v=Math.hypot(c[0]-b[0],c[1]-b[1]);if(u<.3||v<.3){r.push(b);continue}
    const t=Math.acos(clamp(-((a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]))/u/v,-1,1));if(t<.2){r.push(b);continue}const d=Math.min(u*.48,v*.48,w*(.6+t*1.3)),A=[b[0]+(a[0]-b[0])/u*d,b[1]+(a[1]-b[1])/u*d],C2=[b[0]+(c[0]-b[0])/v*d,b[1]+(c[1]-b[1])/v*d],n=Math.ceil(t/.22);
    for(let k=0;k<=n;k++){const q=k/n,e=1-q;r.push([e*e*A[0]+2*q*e*b[0]+q*q*C2[0],e*e*A[1]+2*q*e*b[1]+q*q*C2[1]])}}
  r.push(p[p.length-1]);return r}
function yolHazirla(){// harita çizgilerinden yollar: göbekler tam daire, köşeler yay, kavşaklar tek parça
  let L=W.roads.map(r=>({c:r[0],w:r[1],br:KOY?0:r[2]||0,p:pts(r,3)}));if(!KOY&&window.GLB&&GLB.liste.length&&GLB.yolKes)L=GLB.yolKes(L);const halka=[];
  L=L.filter(r=>{const p=r.p,n=p.length,l=uzun(p);if(r.c>2||n<8||l<30||l>260||Math.hypot(p[0][0]-p[n-1][0],p[0][1]-p[n-1][1])>1.5)return true;let A=0,x=0,z=0;for(let i=1;i<n;i++){const k=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])/l;A+=p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1];x+=(p[i][0]+p[i-1][0])/2*k;z+=(p[i][1]+p[i-1][1])/2*k}if(2*Math.PI*Math.abs(A)/l/l<.85)return true;
    const w=Math.max(r.w,6.5),R=l/TAU;halka.push({c:1,w,p:[...Array(49)].map((_,i)=>[x+Math.cos(i/48*TAU)*R,z+Math.sin(i/48*TAU)*R]),halka:1});GOB.push({x,z,R,w,ic:R-w/2,k:r.c});return false});
  // göbeğe gelen yollar halkanın dışında biter
  for(const g of GOB){const T=g.R+g.w/2-.7,N=[];for(const r of L){const p=r.p;if(!p.some(q=>Math.hypot(q[0]-g.x,q[1]-g.z)<T)){N.push(r);continue}let cur=[];const bit=()=>{if(cur.length>1&&uzun(cur)>2)N.push({...r,p:cur});cur=[]};
      for(let i=0;i<p.length;i++){const q=p[i],ic=Math.hypot(q[0]-g.x,q[1]-g.z)<T;if(i){const o=p[i-1],oi=Math.hypot(o[0]-g.x,o[1]-g.z)<T;if(oi!=ic){let a=0,b=1;for(let k=0;k<24;k++){const m=(a+b)/2;(Math.hypot(lerp(o[0],q[0],m)-g.x,lerp(o[1],q[1],m)-g.z)<T)==oi?a=m:b=m}cur.push([lerp(o[0],q[0],a),lerp(o[1],q[1],a)]);if(ic)bit()}}if(!ic)cur.push(q)}bit()}L=N}
  if(GOB.length)W.b=W.b.filter((b,i)=>i<W.nh||!GOB.some(g=>Math.hypot(b[0]-g.x,-b[1]-g.z)<g.R+g.w/2+1+Math.min(b[2],b[3])/2));
  // üç ve daha çok kolun birleştiği yer: çizgisiz tek parça asfalt
  const D=new Map(),ek=(q,r,n)=>{const k=Math.round(q[0]*2)+','+Math.round(q[1]*2),d=D.get(k)||D.set(k,{x:q[0],z:q[1],n:0,w:0,c:9}).get(k);d.n+=n;d.w=Math.max(d.w,r.w);d.c=Math.min(d.c,r.c)};for(const r of L)if(r.c<4)r.p.forEach((q,i)=>ek(q,r,i&&i<r.p.length-1?2:1));
  const yama=[...D.values()].filter(d=>d.n>2).map(d=>({x:d.x,z:d.z,R:d.w/2*1.12+.7,c:d.c}));
  for(const r of L)if(r.c<5)r.p=yumusat(r.p,r.w);return YOL={L:[...L,...halka].sort((a,b)=>b.c-a.c),yama}}
const yolda=(x,z,r)=>{const l=rGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(l)for(let i=0;i<l.length;i++){const s=l[i];if(s.r==r||s.r._kopru||s[5]>3)continue;const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1),ex=x-s[0]-dx*t,ez=z-s[1]-dz*t;if(ex*ex+ez*ez<s[4]*s[4])return true}return false};// nokta başka bir yolun içinde mi
function ribbons(list,step,off,mat,chunk,s0=2.2,min=0,far=1e9,yama,tek){// tek: true ise parçalar akışa yazılır, metin ise yalnız o parça kurulur
  if(tek===true){const D=new Map();for(const r of list){let son='';for(let i=0;i<r.p.length;i++){const a=r.p[i?i-1:0],b=r.p[i],n=i?Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(r.c===0?s0:step))):1;for(let k=1;k<=n;k++){const key=Math.floor(lerp(a[0],b[0],k/n)/chunk)+','+Math.floor(lerp(a[1],b[1],k/n)/chunk);if(key!=son){son=key;(D.get(key)||D.set(key,new Set).get(key)).add(r)}}}}
    for(const[key,l]of D){const[gx,gz]=key.split(',').map(Number);akis((gx+.5)*chunk,(gz+.5)*chunk,min,far,()=>ribbons([...l],step,off,mat,chunk,s0,min,far,yama,key))}return}
  const[tx,tz]=tek?tek.split(',').map(Number):[0,0],icte=q=>!!q&&Math.floor(q[0]/chunk)==tx&&Math.floor(q[1]/chunk)==tz;
  const B=new Map(),hFn=min?H0:H,invC=1/chunk;
  const vx=new Float64Array(5),vy=new Float64Array(5),vz=new Float64Array(5),ve=new Float64Array(5),vo=new Uint8Array(5),es=new Float64Array(5);
  for(const r of list){
    const p=[];for(let i=0;i<r.p.length;i++){if(i){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/(r.c===0?s0:step)));for(let k=1;k<=n;k++)p.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}else p.push(r.p[0])}
    const hw=r.w/2,m=yama&&r.c<4?5:3,hasKot=!!(yama&&KAV.hazir&&r.c>0&&r.c<4),offR=off(r);
    if(m>3){es[0]=-hw-SEV;es[1]=-hw;es[2]=0;es[3]=hw;es[4]=hw+SEV}else{es[0]=-hw;es[1]=0;es[2]=hw}
    let len=0,prev=null,cur=null,cgx=1e9,cgz=1e9,co=null;
    for(let i=0;i<p.length;i++){
      const pi=p[i],px=pi[0],pz=pi[1],a=p[i>0?i-1:0],b=p[i<p.length-1?i+1:p.length-1];
      let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
      if(i)len+=Math.hypot(px-p[i-1][0],pz-p[i-1][1]);
      if(tek&&!icte(pi)&&!icte(p[i-1])&&!icte(p[i+1])){cur=null;continue}
      const gx=Math.floor(px*invC),gz=Math.floor(pz*invC);
      let o;if(gx===cgx&&gz===cgz)o=co;else{cgx=gx;cgz=gz;const key=gx+','+gz;o=B.get(key);if(!o)B.set(key,o={p:[],u:[],c:[],i:[],k:[],gx,gz});co=o}
      const ks=yama&&KAV.hazir?KAV.seritKes(px,pz,r):0;
      let o0=false,o1=false;
      if(m>3){
        const dhw=hw+.15,x0=px+dz*dhw,z0=pz-dx*dhw,x1=px-dz*dhw,z1=pz+dx*dhw;
        o0=yolda(x0,z0,r)||(ks==1&&!!KAV.yol(x0,z0));
        o1=yolda(x1,z1,r)||(ks==1&&!!KAV.yol(x1,z1));
      }
      const urb=zoneAt(px,pz)>=2,cl=ks==1?(r.c==0?.75:r.c<3||urb?1.48:3.2):m>3&&r.c==0&&(o0||o1)?.75:ks==2&&r.c==0?.25:(r.c==3&&urb?2.15:r.c);
      // kesit köşelerini bir kez hesapla (parça sınırında ve banket büzüşmesinde H/kot yinelenmez)
      for(let j=0;j<m;j++){
        let e=es[j];if(m>3){if(j==0&&o0)e=-hw;else if(j==4&&o1)e=hw}
        ve[j]=e;vo[j]=m>3&&j!=2&&(j>2?o1:o0)?1:(urb&&r.c<4?2:0);
        if(m>3&&j==1&&o0){vx[1]=vx[0];vy[1]=vy[0];vz[1]=vz[0];continue}
        if(m>3&&j==4&&o1){vx[4]=vx[3];vy[4]=vy[3];vz[4]=vz[3];continue}
        const dis=Math.abs(e)>hw,x=px-dz*e,z=pz+dx*e,yk=dis?(urb?.06:-.10):(hasKot?KAV.kot(x,z,r):offR);
        vx[j]=x;vy[j]=hFn(x,z)+yk;vz[j]=z;
      }
      const emit=t=>{const s=t.p.length/3;for(let j=0;j<m;j++){t.p.push(vx[j],vy[j],vz[j]);t.u.push(ve[j],len);t.c.push(cl,hw,vo[j])}return s};
      const bag=(t,a0,b0)=>{for(let k=0;k<m-1;k++)(m>3&&(k==0||k==m-2)?t.k:t.i).push(a0+k,a0+k+1,b0+k,a0+k+1,b0+k+1,b0+k)};
      if(cur&&cur!==o){const s=emit(cur);bag(cur,prev,s);prev=emit(o)}
      else{const s=emit(o);if(cur)bag(o,prev,s);prev=s}
      cur=o;
    }
  }
  if(tek)for(const k of[...B.keys()])if(k!=tek)B.delete(k);
  const cikan=[];
  if(yama&&KAV.hazir)KAV.asfaltEkle(B,chunk);else for(const y of yama||[]){const o=B.get(Math.floor(y.x/chunk)+','+Math.floor(y.z/chunk));if(!o)continue;const s=o.p.length/3,c=y.c<3?1.5:3.2,h=RO[y.c]+.04;for(const f of[0,.55,1])for(let k=0;k<16;k++){const a=k/16*TAU,x=y.x+Math.cos(a)*y.R*f,z=y.z+Math.sin(a)*y.R*f;o.p.push(x,H(x,z)+h,z);o.u.push(y.R*f,0);o.c.push(c,y.R,0)}
    for(let f=0;f<2;f++)for(let k=0;k<16;k++){const a=s+f*16+k,b=s+f*16+(k+1)%16;o.i.push(a,b,a+16,b,b+16,a+16)}}
  for(const o of B.values()){const g=new THREE.BufferGeometry(),pn=o.p.length,na=new Float32Array(pn);for(let i=1;i<pn;i+=3)na[i]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.BufferAttribute(na,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.setAttribute('cls',new THREE.Float32BufferAttribute(o.c,3));g.setIndex(o.k.concat(o.i));const m=new THREE.Mesh(g,mat);m.receiveShadow=true;if(tek){cikan.push(m);continue}scene.add(m);dondur(m);if(min||far<1e9)cells.push({yol:1,I:m,x:(o.gx+.5)*chunk,z:(o.gz+.5)*chunk,min,far})}
  return cikan}
function makeRoads(){
  const mat=new THREE.MeshLambertMaterial({color:0xffffff,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,transparent:true});
  mat.onBeforeCompile=s=>{FLATN(s);s.uniforms.uSnow=U.snow;s.uniforms.uNoi=U.noi;s.uniforms.uFb=U.fb;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 cls;varying vec2 vC,vU;varying float vO;varying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=cls.xy;vO=cls.z;vU=uv;vP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vC,vU;varying float vO;varying vec3 vP;uniform float uSnow;'+NOISE).replace('#include <color_fragment>',`{
      float d=length(vP-cameraPosition),a=abs(vU.x),e=vC.y-a,n=vn(vP.xz*1.7)*.5+vn(vP.xz*.35)*.5,g=mix(vn(vP.xz*9.),.5,smoothstep(20.,90.,d));vec3 c;float al=1.;vec3 tp=mix(S(.55,.50,.36),S(.66,.60,.45),n)*(.86+g*.28);
      if(vC.x<2.5){c=mix(S(.40,.40,.41),S(.52,.51,.49),n)*(.88+g*.24);
        if(vC.x<.5){
          if(vC.y>=5.5){c=mix(S(.32,.33,.35),S(.44,.44,.45),n)*(.88+g*.22);float l=smoothstep(.11,.06,abs(e-.38));float dsh=step(.42,fract(vU.y/15.));l=max(l,smoothstep(.10,.05,abs(vU.x-vC.y+2.2)));l=max(l,smoothstep(.09,.05,abs(vU.x+1.9))*dsh);l=max(l,smoothstep(.09,.05,abs(vU.x-1.6))*dsh);c=mix(c,vec3(.86),l*.90);}
          else{float l=smoothstep(.10,.06,abs(e-.45));l=max(l,smoothstep(.10,.06,a)*step(.5,fract(vU.y/(vC.x>.15?4.:12.))));c=mix(c,vec3(.75),l*.85);}
        }
        else if(vC.x>.9&&abs(vC.x-1.5)>.1){c=mix(c,S(.36,.35,.34),smoothstep(.62,.7,vn(vP.xz*.22+4.))*.6);}
        al=smoothstep(0.,vC.x<.5?.15:.7,e+(n-.5)*.7);}
      else if(vC.x<3.5){c=mix(S(.55,.53,.49),S(.66,.61,.52),n)*(.86+g*.28);al=smoothstep(0.,.8,e+(n-.5)*.8);}
      else{float tr=smoothstep(.55,.25,abs(a-.75));c=mix(S(.63,.55,.41),S(.72,.64,.49),n)*(.86+g*.28);al=(vC.x<4.5?max(tr,.35):.85)*smoothstep(0.,.5,e);}
      if(vC.x<3.5&&abs(vC.x-1.5)>.1&&abs(vC.x-3.2)>.1){float U2=step(1.5,vO),O=smoothstep(.3,.6,vO)*(1.-U2);vec3 kal=mix(S(.64,.64,.62),S(.56,.56,.55),smoothstep(.0,.18,-e))*(.92+.16*g);vec3 kn=mix(tp,kal,U2);c=mix(kn,c,max(al,O));al=mix(smoothstep(-1.15,-.45,e+(n-.5)*(U2>.5?.08:.4)),al,O);}// kenarı köyde toprak bankete, şehirde beton kaldırıma iner
      c=mix(c,vec3(.72,.77,.85),uSnow*(vC.x<1.5?.35+.4*smoothstep(1.2,.2,e):.8));
      diffuseColor=vec4(c,al);}`)};
  const{L,yama}=YOL;
  for(const r of L)for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],s=Object.assign([a[0],a[1],b[0],b[1],r.w/2,r.c],{r}),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6),seen=new Set();
    for(let k=0;k<=n;k++)for(let ox=-1;ox<=1;ox++)for(let oz=-1;oz<=1;oz++){const key=Math.floor((lerp(a[0],b[0],k/n)+ox*6)/40)*1000+Math.floor((lerp(a[1],b[1],k/n)+oz*6)/40);if(!seen.has(key)){seen.add(key);(rGrid.get(key)||rGrid.set(key,[]).get(key)).push(s)}}}
  for(const[k,l]of rGrid)rGrid.set(k,l.slice());// büyürken ayrılan boş yer gitsin
  // yakında sık, uzakta seyrek örnekli yol; yükseltilmiş köprüler OTOYOL tarafından 3B tabliye olarak çizilir
  const Lz=L.filter(r=>!r._kopru);
  const ak=akar()||undefined;ribbons(Lz,3.4,r=>RO[r.c],mat,1000,2.2,0,1000,yama,ak);ribbons(Lz.filter(r=>r.c<2),15,r=>RO[r.c]+.25,mat,1000,8,1000,13000);ribbons(Lz.filter(r=>r.c>1&&r.c<4),15,r=>RO[r.c]+.25,mat,1000,8,1000,KOY?6000:3400,null,ak);ribbons(Lz.filter(r=>r.c>=4),15,r=>RO[r.c]+.25,mat,1000,8,1000,KOY?3200:1900,null,ak);
  // trafik için ana yol zincirleri
  const M=L.filter(r=>r.c==0&&r.p.length>1);const st=new Map();M.forEach(r=>{const k=r.p[0].map(Math.round).join();(st.get(k)||st.set(k,[]).get(k)).push(r)});
  // her yol parçası tek zincirde: iki araç aynı şeritte üst üste binmesin. Önce başı boşta olanlardan başla
  {const son=new Set(M.map(r=>r.p[r.p.length-1].map(Math.round).join())),used=new Set(),bas=r=>son.has(r.p[0].map(Math.round).join())?1:0;for(const r of[...M].sort((a,b)=>bas(a)-bas(b))){if(used.has(r))continue;let p=[...r.p],c=r;used.add(r);for(let i=0;i<200;i++){const n=(st.get(c.p[c.p.length-1].map(Math.round).join())||[]).find(q=>!used.has(q)&&q.w>=8);if(!n)break;used.add(n);p=p.concat(n.p.slice(1));c=n}let len=0;for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(len>700)chains.push({p,len})}}
  chains.sort((a,b)=>b.len-a.len);chains.length=Math.min(chains.length,40);GOB.forEach(gobek);
}
function gobek(g){// orta ada: bordür, hafif bombeli çim, çalılar ve ortada bir ağaç
  const R=g.ic+.05,N=40,p=[],c=[],ix=[],y=(x,z)=>H(x,z)+RO[1],kat=[[R,-.05,0xb9b4a8],[R,.20,0xc9c4b8],[R-.32,.21,0xc9c4b8],[R-.33,.19,0x6f8c42],[R*.6,.34,0x64823c],[R*.25,.42,0x5c7a38],[0,.44,0x5c7a38]];
  for(const[r,h,k]of kat)for(let i=0;i<=N;i++){const a=i/N*TAU,x=g.x+Math.cos(a)*r,z=g.z+Math.sin(a)*r;p.push(x,y(x,z)+h,z);cA.set(k).multiplyScalar(.92+.16*hash(i,k%97));c.push(cA.r,cA.g,cA.b)}for(let k=0;k<kat.length-1;k++)for(let i=0;i<N;i++){const a=k*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));G.setIndex(ix);G.computeVertexNormals();const l=[],yer=(r,a)=>[g.x+Math.cos(a)*r,g.z+Math.sin(a)*r];
  for(let i=0;i<Math.round(R*2.2);i++){const[x,z]=yer(R*.68,i/Math.round(R*2.2)*TAU),k=.34+.16*hash(i,g.x);sp(l,k,k*.8,k,x,y(x,z)+.48,z,[0x4d6c34,0x5f7f3a,0x577538][i%3])}
  for(let i=0;i<R*5;i++){const[x,z]=yer(R*(.78+.1*hash(i,3)),i*2.4);sp(l,.07,.07,.07,x,y(x,z)+.36,z,[0xd8433a,0xf0c93a,0xf2efe6][i%3])}
  const h=y(g.x,g.z)+.4;cy(l,.11,1.5,g.x,h+.7,g.z,0x6a5138);for(const[r,q,s]of[[1.35,1.5,1.5],[1.05,2.5,1.4],[.7,3.4,1.3],[.34,4.2,1.1]])cn(l,r,s,g.x,h+q,g.z,0x3d5d3a);boxCollider(g.x,g.z,.6,.6,0,h,2);
  const m=new THREE.Mesh(G,snowTop(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),.6)),b=new THREE.Mesh(merge(l),vMat);m.receiveShadow=b.castShadow=b.receiveShadow=true;scene.add(m,b);dondur(m);dondur(b)}
function roadAt(x,z,feet){const oy=feet!==undefined&&window.OTOYOL&&OTOYOL.hazir?OTOYOL.zemin(x,z,feet):null,kopOn=oy!==null&&feet>=oy-1.5;if(!kopOn&&KAV.hazir&&KAV.adaIc(x,z))return null;const l=rGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));let best=null;if(l)for(let i=0;i<l.length;i++){const s=l[i],sk=!!(s.r&&s.r._kopru);if(sk&&!kopOn)continue;if(best&&!(kopOn&&sk!=!!(best.r&&best.r._kopru)?sk:s[5]<best[5]))continue;const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1),ex=x-s[0]-dx*t,ez=z-s[1]-dz*t;if(ex*ex+ez*ez<s[4]*s[4])best=s}if(kopOn)return best;const kv=KAV.yol(x,z);return kv&&(!best||kv[5]<best[5])?kv:best}
function groundT(x,z,feet){// yol, kenarındaki eğimli banket, çok katmanlı köprü/viyadük, göbekler ve özel GLB yüzeyleri
  if(window.GLB&&GLB.zGrid.size){const gy=GLB.zemin(x,z,feet);if(gy!==null)return gy}
  if(window.OTOYOL&&OTOYOL.hazir){const oy=OTOYOL.zemin(x,z,feet);if(oy!==null)return oy}
  for(const g of GOB){const d=Math.hypot(x-g.x,z-g.z);if(d<g.ic+.05)return H(x,z)+RO[1]+lerp(.42,.2,d/g.ic)}
  const ky=kopruAt(x,z);if(ky!==null){if(feet===undefined||feet>=ky-.38)return ky;const dr=dereAt(x,z);return dr?dr.y:H(x,z)}
  const l=rGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));let y=KAV.zemin(x,z);if(l)for(const s of l){if(s.r&&s.r._kopru)continue;const dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)-s[4],h=s[5]>0&&s[5]<4&&KAV.hazir?KAV.kot(x,z,s.r):RO[s[5]];if(h>y&&d<SEV)y=Math.max(y,d<0?h:s[5]<4?h*(1-d/SEV):0)}if(y)return H(x,z)+y;const a=aprH(x,z);if(a)return H(x,z)+a;const dr=dereAt(x,z);return dr?dr.y:H(x,z)}

function waterMat(river){
  return new THREE.ShaderMaterial({uniforms:{t:U.t,sunD:U.sunD,sunC:U.sunC,skyC:U.skyC,horC:U.horC,fogD:U.fogD,snow:U.snow,uNoi:U.noi,uFb:U.fb},transparent:true,polygonOffset:river,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:THREE.DoubleSide,
    vertexShader:`${river?'attribute vec2 cls;varying float hw;':''}varying vec3 p;varying vec2 u;void main(){p=position;u=uv;${river?'hw=cls.y;':''}gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`${river?'varying float hw;':''}varying vec3 p;varying vec2 u;uniform float t,fogD,snow;uniform vec3 sunD,sunC,skyC,horC;${NOISE}
    void main(){vec3 v=normalize(cameraPosition-p);float d=length(cameraPosition-p);vec2 q=${river?'vec2(u.x*1.2,u.y*.5-t*.9)':'p.xz*.16'};float a=${river?'0.':'t*.35'};
    float k=1./(1.+d*.004);vec2 g=(vec2(vn(q+a)-vn(q+vec2(.35,0)+a),vn(q*1.3-a)-vn(q*1.3+vec2(0,.35)-a))*.55+vec2(vn(q*4.+a*2.)-.5,vn(q*4.3-a*2.)-.5)*.10)*k;
    ${river?'':'if(d<120.){vec2 q1=p.xz*1.65+vec2(t*.42,t*.28),q2=p.xz*3.1+vec2(-t*.52,t*.65);vec2 gn=(vec2(vn(q1)-vn(q1+vec2(.22,0.)),vn(q1)-vn(q1+vec2(0.,.22)))*.42+vec2(vn(q2)-vn(q2+vec2(.16,0.)),vn(q2)-vn(q2+vec2(0.,.16)))*.26)/(1.+d*.012);g=mix(gn,g,smoothstep(70.,120.,d));}'}
    vec3 n=normalize(vec3(g.x,1.,g.y));float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);
    float br=dot(sunC,vec3(.33));vec3 deep=mix(vec3(.035,.10,.11),vec3(.06,.13,.10),${river?'1.':'0.'})*(.1+br);vec3 c=mix(deep,mix(horC,skyC,clamp(r.y*1.6,0.,1.)),f);
    c+=sunC*pow(max(dot(r,sunD),0.),260.)*3.;
    ${river?'c=mix(c,vec3(.5,.55,.55)*(.1+br),smoothstep(.62,.8,vn(vec2(u.x*2.,u.y*.35-t*1.1)))*.35);':''}
    c=mix(c,horC,1.-exp(-fogD*fogD*d*d));gl_FragColor=vec4(c,${river?'.9*smoothstep(0.,.9,hw-abs(u.x)+(vn(p.xz*.7)-.5)*.8)':'mix(.62,.965,clamp(smoothstep(1.5,26.,d)+f*.8,0.,1.))'});
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
}
function makeWater(fw){
  const mat=waterMat(false),p=[],ix=[];
  const D=new Uint8Array(NX*NZ);for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){let m=0;for(let b=-1;b<=2&&!m;b++)for(let a=-1;a<=2&&!m;a++){const I=i+a,J=j+b;if(I>=0&&J>=0&&I<NX&&J<NZ)m=lakeM[J*NX+I]}const x=X0+i*ST;if(m&&!(KOY&&x>3600&&x<4560&&Z0+j*ST<-7545-(x-4030)*.2))D[j*NX+i]=m}
  for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;){const m=D[j*NX+i];if(!m){i++;continue}let e=i;while(e<NX-1&&D[j*NX+e]==m&&e-i<48)e++;const L=W.L[m-1],x=X0+i*ST,x2=X0+e*ST,z=Z0+j*ST,s=p.length/3;p.push(x,L,z,x2,L,z,x,L,z+ST,x2,L,z+ST);ix.push(s,s+2,s+1,s+1,s+2,s+3);i=e}
  const s=p.length/3;p.push(...fw[0]);for(const k of fw[1])ix.push(k+s);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;scene.add(m);dondur(m);
  if(W.wat&&W.wat.length)ribbons(W.wat.map(r=>{const a=pts(r,1);if(a.length>1&&H(a[0][0],a[0][1])<H(a[a.length-1][0],a[a.length-1][1]))a.reverse();return{c:9,w:r[0],p:a}}),7,()=>.05,dereSuMat(false),2000,2.2,0,9000);
}

/* ---------- gökyüzü ---------- */
function makeSky(){
  sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:U.t,sunD:U.sunD,sunC:U.sunC,skyC:U.skyC,horC:U.horC,night:U.night,cloud:U.cloud,uNoi:U.noi,uFb:U.fb},
    vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader:`varying vec3 d;uniform float t,night,cloud;uniform vec3 sunD,sunC,skyC,horC;${NOISE}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sunD),0.);vec3 c=mix(horC,skyC,pow(smoothstep(0.,.55,y),.7));
    c+=sunC*(pow(s,900.)*8.+pow(s,60.)*.16+pow(s,7.)*.10);
    vec2 g=v.xy/(abs(v.z)+1e-4);vec3 a=v*180.;vec2 q=vec2(atan(v.z,v.x)*60.,v.y*95.);vec2 i=floor(q);float st=step(.965,h1(i))*smoothstep(.28,.0,length(fract(q)-.5));c+=vec3(.9,.95,1.)*st*night*(.4+.6*h1(i+2.))*smoothstep(.02,.2,v.y);
    vec3 mD=normalize(vec3(-sunD.x,max(.35,-sunD.y),-sunD.z));float m=dot(v,mD);c+=vec3(.85,.87,.8)*smoothstep(.99985,.9999,m)*night*1.4+vec3(.1,.12,.2)*pow(max(m,0.),200.)*night;
    if(v.y>.015){vec2 k=v.xz/(v.y+.09)*1.1+t*.004;float f=fb(k)+.35*fb(k*2.7+4.)-.12;float cl=smoothstep(1.-cloud,1.25-cloud,f+.13)*smoothstep(.015,.16,v.y);float li=clamp(fb(k+sunD.xz*.22)-f+.55,0.,1.);
      vec3 cc=mix(horC*.72,horC*.55+sunC*.55,li);c=mix(c,cc,cl*.88);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}));sky.frustumCulled=false;sky.renderOrder=10;scene.add(sky);
}
const cA=new THREE.Color,cB=new THREE.Color,cC=new THREE.Color,_sunR={e:0,day:0};
function mixC(o,r1,g1,b1,r2,g2,b2,t){o.copy(cA.setRGB(r1,g1,b1)).lerp(cB.setRGB(r2,g2,b2),t)}
function setSun(T,winter,over){// gerçek enlem ve boylama göre güneş (UTC+3)
  const la0=W&&W.o?W.o[0]:40.175,lo0=W&&W.o?W.o[1]:38.14,og=12+(45-lo0)/15;
  const de=(winter?-20:22)*Math.PI/180,la=la0*Math.PI/180,h=(T-og)*15*Math.PI/180;
  const sy=Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(h),e=Math.asin(sy),x=-Math.cos(de)*Math.sin(h),n=Math.cos(la)*Math.sin(de)-Math.sin(la)*Math.cos(de)*Math.cos(h);
  U.sunD.value.set(x,sy,-n).normalize();
  const day=sm(-.10,.18,e),gold=sm(.42,.02,e)*sm(-.2,.0,e);U.night.value=1-sm(-.16,-.02,e);
  mixC(U.skyC.value,.006,.010,.028,.10,.27,.66,day);mixC(U.horC.value,.014,.020,.045,.55,.70,.86,day);
  U.horC.value.lerp(cA.setRGB(.95,.50,.25),gold*.62);U.skyC.value.lerp(cA.setRGB(.28,.26,.45),gold*.35);
  if(over){cC.setRGB(.60,.64,.70).multiplyScalar(.08+.85*day);U.skyC.value.lerp(cC,over*.85);U.horC.value.lerp(cC,over*.85)}
  const si=sm(-.02,.22,e)*(1-over*.7);U.sunC.value.setRGB(1,lerp(.50,.93,sm(0,.45,e)),lerp(.22,.80,sm(0,.5,e))).multiplyScalar(si);
  scene.fog.color.copy(U.horC.value);
  if(e>-.03){sun.color.copy(U.sunC.value).multiplyScalar(1/Math.max(si,.001));sun.intensity=3.4*si;sun.dir.copy(U.sunD.value);sun.dir.y=Math.max(sun.dir.y,.06)}
  else{sun.color.setRGB(.55,.68,1);sun.intensity=.35*U.night.value;sun.dir.set(-U.sunD.value.x,Math.max(.4,-sy),-U.sunD.value.z).normalize()}
  hemi.color.setRGB(.62,.78,1).lerp(cA.setRGB(1,.75,.6),gold*.5);hemi.groundColor.setRGB(.42,.36,.26);hemi.intensity=.45+1.6*day;
  _sunR.e=e;_sunR.day=day;return _sunR;
}

/* ---------- binalar ---------- */
const bGrid=new Map();let mosques=[];
const inB=b=>b[0]>X0+15&&b[0]<X1-15&&-b[1]>Z0+15&&-b[1]<Z1-15;
function boxCollider(x,z,w,d,r,y,h){if(koyYok)return{};const o={x,z,w:w/2,d:d/2,c:Math.cos(r),s:Math.sin(r),y,h},R=Math.hypot(w,d)/2+1;
  for(let i=Math.floor((x-R)/40);i<=Math.floor((x+R)/40);i++)for(let j=Math.floor((z-R)/40);j<=Math.floor((z+R)/40);j++){const k=i*1000+j;(bGrid.get(k)||bGrid.set(k,[]).get(k)).push(o)}return o}
// Nokta bir araç yolunun asfaltında, kenardan ic metreden içeride mi (yolu döndürür)
function asfaltta(x,z,ic=0){const l=rGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(l)for(const q of l){if(q[5]>3||q.r&&q.r._kopru)continue;const dx=q[2]-q[0],dz=q[3]-q[1],t=clamp(((x-q[0])*dx+(z-q[1])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x-q[0]-dx*t,z-q[1]-dz*t)<q[4]-ic)return q}return null}
function pushOut(p,r,feet){// p: {x,z}
  let hit=0;const l=bGrid.get(Math.floor(p.x/40)*1000+Math.floor(p.z/40));if(l)for(const o of l){if(feet>o.y+o.h-.4||o.kop&&feet<o.y-.42||!KOY&&o.y>feet+6)continue;const dx=p.x-o.x,dz=p.z-o.z,u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,a=o.w+r-Math.abs(u),b=o.d+r-Math.abs(v);
    if(a>0&&b>0){hit|=o.bar?2:1;let nu=u,nv=v;if(a<b)nu=Math.sign(u||1)*(o.w+r);else nv=Math.sign(v||1)*(o.d+r);p.x=o.x+nu*o.c+nv*o.s;p.z=o.z-nu*o.s+nv*o.c}}
  if(window.GLB&&GLB.cGrid.size)hit|=GLB.carp(p,r,feet);
  return hit}
function insideB(x,z,y){const l=bGrid.get(Math.floor(x/40)*1000+Math.floor(z/40));if(l)for(const o of l){const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c-dz*o.s)<o.w+.2&&Math.abs(dx*o.s+dz*o.c)<o.d+.2&&!(y>=o.y+o.h)&&!(o.kat&&y<o.y-.05))return o}return null}
// Ovaya yayılmış eşler karelere bölünür: görünmeyen kare çizilmez, uzaktaki sadeleşir ya da kapanır.
const cells=[];let celX=1e9,celZ=1e9;
function inst(g,m,list,o={}){
  const M=new THREE.Matrix4,q=new THREE.Quaternion,e=new THREE.Euler,B=new Map(),s=o.cell||1500;
  list.forEach((a,i)=>{const k=Math.floor(a.x/s)+','+Math.floor(a.z/s);(B.get(k)||B.set(k,[]).get(k)).push([a,i])});
  for(const l of B.values()){let G=g;if(o.kind){G=new THREE.BufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.setIndex(g.index);G.setAttribute('kind',new THREE.InstancedBufferAttribute(new Float32Array(l.map(a=>o.kind[a[1]])),1))}
    const I=new THREE.InstancedMesh(G,m,l.length);l.forEach(([a],i)=>{q.setFromEuler(e.set(0,a.r||0,0));I.setMatrixAt(i,M.compose(new V3(a.x,a.y,a.z),q,new V3(...a.s)));if(a.c!==undefined)I.setColorAt(i,cA.set(a.c))});
    I.computeBoundingSphere();I.castShadow=I.receiveShadow=true;scene.add(I);dondur(I);cell(I,o.lod?[[0,G],[o.lod[0],o.lod[1]]]:null,o.far||1e9)}
}
function cell(I,lod,far=1e9,half=1e9){const b=I.boundingSphere;cells.push({I,x:b.center.x,z:b.center.z,r:b.radius,lod,far,half,n:I.count})}
/* ---------- telefonda akış: durağan parça yaklaşınca kurulur, uzaklaşınca bırakılır. Yükseklik ve çarpışma bundan bağımsız ---------- */
const AKIS=[],akisSira=[];let akX=1e9,akZ=1e9;
const akar=()=>touch&&!KOY;
// telefonda durağan ağın işlemci kopyası ekran kartına yüklenince bırakılır; bağlam koparsa sayfa zaten yeniden açılır.
// Yalnız elle kurulmuş (BufferGeometry), örneklenmeyen, iskeletsiz ağlar: sonradan işlemcide okunan ya da oynatılan yok.
function birakBos(){this.array=new this.array.constructor(0)}// count saklı kalır
function birak(o){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;const g=o.geometry,p=g.attributes.position;
  if(g.type!='BufferGeometry'||g.userData.birak||!p||p.count<200||Object.keys(g.morphAttributes).length)return;
  if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();g.userData.birak=1;
  for(const k in g.attributes){const a=g.attributes[k];(a.isInterleavedBufferAttribute?a.data:a).onUpload(birakBos)}if(g.index)g.index.onUpload(birakBos)}
function akis(x,z,min,far,kur){const g=new THREE.Group();g.visible=false;scene.add(g);dondur(g);AKIS.push({g,x,z,min,far,kur,var:false,d:0})}
function akisKur(c){c.var=true;for(const m of c.kur()){dondur(m);c.g.add(m)}sikistir(c.g);for(const m of c.g.children)birak(m)}
function akisBirak(c){c.var=false;for(const m of c.g.children)m.geometry.dispose();c.g.clear()}
const akisBak=new V3;// bakış yönü
function updAkis(x,z,f){if(!AKIS.length)return;const u=Math.hypot(x-akX,z-akZ),atla=f||u>150;// atla: ışınlanma ya da açılış
  if(atla||u>25){akX=x;akZ=z;const k=U.uzak||1;akisSira.length=0;cam.getWorldDirection(akisBak).setY(0).normalize();
    for(const c of AKIS){const D=Math.hypot(c.x-x,c.z-z),F=c.far*(c.far>2e3?k:1);c.g.visible=D>=c.min&&D<F;
      if(c.var){if(D>F+450||D<c.min-450)akisBirak(c)}else if(D<F+150&&D>=c.min-150){
        const h=(c.x-500)%1000||(c.z-500)%1000?0:500,y=Math.hypot(Math.max(0,Math.abs(c.x-x)-h),Math.max(0,Math.abs(c.z-z)-h));// parçanın kenarına uzaklık
        const on=((c.x-x)*akisBak.x+(c.z-z)*akisBak.z)/(D||1);// 1: tam önde
        c.d=c.g.visible&&y<100+250*Math.max(0,on)?y-1e6:(D<c.min?c.min-D:D)*(1.5-on*.5);akisSira.push(c)}}// eksi: hemen kurulur (önde 350 m, yanda ve arkada 100 m)
    akisSira.sort((a,b)=>b.d-a.d)}
  if(!akisSira.length)return;const t=performance.now();// yakındakiler hep birden, kalanı kare başına 4 ms (en az bir parça)
  do akisKur(akisSira.pop());while(akisSira.length&&(akisSira[akisSira.length-1].d<0||performance.now()-t<4))}
function updCells(x,z,f){updAkis(x,z,f);if(!f&&Math.hypot(x-celX,z-celZ)<25)return;celX=x;celZ=z;const k=U.uzak||1;updYak(x,z);if(KAV.uzak)KAV.uzak(x,z);if(KAV.tick&&!anim.includes(KAV.tick))anim.push(KAV.tick);
  for(const c of cells){const D=Math.hypot(c.x-x,c.z-z);if(c.yol){c.I.visible=D>=c.min&&D<c.far*(c.far>2e3?k:1);continue}const d=Math.max(0,D-c.r);c.I.visible=d<c.far*k;if(!c.I.visible)continue;if(c.lod){let g=c.lod[0][1];for(const l of c.lod)if(d>=l[0]*k)g=l[1];c.I.geometry=g}c.I.count=d>c.half*k?Math.ceil(c.n*.5):c.n}}
const gCyl8=new THREE.CylinderGeometry(1,1,1,8);gCyl8.userData.sk=1;
function solar(l,x,y,z,az){const cy=(l,r,h,x,y,z,c,rx,ry,rz)=>put(l,az?gCyl8:gCyl,x,y,z,c,rx,ry,rz,r,h,r);bx(l,2.0,.06,1.1,x-.0,y+.75,z+.35,0x1d2b3a,.75);bx(l,.04,.07,1.12,x,y+.755,z+.35,0xb9c0c4,.75);for(const s of[-1,1]){bx(l,.05,1.3,.05,x+s*.8,y+.65,z-.15,0x8d959a);bx(l,.05,.06,1.12,x+s*1,y+.76,z+.35,0xc4cacd,.75)}cy(l,.27,2.1,x,y+1.45,z-.2,0xd8dcde,0,0,Math.PI/2);cy(l,.16,.9,x+.4,y+1.95,z-.2,0xc9ced1,0,0,Math.PI/2)}
/* ---------- ağaçlar ---------- */
let trees=[],tGrid=new Map(),pools=[];
function leafTex(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let s=kind*99+5;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<(kind==2?420:230);i++){const a=R()*TAU,r=Math.sqrt(R())*108,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r;g.save();g.translate(x,y);g.rotate(R()*TAU);const l=55+R()*38;g.fillStyle=kind==2?`hsl(${105+R()*30},${20+R()*10}%,${26+l*.24}%)`:`hsl(${70+R()*24},${24+R()*14}%,${30+l*.30}%)`;g.beginPath();if(kind==2)g.rect(-1.6,-15,3.2,30);else g.ellipse(0,0,6.5,11.5,0,0,TAU);g.fill();g.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
function windy(m,near,leaf,dolu){const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old&&old.call(m,s);if(leaf){FLATN(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','if(length(vViewPosition)<1.6+1.0*fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9,78.2)))*437.5))discard;\n#include <map_fragment>');s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>'+LEAF)}Object.assign(s.uniforms,{uT:U.t,uCut:U.cut,uWi:U.wind,uNear:U.near});if(!s.uniforms.uSnow)s.uniforms.uSnow=U.snow;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uCut,uWi,uNear;'+(dolu?'attribute vec4 cc;':'')).replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 o=instanceMatrix[3].xyz;float d=length(o.xz-cameraPosition.xz);${dolu?'transformed=cc.xyz+(transformed-cc.xyz)*mix(1.,cc.w*1.65,smoothstep(uNear-16.,uNear,d));':''}${near?`transformed*=1.-smoothstep(uCut-14.,uCut,d);float sw=max(position.y,0.);transformed.x+=sin(uT*1.3+o.x*.3+sw*.35)*sw*sw*.0016*uWi;${leaf?'transformed.xz+=sin(uT*vec2(3.1,2.7)+position.yx*2.+o.z)*.035*uWi;':''}`:'transformed*=smoothstep(uCut-18.,uCut-4.,d);'}}`)};return m}
function treeGeo(t){const tr=[],lf=[],ls=[],cc=[];let s=t*777+13;const R=()=>(s=(s*16807)%2147483647)/2147483647;const pl=new THREE.PlaneGeometry(1,1);
  const card=(x,y,z,sz,cx,cy0,cz,sh)=>{const rx=(R()-.5)*1.6,ry=R()*TAU,rz=(R()-.5)*1.2,k=lf.length%3==0?1:0,n=new V3(x-cx,(y-cy0)*1.1+.35,z-cz).normalize();for(const[L,q]of k?[[lf,sz],[ls,sz*1.65]]:[[lf,sz]]){const g=put(L,pl,x,y,z,0xffffff,rx,ry,rz,q,q,q),N=g.attributes.normal,c=g.attributes.color;for(let i=0;i<N.count;i++){N.setXYZ(i,n.x,n.y,n.z);c.setXYZ(i,sh,sh,sh);if(L==lf)cc.push(x,y,z,k)}}};
  if(t==0){cy(tr,.16,9,0,4.5,0,0x9b907c);for(let i=0;i<95;i++){const y=1.8+R()*14,r=1.25*Math.sin(Math.PI*clamp((y-.6)/16.2,0,1))**.7*Math.sqrt(R()),a=R()*TAU;card(Math.cos(a)*r,y,Math.sin(a)*r,1.7,0,8,0,.62+.4*(r/1.25)*.6+y*.012)}}
  else if(t==1){cy(tr,.2,3,0,1.5,0,0x6b5a47);for(let i=0;i<5;i++){const a=i*1.26;cy(tr,.09,2.6,Math.cos(a)*.7,3.4,Math.sin(a)*.7,0x6b5a47,Math.sin(a)*.6,0,-Math.cos(a)*.6)}const bl=[];for(let i=0;i<7;i++)bl.push([(R()-.5)*3,3.6+R()*2.6,(R()-.5)*3,1.3+R()*.7]);for(let i=0;i<125;i++){const b=bl[i%7],a=R()*TAU,p=Math.acos(2*R()-1),r=b[3]*(.55+.45*R());const y=b[1]+Math.cos(p)*r*.85;card(b[0]+Math.sin(p)*Math.cos(a)*r,y,b[2]+Math.sin(p)*Math.sin(a)*r,1.55,0,4.6,0,clamp(.66+(y-2.4)*.08,.62,1))}}
  else if(t==2){cy(tr,.17,7,0,3.5,0,0x5c4634);for(let i=0;i<120;i++){const k=i/120,y=1.3+k*8.2,r=(1-k)**.85*2.3*(.45+.55*R()),a=R()*TAU;card(Math.cos(a)*r,y-r*.15,Math.sin(a)*r,1.35-k*.5,0,y-.8,0,.62+.38*r/2.3)}}
  else if(t==3){cy(tr,.11,1.6,0,.8,0,0x6a5545);for(let i=0;i<4;i++){const a=i*1.57+.4;cy(tr,.05,1.3,Math.cos(a)*.35,1.9,Math.sin(a)*.35,0x6a5545,Math.sin(a)*.6,0,-Math.cos(a)*.6)}for(let i=0;i<70;i++){const a=R()*TAU,p=Math.acos(2*R()-1),r=1.45*(.5+.5*R()),y=2.6+Math.cos(p)*r*.85;card(Math.sin(p)*Math.cos(a)*r,y,Math.sin(p)*Math.sin(a)*r,1.05,0,2.4,0,clamp(.66+(y-1.4)*.14,.62,1))}}
  else for(let i=0;i<26;i++){const a=R()*TAU,r=.85*Math.sqrt(R()),y=.25+R()*.9*(1-r*.5);card(Math.cos(a)*r,y,Math.sin(a)*r,.95,0,.2,0,.55+y*.4)}
  const full=merge(lf),t2=[],q=[[.16,9],[.2,3.4],[.17,7],[.11,2]][t];full.setAttribute('cc',new THREE.Float32BufferAttribute(cc,4));if(q)put(t2,new THREE.CylinderGeometry(1,1,1,5,1,true),0,q[1]/2,0,[0x9b907c,0x6b5a47,0x5c4634,0x6a5545][t],0,0,0,q[0],q[1],q[0]);return[tr.length?merge(tr):null,full,q?merge(t2):null,merge(ls)]}
const yolUstu=(x,z)=>!!roadAt(x,z)||[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(d=>KAV.yol(x+d[0],z+d[1]));// asfaltta ağaç olmasın
async function makeTrees(){
  const u=await inflate(W.trees),n=W.nt,p=new Int16Array(u.buffer,0,n*2),B=new Map(),tint=[0x8fa06a,0x86985c,0x5e7a58,0x93a866,0x8d8f5c];
  for(let i=0;i<n;i++){const t={x:p[i*2],z:-p[i*2+1],t:u[n*4+i*2],s:u[n*4+i*2+1]/50};t.x+=hash(i,1)-.5;t.z+=hash(i,2)-.5;if(KOY&&t.t==4&&Math.abs(t.x-1)<20&&Math.abs(t.z+24)<8||GOB.some(g=>Math.hypot(t.x-g.x,t.z-g.z)<g.R+g.w/2+1)||KOY&&MEYDAN.agacYok&&MEYDAN.agacYok(t.x,t.z)||KAV.hazir&&yolUstu(t.x,t.z)||window.TRAM&&TRAM.hazir&&TRAM.yakin(t.x,t.z,2.5)||window.OTOYOL&&OTOYOL.hazir&&OTOYOL.tunelAgizMi(t.x,t.z)||window.OTOYOL&&OTOYOL.hazir&&OTOYOL.kopruMu(t.x,t.z)||window.GLB&&GLB.liste.length&&GLB.kesAgac(t.x,t.z))continue;t.y=H(t.x,t.z)-.1;t.r=hash(i,3)*TAU;trees.push(t);
    const k=Math.floor(t.x/40)*1000+Math.floor(t.z/40);(tGrid.get(k)||tGrid.set(k,[]).get(k)).push(t);const b=Math.floor(t.x/1000)+','+Math.floor(t.z/1000);(B.get(b)||B.set(b,[]).get(b)).push(t)}
  const lg=new THREE.SphereGeometry(1,7,5),q=lg.attributes.position;for(let i=0;i<q.count;i++){const s=.82+.36*hash(Math.round(q.getX(i)*50),Math.round(q.getY(i)*50+q.getZ(i)*90));q.setXYZ(i,q.getX(i)*s,q.getY(i)*s,q.getZ(i)*s)}lg.computeVertexNormals();
  const yuv=(g,k)=>{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const v=new V3().fromBufferAttribute(p,i).normalize();n.setXYZ(i,v.x,v.y,v.z);const s=k*(.88+.24*hash(Math.round(v.x*40),Math.round(v.y*40+v.z*70)));p.setXYZ(i,v.x*s,v.y*s,v.z*s)}return g},lg2=yuv(new THREE.IcosahedronGeometry(1,0),1.1),lg3=yuv(new THREE.OctahedronGeometry(1,0),1.18);
  const lm=windy(snowTop(new THREE.MeshLambertMaterial({color:0xffffff}),.55),false),SH=[[1.35,7.6,8.6],[2.5,2.3,4.6],[1.7,4.4,4.6],[1.45,1.35,2.6],[.85,.6,.55]],LC=[0x86a84a,0x5f8038,0x35563a,0x6f8c42,0x6d7a42];
  const M=new THREE.Matrix4,Q=new THREE.Quaternion,up=new V3(0,1,0);
  for(const l of B.values()){const m=new THREE.InstancedMesh(lg,lm,l.length);l.forEach((t,i)=>{const s=SH[t.t];m.setMatrixAt(i,M.compose(new V3(t.x,t.y+s[2]*t.s,t.z),Q.setFromAxisAngle(up,t.r),new V3(s[0]*t.s,s[1]*t.s,s[0]*t.s)));m.setColorAt(i,cA.set(LC[t.t]).multiplyScalar(.8+.4*hash(t.x,t.z)))});m.computeBoundingSphere();scene.add(m);dondur(m);cell(m,[[0,lg],[330,lg2],[1100,lg3]],6500,3200)}
  const tm=windy(new THREE.MeshLambertMaterial({vertexColors:true}),true);const lt=[leafTex(0),leafTex(1),leafTex(2),leafTex(3),leafTex(4)];
  // her tür için: yakın (tam yaprak), orta (üçte bir yaprak, daha iri) ve yalnızca gölge veren kopya
  for(let t=0;t<5;t++){const[a,b,a2,b2]=treeGeo(t),N=[1600,2800,1100,1600,1600][t],F=[160,260,120,200,260][t],lmt=()=>snowTop(new THREE.MeshLambertMaterial({map:lt[t],vertexColors:true,alphaTest:.45,side:THREE.DoubleSide}),.6);
    const mk=(g,m,n)=>{if(!g)return null;const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.count=0;o.matrixAutoUpdate=false;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(o);return o};
    const m1=windy(lmt(),true,true,true),m2=windy(lmt(),true,true);const p={L:mk(b,m1,F),T:mk(a,tm,F),l:mk(b2,m2,N),t:mk(a2,tm,N),s:mk(b,m2,F),r:mk(a2,tm,F),N,F,b,b2,tint:tint[t]};
    p.s.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:lt[t],alphaTest:.45,side:THREE.DoubleSide});if(p.T)p.T.receiveShadow=true;
    for(const o of[p.s,p.r])if(o){o.castShadow=true;o.sn=0;o.onBeforeShadow=()=>{o.count=o.sn};o.onAfterShadow=()=>{o.count=0}}
    for(const o of[p.L,p.l]){o.setColorAt(0,cA.set(0));o.instanceColor.setUsage(THREE.DynamicDrawUsage)}pools.push(p)}
}
let tcx=1e9,tcz=1e9,near5=[[],[],[],[],[]],tv0={on:false,d:new V3,p:new V3,f:0,a:0};
const _tM=new THREE.Matrix4,_tQ=new THREE.Quaternion,_tUp=new V3(0,1,0),_tP=new V3,_tS=new V3,_tL=[],_tPool=[],_tH=[8,3.6,5,2,.6];
const upd=(o,n)=>{if(!o)return;const a=o.instanceMatrix;if(a){a.clearUpdateRanges();if(n)a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}const c=o.instanceColor;if(c){c.clearUpdateRanges();if(n)c.addUpdateRange(0,n*c.itemSize);c.needsUpdate=true}};
function updTrees(x,z,force){
  if(force||Math.hypot(x-tcx,z-tcz)>=12){tcx=x;tcz=z;tv0.on=false;const R=U.kes+14,R2=R*R;let ln=0;
    for(let k=0;k<5;k++)near5[k].length=0;
    for(let i=Math.floor((x-R)/40),i1=Math.floor((x+R)/40);i<=i1;i++)for(let j=Math.floor((z-R)/40),j1=Math.floor((z+R)/40);j<=j1;j++){const g=tGrid.get(i*1000+j);if(g)for(let q=0;q<g.length;q++){const t=g[q],dx=t.x-x,dz=t.z-z,d=dx*dx+dz*dz;if(d<R2){let e=_tPool[ln];if(!e)e=_tPool[ln]={d:0,t:null};e.d=d;e.t=t;_tL[ln++]=e}}}
    _tL.length=ln;_tL.sort((a,b)=>a.d-b.d);
    let dus=1e9;for(let q=0;q<ln;q++){const e=_tL[q],t=e.t,p=pools[t.t],L=near5[t.t];if(L.length>=p.N){if(e.d<dus)dus=e.d;continue}if(!t.m){t.m=new Float32Array(_tM.compose(_tP.set(t.x,t.y,t.z),_tQ.setFromAxisAngle(_tUp,t.r),_tS.set(t.s,t.s*(.9+.2*hash(t.z,t.x)),t.s)).elements);const c=cA.set(p.tint).multiplyScalar(.95+.45*hash(t.x,t.z));t.c=[c.r,c.g,c.b]}L.push(t)}
    U.cut.value=Math.min(U.kes,Math.sqrt(dus)-6);// tavan dolarsa uzak ağaca daha yakından geçilir, arada boşluk kalmaz
    for(let i=0;i<pools.length;i++){const p=pools[i],L=near5[i],sA=p.s.instanceMatrix.array,rA=p.r?p.r.instanceMatrix.array:null;let n=0;
      for(let q=0;q<L.length;q++){const t=L[q];if(n>=p.F||(t.x-x)*(t.x-x)+(t.z-z)*(t.z-z)>7744)break;sA.set(t.m,n*16);if(rA)rA.set(t.m,n*16);n++}
      p.s.sn=n;upd(p.s,n);if(p.r){p.r.sn=n;upd(p.r,n)}}}
  viewTrees();
}
// yalnızca bakılan yöndeki ağaçlar gönderilir; kamera birkaç derece dönünce liste yenilenir
const fr=new THREE.Frustum,frM=new THREE.Matrix4,sph=new THREE.Sphere,vd=new V3;
function viewTrees(){
  const c=cam.position;cam.getWorldDirection(vd);if(tv0.on&&vd.dot(tv0.d)>.9925&&c.distanceToSquared(tv0.p)<16&&Math.abs(cam.fov-tv0.f)<1.5&&cam.aspect==tv0.a)return;
  tv0.on=true;tv0.d.copy(vd);tv0.p.copy(c);tv0.f=cam.fov;tv0.a=cam.aspect;
  cam.updateMatrixWorld();fr.setFromProjectionMatrix(frM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const N2=(U.near.value+5)**2;
  for(let i=0;i<pools.length;i++){const p=pools[i],L=near5[i],hi=_tH[i],Lm=p.L.instanceMatrix.array,Lc=p.L.instanceColor.array,Tm=p.T?p.T.instanceMatrix.array:null,lm=p.l.instanceMatrix.array,lc=p.l.instanceColor.array,tm=p.t?p.t.instanceMatrix.array:null;let a=0,b=0;
    for(let q=0;q<L.length;q++){const t=L[q],h=hi*t.s,dx=t.x-c.x,dz=t.z-c.z,d=dx*dx+dz*dz;sph.center.set(t.x,t.y+h,t.z);sph.radius=h*1.15+6.5+Math.sqrt(d)*.15;if(!fr.intersectsSphere(sph))continue;
      if(d<N2&&a<p.F){Lm.set(t.m,a*16);Lc.set(t.c,a*3);if(Tm)Tm.set(t.m,a*16);a++}else{lm.set(t.m,b*16);lc.set(t.c,b*3);if(tm)tm.set(t.m,b*16);b++}}
    p.L.count=a;upd(p.L,a);if(p.T){p.T.count=a;upd(p.T,a)}p.l.count=b;upd(p.l,b);if(p.t){p.t.count=b;upd(p.t,b)}}}
function treePush(p,r,feet){const l=tGrid.get(Math.floor(p.x/40)*1000+Math.floor(p.z/40));let hit=0;if(l)for(const t of l){if(t.t==4||!KOY&&feet!==undefined&&Math.abs(t.y-feet)>6)continue;const R=r+.22*t.s,dx=p.x-t.x,dz=p.z-t.z,d=Math.hypot(dx,dz);if(d<R&&d>.001){p.x=t.x+dx/d*R;p.z=t.z+dz/d*R;hit=1}}return hit}

/* ---------- çimen ---------- */
// 0: yakındaki öbekler; 1 ve 2: uzağı kaplayan geniş, seyrek öbekler. C: kare boyu (m), M: en çok kare
const GM=150,gC=.72,noGrass=[],CIM=[{C:gC,M:GM},{C:2.1,M:124},{C:4.6,M:122}].map(q=>({...q,N:0,gx:1e9,gz:1e9,ic:{value:0},dis:{value:1}}));let grass,gN=0;
function makeGrass(){
  const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
  for(let k=0;k<2;k++){for(let i=0;i<46;i++){const x=k*128+12+hash(i,k)*104,h=38+hash(i,k+3)**1.6*84,b=(hash(i,k+5)-.5)*40;g.strokeStyle=`rgb(${150+hash(i,9)*60|0},${160+hash(i,8)*60|0},${120+hash(i,7)*40|0})`;g.lineWidth=2;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+b*.2,128-h*.6,x+b,128-h);g.stroke();
      if(k&&i%4==0){g.fillStyle=i%8?'#e8442c':'#f3ead0';g.beginPath();g.arc(x+b,128-h+5,4.5,0,TAU);g.fill()}}}
  const c2=document.createElement('canvas');c2.width=512;c2.height=64;const g2=c2.getContext('2d');for(let i=0;i<210;i++){const o=.30+.70*Math.abs(Math.sin(i*.09+hash(i>>4,2)*2)),x=14+hash(i,21)*484,h=(16+hash(i,23)**1.5*46)*o*Math.min(1,.35+Math.min(x,512-x)/90),b=(hash(i,25)-.5)*16;g2.strokeStyle=`rgb(${150+hash(i,9)*60|0},${160+hash(i,8)*60|0},${120+hash(i,7)*40|0})`;g2.lineWidth=2.6;g2.beginPath();g2.moveTo(x,64);g2.quadraticCurveTo(x+b*.2,64-h*.6,x+b,64-h);g2.stroke()}
  const doku=k=>{const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;return t},t1_=doku(c),t2_=doku(c2);
  CIM.forEach((L,no)=>{
    const l=[],pl=new THREE.PlaneGeometry(1,1);pl.translate(0,.5,0);for(const a of no==2?[0,1.57]:[0,1.05,2.1])put(l,pl,0,0,0,0xffffff,0,a);const ge=merge(l),nn=ge.attributes.normal,n2=L.M*L.M;for(let i=0;i<nn.count;i++)nn.setXYZ(i,0,1,0);
    L.h=new Int32Array(n2*2).fill(1e8);const fa=new THREE.InstancedBufferAttribute(new Float32Array(n2),1);ge.setAttribute('fl',fa);ge.userData.sk=1;
    const m=new THREE.MeshLambertMaterial({map:no?t2_:t1_,alphaTest:.4,side:THREE.DoubleSide});m.customProgramCacheKey=()=>'cimen'+(no?1:0);m.onBeforeCompile=s=>{FLATN(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>'+LEAF);Object.assign(s.uniforms,{uT:U.t,uWi:U.wind,uSnow:U.snow,uGr:L.dis,uIc:L.ic});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float fl;uniform float uT,uWi,uSnow,uGr,uIc;varying float vY;').replace('#include <uv_vertex>',`#include <uv_vertex>\nvMapUv=${no?'uv':'vec2(uv.x*.5+fl*.5,uv.y)'};vY=uv.y;`).replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec3 o=instanceMatrix[3].xyz;float d=length(o.xz-cameraPosition.xz);transformed.y*=1.-smoothstep(uGr*.68,uGr,d);${no?'transformed*=smoothstep(uIc*.62,uIc*.92,d);':''}transformed*=1.-uSnow*step(.25,fract(o.x*7.3))-uSnow*.4*step(fract(o.x*7.3),.25);float w=sin(uT*1.9+o.x*.5+o.z*.3)*.5+sin(uT*3.7+o.x*1.3)*.2;transformed.x+=w*${no?'.05':'.22'}*position.y*uWi;}`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vY;uniform float uSnow;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.62+.5*vY;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.9),uSnow*.5*vY);')};
    const o=L.o=new THREE.InstancedMesh(ge,m,n2);o.fl=fa;o.frustumCulled=false;o.receiveShadow=!no;for(let i=0;i<n2;i++)o.setColorAt(i,cA.set(0));o.count=0;o.visible=false;scene.add(o)});grass=CIM[0].o;
}
function setGrass(n,R=0){// n: yakındaki kare sayısı, R: uzak çimenin bittiği yer (m)
  gN=n;const r0=n*gC/2-1,cf=q=>2*Math.min(q.M/2,Math.ceil((R+1)/q.C));R=n&&R>r0*1.15?R:0;const n1=R?cf(CIM[1]):0,r1=n1*CIM[1].C/2-1,n2=R>r1*1.1?cf(CIM[2]):0;
  [[n,r0,0],[n1,Math.min(r1,R),r0],[n2,n2*CIM[2].C/2-2,r1]].forEach(([N,d,ic],i)=>{const L=CIM[i];L.ic.value=Math.max(0,ic);if(N==L.N)return;L.N=N;L.dis.value=Math.max(1,d);L.o.visible=N>0;L.o.count=N*N;L.h.fill(1e8);L.gx=1e9})}
const gM=new THREE.Matrix4;
function cimYok(x,z){
  const zc=zoneAt(x,z);if(zc==3||zc==4)return true;
  if(!KOY&&window.OTOYOL&&OTOYOL.hazir){const h=H(x,z),k=OTOYOL.zemin(x,z,h+.6);if(k!==null&&k-h<1.4)return true}// alçak rampanın asfaltından ot çıkmasın
  if(window.OTOYOL&&OTOYOL.hazir&&OTOYOL.tunelAgizMi(x,z))return true;
  if(wGrid.has(Math.floor(x/2)*10000+Math.floor(z/2))||roadAt(x,z)||KAV.adaIc(x,z)||insideB(x,z)||lakeAt(x,z)||aprH(x,z)||window.TRAM&&TRAM.hazir&&TRAM.yakin(x,z,2.2)||window.GLB&&GLB.liste.length&&GLB.kesCimen(x,z))return true;
  for(let i=0;i<noGrass.length;i++){const q=noGrass[i];if(x>q[0]&&x<q[1]&&z>q[2]&&z<q[3])return true}
  return false;
}
function updGrass(x,z){for(let no=0;no<CIM.length;no++){const L=CIM[no],N=L.N,C=L.C,G=L.o,h=L.h;if(!N)continue;const ci=Math.floor(x/C),cj=Math.floor(z/C);if(ci==L.gx&&cj==L.gz)continue;L.gx=ci;L.gz=cj;let ch=0;
  for(let a=-N/2;a<N/2;a++)for(let b=-N/2;b<N/2;b++){const i=ci+a,j=cj+b,k=((i%N)+N)%N*N+((j%N)+N)%N;if(h[k*2]==i&&h[k*2+1]==j)continue;h[k*2]=i;h[k*2+1]=j;ch=1;
    const r1=hash(i,j),r2=hash(j,i+7),px=(i+r1)*C,pz=(j+r2)*C;let s=.20+r2*.34,w=s*1.9;if(no)w=C*(1.05+r1*.4);const den=hash(Math.floor(px/9),Math.floor(pz/9))*.5+hash(Math.floor(px/3.3),Math.floor(pz/3.3))*.5,y=H(px,pz),e=no?w*.5:.4;
    const gx=(H(px+e,pz)-y)/e,gz=(H(px,pz+e)-y)/e;if(den<.3||cimYok(px,pz)||no&&(cimYok(px+e,pz)||cimYok(px-e,pz)||cimYok(px,pz+e)||cimYok(px,pz-e)))s=w=0;else if(gx*gx+gz*gz>.09){s*=.5;if(!no)w*=.5}
    const c=Math.cos(r1*TAU)*w,q=Math.sin(r1*TAU)*w,E=gM.elements;E[0]=c;E[1]=c*gx-q*gz;E[2]=-q;E[4]=0;E[5]=s;E[6]=0;E[8]=q;E[9]=q*gx+c*gz;E[10]=c;E[12]=px;E[13]=y-.03;E[14]=pz;G.setMatrixAt(k,gM);// öbek yamaca göre eğilir
    const dry=hash(Math.floor(px/14),Math.floor(pz/14));cA.set(dry>.45?0xbfae78:0x92a062).multiplyScalar(.9+r1*.45);G.setColorAt(k,cA);if(!no)G.fl.setX(k,r2>.90?1:0)}
  if(ch){G.instanceMatrix.needsUpdate=G.instanceColor.needsUpdate=true;if(!no)G.fl.needsUpdate=true}}}

/* ---------- elektrik hatları ---------- */
function makePower(){
  const l=[];cy(l,.13,9,0,4.5,0,0x7d6a52);bx(l,1.9,.12,.12,0,8.4,0,0x6b5a45);for(const x of[-.8,0,.8])cy(l,.05,.25,x,8.6,0,0xe8e8e8);const small=merge(l),l2=[];put(l2,new THREE.CylinderGeometry(1,1,1,4,1,true),0,4.5,0,0x7d6a52,0,0,0,.13,9,.13);bx(l2,1.9,.12,.12,0,8.4,0,0x6b5a45);const small2=merge(l2);
  const t=[];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){bx(t,.18,26,.18,a*1.15,13,b*1.15,0x9aa2a6,b*-.075,0,a*.075)}for(let y=2;y<26;y+=2.6){const w=2.1-(y/26)*1.6;bx(t,w*2,.1,.1,0,y,w,0x9aa2a6,0,0,.5);bx(t,.1,.1,w*2,w,y,0,0x9aa2a6,.5);bx(t,w*2,.1,.1,0,y,-w,0x9aa2a6,0,0,-.5);bx(t,.1,.1,w*2,-w,y,0,0x9aa2a6,-.5)}for(const y of[19,22,25])bx(t,9,.22,.3,0,y,0,0x9aa2a6);const big=merge(t),t2=[];put(t2,new THREE.CylinderGeometry(.35,1.45,26,4,1,true),0,13,0,0x9aa2a6,0,Math.PI/4);for(const y of[19,22,25])bx(t2,9,.22,.3,0,y,0,0x9aa2a6);const big2=merge(t2);
  const A=[],B=[],ln=[];
  for(const p of W.power){let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);const av=L/(p.length-1),bg=av>140;
    p.forEach((a,i)=>{const n=p[Math.min(i+1,p.length-1)],m=p[Math.max(0,i-1)],r=Math.atan2(-(n[1]-m[1]),n[0]-m[0]);const x=a[0],z=-a[1];(bg?A:B).push({x,y:H(x,z)-.3,z,r:-r+Math.PI/2,s:[1,1,1]});
      if(i){const b=p[i-1],d=Math.hypot(a[0]-b[0],a[1]-b[1]);const nx=-(a[1]-b[1])/d,nz=-(a[0]-b[0])/d;for(const[o,h]of bg?[[-4.3,18.6],[4.3,18.6],[-4.3,21.6],[4.3,21.6]]:[[-.8,8.5],[.8,8.5]]){let q=null;const ya=H(b[0],-b[1])+h,yb=H(x,z)+h;for(let k=0;k<=8;k++){const t=k/8,c=[lerp(b[0],a[0],t)+nx*o,lerp(ya,yb,t)-4*t*(1-t)*d*(bg?.025:.012),lerp(-b[1],z,t)+nz*o];if(q)ln.push(...q,...c);q=c}}}})}
  const m=new THREE.MeshLambertMaterial({vertexColors:true});inst(big,m,A,{cell:900,far:5000,lod:[260,big2]});inst(small,m,B,{cell:300,far:900,lod:[110,small2]});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ln,3));const o=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x2b2d30,transparent:true,opacity:.4}));o.frustumCulled=false;scene.add(o);dondur(o);
}
/* ---------- barajlar ---------- */
function makeDams(){
  // Kılıçkaya (kaya dolgu, kuzeydoğu) ve Çamlıgöze gövdeleri, haritadaki yerlerinde
  const mk=(x,z,len,top,bot,ang,name)=>{const s=new THREE.Shape(),h=top-bot;s.moveTo(-h*1.6,0);s.lineTo(-5,h);s.lineTo(5,h);s.lineTo(name||h*1.6,0);const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);const o=new THREE.Mesh(g,snowTop(new THREE.MeshLambertMaterial({color:0x9b9184})));o.position.set(x,bot,z);o.rotation.y=ang;o.castShadow=true;scene.add(o);dondur(o)};
  mk(4030,-7502,440,846,834,1.77);mk(-5450,-6010,450,746.5,722,0);
}
function labelCiz(txt,col='#fff',bg='#1d4e89',sc=1){const c=document.createElement('canvas'),g=c.getContext('2d');g.font='700 64px "Barlow Condensed",sans-serif';const w=g.measureText(txt).width+56;c.width=w;c.height=100;g.font='700 64px "Barlow Condensed",sans-serif';g.fillStyle=bg;g.beginPath();g.roundRect(0,0,w,100,12);g.fill();g.strokeStyle=col;g.lineWidth=5;g.beginPath();g.roundRect(6,6,w-12,88,8);g.stroke();g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,54);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return{t,r:w/100}}
const LEVHA=new Map();// aynı yazılı levhalar tek dokuyu paylaşır
function label(txt,col='#fff',bg='#1d4e89',sc=1){const k=[txt,col,bg,sc].join('|');let L=LEVHA.get(k);if(!L)LEVHA.set(k,L=labelCiz(txt,col,bg,sc));return L}
function sign(x,z,txt,ry,opt={}){const L=label(txt,'#fff',opt.bg||'#1c4f8f'),g=new THREE.Group(),h=opt.h||.75,w=h*L.r;const l=[];bx(l,w+.04,h+.04,.05,0,2.1,-.04,0x9aa0a4);for(const s of[-1,1])cy(l,.04,2.2,s*w*.32,1,-.08,0x8b9296);const b=new THREE.Mesh(merge(l),vMat);b.castShadow=true;const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:L.t}));p.position.set(0,2.1,0);g.add(b,p);g.position.set(x,H(x,z),z);g.rotation.y=ry;scene.add(g);dondur(g);tabela.push(g);return g}
