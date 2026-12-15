// Distances in metres in the unscaled character frame. Each foot stays put
// for 55% of a stride. Solve the two links back from the ground contact.
const {sin,cos,PI,acos,atan2,hypot}=Math
const tau=2*PI
const length=1.0, stance=.55
export function gait(distance){
 const cycle=distance/length
 const height=.72-.014*cos(2*tau*cycle)
 function leg(side){
  const u=(cycle+(side>0?.5:0))%1
  const k=Math.max(0,(u-stance)/(1-stance))
  const lift=sin(PI*k)**2
  // Match the belt velocity at both ends of the swing.
  const z=length*(stance/2-u+k-sin(tau*k)/tau)
  const y=height-.098*lift
  const a=hypot(.412,.019),b=hypot(.371,.019)
  const bend=acos(Math.max(-1,Math.min(1,(y*y+z*z-a*a-b*b)/(2*a*b))))
  const thigh=atan2(b*sin(bend),a+b*cos(bend))+atan2(z,y)
  const hip=atan2(.019,.412)-thigh
  const knee=bend-atan2(.019,.412)-atan2(.019,.371)
  return [hip,knee,-hip-knee+.33*lift*sin(tau*k)]
 }
 return {rise:height+.097-.884,swing:cos(tau*(cycle-.025)),left:leg(-1),right:leg(1)}
}
// A short ease in, hold, and release, with a quiet interval between actions.
export function beat(t,start,duration,edge=.25){
 const u=Math.max(0,Math.min(1,(t-start)/(duration*edge),(start+duration-t)/(duration*edge)))
 return u*u*(3-2*u)
}
export function performanceAt(t,phase,rate,partner){
 const time=t+phase*2.3
 const turn=partner===undefined?time%8.8:(t+partner)%8.8
 const speaking=beat(turn,.12,3.66,.2)
 const reply=beat(turn,4.65,2.3)
 const sip=beat(turn,5.18,2.72,.38)
 const glance=beat(time%10.7,2.2,2.86)
 const accent=.5+.5*sin(4.18*time+.45*sin(time*2.2))
 return {speaking,reply,sip,glance,accent,
  nod:reply*(.064+.063*sin(turn*7.7)) + speaking*.038*sin(time*4.1),
  wave:beat(time%7.7,.3,3.45)*sin(rate*4.25*time),
  breath:.009*sin(rate*t+phase)}
}
