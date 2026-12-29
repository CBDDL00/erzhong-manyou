import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {mkdirSync,readFileSync} from 'node:fs'
import {serve} from '../scripts/serve.mjs'

const target=process.argv.slice(2).find(a=>/^https?:/.test(a))
const site=target ? {url:target} : await serve()
const url = new URL(site.url)
url.search='?test'
mkdirSync('reports',{recursive:true})
let browser
try {
  browser = await chromium.launch({
    channel:process.env.BROWSER_CHANNEL || (process.platform==='win32'?'msedge':'chrome'),
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']
  })
  for(const mobile of [false,true]){
    const name=(target?'live-':'local-')+(mobile?'mobile':'desktop')
    const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:800},
      hasTouch:mobile,isMobile:mobile,deviceScaleFactor:1})
    const p=await ctx.newPage()
    const errors=[],models=[]
    p.on('request',req=>{
      const path=new URL(req.url()).pathname
      if(path.endsWith('.mp4'))errors.push('Unexpected video request during ordinary play')
      if(path.endsWith('.glb'))models.push(path.split('/').pop())
    })
    p.setDefaultTimeout(30000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',e=>{if(e.type()==='error') errors.push(e.text().slice(0,180))})
    p.on('requestfailed',r=>errors.push(r.url().slice(0,120)))
    p.on('response',r=>{if(r.status()>=400) errors.push('HTTP '+r.status())})
    const press=async sel=>mobile?p.tap(sel):p.click(sel)
    const shot=id=>p.screenshot({path:'reports/'+name+'-'+id+'.png',timeout:30000})
    try{
      const response=await p.goto(url.href,{waitUntil:'domcontentloaded',timeout:60000})
      assert.equal(response.status(),200)
      assert((await p.title()).includes('V3.9.7'))
      await p.waitForFunction(()=>window.campusTest?.frames>0 && campusTest.player.av.ready,null,{timeout:60000})
      const stats=await p.evaluate(()=>({
        triangles:campusTest.ren.info.render.triangles,meshes:campusTest.scene.children.length,
        ready:!!document.querySelector('#boot').hidden,overflow:document.documentElement.scrollWidth>innerWidth
      }))
      console.log(name,'overview',stats)
      assert(stats.ready&&!stats.overflow&&stats.triangles>1000)
      assert.deepEqual(models,['naiwa.glb'])
      if(!mobile)assert.equal(await p.evaluate(()=>campusTest.scene.children.find(o=>o.isDirectionalLight).shadow.mapSize.width),4096)
      await shot('overview')
      assert.equal(await p.isVisible('#quality'),mobile)
      if(mobile){
        const quality=()=>p.evaluate(()=>{
          const {ren,scene,camera}=campusTest
          const sun=scene.children.find(o=>o.isDirectionalLight)
          return {ratio:ren.getPixelRatio(),shadow:ren.shadowMap.enabled?sun.shadow.map.width:0,eye:camera.position.toArray()}
        })
        const auto=await quality()
        await press('#quality')
        await p.waitForSelector('#quality[aria-pressed="true"]:enabled')
        const hd=await quality()
        assert(hd.ratio>auto.ratio&&hd.shadow>auto.shadow)
        assert.deepEqual(hd.eye,auto.eye)
        await shot('hd')
        await press('#quality')
        await p.waitForSelector('#quality[aria-pressed="false"]:enabled')
        assert.deepEqual(await quality(),auto)
        assert.deepEqual(models,['naiwa.glb'])
      }
      await press('#updates')
      assert.match(await p.innerText('#news section:first-of-type'),/下课，去食堂！[\s\S]*取筷加饭处[\s\S]*轮滑社仓库/)
      assert((await p.innerText('#news')).includes('有神秘彩蛋等待发现'))
      await shot('news')
      await press('#news button')
      await press('#model')
      assert.equal(await p.getAttribute('#model','aria-pressed'),'true')
      await press('#model')
      await press('#enter')
      await p.waitForSelector('body.walking')
      await p.waitForFunction(()=>campusTest.player.actor.visible && campusTest.player.av.motion)
      await shot('walk')
      assert.equal(await p.isVisible('#landscape'),mobile)
      if(mobile){
        const before=await p.evaluate(()=>campusTest.player.p.toArray())
        await p.evaluate(()=>Object.defineProperty(document,'fullscreenEnabled',{value:false,configurable:true}))
        await press('#landscape')
        assert.match(await p.innerText('#toast'),/自动旋转/)
        await p.evaluate(()=>delete document.fullscreenEnabled)
        for(const [width,height] of [[568,320],[844,390]]){
          await p.setViewportSize({width,height})
          await p.waitForFunction(()=>campusTest.camera.aspect===innerWidth/innerHeight)
          await p.waitForFunction(()=>document.querySelector('#landscape span').textContent==='全屏')
          assert.deepEqual(await p.evaluate(()=>campusTest.player.p.toArray()),before)
          const overlap=await p.evaluate(()=>{
            const boxes=[]
            for(const id of ['where','tools','review','pad','actions']){
              const box=document.getElementById(id).getBoundingClientRect()
              if(!box.width||box.left<0||box.top<0||box.right>innerWidth||box.bottom>innerHeight)return id
              if(boxes.some(b=>box.left<b.right&&box.right>b.left&&box.top<b.bottom&&box.bottom>b.top))return id
              boxes.push(box)
            }
            return null
          })
          assert.equal(overlap,null)
          await shot('landscape-'+width)
        }
      }
      const start=await p.evaluate(()=>campusTest.player.p.toArray())
      if(mobile){
        const pad=p.locator('#pad')
        const box=await pad.boundingBox()
        assert(box)
        await p.mouse.move(box.x+box.width/2,box.y+10)
        await p.mouse.down()
      } else await p.keyboard.down('w')
      await p.waitForFunction(v=>campusTest.player.p.distanceTo({x:v[0],y:v[1],z:v[2]})>.06,start)
      if(mobile)await p.mouse.up()
      else await p.keyboard.up('w')
      console.log(name,'walk OK')
      const y=await p.evaluate(()=>campusTest.player.p.y)
      if(mobile)await press('#jump');else await p.keyboard.press('Space')
      await p.waitForFunction(base=>campusTest.player.p.y>base+.03,y)
      await press('#uniform')
      for(const s of ['long','short','original','inspector','umbrella']){
        await press('[data-style="'+s+'"]')
        await p.waitForFunction(style=>campusTest.player.av.kit.current===style,s)
      }
      assert.deepEqual(models,['naiwa.glb','ElegantInspector.glb','ElegantInspector-Umbrella.glb'])
      await shot('inspector')
      await press('#flip')
      await shot('uniform')
      await press('#finished')
      await shot('umbrella')
      await press('[id="uniform"]')
      await press('[data-style="inspector"]')
      await press('#finished')
      assert.equal(models.length,3)
      for(const [id,title,place] of [
        ['dining-meals','红绿套餐','学生食堂 · 一层'],['dining-rice','取筷加饭处','学生食堂 · 三层'],
        ['skate-store','轮滑球场旁','轮滑社仓库门口'],['skate-rack','轮滑社 · 器材架','轮滑社 · 器材仓库']
      ]){
        await press('#visit')
        const stop=p.locator('#choices .destination button').filter({hasText:title})
        if(mobile)await stop.tap();else await stop.click()
        await p.waitForFunction(([id,place])=>location.hash==='#visit-'+id && campusTest.player.eye &&
          document.getElementById('place').textContent===place,[id,place])
        await shot(id)
      }
      await press('#visit')
      const slope=p.locator('#choices .destination button').filter({hasText:'两栋宿舍之间的坡道'}).first()
      if(mobile)await slope.tap();else await slope.click()
      await p.waitForFunction(()=>location.hash==='#visit-dorm-rise' && campusTest.player.eye)
      await shot('dorm-rise')
      await press('#eye')
      await p.waitForFunction(()=>!campusTest.player.eye)
      await press('#flight')
      await p.waitForFunction(()=>campusTest.flying)
      await shot('flight')
      if(mobile){
        await p.setViewportSize({width:390,height:844})
        await p.waitForFunction(()=>campusTest.camera.aspect===innerWidth/innerHeight && campusTest.flying)
        await p.waitForFunction(()=>document.querySelector('#landscape span').textContent==='横屏')
      }
      await press('#flight')
      if(await p.locator('body.walking').count())await press('#return')
      await press('#mark')
      const {width,height}=p.viewportSize()
      if(mobile)await p.touchscreen.tap(width/2,height/2)
      else await p.mouse.click(width/2,height/2)
      await p.fill('#opinion','UI test')
      await press('#save')
      await press('#notes')
      const downloading=p.waitForEvent('download')
      await press('#export')
      const file=await (await downloading).path()
      const exported=JSON.parse(readFileSync(file,'utf8'))
      assert.ok((await p.title()).endsWith(exported.model))
      await p.setInputFiles('#jsonFile',file)
      await p.waitForFunction(()=>document.getElementById('feedback').textContent.includes('重复'))
      assert.equal(await p.textContent('#count'),'1')
      // Import both a previous release's notes and points on the new lowered road.
      async function importMarker(model,marker,count){
        const data={...exported,model,markers:[{...exported.markers[0],...marker}]}
        await p.setInputFiles('#jsonFile',{name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
        await p.waitForFunction(n=>document.getElementById('count').textContent===String(n),count)
      }
      await importMarker('V3.9.6',{note:'Earlier campus review'},2)
      await importMarker(exported.model,{position:{x:331.42,y:-2.905,z:104.63},note:'Lower road'},3)
      assert.deepEqual(errors,[])
      console.log(name,'PASS: campus, walk, jump, visit, flight, review roundtrip','and avatar + outfits')
    }catch(e){
      console.error(name,errors,await p.locator('#boot').textContent({timeout:1000}).catch(()=>'no boot'))
      await shot('failure').catch(()=>{})
      console.error(e.message.slice(0,550))
      process.exitCode=1
    }finally{await ctx.close()}
  }
}finally{
  await browser?.close()
  site.server?.close()
}
