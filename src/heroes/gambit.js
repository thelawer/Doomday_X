// The lane mask is a three-card hand, independent of the order of casts.
export const handName=mask=>['♠','♥','♦'].map((s,i)=>mask&(1<<i)?s:'·').join(' ')
export const gambitTrait=['Bài tẩy','Q/E/F tích một lá theo làn xuất phát. Né hoặc đỡ chuẩn bù lá thiếu. R xả bài, đủ ba lá gây choáng và phá giáp. Giữ 0,35s để đổi chiêu.',
 'Sleight of Hand','Q/E/F bank the starting lane. Perfect dodges and guards fill a missing suit. R spends the hand. Three suits stun and pierce. Hold 0.35s for alternate moves.']
const moves=[
 ['Phi bài kép','Double Tap','Phi bài','Deal',2.3,28,'deal','Xuyên hai hàng, đánh dấu và bồi thêm 14 sau 0,2s.','Mark two rows and follow up for 14 after 0.2s.',{rows:2}],
 ['Côn phản kích','Point-Blank Parry','Phản đòn','Parry',4.8,18,'parry','Quét làn, đỡ 38 trong 2s. Đỡ chuẩn bù một lá.','Sweep your lane and block 38 for 2s. A perfect guard adds a suit.',{guard:38,time:2}],
 ['Chống côn vượt tuyến','Pole Vault','Vượt','Vault',4,26,'vault','Chống gậy sang làn an toàn, né 0,8s.','Vault to a safe lane and evade for 0.8s.',{dash:.8}],
 ['Sảnh nổ','Royal Detonation','Sảnh nổ','Flush',10,79,'flush','Nổ ba làn, hai hàng. +18 mỗi lá. Đủ bộ ngắt boss 1,2s.','Blast two rows across all lanes. +18 per suit. A full hand interrupts for 1.2s.',{rows:2,crush:true}],
 ['Bài áp chế','Suppressive Fire','Áp chế','Fan',3.4,27,'fan','Xòe bài phủ ba làn, trói quái 1s.','Fan cards across three lanes, binding enemies for 1s.',{root:1}],
 ['Truyền động năng','Kinetic Infusion','Nạp côn','Charge',5.4,44,'infuse','Nạp gậy đập vỡ vật cản hai hàng, xuyên giáp.','Charge the staff to smash obstacles and pierce two rows.',{rows:2,crush:true,shred:true}],
 ['Lách người phi bài','Shoot-Dodge','Lách','Dodge',4.6,31,'evade','Né 1s và ném bài vào cả làn xuất phát lẫn làn đáp.','Dodge for 1s and hit both starting and landing lanes.',{dash:1}],
 ['Vũ điệu tử thần','Dance of Death','Tử vũ','Dance',12,46,'dance','Ba làn, thêm 4 loạt × 16. Mỗi lá tăng 6 mỗi loạt.','Hit all lanes, then four waves of 16. Each suit adds 6 per wave.',{rows:2}]
]
const powers=moves.map(([title,name,label,short,cd,power,fx,description,english,extra])=>({
 title,name,translation:[title,label],short,cd,power,fx,type:fx==='parry'||fx==='vault'?0:2,
 description,text:description,english,colors:[0xff299b,0xffc9fc],...extra
}))
export const gambit={name:'Gambit',role:'Dị nhân · Xạ thủ',hp:124,world:5,skills:powers.slice(0,4),heldSkills:powers.slice(4)}
export const gambitProfiles=[gambit.skills,gambit.heldSkills].map(skills=>({name:'Gambit',bpm:116,passive:gambitTrait[1],skills}))
export const cardGlyphs={
 deal:'M8 10l15-4 6 24-15 4Z M15 20l3-6 5 4-3 6Z M26 9l6 1 2 20-3 1',
 parry:'M7 31L31 7l2 2L9 33Z M9 22Q5 10 22 8 M31 18q3 13-13 14',
 vault:'M10 33L23 7 M7 24Q23 1 33 21l-6-2m6 2-1-7',
 flush:'M7 16l6 4 7-11 7 11 6-4-4 15H11Z M16 24l4-5 4 5-4 4Z',
 fan:'M15 31L5 14l6-3 6 15 M16 8h8v23h-8Z M25 28l5-17 6 4-9 16',
 infuse:'M8 33L31 9 M10 10l10 5 5-8-2 12 9 5-11-1-5 9 1-12Z',
 evade:'M5 16h10L7 26h10 M22 10l12 4-6 18-12-4Z M23 21l3-2 1 4-3 1Z',
 dance:'M18 5l6 6-6 6-6-6Z M29 15l6 6-6 6-6-6Z M18 23l6 6-6 6-6-6Z M10 15l5 6-5 6-6-6Z'
}
