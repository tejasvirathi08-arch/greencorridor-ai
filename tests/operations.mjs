import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
process.env.DB=':memory:'
const {api}=await import('../backend/routes.mjs')
const {db}=await import('../backend/database.mjs')
const [h,d,other,t,a]=[1,2,3,4,5].map(demo=>api('/login',{demo}).token)
const stateOf=key=>api('/state',{},key)
const name=stateOf(h).destinations[0]
const data={driver:2,pickup:'Durgapura',category:'Cardiac',severity:4,destination:name}
const trip=api('/dispatch',data,h)
const next=api('/dispatch',{...data,driver:3,severity:5},h)
api('/trip',{...trip,action:'accept'},d)
api('/trip',{...next,action:'accept'},other)
assert.equal(stateOf(d).trips[0].signal,'Queued')
assert.equal(stateOf(d).trips.length,1)
assert.equal(stateOf(t).trips[0].pickup,undefined)
const cap={name,total:10,beds:4,icu:2,services:'Trauma'}
assert.throws(()=>api('/capacity',cap,d))
api('/capacity',cap,h)
assert.equal(stateOf(a).facilities[0].total,10)
assert.throws(()=>api('/capacity',{...cap,total:3},h))
assert.equal(stateOf(d).trips[0].recommended.name,name)
const road={id:3,mode:'Roadblock',density:90}
assert.throws(()=>api('/signal',road,h))
const original=stateOf(d).trips[0].route.points
api('/signal',road,t)
assert.notDeepEqual(stateOf(d).trips[0].route.points,original)
assert.throws(()=>api('/density',road,t))
api('/density',{id:4,density:65},t)
assert.equal(stateOf(d).roads[4].density,65)
api('/trip',{...trip,action:'position',lat:26.85,lon:75.797},d)
assert.equal(stateOf(h).trips.find(x=>x.id===trip.id).route.near,0)
const mark=(kind,key)=>api('/milestone',{...trip,kind},key)
assert.throws(()=>mark('SOS',other))
mark('Prepare',h)
mark('SOS',d)
mark('Breakdown',d)
for(const key of [h,d,t,a]){
 const elements={}
 const document={getElementById:id=>elements[id]??={dataset:{},style:{}},addEventListener(){},documentElement:{style:{}}}
 const source=readFileSync('console/operations.js','utf8')+'\n'+readFileSync('console/app.js','utf8').split('init().catch')[0]
 vm.runInNewContext(source+`
 drawNetwork=()=>{}
 state=snapshot
 show('desk')
 assert.ok($('page').innerHTML.includes('network'))
 assert.ok($('live').innerHTML.includes('GC-'))
 assert.ok(!$('live').innerHTML.includes('undefined'))
 `,{document,sessionStorage:{},snapshot:stateOf(key),assert})
}
api('/trip',{...trip,action:'arrive'},d)
assert.throws(()=>mark('Received',h))
mark('Handover',d)
mark('Received',h)
assert.throws(()=>api('/dispatch',data,h))
api('/manage',{id:2,action:'Available'},a)
assert.ok(stateOf(h).fleet.find(f=>f.id===2).available)
const user={role:'traffic',name:'Test',unit:'AB',email:'testuser',password:'demo-test-123'}
api('/register',user)
const key=api('/login',user).token
const id=stateOf(key).me.id
const manage=action=>api('/manage',{action,id},a)
manage('Suspend')
assert.throws(()=>stateOf(key))
assert.throws(()=>api('/login',user))
manage('Activate')
const {code}=manage('Reset')
const reset={email:user.email,code,password:'new-test-123'}
api('/recover',reset)
assert.throws(()=>api('/recover',reset))
assert.throws(()=>api('/login',user))
assert.ok(api('/login',reset).token)
const {handleRequest,port}=await import('../backend/http.mjs')
const {EventEmitter}=await import('node:events')
const stream=new EventEmitter()
let updates=''
Object.assign(stream,{setHeader(){},writeHead(code){assert.equal(code,200)},write(value){updates+=value}})
function request(url,body){
 return {url,method:'POST',headers:{host:'127.0.0.1:'+port,'content-type':'application/json',authorization:'Bearer '+h},setEncoding(){},async *[Symbol.asyncIterator](){yield JSON.stringify(body)}}
}
try{
 await handleRequest(request('/stream',{}),stream)
 await handleRequest(request('/capacity',cap),{setHeader(){},end(){}})
 assert.match(updates,/data: refresh/)
}finally{stream.emit('close')}
db.close()
console.log('Operations and role dashboard checks passed')
