// Classroom assumptions only. No dispatch or signal commands leave this model.
const gates=[8,1,5], labNames=['North','South','Central']
const sampleCalls=[{pickup:0,priority:5},{pickup:0,priority:4},{pickup:4,priority:3}]
const sampleRoads=junctions.map((_,id)=>({id,density:[20,60,40,70,25,10,30,15][id]}))
const blocked=r=>['Roadblock','Accident','Failure'].includes(r?.mode)
function driveSeconds(a,b,roads){
 const r=roads[b]
 return distance(nodes[a],nodes[b])*67+(r?.density||0)*1.5+(r?.mode==='Hold'?180:0)
}
function simulateFleet(calls,roads,beds,waits,weight,delay=0){
 const slots=new Map(),remaining=beds.slice()
 return [...calls].sort((a,b)=>b.priority-a.priority||String(a.created||'').localeCompare(String(b.created||''))).map(c=>{
  const options=[]
  for(const [i,gate] of gates.entries()){
   if(!(remaining[i]>0)||blocked(roads[c.pickup])||c.destination!=null&&c.destination!==i)continue
   for(const penalty of new Set([0,weight])){
    const path=plan(c.pickup,gate,roads,penalty)
    if(!path.length)continue
    let time=delay,hold=0,impact=0
    const reservations=[]
    for(let k=0;k<path.length;k++){
     const v=path[k]
     if(k)time+=driveSeconds(path[k-1],v,roads)
     if(v>=8)continue
     impact+=roads[v]?.density||0
     // Keep a 30-second exclusive interval at each simulated junction.
     for(const start of slots.get(v)||[]){
      if(time<start+30&&time+30>start){hold+=start+30-time;time=start+30}
     }
     reservations.push([v,time])
    }
    time+=distance(nodes[gate],ends[i])*67
    const total=time+waits[i]*60
    options.push({i,path,time,hold,impact,total,reservations,cost:total+weight*impact})
   }
  }
  const best=options.sort((a,b)=>a.cost-b.cost)[0]
  if(!best)return {priority:c.priority,pickup:c.pickup}
  remaining[best.i]--
  for(const [v,t] of best.reservations)slots.set(v,[...(slots.get(v)||[]),t].sort((a,b)=>a-b))
  return {...best,priority:c.priority,pickup:c.pickup}
 })
}
// Aggregate counts only. Each row represents a local calendar date, hour and zone.
let labHistory=[],labError=''
function parseDemand(csv){
 const rows=csv.trim().split(/\r?\n/)
 if(rows.shift()?.trim()!=='date,hour,zone,count'||!rows.length||rows.length>50000)throw Error('Expected a header and 1 to 50,000 rows.')
 const seen=new Set()
 return rows.map((row,i)=>{
  const fields=row.split(',').map(x=>x.trim())
  const [date,h,z,n]=fields,key=[date,+h,+z].join(',')
  const day=new Date(date+'T00:00:00Z')
  if(fields.length!==4||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+day)||day.toISOString().slice(0,10)!==date||
     ![h,z,n].every(x=>/^\d+$/.test(x))||+h>23||+z>=junctions.length||+n>100000||seen.has(key))
   throw Error('Invalid or duplicate entry on line '+(i+2)+'.')
  seen.add(key)
  return {date,hour:+h,pickup:+z,count:+n}
 })
}
function demandProfile(rows,hour){
 const dates=new Set(),counts=junctions.map(()=>0)
 for(const r of rows)if(r.hour===hour){
  dates.add(r.date)
  counts[r.pickup]+=r.count
 }
 return {days:dates.size,counts:counts.map(n=>n/(dates.size||1))}
}
function locatePost(history,roads,profile){
 // One prior observation per zone avoids assuming zero demand in unseen zones.
 const demand=junctions.map((_,i)=>1+(profile?profile.counts[i]:history.filter(c=>c.pickup===i).length))
 const posts=[]
 for(let i=0;i<8;i++){
  if(blocked(roads[i]))continue
  let seconds=0,uncovered=0
  for(let j=0;j<8;j++){
   const p=plan(i,j,roads)
   if(!p.length)uncovered+=demand[j]
   else seconds+=demand[j]*p.slice(1).reduce((sum,v,k)=>sum+driveSeconds(p[k],v,roads),0)
  }
  posts.push({i,seconds,uncovered})
 }
 return posts.sort((a,b)=>a.uncovered-b.uncovered||a.seconds-b.seconds)[0]
}
function scoreDrill(s){
 const present=new Set((s.checkins||[]).map(x=>x.role)).size
 const closed=s.cases.filter(c=>['received','cancelled'].includes(c.stage))
 const delivered=closed.filter(c=>c.stage==='received')
 const ready=delivered.filter(c=>c.prepared).length
 const score=closed.length?Math.round(100*(delivered.length+ready)/(2*closed.length))+' / 100':'Awaiting a closed trip'
 return panel('Team score · '+score,'<p>'+present+'/6 roles checked in within 15 minutes</p><p>'+delivered.length+' received · '+ready+' prepared · '+(closed.length-delivered.length)+' cancelled</p><small>Across closed trips in this view. One point for receipt and one for confirmed preparation on a received trip. Cancellations earn zero. Attendance is separate.</small>')
}
function labMap(run,roads){
 const points=[[62,198],[145,189],[224,192],[312,176],[391,181],[473,163],[552,167],[633,149],[708,144],[224,87],[475,70],[629,63]]
 const line=path=>path.map(i=>points[i].join(',')).join(' ')
 const edges=[[0,1,2,3,4,5,6,7,8],[0,9,10,11,8],[1,9,2],[3,9],[5,10,6],[7,11]]
 const colors=['#167c4a','#c27418','#375ca0']
 let svg='<svg viewBox="0 0 780 340" width="100%" role="img" aria-label="Jaipur corridor schematic with labeled junctions"><defs><pattern id="blocks" width="52" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><rect width="52" height="38" fill="#eee9df"/><rect width="48" height="34" fill="#e4ded2" stroke="#fffdf6" stroke-width="3" rx="4"/></pattern></defs><rect width="780" height="340" rx="18" fill="url(#blocks)"/><path fill="#ccddbd" d="M0 78L125 50L140 100L0 130ZM537 334L536 282L780 233V340Z"/>'
 for(const p of edges)for(const [color,w] of [['#c8bfae',18],['#fffdf6',14]])svg+='<polyline fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linejoin="round" points="'+line(p)+'"/>'
 run.slice(0,3).forEach((r,i)=>{
  if(r.path)svg+='<polyline fill="none" stroke="'+colors[i]+'" stroke-width="'+(12-4*i)+'" stroke-linejoin="round" stroke-linecap="round" points="'+line(r.path)+'"/>'
 })
 points.forEach(([x,y],i)=>{
  const closed=blocked(roads[i])
  svg+='<circle cx="'+x+'" cy="'+y+'" r="'+(i<8?10:6)+'" stroke="white" stroke-width="3" fill="'+(closed?'#be3b2b':'#36533e')+'"/>'
  if(i<8){
   const dy=i%2?286:238
   svg+='<path d="M'+x+' '+(y+11)+'V'+(dy-17)+'" stroke="#81796b" stroke-dasharray="3 3"/><g transform="translate('+x+' '+dy+')" text-anchor="middle"><rect x="-61" y="-16" width="122" height="43" rx="9" fill="#fffdf8"/><text font-size="13" font-weight="700" fill="#233d2c">'+junctions[i]+'</text><text y="18" fill="'+(closed?'#b3341e':'#516350')+'" font-size="12">'+(closed?'Closed':'Density '+(roads[i]?.density||0))+'</text></g>'
  }
 })
 gates.forEach((v,i)=>{
  const [x,y]=points[v]
  svg+='<g transform="translate('+x+' '+(y-34)+')"><rect x="-42" y="-16" width="84" height="28" rx="14" fill="#36533e"/><text text-anchor="middle" y="3" font-weight="600" font-size="15" fill="white">+ '+labNames[i]+'</text></g>'
 })
 return '<div class="labViewport" tabindex="0">'+svg+'</svg></div>'
}
const labSettings={traffic:1,hour:9,source:0,fault:0,policy:1,wait0:8,wait1:9,wait2:4,exclude:0}
const labPresets=[['Normal traffic',1,0,0],['Heavy traffic',3,0,0],['Reduce disruption',1,0,1],['GPS failure',1,4,1],['Road diversion',1,1,1]]
board.addEventListener?.('click',e=>{
 const preset=labPresets[e.target.dataset?.preset]
 if(!preset)return
 const [,traffic,fault,policy]=preset
 Object.assign(labSettings,{traffic,fault,policy})
 byId('resilience').outerHTML=labPanel(lastState?JSON.parse(lastState):null)
 byId('resilience').querySelector('[data-preset="'+e.target.dataset.preset+'"]').focus({preventScroll:true})
})
function labPanel(s){
 const settings=labSettings
 function choose(key,label,items){
  return '<label>'+label+'<select data-lab="'+key+'">'+items.map((v,i)=>'<option value="'+i+'"'+(settings[key]===i?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'
 }
 const shared=!!s&&settings.source===1
 const cases=shared?s.cases:sampleCalls
 const calls=shared?cases.filter(c=>['waiting','assigned','accepted','corridor'].includes(c.stage)):cases
 const roads=[]
 for(const r of shared?s.roads:sampleRoads)roads[r.id]={...r,density:Math.min(100,Math.round((r.density||0)*[0.5,1,1.5,2][settings.traffic]))}
 const beds=shared?gates.map((_,i)=>s.facilities.find(f=>f.id===i)?.beds??0):[2,2,2]
 if(settings.exclude)beds[settings.exclude-1]=0
 const waits=gates.map((_,i)=>settings['wait'+i])
 const baseline=simulateFleet(calls,roads,beds,waits,0)
 const restored=simulateFleet(calls,roads,beds,waits,settings.policy?2:0)
 const fault=settings.fault
 if(fault===1)roads[3]={mode:'Roadblock'}
 if(fault===2)beds[2]=0
 if(fault===3)roads[5]={mode:'Failure'}
 const weight=settings.policy?2:0
 const run=simulateFleet(calls,roads,beds,waits,weight,[0,0,0,0,90,150,300][fault])
 const profile=demandProfile(labHistory,settings.hour)
 const post=labHistory.length&&!profile.days?null:locatePost(shared?cases.filter(c=>c.stage==='received'):cases,roads,profile.days?profile:null)
 const minutes=n=>(n/60).toFixed(1)
 function summary(rows){
  const ok=rows.filter(r=>r.path)
  return ok.length+'/'+rows.length+' routed · '+(ok.length?minutes(ok.reduce((a,r)=>a+r.total,0)/ok.length)+' min mean':'no mean')+' · '+ok.reduce((a,r)=>a+r.impact,0)+' impact points'
 }
 const results=run.map((r,j)=>{
  const base=baseline[j]
  const diff=base.path&&r.path?Math.round(r.total-base.total):null
  return '<article><b>Priority '+r.priority+' · '+junctions[r.pickup]+'</b>'+(r.path?
   '<h3>'+labNames[r.i]+' · '+minutes(r.total)+' min</h3><p>'+minutes(r.time)+' min to door + '+waits[r.i]+' min wait</p><p>'+r.path.map(v=>roadNames[v]).join(' → ')+'</p><small>'+Math.round(r.hold)+' s conflict delay · '+r.impact+' impact points'+(diff===null?'':' · '+(diff>0?'+':'')+diff+' s vs baseline')+'</small>':
   '<p>Unserved · check access, assigned destination and available beds.</p>')+'</article>'
 }).join('')
 function totals(rows){
  const routed=rows.filter(r=>r.path)
  return [routed.length,rows.length,routed.length?minutes(routed.reduce((sum,r)=>sum+r.total,0)/routed.length):'',routed.reduce((sum,r)=>sum+r.impact,0)]
 }
 const before=totals(baseline),after=totals(run)
 const same=run.length>0&&run.every((r,i)=>!!r.path===!!baseline[i].path)&&after[0]>0
 const csv=[['Simulated policy','Routed','Calls','Mean minutes','Impact points'],['Fastest before incident',...before],['Selected scenario',...after],['Restored',...totals(restored)]].map(row=>row.join(',')).join('\r\n')
 const cards=[['Baseline mean',before[2]?before[2]+' min':'N/A'],['Scenario mean',after[2]?after[2]+' min':'N/A'],['Impact points saved',same?before[3]-after[3]:'N/A'],['Calls routed',after[0]+' / '+after[1]]]
 const compare='<div class="labCompare"><div class="labHead"><h3>Before &amp; after comparison</h3><a download="Jaipur-comparison.csv" href="data:text/csv;charset=utf-8,'+encodeURIComponent(csv)+'">Download comparison CSV</a></div><div class="labResults">'+cards.map(([label,value])=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>').join('')+'</div>'
 const presets='<div class="labPresets">'+labPresets.map(([name,t,f,p],i)=>'<button type="button" data-preset="'+i+'" aria-pressed="'+(settings.traffic===t&&fault===f&&settings.policy===p)+'">'+(i+1)+'. '+name+'</button>').join('')+'</div>'
 return '<div id="resilience">'+panel('Jaipur 8-junction Corridor Lab',
 '<p>Fictional network · local what-if exercise only. Changes stay on this device.</p>'+
 '<div class="labHead"><span>Simulation mode &middot; Practice only</span>Choose a scenario</div>'+presets+
 '<div class="labSetup"><div><h3>Tonk Road &amp; JLN Marg</h3>'+labMap(run,roads)+'<small>First three calls in priority order &middot; green, amber, blue. Red dots mark closures.</small></div><div><h3>Parameters &amp; fault testing</h3>'+
 (s?choose('source','Inputs',['Three practice calls','Workspace snapshot']):'')+
 choose('fault','Incident',['Normal','Gandhi Nagar closed','Central unavailable','Rambagh signal failure','GPS loss · 90 s pause','Network loss · 150 s pause','Fleet breakdown · 300 s pause'])+
 choose('traffic','Junction density (capped at 100)',['50%','100%','150%','200%'])+
 choose('policy','Route policy',['Shortest modeled time','Reduce junction disruption'])+
 choose('exclude','Facility missing the required service',['None',...labNames])+
 '<div class="waits">'+labNames.map((name,i)=>choose('wait'+i,name+' wait (min)',Array.from({length:61},(_,n)=>n))).join('')+'</div>'+
 '<p>Eligible beds · '+beds.map((b,i)=>labNames[i]+' '+b).join(' / ')+'</p>'+
 '</div></div>'+compare+
 '<div aria-live="polite"><small>Fastest policy before incident</small><p>'+summary(baseline)+'</p><small>Selected scenario</small><p>'+summary(run)+'</p>'+
 (fault?'<small>After repair &middot; same policy, restarting all calls with the incident cleared</small><p>'+summary(restored)+'</p>':'')+'</div></div>'+
 (results||'<p>No eligible calls. Try the practice set.</p>')+
 '<h3>Standby demand</h3><details'+(labError?' open':'')+'><summary>Load hourly counts (CSV)</summary><p>Paste aggregate data only. Use Jaipur local time, hours 0-23. Missing zones count as zero on reported dates. Include zero-count days. Data stays in memory until cleared or reloaded.</p><p>'+junctions.map((name,i)=>i+' '+name).join(' &middot; ')+'</p><label>Paste CSV and leave the field to apply<textarea style="width:100%" rows="4" data-lab="history" placeholder="date,hour,zone,count&#10;2026-01-01,9,0,12"></textarea></label><p role="alert">'+labError+'</p></details>'+
 (labHistory.length?choose('hour','Forecast hour',Array.from({length:24},(_,i)=>i+':00'))+
 '<label><input type="checkbox" data-lab="clearHistory"> Clear imported counts</label><p>'+labHistory.length+' rows loaded ? '+profile.days+' matching dates</p>'+
 (profile.days?'<p>Mean calls per hour ? '+profile.counts.map((n,i)=>junctions[i]+' '+n.toFixed(1)).join(' / ')+'</p>':''):'<p>Using '+(shared?'workspace receipts':'practice pickups')+'</p>')+
 '<h3>Suggested standby post</h3><p>'+(post?junctions[post.i]+(post.uncovered?' · some demand unreachable':''):labHistory.length&&!profile.days?'No observations for this hour':'No accessible post')+'</p>'+
 '<details><summary>How this exercise works</summary><p>All facilities are fictional and equally suitable. North, South and Central use workspace facility IDs 0, 1 and 2. Missing capacity counts as zero. Each call consumes one bed. Assigned destinations stay fixed.</p><p>Calls restart together at pickup, highest priority first. Each junction reserves 30 seconds. The second policy compares two paths per facility, adding two seconds per density point to the selection cost only. Impact sums junction densities, not actual vehicle delays.</p><p>Standby minimizes unreachable demand then weighted travel time across eight zones. Each zone starts with one vote plus past receipts or sample pickups, replaced by hourly means plus one vote per zone when counts are imported. Outage pauses are assumptions. No real traffic or clinical decisions.</p></details>')+'</div>'
}
board.onchange=e=>{
 let key=e.target.dataset.lab
 if(key==="history"||key==="clearHistory"){
  try{labHistory=key==="history"?parseDemand(e.target.value):[];labError=""}catch(err){labError=err.message+" Previous inputs retained."}
  key=labError?"history":labHistory.length?"hour":"traffic"
 }else if(!Object.hasOwn(labSettings,key))return
 else
 labSettings[key]=Number(e.target.value)
 const area=byId('resilience')
 area.outerHTML=labPanel(lastState?JSON.parse(lastState):null)
 byId('resilience').querySelector('[data-lab="'+key+'"]').focus({preventScroll:true})
}
