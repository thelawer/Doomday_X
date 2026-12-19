const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(dir,entry.name)):/\.(?:m?js|cjs)$/.test(entry.name)?[path.join(dir,entry.name)]:[])
for(const file of [...walk('src'),...walk('tests'),...walk('tools'),'build.cjs']){
 const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'})
 if(result.status!==0){process.stderr.write(result.stderr);process.exit(result.status||1)}
}
console.log('PASS: JavaScript syntax checks')
