const el=id=>document.getElementById(id)
const controls=el('controls'), attempts=[]
let current, sequence=0
function invalidate(){
 sequence++
 current=null
 el("upload").disabled=true
 el('report').textContent='Run comparison to update the report.'
 for(const id of ['print','save'])el(id).disabled=true
 el('feedback').querySelector?.('button')?.setAttribute('disabled','')
}
controls.oninput=invalidate
controls.onreset=()=>setTimeout(run,0)
controls.onsubmit=e=>{e.preventDefault();run()}
async function run(){
 invalidate()
 const token=sequence
 try{
  const res=await fetch('/exercise?'+new URLSearchParams(new FormData(controls)))
  if(!res.ok)throw Error()
  const r=await res.json()
  if(token!==sequence)return
  if(r.blocked){el('report').textContent='No route. Remove a restriction and retry.';return}
  const max=Math.max(r.normal,r.priority)
  const result=r.delta===0?'No time difference':Math.abs(r.delta)+' s '+(r.delta>0?'faster':'slower')+' for A'
  const text=[
   'Route: '+r.path.join(' → ')+' → SMS Hospital ('+r.km+' km).',
   'Closed: '+controls.elements.closure.selectedOptions[0].text+'. Main road density '+r.density+'. The planner excludes closed entries and minimizes travel plus traffic cost before signal waits.',
   'Both runs use '+r.drive+' s travel (67 s/km) + '+r.congestion+' s congestion (1.5 s per density point at each main road signal).',
   'Standard adds '+r.signals.length+' intermediate lights × '+r.wait+' s. Ideal priority removes those waits and adds A’s conflict hold. These are assumptions, not measured savings.',
   'At '+r.signals[0]+', A arrives at 0 s and B at '+r.gap+' s. Each needs 20 s of exclusive access.',
   (r.conflict?'Overlap · '+r.order+' goes first.':'No overlap · arrival order applies.')+' A waits '+r.holdA+' s. B waits '+r.holdB+' s. Only A’s journey is compared.'
  ]
  el('upload').disabled=busy
  current={generated:new Date().toISOString(),model:'GreenCorridor classroom simulation',result,details:text,...r}
  el('report').innerHTML='<small>MODEL REPORT / AMBULANCE A</small><h2>Standard · '+r.normal+' s</h2><div class="bar" style="width:'+100*r.normal/max+'%"></div><h2>Priority · '+r.priority+' s</h2><div class="bar second" style="width:'+100*r.priority/max+'%"></div><div id="outcome"><strong>'+result+'</strong></div>'
  text.forEach((line,i)=>{
   if(i===0||i===4){const h=document.createElement('h3');h.textContent=i?'Two ambulances, one junction':'Why this route?';el('report').append(h)}
   const p=document.createElement('p');p.textContent=line;el('report').append(p)
  })
  for(const id of ['print','save'])el(id).disabled=false
  el('feedback').querySelector?.('button')?.removeAttribute('disabled')
 }catch{if(token===sequence)el('report').textContent='Comparison unavailable. Check the local server and retry.'}
}
el('print').onclick=()=>window.print()
el('save').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify({...current,attempts},null,2)],{type:'application/json'}))
 link.download='GreenCorridor-exercise.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function summarize(){
 const n=attempts.length
 el('undo').disabled=!n
 el('summary').textContent=n?attempts.filter(a=>a.outcome==='Independent').length+' of '+n+' independent · mean ease '+(attempts.reduce((s,a)=>s+Number(a.ease),0)/n).toFixed(1)+'/5 · download report before leaving.':'No attempts recorded.'
}
el('feedback').onsubmit=e=>{
 e.preventDefault()
 if(!current){el('report').scrollIntoView();return}
 attempts.push({...Object.fromEntries(new FormData(e.target)),scenario:current})
 e.target.reset()
 summarize()
}
el('undo').onclick=()=>{attempts.pop();summarize()}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
el('led').onclick=async()=>{
 const status=el('status')
 if(!navigator.serial){status.textContent='Use a desktop browser with Web Serial on localhost.';return}
 el('led').disabled=true
 let port,writer
 try{
  port=await navigator.serial.requestPort()
  await port.open({baudRate:115200})
  writer=port.writable.getWriter()
  await delay(2000)
  for(const cmd of ['R','G','R']){
   await writer.write(new TextEncoder().encode(cmd))
   status.textContent='Sent '+(cmd==='G'?'green':'red')+'. Check the LED.'
   await delay(cmd==='G'?2000:800)
  }
 }catch{status.textContent='Test interrupted. Check port access and verify the board returns to red.'}
 finally{
  if(writer){writer.releaseLock();await port.close().catch(()=>{})}
  el('led').disabled=false
 }
}
let busy=false
async function cloud(action){
 if(busy||(!current&&action==='save'))return
 busy=true
 const status=el('cloudStatus')
 el('recent').disabled=el('upload').disabled=true
 status.textContent='Contacting Supabase?'
 try{
  const body=action==='save'?{action,closure:current.closure,density:current.density,wait:current.wait,gap:current.gap,first:current.order}:{action}
  const response=await fetch('/cloud/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const rows=await response.json()
  if(!response.ok){status.textContent=rows.error;return}
  if(action==='save'){
   status.textContent='Saved at '+new Date(rows[0].created_at).toLocaleString()+'. Load latest to view.'
   return
  }
  el('history').replaceChildren()
  status.textContent=rows.length?'Latest simulations ? select to rerun locally':'Connected ? no saved reports yet.'
  for(const {report:r,created_at,model_version} of rows){
   if(model_version!==1||!r)continue
   const button=document.createElement('button')
   button.textContent=new Date(created_at).toLocaleString()+' ? '+r.normal+' s ? '+r.priority+' s ? rerun'
   button.onclick=()=>{
    for(const k of ['closure','density','wait','gap'])controls.elements[k].value=r[k]
    controls.elements.first.value=r.order
    invalidate()
    if(controls.reportValidity())run()
    el('report').scrollIntoView()
   }
   el('history').append(button)
  }
 }catch{status.textContent='Could not confirm the request. Load latest before retrying.'}
 finally{
  busy=false
  el('recent').disabled=false
  el('upload').disabled=!current
 }
}
el('upload').onclick=()=>cloud('save')
el('recent').onclick=()=>cloud('list')
summarize()
run()
