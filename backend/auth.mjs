import {one,all,run} from './database.mjs'
import {check,field,choice} from './validation.mjs'
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto'

const random=()=>randomBytes(32).toString('hex')
export function hash(pass,salt=random()){
 return salt+':'+scryptSync(pass,salt,64).toString('hex')
}
export const summary='id,name,unit,role,status'
export const demos=()=>all('SELECT '+summary+' FROM users WHERE password IS NULL')

export function register(b){
 const email=field(b.email).toLowerCase()
 const role=choice(b.role,['hospital','driver','traffic'])
 const unit=field(b.unit,2,40).toUpperCase()
 const taken=id=>one('SELECT id FROM users WHERE email=? UNION SELECT uid FROM driver_info WHERE mobile=?',id,id)
 check(!taken(email),'This login ID is taken. Sign in or choose another ID.',409)
 if(role==='driver'){
  check(!one("SELECT id FROM users WHERE role='driver' AND unit=? AND status IN ('approved','pending','suspended')",unit),'Vehicle already registered.',409)
  if(b.mobile){
   check(/^[6-9]\d{9}$/.test(b.mobile),'Invalid mobile number.')
   check(!taken(b.mobile),'Mobile number already registered.',409)
   field(b.hospital)
  }
 }
 run("INSERT INTO users(name,email,password,role,unit,status) VALUES(?,?,?,?,?,'approved')",field(b.name),email,hash(field(b.password,10,128)),role,unit)
 if(role==='driver' && b.mobile){
  check(!one('SELECT uid FROM driver_info WHERE mobile=?',b.mobile),'Mobile already registered.',409)
  run('INSERT INTO driver_info VALUES(last_insert_rowid(),?,?)',b.mobile,field(b.hospital))
 }
 return {message:'Account created. Sign in with your chosen ID and password.'}
}

export function login(b,now){
 let u
 if(b.demo) u=demos().find(x=>x.id===b.demo)
 else{
  const id=field(b.email).toLowerCase()
  u=one('SELECT * FROM users WHERE (email=? OR id=(SELECT uid FROM driver_info WHERE mobile=?)) AND password IS NOT NULL',id,id)
  const h=hash(field(b.password,1,128),u?.password.split(':')[0])
  check(u && timingSafeEqual(Buffer.from(h),Buffer.from(u.password)),'Incorrect login ID or password.',401)
 }
 check(u && u.status==='approved',u?.status==='pending'?'This earlier registration still needs administrator approval.':'Account unavailable or declined.',403)
 const key=random()
 run('DELETE FROM sessions WHERE expires<=?',now)
 run('INSERT INTO sessions VALUES(?,?,?)',key,u.id,now+86400000*(b.remember?14:1))
 return {token:key}
}

export function authenticate(token,now){
 const u=one('SELECT users.* FROM sessions JOIN users ON uid=users.id WHERE token=? AND expires>? AND status=\'approved\'',token,now)
 check(u,'Sign in again.',401)
 const allow=(...roles)=>check(roles.includes(u.role),'Access denied.',403)
 function log(message,t={},priority=0){
  run('INSERT INTO events(time,actor,message,driver,hospital,priority) VALUES(?,?,?,?,?,?)',now,u.id,message,t.driver??null,t.hospital??null,priority)
 }
 return {u,now,allow,log}
}

export function logout(token){
 return run('DELETE FROM sessions WHERE token=?',token)
}
