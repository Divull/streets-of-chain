
const FRAMES = {
  "idle": [
    "../assets/runtime/pavel/idle-01-r17.png",
    "../assets/runtime/pavel/idle-02-r17.png",
    "../assets/runtime/pavel/idle-03-r17.png",
    "../assets/runtime/pavel/idle-04-r17.png",
    "../assets/runtime/pavel/idle-05-r17.png",
    "../assets/runtime/pavel/idle-06-r17.png",
    "../assets/runtime/pavel/idle-07-r17.png"
  ],
  "walk": [
    "../assets/runtime/pavel/walk-01-r18.png",
    "../assets/runtime/pavel/walk-02-r18.png",
    "../assets/runtime/pavel/walk-03-r18.png",
    "../assets/runtime/pavel/walk-04-r18.png",
    "../assets/runtime/pavel/walk-06-r18.png",
    "../assets/runtime/pavel/idle-08-r17.png"
  ],
  "run": [
    "../assets/runtime/pavel/walk-07-r18.png",
    "../assets/runtime/pavel/run-01.png",
    "../assets/runtime/pavel/run-05.png",
    "../assets/runtime/pavel/walk-06-r18.png"
  ],
  "punch": [
    "../assets/runtime/pavel/punch-01-r18.png",
    "../assets/runtime/pavel/punch-02-r18.png",
    "../assets/runtime/pavel/punch-03-r18.png",
    "../assets/runtime/pavel/punch-04-r18.png",
    "../assets/runtime/pavel/punch-05-r18.png"
  ],
  "kick": [
    "../assets/runtime/pavel/punch-06.png",
    "../assets/runtime/pavel/kick-01.png",
    "../assets/runtime/pavel/kick-02.png",
    "../assets/runtime/pavel/kick-03-r18.png",
    "../assets/runtime/pavel/kick-04-r18.png",
    "../assets/runtime/pavel/kick-05-r18.png"
  ],
  "special": [
    "../assets/runtime/pavel/special-01-r18.png",
    "../assets/runtime/pavel/special-02-r18.png",
    "../assets/runtime/pavel/special-04-r18.png",
    "../assets/runtime/pavel/special-01-r18.png"
  ],
  "hammer": [
    "../assets/runtime/pavel/run-06-r18.png",
    "../assets/runtime/pavel/punch-06.png",
    "../assets/runtime/pavel/punch-03-r18.png",
    "../assets/runtime/pavel/kick-04-r18.png",
    "../assets/runtime/pavel/punch-05-r18.png"
  ],
  "hurt": [
    "../assets/runtime/pavel/special-05-r18.png",
    "../assets/runtime/pavel/hurt-01-r18.png",
    "../assets/runtime/pavel/hurt-02-r18.png"
  ],
  "fall": [
    "../assets/runtime/pavel/hurt-03-r18.png",
    "../assets/runtime/pavel/fall-01.png",
    "../assets/runtime/pavel/fall-02.png"
  ],
  "jump": [
    "../assets/runtime/pavel/fall-03-r18.png",
    "../assets/runtime/pavel/jump-01.png",
    "../assets/runtime/pavel/jump-02.png",
    "../assets/runtime/pavel/jump-03-r18.png"
  ]
};
const $=s=>document.querySelector(s),c=$('#c'),g=c.getContext('2d');g.imageSmoothingEnabled=false;// Network builds must not enter the game while its visual assets are missing.
const visualAssets=new Map();
let visualAssetsReady=false, loadingFingerprint='', loadingStarted=performance.now();
function visualAsset(src){
  if(visualAssets.has(src))return visualAssets.get(src).image;
  const image=new Image(),entry={src,image,failed:false,attempt:0};
  visualAssets.set(src,entry);
  image.onload=()=>{entry.failed=false};
  image.onerror=()=>{entry.failed=true};
  image.src=src;
  return image;
}
const images=a=>a.map(visualAsset);
function imageReady(image){return image.complete!==false&&image.naturalWidth>0&&image.naturalHeight>0}
function visualAssetStatus(){
  let ready=0,failed=0;
  for(const entry of visualAssets.values()){
    if(imageReady(entry.image))ready++;
    else if(entry.failed||(entry.image.complete===true&&!entry.image.naturalWidth))failed++;
  }
  return {ready,failed,total:visualAssets.size};
}
function retryVisualAssets(includePending=false){
  loadingStarted=performance.now();loadingFingerprint='';
  for(const entry of visualAssets.values()){
    if(imageReady(entry.image))continue;
    const failed=entry.failed||(entry.image.complete===true&&!entry.image.naturalWidth);
    if(!failed&&!includePending)continue;
    entry.failed=false;entry.attempt++;
    const src=entry.src;
    entry.image.src=src.startsWith('data:')?src:src+(src.includes('?')?'&':'?')+'assetRetry='+Date.now()+'-'+entry.attempt;
  }
}
function renderAssetLoading(status){
  const slow=performance.now()-loadingStarted>45000;
  const fingerprint=[status.ready,status.failed,status.total,slow].join(':');
  if(loadingFingerprint===fingerprint)return;
  loadingFingerprint=fingerprint;
  const panel=$('#panel');
  panel.className='asset-loading-panel';
  panel.innerHTML='<h1>STREETS OF CHAIN</h1><p>Загрузка игровых ресурсов</p><progress aria-label="Загрузка изображений" max="'+status.total+'" value="'+status.ready+'"></progress><p role="status">'+status.ready+' / '+status.total+' · '+Math.floor(status.ready/status.total*100)+'%</p><small>'+(status.failed?'Не загрузилось: '+status.failed+'. Повтори загрузку недостающих изображений.':slow?'Соединение медленное. Дождись загрузки или повтори недостающие файлы.':'Игра начнётся только после загрузки всех изображений.')+'</small>';
  if(status.failed||slow){const retry=document.createElement('button');retry.textContent='Повторить недостающие';retry.onclick=()=>{retryVisualAssets(slow);};panel.append(retry)}
}
function advanceAssetGate(){
  if(visualAssetsReady)return true;
  const status=visualAssetStatus();
  if(status.total>0&&status.ready===status.total){
    visualAssetsReady=true;musicPlayer.preload='auto';menu('menu');return true;
  }
  mode='loading';menuItems=[];keys={};stickX=stickY=0;$('#overlay').style.display='grid';
  renderAssetLoading(status);return false;
}
const hero=Object.fromEntries(Object.entries(FRAMES).map(([k,v])=>[k,images(v)]));const BG=["../assets/runtime/backgrounds/section-01.webp", "../assets/runtime/backgrounds/section-02.webp", "../assets/runtime/backgrounds/section-03.webp", "../assets/runtime/backgrounds/section-04.webp", "../assets/runtime/backgrounds/section-05.webp", "../assets/runtime/backgrounds/section-06.webp", "../assets/runtime/backgrounds/section-07.webp", "../assets/runtime/backgrounds/section-08.webp"],SP=["../assets/runtime/enemies/enemy-01.webp", "../assets/runtime/enemies/enemy-02.webp", "../assets/runtime/enemies/enemy-03.webp", "../assets/runtime/enemies/enemy-04.webp", "../assets/runtime/enemies/enemy-05.webp", "../assets/runtime/enemies/enemy-06.webp", "../assets/runtime/enemies/enemy-07.webp"];const bg=images(BG),sp=images(SP),claudeImg=visualAsset("../assets/references/characters/claude-v034.png");
// Original character remains selectable. New icon-inspired variants are
// faceless and use a texture-only tentacle animation rather than added eyes/mouth.
const uppercutFrames=images(["../assets/runtime/pavel/uppercut-01.png","../assets/runtime/pavel/uppercut-02.png","../assets/runtime/pavel/uppercut-03.png"]);
const idleMotionFrames={
 plane:images(["../assets/runtime/pavel/idle-plane-01.png","../assets/runtime/pavel/idle-plane-02.png","../assets/runtime/pavel/idle-plane-03.png"]),
 phone:images(["../assets/runtime/pavel/idle-phone-01.png","../assets/runtime/pavel/idle-phone-02.png","../assets/runtime/pavel/idle-phone-03.png"]),
 coin:images(["../assets/runtime/pavel/idle-coin-01.png","../assets/runtime/pavel/idle-coin-02.png","../assets/runtime/pavel/idle-coin-03.png"])
};
// R20: reversible, per-pose local render deformation. Source sprite pixels,
// frame dimensions, hand/foot anchors, timing, and hitboxes remain untouched.
// Landmarks are measured from the original contact sheets (210x205 fit).
// Each entry: torso centre; near arm shoulder/elbow/wrist; far arm when visible.
const pavelLeanLandmarks=[
 [[60,91],[37,77,26,103,30,126],[81,77,87,103,94,126]],
 [[292,91],[274,77,264,102,265,127],[314,77,322,104,331,125]],
 [[519,89],[490,77,481,101,487,126],[542,77,548,101,552,124]],
 [[752,89],[724,77,715,102,720,125],[773,77,779,101,784,125]],
 [[985,91],[967,77,955,102,964,125],[1012,77,1018,103,1025,127]],
 [[1211,91],[1189,77,1180,103,1184,125],[1231,76,1239,104,1247,127]],
 [[59,340],[36,327,24,352,30,378],[80,327,86,351,95,377]],
 [[306,340],[302,329,288,350,305,380],[314,344,319,364,327,381]],
 [[541,340],[534,328,525,355,539,386]],
 [[760,340],[758,327,751,351,783,371],[739,345,735,366,741,377]],
 [[993,340],[982,327,969,351,966,382],[1002,343,1002,365,1014,376]],
 [[1220,340],[1210,327,1205,349,1238,366],[1191,343,1188,366,1189,378]],
 [[88,597],[84,577,76,603,94,636],[62,598,59,620,61,632]],
 [[344,589],[345,567,314,581,295,606],[373,586,376,605,384,610]],
 [[565,596],[563,571,535,580,518,608],[592,586,590,608,620,607]],
 [[779,595],[773,571,762,591,785,612],[802,583,799,600,819,587]],
 [[997,591],[972,574,966,595,993,601],[1022,581,1038,600,1040,584]],
 [[1222,593],[1195,573,1189,595,1208,599],[1243,571,1271,572,1303,575]],
 [[74,100],[80,73,112,74,156,75],[48,76,39,95,47,101]],
 [[315,101],[290,78,277,94,297,101],[335,87,346,98,367,92]],
 [[543,102],[527,77,517,97,555,104],[565,87,573,102,589,106]],
 [[755,101],[717,78,710,99,727,109],[775,78,789,98,784,81]],
 [[983,102],[952,76,946,96,962,111],[1001,75,1003,87,1016,70]],
 [[1212,103],[1180,78,1172,96,1197,105],[1230,84,1236,91,1237,73]],
 [[52,354],[28,327,23,345,54,349],[67,327,71,343,60,342]],
 [[314,351],[300,326,293,345,338,354],[286,341,282,348,285,354]],
 [[539,348],[514,327,507,347,548,346],[553,328,573,353,560,338]],
 [[768,351],[742,328,736,351,773,346],[788,337,790,356,804,358]],
 [[991,350],[969,327,960,353,1009,351]],
 [[1220,350],[1183,327,1181,355,1231,357]],
 [[68,601],[37,577,34,598,61,597],[89,578,105,599,101,580]],
 [[294,591],[264,577,253,600,254,628],[316,574,333,594,345,609]],
 [[535,591],[498,582,497,604,515,621],[548,569,569,584,588,595]],
 [[753,588],[727,581,722,608,750,613],[764,567,793,579,819,586]],
 [[1009,586],[982,568,999,624,1048,690]],
 [[1240,601],[1254,555,1245,596,1269,629],[1307,587,1324,611,1358,624]],
 [[143,56],[149,58,126,64,158,67]],
 [[294,92],[278,77,263,102,263,125],[330,90,330,118,343,119]],
 [[527,94],[507,78,487,102,484,126],[546,88,543,115,551,115]],
 [[754,94],[738,79,725,86,704,94],[775,94,787,119,805,133]],
 [[984,95],[972,78,956,93,959,126],[1010,91,1017,113,1035,132]],
 [[1241,100],[1218,85,1192,102,1213,127],[1280,89,1288,114,1290,96]],
 [[72,355],[80,335,98,347,130,321],[55,336,53,351,55,361]],
 [[302,350],[283,335,273,351,282,360],[326,326,342,312,338,284]],
 [[527,347],[502,328,496,348,520,344],[543,334,550,350,546,339]],
 [[752,347],[726,330,714,353,747,358],[773,330,783,350,797,323]],
 [[984,347],[955,330,943,356,945,385],[999,331,1019,340,1059,329]],
 [[1210,347],[1182,328,1172,348,1190,371],[1229,329,1235,353,1243,378]],
 [[54,597],[31,579,29,593,73,590],[76,604,84,619,88,615]],
 [[283,597],[260,579,255,598,303,585],[305,581,314,598,309,588]],
 [[524,600],[497,578,484,610,494,638],[541,581,546,601,550,580]],
 [[754,599],[731,580,717,598,746,586],[774,583,782,609,789,637]],
 [[981,599],[950,578,945,610,957,636],[995,582,1005,602,1036,575]]
];
const pavelLeanProfiles=new WeakMap(),pavelLeanCache=new WeakMap();
const pavelBodyFrames=[...new Set([...Object.values(hero).flat(),...uppercutFrames,...Object.values(idleMotionFrames).flat()])];
for(let i=0;i<pavelBodyFrames.length;i++)pavelLeanProfiles.set(pavelBodyFrames[i],{index:i,points:pavelLeanLandmarks[i]});
function leanDisplacement(x,y,segments,torso){
  let dx=0,dy=0;
  if(torso&&torso[0]){
    const [cx,cy]=torso[0],u=(x-cx)/29,v=(y-cy)/25,r=u*u+v*v;
    if(r<2.5)dx+=(x-cx)*.105*Math.pow(Math.max(0,1-r/2.5),1.5);
  }
  for(const arm of segments){
    for(let j=0;j<2;j++){
      const [ax,ay,bx,by]=arm.slice(j*2,j*2+4);
      const len=Math.hypot(bx-ax,by-ay);if(len<4)continue;
      const ux=(bx-ax)/len,uy=(by-ay)/len,px=-uy,py=ux;
      const along=(x-ax)*ux+(y-ay)*uy,perp=(x-ax)*px+(y-ay)*py;
      const width=j===0?15:11;
      if(along<-7||along>len+5||Math.abs(perp)>width*1.7)continue;
      const start=Math.min(1,Math.max(0,(along+7)/9));
      const end=Math.min(1,Math.max(0,(len+5-along)/(j===0?10:13)));
      const taper=start*end*Math.pow(Math.max(0,1-(perp/(width*1.7))**2),1.5);
      const d=perp*(j===0?.30:.22)*taper;
      dx+=px*d;dy+=py*d;
    }
  }
  return [Math.max(-6,Math.min(6,dx)),Math.max(-6,Math.min(6,dy))];
}
function pavelRenderFrame(image){
  if(settings.athleticPavel===false||!image?.naturalWidth||!pavelLeanProfiles.has(image))return image;
  if(pavelLeanCache.has(image))return pavelLeanCache.get(image);
  const {index,points}=pavelLeanProfiles.get(image);if(!points)return image;
  const w=image.naturalWidth,h=image.naturalHeight,scale=Math.min(2,210/w,205/h),ox=index%6*230+10,oy=Math.floor((index%18)/6)*250+25;
  const local=p=>p.map((n,j)=>n-(j%2===0?ox:oy));
  const torso=[local(points[0])],arms=points.slice(1).map(local);
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const cx=canvas.getContext('2d',{willReadFrequently:true});cx.imageSmoothingEnabled=false;cx.drawImage(image,0,0);
  const source=cx.getImageData(0,0,w,h);if(!source?.data)return image;
  const out=cx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const [dx,dy]=leanDisplacement((x+.5)*scale,(y+.5)*scale,arms,torso);
    const sx=Math.floor(x+.5+dx/scale),sy=Math.floor(y+.5+dy/scale);
    if(sx<0||sx>=w||sy<0||sy>=h)continue;
    const a=(sy*w+sx)*4,b=(y*w+x)*4;
    out.data[b]=source.data[a];out.data[b+1]=source.data[a+1];out.data[b+2]=source.data[a+2];out.data[b+3]=source.data[a+3];
  }
  cx.putImageData(out,0,0);pavelLeanCache.set(image,canvas);return canvas;
}

const idleMotionAnchors={plane:[.493,.480,.406],phone:[.508,.492,.492],coin:[.493,.493,.493]};
const claudeForms=[
  {name:'Классический',img:claudeImg},
  {name:'A · Лучи',img:images(["../assets/runtime/enemies/claude-01-r12.webp"])[0]},
  {name:'B · Иконка',img:images(["../assets/runtime/enemies/claude-02-r12.webp"])[0]},
  {name:'C · Энергия',img:images(["../assets/runtime/enemies/claude-03-r12.webp"])[0]},
  {name:'D · Иконка · асимметрия',img:images(["../assets/runtime/enemies/claude-04-r13.webp"])[0]},
  {name:'F · Утверждённый Claude',img:images(["../assets/runtime/enemies/claude-approved-r14.webp"])[0]}
];
const pepePlushImg=visualAsset("../assets/runtime/enemies/pepe-plush-r17.webp");
const clawdImg=images(["../assets/runtime/enemies/clawd-square-r14.webp"])[0];
const CLAUDE_DEFAULT_SKIN=5;
const CLAUDE_FORM_ORDER=[5,1,2,3,4,0];
const CLAUDE_SKIN_REVISION=14;
function normalizeClaudeSkin(value){return Number.isInteger(value)&&value>=0&&value<claudeForms.length?value:CLAUDE_DEFAULT_SKIN}
function migrateClaudeSkin(value,revision,explicit=false){
  if(!explicit&&(revision<14&&value===4||revision<13&&value===2))return CLAUDE_DEFAULT_SKIN;
  return normalizeClaudeSkin(value);
}
function activeClaudeImage(skin){const image=claudeForms[normalizeClaudeSkin(skin)].img;return image?.naturalWidth&&image?.naturalHeight?image:claudeImg}

let settings={athleticPavel:true,stick:false,sound:true,music:true,fx:true,claudeSkin:CLAUDE_DEFAULT_SKIN,claudeSkinRevision:0,claudeSkinExplicit:false};try{Object.assign(settings,JSON.parse(localStorage.getItem('soc-test05')||'{}'))}catch(e){}settings.claudeSkin=migrateClaudeSkin(settings.claudeSkin,settings.claudeSkinRevision,settings.claudeSkinExplicit);settings.claudeSkinRevision=CLAUDE_SKIN_REVISION;function save(){try{localStorage.setItem('soc-test05',JSON.stringify(settings))}catch(e){}$('#pad').style.display=settings.stick?'none':'grid';$('#stick').style.display=settings.stick?'block':'none';if(!settings.sound||!settings.fx)stopFightVoice();if(!settings.sound&&ac)ac.suspend().catch(()=>{});syncMusic();}
let ac;
const finalMusicSrc="../assets/music/Street_Resistance_Seamless.mp3";
const musicTracks={
  street:{src:finalMusicSrc,volume:.72},
  first:{src:"../assets/music/First_Connection.mp3",volume:.70},
  pepe:{src:"../assets/music/Industrial_Core.mp3",volume:.65},
  claude:{src:"../assets/music/Bridge_Final_Showdown.mp3",volume:.72}
};
// Reuse one media element: Safari grants autoplay permission per element,
// so creating a separate one for the boss can leave the battle silent.
const musicPlayer=new Audio();musicPlayer.preload="none";musicPlayer.src=finalMusicSrc;
musicPlayer.id="game-music";musicPlayer.hidden=true;document.body.append(musicPlayer);
musicPlayer.loop=true;musicPlayer.volume=musicTracks.street.volume;
let musicKey='street', musicNeedsGesture=false;
const fightVoiceSrc="../assets/music/Fight_Announcer_Sharp.mp3";
let fightVoiceBuffer=null,fightVoiceLoading=null,fightVoiceSource=null;
function changeMusic(key){
  if(key===musicKey)return;
  const prev=musicTracks[musicKey];
  musicKey=key;
  const cue=musicTracks[key];
  // A fresh cue starts at zero; retain the authorized media element.
  if(prev.src!==cue.src) musicPlayer.src=cue.src;
  else musicPlayer.currentTime=0;
  musicPlayer.volume=cue.volume*(fightVoiceSource?.buffer? .40:1);
  syncMusic();
}
// Decode the original voice into the already user-unlocked effects context.
// This avoids relying on permission for a second HTML media element in iOS Safari.
function prepareFightVoice(){
  if(fightVoiceBuffer)return Promise.resolve(fightVoiceBuffer);
  if(!ac||typeof ac.decodeAudioData!=='function')return Promise.resolve(null);
  if(!fightVoiceLoading){
    const context=ac;
    fightVoiceLoading=(async()=>{
      let buffer;
      if(fightVoiceSrc.startsWith('data:')){
        const raw=atob(fightVoiceSrc.slice(fightVoiceSrc.indexOf(',')+1));
        const bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        buffer=bytes.buffer;
      }else{
        const response=await fetch(fightVoiceSrc);
        if(!response.ok)throw Error('Fight voice not loaded');
        buffer=await response.arrayBuffer();
      }
      const decoded=await context.decodeAudioData(buffer);
      if(context===ac)fightVoiceBuffer=decoded;
      return fightVoiceBuffer;
    })().catch(()=>null).finally(()=>{fightVoiceLoading=null});
  }
  return fightVoiceLoading;
}
function stopFightVoice(){
  const previous=fightVoiceSource;fightVoiceSource=null;
  if(previous){previous.onended=null;try{previous.stop()}catch(e){}}
  musicPlayer.volume=musicTracks[musicKey].volume;
}
function playFightVoice(cue){
  if(!cue||cue.voiceRequested)return;
  cue.voiceRequested=true;
  if(!settings.sound||!settings.fx||!ac)return;
  const play=buffer=>{
    if(!buffer||fightCue!==cue||cue.elapsed>.18||!settings.sound||!settings.fx||ac?.state!=='running')return;
    try{
      stopFightVoice();
      const source=ac.createBufferSource(),volume=ac.createGain();
      source.buffer=buffer;volume.gain.value=.88;
      source.connect(volume).connect(ac.destination);
      fightVoiceSource=source;
      // Temporarily lower, never restart or replace, the existing boss music.
      musicPlayer.volume=musicTracks[musicKey].volume*.40;
      source.onended=()=>{if(fightVoiceSource===source){fightVoiceSource=null;musicPlayer.volume=musicTracks[musicKey].volume}};
      source.start();
    }catch(e){stopFightVoice()}
  };
  if(fightVoiceBuffer&&ac.state==='running')play(fightVoiceBuffer);
  else prepareFightVoice().then(play);
}
function syncMusic(){
  if(!settings.sound||!settings.music||mode!=='play'){
    musicPlayer.pause();musicNeedsGesture=false;return;
  }
  const result=musicPlayer.play();
  if(result)result.then(()=>{musicNeedsGesture=false;}).catch(error=>{
    musicNeedsGesture=error?.name==='NotAllowedError';
    if(error?.name!=='AbortError')console.warn('Music playback:',error);
  });
}
function retryMusic(){
  if(mode==='play'&&settings.sound&&settings.music&&(musicNeedsGesture||musicPlayer.paused))syncMusic();
}
document.addEventListener('pointerdown',retryMusic,true);
document.addEventListener('keydown',retryMusic,true);
// The page is a standalone game, not selectable document text. WebKit can
// display a native selection/callout even when a layer has pointer-events:none.
function cancelNativeGameGesture(event){if(event.cancelable)event.preventDefault()}
for(const name of ['contextmenu','selectstart','dragstart'])
  document.addEventListener(name,cancelNativeGameGesture,{capture:true,passive:false});
document.addEventListener('selectionchange',()=>{
  const selection=window.getSelection?.();
  if(selection&&!selection.isCollapsed)selection.removeAllRanges();
});
// Pointer controls already process pointerdown/up. Cancel the legacy touch
// default only there and on the playfield; keep real click buttons (Start,
// Select and menu buttons) and scrolling the menu working as before.
document.addEventListener('touchstart',event=>{
  if(!event.target.closest?.('#overlay, button:not([data-k])'))
    cancelNativeGameGesture(event);
},{capture:true,passive:false});
document.addEventListener('touchmove',event=>{
  if(!event.target.closest?.('#overlay'))cancelNativeGameGesture(event);
},{capture:true,passive:false});

function audio(){if(!settings.sound)return;try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});prepareFightVoice()}catch(e){}}function tone(f,d=.1,type='square',v=.035){if(!settings.sound||!settings.fx||!ac||ac.state!=='running')return;try{let o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f*.7,n+d);a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(a).connect(ac.destination);o.start();o.stop(n+d)}catch(e){}}
let fxSampleContext=null,fxSamples={};
function physicalFX(kind='punch'){
  if(!settings.sound||!settings.fx||!ac||ac.state!=='running'||!ac.createBuffer)return;
  try{
    if(fxSampleContext!==ac){fxSampleContext=ac;fxSamples={}}
    const rate=ac.sampleRate||44100,heavy=kind==='heavy',paper=kind==='paper',swing=kind==='swing',blocked=kind==='block';
    if(!fxSamples[kind]){
      const variants=[];
      for(let v=0;v<3;v++){
        const duration=paper?.34:swing?.16:heavy?.26:.18;
        const sample=ac.createBuffer(1,Math.round(rate*duration),rate),data=sample.getChannelData(0);
        let slow=0,mid=0,phase=0,rng=1234567+v*913;
        for(let i=0;i<data.length;i++){
          const t=i/rate; rng=(Math.imul(rng,1664525)+1013904223)>>>0;
          const n=rng/2147483648-1;slow+=.055*(n-slow);mid+=.24*(n-mid);
          if(paper||swing){
            const env=Math.sin(Math.PI*Math.min(1,t/duration))**1.6;
            const flutter=paper?.55+.45*Math.sin(t*95+v)**2:1;
            data[i]=(n-mid)*env*flutter*(paper?.23:.15)+mid*env*.12;
          }else{
            const freq=(heavy?140:205)*(1+.07*v)*Math.exp(-t*18)+42;
            phase+=2*Math.PI*freq/rate;
            const attack=Math.min(1,t*1600),thump=Math.sin(phase)*Math.exp(-t*(heavy?20:32));
            const slap=(n-slow)*Math.exp(-t*(blocked?75:48)),body=slow*Math.exp(-t*24);
            data[i]=attack*((heavy?.54:.43)*thump+.40*slap+.28*body);
          }
        }
        variants.push(sample);
      }
      fxSamples[kind]=variants;
    }
    const list=fxSamples[kind],source=ac.createBufferSource(),gain=ac.createGain();
    source.buffer=list[Math.floor(Math.random()*list.length)];gain.gain.value=paper?.72:swing?.48:heavy?.91:.84;
    source.connect(gain).connect(ac.destination);source.start();
  }catch(e){}
}

// Chapter I is independent of the existing City of Players prototype.
// Its one wide source image is sampled by the scrolling camera, with a
// uniform ground baseline. No repeated backgrounds or joins between zones.
const CH1_LENGTH=3400,CH1_SECTIONS=['У дома','Проходной двор','Офисы у канала','Набережная'];
const CH1_GATES=[855,1710,2530,CH1_LENGTH-45];
const ch1Panorama=visualAsset("../assets/runtime/level01/panorama.webp");
const ch1Art=images(["../assets/runtime/level01/spam-bot.webp","../assets/runtime/level01/server-guard.webp","../assets/runtime/level01/glitch-bot.webp","../assets/runtime/level01/virus.webp","../assets/runtime/level01/office-heavy.webp","../assets/runtime/level01/first-bug.webp"]);
const ch1IntroSrc="../assets/story/level01-intro-v3.mp4";
const CH1_ENEMIES=[
 {name:'SPAM BOT',hp:30,height:70,pelvis:.59,speed:93,range:57,damage:4,wind:.26,cd:.90},
 {name:'SERVER GUARD',hp:56,height:124,pelvis:.62,speed:55,range:73,damage:8,wind:.52,cd:1.45},
 {name:'GLITCH BOT',hp:38,height:107,pelvis:.61,speed:116,range:60,damage:5,wind:.31,cd:.90},
 {name:'VIRUS',hp:44,height:74,pelvis:.55,speed:76,range:63,damage:6,wind:.46,cd:1.65,ranged:true},
 {name:'OFFICE HEAVY',hp:75,height:132,pelvis:.62,speed:51,range:80,damage:10,wind:.64,cd:1.65},
 {name:'FIRST BUG',hp:230,height:133,pelvis:.58,speed:108,range:116,damage:12,wind:.60,cd:1.6,boss:true}
];
let chapterOne=false,ch1Wave=0,ch1IntroVideo=null,ch1Complete=false;
function syncChapterControls(){
 const combo=$('#combo'),select=$('#select'),xButton=$('[data-k="x"]'),footer=$('footer');
 if(combo){combo.style.display=chapterOne?'none':'';combo.disabled=chapterOne}
 if(select){select.style.display=chapterOne?'none':'';select.disabled=chapterOne}
 if(xButton){xButton.disabled=chapterOne;xButton.style.opacity=chapterOne?'.22':''}
 const weaponLabel=$('#weapon');if(weaponLabel)weaponLabel.textContent=chapterOne?'2013 · САМОЛЁТИК':weapon?'BAN HAMMER':'TON BOOST';
 if(footer)footer.textContent=chapterOne?'A — рука · B — нога · A+B — блок · Y — самолётик · L — бег · R — прыжок · суперприёмы ещё закрыты':'A — рука · B — нога · A+B — блок · X — суперудар · Y — самолётик · двойное направление — бег · ▲▲ / пробел — прыжок · C / R3 — COMBO · SELECT — смена спецприёма · геймпад: LB/LT — бег · RB/RT — прыжок';
}
function setupChapterOne(){
 reset();chapterOne=true;ch1Wave=0;ch1Complete=false;p.x=110;p.y=318;stage=0;cam=0;energy=0;props=[];pickups=[];es=[];
 const formations=[
   [[0,470,282],[2,645,341]],
   [[0,1100,322],[1,1265,270],[2,1450,350]],
   [[1,1940,271],[3,2120,331],[4,2300,302]],
   [[2,2705,263],[3,2810,348],[4,2990,300]],
   [[5,3170,310]]
 ];
 formations.forEach((wave,section)=>wave.forEach(([kind,x,y],i)=>{
   const cfg=CH1_ENEMIES[kind];
   es.push({type:kind+7,section,x,y,hp:cfg.hp,max:cfg.hp,cd:.5+i*.34,hit:0,wind:0,recover:0,death:0,knock:0,dir:-1,step:0,motion:0,patrol:x,patrolDir:-1,retreat:0,windKind:'melee'});
 }));
 [[745,350],[1555,256],[2430,345],[2950,250]].forEach(([x,y],i)=>props.push({x,y,kind:i%2,hp:2,drop:'health'}));
 changeMusic('first');syncChapterControls();
}
function finishChapterIntro(){
 if(ch1IntroVideo){ch1IntroVideo.onended=null;ch1IntroVideo.onerror=null;ch1IntroVideo.pause?.();ch1IntroVideo=null}
 if(mode==='chapterIntro')menu('play');
}
function startChapterOne(withIntro=true){setupChapterOne();menu(withIntro?'chapterIntro':'play');}
function renderChapterIntro(){
 const panel=$('#panel');panel.className='chapter-intro-panel';panel.innerHTML='<h1>2013 · РОЖДЕНИЕ МЕССЕНДЖЕРА</h1><p>Анимационное вступление</p>';
 const video=document.createElement('video');video.src=ch1IntroSrc;video.playsInline=true;video.muted=true;video.preload='auto';video.autoplay=true;video.controls=true;
 video.className='chapter-intro-video';video.onended=finishChapterIntro;video.onerror=finishChapterIntro;panel.append(video);ch1IntroVideo=video;
 const skip=document.createElement('button');skip.textContent='Пропустить вступление';skip.onclick=finishChapterIntro;panel.append(skip);
 menuItems=[[skip.textContent,finishChapterIntro]];
 video.play?.()?.catch(()=>{}); // user gesture normally grants playback; skip remains available.
}
function ch1RightLimit(){return ch1Wave<4?CH1_GATES[ch1Wave]:CH1_LENGTH-45}
function chapterWaveUpdate(){
 if(!chapterOne||ch1Complete)return;
 if(es.some(e=>e.section===ch1Wave&&(e.hp>0||e.death>0)))return;
 if(ch1Wave<4){
   ch1Wave++;p.hp=Math.min(100,p.hp+8);energy=0;
   fx.push({kind:'reward',x:p.x,y:p.y-110,label:ch1Wave===4?'ПЕРВЫЙ БАГ':'ПУТЬ СВОБОДЕН',color:'#d5ffae',life:1.3,duration:1.3});
 }else{ch1Complete=true;menu('win')}
}
function updateCh1Enemy(e,dt){
 const cfg=CH1_ENEMIES[e.type-7];if(!cfg)return;
 const lo=Math.max(55,(e.section===4?2700:e.section*850)-35),hi=e.section>=3?CH1_LENGTH-60:(e.section+1)*850+60;
 e.motion=Math.max(0,e.motion-dt*5);
 if(e.hit>0||e.death>0){
   e.x=clamp(e.x+e.knock*dt,lo,hi);e.knock*=Math.pow(.03,dt);
   e.hit=Math.max(0,e.hit-dt);e.death=Math.max(0,e.death-dt);return;
 }
 if(e.hp<=0||e.section!==ch1Wave)return;
 const dx=p.x-e.x,dy=p.y-e.y,dist=Math.abs(dx);
 if(e.wind<=0&&dist>7)e.dir=Math.sign(dx);
 e.cd-=dt;
 if(e.wind>0){
   e.wind-=dt;
   if(e.wind<=0){
     if(e.windKind==='bolt'){
       enemyBolts.push({x:e.x+e.dir*45,y:e.y,dir:e.dir,life:1.4,type:10,age:0});
     }else{
       if(dist<cfg.range+18&&Math.abs(dy)<31&&dx*e.dir>=-12)hurtPlayer(cfg.damage,!!cfg.boss,e.x);
       if(cfg.boss){e.retreat=.52;e.recover=.30}
     }
     e.recover=cfg.boss?.42:.30;e.cd=cfg.cd*(cfg.boss&&e.hp<e.max*.5?.75:1);
   }
   return;
 }
 if(e.recover>0){e.recover=Math.max(0,e.recover-dt);return}
 const oldX=e.x,oldY=e.y;
 if(e.retreat>0){e.retreat-=dt;e.x=clamp(e.x-e.dir*140*dt,lo,hi);}
 else if(dist>640){
   if(e.x<e.patrol-42)e.patrolDir=1;else if(e.x>e.patrol+42)e.patrolDir=-1;
   e.dir=e.patrolDir;e.x=clamp(e.x+e.dir*cfg.speed*.4*dt,lo,hi);
 }else{
   if(cfg.ranged&&dist>80&&dist<290&&Math.abs(dy)<24&&e.cd<=0){e.windKind='bolt';e.wind=cfg.wind;return}
   if(dist<cfg.range&&Math.abs(dy)<27&&e.cd<=0&&p.z<27){e.windKind='melee';e.wind=cfg.wind;return}
   const ideal=cfg.ranged&&Math.abs(dy)<35?165:cfg.range*.76;
   const crowded=es.some(peer=>peer!==e&&peer.hp>0&&peer.section===e.section&&Math.abs(peer.x-e.x)<36&&Math.abs(peer.y-e.y)<22&&(peer.x-e.x)*e.dir>0);
   if(dist>ideal&&!crowded)e.x=clamp(e.x+e.dir*cfg.speed*dt,lo,hi);
   const lane=crowded?(e.y<308?36:-36):dy;
   if(Math.abs(lane)>3)e.y=clamp(e.y+Math.sign(lane)*Math.min(Math.abs(lane),dt*(e.type===9?81:56)),245,370);
 }
 const moved=Math.hypot(e.x-oldX,(e.y-oldY)*1.45);
 e.step+=moved*.13;if(moved>.02)e.motion=Math.min(1,e.motion+dt*12);
}
function drawChapterOne(){
 const img=ch1Panorama;
 rect(0,0,W,420,'#423a4a');
 if(!img?.naturalWidth)return;
 // Reproject ground separately to retain the depth of the existing fight lanes.
 // The source is one continuous panorama: both samples share the same x transform.
 const sw=img.naturalWidth,sh=img.naturalHeight,split=Math.round(sh*.735);
 const sx=cam/CH1_LENGTH*sw,ww=W/CH1_LENGTH*sw;
 g.drawImage(img,sx,0,ww,split,0,66,W,178);
 g.drawImage(img,sx,split,ww,sh-split,0,244,W,176);
 const gate=ch1RightLimit()-cam;
 if(ch1Wave<4&&gate>0&&gate<W){
   g.save();g.strokeStyle='#ffe4ac66';g.lineWidth=2;g.setLineDash?.([6,5]);g.beginPath();g.moveTo(gate,248);g.lineTo(gate,400);g.stroke();g.restore();
   rect(gate-87,78,174,21,'#101a2bcc');text('СНАЧАЛА БОЙ',gate-71,93,'#f7d094',12);
 }
}
function drawCh1Enemy(e){
 const idx=e.type-7,cfg=CH1_ENEMIES[idx],img=ch1Art[idx];if(!cfg||!img?.naturalWidth)return;
 const H=cfg.height,sw=img.naturalWidth,sh=img.naturalHeight,k=H/sh,w=sw*k;
 const step=Math.sin(e.step||0)*(e.motion||0),strike=e.recover>.18,wind=e.wind>0,tilt=wind?-.055:strike?.095:0;
 g.save();if(e.death>0){g.globalAlpha=clamp(e.death/.48,0,1);g.rotate(-(1-e.death/.48)*e.dir*.85)}
 g.scale(e.dir===-1?1:-1,1);if(e.hit>0)g.globalAlpha*=.77;
 if(idx===3||idx===5){
   const bob=step*2+(wind?-3:0);
   g.translate(strike?-5:0,bob);g.rotate(tilt);
   const cut=Math.round(sh*.60),lower=H-cut*k,mid=Math.round(sw/2);
   for(const [side,sx,pw] of [[-1,0,mid],[1,mid,sw-mid]]){
     const lift=Math.max(0,step*side*5);
     g.save();g.translate(0,-lower);g.transform(1,0,step*side*4/lower,(lower-lift)/lower,0,0);
     g.drawImage(img,sx,cut-1,pw,sh-cut+1,sx*k-w/2,-k,pw*k,lower+k);g.restore();
   }
   g.drawImage(img,0,0,sw,cut+2,-w/2,-H,w,(cut+2)*k);
 }else{
   const cut=Math.round(sh*cfg.pelvis),upper=cut*k,lower=H-upper,mid=Math.round(sw/2);
   for(const [side,sx,pw] of [[-1,0,mid],[1,mid,sw-mid]]){
     const lift=Math.max(0,step*side*6),offset=step*side*7;
     g.save();g.translate(0,-lower);g.transform(1,0,offset/lower,(lower-lift)/lower,0,0);
     g.drawImage(img,sx,cut-1,pw,sh-cut+1,sx*k-w/2,-k,pw*k,lower+k);g.restore();
   }
   g.save();g.translate(0,-lower);g.rotate(-tilt);
   g.drawImage(img,0,0,sw,cut+2,-w/2,-upper,w,(cut+2)*k);g.restore();
 }
 if(wind){g.strokeStyle=idx===3?'#94ff6c':'#ffb56e';g.globalAlpha=.65;g.lineWidth=2;g.beginPath();g.ellipse(-w*.20,-H*.56,9+Math.sin(t*15)**2*3,8,0,0,Math.PI*2);g.stroke()}
 g.restore();
 if(e.hp>0&&(wind||e.hit||cfg.boss)){text(cfg.name,-Math.min(49,cfg.name.length*3.4),-H-13,cfg.boss?'#d9ff91':'#ffe2be',10);rect(-24,-H-9,48,4,'#2e243b');rect(-24,-H-9,48*e.hp/e.max,4,cfg.boss?'#8fe64d':'#e47a72')}
}

const L=1160,N=8,W=960,names=['Набережная','Магазины','Подземный переход','Стройка','Индустриальный квартал','Парковка','Сквер','Выход на мост'], types=['GangsterLand','Lost Dogs','Bombie','Pixelverse','Mechaversus','Мем-бандит','Boss Pepe'], FACE=[1,1,1,1,1,1,1];const COMBO_COST=20,GRAM_BLUE='#38baf4';let comboCharge=0,comboNext=0,comboBanner=null,training=false;let p,es,props,pickups,shots,fx,stage,cam,t,score,grams,energy,mode='menu',selection=0,weapon=0,keys={},stickX=0,stickY=0,runUntil=0,lastDir='',lastTap=0,lastUpTap=0,beat=0,menuItems=[],boss=null,bossDone=false,duel=false,smokeClouds=[],enemyBolts=[],pepeSeen=false,pepeIntroSeen=false,intro=null,fightCue=null;function reset(){chapterOne=false;ch1Wave=0;ch1Complete=false;comboCharge=0;comboNext=0;comboBanner=null;training=false;stopFightVoice();musicPlayer.pause();if(musicTracks[musicKey].src!==finalMusicSrc)musicPlayer.src=finalMusicSrc;musicKey='street';musicPlayer.currentTime=0;musicPlayer.volume=musicTracks.street.volume;musicNeedsGesture=false;boss=null;bossDone=false;duel=false;smokeClouds=[];enemyBolts=[];pepeSeen=false;pepeIntroSeen=false;intro=null;fightCue=null;p={x:100,y:305,hp:100,dir:1,cd:0,anim:'idle',at:0,hurt:0,z:0,vz:0,walkPhase:0,guard:false,guardRelease:false,guardFlash:0,combo:null,idleClock:0};es=[];props=[];pickups=[];shots=[];fx=[];stage=cam=t=score=grams=beat=0;energy=100;for (let j = 0; j < N; j++) {
  const wave = [
    [0, 1], [1, 2, 0], [2, 3, 1], [2, 4, 3],
    [4, 3, 2], [0, 4, 5], [5, 1, 3], [6],
  ][j];
  wave.forEach((type, k) => {
    const hp = type === 6 ? 340 : 35 + j * 3;
    es.push({x:j*L+(type===6?555:310+k*235), y:[275,335,247][k],
      type,hp,max:hp,cd:.35+k*.3,hit:0,dir:-1,section:j,step:0,motion:0,
      wind:0,recover:0,death:0,knock:0});
  });
  props.push({x:j*L+185,y:242,kind:j%2,hp:2,drop:['gram','health','energy'][j%3]});
  if (j !== N-1) props.push({x:j*L+815,y:354,kind:(j+1)%2,hp:2,drop:['health','energy','gram'][j%3]});
}
keys={};stickX=stickY=0;runUntil=0;syncComboUI();syncChapterControls();}reset();save();
function setupComboTraining(){
  reset();training=true;p.x=100;p.y=305;props=[];
  es=[0,1,0,2,3,4,5].map((type,i)=>({x:440+i*94,y:[305,340,270,305,338,264,305][i],type,hp:145,max:145,cd:.75+i*.15,hit:0,dir:-1,section:0,step:0,motion:0,wind:0,recover:0,death:0,knock:0,patrol:440+i*94,patrolDir:i%2?1:-1}));
  pickups=[[142,305],[214,305],[290,305],[350,345],[420,260],[496,343],[555,305],[632,272],[710,345],[790,305],[890,265],[970,345]].map(([x,y])=>({x,y,kind:'gram',age:1}));
}
function syncComboUI(){
  const button=$('#combo');if(!button)return;
  const label='COMBO '+comboCharge+'/'+COMBO_COST;
  if(button.textContent!==label)button.textContent=label;
  button.className=comboCharge>=COMBO_COST?'combo-ready':'';
}

function setWeapon(){if(chapterOne)return;weapon=1-weapon;$('#weapon').textContent=weapon?'BAN HAMMER':'TON BOOST';tone(500,.08,'sine')}function menu(m){if(!visualAssetsReady){advanceAssetGate();return}if(m!=='play')stopFightVoice();mode=m;keys={};stickX=stickY=0;selection=m==='claudeForms'?Math.max(0,CLAUDE_FORM_ORDER.indexOf(settings.claudeSkin)):0;$('#overlay').style.display=m==='play'?'none':'grid';if(m==='play'){audio();syncMusic();return}syncMusic();renderMenu()}
function renderMenu(){if(mode==='chapterIntro'){renderChapterIntro();return}const panel=$('#panel');panel.className=mode==='claudeForms'?'claude-form-panel':mode==='menu'?'main-menu-panel':'';let title='STREETS OF CHAIN',sub='Test R22 · Глава I · Первый Баг';if(mode==='menu')menuItems=[['Играть: Глава I',()=>startChapterOne(true)],['Тест: уровень I (без вступления)',()=>startChapterOne(false)],['Город игроков',()=>{reset();menu('play')}],['Тест: комбо',()=>{setupComboTraining();menu('play')}],['Тест: парковка',()=>{reset();stage=5;p.x=5*L+165;p.y=324;cam=clamp(p.x-310,0,N*L-W);menu('play')}],['Тест: Pepe',()=>{reset();stage=N-1;p.x=(N-1)*L+250;p.y=305;cam=clamp(p.x-310,0,N*L-W);changeMusic('pepe');menu('play')}],['Тест: Claude',()=>{reset();spawnBoss();menu('play')}],['Образы Claude',()=>menu('claudeForms')],['Настройки',()=>menu('settings')]];else if(mode==='claudeForms'){
  title='ОБРАЗЫ CLAUDE';sub='Выбран: '+claudeForms[settings.claudeSkin].name+' · нажми образ для боя';
  menuItems=[...(CLAUDE_FORM_ORDER.map(i=>[claudeForms[i].name+(i===settings.claudeSkin?' · ✓':''),()=>{settings.claudeSkin=i;settings.claudeSkinExplicit=true;save();reset();spawnBoss();menu('play')},i])),
    ['Тест: превращение в Clawd',()=>{reset();spawnBoss(false);hitBoss(boss.max);menu('play')},'pet'],
    ['Назад',()=>menu('menu')]];
}else if(mode==='pause'){title='ПАУЗА';menuItems=[['Продолжить',()=>menu('play')],['Настройки',()=>menu('settingsPause')],['Главное меню',()=>menu('menu')]]}else if(mode.startsWith('settings')){title='НАСТРОЙКИ';menuItems=[['Павел: '+(settings.athleticPavel?'АТЛЕТИЧНЫЙ':'КЛАССИЧЕСКИЙ'),()=>{settings.athleticPavel=!settings.athleticPavel;save();renderMenu()}],['Управление: '+(settings.stick?'ДЖОЙСТИК':'КРЕСТОВИНА'),()=>{settings.stick=!settings.stick;save();renderMenu()}],['Общий звук: '+(settings.sound?'ВКЛ':'ВЫКЛ'),()=>{settings.sound=!settings.sound;save();audio();renderMenu()}],['Музыка: '+(settings.sound&&settings.music?'ВКЛ':'ВЫКЛ'),()=>{if(settings.sound)settings.music=!settings.music;save();renderMenu()}],['Эффекты: '+(settings.sound&&settings.fx?'ВКЛ':'ВЫКЛ'),()=>{if(settings.sound)settings.fx=!settings.fx;save();renderMenu()}],['Назад',()=>menu(mode==='settingsPause'?'pause':'menu')]]}else{title=mode==='win'?(chapterOne?'ПЕРВЫЙ БАГ ПОБЕЖДЁН!':'МОСТ ОТКРЫТ!'):'GAME OVER';sub='Очки: '+score+' · '+Math.floor(t)+' сек.';menuItems=[['Повторить',()=>{if(chapterOne)setupChapterOne();else if(training)setupComboTraining();else reset();menu('play')}],['Главное меню',()=>menu('menu')]]}panel.innerHTML='<h1>'+title+'</h1><p>'+sub+'</p>';
if(mode==='win'&&bossDone&&clawdImg.naturalWidth){const pet=document.createElement('img');pet.src=clawdImg.src;pet.alt='Clawd';pet.className='victory-pet';panel.append(pet);const caption=document.createElement('p');caption.textContent='CLAUDE → CLAWD';caption.className='victory-caption';panel.append(caption)}
menuItems.forEach(([label,fn,art],i)=>{let b=document.createElement('button');b.textContent=label;
if(art!==undefined){const thumb=document.createElement('img');thumb.src=(art==='pet'?clawdImg:claudeForms[art].img).src;thumb.alt='';thumb.className='form-thumb';b.classList?.add('form-option');b.append(thumb)}
b.className=(art!==undefined?'form-option ':'')+(i===selection?'selected':'');b.onclick=()=>{audio();fn()};panel.append(b)});let small=document.createElement('small');small.textContent='SELECT — выбор · START — подтверждение';panel.append(small);let nav=document.createElement('div');nav.style.cssText='display:flex;gap:10px';for(const [label,fn] of [['SELECT',select],['START',start]]){let b=document.createElement('button');b.textContent=label;b.onclick=fn;nav.append(b)}panel.append(nav)}
function select(){if(!visualAssetsReady)return;if((boss?.dying||fightCue)&&mode==='play')return;if(mode==='play')setWeapon();else{selection=(selection+1)%menuItems.length;renderMenu()}}function start(){if(!visualAssetsReady)return;audio();if((boss?.dying||fightCue)&&mode==='play')return;if(mode==='chapterIntro'){finishChapterIntro();return}if(intro){finishIntro();return}if(mode==='play')menu('pause');else menuItems[selection]?.[1]()}$('#select').onclick=select;$('#start').onclick=start; // menu overlay has equivalent buttons for touch
function jump(){if(mode!=='play'||intro||fightCue||boss?.dying||p.vz||p.z||p.atk||p.combo||p.guard||p.hurt>.13)return;p.vz=430;tone(320,.12,'triangle')}
function press(k){if(!visualAssetsReady)return;if(mode==='chapterIntro'){if(k==='a'||k==='b')finishChapterIntro();return}if(chapterOne&&(k==='x'||k==='combo'))return;if((boss?.dying||fightCue)&&mode==='play')return;if(intro){if(k==='a'||k==='b')finishIntro();return}if(!keys[k]&&k==='combo')startCombo();if(!keys[k]&&(k==='left'||k==='right')){let n=performance.now();if(lastDir===k&&n-lastTap<350)runUntil=t+10;lastDir=k;lastTap=n}if(!keys[k]&&k==='up'&&(duel||performance.now()-lastUpTap<350))jump();if(k==='up')lastUpTap=performance.now();keys[k]=true}function release(k){keys[k]=false;if(k==='left'||k==='right')runUntil=0}document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.dataset.k==='jump'?jump():press(b.dataset.k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>release(b.dataset.k)});let stick=$('#stick');function drag(e){if(intro||fightCue||boss?.dying)return;let r=stick.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.35),y=(e.clientY-r.top-r.height/2)/(r.height*.35),d=Math.max(1,Math.hypot(x,y));stickX=x/d;stickY=y/d;$('#knob').style.transform=`translate(calc(-50% + ${stickX*r.width*.24}px),calc(-50% + ${stickY*r.height*.24}px))`}stick.onpointerdown=e=>{e.preventDefault();stick.setPointerCapture(e.pointerId);drag(e)};stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))drag(e)};stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=()=>{stickX=stickY=0;$('#knob').style.transform='translate(-50%,-50%)'};const km={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',j:'a',k:'b',u:'x',i:'y',c:'combo',C:'combo',Shift:'run',' ':'jump',Space:'jump'};onkeydown=e=>{if(e.key==='Enter'&&!e.repeat){start();return}if((e.key==='Tab'||e.key==='q')&&!e.repeat){e.preventDefault();select();return}if(e.key===' '&&mode==='play')e.preventDefault();const kmv=km[e.key];if(kmv){e.preventDefault();if(!e.repeat)(kmv==='jump'?jump():press(kmv))}};onkeyup=e=>{if(km[e.key]&&km[e.key]!=='jump')release(km[e.key])};onblur=()=>{keys={};stickX=stickY=0};
let gp={},padName='';
function hold(k,v){if(v&&!gp[k])press(k);else if(!v&&gp[k])release(k);gp[k]=v}
function padReleaseAll(){for(let k of ['left','right','up','down','a','b','x','y','run','combo'])if(gp[k])release(k);gp={}}
function pollPad(){let pads;try{pads=navigator.getGamepads?navigator.getGamepads():[]}catch(e){return}let any=false;
for(let pd of pads){if(!pd)continue;any=true;padName=pd.id;let b=pd.buttons,a=pd.axes,on=i=>!!(b[i]&&b[i].pressed);
hold('left',on(14)||(a[0]||0)<-.5);hold('right',on(15)||(a[0]||0)>.5);hold('up',on(12)||(a[1]||0)<-.5);hold('down',on(13)||(a[1]||0)>.5);
hold('a',on(0));hold('b',on(1));hold('x',on(2));hold('y',on(3));hold('run',on(4)||on(6));hold('combo',on(11));
let jb=on(5)||on(7);if(jb&&!gp.jb){gp.jb=1;jump()}else if(!jb)gp.jb=0;
let sb=on(8);if(sb&&!gp.sel){gp.sel=1;select()}else if(!sb)gp.sel=0;
let tb=on(9);if(tb&&!gp.st){gp.st=1;start()}else if(!tb)gp.st=0;break}
if(!any&&padName){padName='';padReleaseAll()}}
addEventListener('gamepadconnected',e=>{padName=e.gamepad?e.gamepad.id:'gamepad'});
addEventListener('gamepaddisconnected',()=>{padName='';padReleaseAll()});
const PEPE_OUTRO_SECONDS=2.7;
function pepeBlocking(){return es.some(e=>e.type===6&&(e.hp>0||e.death>0))}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));function hitEnemy(e, damage, dir = p.dir, heavy = false) {
  if(e.hp<=0)return;
  if(e.type===6&&e.evade>0&&!heavy){fx.push({kind:'reward',x:e.x,y:e.y-118,label:'УКЛОНЕНИЕ',color:'#b8e9cf',life:.48,duration:.48});return}
  e.hp = Math.max(0, e.hp - damage);
  e.hit = heavy ? .38 : .2;
  e.wind = 0;
  physicalFX(heavy?'heavy':'punch');
  e.knock = dir * (heavy ? 265 : 112);
  if(e.type===6&&e.hp>0){
    e.pepeHits=(e.pepeHits||0)+1;
    if(e.pepeHits>=2||heavy){
      e.pepeHits=0;e.retreat=.76;e.evade=.28;e.hit=.12;e.pepeDodgeLane=e.y<301?1:-1;
      e.cd=Math.max(e.cd,.4);
    }
  }
  fx.push({kind:'hit', x:e.x, y:e.y-64, life:.21, duration:.21, dir});
  if (!e.hp) {
    e.death = e.type===6?PEPE_OUTRO_SECONDS:.48;
    if(e.type===6){
      e.evade=e.retreat=e.wind=e.recover=e.knock=0;
      e.plush=false;smokeClouds=[];enemyBolts=enemyBolts.filter(b=>b.type!==6);
    }
    score += e.type === 12 ? 1000 : e.type === 6 ? 450 : 100;
    if(!chapterOne)energy = Math.min(100, energy + 10);
    if (e.type === 6 || Math.random() < .25) p.hp = Math.min(100, p.hp + 10);
    tone(440,.13,'triangle');
  }
}

const BOSS_DROP_HITS=4,CLAUDE_OUTRO_SECONDS=4.3;
function dropBossReward(){
  if(pickups.length>=2)return; // keep the arena clear; no endless piles
  const hpNeed=(100-p.hp)/20, energyNeed=(100-energy)/30;
  const kind=hpNeed===energyNeed?(boss.dropNumber%2?'energy':'health'):hpNeed>energyNeed?'health':'energy';
  const toward=Math.sign(p.x-boss.x)||-boss.dir||-1;
  pickups.push({x:clamp(boss.x+toward*108,85,W-85),y:boss.y,kind,age:0,originX:boss.x,bossDrop:true});
  boss.dropNumber++;
  tone(610,.12,'triangle');
}
function hitBoss(d){
  if(!boss||boss.dying||boss.hp<=0||d<=0)return;
  boss.hp-=d;boss.hit=.2;score+=10;physicalFX(d>=35?'heavy':'punch');
  if(boss.hp<=0){
    boss.hp=0;boss.dying=CLAUDE_OUTRO_SECONDS;boss.st='defeated';boss.stt=0;boss.chain=false;score+=1500;
    keys={};stickX=stickY=runUntil=0;shots=[];
    p.atk=null;p.combo=null;p.idleClock=0;p.z=p.vz=p.cd=p.at=p.hurt=0;p.guard=false;p.guardRelease=false;p.guardFlash=0;p.anim='idle';
    fx.push({x:boss.x,y:boss.y,life:.8,duration:.8,kind:'ring',dir:1});tone(150,.6,'triangle');return
  }
  boss.dropHits++;
  if(boss.dropHits>=BOSS_DROP_HITS){boss.dropHits=0;dropBossReward()}
}
function spawnBoss(withIntro=true){
  stopFightVoice();intro=null;fightCue=null;duel=true;cam=0;stage=N-1;shots=[];pickups=[];fx=[];smokeClouds=[];enemyBolts=[];
  p.x=215;p.y=350;p.z=p.vz=p.cd=p.at=p.hurt=0;p.atk=null;p.combo=null;p.idleClock=0;p.anim='idle';p.dir=1;p.walkPhase=0;p.guard=false;p.guardRelease=false;p.guardFlash=0;
  keys={};stickX=stickY=runUntil=0;
  boss={x:730,y:350,skin:normalizeClaudeSkin(settings.claudeSkin),hp:520,max:520,dir:-1,cd:1.4,hit:0,st:'idle',stt:0,reach:210,double:0,dying:0,dropHits:0,dropNumber:0,chatLeft:0,chatNext:5.5};
  changeMusic('claude');tone(70,.5,'sawtooth');if(withIntro)beginIntro('claude')
}const moves = {
  a: {anim:'punch', open:.12, duration:.34, range:77, lane:33, damage:17},
  b: {anim:'kick', open:.16, duration:.44, range:100, lane:38, damage:24},
  y: {anim:'punch', open:.16, duration:.57},
  boost: {anim:'special', open:.22, duration:.66, range:180, lane:75, damage:42, cost:35},
  hammer: {anim:'hammer', open:.32, duration:.72, range:144, lane:55, damage:62, cost:35},
};
function attack(kind) {
  if(chapterOne&&kind==='x')return;
  if (fightCue||boss?.dying||p.combo||p.cd > 0 || p.hurt > .13 || p.guard) return;
  const name = kind === 'x' ? (weapon ? 'hammer' : 'boost') : kind;
  const move = moves[name];
  if ((move.cost && energy < move.cost) || (name === 'hammer' && p.z > 8)) return;
  energy -= move.cost || 0;
  p.anim = move.anim;
  p.at = 0;
  p.cd = move.duration;
  p.atk = {...move, name, dir:p.dir, done:false};
}
// Gram-powered three-contact chain, independent of energy specials.
const COMBO_HITS=[{time:.22,damage:21,range:98},{time:.58,damage:23,range:108},{time:1.00,damage:44,range:124}];
const COMBO_DURATION=1.49,COMBO_NAMES=['GRAM RUSH','GRAM RISE'];
function startCombo(){
  if(chapterOne)return false;
  if(mode!=='play'||intro||fightCue||boss?.dying||comboCharge<COMBO_COST||p.combo||p.atk||p.cd>0||p.hurt>.13||p.guard||p.z||p.vz)return false;
  const variant=comboNext;comboNext=1-comboNext;comboCharge-=COMBO_COST;syncComboUI();
  p.combo={variant,time:0,index:0,hits:0,dir:p.dir,travel:0};p.idleClock=0;
  p.anim='combo';p.cd=COMBO_DURATION;p.at=0;comboBanner={name:COMBO_NAMES[variant],hits:0,life:COMBO_DURATION+.65};
  return true;
}
function comboAdvance(c,dt){
  const target=58*smooth(c.time/1.05),advance=Math.max(0,target-c.travel);c.travel=target;
  const nx=clamp(p.x+c.dir*advance,duel?65:35,duel?W-65:chapterOne?ch1RightLimit():training?L-45:N*L-45);
  if(canMove(nx,p.y,p.x,p.y))p.x=nx;
}
function comboImpact(c,part,index){
  let connected=false;
  const final=index===2,rise=final&&c.variant===1;
  const eligible=(e,pad=0)=>e.hp>0&&(e.x-p.x)*c.dir>=-14-pad&&Math.abs(e.x-p.x)<=part.range+pad&&Math.abs(e.y-p.y)<43;
  physicalFX('swing');
  for(const e of es){
    if(duel||!eligible(e))continue;
    const old=e.hp;hitEnemy(e,part.damage,c.dir,final);if(e.hp>=old)continue;connected=true;
    if(final&&e.type!==6){
      e.knock=c.dir*(rise?270:390);e.hit=Math.max(e.hit,.60);if(e.death)e.death=Math.max(e.death,.72);
      if(rise){e.launchTime=.65;e.launchTotal=.65;e.launchY=0;}
      else{e.launchTime=.38;e.launchTotal=.38;e.launchY=0;e.kickLaunch=true;}
    }else if(!final&&e.type!==6)e.knock=c.dir*42;
  }
  if(boss?.hp>0&&eligible(boss,42)){hitBoss(part.damage);connected=true}
  if(connected)c.hits++;
  if(comboBanner){comboBanner.hits=c.hits;comboBanner.life=Math.max(comboBanner.life,.66)}
  if(final)fx.push({kind:'comboArc',x:p.x+c.dir*42,y:p.y-67,life:.33,duration:.33,dir:c.dir,rise});
}
function updateCombo(dt){
  const c=p.combo;if(!c)return false;
  c.time+=dt;comboAdvance(c,dt);p.dir=c.dir;
  while(c.index<COMBO_HITS.length&&c.time>=COMBO_HITS[c.index].time){
    comboImpact(c,COMBO_HITS[c.index],c.index);c.index++;
    if(!p.combo||boss?.dying)return true;
  }
  if(c.time>=COMBO_DURATION){p.combo=null;p.cd=0;p.anim='idle';p.at=0;}
  return true;
}
function comboPose(c){
  const t=c.time;
  if(t<.12)return [hero.punch[0],.39];
  if(t<.29)return [hero.punch[1],.39];
  if(t<.40)return [hero.punch[4],.39];
  if(t<.52)return [hero.punch[3],.39];
  if(t<.68)return [hero.punch[2],.39];
  if(t<.76)return [hero.punch[4],.39];
  if(c.variant===1){
    if(t<.88)return [uppercutFrames[0],.48];
    if(t<1.00)return [uppercutFrames[1],.48];
    if(t<1.22)return [uppercutFrames[2],.48];
    if(t<1.35)return [uppercutFrames[1],.48];
    return [hero.hammer[0],.50];
  }
  if(t<.92)return [hero.kick[0],.39];
  if(t<1.06)return [hero.kick[1],.39];
  if(t<1.18)return [hero.kick[2],.39];
  if(t<1.31)return [hero.kick[4],.39];
  return [hero.kick[5],.39];
}
// R21: attachment in the original punch-03 sprite, measured at the extended fingers.
const PAVEL_FRAME_SCALE=.88, PAVEL_WIDE_ANCHOR=.39;
function actorScale(y,tag) {
  return duel?(tag==='boss'||tag==='pickup'?1.15:1.48):depthScale(y);
}
function paperRelease(dir) {
  const frame=hero.punch[2], w=frame.naturalWidth||96, h=frame.naturalHeight||127;
  const scale=actorScale(p.y,'hero'), k=scale*PAVEL_FRAME_SCALE;
  // drawHero places its sprite above its ground anchor; jump offset is local too.
  // Plane's folded grip is at (-8,0), so that point (not its centre) meets the hand.
  return {x:p.x+dir*(k*w*(92/96-PAVEL_WIDE_ANCHOR)+8),
          y:Math.round(p.y)-scale*p.z+k*h*(32/127-1)};
}
function strike(a) {
  if (a.name === 'y') {
    const hand=paperRelease(a.dir);
    shots.push({...hand,hitX:p.x+a.dir*40,firstDt:Math.max(0,p.at-a.open),
      ground:p.y,section:stage,dir:a.dir,life:1.1});
    physicalFX('paper');
    return;
  }
  const hammer = a.name === 'hammer', radial = a.name === 'boost';
  const inRange = (target, padding = 0) => {
    const dx = (target.x - p.x) * a.dir;
    return Math.abs(dx) < a.range + padding &&
      Math.abs(target.y - p.y) < a.lane &&
      (radial || dx > -12 - padding);
  };
  physicalFX('swing');
  if (hammer || radial) {
    fx.push({x:p.x+(hammer ? a.dir*66 : 0),y:p.y,
      kind:hammer ? 'slam' : 'ring',dir:a.dir,life:.48,duration:.48});
  }
  for (const e of es) {
    if (!duel && e.hp > 0 && (!chapterOne||e.section===ch1Wave) && inRange(e,e.type===12?36:0)) hitEnemy(e,a.damage,a.dir,hammer);
  }
  if (boss?.hp > 0 && inRange(boss,42)) hitBoss(a.damage);
  for (const o of duel?[]:props) {
    if (o.hp <= 0 || !inRange(o)) continue;
    o.hp -= a.cost ? 2 : 1;
    if (o.hp <= 0) {
      score += 30;
      pickups.push({x:o.x+Math.sign(a.dir||1)*6,y:o.y,kind:o.drop||'gram',age:0});
      fx.push({x:o.x,y:o.y-11,kind:'hit',dir:a.dir,life:.21,duration:.21});
    }
  }
}
const rewardSpecs={
  gram:{label:'GRAM +10',color:GRAM_BLUE},
  health:{label:'HP +20',color:'#86e6a7'},
  energy:{label:'ENERGY +30',color:'#79dfff'}
};
function updatePickups(dt){
  for(const prize of pickups){
    prize.age+=dt;
    if(prize.age<(prize.bossDrop?.44:.28)||p.z>15||Math.abs(prize.x-p.x)>29||Math.abs(prize.y-p.y)>21)continue;
    if(prize.kind==='health'&&p.hp>=100||prize.kind==='energy'&&energy>=100)continue;
    if(prize.kind==='gram'){grams+=10;comboCharge+=10;score+=10;syncComboUI()}
    else if(prize.kind==='health')p.hp=Math.min(100,p.hp+20);
    else energy=Math.min(100,energy+30);
    prize.taken=true;
    fx.push({kind:'reward',x:prize.x,y:prize.y-20,label:rewardSpecs[prize.kind].label,color:rewardSpecs[prize.kind].color,life:.9,duration:.9});
  }
  pickups=pickups.filter(prize=>!prize.taken);
}
function bossAI(dt){
  const b=boss,rage=b.hp<b.max*.5;
  b.hit-=dt;b.stt+=dt;b.y=350;
  if(b.dying){b.dying-=dt;if(b.dying<=0){boss=null;bossDone=true;menu('win')}return}
  const delta=p.x-b.x,dist=Math.abs(delta);
  // Short in-world taunt, not a modal or a combat interruption.
  b.chatLeft=Math.max(0,(b.chatLeft||0)-dt);
  b.chatNext=(b.chatNext??5.5)-dt;
  if(b.chatNext<=0&&b.st!=='strike'&&b.st!=='wind'){
    b.chatLeft=2.4;b.chatNext=11.5;
  }
  if(['idle','retreat','recover'].includes(b.st)&&dist>12)b.dir=Math.sign(delta);
  if(b.st==='idle'){
    // Stalk to striking distance; leave room to circle back after each swing.
    const target=rage?205:180;
    if(dist>target+12)b.x+=b.dir*dt*(rage?86:72);
    else if(dist<105)b.x-=b.dir*dt*64;
    b.x=clamp(b.x,110,W-110);
    b.cd-=dt;
    if(b.cd<=0&&dist<=target+35){
      b.st='wind';b.stt=0;b.double=0;tone(120,.22,'sawtooth');
    }
  }else if(b.st==='wind'){
    if(b.stt>=.45){b.st='strike';b.stt=0;b.reach=rage?250:210}
  }else if(b.st==='strike'){
    if(b.stt>=.22){
      if(dist<b.reach&&delta*b.dir>-24&&Math.abs(p.y-b.y)<40&&p.z<25)hurtPlayer(rage?13:10,true,b.x);
      b.chain=rage&&!b.double;b.st='recover';b.stt=0;
    }
  }else if(b.st==='recover'){
    if(b.stt>=.35){
      if(b.chain){b.st='wind';b.double=1;b.chain=false}
      else{b.st='retreat';b.double=0;b.cd=rage?.75:1.15}
      b.stt=0;
    }
  }else if(b.st==='retreat'){
    // Back away from Pavel after the attack, then pause briefly before the next approach.
    if(b.stt<=.76&&dist<340)b.x=clamp(b.x-b.dir*112*dt,110,W-110);
    if(b.stt>=1.02){b.st='idle';b.stt=0}
  }
}
function hurtPlayer(damage, bossStrike=false, sourceX=null) {
  if (p.hurt > 0 || p.z > 24) return;
  // A standard front guard absorbs most damage but never protects against
  // smoke or an attack from behind. Chip damage and stationary defense keep it fair.
  if(p.guard&&Number.isFinite(sourceX)&&(sourceX-p.x)*p.dir>=-4){
    p.hp=Math.max(0,p.hp-Math.max(1,Math.ceil(damage*.22)));
    p.guardFlash=.22;physicalFX('block');return;
  }
  p.guard=false;
  p.hp = Math.max(0,p.hp-damage);
  p.hurt = .45;
  if (p.atk && !p.atk.done) {
    p.atk = null;
    p.cd = .23;
  }
  physicalFX(bossStrike?'heavy':'punch');
}
function updateEnemy(e, dt) {
  if(chapterOne&&e.type>=7){updateCh1Enemy(e,dt);return}
  const lo = e.section*L+115, hi = (e.section+1)*L-132;
  const ranged=e.type===3||e.type===4;
  e.flash=Math.max(0,(e.flash||0)-dt);
  e.motion = Math.max(0,e.motion-dt*5);
  if(e.launchTime>0){
    e.launchTime=Math.max(0,e.launchTime-dt);
    const u=1-e.launchTime/(e.launchTotal||.65);
    e.launchY=Math.max(0,Math.sin(Math.PI*u))*(e.kickLaunch?17:68);
    if(!e.launchTime){e.launchY=0;e.kickLaunch=false}
  }
  if(e.type===6){
    if(e.hp<=0){
      if(e.death>0){e.death=Math.max(0,e.death-dt);if(!e.death)e.plush=true}
      return;
    }
    e.evade=Math.max(0,(e.evade||0)-dt);
  }
  if (e.hit > 0 || e.death > 0) {
    e.x = clamp(e.x+e.knock*dt,lo,hi);
    e.knock *= Math.pow(.023,dt);
    e.hit = Math.max(0,e.hit-dt);
    e.death = Math.max(0,e.death-dt);
    return;
  }
  if(!e.hp||duel||(!training&&Math.abs(e.x-p.x)>680))return;
  if(training&&Number.isFinite(e.patrol)&&Math.abs(e.x-p.x)>230){
    const old=e.x;
    if(e.x<e.patrol-42)e.patrolDir=1;else if(e.x>e.patrol+42)e.patrolDir=-1;
    e.dir=e.patrolDir;e.x=clamp(e.x+e.patrolDir*dt*54,lo,hi);
    e.step+=Math.abs(e.x-old)*.13;e.motion=Math.min(1,e.motion+dt*12);return;
  }
  if (e.wind<=0 && Math.abs(p.x-e.x)>6) e.dir=Math.sign(p.x-e.x);
  e.cd -= dt;
  if (e.wind > 0) {
    e.wind -= dt;
    if (e.wind <= 0) {
      if(e.type===6){
        const rage=e.hp<e.max*.5;
        if(e.windKind==='coin'){
          enemyBolts.push({x:e.x+e.dir*52,y:e.y,dir:e.dir,life:1.6,type:6,age:0});
          physicalFX('swing');e.recover=.30;e.cd=rage?1.05:1.65;e.retreat=.32;
        }else{
          smokeClouds.push({x:e.x+e.dir*48,y:e.y,visualY:e.y-93*depthScale(e.y),dir:e.dir,age:0,life:1.35,hit:false,type:6});
          e.recover=.38;e.retreat=.82;e.cd=rage?1.5:2.05;
        }
      }else if(e.windKind==='bolt'){
        // Visible telegraph -> arcade energy projectile, fixed lane.
        enemyBolts.push({x:e.x+e.dir*53,y:e.y,dir:e.dir,life:1.8,type:e.type});
        e.flash=.14;e.recover=.42;e.cd=e.type===3?1.8:2.45;
        tone(e.type===3?230:130,.09,'triangle',.035);
      }else{
        if((p.x-e.x)*e.dir>-9&&Math.abs(p.x-e.x)<71&&Math.abs(p.y-e.y)<28)hurtPlayer(5,false,e.x);
        e.recover=.32;e.cd=1.1;
      }
    }
    return;
  }
  if (e.recover > 0) {
    e.recover = Math.max(0,e.recover-dt);
    return;
  }
  if(e.type===6&&e.retreat>0){
    const old=e.x;
    e.retreat=Math.max(0,e.retreat-dt);
    if(Math.abs(p.x-e.x)<340)e.x=clamp(e.x-e.dir*(e.evade>0?186:116)*dt,lo,hi);
    if(e.pepeDodgeLane){const ny=clamp(e.y+e.pepeDodgeLane*92*dt,232,370);if(parkingPlaces.every(o=>penetration(e.x,ny,o)<=penetration(e.x,e.y,o)))e.y=ny;if(e.retreat<=0)e.pepeDodgeLane=0}
    const moved=e.x-old;
    if(Math.abs(moved)>.01){e.step+=moved*e.dir*.13;e.motion=Math.min(1,e.motion+dt*12)}
    return;
  }
  const dx=p.x-e.x, dy=p.y-e.y;
  if (Math.abs(dx)>7) e.dir=Math.sign(dx);
  const distance=Math.abs(dx), range=e.type===3?365:265;
  if(ranged&&distance>82&&distance<range&&Math.abs(dy)<24&&e.cd<=0){
    e.windKind='bolt';e.wind=e.type===3?.48:.62;return;
  }
  if(e.type===6&&distance>=175&&distance<355&&Math.abs(dy)<28&&e.cd<=0){
    e.windKind='coin';e.wind=e.hp<e.max*.5?.43:.68;return;
  }
  if (distance<(e.type===6?175:59) && Math.abs(dy)<(e.type===6?32:24) && e.cd<=0 && (e.type===6||p.z<24)) {
    e.windKind='melee';e.wind=e.type===6?(e.hp<e.max*.5?.48:.65):.35;return;
  }
  const oldX=e.x, oldY=e.y;
  const speed=e.type===1?112:e.type===6?(e.hp<e.max*.5?112:88):67+e.type*5;
  const crowded=es.some(peer=>peer!==e && peer.hp>0 && peer.section===e.section &&
    Math.abs(peer.x-e.x)<32 && Math.abs(peer.y-e.y)<23 && (peer.x-e.x)*e.dir>0);
  const proposedX=Math.abs(dx)>(e.type===6?130:ranged&&Math.abs(dy)<35&&distance>82?(e.type===3?220:175):48)&&!crowded?clamp(e.x+e.dir*speed*dt,lo,hi):e.x;
  let lane=crowded?(e.y<302?-29:29):dy;
  const car=parkingPlaces.find(o=>penetration(proposedX,e.y,o)>0);
  if(car){
    // Choose an open side of the road, rather than walking through a car.
    const upper=car.y-car.hy-10,lower=car.y+car.hy+10;
    const target=p.y<=upper?upper:p.y>=lower?lower:Math.abs(e.y-upper)<Math.abs(e.y-lower)?upper:lower;
    lane=clamp(target,232,370)-e.y;
  }else e.x=proposedX;
  if(Math.abs(lane)>4){
    const ny=clamp(e.y+Math.sign(lane)*Math.min(Math.abs(lane),dt*55),232,370);
    if(parkingPlaces.every(o=>penetration(e.x,ny,o)<=penetration(e.x,e.y,o)))e.y=ny;
  }
  const travelled=Math.hypot(e.x-oldX,(e.y-oldY)*1.45);
  e.step+=travelled*.13;
  if (travelled>.05) e.motion=Math.min(1,e.motion+dt*12);
}
function updateEnemyBolts(dt){
  for(const shot of enemyBolts){
    const old=shot.x;
    shot.x+=shot.dir*(shot.type===6?295:shot.type===3?326:250)*dt;shot.age=(shot.age||0)+dt;
    shot.life-=dt;
    const crossed=(x,margin)=>Math.min(old,shot.x)-margin<=x&&x<=Math.max(old,shot.x)+margin;
    if(!chapterOne&&parkingPlaces.some(car=>Math.abs(shot.y-car.y)<car.hy&&crossed(car.x,car.hx))){
      shot.life=0;continue;
    }
    if(shot.life>0&&crossed(p.x,16)&&Math.abs(shot.y-p.y)<25&&p.z<28){
      hurtPlayer(shot.type===6?11:shot.type===3?7:10,false,p.x-shot.dir*40);shot.life=0;
    }
  }
  enemyBolts=enemyBolts.filter(s=>s.life>0);
}
function updateSmoke(dt){
  for(const cloud of smokeClouds){
    cloud.x+=cloud.dir*185*dt;cloud.age+=dt;cloud.life-=dt;
    const radius=20+cloud.age*17;
    if(!cloud.hit && Math.abs(p.x-cloud.x)<radius+14 && Math.abs(p.y-cloud.y)<25+cloud.age*9 && p.z<28 && p.hurt<=0){
      hurtPlayer(12);cloud.hit=true;
    }
  }
  smokeClouds=smokeClouds.filter(c=>c.life>0);
}
function penetration(x,y,box){
  const ax=box.hx-Math.abs(x-box.x),ay=box.hy-Math.abs(y-box.y);
  return ax>0&&ay>0?Math.min(ax,ay):0;
}
function canMove(x,y,oldX,oldY){
  if(duel||p.z>=24)return true;
  const boxes=[...props.filter(o=>o.hp>0).map(o=>({x:o.x,y:o.y,hx:24,hy:13})),...(chapterOne?[]:parkingPlaces)];
  return boxes.every(box=>{
    const n=penetration(x,y,box),o=penetration(oldX,oldY,box);
    // A landing on an obstacle may move outward; never traps the player inside.
    return n===0||n<o-1e-6||(o>0&&n<=o&&Math.hypot(x-box.x,y-box.y)>Math.hypot(oldX-box.x,oldY-box.y));
  });
}
// Short, non-blocking-for-the-browser comic panels before each boss.
// Only simulation is paused; the requested boss music continues.
const bridgeGate={x:N*L-260,y:260,hx:92,yMax:285};
const bossComics={
  pepe:{title:'ПЕРЕД МОСТОМ',name:'BOSS PEPE',lines:[
    {speaker:'boss',lines:['Дальше не пройдёшь, Павел.','Это мой мост!']},
    {speaker:'hero',lines:['Я не привык спрашивать','разрешения на свободный проход.']}
  ]},
  claude:{title:'ПОСЛЕДНИЙ РУБЕЖ',name:'ANTROPIC CLAUDE',lines:[
    {speaker:'boss',lines:['Павел, твоя цепочка','обрывается здесь.']},
    {speaker:'hero',lines:['Тогда пора открыть','следующий блок.']}
  ]}
};
const INTRO_PANEL_SECONDS=4.1,FIGHT_CUE_SECONDS=1.0;
function beginIntro(key){
  changeMusic(key); // start the encounter cue before the first panel
  intro={key,elapsed:0};fightCue=null;
  keys={};stickX=stickY=runUntil=0;p.atk=null;p.combo=null;p.idleClock=0;p.cd=0;p.anim='idle';p.guard=false;p.guardRelease=false;
}
function finishIntro(){
  const key=intro?.key;
  intro=null;keys={};stickX=stickY=runUntil=0;
  if(key&&!boss?.dying){fightCue={key,elapsed:0};playFightVoice(fightCue)}
}
function finishFightCue(){
  stopFightVoice();fightCue=null;keys={};stickX=stickY=runUntil=0;
  lastTap=lastUpTap=-Infinity;lastDir='';$('#knob').style.transform='translate(-50%,-50%)';
}
function updateFightCue(dt){
  if(!fightCue)return false;
  fightCue.elapsed+=dt;
  if(fightCue.elapsed+1e-8>=FIGHT_CUE_SECONDS)finishFightCue();
  return true;
}
function updateIntro(dt){
  if(!intro)return false;
  intro.elapsed+=dt;
  if(intro.elapsed>=INTRO_PANEL_SECONDS*bossComics[intro.key].lines.length)finishIntro();
  return true;
}
function bridgeEntryReached(){
  return Math.abs(p.x-bridgeGate.x)<bridgeGate.hx&&p.y<=bridgeGate.yMax&&p.z<8;
}
function updateGuard(){
  const chord=!!keys.a&&!!keys.b;
  if(chord)p.guardRelease=true;
  else if(!keys.a&&!keys.b)p.guardRelease=false;
  if(chord&&!p.z&&!p.vz&&p.hurt<=.13&&p.atk&&!p.atk.done&&['a','b'].includes(p.atk.name)){
    p.atk=null;p.cd=0;
  }
  p.guard=chord&&!p.z&&!p.vz&&p.hurt<=.13&&!p.atk;
  if(p.guard){p.anim='guard';p.at=0;}
}
const IDLE_DELAY=4.0,IDLE_INTERVAL=7.0;
function updateIdleMotion(dt,moving){
  const input=Object.values(keys).some(Boolean)||Math.abs(stickX)>.04||Math.abs(stickY)>.04;
  if(moving||input||p.atk||p.combo||p.guard||p.hurt||p.z||p.vz||intro||fightCue||boss?.dying){p.idleClock=0;return}
  const prev=p.idleClock||0;p.idleClock=prev+dt;
  const before=idleMotionPose(prev),after=idleMotionPose(p.idleClock);
  if(before?.kind===after?.kind&&after){
    if(after.kind==='plane'&&before.time<1.91&&after.time>=1.91)physicalFX('paper');
    if(after.kind==='coin'&&before.time<1.83&&after.time>=1.83)tone(1530,.076,'sine',.026);
  }
}
function idleMotionPose(clock){
  if(clock<IDLE_DELAY)return null;
  const dur=clock-IDLE_DELAY,index=Math.floor(dur/IDLE_INTERVAL),time=dur%IDLE_INTERVAL;
  const list=chapterOne?['plane','phone']:['plane','phone','coin'];const kind=list[index%list.length];
  if(time>=3.16||time<.38)return null;
  let frame=0;
  if(kind==='plane')frame=time<1.12?0:time<1.91?1:2;
  else if(kind==='phone')frame=time<.76?0:time<1.35?1:time<2.9?2:0;
  else frame=time<.88?0:time<1.1?2:time<1.53?1:time<2.45?2:0;
  return {kind,frame,time};
}
function update(dt) {
  if(updateIntro(dt)||updateFightCue(dt))return;
  // The fight is over. Give the transformation a readable, input-safe
  // interval without increasing the completion time, extra score or attacks.
  if(boss?.dying){
    p.at+=dt;
    for(const effect of fx)effect.life-=dt;fx=fx.filter(effect=>effect.life>0);
    bossAI(dt);return;
  }
  t += dt;
  p.cd -= dt;if(comboBanner){comboBanner.life-=dt;if(comboBanner.life<=0)comboBanner=null;}syncComboUI();
  p.hurt = Math.max(0,p.hurt-dt);
  p.guardFlash=Math.max(0,(p.guardFlash||0)-dt);
  p.at += dt;
  energy = chapterOne?0:Math.min(100,energy+dt*3);
  if (p.vz || p.z) {
    p.z += p.vz*dt;
    p.vz -= 1400*dt;
    if (p.z<=0) {p.z=0;p.vz=0}
  }
  if(!p.combo)updateGuard();else p.guard=false;
  const comboActive=updateCombo(dt);
  if (p.atk && !p.atk.done && p.at>=p.atk.open) {
    p.atk.done=true;
    strike(p.atk);
  }
  if (p.cd<=0) p.atk=null;
  let dx=(+!!keys.right-+!!keys.left)||stickX, dy=(+!!keys.down-+!!keys.up)||stickY;
  if(duel)dy=0;
  const len=Math.max(1,Math.hypot(dx,dy));
  dx/=len;dy/=len;
  if (!p.atk && !p.combo && !comboActive && Math.abs(dx)>.12) p.dir=Math.sign(dx);
  const running=keys.run||runUntil>t||Math.abs(stickX)>.94;
  if (!p.atk && !p.combo && !comboActive && !p.guard && p.hurt<.26) {
    const speed=running?RUN_SPEED:WALK_SPEED;
    const oldX=p.x,oldY=p.y;
    let nx=clamp(p.x+dx*speed*dt,duel?65:35,duel?W-65:chapterOne?ch1RightLimit():training?L-45:N*L-45);
    let ny=duel?350:clamp(p.y+dy*speed*.7*dt,chapterOne?245:232,370);
    if(!canMove(nx,p.y,p.x,p.y))nx=p.x;
    if(!canMove(nx,ny,nx,p.y))ny=p.y;
    p.x=nx;p.y=ny;
    const traveled=Math.hypot(nx-oldX,(ny-oldY)/.7);
    const anim=p.z>0?'jump':traveled>.04?(running?'run':'walk'):'idle';
    if (p.anim!==anim) {p.anim=anim;p.at=0;if(anim==='walk')p.walkPhase=0}
    if(anim==='walk')p.walkPhase=(p.walkPhase+traveled/walkCycleDistance(p.y,duel))%1;
  }
  updateIdleMotion(dt,Math.abs(dx)+Math.abs(dy)>.03||comboActive||p.anim!=='idle');
  stage=duel?N-1:chapterOne?Math.min(3,Math.floor(p.x/850)):clamp(Math.floor(p.x/L),0,N-1);
  cam=duel?0:clamp(p.x-310,0,(chapterOne?CH1_LENGTH:N*L)-W);
  const pepe=es.find(e=>e.type===6);
  if(!duel&&!chapterOne){
    const visible=(pepe?.hp>0||pepe?.death>0)&&pepe.x-cam>=-35&&pepe.x-cam<=W+35;
    if(visible){pepeSeen=true;changeMusic('pepe');if(pepe.hp>0&&!pepeIntroSeen){pepeIntroSeen=true;beginIntro('pepe');return}}
    else if((!pepe?.hp&&!pepe?.death)||!pepeSeen||pepe.x-cam < -180||pepe.x-cam>W+180){
      pepeSeen=false;changeMusic('street');
    }
  }
  for (const key of ['a','b','x','y']) if (!p.combo&&!comboActive&&!p.guard&&keys[key]&&!(p.guardRelease&&(key==='a'||key==='b'))) attack(key);
  updatePickups(dt);
  if(!duel){for (const e of es) updateEnemy(e,dt);updateSmoke(dt);updateEnemyBolts(dt);}
  for (const shot of shots) {
    // Register the original lane/hit timing; artwork starts at the hand at release.
    shot.hitX+=shot.dir*420*dt;
    shot.x+=shot.dir*420*Math.min(dt,shot.firstDt??dt);
    shot.firstDt=null;
    shot.life-=dt;
    const e=!duel&&es.find(e=>e.hp>0&&(!chapterOne||e.section===ch1Wave)&&Math.abs(e.x-shot.hitX)<(e.type===12?79:34)&&Math.abs(e.y-shot.ground)<30);
    if (e) { hitEnemy(e,12,shot.dir); shot.life=0 }
    else if (boss?.hp>0 && Math.abs(boss.x-shot.hitX)<55 && Math.abs(boss.y-shot.ground)<36) {
      hitBoss(12); shot.life=0;
    }
  }
  shots=shots.filter(shot=>shot.life>0);
  for (const f of fx) f.life-=dt;
  fx=fx.filter(f=>f.life>0);
  if (boss) bossAI(dt);
  if (p.hp<=0) {p.at=0;menu('lose')}
  else if(chapterOne)chapterWaveUpdate();
  else if (!training&&!duel&&bridgeEntryReached()&&!pepeBlocking()&&!boss&&!bossDone) spawnBoss();
}
function rect(x,y,w,h,col) {
  g.fillStyle=col;
  g.fillRect(x,y,w,h);
}
function text(s,x,y,color='#fff',size=15) {
  g.font='bold '+size+'px monospace';
  g.fillStyle=color;
  g.fillText(s,x,y);
}
function prop(o) {
  if (o.kind===0) {
    rect(-23,-37,46,37,'#242032'); rect(-21,-36,42,33,'#66535b');
    for(let y=-32;y<0;y+=7) {
      rect(-18,y,36,5,y%2?'#504049':'#5b4752');
      rect(-17,y+1,12,1,'#a07868');
    }
    rect(-22,-40,44,4,'#b38a70'); rect(-23,-36,5,35,'#292635');
    rect(17,-35,5,34,'#332835'); rect(-17,-19,34,6,'#24283c');
    if(!chapterOne)text('TON',-9,-14,'#79b3c7',8);
  } else {
    rect(-15,-35,30,34,'#223040'); rect(-11,-34,19,31,'#435c68');
    rect(-8,-33,5,30,'#60828c'); rect(10,-34,4,31,'#192c40');
    rect(-15,-37,30,4,'#88a9a6');
    for (const y of [-29,-12,-4]) rect(-16,y,32,3,'#253b51');
    rect(-3,-25,14,10,'#b69a66'); rect(0,-23,7,2,'#403943');
  }
}
function claudeClassic(b){let h=170,w=h*207/151;g.save();if(b.hit>0)g.globalAlpha=.6;g.translate(-w/2,-h+Math.sin(t*3)*4+(b.dying?(.8-b.dying)*40:0));g.scale(w/207,h/151*(b.dying?Math.max(.5,1-(.8-b.dying)*.7):1));
if (claudeImg.naturalWidth) {
  const ease = value => { const u=clamp(value,0,1); return u*u*(3-2*u) };
  let extension=0;
  if (b.st==='wind') extension=-.14*ease(b.stt/.45);
  if (b.st==='strike') extension=-.14+1.14*ease(b.stt/.22);
  if (b.st==='recover') extension=1-ease(b.stt/.35);
  // Keep the original painted arms attached to the body at their roots.
  for (let y=0;y<151;y++) {
    const lower=ease((y-88)/29);
    const tip=lower*(1-.72*ease((y-120)/31));
    const sway=Math.sin(t*4.8+y*.07)*lower*3;
    const reach=(b.reach/h*151-87)*tip*extension;
    const left=sway+(b.dir<0?-reach:0);
    const right=-sway+(b.dir>0?reach:0);
    g.drawImage(claudeImg,0,y,68,1,left,y,68-left,1);
    g.drawImage(claudeImg,68,y,66,1,68,y,66,1);
    g.drawImage(claudeImg,134,y,73,1,134,y,73+right,1);
  }
}
let dx=p.x-b.x,dy=p.y-b.y,mag=Math.hypot(dx,dy)||1;
for(const [ex,ey,rx] of [[69,69,6],[94,67,9]]){g.fillStyle='#fff8e9';g.beginPath();g.ellipse(ex,ey,rx,b.st==='strike'?8:5,0,0,7);g.fill();g.fillStyle='#24152b';g.beginPath();g.ellipse(ex+dx/mag*3,ey+dy/mag*2,2.6,3.5,0,0,7);g.fill();if(t%3.8<.09){g.fillStyle='#9e3517';g.fillRect(ex-rx,ey-5,rx*2,10)}}
if(b.hp<b.max*.35){g.strokeStyle='#721e19';g.lineWidth=3;g.beginPath();g.moveTo(62,57);g.lineTo(76,64);g.moveTo(88,63);g.lineTo(108,53);g.stroke()}else{g.fillStyle='#24152b';g.beginPath();g.ellipse(86,91,13,10,0,0,7);g.fill()}
g.restore();
}

const reduceMotion=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function claudeArtDimensions(im){
  const approved=im===claudeForms[CLAUDE_DEFAULT_SKIN].img;
  const h=Math.min(approved?204:170,(approved?306:250)*im.naturalHeight/im.naturalWidth);
  return {h,w:h*im.naturalWidth/im.naturalHeight};
}
// Animate radial arms in the new faceless artwork with anchored center.
// Only texture slices deform; no extra face, eyes, mouth, or human features.
function drawClaudeArt(b,im){
  const {w,h}=claudeArtDimensions(im),iw=im.naturalWidth,ih=im.naturalHeight;
  const restrained=reduceMotion();
  let extension=0;
  if(b.st==='wind')extension=-.14*smooth(b.stt/.45);
  if(b.st==='strike')extension=-.14+1.14*smooth(b.stt/.22);
  if(b.st==='recover')extension=1-smooth(b.stt/.35);
  const cutL=Math.round(iw*.29),cutR=Math.round(iw*.71),middle=cutR-cutL;
  const leftWidth=w*cutL/iw,midWidth=w*middle/iw,rightWidth=w*(iw-cutR)/iw;
  const baseY=-h+(restrained?0:Math.sin(t*3)*2.4);
  g.save();if(b.hit>0)g.globalAlpha=.65;
  // Band size is ~2-3 logical pixels; at pixel-art scale no extra raster is drawn.
  const step=Math.max(1,Math.ceil(ih/64));
  for(let y=0;y<ih;y+=step){
    const sh=Math.min(step,ih-y),dy=baseY+y*h/ih,dh=sh*h/ih;
    const u=(y+sh*.5)/ih,tip=smooth((u-.34)/.42)*(1-.70*smooth((u-.83)/.17));
    const sway=restrained?0:Math.sin(t*4.7+u*7.4)*tip*3;
    const reach=tip*extension*Math.max(0,b.reach-w*.42);
    const left=Math.max(-leftWidth*.38,b.dir<0?reach+sway:sway);
    const right=Math.max(-rightWidth*.38,b.dir>0?reach-sway:-sway);
    g.drawImage(im,0,y,cutL,sh,-w/2-left,dy,leftWidth+left,dh+.22);
    g.drawImage(im,cutL,y,middle,sh,-w/2+leftWidth,dy,midWidth,dh+.22);
    g.drawImage(im,cutR,y,iw-cutR,sh,-w/2+leftWidth+midWidth,dy,rightWidth+right,dh+.22);
  }
  g.restore();
}
// F: retain the approved painting exactly. The two true squid graspers
// have distinct texture masks and independently bent shafts. Mask coordinates
// refer to the unchanged 1536 x 1024 source; only the live Canvas pose changes.
const approvedTentacles=[
  {dir:-1,root:630,tip:28,tipY:789,mask:[[648,622],[615,627],[605,627],[590,635],[570,647],[550,663],[530,678],[510,696],[490,716],[470,725],[438,746],[388,738],[323,721],[257,695],[154,685],[0,730],[0,848],[280,823],[342,806],[423,817],[489,805],[553,767],[601,715],[665,671]]},
  {dir:1,root:897,tip:1512,tipY:70,mask:[[875,407],[926,378],[978,351],[1027,318],[1050,269],[1067,206],[1092,154],[1149,98],[1270,25],[1536,0],[1536,179],[1322,181],[1210,202],[1163,234],[1141,290],[1123,334],[1080,383],[1035,415],[970,440],[915,466],[891,470]]}
];
const approvedRays=[
  {root:[687,410],tip:[553,54],mask:[[645,428],[505,105],[488,0],[630,0],[690,335],[729,407]]},
  {root:[756,410],tip:[840,78],mask:[[727,410],[784,48],[855,40],[902,59],[861,209],[791,431]]},
  {root:[831,422],tip:[1018,177],mask:[[797,413],[947,159],[1000,125],[1080,133],[1080,201],[863,443]]},
  {root:[643,438],tip:[355,231],mask:[[616,460],[306,272],[290,192],[354,179],[675,407]]},
  {root:[629,500],tip:[245,486],mask:[[628,529],[200,549],[196,438],[631,468]]},
  {root:[647,574],tip:[390,695],mask:[[658,599],[414,746],[340,733],[329,675],[617,547]]},
  {root:[690,636],tip:[494,920],mask:[[729,642],[557,969],[463,985],[430,930],[651,613]]},
  {root:[755,644],tip:[752,982],mask:[[798,641],[817,963],[805,1024],[692,1024],[694,954],[717,638]]},
  {root:[823,610],tip:[1057,860],mask:[[859,590],[1100,834],[1109,906],[1034,920],[787,645]]},
  {root:[895,558],tip:[1226,666],mask:[[902,527],[1264,609],[1301,679],[1240,727],[884,591]]},
  {root:[897,488],tip:[1242,448],mask:[[897,452],[1243,399],[1305,427],[1301,474],[899,519]]}
];
function approvedRayPose(index,time,restrained=false){
  if(restrained)return {length:1,sway:0};
  const phase=index*1.37;
  return {length:1+.105*Math.sin(time*3.8+phase)+.024*Math.sin(time*6.1+phase*.65),
          sway:.028*Math.sin(time*3.2+phase+1.1)};
}
// Eye interior tracing in half-size coordinates of the approved 768×512
// runtime sprite. The original brow, lids, silhouette and mouth stay untouched.
// Each eye follows the player from its own asymmetric safe range.
const approvedEyes=[
  {outline:[[333,231],[337,235],[343,241],[349,247],[356,253],[361,256],[357,262],[351,266],[344,267],[337,263],[332,256],[330,249],[330,242],[331,236]],
   old:[336.1,246.3,6.1,7.0],left:[336.1,246.3],right:[350.8,256.3],radius:[3.7,4.8]},
  {outline:[[378,256],[385,251],[394,245],[405,239],[416,232],[426,226.8],[431,230],[435,237],[435,244],[432,253],[426,261],[418,266],[408,270],[398,271],[389,268],[382,262]],
   old:[386.0,254.7,6.9,6.7],left:[386.5,255.2],right:[424.5,242.8],radius:[4.5,5.0]}
];
function approvedEyePath(ctx,e){
  ctx.beginPath();e.outline.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
}
function approvedGaze(b,player=p){
  const dx=Number.isFinite(b.x)&&Number.isFinite(player?.x)?player.x-b.x:(b.dir||-1)*160;
  // Target actual visual player position; locked attack direction cannot freeze gaze.
  const side=clamp(dx/115,-1,1),k=(side+1)/2;
  const dy=Number.isFinite(b.y)&&Number.isFinite(player?.y)?((player.y-(player.z||0)-88)-(b.y-105)):0;
  const vertical=clamp(dy/65,-1,1);
  return approvedEyes.map(e=>({x:e.left[0]+(e.right[0]-e.left[0])*k,y:e.left[1]+(e.right[1]-e.left[1])*k+vertical*2.6}));
}
function clearApprovedPupils(ctx,iw,ih){
  ctx.save();ctx.scale(iw/768,ih/512);
  for(const e of approvedEyes){
    ctx.save();approvedEyePath(ctx,e);ctx.clip();
    const [x,y,rx,ry]=e.old;
    // Restore the warm off-white under each old pupil without touching black lids.
    const shade=ctx.createLinearGradient(0,y-ry,0,y+ry);
    shade.addColorStop(0,'#f4e9ed');shade.addColorStop(.52,'#eddee5');shade.addColorStop(1,'#e9dce2');
    ctx.fillStyle=shade;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }ctx.restore();
}
function drawApprovedGaze(b,w,h,baseY){
  const gaze=approvedGaze(b);
  g.save();g.translate(-w/2,baseY);g.scale(w/768,h/512);
  approvedEyes.forEach((e,i)=>{
    g.save();approvedEyePath(g,e);g.clip();
    const {x,y}=gaze[i], [rx,ry]=e.radius;
    g.fillStyle='#151317';g.beginPath();g.ellipse(x,y,rx+.45,ry+.4,0,0,Math.PI*2);g.fill();
    g.fillStyle='#020204';g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
    g.restore();
  });g.restore();
}
let approvedLayers=null;
function approvedLayerPath(ctx,polygon,iw,ih){
  polygon.forEach(([x,y],i)=>(i?ctx.lineTo(x*iw/1536,y*ih/1024):ctx.moveTo(x*iw/1536,y*ih/1024)));ctx.closePath();
}
function approvedMasks(im){
  if(approvedLayers?.image===im)return approvedLayers;
  const iw=im.naturalWidth,ih=im.naturalHeight;
  const create=()=>{const c=document.createElement('canvas');c.width=iw;c.height=ih;return c;};
  const body=create(),bc=body.getContext('2d');
  bc.drawImage(im,0,0);bc.globalCompositeOperation='destination-out';
  const arms=approvedTentacles.map(a=>{
    const layer=create(),lc=layer.getContext('2d');
    lc.save();lc.beginPath();approvedLayerPath(lc,a.mask,iw,ih);lc.clip();lc.drawImage(im,0,0);lc.restore();
    bc.beginPath();approvedLayerPath(bc,a.mask,iw,ih);bc.fill();
    return layer;
  });
  // Cut each ordinary ray beyond its pinned root; the original core overlaps
  // the first few pixels, making even contraction seamless. Cropped canvases
  // keep the per-frame work small on phones.
  const rays=approvedRays.map(a=>{
    const xs=a.mask.map(p=>p[0]*iw/1536),ys=a.mask.map(p=>p[1]*ih/1024);
    const x=Math.max(0,Math.floor(Math.min(...xs))),y=Math.max(0,Math.floor(Math.min(...ys)));
    const rw=Math.min(iw-x,Math.ceil(Math.max(...xs))-x),rh=Math.min(ih-y,Math.ceil(Math.max(...ys))-y);
    const layer=document.createElement('canvas');layer.width=rw;layer.height=rh;
    const lc=layer.getContext('2d');lc.save();lc.translate(-x,-y);lc.beginPath();
    approvedLayerPath(lc,a.mask,iw,ih);lc.clip();lc.drawImage(im,0,0);lc.restore();
    const vx=a.tip[0]-a.root[0],vy=a.tip[1]-a.root[1],d=Math.hypot(vx,vy);
    // Clip the cut to the distal half-plane of the original wedge.
    // That matches the source silhouette exactly and retains a small overlap.
    const ux=vx/d,uy=vy/d,rx=a.root[0]+ux*8,ry=a.root[1]+uy*8;
    bc.save();bc.beginPath();approvedLayerPath(bc,[[rx-uy*2500,ry+ux*2500],[rx+uy*2500,ry-ux*2500],[rx+uy*2500+ux*3000,ry-ux*2500+uy*3000],[rx-uy*2500+ux*3000,ry+ux*2500+uy*3000]],iw,ih);bc.clip();
    bc.beginPath();approvedLayerPath(bc,a.mask,iw,ih);bc.fill();bc.restore();
    return {layer,x,y,rw,rh};
  });
  bc.globalCompositeOperation='source-over';clearApprovedPupils(bc,iw,ih);approvedLayers={image:im,body,arms,rays};
  return approvedLayers;
}
function approvedArmMotion(b,a,u,w,h,restrained=false,poseTime=t){
  u=clamp(u,0,1);
  const active=b.dir===a.dir;
  let reach=0;
  if(active&&b.st==='wind')reach=-.16*smooth(b.stt/.45);
  if(active&&b.st==='strike')reach=-.16+1.16*smooth(b.stt/.22);
  if(active&&b.st==='recover')reach=1-smooth(b.stt/.35);
  const phase=a.dir<0?0:2.1;
  const idle=restrained?0:Math.sin(poseTime*3.7+phase+u*4.1)*2.5*(h/204)*smooth(u);
  const tipX=(a.tip/1536-.5)*w;
  const tipY=(a.tipY/1024-1)*h;
  const strikeX=(a.dir*b.reach/1.15-tipX);
  // Move the grasping club toward Pavel's torso at the exact hit frame.
  const strikeY=-h*.53-tipY;
  return {dx:u*u*reach*strikeX,dy:u*u*reach*strikeY+idle};
}
function drawApprovedClaude(b,im,poseTime=t,dimensions=null){
  const {w,h}=dimensions||claudeArtDimensions(im),iw=im.naturalWidth,ih=im.naturalHeight;
  const restrained=reduceMotion(),baseY=-h+(restrained?0:Math.sin(poseTime*3)*1.8);
  const layers=approvedMasks(im);
  g.save();if(b.hit>0)g.globalAlpha=.65;
  // Each column has its own bounded displacement, pinned to its attachment.
  // The destination band widths follow the next joint to avoid visible gaps.
  const step=Math.max(1,Math.round(iw/110));
  approvedTentacles.forEach((a,i)=>{
    const layer=layers.arms[i],root=a.root*iw/1536,tip=a.tip*iw/1536;
    const warp=x=>approvedArmMotion(b,a,(x-root)/(tip-root),w,h,restrained,poseTime);
    for(let x=0;x<iw;x+=step){
      const sw=Math.min(step,iw-x),a0=warp(x),a1=warp(x+sw);
      const dx=-w/2+x*w/iw+a0.dx,dx1=-w/2+(x+sw)*w/iw+a1.dx;
      const dy=baseY+(a0.dy+a1.dy)/2;
      if(dx1>dx)g.drawImage(layer,x,0,sw,ih,dx,dy,dx1-dx+.06,h);
    }
  });
  approvedRays.forEach((a,i)=>{
    const r=layers.rays[i],pose=approvedRayPose(i,poseTime,restrained);
    const rx=(a.root[0]/1536-.5)*w,ry=baseY+a.root[1]/1024*h;
    const vx=(a.tip[0]-a.root[0])*w/1536,vy=(a.tip[1]-a.root[1])*h/1024;
    const d=Math.hypot(vx,vy),ux=vx/d,uy=vy/d,k=pose.length-1;
    g.save();g.translate(rx,ry);g.rotate(pose.sway);
    g.transform(1+k*ux*ux,k*ux*uy,k*ux*uy,1+k*uy*uy,0,0);
    g.translate(-rx,-ry);
    g.drawImage(r.layer,-w/2+r.x*w/iw,baseY+r.y*h/ih,r.rw*w/iw,r.rh*h/ih);g.restore();
  });
  g.drawImage(layers.body,-w/2,baseY,w,h);drawApprovedGaze(b,w,h,baseY);g.restore();
}
function victoryPose(remaining,restrained=false){
  const elapsed=clamp(CLAUDE_OUTRO_SECONDS-remaining,0,CLAUDE_OUTRO_SECONDS);
  const shrink=smooth(elapsed/1.35),mix=smooth((elapsed-1.20)/.62);
  const born=Math.max(0,elapsed-1.72),hop=restrained?0:born<.9?Math.max(0,Math.sin(born*Math.PI*2.2))*8:0;
  const flash=restrained?0:Math.max(0,Math.sin(Math.PI*clamp((elapsed-1.23)/.66,0,1)))*.32;
  return {elapsed,shrink,mix,scale:restrained?1:.98-.80*shrink,hop,flash,shadow:48*(1-(restrained?mix:shrink))+13*(restrained?mix:shrink)};
}
// Momentary expressions only while the existing pet emergence hop is playing.
function clawdExpression(elapsed,restrained=false){
  if(restrained)return 'neutral';
  if(elapsed>=1.84&&elapsed<2.14)return 'surprise';
  if(elapsed>=2.23&&elapsed<2.61)return 'smile';
  return 'neutral';
}
function drawClawdExpression(W,H,expression){
  if(expression==='neutral')return;
  // Position on the approved image's front plane, centered between the eyes.
  const x=Math.round(-W*.029),y=Math.round(-H*.50),unit=Math.max(1,Math.round(W*.032));
  const ink='#09090b';
  if(expression==='surprise')rect(x-unit,y-unit,unit*2,unit*2,ink);
  if(expression==='smile'){
    rect(x-unit*2,y-unit,unit,unit,ink);rect(x+unit,y-unit,unit,unit,ink);
    rect(x-unit,y,unit*2,unit,ink);
  }
}
// A deliberate fold/shrink, one small local glow, then a square pixel pet.
// Keep the glowing transition behind, not over, the pet's readable silhouette.
function drawClaudeVictory(b,im){
  const restrained=reduceMotion(),pose=victoryPose(b.dying,restrained);
  const {w,h}=claudeArtDimensions(im);
  if(pose.mix<1){
    g.save();g.globalAlpha=1-pose.mix;
    g.translate(0,-h*pose.scale*.52);g.rotate(restrained?0:Math.sin(pose.shrink*Math.PI)*.24);
    g.scale(pose.scale*(1-.34*pose.shrink),pose.scale*(1+.12*pose.shrink));
    g.drawImage(im,-w/2,-h*.48,w,h);g.restore();
  }
  if(pose.flash>0){
    g.save();g.globalAlpha=pose.flash;g.fillStyle='#ffdba5';
    g.beginPath();g.ellipse(0,-24,31+pose.flash*18,26+pose.flash*18,0,0,Math.PI*2);g.fill();
    g.strokeStyle='#fff0bd';g.lineWidth=2;g.beginPath();g.ellipse(0,-24,43,35,0,0,Math.PI*2);g.stroke();g.restore();
  }
  if(pose.mix>0&&clawdImg.naturalWidth){
    const H=Math.min(36,56*clawdImg.naturalHeight/clawdImg.naturalWidth),W=H*clawdImg.naturalWidth/clawdImg.naturalHeight;
    g.save();g.globalAlpha=pose.mix;g.translate(0,-pose.hop);
    g.drawImage(clawdImg,-W/2,-H,W,H);
    drawClawdExpression(W,H,clawdExpression(pose.elapsed,restrained));g.restore();
    if(pose.mix>.8)text('CLAWD',-19,-H-pose.hop-13,'#ffd3ad',12);
  }
}
function claude(b){
  const im=activeClaudeImage(b.skin);
  if(b.dying){drawClaudeVictory(b,im);return}
  if(im===claudeImg){claudeClassic(b);return}
  if(im===claudeForms[CLAUDE_DEFAULT_SKIN].img){drawApprovedClaude(b,im);return}
  drawClaudeArt(b,im);
}
const parkedSedan=images(["../assets/runtime/props/parked-sedan.webp"])[0];
// New imagegen raster assets: four different vehicle profiles, preserving the
// approved sedan as-is. All are tightly cropped to tire contact.
const carPictures=Object.fromEntries(Object.entries({
  hatch:"../assets/runtime/props/hatch-r11.webp",
  suv:"../assets/runtime/props/suv-r11.webp",
  wagon:"../assets/runtime/props/wagon-r11.webp",
  van:"../assets/runtime/props/van-r11.webp"
}).map(([name,url])=>[name,images([url])[0]]));

// World-space dimensions share Pavel's depth scale; the roof of a sedan
// reaches his shoulders, while an SUV or van is nearly his standing height.
const depthScale=y=>.80+(y-232)/385;
const carModels={
  sedan:{w:224,h:96,body:'#465968',light:'#8ca4b0',dark:'#263743'}, hatch:{w:192,h:94,body:'#8e394e',light:'#ce627d',dark:'#451e36'},
  suv:{w:232,h:114,body:'#496170',light:'#7895a1',dark:'#243b4e'},
  wagon:{w:238,h:101,body:'#786b49',light:'#c3ac6e',dark:'#413e36'},
  van:{w:241,h:119,body:'#596278',light:'#9ba8c5',dark:'#303848'}
};
const parkingPlaces=[
  {x:410,row:'far',model:'sedan'},{x:L+925,row:'near',model:'hatch'},{x:4*L+695,row:'far',model:'suv'},
  {x:5*L+360,row:'near',model:'wagon'},{x:5*L+860,row:'far',model:'van'}
].map(car=>{
  const y=car.row==='near'?366:282, perspective=depthScale(y), m=carModels[car.model];
  return {...car,y,reverse:car.row==='near',perspective,hx:m.w*.45*perspective,hy:(car.row==='near'?22:23)*perspective};
});
// Lightweight, native canvas vehicle variants (distinct bodywork, wheelbase,
// roofline and paint); cached at native size instead of redrawing every frame.
const vehicleCache={};
function drawVehicleModel(car){
  const m=carModels[car.model],w=m.w,h=m.h;
  const raster=carPictures[car.model];
  if(raster?.naturalWidth&&raster?.naturalHeight){
    // Preserve the generated car's real proportions. Fit within existing
    // world dimensions; lowest visible tire meets the established road plane.
    const k=Math.min(w/raster.naturalWidth,h/raster.naturalHeight);
    const rw=raster.naturalWidth*k,rh=raster.naturalHeight*k;
    g.drawImage(raster,-rw/2,-rh,rw,rh);return;
  }
  if(car.model==='sedan'&&parkedSedan.naturalWidth){
    // The transparent tail of the source sprite must end below wheel contact.
    g.drawImage(parkedSedan,-w/2,-h+h*(6/181),w,h);return;
  }
  let tile=vehicleCache[car.model];
  if(!tile){
    tile=document.createElement('canvas');tile.width=w+4;tile.height=h+5;
    const q=tile.getContext('2d');q.imageSmoothingEnabled=false;
    q.translate(2,2);q.scale(w/240,h/112);
    const poly=(pts,col,edge,width=1)=>{q.beginPath();q.moveTo(...pts[0]);for(const pt of pts.slice(1))q.lineTo(...pt);q.closePath();q.fillStyle=col;q.fill();if(edge){q.strokeStyle=edge;q.lineWidth=width;q.stroke()}};
    const line=(pts,col,width=1)=>{q.beginPath();q.moveTo(...pts[0]);for(const pt of pts.slice(1))q.lineTo(...pt);q.strokeStyle=col;q.lineWidth=width;q.stroke()};
    const block=(x,y,a,b,col)=>{q.fillStyle=col;q.fillRect(x,y,a,b)};
    const ellipse=(x,y,a,b,c)=>{q.fillStyle=c;q.beginPath();q.ellipse(x,y,a,b,-.07,0,Math.PI*2);q.fill()};
    const gr=(y0,y1,pairs)=>{const a=q.createLinearGradient(0,y0,0,y1);for(const [t,c] of pairs)a.addColorStop(t,c);return a};
    const tall=car.model==='suv'||car.model==='van', van=car.model==='van', hatch=car.model==='hatch';
    // Four roof and tail profiles, sculpted front plane and three-quarter glass.
    const roofStart=van?72:hatch?96:91, roofEnd=van?212:hatch?178:210;
    const roofY=tall?5:8, edgeY=roofY+9, hoodY=van?48:tall?51:59, beltY=tall?57:61;
    const frontWheel=58,rearWheel=hatch?186:196, wheelR=tall?17:16, wheelCY=112-wheelR;
    const tailTop=hatch?51:van?50:55, tail=234;
    const body=gr(hoodY,96,[[0,m.light],[.1,m.body],[.30,m.dark],[.48,m.body],[.72,m.dark],[1,'#141a2b']]);
    const top=gr(30,hoodY+8,[[0,m.light],[.18,m.body],[.55,m.body],[1,m.dark]]);
    const roofPaint=gr(roofY,edgeY+15,[[0,m.dark],[.26,m.light],[.50,m.body],[1,m.dark]]);
    // Far-side wheels and underside first, seated behind the front edge.
    ellipse(24,97,13,10,'#10131d');ellipse(178,96,15,10,'#090f1b');
    poly([[10,82],[29,91],[226,92],[232,85],[218,103],[34,103],[7,94]],'#101a28','#080d16',1.5);
    // Luminous roof cap and the top face of the bonnet.
    poly([[roofStart-14,roofY+8],[roofStart+3,roofY],[roofEnd-10,roofY],[roofEnd+9,edgeY],[roofEnd+11,edgeY+8],[roofStart-3,edgeY+7]],roofPaint,'#172131',1.4);
    poly([[4,hoodY+11],[23,hoodY-1],[63,hoodY-8],[81,hoodY-6],[75,hoodY+5],[34,hoodY+16]],top,'#192434',1.2);
    // Near body (front quarter is recessed), cabin and subtly curved shoulder.
    poly([[4,hoodY+10],[24,hoodY],[62,hoodY-7],[roofStart-8,edgeY+5],[roofStart+8,edgeY],[roofEnd,edgeY],[roofEnd+15,edgeY+10],[tail-1,tailTop],[tail,87],[224,96],[17,96],[5,90]],body,'#121824',1.7);
    // Side door panels and wheel arch lips.
    poly([[34,beltY+6],[91,beltY+1],[209,beltY-1],[230,beltY+3],[225,88],[36,90]],body,'#172331');
    line([[30,beltY+5],[88,beltY+1],[206,beltY-1],[228,beltY+2]],m.light,2);
    line([[29,beltY+8],[84,beltY+5],[190,beltY+4],[216,beltY+8]],'#cf75c253',1);
    line([[34,87],[84,89],[166,88],[223,86]],'#6986a17d',1.5);
    // Front windshield (separate receding plane) and near-side glazing.
    const glass=gr(edgeY+3,beltY,[[0,'#101f3a'],[.3,'#335677'],[.54,'#172b47'],[.75,'#203e62'],[1,'#0a172e']]);
    const pillar=roofStart+31, middle=van?154:hatch?149:158;
    poly([[64,hoodY-9],[roofStart-9,edgeY+5],[roofStart+8,edgeY+4],[roofStart-1,beltY-6],[78,beltY-5]],glass,'#111a29',1.5);
    poly([[roofStart+12,edgeY+4],[pillar+13,edgeY+4],[pillar+11,beltY-7],[roofStart+3,beltY-5]],glass,'#101b2b',1.5);
    poly([[pillar+18,edgeY+4],[middle+10,edgeY+4],[middle+10,beltY-7],[pillar+17,beltY-7]],glass,'#101b2b',1.4);
    if(!hatch){
      poly([[middle+15,edgeY+4],[roofEnd-3,edgeY+4],[roofEnd+12,beltY-9],[middle+15,beltY-7]],glass,'#101b2b',1.5);
    }else{
      poly([[middle+14,edgeY+4],[roofEnd-3,edgeY+4],[roofEnd+20,beltY-8],[middle+15,beltY-8]],glass,'#101b2b',1.5);
    }
    // Thin roof and pillar rim light, dark dashboard, slanted neon on glass.
    line([[roofStart-9,edgeY+3],[roofEnd-2,edgeY+2],[roofEnd+12,edgeY+11]],m.light,2);
    line([[67,hoodY-10],[roofStart-6,edgeY+5]],'#6297b7',1.5);
    poly([[roofStart+15,edgeY+7],[roofStart+25,edgeY+7],[roofStart+13,beltY-9],[roofStart+8,beltY-9]],'#73bad343');
    poly([[pillar+19,edgeY+7],[pillar+27,edgeY+7],[pillar+17,beltY-10],[pillar+15,beltY-10]],'#c38ae533');
    poly([[middle+21,edgeY+8],[roofEnd-7,edgeY+8],[roofEnd-12,edgeY+12],[middle+20,edgeY+12]],'#82b6d64a');
    line([[88,beltY-5],[201,beltY-6]],'#8294a5',1);
    block(77,beltY-7,14,5,'#0e192a');block(78,beltY-8,11,2,m.light);
    // Door cuts, flared fenders and trim, not an unbroken rectangle.
    line([[pillar+15,beltY-7],[pillar+14,81],[pillar+9,88]],'#162332',1.3);
    line([[middle+14,beltY-6],[middle+16,83],[middle+10,88]],'#172331',1.2);
    block(pillar-2,beltY+5,10,2,'#b9bfcc');block(middle+1,beltY+5,9,2,'#9da9bf');
    if(van){line([[165,beltY+12],[209,beltY+12]],'#8b9faf',1);line([[181,beltY+3],[181,85]],'#263849',1)}
    // Nose surface, headlamp, grille, lower bumper and licence plate.
    poly([[4,hoodY+11],[34,hoodY+17],[34,91],[8,87],[3,77]],gr(hoodY+10,92,[[0,m.body],[.3,m.dark],[.7,'#161c2c'],[1,'#455265']]),'#131922',1.3);
    poly([[5,hoodY+16],[28,hoodY+20],[28,hoodY+27],[6,hoodY+23]],'#111c30','#34475c');
    for(let k=0;k<3;k++)line([[6,hoodY+17+k*2],[27,hoodY+21+k*2]],'#718da3',.7);
    poly([[29,hoodY+19],[47,hoodY+15],[55,hoodY+16],[54,hoodY+23],[30,hoodY+27]],'#c7e8df','#152236');
    line([[31,hoodY+20],[50,hoodY+17]],'#f4ffef',2);
    block(32,hoodY+25,8,3,'#e2a363');block(10,84,13,4,'#636e7b');
    line([[5,87],[27,93],[37,93]],'#a4bbc2',1.7);
    poly([[221,tailTop+3],[232,tailTop+5],[232,tailTop+17],[220,tailTop+16]],'#7e263d','#171927');
    line([[222,tailTop+7],[230,tailTop+8]],'#ff7977',2.2);
    line([[222,tailTop+12],[230,tailTop+13]],'#d95955',1.5);
    // Wheel openings cut into the side silhouette; contact at y=112 exactly.
    for(const wx of [frontWheel,rearWheel]){
      ellipse(wx,wheelCY,wheelR+5,wheelR+4,'#0d1520');
      ellipse(wx,wheelCY,wheelR+1,wheelR,'#11151d');
      ellipse(wx,wheelCY,wheelR-3,wheelR-3,'#313b48');
      ellipse(wx-1,wheelCY,wheelR-5,wheelR-5,'#7892a4');
      ellipse(wx-1,wheelCY,wheelR-7,wheelR-7,'#253343');
      for(let k=0;k<7;k++){
        const a=k*Math.PI*2/7;line([[wx-1,wheelCY],[wx-1+Math.cos(a)*(wheelR-6),wheelCY+Math.sin(a)*(wheelR-6)]],'#adb5be',2.2);
      }
      ellipse(wx-1,wheelCY,3.5,3.5,'#d0d5d3');
      q.beginPath();q.ellipse(wx,wheelCY,wheelR+5,wheelR+4,-.07,Math.PI,Math.PI*2);q.strokeStyle=m.light;q.lineWidth=1.8;q.stroke();
      line([[wx-13,111],[wx+13,111]],'#101620',1.3);
    }
    if(car.model==='suv'||car.model==='wagon'){
      line([[roofStart+12,roofY+1],[roofEnd-6,roofY+1]],'#9ba6b8',2);
      block(roofStart+12,roofY,4,5,'#36465c');block(roofEnd-12,roofY,4,5,'#36465c');
    }
    vehicleCache[car.model]=tile;
  }
  g.drawImage(tile,-w/2-2,-h-2);
}
function drawParkedCar(car){
  const m=carModels[car.model];
  g.save();g.scale(car.reverse?-1:1,1);
  // Broad vehicle underbody + two concentrated tire contact shadows. No gap
  // between the shadow and the lowest painted tire; depth stays shared with Pavel.
  g.save();g.translate(0,-2);shadow(m.w*.50,12,.64);g.translate(0,3);shadow(m.w*.43,7,.84);g.restore();
  for(const wx of [-m.w*.26,m.w*.31]){g.save();g.translate(wx,1);shadow(16,4,.88);g.restore()}
  drawVehicleModel(car);
  g.restore();
}
const streetColors = ['#57a9e8','#a86dcb','#40abaf','#de9263',
  '#ef834e','#5d8fcb','#68ab9c','#9d76e6'];
const enemyArt = [
  {crop:[52,8,129,116],height:68,cloth:'#2a2d47',light:'#655270'},
  {crop:[14,7,161,169],height:80,cloth:'#243658',light:'#426184'},
  {crop:[7,18,165,144],height:76,cloth:'#332c45',light:'#63445b'},
  {crop:[5,8,182,158],height:78,cloth:'#2d3153',light:'#706992'},
  {crop:[5,12,253,181],height:77,cloth:'#322e54',light:'#676da0'},
  {crop:[50,8,195,158],height:91,cloth:'#35315c',light:'#dc75b7'},
  {crop:[5,5,258,221],height:99,cloth:'#32385d',light:'#5b6182'},
];
let pavement, asphalt, edgeShade;
function makeAsphalt() {
  const tile=document.createElement('canvas');
  tile.width=288;tile.height=179;
  const ctx=tile.getContext('2d');
  let seed=34089;
  function random() {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let i=0;i<2900;i++) {
    const x=Math.floor(random()*288),y=Math.floor(random()*179);
    const shade=random();
    ctx.fillStyle=shade>.7?'#a9b3db27':shade>.4?'#060e2290':'#6283ab28';
    ctx.fillRect(x,y,1+Math.floor(random()*5),shade>.97?2:1);
  }
  for(let i=0;i<39;i++) {
    const x=Math.floor(random()*288),y=Math.floor(random()*179),w=10+Math.floor(random()*27);
    ctx.fillStyle='#090f1e38';ctx.fillRect(x,y,w,2);
    ctx.fillStyle='#7a8bad28';ctx.fillRect(x+2,y+2,w-4,1);
  }
  return tile;
}
function drawStreet() {
  rect(0,0,960,420,'#10162d');
  for (let j=0;j<N;j++) {
    const x=j*L-cam, bgImage=bg[j];
    if (x>960||x+L<0||!bgImage?.naturalWidth) continue;
    g.drawImage(bgImage,Math.floor(x),43,L,190);
    g.drawImage(bgImage,0,133,bgImage.naturalWidth,17,Math.floor(x),227,L,19);
    rect(x,228,L,5,'#33445977');
    g.globalAlpha=.47;
    rect(x,234,L,2,streetColors[j]);
    g.globalAlpha=1;
    rect(x,237,L,4,'#101626');
  }
  if (!pavement) {
    pavement=g.createLinearGradient(0,236,0,420);
    pavement.addColorStop(0,'#2a354b');
    pavement.addColorStop(.42,'#202c42');
    pavement.addColorStop(1,'#10172a');
    edgeShade=g.createLinearGradient(0,394,0,420);
    edgeShade.addColorStop(0,'#06081300');
    edgeShade.addColorStop(1,'#060813');
    asphalt=makeAsphalt();
  }
  rect(0,241,960,179,pavement);
  for(let x=-(Math.floor(cam)%asphalt.width);x<960;x+=asphalt.width) {
    g.drawImage(asphalt,x,241);
  }
  for (const y of [253,274,304,344,388,413]) {
    rect(0,y,960,1,'#8ca2c119');
    rect(0,y+1,960,2,'#06091a55');
  }
  const tile=Math.floor(cam/88);
  for (let i=tile;i<tile+13;i++) {
    const x=i*88-cam, j=Math.min(N-1,Math.floor(i*88/L));
    rect(x,245,1,25,'#96a9bc46');
    rect(x-21,275,1,28,'#96a9bc24');
    rect(x+23,305,1,38,'#96a9bc26');
    rect(x-9,345,1,42,'#96a9bc21');
    if (i%3===0) {
      g.globalAlpha=.14;
      rect(x+4,247,42,3,streetColors[j]);
      rect(x+10,251,29,2,streetColors[j]);
      rect(x+18,254,11,2,streetColors[j]);
      g.globalAlpha=1;
    }
    for (let k=0;k<8;k++) {
      const v=(i*92821+k*68917)>>>0;
      rect(x+v%79,257+(v>>>7)%142,3+(v>>>5)%13,1,
        k%3===0?'#b8b9df27':'#06091548');
    }
  }
  for (let x=-(cam%164);x<960;x+=164) {
    rect(x,388,75,2,'#6c819a');
    rect(x+3,390,69,1,'#263d55');
  }
  for(const car of parkingPlaces){
    const cx=car.x-cam;if(cx<-170||cx>W+170)continue;
    const half=car.hx+12,front=car.y+car.hy,back=car.y-car.hy;
    rect(cx-half,front,18,2,'#8196aa55');rect(cx+half-18,front,18,2,'#8196aa55');
    rect(cx-half,back,1,front-back,'#8196aa55');rect(cx+half,back,1,front-back,'#8196aa55');
  }
  rect(0,394,960,26,edgeShade);
}
function drawBridgeEntrance(){
  if(duel||pepeBlocking())return;
  const x=bridgeGate.x-cam;if(x<-100||x>W+100)return;
  g.save();g.translate(x,bridgeGate.y);
  g.fillStyle='rgba(76,210,236,.13)';g.beginPath();g.ellipse(0,0,55,18,0,0,Math.PI*2);g.fill();
  g.lineWidth=2;g.strokeStyle='#7de4fa';g.beginPath();g.ellipse(0,0,55,18,0,0,Math.PI*2);g.stroke();
  g.globalAlpha=.72+.23*Math.sin(t*3);
  for(let y of [-4,7]){g.beginPath();g.moveTo(-19,y+7);g.lineTo(0,y-6);g.lineTo(19,y+7);g.stroke()}
  g.globalAlpha=1;rect(-49,-42,98,20,'#0a1b30e8');text('НА МОСТ',-36,-28,'#bdf2ff',13);
  g.restore();
}
function shadow(width, height, strength=.52) {
  g.fillStyle='rgba(4,8,19,'+strength+')';
  g.beginPath();
  g.ellipse(0,0,width,height,0,0,Math.PI*2);
  g.fill();
}
// The approved whole-frame run cycle already has the alternating legs the
// player likes. Ordinary movement is a purposeful light jog, not a skeletal
// walk or a reconstruction of the art. Run stays exactly as before.
const WALK_SPEED=156,RUN_SPEED=216;
function walkCycleDistance(){return RUN_SPEED/12*hero.run.length;}
function jogFrame(phase){return Math.min(hero.run.length-1,Math.floor((((phase%1)+1)%1)*hero.run.length));}
function drawWalk(){
  const frame=hero.run[jogFrame(p.walkPhase||0)];
  if(!frame?.naturalWidth)return;
  const k=.88;g.drawImage(pavelRenderFrame(frame),-frame.naturalWidth*k*.5,-frame.naturalHeight*k,frame.naturalWidth*k,frame.naturalHeight*k);
}
function drawGramCoin(radius=9,turn=1){
  const r=radius;g.save();g.scale(Math.max(.18,Math.abs(turn)),1);
  g.fillStyle='#075a91';g.beginPath();g.ellipse(0,1,r+1,r+1,0,0,Math.PI*2);g.fill();
  g.fillStyle='#0098ea';g.beginPath();g.ellipse(0,0,r,r,0,0,Math.PI*2);g.fill();
  g.strokeStyle='#83dcff';g.lineWidth=Math.max(.65,r*.105);g.beginPath();g.arc(0,0,r-.6,0,Math.PI*2);g.stroke();
  if(Math.abs(turn)>.36){
    g.strokeStyle='#ffffff';g.lineWidth=Math.max(1,r*.19);g.lineJoin='round';g.lineCap='round';
    g.beginPath();g.moveTo(-r*.61,-r*.42);g.lineTo(r*.61,-r*.42);g.lineTo(0,r*.68);g.closePath();g.stroke();
    g.beginPath();g.moveTo(0,-r*.42);g.lineTo(0,r*.68);g.stroke();
  }g.restore();
}
function drawIdleMotion(m){
  const released=m.kind==='plane'&&m.time>=2.22,im=released?hero.idle[0]:idleMotionFrames[m.kind][m.frame],k=.88;
  if(!im?.naturalWidth)return false;
  const a=released?.50:idleMotionAnchors[m.kind][m.frame];
  g.drawImage(pavelRenderFrame(im),-im.naturalWidth*k*a,-im.naturalHeight*k,im.naturalWidth*k,im.naturalHeight*k);
  // Decorative objects are visual only, not shots or collectible currency.
  const time=m.time,scale=.88/1.55;
  if(m.kind==='plane' && time>=1.91 && time<3.15){
    const u=(time-1.91)/1.24;g.save();g.translate((58+370*u)*scale,(-138-50*u+Math.sin(u*5)*5)*scale);g.scale(.63,.63);
    g.fillStyle='#edf9ff';g.beginPath();g.moveTo(-18,-5);g.lineTo(16,0);g.lineTo(-18,8);g.lineTo(-8,1);g.closePath();g.fill();g.restore();
  }
  if(m.kind==='coin'){
    let x=21,y=-165,turn=1;
    if(time>=.88&&time<1.1){const u=smooth((time-.88)/.22);x+=18*u;y-=2*u}
    else if(time>=1.10&&time<1.83){const u=(time-1.10)/.73;x=39-8*Math.sin(Math.PI*u);y=-167-93*Math.sin(Math.PI*u);turn=Math.cos(u*Math.PI*4)}
    else if(time>=1.83&&time<2.45){x=39;y=-167+3*Math.sin(Math.PI*Math.min(1,(time-1.83)/.11))}
    g.save();g.translate(x*scale,y*scale);drawGramCoin(8*scale,turn);g.restore();
  }return true;
}
function drawHero() {
  if(mode==='play'&&p.combo){
    const [im,anchor]=comboPose(p.combo);g.scale(p.combo.dir,1);
    if(im?.naturalWidth){const k=.88;g.drawImage(pavelRenderFrame(im),-im.naturalWidth*k*anchor,-im.naturalHeight*k,im.naturalWidth*k,im.naturalHeight*k)}
    return;
  }
  const idle=mode==='play'&&!p.atk&&!p.guard&&!p.hurt&&!p.z&&!intro&&!fightCue?idleMotionPose(p.idleClock||0):null;
  if(idle){g.save();g.scale(p.dir,1);if(drawIdleMotion(idle)){g.restore();return}g.restore()}
  const anim=mode==='lose'?'fall':p.hurt>0&&!p.atk?'hurt':p.anim;
  const strip=anim==='guard'?[hero.hammer[0]]:hero[anim]||hero.idle;
  const move=p.atk;
  let index;
  if (anim==='jump') index=p.vz>250?0:p.vz>30?1:p.vz>-175?2:3;
  else if (anim==='fall') index=Math.min(strip.length-1,Math.floor(p.at*8));
  else if (anim==='hurt') index=Math.min(strip.length-1,Math.floor((.45-p.hurt)*12));
  else if (move && move.anim===anim) {
    if (p.at<move.open) index=p.at<move.open*.58?0:1;
    else index=Math.min(strip.length-1,2+Math.floor((p.at-move.open)*11));
  } else index=Math.floor(p.at*(anim==='run'?12:anim==='walk'?10:5))%strip.length;
  const image=strip[index];
  g.translate(0,-p.z);
  g.scale(move?.dir||p.dir,1);
  if(anim==='walk'){drawWalk();return;}
  if (image?.naturalWidth) {
    const k=PAVEL_FRAME_SCALE, wide=['punch','kick','special','hammer'].includes(anim);
    const anchor=wide?PAVEL_WIDE_ANCHOR:.5;
    g.drawImage(pavelRenderFrame(image),-image.naturalWidth*k*anchor,-image.naturalHeight*k,
      image.naturalWidth*k,image.naturalHeight*k);
  }
  if(anim==='guard'&&p.guardFlash>0){
    g.strokeStyle='rgba(210,240,255,'+Math.min(.9,p.guardFlash*4)+')';g.lineWidth=3;
    g.beginPath();g.moveTo(22,-90);g.lineTo(40,-79);g.moveTo(22,-73);g.lineTo(44,-65);g.stroke();
  }
  if (move?.name==='hammer') drawHammer(move);
}
function drawHammer(move) {
  const charge=clamp(p.at/move.open,0,1);
  const recovery=clamp((p.at-move.open)/(move.duration-move.open),0,1);
  const swing=Math.pow(charge,3);
  g.save();
  g.translate(21+swing*15,-65+swing*21);
  g.rotate(-1.63+swing*2.5-recovery*.5);
  if (charge>.62 && recovery<.4) {
    g.strokeStyle='rgba(255,177,91,'+(.65*(1-recovery))+')';
    g.lineWidth=7;
    g.beginPath();g.arc(0,0,65,-2.2,-1.2);g.stroke();
  }
  rect(-4,-61,8,68,'#272338');
  rect(-2,-59,3,60,'#e4ae70');
  rect(-5,-12,10,16,'#202435');
  rect(-20,-70,47,23,'#151b31');
  rect(-21,-68,43,18,'#72839e');
  rect(-21,-68,43,3,'#d9e5ed');
  rect(-19,-65,39,3,'#849dba');
  rect(20,-70,7,23,'#ad6c5a');
  rect(23,-69,4,19,'#ffc482');
  text('BAN',-15,-54,'#19213b',11);
  g.restore();
}
function drawLeg(hipX,hipY,kneeX,kneeY,footX,footY,art,front) {
  g.lineJoin='round';g.lineCap='round';
  for (const [width,color] of [[19,'#141927'],[14,art.cloth],[6,front?art.light:'#343852']]) {
    g.strokeStyle=color;g.lineWidth=width;
    g.beginPath();g.moveTo(hipX,hipY);g.lineTo(kneeX,kneeY);g.lineTo(footX,footY-6);g.stroke();
  }
  rect(footX-8,footY-8,21,8,'#111a2c');
  rect(footX-7,footY-8,19,3,front?art.light:art.cloth);
  rect(footX-8,footY-2,21,2,'#5b6074');
  rect(footX-5,footY-6,3,2,'#a1a4aa');
  rect(kneeX-2,kneeY,4,5,front?'#293146':'#20263a');
}
function drawEnemyLegacy(e) {
  const art=enemyArt[e.type], image=sp[e.type], [sx,sy,sw,sh]=art.crop;
  g.save();
  if (e.death>0) {
    g.globalAlpha=clamp(e.death/.35,0,1);
    g.rotate(-(1-e.death/.48)*e.dir*1.25);
  }
  g.scale(e.dir===FACE[e.type]?1:-1,1);
  const stride=Math.sin(e.step)*e.motion, lift=Math.cos(e.step*2)*1.6*e.motion;
  const width=art.height*sw/sh;
  const wind=e.wind>0, strike=e.recover>.19;
  const tilt=e.type===6&&e.evade>0?-.25:wind?-.12:strike?.16:e.hit>0?-.10:0;
  const forward=FACE[e.type];
  if (e.type===5) {
    g.translate(0,-42+Math.sin(t*5+e.x*.01)*6);
    if (wind) rect(-29,-48,58,1,'#ffad76');
    rect(-19,-6,38,9,'#232439');
    rect(-13,3,26,3,'#ca6199');
    if (image?.naturalWidth) g.drawImage(image,sx,sy,sw,sh,-width/2,-art.height,width,art.height);
    g.restore();
    return;
  }
  const hip=e.type===6?-47:-39, shoulders=hip-art.height;
  drawLeg(-11,hip,-13-stride*6,hip*.49,-12-stride*13,-Math.max(0,-stride*8),art,false);
  drawLeg(10,hip,11+stride*6,hip*.48,10+stride*13,-Math.max(0,stride*8),art,true);
  g.translate(0,hip+lift);
  g.rotate(tilt*forward);
  rect(-18,-10,36,17,'#161b2e');
  rect(-14,-11,28,14,art.cloth);
  rect(-13,-6,25,3,art.light);
  rect(1,-5,6,5,'#a89686');
  if (e.hit>0) g.globalAlpha*=.77;
  if (image?.naturalWidth) g.drawImage(image,sx,sy,sw,sh,-width/2,-art.height+5,width,art.height);
  if(e.type===6){
    // Cigar is already in the approved portrait; emphasize its burning tip and rising smoke.
    const cx=-width/2+(232-sx)*art.height/sh,cy=-art.height+5+(95-sy)*art.height/sh;
    g.fillStyle=wind?'#ff9c42':'#b74924';
    g.beginPath();g.arc(cx,cy,wind?3.9:2.1,0,Math.PI*2);g.fill();
    if(!e.death){
      for(let i=0;i<4;i++){
        const u=(t*.83+i*.26)%1;
        g.fillStyle='rgba(185,200,209,'+((1-u)*(wind?.38:.18))+')';
        g.beginPath();g.ellipse(cx+u*19,cy-6-u*23,4+u*5,3+u*4,0,0,Math.PI*2);g.fill();
      }
    }
  }
  if((e.type===3||e.type===4)&&(e.windKind==='bolt'||e.flash>0)){
    const muzzleX=width*.48+2,muzzleY=e.type===3?-art.height*.48:-art.height*.30;
    if(e.wind>0){g.fillStyle='#6feeff';g.beginPath();g.arc(muzzleX,muzzleY,2.5+2*Math.sin(t*18)**2,0,7);g.fill()}
    if(e.flash>0){g.fillStyle=e.type===3?'#affcff':'#ffbd78';g.beginPath();g.moveTo(muzzleX-3,muzzleY-5);g.lineTo(muzzleX+21,muzzleY);g.lineTo(muzzleX-3,muzzleY+5);g.closePath();g.fill()}
  }
  if (strike && e.type!==6 && e.windKind!=='bolt') {
    g.fillStyle=art.light;
    g.beginPath();g.ellipse(forward*width*.53,-art.height*.39,13,8,-forward*.15,0,Math.PI*2);g.fill();
  }
  g.restore();
  if (e.transforming||e.death || !(e.hit>0||e.wind>0||e.type===6)) return;
  if (e.wind>0) {
    g.strokeStyle='#ffbc7977';g.lineWidth=2;
    g.beginPath();g.ellipse(e.dir*16,1,e.type===6?46:30,9,0,0,Math.PI*2);g.stroke();
  }
  rect(-22,shoulders-13,44,4,'#25182e');
  rect(-22,shoulders-13,44*e.hp/e.max,4,'#ef7891');
  if (e.type===6) {text('BOSS PEPE',-32,shoulders-19,'#ffd5a3',11);if(e.wind>0)text(e.windKind==='coin'?'БРОСОК!':'ДЫМ!',-23,shoulders-32,'#ffb26c',10);else if(e.evade>0)text('УКЛОНЕНИЕ',-32,shoulders-32,'#b8e9cf',10)}
}

// Clean whole-body art, separately cropped from the source sheet. The old
// portraits remain intact, including Pepe and his cigar alignment.
const enemyR11=images([
  "../assets/runtime/enemies/gangster-r11.webp",
  "../assets/runtime/enemies/dog-r11.webp",
  "../assets/runtime/enemies/zombie-r11.webp",
  "../assets/runtime/enemies/pixelverse-r11.webp",
  "../assets/runtime/enemies/mech-r11.webp",
  "../assets/runtime/enemies/meme-r11.webp"
]);
const enemyR11Shapes=[
  {height:107,pelvis:.61},{height:119,pelvis:.65},{height:115,pelvis:.67},
  {height:117,pelvis:.64},{height:116,pelvis:.61},{height:90,pelvis:.65}
];
// Each source leg is articulated separately around the pelvis, using the new
// original texture instead of painting generic legs. The stance foot stays
// on the pavement while the other lifts, and sides alternate during movement.
function pepeVictoryPose(e,restrained=false){
  const elapsed=clamp(PEPE_OUTRO_SECONDS-(e.death||0),0,PEPE_OUTRO_SECONDS);
  const shrink=smooth(elapsed/.94),mix=smooth((elapsed-.64)/.58);
  const hop=restrained?0:Math.max(0,Math.sin(Math.PI*clamp((elapsed-1.23)/.52,0,1)))*13;
  return {elapsed,scale:restrained?1:1-.78*shrink,mix,hop};
}
function drawPepeVictory(e){
  const pose=pepeVictoryPose(e,reduceMotion());
  if(pose.mix<1){
    g.save();g.globalAlpha=1-pose.mix;g.scale(pose.scale,pose.scale);
    drawEnemyLegacy({...e,death:0,hit:0,hp:1,wind:0,recover:0,motion:0,transforming:true});g.restore();
  }
  if(pose.mix>0&&pepePlushImg.naturalWidth){
    const H=Math.min(45,54*pepePlushImg.naturalHeight/pepePlushImg.naturalWidth),W=H*pepePlushImg.naturalWidth/pepePlushImg.naturalHeight;
    g.save();g.globalAlpha=pose.mix;g.translate(0,-pose.hop);
    g.drawImage(pepePlushImg,-W/2,-H,W,H);g.restore();
    if(pose.mix>.88)text('PLUSH PEPE',-35,-H-pose.hop-8,'#ffb6d9',10);
  }
}
function drawEnemy(e){
  if(chapterOne&&e.type>=7){drawCh1Enemy(e);return}
  if(e.type===6&&(e.death>0||e.plush)){drawPepeVictory(e);return}
  const img=enemyR11[e.type],shape=enemyR11Shapes[e.type];
  if(!shape||!img?.naturalWidth||!img?.naturalHeight){drawEnemyLegacy(e);return;}
  const H=shape.height,sw=img.naturalWidth,sh=img.naturalHeight,k=H/sh,W=sw*k;
  const advance=Math.sin(e.step)*e.motion;
  const wind=e.wind>0,strike=e.recover>.19,tilt=wind?-.07:strike?.10:e.hit>0?-.05:0;
  g.save();
  if(e.death>0){g.globalAlpha=clamp(e.death/.35,0,1);g.rotate(-(1-e.death/.48)*e.dir*1.25);}
  g.scale(e.dir===FACE[e.type]?1:-1,1);
  if(e.hit>0)g.globalAlpha*=.77;
  if(e.type===5){
    g.translate(0,-42+Math.sin(t*5+e.x*.01)*6);g.rotate(tilt);
    if(wind)rect(-29,-48,58,1,'#ffad76');
    g.drawImage(img,-W/2,-H,W,H);
    g.restore();return;
  }
  const cut=Math.round(sh*shape.pelvis),upper=cut*k,lower=H-upper,hip=-lower;
  // Left and right source leg areas are drawn with a slight shear around
  // the unchanged hip. Draw the upper body last to cover the join.
  const mid=Math.round(sw/2);
  for(const [side,sx,partW] of [[-1,0,mid],[1,mid,sw-mid]]){
    const dx=advance*side*8,up=Math.max(0,advance*side*6);
    g.save();g.translate(0,hip);
    g.transform(1,0,dx/lower,(lower-up)/lower,0,0);
    g.drawImage(img,sx,cut-1,partW,sh-cut+1,sx*k-W/2,-k,partW*k,lower+k);
    g.restore();
  }
  g.save();g.translate(0,hip);
  g.rotate(tilt);
  g.drawImage(img,0,0,sw,cut+2,-W/2,-upper,W,(cut+2)*k);
  g.restore();
  // The existing attack logic is untouched. Match effects to the new
  // artwork's visible forward weapon/hand, without moving hitboxes.
  if((e.type===3||e.type===4)&&(e.windKind==='bolt'||e.flash>0)){
    const muzzleX=W*(e.type===3?.46:.36),muzzleY=-H*(e.type===3?.51:.40);
    if(e.wind>0){g.fillStyle='#6feeff';g.beginPath();g.arc(muzzleX,muzzleY,2.5+2*Math.sin(t*18)**2,0,7);g.fill()}
    if(e.flash>0){g.fillStyle=e.type===3?'#affcff':'#ffbd78';g.beginPath();g.moveTo(muzzleX-3,muzzleY-5);g.lineTo(muzzleX+21,muzzleY);g.lineTo(muzzleX-3,muzzleY+5);g.closePath();g.fill()}
  }
  if(strike&&e.windKind!=='bolt'){
    g.fillStyle=enemyArt[e.type].light;g.globalAlpha*=.75;
    g.beginPath();g.ellipse(W*.48,-H*.54,12,7,-.12,0,Math.PI*2);g.fill();
  }
  g.restore();
  if(e.death||!(e.hit>0||e.wind>0))return;
  if(e.wind>0){g.strokeStyle='#ffbc7977';g.lineWidth=2;g.beginPath();g.ellipse(e.dir*16,1,30,9,0,0,Math.PI*2);g.stroke();}
  rect(-22,-H-13,44,4,'#25182e');
  rect(-22,-H-13,44*e.hp/e.max,4,'#ef7891');
}
function drawPickup(prize){
  const age=prize.age, u=clamp(age/.44,0,1), hop=prize.bossDrop&&u<1?54*(1-u)+Math.sin(u*Math.PI)*28:age<.28?Math.sin(age/.28*Math.PI)*23:2+Math.sin(age*4)*2;
  shadow(11,3,.65);g.save();g.translate(0,-10-hop);
  const col=rewardSpecs[prize.kind].color;
  g.fillStyle=col+'30';g.beginPath();g.ellipse(0,0,15,13,0,0,7);g.fill();
  if(prize.kind==='gram'){
    drawGramCoin(9,1);
  }else if(prize.kind==='health'){
    rect(-10,-8,20,17,'#0d443e');rect(-9,-7,18,15,'#b4e8d0');rect(-3,-6,6,13,'#e95268');rect(-7,-3,14,6,'#e95268');
  }else{
    rect(-8,-9,16,19,'#102d50');rect(-6,-7,12,15,'#469ac6');rect(-3,-12,6,3,'#b1eaff');
    g.fillStyle='#a9f5ff';g.beginPath();g.moveTo(2,-7);g.lineTo(-4,1);g.lineTo(0,1);g.lineTo(-2,7);g.lineTo(5,-1);g.lineTo(1,-1);g.closePath();g.fill();
  }
  g.restore();
}
function drawEffect(f) {
  const fade=clamp(f.life/f.duration,0,1), elapsed=1-fade;
  g.save();g.translate(f.x-cam,f.y);g.globalAlpha=fade;
  if(f.kind==='reward'){text(f.label,-30,-elapsed*25,f.color,13);}
  else if(f.kind==='comboArc'){
    g.strokeStyle='#41c9ff';g.lineWidth=5*fade+1;g.beginPath();
    g.ellipse(0,-5,38+elapsed*25,18+elapsed*19,f.rise?-.95*f.dir:.18*f.dir,Math.PI*.85,Math.PI*1.95);g.stroke();
  }
  else if (f.kind==='hit') {
    g.strokeStyle='#fce9b6';g.lineWidth=2;
    for (let i=0;i<7;i++) {
      const angle=i*Math.PI*2/7+f.dir*.2;
      const x=Math.cos(angle),y=Math.sin(angle);
      g.beginPath();g.moveTo(x*elapsed*23,y*elapsed*23);
      g.lineTo(x*(13+elapsed*41),y*(13+elapsed*41));g.stroke();
    }
  } else {
    const slam=f.kind==='slam';
    g.strokeStyle=slam?'#ffc17d':'#73e6fb';
    g.lineWidth=slam?5:4;
    const width=slam?24+elapsed*90:24+elapsed*165;
    g.beginPath();g.ellipse(0,-3,width,5+elapsed*(slam?17:44),0,0,Math.PI*2);g.stroke();
    if (slam) {
      for (let i=0;i<9;i++) {
        const x=(i-4)*width*.21, y=-(Math.sin(i*.93+1)**2)*elapsed*24;
        rect(x,y,4,3,i%2?'#f9ab6a':'#fff0b2');
      }
    }
  }
  g.restore();
}
const pavelAvatar = images(["../assets/runtime/ui/pavel-avatar.png"])[0];
function drawHud(){
  rect(0,0,W,66,'#0b1121');rect(0,65,W,1,'#38546e');
  rect(8,2,62,62,'#50829c');
  if(pavelAvatar.naturalWidth)g.drawImage(pavelAvatar,0,0,pavelAvatar.naturalWidth,pavelAvatar.naturalHeight,10,3,58,58);
  text('PAVEL',78,17,'#eaf7ff',13);
  rect(78,23,172,12,'#3d2d45');rect(78,23,172*clamp(p.hp/100,0,1),12,'#6add9e');
  if(chapterOne){
    text('2013 · ГЛАВА I',78,53,'#e8d098',11);text('ОЧКИ '+score,266,28,'#ddeaf4',13);
    text(CH1_SECTIONS[stage].toUpperCase(),399,25,'#e1efd5',15);text(Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0'),897,24,'#dce3f0',13);
    const bug=es.find(e=>e.type===12);if(ch1Wave===4&&bug){text('ПЕРВЫЙ БАГ',743,48,'#c4ff9d',12);rect(747,53,188,7,'#27352c');rect(747,53,188*bug.hp/bug.max,7,'#86db57')}else text('ВРАГИ '+es.filter(e=>e.section===ch1Wave&&e.hp>0).length,745,52,'#ffdfac',13);
    if(p.guard)text('БЛОК',266,52,'#a5e3ff',12);return;
  }
  rect(78,41,172,6,'#26384d');rect(78,41,172*energy/100,6,'#57c9ef');
  if(duel){
    text('МОСТ · ДУЭЛЬ',365,22,'#eef0e9',18);
    text(Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0'),459,45,'#dce3f0',16);
    text('ANTROPIC CLAUDE',708,17,'#ffe0ac',14);
    rect(640,23,303,12,'#321a33');
    const hp=clamp((boss?.hp||0)/520,0,1);
    rect(943-303*hp,23,303*hp,12,'#ec77bc');
    text(weapon?'BAN HAMMER':'TON BOOST',78,59,energy>=35?'#ffe0a2':'#8998a8',11);
  }else{
    text('ОЧКИ '+score,268,31,'#ddeaf4',13);
    text(training?'ТЕСТ · COMBO':String(stage+1)+'/8  '+names[stage],407,31,'#a2d9f2',14);
    text(weapon?'BAN HAMMER':'TON BOOST',758,24,energy>=35?'#ffe0a2':'#8998a8',13);
    text(Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0'),897,24,'#dce3f0',13);
    if(mode==='play'&&stage===N-1){
      const locked=pepeBlocking();
      text(locked?'PEPE ОХРАНЯЕТ МОСТ':'НА МОСТ ↑',locked?710:773,51,locked?'#ffb26c':'#aff1bc',11);
    }
  }
  text('GRAM '+grams,268,54,GRAM_BLUE,12);text('COMBO '+comboCharge+'/'+COMBO_COST,duel?390:410,54,comboCharge>=COMBO_COST?'#7be7ff':'#679ebf',12);
  if(p.guard)text('БЛОК',duel?538:550,54,'#a5e3ff',12);
}
const bridgeArt=images(["../assets/runtime/backgrounds/bridge-r11.webp"])[0];
let harborBackdrop;
function makeHarborBackdrop(){
  const el=document.createElement('canvas');el.width=W;el.height=420;
  const q=el.getContext('2d');
  const r=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  let seed=13279;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const sky=q.createLinearGradient(0,65,0,242);
  sky.addColorStop(0,'#060a22');sky.addColorStop(.58,'#1a2444');sky.addColorStop(1,'#464061');
  r(0,0,W,420,sky);
  // Distant low storm clouds across the harbor (no structures on the water).
  for(let i=0;i<72;i++){let x=rand()*W,y=75+rand()*85;r(x,y,35+rand()*160,2+rand()*8,i%2?'#20294335':'#080f2966')}
  for(let layer=0;layer<3;layer++){
    let x=-20;
    while(x<W){
      let width=22+Math.floor(rand()*46), h=22+rand()*(layer===2?113:76), bottom=240-layer*4;
      if(layer===2&&rand()>.84)h+=24;
      const top=bottom-h;
      r(x,top,width,h,['#252e4f','#1b2c47','#101d36'][layer]);
      r(x+2,top+3,2,h-3,['#495677','#345272','#39506a'][layer]);
      r(x+width-5,top+3,5,h-3,'#0e1731');
      r(x+3,top-3,width-8,3,'#303c5a');
      if(h>100){
        const inset=Math.floor(width*.18);
        if(layer===2){
          r(x+inset,top-12,width-2*inset,12,'#172c46');
          r(x+inset+4,top-15,width-2*inset-8,3,'#405978');
          r(x+width*.5,top-24,2,12,'#4b6a8c');
          r(x+width*.5-1,top-25,4,3,'#e47c9e');
        }else{r(x+width*.5,top-16,2,16,'#4b6a8c');r(x+width*.5-1,top-17,4,3,'#e47c9e')}
      }
      for(let y=top+10;y<bottom-7;y+=8)for(let wx=x+6;wx<x+width-6;wx+=7){
        const lit=rand();
        if(lit>.36)r(wx,y,3,3,lit>.9?'#ebaf76':lit>.75?'#a373ce':lit>.6?'#53a3c2':'#344d6d');
      }
      if(layer===2&&rand()>.62)r(x+2,top-1,width-5,1,rand()>.5?'#9166b1':'#5fb5d4');
      x+=width+3+rand()*12;
    }
  }
  r(0,237,W,5,'#33486a');r(0,242,W,3,'#0b152c');
  for(let x=0;x<W;x+=9){const lit=rand();if(lit>.4)r(x,239,3,2,lit>.8?'#f1bf84':'#70a3ca')}
  const sea=q.createLinearGradient(0,245,0,330);sea.addColorStop(0,'#1c3455');sea.addColorStop(1,'#0c1c36');
  r(0,245,W,85,sea);
  // Broken vertical reflections under city lights, drawn once, never per pixel per frame.
  for(let i=0;i<330;i++){const x=rand()*W,y=247+rand()*78;r(x,y,4+rand()*18,1,i%7===0?'#d99a7860':i%5===0?'#a377d54d':'#5b9ac548')}
  return el;
}
function drawBridge(){
  if(bridgeArt?.naturalWidth&&bridgeArt?.naturalHeight){
    // The new panorama contains the actual near rail and wet playable deck.
    // Dynamic rain, litter and flash still render in the usual separate layers.
    g.drawImage(bridgeArt,0,0,W,420);return;
  }
  if(!harborBackdrop)harborBackdrop=makeHarborBackdrop();
  g.drawImage(harborBackdrop,0,0);
  for(let i=0;i<32;i++){
    const x=(i*91+t*4)%W,y=247+(i*37)%64;
    rect(x,y,20+(i%5)*11,1,i%4?'#3b6a8d55':'#83c4f17a');
  }
  // Only the near-side bridge railing and its actual road deck are in view.
  rect(0,293,W,7,'#50728f');rect(0,317,W,7,'#50728f');
  for(let x=11;x<W;x+=36)rect(x,300,3,17,'#52718b');
  rect(0,325,W,95,'#202a3d');
  if(!asphalt)asphalt=makeAsphalt();
  g.globalAlpha=.66;
  for(let x=0;x<W;x+=asphalt.width)g.drawImage(asphalt,0,0,asphalt.width,95,x,325,asphalt.width,95);
  g.globalAlpha=1;
  rect(0,327,W,3,'#73b4ce');rect(0,331,W,2,'#18253e');
  for(let x=12;x<W;x+=95)rect(x,397,54,3,'#526278');
  for(let x=0;x<W;x+=48){rect(x,350,1,70,'#101825');rect(x,350,48,1,'#33465d')}
  rect(0,414,W,6,'#0a1020');
}
// Lightweight bridge atmosphere. The visual clock is tied to simulation time;
// rain, litter and wind never modify collision or controller input.
function drawBridgeWeather(front=false){
  g.save();
  g.beginPath();g.rect(0,66,W,354);g.clip();
  const gust=1.0+.16*Math.sin(t*.5), count=front?25:62;
  g.strokeStyle=front?'rgba(164,206,235,.35)':'rgba(145,193,226,.24)';
  g.lineWidth=front?1.3:1;
  g.beginPath();
  for(let i=0;i<count;i++){
    const x=((i*173+(front?97:0)+t*115*gust)%(W+70))-30;
    const y=66+((i*97+t*(front?440:365))%354);
    g.moveTo(x,y);g.lineTo(x+5*gust,y+13+(i%6));
  }
  g.stroke();
  if(front){
    // Only one occasional windblown object at a time: paper, then a light bag.
    const cycle=Math.floor(t/12),u=t%12;
    if(u>=2&&u<7.4){
      const x=-55+(u-2)*190, y=348-18*Math.sin((u-2)*2)-6*Math.sin((u-2)*5);
      g.save();g.translate(x,y);g.rotate((u-2)*2.4);
      if(cycle%2===0){
        g.fillStyle='rgba(222,230,225,.80)';
        g.beginPath();g.moveTo(-8,-5);g.lineTo(8,-3);g.lineTo(6,6);g.lineTo(-7,5);g.closePath();g.fill();
        g.strokeStyle='#6c8997';g.lineWidth=.8;g.beginPath();g.moveTo(-5,-1);g.lineTo(5,1);g.stroke();
      }else{
        g.fillStyle='rgba(181,208,216,.53)';
        g.beginPath();g.moveTo(-9,-5);g.lineTo(-6,7);g.lineTo(6,8);g.lineTo(9,-4);g.lineTo(4,-5);g.lineTo(2,-1);g.lineTo(-2,-1);g.lineTo(-4,-5);g.closePath();g.fill();
        g.strokeStyle='rgba(205,225,232,.56)';g.lineWidth=1;
        g.beginPath();g.arc(-5,-5,3,Math.PI,Math.PI*2);g.arc(5,-5,3,Math.PI,Math.PI*2);g.stroke();
      }
      g.restore();
    }
  }
  g.restore();
}
// Occasional single lightning event; no strobing. Respect reduced-motion preference.
function lightningFlash(time){
  const cycle=Math.floor(time/14),phase=time-cycle*14-(cycle===0?4:7);
  if(phase<0||phase>.42)return 0;
  return .43*Math.sin(Math.PI*phase/.42);
}
function drawBridgeLightning(){
  if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const alpha=lightningFlash(t);
  if(alpha<=0)return;
  const x=230+((Math.floor(t/14)*157)%520);
  g.save();
  g.globalAlpha=alpha/.43;
  g.strokeStyle='#c4defb';g.lineWidth=2.5;
  g.beginPath();g.moveTo(x,67);g.lineTo(x-40,111);g.lineTo(x-18,121);g.lineTo(x-73,179);g.stroke();
  g.strokeStyle='#f3f8ff';g.lineWidth=1;
  g.beginPath();g.moveTo(x,67);g.lineTo(x-40,111);g.lineTo(x-18,121);g.lineTo(x-73,179);g.moveTo(x-40,111);g.lineTo(x-67,118);g.lineTo(x-82,144);g.stroke();
  g.globalAlpha=1;
  rect(0,0,W,420,'rgba(221,237,255,'+alpha+')');
  g.restore();
}
function drawSmoke(cloud){
  const fade=clamp(cloud.life/.55,0,1);
  g.save();g.translate(cloud.x-cam,cloud.visualY??(cloud.y-93*depthScale(cloud.y)));
  for(let i=0;i<7;i++){
    const a=cloud.age*5+i*1.07;
    const r=6+cloud.age*13+(i%3)*2;
    g.fillStyle='rgba(194,209,211,'+(fade*(.22+(i%3)*.08))+')';
    g.beginPath();g.ellipse(Math.cos(a)*(4+cloud.age*15)-cloud.dir*i*2,Math.sin(a)*(3+cloud.age*7)-cloud.age*3,r,r*.69,0,0,Math.PI*2);g.fill();
  }
  g.restore();
}
function comicExpression(im,heroSide,kind,active,local,speaking){
  // Animated expressions are drawn in original sprite coordinates. Never
  // modify source images or the in-game combat sprite.
  const mouth=active&&speaking?Math.max(0,Math.sin(local*19)*.75+.25*Math.sin(local*31)):0;
  const blink=(local+(heroSide?.38:.81))%2.2>.0&&((local+(heroSide?.38:.81))%2.2)<.10;
  if(heroSide){
    // Pavel: preserve the painted mouth and use the eyes and whole portrait for expression.
    if(blink){
      g.strokeStyle='#523122';g.lineWidth=.9;g.beginPath();g.moveTo(33,44);g.lineTo(44,44.5);g.moveTo(52,43);g.lineTo(62,43.1);g.stroke();
    }
    if(active){
      g.strokeStyle='#38251f';g.lineWidth=.65;g.beginPath();g.moveTo(34,41);g.lineTo(43,39.5-Math.sin(local*3)*.4);g.stroke();
    }
  }else if(kind==='pepe'){
    // Pepe: lower lip moves around the painted cigar, glint in the glasses,
    // and an occasional small exhalation. His identity and clothing stay intact.
    if(mouth>.06){
      g.save();g.beginPath();g.rect(91,94,91,14);g.clip();
      g.drawImage(im,91,94,91,13,91,94,91,13+mouth*3);g.restore();
    }
    const shine=.16+.22*(.5+.5*Math.sin(local*3.1));
    g.strokeStyle='rgba(166,233,255,'+shine+')';g.lineWidth=2;
    g.beginPath();g.moveTo(107,50);g.lineTo(116,60);g.moveTo(162,53);g.lineTo(170,62);g.stroke();
    if(active){for(let i=0;i<3;i++){const u=(local*.6+i/3)%1;g.fillStyle='rgba(207,219,222,'+((1-u)*.24)+')';g.beginPath();g.ellipse(232+u*12,95-u*28,3+u*5,2+u*4,0,0,7);g.fill();}}
  }else{
    // Claude: angry, tracking eyes; expressive jagged jaw opens while speaking.
    const squint=active?1.3+1.0*Math.sin(local*5):.6;
    const eyes=[[69,69,5.2],[94,67,6.5]];
    for(const [ex,ey,r] of eyes){
      g.fillStyle='#fff1db';g.beginPath();g.ellipse(ex,ey,r,blink?1.2:Math.max(2,4.5-squint),-.13,0,7);g.fill();
      if(!blink){g.fillStyle='#23182b';g.beginPath();g.ellipse(ex-1.7,ey+.4,2.2,2.8,0,0,7);g.fill();}
    }
    g.strokeStyle='#812923';g.lineWidth=2;g.beginPath();g.moveTo(61,61);g.lineTo(74,66);g.moveTo(89,65);g.lineTo(100,57);g.stroke();
    if(mouth>.06){
      g.save();g.beginPath();g.rect(63,83,49,25);g.clip();g.drawImage(im,63,83,49,23,63,82,49,23+mouth*4);g.restore();
    }
  }
}
function comicPortrait(heroSide,kind,x,y,w,h,active,local,speaking){
  const im=heroSide?pavelAvatar:kind==='pepe'?sp[6]:activeClaudeImage(boss?.skin??settings.claudeSkin);
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalAlpha=active?1:.66;
  rect(x,y,w,h,heroSide?'#10354f':'#422c51');
  for(let yy=y+8;yy<y+h;yy+=16)for(let xx=x+8;xx<x+w;xx+=16){
    g.fillStyle=heroSide?'#5aa4b92a':'#d39cb129';g.beginPath();g.arc(xx,yy,1.4,0,7);g.fill();
  }
  if(im?.naturalWidth){
    const iw=im.naturalWidth,ih=im.naturalHeight,scale=Math.min((w-18)/iw,(h-20)/ih);
    // Individual reaction: Pavel steady nod, Pepe smug lean, Claude annoyed shudder.
    const nod=reduced?0:active?Math.sin(local*(heroSide?2.3:kind==='pepe'?4.5:7))* (heroSide?1.5:kind==='pepe'?1.5:2.5):Math.sin(local*2)*.8;
    const turn=reduced?0:heroSide?-.009*nod:kind==='pepe'?.012*nod:.013*nod;
    const react=reduced?1:active?1.018+Math.max(0,Math.sin(local*3))*.018:1;
    g.save();g.translate(x+w/2,y+h-6+nod);g.rotate(turn);g.scale(scale*react,scale*react);g.translate(-iw/2,-ih);
    if(!heroSide&&kind==='claude'&&im===claudeForms[CLAUDE_DEFAULT_SKIN].img){
      // Use the actual independently articulated artwork, with local dialogue
      // time because gameplay time is frozen during the comic.
      g.save();g.translate(iw/2,ih);
      // Inset a little to accommodate extending tips without clipping.
      g.translate(0,-ih*.04);g.scale(.90,.90);
      drawApprovedClaude({st:'idle',stt:0,dir:-1,reach:210,hit:0},im,intro?.elapsed??local,{w:iw,h:ih});
      g.restore();
    }else g.drawImage(im,0,0);
    if(!reduced&&(heroSide||kind==='pepe'||im===claudeImg))comicExpression(im,heroSide,kind,active,local,speaking);
    g.restore();
  }
  g.restore();
}
function drawIntro(){
  if(!intro)return;
  const scene=bossComics[intro.key],n=Math.min(scene.lines.length-1,Math.floor(intro.elapsed/INTRO_PANEL_SECONDS)),part=scene.lines[n],local=intro.elapsed-n*INTRO_PANEL_SECONDS;
  const heroActive=part.speaker==='hero';
  const speaking=local<part.lines.reduce((n,line)=>n+line.length,0)/39+.18;
  const slide=16*Math.max(0,1-local/.23);
  g.save();rect(0,0,W,420,'#071020df');
  rect(35,22,890,376,'#0c1427');rect(39,26,882,368,'#202b42');
  text(scene.title,55,48,'#d3e7f1',15);text('ДИАЛОГ  '+(n+1)+' / '+scene.lines.length,776,48,'#91acbe',12);
  const panels=[{x:55,y:65,w:402,h:240,who:'hero',name:'PAVEL',active:heroActive},{x:503,y:65,w:402,h:240,who:'boss',name:scene.name,active:!heroActive}];
  for(const p of panels){
    const y=p.y+(p.active?slide:0),color=p.who==='hero'?'#6dddf8':'#ffb28a';
    rect(p.x,y,p.w,p.h,p.active?color:'#48536b');rect(p.x+3,y+3,p.w-6,p.h-6,'#0f172a');
    comicPortrait(p.who==='hero',intro.key,p.x+5,y+5,p.w-10,207,p.active,local,speaking);
    rect(p.x+5,y+212,p.w-10,23,'#11182b');text(p.name,p.x+14,y+228,color,14);
  }
  const panelX=heroActive?55:503, bubbleX=heroActive?85:472, bubbleW=403, bubbleY=310;
  // Speech balloon with tail pointing at the active panel.
  g.fillStyle='#eaf4f5';g.beginPath();g.moveTo(panelX+190,298);g.lineTo(panelX+218,318);g.lineTo(panelX+169,318);g.closePath();g.fill();
  rect(bubbleX,bubbleY,bubbleW,61,'#eaf4f5');rect(bubbleX+3,bubbleY+3,bubbleW-6,55,'#f3f7f8');
  let reveal=Math.floor(local*39);
  for(let i=0;i<part.lines.length;i++){const line=part.lines[i];text(line.slice(0,Math.max(0,reveal)),bubbleX+12,bubbleY+23+i*20,'#14243c',14);reveal-=line.length;}
  rect(55,380,850,3,'#263c55');rect(55,380,850*clamp(local/INTRO_PANEL_SECONDS,0,1),3,heroActive?'#6dddf8':'#ffb28a');
  text('A / START — ПРОПУСТИТЬ',369,393,'#c0cfda',11);
  g.restore();
}
// Original arcade countdown splash: no external font, art, or audio.
// The simulation is held for a single second; the encounter music continues.
function drawFightCue(){
  if(!fightCue)return;
  const elapsed=fightCue.elapsed,restrained=reduceMotion();
  const enter=restrained?1:smooth(elapsed/.13),exit=restrained?1:1-smooth((elapsed-.82)/.18);
  const zoom=restrained?1:1+.17*(1-enter);
  g.save();g.globalAlpha=exit;g.translate(W/2,210);
  // Blood-red lettering only: no banner, rails or backing panel.
  g.scale(zoom,zoom);g.transform(1,0,-.12,1,0,0);
  g.font='900 104px system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.strokeStyle='#21050c';g.lineWidth=10;g.strokeText('FIGHT!',2,5);
  const fill=g.createLinearGradient(0,-48,0,50);
  fill.addColorStop(0,'#ff5250');fill.addColorStop(.36,'#e11c26');fill.addColorStop(.65,'#b90b1a');fill.addColorStop(1,'#680611');
  g.fillStyle=fill;g.fillText('FIGHT!',0,0);g.restore();
}
function drawClaudeTaunt(b){
  if(!b||b.dying||!b.chatLeft||intro||fightCue)return;
  const width=165,height=44,x=clamp(b.x-width/2,14,W-width-14),y=74;
  g.save();g.globalAlpha=clamp(b.chatLeft/.25,0,1);
  rect(x-2,y-2,width+4,height+4,'#152132');rect(x,y,width,height,'#edf3f0');
  g.fillStyle='#edf3f0';g.beginPath();g.moveTo(b.x-9,y+height-2);g.lineTo(b.x+9,y+height-2);g.lineTo(b.x,y+height+10);g.closePath();g.fill();
  g.textAlign='center';text('404',x+width/2,y+17,'#bf283d',15);text('Vault not found!',x+width/2,y+34,'#12223a',13);g.restore();
}
function draw() {
  if(chapterOne)drawChapterOne();else if(duel){drawBridge();drawBridgeWeather(false)}else{drawStreet();drawBridgeEntrance()}
  const items=[
    ...(duel?[]:props.filter(o=>o.hp>0).map(o=>({...o,tag:'prop'}))),
    ...(duel||chapterOne?[]:parkingPlaces.map(o=>({...o,tag:'car'}))),
    ...pickups.map(o=>({...o,tag:'pickup'})),
    ...(duel?[]:es.filter(e=>(!chapterOne||e.section===ch1Wave)&&(e.hp>0||e.death>0||e.plush)).map(e=>({...e,tag:'enemy'}))),
    ...(boss?[{...boss,tag:'boss'}]:[]), {...p,tag:'hero'}
  ].sort((a,b)=>a.y-b.y);
  for (const o of items) {
    const x=(o.tag==='pickup'&&o.bossDrop?o.originX+(o.x-o.originX)*clamp(o.age/.44,0,1):o.x)-cam;
    if (x<-170||x>1130) continue;
    const scale=actorScale(o.y,o.tag);
    g.save();g.translate(Math.round(x),Math.round(o.y));g.scale(scale,scale);
    if(o.tag!=='car'&&o.tag!=='pickup')shadow(o.tag==='boss'?(o.dying?victoryPose(o.dying,reduceMotion()).shadow:48):o.tag==='prop'?21:o.plush?13:26,5,o.tag==='hero'?clamp(.55-p.z*.003,0,.55):.57);
    if(o.tag==='car')drawParkedCar(o);
    else if(o.tag==='pickup')drawPickup(o);
    else if (o.tag==='prop') prop(o);
    else if (o.tag==='boss') claude(o);
    else if (o.tag==='hero') drawHero();
    else {if(o.launchY>0)g.translate(0,-o.launchY);drawEnemy(o);}
    g.restore();
  }
  for(const shot of shots) {
    g.save();g.translate(shot.x-cam,shot.y);g.scale(shot.dir,1);
    g.fillStyle='#b7ecff';g.beginPath();g.moveTo(-15,-8);g.lineTo(19,0);
    g.lineTo(-15,11);g.lineTo(-8,0);g.closePath();g.fill();g.restore();
  }
  if(!duel)for(const shot of enemyBolts){
    g.save();g.translate(shot.x-cam,shot.y-65*depthScale(shot.y));g.scale(shot.dir,1);
    if(shot.type===6){
      // Counterfeit bundles have the same cyan icon; stacked spinning projectiles
      // and the throw telegraph distinguish them from real collectible pickups.
      g.rotate((shot.age||0)*13);
      for(let i=-1;i<=1;i++){g.save();g.translate(i*6,0);drawGramCoin(7,.64);g.restore()}g.restore();continue;
    }
    const col=shot.type===10?'#8ee95c':shot.type===3?'#65ecff':'#ff9b56';
    g.fillStyle=col;g.globalAlpha=.28;g.beginPath();g.ellipse(-7,0,21,7,0,0,7);g.fill();g.globalAlpha=1;
    rect(-18,-2,27,4,col);rect(-4,-1,12,2,'#edffff');g.restore();
  }
  if(!duel)for(const cloud of smokeClouds)drawSmoke(cloud);
  for (const effect of fx) drawEffect(effect);
  if(duel)drawBridgeWeather(true);
  drawHud();
  if(comboBanner&&!intro&&!fightCue&&mode==='play'){
    g.save();g.globalAlpha=clamp(comboBanner.life/.22,0,1);g.textAlign='center';
    text(comboBanner.name,W/2,92,'#71d9ff',23);
    if(comboBanner.hits)text(comboBanner.hits+' HIT COMBO',W/2,116,'#d4f6ff',16);g.restore();
  }
  if(duel&&!intro&&!fightCue&&!boss?.dying){drawBridgeLightning();drawClaudeTaunt(boss)}
  if(intro)drawIntro();
  else if(fightCue)drawFightCue();
}
let last=0;function loop(n){let dt=Math.min(.05,(n-last)/1000||0);last=n;if(!advanceAssetGate()){requestAnimationFrame(loop);return}pollPad();if(mode==='play')update(dt);else if(mode==='lose')p.at+=dt;draw();requestAnimationFrame(loop)}advanceAssetGate();requestAnimationFrame(loop);
