import * as T from 'three'
// A repeatable tile of chipped ashlar. UVs in metres, independent of instance scale.
let stone,ore
export function surface(metal=false){
 if(metal?ore:stone)return metal?ore:stone
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d'),image=ctx.createImageData(512,512)
 let seed=9331
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 let table=Float32Array.from({length:65536},random)
 function noise(x,y,n){
 let u=x*n/512,v=y*n/512,i=Math.floor(u),j=Math.floor(v)
 let a=u-i,b=v-j,h=(i,j)=>table[(i&(n-1))+((j&(n-1))<<8)]
 return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b
 }
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
 let f=noise(x,y,128),grit=random(),patina=noise(x,y,8)*.54+.32*noise(x,y,32)+.14*f
 let r=(y>>6),u=(x+57*(r%2))%128,v=y%64
 let edge=Math.min(u,128-u,v,64-v)+f*2.2+grit*1.6
 let erode=patina+noise(x,y*.25,64)*.35
 let s=metal?119+107*patina+23*grit+22*noise(x,y*8,32):88+82*patina+45*f+43*grit+28*table[(x+57*(r%2)>>7)%4+r*4]
 if(!metal)s*=edge<3.35?.29:edge<5?(u<5||v>59?1.35:.69):.99
 let moss=Math.max(0,erode-.75)*134
 let i=(x+y*512)*4
 image.data.set([s-moss*.93,s-moss*.19,s-moss*.61,255],i)
 }
 ctx.putImageData(image,0,0)
 for(let i=0;i<185;i++){
 const x=random()*512,y=random()*512
 ctx.beginPath();ctx.moveTo(x,y)
 for(let j=1;j<=6;j++)ctx.lineTo(x+j*(metal?5:2)+random()*3,y+j*(metal?.1:3)+random()*(metal?.24:5))
 ctx.strokeStyle=i%3?'#0f130f5b':'#fff2bd68';ctx.lineWidth=.39+random()*.93;ctx.stroke()
 }
 let tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2
 if(metal)ore=tex;else stone=tex
 return tex
}
export function masonry(color,mode=0){
 const m=new T.MeshStandardMaterial({color,map:surface(!!mode),roughness:mode===1?.46:.94,metalness:mode===1?.58:.035})
 if(mode===1)m.color.multiplyScalar(1.67)
 m.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec4 stoneP=vec4(position,1.);
 #ifdef USE_INSTANCING
 stoneP=instanceMatrix*stoneP;
 #endif
 vec3 face=abs(normal);
 vMapUv=(face.y>.75?stoneP.xz:vec2(stoneP.x+stoneP.z,stoneP.y))*.264;`)
 }
 return m
}
