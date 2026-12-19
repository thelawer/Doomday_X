// A synthesized score and foley bank. The same engine runs in an offline audio context for mix checks.
export function createSound(ctx){
 const bus=ctx.createGain(),limiter=ctx.createDynamicsCompressor(),master=ctx.createGain()
 bus.gain.value=.68
 limiter.threshold.value=-14;limiter.knee.value=9;limiter.ratio.value=6
 limiter.attack.value=.003;limiter.release.value=.18
 master.gain.value=.86
 bus.connect(limiter).connect(master).connect(ctx.destination)
 const musicBus=ctx.createGain(),effectsBus=ctx.createGain()
 const duck=ctx.createGain()
 musicBus.connect(duck).connect(bus);effectsBus.connect(bus)
 const live=new Set()
 function track(source){
  live.add(source)
  source.onended=()=>{live.delete(source);source.disconnect()}
 }
 function reset(){
  coast()
  for(const source of live)source.stop(ctx.currentTime)
  live.clear()
  duck.gain.cancelScheduledValues(ctx.currentTime)
  duck.gain.setValueAtTime(1,ctx.currentTime)
 }
 let output=effectsBus
 const noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 // Short, reusable acoustic layers. Generate once per context, never in the render loop.
 const textures=new Map()
 function texture(kind){
  if(textures.has(kind))return textures.get(kind)
  const hz=24000,length=[1.38,1.06,.75,.94,.63,.67,.86,1.2][kind]
  const buffer=ctx.createBuffer(1,Math.ceil(length*hz),hz),samples=buffer.getChannelData(0)
  let bass=0,mid=0,phase=0,peak=.001
  const {sin,exp,PI}=Math,tau=2*PI
  for(let n=0;n<samples.length;n++){
   const t=n/hz,u=t/length,noise=data[n%data.length]
   bass+=.031*(noise-bass);mid+=.34*(noise-mid)
   const grit=noise-mid,body=mid-bass
   let v=0
   switch(kind){
    case 0: // Pressure front, low rumble and debris
     v=sin(tau*(34*t+1.51*(1-exp(-64*t))))*.58*exp(-6*t)+bass*4.8*exp(-2.9*t)+body*.91*exp(-8*t)+grit*.72*exp(-47*t)
     v+=body*.31*exp(-3*t)*Math.max(0,sin(94*t+3*sin(t*23)))**5
     break
    case 1: // Inharmonic metal plate
     v=grit*.76*exp(-110*t)+sin(tau*386*t)*.41*exp(-7*t)+sin(tau*879*t)*.36*exp(-5*t)+sin(tau*1563*t)*.27*exp(-9*t)+sin(tau*2954*t)*.22*exp(-16*t)
     break
    case 2: // Shell and head of a low drum
     phase+=tau*(69+128*exp(-95*t))/hz
     v=(sin(phase)+.33*sin(phase*1.59)+.14*sin(phase*2.19))*exp(-8*t)+body*.51*exp(-36*t)
     break
    case 3: // Rough vocal folds and moving resonances
     phase+=tau*(49+35*sin(PI*u)+5*sin(t*48)+bass*16)/hz
     v=(Math.tanh(3*sin(phase)+.65*sin(phase*.49))+sin(phase*5+.67*sin(phase*2))*.46+body*.72+bass)*sin(PI*u)**.7*(.78+.22*sin(phase*.29))
     break
    case 4: v=(body*.8+grit*.12+bass*2.4)*sin(PI*u)**2*(.74+.26*sin(46*t+3*sin(17*t)));break
    case 5: v=(grit*.73+body*.63)*exp(-6*t)*(.16+.84*Math.max(0,sin(149*t+6*sin(43*t)))**3)+bass*1.4*exp(-12*t);break
    case 6:
     phase+=tau*(94+160*(1-u)**4)/hz
     v=(sin(phase+2.3*sin(phase*1.49))+body*.53+sin(phase*2.02)*.38)*exp(-3.3*t)*(.68+.32*sin(64*t));break
    case 7: // Bowed low brass, detuned partials
     phase=tau*73.42*t+.023*sin(31*t)
     v=(sin(phase)+.57*sin(phase*2.006)+.32*sin(phase*3)+.19*sin(phase*4.01)+body*.073)*Math.min(1,t*13)*exp(-2.4*t)
   }
   samples[n]=v*Math.min(1,n/38,(1-u)*11)
   peak=Math.max(peak,Math.abs(samples[n]))
  }
  for(let n=0;n<samples.length;n++)samples[n]/=peak
  textures.set(kind,buffer)
  return buffer
 }
 function layer(kind,volume,rate,delay,pan){
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=texture(kind);source.playbackRate.value=rate
  gain.gain.value=volume;source.connect(gain);route(gain,Math.max(-1,Math.min(1,pan)))
  track(source);source.start(cursor+Math.max(0,delay))
 }
 // Material at contact for Q, E, F and R, including both transformed forms.
 const materials=['1150','6546','6140','2020','1650','6156','6670','6740','6746','2120','6640','1143','5141','3340','3353','5541','1640','1151','6746','6160','6740','3360','6360']
 const terrain=[
  [7,1,1,.75,0x9492],[4,5,1.49,1.6,0x924a],[0,1,.78,.62,0xd492],[7,6,.67,.8,0x8925],[4,3,.82,1.34,0xa494],
  [6,5,1.33,1.75,0xaaaa],[4,1,1.18,1.41,0x92a4],[4,6,.51,.55,0x888a],[5,7,.71,1.12,0xa4a4],[7,1,.56,.49,0xc926]
 ]
 let world=0
 function orchestra(beat,boss,interval){
  const [bed,detail,pitch,timbre,pattern]=terrain[world],i=beat%16
  if(i%4===0){
   layer(bed,bed===4?.22:.125,pitch,0,i%8?-.51:.51)
   layer(detail,.081,timbre,.09,i%8?.59:-.59)
  }
  if(i%8===0||boss&&i%4===2)layer(7,boss?.16:.101,[1,.749,.891,.667][i>>2],0,-.14)
  if(i%4===0||pattern&(1<<i))layer(2,boss?.32:.21,i%4?.97: .79,0,i%2?.24:-.18)
  if(boss||i%4===3){
   layer(5,.093,1.1+.13*(i%3),interval*.51,.47)
   if(i%4===3)layer(2,.17,1.36,interval*.76,-.29)
  }
 }
 // A short material tail after contact, tuned to each hero's selection cue.
 // Avoid scheduling tails during dense simultaneous attacks.
 function resonance(k,slot,p,at){
  if(live.size>=148||!calls[k])return
  const [root,steps]=calls[k]
  const pitch=root*2**(steps[slot%steps.length]/12)
  const delay=at+[.036,.071,.049,.093][slot],level=slot===3?.084:.052
  const side=-p*.68
  if([0,2,4,12,17,19,23].includes(k)){
   wave(pitch*5.07,pitch*4.92,.28,level,delay,side,.003)
   tri(pitch*2.31,pitch*2.22,.19,level*.58,delay+.021,p)
  }else if([1,3,9,13,14,21].includes(k)){
   air(14*pitch,119,.18,level*1.71,delay,side,1.48,.008)
   wave(pitch*1.4,39,.21,level*1.34,delay+.028,p)
  }else if(k===15||k===24){
   tri(4*pitch,pitch*.72,.092,level,delay,side)
   air(4820,870,.103,level*1.41,delay+.022,p)
  }else if(k===25){
   wave(192+slot*21,38,.33,.12,delay,side,.002)
   air(1760,192,.226,.137,delay+.018,p,.72,.005)
  }else{
   wave(pitch*2,pitch*2.015,.37,level,delay,side,.019)
   wave(pitch*3,pitch*2.98,.42,level*.74,delay+.036,p,.025)
  }
 }
 function impactVoice(k,slot,p,at){
  resonance(k,slot,p,at)
  const kind=Number(materials[k][slot]),rate=.82+(k*7%13)*.033
  const strength=[.36,.255,.23,.53][slot]
  // Fast transient for small speakers, then a short descending body tone.
  const heavy=kind===0||slot===3
  if(live.size<156){
   wave((heavy?174:246)*rate,heavy?42:73,heavy?.31:.18,strength*.51,at,p*.42,.003)
   air(heavy?1840:3150,420,.085,strength*.38,at,p,1.2,.002)
  }
  layer(4,.22,slot===3?.84:1.39,at-.22,-p)
  layer(kind,strength,rate,at,p)
  if(kind===1)layer(1,.165,rate*1.57,at+.043,-p)
  if(kind===0||slot===3){
   layer(5,.21,rate*.88,at+.062,-.51)
   layer(2,.27,rate*.78,at+.029,.21)
   layer(kind===0?0:7,.17,rate*.71,at+.137,.42)
  }
  if(k===10||k===21||k===22)layer(3,.18,slot===3?.62:.83,at-.09,-p)
 }
 const beasts={drone:[6,1.68],wisp:[4,1.76],mimic:[1,.63],brute:[3,.69],wyvern:[3,1.56],crawler:[5,1.25],fiend:[3,1.09]}
 function route(node,pan){
 if(!pan||!ctx.createStereoPanner){node.connect(output);return}
 const p=ctx.createStereoPanner();p.pan.value=pan;node.connect(p).connect(output)
 }
 let cursor=0
 function env(src,node,dur,amp,delay,pan,rise){
 const now=cursor+delay,g=ctx.createGain()
 g.gain.setValueAtTime(.00001,now)
 g.gain.linearRampToValueAtTime(amp,now+rise)
 g.gain.exponentialRampToValueAtTime(.00001,now+dur)
 track(src);node.connect(g);route(g,pan);if(src.buffer)src.start(now,(now*.713+Math.abs(pan)*.37)%1.9);else src.start(now);src.stop(now+dur+.01)
 }
 function note(w,f,f2,d,v,l=0,p=0,r=.009){
 const a=ctx.createOscillator()
 a.type=w;a.frequency.setValueAtTime(f,cursor+l)
 a.frequency.exponentialRampToValueAtTime(f2,cursor+l+d)
 env(a,a,d,v,l,p,r)
 }
 function air(f,f2,d,v,l=0,p=0,q=.9,r=.006){
 const a=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 a.buffer=noise;a.loop=true
 filter.type='bandpass';filter.Q.value=q
 filter.frequency.setValueAtTime(f,cursor+l);filter.frequency.exponentialRampToValueAtTime(f2,cursor+l+d)
 a.connect(filter);env(a,filter,d,v,l,p,r)
 }
 function ring(f,v,p=0,l=0){
 for(let [ratio,gain,len] of [[1,1,1.8],[2.02,.49,1.1],[3.86,.23,.78],[5.1,.12,.39]])note('sine',ratio*f,ratio*f*.997,len,v*gain,l,p)
 }
 const wave=(...args)=>note('sine',...args),tri=(...args)=>note('triangle',...args)
 // Each row is performed as a four-part score, with a separate call sign.
 const calls=[
 [196,[0,7,12,16]], [155.56,[0,3,0,-5,0]], [246.94,[0,12,19,14]],
 [73.42,[7,0,-5]], [146.83,[0,7,14,19]], [220,[12,7,0,11,14]],
 [98,[0,3,7,10,15]], [233.08,[0,4,7,12,16]], [185,[12,6,7,0]],
 [82.41,[0,0,7,-2]], [123.47,[0,-5,1,0]],[82.41,[0,3,6,-5]],[293.66,[0,7,12,14]],[55,[0,1,7,-5]],[65.41,[0,6,3,0]],[220,[0,7,12,16]],[110,[0,7,10,14]],[87.31,[0,0,3,-2]],[246.94,[0,7,15,14,19]],[65.41,[0,1,6,0,-5]],[146.83,[0,7,12,16,19]],[46.25,[12,6,1,0,-5]],[110,[0,1,6,-1,-5]]]
 calls[23]=[174.61,[0,3,7,10,15]]
 calls[24]=[261.63,[0,7,14,15,19,14]]
 calls[25]=[138.59,[0,7,8,15,12,7]]
 const bassAt=(t=0,f=122,a=.41,pan=0)=>{wave(f,34,.81,a,t,pan);tri(f*1.7,47,.37,a*.45,t,pan);air(620,60,.56,a,t,pan)}
 function score(k,i,p){
 const [root,steps]=calls[k]
 const bass=(t=0,f=122,a=.41)=>bassAt(t,f,a,p)
 const iron=(t=0,f=402)=>{ring(f,.142,p,t);ring(f*1.481,.07,-p,t+.015);air(4240,820,.22,.5,t,p)}
 const hiss=(t=0,f=3900,e=240,d=.43)=>air(f,e,d,.55,t,p,1.4,.045)
 const lash=(n,d,t=0)=>{for(let j=0;j<n;j++){let at=t+j*d;air(6580,540,.18,.44,at,j%2?.45:-.45,2);tri(890+j*120,165,.105,.098,at,p)}}
 const arc=(n,t=0)=>{for(let j=0;j<n;j++)air(7600/(j%3+1),270,.125+(j%3)*.03,.67,t+j*.034,.47*Math.sin(j*6.7),.85)}
 const jet=(t=0,f=99)=>{air(410,3110,1.14,.52,t,p,.77,.15);tri(f,4*f,.72,.17,t,p,.09);wave(f*.52,f*1.42,1.22,.26,t,p,.09)}
 const chime=(t=0,n=4,r=1,dir=1)=>{for(let j=0;j<n;j++)ring(root*r*2**(dir*j/4),.128,Math.sin(3.9*j)*.62,t+j*.067)}
 const fold=(t=0,n=3,b=1)=>{for(let j=0;j<n;j++){let f=root*(1+.25*j)*b;wave(f*3,f*.53,.63,.147,t+j*.037,p,.062);tri(.47*f,2*f,.66,.089,t+.03*j,-p,.043)}}
 const pulse=(t,n,f,d=.082)=>{for(let j=0;j<n;j++){let a=t+j*d;wave(f,f*.44,.185,.243,a,p);air(1900,410,.12,.22,a,p)}}
 const shards=(t,n)=>{for(let j=0;j<n;j++)wave(840+((j*717)%1940),235+j*90,.21,.096,t+.037*j,.6*Math.cos(j*2))}
 if(k>=11){
 const rev=(start,length)=>{
 for(let n=0;n<3;n++){
 const t=start+n*length*.28,F=52+n*14
 note('sawtooth',F,F*2.65,length*.67,.078,t,p,.065)
 tri(F*1.5,F*3.53,length*.59,.14,t,p,.11)
 air(130,1320,length*.78,.51,t,p,.78,.13)
 }
 }
 const growl=(d,t=0)=>{
 for(let n=0;n<4;n++)note('sawtooth',68+n*4,29+n*2,d,.053,t+.023*n,p,.068)
 air(141,612,d,.54,t,p,1.7,.084);air(1720,90,d,.42,t+.13,-p,2,.061)
 }
 const thwip=(t,pitch=1)=>{air(5500,730,.17,.6,t,p,2.4);tri(385*pitch,1854*pitch,.145,.236,t+.027,p);wave(850*pitch,165,.31,.146,t+.101,p)}
 const chain=(t,n)=>{for(let j=0;j<n;j++){let at=t+j*.061;ring(990+((j*311)%631),.046,p,at);air(6054,1157,.106,.36,at,p,2.3)}}
 if(i<0)steps.forEach((v,j)=>{let f=root*2**(v/12);tri(f,f*.991,1.12,.13,.14*j,p,.042);wave(f*2,f*2,1.4,.111,j*.14,p,.049)})
 if(k===11){
 if(i===-1){rev(0,.83);chain(.32,6)}
 if(i===0){chain(0,8);lash(1,.1,.25);iron(.32,247);bass(.33)}
 if(i===1){hiss(0,170,4300,.86);pulse(.25,4,116,.117);arc(5,.37)}
 if(i===2){
  rev(0,1.29);bass(.065,79);hiss(.14,2400,260,1.55)
  // Paired short transients give each tyre a dry crack and a softer ember tail.
  for(let j=0;j<35;j++){
   const r=(j*.61803)%1,at=.055+j*.047+.017*Math.sin(13*j)
   const pan=(j%2?1:-1)*(.21+.43*r)
   air(3600+r*4400,880+2100*r,.015+.028*r,.31+.39*r,at,pan,.86,.0007)
   if(j%3===0)air(1970+r*1700,380,.062,.48,at+.011,-pan,.84,.0012)
  }
  note('sawtooth',142,38,.23,.096,1.56,p,.019)
 }
 if(i===3){fold(0,5,2);wave(163,890,.59,.21,0,p,.36);growl(1.02,.28);bass(.45,134);arc(7,.45)}
 }
 if(k===12){
 if(i===-1){chime(0,4);hiss(0,840,2610,.89)}
 if(i===0){lash(3,.093);shards(.152,5);ring(858,.12,p,.34)}
 if(i===1){air(3801,411,.97,.38,0,p,1,.13);chime(.03,5,1.5)}
 if(i===2){for(let j=0;j<3;j++){air(2700,126,.89,.58,.34*j,j%2?.55:-.55,.74,.14);wave(114,73,.52,.14,.34*j,p)}}
 if(i===3){chime(0,6,.75);fold(.15,4);bass(.47,172);ring(588,.19,0,.51)}
 }
 if(k===13){
 if(i===-1){fold(.1,5);growl(1.24);ring(165,.18,p,.35)}
 if(i===0){hiss(.03,5220,130,.42);iron(.18,211);bass(.22,93)}
 if(i===1){pulse(0,5,99,.122);fold(.19,4,2);iron(.53,130)}
 if(i===2){for(let j=0;j<3;j++){bass(.42*j,76,.33);air(808,99,.68,.62,.41*j,p,1.86,.12)}}
 if(i===3){growl(1.6);for(let j=0;j<3;j++){hiss(.2*j,2334,178,.86);bass(.3+.23*j,128-j*21);tri(211+j*45,28,.67,.13,.28*j,j*.64-.64)}}
 }
 if(k===14){
 if(i===-1){growl(1.09);pulse(.47,3,138)}
 if(i===0){lash(3,.081);growl(.37,.122);wave(133,37,.43,.35,.28,p)}
 if(i===1){fold(.03,5);for(let j=0;j<10;j++)air(128+j*71,864,.18,.33,.059*j,p,6)}
 if(i===2){growl(.58);hiss(.03,139,2133,.49);bass(.58,95)}
 if(i===3){growl(1.44);hiss(.32,241,5105,.53);lash(3,.021,.47);iron(.59,137);bass(.6,109)}
 }
 if(k===16){
 const flux=(t,d,f,end)=>{
 for(const s of [-1,1]){
 wave(f+s*1.6,end+s*2,d,.17,t,s*.59,.071)
 tri(f*2+s*2,end*2,d*.81,.069,t,-s*.38,.053)
 }
 air(212,1640,d,.36,t,p,2,.094)
 }
 if(i===-1){flux(0,1.44,54,110);chime(.38,4,4)}
 if(i===0){flux(0,.52,212,54);for(let j=0;j<5;j++)iron(.058*j,418+j*132);bass(.31,122,.23)}
 if(i===1){flux(0,1.82,76,165);iron(.051,331);fold(.14,2,2);chime(.29,3,3)}
 if(i===2){flux(0,1.49,48,294);hiss(.09,350,4230,.88);shards(.35,6)}
 if(i===3){flux(0,.47,55,655);arc(8,.28);bass(.41,166,.54);flux(.45,1.37,174,39);pulse(.49,4,119,.166);iron(.47,189)}
 }
 if(k===18){
  if(i===-1){chime(.033,5,.77);air(700,3650,1.27,.42,.01,p,.84,.26)}
  if(i===0)for(let j=0;j<4;j++){const u=j*.073;air(4300,431,.18,.42,u,j%2?.64:-.64);ring(1370+j*134,.047,p,u+.068)}
  if(i===1)for(let s of [-1,1]){wave(326,672+s*9,.79,.118,.16+s*.12,s*.65,.21);ring(926+73*s,.07,.54*s,.159+s*.1)}
  if(i===2){air(280,5900,.27,.69,0,-.65,.95,.18);air(4200,350,.31,.61,.21,.65);chime(.27,3,1.21,-1)}
  if(i===3){bass(.28,103);fold(.17,5,1.32);for(let j=0;j<8;j++){let u=.08+j*.126;ring(494*2**([0,7,12,15,19,15,12,7][j]/12),.048,.65*Math.sin(j),u);air(632,3620,.41,.13,u,p,.83,.23)}}
 }
 if(k===19){
  const code=(u,n)=>{for(let j=0;j<n;j++)tri(761+j%3*107,337,.049,.119,u+j*.053,(j%2?1:-1)*.36)}
  if(i===-1){iron(.02,254);code(.19,5);growl(.81,.18)}
  if(i===0){for(let s of [-1,1]){note('sawtooth',773,58,.37,.117,.084+s*.07,s*.63);air(2650,245,.42,.53,.085+s*.07,s*.55)}bass(.241)}
  if(i===1){code(.017,7);for(let j=0;j<4;j++)iron(.128*j,211+37*j)}
  if(i===2){note('sawtooth',63,364,.72,.1,.004,p,.16);air(181,3010,.81,.71,.01,p,.82,.16);code(.361,3)}
  if(i===3){code(.006,4);for(let j=0;j<7;j++){let u=.24+j*.112;note('sawtooth',415+j*42,49,.24,.099,u,.62*Math.cos(j*2.4));air(2410,102,.33,.49,u,p)}iron(.91,150);bass(1.01,114,.49)}
 }
 if(k===21){
  // Inhale, grasp, whip, tear and return to light.
  if(i===-1){growl(.78);wave(107,29,.89,.28,.08,p)}
  if(i===0){air(118,964,.36,.68,0,p,2,.25);growl(.53,.23);wave(127,28,.8,.36,.29,p)}
  if(i===1){for(let j=0;j<5;j++){let side=j%2?.61:-.61;air(260+j*60,3150,.22,.61,j*.092,side,3,.125);tri(365-j*33,47,.38,.17,.09+j*.092,-side)}}
  if(i===2){for(let s of [-1,1]){note('sawtooth',47,112+s*6,.61,.072,0,.66*s,.22);air(2700,87,.82,.53,.19+s*.082,-.7*s,1.4,.078)}wave(67,26,1.05,.31,.32,p)}
  if(i===3){growl(.47);for(let j=0;j<6;j++){let f=[147,220,294,440,587,880][j];wave(f*.81,f,1.23,.18,.22+j*.076,.49*Math.cos(j),.11)}air(190,6400,1.14,.6,.25,p,1,.32)}
  return
 }
 if(k===20){
  if(i===-1){chime(0,5,1.5);jet(.15,82);growl(.95,.32)}
  if(i===0){arc(6);air(3100,290,.46,.56,0,p);wave(220,74,.52,.34,.04,p)}
  if(i===1){chime(0,5,2,-1);fold(.12,4,1.25);ring(440,.14,p,.18)}
  if(i===2){
   for(let j=0;j<3;j++)wave(196*(j+1),784*(j+1),.42,.128,.031*j,p,.21)
   air(6300,155,.84,.52,.235,p,.85,.047);wave(155,33,.61,.45,.257,p)
  }
  if(i===3){growl(1.38);fold(.06,5,1.5);bass(.22,68,.55);chime(.28,6,2);air(2200,90,.92,.58,.15,p)}
 }
 if(k===17){
 const snikt=(t,b=1)=>{
 air(730,7100,.152,.66,t,p,2.2,.037)
 for(let j=0;j<3;j++){
 const f=(1340+j*394)*b,at=t+.021*j
 tri(f*.32,f,.092,.114,at,p)
 ring(f,.073,.44*(j-1),at+.061)
 }
 }
 if(i===-1){growl(.58);snikt(.14);snikt(.44,.87)}
 if(i===0){snikt(0);lash(2,.16);snikt(.15,.73);bass(.22,156,.26)}
 if(i===1){for(let j=0;j<3;j++){pulse(.014+j*.58,2,123,.127);wave(188,305+j*39,.64,.106,j*.58,p,.09)}chime(.086,4,3)}
 if(i===2){growl(.67);air(460,3400,.49,.44,0,p,.78,.11);snikt(.33,.86);bass(.49,155)}
 if(i===3){growl(1.44);lash(7,.124,.062);for(let j=0;j<4;j++)snikt(.097+j*.246,.66+.107*j);bass(.89,181,.47);iron(.93,324)}
 }
 if(k===15){
 if(i===-1){thwip(0);chime(.133,4,1.5)}
 if(i===0){thwip(0);thwip(.126,1.31)}
 if(i===1){for(let n=0;n<5;n++){let b=n*.086;wave(1280,1344,.35,.073,b,p);tri(884,1890,.198,.062,b,-p)}pulse(.05,2,91,.28)}
 if(i===2){thwip(0,.7);air(3830,252,1.55,.72,.146,p,1,.33);wave(105,511,.724,.13,.107,p)}
 if(i===3)for(let j=0;j<3;j++){let l=.187*j;tri(111,850,.164,.19,l,p);iron(l+.13,355+j*128);lash(1,.07,l+.1);bass(l+.19,160,.19)}
 }
 return
 }
 if(i===-1){
 steps.forEach((s,j)=>{const f=root*2**(s/12),t=j*(k===3?.176:k===2?.071:.112)
 tri(f*.996,f,.814,.174,t,p,.029);wave(f*1.501,f*1.499,.955,.093,t,p,.043)
 if([0,4,5,6,7,10].includes(k))ring(f*2,.052,p,t)})
 ;[()=>iron(0,314),()=>lash(2,.083),()=>wave(123,985,.38,.17),()=>bass(0,88),()=>arc(6),()=>hiss(0,270,3210),()=>fold(0,2),()=>chime(0,3,2),()=>shards(.05,5),()=>pulse(0,3,100,.164),()=>{bass(0,79);hiss(.16,330,962)}][k]()
 return
 }
 switch(k){
 case 0: // ricochet, brace, charge, rally
 return [()=>{hiss();iron(.06,530);iron(.225,770);iron(.39,440)},()=>{iron(0,255);bass(.052,171)},()=>{pulse(0,3,145,.12);hiss(0,310,2530);bass(.37)},()=>{iron(0,325);chime(.03,4,1);bass(.234);pulse(.44,2,156,.15)}][i]()
 case 1:
 return [()=>{lash(3,.061);hiss(.04,1380)},()=>{fold(0,2);wave(83,311,.73,.26)},()=>{hiss(0,830,5340);lash(2,.043,.2);bass(.22,153)},()=>{fold(0,5);lash(5,.053,.191);bass(.326,99,.67)}][i]()
 case 2:
 return [()=>{wave(330,1590,.128,.19);wave(1570,94,.44,.29,.101,p);hiss(.089);bass(.12,220,.23)},()=>{for(let j=0;j<5;j++){const at=j*.106;tri(138+j*25,68,.118,.24,at,p);air(4770,170,.099,.52,at+.013,j%2?.56:-.56,2.3)}
 note('sawtooth',82,237,.57,.082,0,p,.23);wave(140,57,.38,.32,.49,p)},()=>{jet(0,152);arc(4,.09)},()=>{tri(183,1180,.293,.14);jet(.215,62);bass(.255,136);wave(920,72,.81,.265,.241,p)}][i]()
 case 3:
 return [()=>{bass(0,184,.62);hiss(.03,1610,124,.25)},()=>{pulse(0,2,110,.126);pulse(.36,2,124,.082);wave(82,264,1,.22,0,p,.26)},()=>{bass(0,106,.58);hiss(.05,230,2970,.9)},()=>{hiss(0,2270,98);bass(.14,167,.68);bass(.31,92);pulse(.41,5,83,.132);air(993,53,1.22,.71,.23,p)}][i]()
 case 4:
 return [()=>{iron(0,351);arc(5);hiss(.14,1940,227)},()=>{arc(9);ring(293,.201,p,.07);fold(.05,2)},()=>{chime(0,7,1);jet(.09,73);iron(.198,662)},()=>{arc(12);bass(.126,131,.68);air(3900,52,1.48,.86,.141,p);arc(5,.448);bass(.56,88)}][i]()
 case 5:
 return [()=>{chime(0,3,2);hiss(0,790,4240);tri(772,132,.324,.16,.104,p)},()=>{bass(.03,92,.68);ring(659,.14,p);ring(987,.123,-p,.086);wave(216,432,1.14,.21,0,p,.28)
 for(let j=0;j<6;j++)wave(1200+j*174,1277+j*174,.44,.077,.044*j,.6*Math.sin(2*j),.022)},()=>{fold(0,4);hiss(.087,258,3620,.55);shards(.22,5)},()=>{chime(0,6,4,-1);shards(.131,16);bass(.281,152,.29);fold(.37,4,1.5)}][i]()
 case 6:
 return [()=>{fold(0,3);bass(.088,161,.51);wave(325,57,.73,.27)},()=>{tri(113,608,.6,.15);fold(.04,4,2);ring(221,.196,p,.25)},()=>{fold(0,5,2);pulse(.12,4,970,.112);air(220,3110,.77,.43,.025,p)},()=>{chime(0,5,2);shards(.293,4);bass(.34,162,.65);fold(.36,6);air(1775,60,1.13,.6,.381,p)}][i]()
 case 7:
 return [()=>{hiss();tri(1645,321,.38,.16);ring(698,.18,p,.032)},()=>{chime(.03,5);wave(174,349,1.03,.198,0,p,.22)},()=>{hiss(0,880,6650,.77);hiss(.23,680,3310,.73);chime(.218,3,2)},()=>{ring(349,.22,p);chime(.1,6,1.5);jet(.23,116);bass(.303)}][i]()
 case 8:
 return [()=>{arc(5);shards(.063,5);wave(637,93,.46,.23)},()=>{chime(0,5,2,-1);fold(.115,3,1.5)},()=>{air(2800,320,.83,.5,0,-.63);air(320,2800,.75,.48,.17,.63);ring(554,.17,p,.21)},()=>{arc(8);shards(.11,13);chime(.153,6,2);fold(.32,5,2)}][i]()
 case 9:
 return [()=>{iron(0,197);bass(.03,160,.6)},()=>{iron(0,165);iron(.162,247);pulse(.02,2,103,.14)},()=>{jet(0,67);pulse(.076,4,103,.091);iron(.338,317)},()=>{iron(0,230);bass(.033,158,.61);bass(.25,111,.58);arc(9,.35);pulse(.45,4,136,.117)}][i]()
 case 10: // Doom, low tritone resonances and high arc discharge
 return [()=>{tri(122,984,.167,.17);arc(4,.079);fold(.105,3,1.43);wave(692,61,.45,.215,.102,p)},()=>{chime(0,3,2,-1);ring(174.6,.18,p);wave(57,175,.75,.315,.021,p,.089)},()=>{jet(0,82);pulse(.12,4,197,.089);hiss(.32,622,3490)},()=>{bass(0,116);iron(.092,247);iron(.273,175);fold(.216,5);for(let s of [-1,1]){tri(67,128+s*4,1.36,.139,.21+s*.097,.68*s,.12);ring(244+s*4,.105,.68*s,.33+s*.097)}}][i]()
 }
 }
 // Three tuned partials and two filtered turbulence beds. Retune these voices
 // continuously, so a lane cut or interrupted boost cannot stack engine loops.
 const deck=ctx.createGain(),stereo=ctx.createStereoPanner?.()
 if(stereo)deck.connect(stereo).connect(effectsBus);else deck.connect(effectsBus)
 const motors=Array.from({length:5},(_,j)=>{
  const hiss=j>=3,src=hiss?ctx.createBufferSource():ctx.createOscillator(),amp=ctx.createGain()
  let freq
  if(hiss){
   const band=ctx.createBiquadFilter()
   src.buffer=noise;src.loop=true;band.type='bandpass';band.Q.value=j===3?.74:1.55
   src.connect(band).connect(amp);freq=band.frequency
  }else{src.type=j===0?'triangle':'sine';src.connect(amp);freq=src.frequency}
  amp.gain.value=0;amp.connect(deck)
  if(hiss)src.start(0,j===3?.29:1.1);else src.start()
  return {amp:amp.gain,freq}
 })
 // Fundamental, formants, turbulence and flutter rate, in roster order.
 const voices=[
 [85,2,4,670,3350,5],[120,1.49,3,1680,4330,6],[70,2.04,8.11,360,2640,8],
 [43,1.09,2,217,670,4],[56,2,3.02,344,4420,7],[164,1.5,2.01,947,5420,3],
 [49,1.06,3,273,1247,5],[175,1.5,2,850,3100,3],[185,1.19,2.5,1150,3700,2],
 [59,3.2,6.47,296,1435,8],[61,1.505,4.24,283,1310,7],[47,2,3,176,590,16],
 [194,1.5,2.5,760,3710,3],[42,1.086,2.08,187,760,2],[51,1.123,2.04,330,1042,7],
 [110,3,6,1240,5890,4],[73.4,1.032,2.02,468,2340,2],[77,2,9.35,860,3940,6],[164,1.498,3.012,840,3900,3.1],[54,2.015,6.04,440,2820,12],[92,1.5,2.01,580,2940,2.5],[44,1.077,2.13,155,776,4.2]]
 voices[24]=[169,2.52,5.03,1130,6910,3.54]
 voices[25]=[103,1.012,4.01,620,2680,5.3]
 let active=-1,last=-100
 function coast(when=ctx.currentTime){
  if(active===-1)return
  motors.forEach(({amp,freq},i)=>{
   amp.setTargetAtTime(0,when,active===2?.075:.042)
   freq.setTargetAtTime(i>=3?230:49,when,.12)
  })
  active=-1;last=-100
 }
 function motion(k,run,lift,turn,dash,jump,phase=0,when=ctx.currentTime){
  if(k!==active)coast(when)
  if(when-last<.024)return
  active=k;last=when
  const [f,b,c,d,e,hz]=voices[k],jet=k===2,wing=k===13||k===12||k===7
  const bank=Math.abs(turn),rise=Math.max(lift,dash,jump*.52),wind=Math.sin(when*6.28*hz)
  const accel=lift*(1.34-phase*.54)+bank*.36+dash*.63+jump*.28
  const idle=k===21?.29:k===20?.19:jet?.31:k===16?.23:k===11?.08:.016
  const weight=(idle*run+rise*(jet?1.13:.83)+bank*.27)*(1+wind*(wing?.32:k===11?.27:.056))
  const base=f*(.87+.24*run+accel*(jet?1.43:k===11?1.61:.39)+wind*.012)
  const level=k===24?[.012,.021,.007,.38,.109]:k===25?[.061,.038,.009,.19,.087]:k===21?[.14,.12,.044,.48,.13]:k===20?[.12,.067,.048,.16,.104]:jet?[.114,.06,.029,.57,.145]:k===16?[.092,.112,.065,.11,.055]:
   k===11?[.19,.115,.062,.52,.18]:wing?[.045,.022,.017,.44,.13]:
   k===15||k===17||k===1?[.017,.014,.008,.32,.135]:[.088,.054,.033,.27,.11]
  const freq=[base,base*b,base*c,d*(.82+accel),e*(.56+.48*accel)]
  motors.forEach((m,j)=>{
   m.amp.setTargetAtTime(weight*level[j],when,jet?.056:.029)
   m.freq.setTargetAtTime(freq[j],when,j===2?.105:.053)
  })
  if(stereo)stereo.pan.setTargetAtTime(turn*.48,when,.043)
 }
 // Sole profile plus a short material response. Alternate the leading foot.
 const sole=[[156,1110,.15],[185,3100,.081],[124,970,.177],[78,413,.295],[108,1340,.18],
 [193,2250,.077],[87,626,.216],[212,1654,.087],[240,3160,.061],[81,942,.238],
 [117,1030,.162],[132,1822,.158],[208,2491,.074],[95,579,.17],[86,412,.2],
 [260,3271,.085],[110,414,.055],[142,1420,.161],[157,2350,.113],[89,765,.174],[96,1220,.06],[52,350,.125]]
 sole[24]=[215,3870,.062]
 sole[25]=[137,1360,.118]
 function gait(name,k,p){
  const step=name==='step',land=name==='land',leap=name==='jump',s=p<0?-1:1
  const [root,brush,loud]=sole[k],mass=step?1:land?2.1:leap?1.32:1
  const varispeed=(1+s*.035+.045*Math.sin(cursor*37)),v=loud*mass
  const thud=(freq=root)=>wave(freq*varispeed,land?31:49,step?.158:.316,v,0,p)
  const scuff=(f=brush)=>air(f*varispeed,step?267:land?105:4510,step?.114:.29,v*1.5,.006,p,1.04,.011)
  const metal=(a,b,t=.011)=>{tri(a*varispeed,a*.934,.114,v*.38,t,p);wave(b,b*.988,.18,v*.2,t+.013,-p)}
  const cloth=(f,t=.025)=>air(f,f*.19,step?.164:.476,v*1.75,t,p,.74,step?.019:.048)
  if(k===21){air(land?844:107,land?72:777,.48,.54,0,p,1.86,.075);tri(78,32,.51,.17,.06,-p);return}
  if(k===16||k===20){if(step){wave(k===20?138:111,k===20?132:106,.3,.061,0,p,.057);return}if(!step){wave(land?281:97,land?72:296,.44,.13,0,p,.038);wave(land?285:101,land?78:302,.51,.114,0,-p,.06);metal(731,1596)}return}
  if(name!=='move')thud()
  if(!step||k!==1)scuff()
  switch(k){
   case 24:
    cloth(land?1830:4500,.009)
    if(land)wave(143,53,.17,.093,.07,-p)
    else if(!step)tri(389,868,.085,.041,.016,p)
    break
   case 25:
    metal(697,1393,.018)
    if(land)wave(119,51,.21,.124,.047,p)
    if(!step)cloth(985,.046)
    break
   case 0:metal(522,872);if(!step)cloth(1050);break
   case 1:cloth(3910,0);if(!step)wave(153,534,.245,.077,.01,p);break
   case 2:
    metal(622,1940);air(3470,780,.16,v,.045,p,1.3)
    tri(land?750:295,land?142:795,step?.115:.247,v*.41,.015,p,.025)
    if(!step){air(land?4210:540,land?168:3470,.53,.4,.021,p,.65,.047);wave(land?471:131,land?50:682,.49,.128,0,p)}
    break
   case 3:air(170,51,.29,v*2,.026,p);if(!step)wave(79,26,.62,.37,.061,-p);break
   case 4:metal(391,791);if(!step)for(let j=0;j<4;j++)air(6440,561,.101,.27,j*.041,p);break
   case 5:cloth(1020);if(!step)air(890,145,.48,.21,.04,p);break
   case 6:metal(191,456);tri(67,47,.24,v*.62,.03,p);break
   case 7:cloth(3801);wave(698,1047,.307,v*.41,.045,p);break
   case 8:wave(554,311,.413,v*.68,.011,p,.035);if(!step)ring(831,.048,-p,.068);break
   case 9:metal(233,655);air(1051,332,.22,v,.058,-p,3);break
   case 10:metal(344,424);cloth(997);if(!step)tri(117,63,.42,.123,.01,p);break
   case 11:metal(1357,2411);for(let j=0;j<(step?1:3);j++)air(5450,1500,.099,.18,.04+j*.046,p,3);break
   case 12:cloth(4630);if(!step)cloth(1350,.108);break
   case 13:note('sawtooth',81,42,.34,v*.26,0,p,.029);cloth(711);break
   case 14:air(243,1260,.185,v*2,.023,p,4.1);tri(142,65,.24,v*.54,.04,p);break
   case 15:air(5213,938,.106,.141,.02,p,3.6);if(!step)tri(667,land?206:1720,.148,.08,.008,p);break
   case 18:cloth(2420);if(!step)ring(1071,.051,p,.048);break
   case 19:metal(373,937);tri(169,62,.19,.11,.014,p);if(!step)air(1040,131,.34,.44,.023,p);break
   case 17:cloth(3270);if(!step)for(let j=0;j<3;j++)metal(1250+j*237,2330+j*241,.022*j);break
  }
 }

 // Short, material-dependent transients sit on top of each skill's score.
 function accent(k,i,p,delay=[.131,.23,.079,.33][i]){
  const level=[.72,.54,.61,.88][i]
  const crack=(hz,end,d=.157,v=.28,t=0)=>air(hz,end,d,v*level,delay+t,p,1.23,.012)
  const ping=(hz,v=.09,t=0)=>wave(hz,hz*.967,.326,v*level,delay+t,p,.005)
  const drop=(hz=111,t=0)=>tri(hz,42,.417,.22*level,delay+t,p,.01)
  switch(k){
   case 0:ping(793);ping(1256,.058,.021);crack(1510,270);break
   case 1:for(let j=0;j<3;j++)crack(7210-j*810,1540,.139,.38,j*.047);break
   case 2:crack(1517,7156,.39,.47);crack(1720,106,.61,.59,.048);drop(152);break
   case 3:drop(89);crack(569,47,.73,.85);for(let j=0;j<4;j++)crack(2770,188,.14,.33,.071*j);break
   case 4:for(let j=0;j<5;j++)crack(4600,119,.22,.62,j*.033);drop(102,.135);break
   case 5:for(let j=0;j<6;j++){ping(1720+79*j,.051,j*.034);crack(7171,4250,.091,.186,j*.028)}break
   case 6:for(let j=0;j<5;j++)ping(277*2**(j/4),.085,j*.037);drop(86);break
   case 7:ping(1174);crack(1870,5860,.54,.28);break
   case 8:for(let j=0;j<4;j++)ping(931+j*179,.063,j*.072);break
   case 9:ping(235);ping(371,.065,.077);crack(1605,203,.24,.43);drop();break
   case 10:drop(154);crack(5110,552,.33,.41);ping(293);break
   case 11:for(let j=0;j<8;j++)crack(1700+j*401,570,.068,.27,.071*j);drop(99);break
   case 12:crack(3107,712,.41,.39);ping(1517,.047);ping(2218,.034,.053);break
   case 13:drop(151);crack(178,1114,.57,.56);crack(920,55,.64,.44,.24);break
   case 14:for(let j=0;j<4;j++)air(243+j*58,1451,.167,.71*level,delay+j*.054,p,4.1);drop(94);break
   case 15:crack(6337,1822,.113,.44);wave(1670,230,.208,.074*level,delay+.034,p);break
   case 16:ping(473);ping(481);crack(1240,255,.41,.38,.053);break
   case 17:for(let j=0;j<3;j++){ping(1620+j*390,.069,j*.024);crack(6921,2110,.117,.41,j*.024)}break
   case 18:for(let j=0;j<3;j++)wave(984/(j+1),613/(j+1),.43,.117*level,delay+j*.065,j%2?.52:-.52,.04);break
   case 19:for(let j=0;j<4;j++){crack(2800,477,.093,.32,j*.041);ping(728+j*318,.087,j*.041)}break
   case 21:drop(64);crack(234,57,.65,.59,.07);break
   case 20:ping(587,.11);ping(880,.07,.04);crack(3200,190,.35,.48,.02);drop(92,.14);break
  }
 }
 // Four distinct articulations per character. Their transients land on the
 // animation's contact frame even when gallery and gameplay durations differ.
 const gestures=[
  ['ricochet','plate','rush','fanfare'],
  ['claws','suction','pounce','shock'],
  ['phaser','servo','turbine','reactor'],
  ['crush','heart','lift','quake'],
  ['whirl','static','rainbow','thunder'],
  ['sparks','glass','portal','fracture'],
  ['gravity','reverse','fold','chord'],
  ['lance','choir','wings','corona'],
  ['static','chord','reverse','sparks'],
  ['plate','servo','rush','crush'],
  ['reactor','gravity','turbine','relay'],
  ['chain','fire','engine','scorch'],
  ['whirl','cloth','wings','glass'],
  ['edge','growl','cloth','tear'],
  ['slime','heart','pounce','bite'],
  ['web','radar','whip','servo'],
  ['magnet','plate','gravity','fold'],
  ['edge','heart','claws','growl'],
  ['glass','relay','portal','choir'],
  ['relay','radar','engine','phaser'],
  ['corona','choir','shock','suction'],
  ['suction','whip','tear','corona']
 ]
 function articulate(k,i,p,t){
  const key=gestures[k][i],root=calls[k][0],f=root*(1+i*.21)
  const pan=j=>Math.max(-1,Math.min(1,p*.56+(j%2?.38:-.38)))
  const hiss=(a,b,d,v,q=1.6)=>air(a,b,d,v,t,p,q,.016)
  const roll=(n,interval,fn)=>{for(let j=0;j<n;j++)fn(t+interval*j,j,pan(j))}
  switch(key){
   case 'ricochet':case 'plate':case 'chain':case 'edge':case 'claws':
    roll(key==='chain'?6:key==='plate'?2:3,key==='ricochet'?.121:key==='claws'?.039:.064,(at,j,x)=>{
     const hz=(key==='plate'?2.1:key==='edge'?16:key==='chain'?13:6)*f*(1+j*.26)
     tri(hz*.49,hz,.09,.111,at,x);wave(hz,hz*.983,.32,.106,at+.02,x)
     air(key==='claws'?7400:3900,371,.116,.39,at,x,2.6)
    });break
   case 'rush':case 'pounce':case 'wings':case 'cloth':case 'whip':case 'whirl':
    roll(key==='whirl'?4:2,key==='wings'?.18:key==='cloth'?.125:.075,(at,j,x)=>{
     air(f*3,key==='whip'?7800:key==='cloth'?1390:3720,.21,.48,at,x,1.3,.109)
     air(2900,f,.29,.34,at+.114,-x,1.6)
    });break
   case 'fanfare':case 'choir':case 'rainbow':case 'chord':case 'glass':case 'corona':
    roll(key==='rainbow'?7:4,key==='chord'?.013:key==='glass'?.032:.083,(at,j,x)=>{
     const pitch=f*(key==='glass'?4:key==='choir'?.75:1.25)*[1,1.5,2,2.5,3,4,5][j]
     wave(pitch*(key==='corona'?.67:.989),pitch,key==='glass'?.42:1.04,.156,at,x,key==='glass'?.003:.085)
     tri(pitch*1.5,pitch*1.503,.54,.043,at+.015,x,.045)
    });break
   case 'quake':case 'crush':case 'thunder':case 'heart':case 'shock':case 'lift':
    roll(key==='quake'?4:key==='heart'?2:3,key==='heart'?.236:key==='thunder'?.126:.062,(at,j,x)=>{
     const start=key==='lift'?48:root+81-j*11
     wave(start,key==='lift'?f:32,.52,.34/(1+j*.41),at,p,.004)
     air(key==='thunder'?5800:key==='heart'?190:980,72,key==='quake'?.66:.31,.59,at,x,.78)
    });break
   case 'suction':case 'gravity':case 'fold':case 'magnet':case 'reverse':case 'portal':
    roll(3,key==='portal'?.137:.044,(at,j,x)=>{
     const low=f*(.38+.08*j),high=f*(3.1+j*.35),up=key==='reverse'||key==='portal'||key==='suction'
     wave(up?low:high,up?high:low,.54,.157,at,x,.14)
     if(key==='magnet')wave(high+7,low+5,.51,.123,at,-x,.088)
    });hiss(1650,119,.57,.4,3);break
   case 'slime':case 'bite':case 'growl':case 'tear':case 'scorch':
    roll(key==='bite'?5:3,key==='bite'?.029:.074,(at,j,x)=>{
     air(210+100*j,key==='slime'?2110:73,.24,.73,at,x,4)
     note('sawtooth',f*1.23+j*5,38+j,key==='growl'?.74:.22,.061,at,x,.02)
    });if(key==='bite')hiss(5100,280,.134,.81);break
   case 'radar':case 'servo':case 'relay':case 'phaser':case 'web':case 'reactor':
    roll(key==='radar'?3:key==='relay'?5:2,key==='radar'?.135:key==='servo'?.077:.048,(at,j,x)=>{
     const hz=f*(key==='reactor'?2:4)+j*153
     tri(hz,key==='phaser'||key==='web'?104:hz*1.88,key==='web'?.108:.207,.138,at,x)
     wave(hz*1.02,hz*.25,.28,.106,at+.023,x)
    });break
   case 'fire':case 'sparks':case 'static':case 'fracture':
    roll(key==='fracture'?8:5,key==='fire'?.081:.031,(at,j,x)=>{
     air(2200+(j*1987)%5400,key==='fire'?73:f*4,.15,.49,at,x,key==='static'?.57:2)
     if(key==='fracture'||key==='sparks')wave(f*(j+3),f*(j+2.9),.247,.071,at,x)
    });break
   case 'turbine':case 'engine':
    note('sawtooth',root*.5,f*2,.69,.095,t,p,.12);hiss(310,4200,.81,.58,.85)
    wave(root*.59,f*1.5,.84,.26,t,-p,.081);break
  }
 }
 // A bowed attack, layered breath and sub impact follow actual pose contact.
 function sorcery(slot,p,at,corrupt){
  const sweep=(start,end,pan,delay,dur,gain)=>air(start,end,dur,gain,delay,pan,1.4,.08)
  const bow=(hz,delay,dur,pan,v)=>{
   for(const detune of [.994,1.006]){
    const f=hz*detune
    wave(f*.985,f,dur,v,delay,pan,.058)
    tri(f*2.01,f*1.996,dur*.74,v*.28,delay,pan,.09)
   }
  }
  if(!corrupt){
   const root=[293.66,196,146.83,110][slot]
   sweep(260,2180,p,0,at+.18,.36)
   for(let j=0;j<3;j++)bow(root*[1,1.5,2][j],j*.049,.93+j*.15,p,.052)
   if(slot===0){
    sweep(3600,195,p,at,.34,.68)
    layer(0,.3,.95,at,p)
    ring(587,.09,p,at+.01);ring(880,.06,-p,at+.04)
    for(const [j,delay] of [0,.028,.071,.13,.19,.27].entries()){
     air(8800-480*j,360,.048+.014*j,.38-.035*j,at+delay,p*.5+(j%2?.38:-.38),1.0,.0018)
    }
   }
   if(slot===1){ring(392,.095,p,at);ring(294,.07,-p,at+.06);sweep(2400,160,p,at,.38,.52);bassAt(at,138,.36,p)}
   if(slot===2)for(const side of [-1,1])sweep(1770,120,side*.69,at+(side+1)*.12,.87,.62)
   if(slot===3){
    for(const side of [-1,1])sweep(3800,180,side*.78,0,1.9,.46)
    for(let g=0;g<4;g++)sweep(2100+g*220,165,g%2?.58:-.58,.35+g*.4,.28,.45)
    bassAt(2.0,96,.52,p);sweep(2900,110,p,2.0,.32,.66)
   }
   bassAt(at,slot===1?156:105,slot===3?.52:.38,p)
   return
  }
  // A low, detuned response trails the lead voice of the corrupted book.
  layer(3,.16,.69+.07*slot,at+.045,-p)
  layer(4,.19,.64,at+.116,p)
  switch(slot){
   case 0:
    // Twelve overlapping string attacks, grouped in three staggered chords.
    for(let j=0;j<12;j++){
     const onset=Math.floor(j/4)*at*.43+(j%4)*.023
     const hz=[110,164.81,220,261.63,98,146.83,196,246.94,73.42,110,146.83,174.61][j]
     bow(hz,onset,.82,(j%4-1.5)*.38,.051)
    }
    sweep(154,1870,p,0,at+.19,.49)
    bassAt(at,117,.44,p);sweep(1650,91,p,at,.72,.42)
    break
   case 1:
    for(let j=0;j<8;j++){
     const onset=j*.068,pan=.67*sinPan(j)
     sweep(630+j*107,180,pan,onset,.7,.22)
     wave(175+j*7,94+j*2,1.17,.044,onset,pan,.17)
    }
    bassAt(at,87,.29,p);break
   case 2:
    for(const side of [-1,1]){
     const start=side<0?0:at
     sweep(side<0?140:2250,side<0?2250:140,side*.74,start,.63,.66)
     wave(side<0?66:198,side<0?198:66,.72,.19,start,side*.56,.074)
    }
    air(2230,102,.21,.57,at,p)
    break
   case 3:
    bow(55,0,1.86,p,.143);bow(82.41,.07,1.52,-p,.093)
    sweep(108,2790,p,0,at+.22,.67)
    bassAt(at,174,.59,p);bassAt(at+.19,88,.36,-p)
    for(let j=0;j<6;j++)sweep(1540-j*112,75,.71*sinPan(j),at+.071*j,1.28,.28)
  }
 }
 // Material-specific wind-up, transient and tail; no generic melody over combat.
 function powerCast(k,slot,p,at){
  if(![2,3,4,13,20,21].includes(k))return false
  const before=Math.max(.02,at),big=slot===3
  const sweep=(a,b,d,v,delay=0,pan=p)=>air(a,b,d,v,delay,pan,1.1,.008)
  if(k===2){
   // Servo latch, capacitor rise, pressurized plasma and cooling exhaust.
   for(let j=0;j<3;j++){
    note('triangle',410+j*133,200+j*51,.045,.035,j*.031,p)
   }
   wave(168,big?720:460,before+.04,.095,0,p,.045)
   sweep(480,3100,before+.025,.22)
   if(slot===0||big){
    sweep(5100,730,big?.71:.29,big?.42:.32,at)
    wave(big?142:232,48,big?.74:.3,big?.29:.2,at,p)
    for(const side of [-1,1])wave(big?640:920,big?300:540,big?.59:.23,.048,at+.016,side*.49)
    sweep(1600,210,big?.76:.32,.16,at+.12)
   }else if(slot===1){
    for(let j=0;j<8;j++){
     const delay=at+j*.038
     note('triangle',1700+j*113,610,.055,.033,delay,j%2?.48:-.48)
     sweep(2300,780,.049,.075,delay)
    }
   }else{
    sweep(190,2700,.25,.22,at)
    sweep(1700,140,.88,.28,at+.06)
    wave(87,43,.64,.21,at,p)
   }
  }else if(k===3){
   layer(3,.115,slot===1?.74:.59,0,p)
   sweep(340,95,before+.02,.19)
   if(slot===0){
    // Dry palm crack precedes the rolling air pressure, not another explosion.
    sweep(6900,870,.045,.63,at)
    layer(0,.38,.92,at+.018,p)
    wave(112,29,.72,.32,at+.025,p)
    for(let j=0;j<5;j++)sweep(1300-j*120,110,.12,.19,at+.07+j*.051,j%2?.56:-.56)
   }else if(slot===1){
    wave(63,92,.82,.15,at,p,.07)
    for(let j=0;j<3;j++)wave(105+j*7,65,.53,.055,at+j*.12,j%2?.3:-.3,.035)
   }else{
    layer(0,big?.58:.33,big?.64:.87,at,p)
    wave(big?82:119,27,big?1.21:.59,big?.36:.24,at,p)
    for(let j=0;j<(big?9:5);j++){
     layer(5,.09,(.68+j*.047),at+.04+j*.058,j%2?.61:-.61)
     sweep(1500+j*190,110,.15,.15,at+.06+j*.047)
    }
   }
  }else if(k===4){
   ring(196,.047,p,0);ring(293.66,.032,-p,.04)
   sweep(700,4900,before+.02,.17)
   for(let j=0;j<(big?7:4);j++)sweep(8200-j*630,780,.033,.23,at+j*.017,j%2?.46:-.46)
   if(slot===0)ring(311,.075,p,at)
   layer(0,big?.49:.25,big?.66:.93,at+.032,p)
   wave(big?97:145,34,big?1.3:.63,big?.29:.17,at+.034,p)
   for(let j=0;j<(big?5:3);j++)sweep(470-j*39,67,.37,.15,at+.12+j*.1,j%2?.63:-.63)
  }else if(k===21&&big){
   for(const side of [-1,1]){
    wave(73.42,293.66,before+.14,.064,0,side*.5,.05)
    ring(293.66,.048,side*.5,at)
   }
   sweep(510,4200,before+.03,.2)
   sweep(3100,180,.84,.35,at)
   wave(146.83,36,.94,.27,at,p)
  }else if(k===13||k===21){
   // Bowed metal and wet fibrous tension end in a hard cut with a low tail.
   layer(3,.12,k===13?.68:.51,0,-p)
   wave(54,73,before+.17,.09,0,p,.06)
   sweep(210,1360,before+.04,.22)
   if(slot===0){
    sweep(k===13?4700:1550,160,.12,.39,at)
    layer(k===13?1:5,.23,.69,at,p)
   }else for(let j=0;j<(big?7:4);j++){
    sweep(780+j*117,91,.22,.17,at+j*.043,j%2?.57:-.57)
   }
   wave(big?87:112,31,big?1.17:.61,big?.28:.19,at,p)
   layer(3,big?.22:.12,.53,at+.11,-p)
  }else{
   const shift=big
   for(const side of [-1,1]){
    wave(146.83*(side>0?1.006:.994),293.66,before+.1,.055,0,side*.47,.035)
    tri(293.66,587.32,before+.06,.035,.02,side*.4,.04)
   }
   sweep(290,3200,before+.03,.22)
   if(shift){
    layer(3,.21,.56,at,p)
    sweep(1200,62,.92,.32,at)
    wave(98,29,1.24,.27,at,p)
   }else if(slot===0){
    sweep(3200,420,.47,.36,at)
    wave(174,46,.67,.24,at,p)
    ring(440,.043,p,at+.04)
   }else if(slot===1){
    for(let j=0;j<5;j++)ring(293.66*2**(j/7),.027,j%2?.46:-.46,at+j*.062)
    wave(110,73,.63,.12,at,p)
   }else{
    for(let j=0;j<3;j++){
     sweep(4200,180,.16,.24,at+j*.069,j%2?.48:-.48)
     wave(121,36,.35,.12,at+j*.069,p)
    }
   }
  }
  return true
 }
 const sinPan=j=>Math.sin(j*2.4)
 function play(name,pan=0,k=0,when=ctx.currentTime,contact,voice,confirmed=true,charged=false){
 output=name==='music'?musicBus:effectsBus
 cursor=when
 // Keep the defender's material and lane separate from the attacker's
 // casting voice. Resolve before alternate banks fall back to legacy cues.
 if(name==='bossHit'){
  const root=calls[k][0]
  const plate=[0,2,4,6,9,10,12,19,25].includes(k)
  const hide=[1,3,13,14,17].includes(k)
  layer(plate?1:hide?0:5,.21,.79+.08*(k%5),0,pan)
  wave(plate?176:hide?112:154,43,.237,.164,.003,pan,.003)
  air(plate?3400:hide?835:1860,141,.162,.205,.019,pan,1.14,.003)
  if(live.size<144){
   const tail=plate?root*3.02:hide?root*.83:root*1.49
   tri(tail,tail*(plate?.96:hide?.53:.82),plate?.34:.19,.073,.042,pan)
   wave(root*1.23,root*.92,.35,.054,.073,pan*.61)
  }
  return
 }
 if(voice===23)voice=15
 if(k===24||k===25){
  const web=k===24
  if(['step','jump','land','move'].includes(name))return gait(name,k,pan)
  if(name==='warning'){
   if(web){
    for(let n=0;n<2;n++)air(7800,950,.105,.17,n*.068,pan)
    wave(309,816,.31,.072,.06,pan)
   }else{
    layer(2,.11,1.46,0,pan)
    tri(129,722,.32,.103,.025,pan)
    ring(988,.061,pan,.11)
   }
   return
  }
  if(name==='strike'){
   air(web?6300:3700,218,web?.11:.31,.24,0,pan)
   wave(web?271:154,42,web?.18:.38,.24,0,pan)
   if(!web)tri(407,91,.23,.103,0,pan)
   return
  }
  if(web&&name==='spiderSense'){
   for(let j=0;j<3;j++)tri(1370+j*210,2600+j*180,.086,.039,j*.049,pan)
   return
  }
  if(web&&name==='webCatch'){
   air(7400,430,.09,.18,0,pan)
   wave(421,98,.16,.16,.028,pan)
   ring(1190,.057,pan,.09)
   return
  }
  if(name==='hero'){
   if(web){
    air(8200,930,.145,.19,0,-.3)
    air(380,3190,.36,.17,.12,.33)
    for(let j=0;j<3;j++)ring([330,494,659][j],.075,pan,.098*j)
   }else{
    layer(2,.12,1.43,0,pan)
    tri(117,724,.29,.13,.037,pan)
    wave(183,46,.49,.19,.25,pan)
    ring(554,.098,pan,.28)
   }
   return
  }
  if(name==='contactHit'){
   resonance(k,contact,pan,0)
   layer(web?2:5,.17,web?1.43:.81,0,pan)
   wave(web?265:132,36,.27,.23,0,pan)
   air(web?5700:2200,117,.19,.19,0,pan)
   return
  }
  if(/^skill[0-3]$/.test(name)){
   const i=+name[5],at=contact??.31
   if(confirmed)resonance(k,i,pan,at)
   if(web){
    for(let j=0;j<(i===2?1:2);j++){
     const t=.067*j,p=j?.47:-.47
     air(8400,710,.14,.29,t,p,.6,.003)
     tri(1340,174,.099,.13,t+.018,p)
     wave(225,780+i*117,at*.77,.092,t+.05,p)
    }
    if(i===1)for(let j=0;j<5;j++)ring(720+132*j,.04,pan,.065*j)
    if(i===2)air(320,4210,at,.29,0,pan,.64,.23)
    if(i===3)tri(76,344,at,.18,0,pan)
    air(4700,302,.2,.23,at,pan)
    wave(i===2?208:135,41,.31,.22,at,pan)
   }else{
    layer(2,.095,1.72,0,pan)
    tri(281,1260,at,.095,0,pan)
    const duration=[.28,.16,.39,.73][i]
    // Visor latch, pressure rise and the trailing plasma hiss.
    air(1180,6800,.09,.106,Math.max(0,at-.077),pan,.68,.04)
    wave(318,71,.124,.134,at,pan,.002)
    for(const side of [-1,1]){
     const spread=i===3?.69:.23
     tri(157+side*3,83+side*2,duration+.12,.067,at+.012,side*spread,.023)
     air(2900,482,duration+.13,.089,at+.045,side*spread,1.45,.029)
    }
    for(let j=0;j<(i===1?4:1);j++){
     const t=at+j*.097,p=i===1?(j%2?-.68:.68):pan
     air(6200,216,duration,.28,t,p)
     tri(467+i*75,83,duration,.15,t,p)
     wave(128,32,duration+.13,.27,t,p)
     if(i===3)for(let n=1;n<5;n++)wave(133*n,88*n,.65,.071,t+.025*n,p)
    }
   }
   return
  }
  k=web?15:16
 }
 if(k===23){
  if(name==='contactHit'){
   resonance(k,contact,pan,0)
   const heavy=contact===1||contact===3
   layer(2,heavy?.19:.14,heavy?.74:1.23,0,pan)
   air(5700,320,.14,.17,0,pan,.74,.003)
   tri(heavy?163:288,52,.17,.15,0,pan)
   return
  }
  if(/^skill[0-3]$/.test(name)){
   const slot=+name[5],at=contact??.24
   if(confirmed)resonance(k,slot,pan,at)
   const sweep=(time,side,rate=1)=>{
    air(510,5700*rate,.126,.26,time,side,.65,.036)
    air(9120,1300,.13,.17,time+.083,side)
    tri(1560*rate,271,.077,.081,time+.085,side)
   }
   const crack=(time,side,gain)=>{
    air(8200,210,.18,gain*.78,time,side,.57,.002)
    wave(213,48,.26,gain,time,side,.004)
    layer(2,gain,.83,time,side)
   }
   if(slot===0||slot===2&&charged){
    const count=slot===2?3:charged?5:2
    for(let j=0;j<count;j++){
     const side=(j/(count-1)-.5)*1.36
     const release=at-.12+j*(charged?.044:.2)
     sweep(release,side,.86+j*.08)
     if(confirmed)crack(release+.12,side,charged?.12:.19)
    }
   }else if(slot===1||slot===2){
    sweep(.014,-.51,.65)
    sweep(at*.48,.58,1.17)
    ring(slot===2?581:charged?336:827,.095,pan,at)
    crack(at,pan,.26)
    if(slot===2)bassAt(at+.34,119,.21,pan)
    if(charged){
     bassAt(at,166,.32,pan)
     for(let j=0;j<4;j++)layer(2,.083-j*.013,.61+.14*j,at+.041+j*.052,j%2?.61:-.61)
    }
   }else{
    air(130,3700,at+.047,.34,0,pan,.89,at*.83)
    for(let j=0;j<5;j++)sweep(at*(.06+.13*j),j%2?.56:-.56,.7+.14*j)
    crack(at,pan,.28)
    bassAt(at,154,.42,pan)
    // The pressure front reaches the sides before the low reflection returns.
    for(const side of [-1,1]){
     air(1350,86,.62,.19,at+.047+side*.021,side*.86,.71,.028)
     tri(86,36,.54,.107,at+.24+side*.035,side*.61)
    }
    air(3900,91,.86,.39,at,pan,.48)
    const waves=charged?4:2
    for(let j=0;j<waves;j++){
     const side=j%2?.69:-.69,time=charged?at+.137+j*.22:at+.16+j*.151
     crack(time,side,.19)
     wave(113-j*7,34,.38,.18,time,side)
    }
    ring(charged?392:293,.063,pan,at+.11)
   }
   return
  }
  k=15
 }
 if(name==='warning'||name==='strike'){
  duck.gain.cancelScheduledValues(when)
  duck.gain.setTargetAtTime(.708,when,.014)
  duck.gain.setTargetAtTime(1,when+.25,.074)
 }
 if(name==='music'){
  const step=contact??(k>=0?.325:.464)
  orchestra(pan,k>=0,step)
  if(voice!==undefined){
   const [root,notes]=calls[voice],index=pan%notes.length
   const pitch=root*2**(notes[index]/12)
   const shape=['triangle','sine','triangle','sine','triangle','sine','triangle','sine','sine','triangle','sine','sawtooth','sine','triangle','sawtooth','triangle','sine','triangle','sine','square','triangle','sine','sawtooth',null,'triangle','sine'][voice]
   const attack=voice===21||voice===22?.19:voice===10?.12:.014
   note(shape,pitch,pitch*.997,step*1.62,shape==='sawtooth'||shape==='square'?.024:.061,.005,.24*Math.sin(pan),attack)
   if(voice===10||voice===5||voice===20)wave(2*pitch,2*pitch,step*1.48,.029,.015,-.33,.082)
   if(voice===8&&pan%7===0)ring(pitch*2,.046,.34)
   if(voice===21&&pan%4===0)wave(68,39,.22,.13)
  }
 }
 if(name==='slide')return air(1600,190,.49,.22,0,pan)
 if(name==='ritual'){tri(104,54,.65,.18);ring(440,.09,pan);return}
 if(name==='charge'){ring((calls[k]?.[0]||155)*3,.065,pan);return}
 if(name==='contact'){layer(+materials[k][contact],.17,1+contact*.12,0,pan);return}
 if(name==='contactHit'){
  impactVoice(k,contact,pan,0)
  return
 }
 if(name==='crossfire'){
  for(const side of [-1,1]){
   const f=side<0?326:392
   tri(f,f*.36,.18,.088,.037+side*.022,side*.75)
   air(2650,210,.119,.15,.04+side*.022,side*.75)
  }
  return
 }
 if(name==='resource'){
  const f=(calls[k]?.[0]||155)*2**(1+contact/4)
  tri(f,f*1.5,.096,.061,0,pan)
  ring(f*2,.037,pan,.04)
  return
 }
 if(name==='metal'){
  const high=k===4?177:398
  layer(1,.28,1+.12*contact,0,pan)
  ring(high*(1+.15*contact),.093,pan)
  return
 }
 if(name==='catch'){
  layer(k===4?1:5,.21,.85,0,pan)
  wave(k===4?130:197,58,.105,.145,0,pan)
  return
 }
 if(name==='return'){layer(1,.33,1.32,.19,pan);air(2100,210,.24,.26,0,-pan);return}
 if(name==='gust'){wave(136-13*k,42,.29,.2,0,pan);air(820,133,.31,.32,0,-pan);return}
 if(name==='compress'||name==='overload'||name==='rupture'){
  layer(name==='rupture'?1:0,.46,.78,0,pan)
  bassAt(.01,name==='overload'?74:103,.31,pan)
  if(name==='compress')ring(294,.091,pan,.035)
  return
 }
 if(name==='pulse'){
  if(live.size<180)layer(k===4?5:+materials[k][3],.145,.87+.06*(contact%4),0,pan)
  return
 }
 if(Object.hasOwn(beasts,name)){
  const [kind,rate]=beasts[name]
  layer(kind,.34,rate,0,pan)
  if(name==='crawler'||name==='mimic'||name==='drone')layer(kind,.19,rate*1.21,.115,pan)
  else layer(4,.14,rate,.055,pan)
  return
 }
 if(name==='entry'||name==='hero')layer(7,.21,.76+(k%7)*.08,0,pan)
 if(name==='strike'||name==='hurt')layer(0,name==='strike'?.41:.22,.87+.09*(k%5),.01,pan)
 if(name==='block'||name==='gate')layer(1,.29,.84,.014,pan)
 if(name==='wall'||name==='stomp'||name==='death'||name==='enrage')layer(0,.41,.76,0,pan)
 if(k>=0&&sole[k]&&['step','jump','land','move'].includes(name)){
  const [,detail,,pitch]=terrain[world]
  const rate=1+.04*Math.sin(when*42)
  if(name==='land'||name==='step'){
   layer(detail===3?5:detail,name==='land'?.14:.047,pitch*rate*1.23,0,pan)
   if(name==='land')layer(2,.26,rate,0,pan)
  }else layer(4,name==='move'?.145:.19,rate*(name==='move'?2.2:1.45),0,pan)
 }
 if(k>=0&&sole[k]&&['step','jump','land','move'].includes(name))return gait(name,k,pan)
 if(k>=11&&['warning','strike'].includes(name)){
 const f=calls[k][0]
 if(name==='warning'){tri(f*2,f*4,.47,.19,0,pan);ring(f*3,.085,pan,.109);return}
 if(name==='strike'){score(k,0,pan);return}
 }
 if(/^skill[0-3]$/.test(name)){
  const slot=+name[5],at=contact??[.18,.26,.22,.48][slot]
  if(confirmed)impactVoice(k,slot,pan,at)
  if(powerCast(k,slot,pan,at))return
  if(k===21||k===20&&slot===3){
   layer(3,.26,.57+slot*.065,at,pan)
   layer(5,.13,.64,at+.09,-pan)
  }else if(k===20){
   layer(7,.21,1.12+slot*.093,at,pan)
   ring(659.26,.056,-pan,at+.056)
  }
  if(k===5||k===22)return sorcery(slot,pan,at,k===22)
  accent(k,slot,pan,at)
  articulate(k,slot,pan,at)
 }
 if(name==="block"||name==="hurt")accent(k,name==="block"?1:0,pan)
 if(name==="hero"||/^skill[0-3]$/.test(name))return score(k,name==="hero"?-1:+name[5],pan)
 // Keep direction audible even when the player uses another hero's skills.
 if(k>=0&&['entry','warning','strike'].includes(name)){
 const root=calls[k][0]
 if(name==='entry'){
 const theme=[[1,1.5,2],[1,1.189,1.5,1],[1,2,3,4],[1,.75,.5],[1,1.5,2,3],[2,1.5,1.33,2.38],[1,1.19,1.5,2,2.38],[1,1.26,1.5,2],[2,1.41,1.5,1.12],[1.5,1,1.5,.75],[1,.75,1.059,1],[1,1.19,1.414,.75],[1,1.5,2,2.25],[1,1.06,1.5,.75],[1,1.414,1.19,1],[1,1.5,2,2.52],[1,1.5,1.78,2.24],[1,1,1.19,.89],[1,1.5,2.38,2.24],[1,1.06,1.41,.75],[1,1.5,2,2.52]][k]
 theme.forEach((r,i)=>{tri(root*r,root*r,.96,.168,i*.129,0,.057);ring(root*r,.096,0,i*.129)})
 wave(root,47,1.44,.274)
 return
 }
 const impact=name==='strike'
 if(k===7){ring(impact?699:466,.164,pan);air(impact?4510:450,impact?151:3870,.65,.38,0,pan);tri(impact?640:235,impact?75:935,.61,.215,0,pan)}
 if(k===8){for(let j=0;j<5;j++)wave(impact?1000+j*235:230+j*41,impact?156:822+j*86,.334,.143,j*.064,pan);air(2210,410,.63,.31,0,pan)}
 if(k===9){for(let j=0;j<3;j++){wave(impact?116:83,impact?28:165,.42,.34,j*.121,pan);ring(impact?155:247,.09,pan,j*.116)}if(impact)air(2600,80,.74,.63,0,pan)}
 if(k===10){wave(impact?650:133,impact?74:650,.46,.27,0,pan);air(1210,180,.42,.26,0,pan);tri(impact?246:123,impact?82:174,.53,.21,.024,pan)}

 if(k===0){
 if(impact){ring(414,.24,pan);ring(640,.13,pan,.048);air(3800,395,.4,.28,0,pan)}
 else for(let i=0;i<3;i++)air(3500,450,.29,.3,.112*i,pan,2)
 }
 if(k===1){
 for(let i=0;i<3;i++)air(impact?5700:1670,impact?1510:370,.255,.39,i*.069,pan,1.3)
 tri(impact?323:112,impact?78:418,.41,.22,0,pan)
 }
 if(k===2){wave(impact?1320:298,impact?137:1720,.51,.211,0,pan);air(2400,510,.37,.32,0,pan)}
 if(k===3){for(let i=0;i<2;i++){wave(impact?121:161,36,.54,.43,i*.173,pan);air(impact?808:473,73,.65,.45,i*.17,pan)}}
 if(k===4){
 if(impact){air(2000,60,.84,.8,0,pan);wave(94,36,.91,.56,0,pan)}
 else for(let i=0;i<5;i++)air(6720,710,.115,.58,i*.057,pan)
 }
 if(k===5){
 for(let i=0;i<4;i++){let f=220*Math.pow(1.2599,i);ring(impact?f*2:f,.09,pan,i*.064)}
 air(impact?1800:280,impact?330:2050,.72,.27,0,pan)
 }
 if(k===6){
 for(let i=0;i<5;i++)wave(196*(1+i*.25),impact?60+i*21:392+i*116,.53,.099,i*.036,pan)
 if(impact)air(1070,58,.61,.62,.015,pan)
 }
 return
 }
 switch(name){
 case 'blast':
 air(2800,260,.59,.67,0,pan);wave(2120,116,.46,.31,0,pan);tri(915,50,.57,.33,.038,pan);wave(140,35,.58,.64,.06)
 air(1300,86,.52,.43,.14,pan);break
 case 'shield':
 for(let i=0;i<4;i++){let f=[246.94,369.99,493.88,739.99][i];ring(f,.145,i%2?.4:-.4,.052*i)}
 air(370,3600,.8,.4,0,0,2,.18);break
 case 'block':
 for(let i=0;i<7;i++)ring(717+143*i,.075,Math.sin(i*4)*.7,.029*i)
 air(4600,430,.56,.54);wave(282,45,.42,.47);break
 case 'flight':
 air(112,2270,2.91,.75,0,0,.55,.3)
 for(let s of [-1,1]){tri(58+s,250,3,.24,0,s*.55,.26);air(2400,412,2.15,.31,.51,s*.68,1.7,.33)}
 wave(50,484,1.15,.27);break
 case 'jump':air(310,2230,.38,.37,.01,pan);wave(102,408,.22,.14,0,pan);break
 case 'stomp':air(1130,57,.87,.64);wave(107,31,.91,.54);tri(61,33,.74,.18,.134);break
 case 'land':wave(138,45,.31,.42);air(990,90,.29,.5);break
 case 'bots':
 for(let i=0;i<6;i++){const f=[164,329,494,620,830,1244][i],p=i%2?.72:-.72
 note('square',f,f*.94,.19,.066,i*.075,p)
 air(2800,490,.13,.29,i*.075,p);tri(f/2,f,.56,.21,i*.075,p)}
 ring(185,.25,0,.43);break
 case 'step':air(1600,370,.124,.115,0,pan);wave(133,47,.14,.137,0,pan);tri(1142,921,.082,.027,.013,pan);break
 case 'move':air(2200,560,.26,.21,0,pan);break
 case 'hurt':wave(201,39,.55,.56);air(821,76,.63,.82);tri(123,42,.43,.33);ring(172,.12);break
 case 'gate':tri(108,57,.67,.13,0,pan,.07);air(375,1200,.62,.22,0,pan,2,.11);break
 case 'wall':for(let i=0;i<2;i++){air(1100,204,.24,.34,i*.14,pan);wave(169,63,.25,.24,i*.14,pan)}break
 case 'entry':
 if(k===0){for(let i=0;i<3;i++)tri(146.8,147+i*.42,1.38,.15,i*.08,i*.4-.4,.19);ring(293.66,.26,0,.29)}
 if(k===1){for(let i=0;i<6;i++)ring([660,622,494,415,311,247][i],.12,Math.sin(i)*.58,i*.087);air(200,2400,1.4,.46)}
 if(k===2){for(let j=0;j<3;j++){tri(90,43,.86,.42,.29*j);air(623,61,.76,.57,.29*j);ring(118,.19,0,.29*j)}}
 break
 case 'warning':
 if(k===0){wave(685,1370,.49,.22,0,pan);wave(913,1826,.48,.15,.12,pan);air(345,1700,.64,.22,0,pan)}
 if(k===1){for(let i=0;i<6;i++){air(5400,500,.12,.52,i*.064,pan);tri(1800,230,.12,.16,i*.064,pan)}}
 if(k===2){for(let i=0;i<2;i++){tri(181,77,.44,.36,i*.22,pan);ring(144,.12,pan,i*.22)}}
 break
 case 'strike':
 if(k===0){wave(965,76,.35,.24,0,pan);air(3640,110,.44,.37,0,pan)}
 if(k===1){air(4600,100,.49,.54,0,pan);wave(116,32,.73,.41,0,pan)}
 if(k===2){air(607,70,.82,.72,0,pan);wave(91,31,.86,.54,0,pan)}
 break
 case 'win':for(let i=0;i<4;i++)ring([147,220,294,440][i],.22,0,.11*i);air(1600,60,1.26,.65);break
 case 'perfect':ring(880,.14,pan);ring(1320,.1,-pan,.045);air(5400,820,.14,.28,0,pan,1.4);break
 case 'gold':ring(587,.15,pan);ring(880,.13,-pan,.045);ring(1175,.11,0,.095);air(1200,4200,.24,.22,0,pan);break
 case 'surge':air(310,4400,.42,.42,0,pan,1.25);tri(175,640,.28,.19,0,pan);break
 case 'enrage':bassAt(0,148,.52,0);air(180,3400,.62,.48,0,0,1.1);ring(196,.18,0,.07);break
 case 'relic':ring(523.25,.14,-.3);ring(659.25,.12,.3,.055);ring(783.99,.14,0,.11);break
 case 'trophy':ring(784,.12,-.35);ring(988,.11,.35,.06);ring(1175,.14,0,.12);break
 case 'death':tri(156,34,1.55,.32);ring(123.5,.27);ring(73,.23,0,.28);break
 case 'music':{
 const boss=k>=0,beat=pan%16,root=[73.42,55,65.41,49][Math.floor(beat/4)]
 const motif=[[2,3,4,6],[3,4,4.7568,3],[2,2,1.498,1.498],[1,2,1.5,1],[2,4,3,6],[3,2.52,4,2.38],[1,1.5,1.189,1],[2,2.52,3,4],[3,4,2.828,2.24],[1,1,2,1.5],[2,1.5,2.118,2],[2,3,2.38,2],[4,3,4,4.5],[1,1.06,1.5,2],[1,1.41,2,1],[2,3,4,5],[1,1.5,1.78,2.24],[1,1,1.19,.89],[2,3,4.76,4.48],[1,1.06,1.41,.75],[1,1.5,2,3]][Math.max(k,0)]
 if(beat%4===0){
 for(let s of [-1,1])tri(root+s*.24,root,3.4,.092,0,s*.4,.39)
 wave(root*1.5,root*1.5,2.95,.093,0,0,.48);air(250,1630,2.25,.144,0,0,.8,.46)}
 if(beat%2===0||boss&&beat%4===3){wave(112,36,.55,boss?.28:.19);air(610,90,.31,boss?.27:.16)}
 if(boss){const f=root*motif[beat%4];tri(f,f,.68,.127,.024,Math.sin(beat)*.42,.058);air(3300,1900,.135,.067,.16)}
 else if(beat%4===2){
 const [tonic,steps]=calls[-k-1]||calls[10],pitch=tonic*2**(steps[Math.floor(beat/4)%steps.length]/12)
 wave(pitch,pitch*.995,1.05,.09,.035,-.19,.082)
 ring(pitch*2,.044,.31)
 }
 break}
 }
 }
 return {play,bus,motion,coast,track,reset,voices:()=>live.size,levels(music,effects){musicBus.gain.setTargetAtTime(music,ctx.currentTime,.015);effectsBus.gain.setTargetAtTime(effects,ctx.currentTime,.015)},realm(id){world=terrain[id]?id:0},mute(v){if(v)coast();master.gain.setTargetAtTime(v?0:.86,ctx.currentTime,.009)}}
}
