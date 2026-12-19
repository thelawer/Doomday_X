import {night} from './midnight.js'
// Colors and silhouettes are adapted from the supplied reference images.
import * as T from 'three'
const pi=Math.PI, tau=pi*2, sides=[-1,1], vec=(...p)=>new T.Vector3(...p)
export const stones=[0xae54ff,0x338cff,0xff324d,0x28ff9d,0xffd529,0xff812b]
export const data=[
 ['Captain America','Shield ricochet',0x59bfff,160,3,18,'Né đường bay của khiên. Lần ném sau có thể đổi làn.'],
 ['Black Panther','Vibranium rush',0xc081ff,510,3,18,'Tránh dấu vuốt tím trước khi xung lực bùng nổ.'],
 ['Iron Man','Repulsor barrage',0x6df2ff,930,3,19,'Tia từ lòng bàn tay có thể khóa hai làn. Đi theo Rune.'],
 ['Hulk','Gamma smash',0x58e891,1410,4,22,'Hố gamma chặn đòn thường. Đổi làn, bật khiên hoặc bay.'],
 ['Thor','Thunder strike',0xffc21d,1970,4,22,'Sét vàng đánh trúng cả khi đang bay. Nhìn dấu báo trên đường.'],
 ['Doctor Strange','Mirror dimension',0xff9936,2580,4,23,'Hai cổng phép khóa hai làn cùng lúc. Đi theo Rune xanh.'],
 ['Thanos','Infinity gauntlet',0xba67ff,3230,5,28,'Sáu viên đá luân phiên tấn công. Đọc dấu trên đường để né.'],
 ['Solar Regent','Sun pillar',0xffab40,4050,3,20,'Tránh cột sáng màu cam.'],
 ['Storm Oracle','Storm spike',0xc176ff,4620,3,20,'Tránh các tia chớp tím.'],
 ['Iron Colossus','Iron crush',0xff4515,5190,3,20,'Chuyển làn trước khi nắm đấm thép giáng xuống.'],
 ['Doctor Doom','Emerald breach',0x0eb85c,0,4,23,'Tránh hai khe nứt xanh lục đen. Đi theo Rune để tìm làn an toàn.']
]
data.push(...night.map(n=>[n.name,n.attack[0],n.color,n.at,4,27,n.attack[2]]))
data.push(['Gambit','Card storm',0xff299b,0,4,30,'Đổi làn khi bài tích điện lao tới.'])
data.push(['Spider-Man · Classic','Web Slingshot',0xc1edff,0,4,28,'Rời làn trước khi tơ bật lại.'],['Cyclops','Optic Blast',0xff243b,0,4,31,'Tránh làn được kính đỏ nhắm tới.'])
export const route=[0,1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,18,19,20]
export const bossOrder=i=>Math.floor(i/route.length)*11560+data[route[i%route.length]][3]
const sphere=new T.SphereGeometry(1,14,10),box=new T.BoxGeometry(),diamond=new T.OctahedronGeometry(),cylinder=new T.CylinderGeometry(1,1,1,14),spike=new T.ConeGeometry(1,1,7)
const white=0xf7fcff,steel=0xb8cfdb,black=0x121320,brown=0x5c332b,red=0xd51e36,blue=0x164799,gold=0xf7b740,skin=0xf3aa80,violet=0x743bc2
const frost=0xb5faff,light=0x90d9ff
const group=(p,x=0,y=0,z=0)=>{let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
// Each rigid limb compiles into a single vertex-colored draw call. The joint remains animated.
const paint=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:`
attribute vec4 tint;varying vec3 col;
void main(){
 vec3 n=normalize(normalMatrix*normal);
 float key=max(0.,dot(n,normalize(vec3(-.55,.88,.62))));
 float rim=pow(1.-abs(n.z),2.1);
 vec3 base=tint.rgb*(.43+.91*key+.13*n.y)+vec3(.19,.29,.34)*rim*.64;
 base+=vec3(.38)*pow(max(0.,dot(n,normalize(vec3(-.32,.41,1.)))),30.);
 col=mix(base,tint.rgb*1.34,tint.w);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,fragmentShader:`
varying vec3 col;
void main(){gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`})
function part(p,g,c,x,y,z,w=1,h=1,d=1,rz=0,rx=0,lit=0){
 const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz);o.userData={g,c,lit};p.add(o);return o
}
const orb=(p,c,...v)=>part(p,sphere,c,...v),cube=(p,c,...v)=>part(p,box,c,...v)
function pipe(p,c,path,r,lit=0){return part(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>vec(...a))),Math.max(6,path.length*2),r,5,false),c,0,0,0,1,1,1,0,0,lit)}
function poly(p,c,pts,z,depth=.035,lit=0){
 const sh=new T.Shape(pts.map(a=>new T.Vector2(...a)))
 return part(p,new T.ExtrudeGeometry(sh,{depth,bevelEnabled:false}),c,0,0,z,1,1,1,0,0,lit)
}
function flatStar(p,x,y,z,r){
 let pts=Array.from({length:10},(_,i)=>[x+Math.sin(i*pi/5)*r*(i%2?.45:1),y+Math.cos(i*pi/5)*r*(i%2?.45:1)])
 poly(p,white,pts,z,.012,.6)
}
function ring(p,c,x,y,z,r,w=.015,lit=.8){return part(p,new T.TorusGeometry(r,w,5,36),c,x,y,z,1,1,1,0,0,lit)}
function bake(p){
 let v=[],n=[],colors=[],idx=[],a=vec(),nm=new T.Matrix3(),color=new T.Color()
 for(let o of [...p.children]){
 const {g,c,lit}=o.userData
 if(!g){if(o.isGroup)bake(o);continue}
 let off=v.length/3
 o.updateMatrix();nm.getNormalMatrix(o.matrix);color.set(c)
 for(let i=0;i<g.attributes.position.count;i++){
 a.fromBufferAttribute(g.attributes.position,i).applyMatrix4(o.matrix);v.push(a.x,a.y,a.z)
 a.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);n.push(a.x,a.y,a.z)
 colors.push(color.r,color.g,color.b,lit)
 }
 if(g.index){for(let i of g.index.array)idx.push(off+i)}else for(let i=0;i<g.attributes.position.count;i++)idx.push(off+i)
 p.remove(o)
 }
 if(!idx.length)return
 const geo=new T.BufferGeometry()
 for(let [name,array,count] of [['position',v,3],['normal',n,3],['tint',colors,4]])geo.setAttribute(name,new T.Float32BufferAttribute(array,count))
 geo.setIndex(idx);p.add(new T.Mesh(geo,paint))
}
function shield(p){
 for(let [i,r] of [1,.809,.637,.475].entries())part(p,cylinder,[red,white,red,blue][i],0,0,.025*i,r,.079,r,0,pi/2)
 ring(p,steel,0,0,.04,.985,.018);flatStar(p,0,0,.124,.435)
}
function rune(p,col){
 for(let r of [.38,.41,.66,.72])ring(p,col,0,0,0,r,.013)
 for(let i=0;i<24;i++){
 let a=i*pi/12
 cube(p,col,.54*Math.sin(a),.54*Math.cos(a),0,.026,i%3?.068:.185,.022,-a,0,1)
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
 let a=i*pi/2+j*pi/4
 cube(p,col,.295*Math.sin(a),.295*Math.cos(a),0,.61,.019,.022,-a,0,1)
 }
}
export {buildHero as champion} from './cast.js'
// Independent pools track the two strike lanes. No geometry is created mid-fight.
export function strikePool(parent){
 const root=group(parent),sprites=[]
 for(let i=0;i<20;i++){
 let p=group(root);sprites.push(p)
 switch(i){
 case 18:
  for(let j=0;j<10;j++){
   const a=j*tau/10
   pipe(p,white,[[0,0,.22],[.4*Math.cos(a),.4*Math.sin(a),.08],[.76*Math.cos(a),.76*Math.sin(a),0]],.013,.84)
  }
  for(const radius of [.21,.43,.67]){
   const edge=Array.from({length:41},(_,j)=>{
    const a=j*tau/40,r=radius*(.91+.09*Math.cos(10*a))
    return [r*Math.cos(a),r*Math.sin(a),.22*(1-r/.76)]
   })
   pipe(p,0xb7ecff,edge,.015,.84)
  }
  orb(p,white,0,0,.22,.094,.088,.094,0,0,1)
  break
 case 19:
  // A pressure front seen edge-on, with a bright slit in its core.
  for(const [n,c] of [0x8f0723,0xfe0e31,0xff5429,0xffdabe].entries()){
   orb(p,c,0,0,n*.066,.68-n*.083,.19-n*.05,.108,0,0,.91)
  }
  for(const side of sides){
   pipe(p,0xff3946,[[side*.2,-.22,-.08],[side*.59,-.18,0],[side*.81,0,.08],[side*.59,.18,0],[side*.2,.22,-.08]],.021,1)
   pipe(p,0xffaba1,[[side*.51,-.31,-.03],[side*.87,0,.08],[side*.51,.31,-.03]],.014,1)
  }
  break
 case 17:
  for(const side of [-1,0,1]){
   const card=group(p,side*.31,Math.abs(side)*-.13,-Math.abs(side)*.09)
   card.rotation.z=-side*.44
   cube(card,0xff2598,0,0,0,.56,.81,.048,0,0,1)
   cube(card,0xffe3f8,0,0,.03,.49,.74,.024,0,0,1)
   poly(card,0xe51379,[[0,.23],[.154,0],[0,-.23],[-.154,0]],.046,.018,1)
   bake(card)
  }
  break
 case 16:
  for(const s of sides){
   poly(p,0xffc940,[[0,.75],[s*.38,.28],[s*.22,-.62],[0,-.28]],0,.08,1)
   pipe(p,0x141724,[[s*.52,.65,.12],[s*.18,.08,.18],[s*.38,-.58,.1]],.065,.2)
  }
  ring(p,0xffe478,0,0,.04,.64,.026,1)
  orb(p,white,0,0,.08,.14,.14,.14,0,0,1);break
 case 14:
 for(const s of sides){
 poly(p,0x58fb88,[[s*.69,.86],[s*.079,-.28],[s*.04,-.63],[s*.35,-.24]],0,.08,1)
 pipe(p,gold,[[s*.11,-.03,.079],[s*.46,-.23,.079]],.042,1)
 }break
 case 15:
 for(const s of sides){
 poly(p,steel,[[0,.65],[s*.74,.34],[s*.64,-.2],[s*.23,-.66],[0,-.57]],0,.11,.3)
 pipe(p,0xff172a,[[s*.5,.21,.149],[s*.117,.049,.149]],.067,1)
 pipe(p,0xff3345,[[s*.16,-.29,.14],[s*.27,-.41,.14]],.054,1)
 }break
 case 0:shield(p);break
 case 7:for(let j=-3;j<=3;j++){
 const o=ring(p,j%2?0xff7517:0xffd545,j*.181,j*.18,0,.128,.032,1)
 o.scale.set(1.48,j%2?.87:.44,1);o.rotation.z=.79}break
 case 8:for(let s of sides)poly(p,frost,[[0,.86],[s*.49,.62],[s*.7,.24],[s*.55,-.26],[0,-.55],[s*.32,-.16],[s*.31,.28]],0,.049,1);break
 case 9:poly(p,0xff1239,[[-.91,-.84],[-.33,.12],[.99,.9],[.33,-.08]],0,.1,1);pipe(p,white,[[-.86,-.79,0],[0,0,.12],[.96,.85,0]],.025,1);break
 case 10:for(let j=0;j<5;j++){let a=j*tau/5
  pipe(p,0x02120a,[[0,0,0],[.58*Math.sin(a),.58*Math.cos(a),.08],[.78*Math.sin(a+.7),.78*Math.cos(a+.7),-.02]],.078,.1)
  pipe(p,0x0ab358,[[0,0,.04],[.62*Math.sin(a),.62*Math.cos(a),.13],[.76*Math.sin(a+1),.76*Math.cos(a+1),.02]],.038,.95)
 }
 ring(p,0x042b17,0,0,.05,.46,.028,.75);break
 case 12:
 for(let j=0;j<3;j++){
 const o=ring(p,[0xc670ff,frost,0xdf6cfe][j],0,0,0,.79,.031,.91);o.scale.y=.43;o.rotation.z=pi*j/3
 }
 for(let j=0;j<7;j++)part(p,diamond,steel,.48*Math.cos(j*tau/7),.48*Math.sin(j*tau/7),0,.075,.244,.098,-j*tau/7)
 orb(p,0xffd7ff,0,0,0,.19,.19,.19,0,0,1);break
 case 13:
 for(let s of sides)for(let j=-1;j<=1;j++){
 const a=.179*j
 poly(p,s===1?frost:0xffb42e,[[s*(-.61+a),-.79],[s*(-.24+a),-.078],[s*(.73+a),.82],[s*(-.13+a),-.11]],s*.035,.022,1)
 }break
 case 11:for(let j=0;j<8;j++){let a=j*tau/8;pipe(p,frost,[[0,0,0],[.4*Math.sin(a),.4*Math.cos(a),.07],[.9*Math.sin(a),.9*Math.cos(a),0]],.016,.97)}
 for(let r of [.27,.51,.74])ring(p,gold,0,0,0,r,.024,1);break
 case 1:
 for(let j=-1;j<=1;j++){
 pipe(p,0xdf7dff,[[-.48+j*.32,-.64,0],[j*.32,.08,.14],[.433+j*.32,.7,0]],.043,1)
 pipe(p,white,[[-.441+j*.32,-.55,.046],[j*.32,.08,.185],[.406+j*.32,.65,.039]],.011,1)
 }break
 case 2:
 for(let j of sides)ring(p,light,0,0,0,.54+j*.07,.029)
 orb(p,frost,0,0,0,.248,.248,.248,0,0,1)
 part(p,cylinder,light,0,0,-1.97,.083,4,.083,0,pi/2,1);break
 case 3:
 for(let j=0;j<8;j++)part(p,spike,j%2?0x95ef43:0x588946,.75*Math.cos(.785*j),.19,.63*Math.sin(.785*j),.195,.77,.193,.34*Math.sin(j),0,.69)
 for(let j=0;j<3;j++)ring(p,0xcdff50,0,.07+.147*j,0,.97-j*.15,.038).rotation.x=pi/2
 break
 case 4:
 for(let s of sides){
 let paths=Array.from({length:15},(_,j)=>[Math.sin(j*2.58+s)*(.12+j*.015),j*.49,.16*s])
 pipe(p,0xffb512,paths,.069,1);pipe(p,0xffed75,paths.map(a=>[a[0],a[1],a[2]+.041]),.023,1)
 }
 ring(p,0xffca24,0,.126,0,.78,.03).rotation.x=pi/2;break
 case 5:
 rune(p,0xff9f20)
 for(let j=0;j<24;j++){let a=j*tau/24;cube(p,0xffdb77,Math.sin(a)*.84,Math.cos(a)*.84,0,.025,.116+(j%3)*.06,.024,-a+.55,0,1)}
 break
 case 6:for(let j=0;j<6;j++){let a=j*tau/6;orb(p,stones[j],Math.sin(a)*.574,Math.cos(a)*.574,0,.16,.16,.16,0,0,1)}
 ring(p,gold,0,0,0,.57,.04);part(p,diamond,white,0,0,0,.222,.371,.2,0,0,1);break
 }
 bake(p)
 }
 const glowMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.42,depthWrite:false})
 const plane=new T.Mesh(box,glowMat);root.add(plane);plane.scale.set(1.86,.024,3.35);plane.position.y=.024
 let danger=group(root)
 for(let s of sides){
  cube(danger,white,.92*s,.048,0,.034,.032,3.35,0,0,.9)
  cube(danger,white,0,.056,1.08,.68,.026,.052,0,0,.85).rotation.y=s*.78
  cube(danger,white,0,.056,.36,.52,.024,.042,0,0,.7).rotation.y=s*.78
 }
 bake(danger)
 const aura=new T.Mesh(new T.TorusGeometry(.84,.052,6,36),new T.MeshBasicMaterial())
 root.add(aura);aura.rotation.x=pi/2;aura.position.y=.085
 const auraInner=new T.Mesh(new T.TorusGeometry(.52,.028,6,28),aura.material)
 root.add(auraInner);auraInner.rotation.x=pi/2;auraInner.position.y=.095
 return {root,pose(z,kind,t,stone){
 let i=kind>=11?kind-4:kind===6?[3,5,6,4,2,6][stone]:kind
 const color=kind===6?stones[stone]:data[kind][2]
 glowMat.color.set(color);glowMat.opacity=.3+.16*Math.sin(t*10)
 aura.material.color.set(color);aura.scale.setScalar(.88+.16*Math.cos(t*7))
 auraInner.scale.setScalar(.92-.14*Math.cos(t*7))
 for(let j=0;j<sprites.length;j++)sprites[j].visible=j===i
 let o=sprites[i]
 o.position.set(i===0?.24*Math.sin(z*.26):0,i===3||i===4?0:1.14+.14*Math.cos(t*6),0)
 o.scale.setScalar(i===0?.72:i===3?.82+Math.sin(t*7)*.12:1)
 o.rotation.set(i===0?-.25:0,i===4?t*7:0,i===13||i>=14?.07*Math.sin(t*6):i===0?t*9:i===5||i===6||i>=7?-t*(i===8?6:1.5):0)
 }}
}
// Combine fixed body parts per joint for the player, doubles and flying enemies.
export function batchRigid(p){
 let parts=[]
 for(let obj of p.children){
 if(obj.isGroup)batchRigid(obj)
 if(obj.isMesh&&obj.material.isMeshStandardMaterial&&!obj.material.map&&obj.frustumCulled&&obj.material.side===T.FrontSide)parts.push(obj)
 }
 if(parts.length<2)return
 let tmp=group(p)
 for(let obj of parts){
 const o=part(tmp,obj.geometry,obj.material.color,0,0,0)
 o.position.copy(obj.position);o.quaternion.copy(obj.quaternion);o.scale.copy(obj.scale)
 p.remove(obj)
 }
 bake(tmp)
}
