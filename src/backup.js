import {validateSettings} from './settings.js'
import {validateProfile,flushProfile,suspendProfileWrites} from './profile.js'
export const SAVE_KEYS=['cf.chronicle.1','cf.chronicle.ach.1','cf.profile.1','cf.settings.1','cfHero','cfTheme','cfLanguage','doomRecord']
const record=v=>v&&typeof v==='object'&&!Array.isArray(v)
const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=Number.MAX_SAFE_INTEGER
function validateSave(key,value){
 if(typeof value!=='string'||value.length>700000)throw Error('invalid-save')
 if(key==='cfHero'||key==='cfTheme'||key==='doomRecord'){
  const n=Number(value)
  if(!Number.isFinite(n)||n< (key==='cfTheme'?-1:0)||key!=='doomRecord'&&(!Number.isInteger(n)||n>(key==='cfHero'?23:9)))throw Error('invalid-number')
  return String(n)
 }
 if(key==='cfLanguage'){if(!['vi','en'].includes(value))throw Error('invalid-language');return value}
 const data=JSON.parse(value)
 if(!record(data))throw Error('invalid-object')
 if(key==='cf.settings.1')return JSON.stringify(validateSettings(data))
 if(key==='cf.profile.1')return JSON.stringify(validateProfile(data))
 if(key==='cf.chronicle.1'){
  if(!Array.isArray(data.log)||data.log.length>60||!['total','count','high'].every(k=>number(data[k])))throw Error('invalid-history')
  for(const r of data.log){
   if(!record(r)||typeof r.id!=='string'||r.id.length>80||!Number.isInteger(r.hero)||r.hero<0||r.hero>23||!Number.isInteger(r.boss)||r.boss< -2||r.boss>23||!['time','points','runes','kills','meters','combo','at'].every(k=>number(r[k]))||!Array.isArray(r.uses)||r.uses.length!==4||!r.uses.every(number)||!['running','left','won','lost','expired','end'].includes(r.status))throw Error('invalid-run')
  }
 }
 if(key==='cf.chronicle.ach.1'){
  for(const [k,v] of Object.entries(data)){
   if(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(k))throw Error('invalid-achievement-key')
   if(k==='title'){if(typeof v!=='string'||v.length>80)throw Error('invalid-title')}
   else if(k==='unlocked'){if(!record(v)||Object.entries(v).some(([id,t])=>!/^\w{1,80}$/.test(id)||!number(t)))throw Error('invalid-unlocks')}
   else if(Array.isArray(v)){if(v.length>200||v.some(i=>!(Number.isInteger(i)&&i>=0&&i<100)&&!(typeof i==='string'&&/^\w{1,80}$/.test(i))))throw Error('invalid-achievement-list')}
   else if(!number(v))throw Error('invalid-achievement-value')
  }
 }
 return JSON.stringify(data)
}
export function createBackup(storage=localStorage){
 if(storage===localStorage)flushProfile()
 const data={}
 for(const key of SAVE_KEYS){const value=storage.getItem(key);if(value!==null)data[key]=validateSave(key,value)}
 return JSON.stringify({format:'crownfall-save',version:1,createdAt:new Date().toISOString(),data},null,2)
}
export function inspectBackup(text){
 if(typeof text!=='string'||text.length>1000000)throw Error('backup-too-large')
 const input=JSON.parse(text)
 if(!record(input)||input.format!=='crownfall-save'||input.version!==1||!record(input.data))throw Error('invalid-backup')
 const entries=Object.entries(input.data)
 if(!entries.length||entries.some(([key])=>!SAVE_KEYS.includes(key)))throw Error('unexpected-save-key')
 const data=Object.fromEntries(entries.map(([key,value])=>[key,validateSave(key,value)]))
 const log=data['cf.chronicle.1']?JSON.parse(data['cf.chronicle.1']):null
 return {data,runs:log?.log.length||0,high:log?.high||0,keys:entries.length}
}
export function restoreBackup(text,storage=localStorage){
 const {data}=inspectBackup(text),previous=new Map(SAVE_KEYS.map(key=>[key,storage.getItem(key)]))
 const live=storage===localStorage
 if(live)suspendProfileWrites(true)
 try{
  for(const key of SAVE_KEYS){if(Object.hasOwn(data,key))storage.setItem(key,data[key]);else storage.removeItem(key)}
 }catch(error){
  for(const [key,value] of previous){try{if(value===null)storage.removeItem(key);else storage.setItem(key,value)}catch{}}
  if(live)suspendProfileWrites(false)
  throw Error('storage-unavailable',{cause:error})
 }
}
