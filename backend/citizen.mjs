import {one,all,run} from './database.mjs'
import {createHash,randomBytes} from 'node:crypto'
import {choice,field,check} from './validation.mjs'
import {categories} from './catalog.mjs'
import {dispatch} from './dispatch.mjs'
import {guidance,conditions} from './network.mjs'
import {destinations} from './catalog.mjs'

const digest=k=>createHash('sha256').update(k).digest('hex')
export function requestHelp(b,now){
 const key=randomBytes(24).toString('hex')
 const lat=b.lat??null,lon=b.lon??null
 check(lat===null&&lon===null||Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lon)&&Math.abs(lon)<=180)
 const id=run('INSERT INTO calls(secret,pickup,category,severity,created,lat,lon) VALUES(?,?,?,?,?,?,?)',
  digest(key),field(b.pickup),choice(b.category,categories),choice(b.severity,[1,2,3,4,5]),now,lat,lon).lastInsertRowid
 run('INSERT INTO events(time,message,priority) VALUES(?,?,1)',now,'Citizen request #'+id)
 return {key,id}
}
export function track(b,now){
 const c=one('SELECT * FROM calls WHERE secret=?',digest(field(b.key)))
 check(c,'Tracking link unavailable',404)
 if(b.cancel){
  check(!c.trip&&!c.cancelled,'Already assigned or cancelled',409)
  run('UPDATE calls SET cancelled=?,lat=NULL,lon=NULL WHERE id=?',now,c.id)
  c.cancelled=now
 }
 const result={id:c.id,pickup:c.pickup,status:c.cancelled?'cancelled':'waiting',rating:c.rating}
 const t=c.trip?one('SELECT t.*,u.unit FROM trips t JOIN users u ON t.driver=u.id WHERE t.id=?',c.trip):null
 if(b.rating!==undefined){
  check(t?.state==='arrived'&&!c.rating,'Feedback unavailable',409)
  run('UPDATE calls SET rating=? WHERE id=?',choice(b.rating,[1,2,3,4,5]),c.id)
  result.rating=b.rating
 }
 if(!t)return result
 Object.assign(result,{trip:t.id,status:t.state,unit:t.unit,destination:t.destination})
 if(t.started&&!t.ended){
  t.progress=Math.min(1,((t.paused||now)-t.started-t.delay)/55000)
  t.stale=!t.fix||now-t.fix>30000
  const route=guidance(t,conditions(now),destinations.indexOf(t.destination),67)
  result.position=t.stale?route.position:[t.lat,t.lon]
  result.source=t.stale?'Model':'GPS'
  result.points=route.points
  result.eta=t.paused||route.blocked?null:route.eta
 }
 return result
}
export function queue(now){
 return all('SELECT id,pickup,category,severity,created,lat,lon FROM calls WHERE trip IS NULL AND cancelled IS NULL').map(c=>({
  ...c,score:10*c.severity+Math.min(9,Math.floor((now-c.created)/60000))
 })).sort((a,b)=>b.score-a.score||a.created-b.created)
}
export function assign(b,ctx){
 ctx.allow('hospital','admin')
 const c=one('SELECT * FROM calls WHERE id=? AND trip IS NULL AND cancelled IS NULL',b.id)
 check(c,'Request already handled',409)
 let hospital=ctx.u
 if(hospital.role==='admin')hospital=one("SELECT id FROM users WHERE id=? AND role='hospital' AND status='approved'",b.hospital)
 check(hospital,'Select an active hospital')
 const {id}=dispatch({...c,driver:b.driver,destination:b.destination},{...ctx,u:hospital,allow:()=>ctx.allow('admin','hospital')})
 run('UPDATE calls SET trip=? WHERE id=?',id,c.id)
 ctx.log('Request #'+c.id+' assigned to GC-'+id,{hospital:hospital.id,driver:b.driver},1)
 return {id}
}
