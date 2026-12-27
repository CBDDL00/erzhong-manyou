import {build} from 'esbuild'
import {readFileSync, mkdirSync, writeFileSync, readdirSync, copyFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read = file => readFileSync(file, 'utf8').replaceAll('\r\n','\n')
const models=['naiwa','ElegantInspector','ElegantInspector-Umbrella']
const template = read('src/page.html')
  .replace('/*REVIEW*/', () => read('src/review.css'))
  .replace('<!--REVIEW-->', () => read('src/review.html'))
for(const output of ['dist','web']){
  const online=output==='web'
  const result = await build({
    entryPoints: ['src/app.js'], bundle: true, loader: {'.glb':online?'file':'binary'}, outdir:output,assetNames:'assets/[name]',
    format:'iife', write:false, minify:true, target:'es2020', legalComments:'none',
    metafile:true
  })
  const inputs = Object.keys(result.metafile.inputs)
  assert(inputs.includes('assets/naiwa.glb'))
  for (const file of readdirSync('src').filter(f => f.endsWith('.js')))
    assert(inputs.includes('src/'+file), 'Unused module: '+file)
  const licenses = ['licenses/THREE-LICENSE.txt','licenses/UPSTREAM-MIT.txt'].map(read).join('\n')
  const script = result.outputFiles.find(f=>f.path.endsWith('.js')).text.replaceAll('</script','<\\/script')
  const html = template.replace('<!--APP-->', () => '<script>\n'+script+'\n</script>\n<!--\n'+licenses+'\n-->')
  assert(!html.includes('<!--APP-->') && html.includes('id="visits"'))
  assert(!/<(?:script|img|audio|video|iframe|source)\b[^>]*\bsrc\s*=|@import\s|url\(\s*["']?(?:https?:|file:|\/)/i.test(html), 'Unexpected external resource')
  // Keep the optional video separate from both the HTML and the model loader.
  mkdirSync(output+'/assets',{recursive:true})
  copyFileSync('assets/wassup.mp4',output+'/assets/wassup.mp4')
  if(online){
    for(const name of models){
      const asset=result.outputFiles.find(f=>f.path.endsWith(name+'.glb'))
      assert(asset && html.includes('assets/'+name+'.glb'))
      writeFileSync('web/assets/'+name+'.glb',asset.contents)
    }
  }
  assert(readdirSync(output).every(f => f==='index.html'||f==='assets'), 'Unexpected file in output directory')
  writeFileSync(output+'/index.html',html)
  console.log(output+'/index.html',Buffer.byteLength(html),'bytes. Bundled modules:', inputs.length)
}
