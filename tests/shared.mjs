// Exercise the shared phone and desktop entry points against the same database.
// Document, map rendering, Android transport and browser timers are simulated.
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
process.env.DB=':memory:'
process.env.PORT='3010'
const {handleRequest}=await import('../backend/http.mjs')
const {db}=await import('../backend/database.mjs')
const origin='http://127.0.0.1:3010'
async function request(url,opts={}){
 const req={url,method:opts.method||'GET',headers:{host:'127.0.0.1:3010',origin,...Object.fromEntries(new Headers(opts.headers))},setEncoding(){},async *[Symbol.asyncIterator](){yield opts.body}}
 let body
 const res={statusCode:200,setHeader(){},end(v){body=String(v)}}
 await handleRequest(req,res)
 return {status:res.statusCode,ok:res.statusCode===200,json:async()=>JSON.parse(body),text:async()=>body}
}
async function post(path,b,token=''){
 const res=await request('/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(b)})
 const result=await res.json()
 assert.equal(res.status,200,path+' '+(result.error||''))
 return result
}
function context(storage,hash,path){
 const elements={},events={}
 const get=id=>elements[id]??={style:{},dataset:{},innerHTML:'',removeAttribute(){}}
 const document={body:{},documentElement:{style:{}},getElementById:get,querySelector:get,querySelectorAll:()=>[],addEventListener:(k,fn)=>events[k]=fn}
 const location={hash,pathname:path}
 const history={replaceState(){location.hash=''}}
 return {elements,events,ctx:vm.createContext({window:{addEventListener(){}},document,localStorage:{},sessionStorage:storage,location,history,fetch:request,confirm:()=>true,FormData:class{constructor(form){return Object.entries(form.values)}},clearTimeout(){},setTimeout(){},setInterval(){}})}
}
const phone={gcAndroid:'1'}
const hub=context(phone,'#android','/hub/')
vm.runInContext(await (await request('/hub.js')).text(),hub.ctx)
assert.equal(hub.elements.roles.innerHTML.match(/target="_self"/g).length,6)
const desktop=context({},'','/hub/')
vm.runInContext(await (await request('/hub.js')).text(),desktop.ctx)
assert.equal(desktop.elements.roles.innerHTML.match(/target="_blank"/g).length,6)
const source=(await (await request('/console/operations.js')).text())+'\n'+(await (await request('/console/app.js')).text()).split('init().catch')[0]
async function enter(storage,hash){
 const mock=context(storage,hash,'/console/')
 await vm.runInContext(source+'\ndrawNetwork=()=>{};listen=()=>{};init()',mock.ctx)
 return mock
}
const ticket=await post('request',{pickup:'Durgapura',category:'Stroke',severity:5})
const hospital={}
const dispatch=await enter(hospital,'#demo-hospital')
assert.match(dispatch.elements.live.innerHTML,/Hospital queue/)
const trip=await post('assign',{id:ticket.id,driver:2,destination:'SMS Hospital Trauma Centre'},hospital.gc)
const driver=await enter(phone,'#demo-driver')
assert.match(driver.elements.live.innerHTML,/Accept journey/)
async function click(mock,action){
 await mock.events.click({target:{closest:()=>({dataset:{action,id:String(trip.id)}})}})
}
await click(driver,'accept')
assert.equal((await post('track',ticket)).status,'en route')
await post('trip',{...trip,action:'position',lat:26.85,lon:75.797},phone.gc)
assert.equal((await post('state',{},hospital.gc)).trips[0].lat,26.85)
await post('trip',{...trip,action:'stopPosition'},phone.gc)
assert.equal((await post('state',{},hospital.gc)).trips[0].lat,null)
const traffic=await enter({},'#demo-traffic')
const route=(await post('state',{},phone.gc)).trips[0].route.points
await traffic.events.submit({preventDefault(){},target:{
 id:{name:'id'},getAttribute:key=>key==='id'?'signal':'',values:{id:'3',mode:'Roadblock',density:'50'}
}})
const view=await post('state',{},phone.gc)
assert.equal(view.roads[3].mode,'Roadblock')
assert.notDeepEqual(view.trips[0].route.points,route)
await click(driver,'arrive')
await post('milestone',{...trip,kind:'Handover'},phone.gc)
await post('milestone',{...trip,kind:'Received'},hospital.gc)
assert.equal((await post('track',{...ticket,rating:5})).rating,5)
const admin=await enter(phone,'#demo-admin')
assert.match(admin.elements.live.innerHTML,/Audit log/)
assert.equal((await post('state',{},phone.gc)).me.role,'admin')
const register=await enter(phone,'#register')
assert.match(register.elements.page.innerHTML,/Create account/)
assert.equal(phone.gc,undefined)
const ready=await (await request('/ready')).json()
assert.ok(ready.rehearsal)
assert.ok(readFileSync('android/web/mobile.js','utf8').includes("http://127.0.0.1:"))
db.close()
console.log('Shared phone and desktop workflow passed using simulated DOM and real application handlers.')
