import { promisify } from 'node:util'
import { randomBytes,createHash,timingSafeEqual,scrypt } from 'node:crypto'
import { check,field,choice } from '../backend/validation.mjs'

const derive=promisify(scrypt)
const options={N:32768,r:8,p:3,maxmem:67108864}
const random=()=>randomBytes(32).toString('hex')
export const digest=value=>createHash('sha256').update(value).digest('hex')
export async function credentials(store,action,b){
 const login=field(b.login,1,80).toLowerCase()
 check(typeof b.password==='string'&&b.password.length<=128&&b.password.trim().length>=15,'Use a password of 15–128 characters')
 if(action==='register'){
  const role=choice(b.role,['hospital','driver','traffic'])
  const unit=field(b.unit,2,64).toUpperCase()
  const salt=random()
  const hash=salt+':'+(await derive(b.password,salt,64,options)).toString('hex')
  return store.transaction(()=>{
   check(!store.one('SELECT 1 FROM staff WHERE login=?',login),'Login ID unavailable',409)
   const id=store.run('INSERT INTO staff(login,hash,unit,role,created) VALUES(?,?,?,?,?)',login,hash,unit,role,Date.now()).lastInsertRowid
   store.record(id,'registered')
   return {id}
  })
 }
 const user=store.one('SELECT * FROM staff WHERE login=?',login)
 const [salt,expected]=user?.hash.split(':')||[random(),'00'.repeat(64)]
 const actual=await derive(b.password,salt,64,options)
 check(timingSafeEqual(actual,Buffer.from(expected,'hex'))&&user,'Incorrect credentials',401)
 return store.transaction(()=>{
  check(store.one("SELECT id FROM staff WHERE id=? AND state='approved'",user.id),'Staff access has not been approved',403)
  const token=random(),now=Date.now()
  store.run('DELETE FROM access WHERE staff=?',user.id)
  store.run('INSERT INTO access VALUES(?,?,?,?)',digest(token),user.id,now+28800000,now)
  store.record(user.id,'login')
  return {token}
 })
}
export function staff(store,token,touch=false){
 const now=Date.now()
 const user=store.one("SELECT s.id,s.role,s.unit,s.login FROM staff s JOIN access a ON s.id=a.staff WHERE a.digest=? AND a.expires>? AND a.touched>? AND s.state='approved'",digest(token),now,now-900000)
 check(user,'Sign in again',401)
 if(touch)store.run('UPDATE access SET touched=? WHERE digest=?',now,digest(token))
 return user
}

// This operation is never exposed over HTTP. The operator must independently verify the reference.
export function review(store,id,decision,reference){
 choice(decision,['approved','declined','suspended'])
 const ref=field(reference,4,90)
 return store.transaction(()=>{
  const person=store.one('SELECT * FROM staff WHERE id=?',id)
  check(person,'No matching staff record')
  if(decision!=='approved')check(!store.one('SELECT id FROM jobs WHERE closed IS NULL AND (owner=? OR driver=?)',id,id),'Close or cancel the active exercise first')
  if(decision==='approved'&&person.role==='driver')check(!store.one("SELECT 1 FROM staff WHERE unit=? AND role='driver' AND id<>? AND state='approved'",person.unit,id),'Vehicle already assigned')
  store.run('UPDATE staff SET state=? WHERE id=?',decision,id)
  store.run('DELETE FROM access WHERE staff=?',id)
  store.record(null,'staff '+id+' '+decision,null,ref)
 })
}
