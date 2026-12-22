import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {storage} from '../pilot/database.mjs'
import {review} from '../pilot/auth.mjs'
import {handler} from '../pilot/http.mjs'
const db=storage(':memory:')
const origin='https://exercise.invalid'
const serve=handler(db,origin)
const password=randomBytes(25).toString('hex')
const hex=()=>randomBytes(32).toString('hex')
async function call(path,body,cookie='',status=200,source=origin){
 let reply,headers={}
 const req={method:body?'POST':'GET',socket:{remoteAddress:'127.0.0.1'},headers:{host:'exercise.invalid',origin:source,cookie,'content-type':'application/json'},url:path,setEncoding(){},async *[Symbol.asyncIterator](){yield JSON.stringify(body)}}
 const res={statusCode:200,setHeader(k,v){headers[k]=v},end(v){reply=v}}
 await serve(req,res)
 assert.equal(res.statusCode,status,path+' '+res.statusCode)
 return {headers,data:body?JSON.parse(reply):String(reply)}
}
for(const path of ['/','/pilot.js','/pilot.css','/leaflet.js','/leaflet.css','/health'])assert.ok((await call(path)).data.length)
await call('/login',{demo:5},'',400)
await call('/state',{},'',401)
await call('/register',{login:'a',role:'admin',password,unit:'HQ'},'',400)
await call('/state',{},'',403,'https://other.invalid')
async function setup(role,login){
 const user={role,login,password,unit:login+'-01'}
 const {id}=(await call('/register',user)).data
 await call('/login',user,'',403)
 review(db,id,'approved','CHECK-'+id)
 const res=await call('/login',user)
 assert.equal(res.data.token,undefined)
 const cookie=res.headers['Set-Cookie']
 for(const flag of ['Secure','HttpOnly','SameSite=Strict','__Host-gcp='])assert.ok(cookie.includes(flag))
 return {id,cookie:cookie.split(';')[0]}
}
const h=await setup('hospital','dispatch'),d=await setup('driver','unit'),other=await setup('driver','other'),t=await setup('traffic','observer')
const ask={ticket:hex(),pickup:'Test station',lat:26.85,lon:75.8,share:true}
const {id}=(await call('/request',ask)).data
assert.equal((await call('/request',ask)).data.id,id)
await call('/track',{ticket:hex()},'',404)
const state=async who=>(await call('/state',{},who.cookie)).data
assert.equal((await state(t)).jobs,undefined)
assert.equal((await state(h)).jobs[0].plat,undefined)
const assign={action:'assign',driver:d.id,id,destination:'Practice facility'}
await call('/change',assign,t.cookie,403)
await call('/change',assign,h.cookie)
await call('/change',assign,h.cookie,409)
assert.deepEqual((await state(other)).jobs,[])
await call('/change',{id,action:'accept'},other.cookie,403)
await call('/change',{id,action:'accept'},d.cookie)
const position={id,action:'position',lat:26.8,lon:75.79,accuracy:10,stamp:Date.now()}
await call('/change',position,d.cookie)
assert.equal((await state(h)).jobs[0].lat,26.8)
assert.deepEqual((await call('/track',ask)).data,{id,status:'active'})
await call('/preview',{id},d.cookie,403)
const original=globalThis.fetch
process.env.TOMTOM_KEY='test-fixture'
globalThis.fetch=async url=>{
 assert.ok(url.pathname.includes('26.80000,75.79000:26.85000,75.80000'))
 return {ok:true,json:async()=>({routes:[{summary:{travelTimeInSeconds:20,trafficDelayInSeconds:5},legs:[{points:[{latitude:26.8,longitude:75.79}]}]}]})}
}
assert.equal((await call('/preview',{id,consent:true},d.cookie)).data.delay,5)
globalThis.fetch=original
db.run('UPDATE jobs SET fix=? WHERE id=?',Date.now()-31000,id)
assert.equal((await state(h)).jobs[0].lat,null)
await call('/change',{...position,stamp:Date.now(),accuracy:null,hdop:1.25},d.cookie)
assert.equal((await state(h)).jobs[0].hdop,1.25)
await call('/change',{id,action:'stop'},d.cookie)
assert.equal((await state(h)).jobs[0].hdop,null)
await call('/change',{...position,stamp:Date.now()-31000},d.cookie,400)
await call('/change',{id,action:'finish'},d.cookie)
assert.equal(db.one('SELECT plat FROM jobs WHERE id=?',id).plat,null)
assert.equal((await call('/track',ask)).data.status,'completed')
review(db,d.id,'suspended','TEST-001')
await call('/state',{},d.cookie,401)
await call('/logout',{},h.cookie)
await call('/state',{},h.cookie,401)
const waiting={ticket:hex(),pickup:'Test',lat:26,lon:75}
await call('/request',waiting)
db.cleanup(Date.now()+3600001)
assert.equal((await call('/track',waiting)).data.status,'expired')
db.close()
console.log('Pilot identity, cookie, assignment, consent, GPS, cleanup and access checks passed.')
