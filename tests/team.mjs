// Independent simulated browser contexts share an in-memory fixture, never production data.
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {build} from '../backend/build-online.mjs'
const page=build('https://example.supabase.co','sb_publishable_sample')
assert.match(page,/google-site-verification/)
assert.match(page,/wss:\/\/example.supabase.co/)
const code=page.split('<script>')[1].split('</script>')[0]
const group=['admin','hospital','citizen','driver','command','traffic']
const members=group.map(role=>({id:role,role,email:role+'@example.invalid'}))
const groupState={members,cases:[],roads:[],facilities:[],events:[],checkins:[]}
const links=[],messages=[]
class Socket{
 constructor(){this.readyState=1;links.push(this);queueMicrotask(()=>this.onopen())}
 send(raw){
  const m=JSON.parse(raw)
  if(m.event==='phx_join')queueMicrotask(()=>this.onmessage({data:JSON.stringify({...m,event:'phx_reply',payload:{status:'ok'}})}))
  if(m.event==='broadcast'){
   assert.deepEqual(m.payload,{type:'broadcast',event:'refresh',payload:{}})
   messages.push(raw)
   links.filter(x=>x!==this&&x.readyState===1).forEach(x=>x.onmessage({data:raw}))
  }
 }
 close(){this.readyState=3;this.onclose()}
}
function fixture(role,{op,data}){
 const c=groupState.cases[0]
 switch(op){
  case 'join':case 'state':return {...groupState,role,id:role}
  case 'checkin':groupState.checkins.push({role});break
  case 'request':groupState.cases.push({id:'case-001',pickup:0,category:1,priority:4,created:new Date().toISOString(),stage:'waiting'});break
  case 'assign':Object.assign(c,{driver_id:data.driver,destination:0,stage:'assigned'});break
  case 'road':groupState.roads=[{id:3,mode:'Roadblock',density:0,updated:Date.now()}];break
  case 'prepare':c.prepared=true;break
  case 'rate':c.rating=5;break
  default:c.stage=op;c.updated=new Date().toISOString()
 }
 return {ok:true}
}
const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function client(role){
 const fields={},get=id=>fields[id]??={innerHTML:'',textContent:'',classList:{add(){},remove(){}},reset(){},querySelectorAll(){return []},setAttribute(k,v){this[k]=v},addEventListener(){}}
 const body={dataset:{},childNodes:[],removeAttribute(name){delete this.dataset[name.slice(5)]}}
 const app=['citizen','driver','traffic'].includes(role)
 let fallback
 const context=vm.createContext({WebSocket:Socket,AbortSignal,document:{getElementById:get,body,documentElement:{},querySelectorAll:()=>[],hidden:false},
  location:{hash:app?'#app-login':''},window:{scrollTo(){}},MutationObserver:class{observe(){}disconnect(){}},
  setInterval(fn,delay){if(delay===5000)fallback=fn},clearInterval(){},clearTimeout(){},
  setTimeout(fn,delay){if(delay<2000)queueMicrotask(fn);return 1},
  FormData:class{constructor(f){return Object.entries(f.values||{})}},
  fetch:async(url,options)=>{
   if(url.includes('/token?'))return Response.json({access_token:role,refresh_token:'dummy',expires_in:3600})
   assert.equal(options.headers.Authorization,'Bearer '+role)
   if(url.includes('/logout'))return new Response(null,{status:204})
   return Response.json(fixture(role,JSON.parse(options.body)))
  }})
 vm.runInContext(code,context)
 get('auth').onsubmit({target:{values:{email:role+'@example.invalid'},reset(){}},preventDefault(){}})
 await tick()
 assert.match(get('connection').textContent,/Live updates/)
 assert.equal(body.dataset.client,app?'apk':'site')
 assert.equal(body.dataset.role,role)
 assert.equal(body.dataset.theme,['traffic','command'].includes(role)?'dark':'light')
 assert.equal(body.dataset.tab,'home')
 assert.match(get('nav').innerHTML,/data-page="account"/)
 const theme=body.dataset.theme
 get('theme').onclick()
 assert.notEqual(body.dataset.theme,theme)
 get('language').onclick()
 assert.equal(context.document.documentElement.lang,'hi')
 assert.equal(vm.runInContext("translateLabel('Send request')",context),'अनुरोध भेजें')
 get('language').onclick()
 get('bell').onclick()
 assert.equal(body.dataset.tab,'alerts')
 for(const tab of ['secondary','history','account','home']){
  get('nav').onclick({target:{closest:()=>({dataset:{page:tab}})}})
  assert.equal(body.dataset.tab,tab)
 }
 return {get,context,refresh:async()=>{fallback();await tick()},async act(op,values={}){
  assert(get('board').innerHTML.includes('data-op="'+op+'"'),role+' missing '+op)
  get('board').onsubmit({preventDefault(){},target:{dataset:{op,id:'case-001'},values,reset(){}}})
  await tick()
 }}
}
const [a,h,c,d,m,t]=await Promise.all(group.map(client))
for(const client of [a,h,c,d,m,t])await client.act('checkin')
await a.refresh()
assert.match(a.get('board').innerHTML,/6\/6 roles/)
await c.act('request')
assert.match(h.get('inbox').innerHTML,/waiting/)
await h.act('assign',{driver:'driver'})
await d.act('accepted')
await d.act('corridor')
assert.match(m.get('diagram').innerHTML,/modelMap/)
assert.match(m.get('board').innerHTML,/Gandhi Nagar/)
m.get('zoom').onclick()
assert.match(m.get('modelMap').viewBox,/250 230/)
m.get('diagram').onclick({target:{closest:()=>({dataset:{stop:3}})}})
assert.match(m.get('roadHint').textContent,/Gandhi Nagar/)
await t.act('road')
assert.match(m.get('board').innerHTML,/East 1/)
assert.match(d.get('inbox').innerHTML,/Roadblock/)
await h.act('prepare')
await d.act('arrived')
await d.act('handover')
await h.act('received')
await c.act('rate')
assert.match(a.get('board').innerHTML,/Team score · 100 \/ 100/)
assert.match(m.get('board').innerHTML,/Jaipur resilience lab/)
assert.match(a.get('board').innerHTML,/5\/5/)
assert.equal(m.get('tracker').hidden,true)
assert(messages.length>10)
vm.runInContext('stopLive()',m.context)
await m.refresh()
assert.match(m.get('connection').textContent,/5 seconds/)
for(const browser of [a,h,c,d,m,t]){
 browser.get('exit').onclick()
 assert.equal(browser.get('board').innerHTML,'')
 assert.equal(browser.get('diagram').innerHTML,'')
}
console.log('Six simulated clients passed roll call, broadcast refresh, rerouting, zoom, handover, rating, fallback and logout')
