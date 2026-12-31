import {poseFighter} from './fight-pose.js';
import * as T from '../vendor/three.module.min.js';
import {makeCharacter,animateCharacter,releaseRig} from './character.js';
import {Surface,surface,weave} from './surfaces.js';
import {dressBoss} from './bosbambu.js';
import {ALL_RIVALS} from './jawara.js';
import {ground,turnToward,walkable} from './streets.js';

const weaveBand=(x,y,z,u,v,a)=>[x,y+1.55*Math.sin(a*2+v),z,...weave(2,u,v),.89+.1*Math.cos(v*31.42)];
// Detail khusus jawara tetap terikat ke tulang saat berputar, memukul, dan menangkis.
export function makeChampion(c,detail=false){
  const model=makeCharacter(c.look,{detail}),u=model.userData,n=detail?48:24;
  model.name=c.name;
  if(c.final)return dressBoss(model,detail);
  const band=surface(c.cloth,'',.77),trim=surface(c.trim,'',.52);
  for(const [i,arm] of u.fore.entries()){
    const w=new Surface(),edge=new Surface(),wide=c.look.cut===2?6:0;
    const length=c.style==='Boxing'?104:74;
    const row=(y,d)=>[y,30+(y+250)*.076+wide+d,34+(y+250)*.066+wide+d];
    w.loft([row(-252,-4),row(-247,0),row(-222,1),row(-260+length,2),row(-252+length,-1)],n,15,weaveBand);
    for(const at of [-241,-267+length])edge.loft([row(at-2,2.1),row(at,2.6),row(at+3,2.1)],n,3,weaveBand);
    w.build(arm,band,'Balutan tangan');edge.build(arm,trim,'Tepi balutan');
    if(c.style==='Boxing'||c.second==='Boxing'){
      const side=i?1:-1;
      const glove=new Surface();
      glove.loft([[-325,22,35,0,-8*side],[-310,30,43,0,-7*side],[-287,28,42,0,-4*side],[-255,31,35],[-245,32,37]],n,10,weaveBand);
      glove.build(arm.userData.closed,band,'Sarung tinju terbuka');
      new Surface().loft([[-272,31,39],[-269,31,40],[-265,31,39]],n,4,weaveBand).build(arm.userData.closed,trim,'Jahit sarung')
    }
    if(i===(c.city?0:1)){
      const patch=new Surface();
      for(let j=0;j<(c.boss?3:1);j++){
        const y=-157+j*19,diam=66.2+j*.79;
        patch.loft([[y,diam,diam+3],[y+5,diam+1.6,diam+4],[y+12,diam,diam+3]],n,3,weaveBand)
      }
      patch.build(u.arms[i],c.boss?trim:band,'Pita lengan')
    }
  }
  if(c.band){
    const cloth=new Surface(),line=new Surface();
    const wrap=(x,y,z,u,v,a)=>[x,y-11*Math.max(0,-Math.cos(a))+2.55*Math.cos(a+1.6),z,...weave(1,u,v),.88+.1*Math.cos(v*16)];
    cloth.loft([[20,79,99,-9],[24,82,102,-9],[37,83,102,-9],[45,82,101,-9],[48,78,98,-9]],n,12,wrap);
    line.loft([[26,83,103,-9],[28,83.5,104,-9],[30,83,103,-9]],n,3,wrap);
    cloth.ellipsoid(-51,20,-96,20,18,17,14);
    for(const sign of [1,-1]){
      cloth.grid(6,14,(x,v)=>{
        const spread=12*Math.sin(3.1*v)+17;
        return [-54-v*(35+sign*20)+(x-.5)*spread,23-v*(114+sign*23)+5*x,
          -96-30*v-12*Math.sin(4.4*v)+sign*18*v+x*4,...weave(2,x,v),.71+.15*Math.sin(x*6)]
      },false)
    }
    cloth.build(u.head,band,'Ikat kepala');line.build(u.head,trim,'Sulaman')
  }
  if(c.sash){
    const cloth=new Surface(),line=new Surface();
    const diagonal=(x,y,z,u,v,a)=>[x,y+10*Math.sin(a-.75),z,...weave(3,u,v),.87+.1*Math.sin(v*14)];
    cloth.loft([[-21,162,119,-7],[-17,166,121,-7],[11,165,119,-7],[38,162,119,-7],[41,159,117,-7]],n,15,diagonal);
    for(const y of [-13,32])line.loft([[y-2,167,122,-7],[y+1,168,123,-7],[y+3,167,122,-7]],n,4,diagonal);
    cloth.ellipsoid(87,11,99,38,29,20,18);
    for(const sign of [1,-1]){
      cloth.grid(6,14,(u,v)=>[82+36*(u-.5)+v*(16+sign*26),15-v*(164+sign*26)+u*9,
        108+17*Math.sin(4*v)+v*32+(u-.5)*-8,...weave(1,u,v),.85+.07*Math.sin(5*u)],false)
    }
    cloth.build(u.spine,band,'Sabuk jawara');line.build(u.spine,trim,'Jalur emas')
  }
  return model
}
// Hanya tampilkan model dunia yang dekat. Posisi tetap tersedia untuk peta dan tabrakan.
export function addChampions(coll){
  return ALL_RIVALS.map(c=>{
    const spot={x:c.x,z:c.z,w:.292,d:.292,low:true,rival:c.id};coll.push(spot);
    return {kind:'jawara',id:c.id,name:c.name,def:c,model:null,spot,clock:0}
  })
}
const seal=new T.OctahedronGeometry(1);seal.userData.shared=true;
const markerMats=['#69ebd5','#ff9253','#ffce59','#b4bebd'].map(color=>new T.MeshBasicMaterial({color,toneMapped:false}));
export function updateChampions(scene,all,player,dt,profile){
  for(const r of all){
    const c=r.def,d=player?Math.hypot(c.x-player.x,c.z-player.z):Infinity;
    if(d>17){
      if(r.model){
        r.model.visible=false;
        if(player&&d>24){releaseRig(r.model);r.model=null;r.pin=null}
      }
      continue
    }
    if(!r.model){
      const model=r.model=makeChampion(c);
      model.position.set(c.x,ground(c.x,c.z),c.z);model.rotation.y=Math.atan2(-c.x,-c.z);
      const pin=r.pin=new T.Mesh(seal,markerMats[c.city]);
      pin.name='Penanda jawara';pin.scale.set(.09,.148,.09);model.add(pin);scene.add(model)
    }
    r.model.visible=true;r.clock+=dt;
    turnToward(r.model,d<5.8?Math.atan2(player.x-c.x,player.z-c.z):Math.atan2(-c.x,-c.z),dt);
    // Ambil kuda-kuda secara bertahap saat penantang mendekat. Bayangan tetap di tanah kota.
    const rig=r.model.userData;
    animateCharacter(r.model,dt,{});
    r.guard=(r.guard||0)+(+(d<5.8)-(r.guard||0))*(1-Math.exp(-dt*6));
    if(r.guard>.005){
      const w=r.guard,blend=w<.997;
      const joints=[rig.hips,rig.spine,rig.head,...rig.legs,...rig.shins,...rig.feet,...rig.arms,...rig.fore];
      if(blend){
        rig.relaxed??=joints.map(j=>j.quaternion.clone());
        joints.forEach((j,i)=>rig.relaxed[i].copy(j.quaternion))
      }
      poseFighter(r.model,{style:c.style,clock:r.clock,side:null,guard:.06+.034*Math.sin(r.clock*3)});
      if(blend){
        joints.forEach((j,i)=>j.quaternion.slerp(rig.relaxed[i],1-w));
        rig.body.position.multiplyScalar(w)
      }
    }
    r.pin.material=markerMats[profile?.jawara?.includes(c.id)?3:c.boss?2:c.city];
    r.pin.position.y=2.03+Math.sin(r.clock*2.7)*.035;r.pin.rotation.y=r.clock*1.87
  }
}
export function nearbyJawara(world,p){
  for(const r of world.challengers||[]){
    const {x,z}=r.def;
    if(Math.hypot(x-p.x,z-p.z)>2.25)continue;
    // Jangan beri perintah Tantang dari sisi seberang bangunan.
    if([.24,.47,.72].every(f=>walkable(world,p.x+(x-p.x)*f,p.z+(z-p.z)*f)||
       Math.hypot((x-p.x)*(1-f),(z-p.z)*(1-f))<.91))return r
  }
  return null
}
