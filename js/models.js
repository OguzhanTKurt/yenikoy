// İnsanlar, hayvanlar, araçlar ve fotoğraftaki ev
'use strict';
const solids=[],floors=[],IT=[];// çarpışma kutuları, zeminler, etkileşimler
const HX=3.7,HZ=-32.1,F1=2.85,F2=5.7,F3=8.55;let HY=0;
const mesh=(l,m=vMat)=>{const o=new THREE.Mesh(merge(l),m);o.castShadow=o.receiveShadow=true;return o};
const grp=(...a)=>{const g=new THREE.Group();g.add(...a);return g};
const pivot=(l,x,y,z)=>{const o=mesh(l);o.position.set(x,y,z);return o};

function person(o={}){const a=new Insan(o.m||'huseyin',o);a.g.an=a;return a.g}
function avuc(g,k){// avuç içi: konum ve tutulan eşyanın ekseni (başparmak yönü)
  const J=g.J,f=J[BI['fing1'+k]].clone().sub(J[BI['hand'+k]]),h=g.an.fx[k=='R'?1:0],p=new V3().crossVectors(h,f).normalize().multiplyScalar(k=='R'?1:-1);return{p:f.clone().multiplyScalar(1.02).addScaledVector(p,.030),h:h.clone(),n:p}}
function ek(g,kemik,l,x,y,z){const m=mesh(l);m.position.set(x,y,z);g.B[BI[kemik]].add(m);return m}
function beast(k){
  if(k=='tavuk'||k=='horoz'){const a=new Kus(k=='horoz'?k:'tavuk'+(1+(Math.random()*3|0)));a.g.an=a;return a.g}
  if(k!='leylek'){const a=new Dort(k);a.g.an=a;return a.g}
  const g=new THREE.Group(),l=[];g.legs=[];const leg=(x,z,h,r,c,c2)=>{const q=[];cy(q,r,h,0,-h/2,0,c);const p=pivot(q,x,h,z);g.legs.push(p);g.add(p)};let head=[];
  {sp(l,.13,.14,.27,0,.85,0,0xf4f2ec);sp(l,.12,.09,.18,0,.86,.22,0x1a1a1c);cy(l,.03,.38,0,1.1,-.24,0xf4f2ec,-.25);sp(head,.045,.045,.06,0,0,0,0xf4f2ec);cn(head,.018,.26,0,0,-.17,0xd8452c,-Math.PI/2);for(const x of[-.05,.05])leg(x,0,.72,.012,0xd8452c);g.hp=[0,1.3,-.3]}
  g.add(mesh(l));g.head=pivot(head,...g.hp);g.add(g.head);g.walk=(ph,a)=>g.legs.forEach((q,i)=>q.rotation.x=Math.sin(ph+(i==0||i==3?0:Math.PI))*a);return g;
}
function wheel(r,w,c=0x9aa0a4){const l=[];put(l,gCyl24,0,0,0,0x1b1b1d,0,0,Math.PI/2,r,w,r);put(l,gCyl24,0,0,0,c,0,0,Math.PI/2,r*.6,w*1.04,r*.6);for(let i=0;i<4;i++)bx(l,w*1.08,r*1.05,.05,0,0,0,0x55595c,i*Math.PI/4);const m=mesh(l),g=new THREE.Group();g.add(m);g.w=m;g.R=r;return g}
const glassM=()=>new THREE.MeshLambertMaterial({color:0x9fc0cf,transparent:true,opacity:.34,side:THREE.DoubleSide});
const TR_FAR=new THREE.MeshLambertMaterial({color:0xf4f0dd,emissive:0xffe9a8,emissiveIntensity:0});
const TR_STOP=new THREE.MeshLambertMaterial({color:0xb3261e,emissive:0xff2818,emissiveIntensity:0});
let TR_TAK=null;// sarı taksi tepe ışığı malzemesi
function taksiMat(){if(TR_TAK)return TR_TAK;const c=document.createElement('canvas');c.width=128;c.height=48;const q=c.getContext('2d');q.fillStyle='#ffe252';q.fillRect(0,0,128,48);q.strokeStyle='#1b1c1f';q.lineWidth=4;q.strokeRect(2,2,124,44);q.fillStyle='#15161a';q.font='800 32px "Barlow Condensed",sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText('TAKSİ',64,26);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return TR_TAK=new THREE.MeshLambertMaterial({map:t,emissiveMap:t,emissive:0xffe066,emissiveIntensity:0})}
function vehicle(k,r=0){
  if(k=='araba')return otomobil(0);if(k=='tir')return tirArac();
  const g=new THREE.Group(),l=[],fl=[],sl=[];g.wh=[];g.shM=[];g.kind=k;
  const w=(x,z,r,t,f,c)=>{const q=wheel(r,t,c);q.position.set(x,r,z);q.front=f;g.wh.push(q);g.shM.push(q.w);g.add(q)};
  const ekM=a=>{const m=mesh(a);g.shM.push(m);g.add(m);return m};
  const lamba=()=>{if(fl.length)g.add(new THREE.Mesh(merge(fl),TR_FAR));if(sl.length)g.add(new THREE.Mesh(merge(sl),TR_STOP))};
  if(k=='araba'||k=='taksi'||k=='sari'){const c=k=='sari'?0xe6b41c:k=='taksi'?[0x7b1f24,0x2f4a6b,0xb8bcc0,0x44604a,0xd8d4c8][r%5]:0xeceae3;
    bx(l,1.62,.5,4.0,0,.66,0,c);bx(l,1.58,.16,1.2,0,.94,-1.32,c,.05);bx(l,1.58,.18,.85,0,.95,1.52,c);bx(l,1.32,.07,1.5,0,1.41,.15,c);
    for(const s of[-1,1]){bx(l,.06,.52,.07,s*.70,1.2,-.72,c,.55);bx(l,.06,.46,.08,s*.70,1.2,.12,c);bx(l,.06,.5,.1,s*.70,1.2,1.0,c,-.45);bx(l,.03,.05,3.9,s*.82,.66,0,0x26272a);bx(l,.18,.1,.09,s*.92,1.03,-.62,0x26272a);bx(fl,.34,.17,.05,s*.58,.77,-2.0,0xf4f0dd);bx(sl,.34,.17,.05,s*.58,.77,2.0,0xb3261e);bx(l,.03,.03,.14,s*.83,.83,-.1,0xb9bdc0);bx(l,.03,.03,.14,s*.83,.83,.75,0xb9bdc0);bx(l,.46,.46,.11,s*.36,.98,.36,0x5d5148,-.22);bx(l,.24,.14,.08,s*.36,1.24,.42,0x5d5148,-.22);if(k=='sari')for(let i=0;i<7;i++)bx(l,.015,.08,.22,s*.82,.75,-1.2+i*.4,i%2?0x18191c:0xf2f2ec)}
    bx(l,.8,.14,.04,0,.77,-2.0,0x26272a);bx(l,1.66,.14,.12,0,.5,-2.02,0x2b2c2f);bx(l,1.66,.14,.12,0,.5,2.02,0x2b2c2f);bx(l,.5,.12,.02,0,.62,2.03,0xf0f0f0);bx(l,1.25,.4,.05,0,.95,-.68,0x2b2a29);put(l,new THREE.TorusGeometry(.17,.02,6,16),-.36,1.02,-.40,0x1a1a1a,-.45);bx(l,1.1,.06,.4,0,1.06,.9,0x8c2f26);
    ekM(l);lamba();if(k=='sari'){const m=new THREE.Mesh(new THREE.BoxGeometry(.48,.16,.16),taksiMat());m.position.set(0,1.52,-.02);g.add(m)}
    const q=[];bx(q,1.3,.5,.01,0,1.2,-.73,0xffffff,.55);bx(q,1.3,.48,.01,0,1.2,1.0,0xffffff,-.45);for(const s of[-1,1])bx(q,.01,.4,1.55,s*.70,1.2,.12,0xffffff);g.add(new THREE.Mesh(merge(q),glassM()));
    for(const[x,z]of[[-.755,-1.25],[.755,-1.25],[-.755,1.25],[.755,1.25]])w(x,z,.31,.18,z<0);Object.assign(g,{seat:[-.36,0,.12],eye:1.17,rig:{x:-.36,y:.50,z:.10,rec:-.34,fx:.12,fy:.26,fz:-.62,w:{x:-.36,y:1.02,z:-.40,r:.165,t:-.45}},L:4,Wd:1.7,vmax:39,off:15,acc:5.5,wb:2.5,name:'Beyaz araba',cam:[6.2,2.3],eng:1})}
  else if(k=='kamyonet'){const c=r%2?0x497396:0xe9e6dc;// kabin, açık kasa, saman ya da sebze kasaları
    bx(l,1.76,.62,1.8,0,.80,-1.42,c);bx(l,1.66,.68,1.18,0,1.44,-1.02,c);bx(l,1.54,.54,.05,0,1.46,-1.62,0x24303a,.22);bx(l,1.48,.44,.05,0,1.46,-.42,0x24303a);for(const s of[-1,1]){bx(l,.04,.46,.92,s*.83,1.44,-1.02,0x24303a);bx(l,.16,.11,.08,s*.96,1.25,-1.48,0x26272a);bx(fl,.30,.17,.05,s*.64,.82,-2.34,0xf4f0dd);bx(sl,.22,.18,.05,s*.74,.74,2.40,0xb3261e)}
    bx(l,.96,.18,.05,0,.82,-2.33,0x242629);bx(l,1.82,.16,.14,0,.52,-2.34,0x2b2c2f);bx(l,1.82,.15,.12,0,.56,2.36,0x2b2c2f);
    bx(l,1.82,.12,2.78,0,.78,.98,0x5a4632);for(const s of[-1,1])bx(l,.07,.48,2.78,s*.88,1.06,.98,0x7d6143);for(const z of[-.38,2.34])bx(l,1.82,.48,.07,0,1.06,z,0x7d6143);
    if(r%2==0){for(const[x,y,z]of[[-.40,1.10,.26],[.40,1.10,.26],[-.40,1.10,1.52],[.40,1.10,1.52],[0,1.52,.92]]){bx(l,.74,.42,1.08,x,y,z,0xd4b25e);for(const o of[-.26,.26])bx(l,.76,.44,.04,x,y,z+o,0xa9853c)}}
    else{const sr=[0xc83a2b,0x4c8a36,0xde8e24,0x6e9c38];for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(let m=0;m<2;m++){const x=(j?1:-1)*.40,y=1.02+m*.34,z=.12+i*.84;bx(l,.72,.28,.72,x,y,z,0x9d7a4c);bx(l,.62,.10,.62,x,y+.15,z,sr[(i+j+m)%4])}}
    ekM(l);lamba();for(const[x,z]of[[-.80,-1.48],[.80,-1.48],[-.80,1.38],[.80,1.38]])w(x,z,.35,.21,z<0)}
  else if(k=='minibus'||k=='kamyon'){const c=k=='minibus'?0xf1efe8:[0x2f5d86,0x8f3426][r%2];if(k=='minibus'){bx(l,1.95,1.7,5.2,0,1.35,0,c);bx(l,1.97,.55,4.4,0,1.7,.2,0x24303a);bx(l,1.7,.65,.05,0,1.65,-2.6,0x24303a);bx(l,2,.18,5.22,0,1.1,0,0xb23a2c);bx(l,1.98,.16,.14,0,.55,-2.62,0x2b2c2f);bx(l,1.98,.16,.14,0,.55,2.62,0x2b2c2f)}else{bx(l,2.3,2.1,1.9,0,1.75,-2.6,c);bx(l,2.0,.8,.05,0,2.1,-3.57,0x24303a);bx(l,2.4,2.2,5,0,2.2,1.1,0xb9ad93);bx(l,2.34,.20,.14,0,.62,-3.58,0x2b2c2f);bx(l,2.36,.18,.12,0,.74,3.60,0x2b2c2f)}
    for(const s of[-1,1]){bx(fl,.3,.2,.05,s*.7,.8,k=='minibus'?-2.61:-3.57,0xf4f0dd);bx(sl,.2,.25,.05,s*.8,.9,k=='minibus'?2.61:3.6,0xb3261e)}ekM(l);lamba();const z=k=='minibus'?1.6:2.4;for(const[x,q]of[[-.85,-z],[.85,-z],[-.85,z],[.85,z]])w(x,q,.4,.25,q<0)}
  else if(k=='traktor'){const c=0xb3281f;bx(l,.62,.55,1.6,0,1.05,-.95,c);bx(l,.5,.12,1.55,0,1.36,-.95,c);bx(l,.56,.45,.04,0,1.05,-1.76,0x2a2a2c);for(const s of[-1,1]){sp(r?fl:l,.09,.09,.05,s*.34,1.12,-1.72,0xf4efd8);if(r)bx(sl,.14,.10,.05,s*.64,1.46,1.14,0xb3261e);bx(l,.3,.08,1.15,s*.66,1.5,.55,c);bx(l,.3,.5,.08,s*.66,1.28,-.02,c,.35);cy(l,.02,1.5,s*.6,2.1,1.05,0x2f3033);cy(l,.02,1.5,s*.6,2.1,-.25,0x2f3033)}bx(l,.5,.4,1.2,0,.75,.3,0x3a3b3d);cy(l,.04,.9,.2,1.75,-1.1,0x2f3033);bx(l,.5,.1,.45,0,1.15,.55,0x26272a);bx(l,.5,.4,.08,0,1.38,.8,0x26272a);put(l,new THREE.TorusGeometry(.19,.02,6,16),0,1.5,.12,0x1a1a1a,-.7);cy(l,.02,.4,0,1.35,.0,0x2f3033,.5);bx(l,1.5,.06,1.6,0,2.88,.4,0xe7e2d4);
    ekM(l);lamba();w(-.6,-1.35,.38,.2,true,0xd8d2c0);w(.6,-1.35,.38,.2,true,0xd8d2c0);w(-.72,.6,.72,.38,false,0xd8d2c0);w(.72,.6,.72,.38,false,0xd8d2c0);Object.assign(g,{seat:[0,0,.5],eye:2.12,rig:{x:0,y:1.27,z:.46,rec:-.10,fx:.24,fy:.93,fz:-.16,w:{x:0,y:1.55,z:.10,r:.18,t:-.75}},L:3.2,Wd:1.7,vmax:10,off:9,acc:2.4,wb:2,name:'Traktör',cam:[7.5,3.2],eng:2})}
  else if(k=='bisiklet'){const c=0x1f6f8b,t=(x,y,z,x2,y2,z2,r=.017,q=c)=>{const a=new V3(x,y,z),b=new V3(x2,y2,z2),d=b.clone().sub(a),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));cy(l,r,d.length(),(x+x2)/2,(y+y2)/2,(z+z2)/2,q,e.x,e.y,e.z)};
    t(0,.92,-.36,0,.28,-.02);t(0,.96,-.34,0,.86,.17);t(0,.98,.2,0,.28,-.02);t(0,.28,-.02,.05,.34,.5,.011);t(0,.8,.16,.05,.34,.5,.01);t(0,1.02,-.33,0,.34,-.54,.015,0x222222);t(-.2,1.0,-.42,.2,1.0,-.42,.014,0x222222);for(const s of[-1,1]){t(s*.2,1.0,-.42,s*.2,.98,-.55,.016,0x222222)}bx(l,.13,.05,.25,0,1.0,.2,0x18181a);g.add(mesh(l));{const q=[];put(q,gCyl24,.06,0,0,0x9aa0a4,0,0,Math.PI/2,.09,.008,.09);for(const s of[-1,1]){bx(q,.018,.165,.022,s*.075,s*-.0825,0,0x6d7276);}g.crank=pivot(q,0,.28,-.02);g.add(g.crank);g.ped=[-1,1].map(s=>{const p=[];bx(p,.09,.018,.07,0,0,0,0x18181a);const m=mesh(p);g.add(m);return m})}
    for(const z of[-.54,.5]){const q=[];put(q,new THREE.TorusGeometry(.33,.016,8,30),0,0,0,0x17181a,0,Math.PI/2);for(let i=0;i<7;i++)cy(q,.003,.64,0,0,0,0xaab0b4,i*Math.PI/7);const m=mesh(q),h=new THREE.Group();h.add(m);h.w=m;h.R=.345;h.position.set(0,.345,z);h.front=z<0;g.wh.push(h);g.add(h)}Object.assign(g,{seat:[0,0,.17],eye:1.72,rig:{y:1.075,z:.20},L:1.7,Wd:.5,vmax:13.5,off:7.5,acc:2.2,wb:1.05,name:'Bisiklet',cam:[4.2,1.9],eng:0})}
  return g;
}
function trailer(){const g=new THREE.Group(),l=[];bx(l,1.9,.1,3.2,0,.85,2.4,0x6e5a40);for(const s of[-1,1])bx(l,.06,.45,3.2,s*.95,1.1,2.4,0x2c6a57);for(const z of[.8,4])bx(l,1.9,.45,.06,0,1.1,z,0x2c6a57);bx(l,.08,.08,1.2,0,.6,.3,0x3a3b3d);g.add(mesh(l));{const q=[];for(const s of[-1,1]){for(let i=0;i<3;i++)bx(q,.115,.035,3.0,s*(.60+i*.125),1.235,2.42,[0x9a7a4e,0x8a6b43,0x937349][i]);for(const z of[1.0,2.42,3.84])bx(q,.34,.32,.05,s*.72,1.06,z,0x6e5535);for(const z of[.86,1.9,2.94,3.98])bx(q,.045,.95,.045,s*.95,1.60,z,0x2c6a57);for(const y of[1.55,1.80,2.05])bx(q,.03,.09,3.16,s*.95,y,2.42,0x8a6b43);bx(q,.30,.02,2.9,s*.72,1.262,2.42,s>0?0x8f2f2a:0x2f4f7a)}for(const y of[1.55,1.80,2.05])bx(q,1.86,.09,.03,0,y,.84,0x8a6b43);g.sira=mesh(q);g.add(g.sira)}g.wh=[];for(const s of[-1,1]){const w=wheel(.42,.22);w.position.set(s*1.0,.42,2.8);g.add(w);g.wh.push(w)}return g}
function bale(){const l=[];put(l,gCyl24,0,.6,0,0xd1ac5c,0,0,Math.PI/2,.6,1.15,.6);for(const x of[-.4,-.15,.15,.4])put(l,gCyl24,x,.6,0,0xb8924a,0,0,Math.PI/2,.61,.03,.61);return mesh(l)}

/* ================= FOTOĞRAFTAKİ EV ================= */
const house={doors:{},parts:{}};
function solid(x0,x1,y0,y1,z0,z1,e={}){const s={x0:HX+x0,x1:HX+x1,y0:HY+y0,y1:HY+y1,z0:HZ+z0,z1:HZ+z1,on:true,...e};solids.push(s);return s}
function floor(x0,x1,z0,z1,y,r){floors.push({x0:HX+x0,x1:HX+x1,z0:HZ+z0,z1:HZ+z1,y:HY+y,r:r===undefined?null:HY+r})}
const G1=0xaeaba2,OR=0xd9593a,KR=0xe9dfc8;
function buildHouse(){
  let hi=-1e9;for(const x of[-5.7,7.3])for(const z of[-4.5,5.2])hi=Math.max(hi,H(HX+x,HZ+z));HY=hi+.12;
  const root=new THREE.Group();root.position.set(HX,HY,HZ);scene.add(root);house.root=root;
  const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uSnow=U.snow;s.uniforms.uNoi=U.noi;s.uniforms.uFb=U.fb;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;varying float vUp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=position;vUp=normal.y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;varying float vUp;uniform float uSnow;'+NOISE).replace('#include <color_fragment>','#include <color_fragment>\n{float n=fb(vQ.xy*1.3+vQ.z*1.7),r=fb(vec2(vQ.x*5.+vQ.z*5.,vQ.y*.35));diffuseColor.rgb*=.80+.26*n+.12*r;if(vQ.y>8.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),uSnow*step(.5,vUp));}')};
  const l=[],gl=[],ns=[],T=.12;// ns: gölge düşürmeyen ince çıkıntılar
  const lower=0x86ab9f,upper=0xe6ddc6,lowB=0xc79a86,upB=0xeadfc9;
  // duvar: ax 'x' veya 'z', out: dış yön, holes:[a0,a1,y0,y1,kapı?]
  function wall(ax,a0,a1,c,y0,y1,ext,int,out,holes=[]){
    const em=(a,b,p,q)=>{if(b-a<.01||q-p<.01)return;const bb=(o,co,p,q)=>ax=='x'?bx(l,b-a,q-p,T,(a+b)/2,(p+q)/2,c+o,co):bx(l,T,q-p,b-a,c+o,(p+q)/2,(a+b)/2,co);
      bb(out*T/2,ext,p,q);if(Array.isArray(int)){const s=y0+1.25;if(p<s)bb(-out*T/2,int[0],p,Math.min(q,s));if(q>s)bb(-out*T/2,int[1],Math.max(p,s),q)}else bb(-out*T/2,int,p,q)};
    const so=(a,b,p,q)=>ax=='x'?solid(a,b,p,q,c-T,c+T):solid(c-T,c+T,p,q,a,b);
    let k=a0;for(const h of[...holes].sort((a,b)=>a[0]-b[0])){em(k,h[0],y0,y1);so(k,h[0],y0,y1);em(h[0],h[1],y0,y0+h[2]);em(h[0],h[1],y0+h[3],y1);if(!h[4]){so(h[0],h[1],y0,y1);
        const cx=(h[0]+h[1])/2,w=h[1]-h[0],hh=h[3]-h[2],cyy=y0+(h[2]+h[3])/2,b=(o,yy,ww,hw)=>ax=='x'?bx(l,ww,hw,.1,cx+o,yy,c+out*.06,0xf2f0e8):bx(l,.1,hw,ww,c+out*.06,yy,cx+o,0xf2f0e8);
        b(0,cyy-hh/2+.035,w,.07);b(0,cyy+hh/2-.035,w,.07);const n=w>1.2?3:2;for(let i=0;i<=n;i++)b(-w/2+.035+(w-.07)*i/n,cyy,.07,hh);ax=='x'?bx(gl,w,hh,.02,cx,cyy,c,0xffffff):bx(gl,.02,hh,w,c,cyy,cx,0xffffff);
        ax=='x'?bx(ns,w+.2,.06,.22,cx,cyy-hh/2-.03,c+out*.1,0xb9b4a8):bx(ns,.22,.06,w+.2,c+out*.1,cyy-hh/2-.03,cx,0xb9b4a8)}k=h[1]}
    em(k,a1,y0,y1);so(k,a1,y0,y1);
  }
  const fh=2.85,W1=[.85,2.2];
  // temel
  bx(l,11.5,1.6,9.1,0,-.72,0,0x8e897f);floor(-5.7,5.7,-4.5,4.5,.08);floor(1.9,7.3,3,5.3,.08);bx(l,5.5,1.5,2.3,4.6,-.68,4.15,0x8e897f);
  // zemin kat
  wall('x',-5.7,1.9,4.5,0,fh,G1,upper,1,[[-3.6,-2.4,1.1,1.9]]);wall('x',1.9,5.7,3,0,fh,G1,upper,1,[[2.35,3.35,0,2.1,1],[4,5.2,...W1]]);
  wall('z',3,4.5,1.9,0,fh,G1,upper,1);wall('z',-4.5,3,5.7,0,fh,G1,upper,1,[[-.6,.5,1.1,1.9]]);wall('z',-4.5,4.5,-5.7,0,fh,G1,upper,-1);wall('x',-5.7,5.7,-4.5,0,fh,G1,upper,-1,[[-4.3,-3.3,1.1,1.9]]);
  // birinci kat
  let y=F1;wall('x',-5.7,1.9,4.5,y,y+fh,G1,[lower,upper],1,[[-4.7,-3.3,...W1],[-.7,.7,...W1]]);wall('x',1.9,5.7,3,y,y+fh,OR,[lower,upper],1,[[2.35,3.25,0,2.1,1],[3.9,5.3,...W1]]);
  wall('z',3,4.5,1.9,y,y+fh,OR,[lower,upper],1);wall('z',-4.5,3,5.7,y,y+fh,G1,[lower,upper],1,[[-.2,1.2,...W1]]);wall('z',-4.5,4.5,-5.7,y,y+fh,G1,[lower,upper],-1);wall('x',-5.7,5.7,-4.5,y,y+fh,G1,upper,-1,[[-3.6,-2.4,...W1],[4,5,...W1]]);
  wall('x',-5.7,5.7,-2,y,y+fh,[upper][0],[lower,upper],-1,[[.1,1.1,0,2.1,1],[3.6,4.6,0,2.1,1]]);wall('z',-2,3,1.8,y,y+fh,lower,[lower,upper],1);
  // ikinci kat
  y=F2;wall('x',-5.7,1.9,4.5,y,y+1,G1,G1,1);wall('x',1.9,5.7,3,y,y+fh,OR,[lowB,upB],1,[[2.35,3.25,0,2.1,1],[3.9,5.3,...W1]]);wall('x',-5.7,1.9,2.5,y,y+fh,OR,[lowB,upB],1,[[-5.2,-4.3,0,2.1,1],[-1.6,-.2,...W1]]);
  wall('z',2.5,4.5,1.9,y,y+fh,OR,OR,1);wall('z',-4.5,3,5.7,y,y+fh,G1,[lowB,upB],1,[[-.2,1.2,...W1]]);wall('z',-4.5,2.5,-5.7,y,y+fh,G1,[lowB,upB],-1);wall('z',2.5,4.5,-5.7,y,y+fh,G1,OR,-1);for(const[a,b,c,d]of[[-5.6,-1,-4.4,2.4],[-1,3,-3.2,2.4],[3,5.6,-4.4,2.9]])bx(l,b-a,.04,d-c,(a+b)/2,F3-.15,(c+d)/2,0xe9e4d8);wall('x',-5.7,5.7,-4.5,y,y+fh,G1,upB,-1,[[-3.6,-2.4,...W1],[4,5,...W1]]);
  wall('x',-5.7,5.7,-2,y,y+fh,upB,[lowB,upB],-1,[[.1,1.1,0,2.1,1],[3.6,4.6,0,2.1,1]]);wall('z',-2,2.75,1.8,y,y+fh,lowB,[lowB,upB],1);
  bx(l,7.6,.35,.24,-1.9,F3-.18,4.5,G1);bx(l,.3,2.9,.3,1.9,F2+1.42,4.5,G1);
  // döşemeler (merdiven boşluklu)
  for(const[y,c,b]of[[F1,0x9a7650,0xe9e4d8],[F2,0x8f6b48,0xe9e4d8]]){// ahşap yalnız içeride; balkon ve teras beton. Aynı yükseklikte iki yüzey üst üste gelmesin
    const q=y==F2?2.5:4.5;for(const[a,b2,c0,d]of[[-5.7,-1,-4.5,q],[-1,1.9,-3.2,q],[1.9,3,-3.2,3],[3,5.7,-4.5,3]])bx(l,b2-a,.08,d-c0,(a+b2)/2,y-.04,(c0+d)/2,c);for(const[a,b2,c0,d]of[[-5.7,-1,-4.5,4.5],[-1,1.9,-3.2,4.5],[1.9,3,-3.2,3],[3,5.7,-4.5,3]])bx(l,b2-a,.14,d-c0,(a+b2)/2,y-.15,(c0+d)/2,b);if(y==F2)bx(l,7.6,.08,2,-1.9,y-.04,3.5,0xa9a69d);bx(l,4,.2,.15,1,y-.1,-4.43,G1);
    floor(-5.7,-1,-4.5,4.5,y);floor(-1,3,-3.2,4.5,y);floor(3,5.7,-4.5,4.5,y);
    // balkon
    bx(l,5.4,.2,2.2,4.6,y-.1,4.1,0xa9a69d);bx(l,1.6,.2,3,6.5,y-.1,1.5,0xa9a69d);floor(1.9,7.3,3,5.2,y);floor(5.7,7.3,0,3,y);
    const pr=(x0,x1,z0,z1)=>{bx(l,x1-x0,1,z1-z0,(x0+x1)/2,y+.45,(z0+z1)/2,G1);bx(ns,x1-x0+.08,.06,z1-z0+.08,(x0+x1)/2,y+.97,(z0+z1)/2,0xb4b0a5);solid(x0,x1,y-.1,y+1,z0,z1)};pr(1.9,7.3,5.06,5.2);pr(7.16,7.3,0,5.2);pr(5.7,7.3,0,.14)}
  bx(l,.32,F1,.32,2.06,F1/2,5.0,G1);bx(l,.32,F1+F1,.32,7.1,F1,5.02,G1);solid(1.9,2.2,0,F1,4.85,5.2);solid(6.95,7.3,0,F1,4.85,5.2);
  // çatı
  for(const[a,b,c,d]of[[-6.2,-1,-5,5.1],[-1,3,-3.2,5.1],[3,6.2,-5,5.1],[-1,3,-5,-4.35]])bx(l,b-a,.2,d-c,(a+b)/2,F3-.02,(c+d)/2,0x4d4540);bx(l,12.4,.12,.25,0,F3-.1,5.15,0x3b3430);
  floor(-6.2,-1,-5,5.1,F3+.08);floor(-1,3,-3.2,5.1,F3+.08);floor(3,6.2,-5,5.1,F3+.08);
  for(const s of[[-1.05,3,-3.24,-3.18],[-1.08,-1.02,-4.4,-3.2]]){bx(l,s[1]-s[0],.5,s[3]-s[2],(s[0]+s[1])/2,F3+.3,(s[2]+s[3])/2,0x6b625a);solid(s[0],s[1],F3,F3+.7,s[2],s[3])}
  // merdivenler
  for(const y of[0,F1,F2]){for(let i=0;i<14;i++)bx(l,4/14+.02,.2,1.1,-1+(i+.5)*4/14,y+(i+1)*fh/14-.1,-3.78,i%2?0xb0a99b:0xa8a193);floor(-1,3,-4.4,-3.2,y+(y?0:.08),y+fh+(y==F2?.08:0));if(y){bx(l,3.7,.06,.06,1.1,y+.95,-3.18,0x6b4a30);for(let i=0;i<9;i++)bx(l,.03,.95,.03,-.7+i*.45,y+.47,-3.18,0x4a4c4f);solid(-.75,2.95,y,y+1,-3.24,-3.14,{thin:1})}}
  bx(l,.3,1.6,.5,-4.9,F3+.8,1.2,0x8d6a55);// baca
  const body=new THREE.Mesh(merge(l),m);body.castShadow=body.receiveShadow=true;root.add(body);{const o=new THREE.Mesh(merge(ns),m);o.receiveShadow=true;root.add(o)}const gm=new THREE.Mesh(merge(gl),glassM());root.add(gm);
  noGrass.push([HX-6,HX+7.6,HZ-5,HZ+5.6],[-3,16,-28,-21.5],[-17.5,-2,-38,-28]);

  /* --- eşyalar --- */
  const f=[],kil=(c,w,h,seed)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const g=cv.getContext('2d'),H2=cv.height;g.fillStyle=c[0];g.fillRect(0,0,256,H2);for(let b=0;b<3;b++){g.strokeStyle=c[1+b%2];g.lineWidth=7-b;g.strokeRect(8+b*11,8+b*11,240-b*22,H2-16-b*22)}const d=(x,y,r,k)=>{g.fillStyle=k;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.fill()};for(let x=64;x<220;x+=64)for(let y=64;y<H2-40;y+=64){d(x,y,30,c[1]);d(x,y,21,c[2]);d(x,y,12,c[3]);d(x,y,5,c[0])}for(let y=48;y<H2-40;y+=12){d(45,y,4,c[2]);d(211,y,4,c[2])}const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide})};
  const rug=(w,h,x,y,z,c,rx=-Math.PI/2,ry=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),kil(c,w,h));o.position.set(x,y,z);o.rotation.set(rx,ry,0);o.receiveShadow=true;root.add(o);return o};
  const R1=['#8f2b24','#1f3157','#d9b46a','#efe3c8'],R2=['#22395e','#a63427','#e2c27d','#f1e8d2'],R3=['#5d2a2a','#c98a3a','#27473f','#efe0bd'];
  rug(4.2,2.8,-2.1,F1+.012,1.1,R1);rug(4.15,.82,-3.2,F1+.505,3.9,R3);{const a=rug(2.6,.82,-5.15,F1+.506,1.9,R2);a.rotation.z=Math.PI/2}rug(1.6,2.4,3.6,F1+.012,.4,R2);rug(3,2,-2.2,F2+.012,.4,R2);rug(2.4,2,3.7,F2+.012,.8,R3);rug(4.6,1,-3.2,F1+.013,-2.7,R3);rug(2.2,1.5,-2.6,F2+1.7,-1.86,R1,0);
  const divan=(x,z,w,d,y,c)=>{bx(f,w,.35,d,x,y+.18,z,0x6b4a30);bx(f,w,.16,d,x,y+.42,z,c);};
  divan(-3.2,3.9,4.2,.85,F1,0x9c3a30);divan(-5.15,1.9,.85,2.7,F1,0x9c3a30);for(const x of[-4.8,-3.7,-2.6,-1.6])bx(f,.9,.42,.16,x,F1+.7,4.24,0x24426b,-.12);for(const z of[1,2.1,3])bx(f,.16,.42,.9,-5.48,F1+.7,z,0x24426b,0,0,-.12);solid(-5.3,-1.1,F1,F1+.5,3.5,4.4,{low:1});solid(-5.6,-4.75,F1,F1+.5,.6,3.4,{low:1});
  // soba
  const S=[-4.6,F1,-1.15];bx(f,.9,.03,.9,S[0],F1+.02,S[2],0x8f9599);cy(f,.26,.7,S[0],F1+.45,S[2],0x5a3026);cy(f,.28,.05,S[0],F1+.82,S[2],0x2b2b2d);cy(f,.075,1.5,S[0],F1+1.6,S[2],0x3c3d40);cy(f,.075,.95,S[0]-.45,F1+2.33,S[2],0x3c3d40,0,0,Math.PI/2);for(const a of[0,2.1,4.2])cy(f,.025,.14,S[0]+Math.cos(a)*.2,F1+.07,S[2]+Math.sin(a)*.2,0x2b2b2d);solid(-4.9,-4.3,F1,F1+1.2,-1.45,-.85);
  // televizyon
  bx(f,.5,.55,1.5,1.4,F1+.28,1.2,0x6a4a31);bx(f,.42,.66,.86,1.42,F1+.9,1.2,0x232326);bx(f,.02,.02,.4,1.2,F1+.6,1.2,0x8d8d90);solid(1.1,1.7,F1,F1+1.3,.4,2);rug(.8,.5,1.42,F1+1.245,1.2,R2);
  // sofra
  put(f,gCyl24,-2.1,F1+.32,1.1,0xa87848,0,0,0,.62,.05,.62);cy(f,.2,.3,-2.1,F1+.15,1.1,0x7d5836);put(f,gCyl24,-2.1,F1+.36,1.1,0xc7ccd0,0,0,0,.42,.02,.42);solid(-2.6,-1.6,F1,F1+.36,.6,1.6,{low:1});
  // mutfak
  bx(f,.62,.88,3,5.25,F1+.44,1.2,0xd8d0bd);bx(f,.66,.05,3.05,5.23,F1+.9,1.2,0x7c7a76);bx(f,.42,.02,.5,5.25,F1+.93,2.1,0xb9bec2);cy(f,.02,.3,5.45,F1+1.05,2.1,0xc6cbcf);for(const z of[-.1,.7,1.5,2.3])bx(f,.02,.7,.7,4.94,F1+.45,z,0xc6bca6);solid(4.9,5.6,F1,F1+1,-.3,2.7);bx(f,.5,.06,.6,5.25,F1+.95,.35,0xe8e6e0);for(const z of[.2,.5])cy(f,.09,.03,5.25,F1+.99,z,0x2a2a2c);
  bx(f,.66,1.7,.66,5.25,F1+.85,-1.55,0xf0efe9);bx(f,.02,.5,.04,4.91,F1+1.3,-1.3,0x9a9ea1);solid(4.9,5.6,F1,F1+1.7,-1.95,-1.2);
  bx(f,.8,.05,1.2,2.45,F1+.74,.4,0x9a6b42);for(const[a,b]of[[-.35,-.5],[.35,-.5],[-.35,.5],[.35,.5]])bx(f,.06,.74,.06,2.45+a,F1+.37,.4+b,0x7a5434);solid(2.02,2.88,F1,F1+.76,-.2,1);cy(f,.17,.09,2.45,F1+.81,.15,0xc98c43);cy(f,.17,.09,2.5,F1+.81,.62,0xb87c38);
  // saz
  sp(f,.15,.21,.08,-2.9,F1+1.45,-1.80,0xa8642c,0,0,.35);bx(f,.035,.75,.03,-3.12,F1+1.95,-1.83,0x5c3a22,0,0,.35);sp(f,.12,.17,.02,-2.9,F1+1.45,-1.72,0xd8a35c,0,0,.35);
  // çerçeveler
  const fr=(x,y,w,h,c)=>{bx(f,w+.08,h+.08,.03,x,y,-1.85,0x6a4526);bx(f,w,h,.035,x,y,-1.845,c)};fr(-1.1,F1+1.75,.5,.36,0xb9a583);fr(-.45,F1+1.75,.36,.46,0x7d8f98);
  // yatak odası
  bx(f,1.5,.35,2.05,-4.75,F2+.2,-.9,0x6b4a30);bx(f,1.45,.2,2,-4.75,F2+.46,-.9,0xe9e4d8);bx(f,1.5,.1,1.4,-4.75,F2+.58,-.6,0x8e3130);bx(f,1.2,.16,.4,-4.75,F2+.63,-1.65,0xf5f2ea);bx(f,1.5,.9,.07,-4.75,F2+.5,-1.86,0x5a3c26);solid(-5.5,-4,F2,F2+.6,-1.95,.15,{low:1});
  bx(f,1.7,2,.55,.7,F2+1,2.05,0x7a5232);for(const x of[.3,1.1])bx(f,.76,1.8,.02,x,F2+1,1.76,0x8c6240);solid(-.15,1.6,F2,F2+2,1.75,2.4);
  bx(f,1.1,.5,.55,-1.2,F2+.27,-1.6,0x7c3f22);bx(f,1.14,.08,.59,-1.2,F2+.55,-1.6,0x965130);bx(f,.12,.14,.02,-1.2,F2+.4,-1.31,0xcaa24c);solid(-1.8,-.6,F2,F2+.6,-1.9,-1.3);
  divan(2.38,.15,.9,2.8,F2,0x3f6151);solid(1.92,2.86,F2,F2+.5,-1.28,1.58,{low:1});bx(f,.16,.45,2.7,2.03,F2+.72,.15,0xc8a24e,0,0,-.12);// batı duvarına dayalı, kapının önü açık
  // zemin kat deposu
  for(const[x,z,c]of[[-5,3.7,0xc9b48c],[-4.3,3.8,0xd6c7a4],[-5,3,0xbda67b],[-3.6,3.9,0xcdbb95]]){sp(f,.32,.42,.28,x,.45,z,c);sp(f,.12,.1,.12,x,.9,z,c)}solid(-5.5,-3.2,0,1,2.6,4.4);
  for(let i=0;i<4;i++){cy(f,.17,.42,-5.2,.3,-.4+i*.5,[0xb5633a,0x6b8f7a,0xb5633a,0xa8553a][i]);cy(f,.11,.08,-5.2,.55,-.4+i*.5,0xe7e2d6)}solid(-5.5,-4.9,0,.7,-.7,1.4);
  for(let i=0;i<26;i++)cy(f,.075,.7,-4.9+(i%7)*.19-(i/7|0)*.02,.2+(i/7|0)*.15,-3.6,[0x7a5b3e,0x8b6a48][i%2],Math.PI/2,0,0);solid(-5.2,-3.5,0,.8,-4.1,-3.2);
  bx(f,1.6,.06,.7,4.6,.9,-1.4,0x8a6440);for(const a of[-.7,.7])bx(f,.08,.9,.6,4.6+a,.45,-1.4,0x6d4d30);solid(3.8,5.4,0,.95,-1.8,-1);
  const F=new THREE.Mesh(merge(f),new THREE.MeshLambertMaterial({vertexColors:true}));F.castShadow=F.receiveShadow=true;root.add(F);

  /* --- hareketli parçalar --- */
  const door=(id,x,y,z,w,col,ax='x',ang=-1.75)=>{const q=[];bx(q,w,2.06,.06,w/2,1.03,0,col);bx(q,w*.62,.75,.075,w/2,1.5,0,C(col).multiplyScalar(.8));bx(q,w*.62,.65,.075,w/2,.55,0,C(col).multiplyScalar(.8));sp(q,.035,.035,.06,w-.1,1,0,0xc9a24a);const o=mesh(q),g=new THREE.Group();g.add(o);g.position.set(x,y,z);if(ax=='z')g.rotation.y=-Math.PI/2;root.add(g);const c=ax=='x'?solid(x,x+w,y,y+2.1,z-.1,z+.1):solid(x-.1,x+.1,y,y+2.1,z,z+w);const d={o,c,open:false,a:0,ang,p:new V3(HX+x+(ax=='x'?w/2:0),HY+y+1.1,HZ+z+(ax=='z'?w/2:0))};house.doors[id]=d;return d};
  door('kapı',2.35,.08,3,1,0x5b3823,'x',1.75);door('oturma',.1,F1,-2,1,0xe8e2d2);door('mutfak',3.6,F1,-2,1,0xe8e2d2);door('balkon1',2.35,F1,3,.9,0xeeeae0);door('yatak',.1,F2,-2,1,0xe8e2d2);door('misafir',3.6,F2,-2,1,0xe8e2d2);door('balkon2',2.35,F2,3,.9,0xeeeae0);door('camasir',-5.2,F2,2.5,.9,0xeeeae0);
  // çanak anten
  const d=[];put(d,new THREE.SphereGeometry(.62,20,8,0,TAU,0,.95),0,0,0,0xd8dadb,Math.PI/2,0,0,1,.55,1);bx(d,.03,.03,.7,0,-.28,-.1,0x8b9094,.5);cy(d,.05,.12,0,-.08,-.42,0xeceff0,Math.PI/2);const dish=new THREE.Mesh(merge(d),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));dish.castShadow=true;const dg=grp(dish);dg.position.set(2.2,F3+1.0,3.6);dish.rotation.x=.75;root.add(dg);const po=[];cy(po,.035,1,2.2,F3+.55,3.72,0x7f8589);root.add(mesh(po));house.dish=dg;dg.rotation.y=2.4;
  const so=[];solar(so,-.9,F3+.1,2.9);cy(so,.05,1.2,-.9,F3+2.6,2.7,0x6f767a);const sm1=mesh(so);root.add(sm1);
  // çamaşırlar
  const cl=new THREE.Group();const tex=[0xf4f2ec,0xf4f2ec,0xece8de,0xb9473b,0xf4f2ec,0x40618c,0xf4f2ec,0xe6d7a8,0xf4f2ec];tex.forEach((c,i)=>{const g=new THREE.PlaneGeometry(.62,.95,4,5);g.translate(0,-.47,0);const o=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));o.position.set(-4.9+i*.7,F2+2.42,4.33);o.castShadow=true;o.base=g.attributes.position.array.slice();cl.add(o)});const ip=[];cy(ip,.008,6.6,-2,F2+2.44,4.33,0xdedede,0,0,Math.PI/2);root.add(cl,mesh(ip));house.wash=cl;
  const yb=new THREE.Mesh(new THREE.PlaneGeometry(.5,.7),new THREE.MeshLambertMaterial({color:0xe9b31f,side:THREE.DoubleSide}));yb.position.set(6.6,F1+.68,5.23);root.add(yb);
  // TV ekranı
  const tc=document.createElement('canvas');tc.width=256;tc.height=192;const tt=new THREE.CanvasTexture(tc);tt.colorSpace=THREE.SRGBColorSpace;const scr=new THREE.Mesh(new THREE.PlaneGeometry(.68,.5),new THREE.MeshBasicMaterial({map:tt}));scr.position.set(1.2,F1+.92,1.2);scr.rotation.y=-Math.PI/2;root.add(scr);house.tv={c:tc,t:tt,on:false,g:tc.getContext('2d',{willReadFrequently:true}),m:scr.material};
  // ateş, çaydanlık
  const fi=new THREE.Mesh(new THREE.PlaneGeometry(.26,.18),new THREE.MeshBasicMaterial({color:0xff7a1c}));fi.position.set(S[0],F1+.38,S[2]+.265);fi.visible=false;root.add(fi);house.fire=fi;
  const te=[];cy(te,.12,.14,0,.07,0,0xb9bfc3);cy(te,.085,.12,0,.2,0,0xb9bfc3);sp(te,.02,.02,.02,0,.28,0,0x1c1c1e);cy(te,.015,.13,.13,.22,0,0xb9bfc3,0,0,-.9);cy(te,.018,.16,.17,.12,0,0xb9bfc3,0,0,-.9);const tea=mesh(te);tea.position.set(S[0],F1+.85,S[2]);root.add(tea);house.tea=tea;
  const gs=[];for(const[a,b]of[[-.2,.1],[.18,.14],[.02,-.22]]){cy(gs,.05,.008,a,.0,b,0xf3f1ea);cy(gs,.026,.075,a,.045,b,0xa3341a)}const gl2=mesh(gs);gl2.position.set(-2.1,F1+.38,1.1);gl2.visible=false;root.add(gl2);house.glasses=gl2;
  const L1=new THREE.PointLight(0xffc27a,0,9,1.6),L2=new THREE.PointLight(0xffc27a,0,9,1.6);L1.position.set(-2,F1+2.3,1);L2.position.set(-1,F2+2.3,.2);root.add(L1,L2);house.l1=L1;house.l2=L2;
  const bu=[];for(const[x,yy,z]of[[-2,F1+2.5,1],[3.6,F1+2.5,.4],[-1.8,F2+2.5,.2],[3.6,F2+2.5,.6],[0,2.45,1]]){cy(bu,.01,.2,x,yy+.1,z,0x333333);sp(bu,.05,.06,.05,x,yy-.04,z,0xffffff)}const bm=new THREE.MeshBasicMaterial({color:0x777777});const bo=new THREE.Mesh(merge(bu),bm);root.add(bo);house.bulb=bm;
  oldHouse();yard();
}
function oldHouse(){// fotoğrafta solda görünen iki katlı eski ev
  const l=[],W=14.6,D=8.2,cx=-9.75,cz=-32.6,y=HY-.1,w=0xe8e4d8,t=0x4a3626;const X=v=>cx+v;
  bx(l,W,7.4,D,cx,y+2.2,cz,w);bx(l,W+.02,.18,D+.04,cx,y+2.85,cz,0x7a6650);bx(l,W+.02,.12,D+.04,cx,y+.9,cz,0x8a7862);bx(l,W+.02,.9,D+.03,cx,y+.0,cz,0x8b8478);
  const wi=(x,yy,ww,h)=>{bx(l,ww+.16,h+.16,.1,X(x),y+yy,cz+D/2+.03,t);bx(l,ww,h,.13,X(x),y+yy,cz+D/2+.03,0x1d2830);bx(l,.05,h,.16,X(x),y+yy,cz+D/2+.03,0xd9d2c0);bx(l,ww,.05,.16,X(x),y+yy+h*.18,cz+D/2+.03,0xd9d2c0)};
  for(const x of[-5.8,-3.9,3.7,5.6]){wi(x,4.35,.95,1.35);wi(x,1.75,.9,1.2)}
  bx(l,2.6,2.5,.3,X(0),y+4.3,cz+D/2+.05,0xddd7c8);wi(0,4.3,.9,1.9);bx(l,2.4,.1,1,X(0),y+3.05,cz+D/2+.5,t);for(let i=-5;i<=5;i++)bx(l,.04,.85,.04,X(i*.23),y+3.5,cz+D/2+.95,t);bx(l,2.4,.06,.06,X(0),y+3.93,cz+D/2+.95,t);
  bx(l,1.9,2.3,.14,X(0),y+1.25,cz+D/2+.03,0x3a4a4a);for(let i=0;i<5;i++)bx(l,.04,2.3,.17,X(-.76+i*.38),y+1.25,cz+D/2+.03,t);
  const r=0x8f999e;for(const s of[-1,1])bx(l,W+1,.1,D/2+.75,cx,y+6.75,cz+s*(D/4+.12),r,s*.30);bx(l,W+1,.1,.4,cx,y+7.42,cz,0x7d878c);for(const s of[-1,1])bx(l,.12,1.1,4,X(s*W/2),y+6.3,cz,w);
  const o=mesh(l,snowTop(new THREE.MeshLambertMaterial({vertexColors:true})));scene.add(o);boxCollider(cx,cz,W,D,0,HY,7.6);
}
function yard(){
  const l=[],g=(x,z)=>H(x,z);// çalı çit, bahçe kapısı, kümes, çeşme
  const fence=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.42);for(let i=0;i<=n;i++){const x=lerp(a[0],b[0],i/n),z=lerp(a[1],b[1],i/n),h=1.05+hash(i,a[0])*.5;cy(l,.022+hash(i,3)*.015,h,x,g(x,z)+h/2-.1,z,[0x6d5a45,0x7d6a52,0x5c4b3a][i%3],(hash(i,1)-.5)*.35,0,(hash(i,2)-.5)*.35)}
    for(const h of[.35,.8]){const m=Math.ceil(n/6);for(let i=0;i<m;i++){const p=[lerp(a[0],b[0],i/m),lerp(a[1],b[1],i/m)],q=[lerp(a[0],b[0],(i+1)/m),lerp(a[1],b[1],(i+1)/m)],L=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;bx(l,L+.2,.04,.04,x,g(x,z)+h+hash(i,h)*.1,z,0x6d5a45,0,-Math.atan2(q[1]-p[1],q[0]-p[0]),(hash(i,7)-.5)*.12)}}
    const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1]);solids.push({x0:x0-.06,x1:x1+.06,z0:z0-.06,z1:z1+.06,y0:HY-3,y1:HY+1.2,on:true,thin:1})};
  fence([-19,-21],[2.7,-21]);fence([6.5,-21],[15,-21]);fence([15,-21],[15,-42]);fence([-19,-21],[-19,-29]);fence([-1,-42],[15,-42]);
  for(const x of[2.9,6.3]){bx(l,.45,2.0,.45,x,g(x,-21)+.85,-21,0xa7a398);bx(l,.55,.12,.55,x,g(x,-21)+1.9,-21,0xb5b1a6);solids.push({x0:x-.25,x1:x+.25,z0:-21.25,z1:-20.75,y0:HY-3,y1:HY+2,on:true})}
  // kümes
  const kx=12.4,kz=-25.4,ky=g(kx,kz);bx(l,2.4,1.6,1.9,kx,ky+.75,kz,0x8a5a3a);bx(l,2.8,.08,2.4,kx,ky+1.68,kz,0x9c5a40,.12);bx(l,.5,.6,.06,kx-.5,ky+.35,kz+.96,0x1b1512);bx(l,.9,.5,.06,kx+.55,ky+1.0,kz+.96,0x3b3f41);solids.push({x0:kx-1.2,x1:kx+1.2,z0:kz-1,z1:kz+1,y0:ky,y1:ky+1.7,on:true});house.coop=[kx,ky,kz];
  // çeşme
  const cx=-6.2,cz=-22.6,yy=g(cx,cz);bx(l,1.5,1.7,.5,cx,yy+.8,cz,0xb3aa98);bx(l,1.7,.15,.62,cx,yy+1.7,cz,0xc4bba9);bx(l,1.5,.5,.8,cx,yy+.2,cz-.6,0xa39a88);bx(l,1.26,.04,.6,cx,yy+.44,cz-.62,0x4a6b74);cy(l,.025,.25,cx,yy+1,cz-.34,0xb58c3a,Math.PI/2);solids.push({x0:cx-.8,x1:cx+.8,z0:cz-1,z1:cz+.3,y0:yy,y1:yy+1.8,on:true});house.fount=[cx,yy,cz];
  // odun yığını, bank, tandır
  for(let i=0;i<40;i++)cy(l,.08,.9,-13.5+(i%10)*.18,g(-13,-27)+.1+(i/10|0)*.16,-27.3,[0x7a5b3e,0x9b7a55][i%2],Math.PI/2);bx(l,1.8,.08,.42,9.2,g(9.2,-26)+.48,-26.2,0x8a6440);for(const s of[-.7,.7])bx(l,.08,.5,.36,9.2+s,g(9.2,-26)+.22,-26.2,0x6d4d30);
  // tavuk yemliği, samanlık bırakma yeri işareti
  bx(l,1,.12,.3,10.4,g(10.4,-23.6)+.06,-23.6,0x7d6a52);
  // köy meydanı: çayhane masaları (caminin yanı)
  for(const[x,z]of[[-42.5,6.9],[-38.6,6.9]]){bx(l,.8,.05,.8,x,H(x,z)+.72,z,0xb9b09c);cy(l,.04,.72,x,H(x,z)+.36,z,0x4a4c4f);for(const[a,b]of[[-.8,0],[.8,0]]){bx(l,.36,.04,.36,x+a,H(x,z)+.42,z+b,0x9a6b42);for(const[p,q]of[[-.14,-.14],[.14,-.14],[.14,.14],[-.14,.14]])bx(l,.03,.42,.03,x+a+p,H(x,z)+.21,z+b+q,0x7a5434)}}
  scene.add(mesh(l));
  // kanatlı demir kapı
  house.gate=[];for(const s of[0,1]){const q=[],w=1.45,d=s?-1:1;for(const yy of[.15,.8,1.5])bx(q,w,.05,.04,d*w/2,yy,0,0x3a4247);for(let i=0;i<=8;i++)bx(q,.025,1.5,.025,d*w*i/8,.85,0,0x3a4247);bx(q,w,.6,.02,d*w/2,.45,0,0x4c5a60);const o=mesh(q);o.position.set(s?6.05:3.15,H(4.6,-21)-.02,-21);scene.add(o);house.gate.push(o)}
  const c={x0:3.1,x1:6.1,z0:-21.1,z1:-20.9,y0:HY-3,y1:HY+1.6,on:true,thin:1};solids.push(c);house.gc=c;house.gOpen=false;house.gA=0;
}
