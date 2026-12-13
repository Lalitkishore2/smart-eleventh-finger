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
 damping=.32
 minGap=Infinity
 get gap(){
  // Plan-view distance from the coil footprint to two simplified body circles.
  return Math.min(...[[-2,.73],[2.94,1.02]].map(([x,z])=>Math.hypot(Math.max(0,Math.abs(this.loadX-x)-.716),Math.max(0,z-.55))-.26))
 }
 get falseGrip(){return !!(this.output&&!this.touch&&this.wet&&this.force>=this.threshold)}
 observe(){
  this.minGap=Math.min(this.minGap,this.gap)
  let flag=this.falseGrip?'Possible false grip':this.gap<=0?'Footprints overlap':this.gap<.25?'Near worker footprint':''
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
 advance(){
  const c=this.command,old=this.vx,x=this.x,y=this.y
  ;[this.x,this.vx]=drive(x,old,(c==='Right')-(c==='Left'),this.speed,this.brake,-1.05,1.65)
  ;[this.y,this.vy]=drive(y,this.vy,(c==='Up')-(c==='Down'),.4,this.brake,.74,2.05)
  // Single planar pendulum with a moving pivot and variable hoist length.
  const ax=(this.vx-old)/dt,L=this.length
  this.omega+=dt*(-(9.81*Math.sin(this.angle)+ax*Math.cos(this.angle))/L+(2*this.vy/L-this.damping)*this.omega)
  this.angle+=dt*this.omega
  if(!this.velocity&&Math.abs(this.angle)+Math.abs(this.omega)<.00015)this.angle=this.omega=0
  this.moving=this.velocity?(c||'Braking'):c?'Limit':''
  const t=this.trial
  if(!t||t.closed)return
  if(c&&(t.delay!=null||t.end!=null)){t.closed=true;return}
  t.peak=Math.max(t.peak,Math.abs(this.offset))
  t.excursion=Math.max(t.excursion,Math.abs(this.loadX-t.initial))
  if(t.end==null){
   t.travel+=Math.hypot(this.x-x,this.y-y)
   if(!this.velocity){
    t.end=this.time-t.start
    this.log('Drive stopped after '+t.end+' ms · '+(100*t.travel).toFixed(1)+' cm')
   }
  }
 }
 recordBrake(){
  const t=this.trial
  if(t&&!t.closed&&t.delay==null&&!this.command){
   t.delay=this.time-t.start;t.coast=t.travel
   this.log('Brake requested after '+t.delay+' ms')
  }
 }
}
