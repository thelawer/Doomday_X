import {L} from './locale.js'
const STEPS=[
 ['Đổi làn','Move between lanes','Bấm A/D, mũi tên hoặc vuốt ngang để đổi sang một làn khác.','Press A/D, an arrow key or swipe sideways to change lanes.'],
 ['Nhảy qua vật cản','Jump over hazards','Bấm Space, nút Nhảy hoặc vuốt lên.','Press Space, tap Jump or swipe upward.'],
 ['Dựng khiên đỡ đòn','Block an incoming strike','Chờ đòn đến gần rồi dùng E để đỡ. Bạn không mất máu trong hướng dẫn.','Use E as the strike approaches to block it. Training cannot reduce your HP.'],
 ['Né làn boss đang nhắm','Dodge a targeted lane','Đổi từ làn có ĐÒN BOSS sang làn AN TOÀN trước khi đòn chạm tới.','Move from the BOSS STRIKE lane to a SAFE lane before impact.'],
 ['Phối hợp E → F → Q','Combine E → F → Q','Dùng khiên E, bay F rồi bắn Q trong 8 giây.','Use guard E, flight F and attack Q within 8 seconds.'],
 ['Triệu hồi Doombot','Summon Doombots','Đã chuẩn bị 5 Rune. Bấm R và quan sát hai vòng triệu hồi xanh đen.','Five runes are ready. Press R and watch the two obsidian emerald summoning circles.'],
 ['Sẵn sàng tham chiến','Ready for battle','Bạn đã hoàn thành thao tác cơ bản. Hoàn tất để trở về menu và chọn tướng của mình.','You have completed the basics. Finish to return to the menu and choose your hero.']
]
export function createTraining(onStep){
 let active=false,step=0,pending=0,time=0,combo=[]
 const present=()=>{const [vi,en,dVI,dEN]=STEPS[step];onStep(step,L(vi,en),L(dVI,dEN))}
 return {
  get active(){return active},get step(){return step},
  start(){active=true;step=0;pending=time=0;combo=[];present()},
  stop(){active=false;pending=0},
  translate(){if(active)present()},
  action(kind,slot){
   if(!active||pending||step>=6)return
   let success=step===0&&kind==='move'||step===1&&kind==='jump'||step===2&&kind==='guard'||step===3&&kind==='dodge'||step===5&&kind==='cast'&&slot===3
   if(step===4&&kind==='cast'){
    if(!combo.length)time=0
    const expected=[1,2,0]
    if(slot===expected[combo.length])combo.push(slot)
    else combo=slot===1?[1]:[]
    success=combo.length===3
   }
   if(success)pending=.9
  },
  tick(dt){
   if(!active)return
   time+=dt;if(step===4&&time>8){combo=[];time=0}
   if(pending>0){pending-=dt;if(pending<=0){pending=0;step++;combo=[];time=0;present()}}
  }
 }
}
