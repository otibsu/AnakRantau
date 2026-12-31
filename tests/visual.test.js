import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const projectFile=p=>new URL('../'+p,import.meta.url);

import * as T from '../vendor/three.module.min.js';
import {initialProfile,normalize,packLook,unpackLook,saveProfile,loadProfile} from '../src/data.js';
import {makeCharacter,animateCharacter,releaseRig} from '../src/character.js';
import {Game} from '../src/main.js';
import {Network} from '../src/net.js';
import {makeStudio,studioLight} from '../src/world.js';

test('Migration preserves purchases, stats, position, original hair, and selected outfit',()=>{
 const old={name:'Ari',cash:23450,xp:805,hair:0,inventory:['cream','teal','navy','brick'],shirt:'brick',position:[-1,26]};
 const p=normalize(old);
 for(const k of ['name','cash','xp','shirt','hair','position'])assert.deepEqual(p[k],old[k]);
 for(const k of ['hat','eyewear','print','jaw','mouth','nose','eyes','hairTint','denim','cut','shoes'])assert.equal(p[k],0,k);
 assert.equal(normalize({...old,shirt:'olive'}).shirt,'teal');
 const tmp=new Map();globalThis.localStorage={getItem:k=>tmp.get(k),setItem:(k,v)=>tmp.set(k,v)};
 const next={...p,hat:1,hairTint:2,cut:2,print:1,denim:2,eyewear:2,shoes:1,eyes:-49,nose:73,mouth:11,jaw:28};
 assert(saveProfile(next));assert.deepEqual(loadProfile(),next);
 delete globalThis.localStorage
});
test('Optional room payload decodes and obeys Firebase rule for appearance',()=>{
 const rules=JSON.parse(fs.readFileSync(projectFile('firebase/database.rules.json'),'utf8')).rules;
 const specification=rules.rooms.$room.players.$uid.details['.validate'];
 const re=new RegExp(specification.split('/')[1]);
 const n=new Network(()=>{},()=>{});n.dbapi={serverTimestamp:()=>12345};
 for(const k of [-100,-91,0,11,100]){
   const p=initialProfile('Test',{jaw:k,mouth:-k,nose:k,eyes:-k,hairTint:2,hat:1,eyewear:2,print:1,cut:1,denim:2,shoes:0});
   const pose={x:2,z:-9,yaw:-1.5,move:0};const packed=packLook(p);
   assert(re.test(packed));assert.equal(packed.length,19);
   for(const [key,v] of Object.entries(unpackLook(packed)))assert.equal(v,p[key]||0);
   n.basicLook=false;assert.equal(n.payload(p,pose).details,packed);
   n.basicLook=true;assert(!Object.hasOwn(n.payload(p,pose),'details'))
 }
 for(const bad of [undefined,null,{},'111','9'.repeat(19),'200'.repeat(4)+'2121999'])assert.deepEqual(unpackLook(bad),{})
});
test('Facial controls change the 3D surface while retaining the UV landmarks',()=>{
 const base=makeCharacter(initialProfile()).getObjectByName('Wajah').geometry.attributes;
 for(const k of ['jaw','eyes','nose','mouth']){
   const morph=makeCharacter(initialProfile('Test',{[k]:100})).getObjectByName('Wajah').geometry.attributes;
   assert.deepEqual(base.uv.array,morph.uv.array);
   assert(base.position.array.some((v,i)=>Math.abs(morph.position.array[i]-v)>.0005),k);
 }
});
test('All appearance choices have finite positions, UVs, colors, normals, and indices at both detail levels',()=>{
 const scene=new T.Scene();
 for(let i=0;i<12;i++){
   const ex=i%2?100:-100;
   const p=initialProfile('Model',{face:i%3,skin:i%3,hair:i%4,cut:i%3,hat:Math.floor(i/4),eyewear:(i+1)%3,print:(i+2)%3,
     denim:i%3,shoes:(i+1)%3,body:i%2?.85:1.2,jaw:ex,nose:-ex,eyes:ex,mouth:ex,hairTint:i%3});
   for(const detail of [false,true]){
     const rig=makeCharacter(p,{detail});scene.add(rig);
     animateCharacter(rig,.12,{attack:.42,style:['Silat','Boxing','Karate'][i%3]});
     rig.updateMatrixWorld();
     rig.traverse(o=>{
       assert(o.matrixWorld.elements.every(Number.isFinite),o.name);
       if(!o.isMesh)return;
       const g=o.geometry;
       for(const [key,attr] of Object.entries(g.attributes)){
         for(const v of attr.array)if(!Number.isFinite(v))assert.fail(o.name+' '+key+' '+i);
       }
       for(const j of g.index.array)if(j>=g.attributes.position.count)assert.fail(o.name+' index')
     });
     releaseRig(rig);assert.equal(scene.children.length,0)
   }
 }
});
test('Camera boom avoids the house behind the old spawn',()=>{
 const game=Object.create(Game.prototype);
 game.input={orbit:.15};game.camera=new T.PerspectiveCamera(48,1.4,.065,200);game.target=new T.Vector3();
 game.player=new T.Object3D();game.player.position.set(8,.02,11);
 game.world={coll:[{x:7,z:15,w:3.25,d:2.75}]};game.mode='world';game.snapCamera();
 assert(game.camera.position.z<12.25);game.input.orbit=1.31;
 for(let i=0;i<60;i++)game.worldCamera(1/60);
 assert(game.boom>3.9);
});
test('Changing studio light preserves the model and keeps a fixed light count',()=>{
 const studio=makeStudio(),model=makeCharacter();studio.add(model);
 for(const mode of [1,2,0]){
   studioLight(studio,mode);
   assert.equal(studio.children.filter(o=>o.isLight).length,5);
   assert.equal(model.parent,studio);assert.equal(studio.userData.lightMode,mode)
 }
});
test('Paket mandiri memuat semua modul inti, gaya dan tekstur. Pengaturan Firebase tetap eksternal.',()=>{
 const html=fs.readFileSync(projectFile('index.html'),'utf8');
 assert(!html.includes('<script src='));assert(!html.includes('type="importmap"'));
 assert(!html.includes('src="assets/'));assert(!html.includes('href="src/'));
 const game=html.split('<script id="ar-game">')[1].split('</script>')[0];
 for(const f of fs.readdirSync(projectFile('src')).filter(t=>t.endsWith('.js')&&!['bootstrap.js','firebase-config.js'].includes(t))){
   assert(game.includes('__arModules["'+f+'"]=('),f)
 }
 assert(game.includes("new URL('./src/firebase-config.js',document.baseURI)"));
 assert(!game.includes('YOUR_API_KEY'));
 for(const f of fs.readdirSync(projectFile('assets/rantau')).filter(t=>/\.(webp|woff|svg)$/.test(t))){
  assert(html.includes(fs.readFileSync(projectFile('assets/rantau/'+f)).toString('base64')),f)
 }
 assert(!fs.readFileSync(projectFile('sw.js'),'utf8').includes('firebase-config.js'));
});
test('Versi halaman harus sama dengan penanda akhir paket dan worker',()=>{
 const html=fs.readFileSync(projectFile('index.html'),'utf8');
 const version=html.match(/name="ar-build" content="([.0-9]+)"/)[1];
 assert(fs.readFileSync(projectFile('sw.js'),'utf8').includes("const BUILD='"+version+"'"));
 assert(html.trimEnd().endsWith('<!-- ar-finish-'+version+' -->'));
});
test('Guard, hands and riding pose return to the neutral pose',()=>{
  const rig=makeCharacter(initialProfile());
  for(const style of ['Boxing','Karate','Silat']){
    animateCharacter(rig,.4,{fight:true,style});
    const grip=rig.userData.fore[0].userData;
    assert.equal(grip.closed.visible,style!=='Silat');assert.notEqual(grip.open.visible,grip.closed.visible);
    assert(rig.userData.arms[0].rotation.x<-.18);
  }
  animateCharacter(rig,.2,{cycle:true});assert(rig.userData.fore[1].userData.closed.visible);
  animateCharacter(rig,.5,{});assert(rig.userData.fore[1].userData.open.visible);
  assert.equal(rig.userData.body.position.y,0)
});
