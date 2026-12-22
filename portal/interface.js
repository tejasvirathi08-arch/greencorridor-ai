// The APK enters through #app-login. Navigation uses buttons so that hash stays intact.
const paths={
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 route:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15M15 6v15',
 chart:'M4 20V10m8 10V4m8 16v-7',
 history:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l4 2',
 person:'M8 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0M4 21v-2a8 6 0 0 1 16 0v2',
 team:'M4 8a4 4 0 1 0 8 0 4 4 0 0 0-8 0M1 20a7 5 0 0 1 14 0M16 5a3 3 0 0 1 0 6M18 15q5 1 5 5',
 bed:'M3 4v16m18 0V10H10v6M3 16h18M5 11h2',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4ZM10 21h4M12 2v1',
 moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
 sun:'M7 12a5 5 0 1 0 10 0 5 5 0 0 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13ZM9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
 check:'M4 12l5 5L20 6',
 unit:'M2 17V5h12v12H9m5-9h4l4 5v4h-2M5 17H2m3 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0m11 0a2 2 0 1 0 4 0 2 2 0 0 0-4 0M6 10h4M8 8v4',
 clock:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M12 6v6l4 3'
}
const icon=name=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const brand='<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="15" fill="#096950"/><path d="M7 31h10l5-17 6 20 4-12h9" stroke="#aff5bd" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path stroke="white" stroke-width="3" d="M32 12h10m-5-5v10"/></svg>'
const screens={
 citizen:['My journey','Journey','home','Roads','route'],
 driver:['Driver console','Route','route','Roads','pin'],
 hospital:['Hospital dispatch','Queue','unit','Capacity','bed'],
 traffic:['Jaipur Central Command','Junctions','route','Trips','unit'],
 command:['Command centre','Overview','chart','Network','route'],
 admin:['Control centre','Overview','chart','Members','team']
}
let activeRole='',tab='home',manualTheme='',unread=false
function preference(name,value){
 try{if(value!==undefined)localStorage.setItem(name,value);return localStorage.getItem(name)}catch{return ''}
}
function setTheme(){
 const dark=(manualTheme||'light')==='dark'
 if(document.body)document.body.dataset.theme=dark?'dark':'light'
 if(typeof streetFrame!=='undefined'&&streetFrame)restartStreetMap()
 byId('theme').innerHTML=icon(dark?'sun':'moon')
 byId('theme').title=dark?'Use light theme':'Use dark theme'
}
function activate(next,top=true){
 tab=next
 if(next!=='home')liveOSM.close()
 if(!document.body)return
 document.body.dataset.tab=tab
 if(tab==='alerts'){unread=false;byId('bell').classList.remove('unread')}
 byId('bell').setAttribute('aria-pressed',String(tab==='alerts'))
 for(const b of byId('nav').querySelectorAll('button'))b.setAttribute('aria-current',String(b.dataset.page===tab))
 if(top)window.scrollTo(0,0)
}
function shell(role){
 if(!document.body)return
 if(activeRole===role&&byId('nav').innerHTML)return
 activeRole=role
 manualTheme=preference('gcTheme-'+role)||''
 const ui=screens[role]
 document.body.dataset.role=role
 byId('roleTitle').textContent=ui?.[0]||'Group access'
 const items=ui?[['home',ui[1],ui[2]],['secondary',ui[3],ui[4]],['history','History','history'],['account','Account','person']]:[['home','Home','home'],['account','Account','person']]
 byId('nav').innerHTML=items.map(([page,title,image])=>'<button data-page="'+page+'">'+icon(image)+'<span>'+title+'</span></button>').join('')
 setTheme()
 activate('home')
}
function installUI(){
 if(!document.body)return
 const body=document.body
 body.dataset.client=location.hash==='#app-login'?'apk':'site'
 document.querySelectorAll('.emblem').forEach(el=>el.innerHTML=brand)
 byId('bell').innerHTML=icon('bell')
 byId('bell').onclick=()=>activate(tab==='alerts'?'home':'alerts')
 byId('nav').onclick=e=>{const b=e.target.closest('[data-page]');if(b)activate(b.dataset.page)}
 byId('theme').onclick=()=>{
  manualTheme=body.dataset.theme==='dark'?'light':'dark'
  preference('gcTheme-'+activeRole,manualTheme)
  setTheme()
 }
 byId('reveal').innerHTML=icon('eye')
 byId('reveal').onclick=e=>{
  e.preventDefault()
  const input=byId('password')
  input.type=input.type==='text'?'password':'text'
  byId('reveal').setAttribute('aria-pressed',String(input.type==='text'))
  byId('reveal').setAttribute('aria-label',input.type==='text'?'Hide password':'Show password')
 }
 board.addEventListener('click',e=>{
  const point=e.target.closest('[data-place]')
  if(!point)return
  const field=board.querySelector('select[name="pickup"],form[data-op="road"] select[name="id"]')
  if(field){field.value=point.dataset.place;field.dispatchEvent(new Event('change',{bubbles:true}))}
 })
 board.addEventListener('change',e=>{
  if(e.target.matches('select[name="pickup"],form[data-op="road"] select[name="id"]'))highlightPoint(e.target.value)
 })
 installLanguage()
}
function highlightPoint(id){
 if(!document.body)return
 for(const b of board.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(b.dataset.place===String(id)))
}
function roleStats(s,active,done){
 const fleet=s.members?.filter(m=>m.role==='driver'&&!m.busy).length
 const stats={
  admin:[[active.length,'Active trips','unit'],[(s.members||[]).filter(m=>m.role==='pending').length,'Pending approval','team'],[done.length,'Received in view','check']],
  hospital:[[active.filter(c=>c.stage==='waiting').length,'Waiting','clock'],[fleet,'Free drivers','unit'],[active.filter(c=>c.stage==='handover').length,'Handover','bed']],
  command:[[active.length,'Active trips','unit'],[active.filter(c=>c.stage==='corridor').length,'In corridor','route'],[fleet,'Free drivers','team']],
  traffic:[[active.length,'Active trips','unit'],[s.roads.filter(r=>['Accident','Failure','Roadblock'].includes(r.mode)).length,'Closed entries','pin'],[s.roads.filter(r=>r.mode==='Hold').length,'On hold','clock']]
 }[s.role]
 return stats?'<div class="metrics">'+stats.map(([value,title,image])=>'<div>'+icon(image)+'<strong>'+value+'</strong><span>'+title+'</span></div>').join('')+'</div>':''
}
function overviewMap(roads,selectable){
 const links=[[0,9],[1,9],[2,9],[9,10],[10,11],[11,8],[10,5],[11,7],[9,3],[10,6]]
 for(let i=0;i<8;i++)links.push([i,i+1])
 const coords=nodes.map(projectPoint)
 const strokes=links.map(([a,b])=>'<path d="M'+coords[a]+'L'+coords[b]+'"/>').join('')
 const points=junctions.map((name,i)=>{
  const [x,y]=coords[i],mode=roads[i]?.mode||'Auto'
  return '<button type="button" class="stop '+(mode==='Auto'?'':'changed')+'" style="left:'+x/5+'%;top:'+y/4.9+'%" '+(selectable?'data-place="'+i+'"':'disabled')+'><span>'+name+(mode==='Auto'?'':' · '+esc(mode))+'</span></button>'
 }).join('')
 return '<div class="miniMap"><svg viewBox="0 0 500 490" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fffdf8" stroke-width="19" stroke-linecap="round">'+strokes+'</g><g fill="none" stroke="#8a9980" stroke-width="4" stroke-dasharray="8 5">'+strokes+'</g></svg>'+points+'<small>JAIPUR &middot; 8 JUNCTIONS</small></div>'
}
function trend(trips){
 const max=Math.max(1,...categories.map((_,i)=>trips.filter(c=>c.category===i).length))
 return '<section class="trend"><h2>Exercise mix</h2>'+categories.map((title,i)=>{
  const n=trips.filter(c=>c.category===i).length
  return '<div><span>'+title+'</span><meter min="0" max="'+max+'" value="'+n+'"></meter><b>'+n+'</b></div>'
 }).join('')+'</section>'
}
function journey(c){
 const steps=['waiting','assigned','accepted','corridor','arrived','handover','received']
 const at=steps.indexOf(c.stage)
 if(at<0)return ''
 return '<div class="steps" aria-label="Trip progress">'+steps.map((name,i)=>'<i class="'+(i<=at?'reached':'')+'"></i>').join('')+'</div>'
}
