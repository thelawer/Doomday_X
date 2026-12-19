// Alpha stencils for the second half of the particle atlas.
export function symbol(g,id){
 const pi=Math.PI,swirl=(n,fn)=>{for(let j=0;j<n;j++){g.save();g.rotate(j*2*pi/n);fn(j);g.restore()}}
 const paint=(path,fill=true)=>{const p=new Path2D(path);if(fill)g.fill(p);else g.stroke(p)}
 const mirror=f=>{g.save();f();g.scale(-1,1);f();g.restore()}
 const arc=(x,y,r,fill=true)=>{g.beginPath();g.arc(x,y,r,0,2*pi);if(fill)g.fill();else g.stroke()}
 switch(id){
 case 16: // fire
 paint('M0 172Q-129 158 -80 -47Q-77 29 -42 46Q-67 -54 16 -175Q-6 -117 49 -27Q62 1 54 29Q87 8 94 -48Q123 92 40 154Q54 91 2 45Q-34 108 0 172Z');break
 case 17:
 g.lineWidth=28;g.beginPath();g.roundRect(-154,-79,308,158,76);g.stroke();break
 case 18:
 mirror(()=>{paint('M0 -159C-121 -164 -162 -73 -123 -20L-148 22L-82 64L-68 127L-18 147M-118 -72L-58 -133L0 -144',false)
 paint('M-16 -26Q-50 -16 -106 -62Q-109 36 -52 26Q-24 20 -16 -26M-7 5L-28 54L-5 43Z')
 g.lineWidth=9;for(let j=0;j<4;j++)paint('M'+(-10-j*16)+' 71l4 34',false)});break
 case 19:
 paint('M124 -126A173 173 0 1 0 149 90A143 143 0 0 1 124 -126Z');break
 case 20:
 g.shadowBlur=0;arc(0,0,166);g.globalCompositeOperation='destination-out'
 for(let j=0;j<120;j++){g.globalAlpha=.04+.14*Math.abs(Math.sin(j));arc(133*Math.sin(j*47)*Math.sqrt(j/120),133*Math.cos(j*47)*Math.sqrt(j/120),6+24*Math.abs(Math.cos(j)))}break
 case 21:
 mirror(()=>{paint('M0 13L-27 -17Q-84 -97 -167 -106Q-139 -41 -168 53Q-110 18 -91 89Q-64 56 -22 101L-5 45Q-51 -15 -121 -68Q-47 -27 0 13')
 paint('M-26 19Q-101 -64 -134 -66L-143 16Q-57 -4 -30 59L-42 20Q-71 -6 -106 -24Q-81 -22 -26 19Z',false)});break
 case 22:
 paint('M-166 165L-65 23L163 -163L1 45Z');break
 case 23:
 mirror(()=>{paint('M0 -26L-39 -49L-126 -159L-97 -49L-148 -65L-95 7L-122 34L-68 48L-37 136L0 163L-5 108L-45 61L-40 24L-82 -4L-29 8Z')
 paint('M-16 47L-70 13L-33 65Z');paint('M-15 105L-40 70L-19 73Z')});break
 case 24:
 paint('M-17 -67Q-66 -151 -146 -159Q-95 -111 -127 -84L-157 -96Q-116 -12 -51 -46L-21 -34Z')
 g.scale(-1,1);paint('M-17 -67Q-66 -151 -146 -159Q-95 -111 -127 -84L-157 -96Q-116 -12 -51 -46L-21 -34Z')
 for(let s of [-1,1])for(let j=-8;j<9;j++){let x=j*16,y=55+s*(88-.0034*x*x);paint('M'+(x-7)+' '+y+'l7 '+(-s*(32+15*Math.sin(j*7)))+'l7 '+(s*(32+15*Math.sin(j*7)))+'Z')}break
 case 25:
 swirl(10,()=>{paint('M0 0V-176',false);for(let j=1;j<=5;j++)paint('M0 '+(-34*j)+'q'+(7*j)+' '+(7*j)+' '+(20*j)+' '+(6.5*j),false)});break
 case 26:
 swirl(12,()=>paint('M-10 -89l-14 -38 20 4 9-48 6 67-22-7Z'));break
 case 27:
 paint('M-181 100Q-112 -169 180 -104Q-69 -105 -181 100ZM-155 116Q-65 -87 145 -85Q-42 -65 -155 116Z');break
 case 28:
 mirror(()=>paint('M-3 -117L-32 -81L-127 -149L-86 -81L-37 -57L-153 -81L-114 -49L-41 -10L-155 28L-65 26L-130 133L-28 45L-3 158L-8 9Z'));break
 case 29:
 mirror(()=>paint('M0 155L-34 73L-76 24L-108 -48L-155 -147Q-108 -117 -17 -55L0 -48L-12 -16L-90 -62L-28 9Z'));break
 case 30:
 paint('M-146 138Q-3 -148 90 -59Q114 -10 73 63Q157 -26 128 -102Q21 -209 -146 138Z');break
 case 31:
 swirl(8,()=>paint('M0 -39Q-42 -109 0 -174Q28 -107 0 -39Z',false));break
 }
}
