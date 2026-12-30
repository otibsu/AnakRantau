import * as T from '../vendor/three.module.min.js';
import {Surface,TAU,surface,smooth,clamp,bell,weave,releaseRig} from './surfaces.js';
import {makeCharacter} from './character.js';
import * as faceRig from './head.js';

// Pada instalasi modular lama, pertahankan gerak tubuh jika kepala lama masih tersimpan.
// Paket produksi diperiksa agar fungsi ekspresi SELALU ada dan dipakai.
function setupFace(head,look){
  if(typeof faceRig.prepareExpression==='function')return faceRig.prepareExpression(head,look);
  console.warn('Panco memakai wajah statis. Perbarui src/head.js ke v0.4.2.');
  return ()=>{}
}
import {makeStudio} from './world.js';

const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const AXIS=vec(.45,0,-.893).normalize(),UP=vec(0,1,0),DOWN=vec(0,-1,0);
const color=['#ffac48','#42d9c0'];
const peg=s=>vec(s*.282,.127,s*.289);
const pivot=vec(0,.085,0);
const elbow=s=>pivot.clone().addScaledVector(AXIS,.178*s);

function table(parent){
  const base=new T.Group();base.name='Meja panco';parent.add(base);
  const block=(x,y,z,w,h,d,paint,name)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),paint);
    const count=mesh.geometry.attributes.position.count;
    mesh.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(count*3).fill(1),3));
    mesh.position.set(x,y,z);mesh.name=name;base.add(mesh);return mesh
  };
  const metal=surface('#343641','',.31),wood=surface('#ffeddf','meja',.63,.0008);
  block(0,-.032,0,.722,.064,.768,wood,'Kayu');
  block(0,-.072,0,.69,.022,.743,metal,'Rangka');
  for(const s of [-1,1]){
    const i=s>0?1:0,tint=surface(color[i]),e=elbow(s);
    for(const r of [-1,1])block(s*.27,-.348,r*.317,.064,.56,.066,metal,'Kaki');
    const post=peg(s),bar=new Surface();
    bar.loft([[0,30,30],[6,30,30],[11,18,18],[15,14,14],[190,14,14],[195,16,16],[201,16,16],[202,1,1]],22,42);
    bar.build(base,metal,'Pegangan').position.set(post.x,0,post.z);
    const handles=new Surface();
    for(const y of [18,179])handles.loft([[y,14,14],[y+3,15,15],[y+7,14,14]],16);
    handles.build(base,tint,'Garis pegangan').position.set(post.x,0,post.z);
    const pad=new Surface();
    pad.loft([[1,98,91],[6,105,98],[31,105,98],[39,97,90],[42,80,75],[43,1,1]],36,12,
      (x,y,z,u,v,a,w,d)=>[e.x*1000+x,y,e.z*1000+z,...weave(0,u,v),.63+.37*v]);
    pad.build(base,surface('#343440','bahan',.61),'Bantalan siku');
    new Surface().loft([[13,105,98],[16,107,100],[19,105,98]],36,5)
      .build(base,tint,'Lis').position.set(e.x,0,e.z);
    block(s*.247,.014,s*.11,.121,.028,.209,metal,'Bantalan jatuh');
    block(s*.247,.029,s*.11,.121,.004,.205,tint,'Batas');
    block(s*.211,-.032,.384,.16,.006,.002,tint,'Penanda');
  }
}

// Dua telapak yang saling mengunci dalam satu kerangka agar jemari tak terpisah.
function gripHand(group,s,skin,i){
  const hand=new Surface();
  hand.loft([[-83,22,24,-s*25,s*22],[-69,26,25,-s*23,s*21],[-51,31,26,-s*21,s*18],
    [-21,36,22,-s*17,s*9],[12,37,19,-s*16,s*6],[30,32,16,-s*16,s*4],[37,19,9,-s*14,s*4],[38,2,1,-s*14,s*3]],24,24);
  for(let j=0;j<4;j++){
    const h=24-j*16,r=9.4-.45*j;
    hand.grid(12,17,(u,v)=>{
      const a=u*TAU,b=v*2.83-.15,rad=r*(.98-.32*smooth((v-.75)/.25));
      const edge=33-j*1.6+rad*Math.cos(a);
      return [-s*(12+Math.sin(b)*edge),h+Math.sin(a)*rad-7*v,
        -s*(Math.cos(b)*(24+rad*Math.cos(a))-1),u,v,.89+.11*Math.sin(b)]
    });
    hand.ellipsoid(-s*(12+Math.sin(2.68)*(33-j*1.6)),h-7,s*22,7,6.2,7,10,.94);
  }
  hand.loft([[-26,4,9,-s*25,s*22],[-10,14,18,-s*31,s*23],[15,15,15,-s*29,s*23],
   [31,13,13,-s*21,s*18],[39,12,12,-s*10,s*11],[46,9,10,-s*4,s*4],[50,2,3,0,0]],16,22);
  hand.build(group,skin,'Telapak '+i);
  const band=new Surface();
  band.loft([[-87,28,30,-s*25,s*22],[-83,30,31,-s*25,s*22],[-63,30,31,-s*23,s*21],[-59,29,30,-s*22,s*20]],24,8,
    (x,y,z,u,v)=>[x,y,z,...weave(3,u,v),.9-.47*bell(v-.22,.07)]);
  band.build(group,surface(color[i],'bahan',.7),'Gelang '+i)
}
function pegHand(scene,s,skin){
  const hand=new Surface();
  hand.ellipsoid(22*s,-2,9*s,23,44,23,18);
  for(let i=0;i<4;i++)hand.ellipsoid(-6*s,26-i*17,18*s,26,10,11,14,.95);
  hand.ellipsoid(8*s,18,-13*s,18,23,13,16);
  hand.build(scene,skin,'Tangan penahan').position.copy(peg(s))
}

// Ujung tulang diselesaikan di ruang induknya sehingga lebar badan tidak menggeser siku.
function aim(bone,end,length){
  const d=bone.parent.worldToLocal(end.clone()).sub(bone.position);
  bone.scale.y=d.length()/length;
  bone.quaternion.setFromUnitVectors(DOWN,d.normalize());
  bone.updateMatrixWorld(true)
}
function anchor(actor,wrist){
  const {arms,fore}=actor.root.userData,s=actor.side;
  aim(arms[0],elbow(s),.296);aim(fore[0],wrist,.242);
  const target=peg(s).add(vec(.032*s,-.01,.009*s));
  const socket=arms[1].getWorldPosition(vec());
  const span=target.clone().sub(socket),radius=Math.sqrt(Math.max(.006,.28**2-span.lengthSq()*.25));
  const bend=vec(.52*s,-.73,.64*s);span.normalize();
  bend.addScaledVector(span,-bend.dot(span)).normalize();
  const mid=socket.clone().lerp(target,.5).addScaledVector(bend,radius);
  aim(arms[1],mid,.296);aim(fore[1],target,.236)
}

export function makePanco(profile,local=false,detail=true){
  const scene=makeStudio(),camera=new T.PerspectiveCamera(27,1,.035,14);
  const grip=new T.Group();grip.name='Genggaman';scene.add(grip);table(scene);
  const looks=[profile,{name:local?'Pemain 2':'Bambang',face:profile.face===1?2:1,hair:0,beard:2,shirt:profile.shirt==='brick'?'navy':'brick',cut:1,skin:0,body:1.09}];
  const actors=looks.map((look,i)=>{
    const side=i?1:-1,root=makeCharacter(look,{detail,panco:true});
    scene.add(root);
    const {head,hips,fore}=root.userData;hips.visible=false;
    gripHand(grip,side,fore[0].userData.skin,i);pegHand(scene,side,fore[1].userData.skin);
    return {root,side,express:setupFace(head,look),name:look.name}
  });
  const m={type:'panco',local,scene,camera,actors,grip};
  resetPanco(m);framePanco(m,16/9);posePanco(m,0);return m
}
export function resetPanco(m){
  Object.assign(m,{phase:'ready',paused:false,time:15,last:[-Infinity,-Infinity],aiWait:.39,value:50,angle:0,
    clock:0,impulse:[0,0],winner:-1,finish:0,forceDraw:true})
}
export function framePanco(m,aspect){
  const camera=m.camera;camera.aspect=Math.max(.1,aspect);
  const z=Math.max(.845,1.402/camera.aspect)/2/Math.tan(camera.fov*Math.PI/360);
  m.distance=z;camera.position.set(0,.32+z*.151,z);camera.lookAt(0,.32,0);camera.updateProjectionMatrix()
}
export function pushPanco(m,i,fitness,now){
  if(m.paused||m.phase==='result'||(i===1&&!m.local)||now-m.last[i]<95||m.value<=0||m.value>=100)return false;
  m.phase='live';m.last[i]=now;m.impulse[i]=1;
  m.value=clamp(m.value+(i?-2.5:2.5+(m.local?0:(fitness-1)*.25)),0,100);
  return true
}
export function stepPanco(m,dt,random=Math.random){
  if(m.paused||m.phase!=='live')return false;
  m.time=Math.max(0,m.time-dt);
  if(!m.local&&m.time>0&&m.value>0&&m.value<100){
    m.aiWait-=dt;
    if(m.aiWait<=0){m.value=Math.max(0,m.value-2.6);m.aiWait+=.24+random()*.22;m.impulse[1]=1}
  }
  if(m.time>0&&m.value>0&&m.value<100)return false;
  m.phase='result';m.winner=Math.abs(m.value-50)<.001?-1:m.value>50?0:1;
  return true
}
export function posePanco(m,dt){
  if(m.paused)return;
  const active=+(m.phase==='live'),over=m.phase==='result';
  m.clock+=dt;if(over)m.finish+=dt;
  const settle=smooth((m.finish-.23)/.64),t=m.clock,force=m.impulse[0]-m.impulse[1];
  const wobble=.022*Math.sin(4.6*t)+active*(.019*Math.sin(31*t)+.012*Math.cos(19*t));
  const angle=over&&m.winner>=0?(m.winner?-1:1)*1.587:(m.value-50)*.026;
  m.angle+=(angle-m.angle)*(1-Math.exp(-dt*(over?9:12)));
  const tilt=clamp(m.angle+(wobble+force*.087)*(1-settle),-1.59,1.59);
  // Kamera naik sedikit saat salah satu tangan mendekati bantalan.
  const lift=smooth((Math.abs(tilt)-.67)/.84);
  m.camera.position.set(-.085*tilt,.32+m.distance*(.151+.136*lift),m.distance*(1-.025*lift));
  m.camera.lookAt(0,.32-.014*lift,0);
  m.grip.quaternion.setFromAxisAngle(AXIS,tilt);
  const direction=UP.clone().applyQuaternion(m.grip.quaternion);
  m.grip.position.copy(pivot).addScaledVector(direction,.265+.002*Math.sin(t*7));
  m.actors.forEach((actor,i)=>{
    const s=actor.side,drive=m.impulse[i],against=s*tilt;
    const won=m.winner===i?settle:0,lost=m.winner>=0&&m.winner!==i?settle:0;
    const breath=Math.sin(t*(2.9+active*1.4)+i*2.3),shake=active*.011*Math.sin(t*29+2*i);
    const effort=clamp(.07+active*(.54+.15*breath+.16*against)+.32*drive+(over?.61*(1-settle):0));
    const {root,express}=actor,{spine,head}=root.userData;
    root.position.set(s*((i?.467:.426)+lost*.057),-1.106+.007*breath-.016*drive+.028*won-.045*lost,-.135);
    root.rotation.y=-s*(1.12+.042*breath+active*.048);
    spine.rotation.set(.209+.057*drive+.037*active+.015*breath-.116*won+.071*lost,
      -s*(.07+drive*.064)+shake,.084*tilt-s*(.022*drive+.013*breath),'YXZ');
    root.updateMatrixWorld(true);
    const pitch=.256+.054*active+.032*breath+.062*against-.285*won+.128*lost+.052*drive;
    const yaw=-s*(.855+.057*breath+.041*drive-.315*won+.031*lost);
    const rot=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,.048*tilt-s*.041*breath+shake,'YXZ'));
    head.position.z=.031+.017*lost+.006*drive;
    head.quaternion.copy(spine.getWorldQuaternion(new T.Quaternion()).invert()).multiply(rot);
    const blink=bell(((t+i*.94+.41)%2.94)-1.28,.073);
    express(effort,.1*(1-active)*(1-lost)+.88*won,blink+lost*.54,effort*(2.6+3.6*drive)+lost*4,lost+.42*won);
    anchor(actor,m.grip.position.clone().addScaledVector(direction,-.073).addScaledVector(AXIS,s*.033));
    m.impulse[i]*=Math.exp(-dt*7)
  })
}
export function disposePanco(m){releaseRig(m.scene);m.scene.clear()}
