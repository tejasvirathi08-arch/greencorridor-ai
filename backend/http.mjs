import {reports} from './supabase.mjs'
import {scenario} from './exercise.mjs'
import {preview} from './roads.mjs'
import {notify,subscribe} from './stream.mjs'
import {readFileSync} from 'node:fs'
import {api} from './routes.mjs'
import {check} from './validation.mjs'

export const port=Number(process.env.PORT||3000)

export async function handleRequest(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: https://tile.openstreetmap.org; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 try{
  check(['localhost','127.0.0.1'].some(h=>req.headers.host===h+':'+port),'Local only',403)
  if(req.method==='GET'&&req.url==='/ready'){
   res.setHeader('Content-Type','application/json')
   return res.end(JSON.stringify({rehearsal:process.env.DB===':memory:'}))
  }
  if(req.method==='GET'&&req.url.startsWith('/exercise?')){
   const result=scenario(req.url)
   if(!result)res.statusCode=400
   res.setHeader('Content-Type','application/json')
   return res.end(JSON.stringify(result))
  }
  const portal={'/lab/':'lab.html','/lab.js':'lab.js','/hub/':'hub.html','/hub.js':'hub.js','/rehearse.js':'rehearse.js','/hub.css':'hub.css','/manifest.webmanifest':'manifest.webmanifest','/icon-192.png':'icon-192.png','/icon-512.png':'icon-512.png','/citizen/':'index.html','/command/':'index.html','/portal.js':'portal.js','/portal.css':'portal.css','/sw.js':'sw.js','/theme.js':'theme.js','/theme.css':'theme.css'}[req.url]
  if(req.method==='GET'&&typeof portal==='string'){
   res.setHeader('Content-Type',({'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','png':'image/png','webmanifest':'application/manifest+json'})[portal.split('.').at(-1)])
   return res.end(readFileSync(new URL('../portal/'+portal,import.meta.url)))
  }
  const legacy=req.url.startsWith('/console/')
  const files={'/':'index.html','/app.js':'app.js','/style.css':'style.css'}
  if(legacy)Object.assign(files,{'/operations.js':'operations.js','/vendor/leaflet.js':'vendor/leaflet.js','/vendor/leaflet.css':'vendor/leaflet.css'})
  const file=files[legacy?req.url.slice(8):req.url]
  if(req.method==='GET' && typeof file==='string'){
   res.setHeader('Content-Type',({'html':'text/html','js':'text/javascript','css':'text/css'})[file.split('.').at(-1)]+'; charset=utf-8')
   return res.end(readFileSync(new URL((legacy?'../console/':'../public/')+file,import.meta.url)))
  }
  check(req.method==='POST' && req.headers['content-type']==='application/json')
  check(!req.headers.origin||req.headers.origin==='http://'+req.headers.host,'Invalid origin',403)
  let body=''
  req.setEncoding('utf8')
  for await(const chunk of req){body+=chunk;check(body.length<8192)}
  const b=JSON.parse(body)
  check(b && typeof b==='object' && (b.id===undefined||Number.isSafeInteger(b.id)) && (b.driver===undefined||Number.isSafeInteger(b.driver)))
  if(req.url==='/cloud/reports'){
   res.setHeader('Content-Type','application/json')
   const rows=await reports(b.action,b)
   return res.end(JSON.stringify(rows))
  }
  if(req.url==='/stream')return subscribe(res,req.headers.authorization?.slice(7)||'')
  if(req.url==='/roads'){
   const result=await preview(b,req.headers.authorization?.slice(7)||'')
   res.setHeader('Content-Type','application/json')
   return res.end(JSON.stringify(result))
  }
  const result=api(req.url,b,req.headers.authorization?.slice(7)||'')
  if(!['/state','/lab','/demo','/login','/audit','/track'].includes(req.url)||b.cancel||b.rating)notify()
  res.setHeader('Content-Type','application/json')
  res.end(JSON.stringify(result))
 }catch(e){
  res.statusCode=e.status||((e instanceof SyntaxError || e instanceof TypeError)?400:500)
  if(res.statusCode===500) console.error(e)
  res.end(JSON.stringify({error:e.status?e.message:'Request failed.'}))
 }
}
