import test from 'node:test';
import assert from 'node:assert/strict';
import {setupDisplay} from '../src/display.js';
import {Input} from '../src/input.js';

class Element{
  constructor(){
    this.style={};this.dataset={};this.classes=new Set();this.listeners={};
    this.classList={toggle:(k,on)=>on?this.classes.add(k):this.classes.delete(k),contains:k=>this.classes.has(k)}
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
