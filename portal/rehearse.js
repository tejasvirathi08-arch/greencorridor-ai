// This script runs only when the hub detects a disposable in-memory database.
const bench=document.querySelector('#bench')
const result=document.querySelector('#result')
const smoke=document.querySelector('#smoke')
const record=document.querySelector('#record')
let recorder
async function post(path,body={},token=''){
 const response=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(body)})
 const value=await response.json()
 if(!response.ok)throw Error(value.error)
 return value
}
smoke.onclick=async()=>{
 smoke.disabled=true
 const sessions=[]
 const runId=crypto.randomUUID().slice(0,8)
 let key,trip,hospital,finished=false
 try{
  if(!(await (await fetch('/ready')).json()).rehearsal)throw Error('Use the disposable rehearsal launcher.')
  const demos=await post('demo')
  const sign=async role=>{
   const {token}=await post('login',{demo:demos.find(d=>d.role===role).id})
   sessions.push(token)
   return token
  }
  result.textContent='Checking role access…'
  hospital=await sign('hospital')
  const traffic=await sign('traffic'),admin=await sign('admin')
  const before=await post('state',{},hospital)
  const unit=before.fleet.find(d=>d.available&&demos.some(x=>x.id===d.id))
  if(!unit)throw Error('No free demo unit. Finish an exercise first.')
  const driver=(await post('login',{demo:unit.id})).token
  sessions.push(driver)
  const ticket=await post('request',{pickup:'Durgapura '+runId,severity:4,category:'Other'})
  key=ticket.key
  trip=await post('assign',{id:ticket.id,driver:unit.id,destination:before.destinations[0]},hospital)
  await post('trip',{...trip,action:'accept'},driver)
  const trafficTrip=(await post('state',{},traffic)).trips.find(t=>t.id===trip.id)
  if(!trafficTrip?.route.position||trafficTrip.pickup)throw Error('Traffic view check failed')
  if((await post('track',{key})).status!=='en route')throw Error('Tracking check failed')
  await post('trip',{...trip,action:'arrive'},driver)
  finished=true
  await post('milestone',{...trip,kind:'Handover'},driver)
  await post('milestone',{...trip,kind:'Received'},hospital)
  await post('track',{key,rating:5})
  if(!(await post('audit',{},admin)).ok)throw Error('Audit mismatch')
  result.textContent='Passed · GC-'+trip.id+' · request, assignment, tracking, traffic view, handover, feedback and audit. This exercise remains in rehearsal history until restart.'
 }catch(e){result.textContent='Check stopped · '+e.message}
 finally{
  if(trip&&!finished)await post('trip',{...trip,action:'cancel'},hospital).catch(()=>{})
  if(key&&!trip)await post('track',{key,cancel:true}).catch(()=>{})
  await Promise.allSettled(sessions.map(token=>post('logout',{},token)))
  smoke.disabled=false
 }
}
if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder)record.hidden=true
record.onclick=async()=>{
 if(recorder?.state==='recording'){recorder.stop();return}
 let stream
 try{
  stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false})
  const chunks=[]
  recorder=new MediaRecorder(stream)
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  recorder.onstop=()=>{
   stream.getTracks().forEach(track=>track.stop())
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}))
   a.download='GreenCorridor-rehearsal.'+(recorder.mimeType.includes('mp4')?'mp4':'webm')
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   record.textContent='Record rehearsal'
  }
  stream.getVideoTracks()[0].onended=()=>{if(recorder.state==='recording')recorder.stop()}
  recorder.start(1000)
  record.textContent='Stop and save'
 }catch(e){stream?.getTracks().forEach(track=>track.stop());result.textContent='No recording started · '+e.message}
}
