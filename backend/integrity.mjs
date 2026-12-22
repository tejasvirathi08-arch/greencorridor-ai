import {createHash} from 'node:crypto'
import {all,one,run} from './database.mjs'
const seal=(prev,row)=>createHash('sha256').update(JSON.stringify([prev,row])).digest('hex')
export function appendSeals(){
 const last=one('SELECT * FROM seals ORDER BY id DESC LIMIT 1')
 let prev=last?.digest||''
 for(const event of all('SELECT * FROM events WHERE id>? ORDER BY id',last?.id||0)){
  prev=seal(prev,event)
  run('INSERT INTO seals VALUES(?,?)',event.id,prev)
 }
}
export function verify(){
 let prev=''
 const seals=all('SELECT * FROM seals ORDER BY id'),events=all('SELECT * FROM events ORDER BY id')
 for(const [i,row] of events.entries()){
  prev=seal(prev,row)
  if(seals[i]?.id!==row.id||seals[i].digest!==prev)return {ok:false,id:row.id}
 }
 return {ok:events.length===seals.length,count:events.length,head:prev}
}
