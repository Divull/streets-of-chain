const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const nodes=new Map(),documentListeners=new Map();
const ctx=new Proxy({}, {get(t,k){if(k==='ellipse')return t[k]??((...args)=>assert.ok(args.length>=7,'ellipse requires seven arguments'));if(k==='createLinearGradient')return ()=>({addColorStop(_offset,color){assert.match(color,/^#[0-9a-f]{3,8}$/i,'invalid canvas gradient color')}});return t[k]??(()=>{})}});
function node(){return {style:{},children:[],textContent:'',naturalWidth:100,naturalHeight:100,getContext:()=>ctx,append(n){this.children.push(n)},addEventListener(){},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}}}
function get(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)}
class Audio {constructor(src){this.src=src;this.paused=true;this.currentTime=0}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
const box={document:{querySelector:get,querySelectorAll:()=>[],createElement:node,body:node(),addEventListener(name,fn,options){documentListeners.set(name,{fn,options})}},Image:class{naturalWidth=100;naturalHeight=100},Audio,localStorage:{getItem(){return null},setItem(){}},navigator:{getGamepads(){return box.fakePads||[]}},addEventListener(){},performance:{now:()=>1000},requestAnimationFrame(){},console,window:{},Math};
vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/game.js'),'utf8'),box);
const run=code=>vm.runInContext(code,box);
let results=[];
function test(name,fn){fn();results.push(name);console.log('PASS '+name)}
function setup(){run("reset();menu('play');settings.sound=false;settings.music=false;");}
test('street section boundary traversable even with enemies alive',()=>{
 setup();run('p.x=L-102;p.y=305;keys.right=true;for(let i=0;i<20;i++)update(.05);');
 assert.ok(run('p.x>L'),String(run('p.x')));
});
test('backtracking works across sections',()=>{
 setup();run('p.x=L+25;p.y=290;keys.left=true;for(let i=0;i<16;i++)update(.05);');
 assert.ok(run('p.x<L'),String(run('p.x')));
});
test('car solid on road but can be bypassed and escaped after landing',()=>{
 setup();assert.equal(run('canMove(410,282,305,282)'),false);
 assert.equal(run('canMove(410,322,300,322)'),true);
 run('p.x=410;p.y=282;p.z=0;');assert.equal(run('canMove(410,288,410,282)'),true);
});
test('enemy flips when Pavel passes to other side',()=>{
 setup();run('let e0=es[0];e0.x=300;e0.y=305;e0.cd=5;p.x=200;p.y=305;updateEnemy(e0,.05);');
 assert.equal(run('e0.dir'),-1);run('p.x=380;updateEnemy(e0,.05)');assert.equal(run('e0.dir'),1);assert.equal(run('FACE.every(x=>x===1)'),true);
});
test('Pepe windup releases smoke and inflicts damage once',()=>{
 setup();run('let pepe=es.find(e=>e.type===6);p.x=pepe.x-160;p.y=pepe.y;pepe.cd=0;updateEnemy(pepe,.05);');
 assert.ok(run('pepe.wind>0'));
 run('for(let i=0;i<15;i++)updateEnemy(pepe,.05)');
 assert.ok(run('smokeClouds.length>0'));
 run('for(let i=0;i<30;i++){p.hurt=Math.max(0,p.hurt-.05);updateSmoke(.05)}');
 assert.equal(run('p.hp'),88);
});
test('jump or lane change avoids smoke',()=>{
 setup();run('p.z=50;p.x=300;p.y=305;smokeClouds=[{x:300,y:305,dir:1,age:0,life:1.35,hit:false}];updateSmoke(.05)');
 assert.equal(run('p.hp'),100);run('p.z=0;p.y=370;updateSmoke(.05)');assert.equal(run('p.hp'),100);
});
test('music shifts street -> Pepe -> Claude',()=>{
 setup();assert.equal(run('musicKey'),'street');run('p.x=es.find(e=>e.type===6).x-500;update(.01);finishIntro()');assert.equal(run('musicKey'),'pepe');run('spawnBoss(false)');assert.equal(run('musicKey'),'claude');
});
test('bridge requires Pepe but not optional street enemies; 2D arena, no old props',()=>{
 setup();run('p.x=bridgeGate.x;p.y=bridgeGate.y;update(.01)');assert.equal(run('duel'),false);
 run('es.find(e=>e.type===6).hp=0;finishIntro();finishFightCue();update(.01);finishIntro();finishFightCue()');assert.equal(run('duel'),true);assert.equal(run('cam'),0);
 assert.ok(run('es.some(e=>e.hp>0)'));run('keys.down=true;keys.right=true;for(let i=0;i<10;i++)update(.05)');
 assert.equal(run('p.y'),350);assert.ok(run('p.x>215'));assert.equal(run('cam'),0);
 assert.equal(run('canMove(410,312,300,312)'),true);
});
test('bridge attacks and existing tentacle state transitions',()=>{
 setup();run("spawnBoss(false);p.x=boss.x-100;p.dir=1;attack('b');for(let i=0;i<4;i++)update(.05)");
 assert.ok(run('boss.hp<boss.max'));
 run("p.atk=null;p.cd=0;p.hurt=0;p.z=0;p.x=boss.x-110;boss.cd=0;boss.st='idle';for(let i=0;i<20;i++)update(.05)");
 assert.ok(run('p.hp<100'));
});
test('physical controller standard mapping mirrors touch labels',()=>{
 setup();box.fakePads=[{id:'test',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]}];
 box.fakePads[0].buttons[4].pressed=true;run('pollPad()');assert.ok(run('keys.run'));assert.equal(run('p.vz'),0);
 box.fakePads[0].buttons[4].pressed=false;box.fakePads[0].buttons[5].pressed=true;run('pollPad()');assert.equal(run('keys.run'),false);assert.ok(run('p.vz>0'));box.fakePads=[];
});
test('two aligned parking rows; foreground cars larger',()=>{
 assert.equal(run("new Set(parkingPlaces.filter(c=>c.row==='far').map(c=>c.y)).size"),1);
 assert.equal(run("new Set(parkingPlaces.filter(c=>c.row==='near').map(c=>c.y)).size"),1);
 assert.ok(run("parkingPlaces.find(c=>c.row==='near').perspective>parkingPlaces.find(c=>c.row==='far').perspective"));
});
test('street music retained and separate cue on Claude',()=>{
 assert.ok(run("musicTracks.street.src.endsWith('Street_Resistance_Seamless.mp3')"));
 assert.ok(run("musicTracks.pepe.src.endsWith('Industrial_Core.mp3')"));
 assert.ok(run("musicTracks.claude.src.endsWith('Bridge_Final_Showdown.mp3')"));
 assert.equal(run('musicTracks.street.volume'),.72);
});
test('Pepe backs away after smoke, then returns toward Pavel',()=>{
 setup();run("let pe=es.find(e=>e.type===6);p.x=pe.x-160;p.y=pe.y;pe.cd=0;updateEnemy(pe,.05);for(let i=0;i<16;i++)updateEnemy(pe,.05);");
 const x=run('pe.x');run('for(let i=0;i<24;i++)updateEnemy(pe,.05)');assert.ok(run('pe.x')>x+35);
 const away=run('pe.x');run('p.x=pe.x-275;for(let i=0;i<30;i++)updateEnemy(pe,.05)');assert.ok(run('pe.x')<away-20);
});
test('Claude retreats after strike and reapproaches',()=>{
 setup();run("spawnBoss(false);p.x=410;boss.x=580;boss.cd=0;bossAI(.05);");
 assert.equal(run('boss.st'),'wind');
 run('for(let i=0;i<26;i++)bossAI(.05)');
 const x=run('boss.x');assert.equal(run('boss.st'),'retreat');
 run('for(let i=0;i<10;i++)bossAI(.05)');assert.ok(run('boss.x')>x+30);
 const away=run('boss.x');run('for(let i=0;i<35;i++)bossAI(.05)');assert.ok(run('boss.x')<away-20);
});
test('weather lightning is rare, single, bounded and visual-only',()=>{
 assert.equal(run('lightningFlash(1)'),0);assert.ok(run('lightningFlash(4.21)')>.4);
 assert.equal(run('lightningFlash(4.5)'),0);assert.equal(run('lightningFlash(10)'),0);
 assert.ok(run('lightningFlash(21.21)')>.4);
 setup();run('spawnBoss(false);t=4.21');const snapshot=run('JSON.stringify({p,boss,keys})');
 run('drawBridgeWeather(false);drawBridgeWeather(true);drawBridgeLightning()');
 assert.equal(run('JSON.stringify({p,boss,keys})'),snapshot);
});
test('one authorized media element survives boss cue changes and mute',()=>{
  setup();run('settings.sound=settings.music=true;syncMusic();let playerBefore=musicPlayer;');
  assert.equal(run('musicPlayer.paused'),false);
  run('p.x=es.find(e=>e.type===6).x-500;update(.01);finishIntro()');
  assert.equal(run('musicPlayer===playerBefore'),true);
  assert.ok(run("musicPlayer.src.endsWith('Industrial_Core.mp3')"));
  assert.equal(run('musicPlayer.paused'),false);
  run('settings.music=false;syncMusic()');assert.equal(run('musicPlayer.paused'),true);
  run('settings.music=true;syncMusic();spawnBoss(false)');
  assert.ok(run("musicPlayer.src.endsWith('Bridge_Final_Showdown.mp3')"));
  assert.equal(run('musicPlayer.paused'),false);
});
test('five distinct vehicles keep the same depth scale as Pavel',()=>{
  assert.equal(run('new Set(parkingPlaces.map(c=>c.model)).size'),5);
  assert.ok(run('parkingPlaces.every(c=>c.perspective===depthScale(c.y))'));
  assert.ok(run('carModels.sedan.h>=133*.88*.8&&carModels.suv.h>carModels.sedan.h'));
  assert.ok(run('parkingPlaces.every(c=>c.hx>0&&c.hy>0)'));
  run('parkingPlaces.forEach(drawParkedCar)');
});
test('harbor backdrop and bridge render independently of street background',()=>{
  setup();run('spawnBoss(false);bridgeArt.naturalWidth=0;drawBridge();bridgeArt.naturalWidth=100');assert.ok(run('harborBackdrop.width===W'));
});
test('robot winds up, releases moving bolt, threatens Pavel from distance',()=>{
  setup();run('let robot=es.find(e=>e.type===3);robot.x=3*L+500;robot.y=310;robot.cd=0;p.x=robot.x-220;p.y=310;updateEnemy(robot,.05)');
  assert.ok(run('robot.wind>0&&robot.windKind==="bolt"'));
  run('for(let i=0;i<12;i++)updateEnemy(robot,.05)');
  assert.equal(run('enemyBolts.length'),1);
  run('for(let i=0;i<40;i++)updateEnemyBolts(.05)');
  assert.equal(run('p.hp'),93);
});
test('robot bolt can be dodged, hits parked car, and clears on duel',()=>{
  setup();run('p.x=550;p.y=310;enemyBolts=[{x:420,y:280,dir:1,life:2,type:3}];for(let i=0;i<20;i++)updateEnemyBolts(.05)');
  assert.equal(run('enemyBolts.length'),0);assert.equal(run('p.hp'),100);
  run('p.x=320;p.y=300;p.z=50;enemyBolts=[{x:195,y:300,dir:1,life:1,type:4}];for(let i=0;i<20;i++)updateEnemyBolts(.05)');
  assert.equal(run('p.hp'),100);run('spawnBoss(false)');assert.equal(run('enemyBolts.length'),0);
});
test('ordinary movement uses intact approved whole frames; running frames unchanged',()=>{
  setup();assert.equal(run('jogFrame(0)'),0);assert.equal(run('jogFrame(.75)'),3);assert.equal(run('jogFrame(1)'),0);
  run('p.x=100;p.y=310;keys.right=true;update(.05)');
  assert.equal(run('p.anim'),'walk');assert.ok(run('p.walkPhase>0'));run('drawHero()');
  run('p.x=parkingPlaces[0].x-parkingPlaces[0].hx-.1;p.y=282;keys.right=true;update(.05)');
  assert.equal(run('p.anim'),'idle');
  run('p.x=100;p.y=310;keys.run=true;update(.05)');assert.equal(run('p.anim'),'run');
  assert.deepEqual(JSON.parse(run('JSON.stringify(FRAMES.run)')),["../assets/runtime/pavel/walk-07-r18.png","../assets/runtime/pavel/run-01.png","../assets/runtime/pavel/run-05.png","../assets/runtime/pavel/walk-06-r18.png"]);
});
test('jog pace is between previous walk and unchanged run; frame timing tied to distance',()=>{
  assert.ok(run('WALK_SPEED>125&&WALK_SPEED<RUN_SPEED'));
  assert.equal(run('RUN_SPEED'),216);
  assert.ok(run('WALK_SPEED/walkCycleDistance()*hero.run.length<12'));
  assert.equal(run('new Set([0,.25,.5,.75].map(jogFrame)).size'),4);
});
test('Pepe smoke visual origin is at cigar height without changing hit lane',()=>{
  setup();run('let puff=es.find(e=>e.type===6);p.x=puff.x-160;p.y=puff.y;puff.cd=0;updateEnemy(puff,.05);for(let i=0;i<16;i++)updateEnemy(puff,.05)');
  assert.ok(run('smokeClouds.length>0'));
  assert.equal(run('smokeClouds[0].y'),run('puff.y'));
  assert.ok(run('smokeClouds[0].visualY<smokeClouds[0].y-75'));
  run('drawSmoke(smokeClouds[0])');
});
test('A+B guards front attacks, ignores smoke protection and rear attacks',()=>{
 setup();run('keys.a=keys.b=true;update(.01);');
 assert.equal(run('p.guard'),true);assert.equal(run('p.atk'),null);
 run('hurtPlayer(10,false,p.x+100)');assert.equal(run('p.hp'),97);
 run('hurtPlayer(10,false,p.x-100)');assert.equal(run('p.hp'),87);
 run('p.hurt=0;updateGuard();hurtPlayer(12)');assert.equal(run('p.hp'),75);
});
test('guard chord cancels only early normal attacks and releasing both avoids accidental attacks',()=>{
 setup();run("keys.a=true;update(.01);keys.b=true;update(.01)");
 assert.equal(run('p.guard'),true);assert.equal(run('p.atk'),null);
 run('keys.b=false;update(.01)');assert.equal(run('p.guard'),false);assert.equal(run('p.atk'),null);
 run('keys.a=false;update(.01);keys.a=true;update(.01)');assert.equal(run('p.atk.name'),'a');
});
test('breaking a crate produces one visible pickup, not an instant hidden reward',()=>{
  setup();run("let crate=props[0];p.x=crate.x-50;p.y=crate.y;p.dir=1;p.hp=65;energy=55;strike({...moves.a,name:'a',dir:1});strike({...moves.a,name:'a',dir:1});");
  assert.equal(run('pickups.length'),1);assert.equal(run('grams'),0);assert.equal(run('p.hp'),65);
  run("strike({...moves.a,name:'a',dir:1});");assert.equal(run('pickups.length'),1);
  run('p.x=pickups[0].x;p.y=pickups[0].y;updatePickups(.35)');assert.equal(run('pickups.length'),0);assert.equal(run('grams'),10);
});
test('health and energy are capped and require approaching the visible drop',()=>{
  setup();run("p.x=10;p.y=300;p.hp=95;energy=90;pickups=[{x:100,y:300,kind:'health',age:0},{x:140,y:300,kind:'energy',age:0}];updatePickups(.5)");
  assert.equal(run('pickups.length'),2);run('p.x=100;updatePickups(.01)');assert.equal(run('p.hp'),100);
  run('p.x=140;updatePickups(.01)');assert.equal(run('energy'),100);assert.equal(run('pickups.length'),0);
  run("pickups=[{x:100,y:300,kind:'gram',age:1}];drawPickup(pickups[0]);spawnBoss(false)");assert.equal(run('pickups.length'),0);
});
test('Pepe comic starts once at first reveal and pauses combat while cue stays active',()=>{
 setup();run('p.x=es.find(e=>e.type===6).x-500;update(.01)');
 assert.equal(run('intro.key'),'pepe');assert.equal(run('musicKey'),'pepe');
 const before=run('JSON.stringify({p,es,t})');run('for(let i=0;i<20;i++)update(.05)');
 assert.equal(run('JSON.stringify({p,es,t})'),before);
 run('finishIntro();update(.01)');assert.equal(run('intro'),null);assert.equal(run('pepeIntroSeen'),true);
});
test('right edge is not entrance: approach marked bridge ramp after Pepe',()=>{
 setup();run('es.find(e=>e.type===6).hp=0;p.x=N*L-50;p.y=305;update(.01)');
 assert.equal(run('duel'),false);
 run('p.x=bridgeGate.x;p.y=bridgeGate.y;update(.01)');
 assert.equal(run('duel'),true);assert.equal(run('intro.key'),'claude');assert.equal(run('musicKey'),'claude');
 run('for(let i=0;i<170;i++)update(.05)');assert.equal(run('intro'),null);
});
test('comic skip clears input and does not open pause',()=>{
 setup();run("beginIntro('pepe');keys.right=true;press('a')");
 assert.equal(run('intro'),null);assert.equal(run('mode'),'play');assert.equal(run('keys.right'),undefined);
});
test('comic shows each line a second longer without advancing battle',()=>{
 setup();run("beginIntro('pepe');for(let i=0;i<70;i++)update(.05)");
 assert.equal(run('INTRO_PANEL_SECONDS'),4.1);assert.equal(run('intro.key'),'pepe');
 assert.ok(run('intro.elapsed<INTRO_PANEL_SECONDS'));run("drawIntro();intro.elapsed=4.4;drawIntro();finishIntro();beginIntro('claude');drawIntro()");
 assert.equal(run('t'),0);
});
test('native selection and context menus blocked throughout the game',()=>{
  for(const name of ['contextmenu','selectstart','dragstart']){
    const listener=documentListeners.get(name);assert.equal(listener.options.capture,true);
    let canceled=false;listener.fn({cancelable:true,preventDefault(){canceled=true}});
    assert.ok(canceled,name);
  }
  let cleared=false;box.window.getSelection=()=>({isCollapsed:false,removeAllRanges(){cleared=true}});
  documentListeners.get('selectionchange').fn();assert.ok(cleared);
  delete box.window.getSelection;
  const css=fs.readFileSync(path.join(__dirname,'../src/style.css'),'utf8');
  assert.match(css,/body \*,body \*::before,body \*::after\s*\{[^}]*-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;/);
});
test('legacy touch prevention preserves menu clicks and scrolling, suppresses playfield gestures',()=>{
  for(const name of ['touchstart','touchmove']){
    const listener=documentListeners.get(name);assert.equal(listener.options.passive,false);
    assert.equal(listener.options.capture,true);
    function canceled(kind){let hit=false;listener.fn({cancelable:true,target:{closest(selector){return kind==='menu'?{}:kind==='click'&&selector.includes('button:not([data-k])')?{}:null}},preventDefault(){hit=true}});return hit}
    assert.equal(canceled('game'),true);assert.equal(canceled('menu'),false);
    assert.equal(canceled('click'),name==='touchmove');
  }
});
test('boss music begins with first dialogue panel and continues without resetting after it',()=>{
 setup();run('settings.sound=settings.music=true;syncMusic();p.x=es.find(e=>e.type===6).x-500;update(.01)');
 assert.equal(run('intro.key'),'pepe');assert.equal(run('musicKey'),'pepe');
 assert.ok(run("musicPlayer.src.endsWith('Industrial_Core.mp3')"));
 run('musicPlayer.currentTime=3;finishIntro()');assert.equal(run('musicPlayer.currentTime'),3);
 run('spawnBoss()');assert.equal(run('intro.key'),'claude');assert.equal(run('musicKey'),'claude');
 assert.ok(run("musicPlayer.src.endsWith('Bridge_Final_Showdown.mp3')"));assert.equal(run('musicPlayer.paused'),false);
 run('musicPlayer.currentTime=4;finishIntro()');assert.equal(run('musicPlayer.currentTime'),4);
});
test('Claude drops a collectible after four damaging hits, not misses or death',()=>{
 setup();run("spawnBoss(false);p.hp=40;energy=95;p.x=100;p.dir=1;strike({...moves.a,name:'a',dir:1});");
 assert.equal(run('boss.dropHits'),0);
 run('for(let i=0;i<3;i++)hitBoss(17)');assert.equal(run('pickups.length'),0);
 run('hitBoss(17)');assert.equal(run('pickups.length'),1);assert.equal(run('pickups[0].kind'),'health');
 assert.equal(run('pickups[0].originX'),run('boss.x'));
 assert.equal(run('p.hp'),40);run('hitBoss(999)');assert.equal(run('pickups.length'),1);
 run('hitBoss(10)');assert.equal(run('pickups.length'),1);
});
test('Claude reward flies to bridge floor, can be collected on the duel lane and replenishes energy',()=>{
 setup();run('spawnBoss(false);p.hp=100;energy=20;for(let i=0;i<4;i++)hitBoss(17)');
 assert.equal(run('pickups[0].kind'),'energy');assert.equal(run('pickups[0].y'),350);
 run('draw();p.x=pickups[0].x;updatePickups(.2)');assert.equal(run('energy'),20);
 run('updatePickups(.25)');assert.equal(run('pickups.length'),0);assert.equal(run('energy'),50);
 run('p.hp=50;energy=100;for(let i=0;i<4;i++)hitBoss(17);p.x=pickups[0].x;updatePickups(.45)');
 assert.equal(run('p.hp'),70);assert.equal(run('pickups.length'),0);
});
test('Claude drops are bounded and cleared when arena resets',()=>{
 setup();run('spawnBoss(false);p.hp=60;for(let i=0;i<12;i++)hitBoss(1)');
 assert.equal(run('pickups.length'),2);run('spawnBoss(false)');assert.equal(run('pickups.length'),0);assert.equal(run('boss.dropHits'),0);
});

test('Pavel dialogue never stretches, paints or warps the existing mouth',()=>{
  const oldEllipse=ctx.ellipse, oldDrawImage=ctx.drawImage;
  let ellipses=0,overlays=0;
  ctx.ellipse=()=>ellipses++;ctx.drawImage=()=>overlays++;
  try{for(let i=0;i<90;i++)run('comicExpression(pavelAvatar,true,"pepe",true,'+(i/31)+',true)');}
  finally{ctx.ellipse=oldEllipse;ctx.drawImage=oldDrawImage;}
  assert.equal(ellipses,0);assert.equal(overlays,0);
});

test('new generated cars render tightly at the shared floor baseline',()=>{
  const saved=ctx.drawImage,calls=[];ctx.drawImage=(...args)=>calls.push(args);
  try{run('parkingPlaces.filter(c=>c.model!=="sedan").forEach(drawVehicleModel)');}
  finally{ctx.drawImage=saved;}
  assert.equal(calls.length,4);
  assert.equal(new Set(calls.map(a=>a[0])).size,4);
  assert.ok(calls.every(a=>Math.abs(a[2]+a[4])<1e-8));
});
test('generated enemies have distinct art, alternating leg motion and preserved Pepe art',()=>{
  setup();const savedDraw=ctx.drawImage,savedTransform=ctx.transform,calls=[],transforms=[];
  ctx.drawImage=(...args)=>calls.push(args[0]);ctx.transform=(...args)=>transforms.push(args);
  try{
    run('for(let i=0;i<6;i++)drawEnemy({type:i,dir:1,step:Math.PI/2,motion:1,hp:30,max:30,wind:0,recover:0,hit:0,death:0})');
    const imgs=calls.slice();assert.equal(new Set(imgs).size,6);
    assert.ok(transforms.length>=10);
    assert.ok(transforms[0][2]<0&&transforms[1][2]>0);
    transforms.length=0;
    run('drawEnemy({type:0,dir:1,step:Math.PI*1.5,motion:1,hp:30,max:30,wind:0,recover:0,hit:0,death:0})');
    assert.ok(transforms[0][2]>0&&transforms[1][2]<0);
    calls.length=0;
    run('drawEnemy({type:6,dir:1,step:0,motion:0,hp:150,max:150,wind:0,recover:0,hit:0,death:0,x:0})');
    assert.equal(calls[0],run('sp[6]'));
  }finally{ctx.drawImage=savedDraw;ctx.transform=savedTransform;}
});
test('bridge panorama renders full size without replacing weather or combat',()=>{
 setup();run('spawnBoss(false)');
 const before=run('JSON.stringify({p,boss})'),saved=ctx.drawImage,calls=[];
 ctx.drawImage=(...args)=>calls.push(args);
 try{run('drawBridge()')}finally{ctx.drawImage=saved}
 assert.equal(calls.length,1);assert.equal(calls[0][0],run('bridgeArt'));
 assert.deepEqual(calls[0].slice(1),[0,0,960,420]);assert.equal(run('JSON.stringify({p,boss})'),before);
});

test('Claude has six independently selectable designs, F is default, Classic remains',()=>{
 setup();assert.equal(run('claudeForms.length'),6);
 assert.equal(run('CLAUDE_DEFAULT_SKIN'),5);assert.equal(run('normalizeClaudeSkin(999)'),5);assert.equal(run('migrateClaudeSkin(2,0)'),5);assert.equal(run('migrateClaudeSkin(2,13)'),2);assert.equal(run('migrateClaudeSkin(1,0)'),1);assert.equal(run('migrateClaudeSkin(4,13)'),5);assert.equal(run('migrateClaudeSkin(4,13,true)'),4);assert.equal(run('migrateClaudeSkin(4,14)'),4);
 assert.equal(run('new Set(claudeForms.map(form=>form.img)).size'),6);
 run("menu('claudeForms')");assert.equal(run('menuItems.length'),8);
 run('menuItems[1][1]()');assert.equal(run('boss.skin'),1);assert.equal(run('settings.claudeSkin'),1);assert.equal(run('settings.claudeSkinExplicit'),true);
 run('settings.claudeSkin=3');assert.equal(run('boss.skin'),1);
 run('finishIntro();spawnBoss(false)');assert.equal(run('boss.skin'),3);
 run('claudeForms[3].img.naturalWidth=0');assert.equal(run('activeClaudeImage(3)===claudeImg'),true);
 run('claudeForms[3].img.naturalWidth=100;settings.claudeSkin=2;reset()');
});
test('faceless Claude uses articulated source rays without drawing facial overlays',()=>{
 setup();run('settings.claudeSkin=2;spawnBoss(false)');
 const oldDraw=ctx.drawImage,oldEllipse=ctx.ellipse,calls=[];let ellipses=0;
 ctx.drawImage=(...args)=>calls.push(args);ctx.ellipse=()=>ellipses++;
 try{
   run('boss.st="strike";boss.stt=.22;claude(boss)');
   assert.ok(calls.length>100);assert.ok(calls.every(a=>a[0]===run('claudeForms[2].img')));
   assert.equal(ellipses,0);calls.length=0;
   run('comicPortrait(false,"claude",0,0,300,200,true,1,true)');
   assert.equal(ellipses,0);assert.equal(calls[0][0],run('claudeForms[2].img'));
 }finally{ctx.drawImage=oldDraw;ctx.ellipse=oldEllipse;}
});
test('Claude victory shrinks, crossfades to Clawd, allows local gentle glow only, then preserves win flow',()=>{
 setup();run('spawnBoss(false);hitBoss(boss.max)');
 assert.equal(run('score'),1510);assert.equal(run('boss.hp'),0);
 assert.equal(run('boss.st'),'defeated');assert.equal(run('boss.dying'),run('CLAUDE_OUTRO_SECONDS'));
 assert.ok(run('victoryPose(CLAUDE_OUTRO_SECONDS).scale>victoryPose(CLAUDE_OUTRO_SECONDS-1.35).scale'));
 assert.equal(run('victoryPose(CLAUDE_OUTRO_SECONDS-2.2).mix'),1);
 assert.equal(run('victoryPose(CLAUDE_OUTRO_SECONDS-1.5,true).flash'),0);
 assert.equal(run('victoryPose(CLAUDE_OUTRO_SECONDS-2,true).hop'),0);
 const before=run('JSON.stringify({hp:p.hp,x:p.x,score,t})');
 run('press("right");jump();attack("x");start();hitBoss(999);for(let i=0;i<42;i++)update(.05)');
 assert.equal(run('JSON.stringify({hp:p.hp,x:p.x,score,t})'),before);
 assert.equal(run('mode'),'play');assert.ok(run('boss.dying>1'));
 const oldDraw=ctx.drawImage,images=[];ctx.drawImage=(...args)=>images.push(args[0]);
 try{run('claude(boss)');assert.deepEqual(images,[run('clawdImg')]);}finally{ctx.drawImage=oldDraw;}
 run('for(let i=0;i<50;i++)if(mode==="play")update(.05)');
 assert.equal(run('mode'),'win');assert.equal(run('bossDone'),true);assert.equal(run('boss'),null);
 assert.equal(run('score'),1510);
});
test('dedicated transformation preview uses the same lethal hit and works from menu',()=>{
 setup();run("settings.claudeSkin=4;menu('claudeForms');menuItems[6][1]()");
 assert.equal(run('mode'),'play');assert.equal(run('boss.skin'),4);assert.equal(run('boss.dying'),run('CLAUDE_OUTRO_SECONDS'));
});

test('approved F default selectable, D retained and disposable tests retain others',()=>{
 setup();run('settings.claudeSkin=5;menu("claudeForms")');assert.equal(run('selection'),0);
 assert.ok(run('menuItems[0][0].includes("Утверждённый")'));
 assert.ok(run('menuItems[4][0].includes("асимметрия")'));
 run('menuItems[0][1]()');assert.equal(run('boss.skin'),5);assert.equal(run('activeClaudeImage(5)===claudeForms[5].img'),true);
 run('finishIntro();finishFightCue();hitBoss(boss.max);for(let i=0;i<90;i++)if(mode==="play")update(.05)');
 assert.equal(run('mode'),'win');assert.equal(run('bossDone'),true);
});
test('approved F uses separate texture masks, pinned roots, directional strikes and moving pupils',()=>{
 setup();run('settings.claudeSkin=5;spawnBoss(false);t=0');
 const oldDraw=ctx.drawImage,oldEllipse=ctx.ellipse,calls=[];let ellipses=0;
 ctx.drawImage=(...args)=>calls.push(args);ctx.ellipse=()=>ellipses++;
 try{
   run('claude(boss)');
   assert.equal(run('approvedLayers.image===claudeForms[5].img'),true);
   assert.equal(run('new Set([approvedLayers.body,...approvedLayers.arms]).size'),3);
   assert.ok(ellipses>=4);
   assert.ok(calls.some(call=>call[0]===run('approvedLayers.arms[0]')));
   assert.ok(calls.some(call=>call[0]===run('approvedLayers.arms[1]')));
   assert.equal(calls.at(-1)[0],run('approvedLayers.body'));
   for(const direction of [-1,1]){
     run('boss.dir='+direction+';boss.st="strike";boss.stt=.22;boss.reach=210');
     const pose=JSON.parse(run('JSON.stringify(approvedTentacles.map(a=>({root:approvedArmMotion(boss,a,0,306,204,true),tip:approvedArmMotion(boss,a,1,306,204,true)})))'));
     assert.deepEqual(pose[0].root,{dx:0,dy:0});assert.deepEqual(pose[1].root,{dx:0,dy:0});
     const active=direction===-1?0:1;assert.ok(pose[active].tip.dx*direction>25);assert.equal(pose[1-active].tip.dx,0);
   }
 }finally{ctx.drawImage=oldDraw;ctx.ellipse=oldEllipse;}
});
test('R14 victory uses the corrected square pet asset',()=>{
 assert.ok(run("clawdImg.src.endsWith('clawd-square-r14.webp')"));
});
test('Clawd surprise and smile are brief pixel mouths only during emergence; neutral and reduced-motion remain mouthless',()=>{
 assert.equal(run('clawdExpression(1.80)'), 'neutral');
 assert.equal(run('clawdExpression(1.92)'), 'surprise');
 assert.equal(run('clawdExpression(2.30)'), 'smile');
 assert.equal(run('clawdExpression(2.65)'), 'neutral');
 assert.equal(run('clawdExpression(4.25)'), 'neutral');
 assert.equal(run('clawdExpression(2,true)'), 'neutral');
 assert.equal(run('clawdExpression(2.4,true)'), 'neutral');
 const oldRect=ctx.fillRect,calls=[];ctx.fillRect=(...a)=>calls.push(a);
 try{
   run('drawClawdExpression(54,36,"neutral")');assert.equal(calls.length,0);
   run('drawClawdExpression(54,36,"surprise")');assert.equal(calls.length,1);assert.deepEqual(calls[0],[-4,-20,4,4]);
   calls.length=0;run('drawClawdExpression(54,36,"smile")');assert.equal(calls.length,3);assert.deepEqual(calls[2],[-4,-18,4,2]);
   calls.length=0;run('drawClawdExpression(54,36,"neutral")');assert.equal(calls.length,0);
 }finally{ctx.fillRect=oldRect;}
});
test('FIGHT! follows both boss intros once, freezes movement, combat and time for one second while music keeps playing',()=>{
 for(const encounter of ['pepe','claude']){
   setup();run('settings.sound=settings.music=true;syncMusic()');
   if(encounter==='pepe')run('p.x=es.find(e=>e.type===6).x-500;update(.01)');
   else run('spawnBoss()');
   assert.equal(run('intro.key'),encounter);
   run('musicPlayer.currentTime=7;press("a")');
   assert.equal(run('intro'),null);assert.equal(run('fightCue.key'),encounter);
   assert.equal(run('musicPlayer.currentTime'),7);assert.equal(run('musicPlayer.paused'),false);
   const before=run('JSON.stringify({p,es,boss,t,energy,score,shots,pickups,smokeClouds})');
   run('press("right");press("a");jump();attack("x");select();start();for(let i=0;i<10;i++)update(.05)');
   assert.equal(run('mode'),'play');assert.equal(run('JSON.stringify({p,es,boss,t,energy,score,shots,pickups,smokeClouds})'),before);
   assert.ok(run('fightCue.elapsed>.49'));
   const old=ctx.fillText,calls=[];ctx.fillText=(...a)=>calls.push(a);
   try{run('drawFightCue()');assert.equal(calls.at(-1)[0],'FIGHT!');}
   finally{ctx.fillText=old;}
   run('for(let i=0;i<10;i++)update(.05)');
   assert.equal(run('fightCue'),null);assert.equal(run('JSON.stringify({p,es,boss,t,energy,score,shots,pickups,smokeClouds})'),before);
   assert.equal(run('keys.right'),undefined);
   run('press("right");update(.05)');
   assert.notEqual(run('JSON.stringify({p,es,boss,t,energy,score,shots,pickups,smokeClouds})'),before);
   assert.equal(run('fightCue'),null);
 }
});
test('natural dialogue completion starts FIGHT!, reset clears it, and pet preview bypasses it',()=>{
 setup();run('spawnBoss();for(let i=0;i<165;i++)update(.05)');
 assert.equal(run('intro'),null);assert.equal(run('fightCue.key'),'claude');
 run('reset()');assert.equal(run('fightCue'),null);
 run('spawnBoss(false);hitBoss(boss.max)');assert.equal(run('fightCue'),null);
 assert.equal(run('boss.dying'),run('CLAUDE_OUTRO_SECONDS'));
});
test('original FIGHT voice is gated by the unlocked FX context, once per encounter, ducks and restores the same music element',()=>{
 setup();
 run("let voiceStarts=0,voiceStops=0;settings.sound=settings.music=settings.fx=true;ac={state:'running',destination:{},resume(){return Promise.resolve()},suspend(){return Promise.resolve()},createGain(){return {gain:{value:0},connect(){return this}}},createBufferSource(){return {connect(){return {connect(){}}},start(){voiceStarts++},stop(){voiceStops++}}}};fightVoiceBuffer={duration:.836}");
 try{
   run("beginIntro('pepe');musicPlayer.currentTime=6;finishIntro()");
   assert.equal(run('voiceStarts'),1);assert.equal(run('musicPlayer.volume'),.65*.40);assert.equal(run('musicPlayer.currentTime'),6);
   run('finishIntro();playFightVoice(fightCue);for(let i=0;i<10;i++)update(.05)');
   assert.equal(run('voiceStarts'),1);
   run('fightVoiceSource.onended()');assert.equal(run('musicPlayer.volume'),.65);assert.equal(run('fightVoiceSource'),null);
   run('finishFightCue();spawnBoss();finishIntro()');
   assert.equal(run('voiceStarts'),2);assert.equal(run('musicPlayer.volume'),.72*.40);
   run('settings.fx=false;save()');assert.equal(run('voiceStops'),1);assert.equal(run('musicPlayer.volume'),.72);
   run("finishFightCue();beginIntro('pepe');finishIntro()");
   assert.equal(run('voiceStarts'),2);
   run("finishFightCue();settings.fx=true;settings.sound=false;beginIntro('pepe');finishIntro()");
   assert.equal(run('voiceStarts'),2);
   run('finishFightCue();settings.sound=true;settings.music=false;spawnBoss();finishIntro()');
   assert.equal(run('voiceStarts'),3);assert.equal(run('musicPlayer.paused'),true);
   run('finishFightCue();spawnBoss(false);hitBoss(boss.max)');
   assert.equal(run('voiceStarts'),3);assert.equal(run('fightVoiceSource'),null);
 }finally{run('stopFightVoice();fightVoiceBuffer=null;ac=undefined;settings.sound=settings.music=settings.fx=false;reset()');}
});
 test('vehicle fallback can render before any images arrive',()=>{
  run("for(const image of Object.values(carPictures)){image.naturalWidth=0;image.naturalHeight=0} parkedSedan.naturalWidth=0;parkedSedan.naturalHeight=0;for(const c of parkingPlaces)drawVehicleModel(c)");
 });
test('enemy attack windup renders with valid canvas ellipse signature',()=>{
 setup();run("for(const e of es){e.wind=0.5;drawEnemy(e)}");
});
test('startup waits for every required visual and cannot start combat prematurely',()=>{
 run("for(const entry of visualAssets.values()){entry.image.naturalWidth=100;entry.image.naturalHeight=100;entry.image.complete=true;entry.failed=false;} visualAssetsReady=false;loadingFingerprint='';const slowEntry=visualAssets.values().next().value;slowEntry.image.complete=false;slowEntry.image.naturalWidth=0;slowEntry.image.naturalHeight=0;advanceAssetGate()");
 assert.equal(run('visualAssets.size'),96);
 assert.equal(run('visualAssetStatus().ready'),95);
 assert.equal(run('mode'),'loading');
 const before=run('t');
 run("start();select();press('right');loop(5000);menu('play')");
 assert.equal(run('mode'),'loading');assert.equal(run('t'),before);assert.equal(run('keys.right'),undefined);
 run("slowEntry.image.complete=true;slowEntry.image.naturalWidth=100;slowEntry.image.naturalHeight=100;advanceAssetGate()");
 assert.equal(run('visualAssetsReady'),true);assert.equal(run('mode'),'menu');assert.equal(run('musicPlayer.preload'),'auto');
 run("menu('play')");assert.equal(run('mode'),'play');
});
test('failed image reloads individually without discarding successful assets',()=>{
 run("visualAssetsReady=false;const brokenEntry=Array.from(visualAssets.values())[1];brokenEntry.image.complete=true;brokenEntry.image.naturalWidth=0;brokenEntry.image.naturalHeight=0;brokenEntry.failed=true;advanceAssetGate()");
 assert.equal(run('visualAssetStatus().failed'),1);assert.equal(run('mode'),'loading');
 const before=run('slowEntry.image.src');run('retryVisualAssets()');
 assert.equal(run('brokenEntry.attempt'),1);assert.ok(run("brokenEntry.image.src.includes('assetRetry=')"));assert.equal(run('slowEntry.image.src'),before);
 run("brokenEntry.image.complete=true;brokenEntry.image.naturalWidth=100;brokenEntry.image.naturalHeight=100;brokenEntry.image.onload();advanceAssetGate()");
 assert.equal(run('visualAssetsReady'),true);assert.equal(run('mode'),'menu');
});


test('all eleven ordinary Claude rays are separately layered, pulse independently and honor reduced motion',()=>{
 setup();run('settings.claudeSkin=5;spawnBoss(false);claude(boss)');
 assert.equal(run('approvedLayers.rays.length'),11);
 assert.equal(run('new Set(approvedLayers.rays.map(r=>r.layer)).size'),11);
 assert.ok(run('approvedRays.every((_,i)=>approvedRayPose(i,.33).length!==approvedRayPose(i,1.14).length)'));
 assert.ok(run('approvedRays.every((_,i)=>approvedRayPose(i,4,true).length===1&&approvedRayPose(i,4,true).sway===0)'));
 assert.ok(run('approvedRays.every((_,i)=>approvedRayPose(i,2).length>.86&&approvedRayPose(i,2).length<1.14)'));
});
test('physical impact and paper sounds produce different cached samples and respect mute',()=>{
 setup();run(`let fxStarts=0;settings.sound=settings.fx=true;
 ac={state:'running',sampleRate:8000,destination:{},createBuffer(c,n,s){const data=new Float32Array(n);return {getChannelData(){return data}}},createBufferSource(){return {connect(){return {connect(){}}},start(){fxStarts++}}},createGain(){return {gain:{value:0},connect(){return this}}}};
 physicalFX('punch');physicalFX('heavy');physicalFX('paper');physicalFX('swing');physicalFX('block')`);
 assert.equal(run('fxStarts'),5);
 assert.equal(run('Object.keys(fxSamples).length'),5);
 assert.ok(run('fxSamples.punch[0].getChannelData(0).some(x=>Math.abs(x)>.1)'));
 assert.ok(run('fxSamples.paper[0].getChannelData(0).length>fxSamples.punch[0].getChannelData(0).length'));
 run('settings.fx=false;physicalFX("punch")'); assert.equal(run('fxStarts'),5);
 run('ac=undefined;settings.sound=false');
});

test('Pepe is tougher, dodges after successive hits, and throws telegraphed counterfeit coins at range',()=>{
 setup();run('let pe17=es.find(e=>e.type===6);p.x=pe17.x-60;p.y=pe17.y;hitEnemy(pe17,24,1);hitEnemy(pe17,24,1)');
 assert.equal(run('pe17.max'),340);assert.equal(run('pe17.hp'),292);assert.ok(run('pe17.evade>0&&pe17.retreat>0'));
 run('hitEnemy(pe17,17,1)');assert.equal(run('pe17.hp'),292);
 const x=run('pe17.x');run('for(let i=0;i<20;i++)updateEnemy(pe17,.05)');assert.ok(run('pe17.x')>x+20);
 run('p.x=pe17.x-250;p.y=pe17.y;pe17.cd=0;pe17.wind=pe17.recover=pe17.retreat=pe17.hit=pe17.evade=0;updateEnemy(pe17,.05)');
 assert.equal(run('pe17.windKind'),'coin');assert.ok(run('pe17.wind>.4'));assert.equal(run('enemyBolts.length'),0);
 run('for(let i=0;i<16;i++)updateEnemy(pe17,.05)');assert.ok(run('enemyBolts.some(s=>s.type===6)'));
 run('p.hurt=0;p.z=0;for(let i=0;i<40;i++)updateEnemyBolts(.05)');assert.equal(run('p.hp'),89);
});
test('Pepe rage shortens both windups; projectile can be jumped',()=>{
 setup();run('let pr17=es.find(e=>e.type===6);pr17.hp=150;p.x=pr17.x-250;p.y=pr17.y;pr17.cd=0;updateEnemy(pr17,.05)');assert.equal(run('pr17.windKind'),'coin');assert.ok(run('pr17.wind<.5'));
 run('p.x=pr17.x-100;pr17.wind=0;pr17.cd=0;updateEnemy(pr17,.05)');assert.equal(run('pr17.windKind'),'melee');assert.ok(run('pr17.wind<.5'));
 run('p.z=55;enemyBolts=[{type:6,dir:1,x:p.x-12,y:p.y,life:1}];updateEnemyBolts(.1)');assert.equal(run('p.hp'),100);
});
test('defeated Pepe transforms before opening bridge, stays as harmless plush, removes outgoing attacks and scores once',()=>{
 setup();run('let pet17=es.find(e=>e.type===6);smokeClouds=[{life:1}];enemyBolts=[{type:6,life:1}];hitEnemy(pet17,pet17.max,1,true)');
 assert.equal(run('pet17.death'),2.7);assert.equal(run('pepeBlocking()'),true);assert.equal(run('score'),450);assert.equal(run('smokeClouds.length+enemyBolts.length'),0);
 run('hitEnemy(pet17,100,1);for(let i=0;i<54;i++)updateEnemy(pet17,.05)');assert.equal(run('score'),450);
 run('updateEnemy(pet17,.05)');assert.equal(run('pet17.plush'),true);assert.equal(run('pepeBlocking()'),false);
 assert.ok(run("pepePlushImg.src.endsWith('pepe-plush-r17.webp')"));run('drawEnemy(pet17)');
});
test('Claude intro uses the same animated rays with dialogue time and taunts periodically without blocking play',()=>{
 setup();run('settings.claudeSkin=5;spawnBoss();intro.elapsed=1.1');
 const old=ctx.drawImage,calls=[];ctx.drawImage=(...a)=>calls.push(a[0]);
 try{run('comicPortrait(false,"claude",503,65,402,207,true,1.1,true)');assert.ok(calls.includes(run('approvedLayers.rays[0].layer')));assert.ok(calls.includes(run('approvedLayers.arms[0]')));}
 finally{ctx.drawImage=old}
 run('finishIntro();finishFightCue();boss.chatNext=0;boss.st="idle";bossAI(.01)');
 assert.ok(run('boss.chatLeft>2'));assert.equal(run('mode'),'play');assert.equal(run('intro'),null);assert.equal(run('fightCue'),null);
 const textOld=ctx.fillText,lines=[];ctx.fillText=(s)=>lines.push(s);
 try{run('drawClaudeTaunt(boss)');assert.deepEqual(lines,['404','Vault not found!']);}finally{ctx.fillText=textOld}
});
test('all eight repaired idle frames are used, including the walking transition',()=>{
 assert.ok(run("FRAMES.idle.every(p=>p.endsWith('-r17.png'))"));
 assert.ok(run("FRAMES.walk.some(p=>p.endsWith('idle-08-r17.png'))"));
});


test('Claude eyes follow Pavel on both sides independently of locked strike direction and adjust vertically on jump',()=>{
 setup();run('settings.claudeSkin=5;spawnBoss(false);boss.dir=-1;boss.st="strike";p.x=boss.x-200;p.z=0');
 const left=JSON.parse(run('JSON.stringify(approvedGaze(boss))'));
 run('p.x=boss.x+200');const right=JSON.parse(run('JSON.stringify(approvedGaze(boss))'));
 assert.equal(run('boss.dir'),-1);assert.ok(right[0].x>left[0].x+12&&right[1].x>left[1].x+30);
 run('p.z=90');const jumping=JSON.parse(run('JSON.stringify(approvedGaze(boss))'));
 assert.ok(jumping.every((e,i)=>e.y<right[i].y));
 const eyeCalls=[],old=ctx.ellipse;ctx.ellipse=(...args)=>eyeCalls.push(args);
 try{run('drawApprovedGaze(boss,306,204,-204)');assert.equal(eyeCalls.length,4);}
 finally{ctx.ellipse=old;}
});


test('all identified battle/walk/guard sprites use cleaned R18 files',()=>{
 const all=run('Object.values(FRAMES).flat()');
 for(const name of ['fall-03','hurt-01','hurt-02','hurt-03','jump-03','kick-03','kick-04','kick-05','punch-01','punch-02','punch-03','punch-04','punch-05','run-06','special-01','special-02','special-04','special-05','walk-01','walk-02','walk-03','walk-04','walk-06','walk-07']){
   assert.ok(all.some(p=>p.endsWith('/'+name+'-r18.png')));assert.ok(!all.some(p=>p.endsWith('/'+name+'.png')));
 }
 assert.ok(run("hero.hammer[0].src.endsWith('run-06-r18.png')"));
});


test('Gram pickup charges combo without spending the total score; both moves alternate and energy unchanged',()=>{
 setup();run('pickups=[{x:p.x,y:p.y,kind:"gram",age:1},{x:p.x,y:p.y,kind:"gram",age:1}];updatePickups(.01)');
 assert.equal(run('grams'),20);assert.equal(run('comboCharge'),20);assert.equal(run('startCombo()'),true);
 assert.equal(run('comboCharge'),0);assert.equal(run('grams'),20);assert.equal(run('p.combo.variant'),0);assert.equal(run('energy'),100);assert.equal(run('startCombo()'),false);
 run('for(let i=0;i<32;i++)updateCombo(.05);comboCharge=20;p.cd=0;p.hurt=0');
 assert.equal(run('startCombo()'),true);assert.equal(run('p.combo.variant'),1);assert.equal(run('comboNext'),0);assert.equal(run('comboCharge'),0);
 run('reset()');assert.equal(run('comboCharge'),0);assert.equal(run('comboNext'),0);
});
test('three real combo hits strike at separate times and uppercut lifts enemies',()=>{
 setup();run('es=[];props=[];let ce19={x:170,y:p.y,type:0,hp:145,max:145,section:0,dir:-1,cd:5,wind:0,hit:0,death:0,knock:0};es.push(ce19);comboNext=1;comboCharge=20;startCombo()');
 run('for(let i=0;i<3;i++)updateCombo(.05)');assert.equal(run('ce19.hp'),145);
 run('updateCombo(.10)');assert.equal(run('ce19.hp'),124);
 run('for(let i=0;i<7;i++)updateCombo(.05)');assert.equal(run('ce19.hp'),101);
 run('for(let i=0;i<8;i++)updateCombo(.05)');assert.equal(run('ce19.hp'),57);assert.equal(run('p.combo.hits'),3);assert.ok(run('ce19.launchTime>0'));
 run('updateEnemy(ce19,.15)');assert.ok(run('ce19.launchY>0'));assert.equal(run('comboBanner.name'),'GRAM RISE');
});
test('combo cannot activate without charge or during another attack/intro/guard',()=>{
 setup();assert.equal(run('startCombo()'),false);
 run('comboCharge=20;attack("a")');assert.equal(run('startCombo()'),false);assert.equal(run('comboCharge'),20);
 run('p.atk=null;p.cd=0;p.guard=true');assert.equal(run('startCombo()'),false);
 run('p.guard=false;beginIntro("pepe")');assert.equal(run('startCombo()'),false);run('reset()');
});
test('dedicated training map contains scattered blue Gram and patrolling enemies; normal game reset restores campaign',()=>{
 setup();run('setupComboTraining()');
 assert.ok(run('training'));assert.equal(run('pickups.length'),12);assert.equal(run('es.length'),7);assert.ok(run("pickups.every(x=>x.kind==='gram')"));
 const before=run('es[0].x');run('for(let i=0;i<20;i++)updateEnemy(es[0],.05)');assert.notEqual(run('es[0].x'),before);
 assert.equal(run('grams'),0);run('p.x=pickups[0].x;p.y=pickups[0].y;updatePickups(.01)');assert.equal(run('comboCharge'),10);
 run('reset()');assert.equal(run('training'),false);assert.ok(run('es.some(e=>e.type===6)'));
});
test('idle movements cycle plane, phone, coin and are cancelled immediately by input or attack; cosmetic coins never credit Gram',()=>{
 setup();run('p.idleClock=0;es=[];props=[];for(let i=0;i<95;i++)update(.05)');
 assert.equal(run('idleMotionPose(p.idleClock).kind'),'plane');
 run('p.idleClock=12');assert.equal(run('idleMotionPose(p.idleClock).kind'),'phone');
 run('p.idleClock=19');assert.equal(run('idleMotionPose(p.idleClock).kind'),'coin');
 run('drawHero()');assert.equal(run('grams'),0);assert.equal(run('shots.length'),0);
 run('keys.right=true;update(.05)');assert.equal(run('p.idleClock'),0);
 run('keys.right=false;p.idleClock=6;attack("a");update(.05)');assert.equal(run('p.idleClock'),0);
 run('reset()');
});
test('idle and uppercut atlases contain all approved separate poses; Gram colors cyan',()=>{
 assert.equal(run('uppercutFrames.length'),3);assert.equal(run('Object.values(idleMotionFrames).flat().length'),9);
 assert.equal(run('rewardSpecs.gram.color'), '#38baf4');
 run('drawGramCoin(9,1);drawGramCoin(4,.2)');
});
test('R20 has a reversible, local render profile for every used Pavel frame',()=>{
 assert.equal(run('pavelBodyFrames.length'),53);
 assert.equal(run('pavelLeanLandmarks.length'),53);
 assert.ok(run('pavelBodyFrames.every(f=>pavelLeanProfiles.has(f))'));
 assert.equal(run('settings.athleticPavel'),true);
 run('settings.athleticPavel=false');
 assert.ok(run('pavelBodyFrames.every(f=>pavelRenderFrame(f)===f)'));
 run('settings.athleticPavel=true');
 assert.ok(run('leanDisplacement(0,205,[],[[60,91]]).every(v=>v===0)'));
 assert.ok(run('leanDisplacement(70,90,[[50,75,50,105,50,125]],[[60,91]]).every(Number.isFinite)'));
});
// Exercise the real attack/update path. Coordinates below are independently measured
// against punch-03-r18.png (96x127); the aircraft's -8px grip meets its fingers.
test('R21: Y releases from the visible hand on bridge and near/far street, facing either way, grounded or airborne',()=>{
 for(const arena of ['far','near','bridge'])for(const dir of [-1,1])for(const jumped of [false,true])for(const athletic of [false,true]){
   setup();if(arena==='bridge')run('spawnBoss(false)');
   const lane=arena==='bridge'?350:arena==='far'?232:370;
   run(`es=[];props=[];p.x=252;p.y=${lane};p.dir=${dir};settings.athleticPavel=${athletic};hero.punch[2].naturalWidth=96;hero.punch[2].naturalHeight=127;
      p.z=${jumped?75:0};p.vz=${jumped?220:0};attack("y");for(let i=0;i<3;i++)update(.05)`);
   assert.equal(run('shots.length'),0);run('update(.01)');assert.equal(run('shots.length'),1);
   const scale=arena==='bridge'?1.48:.80+(lane-232)/385;
   assert.ok(Math.abs(run('shots[0].x')-dir*8-(252+dir*(92-96*.39)*.88*scale))<.001);
   assert.ok(Math.abs(run('shots[0].y')-(lane-(run('p.z')+(127-32)*.88)*scale))<.001);
   const x=run('shots[0].x'), y=run('shots[0].y');
   run('update(.025)');assert.ok(Math.abs(run('shots[0].x')-x-dir*420*.025)<.001);assert.equal(run('shots[0].y'),y);
   assert.equal(run('shots[0].ground'),lane);
 }
 run('settings.athleticPavel=true');
});
test('R21: visual launch does not change close-range Claude damage or off-lane immunity',()=>{
 setup();run('spawnBoss(false);p.x=300;p.dir=1;boss.x=347;boss.y=p.y;boss.cd=10;attack("y");p.at=.155;update(.01)');
 assert.equal(run('boss.max-boss.hp'),12);assert.equal(run('shots.length'),0);
 setup();run('spawnBoss(false);p.x=300;p.dir=1;boss.x=347;boss.y=p.y-45;boss.cd=10;attack("y");p.at=.155;update(.01)');
 assert.equal(run('boss.max-boss.hp'),0);assert.equal(run('shots.length'),1);
});

test('R22 chapter 1 is isolated, all five bot kinds plus First Bug, no Gram or superattacks',()=>{
 run("setupChapterOne();menu('play');settings.sound=false;settings.music=false");
 assert.equal(run('chapterOne'),true);assert.equal(run('es.length'),12);
 assert.equal(run('new Set(es.map(e=>e.type)).size'),6);assert.equal(run('musicKey'),'first');
 assert.ok(run("props.every(x=>x.drop==='health')"));assert.equal(run('grams'),0);
 assert.equal(run('energy'),0);assert.equal(run("startCombo()"),false);
 run("attack('x');press('x');press('combo');update(.02)");assert.equal(run('p.atk'),null);assert.equal(run('keys.x'),undefined);
 run("setWeapon();attack('y');for(let i=0;i<6;i++)update(.04)");
 assert.equal(run('shots.length'),1);assert.equal(run('energy'),0);
 assert.equal(run("idleMotionPose(19).kind"),'plane');
 run("draw();reset();menu('play')");
 assert.equal(run('chapterOne'),false);assert.equal(run('es.filter(e=>e.type===6).length'),1);
 assert.equal(run('musicKey'),'street');
});
test('R22 chapter gates prevent passing enemies, open when cleared and end on bug defeat',()=>{
 run("setupChapterOne();menu('play');p.x=ch1RightLimit()-2;keys.right=true;for(let i=0;i<5;i++)update(.05)");
 assert.equal(run('p.x'),run('ch1RightLimit()'));assert.equal(run('ch1Wave'),0);
 for(let n=0;n<4;n++){
  run("es.filter(e=>e.section===ch1Wave).forEach(e=>{e.hp=0;e.death=e.hit=0});chapterWaveUpdate()");
  assert.equal(run('ch1Wave'),n+1);
 }
 assert.equal(run('es.find(e=>e.type===12).hp'),230);
 run("const bug01=es.find(e=>e.type===12);hitEnemy(bug01,230,1,true);bug01.death=bug01.hit=0;chapterWaveUpdate()");
 assert.equal(run('mode'),'win');assert.equal(run('ch1Complete'),true);assert.ok(run('score>=1000'));
});
test('R22 five enemy archetypes move, attack, damage, and use actual new assets',()=>{
 run("setupChapterOne();menu('play');p.x=500;p.y=300;const scout01=es[0];scout01.x=p.x-30;scout01.y=p.y;scout01.cd=0;updateEnemy(scout01,.05)");
 assert.ok(run('scout01.wind>0'));run("for(let i=0;i<10;i++)updateEnemy(scout01,.05)");
 assert.ok(run('p.hp<100'));
 run("ch1Wave=2;const virus01=es.find(e=>e.type===10);virus01.x=2100;virus01.y=300;p.x=1940;p.y=300;virus01.cd=0;updateEnemy(virus01,.05)");
 assert.equal(run('virus01.windKind'),'bolt');run("for(let i=0;i<15;i++)updateEnemy(virus01,.05)");
 assert.ok(run('enemyBolts.some(b=>b.type===10)'));run("es.forEach(e=>{e.wind=.1;drawEnemy(e)});drawChapterOne()");
 assert.equal(run('ch1Art.length'),6);
});
test('R22 chapter intro can be skipped, no gameplay time elapses before video',()=>{
 run("startChapterOne(true)");assert.equal(run('mode'),'chapterIntro');assert.equal(run('t'),0);
 run("start()");assert.equal(run('mode'),'play');assert.equal(run('t'),0);
});
console.log(results.length+' playability checks passed');
