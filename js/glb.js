// Özel GLB yükleyici ve Boolean kesim motoru.
// bolgeler/<ad>/ozel.json içindeki .glb modellerini yükler; her modelin taban iz düşümünün altında
// kalan prosedürel binaları, ağaçları, çimenleri, (isteğe bağlı) yolları ve araziyi boolean gibi keser,
// ayrıca GLB mesh'inin kendi yüzeyinde yürümeyi, sürmeyi ve duvar çarpışmasını sağlar.
'use strict';
var GLB=window.GLB={liste:[],araziKesVar:false,zGrid:new Map(),cGrid:new Map()};

(()=>{
const GKEY=(x,z,sz=10)=>Math.floor(x/sz)*10000+Math.floor(z/sz);
const gPut=(G,x0,x1,z0,z1,o,sz=10)=>{for(let i=Math.floor(x0/sz);i<=Math.floor(x1/sz);i++)for(let j=Math.floor(z0/sz);j<=Math.floor(z1/sz);j++){const k=i*10000+j;(G.get(k)||G.set(k,[]).get(k)).push(o)}};
const icinde=(x,z,P)=>{let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const xi=P[i][0],zi=P[i][1],xj=P[j][0],zj=P[j][1];if((zi>z)!=(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)r=!r}return r};
const bbox=P=>{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of P){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]}return[x0,x1,z0,z1]};

// 2D konveks zarf (Monotone Chain) + dışa tampon: poligon verilmemişse GLB'den otomatik çıkarır
function konveksZarf(pts,pad=1.5){
  if(pts.length<3)return null;
  const p=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const alt=[],ust=[];
  for(const q of p){while(alt.length>=2&&cross(alt[alt.length-2],alt[alt.length-1],q)<=0)alt.pop();alt.push(q)}
  for(let i=p.length-1;i>=0;i--){const q=p[i];while(ust.length>=2&&cross(ust[ust.length-2],ust[ust.length-1],q)<=0)ust.pop();ust.push(q)}
  alt.pop();ust.pop();const H_=alt.concat(ust);if(H_.length<3)return null;
  let cx=0,cz=0;for(const q of H_){cx+=q[0];cz+=q[1]}cx/=H_.length;cz/=H_.length;
  return H_.map(q=>{const dx=q[0]-cx,dz=q[1]-cz,l=Math.hypot(dx,dz)||1;return[q[0]+dx/l*pad,q[1]+dz/l*pad]});
}

/* ---------- Hafif glTF 2.0 Binary (.glb) Ayrıştırıcı (Three.js UMD uyumlu) ---------- */
const TIP={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const KAC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};

async function glbAyr(buf){
  const dv=new DataView(buf);
  if(dv.getUint32(0,true)!==0x46546C67)throw Error('Geçersiz GLB başlığı');
  const jsLen=dv.getUint32(12,true);
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jsLen)));
  let binOff=20+jsLen,bin=new ArrayBuffer(0);
  if(binOff+8<=buf.byteLength){const bl=dv.getUint32(binOff,true);bin=buf.slice(binOff+8,binOff+8+bl)}

  const accOku=i=>{
    const x=g.accessors[i],v=g.bufferViews[x.bufferView],k=KAC[x.type],T=TIP[x.componentType],bpe=T.BYTES_PER_ELEMENT;
    const o=(v.byteOffset||0)+(x.byteOffset||0),st=v.byteStride||bpe*k;
    if(st===bpe*k)return new T(bin,o,x.count*k);
    const out=new T(x.count*k),src=new Uint8Array(bin),dst=new Uint8Array(out.buffer);
    for(let r=0;r<x.count;r++)dst.set(src.subarray(o+r*st,o+r*st+bpe*k),r*bpe*k);
    return out;
  };

  // Gömülü dokular
  const dokular=[];
  if(g.images){
    for(const im of g.images){
      let tx=null;
      if(im.bufferView!==undefined){
        const bv=g.bufferViews[im.bufferView],bytes=new Uint8Array(bin,bv.byteOffset||0,bv.byteLength);
        const blob=new Blob([bytes],{type:im.mimeType||'image/png'}),url=URL.createObjectURL(blob);
        try{
          const img=await new Promise((res,rej)=>{const e=new Image();e.onload=()=>res(e);e.onerror=rej;e.src=url});
          tx=new THREE.Texture(img);tx.colorSpace=THREE.SRGBColorSpace;tx.flipY=false;tx.needsUpdate=true;
        }finally{URL.revokeObjectURL(url)}
      }
      dokular.push(tx);
    }
  }

  // Malzemeler
  const matlar=(g.materials||[]).map(m=>{
    const pbr=m.pbrMetallicRoughness||{},bcf=pbr.baseColorFactor||[1,1,1,1];
    const opt={color:new THREE.Color(bcf[0],bcf[1],bcf[2]),side:m.doubleSided?THREE.DoubleSide:THREE.FrontSide};
    if(pbr.baseColorTexture&&g.textures){const ti=g.textures[pbr.baseColorTexture.index];if(ti&&dokular[ti.source])opt.map=dokular[ti.source]}
    if(m.alphaMode==='BLEND'){opt.transparent=true;opt.opacity=bcf[3]}
    else if(m.alphaMode==='MASK'){opt.alphaTest=m.alphaCutoff??.5}
    if(m.emissiveFactor)opt.emissive=new THREE.Color(...m.emissiveFactor);
    const mat=new THREE.MeshLambertMaterial(opt);
    return snowTop(mat,.25);
  });
  const varsayilanMat=snowTop(new THREE.MeshLambertMaterial({color:0xdcdad2}),.25);

  const dugumMat=d=>{
    const M=new THREE.Matrix4();
    if(d.matrix)return M.fromArray(d.matrix);
    const t=d.translation||[0,0,0],r=d.rotation||[0,0,0,1],s=d.scale||[1,1,1];
    return M.compose(new V3(...t),new THREE.Quaternion(...r),new V3(...s));
  };

  const grup=new THREE.Group();
  const gez=(i,M)=>{
    const d=g.nodes[i],M2=M.clone().multiply(dugumMat(d));
    if(d.mesh!==undefined){
      for(const p of g.meshes[d.mesh].primitives){
        if(p.attributes.POSITION===undefined)continue;
        const geo=new THREE.BufferGeometry();
        const pos=new Float32Array(accOku(p.attributes.POSITION));
        geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
        if(p.attributes.NORMAL!==undefined)geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(accOku(p.attributes.NORMAL)),3));
        if(p.attributes.TEXCOORD_0!==undefined)geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(accOku(p.attributes.TEXCOORD_0)),2));
        let vCol=false;
        if(p.attributes.COLOR_0!==undefined){
          const a=g.accessors[p.attributes.COLOR_0],raw=accOku(p.attributes.COLOR_0),n=a.count,k=KAC[a.type],dv_=a.componentType===5121?255:a.componentType===5123?65535:1;
          const c=new Float32Array(n*3);for(let q=0;q<n;q++){c[q*3]=raw[q*k]/dv_;c[q*3+1]=raw[q*k+1]/dv_;c[q*3+2]=raw[q*k+2]/dv_}
          geo.setAttribute('color',new THREE.BufferAttribute(c,3));vCol=true;
        }
        if(p.indices!==undefined)geo.setIndex(new THREE.BufferAttribute(accOku(p.indices),1));
        geo.applyMatrix4(M2);
        if(p.attributes.NORMAL===undefined)geo.computeVertexNormals();
        let mat=p.material!==undefined&&matlar[p.material]?matlar[p.material]:varsayilanMat;
        if(vCol){mat=mat.clone();mat.vertexColors=true}
        const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;grup.add(m);
      }
    }
    for(const c of d.children||[])gez(c,M2);
  };
  const sc=g.scenes[g.scene||0];
  for(const i of sc.nodes||[])gez(i,new THREE.Matrix4());
  return grup;
}

/* ---------- 1. Önyükleme: ozel.json oku, GLB'leri yükle, kesim poligonlarını hazırla ---------- */
GLB.yukle=async function(){
  GLB.liste=[];GLB.araziKesVar=false;GLB.zGrid.clear();GLB.cGrid.clear();
  if(KOY||!BOLGE||!BOLGE.ozel)return;
  let kayitlar=[];
  try{
    const r=await fetch(BOLGE.ozel);
    if(!r.ok)return;
    kayitlar=await r.json();
    if(!Array.isArray(kayitlar)||!kayitlar.length)return;
  }catch(e){return}

  const kx=111320*Math.cos((W.o[0]||40.76)*Math.PI/180);
  await Promise.all(kayitlar.map(async k=>{
    if(k.aktif===false)return;
    try{
      const r=await fetch(k.dosya);if(!r.ok)throw Error('HTTP '+r.status);
      const grup=await glbAyr(await r.arrayBuffer());
      const x=k.x!==undefined?k.x:(k.boylam-W.o[1])*kx;
      const z=k.z!==undefined?k.z:-(k.enlem-W.o[0])*111132;
      const ry=(k.donus||0)*Math.PI/180,sc=k.olcek||1,kes=Object.assign({bina:true,agac:true,cimen:true,yol:false,arazi:false,tampon:2},k.kes||{});
      let poly=kes.poligon;
      if(!poly||poly.length<3){
        // Poligon verilmediyse GLB köşelerinden dünya uzayında otomatik 2D iz düşüm çıkar
        const pts2=[],c=Math.cos(ry),s=Math.sin(ry);
        grup.traverse(o=>{
          if(!o.isMesh)return;const pos=o.geometry.attributes.position,step=Math.max(1,Math.floor(pos.count/1500));
          for(let i=0;i<pos.count;i+=step){
            const vx=pos.getX(i)*sc,vz=pos.getZ(i)*sc;
            pts2.push([x+vx*c+vz*s,z-vx*s+vz*c]);
          }
        });
        poly=konveksZarf(pts2,kes.tampon||2);
      }
      if(!poly||poly.length<3)return;
      const bb=bbox(poly);
      if(kes.arazi)GLB.araziKesVar=true;
      GLB.liste.push({id:k.id||k.dosya,ad:k.ad||k.id||'Özel GLB',grup,x,z,yOf:k.y_ofset||0,ry,sc,kes,carpisma:k.carpisma||'mesh',poly,bb});
    }catch(e){console.error('GLB yüklenemedi: '+k.dosya,e)}
  }));
};

/* ---------- 2. Boolean Kesim Sorguları ---------- */
GLB.kesBina=function(x,z,w,d){
  if(!GLB.liste.length)return false;
  const r=Math.hypot(w,d)*.45;
  for(const o of GLB.liste){
    if(!o.kes.bina)continue;
    const[x0,x1,z0,z1]=o.bb;if(x+r<x0||x-r>x1||z+r<z0||z-r>z1)continue;
    if(icinde(x,z,o.poly)||icinde(x+w*.35,z,o.poly)||icinde(x-w*.35,z,o.poly)||icinde(x,z+d*.35,o.poly)||icinde(x,z-d*.35,o.poly))return true;
  }
  return false;
};
GLB.kesAgac=function(x,z){
  if(!GLB.liste.length)return false;
  for(const o of GLB.liste){if(!o.kes.agac)continue;const[x0,x1,z0,z1]=o.bb;if(x>=x0&&x<=x1&&z>=z0&&z<=z1&&icinde(x,z,o.poly))return true}
  return false;
};
GLB.kesCimen=function(x,z){
  if(!GLB.liste.length)return false;
  for(const o of GLB.liste){if(!o.kes.cimen)continue;const[x0,x1,z0,z1]=o.bb;if(x>=x0&&x<=x1&&z>=z0&&z<=z1&&icinde(x,z,o.poly))return true}
  return false;
};

// Prosedürel yolları kes.yol=true olan GLB sınırında bıçak gibi kes
GLB.yolKes=function(L){
  if(!GLB.liste.length)return L;
  const kesen=GLB.liste.filter(o=>o.kes.yol);if(!kesen.length)return L;
  const icte=(x,z)=>kesen.some(o=>x>=o.bb[0]&&x<=o.bb[1]&&z>=o.bb[2]&&z<=o.bb[3]&&icinde(x,z,o.poly));
  const out=[];
  for(const r of L){
    if(!r.p.some(q=>icte(q[0],q[1]))){out.push(r);continue}
    let cur=[];const bit=()=>{if(cur.length>1)out.push({...r,p:cur});cur=[]};
    for(let i=0;i<r.p.length;i++){
      const q=r.p[i],ic=icte(q[0],q[1]);
      if(i){
        const o=r.p[i-1],oi=icte(o[0],o[1]);
        if(oi!==ic){
          let a=0,b=1;for(let k=0;k<16;k++){const m=(a+b)*.5;icte(lerp(o[0],q[0],m),lerp(o[1],q[1],m))===oi?a=m:b=m}
          cur.push([lerp(o[0],q[0],a),lerp(o[1],q[1],a)]);if(ic)bit();
        }
      }
      if(!ic)cur.push(q);
    }
    bit();
  }
  return out;
};

// Arazi delik maskesine GLB poligonlarını beyaza boya (terrainMat fragment shader discard eder)
GLB.maskeCiz=function(g,x0,x1,z0,z1){
  if(!GLB.araziKesVar)return;
  g.fillStyle='#fff';
  for(const o of GLB.liste){
    if(!o.kes.arazi)continue;
    if(o.bb[1]<x0||o.bb[0]>x1||o.bb[3]<z0||o.bb[2]>z1)continue;
    g.beginPath();o.poly.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill();
  }
};

// Uzak görünümde arazi GLB içinden taşmasın diye makeTerrain() öncesi iç arazi düğümlerini alçalt
GLB.araziAlcalt=function(){
  if(KOY||!GLB.araziKesVar||!HH)return;
  for(const o of GLB.liste){
    if(!o.kes.arazi)continue;
    const[x0,x1,z0,z1]=o.bb;
    const i0=clamp(Math.floor((x0-X0)/ST),0,NX-1),i1=clamp(Math.ceil((x1-X0)/ST),0,NX-1);
    const j0=clamp(Math.floor((z0-Z0)/ST),0,NZ-1),j1=clamp(Math.ceil((z1-Z0)/ST),0,NZ-1);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
      const px=X0+i*ST,pz=Z0+j*ST;
      if(icinde(px,pz,o.poly)&&icinde(px+12,pz,o.poly)&&icinde(px-12,pz,o.poly)&&icinde(px,pz+12,o.poly)&&icinde(px,pz-12,o.poly))HH[j*NX+i]-=2.5;
    }
  }
};

/* ---------- 3. Sahneye Yerleştirme, Mesh Yürüme Yüzeyi ve Çarpışma ---------- */
GLB.kur=function(){
  if(KOY||!GLB.liste.length)return;
  const vA=new V3(),vB=new V3(),vC=new V3(),e1=new V3(),e2=new V3(),nr=new V3();
  for(const o of GLB.liste){
    const y0=H(o.x,o.z)+o.yOf;
    o.y=y0;
    o.grup.position.set(o.x,y0,o.z);
    o.grup.rotation.y=o.ry;
    o.grup.scale.setScalar(o.sc);
    o.grup.updateMatrixWorld(true);
    scene.add(o.grup);

    if(o.carpisma==='yok')continue;
    if(o.carpisma==='kutu'){
      const bx3=new THREE.Box3().setFromObject(o.grup),sz=new V3(),cn=new V3();
      bx3.getSize(sz);bx3.getCenter(cn);
      boxCollider(cn.x,cn.z,sz.x,sz.z,0,bx3.min.y,sz.y);
      continue;
    }

    // Mesh bazlı yürüme yüzeyi (ny > 0.55) ve duvar çarpışması (ny <= 0.55)
    o.grup.traverse(m=>{
      if(!m.isMesh)return;
      const pos=m.geometry.attributes.position,ix=m.geometry.index,M=m.matrixWorld;
      const nTri=ix?ix.count/3:pos.count/3;
      for(let t=0;t<nTri;t++){
        const i0=ix?ix.getX(t*3):t*3,i1=ix?ix.getX(t*3+1):t*3+1,i2=ix?ix.getX(t*3+2):t*3+2;
        vA.fromBufferAttribute(pos,i0).applyMatrix4(M);
        vB.fromBufferAttribute(pos,i1).applyMatrix4(M);
        vC.fromBufferAttribute(pos,i2).applyMatrix4(M);
        e1.subVectors(vB,vA);e2.subVectors(vC,vA);nr.crossVectors(e1,e2);
        const len=nr.length();if(len<1e-4)continue;nr.divideScalar(len);
        const x0=Math.min(vA.x,vB.x,vC.x),x1=Math.max(vA.x,vB.x,vC.x);
        const z0=Math.min(vA.z,vB.z,vC.z),z1=Math.max(vA.z,vB.z,vC.z);
        const y0_=Math.min(vA.y,vB.y,vC.y),y1_=Math.max(vA.y,vB.y,vC.y);
        if(Math.abs(nr.y)>.55){
          const tri={ax:vA.x,ay:vA.y,az:vA.z,bx:vB.x,by:vB.y,bz:vB.z,cx:vC.x,cy:vC.y,cz:vC.z,x0,x1,z0,z1};
          gPut(GLB.zGrid,x0,x1,z0,z1,tri,10);
        }else if(y1_-y0_>.35){
          // Duvar segmenti: en uzun yatay kenarı kullan
          const ken=[[[vA.x,vA.z],[vB.x,vB.z]],[[vB.x,vB.z],[vC.x,vC.z]],[[vC.x,vC.z],[vA.x,vA.z]]];
          let en=ken[0],el=0;for(const q of ken){const l=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]);if(l>el){el=l;en=q}}
          if(el>.15){
            const w={ax:en[0][0],az:en[0][1],dx:en[1][0]-en[0][0],dz:en[1][1]-en[0][1],l2:el*el,y0:y0_,y1:y1_};
            gPut(GLB.cGrid,x0-1,x1+1,z0-1,z1+1,w,10);
          }
        }
      }
    });
  }

  // Büyük haritada özel GLB bölgelerini mor işaretle göster
  HEK.push((g,X,Y,s,w,h)=>{
    for(const o of GLB.liste){
      const px=X(o.x),py=Y(o.z);if(px<-20||py<-20||px>w+20||py>h+20)continue;
      g.fillStyle='#9b4dca';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(px,py,7,0,TAU);g.fill();g.stroke();
      if(s>.04)yaziG(g,o.ad,px,py-12,'#e5b8ff',14);
    }
  });
};

GLB.zemin=function(x,z,feet){
  if(!GLB.zGrid.size)return null;
  const l=GLB.zGrid.get(GKEY(x,z,10));if(!l)return null;
  let best=null;
  for(let i=0;i<l.length;i++){
    const t=l[i];if(x<t.x0||x>t.x1||z<t.z0||z>t.z1)continue;
    const v0x=t.cx-t.ax,v0z=t.cz-t.az,v1x=t.bx-t.ax,v1z=t.bz-t.az,v2x=x-t.ax,v2z=z-t.az;
    const d00=v0x*v0x+v0z*v0z,d01=v0x*v1x+v0z*v1z,d02=v0x*v2x+v0z*v2z,d11=v1x*v1x+v1z*v1z,d12=v1x*v2x+v1z*v2z;
    const inv=d00*d11-d01*d01;if(Math.abs(inv)<1e-8)continue;
    const u=(d11*d02-d01*d12)/inv,v=(d00*d12-d01*d02)/inv;
    if(u>=-.01&&v>=-.01&&u+v<=1.01){
      const y=t.ay+(t.cy-t.ay)*u+(t.by-t.ay)*v;
      if(feet!==undefined&&y>feet+.65)continue;
      if(best===null||y>best)best=y;
    }
  }
  return best;
};

GLB.carp=function(p,r,feet){
  if(!GLB.cGrid.size)return 0;
  const l=GLB.cGrid.get(GKEY(p.x,p.z,10));if(!l)return 0;
  let hit=0;
  for(let i=0;i<l.length;i++){
    const w=l[i];if(feet!==undefined&&(feet>w.y1-.35||feet+1.6<w.y0+.2))continue;
    const t=clamp(((p.x-w.ax)*w.dx+(p.z-w.az)*w.dz)/w.l2,0,1);
    const px=w.ax+w.dx*t,pz=w.az+w.dz*t,ex=p.x-px,ez=p.z-pz,d=Math.hypot(ex,ez);
    if(d<r&&d>1e-5){p.x=px+ex/d*r;p.z=pz+ez/d*r;hit=1}
  }
  return hit;
};
})();
