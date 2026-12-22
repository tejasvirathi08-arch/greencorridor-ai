import {one,all,run} from './database.mjs'
import {choice,check,field} from './validation.mjs'
import {destinations} from './catalog.mjs'
import {hash} from './auth.mjs'
import {randomBytes} from 'node:crypto'

export function capacity(b,{allow,log,now}){
 allow('hospital','admin')
 const name=choice(b.name,destinations)
 for(const n of [b.beds,b.icu])check(Number.isInteger(n)&&n>=0&&n<=9999)
 if(b.total!=null){
  check(Number.isInteger(b.total)&&b.total>=b.beds&&b.total>0&&b.total<=9999,'Total beds must cover the free bed count')
  run('INSERT OR REPLACE INTO bed_totals VALUES(?,?)',name,b.total)
 }else run('DELETE FROM bed_totals WHERE name=?',name)
 run('INSERT OR REPLACE INTO facilities VALUES(?,?,?,?,?)',name,b.beds,b.icu,field(b.services),now)
 log(name+' capacity updated')
 return {}
}

export function signal(b,{allow,log,now},measurement=false){
 allow('traffic','admin')
 check(Number.isInteger(b.id)&&b.id>=0&&b.id<8)
 if(measurement)check(!one("SELECT id FROM junctions WHERE id=? AND mode!='Auto' AND updated>?",b.id,now-900000),'Manual override active',409)
 const mode=choice(b.mode,['Auto','Hold','Green','Roadblock','Accident','Failure'])
 check(Number.isInteger(b.density)&&b.density>=0&&b.density<=100)
 run('INSERT OR REPLACE INTO junctions VALUES(?,?,?,?)',b.id,mode,b.density,now)
 run('INSERT INTO observations(junction,stamp,density) VALUES(?,?,?)',b.id,now,b.density)
 log('Junction '+(b.id+1)+' · '+mode+' · '+b.density+'% congestion',{},1)
 return {}
}

export function milestone(b,{u,allow,log,now}){
 const trip=one('SELECT * FROM trips WHERE id=?',b.id)
 check(trip,'Unknown trip',404)
 const kind=choice(b.kind,['SOS','Breakdown','Prepare','Handover','Received','Corridor request'])
 const hospital=['Prepare','Received'].includes(kind)
 allow(hospital?'hospital':'driver')
 check((hospital?trip.hospital:trip.driver)===u.id,'Access denied',403)
 check(['Handover','Received'].includes(kind)?trip.state==='arrived':!trip.ended,'Trip status changed',409)
 if(kind==='Received')check(one("SELECT 1 FROM milestones WHERE trip=? AND kind='Handover'",b.id),'Awaiting driver handover',409)
 if(kind==='Breakdown')run('INSERT OR IGNORE INTO unavailable VALUES(?)',u.id)
 run('INSERT OR REPLACE INTO milestones VALUES(?,?,?)',b.id,kind,now)
 log('GC-'+b.id+' · '+kind,trip,1)
 return {}
}

export function manage(b,{allow,log,now}){
 allow('admin')
 const target=one('SELECT * FROM users WHERE id=?',b.id)
 check(target&&target.role!=='admin','Choose a non-admin account')
 const action=choice(b.action,['Suspend','Activate','Reset','Service','Available'])
 if(action==='Service'||action==='Available'){
  check(target.role==='driver')
  run(action==='Service'?'INSERT OR IGNORE INTO unavailable VALUES(?)':'DELETE FROM unavailable WHERE uid=?',b.id)
 }else{
  check(target.password,'Demo accounts have no password')
  check(!one('SELECT 1 FROM trips WHERE ended IS NULL AND (hospital=? OR driver=?)',b.id,b.id),'Close the active trip first',409)
  if(action==='Reset'){
   const code=randomBytes(12).toString('hex')
   run('INSERT OR REPLACE INTO resets VALUES(?,?,?)',b.id,hash(code),now+900000)
   log('Recovery code issued for account '+b.id)
   return {code}
  }
  check(target.status===(action==='Suspend'?'approved':'suspended'),'Status changed',409)
  run('UPDATE users SET status=? WHERE id=?',action==='Suspend'?'suspended':'approved',b.id)
  run('DELETE FROM sessions WHERE uid=?',b.id)
  run('DELETE FROM resets WHERE uid=?',b.id)
 }
 log(action+' · account '+b.id)
 return {}
}

export function recover(b,now){
 const row=one('SELECT resets.* FROM resets JOIN users ON users.id=uid WHERE email=? AND expires>?',field(b.email).toLowerCase(),now)
 check(row&&hash(field(b.code),row.digest.split(':')[0])===row.digest,'Invalid or expired code',400)
 run('UPDATE users SET password=? WHERE id=?',hash(field(b.password,10,128)),row.uid)
 run('DELETE FROM resets WHERE uid=?',row.uid)
 run('DELETE FROM sessions WHERE uid=?',row.uid)
 return {message:'Password changed. Sign in again.'}
}

export function resources(u){
 const facilities=destinations.map(name=>one('SELECT * FROM facilities LEFT JOIN bed_totals USING(name) WHERE name=?',name)||{name})
 const users=u.role==='admin'?all("SELECT id,name,unit,role,status,password IS NULL AS demo,id IN (SELECT uid FROM unavailable) AS service FROM users WHERE role!='admin'"):[]
 return {facilities,users}
}
