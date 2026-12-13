import {setup,event} from './scenarios.mjs'
import {conditions,useCondition,position} from './conditions.mjs'
import assert from 'node:assert/strict'
for(const mode in conditions){
 useCondition(mode)
 const [,walk,err,lag]=conditions[mode]
 const m=setup('normal',.6,1.2)
 let firstDecel=0
 while(m.time<7850){
  event(m,'normal')
  const v=m.vx
  m.tick()
  if(m.vx<v-1e-8&&!firstDecel)firstDecel=m.time-10
  assert(m.gap<=m.seenGap+.2||walk)
 }
 const t=m.trial
 assert.equal(firstDecel,1900+lag)
 assert.equal(t.end,550+lag)
 assert(Math.abs(t.travel-(.18+.0006*lag))<1e-8)
 assert.deepEqual(position(0,walk),[-2,2.94])
 assert.deepEqual(position(3000,walk),[-2+.32*walk,2.94-.54*walk])
 console.log(mode,firstDecel,t.end,t.travel.toFixed(3),m.minGap.toFixed(3))
}
