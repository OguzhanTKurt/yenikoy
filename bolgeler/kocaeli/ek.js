// Kocaeli bölgesine özel içerik ve inceleme yardımcıları.
// Konsolda YER() yazarak bulunduğun noktanın enlem/boylam ve GLB yerleştirme komutunu alabilirsin;
// ayrıca GIT('saat kulesi') veya GIT(40.7628, 29.9196) ile doğrudan istediğin önemli yapıya ışınlanabilirsin.
'use strict';
function bolgeKur(){
  // KOSTÜ kampüsü ve çevresi (sıra önemli; olmayan parça atlanır)
  for(const f of['kostuKur','kostuIc','mahalleKur','kostuNpcKur','tavusKur'])try{window[f]?.()}catch(e){console.error(f,e)}
  const kx=111320*Math.cos(W.o[0]*Math.PI/180);
  // Başlangıç aracını İzmit merkezde tramvaya yakın temiz bir yola yerleştir
  if(!GELDI&&cars[0]){
    const y=roadside(1350,-90,2,4);
    aracKoy(cars[0],[y[0],y[1],y[2]]);
  }
  // Yalnız yerel geliştirmede konum ve ışınlanma yardımcıları
  if(YEREL){
    window.YER=()=>{
      const enlem=+(W.o[0]-pl.z/111132).toFixed(6),boylam=+(W.o[1]+pl.x/kx).toFixed(6);
      const zAd=['Doğa/Tarla','Köy','Banliyö','Şehir Merkezi','Sanayi/Ticari','Park'][zoneAt(pl.x,pl.z)]||'?';
      const komut=`python3 araclar/glb_hazirla.py kocaeli model.glb --enlem ${enlem} --boylam ${boylam} --arazi-kes --tampon 2.5`;
      console.log({enlem,boylam,x:+pl.x.toFixed(1),z:+pl.z.toFixed(1),yukseklik:+pl.y.toFixed(1),bolgeSinifi:zAd,glbKomutu:komut});
      return komut;
    };
    window.GIT=(a,b)=>{
      let x,z;
      if(typeof a=='number'&&typeof b=='number'){
        if(Math.abs(a)<=90&&Math.abs(b)<=180){x=(b-W.o[1])*kx;z=-(a-W.o[0])*111132}else{x=a;z=b}
      }else if(typeof a=='string'){
        const q=a.toLocaleLowerCase('tr');
        const d=(TRAM.duraklar||[]).find(o=>o.ad.toLocaleLowerCase('tr').includes(q))||places.find(o=>o.n.toLocaleLowerCase('tr').includes(q));
        if(!d){console.warn('Bulunamadı:',a);return}
        x=d.x;z=d.z;
      }else return;
      const y=free(x,z,2);
      if(pl.car){aracKoy(pl.car,[y[0],y[1],pl.car.yaw]);pl.x=y[0];pl.z=y[1];pl.y=pl.car.y}
      else tp(y[0],y[1]);
      toast(`Konuma gidildi (${Math.round(x)}, ${Math.round(z)})`,'n',2400);
    };
  }
}
