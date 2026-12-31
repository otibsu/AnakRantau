import * as T from '../vendor/three.module.min.js';
import {animateCharacter,makeCharacter,releaseRig} from './character.js';
import {Surface,surface,smooth,weave,clamp} from './surfaces.js';
import {prepareExpression} from './head.js';
import {RESIDENTS,ground,updateResident} from './streets.js';
import {product} from './market-props.js';

// Warna dan potongan warga hanya berlaku pada model warga. Inventaris hero tetap terpisah.
const dye=['#d15239','#197d8b','#e8ac30','#39568d','#984363','#668845','#9d603e','#7b77ab','#379a75','#e3cda3'];
const lower=['#344457','#242829','#746246','#394c42','#5d687a','#7a4c41','#443e55','#464a49','#8d7959','#374461'];
const line=['#ffe9b1','#eff7ef','#182d38','#ffc955','#fadaa1','#fff2de','#ffdc69','#63eee1','#f8eee4','#943f34'];
const ordinal=i=>RESIDENTS.slice(0,i).filter(r=>r[5]===RESIDENTS[i]?.[5]).length;
export const CLOTHES=RESIDENTS.map((row,i)=>{
  const role=row[5],n=ordinal(i),tone=role==='chat'?n*3:(n*3+['watch','jog','phone','bag','coffee','chat','sweep','train','parcel'].indexOf(role))%10;
  const style={watch:'kerah',jog:'lari',train:'latihan',parcel:'kurir',sweep:'rompi',bag:'flanel',coffee:'batik',chat:'garis',phone:'selempang'}[role];
  const cut=style==='kerah'||style==='batik'?1:style==='rompi'||style==='kurir'||n%3===2?2:0;
  const ink=dye[tone],accent=line[tone],leg=lower[(tone+n*2+i)%lower.length];
  const shape={
    shirt:'cream',cut,print:style==='flanel'?1:style==='batik'?2:0,denim:i%3,shoes:((i+2*n)%3),
    hat:role==='parcel'||role==='sweep'?1:i%9===2?2:i%7===1?1:0,
    hair:(i+Math.floor(i/6))%4,hairTint:i%9===1?1:i%6===0?2:0,eyewear:i%7===0?1:i%6===2?2:0,
    beard:[1,0,0,2,0,1,0,2,0,0,0][i%11],skin:(i+Math.floor(i/5))%3,face:(i*2+Math.floor(i/3))%3,
    body:role==='jog'?.88+.02*(i%5):.89+((i*7)%16)*.019,jaw:((i*59+40)%180)-90,eyes:((i*31+28)%150)-75,nose:((i*73)%150)-75,mouth:((i*41)%128)-64
  };
  return {style,ink,accent,leg,shape,role,height:.95+(i*19%13)*.008,number:n+1}
});
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function part(parent,name,geo,color,x,y,z,rough=.78){
  if(!geo.attributes.color)geo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(3*geo.attributes.position.count).fill(1),3));
  const mesh=new T.Mesh(geo,surface(color,'',rough));
  mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=true;parent.add(mesh);return mesh
}
function box(parent,name,color,x,y,z,w,h,d){
  return part(parent,name,new T.BoxGeometry(w,h,d),color,x,y,z)
}
function drum(parent,name,color,x,y,z,r,h,r2=r){
  return part(parent,name,new T.CylinderGeometry(r,r2,h,12),color,x,y,z)
}
function tailor(model,outfit){
  const {spine,arms,body}=model.userData;
  const {ink,accent,style,leg,shape}=outfit;
  const cloth=surface(ink,shape.print===1?'flanel':shape.print===2?'kawung':'bahan',.83,.00081);
  const sleeve=shape.cut===2?surface(style==='kurir'?'#243646':style==='rompi'?'#283c35':leg,'bahan',.83):cloth;
  const trim=surface(accent,'bahan',.79);
  const pants=surface(leg,'bahan',.9,.001);
  const swap={'Badan kaus':cloth,'Lengan kaus':sleeve,'Lengan raglan':sleeve,'Pinggang denim':pants,'Paha':pants,'Celana':pants,
    'Kerah dan jahitan':style==='batik'?cloth:trim,'Penutup kepala':surface(ink,'bahan',.85),'Tepi topi':surface(leg,'bahan',.87)};
  model.traverse(o=>{if(o.isMesh&&Object.hasOwn(swap,o.name))o.material=swap[o.name]});
  body.scale.y=outfit.height;
  // Lis mengikuti bentuk badan dan ujung lengan.
  const hem=new Surface();
  // Ambil sampel jahitan dari permukaan kaus supaya lis tidak menembus kain saat badan bergerak.
  const clothMesh=spine.getObjectByName('Badan kaus').geometry.attributes.position;
  const stride=31;
  function sample(j,y){
    let b=j+stride;
    while(b+stride<clothMesh.count&&clothMesh.getY(b)*1000<y)b+=stride;
    const a=b-stride,f=clamp((y*.001-clothMesh.getY(a))/(clothMesh.getY(b)-clothMesh.getY(a)));
    return [(clothMesh.getX(a)*(1-f)+clothMesh.getX(b)*f)*1022,
      (clothMesh.getZ(a)*(1-f)+clothMesh.getZ(b)*f)*1026]
  }
  function stripe(y,h){
    hem.grid(30,3,(u,v,i)=>{
      const height=y+h*v,[x,z]=sample(i,height);
      return [x,height,z,...weave(1,u,v)]
    })
  }
  function front(x,y){
    let a=sample(8,y);
    for(let i=9;i<=22;i++){
      const b=sample(i,y);
      if(b[0]>=x)return a[1]+(b[1]-a[1])*clamp((x-a[0])/(b[0]-a[0]))+1;
      a=b
    }
    return a[1]+1
  }
  if(style==='kurir'||style==='rompi'){
    stripe(132,28);stripe(184,14);
    const stitch=new Surface().grid(3,28,(u,v)=>{
      const x=(u-.5)*10,y=12+v*507;
      return [x,y,front(x,y)+.6,...weave(3,u,v)]
    },false);
    stitch.build(spine,pants,'Ritsleting');
    box(spine,'Saku seragam',leg,.085,.335,.114,.099,.091,.011).rotation.y=.26;
    box(spine,'Tanda nama',accent,.085,.36,.122,.075,.02,.007).rotation.y=.26;
    if(style==='rompi')for(const sign of [-1,1]){
      hem.grid(6,20,(u,v)=>{
        const y=145+v*395,x=sign*(91+28*v+(u-.5)*33);
        return [x,y,front(x,y),...weave(0,u,v)]
      },false)
    }
  }else if(style==='garis'||style==='lari'){
    for(let i=0;i<(style==='garis'?5:2);i++)stripe(236+i*(style==='garis'?38:26),style==='garis'?12:17);
    for(const a of arms)new Surface().loft([[-181,64,64],[-169,66,65],[-163,65,64]],16,4).build(a,trim,'Pita lengan')
  }else if(style==='kerah'||style==='flanel'){
    for(const d of [-1,1])hem.grid(7,6,(u,v)=>[d*(17+u*77+v*(22-14*u)),561+u*15-v*(77-u*22),
      83+v*(38-u*14)-u*20,...weave(0,u,v)],false);
    box(spine,'Saku dada',ink,.077,.329,.111,.085,.079,.007).rotation.y=.245;
    box(spine,'Bibir saku',accent,.077,.368,.117,.088,.009,.007).rotation.y=.245
  }else if(style==='latihan'){
    for(const a of arms){
      new Surface().loft([[-201,62,64],[-175,66,65],[-162,67,66]],16,5).build(a,trim,'Pita olahraga')
    }
    for(const d of [-1,1])hem.grid(5,22,(u,v)=>{
      const y=134+v*337,x=d*(34+v*82+u*16);
      return [x,y,front(x,y),...weave(3,u,v)]
    },false)
  }else if(style==='selempang'||style==='batik'){
    const strap=new Surface();
    for(const d of [-1,1])strap.grid(5,28,(u,v)=>{
      const x=116-241*v+(u-.5)*29,y=59+v*488;
      return [x,y,d===1?front(x,y)+2:-front(x,y)-7,...weave(3,u,v)]
    },false);
    strap.build(spine,surface(leg,'bahan',.78),'Tali selempang');
    const bag=box(spine,'Tas selempang',leg,.104,.054,.12,.2,.155,.069);bag.rotation.set(0,.32,-.15);
    box(bag,'Kantong depan',accent,0,.022,.037,.183,.009,.006)
  }
  if(hem.p.length)hem.build(spine,trim,'Lis seragam')
}
function equipment(model,role,look){
  const u=model.userData,p=new T.Group();
  p.name='Perlengkapan '+role;
  u.spine.add(p);
  if(role==='coffee'){
    const cup=product(p,{kind:'drink',id:look.number%2?'tubruk':'susu'}).root;
    cup.scale.setScalar(1.13)
  }
  if(role==='phone'){
    box(p,'Ponsel','#212a32',0,0,0,.078,.154,.013);
    box(p,'Layar ponsel','#609dba',0,0,-.007,.068,.134,.002);
    for(let i=0;i<3;i++)box(p,'Baris pesan','#cdf6ed',i%2?-.005:.006,.044-.027*i,-.009,.046,.015,.001);
    box(p,'Kamera ponsel','#090c17',-.019,.05,.008,.027,.036,.005)
  }
  if(role==='parcel'){
    box(p,'Paket kardus','#bc8554',0,0,0,.34,.228,.255);
    box(p,'Lakban kemasan','#e3b677',0,0,0,.062,.231,.259);
    box(p,'Label kiriman','#fff5d9',.078,.023,.129,.108,.063,.004);
    for(let j=0;j<7;j++)box(p,'Kode kiriman','#3e342c',.04+.011*j,.023,.132,j%3?.004:.008,.039,.002)
  }
  if(role==='bag'){
    box(p,'Tas belanja',look.accent,0,-.207,0,.144,.247,.27);
    box(p,'Pita belanja',look.ink,0,-.278,0,.147,.036,.272);
    for(const d of [-1,1]){
      const strap=part(p,'Gagang tas',new T.TorusGeometry(.074,.008,6,20),look.leg,d*.03,-.082,0);
      strap.rotation.y=Math.PI/2;strap.scale.y=1.21
    }
  }
  if(role==='watch'||role==='jog'){
    drum(u.fore[0],'Jam tangan','#20282f',0,-.212,0,.039,.045);
    box(u.fore[0],'Arloji','#e8c265',-.033,-.212,0,.018,.046,.056)
  }
  if(role==='sweep'){
    // Tangkai berputar pada dudukan. Ijuk selalu rata, juga di tepi trotoar.
    const shaft=p.userData.shaft=new T.Group(),head=p.userData.head=new T.Group();
    shaft.name='Poros gagang';head.name='Kepala sapu';p.add(shaft,head);
    drum(shaft,'Gagang sapu','#c6904b',0,.74,0,.015,1.48,.017);
    for(const y of [.23,.55,.87,1.19,1.465])drum(shaft,'Buku bambu','#926631',0,y,0,.0178,.012);
    drum(shaft,'Selongsong','#363e36',0,.055,0,.023,.125);
    box(head,'Dudukan sapu',look.ink,0,.093,0,.34,.04,.077);
    box(head,'Tali ijuk','#af874d',0,.075,0,.331,.013,.065);
    for(let i=0;i<17;i++){
      const brush=box(head,'Ijuk',i%3?'#503625':'#765137',(i-8)*.0198,.039,0,.019,.077,.059);
      brush.rotation.z=(i-8)*.027
    }
    p.matrixAutoUpdate=false;
  }
  return p
}
export function makeNeighbor(i){
  const outfit=CLOTHES[i],actor=makeCharacter(outfit.shape);
  actor.name=RESIDENTS[i][1];tailor(actor,outfit);
  const u=actor.userData;
  u.prop=equipment(actor,outfit.role,outfit);
  u.expression=prepareExpression(u.head,outfit.shape);
  u.breath=i*2.7;u.walk=(i*5.4)%6.28;
  u.firstStep=i%2?.18:.68;
  u.cadence=.957+.013*(i%7)+(outfit.role==='parcel'?-.052:outfit.role==='jog'?.026:0);
  return actor
}
// Ujung lengan bawah berada 314 mm dari siku, tepat di tengah kepalan.
export function hold(u,i,target,grip=true,weight=1){
  const a=u.arms[i],b=u.fore[i],sign=i?1:-1;
  const axis=target.clone().sub(a.position),d=clamp(axis.length(),.063,.6095);
  // Siku selalu membuka ke luar rusuk. Arah ke depan diberi ruang bagi manset.
  const pole=V(sign*.98,-.95,-.36);
  axis.normalize();pole.addScaledVector(axis,-axis.dot(pole)).normalize();
  const along=(.296**2-.314**2+d*d)/(2*d);
  const elbow=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,.296**2-along*along)));
  const down=V(0,-1,0);
  const qa=new T.Quaternion().setFromUnitVectors(down,elbow.clone().normalize());
  const qb=new T.Quaternion().setFromUnitVectors(down,axis.multiplyScalar(d).sub(elbow).normalize()).premultiply(qa.clone().invert());
  a.quaternion.slerp(qa,weight);b.quaternion.slerp(qb,weight);
  b.userData.closed.visible=grip&&weight>.32;b.userData.open.visible=!b.userData.closed.visible
}
function broom(n,u,p,t,dt){
  const actor=n.model,root=actor.position,yaw=actor.rotation.y;
  const {shaft,head}=p.userData;
  const rest=blend(u.stopSweep||0,+(n.attending||n.speaking||n.avoid!==0||Math.abs(n.detour)>.06),dt);
  u.stopSweep=rest;
  const speed=1-rest,clock=(u.broomClock??t*3.15)+dt*speed*3.15;
  u.broomClock=clock;
  const pull=Math.sin(clock+.17*Math.cos(clock)),wave=pull*speed;
  const drag=Math.cos(clock)*speed;
  // Bahu mengawali ayunan. Pangkal gagang menyusuri tanah di depan kaki.
  u.spine.rotation.x+=.113*speed+.02*drag;
  u.spine.rotation.z+=.047*wave+.029*speed;
  u.spine.rotation.y+=.121*wave-.071*speed;
  u.head.rotation.x+=.36*speed+.07*drag+.06*rest*Math.sin(4*t);
  u.head.rotation.y+=wave*.18;
  u.spine.updateMatrix();u.body.updateMatrix();
  const frame=new T.Matrix4().multiplyMatrices(u.body.matrix,u.spine.matrix);
  const inv=frame.clone().invert();p.matrix.copy(inv);p.matrixWorldNeedsUpdate=true;
  const x=-.259+.334*wave-.082*rest;
  const z=.652+.064*drag-.065*wave*wave-.182*rest;
  const floor=ground(root.x+x*Math.cos(yaw)+z*Math.sin(yaw),root.z-x*Math.sin(yaw)+z*Math.cos(yaw));
  // Leher engsel turun setelah kepala sapu mencapai permukaan baru.
  const y=floor-root.y;
  head.position.set(x,y,z);head.rotation.y=.12+.21*wave;
  const upper=V(.071+wave*.046-.058*rest,.414+.024*drag+.016*rest,.275+.03*speed);
  const top=upper.clone().applyMatrix4(frame),base=head.position.clone().add(V(0,.095,0));
  const axis=top.clone().sub(base).normalize();
  shaft.position.copy(base);shaft.quaternion.setFromUnitVectors(V(0,1,0),axis);
  const low=top.clone().addScaledVector(axis,-.302).applyMatrix4(inv);
  // Geser tangan bawah di sepanjang gagang, jangan meregangkan ruas lengan.
  const delta=low.clone().sub(upper);
  for(let k=0;k<8&&low.distanceTo(u.arms[0].position)>.595;k++)low.addScaledVector(delta,-.065);
  hold(u,0,low);hold(u,1,upper);
}
const blend=(x,r,dt)=>x+(r-x)*(1-Math.exp(-dt*9));
function gesture(u,k,time){
  hold(u,1,V(.34,.735+.04*Math.cos(7*time),.197),false,k);
  u.fore[1].rotation.z+=k*.28*Math.sin(time*10.8)
}
export function poseNeighbor(n,dt){
  const actor=n.model,u=actor.userData,prop=u.prop,role=n.role;
  animateCharacter(actor,dt,{move:n.pace,terrain:true});
  const t=n.time,tick=t-n.started,rest=n.wait>0&&!n.speaking&&!n.attending;
  const nod=Math.sin(t*4.3),roll=Math.cos(t*2.9);
  n.idle=blend(n.idle,+rest,dt);n.hello=blend(n.hello,+n.speaking,dt);
  const w=n.idle,h=n.hello;
  const say=n.speaking||n.social&&(Math.floor(tick/1.52)+n.index)%2===0;
  // Mata dan leher mendahului dada. Saat membawa barang, tangan dan bahu
  // tetap mengikuti beban sewaktu kepala menoleh atau menyapa.
  const busy=['coffee','phone','sweep','parcel','watch'].includes(role);
  u.gaze=blend(u.gaze||0,clamp(n.attention,-.69,.69),dt*1.45);
  u.turnChest=blend(u.turnChest||0,u.gaze*(busy?.14:.32),dt*.61);
  u.spine.rotation.y+=u.turnChest;
  u.head.rotation.y+=u.gaze-u.turnChest;
  u.head.rotation.x+=h*(.04+.066*nod+.018*Math.sin(8.2*t));
  u.head.rotation.z+=.044*h*roll;
  u.spine.rotation.x+=.044*h;
  if(role==='bag'){u.spine.rotation.z+=.045;u.arms[1].rotation.z+=.073}
  if(role==='jog')for(const a of u.fore)a.rotation.x-=.43*(1-w)*n.pace;

  u.spine.rotation.y*=role==='parcel'?.22:1;
  if(n.distance<5.2&&t>=(u.nextFace||0)){
    const blink=Math.pow(Math.max(0,Math.cos(t*1.89)),94);
    u.expression(0,say?.61:n.attending?.45:.09,blink,say?2.7+2.2*Math.sin(t*17):0,0);
    u.nextFace=t+(say?.055:.115)
  }
  if(role==='parcel'){
    const lift=.017*nod+.043*w;
    prop.position.set(0,.195+lift,.275);
    u.spine.rotation.x-=.09;u.head.rotation.x+=.071;
    for(let i=0;i<2;i++)hold(u,i,V((i?1:-1)*.179,.105+lift,.28));
    u.head.rotation.x+=w*.36
  }else if(role==='coffee'){
    const sip=smooth((tick-.4)/.96)*smooth((n.wait-.22)/1.12)*w;
    prop.position.set(-.126+.112*sip,.246+.404*sip+.01*roll,.304-.125*sip+.066*Math.sin(sip*Math.PI));
    prop.rotation.x=-.64*sip;u.head.rotation.x+=.056*sip;
    hold(u,0,prop.position.clone().add(V(-.056,-.002,.006)))
  }else if(role==='phone'){
    const inspect=w*(.98+.02*nod);
    prop.position.set(-.197+.106*inspect,-.005+.397*inspect,.219+.082*inspect);
    prop.rotation.x=-.5-.17*inspect;prop.rotation.y=-.21;
    hold(u,0,prop.position.clone().add(V(-.032,-.028,0)));
    const finger=prop.position.clone().add(V(.075,.012*nod,-.023-.012*Math.sin(11*t)));
    const attend=inspect*(1-h);
    finger.lerp(V(.257,.189,.326),1-smooth((attend-.45)/.55));
    hold(u,1,finger,false,smooth(attend/.48));
    u.head.rotation.x+=.62*inspect;u.head.rotation.y-=.20*inspect
  }else if(role==='bag'){
    const sway=clamp(u.gait?.weight||0);
    prop.position.set(-.346,-.04+.021*roll,.067+.107*Math.sin(u.walk)*sway);
    prop.rotation.x=-.103*Math.cos(u.walk)*sway;prop.rotation.z=-.08;
    hold(u,0,prop.position.clone());
    u.head.rotation.x+=.33*w;u.head.rotation.y-=.38*w
  }else if(role==='sweep'){
    broom(n,u,prop,t,dt)
  }else if(role==='watch'){
    const check=smooth((w-.45)/.55);
    hold(u,0,V(-.25+.281*check,.135+.161*check,.329),false,smooth(w/.48));
    hold(u,1,V(.25-.234*check,.173+.175*check,.289),false,smooth(w/.48));
    u.head.rotation.x+=.55*w
  }else if(role==='jog'){
    for(const i of [0,1])hold(u,i,V(i?.236:-.236,.574+.36*(.5+.5*Math.sin(t*2.29+i*Math.PI)),.111),false,w);
    u.spine.rotation.z+=.035*w*roll
  }else if(role==='train'){
    for(let i=0;i<2;i++){
      const punch=Math.max(0,Math.sin(t*5.26+i*Math.PI))**3;
      hold(u,i,V((i?1:-1)*(.144-.072*punch),.552-.045*punch,.207+.379*punch),true,w)
    }
    u.spine.rotation.y+=.3*w*Math.sin(t*5.26)
  }else if(role==='chat'&&n.social){
    if(say)hold(u,0,V(-.175-.084*nod,.249+.12*roll,.282),false,w);
    else u.head.rotation.x+=.098*nod
  }
  if(h>.01&&!['parcel','sweep'].includes(role)){
    const wave=smooth((n.wave-1.53)/.38)*h;
    if(wave>0)gesture(u,wave,t)
  }
}
export function createResidents(){
  const rows=RESIDENTS.map(([id,name,a,b,lines,role],index)=>{
    const model=new T.Group(),chat=role==='chat';
    const t=chat?.35:index===5?.24:index<5?index*.2:.14+((index*13)%23)*.031;
    const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    const speed=chat?Math.hypot(a[0]-b[0],a[1]-b[1])/4.4:index===5?.68:role==='jog'?2.82:role==='sweep'?.48:1.05+.08*(index%5);
    const epoch=chat?0:(index*2.81)%12;
    model.name=name;model.position.set(x,ground(x,z),z);
    model.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
    return {id,name,lines,role,index,kind:'resident',a,b,model,t,dir:1,wave:0,wait:0,line:0,speed,
      started:epoch,time:epoch,blocked:0,avoid:0,hold:0,detour:0,idle:0,hello:0,attending:false,speaking:false,social:false,attention:0,pace:0,rest:0,
      distance:Infinity,activity:'Berjalan',shell:model}
  });
  for(const r of rows)if(r.role==='chat')r.peer=rows.find(q=>q!==r&&q.role==='chat'&&Math.hypot(r.b[0]-q.b[0],r.b[1]-q.b[1])<2);
  return rows
}
function mount(n,model){
  model.position.copy(n.model.position);model.rotation.copy(n.model.rotation);n.model=model
}
// Semua rute tetap berjalan. Hanya warga di sekitar pemain memakai model lengkap.
export function crowd(world,dt,player){
  const waiting=[];
  for(const n of world.npcs){
    if(player)updateResident(n,dt,player,null,world);
    const p=n.model.position,d=n.distance=player?Math.hypot(p.x-player.x,p.z-player.z):Infinity;
    if(n.model===n.shell){
      if(d<14)waiting.push(n);
      continue
    }
    if(player&&d>18){
      const old=n.model;mount(n,n.shell);releaseRig(old);continue
    }
    n.model.visible=d<15.5;
    if(!n.model.visible)continue;
    n.rest+=dt;
    if(d<7||n.rest>=(d<11?.05:.085)){poseNeighbor(n,n.rest);n.rest=0}
  }
  // Konstruksi bertahap untuk membatasi lonjakan waktu saat berpindah tempat.
  waiting.sort((a,b)=>a.distance-b.distance);
  for(const [i,n] of waiting.entries()){
    if(i>0&&n.distance>=2.8)break;
    mount(n,makeNeighbor(n.index));world.scene.add(n.model);poseNeighbor(n,Math.max(dt,.05));n.rest=0
  }
}
export function vendorLook(i){
  return i?{shirt:'olive',face:2,skin:0,hair:0,hat:2,cut:1,beard:1,body:1.12,denim:1}:
    {shirt:'navy',face:1,skin:1,hair:3,cut:2,eyewear:2,print:1,denim:2,body:.93}
}
export function serve(actor,i,player,dt){
  actor.visible=!!player&&Math.hypot(player.x-actor.position.x,player.z-actor.position.z)<20;
  if(!actor.visible)return;
  animateCharacter(actor,dt,{});
  const rig=actor.userData,t=rig.breath,near=player.z<-26.5&&Math.hypot(player.x-actor.position.x,player.z+28)<2.65;
  const side=clamp((actor.position.x-player.x)*.21,-.65,.65);
  rig.head.rotation.y=near?side:.18*Math.cos(t*.86);
  rig.head.rotation.x=near?.06*Math.cos(t*2):.48+.076*Math.sin(t);
  rig.spine.rotation.x=near?.05:.17;
  if(near){
    hold(rig,0,V(-.16,.206,.214));
    gesture(rig,.92,t*.52)
  }else{
    const shift=.075*Math.cos(t*2);
    hold(rig,0,V(-.15+shift,.003,.42),false);
    hold(rig,1,V(.132+shift,.039+(i?.063*Math.sin(t*3):0),.382),false)
  }
}
