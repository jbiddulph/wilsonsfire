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
const victim=person(0,-1,true)
attack();assert(victim.hp<=0)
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
for(let i=1;i<=8;i++){
 assert(gulls.length>=8)
 time=44.98;hero.hp=80;update(.04);tick()
 assert.equal(level,Math.min(i,7))
 assert(owned[2])
 if(i<8){
 checkRoutes()
 assert(people.every(p=>valid(p.pos.x,p.pos.z)))
 for(const [x,z] of loot)assert(valid(x,z),locations[level])
 assert(run);assert.equal(hero.hp,100)}
 for(const m of batches.values())assert(m.count<=m.instanceMatrix.count)
}
assert(end&&!run)
console.log('Start, pause, HUD, combat, gull occlusion and landing, pickups and eight stages passed')
`)(T,renderer,dummy,assert,()=>frame(performance.now()))
