import test from 'node:test';import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {makeCharacter,animateCharacter,bicycle} from '../src/character.js';
import {makeWorld,canMove} from '../src/world.js';
import {initialProfile,PLACES,ROUTE} from '../src/data.js';
import {Game} from '../src/main.js';
const dummy=()=>{};
const mockElements=new Map();
globalThis.document={getElementById(id){if(!mockElements.has(id))mockElements.set(id,{classList:{toggle:dummy},style:{},textContent:''});return mockElements.get(id)},createElement(tag){if(tag==='canvas')return {width:512,height:128,getContext:()=>({fillRect:dummy,fillText:dummy})};return {className:'',textContent:'',addEventListener:dummy}}};
test('original character rig and bicycle geometry',()=>{const c=makeCharacter({skin:2,face:1,shirt:'cream',hair:2,body:1.2});assert.equal(c.userData.arms.length,2);assert.equal(c.userData.legs.length,2);assert.equal(c.userData.body.scale.x,1.2);animateCharacter(c,.05,{move:1,attack:.5,style:'Silat'});assert.notEqual(c.userData.arms[0].rotation.x,0);assert(bicycle().children.length>10)});
test('district geometry and all destination markers reachable',()=>{const w=makeWorld();assert(w.scene.children.length>350);assert(w.coll.length>=10);for(const p of PLACES)assert(canMove(w,p.x,p.z),p.name);const b=w.coll[0];assert(!canMove(w,b.x,b.z));assert(!canMove(w,49,0));w.update(.03);assert(w.npcs.length===50)});
function fixture(){const g=Object.create(Game.prototype);g.world={scene:new T.Scene(),coll:[],checkpoint:new T.Object3D()};g.profile=initialProfile('Test');g.player=makeCharacter(g.profile);g.world.scene.add(g.player);g.player.position.set(8,.02,8);g.mode='world';g.route=ROUTE;g.input={orbit:0,down:()=>false,take:()=>false,move:()=>({x:0,z:0,len:0}),reset:dummy};g.ui={nearest:dummy,toast:dummy,playing:dummy,modal:dummy,fightHud:dummy,raceHud:dummy,update:dummy};g.snapCamera=dummy;g.save=dummy;g.sfx=dummy;return g}
test('movement honors collision and bounds',()=>{const g=fixture();g.world.coll=[{x:10,z:8,w:1,d:1}];g.moveModel(g.player,1,0,1,2);assert.equal(g.player.position.x,8);g.moveModel(g.player,0,1,1,2);assert.equal(g.player.position.z,10)});
test('AI combat attack, block, cooldown, result and reward',()=>{
  const g=fixture();g.startFight(false);const m=g.match;
  m.opp.position.set(g.player.position.x+1,.317,g.player.position.z);
  m.aiWait=20;m.aiStep=1;
  const play=frames=>{for(let i=0;i<frames;i++)g.fightUpdate(1/60,i*16.67)};
  assert(g.fightAttack(0));assert.equal(m.hp[1],100);
  play(13);const hp=m.hp[1];assert(hp<100&&hp>94);assert(!g.fightAttack(0));
  play(25);assert.equal(m.hp[1],hp);
  m.aiStep=0;m.opp.position.x=g.player.position.x+1;
  assert(g.fightAttack(0));play(19);assert(m.hp[1]<hp-10);
  g.endMatch(true,false,'Win');assert.equal(g.profile.cash,4300);assert.equal(g.profile.wins,1);assert.equal(g.mode,'world')
});
test('local combat award is disabled',()=>{const g=fixture();g.startFight(true);g.endMatch(true);assert.equal(g.profile.cash,2500);assert.equal(g.profile.wins,0)});
test('race checkpoints, bots and finish reward',()=>{const g=fixture();g.startRace();assert.equal(g.match.bots.length,3);for(let n=1;n<ROUTE.length;n++){g.player.position.set(ROUTE[n][0],.02,ROUTE[n][1]);g.raceUpdate(.01,0)}assert.equal(g.mode,'world');assert.equal(g.profile.races,1);assert.equal(g.profile.cash,5000)});
test('panco press and result',()=>{const g=fixture();g.startPanco(false);g.match.last[0]=-1000;g.pancoTap(0);assert(g.match.value>50);g.match.value=100;g.pancoUpdate(.01);assert.equal(g.match.phase,'result');g.pancoUpdate(.01);g.leavePanco();assert.equal(g.mode,'world');assert.equal(g.profile.panco,1);assert.equal(g.profile.cash,3700)});

test('Panco lokal dan batal mempertahankan posisi, hadiah dan kota',()=>{
  const g=fixture(),before=g.player.position.clone(),count=g.world.scene.children.length;
  g.ui.modal=()=>assert.fail('Panco tidak boleh memunculkan dialog');
  for(const local of [true,false]){
    g.startPanco(local);
    if(local){g.pancoTap(1);g.match.value=0;g.pancoUpdate(.1);assert.equal(g.match.winner,1)}
    else{g.pancoTap(0);g.pausePanco();g.pancoUpdate(.1);assert.equal(g.match.time,15)}
    g.leavePanco();assert.equal(g.profile.cash,2500);assert.equal(g.profile.panco,0);
    assert.deepEqual(g.player.position,before);assert.equal(g.world.scene.children.length,count)
  }
});
