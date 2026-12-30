import {RESIDENTS,walkable,ground,updateResident} from './streets.js';
import {texture} from './surfaces.js';
import {district} from './district.js';
import {SoftwareRenderer} from './software.js';
import * as T from '../vendor/three.module.min.js';
import {PLACES,ROUTE} from './data.js';
import {makeCharacter,animateCharacter} from './character.js';
const geo={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,12,8),cyl:new T.CylinderGeometry(1,1,1,12),cone:new T.ConeGeometry(1,1,8)};
let seed=181;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const mats=new Map();
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.91}));return mats.get(c)}
function obj(scene,type,c,x,y,z,sx,sy,sz,cast=true){const m=new T.Mesh(geo[type],mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m}
const box=(s,c,x,y,z,sx,sy,sz,cast=true)=>obj(s,'box',c,x,y,z,sx,sy,sz,cast);
function label(text,subtitle){
const c=document.createElement('canvas');c.width=512;c.height=128;let a=c.getContext('2d');a.fillStyle='#172425';a.fillRect(0,0,512,128);a.fillStyle='#ffc579';a.fillRect(0,0,512,6);a.font='bold 34px sans-serif';a.textAlign='center';a.fillStyle='#f2f4e7';a.fillText(text,256,62,485);a.font='22px sans-serif';a.fillStyle='#d4e3cf';a.fillText(subtitle,256,97,480);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map,depthTest:true}));m.scale.set(3.2,.80,1);m.userData.label=true;return m;
}
function sign(scene,text,sub,x,y,z){const sp=label(text,sub);sp.position.set(x,y,z);scene.add(sp);return sp}
function building(scene,coll,x,z,w,d,h,co,roof,kind='house'){
const big=kind==='factory';
scene.userData.district.facade(x,z,w,d,h,kind);
box(scene,co,x,h/2,z,w,h,d);
box(scene,big?'#35434a':'#493931',x,h+.012,z,w+.65,.105,d+.64);
if(!big){
  box(scene,roof,x,h+Math.min(1.66,d*.24),z,w+.92,.14,.18);
  for(const side of [-1,1]){
    const edge=z+side*d/2;
    box(scene,'#756e5d',x,.077,edge+side*.19,w+.16,.148,.42);
    const awning=box(scene,'#394e49',x,h-.315,edge+side*.39,w+.37,.076,1.14);
    awning.rotation.x=side*.15;
    if(z!==15)for(const q of [-1,1])box(scene,'#534940',x+q*(w*.5-.053),h*.44,edge+side*.77,.078,h*.88,.078)
    box(scene,'#292f32',x,h-.42,edge+side*.923,w+.39,.122,.071)
  }
}
coll.push({x,z,w:w/2+.25,d:d/2+.25});
}
function tree(s,x,z,size=1){s.userData.district.palm(x,z,size)}
function lamppost(s,x,z){
  const side=z<0?1:-1;
  obj(s,'cyl','#364348',x,2.87,z,.073,5.74,.073);
  box(s,'#303331',x,5.4,z,.13,.1,1.06);
  box(s,'#394446',x,4.82,z+side*.71,.086,.09,1.61);
  box(s,'#394447',x,4.81,z+side*1.45,.34,.13,.65);
  const bulb=box(s,'#ffd998',x,4.737,z+side*1.45,.317,.067,.58,false);
  bulb.material.emissive.set('#ffb05c');bulb.material.emissiveIntensity=2.4
}
function road(s,x,z,w,d){
  const horiz=w>d;
  for(let a=-41;a<42;a+=4){
    if(Math.abs(a)<3.8||Math.abs(Math.abs(a)-33)<3.8)continue;
    box(s,'#e2d8ba',x+(horiz?a:0),.048,z+(horiz?0:a),horiz?1.72:.093,.008,horiz?.093:1.72,false)
  }
}
function curb(s,x,z,w,d){
  for(const t of [-16.5,16.5])box(s,'#79756a',x+(w>d?t:0),.071,z+(w>d?0:t),w>d?25:w,.14,w>d?d:25,false)
}
function lights(scene){scene.add(new T.HemisphereLight('#cce6ff','#d3ac8b',1.66));const sun=new T.DirectionalLight('#ffd29c',3.05);sun.position.set(-58,33,-29);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:100});sun.shadow.bias=-.00025;sun.shadow.normalBias=.04;scene.add(sun)}
export function makeWorld(){
seed=181;const scene=new T.Scene();scene.background=new T.Color('#a5bdc9');scene.fog=new T.FogExp2('#d6aa87',.0165);lights(scene);scene.userData.district=district(scene);
const coll=[],npcs=[];
for(const a of [-33,0,33]){road(scene,a,0,6.4,84);road(scene,0,a,84,6.4)}
for(const a of [-33,0,33]){for(const side of [-1,1]){curb(scene,a+side*3.7,0,.9,82);curb(scene,0,a+side*3.7,82,.9)}}
// Distinct districts: industrial blocks, residential alley, pasar and public arena.
building(scene,coll,-24,-23,11,12,5.2,'#a1a5a0','#606c64','factory');building(scene,coll,-13,-21,8,9,4,'#b9b6a4','#72796e','factory');
for(let i=0;i<2;i++){obj(scene,'cyl','#a4a49a',-25+i*2.1,5.4,-28,.50,5,.50);obj(scene,'cyl','#6e756d',-25+i*2.1,7.75,-28,.57,.45,.57)}
sign(scene,'KAWASAN INDUSTRI','Pekerjaan harian',-31,3,-23);
for(let i=0;i<3;i++){building(scene,coll,7+i*8,15,6,5,3,['#c2ac91','#a6b2a0','#c1b9a2'][i],'#865d47')};sign(scene,'KONTRAKAN','Tempat tinggal',8,2.8,8);
building(scene,coll,24,-19,11,7,4,'#b9b9a7','#314b45','factory');sign(scene,'SASANA RANTAU','Latihan fisik',28,2.8,-13);
building(scene,coll,13,-24,6,7,3,'#bda58c','#a36d48');building(scene,coll,22,-28,7,5,2.8,'#c9c4a6','#63756b');sign(scene,'PASAR RANTAU','Toko kostum',7,2.8,-30);
for(let i=0;i<3;i++){let x=6+i*4;box(scene,'#a68a5d',x,.45,-27,2.5,.9,1.6);box(scene,i%2?'#e9c887':'#ae6445',x,2,-27,2.8,.16,2);for(let side of [-1,1])obj(scene,'cyl','#655d4c',x+side*1.0,1.5,-27,.045,1.1,.045);}
building(scene,coll,-20,18,9,6,3,'#c7b09a','#87664d');sign(scene,'WARUNG PANCO','Kompetisi kekuatan',-17,2.8,27);
box(scene,'#735b41',-17,.7,24,2.3,.15,1.2);for(const side of [-1,1])box(scene,'#5b4938',-17+side*.9,.35,24,.12,.7,.12);
box(scene,'#ac9472',24,.08,25,11,.16,11,false);box(scene,'#476664',25,.19,26,8.5,.22,8.5,false);for(const side of [-1,1]){box(scene,'#d9d6b8',25+side*4.1,.32,26,.10,.02,8.2,false);box(scene,'#d9d6b8',25,.32,26+side*4.1,8.2,.02,.10,false)}sign(scene,'GELANGGANG','Silat · Karate · Boxing',30,3.1,27);
sign(scene,'SIRKUIT SEPEDA','Balap keliling kota',-33,3.0,4);
for(const [x,z] of [[-21,10],[-12,10],[-21,-8],[-12,-8],[14,-9],[21,8],[11,24],[-10,24]])building(scene,coll,x,z,5.8,5.3,2.5+rnd()*.6,['#cab89c','#b8bfae','#ceb4a3','#a9b5a2'][Math.floor(rnd()*4)],['#855c49','#748078','#987252'][Math.floor(rnd()*3)]);
for(const x of [-39,-5,5,39])for(let z=-40;z<=40;z+=8){if(Math.abs(z)<5||Math.abs(z-33)<5||Math.abs(z+33)<5)continue;tree(scene,x,z,.75+rnd()*.35)}
for(const z of [-39,39])for(let x=-28;x<=28;x+=8)if(Math.abs(x)>5)tree(scene,x,z,.9);
for(let a=-42;a<=42;a+=14){lamppost(scene,a,3.67);lamppost(scene,a,-3.67);if(Math.abs(a)<35){lamppost(scene,-29.5,a);lamppost(scene,29.5,a)}}
for(let i=0;i<11;i++){
  const x=-40+i*8;
  for(const z of [-47,47])building(scene,coll,x,z,7.2,5,2.8+rnd()*1.8,'#a59a82','#8e5640',i%3===0?'shop':'house');
  for(const side of [-1,1])building(scene,coll,side*47,x,5,7.3,3.2+rnd()*2.3,'#9a9382','#715649',i%4===1?'factory':'house')
}
scene.userData.district.street();

sign(scene,'FUTSAL RANTAU','3 lawan 3',-8,2.9,16);
for(const p of PLACES){let ring=new T.Mesh(new T.RingGeometry(.83,1.08,40),new T.MeshBasicMaterial({color:p.color,side:T.DoubleSide,transparent:true,opacity:.85}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.22,p.z);scene.add(ring)}
// Penghalang rendah juga menahan kaki pemain.
coll.push({x:-17,z:24,w:1.15,d:.60,low:true});
for(const x of [6,10,14])coll.push({x,z:-27,w:1.25,d:.8,low:true});
for(let a=-42;a<=42;a+=14){
  for(const z of [3.67,-3.67])coll.push({x:a,z,w:.073,d:.073,low:true});
  if(Math.abs(a)<35)for(const x of [-29.5,29.5])coll.push({x,z:a,w:.073,d:.073,low:true})
}
RESIDENTS.forEach(([id,name,a,b,lines],i)=>{
  const model=makeCharacter({skin:i%3,face:(i+1)%3,hair:i%4,cut:i%3,denim:i%3,
    beard:[1,0,2,0,1,0][i],shoes:(i+1)%3,shirt:['cream','navy','olive','brick','black','orange'][i]});
  const t=i===5?.24:i*.2,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
  model.name=name;model.position.set(x,ground(x,z),z);
  model.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
  scene.add(model);npcs.push({id,name,lines,kind:'resident',a,b,model,t,dir:1,wave:0,wait:0,line:0,speed:i===5?.65:1.16+i*.056})
});
const arenaSurface=new T.Mesh(new T.PlaneGeometry(8.45,8.45),new T.MeshStandardMaterial({map:texture('matras'),roughness:.81}));
arenaSurface.receiveShadow=true;arenaSurface.rotation.x=-Math.PI/2;arenaSurface.position.set(25,.307,26);scene.add(arenaSurface);
const fans=[
  [21.1,20.92,{hair:2,face:2,skin:0,shirt:'orange',cut:1}],
  [22.01,21.15,{hair:3,face:1,skin:1,shirt:'navy',print:2,body:1.11}],
  [26.82,21.23,{hair:1,face:0,skin:2,shirt:'teal',cut:2,hat:1}],
  [27.78,21.07,{hair:0,face:1,skin:0,shirt:'cream',print:1}],
  [28.59,20.98,{hair:2,face:2,skin:1,shirt:'brick',cut:1,eyewear:1}]
].map(([x,z,look],i)=>{
  const fan=makeCharacter(look);scene.add(fan);fan.position.set(x,.17,z);fan.rotation.y=(25-x)*.138;
  fan.visible=false;fan.userData.breath=i;return fan
});
const checkpoint=new T.Mesh(new T.TorusGeometry(1.7,.11,8,40),new T.MeshBasicMaterial({color:'#d6ff76',transparent:true,opacity:.9}));checkpoint.visible=false;scene.add(checkpoint);
return {scene,coll,npcs,checkpoint,fans,sky:scene.userData.district.sky,labels:scene.children.filter(o=>o.userData.label),update(dt,player=null){
  for(const [i,c] of fans.entries())if(c.visible){
    animateCharacter(c,dt,{});
    const rig=c.userData;
    const tick=rig.breath*2.7+i*.78;
    rig.arms[1].rotation.x=-1.52-.3*Math.cos(tick);
    rig.fore[1].rotation.x=-1.03+.12*Math.sin(tick);
    rig.arms[0].rotation.x=-1.18-.41*Math.sin(tick);
    rig.fore[0].rotation.x=-1.16;
    rig.shadow.position.y=.002;
  }
  for(const n of npcs)updateResident(n,dt,player,animateCharacter)
}};
}
export const canMove=walkable;
export function makeStudio(){
  const scene=new T.Scene();
  scene.userData.studio=true;
  studioLight(scene,0);
  return scene
}
export function studioLight(scene,mode){
  for(const item of [...scene.children])if(item.isLight)scene.remove(item);
  scene.userData.lightMode=mode;
  const [key,fill,rim,sky,ground]=[
    ['#fff0dc','#badbff','#ffac5f','#ffeadb','#bfaca1'],
    ['#fffdf8','#e4f1ff','#e6f3ff','#fffefa','#b4b6c0'],
    ['#dceeff','#e4edff','#84c9ff','#e3f4ff','#988c94']
  ][mode];
  scene.add(new T.HemisphereLight(sky,ground,1.42));
  for(const [color,intensity,x,y,z] of [[key,2.03,-3,2.4,3.7],[fill,.86,3,1.15,2.3],[rim,3.9,3,1.6,-2.25],['#d1e7ff',1.1,-2,.6,-3]]){
    const source=new T.DirectionalLight(color,intensity);
    source.position.set(x,y,z);scene.add(source)
  }
}
export function makeRenderer(canvas){
  const settings={alpha:true,antialias:true,powerPreference:'high-performance'};
  let context;try{context=canvas.getContext('webgl2',settings)}catch{}
  if(!context)return new SoftwareRenderer(canvas);
  const r=new T.WebGLRenderer({canvas,context,...settings});
  r.setPixelRatio(Math.min(devicePixelRatio,1.5));
  r.shadowMap.enabled=!matchMedia('(pointer:coarse)').matches;
  r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;
  r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;return r
}
