// Letak partikel dihitung ulang dari sendi 3D setelah kamera diperbarui.
export function paintDuel(canvas,m,camera,width,height,reduce=false){
  if(!canvas||!camera||!width||!height)return;
  const k=Math.min(1.5,globalThis.devicePixelRatio||1,Math.sqrt(1740000/(width*height)));
  const w=Math.max(1,Math.round(width*k)),h=Math.max(1,Math.round(height*k));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const a=canvas.getContext('2d');if(!a)return;
  a.clearRect(0,0,w,h);
  if(!m?.flashes)return;
  const screen=v=>{const p=v.clone().project(camera);return {x:w*(1+p.x)/2,y:h*(1-p.y)/2}};
  a.save();a.globalCompositeOperation='lighter';a.lineCap='round';
  if(!reduce)for(const ribbon of m.trails){
    if(ribbon.length<2)continue;
    for(let j=1;j<ribbon.length;j++){
      const p=screen(ribbon[j-1].point),v=screen(ribbon[j].point),leg=ribbon[j].kind==='kick';
      const fade=(1-ribbon[j].t/.103)*j/ribbon.length;
      const dx=v.x-p.x,dy=v.y-p.y,len=Math.hypot(dx,dy);
      if(len<.3)continue;
      for(const edge of [0,1,-1]){
        const offset=edge*h*(leg?.017:.009);
        a.strokeStyle=leg?'#ffc073':'#c8eefa';a.globalAlpha=fade*(edge?.14:.28);
        a.lineWidth=Math.max(1,h*(edge?.0025:.011)*fade);
        a.beginPath();a.moveTo(p.x-dy/len*offset,p.y+dx/len*offset);a.lineTo(v.x-dy/len*offset,v.y+dx/len*offset);a.stroke()
      }
    }
  }
  for(const burst of m.flashes){
    const p=screen(burst.point),t=Math.min(1,burst.t/.26),foot=burst.kind==='kick',guard=burst.guarded;
    const dir=screen(burst.point.clone().add(burst.dir)).x>=p.x?1:-1;
    const radius=h*(guard?.064:foot?.112:.082);
    const glow=a.createRadialGradient(p.x,p.y,0,p.x,p.y,radius);
    glow.addColorStop(0,'#fff7d9');glow.addColorStop(.23,guard?'#58dffa91':'#ffa45292');
    glow.addColorStop(1,guard?'#518ab500':'#ff922600');
    a.fillStyle=glow;a.globalAlpha=(reduce?.25:.7)*Math.max(0,1-t*2.4);
    a.fillRect(p.x-radius,p.y-radius,2*radius,2*radius);
    if(reduce)continue;
    const n=guard?8:foot?16:12;
    for(let j=0;j<n;j++){
      const r=(Math.sin(13.77*j+burst.id*67.1)+1)*.5;
      const angle=j*2.39996+burst.id*.587;
      const d=radius*(.15+(1.74-.84*r)*(1-(1-t)**2));
      const vx=Math.cos(angle)+dir*.23,vy=Math.sin(angle)-.19;
      const x=p.x+vx*d,y=p.y+vy*d+.52*radius*t*t;
      const trail=radius*(.13+r*.2)*(1-t);
      a.strokeStyle=guard?'#83e5fa':j%3?'#fff5d8':'#ffa453';
      a.globalAlpha=Math.min(1,(1-t)**1.7*(.49+r));
      a.lineWidth=Math.max(.8,h*(.0014+.0025*r)*(1-t));
      a.beginPath();a.moveTo(x-vx*trail,y-vy*trail);a.lineTo(x,y);a.stroke()
    }
  }
  a.restore()
}
