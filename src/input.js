import {Gamepads} from './gamepad.js';
import {horizontal,localDelta} from './display.js';
export class Input{
  constructor(){
    this.keys=new Set();this.edge=new Set();this.touches=new Set();
    this.dual=false;this.lift=0;this.gamepadActive=false;this.support=new Gamepads(this);
    this.canvas=document.getElementById('scene');this.orbit=0;this.pads=[];this.bind()
  }
  bind(){
    const listening=()=>!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName);
    window.addEventListener('keydown',e=>{
      if(!listening()||!document.getElementById('creator').classList.contains('hidden'))return;
      const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
      if(!this.keys.has(k)&&!e.repeat)this.edge.add(k);this.keys.add(k)
    });
    window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur',()=>{this.support.hidden=true;this.reset()});
    window.addEventListener('focus',()=>{this.support.hidden=false;this.reset()});document.addEventListener('visibilitychange',()=>{if(document.hidden)this.reset()});
    const ends=['pointerup','pointercancel','lostpointercapture'];
    for(const id of ['joystick','otherStick']){
      const j=document.getElementById(id),knob=j.querySelector('.padKnob'),p={id:null,x:0,y:0,knob};
      this.pads.push(p);
      const update=e=>{
        const r=j.getBoundingClientRect(),turned=document.getElementById('viewport').classList.contains('turned');
        const [dx,dy]=localDelta(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,turned);
        const lim=r.width*.305,m=Math.max(lim,Math.hypot(dx,dy));
        const neutral=Math.hypot(dx,dy)<lim*.075;
        p.x=neutral?0:dx/m;p.y=neutral?0:dy/m;knob.style.transform='translate('+(p.x*lim)+'px,'+(p.y*lim)+'px)'
      };
      j.addEventListener('pointerdown',e=>{if(p.id!==null)return;e.preventDefault();p.id=e.pointerId;j.setPointerCapture(p.id);update(e)});
      j.addEventListener('pointermove',e=>{if(p.id===e.pointerId)update(e)});
      for(const type of ends)j.addEventListener(type,e=>{if(p.id===e.pointerId)this.recenter(p)})
    }
    document.querySelectorAll('[data-action]').forEach(b=>{
      const k=b.dataset.action;let id=null;
      b.addEventListener('pointerdown',e=>{
        if(id!==null&&this.touches.has(k))return;e.preventDefault();id=e.pointerId;b.setPointerCapture(id);this.touches.add(k);this.edge.add(k)
      });
      for(const t of ends)b.addEventListener(t,e=>{if(id===e.pointerId){id=null;this.touches.delete(k)}})
    });
    this.canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0||this.drag||!this.canvas.parentElement.matches('#game'))return;
      this.drag={id:e.pointerId,x:horizontal(e)};this.canvas.setPointerCapture(e.pointerId)
    });
    this.canvas.addEventListener('pointermove',e=>{
      if(this.drag?.id!==e.pointerId)return;
      this.orbit-=(horizontal(e)-this.drag.x)*.009;this.drag.x=horizontal(e)
    });
    for(const t of ends)this.canvas.addEventListener(t,e=>{if(this.drag?.id===e.pointerId)this.drag=null})
  }
  recenter(p){p.x=p.y=0;p.id=null;p.knob.style.transform=''}
  poll(game,dt){return this.support.poll(game,dt)}
  useKeys(){this.gamepadActive=false;this.support.clearFocus()}
  down(...ks){return ks.some(k=>this.keys.has(k)||this.touches.has(k)||this.support.held.has(k))}
  take(...ks){const yes=ks.some(k=>this.edge.has(k)||this.support.events.has(k));for(const k of ks){this.edge.delete(k);this.support.events.delete(k)}return yes}
  move(p2=false){
    const p=this.pads[+p2],pad=this.support.motion[+p2];
    const dir=(key,arrow)=>(!p2&&this.down(key))||((p2||!this.dual)&&this.down(arrow));
    const x=+dir('d','arrowright')-dir('a','arrowleft')+p.x+pad.x;
    const z=+dir('s','arrowdown')-dir('w','arrowup')+p.y+pad.z;
    const len=Math.hypot(x,z);
    return {x:x/Math.max(1,len),z:z/Math.max(1,len),len:Math.min(1,len)}
  }
  reset(){this.support.reset();this.drag=null;this.keys.clear();this.edge.clear();this.touches.clear();for(const p of this.pads)this.recenter(p)}
}
