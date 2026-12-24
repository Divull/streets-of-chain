const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const nodes=new Map();
const ctx=new Proxy({}, {get(t,k){if(k==='createLinearGradient')return ()=>({addColorStop(){}});return t[k]??(()=>{})}});
function node(){return {style:{},children:[],textContent:'',naturalWidth:100,naturalHeight:100,getContext:()=>ctx,append(n){this.children.push(n)},addEventListener(){},setPointerCapture(){},getBoundingClientRect(){return {left:0,top:0,width:100,height:100}}}}
function get(id){if(!nodes.has(id))nodes.set(id,node());return nodes.get(id)}
class Audio {constructor(src){this.src=src;this.paused=true;this.currentTime=0}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
const box={document:{querySelector:get,querySelectorAll:()=>[],createElement:node},Image:class{naturalWidth=100;naturalHeight=100},Audio,localStorage:{getItem(){return null},setItem(){}},navigator:{getGamepads(){return box.fakePads||[]}},addEventListener(){},performance:{now:()=>1000},requestAnimationFrame(){},console,window:{},Math};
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
 setup();assert.equal(run('canMove(410,312,305,312)'),false);
 assert.equal(run('canMove(410,275,300,275)'),true);
 run('p.x=410;p.y=312;p.z=0;');assert.equal(run('canMove(410,318,410,312)'),true);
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
 setup();assert.equal(run('musicKey'),'street');run('p.x=es.find(e=>e.type===6).x-500;update(.01)');assert.equal(run('musicKey'),'pepe');run('spawnBoss()');assert.equal(run('musicKey'),'claude');
});
test('bridge requires Pepe but not optional street enemies; 2D arena, no old props',()=>{
 setup();run('p.x=N*L-80;p.y=305;update(.01)');assert.equal(run('duel'),false);
 run('es.find(e=>e.type===6).hp=0;update(.01)');assert.equal(run('duel'),true);assert.equal(run('cam'),0);
 assert.ok(run('es.some(e=>e.hp>0)'));run('keys.down=true;keys.right=true;for(let i=0;i<10;i++)update(.05)');
 assert.equal(run('p.y'),350);assert.ok(run('p.x>215'));assert.equal(run('cam'),0);
 assert.equal(run('canMove(410,312,300,312)'),true);
});
test('bridge attacks and existing tentacle state transitions',()=>{
 setup();run("spawnBoss();p.x=boss.x-100;p.dir=1;attack('b');for(let i=0;i<4;i++)update(.05)");
 assert.ok(run('boss.hp<boss.max'));
 run("p.atk=null;p.cd=0;p.hurt=0;p.z=0;p.x=boss.x-110;boss.cd=0;boss.st='idle';for(let i=0;i<20;i++)update(.05)");
 assert.ok(run('p.hp<100'));
});
test('physical controller standard mapping mirrors touch labels',()=>{
 setup();box.fakePads=[{id:'test',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]}];
 box.fakePads[0].buttons[4].pressed=true;run('pollPad()');assert.ok(run('keys.run'));assert.equal(run('p.vz'),0);
 box.fakePads[0].buttons[4].pressed=false;box.fakePads[0].buttons[5].pressed=true;run('pollPad()');assert.equal(run('keys.run'),false);assert.ok(run('p.vz>0'));box.fakePads=[];
});
console.log(results.length+' playability checks passed');
