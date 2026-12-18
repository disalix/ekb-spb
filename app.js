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
      const idx=next++;
      const tr=tracks[idx];
      if(idx>=2){tr.preloadQueued=true;continue}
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
  for(let k=0;k<2;k++)worker();
}
let curTrack=0,musicVol=.75,isPlaying=false,trackPos=0,stepIdx=-1,isSeeking=false;
let audioCtx=null,analyser=null,anBuf=null;
// EQ: 5-band parametric equalizer
const EQ_BANDS=[
  {freq:60,gain:0,type:'lowshelf',label:'Bass'},
  {freq:230,gain:0,type:'peaking',label:'LowMid'},
  {freq:910,gain:0,type:'peaking',label:'Mid'},
  {freq:3600,gain:0,type:'peaking',label:'Pres.'},
  {freq:12000,gain:0,type:'highshelf',label:'Treb.'}
];
let eqFilters=null,bassBoost=null,eqEnabled=false;
// Gain range for every band: -20..+20 dB in 1 dB steps.
const EQ_MAX=20;
const EQ_PRESETS={
  'Ровный':[0,0,0,0,0],
  'Басс+':[20,10,0,0,4],
  'Зал':[4,0,3,4,7],
  'Голос':[-4,0,7,5,-3],
  'Рок':[8,3,-1,4,8]
};
function initEQ(){
  if(eqFilters||!audioCtx)return;
  eqFilters=EQ_BANDS.map((b,i)=>{
    const f=audioCtx.createBiquadFilter();
    f.type=b.type;f.frequency.value=b.freq;
    // Keep gains the user already set before audio was wired up.
    f.gain.value=b.gain||0;
    if(b.type==='peaking'){f.Q.value=1.2}
    if(b.type==='lowshelf'){f.Q.value=.7}
    if(b.type==='lowshelf'||b.type==='highshelf'){f.frequency.value=b.freq}
    return f;
  });
  // Extra bass shaker after the 5-band chain: it follows the bass slider and
  // adds up to +8 dB on top, so the bass really hits hard.
  bassBoost=audioCtx.createBiquadFilter();
  bassBoost.type='lowshelf';bassBoost.frequency.value=55;bassBoost.Q.value=.7;bassBoost.gain.value=0;
  bassBoost.connect(analyser);
}
function chainEQ(){
  if(!eqFilters||!analyser)return;
  // Disconnect old chain if exists
  try{eqFilters[0].disconnect()}catch(e){}
  // Chain: filter0 → ... → filter4 → bassBoost → analyser
  for(let i=0;i<eqFilters.length-1;i++) eqFilters[i].connect(eqFilters[i+1]);
  eqFilters[eqFilters.length-1].connect(bassBoost||analyser);
}
// Reconnect the live source into the filter chain when the EQ panel is
// opened for the first time. Without this the filters are created but the
// source stays wired straight to the analyser, so EQ (and bass) does nothing.
function ensureEQWired(){
  const a=getMp3(tracks[curTrack]);
  if(!a)return;
  // Builds the AudioContext / filters on first use, then routes the current
  // source through the EQ chain so bass and presets actually change the sound.
  if(!attachAnalyser(a))return;
  if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
  if(!a._src||!eqFilters)return;
  try{
    a._src.disconnect();
    a._src.connect(eqFilters[0]);
    chainEQ();
  }catch(e){}
}
function setEQBand(i,gain){
  if(!eqFilters)return;
  eqFilters[i].gain.value=gain;
  EQ_BANDS[i].gain=gain;
  // The extra shaker follows the bass band so boosts really punch.
  // Capped at +8 dB so a +20 dB bass boost does not clip the signal.
  if(bassBoost)bassBoost.gain.value=Math.min(8,i===0?Math.max(0,gain)*.65:Math.max(0,EQ_BANDS[0].gain)*.65);
}
function applyEQPreset(name){
  const vals=EQ_PRESETS[name];if(!vals)return;
  vals.forEach((g,i)=>setEQBand(i,g));
  // Update UI sliders
  const panel=document.getElementById('eqPanel');
  if(panel){
    panel.querySelectorAll('.eq-band input[type=range]').forEach((sl,i)=>{
      sl.value=vals[i];sl.style.setProperty('--p',((vals[i]+EQ_MAX)/(EQ_MAX*2)*100).toFixed(1)+'%');
    });
    panel.querySelectorAll('.eq-val').forEach((el,i)=>{el.textContent=(vals[i]>0?'+':'')+vals[i]+' dB'});
    panel.querySelectorAll('.eq-preset').forEach(b=>{b.classList.toggle('on',b.textContent===name)});
  }
}
function resetEQ(){
  EQ_BANDS.forEach((_,i)=>setEQBand(i,0));
  const panel=document.getElementById('eqPanel');
  if(panel){
    panel.querySelectorAll('.eq-band input[type=range]').forEach(sl=>{sl.value=0;sl.style.setProperty('--p','50%')});
    panel.querySelectorAll('.eq-val').forEach(el=>{el.textContent='0 dB'});
    panel.querySelectorAll('.eq-preset').forEach(b=>b.classList.remove('on'));
  }
}
function attachAnalyser(a){
  // On file:// the audio element is treated as cross-origin, so routing it
  // through Web Audio silences playback. Keep native audio there instead.
  if(location.protocol==='file:')return false;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    if(!audioCtx){audioCtx=new AC();analyser=audioCtx.createAnalyser();analyser.fftSize=512;analyser.smoothingTimeConstant=.78;anBuf=new Uint8Array(analyser.fftSize);analyser.connect(audioCtx.destination)}
    if(!a._src){
      a._src=audioCtx.createMediaElementSource(a);
      // Init EQ filters and chain: src → eq → analyser → destination
      initEQ();
      if(eqFilters){a._src.connect(eqFilters[0]);chainEQ();}
      else{a._src.connect(analyser)}
    }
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
// Russian plural for counters like "23 трека".
const plural=(n,one,few,many)=>{const a=Math.abs(n)%100,b=a%10;if(a>10&&a<20)return many;if(b>1&&b<5)return few;if(b===1)return one;return many};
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
const ICON_EQ='<svg viewBox="0 0 24 24"><path d="M5 4v16M9.5 8v8M14 3v18M18.5 9v6"/></svg>';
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
  const a=getMp3(tracks[i]);a.currentTime=0;a.volume=musicVol;a.preload='auto';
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
const MUSIC_PHRASES=['Отдыхай','Расслабься','Просто дыши','Ты в порядке','Никуда не спеши','Побудь здесь','Всё идёт как надо','Ты справляешься','Пусть будет тихо','Слушай себя','Ты дома','Можно не думать','Ты не одна','Это время для тебя','Позволь себе паузу','Ты важнее дел','Всё подождёт','Дыши глубже','Просто будь','Ты уже достаточно сделала'];
let phraseTimer=null,phraseIdx=0;
function stopPhraseRotator(){if(phraseTimer){clearInterval(phraseTimer);phraseTimer=null}}
function startPhraseRotator(){
  stopPhraseRotator();
  phraseIdx=Math.floor(Math.random()*MUSIC_PHRASES.length);
  const first=document.getElementById('musicPhrase');
  if(first)first.textContent=MUSIC_PHRASES[phraseIdx];
  phraseTimer=setInterval(()=>{
    const el=document.getElementById('musicPhrase');
    if(!el){stopPhraseRotator();return}
    el.classList.add('out');
    setTimeout(()=>{
      const e2=document.getElementById('musicPhrase');
      if(!e2)return;
      phraseIdx=(phraseIdx+1)%MUSIC_PHRASES.length;
      e2.textContent=MUSIC_PHRASES[phraseIdx];
      requestAnimationFrame(()=>e2.classList.remove('out'));
    },1150);
  },7200);
}
window.openMusicMenu=()=>{
  transitionCard(()=>{
    const tr=tracks[curTrack];
    const list=tracks.map((t,i)=>`<button id="tB_${i}" class="track-btn ${i===curTrack?'active':''}" onclick="selectTrack(${i})"><span class="track-title">${t.title}<span class="opt-sub">${t.sub}</span></span><span id="tS_${i}" class="track-sub">${i===curTrack?(isPlaying?'Играет':'Выбран'):(t.dur?fmtTime(t.dur):'—')}</span></button>`).join('');
    // Fit the player into the viewport so the bottom buttons are never cut off.
    card.classList.add('music-mode');
    card.innerHTML=`<div class="music-panel"><div class="step-badge">Плеер · ${tracks.length} ${plural(tracks.length,'трек','трека','треков')}</div><h2 class="music-phrase" id="musicPhrase">${MUSIC_PHRASES[phraseIdx]||MUSIC_PHRASES[0]}</h2><div class="track-wrap"><div class="track-scroll" id="trackScroll"><div class="track-list">${list}</div></div></div><div class="music-controls"><div class="now-playing ${isPlaying?'playing':''}" id="mNow"><span class="np-bars"><i></i><i></i><i></i><i></i></span><div class="np-text"><span class="np-title" id="mNowTitle">${tr.title}</span><span class="np-sub" id="mNowSub">${tr.sub}</span></div></div><div><input type="range" id="mSeek" class="glass-slider" min="0" max="${tr.dur||0}" step="0.1" value="${trackPos}" oninput="onSeekIn(this.value)" onchange="onSeekCh(this.value)"><div class="time-row"><span id="mCur">${fmtTime(trackPos)}</span><span id="mDur">${fmtTime(tr.dur)}</span></div></div><div class="transport-row"><button id="mRepeat" class="t-btn side ${repeatMode>0?'on':''}" onclick="cycleRepeat()" aria-label="Повтор" title="Повтор">${repeatMode===2?ICON_REPEAT_ONE:ICON_REPEAT}</button><button class="t-btn" onclick="prevTrack()" aria-label="Назад">${ICON_PREV}</button><button id="mToggle" class="t-btn main" onclick="toggleMusic()" aria-label="Плей/пауза">${isPlaying?ICON_PAUSE:ICON_PLAY}</button><button class="t-btn" onclick="nextTrack()" aria-label="Вперёд">${ICON_NEXT}</button><button class="t-btn side" onclick="randomTrack()" aria-label="Случайный трек" title="Случайная песня">${ICON_SHUFFLE}</button></div><div class="volume-row"><span>Громкость</span><input type="range" class="glass-slider" min="0" max="1" step="0.01" value="${musicVol}" oninput="setVol(this.value)"></div></div><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div><input type="file" id="songPick" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" multiple hidden onchange="addSongs(this.files)"></div>`;
    const a=getMp3(tr);if(a&&a.duration)tr.dur=a.duration;
    const sc=document.getElementById('trackScroll');
      if(sc){
        const list=sc.querySelector('.track-list');
        const ghosts=[];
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
    startPhraseRotator();
    showEQUI();
    // Start buffering the first songs only now, after the player is on screen.
    setTimeout(preloadAll,700);
  });
};
// === EQ UI: side button + panel ===
let eqPanelOpen=false;
function showEQUI(){
  let btn=document.getElementById('eqToggle');
  if(!btn){
    btn=document.createElement('button');
    btn.id='eqToggle';btn.className='eq-toggle in-panel visible pulse';
    btn.setAttribute('aria-label','Эквалайзер');
    btn.title='Эквалайзер';
    btn.innerHTML=ICON_EQ;
    btn.onclick=toggleEQPanel;
  }
  // The EQ button lives right next to the track list, where the user pointed.
  const wrap=document.querySelector('.music-panel .track-wrap');
  if(wrap&&btn.parentElement!==wrap)wrap.appendChild(btn);
  else if(!wrap&&!btn.parentElement)document.body.appendChild(btn);
  btn.classList.add('visible','pulse');
  // Create panel if not exists
  if(!document.getElementById('eqPanel')){
    const panel=document.createElement('div');
    panel.id='eqPanel';panel.className='eq-panel';
    let html='<div class="eq-head"><h4>Эквалайзер</h4><button class="eq-close" onclick="toggleEQPanel()" aria-label="Закрыть" title="Закрыть">✕</button></div><div class="eq-bands">';
    EQ_BANDS.forEach((b,i)=>{
      html+=`<div class="eq-band"><label>${b.label}</label><input type="range" min="-${EQ_MAX}" max="${EQ_MAX}" step="1" value="0" data-band="${i}" oninput="onEQSlide(this)" style="--p:50%"><span class="eq-val">0 dB</span></div>`;
    });
    html+='</div><div class="eq-presets">';
    Object.keys(EQ_PRESETS).forEach(name=>{
      html+=`<button class="eq-preset" onclick="applyEQPreset('${name}')">${name}</button>`;
    });
    html+='</div><button class="eq-reset" onclick="resetEQ()">Сбросить</button>';
    panel.innerHTML=html;
    document.body.appendChild(panel);
  }
}
function hideEQUI(){
  const btn=document.getElementById('eqToggle');
  const panel=document.getElementById('eqPanel');
  if(btn){btn.classList.remove('visible','pulse','open')}
  if(panel){panel.classList.remove('open')}
  eqPanelOpen=false;
}
function toggleEQPanel(){
  const panel=document.getElementById('eqPanel');
  const btn=document.getElementById('eqToggle');
  if(!panel||!btn)return;
  ensureEQWired();
  eqPanelOpen=!eqPanelOpen;
  panel.classList.toggle('open',eqPanelOpen);
  btn.classList.toggle('open',eqPanelOpen);
  if(eqPanelOpen){btn.classList.remove('pulse')}
  else{btn.classList.add('pulse')}
}
window.onEQSlide=function(el){
  const i=Number(el.dataset.band);
  const v=Math.round(Number(el.value));
  el.value=v;
  el.style.setProperty('--p',((v+EQ_MAX)/(EQ_MAX*2)*100).toFixed(1)+'%');
  const valEl=el.parentElement.querySelector('.eq-val');
  if(valEl)valEl.textContent=(v>0?'+':'')+v+' dB';
  setEQBand(i,v);
  // Deselect presets
  const panel=document.getElementById('eqPanel');
  if(panel)panel.querySelectorAll('.eq-preset').forEach(b=>b.classList.remove('on'));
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
  const step=low?19:10;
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
        // Same RGB with zero alpha at the edge: mixing toward black would
        // leave a dark halo ring around the pointer glow.
        g.addColorStop(0,dark?'rgba(255,255,255,.055)':'rgba(255,255,255,.34)');
        g.addColorStop(1,'rgba(255,255,255,0)');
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
})();
let busy=false;
const card=document.getElementById('card'),wait=ms=>new Promise(r=>setTimeout(r,reduceMotion?0:ms));
// The brand title sits above the card and is only shown in the main menu.
const brandTitle=document.getElementById('brandTitle');
if(brandTitle){
  const syncBrand=()=>document.body.classList.toggle('menu-mode',!!card.querySelector('.start-menu'));
  new MutationObserver(syncBrand).observe(card,{childList:true,subtree:true});
  syncBrand();
}
card.addEventListener('animationend',e=>{if(e.target===card)card.classList.remove('intro')});
function prepareReveal(){
  let i=0;
  Array.from(card.children).forEach(el=>{
    if(el.classList.contains('options')||el.classList.contains('start-menu')||el.classList.contains('music-panel')||el.classList.contains('s-group')||el.classList.contains('upd-list'))Array.from(el.children).forEach(c=>{c.classList.add('rv');c.style.setProperty('--i',i++)});
    else{el.classList.add('rv');el.style.setProperty('--i',i++)}
  });
}
async function transitionCard(renderFn,holdMs=0,makeCompact=false){
  if(busy)return;busy=true;
  stopPhraseRotator();
  try{
    if(holdMs)await wait(holdMs);
    const startRect=card.getBoundingClientRect();
    card.style.width=startRect.width+'px';card.style.height=startRect.height+'px';
    card.classList.remove('intro','enter');card.classList.add('leaving');
    const hiQ=S.quality!=='low';
    await wait(hiQ?330:200);
    makeCompact?card.classList.add('compact'):card.classList.remove('compact');
    card.classList.remove('music-mode');
    card.style.transition='none';
    card.style.width=makeCompact?'270px':'';
    card.style.height='auto';
    renderFn();prepareReveal();
    const endRect=card.getBoundingClientRect();
    card.style.width=startRect.width+'px';card.style.height=startRect.height+'px';
    void card.offsetHeight;
    card.style.transition='';card.style.width=endRect.width+'px';card.style.height=endRect.height+'px';
    card.classList.add('enter');card.classList.remove('leaving');
    await wait(hiQ?780:520);
    card.style.width='';card.style.height='';
  }finally{busy=false}
  const inp=document.getElementById('pvzInput');if(inp)inp.focus();
}
const MB_ICONS={
  tests:'<svg viewBox="0 0 24 24"><path d="M12 3.2l1.7 4.3 4.3 1.7-4.3 1.7L12 15.2l-1.7-4.3L6 9.2l4.3-1.7L12 3.2z"/><path d="M18.4 15.1l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9.9-2.2z"/></svg>',
  games:'<svg viewBox="0 0 24 24"><path d="M7.6 7.2h8.8a4.4 4.4 0 0 1 4.3 3.5l.7 4.1a2.4 2.4 0 0 1-4.1 2.2l-1.6-1.6H8.3L6.7 17a2.4 2.4 0 0 1-4.1-2.2l.7-4.1a4.4 4.4 0 0 1 4.3-3.5z"/><path d="M7.4 10.4v2.6M6.1 11.7h2.6"/><circle cx="16.3" cy="11.2" r=".85" fill="currentColor" stroke="none"/><circle cx="18.2" cy="13.1" r=".85" fill="currentColor" stroke="none"/></svg>',
  music:'<svg viewBox="0 0 24 24"><path d="M9.4 17.6V6.2l8.2-1.8v9.3"/><circle cx="7.1" cy="18.2" r="2.3"/><circle cx="15.3" cy="16.4" r="2.3"/></svg>',
  tiktok:'<svg viewBox="0 0 24 24"><path d="M14.2 3.5v9.9a3.7 3.7 0 1 1-3.7-3.7"/><path d="M14.2 5.2c.6 1.9 2.1 3.2 4.3 3.4"/></svg>',
  settings:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.9"/><path d="M12 3.4v2.3M12 18.3v2.3M4.9 12H2.6M21.4 12h-2.3M6.7 6.7 5.1 5.1M18.9 18.9l-1.6-1.6M6.7 17.3l-1.6 1.6M18.9 5.1l-1.6 1.6"/></svg>'
};
const menuHTML=`<div class="start-menu"><button class="liquid-btn" onclick="openTests()"><span class="mb-ico">${MB_ICONS.tests}</span><span class="mb-label">Тесты</span></button><button class="liquid-btn" onclick="openGames()"><span class="mb-ico">${MB_ICONS.games}</span><span class="mb-label">Игры</span></button><button class="liquid-btn" onclick="openMusicMenu()"><span class="mb-ico">${MB_ICONS.music}</span><span class="mb-label">Музыка</span></button><button class="liquid-btn" onclick="openTikTok()"><span class="mb-ico">${MB_ICONS.tiktok}</span><span class="mb-label">Тик Ток</span></button><button class="liquid-btn" onclick="openSettings()"><span class="mb-ico">${MB_ICONS.settings}</span><span class="mb-label">Настройки</span></button></div>`;
window.returnToMenu=()=>{
  stopGameLoop();curTest=null;hideEQUI();stopPhraseRotator();
  card.classList.remove('tt-mode');
  transitionCard(()=>{card.innerHTML=menuHTML},0,true);
};
const TESTS=[
{icon:'✨',title:'Какая ты по вайбу?',sub:'твоя атмосфера и энергия',
 qs:[
  {q:'Идеальный вечер для тебя выглядит так:',o:[['Тихо дома, при свечах и своим пледом',2],['Тусовка до утра с людьми',0],['Прогулка по городу одной',3],['Киного марафон с вкусняшками',1]]},
  {q:'Какое время суток твоё?',o:[['Ночь, когда все спят',0],['Рассвет',3],['Тёплый летний день',1],['Поздний вечер',2]]},
  {q:'Друзья описали бы тебя одним словом:',o:[['Тёплая',2],['Яркая',0],['Глубокая',3],['Лёгкая',1]]},
  {q:'Что тебя заряжает больше всего:',o:[['Музыка в наушниках',3],['Новые места',0],['Близкие люди',2],['Красивый закат',1]]},
  {q:'Твой стиль в одежде:',o:[['Уютное и мягкое',2],['Чёрное и стильное',0],['Светлое и нежное',1],['Что-то странное и интересное',3]]},
  {q:'Как ты относишься к вниманию?',o:[['Люблю быть в центре',0],['Лучше один на один',2],['Спокойно, но не люблю',3],['Приятно, если по-доброму',1]]},
  {q:'Твой любимый напиток вечером:',o:[['Что-то тёплое и простое',2],['Кофе, даже ночью',0],['Вода, ничего лишнего',3],['Что-то вкусное и сладкое',1]]},
  {q:'Что ты делаешь, когда грустно:',o:[['Слушаю музыку громче',3],['Пишу кому-то',2],['Иду гулять одна',0],['Прячусь и жду',1]]}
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
  {q:'Музыка для тебя — это:',o:[['Способ понять себя',2],['Воспоминания',1],['Энергия и драйв',0],['Воздух, без которого никак',3]]},
  {q:'Ты поёшь вместе с треком?',o:[['Всегда, если никто не слышит',2],['Только припев',1],['Никогда',3],['Громко и не стесняясь',0]]},
  {q:'Старая песня из детства:',o:[['Сразу возвращает в прошлое',1],['Слушаю с улыбкой',2],['Не включаю, больно',3],['Не помню таких',0]]},
  {q:'Новый трек от любимого артиста:',o:[['Слушаю сразу и весь день',0],['Жду подходящего момента',2],['Слушаю один раз и откладываю',3],['Смотрю, что скажут другие',1]]}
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
  {q:'Как ты проявляешь любовь к другу?',o:[['Помогаю делом',0],['Помню всё важное',2],['Шучу и подкалываю',1],['Просто всегда рядом',3]]},
  {q:'Друг рассказал чужой секрет. Ты:',o:[['Забуду сразу',2],['Расскажу только самому близкому',0],['Не стану слушать такое',1],['Промолчу и запомню',3]]},
  {q:'Тебе нужно побыть одной:',o:[['Просто исчезаю на день',2],['Говорю прямо',1],['Придумываю отговорку',0],['Молчу и терплю',3]]},
  {q:'Дружба на расстоянии:',o:[['Не для меня',0],['Работает, если есть доверие',2],['Сложно, но можно',1],['Спокойно, я так живу',3]]}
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
  {q:'Твоя мечта об отношениях:',o:[['Дом, тепло, свой человек',2],['Чтобы кружило голову',0],['Чтобы понимали и уважали',3],['Просто чтобы было по-настоящему',1]]},
  {q:'Ревность для тебя:',o:[['Показатель любви',0],['Недопустима',3],['Немного можно',1],['Спокойно отношусь',2]]},
  {q:'Первый шаг:',o:[['Сделаю сама',0],['Жду, пока он сделает',2],['Намекну',1],['Мне всё равно',3]]},
  {q:'Ты готова к отношениям сейчас?',o:[['Да, очень',0],['Не знаю',2],['Нет, мне хорошо одной',3],['Хочу, но боюсь',1]]}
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
  {q:'Твой стиль отдыха в целом:',o:[['Активный',0],['Комфортный',2],['Атмосферный',1],['Внутренний',3]]},
  {q:'Выходной закончился, а ты:',o:[['Готова к неделе',0],['Хочу ещё один',2],['Не заметила, как прошёл',1],['Отдохнула внутри',3]]},
  {q:'Идеальная погода для прогулки:',o:[['Яркое солнце',0],['Пасмурно и прохладно',2],['Дождь',3],['Что-то мягкое и нейтральное',1]]},
  {q:'Ты выходишь из дома:',o:[['Сразу, как решила',0],['Собираюсь долго',1],['Только если есть повод',3],['Когда захочется',2]]}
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
  {q:'Какая ты в конфликте?',o:[['Иду напролом',0],['Ухожу, чтобы не наговорить',3],['Пытаюсь договориться',2],['Отшучиваюсь',1]]},
  {q:'Тебе сделали замечание. Ты:',o:[['Сразу отвечаю',0],['Думаю над этим',1],['Замолкаю и ухожу в себя',3],['Слушаю и делаю по-своему',2]]},
  {q:'Что ты делаешь с чужим мнением?',o:[['Отстаиваю своё',0],['Слушаю, но решаю сама',1],['Долго переживаю',2],['Спокойно принимаю разное',3]]},
  {q:'Тебя сложно переубедить?',o:[['Очень сложно',0],['Смотря в чём',1],['Легко, если аргументы',3],['Зависит от человека',2]]}
 ],
 res:[
  {t:'Лидер',d:'Ты не умеешь отступать и не ждёшь, пока кто-то сделает за тебя. Тебя сложно сломать, а если сломали — ты собираешь себя обратно сильнее.'},
  {t:'Живая',d:'Ты умеешь быть честной даже когда это неудобно. Твоя энергия заразительная, а твои шутки спасают не один вечер.'},
  {t:'Тёплая',d:'Ты ставишь людей выше себя и умеешь слышать. Это делает тебя тем человеком, к которому идут, когда тяжело. И это большая сила.'},
  {t:'Умная',d:'Ты анализируешь, чувствуешь подтекст и видишь людей насквозь. Иногда это утомляет, но именно поэтому тебя так хорошо видно насквозь в ответ.'}
 ]},
{icon:'🌃',title:'Кто ты в 3 часа ночи?',sub:'твоя ночная версия',
 qs:[
  {q:'3:00. Ты не спишь, потому что:',o:[['Думаю о жизни',3],['Смотрю что-то и не могу остановиться',1],['Переписываюсь с кем-то важным',2],['Просто не хочу спать',0]]},
  {q:'Что первым делом откроешь в телефоне?',o:[['Музыку',2],['Соцсети',1],['Заметки и мысли',3],['Ничего, лежу в темноте',0]]},
  {q:'Твои мысли в это время:',o:[['Обо всём сразу',3],['О людях',2],['О будущем',1],['Ни о чём, приятная пустота',0]]},
  {q:'Захотелось есть. Что берёшь?',o:[['Что-то сладкое',1],['Чай или воду',3],['Всё, что найду',0],['Ничего, лень вставать',2]]},
  {q:'Что тебя держит awake?',o:[['Тревога',3],['Вдохновение',0],['Скука',1],['Привычка',2]]},
  {q:'Если бы кто-то написал в 3 ночи:',o:[['Ответила бы сразу',0],['Ответила, если близкий',2],['Прочитала и уснула',1],['Отключила бы звук',3]]},
  {q:'Твой ночной свет:',o:[['Экран телефона',1],['Гирлянда или лампа',2],['Только город за окном',3],['Полная темнота',0]]},
  {q:'Ночь для тебя — это:',o:[['Время побыть собой',3],['Время для творчества',0],['Побег от дня',2],['Просто время',1]]},
  {q:'Как ты обычно засыпаешь?',o:[['Когда уже не могу',0],['Под музыку или подкаст',1],['С мыслями о хорошем',2],['Резко, как выключили',3]]}
 ],
 res:[
  {t:'Ночной мыслитель',d:'Ночь — твоё личное пространство. Именно в тишине ты наконец слышишь себя и разбираешь то, что днём не успевала почувствовать. Это не бессонница, это твоё время.'},
  {t:'Ночной романтик',d:'Ты любишь ночь за атмосферу: свет, музыка, переписки, в которых больше честности, чем днём. Ты умеешь превращать обычную ночь в маленькое кино.'},
  {t:'Ночной беглец',d:'Ты не спишь, потому что день был слишком громким. Ночь для тебя — пауза, где никто ничего не требует. И это честный способ восстановиться.'},
  {t:'Ночной созерцатель',d:'Ты не страдаешь и не философствуешь — ты просто живёшь в своём ритме. Тебе хорошо в тишине и в собственном темпе, и это редкое спокойствие.'}
 ]},
{icon:'🪢',title:'Твой тип привязанности',sub:'как ты привязываешься к людям',
 qs:[
  {q:'Человек, который тебе нравится, долго не отвечает. Ты:',o:[['Придумываю худшее',3],['Спокойно жду',1],['Пишу ещё раз',0],['Отвлекаю себя',2]]},
  {q:'Когда становится слишком близко:',o:[['Хочется отойти',3],['Хочется ещё ближе',0],['Начинаю шутить и уходить от темы',1],['Смотрю, что будет',2]]},
  {q:'Тебе важно слышать «я тебя люблю»:',o:[['Постоянно',0],['Иногда, по делу',2],['Лучше делом, не словами',1],['Не особо',3]]},
  {q:'Если человек уходит из твоей жизни:',o:[['Долго не отпускает',3],['Быстро отпускаю',0],['Делаю вид, что всё равно',1],['Анализирую, что было не так',2]]},
  {q:'В ссоре ты:',o:[['Исчезаю',3],['Догоняю и решаю сразу',0],['Жду, пока он первый',1],['Говорю много и путано',2]]},
  {q:'Тебе сложнее всего:',o:[['Просить о помощи',2],['Быть одной',3],['Говорить о чувствах',1],['Доверять',0]]},
  {q:'Близкий человек занят и не пишет весь день. Внутри:',o:[['Тревога',3],['Ничего, у него своя жизнь',1],['Обида',2],['Свобода',0]]},
  {q:'Твой способ любить:',o:[['Быть рядом всегда',0],['Заботиться молча',2],['Держать дистанцию',3],['Отдавать всё',1]]}
 ],
 res:[
  {t:'Надёжная',d:'Ты умеешь быть близко и не терять себя. Тебе не страшно просить и не страшно отпускать. Это самая спокойная и самая устойчивая форма привязанности.'},
  {t:'Тревожная',d:'Ты любишь сильно и внимательно следишь за каждым сигналом. Тебе нужно больше подтверждений, чем другим, — и это не слабость, а потребность, которую можно научиться озвучивать.'},
  {t:'Избегающая',d:'Тебе нужно пространство, чтобы дышать. Близость для тебя — не про слияние, а про доверие на расстоянии. Ты не холодная, ты просто осторожная.'},
  {t:'Осторожная',d:'Ты долго присматриваешься, прежде чем впустить. Внутри много чувств, но наружу выходит мало. Когда доверяешь — отдаёшься целиком.'}
 ]},
{icon:'🎨',title:'Какая у тебя эстетика?',sub:'твой визуальный вкус',
 qs:[
  {q:'Какая картинка тебе ближе?',o:[['Мягкий свет и плёнка',2],['Строгий минимализм',1],['Ночной город и неон',0],['Тёплый беспорядок',3]]},
  {q:'Твой любимый цвет в интерьере:',o:[['Белый и дерево',1],['Чёрный и серый',0],['Пастель',2],['Тёплые землистые',3]]},
  {q:'Что тебя цепляет в фото?',o:[['Атмосфера и свет',2],['Геометрия',1],['Цвет и контраст',0],['Живые детали',3]]},
  {q:'Твоя комната скорее:',o:[['Идеальный порядок',1],['Творческий хаос',3],['Минимум вещей',0],['Много мелочей и памяти',2]]},
  {q:'Какой стиль одежды тебе нравится:',o:[['Оверсайз и комфорт',3],['Строгий и чистый',1],['Тёмный и дерзкий',0],['Нежный и романтичный',2]]},
  {q:'Твой идеальный вечер по картинке:',o:[['Свечи и вино',2],['Городские огни',0],['Плед и книги',3],['Пустая студия и свет',1]]},
  {q:'Что тебя раздражает в дизайне:',o:[['Слишком ярко',1],['Слишком пусто',3],['Слишком обычно',0],['Слишком холодно',2]]},
  {q:'Какой звук подходит твоей эстетике:',o:[['Дождь и винил',2],['Синтезаторы',0],['Тишина',1],['Разговоры на кухне',3]]},
  {q:'Твой стиль в одном слове:',o:[['Спокойный',1],['Тёплый',3],['Резкий',0],['Мечтательный',2]]}
 ],
 res:[
  {t:'Тихий минимализм',d:'Ты любишь чистое, светлое и продуманное. Тебе важны воздух, порядок и одна правильная деталь вместо десяти лишних. Твоя эстетика — это спокойствие.'},
  {t:'Тёплый уют',d:'Твоя эстетика — про людей, свет, кружки, пледы и следы жизни. Тебе важнее, чтобы было тепло и по-настоящему, чем идеально и стерильно.'},
  {t:'Ночной контраст',d:'Тебя тянет к тёмному, резкому и выразительному. Ты видишь красоту в контрастах и не боишься сильных решений. Твоя эстетика запоминается.'},
  {t:'Мягкая плёнка',d:'Ты любишь размытость, свет и ощущение воспоминания. Тебе важно не «идеально», а «как чувствуется». Твоя эстетика — это настроение, а не правило.'}
 ]},
{icon:'⚡',title:'Твоя суперсила',sub:'что у тебя получается лучше всего',
 qs:[
  {q:'Друзья зовут тебя, когда:',o:[['Нужно выговориться',2],['Нужен план',1],['Нужно поднять настроение',0],['Нужно, чтобы кто-то просто был рядом',3]]},
  {q:'Что тебе даётся легче всего:',o:[['Понять человека',2],['Сделать красиво',1],['Начать первой',0],['Выдержать и не сломаться',3]]},
  {q:'Твоя реакция на хаос:',o:[['Собираюсь и действую',1],['Замолкаю',3],['Начинаю шутить',0],['Чувствую и проживаю',2]]},
  {q:'Что ты делаешь лучше других:',o:[['Замечаю детали',2],['Держу слово',1],['Заряжаю людей',0],['Терплю',3]]},
  {q:'Тебе легко:',o:[['Учить других',1],['Утешать',2],['Знакомиться',0],['Оставаться собой',3]]},
  {q:'Твоя сила в том, что ты:',o:[['Честная',1],['Внимательная',2],['Смелая',0],['Стойкая',3]]},
  {q:'В сложный момент ты:',o:[['Ищешь решение',1],['Плачешь и отпускает',2],['Идёшь вперёд',0],['Просто держишься',3]]},
  {q:'Люди ценят в тебе:',o:[['Искренность',2],['Надёжность',1],['Энергию',0],['Силу',3]]},
  {q:'Если бы у тебя была суперсила, ты бы выбрала:',o:[['Понимать людей',2],['Исполнять желания',1],['Вдохновлять',0],['Не чувствовать боль',3]]}
 ],
 res:[
  {t:'Ты — свет',d:'Ты умеешь зажигать и поднимать. Люди рядом с тобой чувствуют себя легче и смелее. Это не про громкость, а про внутреннюю энергию, которая передаётся.'},
  {t:'Ты — разум',d:'Ты видишь структуру там, где другие видят хаос. Ты умеешь планировать, разбирать и доводить до конца. Твоя сила — ясность.'},
  {t:'Ты — сердце',d:'Ты чувствуешь людей глубже, чем они говорят. Ты замечаешь то, что другие пропускают, и умеешь быть рядом так, как нужно. Это редкий дар.'},
  {t:'Ты — стойкость',d:'Ты выдерживаешь то, что других ломает. Ты не жалуешься и не сдаёшься, и именно поэтому ты доходишь туда, куда другие не доходят.'}
 ]},
{icon:'🔄',title:'Как ты переживаешь перемены?',sub:'твоё отношение к новому',
 qs:[
  {q:'Планы резко поменялись. Ты:',o:[['Злюсь',3],['Легко подстраиваюсь',0],['Нервничаю, но иду',2],['Жду, что будет',1]]},
  {q:'Новое место, новые люди:',o:[['Интересно',0],['Стресс',3],['Сначала тяжело, потом норм',2],['Смотрю по настроению',1]]},
  {q:'Ты любишь перемены:',o:[['Да, они двигают',0],['Нет, мне нужна стабильность',3],['Дозированно',2],['Только если я их выбрала',1]]},
  {q:'Когда всё меняется, ты:',o:[['Ищу опору в людях',2],['Держусь за привычное',3],['Иду вперёд',0],['Наблюдаю',1]]},
  {q:'Новая работа или учёба:',o:[['Волнуюсь',2],['Хочу скорее начать',0],['Боюсь',3],['Спокойно',1]]},
  {q:'Что тебе сложнее всего отпустить:',o:[['Людей',2],['Привычки',3],['Идеи о будущем',1],['Ничего',0]]},
  {q:'Изменения в тебе самом(ой):',o:[['Принимаю',0],['Сопротивляюсь',3],['Замечаю поздно',2],['Изучаю',1]]},
  {q:'Твой девиз:',o:[['Всё к лучшему',0],['Лучше синица в руках',3],['Шаг за шагом',2],['Посмотрим',1]]}
 ],
 res:[
  {t:'Двигатель',d:'Ты любишь движение и не боишься нового. Перемены тебя будят, а не пугают. Ты быстро находишься в новой реальности и тянешь за собой других.'},
  {t:'Наблюдатель',d:'Ты не бросаешься в новое, но и не бежишь от него. Тебе нужно время, чтобы понять и принять. И когда понимаешь — адаптируешься спокойно и надёжно.'},
  {t:'Осторожная',d:'Тебе нужна опора и предсказуемость, и это нормально. Ты не против перемен, но хочешь, чтобы они были постепенными и с понятными правилами.'},
  {t:'Хранитель',d:'Ты ценишь стабильность и верность привычному. Перемены для тебя — это потеря, а не приключение. Твоя сила в глубине, а не в скорости.'}
 ]},
{icon:'🕯️',title:'Что тебе нужно прямо сейчас?',sub:'честный чек-ин',
 qs:[
  {q:'Как ты себя чувствуешь этим вечером?',o:[['Устала',2],['Спокойно',3],['Напряжённо',1],['Хочется движения',0]]},
  {q:'Чего тебе не хватает?',o:[['Сна',2],['Тепла',3],['Ясности',1],['Впечатлений',0]]},
  {q:'О чём ты думаешь чаще всего:',o:[['О будущем',1],['О людях',3],['О делах',2],['О себе',0]]},
  {q:'Что бы ты сделала, если бы всё можно:',o:[['Уехала',0],['Уснула на неделю',2],['Обняла кого-то',3],['Навела порядок',1]]},
  {q:'Твоё тело сейчас:',o:[['Напряжено',1],['Устало',2],['В порядке',3],['Хочет бежать',0]]},
  {q:'Что ты откладываешь:',o:[['Отдых',2],['Разговор',3],['Решение',1],['Ничего',0]]},
  {q:'Тебе нужнее:',o:[['Тишина',2],['Поддержка',3],['План',1],['Свобода',0]]},
  {q:'Что бы тебя порадовало прямо сейчас:',o:[['Что-то вкусное',1],['Сообщение от близкого',3],['Новая идея',0],['Тихий вечер',2]]},
  {q:'Как часто ты спрашиваешь себя «как я»:',o:[['Почти никогда',2],['Иногда',1],['Часто',3],['Постоянно',0]]},
  {q:'Твой следующий шаг:',o:[['Отдохнуть',2],['Поговорить',3],['Начать',0],['Разобраться',1]]}
 ],
 res:[
  {t:'Отдых',d:'Тебе нужно остановиться. Не «ещё немного потерпеть», а по-настоящему выдохнуть: сон, тишина, ничего не обязана. Ты не ленишься — ты восстанавливаешься.'},
  {t:'Ясность',d:'Тебе нужно понять, чего ты хочешь и что происходит. Не спеши решать — сначала честно ответь себе на пару вопросов. Ясность вернёт тебе опору.'},
  {t:'Тепло',d:'Тебе нужен человек. Не совет, не план, а присутствие: обнять, поговорить, почувствовать, что ты не одна. Позволь себе попросить это.'},
  {t:'Свобода',d:'Тебе нужно пространство и немного нового. Ты устала от рамок и ожиданий. Разреши себе сделать что-то только для себя — без объяснений.'}
 ]}
];
let curTest=null,testStep=0,testScores=[];
let testsPage=0;
const TESTS_PER_PAGE=6;
window.openTests=()=>{stopGameLoop();curTest=null;hideEQUI();transitionCard(renderTestList)};
function renderTestList(){
  const pages=Math.ceil(TESTS.length/TESTS_PER_PAGE);
  if(testsPage>=pages)testsPage=pages-1;
  if(testsPage<0)testsPage=0;
  const from=testsPage*TESTS_PER_PAGE,slice=TESTS.slice(from,from+TESTS_PER_PAGE);
  const items=slice.map((t,i)=>`<button class="option-btn" onclick="startTest(${from+i})"><span class="opt-title">${t.icon}&nbsp; ${t.title}</span><span class="opt-sub">${t.sub} · ${t.qs.length} вопросов</span></button>`).join('');
  const pager=pages>1?`<div class="final-actions" style="margin-top:12px"><button class="liquid-btn small" onclick="testsPageGo(-1)" ${testsPage===0?'disabled style="opacity:.35"':''}>← Назад</button><span class="s-val" style="align-self:center">${testsPage+1} / ${pages}</span><button class="liquid-btn small" onclick="testsPageGo(1)" ${testsPage>=pages-1?'disabled style="opacity:.35"':''}>Дальше →</button></div>`:'';
  card.innerHTML=`<div><div class="step-badge">Тесты · ${TESTS.length} шт</div><h2>Что проходим?</h2><div class="options">${items}</div>${pager}<div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div></div>`;
}
window.testsPageGo=d=>{
  if(busy)return;
  testsPage+=d;
  transitionCard(renderTestList);
};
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
  // Only the speed slider follows the music automatically; lines and colour stay editable.
  const sr=document.getElementById('speedRow');
  if(sr){sr.classList.toggle('locked',isPlaying);sr.querySelectorAll('input').forEach(el=>{el.disabled=isPlaying})}
  const badge=document.getElementById('bgAuto');
  if(badge)badge.textContent=isPlaying?'AUTO · скорость следует за музыкой':'Ручная настройка';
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
  hideEQUI();
  transitionCard(()=>{
    card.innerHTML=`<div><div class="step-badge">Настройки</div><h2>Внешний вид</h2><div class="s-group"><div class="s-row"><span>Тема</span><div class="seg" id="segTheme"><button data-v="light" onclick="setTheme('light')">Светлая</button><button data-v="dark" onclick="setTheme('dark')">Тёмная</button></div></div><div class="s-row"><span>Графика<div class="s-val" style="font-size:.68rem;margin-top:3px">высокая — рекомендуется</div></span><div class="seg" id="segQual"><button data-v="low" onclick="setQuality('low')">Низкая</button><button data-v="high" onclick="setQuality('high')">Высокая</button></div></div></div><p class="game-hint" style="margin:2px 0 14px">Высокая графика — детализированные линии фона, размытие стекла, зеркальные блики и прорисованные игры. Низкая — максимально плавно и экономно.</p><div class="s-group" id="bgGroup"><div class="s-row s-col" id="speedRow"><div class="s-head"><span>Скорость фона</span><span class="s-val" id="vSpeed">100%</span></div><div class="s-slider"><input type="range" class="glass-slider" min="0.25" max="2.5" step="0.05" value="${S.bgSpeed}" oninput="setBgSpeed(this.value)"></div></div><div class="s-row s-col"><div class="s-head"><span>Количество линий</span><span class="s-val" id="vLines">${S.lines} шт</span></div><div class="s-slider"><input type="range" class="glass-slider" min="4" max="20" step="1" value="${S.lines}" oninput="setLines(this.value)"></div></div><div class="s-row s-col"><div class="s-head"><span>Цвет линий</span><span class="s-val" id="vColor">${COLOR_LABEL[S.lineColor]||''}</span></div><div class="sw-row"><button class="sw" data-c="white" style="background:linear-gradient(135deg,#fff,#1c1c1e)" onclick="setLineColor('white')" aria-label="Моно"></button><button class="sw" data-c="ice" style="background:#96cdff" onclick="setLineColor('ice')" aria-label="Лёд"></button><button class="sw" data-c="violet" style="background:#c396ff" onclick="setLineColor('violet')" aria-label="Фиалка"></button><button class="sw" data-c="mint" style="background:#78f0c8" onclick="setLineColor('mint')" aria-label="Мята"></button><button class="sw" data-c="ember" style="background:#ffa578" onclick="setLineColor('ember')" aria-label="Янтарь"></button><button class="sw rainbow" data-c="rainbow" onclick="setLineColor('rainbow')" aria-label="Радуга"></button></div></div><div class="s-row"><span class="auto-badge" id="bgAuto">Ручная настройка</span></div></div><p class="game-hint" style="margin-top:2px">Пока играет музыка, скорость фона подстраивается сама: чем громче трек, тем быстрее. Цвет и количество линий можно менять в любой момент. Поставь на паузу — вернёшь ручную скорость.</p><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div></div>`;
    syncSegs();syncBgLock();paintSliders();
  });
};
const UPDATES=[
  {b:'Релиз',d:'Сайт вышел в версию 1.0. Это официальный релиз первой версии: тесты, игры и музыка работают вместе. Дальше будем добавлять новые песни и улучшения.'}
];
window.openUpdates=()=>{
  stopGameLoop();hideEQUI();
  transitionCard(()=>{
    card.innerHTML=`<div><div class="step-badge">Релиз</div><div class="upd-ver">Версия 1.0</div><div class="upd-date">16 декабря 2026 · официальный релиз</div><div class="upd-list">${UPDATES.map(u=>`<div class="upd-item"><span class="upd-dot"></span><span><b>${u.b}.</b> ${u.d}</span></div>`).join('')}</div><p class="game-hint" style="margin:0 0 12px">Спасибо, что пользуешься сайтом!</p><div class="final-actions"><button class="liquid-btn small" onclick="returnToMenu()">В меню</button></div></div>`;
  });
};
const GAMES={
  g2048:{title:"2048",sub:"соединяй плитки, собери 2048",best:"ekb_2048_best"},
  flappy:{title:"Птица",sub:"перед стартом отсчёт 3-2-1, тап или пробел — взмах",best:"ekb_flappy_best"},
  tetris:{title:"Тетрис",sub:"собирай линии, не дай стакану заполниться",best:"ekb_tetris_best"},
  blast:{title:"Бласт",sub:"перетаскивай фигуры и собирай линии",best:"ekb_blast_best"}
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
// Opens the separate ideas site (form + list of everything sent so far).
window.openIdeas=()=>{
  const w=window.open('ideas.html','ekb_ideas','noopener');
  if(!w)location.href='ideas.html';
};
window.openGames=()=>{
  stopGameLoop();hideEQUI();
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
    ({g2048:init2048,flappy:initFlappy,tetris:initTetris,blast:initBlast})[id](mode);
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
        // Soft drop shadow so pipes read as solid objects, not flat strips.
        ctx.save();
        ctx.shadowColor=dark?'rgba(0,0,0,.5)':'rgba(0,0,0,.26)';
        ctx.shadowBlur=16;ctx.shadowOffsetX=3;ctx.shadowOffsetY=6;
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
        ctx.restore();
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
      ctx.shadowColor=dark?'rgba(0,0,0,.55)':'rgba(0,0,0,.3)';
      ctx.shadowBlur=20;ctx.shadowOffsetY=7;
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
    // Dark drop shadow first, then the coloured glow on top of it.
    if(hi){ctx.shadowColor=dark?'rgba(0,0,0,.6)':'rgba(0,0,0,.3)';ctx.shadowBlur=w*.3;ctx.shadowOffsetY=w*.12}
    rrPath(ctx,x+1,y+1,w-2,w-2,rad);ctx.fill();
    ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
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
function initBlast(){
  let gw=0,gh=0;
  const C=gameCore((w,h)=>{gw=w;gh=h;layout()});if(!C)return;
  const {ctx,vp,scEl,bsEl,ov,ovT,ovS,ro}=C;
  gw=C.gw;gh=C.gh;
  const N=8,hi=S.quality!=='low';
  const PALETTE=['#ff8fa3','#ffd166','#7ee8b8','#7ab8ff','#c396ff','#ffa578'];
  const FORMS=[
    {m:[[1]],c:0},
    {m:[[1,1]],c:1},{m:[[1],[1]],c:1},
    {m:[[1,1,1]],c:2},{m:[[1],[1],[1]],c:2},
    {m:[[1,1],[1,1]],c:3},
    {m:[[1,1,1,1]],c:4},{m:[[1],[1],[1],[1]],c:4},
    {m:[[1,0],[1,0],[1,1]],c:5},{m:[[0,1],[0,1],[1,1]],c:5},
    {m:[[1,1],[1,0],[1,0]],c:0},{m:[[1,1],[0,1],[0,1]],c:0},
    {m:[[0,1,0],[1,1,1]],c:2},{m:[[1,1,1],[0,1,0]],c:2},
    {m:[[1,1,0],[0,1,1]],c:3},{m:[[0,1,1],[1,1,0]],c:3},
    {m:[[1,1,1],[1,1,1],[1,1,1]],c:4},
    {m:[[1,0,0],[1,0,0],[1,1,1]],c:5},{m:[[0,0,1],[0,0,1],[1,1,1]],c:5},
    {m:[[1,1,1],[1,0,0],[1,0,0]],c:0},{m:[[1,1,1],[0,0,1],[0,0,1]],c:0},
    {m:[[1,1,1,1,1]],c:2},{m:[[1],[1],[1],[1],[1]],c:2}
  ];
  let cell=26,ox=0,oy=0,trayY=0,trayH=0,grid=[],tray=[],score=0,best=getBest('ekb_blast_best'),alive=true;
  let drag=null,clearFx=[],floats=[],sparks=[],combo=0,comboPulse=0,comboHold=0,prev=performance.now();
  const layout=()=>{
    trayH=Math.max(62,Math.min(98,gh*.25));
    const size=Math.min(gw-20,gh-trayH-14);
    cell=Math.max(12,Math.floor(size/N));
    ox=Math.round((gw-cell*N)/2);
    oy=Math.round(Math.max(4,(gh-trayH-cell*N)/2));
    trayY=oy+cell*N+Math.max(6,Math.round(gh*.02));
  };
  layout();
  const emptyGrid=()=>{grid=[];for(let r=0;r<N;r++)grid.push(new Array(N).fill(-1))};
  const randForm=()=>FORMS[(Math.random()*FORMS.length)|0];
  const newTray=()=>{tray=[randForm(),randForm(),randForm()]};
  const fw=f=>f.m[0].length,fh=f=>f.m.length;
  const canPlace=(f,r,c)=>{
    for(let y=0;y<f.m.length;y++)for(let x=0;x<f.m[y].length;x++){
      if(!f.m[y][x])continue;
      const rr=r+y,cc=c+x;
      if(rr<0||cc<0||rr>=N||cc>=N)return false;
      if(grid[rr][cc]>=0)return false;
    }
    return true;
  };
  const anyFit=f=>{
    for(let r=0;r<=N-f.m.length;r++)for(let c=0;c<=N-f.m[0].length;c++)if(canPlace(f,r,c))return true;
    return false;
  };
  const die=()=>{
    alive=false;drag=null;
    if(score>best){best=score;setBest('ekb_blast_best',best);bsEl.textContent=best}
    ovT.textContent=losePhrases[(Math.random()*losePhrases.length)|0];
    ovS.textContent='Счёт: '+score+' • Рекорд: '+best;
    ov.classList.add('visible');
  };
  const checkDead=()=>{
    if(!tray.some(f=>f&&anyFit(f)))die();
  };
  const addFloat=(txt,x,y,size,color)=>{floats.push({txt,x,y,size,color,vy:-46,t:1})};
  const addSparks=(rr,cc,color)=>{
    if(!hi)return;
    const cx=ox+cc*cell+cell/2,cy=oy+rr*cell+cell/2;
    for(let i=0;i<4;i++){
      const a=Math.random()*6.283,sp=70+Math.random()*150;
      sparks.push({x:cx,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-50,color,t:1,r:1.5+Math.random()*2.3});
    }
  };
  const place=(slot,r,c)=>{
    const f=tray[slot];if(!f||!canPlace(f,r,c))return false;
    let cells=0;
    f.m.forEach((row,y)=>row.forEach((v,x)=>{if(v){grid[r+y][c+x]=f.c;cells++}}));
    tray[slot]=null;score+=cells;scEl.textContent=score;
    const rows=[],cols=[];
    for(let rr=0;rr<N;rr++)if(grid[rr].every(v=>v>=0))rows.push(rr);
    for(let cc=0;cc<N;cc++){let full=true;for(let rr=0;rr<N;rr++)if(grid[rr][cc]<0){full=false;break}if(full)cols.push(cc)}
    if(rows.length||cols.length){
      const seen=new Set(),list=[];
      rows.forEach(rr=>{for(let cc=0;cc<N;cc++){const k=rr+','+cc;if(!seen.has(k)){seen.add(k);list.push([rr,cc])}}});
      cols.forEach(cc=>{for(let rr=0;rr<N;rr++){const k=rr+','+cc;if(!seen.has(k)){seen.add(k);list.push([rr,cc])}}});
      const n=rows.length+cols.length;
      combo++;
      const bonus=n*(n+1)*5*combo;
      score+=bonus;scEl.textContent=score;
      comboPulse=1;comboHold=1.9;
      list.forEach(([rr,cc])=>{
        const col=PALETTE[grid[rr][cc]]||'#fff';
        clearFx.push({r:rr,c:cc,color:col,t:1});
        addSparks(rr,cc,col);
        grid[rr][cc]=-1;
      });
      const ink=document.body.dataset.theme==='dark'?'#fff':'#1c1c1e';
      const midX=ox+cell*N/2,midY=oy+cell*N/2;
      if(combo>1)addFloat('COMBO x'+combo,midX,midY-cell*.75,Math.max(15,cell*.8),ink);
      else addFloat(n>1?'ДВОЙНОЙ БЛАСТ!':'БЛАСТ!',midX,midY-cell*.75,Math.max(14,cell*.68),ink);
      addFloat('+'+bonus,midX,midY+cell*.45,Math.max(11,cell*.46),PALETTE[f.c]||'#fff');
    }else combo=0;
    if(tray.every(f=>!f))newTray();
    checkDead();
    return true;
  };
  const reset=()=>{
    emptyGrid();newTray();score=0;alive=true;clearFx=[];floats=[];sparks=[];combo=0;comboPulse=0;comboHold=0;drag=null;
    scEl.textContent='0';ov.classList.remove('visible');
  };
  window.restartMiniGame=reset;reset();
  const local=e=>{const r=vp.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}};
  const trayGeom=slot=>{
    const slotW=gw/3,f=tray[slot];
    const mw=f?f.m[0].length:1,mh=f?f.m.length:1;
    const avail=Math.min(slotW-18,trayH-18);
    const mc=Math.max(9,Math.min(22,Math.floor(avail/Math.max(mw,mh,1))));
    const w=mw*mc,h=mh*mc;
    const cx=slot*slotW+slotW/2,cy=trayY+trayH/2;
    return {sx0:cx-w/2,sy0:cy-h/2,mc,w,h};
  };
  const target=()=>{
    if(!drag)return null;
    const c=Math.round((drag.px-ox)/cell)-drag.gc;
    const r=Math.round((drag.py-oy)/cell)-drag.gr;
    return {r,c};
  };
  const onDown=e=>{
    if(!alive)return;
    const p=local(e);
    if(p.y<trayY-6)return;
    const slotW=gw/3,slot=Math.max(0,Math.min(2,Math.floor(p.x/slotW)));
    const f=tray[slot];if(!f)return;
    const g=trayGeom(slot);
    const gx=Math.floor((p.x-g.sx0)/g.mc),gy=Math.floor((p.y-g.sy0)/g.mc);
    drag={slot,f,px:p.x,py:p.y,gc:Math.max(0,Math.min(fw(f)-1,gx)),gr:Math.max(0,Math.min(fh(f)-1,gy))};
    try{vp.setPointerCapture(e.pointerId)}catch(_){}
    e.preventDefault();
  };
  const onMove=e=>{
    if(!drag)return;
    const p=local(e);drag.px=p.x;drag.py=p.y;
    e.preventDefault();
  };
  const onUp=e=>{
    if(!drag)return;
    const t=target(),slot=drag.slot;
    drag=null;
    if(t)place(slot,t.r,t.c);
    if(e&&e.preventDefault)e.preventDefault();
  };
  const onCancel=()=>{drag=null};
  vp.addEventListener('pointerdown',onDown,{passive:false});
  vp.addEventListener('pointermove',onMove,{passive:false});
  vp.addEventListener('pointerup',onUp,{passive:false});
  vp.addEventListener('pointercancel',onCancel,{passive:true});
  // Release the piece even if the pointer leaves the canvas before pointerup.
  addEventListener('pointerup',onUp);
  addEventListener('pointercancel',onCancel);
  gameCleanup=()=>{ro.disconnect();vp.removeEventListener('pointerdown',onDown);vp.removeEventListener('pointermove',onMove);vp.removeEventListener('pointerup',onUp);removeEventListener('pointerup',onUp);removeEventListener('pointercancel',onCancel)};
  const tile=(x,y,s,color,alpha,scale)=>{
    const w=s-3,rad=Math.max(3,w*.24);
    ctx.save();
    ctx.globalAlpha=alpha==null?1:alpha;
    ctx.translate(x+s/2,y+s/2);ctx.scale(scale||1,scale||1);
    if(hi){ctx.shadowColor='rgba(0,0,0,.32)';ctx.shadowBlur=s*.32;ctx.shadowOffsetY=s*.07}
    ctx.fillStyle=color;rrPath(ctx,-w/2,-w/2,w,w,rad);ctx.fill();
    ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    if(hi&&s>10){
      const gl=ctx.createLinearGradient(0,-w/2,0,w/2);
      gl.addColorStop(0,'rgba(255,255,255,.55)');
      gl.addColorStop(.48,'rgba(255,255,255,.07)');
      gl.addColorStop(1,'rgba(0,0,0,.16)');
      ctx.fillStyle=gl;rrPath(ctx,-w/2,-w/2,w,w,rad);ctx.fill();
    }
    ctx.restore();
  };
  function loop(now){
    const dt=Math.min((now-prev)/1000,.05);prev=now;
    const dark=document.body.dataset.theme==='dark';
    ctx.clearRect(0,0,gw,gh);
    const size=cell*N;
    const bgG=ctx.createLinearGradient(0,oy,0,oy+size);
    bgG.addColorStop(0,dark?'rgba(255,255,255,.08)':'rgba(120,120,128,.14)');
    bgG.addColorStop(1,dark?'rgba(255,255,255,.035)':'rgba(120,120,128,.07)');
    ctx.fillStyle=bgG;
    rrPath(ctx,ox-6,oy-6,size+12,size+12,16);ctx.fill();
    if(hi){ctx.strokeStyle=dark?'rgba(255,255,255,.16)':'rgba(0,0,0,.12)';ctx.lineWidth=1;rrPath(ctx,ox-5.5,oy-5.5,size+11,size+11,16);ctx.stroke()}
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      if(grid[r][c]<0){
        ctx.fillStyle=dark?'rgba(255,255,255,.045)':'rgba(120,120,128,.1)';
        rrPath(ctx,ox+c*cell+2,oy+r*cell+2,cell-4,cell-4,Math.max(3,cell*.2));ctx.fill();
      }
    }
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){
      if(grid[r][c]>=0)tile(ox+c*cell,oy+r*cell,cell,PALETTE[grid[r][c]]||'#fff',1,1);
    }
    if(drag){
      const t=target();
      if(t){
        const ok=canPlace(drag.f,t.r,t.c);
        const col=PALETTE[drag.f.c]||'#fff';
        const rad=Math.max(3,cell*.2),bw=cell-4;
        if(ok){
          // Soft glow on rows and columns that the drop would complete.
          const inShape=(rr,cc)=>rr>=t.r&&rr<t.r+drag.f.m.length&&cc>=t.c&&cc<t.c+drag.f.m[0].length&&drag.f.m[rr-t.r][cc-t.c];
          const filled=(rr,cc)=>grid[rr][cc]>=0||inShape(rr,cc);
          for(let rr=0;rr<N;rr++){let full=true;for(let cc=0;cc<N;cc++)if(!filled(rr,cc)){full=false;break}
            if(full){ctx.globalAlpha=.14;ctx.fillStyle=dark?'#fff':'#1c1c1e';rrPath(ctx,ox,oy+rr*cell,size,cell,8);ctx.fill();ctx.globalAlpha=1}}
          for(let cc=0;cc<N;cc++){let full=true;for(let rr=0;rr<N;rr++)if(!filled(rr,cc)){full=false;break}
            if(full){ctx.globalAlpha=.14;ctx.fillStyle=dark?'#fff':'#1c1c1e';rrPath(ctx,ox+cc*cell,oy,cell,size,8);ctx.fill();ctx.globalAlpha=1}}
        }
        drag.f.m.forEach((row,y)=>row.forEach((v,x)=>{
          if(!v)return;
          const rr=t.r+y,cc=t.c+x;
          if(rr<0||cc<0||rr>=N||cc>=N)return;
          const bx=ox+cc*cell+2,by=oy+rr*cell+2;
          if(ok){
            ctx.globalAlpha=.32;ctx.fillStyle=col;rrPath(ctx,bx,by,bw,bw,rad);ctx.fill();
            ctx.globalAlpha=.6;ctx.strokeStyle=col;ctx.lineWidth=1.6;rrPath(ctx,bx,by,bw,bw,rad);ctx.stroke();
          }else{
            ctx.globalAlpha=.26;ctx.fillStyle='#ff5a5a';rrPath(ctx,bx,by,bw,bw,rad);ctx.fill();
            ctx.globalAlpha=.65;ctx.strokeStyle='#ff5a5a';ctx.lineWidth=1.4;rrPath(ctx,bx,by,bw,bw,rad);ctx.stroke();
          }
          ctx.globalAlpha=1;
        }));
      }
    }
    for(let i=clearFx.length-1;i>=0;i--){
      const f=clearFx[i];f.t-=dt*3.4;
      if(f.t<=0){clearFx.splice(i,1);continue}
      tile(ox+f.c*cell,oy+f.r*cell,cell,f.color||'#fff',f.t*.9,1+(1-f.t)*.35);
    }
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i];s.t-=dt*1.7;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=520*dt;s.vx*=(1-dt*1.2);
      if(s.t<=0){sparks.splice(i,1);continue}
      ctx.globalAlpha=Math.min(1,s.t);
      ctx.fillStyle=s.color;ctx.beginPath();ctx.arc(s.x,s.y,Math.max(.4,s.r*s.t),0,6.283);ctx.fill();
      ctx.globalAlpha=1;
    }
    for(let i=floats.length-1;i>=0;i--){
      const f=floats[i];f.t-=dt*1.15;f.y+=f.vy*dt;f.vy*=(1-dt*2.4);
      if(f.t<=0){floats.splice(i,1);continue}
      const a=Math.min(1,f.t*1.7),sc=1+(1-f.t)*.14;
      ctx.save();
      ctx.globalAlpha=a;
      ctx.translate(f.x,f.y);ctx.scale(sc,sc);
      ctx.font='800 '+Math.round(f.size)+'px Unbounded,Inter,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=Math.max(2,f.size*.16);
      ctx.strokeStyle=dark?'rgba(7,7,9,.7)':'rgba(255,255,255,.85)';
      ctx.strokeText(f.txt,0,0);
      ctx.fillStyle=f.color;ctx.fillText(f.txt,0,0);
      ctx.restore();
    }
    if(comboPulse>.01){
      comboPulse*=Math.exp(-4.2*dt);
      ctx.save();
      ctx.globalAlpha=comboPulse*.55;
      ctx.strokeStyle=dark?'#fff':'#1c1c1e';ctx.lineWidth=2;
      rrPath(ctx,ox-5.5,oy-5.5,size+11,size+11,16);ctx.stroke();
      ctx.restore();
    }
    // Persistent combo badge above the board while the chain is alive.
    if(combo>1&&comboHold>0){
      comboHold-=dt;
      const a=Math.min(1,comboHold*2.2),pop=1+(1-Math.min(1,(1.9-comboHold)*6))*.12;
      const txt='COMBO x'+combo,fs=Math.max(11,Math.min(15,cell*.6));
      ctx.save();
      ctx.globalAlpha=a;
      ctx.translate(ox+size/2,oy>=18?oy-14:oy+size*.28);ctx.scale(pop,pop);
      ctx.font='800 '+Math.round(fs)+'px Unbounded,Inter,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=Math.max(2.5,fs*.2);
      ctx.strokeStyle=dark?'rgba(7,7,9,.8)':'rgba(255,255,255,.9)';
      ctx.strokeText(txt,0,0);
      ctx.fillStyle=dark?'#ffd166':'#b06a00';
      ctx.fillText(txt,0,0);
      ctx.restore();
    }
    const slotW=gw/3;
    ctx.fillStyle=dark?'rgba(255,255,255,.05)':'rgba(120,120,128,.1)';
    rrPath(ctx,6,trayY-2,gw-12,trayH+4,14);ctx.fill();
    for(let i=0;i<3;i++){
      const f=tray[i];
      if(f&&(!drag||drag.slot!==i)){
        const g=trayGeom(i);
        f.m.forEach((row,y)=>row.forEach((v,x)=>{if(v)tile(g.sx0+x*g.mc,g.sy0+y*g.mc,g.mc,PALETTE[f.c]||'#fff',1,1)}));
      }else if(!f){
        ctx.strokeStyle=dark?'rgba(255,255,255,.1)':'rgba(0,0,0,.08)';
        ctx.lineWidth=1.5;ctx.setLineDash([4,5]);
        rrPath(ctx,i*slotW+slotW/2-16,trayY+trayH/2-16,32,32,10);ctx.stroke();ctx.setLineDash([]);
      }
    }
    if(drag){
      const gx=drag.px-drag.gc*cell-cell/2,gy=drag.py-drag.gr*cell-cell/2;
      drag.f.m.forEach((row,y)=>row.forEach((v,x)=>{if(v)tile(gx+x*cell,gy+y*cell,cell,PALETTE[drag.f.c]||'#fff',.95,1.03)}));
    }
    gameAnimId=requestAnimationFrame(loop);
  }
  gameAnimId=requestAnimationFrame(loop);
}

// ============================================================
// === ТИК ТОК: лента видео + поддельные комментарии/лайки ====
// ============================================================
// Список видео: просто добавляй файлы в папку video/ и вписывай
// имена сюда. Пока файлов нет — показывается заглушка.
const TT_VIDEOS=[
  {src:'video/19973999037014.mp4',nick:'pizdec_ebuchiy',title:'смотри до конца 😈'},
  {src:'video/21444909075030.mp4',nick:'suka_blyat_666',title:'это надо видеть 🔥'},
  {src:'video/21444958882390.mp4',nick:'ebal_v_rot',title:'жесть, не смейся'},
  {src:'video/21444991715926.mp4',nick:'zloy_huligan',title:'тик ток в деле'},
  {src:'video/21445032217174.mp4',nick:'mrak_ebuchiy',title:'жёстко 💀'},
  {src:'video/21445060463190.mp4',nick:'dno_ebanoe',title:'реально? смотри'},
  {src:'video/21445191076438.mp4',nick:'nahal_ebal',title:'вынос мозга'},
  {src:'video/21445428775510.mp4',nick:'derzky_cygan',title:'смотри один раз'},
  {src:'video/21445581146710.mp4',nick:'killer_mem',title:'это пиздец 😂'},
  {src:'video/21445780507222.mp4',nick:'bez_brazdy',title:'хайп пошёл'},
  {src:'video/21445909219926.mp4',nick:'groza_dvora',title:'врубай звук 🔊'},
  {src:'video/21446008572502.mp4',nick:'ostry_perets',title:'не для слабых'},
  {src:'video/21446044093014.mp4',nick:'chert_ebuchiy',title:'вирус, все смотрят'},
  {src:'video/21446093048406.mp4',nick:'cynka_blyad',title:'смешно до слёз'},
  {src:'video/21446239849046.mp4',nick:'tupoy_no_krutoy',title:'залетай, тут огонь'},
  {src:'video/21446321637974.mp4',nick:'mraz_2007',title:'финал тебя убьёт'},
  {src:'video/21446503959126.mp4',nick:'durok_huy',title:'жёсткий вайб'},
  {src:'video/21446534695510.mp4',nick:'krot_ebal',title:'оригинально, бля'},
  {src:'video/21446622186070.mp4',nick:'krutoy_suka',title:'лучшее за день'},
];
// Фразы комментариев (утверждённый список).
const TT_COMMENTS=[
  'моя сучка','моя грязнулька','твоя мать шлюха','удали себя','удали тик ток',
  'да ну нахуй','иди нахуй','пиздец всё, что ты снял','да ты еблан, серьёзно?',
  'зачем ты это выкладываешь, убей себя','мать бы твою заставила удалить аккаунт',
  'ты всё делаешь пиздец как криво','сучка, закрой рот','чё ты тут расхерачился, бля',
  'тупой и еблан, и это видно','иди в жопу, серьёзно',
  'ну ты данёк, кондёр','гениально... бля, это ирония?','вау, как оригинально, пиздец как',
  '10/10, жаль что talent 0/10','продолжай, всё равно никто не смотрит, мудak',
  'ты бы лучше уроки делал, мудила','это должно быть запрещено, но ладно',
  'я видел лучше, и то было пиздец','какой-то треш, бля','смех, но ты прям отстой',
  'иди нахуй, серьёзно','зачем ты живёшь, позор','тебя сюда не просили, мудak',
  'мне противно это смотреть','закрой пожалуйста этот ад, бля',
  'удали инсту, тик ток, всё нахуй','ты позоришь себя каждый день',
  'как можно быть таким тупым, seriously','сиди дома, не высовывайся, мудak',
  'уберись отсюда, еблан',
  'ЧТО ЗА БРЕД, НАХУЙ','НУ И ЛАДНО, УДАЛИ ВСЁ','ЭТО ПИЗДЕЦ, СЕРЬЁЗНО?',
  'АХТУНГ, ТРЕШ, БЛЯ','СКОЛЬКО МОЖНО БЫТЬ СЛАБЫМ, ЕБЛАН',
  'фейк всё, скажи что фейк','все нормальные люди прошли мимо',
  'минус один подписчик, поздравляю','чё за хрень, бля','skibidi, иди нахуй',
  'ты вообще кто такой, нахуй','муры не твоё, сотри нахуй',
  'хейтер? нет, я честный, ты просто плох','гидра, закрой рот, бля'
];
// Жёсткие ники для поддельных авторов.
const TT_NICKS=['ty_tam_loh','zloy_kommentator_2007','moya_mat_lox','anonimus_3000','ebalnik_777','xyi_blyadila','korova_v_sekrete','pizdec_2007','hb_kologna','govno_eda','lolik_upyr','zhopara_2028'];
// Детерминированный псевдослучайный генератор на основе числа (чтобы
// комментарии и лайки были одинаковыми при каждом заходе).
function ttRand(seed){
  let s=seed>>>0;
  return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
}
// Счётчик вида 12.3K / 845.
function ttCount(n){
  if(n>=1000000)return (n/1000000).toFixed(1).replace('.0','')+'M';
  if(n>=10000)return (n/1000).toFixed(1).replace('.0','')+'K';
  return String(n);
}
// Данные одного видео: комментарии, лайки, репосты — всё детерминировано
// по индексу видео, поэтому при перезаходе ничего не «плавает».
function ttVideoData(i){
  const rnd=ttRand(1337+i*7919);
  const nC=4+Math.floor(rnd()*5); // 4..8 комментариев
  const pool=TT_COMMENTS.slice();
  // Перемешиваем пул и берём первые nC.
  for(let k=pool.length-1;k>0;k--){const j=Math.floor(rnd()*(k+1));const t=pool[k];pool[k]=pool[j];pool[j]=t}
  const comments=[];
  for(let k=0;k<nC;k++){
    const nick=TT_NICKS[Math.floor(rnd()*TT_NICKS.length)];
    const likes=Math.floor(rnd()*60)+2; // 2..61 лайков у коммента
    comments.push({nick,text:pool[k],likes,liked:false});
  }
  return {
    comments,
    likes:Math.floor(rnd()*9000)+120,      // лайков у видео
    shares:Math.floor(rnd()*900)+10,       // репостов
    saves:Math.floor(rnd()*700)+5,         // сохранений
    liked:false,shared:false
  };
}
let ttIndex=0,ttData=[],ttActive=null,ttMuted=false;
function ttStop(){
  if(ttActive){ttActive.pause();ttActive=null}
}
window.openTikTok=()=>{
  stopGameLoop();curTest=null;hideEQUI();stopPhraseRotator();ttStop();
  transitionCard(renderTikTok);
};
function renderTikTok(){
  if(!ttData.length)ttData=TT_VIDEOS.map((_,i)=>ttVideoData(i));
  const v=TT_VIDEOS[ttIndex],d=ttData[ttIndex];
  card.classList.add('tt-mode');
  card.innerHTML=`
  <div class="tt-feed" id="ttFeed">
    <div class="tt-item" id="ttItem">
      ${v?`<video id="ttVideo" src="${v.src}" loop playsinline preload="metadata"></video>`:'<div class="tt-ph"><span class="tt-ph-ico">🎬</span><span class="tt-ph-txt">Видео пока нет.<br>Скинь файлы в папку <b>video/</b></span></div>'}
      <button class="tt-pause" id="ttPause" onclick="ttTogglePlay()" aria-label="Продолжить"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6L19 12z"/></svg></button>
      <div class="tt-side">
        <div class="tt-ava" id="ttAva">${(v?v.nick:'?')[0].toUpperCase()}</div>
        <button class="tt-act ${d.liked?'on':''}" id="ttLike" onclick="ttToggleLike()"><svg viewBox="0 0 24 24"><path d="M12 20.5 4.8 13.6a4.7 4.7 0 0 1 0-6.7 4.9 4.9 0 0 1 6.8 0l.4.4.4-.4a4.9 4.9 0 0 1 6.8 0 4.7 4.7 0 0 1 0 6.7z"/></svg><span id="ttLikeN">${ttCount(d.likes+(d.liked?1:0))}</span></button>
        <button class="tt-act" onclick="ttOpenComments()"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 9 9 0 0 1-3.9-.9L3 20l1.2-4.6a8 8 0 0 1-.9-3.9A8.4 8.4 0 0 1 12 3.2a8.4 8.4 0 0 1 9 8.3z"/></svg><span>${d.comments.length}</span></button>
        <button class="tt-act ${d.shared?'on':''}" onclick="ttShare()"><svg viewBox="0 0 24 24"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M16 6.5 12 2.5 8 6.5"/><path d="M12 3v12"/></svg><span id="ttShareN">${ttCount(d.shares+(d.shared?1:0))}</span></button>
        <button class="tt-act" onclick="ttSave()"><svg viewBox="0 0 24 24"><path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4-7 4V4.5a1 1 0 0 1 1-1z"/></svg><span>${ttCount(d.saves)}</span></button>
      </div>
      <div class="tt-bottom">
        <div class="tt-user">@${v?v.nick:'disa_music'}</div>
        <div class="tt-desc">${v?v.title:'видео появится, когда скинешь файлы'}</div>
      </div>
      <button class="tt-sound" onclick="ttToggleSound()"><svg viewBox="0 0 24 24"><path d="M9.4 17.6V6.2l8.2-1.8v9.3"/><circle cx="7.1" cy="18.2" r="2.3"/><circle cx="15.3" cy="16.4" r="2.3"/></svg><span>оригинальный звук</span></button>
    </div>
  </div>
  <div class="tt-top">
    <button class="liquid-btn small" onclick="returnToMenu()">← Меню</button>
    <div class="tt-nav">
      <button class="liquid-btn small" onclick="ttGo(-1)" ${ttIndex===0?'disabled style="opacity:.35"':''} aria-label="Предыдущее">↑</button>
      <span class="tt-pos" id="ttPos">${ttIndex+1} / ${TT_VIDEOS.length}</span>
      <button class="liquid-btn small" onclick="ttGo(1)" ${ttIndex>=TT_VIDEOS.length-1?'disabled style="opacity:.35"':''} aria-label="Следующее">↓</button>
    </div>
    <button class="liquid-btn small" id="ttMute" onclick="ttToggleMute()">🔊</button>
  </div>`;
  ttBindFeed();
}
function ttBindFeed(){
  const feed=document.getElementById('ttFeed'),item=document.getElementById('ttItem');
  if(!feed||!item)return;
  const vid=document.getElementById('ttVideo');
  ttActive=vid;
  if(vid){
    vid.muted=ttMuted;
    vid.addEventListener('play',ttSyncPause);
    vid.addEventListener('pause',ttSyncPause);
    vid.addEventListener('click',ttTogglePlay);
    vid.play().catch(()=>{});
    ttSyncPause();
  }
  // Свайп вверх/вниз = следующее/предыдущее видео.
  let sy=0,sx=0;
  item.addEventListener('pointerdown',e=>{sy=e.clientY;sx=e.clientX},{passive:true});
  item.addEventListener('pointerup',e=>{
    const dy=e.clientY-sy,dx=e.clientX-sx;
    if(Math.abs(dy)<50||Math.abs(dy)<Math.abs(dx))return;
    if(dy<0)ttGo(1);else ttGo(-1);
  },{passive:true});
}
window.ttGo=d=>{
  const n=ttIndex+d;
  if(n<0||n>=TT_VIDEOS.length)return;
  ttIndex=n;
  ttStop();
  renderTikTok();
};
window.ttSyncPause=()=>{
  const b=document.getElementById('ttPause');
  if(b)b.classList.toggle('show',!!(ttActive&&ttActive.paused));
};
window.ttTogglePlay=()=>{
  const vid=ttActive;if(!vid)return;
  if(vid.paused)vid.play().catch(()=>{});else vid.pause();
};
window.ttToggleLike=()=>{
  const d=ttData[ttIndex];d.liked=!d.liked;
  const b=document.getElementById('ttLike'),n=document.getElementById('ttLikeN');
  if(b)b.classList.toggle('on',d.liked);
  if(n)n.textContent=ttCount(d.likes+(d.liked?1:0));
};
window.ttShare=()=>{
  const d=ttData[ttIndex];d.shared=!d.shared;
  const n=document.getElementById('ttShareN');
  if(n)n.textContent=ttCount(d.shares+(d.shared?1:0));
};
window.ttSave=()=>{toast&&toast('Сохранено')};
window.ttToggleSound=()=>{ttMuted=!ttMuted;if(ttActive)ttActive.muted=ttMuted;const b=document.getElementById('ttMute');if(b)b.textContent=ttMuted?'🔇':'🔊'};
window.ttToggleMute=()=>{ttMuted=!ttMuted;if(ttActive)ttActive.muted=ttMuted;const b=document.getElementById('ttMute');if(b)b.textContent=ttMuted?'🔇':'🔊'};
const TT_AVA_COLORS=['linear-gradient(135deg,#ff5f6d,#ffc371)','linear-gradient(135deg,#4dd2ff,#a06bff)','linear-gradient(135deg,#78f0c8,#4dd2ff)','linear-gradient(135deg,#c396ff,#ff8fa3)','linear-gradient(135deg,#ffd166,#ff8fa3)','linear-gradient(135deg,#7ee8b8,#ffd166)'];
// Панель комментариев: выезжает снизу, список + поле «добавить комментарий».
window.ttOpenComments=()=>{
  const d=ttData[ttIndex];
  let sheet=document.getElementById('ttSheet');
  if(!sheet){
    sheet=document.createElement('div');sheet.id='ttSheet';sheet.className='tt-sheet';
    document.body.appendChild(sheet);
  }
  sheet.innerHTML=`
    <div class="tt-sheet-head">
      <h4>Комментарии · ${d.comments.length}</h4>
      <button class="eq-close" onclick="ttCloseComments()" aria-label="Закрыть">✕</button>
    </div>
    <div class="tt-sheet-list">
      ${d.comments.map((c,i)=>`
        <div class="tt-cm">
          <div class="tt-cm-ava" style="background:${TT_AVA_COLORS[i%TT_AVA_COLORS.length]}">${c.nick[0].toUpperCase()}</div>
          <div class="tt-cm-body">
            <div class="tt-cm-nick">@${c.nick}</div>
            <div class="tt-cm-text">${c.text}</div>
          </div>
          <button class="tt-cm-like ${c.liked?'on':''}" onclick="ttCmLike(${i},this)">
            <svg viewBox="0 0 24 24"><path d="M12 20.5 4.8 13.6a4.7 4.7 0 0 1 0-6.7 4.9 4.9 0 0 1 6.8 0l.4.4.4-.4a4.9 4.9 0 0 1 6.8 0 4.7 4.7 0 0 1 0 6.7z"/></svg>
            <span>${c.likes+(c.liked?1:0)}</span>
          </button>
        </div>`).join('')}
    </div>
    <div class="tt-sheet-input">
      <input type="text" id="ttCmInput" placeholder="Добавить комментарий..." maxlength="120">
      <button class="btn" onclick="ttAddComment()">↑</button>
    </div>`;
  requestAnimationFrame(()=>sheet.classList.add('open'));
};
window.ttCloseComments=()=>{
  const sheet=document.getElementById('ttSheet');
  if(sheet){sheet.classList.remove('open');setTimeout(()=>sheet.remove(),350)}
};
window.ttCmLike=(i,btn)=>{
  const c=ttData[ttIndex].comments[i];c.liked=!c.liked;
  btn.classList.toggle('on',c.liked);
  const span=btn.querySelector('span');if(span)span.textContent=c.likes+(c.liked?1:0);
};
window.ttAddComment=()=>{
  const inp=document.getElementById('ttCmInput');if(!inp)return;
  const txt=inp.value.trim();if(!txt)return;
  ttData[ttIndex].comments.unshift({nick:'ty_tam',text:txt,likes:0,liked:false});
  inp.value='';
  ttOpenComments(); // перерисовать панель
};

// ============================================================
// === ЭКРАН ЗАГРУЗКИ ПРИ ЗАПУСКЕ (песни + видео) ===
// ============================================================
const BOOT_FILES=[...TT_VIDEOS.map(v=>({src:v.src})),...tracks.map(t=>({src:t.src}))];
let bootCancelled=false,bootDone=false;
const bootScreen=document.getElementById('bootScreen');
const bootSub=document.getElementById('bootSub');
const bootFill=document.getElementById('bootFill');
const bootPct=document.getElementById('bootPct');
const bootSkipBtn=document.getElementById('bootSkip');
const bootGoBtn=document.getElementById('bootGo');
function bootRender(frac){
  const p=Math.round(Math.max(0,Math.min(1,frac))*100);
  if(bootFill)bootFill.style.width=p+'%';
  if(bootPct)bootPct.textContent=p+'%';
}
// Читаем файл потоком: браузер прогревает кэш, а мы видим реальный прогресс.
async function bootFetch(url,onProg){
  const res=await fetch(url,{cache:'force-cache'});
  if(!res.ok)throw new Error('http '+res.status);
  const total=Number(res.headers.get('content-length'))||0;
  if(res.body&&res.body.getReader){
    const reader=res.body.getReader();let got=0;
    for(;;){
      const r=await reader.read();
      if(r.done)break;
      got+=r.value?r.value.length:0;
      if(total)onProg(Math.min(1,got/total));
    }
  }else{
    await res.arrayBuffer().catch(()=>{});
    onProg(1);
  }
}
async function bootStart(){
  if(!bootScreen)return;
  const total=BOOT_FILES.length;
  const prog=BOOT_FILES.map(()=>0);
  const update=()=>{
    const sum=prog.reduce((a,b)=>a+b,0);
    bootRender(sum/total);
    if(bootSub)bootSub.textContent='Загрузка: '+Math.min(total,Math.round(sum))+' из '+total+' файлов';
  };
  update();
  let idx=0;
  const worker=async()=>{
    while(!bootCancelled){
      const i=idx++;if(i>=total)break;
      try{
        await bootFetch(BOOT_FILES[i].src,p=>{prog[i]=p;update()});
      }catch(e){}
      prog[i]=1;update();
    }
  };
  await Promise.all([worker(),worker(),worker()]);
  if(bootCancelled)return;
  bootDone=true;
  bootRender(1);
  if(bootSub)bootSub.textContent='Всё загружено — жми «Продолжить»';
  if(bootSkipBtn)bootSkipBtn.hidden=true;
  if(bootGoBtn)bootGoBtn.hidden=false;
}
function bootHide(){if(bootScreen)bootScreen.classList.add('hide');}
window.bootSkip=()=>{bootCancelled=true;bootHide();};
window.bootFinish=()=>{bootHide();};
bootStart();
