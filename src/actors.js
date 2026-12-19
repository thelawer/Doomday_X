import * as T from 'three'
const pi=Math.PI
const std=(color,metalness=.25,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness})
const flat=color=>new T.MeshBasicMaterial({color})
const steel=std(0xb6c1c8,.63,.28),silver=std(0xe1e7ee,.5,.25),iron=std(0x3a4655,.48),black=std(0x10191b),leather=std(0x422819),gold=std(0xe8b965,.49),cloth=std(0x0e642f,.06,.74),hood=std(0x097038,.08,.68),lining=std(0x01351c),green=flat(0x80ffb3),amber=flat(0xffe39a)
const ball=new T.SphereGeometry(1,14,10),box=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),cone=new T.ConeGeometry(1,1,8),cyl=new T.CylinderGeometry(1,1,1,12)
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function m(p,geo,mat,x,y,z,w=1,h=1,d=1){let a=new T.Mesh(geo,mat);p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a}
const orb=(p,mat,...args)=>m(p,ball,mat,...args)
function band(p,mat,y,w,h,d=w){return m(p,cyl,mat,0,y,0,w,h,d)}
function lathe(p,mat,points,depth=1){
 const g=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),20)
 return m(p,g,mat,0,0,0,1,1,depth)
}
export {doomRig as doom} from './cast.js'
export function fiend(parent,large=false,kind=0){
 const p=group(parent),wings=[],arms=[],legs=[],hot=flat(large?[0xffe890,0xf3beff,0xff8a59][kind]:0xff7643),body=large?[gold,std(0x693784),iron][kind]:iron
 orb(p,black,0,.02,0,.44,.55,.28)
 m(p,gem,body,0,.02,.09,.53,.69,.33)
 m(p,gem,hot,0,.05,.395,.14,.22,.07)
 m(p,new T.TorusGeometry(.18,.018,6,20),hot,0,.05,.36)
 orb(p,body,0,.57,0,.22,.26,.21)
 m(p,box,black,0,.56,.19,.35,.105,.085)
 for(let s of [-1,1]){
 m(p,box,hot,.088*s,.56,.235,.124,.032,.032).rotation.z=.32*s
 m(p,cone,body,.18*s,.81,0,.076,.42,.095).rotation.z=-.47*s
 m(p,gem,gold,.37*s,.44,0,.22,.13,.22).rotation.z=-.35*s
 for(let j=0;j<3;j++){
  m(p,gem,iron,s*(.208-j*.024),.178-j*.144,.28,.172,.062,.078).rotation.z=s*.33
  m(p,cone,body,s*(.306+.078*j),.564-j*.062,-.096,.074,.286,.064).rotation.z=-s*(.36+j*.17)
 }
 m(p,gem,gold,s*.119,.622,.198,.118,.035,.045).rotation.z=.33*s
 let arm=group(p,.47*s,.25,0);arms.push(arm)
 orb(arm,body,0,0,0,.223,.241,.224)
 orb(arm,black,0,-.335,0,.135,.344,.132)
 orb(arm,body,0,-.54,.106,.19,.23,.219)
 m(arm,gem,hot,0,-.56,.315,.09,.13,.05)
 m(arm,box,hot,s*.13,-.48,.22,.03,.42,.08).rotation.x=.22
 if(kind===2){
 arm.scale.setScalar(1.58)
 for(let j=0;j<3;j++)m(arm,box,iron,(j-1)*.137,-.57,.21,.125,.29,.28)
 m(arm,box,hot,0,-.47,.36,.38,.027,.035)
 m(p,box,iron,0,.164,0,.96,.62,.69)
 }
 if(kind===1){
 let halo=m(arm,new T.TorusGeometry(.33,.028,6,16),hot,0,-.51,.22)
 m(arm,gem,hot,0,-.52,.27,.126,.23,.11)
 for(let j=0;j<3;j++)m(p,cone,hot,s*(.17+.108*j),.86+.126*j,0,.045,.35,.05)
 }
 let wing=group(p,.24*s,.23,-.14);wings.push(wing)
 for(let j=0;j<(kind===0?5:0);j++){
 let len=(1.12-j*.08)*(kind===2?.55:1)
 let blade=m(wing,gem,j===0?hot:j%2?iron:body,s*len*.86,.44-j*.21,0,len,.174,.1)
 blade.rotation.z=s*(.76-.197*j)
 }
 if(large){
 const leg=group(p,s*.2,-.38,0);leg.rotation.x=s*.33;legs.push(leg)
 orb(leg,black,0,-.27,0,.148,.45,.153)
 m(leg,gem,body,0,-.72,0,.195,.5,.2)
 orb(leg,iron,0,-1.1,.056,.14,.11,.241)
 }}
 if(kind===1){
 lathe(p,body,[[.83,-1.58],[.45,-.91],[.29,-.24]],.72)
 for(let i=0;i<2;i++)m(p,new T.TorusGeometry(.88+i*.22,.016,5,32),hot,0,.24,-.37)
 }
 const halo=m(p,new T.TorusGeometry(.52,.02,6,32),hot,0,.55,-.294);halo.visible=large&&kind===0
 return {root:p,hand:arms[1],run(t,cycle,lean,fly,skill,f){
 this.pose(t,f)
 for(let j=0;j<2;j++){
 let s=j?1:-1
 legs[j].rotation.x=s*Math.sin(cycle)*.53*(1-fly)+.41*fly
 arms[j].rotation.x+=s*Math.sin(cycle)*.71*(1-f)
 if(skill===1)arms[j].rotation.z-=s*.54*f
 if(skill===2)arms[j].rotation.x+=1.95*f
 if(skill===3){arms[j].rotation.x-=.88*f;arms[j].rotation.z+=.61*s*f;wings[j].rotation.z+=s*.36*f}
 wings[j].rotation.z+=s*fly*.45
 }
 },pose(t,attack=0){for(let i=0;i<2;i++){wings[i].rotation.z=(i*2-1)*(.22*Math.sin(t*(large?4:9))+.26*attack);arms[i].rotation.x=-.2-1.44*attack;arms[i].rotation.z=(i*2-1)*(.32+.25*Math.sin(t*2))}p.rotation.y=Math.sin(t*2)*.19}}
}
