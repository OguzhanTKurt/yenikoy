// Ses motoru: hayvan formantları, araç motorları, kornalar, doğa, dere, bağlama ve davul-zurna.
// Her ses AC.currentTime ile zamanlanır, setTimeout kullanılmaz.
'use strict';
let AC,mg,eng,amb;
const ARACSES=1/3;// bütün araç seslerinin ortak düzeyi: motor, yol, fren, egzoz, korna, çarpma

// Araç korna profilleri (ARB sırası 0..6 + trafik ve ağır araçlar)
const KORNA={
  0:{f:[370,466],w:[1,.48],p:[1150,2300],lp:3900,g:.36,sat:1,tr:9},// Steyşın
  1:{f:[440,554],w:[1,.90],p:[950,2100],lp:4000,g:.33,sat:0,tr:7},// Hatchback
  2:{f:[349,440],w:[1,.95],p:[720,1650],lp:4200,g:.38,sat:0,tr:6},// Sedan
  3:{f:[392,494],w:[1,.95],p:[1050,2450],lp:4500,g:.36,sat:0,tr:7,st:.005},// Spor kupe
  4:{f:[400,500],w:[1,.95],p:[1100,2300],lp:4700,g:.37,sat:0,tr:7},// Arazi aracı
  5:{f:[455,570],w:[1,.85],p:[1050,2200],lp:4100,g:.34,sat:0,tr:8},// 1.0 Hatchback
  6:{f:[415,523],w:[1,.95],p:[1000,2350],lp:4400,g:.35,sat:0,tr:6},// Hibrit
  7:{f:[505],w:[1],p:[1350,2800],lp:4600,g:.30,sat:1,tr:9},// Naked 250
  taksi:{f:[435,520],w:[1,.95],p:[850,1950],lp:4600,g:.36,sat:1,tr:7,st:.006},
  sari:{f:[435,520],w:[1,.95],p:[850,1950],lp:4600,g:.36,sat:1,tr:7,st:.006},
  kamyonet:{f:[392,470],w:[1,.95],p:[780,1750],lp:4200,g:.37,sat:1,tr:7,st:.006},
  traktor:{f:[315,630],w:[1,.28],p:[950,1850],lp:4400,g:.38,sat:2,tr:28,am:.13},
  minibus:{f:[330,415,165],w:[1,.92,.18],p:[780,1750],lp:4300,g:.40,sat:1,tr:7,hv:.03},
  kamyon:{f:[233,294,116.5],w:[1,.90,.16],p:[580,1400],lp:4100,g:.44,sat:1,h:1,st:.010,hv:.10},
  oto:{f:[196,247,294],w:[1,.90,.55],p:[520,1250],lp:4200,g:.44,sat:1,h:1,st:.012,hv:.11},
  tir:{f:[131,165,196,65.5],w:[1,.90,.80,.22],p:[380,950],lp:3800,g:.48,sat:2,h:1,st:.016,hv:.14},
};

// Motor profilleri: silindir, kesim süzgeci (rölanti/tam gaz), gövde tepe, satürasyon, vuruntu, kabin kazancı
const MPROF={
  0:{cyl:4,lp:[320,1380],pk:180,pkG:4,sat:1,kn:[2600,4,.035],gn:.38,ro:.024,wh:[360,920,.025]},// Steyşın
  1:{cyl:4,lp:[300,1320],pk:220,pkG:3,sat:0,kn:0,gn:.36,ro:.010},// Hatchback
  2:{cyl:4,lp:[240,920],pk:140,pkG:4,sat:0,kn:0,gn:.35,ro:.008,dp:[650,-4]},// Sedan
  3:{cyl:6,lp:[380,2100],pk:165,pkG:5,sat:1,kn:0,gn:.45,ro:.012,bur:1,inF:480},// Spor kupe
  4:{cyl:4,lp:[220,780],pk:110,pkG:5,sat:1,kn:[1100,4,.09],gn:.42,ro:.015,mud:1},// Arazi aracı
  5:{cyl:3,lp:[350,1650],pk:310,pkG:3,sat:0,kn:0,gn:.33,ro:.018,hp:85,sub:.667},// 1.0 Hatchback
  6:{cyl:4,lp:[240,900],pk:150,pkG:2.5,sat:0,kn:0,gn:.28,ro:.006,hib:1},// Hibrit
  7:{cyl:1,lp:[420,2300],pk:205,pkG:5,sat:2,kn:[1500,3.5,.05],gn:.40,ro:.022,hp:55,sub:1,inF:620,kes:10000},// Naked 250
  traktor:{cyl:3,lp:[150,340],pk:78,pkG:5,sat:2,kn:[980,4.5,.24],kn2:[1880,5,.14],gn:.46,ro:.028,wh:[220,560,.05]},
  tir:{cyl:6,lp:[175,520],pk:72,pkG:6,sat:1,kn:[840,4.2,.12],gn:.46,ro:.014,trb:[1150,3100,.045],jake:1},
  oto:{cyl:6,lp:[190,560],pk:88,pkG:4.5,sat:1,kn:[920,4,.10],gn:.40,ro:.012},
};

// İç durum: bağlam değişince snd.init tarafından tazelenir
const SES={
  ac:null,mix:null,arac:null,aracT:null,air:null,oda:null,sazB:null,zurB:null,
  bufW:null,bufP:null,bufB:null,bufC:null,
  wGlt:null,wP28:null,wEng:null,
  ws0:null,ws1:null,ws2:null,ws3:null,
  vx:[],foot:0,lastStep:-9,lastSu:-9,lastFire:-9,
  ot:null,dere:null,soba:null,fren:null,bis:null,rad:null,
  uzak:{},dereT:0,dereW:0,kusT:.9,cirT:.3,cirS:[0,0,0],kurT:1.8,bayT:7,horT:5,uzkT:12,
  prevV:0,prevVit:0,prevGas:0,patT:0,bisT:0,
  zur:null,
};

function _egri(k,asym=0){
  const a=new Float32Array(257);
  for(let i=0;i<257;i++){const x=i/128-1;a[i]=Math.tanh(k*(x+asym*x*x))}
  return a;
}
function _tamponYap(){
  const sr=AC.sampleRate,L=sr*3|0,xf=sr*.08|0;
  // Deterministik, tıklamasız döngü tamponları (beyaz, pembe, kahverengi, radyo çıtırtısı)
  let s=2463534242;const R=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)/4294967296)*2-1};
  const bW=AC.createBuffer(1,L,sr),dW=bW.getChannelData(0);
  const bP=AC.createBuffer(1,L,sr),dP=bP.getChannelData(0);
  const bB=AC.createBuffer(1,sr*4|0,sr),dB=bB.getChannelData(0);
  const bC=AC.createBuffer(1,L,sr),dC=bC.getChannelData(0);
  let p0=0,p1=0,p2=0,p3=0,p4=0,p5=0,p6=0,br=0,dc=0;
  for(let i=0;i<L;i++){
    const w=R();dW[i]=w*.88;
    p0=.99886*p0+w*.0555179;p1=.99332*p1+w*.0750759;p2=.969*p2+w*.153852;
    p3=.8665*p3+w*.3104856;p4=.55*p4+w*.5329522;p5=-.7616*p5-w*.016898;
    dP[i]=(p0+p1+p2+p3+p4+p5+p6+w*.5362)*.11;p6=w*.115926;
    // Elektrostatik çıtırtı darbeleri
    dC[i]=Math.abs(w)>.9945?(w>0?1:-1)*(.45+Math.abs(R())*.55):0;
  }
  const Lb=dB.length;
  for(let i=0;i<Lb;i++){br=br*.992+R()*.065;dc=dc*.998+br*.002;dB[i]=br-dc}
  const norm=(a,rms)=>{
    let e=0;for(let i=0;i<a.length;i++)e+=a[i]*a[i];
    const k=rms/Math.max(1e-5,Math.sqrt(e/a.length));
    for(let i=0;i<a.length;i++)a[i]=Math.max(-.92,Math.min(.92,a[i]*k));
    // Döngü ucu yumuşak geçişi (tıklamasız)
    for(let i=0;i<xf;i++){const u=i/xf;a[i]=a[i]*u+a[a.length-xf+i]*(1-u)}
  };
  norm(dP,.30);norm(dB,.30);
  for(let i=0;i<xf;i++){const u=i/xf;dW[i]=dW[i]*u+dW[L-xf+i]*(1-u)}
  SES.bufW=bW;SES.bufP=bP;SES.bufB=bB;SES.bufC=bC;
}
function _dalgaYap(){
  // Gırtlak darbesi (doğal harmonik düşüşlü), %28 darbe dalgası, motor ateşleme darbesi
  const N=32,r1=new Float32Array(N),i1=new Float32Array(N);
  const r2=new Float32Array(N),i2=new Float32Array(N);
  const r3=new Float32Array(N),i3=new Float32Array(N);
  for(let n=1;n<N;n++){
    i1[n]=1/Math.pow(n,1.25)*(n%2?1:.88);r1[n]=.22/Math.pow(n,1.45);
    i2[n]=(2/(n*Math.PI))*Math.sin(n*Math.PI*.28);
    const e=Math.exp(-n*.14);i3[n]=e*(1/Math.pow(n,.75));r3[n]=e*.45/n;
  }
  SES.wGlt=AC.createPeriodicWave(r1,i1);
  SES.wP28=AC.createPeriodicWave(r2,i2);
  SES.wEng=AC.createPeriodicWave(r3,i3);
}
const _clF=f=>Math.max(18,Math.min((AC?.sampleRate||44100)*.44,f));
const _at=(t=0)=>AC.currentTime+Math.max(0,t);
const _pan=p=>{if(AC.createStereoPanner){const n=AC.createStereoPanner();n.pan.value=Math.max(-1,Math.min(1,p||0));return n}return AC.createGain()};
function _sesIzni(bit,oncelik=0){
  const now=AC.currentTime,v=SES.vx;
  let w=0;for(let i=0;i<v.length;i++)if(v[i]>now)v[w++]=v[i];v.length=w;
  if(v.length>=(oncelik?28:24))return false;
  v.push(bit);return true;
}
function _duck(sn=.32,db=.66){
  if(!SES.mix||!AC)return;
  const g=SES.mix.gain,t=AC.currentTime;
  g.cancelScheduledValues(t);g.setTargetAtTime(db,t,.018);g.setTargetAtTime(1,t+sn,.14);
}
function _zarf(g,t0,atk,hold,dec,v){
  const a=Math.max(.002,atk),d=Math.max(.004,dec),h=Math.max(0,hold);
  g.setValueAtTime(0,t0);
  g.linearRampToValueAtTime(v,t0+a);
  if(h>0)g.setValueAtTime(v,t0+a+h);
  g.exponentialRampToValueAtTime(Math.max(.0003,v*.008),t0+a+h+d*.88);
  g.linearRampToValueAtTime(0,t0+a+h+d);
  return t0+a+h+d;
}
function _temiz(src,node){const e=src.onended;src.onended=()=>{e&&e();try{node.disconnect()}catch(x){}}}

// Ortak motor sesi üretici (en çok 3 motor aynı anda: oyuncu, otobüs, online)
function _motorKur(hedef){
  const o1=AC.createOscillator(),o2=AC.createOscillator(),o3=AC.createOscillator();
  o1.setPeriodicWave(SES.wEng);o2.type='triangle';o3.type='sine';
  const g1=AC.createGain(),g2=AC.createGain(),g3=AC.createGain();
  g1.gain.value=.58;g2.gain.value=.30;g3.gain.value=.28;
  const sh=AC.createWaveShaper();sh.curve=SES.ws0;
  const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=22;hp.Q.value=.7;
  const ef=AC.createBiquadFilter();ef.type='lowpass';ef.frequency.value=260;ef.Q.value=.9;
  const pk=AC.createBiquadFilter();pk.type='peaking';pk.frequency.value=160;pk.Q.value=1.6;pk.gain.value=4;
  const dp=AC.createBiquadFilter();dp.type='peaking';dp.frequency.value=650;dp.Q.value=1.2;dp.gain.value=0;
  const eg=AC.createGain();eg.gain.value=0;
  o1.connect(g1).connect(sh);o2.connect(g2).connect(sh);o3.connect(g3).connect(sh);
  sh.connect(hp).connect(ef).connect(pk).connect(dp).connect(eg);
  // Dizel vuruntu / supap tıkırtısı katmanı
  const kn=AC.createOscillator(),knF=AC.createBiquadFilter(),knF2=AC.createBiquadFilter(),knG=AC.createGain(),knG2=AC.createGain();
  kn.setPeriodicWave(SES.wP28);knF.type='bandpass';knF.frequency.value=980;knF.Q.value=4.2;
  knF2.type='bandpass';knF2.frequency.value=1880;knF2.Q.value=5;knG.gain.value=0;knG2.gain.value=0;
  kn.connect(knF).connect(knG);kn.connect(knF2).connect(knG2);
  // Emiş / yol / lastik gürültüsü
  const inS=AC.createBufferSource(),inF=AC.createBiquadFilter(),inG=AC.createGain();
  inS.buffer=SES.bufP;inS.loop=true;inF.type='bandpass';inF.frequency.value=420;inF.Q.value=1.3;inG.gain.value=0;
  inS.connect(inF).connect(inG);
  // Hibrit elektrik uğultusu / turbo ıslığı / şanzıman vınlaması
  const tu=AC.createOscillator(),tu2=AC.createOscillator(),tuG=AC.createGain(),tuG2=AC.createGain();
  tu.type='sine';tu2.type='triangle';tuG.gain.value=0;tuG2.gain.value=0;
  tu.connect(tuG);tu2.connect(tuG2);
  // Uzaklık süzgeci ve çıkış
  const distF=AC.createBiquadFilter();distF.type='lowpass';distF.frequency.value=12000;distF.Q.value=.5;
  const out=AC.createGain();out.gain.value=0;
  eg.connect(distF);knG.connect(distF);knG2.connect(distF);inG.connect(distF);tuG.connect(distF);tuG2.connect(distF);
  distF.connect(out).connect(hedef);
  o1.start();o2.start();o3.start();kn.start();inS.start();tu.start();tu2.start();
  return{o:o1,o2,o3,g1,g2,g3,sh,hp,ef,pk,dp,eg,kn,knF,knF2,knG,knG2,inS,inF,inG,tu,tu2,tuG,tuG2,distF,out,prof:null,mod:false,dPrev:null};
}

function _motorAyar(m,profKey,mod){
  const p=MPROF[profKey]||MPROF[2];
  if(m.prof===p&&m.mod===!!mod)return p;
  m.prof=p;m.mod=!!mod;
  m.sh.curve=mod||p.sat==2?SES.ws2:p.sat==1?SES.ws1:SES.ws0;
  m.hp.frequency.value=p.hp||22;
  m.pk.frequency.value=mod?115:p.pk;
  m.pk.gain.value=mod?6:p.pkG;
  m.dp.frequency.value=mod?560:p.dp?p.dp[0]:650;
  m.dp.gain.value=mod?4.5:p.dp?p.dp[1]:0;
  if(p.kn){m.knF.frequency.value=p.kn[0];m.knF.Q.value=p.kn[1]}
  if(p.kn2){m.knF2.frequency.value=p.kn2[0];m.knF2.Q.value=p.kn2[1]}
  return p;
}

function _motorSur(m,profKey,mod,rpm,V,yuk,ara,ev,fren,uz,dop,t){
  const T=AC.currentTime,p=_motorAyar(m,profKey,mod);
  if(uz<.003){m.out.gain.setTargetAtTime(0,T,.12);return}
  const kes=p.kes||(profKey=='tir'?2100:profKey=='traktor'?2200:profKey=='oto'?2300:5500);
  const rN=Math.max(0,Math.min(1.2,(rpm-650)/Math.max(1200,kes-650)));
  // Rölantide hafif düzensizlik
  const roA=(mod?.032:p.ro)*(1-Math.min(1,rN*2.4));
  const jit=1+(Math.sin(t*5.4)*.55+Math.sin(t*11.9)*.45)*roA;
  const fire=_clF((rpm/60)*(p.cyl/2)*jit*dop);
  const shiftDip=ara>0?.50:1,shiftCut=ara>0?.64:1;
  // Ana ateşleme ve harmonikler
  m.o.frequency.setTargetAtTime(fire,T,.045);
  m.o2.frequency.setTargetAtTime(_clF(fire*2),T,.045);
  m.o3.frequency.setTargetAtTime(_clF(fire*(p.sub||.5)),T,.045);
  const lpBase=mod?p.lp[0]*1.3:p.lp[0],lpHi=mod?Math.max(p.lp[1]*1.6,2700):p.lp[1];
  const cut=_clF((lpBase+(lpHi-lpBase)*Math.min(1,rN*.75+yuk*.40))*shiftCut);
  m.ef.frequency.setTargetAtTime(cut,T,.06);
  const combG=ev?0:(mod?p.gn*1.25:p.gn)*(.62+yuk*.45+rN*.28)*shiftDip;
  m.eg.gain.setTargetAtTime(combG,T,.055);
  // Dizel vuruntu / eski supap tıkırtısı
  m.kn.frequency.setTargetAtTime(fire,T,.045);
  const knA=ev||!p.kn?0:p.kn[2]*(.75+yuk*.65+rN*.35)*shiftDip;
  m.knG.gain.setTargetAtTime(knA,T,.06);
  m.knG2.gain.setTargetAtTime(ev||!p.kn2?0:p.kn2[2]*(.7+yuk*.6)*shiftDip,T,.06);
  // Emiş havası + arazi dişli lastik + tır retarder
  let inFreq=p.inF||340+rN*480+V*11,inGain=(ev?.015:.022+yuk*.09*Math.min(1,rN+.25))*shiftDip;
  if(p.mud&&V>2){inFreq=155+Math.min(280,V*9.5);inGain+=Math.min(.14,V*.0065)}
  if(p.jake&&fren&&V>3){inFreq=220+rN*120;inGain+=.20}
  m.inF.frequency.setTargetAtTime(_clF(inFreq*dop),T,.08);
  m.inG.gain.setTargetAtTime(inGain,T,.08);
  // Hibrit elektrik uğultusu / turbo / traktör dişli vınlaması
  let tuF=300,tuA=0,tu2A=0;
  if(p.hib&&(ev||fren&&V>2)){
    tuF=260+V*38;tuA=(ev?(.025+Math.min(.09,V*.007)):.085*Math.min(1,V/14));tu2A=tuA*.35;
  }else if(mod&&rN>.22&&!ara){
    tuF=1750+rN*3100;tuA=.028*(rN-.2)*(.5+yuk);
  }else if(p.trb&&rN>.15&&!ara){
    tuF=p.trb[0]+(p.trb[1]-p.trb[0])*rN;tuA=p.trb[2]*rN*(.4+yuk*.8);
  }else if(p.wh&&V>2){
    tuF=p.wh[0]+(p.wh[1]-p.wh[0])*Math.min(1,V/28);tuA=p.wh[2]*Math.min(1,V/10);
  }
  m.tu.frequency.setTargetAtTime(_clF(tuF*dop),T,.07);
  m.tu2.frequency.setTargetAtTime(_clF(tuF*2*dop),T,.07);
  m.tuG.gain.setTargetAtTime(tuA,T,.08);
  m.tuG2.gain.setTargetAtTime(tu2A,T,.08);
  // Mesafe süzgeci ve son kazanç
  m.distF.frequency.setTargetAtTime(_clF(11000*(.22+.78*Math.sqrt(uz))),T,.10);
  m.out.gain.setTargetAtTime(uz,T,.08);
}

// Ortak gırtlak + formant üreticisi (tüm hayvan seslerinin temeli)
function _vokal(o){
  const t0=_at(o.t||0),dur=o.dur||.4;
  if(!_sesIzni(t0+dur+.2,o.pri))return;
  const master=AC.createGain(),pan=_pan(o.pan||0);
  const atk=o.atk??.03,rel=o.rel??.12,hold=Math.max(0,dur-atk-rel);
  _zarf(master.gain,t0,atk,hold,rel,o.g||.5);
  // Kaynak osilatör (gırtlak dalgası)
  const osc=AC.createOscillator(),pre=AC.createGain();
  if(o.wave=='saw')osc.type='sawtooth';else osc.setPeriodicWave(SES.wGlt);
  const f0=o.f0;
  osc.frequency.setValueAtTime(_clF(f0[0][1]),t0);
  for(let i=1;i<f0.length;i++)osc.frequency.exponentialRampToValueAtTime(_clF(f0[i][1]),t0+Math.max(.004,f0[i][0]*dur));
  pre.gain.value=1;
  // İsteğe bağlı alt göğüs harmoniği
  let sub=null;
  if(o.sub){
    sub=AC.createOscillator();const sg=AC.createGain();sub.type='triangle';
    sub.frequency.setValueAtTime(_clF(f0[0][1]*.5),t0);
    for(let i=1;i<f0.length;i++)sub.frequency.exponentialRampToValueAtTime(_clF(f0[i][1]*.5),t0+Math.max(.004,f0[i][0]*dur));
    sg.gain.value=o.sub;sub.connect(sg).connect(pre);sub.start(t0);sub.stop(t0+dur+.05);
  }
  // Birincil titreme / vibrato + genlik dalgalanması (koyun/kuzu/inek/kangal)
  if(o.vib){
    const l=AC.createOscillator(),lf=AC.createGain();
    l.frequency.setValueAtTime(o.vib[0],t0);
    if(o.vib[3])l.frequency.linearRampToValueAtTime(o.vib[3],t0+dur);
    lf.gain.value=o.vib[1];l.connect(lf).connect(osc.frequency);
    if(o.vib[2]){const la=AC.createGain();la.gain.value=o.vib[2];l.connect(la).connect(pre.gain)}
    l.start(t0);l.stop(t0+dur+.05);
  }
  // İkincil boğaz hırıltısı (flutter/rasp)
  if(o.rasp){
    const l=AC.createOscillator(),la=AC.createGain();
    l.frequency.value=o.rasp[0];la.gain.value=o.rasp[1];
    l.connect(la).connect(pre.gain);
    if(o.rasp[2]){const lf=AC.createGain();lf.gain.value=o.rasp[2];l.connect(lf).connect(osc.frequency)}
    l.start(t0);l.stop(t0+dur+.05);
  }
  // Doygunluk (formantlardan ÖNCE harmonik zenginleştirme)
  let src=pre;
  osc.connect(pre);
  if(o.sat){const ws=AC.createWaveShaper();ws.curve=o.sat>1?SES.ws2:SES.ws0;pre.connect(ws);src=ws}
  // Nefes / hırıltı gürültüsü
  if(o.nz){
    const ns=AC.createBufferSource(),nf=AC.createBiquadFilter(),ng=AC.createGain();
    ns.buffer=SES.bufP;ns.loop=true;nf.type='bandpass';nf.frequency.value=_clF(o.nz[0]);nf.Q.value=o.nz[1]||1.3;
    ng.gain.value=o.nz[2];ns.connect(nf).connect(ng).connect(src);
    ns.start(t0,Math.random()*2);ns.stop(t0+dur+.06);
  }
  // Formant bankası (3-4 paralel kayan bant geçirgen süzgeç)
  const sum=AC.createGain();sum.gain.value=1;
  for(const fm of o.fm){
    const bf=AC.createBiquadFilter(),bg=AC.createGain();
    bf.type='bandpass';bf.Q.value=fm[3]||4.5;bg.gain.value=fm[4]||1;
    bf.frequency.setValueAtTime(_clF(fm[0]),t0);
    bf.frequency.exponentialRampToValueAtTime(_clF(fm[1]),t0+dur*(fm[5]??.35));
    bf.frequency.exponentialRampToValueAtTime(_clF(fm[2]),t0+dur);
    src.connect(bf).connect(bg).connect(sum);
  }
  // Üst yumuşatma süzgeci (uzak mesafede daha kapalı)
  let tail=sum;
  if(o.lp){const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=_clF(o.lp);lp.Q.value=.6;tail.connect(lp);tail=lp}
  tail.connect(master).connect(pan).connect(mg);
  if(o.air&&SES.air){const ag=AC.createGain();ag.gain.value=o.air;master.connect(ag).connect(SES.air)}
  osc.start(t0);osc.stop(t0+dur+.05);
  _temiz(osc,pan);
}

// Kısa gürültü darbesi yardımcı (tıklamasız)
function _darbe(buf,t0,atk,dec,v,f1,f2,q=1.2,ty='bandpass',hedef,sat){
  const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=buf;s.loop=true;b.type=ty;b.Q.value=q;
  b.frequency.setValueAtTime(_clF(f1),t0);
  if(f2&&f2!=f1)b.frequency.exponentialRampToValueAtTime(_clF(f2),t0+atk+dec);
  const bit=_zarf(g.gain,t0,atk,0,dec,v);
  if(sat){const ws=AC.createWaveShaper();ws.curve=sat>1?SES.ws3:SES.ws2;s.connect(b).connect(ws).connect(g).connect(hedef||mg)}
  else s.connect(b).connect(g).connect(hedef||mg);
  s.start(t0,Math.random()*2);s.stop(bit+.02);
  _temiz(s,g);return s;
}

// Kısa ton darbesi yardımcı (tıklamasız)
function _ton(f1,f2,t0,atk,dec,v,ty='sine',hedef,hold=0){
  const o=AC.createOscillator(),g=AC.createGain();
  o.type=ty;o.frequency.setValueAtTime(_clF(f1),t0);
  if(f2&&f2!=f1)o.frequency.exponentialRampToValueAtTime(_clF(f2),t0+atk+hold+dec);
  const bit=_zarf(g.gain,t0,atk,hold,dec,v);
  o.connect(g).connect(hedef||mg);
  o.start(t0);o.stop(bit+.02);
  _temiz(o,g);return o;
}

const snd={
  pl:{},
  init(){
    if(AC)return;
    try{AC=new(window.AudioContext||window.webkitAudioContext)}catch(e){return}
    // Ana hat: mg -> yumuşak sıkıştırıcı -> sınırlayıcı -> çıkış (tepe < 0,85)
    mg=AC.createGain();mg.gain.value=typeof opt=='object'?opt.ses:.7;
    const comp=AC.createDynamicsCompressor(),lim=AC.createDynamicsCompressor(),out=AC.createGain();
    comp.threshold.value=-10;comp.knee.value=12;comp.ratio.value=3.5;comp.attack.value=.004;comp.release.value=.10;
    lim.threshold.value=-2;lim.knee.value=1.5;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.05;
    out.gain.value=.88;
    mg.connect(comp).connect(lim).connect(out).connect(AC.destination);
    // Sürekli katmanlar için yumuşak ducking hattı (bildirim ve konuşma araç içinde duyulsun)
    const mix=AC.createGain();mix.gain.value=1;mix.connect(mg);SES.mix=mix;
    // Araç hatları: sürekli katmanlar ve kısa efektler
    SES.arac=AC.createGain();SES.arac.gain.value=ARACSES;SES.arac.connect(mix);SES.aracT=AC.createGain();SES.aracT.gain.value=ARACSES;SES.aracT.connect(mg);
    // Ortak tamponlar, eğriler ve dalgalar bir kez üretilir
    SES.ac=AC;SES.vx.length=0;SES.lastStep=SES.lastSu=SES.lastFire=-9;SES.uzak={};SES.zur=null;SES.rad=null;
    this.pl={};
    SES.ws0=_egri(2.1);SES.ws1=_egri(3.2);SES.ws2=_egri(4.6,.18);SES.ws3=_egri(6.2);
    _tamponYap();_dalgaYap();this.noise=SES.bufP;
    // Açık hava yansıma hattı (köy/ova yankısı, 3 kısa gecikme)
    const air=AC.createGain(),airLp=AC.createBiquadFilter();airLp.type='lowpass';airLp.frequency.value=1900;air.connect(airLp);
    for(const[dt,gv]of[[.042,.45],[.095,.28],[.165,.15]]){
      const dl=AC.createDelay(.25),dg=AC.createGain();dl.delayTime.value=dt;dg.gain.value=gv;
      airLp.connect(dl).connect(dg).connect(mg);
    }
    SES.air=air;
    // Küçük oda / dükkân yansıma hattı (saz, görev, tamirhane)
    const oda=AC.createGain(),odaLp=AC.createBiquadFilter();odaLp.type='lowpass';odaLp.frequency.value=2600;oda.connect(odaLp);
    for(const[dt,gv,fb]of[[.024,.38,.18],[.061,.26,.20]]){
      const dl=AC.createDelay(.15),dg=AC.createGain(),fbg=AC.createGain();
      dl.delayTime.value=dt;dg.gain.value=gv;fbg.gain.value=fb;
      odaLp.connect(dl);dl.connect(fbg).connect(dl);dl.connect(dg).connect(mg);
    }
    SES.oda=oda;
    // Bağlama dut tekne gövde hattı
    const sazB=AC.createGain(),sf1=AC.createBiquadFilter(),sf2=AC.createBiquadFilter(),sf3=AC.createBiquadFilter(),sf4=AC.createBiquadFilter();
    sf1.type='peaking';sf1.frequency.value=215;sf1.Q.value=2.6;sf1.gain.value=4.5;
    sf2.type='peaking';sf2.frequency.value=480;sf2.Q.value=3.0;sf2.gain.value=3.5;
    sf3.type='peaking';sf3.frequency.value=1080;sf3.Q.value=2.4;sf3.gain.value=2.0;
    sf4.type='highshelf';sf4.frequency.value=4300;sf4.gain.value=-6;
    sazB.connect(sf1).connect(sf2).connect(sf3).connect(sf4).connect(mix);
    const sazO=AC.createGain();sazO.gain.value=.16;sf4.connect(sazO).connect(oda);
    SES.sazB=sazB;
    // Zurna çift kamış formant hattı (3 paralel geniz rezonansı)
    const zurB=AC.createGain(),zWs=AC.createWaveShaper(),zSum=AC.createGain(),zHp=AC.createBiquadFilter(),zLp=AC.createBiquadFilter();
    zWs.curve=SES.ws0;zHp.type='highpass';zHp.frequency.value=340;zLp.type='lowpass';zLp.frequency.value=5200;
    zurB.connect(zWs);
    for(const[f,q,g]of[[1150,3.2,1.0],[2350,4.2,.80],[3650,4.8,.38]]){
      const bf=AC.createBiquadFilter(),bg=AC.createGain();bf.type='bandpass';bf.frequency.value=f;bf.Q.value=q;bg.gain.value=g;
      zWs.connect(bf).connect(bg).connect(zSum);
    }
    zSum.connect(zHp).connect(zLp).connect(mix);
    const zAir=AC.createGain();zAir.gain.value=.18;zLp.connect(zAir).connect(air);
    SES.zurB=zurB;
    // Sürekli ortam: rüzgâr (geniş, yavaş nefes alan; 0'dan başlar, tıklamasız) + kuru ot hışırtısı
    const w=AC.createBufferSource(),f=AC.createBiquadFilter(),wLp=AC.createBiquadFilter(),g=AC.createGain();
    w.buffer=SES.bufP;w.loop=true;f.type='bandpass';f.frequency.value=360;f.Q.value=.65;
    wLp.type='lowpass';wLp.frequency.value=650;g.gain.value=0;
    w.connect(f).connect(wLp).connect(g).connect(mix);w.start();
    amb={f,lp:wLp,g};
    const otS=AC.createBufferSource(),otF=AC.createBiquadFilter(),otG=AC.createGain();
    otS.buffer=SES.bufW;otS.loop=true;otF.type='bandpass';otF.frequency.value=3400;otF.Q.value=1.4;otG.gain.value=0;
    otS.connect(otF).connect(otG).connect(mix);otS.start();SES.ot={f:otF,g:otG};
    // Sürekli dere akış sesi
    const dr1=AC.createBufferSource(),drF1=AC.createBiquadFilter(),drG1=AC.createGain();
    const dr2=AC.createBufferSource(),drF2=AC.createBiquadFilter(),drLp=AC.createBiquadFilter(),drG2=AC.createGain(),drM=AC.createGain();
    dr1.buffer=SES.bufP;dr1.loop=true;drF1.type='bandpass';drF1.frequency.value=580;drF1.Q.value=.85;drG1.gain.value=.62;
    dr2.buffer=SES.bufW;dr2.loop=true;drF2.type='bandpass';drF2.frequency.value=2350;drF2.Q.value=.9;drLp.type='lowpass';drLp.frequency.value=5200;drG2.gain.value=.34;
    drM.gain.value=0;dr1.connect(drF1).connect(drG1).connect(drM);dr2.connect(drF2).connect(drLp).connect(drG2).connect(drM);
    drM.connect(mix);dr1.start();dr2.start();SES.dere={f1:drF1,f2:drF2,g:drM};
    // Sürekli soba alt uğultusu (evde soba yanarken)
    const sb1=AC.createBufferSource(),sbF=AC.createBiquadFilter(),sbG=AC.createGain();
    sb1.buffer=SES.bufB;sb1.loop=true;sbF.type='lowpass';sbF.frequency.value=190;sbF.Q.value=.8;sbG.gain.value=0;
    sb1.connect(sbF).connect(sbG).connect(mix);sb1.start();SES.soba={f:sbF,g:sbG};
    // Fren lastik/balata katmanı + bisiklet lastik/zincir katmanı
    const frS=AC.createBufferSource(),frF=AC.createBiquadFilter(),frG=AC.createGain();
    frS.buffer=SES.bufB;frS.loop=true;frF.type='lowpass';frF.frequency.value=180;frG.gain.value=0;
    frS.connect(frF).connect(frG).connect(SES.arac);frS.start();
    const bpS=AC.createBufferSource(),bpF=AC.createBiquadFilter(),bpG=AC.createGain();
    bpS.buffer=SES.bufW;bpS.loop=true;bpF.type='bandpass';bpF.frequency.value=1900;bpF.Q.value=5.5;bpG.gain.value=0;
    bpS.connect(bpF).connect(bpG).connect(SES.arac);bpS.start();
    SES.fren={f:frF,g:frG,bf:bpF,bg:bpG};
    const biS=AC.createBufferSource(),biF=AC.createBiquadFilter(),biG=AC.createGain();
    biS.buffer=SES.bufP;biS.loop=true;biF.type='bandpass';biF.frequency.value=480;biF.Q.value=1.2;biG.gain.value=0;
    biS.connect(biF).connect(biG).connect(SES.arac);biS.start();
    const znS=AC.createBufferSource(),znF=AC.createBiquadFilter(),znG=AC.createGain();
    znS.buffer=SES.bufW;znS.loop=true;znF.type='bandpass';znF.frequency.value=3200;znF.Q.value=4.5;znG.gain.value=0;
    znS.connect(znF).connect(znG).connect(SES.arac);znS.start();
    SES.bis={f:biF,g:biG,zf:znF,zg:znG};
    // Oyuncu aracı motoru
    eng=_motorKur(SES.arac);
  },

  tone(f,d=.15,v=.1,ty='sine',f2,t=0){
    if(!AC)return;const s=_at(t);if(!_sesIzni(s+d+.03))return;
    const o=AC.createOscillator(),g=AC.createGain();
    o.type=ty;o.frequency.setValueAtTime(_clF(f),s);
    if(f2)o.frequency.exponentialRampToValueAtTime(_clF(f2),s+Math.max(.005,d));
    const atk=Math.min(.012,d*.25);
    const bit=_zarf(g.gain,s,atk,0,Math.max(.005,d-atk),v);
    o.connect(g).connect(mg);o.start(s);o.stop(bit+.02);_temiz(o,g);
  },

  nz(d=.2,v=.1,f=1000,q=1,t=0,ty='bandpass'){
    if(!AC||!SES.bufP)return;const s=_at(t);if(!_sesIzni(s+d+.03))return;
    const atk=Math.min(.008,d*.2),dec=Math.max(.008,d-atk);
    _darbe(SES.bufP,s,atk,dec,v*2.2,f,f,q,ty);
  },

  // Bağlama teli: çift tel akort farkı, mızrap konum süzgeci, sönümlü Karplus-Strong, dut tekne
  pluck(f,t=0,v=.32,ust=1,sus=0){
    if(!AC)return;const s=_at(t);if(!_sesIzni(s+1.2))return;
    const key=Math.round(f*2);let b=this.pl[key];
    if(!b){
      const sr=AC.sampleRate,L=sr*1.65|0,N1=Math.max(8,Math.round(sr/f)),N2=Math.max(8,Math.round(sr/(f*1.0024)));
      b=this.pl[key]=AC.createBuffer(1,L,sr);const d=b.getChannelData(0);
      const a1=new Float32Array(N1),a2=new Float32Array(N2);
      const pick=Math.max(2,Math.round(N1*.18));
      let st=key*9301+49297;const R=()=>(st=(st*16807)%2147483647)/2147483647*2-1;
      for(let i=0;i<N1;i++)a1[i]=R()*.7+Math.sin(i/N1*Math.PI)*.3;
      // Mızrap konumu çentiği: metalik cızırtıyı giderir
      for(let i=N1-1;i>=pick;i--)a1[i]=a1[i]-a1[i-pick]*.45;
      for(let i=0;i<N2;i++)a2[i]=a1[i%N1]*.85+R()*.15;
      // Frekansa bağlı tel sönümü (tizler doğal yumuşar)
      const dc=Math.max(.990,Math.min(.9962,.9958-f/220000));
      let i1=0,i2=0,lp1=0,lp2=0;
      for(let i=0;i<L;i++){
        const n1=(i1+1)%N1,n2=(i2+1)%N2;
        const y1=(a1[i1]*.54+a1[n1]*.46)*dc;lp1=lp1*.18+y1*.82;a1[i1]=lp1;
        const y2=(a2[i2]*.54+a2[n2]*.46)*dc;lp2=lp2*.20+y2*.80;a2[i2]=lp2;
        const env=i<90?i/90:i>L-800?(L-i)/800:1;
        d[i]=(lp1*.68+lp2*.38)*env;
        i1=n1;i2=n2;
      }
    }
    const src=AC.createBufferSource(),g=AC.createGain(),flt=AC.createBiquadFilter();
    src.buffer=b;
    flt.type=ust?'lowpass':'highpass';flt.frequency.value=ust?3800:420;
    const gv=v*(ust?1:.74);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(gv,s+(sus?.014:.003));
    g.gain.setValueAtTime(gv,s+1.45);g.gain.linearRampToValueAtTime(0,s+1.62);
    src.connect(flt).connect(g).connect(SES.sazB||mg);
    src.start(s);src.stop(s+1.65);_temiz(src,g);
    // Tezene (mızrap) dokunuşu (süsleme/çarpma değilse)
    if(!sus)_darbe(SES.bufP,s,.001,.009,gv*.22,ust?2600:3600,ust?1800:2600,1.6,'bandpass',SES.sazB);
  },

  // Adım: topuk + parmak ucu iki ayrı vuruş; asfalt (1/true), toprak (0/false), çimen (2/'cim')
  step(s=0,t=0){
    if(!AC||!SES.bufP)return;const now=_at(t);
    if(t===0&&now-SES.lastStep>=0&&now-SES.lastStep<.14)return;
    if(t===0)SES.lastStep=now;
    if(!_sesIzni(now+.22))return;
    SES.foot^=1;
    const ft=SES.foot?1.06:.94,gv=(SES.foot?1:.88)*(.92+Math.random()*.16);
    const cim=s===2||s==='cim',asf=!cim&&(s===1||s===true||(Array.isArray(s)&&s[5]<3));
    const toe=now+.040+Math.random()*.014;
    if(asf){
      // Asfalt / sert zemin: tok topuk + sert kauçuk + ince asfalt pürüzü
      _ton(145*ft,72*ft,now,.002,.026,.22*gv,'triangle');
      _darbe(SES.bufP,now,.002,.025,.55*gv,1150*ft,850*ft,1.6);
      _darbe(SES.bufW,now,.002,.018,.22*gv,2900*ft,2200*ft,1.0,'highpass');
      _darbe(SES.bufP,toe,.006,.044,.38*gv,1400*ft,950*ft,1.1);
      _darbe(SES.bufW,toe+.01,.005,.030,.12*gv,3300*ft,2600*ft,1.4);
    }else if(cim){
      // Çimen: yumuşak toprak + taze ot hışırtısı
      _darbe(SES.bufB,now,.010,.055,.42*gv,180*ft,120*ft,.8,'lowpass');
      _darbe(SES.bufW,now+.008,.016,.095,.36*gv,2900*ft,4400*ft,1.2);
      _darbe(SES.bufW,toe,.012,.065,.22*gv,4200*ft,3100*ft,1.4);
    }else{
      // Toprak: yumuşak gövde + tanecikli kum/çakıl ezilmesi + arada ufak çakıl tıkı
      _darbe(SES.bufB,now,.011,.064,.48*gv,220*ft,140*ft,.85,'lowpass');
      _darbe(SES.bufW,now+.010,.012,.068,.38*gv,1850*ft,2900*ft,1.1);
      _darbe(SES.bufW,toe,.010,.072,.32*gv,2200*ft,1400*ft,1.2);
      if(Math.random()<.55)_darbe(SES.bufW,now+.025+Math.random()*.04,.002,.012,.22*gv,3800*ft,2900*ft,3.5);
    }
  },

  // Suda yürüme (k < 0.65) ve suya dalma (k >= 0.65)
  su(k=1,t=0){
    if(!AC||!SES.bufP)return;const now=_at(t);
    if(t===0&&k<.65&&now-SES.lastSu>=0&&now-SES.lastSu<.16)return;
    if(t===0)SES.lastSu=now;
    const dal=k>=.65;
    if(!_sesIzni(now+(dal?1.8:.45),dal?1:0))return;
    if(!dal){
      const s=.72+k*.55;
      // Suya giriş "şap" + boşluk
      _darbe(SES.bufP,now,.008,.085,.48*s,340,1200,2.1);
      _ton(180+Math.random()*30,86,now,.003,.042,.15*s,'sine');
      // Yelpaze su sıçraması
      _darbe(SES.bufW,now+.022,.022,.23,.38*s,1500,3400,1.2);
      // 4-6 küçük su damlası (Minnaert yukarı kayma)
      const nd=4+(Math.random()*3|0);
      for(let i=0;i<nd;i++){
        const dt=.045+Math.random()*.24,f=720+Math.random()*680;
        _ton(f,f*(1.9+Math.random()*.5),now+dt,.002,.020+Math.random()*.014,.055*s,'sine');
      }
      // Ayağı sudan çıkarma / sürükleme
      _darbe(SES.bufP,now+.14,.045,.16,.22*s,1050,1850,1.5);
    }else{
      const s=Math.min(1.25,.85+k*.22);
      // Faz 1: Gövde suya çarpma ve su çöküşü
      _ton(215+Math.random()*25,46,now,.004,.15,.46*s,'sine');
      _darbe(SES.bufP,now,.008,.18,.68*s,360,150,.9,'lowpass');
      // Faz 2: Geniş sıçrama perdesi ve ince serpinti
      _darbe(SES.bufP,now+.018,.032,.92,.72*s,380,1450,1.0);
      _darbe(SES.bufW,now+.040,.048,1.05,.34*s,2200,5200,.9,'highpass');
      // Faz 3: Geri düşen serpinti ve sualtı hava kabarcıkları
      const nb=14+(Math.random()*5|0);
      for(let i=0;i<nb;i++){
        const dt=.18+Math.pow(Math.random(),1.2)*1.42,f=280+Math.random()*520;
        _ton(f,f*(1.95+Math.random()*.6),now+dt,.003,.026+Math.random()*.034,(.05+Math.random()*.07)*s,'sine');
      }
    }
  },

  // Ahşap kapı: metal mandal -> hafif stick-slip menteşe -> ahşap kasa kapanma darbesi
  door(t=0){
    if(!AC||!SES.bufW)return;const now=_at(t);
    if(!_sesIzni(now+1.0,1))return;
    const p=.92+Math.random()*.16;
    // Faz 1: Metal kulp ve mandal tıklaması (0 ms ve 45 ms)
    for(const[dt,g]of[[0,.34],[.046,.24]]){
      _darbe(SES.bufW,now+dt,.001,.018,g,2000*p,1800*p,9);
      _darbe(SES.bufW,now+dt,.001,.015,g*.8,3600*p,3200*p,11);
    }
    // Faz 2: Doğal hafif menteşe gıcırtısı (kısa, yüksek rezonanslı, asla kurbağa gibi değil)
    const cg=AC.createGain(),co=AC.createOscillator(),cf1=AC.createBiquadFilter(),cf2=AC.createBiquadFilter();
    co.setPeriodicWave(SES.wP28);
    const ct=now+.095,cd=.34+Math.random()*.14;
    co.frequency.setValueAtTime(58*p,ct);
    co.frequency.linearRampToValueAtTime(92*p,ct+cd*.45);
    co.frequency.linearRampToValueAtTime(44*p,ct+cd);
    cf1.type='bandpass';cf1.frequency.value=1220*p;cf1.Q.value=16;
    cf2.type='bandpass';cf2.frequency.value=2480*p;cf2.Q.value=18;
    _zarf(cg.gain,ct,.04,cd*.4,cd*.55,.11);
    co.connect(cf1).connect(cg);co.connect(cf2).connect(cg);cg.connect(mg);
    co.start(ct);co.stop(ct+cd+.03);_temiz(co,cg);
    _darbe(SES.bufP,ct,.04,cd,.08,1600*p,1200*p,2);
    // Faz 3: Ahşap kasa tok kapanma + kilit oturması
    const kt=now+.50+Math.random()*.08;
    _ton(112*p,46*p,kt,.003,.055,.46,'triangle');
    _darbe(SES.bufP,kt,.004,.115,.68,230*p,120*p,.9,'lowpass');
    _darbe(SES.bufP,kt,.003,.048,.42,500*p,360*p,2.8);
    _darbe(SES.bufW,kt+.024,.001,.018,.26,2850*p,2400*p,9);
  },

  // Odun yarma: balta darbesi + metal tıkı + lifli odun çatlaması + kütüklerin düşmesi
  odun(t=0){
    if(!AC||!SES.bufW)return;const now=_at(t);
    if(!_sesIzni(now+.65,1))return;
    const p=.90+Math.random()*.20;
    // 1: Kütük gövdesi saplanma
    _ton(155*p,52*p,now,.002,.048,.48,'triangle');
    _darbe(SES.bufP,now,.002,.068,.72,220*p,130*p,1.6);
    // 2: Keskin balta girişi + zayıf çelik çınlaması
    _darbe(SES.bufW,now,.001,.020,.50,2400*p,1700*p,1.4);
    _ton(2450*p,2420*p,now,.001,.028,.05,'sine');
    _ton(3820*p,3780*p,now,.001,.022,.035,'sine');
    // 3: Kuru lifli odun yarılma çatlaması ("ÇAAAT!")
    const nc=3+(Math.random()*2|0);
    for(let i=0;i<nc;i++){
      const dt=.016+i*.016+Math.random()*.012;
      _darbe(SES.bufW,now+dt,.001,.016+Math.random()*.012,.68*(1-i*.15),(1700+Math.random()*2200)*p,1100*p,2.6,'bandpass',mg,1);
    }
    // 4: Yarılan iki kütüğün düşüp tınlaması
    const pan1=_pan(-.28),pan2=_pan(.32);pan1.connect(mg);pan2.connect(mg);
    const d1=now+.17+Math.random()*.05,d2=now+.29+Math.random()*.07;
    const s1=_darbe(SES.bufP,d1,.003,.048,.44,480*p,380*p,7,'bandpass',pan1);
    _darbe(SES.bufP,d1,.002,.036,.32,960*p,820*p,8,'bandpass',pan1);
    const s2=_darbe(SES.bufP,d2,.003,.044,.34,430*p,350*p,7,'bandpass',pan2);
    _darbe(SES.bufP,d2,.002,.032,.24,890*p,760*p,8,'bandpass',pan2);
    _temiz(s1,pan1);_temiz(s2,pan2);
  },

  // Soba ateşi: sıcak alev uğultusu + baca çekişi + ince çıtırtılar + derin köz patlaması
  fire(t=0){
    if(!AC||!SES.bufB)return;const now=_at(t);
    if(t===0&&now-SES.lastFire>=0&&now-SES.lastFire<.09)return;
    if(t===0)SES.lastFire=now;
    if(!_sesIzni(now+1.1))return;
    // Sıcak alev tabanı + soba gövdesi sıcaklığı
    _darbe(SES.bufB,now,.11,.85,.42,185+Math.random()*55,145,.8,'lowpass');
    _darbe(SES.bufP,now+.02,.10,.70,.16,480+Math.random()*220,380,1.0);
    // 3-5 ince reçine çıtırtısı
    const nc=3+(Math.random()*3|0);
    for(let i=0;i<nc;i++){
      const dt=Math.random()*.72;
      _darbe(SES.bufW,now+dt,.001,.005+Math.random()*.006,.16+Math.random()*.28,3600+Math.random()*3400,2800,3.2);
    }
    // Derin köz patlaması
    _darbe(SES.bufW,now+.08+Math.random()*.35,.002,.018,.34,850+Math.random()*600,520,2.8);
  },

  // Köy çeşmesi / musluk: sürekli akan su gövdesi + taş yalak rezonansı + ince damlacıklar
  water(t=0){
    if(!AC||!SES.bufP)return;const now=_at(t);
    if(!_sesIzni(now+1.95,1))return;
    const dur=1.82;
    // Sürekli akış gövdesi (yavaş nefes dalgalı)
    const s1=AC.createBufferSource(),f1=AC.createBiquadFilter(),g1=AC.createGain();
    const lfo=AC.createOscillator(),lg=AC.createGain();
    s1.buffer=SES.bufP;s1.loop=true;f1.type='bandpass';f1.frequency.value=740;f1.Q.value=.95;
    _zarf(g1.gain,now,.045,dur-.22,.175,.48);
    lfo.frequency.value=1.2;lg.gain.value=.07;lfo.connect(lg).connect(g1.gain);
    s1.connect(f1).connect(g1).connect(mg);
    s1.start(now,Math.random()*2);s1.stop(now+dur+.03);lfo.start(now);lfo.stop(now+dur+.03);_temiz(s1,g1);
    // Şırıltı parlaklığı + taş yalak su yüzeyi rezonansı
    _darbe(SES.bufW,now,.05,dur-.05,.24,2600,2300,.85);
    _darbe(SES.bufP,now,.05,dur-.05,.38,310,290,2.4);
    // Akışın içinde eriyen hafif şırıltı damlacıkları (baskın "blup" değil)
    for(let i=0;i<15;i++){
      const dt=.05+i*.11+Math.random()*.06,f=680+Math.random()*780;
      _ton(f,f*(1.85+Math.random()*.45),now+dt,.003,.020+Math.random()*.014,.035+Math.random()*.03,'sine');
    }
  },

  // Kangal havlaması: kalın göğüsten, 2-3'lü asimetrik, "h-AA-uv" açılıp kapanan ağız
  bark(t=0,uz=1){
    if(!AC)return;
    const n=Math.random()<.48?3:2;
    const arr=n==3?[0,.33+Math.random()*.07,.78+Math.random()*.12]:[0,.36+Math.random()*.09];
    for(let i=0;i<arr.length;i++){
      const p=.93+Math.random()*.14,d=(.23+Math.random()*.07)*(i==arr.length-1?1.08:1);
      const g=(.68+Math.random()*.10)*uz*(i==1?.92:1);
      _vokal({
        t:t+arr[i],dur:d,atk:.014,rel:d*.56,g,pri:1,
        f0:[[0,122*p],[.15,196*p],[.42,175*p],[1,96*p]],
        sub:.42,sat:1,rasp:[29+Math.random()*8,.28,15],
        nz:[1050*p,1.2,.24],
        fm:[[360*p,540*p,350*p,4.2,1.15,.28],[980*p,1280*p,920*p,5.0,.75,.32],[2150*p,2600*p,1950*p,5.5,.35,.30]],
        lp:uz<.4?1900:3800,air:.16,pan:(Math.random()-.5)*.25,
      });
      // Havlama başı kısa göğüs nefesi "h-"
      _darbe(SES.bufP,_at(t+arr[i]),.004,.028,.34*uz,900*p,1400*p,1.2);
    }
  },

  // Koyun (k≈1) ve kuzu (k>1.25): 6-9 Hz titrek "mee", formant e, burundan açılan
  mee(k=1,t=0,uz=1){
    if(!AC)return;
    const kuzu=k>1.22,p=.93+Math.random()*.14;
    if(!kuzu){
      const d=.88+Math.random()*.34,f=178*p;
      _vokal({
        t,dur:d,atk:.055,rel:.22,g:.56*uz,pri:1,
        f0:[[0,f*.95],[.22,f*1.12],[.68,f*1.04],[1,f*.84]],
        vib:[7.6+Math.random()*1.4,11,.36,6.4],
        rasp:[23+Math.random()*5,.14,0],
        sat:1,nz:[2200,1.6,.07],
        fm:[[300*p,650*p,590*p,4.8,1.05,.12],[1050*p,1700*p,1520*p,5.8,.85,.14],[2400*p,2880*p,2600*p,6.5,.36,.16]],
        lp:uz<.4?2200:3700,air:.12,pan:(Math.random()-.5)*.3,
      });
    }else{
      const d=.58+Math.random()*.24,f=355*p;
      _vokal({
        t,dur:d,atk:.042,rel:.17,g:.42*uz,pri:1,
        f0:[[0,f*.96],[.25,f*1.13],[.65,f*1.06],[1,f*.86]],
        vib:[8.6+Math.random()*1.6,14,.34,7.0],
        rasp:[28+Math.random()*6,.11,0],
        sat:1,nz:[2600,1.8,.06],
        fm:[[440*p,800*p,720*p,4.5,1.0,.12],[1450*p,2080*p,1860*p,5.5,.78,.14],[2900*p,3400*p,3100*p,6.0,.24,.16]],
        lp:uz<.4?2400:3900,air:.10,pan:(Math.random()-.5)*.3,
      });
    }
  },

  // İnek: 1,6-2,1 sn, burundan "mmm" açılan derin "möö-ooo"
  moo(t=0,uz=1){
    if(!AC)return;
    const p=.92+Math.random()*.16,d=1.65+Math.random()*.35,f=108*p;
    _vokal({
      t,dur:d,atk:.15,rel:.34,g:.62*uz,pri:1,
      f0:[[0,f*.92],[.22,f*1.16],[.62,f*1.08],[1,f*.78]],
      vib:[4.6+Math.random()*1.2,3.2,.08,3.8],
      rasp:[24,.10,0],sat:1,nz:[650,1.2,.06],
      fm:[[250*p,540*p,330*p,4.2,1.10,.22],[820*p,1150*p,780*p,5.2,.72,.26],[1950*p,2300*p,1850*p,6.0,.22,.28]],
      lp:uz<.4?1400:1950,air:.14,pan:(Math.random()-.5)*.25,
    });
  },

  // Tavuk: kısa kısa gıdaklama ritmi, sonuncusu yükselen "gıt-gıt-gıt-gıdaaaak!"
  cluck(t=0,uz=1){
    if(!AC)return;
    const p=.90+Math.random()*.20,n=Math.random()<.55?3:2;
    let dt=0;
    for(let i=0;i<n;i++){
      const d=.062+Math.random()*.018,fp=p*(.96+i*.04);
      _darbe(SES.bufW,_at(t+dt),.001,.010,.28*uz,1450*fp,1100*fp,2);
      _vokal({
        t:t+dt,dur:d,atk:.008,rel:.024,g:.48*uz,pri:1,
        f0:[[0,285*fp],[.45,445*fp],[1,300*fp]],
        rasp:[44,.22,12],sat:1,
        fm:[[760*fp,920*fp,740*fp,5.0,.88,.4],[1680*fp,2100*fp,1620*fp,6.5,1.0,.42],[3050*fp,3550*fp,2950*fp,6.0,.30,.4]],
        lp:3900,pan:(Math.random()-.5)*.3,
      });
      dt+=.135+Math.random()*.03;
    }
    // Son vurgulu yükselen hece ("gıdaaak!")
    const ld=.21+Math.random()*.06;
    _darbe(SES.bufW,_at(t+dt),.001,.012,.34*uz,1550*p,1200*p,2);
    _vokal({
      t:t+dt,dur:ld,atk:.012,rel:.065,g:.56*uz,pri:1,
      f0:[[0,320*p],[.42,575*p],[.75,490*p],[1,305*p]],
      rasp:[40,.24,14],sat:1,
      fm:[[780*p,960*p,750*p,5.0,.90,.38],[1720*p,2220*p,1680*p,6.5,1.05,.40],[3100*p,3650*p,3000*p,6.0,.32,.40]],
      lp:4100,air:.08,pan:(Math.random()-.5)*.3,
    });
  },

  // Horoz ötüşü: "üü-ü-rü-üüüüü!" (sabah 5-7 arası köyde uzaktan da çalar)
  horoz(t=0,uz=1){
    if(!AC)return;
    const p=.93+Math.random()*.14,uzLp=uz<.45?2200:4600;
    const hec=[[0,.15,540,690,.75],[.18,.11,640,800,.82],[.32,.13,720,900,.90]];
    for(const[dt,d,a,b,gv]of hec){
      _vokal({
        t:t+dt,dur:d,atk:.018,rel:.035,g:.50*gv*uz,pri:1,
        f0:[[0,a*p],[.65,b*p],[1,b*.92*p]],rasp:[36,.16,10],sat:1,
        fm:[[920*p,1050*p,900*p,4.2,.95,.4],[1900*p,2150*p,1850*p,5.5,1.0,.45],[3300*p,3600*p,3150*p,5.5,.36,.45]],
        lp:uzLp,air:.20,
      });
    }
    // Uzun tiz final ("üüüüüü!")
    _vokal({
      t:t+.48,dur:1.05,atk:.028,rel:.24,g:.58*uz,pri:1,
      f0:[[0,880*p],[.16,990*p],[.66,890*p],[1,520*p]],
      vib:[6.5,16,.10,5.2],rasp:[34,.18,10],sat:1,nz:[2400,1.6,.07],
      fm:[[940*p,1120*p,780*p,4.2,.95,.25],[1950*p,2280*p,1650*p,5.5,1.05,.25],[3350*p,3700*p,2800*p,5.5,.35,.25]],
      lp:uzLp,air:.24,pan:(Math.random()-.5)*.4,
    });
  },

  // Otobüs pnömatik kapısı: valf tıslaması -> piston/ray -> çift kanat kauçuk kapanma + son fıs
  oto(t=0){
    if(!AC||!SES.bufW)return;const now=_at(t),mg=SES.aracT;
    if(!_sesIzni(now+1.7,1))return;
    const p=.92+Math.random()*.16;
    // 1: Valf açılışı "PŞT!"
    _darbe(SES.bufW,now,.008,.21,.46,3200*p,1750*p,1.7,'bandpass',mg);
    // 2: Piston hava akışı + mekanik katlanır ray sesi
    _darbe(SES.bufP,now+.11,.045,1.05,.44,1600*p,820*p,1.4,'bandpass',mg);
    const rs=AC.createBufferSource(),rf=AC.createBiquadFilter(),rg=AC.createGain(),rl=AC.createOscillator(),rlg=AC.createGain();
    rs.buffer=SES.bufP;rs.loop=true;rf.type='bandpass';rf.frequency.value=540*p;rf.Q.value=3.8;
    _zarf(rg.gain,now+.14,.05,.82,.18,.24);
    rl.frequency.value=15;rlg.gain.value=.09;rl.connect(rlg).connect(rg.gain);
    rs.connect(rf).connect(rg).connect(mg);
    rs.start(now+.14,Math.random()*2);rs.stop(now+1.22);rl.start(now+.14);rl.stop(now+1.22);_temiz(rs,rg);
    // 3: Çift kanat kauçuk-metal kapanma + son tahliye + kilit tıkı
    const k1=now+1.12,k2=k1+.058;
    _ton(96*p,42*p,k1,.003,.11,.46,'triangle',mg);_darbe(SES.bufP,k1,.003,.09,.52,320*p,180*p,1.4,'bandpass',mg);
    _ton(90*p,40*p,k2,.003,.10,.38,'triangle',mg);_darbe(SES.bufP,k2,.003,.08,.44,300*p,170*p,1.4,'bandpass',mg);
    _darbe(SES.bufW,k2+.03,.010,.28,.26,2400*p,1100*p,1.5,'bandpass',mg);
    _darbe(SES.bufW,k2+.045,.001,.018,.20,2300*p,1900*p,8,'bandpass',mg);
  },

  // Tır hava freni tahliyesi: 0,75-1,0 sn basınçlı "PŞŞŞŞT!"
  havaFreni(ses=1,t=0){
    if(!AC||!SES.bufW||ses<.01)return;const now=_at(t);ses*=ARACSES;
    if(!_sesIzni(now+1.15,1))return;
    const p=.90+Math.random()*.20,dur=.72+Math.random()*.22;
    // Valf açılma patlaması ("P!")
    _darbe(SES.bufW,now,.002,.032,.52*ses,980*p,620*p,2.2);
    _ton(175*p,68*p,now,.002,.028,.24*ses,'sine');
    // Yüksek basınçlı fışkırma (basınç düştükçe süzgeç kalınlaşır)
    const s1=AC.createBufferSource(),f1=AC.createBiquadFilter(),g1=AC.createGain();
    s1.buffer=SES.bufW;s1.loop=true;f1.type='bandpass';f1.Q.value=1.35;
    f1.frequency.setValueAtTime(_clF(4200*p),now+.01);
    f1.frequency.exponentialRampToValueAtTime(_clF(1350*p),now+dur);
    _zarf(g1.gain,now+.008,.012,.12,dur-.14,.62*ses);
    // Tahliye sonu hafif valf titremesi
    const vl=AC.createOscillator(),vg=AC.createGain();
    vl.frequency.value=22;vg.gain.setValueAtTime(0,now);vg.gain.linearRampToValueAtTime(.07*ses,now+dur*.7);
    vl.connect(vg).connect(g1.gain);vl.start(now);vl.stop(now+dur+.05);
    s1.connect(f1).connect(g1).connect(mg);
    s1.start(now+.008,Math.random()*2);s1.stop(now+dur+.05);_temiz(s1,g1);
    // Pnömatik boru gövdesi + kapanma tıkı
    _darbe(SES.bufP,now+.01,.012,dur*.9,.44*ses,1150*p,460*p,2.1);
    _darbe(SES.bufW,now+dur*.88,.001,.016,.14*ses,1700*p,1400*p,5);
  },

  // Tır geri vites piezo alarmı
  geriVites(ses=1,t=0){
    if(!AC||ses<.01)return;const now=_at(t);ses*=ARACSES;
    if(!_sesIzni(now+.46))return;
    const o=AC.createOscillator(),p1=AC.createBiquadFilter(),p2=AC.createBiquadFilter(),hp=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),g=AC.createGain();
    o.setPeriodicWave(SES.wP28);o.frequency.value=1180;
    p1.type='peaking';p1.frequency.value=1200;p1.Q.value=3;p1.gain.value=4;
    p2.type='peaking';p2.frequency.value=3400;p2.Q.value=4;p2.gain.value=5;
    hp.type='highpass';hp.frequency.value=750;lp.type='lowpass';lp.frequency.value=6200;
    const bit=_zarf(g.gain,now,.004,.35,.012,.22*ses);
    o.connect(p1).connect(p2).connect(hp).connect(lp).connect(g).connect(mg);
    if(SES.air){const ag=AC.createGain();ag.gain.value=.08;g.connect(ag).connect(SES.air)}
    o.start(now);o.stop(bit+.02);_temiz(o,g);
  },

  // Araç çarpışması: hafif tampon -> orta sac/plastik -> ağır metal ezilme + kırılan cam şelalesi
  carp(g=8,t=0){
    if(!AC||!SES.bufW)return;const now=_at(t),mg=SES.aracT;
    const s=Math.max(.08,Math.min(1,g/14));
    if(!_sesIzni(now+.45+s*1.4,1))return;
    // 1: Şasi / tampon alt bas darbesi
    const sh=AC.createWaveShaper();sh.curve=s>.4?SES.ws1:SES.ws0;
    const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260-70*s;
    sh.connect(lp).connect(mg);
    const oBas=_ton(135-22*s,52-20*s,now,.002,.13+.18*s,.44+.36*s,'sine',sh);
    _ton(96-14*s,38-10*s,now,.002,.10+.14*s,.24+.22*s,'triangle',sh);
    _temiz(oBas,lp);
    // 2: Plastik esneme / kaporta sac ezilmesi
    const md=.24+.58*s;
    _darbe(SES.bufW,now,.003,md,(.36+.46*s),420+180*(1-s),260,3.2,'bandpass',mg,s>.35?1:0);
    _darbe(SES.bufW,now+.005,.004,md*.85,(.30+.42*s),1150+450*(1-s),580,3.8,'bandpass',mg,s>.35?1:0);
    _darbe(SES.bufW,now+.008,.004,md*.70,(.22+.32*s),2200,950,3.5,'bandpass',mg,s>.45?1:0);
    // Metal burulma darbeleri (orta ve ağır)
    if(s>.32){
      const nb=s>.65?5:3;
      for(let i=0;i<nb;i++){
        const dt=.035+i*.075+Math.random()*.04;
        _darbe(SES.bufW,now+dt,.004,.07+Math.random()*.06,(.24+.22*s)*(1-i*.14),2600-i*260,650,3.5,'bandpass',mg,1);
      }
    }
    // 3: Plaka tıngırtısı (hafif/orta) veya kırılan cam şelalesi + enkaz (ağır)
    if(s<=.32){
      for(let i=0;i<3;i++)_darbe(SES.bufW,now+.04+i*.07+Math.random()*.03,.002,.032,.24*(1-i*.25),1400+Math.random()*1200,1100,8,'bandpass',mg);
    }else if(s<=.62){
      for(let i=0;i<5;i++)_darbe(SES.bufW,now+.08+i*.11+Math.random()*.04,.002,.045,.28*(1-i*.16),1300+Math.random()*2200,1000,10,'bandpass',mg);
      for(let i=0;i<3;i++)_darbe(SES.bufW,now+.06+Math.random()*.35,.001,.028,.18,4800+Math.random()*2400,4200,14,'bandpass',mg);
    }else{
      // Kırılan cam şelalesi (yoğun başlar, seyrekleşerek söner)
      for(let i=0;i<16;i++){
        const dt=.05+Math.pow(i/16,1.45)*1.15+Math.random()*.05;
        const f=3300+Math.random()*5600;
        _darbe(SES.bufW,now+dt,.001,.018+Math.random()*.036,(.26+Math.random()*.18)*(1-i*.045),f,f*.88,16,'bandpass',mg);
        if(i%3==0)_ton(f*.95,f*.93,now+dt,.001,.035+Math.random()*.03,.045*(1-i*.04),'triangle',mg);
      }
      // Tampon / parça düşmesi enkaz kuyruğu
      for(let i=0;i<4;i++)_darbe(SES.bufP,now+.38+i*.28+Math.random()*.08,.006,.09,.30*(1-i*.2),950+Math.random()*1100,520,2.8,'bandpass',mg);
    }
  },

  // Korna aç: durdurma işlevi döner; sn > 0 verilirse setTimeout olmadan AC.currentTime ile kapanır
  kornaAc(tip,ses=1,t=0,sn=0){
    if(!AC||ses<.01)return()=>{};
    if(tip=='bisiklet'){this.zil(ses,t);return()=>{}}ses*=ARACSES;
    const k=KORNA[tip]||KORNA[0],T=_at(t),rnd=.985+Math.random()*.03;
    const g=AC.createGain(),w=AC.createWaveShaper(),p1=AC.createBiquadFilter(),p2=AC.createBiquadFilter(),hp=AC.createBiquadFilter(),lp=AC.createBiquadFilter();
    w.curve=k.sat==2?SES.ws2:k.sat==1?SES.ws1:SES.ws0;
    p1.type='peaking';p1.frequency.value=k.p[0];p1.Q.value=2.4;p1.gain.value=6;
    p2.type='peaking';p2.frequency.value=k.p[1];p2.Q.value=2.8;p2.gain.value=5;
    hp.type='highpass';hp.frequency.value=k.h?100:240;
    lp.type='lowpass';lp.frequency.value=k.lp;lp.Q.value=.7;
    const at=k.h?.062:.017,amp=k.g*ses;
    g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(amp,T+at);
    // Diyafram / hava basıncı canlı titremesi
    const lfo=AC.createOscillator(),lfg=AC.createGain();
    lfo.frequency.value=k.tr||7;lfg.gain.value=k.h?2.2:1.6;lfo.connect(lfg);lfo.start(T);
    if(k.am){const la=AC.createGain();la.gain.value=k.am*amp;lfo.connect(la).connect(g.gain)}
    const oscs=[];
    const norm=1/Math.sqrt(k.f.length);
    k.f.forEach((fq,i)=>{
      const f=fq*rnd,st=(k.st||0)*i,wt=(k.w?k.w[i]:1)*norm;
      for(const[ty,a,dt]of[['sawtooth',.52,-4],['square',.18,5]]){
        const q=AC.createOscillator(),h=AC.createGain();
        q.type=ty;q.detune.value=dt+i*2;
        q.frequency.setValueAtTime(_clF(f*(k.h?.92:.96)),T+st);
        q.frequency.exponentialRampToValueAtTime(_clF(f),T+st+at*1.3);
        lfg.connect(q.frequency);
        h.gain.value=a*wt;q.connect(h).connect(w);q.start(T+st);oscs.push([q,f]);
      }
    });
    // Kontak çıtırtısı veya havalı korna hava üflemesi
    let hvS=null,hvG=null;
    if(k.hv&&SES.bufP){
      hvS=AC.createBufferSource();const hvF=AC.createBiquadFilter();hvG=AC.createGain();
      hvS.buffer=SES.bufP;hvS.loop=true;hvF.type='bandpass';hvF.frequency.value=k.h?1450:1900;hvF.Q.value=1.2;
      hvG.gain.setValueAtTime(0,T);hvG.gain.linearRampToValueAtTime(k.hv*ses*1.8,T+at);
      hvG.gain.linearRampToValueAtTime(k.hv*ses*.7,T+at+.12);
      hvS.connect(hvF).connect(hvG).connect(g);hvS.start(T,Math.random()*2);
    }else if(SES.bufW){
      _darbe(SES.bufW,T,.001,.022,.08*ses,2500,2000,2);
    }
    w.connect(p1).connect(p2).connect(hp).connect(lp).connect(g).connect(mg);
    if(SES.air){const ag=AC.createGain();ag.gain.value=k.h?.18:.10;g.connect(ag).connect(SES.air)}
    let bit=0;
    const dur=bitT=>{
      if(bit)return;bit=1;
      const e=bitT!==undefined?Math.max(bitT,T+at+.02):Math.max(AC.currentTime,T+at+.08),rl=k.h?.15:.048;
      g.gain.cancelScheduledValues(e);g.gain.setValueAtTime(amp,e);g.gain.linearRampToValueAtTime(0,e+rl);
      for(const[q,fq]of oscs){
        q.frequency.cancelScheduledValues(e);q.frequency.setValueAtTime(_clF(fq),e);
        q.frequency.linearRampToValueAtTime(_clF(fq*(k.h?.90:.95)),e+rl);
        q.stop(e+rl+.03);
      }
      lfo.stop(e+rl+.03);
      if(hvS)hvS.stop(e+rl+.03);
      _temiz(oscs[0][0],g);
    };
    if(sn>0)dur(T+sn);
    return dur;
  },

  korna(tip,sn=.4,ses=1,t=0){this.kornaAc(tip,ses,t,sn)},
  horn(){this.korna('taksi',.45,.85)},

  // Bisiklet zili: başparmak mandal tıklaması + çelik kubbe inharmonik çınlama çifti
  zil(ses=1,t=0){
    if(!AC||ses<.01)return;const now=_at(t);ses*=ARACSES;
    if(!_sesIzni(now+1.4,1))return;
    const p=.96+Math.random()*.08,dt2=.125+Math.random()*.03;
    for(const[dt,k]of[[0,1],[dt2,.92]]){
      const s=now+dt;
      // Mekanik yay/mandal çıtırtısı
      if(SES.bufW){
        _darbe(SES.bufW,s,.001,.015,.18*ses,3800*p,2900*p,4);
        _darbe(SES.bufW,s,.001,.014,.14*ses,1450*p,1200*p,5);
      }
      // Kubbe asimetrisinden doğan 6 Hz beating ana mod + inharmonik üst modlar
      _ton(2480*p,2480*p,s+.004,.002,1.05,.22*ses*k,'sine');
      _ton(2486*p,2486*p,s+.004,.002,1.00,.17*ses*k,'sine');
      _ton(4990*p,4990*p,s+.004,.002,.42,.08*ses*k,'sine');
      _ton(6850*p,6850*p,s+.004,.002,.20,.045*ses*k,'sine');
      _ton(9400*p,9400*p,s+.004,.002,.09,.02*ses*k,'sine');
    }
  },

  // Tamirhane ustası çalışıyor: cırcır anahtarı + metal çekiç darbesi + somun sürtünme + garaj yankısı
  usta(t=0){
    if(!AC||!SES.bufW)return;const now=_at(t);
    if(!_sesIzni(now+1.95,1))return;
    const he=AC.createGain();he.gain.value=1;he.connect(mg);
    if(SES.oda){const og=AC.createGain();og.gain.value=.24;he.connect(og).connect(SES.oda)}
    // 1: Cırcır anahtarı (7 hızlı metalik tık, insan eli temposu)
    const ar=[0,.075,.145,.21,.285,.375,.475];
    for(let i=0;i<ar.length;i++){
      const s=now+.04+ar[i]+Math.random()*.01,p=.93+Math.random()*.14;
      _darbe(SES.bufW,s,.001,.020,.44,1950*p,1800*p,12,'bandpass',he);
      _darbe(SES.bufW,s,.001,.018,.38,3450*p,3100*p,14,'bandpass',he);
      _darbe(SES.bufW,s,.001,.014,.26,5700*p,5200*p,10,'bandpass',he);
    }
    // 2: Anahtar / çekiç metal darbeleri (2 tok vuruş)
    for(const[dt,p]of[[.78,1],[1.22,.94]]){
      const s=now+dt;
      _ton(215*p,108*p,s,.002,.038,.36,'sine',he);
      for(const[f,d,v]of[[780,.20,.14],[1430,.16,.11],[2690,.12,.08],[4150,.08,.05]])_ton(f*p,f*p,s,.001,d,v,'sine',he);
      _darbe(SES.bufW,s,.001,.024,.38,2400*p,1600*p,3,'bandpass',he);
    }
    // 3: Metal somun çevirme sürtünmesi
    const sSon=_darbe(SES.bufW,now+1.52,.025,.24,.28,950,1650,7,'bandpass',he);
    _temiz(sSon,he);
  },

  // Motor gaz denemesi (Nuri Usta çıkışı): rölanti zemini + iki canlı ara gaz + emiş "hoh!"
  gaz(t=0){
    if(!AC||!SES.bufW)return;const now=_at(t),mg=SES.aracT;
    if(!_sesIzni(now+1.98,1))return;
    const o1=AC.createOscillator(),o2=AC.createOscillator(),o3=AC.createOscillator();
    o1.setPeriodicWave(SES.wEng);o2.type='triangle';o3.type='sine';
    const g1=AC.createGain(),g2=AC.createGain(),g3=AC.createGain(),sh=AC.createWaveShaper(),lp=AC.createBiquadFilter(),pk=AC.createBiquadFilter(),g=AC.createGain();
    g1.gain.value=.56;g2.gain.value=.32;g3.gain.value=.25;sh.curve=SES.ws1;
    lp.type='lowpass';lp.Q.value=1.0;pk.type='peaking';pk.frequency.value=150;pk.Q.value=1.6;pk.gain.value=5;
    o1.connect(g1).connect(sh);o2.connect(g2).connect(sh);o3.connect(g3).connect(sh);
    sh.connect(lp).connect(pk).connect(g).connect(mg);
    // Rölanti -> 1. gaz (0.20..0.90) -> 2. güçlü gaz (0.98..1.90)
    const eg=[[0,30,300,.24],[.18,30,300,.26],[.35,118,1550,.50],[.44,114,1420,.46],[.90,34,340,.26],
      [1.12,158,2150,.58],[1.24,152,1950,.54],[1.80,32,320,.24],[1.92,30,280,.001]];
    o1.frequency.setValueAtTime(30,now);o2.frequency.setValueAtTime(60,now);o3.frequency.setValueAtTime(15,now);
    lp.frequency.setValueAtTime(300,now);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.24,now+.04);
    for(const[dt,f,c,v]of eg){
      if(!dt)continue;
      o1.frequency.exponentialRampToValueAtTime(f,now+dt);
      o2.frequency.exponentialRampToValueAtTime(f*2,now+dt);
      o3.frequency.exponentialRampToValueAtTime(f*.5,now+dt);
      lp.frequency.exponentialRampToValueAtTime(c,now+dt);
      if(dt<1.9)g.gain.linearRampToValueAtTime(v,now+dt);
      else g.gain.linearRampToValueAtTime(0,now+dt);
    }
    // Hava emiş "hoh!" patlamaları ve gaz bırakışında hafif egzoz pıtırtısı
    _darbe(SES.bufW,now+.19,.012,.09,.30,620,1250,1.7,'bandpass',mg);
    _darbe(SES.bufW,now+.92,.012,.11,.38,650,1450,1.7,'bandpass',mg);
    _darbe(SES.bufP,now+1.32,.005,.04,.24,220,140,2.2,'bandpass',mg);
    _darbe(SES.bufP,now+1.43,.005,.035,.18,200,130,2.2,'bandpass',mg);
    o1.start(now);o2.start(now);o3.start(now);
    o1.stop(now+1.95);o2.stop(now+1.95);o3.stop(now+1.95);
    _temiz(o1,g);
  },

  // Modifiyeli vites arası turbo tahliye ("çuf!")
  cuf(t=0){
    if(!AC||!SES.bufW)return;const now=_at(t);
    if(!_sesIzni(now+.28))return;
    _darbe(SES.bufW,now,.008,.18,.44,3100,1350,2.5,'bandpass',SES.aracT);
  },

  // Para: gerçek metal bozuk para şıngırtısı + hafif kâğıt para hışırtısı
  coin(t=0){
    if(!AC)return;const now=_at(t);
    if(!_sesIzni(now+.65,1))return;
    _duck(.28,.70);
    const p=.96+Math.random()*.08;
    const hits=[[0,2580,.88],[.056,3120,1.0],[.124,2840,.72],[.205,3340,.42]];
    for(const[dt,f0,k]of hits){
      const s=now+dt;
      if(SES.bufW)_darbe(SES.bufW,s,.001,.005,.22*k,5600,4800,1,'highpass');
      for(const[r,d,v]of[[1,.30,.22],[1.58,.20,.14],[2.31,.12,.09],[3.14,.07,.05]]){
        _ton(f0*r*p,f0*r*p,s,.001,d,v*k,'sine');
      }
    }
    if(SES.bufW)_darbe(SES.bufW,now,.010,.060,.14,3200,2400,1.4);
  },

  // Görev tamamlandı: Anadolu dokulu sıcak bağlama/akustik çözülme arpeji
  ok(t=0){
    if(!AC)return;const now=_at(t);
    if(!_sesIzni(now+1.8,1))return;
    _duck(.65,.62);
    // Sıcak Re bas desteği
    _ton(146.83,146.83,now,.014,.92,.22,'sine');
    _ton(146.83,146.83,now,.014,.55,.08,'triangle');
    // Re - La - Re - (Mi çarpma) Fa# yukarı tarama
    const not=[[0,293.66,.34],[.054,440,.34],[.110,587.33,.36],[.168,659.25,.24],[.215,739.99,.38]];
    for(const[dt,f,v]of not)this.pluck(f,t+dt,v,1,dt==.215?1:0);
    // İnce üst çan ışıltısı
    _ton(1479.98,1479.98,now+.22,.010,.62,.055,'sine',SES.oda||mg);
  },

  // Sohbet bildirimi: sıcak net beşli aralık (araba içinde de net duyulur)
  sohbet(t=0){
    if(!AC)return;const now=_at(t);
    if(!_sesIzni(now+.42,1))return;
    _duck(.28,.65);
    const p=.985+Math.random()*.03;
    const he=AC.createGain();he.gain.value=1;he.connect(mg);
    if(SES.oda){const og=AC.createGain();og.gain.value=.14;he.connect(og).connect(SES.oda)}
    if(SES.bufW)_darbe(SES.bufW,now,.001,.005,.12,2400,2000,2,'bandpass',he);
    _ton(587.33*p,587.33*p,now,.004,.10,.30,'sine',he);
    _ton(1174.66*p,1174.66*p,now,.004,.07,.055,'triangle',he);
    const oSon=_ton(880*p,880*p,now+.082,.004,.19,.34,'sine',he);
    _ton(1760*p,1760*p,now+.082,.004,.12,.05,'triangle',he);
    _temiz(oSon,he);
  },

  // Konuşma/diyalog geçişi: kısa, akıcı, kulağı yormayan yumuşak geçiş
  konus(t=0){
    if(!AC)return;const now=_at(t);
    if(!_sesIzni(now+.16,1))return;
    _duck(.16,.74);
    const p=.96+Math.random()*.08;
    if(SES.bufW)_darbe(SES.bufW,now,.006,.065,.22,1650*p,2750*p,1.8);
    _ton(520*p,680*p,now,.002,.055,.24,'sine');
    _ton(1040*p,1260*p,now,.002,.038,.045,'triangle');
  },

  // Radyo cızırtısı (sürekli kanal arama) + tek atımlık radyo/TV paraziti
  radyoCiz(on,vol=.6){
    if(!AC||!SES.bufW)return;
    const T=AC.currentTime;
    if(!SES.rad){
      if(!on)return;
      const s=AC.createBufferSource(),c=AC.createBufferSource();
      const hp=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),pk=AC.createBiquadFilter();
      const cF=AC.createBiquadFilter(),cWs=AC.createWaveShaper(),cG=AC.createGain();
      const lfo=AC.createOscillator(),lg=AC.createGain(),tr=AC.createGain(),g=AC.createGain();
      s.buffer=SES.bufW;s.loop=true;c.buffer=SES.bufC;c.loop=true;
      hp.type='highpass';hp.frequency.value=380;hp.Q.value=.8;
      lp.type='lowpass';lp.frequency.value=3400;lp.Q.value=1.1;
      pk.type='peaking';pk.frequency.value=1400;pk.Q.value=1.8;pk.gain.value=4;
      cF.type='bandpass';cF.frequency.value=2400;cF.Q.value=1.0;cWs.curve=SES.ws3;cG.gain.value=.55;
      g.gain.value=0;
      lfo.frequency.value=6.8;lg.gain.value=.22;lfo.connect(lg).connect(tr.gain);// titreme düzeyden önce: düzey 0 olunca tam susar
      s.connect(hp);c.connect(cF).connect(cWs).connect(cG).connect(hp);
      hp.connect(lp).connect(pk).connect(tr).connect(g).connect(mg);
      s.start();c.start();lfo.start();
      SES.rad={g,hp,on:false};
    }
    const v=on?Math.max(.08,.22*(vol??.6)):0;
    SES.rad.g.gain.setTargetAtTime(v,T,on?.025:.04);
    // Kanal tararken kısa heterodin ıslığı
    if(on&&!SES.rad.on){
      const o=AC.createOscillator(),og=AC.createGain();
      o.type='sine';o.frequency.setValueAtTime(1950,T+.04);
      o.frequency.exponentialRampToValueAtTime(520,T+.26);
      o.frequency.exponentialRampToValueAtTime(1480,T+.48);
      _zarf(og.gain,T+.04,.02,.28,.16,.05*(vol??.6));
      o.connect(og).connect(SES.rad.hp);o.start(T+.04);o.stop(T+.52);_temiz(o,og);
    }
    SES.rad.on=!!on;
  },

  radyo(d=1.3,t=0){
    if(!AC||!SES.bufW)return;const now=_at(t);
    if(!_sesIzni(now+d+.1))return;
    const hp=AC.createBiquadFilter(),lp=AC.createBiquadFilter(),pk=AC.createBiquadFilter(),g=AC.createGain();
    hp.type='highpass';hp.frequency.value=380;lp.type='lowpass';lp.frequency.value=3400;
    pk.type='peaking';pk.frequency.value=1400;pk.Q.value=1.8;pk.gain.value=4;
    const s=AC.createBufferSource(),c=AC.createBufferSource(),cg=AC.createGain();
    s.buffer=SES.bufW;s.loop=true;c.buffer=SES.bufC;c.loop=true;cg.gain.value=.65;
    _zarf(g.gain,now,.02,Math.max(.05,d-.18),.16,.24);
    s.connect(hp);c.connect(cg).connect(hp);hp.connect(lp).connect(pk).connect(g).connect(mg);
    s.start(now,Math.random()*2);c.start(now,Math.random()*2);s.stop(now+d+.03);c.stop(now+d+.03);
    // Kısa istasyon tarama ıslığı
    _ton(1900,560,now+.12,.02,.24,.045,'sine',hp);
    _ton(620,1650,now+.42,.02,.26,.040,'sine',hp);
    _temiz(s,g);
  },
};

/* ---------- müzik: özgün hüseyni bağlama (9/8 aksak) ve davul-zurna halay ---------- */
// Hüseyni dizisi (koma: Si bemol 2 ≈ 1,65 yarım ses)
const SC=[0,1.65,3,5,7,8.65,10,12,13.65,15],music={on:null,n:0,next:0,ph:[]};

function phrase(seed){
  let s=seed*9301+7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
  const hal=seed>=20,len=hal?16:18,a=[];
  let p=hal?4+(R()*3|0):3+(R()*4|0);
  for(let i=0;i<len;i++){
    if(hal){
      // Halay: canlı ama nefesli zurna cümleleri
      a.push(i==15?null:R()<.12&&i%4==3?null:p);
      p=clamp(p+[-2,-1,-1,0,1,1,2][R()*7|0],0,9);
    }else{
      // Saz (9/8: 2+2+2+3): duraklı, lirik Anadolu cümlesi
      a.push(i==17?null:(i%9==8&&R()<.4)?null:p);
      p=clamp(p+[-2,-1,-1,0,0,1,1,2][R()*8|0],0,8);
    }
  }
  if(hal){a[12]=2;a[13]=1;a[14]=0;a[15]=null}
  else{a[14]=3;a[15]=2;a[16]=0;a[17]=null}
  return a;
}

// Asma davul: tokmak (kalın deri) ve çubuk (ince deri + kasnak)
function _davulDum(t,v=1){
  const p=_pan(-.12);p.connect(SES.mix||mg);
  const sh=AC.createWaveShaper();sh.curve=SES.ws0;sh.connect(p);
  const o0=_ton(132,56,t,.002,.28,.40*v,'sine',sh);
  _ton(128,58,t,.002,.18,.12*v,'triangle',sh);
  _darbe(SES.bufP,t,.002,.12,.34*v,140,105,2.6,'bandpass',p);
  _darbe(SES.bufP,t,.001,.026,.42*v,640,420,1.2,'bandpass',p);
  if(SES.air){const ag=AC.createGain();ag.gain.value=.14;p.connect(ag).connect(SES.air)}
  _temiz(o0,p);
}
function _davulTek(t,v=1){
  const p=_pan(.18);p.connect(SES.mix||mg);
  _ton(265,190,t,.001,.045,.16*v,'triangle',p);
  const o0=_ton(395,360,t,.001,.050,.10*v,'sine',p);
  _darbe(SES.bufW,t,.001,.042,.40*v,4100,2600,1.4,'bandpass',p);
  if(SES.air){const ag=AC.createGain();ag.gain.value=.12;p.connect(ag).connect(SES.air)}
  _temiz(o0,p);
}

// Sürekli nefesli çift kamış zurna (legato, glisando, çarpma, vibrato, dem zurnası)
function _zurnaKur(t){
  if(SES.zur)return SES.zur;
  const o1=AC.createOscillator(),o2=AC.createOscillator(),o3=AC.createOscillator();
  o1.type='sawtooth';o2.type='sawtooth';o3.setPeriodicWave(SES.wP28);
  o2.detune.value=5.5;
  const g1=AC.createGain(),g2=AC.createGain(),g3=AC.createGain(),mgz=AC.createGain();
  g1.gain.value=.58;g2.gain.value=.24;g3.gain.value=.18;mgz.gain.value=0;
  // 6.2 Hz zurna vibratosu
  const vib=AC.createOscillator(),vg=AC.createGain();
  vib.frequency.value=6.2;vg.gain.value=4.5;
  vib.connect(vg);vg.connect(o1.frequency);vg.connect(o2.frequency);vg.connect(o3.frequency);
  // Hafif kamış nefesi
  const br=AC.createBufferSource(),bf=AC.createBiquadFilter(),bg=AC.createGain();
  br.buffer=SES.bufW;br.loop=true;bf.type='bandpass';bf.frequency.value=2800;bf.Q.value=2.0;bg.gain.value=.045;
  o1.connect(g1).connect(mgz);o2.connect(g2).connect(mgz);o3.connect(g3).connect(mgz);
  br.connect(bf).connect(bg).connect(mgz);
  mgz.connect(SES.zurB||mg);
  // Çok kısık dem zurnası (karar sesi La 220 Hz)
  const dm=AC.createOscillator(),df=AC.createBiquadFilter(),dg=AC.createGain();
  dm.type='sawtooth';dm.frequency.value=220;df.type='lowpass';df.frequency.value=1600;dg.gain.value=0;
  dm.connect(df).connect(dg).connect(SES.zurB||mg);
  o1.start(t);o2.start(t);o3.start(t);vib.start(t);br.start(t);dm.start(t);
  SES.zur={o1,o2,o3,vib,vg,br,dm,g:mgz,dg,son:440};
  return SES.zur;
}
function _zurnaSus(){
  const z=SES.zur;if(!z||!AC)return;
  SES.zur=null;const t=AC.currentTime;
  z.g.gain.cancelScheduledValues(t);z.g.gain.setTargetAtTime(0,t,.025);
  z.dg.gain.cancelScheduledValues(t);z.dg.gain.setTargetAtTime(0,t,.04);
  for(const n of[z.o1,z.o2,z.o3,z.vib,z.br,z.dm])try{n.stop(t+.14)}catch(e){}
  _temiz(z.o1,z.g);
}

function musicTick(){
  if(!music.on||!AC)return;
  const hal=music.on=='halay',st=hal?.2:.205;// halay vuruşu tam 0,2 sn kalır (ritim oyunu için)
  while(music.next<AC.currentTime+.25){
    const n=music.n,at=Math.max(AC.currentTime,music.next),t=Math.max(0,at-AC.currentTime);
    if(!hal){
      // Bağlama: 9/8 aksak (18 adım = 2+2+2+3 x2), tezene üst/alt, çarpma ve dem teli
      const bar=n/18|0,step=n%18,pt=[1,1,2,1,3,3,2,1][bar%8];
      const ph=music.ph[pt]||(music.ph[pt]=phrase(pt)),d=ph[step];
      const rub=(step%9==0?0:((n*37%11)-5)*.0014);
      const ust=step==0||step==2||step==4||step==6||step==9||step==11||step==13||step==15;
      if(d!==null){
        const f=220*2**(SC[d]/12);
        // Vurgulu vuruşlarda ara sıra üst perdeden çarpma (grace note)
        if(ust&&d<9&&(n*13)%5==0){
          snd.pluck(220*2**(SC[d+1]/12),Math.max(0,t+rub),.18,1,0);
          snd.pluck(f,Math.max(0,t+rub+.038),.26,1,1);
        }else snd.pluck(f,Math.max(0,t+rub),ust?.28:.22,ust?1:0,0);
        // Dem (boş tel) ve bam teli desteği
        if(step==0||step==6||step==9||step==15)snd.pluck(110,Math.max(0,t+rub),.16,1,0);
        else if(step==4||step==13)snd.pluck(164.81,Math.max(0,t+rub),.10,0,0);
      }else if(step%3==0)snd.pluck(110,Math.max(0,t),.11,1,0);
    }else{
      // Halay: asma davul + sürekli nefesli zurna
      const bar=n/16|0,step=n%16,pt=[21,21,22,21,23,23,22,21][bar%8];
      const ph=music.ph[pt]||(music.ph[pt]=phrase(pt)),d=ph[step];
      const z=_zurnaKur(at);
      z.dg.gain.setTargetAtTime(.045,at,.08);
      if(d!==null){
        const f=440*2**(SC[d]/12);
        const carp=step%4==0&&d<9&&(n*7)%3==0;
        const setF=(fq,tm,gl)=>{
          for(const o of[z.o1,z.o2,z.o3])gl?o.frequency.exponentialRampToValueAtTime(_clF(fq),tm):o.frequency.setValueAtTime(_clF(fq),tm);
        };
        if(carp){
          const fc=440*2**(SC[d+1]/12);
          setF(fc,at,0);setF(f,at+.042,1);
        }else{setF(z.son,at,0);setF(f,at+.022,1)}
        z.g.gain.setTargetAtTime(.22,at,.016);
        z.vg.gain.setTargetAtTime(step%2==0?6.5:3.2,at+.05,.04);
        z.son=f;
      }else{
        // Cümle sonu kısa nefes aralığı
        z.g.gain.setTargetAtTime(.001,at,.025);
      }
      // Sivas düz halay davul kalıbı (8 adım = 1,6 sn; insan mikro zamanlamalı)
      const k=n%8,hm=k==0?0:((n*29%9)-4)*.002,vel=.92+((n*17%10)/10)*.16;
      const dt=Math.max(AC.currentTime,at+hm);
      if(k==0)_davulDum(dt,1.0*vel);
      else if(k==1)_davulTek(dt,.42*vel);
      else if(k==2)_davulTek(dt,.88*vel);
      else if(k==3)_davulDum(dt,.72*vel);
      else if(k==4)_davulDum(dt,.92*vel);
      else if(k==5)_davulTek(dt,.46*vel);
      else if(k==6)_davulTek(dt,.90*vel);
      else _davulTek(dt,.54*vel);
    }
    music.n++;music.next+=st;
  }
}

function setMusic(k){
  if(!AC)return;
  if(k!='halay')_zurnaSus();
  music.on=k;music.n=0;music.next=AC.currentTime+.08;
}

/* ---------- doğa sesleri: 3 gündüz kuşu, gece cırcır korosu, kurbağa, puhu ---------- */
function _kusSerce(){
  const now=AC.currentTime,pan=_pan((Math.random()-.5)*1.4);pan.connect(mg);
  if(SES.air){const ag=AC.createGain();ag.gain.value=.14;pan.connect(ag).connect(SES.air)}
  const nc=2+(Math.random()*3|0),base=3100+Math.random()*950;
  for(let i=0;i<nc;i++){
    const s=now+i*(.095+Math.random()*.06),d=.048+Math.random()*.032;
    if(!_sesIzni(s+d+.04))return;
    const o=AC.createOscillator(),fm=AC.createOscillator(),fg=AC.createGain(),g=AC.createGain();
    o.type='sine';fm.frequency.value=140+Math.random()*90;fg.gain.value=55+Math.random()*35;
    fm.connect(fg).connect(o.frequency);
    o.frequency.setValueAtTime(base*1.12,s);
    o.frequency.exponentialRampToValueAtTime(base*.86,s+d*.55);
    o.frequency.exponentialRampToValueAtTime(base*1.04,s+d);
    _zarf(g.gain,s,.004,0,d-.004,.045+Math.random()*.03);
    o.connect(g).connect(pan);o.start(s);fm.start(s);o.stop(s+d+.02);fm.stop(s+d+.02);
    if(i==nc-1)_temiz(o,pan);
  }
}
function _kusTarla(){
  const now=AC.currentTime,d=.48+Math.random()*.35;
  if(!_sesIzni(now+d+.06))return;
  const pan=_pan((Math.random()-.5)*1.5),lp=AC.createBiquadFilter(),g=AC.createGain();
  lp.type='lowpass';lp.frequency.value=4400;pan.connect(mg);
  if(SES.air){const ag=AC.createGain();ag.gain.value=.20;pan.connect(ag).connect(SES.air)}
  const o=AC.createOscillator(),tr=AC.createOscillator(),tg=AC.createGain();
  const base=4300+Math.random()*1100;
  o.type='sine';o.frequency.setValueAtTime(base*.92,now);
  o.frequency.exponentialRampToValueAtTime(base*1.08,now+d*.45);
  o.frequency.exponentialRampToValueAtTime(base*.88,now+d);
  tr.frequency.value=19+Math.random()*7;tg.gain.value=210;
  tr.connect(tg).connect(o.frequency);
  _zarf(g.gain,now,.04,d*.55,d*.41,.028+Math.random()*.016);
  o.connect(lp).connect(g).connect(pan);
  o.start(now);tr.start(now);o.stop(now+d+.03);tr.stop(now+d+.03);_temiz(o,pan);
}
function _kusGuguk(){
  const now=AC.currentTime;if(!_sesIzni(now+.65))return;
  const pan=_pan((Math.random()-.5)*1.3),lp=AC.createBiquadFilter();
  lp.type='lowpass';lp.frequency.value=1650;lp.connect(pan);pan.connect(mg);
  if(SES.air){const ag=AC.createGain();ag.gain.value=.24;pan.connect(ag).connect(SES.air)}
  const f1=740+Math.random()*60,f2=f1*.84;// küçük üçlü "gu-guk"
  _ton(f1*1.02,f1,now,.022,.14,.034,'sine',lp);
  const o2=_ton(f2*1.01,f2*.98,now+.27,.025,.22,.030,'sine',lp);
  _temiz(o2,pan);
}
function _circir(birey){
  // İki yandan gerçek stridülasyon: 3-4 darbeli kanat sürtmesi (4,3-4,8 kHz)
  const cf=[4360,4730,4520][birey%3],pn=[-.62,.58,.15][birey%3],gv=[.048,.034,.022][birey%3];
  const now=AC.currentTime,np=3+(birey==1?1:0);
  if(!_sesIzni(now+.14))return;
  const pan=_pan(pn),bf=AC.createBiquadFilter();
  bf.type='bandpass';bf.frequency.value=cf;bf.Q.value=6;
  bf.connect(pan).connect(mg);
  const o=AC.createOscillator(),o2=AC.createOscillator(),g2=AC.createGain(),g=AC.createGain();
  o.type='sine';o.frequency.value=cf;o2.type='sine';o2.frequency.value=cf*2;g2.gain.value=.22;
  g.gain.setValueAtTime(0,now);
  for(let i=0;i<np;i++){
    const s=now+i*.024;
    g.gain.linearRampToValueAtTime(gv,s+.003);
    g.gain.linearRampToValueAtTime(0,s+.018);
  }
  o.connect(g);o2.connect(g2).connect(g);g.connect(bf);
  const bit=now+np*.024+.015;
  o.start(now);o2.start(now);o.stop(bit);o2.stop(bit);_temiz(o,pan);
}
function _kurbaga(w){
  const now=AC.currentTime,pan=_pan((Math.random()-.5)*1.2);pan.connect(mg);
  const nc=2+(Math.random()*2|0),p=.88+Math.random()*.24;
  for(let i=0;i<nc;i++){
    const s=now+i*(.24+Math.random()*.07),d=.14+Math.random()*.05;
    if(!_sesIzni(s+d+.04))return;
    const o=AC.createOscillator(),f1=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();
    o.setPeriodicWave(SES.wP28);o.frequency.setValueAtTime(22*p,s);o.frequency.linearRampToValueAtTime(17*p,s+d);
    f1.type='bandpass';f1.frequency.value=620*p;f1.Q.value=4.5;
    f2.type='bandpass';f2.frequency.value=1350*p;f2.Q.value=5.0;
    _zarf(g.gain,s,.016,d*.35,d*.5,.085*w);
    o.connect(f1).connect(g);o.connect(f2).connect(g);g.connect(pan);
    o.start(s);o.stop(s+d+.02);if(i==nc-1)_temiz(o,pan);
  }
}
function _puhu(){
  const now=AC.currentTime;if(!_sesIzni(now+1.1))return;
  const pan=_pan((Math.random()-.5)*1.4),bf=AC.createBiquadFilter();
  bf.type='bandpass';bf.frequency.value=410;bf.Q.value=2.0;bf.connect(pan);pan.connect(mg);
  if(SES.air){const ag=AC.createGain();ag.gain.value=.28;pan.connect(ag).connect(SES.air)}
  const f=370+Math.random()*45;
  _ton(f*1.04,f*.92,now,.065,.32,.052,'sine',bf);
  const o2=_ton(f*.98,f*.86,now+.56,.050,.22,.042,'sine',bf);
  _darbe(SES.bufP,now,.06,.30,.025,650,550,2,'bandpass',pan);
  _temiz(o2,pan);
}

/* ---------- dere yakınlık ölçümü (dereAt ve DERE.grid, 25 m'ye kadar sönerek) ---------- */
function _dereOlc(px,pz){
  if(typeof dereAt!='function')return 0;
  let enW=0,enD=26;
  const dr=dereAt(px,pz);
  if(dr){enD=0;enW=dr.en||4}
  else if(typeof DERE=='object'&&DERE&&DERE.grid){
    const ci=Math.floor(px/40),cj=Math.floor(pz/40);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const l=DERE.grid.get((ci+a)*1000+(cj+b));if(!l)continue;
      for(let m=0;m<l.length;m++){
        const s=l[m],r=s.r,dx=s.dx,dz=s.dz;
        const u=Math.max(0,Math.min(1,((px-s.x0)*dx+(pz-s.z0)*dz)/s.l2));
        const d=Math.max(0,Math.hypot(px-s.x0-dx*u,pz-s.z0-dz*u)-r.yari);
        if(d<25&&(r.en>enW+.5||d<enD&&r.en>=enW-.5)){enD=d;enW=r.en}
      }
    }
  }else{
    for(const rad of[6,14,22]){
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4,q=dereAt(px+Math.cos(a)*rad,pz+Math.sin(a)*rad);
        if(q&&rad<enD){enD=rad;enW=Math.max(enW,q.en||4)}
      }
      if(enD<25)break;
    }
  }
  if(enD>=25)return 0;
  const k=1-enD/25;
  return k*k*Math.max(.45,Math.min(1.35,.45+enW/12));
}

/* ---------- uzak araç motorları (otobüs ve online, en çok 2 uzak + 1 oyuncu = 3 motor) ---------- */
function sesMotorUzak(id,on,x,z,v,ic,d,arac){
  if(!AC||!SES.mix)return;
  let u=SES.uzak[id];
  if(!on){if(u)u.m.out.gain.setTargetAtTime(0,AC.currentTime,.12);return}
  if(!u){
    if(Object.keys(SES.uzak).length>=2)return;
    u=SES.uzak[id]={m:_motorKur(SES.arac),dPrev:null};
  }
  const cx=typeof cam=='object'&&cam?cam.position.x:0,cz=typeof cam=='object'&&cam?cam.position.z:0;
  const D=Math.hypot(x-cx,z-cz);
  if(D>150){u.m.out.gain.setTargetAtTime(0,AC.currentTime,.15);u.dPrev=D;return}
  // Doppler perde kayması
  const vr=u.dPrev!==null?clamp((D-u.dPrev)/Math.max(d||.016,.005),-38,38):0;
  u.dPrev=D;
  const dop=clamp(343/(343+vr),.86,1.16);
  const uz=ic?.32:.85/(1+(D/14)**2);
  let pKey='oto',mod=false,rpm=700+Math.abs(v)*115,ev=false;
  if(id!='oto'&&arac){
    pKey=arac.eng==2?'traktor':arac.eng==3?'tir':(arac.tip??2);
    mod=!!arac.mod;rpm=arac.dev||850;ev=!!arac.ev;
  }
  _motorSur(u.m,pKey,mod,rpm,Math.abs(v),Math.min(1,Math.abs(v)/14),0,ev,false,uz,dop,typeof T0=='number'?T0:AC.currentTime);
}

/* ---------- her kare ses güncellemesi (frame içinden çağrılır) ---------- */
function sesTick(d,t,n){
  if(!AC)return;
  musicTick();
  const T=AC.currentTime;
  const ins=typeof inHouse=='function'&&inHouse();
  const icArac=typeof pl=='object'&&pl&&pl.car;
  const c=icArac&&pl.car.eng?pl.car:null;
  const bis=icArac&&pl.car.kind=='bisiklet'?pl.car:null;
  const V=icArac?Math.abs(pl.car.v||0):0;

  // Oyuncu aracı motoru
  if(eng){
    if(c&&!(typeof busy!='undefined'&&busy)){
      const pKey=c.eng==2?'traktor':c.eng==3?'tir':(c.tip??2);
      const rpm=c.eng==2?(620+V*155):(c.dev||(c.eng==3?650:850));
      const dv=(V-SES.prevV)/Math.max(d,.005);
      const gas=(typeof K=='object'&&(K.KeyW||!c.eng&&K.ArrowUp))||(typeof joy=='object'&&joy.y<-.1)||(dv>.45);
      const fren=(typeof K=='object'&&(K.KeyS||K.Space))&&V>1.5||(dv<-2.8&&V>2);
      _motorSur(eng,pKey,!!c.mod,rpm,V,gas?1:0,c.ara||0,!!c.ev,fren,1,1,t);
      // Spor kupe ve modifiyelide gaz kesince egzoz patırtısı
      if((c.mod||c.tip==3)&&!c.ev&&V>6&&((SES.prevGas&&!gas&&rpm>2500)||(dv<-2.2&&!gas))){
        if((SES.patT-=d)<=0){
          SES.patT=.09+Math.random()*.15;
          const gv=c.mod?.34:.16;
          _darbe(SES.bufP,T,.002,.032,gv,190+Math.random()*90,120,2.0,'bandpass',SES.aracT);
          if(c.mod)_darbe(SES.bufW,T,.002,.024,.20,950+Math.random()*400,500,2.4,'bandpass',SES.aracT);
        }
      }else SES.patT=0;
      // Fren lastik ve hafif balata sesi
      if(SES.fren){
        const fk=fren?Math.min(1,V/16):0;
        SES.fren.f.frequency.setTargetAtTime(80+Math.min(200,V*9),T,.08);
        SES.fren.g.gain.setTargetAtTime(fk*(c.eng==3?.14:.11),T,.07);
        SES.fren.bf.frequency.setTargetAtTime(c.tip==0?2600:1850,T,.1);
        SES.fren.bg.gain.setTargetAtTime(fk*(c.tip==0?.024:.012),T,.09);
      }
      SES.prevV=V;SES.prevGas=gas?1:0;SES.prevVit=c.vit||0;
    }else{
      eng.out.gain.setTargetAtTime(0,T,.12);
      if(SES.fren){SES.fren.g.gain.setTargetAtTime(0,T,.08);SES.fren.bg.gain.setTargetAtTime(0,T,.08)}
      SES.prevV=V;SES.prevGas=0;
    }
  }

  // Bisiklet: ince lastik, zincir ve pedal bırakınca serbest göbek tıkırtısı (asla motor/korna tonu yok)
  if(SES.bis){
    if(bis&&!(typeof busy!='undefined'&&busy)&&V>.25){
      const sp=Math.min(1,V/12),ped=(bis.pd||0)>1.2;
      SES.bis.f.frequency.setTargetAtTime(340+sp*560,T,.08);
      SES.bis.g.gain.setTargetAtTime(.025+sp*.095,T,.08);
      SES.bis.zg.gain.setTargetAtTime(ped?.028*(.6+.4*Math.sin(t*15)):0,T,.06);
      if(!ped&&V>1.8){
        SES.bisT-=d;
        if(SES.bisT<=0){
          SES.bisT=1/clamp(10+V*1.9,10,28);
          _darbe(SES.bufW,T,.001,.008,.11,4300,3600,9,'bandpass',SES.aracT);
        }
      }
    }else{
      SES.bis.g.gain.setTargetAtTime(0,T,.08);SES.bis.zg.gain.setTargetAtTime(0,T,.08);
    }
  }

  // Rüzgâr + kuru ot hışırtısı (geniş bantlı, yavaş nefes alan, sakin)
  if(amb){
    const gust=.5+.32*Math.sin(t*.55)+.18*Math.sin(t*1.17+1.3);
    const road=V>1?Math.min(.14,V*.0045)*ARACSES:0;
    const base=ins?.012:lerp(.048,.024,n)*(.65+.70*gust);
    amb.g.gain.setTargetAtTime(base+road,T,.28);
    amb.f.frequency.setTargetAtTime(lerp(340,210,n)+gust*130+V*14,T,.35);
    if(amb.lp)amb.lp.frequency.setTargetAtTime(lerp(680,340,n)+gust*180+V*22,T,.35);
    if(SES.ot){
      const otA=!ins&&!(typeof S=='object'&&S.winter)&&!icArac?Math.max(0,gust-.42)*.038*(1-n*.65):0;
      SES.ot.g.gain.setTargetAtTime(otA,T,.35);
    }
  }

  // Dere yakınında sürekli akan su sesi (en çok 25 m, dere genişliğine göre)
  if(SES.dere&&typeof pl=='object'&&pl){
    if((SES.dereT-=d)<=0){SES.dereT=.16;SES.dereW=_dereOlc(pl.x,pl.z)}
    const k=SES.dereW*(ins?.18:icArac?.38:1);
    SES.dere.g.gain.setTargetAtTime(k*.17*(.88+.12*Math.sin(t*2.1)),T,.18);
  }

  // Evde yanan sobanın sürekli yumuşak alev yatağı
  if(SES.soba){
    const sb=ins&&typeof house=='object'&&house&&house.fire&&house.fire.visible;
    SES.soba.g.gain.setTargetAtTime(sb?.12*(.82+.18*Math.sin(t*1.8)+.10*Math.sin(t*5.1)):0,T,.22);
    if(sb)SES.soba.f.frequency.setTargetAtTime(175+45*Math.sin(t*1.3),T,.25);
  }

  // Doğa ve köy ortam sesleri (oyun oynanırken, kış değilken, evin dışında)
  const acik=typeof play!='undefined'&&play&&!(typeof S=='object'&&S.winter)&&!ins;
  if(!acik)return;
  const kapali=icArac&&pl.car.eng?.45:1;
  if(n<.5){
    // Gündüz: en az üç kuş türü (serçe, tarla kuşu, uzakta guguk)
    if((SES.kusT-=d)<=0){
      SES.kusT=1.7+Math.random()*2.8;
      const r=Math.random();
      if(r<.52)_kusSerce();else if(r<.82)_kusTarla();else _kusGuguk();
    }
    // Sabah 5-7 arası köyde uzaktan horoz
    const st=typeof S=='object'?S.t:10,koy=typeof KOY!='undefined'&&KOY&&Math.hypot(pl.x,pl.z)<420;
    if(koy&&st>=5&&st<7){
      if((SES.horT-=d)<=0){SES.horT=13+Math.random()*12;snd.horoz(0,(.20+Math.random()*.12)*kapali)}
    }
    // Arada uzak koyun ve köpek
    if(koy&&(SES.uzkT-=d)<=0){
      SES.uzkT=15+Math.random()*16;
      if(Math.random()<.55)snd.mee(1,0,.11*kapali);else snd.bark(0,.10*kapali);
    }
  }else{
    // Gece: gerçek ritimli iki yandan cırcır böceği korosu
    if((SES.cirT-=d)<=0){
      SES.cirT=.34+Math.random()*.14;
      for(let i=0;i<3;i++){
        if(SES.cirS[i]>0){SES.cirS[i]--;continue}
        if(Math.random()<.08){SES.cirS[i]=4+(Math.random()*5|0);continue}
        if(i==0||Math.random()<.72)_circir(i);
      }
    }
    // Dere yanında kurbağa
    if(SES.dereW>.08&&(SES.kurT-=d)<=0){
      SES.kurT=2.0+Math.random()*2.8;_kurbaga(SES.dereW*kapali);
    }
    // Ara sıra uzaktan puhu
    if((SES.bayT-=d)<=0){SES.bayT=11+Math.random()*14;_puhu()}
  }
}
