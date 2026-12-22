let factorId='',cancelVerification
function showFactor(){
 byId('factor').textContent=factorId?'Disable two-factor login':'Enable two-factor login'
}
function verifyTOTP(access,id,secret=''){
 return new Promise(resolve=>{
  const dialog=byId('verifyDialog'),input=byId('otp'),error=byId('factorError'),button=byId('verifyFactor')
  byId('factorHelp').textContent=secret?'Add this setup key to your authenticator as a time-based account. Keep it private. '+secret:'Enter the current code from your authenticator.'
  input.value=error.textContent=''
  let done=false
  function finish(result){
   if(done)return
   done=true
   input.value=byId('factorHelp').textContent=''
   dialog.close()
   button.onclick=dialog.oncancel=byId('cancelFactor').onclick=cancelVerification=null
   resolve(result)
  }
  dialog.oncancel=byId('cancelFactor').onclick=cancelVerification=()=>finish(null)
  button.disabled=false
  button.onclick=async()=>{
   const code=input.value.trim()
   if(!/^\d{6}$/.test(code)){error.textContent='Use six digits.';return}
   button.disabled=true
   try{
    const path='/auth/v1/factors/'+encodeURIComponent(id)
    const challenge=await post(path+'/challenge',{},access)
    if(done)return
    const result=await post(path+'/verify',{challenge_id:challenge.id,code},access)
    if(!result?.access_token)throw Error()
    finish(result)
   }catch{if(!done)error.textContent='Verification failed. Check your code and connection.'}
   finally{if(!done)button.disabled=false}
  }
  dialog.showModal()
  input.focus()
 })
}
byId('factor').onclick=()=>perform(async turn=>{
 if(factorId){
  if(!confirm('Disable authenticator verification for this account?'))return
  await post('/auth/v1/factors/'+encodeURIComponent(factorId),{},token,'DELETE')
  if(turn!==generation)return
  factorId=''
 }else{
  const access=token
  const setup=await post('/auth/v1/factors',{factor_type:'totp',friendly_name:'GreenCorridor '+Date.now(),issuer:'GreenCorridor'},access)
  if(turn!==generation)return
  const result=await verifyTOTP(access,setup.id,setup.totp.secret)
  if(!result){
   await post('/auth/v1/factors/'+setup.id,{},access,'DELETE').catch(()=>{})
   notice.textContent='Setup cancelled.'
   return
  }
  if(turn!==generation)return
  session(result)
  factorId=setup.id
  connectLive()
 }
 showFactor()
 notice.textContent=factorId?'Two-factor login enabled.':'Two-factor login disabled.'
})
function showPortrait(value){
 const img=byId('portrait')
 img.hidden=!(typeof value==='string'&&value.length<=1900&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value))
 if(img.hidden)img.removeAttribute?.('src')
 else img.src=value
}
async function savePhoto(value,turn){
 await post('/auth/v1/user',{data:{gc_photo:value}},token,'PUT')
 if(turn!==generation)return
 showPortrait(value)
 notice.textContent=value?'Picture saved.':'Picture removed.'
}
byId('removePhoto').onclick=()=>perform(turn=>savePhoto(null,turn))
byId('photo').onchange=e=>{
 const file=e.target.files[0]
 e.target.value=''
 if(!file)return
 return perform(async turn=>{
  if(file.size>4000000||!/^image\/(png|jpeg|webp)$/.test(file.type)){notice.textContent='Choose a JPEG, PNG or WebP under 4 MB.';return}
  const image=await createImageBitmap(file).catch(()=>null)
  if(!image){notice.textContent='Cannot read this picture.';return}
  const canvas=document.createElement('canvas'),side=Math.min(image.width,image.height)
  for(const size of [80,56,40,32]){
   canvas.width=canvas.height=size
   canvas.getContext('2d').drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,size,size)
   const value=canvas.toDataURL('image/jpeg',0.55)
   if(value.length<=1900){
    image.close()
    if(turn===generation)await savePhoto(value,turn)
    return
   }
  }
  image.close()
  notice.textContent='Try a simpler picture.'
 })
}
let tripId='',watch=null,watchVersion=0
function stopGPS(){
 watchVersion++
 if(watch!==null){
  navigator.geolocation.clearWatch(watch)
  if(token&&tripId)rpc('gps_stop',{id:tripId}).catch(()=>{})
 }
 watch=null
 byId('gps').textContent='Start GPS sharing'
 byId('fix').textContent=''
}
let fixTimeout
function syncGPS(s){
 liveOSM.sync(s)
 if(typeof clearTimeout==='function')clearTimeout(fixTimeout)
 if(s.fixes?.length){
  fixTimeout=setTimeout(()=>{
   const display=byId('sharedFixes')
   if(display)display.textContent='GPS update expired. Waiting for sync.'
   last=lastState=''
  },30000)
 }
 const ready=s.features===3
 byId('factor').disabled=!ready
 byId('subscribe').disabled=byId('unsubscribe').disabled=!ready||['pending','disabled'].includes(s.role)
 byId('featuresStatus').textContent=ready?'':'Administrator must install the latest workspace SQL.'
 const next=ready&&s.role==='driver'&&s.cases?.find(c=>c.driver_id===s.id&&['accepted','corridor'].includes(c.stage))?.id||''
 if(next!==tripId)stopGPS()
 tripId=next
 byId('gpsControls').hidden=!tripId
}
function gpsReport(s){
 if(!['admin','command'].includes(s.role)||!s.fixes?.length)return ''
 return '<div class="pane overview" id="sharedFixes">'+panel('Shared GPS · separate from simulated routes',s.fixes.map(f=>'<p>Trip '+esc(f.id.slice(0,8))+' · '+Number(f.lat).toFixed(5)+', '+Number(f.lon).toFixed(5)+' ±'+Math.ceil(f.accuracy)+' m · '+new Date(f.stamp).toLocaleTimeString()+'</p>').join(''))+'</div>'
}
byId('gps').onclick=()=>{
 if(watch!==null)return stopGPS()
 if(!tripId||!navigator.geolocation){notice.textContent='GPS unavailable.';return}
 const version=++watchVersion
 let sent=0
 byId('gps').textContent='Stop GPS sharing'
 byId('fix').textContent='Waiting for permission and a location fix...'
 watch=navigator.geolocation.watchPosition(async p=>{
  if(version!==watchVersion||document.hidden||Date.now()-sent<5000||Date.now()-p.timestamp>30000)return
  sent=Date.now()
  const {latitude:lat,longitude:lon,accuracy}=p.coords
  try{
   await rpc('gps',{id:tripId,lat,lon,accuracy})
   if(version===watchVersion)byId('fix').textContent='Shared at '+new Date().toLocaleTimeString()+' ±'+Math.ceil(accuracy)+' m'
  }catch{if(version===watchVersion){stopGPS();notice.textContent='GPS sharing failed. Check workspace setup.'}}
 },()=>{if(version===watchVersion){stopGPS();notice.textContent='Allow location in Android or browser settings, then tap Start GPS sharing again.'}},{enableHighAccuracy:true,timeout:20000,maximumAge:5000})
}
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stopGPS()})
function resetFeatures(){
 liveOSM.sync({})
 if(typeof clearTimeout==='function')clearTimeout(fixTimeout)
 cancelVerification?.()
 stopGPS()
 tripId=factorId=''
 showPortrait(null)
}
async function managePush(enable,turn){
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){notice.textContent='Web Push unavailable in this browser.';return}
 if(enable&&await Notification.requestPermission()!=='granted'){notice.textContent='Notifications blocked.';return}
 if(turn!==generation)return
 const access=token
 await navigator.serviceWorker.register('/push.js')
 const worker=await navigator.serviceWorker.ready
 let sub=await worker.pushManager.getSubscription()
 if(turn!==generation)return
 if(enable){
  const {key}=await rpc('push_key')
  if(!key){notice.textContent='Administrator must configure Web Push first.';return}
  if(!sub)sub=await worker.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))})
  if(turn!==generation)return
  await rpc('push_on',sub.toJSON())
 }else if(sub){
  await sub.unsubscribe()
  await post('/rest/v1/rpc/gc_workspace',{op:'push_off',data:{endpoint:sub.endpoint}},access)
 }
 if(turn===generation)notice.textContent=enable?'Browser subscribed.':'Browser notifications disabled.'
}
byId('subscribe').onclick=()=>perform(turn=>managePush(true,turn))
byId('unsubscribe').onclick=()=>perform(turn=>managePush(false,turn))
