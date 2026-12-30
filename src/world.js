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
const c=document.createElement('canvas');c.width=512;c.height=128;let a=c.getContext('2d');a.fillStyle='#183128';a.fillRect(0,0,512,128);a.fillStyle='#c5eb75';a.fillRect(0,0,512,6);a.font='bold 34px sans-serif';a.textAlign='center';a.fillStyle='#f2f4e7';a.fillText(text,256,62,485);a.font='22px sans-serif';a.fillStyle='#d4e3cf';a.fillText(subtitle,256,97,480);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map,depthTest:true}));m.scale.set(6,1.5,1);return m;
}
function sign(scene,text,sub,x,y,z){const sp=label(text,sub);sp.position.set(x,y,z);scene.add(sp);return sp}
function building(scene,coll,x,z,w,d,h,co,roof,kind='house'){
box(scene,co,x,h/2,z,w,h,d);box(scene,roof,x,h+.12,z,w+.4,.24,d+.4);if(kind==='house'){const r=obj(scene,'cone',roof,x,h+.62,z,Math.max(w,d)*.72,1.3,Math.max(w,d)*.72);r.rotation.y=Math.PI/4;r.scale.x=w*.76;r.scale.z=d*.76}
box(scene,'#33443c',x,h*.30,z+d/2+.03,w*.20,h*.59,.08);const count=Math.max(2,Math.floor(w/1.9));for(let i=0;i<count;i++){
let xx=x-w/2+(i+.5)*w/count;if(Math.abs(xx-x)<w*.12)continue;box(scene,'#516468',xx,h*.62,z+d/2+.06,.75,.78,.08,false);box(scene,'#b4b9ab',xx,h*.62,z+d/2+.11,.045,.76,.02,false);box(scene,'#b4b9ab',xx,h*.62,z+d/2+.11,.75,.04,.02,false)}
for(let q=0;q<Math.floor(d/2.2);q++){box(scene,'#52666a',x+w/2+.06,h*.61,z-d/2+1.2+q*2.2,.07,.7,.85,false)}
coll.push({x,z,w:w/2+.25,d:d/2+.25});
}
function tree(s,x,z,size=1){obj(s,'cyl','#665247',x,1.2*size,z,.13*size,2.4*size,.13*size);for(let i=0;i<3;i++){let a=i*2.09;obj(s,'sphere',i===0?'#3d714b':'#527e4e',x+Math.cos(a)*.53*size,2.6*size+i*.16,z+Math.sin(a)*.53*size,1.05*size,1.05*size,.95*size)}}
function lamppost(s,x,z){obj(s,'cyl','#54625d',x,2,z,.06,4,.06);box(s,'#59665f',x+.30,3.93,z,.65,.10,.15);box(s,'#f2d79d',x+.52,3.84,z,.24,.06,.20,false)}
function road(s,x,z,w,d){box(s,'#454e50',x,.016,z,w,.035,d,false);if(w>d){for(let a=x-w/2+2;a<x+w/2;a+=4)box(s,'#b5b79f',a,.044,z,1.7,.01,.09,false)}else{for(let a=z-d/2+2;a<z+d/2;a+=4)box(s,'#b5b79f',x,.044,a,.09,.01,1.7,false)}}
function curb(s,x,z,w,d){box(s,'#969890',x,.08,z,w,.13,d,false)}
function lights(scene){scene.add(new T.HemisphereLight('#b1d2e9','#77684a',2.2));const sun=new T.DirectionalLight('#fff0cf',2.7);sun.position.set(-28,42,15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:100});sun.shadow.bias=-.00025;sun.shadow.normalBias=.04;scene.add(sun)}
export function makeWorld(){
seed=181;const scene=new T.Scene();scene.background=new T.Color('#a5bdc9');scene.fog=new T.Fog('#b2c4bf',42,115);lights(scene);
const coll=[],npcs=[];box(scene,'#83916b',0,-.13,0,108,.22,108,false);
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
box(scene,'#ac9472',24,.08,25,11,.16,11,false);box(scene,'#6b8474',25,.19,26,8.5,.22,8.5,false);for(const side of [-1,1]){box(scene,'#d9d6b8',25+side*4.1,.32,26,.10,.02,8.2,false);box(scene,'#d9d6b8',25,.32,26+side*4.1,8.2,.02,.10,false)}sign(scene,'GELANGGANG','Silat · Karate · Boxing',30,3.1,27);
sign(scene,'SIRKUIT SEPEDA','Balap keliling kota',-33,3.0,4);
for(const [x,z] of [[-21,10],[-12,10],[-21,-8],[-12,-8],[14,-9],[21,8],[11,24],[-10,24]])building(scene,coll,x,z,5.8,5.3,2.5+rnd()*.6,['#cab89c','#b8bfae','#ceb4a3','#a9b5a2'][Math.floor(rnd()*4)],['#855c49','#748078','#987252'][Math.floor(rnd()*3)]);
for(const x of [-39,-5,5,39])for(let z=-40;z<=40;z+=8){if(Math.abs(z)<5||Math.abs(z-33)<5||Math.abs(z+33)<5)continue;tree(scene,x,z,.75+rnd()*.35)}
for(const z of [-39,39])for(let x=-28;x<=28;x+=8)if(Math.abs(x)>5)tree(scene,x,z,.9);
for(let a=-28;a<=28;a+=14){lamppost(scene,-29.5,a);lamppost(scene,29.5,a);lamppost(scene,a,3.6);}
for(const p of PLACES){let ring=new T.Mesh(new T.RingGeometry(.83,1.08,40),new T.MeshBasicMaterial({color:p.color,side:T.DoubleSide,transparent:true,opacity:.85}));ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.22,p.z);scene.add(ring)}
const npcPaths=[[[-28,3],[-10,3]],[[-3,-26],[-3,-8]],[[30,12],[30,-8]],[[-30,28],[-30,12]],[[3,-11],[3,-28]]];
npcPaths.forEach((p,i)=>{const model=makeCharacter({skin:i%3,hair:i%4,shirt:['cream','navy','olive','brick','black'][i]});scene.add(model);npcs.push({model,a:p[0],b:p[1],t:i*.2,dir:1})});
const checkpoint=new T.Mesh(new T.TorusGeometry(1.7,.11,8,40),new T.MeshBasicMaterial({color:'#d6ff76',transparent:true,opacity:.9}));checkpoint.visible=false;scene.add(checkpoint);
return {scene,coll,npcs,checkpoint,update(dt){for(const n of npcs){n.t+=dt*.085*n.dir;if(n.t>1||n.t<0){n.t=Math.max(0,Math.min(1,n.t));n.dir*=-1}const x=n.a[0]+(n.b[0]-n.a[0])*n.t,z=n.a[1]+(n.b[1]-n.a[1])*n.t;n.model.position.set(x,.02,z);n.model.rotation.y=Math.atan2((n.b[0]-n.a[0])*n.dir,(n.b[1]-n.a[1])*n.dir);animateCharacter(n.model,dt,{move:.6})}}};
}
export function canMove(world,x,z){return Math.abs(x)<43&&Math.abs(z)<43&&!world.coll.some(b=>Math.abs(x-b.x)<b.w+.34&&Math.abs(z-b.z)<b.d+.34)}
export function makeStudio(){const scene=new T.Scene();scene.background=new T.Color('#81999a');scene.fog=new T.Fog('#81999a',12,25);lights(scene);box(scene,'#50675f',0,-.19,0,100,.35,100);const platform=obj(scene,'cyl','#344a43',0,.06,0,1.15,.16,1.15);platform.receiveShadow=true;return scene}
export function makeRenderer(canvas){const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,1.35));r.shadowMap.enabled=!matchMedia('(pointer:coarse)').matches;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;return r}
