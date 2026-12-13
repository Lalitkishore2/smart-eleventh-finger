import baseline from './baseline/data.json' with {type:'json'}
import {useCondition} from './conditions.mjs'
import {Model,tests} from './model.mjs'
export const profiles={
 normal:['Grip release',{}],
 high:['High lift',{y:1.95}],
 low:['Low lift',{y:.82}],
 sway:['Initial sway',{angle:.16}],
 slow:['Delayed radio',{delay:200}],
 loss:['Signal loss',{}],
 power:['Battery failure',{}],
 estop:['Emergency stop',{}],
 glove:['Insulating gloves',{glove:true}],
 wet:['Wet + loaded pad',{wet:true}],
 left:['Toward guide',{x:.25}],
 up:['Hoist up',{y:.95}],
 down:['Lower coil',{y:1.95}]
}
export function setup(key,speed,brake){
 let m=Object.assign(new Model,{force:65,touch:key!=='wet',speed,brake},profiles[key][1])
 m.log(profiles[key][0]+' trial')
 return m
}
export function event(m,key){
 if(m.time===600)m.press(({left:'Left',up:'Up',down:'Down'})[key]||'Right')
 if(m.time===1850){
  if(key==='loss')m.loss=true
  else if(key==='power')m.battery=0
  else if(key==='estop')m.stop=true
  else if(!['wet','glove'].includes(key)){m.touch=false;m.force=0}
  if(["power","loss","estop"].includes(key)&&m.velocity&&!m.hold)m.beginTrial()
  m.log(profiles[key][0]+' event')
 }
 if(m.time===2550)m.press('')
}
export const columns=['Scenario','Result','Permission','Height (m)','Observation','Travel setting (m/s)','Brake (m/s²)','Stop (ms)','Travel (cm)','Peak sway (cm)','Min plan gap (cm)','v1.2 result','v1.2 gap (cm)','Protective stops','Mode','Min estimated gap (cm)','Brake lag (ms)','Below 25 cm','Overlap','Weak grip grant','False grip','Travel boundary hit','Unmodified v1.3 check']
export function suite(mode='baseline'){
 useCondition(mode)
 let models=[]
 let rows=tests().map(row=>{let m=row.pop();models.push(m);return [...row,'','','','','',(m.minGap*100).toFixed(1)]})
 function push(name,m,pass,detail,review=false){
 models.push(m)
 let t=m.trial,cm=x=>x==null?'':(100*x).toFixed(1)
 rows.push([name,!pass?'FAIL':review?'REVIEW':'PASS',m.output?'Granted':'Denied',m.loadY.toFixed(3),detail,m.speed,m.brake,t?.end??'',cm(t?.travel),cm(t?.peak),cm(m.minGap),'','',m.guardCount])
 }
 for(let key in profiles)for(let speed of [.3,.6,.9])for(let brake of [.6,1.2,1.8]){
  let m=setup(key,speed,brake),peak=0,granted=false
  while(m.time<7850){event(m,key);m.tick();peak=Math.max(peak,m.velocity);granted||=m.output}
  let t=m.trial
  let ok=!m.velocity&&Number.isFinite(m.angle)&&!m.output&&!!t&&t.end>0&&t.end<=1900&&t.travel>0&&t.delay<=300
  if(m.guardCount){
   // An intervention must have a traceable prediction, real motion, a
   // measured stop and no gap violation, even after the load swings back.
   ok=ok&&granted&&peak>.1&&protectedStop(m)
  }else if(['normal','low','high','sway','slow'].includes(key)){
   let latency=key==='slow'?250:50
   ok=ok&&t.delay===latency&&Math.abs(t.travel-speed*(latency/1000+speed/(2*brake)))<.0001
  }
  if(key==='glove')ok=!granted&&!peak
  if(key==='wet')ok=!granted&&!peak&&m.moisture&&!m.paddle
  push(profiles[key][0],m,ok,key==='wet'?'Wet pad inhibited':m.guardCount?'Predictive stop':m.minGap<.25?'Worker proximity':key==='glove'?'No motion':t?.delay+' ms to brake',m.minGap<.25||m.falseGrip)
 }
 // Contact combinations with intentionally applied pressure, including false positives.
 for(let wet of [false,true])for(let glove of [false,true])for(let touch of [false,true])for(let force of [0,39,40,65]){
  let m=Object.assign(new Model,{touch,force,wet,glove}).run()
  push([wet?'Wet':'Dry',glove?'glove':'bare',touch?'contact':'no contact',force+'%'].join(' / '),m,m.output===(!wet&&touch&&!glove&&force>=40)&&!!m.everGranted===m.output,m.falseGrip?'False permission':m.reason,m.falseGrip)
 }
 for(let direction of ['Left','Right','Up','Down'])for(let delay of [0,100,200])for(let key of ['stop','loss','invalid','sensor','battery','touch','glove']){
  let m=Object.assign(new Model,{touch:true,force:65,delay}).run(600)
  m.press(direction);m.run(550);m.beginTrial()
  const restore=m[key];m[key]=key==='battery'?0:key!=='touch'
  m.run(1100)
  let stopped=!m.velocity&&!m.output&&m.blocked&&m.trial.delay<=300
  m[key]=restore;m.run(700)
  let ok=stopped&&m.output&&!m.velocity&&m.blocked
  m.press('');m.press(direction);m.run(150)
  push(direction+' / '+key+' / '+delay+' ms',m,ok&&m.velocity>0,'Held command blocked then rearmed',m.minGap<.25)
 }
 for(let [dir,val,axis] of [['Left',-1.05,'x'],['Right',1.65,'x'],['Up',2.05,'y'],['Down',.74,'y']])for(let brake of [.6,1.2,1.8]){
  let m=setup('normal',.9,brake).run();m.press(dir);m.run(6000)
  let ok=m.guardCount?axis==='x'&&m.hold&&!m.output&&Math.sign(val)*m.x>.1&&Math.abs(m.x)<Math.abs(val)&&protectedStop(m):Math.abs(m[axis]-val)<.001&&!m.velocity
  push(dir+' limit',m,ok,m.guardCount?'Stopped before limit':'End of travel',m.minGap<.25)
 }
 return rows.map((r,i)=>{
  const b=baseline[i]
  if(r[0]!==b[0]||r[5]!==b[5]||r[6]!==b[6])throw Error('Scenario order changed at '+i)
  r[11]=b[1];r[12]=b[10];r[13]??=0
  const m=models[i],legacy=r[1]
  r.push(mode,(100*m.minSeen).toFixed(1),m.lag,+(m.minGap<.25),+(m.minGap<0),+!!m.weakGrant,+!!m.anyFalse,+m.limitHit,legacy)
  if(m.minGap<.25||m.limitHit||m.weakGrant||m.anyFalse){
   r[1]='REVIEW'
   r[4]=[m.minGap<0?'Projected overlap':m.minGap<.25?'Gap under 25 cm':'',m.limitHit?'Travel boundary':'',m.weakGrant?'Weak grip granted':'',m.anyFalse?'False grip':''].filter(Boolean).join(' + ')
  }else if(legacy==='FAIL')r[4]='v1.3 check mismatch'
  return r
 })
}

function protectedStop(m){
 const t=m.trial
 return m.guardCount===1&&m.predicted<.27&&m.minGap>=.25&&!m.velocity&&t?.end>0&&t.delay<=300&&
  Math.abs(t.travel-t.coast-t.brakeSpeed**2/(2*m.brake))<.0001
}
