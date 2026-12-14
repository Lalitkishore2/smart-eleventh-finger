import {build} from 'esbuild'
import fs from 'node:fs'
const worker=(await build({entryPoints:['suite-worker.js'],bundle:true,minify:true,write:false})).outputFiles[0].text
let js=(await build({entryPoints:['app.js'],loader:{'.ino':'text','.bin':'binary'},define:{SUITE_WORKER:JSON.stringify(worker)},bundle:true,minify:true,write:false})).outputFiles[0].text
fs.mkdirSync('dist', {recursive: true})
fs.writeFileSync('dist/index.html',fs.readFileSync('page.html','utf8')+'<style>'+fs.readFileSync('style.css')+'</style><script>'+js.replaceAll('</script','<\\/script')+'</script>')
for(const lib of ['three','lucide','avr8js','fflate'])fs.appendFileSync('dist/index.html','<!-- '+lib+'\n'+fs.readFileSync('node_modules/'+lib+'/LICENSE')+' -->')
