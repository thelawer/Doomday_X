// The illustrated roster. Timing and damage are tuned for Crownfall.
const power=(name,short,cd,power,type,fx,vi,abbr,text,english,props={})=>({name,short,cd,power,type,fx,text,translation:[vi,abbr,english],...props})
export const night=[
{ name:'Ghost Rider',role:'Kỵ sĩ báo thù',en:'Spirit of Vengeance',hp:148,world:2,color:0xff6521,accent:0xffd865,res:1,boss:314,at:5740,
 trait:['Dấu tội lỗi','Q, F và đỡ đòn tích ba dấu. R tiêu dấu để phán xét.','Sins','Q, F and blocks build three sins for R.'],
 attack:['Hellfire Lash','Roi hỏa ngục','Né mắt xích rực lửa. Đòn thứ ba quét cả hai làn nguy hiểm.','Avoid burning links. Every third lash covers two lanes.'],
 skills:[
 power('Hellfire Chain','Chain',2.6,35,1,'chain','Xích lửa địa ngục','Xích','Quất xích qua hai hàng, làm chậm và khắc dấu.','Lash two rows, slow and brand targets.',{rows:2}),
 power('Hellfire Mantle','Embers',6.3,14,1,'blaze','Áo choàng hỏa ngục','Lửa','Tạo 30 khiên trong 3 giây. Đỡ trúng đòn để khắc dấu.','Gain 30 shield for 3s. Blocks apply a sin.',{guard:30,time:3}),
 power('Hell Cycle','Ride',5.9,24,1,'cycle','Xa lộ địa ngục','Mô tô','Tăng tốc ×4,5 trong 1,8 giây, miễn đòn và tích dấu.','Ride at 4.5× speed for 1.8s with immunity and gain a sin.',{dash:1.8,rows:2,boost:4.5}),
 power('Penance Stare','Stare',12,83,1,'stare','Ánh mắt phán xét','Phán xét','Mỗi dấu thêm 16 sát thương. Đủ ba ngắt boss, gặp giáp máy thì phá hố.','Add 16 per sin. Three interrupt or crush craters against armor.',{rows:3,slow:2})]},
{ name:'Moon Knight',role:'Hiện thân Khonshu',en:'Fist of Khonshu',hp:135,world:1,color:0xf1f6ff,accent:0xbecfe6,res:0,boss:278,at:6310,
 trait:['Chu kỳ mặt trăng','Dùng ba phím Q, E, F khác nhau để trăng tròn.','Full moon','Use three distinct basic skills for a full moon.'],
 attack:['Crescent Barrage','Mưa trăng khuyết','Phi tiêu trăng lưỡi liềm luân phiên đổi làn. Bám đường Rune.','Crescents alternate lanes. Follow the rune trail.'],
 skills:[
 power('Crescent Darts','Darts',2.1,29,0,'crescent','Phi tiêu trăng khuyết','Phi tiêu','Ghim phi tiêu lên hai hàng và đánh dấu mục tiêu.','Mark targets with a two-row volley.',{rows:2}),
 power('Healing Armor','Armor',7.4,0,1,'linen','Giáp tay phản đòn','Tái sinh','Hồi 18 HP, tạo 20 khiên. Đỡ chuẩn trì hoãn đòn kế.','Heal 18 HP, gain 20 shield. Perfect blocks delay attacks.',{heal:18,guard:20,time:3}),
 power('Cape Glide','Glide',5.4,17,0,'glide','Lượn dưới ánh trăng','Lượn','Lượn 2,2 giây. Có dấu sẽ đánh thêm một hàng và tăng 18 sát thương.','Glide for 2.2s. Marks grant +18 and an extra row.',{fly:2.2}),
 power('Fist of Khonshu','Khonshu',10.8,89,1,'khonshu','Nắm đấm Khonshu','Nguyệt','Trăng tròn ngắt boss, thêm 42 sát thương, hồi 24 HP và làm mới Q.','Full moon interrupts, adds 42 damage, heals 24 and resets Q.',{rows:3,crush:true,slow:1.5})]},
{ name:'Knull',role:'Thần bóng tối',en:'King in Black',hp:152,world:3,color:0xc51030,accent:0x15020b,res:3,boss:380,at:6920,
 trait:['Mạng bầy đàn','Q và F gieo một ổ mỗi làn. Đổi làn để nuôi đủ ba rồng.','Living abyss','Q and F seed one nest per lane. Switch lanes to raise three dragons.'],
 attack:['All-Black','Hắc kiếm','Đường chém đỏ khóa hai làn ở mỗi đòn chẵn.','Red slashes cover two lanes on even attacks.'],
 skills:[
 power('All-Black','Slash',3,41,3,'blade','All-Black, hắc kiếm','Hắc kiếm','Chém xuyên hai hàng, gieo một ổ ở làn hiện tại.','Slash two rows and seed your lane.',{rows:2}),
 power('Living Armor','Shell',6,0,3,'abyss','Giáp vực thẳm','Giáp','Dựng 42 khiên. Tiêu một ổ để có thêm 18 khiên.','Gain 42 shield. Spend one nest for 18 more.',{guard:42,time:3.5}),
 power('Wings of Darkness','Wings',6.1,23,3,'wings','Cánh của bóng tối','Cánh','Tạo ổ tại làn cất cánh và bay 2 giây.','Seed the takeoff lane and fly for 2s.',{fly:2}),
 power('Symbiote Dragons','Dragons',13,101,3,'dragon','Bầy rồng cộng sinh','Rồng','Mỗi ổ thêm một hàng và 21 sát thương. Ba rồng ngắt boss.','Each nest adds one row and 21 damage. Three dragons interrupt.',{rows:4,crush:true})]},
{ name:'Venom',role:'Cộng sinh',en:'Lethal protector',hp:168,world:4,color:0xf3f6ff,accent:0x10101a,res:0,boss:338,at:7560,
 trait:['Hai ý chí','Quất trúng và vồ theo dấu tích Đói. Dùng E hoặc R để tiêu.','Hunger','Lash and pounce on marks to build Hunger. Spend it on E or R.'],
 attack:['Tendril Snare','Bẫy tua ký sinh','Tua ký sinh nhắm làn bạn đang đứng nếu thiếu Rune.','Tendrils target your lane unless it holds a rune.'],
 skills:[
 power('Tendril Lash','Lash',2.5,35,0,'lash','Tua săn mồi','Tua','Vươn tua xuyên hai hàng và tạo điểm neo trong 5 giây.','Lash two rows and anchor for 5s.',{rows:2}),
 power('Regeneration','Mend',7.5,0,0,'mend','Tái tạo cộng sinh','Tái tạo','Hồi 12 HP, tạo 12 khiên. Dùng một Đói để hồi 26 HP và tạo 27 khiên.','Heal 12 and shield 12. Spend one Hunger for 26 HP and 27 shield.',{heal:26,guard:12,time:2}),
 power('Predator Pounce','Pounce',4.9,26,0,'pounce','Vồ theo điểm neo','Vồ','Vồ theo điểm neo tăng 18 sát thương và quét thêm một hàng.','Pounce on an anchor for +18 and an extra row.',{dash:1.4}),
 power('We Are Venom','Devour',11.8,85,0,'jaws','Chúng ta là Venom','Nuốt','Mỗi Đói tăng 15 sát thương, hồi 7 HP và quét thêm một hàng.','Each Hunger adds 15 damage, 7 HP and one row.',{rows:3,crush:true})]},
{ name:'Spider-Man',role:'Iron Spider',en:'Iron Spider',hp:118,world:5,color:0xf5fbff,accent:0x86cfff,res:2,boss:285,at:8170,
 trait:['Đà con lắc','Né chuẩn hoặc đổi làn khi đu để tích Đà. Mất máu sẽ mất Đà.','Air combo','Perfect dodges and aerial lane changes build Momentum. Taking damage resets it.'],
 attack:['Web Trap','Bẫy tơ','Mạng tơ vàng phủ hai làn cách lượt. Nhìn tâm lưới để né.','Twin webs alternate with single shots. Watch the web centers.'],
 skills:[
 power('Web Shooters','Web',2,26,0,'web','Tơ liên kết','Tơ','Giăng tơ hai hàng, làm chậm và đánh dấu điểm đu.','Web two rows, slow and mark an anchor.',{slow:.8}),
 power('Spider-Sense','Sense',5.8,0,2,'sense','Giác quan nhện','Cảm ứng','Báo trước làn an toàn và né đòn. Né chuẩn hồi ngay Q.','Preview safe lanes and evade. Perfect dodges reset Q.',{dash:1.5,slow:2}),
 power('Web Swing','Swing',4.8,18,0,'swing','Đu tơ đổi trục','Đu tơ','Đu trong 2,1 giây. Có điểm neo tăng 15 sát thương.','Swing for 2.1s. Anchors add 15 damage.',{fly:2.1}),
 power('Iron Spider','Waldos',10.5,80,0,'waldo','Giáp Iron Spider','Chân máy','Mỗi Đà thêm 16 sát thương và một hàng. Đang đu sẽ hồi Q.','Each Momentum adds 16 damage and one row. Midair casts reset Q.',{rows:3})]}]

night.push({
 name:'Magneto',role:'Bậc thầy từ trường',en:'Master of Magnetism',hp:136,world:3,color:0xe435ff,accent:0xdce4f4,res:2,boss:362,at:8800,
 trait:['Cộng hưởng từ','Tích tối đa 3 mảnh thép từ Q trúng đích, E đỡ đòn và Rune hút khi bay. Q dùng lực của thép, R tiêu toàn bộ.','Magnetic Resonance','Gather up to three shards from Q hits, E blocks and airborne rune pickups. Q scales with metal and R spends it.'],
 attack:['Polarity Shift','Đảo cực','Tránh các vòng từ tím. Sau mỗi đòn đơn là một đòn khóa hai làn.','Avoid the violet magnetic rings. Single attacks alternate with double attacks.'],
 skills:[
 power('Railgun','Railgun',2.3,44,2,'scrap','Pháo điện từ','Pháo từ','Xuyên 2 hàng, gây 44 + 6 mỗi mảnh. Trúng địch thu 1 mảnh. Khi bay xuyên giáp và thêm 1 hàng.','Pierce two rows for 44 + 6 per shard. Gain one shard on hit. In flight, ignore armor and pierce a third row.',{rows:2}),
 power('Dipole Cage','Cage',5.8,32,2,'bubble','Lồng từ lưỡng cực','Lồng từ','Trói 2 hàng trong 1,8 giây, gây 32 sát thương và ngắt boss. Tạo 48 khiên trong 3 giây. Mỗi lần đỡ thu 1 mảnh.','Bind two rows for 1.8s, deal 32 and interrupt the boss. Shield 48 for 3s. Gain a shard per block.',{rows:2,guard:48,time:3}),
 power('Induction Flight','Induction',5.6,0,2,'levitate','Phi hành cảm ứng','Cảm ứng','Bay 3,6 giây, hút Rune cả 3 làn. Mỗi Rune tích 1 mảnh và giảm hồi Q 0,45 giây.','Fly for 3.6s and attract runes across all lanes. Each rune adds a shard and cuts 0.45s from Q.',{fly:3.6}),
 power('Geomagnetic Collapse','Collapse',11,108,2,'emp','Địa từ sụp đổ','Sụp đổ','Ép thép cả 3 làn, gây 108 + 22 mỗi mảnh và làm chậm 2 giây. Tiêu hết thép, nén thêm 2 lần, mỗi lần 28 + 8 mỗi mảnh. Ngắt giáp máy 2 giây.','Crush all lanes for 108 + 22 per shard and slow for 2s. Spend all shards for two pulses of 28 + 8 per shard. Interrupt armored machines for 2s.',{rows:2,slow:2})]
},{
 name:'Wolverine',role:'Người Sói',en:'Weapon X',hp:158,world:1,color:0xe1f3ff,accent:0xff9129,res:0,boss:324,at:9460,
 trait:['Bản năng săn đuổi','Sau 3 giây không mất máu, tự hồi 2 HP mỗi giây.','Regeneration','After 3s without damage, heal 2 HP per second.'],
 attack:['Claw Ambush','Vuốt phục kích','Ba vệt cào nhắm làn hiện tại nếu bạn rời đường Rune. Đổi làn sau khi thấy dấu.','Three claw marks track your lane off the rune trail. Dodge once marked.'],
 skills:[
 power('Adamantium Claws','Claws',2.2,32,0,'snikt','Vuốt adamantium','Vuốt','Rạch giáp 5 giây. Trong cuồng nộ, nối Q cách 1,1 giây để tăng sát thương.','Mark for 5s. During Rage chain Q every 1.1s for extra damage.'),
 power('Healing Factor','Heal',8,0,0,'factor','Tự lành cấp tốc','Tự lành','Hồi 7 HP mỗi giây trong 4 giây. Mất máu sẽ ngắt hồi nhanh.','Heal 7 HP per second for 4s. Damage interrupts healing.'),
 power('Feral Leap','Leap',4.8,25,0,'feral','Cú vồ hoang dã','Vồ','Vồ theo dấu, tăng 22 sát thương và làm mới Q.','Leap onto a mark for +22 and refresh Q.',{dash:1.3}),
 power('Berserker Rage','Rage',12,76,0,'rage','Cuồng nộ thú tính','Cuồng nộ','Cuồng nộ 4 giây, làm mới Q và tăng 24 sát thương khi có dấu.','Rage for 4s, reset Q and gain +24 on marked enemies.',{rows:3})]
})

night.push({
 name:'Loki',role:'Thần lừa lọc',en:'God of Mischief',hp:119,world:0,color:0x24eca0,accent:0xffe68f,res:1,boss:322,at:10160,
 trait:['Lời nói dối hoàn hảo','Ảo ảnh đỡ đòn ghi lại lực đánh cho lần dùng R kế tiếp.','Deception','Intercepted hits are stored for your next R.'],
 attack:['Illusory Knives','Phi đao ảo ảnh','Né cặp dao lục. Cứ ba lượt Loki sẽ đánh hai làn.','Dodge the green blades. Every third volley targets two lanes.'],
 skills:[
 power('Mirror Daggers','Daggers',2.4,32,1,'knives','Song đao ảo thuật','Song đao','Ném dao qua hai hàng. Mỗi ảo ảnh thêm 9 sát thương.','Hit two rows for +9 per double.',{rows:2}),
 power('Doppelgänger','Mirage',7.5,0,1,'mirage','Thế thân','Thế thân','Tạo hai ảo ảnh trong 5 giây. Mỗi ảnh chặn một đòn.','Create two doubles for 5s. Each intercepts one hit.'),
 power('Trickster’s Step','Blink',5.6,18,1,'trick','Tráo vai','Biến ảnh','Đổi chỗ với ảnh cũ hoặc tới làn an toàn nếu cùng làn.','Swap with your double or blink to safety if in the same lane.',{dash:1.15}),
 power('God of Stories','Stories',12,85,3,'weave','Thần kể chuyện','Thời gian','Dừng thời gian 1,5 giây. Thêm lực đòn đã ghi và 20 mỗi ảnh.','Freeze for 1.5s. Replay stored damage plus 20 per double.',{rows:3,crush:true})]
},{
 name:'Ultron',role:'Trí tuệ nhân tạo',en:'Machine Overlord',hp:156,world:5,color:0xf41936,accent:0xff8839,res:2,boss:358,at:10860,
 trait:['Ý thức phân tán','Q và F tạo drone. Nếu còn drone, thoát chết một lần mỗi trận với 32 HP.','Distributed Mind','Q and F deploy drones. With a drone survive one lethal hit per run at 32 HP.'],
 attack:['Execution Array','Lưới hủy diệt','Tránh các khẩu pháo đỏ. Hai làn cùng khai hỏa sau mỗi đợt đơn.','Evade the red cannons. Single shots alternate with paired barrages.'],
 skills:[
 power('Concussion Beams','Beams',2.35,34,2,'twin','Tia chấn động','Song tia','Bắn hai hàng. Có hai drone sẽ bắn thêm một hàng.','Hit two rows or three with two drones.',{rows:2}),
 power('Molecular Repair','Rebuild',7.4,0,2,'rebuild','Tái cấu trúc','Sửa chữa','Tạo 26 khiên. Thu một drone để hồi 18 HP.','Gain 26 shield. Recover one drone for 18 HP.',{guard:26,time:3}),
 power('Gravitic Flight','Lift',6.1,19,2,'grav','Bay phản trọng lực','Cất cánh','Bay 2,6 giây, thả thêm một drone, tối đa ba.','Fly 2.6s and deploy one drone, up to three.',{fly:2.6}),
 power('Ultron Imperative','Swarm',11.8,86,2,'swarm','Mệnh lệnh Ultron','Bầy máy','Chạm để thêm 13 sát thương mỗi drone. Giữ 0,35 giây để hủy chúng, thêm 28 mỗi máy.','Tap for +13 per drone. Hold 0.35s to sacrifice all for +28 each.',{rows:3,crush:true})]
},{
 name:'Sentry',role:'Hộ vệ Hoàng Kim',en:'Golden Guardian',hp:165,world:2,color:0xffda65,accent:0xfffae6,res:2,boss:390,at:11520,
 trait:['Triệu mặt trời','Giảm 35% sát thương. Đỡ chuẩn tích tối đa ba điểm Ổn định.','Million Exploding Suns','Take 35% less damage. Perfect blocks store up to three Stability.'],
 voidTrait:['Ranh giới kiểm soát','Q, E, F tiêu một điểm. Cạn điểm sẽ buộc trở về mà không hồi máu.','Living Void','Basic casts cost one point. At zero return without healing.'],
 attack:['Void Eclipse','Nhật Thực Hư Vô','Tránh tia mặt trời chói lòa và làn sóng bóng đêm nuốt chửng hai làn.','Avoid blinding solar flares and twin lanes of Void darkness.'],
 skills:[
  power('Solar Beam','Solar',2.3,42,2,'solarBeam','Quang tuyến mặt trời','Mặt trời','Chiếu tia xuyên hai hàng, đánh dấu điểm sáng trong 5 giây.','Pierce two rows and mark a light point for 5s.',{rows:2}),
  power('Molecular Reconstruction','Rebuild',5.5,0,2,'reconstruct','Tái cấu trúc phân tử','Phân tử','Hồi 18 HP và tạo 45 khiên trong 3,5 giây.','Restore 18 HP and gain 45 shield for 3.5s.',{heal:18,guard:45,time:3.5}),
  power('Hypersonic Flight','Flight',4.8,28,2,'supersonic','Bứt tốc siêu thanh','Siêu thanh','Bay 2,3 giây. Xuyên điểm sáng thêm một hàng và 24 sát thương.','Fly 2.3s. Marked targets grant an extra row and +24.',{fly:2.3}),
  power('Unleash the Void','The Void',1.5,92,3,'voidShift','Giải phóng The Void','Hóa Quỷ','Chuyển sang The Void với bốn điểm cộng phần tích trữ. Làm mới Q/E/F.','Enter The Void with four points plus stored Stability. Reset Q/E/F.',{rows:3,crush:true,transform:true})
 ],
 voidSkills:[
  power('Void Touch','Void Hand',2.1,52,3,'voidHand','Bàn tay Hư Vô','Bóng đêm','Ép quái thành bóng, hồi 3 HP mỗi mục tiêu và tạo vết rạn.','Erase enemies for 3 HP each and mark a fracture.',{rows:3,crush:true,shadowErase:true}),
  power('Infini-Tendrils','Tendrils',5,38,3,'tendrils','Xúc tu vô tận','Xúc tu','Đan khiên 34 điểm. Có vết rạn thêm 16 khiên và một hàng.','Gain 34 shield. Fractures grant 16 more and one row.',{rows:2,guard:34,time:3,crush:true,shadowErase:true}),
  power('Shadow Rift','Rift',4.5,32,3,'shadowRift','Khe nứt bóng tối','Khe nứt','Lướt 2 giây, phá vết rạn để thêm 26 sát thương.','Dash for 2s. Shatter a fracture for +26 damage.',{rows:2,fly:2,slow:1.8,crush:true,shadowErase:true}),
  power('Dawn of a Million Suns','Sentry',12,88,2,'solarDawn','Bình minh triệu mặt trời','Bình minh','Trở về Sentry, hồi 14 HP cộng 5 mỗi điểm còn lại, làm mới Q/E/F.','Return, heal 14 plus 5 per point left and reset Q/E/F.',{rows:3,crush:true,heal:26,transform:true})
 ]
})
