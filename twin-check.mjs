import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {unzipSync} from 'fflate'
import fs from 'node:fs'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1400,height:980}})
 p.on('pageerror',e=>console.error(e))
 p.setDefaultTimeout(20000)
 await p.setContent(fs.readFileSync('dist/index.html','utf8'))
 console.log(await p.title())
 await p.getByText('Hardware & Twin').click()
 await p.click('#applyGrip')
 await p.waitForSelector('#permit:text("granted")')
 await p.screenshot({path:'/tmp/twin.jpg',fullPage:true})
 await p.keyboard.down('ArrowRight')
 await p.waitForSelector('#kinetics:text("Moving")')
 await p.click('#pin2')
 await p.waitForSelector('#permit:text("denied")')
 await p.keyboard.up('ArrowRight')
 console.log('Grip and wet lockout passed')
 await p.click('#pin2')
 await p.fill('#limit','80')
 await p.click('#flash')
 await p.waitForTimeout(800)
 assert.match(await p.innerText('#permit'),/denied/)
 await p.fill('#limit','40')
 await p.click('#flash')
 await p.waitForSelector('#permit:text("granted")')
 await p.click('#detach')
 await p.waitForSelector('#permit:text("denied")')
 for(const board of ['esp','uno']){
  await p.selectOption('#board',board)
  const downloaded=p.waitForEvent('download')
  await p.click('#wokwi')
  const file=await downloaded
  await file.saveAs('/workspace/'+file.suggestedFilename())
  const files=unzipSync(fs.readFileSync(await file.path()))
  assert.equal(new TextDecoder().decode(files['sketch.ino']),fs.readFileSync('hardware/'+(board==='esp'?'esp32s3/':'')+'sketch.ino','utf8'))
 }
 await p.evaluate(()=>{
  const readable=new ReadableStream({start(controller){
   window.pushLine=()=>controller.enqueue(new TextEncoder().encode('H1100651\n'))
  }})
  Object.defineProperty(navigator,'serial',{value:{requestPort:async()=>({open:async()=>{},readable,close:async()=>{}})}})
 })
 await p.click('#serial')
 await p.evaluate(()=>{window.timer=setInterval(window.pushLine,40)})
 await p.waitForSelector('#permit:text("granted")')
 await p.evaluate(()=>clearInterval(window.timer))
 await p.waitForSelector('#permit:text("denied")')
 await p.click('#serial')
 await p.getByText('3D Simulation').click()
 await p.click('#grip')
 await p.waitForSelector('#permit:text("granted")')
 console.log('Reconfiguration, release, both ZIPs, simulated USB loss and original simulator passed')
} finally {await browser.close()}
