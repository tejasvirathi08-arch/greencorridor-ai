let streetLine,streetTrip,map,layer,tiles,connection,serialWriter,lastSerial=''
const names=()=>[...junctions,'SMS gate','East bypass S','East bypass','East bypass N']
const control=(label,op,id=0)=>`<button type="button" data-op="${esc(op)}" data-id="${id}">${esc(label)}</button>`
function resetMap(){
 streetLine=streetTrip=null
 if(map)map.remove()
 map=layer=tiles=null
}
function toolsFor(m){
 const capacities=`<form id="capacity"><h2>Update availability</h2><label>Hospital<select name="name">${options(state.destinations)}</select></label>
 <div class="grid"><label>Free beds<input name="beds" type="number" min="0" max="9999" required></label><label>Free ICU beds<input name="icu" type="number" min="0" max="9999" required></label></div>
 <label>Total beds (for occupancy)<input type="number" name="total" min="1" max="9999"></label><label>Emergency services<input name="services" required maxlength="90" placeholder="Trauma, cardiac"></label><button>Publish availability</button></form>`
 const traffic=`<form id="signal"><h2>Junction control</h2><label>Junction<select name="id">${junctions.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select></label>
 <label>Simulated condition<select name="mode">${options(['Auto','Green','Hold','Roadblock','Accident','Failure'])}</select></label>
 <label>Congestion (%)<input name="density" type="number" min="0" max="100" value="0" required></label>
 <button>Apply for 15 min</button> ${control('USB LED demo','usb')}<p>LED follows the selected junction. Training hardware only.</p></form>`
 return `<section class="operations"><div class="row"><h2>Jaipur · Training network</h2><div class="actions">${control('Fit vehicles','fit')}${control('Street tiles','tiles')}</div></div>
 <div id="network"></div><div id="streetInfo"></div><p class="key">● Simulated route &nbsp; <b>● GPS fix</b> &nbsp; + Hospital · Approximate training locations</p>
 <div id="summary"></div></section><div class="grid">${['hospital','admin'].includes(m.role)?capacities:''}${['traffic','admin'].includes(m.role)?traffic:''}</div>`
}
function drawNetwork(active){
 if(!map){
  map=L.map('network',{scrollWheelZoom:false,preferCanvas:true})
  layer=L.layerGroup().addTo(map)
  map.fitBounds(state.nodes,{padding:[20,20]})
 }
 layer.clearLayers()
 if(streetLine&&!active.some(t=>t.id===streetTrip)){streetLine.remove();streetLine=null;$('streetInfo').textContent=''}
 const mark=(p,label,color,r=7)=>{
  const tip=document.createElement('span')
  tip.textContent=label
  return L.circleMarker(p,{color:'#fff',weight:2,fillColor:color,fillOpacity:1,radius:r}).bindTooltip(tip).addTo(layer)
 }
 const line=(pts,color,weight=4)=>L.polyline(pts,{color,weight,opacity:.76}).addTo(layer)
 line(state.nodes.slice(0,9),'#a1afa5',8)
 line([0,9,10,11,8].map(i=>state.nodes[i]),'#a1afa5')
 active.forEach(t=>{if(!t.route.blocked)line(t.route.points,'#068263')})
 state.ends.forEach((p,i)=>L.marker(p,{icon:L.divIcon({className:'hospital',html:'+',iconSize:[22,22]})}).bindTooltip(state.destinations[i]).addTo(layer))
 state.roads.forEach((r,i)=>{
  const green=isGreen(i,active)
  mark(state.nodes[i],junctions[i]+' · '+(green?'Green':r.mode),green?'#16ae52':r.mode==='Auto'?'#59685d':'#cc4a35')
 })
 active.forEach(t=>{
  if(t.route.position)mark(t.route.position,t.unit+' · model','#174f42',10).bindTooltip('GC-'+t.id,{permanent:true,direction:'right'})
  if(t.pickupFix)mark([t.pickupFix.lat,t.pickupFix.lon],'Pickup · GC-'+t.id,'#bf6941',9)
  if(t.fix)mark([t.lat,t.lon],'GPS · '+t.unit+(t.stale?' (stale)':''),t.stale?'#888':'#346cd9',9)
 })
 if(serialWriter&&$('signal')){
  const i=Number($('signal').elements.namedItem('id').value)
  const msg=isGreen(i,active)?'G':'R'
  if(msg!==lastSerial||Date.now()-window.lastPulse>1500){
   lastSerial=msg;window.lastPulse=Date.now()
   serialWriter.write(new TextEncoder().encode(msg)).catch(()=>{serialWriter=null;toast('LED disconnected')})
  }
 }
}
function isGreen(i,active){
 const mode=state.roads[i].mode
 return mode==='Green'||mode==='Auto'&&active.some(t=>t.signal==='Reserved'&&t.route.near===i)
}
function operations(active,done){
 drawNetwork(active)
 const arrived=done.filter(t=>t.state==='arrived')
 $('summary').innerHTML='<div class="stats">'+[['Active',active.length],['Arrived',arrived.length],['Queued',active.filter(t=>t.signal==='Queued').length],['Handover complete',done.filter(t=>has(t,'Received')).length]].map(([label,v])=>'<div><strong>'+v+'</strong>'+label+'</div>').join('')+'</div>'
 let html=panel('Receiving hospitals',state.facilities.map(f=>row('<b>'+esc(f.name)+'</b><span>'+(f.updated?f.beds+' free beds · '+(f.total?Math.round((1-f.beds/f.total)*100)+'% occupied · ':'')+f.icu+' ICU · '+esc(f.services)+' · '+time(f.updated):'Capacity unknown')+'</span>')).join(''))
 if(['traffic','admin'].includes(state.me.role))html+=panel('Signals · simulation',state.roads.map((r,i)=>row('<b>'+junctions[i]+'</b><span>'+r.density+'% · '+(isGreen(i,active)?'Green':r.mode)+' '+esc(active.find(t=>t.next===i&&t.signal==='Reserved')?.unit||'')+'</span>')).join(''))
 if(state.me.role==='admin')html+=panel('Accounts and fleet',state.users.map(a=>row('<div>'+esc(a.name)+' · '+esc(a.unit)+' · '+a.role+' · '+a.status+'</div><div class="actions">'+(a.role==='driver'?control(a.service?'Return to fleet':'Out of service',a.service?'Available':'Service',a.id):'')+(a.demo?'':control(a.status==='suspended'?'Activate':'Suspend',a.status==='suspended'?'Activate':'Suspend',a.id)+control('Recovery code','Reset',a.id))+'</div>')).join(''))
 return html
}
const has=(t,k)=>t.marks.some(m=>m.kind===k)
function milestones(t){
 const driver=state.me.role==='driver',hospital=state.me.role==='hospital'
 const actions=t.ended?(t.state!=='arrived'?[]:driver?['Handover']:hospital&&has(t,'Handover')?['Received']:[]):driver?['Corridor request','SOS','Breakdown']:hospital?['Prepare']:[]
 return '<div><p>'+t.marks.map(m=>esc(m.kind)+' · '+time(m.stamp)).join(' / ')+'</p><div class="actions">'+actions.filter(k=>!has(t,k)).map(k=>control(k,k,t.id)).join('')+'</div></div>'
}
async function operate(op,id){
 if(op==='assign'){
  const form=$('dispatch')
  if(!form.elements.driver.value)return toast('Select an available ambulance first')
  await api('assign',{id,driver:Number(form.elements.driver.value),destination:form.elements.destination.value})
  return refresh()
 }
 if(op==='street'){
  const data=await api('roads',{id})
  if(!map)return
  streetLine?.remove()
  streetTrip=id
  streetLine=L.polyline(data.points,{color:'#4166bb',dashArray:'8 5'}).addTo(map)
  map.fitBounds(streetLine.getBounds())
  $('streetInfo').innerHTML='<h3>TomTom · GC-'+id+' · '+duration(data.seconds)+' · traffic delay '+duration(data.delay||0)+'</h3><p>Training landmark preview · select again to refresh</p><ol>'+data.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>'
  return
 }
 if(op==='fit')return map.fitBounds([...state.nodes,...state.trips.filter(t=>t.fix).map(t=>[t.lat,t.lon])],{padding:[25,25]})
 if(op==='tiles'){
  if(tiles){tiles.remove();tiles=null;return}
  if(confirm('Load street tiles from OpenStreetMap? The provider will see your IP and viewed area.'))tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'}).addTo(map)
  return
 }
 if(op==='usb'){
  if(!navigator.serial)return toast('Web Serial unavailable')
  if(serialWriter)return toast('LED connected')
  const port=await navigator.serial.requestPort()
  await port.open({baudRate:115200})
  serialWriter=port.writable.getWriter();lastSerial=''
  return
 }
 if(op==='print')return window.print()
 if(op==='excel')return spreadsheet()
 if(['Activate','Suspend','Service','Available','Reset'].includes(op)){
  if(!confirm(op+' account '+id+'?'))return
  const result=await api('manage',{action:op,id})
  if(result.code)prompt('One-time demo recovery code · expires in 15 minutes',result.code)
 }else await api('milestone',{kind:op,id})
 await refresh()
}
function analytics(trips){
 const rows=state.destinations.map(name=>{
  const group=trips.filter(t=>t.destination===name)
  const completed=group.filter(t=>t.state==='arrived')
  const mean=completed.reduce((n,t)=>n+t.ended-t.created,0)/completed.length/1000
  return '<p>'+esc(name)+' · '+completed.length+' of '+group.length+' arrived · mean '+(completed.length?duration(mean):'—')+'</p><progress value="'+completed.length+'" max="'+Math.max(1,group.length)+'"></progress>'
 })
 return panel('Arrival performance',rows.join(''))
}
function spreadsheet(){
 const rows=[['Trip','Vehicle','Destination','Status','Severity','Created','Ended','Milestones'],...state.trips.map(t=>[t.id,t.unit,t.destination,t.state,t.severity,new Date(t.created).toISOString(),t.ended?new Date(t.ended).toISOString():'',t.marks.map(m=>m.kind).join(', ')])]
 const xml='<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Trips"><Table>'+rows.map(r=>'<Row>'+r.map(x=>'<Cell><Data ss:Type="String">'+esc(x)+'</Data></Cell>').join('')+'</Row>').join('')+'</Table></Worksheet></Workbook>'
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([xml],{type:'application/xml'}));a.download='trips.xml';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
async function listen(){
 if(connection||!token)return
 const controller=connection=new AbortController()
 try{
  const r=await fetch('/stream',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:'{}'})
  if(!r.ok)return
  const reader=r.body.getReader()
  while(!controller.signal.aborted){
   const {done,value}=await reader.read()
   if(done)break
   if(new TextDecoder().decode(value).includes('refresh'))refresh().catch(handle)
  }
 }catch{}finally{
  if(connection===controller)connection=null
  if(token)setTimeout(listen,4000)
 }
}
