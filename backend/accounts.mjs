import {one,run} from './database.mjs'
import {check,choice} from './validation.mjs'

export function settings(b,{u}){
 const prefs={size:choice(b.size,['Default','Large','Extra large']),voice:!!b.voice,priority:!!b.priority,language:choice(b.language,['English','Hindi'])}
 return run('UPDATE users SET prefs=? WHERE id=?',JSON.stringify(prefs),u.id)
}

export function markRead({u}){
 return run('UPDATE users SET seen=(SELECT coalesce(max(id),0) FROM events) WHERE id=?',u.id)
}

export function review(b,{allow,log}){
 allow('admin')
 const a=one("SELECT * FROM users WHERE id=? AND status='pending'",b.id)
 check(a,'Request already reviewed.',409)
 const status=choice(b.status,['approved','declined'])
 if(a.role==='driver' && status==='approved')check(!one("SELECT id FROM users WHERE role='driver' AND unit=? AND status='approved'",a.unit),'Vehicle already registered.',409)
 run('UPDATE users SET status=? WHERE id=?',status,a.id)
 log('Account '+a.id+' '+status)
 return {}
}
