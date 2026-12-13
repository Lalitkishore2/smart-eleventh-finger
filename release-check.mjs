import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1400,height:920}})
 p.on('pageerror',console.error)
 await p.goto('http://localhost:3000')
await p.selectOption('#condition','baseline')
 await p.click('#demo')
 await p.waitForSelector('#metrics b:text("0.55 s")')
 await p.waitForTimeout(800)
 console.log(await p.innerText('#metrics'),await p.innerText('#explain'))
 assert.match(await p.innerText('#metrics'),/18.0 cm/)
 await p.screenshot({path:'release.jpg',fullPage:true})
 await p.click('#reset')
 await p.click('#grip')
 await p.waitForSelector('#permit:text("granted")')
 // Dispatch release on the first matching telemetry update even under software rendering.
 await p.evaluate(()=>{
  const node=document.querySelector('#kinetics')
  const observer=new MutationObserver(()=>{
   if(node.textContent.includes('0.60 m/s')){
    observer.disconnect()
    document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'g',code:'KeyG',bubbles:true}))
   }
  })
  observer.observe(node,{childList:true})
 })
 await p.keyboard.down('ArrowLeft')
 await p.waitForSelector('#kinetics:text("Swinging")')
 await p.keyboard.up('ArrowLeft')
 console.log(await p.innerText('#metrics'))
 assert.match(await p.innerText('#metrics'),/15.0 cm/)
 await p.setViewportSize({width:390,height:850})
 await p.waitForTimeout(400)
 assert(await p.evaluate(()=>document.body.scrollWidth<=390))
}finally{await browser.close()}
