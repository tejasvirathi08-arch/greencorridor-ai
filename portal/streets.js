// Only simulated geometry crosses the sandbox boundary. No accounts or trip identifiers.
let streetFrame=null,streetTimer,streetReady=false,preferStreets=true
const lngLat=([lat,lng])=>[lng,lat]
function streetRoute(){
 return {
  type:'route',km:routeModel?.total.toFixed(1),points:routeModel?routeModel.points.map(lngLat):[],
  destination:lngLat(ends[selectedTrip.destination]),hospital:destinations[selectedTrip.destination],
  pickup:selectedTrip.pickup,following,
  stops:nodes.map((point,i)=>({point:lngLat(point),name:roadNames[i],mode:conditionsById[i]?.mode||'Auto'}))
 }
}
function streetPost(data){
 if(streetReady)streetFrame.contentWindow.postMessage(data,'*')
}
function moveStreetVehicle(position){
 if(streetReady)streetPost({type:'vehicle',point:lngLat(position),following})
}
function streetMode(active,message=''){
 byId('streetHost').hidden=!active
 byId('diagram').hidden=active
 byId('streets').setAttribute('aria-pressed',String(active))
 byId('schematic').setAttribute('aria-pressed',String(!active))
 byId('mapStatus').textContent=message
}
function stopStreetMap(){
 if(!streetFrame)return
 clearTimeout(streetTimer)
 streetFrame.remove()
 streetFrame=null
 streetReady=false
 streetMode(false)
}
function unavailable(){
 stopStreetMap()
 preferStreets=false
 streetMode(false,'Map unavailable. Showing the diagram. Choose Street map to retry.')
}
function restartStreetMap(){
 stopStreetMap()
 if(selectedTrip)syncStreetMap()
}
function syncStreetMap(){
 if(!document.createElement||location.protocol!=='https:')return
 byId('mapModes').hidden=false
 if(!preferStreets)return
 if(streetFrame){
  streetPost(streetRoute())
  return
 }
 const frame=document.createElement('iframe')
 streetFrame=frame
 frame.title='Jaipur training route on a street map'
 frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox')
 frame.referrerPolicy='no-referrer'
 frame.src='./map.html?v=search-1'+(document.body.dataset.theme==='dark'?'#dark':'')
 streetMode(false,'Loading street map...')
 byId('streetHost').append(frame)
 streetTimer=setTimeout(unavailable,18000)
}
function installStreetControls(){
 if(typeof window==='undefined'||!window.addEventListener)return
 byId('streets').onclick=()=>{preferStreets=true;syncStreetMap()}
 byId('schematic').onclick=()=>{preferStreets=false;stopStreetMap();streetMode(false)}
 window.addEventListener('message',event=>{
  if(!streetFrame||event.source!==streetFrame.contentWindow||!selectedTrip)return
  const data=event.data
  if(data?.type==='fit'&&following)byId('zoom').onclick()
  if(data?.type==='failed')return unavailable()
  if(data?.type==='ready'){
   clearTimeout(streetTimer)
   streetReady=true
   streetMode(true,'Illustrative route only. Lines may cross streets or buildings.')
   streetPost(streetRoute())
   marker()
  }
  if(data?.type==='inspect'&&Number.isInteger(data.index)&&nodes[data.index])inspectJunction(data.index)
 })
}
