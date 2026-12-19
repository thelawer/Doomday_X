const fs=require('node:fs'),path=require('node:path')
module.exports=function buildFontFaces(dependencies='node_modules/'){
 const fonts=path.join(dependencies,'@fontsource'),faces=[]
 const add=(family,weight,subset,range)=>{
  const file=path.join(fonts,family,'files',`${family}-${subset}-${weight}-normal.woff2`)
  faces.push(`@font-face{font-family:${family==='cinzel'?'Cinzel':'Manrope'};font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(file).toString('base64')}) format('woff2');${range?'unicode-range:'+range+';':''}}`)
 }
 add('cinzel',600,'latin','')
 for(const weight of [400,500,600,700]){
  const css=fs.readFileSync(path.join(fonts,'manrope',weight+'.css'),'utf8')
  for(const subset of ['vietnamese','latin-ext','latin']){
   const marker=`/* manrope-${subset}-${weight}-normal */`,block=css.split(marker)[1]?.split('}')[0]
   const range=block?.match(/unicode-range:\s*([^;]+);/)?.[1]
   if(!range)throw Error('Missing font subset: '+marker)
   add('manrope',weight,subset,range)
  }
 }
 return faces.join('\n')
}
