// Bölgeye özel içerik. bolgeKur() dünya kurulduktan sonra bir kez çağrılır.
// Oyundaki her işlev burada kullanılabilir; en çok lazım olanlar:
//   sign(x,z,'YAZI',açı)                 yol tabelası
//   person({m:'erkek'})                  insan: erkek, erkek2, gelin, gelin2, huseyin...
//   it(new V3(x,y,z),'Yazı',işlev,uzaklık)   yanına gelince E ile çalışan iş
//   talk('Ad',['Cümle 1','Cümle 2'])     konuşma
//   mesh(liste), bx, cy, sp              kutu, silindir, küreden model
//   boxCollider(x,z,en,boy,açı,y,yükseklik)  içinden geçilmesin
//   anim.push(t=>{...})                  her karede çalışır
'use strict';
function bolgeKur(){
  const[x0,z0]=basla(),[x,z,r]=roadside(x0+120,z0,2,3);
  sign(x,z,'ÖRNEK KASABA 7',r+Math.PI);
  const k=person({m:'erkek'}),px=x+3,pz=z+2,y=H(px,pz);k.position.set(px,y,pz);k.rotation.y=r+Math.PI;scene.add(k);anim.push(()=>k.an.update(dt));
  it(new V3(px,y+1.4,pz),'Yolcuyla konuş',()=>talk('Yolcu',['Hoş geldin, burası daha yapım aşamasında.','Kasabayı sen kuracaksın.']),2.4);
  const l=[];bx(l,2.4,.1,1.1,0,.9,0,0x8a6440);for(const s of[-1,1])bx(l,.1,.9,1,s*1.1,.45,0,0x6d4d30);sp(l,.18,.16,.18,-.5,1.08,0,0xd9593a);sp(l,.18,.16,.18,.2,1.08,.1,0xd9a417);
  const t=mesh(l),tx=px+3,tz=pz+.6;t.position.set(tx,H(tx,tz),tz);scene.add(t);boxCollider(tx,tz,2.4,1.1,0,H(tx,tz),1);
}
