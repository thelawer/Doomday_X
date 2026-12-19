import {g,bake,cube,oval,cord,patch,light,skin,fabric,leather,metal} from '../tailor.js'

// Keep the original vertex data intact across repeated transformations.
export function darkhold(model){
 const {head,torso,root}=model,changes=[]
 root.traverse(node=>{
  const attr=node.geometry?.attributes.surface
  if(!attr)return
  const original=attr.array,shadow=original.slice()
  const digit=node.parent.name==='tip'||node.parent.name==='middle'
  for(let i=0;i<shadow.length;i+=4){
   const r=original[i],green=original[i+1],blue=original[i+2],m=original[i+3]
   if(m===skin&&node.parent===head&&node.geometry.attributes.position.getZ(i/4)>.08){
    const pos=node.geometry.attributes.position
    const dx=(Math.abs(pos.getX(i/4))-.064)/.043,dy=(pos.getY(i/4)+.005)/.019
    const shade=1-.68*Math.exp(-dx*dx-dy*dy)
    shadow.set([r*.71*shade,green*1.21*shade,blue*1.95*shade],i)
   }else if(m===skin&&digit)shadow.set([.012,.003,.019],i)
   else if(m===skin)shadow.set([r*.71,green*1.21,blue*1.95],i)
   else if(m===light)shadow.set([.35,.006,.98],i)
   else if(m===metal&&r>green*1.3)shadow.set([r*.084,green*.024,r*.21],i)
   else if(m!==metal&&r>green*2&&r>blue*1.15)shadow.set([.001+r*.014,.0004,.003+r*.034],i)
   else if(blue>green&&blue>r)shadow.set([.001+blue*.038,.0005+blue*.006,.004+blue*.091],i)
  }
  changes.push(on=>{attr.array=on?shadow:original;attr.needsUpdate=true})
 })
 const collar=g(torso),eye=g(head),sash=g(torso,0,-.05,.01)
 const book=g(torso,0,.45,.69),pages=[],leaf=g(book)
 book.name='Darkhold'
 cube(leaf,0xb196e5,.16,0,0,.315,.409,.004,fabric)
 for(let j=0;j<6;j++)cube(leaf,0x371471,.158,.14-.054*j,.005,.22,.009,.006,light)
 book.visible=false
 const brass=0xbe8645
 for(const sign of [-1,1]){
  const page=g(book)
  pages.push(page)
  cube(page,0x0b0214,sign*.18,0,0,.36,.45,.046,leather)
  cube(page,0x59367c,sign*.18,0,-.027,.32,.41,.024,fabric)
  for(let j=0;j<5;j++){
   const y=.14-j*.067
   cord(page,0xaa48ff,[[sign*.05,y,-.05],[sign*.12,y+.026,-.05],[sign*.19,y-.01,-.05],[sign*.3,y+.01,-.05]],.009,light)
  }
  for(const y of [-.2,.2])cube(page,brass,.178*sign,y,.028,.346,.022,.019,metal)
  for(const x of [.023,.334])cube(page,brass,x*sign,0,.028,.016,.41,.019,metal)
  for(let j=0;j<8;j++){
   const b=j*Math.PI/4
   cord(page,0x9d2bff,[[sign*.18+.115*Math.cos(b),.115*Math.sin(b),.032],
    [sign*.18+.115*Math.cos(b+2.36),.115*Math.sin(b+2.36),.032]],.005,light)
  }
  oval(page,0xd591ff,sign*.18,0,.046,.029,.049,.014,light)
  const points=[[.12,.55],[.29,.74],[.47,1.19],[.25,1.01],[.16,.83]].map(([x,y])=>[sign*x,y])
  patch(collar,0x16062b,points,-.115,.032,fabric)
  cord(collar,brass,points.map(([x,y])=>[x,y,-.077]),.012)
  cord(collar,0x36085d,[[0,-.03,.299],[sign*.2,-.054,.232],[sign*.29,-.02,.12]],.046,leather)
  const tail=g(sash,sign*.21,0,.24)
  patch(tail,sign>0?0x290855:0x120426,[[0,0],[sign*.09,-.04],[sign*.21,-.61],[sign*.13,-.88],[sign*.05,-.52]],0,.018,fabric)
  cord(tail,brass,[[0,0,.018],[sign*.05,-.52,.018],[sign*.13,-.88,.018]],.006)
  cord(eye,0x431825,[[sign*.032,0,0],[sign*.016,.012,.004],[0,.014,.006]],.0026,leather)
  cord(eye,0x571e25,[[sign*.032,0,0],[sign*.016,-.009,.004],[0,-.011,.006]],.0018,leather)
 }
 eye.position.set(0,.072,.166)
 oval(eye,0x472729,0,0,0,.031,.012,.008,leather)
 oval(eye,0xffb969,0,.001,.007,.010,.010,.003,light)
 oval(eye,0x0b0412,0,.001,.01,.004,.009,.002,leather)
 oval(eye,0xe5ceff,-.004,.005,.012,.0018,.0018,.001,light)
 for(const piece of [collar,sash,eye,book])bake(piece)
 let active
 model.setForm=on=>{
  if(on===active)return
  active=root.userData.corrupt=torso.userData.corrupt=on
  model.castLight.shadowForm.value=on?1:0
  collar.visible=sash.visible=eye.visible=on
  changes.forEach(apply=>apply(on))
 }
 model.ritual=(remaining,t,reduced=false)=>{
  book.visible=remaining>0
  if(remaining>0){
   const elapsed=.65-remaining
   const turn=Math.min(1,elapsed*12,remaining*12)
   const weight=turn*turn*(3-2*turn)
   const read=Math.min(1,Math.max(0,elapsed*8),remaining*8)
   root.rotation.y+=.12*weight
   torso.rotation.x*=1-weight
   torso.rotation.y*=1-weight
   head.rotation.x+=(.49*read-head.rotation.x)*weight
   head.rotation.y*=1-weight
   for(const {a,el,s} of model.arms){
    a.rotation.x+=(-.93-a.rotation.x)*weight
    a.rotation.z+=(s*(.19+.51*(1-read))-a.rotation.z)*weight
    a.rotation.y*=1-weight
    el.rotation.x+=(-1.03-el.rotation.x)*weight
   }
   book.position.set(0,.47+(reduced?0:.026*Math.sin(t*4)),.72)
   book.scale.setScalar(1.38*read)
   book.rotation.x=.83
   const fold=.18+1.19*(1-read)
   pages.forEach((page,j)=>{page.rotation.y=(j?1:-1)*fold})
   leaf.rotation.y=fold+(Math.PI-2*fold)*(reduced?.18:(elapsed*2.7)%1)
  }
  eye.visible=active||remaining>0&&remaining<.17
  eye.scale.y=active?1:Math.min(1,Math.max(.01,(.17-remaining)/.17))
 }
 model.setForm(false)
 return model
}
