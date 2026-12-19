import {L} from './locale.js'

export function mountVisitCounter(){
 const box=document.getElementById('visits')
 const online=location.protocol==='https:'&&location.hostname==='thelawer.github.io'&&location.pathname.startsWith('/Doomday_X/')
 if(!online)return ()=>{}
 const label=box.querySelector('span'),image=document.createElement('img')
 image.hidden=true
 image.referrerPolicy='no-referrer'
 image.decoding='async'
 let failed=false
 function translate(){
  label.textContent=failed?L('Chưa tải được lượt truy cập','Visit count unavailable'):L('Lượt truy cập','Page visits')
  box.title=L('Tổng lượt mở trang từ khi bật bộ đếm. Một người có thể được tính nhiều lượt. Thống kê bởi Hits.','Page loads since the counter was enabled. Repeat visits may be counted. Powered by Hits.')
  image.alt=L('Tổng lượt truy cập','Total page visits')
 }
 image.onload=()=>{image.hidden=false}
 image.onerror=()=>{failed=true;image.hidden=true;translate()}
 box.hidden=false
 translate()
 // Both published entry points share one counter; language changes never reload it.
 image.src='https://hits.sh/thelawer.github.io/Doomday_X.svg?style=flat-square&label=Total&color=158859&labelColor=062d1d'
 box.appendChild(image)
 return translate
}
