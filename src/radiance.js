import {castBeat,poseTime} from './beats.js'
import {impactArt} from './effects/impact.js'
import {castProfile} from './effects/release.js'
import {hasPowerSignature} from './effects/power-signatures.js'
import {nova} from './nova.js'
import {symbol} from './glyphs.js'
import {night} from './midnight.js'
// The texture sheet is drawn locally. Every trail, spark and glyph is batched in
// world space, so the particles share depth with the actors and their reflections.
import * as T from 'three'
const pi=Math.PI,tau=pi*2,{sin,cos,sqrt,abs,min,max}=Math
const clamp=x=>min(1,max(0,x)),fract=x=>x-Math.floor(x)
const ice=0xe2ffff,amber=0xffb54c
const stones=[0xca4aff,0x43a8ff,0xff3148,0x2bff7e,0xffe349,0xff812b]
export const spellColors=[0x68bcff,0xb03aff,0x42edff,0x21e77c,0xffb12f,0xff6a00,0x9235fa,0xff8e29,0xe782ff,0xff5b29,0x09a64d,...night.map(n=>n.color),0xff299b,0xc1edff,0xff243b]
export const spellAccents=[0xe1f5ff,0xe3ddff,0xff9c35,0xafffbd,0xfffff0,0xfff0b0,0xffc44a,0xffe881,0x7076ff,0xffce81,0x063322,...night.map(n=>n.accent),0xffc6f3,0xff3851,0xffdc85]
const colors=spellColors,accents=spellAccents
let sheet
function atlas(){
 if(sheet)return sheet
 const e=document.createElement('canvas'),N=384
 e.width=4*N;e.height=8*N
 const g=e.getContext('2d')
 function path(n,r,d=1,turn=-pi/2){
 g.beginPath()
 for(let k=0;k<n;k++){const a=turn+tau*k*d/n;g.lineTo(cos(a)*r,sin(a)*r)}
 g.closePath();g.stroke()
 }
 const line=(x,y,u,v)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 function circle(r,b=0,end=tau){g.beginPath();g.arc(0,0,r,b,end);g.stroke()}
 function radial(shape){let grad=g.createRadialGradient(0,0,0,0,0,173)
 shape.forEach(([p,a])=>grad.addColorStop(p,'rgba(255,255,255,'+a+')'))
 g.fillStyle=grad;g.fillRect(-175,-175,350,350)}
 for(let id=0;id<32;id++){
 g.save();g.translate((id%4+.5)*N,(Math.floor(id/4)+.5)*N)
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=g.fillStyle=g.shadowColor='white'
 g.lineWidth=3;g.shadowBlur=5
 if(id>=16)symbol(g,id)
 else if(id===0||id===1){
 g.shadowBlur=0;radial([[0,1],[.07,.97],[.15,.58],[.31,.24],[.58,.078],[1,0]])
 if(id===1)for(let j=0;j<4;j++){g.rotate(pi/2);g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(0,50,0,j%2?150:88);g.quadraticCurveTo(1,46,10,0);g.fill()}
 }else if(id===2){
 g.shadowBlur=0
 const grad=g.createLinearGradient(0,-188,0,188)
 for(const [p,a] of [[0,0],[.12,.16],[.26,.58],[.38,.96],[.62,.96],[.74,.58],[.88,.16],[1,0]])grad.addColorStop(p,'rgba(255,255,255,'+a+')')
 g.fillStyle=grad;g.fillRect(-192,-188,384,376)
 }else if(id===3||id===4||id===5){
 const n=id===5?6:id===3?5:8
 g.lineWidth=2.4
 for(const r of [102,119,146,153,169])circle(r)
 path(n,141,n===6?1:n===5?2:3);path(n,141,1,pi/n-pi/2)
 circle(63)
 for(let k=0;k<96;k++){
 g.rotate(tau/96)
 line(0,154,0,k%4?158:167)
 if(k%4===0){
 g.save();g.translate(0,132);line(-4,-8,-4,8);line(-4,k%12===0?8:-5,5,0);line(5,0,4,k%16?7:-7)
 if(k%8)line(-4,0,4,-8)
 g.restore()
 }
 if(k%12===0){g.beginPath();g.arc(0,110,3,0,tau);g.fill()}
 }
 }else if(id===6){
 for(let j=0;j<14;j++){
 g.rotate(.449);let x=0
 for(let i=0;i<7;i++){
 let xx=sin(i*234+j*13)*15
 g.lineWidth=(8-i)*1.55;line(x,16+i*22,xx,38+i*22)
 if(i===3||i===4){g.lineWidth=2;line(x,16+i*22,x-27,46+i*22)}
 x=xx
 }}
 }else if(id===7){
 for(let j=-1;j<=1;j++){
 g.translate(0,0);let d=j*57
 g.beginPath();g.moveTo(-164,d+15);g.quadraticCurveTo(1,d-53,164,d+5);g.quadraticCurveTo(0,d-22,-164,d+15);g.fill()
 }
 }else if(id===8){
 g.lineWidth=4;circle(167);circle(156);path(5,142,2);path(5,117,2)
 }else if(id===9){
 for(let j=0;j<3;j++){path(3,153-j*19);g.rotate(pi)}
 circle(155);circle(161);circle(64)
 }else if(id===10){
 g.lineWidth=10;g.beginPath();g.moveTo(0,-149);g.lineTo(0,147);g.moveTo(-136,0);g.lineTo(136,0);g.stroke()
 g.lineWidth=4;circle(162)
 }else if(id===11){
 g.lineWidth=3;for(let i=0;i<3;i++)circle(153+i*5)
 for(let i=0;i<12;i++){g.rotate(tau/12);g.lineWidth=4;circle(135,.1,.39);line(0,136,0,164)}
 }else if(id===12){
 g.lineWidth=3;for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){let x=j*58,y=k*66+(j%2)*33;if(x*x+y*y<17400){g.save();g.translate(x,y);path(6,36,1,0);g.restore()}}
 }else if(id===13){
 for(let j=0;j<7;j++){g.rotate(tau/7);g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-71,92,0,159);g.quadraticCurveTo(56,68,0,0);g.stroke()}circle(114);circle(161)
 }else if(id===14){
 g.lineWidth=2;g.beginPath();g.moveTo(0,-171);g.lineTo(48,55);g.lineTo(0,172);g.lineTo(-57,16);g.closePath();g.stroke();g.globalAlpha=.36;g.fill()
 }else{
 g.lineWidth=3;circle(164);circle(158);circle(98);circle(84)
 for(let k=0;k<24;k++){g.rotate(tau/24);line(0,103,0,149);line(0,149,12,122);line(-12,122,0,149)}
 }
 g.restore()
 }
 sheet=new T.CanvasTexture(e);sheet.colorSpace=T.NoColorSpace
 return sheet
}
const COUNT=2200
export function radiance(scene,studio=false){
 const detail=nova(scene,studio,colors,accents,stones)
 const geo=new T.BufferGeometry(),arr=new Float32Array(COUNT*4*9),idx=new Uint16Array(COUNT*6)
 const buffer=new T.InterleavedBuffer(arr,9).setUsage(T.DynamicDrawUsage)
 for(let [name,len,offset] of [['position',3,0],['uv',2,3],['tint',4,5]])geo.setAttribute(name,new T.InterleavedBufferAttribute(buffer,len,offset))
 for(let i=0;i<COUNT;i++){let j=i*4;idx.set([j,j+1,j+2,j,j+2,j+3],i*6)}
 geo.setIndex(new T.BufferAttribute(idx,1));geo.setDrawRange(0,0)
 const mat=new T.ShaderMaterial({uniforms:{atlas:{value:atlas()}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
 vertexShader:'attribute vec4 tint;varying vec4 v;varying vec2 st;void main(){v=tint;st=uv;vec4 view=modelViewMatrix*vec4(position,1.);v.a*=smoothstep(1.05,2.85,-view.z);gl_Position=projectionMatrix*view;}',
 fragmentShader:'uniform sampler2D atlas;varying vec4 v;varying vec2 st;void main(){float a=texture2D(atlas,st).a;gl_FragColor=vec4(v.rgb,a*v.a);}'})
 mat.forceSinglePass=true
 const obj=new T.Mesh(geo,mat);obj.frustumCulled=false;obj.renderOrder=8;scene.add(obj)
 let cursor=0,time=0,wTime=0,calm=false,low=false,intensity=1
 const spells=[],impacts=[],pulses=[]
 function quad(id,x,y,z,ax,ay,az,bx,by,bz,c,opacity){
 if(cursor>=COUNT*36||opacity<.009)return
 const r=(c>>16)/255,g=(c>>8&255)/255,b=(c&255)/255
 const u=(id%4)/4+.001,v=.876-Math.floor(id/4)*.125
 for(let j=0;j<4;j++){
 const a=j===1||j===2?1:-1,d=j<2?-1:1
 arr[cursor++]=x+ax*a+bx*d;arr[cursor++]=y+ay*a+by*d;arr[cursor++]=z+az*a+bz*d
 arr[cursor++]=u+(a+1)*.124;arr[cursor++]=v+(d+1)*.0615
 arr[cursor++]=r;arr[cursor++]=g;arr[cursor++]=b;arr[cursor++]=opacity*intensity
 }
 }
 function sprite(id,x,y,z,w,h,c,opacity,a=0,floor=false){
 const u=cos(a)*.5,v=sin(a)*.5
 quad(id,x,y,z,w*u,floor?0:w*v,floor?w*v:0,-h*v,floor?0:h*u,floor?h*u:0,c,opacity)
 }
 function glow(x,y,z,w,c,o){sprite(0,x,y,z,w,w,c,o)}
 function seg(x,y,z,X,Y,Z,w,c,o){
 // Billboard perpendicular in 3D view space so beams traveling along -Z never collapse to zero width.
 const a=X-x,b=Y-y,d=Z-z
 const mx=(x+X)*.5,my=(y+Y)*.5,mz=(z+Z)*.5
 const vx=-mx,vy=(studio?.5:3.2)-my,vz=(studio?6:5.5)-mz
 let tx=b*vz-d*vy,ty=d*vx-a*vz,tz=a*vy-b*vx
 const q=sqrt(tx*tx+ty*ty+tz*tz)
 if(q>1e-4){const s=w*.5/q;tx*=s;ty*=s;tz*=s}
 else{const k=w*.5/(sqrt(a*a+b*b)+.0001);tx=-b*k;ty=a*k;tz=0}
 quad(2,mx,my,mz,a*.51,b*.51,d*.51,tx,ty,tz,c,o)
 }
 function bolt(x,y,z,X,Y,Z,w,c,o,seed=0,n=18,rim=0x260f70,core=ice){
 const steps=low?min(9,n):min(13,n)
 let px=x,py=y,pz=z,clock=Math.floor(time*15)+seed*4.13
 const hash=(j,salt)=>{const s=sin((j+1)*41.3+clock*2.1+salt*17.9)*4375.5453;return s-Math.floor(s)-.5}
 for(let j=1;j<=steps;j++){
 const k=j/steps,r=j===steps?0:sin(pi*k)*w
 const macro=j===steps?0:((Math.floor(j/3)%2)?1:-1)*.38
 const micro=j===steps?0:((j&1)?1:-1)*.34
 const u=j===steps?X:x+(X-x)*k+r*(macro+micro*.7+hash(j,1.2)*1.25)
 const v=j===steps?Y:y+(Y-y)*k+r*(micro*.65+hash(j,2.8)*1.1)
 const z2=j===steps?Z:z+(Z-z)*k+r*(hash(j,4.4)*.75)
 if(!low)seg(px,py,pz,u,v,z2,.46,rim,o*.52)
 seg(px,py,pz,u,v,z2,.26,c,o*.96);seg(px,py,pz,u,v,z2,.1,core,min(1,o))
 if(j<steps&&j%5===2&&!low){
  const side=j%2?1:-1
  const bx=px+side*(r*1.85+.42),by=py-.25+hash(j,6.1)*.58,bz=pz-.68
  const mx=px+(bx-px)*.52+hash(j,7.3)*.22,my=py+(by-py)*.52+hash(j,8.4)*.18,mz=pz+(bz-pz)*.52
  seg(px,py,pz,mx,my,mz,.15,c,o*.9);seg(px,py,pz,mx,my,mz,.058,core,o*.95)
  seg(mx,my,mz,bx,by,bz,.11,c,o*.85)
  glow(px,py,pz,.54,c,o*.82)
 }
 px=u;py=v;pz=z2
 }
 }
 function sparks(x,y,z,r,c,o,phase,count=24,pull=0,core=ice){
 for(let j=0;j<count;j+=low?2:1){
 const a=j*2.39996+phase*.44,rr=r*(.24+.76*fract(j*.618+.34))
 const u=x+rr*cos(a),v=y+rr*sin(a)*.74-pull*phase*phase,d=z+rr*sin(j*11)*.65
 sprite(j%5===0?1:0,u,v,d,.094+.14*fract(j*.36),.29+.36*fract(j*.59),j%4?c:core,o,a-pi/2)
 }
 }
 function begin(t,reduce,small,wt=t,camera){detail.begin(t,reduce,small,camera);cursor=0;time=t;wTime=wt;calm=reduce;low=reduce||small;intensity=reduce?.57:1}
 function finish(){detail.finish();
 geo.setDrawRange(0,cursor/6);buffer.clearUpdateRanges();if(cursor)buffer.addUpdateRange(0,cursor);buffer.needsUpdate=true;return cursor/36
 }
 function trigger(id,i,key,c,x,y,target,contacts=[],road=0,charges=3,charged=false,axes,trace){
 const dark=id===5&&['symphony','damned','dreamwalk','incursion'].includes(key)
 const [span,contact]=castBeat(id,i,dark||id===21&&charged||id===20&&['voidHand','tendrils','shadowRift','solarDawn'].includes(key))
 const sustained=i===3&&(id===4||id===19&&!charged)
 const life=studio?1.91:sustained?5:id===5&&i===3&&key==='watoomb'?2.24:span
 if(spells.length>=8)spells.shift()
 // Bind the effect to the spell being cast, even if the form changes mid-flight.
 const abyss=id===20&&['voidHand','tendrils','shadowRift','voidShift'].includes(key)
 if(id===20)c=abyss?0x030303:0xffcc42
 spells.push({id,i,key,c,x,y,dark,abyss,charged,axes,trace,target:target.clone(),contacts,road,charges,life,age:0,clock:0,contact})
 }
 function impact(x,y,z,c,strong=false){
 if(impacts.length>=14)impacts.shift()
 impacts.push({x,y,z,c,strong,age:0})
 }
 const drawImpactArt=impactArt(seg)
 function contact(x,y,z,c,force,hero,slot,dark,abyss,road){
  const profile=castProfile(hero,dark,abyss)
  if(impacts.length>=14)impacts.shift()
  impacts.push({x,y,z,c,force,road,slot,hero,dark,abyss,age:0,accent:profile[0],motif:profile[slot+1],turn:hero*.71+slot*1.37})
 }
 function drawContact(s,road,u){
  const {x,y,c,accent,force,turn,motif}=s
  // Road targets move past the camera. Boss impacts stay in arena space.
  const z=s.z+(s.road==null?0:road-s.road)
  if(z>1.2)return
  const fade=(1-u)**2
  const radius=(.55+force*.66)*min(2.1,1+abs(z)*.032)
  const reach=radius*(1-(1-u)**4)
  const flash=clamp(1-u*4)
  glow(x,y,z,2.35*radius,c,fade*.57)
  sprite(1,x,y,z,2.4*radius,.51*radius,accent,flash*.83,turn)
  if(calm)return
  // A tight white impact separates into the two colors of the cast.
  const split=sin(pi*min(1,u*2.35))*radius
  if(!low&&split>0){
   const tilt=turn*.3+(s.slot===2?1.18:.22)
   for(const side of [-1,1]){
    const angle=tilt+side*.26
    sprite(1,x+side*split*.31,y,z+.09,split*(s.slot===3?4.2:2.6),split*.32,
     side>0?accent:c,fade,angle)
   }
  }
  if(s.slot===3){
   const second=clamp((u-.18)/.82)
   const wave=radius*(1-(1-second)**3)
   sprite(11,x,.09,z,5*wave,5*wave,accent,sin(pi*second)*fade*1.7,-turn,true)
  }
  const slash=motif==='claw'||motif==='tendril'
  const ground=motif==='fracture'||motif==='wave'
  if(slash){
   const angle=sin(turn)*.64+.91
   sprite(7,x,y,z,3.6*reach,1.2*radius,accent,fade*1.9,angle)
   sprite(7,x,y,z+.04,3.4*reach,.67*radius,c,fade,angle+.08)
  }else if(ground){
   sprite(6,x,.055,z,reach*3.8,reach*3.8,c,fade*1.8,turn,true)
   sprite(11,x,.11,z,reach*3.2,reach*3.2,accent,fade*1.3,-turn,true)
  }else if(motif==='jet'||motif==='bolt'){
   for(let j=0;j<(low?3:6);j++){
    const angle=turn+j*2.4,dx=cos(angle)*reach,dy=sin(angle)*reach
    const bend=motif==='bolt'?.31:0
    const mx=x+dx*.52-dy*bend,my=y+dy*.52+dx*bend
    seg(x,y,z,mx,my,z+.12,.12*radius,c,fade)
    seg(mx,my,z+.12,x+dx,y+dy,z+.23,.058*radius,accent,fade)
   }
  }else{
   const glyph={facet:12,web:4,knot:13,disc:11,spiral:15,star:8}[motif]
   sprite(glyph,x,y,z,reach*2.45,reach*2.45,accent,fade*1.9,turn+u)
   if(!low)sprite(11,x,y,z+.04,reach*1.87,reach*1.87,c,fade*1.45,-turn-u)
  }
  // Keep distant targets and the reduced detail path free of extra marks.
  const detailed=!low&&z>-34&&u<.76&&cursor<(COUNT-48)*36
  if(detailed)drawImpactArt(s,z,u/.76,radius)
  // Fragments start fast, then drop below the contact point under gravity.
  for(let j=0;j<(low?5:detailed?6:12);j++){
   const angle=j*2.39996+turn,speed=.56+fract(j*.73+turn)*.89
   const dx=cos(angle)*speed,dy=sin(angle)*speed+(ground?.85:.23)
   const depth=sin(j*13)*reach*.52
   const endX=x+reach*dx,endY=y+reach*dy-1.9*radius*u*u
   const tail=radius*.38*(1-u)
   seg(endX,endY,z+depth,endX-dx*tail,endY-(dy-2*u)*tail,z+depth,.06*radius,j%3?c:accent,fade*1.6)
  }
 }
 const anchor=new T.Vector3()
 let source=null
 function midnightFX(s,x,y,r,o){
 const {i,id,c,target}=s,alt=accents[id],p=sin(pi*r),u=min(1,r*2.25),a=time
 const X=studio?x+1.14*cos(r*5):target.x,Y=studio?y+.25+sin(r*6)*.55:target.y,Z=studio?.38:target.z
 if(source)source.arms[id===11||id===13?0:1].center.getWorldPosition(anchor)
 else anchor.set(x+.36,y+.27,0)
 const from=anchor.x,to=from+(X-from)*u,h=anchor.y+(Y-anchor.y)*u,z=anchor.z+(Z-anchor.z)*u
 const sz=studio?1:1.38
 const stamp=(j,dx,dy,w,col,ang=0,b=1,d=-.81)=>sprite(j,x+dx,y+dy,d,w,w,col,b*o,ang)
 const wrap=(tile,n,span=1.2)=>{for(let j=0;j<n;j++){
 const th=j*tau/n+a*(j%2?1.5:2.8)
 sprite(tile,x+cos(th)*span,y+sin(th*2)*.73,sin(th)*.81,.66+p*.35,.88,j%2?c:alt,o*.92,th)
 }}
 const rope=(j,width,col,bend,parts=24)=>{
 let ox=from,oy=anchor.y,oz=anchor.z
 for(let l=1;l<=parts;l++){
 let f=l/parts,v=sin(pi*f),b=j*2.41+f*5+a*4
 let dx=mix(from,to,f)+bend*cos(b)*v,dy=mix(anchor.y,h,f)+bend*sin(b)*v,dz=mix(anchor.z,z,f)
 if(id===11)sprite(17,dx,dy,dz,.33+.22*v,l%2?.18:.36,col,o,Math.atan2(dy-oy,dx-ox))
 seg(ox,oy,oz,dx,dy,dz,width*(1-.44*f),col,o);ox=dx;oy=dy;oz=dz
 }}
 const mix=(a,b,q)=>a+(b-a)*q
 const mark=[18,20,23,24,25,13,7][id-11]
 glow(x,y,-1,4.1,c,(id===14?.12:id===12?.34:.73)*o)
 if(i===3){
 if(id!==12&&id!==16&&id!==11)stamp(mark,0,.34,3.25+p,c,0,.71)
 if(!studio&&id!==16){sprite(mark,X,Y,Z+.54,5.2+1.66*p,5.2+1.66*p,c,id===12?o*.25:o);glow(X,Y,Z+.26,6,c,o*.8)}
 sparks(to,h,z,.37+2.9*r,alt,o,r,44,.2)
 }
 if(id===17){
 if(i===0||i===3){
 const rage=i===3
 for(let j=0;j<(rage?6:2);j++){
 const v=clamp((r-j*(rage?.108:.215))*(rage?2.58:1.58)),m=o*sin(pi*v)
 if(m<.01)continue
 const side=j%2?1:-1,b=side*(.84+.19*sin(j*4))+(rage?.35*cos(j):0)
 const U=studio?x+side*(.45+.18*cos(j)):to,V=studio?y-.32+.21*sin(j*4):h,D=studio?.85:z+.41
 for(let n=-1;n<2;n++){
 let q=n*.127
 const line=(t)=>[(t-.51)*3.39*sz,q+.49*sin(pi*t)]
 const point=(t)=>{const [l,k]=line(t);return [U+l*cos(b)-k*sin(b),V+l*sin(b)+k*cos(b)]}
 let [xx,yy]=point(0)
 for(let l=1;l<=11;l++){
 const t=l/11*min(1,v*2.62),[u,w]=point(t)
 const thick=.044+.153*sin(pi*t)
 seg(xx,yy,D,u,w,D,thick,rage?0xd6eaff:c,m*.93);seg(xx,yy,D+.014,u,w,D+.014,thick*.36,ice,m)
 xx=u;yy=w
 }
 glow(xx,yy,D,.34,ice,m)
 }
 sparks(U,V,D,.45+1.8*v,rage?c:alt,m,v,14,.43)
 }
 }
 if(i===1)for(let j=0;j<23;j++){
 const v=fract(1.68*r+j*.317),b=a*3+j*2.39,d=.212+.127*sin(j)**2
 const u=x+.86*cos(b),w=y-1.14+v*2.27
 sprite(10,u,w,sin(b)*.53,d,d,j%4?0xd0eaff:ice,o*sin(pi*v))
 glow(u,w,sin(b)*.53,.62,0xbcd7ff,.42*o*sin(pi*v))
 }
 if(i===2){
 for(let j=0;j<20;j++){
 const b=j*2.4,d=.94+fract(j*.73)*.6,U=x+d*cos(b),V=y+d*sin(b)
 seg(U,V,-.36,U+.29*cos(b),V-.79,.63,.047,j%2?c:ice,o*.79)
 }
 for(let j of [-1,1])sprite(7,studio?x+j*.81:to+j*.48,studio?y:h,z+.29,1.26,2.18,alt,o,-j*.44)
 }
 return
 }
 if(id===11){
 if(!i)glow(anchor.x,anchor.y,anchor.z,.73,c,o)
 if(i===1)wrap(16,14,.91)
 if(i===3)for(let b of [-1,1]){
 seg(x+b*.083,y+.73,.14,to+b*.19,h,z,.33,alt,o)
 stamp(18,1.07*b,.22,.99+p*.43,alt,0,.97,-.15)
 for(let l=0;l<11;l++)sprite(16,x+b*(.72+.047*l),y-.78+.161*l,-.42,.79,1.53,c,o*.65,sin(l+a*6)*.36)
 }
 }
 if(id===12){

 if(i===3){
 for(let l=0;l<7;l++){let v=l*tau/7+r*3
 stamp(19,cos(v)*1.48,sin(v)*1.4,.78,ice,v*2,1,.03)
 if(!studio)seg(X+cos(v)*2.64,Y+5,Z+sin(v)*3,X,Y,Z,.36,c,o)}
 }
 }
 if(id===13){
 if(!i)for(let j=0;j<3;j++){stamp(27,0,.36-j*.35,4.68-j*.6,j===0?ice:c,.39-r*2+j*.08,.9,.54);seg(x-1.36+j,y+1.18,.3,to,h,z,.39,c,o)}
 if(i===1){wrap(22,12,.89);stamp(29,0,.08,3.2,c)}
 if(i===2)for(let l=0;l<6;l++)stamp(21,0,.14-l*.07,3.73+l*.38,c,.12*sin(a*4),.67-l*.09)
 if(i===3)for(let j=0;j<3;j++){
 const f=clamp(r*1.6-j*.21),a=j*tau/3+4*f,xx=studio?x+1.18*cos(a):x+(X-x)*f+sin(a)*2.28,yy=studio?y+1.04*sin(a):y+(Y-y)*f+1.34*cos(a),zz=studio?.11:Z*f
 const d=studio?1.42:2.8+2*f
 sprite(21,xx,yy,zz,d*1.22,d*(.78+.29*sin(18*r+j)),c,o,-cos(a)*.42)
 sprite(23,xx,yy,zz+.03,d*.48,d*.52,alt,o)
 if(!studio)seg(xx,yy,zz,X,Y,Z,.29,c,o)
 }
 }
 if(id===14){
 if(!i)for(let l=0;l<5;l++)rope(l,.29,l%2?alt:c,.68+.17*l,17)
 if(i===1){wrap(30,10,.79);stamp(10,0,0,2.36,alt,a*.3,.57)}
 if(i===2)for(let j=0;j<3;j++)stamp(7,0,.23-j*.21,3.6-j*.45,j%2?alt:c,-.71,.9,.61)
 if(i===3){
 for(let j=0;j<4;j++)rope(j,.24,c,1.44,14)
 }
 }
 if(id===15){
 if(!i)glow(to,h,z,1.48,ice,o)
 if(i===1){stamp(26,0,.78,2.31+.47*sin(20*r),c,-.46*r,1,.12);stamp(25,0,.23,4.17,ice,a*.41,.43)}

 if(i===3)for(let l=0;l<4;l++){
 const b=l*tau/4+.785+r*.7,dx=x+cos(b)*1.61,dy=y+sin(b)*1.45
 seg(x,y,-.33,dx,dy,.07,.27,c,o);seg(dx,dy,.07,to,h,z,.25,ice,o)
 sprite(22,dx,dy,.08,.73,1.08,c,o*.76,b-.77)
 if(l===0)stamp(27,0,0,3.15,c,b,.63,-.73)
 }
 }
 if(i!==1){glow(to,h,z,2.13,c,o*.81);sparks(to,h,z,.49+r*1.62,c,o,r,19,.3)}
 }
 function paint(s,px,py){
 const {id,i,key,c,target}=s,r=clamp(s.age/s.life),k=sin(pi*r),o=min(1,r*12,(1-r)*3.2),a=time*1.9+id
 const alt=accents[id],X=target.x,Y=target.y,Z=target.z,ult=i===3
 const x=px,y=py+1.15,z=studio?-.53:.12
 if(s.dark&&id===5){
  // Volumetric glowing black-and-haunted-purple additive energy halo + crackling violet bolts.
  if(i===0){
   const pulseW=s.charged?1.35:1
   seg(x,y+.18,z-.6,X,Y,Z,.96*pulseW,0x6e0ae6,o*.86)
   seg(x,y+.18,z-.6,X,Y,Z,.28*pulseW,0xe8d0ff,min(1,o*1.05))
   for(const side of (low?[1]:[-1,1]))bolt(x+side*.34,y+.18,z,X+side*.16,Y,Z,.28*pulseW,0x8c24ff,o,side*5,12,0x450091,0xe6c8ff)
   glow(x,y+.15,z-.45,2.1,0x7c14ed,o*.78)
   glow(X,Y,Z+.25,3.4*pulseW,0x8c1eff,o*.94)
   sprite(1,X,Y,Z+.38,4.0*pulseW,2.0*pulseW,0xe4c2ff,o*.92)
   sparks(X,Y,Z+.2,.6+2.4*r,0x9d38ff,o,r,22,.4,0xe8d0ff)
  }else if(i===1){
   sprite(4,x,y+.1,z-.2,2.8,2.8,0x6e0ae6,o*.72,a)
   glow(x,y+.1,z-.35,3.1,0x7c14ed,o*.68)
   bolt(x-.4,y+.2,z,x+.4,y+.2,z-.3,.22,0x8c24ff,o*.9,2,10,0x450091,0xd89eff)
  }else if(i===2){
   sprite(5,x,y,z-.4,3.4,3.4,0x8219f0,o*.78,-a*1.2)
   glow(x,y,z-.4,3.2,0x6e0ae6,o*.75)
   seg(x,y+.1,z,X,Y,Z,.46,0x8c24ff,o*.82)
  }else{
   for(const side of [-1,1])bolt(x+side*.5,y+.3,z,X,Y,Z,.55,0x8219f0,o,side*7,16,0x3c0080,0xe6c8ff)
   glow(X,Y,Z+.3,4.8,0x6e0ae6,o*.95)
   sprite(1,X,Y,Z+.45,5.2,2.6,0xd89eff,o*.92)
   sparks(X,Y,Z+.25,.8+2.8*r,0x9d38ff,o,r,34,.25,0xe6c8ff)
  }
  return
 }
 // Use the attached effects alone for armour. Reserve seals for spellcasters.
 if(id===20){
  if(s.abyss)return
  const tint=0xffcb45,rimCol=0xffef9c
  const u=min(1,r*2.35),p=sin(pi*r)
  if(source?.arms?.[0]?.hand)source.arms[0].hand.getWorldPosition(anchor)
  else anchor.set(x-.45,y+.22,z)
  const ax=anchor.x,ay=anchor.y,az=studio?anchor.z-.18:anchor.z
  if(studio){
    glow(x,y+.15,-.95,3.2+p*.8,tint,.36*o)
    for(let j=0;j<14;j++){
     const q=fract(j*.618+r*1.2),b=j*2.39+a
     const d=.55+q*.95
     sprite(14,x+cos(b)*d,y-.35+q*1.6,sin(b)*.4-.35,.045,.19,j%2?tint:rimCol,o*sin(q*pi)*.75,b*.4)
    }
    if(s.key==='reconstruct')for(let j=0;j<10;j++){
     const q=fract(r+j*.1),b=j*tau/10+a*1.4
     sprite(10,x+cos(b)*.72,y-.7+q*1.75,sin(b)*.55,.11,.11,0xffdf7a,o*sin(q*pi)*.85)
    }
  }else{
   glow(x,y,-.4,ult?4.2:2.6,tint,.44*o)
   const tx=ax+(X-ax)*u,ty=ay+(Y-ay)*u,tz=az+(Z-az)*u
   if(s.key==='solarBeam'||s.key==='solarDawn'){
    seg(ax,ay,az,tx,ty,tz,.18,tint,o*.85)
    seg(ax,ay,az,tx,ty,tz,.055,rimCol,o*.95)
   }else if(s.key==='reconstruct'){
    for(let j=0;j<12;j++){
     const q=fract(r+j*.33),b=a*2.6+j*2.4
     sprite(10,x+cos(b)*.85,y-.8+q*1.85,sin(b)*.48,.13,.13,j%3?0xffecae:tint,o*sin(q*pi)*.82)
    }
   }else if(s.key==='supersonic'){
    for(const uSide of [-1,1])seg(x+uSide*.45,y-.15,z,x+uSide*.95,y+.28,Z*.28,.09,rimCol,o*.76)
   }
   sparks(X,Y,Z,.65+2.0*r,tint,o,r,ult?20:12,.32)
   glow(tx,ty,tz,ult?2.4:1.4,rimCol,o*.55)
  }
  return
 }
 if(i===1&&id!==5)return
 if(id>=18)return
 if(id>=11)return midnightFX(s,x,y,r,o*(studio?1:id===12?.52:id===15?.45:.84))
 const sig=[8,3,9,6,15,5,13,15,4,12,4,6,15,3,7,11][id],pCol=id===5?0xff5800:c,pAlt=id===5?0xffdf80:alt
 if(id===5&&key==='portal'){
  // Blazing MCU Sling Ring portal halo + forward speed fire jets.
  sprite(4,x,y+.05,z-.42,3.4,3.4,0xff4800,o*.88,a*1.5)
  sprite(5,x,y+.05,z-.44,2.8,2.8,0xffb838,o*.86,-a*1.8)
  glow(x,y+.05,z-.4,3.0,0xff6a00,o*.82)
  for(let j=0;j<2;j++){
   const b=studio?-.75:-1-j*3.5+r*1.54
   for(let u of [-1,1])seg(x+u*.53,y-.5,b,x+u*1.34,y-.79,b+2.42,.42,0xff7b00,o*.92)
  }
  sparks(x,y+.05,z-.3,1.2,0xff7b00,o,r,22,.4,0xfff2ba)
  return
 }
 const cast=(ult?3.48:2.3)*(studio?.82:1)
 if(id===5||id===10){
 sprite(sig,x,y,-.71,cast*(.71+.37*k),cast*(.71+.37*k),pCol,o*(ult?.8:.56),id===0?0:r*.72)
 sprite(11,x,py+.09,0,2.6+2*r,2.6+2*r,pAlt,o*.91,a,true)}
 glow(x,y,-.54,ult?5.4:3.52,pCol,.6*o)
 const n=ult?26:13
 for(let j=0;j<n;j+=low?2:1){
 let p=fract(j*.38197+r*.98),v=a+j*2.4+p*1.72,rad=(.79+.38*p)*(1+.29*k)
 sprite(1,x+cos(v)*rad,py+p*2.8,sin(v)*rad,.09+.18*p,.14+.36*p,j%2?pCol:pAlt,o*sin(p*pi),v)
 }
 // Keep the clap at the palms. Only the leap and smash fracture the ground.
 if(id===3){
 const scale=studio?.68:1
 if(i===0||i===3&&r<.34)return
 for(const side of [-1,1]){
 const hx=x+side*.84,hy=y+.15+(i===3?.55*cos(pi*r):0)
 glow(hx,hy,z,scale*(1.13+.39*k),c,.95*o)
 }
 if(i!==1){
 let reach=(.63+sqrt(r)*(ult?4.85:2.07))*scale
 const floorY=studio?-1.27:.09
 for(let j=0;j<12;j++){
 let b=j*tau/12,h=.79+.21*sin(j*3.27)
 let ax=x,az=0
 for(let q=1;q<=4;q++){
 let l=reach*h*q/4,ang=b+.11*sin(q*14+j)
 const bx=x+cos(ang)*l,bz=sin(ang)*l
 seg(ax,floorY,az,bx,floorY+.024,bz,.114,j%2?c:alt,o)
 ax=bx;az=bz
 }
 const lift=sin(pi*r)*h*(ult?2.3:1.13)
 sprite(14,ax,floorY+lift,az,.25,.43,j%3?0xb9fa59:ice,o,b+a)
 }
 }
 }
 if(i===1){
 for(let j of [-1,1]){
  sprite(sig,x+j*.92,y,-.38,1.95,1.95,pCol,o*.82,j*a)
  if(id===5)sprite(j>0?4:3,x+j*.92,y,-.34,1.35,1.35,pAlt,o*.96,-j*a*1.3)
 }
 if(id===5){
  for(const j of [-1,1]){
   seg(x+j*.42,y+.1,z,X,Y,Z,.56,0xd9260a,o*.82)
   seg(x+j*.42,y+.1,z,X,Y,Z,.22,0xff9e3c,o*.96)
  }
  glow(x,y+.15,z-.5,2.6,0xff5500,o*.78)
  glow(X,Y,Z+.2,3.1,0xff4800,o*.88)
  sprite(1,X,Y,Z+.35,3.2,1.6,0xfff2ba,o*.85)
  sparks(X,Y,Z+.15,.75,0xff6a00,o*.88,r,16,.25,0xfff2ba)
 }
 return
 }
 if(key==='portal'||key==='rush'){
 if(id===5)for(let j=0;j<2;j++){
  const b=studio?-.75:-1-j*3.5+r*1.54
  for(let u of [-1,1])seg(x+u*.53,y-.5,b,x+u*1.34,y-.79,b+2.42,.28,alt,o)
 }
 return
 }
 if(key==='bots'){
 for(let b of studio?[-1.35,0,1.35]:[-2,0,2]){
 const h=py+.08+2.36*r
 sprite(4,b,h,-.82,2.1,2.1,c,o,a,true)
 for(let m=-1;m<=1;m++)seg(b+m*.58,py,-.83,b+m*.58,h,-.83,.45,c,o*.39)
 sparks(b,h,-.86,1.25,c,o,r,16)
 }
 return
 }
 if(key==='flight'||key==='jump'){
 if(id!==4&&id!==7)return
 for(let j=-4;j<=4;j++){
 const w=j*.24
 seg(x+w,py-3.4,0,x+w,y+1.29,-.57,.38,j%2?alt:c,o*.5)
 }
 if(id===7)for(let b of [-1,1])for(let j=0;j<8;j++)sprite(14,x+b*(.62+j*.15),y+.16+j*.105,0,.38,1.34,c,o,-b*.82)
 return
 }
 let v=min(1,r*2.28),cx=s.x+(X-s.x)*v,cy=s.y+(Y-s.y)*v,cz=Z*v
 const size=ult?5.5:3.5
 if(!studio&&(key==='disc'||key==='hammer')){
 for(let j=0;j<17;j++){
 const h=max(0,r-j*.013),d=sin(h*pi),ox=s.x+(X-s.x)*d+sin(tau*h)*1.46,oy=s.y+(Y-s.y)*d+sin(pi*h)*.85
 glow(ox,oy,Z*d,.68-j*.028,j%4?c:ice,o*(1-j/17))
 if(!j&&key==='hammer')bolt(ox,oy,Z*d,ox+1.8,oy+3.2,Z*d,.39,c,o,id,12,0x8f4104,0xffea67)
 }
 }
 if(key==='slash'){
 const sz=(1.1+2.2*k)*(ult?1.7:1)
 for(let j=-1;j<=1;j++){
 sprite(7,cx+j*.04,cy,cz,sz,sz*.91,j?c:ice,o*(j?.46:1),.91)
 }
 if(key==='slash')sprite(7,x,y,-.25,3.65,2.6,c,o,.8)
 }
 if(['slam','quake','star'].includes(key)){
 const d=studio?-.1:-1-r*10
 for(let j=0;j<3;j++){
 let sz=(1.6+6*r)*(1-j*.16)
 sprite(6,px,py+.065+j*.045,d,sz,sz,j===2?alt:c,o,a*.07,true)
 }
 if(id===0)sprite(8,cx,cy,cz,size,size,ice,o)
 else for(let j=0;j<18;j++){
 let p=fract(j*.6421),h=sin(pi*r)*(1.22+p)*(.56+ult*.65)
 sprite(14,px+sin(j*5.4)*(1.23+2*r),py+h*.5,d+p*2,.34,h,j%4?c:alt,o,.6*cos(j))
 }
 }
 if(id===5&&(key==='magic'||key==='mirror'||key==='watoomb')){
 if(ult){
  const wz=studio?cz:cz-3.4,wr=studio?1.25:2.25,sz=studio?1.55:2.0
  glow(cx,cy,wz,studio?2.8:4.2,0x27dbce,o*.72)
  glow(x,y+.1,z-.35,2.2,0xff5800,o*.82)
  sprite(1,cx,cy,wz+.4,studio?2.1:3.6,studio?1.1:1.8,0xfff2ba,o*.8)
  const sw=studio?6:4
  for(let j=0;j<sw;j++){
   const b=tau*j/sw+a*1.1,xx=cx+cos(b)*wr,yy=cy+sin(b)*wr
   sprite(j%2?4:5,xx,yy,wz,sz,sz,j%2?0x27dbce:0xff5e00,o*.85,(j%2?1:-1)*a*1.4)
  }
 }else if(i===0){
  const pulseW=s.charged?1.35:1
  const sx=source?.arms?.[1]?.hand?.getWorldPosition(anchor)?.x??x+.4,sy=anchor?.y??y+.2
  seg(x,y+.16,z-.6,X,Y,Z,1.0*pulseW,0xff5800,o*.88)
  seg(x,y+.16,z-.6,X,Y,Z,.3*pulseW,0xfff6d2,min(1,o*1.08))
  for(const side of (low?[1]:[-1,1])){
   bolt(x+side*.34,y+.16,z,X+side*.16,Y,Z,.28*pulseW,side>0?0xff840e:0xff4800,o,side*3,12,0xd93800,0xfff3c4)
  }
  glow(sx,sy,z,1.8,0xff7b00,o*.86)
  glow(x,y+.16,z-.45,2.2,0xff5500,o*.84)
  glow(X,Y,Z+.25,(s.charged?4.0:3.0),0xff7b00,o*.96)
  sprite(1,X,Y,Z+.42,s.charged?4.8:3.8,s.charged?2.4:1.8,0xfff3c4,o*.94)
 }else if(i===1){
  glow(x,y+.08,z-.42,2.1,0xc91426,o*.75)
  sparks(X,Y,Z+.15,.85,0xff5500,o*.88,r,16,.3,0xfff0b0)
 }else{
  glow(x,y,z-.45,2.4,0xff6a00,o*.82)
 }
 }
 if(key==='bolt'){
 const rim=id===4?0x8f4104:0x1d0868,core=id===4?0xffdf50:ice
 for(let j=-1;j<=1;j++){
 const p=X+j*(ult?2:.61)
 bolt(X+j*2,Y+7,Z,p,Y-.4,Z,.72,c,o,j,13,rim,core)
 if(ult)bolt(p,Y,Z,p,.07,Z+1,.5,c,o,j+5,11,rim,core)
 sprite(1,p,Y,Z,3.4,3.4,core,o)
 }
 if(ult&&!studio){
 bolt(px-2,7,-3,px-1.21,0,-3,.62,c,o,1,13,rim,core)
 bolt(px+.61,py+2.45,-.24,X,Y,Z,.44,core,o*.9,4,13,rim,id===4?core:white)
 }
 }
 if(key==='stones'){
 for(let j=0;j<6;j++){
 const b=a+j*tau/6,dx=x+cos(b)*1.52,dy=y+sin(b)*1.26
 glow(dx,dy,-.33,1.36,stones[j],o)
 sprite(14,dx,dy,-.31,.43,.66,ice,o,b)
 seg(dx,dy,-.31,X,Y,studio?-.64:Z,studio?.14:.26,stones[j],o)
 }
 }
 if(key==='doom'){
 const w=ult?.78:.58
 for(let side of [-1,1]){
 let ox=x+.39,oy=y+.27,oz=0
 for(let j=1;j<=18;j++){
 let f=j/18,b=a*3+f*13,h=sin(f*pi)*side*(ult?.79:.46)
 let u=x+.39+(X-x-.39)*f+cos(b)*h,v=y+.27+(Y-y-.27)*f+sin(b)*h
 seg(ox,oy,oz,u,v,Z*f,.11,side===1?0x1dff80:0x056b32,o*.9);ox=u;oy=v;oz=Z*f
 }
 }
 seg(x+.39,y+.27,0,X,Y,Z,w,0x09a84c,o*.78)
 seg(x+.39,y+.27,0,X,Y,Z,w*.3,0x8affc2,o*.92)
 }
 if(i===0||ult){
 const sparkCore=id===5?0xfff2ba:ice
 glow(X,Y,Z+.24,size*1.2,c,o*.46)
 sprite(1,X,Y,Z+.42,size*1.35,1.13,sparkCore,o*.56)
 sparks(X,Y,Z+.23,(.48+2.6*r)*(ult?1.56:1),c,o,r,ult?42:24,.67,sparkCore)
 }
 }
 function echo(key,point,color,road){
  if(pulses.length===12)pulses.shift()
  pulses.push({key,point:point.clone(),color,road,age:0})
 }
 function kineticBlast(s){
  if(calm)return
  const u=s.age/s.life,ult=s.i===3
  if(u<.24||s.i===1||s.key==='vault')return
  const x=studio?ult?0:1.12:s.target.x
  const y=studio?ult?.04:.65:s.target.y
  const z=studio?ult?-1.43:.5:s.target.z
  const radius=ult?(studio?2.18:4.68):studio?.89:1.82
  function blast(cx,cy,cz,size,age){
   if(age<=0||age>=1)return
   const energy=(1-age)**2,reach=size*(1-(1-age)**3)
   glow(cx,cy,cz,size*2.7,0xff1397,energy*.89)
   glow(cx,cy,cz,size*.86,0xffdbfb,energy)
   sprite(1,cx,cy,cz,size*3.5,size*.56,0xffd6ff,energy,.04)
   const rays=low?7:13
   for(let j=0;j<rays;j++){
    const a=j*2.4+.1,r=reach*(.87+.37*cos(29*j))
    const dx=r*cos(a),dy=.71*r*sin(a)
    seg(cx+dx*.26,cy+dy*.26,cz,cx+dx,cy+dy,cz,.08*size,0xff39b4,energy*.87)
    if(j%3===0)bolt(cx,cy,cz,cx+dx,cy+dy,cz,.085*size,0xff309a,energy,j,8,0xd31bca,0xffdeec)
   }
  }
  blast(x,y,z,radius,(u-.36)/.46)
  if(ult&&s.charges===3){
   for(const side of [-1,1])blast(side*(studio?1.08:2),y+.08,z+.15,radius*.64,(u-(side===1?.59:.51))/.36)
  }
  if(s.key==='dance')blast(x,y-.34,z+.16,radius*.94,(u-.73)/.27)
 }
 function animate(dt,px,py,rig=null,road=0){
 source=rig;detail.bind(rig,dt)
 for(let j=pulses.length-1;j>=0;j--){
  const q=pulses[j],u=(q.age+=dt)/.32
  if(u>=1){pulses.splice(j,1);continue}
  q.point.torso=(rig?.model||rig)?.torso
  if(q.point.torso)detail.feedback.echo(q.key,q.point,q.color,u)
 }
 const base=intensity
 intensity=base*(studio?.47:1)/Math.pow(max(1,spells.length),.65)
 for(let j=spells.length-1;j>=0;j--){
 const s=spells[j];s.clock+=dt;s.age=s.life*poseTime(s.clock/s.life,s.contact)
 if(s.age>=s.life)spells.splice(j,1);else {
   const strength=1/Math.pow(max(1,spells.length),.46)
   detail.skill(s,px,py,strength,road)
   if(s.id>=22)continue
   if(s.id===21){intensity=base*strength;kineticBlast(s);continue}
   intensity=base*(s.id===10?(studio?.038:.095):s.id===5||s.id===4?(studio?.52:.96):(studio?.21:.41))*strength*(s.i===3?.77:1)
   const bespokeDefense=s.i===1&&[1,4,6,8,9,11,12,13,14,16,19,20].includes(s.id)
   const bespokeUltimate=s.i===3&&[7,11,15,16].includes(s.id)
   const strangeCast=s.id===5&&!s.dark&&(s.i===1||s.i===3)
   const clawCast=!calm&&(s.id===1||s.id===17)&&(s.i===0||s.i===3)
   if(!clawCast&&!strangeCast&&!bespokeDefense&&!bespokeUltimate&&!hasPowerSignature(s.id)&&(!s.dark||s.id===5)&&s.id!==14&&s.id!==16&&s.id!==10&&(s.key!=='magic'||s.id===5))paint(s,px,py)
  }
 }
 intensity=base*.45
 for(let j=impacts.length-1;j>=0;j--){
 const s=impacts[j]
 const duration=s.motif ? .32+.19*s.force : s.strong?1.05:.51
 const r=(s.age+=dt)/duration
 if(r>=1){impacts.splice(j,1);continue}
 if(s.motif){
  intensity=base*.94/sqrt(max(1,impacts.length*.48))
  drawContact(s,road,r)
  intensity=base*.45
  continue
 }
 const {x,y,z,c,strong}=s,w=strong?6:2.7,o=1-r
 glow(x,y,z,w*1.38,c,o)
 sprite(1,x,y,z,2*w,w*.8,ice,o)
 sparks(x,y,z,w*sqrt(r)*.74,c,o,r,strong?64:22,1.34)
 }
 intensity=base
 }
 function sustain(id,x,y,z,fly,guard,dash,power=1,heal=0){
 let c=colors[id],alt=accents[id]
 const corrupt=id===5&&source?.root.userData.corrupt
 if(guard&&id===5&&!corrupt){
  const col=0xff9824,mint=0xffdf81
  sprite(4,x,y+.08,z,2.75,2.75,col,power*.52,time*.9,true)
  sprite(3,x,y+.08,z,2.05,2.05,mint,power*.42,-time*1.3,true)
  for(let j=0;j<4;j++){
   const a=j*tau/4+time*1.5,h=sin(a),rx=x+cos(a)*1.16,ry=y+1.16+.24*cos(a*2),rz=z+1.08*h
   sprite(j%2?5:4,rx,ry,rz,.96,.96,col,power*.54,a)
   sprite(j%2?15:3,rx,ry,rz+.03,.76,.76,mint,power*.78,-a*.8)
  }
 }
 if(id===5&&heal>0){
  const n=low?6:10
  for(let j=0;j<n;j++){
   const q=fract(j*.618+time*.75),b=j*2.399+time*2.2,rad=.68+.28*sin(j+time*3)
   const px=x+cos(b)*rad,py=y+.18+q*2.15,pz=z+sin(b)*rad*.65
   sprite(10,px,py,pz,.18,.18,corrupt?0x8c1eff:j%3?0x5effa8:0xb4ffda,power*.88*sin(q*pi))
   if(j%2===0)glow(px,py,pz,.48,corrupt?0x3a0075:0x1eff7c,power*.42*sin(q*pi))
  }
 }
 if(fly>0)return
 if(id===20){
  if(guard&&!source?.getVoid?.())sprite(12,x,y+1.1,z,2.3,2.3,c,power*.45,time*.9)
  return
 }
 if(id>=18)return
 if(id>=11){
 if(id===16||id===17){
 if(dash>0)for(let j=0;j<15;j++){
 const q=fract(time*2+j*.618),U=x+.96*sin(j*2.4),V=y+.86+.65*cos(j*2.4)
 seg(U,V,q*1.4,U,V-q*.59,1.28+q*1.84,.053,j%3?c:ice,(1-q)*.78)
 }
 return
 }
 if(id===11)return // Both wheels are rendered by the joint-bound fire pass.
 if(dash>0)for(let j=0;j<24;j++){
 let u=fract(time*2.3+j*.053),s=j%2?1:-1
 sprite(id===12?19:id===13?22:id===14?30:id===15?1:16,x+s*(.41+.34*u),y+.31+.26*cos(j),u*1.85,.18,.54,c,(1-u)*.63,u*3)}
 return
 }
 if(dash&&id===5){
 for(let b of [-1,1]){
 const px=x+b*.54,py=y+.94
 const l=.25
 glow(px,py,z,.93,c,.74*power)
 for(let j=0;j<12;j+=low?2:1){
 const u=fract(time*2.7+j*.08333),r=.15+.12*sin(j*7)
 let X=px+b*u*.31+sin(j*4)*r,Y=py-u*l,Z=z+u*2.15
 sprite(1,X,Y,Z,.14,.38,j%3?c:ice,(1-u)*power)
 }
 seg(px,py,z,px+b*.18,py-l,z+1.22,.62,c,.87*power)
 seg(px,py,z,px+b*.14,py-l*.77,z+.87,.21,ice,power)
 }

 }
 }
 // Distance drives the cast so a time stop also arrests the incoming spell.
 function threat(kind,x,y,z,c){
  if(z< -16||z>0)return
  const u=1+z/16,fire=Math.max(0,(u-.58)/.42)
  const ground=['crawler','scorpion','mimic','fiend'].includes(kind)
  const heavy=kind==='brute'||kind==='sentinel'
  const spin=calm?0:u*5
  const radius=.72-.37*u
  sprite(11,x,.068,z,1.66,1.66,c,.48,spin,true)
  for(const side of [-1,1]){
   const px=x+side*.68
   seg(px,.08,z,px,.08,z+Math.min(-z,1+u*3),.042,c,.8)
   if(ground)seg(px,.08,z+.36,x,.65,z+.36,.04,0xfff4bb,.91)
   if(heavy){
    const end=x+side*(.83-.66*fire)
    seg(px,y+.68,z+.5,end,.22,z+.55,.08+.09*fire,c,.89)
    glow(end,.24,z+.55,.56+fire,c,.65)
   }
  }
  if(calm)return
  const height=ground?.42:y
  const count=kind==='oracle'?6:kind==='drone'?4:kind==='scorpion'?3:5
  for(let k=0;k<(low?3:count);k++){
   const a=spin+k*2*Math.PI/(low?3:count)
   sprite(1,x+radius*cos(a),height+radius*sin(a),z+.49,.08,.24,c,.86,a)
  }
  if(!fire||heavy)return
  const tip=z+Math.min(-z,.45+fire*1.3)
  const lift=height+(ground?0:.38*sin(fire*Math.PI))
  const spread=kind==='wyvern'||kind==='scorpion'||kind==='drone'
  for(let j=spread?-1:0;j<=(spread?1:0);j++){
   const px=x+j*(.16+.36*fire)
   seg(x,height,z,px,lift,tip,.09,c,.92)
   glow(px,lift,tip,.65+.44*fire,c,.83)
   sprite(1,px,lift,tip,.14,.34,0xfff6d9,.96,-j*.48)
  }
 }
 function enemy(kind,x,y,z,phase,c){
 const a=phase+wTime*3
 if(kind==='boss'||kind==='strike'){
 const isBoss=kind==='boss'
 glow(x,y,z,isBoss?4.8:1.92,c,.5)
 if(isBoss){
 if(phase>.05){
 for(let side of [-1,1]){
 const ox=x+side*.91
 glow(ox,y+.33,z+.79,2.1,c,phase)
 sprite(1,ox,y+.33,z+.89,1.79,1.06,ice,phase)
 sparks(ox,y+.33,z+.69,1.3*(1-phase)+.22,c,phase,phase,10)
 }
 }
 }
 for(let j=0;j<(isBoss?12:6);j++){
 const b=a*.38+j*2.4,d=isBoss?1.67:.67
 sprite(1,x+cos(b)*d,y+sin(b)*d,z+sin(b*2)*.38,.23,.42,c,.84,b)
 }
 return
 }
 if(kind==='wyvern'||kind==='crawler'){
  const air=kind==='wyvern'
  for(const side of [-1,1]){
   const px=x+side*(air?.38:.61)
   for(let j=0;j<(low?3:7);j++){
    const u=fract(wTime*1.64+j/7)
    sprite(1,px+side*.32*u,air?y+u*.41:.12+.22*sin(pi*u),z-2.8*u,.092,.26,c,1-u,side*.48)
   }
  }
  glow(x,y,z+.16,1.28,c,.51)
  return
 }
 if(kind==='drone'||kind==='fiend'||kind==='wisp'){
 // Ribbons trail behind the banking motion rather than following a flat sprite.
 const drone=kind==='drone',spirit=kind==='wisp'
 sprite(11,x,.045,z,1.4,1.4,c,.34,a,true)
 for(let side of [-1,1]){
 const offset=drone?.67:spirit?.35:.53
 let u=x+side*offset,v=y+(drone?.14:spirit?.04:-.22),d=z
 if(drone){
 const ratio=sin(wTime*4.1+phase)*.09
 seg(u,v,d,u+side*.11,v-.72+ratio,d-.25,.32,ice,.98)
 seg(u,v,d,u+side*.13,v-.83+ratio,d-.42,.67,c,.81)
 }
 for(let j=1;j<=10;j++){
 const q=j*.1,k=a-q*2.66,xx=x+side*(offset+q*.74)+.31*q*sin(k),yy=y+(drone?.14:spirit?.04:-.22)+q*(spirit?1.33:.37)+q*.45*cos(k*1.42+side),zz=z-q*4.4
 seg(u,v,d,xx,yy,zz,.29-.19*q,c,(1-q)*.92)
 if(j%2)glow(xx,yy,zz,.35,c,.68-q*.5)
 u=xx;v=yy;d=zz
 }
 }
 }
 if(kind==='wisp'){
 for(let m=0;m<3;m++)for(let j=0;j<11;j++){
 const v=j*.089,p=a*1.52+tau*m/3-v*3.5
 glow(x+sin(p)*(.48-v*.3),y+cos(p)*.44+v*.62,z-v*3.52,.45-v*.3,j%5?c:ice,.9-v*.7)
 }
 sprite(13,x,y,z,1.87,1.87,c,.73,a)
 }else if(kind==='drone'||kind==='fiend'){
 for(let b of [-1,1]){
 const dx=x+b*(kind==='drone'?.66:.45),dy=y+(kind==='drone'?.16:-.32)
 glow(dx,dy,z,.92,c,.78)
 for(let j=0;j<3;j++){
 const h=.42+.31*sin(a*4+j)
 seg(dx,dy,z,dx+b*h*.7,dy-.48-h*.32,z-1.7-j*.46,.32-j*.05,j?c:ice,.8-j*.15)
 }
 for(let j=0;j<8;j++){
 let v=fract(j*.341+wTime*1.31)
 sprite(1,dx+b*(.14*sin(a+j)+v*.51),dy-v*.49+.18*sin(j),z-v*2.47,.12,.34,c,1-v,b)
 }
 }
 sprite(1,x,y+.03,z+.54,1.7,.57,c,.92)
 }else{
 sprite(11,x,.03,z,1.96,1.96,c,.68,a,true)
 for(let j=0;j<7;j++){
 let v=fract(j*.37+wTime*1.27)
 glow(x+cos(j*1.16)*.79,.1+v*.48,z-v*1.61,.36,c,1-v)
 }
 }
 }
 // Gallery effects follow actual animated attachment points in world coordinates.
 const att=Array.from({length:8},()=>new T.Vector3())
 function signature(id,rig,entry,age,skill,close,rage=0,heal=0,useWorld=false){
 const c=colors[id],alt=accents[id],a=useWorld?wTime:time,glint=.76+.21*sin(a*3.9)
 const strength=(1-.69*skill)*(1-.84*close)*(studio?1:.71)
 const prev=intensity
 intensity*=strength
 const [R,L,P,F,H,A,B,G]=att
 rig.root.updateWorldMatrix(true,true)
 const local=(pt,bone,x=0,y=0,z=0)=>pt.set(x,y,z).applyMatrix4(bone.matrixWorld)
 local(R,rig.arms[0].center);local(L,rig.arms[1].center)
 local(P,rig.torso,0,.479,.32);local(F,rig.root,0,-1.51,.01)
 local(H,rig.head,0,.023,.19)
 const base=.36*glint+.61*entry
 const spark=(pt,col,size=1,o=1)=>{
 glow(pt.x,pt.y,pt.z,size,col,o)
 sprite(1,pt.x,pt.y,pt.z+.012,size*.67,size*.18,ice,o*.73,a*.38)
 }
 const trail=(pt,n,r,col,spin=1)=>{
 for(let j=0;j<n;j++){
 const q=fract(j/n+a*.84),b=spin*(a*1.8+j*2.3999+q*.77)
 const d=r*(.74+q*.42)
 sprite(1,pt.x+cos(b)*d,pt.y+sin(b)*d,pt.z+.02*sin(j),.034+.028*q,.087+q*.048,j%4?col:ice,(1-q)*(.55+entry),b-.37)
 }
 }
 const mark=(pt,tile,col,d,o,angle,z=0)=>sprite(tile,pt.x,pt.y,pt.z+z,d,d,col,o,angle)
 if(id===18){
  for(const hand of [R,L]){
   spark(hand,c,.46,base+.17)
   for(let j=0;j<7;j++){
    const u=fract(.69*a+j/7),v=j*2.4+u*3.1
    sprite(1,hand.x+.14*cos(v),hand.y+.39*u,hand.z+.11*sin(v),.019,.075,j%2?c:alt,.79*(1-u),v)
   }
  }
  if(studio)for(let j of [-1,1])for(let i=0;i<10;i++){
   let x=j*(.72+.089*i),y=2.36
   for(let m=0;m<9;m++){
    let k=x-.042*j+.07*sin(a*.83+i*5+m*.64)
    seg(x,y,-.81,k,y-.42,-.815,.011+.011*(i%3),i%4?c:alt,.126+.28*entry)
    x=k;y-=.42
   }
  }
  intensity=prev;return
 }
 if(id===20){
  const voidOn=rig.getVoid?.()
  if(voidOn){
   for(const s of [-1,1]){
    local(A,rig.head,s*.064,.009,.175)
    glow(A.x,A.y,A.z,.13,0xe9f6ff,.58)
   }
   glow(R.x,R.y,R.z-.18,studio?.68:.38,0x202020,.18)
   if(studio)for(let j=0;j<24;j++){
    const f=fract(a*.34+j*.513)
    sprite(0,1.55*sin(j*17.3),-1.35+2.9*f,-.55+.32*cos(j*3.1),.028,.055,j%3?0x535353:0x181818,.26*sin(f*pi),j)
   }
  }else{
   glow(P.x,P.y,P.z-.2,studio?1.65:1.1,0xffb830,.30)
   local(A,rig.torso,0,-.062,.215);glow(A.x,A.y,A.z,.28,0xffe885,.42)
   for(const s of [-1,1]){local(A,rig.head,s*.060,.012,.175);glow(A.x,A.y,A.z,.13,0xffe885,.34*glint)}
   for(const hand of [R,L])glow(hand.x,hand.y,hand.z,.26,0xffd666,.28*base)
   if(studio)for(let j=0;j<44;j++){
    const f=fract(a*.44+j*.618)
    sprite(1,1.65*sin(j*21.1),-1.48+3.15*f,-.48+.36*cos(j*2.4),.034,.14,j%3?0xffc83b:0xfff1a8,.56*sin(f*pi),-.12)
   }else for(let j=0;j<10;j++){
    const f=fract(a*.9+j*.618)
    sprite(1,P.x+.45*sin(j*7.3),P.y-.4+1.1*f,P.z-.25+.2*cos(j),.028,.14,0xffd86b,.42*sin(f*pi),0)
   }
  }
  intensity=prev;return
 }
 if(id===19){
  for(const s of [-1,1]){
   local(A,rig.head,s*.064,.008,.201)
   spark(A,0xff0d28,.237,.7+.24*glint)
   local(A,rig.torso,s*.324,.48,.194)
   glow(A.x,A.y,A.z,.45,c,.41)
  }
  for(const d of rig.drones)if(d.visible){local(A,d,0,0,.139);spark(A,c,.31,.81)}
  if(studio)for(let j=0;j<34;j++){
   const f=fract(a*.41+j*.618)
   sprite(1,1.68*sin(j*23.31),-1.52+3.3*f,-.52+.38*cos(j*2.75),.023,.18,j%4?c:alt,.59*sin(f*pi),-.193)
  }
  intensity=prev;return
 }
 if(id>=11){
 const focus=[18,20,23,24,25,13,7][id-11],spin=a*.16
 const tint=id===12?0xd8ecff:c
 if(studio&&id!==16&&focus!==undefined){
 sprite(focus,0,id===12?.32:.14,-1.32,3.64,3.64,tint,(id===12?.28:.124)+entry*(id===12?.14:.29),id===15?spin:0)
 }
 if(id===16){
 for(const hand of [L,R]){
 spark(hand,c,.57,base*.81);trail(hand,8,.17,alt)
 }
 for(const part of rig.bits||[])if(part.visible){
 local(A,part);spark(A,alt,.215,.31+.3*sin(a*3.8+A.x*4))
 }
 }else if(id===17){
 for(const arm of rig.arms)for(const [j,claw] of arm.claws.entries()){
 local(A,claw.end)
 spark(A,rage>0?0xff6116:ice,rage>0?.56:.26,.39+.3*sin(a*5+j))
 if(rage>0)trail(A,5,.14,c)
 }
 if(studio)for(let j=0;j<42;j++){
 const d=.021+.036*fract(.31*j),v=fract(a*.29+j*.64)
 sprite(0,1.99*sin(j*22.37)+.28*v,1.92-3.79*v,1.35*cos(j*5.97),d*1.75,d*2.57,ice,.75*sin(pi*v),.28)
 }
 if(heal>0)for(let j=0;j<12;j++){
 const q=fract(j*.618+a),b=j*4.83+a*2
 sprite(10,P.x+.66*cos(b),P.y-1.72+2*q,P.z+.39*sin(b),.16,.16,0x62ffc6,.91*sin(q*pi))
 }
 }else if(id===11){
 glow(H.x,H.y+.086,H.z+.03,1.13,0xff6a11,.97);spark(H,0xffd463,.46,.74)
 for(let j=0;j<26;j++){
 const u=fract(a*1.68+j*.616),d=.15+.053*cos(j*44)
 sprite(16,H.x+d*sin(j*4+a)+.096*sin(j+u*4),H.y+.05+.43*u,H.z-.079+.104*cos(j),.144+.121*u,.55-u*.22,j%3?0xff6c06:0xffd31e,(1-u)*.82,.28*sin(j+u*5))
 }
 trail(H,16,.24,alt);spark(R,c,.7)
 }else if(id===12){
 for(let j=0;j<3;j++){let u=j*tau/3+2*a;local(A,rig.torso,1.14*cos(u),.3+.81*sin(u),-.16)
 sprite(19,A.x,A.y,A.z,.32+.18*entry,.32+.18*entry,ice,base,u*2)}
 spark(P,ice,.53)
 }else if(id===13){
 for(let j=0;j<2;j++){let s=j?1:-1;local(A,rig.torso,1.11*s,.76+.26*sin(a*3+j),-.46)
 sprite(21,A.x,A.y,A.z,1.17,.66+.45*sin(8*a+j),c,base,.26*s)}
 spark(H,c,.47);trail(R,14,.31,c)
 }else if(id===14){
 trail(R,9,.24,alt);trail(L,9,.24,c);glow(P.x,P.y,P.z,.73,ice,.36)
 for(let j=0;j<4;j++){let u=j*pi*.5+a;sprite(30,P.x+1.22*cos(u),P.y+.84*sin(u),P.z-.51,.58,.93,c,base*.56,u)}
 }else{
 if(id===15){spark(L,ice,.68);spark(P,c,.58,.62)}
 if(studio&&id===15){sprite(26,H.x,H.y,H.z-.12,.96,.87,c,base*.84,spin)
 for(const[sx,sy]of[[-1,1],[1,1],[-1,-1],[1,-1]])seg(H.x+sx*.32,H.y-.1+.26*sy,H.z-.18,H.x+sx*1.45,H.y+.75+.72*sy,H.z-.08,.044,ice,.78)}
 }
 }
 // Floor shockwave and rising motes are short-lived. The elemental effect persists.
 if(studio&&entry>.01){
 const wave=clamp(age/1.68)
 glow(0,.36,-.61,4.9,c,.49*entry)
 for(let j=0;j<42;j++){
 const u=fract(j*.673+wave*1.61),v=j*2.41+wave*.89,d=1.11+.47*fract(j*.33)
 sprite(j%4?1:14,cos(v)*d,-1.45+u*3.46,sin(v)*d*.6,.044,.06+u*.086,j%3?c:alt,sin(u*pi)*entry,v*.22)
 }
 }
 switch(id){
 case 0:
 local(A,rig.disc,0,0,.137)
 if(rig.disc.visible){
 mark(A,11,ice,1.114,base*.84,a*.86)
 for(let j=0;j<3;j++){
 const v=a*2.4+j*tau/3
 local(B,rig.disc,.462*cos(v),.462*sin(v),.105)
 spark(B,j===1?alt:c,.46,base)
 }
 }
 sprite(8,0,.26,-.47,3.11,3.11,c,.13+.58*entry,0)
 break
 case 1:
 for(let j=0;j<2;j++){
 const pt=j?L:R,s=j?1:-1
 glow(pt.x,pt.y,pt.z,.62,c,base)
 for(let n=0;n<4;n++){
 const bone=rig.arms[j].fingers[n].tip
 local(A,bone,0,-.023,.019);local(B,bone,0,-.097,.025)
 seg(A.x,A.y,A.z,B.x,B.y,B.z,.024,alt,.69*glint)
 if(entry>.04){
 local(G,bone,s*.054,-.118-.11*entry,.046)
 seg(B.x,B.y,B.z,G.x,G.y,G.z,.031,c,entry)
 }
 }
 local(A,rig.head,s*.053,.019,.171);glow(A.x,A.y,A.z,.216,c,.46*glint)
 }
 break
 case 2:
 local(P,rig.torso,0,.474,.33)
 spark(P,0x47e5ff,.84,.48+.18*glint)
 sprite(1,P.x,P.y,P.z+.01,1.37,.047,ice,.37+.29*glint,0)
 spark(L,ice,.55,base*.97)
 for(let j=0;j<2;j++){
 local(A,rig.arms[j].foot,0,-.15,.02)
 const h=.21+.29*entry+.027*sin(a*32+j)
 seg(A.x,A.y,A.z,A.x,A.y-h,A.z,.159,c,.73)
 seg(A.x,A.y,A.z,A.x,A.y-h*.67,A.z,.068,ice,.92)
 glow(A.x,A.y,A.z,.43,c,.76)
 }
 break
 case 3:
 for(const pt of [R,L]){
 spark(pt,c,1.31,base)
 trail(pt,14,.19,alt)
 }
 sprite(6,0,-1.49,0,3.73,3.73,c,.23+entry*.35,.3,true)
 for(let j=0;j<15;j++){
 const d=.8+.61*fract(j*4.61),u=fract(j*.47+a*.88)
 let y=-1.45+(.38+.88*entry)*sin(pi*u)
 sprite(14,cos(j*2.4)*d,y,sin(j*2.4)*d,.076,.13+u*.14,j%3?c:alt,base*sin(pi*u),j+u*1.71)
 }
 break
 case 4:
 if(rig.hammer.visible){
 local(A,rig.hammer,0,.39,.13)
 spark(A,0xffc92a,1.67,.47+.53*entry)
 if(!calm){
 const k=sin(a*5.6)
 if(entry>.24||k>.37)bolt(A.x,A.y,A.z,A.x-.32+.19*k,2.43,-.56,.23,c,.53+.4*entry,6,12,0x8f4104,0xffeb68)
 bolt(A.x,A.y,A.z,R.x,R.y,R.z,.136,c,.64,9,7,0x8f4104,0xffeb68)
 }
 trail(A,14,.31,0xffcc38)
 }
 for(const s of [-1,1]){local(A,rig.head,s*.06,.024,.189);spark(A,0xffdf53,.18,.38+.31*entry)}
 break
 case 5:
 if(rig.root.userData.corrupt){
  for(const arm of rig.arms){
   local(A,arm.glyph,0,0,.004)
   glow(A.x,A.y,A.z,.63,0x3a0075,.52)
   for(let j=0;j<(low?5:11);j++){
    const u=fract(j*.618+a*.37),b=j*2.4+a*.6
    const x=A.x+(.08+.24*u)*cos(b),y=A.y+.61*u-.12
    seg(x,y,A.z,x+.027*sin(b),y+.073*u,A.z,.018,j%3?0x7b14e8:0xd49eff,.84*sin(pi*u))
   }
  }
  break
 }
 for(let j=0;j<2;j++){
 const glyph=rig.arms[j].glyph
 local(A,glyph,0,0,.004)
 glow(A.x,A.y,A.z,1.24,0xff5500,.34+.34*entry)
 for(let m=0;m<39;m++){
 const v=fract(m/39+a*.73),ang=m*2.3999+v*1.58
 local(B,glyph,cos(ang)*.452,sin(ang)*.452,.014)
 const x=B.x+(B.x-A.x)*v*.47,y=B.y+(B.y-A.y)*v*.47-.16*v*v
 seg(x,y,B.z,x-.038*sin(ang),y+.043*cos(ang),B.z,.019,m%4?0xff6a00:0xfff2ba,(1-v)*1.17)
 }
 }
 local(A,rig.torso,0,.319,.34);spark(A,0x64ff87,.42,base)
 sprite(5,0,.18,-.68,3.22,3.22,alt,.09+.26*entry,-a*.31)
 break
 case 6:
 local(G,rig.arms[1].stones[4])
 for(let j=0;j<6;j++){
 local(A,rig.arms[1].stones[j],0,0,.017)
 const hue=stones[j],th=a*1.63+tau*j/6
 glow(A.x,A.y,A.z,.152+.084*entry,hue,.47)
 const size=.16+entry*.39
 const x=G.x+cos(th)*size,y=G.y+sin(th)*size
 glow(x,y,G.z-.098,.36,hue,.78)
 sprite(14,x,y,G.z-.089,.076,.134,hue,.94,th)
 if(entry>.07)bolt(A.x,A.y,A.z,x,y,G.z-.12,.059,hue,.87*entry,6,8)
 }
 break
 case 7:
 spark(P,alt,.52,.39)
 for(let j=0;j<18;j++){
 const v=tau*j/18+a*.37,d=1.21+.21*sin(j*7.21+a*1.53)
 sprite(14,d*cos(v),.41+d*sin(v),-.43,.095,.51+.46*entry,j%3?c:alt,base,v-pi/2)
 }
 break
 case 8:
 for(const pt of [R,L]){
 mark(pt,13,alt,.78,.77,a)
 glow(pt.x,pt.y,pt.z,.91,c,.44)
 trail(pt,24,.35,c,-1)
 }
 for(let j=0;j<10;j++){
 const b=a+j*tau/10
 sprite(14,cos(b)*1.35,.33+sin(b)*.93,-.33,.16,.34,c,.43+entry*.35,-b)
 }
 break
 case 9:
 spark(P,0xff5117,1.11,base+.13)
 for(let j=0;j<40;j++){
 const b=j*2.4,u=fract(a*.65+.73*j),d=.81+fract(13.416*j)*.64
 sprite(1,cos(b)*d,-1.36+u*2.39,sin(b)*d,.063,.18,0xff7324,(1-u)*.95,sin(j)*.4)
 }
 for(let pt of [R,L]){mark(pt,12,c,.73,base,a*.72);spark(pt,alt,.72,base)}
 break
 case 10:
 glow(L.x,L.y,L.z-.075,.45,0x078a3e,.42)
 trail(L,20,.44,0x09a64d)
 glow(R.x,R.y,R.z,.62,0x045e29,base*.82)
 if(!calm&&entry>.19){
 bolt(L.x,L.y,L.z,L.x+.32,L.y+.67,L.z-.31,.131,0x089c45,.52*entry,1,8)
 bolt(R.x,R.y,R.z,R.x-.17,R.y-.64,R.z-.31,.164,0x089c45,.56*entry,2,8)
 }
 break
 }
 intensity=prev
 }
 function sorcery(x,y,m,elapsed){
  if(!m.corrupt&&!m.ritual)return
  const opening=m.ritual?1-m.ritual/.65:1
  const count=m.ritual?3:m.souls
  for(let j=0;j<count;j++){
   const a=tau*j/count+time*(calm?.48:2.1),r=m.ritual?1.94-opening:.97
   const cx=x+r*cos(a),cy=y+.29*sin(2*a)+.4*opening,z=r*sin(a)
   sprite(m.ritual?4:18,cx,cy,z,.46,.46,opening<.31?0xff7b00:j%2?0x14002b:0x8219f0,.94,.19*sin(a))
   glow(cx,cy,z,.69,opening<.31?0xff4800:0x4b009e,.44)
  }
  if(m.ritual){
   sprite(5,x,.09,0,3.6,3.6,0x831231,.78,-time,true)
   sprite(4,x,y,-.5,2.5*opening,2.5*opening,0xab263f,.85,time)
  }
 }
 return {feedback:detail.feedback,releaseAtJoints:detail.releaseAtJoints,echo,weather:detail.weather,hostile:detail.hostile,arcaneRay:detail.arcaneRay,doomRay:detail.doomRay,sorcery,moving:detail.moving,travel:detail.travel,cue:detail.cue,stats(){
 const stats=detail.stats()
 stats.finite=stats.finite&&arr.subarray(0,cursor).every(Number.isFinite)
 stats.sprites=cursor/36
 return stats
 },begin,finish,animate,trigger,sustain,impact,contact,enemy,threat,signature,reset(){detail.reset();pulses.length=spells.length=impacts.length=0;geo.setDrawRange(0,0)}}
}
