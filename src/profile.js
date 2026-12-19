import {L} from './locale.js'
export const PROFILE_KEY='cf.profile.1'
export const CONTRACTS=[
 {id:'doom',metric:'legions',target:3,vi:'Quân vương Latveria',en:'Monarch of Latveria',descVI:'Triệu hồi Doombot 3 lần trong một ván.',descEN:'Summon Doombots 3 times in one run.',reward:'emerald',titleVI:'Quân Vương Lục Bảo',titleEN:'Emerald Monarch'},
 {id:'flawless',metric:'flawless',target:1,vi:'Không một vết xước',en:'Without a Scratch',descVI:'Hạ một boss mà không mất HP trong trận đấu đó.',descEN:'Defeat a boss without losing HP during that fight.',reward:'silver',titleVI:'Người Gác Bất Khuất',titleEN:'Unbroken Sentinel'},
 {id:'rush',metric:'rush',target:1,vi:'Chinh phục liên hoàn',en:'Conquer the Gauntlet',descVI:'Thắng trọn một lượt Boss Rush.',descEN:'Complete a Boss Rush run.',reward:'copper',titleVI:'Kẻ Phá Vòng Vây',titleEN:'Gauntlet Breaker'}
]
export const DAILY_TASKS=[
 {id:'runes',metric:'runes',target:40,vi:'Thu thập 40 Rune',en:'Collect 40 Runes'},
 {id:'bosses',metric:'bosses',target:3,vi:'Hạ 3 boss',en:'Defeat 3 bosses'},
 {id:'perfect',metric:'perfect',target:5,vi:'Thực hiện 5 lần né hoặc đỡ hoàn hảo',en:'Perform 5 perfect dodges or guards'},
 {id:'meters',metric:'meters',target:1500,vi:'Chạy tổng cộng 1.500 m',en:'Travel a total of 1,500 m'},
 {id:'casts',metric:'casts',target:30,vi:'Dùng 30 kỹ năng',en:'Cast 30 skills'},
 {id:'finished',metric:'finished',target:2,vi:'Hoàn thành 2 lượt chơi',en:'Finish 2 runs'}
]
export function dayKey(date=new Date()){
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
const fresh=()=>({visits:0,tutorialDone:false,totals:{},daily:{day:dayKey(),metrics:{},claimed:[]},contracts:{},claimed:[],equipped:'',laurels:0,runs:[]})
export function validateProfile(raw){
 const out=fresh()
 if(!raw||typeof raw!=='object')return out
 const metrics=value=>Object.fromEntries(Object.entries(value&&typeof value==='object'?value:{}).filter(([key,v])=>/^[a-zA-Z]+$/.test(key)&&typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1e12))
 out.visits=Number.isSafeInteger(raw.visits)&&raw.visits>=0?raw.visits:0
 out.tutorialDone=raw.tutorialDone===true
 out.totals=metrics(raw.totals);out.contracts=metrics(raw.contracts)
 out.claimed=Array.isArray(raw.claimed)?[...new Set(raw.claimed.filter(id=>CONTRACTS.some(c=>c.id===id)))]:[]
 out.equipped=out.claimed.includes(raw.equipped)?raw.equipped:''
 out.laurels=Number.isSafeInteger(raw.laurels)&&raw.laurels>=0?raw.laurels:0
 if(raw.daily?.day===dayKey())out.daily={day:dayKey(),metrics:metrics(raw.daily.metrics),claimed:Array.isArray(raw.daily.claimed)?[...new Set(raw.daily.claimed.filter(id=>DAILY_TASKS.some(t=>t.id===id)))]:[]}
 if(Array.isArray(raw.runs))out.runs=raw.runs.filter(r=>r&&typeof r.id==='string'&&r.id.length<=80&&Number.isInteger(r.hero)&&r.hero>=0&&r.hero<24&&Number.isFinite(r.time)&&r.time>=0&&r.time<=1e8&&['running','left','won','lost','expired','end'].includes(r.status)).slice(0,100).map(r=>({id:r.id,hero:r.hero,mode:['endless','practice','rush'].includes(r.mode)?r.mode:'endless',time:r.time,status:r.status,at:Number.isFinite(r.at)?r.at:0,cause:typeof r.cause==='string'?r.cause.slice(0,40):'',boss:Number.isInteger(r.boss)?r.boss:-1}))
 return out
}
let profile=fresh(),persistent=true,saveTimer=0,writesSuspended=false
try{profile=validateProfile(JSON.parse(localStorage.getItem(PROFILE_KEY)))}catch{persistent=false}
function persist(){if(saveTimer){clearTimeout(saveTimer);saveTimer=0}if(writesSuspended)return;try{localStorage.setItem(PROFILE_KEY,JSON.stringify(profile));persistent=true}catch{persistent=false}}
const scheduleSave=()=>{if(!saveTimer)saveTimer=setTimeout(persist,750)}
export const flushProfile=()=>persist()
export function suspendProfileWrites(value){writesSuspended=value;if(value&&saveTimer){clearTimeout(saveTimer);saveTimer=0}}
if(typeof addEventListener==='function')addEventListener('pagehide',persist)
function rollDay(){if(profile.daily.day!==dayKey())profile.daily={day:dayKey(),metrics:{},claimed:[]}}
export function profileSnapshot(){rollDay();return JSON.parse(JSON.stringify({...profile,persistent}))}
export function dailyTasks(){
 const index=Number(dayKey().replaceAll('-',''))%DAILY_TASKS.length
 return [0,1,2].map(n=>DAILY_TASKS[(index+n*2)%DAILY_TASKS.length])
}
export function recordVisit(){profile.visits++;persist()}
export function completeTutorial(){profile.tutorialDone=true;persist()}
export function trackMetric(key,amount=1){
 if(!['runes','bosses','perfect','meters','casts','finished'].includes(key)||!Number.isFinite(amount)||amount<=0)return
 rollDay();profile.totals[key]=(profile.totals[key]||0)+amount;profile.daily.metrics[key]=(profile.daily.metrics[key]||0)+amount;scheduleSave()
}
export function trackContract(key,value){
 if(!CONTRACTS.some(c=>c.metric===key)||!Number.isFinite(value)||value<0)return
 profile.contracts[key]=Math.max(profile.contracts[key]||0,value);scheduleSave()
}
export function trackRun(row){
 if(!row||typeof row.id!=='string'||!Number.isFinite(row.time)||row.time<0)return
 const old=profile.runs.find(r=>r.id===row.id)
 if(!old){profile.totals.starts=(profile.totals.starts||0)+1}
 profile.totals.seconds=(profile.totals.seconds||0)+Math.max(0,row.time-(old?.time||0))
 if(old?.status==='running'&&row.status!=='running'||!old&&row.status!=='running'){
  if(row.status!=='left')trackMetric('finished')
 }
 profile.runs=profile.runs.filter(r=>r.id!==row.id)
 profile.runs.unshift({...row,at:Date.now()});profile.runs.length=Math.min(100,profile.runs.length);persist()
}
export function abandonInterruptedRuns(){
 let changed=false
 for(const r of profile.runs)if(r.status==='running'){r.status='left';changed=true}
 if(changed)persist()
}
export function claimReward(id,daily=false){
 rollDay()
 const item=(daily?dailyTasks():CONTRACTS).find(t=>t.id===id)
 const claimed=daily?profile.daily.claimed:profile.claimed,stats=daily?profile.daily.metrics:profile.contracts
 if(!item||claimed.includes(id)||(stats[item.metric]||0)<item.target)return false
 claimed.push(id);if(daily)profile.laurels++
 persist();return true
}
export function equipReward(id){if(id!==''&&!profile.claimed.includes(id))return false;profile.equipped=id;persist();return true}
export function rewardInfo(){
 const item=CONTRACTS.find(c=>c.id===profile.equipped&&profile.claimed.includes(c.id))
 return item?{id:item.id,frame:item.reward,text:L(item.titleVI,item.titleEN)}:null
}
