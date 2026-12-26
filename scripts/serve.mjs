import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
export async function serve(port=0) {
  const html = readFileSync(new URL('../web/index.html',import.meta.url))
  const models=new Map(['naiwa','ElegantInspector','ElegantInspector-Umbrella'].map(name=>[name+'.glb',readFileSync(new URL('../web/assets/'+name+'.glb',import.meta.url))]))
  const server=createServer((req,res)=>{
    const path=req.url.split('?')[0]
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
