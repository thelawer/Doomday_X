import {fitJoints,bendShader,contourLimbs} from './heroes/joints.js'
import {finishFor,surfaceDetail} from './heroes/finishes.js'
// Geometry and material tools for the articulated cast. All coordinates are joint local.
import * as T from 'three'
export const pi=Math.PI,tau=pi*2,sides=[-1,1],v=(...a)=>new T.Vector3(...a)
export const fabric=0,skin=1,metal=2,leather=3,light=4,hair=5,cloak=6,abyss=10
export const black=0x0b1018,onyx=0x1b2030,gold=0xe2a345,bronze=0x9c5620,silver=0xc1d0dc,steel=0x576579,white=0xecece4,crimson=0xb41029,sky=0xa0eeff
export const g=(p,x=0,y=0,z=0,name='')=>{let a=new T.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a}
const box=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),sphere=new T.SphereGeometry(1,18,12),cyl=new T.CylinderGeometry(1,1,1,24)
const grain=new Uint8Array(256*256*4)
let seed=19472
for(let i=0;i<grain.length;i++){seed=seed*16807%2147483647;grain[i]=seed%256}
const grainTex=new T.DataTexture(grain,256,256);grainTex.wrapS=grainTex.wrapT=T.RepeatWrapping;grainTex.minFilter=T.LinearMipMapLinearFilter;grainTex.magFilter=T.LinearFilter;grainTex.generateMipmaps=true;grainTex.needsUpdate=true
const paint=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{grain:{value:grainTex},finish:{value:new T.Vector3()},edgeTint:{value:new T.Color(0)}},vertexShader:`
attribute vec4 surface;
#ifdef CAST_LIGHT
uniform vec4 emitter;
varying vec3 toEmitter;
#ifdef FORGE_LIGHT
 uniform vec3 secondPalm;
 varying vec3 toPalm;
#endif
#endif
#ifdef SOFT_JOINTS
${bendShader}
#endif
#ifdef SOLAR_SHIFT
varying float solarHeight;
#endif
varying vec4 albedo;
varying vec3 nn,eye,coord,worldN;
varying vec2 tex;
void main(){
  vec3 point=position,axis=normal;
  #ifdef SOFT_JOINTS
   deform(point,axis);
  #endif
  albedo=surface;nn=normalMatrix*axis;coord=point;tex=uv;
  worldN=normalize(mat3(modelMatrix)*axis);
  #ifdef SOLAR_SHIFT
  solarHeight=(modelMatrix*vec4(point,1.)).y;
  #endif
  vec4 p=modelViewMatrix*vec4(point,1.);
  #ifdef CAST_LIGHT
  toEmitter=(viewMatrix*vec4(emitter.xyz,1.)).xyz-p.xyz;
  #ifdef FORGE_LIGHT
   toPalm=(viewMatrix*vec4(secondPalm,1.)).xyz-p.xyz;
  #endif
  #endif
  eye=-p.xyz;gl_Position=projectionMatrix*p;
}`,fragmentShader:`
uniform sampler2D grain;
uniform vec3 finish,edgeTint;
#ifdef CAST_LIGHT
uniform float shadowForm;
#ifdef SOLAR_SHIFT
uniform vec2 solarFront;
#endif
#endif
#ifdef CAST_LIGHT
uniform vec4 emitter;
uniform vec3 radiance;
varying vec3 toEmitter;
#ifdef FORGE_LIGHT
 uniform vec3 secondPalm;
 varying vec3 toPalm;
#endif
#endif
#ifdef SOLAR_SHIFT
varying float solarHeight;
#endif
varying vec4 albedo;
varying vec3 nn,eye,coord,worldN;
varying vec2 tex;
float band(float x,float a,float b){return smoothstep(a,a+.04,x)*(1.-smoothstep(b-.04,b,x));}
vec3 studioEnv(vec3 R,float rough){
  float up=clamp(R.y*.5+.5,0.,1.);
  vec3 skyCol=mix(vec3(.04,.065,.11),vec3(.24,.36,.52),pow(up,1.4));
  float softboxA=smoothstep(.58,.88,dot(R,normalize(vec3(-.55,.68,.48))));
  float softboxB=smoothstep(.64,.92,dot(R,normalize(vec3(.74,.45,-.36))));
  float horizon=exp(-abs(R.y)*5.5)*.38;
  vec3 env=skyCol+vec3(1.45,1.38,1.25)*softboxA*mix(1.1,.35,rough)+vec3(.45,.78,1.25)*softboxB*mix(.95,.3,rough)+vec3(.18,.24,.32)*horizon;
  return env;
}
void main(){
 vec3 N=normalize(nn), V=normalize(eye);
 if(dot(N,V)<0.) N=-N;
 float style=albedo.w, facing=max(0.,dot(N,V));
 vec3 base=albedo.rgb;
 vec2 uv=coord.xy+coord.z*vec2(.47,.64);
 vec4 grit=texture2D(grain,uv*vec2(.72,1.08));
 float wear=texture2D(grain,uv*vec2(.16,1.85)).r;
 float rim=pow(max(0.,1.-facing),3.1);
 vec3 L=normalize(vec3(-.58,.78,.48));
 vec3 L2=normalize(vec3(.82,.24,.38));
 vec3 L3=normalize(vec3(.18,.58,-.79));
 vec3 H=normalize(V+L);
 vec3 H2=normalize(V+L2);
 float d=dot(N,L);
 float nh=max(0.,dot(N,H));
 float nh2=max(0.,dot(N,H2));
 float bounce=max(0.,dot(N,normalize(vec3(.76,-.34,.31))));
 float backRim=pow(max(0.,dot(N,L3)),2.6)*(.35+.65*rim);
 float key=.54*max(0.,d)+.33*smoothstep(-.19,.43,d)+.13*smoothstep(.58,.88,d);
 float fill=.22*max(0.,dot(N,L2));
 vec3 tone=vec3(.074,.088,.15)+key*vec3(1.22,1.11,.99)+fill*vec3(.56,.76,1.06)+bounce*vec3(.13,.17,.26);
 vec3 value=base*tone;
 float graininess=(grit.r-.5)*.11+(wear-.5)*.06;
 if(style>5.5&&style<6.5){
  float u=min(tex.x,1.-tex.x), hem=tex.y;
  float trim=band(u*8.,.055,.091)+band(u*8.,.149,.19)+band(hem*5.,.05,.095)+band(hem*5.,.135,.165);
  float pattern=abs(fract(tex.x*34.)-.5)+abs(fract(tex.y*38.)-.5);
  float weave=1.-smoothstep(.14,.49,34.*fwidth(tex.x));
  value*=.98-.035*weave*(1.-smoothstep(.41,.56,pattern));
  vec3 goldTrim=(
   abs(style-6.005)<.004?vec3(.78,.86,.97):
   abs(style-6.015)<.004?vec3(.62,.24,.72):
   abs(style-6.025)<.004?vec3(.78,.58,.20):
   abs(style-6.04)<.008?vec3(.78,.68,.46):
   abs(style-6.055)<.008?vec3(.92,.68,.22):
   abs(style-6.08)<.01?vec3(.70,.56,.19):
   abs(style-5.9)<.01?vec3(.04,.04,.07):
   base.b>base.r*1.5&&base.r>.14?vec3(.42,.28,.72):vec3(.88,.54,.17)
  );
  if(abs(style-6.08)<.01)value*=.82+.18*smoothstep(.35,.75,hem);
  if(abs(style-6.04)<.008)trim=0.;
  value=mix(value,goldTrim*(tone+.35*pow(nh,24.)),clamp(trim,0.,1.)*.82);
  float x=abs(tex.x-.5),y=tex.y-.66;
  if(style>6.35){
    vec2 p=vec2((tex.x-.5)*.93,(tex.y-.62)*2.);
    float d=length(p),a=atan(p.y,p.x+.00001);
    float circle=1.-smoothstep(.002,.005,min(abs(d-.167),abs(d-.132)));
    float points=1.-smoothstep(.003,.006,abs(abs(p.x)+abs(p.y)-.101));
    float rays=step(.97,cos(a*12.))*smoothstep(.13,.14,d)*(1.-smoothstep(.19,.2,d));
    float hemline=1.-smoothstep(.002,.006,abs(hem-.07-.23*x));
    value=mix(value,vec3(.68,.58,.96)*(tone+.24),clamp(circle+points+rays+hemline,0.,1.));
  }else if(style>6.15){
    vec2 p=vec2((tex.x-.5)*(.76+.46*(.65-tex.y)),(tex.y-.65)*2.0);
    float r=length(p), a=atan(p.y,p.x+.00001);
    float rays=(1.-smoothstep(.004,.01,abs(cos(8.*a))*.046+(r-.14)*.065))*smoothstep(.125,.13,r)*(1.-smoothstep(.181,.188,r));
    float crest=1.-smoothstep(.003,.007,min(abs(r-.104),abs(r-.125)));
    float border=1.-smoothstep(.002,.006,abs(hem-.072-.38*x));
    float gem=1.-smoothstep(.034,.041,abs(p.x)+.58*abs(p.y));
    value=mix(value,vec3(.97,.48,.117)*(tone+.14),clamp(crest+rays+border+gem,0.,1.));
  }
  if(style>5.98&&style<6.15){
    float fold=cos(tex.x*37.7+sin(hem*5.)*.48);
    float width=max(.002,fwidth(u));
    float row=hem-.049-.042*x;
    float filigree=abs(fract(hem*16.)-.5)+abs(fract(u*16.)-.5);
    float braid=1.-smoothstep(.03,.03+width*12.,abs(filigree-.4));
    float piping=1.-smoothstep(.002,.002+width,min(abs(u-.049),abs(row)));
    float ornate=style>6.015?1.:.42;
    float gold=max(piping,braid*ornate*(1.-smoothstep(.05,.068,min(u,hem))));
    if(abs(style-6.04)<.008){
     gold=.19*(1.-smoothstep(.002,.005,abs(min(u,hem)-.023)));
     value*=.85+.16*cos(tex.x*31.+hem*2.);
    }
    if(abs(style-6.025)<.004)gold=piping*.63;
    if(style>6.1){
     float knot=abs(sin(tex.x*37.7+hem*13.)*sin(tex.x*37.7-hem*13.));
     value+=base*.29*smoothstep(.61,.85,knot);
    }
    value*=.86+.13*fold;
    value=mix(value,goldTrim*(tone+.22),gold*.86);
  }
  if(abs(style-6.005)<.004){
    vec2 moon=vec2((tex.x-.5)*1.13,(hem-.648)*1.89);
    float crescent=(1.-smoothstep(.124,.129,length(moon)))*smoothstep(.102,.108,length(moon-vec2(.041,.034)));
    float seam=1.-smoothstep(.003,.007,abs(hem-.085-.32*x));
    float pleats=pow(abs(sin(21.99*tex.x+hem*.7)),6.);
    value*=vec3(.81,.876,.94)*(.9+.1*pleats);
    value=mix(value,vec3(.23,.36,.54)*(tone+.45),max(crescent,seam)*.84);
  }
  if(abs(style-6.08)<.01){
    float q=x+.68*abs(y);
    float badge=1.-smoothstep(.002,.005,abs(q-.117));
    badge+=1.-smoothstep(.002,.004,abs(length(vec2(x,y*.94))-.132));
    if(q<.116)badge+=1.-smoothstep(.002,.005,min(x,abs(x-.63*y)));
    value=mix(value,vec3(.78,.63,.21)*(tone+.28*pow(nh,28.)),clamp(badge,0.,1.)*.82);
  }
  if(abs(style-5.9)<.01){
    float miasma=sin(tex.x*19.+tex.y*11.)*cos(tex.x*13.-tex.y*17.);
    float fissure=abs(sin(tex.x*41.+sin(hem*6.+miasma)*1.27+sin(tex.x*19.)*3.));
    float tendril=(1.-smoothstep(.018,.12,fissure))*smoothstep(.19,.85,abs(miasma));
    float fold=.0014*smoothstep(-.3,.6,miasma)+.017*pow(1.-facing,3.1)+.007*backRim;
    value=vec3(fold+.026*tendril+.016*(1.-smoothstep(.0,.017,min(u,hem))));
  }else{
    value+=base*pow(max(0.,1.-facing),2.2)*.22+vec3(.035,.045,.065)*rim;
  }
 }
 if(style>9.5){
  float rimEdge=pow(max(0.,1.-facing),4.2);
  // Keep the silhouette readable against the night sky without a coloured fill.
  value=vec3(.00018+.037*rimEdge+.013*backRim+.0026*key);
 }else if(style>8.5){
  float weave=sin(uv.x*611.+uv.y*204.)*sin(uv.y*568.-uv.x*147.);
  float sheen=pow(max(0.,1.-facing),2.2);
  value=base*tone*(1.+.13*weave*(1.-smoothstep(.001,.009,fwidth(uv.x))));
  value+=base*.38*pow(nh,18.)+vec3(.04,.14,.075)*sheen+vec3(.12,.22,.16)*pow(nh2,16.);
 }else if(style>7.5){
  vec3 R=reflect(-V,N);
  float brush=sin(uv.y*280.+wear*6.)*.03;
  vec3 env=studioEnv(R,.22+brush);
  float spec=pow(nh,72.)*1.05+pow(nh,18.)*.28+pow(nh2,38.)*.45;
  float hotStrip=pow(max(0.,dot(N,normalize(vec3(.81,-.58,.09)))),4.5);
  value=base*(.22+.38*tone+env*.78)+(.06+sqrt(base)*0.65)*spec;
  value+=vec3(.78,.04,.07)*hotStrip*.55;
 }else if(style>6.5){
  vec3 R=reflect(-V,N);
  float spec=pow(nh,88.)*1.15+pow(nh,22.)*.25+pow(nh2,46.)*.45;
  vec3 env=studioEnv(R,.12);
  vec3 slick=mix(vec3(.42,.08,.24),vec3(.12,.38,.68),rim);
  value=base*(tone*.92)+env*(.08+.22*rim)+vec3(.92,.96,1.)*spec*.55+slick*(.22*rim+.14*pow(nh,12.));
  graininess*=1.1;
 }else if(abs(style-2.)<.25){
  vec3 R=reflect(-V,N);
  float brush=sin(uv.x*320.+uv.y*90.)*.035;
  vec3 env=studioEnv(R,.16+brush);
  float spec=pow(nh,84.)*1.25+pow(nh,20.)*.34+pow(nh2,44.)*.52;
  vec3 fres=mix(base,vec3(.95,.98,1.),.22+rim*.65);
  value=base*(.36*tone)+fres*env*.62+(.14+sqrt(base)*.72)*spec;
  graininess*=.85;
 }else if(abs(style-1.)<.25){
  float wrap=smoothstep(-.48,.42,d);
  float sss=wrap*(1.-smoothstep(.04,.62,d));
  float spec=pow(nh,38.)*.064+pow(nh,9.)*.023;
  value=base*(vec3(.204,.159,.164)+vec3(.94,.87,.82)*mix(key,wrap,.32)+.22*fill+.16*bounce);
  value+=base*vec3(.22,.064,.032)*sss+vec3(1.,.92,.86)*spec;
  graininess*=.45;
 }else if(abs(style-4.)<.25){
  float core=.85+.75*pow(facing,.65);
  value=base*(1.35+core*.55)+vec3(.12,.14,.16)*facing;
 }else{
  float weave=sin((uv.x+uv.y)*785.)*sin((uv.y-uv.x)*787.)*(1.-smoothstep(.001,.006,fwidth(uv.x)+fwidth(uv.y)));
  value*=1.+.09*weave;
  if(abs(style-3.)<.25){
   value+=vec3(.09,.08,.075)*pow(nh,22.)+base*.12*rim;
  }else if(abs(style-5.)<.25){
   float strand=pow(max(0.,sin((N.y+.28)*3.14159)),14.);
   value=value*(.86+.26*wear)+base*.28*strand+vec3(.14,.11,.08)*strand*.35;
  }else{
   value+=base*pow(max(0.,1.-facing),2.3)*.18+vec3(.04,.05,.07)*pow(nh,12.);
  }
 }
 float ao=.82+.18*smoothstep(-.4,.6,worldN.y*.5+.5);
 float hatch=dot(uv,vec2(54.,-35.));
 float mask=(1.-smoothstep(.18,.56,fwidth(hatch)))*(1.-smoothstep(-.04,.22,d));
 float stroke=smoothstep(.76,.94,sin(6.283*hatch+.28*(wear-.5)));
 if(style<9.5)value*=ao*(1.+graininess-(abs(style-1.)<.25?0.:.044)*mask*stroke);
 if(abs(style-4.)>.25&&style<9.5&&abs(style-5.9)>.01){
  float cloth=style>5.5&&style<6.5?.56:1.;
  float cold=pow(max(0.,dot(N,normalize(vec3(.92,.44,-.24)))),4.2);
  float hot=pow(max(0.,dot(N,normalize(vec3(-.91,.41,-.34)))),5.2);
  float crown=pow(max(0.,dot(N,normalize(vec3(.15,.91,-.28)))),4.6);
  value+=(vec3(.15,.50,.98)*(cold*.54+rim*.21)+vec3(.98,.58,.29)*hot*.44+vec3(.48,.61,.82)*crown*.36+base*backRim*.48)*cloth;
  value*=.64+.36*smoothstep(.005,.1,facing);
 }
 // Retain the original skin and emissive response under the costume grade.
 if(abs(style-1.)>.25&&abs(style-4.)>.25&&style<9.5){
  float luma=dot(value,vec3(.2126,.7152,.0722));
  value=max(vec3(0.),mix(vec3(luma),value,1.14))*(.79+.24*smoothstep(.03,.44,luma));
 }
 #ifdef KINETIC_SUIT
 if(abs(style-3.)<.25){
  #ifdef CAST_LIGHT
   float piping=smoothstep(.37,.51,base.r)*(1.-smoothstep(.19,.34,base.b));
   value+=radiance*emitter.w*(.45*piping+.24*rim*rim);
  #endif
  value+=base*(.045*(grit.r-.5)+.024*(grit.g-.5))+.053*pow(nh,11.);
 }else{
 #endif
 ${surfaceDetail}
 #ifdef KINETIC_SUIT
 }
 #endif
 #ifdef CAST_LIGHT
 if(emitter.w>0.&&abs(style-4.)>.25){
  float d2=dot(toEmitter,toEmitter);
  vec3 dir=toEmitter*inversesqrt(max(.0001,d2));
  float diffuse=max(0.,dot(N,dir));
  float reflection=pow(max(0.,dot(reflect(-dir,N),V)),18.);
  float metal=abs(style-2.)<.25||abs(style-8.)<.25?1.:.21;
  // Reflected cast light follows the silhouette, with a tight glint on
  // fittings and a wider, grain-broken response on woven panels.
  float grazing=pow(1.-facing,2.);
  float weave=.68+.32*grit.g;
  float glint=pow(max(0.,dot(reflect(-dir,N),V)),52.);
  float bounce=mix(weave*(.09+.21*diffuse),.17+.54*glint,metal);
  value+=radiance*emitter.w*bounce*(grazing+.11*diffuse)/(1.+1.72*d2);
  #ifdef FORGE_LIGHT
   vec3 palmDir=toPalm*inversesqrt(max(.0001,dot(toPalm,toPalm)));
   float first=(.08+.42*diffuse+1.2*reflection)/(1.+3.*d2);
   float second=(.08+.42*max(0.,dot(N,palmDir))+1.2*pow(max(0.,dot(reflect(-palmDir,N),V)),18.))/(1.+3.*dot(toPalm,toPalm));
   value+=radiance*emitter.w*metal*((first+second)*(.65+.65*rim)+.095*rim);
  #else
   value+=radiance*emitter.w*((.17+.64*base)*diffuse+.53*metal*reflection)/(1.+4.3*d2);
  #endif
 }
 #endif
 if(style<9.5&&abs(style-5.9)>.01){
  float luma=dot(value,vec3(.299,.587,.114));
  value=mix(vec3(luma),value,1.11);
 }
 #ifdef CAST_LIGHT
 #ifdef SOLAR_SHIFT
 if(solarFront.y>0.){
  float d=solarHeight-solarFront.x;
  float edge=1.-smoothstep(.02,.115,abs(d));
  value=mix(value,vec3(.002,.001,.004),smoothstep(-.06,.06,d));
  value+=edge*vec3(1.,.52,.045)*solarFront.y;
 }
 #endif
 // Grade after edge lighting so the solar suit cannot tint the Void.
 if(shadowForm>1.5&&abs(style-4.)>.25){
  value=vec3(dot(value,vec3(.21,.72,.07))*(style>9.5?.48:.62));
 }else if(shadowForm>.5&&shadowForm<1.5&&abs(style-1.)>.25&&abs(style-4.)>.25){
  float luminance=dot(value,vec3(.21,.72,.07));
  value=mix(value,vec3(.41,.092,1.)*luminance,style>5.5&&style<6.5?.93:.59);
 }
 #endif
 gl_FragColor=vec4(value,1.);
 #include <colorspace_fragment>
}`})
// Expand the rib cage and its fitted clothing together before binding the sleeves.
// The inverse transpose of the local warp keeps the metal highlights continuous.
function shapeRibCage({torso,head,arms},id){
 const depth=[.22,.18,.28,.16,.24,.34,.26,.21,.22,.29,.38,.19,.21,.20,.14,.18,.24,.21,.19,.27,.22,.21,.205,.23][id]
 const skip=new Set([head,...arms.map(limb=>limb.a)])
 function fit(node){
  if(skip.has(node))return
  if(node.isGroup){
   if(node.position.lengthSq()<.00001&&node.quaternion.w===1)node.children.forEach(fit)
   return
  }
  if(node.material!==paint)return
  const {position:p,normal:n}=node.geometry.attributes
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),y=p.getY(j)-.467,z=p.getZ(j)
   if(z<=0||Math.abs(y)>=.345||Math.abs(x)>=.56)continue
   const a=1-(y/.345)**2,b=1-(x/.56)**2
   const dz=depth*a*a*b
   const nx=n.getX(j),ny=n.getY(j),nz=n.getZ(j)/(1+dz)
   const u=nx+nz*z*depth*a*a*2*x/(.56**2),v=ny+nz*z*depth*b*4*a*y/(.345**2)
   const length=Math.hypot(u,v,nz)||1
   p.setZ(j,z*(1+dz))
   n.setXYZ(j,u/length,v/length,nz/length)
  }
 }
 fit(torso)
}
// Trim sits on the moving bones and shares the sleeve's joint deformation.
// Outside radius, base, trim and cut follow the existing costume order.
const regalia=[
 [1,0x253e65,0xcad9eb,'chevron'],[1,0x171926,0xb896ff,'talon'],
 [1,0x981e2c,0xf9ba55,'plate'],[1.28,0x447b38,0x608848,'sinew'],
 [1,0x23324a,0xc2e6fa,'plate'],[.93,0x193954,0xefab54,'cord'],
 [1.24,0x4a3254,0xf2b656,'plate'],[1,0x183049,0xffcc63,'wing'],
 [.94,0x232d58,0xaecfff,'wing'],[1.23,0x424551,0xff9448,'plate'],
 [1,0x455960,0xa8c4c5,'plate'],[1,0x21191c,0xce8151,'talon'],
 [1,0xc0cede,0xf4e9ca,'wing'],[1.1,0x230f25,0xb72e43,'talon'],
 [1.28,0x0c1423,0x7784aa,'sinew'],[.96,0x9b2633,0xebb75b,'chevron'],
 [1,0x4a224e,0xb479da,'plate'],[1.06,0x1d314c,0xf6b33d,'chevron'],
 [.96,0x14362e,0xe6bc67,'cord'],[1.04,0x333e4a,0xf1674b,'plate'],
 [1,0xb87621,0xffe8a2,'wing'],[1,0x65341f,0xbb7951,'cord']
]
function detailOutfit(body,id){
 const [width,base,edge,cut]=regalia[id]
 for(const {s,a,el,knee} of body.arms){
  const shoulder=g(a),forearm=g(el)
  shoulder.scale.set(width,1,width)
  forearm.scale.set(width,1,width)
  // Rear silhouettes stay visible from the chase camera as the arms swing.
  const feather=cut==='wing',organic=cut==='sinew',hook=cut==='talon'
  const fins=feather?4:hook||organic?3:cut==='plate'?2:1
  for(let j=0;j<fins;j++){
   const x=s*(.13+.018*j),y=.057-j*.065,z=-.112-j*.018
   const length=(feather?.245:hook?.18:organic?.146:.129)-j*.017
   const tilt=-s*(feather?.72:hook?.96:.46)
   const surface=organic?(id===3?skin:abyss):metal
   jewel(shoulder,base,x,y,z,.072,length,.064,surface,tilt,-.49)
   jewel(shoulder,edge,x+s*.012,y+.017,z-.048,.024,length*.87,.025,surface,tilt,-.49)
  }
  if(cut==='sinew'){
   for(let j=-1;j<=1;j++){
    const z=.046*j
    lock(shoulder,base,[[s*.096,.077,z],[s*.147,-.025,z],[s*.135,-.148,z],[s*.089,-.296,z]],.032,id===3?skin:abyss,.6)
    lock(forearm,edge,[[s*.092,-.054,z],[s*.123,-.145,z],[s*.092,-.253,z*.6],[s*.073,-.348,0]],id===3?.007:.012,id===3?skin:abyss,.7)
   }
  }else if(cut==='plate'){
   // Overlapping pauldrons with a recessed channel and a polished lip.
   for(let j=0;j<3;j++){
    const y=.076-j*.079,x=s*(.127-j*.012)
    sculpt(shoulder,j===1?onyx:base,[[y-.086,.062,.145,x],[y-.066,.094,.17,x],[y-.018,.091,.164,x],[y+.04,.052,.106,x]],metal,12,.72)
    cord(shoulder,edge,[[x+s*.04,y-.069,-.147],[x+s*.091,y-.069,0],[x+s*.04,y-.069,.147]],.01)
   }
   const greave=g(knee)
   jewel(greave,base,0,-.068,.117,.129*width,.182,.062,metal)
   jewel(greave,edge,0,-.072,.163,.042,.119,.019,metal)
   bake(greave)
  }else if(cut==='wing'||cut==='talon'){
   const wing=cut==='wing'
   for(let j=0;j<3;j++){
    const y=-.08-j*.066
    const length=(wing?.174:.106)-.014*j
    jewel(shoulder,base,s*.154,y,-.057,.055,length,.106,metal,-s*.49,wing?-.52:.25)
    jewel(shoulder,edge,s*.19,y+.028,-.064,.019,length*.82,.052,metal,-s*.49,wing?-.52:.25)
   }
  }else{
   for(let j=0;j<2;j++){
    const y=-.065-j*.062
    cord(shoulder,edge,[[s*.068,y,-.144],[s*.162,y-.061,0],[s*.068,y,.144]],cut==='cord'?.009:.016,cut==='cord'?leather:metal)
   }
  }
  if(cut!=='sinew'&&!(id===6&&s===1)){
   const bands=cut==='cord'?4:2
   for(let j=0;j<bands;j++){
    const y=-.302-j*.021
    band(forearm,j%2?edge:base,y,.115-j*.004,.019,.116-j*.004)
   }
   jewel(forearm,base,s*.115,-.235,0,.043,.113,.069,metal,-s*.16)
   jewel(forearm,edge,s*.148,-.224,0,.019,.068,.034,metal,-s*.16)
  }
  bake(shoulder)
  bake(forearm)
 }
}
export function finishHero(body,id){
 shapeRibCage(body,id)
 const profile=finishFor(id)
 if(!profile)return body
 if(id<22)detailOutfit(body,id)
 contourLimbs(body,id)
 // Separate uniforms keep a boss and the player's copy of the same suit independent.
 const [tint,pitch,polish,edge]=profile
 const emitter=new T.Vector4(0,0,0,0),radiance=new T.Color()
 const secondPalm=id===10?new T.Vector3():null
 const shadowForm=body.shadowForm||{value:0}
 body.castLight={emitter,radiance,secondPalm,shadowForm}
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,vertexShader:paint.vertexShader,fragmentShader:paint.fragmentShader,
  defines:id===21?{CAST_LIGHT:1,KINETIC_SUIT:1}:id===10?{CAST_LIGHT:1,FORGE_LIGHT:1}:id===20?{CAST_LIGHT:1,SOLAR_SHIFT:1}:{CAST_LIGHT:1},
  uniforms:{grain:paint.uniforms.grain,edgeTint:{value:new T.Color(tint)},finish:{value:new T.Vector3(pitch,polish,edge)},
   shadowForm,solarFront:body.solarFront||{value:new T.Vector2()},emitter:{value:emitter},radiance:{value:radiance},secondPalm:{value:secondPalm}}
 })
 body.root.traverse(obj=>{if(obj.material===paint)obj.material=material})
 fitJoints(body,material,id)
 return body
}
export function shape(p,geo,c,x,y,z,w=1,h=1,d=1,m=fabric,rz=0,rx=0,ry=0){
 let o=new T.Object3D();o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.userData={geo,c,m};p.add(o);return o
}
export const oval=(p,c,...a)=>shape(p,sphere,c,...a),cube=(p,c,...a)=>shape(p,box,c,...a),jewel=(p,c,...a)=>shape(p,gem,c,...a)
export function disk(p,c,x,y,z,r,depth=.024,m=metal){return shape(p,cyl,c,x,y,z,r,depth,r,m,0,pi/2)}
export function ring(p,c,x,y,z,r,w=.009,m=metal,n=36){return shape(p,new T.TorusGeometry(r,w,6,n),c,x,y,z,1,1,1,m)}
export function cord(p,c,pts,width=.009,m=metal){
 const curve=new T.CatmullRomCurve3(pts.map(a=>v(...a)))
 return shape(p,new T.TubeGeometry(curve,Math.max(6,pts.length*2),width,6,false),c,0,0,0,1,1,1,m)
}
export function patch(p,c,pts,z,d=.024,m=metal,b=.003,curve=0,pivotX=0,tiltY=0){
 let shapePts=pts
 if(curve||tiltY){
  const out=[]
  for(let i=0;i<pts.length;i++){
   const [x0,y0]=pts[i],[x1,y1]=pts[(i+1)%pts.length]
   const segs=Math.min(12,Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/.038)))
   for(let k=0;k<segs;k++){const q=k/segs;out.push([x0+(x1-x0)*q,y0+(y1-y0)*q])}
  }
  shapePts=out
 }
 const form=new T.Shape(shapePts.map(a=>new T.Vector2(a[0],a[1])))
 const geo=new T.ExtrudeGeometry(form,{depth:d,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:b>0?2:1})
 if(curve||tiltY){
  const pos=geo.attributes.position,nrm=geo.attributes.normal
  for(let i=0;i<pos.count;i++){
   const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i),dx=px-pivotX
   pos.setZ(i,pz-curve*dx*dx+tiltY*py)
   const nx=nrm.getX(i),ny=nrm.getY(i),nz=nrm.getZ(i)
   const tx=nx+2*curve*dx*nz,ty=ny-tiltY*nz,tz=nz,inv=1/(Math.hypot(tx,ty,tz)||1)
   nrm.setXYZ(i,tx*inv,ty*inv,tz*inv)
  }
 }
 return shape(p,geo,c,0,0,z,1,1,1,m)
}
export function drape(p,c,rows,n=32,m=fabric,pleats=11,fold=.014,trim=null,edge=null){
 const pos=[],idx=[],uvs=[],rimR=[],rimL=[],hem=[]
 const len=rows.length
 for(let j=0;j<len;j++){
  const [y,w,d,zOff=0,gap=.26,amp=fold]=rows[j],v=j/(len-1),a0=gap,a1=tau-gap
  for(let i=0;i<=n;i++){
   const u=i/n,a=a0+(a1-a0)*u,s=Math.sin(a),cs=Math.cos(a)
   const wave=amp*(.32+.68*(1-v))*Math.cos((u-.5)*tau*pleats)*(1-Math.exp(-Math.min(u,1-u)*16))
   const px=(w+wave)*s,pz=zOff+(d+wave)*cs
   pos.push(px,y,pz);uvs.push(u,v)
   if(i===0)rimR.push([px,y,pz])
   if(i===n)rimL.push([px,y,pz])
   if(j===0)hem.push([px,y,pz])
   if(j&&i){const k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 const out=shape(p,geo,c,0,0,0,1,1,1,m)
 if(trim){
  cord(p,trim,rimR,.011,m);cord(p,trim,rimL,.011,m)
  cord(p,trim,hem,.012,m)
 }
 if(edge){
  cord(p,edge,rimR.map(([x,y,z])=>[x*1.018,y,z+.006]),.0045,metal)
  cord(p,edge,rimL.map(([x,y,z])=>[x*1.018,y,z+.006]),.0045,metal)
  cord(p,edge,hem.map(([x,y,z])=>[x*1.018,y+.014,z*1.018]),.005,metal)
 }
 return out
}
// Sections run from bottom to top. Offsets and asymmetric bevels define the silhouette.
export function sculpt(p,c,rows,m=fabric,n=20,squareness=1){
 const pos=[],idx=[]
 const sp=x=>Math.sign(x)*Math.pow(Math.abs(x),squareness)
 rows.forEach(([y,w,d,x=0,z=0],j)=>{
 for(let i=0;i<n;i++){
 const a=i*tau/n
 pos.push(x+w*sp(Math.sin(a)),y,z+d*sp(Math.cos(a)))
 if(j){const k=(j-1)*n+i,l=(j-1)*n+(i+1)%n;idx.push(k,l,k+n,k+n,l,l+n)}
 }
 })
 const h=(rows.length-1)*n
 for(let k=1;k<n-1;k++)idx.push(0,k+1,k,h,h+k,h+k+1)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 return shape(p,geo,c,0,0,0,1,1,1,m)
}
export const band=(p,c,y,r,h,d=r,m=metal)=>sculpt(p,c,[[y-h/2,r*.94,d*.94],[y-h*.33,r,d],[y+h*.33,r,d],[y+h/2,r*.94,d*.94]],m,20,.87)
// A tapered sweep along a 3D curve. Used for swept hair, claws and raised textile folds.
export function lock(p,c,pts,r,m=hair,flat=.66){
 const path=new T.CatmullRomCurve3(pts.map(a=>v(...a))),n=8,k=pts.length*2
 const geo=new T.TubeGeometry(path,k,r,n,false),a=geo.attributes.position
 for(let j=0;j<=k;j++){
 const t=j/k,P=path.getPointAt(t),s=(1-.97*t*t)*(.61+.53*Math.sin(t*pi))
 for(let i=0;i<=n;i++){
 const f=j*(n+1)+i
 a.setXYZ(f,P.x+(a.getX(f)-P.x)*s,P.y+(a.getY(f)-P.y)*s,P.z+(a.getZ(f)-P.z)*s*flat)
 }}
 geo.computeVertexNormals()
 return shape(p,geo,c,0,0,0,1,1,1,m)
}
export function bake(p){
 const pos=[],norm=[],sur=[],idx=[],mat=new T.Matrix3(),a=v(),rgb=new T.Color()
 for(let o of [...p.children]){
 const {geo,c,m}=o.userData
 if(!geo){if(o.isGroup)bake(o);continue}
 let off=pos.length/3
 o.updateMatrix();mat.getNormalMatrix(o.matrix);rgb.set(c)
 for(let i=0;i<geo.attributes.position.count;i++){
 a.fromBufferAttribute(geo.attributes.position,i).applyMatrix4(o.matrix);pos.push(a.x,a.y,a.z)
 a.fromBufferAttribute(geo.attributes.normal,i).applyNormalMatrix(mat);norm.push(a.x,a.y,a.z)
 const tint=geo.attributes.color
 if(tint)sur.push(tint.getX(i),tint.getY(i),tint.getZ(i),m)
 else sur.push(rgb.r,rgb.g,rgb.b,m)
 }
 if(geo.index)for(let i of geo.index.array)idx.push(i+off)
 else for(let i=0;i<geo.attributes.position.count;i++)idx.push(off+i)
 p.remove(o)
 }
 if(!idx.length)return
 const out=new T.BufferGeometry()
 for(let [name,vals,n] of [['position',pos,3],['normal',norm,3],['surface',sur,4]])out.setAttribute(name,new T.Float32BufferAttribute(vals,n))
 out.setIndex(idx);p.add(new T.Mesh(out,paint))
}
// Resolve cloth after the last wrist, jump and cast adjustments in torso space.
const activeCapes=new WeakMap()
let capeDefer=false
export const beginCapePass=defer=>{capeDefer=!!defer}
export function fitCape(body,jump=0,landing=0){
 const rig=body.model||body
 rig.fitChain?.()
 rig.fitDisc?.()
 activeCapes.get(rig.torso)?.(rig.arms,jump,landing)
}

export function mantle(p,id,color){
 const special=id===4||id===5||id===7||id===8||id===10
 // [wTop, wHem, yNeck, yDrop, zNeck, zWrap, len, hemCurve, spread, style]
 const spec={
  4:[.417,.796,.781,.058,-.247,.013,2.09,.046,.26,6.04],
  5:[.425,1.02,.782,.055,-.251,.024,2.09,.23,.54,6.12],
  7:[.27,.84,.725,.105,-.145,.105,2.06,.28,.44,6.25],
  8:[.22,.74,.735,.11,-.155,.02,2.04,.24,.40,6.4],
  10:[.275,.86,.742,.125,-.125,.05,2.06,.13,.42,6.08],
  12:[.25,.84,.735,.115,-.13,.04,2.04,.18,.52,6.005],
  16:[.275,.88,.732,.12,-.132,.045,2.05,.13,.44,6.015],
  18:[.356,.815,.776,.052,-.24,.019,2.07,.12,.35,6.025],
  20:[.26,.90,.735,.115,-.13,.04,2.12,.13,.48,color===0x030306?5.9:6.055]
 }
 const [wTop,wHem,yNeck,yDrop,zNeck,zWrap,capeLen,hemCurve,edgeLift,style]=spec[id]||[.33,.86,.72,.11,-.12,.15,2.05,.13,.41,cloak]
 const geom=new T.PlaneGeometry(1,1,id===20?28:special?26:22,special?16:14),uv=geom.attributes.uv,A=geom.attributes.position
 const rgb=new T.Color(color),sur=[]
 for(let j=0;j<A.count;j++){
  const u=uv.getX(j),v=1-uv.getY(j)
  const f=(.84+.15*Math.cos(41*u))*(.68+.34*v)
  sur.push(rgb.r*f,rgb.g*f,rgb.b*f,style)
 }
 geom.setAttribute('surface',new T.Float32BufferAttribute(sur,4))
 const cape=new T.Mesh(geom,paint);cape.frustumCulled=false;p.add(cape)
 const pan=id===1,doc=id===5,doom=id===10,voidCape=style===5.9
 // Compute wave propagation once per row and the cross folds once per column.
 const {widthSegments:cols,heightSegments:rows}=geom.parameters
 const pleat=new Float32Array(cols+1),curl=new Float32Array(cols+1),uCol=new Float32Array(cols+1),edgeCol=new Float32Array(cols+1),yokeCol=new Float32Array(cols+1),tipCol=new Float32Array(cols+1)
 const gust=new Float32Array(rows+1),drag=new Float32Array(rows+1)
 const sway=new Float32Array(rows+1),surge=new Float32Array(rows+1)
 const joints=Array.from({length:8},()=>new T.Vector3())
 const legs=Array.from({length:8},()=>new T.Vector3())
 const transform=new T.Matrix4(),invTorso=new T.Matrix4()
 let lastTime=-1,clock=0,normalsPending=false
 function pushSegments(segs,count,x,y,z,rad,slope,maxY,minY){
  if(y>maxY||y<minY)return z
  for(let j=0;j<count-1;j++){
   if(j%4===3)continue
   const a=segs[j],b=segs[j+1]
   if(z<Math.min(a.z,b.z)-rad-.08)continue
   const dx=b.x-a.x,dy=b.y-a.y
   const q=Math.min(1,Math.max(0,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy+.00001)))
   const d2=(x-a.x-q*dx)**2+(y-a.y-q*dy)**2
   const back=a.z+(b.z-a.z)*q
   const limit=Math.min(back-rad+slope*d2,b.z-(rad-.01)+slope*((x-b.x)**2+(y-b.y)**2))
   z=Math.min(z,limit)
  }
  return z
 }
 // Keep fabric behind articulated arms, torso contour, calves and boot heels.
 function fit(arms,jump,landing){
  p.updateMatrix();invTorso.copy(p.matrix).invert()
  let n=0,m=0
  for(const arm of arms){
   const {a,el,wrist,hand,leg,knee,foot}=arm
   transform.identity()
   for(const joint of [a,el,wrist,hand]){
    joint.updateMatrix();transform.multiply(joint.matrix)
    joints[n++].set(0,joint===hand?-.21:0,0).applyMatrix4(transform)
   }
   if(leg&&knee&&foot){
    transform.copy(invTorso)
    leg.updateMatrix();transform.multiply(leg.matrix)
    legs[m++].set(0,0,0).applyMatrix4(transform)
    knee.updateMatrix();transform.multiply(knee.matrix)
    legs[m++].set(0,0,0).applyMatrix4(transform)
    foot.updateMatrix();transform.multiply(foot.matrix)
    legs[m++].set(0,0,0).applyMatrix4(transform)
    legs[m++].set(0,-.08,-.04).applyMatrix4(transform)
   }
  }
  let changed=false
  for(let i=cols+1;i<A.count;i++){
   const x=A.getX(i),v=1-uv.getY(i)
   const lift=v*v*(.32*jump+.24*landing)
   const y=A.getY(i)+lift
   let z=A.getZ(i)-lift*.65
   z=pushSegments(joints,n,x,y,z,.24,1.55,.95,-1.05)
   if(m>=4)z=pushSegments(legs,m,x,y,z,.20,2.2,.08,-2.1)
   if(lift||z!==A.getZ(i)){A.setXYZ(i,x,y,z);changed=true}
  }
  if(changed||normalsPending){geom.computeVertexNormals();normalsPending=false}
 }
 const weight=doom?.68:doc?1.19:id===4?.61:id===18?.73:1
 function update(time,run,fly,lean,wind=0,slot=-1,phase=0,deferNormals=false){
 activeCapes.set(p,fit)
 const dt=time-lastTime
 if(lastTime<0||dt<0||dt>.3){
  sway.fill(lean);surge.fill(0);clock=time*4
 }else{
  // A chain of damped sections delays the hem without tying it to frame rate.
  const steps=Math.min(4,Math.max(1,Math.ceil(dt*60)))
  for(let step=0;step<steps;step++){
   const h=dt/steps
   clock+=h*(3.4+run*4.9+fly*2.1)*(doom?.82:1)
   sway[0]=lean;surge[0]=Math.sin(clock)
   const blend=1-Math.exp(-h*rows*(doom?2.9:3.7))
   for(let j=rows;j>0;j--){
    sway[j]+=(sway[j-1]-sway[j])*blend
    surge[j]+=(surge[j-1]-surge[j])*blend
   }
  }
 }
 lastTime=time
 const impulse=slot<0?0:wind*(slot===3?1.28:slot===2?.93:.61)
 for(let j=0;j<=rows;j++){
  const v=j/rows
  const delay=phase-.19*v
  gust[j]=impulse*Math.exp(-(((delay-.34)/.225)**2))*weight
  drag[j]=Math.sin(time*(doom?3.3:4.8)-5*v)*(.042+.047*run+.085*fly)*weight
 }
 for(let j=0;j<=cols;j++){
  const u=2*j/cols-1,u2=u*u,edge=Math.min(1,u2*(1.28-.28*u2))
  uCol[j]=u;edgeCol[j]=edge;yokeCol[j]=zNeck+zWrap*edge
  pleat[j]=Math.sin(16*u+.43*Math.sin(time*2.1+u*4))
  curl[j]=Math.sin(6*u-time*3.7)*weight
  tipCol[j]=voidCape?.17*u2+.21*Math.abs(Math.sin(j*1.41))**5+.08*Math.sin(u*21):id===12?.21*u2+.108*(1-Math.abs(Math.cos(u*pi*3.5))):id===8?.25*u2+.047*Math.cos(u*16):id===7?.32*u2+.044*Math.cos(u*12):pan?.19*(1-Math.abs(Math.sin(u*pi*3.5))):hemCurve*u2+(id===4?.018:.044)*Math.cos(u*8)
 }
 const air=run*.52+fly*.76+wind*.28
 const spanW=wHem-wTop,liftScale=doc?.23:doom?.045:.085,lenScale=pan?1.52:capeLen
 const air5=air*.5,air88=.12+air*.88,flyRun=run*.12+fly*.07+.045,fly14=.14*fly
 for(let row=0,idx=0;row<=rows;row++){
  const v=row/rows,w=v*v,carry=Math.min(1,v/.22),arch=carry*carry*(3-2*carry),pin=Math.min(1,v*2.6)
  const rowWidth=wTop+spanW*(.34*arch+.66*v)+(id===12?fly*v*.95:0)+.125*air*v
  const flare=gust[row],vDrag=v*drag[row],stream=surge[row]*weight*flyRun
  const rowSway=sway[row],baseDrift=.16*Math.sin(clock*.72-3.8*v)
  const rowY=yNeck+w*(.54*stream)-v*(lenScale-air5*(id===4?.77:1))
  const archDip=1-.55*arch,archBack=(-.255)*(1-0)+(-.255)*arch,rowRippleBase=(.034+.062*air)*w
  const zRowBase=-.41*v*flare-v*air88+v*stream
  for(let col=0;col<=cols;col++,idx++){
   const u=uCol[col],u2=u*u,edge=edgeCol[col],yoke=yokeCol[col]
   const ripple=pin*(rowRippleBase*Math.sin(9.5*v-clock+u*2.2)+.028*Math.sin(u*6.5-time*2.8+v*3.2))
   const wave=(id===4?.29:.79)*(.088*Math.sin(6*u+time*4.2-3.2*v)+.044*Math.cos(4.2*u-time*2.2))
   const billow=pin*(pleat[col]*(.035+.034*v)+vDrag+.027*Math.sin(27*u-4*v+surge[row]*.72))
   const e2=w*u2,whip=e2*curl[col]*(.046+.052*air)
   const lift=flare*(.18*w+.36*e2)+liftScale*e2*wind
   const drift=rowSway*(.65+.12*curl[col])+baseDrift
   const flutter=Math.sin(2.7*u+clock-6*v)*(.05+.105*air)*weight
   const x=u*(rowWidth+flare*v*.25)+w*(drift+fly14)+v*stream
   const y=rowY-yDrop*edge*archDip+lift+whip+w*(tipCol[col]+wave+.185*air*Math.abs(u)+.105*rowSway*u+flutter)
   const backDrape=yoke*(1-arch)+(-.255-.05*(1-u2))*arch
   let z=backDrape+billow+zRowBase+ripple*(.62+v)+w*(.082*Math.sin(time*6.4+u*7.2)+flutter)
   if(v>0&&y>-.35&&y<.73){
    const bulge=Math.exp(-(((y-.49)/.21)**2)),xFade=Math.max(0,1-(x/(wTop+.18))**2)
    const blend=Math.min(1,v*9),backSurface=-.12-.125*bulge*xFade
    if(z>backSurface)z+=(backSurface-z)*blend
   }
   const tear=doc&&p.userData.corrupt&&v>.89?(v-.89)*2.1*Math.abs(Math.sin(col*2.37))**5:0
   A.setXYZ(idx,x,y+tear,z)
  }
 }
 A.needsUpdate=true
 if(deferNormals||capeDefer)normalsPending=true
 else{geom.computeVertexNormals();normalsPending=false}
 }
 update.mesh=cape
 return update
}
