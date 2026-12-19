import {masonry} from './masonry.js'
import {shieldModel,hammerModel} from './relics.js'
import * as T from 'three'
import {worlds} from './arsenal.js'
const tau=Math.PI*2
const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,10,8),gem=new T.OctahedronGeometry(),cone=new T.ConeGeometry(1,1,8),arc=new T.TorusGeometry(1,.055,4,18),cyl=new T.CylinderGeometry(.75,1,1,10)
// Variations in the crown break up the silhouettes of nearby trees.
const foliage=new T.IcosahedronGeometry(1,1)
const leaf=foliage.attributes.position
for(let j=0;j<leaf.count;j++){
 const x=leaf.getX(j),y=leaf.getY(j),z=leaf.getZ(j),r=1+.17*Math.sin(13*x+24*y)*Math.cos(11*z+34*x)+.075*Math.sin(23*y+12*z)
 leaf.setXYZ(j,x*r,y*r,z*r)
}
foliage.computeVertexNormals()
const group=(p)=>{let g=new T.Group();p.add(g);return g}
const flat=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
function m(p,geo,mat,x,y,z,w,h=w,d=w,rz=0){const a=new T.Mesh(geo,mat);a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.z=rz;p.add(a);return a}
export function realms(scene,skyMat,hemi,rubble,sparks,dials,U,bridgeLights=[],bridgeCores=[],archEmissives=[]){
 const tint={value:new T.Vector3(0,1,0)},mix={value:0},realmUniform={value:0}
 skyMat.onBeforeCompile=shader=>{
 shader.uniforms.skyTint=tint;shader.uniforms.grade=mix;shader.uniforms.realmId=realmUniform
 shader.fragmentShader='uniform vec3 skyTint;uniform float grade,realmId;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float lum=diffuseColor.g;
 float band=smoothstep(.45,.95,lum);
 vec3 graded=skyTint*lum+vec3(smoothstep(.48,1.,lum)*.54)+lum*.035;
 graded+=skyTint*band*.18;
 diffuseColor.rgb=mix(diffuseColor.rgb,graded,grade);`)
 }
 const lanternHues=[0x58ffa8,0x7ce8ff,0xff8b2e,0xd57eff,0xc6ff58,0xff48b8,0xff7842,0x4dffeb,0xffda68,0x99bfff]
 const towerStyles=[
  // Jade Citadel: neo-Gothic emerald spires & buttresses
  [0x152520,0x273f36,0x49ff9e],
  // Polar Crown: glacial ice & silver-blue peaks
  [0x1f3a56,0x4e89b4,0x8ae8ff],
  // Solar Forge: obsidian steel & molten plasma rings
  [0x29151c,0x4d231f,0xff9636],
  // Astral Rift: floating obsidian shards & violet portals
  [0x1e1338,0x41216d,0xdf82ff],
  // Sunken Wilds: sunlit mossy ruins & lush canopies
  [0x263222,0x46522e,0xffe87d],
  // Neon Reach: sleek dark glass megatowers & cyan/magenta neon
  [0x0c132d,0x1d2b57,0x4ef0ff]
 ]
 let deco=[],obj=new T.Object3D(),scratch=new T.Color()
 for(let i=0;i<worlds.length;i++){
  let layer=group(scene),parts=new Map();deco.push(layer)
  const [darkCol,midCol,glowCol]=towerStyles[i]||[worlds[i][3],worlds[i][4],lanternHues[i]]
  function inst(geo,c,x,y,z,w,h,d,a=0,b=0,ry=0){
   if(!parts.has(geo))parts.set(geo,[])
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(b,ry,a);obj.updateMatrix()
   parts.get(geo).push([obj.matrix.clone(),c])
  }
  for(let j=0;j<11;j++)for(let s of [-1,1]){
   // Roadside landmarks repeat at the same pitch as the bridge.
   const depth=3-j*8,bank=s*4.74
   if(i===0||i===6){
    // Suspended lanterns with a crossed timber bracket.
    inst(cyl,midCol,bank,1.44,depth,.085,3.55,.085)
    inst(cube,darkCol,bank-s*.28,3,depth,1.22,.1,.13,s*.1)
    inst(cube,midCol,bank-s*.22,2.73,depth,.74,.09,.09,-s*.78)
    inst(cyl,glowCol,bank-s*.67,2.46,depth,.17,.46,.17)
    for(const y of [2.19,2.73])inst(cone,midCol,bank-s*.67,y,depth,.31,.18,.31)
   }else if(i===1||i===2){
    for(let k=-2;k<=2;k++){
     const h=1.78-.51*Math.abs(k)
     inst(gem,k===0?glowCol:midCol,bank+s*.21*k,.26,depth+.29*k,.19,h,.26,-s*k*.25)
    }
   }else if(i===4||i===7){
    // Bioluminescent fronds.
    for(let k=-2;k<=2;k++){
     const a=k*.44
     inst(gem,midCol,bank+.67*Math.sin(a),.6*Math.cos(a),depth,.124,.96,.14,-a)
     inst(gem,glowCol,bank+1.44*Math.sin(a),1.36*Math.cos(a),depth,.059,.21,.059,-a)
    }
   }else if(i===3||i===8){
    inst(cyl,midCol,bank,.44,depth,.27,1.23,.27)
    for(const tilt of [-.68,.68])inst(arc,glowCol,bank,1.96,depth,.86,.86,.86,tilt,.85)
    inst(gem,glowCol,bank,1.96,depth,.21,.52,.21)
   }else{
    for(let k=0;k<3;k++){
     inst(cube,darkCol,bank+s*.24*k,.58+k*.46,depth,.37,2.12+k*.49,.48,-s*.16)
     inst(cube,glowCol,bank+s*(.24*k+.13),1.38+k*.68,depth+.26,.25,.11,.06)
    }
   }
   let z=7-j*8,k=6.2*s,h=3.2+((j*17+(s+1)*3)%8),far=11.5+((j*11)%9)
   if(i===0){
    // Jade Citadel: foreground & midground obsidian-jade cathedrals, energy conduits, floating crystals
    inst(cube,darkCol,k*1.15,h*.5-2,z,2.1,h+4,2.1)
    inst(cone,midCol,k*1.15,h+1.3,z,1.35,2.8,1.35)
    inst(cube,glowCol,k*1.15-s*1.06,h*.45-1,z+.75,.07,h+1,.07)
    inst(gem,glowCol,k*.92,h*.35+.8,z,.28,1.05,.28)
    for(let b of [-1,1])inst(gem,0x9effc8,k*.92+b*.33,h*.35+.58,z,.07,.58,.07,b*.26)
    // Distant citadel skyline
    inst(cube,darkCol,s*far,h*.95-3,z-3,3.2,h*2.1,3.2)
    inst(cone,midCol,s*far,h*2.05-.4,z-3,2.1,4.6,2.1)
    inst(cube,glowCol,s*(far-1.6),h*.8,z-3,.09,h*1.4,.12)
   }
   if(i===1){
    // Polar Crown: layered crystal ice peaks, frosted spires & glacial halo rings
    for(let u=0;u<4;u++){
     inst(cone,[0x4ea3cc,0x92e6ff,0x275788,0x66c6eb][u],(5.4+u*.95)*s,h*.28-.8,z+u*.32,.98,h*1.1+u*1.2,.98,-s*(.16+u*.065))
    }
    inst(cone,0x7cd8f5,s*far,h*1.15,z-2,2.4,h*2.6,2.4,-s*.08)
    inst(gem,0x6fd8ff,k*1.02,h*.72+1.2,z,.42,1.15,.42,.1*s)
    if(j%2===0)inst(arc,0x9ef0ff,k*1.02,h*.72+1.3,z,.88,.88,1,0,1.45,s*.3)
   }
   if(i===2){
    // Solar Forge: monolithic forge pillars, spinning plasma halos & molten channels
    inst(cube,darkCol,k,1.4,z,1.45,8.4,1.45)
    inst(cyl,midCol,s*far,h*.9,z-2.5,2.4,h*2.2,2.4)
    inst(cube,0xff5929,s*far,h*.9,z-1.2,.18,h*1.8,.14)
    for(let u=0;u<3;u++){
     inst(arc,u===1?0xffcf59:0xff662b,k,4.85+u*.78,z,1.08-u*.16,1.08-u*.16,1,0,1.57)
     inst(cube,0xff562b,k+s*(u-1)*.36,1.4,z+.76,.09,7.4,.07)
    }
    // Ribbed furnace jackets and recessed banks of vents.
    for(let tier=0;tier<4;tier++){
     const y=.04+1.28*tier
     inst(cube,0x191923,k,y,z,1.82,.24,1.76)
     inst(cube,0x885037,k,y+.13,z,1.76,.055,1.71)
     for(let n=0;n<4;n++){
      inst(cube,0x19151d,k-s*.748,y+.28+n*.211,z,.12,.167,1.16,0,.18)
      inst(cube,n%2?0xb63e17:0xf88334,k-s*.791,y+.34+n*.211,z,.047,.054,1.04)
     }
    }
    for(const side of [-1,1]){
     inst(cube,0x392c31,k-s*1.12,.54,z+side*.67,.35,4.6,.43,-s*.36)
     inst(cyl,0x825434,k+s*.75,2,z+side*.73,.142,6.5,.142)
     inst(cone,0x211923,k+s*1.86,2.42,z+side*.89,.62,h*.69,.59,s*.19)
    }
    inst(gem,0xffcc6b,k,5.65,z,.4,1.38,.4)
   }
   if(i===3){
    // Astral Rift: floating shard monoliths, tilted mirror rings & cosmic crystal clusters
    inst(cube,darkCol,s*(far+.8),h*.85+1.8,z-2,2.1,h*1.4,2.1,.18*s,.14,s*.3)
    inst(arc,0xd980ff,s*(far+.8),h*.85+2.2,z-2,2.1,2.1,1,.35*s,1.15)
    for(let u=0;u<5;u++){
     inst(gem,[0x6e2ec9,0xd58bff,0x9948f5][u%3],k+s*(u-2)*.33,5+h*.28-.33*Math.abs(u-2),z+.42*Math.cos(u),.14,1.52-.32*Math.abs(u-2),.25,s*(2-u)*.26,u*.17)
    }
    inst(gem,0xf0b2ff,k,5.1+h*.28,z,.48,1.24,.48)
    inst(arc,0xffb759,k,5.1+h*.28,z,1.05,1.05,1,s*.4,1.2)
   }
   if(i===4){
    // Sunken Wilds: ancient moss pillars, layered canopy trees & glowing golden firefly pods
    inst(cyl,0x333c29,s*far,h*.6,z-2.5,1.9,h*1.6,1.9)
    inst(cone,0x423725,k,2,z,.62,10.5,.6,s*.09)
    for(let b of [-1,1]){
     inst(cone,0x614127,k+b*.74,h*.235+1.98,z,.28,4.2,.25,-b*.56,.31*b)
     for(let n=0;n<6;n++)inst(foliage,[0x486819,0x8a9526,0x2a4a21][n%3],k+b*(.83+.78*Math.sin(n*7.56)),h*.47+2.08+Math.sin(n*13.31),z+Math.cos(n*1.68)*1.4,.85,.62,.98,n*.21)
    }
    for(let u=0;u<5;u++)inst(foliage,[0x4e812e,0x7b9924,0x396526,0xb5c030,0x627c29][u],k+Math.sin(u*3)*1.25,h*.47+2.35+u*.34,z+Math.cos(u*4)*1.32,1.65,.96,1.88)
    for(let u=0;u<4;u++)inst(gem,0xffe885,k*.74,h*.26+1.1+u*.45,z+u*.64,.08,.24,.08)
   }
   if(i===5){
    // Neon Reach: sleek futuristic cyber-skyscrapers, vertical neon light fins & high sky-gantries
    inst(cube,darkCol,k,2.2,z,1.35,h*1.75,1.35)
    inst(cube,midCol,s*far,h*1.1,z-2.5,3.1,h*2.5,3.1)
    for(let u of [-1,1]){
     inst(cube,u===1?0x58e8ff:0xff4ec6,k+.68*u,2.2,z+.71,.085,h*1.75,.085)
     inst(cube,u===1?0xff4ec6:0x58e8ff,s*(far-1.58),h*1.1,z-2.5+u*1.2,.09,h*2.3,.09)
    }
    for(let u=0;u<5;u++)inst(cube,u%2?0x58e8ff:0xec65ff,k,1+u*.58,z+.72,.92,.082,.1)
    inst(cone,0x58e8ff,k,h*.88+2.6,z,.12,1.6,.12)
    if(j%3===1){
     inst(cube,0x141b3d,s*8.2,13.6,z,4.8,.24,.55)
     inst(cube,j%2?0x58e8ff:0xff4ec6,s*8.2,13.44,z+.25,4.8,.08,.08)
     inst(arc,j%2?0x58e8ff:0xff4ec6,k*1.12,h*.6+3.2,z,.75,.75,1,.2*s,1.1)
    }
   }
   if(i===6){
    // Vermilion gates and maple boughs above the gorge.
    inst(cone,darkCol,s*far,0,z,5,h*2.6,5)
    inst(cube,0xc03120,k,3,z,.46,8,.46)
    inst(cube,0x231420,k,1,z,.57,2,.57)
    inst(cube,midCol,k,6.8,z,4.3,.35,.69,s*.07)
    inst(cube,0xf6471f,k,6.1,z,3.5,.2,.36)
    inst(gem,glowCol,k-s*.9,5.42,z,.29,.58,.29)
    inst(cone,0x452222,k+s*2.5,2,z-2,.46,9,.47,-s*.15)
    for(let u=0;u<6;u++){
     const dy=h*.39+u*.58,dx=s*(1.8+1.41*Math.sin(u*4+j))
     inst(cone,0x532623,k+(dx+s*2.5)*.5,dy-.64,z-2,.13,3,.14,s*(2.5-dx*s)*.44)
     inst(foliage,[0xfb6624,0x941335,0xc93420][u%3],k+dx,dy,z-2+Math.cos(u),1.56,.79,1.62,u*.47)
    }
   }
   if(i===7){
    // Coral fans and jellyfish bells.
    inst(orb,midCol,k,-1,z,2.2,2,2.1)
    for(let u=-3;u<=3;u++){
     let x=k+u*.42,y=2+Math.cos(u)*.64
     inst(cone,u%2?0xc24176:0xff8965,x,y*.48,z,.22,y+.8,.28,-u*.16)
     inst(gem,glowCol,x+u*.18,y,z,.12,.26,.12)
     inst(cone,0x43aec9,k+s*2+u*.19,h+1.4,z-3,.047,2+.7*Math.cos(u),.05,u*.07)
    }
    inst(orb,0x34c7ce,k+s*2,h+2.5,z-3,1.42,.86,1.42)
    inst(arc,glowCol,k+s*2,h+2.35,z-3,1.4,1.4,1,0,1.57)
   }
   if(i===8){
    inst(cone,0xd48337,far*s,0,z,6,h*1.7,6,0,0,.78)
    inst(cube,darkCol,k,1,z,1.5,5,1.5)
    inst(cone,0xe29945,k,4,z,1.06,1,1,0,0,.78)
    inst(gem,glowCol,k,6.7,z,.36,.36,.36)
    for(let u=0;u<3;u++)inst(arc,glowCol,k,6.7,z,1.75,1.75,1,u*.92,.45,u*.77)
   }
   if(i===9){
    inst(cube,darkCol,s*far,2,z,3,h*2,4)
    inst(cube,midCol,s*8,4,z,1,12,1)
    for(let u=0;u<4;u++){
     inst(cube,0x8996b8,s*7.3,u*2,z,2,.38,2)
     inst(gem,u%2?0xff7839:glowCol,s*6.25,u*2,z,.12,.12,.55)
    }
    if(s===1){
     inst(arc,0x4966b8,0,1,z,5.9,7,.42)
     inst(arc,0x1d243b,0,1,z-.42,6.2,7.3,1.2)
    }
   }
  }
  for(let [geo,entries] of parts){
   const isEmissive=(geo===arc&&i!==9)||(geo===gem&&(i===0||i===2||i>=5))
   let block=new T.InstancedMesh(geo,isEmissive?flat(0xd8e8ff):masonry(0xffffff,i===2||i===5||i===9?1:2),entries.length)
   entries.forEach(([a,c],j)=>{block.setMatrixAt(j,a);block.setColorAt(j,scratch.set(c))})
   layer.add(block)
  }
 }
 let active=-1
 function apply(i){
  if(active===i)return
  active=i
  let [name,f,c,stone,shade]=worlds[i]
  scene.fog.color.set(f);hemi.color.set(c).lerp(new T.Color(0xe7ffee),.61)
  rubble.material.color.set(c).lerp(new T.Color(stone),.45)
  sparks.material.color.set(c);for(let r of dials)r.material.color.set(c).lerp(new T.Color(0xffffff),.42)
  const lh=lanternHues[i]
  for(let o of bridgeLights)o.material.color.set(lh)
  for(let m of bridgeCores)m.color.set(lh)
  for(let o of archEmissives)o.color.set(lh)
  tint.value.fromArray(scratch.set(c).toArray());mix.value=i===0?0:.96
  realmUniform.value=i
  U.tint.value.set(c);U.mist.value.set(f);U.realm.value=i;U.accent.value.set(lh)
  deco.forEach((o,j)=>o.visible=i===j)
 }
 return {apply,scroll(z){if(active>=0)deco[active].position.z=z%8}}
}
export function extraEnemy(scene,type){
 const root=group(scene),core=group(root)
 const hue={scorpion:0xc2ff42,oracle:0xffc358,sentinel:0x68adff,wyvern:0x20ffc9,crawler:0xff2757,drone:0x5de0ff,brute:0xff7636,wisp:0xeb82ff,mimic:0xff448e}[type]
 const glow=flat(hue),dark=new T.MeshStandardMaterial({color:0x1d2036,metalness:.62,roughness:.36}),light=new T.MeshStandardMaterial({color:hue,metalness:.48,roughness:.28}),white=flat(0xfff2dc)
 if(type==='drone'){
  m(core,gem,dark,0,0,0,.72,.46,.62)
  m(core,orb,glow,0,0,.39,.21,.16,.18)
  for(let j=0;j<8;j++){
   const a=j*tau/8
   m(core,cube,dark,.29*Math.sin(a),.29*Math.cos(a),.37,.109,.134,.148,-a)
  }
  m(core,orb,dark,0,0,.548,.097,.081,.043)
  m(core,orb,white,0,0,.586,.036)
  m(core,arc,white,0,0,.36,.24).rotation.x=.15
  for(let s of [-1,1]){
   m(core,cube,light,s*.59,.12,0,.64,.09,.19,s*.46)
   m(core,arc,glow,s*.71,.24,0,.31).rotation.x=1.2
   m(core,gem,glow,s*.24,-.12,-.36,.11,.11,.26)
  }
 }
 if(type==='brute'){
  m(core,cube,dark,0,0,0,1.08,1.12,.82)
  m(core,gem,light,0,.76,0,.4,.46,.42)
  m(core,cube,white,0,.73,.34,.38,.075,.05)
  for(let s of [-1,1]){
   for(let j=0;j<3;j++){
    m(core,cube,dark,s*.302,.318-j*.242,.428,.48,.179,.105,s*.27)
    m(core,cone,light,s*(.49+.112*j),.639-.076*j,-.027,.098,.372,.094,-s*(.33+.19*j))
    m(core,gem,dark,s*(.531+j*.126),-.576,.307,.078,.194,.095,s*.12)
   }
   m(core,cube,dark,s*.178,.812,.327,.37,.091,.117,s*.21)
   m(core,gem,light,s*.64,.38,0,.38,.36,.36,s*.3)
   m(core,cube,dark,s*.66,-.17,.12,.44,.74,.52)
   m(core,cube,glow,s*.66,-.34,.12,.46,.075,.55)
   m(core,cube,light,s*.29,-.72,0,.39,.5,.54)
  }
  m(core,gem,glow,0,.04,.43,.22,.3,.09)
  m(core,arc,white,0,.04,.42,.24)
 }
 if(type==='wisp'){
  m(core,gem,glow,0,0,0,.38,.72,.38)
  m(core,arc,white,0,0,0,.64)
  m(core,arc,glow,0,0,0,.82).rotation.x=1.04
  m(core,arc,glow,0,0,0,.82).rotation.y=1.04
  for(let j=0;j<7;j++){
   const a=j*tau/7
   m(core,gem,dark,.46*Math.sin(a),.46*Math.cos(a),.105,.113,.29,.123,-a)
   m(core,gem,light,.51*Math.sin(a),.51*Math.cos(a),.204,.044,.154,.03,-a)
  }
  m(core,orb,dark,0,0,.34,.19);m(core,orb,white,0,0,.5,.085)
 }
 if(type==='mimic'){
  m(core,orb,dark,0,0,0,.61,.42,.53)
  m(core,arc,glow,0,.08,0,.58).rotation.x=1.57
  for(let s of [-1,1]){
   m(core,gem,light,s*.256,.219,.401,.246,.068,.084,s*.45)
   m(core,cone,dark,s*.347,.36,.09,.15,.423,.14,-s*.55)
   for(let j=0;j<3;j++)m(core,gem,light,s*(.238+.079*j),-.096,.454-.051*j,.045,.082,.058,s*.26)
   m(core,orb,glow,s*.21,.08,.47,.098)
   for(let j=0;j<3;j++){
    m(core,cube,light,s*.58,.07,j*.28-.4,.65,.09,.09,s*.68)
    m(core,cone,dark,s*.8,-.052,j*.28-.4,.105,.74,.086,-s*2.91)
   }
   m(core,cone,white,s*.16,-.24,.49,.085,.31,.065,Math.PI)
   m(core,cone,white,s*.07,-.23,.51,.06,.23,.05,Math.PI)
  }
 }
 const moving=[]
 const sting=type==='scorpion',seer=type==='oracle',guard=type==='sentinel'
 if(sting||seer||guard){
  m(core,gem,dark,0,0,0,.59,sting?.32:.78,.49)
  m(core,gem,light,0,.04,.2,.46,sting?.21:.51,.38)
  m(core,orb,glow,0,.07,.54,.22,.075,.06)
  if(seer){
   m(core,arc,glow,0,.13,-.15,.66)
   m(core,gem,white,0,.81,0,.08,.17,.09)
   for(let j=-2;j<=2;j++)m(core,gem,dark,j*.15,-.56,0,.11,.58-Math.abs(j)*.12,.19,j*.19)
  }else if(sting){
   for(let j=0;j<5;j++)m(core,orb,j===4?glow:dark,0,j*.16,-.46+.052*j*j,.106,.14,.13)
  }else{
   m(core,gem,dark,0,.61,0,.34,.38,.32)
   m(core,cube,glow,0,.65,.26,.33,.046,.06)
  }
  for(const side of [-1,1]){
   const limb=group(core);moving.push(limb)
   limb.position.set(side*.47,sting?0:.14,.18)
   if(sting){
    for(let j=0;j<3;j++)m(core,gem,dark,side*.47,-.14,.25-j*.25,.085,.37,.09,side*.82)
    for(const sign of [-1,1])m(limb,gem,sign===1?light:dark,side*.12,sign*.08,.28,.15,.074,.39,sign*.23)
   }else if(seer){
    for(let j=0;j<3;j++)m(limb,gem,j===1?glow:light,side*.16,j*.23-.21,0,.12,.31,.11,-side*.6)
   }else{
    m(core,cube,dark,side*.24,-.64,0,.35,.64,.44)
    m(limb,gem,light,side*.1,-.08,.15,.36,.94,.36,-side*.18)
    m(limb,gem,glow,side*.08,-.08,.48,.054,.48,.07,-side*.18)
   }
  }
 }
 const wings=type==='wyvern',burrow=type==='crawler'
 if(wings||burrow){
  m(core,gem,dark,0,0,0,.43,.37,.68)
  m(core,gem,light,0,.09,.39,.29,.24,.4)
  for(let i=0;i<4;i++){
   m(core,cone,light,0,.33,-.12*i,.09,.29,.11,-.1)
   m(core,gem,glow,0,.06,-.46-.16*i,.16-i*.027,.13,.26)
  }
  for(const side of [-1,1]){
   m(core,gem,white,side*.12,.15,.602,.079,.036,.073,.42*side)
   m(core,cone,glow,side*.19,-.064,.55,.057,.21,.057,Math.PI+side*.38)
   if(wings){
    const wing=group(core);wing.position.set(side*.24,.14,0);moving.push(wing)
    for(let i=0;i<4;i++){
     const x=side*(.16+i*.129),y=.16+i*.083
     m(wing,gem,dark,x,y,-i*.064,.16,.46,.115,-side*.51)
     m(wing,gem,glow,x,y+.11,-i*.064+.093,.036,.32,.044,-side*.51)
    }
   }else for(let j=0;j<3;j++){
    const leg=group(core);leg.position.set(side*.27,0,.32-j*.31);moving.push(leg)
    m(leg,cube,light,side*.21,.1,0,.54,.095,.12,side*.5)
    m(leg,gem,dark,side*.49,-.08,0,.107,.417,.105,side*.34)
    m(leg,gem,glow,side*.433,.192,0,.103,.1,.1)
   }
  }
 }
 for(let j of [-1,1]){
  if(type==='drone'){
   const fan=group(core);fan.position.set(j*.71,.225,0)
   m(fan,orb,dark,0,0,0,.095)
   for(let k=0;k<3;k++)m(fan,cube,glow,0,0,0,.51,.02,.058).rotation.y=k*1.047
   moving.push(fan)
  }
  if(type==='wisp'){
   const crescent=group(core)
   for(let k=0;k<5;k++)m(crescent,gem,k===0?white:light,.77*Math.cos(k*.28),.77*Math.sin(k*.28),j*.11,.048,.13,.065,k*.28)
   moving.push(crescent)
  }
  if(type==='brute'||type==='mimic'){
   const limb=group(core)
   limb.position.set(j*(type==='brute'?.7:.51),type==='brute'?.2:.04,.26)
   m(limb,gem,light,j*.14,-.17,.02,.12,.4,.125,j*.44)
   m(limb,gem,white,j*.22,-.38,.11,.075,.2,.075,j*.32)
   moving.push(limb)
  }
 }
 root.visible=false
 return {root,core,hue,pose(t,z,seed=0){
  const a=t*3.7+seed*1.72,flying=type==='wisp'||type==='drone',dive=Math.min(1,Math.max(0,(z+9)/8))
  if(sting||seer||guard){
   const load=Math.sin(dive*Math.PI)
   core.position.set(0,(sting?.38:seer?1.48:1)+Math.sin(a*2)*(seer?.19:.036)-load*.09,0)
   core.rotation.set(.34*dive-.2*load,.14*Math.sin(a),seer?.17*Math.cos(a):0)
   moving.forEach((limb,j)=>{
    const sign=j?1:-1
    limb.rotation.set(-dive*.68,sign*(load*.63-dive*.32),sign*(seer?.42*Math.sin(a):.12*Math.cos(a)+load*.56))
   })
   return
  }
  if(wings||burrow){
   core.position.set(wings?.31*Math.sin(a)*(1-dive):0,wings?1.65+.19*Math.sin(a*2)-.64*dive:.47+.041*Math.sin(4*a),0)
   core.rotation.set(wings?.44*dive:0,.14*Math.sin(a),wings?.32*Math.cos(a)*(1-dive):0)
   moving.forEach((part,i)=>{
    if(wings)part.rotation.z=(i?1:-1)*(.85*Math.sin(3*a)-.36*dive)
    else part.rotation.set(0,.49*Math.sin(4*a+2.7*i),.16*Math.cos(4*a+2.7*i))
   })
   return
  }
  core.position.x=flying?.21*Math.sin(a*.77)*(1-dive):.046*Math.sin(a)
  core.rotation.y=type==='wisp'?a*.65:.27*Math.sin(a)
  core.position.y=type==='brute'?.98+.055*Math.sin(2.62*a):type==='mimic'?.47+.46*Math.max(0,Math.sin(t*7+seed)):1.48+.27*Math.cos(a)+.18*Math.sin(1.37*a)-dive*.32
  core.rotation.z=type==='drone'?.35*Math.sin(a*1.39):.11*Math.cos(a)
  core.rotation.x=flying?.2*Math.cos(a*.71)-.38*dive:.08*Math.sin(a)
  moving.forEach((o,j)=>{
   const b=j?1:-1
   if(type==='drone')o.rotation.y=t*b*27
   else if(type==='wisp')o.rotation.set(.52*b,.4*Math.sin(a),a*1.63+j*Math.PI)
   else o.rotation.x=b*Math.sin(2.1*a)*.68+dive*.95
  })
 }}
}
export function healthDrop(scene){
 const root=group(scene),rim=new T.MeshStandardMaterial({color:0xffca7a,metalness:.72,roughness:.24}),halo=flat(0xff5e78),white=flat(0xfffaff)
 m(root,arc,rim,0,0,0,.58)
 m(root,arc,halo,0,0,0,.49).rotation.x=.78
 m(root,gem,flat(0xff204c),0,0,0,.38,.44,.32)
 for(let j=0;j<2;j++)m(root,cube,white,0,0,.34,.14,.56,.055,Math.PI/2*j)
 return root
}
export function overchargeDrop(scene){
 const root=group(scene),goldRim=new T.MeshStandardMaterial({color:0xffd86b,metalness:.82,roughness:.18})
 m(root,arc,goldRim,0,0,0,.62)
 m(root,arc,flat(0xffaa2b),0,0,0,.50).rotation.set(.78,.64,0)
 m(root,gem,flat(0xfff1a3),0,0,0,.34,.48,.34)
 return root
}
export function surgeArch(scene){
 const root=group(scene),cyan=flat(0x52ffda,{transparent:true,opacity:.86}),trim=flat(0xffe17a)
 for(const s of [-1,1]){
  m(root,cube,cyan,s*.78,1.15,0,.14,2.3,.16,0)
  m(root,gem,trim,s*.78,2.35,0,.19,.28,.19)
 }
 m(root,cube,cyan,0,2.28,0,1.72,.14,.18)
 m(root,gem,cyan,0,1.35,0,.26,.42,.08,Math.PI/4)
 return root
}
export function monsterBar(scene){
 let root=group(scene),bar=m(root,plane,flat(0xff5a42),0,0,.018,.92,.084,1)
 m(root,plane,flat(0x090e14),0,0,.008,.97,.116,1)
 m(root,plane,flat(0x52697a),0,0,0,1.03,.15,1)
 root.visible=false
 return {root,set(x,y,z,ratio){const u=Math.max(0,Math.min(1,ratio));root.visible=true;root.position.set(x,y,z);bar.scale.x=.92*u;bar.position.x=-.46*(1-u)}}
}
const plane=new T.PlaneGeometry()
// Fixed-size effects pool. Each cast uses a separate object so fast casts can overlap.
export function spellFX(scene){
 const slots=Array.from({length:4},()=>{
 const root=group(scene),hot=flat(0xffffff),ice=flat(0xebffff),parts=[]
 const ring=m(root,arc,hot,0,0,0,1)
 const innerRing=m(root,arc,ice,0,0,0,.62)
 for(let i=0;i<14;i++)parts.push(m(root,gem,hot,0,0,0,1))
 const disc=shieldModel(root),hammer=hammerModel(root)
 hammer.scale.setScalar(1.31)
 const stones=[0xc964ff,0x368afa,0xff3254,0x14ff98,0xffdd2c].map(c=>flat(c))
 root.visible=false
 return {root,parts,ring,innerRing,hot,ice,hammer,disc,stones,life:0}
 })
 function trigger(i,key,color,x,y,target){
 const slot=slots[i]
 slot.key=key;slot.hot.color.set(color);slot.life=slot.max=i===3?.95:.62
 slot.x=x;slot.y=y;slot.target=target;slot.root.visible=true
 }
 function update(dt,px,py){
 for(const s of slots){
 s.life=Math.max(0,s.life-dt);s.root.visible=s.life>0
 if(!s.life)continue
 let {root,ring,innerRing,disc,hammer,key,hot,ice,parts}=s,r=1-s.life/s.max,k=Math.sin(r*Math.PI)
 let travel=Math.sin(Math.min(1,r*1.5)*Math.PI/2)
 const home=['guard','heal','bots','flight','jump','rush','portal'].includes(key)
 if(key==='disc'||key==='hammer')travel=k
 if(home)root.position.set(px,py+.95,.01)
 else root.position.set(s.x+(s.target.x-s.x)*travel,s.y+(s.target.y-s.y)*travel,s.target.z*travel)
 if(key==="hammer"||key==="disc"){root.position.x+=Math.sin(2*Math.PI*r)*1.46;root.position.y+=k*.85}
 root.scale.setScalar(Math.max(.02,Math.min(1,k*4)))
 disc.visible=key==='disc';hammer.visible=key==='hammer'
 disc.rotation.set(.42,0,r*16);hammer.rotation.z=r*15
 const wave=['slam','quake','jump','heal','star','bots','rush'].includes(key)
 ring.visible=key==='nova'||key==='stars'||wave
 innerRing.visible=ring.visible
 ring.rotation.set(wave?Math.PI/2:0,0,r*4)
 innerRing.rotation.set(wave?Math.PI/2:0,0,-r*6)
 ring.scale.setScalar(wave?.5+2.2*r:disc.visible||hammer.visible?.46:.34+1.1*k)
 innerRing.scale.setScalar(wave?.35+1.45*r:.22+.72*k)
 if(wave)root.position.y=home?py+.16:.14
 if(key==='bolt')root.position.y=1
 parts.forEach((o,j)=>{
 const a=j*tau/parts.length+r*4
 o.material=j%3?hot:ice;o.visible=key==="quake"||key==="stones"||key==="slam"
 o.position.set(Math.cos(a)*k,Math.sin(a)*k,0)
 o.rotation.set(0,0,a+1.57);o.scale.set(.05,.29,.068)
 if(wave){o.position.set(Math.cos(a)*r*2.6,k*.33,Math.sin(a)*r*2.6);o.scale.set(.089,key==='quake'?.85:.27,.087);o.rotation.z=.42*Math.sin(a)}
 if(key==='bolt'){o.position.set(.23*Math.sin(j*8+r*15),j*.44,0);o.scale.set(.086,.46,.06);o.rotation.z=.55*Math.sin(j*2+r*16)}
 if(key==='slash'){o.visible=false;o.position.set((j-1)*.43,0,0);o.rotation.z=-.64;o.scale.set(.076,1.28,.091)}
 if(key==='stones'){o.visible=j<5;o.material=s.stones[j%5];o.position.set(1.26*Math.cos(j*tau/5+r*5),1.26*Math.sin(j*tau/5+r*5),0);o.scale.setScalar(.27)}
 if(key==='mirror'||key==='magic'){o.position.multiplyScalar(1.4);o.scale.set(.04,.61,.066);o.rotation.z+=.65}
 if(hammer.visible||disc.visible){o.position.multiplyScalar(.67);o.scale.set(.029,.12,.036)}
 })
 }}
 return {trigger,update,reset(){for(let s of slots){s.life=0;s.root.visible=false}}}
}
