import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'

export const db=new DatabaseSync(process.env.DB || new URL('../corridor.sqlite',import.meta.url))
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'))

export const run=(q,...a)=>db.prepare(q).run(...a)
export const one=(q,...a)=>db.prepare(q).get(...a)
export const all=(q,...a)=>db.prepare(q).all(...a)

if(!one('SELECT id FROM users LIMIT 1')){
 const demo=[['hospital','SMS Hospital','SMS'],['driver','Rajesh Sharma','RJ-14-PA-4821'],['driver','Priya Rathore','RJ-14-PA-5120'],['traffic','Jaipur Control','JPR'],['admin','System Admin','GC']]
 demo.forEach(([role,name,unit],i)=>run("INSERT INTO users(name,email,role,unit,status) VALUES(?,?,?,?,'approved')",name,'demo'+i+'@local',role,unit))
}
