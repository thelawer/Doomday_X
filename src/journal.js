import {L,language} from './locale.js'
import {kits} from './arsenal.js'
import {renderAchievementsTab,achievementSummary} from './achievements.js'
const $=id=>document.getElementById(id),num=v=>v.toLocaleString(language()==='vi'?'vi-VN':'en-US')
const key='cf.chronicle.1'
export function clock(v){
 const s=Math.floor(v+.00001),pad=x=>String(x).padStart(2,'0')
 return (s>=3600?pad(Math.floor(s/3600))+':':'')+pad(Math.floor(s/60)%60)+':'+pad(s%60)
}
const empty=()=>({log:[],total:0,count:0,high:0})
let db=empty(),local=true,current='',filter=0
try{const v=JSON.parse(localStorage.getItem(key));if(v&&Array.isArray(v.log))db=v}catch{local=false}
export function newEntry(){
 current=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
 return current
}
export function saveRun(row){
 if(!current||row.time<=0)return
 if(local)try{const v=JSON.parse(localStorage.getItem(key));if(v&&Array.isArray(v.log))db=v}catch{local=false}
 let idx=db.log.findIndex(r=>r.id===current),old=idx<0?null:db.log.splice(idx,1)[0]
 if(!old)db.count++
 db.total+=Math.max(0,row.time-(old?.time||0))
 if(row.boss===-1)db.high=Math.max(db.high,row.points)
 db.log.unshift({...row,id:current,at:Date.now()});db.log.length=Math.min(60,db.log.length)
 if(local)try{localStorage.setItem(key,JSON.stringify(db))}catch{local=false}
}
export function journal(best,onTitleChange){
 const board=$('book')
 board.replaceChildren()
 const cap=(tag,t,cls,parent=board)=>{
 let el=document.createElement(tag);el.className=cls;el.textContent=t;parent.append(el);return el
 }
 const header=cap('header','','bookHead')
 cap('div','C R O W N F A L L','bookTag',header)
 cap('h2',L('Sổ chiến tích','Run chronicle'),'',header)
 const stats=cap('div','','bookStats')
 const ach=achievementSummary()
 for(const [label,v] of [[L('Kỷ lục','Best score'),num(Math.max(db.high,best))],[L('Tổng thời gian','Play time'),clock(db.total)],[L('Thành tựu','Trophies'),`${ach.unlocked}/${ach.total}`]]){
 const cell=cap('div','','',stats)
 cap('b',v,'',cell);cap('span',label,'',cell)
 }
 const tabs=cap('nav','','bookTabs')
 ;[L('Gần đây','Recent'),L('Điểm cao','Top scores'),L('Đấu tập','Practice'),L('Thành tựu','Achievements')].forEach((t,i)=>{
 let b=cap('button',t,filter===i?'picked':'',tabs);b.onclick=()=>{filter=i;journal(best,onTitleChange)}
 })
 const list=cap('div','','bookList')
 if(filter===3){
 renderAchievementsTab(list,onTitleChange)
 cap('footer',L('Mở khóa thành tựu để nhận & trang bị Danh hiệu độc quyền','Unlock achievements to earn & equip exclusive Titles'),'bookFoot')
 return
 }
 let records=filter===0?db.log:filter===1?db.log.filter(r=>r.boss===-1).sort((a,b)=>b.points-a.points):db.log.filter(r=>r.boss>=0)
 if(!records.length)cap('p',L('Chưa có lượt chơi nào ở mục này.','No runs in this section yet.'),'emptyBook',list)
 records.forEach((r,i)=>{
 let card=cap('details','','record',list),top=cap('summary','','',card)
 cap('span',String(i+1).padStart(2,'0'),'rank',top)
 let who=cap('div','','who',top)
 cap('b',kits[r.hero].name,'',who)
 const status=({running:L('Tạm dừng','Paused'),left:L('Dở dang','Unfinished'),lost:L('Thất bại','Defeat'),won:L('Thắng','Victory'),expired:L('Hết giờ','Time up'),end:L('Vô hạn','Endless')})[r.status==='running'&&r.id!==current?'left':r.status]
 const dt=new Date(r.at),pad=n=>String(n).padStart(2,'0')
 let date=pad(dt.getDate())+'/'+pad(dt.getMonth()+1)+'  '+pad(dt.getHours())+':'+pad(dt.getMinutes())
 cap('small',date+' · '+status,'',who)
 cap('strong',num(r.points),'pts',top)
 cap('span',clock(r.time),'duration',top)
 const line=cap('div','','bookInfo',card)
 card.addEventListener('toggle',()=>{if(card.open&&card.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom)list.scrollTop+=card.getBoundingClientRect().bottom-list.getBoundingClientRect().bottom})
 cap('b',r.boss===-1?L('Vô hạn','Endless'):r.boss===-2?'Boss Rush · 5 Boss':L('Đấu tập','Practice')+' · '+kits[r.boss].name,'',line)
 cap('div',num(r.meters)+' m   ·   '+r.runes+L(' Rune',' runes')+'   ·   '+r.kills+L(' boss đã hạ',' defeated')+'   ·   '+r.combo+L(' liên tiếp',' best chain'),'',line)
 cap('div',L('Lần tung chiêu','Casts')+'    Q ×'+r.uses[0]+'    E ×'+r.uses[1]+'    F ×'+r.uses[2]+'    R ×'+r.uses[3],'',line)
 })
 cap('footer',local?L('Lưu 60 lượt gần nhất trên thiết bị · Chạm một dòng để xem thêm','Last 60 runs on this device · Tap a row for details'):L('Trình duyệt chỉ cho lưu trong phiên này.','Storage is limited to this session.'),'bookFoot')
}
