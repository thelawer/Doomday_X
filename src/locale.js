import {gambitTrait} from './heroes/gambit.js'
import {night} from './midnight.js'
import {profileFor,kits,worlds,traits,classes} from './arsenal.js'
import {data} from './legends.js'
let en=false
try {en=localStorage.cfLanguage==='en'}catch{}
export const L=(vi,eng)=>en?eng:vi
export const language=()=>L('vi','en')
export function flip(){en=!en;try{localStorage.cfLanguage=language()}catch{}}
export const zone=i=>L(['Thành Ngọc Bích','Vương Miện Băng','Lò Lửa Mặt Trời','Khe Nứt Tinh Tú','Rừng Ngập','Đô Thị Neon','Đèo Hồng Diệp','Vườn Biển Sâu','Đài Thiên Văn Sa Mạc','Xưởng Tàu Mặt Trăng'][i],worlds[i][0])
export const category=i=>L(classes[i],['Physical','Arcane','Energy','Cosmic'][i])
const roles=['Vanguard','Assassin','Artillery','Brawler','Thunder god','Sorcerer','Cosmic titan','Sun herald','Arcanist','Juggernaut','Tech sorcerer']
const passive=[
 ['Counter','Perfect blocks bank a counter for R.'],
 ['Kinetic charge','Store up to 34 kinetic energy. Only R spends it.'],
 ['Arc reactor','Q and F charge three cells shared by E and R.'],
 ['Rage','Taking hits or smashing obstacles with Q or F builds up to three Rage.'],
 ['Stormcaller','Throw and recall the hammer for up to three storm charges.'],
 ['Mystic Mastery','Q/E/F build three seals. Hold R for 0.45s to open the Darkhold; tap R for Winds of Watoomb.'],
 ['Stone cycle','Q, E and F light different pairs. Light all six to unlock R.'],
 ['Solar feathers','Flight and lane changes gather feathers for a sustained eclipse.'],
 ['Omen','Follow the omen for Q. During E arrows show safe lanes.'],
 ['Battering ram','E reduces damage. F smashes obstacles and creates faults for R.'],
 ['Rune legion','Collect five runes. Press R again while bots are active to detonate.']
]
const tips=[
 ['Khiên nảy','Dodge the flying shield. The next throw can switch lanes.'],
 ['Vuốt Vibranium','Avoid the violet claw marks before the kinetic pulse.'],
 ['Loạt tia đẩy','Palm blasts may cover two lanes. Follow the rune.'],
 ['Địa chấn gamma','Craters resist basic attacks. Dodge, shield or fly.'],
 ['Sấm sét','Golden lightning can hit you in flight. Watch the road.'],
 ['Chiều không gian gương','Both portals strike together. Stay on the rune.'],
 ['Găng tay vô cực','Six stones alternate attacks. Watch the lane warnings.'],
 ['Trụ mặt trời','Stay clear of the orange light pillar.'],
 ['Gai bão tố','Avoid the violet lightning.'],
 ['Cú đấm thép','Switch lanes before the fists come down.'],
 ['Khe nứt lục bảo','Green rifts open in two lanes. Follow the safe rune.']
]
export const role=i=>L(kits[i].role,i===22?'Peter Parker · Acrobat':i===23?'Scott Summers · Marksman':i===21?'Mutant · Marksman':roles[i])
export function talent(i,alternate=false){
 if(i>=22)return L(kits[i].trait.slice(0,2),kits[i].trait.slice(2))
 if(i===21)return L(gambitTrait.slice(0,2),gambitTrait.slice(2))
 const t=alternate&&(kits[i]?.darkTrait||kits[i]?.voidTrait)
 const current=i===20?['Million Exploding Suns','Take 35% less damage. E heals 18 HP and builds up to three Stability.']:passive[i]
 const pair=t?L(t.slice(0,2),t.slice(2)):L(traits[i],current)
 return [pair[0],L(profileFor(i,alternate).passive,pair[1])]
}
export const attack=i=>i>=22?L(i===22?'Ná tơ':'Xung lực',data[i][1]):i===21?L('Mưa bài','Card storm'):L(tips[i][0],data[i][1])
export const hint=i=>i>=22?L(data[i][6],i===22?'Leave the lane before the web snaps.':'Dodge the targeted lane.'):i===21?L(data[i][6],'Dodge the charged cards by switching lanes.'):L(data[i][6],tips[i][1])
const quickLabels=[
 ['Ném','Thủ','Đón khiên','Tập hợp'],
 ['Vuốt','Hấp lực','Vồ','Săn'],
 ['Tia đẩy','Nano','Phản lực','Pháo'],
 ['Vỗ tay','Hồi máu','Bật nhảy','Đập'],
 ['Ném búa','Phản đòn','Cưỡi bão','Gọi sét'],
 ['Lôi phép','Trói','Cổng','Gió'],
 ['Sức mạnh','Thực tại','Dịch chuyển','Búng tay'],
 ['Thương','Hồi máu','Cất cánh','Nhật thực'],
 ['Tia sét','Thoát xác','Bước ma','Bão sao'],
 ['Đấm','Thế thép','Ủi','Địa chấn'],
 ['Tia phép','Khiên','Bay','Quân đoàn']
]
roles.push(...night.map(n=>n.en))
passive.push(...night.map(n=>n.trait.slice(2)))
tips.push(...night.map(n=>[n.attack[1],n.attack[3]]))
export function skillText(hero,i,voidMode=false){
 const kit=kits[hero]
 const skill=(voidMode&&(kit.heldSkills||kit.darkSkills||kit.voidSkills)||kit.skills)[i]
 const spec=profileFor(hero,voidMode).skills[i]
 const short=skill.translation?.[1]||quickLabels[hero]?.[i]||spec.title
 return {name:L(spec.title,skill.name),short:L(short,skill.short),text:L(spec.description,spec.english),
  title:L(spec.title+' / '+skill.name,skill.name)}
}
export const helpEN=`<h2>Crownfall</h2>
<p>Open <strong>Heroes</strong> to compare stats, passives and skills. Drag to turn the model. Tap a skill to preview its effects. Auto starts in your hero’s realm and changes scenery every 540 m.</p>
<p>Swipe or tap left and right to switch lanes. Tap a skill to cast. On a keyboard use A/D or the arrow keys, Q, E, F and R (or 1–4). Use Space, ↑, Jump or swipe up to clear walls and small ground enemies. Slide under gates with S, ↓ or a downward swipe. Dodge or block boss attacks. Press P or Esc to pause.</p>
<p>Follow the green runes. Every four in a row raise the score multiplier up to ×5. Missing a rune or taking damage breaks the chain. Red orbs restore 24 HP or give 45 points at full health.</p>
<p><strong>Doctor Doom</strong> needs 5 runes. Press R to summon two bots and reset Q, E and F. For 10s each recharges in 1s. Each bot adds 35% beam damage, 8 shield and flies alongside you.</p>
<p>Red sights mark incoming attacks. Active Doombots intercept shots locked to them. Dodge sweeps, pits and lightning yourself. Walls and gates remain hazardous.</p>
<p>Press R again to detonate both bots early. During Legion, runes still score points. Collect 5 more runes during or after Legion to prepare the next summon. Other heroes use their own cooldowns.</p>
<p>Attack skills hit the boss and nearby enemy rows. Matching resistance reduces damage by 12%. Only abilities with pit breaking can clear craters. Lightning reaches flying heroes.</p>
<p>In Endless, Doom replaces the boss matching your hero. Practice any matchup without affecting your record. Open the scroll to review active time, achievements, and equipable titles.</p>
<p><strong>New Mechanics:</strong> Lane-swap, jump, or block just before impact for a <strong>Perfect Dodge/Guard</strong> (cooldown shave, bonus combo &amp; points). Grab <strong>Golden Overcharge Orbs</strong> for instant recharge, race through <strong>Surge Speed Gates</strong> for tempo bursts, draft 1-of-3 <strong>Roguelite Blessings</strong> after Endless bosses, or conquer the 5-boss <strong>Boss Rush</strong> gauntlet.</p>`
