import {readFileSync} from 'node:fs'
import {check} from '../backend/validation.mjs'
import {credentials,digest,staff} from './auth.mjs'
import {citizen,dashboard,change} from './dispatch.mjs'
import {navigation} from './navigation.mjs'

const files=new Map([['/','web/index.html'],['/pilot.js','web/pilot.js'],['/pilot.css','web/pilot.css'],
 ['/leaflet.js','../console/vendor/leaflet.js'],['/leaflet.css','../console/vendor/leaflet.css']])
const types={js:'text/javascript',css:'text/css',html:'text/html'}
export function handler(store,origin){
 const site=new URL(origin)
 const tls=site.protocol==='https:'
 const cookie=tls?'__Host-gcp':'gcp'
 const limits=new Map()
 let pending=0
 function rate(key,limit,now){
  if(limits.size>2048){
   for(const [k,v] of limits)if(v.until<=now)limits.delete(k)
   check(limits.size<=2048,'Busy, try later',429)
  }
  let entry=limits.get(key)
  if(!entry||entry.until<=now)limits.set(key,entry={count:0,until:now+60000})
  check(++entry.count<=limit,'Too many attempts. Wait a minute.',429)
 }
 return async function serve(req,res){
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=(self)')
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'")
  res.setHeader('Content-Type','application/json; charset=utf-8')
  try{
   check(req.headers.host===site.host,'Invalid host',403)
   if(req.method==='GET'&&files.has(req.url)){
    const file=files.get(req.url)
    res.setHeader('Content-Type',types[file.split('.').at(-1)]+'; charset=utf-8')
    return res.end(readFileSync(new URL(file,import.meta.url)))
   }
   if(req.method==='GET'&&req.url==='/health'){
    store.one('SELECT 1')
    return res.end('{"ok":true}')
   }
   check(req.method==='POST'&&req.headers.origin===site.origin,'Invalid request origin',403)
   check(req.headers['content-type']==='application/json')
   const now=Date.now(),ip=req.socket.remoteAddress
   const path=req.url
   rate(ip,240,now)
   if(['/login','/register','/request','/preview'].includes(path))rate(ip+path,10,now)
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){raw+=chunk;check(raw.length<=4096,'Request too large',413)}
   const b=JSON.parse(raw)
   check(b&&typeof b==='object'&&!Array.isArray(b))
   for(const k of ['id','driver'])if(k in b)check(Number.isSafeInteger(b[k]))
   const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)||''
   const setSession=value=>res.setHeader('Set-Cookie',cookie+'='+value+'; Path=/; SameSite=Strict; HttpOnly; Max-Age='+(value?28800:0)+(tls?'; Secure':''))
   let result
   if(path==='/register'||path==='/login'){
    check(pending<2,'Busy, retry shortly',429)
    pending++
    try{result=await credentials(store,path.slice(1),b)}finally{pending--}
    if(result.token){setSession(result.token);result={ok:true}}
   }else if(path==='/preview'){
    const user=staff(store,token,true)
    check(b.consent===true,'Confirm external processing',403)
    result=await navigation(store,user,b.id)
    staff(store,token)
   }else{
    result=store.transaction(()=>{
     const ts=Date.now()
     store.cleanup(ts)
     if(path==='/request'||path==='/track')return citizen(store,b,ts,path==='/request')
     if(path==='/logout'){
      const old=store.one('SELECT staff FROM access WHERE digest=?',digest(token))
      store.run('DELETE FROM access WHERE digest=?',digest(token))
      if(old)store.record(old.staff,'logout')
      setSession('')
      return {ok:true}
     }
     const user=staff(store,token,path==='/change'||b.interaction===true)
     if(path==='/state')return dashboard(store,user,ts)
     if(path==='/change')return change(store,user,b,ts)
     check(false,'Unknown route',404)
    })
   }
   res.end(JSON.stringify(result))
  }catch(error){
   res.statusCode=error.status||(error instanceof SyntaxError?400:500)
   res.end(JSON.stringify({error:error.status?error.message:'Request failed'}))
  }
 }
}
