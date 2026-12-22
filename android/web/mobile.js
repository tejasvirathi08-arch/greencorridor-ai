'use strict'
const roles=[
 ['Citizen','Request a pickup'],['Hospital','Dispatch and receive'],['Driver','Accept and travel'],
 ['Traffic control','Change road conditions'],['Command centre','Follow the route'],['Administrator','Review performance']
]
const statuses=['Waiting for dispatch','Assigned','En route','Arrived','Handover submitted','Completed']
const names=[...junctions,'SMS gate','East bypass S','East bypass','East bypass N']
const initial=()=>({version:1,jobs:[],log:[],night:false,roads:junctions.map((_,id)=>({id,mode:'Auto',density:0}))})
const app=document.getElementById('app')
let data=initial(),page=-1,timer,reset=false
try{const saved=JSON.parse(localStorage.getItem('gc.mobile'));if(saved?.version===1)data=saved}catch{}
const active=()=>data.jobs.find(j=>j.stage<5)
const latest=()=>active()||data.jobs[0]
const btn=(text,action,style='')=>'<button class="'+style+'" data-action="'+action+'">'+text+'</button>'
const options=(list,value)=>list.map((n,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+n+'</option>').join('')
const select=(name,label,list,value=0)=>'<label>'+label+'<select name="'+name+'">'+options(list,value)+'</select></label>'
const stats=(a,b,c,d)=>'<div class="stats"><div><b>'+a+'</b>'+b+'</div><div><b>'+c+'</b>'+d+'</div></div>'
function notice(text){
 const box=document.getElementById('toast')
 box.textContent=text;clearTimeout(timer);timer=setTimeout(()=>box.textContent='',2500)
}
function save(message){
 if(message)data.log.unshift({text:message,at:Date.now()})
 data.log=data.log.slice(0,120)
 try{localStorage.setItem('gc.mobile',JSON.stringify(data))}catch{notice('Storage unavailable. Keep the app open.')}
}
function model(j){
 const progress=j.stage>=3?1:j.stage===2?Math.min(1,(Date.now()-j.start)/55000):0
 return {...guidance({progress,pickup:junctions[j.from]},data.roads,j.dest,67),progress}
}
function mapView(j){
 const m=model(j)
 const xy=([lat,lon])=>[75+(lon-75.795)*6300,248-(lat-26.85)*3590]
 const line=(points,color,width)=>'<polyline points="'+points.map(p=>xy(p).join(',')).join(' ')+'" stroke="'+color+'" stroke-width="'+width+'" fill="none" stroke-linejoin="round" stroke-linecap="round"/>'
 const dot=(p,r,c)=>'<circle cx="'+xy(p)[0]+'" cy="'+xy(p)[1]+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="2"/>'
 const label=(p,s,offset=10)=>'<text x="'+(xy(p)[0]+offset)+'" y="'+(xy(p)[1]+4)+'">'+s+'</text>'
 const signal=j.stage===2&&m.near>=0&&data.roads[m.near].mode==='Auto'&&!m.blocked
 const sketch='<svg class="map" viewBox="0 0 340 275" role="img" aria-label="Simulated Jaipur road network">'+
 line(nodes.slice(0,9),'#a5bcad',9)+line([0,9,10,11,8].map(i=>nodes[i]),'#adc3b5',7)+
 (m.blocked?'':line(m.points,'#168259',5))+
 data.roads.map((r,i)=>dot(nodes[i],5,r.mode!=='Auto'?'#be4e25':signal&&i===m.near?'#25cf64':'#678378')).join('')+
 label(nodes[0],'Durgapura',-71)+label(nodes[3],'Gandhi Nagar',-93)+label(nodes[5],'Rambagh',-72)+label(nodes[10],'Bypass')+
 dot(ends[j.dest],9,'#fff')+label(ends[j.dest],'✚',-5)+
 (m.position&&j.stage>=2&&j.stage<3?dot(m.position,9,'#144bb8'):'')+'</svg>'
 const note=m.blocked?'No connected route. Clear the blockage in Traffic control.':j.stage>=3||m.progress>=1?'At destination':j.stage<2?'Awaiting driver acceptance':(signal?'Green · '+names[m.near]:'Normal signals')+' · '+m.km.toFixed(1)+' km remaining'
 return sketch+'<p>'+note+'</p><progress max="1" value="'+m.progress+'"></progress>'
}
function card(j){
 return '<article><small>GC-'+j.id+' / PRIORITY '+j.level+'</small><h2>'+statuses[j.stage]+'</h2><p>'+junctions[j.from]+' → '+destinations[j.dest]+'</p><div id="map">'+mapView(j)+'</div>'+
 (j.stage>0?'<b>RJ-14-PA-4821</b> · '+categories[j.category]:'')+'</article>'
}
function home(){
 const j=active()
 const title=j?'<article><small>GC-'+j.id+'</small><h2>'+statuses[j.stage]+'</h2>'+next(j)+'</article>':'<p>Start as a citizen, then switch roles on this phone to complete the journey.</p>'
 return '<article class="connect"><small>ONLINE · SUPABASE</small><h2>Join your team</h2><p>Sign in to the Jaipur training group over the internet. Use Android Back to return to offline exercises.</p>'+btn('Open online workspace','online')+'</article><article class="connect"><small>SHARED EXERCISE · USB</small><h2>Join the computer</h2><p>Connect with the USB launcher first. Use Android Back to return. Offline trips stay on this phone.</p><div class="actions">'+btn('Rehearsal','connect3010')+btn('Saved training','connect3001','soft')+'</div></article><h1>Offline roles</h1>'+title+'<div class="tiles">'+roles.map(([name,help],i)=>btn('<small>0'+(i+1)+'  ↗</small>'+name+'<span>'+help+'</span>','role'+i,'tile')).join('')+'</div>'
}
function next(j){
 const index=[1,2,2,2,1,0][j.stage]
 return btn('Open '+roles[index][0],'role'+index,'wide')
}
function render(){
 document.body.className=data.night?'dark':''
 if(page<0){app.innerHTML=home();return}
 let html='<div class="line"><h1>'+roles[page][0]+'</h1>'+btn('All roles','home','soft')+'</div>'
 const j=latest(),cur=active()
 if(page===0&&!cur){
  if(j&&j.stage===5)html+='<article>GC-'+j.id+' · Handover complete'+(j.rating?' · '+j.rating+'/5':'<p>Rate this exercise</p><div class="actions">'+[1,2,3,4,5].map(n=>btn(n,'rate'+n)).join('')+'</div>')+'</article>'
  html+='<form id="request">'+select('pickup','Pickup junction',junctions)+select('category','Practice scenario',categories)+select('priority','Priority · 5 highest',[1,2,3,4,5],3)+'<button>Send practice request</button></form>'
 }else if(j&&page!==5)html+=card(j)
 else if(!j&&page!==5)html+='<p>No active request. Create one to begin.</p>'+btn('Open Citizen','role0')
 if(page===1&&cur?.stage===0)html+='<form id="assign">'+select('dest','Receiving hospital',destinations)+'<p>Available · RJ-14-PA-4821</p><button>Assign ambulance</button></form>'
 else if(page===1&&cur?.stage===4)html+=btn('Confirm receipt','advance','wide')
 else if(page===2&&cur&&[1,2,3].includes(cur.stage)){
  html+=btn(['','Accept journey','Mark arrival','Submit handover'][cur.stage],'advance','wide')
  if(cur.stage===2)html+=btn('Simulate road conditions','role3','wide soft')
 }else if(cur&&page!==5)html+=next(cur)
 if(page===3){
  html+='<form id="road">'+select('junction','Junction',junctions,3)+select('mode','Condition',['Auto','Roadblock','Accident','Hold'])+select('density','Congestion',['0%','25%','50%','75%','100%'])+'<button>Update model</button></form>'+btn('Restore all roads','restore','soft')
 }
 if(page===3||page===4)html+='<article><h2>Junctions</h2>'+data.roads.map((r,i)=>'<div class="line event"><b>'+junctions[i]+'</b><span>'+r.mode+' · '+r.density+'%</span></div>').join('')+'</article>'
 if(page===5||page===4){
  html+=stats(data.jobs.length,'Requests',data.jobs.filter(t=>t.stage===5).length,'Completed')+'<article><h2>Activity</h2>'+data.log.map(l=>'<div class="event">'+new Date(l.at).toLocaleTimeString()+' · '+l.text+'</div>').join('')+'</article>'
  if(page===5)html+=btn(reset?'Confirm clear exercise data':'Reset exercise','reset','soft')
 }
 app.innerHTML=html
}
function submit(id,b){
 if(id==='request'&&!active()){
  const j={id:data.jobs.length+1,from:+b.pickup,dest:0,category:+b.category,level:+b.priority+1,stage:0}
  data.jobs.unshift(j);save('GC-'+j.id+' requested')
 }else if(id==='assign'&&active()?.stage===0){
  const j=active();j.dest=+b.dest;j.stage=1;save('GC-'+j.id+' assigned')
 }else if(id==='road'){
  const r=data.roads[+b.junction];r.mode=['Auto','Roadblock','Accident','Hold'][+b.mode];r.density=+b.density*25
  save(junctions[r.id]+' · '+r.mode+' · '+r.density+'%')
 }
 render();window.scrollTo(0,0)
}
function act(a){
 if(a==='online'){location.assign('https://greencorridor-ai.netlify.app/');return}
 if(a==='connect3010'||a==='connect3001'){
  location.assign('http://127.0.0.1:'+a.slice(7)+'/hub/#android')
  return
 }
 const j=latest()
 if(a!=='reset')reset=false
 if(a==='home')page=-1
 if(a.startsWith('role'))page=+a.slice(4)
 if(a==='theme'){data.night=!data.night;save()}
 if(a==='restore'){data.roads=initial().roads;save('Normal road conditions restored')}
 if(a==='reset'){
  if(reset){data=initial();save();page=-1;reset=false}
  else reset=true
 }
 if(a.startsWith('rate')&&j?.stage===5&&!j.rating){j.rating=+a.slice(4);save('GC-'+j.id+' rated '+j.rating+'/5')}
 if(a==='advance'&&j&&((page===2&&j.stage>=1&&j.stage<=3)||(page===1&&j.stage===4))){
  if(j.stage===2&&model(j).blocked)return notice('Restore the route before marking arrival.')
  j.stage++;if(j.stage===2)j.start=Date.now()
  save('GC-'+j.id+' · '+statuses[j.stage])
 }
 render();window.scrollTo(0,0)
}
document.addEventListener('submit',e=>{e.preventDefault();submit(e.target.id,Object.fromEntries(new FormData(e.target)))})
document.addEventListener('click',e=>{const a=e.target.closest('[data-action]')?.dataset.action;if(a)act(a)})
setInterval(()=>{const box=document.getElementById('map');if(box&&active()?.stage===2)box.innerHTML=mapView(active())},1000)
render()
