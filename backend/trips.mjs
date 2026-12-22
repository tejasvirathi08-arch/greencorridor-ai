import {one,run} from './database.mjs'
import {check} from './validation.mjs'

export function updateTrip(b,{u,now,allow,log}){
 const t=one('SELECT * FROM trips WHERE id=? AND ended IS NULL',b.id)
 check(t,'Trip already closed or missing.',409)
 const a=b.action
 if(a==='cancel'){
  allow('hospital')
  check(t.hospital===u.id,'Access denied.',403)
  run("UPDATE trips SET state='cancelled',ended=? WHERE id=?",now,t.id)
 }else if(a==='restore'||a==='resume'){
  allow('traffic')
  check(t.started && Boolean(t.paused)===(a==='resume'),'State changed. Refresh and retry.',409)
  if(a==='restore')run('UPDATE trips SET paused=? WHERE id=?',now,t.id)
  else run('UPDATE trips SET delay=delay+?-paused,paused=NULL WHERE id=?',now,t.id)
 }else{
  allow('driver')
  check(t.driver===u.id,'Access denied.',403)
  if(a==='accept'){
   check(!t.started,'Trip already accepted.',409)
   run("UPDATE trips SET state='en route',started=? WHERE id=?",now,t.id)
  }else{
   check(t.started,'Accept dispatch first.',409)
   if(a==='stopPosition')return run('UPDATE trips SET lat=NULL,lon=NULL,fix=NULL WHERE id=?',t.id)
   if(a==='position'){
    check(Number.isFinite(b.lat)&&Number.isFinite(b.lon)&&Math.abs(b.lat)<=90&&Math.abs(b.lon)<=180)
    return run('UPDATE trips SET lat=?,lon=?,fix=? WHERE id=?',b.lat,b.lon,now,t.id)
   }
   check(a==='arrive')
   run("UPDATE trips SET state='arrived',ended=?,lat=NULL,lon=NULL,fix=NULL WHERE id=?",now,t.id)
  }
 }
 if(a==='cancel'||a==='arrive')run('UPDATE calls SET lat=NULL,lon=NULL WHERE trip=?',t.id)
 if(a==='cancel')run('UPDATE trips SET lat=NULL,lon=NULL,fix=NULL WHERE id=?',t.id)
 log('GC-'+t.id+' · '+({accept:'driver accepted',arrive:'arrival confirmed',restore:'normal traffic restored',resume:'simulation resumed',cancel:'cancelled'})[a],t,Number(a!=='resume'))
 return {}
}
