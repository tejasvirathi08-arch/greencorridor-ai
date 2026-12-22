const $=id=>document.getElementById(id)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const tell=text=>$('status').textContent=text
let polling=false,page='citizen',coords={},receipt=sessionStorage.receipt,auth=false,reader,watch,sharing,scene,layer,previous='',generation=0,lastFix=0,route,device
async function post(path,data={}){
 const response=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)})
 const result=await response.json()
 if(!response.ok){
  if(response.status===401&&auth)clearStaff()
  throw Error(result.error)
 }
 return result
}
function stop(){
 if(watch!==undefined)navigator.geolocation.clearWatch(watch)
 reader?.cancel().catch(()=>{})
 reader=watch=sharing=undefined
 route=null
}
function clearStaff(){
 stop()
 generation++
 auth=false
 $('jobs').replaceChildren()
 $('directions').replaceChildren()
 $('account').textContent=''
 $('desk').hidden=$('exit').hidden=$('geo').hidden=true
 $('login').hidden=false
 $('heading').textContent='Staff sign in'
 previous=''
 scene?.remove()
 scene=layer=null
}
function show(name){
 generation++
 page=name
 tell('')
 for(const id of ['staff','join','citizen'])$(id).hidden=id!==page
 if(page==='staff')refresh(true).catch(e=>{if(e.message!=='Sign in again')tell(e.message)})
 if(page==='citizen'&&receipt)track().catch(e=>tell(e.message))
}
async function track(cancel=false){
 const ticket=receipt
 $('send').hidden=true
 $('receipt').hidden=false
 if(!$('receipt').textContent)$('receipt').textContent='Checking receipt…'
 try{
  const r=await post('track',{ticket,cancel})
  if(receipt!==ticket)return
  if($('receipt').dataset.status===r.status&&!cancel)return
  $('receipt').dataset.status=r.status
  $('receipt').innerHTML='<h2>Request #'+r.id+' · '+esc(r.status)+'</h2><p>Keep this tab open to check status.</p>'+ (r.status==='waiting'?'<button data-do="withdraw">Withdraw request</button> ':'')+ '<button class="soft" data-do="forget">Forget receipt</button>'
 }catch(e){
  delete $('receipt').dataset.status
  $('receipt').innerHTML='Receipt unavailable. <button data-do="forget">Forget receipt</button>'
  throw e
 }
}
$('locate').onclick=()=>{
 if(coords.lat!=null){coords={};$('position').textContent='Location removed';$('locate').textContent='Attach my current location';return}
 navigator.geolocation.getCurrentPosition(p=>{
  coords={lat:p.coords.latitude,lon:p.coords.longitude}
  $('position').textContent='Location attached · accuracy '+Math.ceil(p.coords.accuracy)+' m'
  $('locate').textContent='Remove location'
 },()=>tell('Location unavailable'),{timeout:10000,maximumAge:0})
}
const action=(label,op,id)=>'<button data-do="'+op+'" data-id="'+id+'">'+label+'</button>'
function jobCard(j,s){
 const driver=s.me.role==='driver'
 let controls=''
 if(j.status==='waiting')controls='<form data-id="'+j.id+'"><label>Available unit<select name="driver" required><option value="">Select vehicle</option>'+s.fleet.map(d=>'<option value="'+d.id+'">'+esc(d.unit)+'</option>').join('')+'</select></label><label>Exercise destination<input required name="destination" maxlength="90"></label><button>Assign unit</button></form>'
 else if(!driver)controls=action('Cancel exercise','cancel',j.id)
 else if(j.status==='assigned')controls=action('Accept','accept',j.id)
 else{
  controls=sharing===j.id?action('Stop GPS','stop',j.id):action('Share device GPS','gps',j.id)+' '+action('USB GPS','usb',j.id)
  if(j.share&&j.plat!=null)controls+=' '+action('Traffic preview','preview',j.id)
  controls+=' '+action('Complete exercise','finish',j.id)
 }
 return '<article><small>#'+j.id+' / '+esc(j.status)+'</small><h2>'+esc(j.pickup)+'</h2><p>'+esc(j.destination||'Waiting for assignment')+'</p><p id="fix'+j.id+'"></p><div class="row">'+controls+'</div></article>'
}
function plot(s){
 const locations=[]
 for(const j of s.jobs){
  $('fix'+j.id).textContent=j.fix?(j.hdop!=null?'USB GNSS · HDOP '+j.hdop:'GPS · ±'+Math.round(j.accuracy)+' m')+' · '+new Date(j.fix).toLocaleTimeString():'GPS unavailable'
  if(j.plat!=null)locations.push([[j.plat,j.plon],'Pickup #'+j.id,'#bc4b21'])
  if(j.fix)locations.push([[j.lat,j.lon],'Unit #'+j.id,'#11669c'])
 }
 $('geo').hidden=!locations.length
 if(!locations.length){layer?.clearLayers();$('directions').replaceChildren();return}
 if(!scene){scene=L.map('map',{scrollWheelZoom:false});layer=L.layerGroup().addTo(scene)}
 scene.invalidateSize()
 layer.clearLayers()
 const points=locations.map(a=>a[0])
 for(const [point,label,color] of locations)L.circleMarker(point,{radius:8,color}).bindTooltip(label,{permanent:true}).addTo(layer)
 if(route&&s.jobs.some(j=>j.id===route.id&&j.fix)&&Date.now()-route.at<60000){
  L.polyline(route.points,{color:'#12694f'}).addTo(layer)
  points.push(...route.points)
  $('directions').innerHTML='<b>TomTom preview · '+Math.ceil(route.seconds/60)+' min · delay '+Math.round(route.delay||0)+' s</b><ol>'+route.directions.map(d=>'<li>'+esc(d)+'</li>').join('')+'</ol>'
 }else{route=null;$('directions').replaceChildren()}
 scene.fitBounds(points,{padding:[42,42],maxZoom:16})
 $('legend').textContent='Blue vehicle · orange pickup. Coordinate plot without external map tiles.'
}
async function refresh(interaction=false){
 const id=++generation
 const s=await post('state',{interaction})
 if(page!=='staff'||id!==generation)return
 auth=true
 $('exit').hidden=$('desk').hidden=false
 $('login').hidden=true
 $('heading').textContent={driver:'Assigned exercise',hospital:'Dispatch queue',traffic:'Activity counts'}[s.me.role]
 $('account').textContent=s.me.login+' · '+s.me.unit
 $('updated').textContent='Updated '+new Date().toLocaleTimeString()
 if(s.summary){$('jobs').innerHTML=s.summary.map(r=>'<article>'+esc(r.status)+' · '+r.count+'</article>').join('')||'No active exercises';return}
 if(sharing&&!s.jobs.some(j=>j.id===sharing&&j.status==='active'))stop()
 const signature=JSON.stringify([s.me,s.fleet,s.jobs.map(j=>[j.id,j.status]),sharing])
 if(signature!==previous){
  previous=signature
  const drafts=new Map([...document.querySelectorAll('#jobs form')].map(f=>[f.dataset.id,new FormData(f)]))
  $('jobs').innerHTML=s.jobs.map(j=>jobCard(j,s)).join('')||'<article>No open assignments</article>'
  for(const f of document.querySelectorAll('#jobs form'))for(const [k,v] of drafts.get(f.dataset.id)||[])f.elements[k].value=v
 }
 plot(s)
}
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target,b=Object.fromEntries(new FormData(f)),button=f.querySelector('button:not([type])')
 button.disabled=true
 tell('')
 try{
  if(f.id==='send'){
   const ticket=sessionStorage.unsent||Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
   sessionStorage.unsent=ticket
   await post('request',{ticket,...coords,pickup:b.pickup,share:b.share==='on'})
   receipt=sessionStorage.receipt=ticket
   delete sessionStorage.unsent
   f.reset();coords={};$('position').textContent='No location attached';$('locate').textContent='Attach my current location'
   await track()
  }else if(f.id==='register'){
   const r=await post('register',b)
   f.reset();tell('Application #'+r.id+' submitted. Staff review required.')
  }else if(f.id==='login'){
   await post('login',b)
   f.reset();await refresh(true)
  }else{
   await post('change',{action:'assign',driver:Number(b.driver),destination:b.destination,id:Number(f.dataset.id)})
   await refresh(true)
  }
 }catch(err){tell(err.message)}
 finally{button.disabled=false}
})
async function transmit(id,p){
 if(id!==sharing||Date.now()-lastFix<2500)return
 lastFix=Date.now()
 try{await post('change',{id,action:'position',lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,hdop:p.hdop,stamp:Math.floor(p.timestamp)})}
 catch(e){stop();tell(e.message)}
}
async function usb(id){
 if(!navigator.serial)throw Error('Web Serial unavailable')
 const port=await navigator.serial.requestPort()
 if(!auth||page!=='staff'||sharing)return
 await port.open({baudRate:115200})
 const input=port.readable.getReader()
 device=port;reader=input;sharing=id
 let text=''
 try{
  while(reader===input){
   const r=await input.read()
   if(r.done)break
   text+=new TextDecoder().decode(r.value)
   const lines=text.split('\n')
   text=lines.pop().slice(-128)
   for(const line of lines){
    const [tag,lat,lon,hdop]=line.trim().split(',')
    if(tag==='FIX'&&lat&&lon&&hdop)await transmit(id,{coords:{latitude:Number(lat),longitude:Number(lon)},hdop:Number(hdop),timestamp:Date.now()})
   }
  }
 }finally{
  if(reader===input)stop()
  input.releaseLock()
  await port.close()
 }
}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button')
 if(!el)return
 const {page:next,do:op}=el.dataset,id=Number(el.dataset.id)
 try{
  if(next){
   if(sharing&&next!=='staff'){const unit=sharing;stop();await post('change',{id:unit,action:'stop'})}
   if(next!=='staff'&&auth){clearStaff()}
   show(next);return
  }
  if(el.id==='exit'){
   if(sharing){const unit=sharing;stop();await post('change',{id:unit,action:'stop'}).catch(()=>{})}
   clearStaff();await post('logout');show('staff');return
  }
  if(el.id==='refresh')return await refresh(true)
  if(!op)return
  if(op==='withdraw')return await track(true)
  if(op==='forget'){
   if(confirm('Forget this private receipt? It cannot be recovered.')){delete sessionStorage.receipt;location.reload()}
   return
  }
  if(op==='gps'||op==='usb'){
   if(!confirm('Share this unit’s latest GPS fix with the assigned exercise team until stopped?'))return
   lastFix=0
   if(op==='usb'){usb(id).catch(err=>tell(err.message));return}
   sharing=id
   watch=navigator.geolocation.watchPosition(p=>transmit(id,p),()=>{stop();tell('GPS unavailable')},{enableHighAccuracy:true,timeout:15000,maximumAge:0})
  }else if(op==='preview'){
   if(!confirm('Send the current GPS and pickup coordinates to TomTom for a one-time traffic preview?'))return
   route={...await post('preview',{id,consent:true}),id,at:Date.now()}
  }else{
   if(['cancel','finish'].includes(op)&&!confirm('Close this exercise?'))return
   if(['stop','finish'].includes(op))stop()
   await post('change',{id,action:op})
  }
  await refresh(true)
 }catch(err){tell(err.message)}
})
window.addEventListener('pagehide',()=>stop())
setInterval(async()=>{
 if(polling)return
 polling=true
 try{
  if(auth&&page==='staff')await refresh()
  if(receipt&&page==='citizen')await track()
 }catch(e){
  if(auth){$('geo').hidden=true;$('updated').textContent='Connection lost · data may be stale';document.querySelectorAll('[id^=fix]').forEach(n=>n.textContent='GPS unavailable')}
  tell(e.message)
 }finally{polling=false}
},2500)
show('citizen')
