import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,lstatSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const model=readFileSync('assets/naiwa.glb')
assert.equal(createHash('sha256').update(model).digest('hex'),'442ddd410991c3583660a22cda83c503ba860eaefb0723287c0e62a60995958a')
const gltf=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12)))
assert.deepEqual(gltf.animations.map(a=>a.name),['Idle','Walk','Run','Jump'])
const variants={
  'assets/ElegantInspector.glb':'c46c21a70fe2ed760a4dada084ad07674d2c602cad8c9ba3821fddb266ee6efe',
  'assets/ElegantInspector-Umbrella.glb':'6489a1eaa5812d5ede0e2b14cff23d5e223d097ff4d45572165e13b3b0db6fc8'
}
for(const [path,hash] of Object.entries(variants)){
  assert(lstatSync(path).isFile())
  assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'),hash)
}
const files=execFileSync('git',['ls-files','-z','--cached','--others','--exclude-standard'],{encoding:'utf8'}).split('\0').filter(Boolean)
const allowed=/^(?:\.gitignore|\.gitattributes|\.github\/workflows\/pages\.yml|(?:README|NOTICE|assets\/README)\.md|package(?:-lock)?\.json|licenses\/[\w.-]+\.txt|(?:scripts|tests)\/[\w-]+\.mjs|src\/(?:[\w-]+\.js|page\.html|review\.(?:html|css))|data\/(?:campus\.geojson|(?:map|layers|aerial-views)\.json))$/
const risks=[
  /\b(?:gh[pousr]_[\w]{24,}|github_pat_[\w]{20,}|AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9_-]{25,})/,
  /-----BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY-----/,
  /[a-z]:[\\/]Users[\\/]|file:\/\/\/[a-z]:|(?:CAB\d{5}|DSC\d{4,})\.JPG/i,
  /https?:\/\/[^/\s<>]{1,100}:[^/\s<>]+@/i,
  /(?:^|[^\w])(?:password|access_token|api_key|client_secret)\s*[:=]\s*["'][^"']{8,}/i,
  /[A-Za-z0-9+/]{4096}/
]
const video='assets/wassup.mp4'
assert(lstatSync(video).isFile())
const clip=readFileSync(video)
assert.equal(createHash('sha256').update(clip).digest('hex'),'9c237cd9f2e851b6b2c091a41c6432a03b80bebb0d07279f70a8b998e9be440b')
for(const output of ['web','dist']){
  assert.deepEqual(readdirSync(output).sort(),['assets','index.html'])
  assert(lstatSync(output+'/assets').isDirectory()&&lstatSync(output+'/'+video).isFile())
  assert(readFileSync(output+'/'+video).equals(clip),'Unexpected video in '+output)
}
assert.deepEqual(readdirSync('dist/assets'),['wassup.mp4'])
const models=['assets/naiwa.glb',...Object.keys(variants)]
assert.deepEqual(readdirSync('web/assets').sort(),[...models,video].map(p=>p.slice(7)).sort())
for(const path of models){
  assert(lstatSync('web/'+path).isFile())
  assert(readFileSync('web/'+path).equals(readFileSync(path)), 'Unexpected model: '+path)
}
for(const file of [...files,'dist/index.html','web/index.html']){
  const html=file==='dist/index.html'||file==='web/index.html'
  if(file===video||file==='assets/naiwa.glb'||Object.hasOwn(variants,file)){
    assert(lstatSync(file).isFile())
    continue
  }
  if(file==='docs/overview.png'){
    assert(lstatSync(file).isFile())
    const png=readFileSync(file)
    assert(png.subarray(0,8).toString('hex')==='89504e470d0a1a0a')
    assert(!/eXIf|tEXt|iTXt|zTXt/.test(png.toString('latin1')),'Unexpected metadata in preview')
    continue
  }
  assert(html||allowed.test(file),'Unexpected path: '+file)
  assert(lstatSync(file).isFile(),'Invalid file: '+file)
  let body=readFileSync(file,'utf8')
  if(file==='web/index.html'){
    for(const path of models)assert(body.includes('assets/'+path.slice(7)))
  }
  if(file==='dist/index.html'){
    for(const path of models){
      const encoded=readFileSync(path).toString('base64')
      assert(body.includes(encoded),'Missing or altered avatar')
      body=body.replace(encoded,'')
    }
  }
  assert(!body.includes('\0') && !body.includes('\uFFFD'),'Binary or bad Unicode: '+file)
  assert(!risks.some(re=>re.test(body)),'Review credentials, local paths or embedded data in '+file)
  if(file.endsWith('json')) JSON.parse(body)
  if(html){
    assert(body.includes(video)&&!body.includes('data:video/'))
    const player=body.match(/<video\b[^>]*>/i)?.[0]
    assert(player?.includes('preload="none"')&&!/\s(?:autoplay|src)\b/i.test(player))
    assert(body.includes('OpenStreetMap contributors')&&body.includes('开始漫游')&&body.includes('ZH2 Odyssey（二中奥德赛）'))
    assert(!body.includes('data:model/'))
    assert(Buffer.byteLength(body)<1800000,'Unexpected large public bundle')
  }
}
console.log(files.length,'tracked or candidate files checked. Public bundle OK.')
