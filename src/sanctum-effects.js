const TAU=Math.PI*2
const EFFECT_CSS=`
#doomAtmosphere{position:fixed;inset:0;z-index:6;width:100%;height:100%;pointer-events:none;contain:strict}body[data-mode=play] #doomAtmosphere{display:none!important}#menu button:active,#commandHub button:active{translate:0 1px}#list button{transition:background .18s,border-color .18s,color .18s}#list button.picked{border-color:#8ecb92;background:#102c19}#cards>div{transition:border-color .18s,background .18s}#cards>div.playing{border-color:#7caf7b}
@media(prefers-reduced-motion:reduce){#menu button:active,#commandHub button:active{translate:none}}
`
export function createSanctumEffects(settings){
 const style=document.createElement('style');style.textContent=EFFECT_CSS;document.head.append(style)
 const canvas=document.createElement('canvas');canvas.id='doomAtmosphere';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;document.body.append(canvas)
 // Keep UI rasterization independent of the WebGL shader compilation queue.
 const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true})
 const seals=new Map()
 let mode='menu',frame=0,last=0,start=0,clock=0,width=0,height=0,draws=0,scale=1,hoverAt=0,surface=null,anchor=null,renderTime=0
 let bursts=[]
 const allowed=()=>ctx&&settings.ambience&&!document.hidden&&mode!=='play'&&(surface||['menu','gallery','over'].includes(mode))
 const coarse=()=>matchMedia('(pointer:coarse)').matches||innerWidth<600
 function resize(){
  width=innerWidth;height=innerHeight
  anchor=surface?.querySelector('.hubSanctum')?.getBoundingClientRect()||null
  const budget=settings.quality==='low'?360000:620000
  scale=Math.min(devicePixelRatio||1,coarse()?1:1.25,Math.sqrt(budget/(width*height)))
  canvas.width=Math.max(1,Math.floor(width*scale));canvas.height=Math.max(1,Math.floor(height*scale))
  ctx?.setTransform(scale,0,0,scale,0,0)
 }
 function rune(x,y,size,index,angle,alpha){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size)
  ctx.beginPath();ctx.moveTo(-.38,.48);ctx.lineTo(0,-.5);ctx.lineTo(.38,.48)
  if(index%3===0){ctx.moveTo(-.34,.18);ctx.lineTo(.34,-.18);ctx.moveTo(-.28,-.24);ctx.lineTo(.28,.24)}
  else if(index%3===1){ctx.moveTo(-.38,-.15);ctx.lineTo(.38,-.15);ctx.moveTo(0,-.5);ctx.lineTo(0,.52)}
  else{ctx.moveTo(-.36,.18);ctx.lineTo(.36,-.24);ctx.moveTo(-.36,-.24);ctx.lineTo(.36,.18)}
  ctx.strokeStyle=`rgba(0,0,0,${alpha*.85})`;ctx.lineWidth=.24;ctx.stroke()
  ctx.strokeStyle=`rgba(30,190,77,${alpha})`;ctx.lineWidth=.055;ctx.stroke();ctx.restore()
 }
 function circle(x,y,r,angle,alpha,segments=24){
  if(!seals.has(segments)){
   const path=new Path2D();path.arc(0,0,1,0,TAU);path.moveTo(.86,0);path.arc(0,0,.86,0,TAU)
   for(let i=0;i<segments;i++){
    const a=i*TAU/segments,inner=i%3?.89:.84,outer=i%3?.99:1.045
    path.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);path.lineTo(Math.cos(a)*outer,Math.sin(a)*outer)
    if(i%2)continue
    const turn=a+Math.PI/2,c=Math.cos(turn)*.075,s=Math.sin(turn)*.075,ox=Math.cos(a)*.935,oy=Math.sin(a)*.935
    const point=(px,py,move=false)=>{const x=ox+px*c-py*s,y=oy+px*s+py*c;if(move)path.moveTo(x,y);else path.lineTo(x,y)}
    point(-.38,.48,true);point(0,-.5);point(.38,.48)
    if(i%3===0){point(-.34,.18,true);point(.34,-.18);point(-.28,-.24,true);point(.28,.24)}
    else if(i%3===1){point(-.38,-.15,true);point(.38,-.15);point(0,-.5,true);point(0,.52)}
    else{point(-.36,.18,true);point(.36,-.24);point(-.36,-.24,true);point(.36,.18)}
   }
   seals.set(segments,path)
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r,r)
  ctx.strokeStyle=`rgba(0,0,0,${alpha*.95})`;ctx.lineWidth=5/r;ctx.stroke(seals.get(segments))
  ctx.strokeStyle=`rgba(13,166,57,${alpha})`;ctx.lineWidth=1/r;ctx.stroke(seals.get(segments))
  ctx.restore()
 }
 function render(now){
  const began=performance.now()
  ctx.clearRect(0,0,width,height)
  if(!allowed())return
  const mobile=coarse(),motion=settings.reduced?0:Math.max(0,now-start)*.001
  clock=motion;draws++
  const radius=anchor?Math.min(anchor.width*.46,anchor.height*.3):Math.min(width*.28,height*.36)
  const x=anchor?anchor.x+anchor.width*.5:mobile?width*.5:width*.76,y=anchor?anchor.y+anchor.height*.4:mobile?height*.28:height*.44
  const opacity=anchor?.26:mode==='gallery'?.065:mobile?.32:.48
  circle(x,y,radius,motion*.035,opacity,mobile?18:30)
  circle(x,y,radius*.72,-motion*.052,opacity*.82,mobile?12:18)
  ctx.beginPath()
  for(let i=0;i<6;i++){
   const a=TAU*i/6+motion*.014,b=a+TAU*2/6
   ctx.moveTo(x+Math.cos(a)*radius*.68,y+Math.sin(a)*radius*.68)
   ctx.lineTo(x+Math.cos(b)*radius*.68,y+Math.sin(b)*radius*.68)
  }
  ctx.strokeStyle=`rgba(0,100,34,${opacity*.65})`;ctx.lineWidth=1;ctx.stroke()
  if(!settings.reduced)for(let i=0;i<(mobile?4:6);i++){
   const phase=(motion*.06+i*.618)%1,a=i*2.4+motion*.03
   const r=radius*(.65+.65*phase),h=radius*(1-phase)*.75
   const pointX=x+Math.cos(a)*r,pointY=y+Math.sin(a)*r-h
   const mist=ctx.createRadialGradient(pointX,pointY,0,pointX,pointY,18+phase*32)
   mist.addColorStop(0,`rgba(0,17,5,${Math.sin(phase*Math.PI)*.22})`);mist.addColorStop(1,'rgba(0,0,0,0)')
   ctx.fillStyle=mist;ctx.fillRect(pointX-52,pointY-52,104,104)
   rune(pointX,pointY,5+phase*5,i,a,Math.sin(phase*Math.PI)*.32)
  }
  bursts=bursts.filter(b=>now-b.at<b.life)
  for(const b of bursts){
   const f=Math.max(0,(now-b.at)/b.life),alpha=Math.sin(Math.PI*f)**.7*b.alpha,r=b.radius*(.45+.7*(1-(1-f)**3))
   circle(b.x,b.y,r,b.spin*f,alpha,b.large?24:12)
   if(b.large)circle(b.x,b.y,r*.7,-b.spin*f,alpha*.6,12)
  }
  renderTime+=performance.now()-began
 }
 function loop(now){
  frame=0
  if(!allowed())return
  const interval=1000/(settings.quality==='low'?15:coarse()?20:30)
  if(now-last>=interval){last=now;render(now)}
  if(!settings.reduced)frame=requestAnimationFrame(loop)
 }
 function refresh(){
  if(frame){cancelAnimationFrame(frame);frame=0}
  canvas.hidden=!allowed()
  if(!allowed()){bursts=[];canvas.width=canvas.height=1;return}
  resize();start=performance.now();last=0;render(start)
  if(!settings.reduced)frame=requestAnimationFrame(loop)
 }
 function pulse(target,large=false){
  if(!allowed()||settings.reduced||!target)return
  const rect=target.getBoundingClientRect()
  if(rect.width<1||rect.height<1)return
  bursts.push({x:rect.x+rect.width*.5,y:rect.y+rect.height*.5,radius:large?Math.min(rect.width,rect.height)*.43:Math.max(23,Math.min(48,rect.width*.3)),at:performance.now(),life:large?950:520,alpha:large?.58:.5,spin:large?1.1:-.8,large})
  if(bursts.length>5)bursts.shift()
 }
 document.addEventListener('pointerover',event=>{
  const button=event.target.closest('button,[role=button],input,select')
  if(!button||button.contains(event.relatedTarget)||performance.now()-hoverAt<110)return
  hoverAt=performance.now();pulse(button)
 })
 document.addEventListener('focusin',event=>pulse(event.target.closest('button,[role=button],input,select')))
 document.addEventListener('pointerdown',event=>pulse(event.target.closest('button,[role=button],input,select')))
 window.addEventListener('resize',()=>{if(allowed()){resize();render(performance.now())}})
 document.addEventListener('visibilitychange',refresh)
 return {setMode(next){mode=next;refresh()},setSurface(node){surface=node;(node||document.body).append(canvas);refresh()},configure:refresh,select(target){pulse(target,true)},stats:()=>({running:!!frame,draws,bursts:bursts.length,canvasPixels:canvas.width*canvas.height,clock,mode,averageRenderMs:draws?renderTime/draws:0}),dispose(){if(frame)cancelAnimationFrame(frame);canvas.remove();style.remove()}}
}
