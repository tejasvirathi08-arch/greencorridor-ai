// Pure model geometry. All positions are interpolated on a teaching graph.
function geometry(trip,roads){
 const path=plan(trip.pickup,[8,1,5][trip.destination],roads)
 if(!path.length)return null
 const points=path.map(i=>nodes[i]).concat([ends[trip.destination]])
 const lengths=points.slice(1).map((point,i)=>distance(points[i],point))
 return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
}
function pointAt(route,ratio){
 let remaining=route.total*Math.min(1,Math.max(0,ratio))
 for(let i=0;i<route.lengths.length;i++){
  const d=route.lengths[i]
  if(remaining<=d&&d)return route.points[i].map((v,k)=>v+(route.points[i+1][k]-v)*remaining/d)
  remaining-=d
 }
 return route.points.at(-1)
}
function modelRatio(c,now){
 if(['arrived','handover'].includes(c.stage))return 1
 if(c.stage!=='corridor')return 0
 return Math.min(.98,Math.max(0,(now-Date.parse(c.corridor_at||c.updated))/55000))
}
const projectPoint=([lat,lon])=>[135+(lon-75.795)*7950,439-(lat-26.85)*6250]
let tracked=[],conditionsById=[],routeModel,selectedTrip,following=false,ticker,lastMap=''
function marker(){
 if(!selectedTrip||!routeModel)return
 const ratio=modelRatio(selectedTrip,Date.now())
 const position=pointAt(routeModel,ratio)
 const brief=byId('routeBrief')
 if(brief&&!brief.hidden){
  let remaining=routeModel.total*ratio,i=0
  while(i<routeModel.lengths.length-1&&remaining>=routeModel.lengths[i])remaining-=routeModel.lengths[i++]
  const next=routeModel.points[i+1]
  const name=roadNames[nodes.indexOf(next)]||destinations[selectedTrip.destination]
  const metres=Math.round(1000*Math.max(0,routeModel.lengths[i]-remaining))
  const label=metres>999?(metres/1000).toFixed(1)+' km':metres+' m'
  brief.innerHTML=icon('route')+'<div><strong>'+label+'</strong>'+esc(name)+'</div><span>'+esc(selectedTrip.stage)+'</span><small>Simulated route &middot; '+esc(destinations[selectedTrip.destination])+'</small>'
 }
 moveStreetVehicle(position)
 const [x,y]=projectPoint(position)
 byId('vehicle')?.setAttribute('transform','translate('+x+' '+y+')')
 byId('modelMap')?.setAttribute('viewBox',following?[x-125,y-115,250,230].join(' '):'0 0 500 490')
 byId('progress').textContent=Math.round(100*ratio)+'% · '+(routeModel.total*(1-ratio)).toFixed(1)+' km left'+(ratio===.98?' · Waiting for driver':'')
}
function drawMap(){
 resetModelSearch()
 selectedTrip=tracked.find(c=>c.id===byId('follow').value)||tracked[0]
 if(!selectedTrip)return
 const c=selectedTrip
 routeModel=geometry(c,conditionsById)
 const brief=byId('routeBrief')
 if(brief)brief.hidden=!routeModel||activeRole!=='driver'
 const edges=[[0,9],[1,9],[2,9],[9,10],[10,11],[11,8],[10,5],[11,7],[9,3],[10,6]]
 for(let i=0;i<8;i++)edges.push([i,i+1])
 const line=(pts,color,width)=>'<polyline points="'+pts.map(p=>projectPoint(p).join(',')).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linejoin="round"/>'
 let svg='<svg id="modelMap" viewBox="0 0 500 490" aria-label="Illustrative Jaipur junction network"><text x="20" y="25" fill="#305b50">N ↑</text>'
 for(const [a,b] of edges)svg+=line([nodes[a],nodes[b]],'#b8cdc3',9)
 if(routeModel)svg+=line(routeModel.points,'#fffdf7',18)+line(routeModel.points,'#124535',12)+line(routeModel.points,'#249859',7)
 nodes.forEach((p,i)=>{
  const [x,y]=projectPoint(p)
  const mode=conditionsById[i]?.mode||'Auto'
  const color=mode==='Hold'?'#b66d00':mode==='Auto'?'#1a5247':'#b12e28'
  svg+='<g data-stop="'+i+'" role="button" tabindex="0" aria-label="'+roadNames[i]+' '+mode+'" transform="translate('+x+' '+y+')"><circle r="16" fill="transparent"/><circle r="8" fill="'+color+'" stroke="white" stroke-width="3"/><text x="'+(i>=9?14:-14)+'" y="5" font-size="15" font-weight="600" fill="'+color+'" text-anchor="'+(i>=9?'start':'end')+'">'+roadNames[i]+'</text></g>'
 })
 const [x,y]=projectPoint(ends[c.destination])
 svg+='<g transform="translate('+x+' '+y+')"><rect x="-12" y="-12" width="24" height="24" rx="6" fill="#153d35"/><path stroke="white" stroke-width="4" d="M-7 0H7M0 -7V7"/></g>'
 if(routeModel)svg+='<g id="vehicle" pointer-events="none"><circle r="17" fill="#24593e" stroke="#ffffff" stroke-width="3"/><rect x="-10" y="-7" width="20" height="14" rx="3" fill="white"/><path stroke="#096650" stroke-width="3" d="M-5 0H5M0 -5V5"/></g>'
 byId('diagram').innerHTML=svg+'</svg>'
 byId('roadHint').textContent='To '+destinations[c.destination]+' · Tap a junction for details. Red marks a closed entry.'
 byId('progress').textContent=routeModel?'':'No available path'
 byId('zoom').disabled=!routeModel
 syncStreetMap()
 marker()
}
function resetModelSearch(){
 byId('modelQuery').value=byId('modelResults').textContent=''
 byId('modelMap')?.querySelector?.('#modelPin')?.remove()
 streetPost({type:'clearPin'})
}
function installModelSearch(){
byId('modelClear').onclick=resetModelSearch
byId('modelQuery').oninput=()=>{if(!byId('modelQuery').value)resetModelSearch()}
byId('modelForm').onsubmit=e=>{
 e.preventDefault()
 const term=byId('modelQuery').value.trim().toLowerCase()
 const list=byId('modelResults')
 list.textContent=''
 if(!term||!selectedTrip)return
 let count=0
 for(const [i,name] of [...roadNames,...destinations].entries()){
  if(!name.toLowerCase().includes(term))continue
  const point=i<nodes.length?nodes[i]:ends[i-nodes.length]
  const button=document.createElement('button')
  button.type='button'
  button.textContent=name
  button.onclick=()=>{
   if(following)byId('zoom').onclick()
   resetModelSearch()
   list.textContent='Training location: '+name
   const [x,y]=projectPoint(point)
   byId('modelMap')?.insertAdjacentHTML?.('beforeend','<circle id="modelPin" pointer-events="none" cx="'+x+'" cy="'+y+'" r="21" fill="none" stroke="#db531c" stroke-width="6"/>')
   streetPost({type:'modelPin',point:lngLat(point)})
  }
  list.append(button)
  count++
 }
 if(!count)list.textContent='No training location found. Use Live OSM map for public addresses.'
}
}
function inspectStop(event){
 const node=event.target.closest('[data-stop]')
 if(!node)return
 inspectJunction(Number(node.dataset.stop))
}
function inspectJunction(i){
 const r=conditionsById[i]
 const junction=board.querySelector?.('form[data-op="road"] select[name="id"]')
 if(junction&&i<8)junction.value=i
 byId('roadHint').textContent=roadNames[i]+' · '+(r?.mode||'Auto')+' · Density '+(r?.density||0)+'/100'
}
let preview=false
function updateMap(s){
 tracked=(s.cases||[]).filter(c=>!finished(c)&&c.destination!=null)
 const canPreview=!tracked.length&&['citizen','hospital','driver','traffic','command','admin'].includes(s.role)
 if(!canPreview)preview=false
 const toggle=byId('previewRoute')
 toggle.hidden=!canPreview
 toggle.textContent=preview?'Close preview':'Preview Jaipur map'
 toggle.onclick=canPreview?()=>{preview=!preview;updateMap({role:s.role,roads:s.roads})}:null
 byId('journeyHeading').textContent=preview?'Sample route to SMS Hospital':'Journey map'
 byId('tripPicker').hidden=preview
 if(preview)tracked=[{id:'preview',stage:'accepted',pickup:0,destination:0}]
 const signature=JSON.stringify([tracked,s.roads])
 if(signature===lastMap)return
 lastMap=signature
 byId('tracker').hidden=!tracked.length
 if(typeof clearInterval==='function')clearInterval(ticker)
 if(!tracked.length){resetModelSearch();following=false;byId("zoom").textContent="Follow vehicle";stopStreetMap();selectedTrip=routeModel=null;byId('diagram').innerHTML=byId('follow').innerHTML='';byId('progress').textContent=byId('roadHint').textContent='';return}
 conditionsById=[]
 for(const r of s.roads)conditionsById[r.id]=r
 const pick=byId('follow')
 const old=pick.value
 pick.innerHTML=tracked.map(c=>'<option value="'+esc(c.id)+'">#'+esc(c.id.slice(0,8))+' · '+junctions[c.pickup]+' · '+esc(c.stage)+'</option>').join('')
 if(tracked.some(c=>c.id===old))pick.value=old
 pick.onchange=drawMap
 byId('zoom').onclick=()=>{following=!following;byId('zoom').textContent=following?'Show full route':'Follow vehicle';marker()}
 byId('diagram').onclick=inspectStop
 byId('diagram').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspectStop(e)}}
 drawMap()
 if(typeof clearInterval==='function')ticker=setInterval(marker,500)
}
