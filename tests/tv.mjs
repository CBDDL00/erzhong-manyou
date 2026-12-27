import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
import {serve} from '../scripts/serve.mjs'

const remote=process.argv.slice(2).find(a=>/^https?:/.test(a))
const site=remote?{url:remote}:await serve()
const url=new URL(site.url)
url.search='?test'
url.hash='visit-dorm-door'
mkdirSync('reports',{recursive:true})
let browser
try{
 browser=await chromium.launch({
  channel:process.env.BROWSER_CHANNEL||(process.platform==='win32'?'msedge':'chrome'),
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
 })
 for(const mobile of [false,true]){
  const label=(remote?'live':'local')+'-tv-'+(mobile?'mobile':'desktop')
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:720},
   hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
  p.setDefaultTimeout(60000)
  const requests=[],errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if(r.url().includes('.mp4'))requests.push(r.url())})
  const dialog=p.locator('#tvPlayer'),video=dialog.locator('video'),prompt=p.locator('#tvPrompt')
  const shot=name=>p.screenshot({path:'reports/'+label+'-'+name+'.png'})
  const state=()=>p.evaluate(()=>{
   const {player,camera}=campusTest
   return [player.eye,player.turn,...player.p.toArray(),...camera.quaternion.toArray(),location.hash]
  })
  const click=selector=>mobile?p.tap(selector):p.click(selector)
  async function start(){
   if(mobile)await prompt.tap()
   else await p.keyboard.press('e')
   await dialog.waitFor()
   await p.waitForFunction(()=>{
    const v=document.querySelector('#tvPlayer video')
    return !v.paused&&v.videoWidth>0&&v.currentTime>.12
   })
  }
  async function format(){
   const data=await video.evaluate(v=>{
    const r=v.getBoundingClientRect(),close=document.getElementById('tvClose').getBoundingClientRect()
    return {size:[v.videoWidth,v.videoHeight],ratio:r.width/r.height,fit:getComputedStyle(v).objectFit,
      visible:r.top>=0&&r.bottom<=innerHeight&&close.top>=0&&close.right<=innerWidth&&close.height>=40}
   })
   assert.deepEqual(data.size,[576,1024])
   assert(data.visible&&data.fit==='contain'&&Math.abs(data.ratio-9/16)<.005,JSON.stringify(data))
  }
  async function restored(before){
   await dialog.waitFor({state:'hidden'})
   await prompt.waitFor()
   assert(await video.evaluate(v=>v.paused&&!v.hasAttribute('src')))
   assert.deepEqual(await state(),before)
  }
  try{
   const response=await p.goto(url.href,{waitUntil:'domcontentloaded'})
   assert.equal(response.status(),200)
   await p.waitForFunction(()=>window.campusTest?.player.eye&&campusTest.scene.getObjectByName('五楼走廊小电视')?.visible)
   assert(await prompt.isHidden())
   await shot('door')
   // Walk towards the door along the same aisle as a normal visit.
   if(mobile){
    const r=await p.locator('#pad').boundingBox()
    await p.mouse.move(r.x+r.width/2,r.y+10)
    await p.mouse.down()
   }else await p.keyboard.down('w')
   await prompt.waitFor()
   if(mobile)await p.mouse.up()
   else await p.keyboard.up('w')
   assert.equal(await prompt.innerText(),mobile?'查看神秘视频':'E · 查看神秘视频')
   // Face the screen at an ordinary viewing distance for the playback checks.
   await p.evaluate(()=>{
    const {player,scene}=campusTest,tv=scene.getObjectByName('五楼走廊小电视')
    const {x,y,z}=tv.position,a=tv.rotation.y
    player.place(x+1.42*Math.sin(a),y,z+1.42*Math.cos(a),a-Math.PI,true,.025)
   })
   await prompt.waitFor()
   await shot('prompt')
   assert(await video.evaluate(v=>v.networkState===0&&!v.autoplay&&!v.hasAttribute('src')))
   assert.deepEqual(requests,[],'video requested before interaction')
   const before=await state()
   console.log(label,'no video requests before activation')
   await start()
   assert(requests.length>0)
   await format()
   await shot('clip')
   await p.keyboard.press('v')
   await p.keyboard.press('f')
   assert.deepEqual(await state(),before)
   if(mobile)await click('#tvClose')
   else await p.keyboard.press('Escape')
   await restored(before)
   await start()
   if(mobile){
    await p.setViewportSize({width:844,height:390})
    await p.waitForFunction(()=>innerWidth>innerHeight)
    await format()
    await shot('wide')
   }
   // Seek near the end and let the media element dispatch a real ended event.
   await video.evaluate(v=>{v.currentTime=v.duration-.65})
   await restored(before)
   await start()
   await click('#tvClose')
   await restored(before)
   await p.keyboard.down('s')
   await prompt.waitFor({state:'hidden'})
   await p.keyboard.up('s')
   assert.deepEqual(errors,[])
   console.log(label,'PASS: interaction, portrait video, exit, replay, end, movement')
  }catch(e){
   console.error(label,errors,await video.evaluate(v=>[v.error?.message,v.currentSrc,v.readyState,v.currentTime]).catch(()=>null))
   await shot('failure').catch(()=>{})
   throw e
  }finally{await p.close()}
 }
}finally{
 await browser?.close()
 site.server?.close()
}
