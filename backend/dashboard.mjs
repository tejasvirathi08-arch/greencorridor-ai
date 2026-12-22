import {resources} from './operations.mjs'
import {conditions,guidance,nodes,ends,distance,pickupIndex} from './network.mjs'
import {queue} from './citizen.mjs'
import {one,all,run} from './database.mjs'
import {summary} from './auth.mjs'
import {destinations,categories} from './catalog.mjs'

export function dashboard({u,now}){
 if(u.role==='driver')run('INSERT OR REPLACE INTO presence VALUES(?,?)',u.id,now)
 const scope=['hospital','driver'].includes(u.role)?' WHERE t.'+u.role+'='+u.id:''
 const candidates=all('SELECT t.*,d.name AS driverName,d.unit,h.name AS origin FROM trips t JOIN users d ON d.id=t.driver JOIN users h ON h.id=t.hospital'+(scope?scope+' OR t.ended IS NULL':'')+' ORDER BY ended IS NULL DESC,severity DESC,started ASC,id DESC')
 const trips=candidates.filter(t=>!scope||t[u.role]===u.id)
 const roads=conditions(now)
 const info=resources(u)
 const samples=trips.filter(t=>t.state==='arrived'&&t.started&&t.ended-t.started-t.delay>10000)
 // Fit elapsed model seconds per km through the origin from completed runs.
 let xy=0,xx=0
 for(const t of samples){
  const km=distance(nodes[pickupIndex(t.pickup)],ends[destinations.indexOf(t.destination)])
  xy+=km*(t.ended-t.started-t.delay)/100
  xx+=km*km
 }
 const scale=samples.length>=3?Math.max(35,Math.min(200,xy/xx)):67
 const reserved=new Set()
 for(const t of candidates){

  t.marks=all('SELECT kind,stamp FROM milestones WHERE trip=? ORDER BY stamp',t.id)
  if(t.ended)continue
  t.progress=t.started?Math.min(1,((t.paused||now)-t.started-t.delay)/55000):0
  t.stale=!!t.fix && now-t.fix>30000
  t.route=guidance(t,roads,destinations.indexOf(t.destination),scale)
  t.next=t.progress>=1?8:t.route.near>=0?t.route.near:t.route.at
  if(['hospital','admin','driver'].includes(u.role)&&trips.includes(t))t.pickupFix=one('SELECT lat,lon FROM calls WHERE trip=? AND lat IS NOT NULL',t.id)
  const mode=roads[t.next]?.mode
  t.signal=!t.started?'Awaiting driver':t.paused?'Normal traffic':t.route.blocked?'No route':t.progress>=1?'Route complete':t.next>=8?'Bypass or destination':t.route.near<0?'Outside zone':['Hold','Roadblock','Accident','Failure'].includes(mode)?'Held':reserved.has(t.next)?'Queued':'Reserved'
  if(t.signal==='Reserved')reserved.add(t.next)
  const point=t.fix&&!t.stale?[t.lat,t.lon]:t.route.position
  if(point)t.recommended=info.facilities.map((f,i)=>({...f,km:distance(ends[i],point)})).filter(f=>f.beds>0&&(t.severity<4||f.icu>0)).sort((a,b)=>a.km-b.km)[0]
 }
 if(u.role==='traffic')for(const t of trips){delete t.category;delete t.pickup}
 const filter=scope.replace('t.','')
 const events=all('SELECT * FROM events'+filter+' ORDER BY id DESC LIMIT 100')
 const fleet=['hospital','admin'].includes(u.role)?all("SELECT id,name,unit, id NOT IN (SELECT uid FROM unavailable) AND NOT EXISTS(SELECT 1 FROM trips WHERE driver=users.id AND ended IS NULL) AS available FROM users WHERE role='driver' AND status='approved'"):[]
 const inbox=['hospital','admin'].includes(u.role)?queue(now):[]
 if(u.role==='admin'){
  info.ratings=one('SELECT COUNT(rating) AS total,avg(rating) AS mean FROM calls')
  for(const d of fleet)d.online=(one('SELECT stamp FROM presence WHERE uid=?',d.id)?.stamp||0)>now-30000
 }
 const pending=u.role==='admin'?all("SELECT "+summary+",email FROM users WHERE status='pending'"):[]
 return {...info,inbox,roads,nodes,ends,samples:samples.length,me:{id:u.id,name:u.name,role:u.role,unit:u.unit,hospital:one('SELECT hospital FROM driver_info WHERE uid=?',u.id)?.hospital,seen:u.seen,...JSON.parse(u.prefs)},trips,fleet,pending,events,destinations,categories}
}
