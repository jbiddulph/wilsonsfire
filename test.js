import * as T from './vendor/three.module.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let frame
const dummy=new Proxy({style:{},body:{append(){}}},{get:(obj,k)=>obj[k]||(()=>dummy)})
const elements={}
dummy.querySelector=s=>elements[s]??={style:{},classList:{remove(){}}}
const renderer={domElement:{},shadowMap:{},setAnimationLoop:f=>frame=f,setSize(){},setPixelRatio(){},render(){}}
const src=readFileSync('game.js','utf8').split('\n').slice(1).join('\n').replace('new T.WebGLRenderer({antialias:!touchMode})','mock')
new Function('T','mock','document','assert','tick',`
let onblur,innerWidth=900,innerHeight=600,devicePixelRatio=1,onresize,onkeydown,onkeyup,onmousemove,onmousedown,onmouseup,oncontextmenu
${src}
tick()
function checkRoutes(){
 const queue=[[0,0]],seen=new Set(['0,0'])
 for(const [x,z] of queue){
  for(const [a,b] of [[x-1,z],[x+1,z],[x,z+1],[x,z-1]]){
   const key=[a,b].join(',')
   if(Math.abs(a)>19||b< -31||b>39||seen.has(key)||!valid(a,b))continue
   seen.add(key);queue.push([a,b])
  }
 }
 for(const pos of loot)assert(seen.has(pos.join(',')),locations[level])
 assert(people.every(p=>valid(p.pos.x,p.pos.z)))
}
checkRoutes()
assert.equal(people.length,91)
$('#start').onclick()
assert(run)
onkeydown({code:'Escape'})
assert(!run)
renderer.domElement.requestPointerLock=()=>{throw Error('blocked')}
$('#start').onclick()
assert(run)
hero.hp=72;hud();assert.equal($('#health').textContent,'72 / 100')
hero.hp=100
keys.KeyW=true;update(.05);assert(hero.pos.z<0)
keys.KeyW=false
const victim=person(0,-1,false)
const initialPoints=score();attack();assert(victim.hp<=0);assert.equal(score(),initialPoints+10)
hero.pos.set(-4,0,-8);update(.05);assert.equal(weapon,1)
hero.cool=0;tick();attack();assert.equal(ammo[1],11)
hero.pos.set(9,0,-20);update(.05);assert.equal(weapon,2)
tick()
for(const m of batches.values())assert(m.instanceMatrix.array.every(Number.isFinite))
const initial=yaw
onmousemove({movementX:1800,movementY:0,clientX:350})
assert(Math.abs(yaw-initial)>2*pi)
const touch=(id,action,x,y)=>({pointerId:id,pointerType:'touch',clientX:x,clientY:y,preventDefault(){},target:{dataset:{action},getBoundingClientRect:()=>({left:0,top:0,width:140,height:140})}})
document.onpointerdown(touch(1,'move',70,10))
document.onpointerdown(touch(2,'look',230,40))
document.onpointermove(touch(2,'look',350,40))
document.onpointerdown(touch(3,'fire',490,100))
assert(stickY<0&&touchFire&&fingers.size===3)
for(let pointerId of [1,2,3])document.onpointerup({pointerId})
assert(!touchFire&&!stickY)
drops.length=0;splatter(hero);assert.equal(drops.length,17);drawDrops(7);assert.equal(drops.length,0)
yaw=0;update(0)
const before=score()
hero.pos.set(0,0,0);hero.cool=0;weapon=0
for(const p of people.slice(1))p.hp=0
person(0,-1,true);attack();assert.equal(score(),before+100)
policeAt=time
update(0)
const patrol=people.at(-1)
assert(patrol.police&&valid(patrol.pos.x,patrol.pos.z))
assert(patrol.pos.distanceTo(hero.pos)>6)
const second=dispatch()
assert(second.police)
assert.equal(dispatch(),undefined)
second.hp=0
for(const w of [0,1,2]){
 const officer=w===0?patrol:dispatch()
 officer.pos.set(0,0,-1.5)
 weapon=w;hero.cool=reload=0
 camera.position.set(0,1.4,1);camera.lookAt(0,1.4,-1.5)
 const oldKills=kills,oldPoints=score()
 for(let hit=1;hit<=4;hit++){
  hero.cool=0;attack()
  assert.equal(officer.hp,4-hit)
  assert.equal(kills,oldKills+(hit===4?1:0));assert.equal(score(),oldPoints+(hit===4?100:0))
 }
}
console.log('Police scheduling, cap and four hits with each weapon passed')
const bird=gulls[0]
camera.position.set(0,1.7,0)
camera.lookAt(bird.pos)
weapon=1;hero.cool=0
walls.push({x:0,z:bird.pos.z/2,w:4,d:.2,h:20})
attack();assert.equal(bird.state,'fly')
walls.pop();hero.cool=0;attack()
assert.equal(bird.state,'fall')
const height=bird.pos.y
fly(.05);assert(bird.pos.y<height)
for(let frame=0;frame<100;frame++)fly(.03)
assert.equal(bird.state,'rest')
assert.equal(bird.v.length(),0)
for(let i=1;i<=9;i++){
 assert(gulls.length>=8)
 time=44.98;hero.hp=80;update(.04);tick()
 assert.equal(level,Math.min(i,8))
 assert(owned[2])
 if(i<9){
 checkRoutes()
 assert(people.every(p=>valid(p.pos.x,p.pos.z)))
 for(const [x,z] of loot)assert(valid(x,z),locations[level])
 assert(run);assert.equal(hero.hp,80)}
 for(const m of batches.values())assert(m.count<=m.instanceMatrix.count)
}
assert(end&&!run)
assert.equal(level,8)
const walker=person(19,39)
walker.angle=pi
steer(walker,.02,false)
walk(walker,-Math.sin(walker.angle)*.1,-Math.cos(walker.angle)*.1)
assert(walker.pos.x<19&&walker.pos.z<39)
run=true;end=false;time=3;hero.hp=100
people.length=1;velocity.setScalar(0)
hero.pos.set(0,0,0)
level=0;panic=0
for(const police of [false,true]){
 people.length=1;hero.hp=100;hurtGrace=0;next=policeAt=40
 const hunter=person(0,-5,true)
 hunter.police=police
 for(let frame=0;frame<100;frame++)update(.02)
 assert(hunter.alerted&&hunter.pos.length()<1.65&&hero.hp<100)
 const noIdlePoints=score()
 for(let frame=0;frame<1000&&!end;frame++)update(.02)
 assert(end&&!run&&hero.hp===0)
 assert.equal(score(),noIdlePoints)
 end=false;run=true;time=3
}
people.length=1;hero.hp=100;hurtGrace=0
const crowd=[person(0,-4),person(3,0),person(-4,0)]

for(const p of crowd){p.detour=1;p.angle=Math.atan2(p.pos.x,p.pos.z)}
for(let frame=0;frame<70;frame++){
 const previous=crowd.map(p=>p.pos.length())
 update(.02)
 crowd.forEach((p,i)=>assert(p.pos.length()>=Math.min(6,previous[i])-.00001))
}
assert(crowd.every(p=>p.pos.length()>=6))
people.length=1
const bystander=person(.6,-5)
camera.position.set(0,1.15,1);camera.lookAt(0,1.15,-5)
hero.cool=0;weapon=1;ammo[1]=12;attack()
assert(bystander.dodge>0)
update(.04);assert(bystander.pos.x>.6&&bystander.pos.z< -5)
people.length=1;level=8;panic=0
console.log('Police and enemy pursuit, civilian separation and near-miss dodge passed')
const patrols=[2,4,5,11].map(z=>person(0,-z,true))
patrols[0].police=true
chooseThreats()
assert.deepEqual(patrols.map(p=>p.alerted),[true,true,false,false])
patrols[0].pos.z=-9;chooseThreats();assert(patrols[0].alerted)
patrols[0].pos.z=-11;chooseThreats();assert(!patrols[0].alerted&&patrols[2].alerted)
walls.push({x:0,z:-2,w:4,d:.25,h:2})
chooseThreats();assert(!patrols.some(p=>p.alerted))
walls.pop()
people.length=1
const shooter=person(0,-6,true)
shooter.pos.z=-12;update(.02);assert(!shooter.sight&&!shooter.alerted)
shooter.pos.z=-6;update(.02);assert(shooter.sight)
shooter.pos.z=-11;update(.02);assert(!shooter.sight&&!shooter.alerted)
shooter.pos.z=-6
console.log('Patrol, pursuit cap, cover, disengagement and ranged cancellation passed')
update(.02);assert(shooter.sight)
hero.pos.x+=3;update(.95);assert.equal(hero.hp,100)
shooter.cool=0;update(.02);update(.95);assert.equal(hero.hp,85)
hero.hp=0
update(.02)
assert(end&&!run&&hero.hp===0)
const finalScore=score()
update(10)
assert.equal(score(),finalScore)
for(let kind=0;kind<cries.length;kind++)for(const voice of [.83,1,1.19]){
 const pcm=new Float32Array(Math.ceil(22050*cries[kind][0]))
 renderCry(pcm,22050,kind,voice)
 assert(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<=1))
 assert(pcm.some(v=>Math.abs(v)>.5))
}
person(6,6)
let starts=0
bus={}
ac={currentTime:1,createBuffer:(c,n)=>({getChannelData:()=>new Float32Array(n)}),
 createBufferSource:()=>({playbackRate:{},connect(){},start(){starts++}}),
 createGain:()=>({gain:{},connect(){}})}
reactToShot(people[1]);reactToShot(people[2]);assert.equal(starts,1)
ac.currentTime+=.3;reactToShot(people[1]);assert.equal(starts,1)
muted=true;reactToShot(people[2]);assert.equal(starts,1)
muted=false;reactToShot(people[2]);assert.equal(starts,2)
console.log('Voice buffers, overlap protection and mute passed')
console.log('Start, pause, HUD, combat, gull occlusion and landing, pickups and nine stages passed')
`)(T,renderer,dummy,assert,()=>frame(performance.now()))
