import * as T from '../vendor/three.module.min.js';
import {ground} from './streets.js';
import {texture} from './surfaces.js';

const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const up=vec(0,1,0),fiber='#d6ae61',node='#8d672e',tie='#513021',green='#45694c',pine='#15493d';
const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide});
const primitives=new Map();
function shape(id){
  if(!primitives.has(id))primitives.set(id,id===0?new T.BoxGeometry():new T.CylinderGeometry(1,1,1,id));
  return primitives.get(id)
}
// Batang, buku, ikatan dan bilah statis dalam satu mesh per bagian yang bergerak.
export class BambooMesh{
  constructor(){this.v=[];this.c=[];this.n=[];this.i=[]}
  add(g,color,center,scale,q){
    const {position,normal}=g.attributes,offset=this.v.length/3;
    const p=vec(),rgb=new T.Color(color);
    for(let k=0;k<position.count;k++){
      p.fromBufferAttribute(position,k).multiply(scale).applyQuaternion(q).add(center);
      this.v.push(p.x,p.y,p.z);
      p.fromBufferAttribute(normal,k).applyQuaternion(q);
      this.n.push(p.x,p.y,p.z);
      const f=.96+.04*Math.cos(k*8.4);
      this.c.push(rgb.r*f,rgb.g*f,rgb.b*f)
    }
    for(const n of g.index.array)this.i.push(n+offset);
    return this
  }
  box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    return this.add(shape(0),c,vec(x,y,z),vec(w,h,d),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))
  }
  pole(a,b,r,c=fiber,pitch=.36,segments=8){
    const A=vec(...a),B=vec(...b),dir=B.clone().sub(A),len=dir.length();
    if(len<.0001)return this;
    dir.normalize();const q=new T.Quaternion().setFromUnitVectors(up,dir);
    this.add(shape(segments),c,A.clone().lerp(B,.5),vec(r,len,r),q);
    if(pitch>0)for(let k=pitch*.56;k<len-.02;k+=pitch){
      this.add(shape(segments),c===green?'#a1aa65':node,A.clone().addScaledVector(dir,k),vec(1.115*r,Math.min(.026,r*.38),1.115*r),q)
    }
    return this
  }
  build(parent,name){
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',this.v],['normal',this.n],['color',this.c]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
    g.setIndex(this.i);
    const mesh=new T.Mesh(g,solid);mesh.castShadow=mesh.receiveShadow=true;mesh.name=name;parent.add(mesh);return mesh
  }
}
const boards=new Map();
function plaque(scene,text,sub,x,y,z,width,height,angle=Math.PI,paint=pine){
  const id=[text,sub,paint].join('/');
  if(!boards.has(id)){
    const c=document.createElement('canvas');c.width=768;c.height=192;
    const a=c.getContext('2d');
    a.fillStyle=paint;a.fillRect(0,0,768,192);
    a.fillStyle='#e2bc72';a.fillRect(0,0,768,7);a.fillRect(0,185,768,7);
    a.textAlign='center';a.fillStyle='#fff1d4';a.font='bold 87px sans-serif';a.fillText(text,384,97,715);
    a.fillStyle='#ffdb8e';a.font='bold 42px sans-serif';a.fillText(sub,384,159,720);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    boards.set(id,new T.MeshBasicMaterial({map:tex}))
  }
  const sign=new T.Mesh(new T.PlaneGeometry(width,height),boards.get(id));
  sign.position.set(x,y,z);sign.rotation.y=angle;sign.name=text+' · '+sub;scene.add(sign);
  return sign
}
export function mast(scene,f){
  const b=new BambooMesh();
  b.pole([0,0,0],[0,4.1,0],.034,fiber,.42,10);
  b.pole([0,0,0],[0,.25,0],.058,'#464439',0);
  for(const y of [3.07,4])b.pole([0,y-.025,0],[0,y+.025,0],.043,tie,0);
  const model=b.build(scene,'Tiang umbul');model.position.set(f.x,f.y,f.z);
  return model
}
function flagCloth(scene,f){
  const base=new T.Group();base.position.set(f.x,f.y+4,f.z);scene.add(base);
  base.name='Merah Putih';
  const g=new T.PlaneGeometry(1.42,.92,14,2);
  const colors=[];
  // Tengah merah dan putih harus tajam, tanpa gradasi antarpita.
  const data=g.toNonIndexed();g.dispose();
  const pt=data.attributes.position;
  for(let j=0;j<pt.count;j+=3){
    const y=pt.getY(j)+pt.getY(j+1)+pt.getY(j+2);
    const shade=new T.Color(y>0?'#d62324':'#fff8e8');
    for(let i=0;i<3;i++)colors.push(shade.r,shade.g,shade.b)
  }
  data.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const cloth=new T.Mesh(data,solid);base.add(cloth);
  const raw=pt.array.slice();
  function flutter(t){
    const wind=t*2.2+f.x*.44;
    for(let k=0;k<pt.count;k++){
      const v=(raw[3*k]+.71)/1.42,h=.46-raw[3*k+1];
      pt.setXYZ(k,-1.42*v,-h-.18*v+.05*v*Math.sin(10*v-wind*.88),v*(.114*Math.sin(11*v-wind-h*.23)+.056*Math.sin(5*v-wind*1.4)))
    }
    pt.needsUpdate=true;data.computeVertexNormals()
  }
  flutter(0);return {base,flutter}
}
function fence(scene,coll,x,z,w,sign='',yaw=0){
  const n=Math.ceil(w/.155),b=new BambooMesh();
  for(let j=0;j<=n;j++){
    const px=w*(j/n-.5),post=j%10===0||j===n,h=post?1.16:.89+.052*Math.cos(j*.6);
    b.pole([px,-.044,0],[px,h,0],post?.056:.037,post?green:j%3===0?'#be8740':fiber,0);
    const y=.46+.16*Math.sin(j*7);
    b.pole([px,y,0],[px,y+.016,0],post?.061:.041,node,0)
  }
  for(const y of [.21,.701]){
    b.pole([-w*.5,y,-.052],[w*.5,y,-.052],.036,green,.52);
    for(let i=0;i<=n;i+=5){
      const xx=w*(i/n-.5);
      for(const d of [-1,1])b.pole([xx-.052,y+d*.051,-.086],[xx+.052,y-d*.051,-.086],.009,tie,0,5)
    }
  }
  const m=b.build(scene,'Pagar bambu apus');
  m.position.set(x,ground(x,z),z);m.rotation.y=yaw;
  if(sign){
    plaque(m,'BosBambu',sign,0,.576,-.109,1.79,.47);
    plaque(m,'BosBambu',sign,0,.576,.078,1.79,.47,0)
  }
  coll.push({x,z,w:yaw?.085:w/2,d:yaw?w/2:.085,low:true,pagar:true});
  return m
}
function guardPost(scene,coll,x,z,kota){
  const group=new T.Group();group.position.set(x,.016,z);group.name='Pos ronda '+kota;scene.add(group);
  const b=new BambooMesh(),gold='#d59b4f';
  b.box(0,.172,0,4.25,.344,2.08,'#594130');
  for(let i=-13;i<=13;i++)b.pole([i*.156,.36,-1.07],[i*.156,.36,1.07],.08,i%3===0?'#b28147':fiber,0);
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const X=s*1.91,Z=d*.928;
      b.pole([X,.14,Z],[X,2.7,Z],.096,green,.42,10);
      b.pole([X,1.77,Z],[s*1.26,2.42,Z],.053,fiber,.31);
      for(const h of [.52,1.1,2.35,2.46])b.pole([X,h-.04,Z],[X,h+.04,Z],.105,tie,0,10)
    }
    b.pole([-2.26,2.44,s*.928],[2.26,2.44,s*.928],.091,gold,.48);
    b.pole([s*1.91,1.15,-.95],[s*1.91,1.15,.95],.063,fiber,.38);
    for(let i=-6;i<=6;i++)b.pole([s*1.91,.38,i*.134],[s*1.91,1.15,i*.134],.046,fiber,0);
    b.pole([s*1.995,2.48,-1.24],[s*1.995,2.48,1.24],.068,fiber,.42);
    b.box(0,2.875,s*.678,4.96,.118,1.62,'#633827',s*.545);
    for(let k=-26;k<=26;k++){
      b.pole([k*.094,3.355,0],[k*.094,2.54,s*1.407],.057,k%3?'#965035':'#b46d43',0,6)
    }
    b.pole([-2.51,2.464,s*1.4],[2.51,2.464,s*1.4],.067,'#532b20',0);
    for(let j=-2;j<=2;j++)b.pole([s*1.99,2.6,j*.26],[s*1.99,3.238-.57*Math.abs(j*.26),j*.26],.077,'#a67441',0)
  }
  // Anyaman bilik belakang. Setiap baris memiliki pola selang-seling.
  b.box(0,1.38,.954,3.84,2.04,.045,'#8f602e');
  for(let r=0;r<16;r++){
    for(let c=0;c<12;c++){
      b.box((c-5.5)*.31,.476+r*.124,.915,.303,.119,.025,(c+r)%2?'#b28049':'#d5a862')
    }
  }
  b.pole([-2.53,3.35,0],[2.53,3.35,0],.109,'#523429',0);
  b.box(0,.672,.55,3.53,.148,.55,'#6e4423');
  for(const s of [-1,1])b.box(1.51*s,.511,.55,.13,.28,.45,'#432f24');
  b.box(0,2.25,-1.01,2.5,.63,.109,'#4f2815');
  b.pole([1.45,2.34,-.79],[1.45,2.02,-.79],.016,tie,0);
  b.pole([1.45,1.994,-.79],[1.45,2.055,-.79],.177,'#422f1b',0,14);
  b.build(group,'Bilik anyaman dan balai bambu');
  const lamp=new T.Mesh(new T.SphereGeometry(.097,12,8),new T.MeshBasicMaterial({color:'#ffe49a'}));
  lamp.position.set(1.45,1.91,-.79);group.add(lamp);
  plaque(group,'POS RONDA',kota.toUpperCase()+'  •  RT 0'+(x>0?'4':'3'),0,2.24,-1.071,2.41,.56,Math.PI,'#4c291a');
  plaque(group,'BosBambu','Bambu untuk pagar & pos ronda',0,1.398,.885,2.72,.708);
  coll.push({x,z,w:2.14,d:1.08,shelter:true});
  return group
}
export const HAMLETS=[
  {id:'bambuTimur',offset:0,name:'Kampung Bambu Bekasi',town:'Bekasi',x:16.2,z:39.13},
  {id:'bambuBarat',offset:-40,name:'Kampung Bambu Karawang',town:'Karawang',x:-23.8,z:39.13}
];
function yard(scene,coll,place){
  const dx=place.offset;
  const post=guardPost(scene,coll,dx+13.42,41.74,place.town);
  fence(scene,coll,dx+20.7,41.08,9.03,'Pagar bambu apus');
  fence(scene,coll,dx+26.76,41.08,2.26);
  const strip=new T.PlaneGeometry(14.65,2.63,6,1).toNonIndexed();
  const uv=strip.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const side=(i%6===0||i%6===1||i%6===3)?0:1;
    uv.setXY(i,.012+side*.473,.511+uv.getY(i)*.475)
  }
  const track=new T.Mesh(strip,new T.MeshStandardMaterial({color:'#efc696',roughness:1,map:texture('tanah')}));
  track.position.set(dx+19.76,.005,39.18);track.rotation.x=-Math.PI/2;track.receiveShadow=true;scene.add(track);
  const lane=new BambooMesh();
  for(const side of [-1,1])lane.box(0,.009,side*1.13,13.32,.005,.038,'#fff1bf');
  for(let i=0;i<25;i++){
    const a=5.76-i*.48;
    if(i===0||i===24)for(let k=0;k<14;k++){
      lane.box(a,.0095,(k-6.5)*.16,.17,.005,.16,k%2?'#12382e':'#fff7d3')
    }
    else for(const d of [-1,1])lane.box(a,.01,d*1.042,.04,.007,i%4?.12:.31,'#ffedc3')
  }
  lane.build(scene,'Lintasan egrang').position.set(19.76+dx,0,39.18);
  // Rak perlengkapan, di luar bidang langkah.
  const rack=new BambooMesh();
  for(let i=0;i<6;i++){
    const x=i*.14-.35;
    rack.pole([x,0,0],[x+.15,2.21,.15],.036,i%2?green:fiber,.32);
    rack.pole([x,.5,.03],[x,.5,-.19],.036,node,0)
  }
  rack.build(scene,'Rak egrang').position.set(dx+26.54,.01,40.72);
  coll.push({x:dx+26.61,z:40.72,w:.49,d:.215,low:true,rack:true});
  plaque(scene,'EGRANG','Lintasan BosBambu',dx+26.6,1.61,40.6,1.6,.44);
  return {place,post,track}
}
export function kampung(scene,coll,posts){
  const all=HAMLETS.map(p=>yard(scene,coll,p));
  // Sisakan celah di setiap pintu, jalur warga dan titik masuk pasar.
  for(const [x,z,w,sign] of [[6.71,11.41,1.75,'Pagar bambu apus'],[21.86,11.28,4.28,''],[-20.2,6.03,5.75,''],[-11.6,6.03,3.92,'Pagar bambu apus'],[-19.55,13.84,6.3,''],[23.27,-14.84,4.4,''],[12.1,-16.01,3.26,'']]){
    fence(scene,coll,x,z,w,sign)
  }
  const flags=posts.flags.map(f=>flagCloth(scene,f));
  let t=0,last=-1;
  return {all,flags,update(dt){
    t+=dt;if(t-last<.05)return;last=t;
    for(const f of flags)f.flutter(t)
  }}
}
