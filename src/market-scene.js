import {vendorLook} from './warga.js';
import * as T from '../vendor/three.module.min.js';
import {smooth,releaseRig} from './surfaces.js';
import {makeCharacter} from './character.js';
import {makeStudio} from './world.js';
import {prepareExpression} from './head.js';
import {counter,makeHand,curlHand,note,product,levelY,contactShadow} from './market-props.js';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),down=V(0,-1,0);
const lerp=(a,b,t)=>a+(b-a)*t;
const rise=(t,a,b)=>smooth((t-a)/(b-a));
const bell=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
const sin=Math.sin;
function path(t,keys){
  let i=0;while(i<keys.length-2&&t>=keys[i+1][0])i++;
  const [ta,from]=keys[i],[tb,to]=keys[i+1];
  return from.clone().lerp(to,rise(t,ta,tb))
}
function actor(scene,look,i,detail){
  const root=makeCharacter(look,{detail,panco:true}),u=root.userData;
  scene.add(root);root.position.set(i?.539:-.539,0,-.059);root.rotation.y=i?-1.21:1.21;
  const hands=u.fore.map((arm,j)=>makeHand(scene,arm.userData.skin,j));
  const face=prepareExpression(u.head,look);
  const lips=u.head.getObjectByName('Bibir');
  lips.geometry.computeBoundingBox();
  const lipDepth=lips.geometry.boundingBox.max.z;
  return {root,u,hands,face,look,lips,lipDepth}
}
function removeActor(a){
  for(const h of a.hands)releaseRig(h.root);
  releaseRig(a.root)
}
export function makeStall(profile,item,detail=true){
  const scene=makeStudio(),camera=new T.PerspectiveCamera(28,16/9,.025,14);
  const m={scene,camera,detail,props:counter(scene),money:note(scene),actors:[
    actor(scene,{...profile},0,detail),
    actor(scene,vendorLook(item.kind==='shirt'?0:1),1,detail)
  ]};
  selectProduct(m,item);return m
}
export function selectProduct(m,item){
  if(m.goods)releaseRig(m.goods.root);
  if(m.item&&(m.item.kind==='shirt')!==(item.kind==='shirt')){
    removeActor(m.actors[1]);m.actors[1]=actor(m.scene,vendorLook(item.kind==='shirt'?0:1),1,m.detail)
  }
  m.item=item;m.goods=product(m.scene,item);
  m.props.rack.visible=item.kind==='shirt';m.props.jars.visible=!m.props.rack.visible
}
export function changeShirt(m,profile){
  if(m.actors[0].look.shirt===profile.shirt)return;
  const next=actor(m.scene,{...profile},0,m.detail);removeActor(m.actors[0]);m.actors[0]=next
}
export function closeStall(m){releaseRig(m.scene)}
// Artikulasi siku dihitung dari pangkal bahu, pergelangan dan arah normal bidang lengan.
function reach(a,index,hand){
  const u=a.u,upper=u.arms[index],lower=u.fore[index],base=upper.parent;
  hand.root.updateMatrixWorld(true);
  const wrist=hand.wrist.clone().applyMatrix4(hand.root.matrixWorld);
  const span=base.worldToLocal(wrist.clone()).sub(upper.position);
  const d=Math.max(.002,span.length()),axis=span.normalize();
  const pole=V(index?.75:-.75,-1,-.28);
  pole.addScaledVector(axis,-axis.dot(pole)).normalize();
  const stretch=Math.max(1,d/.536),l1=.296*stretch,l2=.242*stretch;
  const along=(l1*l1-l2*l2+d*d)/(2*d);
  const elbow=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(.0000001,l1*l1-along*along)));
  upper.scale.setScalar(stretch);lower.scale.setScalar(1);
  upper.quaternion.setFromUnitVectors(down,elbow.clone().normalize());
  lower.quaternion.setFromUnitVectors(down,axis.multiplyScalar(d).sub(elbow).normalize()).premultiply(upper.quaternion.clone().invert());
  hand.extension=stretch;hand.target=wrist
}
function contact(a,j,pos,roll,grip,thin,bend=0){
  const hand=a.hands[j],seller=a.root.position.x>0;
  hand.root.position.copy(pos);
  hand.root.rotation.set(roll,seller?Math.PI:0,bend,'YXZ');
  hand.root.scale.z=j?-1:1;
  curlHand(hand,grip,thin);
  reach(a,j,hand)
}
function poseActor(a,i,t,clock,wear){
  const u=a.u,s=i?1:-1,breath=sin(clock*2.77+i*2);
  const giving=bell(t,.28,.95,1.25,1.82),taking=bell(t,1.21,2.06,2.33,2.91);
  const drink=i||wear?0:bell(t,2.44,2.96,3.44,3.94);
  const smile=bell(t,3.25,4.04,4.63,5.02);
  const blink=Math.pow(Math.max(0,Math.cos(clock*2.23+1.59*i+.49)),95);
  const nod=bell(t,3.5+i*.35,3.78+i*.35,3.81+i*.35,4.14+i*.35);
  const hinge=.04+.18*giving+.195*taking+.014*breath-.08*drink;
  u.body.position.set(0,.002*breath,.016*giving+.014*taking);
  u.spine.rotation.set(hinge,-s*(.07-.11*giving+.11*taking-.19*drink-.4*smile*(wear?1:0)),-.025*s*giving,'YXZ');
  u.head.rotation.set(.05+.14*giving+.127*taking+.155*nod-.22*drink+.016*breath,
    -s*(.186-.11*giving-.145*taking-.122*drink),.023*breath,'YXZ');
  const chew=!i&&a.food?bell(t,3.21,3.42,4.02,4.4)*(.5+.5*sin((t-3.4)*22)):0;
  const jaw=i?bell(t,.12,.27,.68,.87)*(2.89+1.9*sin(22*t)):(drink*(a.food?5.7:2.16)+chew*2.81);
  a.face(.03+drink*.16,.075+.63*smile,blink+.41*drink,jaw,.12*taking);
  a.root.updateMatrixWorld(true)
}
function focus(m,t,aspect,still,shirt){
  const {camera}=m;
  const note=still?0:bell(t,.23,.78,1.27,1.71);
  const serve=still?0:bell(t,1.5,1.97,2.31,2.75);
  const sip=still?0:bell(t,2.41,2.97,3.73,4.45);
  const tryOn=shirt&&!still?bell(t,2.51,3.21,4.34,4.69):0;
  const hero=shirt?tryOn:sip;
  const height=1.063-.598*note-.504*serve-(shirt?.175:.496)*hero;
  const width=1.69-.91*note-.82*serve-.84*hero;
  const z=Math.max(height,width/aspect)/(2*Math.tan(camera.fov*Math.PI/360));
  const cx=-.435*hero+.022*serve,cy=1.329-.188*note-.14*serve+(shirt?.046:.174)*hero;
  camera.aspect=aspect;
  camera.position.set(cx+.29*hero+.06*serve,cy+z*(.137+.23*note+.16*serve-.11*hero),z+.046);
  camera.lookAt(cx,cy,.035);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
}
export function stallPose(m,t,clock,aspect=16/9,still=false,owned=false){
  const [buyer,seller]=m.actors,{money,goods,item}=m;
  const shirt=item.kind==='shirt',loaf=item.kind==='bread';
  buyer.food=loaf;
  const a=owned&&t>0?Math.max(1.4,t):t;
  poseActor(buyer,0,a,clock,shirt);poseActor(seller,1,a,clock,shirt);
  const paying=owned?0:bell(t,.10,.35,1.712,1.892);
  const offer=path(t,[[.22,V(-.395,.929,-.192)],[.64,V(-.239,1.139,-.092)],
    [1.02,V(0,1.13,.069)],[1.23,V(0,1.13,.069)],[1.49,V(.177,1.14,.07)],[1.88,V(.416,.94,.164)]]);
  const cashPosition=offer.clone();
  money.visible=paying>.54;money.position.copy(cashPosition);
  const passing=owned?0:bell(t,.61,.977,1.88,2.28);
  const tender=owned?0:bell(t,.008,.206,1.21,1.616);
  const playerCash=V(-.258,.982,-.201).lerp(cashPosition.clone().add(V(-.048,0,.008)),tender);
  const vendorCash=V(.268,.984,.239).lerp(cashPosition.clone().add(V(.048,0,-.008)),passing);
  // Tangan kedua membantu merapikan sisi kaus dari dada hingga pinggang.
  const adjust=shirt?bell(a,2.17,2.674,3.802,4.548):0;
  const stroke=rise(a,3.18,3.926);
  playerCash.lerp(V(-.302-.028*stroke,1.24+.139*rise(a,2.62,3.121)-.228*stroke,-.107),adjust);
  contact(buyer,1,playerCash,1.32*(1-tender)-1.19*adjust,.16+.68*tender+.17*adjust,tender);
  contact(seller,1,vendorCash,1.28*(1-passing),.16+.68*passing,passing);
  const h=levelY+(shirt?.025:loaf?.038:.05),take=bell(a,1.70,2.125,shirt?3.91:4.279,shirt?4.54:4.77);
  const give=bell(a,1.03,1.507,2.18,2.552);
  const grip=bell(a,2.006,2.19,shirt?3.43:4.25,shirt?3.84:4.56);
  const ready=V(.157,h,.054);
  const hands=V(.004,shirt?1.194:1.171,.078);
  const sip=shirt?0:bell(a,2.557,2.992,3.47,3.99);
  const tilt=shirt?1.355*rise(a,2.51,3.14):loaf?-.06*sip:bell(a,2.91,3.309,3.484,3.828)*.68;
  const bite=loaf&&a>=3.216;
  const tiltQ=new T.Quaternion().setFromAxisAngle(V(0,0,1),tilt);
  // Posisi bukaan mulut berasal dari bentuk wajah dan ekspresi pada frame ini.
  const mouth=V(0,-.0009,buyer.lipDepth).applyMatrix4(buyer.lips.matrixWorld);
  const rim=V(loaf?-.07:-.041,loaf?0:.05,0).applyQuaternion(tiltQ);
  const target=mouth.clone().sub(rim);
  const holding=path(a,[[1.5,ready],[1.78,V(.134,1.155,.064)],[2.095,hands],[2.236,hands],
    [2.605,V(-.19,1.216,.084)],[3.564,V(-.208,shirt?1.251:1.315,.097)],[3.925,V(-.225,1.185,.101)],[4.29,V(-.136,h,.102)]]);
  holding.lerp(target,sip);
  if(shirt)holding.lerp(V(-.342-.02*stroke,1.37-.209*stroke,.004),rise(a,2.48,3.128));
  if(shirt)goods.root.scale.y=1-.596*rise(a,2.5,3.125);
  goods.root.position.copy(holding);goods.root.quaternion.copy(tiltQ);
  if(goods.liquid){
    goods.liquid.rotation.z=-tilt;
    const fluid=.041-.024*rise(a,3.06,3.56),atRim=.047-.037*Math.tan(tilt);
    goods.liquid.scale.x=1/Math.cos(tilt);
    goods.liquid.position.y=lerp(fluid,atRim,rise(tilt,.08,.345))
  }
  if(goods.bite)goods.bite.visible=!bite;
  const reachL=shirt?V(-.092,-.002,.018+.058*rise(a,2.48,3.15)):loaf?V(-.018,-.002,.006):V();
  const reachR=shirt?V(.092,-.002,-.021):loaf?V(.026,0,0):V();
  const left=V(-.245,.987,.204).lerp(holding.clone().add(reachL.applyQuaternion(tiltQ)),take);
  const right=V(.244,.989,-.211).lerp(holding.clone().add(reachR),give);
  const sellerGrip=bell(a,1.345,1.52,2.18,2.387);
  const roll=shirt?1.52-1.42*rise(a,2.46,3.155):loaf?.36:0;
  if(shirt)left.lerp(V(-.277-.026*stroke,1.375-.212*stroke,.132),rise(a,2.54,3.135)*(1-rise(a,3.85,4.5)));
  contact(buyer,0,left,lerp(-1.31,roll,take),.16+grip*(shirt?.19:.81),0,shirt?.17*adjust:tilt);
  contact(seller,0,right,lerp(-1.29,shirt?1.52:roll,give),.16+sellerGrip*(shirt?.21:.79),0);
  if(shirt)goods.root.visible=a<3.15;
  const shades=m.props.shades;
  contactShadow(shades[0],holding,shirt?.14:loaf?.082:.065,shirt?.116:.062,h-levelY);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const point=m.actors[i].hands[j].root.position.clone();point.x+=i?.037:-.037;
    contactShadow(shades[1+i*2+j],point,.074,.054,.019)
  }
  m.mouth=mouth;m.sip=sip;m.rim=rim.clone().add(holding);
  focus(m,a,aspect,still,shirt);
  for(const actor of m.actors)actor.root.updateMatrixWorld(true)
}
