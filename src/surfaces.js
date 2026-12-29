// Satuan geometri lokal adalah milimeter, satuan scene adalah meter.
import * as T from '../vendor/three.module.min.js';
export const TAU=Math.PI*2, clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
export const bell=(x,s)=>Math.exp(-x*x/(s*s));
export function smooth(x){x=clamp(x);return x*x*(3-2*x)}
export function noise(i){const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)}
export function sample(rows,t){
  const last=rows.length-1;
  if(t<=rows[0][0])return rows[0].slice(1);
  if(t>=rows[last][0])return rows[last].slice(1);
  let n=1;while(t>rows[n][0])n++;
  const a=rows[n-1],b=rows[n],p=rows[Math.max(0,n-2)],q=rows[Math.min(last,n+1)];
  const h=b[0]-a[0],k=(t-a[0])/h;
  return a.slice(1).map((v,i)=>{
    const j=i+1, d1=h*(b[j]-p[j])/(b[0]-p[0]), d2=h*(q[j]-v)/(q[0]-a[0]);
    return v+(b[j]-v)*k*k*(3-2*k)+d1*k*(1-k)*(1-k)-d2*k*k*(1-k)
  });
}
const fabrics=new Map(),surfaces=new Map(),pending=[];
export function texture(name){
  if(typeof Image==='undefined')return null;
  if(!fabrics.has(name)){
    const map=new T.Texture();
    const img=new Image();img.decoding='async';
    const ready=new Promise(resolve=>{
      img.onload=()=>{map.image=img;map.needsUpdate=true;resolve(true)};
      img.onerror=()=>{map.userData.failed=true;resolve(false)};
    });
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    img.src=new URL('../assets/rantau/'+name+'.webp',import.meta.url).href;
    pending.push(ready);fabrics.set(name,map)
  }
  return fabrics.get(name)
}
export function readyMaps(){return Promise.all(pending)}
export function surface(color,source='',roughness=.84,bump=0){
  const key=[color,source,roughness,bump].join('|');
  if(!surfaces.has(key)){
    const map=source?texture(source):null;
    const m=new T.MeshStandardMaterial({color,map,vertexColors:true,roughness,side:T.DoubleSide,
      bumpMap:bump?map:null,bumpScale:bump});
    m.userData.shared=true;
    surfaces.set(key,m);
  }
  return surfaces.get(key);
}
export function joint(parent,name,x,y,z){
  const bone=new T.Bone();bone.name=name;bone.position.set(x*.001,y*.001,z*.001);parent.add(bone);return bone;
}
// Satu batch untuk beberapa permukaan dengan bahan yang sama.
export class Surface{
  constructor(){this.p=[];this.uv=[];this.c=[];this.i=[];this.joins=[]}
  grid(nx,ny,fn,stitch=true,reverse=false){
    const first=this.p.length/3;
    for(let j=0;j<=ny;j++){
      for(let i=0;i<=nx;i++){
        const u=i/nx,v=j/ny,[x,y,z,s=u,t=v,ao=1]=fn(u,v,i,j);
        this.p.push(x*.001,y*.001,z*.001);this.uv.push(s,t);
        if(Array.isArray(ao))this.c.push(...ao);else this.c.push(ao,ao,ao);
        if(j&&i){
          const d=this.p.length/3-1,c=d-1,b=d-nx-1,a=b-1;
          if(reverse)this.i.push(a,c,b,b,c,d);else this.i.push(a,b,c,b,d,c);
        }
      }
      if(stitch)this.joins.push([first+j*(nx+1),first+j*(nx+1)+nx])
    }
    return this
  }
  // Anatomic cross-sections [y, radius X, radius Z, center Z, center X].
  loft(rows,nx=24,ny=rows.length*2,change=null){
    rows=rows.map(([y,w,d,cz=0,cx=0])=>[y,w,d,cz,cx]);
    const low=rows[0][0],h=rows.at(-1)[0]-low;
    let row;
    return this.grid(nx,ny,(u,v,i)=>{
      const y=low+h*v;if(!i)row=sample(rows,y);
      const [w,d,cz=0,cx=0]=row,a=(u-.5)*TAU;
      const x=cx+w*Math.sin(a),z=cz+d*Math.cos(a);
      return change?change(x,y,z,u,v,a,w,d):[x,y,z,u,v]
    })
  }
  ellipsoid(x,y,z,w,h,d,segments=12,ao=1){
    return this.grid(segments,Math.max(5,segments/2|0),(u,v)=>{
      const a=TAU*u,b=(v-.5)*Math.PI;
      return [x+w*Math.sin(a)*Math.cos(b),y+h*Math.sin(b),z+d*Math.cos(a)*Math.cos(b),u,v,ao]
    })
  }
  build(parent,mat,name){
    const g=new T.BufferGeometry();
    for(const [key,data,n] of [['position',this.p,3],['uv',this.uv,2],['color',this.c,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
    g.setIndex(this.i);g.computeVertexNormals();
    const normals=g.attributes.normal;
    const a=new T.Vector3(),b=new T.Vector3();
    for(const [i,j] of this.joins){
      a.fromBufferAttribute(normals,i).add(b.fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,a.x,a.y,a.z);normals.setXYZ(j,a.x,a.y,a.z)
    }
    const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=false;m.name=name;parent.add(m);return m
  }
}
export function releaseRig(root){
  if(!root)return;
  root.traverse(o=>{if(o.isMesh&&!o.geometry.userData.shared)o.geometry.dispose()});
  root.removeFromParent()
}
// Batas seperempat atlas menyisakan margin agar tekstur tidak bocor ke serat sebelah.
export function weave(tile,u,v){
  return [(.012+.976*clamp(u)+(tile%2))*.5,(.012+.976*clamp(v)+(tile<2?1:0))*.5];
}
