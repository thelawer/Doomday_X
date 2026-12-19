import {classics,classicGlyphs} from './heroes/classics.js'
import {gambit,gambitProfiles,gambitTrait,cardGlyphs} from './heroes/gambit.js'
import profiles from './runner-profiles.json' with {type:'json'}
export const profileIndex=(id,other=false)=>id>=22?id+3:id===21?(other?24:23):id===5&&other?6:id===20&&other?22:id+(id>5?1:0)
export const profileFor=(id,other)=>id>=22?classics[id-22]:id===21?gambitProfiles[other?1:0]:profiles[profileIndex(id,other)]
import {night} from './midnight.js'
import {refineRoster} from './hero-identities.js'
// All values are game rules. Each power uses the same stats in the HUD and in combat.
export const classes=['Vật lý','Phép','Năng lượng','Vũ trụ']
export const typeColors=['#ffba75','#d6a9ff','#76eaff','#ffd76e']
export const worlds=[
 ['Jade Citadel',0x1b6549,0x59ffab,0x13271d,0x132f23],
 ['Polar Crown',0x355d89,0x81dfff,0x3d607a,0x224779],
 ['Solar Forge',0x813025,0xff7927,0x472821,0x8a230d],
 ['Astral Rift',0x492581,0xdf83ff,0x31213d,0x5d01ad],
 ['Sunken Wilds',0x5c672a,0xdef967,0x2a4120,0x586314],
 ['Neon Reach',0x253176,0xff53bb,0x14253a,0xb33d88],
 ['Vermilion Pass',0x874852,0xffb485,0x40182c,0x672234],
 ['Abyssal Garden',0x104560,0x44ffe4,0x102a43,0x175073],
 ['Desert Observatory',0xa2502b,0xffde82,0x623324,0x985621],
 ['Lunar Shipyard',0x282751,0xadc6ff,0x202741,0x444597]
]
const skill=(name,short,cd,power,type,fx,text,extra={})=>({name,short,cd,power,type,fx,text,...extra})
// name, identity, HP, default world, four powers
export const kits=[
 ['Captain America','Tiên phong',150,1,[
 skill('Shield Ricochet','Toss',2.7,33,0,'disc','Khiên xuyên hai hàng, thêm 16 sát thương khi có lệnh.'),
 skill('Vibranium Guard','Guard',5,0,0,'guard','Chặn 42 sát thương trong 3 giây. Canh sát đòn để lấy lệnh.',{guard:42,time:3}),
 skill('Charging Strike','Rush',5.2,23,0,'rush','Dùng trong 2,2 giây sau Q để bắt khiên, phá hố và đánh dấu.',{dash:1.2}),
 skill('Final Stand','Rally',10,78,0,'star','Hồi 14 HP. Có lệnh sẽ ngắt boss, mạnh hơn sau khi bắt khiên.',{rows:2,heal:14})]],
 ['Black Panther','Sát thủ',112,3,[
 skill('Vibranium Claws','Claws',2.1,28,0,'slash','Rạch dấu trong 5 giây, giúp đòn sau xuyên kháng.'),
 skill('Kinetic Suit','Absorb',5.2,0,2,'guard','Hấp thụ 30 sát thương trong 3 giây để nạp động năng.',{guard:30,time:3,store:true}),
 skill('Shadow Pounce','Pounce',4.6,24,0,'rush','Vồ vào dấu để tăng 18 sát thương và vồ lại sau 0,48 giây.',{dash:1.1}),
 skill('Kinetic Release','Nova',9,65,2,'nova','Xả động năng, mở rộng tối đa ba hàng nữa và làm chậm.',{rows:2})]],
 ['Iron Man','Xạ thủ',126,5,[
 skill('Repulsor','Pulse',2.4,29,2,'laser','Giữ 0,35 giây hoặc bắn khi bay để khóa hai hàng và đánh dấu.'),
 skill('Nanotech Shell','Repair',6,0,2,'guard','Dùng một vạch để hồi 12 HP và tạo 23 khiên. Hết điện chỉ còn 12 khiên.',{guard:23,time:3,heal:12}),
 skill('Jet Boost','Boost',5,0,2,'flight','Bay 2,4 giây và nạp một vạch điện.',{fly:2.4}),
 skill('Unibeam','Unibeam',9,108,2,'ray','Mỗi vạch thêm 15 sát thương. Đủ ba vạch xuyên năm hàng và phá hố.',{rows:3})]],
 ['Hulk','Đấu sĩ',182,4,[
 skill('Thunderclap','Clap',3.2,43,0,'slam','Vỗ tay quét hai hàng, đẩy lùi đòn boss và đập vỡ hố.'),
 skill('Gamma Recovery','Regen',8,0,0,'heal','Hồi 18 HP. Giữ 0,35 giây để đổi một Nộ lấy 47 HP.',{heal:27}),
 skill('Meteor Leap','Leap',5.6,21,0,'jump','Nhảy 1,6 giây, phá hố và tích Nộ khi đập vỡ vật cản.',{fly:1.6}),
 skill('World Breaker','Smash',12,83,0,'quake','Mỗi Nộ thêm một hàng và 20 sát thương. Đầy Nộ ngắt boss.',{rows:2,crush:true})]],
 ['Thor','Thần sấm',146,1,[
 skill('Mjolnir Throw','Hammer',3,36,0,'hammer','Bấm Q lần nữa trong 2,4 giây để gọi về, đánh thêm hai hàng.'),
 skill('Storm Ward','Ward',5.7,0,1,'guard','Chắn 36 sát thương. Búa ở xa sẽ quay về đánh địch.',{guard:36,time:3}),
 skill('Storm Ride','Ride',5.5,17,1,'flight','Bay 2 giây. Dùng khi búa ở xa để tăng lực và tích điện.',{fly:2}),
 skill('God of Thunder','Storm',10,78,1,'bolt','Sét thêm 19 sát thương mỗi nấc. Có điện sẽ ngắt boss.',{rows:3})]],
 ['Doctor Strange','Pháp sư',108,3,[
 skill('Bolts of Balthakk','Bolts',2.5,38,1,'magic','Xuyên 2 hàng. Giữ 0,8 giây để phá giáp, gây 76 sát thương. Trúng boss +1 ấn.',{rows:2}),
 skill('Shield of the Seraphim','Shield',7,0,1,'seraphim','45 khiên trong 3 giây. Đỡ chuẩn phản 150%, choáng 1,5 giây và +2 ấn.',{guard:45,time:3}),
 skill('Gateway of Kamar-Taj','Gate',6,35,1,'portal','Né qua cổng +1 ấn, trả đạn. Bấm lại trong 2 giây để quay về.',{dash:1.6,fly:1.6}),
 skill('Winds of Watoomb','Winds',11,90,1,'watoomb','Cuồng phong Watoomb',{rows:2})]],
 ['Thanos','Titan',156,3,[
 skill('Power & Mind','Power',3,37,3,'nova','Khóa mục tiêu và xuyên hai hàng. Tăng sức mạnh cú búng tay.'),
 skill('Reality & Soul','Reality',6,0,3,'guard','Biến tường, cổng và quái giả dạng hàng đầu thành khiên.',{guard:34,time:3}),
 skill('Space & Time','Warp',5.8,17,3,'portal','Bước sang làn an toàn, miễn đòn 1,3 giây và làm chậm 2 giây.',{dash:1.3,slow:2}),
 skill('Infinity Snap','Snap',12,94,3,'stones','Tiêu sáu viên, xóa nửa số mục tiêu thường và ngắt boss.',{rows:3,crush:true})]],
 ['Solar Regent','Sứ giả',120,2,[
 skill('Dawn Spear','Spear',2.5,29,2,'laser','Ghim thương 5 giây để R thêm 17 sát thương.'),
 skill('Solar Renewal','Sunrise',7,0,2,'heal','Hồi 22 HP. Phần dư tạo nhật hoa.',{heal:22}),
 skill('Wing Flare','Wings',5,15,2,'flight','Bay 2 giây. Cất cánh và đổi làn tạo tối đa ba lông vũ.',{fly:2}),
 skill('Solar Eclipse','Flare',10,87,2,'ray','Tiêu khiên và lông vũ. Mỗi lông thêm một hàng và 14 sát thương.',{rows:2})]],
 ['Storm Oracle','Thuật sư',110,5,[
 skill('Hex Spark','Spark',2.3,30,1,'bolt','Tích một ấn, hoặc hai nếu đánh đúng làn báo trước.'),
 skill('Astral Veil','Veil',5.5,0,1,'guard','Chắn 32 sát thương, báo trước hai làn an toàn. Đỡ chuẩn thêm một ấn.',{guard:32,time:3}),
 skill('Ghost Walk','Ghost',5,12,1,'portal','Xuyên địch 1,4 giây. Có ấn sẽ thêm một hàng và 30 sát thương.',{dash:1.4}),
 skill('Star Tempest','Tempest',10.5,89,1,'mirror','Mỗi ấn thêm 16 sát thương. Đủ ba ấn ngắt đòn boss.',{rows:3})]],
 ['Iron Colossus','Đỡ đòn',170,2,[
 skill('Iron Crush','Crush',3.3,42,0,'slam','Trong 5 giây sau F, đánh thêm một hàng và 20 sát thương.'),
 skill('Bulwark','Wall',6,0,0,'guard','Tạo 48 khiên trong 3 giây. Đứng nguyên làn để tăng 9 khiên mỗi giây.',{guard:48,time:3}),
 skill('Overdrive','Drive',5.2,18,0,'rush','Húc xuyên hàng chắn. Một nửa khiên chuyển thành sát thương.',{dash:1.2}),
 skill('Seismic Fault','Quake',11,84,0,'quake','Kích nổ mỗi vết nứt thêm 20 sát thương và ngắt boss.',{rows:2,crush:true})]],
 ['Doctor Doom','Pháp sư công nghệ',132,0,[
 skill('Arcane Beam','Beam',3,39,1,'doom','Máy bắn chéo xuyên kháng. Đòn bị chặn nạp thêm lực cho tia kế.'),
 skill('Force Field','Shield',4,0,2,'guard','Tạo 24 khiên trong 2,4 giây. Mỗi máy thêm 8 khiên.',{guard:24,time:2.4}),
 skill('Jet Flight','Flight',4,0,2,'flight','Bay 1,8 giây. Có máy sẽ đổi sang làn an toàn và nhặt Rune mọi làn.',{fly:1.8}),
 skill('Doombot Legion','Bots',6,0,2,'bots','Gọi máy 10 giây, làm mới Q/E/F. Tự hủy gây 86 sát thương ba hàng.',{bots:10})]]
].map(([name,role,hp,world,skills])=>({name,role,hp,world,skills}))
kits.push(...night)
kits[5].darkSkills=[
 skill('Symphony of Madness','Symphony',2,65,1,'symphony','12 nốt nhạc truy kích. Giữ 0,8 giây hợp thành sóng âm gây 130 sát thương.',{rows:3,translation:['Giao hưởng điên loạn','Nhạc ma','12 homing notes. Hold 0.8s for a 130 damage sonic wave.']}),
 skill('Souls of the Damned','Souls',8,0,1,'damned','8 linh hồn đỡ đòn trong 4 giây. Phản công, hồi 25% sát thương gây ra.',{translation:['Linh hồn bị nguyền rủa','Oan hồn','Eight souls guard for 4s. Their retaliation heals for 25% of damage dealt.']}),
 skill('Dreamwalking Rift','Rift',9,115,1,'dreamwalk','Mộng hành đa vũ trụ'),
 skill('Incursion','Incursion',22,380,3,'incursion','Xóa vật cản, choáng 3 giây. Thêm 10 mỗi giây còn lại, tối đa 550. Trở về dạng thường.',{rows:99,crush:true,translation:['Va chạm đa vũ trụ','Va chạm','Clear the road and stun for 3s. +10 per second left, capped at 550. End corruption.']})
]
kits[5].darkTrait=['Tha hóa','+35% phép · Mất 1,5% HP/giây. Hạ địch hồi máu, kéo dài 18 → 25 giây. Dưới 15% HP tự thoát.','Corruption','+35% spell power. Lose 1.5% HP/s. Kills heal and extend 18s to 25s. Revert below 15% HP.']
refineRoster(kits)
for(const [id,kit] of kits.entries()){
 for(const alt of [false,true]){
  const set=alt?kit.darkSkills||kit.voidSkills:kit.skills
  if(!set)continue
  const spec=profileFor(id,alt)
  set.forEach((skill,i)=>{
   const {title,description,colors}=spec.skills[i]
   if(spec.skills[i].englishTitle)skill.name=spec.skills[i].englishTitle
   skill.text=description
   if(skill.translation)skill.translation[0]=title
   skill.colors=id===10?[0x09a64d,0x063322]:colors.map(c=>parseInt(c.slice(1),16))
  })
 }
}
// Runner 03 p. 2 defaults to one row unless the skill specifies a depth.
for(const kit of kits){
 const ultimate=kit.skills[3]
 if(!ultimate.transform)ultimate.rows=1
}
kits[2].skills[3].rows=3
kits[16].skills[3].rows=2
kits[5].skills[3].rows=2
for(const id of [3,6,9,12,18,20])delete kits[id].skills[3].crush
for(const id of [11,12])delete kits[id].skills[3].slow
kits[5].darkSkills[0].rows=1
kits[20].skills[3].rows=1
for(const skill of kits[20].voidSkills)delete skill.crush
kits[20].voidSkills[2].dash=2

kits.push(gambit,...classics)
export const hpBoss=[185,208,228,264,288,310,375,292,312,330,295,...night.map(n=>n.boss),282,276,302]
export const icons={
 knives:'M6 34L12 26 8 22 18 27 33 5 14 21 17 23M7 6L19 16M25 22L34 32M27 33L34 26',
 mirage:'M14 6L25 11 24 21 16 29 8 21 6 11ZM12 15L15 17M20 15L17 17M25 6L34 12 33 25 24 34 19 31',
 trick:'M5 10L12 20 5 30M14 10L21 20 14 30M22 6L36 20 22 34',
 weave:'M20 36V21L5 11M20 21L34 9M20 24L8 21 4 16M20 27L32 22 35 17M20 20V6M13 6L20 13 27 6M15 36L20 31 25 36',
 twin:'M4 10L11 6 17 12 11 18 4 14ZM24 28L30 22 36 27 36 33 29 36ZM15 15L34 5M24 26L5 36M11 26L30 14',
 rebuild:'M20 4L34 12V28L20 36 6 28V12ZM13 20H27M20 13V27',
 grav:'M4 14L20 5 36 14 20 10ZM8 20L20 15 32 20M12 27L20 22 28 27M17 33L20 30 23 33',
 swarm:'M4 12L13 6 19 13 13 19ZM21 13L27 6 36 12 27 19ZM12 26L20 20 28 26 20 35ZM16 26H24',

 scrap:'M3 29L16 5 21 17 4 33ZM18 31l9-20 9-5-6 19-15 12ZM5 7l3 8 3-10Z',
 bubble:'M20 3a17 17 0 1 0 .01 0M20 8a7 12 0 1 0 .01 24 7 12 0 1 0-.01-24M4 21Q20 10 36 21Q20 30 4 21',
 levitate:'M3 27q17 16 34 0M9 23q11 9 22 0M20 23V3L9 16l11-5 11 5L20 3M9 36h22',
 emp:'M15 4A17 17 0 0 0 6 30M25 36A17 17 0 0 0 34 10M15 10Q5 14 11 27M25 30Q35 25 29 13M24 3 14 22h6l-4 15 12-20h-6Z',
 snikt:'M2 36Q8 15 21 3L8 31ZM10 37Q17 15 29 3L16 32ZM19 37Q25 17 38 4L25 32Z',
 factor:'M6 4Q32 13 20 21T7 37M34 4Q8 13 20 21T33 37M11 7H29M15 13H25M13 29H27M9 34H31M3 20h9M7 16v8M28 20h9M33 16v8',
 feral:'M3 33Q7 12 32 9L26 4L38 8L29 19 32 12Q16 16 3 33ZM11 34l10-10-4 10M21 34l9-12-4 12',
 rage:'M2 3l15 10h6L38 3l-7 21-11 13L9 24ZM10 13l8 8-6-1ZM30 13l-8 8 6-1ZM16 28h8l-4-6Z',
 chain:'M13 19l-6 6a6 6 0 0 0 9 9l6-6M18 12l6-6a6 6 0 0 1 9 9l-6 6M13 27l14-14',
 blaze:'M18 3Q38 19 31 30Q21 43 9 32Q2 24 12 13L15 21Q21 16 18 3ZM20 22Q32 35 20 36Q10 36 20 22Z',
 cycle:'M11 21a8 8 0 1 0 .1 0M31 21a8 8 0 1 0 .1 0M11 29l9-15 11 15-7-22h-7M9 15h8l5 12H11',
 stare:'M2 20Q20 0 38 20Q20 40 2 20ZM20 13a7 7 0 1 0 .01 0M20 17v6',
 crescent:'M30 5A17 17 0 1 0 35 29Q9 31 30 5Z',
 linen:'M10 33L4 19 9 6 29 4 36 17 30 33 20 37ZM6 15l26-5M5 20l29-5M8 26l24-6M11 31l20-5',
 glide:'M2 7l18 9 18-9-4 17Q26 21 20 35Q13 21 6 24ZM20 16v17',
 khonshu:'M5 5Q19 22 35 5L27 23 20 37 14 23ZM13 17l5 4m9-4-5 4M20 24v10',
 blade:'M4 36l9-9m-7-7 14 14M11 25L26 8 37 3 31 14 15 29ZM14 26L33 7',
 abyss:'M4 5l16 8 16-8-4 19-12 13L8 24ZM12 13l8 6 8-6-8 17Z',
 wings:'M20 32Q21 6 38 4L35 28Q25 20 20 32Q14 20 5 28L2 4Q19 6 20 32M4 7l9 17M36 7l-9 17',
 dragon:'M3 3l15 9h4L37 3 31 18 35 24 20 38 5 24 9 18ZM10 16l7 8-6-3M30 16l-7 8 6-3M16 30h8',
 lash:'M3 36Q5 5 35 7Q14 11 3 36ZM12 37Q19 13 38 19Q23 19 12 37ZM21 37Q30 23 37 31',
 mend:'M20 36C-4 20 6 0 20 11C34 0 44 20 20 36ZM11 21h6l3-6 4 12 2-6h5',
 pounce:'M7 33L5 14 14 22 20 3 26 22 35 14 33 33ZM8 33Q20 25 33 33',
 jaws:'M4 10Q20 15 36 10L32 30 20 37 8 30ZM6 13l5 8 4-8 5 9 5-9 4 8 5-8M12 32l3-7 5 9 5-9 3 7',
 web:'M20 2v36M2 20h36M6 6l28 28M34 6L6 34M20 6L30 10 34 20 30 30 20 34 10 30 6 20 10 10ZM20 13l7 7-7 7-7-7Z',
 sense:'M2 14l9 2-4-8 8 5M38 14l-9 2 4-8-8 5M6 20l12 6Q10 38 6 20ZM34 20l-12 6Q30 38 34 20Z',
 swing:'M36 3L13 26 3 22M36 3Q38 22 22 34L12 27M9 35l7-8M20 12l6 1 1 6',
 waldo:'M20 34L6 22 4 9 10 15 11 20 20 28 29 20 30 15 36 9 34 22ZM20 27V3l-5 7 5 6 5-6-5-7',

 disc:'M20 3a17 17 0 1 0 .01 0M20 10l3 7 8 1-6 5 2 8-7-5-7 5 2-8-6-5 8-1Z',
 guard:'M20 3 35 9v9q-1 12-15 19Q6 30 5 18V9ZM20 8 10 13v5q1 8 10 14 9-6 10-14v-5ZM20 8v24',
 flight:'M20 11v20M18 15 3 7l3 10 12 6M22 15l15-8-3 10-12 6M8 23l8 5m16-5-8 5M17 34l3 3 3-3',
 bots:'M20 3 9 10v14l5 10 6 3 6-3 5-10V10ZM12 14l6 3m10-3-6 3M16 28v-4h8v4M6 11 2 16v10l5 5m27-20 4 5v10l-5 5',
 laser:'M6 26 33 4 15 31ZM5 33l3 3M2 27l7 9M14 26l20-18M20 32l16-14',
 ray:'M18 4 35 31 5 31ZM18 12l10 15H11ZM18 20l19-17M20 22 38 6',
 slam:'M7 13v-4h6v6V6h6v9V5h6v10V8h6v14l-6 9v5H13v-6l-8-8v-6l9 3-1 6',
 quake:'M4 8l9 11-5 4 8 6-3 7M35 5 25 17l6 6-11 11M18 3l3 11-6 7 5 7',
 rush:'M6 7l14 13L6 33M16 7l14 13-14 13M27 12l9 8-9 8',
 jump:'M7 23 20 6l13 17-13-7ZM20 20v17M12 25v7m16-7v7',
 bolt:'M23 2 8 22h10l-2 16 16-22H21ZM6 10l-2 6m27 11-5 6',
 hammer:'M5 16 19 3l9 9-14 14ZM19 21l13 14 4-4-13-14',
 magic:'M20 4a16 16 0 1 0 .01 0M20 6 32 27H8ZM20 34 8 13h24Z',
 watoomb:'M5 29C12 28 11 19 18 18S24 25 31 22 35 14 29 10M5 20C12 19 13 10 20 10S26 17 33 14M8 35C15 34 17 27 23 27S29 33 36 29M15 5l1 5m9 2 3-4m-9 24 2 4',
 mirror:'M20 3 35 20 20 37 5 20ZM20 3l4 14-7 5 3 15M5 20l12 2m7-5 11 3',
 star:'M20 3l5 11 12 1-9 9 3 12-11-7-11 7 3-12-9-9 12-1Z',
 slash:'M4 29 20 4 11 28ZM12 33 28 7 19 32ZM22 36 37 11 29 34Z',
 nova:'M20 3v8m0 18v8M3 20h8m18 0h8M8 8l6 6m12 12 6 6M8 32l6-6m12-12 6-6M20 11a9 9 0 1 0 .01 0',
 portal:'M33 16a14 14 0 1 0-7 15Q13 35 13 20a9 9 0 1 1 9 8q-7-2-2-8',
 stones:'M20 3 36 15 30 34H10L4 15ZM20 11l8 7-3 9H15l-3-9ZM20 3v8M4 15l8 3m16 0 8-3M10 34l5-7m10 0 5 7',
 heal:'M14 5h12v9h9v12h-9v9H14v-9H5V14h9Z',
 doom:'M20 3 9 18l11 19 11-19ZM20 3v34M9 18h22M3 10l4 5m30-5-4 5',
 solarBeam:'M20 4v32M4 20h32M8 8l24 24M32 8L8 32M20 12a8 8 0 1 0 .01 0',
 reconstruct:'M20 4l13 8v16l-13 8-13-8V12ZM20 11l6 9-6 9-6-9ZM11 15l18 10M29 15L11 25',
 supersonic:'M4 32L20 4l16 28-16-8ZM20 12v22M9 28l11-7 11 7',
 voidShift:'M20 3a17 17 0 1 0 .01 0M20 3v34M12 14l-5 6 5 6M28 14l5 6-5 6',
 voidHand:'M11 36V20l-4-6 3-2 4 6V7h3v11V5h3v13V7h3v11l3-9 3 1-4 13v13ZM12 29h14',
 tendrils:'M20 34Q6 24 4 7Q14 14 19 25Q24 10 36 5Q33 22 21 34ZM8 31Q18 18 28 31',
 shadowRift:'M20 3L29 15l-9 10 9 12-18-13 9-9-9-12ZM6 10l6 6M34 30l-6-6',
 solarDawn:'M20 4l4 10 10-4-4 10 10 4-10 4 4 10-10-4-4 10-4-10-10 4 4-10-10-4 10-4-4-10 10 4ZM20 14a6 6 0 1 0 .01 0'
}
// Individual silhouettes for powers that share a gameplay effect.
const variants={
 '16:0':'M4 26L25 5M14 36L35 15M7 33L17 18L36 4L22 23ZM5 16L13 8M24 35L32 27',
 '16:1':'M20 4Q-7 20 20 36Q47 20 20 4ZM20 4Q9 20 20 36Q31 20 20 4ZM6 20H34M14 5H26M14 35H26',
 '16:2':'M4 34Q18 28 14 8M36 34Q22 28 26 8M20 3L15 14H25ZM20 19V31M6 21L9 17L12 21L9 25Z',
 '16:3':'M16 5Q-5 20 16 35M24 5Q45 20 24 35M3 20H14L9 15M14 20L9 25M37 20H26L31 15M26 20L31 25M20 12L16 20L20 28L24 20Z',
 '3:3':'M5 20L4 12Q4 8 9 9L10 6Q13 4 16 7Q20 3 23 7Q29 5 30 11L34 14L32 23L26 29H14ZM10 9L11 15M16 7L17 14M23 7L24 13M32 15L21 14L20 19L26 21L24 25M2 26L10 29L6 35M16 32L13 37M29 31L35 35',
 '0:1':'M20 3L34 9V19Q32 30 20 37Q8 30 6 19V9ZM20 10L23 17H30L24 22L26 29L20 25L14 29L16 22L10 17H17Z',
 '1:1':'M5 6L14 11H26L35 6L33 24L24 34H16L7 24ZM9 15L17 19L14 22ZM31 15L23 19L26 22ZM15 26L20 30L25 26',
 '1:2':'M4 30Q11 9 34 6L30 15L24 12L17 18L25 17L18 26H9ZM26 24L36 17M24 30L34 23M20 36L30 29',
 '2:1':'M20 3L35 11V28L20 37L5 28V11ZM20 10L29 15V25L20 30L11 25V15ZM5 11L11 15M35 11L29 15M20 30V37M15 17H25L20 25Z',
 '3:0':'M4 16L11 10L17 18V29L12 30L5 23ZM36 16L29 10L23 18V29L28 30L35 23ZM20 4V13M10 6L14 10M30 6L26 10M17 36L20 31L23 36',
 '3:1':'M14 8L20 3L26 8M6 14L4 21L9 29M34 14L36 21L31 29M14 34H26M16 10H24V16H30V24H24V30H16V24H10V16H16Z',
 '4:1':'M20 3L34 10L32 26L20 37L8 26L6 10ZM23 8L12 22H19L16 31L28 16H21Z',
 '4:2':'M5 29L14 5L16 22L23 4L24 20L34 7L30 28M5 35L20 25L35 35',
 '5:0':'M6 31L17 20L10 17L34 5L22 17L30 19L6 31ZM6 6L8 13L14 11M25 29L31 26L33 33M6 20L4 22M17 32L19 30',
 '5:1':'M20 3A17 17 0 1 0 20.01 3M20 7L33 20L20 33L7 20ZM11 11H29V29H11ZM20 15L25 20L20 25L15 20Z',
 '5:2':'M14 5C1 6 1 32 14 35C23 31 23 10 14 5ZM26 5C39 6 39 32 26 35M10 20H30L24 14M30 20L24 26',
 '5:3':'M20 3L35 11V29L20 37L5 29V11ZM20 3V37M5 11L35 29M35 11L5 29M11 15L20 9L29 15V25L20 31L11 25Z',
 '6:0':'M4 13L13 4L22 13L13 25ZM18 25L27 14L36 25L27 36ZM8 32L14 29M26 9L32 6',
 '6:1':'M3 20Q20 0 37 20Q20 40 3 20ZM20 11L27 20L20 29L13 20ZM20 15V25',
 '6:2':'M7 5H33L30 11L21 20L30 29L33 35H7L10 29L19 20L10 11ZM13 12H27M14 29L20 25L26 29',
 '7:0':'M5 35L27 13M18 14L35 5L26 22L23 17ZM8 8L14 12M6 18H12M24 28L29 31',
 '7:1':'M20 5V35M5 20H35M11 11L29 29M11 29L29 11M20 10A10 10 0 1 0 20.01 10',
 '7:2':'M20 34L4 17L3 5L17 15L20 27L23 15L37 5L36 17ZM6 13L15 21M34 13L25 21M20 4V14',
 '7:3':'M20 7A13 13 0 1 0 20.01 7M27 9Q10 18 22 33M20 2V5M3 20H6M34 20H37M20 35V38',
 '8:0':'M20 3L25 15L37 20L25 25L20 37L15 25L3 20L15 15ZM7 7L11 11M29 29L33 33',
 '8:1':'M4 20Q20 2 36 20Q20 38 4 20ZM20 4L24 20L20 36L16 20Z',
 '8:2':'M6 34L8 12Q20 -3 32 12L34 34L27 28L20 35L13 28ZM13 16L17 19M27 16L23 19',
 '8:3':'M20 3L24 15L37 15L26 23L30 36L20 28L10 36L14 23L3 15L16 15ZM20 13V24M14 19H26',
 '9:1':'M5 9L20 4L35 9V28L20 36L5 28ZM11 12V25L20 30L29 25V12M20 11V30',
 '9:2':'M3 14L13 20L3 26M13 10L26 20L13 30M24 7L37 20L24 33',
 '10:1':'M20 3L34 8L31 25L20 36L9 25L6 8ZM11 14L17 18L12 19M29 14L23 18L28 19M16 28V23H24V28M20 23V30',
 '10:2':'M12 4H28V17L20 23L12 17ZM15 24L13 32M20 26V37M25 24L27 32M5 12L8 22M35 12L32 22'
}
Object.assign(icons,{
 seraphim:variants['5:1'],
 symphony:'M13 28V10L32 5V23M13 15L32 10M13 28A5 4 -25 1 1 12.99 27.9M32 23A5 4 -25 1 1 31.99 22.9M4 9L7 13M19 31L21 36',
 damned:'M20 7C8 7 8 24 15 24L16 30H24L25 24C32 24 32 7 20 7ZM14 17L18 20M26 17L22 20M10 11L3 6L6 22L13 33M30 11L37 6L34 22L27 33',
 dreamwalk:'M4 10L15 6L24 12L21 24L14 30L6 23ZM24 6L36 12L33 27L25 34L20 30M9 15L12 17M19 15L16 17M27 20L31 18',
 incursion:'M6 9Q22 2 29 15L18 17L28 20Q35 34 19 36M34 31Q18 38 11 25L22 23L12 20Q5 6 21 4M4 28L12 25M28 15L36 12'
})
export function icon(k,id,slot,alternate=false){
 const index=4*profileIndex(id,alternate)+slot
 const path=classicGlyphs[k]||cardGlyphs[k]||(!alternate&&variants[id+':'+slot])||icons[k]
 if(!path)throw new Error('Missing skill icon path: '+k)
 const skillSet=alternate?(kits[id]?.heldSkills||kits[id]?.darkSkills||kits[id]?.voidSkills||kits[id]?.skills):kits[id]?.skills
 const colors=skillSet?.[slot]?.colors||[]
 const color=value=>Number.isFinite(value)?'#'+value.toString(16).padStart(6,'0'):'#e5e8d6'
 const primary=color(colors[0]),accent=color(colors[1])
 const dataIcon=Number.isInteger(id)&&Number.isInteger(slot)?' data-icon="'+index+'"':''
 return '<svg class="sigil"'+dataIcon+' aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round" style="--sigil-primary:'+primary+';--sigil-accent:'+accent+'">'+
  '<path d="M24 3.5 42 13.5v21L24 44.5 6 34.5v-21Z" fill="#08100e" stroke="#92876a" stroke-width="1.2"/>'+
  '<path d="M24 7 38.5 15v18L24 41 9.5 33V15Z" stroke="#344238" stroke-width=".8"/>'+
  '<path d="m11 13 3-1.8m20 0L37 13m0 22-3 1.8m-20 0L11 35" stroke="var(--sigil-accent)" stroke-width="1.6"/>'+
  '<path transform="translate(4 4)" stroke="var(--sigil-primary)" stroke-width="2.15" d="'+path+'"/>'+
  '</svg>'
}
export const enemyStats={
 gate:[24,24,1],wall:[36,28,0],fiend:[26,23,0],drone:[32,26,2],brute:[61,37,0],wisp:[19,30,1],mimic:[42,33,3],wyvern:[38,29,2],crawler:[48,32,3],scorpion:[39,28,3],oracle:[25,31,1],sentinel:[56,34,2],strike:[28,38,1]
}
export const resist=[0,2,2,0,1,1,3,2,1,0,1,...night.map(n=>n.res),2,0,2]
export const dealt=(raw,element,id)=>Math.max(1,Math.round(raw*(resist[id]===element?.88:1)))

// Passive descriptions shown in the inspection view and guide.
export const traits=[
 ['Nhịp phản công','Đỡ chuẩn để giữ lệnh phản công cho R.'],
 ['Động năng dự trữ','Giáp tích tối đa 34 động năng. Chỉ R tiêu động năng.'],
 ['Điều phối lò phản ứng','Q và F nạp tối đa ba vạch. E và R dùng chung nguồn điện.'],
 ['Cơn giận gamma','Nhận đòn hoặc phá vật cản bằng Q, F để tích ba nấc Nộ. Nộ giảm dần.'],
 ['Đường dẫn thiên lôi','Ném và gọi búa về tích điện cho R, tối đa ba nấc.'],
 ['Tinh thông huyền thuật','Tích 3 ấn. Nhấn R dùng Cuồng phong Watoomb, giữ R để mở Darkhold.'],
 ['Sáu viên Vô cực','Q, E, F thắp ba cặp đá khác nhau. Dùng đủ ba để mở R.'],
 ['Nhật hoa','Máu hồi dư tạo khiên 4 giây. Giữ khiên cho R.'],
 ['Ba điềm báo','Mũi tên chỉ làn có địch cho Q. Khi E hoạt động, mũi tên chỉ đường an toàn.'],
 ['Giáp xung kích','F tiêu khiên để phá tuyến. Mỗi vật bị phá để lại một vết nứt, tối đa ba.'],
 ['Quân đoàn Rune','Nhặt năm Rune để gọi hai máy. Bấm R lần nữa để tự hủy sớm.']
]

traits.push(...night.map(n=>n.trait.slice(0,2)))
traits[5]=['Tinh thông huyền thuật','Q/E/F tích 3 ấn. Giữ R 0,45 giây để mở Darkhold, nhấn R gọi Cuồng phong Watoomb.']
traits[7]=['Lông vũ mặt trời','Bay và đổi làn tích ba lông vũ. R tiêu lông để gây nhật thực nhiều nhịp.']
traits[9]=['Khối lượng bất khuất','E giảm sát thương; F phá tuyến để lại vết nứt cho R.']
traits[20]=['Triệu mặt trời','Giảm 35% sát thương. E hồi 18 HP và tích tối đa ba điểm Ổn định.']

traits.push(gambitTrait.slice(0,2),...classics.map(h=>h.trait.slice(0,2)))
