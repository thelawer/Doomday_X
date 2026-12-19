import {bankPath,classicTargets} from './heroes/classics.js'
import {handName} from './heroes/gambit.js'
import {technique} from './heroes/techniques.js'
import {contactPlan,pendingContact,crossedTargets} from './contact.js'
import {throwWeapon,recallWeapon,advanceWeapon,placeWeapon} from './weapon-flight.js'
import {mountVisitCounter} from './visits.js'
import {installInterfaceFonts} from './interface-fonts.js'
import {loadSettings,saveSettings} from './settings.js'
import {createUpgradeUI} from './upgrade-ui.js'
import {createTraining} from './training.js'
import {createSanctumEffects} from './sanctum-effects.js'
import {recordVisit,abandonInterruptedRuns,trackMetric,trackRun,trackContract,rewardInfo,equipReward,completeTutorial} from './profile.js'
import {palmFields,doomCircle,doomInscription,emeraldWard} from './nova.js'
import {spellColors,spellAccents} from './radiance.js'
import {createPostFX} from './postfx.js'
import {cyclorama,stance,plantFeet} from './stage.js'
import {fitCape,beginCapePass} from './tailor.js'
import {channelWind,transferWeight,perform,cadence,blendTraversal,runnerPose,reactToHit,chargePose} from './motion.js'
import {shieldModel,hammerModel} from './relics.js'
import {masonry,surface} from './masonry.js'
import {L,language,flip,zone,category,role,talent,attack,hint,skillText,helpEN} from './locale.js'
import {saveRun,newEntry,clock,journal} from './journal.js'
import {radiance} from './radiance.js'
import {footLane,orderedLanes,landingLane,isHole,isLightning,isProjectile,isEnemy,isLight,members,removeMember,gather,bodyHit,roadTargets,selectOne,pulseRule} from './lanes.js'
import {kits,profileIndex,profileFor,traits,worlds,icon,classes,typeColors,enemyStats,resist,hpBoss,dealt} from './arsenal.js'
import {extraEnemy,healthDrop,overchargeDrop,surgeArch,monsterBar,realms,spellFX} from './realms.js'
import {castBeat,poseTime} from './beats.js'
import {pressure} from './pressure.js'
import {createTempo,bossRhythm} from './tempo.js'
import {createCombatGuide} from './combat-guide.js'
import {champion, data, route, bossOrder, stones, strikePool, batchRigid} from './legends.js'
import {createSound} from './sound.mjs'
import {doom,fiend} from './actors.js'
import {createVoidFX,createVoidSpirits} from './sentry.js'
import {bumpAchievementStats,markUniqueStat,equippedTitleInfo,evaluateAchievements} from './achievements.js'
import {createRelicState,rollBlessings,renderDraftCards,renderRelicPills,applyBlessing,describeBuild} from './relics-draft.js'
import * as T from 'three'
const $=id=>document.getElementById(id), tau=Math.PI*2, clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
installInterfaceFonts()
const translateVisits=mountVisitCounter()
const settings=loadSettings(),training=createTraining(configureTraining)
const outsideEffects=createSanctumEffects(settings)
const hub=createUpgradeUI({
 beforeOpen(){if(mode==='play')pause();stopCombo();sound?.coast()},
 settingsChanged(){applySettings();return saveSettings(settings)},
 rewardChanged:syncTitleUI,startTraining,endTraining,
 opened:dialog=>outsideEffects.setSurface(dialog),closed:()=>outsideEffects.setSurface(null),
 build:()=>mode==='menu'?null:describeBuild(relics,player),
 inRun:()=>mode==='play'||mode==='pause'
},settings)
const combatGuide=createCombatGuide(settings)
let activeRunId='',lastDamageCause='',trackedMeters=0,trainingHero=10
abandonInterruptedRuns();recordVisit()
let seed=41
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
if(!document.createElement('canvas').getContext('webgl2')){
 $('copy').textContent='WebGL 2 is unavailable. Open this file in Chrome with hardware acceleration enabled.'
 $('start').hidden=true;$('help').hidden=true;$('tools').hidden=true
 throw Error('WebGL 2 unavailable')
}
const isCoarse=matchMedia('(pointer: coarse)').matches||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4
const R=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
const postFX=createPostFX(R)
document.body.prepend(R.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(64,1,.08,470),mirror=camera.clone()
// The world root stays at identity. Refresh visible branches once, then reuse
// their matrices for both the reflection and main passes.
scene.matrixWorldAutoUpdate=false
scene.fog=new T.FogExp2(0x164c3b,.0092)
let mode='menu',t=0,worldTime=0,elapsed=0,scroll=0,lane=0,x=0,health=3,score=0,grace=0,messageTime=0,best=0,quiet=false,reduced=settings.reduced
try{best=Math.max(+(localStorage.doomRecord||0),JSON.parse(localStorage['cf.chronicle.1']||'{}').high||0)}catch{}
const V=(x,y,z)=>new T.Vector3(x,y,z),_up=V(0,1,0)
function add(parent,item,x=0,y=0,z=0){parent.add(item);item.position.set(x,y,z);return item}
const group=(p,...pos)=>add(p,new T.Group(),...pos)
function mesh(p,geo,mat,...pos){return add(p,new T.Mesh(geo,mat),...pos)}
const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
const solid=(color)=>masonry(color,color===0x987348?1:0)
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),spire=new T.ConeGeometry(.72,1,8),pillar=new T.CylinderGeometry(.55,.55,1,8),gem=new T.OctahedronGeometry(.68)
const basalt=solid(0x172420),dark=solid(0x0b1414),slate=solid(0x35493f),brass=solid(0x987348),gold=flat(0xffbf63),green=flat(0x18d474),mint=flat(0x9effc8),jade=flat(0x0d7a4a),ink=flat(0x020906)
const hemi=add(scene,new T.HemisphereLight(0x9dffce,0x193137,1.2))
add(scene,new T.DirectionalLight(0xc2ffce,2.7),-12,30,-25)
add(scene,new T.DirectionalLight(0x69c5b3,.43),15,5,5)
const skyMat=flat(0xffffff,{map:new T.TextureLoader().load('data:image/jpeg;base64,SKYDATA'),fog:false,depthWrite:false})
skyMat.map.colorSpace=T.SRGBColorSpace
skyMat.map.wrapS=skyMat.map.wrapT=T.MirroredRepeatWrapping
skyMat.map.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy?.()||1)
const sky=mesh(scene,plane,skyMat,0,42,-310)
sky.renderOrder=-5
const glowTex=(()=>{
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
 ;[1,.64,.29,.145,.08,.045,.021,.009,0].forEach((v,i)=>grad.addColorStop(i/8,'rgba(255,255,255,'+v+')'))
 g.fillStyle=grad;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)
})()
function glow(p,color,w,h,opacity,...pos){
 const s=add(p,new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,blending:T.AdditiveBlending,opacity,depthWrite:false,fog:false})),...pos)
 s.scale.set(w,h,1);return s
}
// Closed strokes on the celestial dial and on the collectible seals.
const runes=['-4 -8 -4 8|-4 2 5 7|-4 -3 4 1','-5 -8 -5 8 5 4 5 -8','-4 -8 -4 8|-4 5 5 0 -4 -5','-4 -8 -4 8 5 3|-4 2 5 -3','-4 -8 -4 8 5 3 -4 -1 5 -8','5 7 -5 0 5 -7','-6 -7 6 7|-6 7 6 -7','-4 -8 -4 8 5 4 -4 -2','-5 -8 -5 8|-5 4 5 -4|5 8 5 -8','0 -8 0 8|-6 4 6 -4','0 -8 0 8','-1 8 5 3 -1 -2|1 -8 -5 -3 1 2']
function runePath(ctx,i,x,y,k){
 ctx.save();ctx.translate(x,y);ctx.scale(k,-k);ctx.beginPath()
 for(const path of runes[i%12].split('|')){let nums=path.split(' ').map(Number);ctx.moveTo(nums[0],nums[1]);for(let n=2;n<nums.length;n+=2)ctx.lineTo(nums[n],nums[n+1])}
 ctx.lineWidth=1.45;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.restore()
}
function canvasMap(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size
 paint(c.getContext('2d'),size);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
function dialMap(type,engraved=false){
 return canvasMap(1024,(c,w)=>{
 c.translate(512,512);c.strokeStyle='#ffffff';c.fillStyle='#ffffff';c.shadowColor='#ffffff';c.shadowBlur=engraved?2:6
 for(let r of type?[305,311,335,342]:[376,381,453,459,473]){
 c.lineWidth=engraved?3:r===453?3:1.4;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 for(let i=0;i<144;i++){c.save();c.rotate(i*tau/144)
 if(type){c.fillRect(-1,312,2,i%3?9:22);if(i%12===0){c.beginPath();c.moveTo(-10,305);c.lineTo(0,281);c.lineTo(10,305);c.closePath();c.fill()}}
 else{c.fillRect(-.8,460,1.6,i%3?7:14)
 if(i%6===0)runePath(c,i/6,0,-417,engraved?3.55:2.9)
 if(i%6===3){c.translate(0,417);c.rotate(.785);c.fillRect(-4,-4,8,8)}
 if(i%12===0){c.beginPath();c.moveTo(-9,473);c.lineTo(0,500);c.lineTo(9,473);c.closePath();c.stroke()}}
 c.restore()}
 })
}
const dials=[0,1].map(i=>mesh(scene,plane,flat(0xffffff,{map:dialMap(i),fog:false,transparent:true,opacity:i?.81:.84,depthWrite:false}),0,0,-260))
const dawn=group(scene,0,0,-254)
const sunMat=flat(0xcaffdc,{fog:false,transparent:true,opacity:0})
mesh(dawn,new T.CircleGeometry(.109,80),sunMat)
const sunshine=glow(dawn,0xb0ff9d,.88,.88,1,0,0,.01)
const stars=group(scene,0,0,-259)
for(let i=0;i<12;i++){let a=i*tau/12;let s=mesh(stars,gem,mint,Math.sin(a)*.197,Math.cos(a)*.197,0);s.scale.set(.009,.019,.007);s.rotation.z=-a;s.material=flat(0xcaffde,{fog:false});s.visible=false}
// Instance small masonry and metalwork by geometry and material.
let batches=new Map(),dummy=new T.Object3D()
function block(m,x,y,z,w,h,d,g=cube,rz=0,ry=0,rx=0){
 let key=m.id+'-'+g.id
 if(!batches.has(key))batches.set(key,{m,g,ms:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();batches.get(key).ms.push(dummy.matrix.clone())
}
function line(m,a,b,width){let mid=a.clone().lerp(b,.5)
 dummy.position.copy(mid);dummy.scale.set(width,a.distanceTo(b),width);dummy.quaternion.setFromUnitVectors(_up,b.clone().sub(a).normalize());dummy.updateMatrix()
 let key=m.id+'-'+cube.id;if(!batches.has(key))batches.set(key,{m,g:cube,ms:[]});batches.get(key).ms.push(dummy.matrix.clone())
}
function finish(p){for(let {m,g,ms} of batches.values()){let b=new T.InstancedMesh(g,m,ms.length);ms.forEach((M,i)=>b.setMatrixAt(i,M));p.add(b)}
 batches.clear()}
// The runner cameras stay parallel to the bridge lamps. They share a single
// additive material and instance batch, including the reflected pass.
const lanternGlow=flat(0xff8822,{map:glowTex,transparent:true,blending:T.AdditiveBlending,opacity:.68,depthWrite:false,fog:false})
const bridgeCores=[],archEmissives=[]
const lanternCoreMat=flat(0xffbf63),archCoreMat=flat(0x74ffaf)
bridgeCores.push(lanternCoreMat);archEmissives.push(archCoreMat)
const arch=group(scene)
for(let s of [-1,1]){
 block(dark,5.45*s,3.2,-59,3.1,12.5,3.1)
 block(slate,5.45*s,10.2,-59,2.2,3.4,2.2,spire)
 block(brass,3.75*s,3.8,-57.1,.08,7.6,.14)
 for(let k=0;k<6;k++){
 block(archCoreMat,3.58*s,1.2*k+.6,-57,.11,.38,.11,gem)
 }
}
for(let i=0;i<28;i++){
 let arc=f=>V(3.79*Math.cos(Math.PI*f/28),4+4.5*Math.sin(Math.PI*f/28),-59)
 line(dark,arc(i),arc(i+1),.9);line(archCoreMat,arc(i).add(V(0,0,.5)),arc(i+1).add(V(0,0,.5)),.11)
}
finish(arch)
const archPortal=mesh(arch,new T.TorusGeometry(3.55,.045,6,48),archCoreMat,0,4.2,-59.2)
const bridge=group(scene)
for(let i=0;i<=18;i++)for(let s of [-1,1]){
 let z=8-i*4
 block(basalt,s*3.62,-.25,z, .58,.75,4)
 block(slate,s*3.62,.16,z,.72,.13,3.96)
 block(brass,s*3.28,.175,z,.05,.05,3.98)
 block(dark,s*3.78,.56,z,.52,1.12,.55)
 block(slate,s*3.78,1.13,z,.7,.16,.68)
 // Pier courses, bevels, mounting plates and pendants.
 for(let y of [.32,.92])block(slate,s*3.78,y,z,.596,.071,.607)
 block(brass,s*3.48,.66,z,.052,.318,.184,gem)
 for(let j=0;j<4;j++)block(slate,s*3.565,.216,z-.49-j,.53,.09,.97)
 for(let k of [-1,1]){
 block(brass,s*3.78+k*.23,.731,z+.271,.032,.615,.032)
 block(brass,s*3.78+k*.126,.768,z+.272,.026,.396,.024,cube,k*.53)
 }
 block(dark,s*3.78,.342,z-2,.079,.073,3.87)
 for(let j=1;j<=7;j++){
 const h=.98-.48*Math.sin(j*Math.PI/8)
 block(j%2?brass:slate,s*3.78,(h+.34)*.5,z-j*.5,.037,h-.34,.037)
 if(j%2===0)block(brass,s*3.78,h,z-j*.5,.108,.141,.106,gem)
 }
 block(brass,s*3.78,1.25,z,.49,.08,.5)
 if(i%2){
 block(dark,s*3.78,1.69,z,.42,.92,.42,spire)
 }else{
 for(let k of [-1,1])block(brass,s*3.78+.18*k,1.63,z,.042,.72,.38)
 for(let k of [-1,1]){
 block(dark,s*3.78+.072*k,1.61,z+.167,.025,.614,.027)
 block(brass,s*3.78,1.615+k*.192,z,.421,.034,.419)
 }
 block(brass,s*3.78,2.45,z,.111,.351,.111,gem)
 block(lanternCoreMat,s*3.78,1.61,z,.31,.61,.32)
 block(dark,s*3.78,2.12,z,.63,.55,.63,spire)
 block(brass,s*3.78,1.96,z,.64,.08,.64)
 block(lanternGlow,s*3.76,1.6,z+.26,3.4,3.4,1,plane)
 }
 for(let k=0;k<12;k++){
 let pt=u=>V(s*3.78,.98-.48*Math.sin(u*Math.PI/12),z-4*u/12)
 line(dark,pt(k),pt(k+1),.05)}
}
finish(bridge)
const bridgeLights=bridge.children.filter(mesh=>mesh.material===lanternGlow)
const rubble=new T.InstancedMesh(new T.OctahedronGeometry(.72),basalt,240)
scene.add(rubble)
let debris=Array.from({length:rubble.count},()=>{let d=5+rand()*72;return [d,(rand()>.5?1:-1)*(4+rand()*d*.87),rand()*d*.71-2,.032+rand()**5*.74,rand()*tau]})
const sparksGeo=new T.BufferGeometry(),pts=new Float32Array(1100*3)
for(let i=0;i<pts.length;i+=3){pts[i]=rand()*29-14.5;pts[i+1]=rand()*12;pts[i+2]=-rand()*40}
sparksGeo.setAttribute('position',new T.BufferAttribute(pts,3))
const sparks=add(scene,new T.Points(sparksGeo,new T.PointsMaterial({color:0x8cffb0,size:.095,transparent:true,map:glowTex,blending:T.AdditiveBlending,depthWrite:false})))
// Mirror pass. Perturb the reflected scene in screen space with the tile grain.
const rt=new T.WebGLRenderTarget(320,180,{type:R.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
const tex=canvasMap(1024,(c,w)=>{
 let img=c.createImageData(w,w)
 for(let i=0;i<w*w;i++){img.data[i*4]=rand()*255;img.data[i*4+1]=rand()*255;img.data[i*4+3]=255}
 c.putImageData(img,0,0);c.strokeStyle='blue'
 for(let j=0;j<12;j++)runePath(c,j,512,42+j*85,3.7)
})
tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.NoColorSpace;tex.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy?.()||1)
const U={trailHue:{value:new T.Color()},trailX:{value:0},lichen:{value:surface(true)},tint:{value:new T.Color()},mist:{value:new T.Color()},accent:{value:new T.Color(0x58ffa8)},fxColor:{value:new T.Color(0x58ffa8)},fxLight:{value:new T.Vector4(0,-100,0,1)},realm:{value:0},lowPerf:{value:isCoarse?1:0},grain:{value:tex},mirrorTex:{value:rt.texture},view:{value:new T.Vector2()},shift:{value:0},mirrorVP:{value:new T.Matrix4()},lights:{value:Array.from({length:4},()=>new T.Vector3(0,-100,0))},power:{value:0}}
const ground=mesh(scene,new T.PlaneGeometry(7.45,86),new T.ShaderMaterial({uniforms:U,vertexShader:`
uniform mat4 mirrorVP;
varying vec4 reflected;
varying vec3 world;
void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;reflected=mirrorVP*p;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
uniform sampler2D grain,mirrorTex,lichen;
varying vec4 reflected;uniform vec3 tint,mist,accent,fxColor;
uniform vec4 fxLight;
uniform float shift,power,trailX,realm,lowPerf;uniform vec3 trailHue;
uniform vec3 lights[4];
varying vec3 world;
void main(){
 vec2 p=vec2(world.x,world.z-shift);
 // Project into the camera that actually captured the cached reflection.
 vec2 uv=.5+.5*reflected.xy/max(.001,reflected.w);
 float x=abs(p.x);
 vec2 cell=vec2(p.x+.5,p.y*.71);
 cell.y+=floor(cell.x)*.5;
 vec2 e=.5-abs(fract(cell)-.5);
 float edge=min(e.x,e.y);
 vec2 n=texture2D(grain,p*.003).rg-.5;
 vec2 f=texture2D(grain,p*.037).rg-.5;
 vec2 dust=lowPerf>.5?vec2(0.):texture2D(grain,p*.18).rg-.5;
 float puddle=smoothstep(.12,.68,texture2D(grain,p*.00093).g+n.x*.3);
 float stone=texture2D(grain,floor(cell)*.032).r;
 vec2 rough=(n*.012+f*.033+dust*.05)*(.25+puddle)+stone*.005;
 uv+=rough*(.3+gl_FragCoord.w)*vec2(.62,1.35);
 vec3 sky=lowPerf>.5?tint*.24:texture2D(mirrorTex,clamp(uv,0.,1.)).rgb*(1.-smoothstep(.95,1.02,uv.y));
 vec3 mineral=texture2D(lichen,p*vec2(.206,.143)).rgb;
 float eroded=edge+f.x*.009+dust.y*.012+.006*n.y;
 float seam=smoothstep(.001,.012,eroded);
 float fracture=abs(.28*n.x+.14*f.x+dust.y*.05+.38*sin(p.x*4.2+p.y*1.9));
 float crack=(1.-smoothstep(.001,.027,fracture))*smoothstep(.005,.2,n.y);
 float a=abs(x-1.);
 float inlay=lowPerf>.5?.5:texture2D(grain,vec2((x-1.)/1.48+.5,p.y/16.)).b;
 float pulseFlow=.68+.32*sin(p.y*.65+shift*.45);
 vec3 baseTone=realm>4.5?vec3(.011,.016,.032):realm>0.5&&realm<1.5?vec3(.02,.038,.055):vec3(.015,.026,.024);
 vec3 c=baseTone*(stone+.64+f.x*.42+dust.y*.7);
 c*=min(vec3(1.45),mineral*mineral*1.64+vec3(.24));
 c+=sky*(.42-.28*puddle+stone*.11)*(.82+f.y*.52)*mineral;
 if(realm>1.5&&realm<2.5){
  c=mix(c,vec3(1.,.34,.06)*(1.2+.6*sin(p.y+shift*.3)),crack*.85);
 }else{
  c*=1.-.62*crack;
 }
 c+=vec3(.042,.048,.044)*(1.-smoothstep(.001,.007,abs(eroded-.014)))*(.74+f.x);
 c*=.28+.72*seam;
 c+=tint*(1.-smoothstep(.004,.009,abs(edge-.012)))*.16;
 c+=tint*.38*(.5+stone)*inlay;
 // Conserve the brightness of narrow stripes as they become subpixel.
 float width=max(.007,.5*fwidth(p.x));
 float laneLine=smoothstep(-width,width,.01-abs(a-.097))*min(1.,.017/width);
 c+=mix(accent,tint,.35)*(.38+mineral.r*.26)*laneLine*(realm>4.5?1.5*pulseFlow:pulseFlow);
 float outerRail=smoothstep(-width,width,.0135-abs(x-3.11))*min(1.,.0205/width);
 c+=mix(vec3(.25,.18,.08),accent,realm>4.5?.9:.55)*outerRail*.75;
 if(realm>4.5){
  float grid=max(1.-smoothstep(.003,.025,abs(fract(p.x*1.5)-.5)),1.-smoothstep(.003,.025,abs(fract(p.y*.25)-.5)));
  c+=mix(vec3(.12,.75,1.),vec3(1.,.2,.72),step(1.8,x))*grid*.09;
 }else if(realm>0.5&&realm<1.5){
  c+=vec3(.22,.58,.76)*pow(max(0.,1.-puddle),2.)*.16*mineral.r;
 }
 float z=abs(mod(p.y+4.,8.)-4.);
 c+=accent*.62*exp(-1.45*length(vec2(x-3.57,z)))*(1.+f.y+dust.x);
 for(int i=0;i<4;i++){
 float d=distance(world.xz,lights[i].xy);
 c+=accent*1.05*exp(-2.3*d)*lights[i].z*(.83+f.x*.5);
 }
 float fd=distance(world.xz,fxLight.xy);
 c+=fxColor*1.35*exp(-fd*fxLight.w)*fxLight.z*(.88+f.x*.4);
 c+=trailHue*.36*power*exp(-.46*abs(world.z+2.9)-1.5*abs(world.x-trailX));
 gl_FragColor=vec4(mix(c,mist,smoothstep(9.,65.,-world.z)),1.);
 #include <colorspace_fragment>
}`}),0,0,-37)
ground.rotation.x=-Math.PI/2
const biome=realms(scene,skyMat,hemi,rubble,sparks,dials,U,bridgeLights,bridgeCores,archEmissives)
const sealMaterials=runes.map((_,i)=>flat(0xffffff,{map:canvasMap(256,c=>{c.strokeStyle='#ebffed';c.shadowColor='#05ff8d';c.shadowBlur=16;runePath(c,i,128,128,12);runePath(c,i,128,128,12)}),transparent:true,depthWrite:false}))
function ring(p,r,m,w=.012){return mesh(p,new T.TorusGeometry(r,w,5,56),m)}
function seal(){
 let p=group(scene),inner=group(p)
 const glyph=mesh(inner,plane,sealMaterials[0],0,0,.05);glyph.scale.setScalar(.94);p.glyph=glyph
 glow(p,0x00ff61,3.9,3.9,.74,0,0,-.035)
 glow(p,0x00ff8c,1.65,2.15,.95,0,0,0)
 for(let j of [-1,1])for(let k of [-1,1]){
 let a=mesh(inner,cube,green,.29*j,.42*k,0);a.scale.set(.03,1.02,.03);a.rotation.z=j*k*.61}
 p.loop=ring(inner,.64,jade,.014)
 p.outer=ring(inner,.82,green,.011);p.outer.rotation.x=.55
 for(let y of [-.95,.95])mesh(inner,gem,mint,0,y,0).scale.set(.14,.25,.14)
 glow(p,0x00fe73,1.7,.24,.88,0,-1.24,0)
 return p
}
const tm={value:0},worldTm={value:0}
const curseMat=new T.ShaderMaterial({uniforms:{tm:worldTm,grain:{value:tex}},transparent:true,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec2 v;uniform sampler2D grain;uniform float tm;
void main(){
 vec2 p=v-.5;
 float f=texture2D(grain,v*.014+vec2(0.,-tm*.002)).r;
 float g=texture2D(grain,v*.033+f*.003-tm*.003).r;
 float swirl=sin(atan(p.y,p.x)*6.+length(p)*16.-tm*4.5)*.5+.5;
 float d=max(abs(p.x),abs(p.y))+.078*(f-.42)+.045*(g-.5);
 float e=abs(d-.415);
 float a=1.-smoothstep(.41,.49,d);
 vec3 c=vec3(.004,.018,.014)*f+vec3(.06,.86,.44)*(exp(-e*84.)*1.25+pow(f*g,1.8)*.36+swirl*exp(-length(p)*4.)*.26);
 gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`})
function gate(){
 let p=group(scene)
 mesh(p,plane,curseMat).scale.set(2.22,1.77,1)
 mesh(p,cube,brass,0,-.83,0).scale.set(2.06,.11,.14)
 for(let s of [-1,1]){
 let bar=mesh(p,cube,green,0,0,.06);bar.scale.set(.055,1.44,.055);bar.rotation.z=s*.68
 let b=mesh(p,gem,jade,s*.94,0,0);b.scale.set(.15,1.75,.15)
 mesh(p,gem,mint,s*.94,.92,0).scale.set(.18,.28,.18)
 }
 ring(p,.56,jade,.014).position.z=.04
 ring(p,.39,mint,.01).position.z=.05
 return p
}
let ac,volume,hum,sound,beat=0,beatAt=0,lastFoot=0
function effect(name,pan=0,k=0,contact,confirmed=true,charged=false,bank=false){
 if(!sound||quiet)return
 const travel=['step','land','move','jump'].includes(name)
 const dark=k===20&&travel&&(mode==='gallery'?previewVoid:voidForm)
 // Audio banks 21 and 22 belong to the two legacy transformations.
 const voice=bank?k:dark?21:k>=21?k+2:k
 sound.play(name,pan,voice,ac.currentTime,contact,undefined,confirmed,charged)
}
let followX=0,strideClock=0,footfall=0,impactClock=10,actionAge=10,actionSpan=1,contactTime=.36
let linkedKeys='',releaseCast=null
function linkActive(){
 return actionAge<=Math.min(1.65,actionSpan+.42)
}
function finisherReady(){
 if(!linkActive()||linkedKeys.length<3)return false
 const tail=linkedKeys.slice(-3)
 return tail.includes('Q')&&tail.includes('E')&&tail.includes('F')
}
let contactAt=-1,contactForce=0
const contactOrigin=V(0,0,0),previewOrigin=V(0,0,0)
let contactTint=0xffffff
function confirmImpact(pos,color,damage,opts,boss=false){
 if(damage<=0)return
 const slot=opts.slot??0
 const force=clamp(.18+damage/108+(slot===3?.16:0))
 const dark=opts.dark??(player===5&&mastery.corrupt)
 const abyss=opts.abyss??(player===20&&voidForm)
 fx.contact(pos.x,pos.y,pos.z+(boss?.35:0),color,force,player,slot,dark,abyss,boss?null:scroll)
 // A multi-target strike gives one camera impulse, even across adjacent frames.
 if(elapsed-contactAt>.13){
  contactAt=elapsed
  contactForce=force
  contactOrigin.copy(pos)
  contactTint=color
 }else contactForce=Math.max(contactForce,force)
}
function followThrough(body,keys,phase){
 if(reduced||keys.length<2||phase>=1)return
 const rig=body.model||body
 const previous=keys.at(-2),next=keys.at(-1)
 const side=previous==='Q'||previous==='F'?1:-1
 const transfer=Math.sin(Math.PI*clamp(phase/.34))**2
 const drive=next==='R'?1.3:next==='E'?.65:1
 const roll=side*transfer*drive
 rig.torso.rotation.y+=roll*.21
 rig.head.rotation.y-=roll*.14
 rig.torso.rotation.z+=roll*.068
 for(const {s,a,el} of rig.arms){
  a.rotation.x+=s*roll*.18
  el.rotation.x-=transfer*(s===side?.28:.12)
 }
}
function soundStep(){
 if(!sound||quiet)return
 if(elapsed>=beatAt&&!freezeTime){
 const interval=30/profileFor(player,mastery.corrupt||voidForm).bpm
 sound.play('music',beat++,warden>=0?warden:-activeVoice()-1,ac.currentTime,interval,activeVoice())
 beatAt=Math.max(beatAt+interval,elapsed+.02)
 }
 let foot=Math.floor((strideClock+.12)/Math.PI)
 if(foot!==lastFoot){lastFoot=foot;if(!flight&&!jumpLeft&&mastery.swingStart===undefined&&!dash&&player!==16&&player!==20&&footfall<.63)effect('step',foot%2?.19:-.19,player)}
 for(const e of events){
 if(e.signaled||e.at-scroll>speed()*.85)continue
 e.signaled=true
 let h=e.type.indexOf('strike')
 if(h===-1)h=Math.max(0,e.type.indexOf('fiend'))
 if(!e.bad.length)continue
 const soundType=e.type[h]
 if(['drone','wisp','mimic','brute','wyvern','crawler','scorpion','oracle','sentinel','fiend'].includes(soundType))effect(({scorpion:'crawler',oracle:'wisp',sentinel:'brute'})[soundType]||soundType,e.bad[h]*.68)
 else effect(soundType==='strike'?'warning':soundType,e.bad[h]*.68,e.bossKind)
 }
}
function audioInit(){
 try{
 if(!ac){
 ac=new AudioContext();sound=createSound(ac);sound.realm(currentWorld);volume=ac.createGain();volume.connect(sound.bus)
 hum=ac.createGain();hum.gain.value=0;hum.connect(volume)
 for(let freq of [49,49.4,73.42,98.2]){
 let o=ac.createOscillator();o.type='sine';o.frequency.value=freq;o.connect(hum);o.start()
 }}
 ac.resume();sound.mute(quiet);sound.levels(settings.music,settings.effects);volume.gain.value=.39*settings.effects
 }catch{}
}
function tone(freq,life=1,strength=.18,end=freq,delay=0){
 if(!ac||quiet)return
 let o=ac.createOscillator(),g=ac.createGain(),start=ac.currentTime+delay
 o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(end,start+life)
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(strength,start+.016);g.gain.exponentialRampToValueAtTime(.0001,start+life)
 sound.track(o);o.connect(g);g.connect(volume);o.start(start);o.stop(start+life)
}
function bell(n){tone(n,2,.29);tone(n*2.01,1.08,.13);tone(n*3.98,.51,.057)}
function message(s,life=1.25){$('toast').textContent=s;messageTime=life}
// The lane generator keeps the next safe lane at most one step away.
let events=[],nextRow=0,nextSafe=0,index=0,streak=0,bounty=0,charge=0,level=1,castTime=0,fly=0,lean=0
let nextBoss=220,warden=-1,bossLife=0,bossTimer=0,bossNum=0,kills=0,armour=0,flight=0,bots=0,hit=0,arrival=0
let jumpLeft=0,jumpLift=0,bufferJump=0,slideLeft=0
const directions=new Set()
const heldDirection=()=>directions.has(1)===directions.has(-1)?0:directions.has(1)?1:-1
const bufferSkills=[0,0,0,0],queuedCharge=[false,false,false,false]
const castWindow=.18
let hero,player=10,kit=kits[player],maxHP=132,barrier=0,stored=0,slow=0,dash=0,bossMax=1,gesture=0,lastSkill=0,flightTime=1,currentWorld=-1,theme=-1
try{player=Number(localStorage.cfHero??10);if(!kits[player])player=10;theme=Number(localStorage.cfTheme??-1);if(!worlds[theme])theme=-1}catch{}
const cdMax=[0,0,0,0]
let imageTime=0,freezeTime=0,recallTime=0,spentUnits=0,mirrorTime=0,stepWarp=0,timeStopFX=0,flightSource=-1
let rageLeft=0,regenLeft=0,regenTick=0,regenHeal=0,regenStep=1,restTime=0
let beamStyle='',energy=0,voidForm=false,previewVoid=false
const cds=[0,0,0,0],names=data.map(d=>d[0]),colors=data.map(d=>d[2])
const sparkColor=h=>'#'+spellAccents[h].toString(16).padStart(6,'0')
const formColor=(h,v=false)=>h===5&&v?0x993fff:h===20&&v?0xaaaaaa:spellColors[h]
const activeKit=(h,v=false)=>v&&(kits[h].heldSkills||kits[h].darkSkills||kits[h].voidSkills)||kits[h].skills
let peak=0,checkpoint=0,uses=[0,0,0,0],newBest=false
let difficulty=pressure(1)
const tempo=createTempo()
let bossLimit=0,practice=-1,stoneIndex=0,attackId=0,practiceEnd=0,won=false
const trial=()=>practice>=0
const skills=[0,1,2,3].map(i=>$('sk'+i)),skillBadges=skills.map(s=>s.querySelector('b'))
const skillCache={prog:[-1,-1,-1,-1],badge:['','','',''],busy:[false,false,false,false],act:[false,false,false,false]}
let lastClockTotal=-1,lastHpW='',lastHpBg='',lastBossW='',lastPulseBg='',lastLang='',lastElemTxt='',lastPipKey=''
let relics=createRelicState(),rushMode=false,rushStage=0,rushQueue=[4,6,13,10,20],surgeTimer=0
let perfectCount=0,bossPhase2=false,noHitBoss=true,perfectWindowCd=0,guardCastAt=-99
let draftOpen=false,pendingDraft=false,draftChoices=[],achTimer=0,thanosStoneRun=0,doomLegionsRun=0
let hit1200=false,hit3600=false,hit25k=false,hit60k=false,hitChain24=false,hitChain48=false,damageTakenRun=false,usedEThisBoss=false,unscathed600Done=false
const achQueue=[],stoneSeen=new Set()
const pipNodes=Array.from({length:8},()=>{const i=document.createElement('i');i.className='pip';$('pips').append(i);return i})
function syncTitleUI(){
 const reward=rewardInfo(),info=reward?{...reward,tier:'obsidian'}:equippedTitleInfo()
 document.body.dataset.nameplate=reward?.frame||''
 const has=Boolean(info)
 $('menuTitle').hidden=$('playerTitle').hidden=!has
 if(has){
  $('menuTitle').textContent=info.text
  $('menuTitle').className='tier-'+info.tier
  $('playerTitle').textContent=info.text
 }
}
function pumpAchToast(){
 const el=$('achToast')
 if(!achQueue.length){el.hidden=true;achTimer=0;return}
 const item=achQueue.shift()
 el.replaceChildren()
 const hdr=document.createElement('strong');hdr.textContent=L('MỞ KHÓA THÀNH TỰU','ACHIEVEMENT UNLOCKED')
 const nm=document.createElement('span');nm.textContent=L(item.nameVI,item.nameEN)
 const rw=document.createElement('em');rw.textContent=L('Danh hiệu: ','Title: ')+L(item.titleVI,item.titleEN)
 el.append(hdr,nm,rw)
 el.hidden=false;achTimer=3.2;effect('trophy');syncTitleUI()
}
function queueAchievements(list){
 if(!list?.length)return
 achQueue.push(...list)
 if($('achToast').hidden)pumpAchToast()
}
const bumpAndToast=patch=>{if(!training.active)queueAchievements(bumpAchievementStats(patch))}
const markAndToast=(field,id)=>{if(!training.active)queueAchievements(markUniqueStat(field,id))}
const metric=(key,value=1)=>{if(!training.active)trackMetric(key,value)}
function writeLabel(node,value){const text=String(value);if(node.textContent!==text)node.textContent=text}
const total=()=>Math.floor(scroll)+bounty
const multiplier=()=>Math.min(relics.chainCap,1+Math.floor(streak/4))
function populate(){
 if(training.active){
  if(events.length<2)events.push({id:index++,at:Math.max(scroll+1000,(events.at(-1)?.at||0)+1000),safe:lane,bad:[],type:[],lives:[],aimed:false})
  return
 }
 while(nextRow<scroll+68){
 const diff=Math.min(1,nextRow/1350)
 let safe=index<4?[0,-1,0,1][index]:Math.max(-1,Math.min(1,nextSafe+(rand()<.35?-1:rand()<.64?1:0)))
 let bad=[-1,0,1].filter(b=>b!==safe)
 if(rand()<.5)bad.reverse()
 if(index<2)bad=[]
 else if(index<6||rand()>.17+diff*.8)bad.pop()
 const pool=['gate','drone','fiend','mimic','wisp','brute','wall','wyvern','crawler','scorpion','oracle','sentinel']
 const type=bad.map((_,j)=>index<14?pool[(index-2+j+currentWorld)%pool.length]:pool[Math.floor(rand()*pool.length)])
 const lives=type.map(v=>enemyStats[v][0]),medkit=index>0&&index%7===5
 const goldOrb=!trial()&&!medkit&&index>4&&index%10===8,rushGate=!trial()&&!medkit&&!goldOrb&&index>3&&index%14===9
 events.push({id:index++,at:nextRow,safe,bad,type,lives,medkit,goldOrb,rushGate,aimed:false})
 nextSafe=safe
 const spacing=warden>=0&&!trial()?Math.max(13,speed()*bossRhythm(index,bossPhase2)):(17.8+diff*3+rand()*2.3)*(warden<0?1:difficulty.spacing)
 nextRow+=spacing
 }
}
function wall(){
 const p=group(scene)
 mesh(p,cube,dark,0,.14,0).scale.set(1.94,.28,.88)
 for(let i=-1;i<=1;i++){
 mesh(p,cube,basalt,i*.59,.79,0).scale.set(.54,1.46,.74)
 mesh(p,gem,brass,i*.59,1.51,0).scale.set(.44,.58,.39)
 mesh(p,gem,gold,i*.59,1.49,.28).scale.set(.15,.36,.15)
 }
 for(let s of [-1,1]){
 mesh(p,cube,slate,s*.94,.82,0).scale.set(.14,1.48,.82)
 mesh(p,gem,flat(0xff7d3b),s*.94,1.58,0).scale.set(.11,.14,.11)
 }
 for(let i of [.26,1.25])mesh(p,cube,brass,0,i,.42).scale.set(1.92,.095,.07)
 const mark=mesh(p,cube,gold,0,.75,.46);mark.rotation.z=.78;mark.scale.set(.095,.79,.065)
 const mark2=mesh(p,cube,gold,0,.75,.46);mark2.rotation.z=-.78;mark2.scale.set(.095,.79,.065)
 return p
}
function legacyStrike(){
 let p=group(scene)
 const paint=flat(0xff5424,{transparent:true,opacity:.45,depthWrite:false})
 mesh(p,cube,paint,0,.026,0).scale.set(1.88,.024,4)
 for(let s of [-1,1]){
 mesh(p,cube,gold,s*.945,.045,0).scale.set(.03,.03,4)
 let bar=mesh(p,cube,gold,0,.9,.14);bar.rotation.z=s*.78;bar.scale.set(.095,1.1,.095)
 }
 let bolt=mesh(p,cube,paint,0,4,0);bolt.scale.set(.09,8,.09)
 let storm=group(p),crush=group(p)
 const purple=flat(0xdb87ff)
 for(let i=0;i<10;i++){
 let b=mesh(storm,cube,purple,i%2?.14:-.14,.46+i*.69,0)
 b.scale.set(.087,.91,.085);b.rotation.z=(i%2?1:-1)*.59
 }
 for(let i=0;i<4;i++){
 mesh(crush,cube,slate,(i-1.5)*.365,0,0).scale.set(.348,1.2,.96)
 mesh(crush,cube,gold,(i-1.5)*.365,-.48,.5).scale.set(.29,.11,.04)
 }
 mesh(crush,cube,basalt,0,.9,0).scale.set(1.48,.69,.92)

 glow(p,0xff7300,1.9,3,.82,0,.8,0)
 let circle=ring(p,.73,gold,.028);circle.rotation.x=Math.PI/2;circle.position.y=.08
 return {root:p,pose(z,kind){
 bolt.visible=kind===0;storm.visible=kind===1;crush.visible=kind===2
 crush.position.y=.6+3*clamp((z-.44)/6)
 paint.color.set([0xffc11d,0xa743f0,0xfa321a][kind])
 storm.rotation.y=worldTime*7;circle.rotation.z=worldTime*3;bolt.scale.x=bolt.scale.z=.11+(z<5?.9:.02);paint.opacity=.43+.13*Math.sin(worldTime*15)}}
}
function obstacle(){
 let enemy=fiend(scene),trap=legacyStrike()
 enemy.root.scale.setScalar(.58);batchRigid(enemy.root)
 glow(enemy.root,0xff4500,2,1.8,.75,0,0,.5)
 let mobs={}
 for(let type of ['wisp','brute','mimic','drone','wyvern','crawler','scorpion','oracle','sentinel']){
  mobs[type]=extraEnemy(scene,type)
  batchRigid(mobs[type].root)
 }
 return {gate:gate(),wall:wall(),fiend:enemy.root,strike:trap.root,enemy,trap,mobs,bar:monsterBar(scene)}
}
const specials=Array.from({length:8},()=>strikePool(scene))
const slots=Array.from({length:4},()=>({drop:healthDrop(scene),goldOrb:overchargeDrop(scene),surgeGate:surgeArch(scene),rune:seal(),hazards:[obstacle(),obstacle()]}))
function showObjects(){
 let fxSlot=0
 for(let a of specials)a.root.visible=false
 for(let s of slots){s.drop.visible=s.goldOrb.visible=s.surgeGate.visible=s.rune.visible=false;for(let h of s.hazards){
 h.bar.root.visible=h.gate.visible=h.wall.visible=h.fiend.visible=h.strike.visible=false
 for(const k in h.mobs)h.mobs[k].root.visible=false
 }}
 for(let i=0;i<4;i++)U.lights.value[i].set(0,-100,0)
 const count=Math.min(slots.length,events.length)
 for(let i=0;i<count;i++){
 let e=events[i],z=scroll-e.at
 if(z< -60)continue
 let {drop,goldOrb,surgeGate,rune,hazards}=slots[i]
 rune.visible=true
 if(mastery.vision>elapsed&&-z<28&&e.bad.length)fx.feedback.pathGuide(e,z,player)
 const pickupLane=e.pickupLane??e.safe
 rune.position.set(2*pickupLane+(magneticFlight()?(x-2*pickupLane)*clamp(1+z/10):0),1.26+.09*Math.sin(worldTime*3+e.id)+Math.max(jumpLift,fly*3.07)*clamp(1+z/14),z)
 if(magneticFlight()&&z>-10){
  const u=clamp(1+z/10)
  rune.position.x=2*pickupLane+(x-2*pickupLane)*u*u*(3-2*u)
  rune.position.y+=.55*Math.sin(Math.PI*u)
 }
 rune.glyph.material=sealMaterials[e.id%12];rune.loop.rotation.y=worldTime*1.9;if(rune.outer)rune.outer.rotation.set(.55,-worldTime*2.4,worldTime*.9)
 if(e.medkit){
 drop.visible=true;drop.position.copy(rune.position);drop.position.y+=.47;drop.rotation.y=.44*Math.sin(worldTime*4)
 rune.position.y-=.48;rune.scale.setScalar(.47)
 }else if(e.goldOrb){
 goldOrb.visible=true;goldOrb.position.copy(rune.position);goldOrb.position.y+=.52;goldOrb.rotation.y=worldTime*2.4;goldOrb.rotation.x=.32*Math.sin(worldTime*3)
 rune.position.y-=.48;rune.scale.setScalar(.48)
 }else rune.scale.setScalar(1)
 if(e.rushGate){
 surgeGate.visible=true;surgeGate.position.set(2*pickupLane,0,z)
 surgeGate.scale.setScalar(1+.035*Math.sin(worldTime*7+e.id))
 }
 U.lights.value[i].set(pickupLane*2,z,.86)
 for(let j=0;j<e.bad.length;j++){
 const b=e.bad[j],h=hazards[j],type=e.type[j],a=h[type],unit=members(e)[j]
 const pull=unit.pullAt===undefined?0:clamp(1-(elapsed-unit.pullAt)/.28)
 const drawX=2*b+(pull?2*(unit.from-b)*pull*pull:0)
 const flinch=!reduced&&unit.flash>elapsed?Math.sin(Math.PI*(unit.flash-elapsed)/.19):0
 const recoil=flinch*(unit.kick||0)
 fx.feedback.marker(drawX,2.13,z,elapsed,unit,formColor(player,voidForm||mastery.corrupt),player)
 if(type==='strike'){
  fx.feedback.warning(e,b,z,reduced?0:t,bots&&e.locks?.[b]>0)
  // The ground telegraph leads; the legacy strike is reserved for the landing.
  if(-z>e.range*.29)continue
  fx.enemy('strike',2*b,1.1,z,worldTime,e.bossKind===6?stones[e.stone]:colors[e.bossKind])
 }
 if(h.mobs[type]){
 const m=h.mobs[type];m.root.visible=true
 m.root.position.set(drawX+.14*recoil,.17*flinch,z-.42*flinch)
 m.pose(worldTime,z,e.id+b);fx.enemy(type,drawX+m.core.position.x,m.core.position.y,z,e.id,m.hue)
 if(!(unit.bind>elapsed))fx.threat(type,drawX,m.core.position.y,z,m.hue)
 h.bar.set(b*2,type==='crawler'||type==='scorpion'?1.21:type==='mimic'?1.57:2.55,z,rowRatio(e,j));continue
 }
 if(type==='fiend')h.bar.set(b*2,2.15,z,rowRatio(e,j))
 if(type==='strike'&&e.bossKind===10)continue
 if(type==='strike'&&(e.bossKind<7||e.bossKind>10)){
 let fxs=specials[fxSlot++];fxs.root.visible=true;fxs.root.position.set(b*2,0,z)
 fxs.pose(-z,e.bossKind,worldTime,e.stone);continue
 }
 a.visible=true;a.position.set(drawX,type==='gate'?2.16:type==='fiend'?1.16+.23*Math.sin(worldTime*4):0,z-.17*flinch)
 if(type==='fiend'){
 const u=worldTime*3+e.id
 a.position.x+=.21*Math.sin(u);a.position.y+=.14*Math.sin(u*.93)
 a.rotation.z=.16*Math.sin(u)-recoil*.41;a.rotation.x=-.15+.23*clamp(1+z/7)-.38*flinch
 h.enemy.pose(worldTime,clamp(1+z/7))
 if(!(unit.bind>elapsed))fx.threat(type,drawX,a.position.y,z,0xff622d)
 fx.enemy(type,a.position.x,a.position.y,z,e.id,0xff622d)
 }
 if(type==='strike')h.trap.pose(-z,e.bossKind-7)
 }
 }
}
const rowRatio=(e,j)=>e.lives[j]/enemyStats[e.type[j]][0]
const original=doom(scene,glow),clones=[doom(scene,glow,true),doom(scene,glow,true)]
for(const model of [original,...clones]){
 model.root.visible=model.shadow.visible=false
 batchRigid(model.root)
}
const fill=add(scene,new T.PointLight(0xcdffdd,9,5),0,3,2.2)
const rim=add(scene,new T.PointLight(0x04ff88,8,4),0,2,-1.5)
const sizes=[1.52,1.51,1.49,1.58,1.49,1.49,1.65,1.56,1.56,1.83,1.93,1.53,1.48,1.43,1.5,1.47,1.56,1.52,1.4,1.58,1.54,1.52,1.46,1.53]
const bossCache=new Array(names.length)
function getBoss(i){
 i=(i+names.length)%names.length
 if(!bossCache[i]){
  const b=i===10?doom(scene,glow):champion(scene,i)
  if(i>6&&i!==20)batchRigid(b.root);if(i===10)b.shadow.visible=false
  b.root.visible=false;b.root.scale.setScalar(sizes[i]);bossCache[i]=b
 }
 return bossCache[i]
}
const bosses=new Proxy(bossCache,{get(t,k){return typeof k==='string'&&/^\d+$/.test(k)?getBoss(Number(k)):Reflect.get(t,k)}})
const forceAura=glow(scene,0xffffff,6,5,.81,0,4,-14)
const force=group(scene)
const shell=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm,hue:{value:new T.Color()}},vertexShader:`
varying vec3 normalV,positionV;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);normalV=normalMatrix*normal;positionV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`uniform float tm;uniform vec3 hue;varying vec3 normalV,positionV;
void main(){float d=1.-abs(dot(normalize(normalV),normalize(positionV)));float e=pow(d,2.);
float s=.04+.11*pow(abs(sin(21.*normalV.y+tm*4.)),14.);
gl_FragColor=vec4(hue,min(1.,1.16*e+s*.77));}`})
const wardClock={value:0}
const wardMap=dialMap(0,true)
const floorRunes=canvasMap(512,c=>{
 c.translate(256,256)
 c.strokeStyle='#fff'
 for(const radius of [153,159,228,233]){
  c.lineWidth=radius===159?4:2
  c.beginPath();c.arc(0,0,radius,0,tau);c.stroke()
 }
 for(let j=0;j<20;j++){
  c.rotate(tau/20)
  runePath(c,j,0,-193,3.13)
  c.save();c.rotate(tau/40)
  c.beginPath();c.moveTo(-3,-194);c.lineTo(0,-201);c.lineTo(3,-194);c.lineTo(0,-187);c.closePath();c.stroke()
  c.restore()
 }
})
const doomFloor=doomCircle(floorRunes,wardClock)
scene.add(doomFloor)
const combatFields=palmFields(scene,wardMap)
const wardEngraving=dialMap(0,true)
const engraving=wardEngraving.image.getContext('2d')
engraving.lineWidth=7
for(const radius of [207,228,346]){
 engraving.beginPath();engraving.arc(0,0,radius,0,tau);engraving.stroke()
}
for(let j=0;j<3;j++){
 engraving.rotate(tau/12);engraving.strokeRect(-245,-245,490,490)
}
function expandWard(surface,age,radius){
 const u=reduced?1:clamp(age/.22)
 surface.scale.setScalar(radius*(.18+.82*u*u*(3-2*u)))
}
const obsidianShell=emeraldWard(wardEngraving,wardClock)
const shieldSurface=mesh(force,new T.SphereGeometry(1.36,28,20),obsidianShell)
// Draw the engraved surface after the smoke ribbons, with depth testing intact.
shieldSurface.renderOrder=10
function magicRing(parent,scale,mat=dials[0].material){
 let p=mesh(parent,plane,mat);p.scale.setScalar(scale);return p
}

const standardShield=dials[0].material.clone()
const sealShield=magicRing(force,2.78,standardShield),sealInner=magicRing(force,2.04,dials[1].material.clone())
const starCast=magicRing(scene,1.46)
const sparksAtImpact=beamsFactory()
function beamsFactory(){
 return Array.from({length:5},()=>{
 let p=group(scene)
 glow(p,0x29ff79,4.2,4.2,.44,0,0,0)
 let dial=magicRing(p,2.58)
 return p
 })
}
const shadowFX=glow(scene,0x089c52,3,1.36,.5,0,.01,0)
const beams=Array.from({length:5},()=>({target:V(0,0,0),active:false,boss:false}))
const boom=new T.InstancedMesh(gem,green.clone(),120)
boom.frustumCulled=false;scene.add(boom)
const particlePool=Array.from({length:120},()=>({}))
const particles=[]
function clearParticles(){
 while(particles.length)particlePool.push(particles.pop())
 boom.count=0
}
function burst(x,y,z,n=24,v=4){
 for(let i=0;i<n;i++){
 let a=i*2.4,life=.32+rand()*.35
 const p=particlePool.pop()??particles.shift()
 p.x=x;p.y=y;p.z=z;p.age=0;p.life=life
 p.vx=Math.cos(a)*v*rand();p.vy=(rand()-.29)*v;p.vz=Math.sin(a)*v*.6
 particles.push(p)
 }
}
const _handPos=new T.Vector3(),_srcPos=new T.Vector3()
function particleStep(dt){
 let n=0,w=0
 const budget=reduced?26:[120,80,44][perfTier]
 for(let i=0;i<particles.length;i++){
  const p=particles[i],a=(p.age+=dt)
  if(a>=p.life||n>=budget||p.z< -30&&n>budget/2){particlePool.push(p);continue}
  particles[w++]=p
  let k=(1-a/p.life)*.038
  dummy.position.set(p.x+p.vx*a,p.y+p.vy*a-a*a*3,p.z+p.vz*a+a*1.65)
  dummy.rotation.set(a*7,n*1.5,n+a*3);dummy.scale.set(k,3.8*k,k)
  dummy.updateMatrix();boom.setMatrixAt(n++,dummy.matrix)
 }
 particles.length=w
 boom.count=n;boom.instanceMatrix.needsUpdate=true
}
function launch(b,y,z,isBoss=false,source=0){
 let beam=beams.find(item=>!item.active);if(!beam)return
 beam.target.set(2*b,y,z);beam.active=true;beam.boss=isBoss;beam.source=source
 burst(2*b,y,z,30,6)
}
const players=[]
const spells=spellFX(scene),fx=radiance(scene),voidFX=createVoidFX(scene),spirits=createVoidSpirits(scene)
const altShadow=mesh(scene,plane,flat(0x000000,{map:glowTex,transparent:true,opacity:.95,depthWrite:false}),0,.025,0)
altShadow.scale.set(2,1.63,1);altShadow.rotation.x=-Math.PI/2
const cloneFields=clones.map(()=>force.clone())
cloneFields.forEach(g=>{scene.add(g);g.visible=false;g.children[1].visible=false;g.children[2].visible=false})
const onDeck=()=>rushMode?rushQueue[rushStage%rushQueue.length]:(route[bossNum%route.length]===player?10:route[bossNum%route.length])
function displayWorld(){
 let id=theme<0?(kit.world+Math.floor(scroll/540))%worlds.length:theme
 if(id!==currentWorld){
 if(currentWorld>=0&&!trial()&&!training.active)tempo.scene()
 currentWorld=id;biome.apply(id);sound?.realm(id)
 $('realm').textContent=zone(id)
 if(!trial()&&mode==='play')markAndToast('realms',id)
 if(elapsed>3&&warden<0)message(zone(id),1.3)
 }
}
function syncThemeHue(col){
 const css='#'+col.toString(16).padStart(6,'0')
 document.body.style.setProperty('--accent',css)
 shell.uniforms.hue.value.set(col)
 const doomOn=player===10
 rim.color.set(col);boom.material.color.set(doomOn?0x088a48:col)
 shadowFX.material.color.set(doomOn?0x06703a:col);U.trailHue.value.set(col)
 for(let o of sparksAtImpact){o.children[0].material.color.set(doomOn?0x0ab860:col);o.children[1].visible=player===5}
}
function selectHero(k){

 if(hero){hero.root.visible=false;if(hero.shadow)hero.shadow.visible=false}
 player=k;kit=kits[k];voidForm=false
 if(!players[k]){
 const model=k===10?original:champion(scene,k)
 if(k!==10&&k!==20&&k>=7)batchRigid(model.root)
 if(k!==10)model.root.scale.setScalar(k===3?.733:.794)
 players[k]=model
 }
 hero=players[k];hero.root.visible=true;hero.setForm?.(false)
 maxHP=health=kit.hp
 syncThemeHue(formColor(k))
 refreshPowers(false)
 currentWorld=-1;displayWorld()
 try{localStorage.cfHero=String(k)}catch{}
}
function refreshPowers(voidMode=false){
 const css='#'+formColor(player,voidMode).toString(16).padStart(6,'0')
 $('heroPick').textContent=L('Tướng  ·  ','Heroes  ·  ')+kit.name
 $('playerName').textContent=voidMode?(player===5?'DARKHOLD STRANGE':'THE VOID'):kit.name
 skills.forEach((btn,i)=>{
 const s=activeKit(player,voidMode)[i],word=skillText(player,i,voidMode)
 const svg=btn.querySelector('svg')
 if(svg.dataset.icon!==String(4*profileIndex(player,voidMode)+i))svg.outerHTML=icon(s.fx,player,i,voidMode)
 btn.lastChild.textContent=word.short
 btn.style.setProperty('--hue',player===10?css:s.colors[0]<0x333333?'#c5d8de':'#'+s.colors[0].toString(16).padStart(6,'0'))
 btn.style.setProperty('--spark',voidMode&&player===5?'#bb80ff':sparkColor(player))
 btn.title=word.title+' · '+s.cd+'s · '+word.text
 btn.setAttribute('aria-label',word.name)
 })
}

const lanes=[-1,0,1]
const crossTexture=canvasMap(192,(c,w)=>{
 c.translate(w/2,w/2);c.lineCap='round'
 for(const back of [true,false]){
  c.strokeStyle=back?'#330615':'#ff624a';c.lineWidth=back?10:5
  for(let n=0;n<4;n++){
   c.rotate(tau/4)
   c.beginPath();c.arc(0,0,63,.19,tau/4-.19);c.stroke()
   c.beginPath();c.moveTo(49,0);c.lineTo(80,0);c.stroke()
  }
 }
 c.fillStyle='#fff7ad';c.beginPath();c.arc(0,0,5,0,tau);c.fill()
})
const crosshairs=lanes.map(()=>{
 let ret=new T.Sprite(new T.SpriteMaterial({map:crossTexture,depthTest:false,depthWrite:false,fog:false,transparent:true}))
 ret.renderOrder=100;scene.add(ret);return ret
})
function drawLocks(ay){
 const e=bots&&events.find(r=>r.locks&&r.bad.some(b=>r.locks[b]!==undefined))
 crosshairs.forEach((ret,i)=>{
  const b=i-1,id=e?.locks?.[b]
  ret.visible=id!==undefined&&e.bad.includes(b)
  if(!ret.visible)return
  const progress=clamp(1-(e.at-scroll)/speed()/difficulty.warning)
  ret.position.set(b*2,ay+1.39,id?-.73:.08)
  ret.material.rotation=reduced?0:.7*t
  ret.material.opacity=.88+.12*Math.sin(t*12)
  ret.scale.setScalar(1.31-.48*progress)
 })
}
// The same marker is shared by all marked targets; never allocate it during combat.
const targetMark=new T.Sprite(new T.SpriteMaterial({map:crossTexture,transparent:true,depthWrite:false,fog:false}))
scene.add(targetMark)
targetMark.visible=false
const returningProps=[shieldModel(scene),hammerModel(scene)]
for(const prop of returningProps)prop.visible=false
// Share contact coordinates with the running effect. Keep road distances in
// world space so moving past the target cannot stretch a beam behind the hero.
function tracePoint(t){
 if(t.boss){
  const pos=bosses[warden].root.position
  return {x:pos.x,y:pos.y,z:pos.z,boss:true}
 }
 return {x:t.b*2,y:isEnemy(t.type)?1.22:.63,at:t.row.at,index:t.index}
}
function tickContacts(){
 const m=mastery
 let keep=0
 for(const a of m.attacks){
  if(elapsed+1e-8<a.release){m.attacks[keep++]=a;continue}
  const boss=warden<0?null:bosses[warden].root.position
  let list
  if(a.leap){
   // Land on the chosen lane. A replacement may take the basic hit, never
   // the original prey's mark, extra reach, resource or cooldown reward.
   list=targets(a.depthRows,[a.axis],{crush:a.crush})
   if(player!==9)list=list.slice(0,1)
   for(const t of list)t.marked=t.marked&&a.targets.some(old=>old.unit===t.unit)
   if(player===14&&list[0]?.marked){
    const extra=targets(2,[a.axis],{crush:a.crush}).filter(t=>t.index===1&&t.unit!==list[0].unit)
    list.push(...extra)
   }
  }else if(player>=22){
   const axes=a.key==='arcKick'?[currentLane()]:a.coverage
   if(a.key==='arcKick')a.power+=19*Math.abs(axes[0]-a.axis)
   if(a.trace.path)a.trace.rows=events.filter(e=>e.bad.length&&e.at>=scroll).slice(0,4).map(e=>e.at)
   list=classicTargets(a.key,targets(a.depthRows,axes,{crush:a.crush}),a.axis,a.turn,events,bossLife)
   a.trace.points=list.map(t=>tracePoint(t))
   if(a.key==='optic'){
    a.opts.remaining=Math.round(a.power*a.mult)
    a.opts.beamTrace=a.trace
    a.trace.points=[]
   }
  }else list=crossedTargets(a,elapsed,scroll,boss,m.boss)
  if(list.length){
   const result=strikeTargets(list,t=>Math.round((a.power+(t.force||0)+(t.marked?a.boost:0))*a.mult/(t.split||1)),a.type,a.color,a.opts)
   if(result.first){
    const p=result.first
    if(player===21){
     fx.impact(p.x,p.y,p.z,a.color,a.opts.slot===3)
     if(a.key==='deal')queuePower(1,.2,14,2,'technique',0,{
      axes:[a.axis],pattern:{depth:2,marked:true},slot:0,color:a.color,targets:list.map(t=>t.unit)})
    }
    burst(p.x,p.y,p.z,a.leap?16:7,a.leap?4.1:2.7)
    const enemy=list.some(t=>t.boss||isEnemy(t.type))
    if(!a.awarded&&enemy){
     a.awarded=true
     if((!a.leap&&[11,14,16].includes(player))||(a.leap&&player===14&&list[0].marked)){
      energy=Math.min(3,energy+1)
      effect('resource',a.axis*.45,player,energy)
     }
     if(!a.leap&&player===1)m.pounce=true
     if(a.leap&&player===17&&list[0].marked){cds[0]=0;effect('resource',a.axis*.4,17,1)}
    }
    if(!a.leap&&player===17&&result.bled.length)queuePower(3,.45,a.bleed,0,'snikt',0,{targets:result.bled})
    if(!a.sounded){effect('contactHit',p.x*.31,player,a.opts.slot);a.sounded=true}
   }
  }
  if(elapsed+1e-8<a.end)m.attacks[keep++]=a
 }
 m.attacks.length=keep
}
function updateWeapon(){
 const flight=mastery.weapon
 if(!flight)return
 const boss=warden<0?null:bosses[warden].root.position
 const caught=advanceWeapon(flight,elapsed,scroll,boss,mastery.boss,({target:t,power,type,color},back)=>{
  const hit=strikeTargets([t],power,type,color,{slot:0})
  if(!hit.first)return
  const point=hit.first
  if(!back&&flight.ricochet){
   const {delay,power:extra,coverage,pattern}=flight.ricochet
   flight.ricochet=null
   const next=targets(2,coverage,{enemies:true}).find(candidate=>
    !flight.impacts.some(hit=>hit.target.unit===candidate.unit))
   if(next){
    queuePower(1,delay,extra,type,'technique',0,{axes:coverage,targets:[next.unit],slot:0,pattern,color})
    fx.cue('perfect',point.x,point.y,point.z,color,delay)
   }
  }
  burst(point.x,point.y,point.z,flight.hammer?17:10,3.8)
  effect('metal',point.x*.35,player,back?2:t.index||0)
  if(flight.hammer)fx.echo('bolt',point,0xffb12f,scroll)
 })
 if(caught){
  mastery.weapon=null
  mastery.caughtAt=elapsed
  effect('catch',currentLane()*.37,player)
 }
}
function animateReturn(){
 for(const prop of returningProps)prop.visible=false
 if(player!==0&&player!==4)return
 const hammer=player===4,held=hammer?hero.hammer:hero.disc
 if(!held)return
 const flight=mastery.weapon
 if(!flight||elapsed-flight.start<.052){held.visible=true;hero.castWeapon=null;return}
 const prop=returningProps[hammer?1:0]
 const palm=hero.arms[hammer?0:1].center.getWorldPosition(_handPos)
 if(!flight.grip)flight.grip=palm.clone()
 prop.visible=true;held.visible=false
 placeWeapon(flight,elapsed,scroll,warden<0?null:bosses[warden].root.position,palm,prop.position)
 prop.rotation.set(hammer?0:.61,hammer?.44:0,elapsed*(hammer?16:23))
 prop.scale.setScalar(.88)
 prop.updateWorldMatrix(true,true)
 hero.castWeapon=hammer?prop:null
 fx.feedback.weapon(prop.position,palm,flight,elapsed)
}
function animateActors(dt){
 beginCapePass(true)
 let run=clamp(elapsed*1.8-.51),turn=clamp(1.6-elapsed*1.8)
 if(reduced||onBike())turn=0
 let swing=strideClock,action=clamp(castTime*6),summon=clamp((bots-9.45)*3)

 let hoverLift=player===5&&mastery.ritual?.61*Math.sin(Math.PI*mastery.ritual/.65):player===20?.46+.065*Math.sin(t*2.8):0
 let ay=Math.max(jumpLift,fly*3.47,player===1&&dash?.84*Math.sin(Math.PI*clamp(dash/1.1)):0,player===17&&dash?1.61*Math.sin(Math.PI*dash/1.3):0,player===14&&dash?1.55*Math.sin(Math.PI*dash/1.4):0)+hoverLift+Math.sin(t*4)*fly*.1
 hero.root.position.set(x,ay,0)
 if(player===20)voidFX.follow(x,ay)
 spirits(player===20&&voidForm,dt,x,ay,reduced)
 const tuck=jumpLift*(1-fly)/2.22
 const charging=holds.values().next().value
 const holdProgress=charging?clamp((performance.now()-charging.start)/charging.delay):0
 const progress=clamp(poseTime(actionAge/actionSpan,contactTime))
 const amp=player!==10?Math.min(1,progress*6,(1-progress)*3.4):Math.max(Math.sin(Math.PI*.5*clamp(gesture*4))*clamp((.61-gesture)*9),lastSkill===3?.87*clamp(actionAge*5)*clamp((1.22-actionAge)*2.2):0)
 hero.root.rotation.z=reduced?0:(onBike()?-.17*lean*throttle():Math.sin(grace*26)*.13*grace)+lean*Math.max(fly,player===20?.55:0)*(player===10?-.21:.21)
 altShadow.visible=player!==10;altShadow.position.x=x;altShadow.material.opacity=(player===20?.74:.95)-.49*fly;altShadow.scale.set(2-.29*fly,1.63-.17*fly,1)
 if(player===10){
 hero.root.rotation.y=turn*turn*(3-2*turn)*Math.PI-lean*.16
 hero.pose(t,swing,run,lean,fly,action,summon,lastSkill,amp,progress)
 }else{
 hero.root.position.y=ay+1.226+(player===20||player===21?0:.036*Math.sin(swing*2)*(1-fly)*(1-throttle()))
 if(player===20&&mastery.formAt!==undefined){
  const age=elapsed-mastery.formAt
  hero.formPhase(age)
 }
 if(player===18)hero.imageLanes=mastery.images
 if(player>=18){hero.charges=energy;hero.spent=recallTime>0?spentUnits:0}
 hero.root.rotation.y=(1-turn*turn*(3-2*turn))*Math.PI-lean*.19
 if(player>=22){
  const danger=player===22&&events.some(row=>row.bad.includes(currentLane())&&row.at>=scroll&&row.at-scroll<speed()*.78)
  if(danger&&!hero.danger&&elapsed>=(mastery.senseReady||0)){
   effect('spiderSense',x*.36,22)
   mastery.senseReady=elapsed+1.3
  }
  hero.danger=danger
  hero.net=mastery.net>elapsed
  hero.ammo=mastery.ammo
  hero.focus=clamp((elapsed-mastery.focusAt)/1.2)
  const arc=mastery.swingStart
  const [span,contact]=player===22?castBeat(22,2):[1,.36]
  hero.swingPhase=arc===undefined?null:poseTime(clamp((elapsed-arc)/span),contact)
  hero.oneHand=hero.swingPhase!==null&&lastSkill!==2
  hero.combat(t,swing,lean,lastSkill,amp,progress,false,reduced,hero.oneHand?hero.swingPhase:null,run)
 }else if(player===21){
  const wind=holdProgress>.12?clamp((holdProgress-.12)/.88):0
  if(!reduced&&mastery.vaultStart!==undefined){
   const step=clamp((elapsed-mastery.vaultStart)/.23)
   hero.root.position.x=mastery.vaultFrom+(x-mastery.vaultFrom)*step*step*(3-2*step)
  }
  hero.handMask=mastery.mask;hero.windup=wind
  hero.combat(t,swing,lean,wind?charging.i:lastSkill,amp,progress,!!(wind||releaseCast?.charged),reduced,wind,run,footfall)
 }else hero.run(t,swing,lean,fly,lastSkill,amp,player===6?energy:Math.floor(t*2)%5,[4,5,7,8,14,16,20].includes(player)?progress:flightTime?1-flight/flightTime:0,dash,armour,energy,rageLeft,regenLeft,progress)
 }
 if(tuck&&mastery.swingStart===undefined)(hero.model||hero).tuck(tuck)
 if(player===19)hero.root.position.y+=.103+.043*Math.sin(t*3)
 if(player===16)hero.root.position.y+=.117+.044*Math.sin(t*3)
 if(onBike()){
  const load=throttle()
  hero.torso.rotation.x+=.12*load
  hero.head.rotation.x-=.13*load
  hero.torso.rotation.z+=lean*.087*load
  hero.bike.fit()
 }else if(player<21)perform(hero,player,t,swing,lean,fly,1-flight/flightTime,tuck,footfall,lastSkill,progress,reduced)
 if(player<21&&releaseCast&&!mastery.ritual)transferWeight(hero,player,lastSkill,progress,releaseCast.alternate,reduced)
 if(!onBike()&&!mastery.ritual)followThrough(hero,linkedKeys,progress)
 if(!onBike()&&!mastery.ritual)runnerPose(hero,player,mastery,t,swing,lean,fly,tuck,amp,energy,voidForm,reduced)
 if(!onBike())blendTraversal(hero,player,slideLeft,impactClock,mastery.ritual,mastery.wind-elapsed,energy,reduced)
 if(player===5&&lastSkill===3&&mastery.wind&&!mastery.ritual&&!mastery.corrupt)
  channelWind(hero,elapsed-mastery.wind+2,reduced)
 if(mastery.caughtAt>0&&elapsed-mastery.caughtAt<.24){
  const recoil=Math.sin(Math.PI*(elapsed-mastery.caughtAt)/.24)
  const arm=hero.arms[player===4?0:1]
  arm.el.rotation.x-=recoil*.45
  arm.a.rotation.z+=(player===4?-1:1)*.22*recoil
  arm.a.updateWorldMatrix(true,true)
 }
 animateReturn()
 if(player===5)hero.ritual(mastery.ritual,t,reduced)
 if(player!==21&&charging&&!mastery.ritual)chargePose(hero,player,charging.i,holdProgress,mastery.corrupt)
 if(!reduced&&!onBike())reactToHit(hero,player,impactClock,mastery.corrupt||voidForm)
 hero.plantStaff?.(ay+.035)
 fitCape(hero,tuck,footfall)
 drawLocks(ay)
 spells.update(dt,x,ay)
 fx.animate(dt,x,ay,hero,scroll)
 // The hand release follows the pose even when a projectile has its own clock.
 if(releaseCast&&progress<.96)fx.releaseAtJoints(releaseCast,progress)
 fx.feedback.state(hero.model||hero,player,mastery,elapsed,t,x,ay,flight,dash,holdProgress,energy,perfTier>0||reduced,charging?.i)
 mastery.lane=currentLane()
 fx.feedback.body(hero.model||hero,player,mastery,elapsed,reduced?0:t,energy,stored,flight,lean,perfTier>0||reduced,voidForm)
 if(player===5)fx.sorcery(x,ay+1.2,mastery,elapsed)
 fx.travel(player,hero,x,ay,0,fly,1-flight/flightTime,lean)
 fx.sustain(player,x,ay,0,fly,Math.max(armour,player===5?freezeTime:0),dash,1,player===5?regenLeft:0)
 fx.moving(player,hero,lean,fly,dash,footfall,armour,strideClock,actionAge, lastSkill)
 if(player>=11)fx.signature(player,hero,0,0,amp,0,rageLeft,regenLeft)
 fill.position.set(x+1,ay+3,2.1);rim.position.set(x-.65,ay+1.7,-1.8)
 rim.intensity=6+action*11+summon*7+fly*3
 shadowFX.position.set(x,.12,0);shadowFX.material.opacity=fly*.67+summon*.45
 const timeActive=player===5&&!mastery.corrupt&&mastery.vision>elapsed
 force.visible=(armour>0||timeActive)&&(player===5&&!mastery.corrupt||player===10);force.position.set(x,ay+1.095,0)
 wardClock.value=reduced?0:t
 combatFields(hero.model||hero,player,wardClock.value,amp,mastery.corrupt,reduced)
 doomFloor.visible=player===10
 if(doomFloor.visible){
  const heat=reduced?0:Math.max(amp,bots>0?.46:0,fly*.55)
  doomFloor.position.set(x,ay+.085,0)
  doomFloor.scale.setScalar(1.08+.19*heat)
  doomFloor.userData.charge.value=heat
 }
 shieldSurface.material=player===10?obsidianShell:shell
 shell.uniforms.hue.value.set(timeActive?0xff9d26:colors[player])
 sealShield.visible=player!==10
 sealShield.material=standardShield
 standardShield.color.set(timeActive?0xffae42:0xffffff)
 sealInner.visible=timeActive;sealInner.material.color.set(0xffdf91);sealInner.rotation.z=-t*1.15
 sealShield.rotation.z=t*.61;sealShield.position.z=.08
 force.scale.setScalar(.97+.025*Math.sin(t*6))
 let available=[-1,0,1].filter(b=>b!==lane)
 clones.forEach((bot,i)=>{

 bot.root.visible=bot.shadow.visible=bots>0
 const field=cloneFields[i]
 field.visible=bots>0&&armour>0
 if(!bots)return
 let size=clamp(Math.min(bots,10.05-bots)*3)
 const threat=events.find(row=>row.locks&&row.bad.some(b=>row.locks[b]===i+1))
 const locked=threat?.bad.find(b=>threat.locks[b]===i+1)
 const brace=threat?clamp(1.45-(threat.at-scroll)/speed()):0
 const offset=(i?1:-1)*.12*Math.sin(t*2+i)*(1-brace)
 const flank=locked??available[i]
 bot.root.position.x+=(flank*2+offset-bot.root.position.x)*(1-Math.exp(-dt*(12+brace*8)))
 const depth=-.85-.22*Math.sin(t*2.2+i*2.7)-action*.34-brace
 bot.root.position.set(bot.root.position.x,ay,depth);bot.root.scale.setScalar(size*.88)
 field.position.set(bot.root.position.x,ay+1,depth);field.scale.setScalar(.88)
 const aim=beams.find(v=>v.active&&v.source===i+1)
 bot.root.rotation.y=aim&&castTime>0?Math.atan2(bot.root.position.x-aim.target.x,Math.max(1,-aim.target.z)):.13*lean
 const bracing=brace>.05&&!(aim&&castTime>0)
 bot.pose(t+i*.19,swing+i*2+.6,1,lean*.48,fly,action,summon,bracing?1:lastSkill,
  bracing?brace:amp,bracing?.36:clamp(progress-i*.032))
 if(bracing){
  bot.model.torso.rotation.x+=.18*brace
  bot.model.arms[i].el.rotation.x-=.41*brace
 }
 if(tuck)bot.model.tuck(tuck)
 fitCape(bot,tuck,footfall)
 if(fly)fx.travel(10,bot,bot.root.position.x,ay,-.85,fly,1-flight/flightTime,lean,i+1)

 })
 const hand=hero.hand.getWorldPosition(_handPos)
 if(player===2&&beamStyle==='ray')hand.set(x,ay+1.47,-.3)
 hand.z-=.08
 starCast.position.copy(hand);starCast.visible=castTime>0&&player===5;starCast.rotation.z=t*7
 if(player===10&&force.visible)expandWard(force,elapsed-guardCastAt,force.scale.x)
 for(let [j,beam] of beams.entries()){
 const spark=sparksAtImpact[j]
 spark.visible=beam.active&&castTime>0&&player===5
 if(spark.visible){
  spark.position.copy(beam.target)
  spark.rotation.z=t*5
  spark.scale.setScalar(.32+.58*Math.sin(Math.PI*clamp(castTime/.54)))
 }
 const firing=beam.active&&castTime>.08&&(!beam.source||bots>0)
 if(!firing)continue
 const from=beam.source?clones[beam.source-1].hand.getWorldPosition(_srcPos):hand
 const amount=clamp((castTime-.08)*5)
 if(beamStyle==='doom')fx.doomRay(from,beam.target,amount,j)
 if(beamStyle==='magic')fx.arcaneRay(from,beam.target,amount,j)
 }
 forceAura.visible=warden>=0
 const stagger=Math.max(0,mastery.stagger-elapsed)
 targetMark.visible=warden>=0&&(mastery.exposed>elapsed||stagger>0)
 for(let i=0;i<bossCache.length;i++){
 const b=bossCache[i];if(!b)continue
 b.root.visible=i===warden
 if(i!==warden)continue
 const k=clamp((bossLimit-bossTimer)*.85)
 const targeted=events.find(e=>e.bossKind===i&&e.type.includes('strike'))
 const cast=targeted?clamp(1-(targeted.at-scroll)/targeted.range):0
 const f=clamp(cast*4)*clamp((1-cast)*3.3)
 const slot=targeted?.slot??0
 const surge=i===17?f*3.5:i===1?f*3:i===3?f*1.6:0
 let xpos=(portrait?1.72:3.16)*Math.sin(worldTime*(i===1?1.2:.7))
 const ypos=(i===3?4.52:4.89)+.215*Math.sin(worldTime*2.8)+hit*.61+(i===3?.23*Math.sin(6*worldTime):0)
 b.root.position.set(xpos,ypos,-12.3-13*(1-k)+surge)
 if(targetMark.visible){
  targetMark.position.set(xpos,ypos+.2,b.root.position.z+1.08)
  targetMark.material.color.set(stagger?0xffd265:0xff886b)
  targetMark.material.rotation=reduced?0:worldTime*.56
  targetMark.scale.setScalar(stagger?2.45:1.84)
  targetMark.material.opacity=reduced?.8:.77+.16*Math.sin(t*6)
 }
 b.root.rotation.set(hit*.52+Math.min(.35,stagger),Math.sin(worldTime*1.7)*.17-xpos*.06,hit*.21)
 fx.enemy("boss",xpos,ypos,b.root.position.z,f,i===6?stones[stoneIndex]:colors[i])
 forceAura.position.copy(b.root.position);forceAura.position.z-=1.15
 forceAura.material.color.set(i===6?stones[stoneIndex]:colors[i])
 if(i===10){b.root.position.y-=1.85;b.root.rotation.y+=Math.PI;b.pose(worldTime,0,0,0,.55,f,0,slot,f,cast);b.shadow.visible=false}
 else{
  if(i===20)b.setForm?.(slot===3&&f>.12)
  if(targeted){
   b.demo(worldTime,slot,f,0,cast,false,reduced)
   if(i<21)perform(b,i,worldTime,0,0,0,0,0,0,slot,cast,reduced,true)
   b.root.rotation.y+=f*(targeted.bad[targeted.type.indexOf('strike')]*2-xpos)*.062
  }else b.pose(worldTime,hit?.5:0,stoneIndex,true)
 }
 fitCape(b)
 if(targeted){
  const rig=b.model||b
  b.root.updateMatrixWorld(true)
  for(let j=0;j<targeted.type.length;j++)if(targeted.type[j]==='strike'){
   const target=targeted.bad[j]
   const origin=(targeted.origins??={})[target]??={key:kits[i].skills[slot].fx}
   fx.hostile(i,slot,rig,target*2,cast,i===6?stones[targeted.stone]:spellColors[i],worldTime,j===targeted.type.indexOf('strike'),origin)
  }
 }
 if(i>=11)fx.signature(i,b,f,0,f,0,0,0,true)
 }
 beginCapePass(false)
 particleStep(dt)
}
function recover(amount){
 const gain=Math.min(maxHP-health,amount)
 if(gain>0){
 health+=gain;showText('+'+gain+' HP','#85ffab',true);bell(659);burst(x,1+Math.max(jumpLift,fly*3.47),0,21,2)
 }else{message(L('Đầy máu','Full health'),.68)}
}
function showText(str,color,onPlayer=false){
 const txt=$(onPlayer?'feedback':'dealt')
 txt.textContent=str;txt.style.color=color
 txt.getAnimations().forEach(a=>a.cancel())
 txt.animate([{opacity:1,transform:'translateY(0)'},{opacity:1,offset:.52},{opacity:0,transform:'translateY(-25px)'}],{duration:920})
}
// Resource state is per run. Only the sorcerer in green needs rune charges.
function traitLabel(){
 if(player===22)return L('Đạn tơ ','Captured ')+mastery.ammo+'/3'+(mastery.net>elapsed?' · '+(mastery.net-elapsed).toFixed(1)+'s':'')
 if(player===23)return L('Hội tụ ','Focus ')+Math.floor(100*clamp((elapsed-mastery.focusAt)/1.2))+'%'
 if(player===21)return handName(mastery.mask)+(mastery.mask===7?L(' · Sảnh nổ',' · Full hand'):L(' · Giữ 0,35s',' · Hold 0.35s'))
 if(mastery.vision>elapsed){
  const paths=events.filter(row=>row.bad.length).slice(0,2).map(row=>row.bad.includes(row.safe)||row.safe===undefined?Math.max(0,(row.at-scroll)/speed()).toFixed(1)+'s':['←','↑','→'][row.safe+1])
  return L('Làn an toàn ','Safe lanes ')+paths.join('  ·  ')
 }
 switch(player){
 case 0:return [energy?L('Phản kích +16','Counter +16'):'',mastery.expires>elapsed?L('F bắt khiên ','F catch ')+(mastery.expires-elapsed).toFixed(1)+'s':''].filter(Boolean).join(' · ')
 case 1:return stored?L('Động năng +','Kinetic +')+stored:''
 case 2:return L('Tích điện ','Reactor ')+energy+' / 3'
 case 3:return L('Nộ ','Rage ')+energy+'/3'
 case 4:return L('Dẫn sét ','Conductors ')+energy+'/3'+(mastery.expires>elapsed?L(' · Q gọi búa',' · Q recall'):'')
 case 5:return mastery.ritual?'Darkhold · '+mastery.ritual.toFixed(1)+'s':mastery.corrupt?'Darkhold · '+Math.ceil(mastery.until-elapsed)+'s · '+mastery.souls+' ◈':L('Pháp ấn ','Seals ')+energy+'/3'+(energy===3?L(' · Giữ R để hóa thân',' · Hold R to transform'):'')
 case 6:return L('Đá Vô cực ','Infinity ')+2*popcount(mastery.mask)+'/6 · '+['Q','E','F'].filter((_,j)=>!(mastery.mask&(1<<j))).join(' ')
 case 7:return (barrier?L('Nhật hoa +','Corona +')+barrier:'')+(mastery.feathers?L(' · Lông vũ ',' · Feathers ')+mastery.feathers:'')
 case 8:return L('Điềm ','Omens ')+energy+'/3  '+['←','↑','→'][omenLane()+1]
 case 9:return L('Vết nứt ','Faults ')+mastery.marks+'/3 · F +'+(mastery.defense>elapsed?24:12)
 case 13:return talent(13)[0]+'  '+[0,1,2].map(i=>mastery.mask&(1<<i)?'◆':'◇').join(' ')
 case 11:case 12:case 14:case 15:return L(kit.trait[0],kit.trait[2])+'  '+energy+' / 3'+(energy===3?'  ✦':'')
 case 18:return freezeTime>0?L('Dừng thời gian ','Time stop ')+freezeTime.toFixed(1)+'s':L('Ảo ảnh ','Doubles ')+energy+'/2'+(imageTime>0?' · '+imageTime.toFixed(1)+'s':'')
 case 19:return 'Drone '+energy+'/3'+(energy&&mastery.backup?L(' · Dự phòng',' · Backup'):'')
 case 16:return L('Thép ','Metal ')+energy+' / 3  ·  R +'+energy*22
 case 17:return [rageLeft>0?L('Cuồng nộ ','Rage ')+rageLeft.toFixed(1)+'s':'',regenLeft>0?L('Tái tạo ','Heal ')+regenLeft.toFixed(1)+'s':health<maxHP?restTime<3?L('Tự lành sau ','Regen in ')+(3-restTime).toFixed(1)+'s':'+2 HP/s':''].filter(Boolean).join('  ·  ')
 case 20:return (voidForm?'The Void  ·  ':'Sentry  ·  ')+L('Ổn định ','Control ')+mastery.stability+(voidForm?'':'/3')
 case 10:return bots>0?'Doombot  ·  '+bots.toFixed(1)+'s · +'+mastery.storedHit+' · '+charge+'/5':charge===5?L('Doombot sẵn sàng','Legion ready'):'Doombot  ·  '+charge+L('/5 Rune','/5 runes')
 }
}
function emitLandingShockwave(){
 strikeTargets(roadTargets(events,scroll,1,lanes,{range:32}),26,0,formColor(player,voidForm||mastery.corrupt),{relicDamage:true})
 fx.cue?.('relic',x,.2,0,formColor(player,voidForm||mastery.corrupt),.46)
}
function recordBossDefeatStats(defeated,wasPhase2,wasNoHit){
 bumpAndToast({
  kills:1,
  bossPhase2Kills:wasPhase2?1:0,
  noHitBossKills:wasNoHit?1:0,
  ghostKills:player===11?1:0,
  lowHpHulkKills:player===3&&health<maxHP*.55?1:0,
  mirrorWins:player===defeated?1:0,
  clutchBossKills:health/maxHP<=.15||health<=18?1:0,
  buzzerBossKills:bossTimer<=2.5?1:0,
  noGuardBossKills:!trial()&&!usedEThisBoss?1:0,
  surgeBossKills:surgeTimer>0?1:0
 })
 markAndToast('heroesWon',player)
 if(player===0&&defeated===2||player===2&&defeated===0)markAndToast('feats','civil_clash')
 if(player===4&&defeated===18||player===18&&defeated===4)markAndToast('feats','asgard_feud')
 if((player===14||player===15)&&defeated===13)markAndToast('feats','king_slayer_knull')
 if(player===16&&[2,9,19].includes(defeated))markAndToast('feats','mag_vs_stark')
 if(player===5&&defeated===10||player===10&&defeated===5)markAndToast('feats','sorcerer_duel')
 if(player===20&&defeated===6)markAndToast('feats','thanos_vs_sentry')
 if(player===17&&defeated===3)markAndToast('feats','wolv_vs_hulk')
 if(defeated===10&&player!==10)markAndToast('feats','doom_fallen')
 if(trial())markAndToast('practiceWins',defeated)
}
function registerPerfect(kind){
 if(perfectWindowCd>0)return
 if(player===15){energy=Math.min(3,energy+1);cds[0]=0}
 perfectWindowCd=.45;perfectCount++
 if(player===21)mastery.mask|=(~mastery.mask&(mastery.mask+1))&7
 metric('perfect')
 if(kind==='guard'&&relics.guardHeal>0)health=Math.min(maxHP,health+relics.guardHeal)
 const shave=1.2+relics.perfectCd
 for(let j=0;j<4;j++)if(cds[j]>0)cds[j]=Math.max(0,cds[j]-shave)
 if(relics.perfectHeal>0&&health<maxHP)health=Math.min(maxHP,health+relics.perfectHeal)
 streak++;peak=Math.max(peak,streak)
 const pts=Math.round((kind==='guard'?140:120)*multiplier()*relics.bountyMult)
 bounty+=pts
 fx.cue?.('perfect',x,1.1+Math.max(jumpLift,fly*2.5),0,0x6effe8,.55)
 effect('perfect',lane*.35)
 showText((kind==='guard'?L('PHẢN ĐÒN HOÀN HẢO ','PERFECT GUARD '):L('NÉ SÁT NÚT ','PERFECT DODGE '))+'+'+pts,'#7effea',true)
 bumpAndToast({perfectDodges:1,perfectGuards:kind==='guard'?1:0,bestPerfectRunMax:perfectCount})
}
function checkPerfectDodge(kind,prevLane){
 const e=events[0]
 if(!e||e.perfectClaimed||!e.bad.length||perfectWindowCd>0)return
 const spd=speed();if(spd<=0)return
 const eta=(e.at-scroll)/spd
 if(eta<=0||eta>.34+relics.perfectWindow)return
 if(kind==='move'&&!(e.bad.includes(prevLane)&&!e.bad.includes(lane)))return
 if(kind==='jump'){
  const idx=e.bad.indexOf(lane)
  if(idx===-1||!['wall','fiend','mimic','crawler','scorpion'].includes(e.type[idx]))return
 }
 e.perfectClaimed=true
 registerPerfect('dodge')
}
function createMastery(){
 return {marks:0,mask:0,expires:0,exposed:0,stagger:0,vision:0,record:0,backup:true,stability:0,
  pounce:false,storedHit:0,feathers:0,anchor:0,lastClaw:-10,corrupt:false,ritual:0,until:0,limit:0,drain:0,
  portal:0,exit:0,wind:0,windAxis:0,rift:0,souls:0,soulTime:0,copiedWard:false,echoAt:0,echoPower:0,charged:false,
  focusAt:0,net:0,ammo:0,defense:0,attacks:[],weapon:null,caughtAt:-1,pulses:[],route:[],turn:0,lastCenter:0,boss:{mark:0},images:[],unsafe:0,overload:0,botLanes:[]}
}
const currentLane=()=>footLane(x,Math.sign(2*lane-x))
const bossLane=()=>warden<0?0:footLane(bosses[warden].root.position.x,0)
const readyDarkhold=()=>energy===3&&health>=maxHP*.15&&cds[3]<=.0001
const activeVoice=()=>player===21?23:player>=22?player+2:player===5&&mastery.corrupt?22:player===20&&voidForm?21:player
function targets(depth,axes,options={}){
 const list=roadTargets(events,scroll,depth,axes,options)
 if(warden>=0&&!practiceEnd){
  const pos=bosses[warden].root.position
  if(bodyHit(pos.x,axes)&&-pos.z<=(options.range??59)){
   const b=axes.includes(bossLane())?bossLane():axes.find(b=>Math.abs(2*b-pos.x)<=1.36)
   list.push({boss:true,type:'boss',unit:mastery.boss,b,distance:-pos.z})
  }
 }
 for(const t of list)t.marked=t.unit.mark>elapsed
 return list.sort((a,b)=>a.distance-b.distance)
}
function interruptBoss(duration){
 if(warden<0||!duration)return
 mastery.stagger=Math.max(mastery.stagger,elapsed+duration)
 // The final 29 percent of the telegraph is already in flight.
 for(const row of events)if(row.bossKind===warden&&row.at-scroll>row.range*.29){
  for(let j=row.bad.length-1;j>=0;j--)if(row.type[j]==='strike')removeMember(row,j)
 }
 const pos=bosses[warden].root.position
 fx.cue?.('perfect',pos.x,pos.y,pos.z,formColor(player,voidForm||mastery.corrupt),.58)
}
function strikeTargets(list,amount,type,color,opts={}){
 let actual=0,erased=0,first=null
 const contacts=[],bled=[]
 for(const t of list){
  const {boss,row,unit,b}=t
  if(opts.remaining===0)break
  if(opts.beamTrace)opts.beamTrace.points.push(tracePoint(t))
  const power=opts.remaining??(typeof amount==='function'?amount(t):amount)
  const skillDamage=opts.relicDamage?1:1.06
  const mark=opts.mark||0
  if(boss){
   if(warden<0||unit!==mastery.boss)continue
   if(opts.interrupt)interruptBoss(opts.interrupt)
   if(!power&&!mark)continue
   if(opts.consumeMark)unit.mark=mastery.exposed=0
   if(mark)unit.mark=mastery.exposed=elapsed+mark
   if(!power)continue
   const pos=bosses[warden].root.position
   first??=pos.clone()
   const raw=Math.round(power*relics.bossDmgMult*(type!==resist[warden]?1+relics.elementalPower:1))
   const pierce=opts.pierce||player===1&&t.marked&&opts.hunt||unit.broken>elapsed
   if(opts.breakArmor)unit.broken=elapsed+3
   const damage=relics.pierce?(resist[warden]===type?raw:Math.round(dealt(raw,type,warden)*1.24)):pierce?raw:dealt(raw,type,warden)
   if(t.marked)bled.push(unit)
   actual+=hitBoss(Math.round(damage*skillDamage),type,color,opts)
   if(opts.remaining!==undefined)opts.remaining=0
   continue
  }
  const j=members(row).indexOf(unit)
  if(j<0)continue
  const kind=t.type,enemy=isEnemy(kind),obstacle=kind==='wall'||kind==='gate',hazard=kind==='strike'
  const life=row.lives[j],pos=V(b*2,enemy?1.22:.63,scroll-row.at)
  if(opts.transmute&&kind==='mimic'){
   row.type[j]='fiend';row.lives[j]=Math.min(life,enemyStats.fiend[0])
   fx.impact(pos.x,pos.y,pos.z,color)
   continue
  }
  if(opts.transmute&&!obstacle)continue
  if(enemy&&mark)unit.mark=elapsed+mark
  if(enemy&&opts.consumeMark)unit.mark=0
  if(enemy&&opts.bind)unit.bind=Math.max(unit.bind||0,elapsed+opts.bind)
  if(enemy&&t.marked)bled.push(unit)
  if(opts.markOnly)continue
  if(!power&&!opts.transmute&&!hazard)continue
  const resisted=!opts.breakArmor&&!(unit.broken>elapsed)&&enemyStats[kind][2]===type
  if(opts.breakArmor)unit.broken=elapsed+3
  const destroy=hazard||opts.erase||opts.transmute||opts.clear||opts.snap||opts.smash&&obstacle
  const taken=destroy?life:Math.min(life,Math.round(power*(resisted?.91:1)*skillDamage))
  if(enemy)actual+=taken
  row.lives[j]-=taken
  if(opts.remaining!==undefined)opts.remaining=Math.max(0,power-Math.ceil(life/((resisted?.91:1)*skillDamage)))
  contacts.push({x:pos.x,z:pos.z,row:t.index})
  first??=pos
  unit.flash=elapsed+.19
  unit.kick=(pos.x<x?-1:1)*clamp(taken/44)
  if(row.lives[j]>0){
   if(opts.pull!==undefined)gather(row,j,opts.pull,elapsed)
  }else{
   if(opts.rage&&(obstacle||hazard&&isHole(row))){energy=Math.min(3,energy+1);mastery.expires=elapsed+5}
   if(opts.fault)mastery.marks=Math.min(3,mastery.marks+1)
   if(player===5&&mastery.corrupt&&enemy)feedDarkhold()
   removeMember(row,j)
   bounty+=Math.round((opts.erase?95:75)*relics.bountyMult)
   if(opts.erase&&!hazard){erased++;voidFX.eraseShadow(pos.x,kind,pos.z)}
  }
  if(!opts.erase){
   if(enemy)confirmImpact(pos,color,taken,opts)
   else fx.impact(pos.x,pos.y,pos.z,color)
  }
 }
 if(erased){
  bumpAndToast({voidErased:erased})
  if(opts.siphon&&health<maxHP)recover(3*erased)
 }
 if(contacts.length&&!opts.deferred)effect('contact',contacts[0].x*.31,activeVoice(),opts.slot??0,true,false,true)
 return {actual,contacts,first,bled}
}
// A job retains its cast-time power and references only the units it actually hit.
function queuePower(count,interval,power,type,fxKey,heal=0,extra={}){
 const m=mastery
 const corruption=m.corrupt&&type===1?1.35:1
 m.pulses.push({left:count,step:0,next:elapsed+(extra.delay??interval),interval,
  power:Math.round(power*relics.dmgMult*corruption),type,fxKey,heal,owner:player,dark:m.corrupt,
  axis:currentLane(),turn:m.turn,anchor:m.rift>elapsed?m.anchor:null,omen:omenLane(),route:m.route.slice(),...extra})
}
function strikeTechnique(job){
 const {pattern:p,color,slot}=job
 const axes=p.follow?[currentLane()]:p.landingFlanks?lanes.filter(b=>b!==currentLane()):job.axes
 let list=targets(job.targets?99:p.depth||2,axes,{enemies:!p.dispel&&!p.smash,dispel:p.dispel})
 if(job.targets)list=list.filter(t=>job.targets.includes(t.unit))
 if(p.minions)list=list.filter(t=>!t.boss)
 if(p.light)list=list.filter(t=>!t.boss&&isLight(t.type))
 if(p.marked)list=list.filter(t=>t.marked)
 if(p.shotsOnly)list=list.filter(t=>t.type==='strike')
 if(p.dispel&&!p.smash)list=list.filter(t=>t.boss||t.type==='strike'||isEnemy(t.type))
 if(p.one)list=list.slice(0,1)
 const {actual,first}=strikeTargets(list,job.power,job.type,color,{
  slot,mark:p.mark,bind:p.bind,pull:p.pull,smash:p.smash,fault:p.fault,
  pierce:p.shred,breakArmor:p.shred})
 if(p.heal&&actual)recover(Math.round(actual*p.heal))
 if(first){
  effect('pulse',first.x*.28,activeVoice(),job.step,true,false,true)
  fx.impact(first.x,first.y,first.z,color,slot===3)
 }
}
function tickPowerIdentity(){
 const m=mastery
 if(!m.pulses.length)return
 for(const job of m.pulses){
  if(job.owner!==player||job.owner===5&&job.dark!==m.corrupt){job.left=0;continue}
  while(job.left>0&&elapsed+1e-8>=job.next){
   if(job.pattern){
    strikeTechnique(job)
    job.step++;job.left--;job.next+=job.interval
    continue
   }
   const rule=pulseRule(job,currentLane()),key=job.fxKey
   const finish=key==='compress',land=key==='landing'
   const col=key==='overdrive'?job.color:finish?0xffbc49:key==='wind'?0x27dbce:key==='bolt'?0xffce52:job.dark?0x8219f0:formColor(player,voidForm)
   const opts={crush:finish||land,dispel:key==='wind',enemies:!finish&&!land&&key!=='wind',range:land?Math.max(4,speed()*.35):59}
   const overdrive=key==='overdrive'
   let list=targets(job.targets?99:land?1:2,overdrive?lanes:land?[currentLane()]:rule.lanes,opts)
   if(land&&warden>=0&&!list.some(t=>t.boss)&&bodyHit(bosses[warden].root.position.x,[currentLane()]))list.push({boss:true,type:'boss',unit:m.boss,b:currentLane()})
   if(job.targets)list=list.filter(t=>job.targets.includes(t.unit))
   if(rule.one){
    const single=key==='waldo'?selectOne(list,rule.order,true)||selectOne(list,rule.order):selectOne(list,rule.order)
    list=single?[single]:[]
   }
   if(key==='ray'&&!list.length){
    const marked=selectOne(targets(2,lanes,{enemies:true}),rule.order,true)
    if(marked)list=[marked]
   }
   const {actual,first}=strikeTargets(list,job.power,job.type,col,{
    pierce:overdrive,breakArmor:overdrive,pull:key==='wind'?job.axis:undefined,rage:land,smash:land,slot:key==='damned'?1:job.targets?0:3})
   if(overdrive&&actual>0){
    for(let i=0;i<3;i++)cds[i]=Math.max(0,cds[i]-.6)
    showText(L('Hồi chiêu −0,6s','Cooldown −0.6s'),'#ffda85',true)
   }
   if(job.heal&&actual)recover(Math.round(actual*job.heal))
   if(key==='damned')m.souls=Math.max(0,m.souls-1)
   if(finish||key==='wind'){
    effect(finish?'compress':'gust',job.axis*.47,job.step)
    if(finish)fx.impact(job.axis*2,1,-8,col,true)
   }else if(first){
    effect('pulse',first.x*.28,activeVoice(),job.step,true,false,true)
    if(overdrive)fx.impact(first.x,first.y,first.z,col,true)
    else if(!job.targets)fx.echo(key,first,col,scroll)
   }
   job.step++;job.left--;job.next+=job.interval
  }
 }
 m.pulses=m.pulses.filter(job=>job.left>0)
}
let mastery=createMastery()
const popcount=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1)
const omenLane=()=>events.find(e=>e.bad.length)?.bad[0]??0
function changeForm(dark){
 cancelHolds()
 mastery.exposed=mastery.boss.mark=0
 for(const row of events)for(const unit of members(row))unit.mark=0
 voidForm=dark
 mastery.formAt=elapsed
 hero?.setForm?.(dark)
 cds[0]=cds[1]=cds[2]=0
 bufferSkills.fill(0)
 voidFX.transform(x,Math.max(jumpLift,fly*3.47),dark)
 syncThemeHue(formColor(20,dark))
 refreshPowers(dark)
}
function hitBoss(points,type,spellColor,opts={}){
 if(warden<0||practiceEnd)return 0
 const pos=bosses[warden].root.position,actual=Math.min(bossLife,points)
 bossLife=Math.max(0,bossLife-points);hit=.42
 showText('−'+actual+' '+category(type),typeColors[type])
 effect('bossHit',Math.max(-.87,Math.min(.87,pos.x*.34)),warden)
 confirmImpact(pos,spellColor,actual,opts,true)
 if(bossLife>0&&!bossPhase2&&bossLife<=bossMax*.5){
  bossPhase2=true;effect('enrage');fx.cue?.('enrage',pos.x,pos.y,pos.z,0xff2a48,.72)
  message(names[warden]+L(' · CUỒNG NỘ GIAI ĐOẠN 2!',' · PHASE 2 ENRAGED!'),1.5)
 }
 if(!bossLife){
 if(player===5&&mastery.corrupt)feedDarkhold()
 const defeated=warden,wasPhase2=bossPhase2,wasNoHit=noHitBoss
 metric('bosses')
 if(!training.active&&wasNoHit)trackContract('flawless',1)
 let reward=Math.round(bossMax*6*relics.bountyMult)
 bounty+=reward;kills++;message(names[defeated]+'  +'+reward,1.5)
 fx.impact(pos.x,pos.y,pos.z,colors[defeated],true);burst(pos.x,pos.y,pos.z,55,9);clearStrikes();bossPhase2=false
 if(trial()){won=true;practiceEnd=1.1}
 else if(rushMode){
  rushStage++
  if(rushStage>=rushQueue.length){won=true;practiceEnd=.9;bumpAndToast({rushWins:1,bestRushTime:Math.round(elapsed)});if(!training.active)trackContract('rush',1)}
  else{recover(24);nextBoss=scroll+26;pendingDraft=true}
 }else pendingDraft=true
 warden=-1;effect('win')
 recordBossDefeatStats(defeated,wasPhase2,wasNoHit)
 if(!trial()&&!rushMode&&kills>0&&kills%route.length===0){
  difficulty=pressure(1+Math.floor(kills/route.length))
  const gain=Math.min(maxHP-health,16);if(gain>0)health+=gain
  message(L('Vòng '+difficulty.round+' · Tốc độ & Sức mạnh tăng!','Round '+difficulty.round+' · Speed & Boss Power Up!'),1.7)
 }
 }
 return actual
}
function feedDarkhold(){
 if(health<=0)return
 health=Math.min(maxHP,health+2)
 mastery.until=Math.min(mastery.limit,mastery.until+.5);mastery.fed=elapsed+.2
}
function mysticStrike(amount,origin,heal=false,kind='counter',source=null){
 const col=player===5?(mastery.corrupt?0xb62841:0xff8a16):formColor(player,voidForm)
 // A closing row has already left the road queue. Keep its identity for
 // retaliation so hitting a minion cannot redirect damage to a distant boss.
 const target=kind==='counter'?(source?[source]:[]):targets(1,[origin],{enemies:true})
 const {actual,first}=strikeTargets(target,amount,1,col)
 if(heal&&actual)recover(Math.round(actual*.25))
 if(first)fx.echo(kind,first,col,scroll)
}
function closeRift(){
 const m=mastery
 m.rift=m.echoAt=0
 fx.impact(m.anchor*2,1.46,-1,0xa968ff,true)
 mysticStrike(72,m.anchor,false,'rupture')
 effect('rupture',m.anchor*.49,22,0,true,false,true)
}
function switchSorcery(corrupt){
 const m=mastery
 cancelHolds();bufferSkills.fill(0)
 m.corrupt=corrupt;m.wind=m.ritual=m.portal=m.rift=m.echoAt=m.souls=m.soulTime=m.drain=0
 m.pulses=[]
 m.charged=m.copiedWard=false
 energy=0
 if(corrupt){
  m.until=elapsed+18;m.limit=elapsed+25
  cds.fill(0)
 }else{
  m.until=0
  for(let j=0;j<3;j++)cds[j]=0
  cds[3]=cdMax[3]=22*relics.cdMult
 }
 hero.setForm(corrupt)
 refreshPowers(corrupt)
 syncThemeHue(formColor(5,corrupt))
 burst(x,1.47,0,38,4)
 message(corrupt?L('Darkhold · Tha hóa','Darkhold · Corrupted'):L('Đã đóng Darkhold','Darkhold sealed'),1.1)
}
function tickSorcery(dt){
 const m=mastery
 if(m.ritual>0){
  if(health<maxHP*.15){m.ritual=0;energy=3;return}
  m.ritual=Math.max(0,m.ritual-dt)
  if(m.ritual<1e-6){
   uses[3]++;metric('casts');training.action('cast',3)
   switchSorcery(true)
  }
  return
 }
 if(!m.corrupt)return
 m.drain+=maxHP*.015*dt
 const cost=Math.floor(m.drain)
 m.drain-=cost
 if(health>0)health=Math.max(1,health-cost)
 if(elapsed>=m.until||health<.15*maxHP){switchSorcery(false);return}
 if(m.rift&&elapsed>=m.rift){closeRift()}
 if(m.echoAt&&elapsed>=m.echoAt){
  m.echoAt=0
  mysticStrike(m.echoPower,m.anchor,false,'rift')
  fx.impact(m.anchor*2,1.5,0,0x8631ec)
 }
 if(m.souls&&elapsed>=m.soulTime)m.souls=0
}
function cast(i,held=false){
 if(mode!=='play'||practiceEnd>0||draftOpen)return
 const m=mastery,doctor=player===5,dark=doctor&&m.corrupt
 if(doctor&&m.ritual)return
 if(doctor&&i===2&&(dark?m.rift>elapsed:m.portal>elapsed)){
  const origin=currentLane()
  lane=m.anchor;x=lane*2;lean=0
  if(dark)closeRift()
  else m.portal=0
  burst(origin*2,1,0,21,3);burst(x,1,0,21,3)
  fx.impact(x,1,0,formColor(5,dark))
  if(!dark){
   const lift=Math.max(jumpLift,fly*3.47)
   fx.trigger(5,2,'portal',formColor(5,false),origin*2,1+lift,new T.Vector3(x,1+lift,0))
   effect('skill2',lane*.42,5)
  }
  display();return
 }
 const detonate=player===10&&i===3&&bots>0
 const recall=player===4&&i===0&&m.expires>elapsed
 if((player===0||player===4)&&i===0&&m.weapon&&!recall)return
 if(!detonate&&!recall&&cds[i]>.0001){if(cds[i]<=castWindow){bufferSkills[i]=castWindow+.001;queuedCharge[i]=held}return}
 bufferSkills[i]=0
 const curVoid=player===20&&voidForm
 const castOrigin=x,s={...activeKit(player,curVoid||dark||player===21&&held)[i]},botCast=player===10&&bots>0&&!detonate
 const q=i===0,e=i===1,f=i===2,r=i===3
 if(doctor&&!dark&&r&&held&&readyDarkhold()){
  energy=0;m.ritual=.65;cancelHolds();bufferSkills.fill(0);m.portal=0
  message(L('Đang mở Darkhold…','Opening the Darkhold…'),.65)
  effect('ritual',0,22,0,true,false,true);display();return
 }
 if(player===6&&r&&m.mask!==7){
  message(L('Cần đủ sáu viên · ','Charge all six · ')+['Q','E','F'].filter((_,j)=>!(m.mask&(1<<j))).join(' + '),1)
  return
 }
 if(e&&warden>=0)usedEThisBoss=true
 const initialEnergy=player===21?popcount(m.mask):energy,axis=currentLane(),direction=heldDirection()
 const toward=direction&&Math.abs(axis+direction)<=1?axis+direction:axis
 let bonus=0,spellColor=player===10?formColor(10):s.colors[0],extraRow=0
 const add=n=>energy=Math.min(3,energy+n)
 let axes=[axis],markTime=0,stop=0,boost=0
 const addMark=(duration=5)=>{markTime=duration}
 const interrupt=duration=>{stop=duration}
 const aimLane=dest=>{
  lane=dest;lean=0;x=lane*2;axes=[dest]
  burst(castOrigin,1.1,0,16,3);burst(x,1,0,18,3)
 }
 const safeMove=()=>{
  const safe=landingLane(events,scroll,speed(),axis,direction)
  if(safe.blocked){m.unsafe=elapsed+.5;message(L('Không có làn trống','No safe landing'),.7)}
  aimLane(safe.lane)
 }
 const front=targets(2,[axis],{enemies:true})
 const marked=!!front.find(t=>t.boss||t.index===0)?.marked
 const chosen=()=>selectOne(targets(2,orderedLanes(axis,direction||m.turn),{enemies:true}),orderedLanes(axis,direction||m.turn),true)
 if(f&&[0,1,9,14,17].includes(player)){
  const prey=player===1||player===14?chosen():null
  const to=prey&&Math.abs(prey.b-axis)<=1&&(!direction||prey.b===toward)?prey.b:toward
  lane=to;axes=[to]
 }
 const hammerReturn=()=>{
  const list=targets(2,lanes)
  recallWeapon(m.weapon,elapsed,axis,list,Math.round(18*relics.dmgMult),kit.skills[0].type,spellColor)
  if(!q)effect('return',axis*.42,4)
  m.expires=0;add(1)
 }
 const prior={marks:m.marks,feathers:m.feathers,nests:m.mask,images:m.images,stored,
  guarding:m.defense>elapsed,catching:m.expires>elapsed,health}
 let reactorLock,ricochet
 const refund=(slot,seconds)=>{cds[slot]=Math.max(0,cds[slot]-seconds)}
 if(player===22){
  if(e)m.net=elapsed+3
  if(f){m.swingStart=elapsed;slideLeft=0}
  if(r){bonus=36*m.ammo;m.ammo=0}
 }
 if(player===23){
  if(q&&elapsed-m.focusAt>=1.2)bonus=14
  if(!q)axes=lanes
 }
 if(player===21){
  if(!r)m.mask|=1<<(axis+1)
  if(q&&held)axes=lanes
  if(q&&!held)addMark(4)
  if(f){
   safeMove()
   m.vaultFrom=castOrigin;m.vaultStart=elapsed
   if(held)axes=[...new Set([axis,lane])]
  }
  if(r){
   axes=lanes
   const cards=popcount(m.mask)
   if(cards===3){interrupt(1.2);s.shred=true}
   if(held)queuePower(4,.22,16+6*cards,2,'technique',0,{delay:.69,axes:lanes,pattern:{depth:2,shred:cards===3},slot:i,color:spellColor})
   else bonus=18*cards
   m.mask=0
  }
 }
 switch(player){
 case 0:
  if(q){m.expires=elapsed+2.2;extraRow=1;if(energy){bonus=16;extraRow=2}}
  if(e)refund(2,1.5)
  if(f&&m.expires>elapsed){bonus=24;s.shred=true;s.root=1.2;s.crush=true;addMark();m.expires=0;recallWeapon(m.weapon,elapsed,axes[0],[],0,s.type,spellColor)}
  if(r&&energy){axes=lanes;bonus=35;boost=23;extraRow=2;interrupt(.9);energy=0}
  break
 case 1:
  if(q){addMark();boost=12}
  if(e){refund(0,1);refund(2,1)}
  if(f){boost=18;s.root=1.3;if(m.pounce){m.pounce=false;s.cd=.48}}
  if(r){
   const prey=chosen()
   if(prey)axes=[prey.b]
   bonus=stored;boost=18;extraRow=Math.ceil(stored/12)
   if(stored>=28){axes=lanes;s.shred=true;bumpAndToast({pantherFullNukes:1})}
   if(stored)slow=Math.max(slow,1.15)
   stored=0
  }
  break
 case 2:
  if(q||f)add(1)
  if(q&&(held||flight>0)){extraRow=1;bonus=10;addMark()}
  if(q)bonus+=6*initialEnergy
  if(f)cds[0]=0
  if(e){
   if(energy)refund(2,2)
   s.heal=energy?28:14;if(energy)energy--
   const order=orderedLanes(axis,m.turn)
   const lock=selectOne(targets(3,order,{enemies:true}),order)
   reactorLock=lock
   if(lock)strikeTargets([lock],0,s.type,spellColor,{mark:5,markOnly:true})
  }
  if(r){bonus=energy*15;boost=12;if(energy===3){axes=lanes;s.shred=true;s.crush=true;extraRow=2}energy=0}
  break
 case 3:
  if(q){extraRow=1;s.crush=true;if(energy>=2)axes=lanes;else if(axis!==toward)axes.push(toward)}
  if(e){if(held&&energy){energy--;cds[2]=0;s.heal=47}else s.heal=18}
  if(f){queuePower(1,s.fly*relics.airMult,s.power+energy*12,s.type,'landing');s.power=0}
  if(r){bonus=energy*20;extraRow=energy;if(energy===3){axes=lanes;s.crush=true;interrupt(1.25)};energy=0}
  break
 case 4:
  if(q){
   if(recall){s.power=0;hammerReturn()}
   else{if(flight>0){bonus=18;extraRow=1}m.expires=elapsed+2.4;add(1)}
  }
  if(e)refund(2,2.4)
  if(f&&energy){bonus=energy*8;s.dispel=true}
  if((e||f)&&m.expires>elapsed){
   hammerReturn()
  }
  if(r){if(energy===3){axes=lanes;s.shred=true}bonus=energy*19;extraRow=energy;if(energy)interrupt(.9);energy=0}
  break
 case 5:
  m.charged=q&&held
  if(dark){
   if(q){
    if(held){s.power=170;s.crush=true}
    queuePower(2,.32,held?28:19,1,'symphony')
    if(m.rift>elapsed){
     m.echoAt=elapsed+.23
     m.echoPower=Math.round(s.power*1.35*.9*relics.dmgMult)
    }
   }
   if(e){
    m.souls=8;m.soulTime=elapsed+4;m.copiedWard=m.rift>elapsed
    queuePower(8,.5,m.copiedWard?30:16,1,'damned',.25)
   }
   if(f){m.anchor=axis;m.rift=elapsed+6}
   if(r){
    bonus=Math.min(170,Math.floor(m.until-elapsed)*10);axes=lanes
    interrupt(3);mirrorTime=1.15
   }
  }else{
   if(q){
    if(held){s.power=76;s.crush=true;addMark(3)}
    if(m.portal>elapsed)axes=[m.exit]
    add(1)
   }
   if(e){add(1);interrupt(1.8);slow=Math.max(slow,1.8)}
   if(f){
    m.anchor=axis;m.portal=elapsed+2;add(1)
    safeMove();m.exit=lane
   }
   if(r){
    bonus=energy*15;energy=0;m.wind=elapsed+2;m.windAxis=axis;axes=lanes
    queuePower(4,.4,20+initialEnergy*5,1,'wind',0,{delay:.35})
    queuePower(1,2,65+initialEnergy*20,1,'compress')
    interrupt(2)
   }
  }
  break
 case 6:
  if(!r){
   m.mask|=1<<i
   const pair=[[0,4],[2,5],[1,3]][i]
   spellColor=stones[pair[0]]
   energy=pair[1]
   for(const stone of pair)stoneSeen.add(stone)
   if(stoneSeen.size===6&&!thanosStoneRun){thanosStoneRun=1;bumpAndToast({thanosCycles:1})}
   if(q){addMark();s.root=1.4;bonus=12;extraRow=1}
   if(e){recover(15);s.transmute=true;interrupt(1);s.rows=3;axes=lanes}
   if(f){safeMove();m.vision=elapsed+4;s.dispel=true}
  }else{
   cds[0]=cds[1]=cds[2]=0;m.mask=energy=0;bonus=22;boost=26;interrupt(1);s.rows=6;axes=lanes
  }
  break
 case 7:
  if(q){bonus=m.feathers*9;addMark()}
  if(e)refund(2,2)
  if(e&&health+s.heal>maxHP)m.feathers=Math.min(3,m.feathers+1)
  if(f){s.dispel=true;m.feathers=Math.min(3,m.feathers+1);m.mask=1<<(axis+1);m.route=[axis];m.lastCenter=axis}
  if(r){
   if(m.feathers===3){axes=lanes;s.shred=true}
   bonus=14*m.feathers;extraRow=m.feathers;boost=17
   queuePower(6,.5,12+m.feathers*4,2,'ray')
   m.feathers=0;m.route=[];m.mask=0
  }
  break
 case 8:
  if(q){const predicted=axis===omenLane();add(predicted?2:1);if(predicted){extraRow=2;s.root=1.5}}
  if(e){m.vision=elapsed+4;cds[0]=0}
  if(f&&energy){axes=[...new Set([axis,omenLane()])];bonus=30;extraRow=1}
  if(r){bonus=energy*16;if(energy===3){axes=lanes;s.dispel=true;interrupt(1)};energy=0}
  break
 case 9:
  if(e)refund(2,2.5)
  if(f){s.root=1.6;bonus=m.defense>elapsed?24:12;extraRow=1;s.crush=true;addMark()}
  if(q){s.shred=true;boost=20;if(marked)extraRow=1}
  if(r){bonus=m.marks*20;if(m.marks){axes=lanes;s.crush=true;interrupt(1.15)};cds[0]=Math.max(0,cds[0]-m.marks);cds[2]=Math.max(0,cds[2]-m.marks);queuePower(1,.65,24+m.marks*8,0,'quake');m.marks=0}
  break
 case 10:
  if(detonate){
   m.overload=elapsed+.45;m.botLanes=clones.map(bot=>bot.root.position.x)
   bots=0;s.bots=0;s.power=86;s.rows=3;s.fx='overload';s.crush=true;bonus=m.storedHit;m.storedHit=0;axes=lanes
  }
  if(q&&botCast){bonus=m.storedHit;extraRow=1;m.storedHit=0}
  if(f&&botCast)safeMove()
  break
 case 11:
  if(f){s.crush=true;bonus=energy*8;add(1)}
  if(e){s.shred=true;refund(0,1.5)}
  if(q){s.root=1.6;slow=Math.max(slow,1);addMark()}
  if(r){
   bonus=energy*16
   if(energy===3){
    axes=lanes;s.shred=true
    if(warden===19||warden===2){s.crush=true;extraRow=1}
    else interrupt(.8)
   }
   energy=0
  }
  break
 case 12:
  if(!r){m.mask|=1<<i;energy=popcount(m.mask)}
  if(q){boost=14;addMark()}
  if(e&&energy>=2)cds[2]=0
  if(f){boost=18;if(marked){extraRow=1;s.shred=true}}
  if(r){
   if(energy===3){axes=lanes;s.dispel=true;bumpAndToast({moonFullCasts:1});recover(24);cds[0]=0;bonus=42;interrupt(.7)}
   m.mask=energy=0
  }
  break
 case 13:
  if(q&&(m.mask&(1<<(axis+1)))){bonus=18;s.shred=true}
  if(f){axes=lanes.filter(b=>b===axis||m.mask&(1<<(b+1)));s.root=1}
  if(q||f)m.mask|=1<<(axis+1)
  if(e){
   interrupt(m.mask?2.4:1.8);slow=Math.max(slow,1.8)
   const nest=orderedLanes(axis,m.turn).find(b=>m.mask&(1<<(b+1)))
   if(nest!==undefined){axes=[...new Set([axis,nest])];s.shred=true;m.mask&=~(1<<(nest+1));bonus=28}
  }
  energy=popcount(m.mask)
  if(r){
   axes=lanes.filter(b=>b===axis||m.mask&(1<<(b+1)))
   bonus=energy*21;extraRow=energy
   if(energy===3){cds[0]=cds[1]=cds[2]=0;interrupt(1.1)}
   m.mask=energy=0
  }
  break
 case 14:
  if(q){boost=energy*7;addMark()}
  if(f){s.shred=true;boost=18}
  if(e){s.heal=energy?38:18;if(energy){energy--;cds[0]=0}}
  if(r){if(energy>=2){axes=lanes;s.root=2}bonus=energy*15;extraRow=energy;recover(7*energy);energy=0;cds[2]=0}
  break
 case 15:
  if(q){s.root=1.5;extraRow=1;addMark()}
  if(e){refund(2,2);m.vision=elapsed+3;m.sense=elapsed+1.5}
  if(f){s.dispel=true;bonus=energy*7;boost=15;m.lastCenter=axis;m.swingAxis=axis}
  if(r){
   bonus=16*energy;extraRow=energy
   if(energy===3){axes=lanes;s.shred=true}
   if(flight>0){cds[0]=0;bumpAndToast({spideyAirResets:1})}
   energy=0
  }
  break
 case 16:
  if(q){
   bonus=6*energy
   if(flight>0)extraRow=1
  }
  if(e){interrupt(1.8);slow=Math.max(slow,1.8)}
  if(r){
   axes=lanes
   bonus=22*energy
   if([2,9,19].includes(warden))interrupt(2)
   energy=0
  }
  break
 case 17:
  if(q){
   if(marked)s.shred=true
   boost=13;addMark()
   if(rageLeft>0){extraRow=1;if(Math.abs(elapsed-m.lastClaw-1.1)<=.29)bonus+=21}
   m.lastClaw=elapsed
  }
  if(e){refund(2,2);regenLeft=4;regenTick=0;regenHeal=7;regenStep=1}
  if(f){boost=22;s.root=1.2;if(rageLeft>0)bonus=18}
  if(r){cds[2]=0;s.shred=true;m.frenzy=elapsed+5;rageLeft=5;cds[0]=0;boost=24;m.lastClaw=-10}
  break
 case 18:
  if(q){axes=[...new Set([axis,...m.images])];bonus+=energy*9}
  if(e){cds[0]=0;energy=2;imageTime=5;m.images=lanes.filter(b=>b!==axis);m.anchor=axis}
  if(f){
   const dest=m.images.find(b=>b===toward&&b!==axis)
   if(dest!==undefined)aimLane(dest)
   else safeMove()
   axes=[...new Set([axis,lane])];s.root=1.4
   m.anchor=axis;energy=Math.min(2,energy+1);imageTime=5
   m.images=[...new Set([axis,...m.images,...lanes])].filter(b=>b!==lane).slice(0,energy)
  }
  if(r){if(energy===2){axes=lanes;s.shred=true}m.weave=elapsed+1.5;bonus=energy*20+m.record;spentUnits=energy;recallTime=.62;imageTime=energy=m.record=0;freezeTime=1.5;m.images=[]}
  break
 case 19:
  if(q&&energy>=2){extraRow=1;s.shred=true}
  if(f&&energy){s.dispel=true;bonus=10*energy}
  if(q||f)add(1)
  if(e){recover(energy?32:16);if(energy){cds[0]=0;energy--;spentUnits=1;recallTime=.52}}
  if(r){
   bonus=energy*(held?28:13);extraRow=energy
   if(energy===3){axes=lanes;if(held)interrupt(1.8);else s.shred=true}
   if(held){spentUnits=energy;recallTime=1.25;energy=0}
  }
  break
 case 20:
  if(r){
   if(curVoid){m.dawn=elapsed+.58;m.saved=m.stability;s.heal=14+5*m.stability;m.stability=0}
   else{m.stability+=4;axes=lanes}
   changeForm(!curVoid)
   spellColor=formColor(20,!curVoid)
   message(curVoid?L('Bình minh','Dawn'):L('The Void thức tỉnh','Void unleashed'),1)
  }else if(curVoid){
   m.stability--
   if(e){interrupt(1.2);boost=16;if(front.some(t=>t.marked))extraRow=1}
   if(q)addMark()
   if(f){
    boost=26
    const exit=toward===axis?(axis===0?m.turn||1:0):toward
    lane=exit;axes=[axis,exit]
   }
  }else{
   if(q)addMark()
   if(e){s.heal=18;m.stability=Math.min(3,m.stability+1)}
   if(f){boost=24;if(marked)extraRow=1}
  }
  break
 }
 if(![5,10,16,20,21,22,23].includes(player)){
  technique(player,i,{...prior,axis,lanes,axes,stock:initialEnergy,flight,marked,recall,held,
   omen:omenLane(),maxHP,regen:regenLeft>0,furious:rageLeft>0,lock:reactorLock,airMult:relics.airMult,
   order:orderedLanes(axis,m.turn),skill:s,
   pulse(delay,power,coverage,pattern){
    if(!coverage.length)return
    if(pattern.ricochet){
     ricochet={delay,power,coverage,pattern}
     return
    }
    queuePower(pattern.count||1,pattern.interval||delay,power,s.type,'technique',0,{
     axes:[...new Set(coverage)],pattern,targets:pattern.targets,delay,slot:i,color:spellColor})
   }})
 }
 if(e){
  if([1,4,9,11].includes(player))m.defense=elapsed+({1:1.4,4:1.1,9:3,11:3}[player])
  if(player===8){dash=Math.max(dash,1.15);add(1)}
  if(player===12){recover(28);energy=popcount(m.mask)}
 }
 if(r){
  if(player===0)cds[2]=0
  if(player===1){addMark();cds[0]=cds[2]=0}
  if(player===3)queuePower(3,.55,18+initialEnergy*4,0,'quake')
  if(player===4)queuePower(10,.5,15+initialEnergy*4,1,'bolt')
  if(player===8)queuePower(3,.6,15+initialEnergy*4,1,'mirror')
  if(player===11)queuePower(6,.5,12+initialEnergy*3,1,'stare')
  if(player===12&&initialEnergy===3)queuePower(3,.4,22,0,'crescent')
  if(player===15){interrupt(2);queuePower(3,.35,15+initialEnergy*4,0,'waldo')}
  if(player===16)queuePower(2,.58,28+initialEnergy*8,2,'emp')
  if(player===19&&!held)queuePower(10,.5,12+initialEnergy*4,2,'swarm')
 }
 if(r&&bonus>0)showText('+'+bonus+' · '+talent(player,curVoid||dark)[0],'#ffe9a4',true)
 if(r&&bonus>0)fx.impact(x,1.5,0,spellColor,true)

 if(s.bots){
 if(charge<5){message('Doombot  ·  '+charge+L(' / 5 Rune',' / 5 runes'),.85);return}
 mastery.deploy=elapsed+.61;mastery.storedHit=0;bots=s.bots;charge=0;doomLegionsRun++;bumpAndToast({doomLegionsRunMax:doomLegionsRun});if(!training.active)trackContract('legions',doomLegionsRun)
 for(let j=0;j<3;j++)cds[j]=0
 let free=[-1,0,1].filter(v=>v!==lane)
 clones.forEach((b,j)=>{b.root.position.x=free[j]*2;burst(free[j]*2,.6,-1,32,3)})
 message('',0)

 }
 const resMult=i>0&&relics.resReady&&(s.power||s.guard)?1.35:1
 if(relics.resonance&&(s.power||s.guard))relics.resReady=i===0
 if(s.guard){
 guardCastAt=elapsed;m.guardUntil=elapsed+.38
 armour=s.time;barrier=Math.round((s.guard+(botCast?16:0))*relics.shieldMult*resMult)
 burst(x,1,0,20,2)
 }
 if(s.heal&&(player!==7||health<maxHP))recover(s.heal)
 if(s.regen){regenLeft=s.regen;regenTick=0;regenHeal=s.regenHeal||7;regenStep=s.regenStep||1}
 if(s.dash){dash=Math.max(dash,s.dash*(relics.airMult>1&&player!==11?relics.airMult:1))}
 if(s.boost){impactClock=10;footfall=0;burst(x,.17,.16,25,3.4)}
 if(s.slow)slow=Math.max(slow,s.slow)
 if(s.freeze){freezeTime=Math.max(freezeTime,s.freeze);fx.cue?.('perfect',x,1.25+Math.max(jumpLift,fly*3.47),0,0xffb036,.62)}

 if(s.fly){
 // Recasting in midair extends the flight without restarting the ascent or cutting longer flight short.
 const lift=flight>0?Math.min(.3125,flightTime-flight,flight):0
 const airDur=s.fly*relics.airMult
 if(airDur>=flight){flightTime=airDur+lift;flight=airDur;flightSource=i}
 else{flightTime=Math.max(flightTime,flight+lift)}
 burst(x,.18,0,24,4)}
 let contacts=[],trace,confirmed=!s.power&&!(player===3&&f),traveling=false,target=V(axes[0]*2,1.27,-16)
 if(s.power||s.transmute){
  const mult=(dark&&s.type===1?1.35:1)*relics.dmgMult*resMult*(surgeTimer>0?1.15:1)*(flight>0?1+relics.airPower:1)
  const raw=t=>Math.round((s.power+bonus+(t.marked?boost:0)+(botCast?2*Math.round(s.power*.35*(1+relics.botPower)):0))*mult)
  const crush=s.crush||(relics.allCrush&&(q||r))
  beamStyle=s.fx;castTime=.54;beams.forEach(b=>b.active=false)
  const erase=player===20&&(s.shadowErase||r&&!curVoid)
  const snap=player===6&&r
  const wind=doctor&&!dark&&r
  const depth=(s.rows||1)+extraRow
  let list=targets(depth,axes,{crush,dispel:s.dispel||player===3&&q||wind,bounce:player===0&&q,turn:m.turn})
  if(snap){
   let n=0
   list=list.filter(t=>t.boss||t.type!=='strike'&&++n%2===0)
  }
  const thrown=(player===0||player===4)&&q
  if(thrown){
   const turnDepth=player===4?Math.max(16,...targets(2,lanes).map(t=>t.distance+2)):16
   m.weapon=throwWeapon(elapsed,axis,player===4,list,raw,s.type,spellColor,turnDepth)
   m.weapon.ricochet=ricochet
   confirmed=false
   target.set(axis*2,1.3,-m.weapon.depth)
  }
  if(wind)target=V(axis*2,1.6,-16)
  if(s.transmute)interruptBoss(stop)
  const bind=e&&(doctor&&!dark||player===13||player===16)?1.8:player===15&&r?2:0
  const opts={
   mark:markTime,consumeMark:player===20&&curVoid&&f,dark,abyss:curVoid,
   interrupt:s.transmute?0:stop,bind:s.root||bind,slot:i,erase,snap,siphon:player===20&&(curVoid?q:r),
   transmute:s.transmute,clear:doctor&&dark&&r,pull:wind?axis:undefined,
   pierce:s.shred||doctor&&q&&held||botCast&&q||player===16&&q&&flight>0,breakArmor:s.shred||doctor&&q&&held,hunt:q||f,
   rage:player===3&&q,smash:player===3&&q,fault:player===9&&f}
  let plan=contactPlan(player,i,s.fx)
  if(player>=21){
   const [duration,contact]=castBeat(player,i,held)
   plan={delay:duration*contact,coverage:axes.slice()}
  }
  if(plan){
   opts.deferred=true;traveling=!!plan.speed
   const catchAt=player===0&&f&&m.weapon?.recall?m.weapon.returnAt+.27:undefined
   const strike=pendingContact(plan,elapsed,castOrigin,axes[0],list,{
    images:player===18?m.images.slice():null,bossY:warden>=0?bosses[warden].root.position.y:1.22,
    key:s.fx,depthRows:depth,power:s.power+bonus,boost,mult,opts,type:s.type,color:spellColor,
    bleed:rageLeft>0?15:9,crush,catchAt,height:1.3+Math.max(jumpLift,fly*3.47)})
   if(player>=21)strike.depth=59
   if(player>=22){
    strike.turn=m.turn;strike.axis=axis
    trace=strike.trace={points:[],ammo:player===22&&r?bonus/36:0}
    if(s.fx==='bankShot')trace.path=bankPath(axis,m.turn)
    trace.points=list.map(t=>tracePoint(t))
   }
   m.attacks.push(strike)
   const first=list[0]
   if(first)target.set(first.b*2,first.boss?bosses[warden].root.position.y:1.22,-first.distance)
  }
  const hitList=strikeTargets(thrown||plan?[]:list,raw,s.type,spellColor,opts)
  contacts=hitList.contacts;confirmed=!!hitList.first
  if(!wind&&hitList.first)target=hitList.first
  if(q&&player===13)queuePower(3,.45,12,3,'blade',0,{targets:list.filter(t=>t.boss||isEnemy(t.type)).map(t=>t.unit)})
  if(hitList.first)launch(target.x/2,target.y,target.z,list.some(t=>t.boss))
  if(player===20&&curVoid&&!s.transform)voidFX.touchBurst(castOrigin,1.25+Math.max(jumpLift,fly*3.47),target.x,target.y,target.z,depth)
  if(botCast&&hitList.first)for(let j=0;j<2;j++)launch(target.x/2,target.y,target.z,list.some(t=>t.boss),j+1)
 }
 if(botCast&&q&&confirmed)effect('crossfire',0,10)
 if(player===10&&i!==3&&botCast){
 for(let j=0;j<2;j++)burst(clones[j].root.position.x,1.16,-.88,10,2)
 tone(720,.25,.11,240,.075)
 }
 const finisher=r&&finisherReady()
 linkedKeys=(linkActive()&&lastSkill!==i?linkedKeys.slice(-3):'')+'QEFR'[i]
 releaseCast={id:player,i,c:spellColor,dark,alternate:curVoid||dark,abyss:player===20&&r?!curVoid:curVoid,charged:held,
  lanes:finisher?lanes:axes.length>1?axes:null,shred:s.shred,finisher}
 actionAge=0;[actionSpan,contactTime]=castBeat(player,i,curVoid||dark||player===21&&held);lastSkill=i;gesture=.57;uses[i]++
 if(!reduced){
  const icon=skills[i].querySelector('i')
  icon?.animate([{scale:'1'},{scale:'.87',offset:.23},{scale:'1.13',offset:.49},{scale:'1'}],
   {duration:Math.min(410,actionSpan*500),easing:'ease-out'})
 }
 metric('casts');training.action('cast',i)
 const runCasts=uses[0]+uses[1]+uses[2]+uses[3]
 if(runCasts>=35)bumpAndToast({bestCastsRunMax:runCasts})
 U.fxColor.value.set(spellColor);U.fxLight.value.set(target.x,Math.max(-24,target.z),i===3?1.45:1.05,i===3?.55:.85)
 // The physical prop is rendered by animateReturn. The gallery has its own loop.
 if((!traveling||player===16)&&!(q&&(player===0||player===4)))fx.trigger(player,i,s.fx,spellColor,castOrigin,1+Math.max(jumpLift,fly*3.47),target,contacts,scroll,initialEnergy,(doctor||player===19||player===21)&&held,player===21?axes:undefined,trace)
 const caption=$('caption');caption.textContent=detonate?L('Tự hủy Doombot','Doombot overload'):recall?L('Thu hồi Mjolnir','Recall Mjolnir'):skillText(player,i,curVoid||dark||player===21&&held).name
 if(finisher)caption.textContent=L('Cộng hưởng','Overdrive')+' · '+caption.textContent
 else if(linkedKeys.length>1)caption.textContent=linkedKeys.split('').join('›')+' · '+caption.textContent
 caption.getAnimations().forEach(v=>v.cancel())
 caption.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.59},{opacity:0}],{duration:i===3?1280:840})
 if([3,4,5,6,9].includes(player)&&['slam','quake','mirror','stones'].includes(s.fx))spells.trigger(i,s.fx,i===3&&player===6?0xffc646:spellColor,x,1+Math.max(jumpLift,fly*3.47),target)
 if(!recall)cds[i]=cdMax[i]=(botCast&&i<3?1:player===17&&i===0&&rageLeft>0?1.1:s.cd)*relics.cdMult
 if(!reduced)skills[i].querySelector('svg').animate([
  {transform:'scale(1.18,.82)'},{transform:'scale(.92,1.2)',offset:.32},{transform:'scale(1)'}
 ],{duration:310})
 if(dark&&r)switchSorcery(false)
 if(finisher)queuePower(1,player===21?actionSpan*contactTime+.092:.48,36,s.type??0,'overdrive',0,{color:spellColor})
 if(curVoid&&!r&&m.stability<=0){
  changeForm(false);cds[3]=cdMax[3]=12
  message(L('Mất kiểm soát · Trở về','Control lost · Reverted'),1)
 }
 effect(detonate?'overload':recall?'return':'skill'+i,axis*.42,dark?22:curVoid?21:player,actionSpan*contactTime,confirmed,held,!!(dark||curVoid))
 display()
}
function damage(type,boss=-1,stone=-1,slot=0,attacker=null){
 if(training.active&&!(barrier>0&&armour>0))return
 if(onBike())return
 const hazard={bossKind:boss,stone,slot}
 const shot=type==='strike',projectile=shot&&isProjectile(hazard)
 const ground=shot&&isHole(hazard)
 const source=shot&&warden>=0&&boss===warden?{boss:true,unit:mastery.boss,b:bossLane()}:attacker
 if(player===22&&mastery.net>elapsed&&projectile&&mastery.ammo<3){
  mastery.net=0;mastery.ammo++
  effect('webCatch',x*.3,player,1);fx.impact(x,1.1,0,0xc1edff)
  return
 }
 if(slideLeft>0&&type==='gate')return
 if(player===5&&!mastery.corrupt&&mastery.portal>elapsed&&projectile&&[mastery.anchor,mastery.exit].includes(currentLane())){
  mysticStrike(enemyStats.strike[1],currentLane(),false,'counter',source);return
 }
 if(jumpLift>1.23&&['wall','fiend','mimic','crawler','scorpion'].includes(type))return
 if(grace>0||dash>0||flight>0&&(ground||!shot&&!['wall','gate','wyvern','drone','wisp','oracle'].includes(type)))return
 if(ground&&jumpLift>1)return
 if(player===18&&energy&&imageTime>0&&(!shot||projectile)){
  mastery.images.pop()
  mastery.record=type==='strike'?40:24
  energy--;if(!energy)imageTime=0
  bumpAndToast({lokiDecoys:1})
  fx.impact(x,1.16,0,0x80ff89);burst(x,1.12,0,24,3.5)
  showText(L('Ảo ảnh thế mạng','Double intercepted'),'#adffac',true);effect('block',0,player);return
 }
 let raw=enemyStats[type][1]+Math.min(18,Math.floor(level/2))
 const elem=type==='strike'?kits[boss].skills[slot].type:enemyStats[type][2]
 if(type==='strike')raw=Math.round(raw*difficulty.damage*(slot===3?1.2:slot===2?.88:1))
 let points=dealt(raw,elem,player)
 if(mastery.defense>elapsed){
  if(player===1){stored=Math.min(34,stored+points);mastery.defense=0;registerPerfect('guard');return}
  if(player===4){mastery.defense=0;energy=Math.min(3,energy+1);mysticStrike(Math.round(points*1.6),lane,false,'counter',source);registerPerfect('guard');return}
  if(player===9)points=Math.max(1,Math.round(points*.35))

 }
 if(player===5&&mastery.corrupt&&mastery.souls&&mastery.soulTime>elapsed){
  const absorbed=Math.round(points*.5)
  points-=absorbed
  mysticStrike(Math.round(absorbed*1.35),lane,true,'counter',source)
  if(!points)return
 }
 if(player===20&&!voidForm)points=Math.max(1,Math.round(points*.65))
 if(barrier>0&&armour>0&&!ground){
 const timedGuard=elapsed-guardCastAt<=.38+relics.perfectWindow
 const used=Math.min(points,barrier)
 if(player===0&&timedGuard)energy=1
 if(player===16&&used>0)energy=Math.min(3,energy+1)
 if(player===10){mastery.guarded=elapsed+.31;if(bots>0)mastery.storedHit=Math.min(38,mastery.storedHit+used)}
 points-=used;barrier-=used
 if(used>0)training.action('guard')
 if(!barrier)armour=0
 burst(x,1,0,27,4);effect('block',0,player)
 if(timedGuard&&used>0)registerPerfect('guard')
 if(!points){showText(L('Đã đỡ ','Blocked ')+used,'#afffff',true);return}
 }
 if(player===19&&mastery.backup&&energy>0&&points>=health){
  mastery.backup=false;mastery.reboot=elapsed+.57
  spentUnits=energy;energy=0;recallTime=.51;health=32;grace=1;streak=0
  bumpAndToast({ultronBackups:1})
  fx.impact(x,1.16,0,0xff2144,true);burst(x,.83,0,36,4)
  showText(L('Chuyển ý thức · 32 HP','Backup online · 32 HP'),'#ff9999',true);effect('skill1',0,19);return
 }
 if(training.active)return
 if(points>=health&&relics.revives>0){
  relics.revives--;renderRelicPills($('hudRelics'),relics)
  health=Math.max(1,Math.round(maxHP*.4));grace=1.5;streak=Math.max(1,streak)
  markAndToast('feats','phoenix_rise')
  fx.cue?.('relic',x,1.1,0,0xffaa3b,.7);burst(x,1,0,38,4.5)
  showText(L('HỒI SINH PHƯỢNG HOÀNG','PHOENIX REBIRTH'),'#ffd47a',true);effect('relic');return
 }
 if(warden>=0)noHitBoss=false
 if(player===11&&mastery.defense>elapsed&&!ground){mysticStrike(16,currentLane(),false,'counter',source);energy=Math.min(3,energy+1)}
 if(player===17)regenLeft=regenTick=0
 if(player===3){energy=Math.min(3,energy+1);mastery.expires=elapsed+5}
 if(player===15)energy=0
 damageTakenRun=true
 lastDamageCause=type
 fx.impact(x,1.1,0,0xff5e43);health=Math.max(0,health-points);restTime=0;grace=.84;streak=0
 if(player===5&&mastery.corrupt&&health<.15*maxHP)switchSorcery(false)
 showText('−'+points+' HP','#ff9e83',true);impactClock=0;effect('hurt',0,player)
}
function clearStrikes(){
 for(const e of events){
 for(let j=e.type.length-1;j>=0;j--)if(e.type[j]==='strike')removeMember(e,j)
 }
}
function addBoss(){
 mastery.stagger=mastery.exposed=0;mastery.boss={mark:0}
 warden=trial()?practice:onDeck();if(!trial()&&!rushMode)bossNum++
 difficulty=pressure(trial()||rushMode?1:1+Math.floor((bossNum-1)/route.length))
 bossPhase2=false;noHitBoss=true;usedEThisBoss=false
 const rushHpMult=rushMode?.92+rushStage*.1:difficulty.health
 bossLife=bossMax=Math.round(hpBoss[warden]*rushHpMult)
 bossTimer=bossLimit=Math.round((warden===10&&!trial()&&!rushMode?data[route[(bossNum-1)%route.length]][5]:data[warden][5])*(1+(difficulty.health-1)*.3));attackId=0;stoneIndex=0;hit=0
 nextBoss=trial()||rushMode?Infinity:bossOrder(bossNum)
 bosses[warden].root.position.set(0,5,-20)
 message(attack(warden),1.18);beatAt=elapsed+.45;beat=0;effect('entry',0,warden)
}
// Snapshot a lane at wind-up. A decoy absorbs its own shot even if the player
// swaps lanes before impact. Never redirect a missed shot to the real hero.
function lockTargets(e,roll=Math.random){
 if(e.locks||!bots||player!==10||!e.bad.length)return
 if(e.range&&e.at-scroll<e.range*.68)return
 const bossStrike=e.type.includes('strike')
 if(bossStrike){
  // A decoy can attract a projectile, never a sweep, pit or lightning strike.
  if(!isProjectile(e))return
  const n=e.type.indexOf('strike')
  // Boss attacks converge on one silhouette instead of blanketing the road.
  e.bad=[e.bad[n]];e.type=['strike'];e.lives=[e.lives[n]]
 }
 const units=[lane,...lanes.filter(b=>b!==lane)]
 const free=[0,1,2],aim={}
 for(let j=0;j<e.type.length;j++){
  if(e.type[j]==='gate'||e.type[j]==='wall')continue
  const id=free.splice(Math.floor(roll()*free.length),1)[0]
  const target=units[id]
  const other=e.bad.indexOf(target)
  if(other!==-1)e.bad[other]=e.bad[j]
  e.bad[j]=target;aim[target]=id
 }
 if(!Object.keys(aim).length)return
 if(e.bad.includes(e.safe)){
  const valid=lanes.filter(b=>!e.bad.includes(b))
  e.safe=valid.includes(0)?0:valid[0]
 }
 e.locks=aim
 if(e===events[events.length-1])nextSafe=e.safe
}
function resolveThreat(e){
 if(onBike())return
 const danger=e.bad.findIndex(b=>Math.abs(2*b-x)<=1.01)
 let decoy
 for(const b of e.bad){
  const id=bots&&e.locks?.[b]
  if(id>0){
   decoy=id
   burst(2*b,1+3*fly,-.86,18,3.4)
   tone(180,.17,.16,860,.02)
  }
 }
 if(danger!==-1&&!(bots&&e.locks?.[e.bad[danger]]>0)){
  if(members(e)[danger].bind>elapsed)return
  if(player===15&&dash>0&&dash>=1.16&&!e.perfectClaimed){e.perfectClaimed=true;registerPerfect('dodge')}
  const type=e.type[danger]
  const attacker=isEnemy(type)?{row:e,type,b:e.bad[danger],unit:members(e)[danger],index:0}:null
  damage(type,e.bossKind,e.stone,e.slot,attacker)
 }else if(decoy&&bots){
  mastery.storedHit=Math.min(38,mastery.storedHit+12)
  bumpAndToast({doomBotBlocks:1})
  showText('Doombot '+decoy+L(' đỡ đòn',' blocked'),'#96ffc7',true)
 }
}
function planStrike(e){
 e.aimed=true;e.bossKind=warden;e.stone=attackId++%6
 // Commit to the player's lane once. Travel follows road distance, including time stops.
 e.origins={}
 e.range=Math.max(.01,(e.at??scroll+speed()*1.5)-scroll)
 e.slot=[0,2,1,3][(attackId-1)%4]
 const first=lane
 e.safe=first===0?(e.safe||((attackId+warden)%2?1:-1)):0
 const second=-first-e.safe
 if(e===events[events.length-1])nextSafe=e.safe
 let doubled=bossPhase2||warden===18&&attackId%3===0||warden===19&&attackId%2===0||warden===11&&attackId%3===0||[13,15,16].includes(warden)&&attackId%2===0||(warden===2&&attackId%2===1)||warden===5||warden===10||warden===6&&[1,2,4].includes(e.stone)
 let extra=doubled||warden>=3||attackId%3===0
 e.bad=extra?[first,second]:[first]
 e.type=extra?['strike',doubled?'strike':attackId%2?'wall':'fiend']:['strike']
 e.lives=e.type.map(v=>enemyStats[v][0])
}
// Only the rider accelerates. The run clock, cooldowns and boss clock stay in real seconds.
const magneticFlight=()=>flight>0&&(player===16||player===10&&bots>0)
const onBike=()=>player===11&&dash>0
const throttle=()=>onBike()?clamp(Math.min(dash,kit.skills[2].dash-dash)*7):0
function speed(){
 const road=trial()?12.5:tempo.speed
 return road*difficulty.pace*(onBike()?kit.skills[2].boost:1)*(surgeTimer>0?1.24:1)
}
function update(dt){
 training.tick(dt)
 if(training.active&&(training.step===2||training.step===3)&&!events.some(e=>e.type.includes('strike')))prepareTrainingStrike()
 // Split at dismount so a hazard just before the boundary is still protected.
 if(onBike()&&dt>dash+1e-8){
  const rest=dt-dash
  update(dash)
  if(mode==='play')update(rest)
  return
 }
 const riding=onBike()
 if(!trial()&&!training.active)tempo.step(dt,elapsed,warden>=0,bossPhase2)
 const trackDt=Math.max(0,dt-freezeTime)
 const thawing=freezeTime>0&&freezeTime<=dt+1e-8
 slideLeft=Math.max(0,slideLeft-dt)
 worldTime+=trackDt*(reduced?.23:1)*(slow>0&&!riding?.57:1)
 timeStopFX+=((player===5&&mastery.vision>elapsed?1:0)-timeStopFX)*Math.min(1,dt*8)
 surgeTimer=Math.max(0,surgeTimer-dt);perfectWindowCd=Math.max(0,perfectWindowCd-dt)
 freezeTime=thawing?0:Math.max(0,freezeTime-dt);recallTime=Math.max(0,recallTime-dt)
 mirrorTime=Math.max(0,mirrorTime-dt*1.15);stepWarp=Math.max(0,stepWarp-dt*4.5)
 if(imageTime>0){imageTime=imageTime<=dt+1e-8?0:imageTime-dt;if(!imageTime&&player===18){energy=0;mastery.images=[]}}
 if(thawing&&player===18){energy=1;imageTime=5;mastery.images=[currentLane()===0?1:0]}
 const paceSpeed=speed()*trackDt*(slow>0&&!riding?.57:1)
 elapsed+=dt;scroll+=paceSpeed
 if(player===5&&!practiceEnd)tickSorcery(dt)
 for(const hold of holds.values()){
  const progress=clamp((performance.now()-hold.start)/hold.delay)
  skills[hold.i].style.setProperty('--held',Math.round(progress*100)+'%')
  if(progress>=1&&!hold.charged){
   hold.charged=true
   if(player===21)skills[hold.i].lastChild.textContent=skillText(21,hold.i,true).short
   effect('charge',currentLane()*.4,activeVoice(),0,true,false,true)
   if(player===5&&hold.i===3&&readyDarkhold())cast(3,true)
  }
 }
 if(!practiceEnd){updateWeapon();tickContacts();tickPowerIdentity()}
 if(player===3&&energy&&mastery.expires<=elapsed){energy--;mastery.expires=elapsed+2}
 voidFX.step(dt,paceSpeed)
 displayWorld()
 strideClock+=trackDt*cadence[player]*(9.1+.298*speed())*(slow>0?.71:1)
 footfall=Math.max(0,footfall-dt*3.42);impactClock+=dt;actionAge+=dt
 gesture=Math.max(0,gesture-dt);slow=Math.max(0,slow-dt);dash=dash<=dt+1e-8?0:dash-dt
 if(warden<0&&scroll>=nextBoss-42)getBoss(trial()?practice:onDeck())
 if(scroll>=nextBoss&&warden<0)addBoss()
 if(warden>=0){
 bossTimer-=trackDt
 if(bossTimer<=0){
 clearStrikes();warden=-1;bossPhase2=false;message(L('Boss đã rút lui','Boss escaped'),1)
 if(trial()||rushMode)practiceEnd=.77
 }
 else if(!freezeTime&&elapsed>=mastery.stagger)for(const e of events)if(!e.locks&&!e.aimed&&e.at-scroll>speed()*.78&&e.at-scroll<speed()*Math.min(1.62,difficulty.warning))planStrike(e)
 }
 if(bots>0)for(const e of events){
  const eta=(e.at-scroll)/speed()
  if(eta>.74&&eta<difficulty.warning&&(warden<0||e.aimed))lockTargets(e)
 }
 const marked=events.find(e=>e.bossKind===6&&e.type.includes('strike'))
 if(marked)stoneIndex=marked.stone
 if(practiceEnd>0){
 practiceEnd-=dt
 if(practiceEnd<=0){endRun();return}
 }
 if(player===17&&!practiceEnd){
  rageLeft=Math.max(0,rageLeft-dt)
  restTime+=dt
 }
 if(!practiceEnd){
  if(regenLeft>0){
   regenTick+=dt
   regenLeft=Math.max(0,regenLeft-dt)
   const interval=regenStep||1,healAmt=regenHeal||7
   if(regenTick>=interval-1e-7){
    regenTick-=interval
    if(health<maxHP){
     if(player===5){
      const gain=Math.min(maxHP-health,healAmt)
      health+=gain;showText('+'+gain+' HP','#85ffab',true)
      burst(x,1+Math.max(jumpLift,fly*3.47),0,18,2.2)
      tone(740,.28,.075,1108)
     }else recover(healAmt)
    }
   }
   if(regenLeft<1e-7){regenLeft=0;regenTick=0}
  }else if(player===17&&restTime>=3&&health<maxHP){
   regenTick+=dt
   if(regenTick>=1-1e-7){regenTick-=1;health=Math.min(health+2,maxHP);showText('+2 HP','#8affb5',true)}
  }else regenTick=0
 }
 if(Math.floor(scroll/180)+1>level){level++;if(warden<0&&!trial()){message(L('Chặng ','Stage ')+level,1.1);bell(146)}}
 lean+=(clamp((lane*2-x)*2,-1,1)-lean)*Math.min(1,dt*14)
 const oldX=x
 x+=clamp(lane*2-x,-dt*10.8,dt*10.8)
 if(flight>0&&(player===7||player===15)){
  for(const b of lanes)if((oldX-2*b)*(x-2*b)<=0&&x!==oldX&&oldX!==b*2&&mastery.lastCenter!==b){
   mastery.lastCenter=b
   if(player===15)energy=Math.min(3,energy+1)
   else if(mastery.feathers&&!(mastery.mask&(1<<(b+1)))){
    mastery.mask|=1<<(b+1);mastery.feathers=Math.min(3,mastery.feathers+1);mastery.route.push(b)
   }
  }
 }
 // Smooth only the camera. Collision and input still use the exact lane position.
 followX+=(x-followX)*(1-Math.exp(-15*dt))
 for(let j=0;j<4;j++)cds[j]=Math.max(0,cds[j]-dt*difficulty.haste)
 grace=Math.max(0,grace-dt);armour=Math.max(0,armour-dt);if(!armour)barrier=0;bots=bots>dt+.000001?bots-dt:0;if(flight>0&&flight<=dt){footfall=1;if(player!==20)effect('land',0,player);fx.impact(x,.15,0,formColor(player,voidForm||mastery.corrupt),player===3);if(player===3){effect('stomp');burst(x,.23,0,32,4)}if(relics.landShock)emitLandingShockwave()};flight=Math.max(0,flight-dt);if(!flight)flightSource=-1
 castTime=Math.max(0,castTime-dt);hit=Math.max(0,hit-dt)
 fly=clamp(Math.min(flightTime-flight,flight)*3.2)
 fly=fly*fly*(3-2*fly)
 if(player===15&&flight>0)fly=Math.sin(Math.PI*flight/flightTime)
 if(player===3&&flight>0){const u=flight/flightTime;fly=4*u*(1-u)}
 if(jumpLeft>0){
 jumpLeft=Math.max(0,jumpLeft-dt)
 const u=jumpLeft/.78
 jumpLift=8.88*u*(1-u)
 if(!jumpLeft&&!flight&&mastery.swingStart===undefined){footfall=1;if(player!==20)effect('land',0,player);fx.impact(x,.1,0,formColor(player,voidForm||mastery.corrupt));if(relics.landShock)emitLandingShockwave()}
 }
 if(player===22&&mastery.swingStart!==undefined){
  const u=clamp((elapsed-mastery.swingStart)/castBeat(22,2)[0])
  jumpLift=Math.max(jumpLeft?jumpLift:0,2.32*Math.sin(Math.PI*u)**.8)
  if(u===1){jumpLift=0;delete mastery.swingStart;footfall=1;effect('land',0,player)}
 }
 if(bufferJump>0){
  if(!jumpLeft&&!flight)jump()
  else bufferJump=Math.max(0,bufferJump-dt)
 }
 for(let i=0;i<4;i++)if(bufferSkills[i]>0){
  if(cds[i]<=.0001){bufferSkills[i]=0;cast(i,queuedCharge[i])}
  else bufferSkills[i]=Math.max(0,bufferSkills[i]-dt)
 }
 messageTime-=dt;if(messageTime<=0)$('toast').textContent=''
 populate();soundStep()
 while(events[0]&&events[0].at<=scroll){
 let e=events.shift()
 let zone=e.type.indexOf('strike')
 if(zone>=0)effect('strike',e.bad[zone]*.68,e.bossKind)
 const grabRange=relics.magnet?2.4:.99
 const pickupLane=e.pickupLane??e.safe
 const caught=Math.abs(2*pickupLane-x)<grabRange||magneticFlight()
 if(caught){
 score++;metric('runes');bounty+=Math.round(100*multiplier()*relics.bountyMult);streak++;peak=Math.max(peak,streak)
 if(relics.runeShield>0&&streak%4===0){barrier+=relics.runeShield;armour=Math.max(armour,3)}
 if(player===16&&flight>0){
  energy=Math.min(3,energy+1)
  cds[0]=Math.max(0,cds[0]-.45)
 }
 if(player===10&&charge<5){
 charge++
 if(charge===5){message(L('Doombot sẵn sàng','Legion ready'),1);tone(523,.54,.18,1046)}
 }
 if(e.medkit){if(health===maxHP){bounty+=Math.round(45*relics.bountyMult);message(L('Đầy máu   +45','Full health   +45'),.68)}else recover(24)}
 if(e.goldOrb){
  for(let j=0;j<4;j++)if(cds[j]>0)cds[j]=Math.max(0,cds[j]-1.8)
  if(player===10&&charge<5)charge=Math.min(5,charge+2)
  bounty+=Math.round(180*relics.bountyMult)
  fx.cue?.('gold',2*pickupLane,1.2,0,0xffd24d,.58);effect('gold',pickupLane*.35)
  showText(L('QUÁ TẢI HOÀNG KIM · -1.8s CD','GOLD OVERCHARGE · -1.8s CD'),'#ffe17a',true)
  bumpAndToast({goldOrbs:1})
 }
 if(e.rushGate){
  surgeTimer=3.2;bounty+=Math.round(150*relics.bountyMult)
  fx.cue?.('surge',2*pickupLane,1.0,0,0x7fe8ff,.56);effect('surge',pickupLane*.35)
  showText(L('CỔNG TĂNG TỐC · 3.2s','SURGE GATE · 3.2s'),'#8af0ff',true)
  bumpAndToast({surgeGates:1})
 }
 burst(2*pickupLane,1.18+Math.max(jumpLift,fly*2.91),0,14,2.6)
 bell([294,330,392,440,494,587,660,784][(score-1)%8])
 }else if(!riding)streak=0
 if(!practiceEnd){
  if(riding){
   // No enemy/strike effects, hit stun, shield loss or forced movement while mounted.
   if(e.bad.some(l=>Math.abs(2*l-x)<=1.01)){
    fx.impact(x,.26,0,0xff7523);burst(x,.22,0,13,2.2)
   }
  }else resolveThreat(e)
 }
 }
 if(!trial()&&!rushMode){
  if(!hitChain24&&peak>=24){hitChain24=1;bumpAndToast({bestChainMax:peak})}
  if(!hitChain48&&peak>=48){hitChain48=1;bumpAndToast({bestChainMax:peak})}
  if(!hit1200&&scroll>=1200){hit1200=1;bumpAndToast({bestMetersMax:Math.floor(scroll)})}
  if(!hit3600&&scroll>=3600){hit3600=1;bumpAndToast({bestMetersMax:Math.floor(scroll)})}
  if(!hit25k&&total()>=25000){hit25k=1;bumpAndToast({bestScoreMax:total()})}
  if(!hit60k&&total()>=60000){hit60k=1;bumpAndToast({bestScoreMax:total()})}
  if(!unscathed600Done&&!damageTakenRun&&scroll>=600){unscathed600Done=true;markAndToast('feats','unscathed_600')}
 }
 if(health<=0)endRun()
 else if(elapsed-checkpoint>=10){checkpointRun();checkpoint=elapsed}
}
function syncPips(){
 let count=0,cap=0
 if(player===10){cap=5;count=charge}
 else if([2,8,11,12,13,14,15,16,19].includes(player)){cap=3;count=energy}
 else if(player===18){cap=2;count=energy}
 else if(player===6){cap=6;count=popcount(mastery.mask)*2}
 else if(player===0||player===4||player===5){cap=player===4?3:player===5?3:1;count=energy;if(player===5&&mastery.corrupt){cap=8;count=mastery.souls}}
 else if(player===1){cap=3;count=stored>0?Math.min(3,Math.ceil(stored/12)):0}
 else if(player===3){cap=3;count=energy}
 else if(player===7||player===9){cap=3;count=player===7?mastery.feathers:mastery.marks}
 else if(player===17){cap=2;count=rageLeft>0||regenLeft>0?2:restTime>=3?1:0}
 else if(player===22){cap=3;count=mastery.ammo}
 else if(player===21){cap=3;count=popcount(mastery.mask)}
 else if(player===20){cap=voidForm?7:3;count=mastery.stability}
 const bits=player===21||player===6||player===12||player===13?mastery.mask:0
 const key=count+':'+cap+':'+bits
 if(key===lastPipKey)return
 lastPipKey=key
 $('pips').hidden=!cap
 for(let i=0;i<pipNodes.length;i++){
  const p=pipNodes[i]
  p.hidden=i>=cap
  const lit=bits?!!(bits&(1<<(player===6?i>>1:i))):i<count
  p.className=lit?(count===cap?'pip max':'pip on'):'pip'
 }
}
function display(){
 const shown=clock(elapsed)
 if($('elapsed').textContent!==shown)$('elapsed').textContent=shown
 const curTotal=total(),curLang=language()
 if(curTotal!==lastClockTotal||curLang!==lastLang){lastClockTotal=curTotal;lastLang=curLang;$('clock').textContent=curTotal.toLocaleString(curLang==='vi'?'vi-VN':'en-US')}
 writeLabel($('meters'),trial()?L('ĐẤU TẬP','PRACTICE'):rushMode?L('ĐẤU LIÊN HOÀN ','BOSS RUSH ')+Math.min(rushStage+(warden>=0?1:0),rushQueue.length)+' / '+rushQueue.length:Math.floor(scroll)+L(' M · VÒNG ',' M · ROUND ')+difficulty.round)
 $('upcoming').hidden=trial()||warden>=0
 if(!trial()&&warden<0)writeLabel($('upcoming'),names[onDeck()]+' · '+Math.max(0,Math.ceil(nextBoss-scroll))+' m')
 writeLabel($('count'),score)
 writeLabel($('combo'),streak?'×'+multiplier()+'  ·  '+streak+L(' LIÊN TIẾP',' CHAIN'):'')
 writeLabel($('hpnum'),health+' / '+maxHP+(barrier?' +'+Math.ceil(barrier):''))
 const hpW=(health/maxHP*100).toFixed(2)+'%',hpBg=health<maxHP*.3?'#ff626c':'var(--accent)'
 if(hpW!==lastHpW){$('hpfill').style.width=lastHpW=hpW}
 if(hpBg!==lastHpBg){$('hpfill').style.background=lastHpBg=hpBg}
 writeLabel($('trait'),traitLabel())
 let buffTxt=''
 if(flight>0)buffTxt=L('Bay ','Flight ')+flight.toFixed(1)+'s'
 if(armour>0)buffTxt+=(buffTxt?' · ':'')+L('Khiên ','Guard ')+armour.toFixed(1)+'s'
 if(onBike())buffTxt+=(buffTxt?' · ':'')+L('×4,5 · Miễn nhiễm ','4.5× · Immune ')+dash.toFixed(1)+'s'
 else if(dash>0)buffTxt+=(buffTxt?' · ':'')+(player>=11?L('Né ','Evade ')+dash.toFixed(1)+'s':L('Dịch chuyển','Phase'))
 if(slow>0)buffTxt+=(buffTxt?' · ':'')+L('Làm chậm','Slow time')
 if(surgeTimer>0)buffTxt+=(buffTxt?' · ':'')+L('Tăng tốc ','Surge ')+surgeTimer.toFixed(1)+'s'
 writeLabel($('buff'),buffTxt)
 syncPips()
 const starCount=stars.children.length
 for(let i=0;i<starCount;i++){const s=stars.children[i],v=i<score%13;if(s.visible!==v)s.visible=v}
 $('boss').hidden=warden<0
 const warning=events.find(row=>row.bossKind===warden&&row.type.includes('strike'))
 hub.showDanger(warning,warning?(warning.at-scroll)/speed():0)
 const guideThreat=events.find(row=>row.bossKind===warden&&row.type[row.bad.indexOf(lane)]==='strike'&&!(bots&&row.locks?.[lane]>0))
 const currentKit=activeKit(player,player===20?voidForm:mastery.corrupt)
 combatGuide.update({elapsed,speed:speed(),recovering:!trial()&&tempo.recovering,phase2:bossPhase2,training:training.active,
  seconds:guideThreat?(guideThreat.at-scroll)/speed():Infinity,threat:!!guideThreat,
  guard:currentKit[1],mobility:currentKit[2],guardReady:cds[1]<=0,mobilityReady:cds[2]<=0,
  hole:guideThreat&&isHole(guideThreat),lightning:guideThreat&&isLightning(guideThreat)})
 if(warden>=0){
 writeLabel($('boss').firstElementChild,names[warden]+' · '+bossLife+'/'+bossMax+' · '+Math.ceil(bossTimer)+'s')
 $('bossElem').hidden=false
 const incoming=events.find(row=>row.bossKind===warden&&row.type.includes('strike'))
 const elemTxt=incoming?skillText(warden,incoming.slot,false).name:L('Kháng ','Res ')+category(resist[warden])+(bossPhase2?' · P2':'')
 if(elemTxt!==lastElemTxt){lastElemTxt=elemTxt;$('bossElem').textContent=elemTxt}
 const lanesView=$('bossLanes')
 lanesView.hidden=!incoming
 if(incoming){
  for(let j=0;j<3;j++){
   const n=incoming.bad.indexOf(j-1)
   const mark=n<0?'':bots&&incoming.locks?.[j-1]>0?'intercept':incoming.type[n]==='strike'?'cast':'blocked'
   const tile=lanesView.children[j]
   if(tile.className!==mark){
    tile.className=mark
    tile.textContent=mark==='cast'?'!':mark==='blocked'?'×':mark==='intercept'?'◇':''
   }
  }
 }
 $('boss').classList.toggle('phase2',bossPhase2)
 const bw=(bossLife/bossMax*100).toFixed(2)+'%'
 if(bw!==lastBossW){$('boss').lastElementChild.style.width=lastBossW=bw}
 $('boss').style.setProperty('--boss','#'+(warden===6?stones[stoneIndex]:colors[warden]).toString(16).padStart(6,'0'))
 $('gemRow').hidden=warden!==6
 if(warden===6)for(let i=0;i<gemDots.length;i++)gemDots[i].classList.toggle('chosen',i===stoneIndex)
 }
 $('jump').classList.toggle('lift',!!(flight||jumpLeft))
 let active=player===18?[0,imageTime,dash,freezeTime]:player===19?[0,armour,flight,recallTime&&lastSkill===3]:player===17?[0,regenLeft,dash,rageLeft]:player===5?[castTime,Math.max(armour,mastery.souls?mastery.soulTime-elapsed:0),Math.max(dash,mastery.rift-elapsed),Math.max(mastery.ritual,mastery.wind-elapsed)]:player>=11?[0,player===15?dash:armour,Math.max(player===15?0:dash,flight),0]:[castTime,armour,Math.max(dash,flight),bots]
 skills.forEach((el,i)=>{
 const legion=player===10&&i===3
 const snap=player===6&&i===3
 const returning=i===0&&mastery.weapon&&!(player===4&&mastery.expires>elapsed)
 const locked=mastery.ritual>0||legion&&charge<5&&!bots||snap&&mastery.mask!==7
 const recast=player===5&&i===2&&(mastery.portal>elapsed||mastery.rift>elapsed)||legion&&bots>0||player===4&&i===0&&mastery.expires>elapsed
 const cooldown=!recast&&cds[i]>.0001
 const progress=recast?1:cooldown?1-cds[i]/cdMax[i]:legion?charge/5:1
 const pPct=Math.round(100*progress)+'%'
 if(skillCache.prog[i]!==pPct){skillCache.prog[i]=pPct;el.style.setProperty('--progress',pPct)}
 const isBusy=!!(cooldown||locked||returning)
 const enhanced=player===21?i===3&&mastery.mask===7:player===5?mastery.corrupt?mastery.rift>elapsed&&i<2:i===3&&readyDarkhold():
  player===10?bots>0:player===0?i===2&&mastery.expires>elapsed||energy&&i!==1:
  player===3&&i===1?energy>0:player===1&&i===2?mastery.pounce:
  player===17&&i===0?rageLeft>0:player===2&&i===0?flight>0:
  i===3&&(player===7?mastery.feathers===3:player===9?mastery.marks===3:player===1?stored>0:energy>=3)
 const finisher=i===3&&!isBusy&&finisherReady()
 const chain=linkedKeys.slice(-2)
 const follow=linkActive()&&chain.length===2&&!chain.includes('R')&&i<3&&!chain.includes('QEF'[i])
 el.classList.toggle('linkHint',!isBusy&&(follow||finisher))
 el.classList.toggle('queued',bufferSkills[i]>0)
 el.classList.toggle('queueReady',!locked&&!returning&&cooldown&&cds[i]<=castWindow)
 el.classList.toggle('enhanced',(!!enhanced||finisher)&&!isBusy)
 el.classList.toggle('ultimate',i===3&&!isBusy)
 if(player===5&&i===3&&!mastery.corrupt){
  const branch=readyDarkhold()?'◉':holds.size&&[...holds.values()].some(h=>h.i===3)?'⊘':'≈'
  if(el.dataset.branch!==branch)el.dataset.branch=branch
 }else if(el.dataset.branch)delete el.dataset.branch
 if(skillCache.busy[i]!==isBusy){skillCache.busy[i]=isBusy;el.classList.toggle('busy',isBusy);el.setAttribute('aria-disabled',String(isBusy))}
 const isAct=recast||(player>=11?gesture>0&&lastSkill===i||active[i]>0:active[i]>0)||legion&&!locked
 if(skillCache.act[i]!==isAct){skillCache.act[i]=isAct;el.classList.toggle('active',isAct)}
 const bTxt=finisher?'✦':mastery.ritual>0?'…':returning&&!cooldown?'↩':recast?(legion?L('Nổ','Blast'):L('Gọi','Call')):snap&&locked?2*popcount(mastery.mask)+'/6':locked?(bots?Math.ceil(bots)+'s':charge+'/5'):cooldown?(cds[i]<1?(Math.ceil(cds[i]*10)/10).toFixed(1):Math.ceil(cds[i])):''
 if(skillCache.badge[i]!==bTxt){skillCache.badge[i]=bTxt;skillBadges[i].textContent=bTxt}
 })
 const pBg=mastery.unsafe>elapsed?'radial-gradient(transparent 56%,#ff361166)':grace?'radial-gradient(transparent 39%,rgba(238,70,19,'+grace*.52+'))':player===5&&mastery.vision>elapsed?'radial-gradient(transparent 52%,rgba(255,153,42,.18))':armour?'radial-gradient(transparent 55%,color-mix(in srgb,var(--accent) 22%, transparent))':''
 if(pBg!==lastPulseBg){lastPulseBg=pBg;$('pulse').style.background=pBg}
}
function openDraft(){
 if(draftOpen||!pendingDraft)return
 cancelHolds()
 pendingDraft=false
 draftChoices=rollBlessings(relics,3,player)
 renderDraftCards($('draftGrid'),draftChoices,pickBlessing,player)
 draftOpen=true;$('draftModal').hidden=false;sound?.coast()
 effect('relic')
 $('draftGrid').firstElementChild?.focus()
}
function pickBlessing(b){
 if(!draftOpen||!b)return
 draftOpen=false;$('draftModal').hidden=true
 applyBlessing(relics,b,{addMaxHp(n){maxHP+=n;health=Math.min(maxHP,health+n)},heal:recover},player)
 renderRelicPills($('hudRelics'),relics)
 const uniqRelics=new Set(relics.owned).size
 bumpAndToast({maxRelicsMax:uniqRelics})
 fx.cue?.('relic',x,1.2,0,0xd69cff,.65)
 effect('gold')
 message(L('Nhận Thánh vật: ','Blessing: ')+L(b.vi,b.en),1.4)
 previous=performance.now()
 display()
}
function modeSet(next){
 if(next==='menu'||next==='over'||next==='gallery')sound?.reset()
 directions.clear()
 bufferJump=0;bufferSkills.fill(0);cancelHolds();touch=null
 const changeResolution=(mode==='gallery')!==(next==='gallery')
 sound?.coast();mode=next;document.body.dataset.mode=next
 outsideEffects.setMode(next)
 if(next!=='play')combatGuide.hide()
 if(changeResolution)resize()
 $('galleryButton').hidden=next!=='menu'&&next!=='over';$('chooser').hidden=next!=='gallery';if(next==='menu'){practice=-1;rushMode=false}
 $('rushBtn').hidden=next!=='menu'&&next!=='over'
 $('menu').hidden=next==='play';$('pause').hidden=next!=='play';$('abandon').hidden=!['pause','over'].includes(next)
 $('best').hidden=next==='play'||next==='gallery'
 if(hum)hum.gain.setTargetAtTime(mode==='play'?.06:0,ac.currentTime,.23)
 if(next!=='play'){$('pulse').style.background='';draftOpen=pendingDraft=false;$('draftModal').hidden=true}
 if(sound&&next==='pause')sound.mute(true)
 syncTitleUI()
 updateMenu()
}
function updateMenu(){
 $('best').textContent=L('Kỷ lục','Best')+' · '+best.toLocaleString(language()==='vi'?'vi-VN':'en-US')
 if(mode==='menu'){
 $('subtitle').textContent='Nexus'
 $('copy').innerHTML=L('Chạy vô hạn. Đối đầu 20 boss mỗi vòng.<br>Nhặt Rune liên tiếp để nhân điểm.','Run forever. Face 20 bosses per cycle.<br>Collect consecutive runes to multiply your score.')
 $('label').textContent=L('Bắt đầu','Start run')
 }else if(mode==='pause'||mode==='over'){
 const paused=mode==='pause'
 $('subtitle').textContent=paused?L('Tạm dừng','Paused'):trial()?won?L('Chiến thắng','Victory'):health?L('Hết giờ','Time up'):L('Thất bại','Defeat'):rushMode?won?L('Phá đảo Boss Rush','Boss Rush Victory'):L('Thất bại · Boss Rush','Boss Rush Ended'):newBest?L('Kỷ lục mới','New high score'):L('Kết thúc','Run ended')
 $('copy').innerHTML=(trial()?names[practice]+' · ':total().toLocaleString(language()==='vi'?'vi-VN':'en-US') +L(' điểm · ',' points · '))+clock(elapsed)+'<br>'+Math.floor(scroll)+' m · '+score+L(' Rune · ',' runes · ')+kills+L(' boss đã hạ',' bosses defeated')
 $('label').textContent=paused?L('Tiếp tục','Resume'):trial()?L('Đấu lại','Try again'):L('Chơi lại','Run again')
 }
}
function record(){if(training.active||trial()||rushMode)return;newBest=newBest||total()>best;best=Math.max(best,total());try{localStorage.doomRecord=best}catch{}}
function checkpointRun(status='running'){
 if(training.active)return
 metric('meters',Math.max(0,Math.floor(scroll)-trackedMeters));trackedMeters=Math.floor(scroll)
 trackRun({id:activeRunId,hero:player,mode:rushMode?'rush':trial()?'practice':'endless',time:elapsed,status:status==='end'&&health<=0?'lost':status,cause:lastDamageCause,boss:warden})
 saveRun({hero:player,boss:rushMode?-2:practice,time:elapsed,points:total(),runes:score,kills,meters:Math.floor(scroll),combo:peak,uses:uses.slice(),status})
}
function start(){
 audioInit();document.activeElement.blur()
 if(mode!=='pause'){
 for(const name of ['feedback','dealt','caption']){$(name).getAnimations().forEach(a=>a.cancel());$(name).textContent=''}
 mastery=createMastery();slideLeft=0
 linkedKeys=''
 releaseCast=null
 contactAt=-1;contactForce=0
 strideClock=footfall=0;impactClock=actionAge=10;renderCount=0;activeRunId=newEntry();peak=checkpoint=trackedMeters=0;lastDamageCause='';uses.fill(0);newBest=false
 jumpLift=jumpLeft=elapsed=scroll=lane=followX=x=score=streak=bounty=charge=grace=armour=bots=flight=fly=castTime=lean=hit=bossNum=kills=index=nextSafe=worldTime=0
 difficulty=pressure(1)
 tempo.reset()
 relics=createRelicState();renderRelicPills($('hudRelics'),relics)
 rushStage=0;surgeTimer=perfectCount=0;bossPhase2=false;noHitBoss=true;perfectWindowCd=0;guardCastAt=-99
 draftOpen=pendingDraft=false;$('draftModal').hidden=true
 thanosStoneRun=doomLegionsRun=0;stoneSeen.clear();hit1200=hit3600=hit25k=hit60k=hitChain24=hitChain48=damageTakenRun=usedEThisBoss=unscathed600Done=false
 lastPipKey='';lastElemTxt=''
 warden=-1;nextBoss=rushMode?22:trial()?16:bossOrder(0);bossTimer=0;practiceEnd=0;won=false
 imageTime=freezeTime=recallTime=spentUnits=mirrorTime=stepWarp=timeStopFX=0;flightSource=-1
 rageLeft=regenLeft=regenTick=regenHeal=restTime=0;regenStep=1;voidForm=false;hero?.setForm?.(false);syncThemeHue(formColor(player));refreshPowers(false);beatAt=.47;beat=lastFoot=0;health=kit.hp;level=1;barrier=stored=gesture=dash=slow=energy=0;spells.reset();fx.reset();voidFX.reset();currentWorld=-1;displayWorld();cds.fill(0);events=[];nextRow=19;clearParticles();populate()
 message('',0);effect('hero',0,player)
 if(!training.active)trackRun({id:activeRunId,hero:player,mode:rushMode?'rush':trial()?'practice':'endless',time:0,status:'running',cause:'',boss:-1})
 if(!trial())markAndToast('heroes',player)
 }
 modeSet('play');display();previous=performance.now()
}
function prepareTrainingStrike(){
 const distance=speed()*2.1,safe=lane===0?1:0
 const e={id:index++,at:scroll+distance,safe,bad:[lane],type:['strike'],lives:[enemyStats.strike[0]],aimed:true,bossKind:0,slot:0,stone:0,origins:{},locks:{},range:distance}
 events.unshift(e)
}
function configureTraining(step,title,text){
 if(step<6){
  events=[];nextRow=scroll+1000;nextBoss=Infinity;practice=0;rushMode=false
  warden=step===2||step===3?0:-1;bossTimer=bossLimit=999;bossLife=bossMax=hpBoss[0];practiceEnd=0
  health=maxHP;barrier=armour=bots=fly=flight=jumpLeft=jumpLift=grace=0;charge=step===5?5:0;cds.fill(0)
  fx.reset();spells.reset();populate()
  if(step===2||step===3)prepareTrainingStrike()
 }
 hub.training((Math.min(step+1,6))+'/6 · '+title,text,step===6)
}
function startTraining(){
 if(training.active)endTraining(false)
 if(mode==='play'||mode==='pause')checkpointRun('left')
 trainingHero=player;modeSet('menu');selectHero(10)
 training.start();start();training.translate()
}
function endTraining(done=false){
 if(!training.active)return
 training.stop();hub.hideTraining();hub.showDanger(null,0)
 if(done)completeTutorial()
 modeSet('menu');selectHero(trainingHero);updateMenu()
}
function pause(){
 if(draftOpen)return
 if(mode==='pause'){start();return}
 if(mode!=='play')return
 record();checkpointRun();modeSet('pause')
}
function endRun(){
 if(training.active){endTraining(false);return}
 record();checkpointRun(trial()||rushMode?won?'won':health?'expired':'lost':'end')
 if(!trial()&&!rushMode)bumpAndToast({runs:1,bestScoreMax:total(),bestMetersMax:Math.floor(scroll),bestChainMax:peak})
 for(const prop of returningProps)prop.visible=false
 if(hero.disc)hero.disc.visible=true
 if(hero.hammer)hero.hammer.visible=true
 mastery.weapon=null;mastery.attacks.length=0;mastery.pulses.length=0;mastery.wind=mastery.rift=mastery.echoAt=mastery.portal=mastery.ritual=0
 bots=dash=slideLeft=flight=armour=barrier=0
 clearParticles();fx.reset();voidFX.reset();spells.reset()
 modeSet('over')
 if(!won)effect('death')
}
function slide(){
 if(mode!=='play'||draftOpen||practiceEnd||flight||jumpLeft||mastery.swingStart!==undefined||onBike()||slideLeft>.05)return
 slideLeft=.64;effect('slide',currentLane()*.38,player)
 const row=events[0],j=row?.bad.indexOf(currentLane())??-1
 if(j>=0&&row.type[j]==='gate'&&row.at-scroll<=speed()*.34&&!row.perfectClaimed){
  row.perfectClaimed=true;registerPerfect('dodge')
 }
}
function jump(){
 if(mode!=='play'||practiceEnd>0||mastery.swingStart!==undefined)return
 if(flight>0||jumpLeft>0){if(Math.max(flight,jumpLeft)<=.145)bufferJump=.146;return}
 slideLeft=bufferJump=0
 jumpLeft=.78;effect('jump',lane*.36,player);fx.impact(x,.06,0,formColor(player,voidForm||mastery.corrupt))
 training.action('jump')
 checkPerfectDodge('jump',lane)
}
$('jump').onpointerdown=e=>{e.preventDefault();jump()}
$('jump').onclick=e=>{if(!e.detail)jump()}
function move(dir){
 if(mode==='play'&&!draftOpen&&Math.abs(lane+dir)<=1){
  const prev=lane
  if(player===23)mastery.focusAt=elapsed
  mastery.turn=dir
  lane+=dir;stepWarp=.13;effect('move',dir*.51,player)
  training.action('move')
  const threat=events.find(e=>e.type.includes('strike'))
  if(threat&&threat.bad.includes(prev)&&!threat.bad.includes(lane)&&(threat.at-scroll)/speed()<2.5)training.action('dodge')
  if(!reduced)burst(x,.18,.1,6,2.4)
  checkPerfectDodge('move',prev)
 }
}
$('start').onclick=()=>{if(mode==='menu')rushMode=false;start()}
$('rushBtn').onclick=()=>{practice=-1;rushMode=true;rushQueue=[4,6,13,10,20,5].filter(i=>i!==player).slice(0,5);start()}
$('pause').onclick=pause;$('abandon').onclick=()=>{if(training.active){endTraining(false);return}if(mode==='pause')checkpointRun('left');rushMode=false;modeSet('menu')}
$('help').onclick=()=>{$('sheet').hidden=false;$('close').focus()}
$('close').onclick=()=>{$('sheet').hidden=true;$('start').focus()}
$('audio').onclick=()=>{
 quiet=!quiet;audioInit();if(!quiet)bell(392)
 $('waves').setAttribute('d',quiet?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
 $('audio').setAttribute('aria-pressed',String(!quiet))
}
function motionIcon(){$('motion').style.color=reduced?'#52ff93':'';$('motion').setAttribute('aria-pressed',String(reduced));document.querySelector('.dial').style.animationPlayState=reduced?'paused':'running'}
$('motion').onclick=()=>{settings.reduced=!reduced;applySettings();saveSettings(settings)}
// Only the three charged casts wait for release. Normal taps stay on pointerdown.
const holds=new Map()
function pressSkill(i,key){
 if(mode!=='play'||draftOpen||practiceEnd>0)return
 if(player===21||player===5&&(i===0||i===3&&!mastery.corrupt)||player===2&&i===0||player===3&&i===1||player===19&&i===3){
  if(cds[i]>castWindow)return
  if([...holds.values()].some(h=>h.i===i)||mastery.ritual)return
  const delay=player===5?(i===3?450:650):350
  skills[i].style.setProperty('--held','0%')
  skills[i].style.setProperty('--hold',delay+'ms')
  holds.set(key,{i,start:performance.now(),delay,charged:false})
  skills[i].classList.add('charging')
 }else cast(i)
}
function releaseSkill(key){
 const hold=holds.get(key)
 holds.delete(key)
 if(hold){if(player===21)skills[hold.i].lastChild.textContent=skillText(21,hold.i).short;skills[hold.i].classList.remove('charging');cast(hold.i,performance.now()-hold.start>=hold.delay)}
}
skills.forEach((btn,i)=>{
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);pressSkill(i,e.pointerId)}
 btn.onpointerup=e=>releaseSkill(e.pointerId)
 btn.onlostpointercapture=btn.onpointercancel=e=>{if(holds.delete(e.pointerId)){btn.classList.remove('charging');if(player===21)btn.lastChild.textContent=skillText(21,i).short}}
 btn.onclick=e=>{if(!e.detail)cast(i)}
})
window.addEventListener('keyup',ev=>{
 if(['KeyA','ArrowLeft'].includes(ev.code))directions.delete(-1)
 if(['KeyD','ArrowRight'].includes(ev.code))directions.delete(1)
 releaseSkill(ev.code)
})
function cancelHolds(){
 for(const {i} of holds.values()){skills[i].classList.remove('charging');if(player===21)skills[i].lastChild.textContent=skillText(21,i).short}
 holds.clear()
}
window.addEventListener('blur',()=>{directions.clear();cancelHolds()})
var touch=null
window.addEventListener('pointerdown',e=>{
 if(mode!=='play'||e.target.closest('button'))return
 if(e.pointerType==='mouse'){move(e.clientX<innerWidth/2?-1:1);return}
 if(!touch)touch={id:e.pointerId,x:e.clientX,y:e.clientY}
})
function swipe(e,end){
 if(!touch||touch.id!==e.pointerId)return
 let dx=e.clientX-touch.x,dy=e.clientY-touch.y
 const threshold=Math.max(13,Math.min(22,innerWidth*.042))/settings.swipe
 if(dy< -threshold&&-dy>Math.abs(dx))jump()
 else if(dy>threshold&&dy>Math.abs(dx))slide()
 else if(Math.abs(dx)>threshold&&Math.abs(dx)>=Math.abs(dy))move(Math.sign(dx))
 else if(!end)return
 else if(Math.abs(dy)<threshold)move(touch.x<innerWidth/2?-1:1)
 touch=null
}
window.addEventListener('pointermove',e=>swipe(e,false))
window.addEventListener('pointerup',e=>swipe(e,true))
window.addEventListener('pointercancel',e=>{if(touch?.id===e.pointerId)touch=null})
window.addEventListener('keydown',ev=>{
 if(hub.isOpen())return
 if(ev.repeat){if(ev.code==='Space'&&mode==='play')ev.preventDefault();return}
 if(draftOpen){
  const idx=['1','2','3'].indexOf(ev.key)
  if(idx>=0&&draftChoices[idx]){ev.preventDefault();pickBlessing(draftChoices[idx])}
  return
 }
 if(!$('history').hidden){if(ev.key==='Escape')closeBook();return}
 if(ev.target===$('themes')&&mode==='menu')return
 if(ev.key.toLowerCase()==='h'&&mode!=='gallery'&&$('sheet').hidden){toggleBook();return}
 let k=ev.key.toLowerCase()
 if(mode==='gallery'){
 if(k==='enter'&&ev.target.closest('#tools,#inspect,#portrait,#replay,#back,#prev,#next'))return
 if(k==='enter')ev.preventDefault()
 if(k==='escape')closeGallery()
 if(k==='arrowright')pick(order[(order.indexOf(selected)+1)%order.length])
 if(k==='arrowleft')pick(order[(order.indexOf(selected)+order.length-1)%order.length])
 const slot=['q','e','f','r','1','2','3','4'].indexOf(k)
 if(viewingHeroes&&slot>=0&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){
  ev.preventDefault()
  $('cards').children[slot%4].click()
  return
 }
 if(k==='enter'&&ev.target.closest('#cards')){ev.target.closest('[role=button]').click();return}
 if(k==='enter')applyGallery()
 return
 }
 if(!$('sheet').hidden){if(k==='escape')$('close').click();return}
 if([' ','arrowright','arrowleft','arrowup','arrowdown'].includes(k))ev.preventDefault()
 if(k==='enter'&&mode!=='play'&&!ev.target.closest('button'))start()
 if(k==='escape'||k==='p')pause()
 if(k==='a'||k==='arrowleft'){directions.add(-1);move(-1)}
 if(k==='d'||k==='arrowright'){directions.add(1);move(1)}
 if(k==='s'||k==='arrowdown')slide()
 if(k==='q'||k==='1')pressSkill(0,ev.code)
 if(k==='e'||k==='2')pressSkill(1,ev.code)
 if(k===' '||ev.code==='Space'||k==='arrowup'||k==='w')jump()
 if(k==='f'||k==='3')pressSkill(2,ev.code)
 if(k==='r'||k==='4')pressSkill(3,ev.code)
})
window.addEventListener('pagehide',()=>{if(mode==='play'||mode==='pause'){record();checkpointRun()}})
document.addEventListener('visibilitychange',()=>{if(document.hidden){sound?.coast();if(mode==='play')pause()}})
document.querySelector('.dial').style.backgroundImage='url('+dials[0].material.map.image.toDataURL()+')'
let aspect,portrait,horizon=.405,eye=3.05,camZ=5.29
function resize(){
 renderCount=0;aspect=innerWidth/innerHeight;portrait=aspect<.96
 const gallery=mode==='gallery'
 const high=settings.quality==='high',low=settings.quality==='low'
 const budget=high?(portrait?2304000:4147200):low?(portrait?1050000:1900000)
  :gallery?(portrait?1620000:3686400):portrait?1440000:2764800
 const density=Math.min(devicePixelRatio,2,Math.sqrt(budget/(innerWidth*innerHeight)))
 R.setPixelRatio(density)
 R.setSize(innerWidth,innerHeight);R.getDrawingBufferSize(U.view.value)
 rt.setSize(Math.min(isCoarse?224:320,Math.max(160,Math.ceil(U.view.value.x*.28))),Math.min(isCoarse?126:180,Math.max(90,Math.ceil(U.view.value.y*.28))))
 camera.fov=portrait?Math.max(65,2*Math.atan(.422/aspect)*180/Math.PI):63
 const f=2*Math.tan(camera.fov*Math.PI/360)
 camZ=portrait?Math.max(4.55,6.95/f):5.75
 eye=f*camZ*(portrait?.415:.424)
 let factor=Math.min(.76,aspect*1.49)
 sky.scale.set(315*f*Math.max(2.5,2*aspect),315*f*1.75,1)
 skyMat.map.repeat.set(Math.max(2.5,2*aspect)/(2.5*factor),1.75/(1.125*factor))
 skyMat.map.offset.set((1-skyMat.map.repeat.x)*.5,(1-skyMat.map.repeat.y)*.5)
 sky.position.y=eye+315*f*(.275-.167)*factor
 dials.forEach(obj=>{obj.scale.setScalar(.417*265*f*factor);obj.position.y=eye+265*f*.275*factor})
 stars.position.y=eye+264*f*.275*factor;stars.scale.setScalar(264*f*factor)
 dawn.visible=false
}
function draw(dt){
 const heavy=player===3||player===9||player===14||player===21&&(lastSkill===3||lastSkill===1)
 const strikeTime=actionAge-actionSpan*contactTime
 const weight=lastSkill===3?1:lastSkill===0?.39:lastSkill===2?.18:.09
 const impact=weight*(heavy?1.24:1)*Math.exp(-((strikeTime/(heavy?.132:.091))**2))
 const sinceContact=elapsed-contactAt
 const punch=contactForce*Math.exp(-sinceContact*16)
 const bob=reduced?0:settings.shake*(.044*impact*Math.cos(strikeTime*45)-footfall*.058+.054*Math.exp(-impactClock*11)*Math.sin(impactClock*46)+.065*punch*Math.sin(sinceContact*61))
 camera.zoom=reduced?1:1-.11*throttle()-.052*fly-.038*Math.min(1,dash*4)-(surgeTimer>0?.042:0)+.018*impact+.009*punch
 camera.zoom=1+(camera.zoom-1)*settings.shake
 U.fxLight.value.z=Math.max(0,U.fxLight.value.z-dt*1.55)
 if(!U.fxLight.value.z&&onBike()){U.fxColor.value.set(0xff6b22);U.fxLight.value.set(x,-1.2,throttle()*1.1,.85)}
 if(!U.fxLight.value.z&&player===5&&mastery.vision>elapsed){U.fxColor.value.set(0xffaa39);U.fxLight.value.set(x,0,1.05,.65)}
 if(mode==='play'&&sound&&!quiet&&!document.hidden)sound.motion(player>=22?player+2:player===21?15:player===20&&voidForm?21:player,Math.min(1,speed()/16),fly,lean,Math.min(1,dash*4),jumpLift/2.22,1-flight/flightTime)
 const sight=horizon-(reduced?.022:.073)*fly
 let close=reduced||onBike()?0:1-clamp((elapsed-.2)/.96)
 close=close*close*(3-2*close)
 const focus=portrait?1.52:1.76
 camera.position.set(followX*(portrait?.69:.35)+fly*(reduced?0:portrait?.29:1.12),
 eye+bob+Math.max(jumpLift*(reduced?.16:.37),fly*(reduced?3.56:3.78))+(1.96-eye)*close*(1-fly),camZ+(reduced?0:.27*throttle())+(focus-camZ)*close*(1-fly)+fly*(reduced?.42:1.07))
 camera.setViewOffset(innerWidth,innerHeight,0,(.5-sight)*innerHeight,innerWidth,innerHeight)
 bridge.position.z=scroll%8;biome.scroll(scroll)
 arch.visible=warden<0;arch.position.z=0;archPortal.rotation.z=worldTime*.35
 tm.value=t;worldTm.value=worldTime;U.shift.value=scroll;U.trailX.value=x;U.power.value=armour?.44:fly
 dials[0].rotation.z=worldTime*.052;dials[1].rotation.z=-worldTime*.075
 sparks.position.set(Math.sin(worldTime*.21),.45*Math.sin(worldTime*.51),scroll%10)
 for(let i=0;i<rubble.count;i++){const [d,xx,y,w,a]=debris[i]
 dummy.position.set(xx,y+Math.sin(worldTime*.51+a)*.6,-d)
 dummy.rotation.set(a+worldTime*.24,a,a*3+worldTime*.14);dummy.scale.set(w,.67*w,w*1.45);dummy.updateMatrix();rubble.setMatrixAt(i,dummy.matrix)}
 rubble.instanceMatrix.needsUpdate=true
 fx.begin(t,reduced,perfTier>=2||innerWidth<490,worldTime,camera.position);showObjects();animateActors(dt);fx.weather(currentWorld,scroll,worldTime);fx.finish()
 for(const child of scene.children)if(child.visible)child.updateMatrixWorld()
 renderCount++
 if(reflectionRate>0&&perfTier<1&&(renderCount%reflectionRate===0||renderCount<=2)){
  mirror.copy(camera);mirror.position.y=-camera.position.y
  const prevRubble=rubble.visible
  ground.visible=false;sparks.visible=false;rubble.visible=false
  for(const ch of crosshairs){ch.userData.was=ch.visible;ch.visible=false}
  R.setRenderTarget(rt);R.render(scene,mirror)
  U.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
  R.setRenderTarget(null);sparks.visible=true;ground.visible=true;rubble.visible=prevRubble
  for(const ch of crosshairs)ch.visible=ch.userData.was
 }
 const ultGlow=lastSkill===3&&actionAge<actionSpan?.12*impact+.045*Math.sin(Math.PI*actionAge/actionSpan):0
 const dashWarp=reduced?0:Math.max(throttle()*.65,Math.min(1,dash*2)*.42,fly*.26,surgeTimer>0?.28:0,stepWarp)
 const hitPulse=reduced?0:Math.max(.19*impact,1-impactClock/.35)
 postFX(scene,camera,0,0,innerWidth,innerHeight,{
  bloom:(reduced?.08:player===10?.12+ultGlow*.23:.17+ultGlow*.51)*(settings.readable?.78:1)*(perfTier===2?.8:1),
  threshold:.95,
  exposure:1.09,
  clarity:reduced?.25:resScale<1?.53:.4,
  supersample:perfTier===0&&(settings.quality==='high'?1.4:1.16),
  sampleBudget:settings.quality==='high'?4147200:1650000,
  vignette:.24,
  warp:dashWarp*settings.shake,
  hitPulse:hitPulse*settings.shake,
  shockPower:reduced?0:contactForce*settings.shake,
  shockAge:sinceContact/.26,shockOrigin:contactOrigin,shockColor:contactTint,
  mirrorFX:mirrorTime>0?Math.sin(Math.PI*Math.min(1,mirrorTime/1.15)):0,
  timeFX:timeStopFX,
  darkness:(player===10?.16*clamp(gesture*3):0)+(player===5&&mastery.corrupt?.26:0)+(player===20&&voidForm?.34:0)+voidFX.getDim()*.52,
  renderScale:resScale,
  skipClarity:settings.quality==='low',
  skipBloom:false,
  low:isCoarse||perfTier>=2||innerWidth<490
 })
}
let perfTier=isCoarse?1:0,renderCount=0,reflectionRate=isCoarse?0:6,previous=performance.now(),frames=0,frameSum=0,resScale=1,galleryLow=isCoarse,gFrames=0,gSum=0
let smoothWindows=0
function applyQuality(tier){
 frames=0;frameSum=0;smoothWindows=0
 perfTier=tier;resScale=settings.quality==='low'?.8:[1,1,.84][tier];reflectionRate=[6,0,0][tier];U.lowPerf.value=tier
 rubble.count=[150,96,56][tier];sparksGeo.setDrawRange(0,[720,420,220][tier])
}
function applySettings(){
 if(!settings.hints)combatGuide.hide()
 reduced=settings.reduced;document.body.dataset.readable=String(settings.readable)
 outsideEffects.configure()
 document.documentElement.style.setProperty('--control-size',settings.controls)
 applyQuality(settings.quality==='auto'?(isCoarse?1:0):{high:0,medium:1,low:2}[settings.quality])
 galleryLow=settings.quality==='auto'?isCoarse:settings.quality!=='high'
 sound?.levels(settings.music,settings.effects)
 if(volume)volume.gain.value=.39*settings.effects
 motionIcon();resize()
 if(mode==='pause')draw(0)
}
rubble.count=[150,96,56][perfTier]
sparksGeo.setDrawRange(0,[720,420,220][perfTier])
function frame(now){
 let dt=Math.min(.22,Math.max(0,(now-previous)*.001));previous=now
 if(achTimer>0){achTimer=Math.max(0,achTimer-dt);if(achTimer<=0)pumpAchToast()}
 if(mode==='gallery'&&!document.hidden&&$('history').hidden){
  renderGallery(dt)
  gSum+=dt
  if(++gFrames===24){if(settings.quality==='auto')galleryLow=isCoarse||gSum>.62?true:gSum<.42?false:galleryLow;gFrames=0;gSum=0}
 }
 if(mode==='play'){
  if(pendingDraft&&!draftOpen&&!trial()&&!practiceEnd)openDraft()
  if(!draftOpen){
   t+=dt*(reduced?.23:1)
   if(dt<=.035)update(dt)
   else{
    const steps=Math.min(8,Math.ceil(dt/.0166)),step=dt/steps
    for(let i=0;i<steps&&mode==='play';i++)update(step)
   }
  }
  display();draw(draftOpen?0:dt)
  if(settings.quality==='auto'&&!draftOpen&&elapsed>1){
   // Ignore isolated stalls and require sustained headroom before reallocating targets.
   frameSum+=Math.min(.06,dt)
   if(++frames===24){
    smoothWindows=frameSum<.43?smoothWindows+1:0
    if(frameSum>.55&&perfTier<2)applyQuality(perfTier+1)
    else if(smoothWindows>=5&&perfTier>0)applyQuality(perfTier-1)
    frames=0;frameSum=0
   }
  }
 }
 requestAnimationFrame(frame)
}
window.addEventListener('resize',()=>{resize();if(mode==='pause')draw(0)})
// Practice is isolated from the endless leaderboard and uses the same combat simulation.
let selected=0,spin=0,dragX=null,studioTime=0
const studio=new T.Scene(),previewSpirits=createVoidSpirits(studio,true),showFX=radiance(studio,true),studioCam=new T.PerspectiveCamera(33,1,.03,36)
let zoom=false,focusMix=0,faceView=false,portraitMix=0,introTime=0
const focal=new T.Vector3()
// A gallery-only timeline. No combat timers, resources or leaderboard writes.
let demoTime=-1,demoTick=0
let demoSequence='',demoKeys='',demoHeld=false
function gallerySequence(){
 if(selected>=22)return selected===22?'EFQR':'QFER'
 if(selected===21)return previewVoid?'FQER':'QEFR'
 if(selected===5&&previewVoid)return 'FQEQR'
 return comboKeys[selected===20&&previewVoid?21:selected]
}
function stopCombo(){
 if(demoTime>=0){
  sound?.coast();previewAction=0;previewIndex=-1;showFX.reset();introTime=3
  for(const el of $('cards').children)el.classList.remove('playing')
 }
 demoTime=-1;$('demoCombo').setAttribute('aria-pressed','false')
 demoKeys=''
 $('demoCombo').lastElementChild.textContent=selected===21?L('8 chiêu','8 skills'):'Combo'
}
$('demoCombo').onclick=()=>{
 if(demoTime>=0){stopCombo();return}
 playEntrance();audioInit();zoom=faceView=false;describeZoom()
 demoTime=demoTick=0;introTime=3
 demoHeld=previewVoid
 demoSequence=selected===21?(demoHeld?'FQERQEFR':'QEFRFQER'):gallerySequence()
 $('demoCombo').setAttribute('aria-pressed','true')
 $('demoCombo').lastElementChild.textContent=L('Dừng','Stop')
}
function playEntrance(){
 stopCombo()
 sound?.coast();spin=0;studioTime=0;introTime=0;previewAction=0;previewIndex=-1;showFX.reset()
 for(const el of $('cards').children)el.classList.remove('playing')
}
$('portrait').onclick=()=>{stopCombo();faceView=!faceView;if(faceView)spin=0;zoom=false;describeZoom()}
$('replay').onclick=()=>{
 zoom=faceView=false;describeZoom()
 playEntrance();audioInit();effect('hero',0,selected)
}
function describeZoom(){
 $('portrait').lastElementChild.textContent=faceView?L('Toàn thân','Full view'):L('Chân dung','Portrait')
 $('portrait').setAttribute('aria-pressed',String(faceView))
 $('demoCombo').hidden=!viewingHeroes
 $('demoCombo').title=selected===21?L('Biểu diễn cả 8 chiêu','Perform all eight moves'):L('Xem chạy, đổi hướng và bốn nhịp combo','Preview stride, sidestep and four combo beats')
 $('replay').title=L('Xem lại màn ra mắt','Replay entrance')
 $('replay').setAttribute('aria-label',$('replay').title)
 $('inspect').setAttribute('aria-pressed',String(zoom))
 $('inspect').lastElementChild.textContent=zoom?L('Toàn thân','Full view'):L('Cận cảnh','Zoom in')
}
$('inspect').onclick=()=>{stopCombo();zoom=!zoom;faceView=false;describeZoom()}
let dustSeed=8765
function speck(){dustSeed=(dustSeed*16807)%2147483647;return dustSeed/2147483647}
const paper=document.createElement('canvas');paper.width=paper.height=160
let grainCtx=paper.getContext('2d'),grainImg=grainCtx.createImageData(160,160),gData=grainImg.data
for(let j=0,k=0;j<160*160;j++,k+=4){
 if(speck()>.5){gData[k]=246;gData[k+1]=228;gData[k+2]=191;gData[k+3]=11}
 else{gData[k]=gData[k+1]=gData[k+2]=0;gData[k+3]=43}
}
grainCtx.putImageData(grainImg,0,0)
document.body.style.setProperty('--paper','url('+paper.toDataURL()+')')
const illuminate=cyclorama(studio)
studio.add(new T.HemisphereLight(0xdaf4ff,0x182630,1.15))
add(studio,new T.DirectionalLight(0xfff0d4,2.35),2.4,4.5,4.8)
add(studio,new T.DirectionalLight(0x6dd6ff,1.65),-3.4,2.4,-3.6)
const studioRim=add(studio,new T.PointLight(0x55ffa0,5,10),-1.7,1.4,-1.8)
const plinth=mesh(studio,new T.TorusGeometry(.76,.006,8,64),flat(0xffffff,{transparent:true,opacity:.15,blending:T.AdditiveBlending,depthWrite:false}),0,-1.618,0)
plinth.rotation.x=Math.PI/2
const plinthRing=mesh(studio,new T.TorusGeometry(.98,.010,8,64),flat(0xffffff,{transparent:true,opacity:.24,blending:T.AdditiveBlending,depthWrite:false}),0,-1.615,0)
plinthRing.rotation.x=Math.PI/2
let halo=mesh(studio,plane,dials[0].material.clone(),0,0,-1.78)
halo.material.opacity=.34;halo.scale.setScalar(4.37)
let podium=mesh(studio,plane,dials[1].material.clone(),0,-1.61,0)
const galleryClock={value:0},standardHalo=halo.material,standardPodium=podium.material

const doomHalo=doomInscription(wardMap,galleryClock,.61)
const doomPodium=doomCircle(floorRunes,galleryClock)
doomPodium.position.y=-1.26
studio.add(doomPodium)
const previewFields=palmFields(studio,wardMap)
const galleryWard=mesh(studio,shieldSurface.geometry,emeraldWard(wardEngraving,galleryClock))
galleryWard.renderOrder=10

podium.rotation.x=-Math.PI/2;podium.scale.setScalar(5.4)
const thrown=[shieldModel(studio),hammerModel(studio)]
const studioBots=[-1,1].map(dir=>{
 const bot=doom(studio,glow,true);batchRigid(bot.root)
 bot.root.visible=bot.shadow.visible=false
 bot.root.position.set(1.34*dir,-1.01,-.53);bot.root.rotation.y=Math.PI-dir*.3
 return bot
})
const pool=glow(studio,0xffffff,4.15,.55,.52,0,-1.48,.06)
const backdrop=glow(studio,0xffffff,5.14,5.62,.126,0,.22,-1.48)
let previewContact=.36
let viewingHeroes=true,previewAction=0,previewIndex=-1
const order=[22,23,21,20,18,19,16,17,11,12,13,14,15,10,0,1,2,3,4,5,6,7,8,9]
function restoreModel(){
 stopCombo()
 if(selected===5)bosses[5].setForm(false)
 let root=bosses[selected].root
 scene.add(root);root.visible=false;root.scale.setScalar(sizes[selected])
 root.rotation.set(0,0,0);root.position.set(0,4,-12)
}
const comboKeys=['EQFR', 'EQFR', 'QFQR', 'QFER', 'QFER', 'EFQR', 'QFER', 'EFQR', 'QEFR', 'EFQR', 'REFQ', 'QFER', 'QFER', 'QFQR', 'QFQR', 'EQFR', 'EQFR', 'QFQR', 'EFQR', 'QFQR', 'EQFR', 'EQFR']
let studioTint=0x324051
function renderCards(){
 const curVoid=viewingHeroes&&(selected===20||selected===5||selected===21)&&previewVoid,col=formColor(selected,curVoid),css='#'+col.toString(16).padStart(6,'0')
 $('passive').innerHTML='<strong>'+talent(selected,curVoid)[0]+'</strong> · '+talent(selected,curVoid)[1]
 $('chooser').style.setProperty('--hue',css)
 $('chooser').style.setProperty('--spark',selected===5&&curVoid?'#bb80ff':sparkColor(selected))
 if(selected===5){
  standardHalo.color.set(curVoid?0x6820bd:0xffb359)
  standardPodium.color.set(curVoid?0x822ddd:0xffac48)
 }
 // Keep bright silver effects distinct from the backdrop.
 studioTint=selected===10?0x3b565b:curVoid?(selected===5?0x490e78:0x36393b):({12:0x566d95,14:0x303b56,15:0x475c84,17:0x4c607c})[selected]??col
 studioRim.color.set(col);plinth.material.color.set(col);plinthRing.material.color.set(col)
 pool.material.color.set(selected===10?0x08823f:curVoid?(selected===5?0x22123d:0x171717):col)
 backdrop.material.color.set(selected===10?0x065428:curVoid?(selected===5?0x180c2b:0x16181b):studioTint)
 $('formToggle').hidden=!(viewingHeroes&&(selected===20||selected===5||selected===21))
 if(!$('formToggle').hidden){
  $('formToggle').textContent=selected===21?(curVoid?L('Xem 4 chiêu chạm','View 4 tap skills'):L('Xem 4 chiêu giữ · 0,35s','View 4 hold skills · 0.35s')):selected===5?(curVoid?L('Trở về dạng thường','Return to normal'):L('Xem dạng Darkhold','Preview Darkhold')):curVoid?L('Chuyển về Dạng Thần · Sentry','Switch to Golden Sentry (8 skills)'):L('Xem Dạng Quỷ · The Void','Preview The Void Form (8 skills)')
  $('formToggle').setAttribute('aria-pressed',String(curVoid))
 }
 const sequence=gallerySequence()
 $('previewHint').textContent=sequence.split('').join(' → ')+L('  ·  Nối Q, E, F bất kỳ rồi bấm R để đánh thêm 36 xuyên giáp cả 3 làn','  ·  Chain Q, E, F in any order then tap R for 36 piercing damage in all lanes')
 if(selected===21)$('previewHint').textContent=L('Trái ♠ · Giữa ♥ · Phải ♦   —   Tích đủ ba làn rồi tung R','Left ♠ · Center ♥ · Right ♦   —   Collect all three lanes, then R')
 $('cards').replaceChildren()
 activeKit(selected,curVoid).forEach((s,j)=>{
 const item=document.createElement('div'),word=skillText(selected,j,curVoid)
 item.tabIndex=0;item.setAttribute('role','button')
 item.onclick=()=>{
  stopCombo();previewSkill(j)
 }
 item.onkeydown=e=>{if(e.key===' '){e.preventDefault();item.click()}}
 item.innerHTML='<i>'+icon(s.fx,selected,j,curVoid)+'</i><div><div class="skillTitle"><strong>'+['Q','E','F','R'][j]+' · '+word.title+'</strong><em>'+s.cd+'s</em></div><div class="brief">'+(s.power?'<span style="color:'+typeColors[s.type]+'">'+s.power+' '+category(s.type)+'</span> · ':'')+word.text+'</div></div>'
 $('cards').append(item)
 })
}
$('formToggle').onclick=()=>{
 if(!viewingHeroes)return
 if(selected===5){
  stopCombo();showFX.reset();previewAction=0;previewIndex=-1
  previewVoid=!previewVoid;bosses[5].setForm(previewVoid);renderCards();return
 }
 if(selected===21){stopCombo();showFX.reset();previewAction=0;previewIndex=-1;previewVoid=!previewVoid;renderCards();return}
 if(selected!==20)return
 stopCombo();previewSkill(3)
}
function pick(i){
 if(mode!=='gallery')return
 sound?.coast();restoreModel();selected=(i+names.length)%names.length;previewVoid=false
 bosses[selected].setForm?.(false)
 audioInit();effect('hero',0,selected)
 halo.visible=selected===5||selected===10
 podium.visible=selected===5
 doomPodium.visible=selected===10
 plinth.visible=plinthRing.visible=selected!==10&&selected!==16
 halo.material=selected===10?doomHalo:standardHalo
 standardHalo.color.set(colors[selected]).lerp(new T.Color(0xffd394),.35)
 standardPodium.color.copy(standardHalo.color);standardPodium.opacity=.27
 const model=bosses[selected].root,d=data[selected],stats=kits[selected]
 studio.add(model);model.visible=true;model.rotation.set(0,0,0);model.scale.setScalar(selected===14?.91:selected===3?.91:selected===9?.86:selected===10?1.19:1)
 model.position.set(0,selected===10?-1.21:.12,0)
 $('bossTitle').textContent=d[0]
 $('bossSkill').hidden=$('bossNote').hidden=viewingHeroes
 $('cards').hidden=$('passive').hidden=$('previewHint').hidden=!viewingHeroes
 $('trial').textContent=viewingHeroes?L('Chọn tướng','Select hero'):L('Đấu ngay','Fight boss')
 $('practiceHdr').textContent=viewingHeroes?L('Chọn nhân vật','Choose a hero'):L('Đấu tập  ·  ','Practice  ·  ')+kit.name
 $('bossSkill').textContent=attack(selected);$('bossNote').textContent=hint(selected)
 $('bossDist').textContent=viewingHeroes?role(selected)+'  ·  '+stats.hp+' HP  ·  '+L('Kháng ','Resists ')+category(resist[selected]):hpBoss[selected]+' HP  ·  '+d[5]+'s  ·  '+L('Kháng ','Resists ')+category(resist[selected])
 Array.from($('list').children).forEach(el=>el.classList.toggle('picked',+el.dataset.i===selected))
 renderCards()
 playEntrance()
 // The model entrance already provides feedback without a screen overlay.
}
for(const i of order){
 const b=document.createElement('button'),entry=data[i]
 b.textContent=['CA','BP','IM','HK','TH','DS','TS','SR','SO','IC','DD','GR','MK','KN','VN','SM','MG','WV','LK','UL','SN','GB','PP','CY'][i];b.title=entry[0];b.dataset.i=i;b.setAttribute('aria-label',entry[0]);b.onclick=()=>pick(i)
 $('list').append(b)
}
const gemDots=[]
for(let col of stones){
 const item=document.createElement('b');item.style.color='#'+col.toString(16).padStart(6,'0');$('gemRow').append(item);gemDots.push(item)
}
function previewSkill(j){
 const curVoid=viewingHeroes&&(selected===20||selected===5||selected===21)&&previewVoid
 const s=activeKit(selected,curVoid)[j]
 previewContact=castBeat(selected,j,curVoid)[1]
 showFX.reset();previewAction=1;previewIndex=j;introTime=3;zoom=faceView=false;describeZoom()
 if(selected===20&&viewingHeroes&&j===3){
  previewVoid=!previewVoid;bosses[20].setForm(previewVoid);renderCards()
 }
 Array.from($('cards').children).forEach((el,i)=>el.classList.toggle('playing',i===j))
 showFX.trigger(selected,j,s.fx,formColor(selected,curVoid),0,0,new T.Vector3(-.31,.14,-.78),[],0,3,selected===21&&curVoid)
 audioInit();effect('skill'+j,0,curVoid&&selected!==21?(selected===5?22:21):selected,1.91*previewContact,true,selected===21&&curVoid,curVoid&&selected!==21)
}
function renderGallery(dt){
 if(demoTime>=0){
  const prev=demoTime;demoTime+=dt
  if(prev<.64&&demoTime>=.64)effect('move',.53,selected)
  if(prev<1.23&&demoTime>=1.23)effect('move',-.53,selected)
  const sequence=demoSequence
  for(let j=0;j<sequence.length;j++){
   const at=1.76+j*1.95
   if(prev<at&&demoTime>=at){
    if(selected===21&&j===4){
     previewVoid=!demoHeld
     renderCards()
    }
    demoKeys=sequence.slice(selected===21&&j>=4?4:0,j+1)
    previewSkill('QEFR'.indexOf(sequence[j]))
   }
  }
  const landing=1.76+1.95*(sequence.indexOf('F')+1)
  if(prev<landing&&demoTime>=landing&&(kits[selected].skills[2].fly||[1,14,17].includes(selected)))effect('land',0,selected)
  if(demoTime>=1.79+1.95*sequence.length)stopCombo()
 }
 const sprint=demoTime>=0&&demoTime<1.76
 const pace=Math.max(0,demoTime)*12.8*cadence[selected]
 const dodge=sprint?Math.sin(Math.PI*clamp((demoTime-.64)/.46))-Math.sin(Math.PI*clamp((demoTime-1.23)/.46)):0
 if(sprint&&Math.floor(pace/Math.PI)!==demoTick){
  demoTick=Math.floor(pace/Math.PI)
  if(selected!==16&&selected!==20)effect('step',demoTick%2?.19:-.19,selected)
 }

 studioTime+=dt*(reduced?.2:1)
 introTime+=dt
 const ease=reduced?1:1-Math.exp(-dt*12)
 portraitMix+=(Number(faceView)-portraitMix)*ease
 const enter=reduced?0:Math.sin(Math.PI*clamp((introTime+.11)/1.95))**1.4
 const turn=reduced?0:(1-clamp(introTime/1.27))**3*(selected%2?-.68:.68)*(1-portraitMix)

 let b=bosses[selected],box=$('stage').getBoundingClientRect()
 b.root.rotation.y=.124*Math.sin(studioTime*.77)+turn+(demoTime<0||reduced?0:.46*Math.sin(demoTime*1.12)+.31*dodge)
 previewAction=Math.max(0,previewAction-dt/1.91)
 if(previewIndex>=0&&!previewAction){previewIndex=-1;for(const el of $('cards').children)el.classList.remove('playing')}
 const phase=poseTime(1-previewAction,previewContact),amount=previewAction>0?Math.min(1,phase*6,previewAction*3.4):0
 const curSkill=previewIndex>=0?activeKit(selected,previewVoid)[previewIndex]:null
 const previewLift=!!(curSkill?.fly||(previewIndex===2&&(selected===1||selected===14||selected===17||selected===22)))
 const lift=previewLift?Math.sin(Math.PI*phase):0
 const up=lift*(selected===3?.77:.62)+enter*([2,5,7,8,10,16,20].includes(selected)?.114:selected===3?-.08:0)+(selected===20?.16:0)
 const framing=(sprint?0:1-portraitMix)*(1-amount)
 b.root.position.y=(selected===10?-1.21:.12)+up
 b.root.rotation.y+=framing*([.18,.3,-.33,.25,-.21,.12,-.36,.18,-.16,.23,-.12,.24,-.22,.27,-.24,-.26,.16,.29,.124,-.26,-.18,.27,-.31,.24][selected])
 const charge=reduced?0:amount*Math.exp(-(((phase-.192)/.157)**2))
 const kick=reduced?0:amount*Math.exp(-(((phase-.416)/.107)**2))
 // Present the emitter in profile so the visor and beam share a direction.
 if(selected===23&&previewIndex>=0)b.root.rotation.y+=amount*(previewIndex===2?.52:.61)
 if(selected===2&&(previewIndex===0||previewIndex===3))b.root.rotation.y+=amount*.59
 if(selected===18&&previewIndex===2)b.root.position.x=.63*amount*Math.sin(phase*6.283)
 else b.root.position.x=0
 if(selected===11&&previewIndex===2)b.root.rotation.y+=amount*(.99+.13*Math.sin(phase*3.14))
 if(previewIndex===3||previewIndex===0)b.root.rotation.y+=(charge-.58*kick)*(selected===1?.72:selected===6?-.47:.28)
 beginCapePass(true)
 if(sprint){
  if(selected===10){
   b.root.rotation.y+=Math.PI;b.pose(studioTime,pace,1,dodge,0,0,0);b.shadow.visible=false
  }else if(selected>=21)b.run(studioTime,pace,dodge,reduced)
  else b.run(studioTime,pace,dodge,0,-1,0,0,0,0,0,0,0,0,0)
  if(selected<21){
   perform(b,selected,studioTime,pace,-dodge,0,0,0,0,-1,1,reduced)
   b.root.position.y+=.036*Math.sin(pace*2)
  }
 }else if(selected===10){
 b.root.rotation.y+=Math.PI
 if(previewIndex>=0)b.pose(studioTime,0,0,0,lift,amount,previewIndex===3?amount:0,previewIndex,amount,phase)
 else b.model.reveal(studioTime,.08,enter,portraitMix)
 b.shadow.visible=false
 }else if(previewIndex>=0&&previewAction>0)b.demo(studioTime,previewIndex,amount,lift,phase,previewVoid,reduced)
 else b.reveal(studioTime,.35+.21*Math.sin(studioTime*2.33),enter,portraitMix)
 if(selected===21){
  b.flourish=!reduced&&!sprint&&previewIndex<0?(1-portraitMix)*clamp((introTime-1.55)*3):0
  if(b.flourish)b.deal(studioTime,b.flourish)
 }
 if(!sprint)stance(b,selected,studioTime,framing,enter,reduced)
 if(selected===11&&previewIndex===2)b.bike.fit()
 else if(selected<21&&previewIndex>=0)perform(b,selected,studioTime,0,0,lift,phase,0,0,previewIndex,phase,reduced,true)
 if(selected===5&&previewIndex===3&&!previewVoid&&!sprint)channelWind(b,(1-previewAction)*2.24,reduced)
 if(previewIndex>=0&&!sprint){
  if(selected<21)transferWeight(b,selected,previewIndex,phase,selected===20&&previewIndex===3?!previewVoid:previewVoid,reduced)
  followThrough(b,demoKeys,phase)
 }
 if(!sprint&&previewIndex>=0&&!previewLift&&selected!==10&&selected!==11&&!(selected===21&&previewIndex===2)){
  plantFeet(b,selected,amount*(1-portraitMix))
 }
 b.plantStaff?.(-1.447)
 fitCape(b)
 if(sound&&!quiet){
  const voice=selected>=22?selected+2:selected===21?15:selected===20&&previewVoid?21:selected
  if(sprint)sound.motion(voice,.81,0,dodge,0,0)
  else if(previewIndex===2||(selected===5&&previewIndex===1))sound.motion(voice,.63,curSkill?.fly?lift:0,0,curSkill?.fly?0:amount,0,phase)
  else sound.coast()
 }
 for(let j=0;j<2;j++){
 const obj=thrown[j]
 obj.visible=previewIndex===0&&selected===(j?4:0)&&phase>.08&&phase<.94
 if(!obj.visible)continue
 const u=(phase-.08)/.86,fall=Math.sin(Math.PI*u),dir=j?-1:1
 const held=j?b.hammer:b.disc
 held.visible=false
 held.getWorldPosition(obj.position)
 obj.position.x+=dir*(j?.72:.43)*fall
 obj.position.y+=fall*(j?-.48:.34)
 obj.position.z+=fall*(j?1.3:.87)
 obj.rotation.set(j?0:.53*fall,0,(j?.43:0)+Math.PI*4*u)
 obj.updateWorldMatrix(true,true)
 }
 b.castWeapon=selected===4&&thrown[1].visible?thrown[1]:null
 for(let j=0;j<2;j++){
 const bot=studioBots[j]
 bot.root.visible=selected===10&&previewIndex===3&&previewAction>0
 if(bot.root.visible){
 const scale=.88*clamp(previewAction*5)*clamp((1.08-previewAction)*6)
 bot.root.scale.setScalar(scale);bot.pose(studioTime+j*.35,0,0,0,0,.66,previewAction*.42)
 fitCape(bot)
 }
 }
 beginCapePass(false)
 previewSpirits(selected===20&&previewVoid,dt,0,-1.15+up,reduced)
 // Orbit the whole scene. Rotating only the actor leaves the effects behind.
 const orbit=spin+(reduced?0:(selected===23?-.12:.21)*amount*Math.sin(phase*Math.PI))
 const view=previewOrigin.set(-Math.sin(orbit)*7,.26,Math.cos(orbit)*7)
 showFX.begin(studioTime,reduced,isCoarse||galleryLow||innerWidth<490,studioTime,view);showFX.animate(dt,0,-1.15+up,b)
 if(curSkill?.fly&&(previewIndex===2||(selected===5&&previewIndex===1)))showFX.travel(selected,b,0,-1.34+up,0,lift,phase)
 showFX.moving(selected,b,dodge,lift,0,0,0,pace,phase*1.91,previewIndex)
 showFX.signature(selected,b.model||b,enter,introTime,amount,portraitMix)
 showFX.finish()
 const guarding=selected===10&&previewIndex===1
 galleryClock.value=reduced?0:studioTime
 previewFields(b.model||b,selected,galleryClock.value,amount,previewVoid,reduced,portraitMix)
 if(selected===10){
  const heat=reduced?0:amount
  doomPodium.userData.charge.value=heat
  doomPodium.scale.setScalar(1.16+.14*heat)
 }
 galleryWard.visible=guarding
 if(guarding){
  galleryWard.position.set(0,up,0)
  expandWard(galleryWard,(1-previewAction)*1.91,1.12+.025*Math.sin(galleryClock.value*6))
 }
 halo.rotation.z=galleryClock.value*.07+turn*.5;standardHalo.opacity=.29+enter*.17;podium.rotation.z=-studioTime*.19
 studioCam.aspect=box.width/box.height
 focusMix+=(Number(zoom)-focusMix)*(reduced?1:1-Math.exp(-dt*12))
 const dist=1.31*lift+(previewIndex===3?.53*amount:0)+Math.max(selected>=11?[7.5,6.65,8.21,6.93,7.36,7.25,7.16,7.62,6.95,7.25,7.12,6.93,7.01][selected-11]:selected===4?7.67:selected===7?7.13:6.6,selected>=11?(selected===13?7.93:selected===11?7.35:6.65)/studioCam.aspect:0,(selected===5?6.35:5.25)/studioCam.aspect)
 studioCam.position.set(0,.26+.55*focusMix,dist+(Math.max(3.55,(selected===5?5.46:selected===3?5.25:4.26)/studioCam.aspect)-dist)*focusMix)
 const targetY=.668*focusMix+.29*lift
 ;(b.model||b).head.getWorldPosition(focal)
 if(selected===17)focal.y+=.036*portraitMix
 if(selected===18)focal.y+=.12*portraitMix
 studioCam.position.x=focal.x*portraitMix
 studioCam.position.z+=(focal.z+Math.max(selected===17?1.96:selected===18?2.56:selected===20?1.65:1.51,1.34/studioCam.aspect)-studioCam.position.z)*portraitMix
 studioCam.position.y+=(focal.y+.047-studioCam.position.y)*portraitMix
 studioCam.position.y-=(.48+.29*charge)*(1-focusMix)*(1-portraitMix)
 const windPreview=selected===5&&!previewVoid&&previewIndex===3
 const throwRoom=previewIndex===0?(selected===0?1.88:selected===4?1.36:selected===20?(previewVoid?2.35:1.43):0):previewIndex===3&&selected===10?1.3:windPreview?.72:0
 studioCam.position.z+=(throwRoom*amount*Math.sin(Math.PI*phase)+.12*kick-.16*charge-.12*framing)*(1-focusMix)*(1-portraitMix)
 // A damped contact impulse follows the same warped clock as the pose.
 const heavyCast=selected===21&&(previewIndex===1||previewIndex===3)||selected===3||selected===9||selected===14||selected===10&&(previewIndex===0||previewIndex===3)
 const elapsedHit=phase-.36
 const discharge=previewIndex===3&&selected===4
 const midnightHit=selected>=12&&selected<=14&&previewIndex>=0
 const cascade=selected===21&&previewIndex===3&&phase>.52
 const impulseAge=cascade?phase-(previewVoid&&phase>.73?.73:phase>.61?.61:.52):discharge&&phase>.57?phase-(phase>.76?.76:.57):
  selected===14&&previewIndex===3?phase-.415:elapsedHit
 const massKick=reduced||impulseAge<=0||previewIndex<0?0:
  (midnightHit?(previewIndex===1?.051:.126)*settings.shake:discharge?.087*settings.shake:heavyCast?.088*settings.shake:previewIndex===3?.047:.021)*amount*Math.exp(-impulseAge*14)*(1-portraitMix)
 studioCam.position.y+=massKick*Math.sin(impulseAge*65)
 studioCam.position.z-=massKick*.86*Math.sin(impulseAge*31)
 illuminate(studioTime,studioCam.aspect,studioTint,enter+kick+.4*amount,b.root.rotation.y,isCoarse||galleryLow||innerWidth<490)
 const framingWeight=amount*Math.sin(Math.PI*phase)*(1-focusMix)*(1-portraitMix)
 const offset=selected===2&&(previewIndex===0||previewIndex===3)?.54:
  selected===5&&!previewVoid?([.56,.24,0,0][previewIndex]||0):
  selected===23&&previewIndex!==1?.36:selected===22?0:previewIndex===0?({0:.14,2:.2,4:-.48,7:.21,8:.18,9:.21,11:-.33,12:.15,14:.22,15:.31,17:.18,18:.24})[selected]||0:0
 const wide=previewIndex===3&&[0,1,4,6,8,9,12,15,17,19,23].includes(selected)
 studioCam.position.z+=framingWeight*(selected===22||selected===23&&previewIndex===1?.91:wide?.78:Math.abs(offset)*2.4)
 const windFraming=windPreview?(.12+.34*clamp(phase*1.85))*(1-focusMix)*(1-portraitMix):0
 const aimX=focal.x*portraitMix+windFraming+offset*framingWeight
 const distance=studioCam.position.z
 studioCam.position.x-=Math.sin(orbit)*distance
 studioCam.position.z=Math.cos(orbit)*distance
 backdrop.position.set(Math.sin(orbit)*1.48,.22,-Math.cos(orbit)*1.48)
 halo.position.set(Math.sin(orbit)*1.78,0,-Math.cos(orbit)*1.78)
 halo.rotation.y=-orbit
 studioCam.lookAt(aimX,targetY+(focal.y-targetY)*portraitMix,0);studioCam.updateProjectionMatrix()
 R.setViewport(0,0,innerWidth,innerHeight);R.setClearColor(0x010906);R.clear()
 const recoilTime=selected===17&&previewIndex===3&&phase>.745?phase-.745:impulseAge
 const recoilPower=midnightHit?[.78,.36,.72,1][previewIndex]:previewIndex===3?.83:previewIndex===0?.48:0
 previewOrigin.set(0,.01+up,.38)
 if(selected===2)previewOrigin.set(previewIndex===3?1.57:1.68,previewIndex===3?-.3:.19,.85)
 if(discharge)previewOrigin.set(-1.05,-1.19,.18)
 if(midnightHit&&previewIndex===0)previewOrigin.set(selected===12?1.42:selected===13?-.74:1.25,selected===12?.09:-.31,.66)
 if(midnightHit&&previewIndex===3)previewOrigin.set(0,selected===14?-.62:-.87,.54)
 if(selected===4&&previewIndex===0)previewOrigin.set(-1.12,-.07,.69)
 if(selected===17)previewOrigin.set(0,-.37,.64)
 if(selected===3&&previewIndex===3)previewOrigin.set(0,-1.23,.22)
 postFX(studio,studioCam,box.x,innerHeight-box.bottom,box.width,box.height,{
  shockPower:reduced||sprint||selected===5?0:recoilPower*settings.shake,
  shockAge:recoilTime/.19,shockOrigin:previewOrigin,shockColor:formColor(selected,previewVoid),
  supersample:settings.quality==='low'?1:galleryLow?1.25:1.75,
  sampleBudget:galleryLow?960000:settings.quality==='high'?3600000:2304000,
  cavities:!galleryLow,
  bloom:reduced?.05:.088+.025*kick,
  threshold:.95,
  exposure:1.08,
  clarity:reduced?.24:.38,
  vignette:.2,
  darkness:selected===10?.12+.08*amount:previewVoid&&selected!==21?.32:0,
  renderScale:settings.quality==='low'?.85:1,
  skipClarity:false,
  skipBloom:false,
  low:isCoarse||galleryLow||innerWidth<490
 })
 R.setViewport(0,0,innerWidth,innerHeight)
}
function closeGallery(){restoreModel();modeSet('menu')}
function applyGallery(){
 restoreModel()
 if(viewingHeroes){selectHero(selected);modeSet('menu')}
 else{practice=selected;rushMode=false;start()}
}
function browse(heroMode){
 zoom=faceView=false;focusMix=portraitMix=0;describeZoom()
 viewingHeroes=heroMode;describeZoom()
 $('chooser').classList.toggle('heroes',heroMode)
 modeSet('gallery');pick(heroMode?player:player===0?10:0)
}
$('galleryButton').onclick=()=>browse(false)
$('heroPick').onclick=()=>browse(true)
$('back').onclick=closeGallery;$('trial').onclick=applyGallery
const originalHelp=document.querySelector('#sheet article').innerHTML.split('<button')[0]
function setWords(){
 translateVisits()
 hub.translate()
 document.documentElement.lang=language()
 $('language').innerHTML=L('<span>VI</span> EN','VI <span>EN</span>')
 $('themes').innerHTML='<option value="-1">'+L('Tự động theo tướng','Auto · Hero realm')+'</option>'+worlds.map((a,i)=>'<option value="'+i+'">'+zone(i)+'</option>').join('')
 $('themes').value=theme
 $('galleryButton').textContent=L('Đấu tập với boss','Boss practice')
 $('rushBtn').textContent=L('Boss Rush · 5 Boss','Boss Rush · 5 Boss')
 $('draftKicker').textContent=L('ĐÃ HẠ BOSS · CHỌN THÁNH VẬT','BOSS DEFEATED · CHOOSE BLESSING')
 $('draftTitle').textContent=L('Chọn Thánh vật Cường hóa','Choose a Roguelite Blessing')
 $('draftHint').textContent=L('Nhấn phím 1, 2, 3 hoặc chạm vào thẻ để nhận hiệu ứng vĩnh viễn trong ván','Press 1, 2, 3 or tap a card to empower this run')
 syncTitleUI()
 $('help').lastChild.textContent=L(' Học chơi / Cách chơi',' Training / How to play')
 $('abandon').textContent=L('Về menu','Main menu')
 $('back').textContent=L('‹   Quay lại','‹   Back')
 describeZoom()
 $('jumpLabel').textContent=L('Nhảy','Jump')
 $('tips').lastChild.textContent=L(' ĐỔI LÀN',' MOVE')
 const close=$('close'),article=document.querySelector('#sheet article')
 article.innerHTML=L(originalHelp,helpEN);article.appendChild(close)
 const learn=document.createElement('button');learn.id='learnButton';learn.textContent=L('Bắt đầu hướng dẫn tương tác','Start interactive training');learn.onclick=()=>{$('sheet').hidden=true;startTraining()};article.prepend(learn)
 close.textContent=L('Đã hiểu','Got it')
 for(const [id,word] of Object.entries({themes:L('Bối cảnh','Realm'),audio:L('Âm thanh','Sound'),motion:L('Giảm chuyển động','Reduce motion'),pause:L('Tạm dừng','Pause'),journal:L('Sổ chiến tích','Run chronicle'),hideBook:L('Đóng','Close'),prev:L('Trước','Previous'),next:L('Sau','Next')})){
 $(id).title=word;$(id).setAttribute('aria-label',word)
 }
 refreshPowers(player===5?mastery.corrupt:player===20&&voidForm);updateMenu()
 $('realm').textContent=zone(currentWorld<0?kit.world:currentWorld)
 if(mode==='pause'){messageTime=0;$('toast').textContent='';for(const n of ['caption','dealt','feedback'])$(n).textContent=''}
 if(mode==='gallery')pick(selected)
}
$('language').onclick=()=>{flip();setWords()}
function closeBook(){
 $('history').hidden=true
 $('chooser').inert=false
 $('tools').inert=$('menu').inert=false
 $('journal').focus()
}
function toggleBook(){
 if(!$('history').hidden){closeBook();return}
 if(mode==='play')pause()
 stopCombo();sound?.coast();journal(best,()=>{equipReward('');syncTitleUI()});$('history').hidden=false;$('chooser').inert=true
 $('tools').inert=$('menu').inert=true
 $('hideBook').focus()
}
$('journal').onclick=$('best').onclick=toggleBook
$('hideBook').onclick=closeBook
$('history').onclick=e=>{if(e.target===$('history'))closeBook()}
$('themes').onchange=()=>{theme=+$('themes').value;try{localStorage.cfTheme=theme}catch{};currentWorld=-1}
$('prev').onclick=()=>pick(order[(order.indexOf(selected)+order.length-1)%order.length]);$('next').onclick=()=>pick(order[(order.indexOf(selected)+1)%order.length])
$('stage').onpointerdown=e=>{dragX=e.clientX;$('stage').setPointerCapture(e.pointerId)}
$('stage').onpointermove=e=>{if(dragX!==null){spin+=(e.clientX-dragX)*.014;dragX=e.clientX}}
$('stage').onlostpointercapture=()=>dragX=null

evaluateAchievements()
selectHero(player);setWords();modeSet('menu');applySettings()
// Open a read-only gallery selection without changing the saved runner.
const galleryLink=/^#hero-(\d{1,2})(?:-([0123]))?$/.exec(location.hash)
if(galleryLink&&Number(galleryLink[1])<=26){
 const id=Number(galleryLink[1]),silent=quiet
 quiet=true
 browse(true);pick(id>=25?id-3:id>=23?21:id===22?5:Math.min(20,id))
 if(id===24){previewVoid=true;renderCards()}
 if(id===21||id===22){previewVoid=true;bosses[selected].setForm(true);renderCards()}
 if(galleryLink[2]!==undefined)previewSkill(Number(galleryLink[2]))
 quiet=silent
}
const warmedBosses=new Set()
function compileSceneSet(targets){
 try{
  const savedVis=[]
  for(const o of targets){if(o){savedVis.push([o,o.visible]);o.visible=true}}
  R.compile(scene,camera)
  for(const [o,v] of savedVis)o.visible=v
 }catch{}
}
try{
 const initTargets=[bosses[onDeck()]?.root]
 for(const s of specials)initTargets.push(s.root)
 for(const c of clones)initTargets.push(c.root)
 compileSceneSet(initTargets)
 warmedBosses.add(onDeck())
 R.compile(studio,studioCam)
}catch{}
{
 const warmOrder=[...route,10]
 let warmPos=0
 const idle=fn=>setTimeout(()=>{if(window.requestIdleCallback)window.requestIdleCallback(fn);else fn()},1250)
 const warmStep=()=>{
  if(mode==='menu'&&!hub.isOpen()&&!document.hidden&&outsideEffects.stats().bursts===0){
   while(warmPos<warmOrder.length&&warmedBosses.has(warmOrder[warmPos]))warmPos++
   if(warmPos<warmOrder.length){
    const id=warmOrder[warmPos++]
    warmedBosses.add(id)
    compileSceneSet([bosses[id]?.root])
   }
  }
  if(warmPos<warmOrder.length){
   if(mode==='menu')idle(warmStep)
   else setTimeout(warmStep,400)
  }
 }
 idle(warmStep)
}
requestAnimationFrame(frame)
