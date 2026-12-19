function kit(name,role,hp,bpm,trait,colors,moves){
 const skills=moves.map(([fx,name,short,title,label,cd,power,rows,description,english])=>({
  fx,name,short,title,translation:[title,label],cd,power,rows,type:colors[0]===0xff243b?2:0,
  description,text:description,english,colors
 }))
 return {name,role,hp,bpm,trait,skills,world:5,passive:trait[1]}
}
export const classics=[
 kit('Spider-Man · Classic','Peter Parker · Cận chiến',121,126,
 ['Giác quan nhện','Tia cảnh báo trên đầu khi nguy hiểm sắp chạm làn. Đổi làn lúc đu để căng tơ cho cú đá.',
 'Spider-Sense','Head spikes warn of imminent contact. Change lanes mid-swing to tighten the kick.'],[0xc1edff,0xff3851],[
 ['stitch','Web Stitch','Stitch','Khâu tơ','Khâu',2.4,26,2,'Nối hai địch gần nhất cùng làn. Mỗi địch chịu thêm nửa máu hiện tại của đối tác, tối đa 24.','Link the closest two foes in lane. Each takes half its partner’s remaining HP as extra damage, capped at 24.'],
 ['snareShot','Web Catch','Catch','Lưới hứng đạn','Hứng',5,17,1,'Trong 3 giây, giữ lại một đạn boss chạm lưới. Tích tối đa 3 viên. R phóng trả, +36 lực mỗi viên.','For 3s catch one incoming boss projectile. Store up to 3 for +36 each on R.'],
 ['arcKick','Pendulum Kick','Kick','Đu tơ song cước','Đu đá',4.5,32,2,'Đu vượt chướng ngại thấp, đá vào làn đáp. Mỗi làn lệch so với điểm xuất phát tăng 19 lực.','Swing over low obstacles. Kick the landing lane for +19 per lane from takeoff.'],
 ['sling','Web Slingshot','Sling','Ná tơ kép','Ná tơ',10,74,3,'Kéo căng hai dây rồi bắn đạn đã bắt. Địch càng xa càng mạnh, tối đa +45 ở 30 m.','Stretch twin webs and sling captured shots. Gain up to 45 extra force at 30 m.']
 ]),
 kit('Cyclops','Scott Summers · Xạ thủ',129,104,
 ['Kính thạch anh đỏ','Khe kính thu hẹp khi giữ làn. Đứng cùng làn 1,2 giây để Q tăng 14 lực.',
 'Ruby Quartz','Hold a lane for 1.2s to focus the visor for +14 force on Q.'],[0xff243b,0xffdc85],[
 ['optic','Optic Blast','Blast','Xung lực quang học','Xung',2.2,44,4,'Tia hẹp. Chỉ lực dư sau khi hạ mục tiêu mới truyền tiếp, tối đa bốn hàng.','A pencil beam carries only excess force past a defeated target, up to four rows.'],
 ['bankShot','Bank Shot','Bank','Phản xạ kép','Dội',4.8,29,4,'Đổi làn theo chữ W qua bốn hàng. Mỗi lần chạm biên cộng 13 lực.','Trace a W over four rows. Each wall reflection adds 13 force.'],
 ['backblast','Concussive Recoil','Recoil','Phản lực đẩy lùi','Đẩy',5.3,27,1,'Đẩy cả hàng đầu lùi tối đa 6 m, dừng trước hàng kế. Khoảng trống thiếu chuyển thành lực va đập.','Drive the front row back up to 6 m. Space blocked by the next row becomes impact damage.'],
 ['aperture','Wide Aperture','Wide','Mở toàn bộ kính','Mở kính',11,126,3,'Mở chùm tia hình quạt. Mỗi hàng chia đều 126 lực cho các mục tiêu trong đó.','Open a full fan. Split 126 force equally between occupants of each row.']
 ])
]
export const classicGlyphs={
 stitch:'M4 13l8-6 7 7-6 8-9-3Z M21 26l7-8 8 3v7l-8 6Z M11 14l17 13M6 25l13-15M21 31l12-15',
 snareShot:'M4 9Q20 40 36 9M6 17h28M11 24h18M20 12v21M8 8l12 25L32 8M16 6h8l-4 5Z',
 arcKick:'M6 5h28L13 23l6 7 14-3M34 5Q38 35 8 35M20 17l7 6 8-1',
 sling:'M4 5l16 29L36 5 20 24Z M20 30V5l-6 8m6-8 6 8',
 optic:'M4 13h15v14H4ZM9 18h8v4H9ZM20 19l16-5M20 21l16 5M18 20h19',
 bankShot:'M4 7v26M36 7v26M5 9l29 7-29 8 27 7-4-6m4 6-7 2',
 backblast:'M4 32h32M20 29V6l-7 8m7-8 7 8M8 25l4-6M32 25l-4-6',
 aperture:'M4 18L35 5v30L4 22ZM9 20h25M16 16l18-6M16 24l18 6'
}
export function bankPath(axis,turn){
 let step=axis?-axis:turn||1,b=axis,hits=0
 return Array.from({length:4},()=>{
  const point={b,hits}
  if(Math.abs(b+step)>1){step=-step;hits++}
  b+=step
  return point
 })
}
export function classicTargets(key,list,axis,turn,events,bossHP){
 const hp=t=>t.boss?bossHP:t.row.lives[t.row.bad.indexOf(t.b)]
 if(key==='stitch'){
  list=list.filter(t=>t.boss||!['gate','wall','strike'].includes(t.type)).slice(0,2)
  if(list.length===2)list.forEach((t,i)=>t.force=Math.min(24,Math.floor(hp(list[1-i])/2)))
 }
 if(key==='bankShot'){
  const path=bankPath(axis,turn)
  list=list.filter(t=>t.boss||path[t.index]?.b===t.b)
  for(const t of list)t.force=13*(t.boss?path.findLast(p=>p.b===t.b):path[t.index]).hits
 }
 if(key==='backblast'){
  const row=list.find(t=>!t.boss)?.row
  if(row){
   const next=events[events.indexOf(row)+1]
   const shift=Math.max(0,Math.min(6,(next?.at??Infinity)-row.at-3))
   row.at+=shift
   for(const t of list)if(t.row===row)t.force=Math.round(5*(6-shift))
  }
 }
 if(key==='aperture')for(const t of list)t.split=list.filter(u=>u.row===t.row).length
 if(key==='sling')for(const t of list)t.force=Math.min(45,Math.floor(t.distance*1.5))
 return list
}
