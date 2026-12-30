// Satu daftar menjadi sumber untuk posisi visual, arah lampu, insulator dan tabrakan.
import {ground} from './streets.js';
export const pinOffsets=[-.35,0,.35];
export function roadside(){
  const rows=[],flags=[];
  for(const side of [-1,1]){
    for(const horizontal of [true,false]){
      const line=[];
      for(const d of [-26,-16,-6,6,16,26]){
        const x=horizontal?d:side*36.71,z=horizontal?side*3.71:d;
        const dx=horizontal?0:-side,dz=horizontal?-side:0;
        const y=ground(x,z)-.01;
        const pins=pinOffsets.map(off=>[x+off*Math.abs(dx),y+5.61,z+off*Math.abs(dz)]);
        line.push({x,z,y,dx,dz,pins})
      }
      rows.push(line)
    }
  }
  for(const [x,z] of [[10.96,11.28],[-7.3,12.26],[20,18.38],[-27.54,5.57],[6,-25.32]]){
    flags.push({x,z,y:ground(x,z)-.011})
  }
  return {rows,flags}
}
export function wirePoint(a,b,t){
  const span=Math.hypot(a[0]-b[0],a[2]-b[2]);
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.013*span*span*t*(1-t),a[2]+(b[2]-a[2])*t]
}
export function postBounds(x,z,radius,kind){
  return {x,z,w:radius,d:radius,low:true,post:kind}
}
