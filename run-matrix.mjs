import {suite,columns} from './scenarios.mjs'
import {conditions} from './conditions.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const all=[],csv=(head,r)=>[head,...r].map(a=>a.join(',')).join('\n')
const summary=[]
for(const mode in conditions){
 const r=suite(mode)
 assert.equal(r.length,271)
 if(mode==='baseline'){
 const original=fs.readFileSync('baseline/v13.csv','utf8').trim().split('\n').slice(1)
 r.forEach((row,i)=>{let a=row.slice(0,14);if(i<26)a[10]='';assert.equal(a.join(','),original[i])})
 }
 all.push(...r)
 const stats=[mode,...['PASS','FAIL','REVIEW'].map(s=>r.filter(x=>x[1]===s).length),...[17,18,19,20,21].map(i=>r.filter(x=>x[i]).length),r.filter(x=>x[22]==='FAIL').length,Math.min(...r.map(x=>+x[10]))]
 summary.push(stats);console.log(stats)
 fs.writeFileSync('../run-'+mode+'.csv',csv(columns,r))
}
fs.writeFileSync('../Simulation-matrix-v1.4.csv',csv(columns,all))
fs.writeFileSync('../Summary-v1.4.csv',csv(['Conditions','Pass','Other check mismatch','Review','Gap below 25 cm','Overlap','Weak grip','False grip','Travel boundary hit','All legacy failures','Min gap cm'],summary))
