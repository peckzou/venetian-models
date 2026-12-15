import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gait,performanceAt,promenade,streetStep} from './motion.js'

test('plant each sole on the pavement and clear it on the swing',()=>{
 for(let i=0;i<=1000;i++){
  const u=i/1000,step=gait(u)
  for(const side of ['left','right']){
   const [a,k,f]=step[side],b=a+k
   const z=.019*Math.cos(a)-.412*Math.sin(a)-.019*Math.cos(b)-.371*Math.sin(b)
   const y=.884+step.rise-.412*Math.cos(a)-.019*Math.sin(a)-.371*Math.cos(b)+.019*Math.sin(b)
   const phase=(u+(side==='left'?0:.5))%1
   assert.ok(y>=.097-1e-6)
   if(phase<=.55){
    assert.ok(Math.abs(y-.097)<1e-6)
    assert.ok(Math.abs(z+phase-.275)<1e-6)
    assert.ok(Math.abs(b+f)<1e-6)
   }
  }
 }
})
test('paired speakers take turns and sip between gestures',()=>{
 for(let i=0;i<880;i++){
  const a=performanceAt(i/100,0,1,0),b=performanceAt(i/100,2,1.5,4.4)
  assert.equal(a.speaking*b.speaking,0)
  assert.equal(a.speaking*a.sip,0)
  if(a.reply>.9)assert.ok(b.speaking>0)
 }
})

test('routes stay within the surveyed length, slow to a stop and vary the next trip',()=>{
 for(const length of [3,6,9,13]){
  const path=promenade(length,13.31)
  let last=path(0),stops=[],start
  for(let i=1;i<=12000;i++){
   const m=path(i/60)
   assert.ok(m.z>=0&&m.z<=length)
   assert.ok(Math.abs(m.z-last.z)<1.46/60)
   if(m.weight===0){
    if(last.weight>0)start=i
    const step=streetStep(m,.93)
    assert.deepEqual(step.left,gait(0).left)
    assert.deepEqual(step.right,gait(0).right)
   }else if(last.weight===0&&start)stops.push(i-start)
   last=m
  }
  assert.ok(new Set(stops).size>4)
  assert.deepEqual(path(0),promenade(length,13.31)(0))
 }
})
