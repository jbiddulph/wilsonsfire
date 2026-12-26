import * as T from './vendor/three.module.js'
const $=s=>document.querySelector(s), scene=new T.Scene(), camera=new T.PerspectiveCamera(60,1,.07,210)
const touchMode=typeof navigator!=='undefined'&&navigator.maxTouchPoints>0
if(touchMode)document.body.classList.add('touch')
const renderer=new T.WebGLRenderer({antialias:!touchMode})
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,touchMode?1:1.5))
onresize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize()
const V=T.Vector3,pi=Math.PI,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)]
scene.background=new T.Color(0xffe0bc)
scene.fog=new T.FogExp2(0xfadbc1,.017)
const sky=new T.Mesh(new T.SphereGeometry(170,40,32),new T.ShaderMaterial({
 side:T.BackSide,fog:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(vec3(1.,.86,.7),vec3(.28,.53,.72),smoothstep(0.,.55,h));float a=distance(d,normalize(vec3(.65,.32,-1.)));gl_FragColor=vec4(c+vec3(1.,.68,.35)*(.09/(a+.02)),1.);}`}))
scene.add(sky,new T.HemisphereLight(0xfffaff,0xb2a4a0,1.65))
const sun=new T.DirectionalLight(0xffd09c,2.25)
sun.position.set(32,40,-25);scene.add(sun)
renderer.shadowMap.enabled=true;sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-48,right:48,bottom:-48,top:48,far:140});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.setScalar(touchMode?1024:2048);sun.shadow.normalBias=.035
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,10),tube=new T.CylinderGeometry(.5,.5,1,12)
const temp=new T.Object3D(), batches=new Map()
let dynamic=false
function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,parent){
 const key=g.uuid+dynamic+(c==='gold'?'light':'')
 if(!batches.has(key)){
  const m=new T.InstancedMesh(g,c==='gold'?new T.MeshBasicMaterial():new T.MeshStandardMaterial(),dynamic?3500:5000)
  m.count=0;m.frustumCulled=false;m.castShadow=c!=='gold';m.receiveShadow=true;m.dynamic=dynamic
  batches.set(key,m);scene.add(m)
 }
 const m=batches.get(key)
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz);temp.updateMatrix()
 if(parent)temp.matrix.premultiply(parent)
 m.setMatrixAt(m.count,temp.matrix);m.setColorAt(m.count++,new T.Color(c==='gold'?0xffcb69:c))
}
const box=(...a)=>part(cube,...a),oval=(...a)=>part(ball,...a),pole=(...a)=>part(tube,...a)
function panel(x,y,z,w,h,draw,angle=0){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.round(1024*h/w)
 const ctx=cv.getContext('2d');draw(ctx,cv.width,cv.height)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true}))
 mesh.position.set(x,y,z);mesh.rotation.y=angle;scene.add(mesh);panels.push(mesh);return mesh
}
function sign(x,y,z,w,h,title,bg,a){
 panel(x,y,z,w,h,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';c.font='bold '+H*.62+'px Arial';c.fillText(title,W/2,H*.52,W*.92)},a)
}
const iron=0x214448,stone=0xe6d9bc,glass=0x354751
const walls=[]
function block(c,x,y,z,w,h,d){box(c,x,y,z,w,h,d);walls.push({x,z,w:w/2,d:d/2,h:y+h/2})}
const panels=[],locations=['Brighton Station','Churchill Square','Clock Tower','Beach & Pier','Royal Pavilion','The Lanes','West Pier & i360','Brighton Marina','Amex Stadium']
let level=0
function clock(x,y,z,size){
panel(x,y,z,size,size,(c,w)=>{
 c.translate(512,512);c.fillStyle='#fff3d6';c.beginPath();c.arc(0,0,480,0,7);c.fill();c.strokeStyle='#183834';c.lineWidth=52;c.stroke()
 for(let i=0;i<12;i++){c.rotate(pi/6);c.fillRect(-15,-420,30,70)}
 c.strokeStyle='#142533';c.beginPath();c.moveTo(-200,-110);c.lineTo(0,0);c.lineTo(270,-180);c.stroke()
})
}
function pavilion(){
 box(0x638344,0,-.1,0,120,.24,120)
 box(0xd4be96,0,.04,0,6,.04,98)
 for(let z of [-20,0,21])box(0xd4be96,0,.04,z,50,.05,4)
 const ivory=0xf2e4c8,roof=0x848d83
 box(ivory,0,4,-40,58,8,13)
 for(let x=-26;x<=26;x+=2){
  box(glass,x,3.5,-33.4,1.3,5,.3)
  oval(glass,x,6,-33.4,1.3,1.7,.3)
  pole(ivory,x+1,4,-33,.36,8,.36)
 }
 for(let x of [-20,-10,0,10,20]){
  const r=x===0?6:3.7
  pole(ivory,x,9,-38,r*1.6,3,r*1.6)
  oval(roof,x,10+r*.51,-38,r*2,r*1.5,r*2)
  for(let j=0;j<9;j++)pole(roof,x,10+r*(1+j*.09),-38,r*(1.4-j*.16),r*.12,r*(1.4-j*.16))
  pole(iron,x,11+r*1.72,-38,.12,3,.12)
  for(let s of [-1,1]){
   pole(ivory,x+s*4,6,-33,.85,12,.85)
   oval(roof,x+s*4,12,-33,1.45,2,1.45)
  }
 }
 for(let s of [-1,1])for(let z of [-27,-12,10,30]){
  const x=s*(z===10?10:14)
  block(0x436537,x,.52,z,6,1,3)
  pole(0x645047,x,2.5,z,.62,5,.62)
  for(let i=-1;i<=1;i++)oval(0x426b39,x+i*1.6,6-Math.abs(i),z,5,5,5)
  for(let i=0;i<22;i++)oval(pick([0xee8a97,0xffcb70,0xf9f0dc]),x+rand(-3,3),1.08,z+rand(-1,1),.32,.32,.32)
 }
}
function lanes(){
 box(0x978880,0,-.1,0,80,.25,100)
 for(let z=-32;z<=40;z+=.8)box(0x756963,0,.03,z,40,.012,.024)
 const shops=['SILVERSMITH','OLD BOOKS','THE ANCHOR','TEA ROOM','THE ARCADE','ANTIQUES']
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   const z=i*12-27,x=s*(i%2?10:12),h=8+i%3
   block(pick([0xad6751,stone,0xb49a86]),x,h/2,z,9,h,8)
   const front=x-s*4.5
   box(iron,front,1.9,z,.4,3.8,8)
   for(let j of [-2.6,0,2.6]){
    box(glass,front-s*.22,1.5,z+j,.15,2.5,2.25)
    box(stone,front,5.9,z+j,.3,2.5,1.6)
    box(glass,front-s*.18,5.9,z+j,.15,2.2,1.35)
    box(stone,front-s*.29,6,z+j,.1,.1,1.5)
   }
   sign(front-s*.24,3.35,z,7.9,.85,shops[s>0?i:5-i],'#263b39',-s*pi/2)
   for(let k=0;k<16;k++)box(k%2?stone:0x943632,front-s*.7,2.9,z-3.75+k*.5,1.4,.1,.5,0,0,-s*.21)
   box(0x614b46,x,h,z,9.5,.48,8.5)
  }
  box(0xa27865,s*23,5,0,6,10,90)
 }
 for(let z=-27;z<39;z+=12)for(let x=-7;x<=7;x++)oval('gold',x,5+x*x*.03,z,.14,.19,.14)
}
function waterfront(marina){
 box(0x206578,0,-.95,0,250,1,250)
 box(0xaa9d8a,0,-.4,6,42,.9,77)
 for(let i=0;i<480;i++)box(0x77abaa,rand(-70,70),-.43,rand(-85,-33),rand(.6,4),.03,.12)
 for(let x=-20;x<=20;x+=2)pole(iron,x,.64,-32,.15,1.25,.15)
 box(stone,0,1.18,-32,41,.09,.09)
 if(marina){
  for(let s of [-1,1])for(let z=-23;z<42;z+=16){
   block(0x435961,s*15,1.2,z,6,2.4,5)
   for(let i=-2;i<=2;i++)box(0x779199,s*15,1.2,z+i,6.1,2.4,.13)
  }
  for(let x of [-27,-15,0,15,27])for(let z of [-41,-58]){
   oval(stone,x,.1,z,6,3,12);box(glass,x,2,z,4,1.5,5)
   box(stone,x,2.8,z,4.3,.2,5.4)
   pole(stone,x,9,z,.17,18,.17)
   box(iron,x,10,z,7,.12,.12)
   box(0xca5538,x+1,17,z,2,.8,.12)
  }
  sign(0,5,-31,13,1.6,'BRIGHTON MARINA','#174262')
  for(let x of [-6,6])pole(stone,x,2.6,-31,.24,5.2,.24)
 }else{
  block(0x838587,-10,1,-18,6,2,6)
  pole(0x90959a,-10,60,-18,2,120,2)
  oval(glass,-10,14,-18,13,4,13)
  for(let y of [13,15])pole(stone,-10,y,-18,11.7,.28,11.7)
  for(let x=-16;x<=16;x+=4)for(let z of [-50,-59]){
   pole(0x493f37,x,3,z,.4,8,.4)
   box(0x493f37,x,8,z,.23,5,.23)
   box(0x493f37,x,8,z,.18,6,.18,0,0,.78)
  }
  for(let y of [6,10])box(0x493f37,0,y,-50,34,.32,.28)
  for(let s of [-1,1])for(let z of [6,20,34]){
   block(0x456465,s*13,1.3,z,5,2.6,5)
   box(stone,s*13,2.7,z,6,.28,6)
  }
 }
}
function stadium(){
 const white=0xf5faf4,blue=0x1854a2
 box(0x347638,0,-.15,4,49,.3,81)
 for(let j=0;j<16;j++)box(j%2?0x458e42:0x40833d,0,.01,-33.5+j*5,48,.02,5)
 const mark=(x,z,w,d)=>box(white,x,.034,z,w,.018,d)
 mark(0,4,38,.14)
 for(let k=0;k<72;k++){
  const a=2*pi*k/72
  box(white,6*Math.sin(a),.04,4+6*Math.cos(a),.55,.02,.14,0,a)
 }
 for(let s of [-1,1]){
  const z=4+34*s
  mark(s*19,4,.14,68);mark(0,z,38,.14)
  for(const [w,d] of [[23,11],[10,4]]){
   mark(0,z-s*d,w,.14)
   for(let side of [-1,1])mark(side*w/2,z-s*d/2,.14,d)
  }
  pole(white,0,.045,z-s*8,.28,.02,.28)
  for(let side of [-1,1])pole(white,side*3.65,1.25,z,.15,2.5,.15)
  box(white,0,2.5,z,7.5,.15,.15)
  for(let n=-18;n<=18;n++)box(white,n*.2,1.25,z+s*1.2,.014,2.5,.014)
  for(let n=0;n<=12;n++)box(white,0,n*.2,z+s*1.2,7.4,.014,.014)
  for(let j=-2;j<=2;j++){
   sign(j*9,1,4+s*38,8.95,1.8,['BRIGHTON','SUSSEX','ALBION','WILSONS FIRE','SEAGULLS'][j+2],j%2?'#1156bd':'#101c38',s>0?pi:0)
   for(const i of [-1,1])sign(s*22,.85,4+j*15+i*3.75,7.48,1.6,i>0?'NORTH LAINE':'MATCH DAY',i>0?'#164182':'#a73d28',-s*pi/2)
  }
  for(let j=0;j<14;j++){
   const y=1+j*.86
   box(j===7?white:blue,0,y,4+s*(40+j),49+j*2,.92,1.3)
   box(j===7?white:blue,s*(24+j),y,4,1.3,.92,80+j*2)
   for(let i=-15;i<=15;i++){
    const color=pick([blue,white,0x14254c,0x4278c2])
    oval(color,i*1.55,y+.8,4+s*(40+j),.58,.95,.57)
    oval(color,s*(24+j),y+.8,4+i*2.55,.6,.95,.6)
   }
  }
  box(0xcedae2,0,16,4+s*45,76,.6,16)
  box(0xbacddb,s*28,17,4,17,.6,108)
  for(let k=-6;k<=6;k++){
   box(white,s*28,16.4,4+k*6,18,.6,.28)
   box('gold',s*20,16,4+k*6,1,.4,4)
  }
 }
 box(0x101729,0,10,-35,18,7,.6)
 panel(0,10,-34.6,17.5,6.6,(ctx,w,h)=>{
  ctx.fillStyle='#09152b';ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#8cd6ff';ctx.font='bold 40px Arial';ctx.fillText('AMEX STADIUM     /     FULL TIME',46,60)
  for(const [i,name] of ['Brighton','Crystal Palace'].entries()){
   ctx.fillStyle=i?'#993643':'#1a56ac';ctx.fillRect(20,87+i*145,w-40,134)
   ctx.fillStyle='white';ctx.font='bold 84px Arial';ctx.fillText(name,48,182+i*145);ctx.fillText(i?'0':'6',900,182+i*145)
  }
 })
}
function details(){
 if(level===8)return
 const names=['STATION APPROACH','CHURCHILL SQUARE','WEST STREET','PALACE PIER','PAVILION GARDENS','THE LANES','WEST PIER','MARINA WALK']
 for(const side of [-1,1]){
  const x=side*(level===5?4.5:8),z=level===3?4:-10
  pole(iron,x,1.45,z,.095,2.9,.095)
  sign(x,2.68,z+.08,3.8,.52,names[level],'#153946')
  sign(x,2.04,z+.08,3.35,.48,level===7?'FALMER   →':names[level+1]+'   →','#255983')
 }
 if([3,6,7].includes(level)){
  for(let j=0;j<27;j++){
   const x=rand(-55,55),z=rand(-90,-55)
   box(0xc2dbe2,x,.04,z,rand(2,7),.07,.12)
  }
 }else if(level<3){
  for(let z=-16;z<=32;z+=12)for(let s of [-1,1]){
   box(iron,s*5.14,.024,z,.47,.04,.68)
   for(let n=-2;n<=2;n++)box(0x777e80,s*5.14,.049,z+n*.12,.43,.01,.04)
   pole(iron,s*6.6,.45,z,.17,.9,.17)
   pole(stone,s*6.6,.8,z,.18,.095,.18)
  }
 }
}
function buildLevel(){
 dynamic=false
 walls.length=0
 for(const mesh of panels.splice(0)){
  scene.remove(mesh);mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
 }
 for(const m of batches.values())if(!m.dynamic)m.count=0
 if(level<3){
box(0x55565a,0,-.15,0,120,.28,140)
for(let s of [-1,1]){
 box(0xaea89c,s*15,0,0,18,.12,100)
 for(let z=-37;z<43;z+=2){
 box(stone,s*6,.06,z,.25,.16,1.97)
 box(0xf5bd47,s*5.65,0,z,.09,.02,2)
 box(0xf5bd47,s*5.45,0,z,.09,.02,2)
 box(0x837f78,s*14,.06,z,16,.01,.025)
 }
 for(let z=-27;z<45;z+=9){
 const x=s*26,H=pick([12,15,18]),c=pick([0xaa6450,0xd5c4ac,0xd8d2c6,0xb58d78])
 block(c,x,H/2,z,12,H,8.98)
 for(let y=4;y<=H;y+=3){
 box(stone,s*19.95,y,z,.4,.22,9)
 if(y<H)for(let k=-3;k<=3;k+=3){
 box(stone,s*19.9,y+1.55,z+k,.25,2.35,1.78)
 box(pick([glass,glass,0x807467]),s*19.74,y+1.55,z+k,.1,2.1,1.55)
 box(stone,s*19.65,y+1.6,z+k,.13,.08,1.6)
 }}
 box(glass,s*19.9,1.6,z,.3,3,8)
 for(let k=-4;k<=4;k+=2)box(iron,s*19.65,1.5,z+k,.3,3,.16)
 sign(s*19.55,3.45,z,8.8,.92,pick(['THE LANES','COFFEE HOUSE','SUSSEX ARMS','FISH & CHIPS','NORTH LAINE','BAKERY']),pick(['#783331','#214446','#253047']),-s*pi/2)
 box(0x684637,x,H+1,z,1.5,2,1)
 }
 for(let z=-18;z<40;z+=11){
 pole(iron,s*7,2.6,z,.14,5.2,.14);pole(iron,s*7,.6,z,.33,1.2,.33)
 oval('gold',s*7,5.35,z,.55,.78,.55);pole(iron,s*7,5.77,z,.65,.12,.65)
 }
}
for(let z=-25;z<44;z+=5)box(stone,0,0,z,.15,.02,2.5)
for(let i=-5;i<=5;i++)box(stone,i,0,-6,.55,.02,3)
}
if(level===0){
block(0xdacbb2,0,6,-36,52,12,8)
box(0xbdb5a8,0,.02,-28,42,.14,9)
for(let i=-6;i<=6;i++){
 const x=i*4
 box(stone,x,6,-31.8,.55,12,.8)
 box(glass,x+2,3,-31.95,3.4,6,.25)
 for(let j=0;j<2;j++){
 box(glass,x+1+j*2,9,-31.9,1.45,3,.3)
 box(stone,x+1+j*2,9,-31.7,1.5,.12,.1)
 }}
for(let y of [6.6,11.7,12.2])box(stone,0,y,-31.7,52,.35,1.2)
for(let x of [-16,0,16]){
 panel(x,15.99,-31.6,16,8,(c,w,h)=>{
 c.translate(h,h);c.beginPath();c.arc(0,0,h,pi,2*pi);c.fillStyle='#405761';c.fill()
 c.strokeStyle='#183d3b';c.lineWidth=16;c.stroke()
 for(let i=0;i<19;i++){c.beginPath();c.moveTo(0,0);c.lineTo(-h,0);c.stroke();c.rotate(pi/18)}
 })
}
box(iron,0,5.8,-27.5,40,.32,10)
for(let x=-20;x<=20;x+=4){
 pole(iron,x,2.85,-23,.24,5.7,.24)
 for(let s of [-1,1])box(iron,x+s*.65,5,-23,.14,2,.16,0,0,s*-.8)
 box('gold',x,5.55,-26,.16,.09,5)
}
sign(0,5.85,-22.3,10,1.6,'Brighton','#142c4c')
clock(0,9.45,-30.95,4.6)
for(let [x,z] of [[4,-13],[-4,15],[4,26],[-4,-20],[4,32]]){
 block(0xeae7db,x,.61,z,1.95,.88,4.4)
 box(glass,x,1.23,z,1.8,.72,2.8);box(0xeae7db,x,1.62,z,1.85,.13,2.85)
 box('gold',x,1.79,z,.64,.22,.27)
 for(let s of [-1,1]){
 box(0x198681,x+s*.98,.8,z,.026,.3,4)
 box(0xc62e22,x+s*.7,.8,z+2.22,.44,.23,.05)
 for(let t of [-1,1])pole(0x202128,x+s*.93,.37,z+t*1.4,.72,.24,.72,0,0,pi/2)
 }}
}else if(level===1){
 box(0xb8ae9d,0,.07,0,39,.04,86)
 for(let k=-18;k<=18;k+=3)box(0x786d62,k,.095,0,.07,.01,84)
 block(glass,0,7,-35,48,14,6)
 for(let i=-22;i<=22;i+=2)box(0x9caeb4,i,7,-31.8,.14,14,.25)
 for(let y=0;y<=14;y+=3.5)box(stone,0,y,-31.6,46,.22,.4)
 sign(0,8,-31,22,2.4,'CHURCHILL SQUARE','#183542')
 box(0xf6eee0,0,4.8,-28,32,.4,8)
 for(let x of [-15,-8,8,15])pole(stone,x,2.4,-25,.55,4.8,.55)
 for(let x of [-12,12])for(let z of [-12,8,23]){
  block(0x895e49,x,.45,z,3,.9,3)
  pole(0x543827,x,2,z,.38,4,.38)
  oval(0x427449,x,4,z,4,4.5,4)
 }
}else if(level===2){
 block(0x9d6351,0,6,-15,3.6,12,3.6)
 for(let y of [1,2,9,12,15.7])box(stone,0,y,-15,4.6,.55,4.6)
 box(stone,0,14,-15,4,4,4)
 clock(0,14,-12.95,3.35)
 for(let x of [-1.7,1.7])for(let z of [-16.7,-13.3])pole(stone,x,6,z,.48,12,.48)
 for(let j=0;j<14;j++)box(iron,0,16+j*.23,-15,4-j*.26,.25,4-j*.26)
 pole(iron,0,20,-15,.12,3,.12);oval('gold',0,21,-15,.85,.85,.85)
 sign(0,6,-13,2.8,.7,'NORTH STREET','#263443')
 for(let x of [-10,10])block(0xb69279,x,6,-36,18,12,8)
}else if(level===3){
 box(0x267689,0,-.6,-44,200,1,140)
 box(0xc6a883,0,-.11,12,100,.3,60)
 box(0xa79d8f,0,.01,24,90,.12,35)
 for(let j=0;j<320;j++)box(0x90caca,rand(-48,48),-.08,rand(-65,-18),rand(.4,4),.06,.12)
 for(let i=0;i<65;i++)box(i%2?0x886444:0xa17c58,0,0,-9-i,10,.18,.98)
 for(let side of [-1,1]){
  for(let z=-9;z>-70;z-=3){
   pole(iron,side*5,.65,z,.13,1.4,.13);oval('gold',side*5,1.4,z,.22,.22,.22)
  }
  box(stone,side*5,1,-39,.12,.12,60)
  pole(stone,side*4.6,3,-12,.65,6,.65)
  for(let z of [12,23,34]){
   block(pick([0xa24e43,0x45949b,0x506388]),side*14,1.55,z,5,3.1,6)
   box(stone,side*14,3.2,z,5.5,.35,6.5)
  }
 }
 sign(0,5,-11.5,10,1.6,'BRIGHTON PALACE PIER','#124352')
 box(stone,0,3,-48,16,6,12)
 oval(iron,0,6,-48,12,7,10)
}else if(level===4)pavilion()
else if(level===5)lanes()
else if(level===8)stadium()
else waterfront(level===7)
details()
if(level<4)for(let x of [-17,17])for(let z of [-18,0,18,31]){
 if(level===3&&z<0)continue
 for(let k=0;k<5;k++){
  box(0x915735,x,.54,z+k*.13,2.4,.09,.11)
  box(0x88502f,x,.69+k*.12,z,2.4,.1,.09)
 }
 for(let side of [-1,1])box(iron,x+side*.88,.27,z+.29,.12,.54,.56)
 pole(iron,x+1.85,.5,z,.64,1,.64);pole(0xc4b795,x+1.85,1,z,.68,.09,.68)
}
for(const m of batches.values())if(!m.dynamic){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
$('header small').textContent=(level+1)+' / '+locations.length+'   '+locations[level].toUpperCase()
dynamic=true
}
buildLevel()

const keys={},people=[],base=new T.Object3D()
function person(x,z,enemy=false){
 const p={pos:new V(x,0,z),angle:rand(-pi,pi),enemy,step:0,turn:0,hp:enemy?100:45,fall:0,cool:0,
 coat:enemy?0x882b23:pick([0x343e45,0xa78656,0x446152,0x63546b,0x304668,0xa6a6a1,0x563837]),
 skin:pick([0xbd805c,0xe2ae89,0x784939,0xd89973]),hair:pick([0x241a16,0x463129,0x967856]),pants:pick([0x1a242f,0x444447,0x273851])}
 people.push(p);return p
}
const hero=person(0,0);hero.coat=0x23343b;hero.hp=100
let policeAt,policeAlertUntil
function dispatch(){
 policeAt=time+rand(7,18)
 if(people.filter(p=>p.police&&p.hp>0).length>=2)return
 const officer=person(0,0,true)
 Object.assign(officer,{police:true,hp:4,coat:0x142641,pants:0x101d30})
 place(officer)
 policeAlertUntil=time+3
 if(bus&&!muted){
  note('sine',540,930,.42,.13)
  note('sine',930,540,.42,.13,ac.currentTime+.4)
 }
 return officer
}
function populate(){
 policeAt=rand(1,23);policeAlertUntil=0
for(let i=0;i<78;i++)person(pick([-1,1])*rand(6.6,18),rand(-29,38))
for(let i=0;i<10;i++)person(rand(-6,6),rand(-22,-9))
person(-9,-16,true);person(12,12,true)
if(level>=3)person(3,22,true)
for(const p of people.slice(1))if(!valid(p.pos.x,p.pos.z))place(p)
}
populate()
function place(p){
 for(let i=0;i<40;i++){
  const x=rand(-18,18),z=rand(-29,37)
  if(valid(x,z)&&Math.hypot(x-hero.pos.x,z-hero.pos.z)>6){p.pos.set(x,0,z);return}
 }
 p.pos.set(0,0,hero.pos.z>0?-24:24)
}
function valid(x,z){
 return !(level===3&&z<-17&&Math.abs(x)>4.55)&&!walls.some(b=>Math.abs(x-b.x)<b.w+.36&&Math.abs(z-b.z)<b.d+.36)
}
const weapons=['Baseball bat','Pistol','Carbine'],capacity=[0,12,30],ammo=[...capacity],owned=[true,false,false],loot=[[0,0],[-4,-8],[9,-20]]
let weapon=0,yaw=0,pitch=-.14,time=0,next=12,run=false,end=false,fire=false,aim=false,reload=0,panic=0,kills=0,flash=0
const forward=new V(),right=new V(),move=new V(),ray=new T.Ray(),bounds=new T.Box3(),point=new V()
function clearDistance(origin,dir,max){
 ray.set(origin,dir)
 for(const b of walls){
 bounds.min.set(b.x-b.w,0,b.z-b.d);bounds.max.set(b.x+b.w,b.h,b.z+b.d)
 if(ray.intersectBox(bounds,point))max=Math.min(max,origin.distanceTo(point))
 }
 return max
}
const noticeRadius=7, disengageRadius=10, maxThreats=2
function chooseThreats(){
 const nearby=[]
 for(const p of people){
  if(!p.enemy)continue
  const wasActive=!!p.alerted
  p.alerted=false
  if(p.hp<=0)continue
  const delta=hero.pos.clone().sub(p.pos),d=delta.length()
  if(d>(wasActive?disengageRadius:noticeRadius))continue
  if(d>0&&clearDistance(p.pos.clone().setY(1.2),delta.normalize(),d)<d)continue
  nearby.push({p,d,wasActive})
 }
 // Preserve ongoing fights rather than switching attackers every frame.
 nearby.sort((a,b)=>Number(b.wasActive)-Number(a.wasActive)||a.d-b.d)
 for(const {p} of nearby.slice(0,maxThreats))p.alerted=true
}
// Civilians and inactive patrols give the player room.
const personalSpace=6
function steer(p,dt,flee){
 const v=p.pos,away=Math.atan2(hero.pos.x-v.x,hero.pos.z-v.z)
 p.detour=(p.detour||0)-dt
 if(flee){
  p.detour=0
  p.angle=p.dodge>0?p.escape:away
 }else if(p.detour<=0&&(p.turn-=dt)<=0){
  p.turn=rand(2,7);p.angle=rand(-pi,pi)
 }
 // Reject inward turns even when a wall blocks the preferred escape.
 const candidates=flee?[p.angle,away,away+.76,away-.76,away+pi/2,away-pi/2]:
  [0,1,-1,1.6,-1.6,2.4,-2.4,pi].map(turn=>p.angle+turn)
 for(const a of candidates){
  const x=v.x-Math.sin(a)*.85,z=v.z-Math.cos(a)*.85
  if(flee&&Math.cos(a-away)<-.0001)continue
  if(Math.abs(x)>19||z< -31||z>39||!valid(x,z))continue
  if(!flee&&a!==p.angle)p.detour=.7
  p.angle=a
  return true
 }
 return false
}
function dodgeShot(p,range){
 if(p.dodge>0)return
 const chest=p.pos.clone().setY(1.15)
 const along=chest.clone().sub(ray.origin).dot(ray.direction)
 if(along<=0||along>Math.min(range+1,24)||ray.distanceSqToPoint(chest)>4)return
 const angle=Math.atan2(hero.pos.x-p.pos.x,hero.pos.z-p.pos.z)
 const side=chest.sub(ray.origin).dot(right)
 p.escape=angle+(Math.abs(side)<.1?pick([-1,1]):-Math.sign(side))*1.15
 p.dodge=.48;p.sight=null;p.charge=p.windup=0
}
function walk(p,dx,dz){
 const v=p.pos,old=v.clone()
 v.x=T.MathUtils.clamp(v.x+dx,-19,19);v.z=T.MathUtils.clamp(v.z+dz,-31,39)
 if(level===3&&v.z<-17&&Math.abs(v.x)>4.55){
  if(old.z>=-17)v.z=-17
  else v.x=old.x
 }
 for(const b of walls)if(Math.abs(v.x-b.x)<b.w+.36&&Math.abs(v.z-b.z)<b.d+.36){
 if(Math.abs(old.x-b.x)>=b.w+.36)v.x=old.x
 else v.z=old.z

 }
 if(!valid(v.x,v.z))v.copy(old)
 if(v.distanceToSquared(old)<.000001){p.turn=0;p.detour=0}
 else p.step+=v.distanceTo(old)*3.8
}
function draw(p){
 const me=p===hero,a=p.angle,skin=p.skin,c=p.coat,swing=p.windup?Math.sin(p.windup*6):me&&!weapon&&p.cool>0?Math.sin(pi*p.cool/.55):0
 base.position.copy(p.pos);base.position.y=.09+.19*p.fall+.035*Math.abs(Math.sin(p.step))
 base.rotation.set(-p.fall*pi/2,a,0,'YXZ');base.updateMatrix()
 const shape=(g,color,x,y,z,w,h,d,r=0,t=0,l=0)=>part(g,color,x,y,z,w,h,d,r,t,l,base.matrix)
 shape(tube,c,0,1.12,0,.53,.64,.36)
 shape(ball,c,0,1.4,0,.64,.28,.4)
 shape(ball,skin,0,1.65,0,.33,.43,.36)
 shape(ball,p.hair,0,1.77,.025,.36,.25,.39)
 for(const side of [-1,1]){
  shape(ball,skin,side*.16,1.65,.01,.055,.095,.07)
  shape(ball,0x201c19,side*.06,1.69,-.161,.033,.023,.022)
  shape(cube,0x17191d,side*.14,1.22,.165,.055,.45,.046)
 }
 shape(cube,0x202126,0,.87,0,.49,.07,.33)
 shape(ball,skin,0,1.64,-.17,.07,.09,.075)
 if(p.police){
  shape(tube,c,0,1.88,0,.41,.16,.42)
  shape(tube,0xe4ebef,0,1.84,0,.416,.04,.426)
  shape(ball,c,0,1.81,-.15,.42,.045,.34)
  shape(cube,0xc9de30,0,1.2,0,.5,.48,.38)
  for(const side of [-1,1]){
   shape(cube,0xe2ebee,0,1.08,side*.2,.5,.065,.026)
   shape(cube,0x1349aa,0,1.31,side*.2,.33,.105,.026)
  }
  if(p.hp>0)for(let j=0;j<p.hp;j++)shape(ball,0x339bff,0,2.1+j*.125,0,.115,.115,.115)
 }
 if(me){shape(ball,c,0,1.45,.13,.53,.25,.37);shape(cube,0xa95630,0,1.15,.2,.36,.42,.16)}
 for(const s of [-1,1]){
 const stride=s*Math.sin(p.step)*.26
 shape(tube,p.pants,s*.135,.45,stride*.5,.21,.85,.23,stride*1.2)
 shape(cube,0x201e1d,s*.135,.07,stride-.05,.22,.14,.35)
 const ready=me&&(weapon||s===1)||p.enemy&&s===1
 const y=ready?(me&&weapon||p.ranged?1.38:1.04+swing*.36):.86,z=ready?-.49:-stride
 const x=s*.32-swing*.55
 shape(tube,c,(x+s*.3)/2,(1.4+y)/2,z/2,.19,Math.hypot(1.4-y,z,x-s*.3),.19,Math.atan2(-z,1.4-y),0,-swing*.8)
 shape(ball,skin,x,y,z,.16,.19,.17)
 if(ready&&s===1){
 if(me&&weapon||p.ranged){
 shape(cube,0x1a1b21,x,y+.06,z-.14,.12,.14,weapon===1?.39:.95)
 shape(cube,0x24252a,x,y-.055,z,.1,.24,.12)
 if(p.ranged?p.cool>2.39:p.cool>(weapon===1?.22:.06))shape(ball,'gold',x,y+.07,z-(weapon===1?.38:.67),.23,.22,.31)
 }else{
 const angle=1.23-swing*2.35
 shape(tube,0xb47b41,x+.46*Math.sin(angle),y+.46*Math.cos(angle),z-.18,.092,1.12,.092,-.36,0,-angle)
 }}}
 if(p.sight&&p.hp>0){
  for(let j=0;j<18;j++){
   const a=j*pi/9
   oval(0xff3828,p.sight.x+Math.cos(a)*1.35,.095,p.sight.z+Math.sin(a)*1.35,.19,.08,.19)
  }
 }
 if(p.alerted&&!p.police&&p.hp>0)shape(cube,0xff2400,0,2.1,0,.22,.22,.05,0,0,.785)
}
// Fly along banked circuits. Keep each bird's last flight velocity on impact.
const gulls=[],gullHit=new T.Sphere(new V(),.49)
let zoom=0,recoil=0,hurtGrace=0
const velocity=new V()
function flock(){
 gulls.length=0
 const coast=[3,6,7].includes(level)
 for(let i=0;i<(coast?16:8);i++){
  const g={pos:new V(),v:new V(),phase:i*2.4,rate:rand(.32,.54),
   rx:level===5?4:rand(8,14),rz:rand(5,10),z:i%3===0?11:-12,
   altitude:level===0?rand(7,11):rand(4,10),state:'fly',roll:0}
  gulls.push(g)
 }
 fly(0)
}
function fly(dt){
 for(const g of gulls){
  if(g.state==='rest')continue
  if(g.state==='fall'){
   g.v.y-=9.81*dt
   g.pos.addScaledVector(g.v,dt)
   g.roll+=dt*5
   let floor=.19
   for(const b of walls)if(Math.abs(g.pos.x-b.x)<b.w&&Math.abs(g.pos.z-b.z)<b.d)floor=Math.max(floor,b.h+.1)
   if(g.pos.y<=floor){g.pos.y=floor;g.state='rest';g.roll=pi/2;g.v.setScalar(0)}
   continue
  }
  const t=g.phase+time*g.rate
  g.pos.set(g.rx*Math.sin(t),g.altitude+.65*Math.sin(2*t),g.z+g.rz*Math.cos(t))
  g.v.set(g.rx*Math.cos(t),1.3*Math.cos(2*t),-g.rz*Math.sin(t)).multiplyScalar(g.rate)
  g.heading=Math.atan2(-g.v.x,-g.v.z)
  g.roll=.24*Math.sin(t)
 }
}
function drawGulls(){
 for(const g of gulls){
  base.position.copy(g.pos)
  base.rotation.set(0,g.heading,g.roll,'YXZ');base.updateMatrix()
  const piece=(color,x,y,z,w,h,d,angle=0)=>part(ball,color,x,y,z,w,h,d,0,0,angle,base.matrix)
  const white=0xfaf9f1
  piece(white,0,0,0,.26,.24,.65)
  piece(white,0,.08,-.29,.21,.21,.24)
  piece(0xf2aa30,0,.055,-.45,.067,.06,.18)
  piece(white,0,0,.32,.35,.06,.36)
  const flap=g.state==='fly'?.22+.46*Math.sin(time*10+g.phase)*Math.max(0,Math.sin(time*1.7+g.phase)):-1.24
  for(const side of [-1,1]){
   const x=side*Math.cos(flap),y=Math.sin(flap)
   piece(0xaebdcb,x*.31,y*.31,0,.65,.08,.35,side*flap)
   piece(0x313847,x*.71,y*.71,.08,.28,.058,.23,side*flap)
  }
 }
}
flock()

let points=0,lastAward=0,awardTime=0
function recordKill(target){
 kills++
 lastAward=target.enemy?100:10
 points+=lastAward
 awardTime=1
}
function attack(){
 if(end||hero.hp<=0)return
 if(hero.cool>0||reload)return
 if(weapon&&!ammo[weapon]){reload=1.25;return}
 fx(weapon);hero.cool=[.55,.26,.105][weapon];panic=6
 let target,nearest=2.4
 if(weapon){
 ammo[weapon]--;recoil=weapon===1?.035:.018
 const dir=camera.getWorldDirection(new V())
 nearest=clearDistance(camera.position,dir,90)
 for(const p of people)if(p!==hero&&p.hp>0){
 bounds.min.copy(p.pos).add(new V(-.36,0,-.36));bounds.max.copy(p.pos).add(new V(.36,1.97,.36))
 if(ray.intersectBox(bounds,point)&&point.distanceTo(camera.position)<nearest){target=p;nearest=point.distanceTo(camera.position)}
 }
 for(const g of gulls)if(g.state==='fly'){
  gullHit.center.copy(g.pos)
  if(ray.intersectSphere(gullHit,point)&&point.distanceTo(camera.position)<nearest){
   target=g;nearest=point.distanceTo(camera.position)
  }
 }
 for(const p of people)if(p!==hero&&p.hp>0)dodgeShot(p,nearest)
 }else for(const p of people)if(p!==hero&&p.hp>0){
 const diff=p.pos.clone().sub(hero.pos),d=diff.length()
 if(d<nearest&&diff.normalize().dot(forward)>.35&&clearDistance(hero.pos.clone().setY(.8),diff,d)>=d){nearest=d;target=p}
 }
 if(target){
 if(target.state==='fly'){
  recordKill(target);target.state='fall';target.v.multiplyScalar(.64);target.v.y=-.8
  fx('hit');return
 }
 fx("hit");if(weapon){splatter(target);reactToShot(target)}
  target.hp-=target.police?1:[110,65,48][weapon];if(target.hp<=0)recordKill(target)
 $('#cross').style.color='#ff5034';setTimeout(()=>$('#cross').style.color='',130)
 }
}
function update(dt){
 if(end)return
 yaw+=dt*edge*3.4+dt*2*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
 pitch=T.MathUtils.clamp(pitch+dt*((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0)),-.84,1.25)
 time+=dt;awardTime-=dt;fly(dt)
 zoom=T.MathUtils.damp(zoom,aim?1:0,16,dt)
 recoil=T.MathUtils.damp(recoil,0,15,dt)
 hurtGrace-=dt
 panic-=dt;flash-=dt
 if(time>=policeAt&&time<45)dispatch()
 if(time>next){place(person(0,0,true));next+=Math.max(5,10-level*.52-time/30)}
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw))
 hero.angle=yaw
 move.copy(forward).multiplyScalar(+!!keys.KeyW-!!keys.KeyS-stickY).addScaledVector(right,+!!keys.KeyD-!!keys.KeyA+stickX)
 const sprint=keys.ShiftLeft||Math.hypot(stickX,stickY)>.94
 move.clampLength(0,1).multiplyScalar(aim?2.7:sprint?7:4.4)
 velocity.lerp(move,1-Math.exp(-18*dt))
 walk(hero,velocity.x*dt,velocity.z*dt)
 chooseThreats()
 for(let i=1;i<=2;i++)if(!owned[i]&&Math.hypot(hero.pos.x-loot[i][0],hero.pos.z-loot[i][1])<1.7){fx("pickup");owned[i]=true;weapon=i;reload=0;hero.cool=0}
 if(reload>0&&(reload=Math.max(0,reload-dt))===0)ammo[weapon]=capacity[weapon]
 for(const p of people){
 p.cool=Math.max(0,p.cool-dt)
 if(p.hp<=0){p.fall=Math.min(1,p.fall+dt*3);continue}
 if(p===hero)continue
 const diff=hero.pos.clone().sub(p.pos),d=diff.length()
 p.dodge=Math.max(0,(p.dodge||0)-dt)
 p.ranged=level===8&&p.enemy&&!p.police
 if(!p.dodge&&p.alerted&&p.ranged&&d>3&&d<=noticeRadius){
  p.angle=Math.atan2(-diff.x,-diff.z)
  if(!p.cool){
   if(!p.sight)p.sight=hero.pos.clone()
   p.charge=(p.charge||0)+dt
   if(p.charge>.95){
    fx(1);p.cool=2.45
    if(p.sight.distanceTo(hero.pos)<1.35&&hurtGrace<=0){
     hero.hp-=15;flash=.28;hurtGrace=.55
    }
    p.charge=0;p.sight=null
   }
   continue
  }
 }else{p.charge=0;p.sight=null}
 if(p.alerted&&!p.dodge){
  p.angle=Math.atan2(-diff.x,-diff.z)
  if(d>=1.65){
   p.windup=0
   const step=Math.min(d-1.35,dt*(3.1+level*.1+(p.police?.25:0)))
   walk(p,diff.x*step/d,diff.z*step/d)
   continue
  }
 }
 const flee=p.dodge>0||d<personalSpace||panic>0&&d<15
 if(!p.dodge&&p.alerted&&d<1.65&&!p.cool&&hurtGrace<=0){
  p.windup=(p.windup||0)+dt
  if(p.windup>=.42){
   fx("hit");hero.hp-=12+Math.floor(level/3);p.cool=1.25;flash=.28;hurtGrace=.55;p.windup=0
  }
 }else p.windup=0
 if(p.alerted&&!p.dodge)continue
 if(!steer(p,dt,flee))continue
 const speed=dt*(p.dodge?5.8:flee?(panic>0?4:2.5):1.12)
 const old=p.pos.clone()
 walk(p,-Math.sin(p.angle)*speed,-Math.cos(p.angle)*speed)
 // Collision sliding must not undo the separation rule.
 if(p.pos.distanceTo(hero.pos)<Math.min(d,personalSpace))p.pos.copy(old)
 }
 if(hero.hp<=0||time>=45){
  if(hero.hp<=0||level===locations.length-1){
   hero.hp=Math.max(0,hero.hp);end=true;pause();return
  }
  drops.length=0;level++;time=0;next=10-level*.5;panic=reload=yaw=hero.cool=0;pitch=-.14
  hero.pos.set(0,0,level===8?4:0);people.length=1
  velocity.setScalar(0);hurtGrace=recoil=0;flock();buildLevel();loot[2]=level===3?[2,-20]:[9,-20];populate()
  if(level===8){owned[1]=true;ammo[1]=capacity[1];if(!weapon)weapon=1}
 }
}
function score(){return points}
function hud(){
 const hp=Math.max(0,hero.hp)
 $('#health').textContent=hp+' / 100'
 $('#score').textContent=String(score()).padStart(6,'0')
 $('meter').value=hp

}
function pause(){

 releaseControls();if(bus)bus.gain.value=0
 run=false
 if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.()
 fire=aim=false;for(const k in keys)keys[k]=false
 $('section').hidden=false;$('#hud').hidden=true
 scoresUI?.show()
 $('#start').textContent=end?'PLAY AGAIN':'RESUME'
 $('section small').textContent=locations[level].toUpperCase()+'  /  SCORE '+score()
 if(end)$('h1').style.fontSize='clamp(36px,6vw,85px)'
 if(end)$('h1').textContent=hero.hp<=0?'GAME OVER':'ESCAPED'
 if(end)$('#goal').textContent=(hero.hp<=0?'You fell after '+Math.floor(level*45+time)+' seconds.':'The floodlights go dark. Wilson makes it out of the Amex.')+' Kills — '+kills
}
let ac,bus,muted=false,beat=0,beatAt=0,noise
function soundStart(){
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   bus=ac.createGain();bus.connect(ac.destination)
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
   const data=noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  ac.resume().catch(()=>{});beatAt=ac.currentTime
  bus.gain.value=muted?0:.62
 }catch{}
}
function toggleSound(){
 muted=!muted
 if(bus)bus.gain.value=muted?0:.62
 $('#sound').textContent=muted?'MUTED':'SOUND'
}
function note(type,hz,end,duration,vol,t=ac.currentTime){
 const env=ac.createGain(),src=type==='noise'?ac.createBufferSource():ac.createOscillator()
 if(type==='noise'){
  src.buffer=noise
  const filter=ac.createBiquadFilter();filter.frequency.value=hz
  src.connect(filter);filter.connect(env)
 }else{
  src.type=type;src.frequency.setValueAtTime(hz,t);src.frequency.exponentialRampToValueAtTime(end,t+duration)
  src.connect(env)
 }
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol,t+.005)
 env.gain.exponentialRampToValueAtTime(.0001,t+duration)
 env.connect(bus);src.start(t);src.stop(t+duration+.01)
}
function music(){
 if(!bus||muted)return
 if(beatAt<ac.currentTime)beatAt=ac.currentTime
 while(beatAt<ac.currentTime+.1){
  const n=beat%16,root=[55,65.41,49,41.2][Math.floor(beat/16)%4]
  if([0,6,10].includes(n))note('sine',145,36,.26,.27,beatAt)
  if(n%8===4)note('noise',2400,1,.19,.09,beatAt)
  if(n%2===0)note('noise',9700,1,.045,.036,beatAt)
  if([0,3,6,8,11,14].includes(n))note('triangle',root,root,.32,.19,beatAt)
  if(n%4===2){const h=root*[4,6,8,6][(n-2)/4];note('sine',h,h,.52,.056,beatAt)}
  beatAt+=.125;beat++
 }
}
// Nonverbal reactions. A rough glottal pulse excites three vowel resonances.
const cries=[
 // duration, pitch contour, open and closing vowel frequencies
 [.27,[130,178,117,83],[540,1150,2390],[340,840,2120]],
 [.46,[164,274,205,115],[790,1310,2680],[470,1040,2400]],
 [.74,[238,420,354,192],[910,1560,3030],[680,1290,2750]],
 [.57,[185,312,230,132],[730,1710,2600],[390,1460,2280]]
]
function renderCry(data,rate,kind,voice){
 const [,pitchCurve,open,close]=cries[kind]
 const prev=[0,0,0],older=[0,0,0],radii=[100,145,205].map(b=>Math.exp(-pi*b/rate))
 let phase=0,peak=.001,jitter=1
 for(let i=0;i<data.length;i++){
  const u=i/data.length,t=i/rate,k=Math.min(2,Math.floor(u*3))
  const hz=T.MathUtils.lerp(pitchCurve[k],pitchCurve[k+1],u*3-k)
  phase+=hz*voice*jitter*(1+.035*Math.sin(39*t))/rate
  if(phase>=1){phase--;jitter=rand(.94,1.06)}
  const pulse=phase<.63?Math.sin(phase*2*pi/.63):0
  const source=pulse+rand(-1,1)*(.12+.3*u**4)
  let sample=0
  for(let j=0;j<3;j++){
   const f=T.MathUtils.lerp(open[j],close[j],u*u)*Math.sqrt(voice)
   const r=radii[j],v=(1-r)*source+2*r*Math.cos(2*pi*f/rate)*prev[j]-r*r*older[j]
   older[j]=prev[j];prev[j]=v
   sample+=v*(j===0?1:j===1?.88:.58)
  }
  data[i]=sample*Math.min(1,t/.021)*(1-u**1.6)*(.88+.12*Math.sin(87*t))
  peak=Math.max(peak,Math.abs(data[i]))
 }
 for(let i=0;i<data.length;i++)data[i]=Math.tanh(data[i]*1.65/peak)
}
let nextCry=0,lastCry=-1
const voiceBank=new Map()
function reactToShot(p){
 if(!bus||muted||ac.currentTime<nextCry||ac.currentTime<(p.quietUntil||0))return
 const now=ac.currentTime
 nextCry=now+.24;p.quietUntil=now+.85
 p.voice??=pick([.83,1,1.19])
 const kind=pick([0,0,1,2,3].filter(n=>n!==lastCry))
 lastCry=kind
 const key=kind+'-'+p.voice
 if(!voiceBank.has(key)){
  const rate=22050,buffer=ac.createBuffer(1,Math.ceil(rate*cries[kind][0]),rate)
  renderCry(buffer.getChannelData(0),rate,kind,p.voice)
  voiceBank.set(key,buffer)
 }
 const src=ac.createBufferSource(),gain=ac.createGain()
 src.buffer=voiceBank.get(key);src.playbackRate.value=rand(.94,1.06)
 gain.gain.value=.55/(1+hero.pos.distanceTo(p.pos)*.075)
 src.connect(gain);gain.connect(bus);src.start(now+.075)
}
function fx(kind){
 if(!bus||muted)return
 if(kind==='pickup'){note('sine',460,920,.26,.28);return}
 if(kind==='click'){note('noise',6500,1,.09,.32);note('noise',3300,1,.08,.3,ac.currentTime+.15);return}
 if(kind==='hit'){note('sine',130,32,.24,.48);note('noise',850,1,.16,.4);return}
 if(kind===0){note('noise',1300,1,.32,.36);return}
 note('noise',kind===1?5200:3200,1,.33,.85)
 note('triangle',kind===1?210:155,40,.24,.57)
}
const drops=[]
function splatter(p){
 for(let i=0;i<17;i++){
  drops.push({pos:p.pos.clone().setY(rand(1,1.65)),v:new V(rand(-2,2),rand(.5,3),rand(-2,2)).addScaledVector(forward,rand(1,4)),size:rand(.026,.085),life:rand(3,6)})
 }
 if(drops.length>240)drops.splice(0,drops.length-240)
}
function drawDrops(dt){
 for(let i=drops.length-1;i>=0;i--){
  const d=drops[i],p=d.pos
  if((d.life-=dt)<=0){drops.splice(i,1);continue}
  if(p.y>.12){d.v.y-=12*dt;p.addScaledVector(d.v,dt)}
  const floor=p.y<=.12,s=d.size*Math.min(1,d.life)
  oval(0x8c1018,p.x,Math.max(.12,p.y),p.z,floor?s*2:s,floor?.009:s*1.6,s)
 }
}
let locked=false,edge=0,stickX=0,stickY=0,touchFire=false,shot=false
const fingers=new Map()
function capture(){
 try{renderer.domElement.requestPointerLock?.()?.catch(()=>{})}catch{}
}
function fullscreen(){
 try{
  if(document.fullscreenElement)document.exitFullscreen?.()?.catch(()=>{})
  else document.documentElement.requestFullscreen?.()?.catch(()=>{})
 }catch{}
}
function look(dx,dy,speed){
 yaw-=dx*speed
 pitch=T.MathUtils.clamp(pitch-dy*speed,-.84,1.25)
}
$('#start').onclick=()=>{
 if(end)return location.reload()
 if(scoresUI&&!$('#alias').checkValidity())return $('#alias').reportValidity()
 scoresUI?.start()
 run=true;$('section').hidden=true;$('#hud').hidden=false
 hud();soundStart()
 if(!touchMode)capture()
 if(!document.fullscreenElement)fullscreen()
}
document.onpointerlockchange=()=>{
 const previous=locked
 locked=document.pointerLockElement===renderer.domElement
 edge=0
 if(previous&&!locked&&run)pause()
}
onblur=()=>{if(run)pause()}
function select(i){
 if(owned[i]&&hero.cool===0){weapon=i;reload=0;fx('click')}
}
function loadGun(){
 if(weapon&&!reload&&ammo[weapon]<capacity[weapon]){reload=1.25;fx('click')}
}
onkeydown=e=>{
 if(e.target?.tagName==="INPUT")return
 if(e.code==='Escape'&&run){pause();return}
 if(!e.repeat&&e.code==='KeyM')toggleSound()
 if(!e.repeat&&e.code==='KeyF')fullscreen()
 if(!run)return
 keys[e.code]=true
 select(Number(e.key)-1)
 if(e.code==='KeyR')loadGun()
}
onkeyup=e=>keys[e.code]=false
onmousemove=e=>{
 if(!run||touchMode)return
 look(e.movementX||0,e.movementY||0,aim?.0023:.0038)
 edge=locked?0:e.clientX<22?1:e.clientX>innerWidth-22?-1:0
}
onmousedown=e=>{
 if(!run||touchMode)return
 if(!locked)capture()
 if(e.button===0){fire=true;shot=true}
 if(e.button===2)aim=true
}
onmouseup=e=>{if(e.button===0)fire=false;if(e.button===2)aim=false}
oncontextmenu=e=>e.preventDefault()
function releaseControls(){
 fingers.clear();edge=stickX=stickY=0;touchFire=shot=false
 $('#nub').style.transform='';$('#aim').classList.remove('active')
}
function touchMove(e){
 const f=fingers.get(e.pointerId)
 if(!f)return
 const dx=e.clientX-f.x,dy=e.clientY-f.y
 if(f.type==='move'){
  const scale=1/Math.max(48,Math.hypot(dx,dy))
  stickX=dx*scale;stickY=dy*scale
  $('#nub').style.transform='translate('+stickX*48+'px,'+stickY*48+'px)'
 }else if(f.type==='look'){
  look(dx,dy,aim?.0035:.006)
  f.x=e.clientX;f.y=e.clientY
 }
}
document.onpointerdown=e=>{
 if(!run||e.pointerType==='mouse')return
 e.preventDefault()
 const type=e.target.dataset.action||'look'
 if(type==='pause')return pause()
 if(type==='sound')return toggleSound()
 if(type==='full')return fullscreen()
 if(type==='aim'){aim=!aim;e.target.classList.toggle('active',aim);return}
 if(type==='switch'){select(owned[(weapon+1)%3]?(weapon+1)%3:owned[2]&&weapon===0?2:0);return}
 if(type==='reload')return loadGun()
 const f={type,x:e.clientX,y:e.clientY}
 if(type==='move'){
  const r=e.target.getBoundingClientRect();f.x=r.left+r.width/2;f.y=r.top+r.height/2
 }
 if(type==='fire')touchFire=shot=true
 fingers.set(e.pointerId,f)
 e.target.setPointerCapture?.(e.pointerId)
 touchMove(e)
}
document.onpointermove=touchMove
document.onpointerup=document.onpointercancel=e=>{
 const f=fingers.get(e.pointerId)
 if(f?.type==='move'){stickX=stickY=0;$('#nub').style.transform=''}
 if(f?.type==='fire')touchFire=false
 fingers.delete(e.pointerId)
}
let last=performance.now()
renderer.setAnimationLoop(now=>{
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(run)update(dt)
 const focus=hero.pos.clone().setY(1.68)
 camera.rotation.set(pitch+recoil,yaw,0,'YXZ')
 const offset=new V(.78-.23*zoom,.28,4.5-2.6*zoom).applyQuaternion(camera.quaternion)
 const len=offset.length();offset.normalize()
 const groundLimit=offset.y<0?(focus.y-.32)/-offset.y:len
 camera.position.copy(focus).addScaledVector(offset,Math.max(.1,Math.min(groundLimit,clearDistance(focus,offset,len)-.12)))
 camera.fov=60-17*zoom;camera.updateProjectionMatrix()
 if(run){music();if(fire||shot||touchFire||keys.Space)attack();shot=false}
 for(const m of batches.values())if(m.dynamic)m.count=0
 for(const p of people)draw(p)
 drawGulls()
 drawDrops(run?dt:0)
 for(let i=1;i<=2;i++)if(!owned[i]){
 const [x,z]=loot[i]
 pole('gold',x,1.6,z,.045,3.2,.045);pole('gold',x,.12,z,1.25,.09,1.25)
 box(0x161d22,x,.85,z,i===1?.54:1.2,.18,.16,0,now*.002)
 box(0x161d22,x,.69,z,.14,.24,.14)
 }
 for(const m of batches.values())if(m.dynamic){m.instanceMatrix.needsUpdate=true;if(m.count)m.instanceColor.needsUpdate=true}
 let nearestThreat=10,angle=0
 for(const p of people)if(p.alerted&&p.hp>0){
  const distance=p.pos.distanceTo(hero.pos)
  if(distance<nearestThreat){
   nearestThreat=distance
   angle=Math.atan2(p.pos.x-hero.pos.x,hero.pos.z-p.pos.z)+yaw
  }
 }
 const alert=$('#threat')
 alert.hidden=nearestThreat>=10
 alert.style.transform='rotate('+angle+'rad) translateY(-64px)'
 alert.style.color=nearestThreat<2?'#ff3929':'#ffb45a'
 $('aside').innerText=Math.max(0,Math.ceil(45-time))+' s  /  SURVIVE\n'+kills+' KILLS'+(awardTime>0?'  +'+lastAward:'')+(level===8&&time<6?'\nDODGE RED RINGS':'')+(time<policeAlertUntil?'\nPOLICE ARRIVING':'')
 hud();$('footer span').textContent=weapons[weapon]+(weapon?'   '+ammo[weapon]+' / '+capacity[weapon]:'')
 $('footer small').textContent=reload?'RELOADING '+reload.toFixed(1)+'s':owned.map((v,i)=>v?(i+1)+' '+weapons[i]:'').join('  ')
 $('#hud').style.cssText='position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 120px rgba(220,30,10,'+Math.max(0,flash*3)+')'
 renderer.render(scene,camera)
})

function leaderboard(){
 const board=$('#board'),list=$('#ranks'),status=$('#status'),form=$('#entry')
 let rows=[],page=0,automatic=true,started=null,token='',submitted=false,version=0
 const pages=()=>Math.max(1,Math.ceil(rows.length/10))
 async function api(data){
  if(location.protocol==='file:')throw Error('Online scores require the hosted game.')
  const options=data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'}
  const r=await fetch('/api/scores',{...options,signal:AbortSignal.timeout?.(12000)})
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Online scores unavailable.')
  const result=await r.json()
  if(r.status===409&&data?.action==='submit')return {saved:true}
  if(!r.ok)throw Error(result.error)
  return result
 }
 function display(){
  page=Math.min(page,pages()-1)
  list.replaceChildren()
  rows.forEach((row,i)=>{
   const li=document.createElement('li')
   for(const text of [i+1,row.player_name,row.score.toLocaleString('en-GB')]){
    const cell=document.createElement('span');cell.textContent=text;li.append(cell)
   }
   list.append(li)
  })
  $('#range').textContent=rows.length?(page*10+1)+'–'+Math.min(rows.length,page*10+10)+' of '+rows.length:'No scores yet'
  $('#rotate').textContent=automatic?'Pause':'Auto'
  for(const id of ['#prev','#next','#rotate'])$(id).disabled=pages()===1
  list.style.transform='translateY(-'+(page*10)+'em)'
 }
 async function refresh(){
  const id=++version
  try{
   const data=await api()
   if(id!==version)return
   rows=data;display()
  }catch(e){if(id===version)status.textContent=e.message}
 }
 function turn(n,manual=true){
  if(manual)automatic=false
  page=(page+n+pages())%pages();display()
 }
 $('#prev').onclick=()=>turn(-1)
 $('#next').onclick=()=>turn(1)
 $('#rotate').onclick=()=>{automatic=!automatic;display()}
 let startY
 list.onpointerdown=e=>{startY=e.clientY;list.setPointerCapture(e.pointerId)}
 list.onpointerup=e=>{if(Math.abs(startY-e.clientY)>30)turn(Math.sign(startY-e.clientY))}
 setInterval(()=>{if(!run&&!document.hidden&&automatic&&pages()>1)turn(1,false)},5500)
 const alias=$('#alias')
 let saving=false,player='Guest',sessionError=''
 async function openSession(){
  for(let attempt=0;attempt<3;attempt++){
   try{return await api({action:'start'})}
   catch(e){
    sessionError=e.message
    if(location.protocol==='file:')break
    await new Promise(resolve=>setTimeout(resolve,750*(attempt+1)))
   }
  }
 }
 async function save(){
  if(saving||submitted)return
  saving=true
  automatic=false
  $('#save').hidden=true
  status.textContent='Saving score…'
  $('#start').disabled=true
  try{
   const session=await started
   if(!session)throw Error(sessionError||'Could not start an online run.')
   token=session.token
   await api({action:'submit',name:player,points:score(),token})
   submitted=true
   status.textContent='Saved '+score()+' points for '+player+'.'
   await refresh()
   const rank=rows.findIndex(r=>r.player_name===player&&r.score===score())
   if(rank>=0){page=Math.floor(rank/10);display()}
  }catch(e){
   status.textContent=e.message
   $('#save').hidden=!token
  }finally{saving=false;$('#start').disabled=false}
 }
 $('#save').onclick=save
 display();refresh()
 return {
  start(){
   if(!started){
    player=alias.value.trim()||'Guest'
    form.hidden=true
    started=openSession()
   }
  },
  show(){
   if(end)save()
   else refresh()
  }
 }
}
const scoresUI=typeof window==='undefined'?null:leaderboard()
