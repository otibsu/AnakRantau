// Satu tekstur empat tampak dari lembar karakter milik pembuat game.
// Kaus, celana, jam, kacamata dan sepatu ikut bergerak bersama sendi masing-masing.
import {Surface,sample,TAU,clamp,smooth,bell,surface} from './surfaces.js';
const uv=(x,y)=>[x/1536,1-y/865];
const ink=color=>surface(color,'',.62);
const fabric=()=>surface('#fffefd','bosbambu',.91);

function spectacles(head,detail){
  const frame=new Surface(),pins=new Surface();
  for(const side of [-1,1]){
    frame.grid(8,detail?42:24,(u,v)=>{
      const a=TAU*u,t=TAU*v,s=Math.sin(t),c=Math.cos(t);
      const x=32.3+27*s+2.1*Math.cos(a)*s;
      return [side*x,-17.5+(19.1+2*Math.cos(a))*c+2*s*s,95-.14*x+2*Math.sin(a)]
    },true,side===1);
    frame.grid(8,14,(u,v)=>{
      const s=Math.sin(Math.PI*v),a=u*TAU;
      return [side*(57+18*smooth(v*3)+2*Math.cos(a)), -7+2*s-12*smooth((v-.72)/.28)+3.6*Math.sin(a),86-112*v]
    },true,side<0);
    pins.ellipsoid(side*59,-8,87,2.3,1.3,1.4,8);
  }
  frame.ellipsoid(0,-12.3,95,8,2.1,2,10);
  frame.build(head,ink('#17181b'),'Kacamata hitam');
  pins.build(head,ink('#acafae'),'Engsel')
}

function oversize(u,detail){
  const n=detail?88:44;
  const shirt=new Surface(),rib=new Surface();
  const shape=[[-70,190,132,-4],[-64,193,134,-4],[-39,192,131,-5],[36,184,130,-4],
    [126,181,126,-4],[237,179,125,1],[344,186,129,1],[404,200,134,0],
    [463,211,123,-2],[498,220,105,-3],[530,211,92,-6],[548,176,84,-8],
    [567,112,77,-8],[575,73,66,-8]];
  // Dua panel bertemu di jahitan samping tanpa menginterpolasi foto ke tampak lain.
  for(const front of [true,false])shirt.grid(n/2,detail?74:38,(p,q)=>{
    const a=(p-.5)*Math.PI+(front?0:Math.PI),s=Math.sin(a),c=Math.cos(a);
    const y=-70+645*q,[width,depth,off]=sample(shape,y),x=s*width,z=off+c*depth;
    const fold=(4.2*Math.sin(13*a+y*.005)+3*Math.sin(a*7-y*.008)+3.2*Math.cos(a*18+y*.012))*
      (.35+.65*bell(y-75,218))*(1-.88*bell(y-422,65));
    const dy=3.3*Math.sin(4*a+.3)*(1-q)-25*Math.max(c,0)**2*smooth((y-516)/58);
    const w=75+19*bell(y-427,92)-33*smooth((y-481)/94);
    const xTex=front?255+s*w:1275-s*w;
    const yTex=front?430-278*q+16*smooth((q-.89)/.11):431-282*q;
    return [x+s*fold,y+dy,z+c*fold,...uv(xTex,yTex),1.03-.26*Math.abs(s)**9]
  },false);
  shirt.build(u.spine,fabric(),'Kaus oversize BosBambu');
  rib.grid(n,8,(a,v)=>{
    const c=Math.cos(a*TAU),s=Math.sin(a*TAU),r=73+v*21;
    return [s*r,577-10*v-26*Math.max(c,0)**2,c*r*.94-8,0,0,.66+.38*Math.sin(v*Math.PI)]
  },true,true);
  rib.build(u.spine,ink('#193429'),'Kerah rajut');
  for(const [i,arm] of u.arms.entries()){
    const side=i?1:-1;
    arm.position.x=side*.197;
    const sleeve=new Surface();
    sleeve.loft([[-262,76,81,0,side*13],[-256,79,84,0,side*13],[-240,78,82,0,side*13],
      [-121,78,85,0,side*6],[-49,78,92],[8,72,84],[39,57,61,0,-side*9],[56,38,38,0,-side*16],[64,3,4,0,-side*21]],n/2,detail?32:18,
      (x,y,z,p,v,a)=>{
        const s=Math.sin(a),c=Math.cos(a),d=2.4*Math.sin(8*a+y*.008)+2.1*Math.cos(a*6-y*.018);
        return [x+s*d,y+side*8*s,z+c*d,...uv(249+side*(116-50*v)+11*s,286-94*v),.88+.15*c-.32*bell(y+249,4)]
      });
    sleeve.build(arm,fabric(),'Lengan longgar');
    const fore=u.fore[i];
    fore.scale.set(1.075,1,1.08)
  }
}
function slacks(u,detail){
  const charcoal=ink('#1d1c20'),n=detail?42:22;
  new Surface().loft([[-75,29,44],[-65,133,83,-4],[-30,154,100,-5],[59,149,97],[87,105,74]],n,16)
    .build(u.hips,charcoal,'Pinggang celana');
  for(let i=0;i<2;i++){
    const side=i?1:-1;
    const drape=lower=>(x,y,z,p,v,a)=>{
      const h=(lower?421:0)-y,s=Math.sin(a),c=Math.cos(a);
      const fold=2.9*Math.cos(a*6+y*.011)+2*Math.sin(a*11-y*.023)+
        (6.2*bell(h-715,65)+4.5*bell(h-406,42))*Math.sin(y*.135+2*s+2*c);
      const tex=clamp((h-5)/751);
      return [x+fold*s,y,z+fold*c,...uv(248+side*(48+tex*35)+24*s,456+266*tex),.99-.27*Math.abs(s)**11]
    };
    new Surface().loft([[-480,11,28],[-462,61,70],[-439,78,84],[-412,81,87],[-380,81,88],[-331,81,90],
      [-175,85,102],[-80,87,107],[-10,84,99],[32,70,83],[55,51,61]],n,detail?43:23,drape(false))
      .build(u.legs[i],fabric(),'Celana longgar');
    new Surface().loft([[-338,56,66],[-331,72,74],[-315,86,91],[-295,82,82],[-265,89,95],
      [-235,87,86],[-169,82,89,-5],[-90,81,87,-6],[-29,78,85],[0,80,87],[30,78,75],[58,41,41],[65,3,2]],n,detail?47:25,drape(true))
      .build(u.shins[i],fabric(),'Lipit celana');
  }
}
function sneakers(foot,side,detail){
  const n=detail?36:22;
  const sole=new Surface(),accent=new Surface(),laces=new Surface();
  sole.loft([[-30,51,128,49],[-28,60,136,49],[-14,63,143,49],[-4,65,144,49],[8,62,141,49]],n,8,
    (x,y,z,u,v,a)=>[x,y+Math.max(0,(z-140)*.21),z,u,v,.76+.14*Math.cos(16*a)]);
  sole.ellipsoid(0,-29,49,52,1,125,12);
  sole.build(foot,ink('#111719'),'Sol tebal');
  new Surface().loft([[-3,62,141,49],[13,61,137,48],[28,58,128,43],[43,56,98,18],
    [68,54,77,-2],[83,52,59,-9],[92,42,47,-9]],n,15)
    .build(foot,ink('#222526'),'Sepatu lari');
  accent.loft([[5,63,141,49],[10,64,142,49],[14,62,140,49]],n,4);
  for(const k of [1,-1]){
    accent.grid(18,3,(t,v)=>{
      const z=105-141*t+v*8,y=16+12*t+15*Math.sin(t*6.2)**2+v*6;
      return [k*((61-7*smooth((y-18)/27))*Math.sqrt(Math.max(.18,1-((z-39+20*smooth((y-18)/21))/125)**2))+1.4+.22*side),y,z]
    },false,k<0)
  }
  for(let k=0;k<5;k++)laces.ellipsoid(0,35+6.6*k,121-13*k,32-k,2.8,4,10);
  laces.build(foot,ink('#606769'),'Tali sepatu');
  accent.build(foot,ink('#92a69b'),'List sepatu');
  new Surface().ellipsoid(0,21,-83,44,8,9,14).build(foot,ink('#447754'),'Aksen tumit')
}
function watch(arm){
  const band=new Surface(),caseFrame=new Surface();
  band.loft([[-248,31,36],[-246,33,38],[-223,34,39],[-222,33,38]],24,6);
  band.build(arm,ink('#111316'),'Jam tangan kiri');
  const rect=(m,x,w,h,z,rad)=>{
    m.grid(28,4,(u,v)=>{
      const a=TAU*u,k=n=>Math.sign(n)*Math.abs(n)**.39;
      return [x+rad*v,-235+w*k(Math.cos(a)),z+h*k(Math.sin(a))]
    });
    m.grid(28,2,(u,v)=>{
      const a=TAU*u,k=n=>v*Math.sign(n)*Math.abs(n)**.39;
      return [x+rad,-235+w*k(Math.cos(a)),z+h*k(Math.sin(a))]
    },true,true);
  };
  rect(caseFrame,30,19.4,20,3,8);
  caseFrame.build(arm,ink('#7c837f'),'Bingkai jam');
  const screen=new Surface();rect(screen,38,17.9,18.5,3,1);
  screen.build(arm,surface('#111820','',.21),'Layar jam')
}
export function dressBoss(model,detail){
  const u=model.userData;
  const legacy=new Set(['Badan kaus','Kerah dan jahitan','Lengan kaus','Pinggang denim','Paha','Celana','Sepatu kanvas','Sol dan tali']);
  const unused=[];
  model.traverse(o=>{if(o.isMesh&&legacy.has(o.name))unused.push(o)});
  for(const m of unused){m.removeFromParent();m.geometry.dispose()}
  spectacles(u.head,detail);oversize(u,detail);slacks(u,detail);
  u.feet=u.shins.map(s=>s.getObjectByName('Sepatu'));
  for(let i=0;i<2;i++)sneakers(u.feet[i],i?1:-1,detail);
  watch(u.fore[1]);
  return model
}

// Pelataran berada di tanah lapang. Dua rumpun di tepi ring menyisakan jalur
// terbuka dari jalan menuju penantang. Setiap rumpun dihitung sebagai satu penghalang.
export function courtyard(scene,boss,level,coll,displays){
  const {x,z}=boss;
  const ring=new Surface();
  for(const r of [1720,1795])ring.grid(80,1,(u,v)=>[Math.sin(TAU*u)*(r+v*22),1.9,Math.cos(TAU*u)*(r+v*22)],true,true);
  const border=ring.build(scene,ink('#bfaa76'),'Batas pelataran');
  border.position.set(x,level,z+.79);border.castShadow=false;
  for(const side of [-1,1]){
    const cx=x+side*2.14,cz=z-.66;
    const stalk=new Surface(),leaves=new Surface(),knots=new Surface();
    for(let j=0;j<5;j++){
      const a=j*2.4,h=2210+650*Math.sin(1.5+j*1.25+side*.31);
      const path=y=>[137*Math.sin(a)+Math.sin(a*.76)*y*.103,y,117*Math.cos(a)+.085*y*Math.cos(a+.21)];
      const stem=(y,r)=>{const [x,_,z]=path(y);return [y,r,r,z,x]};
      stalk.loft([stem(0,42),stem(h*.6,32),stem(h,18)],8,4,(x,y,z,u,v)=>[x,y,z,u,v,.63+.25*v+.12*Math.cos(6*u)]);
      for(let t=1;t<=7;t++){
        const y=h*t/7,d=44-22*t/7;
        knots.loft([stem(y-7,d),stem(y,d+3),stem(y+9,d)],8,2);
        if(t<4)continue;
        for(let k=0;k<5;k++){
          const q=a+k*2.33+t,wide=22+17*Math.cos(q),len=298+131*Math.cos(q*3);
          const [bx,by,bz]=path(y);
          leaves.grid(2,5,(u,v)=>{
            const taper=wide*(2*u-1)*Math.sin(Math.PI*v);
            return [bx+v*len*Math.cos(q)-Math.sin(q)*taper,by+122*Math.sin(3.6*v)-v*71-9*Math.abs(u-.5),bz+v*len*Math.sin(q)+Math.cos(q)*taper,u,v,.61+.42*v]
          },false)
        }
      }
    }
    const root=stalk.build(scene,ink('#547546'),'Rumpun bambu');
    root.position.set(cx,level,cz);
    leaves.build(root,ink('#668d4c'),'Daun bambu');
    knots.build(root,ink('#a4a96d'),'Ruas bambu');
    coll.push({x:cx,z:cz,w:.244,d:.22,low:true,bamboo:true});
    displays.push({model:root,x:cx,z:cz,r:.46})
  }
}
