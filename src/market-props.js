import * as T from '../vendor/three.module.min.js';
import {Surface,surface} from './surfaces.js';
import {COLORS} from './data.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
function group(parent,name,x=0,y=0,z=0){
  const o=new T.Group();o.position.set(x,y,z);o.name=name;parent.add(o);return o
}
function solid(parent,name,g,m,x,y,z){
  if(m.vertexColors&&!g.attributes.color)
    g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3));
  const o=new T.Mesh(g,m);o.name=name;o.position.set(x,y,z);parent.add(o);return o
}
function block(parent,name,m,x,y,z,w,h,d){
  return solid(parent,name,new T.BoxGeometry(w,h,d),m,x,y,z)
}
function ring(parent,name,m,y,r,thickness){
  const o=solid(parent,name,new T.TorusGeometry(r,thickness,7,36),m,0,y,0);
  o.rotation.x=Math.PI/2;return o
}
function orb(parent,name,m,x,y,z,rx,ry,rz,n=12){
  const o=solid(parent,name,new T.SphereGeometry(1,n,Math.max(6,n/2)),m,x,y,z);
  o.scale.set(rx,ry,rz);return o
}
const metal=()=>surface('#aaa895','',.29);
export const levelY=.966;
// Bayangan kontak lembut di atas kayu, juga untuk renderer tanpa WebGL.
const shadeMaterial=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.MultiplyBlending,premultipliedAlpha:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false});
function shade(scene){
  const g=new T.CircleGeometry(1,24);
  const ao=new Float32Array(g.attributes.position.count*3).fill(1);
  ao[0]=ao[1]=ao[2]=.19;
  g.setAttribute('color',new T.BufferAttribute(ao,3));
  const disc=solid(scene,'Bayang meja',g,shadeMaterial,0,levelY+.0008,0);
  disc.rotation.x=-Math.PI/2;disc.userData.shadow=true;
  return disc
}
export function contactShadow(mesh,pos,w,d,h){
  const k=1-Math.min(1,Math.max(0,(pos.y-levelY-h)/.147));
  const x=Math.max(-.304+w,Math.min(.304-w,pos.x));
  mesh.visible=k>.025&&Math.abs(pos.x-x)<w;
  if(!mesh.visible)return;
  mesh.position.x=x;mesh.position.z=pos.z;
  mesh.scale.set(k*w,k*d,1)
}
export function counter(scene){
  const wood=surface('#fff1da','meja',.74,.0008),edge=surface('#734029','',.68);
  const table=group(scene,'Meja kayu',0,levelY,0);
  block(table,'Papan',wood,0,-.033,-.31,.608,.066,1.4);
  block(table,'Bibir meja',edge,0,-.062,.389,.61,.016,.009);
  block(table,'Panel kayu',edge,0,-.48,.29,.574,.87,.057);
  for(let i=-3;i<=3;i++)block(table,'Bilah',wood,i*.079,-.481,.326,.075,.859,.024);
  const jars=group(table,'Rak kedai',0,0,-.55);
  for(let j=0;j<3;j++){
    const h=.215-j*.027,jar=group(jars,'Stoples',-.164+j*.17,0,j%2*-.09);
    const glaze=surface(['#284443','#b9683c','#e4ceaa'][j],'',.46);
    solid(jar,'Badan',new T.CylinderGeometry(.059,.061,h,22),glaze,0,h/2,0);
    solid(jar,'Tutup',new T.CylinderGeometry(.065,.064,.021,22),wood,0,h+.009,0);
    orb(jar,'Kenop',metal(),0,h+.027,0,.014,.012,.014);
    block(jar,'Kertas',surface('#f7e5c0'),0,h*.52,.06,.066,.048,.002);
    orb(jar,'Biji kopi',surface('#633320'),0,h*.52,.063,.01,.015,.002).rotation.z=-.5;
    ring(jar,'Dasar',glaze,.01,.06,.003)
  }
  // Rak etalase dengan pakaian yang terlipat di belakang penjual.
  const rack=group(scene,'Rak kain',0,0,-.77);
  for(const x of [-.44,.44])block(rack,'Tiang',edge,x,.742,0,.028,1.486,.07);
  for(const y of [1.09,1.405]){
    block(rack,'Ambalan',wood,0,y-.016,0,.925,.032,.268);
    for(let a=-1;a<=1;a++)for(let i=0;i<3;i++){
      const name=['teal','brick','cream','orange','navy','olive'][(3+2*a+i+(y>1.2?1:0))%6];
      const cloth=surface(COLORS[name],'bahan');
      const o=block(rack,'Kaus',cloth,a*.28,y+.023+i*.045,.017,.249,.044,.19);
      o.rotation.y=(i-a)*.037;
      orb(rack,'Lipatan',cloth,a*.28,y+.023+i*.045,.113,.125,.022,.023)
    }
  }
  return {rack,jars,shades:Array.from({length:5},()=>shade(scene))}
}
function cup(parent,milk){
  const root=group(parent,'Cangkir'),glaze=surface(milk?'#91bdad':'#f4e8cc','',.23);
  new Surface().loft([[-50,.5,.5],[-49,28,28],[-45,32,32],[-39,34,34],[42,42,42],[48,42,42],[50,40,40]],36,28)
    .build(root,glaze,'Keramik');
  new Surface().loft([[-44,28,28],[43,38.4,38.4],[49,39,39]],32,10)
    .build(root,surface('#ead9bc','',.34),'Bagian dalam');
  const accent=surface(milk?'#20433c':'#a5381d','',.39);
  ring(root,'Garis bibir',accent,.049,.0405,.002);
  ring(root,'Garis dasar',accent,-.039,.034,.0015);
  ring(root,'Lis',accent,.039,.0416,.001);
  for(const i of [-1,1]){
    const o=orb(root,'Logo biji',accent,i*.0055,.003,.0384,.0047,.012,.0015,16);
    o.rotation.z=-.482;o.position.y-=i*.0024
  }
  const liquid=solid(root,'Kopi',new T.CylinderGeometry(.038,.037,.002,36),surface(milk?'#a86230':'#391d12','',.28),0,.041,0);
  ring(liquid,'Busa',surface(milk?'#ffe2ba':'#ae733f'),.001,.0348,.0013);
  if(milk){
    for(let i=0;i<6;i++)orb(liquid,'Susu',surface('#ffe8b8'),(i%2-.5)*.012,.001,-.014+.006*i,.009,.001,.005).rotation.y=(i%2-.5)*1.03
  }
  return {root,liquid}
}
function bread(parent){
  const root=group(parent,'Roti isi'),crust=surface('#c5762e','',.79);
  const crumb=surface('#ffe0a1');
  orb(root,'Isi',crumb,.007,0,0,.058,.036,.038,24);
  const bite=orb(root,'Ujung roti',crust,-.039,0,0,.035,.035,.036,22);
  const top=orb(root,'Kulit',crust,.013,.008,0,.058,.036,.04,32);
  top.rotation.z=.04;
  for(let j=0;j<15;j++){
    const x=Math.sin(3.87*j)*.039,z=.024*Math.cos(4.32*j);
    const y=.008+.036*Math.sqrt(Math.max(0,1-(x/.058)**2-(z/.04)**2));
    orb(root,'Wijen',surface('#ffe2a4'),.013+x,y,z,.002,.0018,.0036,6).rotation.y=j
  }
  orb(root,'Cokelat',surface('#522b1b'),.004,-.009,0,.059,.006,.04);
  return {root,bite}
}
function bundle(parent,id){
  const root=group(parent,'Kaus lipat'),cloth=surface(COLORS[id],'bahan',.82,.0011);
  for(let n=0;n<3;n++){
    block(root,'Kain',cloth,0,.016*n-.016,0,.229,.016,.172);
    for(const sign of [-1,1])orb(root,'Lipit',cloth,sign*.113,n*.016-.016,0,.009,.008,.086);
    orb(root,'Lipat depan',cloth,0,.016*n-.016,.085,.115,.008,.009)
  }
  const neck=ring(root,'Kerah',surface('#cbb296','bahan'),.024,.037,.003);
  neck.position.z=-.047;neck.scale.y=.62;
  const tag=block(root,'Label',surface('#f0e7d4'),.061,.026,.046,.032,.002,.05);
  tag.rotation.y=.18;return {root}
}
export function product(parent,item){
  return item.kind==='drink'?cup(parent,item.id==='susu'):item.kind==='bread'?bread(parent):bundle(parent,item.id)
}
export function note(scene){
  const root=group(scene,'Uang permainan');
  const paper=surface('#85b59a');
  block(root,'Lembar',paper,0,0,0,.151,.068,.0011);
  for(let i of [-1,1]){
    block(root,'Bingkai',surface('#285d49'),0,i*.028,.001,.143,.002,.0004);
    block(root,'Cetak',surface('#29604e'),i*.055,0,.001,.005,.053,.0005);
    orb(root,'Tanda',surface('#d7e5bc'),i*.036,0,.001,.007,.008,.001,8)
  }
  orb(root,'Segel',surface('#255342'),0,0,.001,.019,.021,.001,22);
  orb(root,'Matahari',surface('#f1c06b'),0,.002,.002,.011,.01,.0004,18);
  for(let i=0;i<3;i++)block(root,'Garis',surface('#285346'),0,-.003-i*.003,.003,.026,.0015,.001);
  return root
}
// Satu telapak, ibu jari berlawanan, empat jari masing-masing memiliki tiga ruas berengsel.
export function makeHand(scene,skin,index){
  const root=group(scene,'Genggaman '+index),fingers=[];
  const palm=new Surface();
  palm.ellipsoid(-57,-4,36,42,39,17,19);
  palm.ellipsoid(-76,-6,27,29,30,21,17,.99);
  palm.ellipsoid(-96,-6,20,22,27,24,14,.96);
  palm.ellipsoid(-56,16,24,27,24,16,14,.94);
  palm.build(root,skin,'Telapak');
  const nail=surface('#c99577','',.59);
  for(let i=0;i<5;i++){
    const thumb=i===4,base=thumb?V(-.061,.019,.019):V(-.032-(i===3?.006:0),.022-.018*i,.043);
    const radii=thumb?[.013,.011,.01]:[.0095,.0089,.0079].map(r=>r*(i===3?.88:1));
    const lengths=thumb?[.032,.029,.023]:[.032,.026,.019].map(r=>r*[1.03,1.10,1,.85][i]);
    let parent=root;const parts=[];
    for(let j=0;j<3;j++){
      const r=radii[j],d=lengths[j];
      const joint=group(parent,'Sendi '+i+'.'+j);
      joint.position.copy(j?V(lengths[j-1],0,0):base);
      orb(joint,'Ruas',skin,d*.5,0,0,d*.5+r*.69,r*.99,r,10);
      if(j===2)orb(joint,'Kuku',nail,d*.68,0,r*.85*(thumb?-1:1),r*.78,r*.56,.00135,8);
      parts.push(joint);parent=joint
    }
    fingers.push(parts)
  }
  const wrist=V(-.096,-.006,.020);
  return {root,wrist,fingers}
}
export function curlHand(hand,grip,thin=0){
  for(let i=0;i<5;i++){
    const [a,b,c]=hand.fingers[i];
    if(i===4){
      a.rotation.set(0,.98+.53*grip-.71*thin,.18-.412*grip,'YXZ');
      b.rotation.y=-.38-.19*grip-.02*thin;c.rotation.y=-.57*grip-.026
    }else{
      a.rotation.y=-.12+grip*.031+thin*(.478+i*.031);
      a.rotation.z=(1.5-i)*.064*(1-.7*grip);
      b.rotation.y=.13+grip*(.39+i*.025)+-thin*.179;
      c.rotation.y=.12+grip*.542-.47*thin
    }
  }
}
