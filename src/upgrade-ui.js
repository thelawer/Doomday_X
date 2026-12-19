import {L} from './locale.js'
import {enemyStats,icon,typeColors} from './arsenal.js'
import {CONTRACTS,profileSnapshot,dailyTasks,claimReward,equipReward,dayKey} from './profile.js'
import {createBackup,inspectBackup,restoreBackup} from './backup.js'
import {LATVERIA_CSS,DOOM_SCENES} from './latveria-ui.js'
export function createUpgradeUI(api,settings){
 const style=document.createElement('style');style.textContent=LATVERIA_CSS;document.head.append(style)
 const launcher=document.createElement('button');launcher.id='commandButton';launcher.className='round'
 launcher.innerHTML=icon('doom')
 document.getElementById('tools').append(launcher)
 const dialog=document.createElement('dialog');dialog.id='commandHub';dialog.setAttribute('aria-labelledby','commandTitle')
 dialog.innerHTML='<div class="hubShell"><aside class="hubSanctum"><div class="hubIdentity"><span class="hubCrest" aria-hidden="true"></span><div><h2 id="commandTitle"></h2><p>DOCTOR DOOM · NEXUS</p></div></div><div class="hubImageSpace"></div><div class="hubArtCaption"><span></span><button type="button" id="viewDoomArt"></button></div><nav class="hubTabs" role="tablist" aria-label="Latveria"></nav><div class="hubArtChoices"></div></aside><section class="hubWorkspace"><header class="hubHeader"><div><h3 class="hubSectionTitle"></h3><p class="hubSectionNote"></p></div><button id="hubClose" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg><span></span></button></header><div class="hubBody" role="tabpanel" id="hubContent"></div><p class="hubStatus" role="status" aria-live="polite"></p></section></div>'
 document.body.append(dialog)
 const crest=document.getElementById('sigil').cloneNode(true);crest.removeAttribute('id');dialog.querySelector('.hubCrest').append(crest)
 const sceneImage=document.createElement('img');sceneImage.className='hubScene';sceneImage.alt='';sceneImage.decoding='async';dialog.querySelector('.hubSanctum').prepend(sceneImage)
 const viewer=document.createElement('section');viewer.className='hubArtViewer';viewer.hidden=true;viewer.setAttribute('aria-labelledby','artTitle')
 viewer.innerHTML='<div><h3 id="artTitle"></h3><button type="button" id="closeDoomArt"></button></div>'
 const viewerImage=document.createElement('img');viewerImage.decoding='async';viewer.append(viewerImage);dialog.append(viewer)
 const body=dialog.querySelector('.hubBody'),status=dialog.querySelector('.hubStatus'),tabs=dialog.querySelector('.hubTabs')
 const coach=document.createElement('section');coach.id='trainingCoach';coach.hidden=true;coach.setAttribute('aria-live','polite');document.body.append(coach)
 const danger=document.createElement('div');danger.id='dangerGuide';danger.hidden=true;danger.setAttribute('aria-label','Lane warning')
 for(let i=0;i<3;i++){const node=document.createElement('div');node.className='dangerLane';node.innerHTML='<b></b><span></span>';danger.append(node)}
 document.body.append(danger)
 let tab='settings',pendingBackup='',returnFocus=null,lastDanger='',sceneIndex=0,pinnedScene=false
 const add=(tag,text,parent=body,cls='')=>{const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node}
 const button=(text,fn,parent=body)=>{const node=add('button',text,parent);node.type='button';node.onclick=fn;return node}
 function notice(text){status.textContent=text}
 function close(){dialog.close();returnFocus?.focus()}
 function displayScene(){
  const scene=DOOM_SCENES[sceneIndex]
  sceneImage.src=scene.src;sceneImage.style.objectPosition=scene.position
  dialog.querySelector('.hubArtCaption>span').textContent=L(scene.vi,scene.en)
  const choices=dialog.querySelector('.hubArtChoices');choices.replaceChildren()
  for(const [index,art] of DOOM_SCENES.entries()){
   const choice=button('',()=>{sceneIndex=index;pinnedScene=true;displayScene()},choices)
   choice.setAttribute('aria-label',L(art.vi,art.en));choice.setAttribute('aria-pressed',String(index===sceneIndex))
   const image=document.createElement('img');image.src=art.src;image.alt='';image.decoding='async';choice.append(image)
  }
 }
 function showArtwork(){
  const scene=DOOM_SCENES[sceneIndex];viewerImage.src=scene.src;viewerImage.alt=L(scene.vi,scene.en)
  dialog.querySelector('#artTitle').textContent=L(scene.vi,scene.en);dialog.querySelector('#closeDoomArt').textContent=L('Quay lại','Back')
  viewer.hidden=false;dialog.querySelector('.hubShell').inert=true;dialog.querySelector('#closeDoomArt').focus()
 }
 function closeArtwork(){viewer.hidden=true;dialog.querySelector('.hubShell').inert=false;dialog.querySelector('#viewDoomArt').focus()}
 dialog.querySelector('#viewDoomArt').onclick=showArtwork;dialog.querySelector('#closeDoomArt').onclick=closeArtwork
 dialog.addEventListener('cancel',event=>{if(!viewer.hidden){event.preventDefault();closeArtwork()}})
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'&&!viewer.hidden){event.preventDefault();event.stopPropagation();closeArtwork()}})
 function render(){
  body.replaceChildren();tabs.replaceChildren();notice('')
  document.getElementById('commandTitle').textContent=L('Điện Latveria','Sanctum of Doom')
  document.querySelector('#hubClose span').textContent=L('Đóng','Close')
  document.getElementById('viewDoomArt').textContent=L('Xem ảnh','View artwork')
  dialog.querySelector('.hubSectionNote').textContent=L('Ấn lệnh của Latveria','By decree of Latveria')
  launcher.title=launcher.ariaLabel=L('Thiết lập, nhiệm vụ và dữ liệu','Settings, challenges and data')
  if(!pinnedScene)sceneIndex={settings:0,learn:1,build:0,missions:2,data:3}[tab]
  displayScene()
  for(const [id,vi,en,mark] of [['settings','Thiết lập','Settings','guard'],['learn','Học chơi','Training','portal'],['build','Thánh vật','Build','star'],['missions','Nhiệm vụ','Challenges','doom'],['data','Dữ liệu','Data','mirror']]){
   const node=button('',()=>{tab=id;pinnedScene=false;render()},tabs)
   node.innerHTML=icon(mark);const label=document.createElement('span');label.textContent=L(vi,en);node.append(label)
   if(tab===id)dialog.querySelector('.hubSectionTitle').textContent=L(vi,en)
   node.id='hubTab-'+id;node.setAttribute('role','tab');node.setAttribute('aria-selected',String(tab===id));node.setAttribute('aria-controls','hubContent');node.tabIndex=tab===id?0:-1
   node.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const list=[...tabs.children],index=list.indexOf(node),next=e.key==='Home'?0:e.key==='End'?list.length-1:(index+(e.key==='ArrowRight'?1:list.length-1))%list.length;list[next].click();tabs.children[next].focus()}
  }
  body.setAttribute('aria-labelledby','hubTab-'+tab)
  if(tab==='settings')renderSettings()
  if(tab==='learn')renderTraining()
  if(tab==='build')renderBuild()
  if(tab==='missions')renderMissions()
  if(tab==='data')renderData()
 }
 function field(key,label,type,options){
  const row=add('div','',body,'hubRow'),name=add('label',label,row),control=document.createElement(type==='select'?'select':'input');name.htmlFor='setting-'+key;control.id=name.htmlFor
  if(type==='select')for(const [value,text] of options){const opt=document.createElement('option');opt.value=value;opt.textContent=text;control.append(opt)}
  else control.type=type
  if(type==='range'){[control.min,control.max,control.step]=options;control.value=settings[key]}
  else if(type==='checkbox')control.checked=settings[key]
  else control.value=settings[key]
  const group=add('div','',row);group.append(control)
  const value=type==='range'?add('output',Math.round(settings[key]*100)+'%',group):null
  if(value)value.htmlFor=control.id
  control.oninput=()=>{settings[key]=type==='checkbox'?control.checked:type==='range'?Number(control.value):control.value;if(value)value.textContent=Math.round(settings[key]*100)+'%';const saved=api.settingsChanged();notice(saved?L('Đã lưu trên thiết bị.','Saved on this device.'):L('Đã áp dụng. Trình duyệt không cho lưu lâu dài.','Applied. Persistent storage is unavailable.'))}
 }
 function renderSettings(){
  add('h3',L('Hình ảnh & điều khiển','Graphics & controls'))
  field('quality',L('Chất lượng đồ họa','Graphics quality'),'select',[['auto',L('Tự động','Automatic')],['low',L('Thấp','Low')],['medium',L('Vừa','Medium')],['high',L('Cao','High')]])
  field('readable',L('Chiến đấu dễ đọc · giảm chói, hiện làn nguy hiểm','Readable combat · reduce glare, show danger lanes'),'checkbox')
  field('ambience',L('Ấn chú & khí tức Doom ngoài trận','Doom sigils & atmosphere outside combat'),'checkbox')
  field('reduced',L('Giảm chuyển động','Reduced motion'),'checkbox')
  field('hints',L('Gợi ý trong trận · khiên E, cơ động F và đỡ hoàn hảo','Combat hints · E defense, F mobility and perfect guards'),'checkbox')
  field('shake',L('Chuyển động camera','Camera motion'),'range',[0,1,.05])
  field('swipe',L('Độ nhạy vuốt','Swipe sensitivity'),'range',[.6,1.6,.05])
  field('controls',L('Kích thước nút cảm ứng','Touch control size'),'range',[.85,1.25,.05])
  add('h3',L('Âm thanh','Audio'))
  field('music',L('Nhạc nền','Music'),'range',[0,1,.05]);field('effects',L('Hiệu ứng & bước chân','Effects & footsteps'),'range',[0,1,.05])
  add('p',L('Chế độ dễ đọc giữ nguyên vòng triệu hồi và hiệu ứng đặc trưng của tướng.','Readable mode preserves summoning circles and signature hero effects.'),body,'hubHint')
 }
 const families=[
  ['Nhảy qua','Jump over',[['fiend','Quỷ'],['mimic','Quái giả'],['crawler','Quái bò'],['scorpion','Bọ cạp độc']]],
  ['Đổi làn hoặc bay','Sidestep or fly',[['brute','Quái nặng'],['sentinel','Vệ binh']]],
  ['Đổi làn kể cả khi bay','Sidestep even in flight',[['drone','Drone'],['wisp','Linh hồn'],['wyvern','Rồng'],['oracle','Pháp sư']]]
 ]
 function bestiary(){
  const book=add('details','')
  add('summary',L('Sổ tay quái vật · 10 loài','Bestiary · 10 species'),book).style.cursor='pointer'
  add('p',L('Mũi tên hướng lên báo có thể nhảy qua. Quái nặng, vệ binh và rồng chống kéo. Chỉ số dưới đây là máu, sát thương cơ bản và hệ kháng.','An upward chevron marks jumpable enemies. Brutes, sentinels and wyverns resist pulls. Stats show health, base damage and resistance.'),book)
  for(const [vi,en,list] of families){
   add('h4',L(vi,en),book)
   for(const [id,name] of list){
    const [hp,damage,element]=enemyStats[id]
    const row=add('div','',book,'hubRow')
    add('strong',L(name,id[0].toUpperCase()+id.slice(1)),row)
    const label=L(['Vật lý','Phép','Năng lượng','Vũ trụ'][element],['Physical','Magic','Energy','Cosmic'][element])
    add('span',hp+' HP · '+damage+' DMG · '+label,row).style.color=typeColors[element]
   }
  }
 }
 function renderTraining(){
  const done=profileSnapshot().tutorialDone
  add('h3',L(done?'Ôn lại thao tác':'Làm quen chiến trường',done?'Practice the basics':'Learn the battlefield'))
  add('p',L('Hướng dẫn trực tiếp: đổi làn, nhảy, dựng khiên, né làn boss, phối hợp kỹ năng và triệu hồi Doombot. Không mất máu và không tính kỷ lục.','Hands-on training: move, jump, guard, dodge a boss lane, combine skills and summon Doombots. No HP loss and no records.'))
  button(L(done?'Chơi lại hướng dẫn':'Bắt đầu hướng dẫn',done?'Replay training':'Start training'),()=>{close();api.startTraining()})
  add('p',L('Bạn có thể bỏ qua bất cứ lúc nào. Dùng A/D hoặc vuốt để đổi làn; Space hoặc vuốt lên để nhảy; Q/E/F/R hoặc chạm nút để tung chiêu.','Skip at any time. Move with A/D or swipes; jump with Space or an upward swipe; use Q/E/F/R or the on-screen buttons.'))
  add('p',L('Nối Q, E, F theo thứ tự bất kỳ rồi dùng R. Viền vàng gợi ý chiêu tiếp theo. Cộng hưởng trúng đích giảm 0,6 giây hồi Q/E/F. Viền xanh cho phép bấm sớm 0,18 giây.','Chain Q, E and F in any order, then R. Gold hints show the next move. Landing Overdrive cuts Q/E/F cooldowns by 0.6s. Blue lets you queue 0.18s early.'))
  bestiary()
 }
 function renderBuild(){
  const build=api.build()
  add('h3',L('Sức mạnh trong ván hiện tại','Current run build'))
  if(!build){add('p',L('Bắt đầu một ván để xem thánh vật và tổng hiệu lực.','Start a run to inspect relics and their combined effects.'));return}
  for(const [label,value] of build.summary){const row=add('div','',body,'hubRow');add('span',label,row);add('strong',value,row)}
  if(!build.items.length)add('p',L('Chưa có thánh vật. Hạ boss để chọn một trong ba phần thưởng.','No relics yet. Defeat a boss to choose one of three rewards.'))
  for(const item of build.items){const row=add('div','',body,'hubBuild');add('strong',item.name,row);add('span',item.description,row)}
 }
 function renderMissions(){
  const state=profileSnapshot()
  add('h3',L('Thử thách hôm nay · ','Today’s challenges · ')+dayKey())
  add('p',L('Tiến độ tính trên thiết bị này. Mỗi nhiệm vụ ngày nhận 1 Nguyệt quế; nhiệm vụ dài hạn mở khung tên và danh hiệu.','Progress is device-local. Daily tasks award one Laurel; permanent contracts unlock nameplates and titles.'))
  for(const item of dailyTasks())mission(item,state.daily.metrics,state.daily.claimed,true)
  add('p',L('Nguyệt quế đã nhận: ','Laurels earned: ')+state.laurels)
  add('h3',L('Chinh phục & ngoại hình','Contracts & cosmetics'))
  for(const item of CONTRACTS)mission(item,state.contracts,state.claimed,false)
  button(L('Dùng khung tên mặc định','Use default nameplate'),()=>{equipReward('');api.rewardChanged();render()})
 }
 function mission(item,metrics,claimed,daily){
  const row=add('section','',body,'hubMission'),value=Math.min(item.target,Math.floor(metrics[item.metric]||0)),taken=claimed.includes(item.id)
  const seal=add('span','',row,'hubMissionSeal');seal.setAttribute('aria-hidden','true');seal.innerHTML=icon(daily?'portal':item.id==='doom'?'doom':item.id==='rush'?'blade':'guard')
  add('strong',L(item.vi,item.en),row)
  if(!daily)add('p',L(item.descVI,item.descEN),row)
  const progress=document.createElement('progress');progress.max=item.target;progress.value=value;progress.setAttribute('aria-label',L(item.vi,item.en));row.append(progress)
  add('span',value+' / '+item.target,row)
  if(!daily)add('p',L('Phần thưởng: khung tên & danh hiệu ','Reward: nameplate & title ')+L(item.titleVI,item.titleEN),row)
  const claim=button(taken?L('Đã nhận','Claimed'):L('Nhận thưởng','Claim reward'),()=>{claimReward(item.id,daily);api.rewardChanged();render()},row);claim.disabled=taken||value<item.target
  if(taken&&!daily){const active=profileSnapshot().equipped===item.id;const equip=button(active?L('Đang trang bị','Equipped'):L('Trang bị','Equip'),()=>{equipReward(item.id);api.rewardChanged();render()},row);equip.disabled=active}
 }
 function renderData(){
  const state=profileSnapshot(),total=state.totals,runs=state.runs,ended=runs.filter(r=>r.status!=='running'),lost=ended.filter(r=>r.status==='lost'),left=ended.filter(r=>r.status==='left')
  add('h3',L('Thống kê trên thiết bị','Device statistics'))
  add('p',L('Chỉ tính từ khi bật hệ thống này; đây không phải thống kê toàn bộ khách truy cập website.','Measured since this system was enabled; these are not website-wide visitor statistics.'),body,'hubHint')
  for(const [label,value] of [[L('Lượt mở game','Game opens'),state.visits],[L('Lượt bắt đầu chơi','Runs started'),total.starts||0],[L('Thời gian chơi thực','Active play time'),Math.floor((total.seconds||0)/60)+L(' phút',' min')],[L('Thắng / Thua / Bỏ dở trong 100 lượt gần đây','Wins / losses / abandoned in last 100 runs'),ended.filter(r=>r.status==='won').length+' / '+lost.length+' / '+left.length]]){const row=add('div','',body,'hubRow');add('span',label,row);add('strong',String(value),row)}
  const causes={}
  for(const run of lost){const key=run.cause||'unknown';causes[key]=(causes[key]||0)+1}
  add('h3',L('Nguyên nhân kết thúc','Where runs end'))
  if(!lost.length)add('p',L('Chưa có dữ liệu thất bại.','No defeat data yet.'))
  for(const [cause,count] of Object.entries(causes).sort((a,b)=>b[1]-a[1])){const row=add('div','',body,'hubRow');add('span',enemyStats[cause]?L(({strike:'Đòn boss',wall:'Tường',gate:'Cổng',scorpion:'Bọ cạp độc',oracle:'Pháp sư',sentinel:'Vệ binh',fiend:'Quỷ',mimic:'Quái giả',crawler:'Quái bò',wyvern:'Rồng',drone:'Drone',brute:'Quái nặng',wisp:'Linh hồn'})[cause]||cause,cause):L('Khác / chưa xác định','Other / unknown'),row);add('strong',String(count),row)}
  if(left.length)add('p',L('Thời điểm bỏ dở trung bình: ','Average abandonment time: ')+Math.round(left.reduce((n,r)=>n+r.time,0)/left.length)+L(' giây',' seconds'))
  add('h3',L('Sao lưu & chuyển thiết bị','Back up & move devices'))
  add('p',L('Tệp JSON gồm chiến tích, thành tựu, nhiệm vụ và thiết lập. Tải tệp ở thiết bị cũ rồi khôi phục trên thiết bị mới.','The JSON file contains records, achievements, challenges and settings. Download it on the old device and restore it on the new one.'))
  const actions=add('div','',body,'hubActions')
  button(L('Tải bản sao lưu','Download backup'),()=>{
   try{const content=createBackup(),url=URL.createObjectURL(new Blob([content],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Crownfall-save-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice(L('Đã tạo bản sao lưu.','Backup created.'))}catch{notice(L('Không đọc được dữ liệu lưu. Hãy kiểm tra quyền lưu trữ của trình duyệt.','Cannot read saved data. Check browser storage permissions.'))}
  },actions)
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.hidden=true;input.id='backupFile';body.append(input)
  const restore=button(L('Chọn tệp khôi phục','Choose backup file'),()=>input.click(),actions);restore.disabled=api.inRun()
  if(api.inRun())add('p',L('Về menu trước khi khôi phục để tránh mất ván đang chơi.','Return to the main menu before restoring a backup.'),body,'hubHint')
  input.onchange=async()=>{
   const file=input.files?.[0];if(!file)return
   try{if(file.size>1000000)throw Error('size');pendingBackup=await file.text();const preview=inspectBackup(pendingBackup);notice(L('Bản sao lưu hợp lệ: ','Valid backup: ')+preview.runs+L(' lượt lưu, kỷ lục ',' saved runs, best ')+preview.high+L('. Xác nhận sẽ thay dữ liệu hiện tại và tải lại game.','. Confirming replaces current saves and reloads the game.'));confirm.hidden=false}
   catch{pendingBackup='';confirm.hidden=true;notice(L('Tệp không hợp lệ, không tương thích hoặc quá lớn (tối đa 1 MB). Dữ liệu hiện tại chưa thay đổi.','Invalid, incompatible or oversized file (maximum 1 MB). Current saves are unchanged.'))}
  }
  const confirm=button(L('Xác nhận khôi phục','Confirm restore'),()=>{
   if(!pendingBackup||api.inRun())return
   try{restoreBackup(pendingBackup);location.reload()}catch{notice(L('Không thể lưu bản khôi phục. Hãy kiểm tra dung lượng và quyền lưu trữ.','Cannot save the restored data. Check storage capacity and permissions.'))}
  });confirm.id='confirmRestore';confirm.hidden=true
  add('p',state.persistent?L('Dữ liệu đang được lưu trên trình duyệt này.','Data is stored in this browser.'):L('Dữ liệu chỉ còn trong phiên này. Cho phép trình duyệt lưu trữ để có thể sao lưu và khôi phục.','Data lasts for this session only. Allow browser storage to enable backup and restore.'),body,'hubHint')
 }
 launcher.onclick=()=>open()
 dialog.querySelector('#hubClose').onclick=close
 dialog.addEventListener('close',()=>{pendingBackup='';viewer.hidden=true;dialog.querySelector('.hubShell').inert=false;api.closed?.();returnFocus?.focus()})
 function open(section='settings'){api.beforeOpen();returnFocus=document.activeElement;tab=section;pinnedScene=false;pendingBackup='';render();dialog.showModal();api.opened?.(dialog);dialog.querySelector('#hubClose').focus()}
 function training(title,text,done=false){
  coach.replaceChildren();coach.hidden=false;add('strong',title,coach);add('p',text,coach)
  button(done?L('Hoàn tất','Finish'):L('Bỏ qua hướng dẫn','Skip training'),()=>api.endTraining(done),coach)
  coach.append(danger)
 }
 function showDanger(row,seconds){
  if(!settings.readable||!row||seconds>2.5){danger.hidden=true;lastDanger='';return}
  if(danger.parentElement!==coach){
   const bar=document.getElementById('boss')
   if(row.bossKind>=22){
    if(danger.parentElement!==bar)bar.insertBefore(danger,bar.lastElementChild)
   }else if(danger.parentElement===bar)document.body.append(danger)
  }
  const key=row.id+':'+row.bad.join(',')+':'+row.type.join(',')+':'+Math.ceil(seconds*10)+':'+document.documentElement.lang
  if(key===lastDanger&&!danger.hidden)return
  lastDanger=key;danger.hidden=false
  ;[-1,0,1].forEach((lane,i)=>{const node=danger.children[i],at=row.bad.indexOf(lane),state=at<0?'safe':row.type[at]==='strike'?'danger':'blocked';node.dataset.state=state;node.querySelector('b').textContent=L(['Trái','Giữa','Phải'][i],['Left','Center','Right'][i]);node.querySelector('span').textContent=state==='safe'?L('An toàn','Safe'):state==='blocked'?L('Vật cản','Obstacle'):L('Đòn boss ','Boss strike ')+Math.max(0,seconds).toFixed(1)+'s'})
 }
 return {open,isOpen:()=>dialog.open,translate:()=>{launcher.title=launcher.ariaLabel=L('Thiết lập, nhiệm vụ và dữ liệu','Settings, challenges and data');if(dialog.open)render()},training,hideTraining(){coach.hidden=true;document.body.append(danger)},showDanger}
}
