import {kampung,mast as bambooMast} from './bambu.js';
import {courtyard} from './bosbambu.js';
import {BOSBAMBU} from './jawara.js';
import {addChampions,updateChampions} from './pesilat.js';
import {roadside,postBounds,pinOffsets} from './poles.js';
import {createResidents,crowd,vendorLook,serve} from './warga.js';
import {walkable,ground} from './streets.js';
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
    for(const q of [-1,1]){
      const px=x+q*(w*.5-.093),pz=edge+side*.78;
      const top=h-.38,base=ground(px,pz)>.05?ground(px,pz)-.02:-.032;
      const pole=box(scene,'#534940',px,(top+base)*.5,pz,.084,top-base,.084);
      scene.userData.postsInView.push({model:pole,x:px,z:pz,r:.061});
      coll.push(postBounds(px,pz,.042,'awning'))
    }
    box(scene,'#292f32',x,h-.42,edge+side*.923,w+.39,.122,.071)
  }
}
coll.push({x,z,w:w/2+.25,d:d/2+.25});
}
function tree(s,x,z,size=1){s.userData.district.palm(x,z,size)}
function lamppost(scene,post){
  const {x,z,y,dx,dz}=post;
  const pole=new T.Group();pole.name='Lampu trotoar';pole.position.set(x,y,z);
  pole.rotation.y=Math.atan2(dx,dz);scene.add(pole);post.model=pole;
  obj(pole,'cyl','#68645c',0,.19,0,.126,.38,.126);
  obj(pole,'cyl','#4e5657',0,2.86,0,.068,5.50,.068);
  box(pole,'#30393b',0,5.38,0,.113,.084,1.06);
  for(const off of pinOffsets)obj(pole,'cyl','#b7b7a6',0,5.508,off,.046,.204,.046);
  box(pole,'#495b5e',0,4.77,.70,.074,.082,1.47);
  const brace=box(pole,'#475456',0,4.57,.39,.045,.047,.88);
  brace.rotation.x=-.49;
  box(pole,'#384448',0,4.768,1.45,.34,.126,.65);
  const bulb=box(pole,'#ffe3a5',0,4.698,1.45,.308,.057,.55,false);
  bulb.material.emissive.set('#ffb05c');bulb.material.emissiveIntensity=2.3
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
// Halangan tipis di depan tokoh disembunyikan dari kamera tanpa mengubah batas tabrakan.
export function clearSight(posts,camera,player,other=null){
  if(!posts)return;
  function blocks(b,p){
    if(!p)return false;
    const dx=p.x-camera.x,dz=p.z-camera.z,px=b.x-camera.x,pz=b.z-camera.z;
    const t=(dx*px+dz*pz)/Math.max(.0001,dx*dx+dz*dz);
    if(t<0||t>=1)return false;
    const r=b.r+.073+t*.226+(b.model.visible?0:.055);
    return (px-t*dx)**2+(pz-t*dz)**2<r*r
  }
  for(const b of posts)b.model.visible=!(blocks(b,player)||blocks(b,other))
}
export function makeWorld(){
seed=181;const scene=new T.Scene();scene.background=new T.Color('#a5bdc9');scene.fog=new T.FogExp2('#d6aa87',.0165);lights(scene);scene.userData.district=district(scene);
const coll=[],npcs=createResidents(),postsInView=scene.userData.postsInView=[];
for(const a of [-33,0,33]){road(scene,a,0,6.4,84);road(scene,0,a,84,6.4)}
for(const a of [-33,0,33]){for(const side of [-1,1]){curb(scene,a+side*3.7,0,.9,82);curb(scene,0,a+side*3.7,82,.9)}}
// Distinct districts: industrial blocks, residential alley, pasar and public arena.
building(scene,coll,-24,-23,11,12,5.2,'#a1a5a0','#606c64','factory');building(scene,coll,-13,-21,8,9,4,'#b9b6a4','#72796e','factory');
for(let i=0;i<2;i++){obj(scene,'cyl','#a4a49a',-25+i*2.1,5.4,-28,.50,5,.50);obj(scene,'cyl','#6e756d',-25+i*2.1,7.75,-28,.57,.45,.57)}
sign(scene,'KAWASAN INDUSTRI','Pekerjaan harian',-31,3,-23);
for(let i=0;i<3;i++){building(scene,coll,7+i*8,15,6,5,3,['#c2ac91','#a6b2a0','#c1b9a2'][i],'#865d47')};sign(scene,'KONTRAKAN','Tempat tinggal',8,2.8,8);
building(scene,coll,24,-19,11,7,4,'#b9b9a7','#314b45','factory');sign(scene,'SASANA RANTAU','Latihan fisik',28,2.8,-13);
building(scene,coll,13,-20.45,6,7,3,'#bda58c','#a36d48');building(scene,coll,22,-28,7,5,2.8,'#c9c4a6','#63756b');sign(scene,'PASAR RANTAU','Toko kostum',7,2.8,-30);
sign(scene,'KEDAI SENJA','Kopi dan roti',14,2.75,-29.25);
for(let i=0;i<3;i++){let x=6+i*4;box(scene,'#a68a5d',x,.45,-27,2.5,.9,1.6);box(scene,i%2?'#e9c887':'#ae6445',x,2,-27,2.8,.16,2);for(const side of [-1,1])for(const front of [-1,1])obj(scene,'cyl','#655d4c',x+side*1.12,1.404,-27+front*.68,.043,1.05,.043);}
building(scene,coll,-20,18,9,6,3,'#c7b09a','#87664d');sign(scene,'WARUNG PANCO','Kompetisi kekuatan',-17,2.8,27);
box(scene,'#735b41',-17,.7,24,2.3,.15,1.2);for(const side of [-1,1])box(scene,'#5b4938',-17+side*.9,.35,24,.12,.7,.12);
box(scene,'#ac9472',24,.08,25,11,.16,11,false);box(scene,'#476664',25,.19,26,8.5,.22,8.5,false);for(const side of [-1,1]){box(scene,'#d9d6b8',25+side*4.1,.32,26,.10,.02,8.2,false);box(scene,'#d9d6b8',25,.32,26+side*4.1,8.2,.02,.10,false)}sign(scene,'GELANGGANG','Silat · Karate · Boxing',30,3.1,27);
sign(scene,'SIRKUIT SEPEDA','Balap keliling kota',-33,3.0,4);
for(const [x,z] of [[-21,10],[-12,10],[-21,-8],[-12,-8],[14,-9],[21,8],[11,24],[-10,24]])building(scene,coll,x,z,5.8,5.3,2.5+rnd()*.6,['#cab89c','#b8bfae','#ceb4a3','#a9b5a2'][Math.floor(rnd()*4)],['#855c49','#748078','#987252'][Math.floor(rnd()*3)]);
for(const x of [-39,-5,5,39])for(let z=-40;z<=40;z+=8){if(Math.abs(z)<5||Math.abs(z-33)<5||Math.abs(z+33)<5)continue;tree(scene,x,z,.75+rnd()*.35)}
for(const z of [-39,39])for(let x=-28;x<=28;x+=8)if(Math.abs(x)>5)tree(scene,x,z===39&&Math.abs(x)>8?43.2:z,.9);
const posts=roadside();
for(const row of posts.rows)for(const pole of row){
  lamppost(scene,pole);postsInView.push({model:pole.model,x:pole.x,z:pole.z,r:.128});coll.push(postBounds(pole.x,pole.z,.126,'lamp'))
}
for(const f of posts.flags){
  const mast=bambooMast(scene,f);
  mast.name='Tiang umbul';postsInView.push({model:mast,x:f.x,z:f.z,r:.042});coll.push(postBounds(f.x,f.z,.046,'flag'))
}
for(let i=0;i<11;i++){
  const x=-40+i*8;
  for(const z of [-47,47])building(scene,coll,x,z,7.2,5,2.8+rnd()*1.8,'#a59a82','#8e5640',i%3===0?'shop':'house');
  for(const side of [-1,1])building(scene,coll,side*47,x,5,5.7,3.2+rnd()*2.3,'#9a9382','#715649',i%4===1?'factory':'house')
}
scene.userData.district.street(posts);

sign(scene,'FUTSAL RANTAU','3 lawan 3',-8,2.9,16);
const markers=[];
for(const p of PLACES){let ring=new T.Mesh(new T.RingGeometry(.83,1.08,40),new T.MeshBasicMaterial({color:p.color,side:T.DoubleSide,transparent:true,opacity:.85}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.22,p.z);scene.add(ring);markers.push(ring)}
// Penghalang rendah juga menahan kaki pemain.
coll.push({x:-17,z:24,w:1.15,d:.60,low:true});
for(const x of [6,10,14])coll.push({x,z:-27,w:1.25,d:.8,low:true});
const vendors=[6.51,14].map((x,i)=>{
  const z=-25.86,person=makeCharacter(vendorLook(i));
  person.position.set(x,ground(x,z),z);person.rotation.y=Math.PI;
  person.name=i?'Penjual kopi':'Pedagang pasar';scene.add(person);
  coll.push({x,z,w:.25,d:.215,low:true});
  for(const j of [-1,0,1]){
    if(i){
      const cx=x+.215*j;
      obj(scene,'cyl','#ede1c8',cx,.968,-27.21,.058,.136,.058);
      obj(scene,'cyl','#522e1d',cx,1.038,-27.21,.05,.005,.05);
      obj(scene,'cyl','#a55539',cx,1.017,-27.21,.059,.009,.059)
    }else{
      for(let f=0;f<3;f++)box(scene,['#9a4b36','#e5ae5a','#306657'][(j+f+3)%3],x-.44+j*.466,.935+.071*f,-27.19,.37,.069,.283)
    }
  }
  return person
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
const challengers=addChampions(coll);
courtyard(scene,BOSBAMBU,ground(BOSBAMBU.x,BOSBAMBU.z),coll,postsInView);
const village=kampung(scene,coll,posts);
return {scene,village,coll,posts,postsInView,markers,npcs,challengers,checkpoint,fans,sky:scene.userData.district.sky,labels:scene.children.filter(o=>o.userData.label),update(dt,player=null,profile=null){
  village.update(dt);
  updateChampions(scene,challengers,player,dt,profile);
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
  for(const [i,actor] of vendors.entries())serve(actor,i,player,dt);
  crowd(this,dt,player)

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
