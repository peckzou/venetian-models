import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gait,performanceAt} from './motion.js'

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
