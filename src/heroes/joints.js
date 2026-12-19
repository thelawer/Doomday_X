import * as T from 'three'

// Interpolate the local bone rotations at both ends of a sleeve. Rotate about
// each hinge rather than blending vertex positions, preserving elbow volume.
export const bendShader=`
 uniform vec4 proximal,distal;
 uniform vec3 boneScale,tip;
 uniform vec2 reach;
 vec3 rotateJoint(vec3 v,vec4 q){
  return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);
 }
 vec4 partial(vec4 q,float amount){
  vec4 ref=vec4(0.,0.,0.,1.);
  // Fade out the correction at a half turn, where the shortest arc reverses.
  float stable=smoothstep(.0,.19,abs(q.w));
  return normalize(mix(ref,q.w<0.?-q:q,amount*stable));
 }
 void deform(inout vec3 v,inout vec3 n){
  // Use the same hinge weights for trim, armour and its underlying sleeve.
  // Keeping different material classes rigid opens cracks at a bent joint.
  vec3 p=v*boneScale;
  float start=smoothstep(-reach.x,reach.x,p.y);
  float end=1.-smoothstep(-reach.y,reach.y,p.y-tip.y);
  float weight=max(start,end);
  vec4 q=partial(end>start?distal:proximal,weight);
  float flex=1.-q.w*q.w;
  // Roll the outside of the elbow or knee around the hinge. Compress the
  // inside fold instead of inflating both sides into a spherical joint.
  vec3 axis=rotateJoint(vec3(0.,-1.,0.),q);
  float side=dot(p.xz,axis.xz)/max(.018,length(p.xz));
  float bend=4.*weight*(1.-weight);
  float volume=1.+bend*(.075*flex+.105*side*(end>start?-1.:1.));
  p.xz*=volume;
  n.xz/=volume;
  vec3 pivot=end>start?tip:vec3(0.);
  v=(pivot+rotateJoint(p-pivot,q))/boneScale;
  n=rotateJoint(n/boneScale,q)*boneScale;
 }
`

// Fit all layers of a limb in its own rest space. Work on baked geometry
// only, keeping weapon mounts, fingertips and bone lengths unchanged.
export function contourLimbs(body,id){
 const armored=[2,6,7,9,10,16,19].includes(id)
 const strength=armored?.56:id===3||id===14?.84:id===22?.95:1
 const visited=new Set()
 function shape(bone,next,profile){
  if(!bone||!next)return
  const span=-next.position.y
  if(span<.1)return
  function warp(mesh){
   const geo=mesh.geometry
   if(!geo?.attributes.surface||visited.has(geo))return
   visited.add(geo)
   const {position:p,normal:n}=geo.attributes
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j),u=-p.getY(j)/span
    if(u<=0||u>=1||Math.hypot(x,z)>.29)continue
    const front=z>=0
    let sx=1,sz=1,dx=0,dz=0
    for(const [at,width,lateral,anterior,posterior] of profile){
     const phase=(u-at)/width
     if(Math.abs(phase)>=1)continue
     const scale=strength*(1-phase*phase)**2
     const slope=strength*4*phase*(1-phase*phase)/(width*span)
     const sagittal=front?anterior:posterior
     sx+=lateral*scale;sz+=sagittal*scale
     dx+=lateral*slope;dz+=sagittal*slope
    }
    const nx=n.getX(j)/sx,nz=n.getZ(j)/sz
    const ny=n.getY(j)-nx*x*dx-nz*z*dz
    const norm=Math.hypot(nx,ny,nz)||1
    p.setXYZ(j,x*sx,p.getY(j),z*sz)
    n.setXYZ(j,nx/norm,ny/norm,nz/norm)
   }
   geo.computeBoundingSphere()
  }
  for(const child of bone.children){
   if(child===next)continue
   if(child.isMesh)warp(child)
   else if(child.isGroup&&!child.position.lengthSq()&&child.quaternion.w===1)
    for(const obj of child.children)if(obj.isMesh)warp(obj)
  }
 }
 for(const {a,el,wrist,leg,knee,foot} of body.arms){
  shape(a,el,[[.245,.245,.126,.074,.092],[.56,.38,.033,.143,.089],[.866,.132,.064,.039,.088]])
  shape(el,wrist,[[.263,.255,.067,.053,.094],[.63,.31,.056,.04,.027],[.89,.109,.04,.022,.047]])
  shape(leg,knee,[[.36,.36,.062,.099,.079],[.726,.26,.084,.093,.031]])
  shape(knee,foot,[[.311,.31,.051,.022,.139],[.61,.27,.042,.012,.102]])
 }
}

export function fitJoints(body,base,id){
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:base.vertexShader,
  defines:{...base.defines,SOFT_JOINTS:1},
  fragmentShader:base.fragmentShader,
  uniforms:{...base.uniforms,proximal:{value:new T.Quaternion()},distal:{value:new T.Quaternion()},
   boneScale:{value:new T.Vector3()},tip:{value:new T.Vector3()},reach:{value:new T.Vector2()}}
 })
 const u=material.uniforms
 function bind(bone,next,upper,lower,shoulder=false){
  if(!bone||!next)return
  function attach(mesh,scale){
   if(!mesh.isMesh||mesh.material!==base)return
   mesh.material=material
   mesh.onBeforeRender=()=>{
    u.proximal.value.copy(bone.quaternion).invert()
    if(shoulder)u.proximal.value.slerp(identity,id===3?.82:.25)
    u.distal.value.copy(next.quaternion)
    u.tip.value.copy(next.position)
    u.boneScale.value.copy(scale)
    u.reach.value.set(upper,lower)
    material.uniformsNeedUpdate=true
   }
  }
  for(const obj of bone.children){
   if(obj===next)continue
   if(obj.isMesh)attach(obj,unit)
   else if(obj.isGroup&&obj.position.lengthSq()===0&&obj.quaternion.w===1){
    for(const mesh of obj.children)attach(mesh,obj.scale)
   }
  }
 }
 for(const {a,el,wrist,leg,knee,foot} of body.arms){
  bind(a,el,.27,.145,true)
  bind(el,wrist,.145,.085)
  bind(leg,knee,.195,.155,true)
  bind(knee,foot,.155,.085)
 }
}
const identity=new T.Quaternion(),unit=new T.Vector3(1,1,1)
