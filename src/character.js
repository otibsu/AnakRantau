import * as T from '../vendor/three.module.min.js';
import {COLORS,SKINS} from './data.js';
const G={sphere:new T.SphereGeometry(1,16,12),box:new T.BoxGeometry(1,1,1),cylinder:new T.CylinderGeometry(1,1,1,14),taper:new T.CylinderGeometry(.85,1,1,14),torus:new T.TorusGeometry(1,.12,8,24)};
const material=c=>new T.MeshStandardMaterial({color:c,roughness:.87});
function part(parent,geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(G[geo],mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function group(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
export function makeCharacter(look={}){
const root=new T.Group(),body=new T.Group();root.add(body);const skin=material(SKINS[look.skin]||SKINS[0]),shirt=material(COLORS[look.shirt]||COLORS.teal),trouser=material('#343b40'),shoe=material('#202523'),hair=material('#221c17'),eye=material('#1f1d18'),white=material('#dedbd0');
const hips=group(body,0,.90,0);part(hips,'sphere',trouser,0,.06,0,.24,.20,.15);
const spine=group(body,0,.98,0);part(spine,'taper',shirt,0,.35,0,.275,.62,.17);part(spine,'sphere',shirt,0,.59,0,.31,.15,.16);part(spine,'cylinder',skin,0,.72,0,.09,.17,.09);
const head=group(spine,0,.88,0);const face=look.face??0;part(head,'sphere',skin,0,.05,0,face===2?.16:face===1?.148:.143,face===2?.18:.205,.145);part(head,'sphere',skin,0,-.045,.115,.105,.10,.05);part(head,'sphere',skin,0,.032,.145,.032,.042,.04);
for(const side of [-1,1]){part(head,'sphere',skin,side*.146,.035,0,.035,.062,.026);part(head,'sphere',white,side*.058,.077,.124,.036,.016,.015);part(head,'sphere',eye,side*.058,.077,.138,.015,.014,.007);part(head,'box',hair,side*.058,.103,.126,.064,.011,.012)}
part(head,'box',material('#6a3b2d'),0,-.045,.159,.065,.011,.012);
if(look.hair!==3){part(head,'sphere',hair,0,.16,-.018,.153,look.hair===0?.058:.10,.148);if(look.hair===1){const h=part(head,'sphere',hair,-.027,.196,.042,.135,.063,.115);h.rotation.z=.21}if(look.hair===2)for(let n=0;n<7;n++){const a=n*2.4;part(head,'sphere',hair,Math.sin(a)*.10,.18+Math.cos(a)*.02,Math.cos(a)*.10,.058,.06,.058)}}
const arms=[],fore=[],legs=[],shins=[];
for(const side of [-1,1]){
const a=group(spine,side*.29,.56,0);a.rotation.z=side*.09;part(a,'sphere',shirt,0,-.03,0,.098,.105,.10);part(a,'cylinder',shirt,0,-.13,0,.081,.22,.085);part(a,'cylinder',skin,0,-.265,0,.065,.11,.069);
const f=group(a,0,-.32,0);part(f,'cylinder',skin,0,-.125,0,.062,.25,.064);part(f,'sphere',skin,0,-.265,.015,.074,.087,.063);arms.push(a);fore.push(f);
const l=group(hips,side*.13,0,0);part(l,'cylinder',trouser,0,-.20,0,.103,.40,.105);const s=group(l,0,-.40,0);part(s,'cylinder',trouser,0,-.19,0,.086,.38,.086);part(s,'box',shoe,0,-.405,.052,.18,.13,.30);legs.push(l);shins.push(s);
}
const scale=Math.max(.85,Math.min(1.2,Number(look.body)||1));body.scale.set(scale,1,scale);
root.userData={body,spine,head,arms,fore,legs,shins,walk:0,attack:0,block:false};
return root;
}
export function animateCharacter(c,dt,{move=0,attack=0,block=false,style='Silat',cycle=false}={}){
if(!c)return;const u=c.userData;if(!u?.arms)return;u.walk+=dt*(cycle?8:move>0?5+move:1.5);const f=Math.min(1,move);const swing=Math.sin(u.walk)*.7*f;
const smooth=(obj,prop,val)=>obj[prop]+=(val-obj[prop])*Math.min(1,dt*13);
if(cycle){
u.body.position.y=.30;u.spine.rotation.x=.42;for(let i=0;i<2;i++){smooth(u.legs[i].rotation,'x',-.40+Math.sin(u.walk+i*Math.PI)*.5);smooth(u.shins[i].rotation,'x',.8+Math.sin(u.walk+i*Math.PI)*.4);smooth(u.arms[i].rotation,'x',-1.02);smooth(u.fore[i].rotation,'x',-.65)}
}else{
u.body.position.y=f*.018*Math.abs(Math.sin(u.walk));u.spine.rotation.x=f*.09+ (attack>0?.11:0);
for(let i=0;i<2;i++){
smooth(u.legs[i].rotation,'x',(i===0?swing:-swing));smooth(u.shins[i].rotation,'x',Math.max(0,(i===0?-swing:swing)*.65));
let arm=(i===0?-swing:swing)*.7,fl=-.14;
if(block){arm=-1.15;fl=-1.30}
if(attack>0){const hit=attack>.50?0:1;if(i===hit){arm=-1.8*Math.sin(attack*Math.PI);fl=-.2}else{arm=-.65;fl=-1.0}}
if(style==='Silat'&&attack>.2&&attack<.72){smooth(u.legs[1].rotation,'x',-1.1*Math.sin(attack*Math.PI));}
smooth(u.arms[i].rotation,'x',arm);smooth(u.fore[i].rotation,'x',fl);
}
}
}
export function bicycle(){
const g=new T.Group(),frame=material('#ce633e'),rubber=material('#1c2023'),rim=material('#acb7bc'),seat=material('#242725');
function tube(a,b,r,m){let x=new T.Vector3(...a),y=new T.Vector3(...b),delta=y.clone().sub(x);const t=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),8),m);t.position.copy(x.add(y).multiplyScalar(.5));t.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());t.castShadow=true;g.add(t)}
for(const z of [-.68,.68]){let w=part(g,'torus',rubber,0,.44,z,.39,.39,.39);w.rotation.y=Math.PI/2;let r=part(g,'torus',rim,0,.44,z,.34,.34,.19);r.rotation.y=Math.PI/2;for(let a=0;a<6;a++){let d=a*Math.PI/3;tube([0,.44-Math.sin(d)*.32,z-Math.cos(d)*.32],[0,.44+Math.sin(d)*.32,z+Math.cos(d)*.32],.009,rim)}}
const A=[0,.45,-.68],B=[0,.45,.68],C=[0,.45,-.04],D=[0,.92,-.18],E=[0,.9,.48];
for(const [a,b]of [[A,C],[A,D],[C,D],[C,E],[D,E],[E,B]])tube(a,b,.028,frame);
tube(D,[0,1.08,-.2],.025,rim);part(g,'box',seat,0,1.08,-.22,.19,.07,.29);tube(E,[0,1.15,.54],.025,rim);tube([-.25,1.15,.54],[.25,1.15,.54],.025,rim);return g;
}
