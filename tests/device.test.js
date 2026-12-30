import test from 'node:test';
import assert from 'node:assert/strict';
import {setupDisplay} from '../src/display.js';
import {Input} from '../src/input.js';

class Element{
  constructor(){
    this.style={};this.dataset={};this.classes=new Set();this.listeners={};
    this.classList={add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k),contains:k=>this.classes.has(k)}
  }
  setAttribute(key,val){this[key]=val}
  addEventListener(k,fn){this.listeners[k]??=[];this.listeners[k].push(fn)}
  on(event,fields={}){for(const fn of this.listeners[event]||[])fn({preventDefault:()=>{},...fields})}
  querySelector(){return this.child??=new Element()}
  setPointerCapture(){}
  replaceChildren(...args){this.children=args}
  append(){}
  getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}
}
function browser(t,touch,permit){
  const doc=new Element(),win=new Element(),els={};
  const get=id=>els[id]??=new Element();
  const action=get('sprint');action.dataset.action='sprint';
  Object.assign(doc,{documentElement:new Element(),getElementById:get,createElement:()=>new Element(),createTextNode:val=>val,querySelectorAll:()=>[action]});
  Object.assign(win,{innerWidth:touch?360:1366,innerHeight:touch?740:768});
  const flags={requests:0,orientation:null};
  doc.documentElement.requestFullscreen=async()=>{
    flags.requests++;
    if(!permit)throw new Error('Unavailable');
    doc.fullscreenElement=doc.documentElement;doc.on('fullscreenchange')
  };
  doc.exitFullscreen=async()=>{doc.fullscreenElement=null;doc.on('fullscreenchange')};
  const globals={document:doc,window:win,CSS:{supports:()=>true},matchMedia:q=>({matches:touch?q.includes('coarse'):q.includes('hover')}),
    screen:{orientation:{lock:async v=>{flags.orientation=v;if(!permit)throw new Error('Unavailable')}}},
    requestAnimationFrame:fn=>{fn();return 1},cancelAnimationFrame:()=>{}};
  for(const [k,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{configurable:true,writable:true,value});
    t.after(()=>{if(old)Object.defineProperty(globalThis,k,old);else delete globalThis[k]})
  }
  const g={mode:'world',input:new Input(),resize:()=>{}};
  const display=setupDisplay(g);
  return {get,g,display,win,flags,doc}
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('Permintaan layar penuh dan kunci lanskap mengikuti ketukan pertama',async t=>{
  const {get,win,flags,doc}=browser(t,true,true);
  assert.equal(flags.requests,0);get('startBtn').on('click');await flush();
  assert.equal(flags.requests,1);assert.equal(flags.orientation,'landscape');
  assert.equal(doc.fullscreenElement,doc.documentElement);
  assert(get('desktopHelp').classes.has('hidden'));assert(!get('mobile').classes.has('hidden'));
  win.innerWidth=740;win.innerHeight=360;win.on('resize');
  assert(!get('viewport').classes.has('turned'));assert.equal(get('viewport').style.width,'740px');
  await get('screenBtn').onclick();assert.equal(doc.fullscreenElement,null)
});
test('Rotasi cadangan, dua joystick dan aksi simultan saat browser menolak layar penuh',async t=>{
  const {get,g,flags}=browser(t,true,false);
  get('continueBtn').on('click');await flush();
  assert.equal(flags.requests,1);assert(get('viewport').classes.has('turned'));
  assert.equal(get('viewport').style.width,'740px');assert.equal(get('viewport').style.height,'360px');
  get('joystick').on('pointerdown',{clientX:100,clientY:50,pointerId:1});
  get('otherStick').on('pointerdown',{clientX:50,clientY:100,pointerId:2});
  get('sprint').on('pointerdown',{pointerId:3});
  assert.equal(g.input.move().z,-1);assert.equal(g.input.move(true).x,1);assert(g.input.down('sprint'));
  get('joystick').on('pointercancel',{pointerId:1});assert.equal(g.input.move().len,0);assert.equal(g.input.move(true).len,1);
  g.input.reset();assert.equal(g.input.move(true).len,0);assert(!g.input.down('sprint'))
});
test('PC melihat panduan papan ketik yang menyesuaikan mode',async t=>{
  const {get,g,display,flags}=browser(t,false,true);
  get('startBtn').on('click');await flush();
  assert.equal(flags.requests,1);assert.equal(flags.orientation,null);
  assert(!get('desktopHelp').classes.has('hidden'));assert(get('mobile').classes.has('hidden'));
  g.mode='fight';g.match={local:true};display.controls();assert(get('game').classes.has('split'));
  g.mode='race';display.controls();assert(!get('game').classes.has('split'));
  assert.equal(get('game').dataset.mode,'race')
});
test('Duel cepat dan dua pemain menyesuaikan rotasi, gerak serta ukuran area bermain',async t=>{
  const {get,g,display,win,flags}=browser(t,true,false);
  get('quickFight').on('click');await flush();
  assert.equal(flags.requests,1);g.mode='fight';g.match={local:false};display.controls();
  assert(get('viewport').classes.has('turned'));assert.equal(get('game').dataset.input,'touch');
  for(const [w,h] of [[568,320],[640,360],[812,375],[915,412],[1024,600]]){
    for(const turned of [false,true]){
      win.innerWidth=turned?h:w;win.innerHeight=turned?w:h;win.on('resize');
      assert.equal(get('viewport').style.width,w+'px');assert.equal(get('viewport').style.height,h+'px');
      assert(!get('mobile').classes.has('hidden'));assert(get('desktopHelp').classes.has('hidden'));
      g.match.local=true;display.controls();assert(get('game').classes.has('split'));
      g.match.local=false;display.controls();assert(!get('game').classes.has('split'))
    }
  }
});

function padFixture(t){
  const env=browser(t,false,true),{g,display}=env;
  env.get('creator').classList.add('hidden');
  const create=index=>({index,id:'Test '+index,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))});
  const p=create(2),q=create(3),slots=[null,null,p,null];
  const old=Object.getOwnPropertyDescriptor(navigator,'getGamepads');
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>slots});
  t.after(()=>{if(old)Object.defineProperty(navigator,'getGamepads',old);else delete navigator.getGamepads});
  Object.assign(g,{display,ui:{open:false,menu(){this.open=true;g.input.reset()}},football:{}});
  const step=()=>g.input.poll(g,.04);
  step();
  return {...env,p,q,slots,step,I:g.input}
}
test('Panah dan WASD menggerakkan P1 tanpa menggandakan kecepatan. Duel berdua memisahkan keduanya',t=>{
  const {g,I,win,step}=padFixture(t),press=key=>win.on('keydown',{key});
  for(const mode of ['world','fight','futsal','race']){
    g.mode=mode;step();press('ArrowRight');assert.equal(I.move().x,1);
    press('d');assert.equal(I.move().len,1);press('ArrowUp');
    assert(Math.abs(I.move().x-Math.SQRT1_2)<.00001);I.reset()
  }
  g.mode='fight';g.match={local:true};step();
  press('ArrowLeft');assert.equal(I.move().x,0);assert.equal(I.move(true).x,-1);
  press('d');assert.equal(I.move().x,1);assert.equal(I.move(true).x,-1)
});
test('Zona mati, analog proporsional, D-pad, kamera, lari, kehilangan fokus dan kembali ke keyboard',t=>{
  const {I,g,p,get,step,win}=padFixture(t);
  p.axes=[.09,.04,.13,.05];step();assert.equal(I.move().len,0);assert.equal(I.orbit,0);
  p.axes=[-.61,.12,.74,.62];step();
  assert(I.move().len>.4&&I.move().len<.6);assert(I.orbit<0&&I.lift>0);
  assert.equal(get('game').dataset.input,'pad');assert.equal(get('promptKey').textContent,'✕');
  p.buttons[13].pressed=true;p.buttons[1].pressed=true;step();
  assert.equal(I.move().z,1);assert(I.down('sprint'));
  win.on('blur');step();assert(!I.down('sprint'));assert.equal(I.move().len,0);
  win.on('focus');step();assert(!I.down('sprint'));assert(!I.move().len);
  p.axes=[0,0,0,0];p.buttons[13].pressed=p.buttons[1].pressed=false;step();
  win.on('keydown',{key:'d'});step();
  assert.equal(get('game').dataset.input,'keys');assert.equal(I.move().x,1);assert.equal(g.touch,false)
});
test('Stik kedua berfungsi terpisah dan pencabutan P1 tidak memindahkan P2 saat pertandingan',t=>{
  const {g,p,q,I,slots,step}=padFixture(t);
  g.mode='fight';g.match={local:true};slots[3]=q;step();
  p.axes[0]=1;q.axes[0]=-1;p.buttons[2].pressed=q.buttons[3].pressed=true;step();
  assert.equal(I.move().x,1);assert.equal(I.move(true).x,-1);
  assert(I.down('j')&&I.down('o'));assert(!I.down('l','u'));assert(I.take('o'));assert(!I.take('o'));step();assert(!I.take('o'));
  slots[2]=null;step();assert(g.ui.open);assert(!I.down('j'));assert(!I.move().len);
  g.ui.open=false;q.axes[0]=0;q.buttons[3].pressed=false;step();q.axes[1]=1;step();
  assert(!I.move().len);assert.equal(I.move(true).z,1)
});
test('Keempat tombol muka mengikuti aktivitas dan menahan tombol tidak mengulangi aksi satu kali',t=>{
  const {g,p,I,step}=padFixture(t);
  for(const [mode,keys] of Object.entries({fight:['dodge','k','j','l'],futsal:['pass','steal','shot','sprint'],roster:['j','escape','l','e'],market:['j','escape'],panco:['j','escape'],world:['interact','sprint']})){
    g.mode=mode;
    keys.forEach((key,i)=>{
      p.buttons[i].pressed=true;step();assert(I.take(key),mode+key);assert(!I.take(key));
      step();assert(!I.take(key));assert(I.down(key));I.reset();step();assert(!I.down(key));
      p.buttons[i].pressed=false;step()
    })
  }
});
test('Menolak akses gamepad tidak menghalangi keyboard',t=>{
  const {I,win,step}=padFixture(t);
  Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{throw Error('Permission denied')}});
  win.on('keydown',{key:'ArrowUp'});step();assert.equal(I.move().z,-1);
  assert(!I.gamepadActive)
});
