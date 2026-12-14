import {zipSync,strToU8} from 'fflate'
import {decode,emulate} from './board.mjs'
import avr from './hardware/handle.bin'
import uno from './hardware/sketch.ino'
import esp from './hardware/esp32s3/sketch.ino'
import espWires from './hardware/esp32s3/diagram.json'
import unoWires from './hardware/diagram.json'

const byId=id=>document.getElementById(id)
const source=(code,force,samples)=>code.replace('PERCENT = 40','PERCENT = '+force).replace('SAMPLES = 10','SAMPLES = '+samples)

function download(name,code,diagram){
  const files={'sketch.ino':strToU8(code),'diagram.json':strToU8(JSON.stringify(diagram,null,2))}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([zipSync(files)],{type:'application/zip'}))
  a.download=name+'.zip'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}

export function bench(model,release){
  const pins={touch:false,paddle:false,wet:false,force:65}
  let threshold=40,samples=10,run,packet,stamp=0,lines=[],port,reader,disposed=false,external=false
  const host=byId('bench')
  host.innerHTML=`
    <h3>Handle electronics</h3>
    <div class="line"><span id="device">Uno · AVR emulator</span><b id="led">OFF</b></div>
    <div id="pins">${['Touch','Paddle','Wet'].map((name,i)=>'<div class="line"><span>D'+(2+i)+' · '+name+'</span><button role="switch" aria-label="'+name+'" id="pin'+i+'"></button></div>').join('')}
    <label>Force · A0 <output id="potVal"></output><input aria-label="A0 force" id="pot" type="range" value="65"></label></div>
    <div class="line"><button id="applyGrip" class="accent">Grip</button><button id="detach">Release</button></div>
    <button id="serial">Connect USB board</button>
    <p id="usbStatus"></p>`
  byId('circuit').innerHTML=`
    <h3>Digital twin <span class="spacer"></span><span id="sync"></span></h3>
    <div id="wireMap"></div>
    <div class="line"><span>Serial monitor · 115200 baud</span><span id="reading"></span></div>
    <pre id="packets"></pre>
    <p>Grip, then hold a remote arrow. Release or switch Wet on while moving. The LED shows the board decision. Crane permission also requires a fresh receiver packet and a clear predictive check.</p>`
  byId('detail').innerHTML=`
    <h3>Firmware and wiring</h3>
    <div class="line editor"><label>Board <select id="board"><option value="esp">ESP32-S3 DevKitC-1</option><option value="uno">Arduino Uno</option></select></label>
    <label>Force (%) <input id="limit" required type="number" min="1" max="100" value="40"></label>
    <label>Samples <input id="ticks" required type="number" min="1" max="100" value="10"></label>
    <button id="flash" class="accent">Apply settings</button><button id="wokwi">Download Wokwi ZIP</button></div>
    <p id="applied"></p>
    <div class="grid"><div><h3>Bench connections</h3><table id="pinTable"></table>
    <p>Use three switches, each connecting its input to GND when closed. Use a 10 kΩ potentiometer between the indicated supply and GND. Connect its wiper to the force input.</p>
    <p>Open a matching Arduino project in Wokwi and replace sketch.ino and diagram.json with the ZIP contents. Set Touch and Paddle on, Wet off, then adjust force.</p>
    <p>For USB monitoring, flash the selected sketch separately. Use the board’s UART USB port with a Web Serial browser. The twin reads telemetry only. Both builds use switch and potentiometer substitutes for the handle sensors.</p></div>
    <div><h3>sketch.ino</h3><pre id="codeView"></pre></div></div>`

  function refresh(){
    const s3=byId('board').value==='esp'
    const labels=s3?['GPIO 4','GPIO 5','GPIO 6','GPIO 1','3.3 V']:['D2','D3','D4','A0','5 V']
    byId('pinTable').innerHTML=['Touch','Paddle','Wet','Force','Pot supply'].map((key,i)=>'<tr><td>'+key+'</td><td>'+labels[i]+'</td></tr>').join('')
    byId('codeView').textContent=source(s3?esp:uno,threshold,samples)
    byId('applied').textContent='Applied '+threshold+'% · '+samples+' samples (~'+samples*20+' ms). The browser executes the Uno binary. Board selection changes the wiring, source and ZIP. USB boards use their installed settings.'
  }
  function receive(line){
    const data=decode(line)
    if(!data)return
    packet=data
    stamp=performance.now()
    lines.unshift(line.trim())
    lines.length=Math.min(4,lines.length)
  }
  function restart(){
    packet=null
    lines=[]
    run=emulate(avr,threshold,samples,receive)
  }
  function lock(){
    release()
    model.output=false
    model.rx=false
    model.queue=[]
    model.stable=0
    model.boardReady=false
    packet=null
  }
  function offline(){
    external=false
    restart()
    byId('device').textContent='Uno · AVR emulator'
    byId('serial').textContent='Connect USB board'
    byId('usbStatus').textContent='Built-in emulator · no hardware needed'
    for(const el of host.querySelectorAll('#pins button,#pins input,#applyGrip,#detach'))el.disabled=false
  }
  async function disconnect(){
    lock()
    try{await reader?.cancel()}catch{}
  }
  byId('serial').onclick=async()=>{
    if(external){await disconnect();return}
    if(!navigator.serial){byId('usbStatus').textContent='Web Serial unavailable. Open the downloaded HTML in desktop Chrome or Edge.';return}
    const button=byId('serial')
    button.disabled=true
    let status=''
    try{
      port=await navigator.serial.requestPort()
      if(disposed)return
      await port.open({baudRate:115200})
      if(disposed)return
      reader=port.readable.getReader()
      lock()
      external=true
      button.disabled=false
      button.textContent='Disconnect USB'
      byId('device').textContent='USB telemetry'
      byId('usbStatus').textContent='Read only · 300 ms timeout'
      for(const el of host.querySelectorAll('#pins button,#pins input,#applyGrip,#detach'))el.disabled=true
      const decoder=new TextDecoder()
      let partial=''
      while(!disposed){
        const {value,done}=await reader.read()
        if(done)break
        const split=(partial+decoder.decode(value,{stream:true})).split('\n')
        partial=split.pop().slice(-64)
        split.forEach(receive)
      }
    }catch(e){status=e.message}
    finally{
      reader?.releaseLock()
      reader=null
      try{await port?.close()}catch{}
      if(!disposed){
        lock()
        Object.assign(pins,{touch:false,paddle:false})
        offline()
        button.disabled=false
        if(status)byId('usbStatus').textContent=status
      }
    }
  }
  byId('board').onchange=refresh
  byId('flash').onclick=()=>{
    if(!byId('limit').reportValidity()||!byId('ticks').reportValidity())return
    threshold=+byId('limit').value||40
    samples=+byId('ticks').value||10
    if(!external){lock();restart()}
    refresh()
  }
  byId('wokwi').onclick=()=>{
    const s3=byId('board').value==='esp'
    download(s3?'esp32s3':'uno',byId('codeView').textContent,s3?espWires:unoWires)
  }
  const channels=['touch','paddle','wet']
  channels.forEach((k,i)=>byId('pin'+i).onclick=()=>{pins[k]=!pins[k]})
  byId('pot').oninput=e=>pins.force=+e.target.value
  byId('applyGrip').onclick=()=>Object.assign(pins,{touch:true,paddle:true})
  byId('detach').onclick=()=>Object.assign(pins,{touch:false,paddle:false})
  offline()
  refresh()
  return {
    tick(){
      if(!external)run(pins,10)
      if(external&&packet&&performance.now()-stamp>300)lock()
      model.touch=!!packet?.touch
      model.wet=!!packet?.wet
      model.paddleOpen=!packet?.paddle
      model.paddleStuck=!!packet?.paddle
      model.force=packet?.force??0
      model.threshold=external?40:threshold
      model.boardReady=!!packet?.ready&&model.touch&&!model.wet&&model.paddleStuck
    },
    draw(){
      const data=external?packet||{}:pins
      channels.forEach((k,i)=>byId('pin'+i).setAttribute('aria-checked',!!data[k]))
      byId('potVal').textContent=(data.force??0)+'%'
      if(external)byId('pot').value=data.force??0
      byId('led').textContent=model.boardReady?'● READY':'○ OFF'
      byId('led').classList.toggle('ok',!!model.boardReady)
      byId('sync').textContent=packet?'Receiving':'Waiting for data'
      byId('reading').textContent=(packet?.force??0)+'%'
      byId('packets').textContent=lines.join('\n')
      byId('wireMap').innerHTML=['Touch','Paddle','Wet','Force'].map((name,i)=>{
        const active=i===3?data.force>0:data[channels[i]]
        const pin=external?['IN 1','IN 2','IN 3','ADC'][i]:['D2','D3','D4','A0'][i]
        return '<div class="wire '+(active?'hot':'')+'"><b>'+name+'</b><i></i><code>'+pin+'</code></div>'
      }).join('')+'<strong>'+(external?'USB':'UNO')+'</strong>'
    },
    close(){disposed=true;disconnect()}
  }
}
