import {stormPulse} from '../beats.js'
// Straight cuts in a local tangent/radial basis. Each pair of points is a stroke.
const glyphs=[
 [[0,-1,0,1],[0,1,-.69,.26],[0,1,.69,.26]], // Tiwaz
 [[0,-1,0,1],[0,.02,-.7,.8],[0,.02,.7,.8]], // Algiz
 [[-.48,-1,-.48,1],[-.48,1,.64,.43],[.64,.43,-.48,-.08],[-.48,-.08,.62,-1]], // Raidho
 [[-.52,-1,-.52,1],[-.52,.2,.6,1],[-.52,-.4,.6,.39]], // Fehu
 [[-.56,-1,-.56,1],[.56,-1,.56,1],[-.56,.62,.56,-.55]], // Hagalaz
 [[0,-1,0,1],[0,.66,.68,.06],[.68,.06,0,-.53]], // Thurisaz
 [[.48,1,-.59,.04],[-.59,.04,.59,.04],[.59,.04,-.48,-1]], // Sowilo
 [[-.6,-1,.6,1],[.6,-1,-.6,1]] // Gebo
]
const {sin,cos,PI,min,max}=Math
export function thunderRunes({add,pol,path,line,glint}){
 function carve(origin,a,size,index,alpha,low){
  if(alpha<.025)return
  const x=cos(a)*size,y=sin(a)*size
  const point=(u,v)=>add(origin,u*y+v*x,-u*x+v*y,.024)
  for(const [u,v,b,d] of glyphs[index%glyphs.length]){
   const start=point(u,v),end=point(b,d)
   if(!low)line(start,end,.28*size,0x411304,alpha*.96)
   path(1,t=>t?end:start,.195*size+.006,0xffbd0a,alpha,0,16)
   line(start,end,.079*size+.004,0xffeb79,alpha)
  }
 }
 return function inscribe(center,r,f,slot,low,quiet,ground,strike,hammer,head){
  const ult=slot===3,count=slot===0?8:ult?16:12
  const charge=min(1,f*4),flash=quiet?0:ult?stormPulse(f):max(0,1-Math.abs(f-.4)*7)
  const spin=quiet?0:(slot===2?-1:1)*(.48*f+.31*charge+.075*flash)
  const size=r*(slot===0?.193:ult?.128:.143)
  const opacity=min(1,charge*2,(1-f)*5)
  const circle=(radius,width,alpha)=>path(low?32:64,u=>pol(center,radius,2*PI*u),width,0xffb921,alpha,0,16)
  for(const edge of [-1,1])circle(r+edge*size*1.36,.018+.015*flash,opacity)
  for(let j=0;j<count;j++){
   const a=PI/2+2*PI*j/count+spin
   const lit=quiet?1:min(1,max(0,(charge-j/count)*5+.38))
   carve(pol(center,r,a),a,size,j,opacity*lit,low)
   if(!low&&j%4===0)glint(pol(center,r+size*1.36,a),.28,0xffca25,flash,a)
  }
  if(quiet)return
  // Counter-rotating outer script. Keep the larger inner letters legible.
  const outer=r+size*2.36,n=ult?(low?16:24):low?10:16
  circle(outer+size*.86,.021,opacity*.87)
  for(let j=0;j<n;j++){
   const a=2*PI*j/n-spin*1.67
   const light=.56+.38*flash+.25*sin(a*3+f*12)
   carve(pol(center,outer,a),a,size*.68,j+3,opacity*light,true)
  }
  if(!ground)return
  if(hammer&&slot!==0){
   for(let j=0;j<6;j++){
    const a=j*PI/3+f*3.2
    const rune=pol(hammer,.52+.064*flash,a)
    const clearance=min(1,max(0,(Math.hypot(rune[0]-head[0],rune[1]-head[1])-.31)*6))
    carve(rune,a,.105,j+1,opacity*clearance,true)
   }
  }
  if(!ult)return
  // Upright sigils travel down the outer flank of the bolt.
  for(let j=0;j<(low?5:8);j++){
   const t=(f*1.86+j/(low?5:8))%1
   const q=add(strike,-.69-.13*sin(t*8+f*4),3.53*(1-t),-.21)
   carve(q,PI/2,.137,j,opacity*sin(PI*t)*(.81+.52*flash),low)
  }
  // The floor seal expands independently on each impact.
  const t=f<.315?-1:f<.57?(f-.315)/.255:f<.76?(f-.57)/.19:(f-.76)/.24
  if(t<0||t>1)return
  const radius=.49+1.32*(1-(1-t)**3),strength=sin(PI*t)
  const base=add(ground,0,.015,.03)
  for(const edge of [-1,1])path(low?28:48,u=>pol(base,radius+edge*.19,2*PI*u,.09,.76),.052,0xffbc15,strength,0,16)
  for(let j=0;j<(low?8:14);j++){
   const a=2*PI*j/(low?8:14)+spin
   const origin=pol(base,radius,a,.14,.9)
   carve(add(origin,0,.12+.13*t,0),PI/2,.112,j,strength*(sin(a)>0?.54:1),true)
  }
 }
}
