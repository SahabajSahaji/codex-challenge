import http from 'node:http'
import {readFile} from 'node:fs/promises'
const host='127.0.0.1:48371'
const types={html:'text/html',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',task:'application/octet-stream'}
let last='waiting'
http.createServer(async(req,res)=>{
  if(req.headers.host!==host) return res.writeHead(403).end()
  const path=req.url.split('?')[0]
  if(path==='/stats'){
    if(req.method==='POST' && req.headers.origin==='http://'+host){
      let data=''
      for await(const chunk of req){data+=chunk;if(data.length>2048)return res.writeHead(413).end()}
      try{last=JSON.stringify(JSON.parse(data));console.log(last)}catch{return res.writeHead(400).end()}
    }
    return res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(last)
  }
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^(index\.html|app\.js|track\.js|vendor\/[\w.-]+\.(js|mjs|wasm|task))$/.test(file))return res.writeHead(404).end()
  try{
    const body=await readFile(new URL(file,import.meta.url))
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()],'Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'unsafe-inline'; object-src 'none'"}).end(body)
  }catch{res.writeHead(404).end()}
}).listen(48371,'127.0.0.1',()=>console.log('http://'+host))
