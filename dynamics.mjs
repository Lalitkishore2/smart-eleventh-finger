import {conditions,current,position} from './conditions.mjs'
// SI units. Integrate a bounded drive over one controller interval.
const dt=.01
function drive(x,v,dir,limit,brake,lo,hi){
 const old=v
 // Bound the next velocity so a constant-deceleration stop fits in remaining travel.
 const room=dir>0?hi-x:x-lo
 const b=brake*dt/2
 const envelope=Math.max(0,Math.sqrt(Math.max(0,b*b+2*brake*(room-dir*v*dt/2)))-b)
 const target=dir*Math.min(limit,envelope)
 const rate=dir*v<0||Math.abs(target)<Math.abs(v)?brake:1
 v+=Math.max(-rate*dt,Math.min(rate*dt,target-v))
 if(Math.abs(v)<1e-9)v=0
 x+=(old+v)*dt/2
 if(x>=hi&&v>0||x<=lo&&v<0)v=0
 return [Math.min(hi,Math.max(lo,x)),v]
}
export class Dynamics{
 constructor(prediction=false){
  this.mode=prediction?'baseline':current()
  const [,walk,error,lag]=conditions[this.mode]
  Object.assign(this,{walk,error,lag})
 }
 guideX=-2;operatorX=2.94;seenGuide=-2;seenOperator=2.94;minSeen=Infinity
 sensePosition(){
  const e=this.error,t=this.time
  ;[this.guideX,this.operatorX]=position(t,this.walk)
  const [g,o]=position(t-120*e,this.walk)
  const bias=e*(.06+.02*Math.sin(.009*t))
  this.seenGuide=g-bias;this.seenOperator=o+bias
 }
 // Simulate one more energized interval followed by five seconds of passive
 // braking and swing. The local drive gate can remove torque each 10 ms.
 forecast(){
  const p=this.predictor??=new Dynamics(true)
  p.guideX=this.seenGuide;p.operatorX=this.seenOperator
  for(const key of ['x','y','vx','vy','angle','omega','speed','brake','damping'])p[key]=this[key]
  p.cmd=this.command;p.output=true
  p.advance()
  p.output=false
  let gap=p.gap
  for(let i=0;i<500;i++){
   p.advance()
   gap=Math.min(gap,p.gap)
  }
  return gap
 }
 guard(){
  if(!this.command)return
  this.predicted=this.forecast()
  if(this.predicted>=.27&&this.seenGap>=.25)return
  this.stopPrediction=this.predicted
  this.guardCount++
  this.guardAt=this.time
  this.hold=true
  this.blocked=true
  this.output=false
  if(this.velocity&&(!this.trial||this.trial.end!=null||this.trial.closed))this.beginTrial()
  this.recordBrake()
  this.log('Predictive stop · return remote to neutral')
 }
 guardCount=0
 hold=false
 damping=.32
 minGap=Infinity
 get gap(){return this.gapAt(this.guideX,this.operatorX)}
 get seenGap(){return this.gapAt(this.seenGuide,this.seenOperator)}
 gapAt(g,o){
  // Plan-view distance from the coil footprint to two simplified body circles.
  const x=this.loadX
  return Math.min(Math.hypot(Math.max(0,Math.abs(x-g)-.716),.18),Math.hypot(Math.max(0,Math.abs(x-o)-.716),.47))-.26
 }
 get falseGrip(){return !!(this.output&&!this.touch&&this.wet&&this.force>=this.threshold)}
 observe(){
  this.minSeen=Math.min(this.minSeen,this.seenGap)
  this.minGap=Math.min(this.minGap,this.gap)
  let flag=this.falseGrip?'Possible false grip':this.gap<=0?'Footprints overlap':this.gap<.25?'Near worker footprint':this.hold?'Predictive stop':!this.referenceOK?'Reference fault':this.moisture?'Wet grip locked':''
  if(flag!==this.warning&&flag)this.log(flag)
  this.warning=flag
 }
 vx=0;vy=0;angle=0;omega=0;speed=.6;brake=1.2;trial=null
 get length(){return 4.2-this.y}
 get offset(){return this.length*Math.sin(this.angle)}
 get loadX(){return this.x+this.offset}
 get loadY(){return 4.2-this.length*Math.cos(this.angle)}
 get velocity(){return Math.hypot(this.vx,this.vy)}
 get command(){return this.output&&!this.blocked?this.cmd:''}
 beginTrial(){
  this.trial={start:this.time,speed:this.velocity,travel:0,peak:Math.abs(this.offset),initial:this.loadX,excursion:0}
  this.log('Stopping measurement started')
 }
 lagLeft=0;coasting=false;wasDriven=false;limitHit=false
 advance(){
  const c=this.command,old=this.vx,x=this.x,y=this.y
  // Transport delay after a drive stop request. Continue at current
  // velocity until engagement. Preserve the physical travel boundaries.
  if(!c&&this.wasDriven&&this.velocity)this.lagLeft=this.lag
  this.wasDriven=!!c
  if(c)this.lagLeft=0
  this.coasting=this.lagLeft>0
  if(this.coasting){
   this.lagLeft-=10
   this.x+=this.vx*dt;this.y+=this.vy*dt
   if(this.x< -1.05||this.x>1.65){this.limitHit=true;this.vx=0;this.x=Math.min(1.65,Math.max(-1.05,this.x))}
   if(this.y<.74||this.y>2.05){this.limitHit=true;this.vy=0;this.y=Math.min(2.05,Math.max(.74,this.y))}
  }else{
  ;[this.x,this.vx]=drive(x,old,(c==='Right')-(c==='Left'),this.speed,this.brake,-1.05,1.65)
  ;[this.y,this.vy]=drive(y,this.vy,(c==='Up')-(c==='Down'),.4,this.brake,.74,2.05)
  }
  // Single planar pendulum with a moving pivot and variable hoist length.
  const ax=(this.vx-old)/dt,L=this.length
  this.omega+=dt*(-(9.81*Math.sin(this.angle)+ax*Math.cos(this.angle))/L+(2*this.vy/L-this.damping)*this.omega)
  this.angle+=dt*this.omega
  if(!this.velocity&&Math.abs(this.angle)+Math.abs(this.omega)<.00015)this.angle=this.omega=0
  this.moving=this.coasting?'Coasting':this.velocity?(c||'Braking'):c?'Limit':''
  const t=this.trial
  if(!t||t.closed)return
  if(c&&(t.delay!=null||t.end!=null)){t.closed=true;return}
  t.peak=Math.max(t.peak,Math.abs(this.offset))
  t.excursion=Math.max(t.excursion,Math.abs(this.loadX-t.initial))
  if(t.end==null){
   t.travel+=Math.hypot(this.x-x,this.y-y)
   if(this.coasting)t.freeTravel=t.travel
   if(!this.velocity){
    t.end=this.time-t.start
    this.log('Drive stopped after '+t.end+' ms · '+(100*t.travel).toFixed(1)+' cm')
   }
  }
 }
 recordBrake(){
  const t=this.trial
  if(t&&!t.closed&&t.delay==null&&!this.command){
   t.delay=this.time-t.start;t.coast=t.travel;t.brakeSpeed=this.velocity
   this.log('Brake requested after '+t.delay+' ms')
  }
 }
}
