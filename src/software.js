// Renderer CPU untuk browser tanpa WebGL2. Geometri, tulang, UV dan kamera milik Three.js
// tetap sama. Kedalaman per piksel dan interpolasi UV dikoreksi secara perspektif.
import * as T from '../vendor/three.module.min.js';
const maps=new WeakMap(),white={data:new Uint8Array([255,255,255,255]),width:1,height:1};
function pixels(map){
  if(!map?.image?.width)return white;
  if(maps.has(map))return maps.get(map);
  const img=map.image;
  if(img.data&&img.data.length===img.width*img.height*4){maps.set(map,img);return img}
  const canvas=document.createElement('canvas');
  const w=canvas.width=img.width,h=canvas.height=img.height,c=canvas.getContext('2d',{willReadFrequently:true});
  c.drawImage(img,0,0);
  const tex=c.getImageData(0,0,w,h);maps.set(map,tex);return tex
}
// Mipmap untuk mengurangi kelip tekstur pada permukaan yang jauh.
const mipCache=new WeakMap();
function levels(img){
  if(mipCache.has(img))return mipCache.get(img);
  const mip=[img];
  while(img.width>=48&&img.height>=48&&mip.length<6){
    const src=img.data,W=img.width,w=W>>1,h=img.height>>1;
    const data=new Uint8ClampedArray(4*w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=(2*y*W+2*x)*4,j=(y*w+x)*4,k=i+4*W;
      for(let c=0;c<3;c++)data[j+c]=(src[i+c]+src[i+c+4]+src[k+c]+src[k+c+4])>>2;
      data[j+3]=255
    }
    img={data,width:w,height:h};mip.push(img)
  }
  mipCache.set(mip[0],mip);return mip
}
const sat=t=>Math.max(0,Math.min(1,t));
const temp=new T.Vector3(),normalMatrix=new T.Matrix3(),tmp=new T.Matrix4();
const channels=8;
function clipTri(r,V,A,B,C){
  const output=r.clipV;
  let n=0,a=C;
  for(const b of [A,B,C]){
    const za=V[a+2],zb=V[b+2],ia=za>=.085,ib=zb>=.085;
    if(ia!==ib){
      const t=(.085-za)/(zb-za);
      for(let k=0;k<channels;k++)output[n++]=V[a+k]+(V[b+k]-V[a+k])*t;
    }
    if(ib)for(let k=0;k<channels;k++)output[n++]=V[b+k];
    a=b
  }
  for(let i=0;i<n;i+=channels)project(output,i,r.width,r.height);
  if(n>=24)triangle(r,output,0,8,16);
  if(n===32)triangle(r,output,0,16,24)
}
function project(v,i,w,h){
  const iz=1/v[i+2];
  v[i]=(1+v[i]*iz)*w*.5;v[i+1]=(1-v[i+1]*iz)*h*.5;v[i+2]=iz;
  v[i+3]*=iz;v[i+4]*=iz
}
function triangle(r,v,A,B,C){
  const ax=v[A],ay=v[A+1],bx=v[B],by=v[B+1],cx=v[C],cy=v[C+1];
  const w=r.width,h=r.height;
  const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(w-1,Math.max(ax,bx,cx)|0);
  const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(h-1,Math.max(ay,by,cy)|0);
  if(left>right||top>bottom)return;
  const x1=bx-ax,y1=by-ay,x2=cx-ax,y2=cy-ay,det=x1*y2-y1*x2;
  if(Math.abs(det)<.0001)return;
  const ix=y2/det,iy=-x2/det,jx=-y1/det,jy=x1/det;
  const aZ=v[A+2],dZ=v[B+2]-aZ,eZ=v[C+2]-aZ;
  const aU=v[A+3],dU=v[B+3]-aU,eU=v[C+3]-aU;
  const aV=v[A+4],dV=v[B+4]-aV,eV=v[C+4]-aV;
  const aR=v[A+5],dR=v[B+5]-aR,eR=v[C+5]-aR;
  const aG=v[A+6],dG=v[B+6]-aG,eG=v[C+6]-aG;
  const aB=v[A+7],dB=v[B+7]-aB,eB=v[C+7]-aB;
  let tex=r.tex;
  if(r.mips.length>1){
    const inv=3/(3*aZ+dZ+eZ),u=(3*aU+dU+eU)*inv/3,v=(3*aV+dV+eV)*inv/3;
    const ux=dU-u*dZ,uy=eU-u*eZ,vx=dV-v*dZ,vy=eV-v*eZ;
    const scale=Math.sqrt(Math.abs((ux*vy-uy*vx)/det)*tex.width*tex.height)*inv;
    const index=Math.min(r.mips.length-1,Math.max(0,Math.round(Math.log2(Math.max(1,scale*(r.studio?.70:.88))))));
    tex=r.mips[index]
  }
  const data=tex.data,tw=tex.width-1,th=tex.height-1,pixels=r.out.data,z=r.depth;
  const haze=!r.studio&&!r.isSky;
  for(let y=top;y<=bottom;y++){
    let i=(left-ax)*ix+(y-ay)*iy,j=(left-ax)*jx+(y-ay)*jy;
    let a=y*w+left;
    for(let x=left;x<=right;x++,i+=ix,j+=jx,a++){
      if(i<-.00003||j<-.00003||i+j>1.00003)continue;
      const iz=aZ+i*dZ+j*eZ;
      if(iz<z[a])continue;
      if(r.shadow){
        const k=sat(aR+i*dR+j*eR);
        const o=4*a;pixels[o]*=k;pixels[o+1]*=k;pixels[o+2]*=k;continue
      }
      let idx=0;
      if(tw>0){
        const u=(sat((aU+i*dU+j*eU)/iz)*tw+.5)|0, t=(sat(1-(aV+i*dV+j*eV)/iz)*th+.5)|0;
        idx=4*(t*(tw+1)+u)
      }
      if(data[idx+3]<120)continue;
      z[a]=iz;
      const o=4*a;
      pixels[o]=data[idx]*(aR+i*dR+j*eR);
      pixels[o+1]=data[idx+1]*(aG+i*dG+j*eG);
      pixels[o+2]=data[idx+2]*(aB+i*dB+j*eB);
      if(haze){
        const fog=.00045/(iz*iz+.00058);
        pixels[o]+=(224-pixels[o])*fog;
        pixels[o+1]+=(174-pixels[o+1])*fog;
        pixels[o+2]+=(132-pixels[o+2])*fog
      }
      pixels[o+3]=255
    }
  }
}
export class SoftwareRenderer{
  constructor(canvas){
    this.isSoftware=true;this.domElement=canvas;this.shadowMap={enabled:false};
    this.ctx=canvas.getContext('2d',{alpha:true});this.clipV=new Float32Array(32);
    this.pool=new Float32Array(2048);this.projected=new Float32Array(2048);
    this.frustum=new T.Frustum();this.pv=new T.Matrix4();this.last=-1;this.studio=false
  }
  setPixelRatio(){}
  setSize(w,h){
    this.raw=[w,h];this.size(this.studio)
  }
  size(studio){
    this.studio=studio;
    const [W,H]=this.raw,s=Math.min(1,Math.sqrt((studio?1024000:276480)/(W*H)));
    const w=Math.ceil(W*s),h=Math.ceil(H*s);
    if(w===this.width&&h===this.height)return;
    this.width=this.domElement.width=w;this.height=this.domElement.height=h;
    this.out=this.ctx.createImageData(w,h);this.words=new Uint32Array(this.out.data.buffer);
    this.depth=new Float32Array(w*h);this.last=-1
  }
  render(scene,camera){
    const studio=!!scene.userData.studio;
    if(studio!==this.studio)this.size(studio);
    const t=performance.now();
    if(t-this.last<(studio?60:38)&&this.last>0)return;
    this.last=t;
    camera.updateMatrixWorld();scene.updateMatrixWorld();
    this.pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.pv);
    const bg=scene.background?.getHex?.()??0;
    this.words.fill(studio?0:(0xff000000|((bg>>16)&255)|(bg&65280)|((bg&255)<<16)));this.depth.fill(0);
    const sprites=[];
    const shadows=[];
    scene.traverseVisible(mesh=>{
      if(mesh.userData.shadow===true){shadows.push(mesh);return}
      if(mesh.isSprite){sprites.push(mesh);return}
      if(!mesh.isMesh||!this.frustum.intersectsObject(mesh))return;
      if(!studio&&mesh.material.userData.shared&&mesh.getWorldPosition(temp).distanceToSquared(camera.position)>31*31)return;
      this.draw(mesh,camera,scene.userData.lightMode)
    });
    for(const mesh of shadows)this.draw(mesh,camera);
    this.ctx.putImageData(this.out,0,0);
    for(const sp of sprites){
      const pos=sp.getWorldPosition(temp).project(camera);
      if(pos.z<=0||pos.z>=1||Math.abs(pos.x)>1.5||Math.abs(pos.y)>1.5)continue;
      const d=sp.position.distanceTo(camera.position);
      if(d>37)continue;
      const x=(pos.x+1)*this.width/2,y=(1-pos.y)*this.height/2;
      const w=Math.min(this.width*.29,sp.scale.x*camera.projectionMatrix.elements[0]*this.width*.5/d);
      if(sp.material.map?.image&&this.depth[(y|0)*this.width+(x|0)]<1.2/d)this.ctx.drawImage(sp.material.map.image,x-w/2,y-w*.125,w,w*.25)
    }
  }
  draw(mesh,camera,mode){
    const g=mesh.geometry,attrs=g.attributes,pa=attrs.position,uv=attrs.uv?.array,na=attrs.normal?.array,co=attrs.color?.array,n=pa.count;
    const p=pa.array;
    if(this.pool.length<8*n){this.pool=new Float32Array(8*n);this.projected=new Float32Array(8*n)}
    const V=this.pool,P=this.projected;
    const mat=mesh.material,col=mat.color;
    const srgb=new T.Color().copy(col).convertLinearToSRGB();
    this.tex=pixels(mat.map);this.mips=mat.alphaTest>0?[this.tex]:levels(this.tex);
    this.shadow=!!mesh.userData.shadow;this.isSky=!!mesh.userData.sky;
    const m=tmp.multiplyMatrices(this.pv,mesh.matrixWorld).elements;
    const nm=normalMatrix.getNormalMatrix(mesh.matrixWorld).elements;
    const warm=mode===0,blue=mode===2;
    let clip=false;
    for(let i=0,a=0;i<n;i++,a+=8){
      const j=i*3,x=p[j],y=p[j+1],z=p[j+2];
      V[a]=x*m[0]+y*m[4]+z*m[8]+m[12];V[a+1]=x*m[1]+y*m[5]+z*m[9]+m[13];
      V[a+2]=x*m[3]+y*m[7]+z*m[11]+m[15];if(V[a+2]<.085)clip=true;
      V[a+3]=uv?.[i*2]||0;V[a+4]=uv?.[i*2+1]||0;
      let r=1,gr=1,b=1;
      if(na&&!mat.isMeshBasicMaterial){
        const nx=na[j],ny=na[j+1],nz=na[j+2];
        let X=nx*nm[0]+ny*nm[3]+nz*nm[6],Y=nx*nm[1]+ny*nm[4]+nz*nm[7],Z=nx*nm[2]+ny*nm[5]+nz*nm[8];
        const il=1/Math.sqrt(X*X+Y*Y+Z*Z+1e-10);X*=il;Y*=il;Z*=il;
        if(this.studio){
          const key=Math.max(0,-.64*X+.43*Y+.63*Z);
          const fill=Math.max(0,.75*X+.28*Y+.57*Z);
          const rim=Math.max(0,.84*X+.35*Y-.41*Z)**3;
          const wall=Math.max(0,-.85*X+.23*Y-.42*Z)**3;
          const l=.53+.51*key+.17*fill+.048*Y+.12*wall;
          r=l*(blue?.90:1.04)+rim*(warm?.93:.57);
          gr=l+rim*(warm?.49:.68);
          b=l*(warm?.93:1.05)+rim*(warm?.2:.86)+.10*fill;
        }else{
          const l=.61+.095*Y+.60*Math.max(0,-.82*X+.51*Y-.31*Z);
          r=l*1.11;gr=l*1.015;b=l*.92+.081
        }
      }
      const ao=co?Math.sqrt(Math.max(.005,co[j])):1;
      if(co&&!this.studio){V[a+5]=srgb.r*r*ao;V[a+6]=srgb.g*gr*Math.sqrt(co[j+1]);V[a+7]=srgb.b*b*Math.sqrt(co[j+2]);continue}
      V[a+5]=srgb.r*r*ao;V[a+6]=srgb.g*gr*ao;V[a+7]=srgb.b*b*ao;
    }
    P.set(V.subarray(0,n*8));for(let i=0;i<n*8;i+=8)if(P[i+2]>=.085)project(P,i,this.width,this.height);
    const index=g.index?.array, count=index?.length??n;
    for(let i=0;i<count;i+=3){
      const a=(index?index[i]:i)*8,b=(index?index[i+1]:i+1)*8,c=(index?index[i+2]:i+2)*8;
      if(clip&&(V[a+2]<.085||V[b+2]<.085||V[c+2]<.085)){
        if(V[a+2]>=.085||V[b+2]>=.085||V[c+2]>=.085)clipTri(this,V,a,b,c)
      }else triangle(this,P,a,b,c)
    }
  }
}
