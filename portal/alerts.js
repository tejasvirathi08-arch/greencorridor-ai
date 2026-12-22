// Broadcast only a refresh hint. All displayed data comes from the authenticated RPC.
let realtime=null,joined=false,heartbeat,retry,hintTimer,refNo=0,lastHint=0
const topic='realtime:gc-refresh-v1'
function indicate(connected){
 joined=connected
 byId('connection').textContent=connected?'Live updates':'Checking every 5 seconds'
}
function push(event,payload,channel=topic){
 if(realtime?.readyState===1)realtime.send(JSON.stringify({topic:channel,event,payload,ref:String(++refNo)}))
}
function changed(){
 if(joined)push('broadcast',{type:'broadcast',event:'refresh',payload:{}})
}
function stopLive(){
 if(typeof clearTimeout==='function'){clearTimeout(retry);clearTimeout(hintTimer);clearInterval(heartbeat)}
 const socket=realtime
 realtime=null
 socket?.close()
 indicate(false)
}
function connectLive(){
 stopLive()
 if(!token||typeof WebSocket==='undefined')return
 let socket
 try{socket=new WebSocket(project.replace('https:','wss:')+'/realtime/v1/websocket?apikey='+encodeURIComponent(publicKey)+'&vsn=1.0.0')}catch{return}
 realtime=socket
 let joinRef
 socket.onopen=()=>{
  if(socket!==realtime)return
  push('phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false,key:''},postgres_changes:[],private:false},access_token:token})
  joinRef=String(refNo)
  heartbeat=setInterval(()=>push('heartbeat',{},'phoenix'),25000)
 }
 socket.onmessage=e=>{
  if(socket!==realtime)return
  let msg
  try{msg=JSON.parse(e.data)}catch{return}
  if(msg?.topic!==topic)return
  if(msg.event==='phx_reply'&&msg.ref===joinRef)indicate(msg.payload?.status==='ok')
  if(msg.event==='phx_error'||msg.event==='phx_close'){socket.close();return}
  if(msg.event!=='broadcast'||msg.payload?.event!=='refresh'||document.hidden||hintTimer)return
  hintTimer=setTimeout(()=>{
   hintTimer=null
   lastHint=Date.now()
   if(token&&socket===realtime)perform(turn=>load(turn),true)
  },Math.max(100,1000-(Date.now()-lastHint)))
 }
 socket.onclose=()=>{
  if(socket!==realtime)return
  clearInterval(heartbeat)
  indicate(false)
  if(token)retry=setTimeout(connectLive,10000)
 }
}
let previous=null,alerts=[],audioCtx,sound=false,fade
function differences(before,after){
 if(before.role!==after.role)return ['Access changed to '+after.role]
 const lines=[]
 const old=new Map((before.cases||[]).map(c=>[c.id,c]))
 for(const c of after.cases||[]){
  const was=old.get(c.id),label='#'+c.id.slice(0,8)+' · '+junctions[c.pickup]+' · '
  if(was?.stage!==c.stage)lines.push(label+c.stage)
  if(was&&!was.prepared&&c.prepared)lines.push(label+'hospital prepared')
  if(was&&!was.rating&&c.rating)lines.push(label+'rated '+c.rating+'/5')
 }
 for(const [field,names] of [['roads',junctions],['facilities',destinations]]){
  const prior=new Map((before[field]||[]).map(x=>[x.id,x.updated]))
  for(const row of after[field]||[]){
   if(!prior.has(row.id)||prior.get(row.id)!==row.updated)lines.push(names[row.id]+' · '+(row.mode||row.beds+' beds'))
   prior.delete(row.id)
  }
  if(field==='roads')for(const id of prior.keys())lines.push(names[id]+' · condition expired')
 }
 if(after.role==='admin'&&after.members.some(m=>!before.members.some(x=>x.id===m.id)))lines.push('A member joined. Review group access.')
 return lines
}
function showAlerts(s){
 const lines=s&&previous?differences(previous,s):[]
 if(!s||previous?.role!==s.role){
  alerts=[]
  byId('flash').textContent=''
 }
 previous=s
 if(lines.length){
  if(document.body&&tab!=='alerts'){unread=true;byId('bell').classList.add('unread')}
  const stamp=new Date().toLocaleTimeString()
  alerts=[...lines.map(line=>stamp+' · '+line),...alerts].slice(0,20)
  byId('flash').textContent=lines[0]+(lines.length>1?' · +'+(lines.length-1)+' more':'')
  if(typeof clearTimeout==='function'){
   clearTimeout(fade)
   fade=setTimeout(()=>byId('flash').textContent='',7000)
  }
  if(sound&&audioCtx?.state==='running'){
   const tone=audioCtx.createOscillator(),volume=audioCtx.createGain()
   tone.frequency.value=640
   volume.gain.value=.035
   tone.connect(volume).connect(audioCtx.destination)
   tone.start();tone.stop(audioCtx.currentTime+.14)
  }
 }
 byId('updates').hidden=!s
 byId('alertCount').textContent='Activity · '+alerts.length
 byId('inbox').innerHTML=alerts.map(a=>'<p>'+esc(a)+'</p>').join('')||'Updates will appear here.'
}
function initSounds(){
 byId('sounds').onclick=async()=>{
  try{
   if(!sound){audioCtx??=new AudioContext();await audioCtx.resume()}
   sound=!sound
   byId('sounds').textContent=sound?'Sound on':'Sound off'
  }catch{byId('sounds').textContent='Sound unavailable'}
 }
}
