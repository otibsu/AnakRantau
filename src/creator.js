import {titleButtons} from './gamepad.js';
import {moveInfo} from './duel.js';
import {poseFighter,resetFighter} from './fight-pose.js';
import {soundArena,unlockArena} from './ringside.js';
import {horizontal} from './display.js';
import * as T from '../vendor/three.module.min.js';
import {initialProfile,normalize,level,COLORS,COSTUMES} from './data.js';
import {makeCharacter,animateCharacter,releaseRig} from './character.js';
import {texture,readyMaps} from './surfaces.js';
import {studioLight} from './world.js';
import {el,text,hide,button,para} from './ui.js';

const fields=['face','beard','skin','hair','hairTint','hat','eyewear','print','jaw','eyes','nose','mouth','body','cut','shirt','denim','shoes','style'];
const copy=p=>Object.fromEntries(fields.map(k=>[k,p[k]]));
const elem=(tag,cls,txt)=>{
  const e=document.createElement(tag);e.className=cls;
  if(txt!==undefined)e.textContent=txt;return e
};
const active=(button,on)=>button.setAttribute('aria-pressed',String(on));
const lamps=['Senja','Netral','Malam'];
const r=n=>Math.floor(Math.random()*n);
const morphLabels={jaw:'Lebar rahang',eyes:'Jarak mata',nose:'Bentuk hidung',mouth:'Lebar bibir'};

export class Creator{
  constructor(game){
    this.game=game;
    this.camera=new T.PerspectiveCamera(23,1,.02,24);
    this.stage=el('studioStage');
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.bind();this.home();
    for(const name of ['wajah','wajah-dua','bahan','flanel','kawung','bosbambu'])texture(name);
    readyMaps().then(done=>{
      this.loaded=true;this.dirty=true;
      if(!done.every(Boolean))game.ui.toast('Ada tekstur yang gagal dimuat. Periksa berkas aset game.')
    });
    this.observer=new ResizeObserver(()=>{if(game.mode==='creator')this.resize()});
    this.observer.observe(this.stage)
  }
  home(){
    const p=this.game.profile;
    hide('continueBtn',!p);el('start').classList.toggle('returning',!!p);
    text('lastPlayer',p?'Lv. '+level(p)+'  ·  '+p.name:'');
    el('startBtn').classList.toggle('quiet',!!p);
    text('newLabel',p?'Karakter baru':'Mulai perjalanan');
    active(el('coverAudio'),this.game.sound)
  }
  bind(){
    const g=this.game;
    el('padStatus').onclick=()=>g.ui.padGuide();
    el('guide').onclick=()=>g.ui.modal('Cara bermain',[
      para('Buka Menu → Kampung Bambu untuk bermain egrang, gasing dan kentongan. Gunakan J dan L, panah kiri dan kanan, atau tombol di tepi layar. Pilih Tanding berdua, lalu masukkan kode ruang dan pilih permainan yang sama dengan teman.'),
      para('Buat karakter, lalu buka peta Lokasi dan pilih Kawasan Industri untuk memulai kerja pertamamu.'),
      para('Pilih gambar di Latihan cepat untuk mencoba duel, futsal, panco atau balap sepeda. Latihan tidak mengubah uang, EXP atau rekor.'),
      para('Pilih nama BosBambu di halaman awal untuk menghadapi sang jawara atau melihat petarung Karawang dan Bekasi. Dari kota, buka Menu → Jawara daerah untuk berburu gelar. Cari tanda wajik di peta atau tekan Temui. Kalahkan tiga preman setempat untuk membuka bosnya. Setelah delapan kemenangan berbeda, tantang BosBambu.'),
      para('Buka Kompetisi lalu Futsal untuk bermain 3 lawan 3. Enam pemain dapat memakai kode ruang yang sama. Untuk langsung berlatih, pilih Futsal 3v3 di halaman awal.'),
      para('Di HP, gerakkan joystick dengan ibu jari kiri. Geser layar untuk memutar kamera. Tombol Peta berubah menjadi Aksi di tujuan atau Sapa saat bertemu warga. Di arena, ketuk Tinju atau Tendang, lalu tahan Tangkis untuk bertahan.'),
      para('PC · Panah atau WASD untuk bergerak, Shift berlari, E menyapa, J tinju, L menendang, K menangkis, Spasi mengelak dan Esc membuka menu. Saat duel berdua, WASD untuk P1 dan panah untuk P2.'),
      para('Gamepad · Sambungkan stik, lalu tekan satu tombol. Analog kiri atau D-pad untuk bergerak, analog kanan untuk kamera dan Options untuk menu. Di kota gunakan ✕ untuk aksi, ○ untuk lari, □ untuk peta dan △ untuk profil.'),
      para('Saat panco, tekan J atau ketuk Dorong berkali-kali. Saat balapan, ikuti lingkaran hijau dan tahan Shift atau Kayuh. Cari 50 warga di kota. Sapa mereka lagi setelah kembali dari pertandingan atau bekerja.'),
      button('Kontrol gamepad',()=>g.ui.padGuide(),'secondary'),
      para('Tekan Tendang berulang tanpa arah untuk berganti gerak. Saat menendang, tahan arah maju untuk depan, atas untuk sabit, bawah untuk rendah, atau mundur untuk samping.'),
      para('Kunjungi Kedai Senja atau Pasar Rantau dari peta. Pilih barang dengan panah, lalu tekan J untuk pesan atau pakai. Esc membatalkan sebelum uang diterima.'),
      button('Mengerti',()=>g.ui.close())
    ],'PANDUAN');
    el('coverAudio').onclick=()=>{el('soundBtn').click();active(el('coverAudio'),g.sound)};
    el('startBtn').onclick=()=>{
      if(!g.profile)return this.show(false);
      g.ui.modal('Mulai perjalanan baru?',[
        para('Progres lokal '+g.profile.name+' akan diganti saat kamu masuk ke kota dengan karakter baru. Kamu masih bisa kembali dari studio tanpa menyimpan.'),
        button('Buat karakter baru',()=>{g.ui.close();this.show(false)}),
        button('Batal',()=>g.ui.close(),'secondary')
      ])
    };
    el('continueBtn').onclick=()=>g.enterWorld();
    el('creatorBack').onclick=()=>this.cancel();
    el('launchBtn').onclick=()=>this.commit();
    el('restore').onclick=()=>{this.look={...this.initial};this.yaw=0;this.buildControls();this.rebuild=true};
    el('randomize').onclick=()=>{
      const next={face:r(3),beard:r(3),skin:r(3),hair:r(4),hairTint:r(3),hat:Math.max(0,r(5)-2),eyewear:Math.max(0,r(5)-2),print:r(3),shirt:this.owned[r(this.owned.length)],
        cut:r(3),denim:r(3),shoes:r(3),body:(85+r(36))/100};
      for(const k of Object.keys(morphLabels))next[k]=r(161)-80;
      Object.assign(this.look,next);this.buildControls();this.rebuild=true
    };
    el('nameInput').oninput=()=>el('nameInput').removeAttribute('aria-invalid');
    for(const b of el('groups').children)b.onclick=()=>this.select(+b.dataset.section);
    for(const b of el('views').children)b.onclick=()=>this.view(+b.dataset.frame);
    el('lamps').onclick=()=>this.setLight((this.light+1)%3);
    el('turnLeft').onclick=()=>this.turn(-Math.PI/6);
    el('turnRight').onclick=()=>this.turn(Math.PI/6);
    el('front').onclick=()=>{this.yaw=0;this.dirty=true};
    const turn=el('turn');let grab;
    turn.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      grab={id:e.pointerId,x:horizontal(e)};turn.setPointerCapture(e.pointerId)
    };
    turn.onpointermove=e=>{
      if(e.pointerId!==grab?.id)return;
      this.turn((horizontal(e)-grab.x)*Math.PI/Math.max(170,turn.clientWidth*.51));grab.x=horizontal(e)
    };
    turn.onlostpointercapture=()=>{grab=null};
    window.addEventListener('keydown',e=>{
      if(g.mode==='start'&&!g.ui.open&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp',' '].includes(e.key))return;
        const nodes=titleButtons(),n=nodes.length,i=nodes.indexOf(document.activeElement);
        if(!n)return;
        e.preventDefault();
        if(e.key===' '){if(i>=0&&!e.repeat)nodes[i].click();return}
        const dir=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;
        nodes[i<0?0:(i+dir+n)%n].focus({preventScroll:true});
        return
      }
      if(g.mode!=='creator'||e.defaultPrevented)return;
      if(e.key==='Escape'){this.cancel();return}
      if(e.target.tagName==='INPUT')return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();this.turn(e.key==='ArrowLeft'?-.12:.12)
      }
    })
  }
  turn(amount){this.yaw+=amount;this.dirty=true}
  setLight(id){
    this.light=id;studioLight(this.game.studio,id);
    this.stage.dataset.light=id;text('lighting',lamps[id]);this.dirty=true
  }
  show(edit,returnRival=null){
    this.returnRival=returnRival;
    const g=this.game;
    if(edit)g.save();
    this.action=0;this.editing=edit;
    const p=edit?g.profile:initialProfile();
    this.owned=[...p.inventory];this.initial=copy(p);this.look=copy(p);
    g.mode='creator';g.input.reset();g.ui.playing(false);
    hide('start');hide('creator',false);this.stage.prepend(el('scene'));
    el('scene').style.visibility='hidden';
    el('scene').setAttribute('aria-label','Pratinjau karakter 3D');
    el('nameInput').value=edit?p.name:'';
    el('nameInput').removeAttribute('aria-invalid');
    text('makerTitle',edit?'Ubah karakter':'Buat karakter');
    text('submitLabel',edit?'Simpan perubahan':'Masuk ke kota');
    this.yaw=-.14;this.rebuild=true;this.last=0;
    this.setLight(0);this.select(0);
    g.renderer.toneMapping=T.NoToneMapping;
    this.resize()
  }
  leave(){
    const g=this.game;
    releaseRig(this.model);this.model=null;el('game').prepend(el('scene'));
    el('scene').setAttribute('aria-label','Dunia game 3D');hide('creator');
    el('scene').style.visibility='visible';
    g.renderer.toneMapping=T.ACESFilmicToneMapping;
    g.mode=this.editing?'world':'start';g.resize();g.input.reset()
  }
  cancel(){
    this.leave();const g=this.game;
    if(this.editing){g.ui.playing(true);g.snapCamera()}
    else{this.home();hide('start',false)}
    this.backToRival()
  }
  backToRival(){
    const id=this.returnRival;this.returnRival=null;
    if(!id)return false;
    this.game.roster.open(id);return true
  }
  commit(){
    const name=el('nameInput').value.trim(),g=this.game;
    if(!name){
      el('nameInput').setAttribute('aria-invalid','true');el('nameInput').focus();
      g.ui.toast('Isi nama panggilan terlebih dahulu.');return
    }
    g.profile=normalize(this.editing?{...g.profile,...this.look,name}:initialProfile(name,this.look));
    this.leave();g.enterWorld();
    if(this.backToRival())return;
    g.ui.toast(this.editing?'Penampilan diperbarui.':'Selamat datang, '+g.profile.name+'!')
  }
  select(section){
    this.action=0;this.section=section;
    for(const b of el('groups').children)active(b,+b.dataset.section===section);
    this.buildControls();el('choices').scrollTop=0;
    this.view([0,0,1,2][section])
  }
  buildControls(){
    const area=el('choices'),p=this.look;
    area.replaceChildren();
    const group=(key,title,labels,colors=null,values=labels.map((_,i)=>i),kind='')=>{
      const box=elem('div','field '+kind),t=elem('div','fieldTop',title);
      const bar=elem('div','variants'+(colors?' palette':''));
      const caption=elem('span','chosen');
      t.append(caption);box.append(t,bar);
      box.id=key+'Input';bar.setAttribute('role','group');bar.setAttribute('aria-label',title);
      function sync(){
        for(const [i,b] of Array.from(bar.children).entries())active(b,p[key]===values[i]);
        caption.textContent=colors?labels[values.indexOf(p[key])]:''
      }
      labels.forEach((label,i)=>{
        const b=elem('button','variant');
        b.title=label;b.setAttribute('aria-label',label);
        if(colors)b.style.setProperty('--dye',colors[i]);
        else{
          if(kind==='portraits'||kind==='cuts'){
            const img=new Image();img.src='assets/rantau/'+key+i+'.webp';img.alt='';b.append(img)
          }
          b.append(elem('span','',label))
        }
        b.onclick=()=>{
          p[key]=values[i];sync();this.rebuild=true;
          if(key==='hair'){
            el('hairTintInput').classList.toggle('hidden',p.hair===3);
            if(p.hat){p.hat=0;this.buildControls()}
          }
          if(key==='hat'||key==='beard')this.view(0);
          if(key==='eyewear')this.view(0);
          if(key==='style')this.practice();
          if(key==='shoes'||key==='denim')this.view(2);
          if(key==='cut'||key==='shirt'||key==='print')this.view(1)
        };
        bar.append(b)
      });
      sync();area.append(box)
    };
    const slider=(key,title,lo=-100,hi=100,step=1)=>{
      const field=elem('label','slider'),value=elem('output',''),range=elem('input','');
      range.type='range';range.id=key+'Input';range.min=lo;range.max=hi;range.step=step;
      range.value=p[key];range.setAttribute('aria-label',title);
      field.append(elem('span','',title),range,value);
      const refresh=()=>{
        const n=+range.value;value.textContent=key==='body'?Math.round(n*100)+'%':(n>0?'+':'')+n;
        range.style.setProperty('--v',((n-lo)/(hi-lo))*100+'%')
      };
      range.oninput=()=>{p[key]=+range.value;refresh();this.rebuild=true};
      refresh();area.append(field)
    };
    switch(this.section){
      case 0:
        group('face','Bentuk dasar',['Oval','Tegas','Bulat'],null,[0,1,2],'portraits');
        group('beard','Rambut wajah',['Bersih','Jenggot tengah tanpa kumis','Janggut dan kumis'],null,[0,1,2],'beards');
        group('skin','Warna kulit',['Sawo matang','Kuning langsat','Cokelat'],['#b87954','#deac87','#815339']);
        for(const [key,title] of Object.entries(morphLabels))slider(key,title);
        break;
      case 1:
        group('hair','Potongan rambut',['Cepak','Belah sisi','Ikal','Gundul'],null,[0,1,2,3],'cuts');
        group('hat','Penutup kepala',['Tanpa topi','Topi bisbol','Kupluk']);
        group('eyewear','Kacamata',['Tanpa kacamata','Gelap','Bulat']);
        group('hairTint','Warna rambut',['Hitam','Cokelat','Biru gelap'],['#201c1b','#724232','#2b3949']);
        el('hairTintInput').classList.toggle('hidden',p.hair===3);
        break;
      case 2:
        group('cut','Model atasan',['Kaus','Henley','Raglan']);
        group('print','Motif',['Polos','Flanel','Kawung']);
        group('shirt','Warna atasan',this.owned.map(v=>COSTUMES.find(c=>c.id===v).name),this.owned.map(v=>COLORS[v]),this.owned);
        group('denim','Celana',['Indigo','Arang','Khaki'],['#43566e','#393a3c','#9b8c70']);
        group('shoes','Sepatu',['Hitam','Gading','Merah bata'],['#282827','#f1e6d3','#914b34']);
        break;
      case 3:
        slider('body','Lebar tubuh',.85,1.2,.01);
        group('style','Aliran bela diri',['Silat','Karate','Boxing'],null,['Silat','Karate','Boxing']);
        area.append(elem('p','editorHint','Silat mengandalkan putaran pinggul. Pukulan karate lebih kuat, sedangkan tinju boxing lebih cepat.'));
        const action=elem('button','practice','Peragakan gerakan');
        action.onclick=()=>this.practice();
        area.append(action);
    }
  }
  practice(){
    this.view(2);this.action=performance.now();this.dirty=true;
    this.lastSwish=-1;unlockArena(this.game)
  }
  view(id){
    if(id!==2)this.action=0;this.frame=id;this.stage.dataset.view=id;
    for(const b of el('views').children)active(b,+b.dataset.frame===id);
    this.resize()
  }
  resize(){
    const w=this.stage.clientWidth,h=this.stage.clientHeight;
    if(!w||!h)return;
    const aspect=w/h,cam=this.camera,i=this.frame;
    cam.aspect=aspect;
    const z=[1.127,2.84,5.18][i]*Math.max(1,[.56,.64,.38][i]/aspect);
    const margin=i===2?Math.max(.1,Math.min(.245,66/h)):.0;
    const distance=z/(1-margin);
    const y=[1.598,1.30,.90][i]-margin*.205*distance;
    cam.position.set(0,y+.045,distance);cam.lookAt(0,y,0);cam.updateProjectionMatrix();
    if(i===2){
      cam.updateMatrixWorld();
      const sole=new T.Vector3(0,.006,.04).project(cam);
      this.stage.style.setProperty('--ground',((1+sole.y)*50)+'%')
    }
    this.game.renderer.setSize(w,h,false);this.dirty=true
  }
  render(dt,now){
    const g=this.game,cpu=g.renderer.isSoftware;
    if(!this.loaded)return;
    if(!this.action&&!this.dirty&&!this.rebuild&&(this.reduced||now-this.last<(cpu?215:30)))return;
    if(this.rebuild){
      releaseRig(this.model);
      this.model=makeCharacter(this.look,{detail:true});
      g.studio.add(this.model);this.rebuild=false;
      animateCharacter(this.model,.22,{})
    }
    const time=this.action?Math.max(0,(now-this.action)*.001):0;
    const phase=Math.min(1,time/2.86);
    const delta=Math.min(.22,(now-this.last)*.001);
    this.model.rotation.y=this.yaw+(this.action?1.11*Math.sin(Math.PI*phase)**.55:0);
    if(this.action&&phase<1){
      const style=this.look.style;
      const starts=[.075,.556,1.125,1.538,2.03,2.355];
      const slot=starts.reduce((last,t,i)=>time>=t?i:last,0);
      const a=moveInfo(style,slot>1?'kick':'punch',slot===1?1:0,Math.max(0,slot-2));
      a.age=time-starts[slot];
      const strike=a.age>=0&&a.age<a.duration?a:null;
      poseFighter(this.model,{clock:time,style,strike},slot>1?1.21:1.04);
      this.inPose=true;
      if(strike&&a.age>=a.peak-.095&&a.age<a.peak+.08&&this.lastSwish!==slot){
        soundArena(g,{sample:'swish',volume:.34,pitch:slot>1?a.pitch:1.21,pan:0});this.lastSwish=slot
      }
    }else{
      if(this.inPose){resetFighter(this.model);this.inPose=false}
      this.action=0;
      if(!this.reduced)animateCharacter(this.model,delta,{})
    }
    if(cpu)g.renderer.last=-1;
    g.renderer.render(g.studio,this.camera);el('scene').style.visibility='visible';this.last=now;this.dirty=false
  }
}
