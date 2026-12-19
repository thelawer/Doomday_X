// Defensive identity is data, shared by combat, tooltips and the contextual guide.
export function refineRoster(kits){
 const defenseLabels={1:'Hấp lực',2:'Nano',4:'Phản kích',5:'Trói',6:'Thực tại',8:'Thoát xác',9:'Thế thép',11:'Ấn tội',12:'Hồi trăng',13:'Vực thẳm',14:'Chuyển hóa',19:'Tái tạo',20:'Phân tử'}
 const defenses={
  1:['Kinetic Reversal','Phản kích động năng','Canh E trong 1,4 giây để hấp thụ một đòn vào kho động năng.','Time E to absorb one hit into kinetic storage.'],
  2:['Nanite Overhaul','Đại tu nano','Tiêu điện hồi 28 HP; hết điện hồi 14 HP. Khóa mục tiêu cho Unibeam.','Spend a cell to heal 28 HP, or heal 14 without one. Expose targets for Unibeam.'],
  4:['Mjolnir Reversal','Búa phản kích','Trong 1,1 giây, đón một đòn bằng Mjolnir và trả 160% lực đánh.','Catch one hit with Mjolnir for 1.1s and return 160% damage.'],
  5:['Crimson Bands of Cyttorak','Dải lụa Cyttorak','Trói địch 1,8 giây, gây 32 sát thương và tích một ấn.','Bind enemies for 1.8s, deal 32 damage and gain a seal.'],
  6:['Reality Rewrite','Viết lại thực tại','Bóp méo ba hàng và ngắt boss một giây.','Distort three rows and interrupt the boss for one second.'],
  8:['Astral Displacement','Thoát xác','Xuyên đòn 1,15 giây, nhìn trước đường an toàn.','Phase through danger for 1.15s and reveal safe lanes.'],
  9:['Unbreakable Stance','Thế thép','Chịu đòn bằng cơ thể kim loại: giảm 65% sát thương trong 3 giây.','Brace with a metal body: reduce damage by 65% for 3s.'],
  11:['Vengeance Brand','Ấn báo thù','Khắc tội và phản 16 sát thương mỗi lần bị đánh trong 3 giây.','Brand a sin and retaliate for 16 damage when hit for 3s.'],
  12:['Lunar Restoration','Phục hồi nguyệt quang','Hồi 28 HP, tích một pha trăng; không dựng khiên.','Restore 28 HP and advance the lunar phase.'],
  13:['Living Abyss','Vực thẳm sống','Xúc tu trói và làm chậm 1,8 giây. Tiêu ổ để tăng lực khống chế.','Tendrils bind and slow for 1.8s. Spend a nest to empower the grasp.'],
  14:['Symbiote Metabolism','Chuyển hóa cộng sinh','Hồi 18 HP; tiêu Đói để hồi 38 HP.','Heal 18 HP or spend Hunger to heal 38.'],
  19:['Distributed Reconstruction','Tái tạo phân tán','Thu một drone để hồi 32 HP; không drone hồi 16 HP.','Consume a drone to heal 32 HP, or heal 16 without one.'],
  20:['Molecular Renewal','Tái tạo phân tử','Hồi 18 HP và tích Ổn định bằng tái cấu trúc cơ thể.','Heal 18 HP and build Stability through molecular renewal.']
 }
 for(const [id,[name,vi,text,en]] of Object.entries(defenses)){
  const s=kits[id].skills[1];delete s.guard;delete s.time
  s.name=name;s.short=name.split(' ').at(-1);s.text=text
  s.translation=[vi,defenseLabels[id],en]
 }
 kits[20].voidSkills[1].guard=0
 kits[20].voidSkills[1].translation=['Xúc tu vô tận','Xúc tu','Bind for 1.2s. Fractures increase damage and reach.']
 kits[20].voidSkills[1].text='Xúc tu trói địch 1,2 giây; có vết rạn tăng sát thương.'
 kits[11].trait=['Dấu tội lỗi','Q, F và nhận đòn khi Ấn báo thù đang cháy tích ba dấu cho R.','Sins','Q, F and taking hits during Vengeance Brand build three sins for R.']
 // The existing animation keys remain stable; behavior is no longer a shared guard.
 for(const [id,power,fx] of [[5,32,'seraphim'],[6,0,'stones'],[13,30,'abyss']]){
  Object.assign(kits[id].skills[1],{power,fx,rows:2})
 }
 delete kits[12].skills[1].heal
 delete kits[14].skills[1].heal
 delete kits[20].skills[1].heal
 kits[5].skills[2].fly=3.2
 for(const id of [2,4,8,19])kits[id].skills[2].fly=Math.max(3.2,kits[id].skills[2].fly||0)
 kits[2].skills[2].text='Bay 3,2 giây và nạp một vạch điện.'
 kits[2].skills[2].translation=['Đổi trục phản lực','Phản lực','Fly for 3.2s and charge one reactor cell.']
 kits[4].skills[2].text='Bay 3,2 giây. Đuổi theo búa để tăng lực và tích điện.'
 kits[4].skills[2].translation=['Cưỡi bão','Cưỡi bão','Fly for 3.2s. Chase the hammer to deal extra damage and charge.']
 kits[8].skills[2].text='Xuyên đòn 1,4 giây, bay 3,2 giây. Có ấn tăng 30 sát thương và một hàng.'
 kits[8].skills[2].translation=['Dạo bước linh hồn','Linh hồn','Phase for 1.4s and levitate for 3.2s. Omens add 30 damage and one row.']
 kits[19].skills[2].text='Bay 3,2 giây, thả thêm một drone, tối đa ba.'
 kits[19].skills[2].translation=['Bay phản trọng lực','Cất cánh','Fly for 3.2s and deploy one drone, up to three.']
 // All non-Doom kits keep their resource identity and gain a distinct payoff.
 const upgrades=[
  [0,3,'Avengers Rally','Avengers tập hợp','Hồi 14 HP, ngắt boss khi có lệnh và làm mới cú lao F.','Heal 14 HP; a counter interrupts. Reset Charging Strike.'],
  [1,3,'Wakandan Hunt','Cuộc săn Wakanda','Xả động năng, đánh dấu toàn tuyến; Q và F hồi ngay.','Release stored kinetic energy, mark the road and reset Q/F.'],
  [3,3,'World Breaker','Kẻ phá thế giới','Đập đất và gây ba dư chấn; Nộ tăng tầm và lực.','Smash the ground and trigger three aftershocks; Rage increases reach and force.'],
  [7,3,'Solar Eclipse','Nhật thực','Tiêu lông vũ để thiêu đốt liên tục 3 giây.','Spend feathers to burn targets for three seconds.'],
  [8,3,'Astral Constellation','Chòm sao huyền thuật','Tiêu điềm báo, ba đợt sao truy kích; đủ ba điềm ngắt boss.','Spend Omens for three starfalls; full Omens interrupt.'],
  [9,3,'Continental Fault','Đứt gãy lục địa','Kích nổ vết nứt, giảm hồi Q/F mỗi vết và quét dư chấn.','Detonate faults, shorten Q/F per fault and release an aftershock.'],
  [11,3,'Penance Stare','Ánh mắt phán xét','Tiêu dấu tội, thiêu linh hồn trong 3 giây; không bắn tia.','Spend Sins to burn souls for three seconds.'],
  [12,3,'Avatar of Khonshu','Hiện thân Khonshu','Trăng tròn hồi máu, làm mới Q và gọi ba lưỡi liềm kế tiếp.','A full moon heals, resets Q and summons three following crescents.'],
  [13,0,'All-Black Necrosword','All-Black diệt thần','Hắc kiếm và tua cộng sinh rạch ba hàng, gieo ổ và gây chảy máu.','The living Necrosword tears three rows, seeds a nest and inflicts bleeding.'],
  [14,3,'Lethal Protector','Kẻ bảo hộ chết chóc','Tiêu Đói để nuốt chửng, hồi máu và làm mới cú vồ F.','Spend Hunger to devour, heal and reset Predator Pounce.'],
  [15,3,'Web Blossom','Bão tơ nhện','Giăng kén, trói 2 giây và liên hoàn ba cú đá theo Đà; đang đu hồi Q.','Cocoon enemies for 2s and follow with three momentum kicks; airborne casts reset Q.'],
  [17,0,'Adamantium Laceration','Vuốt xé adamantium','Rạch giáp; đánh lại dấu gây ba nhịp chảy máu, mạnh hơn khi cuồng nộ.','Rend armor; strike a mark again for three bleeding ticks, empowered during Rage.'],
  [17,3,'Berserker Frenzy','Cơn điên thú tính','Cuồng nộ 5 giây, hồi Q và cường hóa chảy máu. Canh nhịp Q 1,1 giây.','Frenzy for 5s, reset Q and empower bleeding. Chain claws at 1.1s intervals.'],
  [18,3,'God of Stories','Thần kể chuyện','Dừng thời gian, xả lực đã ghi rồi tái tạo một ảnh thế thân.','Stop time, release recorded damage, then leave a new decoy.']
 ]
 const labels={'0:3':'Tập hợp','1:3':'Săn mồi','3:3':'Đập đất','7:3':'Nhật thực','8:3':'Chòm sao','9:3':'Địa chấn','11:3':'Phán xét','12:3':'Khonshu','13:0':'Hắc kiếm','14:3':'Nuốt','15:3':'Bão tơ','17:0':'Xé giáp','17:3':'Cuồng nộ','18:3':'Kể chuyện'}
 for(const [id,slot,name,vi,text,en] of upgrades){
  const s=kits[id].skills[slot];Object.assign(s,{name,text,translation:[vi,labels[id+':'+slot],en]})
 }
 kits[13].skills[0].rows=3
 kits[5].skills[1].cd=5.5
 kits[5].skills[3].translation=['Cuồng phong Watoomb','Cuồng phong','Tap to strike all lanes and interrupt for 2s. Four gusts pull light enemies. The finisher hits only the release lane. Hold R with 3 seals and at least 15% HP to transform.']
 kits[5].skills[0].text='Xuyên hai hàng. Giữ 0,65 giây để phá giáp, gây 76 sát thương. Tích một ấn.'
 kits[5].skills[0].translation=['Lôi phép Balthakk','Lôi phép','Pierce two rows and gain a seal. Hold for 0.65s to break armor for 76 base damage.']
 kits[5].darkSkills[0].power=85
 kits[5].darkSkills[2].power=115
 kits[5].darkSkills[3].power=440
 kits[5].darkSkills[0].text='12 nốt nhạc xé không gian và truy kích hai đợt. Giữ để hợp âm hủy diệt 170 sát thương.'
 kits[5].darkSkills[0].translation=['Giao hưởng điên loạn','Nhạc ma','Twelve notes tear space with two follow-up waves. Hold for a 170 damage chord.']
 kits[5].darkSkills[1].text='Gọi 8 oan hồn, hút sinh lực liên tục 4 giây và giảm 50% sát thương; không tạo khiên.'
 kits[5].darkSkills[1].translation=['Bầy oan hồn','Oan hồn','Eight souls drain life for 4s and reduce incoming damage by 50%; no shield.']
 kits[5].darkSkills[2].text='Neo khe 6 giây. Nhấn lại để trở về và gây nổ.'
 kits[5].darkSkills[2].translation=['Mộng hành đa vũ trụ','Mộng hành','Open a 6s rift on this lane. It repeats 90% of the primary Q hit and raises E damage. Recast to return and detonate for 72.']
 kits[5].darkSkills[3].translation=['Va chạm đa vũ trụ','Va chạm','Collapse dimensions, clear the road and stun for 3s. Base damage 440 plus remaining corruption time; return to normal.']
 kits[5].darkSkills[3].text='Xóa vật cản, choáng 3 giây. Gây 440 sát thương, thêm 10 mỗi giây tha hóa còn lại, tối đa 610. Trở về dạng thường.'
 kits[4].skills[3].text='Gọi bão sấm sét 5 giây, liên tục giáng sét lên địch.'
 kits[4].skills[3].translation=['Thần sấm Asgard','Bão sét','Summon a five-second thunderstorm with ten lightning strikes; charges empower every strike.']
 kits[19].skills[3].text='Chạm để drone bao vây, hành quyết trong 5 giây. Giữ để hủy drone, dồn sát thương ngay thay vì duy trì.'
 kits[19].skills[3].translation=['Mệnh lệnh Ultron','Bầy máy','Tap for five seconds of drone execution. Hold to sacrifice drones for immediate burst instead of sustained fire.']
}
