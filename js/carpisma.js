// Araç çarpışması ve kornalar
'use strict';
/* ---------- çarpışma: dönük kutular, itme gücü ağırlığa göre ---------- */
const AGIR={traktor:2600,bisiklet:85,taksi:1150,sari:1150,kamyonet:2100,minibus:2300,kamyon:7000,oto:9000};
const kutle=c=>c.mot?c.mot.m:AGIR[c.kind]||1100,boyT={taksi:[1.7,4.1,0],sari:[1.7,4.1,0],kamyonet:[1.85,4.85,0],minibus:[1.98,5.25,0],kamyon:[2.4,7.3,0],traktor:[1.75,3.3,0]};
function kutuKes(a,b){// a,b: {x,z,yaw,w,l} yarım ölçüler; b'den a'ya bakan yön ve derinlik
  const dx=a.x-b.x,dz=a.z-b.z;let en=1e9,nx=0,nz=0;const sa=Math.sin(a.yaw),ca=Math.cos(a.yaw),sb=Math.sin(b.yaw),cb=Math.cos(b.yaw);
  for(const[x,z]of[[sa,ca],[ca,-sa],[sb,cb],[cb,-sb]]){const p=dx*x+dz*z,r=a.l*Math.abs(sa*x+ca*z)+a.w*Math.abs(ca*x-sa*z)+b.l*Math.abs(sb*x+cb*z)+b.w*Math.abs(cb*x-sb*z),o=r-Math.abs(p);if(o<=0)return null;if(o<en){en=o;const s=p<0?-1:1;nx=x*s;nz=z*s}}
  // temas noktası: öbürünün içine giren köşelerin ortası
  let X=0,Z=0,n=0;const kose=(p,q)=>{const s=Math.sin(p.yaw),c=Math.cos(p.yaw),s2=Math.sin(q.yaw),c2=Math.cos(q.yaw);for(const i of[-1,1])for(const j of[-1,1]){const x=p.x+c*p.w*i+s*p.l*j,z=p.z-s*p.w*i+c*p.l*j,u=x-q.x,v=z-q.z;if(Math.abs(u*c2-v*s2)<q.w+.02&&Math.abs(u*s2+v*c2)<q.l+.02){X+=x;Z+=z;n++}}};kose(a,b);kose(b,a);
  return{d:en,nx,nz,x:n?X/n:(a.x+b.x)/2,z:n?Z/n:(a.z+b.z)/2}}
const kutu=c=>({x:c.x,z:c.z,yaw:c.yaw,w:c.Wd*.5,l:c.L*.5});
const arHiz=k=>[-Math.sin(k.yaw)*(k.v||0)+(k.kx||0),-Math.cos(k.yaw)*(k.v||0)+(k.kz||0)];
function arIt(k,ix,iz,t){// duran ya da kendi hâlinde giden aracı it
  const s=Math.sin(k.yaw),q=Math.cos(k.yaw),h=arHiz(k),X=h[0]+ix,Z=h[1]+iz,f=-(X*s+Z*q);k.v=f;k.kx=X+s*f;k.kz=Z+q*f;const rx=t.x-k.x,rz=t.z-k.z;k.kw=clamp((k.kw||0)+(rz*ix-rx*iz)*.32*Math.min(1,3000/kutle(k)),-2.6,2.6);k.itB=T0;if(ODA)k.ts=saat()}
function arabaCarp(c){
  const A=kutu(c),ma=kutle(c);const S=Math.sin(c.yaw),C2=Math.cos(c.yaw);
  const vur=(B,mb,vb,tip,o)=>{// vb: öbürünün hızı; dönen değer öbürüne düşen itme
    if(Math.hypot(A.x-B.x,A.z-B.z)>A.l+B.l+1.5)return;const k=kutuKes(A,B);if(!k)return;
    const pay=o&&o.it?mb/(ma+mb):1;c.x+=k.nx*k.d*pay;c.z+=k.nz*k.d*pay;A.x=c.x;A.z=c.z;if(o&&o.it&&pay<1){o.it.x-=k.nx*k.d*(1-pay);o.it.z-=k.nz*k.d*(1-pay)}
    const vx=-S*c.v+(c.kx||0),vz=-C2*c.v+(c.kz||0),rel=(vx-vb[0])*k.nx+(vz-vb[1])*k.nz;if(rel>=0)return;
    const j=-1.22*rel/(1/ma+1/mb),ax=j/ma*k.nx,az=j/ma*k.nz,nx=vx+ax,nz=vz+az,f=-(nx*S+nz*C2);c.v=f;c.kx=nx+S*f;c.kz=nz+C2*f;
    const ry=k.x-c.x,rz=k.z-c.z;c.kw=clamp((c.kw||0)+(rz*ax-ry*az)*.32*Math.min(1,3000/ma),-2.2,2.2);const g=-rel;
    if(o&&o.al)o.al(-j/mb*k.nx,-j/mb*k.nz,k);if(g>.7&&T0-(c.cz||-9)>.12){c.cz=T0;snd.carp(g);if(c==pl.car){pl.sars=Math.min(.5,(pl.sars||0)+g*.022);if(touch)navigator.vibrate?.(Math.min(120,g*9))}}};
  const hiz=arHiz;
  for(const k of cars){if(k==c||Math.abs((k.y||0)-(c.y||0))>2.5)continue;const uz=!!k.uz;
    vur(kutu(k),kutle(k),hiz(k),k.kind,uz?null:{it:k,al:(ix,iz,t)=>arIt(k,ix,iz,t)});
    if(k.T)vur(treyKutu(k.T),k.T.m,[-Math.sin(k.T.yaw)*(k.v||0),-Math.cos(k.T.yaw)*(k.v||0)],'romork',null)}
  if(c.T)treyCarp(c.T,c);
  for(const k of traf){if(!k.on)continue;const t=boyT[k.g.kind]||boyT.taksi,h=k.g.rotation.y;vur({x:k.g.position.x,z:k.g.position.z,yaw:h,w:t[0]/2,l:t[1]/2},AGIR[k.g.kind]||1150,[-Math.sin(h)*k.v,-Math.cos(h)*k.v],'trafik',{al:(ix,iz,q)=>{const v=[ix,iz,q.x-k.g.position.x,q.z-k.g.position.z];trafVur(k,...v);if(ODA)olay({e:'trf',a:[k.c,k.k,...v.map(q=>yuv(q))]})}})}
  const B=OTO.b;if(B&&B.visible)vur({x:B.position.x,z:B.position.z,yaw:B.rotation.y,w:1.17,l:3.95},AGIR.oto,[-Math.sin(B.rotation.y)*OTO.v,-Math.cos(B.rotation.y)*OTO.v],'oto',null)}
function trafVur(k,ix,iz,rx,rz){k.kx=(k.kx||0)+ix;k.kz=(k.kz||0)+iz;k.kw=clamp((k.kw||0)+(rz*ix-rx*iz)*.3,-2,2);const g=Math.hypot(ix,iz);if(g>.4){k.v*=.25;if(!(k.kaza>0)&&g>1.2)setTimeout(()=>play&&snd.korna(k.g.kind,.5,kornaUz(k.g.position.x,k.g.position.z)),700);k.kaza=Math.min(7,2.5+g*.5)}}
function kayma(c,d,yol){// yana savrulma ve dönme sönümü
  if(!c.kx&&!c.kz&&!c.kw)return;c.x+=(c.kx||0)*d;c.z+=(c.kz||0)*d;c.yaw+=(c.kw||0)*d;const s=Math.exp(-d*(yol?3.4:4.6)),h=Math.hypot(c.kx||0,c.kz||0),y=h>0?Math.max(0,h*s-1.6*d)/h:0;c.kx*=y;c.kz*=y;c.kw=(c.kw||0)*Math.exp(-d*3.6);if(h<.05)c.kx=c.kz=0;if(Math.abs(c.kw)<.02)c.kw=0}
function trafKaza(c,d){// trafikteki araç: savrulur, bekler, şeridine döner
  if(c.kaza>0)c.kaza-=d;c.ox=(c.ox||0)+(c.kx||0)*d;c.oz=(c.oz||0)+(c.kz||0)*d;c.or=(c.or||0)+(c.kw||0)*d;const e=Math.exp(-d*3.2);c.kx=(c.kx||0)*e;c.kz=(c.kz||0)*e;c.kw=(c.kw||0)*e;if(!(c.kaza>0)&&(c.ox||c.oz||c.or)){const q=Math.exp(-d*.8*Math.min(1,.2+c.v*.2));c.ox*=q;c.oz*=q;c.or*=q;if(Math.hypot(c.ox,c.oz)<.05){c.ox=c.oz=0;if(Math.abs(c.or)<.02)c.or=0}}}
snd.carp=function(g){const s=clamp(g/14,.08,1);this.nz(.16+.2*s,.10+.34*s,150,.7,0,'lowpass');this.nz(.10+.16*s,.05+.16*s,900+Math.random()*500,1.1,.008);this.tone(95,.16+.14*s,.10+.22*s,'sine',42);if(s>.22){this.tone(410+Math.random()*160,.12,.05*s,'square',190,.02);this.nz(.35,.05+.09*s,2900,1.6,.03)}if(s>.5)for(let i=0;i<7;i++)this.tone(2600+Math.random()*3200,.09,.018,'triangle',0,.08+Math.random()*.5)};
/* ---------- korna: her aracın kendi sesi, basılı tutulduğu sürece çalar ---------- */
const KORNA={0:{f:[408,512],g:.10,s:2100},1:{f:[494,622],g:.09,s:2700},2:{f:[370,466],g:.10,s:1900},3:{f:[440,554,659],g:.075,s:2500},4:{f:[330,415],g:.11,s:1600},taksi:{f:[392,494],g:.10,s:2100},sari:{f:[392,494],g:.10,s:2100},kamyonet:{f:[370,466],g:.10,s:1850},traktor:{f:[262,268],g:.11,s:1100},minibus:{f:[349,440],g:.10,s:1700},kamyon:{f:[185,233,277],g:.11,s:1000,h:1},oto:{f:[208,262,330],g:.10,s:1200,h:1},tir:{f:[155,196,233],g:.14,s:900,h:1}};
let krEgri=null;
snd.kornaAc=function(tip,ses=1){// durdurma işlevi döner
  if(!AC||ses<.01)return()=>{};if(tip=='bisiklet'){this.zil(ses);return()=>{}}
  const k=KORNA[tip]||KORNA[0],T=AC.currentTime,g=AC.createGain(),w=AC.createWaveShaper(),b=AC.createBiquadFilter(),l=AC.createBiquadFilter(),o=[];if(!krEgri){krEgri=new Float32Array(257);for(let i=0;i<257;i++)krEgri[i]=Math.tanh((i/128-1)*3.2)}
  w.curve=krEgri;b.type='peaking';b.frequency.value=k.s;b.Q.value=1.1;b.gain.value=11;l.type='lowpass';l.frequency.value=k.s*2.3;l.Q.value=.5;const at=k.h?.07:.018;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(k.g*ses,T+at);
  k.f.forEach((f,i)=>{for(const[ty,a,dt]of[['sawtooth',.30,-3],['square',.16,4]]){const q=AC.createOscillator(),h=AC.createGain();q.type=ty;q.detune.value=dt+i*2;q.frequency.setValueAtTime(f*(k.h?.90:.965),T);q.frequency.exponentialRampToValueAtTime(f,T+at*1.6);h.gain.value=a/Math.sqrt(k.f.length);q.connect(h).connect(w);q.start(T);o.push(q)}});w.connect(b).connect(l).connect(g).connect(mg);
  let bit=0;return()=>{if(bit)return;bit=1;const t=Math.max(AC.currentTime,T+.13),s=k.h?.16:.055;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(k.g*ses,t);g.gain.linearRampToValueAtTime(0,t+s);for(const q of o){q.frequency.setValueAtTime(q.frequency.value,t);q.frequency.linearRampToValueAtTime(q.frequency.value*.95,t+s);q.stop(t+s+.03)}}};
snd.korna=function(tip,sn=.4,ses=1){const d=this.kornaAc(tip,ses);setTimeout(d,sn*1000)};
snd.horn=function(){this.korna('taksi',.45,.8)};
snd.zil=function(ses=1){for(const t of[0,.16])for(const[f,v,d]of[[2093,.09,.9],[2794,.05,.7],[4186,.03,.4],[5588,.015,.25]])this.tone(f,d,v*ses,'sine',0,t)};
const kornaUz=(x,z)=>1/(1+(Math.hypot(x-cam.position.x,z-cam.position.z)/28)**2),kornaTip=c=>c.kind=='araba'?c.tip:c.kind;
const KRN={dur:null,t:0};
function kornaTick(d){// H basılı mı
  const c=pl.car&&!pl.yolcu&&!mode&&!busy?pl.car:null,b=!!(c&&K.KeyH);if(b&&!KRN.b){KRN.dur&&KRN.dur();KRN.dur=snd.kornaAc(kornaTip(c));KRN.t=T0;if(ODA)olay({e:'korna',a:1})}if(!b&&KRN.b){KRN.dur&&KRN.dur();KRN.dur=null;if(ODA)olay({e:'korna',a:0})}KRN.b=b}
