import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'gc-'))
const root='http://127.0.0.1:32917/'
let server,seq=0
const offline=process.argv.includes('--handler')
async function request(url,opts={}){
 if(!offline)return fetch(url,opts)
 const target=new URL(url),id=++seq
 return new Promise(resolve=>{
  function receive(msg){
   if(msg.id!==id)return
   server.off('message',receive)
   resolve({status:msg.status,json:()=>JSON.parse(msg.value)})
  }
  server.on('message',receive)
  server.send({id,url:target.pathname+target.search,method:opts.method||'GET',headers:{host:target.host,...Object.fromEntries(new Headers(opts.headers))},body:opts.body})
 })
}
async function start(){
 server=spawn(process.execPath,[offline?'tests/handler.mjs':'server.mjs'],{env:{...process.env,PORT:'32917',DB:join(dir,'test.sqlite')},stdio:['ignore','pipe','inherit',...(offline?['ipc']:[])]})
 await once(server.stdout,'data')
}
async function stop(){server.kill();await once(server,'exit')}
async function post(path,body={},token='',expected=200){
 const r=await request(root+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
 const data=await r.json()
 assert.equal(r.status,expected,path+' '+JSON.stringify(data))
 return data
}
try{
 await start()
 const pair=await request(root+'exercise?closure=-1&density=0&wait=25&gap=5&first=A')
 assert.equal((await pair.json()).delta,175)
 for(const file of ['lab/','lab.js','hub/','rehearse.js','hub.css','hub.js','manifest.webmanifest','icon-192.png','icon-512.png','ready','','style.css','app.js','console/','console/style.css','console/app.js','console/operations.js','console/vendor/leaflet.js','console/vendor/leaflet.css','citizen/','command/','portal.js','portal.css','theme.js','theme.css','sw.js'])assert.equal((await request(root+file)).status,200)
 const [h,d,other,t,a]=await Promise.all([1,2,3,4,5].map(async demo=>(await post('login',{demo})).token))
 const user={name:'Sample',unit:'Test',role:'hospital',email:'demo@example.org',password:'testpassword123'}
 await post('register',user)
 await post('register',user,'',409)
 assert.equal((await post('state',{},a)).pending.length,0)
 await post('review',{id:1,status:'approved'},d,403)
 const second=(await post('login',user)).token
 const data={driver:2,pickup:'Durgapura',category:'Cardiac',severity:4,destination:'SMS Hospital Trauma Centre'}
 await post('dispatch',data,d,403)
 await post('dispatch',{...data,severity:6},h,400)
 const trip=await post('dispatch',data,h)
 await post('dispatch',data,second,409)
 assert.equal((await post('state',{},second)).trips.length,0)
 await post('trip',{...trip,action:'cancel'},second,403)
 const act=(action,who=d,status)=>post('trip',{...trip,action},who,status)
 await act('accept',other,403)
 await act('arrive',d,409)
 await act('accept')
 await post('trip',{...trip,action:'position',lat:26.9,lon:75.8},d)
 assert.equal((await post('state',{},h)).trips[0].lat,26.9)
 // Move to the same 500 m zone as the second vehicle before testing contention.
 await post('trip',{...trip,action:'position',lat:26.850,lon:75.797},d)
 assert.equal((await post('state',{},h)).trips[0].lat,26.850)
 const next=await post('dispatch',{...data,driver:3,severity:5},h)
 await post('trip',{...next,action:'accept'},other)
 assert.deepEqual((await post('state',{},t)).trips.map(x=>x.signal),['Reserved','Queued'])
 await post('trip',{...next,action:'cancel'},h)
 await act('restore',t)
 await act('resume',t)
 await act('arrive')
 await stop()
 await start()
 const after=await post('state',{},h)
 assert.equal(after.trips.find(x=>x.id===trip.id).lat,null)
 assert(after.fleet.every(x=>x.available))
 assert.equal((await post('lab',{scenario:'Normal',speed:56,density:400},h)).saved,400)
 await post('settings',{size:'Large',language:'Hindi'},h)
 await post('read',{},h)
 assert.equal((await post('state',{},h)).me.size,'Large')
 await post('logout',{},h)
 await post('state',{},h,401)
 console.log('Integration checks passed')
}finally{
 if(server.exitCode===null && !server.killed)await stop()
 rmSync(dir,{recursive:true})
}
