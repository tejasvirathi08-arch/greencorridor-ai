const roles=[
 ['Citizen','Request a practice pickup and track the response.','/citizen/'],
 ['Hospital dispatch','Assign a unit, update capacity and receive a handover.','/console/#demo-hospital'],
 ['Ambulance driver','Accept a trip and follow the simulated route.','/console/#demo-driver'],
 ['Traffic control','Manage junctions, incidents and priority conflicts.','/console/#demo-traffic'],
 ['Central command centre','Monitor active trips, congestion and the fleet.','/command/#demo'],
 ['Administrator','Review accounts, activity and performance.','/console/#demo-admin']
]
const phone=Boolean(sessionStorage.gcAndroid)
if(phone){
 document.querySelector('.hero p').textContent='Connected mode · Switch roles with All roles. Android Back returns through your previous screens.'
 document.querySelectorAll('a[target]').forEach(link=>link.removeAttribute('target'))
}
document.getElementById('roles').innerHTML=roles.map(([title,body,url],i)=>'<a href="'+url+'" target="'+(phone?'_self':'_blank')+'" rel="noopener"><small>0'+(i+1)+'</small><i aria-hidden="true">↗</i><h3>'+title+'</h3><p>'+body+'</p></a>').join('')
const focusRole=document.getElementById('focus')
if(focusRole){
 focusRole.innerHTML='<option value="">All roles</option>'+roles.map(([title],i)=>'<option value="'+i+'">'+title+'</option>').join('')
 const steps=[
  ['Choose Durgapura and submit one fictional request.','Keep the ticket open to follow the trip.','Rate the completed handover.'],
  ['Open Hospital queue and assign the first available ambulance to SMS Hospital.','Choose Prepare after acceptance.','Confirm Received after handover.'],
  ['Open the assigned unit and accept.','Request the corridor and watch the simulated route.','Mark arrival and select Handover.'],
  ['Wait for the driver to request priority.','Set Gandhi Nagar to Roadblock and check the bypass.','Restore Auto.'],
  ['Open the command demo.','Follow the assigned vehicle.','Check route changes with traffic control.'],
  ['Wait for hospital receipt.','Review trip history and the activity log.','Export the exercise CSV.']
 ]
 focusRole.onchange=()=>{
  const index=focusRole.value
  const panel=document.getElementById('taskSteps')
  document.querySelector('.guide').hidden=index!==''
  panel.hidden=index===''
  panel.innerHTML=index===''?'':'<h2>'+roles[index][0]+' checklist</h2><ol>'+steps[index].map(s=>'<li>'+s+'</li>').join('')+'</ol>'+(index==='2'?'<a href="/console/#demo-driver2">Open Driver 2</a>':'')
  Array.from(document.getElementById('roles').children).forEach((card,i)=>{
  card.style.display=focusRole.value===''||Number(focusRole.value)===i?'':'none'
 })
 }
}
const health=document.getElementById('health')
async function check(){
 try{
  const res=await fetch('/ready')
  if(!res.ok)throw Error()
  const {rehearsal}=await res.json()
  document.getElementById('bench').hidden=!rehearsal||phone
  health.textContent=rehearsal?'● Rehearsal · resets on restart':'● Connected · saved training data'
 }catch{health.textContent='Offline · open driver practice or save a draft'}
}
check()
setInterval(check,10000)
const install=document.getElementById('install')
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 install.hidden=false
 install.onclick=async()=>{install.hidden=true;await e.prompt()}
})
