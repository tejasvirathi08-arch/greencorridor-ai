const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const command=location.pathname==='/command/'
const junctions=['Durgapura','Tonk Road','Gopalpura Bypass','Gandhi Nagar','Nehru Place','Rambagh Circle','JLN Marg','SMS approach']
const base=[[26.85,75.797],[26.858,75.798],[26.867,75.799],[26.876,75.8],[26.885,75.801],[26.894,75.803],[26.900,75.808],[26.906,75.810],[26.912,75.813]]
const map=L.map('map',{scrollWheelZoom:false}).fitBounds(base,{padding:[28,28]})
const layer=L.layerGroup().addTo(map),vehicles=new Map()
let token=command?sessionStorage.gc:'',key=location.hash.slice(1)||sessionStorage.ticket,coords={},state,busy=false,last='',tiles
const draw=(points=base,color='#6c9989')=>L.polyline(points,{color,weight:5}).addTo(layer)
const article=(title,body)=>'<article><h2>'+esc(title)+'</h2>'+body+'</article>'
const opt=(value,label)=>'<option value="'+esc(value)+'">'+esc(label)+'</option>'
const btn=(label,act,id=0)=>'<button type="button" data-act="'+act+'" data-id="'+id+'">'+esc(label)+'</button>'
const stamp=t=>new Date(t).toLocaleTimeString()
function setPortalStatus(text,error=false){
 $('status').className=error?'error':''
 $('status').textContent=text
}
async function call(path,data={}){
 const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(token||'')},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)})
 const result=await r.json()
 window.gcOffline?.(false)
 if(!r.ok)throw Error(result.error)
 return result
}
function marker(id,p){
 if(!p)return
 if(!vehicles.has(id))vehicles.set(id,L.marker(p,{icon:L.divIcon({className:'ambulance',html:'✚ '+id,iconSize:[58,28]})}).addTo(map))
 vehicles.get(id).setLatLng(p)
}
function requestForm(){
 const draft=JSON.parse(localStorage.gcDraft||'{}')
 $('side').innerHTML='<form id="request"><h2>Request a practice ambulance</h2><p>This simulator cannot dispatch emergency services.</p><label>Pickup junction<select name="pickup">'+junctions.map(n=>opt(n,n)).join('')+'</select></label><label>Scenario<select name="category">'+['Cardiac','Road trauma','Stroke','Other'].map(n=>opt(n,n)).join('')+'</select></label><label>Exercise priority · 5 highest<select name="severity">'+[1,2,3,4,5].map(n=>opt(n,n)).join('')+'</select></label><div class="buttons">'+btn('Attach GPS','gps')+btn('Save draft','draft')+'<button>Send practice request</button></div><p id="fix">Optional GPS is shared with local dispatchers and the assigned driver.</p></form>'
 for(const k of ['pickup','category','severity'])if(draft[k])$('request').elements[k].value=draft[k]
 setPortalStatus('Ready for practice')
}
function citizen(c){
 layer.clearLayers()
 draw(c.points?.length>1?c.points:base)
 if(c.position)marker(c.trip,c.position)
 else{for(const m of vehicles.values())m.remove();vehicles.clear()}
 const closed=['arrived','cancelled'].includes(c.status)
 $('side').innerHTML=article('Request #'+c.id,'<small>'+esc(c.status.toUpperCase())+'</small><p>'+esc(c.pickup)+' → '+esc(c.destination||'Awaiting assignment')+'</p><h2>'+esc(c.unit||'Dispatch queue')+'</h2>'+
 (c.eta!=null?'<p>Model time to hospital · '+Math.ceil(c.eta/60)+' min</p>':'')+
 (c.position?'<p>'+esc(c.source)+' marker</p>'+btn('Locate vehicle','locate'):'')+
 (c.status==='waiting'?btn('Cancel request','cancel'):'')+
 (c.status==='arrived'&&!c.rating?'<p>Rate this exercise</p><div class="buttons">'+[1,2,3,4,5].map(n=>btn(n,'rate',n)).join('')+'</div>':'')+
 (c.rating?'<p>Feedback saved · '+c.rating+'/5</p>':'')+(closed?btn('New request','new'):''))
}
function queue(s){
 const waiting=s.inbox
 const signature=JSON.stringify([waiting.map(c=>c.id),s.fleet.map(d=>[d.id,d.available]),s.users,s.destinations])
 if(signature===last){for(const c of waiting){const score=$('score'+c.id);if(score)score.textContent=c.score}return}
 if(last&&waiting.length)window.gcChime?.()
 last=signature
 const hospitals=s.users.filter(u=>u.role==='hospital'&&u.status==='approved')
 const previous=new Map([...document.querySelectorAll('form[data-call]')].map(f=>[f.dataset.call,Object.fromEntries(new FormData(f))]))
 $('side').innerHTML=article('Dispatch queue · '+waiting.length,'Priority × 10 + waiting minutes (up to 9). Training scenarios only.')+
 (waiting.map(c=>'<form data-call="'+c.id+'"><small>#'+c.id+' · SCORE <span id="score'+c.id+'">'+c.score+'</span> · '+stamp(c.created)+'</small><h3>'+esc(c.pickup)+' · '+esc(c.category)+'</h3>'+
 (c.lat!=null?btn('Show pickup','pickup',c.id):'')+
 '<label>Dispatch team<select required name="hospital">'+hospitals.map(h=>opt(h.id,h.name)).join('')+'</select></label><label>Receiving site<select name="destination">'+s.destinations.map(n=>opt(n,n)).join('')+'</select></label><label>Available unit<select required name="driver">'+s.fleet.filter(d=>d.available).map(d=>opt(d.id,d.unit+' · '+d.name)).join('')+'</select></label><button>Assign ambulance</button></form>').join('')||article('Standing by','Incoming requests will appear here.'))
 for(const form of document.querySelectorAll('form[data-call]')){
  for(const [k,v] of Object.entries(previous.get(form.dataset.call)||{}))form.elements[k].value=v
 }
}
function commandView(s){
 if(s.me.role!=='admin'){
  token=''
  $('side').innerHTML=article('Administrator access','Your current account is not an administrator. Open the command centre in a new tab or switch to the local demo. '+btn('Enter command demo','login'))
  throw Error('Administrator access required.')
 }
 const active=s.trips.filter(t=>!t.ended)
 const today=s.trips.filter(t=>new Date(t.created).toDateString()===new Date().toDateString())
 const metrics=[['Requests waiting',s.inbox.length],['Active trips',active.length],['Arrivals today',today.filter(t=>t.state==='arrived').length],['Drivers offline',s.fleet.filter(d=>!d.online).length],['Signal failures',s.roads.filter(r=>r.mode==='Failure').length],['Feedback',s.ratings.total?s.ratings.mean.toFixed(1)+'/5':'—']]
 $('metrics').innerHTML=metrics.map(([n,v])=>'<div class="metric"><strong>'+v+'</strong>'+n+'</div>').join('')
 queue(s)
 layer.clearLayers()
 draw()
 s.roads.forEach((r,i)=>{
  const color=r.mode==='Failure'?'#7d2992':r.density>65?'#d44321':r.density>35?'#e29d22':'#19835c'
  L.circle(s.nodes[i],{radius:300+5*r.density,stroke:false,fillOpacity:.32,fillColor:color}).addTo(layer)
  L.circleMarker(s.nodes[i],{radius:6,color}).bindTooltip(junctions[i]+' · '+r.mode+' · '+r.density+'%').addTo(layer)
 })
 for(const [id,m] of vehicles)if(!active.some(t=>t.id===id)){m.remove();vehicles.delete(id)}
 for(const t of active){
  if(!t.route.blocked)draw(t.route.points,'#105f53')
  const pos=t.fix&&!t.stale?[t.lat,t.lon]:t.route.position
  if(pos)marker(t.id,pos)
  else if(vehicles.has(t.id)){vehicles.get(t.id).remove();vehicles.delete(t.id)}
 }
 $('detail').innerHTML=article('Vehicles',active.map(t=>'<button class="spot" data-act="focus" data-id="'+t.id+'">GC-'+t.id+' · '+esc(t.unit)+' · '+esc(t.signal)+' · '+(t.fix&&!t.stale?'GPS':'Model')+' · '+(t.route.blocked?'Blocked':Math.ceil(t.route.eta/60)+' min')+'</button>').join('')||'No active trips')
 $('bottom').innerHTML=article('Congestion · 5 min forecast',s.roads.map((r,i)=>'<button data-act="road" data-id="'+i+'" class="spot">'+junctions[i]+' · '+r.mode+' · '+r.density+'% → '+(r.forecast==null?'Learning':r.forecast+'%')+'<progress max="100" value="'+r.density+'" class="bar"></progress></button>').join(''))+
 article('Hospital capacity',s.facilities.map((f,i)=>'<button class="spot" data-act="facility" data-id="'+i+'">'+esc(f.name)+'<br>'+(f.updated?f.beds+' free beds · '+f.icu+' ICU · '+esc(f.services)+(f.total?'<progress class="bar" max="'+f.total+'" value="'+(f.total-f.beds)+'"></progress>'+Math.round((1-f.beds/f.total)*100)+'% occupied':''):'Awaiting update')+'</button>').join(''))+
 article('Fleet presence',s.fleet.map(d=>'<p>'+esc(d.unit)+' · '+(d.online?'Online':'Offline')+' · '+(d.available?'Free':'Busy or unavailable')+'</p>').join(''))+
 article('Activity',s.events.slice(0,8).map(e=>'<p>'+stamp(e.time)+' · '+esc(e.message)+'</p>').join(''))
}
async function refresh(){
 if(busy||(!command&&!key)||(command&&!token))return
 busy=true
 try{
  state=await call(command?'state':'track',command?{}:{key})
  if(command)commandView(state);else citizen(state)
  setPortalStatus('Updated '+stamp(Date.now()))
  }catch(e){
  if(!command&&e.message==='Tracking link unavailable'){
   key='';delete sessionStorage.ticket
   history.replaceState(null,'',location.pathname)
   requestForm()
   setPortalStatus('This receipt has expired. Start a new exercise.',true)
   return
  }
  if(command&&e.message==='Sign in again.'){
   token='';last='';delete sessionStorage.gc
   $('side').innerHTML=article('Administrator access',btn('Enter command demo','login'))
   for(const id of ['metrics','detail','bottom'])$(id).innerHTML=''
   layer.clearLayers()
   for(const m of vehicles.values())m.remove()
   vehicles.clear()
  }
  if(e instanceof TypeError)window.gcOffline?.(true);setPortalStatus(e.message+' · Data may be stale',true)}
 finally{busy=false}
}
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target,b=Object.fromEntries(new FormData(f))
 const submit=f.querySelector('button:not([type])')
 submit.disabled=true
 try{
  if(command)await call('assign',{...b,id:+f.dataset.call,driver:+b.driver,hospital:+b.hospital})
  else{
   const data=await call('request',{...b,...coords,severity:+b.severity})
   key=sessionStorage.ticket=data.key
   history.replaceState(null,'','#'+key)
   delete localStorage.gcDraft
   $('side').textContent='Request sent'
  }
  await refresh()
 }catch(err){setPortalStatus(err.message,true);submit.disabled=false}
})
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-act]')
 if(!el)return
 const a=el.dataset.act,id=+el.dataset.id
 try{
  if(a==='login'){
   const admin=(await call('demo')).find(d=>d.role==='admin')
   token=sessionStorage.gc=(await call('login',{demo:admin.id})).token
   history.replaceState(null,'',location.pathname)
   el.remove();await refresh()
  }
  if(a==='new'){delete sessionStorage.ticket;history.replaceState(null,'','/citizen/');location.reload()}
  if(a==='gps'){
   if(coords.lat!=null){coords={};$('fix').textContent='GPS removed';el.textContent='Attach GPS';return}
   navigator.geolocation.getCurrentPosition(({coords:c})=>{
    if(!$('request'))return
    coords={lat:c.latitude,lon:c.longitude}
    $('fix').textContent='GPS attached for this request';el.textContent='Remove GPS'
   },()=>setPortalStatus('GPS unavailable',true),{timeout:10000})
  }
  if(a==='draft'){localStorage.gcDraft=JSON.stringify(Object.fromEntries(new FormData($('request'))));setPortalStatus('Draft saved on device without GPS. Unsent.')}
  if(a==='rate'||a==='cancel'){await call('track',{key,...(a==='rate'?{rating:id}:{cancel:true})});await refresh()}
  if(a==='locate')map.setView(state.position,15)
  if(a==='road')map.setView(state.nodes[id],15)
  if(a==='facility')map.setView(state.ends[id],15)
  if(a==='focus'&&vehicles.has(id))map.setView(vehicles.get(id).getLatLng(),15)
  if(a==='pickup'){const c=state.inbox.find(x=>x.id===id);map.setView([c.lat,c.lon],16)}
  if(a==='full')await document.documentElement.requestFullscreen()
  if(a==='audit'){
   const r=await call('audit')
   alert(r.ok?'Verified '+r.count+' events. Save this checkpoint separately.\n'+r.head:'Audit mismatch at '+(r.id||'chain end'))
  }
  if(a==='tiles'){
   if(tiles){tiles.remove();tiles=null}
   else if(confirm('Send your IP and viewed area to OpenStreetMap?'))tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'}).addTo(map)
  }
 }catch(err){setPortalStatus(err.message,true)}
})
draw()
$('title').textContent=command?'Central command centre':'Citizen assistance'
$('actions').innerHTML=btn('Street tiles','tiles')+(command?btn('Fullscreen','full')+btn('Verify audit','audit')+'<a href="/console/">Manage operations</a>':'<span>Practice only · No emergency call will be placed.</span>')
if(command&&(!token||location.hash==='#demo')){
 token=''
 $('side').innerHTML=article('Administrator access',btn('Enter command demo','login'))
 setPortalStatus('Sign in to monitor')
}else if(!command&&!key)requestForm()
refresh()
setInterval(refresh,1500)
