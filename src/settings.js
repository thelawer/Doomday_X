export const SETTINGS_KEY='cf.settings.1'
export const DEFAULT_SETTINGS={quality:'auto',music:.65,effects:.8,shake:.65,swipe:1,controls:1,readable:true,reduced:false,ambience:true,hints:true}
export function validateSettings(raw){
 const value={...DEFAULT_SETTINGS}
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return value
 if(['auto','low','medium','high'].includes(raw.quality))value.quality=raw.quality
 for(const [key,lo,hi] of [['music',0,1],['effects',0,1],['shake',0,1],['swipe',.6,1.6],['controls',.85,1.25]]){
  if(typeof raw[key]==='number'&&Number.isFinite(raw[key]))value[key]=Math.max(lo,Math.min(hi,raw[key]))
 }
 for(const key of ['readable','reduced','ambience','hints'])if(typeof raw[key]==='boolean')value[key]=raw[key]
 return value
}
export function loadSettings(){
 const fallback={...DEFAULT_SETTINGS,reduced:typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}
 try{const raw=localStorage.getItem(SETTINGS_KEY);return raw?validateSettings(JSON.parse(raw)):fallback}catch{return fallback}
}
export function saveSettings(value){
 try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(validateSettings(value)));return true}catch{return false}
}
