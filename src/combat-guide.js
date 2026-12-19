import {L} from './locale.js'

// Resolve capabilities from the current kit, including alternate forms.
export function combatHint(state){
 const {elapsed,seconds,threat,guard,mobility,guardReady,mobilityReady,lightning}=state
 if(threat&&seconds>0&&seconds<1.65){
  if(state.hole)return {key:'pit',title:L('Hố · Nhảy hoặc đổi làn','Pit · Jump or switch lanes'),text:L('Canh nhảy qua miệng hố. Khiên không đỡ được hố.','Jump across the opening. A shield cannot block a pit.')}
  if(guard.guard&&guardReady)return {key:'guard',title:L('E · Canh khiên sát đòn','E · Time your guard'),text:L('Bật khiên ngay trước va chạm để đỡ hoàn hảo. Có thể đổi sang làn an toàn.','Raise your guard just before impact for a perfect guard. You can also move to a safe lane.')}
  if(mobilityReady&&(mobility.fly||mobility.dash)&&!lightning){
   const flying=mobility.fly&&['flight','supersonic'].includes(mobility.fx)
   const title=mobility.fx==='jump'?L('F · Nhảy tránh đòn','F · Leap clear'):flying?L('F · Bay tránh đòn','F · Fly clear'):L('F · Né qua nguy hiểm','F · Evade danger')
   return {key:'mobility',title,text:guard.guard?L('Hoặc đổi sang làn an toàn. Khiên đang hồi; đừng đứng yên chờ đòn.','Or move to a safe lane. Your guard is recharging; keep moving.'):L('Hoặc đổi sang làn an toàn. E của tướng này không phải khiên.','Or move to a safe lane. This hero’s E is not a shield.')}
  }
  return {key:'dodge',title:L('Đổi sang làn an toàn','Move to a safe lane'),text:lightning?L('Sét vẫn đánh trúng khi bay. Đổi làn hoặc dùng khiên nếu sẵn sàng.','Lightning can hit airborne heroes. Change lanes or guard when ready.'):L('A/D, mũi tên hoặc vuốt ngang để né.','Use A/D, arrows or a sideways swipe to dodge.')}
 }
 if(elapsed<12&&guard.fx==='snareShot')return {key:'web',title:L('E hứng đạn · R phóng trả','Catch with E · Sling with R'),text:L('Đổi làn khi đu F để tăng lực đá. Lưới giữ tối đa ba viên.','Switch lanes during F to strengthen the kick. Store up to three shots.')}
 if(elapsed<12&&guard.fx==='bankShot')return {key:'visor',title:L('Giữ làn 1,2 giây để hội tụ Q','Focus Q by holding a lane for 1.2s'),text:L('E dội tia qua bốn hàng. F đẩy lùi hàng đầu.','E banks over four rows. F drives the front row back.')}
 if(elapsed<12)return {key:'intro',title:guard.guard?L('E · Canh khiên sát đòn','E · Time your guard'):L('E không phải khiên','E is not a shield'),text:guard.guard?L('Canh E sát đòn để đỡ hoàn hảo. F tùy tướng: bay, nhảy hoặc lướt.','Time E just before impact for a perfect guard. F varies by hero: flight, leap or dash.'):L('Xem công dụng E và F trên từng nút. Vuốt xuống để trượt dưới cổng.','Check the E and F labels. Swipe down to slide under gates.')}
 return null
}

export function createCombatGuide(settings){
 const guide=document.createElement('aside');guide.id='combatGuide';guide.hidden=true;guide.setAttribute('aria-live','polite')
 const title=document.createElement('strong'),text=document.createElement('span');guide.append(title,text)
 const pace=document.createElement('div');pace.id='runTempo'
 document.getElementById('hud').append(guide,pace)
 const style=document.createElement('style')
 style.textContent=`#combatGuide{position:absolute;left:3%;bottom:calc(108px + env(safe-area-inset-bottom));width:min(280px,24vw);box-sizing:border-box;padding:9px 12px;border-left:2px solid #a9bc87;background:#07110fe8;color:#d8e6d3;font:12px/1.5 Manrope;text-align:left;pointer-events:none}#combatGuide strong,#combatGuide span{display:block}#combatGuide strong{color:#e6dfbd;margin-bottom:3px;font-size:13px}#runTempo{position:absolute;right:calc(4% + 62px);top:calc(3vh + 77px);font:11px/1.5 Manrope;color:#bdd9cf;text-shadow:0 1px 4px #000}#runTempo[data-recovery=true]{color:#e1d4a5}@media(max-width:780px){#combatGuide{left:50%;transform:translateX(-50%);width:calc(100vw - 144px);bottom:calc(148px + env(safe-area-inset-bottom));font-size:11px;padding:5px 7px;text-align:center}#combatGuide strong{font-size:11px;margin:0}#combatGuide span{display:none}#runTempo{top:calc(3vh + 58px);font-size:10px}}@media(max-height:500px){#combatGuide{left:12px;bottom:120px;transform:none;width:235px;font-size:10px}#combatGuide strong{font-size:11px}#runTempo{top:calc(3vh + 80px);right:4%}}`
 document.head.append(style)
 return {
  update(state){
   const label=L('Nhịp ','Pace ')+(state.speed/9.2).toFixed(1)+'×'+(state.recovering?L(' · Chuyển nhịp',' · Regroup'):state.phase2?L(' · Cuồng nộ',' · Enraged'):'')
   if(pace.textContent!==label)pace.textContent=label
   if(pace.dataset.recovery!==String(state.recovering))pace.dataset.recovery=String(state.recovering)
   const hint=settings.hints&&!state.training?combatHint(state):null
   if(guide.hidden!==!hint)guide.hidden=!hint
   if(hint){if(title.textContent!==hint.title)title.textContent=hint.title;if(text.textContent!==hint.text)text.textContent=hint.text}
  },
  hide(){guide.hidden=true}
 }
}
