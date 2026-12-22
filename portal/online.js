const byId=id=>document.getElementById(id)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const board=byId('board'),notice=byId('notice')
const roles=['citizen','hospital','driver','traffic','command','disabled']
const roadNames=[...junctions,'SMS gate','East 1','East 2','East 3']
const finished=c=>['received','cancelled'].includes(c.stage)
let token='',refreshToken='',expires=0,generation=0,busy=false,last='',email='',savedName='',lastState=''
async function post(path,body,bearer='',method='POST'){
 const headers={apikey:publicKey,'Content-Type':'application/json'}
 if(bearer)headers.Authorization='Bearer '+bearer
 const res=await fetch(project+path,{method,headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(12000)})
 const value=await res.json().catch(()=>null)
 if(!res.ok){
  const authError={
   invalid_credentials:'Check your email and password, or use Continue with Google.',
   email_not_confirmed:'Confirm your email before signing in.',
   same_password:'Choose a different password.',
   weak_password:'Choose a stronger password with letters, numbers and symbols.',
   otp_expired:'This link expired. Request a new link.',
   flow_state_expired:'This link expired. Start again.',
   flow_state_not_found:'This link is invalid or has already been used. Start again.'
  }[value?.error_code]
  const msg=res.status===429?'Too many requests. Wait a few minutes and try again.':
   res.status>=500?'Service temporarily unavailable. Refresh before retrying.':
   value?.code==='23505'?'A driver or requester already has an active trip. Refresh and retry.':
   value?.code==='PGRST202'?'Run backend/online.sql in Supabase SQL Editor first.':
   value?.code==='P0001'?value.message:
   authError||(path.startsWith('/auth/')?'Unable to complete this account request. Check the details and try again.':'Action unavailable. Refresh and try again.')
  throw Object.assign(Error(msg),{status:res.status,sessionExpired:path.includes('grant_type=refresh_token')&&res.status===400})
 }
 return value
}
function session(auth){
 if(!auth?.access_token)throw Error('Sign in again.')
 token=auth.access_token
 refreshToken=auth.refresh_token
 expires=Date.now()+auth.expires_in*1000
}
function clear(){
 resetFeatures()
 generation++
 activeRole=''
 unread=false
 byId('workspace').hidden=true
 byId('password').type='password'
 if(document.body){
  document.body.removeAttribute('data-role')
  document.body.removeAttribute('data-tab')
  document.body.removeAttribute('data-theme')
  byId('bell').classList.remove('unread')
  byId('reveal').setAttribute('aria-pressed','false')
  byId('reveal').setAttribute('aria-label','Show password')
 }
 stopLive()
 showAlerts(null)
 updateMap({})
 sound=false
 byId('sounds').textContent='Sound off'
 byId('app-login').className=''
 byId('intro').hidden=false
 token=refreshToken=email=last=savedName=lastState=''
 board.innerHTML=''
 byId('login').hidden=false
 byId('toolbar').hidden=true
 byId('sync').textContent=''
 byId('auth').reset()
 byId('displayName').value=''
 byId('profileStatus').textContent=''
}
byId('exit').onclick=()=>{
 const old=token
 clear()
 notice.textContent='Signed out on this device.'
 if(old)post('/auth/v1/logout?scope=local',{},old).catch(()=>{})
}
function rpc(op,data={}){
 return post('/rest/v1/rpc/gc_workspace',{op,data},token)
}
async function perform(fn,quiet=false,message='Connecting...'){
 if(busy){if(!quiet)notice.textContent='Sync in progress. Please retry in a moment.';return}
 busy=true
 const turn=generation
 if(!quiet){
  notice.textContent=message
  byId('loading').hidden=false
 }
 try{
  if(token&&Date.now()>expires-60000){
   const auth=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:refreshToken})
   if(turn!==generation)return
   session(auth)
   connectLive()
  }
  await fn(turn)
 }catch(e){
  if(turn!==generation)return
  if(token&&(e.status===401||e.sessionExpired)){clear();notice.textContent='Session expired. Sign in again.';return}
  if(quiet)byId('sync').textContent='Updates paused · check connection'
  notice.textContent=e.name==='TimeoutError'?'Request timed out. Refresh to check the result before retrying.':e.status?e.message:'Unable to confirm the request. Check the internet connection and refresh before retrying.'
  }finally{busy=false;byId('loading').hidden=true}
}
byId('auth').onsubmit=e=>{
 e.preventDefault()
 const signup=e.submitter?.value==='signup'
 const fields=Object.fromEntries(new FormData(e.target))
 perform(async turn=>{
  const auth=await post(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password',fields)
  if(turn!==generation)return
  e.target.reset()
  byId('password').type='password'
  byId('reveal').setAttribute?.('aria-pressed','false')
  byId('reveal').setAttribute?.('aria-label','Show password')
  if(!auth?.access_token){notice.textContent='Check your email for confirmation, then return here and sign in.';return}
  await enterWorkspace(auth,fields.email,turn)
 },false,signup?'Creating account...':'Signing in...')
}
async function enterWorkspace(auth,address,turn){
  const verified=auth.user?.factors?.find(f=>f.status==='verified'&&f.factor_type==='totp')
  if(verified){
   const result=await verifyTOTP(auth.access_token,verified.id)
   if(!result||turn!==generation){
    post('/auth/v1/logout?scope=local',{},auth.access_token).catch(()=>{})
    notice.textContent='Verification cancelled. Sign in again.'
    return
   }
   auth={...auth,...result,user:result.user||auth.user}
  }
  session(auth)
  factorId=verified?.id||''
  showFactor()
  showPortrait(auth.user?.user_metadata?.gc_photo)
  byId('displayName').value=savedName=String(auth.user?.user_metadata?.display_name||auth.user?.user_metadata?.full_name||'').slice(0,60)
  email=auth.user?.email||address
  closeDesktopLogin()
  byId('login').hidden=true
  byId('intro').hidden=true
  byId('app-login').className='signed-in'
  byId('toolbar').hidden=false
  byId('workspace').hidden=false
  byId('password').type='password'
  shell('pending')
  await load(turn,'join')
  if(turn===generation){connectLive();changed()}
  if(turn===generation)notice.textContent=''
}
function select(name,title,options){
 return '<label>'+esc(title)+'<select name="'+name+'" required>'+options.map((v,i)=>{
  const [key,text]=Array.isArray(v)?v:[i,v]
  return '<option value="'+esc(key)+'">'+esc(text)+'</option>'
 }).join('')+'</select></label>'
}
const choices=values=>values.map(v=>[v,v])
const num=(name,title,max)=>'<label>'+title+'<input type="number" min="0" max="'+max+'" name="'+name+'" required></label>'
const form=(op,label,fields='',id='')=>'<form data-op="'+op+'" data-id="'+esc(id)+'">'+fields+'<button>'+label+'</button></form>'
const panel=(title,body)=>'<section><h2>'+title+'</h2>'+body+'</section>'
function routeFor(c,roads){
 if(c.destination==null||finished(c))return ''
 const path=plan(c.pickup,[8,1,5][c.destination],roads)
 if(!path.length)return '<p>Route unavailable under current restrictions.</p>'
 return '<details class="routeDetails"><summary>Model route</summary><p>'+path.map(i=>roadNames[i]).join(' → ')+' → '+destinations[c.destination]+'</p><small>Lowest weighted cost from pickup using distance, density and holds. Closed entries are excluded.</small></details>'
}
function card(c,s,roads){
 const role=s.role
 let actions=''
 if(role==='citizen'){
  if(c.stage==='waiting')actions=form('cancel','Cancel request','',c.id)
  if(c.stage==='received'&&!c.rating)actions=form('rate','Rate handover',select('rating','Rating out of five',choices([5,4,3,2,1])),c.id)
 }
 if(role==='hospital'){
  if(c.stage==='waiting'){
   const drivers=s.members.filter(m=>m.role==='driver'&&!m.busy)
   actions=drivers.length?form('assign','Assign ambulance',select('driver','Driver',drivers.map(d=>[d.id,d.email]))+select('destination','Destination',destinations),c.id):'<p>No available approved driver in this view.</p>'
  }else if(!finished(c)){
   if(!c.prepared)actions=form('prepare','Confirm preparation','',c.id)
   if(c.stage==='handover')actions+=form('received','Confirm receipt','',c.id)
  }
 }
 if(role==='driver'){
  const next={assigned:['accepted','Accept trip'],accepted:['corridor','Request corridor'],corridor:['arrived','Mark arrival'],arrived:['handover','Hand over']}[c.stage]
  if(next)actions=form(...next,'',c.id)
 }
 const driver=s.members?.find(m=>m.id===c.driver_id)
 return '<article data-stage="'+esc(c.stage)+'"><b class="tag">'+esc(c.stage)+'</b> · Priority '+c.priority+' · #'+esc(c.id.slice(0,8))+
 '<h3>'+junctions[c.pickup]+' · '+categories[c.category]+'</h3>'+
 '<p>'+new Date(c.created).toLocaleString()+(driver?' · '+esc(driver.email):'')+(c.prepared?' · Hospital prepared':'')+(c.rating?' · '+c.rating+'/5':'')+'</p>'+
 (finished(c)&&c.destination!=null?'<p>'+destinations[c.destination]+' · '+new Date(c.updated).toLocaleString()+'</p>':'')+
 journey(c)+routeFor(c,roads)+actions+'</article>'
}
function view(s){
 const role=s.role
 if(role==='pending')return panel('Waiting for approval','Ask your group administrator to approve your email. This page checks automatically.')
 if(role==='disabled')return panel('Access disabled','Contact your instructor.')
 const active=s.cases.filter(c=>!finished(c)).sort((a,b)=>b.priority-a.priority||a.created.localeCompare(b.created))
 const past=s.cases.filter(finished)
 const done=past.filter(c=>c.stage==='received')
 const roads=[]
 for(const r of s.roads)roads[r.id]=r
 const trackedNow=active.some(c=>c.destination!=null)
 const stats=roleStats(s,active,done)
 let team='',main='',extra=''
 if(s.checkins){
  if(role==='admin'){
   const attendees=new Set(s.checkins.map(x=>x.role))
   team=panel('Roll call · '+attendees.size+'/6 roles','<div class="chips">'+Object.keys(screens).map(r=>'<b class="tag '+(attendees.has(r)?'here':'')+'">'+r+' '+(attendees.has(r)?'✓':'–')+'</b>').join('')+'</div><p>Check-ins within 15 minutes</p>'+form('checkin','Check in as admin'))
  }else team=panel('Team drill',form('checkin','Check in as '+role))
 }
 const roadInfo=s.roads.map(r=>'<p class="line"><b>'+junctions[r.id]+'</b><span>'+esc(r.mode)+' · '+r.density+'/100</span></p>').join('')
 const bedInfo=s.facilities.map(f=>'<p class="line"><b>'+destinations[f.id]+'</b><span>'+f.beds+' beds · '+new Date(f.updated).toLocaleTimeString()+'</span></p>').join('')
 const network=panel('Road conditions',(roadInfo||'<p>No active changes</p>')+'<small>Changes expire after 15 minutes</small>')+panel('Hospital capacity',bedInfo||'<p>No capacity reports</p>')
 const queue='<div class="queue"><h2>Active trips · '+active.length+'</h2>'+(active.map(c=>card(c,s,roads)).join('')||'<section class="empty">'+icon('unit')+'<p>'+(role==='driver'?'Waiting for an assignment':'No active trips in this view.')+'</p></section>')+'</div>'
 if(role==='admin'){
  const members=[...s.members].sort((a,b)=>Number(b.role==='pending')-Number(a.role==='pending')).map(m=>'<div class="member"><p>'+esc(m.email)+' <b class="tag">'+esc(m.role)+'</b></p>'+(m.role==='admin'?'':form('role','Apply role',select('role','Approve or change',[['','Choose role'],...choices(roles)]),m.id))+'</div>').join('')
  extra=panel('Group access',members)
  main=trend(s.cases)+queue
 }else if(role==='citizen'){
  main=active.length?queue:'<section class="booking">'+overviewMap(roads,true)+'<h2>New practice request</h2>'+form('request','Send request',select('pickup','Pickup',junctions)+select('category','Exercise',categories)+select('priority','Priority · 5 highest',choices([1,2,3,4,5])))+'</section>'
  extra=network
 }else if(role==='hospital'){
  main=queue
  extra=panel('Update capacity',form('capacity','Update beds',select('id','Hospital',destinations)+num('beds','Available beds',999)))+network
 }else if(role==='traffic'){
  const fleet=active.filter(c=>c.destination!=null)
  const trips=fleet.map(c=>'<article><mark>Severity '+c.priority+'</mark><b>#'+esc(c.id.slice(0,8))+'</b><h3>'+junctions[c.pickup]+' &rarr; '+destinations[c.destination]+'</h3><p>'+esc(c.stage)+' &middot; '+(geometry(c,roads)?geometry(c,roads).total.toFixed(1)+' km modeled':'Route unavailable')+'</p><button type="button" data-track="'+esc(c.id)+'">View route</button></article>').join('')
  main=(!trackedNow?overviewMap(roads,true):'')+'<div class="opsHead"><b>'+fleet.filter(c=>c.stage==='corridor').length+' active corridors</b><input id="opsSearch" type="search" placeholder="Search pickup or trip ID" aria-label="Filter active ambulances"></div><div class="opsTrips"><h2>Active ambulances</h2>'+trips+'<p id="opsEmpty" '+(trips?'hidden':'')+'>No matching trips</p></div>'+panel('Junction controls',form('road','Apply change',select('id','Junction',junctions)+select('mode','Condition',choices(['Auto','Hold','Roadblock','Accident','Failure']))+num('density','Density 0–100',100)))+panel('Road conditions',roadInfo||'No active changes')
  extra=queue
 }else{
  main=(role==='command'&&!trackedNow?overviewMap(roads,false):'')+queue
  extra=network
 }
 if(role==='command')extra=labPanel(s)+extra
 let history='<h2>Recent history · '+past.length+'</h2>'+(past.map(c=>card(c,s,roads)).join('')||panel('No completed trips',''))
 if(role==='admin')history=scoreDrill(s)+history
 if(role==='admin')history=activityReport(s)+history
 return '<div class="pane overview">'+stats+main+'</div><div class="pane secondaryPane">'+extra+'</div><div class="pane historyPane">'+history+'</div><div class="pane accountPane">'+team+'</div>'
}
function activityReport(s){
 const counts=new Map(), actors=new Map(s.members.map(m=>[m.id,m.email]))
 for(const e of s.events)counts.set(e.event,(counts.get(e.event)||0)+1)
 const rows=[...counts].sort((a,b)=>b[1]-a[1]).map(([name,n])=>'<tr><th scope="row">'+esc(name)+'</th><td>'+n+'</td></tr>').join('')
 const participants=new Set(s.events.map(e=>e.actor)).size
 const summary='<p>Latest '+s.events.length+' actions (up to 50) - '+participants+' participants</p>'
 const table=rows?'<table><thead><tr><th>Action</th><th>Count</th></tr></thead><tbody>'+rows+'</tbody></table>':'No activity yet.'
 const log=s.events.map(e=>'<p>'+new Date(e.stamp).toLocaleString()+' &middot; '+esc(actors.get(e.actor)||'Former member')+' &middot; '+esc(e.event)+' &middot; '+esc(e.target)+'</p>').join('')
 return panel('Activity report',summary+table+'<div class="row"><button type="button" data-report="pdf">Download PDF</button><button type="button" data-report="xlsx">Download Excel</button></div>')+(log?'<details><summary>Latest actions</summary>'+log+'</details>':'')
}
function showAccountStatus(role){
 byId('sync').textContent=(savedName?savedName+' | ':'')+email+' · '+role+' · updated '+new Date().toLocaleTimeString()
}
async function load(turn,op='state'){
 const state=await rpc(op)
 if(turn!==generation)return
 syncGPS(state)
 showAccountStatus(state.role)
 const snapshot=JSON.stringify(state)
 if(snapshot===lastState)return
 shell(state.role)
 const html=view(state)+gpsReport(state)
 showAlerts(state)
 updateMap(state)
 if(last!==html){
  const drafts=new Map([...board.querySelectorAll('form')].map(f=>[f.dataset.op+f.dataset.id,new FormData(f)]))
  const open=[...board.querySelectorAll('details')].map(d=>d.open)
  board.innerHTML=last=html
  board.querySelectorAll('details').forEach((d,i)=>{if(i<open.length)d.open=open[i]})
  for(const f of board.querySelectorAll('form')){
   const values=drafts.get(f.dataset.op+f.dataset.id)
   if(values)for(const [name,value] of values)f.elements.namedItem(name).value=value
  }
 }
 const field=board.querySelector?.('select[name="pickup"], form[data-op="road"] select[name="id"]')
 if(field)highlightPoint(field.value)
 lastState=snapshot
}
board.onsubmit=e=>{
 e.preventDefault()
 const f=e.target
 const data=Object.fromEntries(new FormData(f))
 if(f.dataset.id)data.id=f.dataset.id
 perform(async turn=>{
  await rpc(f.dataset.op,data)
  if(turn!==generation)return
  changed()
  f.reset()
  notice.textContent='Saved to the shared workspace.'
  await load(turn)
 })
}
byId('refresh').onclick=()=>perform(async turn=>{await load(turn);if(turn===generation)notice.textContent=''})
initSounds()
installUI()
installStreetControls()
function showGoogleError(message){
 notice.textContent=message
 notice.scrollIntoView({block:'center'})
}
async function setupGoogle(){
 if(typeof location==='undefined'||location.protocol!=='https:')return
 const button=byId('googleLogin')
 if(location.hash==='#app-login'||/; wv\)/.test(navigator.userAgent)){
  byId('googleBrowser').hidden=false
  return
 }
 const storageKey='gc.google.pkce'
 const query=new URLSearchParams(location.search)
 const fragment=new URLSearchParams(location.hash.slice(1))
 const code=query.get('code')
 const field=name=>query.get(name)||fragment.get(name)||''
 const failed=field('error')||field('error_code')||field('error_description')
 if(code||failed)history.replaceState(null,'','/#login')
 if(query.get('reset')==='1'){button.hidden=false;return recoverCallback(code,failed)}
 button.hidden=false
 button.onclick=async()=>{
  if(busy||token)return
  button.disabled=true
  notice.textContent='Connecting to Google…'
  try{
   const res=await fetch(project+'/auth/v1/settings',{headers:{apikey:publicKey},signal:AbortSignal.timeout(10000)})
   if(!res.ok)throw Error()
   if(!(await res.json()).external?.google){
    showGoogleError('Google sign-in is not enabled yet. Use email and password.')
    return
   }
   if(busy||token)return
   const {verifier,challenge}=await pkcePair()
   sessionStorage.setItem(storageKey,verifier)
   const params=new URLSearchParams({provider:'google',redirect_to:location.origin+'/',code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'})
   location.assign(project+'/auth/v1/authorize?'+params)
  }catch{
   showGoogleError('Cannot start Google sign-in. Check your connection and browser storage.')
  }finally{button.disabled=false}
 }
 if(!code&&!failed)return
 let verifier
 try{
  verifier=sessionStorage.getItem(storageKey)
  sessionStorage.removeItem(storageKey)
 }catch{}
 if(failed){
  const reason=field('error_code')||field('error')
  const detail=field('error_description')
  const messages=new Map([
   ['signup_disabled','New accounts are disabled in Supabase. Contact the administrator.'],
   ['provider_disabled','Enable Google in Supabase Authentication.'],
   ['flow_state_expired','The sign-in request expired. Start again in this tab.'],
   ['flow_state_not_found','Supabase could not find this sign-in request. Start again.'],
   ['bad_oauth_state','Supabase could not verify this sign-in request. Start again.'],
   ['user_banned','This account is disabled. Contact the administrator.'],
   ['access_denied','Google sign-in was denied. Check account access and consent.']
  ])
  const hint=/redirect_uri_mismatch/i.test(reason+' '+detail)
   ?'Google redirect mismatch. Add '+project+'/auth/v1/callback to the Google web client’s authorized redirect URIs.'
   :/invalid_client|unable to exchange external code|oauth2: cannot fetch token/i.test(detail)
   ?'Google token exchange failed. Check the web client ID and secret in Supabase.'
   :/database error/i.test(detail)?'Account setup failed. Check Supabase Auth logs for a database error.'
   :messages.get(reason)||'Check Supabase Auth logs for this sign-in attempt.'
  showGoogleError(hint+(/^[a-z_]{3,48}$/.test(reason)?' ('+reason+')':''))
  return
 }
 if(!verifier){
  showGoogleError('The browser session is missing or expired. Start at '+location.origin+'/ and finish in the same tab with site storage enabled.')
  return
 }
 await perform(async turn=>{
  const auth=await post('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:verifier})
  if(turn===generation)await enterWorkspace(auth,'',turn)
 })
 if(notice.textContent)notice.scrollIntoView({block:'center'})
}
const loginDialog=byId('loginDialog')
function closeDesktopLogin(){
 if(!loginDialog.open)return
 loginDialog.close()
 byId('intro').after(byId('login'))
 byId('flash').after(notice)
}
if(typeof loginDialog.showModal==='function' && location.hash!=='#app-login'){
 const desktop=matchMedia('(min-width:930px)')
 const opener=byId('openLogin')
 opener.innerHTML=icon('person')+'<span>Login</span>'
 function openDesktopLogin(){
  if(!desktop.matches||loginDialog.open||byId('login').hidden)return
  loginDialog.append(byId('login'),notice)
  loginDialog.showModal()
 }
 opener.onclick=openDesktopLogin
 byId('closeLogin').onclick=closeDesktopLogin
 loginDialog.oncancel=closeDesktopLogin
 desktop.onchange=()=>{if(!desktop.matches)closeDesktopLogin();else if(location.hash==='#login')openDesktopLogin()}
 if(location.hash==='#login'||/[?&](reset|code|error|error_code|error_description)=/.test(location.search)||location.hash.includes('error='))openDesktopLogin()
}
setInterval(()=>{if(token&&!document.hidden)perform(turn=>load(turn),true)},5000)
