// One balanced stage of escalation per completed 20-boss cycle. Asymptotes keep every lane fair.
export function pressure(round){
 const n=Math.max(0,round-1),growth=n/(n+4.5)
 return {
  round,pace:1+.48*growth,spacing:1-.22*growth,
  warning:2.45-1.02*growth,windup:.68-.28*growth,
  health:1+.9*growth,damage:1+.95*growth,haste:1+.32*growth
 }
}
