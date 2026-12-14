import {bench} from './bench.js'
let twin=null
import {conditions,useCondition,current} from './conditions.mjs'
useCondition('combined')
import {profiles,event,setup,suite,columns} from './scenarios.mjs'
import {Model} from './model.mjs'
import {scene} from './scene.js'
import {createIcons,Scan,PanelTop,Hand,RotateCcw,Box,ScanSearch,Focus,Maximize,Workflow,Gamepad2,Info,Cpu,Activity,TriangleAlert,ClipboardCheck,BatteryFull,ArrowUp,ArrowLeft,ArrowDown,ArrowRight,LockKeyhole,Unlock,OctagonAlert,Radio,TowerControl,ShieldCheck,MousePointer2,Download,Play,HandGrab,Fingerprint,Gauge,RadioTower,Shield,Container} from 'lucide'
const icons={Scan,PanelTop,Hand,RotateCcw,Box,ScanSearch,Focus,Maximize,Workflow,Gamepad2,Info,Cpu,Activity,TriangleAlert,ClipboardCheck,BatteryFull,ArrowUp,ArrowLeft,ArrowDown,ArrowRight,LockKeyhole,Unlock,OctagonAlert,Radio,TowerControl,ShieldCheck,MousePointer2,Download,Play,HandGrab,Fingerprint,Gauge,RadioTower,Shield,Container}
let icon=n=>'<i data-lucide="'+n+'"></i>',refresh=()=>createIcons({icons}),$=id=>document.getElementById(id),m=new Model,tab=0,rows=[],history=[],cache={},view
const html=(id,s)=>{if(cache[id]!==s){$(id).innerHTML=s;cache[id]=s;return true}}
const tabs=['3D Simulation','Electronics','Live Monitoring','Fault Injection','Test Reports','Hardware & Twin']
let nav=document.querySelector('nav')
nav.innerHTML=tabs.map((t,i)=>'<button>'+icon(['box','cpu','activity','triangle-alert','clipboard-check','cpu'][i])+t+'</button>').join('')
const buttons=Array.from(nav.children)
buttons.forEach((b,i)=>b.onclick=()=>show(i))
nav.insertBefore(buttons[5],buttons[1])
const dirs=['Up','Left','','Right','Down']
$('pad').innerHTML=dirs.map(d=>d?'<button aria-label="'+d+'" title="Hold to move '+d+'">'+icon('arrow-'+d.toLowerCase())+'</button>':'<div id="center"></div>').join('')
let pointer=null,key=''
function release(){auto=false;pointer=null;key='';m.press('')}
for(let b of $('pad').querySelectorAll('button')){
 b.onpointerdown=e=>{if(auto||e.button!==0||m.cmd)return;b.setPointerCapture(e.pointerId);pointer=e.pointerId;m.press(b.ariaLabel)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{if(e.pointerId===pointer)release()}
 b.oncontextmenu=e=>e.preventDefault()
}
window.onblur=release
window.onkeydown=e=>{
 if(e.key==='Escape')stop(true)
 if(auto||e.target.type==='number')return
 if(e.target.tagName==='SELECT'||e.target.type==='range'||e.altKey||e.ctrlKey||e.metaKey)return
 let d=e.key.startsWith('Arrow')?e.key.slice(5):e.target.closest?.('#pad')&&[' ','Enter'].includes(e.key)?e.target.ariaLabel:null
 if(d){e.preventDefault();if(!e.repeat&&!m.cmd&&[0,3,5].includes(tab)){key=e.key;m.press(d)}}
 if(!e.repeat&&e.code==='KeyG'&&[0,3].includes(tab))grip()
}
window.onkeyup=e=>{if(key===e.key)release()}
const options=()=>Object.entries(conditions).map(([k,[name]])=>'<option value="'+k+'">'+name+'</option>').join('')
$('condition').innerHTML=options()
$('condition').value=current()
function changeMode(k){
 release();useCondition(k);$('condition').value=k
 m=new Model;history=[];settings();$('force').value=m.force
}
$('condition').onchange=e=>{changeMode(e.target.value);e.target.blur()}
let auto=false,running=false
function settings(){
 m.speed=+$('speed').value;m.brake=+$('brake').value
}
$('speed').onchange=$('brake').onchange=e=>{settings();e.target.blur()}
$('profile').innerHTML=Object.entries(profiles).map(([key,[name]])=>'<option value="'+key+'">'+name+'</option>').join('')
$('profile').onchange=e=>{e.target.blur();$('description').textContent=summary()}
function summary(){
 let k=$('profile').value
 return ({
 normal:'Drive right for 1.25 s, then release the grip with the remote held.',
 high:'Start with the coil center at 1.95 m. Compare sway with a low lift.',
 low:'Start at 0.82 m with a longer pendulum.',
 sway:'Start with the cable tilted 9.2° before the trolley moves.',
 slow:'Add 200 ms of packet delay during the release test.',
 loss:'Disconnect the radio during travel while the guide keeps holding.',
 power:'Cut handle power during travel and observe the heartbeat timeout.',
 estop:'Request an emergency stop during travel. Reset the stop before the next trial.',
 wet:'Apply 65% force to a wet pad with no hand present. The moisture reference and open paddle should keep permission off.',
 glove:'Block capacitive contact while the guide squeezes the handle.',
 left:'Travel toward the guide. Watch the plan gap as the coil swings.',
 up:'Start at 0.95 m and release while raising the coil.',
 down:'Start at 1.95 m and release during lowering.'
 })[k]
}
let active=''
function startTrial(key){
 release();active=key
 m=setup(key,+$('speed').value,+$('brake').value)
 history=[];$('force').value=m.force;auto=true
}
$('demo').onclick=()=>{if(auto){release();return}startTrial($('profile').value)}
function driveTest(){
 if(!auto)return
 event(m,active)
 if(m.time===1850)$('force').value=m.force
 if(m.time>=2550)release()
}
function telemetry(){
 const t=m.trial,cm=x=>x==null?'—':(x*100).toFixed(1)+' cm'
 const status=m.coasting?'Brake lag':auto?(m.touch?'Test running':'Released'):m.moving==='Braking'?'Braking':m.velocity?'Moving':Math.abs(m.omega)+Math.abs(m.angle)>.002?'Swinging':'At rest'
 $('kinetics').textContent=status+' · '+m.velocity.toFixed(2)+' m/s · '+(m.angle*180/Math.PI).toFixed(1)+'°'
 $('condition').disabled=!!(auto||m.velocity)
 $('assumptions').textContent=(m.walk?'Walking':'Fixed')+' · '+(m.error?120*m.error+' ms tracking lag + bias':'Ideal sensors')+' · '+m.lag+' ms brake lag'
 $('readings').textContent='True gap '+cm(m.gap)+'  ·  Estimated '+cm(m.seenGap)+'  ·  Minimum '+cm(m.minGap)+'  ·  Force reading '+(m.readForce??0).toFixed(1)+'%'
 $('readings').classList.toggle('risk',m.minGap<.25||m.weakGrant)
 $('profile').disabled=auto
 $('description').textContent=summary()
 const guardText=m.warning||(m.weakGrant?'Weak grip granted':m.minGap<0?'Overlap recorded':m.minGap<.25?'Gap violation':m.guardCount?'Stop recorded':'')
 $('proximity').textContent=(guardText?guardText+' · ':'')+'Plan gap '+cm(m.gap)
 $('proximity').classList.toggle('hazard',!!m.warning)
 $('demo').textContent=auto?'Cancel test':'▶  Run trial'
 $('touch').disabled=$('force').disabled=auto;$('demo').disabled=!auto&&(!!m.stop||tab!==0)
 $('speed').disabled=$('brake').disabled=!!(auto||m.velocity)
 const free=t?.freeTravel??t?.coast;const values=[['Before braking',cm(free)],['Braking distance',cm(free==null?null:t.travel-free)],['Total travel',cm(t?.travel)],['Time to stop',t?.end!=null?(t.end/1000).toFixed(2)+' s':'—'],['Peak sway',cm(t?.peak)]]
 html('metrics',values.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join(''))
 $('sensors').textContent='Paddle '+(m.paddle?'closed':'open')+' · Reference '+(!m.referenceOK?'fault':m.moisture?'wet':'dry')
 $('sensors').classList.toggle('review',!!m.moisture||!m.referenceOK)
 $('explain').textContent=m.guardCount?'Last stop · Forecast gap '+cm(m.stopPrediction)+' · Minimum true gap '+cm(m.minGap)+'. Return to neutral before a new command.':m.moisture?'Moisture lockout. The simulated grip cannot re-enable until the reference dries and the grip validates again.':t?'Event at '+t.speed.toFixed(2)+' m/s · '+(t.delay==null?'Awaiting brake':t.delay+' ms to request + '+m.lag+' ms lag')+' · Peak sideways travel '+cm(t.excursion)+' · Minimum plan gap '+cm(m.minGap)+'.':auto?'Trial running · '+profiles[active][0]:m.falseGrip?'Warning: permission without a hand. Reset to clear the simulated wet pad.':'Each trial resets the bay. For manual release, hold an arrow and press G. Travel setting applies horizontally.'
}
function grip(){m.touch=!m.touch;if(m.touch&&m.force<m.threshold)m.force=65;if(!m.touch)m.force=0;$('force').value=m.force;m.log(m.touch?'Grip applied':'Grip released')}
$('grip').onclick=()=>{if(auto)release();grip()}
$('touch').onclick=()=>{m.touch=!m.touch;m.log('Contact '+(m.touch?'on':'off'))}
$('force').oninput=e=>m.force=+e.target.value
function stop(v){if(auto)release();m.stop=v;m.log(v?'E-stop pressed':'E-stop reset')}
$('estop').onclick=()=>stop(!m.stop)
$('reset').onclick=()=>{release();active='';$('profile').value='normal';m=new Model;history=[];$('speed').selectedIndex=$('brake').selectedIndex=1;$('force').value=m.force;camera(false);show(0)}
function camera(close){view?.view(close);$('viewName').textContent=close==='top'?'Overhead':close==='front'?'Front':close?'Smart handle':'Crane bay'}
$('closeView').onclick=()=>camera(true)
$('plan').onclick=()=>camera('top')
$('front').onclick=()=>camera('front')
$('home').onclick=()=>camera(false)
$('expand').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('stage').requestFullscreen()
$('force').onchange=e=>e.target.blur()
let faults={paddleOpen:'Paddle stuck open',paddleStuck:'Paddle stuck closed',referenceBlind:'Reference unresponsive',loss:'Radio disconnected',sensor:'Sensor failure',invalid:'Corrupt packets',glove:'Insulating gloves',wet:'Wet electrode',stop:'Emergency stop'}
function show(i){
 release()
 if(twin){
  twin.close()
  twin=null
  m=new Model
  settings()
  $('force').value=0
  history=[]
 }
 tab=i
 cache={}
 document.body.classList.toggle('twin',i===5)
 buttons.forEach((b,j)=>b.classList.toggle('on',i===j))
 $('left').hidden=![0,3,5].includes(i);$('controls').hidden=i!==0&&i!==5
 let d=$('detail');d.hidden=i===0;d.innerHTML=''
 if(i===5){
  m=new Model
  settings()
  history=[]
  twin=bench(m,release)
 }
 if(i===1)d.innerHTML='<h3>'+icon('cpu')+'Handle to crane</h3><div class="grid" id="circuits"></div><h3 style="margin-top:24px">Model assumptions</h3><p>The loaded pad, capacitive electrode and opposing spring paddle must agree for 200 ms with a dry moisture reference. The simulation assumes a hand closes the paddle and a single loaded pad does not. A separate reference electrode models wetness. A simulated message is sent every 100 ms. The receiver ignores corrupt, stale and out-of-order packets. Permission expires at 300 ms since the last accepted sample. A stop overrides permission. Return the remote to neutral before commanding movement again.</p><p>Grip sets contact and restores force to 65% if below threshold. Release clears both. Use the touch switch for independent contact. A wet electrode can mimic touch, even without a hand. The reference inhibits all detected wet grips, even genuine ones. A simulated calibration pulse must produce a response. A nonresponsive reference inhibits grip validation. A false dry reading that still responds to calibration may escape detection.</p><p>Travel is limited to −1.05 to 1.65 m horizontally and 0.74 to 2.05 m at the coil center at rest. A planar pendulum runs from the 4.2 m pivot to the coil center. Gravity is 9.81 m/s² and angular damping is 0.32 per second. Drive acceleration is 1 m/s². The hoist tops out at 0.4 m/s. The selected constant braking rate also applies to a stop and to travel limits. On loss of drive command, the simulation coasts for the selected lag before decelerating. This is separate from radio delay. Travel limits remain hard bounds. The original controller still forecasts immediate braking.</p><p>Release measurements start when a valid grip is lost in motion. Total travel tracks the drives through rest, including any travel before the braking request. Peak sway tracks the horizontal distance between coil center and trolley until the next drive command. Plan gap is the minimum horizontal separation between a rectangular coil footprint (1.432 × 1.10 m) and two 0.26 m radius body markers. A negative value indicates overlap. The markers omit limbs and height. Before each powered 10 ms interval, the local drive predicts that interval plus five seconds of braking and sway. A forecast gap below 27 cm triggers a stop and blocks a held remote until neutral. The review threshold remains 25 cm. The prediction assumes exact positions and braking, with no local processing delay. The walking profiles use staggered steps toward the load and back over eight seconds. The controller holds its latest position estimate constant in the forecast. The overhead view shows true outlines and yellow estimated worker rings. Combined conditions use 120 ms tracking lag, 4–8 cm outward bias, a +1.5 to +4.5 point force error and 180 ms brake lag. Severe doubles walking distance, tracking lag and errors, with 350 ms brake lag. These are repeatable assumptions, not crane measurements. The rod is visual only. There is no collision, hand force, rope elasticity or RF propagation model. The 10 ms simulation clock may slow on busy devices.</p>'
 if(i===2)d.innerHTML='<h3>'+icon('activity')+'Live signals · last 20 simulated seconds</h3><div class="grid">'+['Grip force (%)','Permission (0 / 1)','Packet age (0–500 ms, capped)','Coil center height (0–2.1 m)','Drive speed (m/s)','Sway (±1 m)'].map((t,j)=>'<div>'+t+'<output id="val'+j+'"></output><canvas width="550" height="180" id="graph'+j+'"></canvas></div>').join('')+'</div><h3 style="margin-top:25px">Event log</h3><div id="events"></div>'
 if(i===3){
 d.innerHTML='<div id="faults"><h3>'+icon('triangle-alert')+'Fault injection</h3><p>Press G to grip or release. Hold an arrow key to move while toggling faults. Esc triggers a stop. For hands-free testing, select a direction below to latch a command. Select it again to release.</p><div id="quick"><button id="qg">Grip</button><button id="qu">Up</button><button id="qd">Down</button></div>'+Object.entries(faults).map(([k,t])=>'<div class="line">'+t+'<button role="switch" aria-label="'+t+'" id="'+k+'"></button></div>').join('')+[['battery','Battery',100,'%'],['delay','Packet delay',500,' ms'],['threshold','Force threshold',100,'%']].map(([k,t,max,u])=>'<label class="line" style="display:block">'+t+'<output id="'+k+'val">'+m[k]+u+'</output><input type="range" id="'+k+'" min="'+(k==='threshold'?1:0)+'" max="'+max+'" step="'+(k==='delay'?10:1)+'" value="'+m[k]+'"></label>').join('')+'<button id="clear">Clear faults</button></div>'
 $('qg').onclick=grip
 for(let [id,direction] of [['qu','Up'],['qd','Down']])$(id).onclick=()=>{if(m.cmd){let old=m.cmd;release();if(old!==direction)m.press(direction)}else m.press(direction)}
 for(let k in faults)$(k).onclick=()=>{m[k]=!m[k];m.log(faults[k]+(m[k]?' on':' off'))}
 for(let k of ['battery','delay','threshold']){$(k).oninput=e=>{m[k]=+e.target.value;$(k+'val').textContent=m[k]+(k==='delay'?' ms':'%')};$(k).onchange=e=>e.target.blur()}
 $('clear').onclick=()=>{for(let k in faults)m[k]=false;Object.assign(m,{battery:87,delay:0,threshold:40});show(3)}
 }
 if(i===4){
 d.innerHTML='<h3>'+icon('clipboard-check')+'Simulation tests<span class="spacer"></span><button id="export">'+icon('download')+'Export CSV</button><button class="accent" id="run">'+icon('play')+'Run full suite</button></h3><label>Test conditions <select id="testMode"></select></label><p>Run 271 cases per condition. REVIEW highlights a clearance, grip or travel-boundary issue. FAIL marks other mismatches against v1.3, including its zero-lag stopping distances. CSV retains the original check separately. Results are simulations only.</p><label>Show <select id="filter"><option>All</option><option>Overlap</option><option>Weak grip</option><option>Original 30</option><option>Protective stops</option><option>REVIEW</option><option>FAIL</option><option>PASS</option></select></label><p></p><div id="results"></div>'
 $('testMode').innerHTML=options();$('testMode').value=current()
 $('filter').onchange=report
 $('run').onclick=()=>{
  const run=$('run'),mode=$('testMode').value
  running=true;run.disabled=true;run.textContent='Testing…'
  const url=URL.createObjectURL(new Blob([SUITE_WORKER],{type:'text/javascript'}))
  function finish(data){
   rows=data;running=false;URL.revokeObjectURL(url)
   if(tab===4){$('run').disabled=false;$('run').textContent='Run full suite';report()}
  }
  try{
   let worker=new Worker(url)
   worker.postMessage(mode);worker.onmessage=e=>{worker.terminate();finish(e.data)}
   worker.onerror=()=>{worker.terminate();const save=current();finish(suite(mode));useCondition(save)}
  }catch{const save=current();finish(suite(mode));useCondition(save)}
 }
 if(running){$('run').disabled=true;$('run').textContent='Testing…'}

 $('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[columns,...rows].map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download='v1.4-'+rows[0][14]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
 report()
 }
 refresh()
}
function report(){
 $('export').disabled=!rows.length
 if(!rows.length){$('results').textContent='Run the suite to inspect results. Tests do not change your manual session.';return}
 const filter=$('filter').value
 const selected=rows.filter(r=>filter==='All'||filter==='Overlap'&&r[18]||filter==='Weak grip'&&r[19]||r[1]===filter||filter==='Original 30'&&r[11]==='REVIEW'||filter==='Protective stops'&&r[13]>0)
 const cells=r=>r.map(c=>'<td class="'+(c==='PASS'?'ok':c==='REVIEW'?'review':c==='FAIL'?'bad':'')+'">'+c+'</td>').join('')
 $('results').innerHTML='<h3>'+conditions[rows[0][14]][0]+' · '+['PASS','REVIEW','FAIL'].map(k=>rows.filter(r=>r[1]===k).length+' '+k).join(' · ')+'</h3><p>'+rows.filter(r=>r[17]).length+' below 25 cm · '+rows.filter(r=>r[18]).length+' overlaps · '+rows.filter(r=>r[19]).length+' weak grips · '+rows.filter(r=>r[20]).length+' false grips</p><p>Showing '+selected.length+' of '+rows.length+'. Blank cells indicate measurements that do not apply or were not recorded. The CSV contains every case.</p><div class="sheet"><table><thead><tr><th>Replay</th>'+columns.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+selected.map(r=>{
 const entry=Object.entries(profiles).find(([k,[name]])=>name===r[0])
 return '<tr><td>'+(entry?'<button data-replay="'+entry[0]+'" data-speed="'+r[5]+'" data-brake="'+r[6]+'">Run</button>':'')+'</td>'+cells(r)+'</tr>'
 }).join('')+'</tbody></table></div>'
 $('results').querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>{
 const {replay,speed,brake}=b.dataset
 show(0);changeMode(rows[0][14])
 for(const id of ['speed','brake'])for(let opt of $(id).options)if(+opt.value===+b.dataset[id])opt.selected=true
 $('profile').value=replay;camera(false);startTrial(replay);window.scrollTo(0,0)
 })
}
function monitor(){
 for(let i=0;i<6;i++){
 let c=$('graph'+i).getContext('2d');c.clearRect(0,0,550,180);c.lineWidth=1;c.strokeStyle='#41464d'
 for(let y=15;y<180;y+=37.5){c.beginPath();c.moveTo(0,y);c.lineTo(550,y);c.stroke()}
 c.beginPath();history.forEach((a,j)=>c.lineTo(550-(history.length-1-j)*2.75,165-150*Math.min(1,i===5?(1+a[i])/2:a[i]/[100,1,500,2.1,1][i])));c.strokeStyle='#ffbc39';c.lineWidth=3;c.stroke()
 $('val'+i).textContent=history.at(-1)?.[i]??'—'
 }
 html('events',m.logs.map(([t,l])=>'<p>'+(t/1000).toFixed(2)+' s &nbsp; '+l+'</p>').join('')||'No events yet')
}
function update(){
 if(tab===2){monitor();return}
 if(tab===1){html('circuits',[['Grip sensors',(m.cap?'Touch detected':'No touch')+' · '+m.force+'% force'],['Opposing paddle',m.paddle?'Closed':'Open'],['Moisture reference',!m.referenceOK?'Fault':m.moisture?'Wet':'Dry'],['Protective stops',m.guardCount],['Controller',m.stable+' ms stable grip'],['Transmitter',m.battery+'% battery · sequence '+m.seq],['Receiver','Last accepted #'+(m.received||0)+' · '+m.age+' ms old'],['Permission',m.reason],['Remote',m.cmd||'Neutral']].map(([a,b])=>'<div><b>'+a+'</b><p>'+b+'</p></div>').join(''));return}
 if(tab===4)return
 twin?.draw()
 telemetry()
 let changed=false
 if(tab===3){
 $('qg').textContent=m.touch?'Release':'Grip'
 for(let [id,direction] of [['qu','Up'],['qd','Down']]){$(id).classList.toggle('active',m.cmd===direction);$(id).textContent=m.cmd===direction?'Neutral':direction}
 }
 if(tab===3)for(let k in faults)$(k).setAttribute('aria-checked',!!m[k])
 $('touch').setAttribute('aria-checked',m.touch)
 $('forceVal').textContent=m.force+'%';$('min').textContent='Threshold '+m.threshold+'%'
 $('permit').textContent=m.output?'Permission granted':m.stop?'Emergency stop':'Permission denied'
 $('permit').style.color=m.output?'var(--green)':m.stop?'#ff7474':'var(--a)'
 $('position').textContent='X '+m.x.toFixed(2)+' m   ↑ '+m.loadY.toFixed(2)+' m'
 for(let [id,v] of [['grip',icon(m.touch?'hand':'hand-grab')+(m.touch?'Release handle':'Grip handle')],['power',icon('battery-full')+m.battery+'%'],['center',icon(m.output?'unlock':'lock-keyhole')],['estop',icon('octagon-alert')+(m.stop?'Reset emergency stop':'Emergency stop')]])if(html(id,v))changed=true
 $('state').textContent=m.moving==='Braking'?'Braking':m.blocked?'Rearm':m.moving||(!m.output?'Locked':'Ready')
 $('hint').textContent=m.warning?m.warning:m.blocked?'Release remote to rearm':m.output?'Hold a direction or use arrow keys':m.reason==='No touch'?'Grip the handle to unlock motion':m.reason
 for(let b of $('pad').querySelectorAll('button'))b.classList.toggle('held',b.ariaLabel===m.cmd)
 if(html('path',[['fingerprint','Touch',m.cap?'Detected':'Inactive',m.cap],['gauge','Force',(m.readForce??0).toFixed(1)+'%',m.readForce>=m.threshold],['cpu','Controller',m.sensor?'Fault':(m.boardReady??(m.stable>=200))?'Valid':'Waiting',m.boardReady??(m.stable>=200)],['radio','RF link',m.online?'Online':'Lost',m.online],['shield','Permission',m.output?'Granted':'Denied',m.output]].map(([ic,t,v,on])=>'<div class="node '+(on?'ok':'')+'">'+icon(ic)+'<div>'+t+'<em>'+v+'</em></div></div>').join('<span class="connector"></span>')))changed=true
 if(changed)refresh()
}
show(0)
try{view=scene($('viewport'))}catch(e){console.error(e);$('viewport').innerHTML='<p style="padding:80px 20px">3D requires WebGL 2. Enable graphics acceleration or open in Chrome. Controller tests remain available.</p>'}
let last=performance.now(),acc=0,next=0
function frame(t){
 acc+=Math.min(250,t-last);last=t
 while(acc>=10){driveTest();twin?.tick();m.tick();acc-=10;if(m.time%100===0){history.push([m.force,+m.output,m.age,+m.loadY.toFixed(2),+m.velocity.toFixed(2),+m.offset.toFixed(3)]);if(history.length>201)history.shift()}}
 if(t>=next){update();next=t+50}
 if(!$('left').hidden)view?.draw(m)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
