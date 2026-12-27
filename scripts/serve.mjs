import {createServer} from 'node:http'
import {createReadStream,readFileSync,statSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
// Open the file on demand. Mobile media players may probe a few bytes
// before requesting a larger range or seeking to a different timestamp.
function serveClip(req,res){
  const file=new URL('../web/assets/wassup.mp4',import.meta.url)
  const size=statSync(file).size
  const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/)
  let start=0,end=size-1
  res.setHeader('Content-Type','video/mp4')
  res.setHeader('Accept-Ranges','bytes')
  if(range){
    start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
    if(range[1]&&range[2])end=Math.min(end,Number(range[2]))
    if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  }
  res.writeHead(range?206:200,{'Content-Length':end-start+1})
  if(req.method==='HEAD')return res.end()
  const stream=createReadStream(file,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
}
export async function serve(port=0) {
  const html = readFileSync(new URL('../web/index.html',import.meta.url))
  const models=new Map(['naiwa','ElegantInspector','ElegantInspector-Umbrella'].map(name=>[name+'.glb',readFileSync(new URL('../web/assets/'+name+'.glb',import.meta.url))]))
  const server=createServer((req,res)=>{
    const path=req.url.split('?')[0]
    if(/^\/(?:erzhong-manyou\/)?assets\/wassup\.mp4$/.test(path))return serveClip(req,res)
    const file=path.match(/^\/(?:erzhong-manyou\/)?assets\/([\w-]+\.glb)$/)?.[1]
    if(models.has(file)){
      const data=models.get(file)
      res.writeHead(200,{'Content-Type':'model/gltf-binary','Content-Length':data.length})
      return res.end(data)
    }
    if (path==='/favicon.ico') return res.writeHead(204).end()
    if(!/^\/(?:[a-zA-Z0-9._-]+\/)?(?:index\.html)?$/.test(path))
      return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff','Content-Length':html.length})
    res.end(html)
  })
  await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
  return {server,url:'http://127.0.0.1:'+server.address().port+'/erzhong-manyou/'}
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log((await serve(4173)).url)
