import {ground} from './streets.js';
import * as T from '../vendor/three.module.min.js';
import {accessories} from './accessories.js';
import {Surface,TAU,clamp,smooth,bell,noise,surface,weave,joint} from './surfaces.js';
import {sculpt,neckSurface,neckUV} from './head.js';
export {releaseRig} from './surfaces.js';

const skinColors=[
  ['#c18a68','#dba785','#966041'],
  ['#bf8461','#db9f76','#945f40'],
  ['#c68866','#dda27e','#956143']
];
const pants=['#4b5f73','#363a3d','#827760'];
const sneakers=['#282827','#f1e6d3','#914b34'];
const shirts={karawang:'#16bfdb',bekasi:'#ff5935',kiperA:'#ffe468',kiperB:'#a88cff',teal:'#3a6664',navy:'#36476a',cream:'#fff6de',brick:'#c46449',black:'#303437',orange:'#fe943e',olive:'#889056'};
const part=(parent,name,mat,rows,n,fn,seg)=>new Surface().loft(rows,n,seg||rows.length*2,fn).build(parent,mat,name);
function uvCloth(tile,ao=.96){
  return (x,y,z,u,v,a)=>[x,y,z,...weave(tile,1-Math.abs(u-.5)*2,v),ao*(.88+.12*Math.abs(Math.cos(a)))]
}
function textile(look,sleeve=false){
  const lining=look.cut===2&&sleeve;
  const shade=lining?'#34393f':shirts[look.shirt]||shirts.teal;
  const pat=lining?0:look.print||0;
  if(!pat)return surface(shade,'bahan',.86,.00082);
  const dye=new T.Color(shade).lerp(new T.Color('#ffffff'),pat===1?.38:.7).getHex();
  return surface(dye,pat===1?'flanel':'kawung',.8,.00042)
}
function torso(spine,look,skin,detail,panco){
  const n=detail?68:30;
  const shape=look.cut||0; // 0 = kaus, 1 = henley, 2 = raglan lengan panjang
  const shade=shirts[look.shirt]||shirts.teal;
  const cotton=textile(look),rib=surface(shade,'bahan',.81,.00095);
  const rows=[
    [-65,146,105,-6],[-58,149,107,-6],[-24,153,110,-8],[7,156,112,-8],[46,154,113,-6],
    [89,151,111,-5],[111,145,108,-5],[145,143,106,-4],[179,144,104,-1],[224,150,105,1],
    [284,161,110,1],[356,177,119,1],[404,190,124,-1],[445,204,116,-1],
    [492,217,101,-3],[513,217,92,-5],[532,204,82,-7],[545,180,79,-9],[564,115,74,-8],
    [574,81,69,-8],[575,69,60,-8]
  ];
  const coords=(x,y,z,u,v,a)=>{
    const s=Math.sin(a),c=Math.cos(a),waist=bell(y-105,110);
    const f=1+waist*(.017*Math.cos(y*.086+6*s)+.012*Math.sin(y*.163-4*s))+.007*Math.cos(a*21+y*.011);
    const drape=1+.106*(1-clamp((y+45)/134));
    let dx=x*f*drape,dy=y,dz=z*f*drape;
    if(c>0){
      dz+=c*(bell(Math.abs(x)-85,53)*bell(y-404,62)*7-4.9*bell(x,25)*bell(y-421,71));
      dy-=Math.pow(c,2)*clamp((y-524)/50)*25;
    }
    const ao=.98-.22*bell(y-568,11)-.14*bell(y-112,28)*(.46+.54*Math.cos(y*.11+4*s))-.35*bell(y-408,90)*Math.pow(Math.abs(s),6);
    return [dx,dy,dz,...(look.print?[.5+.492*s,v]:weave(0,.5+.478*s,v)),ao]
  };
  part(spine,'Badan kaus',cotton,rows,n,coords,detail?68:30);
  const trim=new Surface();
  // Bent rib-knit collar, cuffs and double-needle hem.
  trim.grid(n,8,(u,v)=>{
    const a=u*TAU,c=Math.cos(a),s=Math.sin(a);
    const radius=77+v*16+2.3*Math.sin(v*Math.PI);
    const y=577-9*v-Math.pow(Math.max(0,c),2)*26;
    return [s*radius,y,c*(radius*.91)-8,...weave(3,1-Math.abs((u*12)%2-1),v),.68+.26*Math.sin(v*Math.PI)]
  },true,true);
  for(const y of [-61,-55])trim.loft([[y-1,162,114,-6],[y,165,120,-6],[y+2,162,114,-6]],n,3,uvCloth(3,.65));
  if(shape===1){
    trim.grid(4,14,(u,v)=>{
      const x=26*(u-.5),y=432+v*115,z=123-50*Math.pow(v,1.7)+1.4*Math.sin(u*Math.PI);
      return [x,y,z,...weave(0,u,v),.59]
    },false);
    const buttons=new Surface();
    for(const v of [.17,.46,.77])buttons.ellipsoid(0,432+115*v,126-50*Math.pow(v,1.7),5.5,5.5,2.1,10);
    buttons.build(spine,surface('#dfcfaa','',.4),'Kancing kerah')
  }
  trim.build(spine,rib,'Kerah dan jahitan');
  const neckRows=[[472,67,64,-10],[545,75,70,-9],[572,70,67,-7],[598,62,62,-6],
    [639,58,59,-2],[669,59,62,2],[698,61,63,5],[748,57,55,8]];
  part(spine,'Leher',neckSurface(look),neckRows,detail?42:18,(x,y,z,u,v,a)=>{
    const s=Math.sin(a),c=Math.max(0,Math.cos(a));
    z+=c*(2*bell(y-628,12)+3.1*bell(Math.abs(s)-clamp((y-540)/180),.18));
    if(panco){
      const t=smooth((y-568)/92);
      x*=1-.092*t;z=z*(1-.16*t)+t*(9-13*c)
    }
    return [x,y,z,...neckUV(look,a,v),.63+.15*bell(y-588,37)-.29*bell(y-625,34)*c-.23*bell(y-550,12)];
  });
}
function arms(spine,side,look,skin,detail,sport){
  const n=detail?30:14,shape=look.cut||0;
  const a=joint(spine,'Bahu',side*190,479,0),f=joint(a,'Siku',0,-296,0);
  const cloth=textile(look,true);
  const sleeveRows=[[-201,61,60],[-191,62,61],[-181,63,62],[-135,65,68],[-90,67,74],[-39,68,83],[1,66,87],[30,60,78],[46,49,66],[55,36,51],[60,12,25],[61,1,1]];
  if(shape===2)sleeveRows.unshift([-319,42,43],[-285,46,46],[-240,57,59]);
  const sleeve=(x,y,z,u,v,theta)=>{
    let g=.012*Math.sin(theta*10-v*6)+.016*Math.cos(y*.09+Math.sin(theta)*4);
    const line=shape===2?-303:-190;
    return [x*(1+g),y,z*(1+g),...(look.print&&shape!==2?[.32+.17*Math.sin(theta),v*.39]:weave(0,.5+.46*Math.sin(theta),v)),.94-.27*bell(y-line,2)-.16*bell(y-line-6,1.6)]
  };
  part(a,'Lengan kaus',cloth,sleeveRows,n,sleeve,detail?32:16);
  if(shape!==2)part(a,'Lengan atas',skin,
    [[-336,3,4],[-318,35,36],[-302,42,43],[-283,43,42],[-234,48,49],[-193,51,56],[-162,53,57],[-97,51,54]],n,
    (x,y,z,u,v)=>[x,y,z,u,v,.97-.34*bell(y+190,25)]);
  const wrist=new Surface();
  if(shape===2){
    part(f,'Lengan raglan',cloth,[[-239,34,35],[-229,35,36],[-213,37,36],[-197,41,40],[-160,40,43],[-103,46,49],[-64,51,52],[-15,45,48],[10,41,44],[32,20,25],[38,1,1]],n,
    (x,y,z,u,v,t)=>[x,y,z*(1+.027*Math.sin(v*42+2*Math.sin(t))),...weave(0,u,v),.88-.28*bell(y+211,4)]);
  }else wrist.loft([[-254,24,31],[-235,26,32],[-215,28,31],[-185,31,31],[-138,35,36],[-73,43,46],[-44,44,47],[-6,42,43],[13,39,41],[27,32,33],[42,5,7]],n);
  if(sport){
    if(shape!==2)wrist.build(f,skin,'Lengan panco');
    f.userData.skin=skin;return [a,f]
  }
  wrist.loft([[-331,14,32],[-311,19,40],[-283,22,42],[-263,23,35],[-245,24,33],[-226,28,31],[-212,23,26]],n);
  wrist.build(f,skin,'Lengan dan telapak');
  const fingers=new Surface();
  for(let j=0;j<4;j++){
    const z=25-17*j,x=-side*(j<3?1:3),end=-404+[6,0,6,18][j],r=8.8-j*.42;
    fingers.loft([[end-2,.3,.4,z,x-side*14],[end+5,r*.83,r*.81,z,x-side*13],[end+18,r*.87,r*.86,z,x-side*6],[-342,r,r,z,x],[-319,r+1.3,r+1,z,x]],detail?9:6,detail?10:5)
  }
  fingers.loft([[-347,1,1,45,-side*16],[-340,8,9,46,-side*16],[-314,12,12,44,-side*18],[-296,14,13,34,-side*14],[-277,16,16,16,-side*10]],10);
  f.userData.open=fingers.build(f,skin,'Jari');
  const grip=new Surface();
  grip.ellipsoid(-9*side,-311,0,26,36,40,14,.95);
  for(let j=0;j<4;j++)grip.ellipsoid(-16*side,-330+Math.abs(1-j)*2,26-j*17,23,16,10.5,9,.98);
  grip.ellipsoid(-33*side,-312,15,11,22,17,11,.91);
  f.userData.closed=grip.build(f,skin,'Kepalan');f.userData.closed.visible=false;
  return [a,f]
}
function leg(hips,side,look,detail){
  const a=joint(hips,'Panggul',side*83,-9,0),b=joint(a,'Lutut',0,-421,0);
  const mat=surface(pants[look.denim||0],'bahan',.89,.001);
  const n=detail?30:14;
  function denim(x,y,z,u,v,t){
    const amt=.018*Math.sin(y*.1+3*Math.sin(t))+.009*Math.cos(11*t-v*14);
    return [x*(1+amt),y,z*(1+amt),...weave(1,.5+.47*Math.sin(t),v),.905-.35*bell(Math.sin(t)-side,.009)]
  }
  if(look.kit){
    const kit=surface(look.kit===1?'#12375b':'#79273a','bahan',.88);
    const skin=surface(skinColors[look.face||0]?.[look.skin||0]||skinColors[0][0],'',.73);
    part(a,'Celana tim',kit,[[-329,71,77],[-323,73,78],[-308,74,81],[-155,82,94],[-56,83,90,-3],[-12,75,79,-5],[15,72,75], [46,61,65]],n,denim,14);
    part(a,'Pita kaki',surface('#faf1df'),[[-315,74,81],[-296,76,83]],n,denim,2);
    part(a,'Lutut',skin,[[-469,18,19],[-445,55,61],[-399,60,65],[-321,66,72],[-283,65,68]],n,undefined,10);
    part(b,'Betis',skin,[[-177,44,49],[-105,56,65,-8],[-22,56,63],[22,39,39]],n,undefined,8);
    part(b,'Kaus kaki',surface(look.kit===1?'#d3f7ff':'#fff4e6','bahan'),[[-383,33,38],[-319,35,38],[-200,46,57,-9],[-123,56,65,-8],[-106,56,67,-8]],n,denim,12);
    part(b,'Garis kaus kaki',kit,[[-157,54,64,-8],[-131,56,66,-8]],n,denim,2)
  }else{
  part(a,'Paha',mat,[[-464,3,3],[-440,52,57],[-412,62,66],[-388,66,71],[-370,67,69],[-322,72,79],[-155,80,90],[-56,80,88,-3],[-12,73,77,-5],[15,70,74,-5],[46,61,65,-6]],n,denim,detail?40:19);
  part(b,'Celana',mat,[[-368,52,61],[-361,52,62],[-351,54,63],[-315,51,53],[-213,54,62,-4],[-145,61,70,-8],[-102,60,65,-6],[-62,58,61,1],[4,60,63],[25,55,53],[44,15,16]],n,denim,detail?35:17);
  }
  const shoe=joint(b,'Sepatu',0,-397,0);shoe.rotation.y=.10*side;
  const upper=new Surface(),sole=new Surface();
  sole.loft([[-29,50,126,49],[-24,55,134,51],[-9,55,135,50],[-5,54,134,49]],n,6);
  sole.ellipsoid(0,-28,50,51,2,127,12);
  upper.loft([[-8,54,135,50],[10,53,133,50],[25,52,123,41],[34,50,87,16],[56,49,67,-3],[69,47,49,-8]],n,14);
  if(detail)for(let k=0;k<5;k++)sole.ellipsoid(0,28+5*k,115-12*k,32-k*2,2,3.1,8);
  upper.build(shoe,surface(sneakers[look.shoes||0],'',.6),'Sepatu kanvas');
  sole.build(shoe,surface('#dfdace','',.89),'Sol dan tali');
  return [a,b]
}
const shadeGeometry=new T.CircleGeometry(1,30);
const shadeColors=new Float32Array(shadeGeometry.attributes.position.count*3).fill(1);
shadeColors[0]=shadeColors[1]=shadeColors[2]=.067;
shadeGeometry.setAttribute('color',new T.BufferAttribute(shadeColors,3));
shadeGeometry.userData.shared=true;
const shadeMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.MultiplyBlending,premultipliedAlpha:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false});
function contactShade(root){
  const m=new T.Mesh(shadeGeometry,shadeMat);
  m.rotation.x=-Math.PI/2;m.scale.set(.49,.38,1);m.name='Bayangan kaki';m.userData.shadow=true;
  m.position.set(0,.035,0);root.add(m);return m
}
export function makeCharacter(look={},options={}){
  const detail=options.detail===true;
  const root=new T.Group();root.name='Perantau';
  const body=joint(root,'Akar',0,0,0),hips=joint(body,'Pinggang',0,861,0),spine=joint(body,'Punggung',0,915,0);
  const head=joint(spine,'Kepala',0,734,13);
  const skin=surface(skinColors[look.face||0]?.[look.skin||0]||skinColors[0][0],'',.73);
  const scale=clamp(Number(look.body)||1,.85,1.2);
  body.scale.set(scale,1,.9+.1*scale);
  head.scale.x=(.82+.18*scale)/scale;head.scale.z=1/body.scale.z;
  part(hips,'Pinggang denim',surface(look.kit?(look.kit===1?'#12375b':'#79273a'):pants[look.denim||0],'bahan',.9,.001),[[-83,45,42],[-66,116,78,-6],[-42,145,91,-8],[-6,150,99,-8],[60,135,93,-8],[84,110,74]],detail?32:16,uvCloth(1));
  torso(spine,look,skin,detail,options.panco);sculpt(head,look.hat?{...look,hair:0}:look,detail);accessories(head,look,detail);
  const upper=[],fore=[],legs=[],shins=[];
  for(const side of [-1,1]){
    const [a,f]=arms(spine,side,look,skin,detail,options.panco),[l,s]=leg(hips,side,look,detail);
    a.rotation.z=side*.114;f.rotation.x=-.113;l.rotation.z=side*.04;
    upper.push(a);fore.push(f);legs.push(l);shins.push(s)
  }
  root.userData={shadow:detail||options.panco?null:contactShade(root),body,spine,hips,head,arms:upper,fore,legs,shins,walk:0,breath:0,detail};
  return root
}
export function animateCharacter(c,dt,{move=0,attack=0,block=false,style='Silat',cycle=false,fight=false}={}){
  const u=c?.userData;if(!u?.arms)return;
  if(u.shadow){
    const x=c.position.x,z=c.position.z;
    const level=fight?.315:ground(x,z)-.006;
    u.shadow.position.y=level-c.position.y
  }
  const sprint=clamp((move-1)/.30),stride=clamp(move);
  u.walk+=dt*(cycle?6+2.7*stride:move>0?5.1+stride*3.9+sprint*3:1.5);
  u.breath+=dt*(1.88+1.52*stride);
  const f=stride,swing=Math.sin(u.walk)*(fight?.67:.455+.23*sprint)*f;
  const lerp=(o,k,v)=>o[k]+=(v-o[k])*(1-Math.exp(-dt*16));
  const q=Math.sin(u.breath),hit=Math.sin(attack*Math.PI);
  const gait=!fight&&!cycle&&!block&&attack<=0?f:0;
  u.body.position.y=cycle?.263:gait*(.014+.022*sprint)*Math.cos(u.walk*2);
  lerp(u.hips.rotation,'y',gait*Math.sin(u.walk)*.09);
  lerp(u.hips.rotation,'z',gait*Math.cos(u.walk)*.035);
  lerp(u.spine.rotation,'z',-gait*Math.cos(u.walk)*.039);
  lerp(u.body.position,'x',.017*gait*Math.cos(u.walk));
  if(!cycle&&(block||attack>0))u.body.position.y-=block?.024:style==='Karate'?.048:style==='Boxing'?.033:.004;
  u.spine.position.y=.915+.0025*q;u.spine.rotation.y=.011*q-.135*swing+hit*(style==='Boxing'?.4:-.26);
  if(fight&&!cycle){
    u.body.position.y-=.023*(1-hit);
    u.spine.rotation.y+=.22*(1-hit)*(style==='Silat'?1:-1)
  }
  u.head.rotation.y=-.47*u.spine.rotation.y+.017*Math.sin(u.breath*.63);
  u.head.rotation.x=(cycle?-.34:-.055*gait-.105*sprint)+.008*q;
  u.head.rotation.z=-u.spine.rotation.z*.7;
  u.spine.rotation.x=cycle?.39:.012+f*.101+.108*sprint+hit*.125+(fight?.095:0);
  let floor=Infinity;
  for(let i=0;i<2;i++){
    const phase=u.walk+i*Math.PI,cross=i===0?swing:-swing,side=i===0?-1:1;
    let arm=-cross*(.69+.22*sprint)-.075+.24*sprint,fl=-.13-.31*f-.77*sprint;
    const recovery=Math.max(0,-Math.cos(phase));
    let knee=.012+gait*(.13+(.66+.49*sprint)*recovery**2),thigh=cross-.075*f-knee*.46;
    if(cycle){thigh=-.94+Math.sin(phase)*.43;knee=1.22+Math.cos(phase)*.49;arm=-.81;fl=-.38}
    else if(block){arm=-1.12+side*.11;fl=-1.49;thigh=-.18+.16*side;knee=.29}
    else if(attack>0){
      if(style==='Silat'){arm=-.64-.6*hit*side;fl=-.83;if(i===1){thigh=-1.55*hit;knee=.18*hit}}
      else if(style==='Karate'){
        arm=i===1?-.37-1.31*hit:.17*hit-.27;fl=i===1?-1.31+1.24*hit:-1.83;
        thigh=-.21+.26*side;knee=.38
      }else{
        arm=i===0?-1.09-.86*hit:-1.02;fl=i===0?-1.39+1.32*hit:-1.58;
        thigh=-.18-.21*side;knee=.31
      }
    }
    else if(fight){
      if(style==='Silat'){arm=-.76+.37*side+.044*q;fl=-1.23+.23*side}
      else if(style==='Boxing'){arm=-1.12+.1*side+.031*q;fl=-1.52+.09*side}
      else{arm=-.78-.55*side+.03*q;fl=-1.38+.56*side}
      thigh=-.14+side*.19+cross*.62;
      knee=.28+.29*Math.abs(cross)
    }
    const closed=cycle||((fight||attack>0||block)&&style!=='Silat');
    u.fore[i].userData.open.visible=!closed;
    u.fore[i].userData.closed.visible=closed;
    lerp(u.legs[i].rotation,'z',side*(fight?.108:.04));
    lerp(u.arms[i].rotation,'z',side*(cycle?.012:block?-.18:fight?-.08:.112)+.004*q);
    lerp(u.arms[i].rotation,'x',arm);lerp(u.fore[i].rotation,'x',fl);
    lerp(u.legs[i].rotation,'x',thigh);lerp(u.shins[i].rotation,'x',knee);
    const foot=u.shins[i].getObjectByName('Sepatu');
    lerp(foot.rotation,'x',gait?-(thigh+knee)*.93+gait*(recovery*.31+Math.sin(phase)*.15):cycle?-.2:0);
    if(gait){
      // Hitung ketinggian ujung dan tumit dari pose aktual setelah interpolasi.
      const a=u.legs[i].rotation.x,b=a+u.shins[i].rotation.x,c=b+foot.rotation.x;
      const sole=.852-.421*Math.cos(a)-.397*Math.cos(b)-.03*Math.cos(c)
        -Math.max(.174*Math.sin(c),-.073*Math.sin(c));
      floor=Math.min(floor,sole)
    }
  }
  if(gait)u.body.position.y=clamp(-floor,-.108,.03)*Math.min(1,gait*4)+.024*sprint*Math.sin(u.walk)**2
}
// Geometri sepeda terpisah dari rig pemain.
const G={torus:new T.TorusGeometry(1,.12,8,24),box:new T.BoxGeometry(1,1,1)};
for(const geo of Object.values(G))geo.userData.shared=true;
const material=c=>new T.MeshStandardMaterial({color:c,roughness:.87});
function partBike(parent,geo,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(G[geo],mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
export function bicycle(){
const g=new T.Group(),frame=material('#ce633e'),rubber=material('#1c2023'),rim=material('#acb7bc'),seat=material('#242725');
function tube(a,b,r,m){let x=new T.Vector3(...a),y=new T.Vector3(...b),delta=y.clone().sub(x);const t=new T.Mesh(new T.CylinderGeometry(r,r,delta.length(),8),m);t.position.copy(x.add(y).multiplyScalar(.5));t.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());t.castShadow=true;g.add(t)}
for(const z of [-.68,.68]){let w=partBike(g,'torus',rubber,0,.44,z,.39,.39,.39);w.rotation.y=Math.PI/2;let r=partBike(g,'torus',rim,0,.44,z,.34,.34,.19);r.rotation.y=Math.PI/2;for(let a=0;a<6;a++){let d=a*Math.PI/3;tube([0,.44-Math.sin(d)*.32,z-Math.cos(d)*.32],[0,.44+Math.sin(d)*.32,z+Math.cos(d)*.32],.009,rim)}}
const A=[0,.45,-.68],B=[0,.45,.68],C=[0,.45,-.04],D=[0,.92,-.18],E=[0,.9,.48];
for(const [a,b]of [[A,C],[A,D],[C,D],[C,E],[D,E],[E,B]])tube(a,b,.028,frame);
tube(D,[0,1.08,-.2],.025,rim);partBike(g,'box',seat,0,1.08,-.22,.19,.07,.29);tube(E,[0,1.15,.54],.025,rim);tube([-.25,1.15,.54],[.25,1.15,.54],.025,rim);return g;
}
