import {check,field} from '../backend/validation.mjs'
import {digest} from './auth.mjs'

function location(lat,lon){
 check(Number.isFinite(lat)&&Math.abs(lat)<=90&&Number.isFinite(lon)&&Math.abs(lon)<=180,'Invalid location')
}
export function citizen(s,b,now,create){
 check(typeof b.ticket==='string'&&/^[a-f0-9]{64}$/.test(b.ticket),'Missing private receipt')
 const ticket=digest(b.ticket)
 let job=s.one('SELECT * FROM jobs WHERE ticket=?',ticket)
 // The browser pre-generates a receipt so retrying a lost acknowledgment is safe.
 if(!job&&create){
  if(b.lat!=null||b.lon!=null)location(b.lat,b.lon)
  const id=s.run('INSERT INTO jobs(ticket,pickup,created,share,plat,plon) VALUES(?,?,?,?,?,?)',ticket,field(b.pickup),now,Number(b.share===true),b.lat??null,b.lon??null).lastInsertRowid
  s.record(null,'requested',id)
  job=s.one('SELECT * FROM jobs WHERE id=?',id)
 }
 check(job,'Receipt unavailable',404)
 if(b.cancel===true&&!create){
  check(job.status==='waiting','Already assigned or closed',409)
  closeJob(s,job,'cancelled',now)
  s.record(null,'cancelled',job.id)
  job.status='cancelled'
 }
 // No precise vehicle position or staff identity on a public receipt.
 return {id:job.id,status:job.status}
}
function closeJob(s,job,status,now){
 s.run('UPDATE jobs SET status=?,closed=?,pickup=NULL,plat=NULL,plon=NULL,lat=NULL,lon=NULL,accuracy=NULL,hdop=NULL,fix=NULL WHERE id=?',status,now,job.id)
}
export function dashboard(s,u,now){
 const me={login:u.login,role:u.role,unit:u.unit}
 if(u.role==='traffic'){
  const summary=s.all('SELECT status,count(*) AS count FROM jobs WHERE closed IS NULL GROUP BY status')
  return {me,summary}
 }
 const jobs=s.all('SELECT id,pickup,created,status,driver,destination,share,plat,plon,lat,lon,accuracy,hdop,fix FROM jobs WHERE closed IS NULL AND '+
  (u.role==='hospital'?"(owner=? OR status='waiting')":"driver=?")+' ORDER BY created',u.id)
 for(const j of jobs){
  if(j.status==='waiting'){delete j.lat;delete j.lon;delete j.plat;delete j.plon}
  if(j.fix&&now-j.fix>=30000){j.lat=j.lon=j.accuracy=j.hdop=j.fix=null}
 }
 const fleet=u.role==='hospital'?s.all("SELECT id,unit FROM staff WHERE state='approved' AND role='driver' AND NOT EXISTS (SELECT 1 FROM jobs WHERE driver=staff.id AND closed IS NULL) ORDER BY unit"):[]
 return {me,jobs,fleet}
}
export function change(s,u,b,now){
 const job=s.one('SELECT * FROM jobs WHERE id=? AND closed IS NULL',b.id)
 check(job,'Exercise unavailable',409)
 const action=b.action
 if(action==='assign'){
  check(u.role==='hospital','Hospital access required',403)
  check(job.status==='waiting','Already assigned',409)
  const driver=s.one("SELECT id FROM staff WHERE role='driver' AND state='approved' AND id=?",b.driver)
  check(driver&&!s.one('SELECT 1 FROM jobs WHERE driver=? AND closed IS NULL',driver.id),'Unit unavailable',409)
  s.run("UPDATE jobs SET owner=?,driver=?,destination=?,status='assigned' WHERE id=?",u.id,driver.id,field(b.destination),job.id)
 }else if(action==='cancel'){
  check(u.role==='hospital'&&job.owner===u.id,'Access denied',403)
  closeJob(s,job,'cancelled',now)
 }else{
  check(u.role==='driver'&&job.driver===u.id,'Access denied',403)
  if(action==='accept'){
   check(job.status==='assigned','Already accepted',409)
   s.run("UPDATE jobs SET status='active' WHERE id=?",job.id)
  }else{
   check(job.status==='active','Accept first',409)
   if(action==='position'){
    location(b.lat,b.lon)
    if(b.hdop!=null)check(Number.isFinite(b.hdop)&&b.hdop>0&&b.hdop<=5&&b.accuracy==null,'GNSS quality insufficient')
    else check(Number.isFinite(b.accuracy)&&b.accuracy>=0&&b.accuracy<=500,'GPS quality insufficient')
    check(Number.isSafeInteger(b.stamp)&&now-b.stamp<30000&&b.stamp<=now+2000&&(!job.fix||job.fix<b.stamp),'Stale GPS update')
    s.run('UPDATE jobs SET lat=?,lon=?,accuracy=?,hdop=?,fix=? WHERE id=?',b.lat,b.lon,b.accuracy??null,b.hdop??null,b.stamp,job.id)
    return {ok:true}
   }
   if(action==='stop')s.run('UPDATE jobs SET lat=NULL,lon=NULL,accuracy=NULL,hdop=NULL,fix=NULL WHERE id=?',job.id)
   else if(action==='finish')closeJob(s,job,'completed',now)
   else check(false,'Unknown action')
  }
 }
 s.record(u.id,action,job.id)
 return {ok:true}
}
