import {L} from './locale.js'
import {icon} from './arsenal.js'

const STORAGE_KEY='cf.chronicle.ach.1'
const CATS=[
 ['all','Tất cả','All'],
 ['combat','Chiến đấu','Combat'],
 ['reflex','Phản xạ','Reflex'],
 ['mastery','Chinh phục','Mastery'],
 ['rivalry','Đối đầu','Rivalry'],
 ['lore','Bản sắc','Hero Lore'],
 ['secret','Kỳ tích','Feats']
]

export const ACHIEVEMENTS=[
 // === MASTERY & JOURNEY ===
 {id:'seed',cat:'mastery',tier:'bronze',fx:'portal',target:1,read:s=>s.runs,
  nameVI:'Bước Chân Đầu Tiên',nameEN:'First Step into the Nexus',titleVI:'Hạt Giống Hư Vô',titleEN:'Seed of the Nexus',
  descVI:'Hoàn thành lượt chạy Vô hạn đầu tiên.',descEN:'Complete your first Endless run.'},
 {id:'dist_1200',cat:'mastery',tier:'bronze',fx:'flight',target:1200,read:s=>s.bestMeters,
  nameVI:'Vượt Bão Tố',nameEN:'Outrun the Storm',titleVI:'Mũi Tên Ánh Sáng',titleEN:'Sonic Vanguard',
  descVI:'Chạy vượt mốc 1.200 m trong chế độ Vô hạn.',descEN:'Pass 1,200 m in Endless mode.'},
 {id:'dist_3600',cat:'mastery',tier:'gold',fx:'star',target:3600,read:s=>s.bestMeters,
  nameVI:'Chân Trời Vô Tận',nameEN:'Beyond the Eclipse',titleVI:'Người Vượt Chân Trời',titleEN:'Horizon Breaker',
  descVI:'Chạy vượt mốc 3.600 m trong chế độ Vô hạn.',descEN:'Pass 3,600 m in Endless mode.'},
 {id:'chain_24',cat:'mastery',tier:'silver',fx:'chain',target:24,read:s=>s.bestChain,
  nameVI:'Nhịp Điệu Vĩnh Hằng',nameEN:'Unbroken Thread',titleVI:'Chuỗi Vĩnh Hằng',titleEN:'Infinite Weave',
  descVI:'Đạt chuỗi 24 Rune liên tiếp trong một ván.',descEN:'Reach a 24-rune chain in a single run.'},
 {id:'chain_48',cat:'mastery',tier:'gold',fx:'magic',target:48,read:s=>s.bestChain,
  nameVI:'Thợ Dệt Cổ Ngữ',nameEN:'Architect of Runes',titleVI:'Kẻ Săn Cổ Ngữ',titleEN:'Runesmith Prime',
  descVI:'Đạt chuỗi 48 Rune liên tiếp không gãy.',descEN:'Reach a 48-rune chain without breaking.'},
 {id:'chain_64',cat:'mastery',tier:'cosmic',fx:'mirror',target:64,read:s=>s.bestChain,
  nameVI:'Mạch Cổ Ngữ Vô Song',nameEN:'Grand Rune Symphony',titleVI:'Vũ Điệu Cổ Ngữ',titleEN:'Eternal Runeweaver',
  descVI:'Chạm mốc chuỗi 64 Rune bằng sức mạnh Thánh vật.',descEN:'Reach a 64-rune chain with Blessing synergy.'},
 {id:'realms_10',cat:'mastery',tier:'gold',fx:'portal',target:10,read:s=>s.realms.length,
  nameVI:'Lữ Khách Thập Cảnh',nameEN:'Ten-Realm Nomad',titleVI:'Bậc Thầy Thập Cảnh',titleEN:'Realm Walker',
  descVI:'Đặt chân qua cả 10 vùng đất của Nexus.',descEN:'Step foot in all 10 Nexus realms.'},
 {id:'heroes_10',cat:'mastery',tier:'gold',fx:'mend',target:10,read:s=>s.heroes.length,
  nameVI:'Triệu Hồi Sư Vĩ Đại',nameEN:'Champion Caller',titleVI:'Kẻ Thức Tỉnh Đa Vũ Trụ',titleEN:'Nexus Chosen',
  descVI:'Trực tiếp tham chiến với ít nhất 10 tướng khác nhau.',descEN:'Play combat runs with at least 10 different heroes.'},
 {id:'heroes_21',cat:'mastery',tier:'cosmic',fx:'weave',target:21,read:s=>s.heroes.length,
  nameVI:'Hội Tụ Toàn Roster',nameEN:'Full Assembly',titleVI:'Vương Miện 21 Anh Hùng',titleEN:'Architect of the Cast',
  descVI:'Mang đủ cả 21 vị tướng bước vào chiến trường.',descEN:'Take all 21 heroes into live combat.'},
 {id:'heroes_won_12',cat:'mastery',tier:'obsidian',fx:'quake',target:12,read:s=>s.heroesWon.length,
  nameVI:'Thập Nhị Chiến Tướng',nameEN:'Twelve Champions Proven',titleVI:'Tổng Chỉ Huy Đa Vũ Trụ',titleEN:'Commander of Nexus',
  descVI:'Dùng 12 tướng khác nhau tự tay hạ ít nhất một Boss.',descEN:'Defeat at least one Boss using 12 different heroes.'},
 {id:'relics_3',cat:'mastery',tier:'silver',fx:'reconstruct',target:3,read:s=>s.maxRelics,
  nameVI:'Kho Báu Thánh Vật',nameEN:'Relic Collector',titleVI:'Kẻ Nắm Thánh Vật',titleEN:'Relic Bearer',
  descVI:'Sở hữu cùng lúc 3 Thánh vật Cường hóa trong một ván.',descEN:'Hold 3 Roguelite Blessings in a single run.'},
 {id:'relics_5',cat:'mastery',tier:'obsidian',fx:'stones',target:5,read:s=>s.maxRelics,
  nameVI:'Đế Quốc Thánh Vật',nameEN:'Pantheon Vault',titleVI:'Đế Vương Thánh Vật',titleEN:'Vault Sovereign',
  descVI:'Tích lũy cùng lúc 5 Thánh vật khác nhau trong một ván.',descEN:'Carry 5 distinct Blessings in one run.'},
 {id:'overdrive_casts',cat:'mastery',tier:'gold',fx:'ray',target:35,read:s=>s.bestCastsRun,
  nameVI:'Cơn Mưa Kỹ Năng',nameEN:'Arcane Tempest',titleVI:'Bão Tố Năng Lượng',titleEN:'Spellweaver Supreme',
  descVI:'Tung tổng cộng 35 kỹ năng Q/E/F/R trong cùng một ván.',descEN:'Cast 35 skills (Q/E/F/R) in a single run.'},

 // === COMBAT & BOSS GAUNTLET ===
 {id:'first_blood',cat:'combat',tier:'bronze',fx:'slash',target:1,read:s=>s.kills,
  nameVI:'Kẻ Hạ Boss',nameEN:'Challenger Fall',titleVI:'Thợ Săn Nhật Thực',titleEN:'Eclipse Slayer',
  descVI:'Hạ gục bất kỳ Boss đầu tiên.',descEN:'Defeat your first Boss.'},
 {id:'kills_15',cat:'combat',tier:'silver',fx:'slam',target:15,read:s=>s.kills,
  nameVI:'Sát Thần Bách Chiến',nameEN:'Relentless Conqueror',titleVI:'Vô Song Bách Chiến',titleEN:'Grand Marshal',
  descVI:'Hạ gục tổng cộng 15 Boss.',descEN:'Defeat 15 bosses total.'},
 {id:'kills_50',cat:'combat',tier:'obsidian',fx:'doom',target:50,read:s=>s.kills,
  nameVI:'Ác Mộng Đa Vũ Trụ',nameEN:'Multiversal Dread',titleVI:'Ác Mộng Thần Thánh',titleEN:'Godkiller',
  descVI:'Hạ gục tổng cộng 50 Boss.',descEN:'Defeat 50 bosses total.'},
 {id:'phase2_slayer',cat:'combat',tier:'silver',fx:'blaze',target:5,read:s=>s.bossPhase2Kills,
  nameVI:'Phá Tan Cuồng Nộ',nameEN:'Breaker of Wrath',titleVI:'Kẻ Dập Cuồng Nộ',titleEN:'Fury Quencher',
  descVI:'Kết liễu 5 Boss đã bước vào Giai đoạn 2 (<50% HP).',descEN:'Defeat 5 Enraged Phase-2 bosses.'},
 {id:'practice_5',cat:'combat',tier:'silver',fx:'disc',target:5,read:s=>s.practiceWins.length,
  nameVI:'Chiến Thuật Gia',nameEN:'Arena Tactician',titleVI:'Bậc Thầy Đấu Tập',titleEN:'Supreme Tactician',
  descVI:'Thắng Đấu tập trước 5 Boss khác nhau.',descEN:'Win Boss Practice against 5 distinct bosses.'},
 {id:'practice_21',cat:'combat',tier:'cosmic',fx:'stones',target:21,read:s=>s.practiceWins.length,
  nameVI:'Chinh Phục Toàn Roster',nameEN:'Dominion Over All',titleVI:'Chinh Phục Cả Vũ Trụ',titleEN:'Omega Conqueror',
  descVI:'Đánh bại toàn bộ 21 Boss trong chế độ Đấu tập.',descEN:'Defeat all 21 distinct bosses in Practice mode.'},
 {id:'rush_win',cat:'combat',tier:'gold',fx:'blade',target:1,read:s=>s.rushWins,
  nameVI:'Chiến Thần Liên Hoàn',nameEN:'Boss Rush Champion',titleVI:'Kỵ Sĩ Tận Thế',titleEN:'Rush Sovereign',
  descVI:'Hoàn thành trọn vẹn chế độ Đấu Liên Hoàn (5 Boss).',descEN:'Complete Boss Rush mode (5 consecutive bosses).'},
 {id:'rush_3',cat:'combat',tier:'obsidian',fx:'dragon',target:3,read:s=>s.rushWins,
  nameVI:'Bá Chủ Đấu Liên Hoàn',nameEN:'Gauntlet Overlord',titleVI:'Ác Mộng Liên Hoàn',titleEN:'Gauntlet Immortal',
  descVI:'Phá đảo hoàn chỉnh chế độ Boss Rush 3 lần.',descEN:'Clear Boss Rush mode 3 times.'},

 // === REFLEX & TRACK SKILLS ===
 {id:'perfect_1',cat:'reflex',tier:'bronze',fx:'trick',target:1,read:s=>s.perfectDodges,
  nameVI:'Lưỡi Dao Khoảnh Khắc',nameEN:'Razor Timing',titleVI:'Kẻ Đùa Tử Thần',titleEN:'Edge Dancer',
  descVI:'Thực hiện 1 lần Né Sát Nút hoặc Phản Đòn Hoàn Hảo.',descEN:'Pull off a Perfect Dodge or Perfect Guard.'},
 {id:'perfect_5',cat:'reflex',tier:'silver',fx:'sense',target:5,read:s=>s.bestPerfectRun,
  nameVI:'Vũ Điệu Giữa Hai Lằn Đạn',nameEN:'Between the Strikes',titleVI:'Vũ Công Không Gian',titleEN:'Phantom Dancer',
  descVI:'Đạt 5 lần Né / Phản Hoàn Hảo trong một ván.',descEN:'Land 5 Perfect Dodges or Guards in a single run.'},
 {id:'perfect_10',cat:'reflex',tier:'cosmic',fx:'voidShift',target:10,read:s=>s.bestPerfectRun,
  nameVI:'Không Thể Chạm Tới',nameEN:'Shadow in Motion',titleVI:'Bóng Ma Thời Không',titleEN:'Untouchable Phantom',
  descVI:'Đạt 10 lần Né / Phản Hoàn Hảo trong cùng một ván.',descEN:'Reach 10 Perfect Dodges or Guards in one run.'},
 {id:'perfect_30',cat:'reflex',tier:'gold',fx:'flight',target:30,read:s=>s.perfectDodges,
  nameVI:'Phản Xạ Siêu Phàm',nameEN:'Transcendent Reflex',titleVI:'Bậc Thầy Phản Xạ',titleEN:'Lord of the Blink',
  descVI:'Tích lũy 30 lần Né / Phản Hoàn Hảo.',descEN:'Reach 30 lifetime Perfect Dodges or Guards.'},
 {id:'perfect_guard_10',cat:'reflex',tier:'gold',fx:'guard',target:10,read:s=>s.perfectGuards,
  nameVI:'Bức Tường Phản Công',nameEN:'Iron Riposte',titleVI:'Thiên Thuẫn Bất Hoại',titleEN:'Aegis Bastion',
  descVI:'Thực hiện 10 lần Phản Đòn Hoàn Hảo bằng chiêu Khiên.',descEN:'Pull off 10 lifetime Perfect Guards with shields.'},
 {id:'gold_10',cat:'reflex',tier:'silver',fx:'nova',target:10,read:s=>s.goldOrbs,
  nameVI:'Thợ Săn Tinh Cầu Vàng',nameEN:'Overcharge Seeker',titleVI:'Chủ Nhân Ánh Kim',titleEN:'Solar Alchemist',
  descVI:'Thu thập 10 Tinh cầu Quá tải (Rune Vàng).',descEN:'Collect 10 Golden Overcharge Orbs.'},
 {id:'surge_12',cat:'reflex',tier:'silver',fx:'supersonic',target:12,read:s=>s.surgeGates,
  nameVI:'Xé Gió Siêu Thanh',nameEN:'Warp Rider',titleVI:'Kỵ Sĩ Siêu Tốc',titleEN:'Slipstream Ace',
  descVI:'Xuyên qua 12 Cổng Tăng Tốc trên đường chạy.',descEN:'Fly through 12 Surge Speed Gates.'},
 {id:'surge_slayer',cat:'reflex',tier:'gold',fx:'rush',target:1,read:s=>s.surgeBossKills,
  nameVI:'Xung Kích Kết Liễu',nameEN:'Velocity Finisher',titleVI:'Tia Chớp Kết Liễu',titleEN:'Slipstream Slayer',
  descVI:'Hạ gục một Boss trong lúc hiệu ứng Cổng Tăng Tốc đang kích hoạt.',descEN:'Defeat a Boss while Surge Speed boost is active.'},

 // === ICONIC RIVALRIES ===
 {id:'mirror_match',cat:'rivalry',tier:'gold',fx:'twin',target:1,read:s=>s.mirrorWins,
  nameVI:'Gương Mặt Trong Bóng Tối',nameEN:'Reflection of Crownfall',titleVI:'Bản Thể Tối Thượng',titleEN:'Prime Variant',
  descVI:'Chiến thắng chính phiên bản Boss trùng tướng với bạn.',descEN:'Defeat the Boss matching your own hero.'},
 {id:'civil_clash',cat:'rivalry',tier:'silver',fx:'disc',target:1,read:s=>s.feats.includes('civil_clash')?1:0,
  nameVI:'Lá Chắn Và Lò Phản Ứng',nameEN:'Shield Meets Reactor',titleVI:'Cựu Chiến Binh Tối Cao',titleEN:'Vanguard of Iron',
  descVI:'Dùng Captain America hạ Iron Man hoặc ngược lại.',descEN:'Defeat Iron Man as Captain America, or vice versa.'},
 {id:'asgard_feud',cat:'rivalry',tier:'gold',fx:'hammer',target:1,read:s=>s.feats.includes('asgard_feud')?1:0,
  nameVI:'Sấm Sét Và Lưỡi Dao Lừa Lọc',nameEN:'Blood of Asgard',titleVI:'Chủ Nhân Cửu Giới',titleEN:'Heir of Asgard',
  descVI:'Dùng Thor đánh bại Loki hoặc dùng Loki lật đổ Thor.',descEN:'Defeat Loki as Thor, or Thor as Loki.'},
 {id:'king_slayer_knull',cat:'rivalry',tier:'cosmic',fx:'jaws',target:1,read:s=>s.feats.includes('king_slayer_knull')?1:0,
  nameVI:'Hủy Diệt Vua Bóng Đêm',nameEN:'End of All-Black',titleVI:'Kẻ Xé Hắc Ám',titleEN:'Abyss Breaker',
  descVI:'Dùng Venom hoặc Spider-Man đánh bại Knull.',descEN:'Defeat Knull as Venom or Spider-Man.'},
 {id:'mag_vs_stark',cat:'rivalry',tier:'gold',fx:'emp',target:1,read:s=>s.feats.includes('mag_vs_stark')?1:0,
  nameVI:'Từ Trường Bẻ Gãy Thép',nameEN:'Crumpled Alloy',titleVI:'Kẻ Bẻ Cong Kim Loại',titleEN:'Master of Polarity',
  descVI:'Dùng Magneto đánh bại Iron Man, Iron Colossus hoặc Ultron.',descEN:'Defeat Iron Man, Iron Colossus, or Ultron as Magneto.'},
 {id:'sorcerer_duel',cat:'rivalry',tier:'gold',fx:'magic',target:1,read:s=>s.feats.includes('sorcerer_duel')?1:0,
  nameVI:'Thần Chú Và Khoa Học Hắc Ám',nameEN:'Triumph & Torment',titleVI:'Pháp Sư Tối Thượng',titleEN:'Sorcerer Supreme',
  descVI:'Cuộc đối đầu đỉnh cao: Doctor Strange hạ Doctor Doom hoặc ngược lại.',descEN:'Defeat Doctor Doom as Doctor Strange, or vice versa.'},
 {id:'thanos_vs_sentry',cat:'rivalry',tier:'cosmic',fx:'solarBeam',target:1,read:s=>s.feats.includes('thanos_vs_sentry')?1:0,
  nameVI:'Triệu Mặt Trời Đối Vô Cực',nameEN:'Supernova Over Infinity',titleVI:'Ngọn Đuốc Triệu Mặt Trời',titleEN:'Golden Supernova',
  descVI:'Dùng Sentry / The Void đánh bại Thanos.',descEN:'Defeat Thanos as Sentry / The Void.'},
 {id:'wolv_vs_hulk',cat:'rivalry',tier:'gold',fx:'snikt',target:1,read:s=>s.feats.includes('wolv_vs_hulk')?1:0,
  nameVI:'Móng Vuốt Chọi Gamma',nameEN:'Claws Against Gamma',titleVI:'Weapon X Bất Khuất',titleEN:'Adamantium Heart',
  descVI:'Dùng Wolverine chiến thắng Boss Hulk.',descEN:'Defeat Boss Hulk as Wolverine.'},
 {id:'doom_fallen',cat:'rivalry',tier:'silver',fx:'laser',target:1,read:s=>s.feats.includes('doom_fallen')?1:0,
  nameVI:'Lật Đổ Ngai Lục Bảo',nameEN:'Fall of Latveria',titleVI:'Kẻ Hạ Bệ Latveria',titleEN:'Doombreaker',
  descVI:'Đánh bại Boss Doctor Doom bằng một vị tướng khác.',descEN:'Defeat Boss Doctor Doom as another hero.'},

 // === HERO LORE & SIGNATURE MECHANICS ===
 {id:'doom_legion',cat:'lore',tier:'gold',fx:'bots',target:3,read:s=>s.doomLegionsRun,
  nameVI:'Chúa Tể Latveria',nameEN:'Monarch of Latveria',titleVI:'Bàn Tay Lục Bảo',titleEN:'Lord of Latveria',
  descVI:'Triệu hồi Quân đoàn Doombot 3 lần trong một ván bằng Doctor Doom.',descEN:'Summon Doombot Legion 3 times in one run as Doctor Doom.'},
 {id:'doom_decoy',cat:'lore',tier:'silver',fx:'doom',target:8,read:s=>s.doomBotBlocks,
  nameVI:'Kế Kim Thiền Thoát Xác',nameEN:'Orbital Decoys',titleVI:'Quân Vương Độc Tôn',titleEN:'Sovereign of Latveria',
  descVI:'Để các Doombot đỡ hộ 8 đòn ngắm đỏ thay cho Doctor Doom.',descEN:'Have Doombots intercept 8 locked strikes for Doctor Doom.'},
 {id:'void_erase',cat:'lore',tier:'obsidian',fx:'voidHand',target:12,read:s=>s.voidErased,
  nameVI:'Thực Thể Hư Vô',nameEN:'Abyss Incarnate',titleVI:'Nữ Hoàng Hư Không',titleEN:'Voice of the Void',
  descVI:'Dùng The Void xóa tan 12 chướng ngại/quái thành bóng đen.',descEN:'Erase 12 hazards or enemies into shadows as The Void.'},
 {id:'thanos_cycle',cat:'lore',tier:'gold',fx:'stones',target:1,read:s=>s.thanosCycles,
  nameVI:'Đủ Sáu Viên Đá',nameEN:'All Six Stones',titleVI:'Đấng Toàn Năng',titleEN:'Wielder of Eternity',
  descVI:'Kích hoạt đủ 6 viên Đá Vô Cực trong một ván bằng Thanos.',descEN:'Activate all 6 Infinity Stones in one run as Thanos.'},
 {id:'ghost_kill',cat:'lore',tier:'silver',fx:'cycle',target:1,read:s=>s.ghostKills,
  nameVI:'Ngọn Lửa Báo Thù',nameEN:'Spirit on Wheels',titleVI:'Tử Thần Xa Lộ',titleEN:'Ghost of the Freeway',
  descVI:'Hạ gục một Boss khi đang dùng Ghost Rider.',descEN:'Defeat a Boss as Ghost Rider.'},
 {id:'hulk_fury',cat:'lore',tier:'silver',fx:'quake',target:1,read:s=>s.lowHpHulkKills,
  nameVI:'Càng Đau Càng Mạnh',nameEN:'Worldbreaker Unleashed',titleVI:'Cơn Thịnh Nộ Vô Tận',titleEN:'Worldbreaker',
  descVI:'Hạ một Boss bằng Hulk khi máu dưới 55%.',descEN:'Defeat a Boss as Hulk while below 55% HP.'},
 {id:'moon_full',cat:'lore',tier:'gold',fx:'khonshu',target:3,read:s=>s.moonFullCasts,
  nameVI:'Ánh Trăng Khonshu',nameEN:'Crescent Avatar',titleVI:'Hiện Thân Khonshu',titleEN:'Avatar of Khonshu',
  descVI:'Dùng chiêu cuối Quyền Khonshu đủ 3 pha Trăng Tròn 3 lần (Moon Knight).',descEN:'Cast Fist of Khonshu at 3 Moon phases 3 times as Moon Knight.'},
 {id:'ultron_backup',cat:'lore',tier:'gold',fx:'rebuild',target:1,read:s=>s.ultronBackups,
  nameVI:'Dây Chuyền Bất Tử',nameEN:'Singularity Protocol',titleVI:'Trí Tuệ Bất Tử',titleEN:'Machine Eternal',
  descVI:'Kích hoạt chuyển ý thức dự phòng sang drone khi gặp đòn chí mạng (Ultron).',descEN:'Survive lethal damage via a drone backup as Ultron.'},
 {id:'loki_decoys',cat:'lore',tier:'silver',fx:'mirage',target:5,read:s=>s.lokiDecoys,
  nameVI:'Ảo Ảnh Thế Thân',nameEN:'Trick of Light',titleVI:'Bậc Thầy Dối Trá',titleEN:'Master of Illusions',
  descVI:'Dùng Ảo ảnh Loki thế mạng đỡ hộ 5 đòn tấn công.',descEN:'Intercept 5 hits using Loki’s Doppelgänger doubles.'},
 {id:'spidey_reset',cat:'lore',tier:'silver',fx:'swing',target:3,read:s=>s.spideyAirResets,
  nameVI:'Đu Tơ Không Chạm Đất',nameEN:'Aerial Webmaster',titleVI:'Tia Chớp Tơ Nhện',titleEN:'Web-Swinging Ace',
  descVI:'Tung Iron Spider (R) giữa lúc đu tơ để làm mới chiêu Q 3 lần.',descEN:'Cast Iron Spider mid-swing to reset Web Shooters 3 times.'},
 {id:'panther_nuke',cat:'lore',tier:'silver',fx:'nova',target:1,read:s=>s.pantherFullNukes,
  nameVI:'Giải Phóng Vibranium',nameEN:'Bast’s Judgment',titleVI:'Báo Đen Wakanda',titleEN:'King of Wakanda',
  descVI:'Tích từ 28 Động năng trở lên rồi xả Bùng nổ (R) bằng Black Panther.',descEN:'Store 28+ Kinetic energy and unleash Kinetic Release as Black Panther.'},

 // === HIDDEN & CLUTCH FEATS ===
 {id:'no_hit_boss',cat:'secret',tier:'gold',fx:'guard',target:1,read:s=>s.noHitBossKills,
  nameVI:'Mình Đồng Da Sắt',nameEN:'Flawless Duelist',titleVI:'Bất Tử Không Tì Vết',titleEN:'Untouchable Sovereign',
  descVI:'Hạ gục một Boss mà không bị trừ bất kỳ giọt máu nào.',descEN:'Defeat a Boss without taking any HP damage during the fight.'},
 {id:'clutch_finish',cat:'secret',tier:'cosmic',fx:'blaze',target:1,read:s=>s.clutchBossKills,
  nameVI:'Sát Mép Tử Thần',nameEN:'One Heartbeat Left',titleVI:'Hồi Sinh Từ Tro Tàn',titleEN:'Last-Breath Executioner',
  descVI:'Kết liễu một Boss khi HP của bạn còn từ 15% (hoặc 18 HP) trở xuống.',descEN:'Defeat a Boss with 15% HP (or 18 HP) or less remaining.'},
 {id:'buzzer_beater',cat:'secret',tier:'gold',fx:'stare',target:1,read:s=>s.buzzerBossKills,
  nameVI:'Cướp Phút Cuối Cùng',nameEN:'Before the Eclipse Shuts',titleVI:'Kẻ Cướp Khoảnh Khắc',titleEN:'Buzzer Beater',
  descVI:'Hạ một Boss khi đồng hồ đếm ngược của Boss chỉ còn tối đa 2.5 giây.',descEN:'Defeat a Boss with 2.5s or less left on the boss timer.'},
 {id:'no_guard_boss',cat:'secret',tier:'obsidian',fx:'lash',target:1,read:s=>s.noGuardBossKills,
  nameVI:'Không Cần Khiên Cũng Thắng',nameEN:'All Offense, Zero Ward',titleVI:'Kiếm Khách Độc Hành',titleEN:'Glass Cannon',
  descVI:'Hạ một Boss ngoài Đấu tập mà không bấm chiêu phòng thủ/hồi máu E lần nào.',descEN:'Defeat a Boss outside Practice without using your E skill once.'},
 {id:'phoenix_rise',cat:'secret',tier:'cosmic',fx:'wings',target:1,read:s=>s.feats.includes('phoenix_rise')?1:0,
  nameVI:'Tái Sinh Từ Biển Lửa',nameEN:'Ashes to Glory',titleVI:'Phượng Hoàng Bất Tử',titleEN:'Undying Phoenix',
  descVI:'Sống sót trước đòn chí mạng nhờ Thánh vật Hào Quang Tái Sinh.',descEN:'Survive lethal damage via the Phoenix Ember Blessing.'},
 {id:'unscathed_600',cat:'secret',tier:'gold',fx:'shadowRift',target:1,read:s=>s.feats.includes('unscathed_600')?1:0,
  nameVI:'Bước Chân Vô Hình',nameEN:'Zero Scratches',titleVI:'Bước Chân Bất Xâm',titleEN:'Ghost of the Road',
  descVI:'Chạm mốc 600 m trong chế độ Vô hạn mà chưa mất giọt máu nào.',descEN:'Reach 600 m in Endless without taking any damage.'},
 {id:'rush_fast',cat:'secret',tier:'cosmic',fx:'crescent',target:1,read:s=>s.bestRushTime>0&&s.bestRushTime<=90?1:0,
  nameVI:'Chớp Nhoáng Hủy Diệt',nameEN:'Lightning Execution',titleVI:'Ám Ảnh Phàm Nhân',titleEN:'Speed Demon',
  descVI:'Phá đảo Boss Rush dưới 90 giây.',descEN:'Clear Boss Rush in under 90 seconds.'},
 {id:'score_25k',cat:'secret',tier:'gold',fx:'star',target:25000,read:s=>s.bestScore,
  nameVI:'Ánh Sáng Siêu Tân Tinh',nameEN:'Supernova Score',titleVI:'Ngôi Sao Rực Cháy',titleEN:'Solar Ascendant',
  descVI:'Đạt 25.000 điểm trong chế độ Vô hạn.',descEN:'Reach 25,000 points in Endless mode.'},
 {id:'score_60k',cat:'secret',tier:'cosmic',fx:'solarDawn',target:60000,read:s=>s.bestScore,
  nameVI:'Vương Miện Tối Thượng',nameEN:'Sovereign of Crownfall',titleVI:'Huyền Thoại Tối Thượng',titleEN:'Crownfall Ascendant',
  descVI:'Đạt 60.000 điểm trong chế độ Vô hạn.',descEN:'Reach 60,000 points in Endless mode.'},
 {id:'collector_20',cat:'secret',tier:'gold',fx:'levitate',target:20,read:s=>Object.keys(s.unlocked).filter(k=>k!=='collector_20'&&k!=='collector_45').length,
  nameVI:'Người Sưu Tầm Huyền Thoại',nameEN:'Chronicle Master',titleVI:'Huyền Thoại Nexus',titleEN:'Chronicle Keeper',
  descVI:'Mở khóa 20 thành tựu bất kỳ.',descEN:'Unlock 20 other achievements.'},
 {id:'collector_45',cat:'secret',tier:'obsidian',fx:'abyss',target:45,read:s=>Object.keys(s.unlocked).filter(k=>k!=='collector_45').length,
  nameVI:'Chúa Tể Vương Miện',nameEN:'Crownfall Immortal',titleVI:'Đấng Sáng Thế Nexus',titleEN:'Grand Architect of Nexus',
  descVI:'Mở khóa 45 thành tựu bất kỳ trong Crownfall · Nexus.',descEN:'Unlock 45 other achievements in Crownfall · Nexus.'}
]

const defaultState=()=>({
 runs:0,kills:0,bestScore:0,bestMeters:0,bestChain:0,perfectDodges:0,perfectGuards:0,bestPerfectRun:0,
 noHitBossKills:0,bossPhase2Kills:0,rushWins:0,bestRushTime:0,maxRelics:0,
 goldOrbs:0,surgeGates:0,surgeBossKills:0,doomLegionsRun:0,doomBotBlocks:0,voidErased:0,thanosCycles:0,
 ghostKills:0,lowHpHulkKills:0,moonFullCasts:0,ultronBackups:0,lokiDecoys:0,spideyAirResets:0,pantherFullNukes:0,
 mirrorWins:0,clutchBossKills:0,buzzerBossKills:0,noGuardBossKills:0,bestCastsRun:0,
 practiceWins:[],realms:[],heroes:[],heroesWon:[],feats:[],
 unlocked:{},title:''
})

let state=loadState()
function loadState(){
 const base=defaultState()
 try{
  const raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null')
  if(raw&&typeof raw==='object'){
   Object.assign(base,raw)
   for(const arrKey of ['practiceWins','realms','heroes','heroesWon','feats']){
    if(!Array.isArray(base[arrKey]))base[arrKey]=[]
   }
   if(!base.unlocked||typeof base.unlocked!=='object')base.unlocked={}
  }
 }catch{}
 return base
}
function saveState(){
 try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch{}
}

let activeCat='all'
export function evaluateAchievements(){
 const fresh=[]
 for(let pass=0;pass<2;pass++){
  let unlockedThisPass=false
  for(const item of ACHIEVEMENTS){
   if(state.unlocked[item.id])continue
   if(item.read(state)>=item.target){
    state.unlocked[item.id]=Date.now()
    if(!state.title)state.title=item.id
    fresh.push(item)
    unlockedThisPass=true
   }
  }
  if(!unlockedThisPass)break
 }
 if(fresh.length)saveState()
 return fresh
}

export function bumpAchievementStats(patch){
 let changed=false
 for(const [k,v] of Object.entries(patch)){
  if(k.endsWith('Max')){
   const field=k.slice(0,-3)
   if(v>(state[field]||0)){state[field]=v;changed=true}
  }else if(k==='bestRushTime'){
   if(v>0&&(!state.bestRushTime||v<state.bestRushTime)){state.bestRushTime=v;changed=true}
  }else if(typeof v==='number'&&v!==0){
   state[k]=(state[k]||0)+v;changed=true
  }
 }
 if(changed)saveState()
 return evaluateAchievements()
}

export function markUniqueStat(field,id){
 if(!Array.isArray(state[field])||state[field].includes(id))return []
 state[field].push(id)
 saveState()
 return evaluateAchievements()
}

export function equippedTitleInfo(){
 const item=ACHIEVEMENTS.find(a=>a.id===state.title&&state.unlocked[a.id])
 if(!item)return null
 return {id:item.id,text:L(item.titleVI,item.titleEN),tier:item.tier}
}

export function equipTitle(id){
 state.title=state.title===id?'':(state.unlocked[id]?id:'')
 saveState()
}

export function achievementSummary(){
 const unlocked=Object.keys(state.unlocked).length
 return {unlocked,total:ACHIEVEMENTS.length}
}

export function renderAchievementsTab(parent,onChange){
 const wrap=document.createElement('div');wrap.className='achWrap'
 const {unlocked,total}=achievementSummary()
 const eq=equippedTitleInfo()

 const head=document.createElement('div');head.className='achSummary'
 const pct=Math.round(unlocked/total*100)
 const barLabel=document.createElement('div');barLabel.className='achBarTop'
 const txt=document.createElement('span');txt.textContent=L(`Đã mở ${unlocked} / ${total} thành tựu (${pct}%)`,`Unlocked ${unlocked} / ${total} (${pct}%)`)
 const eqTag=document.createElement('strong');eqTag.textContent=eq?L('Danh hiệu: ','Title: ')+eq.text:L('Chưa trang bị danh hiệu','No title equipped')
 barLabel.append(txt,eqTag)
 const prog=document.createElement('div');prog.className='achProg';const fill=document.createElement('i');fill.style.width=pct+'%';prog.append(fill)
 head.append(barLabel,prog)

 const pills=document.createElement('div');pills.className='achCats'
 for(const [id,vi,en] of CATS){
  const btn=document.createElement('button');btn.type='button'
  btn.className=activeCat===id?'on':''
  btn.textContent=L(vi,en)
  btn.onclick=()=>{activeCat=id;renderAchievementsTab(parent,onChange)}
  pills.append(btn)
 }

 const grid=document.createElement('div');grid.className='achGrid'
 const filtered=ACHIEVEMENTS.filter(a=>activeCat==='all'||a.cat===activeCat)
 filtered.sort((a,b)=>{
  const eqDiff=Number(state.title===b.id)-Number(state.title===a.id)
  if(eqDiff)return eqDiff
  const doneDiff=Number(Boolean(state.unlocked[b.id]))-Number(Boolean(state.unlocked[a.id]))
  if(doneDiff)return doneDiff
  return (Math.min(1,b.read(state)/b.target))-(Math.min(1,a.read(state)/a.target))
 })

 for(const item of filtered){
  const isDone=Boolean(state.unlocked[item.id])
  const isEq=state.title===item.id
  const cur=Math.min(item.target,item.read(state))
  const cardPct=isDone?100:Math.round(cur/item.target*100)
  const card=document.createElement('div')
  card.className=`achCard tier-${item.tier}${isDone?' done':' locked'}${isEq?' eq':''}`

  const top=document.createElement('div');top.className='achTop'
  const emblem=document.createElement('span');emblem.className='achEmblem'
  emblem.innerHTML=icon(item.fx||'star')
  const meta=document.createElement('div');meta.className='achMeta'
  const badge=document.createElement('span');badge.className='achTier';badge.textContent=item.tier.toUpperCase()
  const title=document.createElement('b');title.textContent=L(item.nameVI,item.nameEN)
  meta.append(badge,title)
  top.append(emblem,meta)

  const desc=document.createElement('p');desc.textContent=L(item.descVI,item.descEN)

  const meterBar=document.createElement('div');meterBar.className='achCardBar'
  const meterFill=document.createElement('i');meterFill.style.width=cardPct+'%'
  meterBar.append(meterFill)

  const foot=document.createElement('div');foot.className='achFoot'
  const reward=document.createElement('span');reward.className='achTitleReward'
  reward.textContent=L('Danh hiệu: ','Title: ')+L(item.titleVI,item.titleEN)
  foot.append(reward)

  if(isDone){
   const btn=document.createElement('button');btn.type='button';btn.className='achEquip'
   btn.textContent=isEq?L('Đang dùng ✓','Equipped ✓'):L('Trang bị','Equip')
   btn.onclick=()=>{equipTitle(item.id);renderAchievementsTab(parent,onChange);onChange?.()}
   foot.append(btn)
  }else{
   const meter=document.createElement('span');meter.className='achProgNum'
   meter.textContent=`${cur.toLocaleString()}/${item.target.toLocaleString()}`
   foot.append(meter)
  }
  card.append(top,desc,meterBar,foot)
  grid.append(card)
 }
 parent.replaceChildren(wrap)
 wrap.append(head,pills,grid)
}
