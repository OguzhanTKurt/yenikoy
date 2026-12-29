// Kılıçkaya Barajı'ndaki motor ustası: dükkân, sohbet, araba modifiyesi.
// Modifiyeli arabaların listesi ayarlarda durur (opt.mod, araba numaraları); odada herkes kendi arabasınınkini bildirir.
'use strict';
const USTA={x:8015.6,z:2856.5,y:852,ad:'Nuri Usta',g:null,is:0};
// guc: beygir kaç katına çıkar, dis: vites oranları kaça bölünür (son hız), tut: lastik. Steyşının tarifi ayrı, en hızlısı o.
const MODF=O=>O.ad=='Steyşın'?{guc:9.6,dis:2.15,tut:1.85}:{guc:3,dis:1.42,tut:(O.mot.tut||1)*1.3};
const MODH=[[362,3.7],[273,5.2],[290,5.2],[341,4.4],[233,6.2],[205,9.1],[256,4.9]];// ölçülen son hız (km/sa) ve 0-100 (sn), araba sırasıyla
const modlu=tip=>Array.isArray(opt.mod)&&opt.mod.includes(tip),modBg=O=>Math.round(O.bg*MODF(O).guc/5)*5;
/* ---------- dükkânın yeri: baraj gölünün güneybatı kıyısındaki düzlük ---------- */
function ustaDuzle(){// harita yükseklikleri çözülür çözülmez, yollar kurulmadan önce
  for(const j of[443,444,445])for(const i of[480,481])HH[j*NX+i]=USTA.y;
  // düzlüğü kıyıya bağlayan dar geçit göl seviyesinin üstünde kalsın, üstündeki yol kesintisiz olsun
  const A=[8048.2,3057.6],B=[7817.2,3438.4],dx=B[0]-A[0],dz=B[1]-A[1];for(let j=440;j<470;j++)for(let i=465;i<490;i++){const x=X0+i*ST,z=Z0+j*ST,t=clamp(((x-A[0])*dx+(z-A[1])*dz)/(dx*dx+dz*dz),0,1);if(Math.hypot(x-A[0]-dx*t,z-A[1]-dz*t)<44)HH[j*NX+i]=Math.max(HH[j*NX+i],842.4)}
  const T=W.roads.find(r=>r[0]==4&&Math.abs(r[3]-78172)<9&&Math.abs(r[4]+34384)<9);if(T){T[0]=3;T[1]=3.6}// tarla yolu dükkâna kadar köy yolu olur
  W.roads.push([3,3.6,0,78172,-34384,2310,3808,181,320,-363,656,-144,820])}
function ustaKur(){
  const{x,z,y}=USTA,g=USTA.g=new THREE.Group(),l=[],DV=0xd9cdb4,DM=0x7b8a94,PS=0x8a4f34;g.position.set(x,y,z);
  bx(l,24,.06,25,0,.02,6,0x9c9a92);for(let i=-2;i<=2;i++)bx(l,.05,.065,25,i*4.6,.02,6,0x86847d);
  // duvarlar, direkler, oluklu çatı
  bx(l,16,4.2,.25,0,2.1,-8.9,DV);for(const s of[-1,1]){bx(l,.25,4.2,8,s*7.9,2.1,-5,DV);bx(l,.4,4.2,.4,s*7.8,2.1,-1.1,0xb9ad94)}bx(l,.35,3.8,.35,0,1.9,-1.1,0xb9ad94);bx(l,16,.5,.3,0,4.05,-1.1,0x1f4f7a);
  bx(l,17,.10,9.6,0,4.55,-4.7,DM,.045);for(let i=0;i<34;i++)bx(l,.10,.07,9.6,-8.25+i*.5,4.62,-4.7,0x6b7982,.045);
  for(const s of[-1,1])bx(l,7.2,.35,.5,s*3.95,3.72,-1.5,0x8d9499);// sarılı kepenkler
  // sol göz: iki sütunlu lift
  for(const s of[-1,1]){bx(l,.28,2.9,.34,-4+s*1.45,1.45,-5,0xb8322a);bx(l,.5,.05,.9,-4+s*1.45,.08,-5,0x8f2820);for(const q of[-1,1])bx(l,.12,.10,1.3,-4+s*.95,.22,-5+q*.75,0x30343a,0,s*q*.6)}bx(l,3.1,.16,.22,-4,2.92,-5,0xb8322a);
  // sağ göz: tezgâh, takım panosu, motor sehpası
  bx(l,5.6,.10,.8,4.4,.95,-8.3,0x7a5634);for(const a of[1.8,4.4,7])bx(l,.10,.9,.7,a,.45,-8.3,0x4c5157);bx(l,5.2,1.3,.05,4.4,2.05,-8.74,0x2d4a63);
  for(let i=0;i<13;i++){const h=.28+hash(i,3)*.5;bx(l,.05,h,.04,2.1+i*.38,2.55-h/2,-8.69,0xc4c9cd);bx(l,.12,.07,.05,2.1+i*.38,2.55-h,-8.69,0xc4c9cd)}
  bx(l,.34,.24,.3,2.4,1.12,-8.3,0x3e6b8a);bx(l,.22,.12,.5,2.4,1.28,-8.25,0x9aa1a6);bx(l,.6,.3,.35,5.8,1.15,-8.35,0xb8322a);for(let i=0;i<4;i++)cy(l,.05,.2,6.5+i*.13,1.1,-8.3,[0xd8b23a,0x3a6f4a,0x274b7a,0x9a9a9a][i]);
  motorY(l,3.4,.72,-5.2);for(const s of[-1,1]){bx(l,.07,.08,1.5,3.4+s*.42,.08,-5.2,0xd8a52b);bx(l,.07,.62,.07,3.4+s*.42,.38,-5.2,0xd8a52b)}
  // motor vinci
  bx(l,.10,2.2,.10,6.2,1.1,-6.2,0xd8a52b);bx(l,.10,.10,1.9,6.2,2.2,-5.4,0xd8a52b,-.12);for(const s of[-1,1])bx(l,.08,.08,1.8,6.2+s*.4,.08,-5.4,0xd8a52b);cy(l,.012,.7,6.2,1.95,-4.55,0x55595d);
  // lastikler, variller, dışarıda sıralı motorlar
  const las=(a,b,c,n)=>{for(let i=0;i<n;i++)put(l,new THREE.TorusGeometry(.23,.10,8,18),a+(i%2)*.03,b+.10+i*.20,c,0x1b1c1f,Math.PI/2)};las(-9.1,0,-2.2,5);las(-9.1,0,-3.0,4);las(-9.6,0,-1.4,2);las(-7.1,0,-8.2,5);las(-6.3,0,-8.3,3);
  for(const[a,c,r]of[[9,-2.4,0x274b7a],[9.65,-2.9,0xb8322a],[9.1,-3.2,0x3a6f4a]]){cy(l,.29,.88,a,.44,c,r);for(const h of[.22,.62])cy(l,.30,.03,a,h,c,r)}
  bx(l,2.6,.08,.7,9.6,.55,.6,0x7a5634);for(const s of[-1,1])bx(l,.1,.5,.6,9.6+s*1.1,.27,.6,0x5a3f28);motorY(l,9.0,.95,.6,.8);motorY(l,10.2,.95,.6,.7);
  // çay masası ve iki tabure
  cy(l,.36,.04,-10.2,.62,2.4,0xb8322a);cy(l,.03,.6,-10.2,.31,2.4,0x55595d);for(const[a,c]of[[-10.9,2.1],[-9.6,2.9]]){cy(l,.18,.05,a,.42,c,0x2f6d8a);cy(l,.03,.4,a,.2,c,0x55595d)}for(const s of[-.12,.12]){cy(l,.022,.06,-10.2+s,.67,2.4,0x9a2f16);cy(l,.045,.008,-10.2+s,.645,2.4,0xe9e2d0)}
  g.add(mesh(l));
  const T=label('NURİ USTA MOTOR','#fff','#8f2b24'),h=1.15,p=new THREE.Mesh(new THREE.PlaneGeometry(h*T.r,h),new THREE.MeshLambertMaterial({map:T.t}));p.position.set(0,5.15,-.65);g.add(p);const q=[];for(const s of[-1,1])bx(q,.08,1.5,.08,s*h*T.r*.36,4.9,-.75,0x55595d);bx(q,h*T.r+.06,h+.06,.04,0,5.15,-.69,0x6d1f1a);g.add(mesh(q));
  const a=yaziM('MODİFİYE · TURBO · YAZILIM',.42,'#fff');a.position.set(0,4.05,-.90);g.add(a);
  const I=USTA.isik=new THREE.PointLight(0xffe2a8,0,22,1.4);I.position.set(1,3.4,-3.5);g.add(I);
  scene.add(g);anim.push(()=>{const u=Math.hypot(cam.position.x-x,cam.position.z-z);g.visible=u<2600;I.intensity=u<200&&U.night.value>.3?26:0});
  // çarpışma: duvarlar, sütunlar, tezgâh
  const kutu=(a,b,w,d,h)=>{const o={x:x+a,z:z+b,c:1,s:0,w:w/2,d:d/2,y:y-.5,h:h+.5};for(let i=Math.floor((o.x-w/2-2)/40);i<=Math.floor((o.x+w/2+2)/40);i++)for(let j=Math.floor((o.z-d/2-2)/40);j<=Math.floor((o.z+d/2+2)/40);j++){const k=i*1000+j;if(!bGrid.has(k))bGrid.set(k,[]);bGrid.get(k).push(o)}};
  kutu(0,-8.9,16,.3,4.6);for(const s of[-1,1])kutu(s*7.9,-5,.3,8,4.6);kutu(0,-1.1,.35,.35,4.6);for(const s of[-1,1])kutu(-4+s*1.45,-5,.3,.4,3);kutu(4.4,-8.3,5.6,.8,1.05);kutu(3.4,-5.2,1.1,1.5,1.2);kutu(6.2,-5.6,.9,1.8,2.2);kutu(9.3,-2.8,1.3,1.5,.9);kutu(-9.2,-2.5,.8,2.2,1);kutu(9.6,.6,2.8,.9,1.1);kutu(-10.2,2.4,.7,.7,.65);
  noGrass.push([x-13,x+13,z-10,z+19]);
  const n=npc(USTA.ad,x+1.7,z+.6,Math.PI,{m:'veysel',dur:'bel'},()=>ustaSoz());
  for(const[a,b,c,t]of[[6940,4492,1,'NURİ USTA MOTOR 2,4 km'],[6500,4700,0,'NURİ USTA MOTOR 3 km']]){const L=roadside(a,b,c,2.8);sign(L[0],L[1],t,L[2]+Math.PI,{bg:'#8f2b24',h:.7})}
}
function motorY(l,x,y,z,k=1){// sehpadaki motor bloğu
  bx(l,.46*k,.42*k,.62*k,x,y,z,0x8b9197);bx(l,.36*k,.14*k,.60*k,x,y+.27*k,z,0xb8322a);for(let i=0;i<4;i++)put(l,gCyl,x+.30*k,y+.10*k,z-.22*k+i*.15*k,0xa8adb1,0,0,1.2,.035*k,.26*k,.035*k);cy(l,.13*k,.10*k,x+.44*k,y-.06*k,z+.12*k,0xc7ccd0,Math.PI/2);cy(l,.10*k,.06*k,x,y-.04*k,z+.35*k,0x2a2c30,Math.PI/2);bx(l,.34*k,.14*k,.5*k,x,y-.27*k,z,0x3a3d42)}
/* ---------- sohbet ---------- */
const ustaLaf=[
  ['Motorun sesinden derdini anlarım ben. İnsan yalan söyler, piston söylemez.','Kırk yıldır yağın içindeyim, hâlâ sabah kontağı ilk çevirişte heyecanlanırım.'],
  ['Barajın yapıldığı zaman iş makinelerine bakıyordum. İş bitti, herkes gitti, ben göle kaldım. Üç yanım su.','Akşamüstü su kızarır, demli bir çay koyarım. Ustalık dediğin biraz da beklemektir gardaş.'],
  ['1.0 litrelik motorla buraya kadar gelen oldu. Yanında inip iten iki kişi vardı, onlara da çay verdim.','Turbo hava ister, hava da burada bol. Kelkit Vadisi\'nin rüzgârı bedava.'],
  ['Hüseyin Emmi\'nin traktörüne de bakarım. O alete dokunulmaz, o hâliyle kalsın.','Tırı da getirme bana. Onun işi hız değil, sabır.']];
const ustaHiz=['Üç kat güç veriyorum her arabaya. Kupeyi de yaparım, araziyi de.','Ama sırrım steyşında. Kimse beklemez aile arabasından, o yüzden ona ayrı bir motor hazırladım.','Benden çıkan steyşını bu vadide kimse geçemez, kupe bile. Bagajı da yine geniş.'];
function ustaSoz(){const s=S.f.usta?[['Hoş geldin gardaş. Çay var, motor var, ne lazım?'],['Yine sen! Kaputu aç da bakalım.'],['Gel gel, ellerim yağlı, kusura bakma.']][Math.random()*3|0]:['Hoş geldin gardaş, ben Nuri. Kılıçkaya\'nın motor ustası derler.','Araban yorgun mu? Bırak bana, gücünü üçe katlarım. Para konuşmayız, bir çayını içerim.'];return[s,()=>{S.f.usta=1;save();ustaMenu()}]}
function ustaAraba(){// benim arabam dükkânın önünde mi
  const c=cars[0],yak=c=>Math.hypot(c.x-USTA.x,c.z-USTA.z-6)<34;if(!yak(c)){const b=cars.find(k=>k!=c&&yak(k));return{t:!b?'Arabanı göremedim. Dükkânın önüne çek, öyle konuşalım.':b.kind=='araba'?'Bu araba senin değil. Sahibi kendi getirsin, izinsiz kaput açmam.':b.kind=='traktor'?'Traktöre dokunmam, o hâliyle güzel. Arabanı getir.':b.kind=='tir'?'Tır benim dükkâna sığmaz. Arabanı getir.':'Bisiklete motor takmam, bacaklarına yazık olur. Arabanı getir.'}}
  return c.uz?{t:'Arabanın direksiyonunda '+c.uz.ad+' var. İnsin de bakalım.'}:{c}}
function ustaMenu(){
  const q=ustaAraba(),c=q.c,O=c&&ARB[c.tip],m=c&&modlu(c.tip),H=c&&MODH[c.tip],vir=v=>String(v).replace('.',',');
  menu(USTA.ad,[
    ...(!c?[{t:q.t}]:m?[{t:`${O.ad} modifiyeli: ${modBg(O)} bg, ${H[0]} km/sa.`},{l:'Eski hâline döndür',f:()=>ustaIs(false)}]
      :[{t:`${O.ad} şu an ${O.bg} bg, ${O.hiz} km/sa. Benden çıkınca ${modBg(O)} bg, ${H[0]} km/sa, 0-100 ${vir(H[1])} sn.`},{l:'Arabayı modifiye et',cls:'ana',f:()=>ustaIs(true)}]),
    {l:'Hangi araba en hızlı olur?',f:()=>talk(USTA.ad,ustaHiz,ustaMenu)},
    {l:'Biraz sohbet et',f:()=>talk(USTA.ad,ustaLaf[USTA.is++%ustaLaf.length],ustaMenu)},
    {l:'Eyvallah usta'}])}
function ustaIs(ac){// arabayı göze al, çalış, dükkânın önüne çıkar
  const c=cars[0];if(pl.car)leave(true);const el=opt.mod||[];
  for(let i=0;i<7;i++)snd.nz(.16,.10,2600,3,.55+i*.21);for(let i=0;i<4;i++)snd.tone(1500+i*90,.05,.05,'square',900,.7+i*.42);
  fade(()=>{opt.mod=ac?[...new Set([...el,c.tip])]:el.filter(t=>t!=c.tip);modKoy(c,ac);[c.x,c.z,c.yaw]=[USTA.x-4,USTA.z+6.5,Math.PI];c.v=c.st=c.kx=c.kz=c.kw=0;c.ts=ODA?saat():0;c.itB=T0;place(c,0);tp(USTA.x+.6,USTA.z+3.2,0);save();
    const O=ARB[c.tip];setTimeout(()=>{if(ac){motorSes();talk(USTA.ad,O.ad=='Steyşın'?[`Al bakalım: ${modBg(O)} beygir. Dışı aile arabası, içi canavar.`,'Bundan hızlısı yok bu vadide. Virajda gazdan ayağını çek, yolcun varsa haber ver.']:[`Al bakalım, ${O.bg} beygirdi, ${modBg(O)} oldu.`,'Lastikleri de değiştirdim, tutunur. Yine de virajda efendi ol.'])}else toast(O.ad+' eski hâline döndü.')},900)})}
function motorSes(){for(let i=0;i<3;i++){snd.tone(70+i*12,.5,.16,'sawtooth',210+i*60,i*.55);snd.nz(.3,.05,500,.7,i*.55+.2)}}
/* ---------- arabaya uygulama ---------- */
const modNokta=(c,z,r=.14)=>{let y=0;c.g.children[0].traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-z)<r&&Math.abs(p.getX(i))<.45&&p.getY(i)>y)y=p.getY(i)});return y};
function modKoy(c,ac){
  if(!c||c.kind!='araba'||!!c.mod==!!ac)return;const O=ARB[c.tip],M=O.mot;c.mod=!!ac;if(c.modG){c.g.remove(c.modG);c.modG.geometry.dispose();c.modG=null}
  if(!ac){c.mot=M;c.vmax=O.hiz/3.6;return}const F=MODF(O);c.mot={...M,t:M.t*F.guc,or:M.or.map(v=>v/F.dis),tut:F.tut,kes:M.kes*1.04};c.vmax=MODH[c.tip][0]/3.6;
  // arka kanat, kaput hava girişi, çift egzoz
  const l=[],R=(RENK[c.renk]||RENK[0])[1],LF=O.yuk||0,K=0x17181b,G=O.gen||1;
  if(O.dek){const z=O.ZB-.20,y=modNokta(c,z)||.95;bx(l,1.42*G,.035,.30,0,y+.24,z+.05,R,-.10);for(const s of[-1,1]){bx(l,.04,.24,.16,s*.52,y+.12,z+.04,K);bx(l,.03,.15,.34,s*.71*G,y+.25,z+.05,K)}}
  else{const z=O.RR[O.RR.length-1][1],y=modNokta(c,z-.12);bx(l,1.12*G,.04,.36,0,y+.035,z+.10,R,-.16);for(const s of[-1,1])bx(l,.03,.12,.36,s*.56*G,y+.02,z+.10,K)}
  {const z=O.ZN+.78,y=modNokta(c,z);bx(l,.44,.09,.40,0,y+.015,z,R,-.06);bx(l,.38,.055,.02,0,y+.022,z-.20,K)}
  for(const s of[-1,1])for(const q of[0,.11])put(l,gCyl24,s*(.44+q),.235+LF,O.ZB+.02,0xc9ced2,Math.PI/2,0,0,.047,.20,.047),put(l,gCyl24,s*(.44+q),.235+LF,O.ZB+.115,0x0c0d0f,Math.PI/2,0,0,.036,.02,.036);
  c.modG=mesh(l);c.g.add(c.modG)}
