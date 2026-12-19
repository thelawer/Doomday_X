import * as T from 'three'
import {anatomy} from '../anatomy.js'
import {g,pi,sides,shape,sculpt,patch,lock,cord,oval,jewel,disk,ring,metal,light,hair,mantle} from '../tailor.js'

const {sin,cos,max}=Math
const basalt=0x172538,lapis=0x21405b,brass=0xb46929,gilt=0xf5c36c,ivory=0xffedb4,ember=0xff801a

export function regentHead(h){
 h.scale.setScalar(1.06)
 anatomy(h,7,[-.204,.069,.124,.143,.149,.14,.86],0xb87958,0x341520,0x271416)
 // Asymmetric locks flow from the part across the brow and into the nape.
 sculpt(h,0x211622,[[.083,.145,.131,0,-.032],[.158,.154,.146,0,-.027],[.202,.119,.128,0,-.04],[.227,.065,.069,0,-.05]],hair,28)
 oval(h,0x231624,0,.016,-.099,.163,.193,.115,hair)
 for(let j=0;j<17;j++){
  const u=j/16,x=.301*u-.15,w=.025+.011*sin(j*4.1),fall=.09*cos(5*u)+.04*sin(j*7.3)
  const pts=[[x*.83,.203,-.076],[x,.128,-.194+x*x*2],[x+.025*sin(j),.016,-.211+x*x],[x*.86,-.101,-.194],[x*1.12+.022*sin(j),-.22+fall*.41,-.167],[x*1.33,-.294+fall,-.204]]
  lock(h,j%3?0x251927:0x412330,pts,w,hair,.95)
 }
 // A continuous swept hairline with ridges in the growth direction.
 const pos=[],idx=[],colors=[],tint=new T.Color(),highlight=new T.Color(0x563225)
 const width=48,length=14
 for(let j=0;j<=length;j++){
  const v=j/length,b=v*pi
  for(let i=0;i<=width;i++){
   const u=2*i/width-1,round=Math.sqrt(max(0,1-u*u))
   const sweep=sin(b)*(.052-.019*u)
   const wave=sin(28*u-3*b+1.7*sin(9*u+b))+.42*cos(73*u-5*b)
   const ridge=.002*wave+.004*sin(u*13+b)
   const x=.16*u+sweep*round-.017*sin(2*b)
   const y=.132+.009*sin(5*u)-.028*u*u+(.063+.105*round+ridge)*sin(b)-.109*v*v
   const z=(.032+.16*round+ridge)*cos(b)-.012+.012*sin(2*b)-.039*Math.exp(-v*52)
   pos.push(x,y,z)
   tint.set(0x251725).lerp(highlight,.09+.23*(.5+.5*sin(86*u-6*b+sin(17*u)))**5+.13*(1+wave*.54))
   colors.push(tint.r,tint.g,tint.b)
   if(i&&j){
    const q=j*(width+1)+i
    idx.push(q-width-2,q-width-1,q,q-width-2,q,q-1)
   }
  }
 }
 const hairline=new T.BufferGeometry()
 hairline.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 hairline.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 hairline.setIndex(idx);hairline.computeVertexNormals()
 shape(h,hairline,0x342029,0,0,0,1,1,1,hair)
 for(const s of sides){
  const path=pts=>pts.map(([x,y,z])=>[s*x,y,z])
  for(let j=0;j<5;j++){
   const t=j/4
   lock(h,j%2?0x321e27:0x211623,path([[.105,.186,.067],[.147,.147,.065-.09*t],[.171,.086,.032-.09*t],[.157,.021,-.05-.072*t],[.184,-.096-.14*t,-.117],[.15,-.176-.14*t,-.173]]),.024+.009*t)
  }
  // The brow band follows the temples instead of cutting through the eyes.
  for(const [dy,r,c] of [[0,.012,brass],[.009,.004,gilt],[-.009,.003,gilt]]){
   cord(h,c,path([[0,.076+dy,.184],[.094,.108+dy,.166],[.163,.119+dy,.09],[.176,.081+dy,-.035]]),r)
  }
  oval(h,brass,s*.157,.095,.058,.016,.034,.034,metal)
  for(let j=0;j<3;j++){
   const base=.133+j*.002
   patch(h,j===1?brass:gilt,[[base,.062-j*.032],[base+.009,.147-j*.034],[.209+j*.023,.285-j*.084],[base+.046,.122-j*.046]].map(([x,y])=>[x*s,y]),.071-j*.021,.021)
  }
  cord(h,gilt,path([[.154,.012,.025],[.165,-.048,.037],[.166,-.08,.038]]),.006)
  jewel(h,gilt,s*.166,-.081,.038,.014,.044,.014,metal)
  jewel(h,ember,s*.166,-.12,.04,.008,.02,.009,light)
 }
 jewel(h,gilt,0,.107,.187,.026,.05,.019,metal)
 jewel(h,ember,0,.105,.207,.011,.026,.009,light)
 ring(h,brass,0,.048,-.275,.336,.011)
 ring(h,ivory,0,.048,-.275,.316,.003,light)
 for(let i=0;i<16;i++){
  const a=i*pi/8
  jewel(h,i%2?brass:gilt,.346*sin(a),.048+.346*cos(a),-.275,.012,i%2?.025:.069,.01,metal,-a)
 }
}

function plumage(wing,s){
 // Two articulated fans. Each vane has an enamel recess and raised spine.
 const fans=[]
 for(let layer=0;layer<2;layer++){
  const fan=g(wing,0,.045,layer*.053)
  fans.push(fan)
  for(let j=0;j<8;j++){
   const a=.39+j*.185+layer*.08,h=(1.23-j*.064)*(layer?.62:1)
   const point=(u,v)=>[s*(u*cos(a)+v*sin(a)),v*cos(a)-u*sin(a)-j*.036]
   const vane=(col,w,top,z)=>patch(fan,col,[point(0,0),point(-w,h*.44),point(-w*.55,h*.81),point(.032,h*top),point(w*.84,h*.64),point(w,h*.32)],z,.011,metal,.001)
   vane(j%2?gilt:brass,.109,1,-j*.004)
   vane(layer?lapis:basalt,.086,.94,.014-j*.004)
   if(!layer){
    vane(basalt,.086,.94,-.018-j*.004)
    cord(fan,gilt,[[...point(0,.05),-.03],[...point(.006,h*.52),-.031],[...point(.032,h*.95),-.027]].map(([x,y,z])=>[x,y,z-j*.004]),.006)
   }
   cord(fan,j%2?gilt:ivory,[[...point(0,.04),.03],[...point(.006,h*.52),.031],[...point(.032,h*.95),.027]].map(([x,y,z])=>[x,y,z-j*.004]),.006,j%2?metal:light)
  }
 }
 return fans
}

export function regalia(torso,arms,wings){
 const cloak=mantle(torso,7,0x85132d)
 // Pivot housings bridge the scapulae and the vanes, outside the cape.
 for(const s of sides){
  const pivot=g(torso,.397*s,.523,-.263)
  oval(pivot,basalt,0,.006,.072,.178,.198,.15,metal)
  disk(pivot,brass,0,0,-.062,.153,.066)
  disk(pivot,basalt,0,0,-.101,.128,.031)
  ring(pivot,gilt,0,0,-.12,.116,.008)
  jewel(pivot,ember,0,0,-.129,.037,.071,.017,light)
  for(let j=0;j<8;j++)jewel(pivot,gilt,.085*sin(j*pi/4),.085*cos(j*pi/4),-.128,.009,.015,.006,metal,-j*pi/4)
  cord(torso,gilt,[[s*.07,.702,-.178],[s*.203,.656,-.262],[s*.307,.549,-.32]],.018)
 }
 const fans=wings.map((wing,i)=>plumage(wing,i?1:-1))
 return (time,cycle,pace,fly,lean,skill,power,phase)=>{
  const beat=sin(6.3*time),release=power*sin(pi*phase)
  cloak(time,pace,fly,lean,power+.28*fly*beat)
  torso.rotation.x+=.25*fly+.08*pace*cos(2*cycle)+.1*release
  torso.rotation.y+=skill===0?.31*release:0
  for(let i=0;i<2;i++){
   const {s,a,el,leg,knee,foot}=arms[i],step=s*sin(cycle),push=max(0,-s*cos(cycle))
   wings[i].rotation.set(.1+.32*fly,s*(.24+.12*pace+.49*fly*beat),s*(.12+.055*sin(time*2.5)-.31*fly-.16*release))
   fans[i][1].rotation.z=s*(.12*sin(time*4.5-.7)+.21*fly*cos(time*6.3))
   knee.rotation.x+=pace*.22*push
   foot.rotation.x+=pace*(.36*push-.16*step)+.37*fly
   leg.rotation.x+=fly*(.24+s*.13)+pace*.08*step
   a.rotation.x+=pace*.17*step*(1-power)
   el.rotation.x-=pace*.19*push*(1-power)
   if(skill===0)a.rotation.x+=s>0?-.32*release:.26*release
   if(skill===1){a.rotation.z-=s*.39*power;el.rotation.x-=.28*release}
   if(skill===2)a.rotation.z+=s*.24*release
   if(skill===3){a.rotation.z+=s*.46*release;el.rotation.x-=.3*power}
  }
 }
}
