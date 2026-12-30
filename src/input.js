export class Input{
constructor(){this.keys=new Set();this.edge=new Set();this.joy={x:0,y:0};this.touches=new Set();this.canvas=document.getElementById('scene');this.orbit=0;this.bind()}
bind(){const listening=()=>!['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName);
window.addEventListener('keydown',e=>{if(!listening()||!document.getElementById('creator').classList.contains('hidden'))return;const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(!this.keys.has(k))this.edge.add(k);this.keys.add(k)});
window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>this.reset());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.reset()});
const j=document.getElementById('joystick'),knob=document.getElementById('knob');let pid=null;
const update=e=>{const r=j.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,lim=r.width*.30,m=Math.max(lim,Math.hypot(dx,dy));this.joy={x:dx/m,y:dy/m};knob.style.transform='translate('+dx/m*lim+'px,'+dy/m*lim+'px)'};
j.addEventListener('pointerdown',e=>{pid=e.pointerId;j.setPointerCapture(pid);update(e)});j.addEventListener('pointermove',e=>{if(pid===e.pointerId)update(e)});for(const type of ['pointerup','pointercancel','lostpointercapture'])j.addEventListener(type,e=>{if(pid===e.pointerId){pid=null;this.joy={x:0,y:0};knob.style.transform='translate(0,0)'}});
document.querySelectorAll('[data-action]').forEach(b=>{let k=b.dataset.action;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);this.touches.add(k);this.edge.add(k)});for(const t of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>this.touches.delete(k))});
let drag=null;this.canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag=e.clientX;this.canvas.setPointerCapture(e.pointerId)});this.canvas.addEventListener('pointermove',e=>{if(drag!==null){this.orbit-=(e.clientX-drag)*.009;drag=e.clientX}});for(const t of ['pointerup','pointercancel','lostpointercapture'])this.canvas.addEventListener(t,()=>drag=null);
}
down(...ks){return ks.some(k=>this.keys.has(k)||this.touches.has(k))}
take(...ks){const yes=ks.some(k=>this.edge.has(k));for(const k of ks)this.edge.delete(k);return yes}
move(p2=false){let x=(this.down(p2?'arrowright':'d')?1:0)-(this.down(p2?'arrowleft':'a')?1:0),z=(this.down(p2?'arrowdown':'s')?1:0)-(this.down(p2?'arrowup':'w')?1:0);if(!p2){x+=this.joy.x;z+=this.joy.y}const len=Math.hypot(x,z);return {x:x/Math.max(1,len),z:z/Math.max(1,len),len:Math.min(1,len)}}
reset(){this.keys.clear();this.edge.clear();this.touches.clear();this.joy={x:0,y:0}}
}
