// Permukaan lingkungan tersusun dalam kelompok per bahan untuk membatasi draw call.
import * as T from '../vendor/three.module.min.js';
import {texture} from './surfaces.js';
const tau=2*Math.PI;
class Batch{
  constructor(){this.pos=[];this.uv=[];this.col=[];this.tris=[]}
  point(p,u,v,tint){
    const [x,y,z]=p;
    this.pos.push(x,y,z);this.uv.push(u,v);
    if(typeof tint==='number')this.col.push(tint,tint,tint);
    else this.col.push(...tint)
  }
  quad(a,b,c,d,id=-1,tint=1,top=tint){
    const start=this.pos.length/3;
    const x=(id&1)*.5+.007,y=id<2?.507:.007;
    this.point(a,x,y,tint);this.point(b,x+.486,y,tint);
    this.point(c,x+.486,y+.486,top);this.point(d,x,y+.486,top);
    this.tris.push(start,start+1,start+2,start,start+2,start+3)
  }
  mesh(scene,name,key,opts={}){
    const g=new T.BufferGeometry();
    for(const [name,data,count] of [['position',this.pos,3],['color',this.col,3],['uv',this.uv,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,count));
    g.setIndex(this.tris);g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({map:key?texture(key):null,vertexColors:true,side:T.DoubleSide,roughness:.88,...opts});
    const model=new T.Mesh(g,m);model.name=name;model.receiveShadow=true;model.castShadow=true;scene.add(model);
    return model
  }
}
function skyDome(scene){
  const g=new T.CylinderGeometry(100,100,90,96,1,true,-.35);
  // Dari dalam silinder, UV bergerak berlawanan arah.
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  const sky=new T.Mesh(g,new T.MeshBasicMaterial({map:texture('langit'),side:T.DoubleSide,fog:false,toneMapped:false,depthWrite:false}));
  sky.name='Langit senja';sky.renderOrder=-999;sky.position.y=33;
  sky.userData.sky=true;scene.add(sky);return sky
}
function tile(sheet,x,z,w,d,y,id,n,m,tint=1){
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const a=x+(i/n-.5)*w,b=z+(.5-j/m)*d,c=a+w/n,e=b-d/m;
    sheet.quad([a,y,b],[c,y,b],[c,y,e],[a,y,e],id,tint)
  }
}
export function district(scene){
  const floor=new Batch(),walls=new Batch(),roofs=new Batch(),leaves=new Batch(),metal=new Batch();
  const sky=skyDome(scene);
  const turf=new Batch();
  tile(turf,0,0,108,108,-.025,2,27,27,[.46,.49,.56]);
  turf.mesh(scene,'Pekarangan','tanah').castShadow=false;
  const paved=new Batch();
  for(let i=-1;i<2;i++){
    const a=33*i;
    tile(floor,a,0,6.4,87,.039,0,2,26,[.87,.90,.96]);
    tile(floor,0,a,87,6.4,.042,0,26,2,[.87,.90,.96]);
    for(const s of [-1,1])for(const t of [-16.5,16.5]){
      tile(paved,a+s*3.71,t,.98,25.1,.148,1,1,14,.85);
      tile(paved,t,a+s*3.71,25.1,.98,.148,1,14,1,.86)
    }
  }
  for(const [x,z,w,d] of [[16,8.4,23.6,8.4],[-16.4,16.5,24.3,24.3],[-17,-17,25.5,25.5],[16,-17,23.5,25.5],[17,22,25.5,15]]){
    tile(paved,x,z,w,d,.005,1,Math.ceil(w/2.2),Math.ceil(d/2.2),.81)
  }
  floor.mesh(scene,'Jalan basah','tanah',{roughness:.4,bumpMap:texture('tanah'),bumpScale:.024}).castShadow=false;
  paved.mesh(scene,'Batu paving','tanah',{bumpMap:texture('tanah'),bumpScale:.015}).castShadow=false;
  function facade(x,z,w,d,h,kind){
    const left=x-w/2,right=x+w/2,near=z+d/2,far=z-d/2;
    const big=kind==='factory',shop=kind==='shop'||(!big&&x<0&&z===18);
    // Tapak pintu dan jendela, tepi plester, serta pintu gulung bengkel.
    const shell=[.77,.77,.70];
    for(const sign of [-1,1]){
      const depth=z+sign*(d/2+.011),west=x-sign*w/2,east=x+sign*w/2;
      const count=big?2:w>7.5?2:1;
      for(let j=0;j<count;j++){
        const a=west+(east-west)*j/count,b=a+(east-west)/count;
        const index=big?3:(shop||j===1)?1:0;
        walls.quad([a,.025,depth],[b,.025,depth],[b,h,depth],[a,h,depth],index,.94,.81);
      }
      const xx=x+sign*(w/2+.011),f=z+sign*d/2,t=z-sign*d/2;
      const ix=(x===7&&z===15||x===-12&&z===10||x===14&&z===-9||x===21&&z===8)?1:big?3:2;
      walls.quad([xx,0,f],[xx,0,t],[xx,h,t],[xx,h,f],ix,ix===2?shell:.75,.82)
    }
    if(!big){
      const rise=Math.min(1.66,d*.24);
      for(const s of [-1,1]){
        const f=z+s*(d*.5+.42);
        const cols=Math.round(w/2.6);
        for(let i=0;i<cols;i++){
          const a=x+s*(i/cols-.5)*(w+.94),b=a+s*(w+.94)/cols;
          roofs.quad([a,h+.065,f],[b,h+.065,f],[b,h+rise,z],[a,h+rise,z],3,.72,.91)
        }
        const xx=x+s*(w/2+.025);
        walls.quad([xx,h,near],[xx,h,far],[xx,h+rise,z],[xx,h+rise,z],2,.54,.73)
      }
    }
    // Bingkai ambang dan tiang cor
    for(const xx of [left,right])for(const zz of [near,far]){
      const a=xx-.072,b=xx+.072,c=zz-.07,f=zz+.07;
      metal.quad([a,0,c],[b,0,c],[b,h,c],[a,h,c],-1,.19,.42);
      metal.quad([xx,0,c],[xx,0,f],[xx,h,f],[xx,h,c],-1,.19,.42)
    }
  }
  function palm(x,z,size){
    const top=(4.6+.88*Math.sin(x+z))*size,dx=.43*Math.cos(x),dz=.32*Math.sin(z);
    for(let i=0;i<11;i++){
      const a=i*tau/11,b=(i+1)*tau/11;
      const [xa,za,xb,zb]=[Math.sin(a),Math.cos(a),Math.sin(b),Math.cos(b)];
      for(let j=0;j<12;j++){
        const p=j/12,q=(j+1)/12;
        const at=(v,tx,tz)=>[x+dx*v+tx*(.156-.074*v),top*v,z+dz*v+tz*(.156-.074*v)];
        metal.quad(at(p,xa,za),at(p,xb,zb),at(q,xb,zb),at(q,xa,za),-1,[.101,.067,.045],[.215,.164,.11])
      }
    }
    const X=x+dx,Z=z+dz;
    for(let i=0;i<14;i++){
      const a=i*2.399+x,b=Math.cos(a),c=Math.sin(a),s=(1+.22*Math.sin(6.8*i))*size;
      const t=i/14,L=2.18*s*(1-t*.55);
      function point(u,w){
        const l=L*u,y=top+s*((1.18+2.85*t)*u-(1.94-.12*t)*u*u)-Math.abs(w)*.72;
        return [X+l*b-w*c,y,Z+l*c+w*b]
      }
      const color=[.048+.04*t,.12+.11*t,.041+.03*t];
      for(let j=0;j<10;j++){
        const u=j/10,v=(j+1)/10,w=.035+s*.355*Math.pow(Math.sin((u+.05)*Math.PI),.8);
        for(const side of [-1,1]){
          const width=w*side*(.88+.19*Math.cos(7*i+j*21));
          leaves.quad(point(u,0),point(u+.082,width),point(v+.035,width*.79),point(v,0),-1,color,[.088+.046*t,.169+.12*t,.061])
        }
      }
    }
  }
  function street(){
    // Jaringan kabel yang melengkung di atas trotoar.
    for(const z of [-3.67,3.67])for(let j=0;j<3;j++){
      const left=-42+28*j;
      for(let k=0;k<3;k++){
        const at=(t,off)=>[left+28*t,5.06+k*.22-2.65*t*(1-t)+off,z+.1*k];
        for(let i=0;i<16;i++){
          const u=i/16,v=(i+1)/16;
          metal.quad(at(u,0),at(v,0),at(v,.027),at(u,.027),-1,.021)
        }
      }
    }
    // Umbul merah putih di area permukiman dan gelanggang.
    for(const [x,z] of [[4.72,11.7],[-8,13.3],[20,18.4],[-28,5.2],[6,-25.3]]){
      metal.quad([x-.02,0,z],[x+.02,0,z],[x+.02,4.1,z],[x-.02,4.1,z],-1,.56);
      for(let i=0;i<11;i++){
        const point=(v,h)=>[x-v*1.42,4-h*.46-.23*v+.06*Math.sin(v*9),z+Math.sin(v*12)*.12];
        const a=i/11,b=(i+1)/11;
        for(let h=0;h<2;h++)metal.quad(point(a,h),point(b,h),point(b,h+1),point(a,h+1),-1,h?.98:[.8,.018,.013])
      }
    }
    walls.mesh(scene,'Fasad warung dan rumah','kampung');
    roofs.mesh(scene,'Atap genteng','tanah',{bumpMap:texture('tanah'),bumpScale:.08});
    leaves.mesh(scene,'Daun kelapa',null);
    metal.mesh(scene,'Tiang, kabel dan bendera',null)
  }
  return {sky,facade,palm,street}
}
