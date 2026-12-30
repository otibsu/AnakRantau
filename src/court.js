import * as T from '../vendor/three.module.min.js';
import {makeCharacter,animateCharacter,releaseRig} from './character.js';
import {HALF,SIDE,GOAL,BAR,R,side,clamp} from './futsal.js';
import {normalize,unpackLook} from './data.js';
const PI=Math.PI;
function art(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function parquet(c,w,h){
  let seed=4719;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  c.fillStyle='#132f46';c.fillRect(0,0,w,h);
  c.save();c.translate(w/2,h/2);c.scale(w/28,h/18);
  c.fillStyle='#14777a';c.fillRect(-11,-6.5,22,13);
  c.save();c.beginPath();c.rect(-11,-6.5,22,13);c.clip();
  for(const d of [-1,1]){
    c.fillStyle='#21688a';c.beginPath();c.arc(d*11,0,3.87,0,2*PI);c.fill()
  }
  for(let i=0;i<12;i+=2){c.fillStyle='#cdfffb0a';c.fillRect(-11+i*22/12,-6.5,22/12,13)}
  c.restore();
  for(let row=-46;row<46;row++)for(let col=-8;col<8;col++){
    const x=col*2+rand()*.05+(row%3)*.73,z=row*.202;
    c.fillStyle=rand()>.53?'rgba(2,26,37,'+rand()*.16+')':'rgba(208,242,250,'+rand()*.092+')';
    c.fillRect(x,z,2,.201);
    for(let j=0;j<6;j++){c.fillStyle='rgba(247,253,255,'+rand()*.064+')';c.fillRect(x+rand()*.3,z+rand()*.18,.4+1.1*rand(),.007)}
  }
  const stripe=(x,z,x2,z2)=>{c.beginPath();c.moveTo(x,z);c.lineTo(x2,z2);c.stroke()};
  const arc=(x,z,r,from=0,to=PI*2)=>{c.beginPath();c.arc(x,z,r,from,to);c.stroke()};
  c.strokeStyle='#e5fff7';c.lineWidth=.068;c.strokeRect(-11,-6.5,22,13);stripe(0,-6.5,0,6.5);
  arc(0,0,2.19);arc(0,0,.095);
  for(const d of [-1,1]){
    const a=d===1?PI:0;
    arc(d*11,0,3.87,a-PI/2,a+PI/2);arc(d*7.92,0,.07);
    c.strokeStyle='#ffbe68';stripe(d*11.16,-GOAL,d*11.16,GOAL);c.strokeStyle='#e5fff7';
    arc(d*11,-SIDE,.5,d>0?PI/2:0,d>0?PI:PI/2);arc(d*11,SIDE,.5,d>0?PI:PI*1.5,d>0?PI*1.5:2*PI)
  }
  c.textAlign='center';c.fillStyle='#d9fff829';c.font='bold 0.62px sans-serif';
  c.fillText('R A N T A U',0,.23,3.32);
  c.fillStyle='#ffffffa3';c.font='bold 0.38px sans-serif';c.fillText('K A R A W A N G     /     B E K A S I',0,7.26);
  for(let i=0;i<1600;i++){c.strokeStyle=i%2?'#eafff718':'#00152b16';c.lineWidth=.013;const x=rand()*22-11,z=rand()*13-6.5;stripe(x,z,x+rand()*.12,z+rand()*.07)}
  c.restore();
  for(let i=0;i<5;i++){
    const x=w*(.125+i*.19);
    const gl=c.createRadialGradient(x,120,0,x,120,w*.16);
    gl.addColorStop(0,'#e5fff72a');gl.addColorStop(1,'#ffffff00');c.fillStyle=gl;c.fillRect(0,0,w,h)
  }
}
function wall(c,w,h){
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#102333');bg.addColorStop(1,'#25535a');c.fillStyle=bg;c.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=15){c.fillStyle=i%2?'#0c223d4f':'#55778955';c.fillRect(i,0,6,h)}
  for(let i=0;i<4;i++){
    const x=i*512+22;c.fillStyle='#1c333b';c.fillRect(x,7,469,204);
    const glow=c.createLinearGradient(0,0,0,216);glow.addColorStop(0,'#bb7b63');glow.addColorStop(.8,'#ffd598');glow.addColorStop(1,'#e4a270');
    c.fillStyle=glow;c.fillRect(x+6,12,456,188);
    for(let j=0;j<18;j++){
      c.fillStyle='#633f3e99';const t=112+Math.sin((i*19+j)*3.63)*41;c.fillRect(x+6+j*25,t,27,200-t)
    }
    c.fillStyle='#172935';for(let j=0;j<8;j++)c.fillRect(x+5+j*65,7,5,205);
    for(const y of [66,140])c.fillRect(x,y,465,6);
  }
  c.fillStyle='#142635';c.fillRect(0,254,w,159);
  c.textAlign='center';c.font='italic bold 86px sans-serif';c.fillStyle='#ffd59a';c.fillText('KARAWANG',411,359);
  c.fillStyle='#eaf6ec';c.fillText('BEKASI',1650,359);
  c.fillStyle='#f6a953';c.beginPath();c.moveTo(757,251);c.lineTo(1320,251);c.lineTo(1260,418);c.lineTo(697,418);c.fill();
  c.fillStyle='#15282d';c.font='italic bold 91px sans-serif';c.fillText('3   ×   3',1007,363);
}
export function buildCourt(profiles,me=0,low=false){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,16/9,.08,100);
  scene.background=new T.Color('#18354a');scene.userData.studio=low;scene.userData.lightMode=1;
  const mats=new Map(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  const mat=color=>{if(typeof color!=='string')return color;if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.82}));return mats.get(color)};
  const print=(map,opts={})=>new T.MeshBasicMaterial({map,toneMapped:false,side:T.DoubleSide,...opts});
  function add(geo,material,x,y,z,w=1,h=1,d=1,parent=scene){
    const m=new T.Mesh(geo,mat(material));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
  }
  const box=(...a)=>add(cube,...a);
  const floor=add(plane,print(art(1792,1152,parquet)),0,0,0,28,18);
  floor.rotation.x=-PI/2;floor.receiveShadow=true;
  const wallMap=print(art(2048,512,wall));add(plane,wallMap,0,3.5,-9,28,7);
  const sign=print(art(2048,74,(c,w,h)=>{
    c.fillStyle='#0c202b';c.fillRect(0,0,w,h);c.fillStyle='#ffa24c';c.fillRect(0,0,w,6);c.font='italic bold 43px sans-serif';c.textAlign='center';
    ['LIGA KAMPUNG','ANAK RANTAU','FUTSAL','ANAK RANTAU','LIGA KAMPUNG'].forEach((s,i)=>{c.fillStyle=i%2?'#ffb15e':'#eaf5e9';c.fillText(s,210+i*406,57,377)})
  }));
  add(plane,sign,0,.48,-7.58,28,.96);
  const glow=new T.MeshBasicMaterial({color:'#fff5cb',toneMapped:false});
  for(const d of [-1,1]){
    const sideWall=add(plane,wallMap,d*14,3.2,0,18,6.4);sideWall.rotation.y=-d*PI/2;
    const banner=add(plane,sign,d*13.28,.45,0,18,.9);banner.rotation.y=-d*PI/2;
    box('#f1ad50',d*13.28,.94,0,.09,.08,18)
  }
  // Tiang gedung, bangku cadangan, dan lampu di sisi panjang.
  for(let j=-2;j<=2;j++){
    const cx=j*6.54;
    box('#172531',cx,3.5,-8.91,.17,7,.24);
    box('#34404b',cx,3.66,-8.74,.09,.086,.35);
    box(glow,cx,3.66,-8.55,1.73,.1,.20)
  }
  for(let j=0;j<40;j++){
    const x=(j-19.5)*.658;
    box(j%5===0?'#fcb553':j<20?'#20829b':'#dd502f',x,1.1,-8.4,.59,.52,.10);
    box('#284253',x,.80,-8.2,.60,.14,.47)
  }
  box('#82acb4',0,1,-7.59,28,.06,.1);
  const net=print(art(512,256,(c,w,h)=>{
    c.strokeStyle='#b6dad7';c.lineWidth=1.7;
    for(let i=-256;i<780;i+=28){c.beginPath();c.moveTo(i,0);c.lineTo(i+256,256);c.moveTo(i,0);c.lineTo(i-256,256);c.stroke()}
  }),{alphaTest:.34});
  for(const d of [-1,1]){
    const x=d*HALF,end=d*(HALF+1);
    const back=add(plane,net,end,BAR/2,0,2*GOAL,BAR);back.rotation.y=PI/2;
    const roof=add(plane,net,(x+end)/2,BAR,0,1,GOAL*2);roof.rotation.x=PI/2;
    for(const z of [GOAL,-GOAL]){
      add(plane,net,(x+end)/2,BAR/2,z,1,BAR);
      box('#b9c8ca',end,BAR/2,z,.045,BAR,.045);
      box('#fef6df',(x+end)/2,BAR,z,1,.055,.055);
      for(let n=0;n<9;n++)box(n%2?'#b2242e':'#ffffff',x,(n+.5)*BAR/9,z,.107,BAR/9,.107)
    }
    for(let n=0;n<15;n++)box(n%2?'#bb2526':'#ffffff',x,BAR,-GOAL+(n+.5)*GOAL*2/15,.112,.112,GOAL*2/15)
  }
  scene.add(new T.HemisphereLight('#e4f5ff','#c5f1ee',1.85));
  const light=new T.DirectionalLight('#ffe6bc',2.0);light.position.set(-6,12,6);scene.add(light);
  const rim=new T.DirectionalLight('#ffcf94',1.7);rim.position.set(5,6,-6);scene.add(rim);
  const shadowMat=new T.MeshBasicMaterial({color:'#062238',opacity:.35,transparent:true,depthWrite:false});
  const shade=(w,h)=>{const o=add(new T.CircleGeometry(1,20),shadowMat,0,.011,0,w,h);o.rotation.x=-PI/2;return o};
  const ball=add(new T.SphereGeometry(R,28,18),print(art(256,128,(c,w,h)=>{
    c.fillStyle='#ffffed';c.fillRect(0,0,w,h);c.fillStyle='#152535';
    for(let j=0;j<4;j++)for(let k=-1;k<=6;k++){
      c.beginPath();for(let v=0;v<5;v++){
        const a=PI*2*v/5;c.lineTo(k*43+j%2*21+13*Math.sin(a),j*37+9+11*Math.cos(a))
      }
      c.fill()
    }
  })),0,R,0);
  const shadow=shade(.17,.126);
  const ring=add(new T.RingGeometry(.515,.584,42),new T.MeshBasicMaterial({color:'#ffda56',side:T.DoubleSide,toneMapped:false}),0,.019,0);
  ring.rotation.x=-PI/2;
  const tag=add(new T.ConeGeometry(.15,.21,4),ring.material,0,2.23,0);tag.rotation.z=PI;
  const contour=add(new T.RingGeometry(.255,.282,28),new T.MeshBasicMaterial({color:'#f1f7e8',side:T.DoubleSide,toneMapped:false}),0,.014,0);contour.rotation.x=-PI/2;
  const actors=profiles.map((profile,i)=>{
    const d=side(i),look=normalize({...profile,...unpackLook(profile.details)});
    Object.assign(look,{cut:0,print:0,hat:0,eyewear:0,denim:1,shoes:i%3,kit:d+1,shirt:i===4?'kiperA':i===5?'kiperB':d?'bekasi':'karawang'});
    const a=makeCharacter(look);scene.add(a);
    const back=add(new T.PlaneGeometry(.228,.27),print(art(128,150,c=>{
      c.fillStyle='#fffdf5';c.font='bold 127px sans-serif';c.textAlign='center';c.fillText([9,9,7,7,1,1][i],64,128)
    }),{alphaTest:.4}),0,.314,-.125,1,1,1,a.userData.spine);
    back.rotation.y=PI;
    const patch=add(new T.PlaneGeometry(.065,.086),new T.MeshBasicMaterial({color:d?'#fff2bd':'#ffcd50'}),-.082,.409,.116,1,1,1,a.userData.spine);patch.rotation.y=-.31;
    return {a,shade:shade(.5,.24)}
  });
  let fresh=true,lastX=0,lastZ=0,celebration=-1,camAngle=0;
  function render(s,dt,aspect,online=false){
    const b=s.ball,focus=s.players[me],smooth=online&&!fresh?1-Math.exp(-dt*18):1;
    const x=b.x,z=b.z;
    if(s.phase!=='goal')celebration=-1;
    else if(celebration<0){
      celebration=side(b.last)===s.team?b.last:s.players.filter(p=>side(p.i)===s.team).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0].i;
      const a=s.players[celebration];let best=-Infinity;
      for(const ang of [.15,-.26,.53,-.66,.88,-.98,1.22,-1.27,1.65,-1.65,2.1,-2.1]){
        const dx=Math.sin(ang),dz=Math.cos(ang);let val=-Math.abs(ang);
        if(Math.abs(a.x+4*dx)>12.7||Math.abs(a.z+4*dz)>7.36)val-=12;
        for(const q of s.players){
          const x=q.x-a.x,z=q.z-a.z,t=x*dx+z*dz;
          if(t>.07&&t<4.3&&Math.abs(x*dz-z*dx)<.95)val-=16
        }
        if(val>best){best=val;camAngle=ang}
      }
    }
    for(const {a,shade} of actors){
      if(a.userData.shadow)a.userData.shadow.visible=false
    }
    s.players.forEach((p,i)=>{
      const {a,shade}=actors[i],u=a.userData;
      a.position.x+=(p.x-a.position.x)*smooth;a.position.z+=(p.z-a.position.z)*smooth;
      const turn=celebration===i?camAngle+.1*Math.sin(4*s.delay):p.yaw;
      a.rotation.y+=Math.atan2(Math.sin(turn-a.rotation.y),Math.cos(turn-a.rotation.y))*(s.phase==='goal'?1-Math.exp(-dt*5):smooth);
      shade.position.set(a.position.x+.05,.014,a.position.z+.06);
      animateCharacter(a,dt,{move:s.phase==='play'?Math.min(1.3,Math.hypot(p.vx,p.vz)/4.05):0});
      const kick=s.phase==='play'?Math.sin(Math.min(1,p.kick/.34)*PI):0,steal=s.phase==='play'?Math.sin(Math.min(1,p.slide/.28)*PI):0;
      if(kick>0||steal>0){
        u.legs[1].rotation.x=-.92*kick-.64*steal;u.shins[1].rotation.x=.21*kick+.19*steal;
        u.arms[0].rotation.z=-.17-kick*.68;u.arms[1].rotation.z=.2+kick*.47;
        u.spine.rotation.x+=.16*steal;u.body.position.y-=.08*steal
      }
      if(i>=4&&s.ball.owner!==i&&Math.abs(p.x)>7.3){
        u.arms[0].rotation.z=-.64-steal*.7;u.arms[1].rotation.z=.64+steal*.7;u.spine.rotation.x=.20;
        u.body.position.y-=.042;u.legs[0].rotation.z=-.24;u.legs[1].rotation.z=.24
      }
      if(s.phase==='goal'&&side(i)===s.team){
        const reach=Math.min(1,(2.15-s.delay)*3,s.delay*3);
        u.arms[0].rotation.z=-2.58*reach;u.arms[1].rotation.z=2.58*reach;
        u.fore[0].rotation.x=-.56*reach;u.fore[1].rotation.x=-.54*reach;
        const flight=(2.15-s.delay)%1;
        u.body.position.y=reach*Math.max(0,1.95*flight-4.9*flight*flight);
        u.head.rotation.x=.12*Math.sin(s.delay*6)
      }
      if(i===me){ring.position.set(a.position.x,.025,a.position.z);tag.position.set(a.position.x,2.08+.05*Math.sin(s.tick*.09),a.position.z)}
    });
    tag.visible=ring.visible=celebration<0;ball.rotation.x+=(z-lastZ)/R;ball.rotation.z-=(x-lastX)/R;lastX=x;lastZ=z;
    ball.position.lerp(new T.Vector3(x,b.y,z),smooth);
    shadow.position.set(ball.position.x,.018,ball.position.z);
    contour.position.set(ball.position.x,.02,ball.position.z);contour.visible=b.owner===-1&&celebration<0;
    const gap=Math.hypot(x-focus.x,z-focus.z),midX=.62*x+.38*focus.x,midZ=.52*z+.48*focus.z;
    const zoom=clamp((s.phase==='start'?1.245:1.026)+Math.max(0,gap-5)*.057,1,1.97)*Math.max(1,1.63/aspect);
    const cx=clamp(midX*.85,-7.9,7.9),cz=clamp(midZ*.69,-3.9,4.7);
    const alpha=fresh?1:1-Math.exp(-dt*(celebration<0?6.3:10));
    const target=new T.Vector3(cx,0,cz),arm=new T.Vector3(cx,10.9*zoom,cz+11.1*zoom);
    if(celebration>=0){
      const actor=s.players[celebration],k=clamp(Math.min((1.98-s.delay)*2.55,s.delay*3),0,1);
      const sweep=k*k*(3-2*k);
      target.lerp(new T.Vector3(actor.x,1.1,actor.z),sweep);
      const phi=camAngle+.14*(s.delay-1.25);arm.lerp(new T.Vector3(actor.x+Math.sin(phi)*4.34,1.57,actor.z+Math.cos(phi)*4.34),sweep)
    }
    camera.position.lerp(arm,alpha);
    if(fresh)camera.userData.target=target.clone();else camera.userData.target.lerp(target,alpha);
    camera.lookAt(camera.userData.target);
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    fresh=false
  }
  return {scene,camera,actors,ball,render,dispose(){
    for(const {a} of actors){a.traverse(o=>{if(o.material?.alphaTest){o.material.map?.dispose();o.material.dispose()}});releaseRig(a)}
    const materials=new Set(),geos=new Set();
    scene.traverse(o=>{if(o.isMesh){materials.add(o.material);geos.add(o.geometry)}});
    for(const g of geos)g.dispose();for(const m of materials){m.map?.dispose();m.dispose()}
    scene.clear()
  }}
}
