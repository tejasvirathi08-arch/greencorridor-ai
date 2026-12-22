// Slippy map in the authenticated document. The simulation iframe never sees GPS.
const liveOSM=(()=>{
 const panel=byId('osmPanel'),toggle=byId('openOSM'),canvas=byId('osmCanvas')
 const focus=byId('osmFocus'),locate=byId('locateOSM'),status=byId('osmStatus'),error=byId('osmError')
 const tiles=new Map(),pointers=new Map()
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
 const project=(lat,lon)=>[(lon+180)/360,(1-Math.asinh(Math.tan(clamp(lat,-85.05112878,85.05112878)*Math.PI/180))/Math.PI)/2]
 const jaipur=()=>project(26.91,75.8)
 let centre=jaipur(),zoom=12,active=false,local=null,shared=[],tracking=null,timer,serial=0,pinch=0
 let place=null,request=null
 const query=byId('placeQuery'),results=byId('placeResults')
 function clearPlace(){
  request?.abort()
  request=null
  place=null
  query.value=results.textContent=''
  if(active)paint()
 }
 function choosePlace(point){
  if(!active)return
  place=point
  focus.value=''
  centre=project(point.lat,point.lon)
  zoom=16
  results.textContent='Pinned: '+point.label
  query.blur?.()
  canvas.scrollIntoView?.({block:'nearest'})
  paint()
 }
 byId('placeClear').onclick=clearPlace
 query.oninput=()=>{
  request?.abort()
  request=null
  results.textContent=''
  if(!query.value)clearPlace()
 }
 byId('placeForm').onsubmit=async e=>{
  e.preventDefault()
  if(!active)return
  request?.abort()
  request=null
  const term=query.value.trim()
  const coords=term.match(/^([+-]?\d{1,3}(?:\.\d+)?)\s*,\s*([+-]?\d{1,3}(?:\.\d+)?)$/)
  if(coords){
   const lat=Number(coords[1]),lon=Number(coords[2])
   if(Math.abs(lat)>85.05112878||Math.abs(lon)>180){results.textContent='Coordinates outside map range.';return}
   choosePlace({lat,lon,label:lat+', '+lon})
   return
  }
  if(term.length<2||/^[+.,\s0-9-]+$/.test(term)){results.textContent='Enter a place name or coordinates like 26.91, 75.80.';return}
  const controller=request=new AbortController()
  const timer=setTimeout(()=>controller.abort(),10000)
  results.textContent='Searching OpenStreetMap?'
  try{
   const params=new URLSearchParams({q:term,limit:'6',lat:'26.91',lon:'75.80'})
   const res=await fetch('https://photon.komoot.io/api/?'+params,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
   if(!res.ok)throw Error()
   const data=await res.json()
   if(!active||request!==controller)return
   results.textContent=''
   let count=0
   for(const feature of data.features.slice(0,6)){
    if(feature?.geometry?.type!=='Point')continue
    const [lon,lat]=feature.geometry.coordinates
    if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>85.05112878||Math.abs(lon)>180)continue
    const p=feature.properties||{}
    const label=[...new Set([p.name,[p.housenumber,p.street].filter(Boolean).join(' '),p.district,p.city,p.state,p.country].filter(Boolean))].join(', ')||lat+', '+lon
    const b=document.createElement('button')
    b.type='button'
    b.textContent=label
    b.onclick=()=>choosePlace({lat,lon,label})
    results.append(b)
    count++
   }
   if(!count)results.textContent='No places found. Try a landmark or add the city.'
  }catch{
   if(request===controller)results.textContent='Place search unavailable. Retry later or enter latitude, longitude.'
  }finally{
   clearTimeout(timer)
   if(request===controller)request=null
  }
 }
 const world=()=>256*2**zoom
 const valid=p=>Number.isFinite(p.lat)&&Math.abs(p.lat)<=90&&Number.isFinite(p.lon)&&Math.abs(p.lon)<=180&&Number.isFinite(p.accuracy)&&p.accuracy>=0&&Math.abs(Date.now()-p.time)<30000
 const positions=()=>[...(local?[local]:[]),...shared].filter(valid)
 function paint(){
  if(!active)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const size=world(),n=2**zoom
  centre=[((centre[0]%1)+1)%1,clamp(centre[1],0,1)]
  const left=Math.round(centre[0]*size-w/2),top=Math.round(centre[1]*size-h/2)
  const visible=new Set()
  for(let x=Math.floor(left/256);x*256<left+w;x++){
   for(let y=Math.max(0,Math.floor(top/256));y<n&&y*256<top+h;y++){
    const id=[zoom,x,y].join('/')
    visible.add(id)
    let img=tiles.get(id)
    if(!img){
     img=document.createElement('img')
     img.alt=''
     img.draggable=false
     img.referrerPolicy='strict-origin'
     img.onerror=()=>{if(tiles.has(id))error.textContent='Street tiles unavailable. Check your connection or use the route diagram.'}
     img.src='https://tile.openstreetmap.org/'+zoom+'/'+((x%n+n)%n)+'/'+y+'.png'
     byId('osmTiles').append(img)
     tiles.set(id,img)
    }
    img.style.left=x*256-left+'px'
    img.style.top=y*256-top+'px'
   }
  }
  for(const [id,img] of tiles)if(!visible.has(id)){img.remove();tiles.delete(id)}
  const marks=byId('osmMarkers')
  marks.replaceChildren()
  for(const p of [...positions(),...(place?[place]:[])]){
   const [x,y]=project(p.lat,p.lon)
   const dot=document.createElement('div'),label=document.createElement('span')
   label.textContent=p.label+' · ±'+Math.ceil(p.accuracy)+' m'
   dot.className=p.id==='me'?'osmDot':'osmDot driver'
   if(p===place){dot.className='osmDot place';label.textContent=p.label.split(',')[0].slice(0,32)}
   dot.style.left=Math.round((x+Math.round(centre[0]-x))*size-left)+'px'
   dot.style.top=Math.round(y*size-top)+'px'
   dot.append(label)
   marks.append(dot)
  }
  byId('osmPlus').disabled=zoom>=19
  byId('osmMinus').disabled=zoom<=3
 }
 function refresh(){
  if(!active)return
  const points=positions(),selected=focus.value
  const options='<option value="">Explore map</option>'+points.map(p=>'<option value="'+esc(p.id)+'">Follow '+esc(p.label)+'</option>').join('')
  if(focus.innerHTML!==options)focus.innerHTML=options
  const target=points.find(p=>p.id===selected)
  focus.value=target?target.id:''
  if(target)centre=project(target.lat,target.lon)
  status.textContent=points.length?points.map(p=>p.label+' · '+new Date(p.time).toLocaleTimeString()).join(' / '):tracking!==null?'Waiting for a fresh GPS fix…':'No live positions. Tap My location or wait for an assigned driver to share.'
  paint()
 }
 function changeZoom(delta){
  zoom=clamp(zoom+delta,3,19)
  paint()
 }
 function pan(dx,dy){
  focus.value=''
  centre=[centre[0]-dx/world(),centre[1]-dy/world()]
  paint()
 }
 function stop(){
  serial++
  if(tracking!==null)navigator.geolocation.clearWatch(tracking)
  tracking=local=null
  locate.textContent='My location'
 }
 function close(){
  if(!active)return
  active=false
  clearPlace()
  stop()
  clearInterval(timer)
  pointers.clear()
  for(const img of tiles.values())img.remove()
  tiles.clear()
  byId('osmMarkers').replaceChildren()
  focus.innerHTML='<option value="">Explore map</option>'
  status.textContent=error.textContent=''
  panel.hidden=true
  toggle.textContent='Live OSM map'
  toggle.setAttribute('aria-expanded','false')
 }
 toggle.onclick=()=>{
  if(active)return close()
  if(toggle.hidden)return
  active=true
  panel.hidden=false
  toggle.textContent='Close live map'
  toggle.setAttribute('aria-expanded','true')
  centre=jaipur();zoom=12
  refresh()
  timer=setInterval(refresh,3000)
 }
 locate.onclick=()=>{
  if(!active)return
  if(tracking!==null){stop();refresh();return}
  if(!navigator.geolocation){error.textContent='Location is unavailable on this device.';return}
  error.textContent=''
  const version=++serial
  locate.textContent='Stop location'
  let first=true
  tracking=navigator.geolocation.watchPosition(p=>{
   if(version!==serial||document.hidden)return
   const point={id:'me',label:'You',lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy,time:p.timestamp}
   if(!valid(point))return
   local=point
   if(first&&!place){
    first=false
    zoom=point.accuracy>500?13:16
    refresh()
    focus.value='me'
   }
   refresh()
  },e=>{
   if(version!==serial)return
   stop()
   error.textContent=e.code===1?'Allow location in browser or Android settings, then tap My location again.':'GPS fix unavailable. Check location services and retry.'
   refresh()
  },{enableHighAccuracy:true,maximumAge:5000,timeout:20000})
  refresh()
 }
 focus.onchange=()=>{if(focus.value)zoom=16;refresh()}
 byId('jaipurOSM').onclick=()=>{focus.value='';centre=jaipur();zoom=12;paint()}
 byId('osmPlus').onclick=()=>changeZoom(1)
 byId('osmMinus').onclick=()=>changeZoom(-1)
 const separation=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  if(e.target!==canvas)return
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===2)pinch=separation()
 }
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId)
  if(!old)return
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size===1)pan(e.clientX-old.x,e.clientY-old.y)
  if(pointers.size===2){
   const d=separation()
   if(d>pinch*1.5||d<pinch/1.5){changeZoom(d>pinch?1:-1);pinch=d}
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onkeydown=e=>{
  const movement={ArrowUp:[0,80],ArrowDown:[0,-80],ArrowLeft:[80,0],ArrowRight:[-80,0]}[e.key]
  if(movement){e.preventDefault();pan(...movement)}
  if(e.key==='+'||e.key==='-')changeZoom(e.key==='+'?1:-1)
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(paint).observe(canvas)
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)close()})
 function sync(s){
  toggle.hidden=!Object.hasOwn(screens,s.role)
  shared=['admin','command'].includes(s.role)?(s.fixes||[]).map(f=>({...f,time:Date.parse(f.stamp),label:'Trip '+String(f.id).slice(0,8)})):[]
  if(toggle.hidden)close()
  else refresh()
 }
 return {sync,close,project}
})()
