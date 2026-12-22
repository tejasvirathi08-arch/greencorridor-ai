import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {build} from '../backend/build-online.mjs'
const url='https://example.supabase.co'
const key='sb_publishable_test'
assert.throws(()=>build(url,'sb_secret_test'))
assert.throws(()=>build('http://localhost',key))
const html=build(url,key)
const js=html.split('<script>')[1].split('</script>')[0]
assert(html.includes('sha256-'+createHash('sha256').update(js).digest('base64')))
assert(!html.includes('SUPABASE_SECRET_KEY'))
const elements={}
const get=id=>elements[id]??={reset(){},querySelectorAll(){return []}}
let poll
const state={id:'demo',role:'pending',members:[],events:[],cases:[],facilities:[],roads:[]}
const calls=[]
const ctx=vm.createContext({document:{getElementById:get},AbortSignal,setInterval:fn=>poll=fn,
 FormData:class{constructor(){return [['email','demo@example.invalid'],['password','dummy']]}},
 fetch:async(endpoint,options)=>{
  assert(endpoint.startsWith(url+'/'))
  assert.equal(options.headers.apikey,key)
  if(endpoint.includes('token?'))return Response.json({access_token:'session',refresh_token:'refresh',expires_in:3600})
  assert.equal(options.headers.Authorization,'Bearer session')
  if(endpoint.endsWith('gc_workspace')){
   calls.push(JSON.parse(options.body).op)
   return Response.json(state)
  }
  return new Response(null,{status:204})
 }})
vm.runInContext(js,ctx)
const tick=()=>new Promise(resolve=>setImmediate(resolve))
get('auth').onsubmit({preventDefault(){},target:get('auth')})
await tick()
assert.deepEqual(calls,['join'])
assert.match(get('board').innerHTML,/Waiting for approval/)
vm.runInContext('const originalView=view; let renderCount=0; view=s=>{renderCount++;return originalView(s)}',ctx)
poll()
await tick()
assert.equal(vm.runInContext('renderCount',ctx),0)
state.role='citizen'
poll()
await tick()
assert.match(get('board').innerHTML,/Send request/)
assert.equal(vm.runInContext('renderCount',ctx),1)
get('board').onsubmit({preventDefault(){},target:{dataset:{op:'request'},reset(){}}})
await tick()
assert.deepEqual(calls.slice(-2),['request','state'])
const trip={id:'exercise',pickup:0,category:1,priority:4,stage:'waiting',created:new Date().toISOString()}
state.cases=[trip]
state.members=[{email:'<test>',id:'unit',role:'driver'}]
const render=()=>vm.runInContext('view('+JSON.stringify(state)+')',ctx)
state.role='hospital'
assert.match(render(),/Assign ambulance/)
assert(!render().includes('<test>'))
state.members[0].busy=true
assert(!render().includes('Assign ambulance'))
state.role='driver'
trip.destination=0
for(const [stage,action] of Object.entries({assigned:'accepted',accepted:'corridor',corridor:'arrived',arrived:'handover'})){
 trip.stage=stage
 assert(render().includes('data-op="'+action+'"'))
}
state.role='traffic'
assert.match(render(),/Apply change/)
assert.match(render(),/data-track="exercise"/)
assert.match(render(),/id="opsSearch"/)
state.role='command'
assert.match(render(),/Gandhi Nagar/)
state.roads=[{id:3,mode:'Roadblock',density:0}]
assert.match(render(),/East 1/)
state.role='admin'
assert.match(render(),/Apply role/)
get('exit').onclick()
assert.equal(get('board').innerHTML,'')
assert.match(pageText(),/One ambulance/)
function pageText(){return html.replace(/<[^>]+>/g,' ')}
assert.match(html,/google-site-verification/)
assert(html.indexOf('id="app-login"')<html.indexOf('<header>'))
assert(html.includes('#app-login:target~#intro'))
assert(html.includes('#app-login:target~#login button[value="signup"]{display:none}'))
assert(html.includes('type="email"')&&html.includes('type="password"'))
assert.equal(get('app-login').className,'')
const geometry=vm.runInContext('geometry({pickup:0,destination:0},[])',ctx)
ctx.route=geometry
assert.deepEqual([...vm.runInContext('pointAt(route,0)',ctx)],[26.85,75.797])
assert.deepEqual([...vm.runInContext('pointAt(route,1)',ctx)],[26.913,75.813])
assert.equal(vm.runInContext("modelRatio({stage:'corridor',corridor_at:'2026-01-01T00:00:00Z'},Date.parse('2026-01-01T00:01:00Z'))",ctx),.98)
const sql=readFileSync('backend/online.sql','utf8')
for(const name of ['members','cases','facilities','roads','log','fixes','push','push_config']){
 assert(sql.includes('alter table public.gc_'+name+' enable row level security;'))
}
assert(sql.includes("auth.jwt()->>'aal'"))
assert(sql.includes("driver_id=me")&&sql.includes("interval '30 seconds'"))
assert.match(sql,/security definer set search_path = ''/)
console.log('Online build, simulated login, polling, six role views, route and sign-out checks passed')
let redirect,cleaned,enabled=false
const store=new Map()
const origin='https://greencorridor-ai.netlify.app'
Object.assign(ctx,{URLSearchParams,crypto,TextEncoder,btoa,navigator:{userAgent:'browser'},
 location:{origin,protocol:'https:',search:'',hash:'',assign:v=>redirect=new URL(v)},
 history:{replaceState:(_,__,path)=>cleaned=path},
 sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}})
const mock=ctx.fetch
ctx.fetch=async(endpoint,options)=>{
 if(endpoint.endsWith('/auth/v1/settings'))return Response.json({external:{google:enabled}})
 if(endpoint.endsWith('grant_type=pkce')){
  const data=JSON.parse(options.body)
  assert.equal(data.auth_code,'test-code')
  assert.equal(createHash('sha256').update(data.code_verifier).digest('base64url'),redirect.searchParams.get('code_challenge'))
 }
 return mock(endpoint,options)
}
const setup=()=>vm.runInContext('setupGoogle()',ctx)
let visibleMessage
get('notice').scrollIntoView=()=>{visibleMessage=get('notice').textContent}
await setup()
await get('googleLogin').onclick()
assert.match(get('notice').textContent,/not enabled/)
enabled=true
await get('googleLogin').onclick()
assert.equal(redirect.origin,url)
assert.equal(redirect.searchParams.get('provider'),'google')
assert.equal(redirect.searchParams.get('redirect_to'),origin+'/')
ctx.location.search='?code=test-code'
const before=calls.length
await setup()
assert.equal(cleaned,'/#login')
assert.equal(store.size,0)
assert.deepEqual(calls.slice(before),['join'])
await setup()
assert.match(get('notice').textContent,/expired/)
ctx.location.search='?error=server_error&error_code=unexpected_failure&error_description=invalid_client%20private-data'
await setup()
assert.match(get('notice').textContent,/token exchange failed/)
assert.doesNotMatch(get('notice').textContent,/private-data/)
ctx.location.search='?error=redirect_uri_mismatch'
await setup()
assert.ok(visibleMessage.includes(url+'/auth/v1/callback'))
ctx.location.search=''
ctx.location.hash='#error=access_denied&error_code=signup_disabled'
await setup()
assert.match(get('notice').textContent,/New accounts are disabled/)
assert.equal(calls.length,before+1)
console.log('Simulated Google provider, PKCE exchange, workspace join and stale callback passed')

const submit={preventDefault(){}}
ctx.location.hash=''
ctx.location.search=''
get('exit').onclick()
await tick()
await setup()
await get('googleLogin').onclick()
ctx.location.search='?code=test-code'
await setup()
assert.equal(calls.at(-1),'join')
assert.equal(get('workspace').hidden,false)
let recoveryRequest,updated,requests=0
ctx.fetch=async(endpoint,options)=>{
 if(endpoint.includes('/recover?')){
  assert.equal(new URL(endpoint).searchParams.get('redirect_to'),origin+'/?reset=1')
  recoveryRequest=JSON.parse(options.body)
  return Response.json({})
 }
 if(endpoint.endsWith('grant_type=pkce')){
  const {code_verifier}=JSON.parse(options.body)
  assert.equal(createHash('sha256').update(code_verifier).digest('base64url'),recoveryRequest.code_challenge)
  return Response.json({access_token:'reset'})
 }
 if(endpoint.endsWith('/user')){
  assert.equal(options.method,'PUT')
  updated=JSON.parse(options.body)
  assert.equal(options.headers.Authorization,updated.data?'Bearer session':'Bearer reset')
  requests++
  return Response.json({})
 }
 if(endpoint.includes('/logout'))return Response.json({})
 return mock(endpoint,options)
}
get('displayName').value='  Test Member  '
await get('profile').onsubmit(submit)
assert.deepEqual(updated,{data:{display_name:'Test Member'}})
get('exit').onclick()
assert.equal(get('displayName').value,'')
ctx.localStorage=ctx.sessionStorage
get('auth').elements={email:{reportValidity:()=>true,value:'demo@example.invalid'}}
get('newPassword').focus=()=>{}
await get('forgot').onclick()
assert.equal(recoveryRequest.email,'demo@example.invalid')
ctx.location.search='?reset=1&code=recover'
await setup()
assert.equal(get('resetPassword').hidden,false)
assert.equal(get('workspace').hidden,true)
assert.equal(store.size,0)
get('newPassword').value='Example1234'
get('repeatPassword').value='Example4321'
await get('resetPassword').onsubmit(submit)
assert.equal(requests,1)
get('repeatPassword').value=get('newPassword').value
await get('resetPassword').onsubmit(submit)
assert.deepEqual(updated,{password:'Example1234'})
assert.equal(get('resetPassword').hidden,true)
assert.equal(get('auth').hidden,false)
await setup()
assert.match(get('notice').textContent,/fresh reset link/)
state.role='admin'
state.events=Array(2).fill({actor:'unit',event:'<request>',target:'<script>',stamp:new Date().toISOString()})
assert.match(render(),/Activity report/)
assert.match(render(),/&lt;request&gt;<\/th><td>2/)
assert.doesNotMatch(render(),/<script>/)
state.role='driver'
assert.doesNotMatch(render(),/Activity report/)
console.log('Repeat Google login, profile, reset PKCE, mismatch, stale link and report checks passed')

ctx.fetch=async()=>Response.json({message:'private server details'},{status:429})
await get('forgot').onclick()
assert.match(get('notice').textContent,/Too many requests/)
assert.equal(store.size,0)
ctx.fetch=async()=>Response.json({message:'private server details'},{status:500})
await get('forgot').onclick()
assert.match(get('notice').textContent,/temporarily unavailable/)
assert.doesNotMatch(get('notice').textContent,/private server details/)
assert.equal(get('loading').hidden,true)
console.log('Unchanged polling, rate limit, failed reset and server error handling passed')

const media={matches:true}
const dialog=get('loginDialog')
Object.assign(dialog,{
 showModal(){this.open=true},close(){this.open=false},
 append(...nodes){this.nodes=nodes}
})
get('intro').after=node=>assert.equal(node,get('login'))
get('flash').after=node=>assert.equal(node,get('notice'))
get('login').hidden=false
vm.runInNewContext(js,{document:{getElementById:get},location:{hash:'',search:''},setInterval(){},matchMedia:()=>media})
get('openLogin').onclick()
assert.equal(dialog.open,true)
assert.deepEqual(dialog.nodes,[get('login'),get('notice')])
dialog.oncancel()
assert.equal(dialog.open,false)
get('openLogin').onclick()
get('closeLogin').onclick()
assert.equal(dialog.open,false)
console.log('Desktop login open, cancel and close checks passed')

