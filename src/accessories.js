// Topi, beanie dan bingkai kacamata mengikuti tulang kepala saat avatar bergerak.
import {Surface,surface,weave,TAU} from './surfaces.js';
export function accessories(head,look,detail){
  const nx=detail?64:28;
  if(look.hat){
    const cap=new Surface(),rim=new Surface(),style=look.hat;
    const dark=style===1?'#3f5865':'#a44927';
    const cloth=(x,y,z,u,v,a)=>[x,y-Math.max(0,-Math.cos(a))*18*(1-v),z,...weave(style===1?1:3,1-2*Math.abs(u-.5),v),.76+.22*Math.cos(a*6)**2];
    cap.loft([[33,82,102,-11],[38,84,103,-11],[55,83,102,-11],[88,77,90,-10],[105,61,72,-11],[118,40,43,-8],[122,12,15,-8],[123,1,1,-8]],nx,20,cloth);
    rim.loft([[30,82,102,-11],[32,85,105,-11],[36,85,105,-11],[style===1?39:52,85,105,-11],[style===1?42:55,82,101,-11]],nx,9,cloth);
    if(style===1){
      cap.ellipsoid(0,123,-8,8,3,8,10);
      for(const dir of [0,1])rim.grid(nx/2,8,(u,v)=>{
        const x=2*u-1,b=Math.sqrt(1-x*x);
        return [x*(77+3*v),41-14*x*x-11*v+dir*4,20+62*b+v*(20+68*b),...weave(1,u,v),.56+dir*.4]
      },false,dir===1);
      rim.grid(nx/2,2,(u,v)=>{
        const x=2*u-1,b=Math.sqrt(1-x*x);
        return [80*x,30-14*x*x+v*4,40+130*b,...weave(3,u,v),.9]
      },false)
    }
    cap.build(head,surface(dark,'bahan',.88),'Penutup kepala');
    rim.build(head,surface(style===1?'#314351':'#813f2c','bahan',.84),'Tepi topi')
  }
  if(!look.eyewear)return;
  const frame=new Surface(),lens=new Surface();
  const shape=look.eyewear,spread=32+(look.eyes||0)*.016;
  const height=look.face===2?-1:0;
  for(const side of [-1,1]){
    const point=(a,w,h,d)=>{
      const x=Math.sin(a),y=Math.cos(a),p=shape===1?.7:1;
      const x0=spread+w*Math.sign(x)*Math.pow(Math.abs(x),p);
      return [side*x0,height+y*h*(shape===1?1-.085*x:1),99-.0037*x0*x0+d]
    };
    frame.grid(nx,8,(u,v)=>{
      const a=TAU*u,b=TAU*v,d=shape===1?2.15:1.13;
      return point(a,26+d*Math.sin(b),19+d*Math.sin(b),d*Math.cos(b))
    });
    // Profil cangkang dan lensa cembung.
    if(shape===1)lens.grid(nx,8,(u,v)=>{
      const [x,y,z]=point(TAU*u,v*26,v*19,1.25*(1-v*v));
      const s=.39+.74*Math.pow((y+22)/43,3)+.07*Math.cos(x*.082);
      return [x,y,z,u,v,[s*.86,s,s*1.13]]
    },true,side>0);
    frame.grid(10,10,(u,v)=>{
      const a=u*TAU;
      return [side*(56+21*Math.sin(v*1.5)+1.4*Math.cos(a)),5+2.1*Math.sin(a)-5*v*v,88-98*v]
    });
    frame.ellipsoid(side*57,5,87,4.4,3,2.5,10)
  }
  frame.ellipsoid(0,5,99,10,1.78,1.55,14);
  frame.build(head,surface(shape===1?'#211e1c':'#b48a51','',.26),'Bingkai');
  if(shape===1)lens.build(head,surface('#314454','',.23),'Lensa')
}
