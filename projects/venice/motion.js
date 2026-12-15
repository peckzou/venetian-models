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
 // Both sides of a conversation use the same uneven clock, half a turn apart.
 const pair=partner===undefined?phase:partner%4.4
 const clock=t+.66*sin(.47*t+pair)+.38*sin(.79*t+pair*2)
 const turn=(clock+(partner??phase*2.3)+8.8)%8.8
 const speaking=beat(turn,.12,3.66,.2)
 const reply=beat(turn,4.65,2.3)
 const sip=beat(turn,5.18,2.72,.38)*(sin(.163*t+phase)>-.62?1:0)
 const glance=beat((time*rate*.75)%(9.7+phase),2.2,2.86)
 const accent=.5+.5*sin(4.18*time+.45*sin(time*2.2))
 return {speaking,reply,sip,glance,accent,
  nod:reply*(.064+.063*sin(turn*7.7)) + speaking*.038*sin(time*4.1),
  wave:beat(time%(7.7+phase),.3,3.45)*sin(rate*4.25*time),
  breath:.009*sin(rate*t+phase)}
}

// One-way trips alternate direction. Each trip has a different dwell time,
// speed and turn preference. Integrate a trapezoidal speed curve so feet
// decelerate with the body and the walker reaches both surveyed endpoints.
export function promenade(length,seed){
 const hash=n=>{const x=sin(n*17.113+seed*124.31)*43758.54;return x-Math.floor(x)}
 let n=0,start=0,offset=hash(2)*11
 function trip(i){
  const speed=.81+.64*hash(4*i+1)
  const duration=length/speed+.72
  const rest=1.55+hash(4*i+2)**2*7.6
  return {duration,rest,speed,sign:hash(4*i+3)<.5?-1:1}
 }
 let plan=trip(0)
 return t=>{
  const now=t+offset
  if(now<start){start=0;n=0;plan=trip(0)}
  while(now>=start+plan.duration+plan.rest){
   start+=plan.duration+plan.rest
   plan=trip(++n)
  }
  const {duration,rest,speed,sign}=plan
  const u=now-start,edge=.72,remain=Math.max(0,duration-u)
  const d=u<edge?speed*u*u/(2*edge):remain<edge?length-speed*remain*remain/(2*edge):speed*(u-edge/2)
  const turn=Math.max(0,Math.min(1,(u-duration-rest+.99)/.88))
  const weight=Math.min(1,u/edge,remain/edge)
  return {z:n%2?length-d:d,turn:(n%2+sign*turn*turn*(3-2*turn))*PI,distance:n*length+d,weight}
 }
}

// Blend toward a two-foot stance, never hold a suspended swing during a rest.
export function streetStep(trip,scale){
 const w=trip.weight
 const step=gait(trip.distance/scale)
 if(w===1)return step
 const rest=gait(0)
 for(const side of ['left','right']){
  for(let i=0;i<3;i++)step[side][i]=step[side][i]*w+rest[side][i]*(1-w)
 }
 step.rise=step.rise*w+rest.rise*(1-w)
 step.swing*=w
 return step
}
