const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright'),{prepare}=require('../harness.cjs')
const fixture=prepare('visual-check',`
window.visualProbe=(hero,slot,dark)=>{
 quiet=true;settings.quality='high';settings.readable=true;settings.shake=.65;applySettings()
 browse(true);pick(hero);introTime=3;studioTime=1.4;spin=0
 if(dark){previewVoid=true;bosses[hero].setForm(true);renderCards()}
 previewSkill(slot);renderGallery(.61)
 const rect=$('stage').getBoundingClientRect(),ratio=R.getPixelRatio(),w=Math.floor(rect.width*ratio),h=Math.floor(rect.height*ratio)
 const gl=R.getContext(),pixels=new Uint8Array(w*h*4)
 gl.readPixels(Math.floor(rect.x*ratio),Math.floor((innerHeight-rect.bottom)*ratio),w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 const signature=[]
 for(let row=0;row<24;row++)for(let col=0;col<16;col++){
  const sum=[0,0,0];let count=0
  for(let y=Math.floor(row*h/24);y<Math.floor((row+1)*h/24);y+=2)for(let x=Math.floor(col*w/16);x<Math.floor((col+1)*w/16);x+=2){const at=(y*w+x)*4;for(let k=0;k<3;k++)sum[k]+=pixels[at+k];count++}
  signature.push(...sum.map(n=>Math.round(n/Math.max(1,count)*100)/100))
 }
 return {signature,stats:showFX.stats()}
}
`)
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||chromium.executablePath(),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1000,height:760},deviceScaleFactor:1}),errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{let seed=41;Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647};window.requestIdleCallback=()=>0})
  await page.goto(fixture.url)
  fs.mkdirSync('tests/visual',{recursive:true});fs.mkdirSync('dist/visual',{recursive:true})
  for(const [name,id,slot,dark] of [['doom-legion',10,3,false],['doom-ward',10,1,false],['strange-watoomb',5,3,false],['sentry-void',20,0,true]]){
   const result=await page.evaluate(args=>visualProbe(...args),[id,slot,dark])
   assert.ok(result.stats.finite&&!result.stats.overflow&&result.signature.some(n=>n>20),'Blank or invalid scene: '+name)
   const screenshot=await page.locator('#stage').screenshot({path:'dist/visual/'+name+'.png'})
   const file='tests/visual/'+name+'.json'
   if(process.env.UPDATE_VISUALS==='1'||process.env.UPDATE_VISUALS===name){
    fs.writeFileSync(file,JSON.stringify({viewport:[1000,760],signature:result.signature},null,2)+'\n')
    fs.writeFileSync('tests/visual/'+name+'.png',screenshot)
    console.log('Reference captured:',name)
   }else{
    assert.ok(fs.existsSync(file),'Missing approved visual reference: '+name)
    const reference=JSON.parse(fs.readFileSync(file,'utf8')).signature
    const delta=result.signature.map((value,i)=>Math.abs(value-reference[i]))
    const mean=delta.reduce((a,b)=>a+b,0)/delta.length,severe=delta.filter(n=>n>25).length/delta.length
    assert.ok(mean<5&&severe<.06,JSON.stringify({name,mean,severe,message:'Visual change requires review against the approved reference'}))
    console.log('Visual passed:',name,{mean:mean.toFixed(2),severe:severe.toFixed(3)})
   }
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close();fs.unlinkSync(fixture.file)}
})().catch(error=>{console.error(error);process.exitCode=1})
