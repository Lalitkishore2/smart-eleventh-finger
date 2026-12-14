import {Dynamics} from './dynamics.mjs'
export class Model extends Dynamics{
 touch=false; force=0; threshold=40; delay=0; battery=87; x=0;y=1.35;time=0;stable=0;seq=0;last=0;queue=[];cmd='';output=false;blocked=false;reason='No touch';logs=[];moving='';age=0
 log(s){this.logs.unshift([this.time,s]);this.logs.length=80>this.logs.length?this.logs.length:80}
 press(c){if(this.cmd===c)return;this.cmd=c;if(!c)this.hold=false;this.blocked=!!c&&!this.output;this.recordBrake();this.log(c?'Remote '+c:'Remote neutral')}
 tick(){
 if(this.physical&&(!this.touch||this.force<this.threshold)&&this.velocity&&this.output)this.beginTrial()
 this.physical=this.touch&&this.force>=this.threshold
 this.sensePosition()
 this.guard()
 this.time+=10
 this.advance()
 this.sensePosition()
 const e=this.boardReady===undefined?this.error:0
 this.readForce=Math.max(0,Math.min(100,this.force+e*(3+1.5*Math.sin(this.time*.013))))
 this.cap=this.touch&&!this.glove||!!this.wet
 // Independent simulated channels, individually fault-injectable.
 // Virtual calibration pulse. A nonresponsive channel cannot report dry.
 const referenceBase=this.referenceBlind?0:(this.wet?75:12)-e*2+e*Math.sin(this.time*.023)
 const referenceTest=this.referenceBlind?0:referenceBase+20
 this.referenceOK=referenceTest-referenceBase>=15
 this.moisture=referenceBase>50
 this.paddle=!!this.paddleStuck||(!this.paddleOpen&&this.touch)
 this.valid=this.referenceOK&&this.paddle&&!this.moisture&&this.cap&&this.readForce>=this.threshold&&!this.sensor&&this.battery>0
 this.stable=this.valid?this.stable+10:0
 if(this.time%100===0&&this.battery&&!this.loss)this.queue.push({at:this.time+this.delay,t:this.time,seq:++this.seq,on:this.boardReady??(this.stable>=200),bad:this.invalid})
 this.queue=this.queue.filter(p=>{
 if(p.at>this.time)return true
 if(!p.bad&&p.t>this.last&&this.time-p.t<300){this.last=p.t;this.rx=p.on;this.received=p.seq}
 return false})
 this.age=this.time-this.last
 this.online=this.age<300
 let out=!!(this.online&&this.rx&&!this.stop&&!this.hold)
 if(out!==this.output)this.log(out?'Permission granted':'Permission withdrawn')
 this.output=out
 if(!out&&this.cmd)this.blocked=true
 this.reason=this.stop?'Emergency stop':this.hold?'Predictive stop':!this.online?'Heartbeat expired':out?this.blocked?'Release remote to rearm':'Granted':this.sensor?'Sensor fault':!this.referenceOK?'Reference fault':this.moisture?'Wet grip locked':!this.paddle?'Paddle open':!this.cap?'No touch':this.readForce<this.threshold?'Weak grip':'Waiting for packet'
 this.recordBrake()
 this.everGranted ||= this.output
 this.weakGrant ||= !!(this.output&&this.touch&&this.force<this.threshold&&this.readForce>=this.threshold)
 this.anyFalse ||= this.falseGrip
 this.observe()
 }
 run(ms=500){for(let i=0;i<ms;i+=10)this.tick();return this}
}
export function tests(){
 let rows=[]
 function check(name,setup,fn){let m=new Model;Object.assign(m,{touch:true,force:65},setup);m.run();let pass=fn(m);rows.push([name,!pass?'FAIL':m.minGap<.25||m.falseGrip?'REVIEW':'PASS',m.output?'Granted':'Denied',m.loadY.toFixed(3),m.reason,m])}
 const denied=m=>!m.output
 check('No contact',{touch:false,force:0},denied)
 check('Touch alone',{force:0},denied)
 check('Force alone',{touch:false},denied)
 check('Valid grip after debounce',{},m=>m.output)
 check('Grip alone stays still',{},m=>m.output&&m.run().y===1.35)
 check('Remote raises load',{},m=>{m.press('Up');return m.run().y>1.35})
 for(let [name,key,value] of [['Release','touch',false],['Radio loss','loss',true],['Power failure','battery',0],['Sensor fault','sensor',true],['Corrupt packets','invalid',true],['Emergency stop','stop',true],['Excess latency','delay',350]]){
 check(name+' stops motion',{},m=>{m.press('Up');m.run(100);m[key]=value;m.run(key==='stop'?10:key==='touch'||key==='sensor'?100:300);let y=m.y;return !m.output&&m.vy>0&&m.run(400).y>y&&!m.velocity})}
 for(let k of ['loss','touch','stop'])check('No restart after '+k,{},m=>{m.press('Up');m.run(150);m[k]=!m[k];m.run(800);let y=m.y;m[k]=!m[k];m.run();let ok=m.output&&m.blocked&&m.y===y;m.press('');m.press('Up');return ok&&m.run(100).y>y})
 check('Insulating gloves block touch',{glove:true},denied)
 check('Wet electrode alone',{wet:true,touch:false,force:0},denied)
 check('Below threshold',{force:39},denied)
 check('At threshold',{force:40},m=>m.output)
 for(let speed of [.3,.6,.9])check('Release at '+speed+' m/s',{speed},m=>{
  m.press('Right');m.run(1250);m.touch=false;m.run(1200)
  let t=m.trial
  return !m.velocity&&t.delay===50&&Math.abs(t.travel-(speed*.05+speed**2/(2*m.brake)))<.0001&&t.peak>.05
 })
 check('Swing persists after braking',{},m=>{m.press('Left');m.run(950);m.touch=false;m.run(700);let x=m.x,l=m.loadX;m.run(500);return x===m.x&&Math.abs(l-m.loadX)>.01})
 check('Swing decays at rest',{},m=>{m.press('Right');m.run(800);m.press('');m.run(1200);let a=Math.hypot(m.angle,m.omega);return a>.01&&m.run(30000)&&Math.hypot(m.angle,m.omega)<a*.05})
 check('Vertical release has no lateral swing',{},m=>{m.press('Down');m.run(650);m.touch=false;m.run(600);return m.trial.travel>0&&!m.velocity&&!m.angle})
 return rows
}
