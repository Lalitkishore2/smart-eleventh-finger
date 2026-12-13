import {Model} from './model.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {conditions,useCondition} from './conditions.mjs'
const extra=['Mode,Check,Result']
for(const mode in conditions){
 useCondition(mode)
function check(name,pass){extra.push([mode,name,pass?'PASS':'FAIL'].join(','))}
function fresh(fields){return Object.assign(new Model,{touch:true,force:65},fields).run(600)}
for(const fault of ['paddleStuck','referenceBlind']){
 const m=fresh({touch:false,wet:true,[fault]:true})
 m.press('Right');m.run(700)
 check(fault+' alone cannot enable wet pad',!m.everGranted&&!m.x)
}
let m=fresh({paddleOpen:true})
check('Open paddle inhibits otherwise valid grip',!m.output)
m=fresh({})
m.press('Right');m.run(500);m.wet=true;m.run(900)
check('Moisture during motion removes permission and stops drive',!m.output&&!m.velocity&&m.blocked)
m.wet=false;m.run(600)
check('Drying cannot restart held command',m.output&&m.blocked&&!m.velocity)
m.press('');m.press('Left');m.run(200)
check('Fresh dry command moves drive',m.vx<0)
for(let dir of ['Left','Right']){
 m=fresh({speed:.9,brake:.6});m.press(dir);m.run(8000)
 check(dir+' predictive stop holds throughout residual swing',m.guardCount===1&&m.blocked&&!m.velocity&&m.minGap>=.27)
 m.press('');m.run(300);m.press(dir==='Left'?'Right':'Left');m.run(250)
 check(dir+' stop allows a fresh retreat command',dir==='Left'?m.vx>0:m.vx<0)
}
m=fresh({touch:false,wet:true,referenceBlind:true,paddleStuck:true})
m.press('Right');m.run(1000)
check('Wet loaded pad with unresponsive reference and stuck paddle inhibited',!m.everGranted&&!m.x&&!m.referenceOK)
m=fresh({referenceBlind:true})
check('Dry genuine grip with a nonresponsive reference stays inhibited',!m.output&&!m.referenceOK)
m=fresh({});m.press('Right');m.run(400);m.referenceBlind=true;m.run(800)
check('Loss of reference response during travel causes a stop',!m.output&&!m.velocity&&m.blocked)
}
assert.equal(extra.length,79)
fs.writeFileSync('../Additional-checks-v1.4.csv',extra.join('\n'))
console.log(extra.filter(x=>x.endsWith('FAIL')))
