// esbuild emits a relative URL for Pages and bytes for the offline HTML.
export async function modelBuffer(source){
 if(typeof source!=='string')return source.buffer
 const response=await fetch(source)
 if(!response.ok)throw Error('模型加载失败 '+response.status)
 return response.arrayBuffer()
}
