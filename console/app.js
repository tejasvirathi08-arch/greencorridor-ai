const $=id=>document.getElementById(id)
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const options=(arr,sel)=>arr.map(v=>`<option ${v===sel?'selected':''}>${esc(v)}</option>`).join('')
const roles={hospital:'Hospital dispatch',driver:'Ambulance driver',traffic:'Traffic control',admin:'Administrator'}
const junctions=['Durgapura','Tonk Road','Gopalpura Bypass','Gandhi Nagar','Nehru Place','Rambagh Circle','JLN Marg','SMS approach']
const time=n=>new Date(n).toLocaleString('en-IN')
const duration=s=>Math.floor(s/60)+' min '+Math.floor(s%60)+' s'
const button=(name,action,id=0)=>`<button data-action="${action}" data-id="${id}">${name}</button>`
const go=(name,to)=>`<button class="${view===to?'selected':''}" data-go="${to}">${name}</button>`
const panel=(title,content)=>`<article><h2>${title}</h2>${content||'Nothing here yet.'}</article>`
const row=s=>`<div class="item row">${s}</div>`
let token=sessionStorage.gc||'',view='',state,demos=[],timer,run,watch,epoch=0,spoken=''
function toast(message){
 $('toast').hidden=false
 $('toast').textContent=message
 clearTimeout(timer)
 timer=setTimeout(()=>$('toast').hidden=true,4800)
}
async function api(path,data={}){
 const res=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data)})
 window.gcOffline?.(false)
 const result=await res.json()
 if(!res.ok){
  if(res.status===401&&token)clear()
  throw Error(result.error)
 }
 return result
}
function stopGPS(){
 if(watch!==undefined)navigator.geolocation.clearWatch(watch)
 watch=undefined
}
function clear(){
 connection?.abort();connection=null
 stopGPS()
 token=''
 delete sessionStorage.gc
 state=null
 document.documentElement.style.fontSize=''
 show('login')
}
function nav(){
 if(!state){$('nav').innerHTML=go('Sign in','login')+go('Register','register');return}
 const m=state.me
 const unread=state.events.filter(e=>e.id>m.seen).length
 const hi=m.language==='Hindi'
 $('nav').innerHTML=go(hi?'डैशबोर्ड':'Dashboard','desk')+go(hi?'सिमुलेशन':'Simulation','lab')+go((hi?'सूचनाएँ':'Alerts')+' ('+unread+')','alerts')+go(hi?'सेटिंग्स':'Settings','settings')+button(hi?'लॉग आउट':'Log out','logout')
}
function show(to){
 resetMap()
 view=to
 epoch++
 nav()
 $('home').hidden=view!=='home'
 $('live').innerHTML=''
 let html=''
 if(['login','register'].includes(view)){
  const reg=view==='register'
  html=`<div class="grid"><form id="${view}"><small>GREEN CORRIDOR / ACCESS</small><h1>${reg?'Register a team member':'Sign in'}</h1>
  ${reg?`<label>Role<select name="role">${Object.keys(roles).slice(0,3).map(r=>`<option value="${r}">${roles[r]}</option>`).join('')}</select></label><label>Full name or hospital<input required name="name" maxlength="90"></label><label>Vehicle number or organisation ID<input required name="unit" maxlength="40"></label>`:''}
  <label>Login ID (username, number or email)<input type="text" maxlength="90" autocomplete="username" name="email" required></label><label>Password · 10+ characters<input type="password" name="password" minlength="10" maxlength="128" required></label>
  ${reg?'':'<label><input type="checkbox" name="remember"> Keep session valid for 14 days in this tab</label>'}
  <button>${reg?'Create account':'Sign in'}</button></form>
  ${panel('Try a demo role',`<p>Use separate tabs to coordinate one trip. All demo roles share this local database.</p><div class="stack">${demos.map(d=>button(roles[d.role]+' · '+esc(d.unit),'demo',d.id)).join('')}</div>`)}</div>`
 }else if(state){
  const m=state.me
  if(to==='desk'){
   html=`<small>${esc(m.name)} &nbsp; / &nbsp; ${esc(m.unit)}</small><h1>${roles[m.role]}</h1>`
   html+=toolsFor(m)
   if(m.role==='hospital')html+=`<form id="dispatch"><h2>New dispatch</h2><div class="grid thirds"><label>Pickup location<input required maxlength="90" placeholder="Choose a training junction" name="pickup" list="pickups"><datalist id="pickups">${options(junctions)}</datalist></label><label>Destination<select name="destination">${options(state.destinations)}</select></label><label>Available ambulance<select required id="fleet" name="driver"></select></label><label>Category<select name="category">${options(state.categories)}</select></label><label>Severity · 5 highest<select name="severity">${options([1,2,3,4,5],3)}</select></label><label>&nbsp;<br><button>Request green corridor</button></label></div></form>`
  }
  if(to==='settings')html=`<form id="settings"><h2>${esc(m.name)} · ${esc(m.unit)}</h2><label>Navigation labels and voice<select name="language">${options(['English','Hindi'],m.language)}</select></label><label>Text size<select name="size">${options(['Default','Large','Extra large'],m.size)}</select></label><label><input type="checkbox" name="voice" ${m.voice?'checked':''}> Speak simulated junction names (driver)</label><label><input type="checkbox" name="priority" ${m.priority?'checked':''}> Only show priority alerts</label><button>Save preferences</button><p>GPS sharing is optional. A trip stores only its most recent reported coordinates and clears them on closure.</p></form>`
  if(to==='lab')html=`<h1>Jaipur corridor lab</h1><form id="lab"><div class="grid thirds"><label>Scenario<select name="scenario">${options(['Normal','Heavy traffic','Multi-ambulance','GPS failure','Diversion'])}</select></label><label>Signal delay (seconds)<select name="density">${options([200,400,600],400)}</select></label><label>Speed (km/h)<select name="speed">${options([30,40,50,56,60,70],56)}</select></label></div><div class="actions"><button>Start simulation</button><button type="reset" class="light">Reset</button></div></form><p>8.2 km · 60× playback. Heavy traffic forces 600 s delay. A second ambulance adds 18 s, GPS loss restores half the delay and diversion adds 120 s.</p>`
  run=null
 }
 if(to==='login')html+='<details><summary>Reset password with an administrator code</summary><form id="recover"><label>Login ID<input required name="email"></label><label>Recovery code<input required name="code"></label><label>New password<input type="password" minlength="10" required name="password"></label><button>Change password</button></form></details>'
 $('page').innerHTML=html
 render()
}
function card(t){
 const m=state.me,r=m.role
 const act=(label,a)=>button(label,a,t.id)
 const driving=r==='driver'&&t.started
 const name=t.route.blocked?'Route blocked':t.progress>=1?'Destination':(t.route.directions[0]?.turn||'')+' '+t.route.direction+' to '+(names()[t.route.via]||t.destination)
 if(driving && m.voice && spoken!==t.id+name && 'speechSynthesis' in window){
  spoken=t.id+name
  const speech=new SpeechSynthesisUtterance((m.language==='Hindi'?'अगला पड़ाव ':'Next stop ')+name)
  speech.lang=m.language==='Hindi'?'hi-IN':'en-IN'
  speechSynthesis.speak(speech)
 }
 return `<article><div class="row"><small>GC-${t.id} · SEVERITY ${t.severity}</small><span class="badge">${t.signal}</span></div>
 <h2>${esc(t.unit)} · ${esc(t.driverName)}</h2>
 <p>${t.pickup?esc(t.pickup)+' → ':''}${esc(t.destination)} · ${esc(t.category||t.state)}</p>
 <div class="route">${junctions.map((j,i)=>`<b title="${j}" class="${i<t.next?'past':i===t.next&&t.signal==='Reserved'?'next':''}">${i+1}</b>`).join('')}</div>
 <strong>${name} · ${(t.route.km).toFixed(1)} km left</strong>
 <p>Model ETA ${duration(t.route.eta)} · <a href="/lab/">Compare scenarios</a> · ${state.samples>=3?"history fit":"baseline"} ${t.paused?'paused':''}</p>
 <p><b>Route choice</b> ${esc(t.route.reason||'Training route')}</p>
 <p>${t.fix?`GPS ${t.stale?'stale · ':''}${t.lat.toFixed(5)}, ${t.lon.toFixed(5)} · ${time(t.fix)}`:'No GPS fix'} · Training route ${t.route.near>=0?'· Near '+junctions[t.route.near]:''}</p>
 ${t.recommended?'<p>Closest with reported capacity · '+esc(t.recommended.name)+' · '+t.recommended.km.toFixed(1)+' km straight line</p>':''}
 ${driving?'<p>'+t.route.directions.slice(0,3).map(d=>esc(names()[d.id])+' · '+d.turn+' · '+d.km+' km').join('<br>')+'</p>':''}
 ${t.pickupFix?'<p>Pickup GPS · '+t.pickupFix.lat.toFixed(5)+', '+t.pickupFix.lon.toFixed(5)+'</p>':''}
 ${control('Street preview','street',t.id)}
 ${milestones(t)}
 <div class="actions">${r==='hospital'?act('Cancel trip','cancel'):r==='driver'?driving?act('Mark arrival','arrive')+act(watch===undefined?'Share GPS':'Stop sharing','gps'):act('Accept journey','accept'):r==='traffic'&&t.started?act(t.paused?'Resume simulation':'Restore normal traffic',t.paused?'resume':'restore'):''}</div></article>`
}
let lastPanel
function render(){
 if(!state)return
 nav()
 const {me:m,trips,events,fleet,pending}=state
 document.documentElement.style.fontSize=({'Large':'115%','Extra large':'130%'})[m.size]||''
 const active=trips.filter(t=>!t.ended),done=trips.filter(t=>t.ended)
 if(!active.length)stopGPS()
 if(view==='alerts'){
  $('live').innerHTML=panel('Notifications',button('Mark all read','read')+events.filter(e=>!m.priority||e.priority).map(e=>row(`<div>${e.id>m.seen?'● ':''}${esc(e.message)}</div><time>${time(e.time)}</time>`)).join(''))
  return
 }
 if(view!=='desk')return
 const f=$('fleet')
 if(f){
  const list=fleet.filter(d=>d.available).map(d=>`<option value="${d.id}">${esc(d.unit)} · ${esc(d.name)}</option>`).join('')
  if(f.dataset.list!==list){
   const old=f.value
   f.innerHTML='<option value="">Choose vehicle</option>'+list
   f.dataset.list=list
   if(old)f.value=old
  }
 }
 let html=''
 if(m.role==='admin')html+=panel('Earlier pending registrations · '+pending.length,pending.map(a=>row(`<div>${esc(a.name)} · ${a.role} · ${esc(a.unit)}<br>${esc(a.email)}</div><div class="actions">${button('Approve','approved',a.id)}${button('Decline','declined',a.id)}</div>`)).join(''))
 if(m.role==='hospital'&&state.inbox.length)html+=panel('Hospital queue',state.inbox.map(c=>row('<div>#'+c.id+' · '+esc(c.pickup)+' · '+c.category+' · '+c.score+' points</div>'+control('Assign selected ambulance','assign',c.id))).join('')+'<p>Select an available ambulance and destination above, then assign here.</p>')
 const extras=operations(active,done)
 html+='<h2>Active trips · '+active.length+'</h2><div class="grid">'+(active.map(card).join('')||'<article>Waiting for a new dispatch.</article>')+'</div>'
 html+=extras
 const arrived=done.filter(t=>t.state==='arrived')
 html+='<div class="grid">'+panel('Trip history',button('Export CSV','export')+control('Excel XML','excel')+control('Print / PDF','print')+`<p>${arrived.length} arrivals · Mean dispatch to arrival ${arrived.length?duration(arrived.reduce((a,t)=>a+t.ended-t.created,0)/arrived.length/1000):'—'}</p>`+done.map(t=>row(`GC-${t.id} · ${esc(t.unit)} · ${t.state}<time>${time(t.ended)}</time>${milestones(t)}`)).join(''))
 html+=fleet.length?panel('Fleet',fleet.map(d=>row(`${esc(d.name)} · ${esc(d.unit)}<span>${d.available?'Available':'Assigned'}</span>`)).join('')):panel('Latest updates',events.slice(0,5).map(e=>row(esc(e.message))).join(''))
 html+='</div>'
 if(m.role==='admin')html+=analytics(trips)+panel('Audit log',events.map(e=>row(`Account ${e.actor} · ${esc(e.message)} <time>${time(e.time)}</time>`)).join(''))
 if(lastPanel!==html||!$('live').innerHTML){
  $('live').innerHTML=html
  lastPanel=html
 }
}
function csv(rows){
 if(!rows.length)return toast('No records yet.')
 const keys=Object.keys(rows[0])
 const data=[keys,...rows.map(r=>keys.map(k=>r[k]))].map(line=>line.map(v=>{
  let s=String(v??'')
  if(/^[=+@-]/.test(s))s="'"+s
  return '"'+s.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}))
 link.download='green-corridor.csv'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
function lab(){
 if(!run||view!=='lab')return
 const {scenario,speed,normal,corridor,saved}=run
 const elapsed=(Date.now()-run.start)*.06
 $('live').innerHTML=panel(esc(scenario)+' · '+speed+' km/h',`<p>Normal · ${duration(normal)}</p><progress max="${normal}" value="${elapsed}"></progress><p>Corridor · ${duration(corridor)} · ${Math.min(8,Math.floor(elapsed/corridor*8))}/8 junctions</p><progress max="${corridor}" value="${elapsed}"></progress><h2>${duration(saved)} saved · ${Math.round(100*saved/normal)}%</h2>${button('Download comparison','report')}`)
}
async function refresh(){
 if(!token)return
 const id=++epoch
 const next=await api('state')
 if(id!==epoch)return
 if(state&&next.events[0]?.id>(state.events[0]?.id||0)){toast(next.events[0].message);window.gcChime?.()}
 if(state&&next.inbox.length>state.inbox.length){toast('New citizen request');window.gcChime?.()}
 if(state&&next.me.role==='traffic'){
  const approaching=next.trips.find(t=>t.signal==='Reserved'&&state.trips.find(p=>p.id===t.id)?.next!==t.next)
  if(approaching)toast(approaching.unit+' approaching '+junctions[approaching.next])
 }
 state=next
 listen()
 if(!view||['login','register','home'].includes(view))show('desk')
 else render()
}
async function login(data){
 const result=await api('login',data)
 if(typeof history!=='undefined')history.replaceState(null,'',location.pathname)
 sessionStorage.gc=token=result.token
 await refresh()
}
function handle(error){if(error instanceof TypeError)window.gcOffline?.(true);toast(error.message)}
document.addEventListener('click',async e=>{
 const el=e.target.closest('button')
 if(!el)return
 if(el.dataset.op)return operate(el.dataset.op,Number(el.dataset.id)).catch(handle)
 const {go,action:a,id}=el.dataset
 if(go)return show(go)
 if(!a)return
 const n=Number(id)
 try{
  if(a==='demo')return await login({demo:n})
  if(a==='logout'){await api('logout');return clear()}
  if(a==='export')return csv(state.trips.map(({id,unit,destination,severity,state,created,ended})=>({id,unit,destination,severity,state,created:time(created),ended:ended?time(ended):''})))
  if(a==='report'){const {start,...data}=run;return csv([data])}
  if(a==='gps'){
   if(watch===undefined&&!confirm('Share your latest GPS coordinates with local demo participants until stopped?'))return
   if(watch!==undefined){stopGPS();await api('trip',{id:n,action:'stopPosition'})}
   else watch=navigator.geolocation.watchPosition(({coords})=>api('trip',{id:n,action:'position',lat:coords.latitude,lon:coords.longitude}).catch(err=>{stopGPS();handle(err)}),()=>{stopGPS();toast('Location unavailable. Check browser permission.')},{maximumAge:5000,timeout:15000})
   return render()
  }
  if(a==='read')await api('read')
  else if(['approved','declined'].includes(a))await api('review',{id:n,status:a})
  else{
   if(['cancel','arrive'].includes(a)&&!confirm(a==='cancel'?'Cancel this dispatch?':'Confirm arrival?'))return
   await api('trip',{id:n,action:a})
  }
  await refresh()
 }catch(err){handle(err)}
})
document.addEventListener('reset',()=>{run=null;$('live').innerHTML=''})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const form=e.target,formId=form.getAttribute('id'),b=Object.fromEntries(new FormData(form))
 for(const k of ['driver','severity','speed','density','id','beds','icu'])if(k in b)b[k]=Number(b[k])
 try{
  if(formId==='capacity')b.total=b.total?Number(b.total):null
  if(formId==='login')return await login(b)
  const data=await api(formId,b)
  if(['register','recover'].includes(formId)){show('login');$('login').elements.email.value=b.email.trim();return toast(data.message)}
  if(formId==='lab'){run={...data,start:Date.now()};return lab()}
  if(formId==='dispatch')form.reset()
  toast(data.id?'GC-'+data.id+' dispatched':formId==='signal'?'Junction updated':formId==='capacity'?'Availability published':'Preferences saved')
  await refresh()
 }catch(err){handle(err)}
})
async function init(){
 demos=await api('demo')
 const entry=location.hash.slice(1)
 const role=entry==='driver'?'driver':entry.startsWith('demo-')?entry.slice(5):''
 const selected=role==='driver2'?demos.filter(d=>d.role==='driver')[1]:demos.find(d=>d.role===role)
 if(selected||entry==='login'||entry==='register'){
  if(token)await api('logout').catch(()=>{})
  token='';delete sessionStorage.gc
 }
 if(selected){
  history.replaceState(null,'',location.pathname)
  await login({demo:selected.id})
 }else if(entry==='register')show('register')
 else if(token)await refresh().catch(handle)
 else show(entry==='login'?'login':'home')
 setInterval(()=>refresh().catch(handle),1000)
 setInterval(()=>{if(run && Date.now()-run.start<run.normal/0.06+500)lab()},300)
}
init().catch(handle)
