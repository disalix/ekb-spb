const S=Object.assign({theme:'dark',quality:'high',bgSpeed:1,lines:12,lineColor:'rainbow'},(()=>{try{return JSON.parse(localStorage.getItem('ekb_settings')||'{}')}catch(e){return{}}})());
const saveSettings=()=>{try{localStorage.setItem('ekb_settings',JSON.stringify(S))}catch(e){}};
document.body.dataset.theme=S.theme;
document.body.dataset.quality=S.quality;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const memBest={};
const getBest=k=>{if(memBest[k]!=null)return memBest[k];try{return Number(localStorage.getItem(k)||0)}catch(e){return 0}};
const setBest=(k,v)=>{memBest[k]=v;try{localStorage.setItem(k,String(v))}catch(e){}};
const tracks=[
  {title:"Falling Down",sub:"Lil Peep & XXXTENTACION",dur:0,type:"mp3",src:"music/track-01.mp3"},
  {title:"Belgium",sub:"Lil Peep",dur:0,type:"mp3",src:"music/track-02.mp3"},
  {title:"Liar",sub:"Lil Peep",dur:0,type:"mp3",src:"music/track-03.mp3"},
  {title:"Moving On",sub:"Lil Peep",dur:0,type:"mp3",src:"music/track-04.mp3"},
  {title:"Princess",sub:"Lil Peep",dur:0,type:"mp3",src:"music/track-05.mp3"},
  {title:"Text Me",sub:"Lil Peep × Era",dur:0,type:"mp3",src:"music/track-06.mp3"},
  {title:"Fangirl",sub:"Lil Peep × Gab3",dur:0,type:"mp3",src:"music/track-07.mp3"},
  {title:"Save That Shit",sub:"Lil Peep × Nirvana",dur:0,type:"mp3",src:"music/track-08.mp3"},
  {title:"Зипка",sub:"4К",dur:0,type:"mp3",src:"music/track-09.mp3"},
  {title:"Крайне аккуратно",sub:"4К",dur:0,type:"mp3",src:"music/track-10.mp3"},
  {title:"Милиция",sub:"4К",dur:0,type:"mp3",src:"music/track-11.mp3"},
  {title:"+7 (952) 812",sub:"Alblak 52",dur:0,type:"mp3",src:"music/track-12.mp3"},
  {title:"распять",sub:"greyrock, tewiq, madk1d",dur:0,type:"mp3",src:"music/track-13.mp3"},
  {title:"Asphalt 8",sub:"Macan",dur:0,type:"mp3",src:"music/track-14.mp3"},
  {title:"L",sub:"Macan",dur:0,type:"mp3",src:"music/track-15.mp3"},
  {title:"так похуй",sub:"madk1d",dur:0,type:"mp3",src:"music/track-16.mp3"},
  {title:"8 миля",sub:"madk1d × VILLIAN",dur:0,type:"mp3",src:"music/track-17.mp3"},
  {title:"Вьюга",sub:"Кишлак",dur:0,type:"mp3",src:"music/track-18.mp3"},
  {title:"Дыма",sub:"Кишлак",dur:0,type:"mp3",src:"music/track-19.mp3"},
  {title:"Зависть",sub:"Кишлак",dur:0,type:"mp3",src:"music/track-20.mp3"},
  {title:"Пацанский эмо-рэп",sub:"Кишлак feat. Семьсот семь",dur:0,type:"mp3",src:"music/track-21.mp3"},
  {title:"Жы ши",sub:"Литвин",dur:0,type:"mp3",src:"music/track-22.mp3"},
  {title:"Он тебя целует",sub:"Руки Вверх!",dur:0,type:"mp3",src:"music/track-23.mp3"}
];
const IDB_NAME='ekb_music',IDB_STORE='songs';
function idbOpen(){
  return new Promise((res,rej)=>{
    if(!window.indexedDB)return rej(new Error('no idb'));
    const r=indexedDB.open(IDB_NAME,1);
    r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains(IDB_STORE))db.createObjectStore(IDB_STORE,{keyPath:'id'})};
    r.onsuccess=()=>res(r.result);
    r.onerror=()=>rej(r.error);
  });
}
async function idbAll(){
  try{
    const db=await idbOpen();
    return await new Promise((res,rej)=>{
      const tx=db.transaction(IDB_STORE,'readonly'),q=tx.objectStore(IDB_STORE).getAll();
      q.onsuccess=()=>res(q.result||[]);q.onerror=()=>rej(q.error);
    });
  }catch(e){return []}
}
async function idbPut(rec){
  try{
    const db=await idbOpen();
    return await new Promise((res,rej)=>{
      const tx=db.transaction(IDB_STORE,'readwrite');
      tx.objectStore(IDB_STORE).put(rec);
      tx.oncomplete=()=>res(true);tx.onerror=()=>rej(tx.error);
    });
  }catch(e){return false}
}
const shuffleArr=a=>{for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t}return a};
async function loadUserTracks(){
  const recs=(await idbAll()).sort((a,b)=>(a.added||0)-(b.added||0));
  recs.forEach(r=>{
    if(!r.blob)return;
    try{tracks.push({title:r.title||'Без названия',sub:r.sub||'добавлено вами',dur:0,type:'mp3',src:URL.createObjectURL(r.blob),user:true,id:r.id})}catch(e){}
  });
}
window.pickSong=()=>{const el=document.getElementById('songPick');if(el)el.click()};
window.addSongs=async files=>{
  if(!files||!files.length)return;
  for(const f of files){
    const base=f.name.replace(/\.[^.]+$/,'').trim();
    const parts=base.split(/\s+[-–]\s+/);
    const title=(parts.length>1?parts.slice(1).join(' - '):parts[0]).trim()||base;
    const sub=(parts.length>1?parts[0]:'добавлено вами').trim();
    const id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    await idbPut({id,title,sub,blob:f,added:Date.now()});
    tracks.push({title,sub,dur:0,type:'mp3',src:URL.createObjectURL(f),user:true,id});
  }
  openMusicMenu();
};
let preloadStarted=false;
function preloadAll(){
  if(preloadStarted)return;preloadStarted=true;
  let next=0;
  const worker=async()=>{
    while(next<tracks.length){
      const tr=tracks[next++];
      await new Promise(res=>{
        const a=getMp3(tr);a.preload='auto';
        let done=false;
        const fin=()=>{if(done)return;done=true;a.removeEventListener('loadeddata',fin);a.removeEventListener('error',fin);res()};
        a.addEventListener('loadeddata',fin);a.addEventListener('error',fin);
        try{a.load()}catch(e){fin()}
        setTimeout(fin,7000);
      });
    }
  };
  for(let k=0;k<3;k++)worker();
}
let curTrack=0,musicVol=.75,isPlaying=false,trackPos=0,stepIdx=-1,isSeeking=false;
let audioCtx=null,analyser=null,anBuf=null;
function attachAnalyser(a){
  // On file:// the audio element is treated as cross-origin, so routing it
  // through Web Audio silences playback. Keep native audio there instead.
  if(location.protocol==='file:')return false;
  if(audioCtx&&a._src)return true;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    if(!audioCtx){audioCtx=new AC();analyser=audioCtx.createAnalyser();analyser.fftSize=512;analyser.smoothingTimeConstant=.78;anBuf=new Uint8Array(analyser.fftSize);analyser.connect(audioCtx.destination)}
    if(!a._src){a._src=audioCtx.createMediaElementSource(a);a._src.connect(analyser)}
    if(audioCtx.state==='suspended')audioCtx.resume();
    return true;
  }catch(e){return false}
}
function liveEnergy(){
  if(!analyser)return -1;
  analyser.getByteTimeDomainData(anBuf);
  let sum=0;
  for(let i=0;i<anBuf.length;i++){const v=(anBuf[i]-128)/128;sum+=v*v}
  if(sum<1e-5)return -1;
  return Math.min(1,Math.sqrt(sum/anBuf.length)*3.2);
}
function getMp3(tr){
  if(tr._a)return tr._a;
  const a=new Audio();a.src=tr.src;a.preload='metadata';a.volume=musicVol;
  a.addEventListener('loadedmetadata',()=>{tr.dur=a.duration;updateMusicUI()});
  a.addEventListener('ended',()=>{
    if(repeatMode===2){a.currentTime=0;a.play().catch(()=>{});trackPos=0;updateMusicUI();return}
    if(repeatMode===0&&curTrack===tracks.length-1){isPlaying=false;trackPos=0;updateMusicUI();return}
    nextTrack();
  });
  tr._a=a;return a;
}
const fmtTime=s=>{if(!isFinite(s)||s<0)s=0;const t=Math.floor(s),m=Math.floor(t/60),r=t%60;return `${m}:${r<10?'0':''}${r}`};
// Keep the filled part of a slider in sync with its value (no inline background).
function fillSlider(el){
  if(!el)return;
  const min=Number(el.min)||0,max=Number(el.max)||100,v=Number(el.value);
  const p=max>min?(v-min)/(max-min)*100:0;
  el.style.setProperty('--p',p.toFixed(2)+'%');
}
function getEnergy(t){
  if(!isPlaying)return 0;
  let e=liveEnergy();
  if(e<0)e=.35+.45*Math.sin(t*4);
  return Math.min(1,(.3+.7*e)*(.35+1.05*musicVol));
}
const ICON_PLAY='<svg viewBox="0 0 24 24"><path d="M7.5 4.6v14.8L20 12z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24"><rect x="6" y="4.2" width="4.2" height="15.6" rx="1.4"/><rect x="13.8" y="4.2" width="4.2" height="15.6" rx="1.4"/></svg>';
const ICON_PREV='<svg viewBox="0 0 24 24"><path d="M11.5 17.5 5 12l6.5-5.5M19 17.5 12.5 12 19 6.5"/></svg>';
const ICON_NEXT='<svg viewBox="0 0 24 24"><path d="M12.5 17.5 19 12l-6.5-5.5M5 17.5 11.5 12 5 6.5"/></svg>';
const ICON_REPEAT='<svg viewBox="0 0 24 24"><path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 12V9.5A3.5 3.5 0 0 1 7 6h13"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12v2.5A3.5 3.5 0 0 1 17 18H4"/></svg>';
const ICON_REPEAT_ONE='<svg viewBox="0 0 24 24"><path d="M17 2.5 20.5 6 17 9.5"/><path d="M3.5 12V9.5A3.5 3.5 0 0 1 7 6h13"/><path d="M7 21.5 3.5 18 7 14.5"/><path d="M20.5 12v2.5A3.5 3.5 0 0 1 17 18H4"/><path d="M11.4 10.6 12.8 9.8v4.6" stroke-width="1.9"/></svg>';
const ICON_SHUFFLE='<svg viewBox="0 0 24 24"><path d="M3 6.5h3.2c1.5 0 2.9.7 3.8 1.9l4 5.2c.9 1.2 2.3 1.9 3.8 1.9H21"/><path d="M18.4 12.9 21 15.5l-2.6 2.6"/><path d="M3 17.5h3.2c1.5 0 2.9-.7 3.8-1.9l1.1-1.4"/><path d="M13.6 9.4l1.1-1.4c.9-1.2 2.3-1.9 3.8-1.9H21"/><path d="M18.4 3.5 21 6.1l-2.6 2.6"/></svg>';
function updateMusicUI(){
  const tr=tracks[curTrack],b=document.getElementById('mToggle'),c=document.getElementById('mCur'),d=document.getElementById('mDur'),sk=document.getElementById('mSeek');
  if(b)b.innerHTML=isPlaying?ICON_PAUSE:ICON_PLAY;
  const rb=document.getElementById('mRepeat');
  if(rb){
    rb.innerHTML=repeatMode===2?ICON_REPEAT_ONE:ICON_REPEAT;
    rb.classList.toggle('on',repeatMode>0);
    rb.title=repeatMode===0?'Повтор выключен':(repeatMode===1?'Повтор всего списка':'Повтор одного трека');
  }
  if(c)c.textContent=fmtTime(trackPos);if(d)d.textContent=fmtTime(tr.dur);
  const np=document.getElementById('mNow');
  if(np){
    np.classList.toggle('playing',isPlaying);
    const nt=document.getElementById('mNowTitle'),ns=document.getElementById('mNowSub');
    if(nt)nt.textContent=tr.title;
    if(ns)ns.textContent=tr.sub||'';
  }
  if(sk&&!isSeeking){sk.max=tr.dur||0;sk.value=Math.min(trackPos,tr.dur||0)}
  paintSliders();
  tracks.forEach((_,i)=>{
    const tb=document.getElementById('tB_'+i),ts=document.getElementById('tS_'+i);
    if(tb)tb.classList.toggle('active',i===curTrack);
    if(ts)ts.textContent=i===curTrack?(isPlaying?'Играет':'Выбран'):(tracks[i].dur?fmtTime(tracks[i].dur):'—');
  });
  syncBgLock();
}
function pauseAll(){
  tracks.forEach(t=>{if(t._a)t._a.pause()});
}
window.selectTrack=i=>{
  pauseAll();curTrack=i;trackPos=0;stepIdx=-1;
  const a=getMp3(tracks[i]);a.currentTime=0;a.volume=musicVol;
  attachAnalyser(a);a.play().catch(()=>{});isPlaying=true;updateMusicUI();
};
window.toggleMusic=()=>{
  const tr=tracks[curTrack];
  if(isPlaying){isPlaying=false;if(tr._a)tr._a.pause()}
  else{
    const a=getMp3(tr);
    attachAnalyser(a);
    if(trackPos>0&&Math.abs(a.currentTime-trackPos)>1)a.currentTime=trackPos;
    a.play().catch(()=>{});isPlaying=true;
  }
  updateMusicUI();
};
let repeatMode=0;
window.stopMusic=()=>{isPlaying=false;trackPos=0;stepIdx=-1;const tr=tracks[curTrack];if(tr._a){tr._a.pause();tr._a.currentTime=0}updateMusicUI()};
window.cycleRepeat=()=>{repeatMode=(repeatMode+1)%3;updateMusicUI()};
window.randomTrack=()=>{
  if(tracks.length<2){selectTrack(0);return}
  let n=curTrack;while(n===curTrack)n=(Math.random()*tracks.length)|0;
  selectTrack(n);
};
window.prevTrack=()=>{if(trackPos>3){trackPos=0;stepIdx=-1;const tr=tracks[curTrack];if(tr._a)tr._a.currentTime=0;updateMusicUI()}else selectTrack((curTrack-1+tracks.length)%tracks.length)};
window.nextTrack=()=>selectTrack((curTrack+1)%tracks.length);
window.onSeekIn=v=>{isSeeking=true;trackPos=Number(v);paintSliders();const c=document.getElementById('mCur');if(c)c.textContent=fmtTime(trackPos)};
window.onSeekCh=v=>{trackPos=Number(v);stepIdx=-1;isSeeking=false;const tr=tracks[curTrack];if(tr._a)tr._a.currentTime=trackPos;updateMusicUI()};
window.setVol=v=>{musicVol=Number(v);tracks.forEach(t=>{if(t._a)t._a.volume=musicVol});paintSliders()};
window.openMusicMenu=()=>{
  transitionCard(()=>{
    const tr=tracks[curTrack];
    const list=tracks.map((t,i)=>`<button id="tB_${i}" class="track-btn ${i===curTrack?'active':''}" onclick="selectTrack(${i})"><span class="track-title">${t.title}<span class="opt-sub">${t.sub}</span></span><span id="tS_${i}" class="track-sub">${i===curTrack?(isPlaying?'Играет':'Выбран'):(t.dur?fmtTime(t.dur):'—')}</span></button>`).join('');
    card.innerHTML=`<div class="music-panel"><div class="step-badge">Плеер · ${tracks.length} трека</div><h2>Атмосфера</h2><div class="track-scroll" id="trackScroll"><div class="track-list">${list}</div></div><div class="music-controls"><div class="now-playing ${isPlaying?'playing':''}" id="mNow"><span class="np-bars"><i></i><i></i><i></i><i></i></span><div class="np-text"><span class="np-title" id="mNowTitle">${tr.title}</span><span class="np-sub" id="mNowSub">${tr.sub}</span></div></div><div><input type="range" id="mSeek" class="glass-slider" min="0" max="${tr.dur||0}" step="0.1" value="${trackPos}" oninput="onSeekIn(this.value)" onchange="onSeekCh(this.value)"><div class="time-row"><span id="mCur">${fmtTime(trackPos)}</span><span id="mDur">${fmtTime(tr.dur)}</span></div></div><div class="transport-row"><button id="mRepeat" class="t-btn side ${repeatMode>0?'on':''}" onclick="cycleRepeat()" aria-label="Повтор" title="Повтор">${repeatMode===2?ICON_REPEAT_ONE:ICON_REPEAT}</button><button class="t-btn" onclick="prevTrack()" aria-label="Назад">${ICON_PREV}</button><button id="mToggle" class="t-btn main" onclick="toggleMusic()" aria-label="Плей/пауза">${isPlaying?ICON_PAUSE:ICON_PLAY}</button><button class="t-btn" onclick="nextTrack()" aria-label="Вперёд">${ICON_NEXT}</button><button class="t-btn side" onclick="randomTrack()" aria-label="Случайный трек" title="Случайная песня">${ICON_SHUFFLE}</button></div><div class="volume-row"><span>Громкость</span><input type="range" class="glass-slider" min="0" max="1" step="0.01" value="${musicVol}" oninput="setVol(this.value)"></div></div><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button><button class="liquid-btn small" onclick="pickSong()">+ Добавить песню</button></div><input type="file" id="songPick" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" multiple hidden onchange="addSongs(this.files)"></div>`;
    const a=getMp3(tr);if(a&&a.duration)tr.dur=a.duration;
    const sc=document.getElementById('trackScroll');
      if(sc){
        const list=sc.querySelector('.track-list');
        const ghosts=[];
        if(list&&S.quality!=='low'){
          for(let gi=0;gi<2;gi++){
            const gh=document.createElement('div');
            gh.className='track-ghost';
            gh.setAttribute('aria-hidden','true');
            gh.appendChild(list.cloneNode(true));
            sc.appendChild(gh);
            ghosts.push(gh);
          }
        }
        let lastY=sc.scrollTop,lastT=performance.now(),raf=null,idle=null,smooth=0;
        const clearFx=()=>{
          if(list){list.classList.remove('blurred');list.style.setProperty('--tb','0px')}
          ghosts.forEach(g=>{g.style.opacity='0';g.style.transform='translateY(0)';g.style.filter='blur(0px)'});
        };
        const tick=()=>{
          const now=performance.now(),dt=Math.max(8,now-lastT)/1000;lastT=now;
          const dy=sc.scrollTop-lastY;lastY=sc.scrollTop;
          const speed=Math.min(1,Math.abs(dy)/dt/3200);
          smooth+=(speed-smooth)*(speed>smooth?.55:.2);
          if(!list||smooth<.05){clearFx();raf=null;return}
          const blur=Math.pow(smooth,1.4)*6;
          list.style.setProperty('--tb',blur.toFixed(2)+'px');
          list.classList.add('blurred');
          const travel=Math.max(-1,Math.min(1,dy))*smooth;
          ghosts.forEach((gh,i)=>{
            const lag=(i+1)*.6;
            gh.style.transform=`translateY(${(travel*22*lag).toFixed(1)}px)`;
            gh.style.filter=`blur(${(blur*(1.6+i*.9)).toFixed(2)}px)`;
            gh.style.opacity=(smooth*.38/(i+1)).toFixed(3);
          });
          raf=requestAnimationFrame(tick);
        };
        sc.addEventListener('scroll',()=>{
          if(idle)clearTimeout(idle);
          idle=setTimeout(clearFx,220);
          if(!raf){lastT=performance.now();raf=requestAnimationFrame(tick)}
        },{passive:true});
        const act=sc.querySelector('.track-btn.active');
        if(act)act.scrollIntoView({block:'center'});
      }
  });
};
let canvas=document.getElementById('topoCanvas');
const SPEED=reduceMotion?.15:.7,RADIUS=210,PUSH=.55,DENT=.4;
const LINE_COLORS={
  white:{d:'255,255,255',l:'0,0,0'},
  ice:{d:'150,205,255',l:'35,95,190'},
  violet:{d:'195,150,255',l:'120,70,205'},
  mint:{d:'120,240,200',l:'15,140,110'},
  ember:{d:'255,165,120',l:'205,85,45'},
  rainbow:'rainbow'
};
let curSpeed=SPEED,width=0,height=0,dpr=1,time=0,lastFrame=0,lastDraw=0,curEnergy=0;
const ptr={x:innerWidth/2,y:innerHeight/2,vx:0,vy:0,tx:innerWidth/2,ty:innerHeight/2,p:0,tp:0,dn:false,in:false};
const setPtr=e=>{ptr.tx=e.clientX;ptr.ty=e.clientY;if(ptr.p<.02){ptr.x=ptr.tx;ptr.y=ptr.ty;ptr.vx=ptr.vy=0}};
const updTP=()=>{ptr.tp=ptr.in?(ptr.dn?1.6:1):0};
addEventListener('pointermove',e=>{setPtr(e);ptr.in=e.pointerType==='mouse'||ptr.dn;updTP()},{passive:true});
addEventListener('pointerdown',e=>{setPtr(e);ptr.dn=ptr.in=true;updTP()},{passive:true});
addEventListener('pointerup',e=>{ptr.dn=false;if(e.pointerType!=='mouse')ptr.in=false;updTP()},{passive:true});
document.documentElement.addEventListener('mouseleave',()=>{ptr.in=ptr.dn=false;updTP()});
function create2D(cv){
  const ctx=cv.getContext('2d',{alpha:false});
  const low=S.quality==='low';
  const step=low?19:12;
  let cols,rows,grid;
  const hAt=(x,y,t)=>{const nx=x*.0028,ny=y*.0028;return Math.sin(nx*2+t)*Math.cos(ny*2-t*.8)+Math.sin((nx+ny)*1.6-t*.65)*.6+Math.cos(Math.hypot(nx,ny)*2.3+t*.5)*.45};
  return{
    resize(){const d=low?1:Math.min(devicePixelRatio||1,2.5);dpr=d;ctx.setTransform(d,0,0,d,0,0);ctx.lineJoin=ctx.lineCap='round';cols=Math.ceil(width/step)+1;rows=Math.ceil(height/step)+1;grid=new Float32Array(cols*rows)},
    draw(){
      const dark=document.body.dataset.theme==='dark';
      ctx.fillStyle=dark?'#070709':'#f2f2f7';ctx.fillRect(0,0,width,height);
      const mx=ptr.x,my=ptr.y,pr=ptr.p,R2=RADIUS*RADIUS;
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*step,y=r*step,dx=x-mx,dy=y-my,f=Math.exp(-(dx*dx+dy*dy)/R2),s=f*PUSH*pr;grid[r*cols+c]=hAt(x-dx*s,y-dy*s,time)-f*DENT*pr}
      const n=Math.max(4,Math.min(20,Math.round(S.lines)||12));
      const key=LINE_COLORS[S.lineColor]||LINE_COLORS.white;
      const rainbow=key==='rainbow';
      const rgb=rainbow?'':(dark?key.d:key.l);
      const span=3.9;
      for(let i=0;i<n;i++){
        const lv=-1.5+i*(span/(n-1)),maj=!low&&i%3===0;
        if(rainbow){
          const hue=(time*24+i*(360/n)+curEnergy*90+180)%360;
          ctx.strokeStyle=`hsla(${hue},${dark?92:76}%,${dark?68:46}%,${maj?(dark?.55:.45):(dark?.22:.18)})`;
        }else{
          ctx.strokeStyle=`rgba(${rgb},${maj?(dark?.32:.3):(dark?.13:.12)})`;
        }
        ctx.lineWidth=maj?1.6:1;ctx.beginPath();
        for(let r=0;r<rows-1;r++){const y=r*step,r0=r*cols,r1=r0+cols;for(let c=0;c<cols-1;c++){
          const v0=grid[r0+c],v1=grid[r0+c+1],v2=grid[r1+c+1],v3=grid[r1+c],st=(v0>=lv?8:0)|(v1>=lv?4:0)|(v2>=lv?2:0)|(v3>=lv?1:0);
          if(!st||st===15)continue;const x=c*step,tx=x+step*((lv-v0)/(v1-v0)),ry=y+step*((lv-v1)/(v2-v1)),bx=x+step*((lv-v3)/(v2-v3)),ly=y+step*((lv-v0)/(v3-v0));
          if(st===1||st===14){ctx.moveTo(x,ly);ctx.lineTo(bx,y+step)}else if(st===2||st===13){ctx.moveTo(bx,y+step);ctx.lineTo(x+step,ry)}else if(st===3||st===12){ctx.moveTo(x,ly);ctx.lineTo(x+step,ry)}else if(st===4||st===11){ctx.moveTo(tx,y);ctx.lineTo(x+step,ry)}else if(st===5){ctx.moveTo(x,ly);ctx.lineTo(tx,y);ctx.moveTo(bx,y+step);ctx.lineTo(x+step,ry)}else if(st===6||st===9){ctx.moveTo(tx,y);ctx.lineTo(bx,y+step)}else if(st===7||st===8){ctx.moveTo(x,ly);ctx.lineTo(tx,y)}else{ctx.moveTo(tx,y);ctx.lineTo(x+step,ry);ctx.moveTo(x,ly);ctx.lineTo(bx,y+step)}
        }}
        if(maj&&!low){
          ctx.save();ctx.globalAlpha=.22;ctx.lineWidth=4.5;ctx.stroke();ctx.restore();
        }
        ctx.stroke();
      }
      if(!low){
        const g=ctx.createRadialGradient(mx,my,0,mx,my,RADIUS*1.1);
        g.addColorStop(0,dark?'rgba(255,255,255,.05)':'rgba(255,255,255,.5)');
        g.addColorStop(1,'rgba(0,0,0,0)');
        ctx.fillStyle=g;ctx.fillRect(mx-RADIUS*1.1,my-RADIUS*1.1,RADIUS*2.2,RADIUS*2.2);
      }
    }
  };
}
let renderer=create2D(canvas);
const resize=()=>{dpr=S.quality==='low'?1:Math.min(devicePixelRatio||1,2.5);width=innerWidth;height=innerHeight;canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+'px';canvas.style.height=height+'px';renderer.resize()};
addEventListener('resize',resize);resize();
function animate(now){
  const dt=lastFrame?Math.min((now-lastFrame)/1000,.05):0;lastFrame=now;
  if(isPlaying&&!isSeeking){
    const tr=tracks[curTrack];
    if(tr._a)trackPos=tr._a.currentTime;
    const c=document.getElementById('mCur'),sk=document.getElementById('mSeek');
    if(c)c.textContent=fmtTime(trackPos);
    if(sk&&!isSeeking){sk.max=tracks[curTrack].dur||0;sk.value=Math.min(trackPos,tracks[curTrack].dur||0);fillSlider(sk)}
  }
  curEnergy=getEnergy(now/1000);
  const base=SPEED*Math.max(.15,Number(S.bgSpeed)||1);
  let target=base;
  if(isPlaying&&!reduceMotion)target=base*(.5+curEnergy*2.6);
  if(reduceMotion)target=Math.min(target,SPEED*1.2);
  curSpeed+=(target-curSpeed)*(1-Math.exp(-6.5*dt));time+=dt*curSpeed;
  ptr.vx+=(ptr.tx-ptr.x)*85*dt;ptr.vy+=(ptr.ty-ptr.y)*85*dt;const d=Math.exp(-14*dt);ptr.vx*=d;ptr.vy*=d;ptr.x+=ptr.vx*dt;ptr.y+=ptr.vy*dt;
  ptr.p+=(ptr.tp-ptr.p)*(1-Math.exp(-(ptr.tp>ptr.p?5.5:2.8)*dt));
  const cap=S.quality==='low'?34:15;
  if(now-lastDraw<cap){requestAnimationFrame(animate);return}
  lastDraw=now;
  renderer.draw();requestAnimationFrame(animate);
}
renderer.draw();requestAnimationFrame(()=>canvas.classList.add('ready'));requestAnimationFrame(animate);
(async()=>{
  await loadUserTracks();
  shuffleArr(tracks);
  if(curTrack>=tracks.length)curTrack=0;
  preloadAll();
})();
let busy=false;
const card=document.getElementById('card'),wait=ms=>new Promise(r=>setTimeout(r,reduceMotion?0:ms));
card.addEventListener('animationend',e=>{if(e.target===card)card.classList.remove('intro')});
function prepareReveal(){
  let i=0;
  Array.from(card.children).forEach(el=>{
    if(el.classList.contains('options')||el.classList.contains('start-menu')||el.classList.contains('music-panel')||el.classList.contains('s-group'))Array.from(el.children).forEach(c=>{c.classList.add('rv');c.style.setProperty('--i',i++)});
    else{el.classList.add('rv');el.style.setProperty('--i',i++)}
  });
}
async function transitionCard(renderFn,holdMs=0,makeCompact=false){
  if(busy)return;busy=true;
  try{
    if(holdMs)await wait(holdMs);
    const startRect=card.getBoundingClientRect();
    card.style.width=startRect.width+'px';card.style.height=startRect.height+'px';
    card.classList.remove('intro','enter');card.classList.add('leaving');
    await wait(240);
    makeCompact?card.classList.add('compact'):card.classList.remove('compact');
    card.style.transition='none';
    card.style.width=makeCompact?'270px':'';
    card.style.height='auto';
    renderFn();prepareReveal();
    const endRect=card.getBoundingClientRect();
    card.style.width=startRect.width+'px';card.style.height=startRect.height+'px';
    void card.offsetHeight;
    card.style.transition='';card.style.width=endRect.width+'px';card.style.height=endRect.height+'px';
    card.classList.add('enter');card.classList.remove('leaving');
    await wait(580);
    card.style.width='';card.style.height='';
  }finally{busy=false}
  const inp=document.getElementById('pvzInput');if(inp)inp.focus();
}
const menuHTML=`<div class="start-menu"><button class="liquid-btn" onclick="openTests()">Тесты</button><button class="liquid-btn" onclick="openGames()">Игры</button><button class="liquid-btn" onclick="openMusicMenu()">Музыка</button><button class="liquid-btn" onclick="openSettings()">Настройки</button></div>`;
window.returnToMenu=()=>{
  stopGameLoop();curTest=null;
  transitionCard(()=>{card.innerHTML=menuHTML},0,true);
};
const TESTS=[
{icon:'✨',title:'Какая ты по вайбу?',sub:'твоя атмосфера и энергия',
 qs:[
  {q:'Идеальный вечер для тебя выглядит так:',o:[['Тихо дома, при свечах и своим пледом',2],['Тусовка до утра с людьми',0],['Прогулка по городу одной',3],['Киного марафон с вкусняшками',1]]},
  {q:'Какое время суток твоё?',o:[['Ночь, когда все спят',0],['Рассвет',3],['Тёплый летний день',1],['Поздний вечер',2]]},
  {q:'Друзья описали бы тебя одним словом:',o:[['Тёплая',2],['Яркая',0],['Глубокая',3],['Лёгкая',1]]},
  {q:'Что тебя заряжает больше всего:',o:[['Музыка в наушниках',3],['Новые места',0],['Близкие люди',2],['Красивый закат',1]]},
  {q:'Твой стиль в одежде:',o:[['Уютное и мягкое',2],['Чёрное и стильное',0],['Светлое и нежное',1],['Что-то странное и интересное',3]]}
 ],
 res:[
  {t:'Ночная',d:'Твоя энергия включается, когда мир затихает. Ты чувствуешь себя живой именно в тишине, когда можно думать, слушать и быть собой без чужих глаз. В этом твоя сила.'},
  {t:'Солнечная',d:'Ты умеешь делать людей счастливее просто тем, что ты рядом. Тебе идёт свет, лёгкость и движение. Люди тянутся к твоему теплу и рядом с тобой становится проще.'},
  {t:'Уютная',d:'Ты — про тепло, заботу и то самое чувство «дома». Тебе не нужны пафос и большая компания, достаточно одного человека и честного разговора. Рядом с тобой спокойно.'},
  {t:'Загадочная',d:'Ты смотришь на мир чуть под углом, и из-за этого видишь то, что другие пропускают. В тебе есть глубина, о которой знают не все. И это идеально.'}
 ]},
{icon:'🎧',title:'Что говорит твой плейлист?',sub:'музыкальная личность',
 qs:[
  {q:'Ты слушаешь музыку, когда:',o:[['Грустно — чтобы стало легче',2],['Весело — чтобы стало ещё веселее',0],['Едешь или идёшь где-то',3],['Просто фоном, всегда',1]]},
  {q:'Какая песня зацепит тебя сильнее?',o:[['Та, от которой мурашки',0],['Та, где текст прямо про тебя',2],['Та, под которую можно танцевать',3],['Та, под которую можно просто смотреть в окно',1]]},
  {q:'Твой плейлист — это:',o:[['Эмоциональные качели',0],['Одно настроение надолго',1],['Смесь всего подряд',3],['Тщательно подобранные треки',2]]},
  {q:'Что делаешь с любимым треком?',o:[['Слушаю на повтор 50 раз',2],['Отправляю тому, кому важно',3],['Ставлю громко везде',0],['Сохраняю в избранное и молча кайфую',1]]},
  {q:'Музыка для тебя — это:',o:[['Способ понять себя',2],['Воспоминания',1],['Энергия и драйв',0],['Воздух, без которого никак',3]]}
 ],
 res:[
  {t:'Драма и глубина',d:'Ты слушаешь не музыку, а свои чувства. Тебе важно, чтобы трек попадал прямо в грудину и называл вещи своими именами. Именно поэтому твоя музыка такая настоящая.'},
  {t:'Тёплое постоянство',d:'Ты находишь свой звук и держишься за него. Тебе не нужна мода, тебе нужно то, что греет. Твой плейлист — это дом, в который можно вернуться в любой момент.'},
  {t:'Осторожная эстетика',d:'Ты выбираешь музыку как одежду — обдуманно, под настроение и обстоятельство. Тебе важно, чтобы было красиво и уместно, а не просто громко.'},
  {t:'Чистый вайб',d:'Тебе плевать на жанры — тебе важно, как это звучит изнутри. Ты собираешь плейлисты из ощущений, и именно поэтому он никогда не бывает скучным.'}
 ]},
{icon:'🫂',title:'Какая ты в дружбе?',sub:'как ты с людьми',
 qs:[
  {q:'Твой друг написал: «мне плохо». Что сделаешь?',o:[['Позвоню сразу',0],['Приеду без вопросов',3],['Напишу что-то тёплое и важное',1],['Дам понять, что я рядом, но не буду давить',2]]},
  {q:'В большой компании ты:',o:[['Центр внимания',0],['Тихо стою с своим человеком',2],['Наблюдаю и кайфую',3],['Запускаю всех в танцы',1]]},
  {q:'Что для тебя предательство?',o:[['Слишком много вариантов',3],['Если соврали',0],['Если предали ради выгоды',1],['Ничего не прощаю',2]]},
  {q:'Сколько друзей у тебя на самом деле нужно?',o:[['Один, но настоящий',2],['Пара близких',1],['Много, но поверхностно',0],['Никого не нужно',3]]},
  {q:'Как ты проявляешь любовь к другу?',o:[['Помогаю делом',0],['Помню всё важное',2],['Шучу и подкалываю',1],['Просто всегда рядом',3]]}
 ],
 res:[
  {t:'Ты — опора',d:'На тебя можно положиться всегда. Ты та, кто приезжает, звонит и решает проблемы, а не просто сочувствует. Это редкое качество, и его ценят по-настоящему.'},
  {t:'Ты — свет',d:'Ты умеешь поднимать настроение и делать так, чтобы человек почувствовал себя важным. Твоя лёгкость лечит лучше слов.'},
  {t:'Ты — надёжная',d:'Ты не про количество, а про качество. У тебя мало людей, но каждый из них знает, что ты никогда не сольёшься и никогда не предашь.'},
  {t:'Ты — свободная',d:'Ты ценишь своё пространство и людей, которые это понимают. Тебе не нужно постоянно быть вместе, чтобы любить. И это нормально.'}
 ]},
{icon:'🤍',title:'Как ты в любви?',sub:'твой способ любить',
 qs:[
  {q:'Что для тебя важнее в отношениях?',o:[['Чтобы понимал без слов',2],['Чтобы было много нежности',1],['Чтобы не давил и не контролировал',3],['Чтобы было интересно',0]]},
  {q:'Ты боишься влюбляться?',o:[['Да, потому что больно',2],['Нет, я смелая',0],['Больше не боюсь',1],['Никогда не думала об этом',3]]},
  {q:'Как ты показываешь чувства?',o:[['Забочусь',2],['Говорю прямо',0],['Мелочами и вниманием',1],['Не показываю, но чувствую',3]]},
  {q:'Что для тебя измена?',o:[['Только физическая',1],['Даже мысль о ней',2],['Если перестали любить',0],['Зависит от человека',3]]},
  {q:'Твоя мечта об отношениях:',o:[['Дом, тепло, свой человек',2],['Чтобы кружило голову',0],['Чтобы понимали и уважали',3],['Просто чтобы было по-настоящему',1]]}
 ],
 res:[
  {t:'Смелая',d:'Ты идёшь в чувства открыто и не боишься быть уязвимой. Это самая красивая часть тебя — такие люди любят по-настоящему, а не наполовину.'},
  {t:'Нежная',d:'Ты любишь через детали: через «как ты поел», через сообщения ночью, через то, что помнишь всё. Твоя нежность — это то, за что держатся.'},
  {t:'Глубокая',d:'Ты любишь серьёзно и надолго, но открываешься не сразу. Тебе нужно убедиться, что тебя не бросят. Когда открываешься — то это навсегда.'},
  {t:'Свободная',d:'Ты любишь так, чтобы не терять себя. Тебе важно доверие и личное пространство, и правильный человек это поймёт и оценит.'}
 ]},
{icon:'🌙',title:'Твой идеальный выходной',sub:'как ты восстанавливаешься',
 qs:[
  {q:'Утро выходного:',o:[['Просплюсь как получится',2],['Рано и бодрым днём',0],['Кофе и никуда не спешу',1],['Сова, встала в 3 часа',3]]},
  {q:'Куда хочешь пойти?',o:[['Новое место в городе',0],['К воде или в парк',3],['Никуда',2],['К друзьям',1]]},
  {q:'Что на твоей полке рядом с кроватью?',o:[['Книга',3],['Что-то красивое для настроения',1],['Телефон и наушники',0],['Ничего, я сплю в пустоте',2]]},
  {q:'Что делает день идеальным?',o:[['Ничего не надо',2],['Встреча с важным человеком',1],['Новые впечатления',0],['Тишина и музыка',3]]},
  {q:'Твой стиль отдыха в целом:',o:[['Активный',0],['Комфортный',2],['Атмосферный',1],['Внутренний',3]]}
 ],
 res:[
  {t:'Исследователь',d:'Тебе нужны новые места, новые звуки, новые люди. Скучно тебе невозможно, и ты это знаешь. Мир тебе интересен, и это классно.'},
  {t:'Эстет',d:'Ты умеешь делать свой день красивым: свет, музыка, вкусная еда, что-то милое для себя. Ты не ждёшь праздника, ты его создаёшь.'},
  {t:'Домосед',d:'Твой идеальный день — когда никто ничего от тебя не хочет. Плед, тишина, своё пространство. И это не лень, это нормальная перезагрузка.'},
  {t:'Мечтатель',d:'Ты чаще живёшь у себя в голове, и это твоё лучшее место. Там ты генерируешь идеи, чувствуешь музыку и понимаешь людей лучше, чем вокруг.'}
 ]},
{icon:'🔥',title:'Какой ты характер?',sub:'твоя главная черта',
 qs:[
  {q:'Тебе нужно принять важное решение:',o:[['Доверяю интуиции',3],['Считаю все за и против',1],['Спрашиваю близких',2],['Просто делаю',0]]},
  {q:'Что тебя бесит больше всего?',o:[['Когда врут',0],['Когда не уважают',3],['Когда глупо себя ведут',1],['Когда торопят',2]]},
  {q:'Как ты реагируешь на стресс?',o:[['Замолкаю и ухожу',3],['Говорю всё сразу',0],['Шучу, чтобы не плакать',1],['Плачу и потом становлюсь сильнее',2]]},
  {q:'Твоя цель на сейчас:',o:[['Разобраться в себе',3],['Достичь конкретного',0],['Быть счастливой',1],['Чтобы все были хорошо',2]]},
  {q:'Какая ты в конфликте?',o:[['Иду напролом',0],['Ухожу, чтобы не наговорить',3],['Пытаюсь договориться',2],['Отшучиваюсь',1]]}
 ],
 res:[
  {t:'Лидер',d:'Ты не умеешь отступать и не ждёшь, пока кто-то сделает за тебя. Тебя сложно сломать, а если сломали — ты собираешь себя обратно сильнее.'},
  {t:'Живая',d:'Ты умеешь быть честной даже когда это неудобно. Твоя энергия заразительная, а твои шутки спасают не один вечер.'},
  {t:'Тёплая',d:'Ты ставишь людей выше себя и умеешь слышать. Это делает тебя тем человеком, к которому идут, когда тяжело. И это большая сила.'},
  {t:'Умная',d:'Ты анализируешь, чувствуешь подтекст и видишь людей насквозь. Иногда это утомляет, но именно поэтому тебя так хорошо видно насквозь в ответ.'}
 ]}
];
let curTest=null,testStep=0,testScores=[];
window.openTests=()=>{stopGameLoop();curTest=null;transitionCard(renderTestList)};
function renderTestList(){
  card.innerHTML=`<div><div class="step-badge">Тесты</div><h2>Что проходим?</h2><div class="options">${TESTS.map((t,i)=>`<button class="option-btn" onclick="startTest(${i})"><span class="opt-title">${t.icon}&nbsp; ${t.title}</span><span class="opt-sub">${t.sub}</span></button>`).join('')}</div><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div></div>`;
}
window.startTest=i=>{curTest=TESTS[i];testStep=0;testScores=[];transitionCard(renderTestQ)};
function renderTestQ(){
  const t=curTest,n=t.qs.length;
  if(testStep<n){
    const q=t.qs[testStep];
    card.innerHTML=`<div class="progress"><span style="--from:${testStep/n};--to:${(testStep+1)/n}"></span></div><div class="step-badge">${t.title} · ${testStep+1} из ${n}</div><h2>${q.q}</h2><div class="options">`+q.o.map(([txt,s],i)=>`<button class="option-btn" onclick="pickTest(${s},this)">${txt}</button>`).join('')+`</div><div class="final-actions"><button class="liquid-btn small" onclick="openTests()">Назад</button></div>`;
  }else{
    const cnt=Array(t.res.length).fill(0);
    testScores.forEach(s=>{cnt[s]++});
    const max=Math.max(...cnt),win=cnt.map((c,i)=>[c,i]).filter(([c])=>c===max).map(([,i])=>i);
    const pick=win[Math.floor(Math.random()*win.length)],r=t.res[pick];
    card.innerHTML=`<div class="progress"><span style="--from:1;--to:1"></span></div><div class="step-badge">Готово <span class="heart">🤍</span></div><h2>${t.icon} ${r.t}</h2><p class="final-text">${r.d}</p><div class="final-actions"><button class="liquid-btn small" onclick="startTest(${TESTS.indexOf(t)})">Ещё раз</button><button class="liquid-btn small" onclick="openTests()">К тестам</button></div>`;
  }
}
window.pickTest=(s,el)=>{
  if(busy)return;if(el){el.classList.add('chosen');el.parentElement.classList.add('has-choice')}
  testScores.push(s);testStep++;transitionCard(renderTestQ,260);
};
const COLOR_LABEL={white:'Моно',ice:'Лёд',violet:'Фиалка',mint:'Мята',ember:'Янтарь',rainbow:'Радуга'};
function syncSegs(){
  const t=document.getElementById('segTheme'),q=document.getElementById('segQual');
  if(t)Array.from(t.children).forEach(b=>b.classList.toggle('on',b.dataset.v===S.theme));
  if(q)Array.from(q.children).forEach(b=>b.classList.toggle('on',b.dataset.v===S.quality));
}
function syncBgLock(){
  const g=document.getElementById('bgGroup');if(!g)return;
  g.classList.toggle('locked',isPlaying);
  g.querySelectorAll('input').forEach(el=>{el.disabled=isPlaying});
  const badge=document.getElementById('bgAuto');
  if(badge)badge.textContent=isPlaying?'AUTO · фон реагирует на музыку':'Ручная настройка';
  const vs=document.getElementById('vSpeed'),vl=document.getElementById('vLines'),vc=document.getElementById('vColor');
  if(vs)vs.textContent=Math.round(S.bgSpeed*100)+'%';
  if(vl)vl.textContent=S.lines+' шт';
  if(vc)vc.textContent=COLOR_LABEL[S.lineColor]||'';
  g.querySelectorAll('.sw').forEach(b=>b.classList.toggle('on',b.dataset.c===S.lineColor));
}
window.setTheme=t=>{S.theme=t;document.body.dataset.theme=t;saveSettings();syncSegs()};
window.setQuality=q=>{S.quality=q;document.body.dataset.quality=q;saveSettings();renderer=create2D(canvas);resize();syncSegs()};
window.setBgSpeed=v=>{S.bgSpeed=Number(v);paintSliders();saveSettings();syncBgLock()};
window.setLines=v=>{S.lines=Number(v);paintSliders();saveSettings();syncBgLock()};
window.paintSliders=()=>{
  document.querySelectorAll('.glass-slider').forEach(el=>{
    el.style.background='transparent';
    fillSlider(el);
  });
};
window.setLineColor=c=>{S.lineColor=c;saveSettings();syncBgLock()};
window.openSettings=()=>{
  transitionCard(()=>{
    card.innerHTML=`<div><div class="step-badge">Настройки</div><h2>Внешний вид</h2><div class="s-group"><div class="s-row"><span>Тема</span><div class="seg" id="segTheme"><button data-v="light" onclick="setTheme('light')">Светлая</button><button data-v="dark" onclick="setTheme('dark')">Тёмная</button></div></div><div class="s-row"><span>Графика<div class="s-val" style="font-size:.68rem;margin-top:3px">высокая — рекомендуется</div></span><div class="seg" id="segQual"><button data-v="low" onclick="setQuality('low')">Низкая</button><button data-v="high" onclick="setQuality('high')">Высокая</button></div></div></div><p class="game-hint" style="margin:2px 0 14px">Высокая графика — детализированные линии фона, размытие стекла, зеркальные блики и прорисованные игры. Низкая — максимально плавно и экономно.</p><div class="s-group" id="bgGroup"><div class="s-row s-col"><div class="s-head"><span>Скорость фона</span><span class="s-val" id="vSpeed">100%</span></div><div class="s-slider"><input type="range" class="glass-slider" min="0.25" max="2.5" step="0.05" value="${S.bgSpeed}" oninput="setBgSpeed(this.value)"></div></div><div class="s-row s-col"><div class="s-head"><span>Количество линий</span><span class="s-val" id="vLines">${S.lines} шт</span></div><div class="s-slider"><input type="range" class="glass-slider" min="4" max="20" step="1" value="${S.lines}" oninput="setLines(this.value)"></div></div><div class="s-row s-col"><div class="s-head"><span>Цвет линий</span><span class="s-val" id="vColor">${COLOR_LABEL[S.lineColor]||''}</span></div><div class="sw-row"><button class="sw" data-c="white" style="background:linear-gradient(135deg,#fff,#1c1c1e)" onclick="setLineColor('white')" aria-label="Моно"></button><button class="sw" data-c="ice" style="background:#96cdff" onclick="setLineColor('ice')" aria-label="Лёд"></button><button class="sw" data-c="violet" style="background:#c396ff" onclick="setLineColor('violet')" aria-label="Фиалка"></button><button class="sw" data-c="mint" style="background:#78f0c8" onclick="setLineColor('mint')" aria-label="Мята"></button><button class="sw" data-c="ember" style="background:#ffa578" onclick="setLineColor('ember')" aria-label="Янтарь"></button><button class="sw rainbow" data-c="rainbow" onclick="setLineColor('rainbow')" aria-label="Радуга"></button></div></div><div class="s-row"><span class="auto-badge" id="bgAuto">Ручная настройка</span></div></div><p class="game-hint" style="margin-top:2px">Пока играет музыка, скорость и линии переходят в авто-режим: чем громче трек, тем быстрее движется фон. Поставь на паузу — вернёшь ручные настройки.</p><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div></div>`;
    syncSegs();syncBgLock();paintSliders();
  });
};
const GAMES={
  g2048:{title:"2048",sub:"соединяй плитки, собери 2048",best:"ekb_2048_best"},
  flappy:{title:"Птица",sub:"перед стартом отсчёт 3-2-1, тап или пробел — взмах",best:"ekb_flappy_best"},
  tetris:{title:"Тетрис",sub:"собирай линии, не дай стакану заполниться",best:"ekb_tetris_best"}
};
const MODES={
  flappy:[
    {k:"easy",n:"Лёгкий",d:"широкие столбы, спокойный разгон"},
    {k:"normal",n:"Обычный",d:"столбы уже, птица плавно ускоряется"},
    {k:"hard",n:"Сложный",d:"узкие столбы, быстрый разгон"}
  ],
  tetris:[
    {k:"easy",n:"Лёгкий",d:"медленное падение, мягкий разгон"},
    {k:"normal",n:"Обычный",d:"средняя скорость, растёт с линиями"},
    {k:"hard",n:"Сложный",d:"быстрое падение и резкий разгон"}
  ]
};
const FLAPPY_TUNE={
  easy:{gap:225,gapMin:150,shrink:.9,speed:158,accel:.9,spawn:1.95},
  normal:{gap:190,gapMin:112,shrink:1.5,speed:190,accel:1.8,spawn:1.7},
  hard:{gap:162,gapMin:86,shrink:2.2,speed:214,accel:3.2,spawn:1.5}
};
const TETRIS_TUNE={
  easy:{start:.78,min:.26,step:.008},
  normal:{start:.56,min:.13,step:.014},
  hard:{start:.4,min:.06,step:.02}
};
let gameAnimId=null,gameCleanup=null;
window.restartMiniGame=()=>{};
function stopGameLoop(){if(gameAnimId){cancelAnimationFrame(gameAnimId);gameAnimId=null}if(gameCleanup){gameCleanup();gameCleanup=null}}
window.openGames=()=>{
  stopGameLoop();
  transitionCard(()=>{
    card.innerHTML=`<div><div class="step-badge">Игры</div><h2>Во что поиграем?</h2><div class="options">${Object.entries(GAMES).map(([id,g])=>`<button class="option-btn" onclick="startGame('${id}')"><span class="opt-title">${g.title}</span><span class="opt-sub">${g.sub}</span></button>`).join('')}</div><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div></div>`;
  });
};
window.startGame=(id,mode)=>{
  stopGameLoop();
  const g=GAMES[id];
  if(MODES[id]&&!mode){
    transitionCard(()=>{
      card.innerHTML=`<div><div class="step-badge">${g.title}</div><h2>Выбери режим</h2><div class="options">${MODES[id].map(m=>`<button class="option-btn" onclick="startGame('${id}','${m.k}')"><span class="opt-title">${m.n}</span><span class="opt-sub">${m.d}</span></button>`).join('')}</div><div class="final-actions"><button class="liquid-btn small" onclick="openGames()">К играм</button></div></div>`;
    });
    return;
  }
  transitionCard(()=>{
    card.innerHTML=`<div class="game-header"><div class="game-stat">Счёт: <strong id="gScore">0</strong></div><div class="game-stat">Рекорд: <strong id="gBest">${getBest(g.best)}</strong></div></div><div class="game-viewport" id="gameViewport"><canvas id="miniGameCanvas"></canvas><div class="game-overlay" id="gameOverlay"><h3 id="gOverTitle"></h3><p id="gOverSub"></p><button class="liquid-btn small" onclick="restartMiniGame()">Ещё раз</button></div></div><div class="game-footer"><span class="game-hint">${g.sub}</span><button class="liquid-btn small" onclick="openGames()">К играм</button></div>`;
    ({g2048:init2048,flappy:initFlappy,tetris:initTetris})[id](mode);
  });
};
function gameCore(onResize){
  const vp=document.getElementById('gameViewport'),gc=document.getElementById('miniGameCanvas');
  if(!vp||!gc)return null;
  const scEl=document.getElementById('gScore'),bsEl=document.getElementById('gBest'),ov=document.getElementById('gameOverlay'),ovT=document.getElementById('gOverTitle'),ovS=document.getElementById('gOverSub');
  const ctx=gc.getContext('2d'),gdpr=Math.min(devicePixelRatio||1,2);let gw=450,gh=340,first=true;
  const resizeG=()=>{const r=vp.getBoundingClientRect();gw=Math.round(r.width)||450;gh=Math.round(r.height)||340;gc.width=Math.round(gw*gdpr);gc.height=Math.round(gh*gdpr);ctx.setTransform(gdpr,0,0,gdpr,0,0);if(onResize&&!first)onResize(gw,gh);first=false};
  resizeG();const ro=new ResizeObserver(resizeG);ro.observe(vp);
  return{ctx,vp,gc,scEl,bsEl,ov,ovT,ovS,resizeG,ro,get gw(){return gw},get gh(){return gh}};
}
const losePhrases=["Ничего страшного, это же просто игра!","Бывает, зацепило краешком — попробуй ещё раз","Вообще не парься, разминка засчитана","Чуть-чуть не хватило, в следующий раз точно пролетишь","Спокойно, питерский ветер просто сдул с курса","Это всего лишь шарик на экране, жми ещё раз","Хорошая попытка! Рекорд сам себя не побьёт","Ничего страшного, здесь нет проигравших","Почти увернулась! Ещё один заход?","Не страшно, просто барьер внезапно выскочил"];
const rrPath=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
function init2048(){
  let gw=0,gh=0;
  const C=gameCore((w,h)=>{gw=w;gh=h});if(!C)return;
  const {ctx,vp,scEl,bsEl,ov,ovT,ovS,ro}=C;
  gw=C.gw;gh=C.gh;
  const N=4;
  const COLORS={2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
  const hi=S.quality!=='low';
  let board=[],tiles=[],score=0,alive=true,best=getBest('ekb_2048_best'),lastG=performance.now();
  const empty=()=>{board=[];for(let i=0;i<N*N;i++)board.push(0)};
  const addTile=()=>{
    const free=[];for(let i=0;i<N*N;i++)if(!board[i])free.push(i);
    if(!free.length)return;
    const cell=free[(Math.random()*free.length)|0];
    board[cell]=Math.random()<.9?2:4;
    tiles.push({v:board[cell],x:cell%N,y:(cell/N)|0,tx:cell%N,ty:(cell/N)|0,sc:0,fl:0,dead:false});
  };
  const reset=()=>{empty();tiles=[];score=0;alive=true;scEl.textContent='0';ov.classList.remove('visible');addTile();addTile()};
  window.restartMiniGame=reset;reset();
  const canMove=()=>{
    for(let i=0;i<N*N;i++)if(!board[i])return true;
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      const v=board[r*N+c];
      if(c<N-1&&board[r*N+c+1]===v)return true;
      if(r<N-1&&board[(r+1)*N+c]===v)return true;
    }
    return false;
  };
  const doMove=(dir)=>{
    if(!alive)return;
    const horiz=dir==='left'||dir==='right',rev=dir==='right'||dir==='down';
    const before=board.join(',');
    const plans=[];
    for(let i=0;i<N;i++){
      const idxs=[],objs=[];
      for(let k=0;k<N;k++){
        const p=rev?N-1-k:k,ix=horiz?i*N+p:p*N+i;
        idxs.push(ix);
        objs.push(tiles.find(t=>!t.dead&&t.tx===(ix%N)&&t.ty===((ix/N)|0)));
      }
      const vals=idxs.map(ix=>board[ix]);
      let slot=0,k=0;
      while(k<N){
        const v=vals[k];
        if(!v){k++;continue}
        if(k+1<N&&vals[k+1]===v){
          plans.push({t:objs[k],cell:idxs[slot],val:v*2,fl:1});
          plans.push({t:objs[k+1],cell:idxs[slot],val:v*2,fl:1,dead:true});
          score+=v*2;k+=2;
        }else{plans.push({t:objs[k],cell:idxs[slot],val:v});k++}
        slot++;
      }
    }
    empty();
    plans.forEach(p=>{
      if(!p.t)return;
      p.t.tx=p.cell%N;p.t.ty=(p.cell/N)|0;p.t.v=p.val;
      if(p.dead)p.t.dead=true;else{p.t.fl=p.fl||0;board[p.cell]=p.val}
    });
    if(board.join(',')===before)return;
    addTile();scEl.textContent=score;
    if(!canMove()){
      alive=false;
      if(score>best){best=score;setBest('ekb_2048_best',best);bsEl.textContent=best}
      const mx=Math.max.apply(null,board);
      ovT.textContent=mx>=2048?'2048! Ты легенда 🎉':losePhrases[(Math.random()*losePhrases.length)|0];
      ovS.textContent=`Счёт: ${score} • Рекорд: ${best}`;ov.classList.add('visible');
    }
  };
  const onKD=e=>{const k=e.key;
    if(k==='ArrowLeft'||k==='a'||k==='A'){e.preventDefault();doMove('left')}
    else if(k==='ArrowRight'||k==='d'||k==='D'){e.preventDefault();doMove('right')}
    else if(k==='ArrowUp'||k==='w'||k==='W'){e.preventDefault();doMove('up')}
    else if(k==='ArrowDown'||k==='s'||k==='S'){e.preventDefault();doMove('down')}
    else if((k===' '||k==='Enter')&&!alive)reset()};
  let sx=0,sy=0;
  const onPD=e=>{sx=e.clientX;sy=e.clientY};
  const onPU=e=>{const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)<22&&Math.abs(dy)<22)return;
    if(Math.abs(dx)>Math.abs(dy))doMove(dx>0?'right':'left');else doMove(dy>0?'down':'up')};
  addEventListener('keydown',onKD);
  vp.addEventListener('pointerdown',onPD,{passive:true});
  vp.addEventListener('pointerup',onPU,{passive:true});
  vp.tabIndex=0;vp.addEventListener('pointerdown',()=>vp.focus());
  gameCleanup=()=>{ro.disconnect();removeEventListener('keydown',onKD);vp.removeEventListener('pointerdown',onPD);vp.removeEventListener('pointerup',onPU)};
  function loop(){
    const now=performance.now(),dt=Math.min((now-lastG)/1000,.05);lastG=now;
    const size=Math.min(gw,gh)-26,cell=size/N,gap=Math.max(5,cell*.09);
    const ox=(gw-size)/2,oy=(gh-size)/2,dark=document.body.dataset.theme==='dark';
    ctx.clearRect(0,0,gw,gh);
    const bgG=ctx.createLinearGradient(0,oy,0,oy+size);
    bgG.addColorStop(0,dark?'rgba(255,255,255,.09)':'rgba(120,120,128,.16)');
    bgG.addColorStop(1,dark?'rgba(255,255,255,.04)':'rgba(120,120,128,.09)');
    ctx.fillStyle=bgG;
    rrPath(ctx,ox-gap,oy-gap,size+gap*2,size+gap*2,gap*2.2);ctx.fill();
    if(hi){ctx.strokeStyle=dark?'rgba(255,255,255,.16)':'rgba(0,0,0,.14)';ctx.lineWidth=1;rrPath(ctx,ox-gap+.5,oy-gap+.5,size+gap*2-1,size+gap*2-1,gap*2.2);ctx.stroke()}
    const bw=cell-gap;
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      ctx.fillStyle=dark?'rgba(255,255,255,.05)':'rgba(120,120,128,.1)';
      rrPath(ctx,ox+c*cell+gap/2,oy+r*cell+gap/2,bw,bw,Math.max(4,bw*.13));ctx.fill();
    }
    const ease=1-Math.exp(-18*dt);
    tiles.forEach(t=>{
      t.x+=(t.tx-t.x)*ease;t.y+=(t.ty-t.y)*ease;
      if(Math.abs(t.tx-t.x)<.004)t.x=t.tx;
      if(Math.abs(t.ty-t.y)<.004)t.y=t.ty;
      t.sc=Math.min(1,t.sc+dt*6.5);
      t.fl*=Math.exp(-7*dt);
      const pop=hi&&t.sc<1?1+Math.sin(t.sc*Math.PI)*.08:1;
      const sc=t.sc*pop;
      const cx=ox+t.x*cell+gap/2+bw/2,cy=oy+t.y*cell+gap/2+bw/2;
      ctx.save();
      ctx.globalAlpha=Math.min(1,t.sc*1.8);
      ctx.translate(cx,cy);ctx.scale(sc,sc);
      const rad=Math.max(4,bw*.13);
      ctx.fillStyle=COLORS[t.v]||'#3c3a32';
      if(hi){ctx.shadowColor='rgba(0,0,0,.28)';ctx.shadowBlur=bw*.18;ctx.shadowOffsetY=bw*.06}
      rrPath(ctx,-bw/2,-bw/2,bw,bw,rad);ctx.fill();
      ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
      if(hi){
        const gl=ctx.createLinearGradient(0,-bw/2,0,bw/2);
        gl.addColorStop(0,'rgba(255,255,255,.55)');
        gl.addColorStop(.45,'rgba(255,255,255,.06)');
        gl.addColorStop(1,'rgba(0,0,0,.12)');
        ctx.fillStyle=gl;rrPath(ctx,-bw/2,-bw/2,bw,bw,rad);ctx.fill();
      }
      if(t.fl>.02){ctx.fillStyle=`rgba(255,255,255,${(t.fl*.6).toFixed(3)})`;rrPath(ctx,-bw/2,-bw/2,bw,bw,rad);ctx.fill()}
      ctx.fillStyle=t.v<=4?(dark?'#1c1c1e':'#776e65'):'#f9f6f2';
      ctx.font=`700 ${Math.max(11,bw*(String(t.v).length>2?.32:.44))}px Unbounded,Inter,sans-serif`;
      ctx.textAlign='center';ctx.textBaseline='middle';
      if(hi){ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=bw*.07}
      ctx.fillText(String(t.v),0,1);
      ctx.restore();
    });
    for(let i=tiles.length-1;i>=0;i--){
      const t=tiles[i];
      if(t.dead&&Math.abs(t.tx-t.x)<.03&&Math.abs(t.ty-t.y)<.03)tiles.splice(i,1);
    }
    gameAnimId=requestAnimationFrame(loop);
  }
  gameAnimId=requestAnimationFrame(loop);
}
function initFlappy(mode){
  let gw=0,gh=0;
  const C=gameCore((w,h)=>{gw=w;gh=h;reset()});if(!C)return;
  const {ctx,vp,scEl,bsEl,ov,ovT,ovS,ro}=C;
  gw=C.gw;gh=C.gh;
  const T=FLAPPY_TUNE[mode]||FLAPPY_TUNE.normal;
  const R=15,PW=46;
  const hi=S.quality!=='low';
  let tAcc=0,trail=[];
  let countT=-1,countN=3;
  let best=getBest('ekb_flappy_best'),score=0,alive=true,by=0,vy=0,pipes=[],spT=0;
  const birdX=()=>gw*.28;
  const die=()=>{
    if(score>best){best=score;setBest('ekb_flappy_best',best);bsEl.textContent=best}
    ovT.textContent=losePhrases[Math.floor(Math.random()*losePhrases.length)];
    ovS.textContent=`Счёт: ${score} • Рекорд: ${best}`;ov.classList.add('visible');
  };
  const reset=()=>{score=0;alive=true;by=gh/2;vy=0;pipes=[];spT=.55;scEl.textContent='0';ov.classList.remove('visible');countT=0;countN=3};
  window.restartMiniGame=reset;reset();
  const jump=()=>{if(countT>=0)return;if(!alive){reset();return}vy=-340};
  const onKD=e=>{if(e.key===' '||e.key==='ArrowUp'||e.key==='w'||e.key==='W'||e.key==='Enter'){e.preventDefault();jump()}};
  const onPD=()=>jump();
  addEventListener('keydown',onKD);vp.addEventListener('pointerdown',onPD,{passive:true});
  gameCleanup=()=>{ro.disconnect();removeEventListener('keydown',onKD);vp.removeEventListener('pointerdown',onPD)};
  let prev=performance.now();
  function loop(now){
    const dt=Math.min((now-prev)/1000,.05);prev=now;tAcc+=dt;
    const dark=document.body.dataset.theme==='dark',fg=dark?'255,255,255':'28,28,30';
    const grav=1150*(1+score*T.accel*.006);
    const pipeSpeed=T.speed*(1+score*T.accel*.008);
    ctx.clearRect(0,0,gw,gh);
    if(hi){
      ctx.fillStyle=`rgba(${fg},.07)`;
      for(let i=0;i<32;i++){
        const px=((i*67+tAcc*(6+i%3*6))%(gw+40))-20;
        const py=((i*113)%(gh-24))+12;
        ctx.beginPath();ctx.arc(px,py,1.1+(i%3)*.5,0,6.283);ctx.fill();
      }
    }
    if(alive){
      if(countT>=0){
        countT+=dt;
        const prevN=countN;
        countN=3-Math.floor(countT/.62);
        if(countN<=0){countT=-1;by=gh/2;vy=0}
        else{
          if(countN!==prevN&&hi)trail.length=0;
          by=gh/2+Math.sin(countT*7)*6;
          spT=Math.max(spT,.35);
        }
      }else{
      vy+=grav*dt;by+=vy*dt;
      if(by<R){by=R;vy=0}
      if(by>gh-R){alive=false;die()}
      if((spT-=dt)<=0){
        const gap=Math.max(T.gapMin,T.gap-score*T.shrink);
        const top=42+Math.random()*(gh-84-gap-30);
        pipes.push({x:gw+30,top,gap,scored:false});
        spT=Math.max(.95,T.spawn-score*.012);
      }
      const bx=birdX();
      for(let i=pipes.length-1;i>=0;i--){
        const p=pipes[i];p.x-=pipeSpeed*dt;
        if(!p.scored&&p.x+PW<bx){p.scored=true;score++;scEl.textContent=score}
        if(bx+R>p.x&&bx-R<p.x+PW&&(by-R<p.top||by+R>p.top+p.gap)){alive=false;die()}
        if(p.x<-70)pipes.splice(i,1);
      }
      if(hi){trail.push({x:bx,y:by,a:1});if(trail.length>7)trail.shift();trail.forEach(t=>{t.x-=pipeSpeed*dt*.7;t.a*=.86})}
      }
    }
    pipes.forEach(p=>{
      if(hi){
        const pg=ctx.createLinearGradient(p.x,0,p.x+PW,0);
        pg.addColorStop(0,`rgba(${fg},.34)`);pg.addColorStop(.5,`rgba(${fg},.22)`);pg.addColorStop(1,`rgba(${fg},.13)`);
        ctx.fillStyle=pg;
        rrPath(ctx,p.x,-12,PW,p.top+12,7);ctx.fill();
        rrPath(ctx,p.x,p.top+p.gap,PW,gh-(p.top+p.gap)+12,7);ctx.fill();
        ctx.fillStyle=`rgba(${fg},.4)`;
        rrPath(ctx,p.x-3,p.top-9,PW+6,10,4);ctx.fill();
        rrPath(ctx,p.x-3,p.top+p.gap-1,PW+6,10,4);ctx.fill();
        ctx.fillStyle=`rgba(${fg},.12)`;
        ctx.fillRect(p.x+PW*.62,-12,2.5,p.top+12);ctx.fillRect(p.x+PW*.62,p.top+p.gap,2.5,gh-(p.top+p.gap)+12);
      }else{
        ctx.fillStyle=`rgba(${fg},.26)`;
        rrPath(ctx,p.x,-12,PW,p.top+12,7);ctx.fill();
        rrPath(ctx,p.x,p.top+p.gap,PW,gh-(p.top+p.gap)+12,7);ctx.fill();
      }
    });
    if(hi){
      const grd=ctx.createLinearGradient(0,gh-3,0,gh);
      grd.addColorStop(0,`rgba(${fg},.02)`);grd.addColorStop(1,`rgba(${fg},.34)`);
      ctx.fillStyle=grd;ctx.fillRect(0,gh-3,gw,3);
    }else{
      ctx.strokeStyle=`rgba(${fg},.16)`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,gh-2);ctx.lineTo(gw,gh-2);ctx.stroke();
    }
    const bx=birdX();
    if(hi){
      trail.forEach(t=>{ctx.fillStyle=`rgba(${fg},${.16*t.a})`;ctx.beginPath();ctx.arc(t.x,t.y,R*.82*t.a,0,6.283);ctx.fill()});
      const tilt=Math.max(-.5,Math.min(.65,vy/900));
      const flap=Math.sin(tAcc*16)*.7;
      ctx.save();
      ctx.translate(bx,by);ctx.rotate(tilt);
      ctx.save();ctx.translate(-R*.25,-R*.1);ctx.rotate(-.35+flap*.55);
      ctx.fillStyle=dark?'rgba(255,255,255,.78)':'rgba(28,28,30,.78)';
      ctx.beginPath();ctx.ellipse(-R*.45,0,R*.72,R*.36,0,0,6.283);ctx.fill();
      ctx.fillStyle=dark?'rgba(255,255,255,.4)':'rgba(28,28,30,.4)';
      ctx.beginPath();ctx.ellipse(-R*.62,-R*.1,R*.5,R*.2,-.25,0,6.283);ctx.fill();
      ctx.restore();
      ctx.fillStyle=dark?'rgba(255,170,90,.95)':'rgba(215,120,40,.95)';
      ctx.beginPath();ctx.moveTo(R*.72,-R*.18);ctx.lineTo(R*1.5,0);ctx.lineTo(R*.72,R*.3);ctx.closePath();ctx.fill();
      const bg=ctx.createRadialGradient(-R*.35,-R*.45,R*.15,0,0,R*1.25);
      bg.addColorStop(0,dark?'#ffffff':'#3a3a3e');
      bg.addColorStop(.6,dark?'rgba(255,255,255,.92)':'rgba(28,28,30,.95)');
      bg.addColorStop(1,dark?'rgba(220,225,255,.6)':'rgba(28,28,30,.75)');
      ctx.fillStyle=bg;ctx.beginPath();ctx.arc(0,0,R,0,6.283);ctx.fill();
      ctx.fillStyle=dark?'rgba(255,190,120,.18)':'rgba(255,190,120,.3)';
      ctx.beginPath();ctx.ellipse(-R*.1,R*.4,R*.55,R*.34,0,0,6.283);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(R*.42,-R*.3,R*.34,0,6.283);ctx.fill();
      ctx.fillStyle=dark?'#070709':'#1c1c1e';ctx.beginPath();ctx.arc(R*.5,-R*.3,R*.17,0,6.283);ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.95)';ctx.beginPath();ctx.arc(R*.56,-R*.36,R*.06,0,6.283);ctx.fill();
      ctx.strokeStyle=dark?'rgba(255,255,255,.5)':'rgba(28,28,30,.5)';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.arc(0,0,R-.6,0,6.283);ctx.stroke();
      ctx.restore();
    }else{
      ctx.fillStyle=`rgba(${fg},.95)`;ctx.beginPath();ctx.arc(bx,by,R,0,6.283);ctx.fill();
      ctx.fillStyle=`rgba(${fg},.4)`;ctx.beginPath();ctx.arc(bx+4,by-3,2.6,0,6.283);ctx.fill();
    }
    if(countT>=0){
      const n=Math.max(1,countN),seg=countT%(.62)/.62;
      const ease=1-Math.pow(1-Math.min(1,seg*2.2),3);
      const alpha=seg>.75?1-(seg-.75)/.25:1;
      ctx.save();
      ctx.globalAlpha=Math.max(0,alpha);
      ctx.translate(gw/2,gh*.26);
      const sc=(.6+.4*ease)*(1+seg*.12);
      ctx.scale(sc,sc);
      ctx.strokeStyle=dark?'rgba(7,7,9,.8)':'rgba(255,255,255,.8)';
      ctx.lineWidth=6;ctx.lineJoin='round';
      ctx.strokeText(String(n),0,0);
      ctx.fillStyle=dark?'#fff':'#1c1c1e';
      ctx.font='700 64px Unbounded,Inter,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      if(hi){ctx.shadowColor=dark?'rgba(255,255,255,.5)':'rgba(0,0,0,.3)';ctx.shadowBlur=18}
      ctx.fillText(String(n),0,0);
      ctx.restore();
    }
    gameAnimId=requestAnimationFrame(loop);
  }
  gameAnimId=requestAnimationFrame(loop);
}
function initTetris(mode){
  let gw=0,gh=0;
  const C=gameCore((w,h)=>{gw=w;gh=h;layout()});if(!C)return;
  const {ctx,vp,scEl,bsEl,ov,ovT,ovS,ro}=C;
  gw=C.gw;gh=C.gh;
  const COLS=10,ROWS=20;
  const SHAPES={
    I:[[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    O:[[1,1],[1,1]],
    T:[[0,1,0],[1,1,1],[0,0,0]],
    S:[[0,1,1],[1,1,0],[0,0,0]],
    Z:[[1,1,0],[0,1,1],[0,0,0]],
    J:[[1,0,0],[1,1,1],[0,0,0]],
    L:[[0,0,1],[1,1,1],[0,0,0]]
  };
  const COLORS={I:'#4dd2ff',O:'#ffd166',T:'#c396ff',S:'#78f0c8',Z:'#ff8080',J:'#7aa8ff',L:'#ffa578'};
  const KEYS=Object.keys(SHAPES);
  const T=TETRIS_TUNE[mode]||TETRIS_TUNE.normal;
  const hi=S.quality!=='low';
  let cell=14,ox=0,oy=0,boardW=0,panelX=0,panelW=0;
  const layout=()=>{
    cell=Math.max(8,Math.floor((gh-24)/ROWS));
    boardW=cell*COLS;
    panelW=Math.min(104,Math.max(56,gw*.28));
    ox=Math.round((gw-boardW-panelW-16)/2);
    oy=Math.round((gh-cell*ROWS)/2);
    panelX=ox+boardW+16;
  };
  layout();
  let grid=[],piece=null,nextKey=null,best=getBest('ekb_tetris_best'),score=0,lines=0,alive=true;
  let dropT=0,dropInt=T.start,clearing=false,clearRows=[],clearT=0,prev=performance.now();
  const emptyGrid=()=>{grid=[];for(let r=0;r<ROWS;r++)grid.push(new Array(COLS).fill(0))};
  const collides=(m,px,py)=>{
    for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++){
      if(!m[r][c])continue;
      const x=px+c,y=py+r;
      if(x<0||x>=COLS||y>=ROWS)return true;
      if(y>=0&&grid[y][x])return true;
    }
    return false;
  };
  const merge=()=>{piece.m.forEach((row,r)=>row.forEach((v,c)=>{if(v&&piece.y+r>=0)grid[piece.y+r][piece.x+c]=piece.k}))};
  const spawn=()=>{
    const k=nextKey||KEYS[(Math.random()*KEYS.length)|0];
    nextKey=KEYS[(Math.random()*KEYS.length)|0];
    const m=SHAPES[k].map(r=>r.slice());
    piece={k,m,x:((COLS-m[0].length)/2)|0,y:0};
    if(collides(piece.m,piece.x,piece.y)){alive=false;die()}
  };
  const die=()=>{
    if(score>best){best=score;setBest('ekb_tetris_best',best);bsEl.textContent=best}
    ovT.textContent=losePhrases[(Math.random()*losePhrases.length)|0];
    ovS.textContent=`Счёт: ${score} • Линий: ${lines} • Рекорд: ${best}`;
    ov.classList.add('visible');
  };
  const finishClear=()=>{
    const n=clearRows.length;
    clearRows.slice().sort((a,b)=>a-b).forEach(r=>{grid.splice(r,1);grid.unshift(new Array(COLS).fill(0))});
    lines+=n;
    score+=[0,40,100,300,1200][n]||1200;
    scEl.textContent=score;
    dropInt=Math.max(T.min,T.start-lines*T.step);
    clearRows=[];clearing=false;spawn();
  };
  const lock=()=>{
    merge();
    const full=[];
    for(let r=0;r<ROWS;r++)if(grid[r].every(v=>v))full.push(r);
    if(full.length){clearRows=full;clearT=.2;clearing=true}
    else spawn();
  };
  const reset=()=>{
    emptyGrid();score=0;lines=0;alive=true;dropT=0;dropInt=T.start;clearing=false;clearRows=[];clearT=0;
    piece=null;nextKey=null;scEl.textContent='0';ov.classList.remove('visible');spawn();
  };
  window.restartMiniGame=reset;reset();
  const move=dx=>{if(!alive||!piece||clearing)return;if(!collides(piece.m,piece.x+dx,piece.y))piece.x+=dx};
  const rotate=()=>{
    if(!alive||!piece||clearing)return;
    const m=piece.m,n=m.length,out=[];
    for(let r=0;r<n;r++){out.push([]);for(let c=0;c<n;c++)out[r].push(m[n-1-c][r])}
    if(!collides(out,piece.x,piece.y))piece.m=out;
    else if(!collides(out,piece.x-1,piece.y)){piece.x--;piece.m=out}
    else if(!collides(out,piece.x+1,piece.y)){piece.x++;piece.m=out}
  };
  const softDrop=()=>{
    if(!alive||!piece||clearing)return;
    if(!collides(piece.m,piece.x,piece.y+1))piece.y++;
    else lock();
  };
  const hardDrop=()=>{
    if(!alive||!piece||clearing)return;
    while(piece&&!collides(piece.m,piece.x,piece.y+1))piece.y++;
    lock();
  };
  const onKD=e=>{const k=e.key;
    if(k==='ArrowLeft'||k==='a'||k==='A'){e.preventDefault();move(-1)}
    else if(k==='ArrowRight'||k==='d'||k==='D'){e.preventDefault();move(1)}
    else if(k==='ArrowDown'||k==='s'||k==='S'){e.preventDefault();softDrop()}
    else if(k==='ArrowUp'||k==='w'||k==='W'){e.preventDefault();rotate()}
    else if(k===' '){e.preventDefault();if(!alive)reset();else hardDrop()}
    else if(k==='Enter'&&!alive)reset()};
  addEventListener('keydown',onKD);
  let sx=0,sy=0;
  const onPD=e=>{sx=e.clientX;sy=e.clientY};
  const onPU=e=>{const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)<18&&Math.abs(dy)<18){rotate();return}
    if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);
    else if(dy>0)softDrop()};
  vp.addEventListener('pointerdown',onPD,{passive:true});
  vp.addEventListener('pointerup',onPU,{passive:true});
  gameCleanup=()=>{ro.disconnect();removeEventListener('keydown',onKD);vp.removeEventListener('pointerdown',onPD);vp.removeEventListener('pointerup',onPU)};
  const cellRect=(x,y,w,color,alpha)=>{
    const rad=Math.max(2,w*.2);
    ctx.globalAlpha=alpha;
    ctx.fillStyle=color;
    if(hi){ctx.shadowColor=color;ctx.shadowBlur=w*.5}
    rrPath(ctx,x+1,y+1,w-2,w-2,rad);ctx.fill();
    ctx.shadowColor='transparent';ctx.shadowBlur=0;
    if(hi&&w>7){
      const gl=ctx.createLinearGradient(x,y,x,y+w);
      gl.addColorStop(0,'rgba(255,255,255,.5)');
      gl.addColorStop(.5,'rgba(255,255,255,.06)');
      gl.addColorStop(1,'rgba(0,0,0,.14)');
      ctx.fillStyle=gl;rrPath(ctx,x+1,y+1,w-2,w-2,rad);ctx.fill();
    }
    ctx.globalAlpha=1;
  };
  function loop(now){
    const dt=Math.min((now-prev)/1000,.05);prev=now;
    const dark=document.body.dataset.theme==='dark';
    ctx.clearRect(0,0,gw,gh);
    const fw=boardW,fh=cell*ROWS;
    const frameG=ctx.createLinearGradient(0,oy,0,oy+fh);
    frameG.addColorStop(0,dark?'rgba(255,255,255,.07)':'rgba(120,120,128,.14)');
    frameG.addColorStop(1,dark?'rgba(255,255,255,.03)':'rgba(120,120,128,.07)');
    ctx.fillStyle=frameG;
    rrPath(ctx,ox-7,oy-7,fw+14,fh+14,12);ctx.fill();
    if(hi){
      ctx.strokeStyle=dark?'rgba(255,255,255,.2)':'rgba(0,0,0,.12)';
      ctx.lineWidth=1;rrPath(ctx,ox-6.5,oy-6.5,fw+13,fh+13,12);ctx.stroke();
    }
    ctx.strokeStyle=dark?'rgba(255,255,255,.055)':'rgba(120,120,128,.11)';ctx.lineWidth=1;
    for(let r=0;r<=ROWS;r++){ctx.beginPath();ctx.moveTo(ox,oy+r*cell);ctx.lineTo(ox+fw,oy+r*cell);ctx.stroke()}
    for(let c=0;c<=COLS;c++){ctx.beginPath();ctx.moveTo(ox+c*cell,oy);ctx.lineTo(ox+c*cell,oy+fh);ctx.stroke()}
    if(clearing){
      clearT-=dt;
      const a=Math.max(0,clearT/.2);
      clearRows.forEach(r=>{
        ctx.fillStyle=`rgba(255,255,255,${(a*.85).toFixed(3)})`;
        rrPath(ctx,ox+1,oy+r*cell+1,fw-2,cell-2,Math.max(2,cell*.2));ctx.fill();
      });
      if(clearT<=0)finishClear();
    }else if(alive){
      if((dropT+=dt)>=dropInt){dropT=0;softDrop()}
    }
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
      const v=grid[r][c];
      if(v)cellRect(ox+c*cell,oy+r*cell,cell,COLORS[v]||'#8fb4ff',.92);
    }
    if(piece&&alive&&hi){
      let gy=piece.y;
      while(!collides(piece.m,piece.x,gy+1))gy++;
      if(gy>piece.y){
        ctx.save();ctx.setLineDash([3,3]);
        ctx.strokeStyle=dark?'rgba(255,255,255,.34)':'rgba(0,0,0,.28)';ctx.lineWidth=1.4;
        piece.m.forEach((row,r)=>row.forEach((v,c)=>{
          if(v&&gy+r>=0)rrPath(ctx,ox+(piece.x+c)*cell+2,oy+(gy+r)*cell+2,cell-4,cell-4,Math.max(2,cell*.2)),ctx.stroke();
        }));
        ctx.restore();
      }
    }
    if(piece&&!clearing)piece.m.forEach((row,r)=>row.forEach((v,c)=>{
      if(!v)return;
      const y=piece.y+r;
      if(y>=0)cellRect(ox+(piece.x+c)*cell,oy+y*cell,cell,COLORS[piece.k]||'#8fb4ff',1);
    }));
    const px=panelX,py=oy+6,pw=panelW;
    ctx.fillStyle=dark?'rgba(255,255,255,.06)':'rgba(120,120,128,.12)';
    rrPath(ctx,px,py,pw,cell*4.4,12);ctx.fill();
    if(hi){ctx.strokeStyle=dark?'rgba(255,255,255,.16)':'rgba(0,0,0,.1)';ctx.lineWidth=1;rrPath(ctx,px+.5,py+.5,pw-1,cell*4.4-1,12);ctx.stroke()}
    ctx.fillStyle=dark?'rgba(255,255,255,.5)':'rgba(60,60,67,.6)';
    ctx.font=`600 ${Math.max(7,Math.min(10,cell*.55))}px Unbounded,Inter,sans-serif`;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText('ДАЛЬШЕ',px+pw/2,py+cell*.85);
    if(nextKey){
      const m=SHAPES[nextKey],mc=Math.max(5,Math.min(cell*.62,14));
      const w=m[0].length*mc,h=m.length*mc;
      const sx0=px+(pw-w)/2,sy0=py+cell*1.4+(cell*2.2-h)/2;
      m.forEach((row,r)=>row.forEach((v,c)=>{
        if(v)cellRect(sx0+c*mc,sy0+r*mc,mc,COLORS[nextKey]||'#8fb4ff',.95);
      }));
    }
    const ly=py+cell*4.4+10;
    ctx.fillStyle=dark?'rgba(255,255,255,.5)':'rgba(60,60,67,.6)';
    ctx.font=`600 ${Math.max(7,Math.min(10,cell*.55))}px Unbounded,Inter,sans-serif`;
    ctx.fillText('ЛИНИИ',px+pw/2,ly+cell*.5);
    ctx.fillStyle=dark?'#fff':'#1c1c1e';
    ctx.font=`700 ${Math.max(11,Math.min(20,cell*.95))}px Unbounded,Inter,sans-serif`;
    ctx.fillText(String(lines),px+pw/2,ly+cell*1.6);
    gameAnimId=requestAnimationFrame(loop);
  }
  gameAnimId=requestAnimationFrame(loop);
}
