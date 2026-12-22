import {one,run} from './database.mjs'
import {check,choice,field} from './validation.mjs'
import {destinations,categories} from './catalog.mjs'

export function dispatch(b,{u,now,allow,log}){
 allow('hospital')
 const d=one("SELECT id FROM users WHERE id=? AND role='driver' AND status='approved'",b.driver)
 check(d && !one("SELECT uid FROM unavailable WHERE uid=?",d.id) && !one('SELECT id FROM trips WHERE driver=? AND ended IS NULL',d.id),'Ambulance unavailable.',409)
 const id=run('INSERT INTO trips(hospital,driver,pickup,destination,category,severity,created) VALUES(?,?,?,?,?,?,?)',u.id,d.id,field(b.pickup),choice(b.destination,destinations),choice(b.category,categories),choice(b.severity,[1,2,3,4,5]),now).lastInsertRowid
 log('GC-'+id+' requested',{driver:d.id,hospital:u.id},1)
 return {id}
}
