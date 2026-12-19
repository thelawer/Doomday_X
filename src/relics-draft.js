import {L} from './locale.js'
import {icon} from './arsenal.js'

export const BLESSINGS=[
 {id:'chrono',tier:'rare',fx:'portal',vi:'Lõi Thời Gian',en:'Chrono Core',
  dVI:'Giảm 16% thời gian hồi mọi kỹ năng (Q/E/F/R).',dEN:'Reduce all skill cooldowns by 16%.',
  apply:s=>{s.cdMult*=.84}},
 {id:'prism',tier:'common',fx:'ray',vi:'Mũi Giáo Pha Lê',en:'Prism Edge',
  dVI:'+22% sát thương kỹ năng & +20% sát thương lên Boss.',dEN:'+22% skill damage and +20% Boss bonus damage.',
  apply:s=>{s.dmgMult+=.22;s.bossDmgMult+=.20}},
 {id:'aegis',tier:'common',fx:'guard',vi:'Khiên Ánh Sao',en:'Aegis Lattice',
  dVI:'+20% sức chống chịu khiên & tặng 14 khiên mỗi 4 Rune.',dEN:'+20% barrier strength and +14 shield every 4 Runes.',
  apply:s=>{s.shieldMult+=.20;s.runeShield+=14}},
 {id:'magnet',tier:'rare',fx:'levitate',vi:'Nam Châm Cổ Ngữ',en:'Rune Magnet',
  dVI:'Tự hút Rune, Viên máu & Tinh cầu Vàng từ làn kế bên.',dEN:'Auto-collect Runes, Medkits & Gold Orbs from adjacent lanes.',
  apply:s=>{s.magnet=1}},
 {id:'shadowstep',tier:'rare',fx:'trick',vi:'Bước Chân Bóng Ma',en:'Shadow Step',
  dVI:'Mở rộng cửa sổ Né Sát Nút (+0.12s); hồi 5 HP & giảm 1.5s hồi chiêu.',dEN:'Wider Perfect Dodge window (+0.12s); restore 5 HP & shave 1.5s CD.',
  apply:s=>{s.perfectWindow+=.12;s.perfectHeal+=5;s.perfectCd+=1.5}},
 {id:'heart',tier:'common',fx:'heal',vi:'Trái Tim Bất Diệt',en:'Titan Heart',
  dVI:'+32 Máu tối đa và hồi ngay 32 HP.',dEN:'+32 Max HP and heal 32 HP immediately.',
  apply:(s,api)=>{api.addMaxHp(32)}},
 {id:'spark',tier:'common',fx:'bolt',vi:'Lửa Cộng Hưởng',en:'Resonance Spark',
  dVI:'Sau khi tung Q, chiêu tấn công hoặc khiên kế tiếp tăng +35% hiệu lực.',dEN:'Casting Q empowers your next attack or shield by +35%.',
  apply:s=>{s.resonance=1}},
 {id:'pierce',tier:'rare',fx:'snikt',vi:'Sức Mạnh Khắc Hệ',en:'Elemental Pierce',
  dVI:'Xuyên giáp kháng hệ của Boss và cộng thêm +24% sát thương khắc hệ.',dEN:'Ignore Boss elemental resistance and deal +24% elemental bonus.',
  apply:s=>{s.pierce=1}},
 {id:'cadence',tier:'mythic',fx:'star',vi:'Xung Nhịp Vũ Trụ',en:'Cosmic Cadence',
  dVI:'Nâng giới hạn nhân chuỗi Rune lên ×7 và +40% điểm hạ mục tiêu.',dEN:'Raise max Rune combo multiplier to x7 and +40% kill bounty.',
  apply:s=>{s.chainCap=7;s.bountyMult+=.40}},
 {id:'phoenix',tier:'mythic',fx:'blaze',vi:'Hào Quang Tái Sinh',en:'Phoenix Ember',
  dVI:'Một lần mỗi ván hồi sinh ở 40% HP khi nhận đòn chí mạng.',dEN:'Once per run, cheat lethal damage and revive at 40% HP.',
  apply:s=>{s.revives+=1}},
 {id:'gale',tier:'common',fx:'wings',vi:'Đôi Cánh Bão Tố',en:'Gale Pinions',
  dVI:'+25% thời gian bay/lướt và phóng sóng chấn động khi tiếp đất.',dEN:'+25% flight/dash duration and emit shockwaves on landing.',
  apply:s=>{s.airMult+=.25;s.landShock=1}},
 {id:'shatter',tier:'rare',fx:'quake',vi:'Ấn Ký Phá Hủy',en:'Shatter Seal',
  dVI:'Q và R có thể phá hủy hố sâu do đòn boss tạo ra.',dEN:'Q and R can destroy craters created by boss attacks.',
  apply:s=>{s.allCrush=true}},
 {id:'legion',tier:'rare',fx:'bots',hero:10,vi:'Giao Ước Quân Đoàn',en:'Legion Pact',
  dVI:'+25% sát thương bổ sung từ Doombot khi Doom dùng kỹ năng.',dEN:'+25% bonus damage contributed by Doombots when Doom casts.',apply:s=>{s.botPower+=.25}},
 {id:'counter',tier:'rare',fx:'guard',vi:'Tâm Khiên Bất Khuất',en:'Sentinel Heart',
  dVI:'Mỗi lần đỡ đòn hoàn hảo hồi thêm 8 HP.',dEN:'Each perfect guard restores an additional 8 HP.',apply:s=>{s.guardHeal+=8}},
 {id:'skystrike',tier:'rare',fx:'flight',vi:'Mũi Nhọn Trên Không',en:'Skystrike',
  dVI:'+18% sát thương kỹ năng khi đang bay.',dEN:'+18% skill damage while flying.',apply:s=>{s.airPower+=.18}},
 {id:'elemental',tier:'rare',fx:'stones',vi:'Dấu Ấn Khắc Hệ',en:'Elemental Mark',
  dVI:'+18% sát thương lên boss nếu kỹ năng không trùng hệ kháng của boss.',dEN:'+18% boss damage when the skill does not match the boss resistance.',apply:s=>{s.elementalPower+=.18}},
 {id:'renew',tier:'common',fx:'heal',repeatable:true,vi:'Nguồn Sinh Khí',en:'Renewal',
  dVI:'Hồi ngay 30 HP. Có thể nhận lại sau khi đã thu thập mọi thánh vật.',dEN:'Restore 30 HP now. Remains available after other relics are exhausted.',apply:(s,api)=>api.heal(30)}
]

export function createRelicState(){
 return {
  owned:[],cdMult:1,dmgMult:1,bossDmgMult:1,shieldMult:1,runeShield:0,
  magnet:0,perfectWindow:0,perfectHeal:0,perfectCd:0,resonance:0,resReady:false,
  pierce:0,chainCap:5,bountyMult:1,revives:0,airMult:1,landShock:0,allCrush:false,
  botPower:0,guardHeal:0,airPower:0,elementalPower:0,synergies:[]
 }
}

export const BUILD_PATHS=[
 {id:'summon',hero:10,vi:'Quân đoàn',en:'Legion',ids:['legion','chrono','spark'],bonusVI:'+15% sát thương bổ sung Doombot',bonusEN:'+15% Doombot bonus damage',apply:s=>{s.botPower+=.15}},
 {id:'counter',vi:'Phản kích',en:'Counter',ids:['counter','aegis','shadowstep'],bonusVI:'+10% sức khiên',bonusEN:'+10% barrier strength',apply:s=>{s.shieldMult+=.1}},
 {id:'flight',vi:'Không chiến',en:'Aerial',ids:['gale','skystrike','magnet'],bonusVI:'+10% thời gian bay/lướt',bonusEN:'+10% flight/dash duration',apply:s=>{s.airMult+=.1}},
 {id:'elemental',vi:'Khắc hệ',en:'Elemental',ids:['prism','pierce','elemental'],bonusVI:'+10% sát thương boss',bonusEN:'+10% boss damage',apply:s=>{s.bossDmgMult+=.1}}
]
export function applyBlessing(relics,blessing,api,hero){
 relics.owned.push(blessing.id);blessing.apply(relics,api)
 for(const path of BUILD_PATHS){
  if(path.hero!==undefined&&path.hero!==hero||relics.synergies.includes(path.id))continue
  if(path.ids.filter(id=>relics.owned.includes(id)).length>=2){relics.synergies.push(path.id);path.apply(relics)}
 }
}
export function rollBlessings(relics,count=3,hero=10,random=Math.random){
 const counts={}
 for(const id of relics.owned)counts[id]=(counts[id]||0)+1
 const SINGLETON=new Set(['magnet','pierce','shatter','spark','cadence','gale'])
 const pool=BLESSINGS.filter(b=>(b.hero===undefined||b.hero===hero)&&(b.repeatable|| (SINGLETON.has(b.id)?!counts[b.id]:(counts[b.id]||0)<2)))
 const picked=[],temp=[...pool]
 while(picked.length<count&&temp.length){
  const weight=b=>1+BUILD_PATHS.filter(p=>(p.hero===undefined||p.hero===hero)&&p.ids.includes(b.id)&&p.ids.some(id=>relics.owned.includes(id))).length*1.5
  const total=temp.reduce((n,b)=>n+weight(b),0)
  let roll=Math.max(0,Math.min(.999999,random()))*total,idx=0
  while(idx<temp.length-1&&(roll-=weight(temp[idx]))>=0)idx++
  picked.push(temp.splice(idx,1)[0])
 }
 return picked
}
export function describeBuild(relics,hero){
 const pct=n=>Math.round(n*100)+'%',counts={}
 for(const id of relics.owned)counts[id]=(counts[id]||0)+1
 const summary=[
  [L('Sát thương kỹ năng','Skill damage'),'+'+pct(relics.dmgMult-1)],
  [L('Sát thương boss','Boss damage'),'+'+pct(relics.bossDmgMult-1)],
  [L('Giảm hồi chiêu','Cooldown reduction'),pct(1-relics.cdMult)],
  [L('Sức khiên','Barrier strength'),'+'+pct(relics.shieldMult-1)],
  [L('Thời gian bay/lướt','Flight/dash duration'),'+'+pct(relics.airMult-1)],
  [L('Sát thương khi bay','Airborne damage'),'+'+pct(relics.airPower)],
  [L('Sát thương khắc hệ','Elemental boss bonus'),'+'+pct(relics.elementalPower)],
  [L('Hồi máu đỡ hoàn hảo','Perfect guard healing'),'+'+relics.guardHeal+' HP']
 ]
 if(hero===10)summary.push([L('Sát thương Doombot bổ sung','Doombot damage contribution'),'+'+pct(relics.botPower)])
 for(const path of BUILD_PATHS.filter(p=>p.hero===undefined||p.hero===hero))summary.push([L(path.vi,path.en)+' · '+Math.min(2,path.ids.filter(id=>counts[id]).length)+'/2',relics.synergies.includes(path.id)?L(path.bonusVI,path.bonusEN):L('Chọn 2 thánh vật khác nhau cùng hướng','Choose 2 different relics in this path')])
 return {summary,items:Object.entries(counts).map(([id,qty])=>{const b=BLESSINGS.find(v=>v.id===id);return {name:L(b.vi,b.en)+(qty>1?' ×'+qty:''),description:L(b.dVI,b.dEN)}})}
}

export function renderDraftCards(gridEl,choices,onSelect,hero=10){
 gridEl.replaceChildren()
 choices.forEach((b,idx)=>{
  const card=document.createElement('button')
  card.type='button'
  card.className=`draftCard tier-${b.tier}`
  card.innerHTML=`<span class="draftKey">[${idx+1}]</span><i class="draftIcon">${icon(b.fx)}</i><span class="draftTier">${b.tier.toUpperCase()}</span><strong class="draftName"></strong><span class="draftDesc"></span>`
  card.querySelector('.draftName').textContent=L(b.vi,b.en)
  card.querySelector('.draftDesc').textContent=L(b.dVI,b.dEN)
  const paths=BUILD_PATHS.filter(p=>p.ids.includes(b.id)&&(p.hero===undefined||p.hero===hero))
  if(paths.length){const tag=document.createElement('span');tag.className='draftPath';tag.textContent=paths.map(p=>L(p.vi,p.en)).join(' · ');card.append(tag)}
  card.onclick=()=>onSelect(b)
  gridEl.append(card)
 })
}

export function renderRelicPills(containerEl,relics){
 containerEl.replaceChildren()
 const counts={}
 for(const id of relics.owned)counts[id]=(counts[id]||0)+1
 for(const [id,qty] of Object.entries(counts)){
  const b=BLESSINGS.find(x=>x.id===id)
  if(!b)continue
  const pill=document.createElement('span')
  pill.className=`relicPill tier-${b.tier}`
  pill.title=L(b.vi+' — '+b.dVI,b.en+' — '+b.dEN)
  pill.innerHTML=icon(b.fx)+(qty>1?`<em>×${qty}</em>`:'')
  containerEl.append(pill)
 }
}
