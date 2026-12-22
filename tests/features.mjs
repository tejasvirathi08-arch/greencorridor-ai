import {build} from '../backend/build-online.mjs'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
const controls={},get=id=>controls[id]??={showModal:id==='verifyDialog'?function(){this.open=true}:undefined,close(){this.open=false},focus(){},removeAttribute(){}}
const calls=[]
let locate,stopped=false,unsubscribed=false
const sub={endpoint:'https://example.test/push',toJSON(){return {endpoint:this.endpoint}},async unsubscribe(){unsubscribed=true}}
const ctx=vm.createContext({Blob,TextEncoder,AbortSignal,atob,setInterval(){},document:{getElementById:get},window:{PushManager:true,Notification:true},Notification:{requestPermission:async()=>'granted'},
 navigator:{geolocation:{watchPosition(fn){locate=fn;return 0},clearWatch(){stopped=true}},serviceWorker:{register:async()=>{},ready:Promise.resolve({pushManager:{getSubscription:async()=>sub}})}},
 fetch:async(url,options)=>{
  const body=JSON.parse(options.body)
  calls.push(body.op||url)
  if(url.endsWith('/challenge'))return Response.json({id:'challenge'})
  if(url.endsWith('/verify')){
   assert.equal(body.challenge_id,'challenge')
   return Response.json({access_token:'verified'})
  }
  return Response.json({key:'AA'})
 }})
const run=code=>vm.runInContext(code,ctx)
run(build('https://example.supabase.co','sb_publishable_test').split('<script>')[1].split('</script>')[0])
const verification=run("verifyTOTP('access','factor','private')")
get('otp').value='x'
await get('verifyFactor').onclick()
assert.equal(calls.length,0)
get('otp').value='123456'
await get('verifyFactor').onclick()
assert.equal((await verification).access_token,'verified')
assert.equal(get('factorHelp').textContent,'')
run("showPortrait('https://bad.invalid')")
assert(get('portrait').hidden)
run("showPortrait('data:image/jpeg;base64,YQ==')")
assert(!get('portrait').hidden)
run("token='session';syncGPS({features:3,role:'driver',id:'d',cases:[{driver_id:'d',id:'trip',stage:'accepted'}]})")
get('gps').onclick()
await locate({coords:{latitude:27,longitude:75,accuracy:9},timestamp:Date.now()})
assert.equal(calls.at(-1),'gps')
run("syncGPS({role:'driver',cases:[]})")
assert(stopped)
assert.equal(calls.at(-1),'gps_stop')
await run('managePush(true,0)')
assert.equal(calls.at(-1),'push_on')
await run('managePush(false,0)')
assert(unsubscribed)
assert.equal(calls.at(-1),'push_off')
mkdirSync('dist/checks',{recursive:true})
run("const events=[{event:'test'},{event:'test'},{event:'=formula<&'}]")
for(const [ext,fn] of [['xlsx','activityExcel'],['pdf','activityPDF']]){
 const data=Buffer.from(await run(fn+'(events)').arrayBuffer())
 writeFileSync('dist/checks/activity.'+ext,data)
 if(ext==='pdf'){
  const text=data.toString()
  assert.equal(text.slice(Number(text.split('startxref\n')[1].split('\n')[0]),Number(text.split('startxref\n')[1].split('\n')[0])+4),'xref')
  for(const [i,m] of [...text.matchAll(/(\d{10}) 00000 n/g)].entries())assert(text.slice(Number(m[1])).startsWith(i+1+' 0 obj'))
 }else{
  assert(data.includes('=formula&lt;&amp;'))
  assert(!data.includes('<f>'))
  assert(data.includes('<v>2</v>'))
 }
}
console.log('Mock TOTP, picture validation, GPS lifecycle, Web Push and report checks passed')

