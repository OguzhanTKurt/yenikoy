// Yerel deneme: test.bat ya da adres sonuna ?test yazınca çalışır. Sitede çalışmaz, kayda dokunmaz.
'use strict';
{const kutu=document.createElement('div');kutu.style.cssText='position:fixed;z-index:50;right:14px;top:14px;width:min(430px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;background:#12243af7;border-radius:12px;padding:16px 18px;font:15px/1.4 Barlow,system-ui,sans-serif;user-select:text;-webkit-user-select:text;touch-action:auto';document.body.append(kutu);
const el=(n,t,s='')=>{const e=document.createElement(n);e.textContent=t;e.style.cssText=s;return e},bas=el('h2','Oyun deneniyor','margin:0 0 8px;font-size:28px;line-height:1');kutu.append(bas);
const sonuc=[],yaz=(d,ad,not='')=>{sonuc.push([d,ad,not]);const p=el('p','','margin:4px 0;display:flex;gap:9px'),r={ok:['✓','#7fe0a0'],hata:['✗','#ff8a7a'],uyari:['!','#ffcf3f'],atla:['–','#b9c6d2']}[d];p.append(el('b',r[0],`flex:none;width:14px;color:${r[1]}`),el('span',ad+(not?': '+not:'')));kutu.append(p);kutu.scrollTop=1e9},bek=ms=>new Promise(r=>setTimeout(r,ms));
const dene=async(ad,f)=>{const n=TEST.hata.length;try{const s=await f();if(TEST.hata.length>n)yaz('hata',ad,TEST.hata.slice(n).join(' | ').slice(0,400));else if(Array.isArray(s))yaz(...[s[0],ad,s[1]]);else yaz('ok',ad,s||'')}catch(e){yaz('hata',ad,(e.message||e)+' '+((e.stack||'').match(/js\/[\w.]+:\d+|bolgeler\/[\w\/.]+:\d+/)||[''])[0])}await bek(30)},iste=(k,m)=>{if(!k)throw Error(m)},git=(sn)=>{for(let i=0;i<sn*60;i++)frame(1/60)};
(async()=>{
  const eski=JSON.stringify(opt);noSave=true;
  await dene('Oyun açılıyor',async()=>{const t=performance.now();while($('bas').disabled&&!/Açılamadı/.test($('bas').textContent)&&performance.now()-t<120000)await bek(200);iste(!$('bas').disabled,$('bas').textContent);return BOLGE.ad+', '+(performance.now()/1000).toFixed(1)+' sn'});
  if(!$('bas').disabled){
    await dene('Harita',()=>{iste(W.roads.length,'yol yok');iste(YOL.L.every(r=>r.p.every(p=>isFinite(p[0]+p[1]))),'yolda bozuk nokta var');let k=0;for(const r of YOL.L)for(const p of r.p)if(!isFinite(groundT(p[0],p[1])))k++;iste(!k,k+' yol noktasında yükseklik yok');return `${W.roads.length} yol, ${W.b.length} yapı, ${W.nt} ağaç, ${W.places.length} yerleşim`});
    await dene('Gizli araba',()=>{
      const sx=ARB.findIndex(o=>o.sakli);iste(sx==8,'saklı araba 8. sırada değil');
      const oAr=opt.ar,oRn=opt.rn,oArE=opt.arE,oAc=GAR.acik,yaz=(s,h=window,ek={})=>{for(const k of s)h.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,...ek}))};
      const inp=document.createElement('input'),ce=document.createElement('div');ce.contentEditable='true';
      try{
        GAR.acik=false;opt.ar=0;opt.rn=undefined;arabaKur();arabaYaz();
        const acikN=ARB.filter(o=>!o.sakli).length,g1=new Set,g2=new Set;
        for(let i=0;i<ARB.length+2;i++){$('ari').click();iste(!ARB[opt.ar].sakli,'ileri okta saklı arabaya geldi');g1.add(opt.ar)}
        for(let i=0;i<ARB.length+2;i++){$('arg').click();iste(!ARB[opt.ar].sakli,'geri okta saklı arabaya geldi');g2.add(opt.ar)}
        iste(g1.size==acikN&&g2.size==acikN,'oklarla tüm açık arabalar gezilmedi');
        document.body.append(inp,ce);inp.focus();yaz('skyline',inp);iste(!GAR.acik&&opt.ar!=sx,'input içindeyken açıldı');
        ce.focus();yaz('skyline',ce);iste(!GAR.acik&&opt.ar!=sx,'contenteditable içindeyken açıldı');
        inp.remove();ce.remove();document.activeElement?.blur?.();
        yaz('skyline',window,{ctrlKey:true});iste(!GAR.acik&&opt.ar!=sx,'Ctrl ile açıldı');
        yaz('skyline');iste(GAR.acik&&opt.ar==sx&&cars[0].tip==sx,'skyline yazılınca açılmadı');
        GAR.acik=false;opt.ar=0;arabaKur();yaz('SKYLİNE');iste(GAR.acik&&opt.ar==sx,'büyük Türkçe harfle açılmadı');
        return ARB[sx].ad;
      }finally{inp.remove();ce.remove();GAR.acik=oAc;opt.ar=oAr;opt.rn=oRn;if(oArE===undefined)delete opt.arE;else opt.arE=oArE;arabaKur();arabaYaz()}
    });
    await dene('Oyuna giriş',async()=>{$('bas').onclick();await bek(300);iste(play,'oyun başlamadı');git(.5)});
    await dene('Yürüme',()=>{if(pl.car)leave(true);const y=roadside(...(KOY?[-30,8]:basla()),3,3);tp(y[0],y[1],y[2]);const x=pl.x,z=pl.z;K.KeyW=1;git(2);K.KeyW=0;const d=Math.hypot(pl.x-x,pl.z-z);iste(d>1,'karakter yürümüyor');iste(isFinite(pl.y),'yükseklik bozuk');return d.toFixed(1)+' m'});
    await dene('Dereler',()=>{if(!W.wat||!W.wat.length||!DERE.list.length)return['atla','dere yok'];if(pl.car)leave(true);let p=null;bulD:for(const r of DERE.list)for(let i=2;i<r.P.length-2;i++){const q=r.P[i];if(q[0]>X0+120&&q[0]<X1-120&&q[1]>Z0+120&&q[1]<Z1-120&&!roadAt(q[0],q[1])&&!lakeAt(q[0],q[1])){p=q;break bulD}}
      iste(p,'uygun dere noktası bulunamadı');tp(p[0],p[1],0);git(.3);const d=dereAt(p[0],p[1]),g=groundT(p[0],p[1]),h=H(p[0],p[1]);iste(d,'dere ortası bulunamadı');iste(isFinite(g)&&isFinite(d.su)&&isFinite(d.dip)&&isFinite(pl.y),'dere yüksekliği bozuk');iste(g<h-.05,'dere zemini araziden alçak değil');iste(d.su>g,'su kotu zeminden yüksek değil');
      const k=DERE.kopru.find(b=>{if(b.c>=4||!roadAt(b.x,b.z))return false;const rx=-b.tz,rz=b.tx,dot=b.wtx*rx+b.wtz*rz,sg=dot>=0?1:-1,dd=(b.hb+1)/Math.max(.35,Math.abs(dot)),sx=b.x+b.wtx*sg*dd,sz=b.z+b.wtz*sg*dd,yd=dereAt(sx,sz);return!roadAt(sx,sz)&&kopruAt(sx,sz)===null&&yd&&yd.d<yd.en*.45})||DERE.kopru.find(b=>b.c<4&&roadAt(b.x,b.z));
      if(k){const gk=groundT(k.x,k.z),hk=H(k.x,k.z),rd=roadAt(k.x,k.z);iste(isFinite(gk),'köprü zemini bozuk');iste(gk>=hk+RO[rd[5]]-.05,'köprü üstünde zemin yol kotunda değil');
        const rx=-k.tz,rz=k.tx,dot=k.wtx*rx+k.wtz*rz,sg=dot>=0?1:-1,dd=(k.hb+1)/Math.max(.35,Math.abs(dot)),sx=k.x+k.wtx*sg*dd,sz=k.z+k.wtz*sg*dd,yd=dereAt(sx,sz),gy=groundT(sx,sz);
        iste(yd&&isFinite(gy)&&gy<yd.su,'köprü 1 m yanında su kotunun altında zemin yok')}
      return `${DERE.list.length} dere, ${DERE.kopru.length} köprü`});
    let P=[cars[0].x,cars[0].z],P2=[P[0],P[1]-1];bul:for(const u of chains)for(let k=100;k<u.len-200;k+=50){const p=at(u,k),q=at(u,k+6);if(Math.abs(H(...at(u,k+60))-H(...p))<1&&p[0]>X0+400&&p[0]<X1-400&&p[1]>Z0+400&&p[1]<Z1-400){P=p;P2=q;break bul}}// haritanın kenarından uzak, düz bir ana yol
    for(let i=0;i<ARB.length;i++)await dene('Araba: '+ARB[i].ad,()=>{opt.ar=i;opt.rn=undefined;if(pl.car)leave(true);arabaKur();const c=cars[0];let n=0;c.g.traverse(o=>{if(o.isMesh)n+=(o.geometry.index||o.geometry.attributes.position).count/3});iste(c.wh.length==(c.iki?2:4),'tekerlek sayısı yanlış');c.x=P[0];c.z=P[1];c.yaw=Math.atan2(-(P2[0]-P[0]),-(P2[1]-P[1]));c.v=0;place(c,0);enter(c);K.KeyW=1;git(4);const v=c.v*3.6;K.KeyW=0;K.Space=1;git(2);K.Space=0;for(const q of koltukVar(c))iste(koltukYer(c,q).o,'koltuk yeri yok');kopYer(c);leave(true);iste(v>5,'gitmiyor');
      return n>80000?['uyari',Math.round(n/1000)+' bin üçgen, en çok 80 bin olsun']:`4 sn'de ${v.toFixed(0)} km/sa, ${(n/1000).toFixed(1)} bin üçgen`});
    if(KOY)await dene('Görevler',()=>{for(let i=0;i<Q.length;i++){const q=Q[i];if(typeof q[1]=='function')q[1]();const p=q[2]();iste(!p||isFinite(p.x+p.z),(i+1)+'. görevin yeri bozuk')}return Q.length+' görev'});
    if(KOY)await dene('Motor ustası',()=>{opt.ar=0;opt.mod=undefined;const c=arabaKur(),g=c.mot.t;[c.x,c.z]=[USTA.x-3,USTA.z+9];place(c,0);iste(ustaAraba().c==c,'dükkânın önündeki araba tanınmıyor');for(let i=0;i<ARB.length;i++){opt.ar=i;const k=arabaKur();modKoy(k,true);iste(k.mot.t>ARB[i].mot.t*2.9&&!k.modG==!!ARB[i].gizli,ARB[i].ad+' modifiye olmuyor');iste(!i||MODH[i]&&MODH[i][0]<MODH[0][0],ARB[i].ad+' steyşından hızlı ya da js/usta.js içindeki MODH listesinde yok');modKoy(k,false);iste(k.mot==ARB[i].mot,ARB[i].ad+' eski hâline dönmüyor')}});
    await dene('Sesler',async()=>{const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)return['atla','OfflineAudioContext yok'];
      const eAC=AC,eMg=mg,eEng=eng,eAmb=amb,ePl=snd.pl,eNz=snd.noise,eSes=Object.assign({},SES),eVx=SES.vx.slice(),eW=window.AudioContext,eK=window.webkitAudioContext;
      const arg={tone:[440,.25,.2],nz:[.25,.2,1200],pluck:[293.66,0,.35],step:[1],mee:[1],su:[1],carp:[10],korna:[0,.4,.9],kornaAc:[2,.9,0,.4],zil:[.9],havaFreni:[.9],geriVites:[.9],radyoCiz:[true,.6],radyo:[1.2],konus:[.15],sohbet:[.15],usta:[.15]};// sıkıştırıcı ilk anda kısık başlar, düzeyi ölçülenler geç çalar
      const hedef={konus:[.17,.28],sohbet:[.17,.28],usta:[.22,.38]};
      const ek=[['step(toprak)',()=>snd.step(0)],['su(yurume)',()=>snd.su(.35)],['korna(traktor)',()=>snd.korna('traktor',.4,.9)],['korna(taksi)',()=>snd.korna('taksi',.4,.9)]];
      const ks=Object.keys(snd).filter(k=>typeof snd[k]=='function'&&k!='init');let minP=9,maxP=0;
      const sesOlc=async(ad,f,lim)=>{const oac=new OAC(2,88200,44100);AC=null;window.AudioContext=window.webkitAudioContext=function(){return oac};snd.init();mg.gain.value=.7;f();const buf=await oac.startRendering();let pk=0;
        for(let ch=0;ch<buf.numberOfChannels;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i++){const v=d[i];iste(isFinite(v),ad+': sonlu değil');const a=Math.abs(v);if(a>pk)pk=a}}
        iste(pk>=.005&&pk<=.95,`${ad}: tepe ${pk.toFixed(4)} (0,005..0,95 dışında)`);
        if(lim)iste(pk>=lim[0]&&pk<=lim[1],`${ad}: tepe ${pk.toFixed(4)} (${lim[0]}..${lim[1]} hedefi dışında)`);
        minP=Math.min(minP,pk);maxP=Math.max(maxP,pk)};
      try{for(const k of ks)await sesOlc(k,()=>snd[k](...(arg[k]||[])),hedef[k]);for(const[ad,f]of ek)await sesOlc(ad,f)}
      finally{window.AudioContext=eW;window.webkitAudioContext=eK;AC=eAC;mg=eMg;eng=eEng;amb=eAmb;snd.pl=ePl;snd.noise=eNz;Object.assign(SES,eSes);SES.vx=eVx}
      return `${ks.length+ek.length} ses, tepe ${minP.toFixed(3)}–${maxP.toFixed(3)}`});
    // deneme yeri: trafik
    await dene('Trafik',async()=>{
      if(pl.car)leave(true);const eskiT=S.t;S.t=11;
      aracKoy(cars[0],KOY?[9.5,-15.2,-Math.PI/2]:basla());
      const kenar=(x,z,cl,off)=>{const gok=GOB.find(g=>Math.hypot(x-g.x,z-g.z)<g.R+g.w/2+12);
        const uygun=(X,Z)=>!roadAt(X,Z)&&!insideB(X,Z)&&!lakeAt(X,Z)&&(!gok||Math.hypot(X-gok.x,Z-gok.z)>gok.R+gok.w/2+4);
        const y=roadside(x,z,cl,off);if(uygun(y[0],y[1]))return y;
        for(let r=gok?Math.ceil(gok.R+gok.w/2+5):6;r<55;r+=3)for(let i=0;i<16;i++){const X=x+Math.cos(i/16*TAU)*r,Z=z+Math.sin(i/16*TAU)*r;if(uygun(X,Z))return[X,Z,Math.atan2(-(x-X),-(z-Z))]}return y};
      const kutuTr=c=>{const t=boyT[c.g.kind]||boyT.taksi;return{x:c.g.position.x,z:c.g.position.z,yaw:c.g.rotation.y,w:t[0]/2,l:t[1]/2}};
      const kontrol=(ad,gor,minN)=>{
        if(minN)iste(gor.length>=minN,`${ad}: ${gor.length} araç var, en az ${minN} olmalı`);
        for(let i=0;i<gor.length;i++){
          const a=gor[i],p=a.g.position,bA=kutuTr(a);
          iste(isFinite(p.x+p.y+p.z+a.g.rotation.y+a.v),ad+': konum bozuk');
          iste(roadAt(p.x,p.z)||roadAt(p.x,p.z,p.y),`${ad}: (${p.x.toFixed(0)},${p.z.toFixed(0)}) yolun dışında`);
          for(let j=i+1;j<gor.length;j++){
            const b=gor[j],q=b.g.position;if(Math.hypot(p.x-q.x,p.z-q.z)>10)continue;
            const k=kutuKes(bA,kutuTr(b));
            iste(!k||k.d<=.15,`${ad}: ${a.c}:${a.k} ile ${b.c}:${b.k} ${k?k.d.toFixed(2):0} m iç içe`);
          }
        }
      };
      const yerDene=async(ad,x,z,cl,off,minN,sure)=>{
        const y=kenar(x,z,cl,off);tp(y[0],y[1],y[2]);
        for(let s=0;s<20;s++){git(1);if(s%5==4)await bek(0)}
        const gor=traf.filter(c=>c.on&&c.g.visible);kontrol(ad,gor,minN);const n20=gor.length;
        const iz=new Map(),adim=.5;
        for(let s=0;s<sure*2;s++){
          git(adim);if(s%20==19)await bek(0);
          const acik=traf.filter(c=>c.on&&c.g.visible);kontrol(ad,acik,0);
          const var_=new Set();
          for(const c of acik){
            const id=c.c+':'+c.k,p=c.g.position;var_.add(id);
            const r=iz.get(id);
            if(!r)iz.set(id,{x:p.x,z:p.z,t:0});
            else if(Math.hypot(p.x-r.x,p.z-r.z)>1){r.x=p.x;r.z=p.z;r.t=0}
            else{r.t+=adim;iste(r.t<=40,`${ad}: araç ${id} 40 sn'den uzun kıpırdamadı`)}
          }
          for(const id of iz.keys())if(!var_.has(id))iz.delete(id);
        }
        return n20;
      };
      try{
        let cm=KOY?[-4589,1339]:(()=>{const q=places.find(p=>p.t=='town')||places[0];return q?[q.x,q.z]:[pl.x,pl.z]})();
        const gob=GOB.reduce((e,g)=>{const d=Math.hypot(g.x-cm[0],g.z-cm[1]);return d<350&&(!e||d<e[0])?[d,g]:e},null);
        if(gob)cm=[gob[1].x,gob[1].z];
        const cMin=KOY||chains.some(u=>u.cl>0&&cm[0]>=u.x0-800&&cm[0]<=u.x1+800&&cm[1]>=u.z0-800&&cm[1]<=u.z1+800)?6:0;
        const nC=await yerDene('Çarşı',cm[0],cm[1],2,7,cMin,90);
        const aCh=chains.find(u=>u.cl==0&&u.len>1200)||chains.find(u=>u.cl==0);
        const ap=aCh?at(aCh,aCh.len*.5):P;
        const nA=await yerDene('Anayol',ap[0],ap[1],0,12,aCh?6:0,60);
        return `çarşı ${nC} (90 sn), anayol ${nA} araç, ${chains.length} zincir`;
      }finally{S.t=eskiT}
    });
    // deneme yeri: meydan
    if(KOY)await dene('Meydan',()=>{
      iste(Array.isArray(MEYDAN.asik)&&MEYDAN.asik.length>=12,'âşık havuzu eksik');
      for(const q of MEYDAN.asik){iste(q.d.length==3&&q.s.length==3,'dörtlük biçimi bozuk');iste(q.s.filter(x=>x[1]).length==1,'âşık sorusunda tam bir doğru seçenek yok')}
      if(pl.car)leave(true);const b0=free(MEYDAN.x,MEYDAN.z+6,1.2);tp(b0[0],b0[1],0);git(10);
      iste(MEYDAN.kisiler&&MEYDAN.kisiler.length>=(touch?9:16),'meydan kalabalığı eksik');
      for(const k of MEYDAN.kisiler){iste(isFinite(k.x+k.y+k.z),k.ad+' konumu sonlu değil');iste(!insideB(k.x,k.z,k.y+.5),k.ad+' yapı içinde')}
      // yapılar: bGrid'deki iri kutular (meydanın kendi kutuları bunlardan küçük); hiçbir şey 0,4 m'den yakın olamaz
      const yapi=new Set;for(const l of bGrid.values())for(const o of l)if(o.w>2.4&&o.d>2.4&&Math.hypot(o.x-MEYDAN.x,o.z-MEYDAN.z)<90)yapi.add(o);
      const uzak=(x,z)=>Math.min(...[...yapi].map(o=>{const dx=x-o.x,dz=z-o.z,u=Math.abs(dx*o.c-dz*o.s)-o.w,v=Math.abs(dx*o.s+dz*o.c)-o.d;return u<0&&v<0?Math.max(u,v):Math.hypot(Math.max(u,0),Math.max(v,0))}));
      iste(yapi.size,'meydan çevresinde yapı kutusu bulunamadı');
      for(const q of[...MEYDAN.yerler,...MEYDAN.kisiler.map(k=>({ad:k.ad,x:k.x,z:k.z,r:0}))]){const u=uzak(q.x,q.z);iste(u>=.4+q.r-.01,`${q.ad} yapıya değiyor (merkeze göre ${(q.x-MEYDAN.x).toFixed(1)}, ${(q.z-MEYDAN.z).toFixed(1)})`)}
      for(const[ad,n]of[['tezgâh',11],['masa',5],['bank',8],['ağaç',5],['fener',8],['tabure',28]])iste(MEYDAN.yerler.filter(q=>q.ad==ad).length>=n,ad+' eksik, yeri yapıya denk gelmiş olabilir');
      for(const r of MEYDAN.rotalar)r.forEach(([x,z],i)=>{const[a,b]=r[(i+1)%r.length];for(let t=0;t<1;t+=.05)iste(uzak(lerp(x,a,t),lerp(z,b,t))>=.4,'yürüyüş yolu yapıdan geçiyor')});
      for(const ad of['asik','penalti','kilim','kangal']){
        MEYDAN.ac(ad);iste(mode==ad,ad+' etkinliği başlamadı');
        if(ad=='asik'||ad=='kangal'){key('Digit1');git(.2)}
        else if(ad=='penalti'){K.KeyD=1;git(.25);K.KeyD=0;K.Space=1;git(.45);K.Space=0;git(.6)}
        else{git(3.1);key('Digit1');key('ArrowRight');key('Digit2');git(.1)}
        key('Escape');iste(!mode,ad+' sonrası mode boşalmadı');
      }
      iste(!mode&&!busy,'etkinlik sonrası oyun kilitli');
      const p0=free(MEYDAN.x,MEYDAN.z+6,1.5);tp(p0[0],p0[1],0);const x0=pl.x,z0=pl.z;K.KeyW=1;git(1.5);K.KeyW=0;
      const u=Math.hypot(pl.x-x0,pl.z-z0);iste(u>.5&&isFinite(pl.x+pl.y+pl.z),'meydan sonrası oyuncu hareket etmiyor');
      return `${MEYDAN.kisiler.length} kişi, ${MEYDAN.asik.length} dörtlük, 4 etkinlik`;
    });
    if(KOY)await dene('Ortak trafik ve stoplar',async()=>{
      if(pl.car)leave(true);git(.5);iste(traf.length>3,'yolda araç yok');
      // yürütenin listesi karşıda aynı yerleri vermeli
      const L=tagListe(48),yer=new Map(traf.map(c=>[c.c+':'+c.k,[c.x-c.ox,c.z-c.oz]]));while(traf.length)trSil(0);
      const u={off:0,acik:true};TAG.liste={id:'deneme',u,t:performance.now(),al:1,M:new Map(JSON.parse(JSON.stringify(L)).map(r=>[r[0]+':'+r[1],r]))};tagIzle(.016,48);TAG.liste=null;
      let en=0;for(const c of traf){const y=yer.get(c.c+':'+c.k);iste(y,'listede olmayan araç çıktı');en=Math.max(en,Math.hypot(c.x-y[0],c.z-y[1]))}
      iste(traf.length>3&&en<3,'araçlar karşıda başka yerde: '+en.toFixed(1)+' m');
      // stop lambası: gece yanar, frende parlar
      const c=cars[0],t0=S.t;S.t=22;enter(c);git(.5);const g=c.sm.emissiveIntensity;c.v=8;K.Space=1;git(.4);const f=c.sm.emissiveIntensity;K.Space=0;S.t=t0;leave(true);
      iste(g>.15&&f>g*2,`stop lambası yanmıyor: gece ${g.toFixed(2)}, fren ${f.toFixed(2)}`);return `${traf.length} araç, fark ${en.toFixed(1)} m`});
    await dene('Yamaç yolları',async()=>{// enine eğik yamaçta yol düz durmalı, araç yan yatmamalı
      let top=0,egik=0;for(const q of TS.R)for(let i=0;i<q.p.length;i+=3){if(q.K[i]<.9)continue;const[x,z]=q.p[i],e=q.hb*.9,a=H(x+q.N[i][0]*e,z+q.N[i][1]*e),b=H(x-q.N[i][0]*e,z-q.N[i][1]*e);iste(isFinite(a+b)&&a>=H0(x+q.N[i][0]*e,z+q.N[i][1]*e)-1e-3,'yol araziye gömülü');top++;if(Math.abs(a-b)/e/2>.12)egik++}
      if(!top)return'yamaç yolu yok';iste(egik/top<.02,`${egik}/${top} noktada yol yan yatıyor`);
      let en=0;const q=TS.R.filter(q=>q.r.c<3&&q.p.length>60).sort((a,b)=>Math.max(...b.G)-Math.max(...a.G))[0];if(q){for(let i=10;i<q.p.length-10;i+=4){if(q.K[i]<.9)continue;const[x,z]=q.p[i],[a,b]=q.N[i];en=Math.max(en,Math.abs(Math.atan2(yumT(x+a*.75,z+b*.75)-yumT(x-a*.75,z-b*.75),1.5)))}iste(en<.2,`araç ${Math.round(en*57.3)}° yatıyor`)}
      return`${top} nokta, eğik ${egik}, araç en çok ${Math.round(en*57.3)}°`});
    // deneme yeri: isler
    if(KOY)await dene('Açık dünya işleri',async()=>{
      if(pl.car)leave(true);
      const para0=S.money,saat0=S.t,px0=pl.x,pz0=pl.z;
      const yerBak=(ad,x,z,yol)=>{iste(isFinite(x)&&isFinite(z)&&isFinite(groundT(x,z)),ad+': konum bozuk');iste(!lakeAt(x,z)&&!dereAt(x,z),ad+': su içinde');iste(!insideB(x,z),ad+': yapı içinde');if(!yol)iste(!roadAt(x,z),ad+': yol içinde')};
      iste(IS.panolar.length==2,'2 iş panosu yok');for(const p of IS.panolar)yerBak(p.ad,p.x,p.z);
      iste(IS.alici,'pazar alıcısı yok');yerBak('Pazarcı',IS.alici.x,IS.alici.z);
      iste(IS.balikN.length==9,'9 balık noktası yok');IS.balikN.forEach((b,i)=>{yerBak('Balık '+(i+1),b.x,b.z);iste(isFinite(b.wx+b.wz+b.wy),'balık su noktası bozuk')});
      iste(IS.madN.length==60,'60 madımak yok');IS.madN.forEach((m,i)=>yerBak('Madımak '+(i+1),m.x,m.z));
      iste(IS.kap,'kaplıca yok');yerBak('Kaplıca',IS.kap.x,IS.kap.z);
      iste(IS.parkur&&IS.parkur.kapilar.length==12,'12 kapılı parkur yok');yerBak('Parkur başı',IS.parkur.bx,IS.parkur.bz);
      IS.parkur.kapilar.forEach((k,i)=>iste(isFinite(k.x+k.z+k.y),'kapı '+(i+1)+' bozuk'));
      iste(IS.parkur.bronz>IS.parkur.gumus&&IS.parkur.gumus>IS.parkur.altin,'parkur süre sırası bozuk');
      // 1. Kurye: başlat, ilerlet, teslim et, vazgeç
      iste(IS.kuryeTek.length==3,'3 kurye işi yok');
      isKuryeBasla(IS.kuryeTek[0]);iste(IS.etkin=='kurye'&&IS.hedef,'kurye başlamadı');
      yerBak('Kurye alıcısı',IS.kurye.rx,IS.kurye.rz);
      const s0=IS.kurye.kalan;git(.3);iste(IS.kurye.kalan<s0,'kurye sayacı işlemiyor');
      isParkurBasla();iste(IS.etkin=='kurye','aynı anda iki iş başladı');
      const p1=S.money;isKuryeTeslim();while(dlg)nextLine();iste(S.money>p1&&!IS.etkin,'kurye teslimi çalışmadı');
      isKuryeBasla(IS.kuryeTek[0]);isVazgec(true);iste(!IS.etkin,'kurye vazgeçmedi');
      // 2. Balık: başlat, vur, çek, yakala ve PAZAR'da sat
      tp(IS.balikN[0].x,IS.balikN[0].z,0);isBalikBasla(IS.balikN[0]);iste(IS.etkin=='balik'&&mode=='balik','balık başlamadı');
      IS.balik.t=.01;git(.1);iste(IS.balik.faz=='vurdu','balık vurmadı');
      isTus('KeyE');iste(IS.balik.faz=='cek','balık çekmeye geçmedi');
      IS.balik.ger=.5;IS.balik.iler=.99;git(.2);iste(!IS.etkin&&!mode&&(S.f.is.balik||[]).length>0,'balık yakalanmadı');
      iste(Array.isArray(window.PAZAR)&&window.PAZAR.length>=2,'PAZAR kaydı yok');
      const p2=S.money;isBalikSat();iste(S.money>p2&&!S.f.is.balik.length,'balık satılmadı');
      // 3. Madımak: topla, 1 oyun günü sonra yeniden çık, sat
      isMadTopla(0);iste(!isMadVar(0)&&(S.f.is.mad||0)>=1,'madımak toplanmadı');
      IS.gun+=1.05;isMadYenile();iste(isMadVar(0),'madımak yeniden çıkmadı');
      const p3=S.money;isMadSat();iste(S.money>p3&&!S.f.is.mad,'madımak satılmadı');
      // 4. Yolda kalanlar: akü, lastik, yolcu
      iste(isYoldaCikar('aku'),'akü olayı çıkmadı');yerBak('Yolda kalan',IS.yolda.x,IS.yolda.z);
      cars[0].x=IS.yolda.x+2;cars[0].z=IS.yolda.z;place(cars[0],0);isYoldaKonus();while(dlg)nextLine();iste(IS.yolda.faz=='bitti'&&!IS.etkin,'akü yardımı bitmedi');isYoldaKaldir();
      iste(isYoldaCikar('lastik'),'lastik olayı çıkmadı');isYoldaKonus();while(dlg)nextLine();iste(mode=='lastik','lastik oyunu açılmadı');
      for(let i=0;i<4;i++){IS.yolda.pos=.5;isTus('KeyE')}while(dlg)nextLine();iste(!mode&&!IS.etkin,'lastik bitmedi');isYoldaKaldir();
      iste(isYoldaCikar('yolcu'),'yolcu olayı çıkmadı');isYoldaKonus();while(dlg)nextLine();iste(IS.etkin=='yolda'&&IS.yolda.faz=='gotur','yolcu başlamadı');
      isVazgec(true);isYoldaKaldir();iste(!IS.etkin,'yolcu vazgeçmedi');
      // odada aynı yolda kalan: bildirimden kurulan, bildirenle aynı olmalı
      iste(isYoldaCikar('lastik'),'ikinci lastik olayı çıkmadı');{const Y=IS.yolda,b={},o=[Y.no,Y.x,Y.z,Y.tip,Y.ad];isYoldaYaz(b);const k=JSON.parse(JSON.stringify(b.yk));iste(isYoldaGec(k),'yolda kalan bildirimi bozuk');isYoldaKaldir();const c={};isYoldaYaz(c);iste(!c.yk,'kalkan olay bildiriliyor');
        isYoldaKoy(k[0],k[1],k[2],k[3],YK_TIP[k[4]],YK_AD[k[5]]);iste(Y.no==o[0]&&Math.hypot(Y.x-o[1],Y.z-o[2])<.02&&Y.tip==o[3]&&Y.ad==o[4],'yolda kalan karşıda farklı');isYoldaSil(k[0]);iste(!Y.on,'bırakılan yolcunun aracı kalkmadı');IS.yoldaSon.clear()}
      // 5. Sürü geçişi: TRDUR, sabır ve korna
      iste(isSuruCikar(true),'sürü çıkmadı');const S2=IS.suru;S2.u=0;const sh=Math.atan2(-S2.tx,-S2.tz);
      const lim=Math.min(...(window.TRDUR||[]).map(f=>f(S2.cx-S2.tx*10,S2.cz-S2.tz*10,sh,10)));iste(lim===0,'TRDUR trafiği durdurmadı');
      tp(S2.cx-S2.tx*10,S2.cz-S2.tz*10,sh);S2.sabir=9.9;git(.2);iste(S2.selam,'çoban selam vermedi');
      cars[0].x=pl.x;cars[0].z=pl.z;place(cars[0],0);enter(cars[0]);K.KeyH=1;git(.1);K.KeyH=0;git(.05);leave(true);iste(S2.hizK>2,'korna sürüyü hızlandırmadı');
      isSuruBit();iste(!IS.suru.on,'sürü kapanmadı');
      // 6. Akçaağıl kaplıcası
      S.money=Math.max(S.money,100);const st0=S.t;isKaplicaGir();for(let i=0;i<50&&(busy||IS.hizB<=0);i++)await bek(50);
      iste(IS.hizB>500&&pl.hizK>1.1,'kaplıca hız etkisi yok');
      if(!ODA)iste(Math.abs(((S.t-st0+24)%24)-2)<.25,'kaplıca saati 2 saat ilerletmedi');
      IS.hizB=0;pl.hizK=1;
      // 7. Barajın yolu süre denemesi
      isParkurBasla();iste(IS.etkin=='parkur','parkur başlamadı');
      for(const k of IS.parkur.kapilar){pl.x=IS.parkur.px=k.x;pl.z=IS.parkur.pz=k.z;pl.y=k.y;git(.05)}
      iste(!IS.etkin&&isFinite(S.f.is.parkur),'parkur bitmedi');
      isParkurBasla();isVazgec(true);
      while(dlg)nextLine();if(!$('men').classList.contains('hid'))closeMenu();busy=false;mode=null;
      iste(!IS.etkin&&!IS.hedef&&!IS.suru.on&&!IS.yolda.on,'sonunda etkin iş kaldı');
      S.money=para0;S.t=saat0;tp(px0,pz0,0);
      return`${IS.panolar.length} pano, ${IS.balikN.length} balık, ${IS.madN.length} madımak, ${IS.parkur.kapilar.length} kapı (${isVir(IS.parkur.km)} km)`;
    });
    // deneme yeri: kavsak
    await dene('Kavşaklar',()=>{
      iste(KAV.hazir&&KAV.dugum.length,'kavşak kurulmadı');
      for(const d of KAV.dugum){
        iste(d.poly.length>=3&&d.poly.every(q=>isFinite(q[0]+q[1])),'kavşak çokgeninde bozuk nokta');
        iste(!KAV.kendiKeser(d.poly),'kendini kesen kavşak çokgeni var');
        iste(roadAt(d.x,d.z),'kavşak merkezinde roadAt boş');
        iste(isFinite(groundT(d.x,d.z)),'kavşak merkezinde zemin kotu bozuk');
      }
      for(const b of KAV.barKutu){
        const n=Math.max(2,Math.ceil(b.w*2/1.5));
        for(let i=0;i<=n;i++){const u=lerp(-b.w,b.w,i/n);for(const v of[-b.d,0,b.d]){const x=b.x+u*b.c+v*b.s,z=b.z-u*b.s+v*b.c,o=insideB(x,z);iste(!roadAt(x,z),'bariyer kutusu yol asfaltının içinde');iste(!o||o.bar,'bariyer binanın içinde')}}
      }
      for(const p of KAV.dikili){const o=insideB(p.x,p.z);iste(!roadAt(p.x,p.z),'levha ya da ışık direği yolun içinde: '+(p.x|0)+','+(p.z|0));iste(!o||o.bar,'levha ya da ışık direği binanın içinde: '+(p.x|0)+','+(p.z|0))}
      for(const b of KAV.boya){const r=roadAt(b.x,b.z);iste(r&&r[5]<3,b.tip+' boyası asfalt dışında: '+(b.x|0)+','+(b.z|0))}
      if(KOY){
        const ada=KAV.ada.filter(a=>Math.hypot(a.cx+565,a.cz-1115)<60).length,isikli=KAV.kume.filter(k=>k.isikli).length;
        iste(ada>=4,'büyük kavşakta yalnız '+ada+' ada');iste(isikli>=4&&isikli<=14,'ışıklı kavşak sayısı '+isikli);
      }
      if(KOY){
        if(pl.car)leave(true);
        const obs=free(-565,1115,3);tp(obs[0],obs[1],0);
        const dur=new Map();let enUzun=0;
        for(let i=0;i<3600;i++){
          frame(1/60);
          for(const o of traf){
            if(!o.on)continue;const p=o.g.position;
            if(Math.hypot(p.x+565,p.z-1115)>140)continue;
            const k=o.c+','+o.k;
            if(o.v<.5){const s=(dur.get(k)||0)+1/60;dur.set(k,s);if(s>enUzun)enUzun=s}else dur.set(k,0);
          }
        }
        iste(enUzun<=80,'kavşakta bir araç '+enUzun.toFixed(1)+' sn durdu');
        // Yeniköy yolundan duble yola 40 km/sa ile çıkış: hiçbir şeye çarpmamalı
        const yak=KAV.dugum.filter(d=>Math.hypot(d.x+565,d.z-1115)<75);
        let sec=null,enS=-1e9;
        for(const d of yak)for(const k of d.kol){
          if(k.uz>-.25||k.avail<15)continue;
          const s=(k.c>0?1000:0)-k.uz*200+Math.min(k.avail,80);
          if(s>enS){enS=s;sec={d,k}}
        }
        iste(sec,'Yeniköy-Solak kolu bulunamadı');
        const{d,k}=sec,r=k.r,sBas=clamp(k.s0+k.dir*Math.min(k.avail-2,k.kes+22),0,r._tot);
        const pt=s=>{s=clamp(s,0,r._tot);const L=r._L,p=r.p;let a=0,b=L.length-1;while(b-a>1){const m=a+b>>1;L[m]<=s?a=m:b=m}const t=(s-L[a])/((L[b]-L[a])||1);return[lerp(p[a][0],p[b][0],t),lerp(p[a][1],p[b][1],t)]};
        const p0=pt(sBas),p1=pt(sBas-k.dir*6),c=cars[0];
        const cik=d.kol.filter(q=>q!=k).sort((a,b)=>(b.ux*(-k.ux)+b.uz*(-k.uz))-(a.ux*(-k.ux)+a.uz*(-k.uz)))[0];
        for(let i=traf.length-1;i>=0;i--){const o=traf[i];if(Math.hypot(o.g.position.x+565,o.g.position.z-1115)<70){o.on=false;o.g.visible=false;TRH[o.y].push(o.g);traf.splice(i,1)}}
        c.x=p0[0];c.z=p0[1];c.yaw=Math.atan2(-(p1[0]-p0[0]),-(p1[1]-p0[1]));c.v=40/3.6;c.st=c.kx=c.kz=c.kw=0;place(c,0);enter(c);
        try{
          let carp=0,sI=sBas;
          for(let i=0;i<180;i++){
            sI=clamp(sI-k.dir*c.v/60,0,r._tot);
            const hd=Math.hypot(c.x-d.x,c.z-d.z)>6?pt(sI-k.dir*7):(cik?[d.x+cik.ux*18,d.z+cik.uz*18]:[d.x-k.ux*14,d.z-k.uz*14]);
            const df=wrap(Math.atan2(-(hd[0]-c.x),-(hd[1]-c.z))-c.yaw);
            K.KeyA=df>.06?1:0;K.KeyD=df<-.06?1:0;K.KeyW=c.v<40/3.6?1:0;
            frame(1/60);
            for(const o of[-1,1]){const q={x:c.x-Math.sin(c.yaw)*c.L*.33*o,z:c.z-Math.cos(c.yaw)*c.L*.33*o};if(pushOut(q,c.Wd*.55,c.y))carp=1}
          }
          iste(!carp,'Yeniköy yolundan duble yola çıkarken engele çarptı');
          iste(Math.hypot(c.x-p0[0],c.z-p0[1])>22,'araba kavşağa çıkamadı');
        }finally{K.KeyW=K.KeyA=K.KeyD=0;leave(true)}
      }
      return `${KAV.dugum.length} kavşak, ${KAV.kume.length} küme, ${KAV.ada.length} ada, ${KAV.isik.length} ışık, ${KAV.barKutu.length} bariyer`;
    });
    await dene('Menü ve harita',()=>{pause();iste($('men').querySelectorAll('button').length>4,'menü boş');closeMenu();mapToggle();mapToggle();busy=false});
    await dene('Şehirler arası',()=>{
      const sh=sehirHedef();if(!sh.length)return['atla','hedef şehir yok'];
      const k=sh[0],h=BOLGELER[k],para0=S.money,arac0=pl.car;
      try{
        iste(DUR.length&&DUR[0],'otogar durağı yok');
        const p=free(DUR[0].sx,DUR[0].sz,1.2);
        iste(isFinite(p[0]+p[1])&&!insideB(p[0],p[1]),'otogar varış yeri yapı içinde');
        const fi=biletFiyat(k),bn=benzin(cars[0],k);
        iste(fi>0&&bn>0,`fiyat bozuk: bilet ${fi}, benzin ${bn}`);
        if(pl.car)leave(true);
        if(cars[2]&&cars[2].kind=='bisiklet'){enter(cars[2]);iste(!cikisTeklif(),'bisikletle şehirlerarası çıkış açılıyor');leave(true)}
        KOY?otoMenu(DUR[0]):sehirMenu(DUR[0]);
        const b1=[...$('men').querySelectorAll('button')].map(q=>q.textContent);closeMenu();
        iste(b1.some(t=>t.includes(h.ad)&&t.includes(`bilet ${fi} ₺`)),'otobüs menüsünde bilet yazısı yok');
        enter(cars[0]);yolMenu();
        const b2=[...$('men').querySelectorAll('button')].map(q=>q.textContent);closeMenu();leave(true);
        iste(b2.some(t=>t.includes(h.ad)&&t.includes(`benzin ${bn} ₺`)),'yol menüsünde benzin yazısı yok');
        S.money=bn+100;iste(!benzinOde(bn)&&S.money==100,'parası yeten benzin düşümü yanlış');
        S.money=Math.max(0,bn-50);iste(benzinOde(bn)&&S.money==0,'parası yetmeyen benzin düşümü yanlış');
        return `${h.ad}: bilet ${fi} ₺, benzin ${bn} ₺`;
      }finally{if(!$('men').classList.contains('hid'))closeMenu();if(pl.car&&pl.car!=arac0)leave(true);if(arac0&&pl.car!=arac0)enter(arac0);S.money=para0;busy=false}
    });
    await dene('Yola oturma ve otoban çıkışı',()=>{
      const c=cars[0],arac0=pl.car,eski=[c.x,c.z,c.yaw,c.v,c.koyde],px0=pl.x,pz0=pl.z,pyaw0=pl.yaw,ck0=cikisKilit;
      try{
        // (a) en dik ana yol parçasında 50 m/s ile 3 sn sür
        let enU=null,enK=0,enEg=-1;
        for(const u of chains){if(u.cl!=0||u.len<220)continue;for(let k=30;k<u.len-180;k+=40){const p0=at(u,k),p1=at(u,k+150);if(p0[0]<X0+250||p0[0]>X1-250||p0[1]<Z0+250||p0[1]>Z1-250||p1[0]<X0+250||p1[0]>X1-250||p1[1]<Z0+250||p1[1]>Z1-250)continue;const eg=Math.abs(groundT(p1[0],p1[1])-groundT(p0[0],p0[1]));if(eg>enEg){enEg=eg;enU=u;enK=k}}}
        iste(enU,'dik ana yol bulunamadı');
        const p0=at(enU,enK),p1=at(enU,enK+8);
        aracKoy(c,[p0[0],p0[1],Math.atan2(-(p1[0]-p0[0]),-(p1[1]-p0[1]))]);c.v=50;if(pl.car!=c){if(pl.car)leave(true);enter(c)}
        let enFark=0,sI=enK,enYer='';
        for(let i=0;i<180;i++){
          sI=Math.min(enU.len-2,sI+50/60);const hd=at(enU,Math.min(enU.len-1,sI+12)),df=wrap(Math.atan2(-(hd[0]-c.x),-(hd[1]-c.z))-c.yaw);
          K.KeyA=df>.04?1:0;K.KeyD=df<-.04?1:0;c.v=50;frame(1/60);
          const s=Math.sin(c.yaw),k=Math.cos(c.yaw),L=c.wb/2,zm=(groundT(c.x-s*L,c.z-k*L,c.y)+groundT(c.x+s*L,c.z+k*L,c.y))/2;
          if(Math.abs(c.y-zm)>enFark){enFark=Math.abs(c.y-zm);enYer=Math.round(c.x)+','+Math.round(c.z)}
        }
        K.KeyA=K.KeyD=0;iste(enFark<=.12,`yoldan sapma ${(enFark*100).toFixed(1)} cm (>12 cm) ${enYer}`);
        let not=`sapma ${(enFark*100).toFixed(1)} cm`;
        // (b) KOY'da çıkışa 600 m kala 60 m/s ile sür
        if(KOY&&CIKIS){
          const hx=CIKIS.x+Math.sin(CIKIS.r)*600,hz=CIKIS.z+Math.cos(CIKIS.r)*600;
          let cu=null,cs=0,cd=1e9,dir=1;
          for(const u of chains){if(u.cl!=0)continue;for(let s=20;s<u.len-20;s+=20){const q=at(u,s),d=Math.hypot(q[0]-hx,q[1]-hz);if(d<cd){cd=d;cu=u;cs=s}}}
          iste(cu,'çıkış yolu bulunamadı');
          const qa=at(cu,Math.max(0,cs-8)),qb=at(cu,Math.min(cu.len,cs+8));
          dir=Math.hypot(qb[0]-CIKIS.x,qb[1]-CIKIS.z)<Math.hypot(qa[0]-CIKIS.x,qa[1]-CIKIS.z)?1:-1;
          const q0=at(cu,cs),q1=at(cu,clamp(cs+dir*8,0,cu.len));
          cikisKilit=false;aracKoy(c,[q0[0],q0[1],Math.atan2(-(q1[0]-q0[0]),-(q1[1]-q0[1]))]);c.v=60;
          let sinir=false,acildi=false,sC=cs;
          for(let i=0;i<1500;i++){
            sC=clamp(sC+dir*Math.max(c.v,1)/60,0,cu.len);const hd=at(cu,clamp(sC+dir*14,0,cu.len)),df=wrap(Math.atan2(-(hd[0]-c.x),-(hd[1]-c.z))-c.yaw);
            K.KeyW=1;K.KeyA=df>.04?1:0;K.KeyD=df<-.04?1:0;frame(1/60);
            if(c.x<=X0+60.5||c.x>=X1-60.5||c.z<=Z0+60.5||c.z>=Z1-60.5)sinir=true;
            if(!$('men').classList.contains('hid')){acildi=true;break}
          }
          K.KeyW=K.KeyA=K.KeyD=0;
          iste(!sinir,'araç harita sınırına değdi');iste(acildi,'çıkış menüsü açılmadı');closeMenu();
          not+=', çıkış tamam';
        }
        // (c) KOY dışında: varis ve koyde araçlar
        if(!KOY){
          if(BOLGE.varis){
            const[vx,vz]=BOLGE.varis,m=places.find(p=>p.n=='İzmit')||places.find(p=>p.t=='town')||places[0];
            iste(roadAt(vx,vz),'varis yolda değil');iste(!insideB(vx,vz),'varis bina içinde');
            if(m)iste(Math.hypot(vx-m.x,vz-m.z)<6000,'varis merkeze 6 km\'den uzak');
          }
          for(const k of cars)if(k.koyde){iste(!k.g.visible,k.name+' koyde ama görünür');iste(!k.T||!k.T.g.visible,k.name+' dorsesi koyde ama görünür')}
          not+=', varış ve koyde tamam';
        }
        return not;
      }finally{K.KeyW=K.KeyA=K.KeyD=0;if(!$('men').classList.contains('hid'))closeMenu();cikisKilit=ck0;if(eski[4])aracGizle(c,0);else{aracKoy(c,[eski[0],eski[1],eski[2]]);c.v=eski[3]}if(pl.car&&pl.car!=arac0)leave(true);if(arac0&&pl.car!=arac0)enter(arac0);if(!arac0)tp(px0,pz0,pyaw0);busy=false}
    });
    await dene('Son kalınan yer',()=>{
      const c=cars[0],arac0=pl.car,eski=[c.x,c.z,c.yaw,c.v,c.koyde],px0=pl.x,py0=pl.y,pz0=pl.z,pyaw0=pl.yaw;
      try{
        if(pl.car)leave(true);
        const y0=roadside(P[0],P[1],2,5);tp(y0[0],y0[1],1.2);git(.1);
        const ky=yerim();iste(ky&&ky.a==-1&&Array.isArray(ky.p),'yaya yerim() bozuk');
        tp(y0[0]+25,y0[1]+25,0);
        iste(yerKoy(ky),'yaya geri yükleme başarısız');
        const dy=Math.hypot(pl.x-ky.p[0],pl.z-ky.p[2]);
        iste(!pl.car&&dy<1,`yaya konum farkı ${dy.toFixed(2)} m`);
        aracKoy(c,[P[0],P[1],Math.atan2(-(P2[0]-P[0]),-(P2[1]-P[1]))]);enter(c);git(.1);
        const ka=yerim();iste(ka&&ka.a==0&&Array.isArray(ka.c),'araçta yerim() bozuk');
        leave(true);aracKoy(c,[P[0]+25,P[1]+25,0]);tp(P[0]+30,P[1]+30,0);
        iste(yerKoy(ka),'araçta geri yükleme başarısız');
        const da=Math.hypot(pl.x-ka.c[0],pl.z-ka.c[2]);
        iste(pl.car==c&&da<1,`araçta konum farkı ${da.toFixed(2)} m`);
        return `yaya ${dy.toFixed(2)} m, araçta ${da.toFixed(2)} m`;
      }finally{if(pl.car&&pl.car!=arac0)leave(true);if(eski[4])aracGizle(c,0);else{aracKoy(c,[eski[0],eski[1],eski[2]]);c.v=eski[3]}if(arac0&&pl.car!=arac0)enter(arac0);if(!arac0){tp(px0,pz0,pyaw0);pl.y=py0}}
    });
    await dene('Işınlanma yok, sıkışan kurtulur',()=>{
      const c=cars[0],arac0=pl.car,eski=[c.x,c.z,c.yaw,c.koyde],px0=pl.x,py0=pl.y,pz0=pl.z,yaw0=pl.yaw;
      try{
        iste(typeof eveDon+typeof yaninaGit+typeof arabaCagir+typeof traktorGetir=='undefinedundefinedundefinedundefined','ışınlanma işlevi duruyor');
        if(pl.car)leave(true);const x0=pl.x,z0=pl.z,ax=c.x,az=c.z;key('KeyG');iste(c.x==ax&&c.z==az&&pl.x==x0&&pl.z==z0,'G tuşu bir şeyi taşıdı');
        const yol=roadside(P[0],P[1],2,0);aracKoy(c,[P[0],P[1],Math.atan2(-(P2[0]-P[0]),-(P2[1]-P[1]))]);tp(yol[0]+30,yol[1]+30,0);
        iste(!aracSikisik(c),'yoldaki araba sıkışmış sayıldı');
        let b=null;for(const l of bGrid.values()){b=l.find(o=>o.w>3&&o.d>3&&!o.bar&&!o.kop&&Math.abs(o.y-groundT(o.x,o.z))<1.5&&o.x>X0+300&&o.x<X1-300&&o.z>Z0+300&&o.z<Z1-300&&!roadAt(o.x,o.z));if(b)break}
        iste(b,'deneme için yapı bulunamadı');aracKoy(c,[b.x,b.z,0]);iste(aracSikisik(c),'yapının içindeki araba sıkışmış sayılmadı');
        const q=kurtarYeri(c);if(q){const m=Math.hypot(q[0][0]-b.x,q[0][1]-b.z);iste(m<=12.01,'kurtarma '+m.toFixed(0)+' m taşıyor');aracKoy(c,q[0],q[1]);iste(!aracSikisik(c),'kurtarılan araba hâlâ sıkışık')}
        tp(c.x+2.5,c.z,0);iste(!kurtarMenu().length||yayaSikisik(),'sıkışmamışken kurtarma çıkıyor');
        return q?'yapı içinden çıktı':'yapının 12 m yakınında boş yer yok'
      }finally{if(eski[3])aracGizle(c,0);else aracKoy(c,[eski[0],eski[1],eski[2]]);if(arac0)enter(arac0);else{tp(px0,pz0,yaw0);pl.y=py0}}
    });
    if(!KOY)await dene('Tüneller',()=>{
      const L=window.OTOYOL&&OTOYOL.hazir?OTOYOL.tunelL:[];if(!L.length)return['atla','tünel yok'];
      const nok=(t,s)=>{const st=t.st;let i=0;while(i<st.length-2&&st[i+1].s<s)i++;const A=st[i],B=st[i+1],f=clamp((s-A.s)/(B.s-A.s||1),0,1);return{x:lerp(A.x,B.x,f),z:lerp(A.z,B.z,f),y:lerp(A.y,B.y,f)}};
      for(const t of L){let y=t.st[0].y;for(let s=0;s<=t.tot;s+=3){const q=nok(t,s),g=groundT(q.x,q.z,y+.3);iste(Math.abs(g-y)<.35,`zemin kopuk: ${s.toFixed(0)}. m, ${(g-y).toFixed(2)} m`);y=g;iste(!pushOut({x:q.x,z:q.z},.5,y),`tünel içinde engel: ${s.toFixed(0)}. m`)}
        const o=nok(t,t.tot/2);iste(groundT(o.x,o.z)-o.y>=5,'tünelin ortasında dağ yok')}
      const t=L.reduce((a,b)=>b.tot>a.tot?b:a),arac0=pl.car,px0=pl.x,pz0=pl.z,py0=pl.y,pyaw0=pl.yaw;if(arac0)leave(true);
      const c=cars[0],eski=[c.x,c.z,c.yaw,c.v];
      try{const a=nok(t,2),b=nok(t,10);c.x=a.x;c.z=a.z;c.y=a.y;c.yaw=Math.atan2(-(b.x-a.x),-(b.z-a.z));c.v=0;place(c,0);enter(c);
        let s=2;for(let i=0;i<4000&&s<t.tot-15;i++){while(traf.length)trSil(0);const h=nok(t,s+8);c.yaw=Math.atan2(-(h.x-c.x),-(h.z-c.z));c.v=25;git(.1);for(let q=nok(t,s+1);s<t.tot&&Math.hypot(q.x-c.x,q.z-c.z)<Math.hypot(nok(t,s).x-c.x,nok(t,s).z-c.z);q=nok(t,s+1))s++}
        iste(s>=t.tot-15,`araba tünelde ilerleyemedi: ${s.toFixed(0)}/${t.tot.toFixed(0)} m`);iste(OTOYOL.tunelKot(c.x,c.z,c.y)!==null,'araba tünelden çıktı ya da düştü')
      }finally{c.v=0;if(pl.car)leave(true);[c.x,c.z,c.yaw]=eski;c.y=groundT(c.x,c.z);place(c,0);c.v=eski[3];if(arac0)enter(arac0);else{tp(px0,pz0,pyaw0);pl.y=py0}}
      return L.length+' tünel'});
    await dene('Gece, kış',()=>{const t=S.t,w=S.winter;S.t=23;S.winter=true;git(.3);ciz();S.t=t;S.winter=w;git(.3);ciz()});
    await dene('Akıcılık',async()=>{const n=[];let l=performance.now();for(let i=0;i<60;i++)await new Promise(r=>{let b=0;const g=()=>{if(b++)return;const t=performance.now();n.push(t-l);l=t;r()};requestAnimationFrame(g);setTimeout(g,1000)});n.sort((a,b)=>a-b);const m=n[30];return m>40?['uyari',`saniyede ${Math.round(1000/m)} kare, düşük`]:`saniyede ${Math.round(1000/m)} kare`});
  }
  await dene('Şehir listesi',async()=>{const kod=new Set;for(const k in BOLGELER){const b=BOLGELER[k];iste(/^[a-z0-9]+$/.test(k),k+': ad yalnız küçük harf ve rakam olsun');for(const a of['ad','alt','kod','yer','harita'])iste(b[a],k+': "'+a+'" eksik');iste(/^[A-Z0-9]{2}$/.test(b.kod)&&!kod.has(b.kod),k+': kod iki büyük harf ve benzersiz olmalı');kod.add(b.kod);for(const d of[b.harita,b.ek])if(d)iste((await fetch(d,{method:'HEAD'})).ok,k+': '+d+' bulunamadı')}return Object.keys(BOLGELER).length+' şehir'});
  await dene('Online sunucu',async()=>await onVar()?'çalışıyor':['atla','PHP olmadığı için denenmedi']);
  localStorage.setItem('yenikoy-ayar',eski);
  const h=sonuc.filter(s=>s[0]=='hata').length;bas.textContent=h?h+' sorun var':'Hepsi çalışıyor';bas.style.color=h?'#ff8a7a':'#7fe0a0';TEST.bitti=true;TEST.sonuc=sonuc;
  const d=el('div','','display:flex;flex-wrap:wrap;gap:8px;margin-top:12px'),dug=(t,f)=>{const b=el('button',t,'font-size:17px;min-height:42px;padding:0 13px');b.onclick=f;d.append(b)},ad=k=>location.pathname+'?'+(k=='yenikoy'?'':'bolge='+k+'&');
  dug('Oyunu aç',()=>location.href=ad(BID).slice(0,-1));dug('Tekrar dene',()=>location.reload());for(const k in BOLGELER)if(k!=BID)dug('Dene: '+BOLGELER[k].ad,()=>location.href=ad(k)+'test');dug('Sonucu kopyala',()=>navigator.clipboard.writeText(bas.textContent+'\n'+sonuc.map(s=>({ok:'✓',hata:'✗',uyari:'!',atla:'–'})[s[0]]+' '+s[1]+(s[2]?': '+s[2]:'')).join('\n')+'\n'+navigator.userAgent));kutu.append(d);kutu.scrollTop=h?0:1e9;document.exitPointerLock?.()})()}
