import {kineticDeck} from './effects/gambit.js'
import {runnerFeedback} from './effects/runner-feedback.js'
import {clawSequence,stormPulse} from './beats.js'
import {castDetails} from './effects/cast-details.js'
import {techniqueArt} from './effects/technique-art.js'
import {releaseEffects,strokeHistory,castProfile} from './effects/release.js'
// World-space ribbons, solid facets and glints. A single premultiplied pass
// keeps black ink, coloured glass and additive cores in submission order.
import * as T from 'three'
import {powerSignatures} from './effects/power-signatures.js'
import {rosterSignatures} from './effects/roster-signatures.js'
import {ultimateTrails} from './effects/ultimate-trails.js'
import {thunderRunes} from './effects/thunder-runes.js'
import {midnightImpact} from './effects/midnight-impact.js'
const {sin,cos,abs,max,min,sqrt,PI:P}=Math,D=2*P,cl=v=>min(1,max(0,v)),mix=(a,b,t)=>a+(b-a)*t
const frac=x=>x-Math.floor(x),pulse=q=>sin(P*cl(q)),ease=x=>1-(1-cl(x))**3
const sides=[-1,1],white=0xf3ffff,blue=0x56ceff,gold=0xffbd37,red=0xff3048,fire=0xff5515,night=0x0c0921,green=0x00c33e,doomInk=0x000000,doomRune=0x009e2c
const storm=[0xffbf0b,0xffdc34,0xffea75,0xffac09]
const _pool=Array.from({length:4096},()=>[0,0,0])
let _vp=0
const vec=(x=0,y=0,z=0)=>{const r=_pool[_vp];_vp=(_vp+1)&4095;r[0]=x;r[1]=y;r[2]=z;return r}
const add=(p,x=0,y=0,z=0)=>vec(p[0]+x,p[1]+y,p[2]+z)
const mid=(p,q,t)=>vec(mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t))
const pol=(p,r,a,h=1,depth=0)=>vec(p[0]+r*cos(a),p[1]+r*sin(a)*h,p[2]+r*sin(a)*depth)
const tmp=new T.Vector3()
function joint(o,x=0,y=0,z=0){
 tmp.set(x,y,z).applyMatrix4(o.matrixWorld)
 return vec(tmp.x,tmp.y,tmp.z)
}
// The spell and inscription passes share the same spectrum and moving grain.
const emeraldGLSL=`
 float ashHash(vec2 v){
  vec3 q=fract(v.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float ashNoise(vec2 v){
  vec2 p=floor(v),f=fract(v);
  f=f*f*(3.-2.*f);
  return mix(mix(ashHash(p),ashHash(p+vec2(1,0)),f.x),
   mix(ashHash(p+vec2(0,1)),ashHash(p+vec2(1,1)),f.x),f.y);
 }
 vec3 emeraldLight(float fire,float turbulence){
  return vec3(0.,.003,.001)*turbulence+
             vec3(.002,.084,.032)*fire+vec3(.04,1.12,.27)*fire*fire+
             vec3(.87,1.22,.54)*smoothstep(.76,1.12,fire);
 }
 vec3 runeLight(vec2 p,float core){
  vec2 flow=p+vec2(time*.44,-time*.72);
  float vein=ashNoise(flow);
  float grain=ashNoise(flow*3.7+vein*2.);
  float heat=smoothstep(.29,.83,.69*vein+.31*grain);
  float fire=core*(.69+.21*heat+.09*grain);
  return vec3(.008,.98,.28)*fire*fire+vec3(0.,.08,.04)*fire;
 }
`

// The far hemisphere keeps the engraving behind the actor in camera space.
// The depth buffer masks it at the cape, even when changing lanes.
export function emeraldWard(map,clock){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  side:T.BackSide,uniforms:{mask:{value:map},time:clock},
  vertexShader:`varying vec3 axis,ray;
   void main(){
    vec4 mv=modelViewMatrix*vec4(position,1.);
    axis=normalMatrix*normal;ray=-mv.xyz;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`uniform float time;uniform sampler2D mask;varying vec3 axis,ray;
   ${emeraldGLSL}
   void main(){
    vec3 n=normalize(axis),view=normalize(ray);
    vec3 right=normalize(cross(vec3(0.,1.,0.),view));
    vec2 p=vec2(dot(n,right),dot(n,cross(view,right)));
    float r=length(p);
    float a=-time*.91;
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    float stroke=texture2D(mask,.5+q*.487).a;
    // The palm engraving continues across the shield, on the same projected UVs.
    if(r<.725){
     float line=smoothstep(.035,.32,stroke);
     vec3 etching=runeLight(q*10.7,line);
     gl_FragColor=vec4(etching, .055+.55*line);
     return;
    }
    float cloud=ashNoise(q*7.3+time*.27);
    float grain=ashNoise(q*21.+vec2(cloud*3.,-time*.69));
    float edge=r+(cloud-.5)*.061+(grain-.5)*.025;
    float shell=smoothstep(.66,.82,edge);
    float filaments=1.-smoothstep(.002,.027,abs(edge-.961));
    float inner=1.-smoothstep(.002,.017,abs(r-.742));
    float rune=smoothstep(.04,.42,stroke);
    float flux=smoothstep(.24,.81,.67*cloud+.33*grain);
    float heat=(.16+.69*flux)*filaments+.45*inner+(.76+.17*flux)*rune;
    vec3 ink=vec3(0.,.012,.005)*flux;
    vec3 light=vec3(.008,1.05,.32)*min(heat*heat,1.);
    float opacity=clamp(shell*(.73+.24*grain)+inner*.61+rune*.9,0.,.98);
    gl_FragColor=vec4(ink+light,opacity);
   }`
 })
}

// A horizontal engraved band and a vertical, open flame rim share one clock.
export function doomCircle(map,clock){
 const root=new T.Group()
 const uniforms={mask:{value:map},time:clock,charge:{value:0}}
 const vertexShader=`varying vec2 st;
  void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
 function layer(geometry,fragment){
  const material=new T.ShaderMaterial({
   uniforms,vertexShader,transparent:true,depthWrite:false,side:T.DoubleSide,
   fragmentShader:`uniform float time,charge;uniform sampler2D mask;varying vec2 st;
    ${emeraldGLSL}
    ${fragment}`
  })
  const surface=new T.Mesh(geometry,material)
  root.add(surface)
  return surface
 }
 const seal=layer(new T.PlaneGeometry(2.6,2.6),`
  void main(){
   vec2 p=(st-.5)*2.6;
   float r=length(p);
   if(r>1.28||r<.32)discard;
   float angle=-time*.46;
   vec2 q=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
   float glyph=texture2D(mask,.5+q*.5).a;
   float grain=ashNoise(p*8.+time*.66);
   float rim=abs(r-.97+.035*(grain-.5));
   float hot=exp(-rim*31.);
   float glow=exp(-rim*10.);
   float ink=smoothstep(.36,.73,r)*(1.-smoothstep(.98,1.23,r));
   float inner=1.-smoothstep(.006,.019,abs(r-.56));
   float line=smoothstep(.055,.59,glyph);
   vec3 color=vec3(.001,.021,.009)*ink+vec3(.005,.41,.105)*glow
    +vec3(.015,1.05,.33)*(hot+line*(.94+.27*charge)+.55*inner);
   gl_FragColor=vec4(color,clamp(.94*ink+glow+line+inner,0.,1.));
  }`)
 seal.rotation.x=-Math.PI/2
 const flames=layer(new T.CylinderGeometry(1.08,.97,.55,72,1,true),`
  void main(){
   float front=smoothstep(.12,.9,cos(st.x*6.2831853));
   float h=st.y*(1.+1.7*front),a=st.x*6.2831853+.37*time+.24*h;
   vec2 p=vec2(cos(a),sin(a));
   float curl=ashNoise(p*6.+vec2(h*2.,-time*1.7));
   float wisps=ashNoise(p*19.+vec2(curl*3.,h*4.-time*3.));
   float edge=(.06+.76*curl+.38*wisps)*(.73+.3*charge);
   float flame=1.-smoothstep(edge-.16,edge,h);
   float vein=ashNoise(p*32.+vec2(3.*curl+h,-time*4.));
   float heat=smoothstep(.32,.8,.52*wisps+.31*vein+.17*curl+.16*(1.-h));
   vec3 color=vec3(.001,.026,.009)+vec3(.005,1.1,.28)*heat*heat;
   color+=vec3(.015,.52,.12)*exp(-abs(edge-h-.11)*23.);
   gl_FragColor=vec4(color,flame*(1.-smoothstep(.51,1.,h))*(.94-.48*front));
  }`)
 flames.position.y=.275
 flames.renderOrder=seal.renderOrder+1
 root.userData.charge=uniforms.charge
 return root
}

// Camera-facing fields sit just behind the knuckles so the fingers stay visible.
export function palmFields(scene,map){
 const geometry=new T.PlaneGeometry(1,1)
 const uniforms={mask:{value:map},time:{value:0},magnetic:{value:false},power:{value:0}}
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 p;
   void main(){
    p=uv*2.-1.;
    vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
    center.xy+=position.xy*length(modelMatrix[0].xyz);
    center.z-=.055;
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`varying vec2 p;uniform sampler2D mask;uniform bool magnetic;uniform float time,power;
   ${emeraldGLSL}
   void main(){
    float r=length(p);
    if(r>1.)discard;
    float a=time*(magnetic?.81:-.69);
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    if(!magnetic){
     float glyph=texture2D(mask,.5+q*.55).a;
     float rim=exp(-55.*abs(r-.69));
     float arc=exp(-75.*abs(r-.55))*(.62+.38*sin(8.*atan(q.y,q.x)+time*10.));
     float light=1.3*glyph+rim+arc;
     gl_FragColor=vec4(1.,.31+.39*light,.035+.2*light,clamp(light+.16*exp(-12.*abs(r-.74)),0.,1.));
     return;
    }
    float ripple=ashNoise(q*5.+time*.43);
    float grit=ashNoise(p*19.-time*.7);
    float edge=abs(r-.72+.12*(ripple-.5)+.046*(grit-.5));
    float corona=exp(-12.*edge),spark=exp(-95.*edge);
    vec2 grid=q*8.+.45*ripple;
    float seed=ashHash(floor(grid));
    vec2 fleck=fract(grid)-.5+.26*vec2(seed-.5,ashHash(floor(grid)+2.)-.5);
    float dust=(1.-smoothstep(.12+.23*seed,.18+.23*seed,length(fleck)))*step(.42,seed);
    float fork=abs(r-.83+.23*(grit-.5)+.16*(ripple-.5));
    float lightning=exp(-120.*fork)*smoothstep(.48,.8,ripple);
    float field=smoothstep(.14,.55,r)*(1.-smoothstep(.66,.79,r));
    vec3 violet=mix(vec3(.12,.015,.26),vec3(.64,.2,1.),ripple);
    vec3 light=violet*(.44+corona+.37*power)+vec3(.85,.67,1.)*(spark+lightning);
    float alpha=clamp(field*.64+corona*.95+spark+lightning,0.,1.);
    gl_FragColor=vec4(mix(light,vec3(.029,.009,.061),dust*field),max(alpha,dust*field));
   }`
 })
 const fields=sides.map(()=>{
  const field=new T.Mesh(geometry,material)
  field.visible=false
  scene.add(field)
  return field
 })
 return (rig,id,time,amount,dark,reduced,portrait=0)=>{
  const magnetic=id===16
  const active=magnetic||id===5&&!dark
  const power=reduced?0:amount
  uniforms.time.value=time
  uniforms.power.value=power
  uniforms.magnetic.value=magnetic
  for(const [j,field] of fields.entries()){
   field.visible=active&&portrait<.97
   if(!field.visible)continue
   rig.arms[j].center.getWorldPosition(field.position)
   field.scale.setScalar((magnetic?1.13:.92)*(1+.26*power+.045*sin(time*3+j*P))*(1-portrait))
  }
 }
}

export function doomInscription(map,clock,opacity){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{mask:{value:map},time:clock,strength:{value:opacity}},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,strength;uniform sampler2D mask;varying vec2 st;
   ${emeraldGLSL}
   void main(){
    float stroke=texture2D(mask,st).a;
    if(stroke<.015)discard;
    float core=smoothstep(.035,.42,stroke);
    gl_FragColor=vec4(runeLight(st*22.,core),strength*smoothstep(.015,.24,stroke));
   }`
 })
}

export function nova(scene,studio,colors,accents,stones){
 const cap=32768,arr=new Float32Array(cap*9),idx=new Uint16Array(cap*6)
 const geo=new T.BufferGeometry(),buf=new T.InterleavedBuffer(arr,9).setUsage(T.DynamicDrawUsage)
 for(const [key,n,i] of [['position',3,0],['ink',4,3],['crossUV',2,7]])geo.setAttribute(key,new T.InterleavedBufferAttribute(buf,n,i))
 const index=new T.BufferAttribute(idx,1).setUsage(T.DynamicDrawUsage)
 geo.setIndex(index);geo.setDrawRange(0,0)
 const timeU={value:0}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:timeU},
 blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:`attribute vec4 ink;attribute vec2 crossUV;varying vec4 pigment;varying vec2 coord;varying vec3 runePos;
 void main(){runePos=position; pigment=ink;coord=crossUV;vec4 view=modelViewMatrix*vec4(position,1.);
  pigment.a*=smoothstep(1.05,2.85,-view.z);
  gl_Position=projectionMatrix*view;}`,
 fragmentShader:`uniform float time;varying vec4 pigment;varying vec2 coord;varying vec3 runePos;
${emeraldGLSL}
 // Both the filaments and the cores use the same moving density field.
 // Densest regions absorb light. Only turbulent pockets emit emerald light.
 vec4 obsidian(vec2 uv,float radius,float seed,float ignition,float opacity){
  vec2 flow=uv+vec2(seed*29.,-time*1.54);
  float coarse=ashNoise(flow);
  vec2 warp=vec2(coarse,ashNoise(flow.yx+vec2(2.7,time*.36)))-.5;
  flow+=warp*1.58;
  float billow=ashNoise(flow*2.14+vec2(.43*time,seed));
  float grain=ashNoise(flow*4.63+warp*2.);
  float ash=ashNoise(flow*9.8+grain);
  float turbulence=.31*coarse+.34*billow+.23*grain+.12*ash;
  float coverage=1.-radius+1.32*(turbulence-.49);
  float alpha=smoothstep(-.09,.49,coverage)*(1.-smoothstep(.77,1.,radius));
  float heat=smoothstep(.52,.785,turbulence+.096*coverage+.056*(grain-.5));
  float crack=1.-smoothstep(.018,.21,abs(billow-.62+.19*ash));
  float fire=heat*(.23+.57*crack+.36*ash)*ignition;
  // Curl emerald veins through the soot without bleaching the black pockets.
  float vein=smoothstep(.46,.69,turbulence+.08*coverage)*crack;
  vec3 light=emeraldLight(min(.92,fire),turbulence)
            +vec3(.001,.49,.15)*vein*min(1.,ignition*1.8);
  alpha*=min(1.,1.24*opacity);
  return vec4(light*alpha,alpha);
 }
 void main(){
  vec3 c=pigment.rgb; float a=pigment.a;
  if(a<.001)discard;
  // Ruby pressure front. Sample in beam coordinates so the wake travels
  // from the visor towards the contact even on a reflected segment.
  if(coord.y>=26.){
   float along=coord.y-26.;
   vec2 flow=vec2(5.*along-7.*time,coord.x*6.);
   float swirl=ashNoise(flow);
   float strands=ashNoise(flow*vec2(2.3,4.)+swirl*1.8);
   float surge=pow(.5+.5*cos(18.*along-26.*time),6.);
   float d=abs(coord.x)+(.5-swirl)*.25+(.5-strands)*.12-.06*surge;
   float mask=(1.-smoothstep(.48,.95,d))*(1.-smoothstep(.78,1.,abs(coord.x)));
   float core=1.-smoothstep(.23,.36,d);
   float filament=1.-smoothstep(.01,.055,abs(d-.55-.08*strands));
   vec3 blaze=mix(vec3(.94,.008,.041),vec3(1.,.52,.09),1.-smoothstep(.28,.49,d));
   blaze=mix(blaze,vec3(1.,1.,.92),core)+filament*vec3(.52,.21,.035);
   float opacity=min(1.,a*mask);
   gl_FragColor=vec4(blaze*opacity,opacity);
   return;
  }
  // A fixed lunar surface with a grazing rim and a shadowed terminator.
  if(coord.y< -25.5){
   vec2 uv=coord+vec2(0.,27.);
   float r=length(uv),z=sqrt(max(0.,1.-r*r));
   vec2 surface=uv/(.68+.32*z);
   float rock=ashNoise(surface*4.)*.5+ashNoise(surface*13.)*.33+ashNoise(surface*42.)*.17;
   float light=smoothstep(-.25,.84,dot(vec3(uv,z),vec3(-.65,.72,.13)));
   float rim=smoothstep(.93,1.,r);
   vec3 color=mix(vec3(.026,.036,.095),c*(.19+.74*rock),light)+c*rim;
   float alpha=a*(1.-smoothstep(.987,1.,r));
   gl_FragColor=vec4(color*alpha,alpha);return;
  }
  // A rising flame sheet. The base stays attached while the tip rolls in the flow.
  if(coord.y< -22.5){
   vec2 uv=coord+vec2(0.,24.);
   float h=uv.y*.5+.5;
   vec2 flow=uv*vec2(2.7,1.65)+vec2(13.*c.b,-time*3.7);
   float roll=ashNoise(flow);
   float fine=ashNoise(flow*2.7+roll*2.);
   float x=uv.x+(roll-.5)*.83*h;
   float radius=length(vec2(x*(.91+.54*h),uv.y));
   float fuel=1.-radius+(.68*roll+.32*fine-.5)*(.34+.82*h);
   float alpha=smoothstep(.02,.29,fuel)*(1.-smoothstep(.78,1.,length(uv)))*min(1.,a);
   float heat=smoothstep(.12,.89,fuel+.18*fine-.14*h);
   vec3 fire=mix(vec3(.57,.012,.001),vec3(1.45,.33,.012),smoothstep(.02,.45,heat));
   fire+=vec3(.45,.76,.45)*heat*heat;
   gl_FragColor=vec4(fire*alpha,alpha*.88);return;
  }
  if(coord.y<-19.5){
   vec2 uv=vec2(coord.x,coord.y+21.);
   float radius=length(uv);
   float halo=1.-smoothstep(.02,1.,radius);
   float core=exp(-24.*radius*radius)*halo;
   gl_FragColor=vec4((c*halo*halo*.42+vec3(1.4,.54,.11)*core)*a,.18*halo*a);
   return;
  }
  // A continuous vertical density field anchored to the gauntlet.
  if(coord.y<-13.5&&coord.y>-16.5){
   vec2 uv=coord+vec2(0.,15.);
   float r=length(uv);
   if(r>=1.)discard;
   // Stretch the soot vertically and let narrow luminous folds travel through it.
   vec2 p=uv*vec2(2.35,2.72)+vec2(c.b*31.,-time*1.29);
   vec2 curl=vec2(ashNoise(p),ashNoise(p.yx+vec2(4.3,time*.19)))-.5;
   vec2 q=p+1.73*curl;
   float folds=ashNoise(2.17*q+.33*curl);
   float fine=ashNoise(5.3*q+1.42*folds);
   float grain=ashNoise(q*11.4+fine);
   float density=.36*(curl.x+.5)+.37*folds+.19*fine+.08*grain;
   float edge=r+1.28*(.48-density);
   float alpha=(1.-smoothstep(.44,1.,edge))*(1.-smoothstep(.72,1.,r))*min(1.,a*1.24);
   float seam=1.-smoothstep(.012,.17,abs(folds+.29*fine-.78));
   float glow=smoothstep(.43,.73,density+.13*(fine-.5));
   float heat=glow*(.14+.77*seam+.25*grain);
   vec3 color=vec3(.001,.009,.006)*fine+vec3(.004,.61,.21)*heat+
              vec3(.032,.59,.14)*heat*heat+vec3(.44,.71,.27)*smoothstep(.79,1.13,heat);
   gl_FragColor=vec4(color*alpha,alpha);return;
  }
  // Opaque soot erases the scene behind it. Only the sorcerer's smoke emits violet.
  if(coord.y<-10.5){
   bool emptyShade=coord.y<-16.5;
   vec2 uv=coord+vec2(0.,emptyShade?18.:12.);
   float r=length(uv);
   if(r>=1.)discard;
   vec2 p=uv*vec2(2.8,2.14)+vec2(c.b*31.,-time*1.41);
   vec2 curl=vec2(ashNoise(p),ashNoise(p.yx+time*.31))-.5;
   vec2 flow=p+curl*1.95;
   float veil=ashNoise(flow*1.66);
   float threads=ashNoise(flow*4.76+1.35*veil);
   float edge=r+.94*(.5-veil)+.22*(threads-.5);
   float alpha=(1.-smoothstep(.39,.97,edge))*(1.-smoothstep(.76,1.,r))*min(a*1.38,1.);
   float vein=(1.-smoothstep(.01,.16,abs(veil+.31*threads-.77)))*smoothstep(.18,.71,threads);
   vec3 hue=mix(vec3(.22,.004,.91),vec3(.61,.19,1.),c.b);
   vec3 color=emptyShade?vec3(.036*vein):hue*(.017*threads+vein*vein*1.23);
   gl_FragColor=vec4(color*alpha,alpha);return;
  }
  if(coord.y<-4.5){
   bool smoke=coord.y<-7.5;
   vec2 uv=coord+vec2(0.,smoke?9.:6.);
   float r=length(uv);
   if(r>=1.)discard;
   gl_FragColor=obsidian(uv*2.42,r,c.b,smoke?.36:1.23,a);return;
  }
  if(coord.y<-1.5){
   vec2 uv=coord+vec2(0.,3.);
   float r=length(uv);
   float swirl=sin(uv.y*7.+time*2.+3.*uv.x)*cos(uv.x*6.-time+uv.y);
   float curl=sin(14.*r+swirl*2.+time*2.3)*.5+.5;
   float fog=(1.-smoothstep(.07,1.,r+.12*swirl))*(.49+.35*curl)*a;
   gl_FragColor=vec4(c*fog,fog);return;
  }
  if(coord.y<-.5){gl_FragColor=vec4(c*a,a);return;}
  if(coord.y>=24.&&coord.y<=25.){
   float phase=coord.y-24.;
   float ripple=.022*sin(phase*157.-time*27.)+.018*sin(phase*271.+time*38.);
   float d=abs(coord.x+ripple);
   float halo=1.-smoothstep(.14,1.,d);
   float mantle=1.-smoothstep(.06,.61,d);
   float filament=1.-smoothstep(.025,.207,d);
   float flare=pow(.5+.5*cos(phase*43.-time*11.),4.);
   vec3 fire=vec3(1.,.063,.003)*halo*.8
            +c*mantle*(.76+.58*flare)+vec3(1.33,.77,.23)*filament*(.61+.69*flare);
   gl_FragColor=vec4(fire*a,min(.83,a*(.14*halo+.45*mantle)));
   return;
  }
  // Summoning runes are opaque soot with sparse emerald fissures, never a white core.
  if(coord.y>=20.&&coord.y<24.){
   float d=abs(coord.x);
   vec2 field=(runePos.xy+vec2(.41,.83)*runePos.z)*7.4;
   float cloud=ashNoise(field+vec2(time*.36,-time*.62));
   float grain=ashNoise(field*3.1+cloud*1.7);
   float fissure=1.-smoothstep(.025,.15,abs(cloud+.21*grain-.66));
   float heat=fissure*smoothstep(.38,.79,grain)*(.62+.23*cloud);
   float core=1.-smoothstep(.14,.79,d);
   float alpha=min(.98,a*2.3)*(1.-smoothstep(.67,1.,d));
   vec3 light=coord.y>=22.?vec3(0.):vec3(0.,.045,.003)*core+vec3(0.,.95,.085)*heat*core;
   gl_FragColor=vec4(light*alpha,alpha);return;
  }
  // Ionized beam with a continuous white core and turbulent outer filaments.
  if(coord.y>=12.&&coord.y<=13.){
   float along=coord.y-12.;
   vec2 flow=vec2(along*5.-time*8.,coord.x*3.8);
   float cloud=ashNoise(flow);
   float folds=ashNoise(flow*2.31+vec2(cloud,cloud*.48));
   float d=abs(coord.x+.026*(folds-.5));
   float shell=1.-smoothstep(.24,1.,d);
   float hot=1.-smoothstep(.09,.255,d);
   float plasma=1.-smoothstep(.14,.64,d+.27*(.5-cloud));
   float veins=pow(1.-abs(folds*2.-1.),4.)*shell;
   vec3 light=c*(.68*shell*cloud+1.4*plasma)+vec3(.15,.83,1.)*veins;
   light+=vec3(1.6,1.9,2.)*hot;
   gl_FragColor=vec4(light*a,min(.99,a*shell));return;
  }
  // Keep both branches and the central filament gold at peak intensity.
  if(coord.y>=16.&&coord.y<=17.){
   float d=abs(coord.x),core=1.-smoothstep(.04,.31,d);
   float glow=1.-smoothstep(.15,1.,d);
   vec3 light=mix(vec3(1.,.39,.005),vec3(1.45,1.17,.23),core);
   gl_FragColor=vec4(light*a*glow,min(.99,a*glow));return;
  }
  // Hot filament with a curling, wind-swept edge.
  if(coord.y>=14.&&coord.y<=15.){
   float u=coord.y-14.,v=coord.x;
   float flow=u*29.-time*8.;
   float wave=sin(flow+sin(3.*flow+v*8.)*.36+v*4.);
   float d=abs(v-.17*wave);
   float shell=1.-smoothstep(.12,.95,d);
   float wire=1.-smoothstep(.02,.18,d);
   float silk=.52+.48*sin(v*26.+wave*3.+flow);
   vec3 light=c*shell*(.55+.7*silk)+mix(c,vec3(1.),.77)*wire;
   gl_FragColor=vec4(light*a,min(.97,a*shell));return;
  }
  // One bright cutting edge, a brushed interior and a dark trailing edge.
  if(coord.y>=10.&&coord.y<=11.){
   float u=coord.y-10.,x=coord.x;
   float edge=1.-smoothstep(.03,.18,abs(x-.46));
   float body=1.-smoothstep(.18,.97,abs(x-.11));
   float brush=.72+.28*sin(55.*x+4.*sin(u*9.)+time*9.);
   float glint=pow(max(0.,1.-abs(u-.78)*6.),3.);
   vec3 hue=c*(body*brush+edge*.37)+vec3(1.,.96,.92)*edge*(.95+glint);
   float mask=1.-smoothstep(.68,1.,abs(x));
   gl_FragColor=vec4(hue*a*mask,min(.98,mask*a));
   return;
  }
  // A travelling compression pulse widens the plasma column behind its tip.
  if(coord.y>7.5){
   float v=coord.y-8.;
   float surge=pow(.5+.5*cos(13.*v-time*24.),5.);
   float wake=ashNoise(vec2(v*7.-time*6.,coord.x*11.));
   float d=abs(coord.x)/(.83+.14*surge+.03*sin(41.*v-time*19.));
   float envelope=1.-smoothstep(.38,1.,d);
   float plasma=1.-smoothstep(.16,.58,d);
   float core=1.-smoothstep(.025,.19,d);
   float strand=1.-smoothstep(.012,.081,abs(d-.44-.19*(wake-.5)));
   vec3 energy=c*(.18*envelope+.95*plasma+.38*surge*plasma+.29*strand*wake);
   vec3 hot=mix(c,vec3(1.),(c.g>.65&&c.r<.1&&c.b<.55) ? .34 : .76);
   gl_FragColor=vec4((energy+hot*core)*a,min(.99,a*envelope));
   return;
  }
  // Saturated cores with a dark fringe remain legible on bright terrain.
  if(coord.y>5.5){
   float d=abs(coord.x),v=coord.y-6.;
   float core=1.-smoothstep(.035,.36,d);
   float halo=1.-smoothstep(.17,1.,d);
   float wave=.91+.09*cos(19.*v-14.*time);
   vec3 tint=mix(c*c,c,.38);
   float rim=smoothstep(.22,.53,d)*(1.-smoothstep(.53,.98,d));
   float coverage=clamp(a*(.58*halo+.33*core+.52*rim),0.,.98);
   float thread=1.-smoothstep(.0,.115,d);
   vec3 emission=(tint*(.21*halo+1.24*core)+.32*thread*c)*wave;
   gl_FragColor=vec4(emission*a,coverage);
   return;
  }
  // Emerald inscriptions absorb the background where strokes overlap.
  if(coord.y>3.5){
   float d=abs(coord.x);
   float core=1.-smoothstep(.09,.59,d);
   float opacity=min(.98,a*3.9)*(1.-smoothstep(.56,1.,d));
   vec2 field=runePos.xy+vec2(.41,.83)*runePos.z;
   vec3 emission=runeLight(field*6.,core);
   gl_FragColor=vec4(emission*opacity,opacity);
   return;
  }
  if(coord.y>1.5){
   float along=coord.y-2.;
   vec2 flow=vec2(along*7.3-time*2.58,coord.x*1.25);
   gl_FragColor=obsidian(flow,abs(coord.x),.72,.56,a);return;
  }
  float lum=dot(c,vec3(.299,.587,.114));
  float u=abs(coord.x),w=clamp(fwidth(u)*.5,.015,.5);
  float k=1.-smoothstep(.09-w,.16+w,u);
  float hot=1.-smoothstep(.0,1.,u);
  float pulseWave=.88+.22*sin(coord.y*16.-time*15.);
  float v=(.16*hot+1.14*hot*hot*hot)*pulseWave;
  float shadow=1.-smoothstep(.02,.15,lum);
  vec3 light=mix(c,vec3(1.),.42*k)*v;
  float inkA=clamp((.72*hot+.38*k)*pulseWave*a,0.,.94);
  gl_FragColor=mix(vec4(light*a,.18*k*a),vec4(c*inkA,inkA),shadow);
 }`})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=9;scene.add(mesh)
 let summonInk=false,chromatic=false,n=0,l=0,t=0,gain=1,power=1,low=false,quiet=false,dt=0,rig,over=false
 const tails=new Map(),landings=[],tailPool=[]
 const cuePool=Array.from({length:24},()=>({on:false,kind:'',x:0,y:0,z:0,tx:0,ty:1.2,tz:0,col:0xffffff,age:0,dur:.58})),_cueP=[0,0,0]
 let wasAir=0,prevId=-1,cueNext=0,lastCueT=-1
 function cue(kind,x=0,y=1.1,z=0,col=gold,dur=.58,tx=0,ty=1.2,tz=0){
  const q=cuePool[cueNext++%cuePool.length]
  q.on=true;q.kind=kind;q.x=x;q.y=y;q.z=z;q.tx=tx;q.ty=ty;q.tz=tz;q.col=col;q.age=0;q.dur=dur
 }
 function drawCues(cdt){
  for(let j=0;j<cuePool.length;j++){
   const q=cuePool[j];if(!q.on)continue
   const u=(q.age+=cdt)/q.dur
   if(u>=1){q.on=false;continue}
   _cueP[0]=q.x;_cueP[1]=q.y;_cueP[2]=q.z
   const op=1-u*u,eu=ease(u)
   if(q.kind==='mirror'){
    const pull=ease(min(1,u*1.25)),spin=t*7+j*.9
    const cur=add([mix(q.x,q.tx,pull),mix(q.y,q.ty,pull)+.45*sin(P*u),mix(q.z,q.tz,pull)],cos(spin)*.55*(1-pull),0,0)
    shard(cur,(.55+.25*sin(j))*(1-.45*pull),spin,q.col,op,.36,0x7ce2ff)
    shard(cur,.38*(1-.4*pull),-spin*.7,white,op*.8,.28,0x34ff8a)
    line(_cueP,cur,.055*(1-pull*.5),0x7ce2ff,op*.7)
   }else if(q.kind==='perfect'){
    loop(_cueP,.55+2.65*eu,.11*(1-u),0x6effe8,op,0,1)
    arc(_cueP,.85+1.85*eu,t*5,4.2,.075*(1-u),gold,op*.95)
    glint(add(_cueP,0,.45,0),.42*pulse(u),white,op)
   }else if(q.kind==='gold'){
    loop(_cueP,.45+2.3*eu,.1*(1-u),0xffd24d,op,0,1)
    burst(_cueP,2.2*eu,u,0xffd24d,op,low?10:18,.35)
    glint(add(_cueP,0,.35,0),.38*pulse(u),white,op)
   }else if(q.kind==='surge'){
    for(let k=-1;k<=1;k+=2)path(low?7:11,h=>add(_cueP,k*(.55+h*1.35+u*.5),.15+h*1.25,-2.4*u+h*1.1),.07*(1-u*.7),0x7fe8ff,op,2)
    _cueP[1]=.12
    loop(_cueP,1.1+2.8*eu,.09*(1-u),0x7fe8ff,op*.9,0,1)
   }else if(q.kind==='enrage'){
    _cueP[1]=.18
    loop(_cueP,.8+5.2*eu,.16*(1-u),0xff2a48,op,0,1)
    seal(_cueP,1.1+3.2*eu,t*2.4,12,0xff4d6d,op*.88,0,1)
    _cueP[1]=q.y
    burst(_cueP,3.8*eu,u,0xff3b5c,op,low?12:24,0)
   }else{
    seal(add(_cueP,0,.2,0),.65+2.45*eu,-t*2,9,q.col,op*.9,0,1)
    burst(_cueP,2.4*eu,u,gold,op*.85,low?10:16,-.4)
   }
  }
 }
 const viewPoint=new T.Vector3()
 function begin(time,reduced,small,camera){
  if(camera)viewPoint.copy(camera)
  else viewPoint.set(0,studio?.24:3.5,studio?8:5.2)
  n=l=0;_vp=0;over=false;t=time;timeU.value=time;quiet=reduced;low=small||quiet
  gain=quiet?.48:1;power=1
  const cdt=lastCueT<0||time<lastCueT?0:Math.min(.05,time-lastCueT)
  lastCueT=time
  drawCues(cdt)
 }
 function finish(){
  geo.setDrawRange(0,l)
  for(const [b,count] of [[buf,n*9],[index,l]]){b.clearUpdateRanges();if(count){b.addUpdateRange(0,count);b.needsUpdate=true}}
 }
 function reset(){
  if(rig?.castLight)rig.castLight.emitter.w=0
  tails.clear();landings.length=0;wasAir=0;prevId=-1;rig=null;lastCueT=-1
  for(let j=0;j<cuePool.length;j++)cuePool[j].on=false
  geo.setDrawRange(0,0)
 }
 function bind(o,step){
  if(rig?.castLight)rig.castLight.emitter.w=0
  rig=o?.model||o;dt=step
  if(rig?.castLight)rig.castLight.emitter.w=0
  if(rig)rig.root.updateWorldMatrix(true,true)
 }
 function vertex(x,y,z,col,o,u=0,mode=0){
  if(summonInk){mode=(col===doomInk?22:20)+max(0,mode);col=col===doomInk?doomInk:0x006b14}
  let v=9*n++
  arr[v++]=x;arr[v++]=y;arr[v++]=z
  arr[v++]=((col>>16)&255)/255;arr[v++]=((col>>8)&255)/255;arr[v++]=(col&255)/255
  arr[v++]=min(1.4,power*gain*o);arr[v++]=u;arr[v]=mode<0||mode>=8?mode:mode+(col===doomInk?2:col===doomRune?4:chromatic&&((col&0x808080)!==0)&&col!==white?6:0)
 }
 // Soft billows share the ribbon buffer and its premultiplied alpha pass.
 function mist(q,r,col,o,height=r,band=3){
  if(n+4>=cap){over=true;return}
  for(let j=0;j<4;j++){
   const x=j&1?1:-1,y=j<2?-1:1
   vertex(q[0]+x*r,q[1]+y*height,q[2],col,o,x,y-band)
  }
  idx[l++]=n-4;idx[l++]=n-3;idx[l++]=n-2
  idx[l++]=n-2;idx[l++]=n-3;idx[l++]=n-1
 }
 function tri(a,b,c,col,o){
  if(o<.01)return
  if(n+3>=cap){over=true;return}
  idx[l++]=n;idx[l++]=n+1;idx[l++]=n+2
  for(const p of [a,b,c])vertex(p[0],p[1],p[2],col,o,0,-1)
 }
 // Tangent is evaluated in projected coordinates to keep a depth-going
 // ribbon wide even when nearly parallel to the view direction.
 // Closed cross sections in world space. The radial axes stay perpendicular
 // to the shot as the emitter moves. Roll off both ends to avoid a hard cut.
 function column(a,b,w,c,o,taper,band){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const length=Math.hypot(dx,dy,dz)
  if(length<.025)return
  const x=dx/length,y=dy/length,z=dz/length,fan=taper===3
  const ex=viewPoint.x-a[0],ey=viewPoint.y-a[1],ez=viewPoint.z-a[2]
  let ax=ey*z-ez*y,ay=ez*x-ex*z,az=ex*y-ey*x
  if(fan){
   if(studio){ax=-y;ay=x;az=0}
   else{ax=-z;ay=0;az=x}
  }
  let norm=Math.hypot(ax,ay,az)
  if(norm<.001){
   if(abs(x)<.8){ax=0;ay=z;az=-y}
   else{ax=-z;ay=0;az=x}
   norm=Math.hypot(ax,ay,az)
  }
  ax/=norm;ay/=norm;az/=norm
  const bx=y*az-z*ay,by=z*ax-x*az,bz=x*ay-y*ax
  const slices=low?6:10,rings=low?4:7
  if(n+slices*(rings+1)>=cap){over=true;return}
  const r=min(w,length*(fan?.85:.32)),depth=fan?.17:.79
  for(let i=0;i<=rings;i++){
   const h=i/rings,u=.5-.5*cos(P*h)
   const roll=fan?.071+.929*u:taper===1?sqrt(max(0,sin(P*u))):taper===2?1-u:1
   const aperture=band===26&&!fan?.16+.84*(1-(1-u)**5):1
   const size=r*roll*aperture*(i===0?.12:i===rings?(fan?.96:.16):1)
   const start=n
   for(let j=0;j<slices;j++){
    const angle=D*j/slices,side=cos(angle),front=sin(angle)*depth
    // Round the pressure front and fade out the fan's outer lip.
    const axial=fan?u-.23*u*u*side*side:u
    const px=a[0]+dx*axial+size*(side*ax+front*bx)
    const py=a[1]+dy*axial+size*(side*ay+front*by)
    const pz=a[2]+dz*axial+size*(side*az+front*bz)
    vertex(px,py,pz,c,o*(taper===2?1-u*u:fan?1-u**14:1),side,band+u)
    if(!i)continue
    const v=start+j,next=start+(j+1)%slices
    idx[l++]=v-slices;idx[l++]=next-slices;idx[l++]=v
    idx[l++]=v;idx[l++]=next-slices;idx[l++]=next
   }
  }
 }
 const pts=Array.from({length:97},()=>[0,0,0])
 function path(count,fn,w,c,o,taper=0,band=0){
  if(o<.009||w<=0)return
  if(n+(count+1)*2>=cap){over=true;return}
  for(let j=0;j<=count;j++){const q=fn(j/count);pts[j][0]=q[0];pts[j][1]=q[1];pts[j][2]=q[2]}
  if(band===26||band===12||band===8&&w>=.096&&count>=6){
   const a=pts[0],b=pts[count]
   let straight=true
   for(let j=1;j<count&&straight;j++){
    const u=j/count
    for(let k=0;k<3;k++)if(abs(pts[j][k]-mix(a[k],b[k],u))>.0002)straight=false
   }
   if(straight){column(a,b,w,c,o,taper,band);return}
  }
  let priorX=0,priorY=0,priorZ=0
  for(let j=0;j<=count;j++){
   const p=pts[j],a=pts[max(0,j-1)],b=pts[min(count,j+1)]
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
   const ex=viewPoint.x-p[0],ey=viewPoint.y-p[1],ez=viewPoint.z-p[2]
   let vx=ey*dz-ez*dy,vy=ez*dx-ex*dz,vz=ex*dy-ey*dx
   const h=j/count,m=taper===1?sqrt(max(0,sin(P*h))):taper===2?1-h:taper===3?.15+.85*h:1
   // A projected cusp reverses the tangent. Preserve strip orientation
   // instead of crossing the two edges in a single frame.
   const projected=sqrt(vx*vx+vy*vy+vz*vz)
   const direction=vx*priorX+vy*priorY+vz*priorZ<0?-1:1
   const k=direction*w*m/max(.001,projected)
   vx*=k;vy*=k;vz*=k
   priorX=vx;priorY=vy;priorZ=vz
   if(j){
    idx[l++]=n-2;idx[l++]=n-1;idx[l++]=n;idx[l++]=n;idx[l++]=n-1;idx[l++]=n+1
   }
   const alpha=o*(taper===2?1-h*h:1)
   vertex(p[0]+vx,p[1]+vy,p[2]+vz,c,alpha,-1,h+band)
   vertex(p[0]-vx,p[1]-vy,p[2]-vz,c,alpha,1,h+band)
  }
 }
 function opticRay(a,b,width,opacity,fan=false){
  const axis=u=>mid(a,b,u)
  path(10,axis,width*1.24,0xff062b,.18*opacity,fan?3:1)
  path(10,axis,width,0xff1531,opacity,fan?3:0,26)
  if(low)return
  for(const side of sides){
   const u=frac(t*3.8+(side>0?.5:0)),size=width*(fan?.15+.85*u:1)
   const p=axis(u)
   const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)
   const nx=length>.1?-dy/length:1,ny=length>.1?dx/length:0
   const lift=side*size*(.66+.17*sin(17*u))
   const tip=add(p,nx*lift,ny*lift)
   line(add(axis(u*.77),nx*lift*.81,ny*lift*.81),tip,.024,0xffb54c,opacity*pulse(u))
  }
 }
 function line(a,b,w,c,o=1){path(1,h=>h?b:a,w,c,o)}
 function arc(p,r,start,span,w,c,o,h=1,z=0,cut=1){
  const rise=z===0&&h===1&&r>.24?min(.31,.24*r):0
  path(max(7,Math.ceil(abs(span)*(low?5:8))),u=>{
   const a=start+span*u,q=pol(p,r,a,h,z)
   if(rise)q[2]+=rise*(sin(a+.46*t)+.27*sin(3*a-.83*t))
   return q
  },w,c,o,cut)
 }
 function loop(p,r,w,c,o,h=1,z=0){arc(p,r,0,D,w,c,o,h,z,0)}
 function glint(p,r,c,o=1,angle=0){
  for(let j=0;j<2;j++){
   let a=angle+j*P/2
   path(4,u=>pol(p,r*(j?.51:1)*(2*u-1),a),r*(j?.054:.097),j?white:c,o,1)
  }
 }
 function shard(p,r,a,c,o,aspect=.32,shadow=night,edge=white){
  const v=pol(p,r,a),b=pol(p,-r*.66,a),left=pol(p,r*aspect,a+P/2),right=pol(p,-r*aspect,a+P/2)
  tri(v,b,left,c,o*.89);tri(b,v,right,shadow,o*.81)
  line(v,left,.023+r*.036,edge,o);line(v,b,.028+r*.045,c,o)
 }
 function bolt(p,q,amp,c,o,seed=0,count=15,rim=0x1d0868,scale=1){
  // Volumetric plasma-core electrical discharge with outer plasma aura, branched forks, and starburst nodes.
  const n=quiet?Math.max(8,min(count,12)):Math.max(Math.min(count,14),12)
  const phase=Math.floor(t*(quiet?3:14))+seed*4.17
  const hash=(idx,salt)=>{const v=sin((idx+1)*37.7+phase*2.3+salt*13.1)*4375.5453;return v-Math.floor(v)-.5}
  const at=h=>{
   const idx=Math.round(h*n)
   if(idx<=0||idx>=n)return mid(p,q,h)
   const env=sin(P*h)*amp
   const macro=((Math.floor(idx/3)%2)?1:-1)*.38
   const micro=((idx&1)?1:-1)*.28
   return add(
    mid(p,q,h),
    env*(macro+micro*.6+hash(idx,1.1)*.9),
    env*(micro*.5+hash(idx,2.7)*.8),
    env*(hash(idx,4.3)*.45)
   )
  }
  const abyss=rim===0x010103||rim===0x010102
  const thunder=rim===0x8f4104
  if(!quiet)path(n,at,(low?.12:.19)*scale,rim,abyss?.98:o*.75,1,0)
  path(n,at,(low?.095:.14)*scale,c,o*.98,1,thunder?16:8)
  if(!low)path(n,at,.038*scale,abyss?0xe4c2ff:thunder?0xffed81:white,o,1,0)
  const branches=quiet?1:low?1:2
  for(let i=1;i<=branches;i++){
   const u=Math.round(n*i/(branches+1))/n,v=at(u)
   const side=i%2?1:-1
   const end=add(mid(v,q,.42),side*amp*(1.05+.55*frac(i*.618)),amp*(.38+.85*hash(i+3,6.7)),.14)
   const fork=h=>{
    const idx=Math.round(h*6)
    if(idx<=0||idx>=6)return mid(v,end,h)
    const e=sin(P*h)*min(.24,amp*.45)
    return add(mid(v,end,h),e*(hash(idx+i*7,3.1)*1.4),e*(hash(idx+i*5,5.3)*1.2),0)
   }
   path(6,fork,.056*scale,c,o*.94,2,thunder?16:8)
   glint(v,.17*scale,abyss?0xe4c2ff:thunder?0xffd630:white,o*.95)
   glint(end,.13*scale,c,o*.88)
  }
 }
 function burst(p,r,f,c,o,num=23,fall=0){
  for(let j=0;j<num;j+=low?2:1){
   const a=2.399963*j,d=r*(.38+.62*frac(j*.7123)),q=cl(f*1.12-frac(.481*j)*.12)
   if(q<=0||q>=1)continue
   const at=v=>add(pol(p,d*ease(v),a,.88,.22),0,-fall*v*v,0)
   let v=at(q)
   line(at(max(0,q-.11)),v,.022+.041*frac(j*.771),j%4?c:white,o*(1-q*q))
   if(j%7===0)glint(v,.125,c,o*pulse(q))
  }
 }
 function seal(p,r,a,num,c,o,h=1,z=0){
  const doom=c===doomRune||c===doomInk,dark=c===0x5e00c4||c===0x7c14ed||c===0x010103
  const rim=doom?doomInk:dark?0x010103:0xff4400
  const midC=doom?doomRune:dark?0x8219f0:c
  const bright=doom?doomRune:dark?0xd49eff:0xfff2ba
  if(doom){
   loop(p,r,.048,c,o,h,z)
   loop(p,r*.88,.025,c,o*.9,h,z)
  }else{
   // MCU-style delicate fiery broken rotating crescent brush strokes + sharp recessed star geometry.
   for(let q=0;q<2;q++){
    const ang=a+q*P
    arc(p,r,ang,P*.78,.046,rim,o*.95,h,z,1)
    arc(p,r,ang,P*.78,.02,dark?0x9d35ff:bright,o,h,z,1)
   }
   arc(p,r*.9,a*.6,D*.86,.02,midC,o*.94,h,z,1)
   arc(p,r*.78,-a*1.15,D*.74,.018,midC,o*.9,h,z,1)
   arc(p,r*.42,a*1.45,D*.68,.02,bright,o*.95,h,z,1)
   for(let q=0;q<2;q++){
    const base=a*(q?-.75:.75)+q*P/4
    for(let s=0;s<4;s++){
     const b0=base+s*P/2,b1=b0+P/2
     line(pol(p,r*.66,b0,h,z),pol(p,r*.66,b1,h,z),.013,q?bright:midC,o*.9)
    }
   }
  }
  const tw=doom?.038:.016,sv=doom?.032:.014,ticks=doom?num:min(num,low?8:12)
  for(let j=0;j<ticks;j++){
   const b=a+j*D/ticks,u=pol(p,r*.84,b,h,z)
   line(u,pol(p,r*(j%3?(doom?1.028:.96):(doom?1.14:1.02)),b,h,z),tw,midC,o)
   if(!doom&&j%4===0){
    const sp=pol(p,r*1.04,b+.18,h,z)
    line(sp,pol(p,r*1.24,b+.44,h,z),.016,j%8?bright:rim,o*.92)
   }else if(j%3===0)line(pol(p,r*.78,b-.11,h,z),u,sv,bright,o*.9)
  }
 }
 function stream(key,p,side,reach,width,c,o,sink=0){
  let points=tails.get(key)
  if(!points)tails.set(key,points=[])
  const last=points[0]
  if(last&&(dt>.09||Math.hypot(last[0]-p[0],last[1]-p[1],last[2]-p[2])>1.18)){
   while(points.length)tailPool.push(points.pop())
  }
  for(let i=0;i<points.length;i++)points[i][3]+=dt
  while(points.length&&points[points.length-1][3]>.34)tailPool.push(points.pop())
  const node=points.length>=32?points.pop():tailPool.length?tailPool.pop():[0,0,0,0]
  node[0]=p[0];node[1]=p[1];node[2]=p[2];node[3]=0
  points.unshift(node)
  let i=0
  path(low?9:19,u=>{
   const age=min(.31,points.at(-1)[3])*u
   while(i+1<points.length&&points[i+1][3]<age)i++
   const a=points[i],b=points[i+1]||a,k=cl((age-a[3])/max(.001,b[3]-a[3]))
   return vec(mix(a[0],b[0],k)+side*u*(.14+.076*sin(12*u-t*10)),mix(a[1],b[1],k)-sink*u+.058*sin(9*u+t*5)*u,mix(a[2],b[2],k)+reach*u)
  },width,c,o,2)
 }
 function air(id,rigIn,x,y,z,lift,phase,lean,unit=0){
  if(lift<=.001||!rigIn)return
  const model=rigIn.model||rigIn
  model.root.updateWorldMatrix(true,true)
  const shade=id===20&&model.getVoid?.()
  const col=shade?0x020202:colors[id],alt=shade?0x181818:accents[id],floor=studio?-1.4:.078,boost=cl(lift*2.4)
  const p=[x,y,z],ground=[x,floor,studio?z:z-lift*3.19],root=joint(model.torso,0,.33)
  const scale=studio?.91:1.21,A=(unit?.67:1)*boost
  power=A
  if(!unit){
   if(prevId!==id||!wasAir)tails.clear()
   prevId=id;wasAir=lift
   if(phase<.29||phase>.78){
    let f=phase<.29?phase/.29:(1-phase)/.22
    if(!shade)burst(ground,1.36,f,col,1,17,.27)
   }
   if(!studio&&!quiet)for(let j=0;j<(low?9:19);j++){
    const u=frac(t*1.76+j*.617),s=j%2?1:-1,v=frac(j*.771)
    const b=[x+s*(1.33+v*1.38),y+.55+1.48*sin(j*9.1),-8+u*9]
    line(b,add(b,.12*s,-.11,1.53),.026+v*.018,j%4||shade?col:white,.69*pulse(u))
   }
  }
  for(let i=0;i<2;i++){
   const L=model.arms[i],s=L.s,hand=joint(L.center),foot=joint(L.foot,0,-.137,0),key=unit*32+i*8
   const wind=studio?-.77:.84
   if(id===20&&!quiet){
    const dark=model.getVoid?.(),edge=dark?0x121212:0xffb029
    stream(key,foot,s,wind*1.65,.16,dark?0x010101:gold,.95,1.51)
    stream(key+1,hand,s,wind*1.31,.075,edge,.84,.9)
    for(let j=0;j<3;j++){
     const u=frac(t*1.88+j/3)
     const at=add(foot,s*(.21+u*.36),-.18-.86*u,wind*u*1.4)
     line(at,add(at,s*.07,-.29,wind*.32),.059,edge,pulse(u))
    }
   }
   if(id===19){
    const end=add(foot,s*.23-lean*.26,-1.8*scale,wind*.91)
    path(11,u=>mid(foot,end,u),.223,0xff092a,1.03,2)
    stream(key,foot,s,wind*1.36,.13,0xff1941,.88,1.43)
    stream(key+1,hand,s,wind*.92,.085,red,.84,1.02)
    for(let j of sides)path(17,u=>add(mid(foot,end,u),.093*j*cos(u*9-t*14),0,.063*sin(u*8-t*14)),.064,red,.89,2)
    glint(foot,.36,red,1)
   }else if(id===2||id===10){
    const jet=id===2?0x28baff:green
    const exhaust=min((id===2?1.42:1.29)*scale,max(.12,foot[1]-floor))
    const tail=add(foot,-lean*.32+s*.17,-exhaust,wind*.51)
    const at=(u,rad,phi)=>{const b=t*16+u*11+phi,r=rad*(1-u*.66);return add(mid(foot,tail,u),r*cos(b),r*sin(b)*.51,r*sin(b)*.76)}
    if(id===10)path(13,u=>at(u,.022,1),.34,doomInk,.95,2)
    path(13,u=>mid(foot,tail,u),id===10?.18:.242,jet,1.04,2,8)
    line(foot,at(.59,.017,1),.075,id===10?0x18e072:white,1)
    for(let j=0;j<3;j++)path(18,u=>at(u,.123,D*j/3),.045,id===10&&j===2?doomInk:j===2?alt:jet,.86,2)
    for(let j=0;j<4;j++){
     let q=frac(t*2.61+j*.25)
     loop(at(q,.012,0),.09*(1-q)+.04,.027,id===10?doomInk:white,(1-q)*.79,.29,.84)
    }
    glint(foot,.35,jet,1.05)
    stream(key,foot,s,wind*1.29,.112,id===10?doomInk:jet,.86,.98*scale)
    if(id===2){stream(key+1,hand,s,wind*.86,.092,blue,.98,.69);glint(hand,.21,white)}
    else stream(key+1,hand,s,wind,.14,doomInk,.86,.22)
   }
   if(id===5&&!quiet&&!model.root.userData.corrupt){
    stream(key,hand,s,wind*1.15,.085,0xff9f2e,.9,.42)
    stream(key+1,foot,s,wind,.07,0xb41029,.85,.82)
    if(i===0){
     seal(ground,1.18,t*1.8,low?8:16,0xffad39,.72,0,1)
     for(let j=0;j<(low?2:3);j++){
      const age=frac(t*.94+j/(low?2:3)),angle=(j%2?-1:1)*t*2.9
      const center=add(root,0,-.48-age*.68,(studio?-.32:.39)+age*(studio?-1.16:1.48))
      const radius=.44+age*.59,energy=pulse(age)
      seal(center,radius,angle,low?8:14,0xffa539,energy*.83,.09,.38)
      arc(center,radius*1.06,-angle,3.9,.031,0xffecc0,energy*.94,.78,.12)
     }
    }
    arc(hand,.3,t*4*s,5.1,.045,gold,.88)
   }
   if(id===3){
    stream(key,hand,s,wind,.147,col,1,.36)
    for(let j=0;j<6;j++){
     const u=frac(t*1.73+j*.167)
     shard(add(root,s*(.75+.81*u),.66-1.97*u,wind*u),.073+.127*u,3*u+j,0x79a548,pulse(u))
    }
    if(phase>.53)path(15,u=>add(hand,s*.17*sin(u*8),u*1.93*scale,wind*u*.3),.195,alt,.92,2)
   }
   if(id===4){
    for(let j=0;j<4;j++){
     const v=s*(.13+.129*j),hue=storm[j]
     path(20,u=>add(foot,v*(.66+u)+s*.13*sin(5*u),-u*scale*2.22+.31*u*u,wind*1.37*u),.153,hue,.94,2)
    }
    if(!quiet){
     const end=add(foot,s*(.38+.14*sin(t*9)), -1.41*scale,wind*1.15)
     bolt(foot,end,.21,storm[0],.84,3+i,11,0x8f4104)
    }
    if(i===0){let m=model.hammer?joint(model.hammer):hand
     bolt(m,add(m,.57,2.54,-.15),.183,gold,.96,2,14,0x8f4104)
     glint(m,.63,0xffe256,1.19)}
    stream(key,hand,s,wind,.087,gold,.96,.24)
   }
   if(id===7||id===12||id===13){
    const sun=id===7,lunar=id===12
    let tip=add(root,s*(lunar?1.14:1.53),lunar?.28:.68+.24*sin(t*6),.09)
    if(model.wings?.[i])tip=sun?joint(model.wings[i],s*.54,1.27,0):joint(model.wings[i],s*1.57,.89,0)
    if(lunar)tip=hand
    const edge=sun?0xffc13e:lunar?0xc2f6ff:0xff183e
    stream(key,tip,s,wind*1.18,.149,edge,1,.7*scale)
    stream(key+1,add(tip,-.16*s,-.16,0),s,wind,.059,lunar?white:col,1,1.05*scale)
    if(lunar){
     for(let j=0;j<3;j++)path(27,u=>add(root,s*(.36+1.5*u),.16+.65*sin(P*u)-.81*u-j*.104,-.34+.35*u),.099-j*.014,edge,.9,1)
    }else for(let j=0;j<8;j++){
     const a=j/8,h=sin(t*6)*.12
     const base=add(root,s*(.37+a*.78),.24+a*.49,-.2)
     path(13,u=>add(base,s*(.83-.23*a)*u,h*u-.8*u+.47*a*u+.25*sin(P*u),u*.24),sun?.14:.079,edge,.79,2)
    }
    for(let j=0;j<6;j++){
     const u=frac(t*1.19+j/6)
     const pos=add(tip,s*(.17*sin(j*3)+.22*u),-u*(1.25+j*.086)*scale,u*wind*.72)
     if(lunar)arc(pos,.091,j+t*4,4.64,.045,edge,pulse(u))
     else shard(pos,.075+.092*frac(j*.63),t*3+j,edge,pulse(u))
    }
   }
   if(id===15){
    if(i===1){
     const mount=add(root,2.1*cos(P*phase),studio?2.41:6.7,studio?-.42:-6.2+phase*4.2)
     line(hand,mount,.052,white,1)
     path(39,u=>add(mid(hand,mount,u),.052*sin(u*82),.017*sin(63*u),.042*cos(u*82)),.029,blue,.97)
     for(let j=0;j<5;j++){let at=mid(hand,mount,.76);line(at,pol(mount,.56,j*D/5),.028,white,.9)}
     glint(hand,.34,white)
    }
    stream(key,foot,s,wind,.086,gold,.94,.38)
   }
   if(id===16){
    stream(key,hand,s,wind,.094,0xcf6aff,.9,.54)
    for(let j=0;j<3;j++){
     const at=u=>add(root,s*(.37+(1.12-.21*j)*sin(P*u)),1.24-2.96*u,.44*cos(P*2*u+j+t*2))
     path(30,at,.049,col,.62,1)
     const f=frac(t*.91+j*.33)
     let v=at(f)
     shard(v,.112+f*.06,t*5+j,0xb0d5ff,pulse(f))
     glint(v,.188,col,pulse(f))
    }
    for(let j=0;j<6;j++){
     const f=frac(t*.98+j/6),v=add(foot,s*(.19+f*.96),-.15-f*1.37,f*wind*.65)
     shard(v,.15,t*4+j,0x90b0d3,pulse(f),.49)
     if(j%3===1)bolt(foot,v,.092,col,pulse(f),j,9)
    }
   }
  }
  power=1
 }
 function travel(id,body,x,y,z,lift,phase,lean=0,unit=0){
  if(lift>.001)air(id,body,x,y,z,lift,phase,lean,unit)
  else if(wasAir&&!unit){
   if(!studio&&id===prevId)landings.push({x,id,age:0})
   wasAir=0;tails.clear()
  }
  if(unit)return
  for(let j=landings.length-1;j>=0;j--){
   const o=landings[j],u=(o.age+=dt)/(o.id===3?.69:.49)
   if(u>=1){landings.splice(j,1);continue}
   const at=[o.x,.078,0],r=(o.id===3?3.48:2.24)*ease(u)
   if(o.id===4)for(let j of sides)bolt(at,add(at,j*r,.062,.11),.14,gold,1-u,j,14,0x8f4104)
   if(o.id===2)for(let j of sides)path(17,h=>add(at,j*(.17+h*r),.12*pulse(h),.59*h),.111,blue,1-u,2)
   burst(at,r,u,accents[o.id],1-u*u,26,1.07)
   if(o.id===3)quake(at,r,u,colors[o.id],1-u)
  }
 }
 function quake(p,r,u,c,o){
  for(let j=0;j<13;j++){
   const a=D*j/13,d=r*(.62+.38*frac(.61*j))
   path(5,h=>pol(p,d*h,a+.072*sin(44*h+j),0,1),.053,c,o,2)
   const q=pol(p,d,a,0,1)
   shard(add(q,0,pulse(u)*(.46+.78*frac(.38*j))),(.08+.24*frac(j*.73))*(1-u*u),a+u*7,0x816256,o,.56,0x322537)
  }
 }
 function blade(p,r,a,span,c,o,wide=.22){
  let last,prev
  for(let j=0;j<=19;j++){
   const u=j/19,b=a+u*span
   const v=pol(p,r,b,1,.38),w=add(pol(p,r*(1-wide*pulse(u)),b,1,.38),0,0,.13*r*pulse(u))
   if(j){tri(last,prev,w,c,o*.63);tri(last,v,w,c,o*.63)}
   last=v;prev=w
  }
  arc(p,r,a,span,.09,c,o,1,.38,1)
  arc(p,r*1.065,a+.09,span*.71,.037,white,o*.69,1,.38)
  glint(last,.21,white,o)
 }
 function crest(p,r,num,spin,c,o,inner=.54){
  const at=j=>add(pol(p,j%2?r*inner:r,spin+P*j/num),0,0,j%2?.088*r:0)
  const peak=add(p,0,0,.24*r)
  for(let j=0;j<num*2;j++){
   const v=at(j),w=at(j+1)
   tri(peak,v,w,j%2?c:night,o*(j%2?.46:.64))
   line(v,w,.042,c,o)
  }
 }
 function cell(p,r,a,c,o,fill=.32){
  const peak=add(p,0,0,.29*r)
  for(let j=0;j<6;j++){
   const v=pol(p,r,j*D/6+a),b=pol(p,r,(j+1)*D/6+a)
   tri(peak,v,b,c,o*fill);line(v,b,.02+r*.05,c,o)
  }
 }
 function glyph(p,r,a,c,o){
  seal(p,r,a,24,c,o)
  for(let k=0;k<2;k++){
   for(let j=0;j<4;j++){
    let b=a*(k?1:-1)+j*P/2+k*.68
    line(pol(p,r*.8,b),pol(p,r*.8,b+P/2),.03,c,o)
   }
  }
  loop(p,r*.38,.034,c,o)
 }
 function web(p,r,spin,o){
  for(let j=0;j<10;j++){
   const a=spin+D*j/10
   line(p,pol(p,r,a),.039,white,o)
   for(let k=1;k<=4;k++)path(6,u=>pol(p,r*k*.24*(1-.136*pulse(u)),a+u*D/10),.026,k===4?white:blue,o)
  }
 }
 // Fit each interlocking link to the chord of a moving three-dimensional chain.
 function hellChain(curve,count,heat){
  let start=curve(0)
  for(let j=0;j<count;j++){
   const end=curve((j+1)/count),center=mid(start,end,.5)
   const dx=end[0]-start[0],dy=end[1]-start[1],dz=end[2]-start[2]
   const length=Math.hypot(dx,dy)||1
   const width=Math.min(.123,.32*Math.hypot(dx,dy,dz))*(j%2?.49:1)
   const link=u=>{
    const along=.68*cos(D*u),across=width*sin(D*u)
    return add(center,dx*along-dy/length*across,dy*along+dx/length*across,dz*along+across*(j%2?1:.17))
   }
   path(low?8:14,link,.048,0x321215,.98)
   path(low?8:14,link,.029,j%2?0xff9130:0xffd999,.9)
   if(!low)path(6,u=>link(.12+.37*u),.014,white,.91,1)
   if(j%4===1)flame(center,.21+.28*heat,j,.86*heat)
   start=end
  }
 }
 function flame(v,r,i,o){
  const d=r*(.84+.29*sin(9*t+i*4)),wave=u=>add(v,sin(u*8-t*8+i)*.137*u,d*u,.1*u)
  if(!quiet&&(!low||i%2===0))mist(wave(.39),r*.42,0xff4100+(i*37&255),o,d*.77,24)
  path(14,wave,.231*r,fire,o,2)
  path(9,u=>wave(u*.64),.11*r,gold,o,2)
  glint(v,.12,gold,o)
 }
 function clawFlurry(id,ult,phase,center,hand,aim,zoom){
  const violet=id===1
  const color=violet?0x9623ff:0xff790d,light=violet?0xefccff:0xffedac
  const lead=pulse(phase/.35)
  for(const side of sides){
   const palm=hand(side>0?1:0)
   for(let j=-1;j<=1;j++){
    const root=add(palm,j*.074,0,0)
    const tip=add(root,side*(.21+.14*lead),-.12+j*.07,(studio?1:-1)*(.22+.42*lead))
    path(6,t=>add(mid(root,tip,t),0,.05*sin(P*t)),.049,color,.45+.55*lead,2,10)
   }
   glint(palm,.34*lead,light,lead,side*phase*5)
  }
  const beats=clawSequence(id,ult)
  for(let j=0;j<beats.length;j++){
   const side=j%2?1:-1
   const [start,duration]=beats[j]
   const v=(phase-start)/duration
   if(v<=0||v>=1)continue
   const head=1-(1-cl(v*1.83))**2,tail=cl((v-.29)/.71)**1.6
   const weight=pulse(v)**.55
   const finish=ult&&j===beats.length-1
   const scale=(studio?1:Math.min(1.75,zoom))*(finish?1.16:1)
   const focus=studio?add(center,0,violet?-.22:-.38,.64):aim
   const pitch=violet?.34:.53+.14*cos(j*3.7)
   const reverse=ult&&j>=4?-1:1
   const bend=violet?.54:.21
   const tip=(u,k)=>{
    const x=(2*u-1)*(ult?1.52:1.28)
    const y=reverse*(-pitch*x+bend*sin(P*u)-.2)+k*.142
    return add(focus,scale*side*(x+k*.064),scale*y,scale*(.21*sin(P*u)+.043*k))
   }
   for(let k=-1;k<=1;k++){
    const edge=t=>tip(tail+(head-tail)*t,k)
    const width=scale*weight*(k?.079:.131)
    if(!low&&k===0)path(20,edge,width*2.55,color,.41*weight,1,8)
    path(low?12:22,edge,width*1.14,color,.98,1,10)
    if(!low)path(14,t=>add(edge(t),0,.042*scale,.017),width*.14,light,.84*weight,1)
   }
   const point=tip(head,0)
   glint(point,.37*scale*weight,light,weight,-side*pitch)
   const cross=pulse((v-.12)/.47)
   if(cross>.01){
    const hit=tip(.54,0)
    glint(hit,scale*(finish?1.16:.61)*cross,light,cross,side*.17)
    mist(hit,scale*.52,color,cross*.72,scale*.38,3)
   }
   for(let n=0;n<(low?4:9);n++){
    const a=n*2.4+j,d=scale*(.1+.54*v)*(.69+.34*cos(n*7))
    const origin=tip(head*(.64+.36*frac(n*.61)),0)
    const spark=t=>add(origin,side*d*t*cos(a),d*t*sin(a)-.17*v*v,t*.16)
    line(spark(.45),spark(1),.018*weight,n%2?light:color,weight)
   }
  }
  if(ult){
   const out=cl((phase-(violet?.42:.68))/(violet?.47:.29))
   if(!violet&&out>0&&out<1){
    const burstCenter=studio?add(center,0,-.38,.65):aim
    const age=cl((out-.23)/.77)
    for(let j=0;j<(low?9:19);j++){
     const angle=j*2.4,r=(studio?1.84:2.61)*(.4+.67*frac(j*.71))
     const width=pulse(age)
     const tip=pol(burstCenter,r*ease(age),angle,.73,.48)
     shard(tip,.17*width,angle+age*2,gold,width,.32,0x964300,white)
     path(5,t=>mid(tip,burstCenter,t*.54*(1-age)),.041*width,light,width,2)
    }
   }
   for(const side of sides){
    const root=add(center,0,-.65,-.33)
    arc(root,(.57+1.63*ease(out)),side*P/2+out,2.8,.089*(1-out),color,pulse(out),.24,.82)
   }
   if(violet&&out>0&&out<1){
    const floor=add(center,0,-1.04,0)
    const radius=(studio?2.14:3.45)*ease(out)
    for(let j=0;j<(low?8:16);j++){
     const a=j*2.4,weight=pulse(out)**.62
     const point=pol(floor,radius,a,.039,.81)
     const tip=add(point,.22*cos(a),weight*(.34+.74*frac(j*.619)),.22*sin(a))
     path(7,t=>mid(point,tip,t),.154*weight,color,.88,2,8)
     shard(tip,.136*weight,a+out*5,light,weight,.43,0x250537,color)
    }
    loop(floor,radius,.13*(1-out),color,pulse(out),.055,.83)
    loop(floor,radius*.92,.047*(1-out),light,pulse(out),.055,.83)
   }
  }
 }
 function slash(p,r,a,f,c,n=3){
  const v=pulse(f),cosA=cos(a),sinA=sin(a)
  if(v<.01)return
  for(let j=0;j<n;j++){
   function at(h){
    const d=(h-.5)*2*r,q=(j-(n-1)/2)*.104+.23*r*sin(h*P)
    return add(p,d*cosA-q*sinA,d*sinA+q*cosA,.22*pulse(h))
   }
   path(23,h=>at(h*ease(f*1.45)),.118,c,v,1)
   glint(at(ease(f*1.45)),.19,c,v)
  }
 }
 // A guard takes its silhouette from the material that protects the wearer.
 // Cast and sustain use the same local joints so the layer survives a lane change.
 function guardFX(id,p,f,c,alt,held=false){
  const q=held?1:ease(f*2.7),k=held?.61:pulse(f),a=t*2.3
  const from=rig?joint(rig.torso,0,.21):p
  const hand=j=>rig?joint(rig.arms[j].center):add(p,j?.67:-.67)
  const sideZ=studio?1:-1
  if(id===19){
   for(const j of sides)for(let m=0;m<5;m++){
    const u=add(from,j*(.44-.033*m),.18-m*.154,.24*sideZ)
    const v=add(u,j*.23,.094),w=add(v,-.03*j,-.145),z=add(u,0,-.113)
    tri(u,v,w,0x444659,.69);tri(u,w,z,0x161624,.81)
    line(u,v,.036,0xff2135,.93);line(w,z,.022,white,.79)
    if(!held||m===Math.floor(f*5))glint(v,.14,red,.87)
   }
   return
  }
  for(const s of sides){
   const grip=hand(s>0?1:0)
   switch(id){
   case 0:{
    // Shield ricochet stripes, with a central star that locks into position.
    const shield=rig?.disc?joint(rig.disc):grip
    for(let l=0;l<3;l++){
     const h=add(shield,0,l*.114-.11)
     path(12,u=>add(h,s*1.26*u*q,.44*u*u,u*sideZ*.14),.109,[red,white,blue][l],.87,2)
    }
    if(s>0){crest(add(from,0,.14,-.61),1.27*q,5,P/2,white,.87);glint(shield,.62,white)}
    break
   }
   case 1:
    for(let j=0;j<7;j++){
     const y=.74-j*.23,b=add(from,s*(.32+.32*(1-j/7)),y,.22*sideZ)
     const at=u=>add(b,s*(u*(.37+.39*k)-.26),-.49*u+.23*abs(sin(P*u)),.08)
     path(17,at,.083,c,.93,1);shard(at(q),.17,-1.27+s*.43,alt,.95,.52)
     if(j%2===0)line(at(.36),grip,.034,c,.8*k)
    }break
   case 2:
    // Plates follow chest, forearm and thigh rather than floating on a sphere.
    for(let j=0;j<13;j++){
     const v=frac(t*1.23-j*.106+1.8),d=j%3
     const b=j<7?add(from,s*(.16+.24*(j%2)),.48-j*.144,.33*sideZ):
      j<10?mid(grip,from,.17*(j-7)):add(from,s*.27,-.54-.19*(j-10),.22*sideZ)
     const h=add(b,s*(1-q)*(.43+d*.29),.44*(1-q)*sin(j*3),0)
     cell(h,.119+.036*sin(t*4+j),s*.51,c,.91,.21)
     if(d===0)path(8,u=>add(h,s*u*(.16+.15*v),.21*u,.01),.047,white,.79,2)
    }break
   case 3:
    for(let j=0;j<6;j++){
     const d=frac(f*1.9+j*.17),b=add(grip,s*.32*sin(j),-.32+j*.116)
     const at=u=>add(mid(b,from,u),s*.12*sin(18*u+j)*pulse(u),.11*sin(33*u)*pulse(u),sideZ*.32*u)
     path(23,at,.081,0x78ff2d,.81,1);glint(at(d),.22,green)
     shard(add(b,s*(1-d)*.47,d*.83),.127,j+a,0x91cd3b,pulse(d),.64)
    }break
   case 4:
    for(let j=0;j<4;j++){
     const h=add(from,s*(.82+j*.2),2.05,-.22),b=add(from,s*(.62+j*.26),-1.61,.12)
     bolt(h,b,.13+j*.035,j%2?c:white,.92,j+7*s,19)
     if(j<2)bolt(grip,mid(h,b,.44+j*.18),.09,white,.94,j,9)
    }
    arc(from,1.16,a*1.8,4.6,.052,c,.88,.24,-.18,1)
    loop(grip,.34,.034,white,.9)
    break
   case 5:
    glyph(grip,.46*q,a*(s>0?1:-1),0xff9f28,.95)
    glyph(add(from,0,.12,.38*sideZ),1.15*q,-a*.45,c,.72)
    break
   case 6:
    for(let j=0;j<9;j++){
     const v=frac(.13*t+j*.61),u=add(from,s*(.56+.29*sin(j*2+a)),1.29-2.58*v,.43*sin(j))
     const b=add(u,s*(.31+.43*q),.078*cos(j+a)),d=add(b,s*.16,-.18),e=add(u,.04,-.14)
     tri(u,b,d,red,.53);tri(u,d,e,0x8e0533,.85);line(u,b,.038,white,.92)
     line(d,add(d,.27*s,0),.044,red,.86)
    }
    arc(from,1.22,a*s,4.2,.048,c,.85,.3,-.2,1)
    break
   case 7:
    for(let j=0;j<11;j++){
     const d=frac(t*.61+j*.14),b=add(from,s*(.43+.11*j),-.76+.29*d,.09*sin(j))
     shard(b,(.81+.56*sin(.39*j))*q,P/2-.042*s*j,j%2?gold:alt,.85,.084,fire)
     glint(add(b,0,d*1.8),.17,white,pulse(d))
    }
    loop(from,1.18*q,.042,gold,.75)
    break
   case 8:
    for(let j=0;j<8;j++){
     const b=add(from,s*(.62+.81*frac(j*.618)),1.37-.36*j+.13*sin(t*3+j),-.34)
     const e=add(b,-s*.33,.21*cos(t+j))
     shard(b,.24+.15*k,s*.84,alt,.73,.47);line(e,b,.035,c,.91)
     if(j>0)line(b,add(b,s*(j%2?.19:-.21),.42),.049,c,.98)
    }
    arc(from,1.28,a*1.7*s,3.9,.042,alt,.82,.26,.3,1)
    break
   case 9:
    for(let j=0;j<6;j++){
     const b=add(from,s*(.72+.37*(1-q)),.97-.36*j,.16),d=add(b,.48*s,.08),e=add(b,s*.46,-.26),h=add(b,0,-.32)
     tri(b,d,e,0x8397ab,.91);tri(b,e,h,0x26313d,.9)
     line(b,d,.057,alt,.89);line(b,h,.095,fire,.97);line(e,h,.048,white,.79)
     shard(mid(b,e,.5),.071,.73,c,1,.7)
    }
    arc(from,1.14*q,-a*s,4.6,.046,fire,.82,.2,-.15,1)
    break
   case 11:
    for(let j=0;j<9;j++){
     const b=add(from,s*(.52+.49*frac(j*.67)),.43-j*.195,.31*cos(j))
     flame(b,(.45+.71*frac(j*.4))*q,j,.97)
     const v=frac(j*.618+t*1.31);line(b,add(b,s*v*.43,v*1.19),.031,gold,pulse(v))
    }
    loop(from,1.18*q,.046,fire,.86)
    break
   case 12:
    // Strips of linen cinch across the body from alternating shoulders.
    for(let j=0;j<5;j++){
     const at=u=>add(from,s*(1.66-2.18*u),.94-.36*j-.45*u+.18*sin(7*u+a+j)*(1-u),sideZ*(.45-.31*(1-u)))
     for(let l=0;l<14;l++){
      const b=at(l/14*q),e=at((l+1)/14*q),d=add(b,0,-.123),h=add(e,0,-.123)
      tri(b,e,d,0xd9edff,.68);tri(d,e,h,0x627da2,.72);line(b,e,.034,white,1)
     }
    }break
   case 13:
    for(let j=0;j<8;j++){
     const b=add(from,s*(.52+.14*cos(j)),.59-j*.212,.12)
     const h=add(b,s*(.42+.21*sin(j*.84+a))*q,(.92-.08*j)*q)
     const d=add(b,-s*.29,-.42,.09)
     tri(b,h,d,0x210819,.97);tri(b,h,add(h,-s*.15,-.38),0xa9173c,.91)
     line(h,d,.062,red,1);line(b,h,.057,c,.9)
    }break
   case 14:
    for(let j=0;j<8;j++){
     const at=u=>add(from,s*(1.54*(1-u)+.13*sin(8*u+a+j)),.88-j*.24+.27*sin(6*u+j+a),.57*sideZ*u)
     path(24,at,.219,0x0e082b,.95,1)
     path(24,u=>add(at(u),.012,.064),.047,j%2?alt:blue,.92,1)
     const v=frac(t*1.65+j*.63);shard(at(v),.156,s*.22,white,pulse(v))
    }break
   case 16:
    // Deflected pieces of steel form two open, moving banks under opposing poles.
    for(let j=0;j<9;j++){
     const v=frac(t*.76+j/9),at=u=>add(from,s*(.63+.78*sin(P*u)),1.56-3.17*u,.27*cos(5*u+a))
     const b=at(v)
     if(j<3)path(21,u=>add(at(u),s*j*.11,0,.09*j),.043,c,.71,1)
     shard(b,.162+.14*q,a+j*1.27,0xc2d8ed,.95,.46,0x383954)
     if(j%3===1)bolt(grip,b,.084,c,.73,j,8)
    }break
   case 17:
    // Three cuts knit shut, advancing from each end.
    for(let j=-1;j<=1;j++){
     const at=u=>add(from,s*(.24+u*.53),.168*j-.29+.54*u,.39*sideZ)
     const heal=cl((f-.083*(j+1))*1.44),b=at(heal)
     path(18,u=>at(heal+(1-heal)*u),.064,red,.83,1)
     line(at(0),b,.047,green,1-heal*.83);glint(b,.18,white,.87)
     for(let l=1;l<11;l++){
      let u=l/11,h=at(u),d=.057*pulse(cl((f-u*.26)*1.45))
      line(add(h,-s*d,d),add(h,s*d,-d),.038,green,.94)
     }
    }break
   }
  }
 }
 // Points are attached to the non-spinning wheel hubs. Aim the exhaust backwards
 // in bike coordinates so that the rear tyre leads its trail during a lane change.
 function inferno(lean){
  const bike=rig.bike
  if(!bike?.chassis.visible)return
  const load=cl(bike.chassis.scale.x*1.5)
  const clock=t*(quiet?1:1.1)
  for(let i=0;i<2;i++){
   const hub=bike.hubs[i],rear=i===0,n=low?14:25
   // Hub is turned 90 degrees around Y. X is longitudinal and Z is lateral.
   const at=(x,y,z)=>joint(hub,x,y,z)
   const ground=at(0,-.466,0)
   glint(ground,.56*load,gold,.97*load)
   for(let side of sides){
    const ringAt=u=>at(.458*cos(u*D),.458*sin(u*D),.106*side)
    path(32,ringAt,.088,fire,.8*load)
    path(31,ringAt,.027,0xffde66,.78*load)
    for(let j=0;j<(low?6:9);j++){
     const b=frac(.91*clock+j/(low?6:9))*D
     const start=ringAt(b),heat=.64+.32*sin(clock*33+j*7)
     const end=add(start,0,.15*heat,0)
     const wisp=u=>mid(end,at(.48*cos(b)+(.15+.28*heat)*u,.48*sin(b)+.34*u*heat,.09*side+.04*sin(9*u+b)),u)
     path(5,wisp,.078,fire,.91*load,2)
    }
    const len=rear?(studio?1.05:2.94):1.72
    const wake=u=>at(len*u,-.456+.034*sin(17*u-29*clock)*u,.068*side+u*(.23*side-.76*lean))
    path(22,wake,.159,fire,.86*load,2)
    path(15,u=>wake(.7*u),.062,0xffd943,load,2)
    if(rear)for(let n=0;n<(low?5:9);n++){
     const u=frac(clock*2.23+n*.382),loc=wake(u)
     path(7,v=>add(loc,side*(.02*sin(v*7+clock*17)+.097*v),v*(.19+.34*sin(3*u)),(studio?-.31:.38)*v),.138,fire,(1-u)*load,2)
    }
   }
   for(let j=0;j<n;j++){
    const side=j%2?1:-1,r=frac((i+1)*.13+j*.618),u=frac(clock*(1.85+r*2)+j*.733+i*.28)
    const arc=h=>at(.12+h*(.57+r*(rear?1.67:.84)),-.454+h*(1-h)*(.47+1.49*frac(13*r))+.022*h,side*(.068+h*(.15+.93*r))-.52*lean*h)
    const spark=arc(u),o=(1-u*u)*load
    line(arc(max(0,u-.069)),spark,j%4?.024:.042,j%3?gold:fire,o)
    if(!(j%4))glint(spark,.087,0xffd661,o)
   }
  }
  if(!studio&&!quiet)for(let j=0;j<16;j++){
   const u=frac(t*1.98+j*.619),s=j%2?1:-1
   const q=add(joint(rig.root),s*(1.65+1.54*frac(.32*j)),-.95+1.68*frac(j*.13),-11+14*u)
   line(q,add(q,0,0,1.6+u*.71),.039,j%4?fire:gold,.58*pulse(u)*load)
  }
 }
 // Seeded world particles use the existing batch and leave the running lanes clear.
 const climate=[0x52ffae,0xd4f6ff,0xff7822,0xd694ff,0xc4ff65,0x69dcff,0xff5331,0x6bffee,0xffce81,0xa7c8ff]
 function weather(world,road,clock){
  if(quiet||world<0||world>=climate.length||n>cap-2400)return
  const color=climate[world],previous=power
  power=.86
  for(let j=0;j<(low?18:48);j++){
   const side=j%2?1:-1,seed=j*2.39996,v=frac(j*.618+clock*(world===5?.86:.17))
   const z=-42+42*frac((road+j*11.77)/42),x=side*(2.9+3.9*frac(j*.73)+.42*sin(clock+seed))
   const fall=world===1||world===5||world===6||world===8
   const y=.14+(fall?1-v:v)*(world===8?2:6.5),p=vec(x,y,z)
   const o=pulse(v)*cl(-z*.45)*cl((z+42)*.16)
   if(world===1||world===5)line(p,add(p,world===1?.09:.035,world===1?.16:.65,-.12),.042,color,o)
   else if(world===6||world===8)shard(p,world===6?.152:.073,clock*3+seed,color,o,.48,0x9f3714)
   else if(world===2||world===9){
    line(p,add(p,.09*sin(seed),-.24,-.26),.054,color,o)
    if(j%3===0)glint(p,.18,color,o,seed)
   }else if(world===7)arc(p,.05+.079*v,seed+clock,4.6,.024,color,o)
   else if(world===3)glint(p,.11+.13*v,color,o,seed+clock)
   else{
    mist(p,.17,color,o*.33)
    line(p,add(p,.022,.066),.062,white,o)
   }
  }
  power=previous
 }
 function moving(id,body,lean,fly,dash,land,armour,stride,age,slot){
  if(!rig)return
  if(id===22&&rig.danger){
   const p=joint(rig.head)
   for(let j=0;j<9;j++){
    const a=.08+j*.37
    path(6,u=>pol(p,.23+.27*u,a+.055*sin(12*u)),.028,white,.98,1)
   }
  }
  if(id===22&&rig.net)for(const d of sides)loop(joint(rig.torso,0,.35,.55),.66+d*.06,.025,white,.74)
  if(id===22&&rig.ammo)for(let n=0;n<rig.ammo;n++){
   const p=joint(rig.arms[0].el,0,-.18-.07*n,-.139)
   loop(p,.049,.015,white,.91)
   glint(p,.061,0x8fdfff,.74)
  }
  if(id===23){
   const focus=rig.focus||0,half=.155-.09*focus
   const slit=joint(rig.head,0,.037,.224)
   line(joint(rig.head,-half,.036,.224),joint(rig.head,half,.036,.224),.023,red,.94)
   glint(slit,.09+.09*focus,red,.85)
  }
  if(id===11&&rig.bike?.chassis.visible)inferno(lean)
  if(id===16){
   const clock=quiet?0:t
   const foot=rig.root.position
   const base=[foot.x,studio?-1.42:max(.065,foot.y-1.24),foot.z]
   const radius=studio?1.04:.86
   for(const side of sides){
    const angle=side*clock*1.8
    arc(base,radius,angle,4.85,.033,0xb457ff,.92,.04,1)
    arc(base,radius*.81,-angle,3.57,.018,0xf3caff,.92,.04,1)
    const palm=joint(rig.arms[side>0?1:0].center)
    for(let j=0;j<(low?4:8);j++){
     const orbit=angle+j*2.4
     const chip=pol(base,radius,orbit,.1,1)
     shard(chip,.064,orbit,0xc8c4dd,.89,.46,0x2c1242)
     if(!quiet&&j<2){
      const outside=pol(palm,.46+.1*sin(orbit),orbit+j*1.18)
      bolt(pol(palm,.34,orbit-.41),outside,.064,0xbd6aff,.84,j,6,0x401072,.57)
     }
    }
   }
  }
  const c=colors[id],alt=accents[id],p=joint(rig.torso,0,.21)
  if(id===21&&rig.staff){
   deck.reserve(rig,t,studio,quiet)
   const tip=joint(rig.staff,0,1.23)
   const base=joint(rig.staff,0,-1.23)
   const energy=quiet?.3:.51+.21*cos(t*5)
   glint(tip,.092,c,energy)
   glint(base,.092,c,energy)
   if(!quiet&&(dash||Math.abs(lean)>.22)){
    for(const end of [tip,base]){
     path(9,h=>add(end,-lean*h*.59,.061*sin(h*7+stride),h*(studio?-1:1)*.93),.036,c,.81,1)
    }
   }
  }
  if(armour>0&&id!==5&&id!==10&&!(id===20&&rig.getVoid?.())&&(slot!==1||age>.68)){
   power=.52*cl(armour*4)*(slot===1?cl((age-.68)/.22):1);guardFX(id,p,frac(t*.58),c,alt,true);power=1
  }
  const cutting=slot===0||slot===3,q=cutting?pulse(age/(slot===3?1.19:.61)):0
  const sprint=studio?0:max(abs(lean),cl(dash*3),land)
  if(id===20){
   const voidOn=rig?.getVoid?.()
   if(!quiet){
    const col=voidOn?0x010101:gold,edge=voidOn?0x171717:0xfff1a8
    for(let j=0;j<4;j++){
     const u=frac(t*2.1+j*.25),pos=joint(rig.torso,-.39+.26*j,1.25-.5*j,-.22)
     const qv=add(pos,0,sin(t*4+j)*.06,studio?-.32:1.05)
     if(voidOn)line(pos,add(pos,-lean*.15,-.2*u,studio?-.38:.95*u),.042,j%2?0x010101:edge,(1-u)*.62)
     else line(pos,qv,.032,j%2?col:edge,(1-u)*.52)
    }
   }
  }
  for(const [j,L] of rig.arms.entries()){
   const foot=joint(L.foot,0,-.113),hand=joint(L.center),s=L.s
   const cursed=id===5&&rig.root.userData.corrupt
   if(cursed||id===20&&rig.getVoid?.()){
    const band=cursed?12:18
    mist(add(hand,0,.07,.088),cursed?.265:.31,0x020037+j*105,.94,.37,band)
    if(!quiet){
     const shoulder=joint(L.a)
     for(let n=0;n<(low?2:4);n++){
      const u=frac(t*.54+n*.25+j*.41)
      const center=add(shoulder,s*(.08+u*.38+.084*sin(u*7+n)),u*.92-.32,studio?-.21:.08)
      mist(center,.21+.13*u,0x020003+39*n,.82*pulse(u),.46,band)
     }
    }
    if(!cursed&&armour>0)for(let n=0;n<3;n++){
     const strand=u=>add(p,s*(.33+.47*pulse(u)+.092*sin(12*u+t*4+n)),1.83*u-.76,.44*cos(P*u+n*2+t))
     path(19,strand,.119,0x010101,cl(armour*4),1)
    }
   }
   if(id===10&&!quiet){
    const elbow=joint(L.el),trail=mid(hand,elbow,.53)
    const front=studio?.092:.165,spread=studio?1:1.18
    mist(add(trail,0,.045,front),.26*spread,0x020099-j*74,.96,.315*spread,15)
    mist(add(hand,-.08*lean,.107,front),.35*spread,0x020047+j*104,1,.48*spread,15)
    mist(add(hand,0,.016,front*1.32),.22,0x02009e-j*76,.76,.24,15)
   }
   if(id===2&&!fly&&!studio){
    const u=max(0,s*cos(stride-.41))
    line(foot,add(foot,s*.07,-.13*u,.12+.39*u),.096,blue,u)
    glint(foot,.18,blue,u)
   }
   if(!studio&&sprint>.06&&!fly&&!(id===11&&dash)){
    const n=low?4:8
    for(let l=0;l<n;l++){
     const u=frac(t*2.7+l/n),b=add(foot,u*(s*.39-lean*.82),u*.27*sin(l*4),u*(dash?2.54:1.35))
     if(id===11)flame(b,.57,l,sprint*(1-u))
     else if([3,9,6].includes(id))shard(b,.148*(1-u),t*7+l,alt,sprint,.62)
     else if(id===4&&l===1)bolt(foot,b,.1,c,sprint,l,9,0x8f4104)
     else line(b,add(b,-lean*.16,.04,.28),.049,l%3?c:alt,sprint*(1-u))
    }
   }
   const amount=max(q,sprint*.81)
   if(amount>.015&&!quiet){
    const trails=id===1?L.fingers.map(o=>joint(o.tip,0,-.09,.02)):id===17?L.claws.map(o=>joint(o.end)):id===4&&j===0?[joint(rig.hammer,0,.38)]:[hand]
    for(let m=0;m<trails.length;m++)stream(117+j*5+m,trails[m],s,studio?-.49:1.27,.078*amount,id===17?white:cursed?0x8219f0:c,amount,.14)
   }else for(let m=0;m<4;m++)tails.delete(117+j*5+m)
  }
 }
 function beam(p,q,c,o,f,size,a=0){
  const end=mid(p,q,ease(f*3.4))
  const punch=quiet?0:pulse((f-.16)/.39)
  const width=size*(studio?1.22:1.56)*(1+.47*punch)
  path(12,u=>mid(p,end,u),width,c,o,0,8)
  if(!quiet&&punch>.01){
   const distance=cl((f-.16)/.39)
   const front=mid(p,end,ease(distance))
   glint(front,width*2.4,c,o*punch,a)
   if(size>=.14)burst(end,width*4.8,distance,c,o,low?6:12,.17)
  }
  for(let j of sides){
   path(27,h=>{
    const b=h*16-t*11+a,amp=pulse(h)*width*j
    return add(mid(p,end,h),amp*cos(b),amp*sin(b),0)
   },size*.17+.023,j>0?white:c,o,1)
  }
  for(let j=0;j<4;j++){
   const u=frac(f*2.2+j*.25)
   let off=v=>pol(mid(p,end,v),size*(.8+.67*v),a+j*1.57+t*6,.76,.6)
   line(off(max(0,u-.21)),off(u),.067,c,o*pulse(u))
  }
  glint(p,.54,c,o);glint(end,.58+size,c,o)
 }
 // Split a cast into anticipation, release and the point of arrival. Use a
 // predictable preview endpoint when the player is looking at the front.
 // Follow the casting hand during anticipation, then move the motif to the hit.
 // All strokes share the existing dynamic buffers and depth ordering.
 const customArt=techniqueArt({add,mid,pol,path,tri,line,glint,shard})
 const release=releaseEffects({add,pol,line,path,tri,glint})
 const trace=strokeHistory({add,mid,path,line,tri})
 function releaseAtJoints(cast,phase){
  if(quiet||!rig?.arms||phase>=.96)return
  const hand=index=>joint(rig.arms[index].center)
  const foot=side=>joint(rig.arms[side>0?1:0].foot,0,-.1)
  // The push-off and the answering foot land on separate beats. Keep the
  // sole accents attached to the animated boots, including airborne casts.
  if(phase>.12&&phase<.71){
   const [rim,...types]=castProfile(cast.id,cast.dark,cast.abyss)
   const type=types[cast.i]
   const heavy=type==='wave'||type==='fracture'
   const sharp=type==='claw'||type==='bolt'||type==='jet'
   const lead=[4,11,13,16].includes(cast.id)?-1:1
   for(const side of sides){
    const u=(phase-(side===lead?.12:.31))/.4
    if(u<=0||u>=1)continue
    const lift=pulse(u),shoe=foot(side)
    const radius=(heavy?.52:sharp?.33:.26)*(cast.i===2?1.27:1)*(.36+u)
    if(sharp){
     const heel=add(shoe,side*.08)
     const tail=add(heel,side*radius,.17*lift,studio?-.37:.37)
     path(6,h=>add(mid(heel,tail,h),0,-.085*pulse(h)),.045,rim,lift*.83,2)
    }else{
     arc(shoe,radius,side*1.57+u,heavy?3.8:2.48,.037,cast.c,.82*lift,.16,1)
     if(!low)arc(shoe,radius*.74,side*1.57+u+.37,1.57,.019,rim,lift,.16,1)
    }
   }
  }
  if(cast.id>=22)return
  // At contact open a cut of light around the casting joint. Keep it off the aim line.
  if(phase>.14&&phase<.62){
   const {id,i,dark,abyss,charged,finisher}=cast
   const [rim,...motifs]=castProfile(id,dark,abyss)
   const motif=motifs[i],u=(phase-.14)/.48
   const pop=pulse(u),spread=(i===3?.76:i===1?.46:.37)*(charged||finisher?1.32:1)
   const origin=i===2?mid(foot(-1),foot(1),.5):i===1||i===3?joint(rig.torso,0,.24):hand(id===4?0:1)
   const curved=['spiral','web','disc','wave','knot','tendril'].includes(motif)
   const count=low?3:motif==='star'?5:motif==='claw'?3:6
   for(let k=0;k<count;k++){
    const a=k*D/count+id*.37+(curved?u*1.6:0)
    const r=spread*(.26+u*1.28)
    const tip=pol(origin,r,a,i===2?.15:1,i===2?1:.24)
    if(curved){
     path(6,h=>pol(origin,r*(.78+.22*h),a+h*pop*4.4/count,i===2?.15:1,i===2?1:.24),.043*pop,cast.c,.95,1)
     shard(tip,.087*pop,a,rim,.89)
    }else{
     const base=mid(origin,tip,1-.72*pop)
     const left=pol(base,.048*pop,a+P/2)
     const right=pol(base,.048*pop,a-P/2)
     tri(left,right,tip,cast.c,.87)
     line(left,tip,.026*pop,rim,1)
    }
   }
  }
  trace(cast,phase,dt,hand,foot,low,studio)
  const custom=customArt(cast,phase,hand,foot,joint(rig.torso,0,.42,.18),low,studio)
  if(phase<.75)release(cast,phase,hand,foot,low,studio,custom)
 }
 const accentsForCast=castDetails({doomRune,add,mid,pol,path,line,loop,arc,glint,tri,shard,cell,crest,bolt,seal})
 const signature=powerSignatures({add,mid,pol,path,line,loop,arc,glint,tri,shard,bolt,mist})
 const feedback=runnerFeedback({add,mid,pol,path,line,loop,arc,bolt,glint,shard,cell,joint,
  hammerRunes:(p,k,back)=>inscribe(add(p,0,0,-.2),.6+.024*abs(p[2]),back?.69:.22+.28*k,0,low,quiet)
 })
 const rosterSignature=rosterSignatures({add,mid,path,line,loop,arc,tri,bolt,mist,shard,hellChain})
 const trails=ultimateTrails({add,mid,pol,path,shard,glint,bolt,mist})
 const inscribe=thunderRunes({add,pol,path,line,glint})
 const nightStrike=midnightImpact({add,pol,path,glint,shard,mist})
 // Mark the collision lane throughout wind-up; the leading edge arrives at contact.
 function hostile(id,slot,actor,x,phase,color,clock,primary,origin){
  const hand=j=>joint(actor.arms?.[j]?.center||actor.hand||actor.root)
  const port=id===4||id===11||id===13||id===16?0:1
  const palm=id===23?joint(actor.head,0,.035,.224):hand(primary?port:1-port)
  if(id<22&&primary&&!quiet&&phase<.84){
   const chest=joint(actor.torso,0,.42,.21),foot=side=>joint(actor.arms[side>0?1:0].foot)
   const ground=mid(foot(-1),foot(1),.5)
   const hammer=id===4&&actor.hammer?.visible?joint(actor.hammer,0,.4):null
   const dest=add(palm,(x-palm[0])*.24,-.59,2.35)
   const previous=power
   power=.84*cl(phase*8)*cl((.84-phase)*4)
   accentsForCast({id,i:slot,c:color,key:origin.key},chest,ground,dest,hand,foot,chest,joint(actor.head),phase,0,true,false,false,hammer)
   power=previous
  }
  // Persist the release point while the caster moves away from the shot.
  if(phase>=.32&&!origin.point)origin.point=palm.slice()
  const start=origin.point||palm,goal=[x,1,0],hot=0xff4017
  const fire=cl((phase-.32)/.68),wind=cl(phase*4),spin=quiet?0:clock*4
  const arcHeight=[.58,1.24,.16,2.25][slot]
  const at=u=>add(mid(start,goal,u),sin(P*u)*(slot===2?.65:0),arcHeight*pulse(u))
  const marker=[x,.105,0]
  for(const side of sides){
   const edge=add(marker,side*.87)
   line(add(edge,0,0,-8),add(edge,0,0,1),.065,hot,.84)
   for(let j=0;j<3;j++){
    const v=add(marker,0,0,-j*2.36-.18+fire*1.1)
    line(v,add(v,.59*side,0,-.84),.085,hot,.88)
   }
  }
  loop(marker,.82,.09,hot,1,0,1)
  loop(marker,.78*(1-fire)+.07,.07,white,.84,0,1)
  if(id===23){
   // A sustained optical discharge follows the moving visor, but the warning
   // and the collision lane stay fixed even as the player changes lanes.
   const ruby=0xff1035,front=mid(palm,goal,fire)
   glint(palm,.16+.28*wind,ruby,.9)
   if(!fire)return
   const beam=(to,width)=>{
    opticRay(palm,to,width*1.83,.98,slot===3)
   }
   if(slot===1){
    const bank=[x>0?-2.9:2.9,2.9,-6]
    const b=mid(palm,bank,cl(fire*2))
    beam(b,.142)
    if(fire>.5){
     const tip=mid(bank,goal,fire*2-1)
     glint(bank,.51,ruby,.97)
     opticRay(bank,tip,.25,.96)
    }
   }else{
    if(slot===3)for(const side of sides){
     const edge=add(front,.73*fire*side,.11*side)
     tri(palm,front,edge,ruby,.58)
     beam(edge,.086)
    }
    beam(front,slot===3?.3:slot===2?.212:.133)
    if(slot===2)loop(front,.58*fire,.037,ruby,.89,.21,1)
    glint(front,.29,ruby,1)
   }
   return
  }
  if(id===22){
   const ice=0xc4edff
   const tip=slot===2?at(fire):mid(start,goal,fire)
   const spokeCount=low?6:10
   for(let j=0;j<2;j++){
    const from=joint(actor.arms[j].wrist,0,-.04,.085)
    glint(from,.14*wind,ice,.93)
    if(!fire)continue
    const anchor=slot===2?add(start,0,2.9,-1):tip
    const cord=u=>add(mid(from,anchor,u),.034*sin(u*42+spin)*pulse(u),-.22*pulse(u)*(1-fire))
    path(24,cord,.058,0x264476,1)
    path(24,cord,.026,white,1)
    if(slot===2)line(joint(actor.arms[j].foot),tip,.04,ice,.94)
   }
   if(!fire)return
   const radius=(slot===1?.84:slot===3?.72:.43)*(.44+.56*fire)
   for(let n=0;n<spokeCount;n++)line(tip,pol(tip,radius,n*D/spokeCount),.022,white,.91)
   for(let j=1;j<=3;j++)path(3*spokeCount,u=>pol(tip,radius*j/3*(.925+.075*cos(D*u*spokeCount)),D*u),.019,ice,.95)
   glint(tip,.29,white,.82)
   return
  }
  if(phase<.45){
   const r=.18+.59*wind
   arc(start,r,spin,5.7,.12,color,wind)
   glint(start,r*1.45,color,wind,spin)
   for(let j=0;j<6;j++)line(pol(start,r+.58,j*D/6+spin),pol(start,r,j*D/6+spin),.075,color,wind)
  }
  if(!fire)return
  const end=at(fire),tail=u=>at(fire*(1-u*.68))
  const width=slot===3?.72:.47
  path(20,tail,width,0x060513,.96,2)
  path(20,tail,width*.68,color,1,2)
  path(20,tail,width*.19,white,.82,2)
  for(const side of sides){
   const curl=u=>pol(tail(u),(.12+.23*u)*side,spin+u*7)
   path(12,curl,.073,color,1,2)
   arc(end,width*.72,spin+side*P/2,2.75,.129,color,1)
  }
  glint(end,width*1.75,color,1,spin)
  if(id===4||id===8||id===16)bolt(tail(1),end,.28,color,1,id,14,id===4?0x8f4104:0x1d0868)
  if(id===10)path(20,tail,.27,doomInk,.91,2)
  if(slot===0)loop(end,.18,.11,white,1)
  if(slot===1)glyph(end,.38,-spin,color,1)
  if(slot===2)for(const sign of sides)path(14,u=>add(tail(u),sign*.34*sin(P*u),.25*cos(7*u)),.099,color,1,2)
  if(slot===3)for(let j=0;j<6;j++)shard(pol(end,.5,spin+j*D/6),.24,spin+j*D/6,color,1)
 }
 // Secondary targets and Doombots use the same moving ink as the main cast.
 function arcaneRay(from,to,amount,seed){
  const origin=vec(from.x,from.y,from.z),end=vec(to.x,to.y,to.z)
  bolt(origin,end,quiet?.09:.43,0xffc14e,amount,seed+19,low?13:21,0xa33708,quiet?1:1.72)
 }
 function doomRay(from,to,amount,seed){
  const origin=vec(from.x,from.y,from.z),end=vec(to.x,to.y,to.z)
  const arc=u=>add(mid(origin,end,u),.13*sin(14*u+seed+t*7)*pulse(u),.11*cos(8*u-seed-t*5)*pulse(u))
  path(26,arc,.45*amount,doomInk,amount,1)
  if(!quiet)path(20,arc,.098*amount,0x21ed74,amount*.84,1,8)
  for(let j=0;j<(low?3:5);j++){
   const u=frac(t*1.72+j*.2+seed*.13),q=arc(u),r=(.24+.34*u)*amount
   mist(q,r,0x040003+17*j,amount,r*1.4,9)
   mist(q,r*.64,0x020011+33*j,amount,r*.82,6)
  }
 }
 function skill(s,x,y,strength,road=0){
  const previous=power
  chromatic=s.id!==10&&!quiet
  renderCast(s,x,y,strength,road)
  chromatic=false
  power=previous
 }
 const deck=kineticDeck({add,mid,pol,tri,line,path,glint,shard,joint,arc,mist})

 function classicCast(s,f,road){
  const {id,i,target}=s
  const reach=cl((f-.16)/.2),strike=cl((f-.34)/.53),fade=cl((.98-f)*3)
  const eye=joint(rig.head,0,.037,.227)
  const points=s.trace?.points||[]
  const point=p=>[p.x,p.y,p.boss?p.z:min(-.45,road-p.at)]
  const final=points.at(-1)
  const end=studio?add(eye,1.46,i===2?-2.14:i===3?.04:-.32,.89):
   final?point(final):[target.x,target.y,target.z]
  const palm=j=>joint(rig.arms[j].wrist,0,-.04,.085)
  const ice=0xb6e6ff,ruby=0xff062d
  const source=id===23?eye:palm(1)
  if(rig.castLight){
   rig.castLight.emitter.set(...source,fade*(.36+reach)*(quiet?.32:1.4))
   rig.castLight.radiance.setHex(id===23?ruby:ice)
  }
  if(id===22){
   const thread=(a,b,w=.029)=>{
    const slack=i===2?1-.79*cl(f*11):1
    const curve=u=>add(mid(a,b,u),.039*slack*sin(39*u+12*f)*pulse(u),-.16*slack*pulse(u)*(1-reach),.04*slack*cos(u*36)*pulse(u))
    path(22,curve,w*1.9,0x325775,fade)
    path(22,curve,w,white,fade)
   }
   const net=(p,r)=>{
    const cup=(u,a)=>add(pol(p,r*u,a),0,0,r*u*u*(studio?-.49:.49)+r*u*.14*sin(2*a+f*5))
    for(let j=0;j<10;j++)path(6,u=>cup(u,j*D/10),.018,white,fade)
    for(let j=1;j<=4;j++)path(40,u=>cup(j/4*(.93+.07*cos(u*D*10)),D*u),.019,ice,fade)
   }
   for(let j=0;j<2;j++){
    if(rig.oneHand&&i===2&&j)continue
    const h=palm(rig.oneHand&&i!==2?1:j),d=j?1:-1
    glint(h,.12+.13*pulse(f),ice,fade)
    if(i===2){
     // A web stays fixed to scenery while the road moves under the runner.
     const time=cl((s.clock??s.age)/s.life)
     const anchor=studio?[.87,2.36,.28]:[s.x+(s.x>0?-1.9:1.9),6.65,-12+road-s.road]
     const hold=cl((time-.105-.039*j)*7.4)*cl((.92-time)*9)
     const pin=mid(h,anchor,hold)
     if(hold){
      thread(h,pin,.036)
      if((j||rig.oneHand)&&hold===1)net(pin,.16)
     }
     for(let foot=j;foot<=(rig.oneHand?1:j);foot++){
      const heel=joint(rig.arms[foot].foot,0,0,.26)
      path(14,u=>add(heel,(foot?1:-1)*u*.36,.59*u*u,-u*1.52),.085,ice,pulse(f),1)
      glint(heel,.39*pulse(strike),white)
     }
    }else if(i===3){
     const pin=add(eye,d*1.32,-.27,studio?.38:-3)
     thread(h,pin)
     const ball=mid(add(eye,0,-.83,.23),studio?add(eye,.97,-.66,1):end,cl((f-.29)/.13))
     thread(pin,ball)
     if(j){
      net(ball,.22+.21*reach)
      const shots=studio?3:s.trace?.ammo||0
      for(let n=0;n<shots;n++){
       const knot=pol(ball,.13,f*7+n*D/3)
       glint(knot,.119,ice,fade)
       loop(knot,.079,.021,white,fade)
      }
     }
    }else{
     const dest=i===1?add(eye,0,-.53,studio?.64:-1.7):studio?add(eye,d*1.16,-.73+j*.38,.7):points[j]?point(points[j]):add(end,0,0,points.length?0:-j*4)

     const tip=mid(h,dest,cl((f-.07*j)*3.6))
     thread(h,tip)
     if(i===0||j)net(tip,reach*(i===1?.91:.38))
    }
   }
   return
  }
  const beam=(a,b,w)=>opticRay(a,b,w*(studio?1:1.24),fade)
  const impact=cl((f-.36)/.43)
  const contact=(p,size)=>{
   if(!impact||impact>=1)return
   const r=size*(.17+Math.sqrt(impact)),o=fade*(1-impact)
   glint(p,r*.93,0xffedd4,o,.22)
   for(const sign of sides)arc(p,r,sign*P/2+impact,2.36,.048,0xff6932,o,.92,.25)
   if(!low)burst(p,size*1.42,impact,0xffab4b,o,13,.33)
  }
  glint(eye,.18+.31*reach,ruby,fade)
  line(add(eye,-.34),add(eye,.34),.027,0xffdcc0,fade)
  if(!reach)return
  const tip=mid(eye,end,reach)
  if(i===1){
   let last=eye
   for(let j=0;j<4;j++){
    const row=s.trace?.rows?.[j]??points.find(p=>p.index===j)?.at
    const lane=s.trace?.path?.[j].b??[0,1,0,-1][j]
    const hit=points.find(p=>!p.boss&&p.index===j)
    const p=studio?add(eye,(j%2?-1:1)*1.21,-.52*j-.15,.48+j*.143):
     hit?point(hit):[2*lane,1.22,row===undefined?last[2]-6:min(-.6,road-row)]
    const u=cl(4*reach-j)
    if(u){
     const front=mid(last,p,u)
     beam(last,front,studio?.127:.186)
     if(u===1&&(hit||studio))contact(front,.38)
     glint(front,.32,ruby,u)
     if(u===1&&abs(lane)===1)loop(front,.09+.22*pulse(strike),.038,0xffb270,fade)
    }
    last=p
   }
   const boss=points.find(p=>p.boss)
   if(boss&&reach===1)beam(last,point(boss),.21)
  }else if(i===3){
   const center=studio?tip:mid(eye,[0,1.22,end[2]],reach)
   opticRay(eye,center,(studio?1.24:3.55)*reach,fade,true)
   if(!studio)for(const p of points)beam(eye,mid(eye,point(p),reach),.18)
  }else{
   beam(eye,tip,i===2?.53:.32)
   if(i===2){
    for(let j=0;j<3;j++)loop(tip,(.33+j*.34)*reach,.065,ruby,fade,.28,1)
    if(!studio)for(const p of points)if(!p.boss){
     const impact=point(p)
     line(add(impact,-.94),add(impact,.94),.1,0xff5934,fade*reach)
     loop(impact,.94*reach,.054,ruby,fade,.28,1)
    }
   }
  }
  if(studio&&i!==1)contact(end,i===3?1.17:.81)
  if(!studio)for(const p of points)if(i!==1||p.boss)contact(point(p),p.boss?1.12:.61)
 }
 function renderCast(s,x,y,strength,road){
  const {id,i,c,target}=s,f=cl(s.age/s.life),k=pulse(f),a=f*D
  const o=cl(f*12)*cl((1-f)*3.6)
  if(o<.008)return
  power=strength*o*(studio?.91:.93)*(chromatic?1.06+.33*pulse((f-.2)/.34):1)
  if(id>=22&&rig){
   if(studio)releaseAtJoints(s,f)
   classicCast(s,f,road)
   return
  }
  if(id===21&&rig?.staff){
   power=min(.96,power)
   if(!quiet&&rig.castLight){
    const {emitter,radiance}=rig.castLight
    const palm=joint(rig.arms[i===1||s.key==='vault'?0:1].center)
    const light=strength*(.65*k+1.84*pulse((f-.19)/.36)**2+(i===3?1.42*pulse((f-.48)/.45):0))
    if(light>emitter.w){
     emitter.set(palm[0],palm[1]+.046,palm[2],light)
     radiance.setHex(0xff1b94)
    }
   }
   if(studio)releaseAtJoints(s,f)
   deck.draw(s,rig,f,studio,low,quiet)
   return
  }
  const isVoidFx=s.abyss??(id===20&&['voidHand','tendrils','shadowRift','voidShift'].includes(s.key))
  const alt=isVoidFx?0x252525:accents[id],p=[x,y+1.16,0],ground=[x,studio?-1.37:.072,0]
  const aim=!studio?[target.x,target.y,target.z+.13]:id===10?
   add(p,i===0?1.33+.11*cos(a):1.08*cos(.67+a*.41),-.28+.43*sin(a*.76),.74):
   id===5&&i===0?add(p,1.71,.78,.57):add(p,([4,11,13,16].includes(id)?-1:1)*(.86+.14*sin(a*.5)),-.35+.23*sin(a*.76),.58)
  const centre=studio?add(p,0,.055,-.61):aim
  const altCentre=studio?add(p,0,-.15,.91):aim
  const hand=(j)=>rig?.arms?joint(rig.arms[j].center):add(p,j?-.73:.73,.1,0)
  const h=hand([4,11,13,16].includes(id)?0:1),ult=i===3
  const clawCast=(id===1||id===17)&&(i===0||ult)&&!quiet
  const zoom=studio?1:min(2.19,1+abs(aim[2])*.067)
  {
   const foot=side=>rig?.arms?joint(rig.arms[side>0?1:0].foot,0,-.1):add(ground,.21*side)
   if(studio)releaseAtJoints(s,f)
   const chest=rig?joint(rig.torso,0,id===2?.474:.43,id===2?.34:.247):p
   const head=rig?joint(rig.head,0,0,.17):add(p,0,.84)
   const weapon=id===4?(rig?.castWeapon|| (rig?.hammer?.visible?rig.hammer:null)):null
   const hammer=weapon?joint(weapon,0,.4):null
   if(rig?.castLight&&!quiet){
    const {emitter,radiance,secondPalm}=rig.castLight
    const fireSeal=id===5&&ult&&!s.dark&&s.key==='watoomb'
    const intensity=strength*(fireSeal?.64*k+1.62*pulse(f/.55)+1.85*pulse((f-.79)/.21):id===10?.76*k+1.04*pulse((f-.21)/.31)**2:.63*pulse(f/.49)+(ult?2.12:1.61)*pulse((f-.238)/.265)**2)
    const voltage=id===4&&ult?strength*2.86*stormPulse(f):0
    if(max(intensity,voltage)>emitter.w){
     const center=secondPalm?hand(0):hammer||((id===3||id===5||i===1)?mid(hand(0),hand(1),.5):h)
     emitter.set(center[0],center[1]+.08,center[2]+(studio?.2:-.24),max(intensity,voltage))
     if(secondPalm)secondPalm.fromArray(hand(1))
     radiance.setHex(secondPalm?0x02e642:fireSeal?0xff6a18:c)
    }
   }
   // Hero-specific silhouettes replace the generic burst and spell overlays.
   // Leave the center of the silhouette readable when joint art and
   // long-lived effects overlap in the gallery.
   const tailored=![5,10,16,20].includes(id)
   if(studio&&tailored&&!quiet)power*=id===12||id===15||id===17?.59:.79
   if(ult&&!quiet)trails(s,f,p,ground,hand,studio,low,isVoidFx)
   if(!quiet&&id>=12&&id<=14)nightStrike(id,i,f,p,ground,aim,hand,studio,low)
   if(id===4){
    const center=i===0?add(hammer||h,0,.18,.14):add(p,0,i===2?-.19:.14,-.69)
    const radius=[.83,1.32,1.19,1.48][i]*(quiet?1:.75+.25*ease(f*3))
    const strike=ult?(studio?add(ground,-1.05,.165,.18):aim):null
    inscribe(center,radius,f,i,low,quiet,ground,strike,hammer||h,head)
   }
   if(rosterSignature({s,f,p,ground,aim,hand,studio,low}))return
   if(signature({s,f,p,ground,aim,hand,foot,chest,hammer,
    blade:rig?.blade?joint(rig.blade,0,1.1,0):null,studio,low,zoom,road}))return
   // A short contact burst for the remaining kits and wards.
   const shock=(f-.29)/.32
   if((!tailored||quiet)&&shock>0&&shock<1&&!isVoidFx&&!(studio&&id===20&&i===0)){
    const origin=i===2?ground:i===1?mid(hand(0),hand(1),.5):studio?hammer||h:aim
    const size=(ult?1.57:i===1?.68:.98)*(studio||i===1||i===2?1:zoom)
    const tint=id===10?green:s.dark?0x952cff:c
    const punch=pulse(shock)**.62
    burst(origin,size*1.21,shock,tint,quiet?.45:1,quiet?6:ult?26:17,.37)
    if(!quiet){
     glint(origin,size*punch*.74,tint,punch,.27)
     for(let j=0;j<(low?3:6);j++){
      const angle=j*2.4+id
      const q=pol(origin,size*(.17+.51*ease(shock)),angle,i===2?.4:.82,.29)
      mist(q,size*(.16+.17*shock),id===10?0x020008+j*39:0x161322,punch*.67,size*.39,id===10?15:3)
      line(origin,mid(origin,q,.78),.085*punch,tint,.74*(1-shock))
     }
    }
   }
   const shadow=s.dark||id===11||id===13||id===14||isVoidFx
   if(!quiet&&(shadow||id===1||id===2||id===3||id===4||id===6||id===12||id===19)){
    const tint=shadow?0x03020a:id===3?0x604c36:id===12?0xb2c8e6:id===6?0x510b45:id===1?0x1a092a:0x1c2432
    for(const side of sides){
     const palm=hand(side>0?1:0)
     for(let j=0;j<(low?2:5);j++){
      const u=frac(f*1.45+j*.386),b=j*2.4+side*a
      const origin=id===3?ground:id===4||id===6?add(p,side*.68,.48,-.64):palm
      const q=add(origin,side*(.08+.52*u+.16*cos(b)),u*.85+.19*sin(b),-.19+.17*cos(b))
      mist(q,.25+.48*u,tint,pulse(u)*(shadow?.83:.44))
      if((shadow&&id!==14)||id===2||id===6){
       const ember=add(q,0,.14,.21)
       const color=s.dark?0x9635ff:id===13?0xc0061a:id===20?0x161616:id===6?gold:0xff6a12
       line(ember,add(ember,.043*cos(b),.095,.024),.021,color,pulse(u))
      }
     }
    }
   }
   if(id===10){
    const release=cl((f-.14)/.67),hit=pulse((f-.19)/.34)
    const scale=.74+.24*k+.22*hit
    const ember=(q,r,seed,height=r)=>{
     mist(q,r,0x020011+(seed*37)%219,1.14,height,6)
    }
    const smoke=(q,r,seed,height=r)=>{
     mist(q,r,0x040003+(seed*61)%229,1.17,height,9)
    }
    if(s.key==='overload'){
     for(let j=0;j<5;j++){
      const q=mid(ground,aim,.1+.18*j)
      seal(q,.65+k,a*(j%2?1:-1),12,doomRune,.82,.11,1)
      for(const side of sides)bolt(add(q,side*1.3,1.8),q,.17,green,k,side+j,9)
     }
     return
    }
    const summonLanes=studio?[-1,1]:[-1,0,1].filter(lane=>lane!==max(-1,min(1,Math.round(x/2))))
    // The silhouettes absorb the backlight. Separate pockets of green break through.
    for(const side of sides){
     const j=side<0?0:1,palm=hand(j)
     const center=add(palm,0,.14,.055)
     mist(center,.32*scale,0x020025+j*131,.89,.58*scale,15)
     if(!quiet)mist(add(palm,.06*side,.32*hit,.015),.29*scale,0x0200cb-j*123,.84,.46*scale,15)
     if(i===2){
      const boot=foot(j)
      for(let m=3;m>=0;m--){
       const q=add(boot,.08*sin(2*m+a),-.16-m*.22,.07)
       smoke(q,.28+m*.05,4+m+j,.49)
       if(m<3)ember(q,.21,m+16*j,.32)
      }
     }
     if(i===3){
      const gate=studio?[side*1.34,-1.37,-.52]:[summonLanes[j]*2,.08,-.85]
      // Keep the original summoning circles at full strength before the smoky accents fade.
      summonInk=true
      const u=cl(f*1.89),crown=add(gate,0,2.48*ease(u),0)
      seal(gate,.9,a*side,18,doomInk,.96,.04,1)
      seal(gate,.82,a*side,18,doomRune,.94,.03,1)
      seal(crown,.82,-a*side,15,doomInk,.94,.07,1)
      seal(crown,.74,-a*side,15,doomRune,.91,.06,1)
      for(let l=0;l<6;l++){
       const angle=D*l/6+a*.54,base=pol(gate,.71,angle,.03,1),top=pol(crown,.71,angle,.03,1)
       line(base,top,.12,doomInk,.9-u*.6)
       line(base,top,.048,doomRune,1-u*.74)
       const rune=add(base,0,2.43*frac(f*1.58+l/6))
       cell(rune,.15,angle,doomInk,.88)
       cell(rune,.11,angle,doomRune,.87)
      }
      bolt(hand(j),add(crown,0,-.67),.104,green,.76,side,11)
      summonInk=false
      for(let m=0;m<(low?3:6);m++){
       const u=frac(f*1.37+m*.381)
       mist(add(gate,.32*sin(m*4.2),.24+u*2.29,.12),.53,0x02000a+31*m+j*43,pulse(u),.87,15)
      }
     }
    }
    if(i===0){
     // Preserve the ink and ember layers. A short pressure peak travels with the cast.
     const surge=quiet?0:pulse((f-.16)/.42)
     const mass=(studio?1.59:1.86)+.62*surge
     const mistScale=1+.59*(mass-1)
     const end=mid(h,aim,ease(f*2.6))
     for(let j=0;j<3;j++){
      const v=cl(f*6-.29*j),q=mid(h,aim,(.12+j*.16)*v/(studio?1:zoom*3))
      const r=(.26+j*.078)*ease(v),angle=(j%2?-1:1)*a
      seal(q,r,angle,12+3*j,doomInk,.97)
      arc(q,r*.91,angle,5.8,.024,doomRune,.91)
      for(let n=0;n<6;n++)cell(pol(q,r,angle+n*D/6),.043,angle,doomRune,.89)
     }
     const track=u=>add(mid(h,end,u),.055*sin(a+u*11),.087*cos(a+u*8)-.13*pulse(u),.024)
     path(26,track,.27*mass,doomInk,1,0)
     if(!quiet){
      const thrust=pulse((f-.11)/.68)
      path(low?10:20,track,.106*mass,0x079142,thrust,1,8)
      path(low?9:16,track,.044*mass,0xa6ffbe,thrust*.86,1,8)
      for(const side of sides){
       const filament=u=>add(track(u),side*.26*mass*sin(P*u)*sin(13*u-a*2),.16*mass*sin(P*u)*cos(10*u+a))
       path(low?8:16,filament,.038*mass,0x00dc68,thrust*.83,1,8)
      }
     }
     const count=low?5:8
     for(let j=0;j<count;j++){
      const u=j/(count-1),q=track(u),r=(.25+.09*sin(j*3.67+a))*(1+u*(zoom-1))
      smoke(q,r*1.19*mistScale,j+5)
      if(!quiet&&j>0&&j<count-1){
       const phase=frac(f*2.35+j*.618)
       const curl=add(q,(j%2?1:-1)*phase*r*.95,phase*r*1.34,.09)
       const size=r*pulse(phase)*.76
       smoke(curl,size,j+31,size*1.4)
       ember(curl,size*.74,j+42,size)
      }
     }
     for(let j=0;j<5;j++){
      const u=frac(f*1.53+.2*j),q=track(u)
      ember(add(q,0,.07*sin(j+a),.061),.19*mass*(1+u*(zoom-1)),j+11,.155*mass)
     }
     ember(end,.29*zoom*mass,13)
     if(!quiet&&f>.33&&f<.79){
      const progress=(f-.33)/.46,shock=pulse(progress)
      const radius=(studio?.86:1.42)*zoom
      for(let j=0;j<(low?6:12);j++){
       const angle=j*2.4+.24*progress
       const reach=radius*(.57+.49*frac(j*.618))*ease(progress)
       const tip=pol(end,reach,angle,.85,.43)
       const base=mid(end,tip,.38+.48*progress)
       path(5,u=>mid(base,tip,u),.14*zoom*shock,doomInk,.97,2)
       line(base,tip,.044*zoom*shock,0x00ea68,.94)
       if(j%3===0){
        smoke(tip,.29*zoom*shock,j+20)
        ember(tip,.17*zoom*shock,j+27)
       }
      }
      ember(end,.46*zoom*shock,24)
      glint(end,.91*zoom*shock,0x00e563,.83,.17)
     }
    }else if(i===1){
     // The ward owns the entire circumference, including the opening frames.
     for(const side of sides){
      const palm=hand(side>0?1:0)
      const tip=add(palm,.45*side*release,.29*hit,-.18)
      if(!quiet)bolt(palm,tip,.09,green,hit,side,8)
     }
     return
    }
    power*=i===0?.026:.32
   }
   if(id===14){
    for(let j=0;j<6;j++){
     const side=j%2?1:-1,root=hand(j%2)
     const reach=u=>add(root,side*u*(.66+.28*sin(a+u*6+j)),.63*u*cos(j*2+a)+.19*sin(j+a+u*8),.23*sin(u*4+j))
     path(18,reach,.22,0x030207,1,2)
     path(18,u=>add(reach(u),0,.047*(1-u),.01),.019,0xc8d4e2,.76,2)
    }
   }
   if(s.dark){
    // Pure pitch-black obsidian ink + haunted deep purple palette matching MCU woven Eldritch whips and broken-arc runes.
    const ink=0x010103,deep=0x450091,purple=0x8219f0,ghost=0xd49eff
    const focus=add(p,0,.08,-.61)
    for(const side of sides){
     const q=hand(side>0?1:0)
     mist(q,.36+.12*k,0x060012,.94,.42+.1*k,18)
     seal(add(q,side*-.06,.04,-.24),(studio?.38:.46)*(1+.15*k),a*(side>0?1:-1),12,0x7c14ed,.96)
    }
    const flare=pulse((f-.1)/.72),radius=1.08+.37*flare
    if(!quiet&&flare>.01){
     for(const side of sides){
      const palm=hand(side>0?1:0)
      const count=i===1?2:low?2:3
      for(let m=0;m<count;m++){
       const b=(m+.35)*P/count-.94
       const end=add(focus,side*radius*(.72+.48*cos(b)),1.42*sin(b)+.37,-.21)
       const curve=u=>add(mid(palm,end,u),side*.24*pulse(u),pulse(u)*(.49+.28*sin(7*u+a+m)),.16*cos(3*u+a))
       if(!low&&m%2===0){
        const q=curve(.3+.43*frac(f*1.5+m*.31))
        mist(q,.42,0x050010,flare*.92,.5,18)
       }
       path(11,curve,.17,ink,flare,2)
       path(11,u=>add(curve(u),0,.012,.042),.055,m%2?purple:deep,flare,2)
       if(i===0){
        const note=curve(.32+.61*frac(f*1.28+m*.37)),tip=add(note,.062,.21,.01)
        loop(note,.052,.04,purple,flare,.59)
        line(add(note,.052),tip,.028,ghost,flare)
       }else if(i===1){
        const ghostPos=add(end,0,.16*sin(a+m))
        mist(ghostPos,.36,0x050010,flare,.5,18)
        for(const dir of sides){
         const shoulder=add(ghostPos,dir*.185,-.115)
         const claw=add(ghostPos,dir*.24,-.41+.13*sin(a+m))
         const fold=u=>add(mid(shoulder,claw,u),dir*.068*sin(P*u),-.069*pulse(u))
         path(7,fold,.15,ink,flare,2)
         path(7,fold,.032,m%2?ghost:purple,flare,2)
         tri(ghostPos,shoulder,add(ghostPos,dir*.09,-.47),ink,flare*.95)
        }
        for(const sd of sides)line(add(ghostPos,.02*sd,.01,.01),add(ghostPos,.083*sd,.042,.02),.038,ghost,flare)
        path(8,u=>add(ghostPos,u*.18*sin(u*6+a),-.69*u),.19,ink,flare,2)
       }else if(i===2){
        const echo=add(focus,side*(.54+.69*flare),.66-m*.24,.07)
        path(10,u=>add(echo,side*(.31*sin(P*u)+.44*u),u*(.9-.35*m)),.088,m%2?purple:deep,flare,2)
        shard(echo,.16,a+m,ghost,flare,.32,ink,purple)
       }else{
        const angle=side*(a*.56+m*P/count)
        const cleft=u=>pol(focus,.37+u*1.89,angle+side*(.66*u+.035*sin(27*u)),1,.11)
        path(13,cleft,.26,ink,flare,1)
        path(13,cleft,.065,m%2?deep:purple,flare,1)
        shard(cleft(.61),.22,angle,purple,flare,.32,ink,ghost)
       }
      }
     }
    }
    for(const side of sides){
     const palm=hand(side>0?1:0)
     for(let j=0;j<(low?2:3);j++){
      const curl=u=>{
       const b=side*(j*2.4+u*6.1-a*1.6),r=.09+.16*u
       return add(palm,side*u*(.43+.1*j)+r*sin(b),r*cos(b)+u*(.32*sin(j*4)+.31),.22*sin(b+.8))
      }
      path(11,curl,.21,ink,1,2)
      path(11,u=>add(curl(u),0,.044*(1-u)),.028,j%2?purple:deep,.94,2)
     }
    }
    if(i===0){
     // Volumetric black-and-haunted-purple forward plasma lightning cannon shooting into aim.
     const gate=add(p,0,studio?1.16:1.58,studio?-.74:-1.45)
     const hitU=ease((f-.04)*5.2),end=mid(gate,aim,hitU)
     seal(gate,studio?.58:.78,a*.9,12,0x7c14ed,pulse(cl(f*1.4)))
     for(let sidx=0;sidx<2;sidx++){
      const weave=u=>{
       const ph=sidx*3.14+t*14,arcV=sin(P*u)*(.22+.08*sidx)
       return add(mid(hand(0),hand(1),u),arcV*sin(u*8+ph),arcV*cos(u*7-ph),-.22*sin(P*u))
      }
      path(10,weave,.28,ink,1,1)
      path(10,weave,.14,sidx?ghost:purple,.96,1,8)
      path(10,weave,.05,0xe6c8ff,1,1,8)
     }
     const beamCore=u=>add(mid(gate,end,u),.06*sin(P*u)*sin(u*14-t*16),.06*sin(P*u)*cos(u*12+t*13),0)
     path(10,beamCore,.56,ink,.98,1)
     path(10,beamCore,.28,purple,.98,1,8)
     path(10,beamCore,.11,0xe6c8ff,1,1,8)
     bolt(gate,end,studio?.2:.3,purple,1,3,13,ink,2.4)
     bolt(mid(gate,end,.3),add(end,studio?-.45:-1.05,.24,.3),studio?.16:.24,ghost,.95,7,11,ink,1.9)
     for(let j=0;j<6;j++){
      const side=j%2?1:-1,lane=Math.floor(j/2),palm=hand(j%2)
      const u=cl((f-.05*lane)*1.58),b=side*(lane*.75+.34)
      if(!u||u>=1)continue
      const dest=studio?add(focus,side*(1.09+.14*sin(b)),1.06-.43*lane,.45):aim
      const stave=v=>{
       const q=pulse(v)
       return add(mid(palm,dest,v),side*q*(.32+.14*sin(b+v*6)),q*(.4*cos(b)+.12*sin(a+b+v*9)),.46*q*cos(b))
      }
      const trail=v=>stave(u*(1-v*.89)),tip=stave(u)
      path(10,trail,.34,ink,1,2)
      path(10,v=>add(trail(v),0,.05*(1-v)),.14,lane%2?purple:deep,.94,2,8)
      if(!low)mist(trail(.35),.28,ink,.84,undefined,18)
      const size=.22*pulse(u)
      const spike=pol(tip,size*1.34,b+a),left=pol(tip,size*.41,b+a+P/2),right=pol(tip,size*.41,b+a-P/2)
      tri(spike,left,right,ink,.98)
      line(left,spike,.055,ghost,.97);line(right,spike,.048,purple,.92)
     }
     if(hitU>.14){
      glint(end,1.15*zoom,ghost,pulse(hitU))
      loop(end,(.72+.42*k),.12,purple,pulse(hitU))
     }
     if(s.charged){
      const wave=mid(gate,aim,ease((f-.16)*2.74))
      mist(wave,.94*k*zoom,0x05000f,.98,1.12*k*zoom,18)
      for(let j=0;j<3;j++)arc(wave,(.58+j*.32)*k,a+j,4.2,.11,j===1?ghost:purple,.98)
     }
    }else if(i===1){
     for(let j=0;j<6;j++){
      const b=j*D/6+a,q=pol(focus,1.15,b,.81,.52)
      mist(q,.38,0x05000f,.95,.54,18)
      loop(q,.13,.15,ink,1,1.2)
      for(const sign of sides)line(add(q,.018*sign,.014,.083),add(q,.082*sign,.055,.083),.034,ghost,k)
      path(10,u=>pol(focus,1.15-u*.24,b-u*.72,.81,.52),.24,purple,.94,1,8)
     }
    }else if(i===2){
     feedback.rift(studio?add(p,.84,0,.4):[s.x,1.35,-2.27],a,.72+.39*k,k)
    }else{
     const sphere=studio?focus:mid(p,aim,.43),radius=(.32+1.29*pulse(f*1.25))*zoom
     const collision=ease((f-.12)/.46)
     for(const side of sides){
      const world=add(sphere,side*(1.54-1.21*collision)*zoom,side*(.62-.52*collision)*zoom,-.13)
      const hue=side<0?deep:purple,r=(.41+.39*k)*zoom
      mist(world,r*1.42,0x05000e,1,r*1.42,18)
      for(let j=0;j<3;j++){
       const b=side*a*1.71+D*j/3
       arc(world,r,b,1.82,.085,hue,1,.94,.31)
       const q=pol(world,r,b)
       bolt(q,pol(sphere,.35,b+side),.16,hue,k,j,9,ink)
       path(12,u=>pol(world,r*(1+u*.74),b+side*u*2.36,.41,.71),.11,hue,k,2)
      }
     }
     const shock=pulse((f-.4)/.53)
     if(shock>.01){
      const span=(.38+2.32*ease((f-.4)/.53))*zoom
      loop(sphere,span,.16,purple,shock,.35,.71)
      for(let j=0;j<(low?7:14);j++){
       const b=j*2.41+a,outer=pol(sphere,span,b,.82,.57)
       line(mid(sphere,outer,.62),outer,.09,j%2?ghost:purple,shock)
      }
     }
     for(let j=0;j<10;j++){
      const b=j*D/10+a
      shard(pol(sphere,radius,b),.37*zoom,b+a,j%2?ghost:purple,.95,.32,ink,deep)
      bolt(pol(sphere,radius,b),sphere,.052,purple,.8,j,6,ink)
     }
     mist(sphere,radius*1.11,0x04000c,.99,radius*1.11,18)
     loop(sphere,radius*.31,radius*.64,ink,1)
     loop(sphere,radius*.61,.08,ghost,1)
    }
    return
   }
   if(clawCast){
    clawFlurry(id,ult,f,p,hand,aim,zoom)
    // Keep moving target marks. The joint pass owns the actual slashes.
    accentsForCast(s,p,ground,aim,hand,foot,chest,head,f,road,low,true,studio,hammer)
    if(id!==1||i!==3)return
   }
   const focusedGuard=i===1&&(id===1||id===11||id===15)
   if(chromatic&&id!==20&&!clawCast&&!focusedGuard&&!(id===15&&ult)){
    const impact=pulse((f-.24)/.39),load=pulse(f/.33)
    const tint=id===6?stones[(i*2)%6]:c
    const source=hammer||(i===1?chest:h)
    const dest=i===1?chest:i===2?ground:studio?source:aim
    const count=low?5:ult?14:9
    const heavy=id===3||id===9||id===17
    const tech=id===2||id===19
    const magic=id===5||id===6||id===8||id===18
    const fire=id===7||id===11
    const shade=id===13||id===14||id===1
    const radius=(ult?1.38:i===1?.88:.67)*(studio||i===1||i===2?1:zoom)
    // Delayed trails follow the emitter and the contact, with the material
    // dictated by the costume rather than a shared white flash.
    if(f>.28&&f<.77){
     const decay=(f-.28)/.49,follow=pulse(decay),spokes=low?3:ult?9:5
     for(let j=0;j<spokes;j++){
      const angle=j*D/spokes+id*.81
      const distance=radius*(.51+frac(j*.719)*.84)*ease(decay)
      const center=i===1?chest:i===2?ground:studio?source:aim
      const tip=pol(center,distance,angle,i===2?.26:.87,i===2?1:.27)
      const trail=mid(center,tip,.53+.37*decay)
      if(shade){
       path(8,u=>add(mid(trail,tip,u),.08*sin(u*7+a),.13*pulse(u),0),.14*follow,night,.93,2)
       mist(tip,.23*follow,night,follow*.67)
       line(trail,tip,.033,tint,follow)
      }else if(tech||heavy||id===0||id===16){
       const chip=add(tip,0,.31*follow-.25*decay*decay)
       shard(chip,(heavy?.145:.092)*follow,angle+decay*7,tech?alt:tint,follow,.48)
       line(trail,chip,.039,alt,follow)
      }else if(fire){
       mist(add(tip,0,.31*decay),.21*follow,0x3d1006,.69*follow)
       path(9,u=>add(mid(trail,tip,u),.095*sin(5*u+a),.21*u*u,0),.089*follow,tint,follow,2)
      }else if(magic||id===12){
       const q=angle+decay*(j%2?1:-1)*.87
       arc(center,distance,q,.63*follow,.07*follow,tint,follow,.86,.23)
       shard(pol(center,distance,q,.86,.23),.124*follow,q+a,alt,follow)
      }else if(id===15)line(tip,pol(center,distance,angle+D/spokes),.028,white,follow)
      else bolt(trail,tip,.11,tint,follow,j,6)
     }
    }
    if(load>.05){
     for(let j=0;j<count;j++){
      const b=j*D/count+a,dist=.13+.68*(1-cl(f/.33))
      line(pol(source,dist,b),pol(source,dist+.19,b+.09),.045,j%3?tint:alt,load)
     }
    }
    // Stagger the recoil behind the initial hit. Keep the lane centre clear.
    if(!low&&!shade&&f>.39&&f<.81){
     const phase=(f-.39)/.42,tail=pulse(phase)
     for(const side of sides){
      const start=side>0?.19:P+.19
      const spread=radius*(.79+.79*ease(phase))
      const sweep=start+(magic?phase*.68:.12)
      arc(dest,spread,sweep,2.63*(1-phase),.09*tail,tint,.83*tail,i===2||heavy?.24:.79,.56)
      const tip=pol(dest,spread,sweep+1.31*(1-phase),i===2||heavy?.24:.79,.56)
      glint(tip,.23*tail,alt,.87*tail,sweep)
     }
    }
    if(impact>.015){
     const v=cl((f-.24)/.39)
     for(let j=0;j<count;j++){
      const b=j*D/count+.29*sin(12*j)+a*(magic?.7:.13)
      const reach=radius*(.4+.94*ease(v))*(.73+.43*frac(j*.618))
      const q=pol(dest,reach,b,i===2?.24:1,i===2?1:.21)
      const color=j%3?tint:alt
      if(heavy)shard(add(q,0,.25*impact),.19*impact,b+a,color,impact,.61)
      else if(tech)cell(q,.125*impact,b,color,impact,.27)
      else if(magic)arc(dest,reach,b,.27,.067,color,impact)
      else if(fire||shade){
       const plume=u=>add(mid(q,dest,u),.14*sin(b+u*6)*pulse(u),.39*(1-u)*impact)
       path(12,plume,.12,shade?night:color,impact,1)
       path(12,plume,.055,shade?color:gold,impact,1)
      }else if(id===4||id===16)bolt(q,mid(q,dest,.48),.13,color,impact,j,7,id===4?0x8f4104:undefined)
      else if(id===15)line(q,pol(dest,reach,b+D/count),.035,white,impact)
      else arc(dest,reach,b,.61,.064,color,impact)
      line(q,mid(q,dest,.29),.043,color,impact)
     }
     glint(dest,.62*impact,tint,impact,.17)
    }
   }
   accentsForCast(s,p,ground,aim,hand,foot,chest,head,f,road,low,quiet,studio,hammer)
   power*=studio?.73:.82
  }
  if(id===7){
   // Keep the centre of the pose readable during charging and recovery.
   if(i===0){
    const end=mid(h,aim,ease(f*1.79))
    for(const side of sides)path(22,u=>add(mid(h,end,u),.105*side*sin(u*D+a)*pulse(u),.105*side*cos(u*D+a)*pulse(u),0),.024,gold,k,1)
   }else if(i===1){
    for(const side of sides){
     const palm=hand(side>0?1:0)
     path(22,u=>add(mid(palm,p,u),side*.21*pulse(u),.32*pulse(u),.15),.048,gold,k,1)
     for(let j=0;j<7;j++){
      const v=frac(f+j/7),q=add(p,side*(.52+.42*sin(P*v)),1.94*v-.98,-.26+.28*cos(v*D))
      shard(q,.14*pulse(v),P*.5+side*.32,gold,k,.39,fire)
     }
    }
   }else if(i===2){
    for(const side of sides)for(let j=0;j<6;j++){
     const v=frac(f*1.26+j/6),q=add(p,side*(.66+v*.82),.53-v*1.84,-.32)
     shard(q,.21*pulse(v),side*.68+P/2,white,k,.16,gold)
    }
   }
  }
  if(id===8){
   const violet=0xb185ff,ice=0x87eaff
   if(i===0){
    const tip=mid(h,aim,ease(f*2))
    for(const side of sides)path(18,u=>add(mid(h,tip,u),side*.14*sin(a+u*D)*pulse(u),side*.14*cos(a+u*D)*pulse(u),0),.034,ice,k,1)
    glint(tip,.48*k,white)
   }else if(i===1){
    for(let j=0;j<6;j++){
     const b=j*D/6+a*.31
     arc(p,.91+.19*k,b,.86,.042,violet,k,1.16,.3)
     shard(pol(p,.94+.19*k,b,1.16,.3),.137,b,ice,k)
    }
   }else if(i===2){
    for(const side of sides)for(let j=0;j<3;j++){
     const start=hand(side>0?1:0)
     path(24,u=>add(start,side*(.22*j+.43*sin(u*P)),.22*cos(u*D+a+j)-u*.44,(studio?-.98:3.4)*u),.072-j*.019,j===1?ice:violet,k,1)
    }
   }else{
    for(let j=0;j<3;j++){
     const center=add(centre,(j-1)*(studio?.78:1.7),.68+.14*cos(j*P),0)
     const v=cl((f-j*.06)*1.48)
     arc(center,.42+.29*v,-a+j,D*.82,.044,ice,pulse(v),.43,.53)
     glint(pol(center,.42+.29*v,-a+j,.43,.53),.34,white,pulse(v))
    }
   }
  }
  // Illusions use split trajectories. Each additional blade comes from a double.
  if(id===18){
   const jade=0x29fa78,sun=0xffe38a
   for(const j of sides){
    const palm=hand(j===1?1:0)
    glint(palm,.26+.24*k,jade,.98,a*j)
    if(i===0){
     for(let m=0;m<=Number(studio||rig?.charges>(j===1?1:0));m++){
      const source=m?add(p,j*1.07,.29,-.24):palm
      const u=cl((f-.13*m)*1.24),dst=studio?add(p,j*(m?.45:1.3),m?-1.05:-.46,1.18):add(aim,.32*j,m?.35:0)
      const at=v=>add(mid(source,dst,v),j*.31*pulse(v),(.47+.68*m)*pulse(v),0)
      path(22,h=>at(u*ease(h)),.115,jade,.96,1)
      path(19,h=>add(at(u*h),.056*j,.08*pulse(h)),.027,sun,.93,1)
      let tip=at(u),angle=Math.atan2(tip[1]-at(u-.03)[1],tip[0]-at(u-.03)[0])
      shard(tip,.34,angle,0xb6ffdd,1,.2,0x148553)
      line(pol(tip,.11,angle+2),pol(tip,.11,angle-2),.052,sun)
      if(u>.67)burst(dst,.71,(u-.67)*3,jade,.8,13)
     }
    }else if(i===1){
     for(let b=0;b<7;b++){
      const v=frac(f+b*.184),cx=j*(.47+.68*ease(f*2.4)+.29*sin(b*5))
      const at=h=>add(p,cx+j*(.13*sin(h*5+v*6)+.09*sin(h*9-v*8)),(h-.5)*(2.73+sin(b)*.6),-.26+.16*sin(b))
      path(26,at,b%3?.039:.08,b%4?jade:sun,.82,1)
      if(b%2)shard(at(v),.09,v+j*2,jade,.9)
      if(b<3)path(16,h=>add(mid(palm,at(v),h),0,.21*pulse(h)*j,.1),.043,sun,.8,1)
     }
    }else if(i===2){
     const old=studio?j*1.03:(j<0?s.x:x),end=add(p,old-x,0,-.16)
     for(let b=0;b<5;b++){
      const at=v=>add(end,j*((v-.5)*.69+.32*pulse(v)*sin(t*7+b)),(v-.5)*3.45,.031*b)
      path(23,at,b===0?.16:.041,b===1?sun:jade,.9,1)
      const v=frac(b*.317+f)
      shard(at(v),.055+.098*pulse(v),a+b,jade,.95)
     }
     for(let b=0;b<8;b++){
      const u=frac(f+b*.259),v=add(end,j*(.23+.95*u),1.92*(frac(b*.381)-.5),.47)
      line(v,add(v,j*.67,.06,.04),.047,b%3?jade:sun,.93*pulse(u))
     }
    }else{
     // Woven time branches. The two bunches follow the hands while the roots stay planted.
     for(let b=0;b<(low?6:11);b++){
      const r=frac(b*.618),q=frac(b*.713),h=b%3?1:-1,span=j*(.22+r*2.03)
      const at=v=>{
       const arc=v*v*(3-2*v),swirl=t*2+b*.81+v*6
       return add(palm,(p[0]+span-palm[0])*arc+j*(.29*sin(v*6+r*4)+.08*cos(swirl*2))*pulse(v),
         h*(1.83+1.33*q)*v+.13*sin(swirl)*pulse(v),-.98*ease(v)-.39*r*v)
      }
      const tip=ease(f*2.75)
      path(low?14:24,v=>at(v*tip),b%4?.041:.109,b%5?jade:sun,b%4?.66:.93,1,b%4?0:14)
      const node=at(frac(f*1.66+q)*tip)
      if(b%3===0)glint(node,.17,sun,.98,t*.5+b)
      if(b%4===0){
       let fork=at(.36*tip)
       path(15,v=>add(fork,j*(v*.76+v*v*.48),h*(.48*v+.32*pulse(v)),0),.056,jade,.86,2)
      }
     }
     if(!studio)for(let b=0;b<4;b++)path(32,v=>add(mid(palm,aim,v),j*pulse(v)*(1+b*.3),sin(v*7+t+b)*pulse(v),0),.09,jade,.87,1)
    }
   }
   return
  }
  if(id===19){
   const ruby=0xff1028,steel=0x9eafc5
   const focus=studio?add(p,0,-.72,1.12):aim
   if(i===0){
    for(let j of sides){
     const drone=rig?.drones?.[j===1?1:0]
     const origin=drone?.visible?joint(drone):hand(j===1?1:0),to=studio?add(focus,.72*j*(1-2*f),-.14,.03):add(aim,.26*j)
     const relay=add(mid(origin,to,.48),j*.67,.58*k,-.18)
     path(10,u=>mid(origin,relay,u),.15*k,ruby,1,0,8)
     shard(relay,.19*k,a*j,steel,1,.62,0x180719)
     glint(relay,.3*k,ruby,1)
     beam(relay,to,ruby,1,f,.1+.06*k,a*j)
     if(f>.2)burst(to,.87,frac((f-.2)*2.6),red,.92,21,.16)
    }
   }else if(i===1){
    guardFX(id,p,f,c,alt)
    for(let b=0;b<18;b++){
     const j=b%2?1:-1,v=frac(b*.317),u=cl((f-v*.32)*1.71)
     const dest=add(p,j*(.19+.18*v),.58-v*1.39,.23)
     const tip=add(dest,j*(1-u)*(1.27+.25*sin(b)),(1-u)*sin(b*7+f*4),(1-u)*cos(b*7))
     shard(tip,.13+v*.07,j*(.88+u*2.96),steel,1,.44,0x171827)
     line(add(tip,j*.24,.13),tip,.064,ruby,.93*pulse(u))
     if(u>.5&&b%3===0)burst(dest,.43,2*u-1,red,1,12,.22)
    }
   }else if(i===2){
    for(let j of sides){
     const sole=rig?joint(rig.arms[j===1?1:0].foot):add(p,.28*j,-1)
     for(let b=0;b<11;b++){
      let u=frac(b*.618+f*1.87),end=add(sole,j*(.24+u*(.36+.57*sin(b))),-u*1.95,studio?-.18:1.7*u)
      line(end,add(end,-j*.21,.43,.06),.034+b%3*.018,b%4?ruby:white,pulse(u))
     }
     glint(sole,.5,ruby,.91)
    }
   }else{
    // Drones lock independently before their beams are combined by a descending lance.
    for(let b=0;b<3;b++){
     const drone=rig?.drones?.[b]
     if(!studio&&!drone?.visible)continue
     const src=drone?joint(drone):add(p,(b-1)*1.3,1)
     const u=cl((f-b*.063)*2.2)
     glint(src,.36,ruby,.98)
     if(u>.01)beam(src,focus,ruby,.94,u,.061+.073*k,b)
    }
    for(let j of sides){
     const palm=hand(j===1?1:0)
     glint(palm,.39,ruby,1)
     beam(palm,focus,ruby,1,f,.122,a*j)
     for(let b=0;b<8;b++){
      const v=frac(b*.3819+f*2.26),q=add(focus,j*(.41+frac(b*.64)*1.72),3.6,-.66)
      line(mid(q,focus,v),mid(q,focus,min(1,v+.18)),.066,ruby,.96*pulse(v))
     }
    }
    if(f>.32){
     const u=(f-.32)/.68,top=add(focus,0,6,-2.25)
     if(!studio)beam(top,focus,ruby,.92,u,.42*zoom)
     glint(focus,1.14*zoom,ruby,1.17)
     burst(focus,1.58*zoom,u,ruby,1,56,.88)
     for(let b=0;b<7;b++)shard(pol(focus,1.34*ease(u),b*2.4),.11,b*4,steel,1-u)
    }
   }
   return
  }
  if(id===20){
   const sun=0xffd24a,flare=0xffe99c,abyss=0x010101
   const rPalm=hand(0),lPalm=hand(1)
   if(isVoidFx){
    const contact=studio?add(rPalm,-.52,-.22,.07):aim
    const grip=ease((f-.08)/.39),vanish=cl((1-f)*3)
    if(i===0){
     // Five fingers close around the target, then pull the loose ash back.
     const center=mid(rPalm,contact,grip)
     const spread=(.19+.58*pulse((f-.08)/.6))*(studio?.8:zoom)
     mist(center,spread,0x020012,.98,spread*1.26,18)
     for(let n=-2;n<=2;n++){
      const end=add(center,n*.41*spread,spread*(1.06-.18*n*n),.07)
      const claw=u=>add(mid(rPalm,end,u),n*.23*pulse(u)*zoom,.29*sin(5*u+a)*pulse(u),.32*pulse(u))
      path(23,claw,.19*vanish,abyss,1,2)
      mist(claw(.79),.19*zoom,0x020081+n*27,k,.31*zoom,18)
     }
     for(let n=0;n<(low?5:12);n++){
      const u=frac(f*1.8+n*.618),pt=pol(center,(studio?.71:1.21)*zoom*(1-u),n*2.4+u*.81)
      shard(pt,.15*zoom*pulse(u),n*2.4,abyss,vanish,.46,0x101010,0x262626)
     }
    }else if(i===1){
     // The guard weaves itself from the wrists, with gaps for the face.
     for(const side of sides)for(let n=0;n<(low?3:6);n++){
      const strand=u=>{
       const v=u*grip,b=n*.9+side*a*.46+v*3.9
       const tip=add(p,side*(.54+.41*sin(P*v)+.12*sin(b*3)),1.96*v-.98,.51*cos(b))
       return mid(side>0?lPalm:rPalm,tip,ease(v*3))
      }
      path(23,strand,.194,abyss,1,1)
      mist(strand(.72),.25,0x020023+n*24,k,.45,18)
     }
    }else if(i===2){
     for(const side of sides){
      const root=add(p,side*.87,0,studio?-.51:.18)
      for(let n=0;n<(low?4:8);n++){
       const v=frac(f*1.9+n*.618)
       const tip=add(root,side*(.15*sin(n)+.43*v),1.54-n*.41,(studio?-1:1)*v*1.83)
       mist(tip,.42,0x02000e+n*27,pulse(v),.79,18)
       path(12,u=>add(tip,.08*sin(u*9+n),-u*.8,(studio?-1:1)*u),.13,abyss,k,2)
      }
     }
    }else{
     const center=add(p,0,.17,studio?-.77:-.92)
     for(let n=0;n<(low?7:15);n++){
      const b=n*2.4,r=.21+1.49*(1-grip)+.81*pulse((f-.4)/.6)
      const tip=pol(center,r,b,1.1,.22)
      path(23,u=>add(mid(tip,center,u),.24*sin(u*6+b)*pulse(u),.31*cos(u*8+a)*pulse(u)),.29,abyss,1,1)
      mist(tip,.46,0x020012+13*n,k,.69,18)
     }
    }
   }else{
    const bg=studio?add(p,0,.05,-.65):aim
    if(i===0){
     for(const origin of [rPalm,lPalm]){
      const to=studio?add(origin,origin[0]<0?-.89:.89,-.48,.12):aim
      beam(origin,to,sun,.97,f,(studio?.155:.21)+.065*k)
      const front=mid(origin,to,ease(f*3.4))
      for(const side of sides)path(21,u=>add(mid(origin,front,u),.08*side*pulse(u),side*.13*sin(9*u+a)*pulse(u)),.042,flare,k,1)
      glint(front,.47*zoom,flare,k,.4)
      if(studio&&!quiet)burst(front,.45,cl((f-.29)/.32),sun,.76,11,.24)
     }
     if(!studio){
      glint(aim,.75*zoom,flare,.78)
      burst(aim,1.3*zoom,cl((f-.2)/.8),sun,.9,low?12:20,.32)
     }
    }else if(i===1){
     guardFX(id,p,f,sun,flare)
     for(let j=0;j<(low?8:18);j++){
      const u=cl((f-j*.013)*1.86),b=j*2.4+u
      const fragment=pol(p,(1.48-1.19*ease(u)),b,1.22,.38)
      shard(fragment,.18*pulse(u),b+u*3,sun,k,.62,flare)
     }
     for(let j=0;j<3;j++)arc(add(p,0,.15,studio?-.45:0),1.05+.18*j,a*(j%2?-1:1),D*.85,.04,j%2?flare:sun,.78,.35+.2*j,.5,0)
    }else if(i===2){
     for(let j=0;j<3;j++){
      const rad=.65+.4*j,zOff=studio?-.45-.25*j:-.4-.9*j
      const u=cl((f-.09*j)*1.72)
      loop(add(p,0,0,zOff),rad*ease(u),.06-j*.012,j%2?flare:sun,pulse(u))
      for(const side of sides)line(add(p,side*rad*.6,.25-j*.24,zOff),add(p,side*(rad+.34),-.92-j*.38,zOff+(studio?-1:1)*2.21),.067,sun,pulse(u))
     }
    }else{
     const dawn=pulse((f-.13)/.69)
     glint(bg,1.78*dawn,flare,.93*dawn,.13)
     for(let j=0;j<10;j++){
      const ang=j*D/10+a*.25,pos=pol(bg,1.65*ease(f)*zoom,ang,.85,.4)
      line(bg,pos,.055,sun,pulse(f))
     }
     if(!studio)burst(aim,1.75*zoom,cl((f-.15)/.85),sun,.92,low?16:26,.4)
    }
   }
   return
  }
  // Release accents follow the wielding joint. Ground effects stay below the view of the next lane.
  if(rig&&i!==2){
   let drive=pulse(cl(f*2.4)),count=low?5:9
   for(let j of sides){
    const src=hand(j>0?1:0)
    if([3,9,14,17].includes(id)){
     for(let n=0;n<count;n++){
      const u=frac(n*.71),a=add(ground,j*(.23+.88*f+u*.55),.06+drive*u*.35,.29-u)
      if(id===14)path(10,v=>add(mid(src,a,v),j*.27*sin(P*v),.21*sin(v*5)),.068,c,drive,1)
      else shard(a,(.09+.19*u)*drive,u*9+f*3,id===9?fire:c,drive,.38)
     }
    }else if(id===11)flame(src,.63*drive+.01,j,drive)
    else if(id===12)blade(src,.33+f*.49,j*8*f,P*1.34,white,drive,.4)
    else if(id===4||id===8)bolt(src,add(src,j*.61,.6+drive,.29),.11,c,drive,j,9,id===4?0x8f4104:0x1d0868,1.8)
    else if(id===13||id===7||id===16){
     for(let n=0;n<5;n++)shard(add(src,j*(.13*n+.64*f),.19*sin(n*4+f*4),-.15*n),.136*drive,n+f*7,n%2?alt:c,drive,.37)
    }else if(id===15){
     for(let n=-1;n<=1;n++)path(12,u=>add(mid(src,aim,u),n*.098*pulse(u),-.33*pulse(u)*(1-drive)),.018,white,drive,1)
    }else if(id===5){
     for(let n=0;n<count;n++){
      const angle=n*D/count+a
      line(pol(src,.42,angle),pol(src,.64+.32*drive,angle+.24),.062,n%2?0xff6a00:0xfff0b0,drive)
     }
    }else if(id===0&&j>0&&rig.disc){
     const shield=joint(rig.disc,0,0,.156)
     for(let n=0;n<5;n++)glint(pol(shield,.438,n*D/5+a),.157,white,drive)
    }
   }
  }
  if(i===0){
   const strike=cl((f-.26)/.73)
   if(strike>0)burst(aim,zoom*1.14,strike,c,.94,low?11:21,.51)
   if(id===0||id===4){
    const v=u=>{
     if(studio){
      u=cl(u-dt/1.91)
      const mount=id===4?rig?.hammer:rig?.disc
      const base=mount?joint(mount):h
      const fall=pulse((u-.08)/.86)
      return add(base,(id===4?-.43:.43)*fall,(id===4?-.48:.34)*fall,.87*fall)
     }
     return add(mid([s.x,s.y,0],aim,sin(P*u)),1.46*sin(D*u),.85*sin(P*u),0)
    }
    for(let j=-1;j<=1;j++)path(24,u=>add(v(max(0,f-u*.34)),0,.095*j),j?.065:.122,id===0?[red,white,blue][j+1]:(j?white:c),1,2)
    const q=v(f)
    glint(q,.56,white)
    if(id===4){
     for(let j of sides)bolt(q,add(q,j*.88,1.24,-.44),.22,c,.98,j,13,0x8f4104,2.1)
     bolt(add(q,0,1.6,-.25),q,.18,gold,.95,3,11,0x8f4104,2.1)
     arc(q,.52,a*7,4.2,.048,c,.9,.3,-.2,1)
    }else{
     loop(q,.54,.048,red,.9);arc(q,.64,11*a,4.5,.055,white,.95)
     crest(q,.34,5,a*8,white,.92)
    }
   }
   if(id===1){
    // One low backhand with compressed vibranium sonic arcs along the leading edge.
    const u=ease(cl(f*1.63))
    for(let n=0;n<4;n++){
     const tip=v=>add(altCentre,zoom*(v*2.7-1.35),zoom*(.48*sin(P*v)-.39+n*.115),.32*sin(P*v))
     path(18,v=>tip(u*v),.082*k,n%2?c:alt,.96,2)
     glint(tip(u),.26*k,alt,.94)
    }
    loop(altCentre,(.45+u*.95)*zoom,.048,c,k*.9)
    for(let n=0;n<3;n++)arc(altCentre,(.4+n*.24+u*.68)*zoom,-.34,a*.62,.046,n%2?alt:c,k,.45)
   }
   if(id===17){
    for(const b of sides){
     const u=cl((f-(b>0?.19:0))*1.46)
     const sweepCenter=studio?add(altCentre,b*.37,-.36,-.19):altCentre
     slash(sweepCenter,(studio?1.24:1.56)*zoom,b*.76,u,b===1?c:white)
     const v=hand(b>0?1:0);glint(v,.39,c,k)
     if(id===17&&rig?.arms)for(let claw of rig.arms[b>0?1:0].claws){
      const tip=joint(claw.end);arc(add(tip,-b*.52,.17),.58,a*b,.89*b,.095,white,k)
     }
    }
   }
   if(id===5){
    const hitU=ease((f-.04)*5.2)
    const charge=s.charged?1.49:1.12
    const intensity=quiet?.72:.96+.04*sin(87*t)
    const size=(studio?.36:.52)*charge*(1+.38*pulse((f-.15)/.45))
    const burnt=0xd92e00,amber=0xff7300,hot=0xffb838,core=0xfff6d2
    // Directional forward-driven MCU Plasma Cannon + flanking wrist mandalas & crackling lightning bolts into aim.
    const gate=add(p,0,studio?1.16:1.56,studio?-.74:-1.45)
    const end=mid(gate,aim,hitU)
    for(const j of [0,1]){
     const hs=hand(j),hp=add(hs,j?-.12:.12,.06,-.32)
     seal(hp,(studio?.42:.56)*(1+.16*k),a*(j?1:-1),12,amber,intensity)
     glint(hp,.42*charge,core,intensity*.96)
    }
    // Blazing woven molten-amber plasma stretched between both palms (Image 2).
    for(let sidx=0;sidx<2;sidx++){
     const weave=u=>{
      const ph=sidx*3.14+t*14,arcV=sin(P*u)*(.22+.08*sidx)
      return add(mid(hand(0),hand(1),u),arcV*sin(u*8+ph),arcV*cos(u*7-ph),-.22*sin(P*u))
     }
     path(9,weave,.28*charge,burnt,.88*intensity,1,0)
     path(9,weave,.15*charge,amber,intensity,1,8)
    }
    seal(gate,(studio?.56:.76)*charge,a*.9,12,amber,intensity*pulse(cl(f*1.4)))
    if(!studio)loop(mid(gate,end,.38),.56*charge,.09,hot,intensity*.9*pulse(hitU))
    bolt(h,gate,studio?.12:.18,hot,intensity,1,12,burnt,2.0)
    // Primary straight-driven fiery magma plasma core (band 8 renders glow+white core in one pass).
    const cannon=u=>{
     const env=sin(P*u)
     return add(mid(gate,end,u),.065*env*sin(u*14-t*16),.055*env*cos(u*12+t*13),0)
    }
    if(!quiet)path(11,cannon,.54*charge,burnt,.88*intensity,1,0)
    path(11,cannon,.29*charge,amber,intensity,1,8)
    // Twin sleek helical plasma whips spiraling forward cleanly around the cannon (Image 3).
    for(const side of sides){
     const whip=u=>{
      const env=sin(P*u)
      return add(mid(gate,end,u),side*env*(studio?.18:.38)*charge*sin(u*8-t*14+side),.18*env*cos(u*7+t*11),0)
     }
     if(!quiet)path(10,whip,.28*charge,burnt,.8*intensity,1,0)
     path(10,whip,.15*charge,amber,.98*intensity,1,8)
    }
    if(!quiet){
     const bAmp=studio?.2:s.charged?.36:.28
     bolt(gate,end,bAmp*1.19,0xffc365,intensity,3,low?10:15,burnt,3.06)
     bolt(gate,end,bAmp*.81,core,intensity*.82,23,low?9:15,amber,1.3)
     bolt(mid(gate,end,.28),add(end,studio?-.42:-.98,.2,.35),bAmp*.8,hot,.96*intensity,9,11,burnt,1.95)
     if(!low||s.charged)bolt(mid(gate,end,.5),add(end,studio?.42:.98,.24,-.3),bAmp*.76,0xffe48e,.96*intensity,13,11,burnt,1.95)
    }
    if(hitU>.14){
     if(s.charged)seal(end,(.68+.34*k)*charge,-a*1.9,10,amber,intensity*pulse(hitU))
     else loop(end,(.62+.32*k)*charge,.11,amber,intensity*pulse(hitU))
     const rayCount=s.charged?7:5
     for(let j=0;j<rayCount;j++){
      const ang=j*D/rayCount+a*.7,len=(studio?.54:1.05)*charge*(.75+.62*frac(j*.618))*pulse(hitU)
      line(end,pol(end,len,ang,.9,.35),.082,j%2?amber:white,intensity)
     }
    }
    if(s.charged){
     for(const side of sides){
      if(!studio)bolt(add(end,side*1.35,3.2,-.6),end,.34,side>0?amber:hot,intensity*pulse(hitU),side*7,13,burnt,2.2)
      shard(pol(end,.78*zoom*k,side*1.2+a),.28,a+side,amber,pulse(f),.45)
     }
    }
    glint(gate,1.15*charge,white,intensity,.22)
    glint(end,min(1.65,size*2.4*zoom),amber,intensity,-.24)
   }
   if(id===2){
     beam(h,aim,c,1,f,.24)
     glint(h,.78,white);burst(aim,zoom*1.44,strike,blue,1,24,.44)
     for(let j of sides)line(add(h,.11*j),add(mid(h,aim,ease(f*3.4)),.14*j),.074,white,k)
     for(let j=0;j<3;j++)loop(mid(h,aim,frac(f*2.2+j/3)),.28+.18*k,.04,blue,.85)
   }
   if(id===3){
    const u=cl((f-.342)/.48),v=ease(u)
    const focus=mid(hand(0),hand(1),.5)
    const front=studio?add(focus,0,0,.55*v):mid(focus,aim,v)
    const scale=studio?1:zoom
    for(let j=0;j<3;j++){
     const progress=cl((u-j*.082)*1.22)
     if(progress<=0||progress>=1)continue
     const radius=(.19+1.43*ease(progress))*scale
     for(const dir of sides){
      const start=dir*P/2-.97+.12*j
      arc(front,radius,start,2.31,.086*scale,0x10291a,pulse(progress)*.76,.7,.18)
      arc(front,radius*.975,start,2.28,.046*scale,j===1?white:c,pulse(progress),.7,.18)
     }
    }
    if(u>0)burst(front,1.67*scale,u,c,.92,low?9:18,.85)
   }
   if(id===9){
    for(let j=0;j<3;j++){
     const u=cl(f*1.5-j*.16),v=mid(h,aim,ease(u*1.77))
     for(let b of sides){
      const e=add(v,b*u*.73*zoom,-.18+j*.22)
      shard(e,.45,b*.68,0x9da3a9,pulse(u),.56,fire)
      line(e,add(e,b*.61,-.57),.098,fire,pulse(u),1)
     }
    }
    quake(ground,1.57*ease(f),f,c,.98);glint(h,.48,alt)
    loop(h,.36,.044,fire,k*.9)
   }
   if(id===6){
    const v=mid(h,aim,ease(f*2.28))
    beam(h,v,c,.98,f,.21)
    for(let j=0;j<5;j++){
     const q=pol(v,(.45+.28*k)*zoom,a+j*D/5,.72,.57)
     shard(q,.24,a+j,c,1);bolt(q,v,.099,c,.84,j,7)
    }
    for(let j=0;j<5;j++)bolt(h,pol(v,.57*zoom,j*2.4+a),.14,c,.87,j,11)
    arc(v,.62*zoom,a*2,4.4,.052,alt,pulse(f),.3,.2,1)
   }
   if(id===7){
    const v=mid(h,aim,ease(f*1.79))
    shard(v,.77*zoom,P*.28,gold,1,.24,fire)
    beam(h,v,alt,.89,f,.15);glint(v,1.21,gold)
    loop(v,.55*zoom,.048,gold,pulse(f)*.9)
    for(let j=0;j<8;j++)shard(pol(v,.46+k*.36,a+j*P/4),.22,a+j*P/4,alt,k)
   }
   if(id===8){
    const q=mid(h,aim,ease(f*2));crest(q,.68*zoom,6,-a,c,.98)
    arc(q,.56*zoom,a*2.5,4.1,.05,alt,pulse(f),.32,-.24,1)
    for(let j of sides)bolt(add(aim,j*1.76,4.5,-1),q,.28,alt,1,j)
   }
   if(id===11){
     const reach=ease(2.8*f)*(1-.85*ease((f-.66)/.34))
     const end=mid(h,studio?add(p,1.45,-.65,.65):aim,reach)
     const at=u=>add(mid(h,end,u),pulse(u)*.32*sin(8*u+a),
      pulse(u)*(.44*cos(6*u+a)-.45),.43*pulse(u))
     hellChain(at,studio?14:low?17:25,k)
     loop(end,.34*zoom,.046,fire,k)
     flame(end,.68*k,2,.91)
   }
   if(id===12){
    const target=studio?add(p,1.42,.08,.64):aim
    const flight=cl((f-.12)/.75)
    const orbit=u=>{
     const outward=u<.32,t=outward?u/.32:(u-.32)/.68
     const reach=outward?ease(t):1-t*t
     const bow=(outward?1:-1)*sin(P*t)
     return add(mid(h,target,reach),.21*bow,.76*bow,.24*bow)
    }
    const q=orbit(flight)
    path(22,t=>orbit(max(0,flight-.23*t)),.138*zoom,0x66bcff,pulse(flight),2,14)
    const bladeAt=t=>pol(q,.44*zoom,a*2.6+t*4.65)
    path(28,bladeAt,.134*zoom,0x96deff,.99,1,10)
    glint(bladeAt(.82),.32*zoom,white,k,a)
   }
   if(id===13){
    for(let j of sides)blade(add(altCentre,0,j*.123),1.54*zoom,-a*1.12+j*.14,2.85,j>0?red:night,1,.24)
    slash(altCentre,2.04*zoom,.68,f,c,2)
    arc(altCentre,1.35*zoom,a*.8,3.6,.058,red,pulse(f)*.88,.25,.2,1)
   }
   if(id===14){
    const prey=studio?add(p,1.25,-.31,.71):aim
    for(let j=0;j<(low?2:4);j++){
     const palm=hand(j%2)
     const at=u=>pol(mid(palm,prey,u),pulse(u)*(.45+j*.14),a+j*2.4+4*u,.84,.45)
     const reach=ease((f-.11-j*.035)/.28)*(1-ease((f-.62)/.34))
     if(reach<.01)continue
     path(22,q=>at(reach*q),.236,0x050511,1,2)
     path(22,q=>add(at(reach*q),0,.091*(1-q),.024),.05,j%2?0x9994dd:white,.81,2,10)
     shard(at(reach),.19,a+j,white,.84,.37,night,0xaa163c)
    }
    burst(prey,zoom*.8,cl((f-.36)/.38),0xb8cfe3,.8,9,.55)
   }
   if(id===15){
    web(aim,1.55*zoom*ease(f*2),.18,1)
    loop(aim,.62*zoom*ease(f*1.8),.044,c,.88)
    for(let j of sides)path(26,u=>add(mid(h,aim,u),.032*j*sin(47*u),.032*j*cos(47*u)),.048,white,.94,1)
    for(let j=0;j<4;j++){const st=add(p,(j%2?-.42:.42),j<2?1.26:.72,-.2);line(st,aim,.045,j%2?white:alt,pulse(f)*.82,1)}
   }
   if(id===16)for(let j=0;j<8;j++){
    const d=j*2.399+t*1.72,q=cl(f*1.61-.064*j)
    const at=u=>pol(mid(p,aim,u),1.36*(1-u),d+u*2.63,.87,.54)
    path(16,u=>at(max(0,q-.32*u)),.083,alt,1,2)
    shard(at(q),.23+.21*q,d+2.63*q,c,1,.27,0x4a5075)
   }
  }
  if(i===1){
   if(id===5){
    const ember=0xff4800,crimson=0xc91426,flare=0xff6e1a,ivory=0xfff4c8
    const bindTarget=studio?add(p,0,.95,-1.05):aim
    const midAnchor=studio?bindTarget:add(p,0,1.25,-8.5)
    const reach=ease(f*2.4),radius=(studio?.72:1.28)*(1.35-.72*ease(f*1.65))*zoom
    const wardPos=add(p,0,studio?1.08:1.58,studio?-.72:-1.65)
    // Molten crimson-amber MCU plasma whips (Image 3) + glowing Seraphim shield mandalas.
    loop(add(p,0,1.22,-.56),.76,.052,ember,.72)
    seal(wardPos,studio?.68:1.02,a*.85,14,flare,.94*pulse(f))
    loop(wardPos,studio?.46:.68,.045,crimson,.9*pulse(f))
    for(const j of [0,1]){
     const palm=hand(j),sign=j?1:-1
     seal(palm,.54,a*sign,12,flare,.98)
     const endPos=mid(palm,bindTarget,reach)
     const tether=u=>add(mid(palm,endPos,u),sign*sin(P*u)*(studio?.32:1.38),sin(P*u)*.38+.15*sin(11*u+a),0)
     path(11,tether,.26,crimson,pulse(f)*.92,1,0)
     path(11,tether,.14,ember,pulse(f),1,8)
     if(reach>.2){
      const midCoil=u=>{
       const ang=sign*(u*D*1.8+a*.8),rr=studio?.55:.86
       return add(midAnchor,cos(ang)*rr,(u-.5)*(studio?1.0:1.6)+sin(ang)*.14,sin(ang)*rr)
      }
      if(!studio){
       path(10,midCoil,.22,crimson,.88*pulse(f),1,0)
       path(10,midCoil,.12,ember,pulse(f),1,8)
      }
      const coil=u=>{
       const ang=sign*(u*D*2.1+a*.65)
       return add(bindTarget,cos(ang)*radius,(u-.5)*(studio?1.25:2.1)+sin(ang)*.16,sin(ang)*radius)
      }
      path(14,coil,.26,crimson,.94*pulse(f),1,0)
      path(14,coil,.14,ember,pulse(f),1,8)
     }
    }
    loop(bindTarget,radius*.92,.11,ember,pulse(f)*.96,0,1)
   }
   else if(id!==15&&![1,4,6,8,9,11,12,14,16,19].includes(id))guardFX(id,p,f,c,alt)
   if(id===15){
    const v=rig?joint(rig.head):add(p,0,.91)
    for(let j=0;j<11;j++){
     const angle=-.22+j*(P+.44)/10,phase=frac(f*2.3+j*.16)
     const start=.35+.15*phase,len=.26+.24*pulse(phase)
     const ray=u=>pol(v,start+u*len,angle+.085*sin(u*11),1,-.16)
     path(9,ray,.078,0xee183b,.94,1)
     path(9,ray,.028,white,.96,1)
    }
    for(const side of sides)arc(v,.67+.44*frac(f*2),side*P/2+.16,1.93,.042,white,pulse(frac(f*2)),.84,-.19)
   }
  }
  if(i===2){
   if([2,3,4,7,10,12,13,15,16].includes(id)){
    const q=cl(f*1.62)
    for(const j of sides){
     const b=add(p,j*.56,.17)
     if(id===2)line(b,add(b,.26*j,-1.42,1.05),.119,blue,k)
     if(id===13||id===7||id===12)for(let n=0;n<5;n++){
      let at=add(b,j*(.54+n*.145),.58-n*.21,-.36)
      shard(at,id===12?.176:.43,j*.68+a*.08,c,k,.23,id===13?night:alt)
     }
     if(id===16)shard(b,.18,a,c,k)
     if(id===15){
      path(16,u=>add(mid(h,add(p,j*1.63,3,-1.3),u),.06*sin(u*20)*j,0),.054,white,k,1)
      line(add(p,j*.36,.95,-.2),add(p,j*1.12,1.68,-.55),.052,gold,k*.92,1)
      glint(add(p,j*1.12,1.68,-.55),.24,alt,k)
     }
    }
    if(q<1){
     if(id===4)seal(ground,1.46*ease(q),a*.45,12,white,pulse(q)*.9,0,1)
     if(id===3)quake(ground,2.21*ease(q),q,c,1-q)
     if(id===4||id===10)for(let j=0;j<14;j++){
      const g=pol(ground,1.28,j*D/14,0,1)
      line(g,add(g,0,q*(id===4?(.75+1.35*frac(j*.69)):(.44+1.15*frac(j*.69)))),.054,id===4?storm[j%4]:(j%3?c:alt),pulse(q),1)
     }
    }
   }else if([5,6,8].includes(id)){
    for(let j=0;j<2;j++){
     const q=add(p,0,0,studio?-.47-j*.41:-1.07-j*3.7),r=1.26+.38*k
     const tone=id===6?(j?0x46ff99:blue):j?alt:c
     if(id===5){if(!j)seal(q,r,a*(j?1:-1),14,0xff7300,.98);else loop(q,r,.12,0xff7300,.96);loop(q,r*.78,.06,0xfff2ba,.96);arc(q,r*.55,a*2,4.4,.095,0xff4800,.94)}
     else for(const s of sides){
      const at=u=>add(q,s*(.91+.24*sin(8*u+a)+.08*sin(u*47)),1.88-3.76*u)
      path(39,at,.147,tone,.91,1)
      for(let m=0;m<7;m++){const v=at(frac(f+m/7));shard(v,.27,j+a,tone,k)}
     }
     if(id===5)for(let z=0;z<16;z++){
      let b=z*2.4+a*1.6,v=pol(q,r,b),tan=pol(v,.14+.56*frac(z*.72),b+1.45)
      line(v,tan,.065,z%3?0xff9818:0xff4400,.96)
      if(z%4===0)glint(tan,.18,0xfff2ba,.88)
     }

     if(id===8)crest(add(q,.97,.93),.41,7,-a*.37,c,.64)
    }
   }else if(id===11){
    // Ignition flashes only. The wheel trails outlast the initial cast.
    for(let j of sides){
     const q=rig?.bike?.chassis.visible?joint(rig.bike.chassis,j*.27,-.31,-1.17):add(ground,j*.23,.28,.52)
     const end=add(q,j*.12,.087,studio?-.61:.83)
     line(q,end,.17,fire,(1-f)*.97)
     glint(q,.34,gold,1-f)
    }
   }else for(const j of sides){
    const v=add(p,j*.65,0,0),hue=j>0?c:alt
    for(let l=0;l<4;l++){
     const q=u=>add(v,j*(.32+u*.6),l*.19-.52+.47*sin(P*u),u*(studio?-.91:2.64))
     path(15,q,.078,hue,.86,2)
     if(id===9||id===0)shard(q(frac(f*2+l*.25)),.26,-j*1.1,c,.87)
    }
    if(id===1)arc(add(ground,0,.12),1.4*k,j*a,2.72,.084,c,k,.31,j*.19)
    if(id===17)slash(add(p,j*.72,-.21,.63),1.01,-j*.94,f,hue)
    if(id===14){
     const bite=pulse((f-.17)/.63)
     const origin=hand(j>0?1:0)
     for(let n=0;n<3;n++){
      const rip=t=>add(origin,j*(.15+.84*t),.46-.21*n-1.18*t+.17*sin(t*P),.28*t)
      path(15,rip,.103,n===1?0xc12145:0xc3d9ff,bite,1,10)
     }
    }
    if(id===9)burst(add(ground,j*.75,0,.32),1.18,f,alt,1,22,.65)
    if(id===0)crest(add(v,j*.41,.15),.36,5,P/2,white,.91)
   }
  }
  if(ult){
   const release=cl((f-.12)*2.93),after=cl((f-.34)*1.56),front=mid(p,aim,ease(release))
   const impact=studio?add(p,0,0,-.34):aim
   const size=zoom*(.86+.19*k),bloom=cl(f*6)
   const point=studio?altCentre:front
   const v=add(p,0,.38,-.32)
   // A brief inward pulse resolves into each hero's own silhouette.
   if(f<.26)for(let j=0;j<14;j++){
    const b=j*2.4+a*.56,u=cl(f/.26),d=1.81-u*1.21
    line(pol(p,d,b),pol(p,d+.28*(1-u),b),.05,j%3?c:alt,pulse(u))
   }
   if(after>0&&![0,6,8,10,12,15].includes(id)&&!clawCast)burst(impact,2.18*zoom,after,alt,.83,low?15:36,.86)
   if(id===0){
    const r=size*(.54+1.2*ease(f*2))
    for(let j=0;j<4;j++){
     const rim=add(impact,0,0,r*(j*.067-.29))
     loop(rim,r*(1-j*.108),.078*size,[red,white,red,blue][j],.72,.98,.17)
     if(!low)for(let k=0;k<6;k++){
      const angle=a*.41+D*k/6
      line(pol(rim,r*(1-j*.108),angle,.98,.17),pol(add(rim,0,0,r*.067),r*(.892-j*.108),angle,.98,.17),.021,white,.49)
     }
    }
    crest(add(impact,0,0,-.036*r),r*.68,5,P*.5,white,.69,.42)
   }
   if(id===1){
    // A faceted panther totem emerges, then detonates in Vibranium Kinetic Release!
    const center=add(impact,0,.47*size,-.36),w=size*(.54+.63*ease(release))
    for(let dir of sides){
     const at=(x,y,z=0)=>add(center,dir*x*w,y*w,(z+.33-.44*x*x-.19*y*y)*w)
     const face=[[0,.71],[.57,.62],[1.06,1.16],[1.01,.33],[1.22,.035],[.81,-.51],[.28,-.92],[0,-.9]]
     for(let l=0;l<face.length-1;l++){
      let A=at(...face[l]),B=at(...face[l+1])
      tri(at(.44,.02),A,B,l%2?0x291552:0x100c2a,.79*k)
      line(A,B,.048,c,k)
     }
     for(let j=0;j<3;j++){
      const A=at(.82,.31-.137*j),B=at(1.39+j*.08,.49-.21*j)
      tri(A,B,at(.88,.11-.13*j),0x732799,.69*k)
      line(A,B,.041,alt,k)
     }
     tri(at(.29,.12),at(.865,.33),at(.65,.066),0xffffff,k)
     line(at(.28,.12),at(.97,.36),.172,c,1.2*k)
     glint(at(.64,.181),.31,white,k)
     tri(at(.52,-.37),at(.71,-.3),at(.47,-.824),0xbd96ff,.9*k)
     const u=cl((f-(dir>0?.27:.12))*1.62)
     if(!clawCast)slash(add(altCentre,.44*dir,-.26),1.62*size,dir*.84,u,dir===1?c:alt,4)
     arc(impact,size*(.7+1.1*ease(f)),a*dir*2.2,3.6,.078,dir>0?c:alt,pulse(f)*.92,.32*dir,.24,1)
    }
    loop(impact,size*(.48+1.62*ease(f)),.084,c,pulse(f)*.96)
    if(!clawCast)glint(impact,size*1.02,white,pulse(f))
   }
   if(id===2){
    const reactor=rig?joint(rig.torso,0,.474,.339):v
    const dest=studio?add(reactor,1.22,-.93,1.67):aim
    const tip=mid(reactor,dest,ease(release*3.4))
    seal(reactor,.55,a*2,6,blue,pulse(f)*.9,0,1)
    for(let j=0;j<3;j++){
     const b=P*.5+j*D/3
     line(pol(reactor,.19,b),pol(reactor,.19,b+D/3),.066,white,1)
     for(let l=0;l<6;l++){
      const u=frac(f*3+l/6),loc=v=>pol(mid(reactor,tip,v),(.14+v*.6)*pulse(v),b+.53*v)
      line(loc(u),loc(max(0,u-.21)),.076,blue,pulse(u))
     }
    }
    for(let side of sides){
     const root=joint(rig.torso,side*.3,.538,.31)
     line(root,reactor,.068,blue,1-release)
     path(19,u=>add(mid(reactor,tip,u),side*.16*pulse(u),-.14*pulse(u),0),.134,white,.78,1)
    }
    glint(reactor,1.22,blue,1)
    beam(reactor,dest,blue,.95,release,studio?.37:.54)
    for(let j=0;j<4;j++){const u=frac(release*2+j*.25);loop(mid(reactor,dest,u),.3+.32*u,.052,j%2?blue:white,pulse(u))}
    for(let j of sides)beam(hand(j>0?0:1),dest,alt,.82,release,.11)
    burst(tip,size*1.2,frac(f*2.6),gold,.96,28,.68)
   }
   if(id===3||id===9){
    const place=studio?ground:add(ground,0,0,-1.13-6*release)
    const fracture=id===3?cl((f-.335)/.55):f
    if(fracture>0){
     const crackRadius=id===3?ease(fracture*1.56):bloom
     quake(place,(studio?2.15:3.9)*crackRadius,fracture,id===3?0x182b0c:0x220a04,.95)
     quake(place,(studio?2.05:3.75)*crackRadius,fracture,c,.98)
     loop(place,(studio?1.9:3.4)*ease(fracture),.15,id===3?0x16290a:0x220904,.88)
     loop(place,(studio?1.88:3.36)*ease(fracture),.09,id===3?0x94ff47:fire,.94)
    }
    arc(impact,size*(.7+1.1*ease(f)),a*1.4,4.2,.07,id===3?0x9cff4d:fire,pulse(f)*.88,.2,-.15,1)
    for(let j=0;j<16;j++){
     let b=j*D/16,r=(studio?1.58:2.55)*(.55+.47*release),q=pol(place,r,b,0,1)
     const u=cl(fracture*1.54-(j%4)*.091)
     const nearCamera=studio&&sin(b)>0
     const height=pulse(u)*(nearCamera?.29:id===3?1.05:1.42)
     let e=add(q,.34*cos(b),height*(1.22+.94*frac(.32*j)),.28*sin(b))
     if(u>0&&u<1){
      tri(q,add(q,.30,0,.18),e,id===3?0x465931:0x763b25,.9)
      tri(q,add(q,-.29,0,.18),e,0x1f1422,.96)
      line(q,e,.082,j%2?c:alt,.99)
      if(id===9)flame(e,.46,j,.88)
      else shard(add(e,0,.18),.21,b+3*a,0x7ca844,.98,.64)
     }
    }
    for(let j of sides)path(20,u=>add(ground,j*(.65+.18*sin(65*u)),.06,-(studio?2:16)*release*u),.14,c,ease(fracture*5))
   }
   if(id===4||id===8){
    const n=id===4?(low?3:5):(low?3:6)
    if(id===4){
     for(let s=0;s<3;s++)arc(add(p,0,studio?1.9:3.1,-.3),size*(.75+.28*s),a*(s%2?-1.4:1.2),D*.78,.095,storm[s],pulse(f)*.94,.45,.35,1)
     seal(impact,size*1.48*ease(f*1.3),a*.35,12,c,pulse(f)*.94,0,1)
     bolt(add(impact,0,studio?2.9:6.8,0),impact,.44,gold,pulse(f),11,14,0x8f4104,2.2)
    }else{
     arc(impact,size*1.34*ease(f*1.5),-a*1.6,4.8,.095,0x14082b,pulse(f)*.88,.34,-.25,1)
     arc(impact,size*1.32*ease(f*1.5),-a*1.6,4.8,.052,c,pulse(f)*.94,.34,-.25,1)
    }
    for(let j=0;j<n;j++){
     const b=D*j/n+a*.067,q=pol(impact,size*1.42,b,1,.3),u=cl(f*1.63-.071*(j%5))
     if(id===4){
      if(u>0&&u<1)bolt(add(q,.59*sin(j),studio?2.67:6.43,0),q,.36,j%2?c:gold,pulse(u),j,12,0x8f4104,2.0)
      if(j===0)bolt(h,add(h,.35,4,-.36),.32,gold,k,8,12,0x8f4104,2.0)
     }else{
      const star=add(q,(1-ease(u*1.5))*1.84,(1-ease(u*1.5))*3.72,0)
      crest(star,size*.28,5,a+j,0x14082b,pulse(u)*.9)
      crest(star,size*.23,5,a+j,alt,pulse(u))
      line(star,add(star,.54,1.24,-.44),.18,0x16092e,pulse(u)*.85,1)
      line(star,add(star,.54,1.24,-.44),.11,c,pulse(u),1)
     }
     glint(q,.62*size,white,pulse(u))
    }
   }
   if(id===5&&s.key==='bands'){
    // Two counter-wound Crimson Bands of Cyttorak tighten around the target on impact.
    const center=studio?add(p,.14,0,-.54):aim
    const radius=size*(1.72-.94*ease(release))
    for(const sign of sides){
     const palm=hand(sign<0?0:1)
     glyph(palm,.64,-a*sign,0xff6b3d,.96)
     const strand=u=>{
      const angle=sign*(u*D*2.35+a*.55)
      return add(center,cos(angle)*radius,(u-.5)*size*2.65+sin(angle)*.19,sin(angle)*radius)
     }
     bolt(palm,strand(0),.095,0xff4936,.88,sign,10)
     path(52,strand,.17,0xb8142b,.96,1)
     path(52,u=>add(strand(u),0,.055,0),.044,0xff9e54,1,1)
    }
    seal(center,radius*.86,-a,12,0xff4f3a,pulse(f)*.92,0,1)
   }
   if(id===6){
    for(let j=0;j<6;j++){
     const b=P*.5+(j-2.5)*.59+a*.11,q=pol(add(p,0,-.31,studio?-.88:0),1.47,b,.88,.23)
     shard(q,.271,b+a,stones[j],1,.67)
     const g=studio?h:impact
     const arch=studio?Math.max(0,1.48-q[1])*.84:0
     const track=u=>add(mid(q,g,u),.27*sin(b+u*9+a)*pulse(u),(.17*cos(b+u*6)+arch)*pulse(u),studio?-1.1*pulse(u):0)
     if(!studio)path(24,track,.121,stones[j],1,1,14)
     const v=frac(f*2+.24*j)
     glint(track(v),.36,stones[j],pulse(v))
     const origin=studio?joint(rig.arms[1].stones[j]):impact
     for(let z=studio?1:0;z<(studio?2:3);z++){
      const theta=b+.23*z,diameter=size*(.51+.55*release+.22*z)
      const pos=pol(impact,diameter,theta,.88,.23)
      const corner=pol(impact,diameter+.33,theta+.08,.88,.21)
      tri(pos,corner,pol(impact,diameter*.71,theta+.22),stones[j],.38*k)
      line(pos,corner,.054,stones[j],k)
      if(z===1){
       const edge=studio?add(origin,.67*cos(theta),.61*sin(theta),-.22):pos
       bolt(origin,edge,studio?.056:.097,stones[j],k,j,9)
      }
     }
     glint(q,.62,stones[j])
    }
    loop(impact,size*(.48+1.12*release),.075,white,.85)
    seal(impact,size*1.35*ease(f*1.6),a*.45,12,0xd46bff,pulse(f)*.82,0,1)
   }
   if(id===7){
    let r=size*(.35+1.02*ease(f*2.1))
    for(let j=0;j<36;j++){
     const b=j*D/36+a*.13,q=pol(impact,r,b),e=pol(impact,r,b+D/36)
     tri(impact,q,e,0x100819,.96)
     line(q,e,.18,gold,1.31)
     shard(pol(impact,r*1.21,b),(.16+.39*frac(7.63*j))*r,b,alt,.94,.22,fire)
    }
    for(let j=0;j<6;j++){
     const angle=j*D/6-a*.42
     arc(impact,r*1.18,angle,.72,.032,fire,k)
     glint(pol(impact,r*1.18,angle),.25,gold,k)
    }
    arc(impact,r*1.089,a*2,3.52,.084,fire,1)
    arc(impact,r*1.34,-a*1.7,4.2,.058,gold,pulse(f)*.9,.48,-.32,1)
    for(const s of sides)line(impact,add(impact,0,s*r*1.65),.068,white,pulse(f)*.92,1)
    glint(pol(impact,r,a),1.16,white)
   }
   if(id===11){
    const skull=add(impact,0,.38*zoom)
    loop(impact,size*1.12*ease(f*1.8),.066,fire,pulse(f)*.88)
    for(let s=0;s<6;s++)line(impact,pol(impact,size*1.12,s*D/6+a*2.2),.036,gold,pulse(f)*.8,1)
    for(let j of sides){
     const at=u=>add(skull,j*size*(.21+1.48*u),size*(.18+.69*u*u-.48*sin(P*u)),.17)
     path(18,at,.177,fire,.95,1)
     for(let m=0;m<15;m++){
      const u=m/14,w=at(u)
      const tip=add(w,j*.14*size,.76*size*sin(P*u),.03)
      flame(w,(.19+.68*pulse(u)+.13*sin(9*t+m))*size,m,.92)
      if(m%3===0)line(tip,add(tip,j*.09,.31),.053,gold,.93)
     }
     const v=add(skull,j*.63*size,.014,.19)
     tri(v,add(v,.72*j,.33),add(v,.42*j,-.18),0x290413,.89)
     line(v,add(v,.69*j,.23),.128,white,.96)
     glint(v,.57,gold)
    }
    for(const j of sides){
     const eye=rig?joint(rig.head,.067*j,0,.161):h,q=add(skull,j*.43*size,.12)
     if(!studio)beam(eye,q,fire,.94,release,.136)
     else line(eye,add(eye,j*(.31+release*.77),.17,.03),.078,fire,.86)
     glint(q,.64,gold,.94,-j*.31)
     blade(q,.3*size,.51,3.13,fire,.91,.52)
    }
   }
   if(id===12){
    const r=size*1.64
    blade(impact,r,-P*.34+a*.14,P*1.55,blue,.55,.16)
    for(let j=0;j<(studio?0:6);j++){
     const b=j*D/12+a*.44,v=add(impact,(j-5.5)*.35*size,1.9-3.1*frac(f*1.32+j*.16))
     blade(v,size*.24,b+a,4.54,j%2?blue:white,.97,.49)
     if(!studio)line(add(v,1.3,4.4,-1),v,.078,white,.88,1)
    }

   }
   if(id===13){
    seal(impact,size*1.48*ease(f*1.5),a*.28,12,red,pulse(f)*.85,0,1)
    const dragons=studio?3:(s.charges??3)
    for(let j=0;j<dragons;j++){
     const ang=j*D/dragons,v=cl((f-j*.071)*1.34)
     const at=u=>pol(studio?add(p,0,0,-.32):mid(p,aim,u),studio?1.31:1.42+1.4*pulse(u),ang+u*4.72,.9,.34)
     const q=at(v),b=ang+v*4.72
     let last=q,prev=q
     for(let m=1;m<=24;m++){
      const u=m/24,ctr=at(max(0,v-u*.46)),r=.173*size*(1-u)*(.89+.146*cos(m*P))
      const A=pol(ctr,r,b-u*1.98),B=pol(ctr,-r,b-u*1.98)
      tri(last,prev,A,0x230720,.93);tri(A,B,prev,0x150a1c,.95)
      line(last,A,.054,red,.98);line(prev,B,.035,c,.95)
      prev=B;last=A
     }
     const pointAt=(x,y,z=.14)=>add(q,size*(x*cos(b)-y*sin(b)),size*(x*sin(b)+y*cos(b)),z)
     for(let side of sides){
      const A=(x,y)=>pointAt(x*side,y),flap=sin(t*9+j)*.18
      const wing=[[.06,.01],[.24,.32],[.54,.41+flap],[.89,.26+flap],[.68,.12+flap],[.67,-.13+flap],[.52,-.04],[.39,-.26],[.26,-.19],[.11,-.39]]
      for(let m=0;m<wing.length-1;m++){
       const a=A(...wing[m]),d=A(...wing[m+1])
       tri(A(.05,-.14),a,d,m%2?0x63112c:0x3d061d,.96)
       line(a,d,.035,red,.89)
       if(m%2===1)line(d,A(.05,-.14),.029,red,.83)
      }
      tri(A(0,.34),A(.19,.13),A(0,-.12),0x240819,1)
      tri(A(.06,.16),A(.24,-.18),A(.17,.13),0x91122a,1)
      line(A(0,.34),A(.19,.13),.038,red,1)
      glint(A(.08,.16),.108,red)
     }
    }
   }
   if(id===14){
    for(let j of sides){
     const clampBite=Math.exp(-(((f-.42)/.087)**2))
     const center=studio?add(p,0,-.63,.7):altCentre
     const jaw=u=>add(center,u*(1.43-.13*clampBite)*size,j*(.96-.72*clampBite-.12*u*u)*size,.05+.16*clampBite)
     for(let m=-9;m<=9;m++){
      const u=m/10,v=jaw(u),w=jaw(u+.1),tip=add(mid(v,w,.5),-.084*u,-j*(.23+.24*frac(.71*m))*(1-.41*clampBite)*size,.12)
      tri(v,w,tip,0xd6e5f3,.88);line(v,tip,.041,white,1)
      tri(v,w,add(w,0,j*.31),0x030409,.87)
     }
     path(27,u=>jaw(2*u-1),.243,0x220418,.98)
     path(27,u=>add(jaw(2*u-1),0,j*.045,.04),.105,0xbc0c36,.93,1,10)
    }
    burst(impact,size*1.05,cl((f-.4)*3),0xb8cfe3,.85,12,.6)
   }
   if(id===15){
    if(!studio)loop(impact,size*(.62+1.05*bloom),.05,c,pulse(f)*.85)
    for(let j=0;j<4;j++){
     let b=j*D/4+a*.14+.785,U=pol(add(p,0,j<2?.24:-.14),1.76,b),V=pol(impact,.54*size,b+.63)
     const shin=mid(U,V,ease(cl(3.8*f-j*.26)))
     for(let [from,to] of [[v,U],[U,shin]]){
      path(8,u=>mid(from,to,u),.085,gold,.86,1,10)
     }
     glint(U,.34,white,pulse(f))
     blade(shin,.45,b+a,3.48,gold,.98,.42)
     if(!studio)burst(V,size*.68,cl(2*f-j*.19),gold,.9,8)
    }
   }
   if(id===16){
    // A field tears a pair of steel structures into plate-sized fragments.
    for(const j of sides){
     const palm=hand(j>0?1:0)
     for(let l=0;l<14;l++){
      let u=cl((f-.019*(l%6))*1.27),h=(l-6.5)*.224
      const base=add(impact,j*(1.29+.34*sin(l*8.5)),h,-.35)
      const v=add(base,j*(1.93*after*after-.72*pulse(u)),.36*sin(l+t*4)*u,u*.34)
      const r=.34+.18*frac(l*.41),theta=j*(.21+u*(1.45+l*.31))
      const A=pol(v,r,theta),B=pol(v,r*.29,theta+P*.5),C=pol(v,-r,theta),E=pol(v,-r*.38,theta+P*.5)
      tri(A,B,C,0xa6c5dd,.92);tri(A,C,E,0x342b56,.97)
      line(A,B,.056,white,1);line(A,C,.064,c,1)
      if(l%3===0)bolt(palm,v,.161,l%2?blue:c,pulse(u),l,12)
      if(l%2)line(v,base,.042,c,k)
     }
     for(let l=0;l<4;l++){
      const w=cl(f*2.6-l*.27),v=add(impact,j*(.22+1.69*w),0,.09)
      path(30,u=>add(v,j*.12*sin(u*32+a),1.87-3.74*u),.148,c,pulse(w),1)
     }
     glint(palm,.71,c)
    }
   }
   if(id===17){
    for(let j=0;j<6;j++){
     const u=cl(3.78*(f-.109*j)),b=j*2.4
     slash(pol(altCentre,.31*size,b),1.58*size,b,u,j%2?white:0xd1e4f9)
     if(u>0&&u<1)burst(pol(altCentre,.52*size,b),size*.96,u,0xff7d23,.94,13,.62)
    }
    if(after>.4)for(let j of sides)slash(altCentre,1.78*size,j*.79,cl((after-.4)*1.68),white)
   }
  }
  power=1
 }

 return {feedback,weather,hostile,arcaneRay,doomRay,moving,reset,begin,bind,finish,travel,skill,releaseAtJoints,cue,stats:()=>({vertices:n,triangles:l/3,overflow:over,finite:arr.subarray(0,n*9).every(Number.isFinite)})}
}
