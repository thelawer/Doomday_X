// Per-costume textile pitch, reflectance and edge tint. The source meshes retain
// their authored colours, UVs, skeletons and per-vertex material classifications.
const finishes=[
 [0xa5c7df,48,.34,.18], // woven canvas
 [0xa576ff,59,.26,.46], // kinetic weave
 [0x8edfff,84,.82,.2],  // ceramic lacquer
 [0x96c74f,31,.14,.08], // rough hide
 [0xa8dfff,50,.68,.26], // hammered armour
 [0xffb85c,36,.28,.24], // brocade
 [0xffc86d,38,.58,.28], // etched plate
 [0xffce74,54,.64,.24], // enamel
 [0x9cbfff,41,.28,.26], // silk
 [0xfe803c,76,.44,.32], // forged iron
 [0x58ffc4,51,.72,.28], // patinated plate
 [0xff6724,33,.36,.32], // charred leather
 [0xd3e3ff,44,.22,.18], // linen
 [0xff355c,24,.48,.42], // black carapace
 [0x96a8fa,29,.7,.3],   // wet membrane
 [0xffbc42,68,.44,.22], // micro mesh
 [0xcb75ff,45,.62,.34], // magnetized plate
 [0xffbb48,55,.32,.18], // reinforced cloth
 [0x64ffc8,36,.42,.26], // green silk
 [0xff3824,87,.84,.32], // machined alloy
 [0xffd38a,39,.42,.24], // light-reactive suit
 [0xff72b6,39,.38,.24],
 [0x76cbff,54,.31,.29],[0xffbc54,45,.48,.24] // leather and kinetic armour
]
export function finishFor(id){return finishes[id]}

export const surfaceDetail=`
 if(finish.x>0.){
  float pitch=finish.x,polish=finish.y;
  float visibility=1.-smoothstep(.35,1.3,max(fwidth(uv.x),fwidth(uv.y))*pitch);
  float fleck=(grit.g-.5)*.19+(grit.b-.5)*.08;
  float edge=pow(1.-facing,2.8);
  float grainMask=1.-smoothstep(.003,.017,max(fwidth(uv.x),fwidth(uv.y)));
  // A coarse pattern survives at runner distance when the fine weave disappears.
  vec2 panel=uv*vec2(.16,.11)*pitch;
  float coverage=1.-smoothstep(.14,.46,max(fwidth(panel.x),fwidth(panel.y)));
  vec2 fold=abs(fract(panel)-.5);
  float bevel=smoothstep(.37,.49,fold.y);
  float seam=smoothstep(.455,.49,fold.y);
  float braid=1.-smoothstep(.016,.058,abs(fold.y-fold.x*.68));
  vec3 piping=mix(base,edgeTint,.45);
  if(abs(style-1.)<.25){
   // Keep the green skin matte under the blue edge light.
   if(base.g>base.r*1.5&&base.g>base.b*1.5){
    value=base*(vec3(.15,.2,.23)+vec3(.99,.94,.88)*key+.32*fill+.11*bounce);
    value+=vec3(.07,.1,.12)*(pow(nh,24.)*.4+backRim+.3*edge);
    value*=.92+.1*smoothstep(-.23,.27,d);
   }
   value+=base*vec3(.081,.023,.014)*(1.-key)*facing;
   value*=1.+.26*fleck*grainMask;
  }else if(abs(style-5.)<.25){
   float lock=pow(max(0.,1.-abs(N.y-.42)),7.);
   value+=base*(lock*.21+fleck*.34)*grainMask;
  }else if(abs(style-2.)<.25||abs(style-8.)<.25){
   float scratch=sin((uv.y+uv.x*.18)*pitch*5.+grit.b*2.8);
   float reflected=pow(nh,112.)+.46*pow(nh2,65.);
   value*=.85+.16*polish+visibility*(.048*scratch+.33*fleck);
   value+=mix(base,vec3(.96,.96,1.),.42)*reflected*.48*polish;
   // A cool upper bevel and warm underside follow the plate as it rotates.
   float band=pow(max(0.,1.-abs(N.y-.32)),9.);
   value+=edgeTint*(edge*finish.z*.59+.115*polish*band);
   float inlay=bevel*(1.-seam)*smoothstep(.05,.17,fold.x);
   value+=coverage*(piping*inlay*(.12+.31*polish)-value*.26*seam);
   value+=edgeTint*polish*.21*pow(nh2,36.)*(.4+.6*band);
   value*=.93+.09*smoothstep(-.44,.46,N.y);
  }else if(style<.25||abs(style-3.)<.25||abs(style-9.)<.25){
   vec2 thread=uv*pitch;
   float twill=sin((thread.x+thread.y)*3.14159)*cos((thread.x-thread.y)*5.44);
   // Break up large areas of cloth with low-contrast herringbone seams.
   float chevron=abs(fract(thread.x*.18)-.5);
   float welt=smoothstep(.91,.997,cos((thread.y*.18+chevron*.48)*6.28318));
   value+=mix(base,edgeTint,.28)*welt*visibility*.058;
   float stitch=smoothstep(.77,.96,cos(thread.x*3.14159)*cos(thread.y*5.44));
   value*=.96+visibility*(.084*twill+.18*stitch)+fleck*.35*grainMask;
   float nap=pow(max(0.,1.-abs(dot(N,V))),3.)*.26;
   value+=edgeTint*(edge*.48+nap+pow(nh,24.)*.21)*finish.z;
   // Fine suit panels should read as cloth, without a bright lattice over the webbing.
   value+=coverage*(piping*braid*(.028+.089*finish.z)-value*.046*bevel);
  }else if(abs(style-7.)<.25||abs(style-10.)<.25){
   float membrane=sin(uv.x*36.+sin(uv.y*27.)*3.+grit.b);
   value+=edgeTint*(.39+.21*membrane)*edge*finish.z;
   value+=vec3(.12,.13,.16)*pow(nh,104.)*polish;
   float vein=pow(max(0.,membrane),8.)*coverage;
   value+=edgeTint*vein*(.035+.16*edge);
  }else if(abs(style-4.)<.25){
   value=mix(value,base*1.77,.24);
  }
 }
`
