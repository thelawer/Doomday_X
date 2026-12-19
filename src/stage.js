import * as T from 'three'
export function cyclorama(scene){
 const uniforms={t:{value:0},ratio:{value:1},dye:{value:new T.Color()},burst:{value:0},offset:{value:0},lowPerf:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 px;void main(){px=uv;gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`varying vec2 px;uniform float t,ratio,burst,offset,lowPerf;uniform vec3 dye;
 float hash(vec2 a){vec3 p=fract(vec3(a.xyx)*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
 float noise(vec2 p){vec2 q=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(q),hash(q+vec2(1.,0.)),u.x),mix(hash(q+vec2(0.,1.)),hash(q+1.),u.x),u.y);}
 void main(){
 vec2 p=(px-.5)*vec2(ratio,1.);
 float z=p.x-.54*p.y+.018*sin(t*.56)+offset;
 vec3 col=vec3(.004,.006,.014);
 float d=length(p*vec2(1.1,.92)-vec2(0.,.03));
 vec2 flow=p*4.8-vec2(.064,.032)*t;
 float n1=noise(flow),n2=noise(flow*2.6);
 float cloud=.58*n1+.42*n2;
 float rays=.82*noise(vec2(z*20.,t*.05))+.38*(.5+.5*sin(z*120.));
 float fog=pow(max(0.,1.-1.36*d),2.1)*(.32+1.75*cloud*cloud);
 vec3 tint=mix(dye,vec3(.16,.24,.43),.18);
 // Backlight the upper silhouette, keeping a dark break behind bright spells.
 vec2 key=p-vec2(-.059,.13);
 float halo=length(key*vec2(1.,.88));
 float edge=exp(-abs(halo-.258)*12.)*(.45+.55*cloud);
 col+=tint*(.15*fog+.09*rays*fog+.09*burst*fog+.14*edge);
 col+=vec3(.03,.057,.095)*smoothstep(.13,.29,halo)*exp(-3.7*d);
 col+=mix(vec3(.14,.18,.25),tint,.62)*exp(-6.4*halo)*(.4+cloud);
 col+=vec3(.042,.056,.105)*pow(max(0.,.84-abs(z+.16)),3.8)*rays;
 float shaft=exp(-abs(z-.09)*9.5)*(.08+.12*burst)*rays*smoothstep(-.4,.35,p.y);
 col+=mix(tint,vec3(1.,.94,.82),.28)*shaft;
 float mist=cloud*(.45+.55*sin(flow.x*3.+flow.y*2.));
 col+=mix(tint,vec3(.16,.22,.34),.41)*mist*.21*smoothstep(.04,.32,d);
 col+=mix(tint,vec3(.95,.68,.39),.4)*.09*rays*exp(-30.*abs(z+.26))*smoothstep(-.17,.44,p.y);
 vec2 ground=vec2(p.x*3.2,p.y*96.);
 float ridges=noise(ground)+.25*sin(ground.y*.7);
 vec2 fp=vec2(p.x*.82,(p.y+.375)*3.4);
 float fr=length(fp);
 float ring1=exp(-abs(fr-.26)*106.)*.51+exp(-abs(fr-.247)*188.)*.19;
 ring1+=.16*exp(-abs(fr-.276)*96.)*smoothstep(.74,.82,cos(atan(fp.y,fp.x+.0001)*56.+t*.23));
 vec3 floorCol=vec3(.005,.009,.018)+tint*(.018+.13*exp(-abs(p.x)*5.2)*ridges*ridges+ring1*(.45+.55*burst));
 floorCol*=.25+.75*smoothstep(.02,.15,fr);
 floorCol+=tint*exp(-abs(p.x)*12.)*ridges*.13;
 floorCol*=1.-.83*exp(-dot(fp*vec2(4.,15.),fp*vec2(4.,15.)));
 col=mix(floorCol,col,smoothstep(-.385,-.295,p.y));
 for(int j=0;j<2;j++){
 if(lowPerf>.5&&j==1)break;
 vec2 q=p*(j==0?15.:28.)-t*vec2(.19,.35)*float(1+j);
 float seed=hash(floor(q));vec2 v=fract(q)-.5+.21*sin(seed*vec2(55.,77.));
 float star=1.-smoothstep(.004,.038,length(vec2(v.x-.49*v.y,v.y*.67)));
 col+=mix(tint,vec3(.98,.82,.42),step(.94,seed))*(.55+.42*sin(t*2.1+137.*seed))*star*step(.83,seed);}
 col*=.46-.33*smoothstep(.27,.73,length(px-.5));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=.018*(hash(gl_FragCoord.xy)-.5);
 }`})
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 plane.renderOrder=-10000;plane.frustumCulled=false;scene.add(plane)
 return (t,aspect,tint,impulse,yaw,low=0)=>{
  uniforms.t.value=t;uniforms.ratio.value=aspect;uniforms.dye.value.set(tint)
  uniforms.burst.value=impulse;uniforms.offset.value=.052*Math.sin(yaw);uniforms.lowPerf.value=low?1:0
 }
}
const gestures=[
 [.43,.27,-.31,-.3],[-.47,.31,.55,-.52],[.23,-.41,-.11,.18],
 [-.79,-.37,-.43,.48],[-.88,.31,.47,-.22],[.32,-.58,.35,.36],
 [.31,-.49,-.07,-.08],[-.42,-.74,.76,.59],[.65,-.53,-.35,.52],
 [-.61,-.65,.42,.46],[.47,-.69,.31,.42],[-.66,.37,.49,-.27],
 [-.61,.49,-.26,.55],[-.58,.51,.25,.54],[-.6,-.66,.41,.38],
 [.76,-.84,-.42,.36],[-.5,.18,.38,-.33],[.43,-.53,-.6,-.81],[-.27,.33,.42,-.35],[.34,-.56,-.22,.24],[-.68,.28,.44,-.31],[.61,-.49,.23,-.44],[.78,.54,-.52,.33],[-.37,.18,.45,-.24]]
const footQ=new T.Quaternion(),yawQ=footQ.clone(),ankle=new T.Vector3(),vertical=new T.Vector3(0,1,0)
function ankleY({leg,knee,foot}){
 ankle.copy(foot.position).applyQuaternion(knee.quaternion).add(knee.position).applyQuaternion(leg.quaternion)
 return ankle.y+leg.position.y
}
const hovering=new Set([2,5,7,8,10,13,15,16,19,20])
export function stance(b,k,t,mix,accent,calm){
 const {arms,head,torso}=b.model||b
 const scale=calm?0:mix
 const q=t*(1.62+.27*Math.cos(k))+k
 const gesture=scale*Math.max(0,Math.sin(.81*q))**4
 const y=Math.sin(q)*scale,load=Math.sin(q-.78)*scale,weight=scale*accent
 const heavy=k===3||k===9||k===14,fast=k===1||k===15||k===17
 const dip=heavy?.24:fast?.16:.087,g=gestures[k]
 // Shift weight onto the rear foot; keep the eyes tracking the viewer.
 const lead=[1,-1,1,-1,1,-1,-1,1,-1,1,1,-1,1,-1,-1,1,1,-1,-1,1,1,-1,1,-1][k]
 const open=(heavy?.16:fast?.26:hovering.has(k)?.12:.21)*mix*lead
 torso.rotation.y+=open
 head.rotation.y-=open*.82
 torso.rotation.x+=mix*(fast?.095:heavy?.044:-.056)
 head.rotation.x+=mix*(fast?-.05:.037)
 const yaw=load*.087+(gesture-.4*weight)*((k%2?1:-1)*.26)
 torso.rotation.y+=yaw;head.rotation.y-=yaw*.66
 head.rotation.x+=.074*y+.12*weight-.071*gesture
 torso.rotation.z+=load*.051-.076*weight
 torso.rotation.x+=dip*(.52*y+weight-.68*gesture)
 if(hovering.has(k))b.root.position.y+=.057*load
 for(const [j,{a,el,s,leg,knee,foot}] of arms.entries()){
  const forward=s===lead
  a.rotation.z+=s*mix*(heavy?.17:fast?.095:.063)
  a.rotation.x+=open*s*.58
  el.rotation.x-=(forward?.095:.19)*mix
  leg.rotation.x+=(forward?-.13:.11)*mix
  knee.rotation.x+=mix*(forward?.13:.034)
  a.rotation.x+=g[j]*.68*gesture+.055*s*y
  a.rotation.z+=s*g[j+2]*.44*(gesture+.37*weight)
  el.rotation.x-=.32*gesture+.065*load
  if(hovering.has(k)){
   leg.rotation.x+=s*.085*load-.12*gesture
   knee.rotation.x+=.16*gesture;foot.rotation.x+=.075*y
  }else{
   leg.rotation.z+=s*mix*(heavy?.11:k===17?.10:.02)
   leg.rotation.x-=(.62*dip*weight+.055*y)*(s>0?1:.41)
   knee.rotation.x+=.86*dip*weight+.065*y
  }
 }
 plantFeet(b,k,mix)
}
export function plantFeet(b,k,mix){
 const {arms}=b.model||b
 if(hovering.has(k)||mix<=0)return
 const target=Math.max(...arms.map(ankleY))
 for(const L of arms){
  const {leg,knee,foot,s}=L
  const initial=knee.rotation.x,hip=leg.rotation.x
  // Solve locally. A binary search can jump to the other side of a straight
  // knee when the feet swap support. Damping keeps the correction continuous.
  for(let n=0;n<5;n++){
   const height=ankleY(L),error=target-height
   const angle=knee.rotation.x
   knee.rotation.x=angle+.001
   leg.rotation.x-=.0005
   const slope=(ankleY(L)-height)*1000
   const step=Math.max(-.12,Math.min(.12,error/Math.max(.085,slope)))
   knee.rotation.x=angle+step
   leg.rotation.x=hip-.5*(knee.rotation.x-initial)
  }
  knee.rotation.x=initial+(knee.rotation.x-initial)*mix
  leg.rotation.x=hip-.5*(knee.rotation.x-initial)
  footQ.copy(leg.quaternion).multiply(knee.quaternion).invert()
  foot.quaternion.slerp(footQ.multiply(yawQ.setFromAxisAngle(vertical,.24*s)),mix)
 }
 b.root.position.y+=mix*(-1.447-(target-(k<=10?.151:.14))*b.root.scale.y-b.root.position.y)
}
