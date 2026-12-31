// Sculpt parametris. Y pada profil bergerak dari puncak kepala ke ujung dagu.
// Hidung, kelopak mata, pipi, bibir, dagu dan belakang kepala memiliki kedalaman nyata.
import {Surface,TAU,sample,clamp,smooth,bell,noise,surface,weave} from './surfaces.js';
const scans=[
  {img:'wajah',w:1254,h:1254,cx:627,top:14,chin:1159,half:383,eyes:165,brow:455,eye:540,tip:737,lip:924,ear:1077},
  {img:'wajah-dua',w:1774,h:887,cx:448,top:3,chin:829,half:282,eyes:124,brow:316,eye:371,tip:510,lip:643,ear:784},
  {img:'wajah-dua',w:1774,h:887,cx:1333,top:6,chin:828,half:287,eyes:120,brow:314,eye:383,tip:514,lip:648,ear:1668},
  {img:'bosbambu',w:1536,h:865,cx:250.5,top:24,chin:134,half:35.4,eyes:14.8,brow:70,eye:82,tip:98,lip:111,ear:291}
];
// Fictive scan landmarks expressed in local head coordinates [height fraction, half width, front, back].
const profile=[
  [0,.2,-10,-10.4],[.019,27,25,-49],[.063,46,51,-75],[.14,62,69,-94],
  [.23,72,78,-103],[.31,75,81,-105],[.39,75,83,-104],[.46,73,79,-99],
  [.53,73,81,-92],[.59,72,81,-82],[.66,69,81,-68],[.72,67,82,-49],
  [.78,64,83,-25],[.827,60,80,-5],[.875,53,79,12],[.92,42,83,29],
  [.966,27,81,46],[.991,14,74,56],[1,.3,65,64]
];
const faces=['#e7e1de','#fffafa','#b69c93'];
export function neckSurface(look){
  return surface(faces[look.skin||0],scans[look.face||0].img,.87)
}
export function neckUV(look,a,v){
  if(look.face===3)return [(250+17*Math.sin(a))/1536,1-(146-v*8)/865];
  const sc=scans[look.face||0],q=sc.top+(.13+v*.206)*(sc.chin-sc.top);
  return [(sc.cx+Math.sin(a)*sc.half*.49)/sc.w,1-q/sc.h]
}
const strands=['#cfcbca','#ffa068','#a7ccff'];

function profileAt(f,t){
  const [w,z,b]=sample(profile,t),lower=smooth((t-.47)/.4);
  return [w*(1+(f===1?.079:f===2?.088:0)*lower+(f===2?.029:0)),z,b];
}
function coord(t,a,shape,scan,look){
  const [width,front,back]=shape,c=Math.cos(a),s=Math.sin(a),x0=s*width;
  const central=(front+back)/2,half=(front-back)/2;
  const xabs=Math.abs(x0),e=scan.eyes/scan.half*74;
  const y=(t-.46)*228, py=scan.top+t*(scan.chin-scan.top);
  const mm=228/(scan.chin-scan.top);
  const eyeY=(py-scan.eye)*mm,browY=(py-scan.brow)*mm,noseY=(py-scan.tip)*mm,lipY=(py-scan.lip)*mm;
  const face=smooth(c/.45), jaw=(look.jaw??0)/100,eyes=(look.eyes??0)/100,nose=(look.nose??0)/100,mouth=(look.mouth??0)/100;
  let x=x0*(1+jaw*.145*bell(t-.827,.126));
  let z=central+half*c;
  if(c>0){
    // Flatten the front plane across the cheeks, retain deep temples.
    z+=.49*half*(1-c)*smooth(c/.82)*smooth((t-.15)/.22)*smooth((1-t)/.14);
    const orbit=xabs-e,inner=bell(xabs,15);
    const eyeArea=bell(eyeY,13.5)*bell(orbit,19);
    const eyelid=bell(eyeY,5.65)*bell(orbit,12.4);
    const bridge=bell(xabs,10.5)*bell(noseY+19,25);
    const ala=bell(xabs-13.4,6.8)*bell(noseY-5,6.6);
    const nares=bell(xabs-10,3.3)*bell(noseY-8,2.2);
    const cupid=lipY-.7*Math.cos(xabs*.48);
    const lips=bell(cupid+4.4,3.7)*3.3+bell(lipY-4.6,4.3)*4.5-bell(cupid,1.4)*1.8;
    let depth=4.8*bell(browY-1.1,7.7)*bell(orbit,21)
      -8.5*eyeArea+4.3*eyelid-1.25*bell(eyeY+6.9,1.7)*bell(orbit,14)
      +3.9*bell(eyeY-19,14)*bell(xabs-41,19)
      +2.6*bell(eyeY-24,14)*bell(orbit,20)
      -1.8*bell(noseY-17,19)*bell(xabs-26,4.6)
      +(1+nose*.28)*(15.3*bridge+16*bell(xabs,11.9)*bell(noseY,9.1)+7.6*ala-3.9*nares)
      +2.3*bell(noseY-14,9)*inner-1.3*bell(xabs,3.45)*bell(lipY+12,6)
      +(lips+3.65*bell(lipY,13.5))*bell(xabs,21)
      -2.4*bell(lipY-14,4.5)*bell(xabs,16)
      +3.3*bell(lipY-27,10)*bell(xabs,16);
    z+=depth*face;
    x+=face*(Math.sign(x0)*eyes*4.3*bell(orbit,23)*bell(eyeY+3,24)
      +mouth*x0*.17*bell(x0,33)*bell(lipY,11)
      +nose*x0*.14*bell(x0,21)*bell(noseY,16));
  }
  // Topographic UV independent of the shape morph so landmarks travel with the mesh.
  const widthInScan=sampleWidth(t);
  const sideBlend=smooth((.67-c)/.54);
  const ux=Math.sign(s)*Math.min(Math.abs(s),.92);
  const shift=(1-.092*sideBlend);
  let u=scan.cx+ux*scan.half*widthInScan*shift;
  let v=py;
  if(c<.25){
    const k=smooth((.25-c)/.63);
    const m=smooth((.025-c)/.6);
    const backUV=scan.top+(scan.chin-scan.top)*(.197+.125*t);
    v=py*(1-k)+backUV*k;
    u=(1-m)*u+m*(scan.cx+Math.sin(a)*scan.half*.49);
  }
  if(scan.img==='bosbambu'){
    // Peta depan mengikuti wajah. Ambil warna dahi pada sisi di bawah rambut.
    const turn=smooth((.27-c)/.34);
    const cheek=clamp(1-1.32*Math.max(0,t-.645)-2.28*Math.max(0,t-.89));
    u=scan.cx+s*scan.half*cheek*(1-.54*turn);
    v=py*(1-turn)+(58+2*t)*turn
  }
  const ao=1-.31*bell(t-1,.065)-.08*bell(t-.8,.15)*(1-clamp(c));
  return [x,-y,z,u/scan.w,1-v/scan.h,ao];
}
function sampleWidth(t){
  if(t>.28&&t<.55)return .988;
  if(t>=.55)return Math.min(.988,.99-.29*(t-.55)-.6*Math.max(0,t-.8)-2.3*Math.max(0,t-.90)-4.2*Math.max(0,t-.97));
  return Math.min(.988,Math.sqrt(Math.max(.001,1-((t-.30)/.30)**2))*.98)
}
function earMesh(mesh,side,scan,wide,detail){
  // Helix, concha and lobe. Cap the back with a second ellipsoid shell.
  const a=detail?30:14,b=detail?14:8,origin=wide?76:73;
  mesh.grid(a,b,(u,v)=>{
    const theta=u*TAU,dx=Math.sin(theta)*Math.sin(v*Math.PI),
      dy=-Math.cos(v*Math.PI),dz=Math.cos(theta)*Math.sin(v*Math.PI);
    const rim=bell(Math.hypot(dx,dy)-.78,.13);
    const x=origin+5+10.4*dx+dy*2.9;
    const y=-14+29.5*dy;
    const z=3+dz*(6+rim*6)-dx*5-4*bell(dy,.35)*bell(dx,.46)*Math.max(0,dz);
    const su=scan.cx+side*(scan.half*.97+(scan.ear-scan.cx-scan.half*.97)*(.48+.43*dx+.07*dy));
    const sv=scan.top+(scan.chin-scan.top)*(.56-.122*dy);
    return [side*x,y,z,su/scan.w,1-sv/scan.h,.94-.16*(1-dz)]
  },true,side<0);
}
function hair(head,look,detail){
  const style=look.hair||0;if(style===3)return;
  const f=look.face||0, cap=new Surface(),nw=detail?100:34,nh=detail?30:10;
  const tMax=a=>{
    const c=Math.cos(a);
    let v=.212+.054*Math.pow(Math.sin(a),2)+.20*smooth((.74-c)/.64)+.25*smooth((.05-c)/.75);
    v+=.081*bell(c-.36,.082)-.07*bell(c,.22);
    return v+.0035*Math.sin(30*a)+.0023*Math.cos(105*a)
  };
  function point(a,t,rise){
    const shape=profileAt(f,t);
    const [x,y,z]=coord(t,a,shape,scans[f],look);
    const c=Math.cos(a),s=Math.sin(a),lift=clamp(1-t/.33);
    return [x+rise*s*(1-lift*.78),y+rise*lift,z+rise*c*(1-lift*.4)]
  }
  cap.grid(nw,nh,(u,v)=>{
    const a=(u-.5)*TAU,c=Math.cos(a),t=(1-v)*tMax(a);
    let lift=style===0?4:style===1?14:17;
    const volume=lift*(1-smooth((t-.17)/.24))*(style===1?1-.3*Math.sin(a):1);
    const r=1+(.9+volume)*(1-Math.exp(-v*60))+(style===2?Math.sin(a*24+.6)*Math.sin(t*125)*2.7:0)*smooth(v*18);
    const p=point(a,t,r);
    return [...p,...weave(2,.5-.495*Math.cos(u*TAU*6),v),.65+.27*c*c]
  });
  // Individually curved tufts over the crown, tapered sides and a swept part.
  if(style!==0){
    const curls=style===2, n=detail?(curls?242:152):(curls?64:38);
    for(let k=0;k<n;k++){
      const q=noise(k+5),w=noise(k+63),r=noise(k+286),top=k/n;
      const a0=(top-.5)*TAU+.04*q;
      const start=tMax(a0)*(.60+.4*w);
      const len=curls?.115+.08*q:.21+.06*q;
      const spread=(curls?.143:.155)*(.65+w*.7)*(detail?1:1.5);
      const sweep=curls?(q-.5)*.6:(Math.sin(a0+.43)>.05?.73:-.50)*(.85+.38*q);
      const h=6+6*q+(curls?5:2);
      cap.grid(detail?6:3,detail?9:5,(u,v)=>{
        const dx=(u-.5)*2;
        const a=a0+dx*spread*(.25+.75*Math.sin(v*Math.PI))+sweep*v+(curls?.11*Math.sin(v*6.1):0);
        const t=Math.max(.001,start-(len*v)*(curls?1:1.12));
        const s=Math.sin(v*Math.PI);
        const lift=(.21+(.61+.36*r)*(1-smooth((t-.11)/.24)));
        const h0=(curls?14:11)*lift+(h*s+2)*(1-dx*dx)*(.44+lift*.56)-5.6*dx*dx;
        const height=h0*(.18+.82*smooth(t/.085))*(.35+.65*smooth((Math.cos(a)+1)/1.36))+6*(1-smooth(t/.13));
        const p=point(a,t,height);
        return [...p,...weave(2,.16+.64*q+u*.17,v),(.7+r*.56)*(.6+.4*(1-dx*dx))]
      },false)
    }
  }
  cap.build(head,surface(strands[look.hairTint||0],'bahan',.54,.00037),'Rambut');
}
export function sculpt(head,look,detail){
  const scan=scans[look.face||0],skull=new Surface();
  const nx=detail?148:56,ny=detail?124:50;
  // Concentrate vertices at the front of the face.
  let shape;
  skull.grid(nx,ny,(u,v,i)=>{
    const b=(u-.5)*TAU,a=b-.608*Math.sin(b);
    const t=1-v;
    if(!i)shape=profileAt(look.face||0,t);
    return coord(t,a,shape,scan,look)
  });
  for(const s of [-1,1])earMesh(skull,s,scan,look.face===2,detail);
  skull.build(head,surface(faces[look.skin||0],scan.img,.74),'Wajah');
  hair(head,look,detail);
  if(look.beard)facialHair(head,look,scan,detail)
}

// Bulu tumbuh di atas permukaan wajah yang sama, termasuk perubahan lebar rahang.
function facialHair(head,look,scan,detail){
  const full=look.beard===2,lip=(scan.lip-scan.top)/(scan.chin-scan.top),f=look.face||0;
  const mat=surface(['#e3dad4','#ffc098','#a6bdd6'][look.hairTint||0],'bahan',.87);
  function patch(name,width,band,count,moustache=false){
    const mesh=new Surface();
    function point(u,v,s,extra=0){
      const h=u*2-1,k=Math.abs(h),a=h*width*(moustache?1:1+.07*(1-v));
      const [start,end]=band(k),t=clamp(start+(end-start)*(1-v)+(.004*Math.sin(151*a)+.003*Math.cos(96*a)+.0022*Math.sin(a*288))*(v*2-1),.49,.9985);
      const [x,y,z]=coord(t,a,profileAt(f,t),scan,look);
      const edge=smooth(Math.min(1-k,v,1-v)*10),lift=extra+1+edge*(moustache?2.1:full?3.2:4.6);
      const down=moustache?0:smooth((t-.917)/.082);
      return [x+Math.sin(a)*lift,y-down*(lift+3+1.1*Math.sin(a*58)),z+Math.cos(a)*lift*(1-down*.45),
        ...weave(2,s,v),.72+.24*edge+.13*Math.sin(85*a)]
    }
    mesh.grid(detail?80:32,detail?18:8,(u,v)=>point(u,v,.5-.46*Math.cos(u*TAU*(full&&!moustache?3:1))),false);
    if(detail)for(let i=0;i<count;i++){
      const u0=.01+.98*noise(i+45),v0=noise(i+559),len=.08+.28*noise(i+78);
      const skew=(noise(i+613)-.5)*.037+(moustache?(u0-.5)*.14:0);
      mesh.grid(2,3,(p,q)=>{
        const u=clamp(u0+skew*q+(p-.5)*(1-q*.96)*.024/width);
        return point(u,clamp(v0-len*q),.15+noise(i+45)*.6+p*.05,(1.25+1.4*Math.sin(q*3))*noise(i+100))
      },false,true)
    }
    return mesh.build(head,mat,name)
  }
  patch(full?'Janggut':'Jenggot tengah',full?1.53:.414,k=>full?
    [lip+.105-.252*k**1.75-.026*bell(k,.16),.998-.17*k**1.6]:
    [lip+.109-.043*bell(k,.33)+.023*k*k,.998-.018*k**2],full?520:188);
  if(full)patch('Kumis',.47,k=>[lip-.049+.062*k**2.9+.021*bell(k,.088),lip-.014+.043*k**3],182,true);
}

// Dipakai oleh makePanco. Fungsi ini harus tersedia saat memaketkan permainan.
// Siapkan bobot sekali per aktor. Perubahan pose selalu dihitung dari posisi asli.
export function prepareExpression(head,look){
  const mesh=head.getObjectByName('Wajah'),attr=mesh.geometry.attributes.position,base=attr.array.slice();
  const sc=scans[look.face||0],height=px=>228*(.46-(px-sc.top)/(sc.chin-sc.top));
  const ey=height(sc.eye),by=height(sc.brow),ly=height(sc.lip);
  const ex=74*sc.eyes/sc.half+(look.eyes||0)*.043, weights=[];
  for(let n=0;n<base.length;n+=3){
    const x=Math.abs(base[n])*1000,y=base[n+1]*1000,z=base[n+2]*1000;
    if(z<24||x>68||y>by+26)continue;
    const dx=Math.sign(base[n]),orbit=x-ex,eye=bell(orbit,16)*bell(y-ey,10);
    const brow=bell(y-by,11)*bell(orbit+8,19),cheek=bell(y-ey+22,16)*bell(orbit-6,19);
    const corner=bell(y-ly,12)*bell(x-23,12),chin=smooth((ly+4-y)/12)*bell(x,40);
    const front=smooth((z-24)/31);
    const w=val=>front*.001*val;
    weights.push([n,w(dx*(2.7*corner-2.9*brow)),w(-4.7*brow+2.8*cheek-2*corner),
      w(1.9*brow+2.1*cheek),w(dx*4.9*corner),w(9.4*corner+3.4*cheek+1.6*brow),
      w(eye*(ey-y-.7)),w(chin),w(brow)])
  }
  const beard=head.getObjectByName('Janggut')||head.getObjectByName('Jenggot tengah');
  const moustache=head.getObjectByName('Kumis');
  // Bagian dalam mulut mengikuti kontur bibir, menyempit menuju sudut.
  const lipT=(sc.lip-sc.top)/(sc.chin-sc.top);
  const opening=new Surface().grid(24,6,(u,v)=>{
    const k=2*u-1;
    const [x,,z]=coord(lipT,k*.307,profileAt(look.face||0,lipT),sc,look);
    const d=1-k*k,edge=.42+1.25*d;
    const tooth=v>=.59&&v<=.84&&Math.abs(k)<.805;
    return [x,(v-1)*d*5+.75*k*k,z+edge,u,v,tooth?[.43*d,.345*d,.27*d]:[.062,.018,.023]]
  },false).build(head,surface('#fff4eb'),'Bibir');
  opening.position.y=ly*.001;
  return function express(strain,smile,blink,jaw,worry){
    const squint=clamp(.51*strain+.22*smile+blink,0,.99);
    const a=attr.array;
    for(let k=0;k<weights.length;k++){
      const t=weights[k],n=t[0];
      a[n]=base[n]+strain*t[1]+smile*t[4];
      a[n+1]=base[n+1]+strain*t[2]+smile*t[5]+squint*t[6]-jaw*t[7]+worry*t[8]*5.5;
      a[n+2]=base[n+2]+strain*t[3]+.42*smile*t[3]-jaw*t[7]*.26;
    }
    attr.needsUpdate=true;
    opening.visible=jaw>1.6;
    opening.scale.set(.94+.12*strain,Math.max(.03,(jaw-.6)/5),1);
    opening.position.y=(ly+.36+smile)*.001;
    if(beard){beard.position.y=-jaw*.00085;beard.position.z=-jaw*.00019}
    if(moustache){moustache.scale.x=1+.075*smile;moustache.position.y=.002*smile-.0008*strain}
    mesh.geometry.computeVertexNormals()
  }
}
