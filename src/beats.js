// Seconds to clear the pose and fractional contact time for Q, E, F, R.
// Simulation damage and cooldowns are independent of visual playback.
const beats=[
 [[.76,.28],[.67,.19],[.79,.37],[1.27,.43]], // Shield throw, brace, rush, rally
 [[.54,.23],[.81,.27],[.83,.46],[1.39,.49]], // Kinetic release
 [[.62,.24],[.92,.34],[.82,.24],[1.49,.42]], // Repulsor and reactor
 [[.82,.46],[1.12,.44],[1.39,.62],[1.58,.53]], // Gamma smash
 [[.75,.29],[.92,.36],[1.03,.31],[1.55,.49]], // Hammer and storm
 [[.78,.33],[.94,.32],[.95,.38],[1.61,.52]], // Portal caster
 [[.87,.38],[.92,.31],[1.06,.39],[1.62,.54]], // Stone convergence
 [[.65,.28],[1.07,.48],[.98,.33],[1.48,.46]], // Solar spear
 [[.73,.3],[.94,.29],[.87,.35],[1.52,.51]], // Astral veil
 [[.88,.47],[.8,.27],[.99,.46],[1.61,.55]], // Colossus
 [[.81,.36],[.96,.36],[.96,.36],[1.49,.36]], // Doom
 [[.83,.36],[.97,.37],[1.03,.26],[1.55,.46]], // Chain and hellfire
 [[.64,.23],[.87,.27],[.99,.34],[1.42,.42]], // Crescent
 [[.91,.44],[1.09,.38],[1.11,.42],[1.64,.53]], // Abyss
 [[.74,.33],[.89,.35],[.86,.44],[1.38,.5]], // Symbiote bite
 [[.57,.21],[.65,.17],[1.18,.39],[1.41,.34]], // Web and mechanical limbs
 [[.74,.25],[1.08,.32],[1.16,.34],[1.66,.36]], // Polarity
 [[.59,.29],[1.07,.39],[.77,.33],[1.36,.27]], // Claw flurry
 [[.71,.32],[.91,.4],[.65,.24],[1.66,.52]], // Illusions
 [[.88,.4],[1.08,.43],[.94,.37],[1.59,.54]], // Drone convergence
 [[.78,.31],[1.06,.39],[.91,.28],[1.65,.53]], // Golden guardian
 [[.91,.46],[1.12,.31],[.84,.25],[1.62,.44]], // Void
 [[.82,.27],[1.08,.42],[.76,.23],[1.68,.57]] // Darkhold
]
const gambitBeats=[[.66,.32],[.73,.35],[.8,.39],[1.35,.42]]
const gambitHeld=[[.84,.28],[.94,.37],[.82,.31],[1.58,.35]]
const classicBeats=[[[.72,.32],[.93,.35],[1.32,.73],[1.46,.53]],[[.69,.29],[.96,.38],[.93,.36],[1.56,.39]]]
export const castBeat=(id,i,alternate=false)=>id>=22?classicBeats[id-22][i]:id===21?(alternate?gambitHeld:gambitBeats)[i]:beats[alternate&&id===20?21:alternate&&id===5?22:id][i]
// Visual pulses share pose time across the rig, lightning and inscriptions.
export function stormPulse(f){
 const wave=(start,width)=>Math.sin(Math.PI*Math.min(1,Math.max(0,(f-start)/width)))
 return Math.max(wave(.315,.18),.87*wave(.57,.17),.96*wave(.76,.15))
}
// Start and duration of each sweep in pose time. The wrist and blade use one clock.
export const clawBeats={
 hunter:[[.21,.34],[.35,.34]],
 kinetic:[[.245,.34],[.364,.34]],
 frenzy:[[.135,.23],[.249,.23],[.363,.23],[.477,.23],[.591,.23],[.705,.25]]
}
export const clawSequence=(id,ult)=>!ult?clawBeats.hunter:id===1?clawBeats.kinetic:clawBeats.frenzy
export function poseTime(t,contact){
 if(t<=0||t>=1||contact===.36)return t
 // A rational time warp hits the desired contact with no velocity jump.
 const a=.36*(1-contact)
 return a*t/(a*t+.64*contact*(1-t))
}
