import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { join,resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function storage(file){
 if(!file){
  const dir=resolve(process.env.GC_DATA||fileURLToPath(new URL('./data/',import.meta.url)))
  mkdirSync(dir,{recursive:true,mode:0o700})
  file=join(dir,'pilot.sqlite')
 }
 const db=new DatabaseSync(file)
 const one=(sql,...args)=>db.prepare(sql).get(...args)
 const all=(sql,...args)=>db.prepare(sql).all(...args)
 const run=(sql,...args)=>db.prepare(sql).run(...args)
 if(one("SELECT 1 FROM sqlite_master WHERE type='table' AND name='users'"))throw Error('Training database rejected')
 db.exec(`PRAGMA foreign_keys=ON;
 PRAGMA busy_timeout=3000;
 PRAGMA secure_delete=ON;
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS staff(
  id INTEGER PRIMARY KEY, login TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('hospital','driver','traffic')),
  unit TEXT NOT NULL, state TEXT DEFAULT 'pending', created INTEGER NOT NULL);
 CREATE UNIQUE INDEX IF NOT EXISTS verified_vehicle ON staff(unit) WHERE role='driver' AND state='approved';
 CREATE TABLE IF NOT EXISTS access(
  digest TEXT PRIMARY KEY, staff INTEGER REFERENCES staff, expires INTEGER, touched INTEGER);
 CREATE TABLE IF NOT EXISTS jobs(
  id INTEGER PRIMARY KEY, ticket TEXT UNIQUE, pickup TEXT, created INTEGER, status TEXT DEFAULT 'waiting',
  owner INTEGER REFERENCES staff, driver INTEGER REFERENCES staff, destination TEXT,
  share INTEGER DEFAULT 0, plat REAL, plon REAL, lat REAL, lon REAL, accuracy REAL, hdop REAL, fix INTEGER, closed INTEGER);
 CREATE UNIQUE INDEX IF NOT EXISTS active_driver ON jobs(driver) WHERE closed IS NULL;
 CREATE TABLE IF NOT EXISTS journal(
  id INTEGER PRIMARY KEY, stamp INTEGER, actor INTEGER, operation TEXT, job INTEGER, reference TEXT);`)
 if(!all('PRAGMA table_info(jobs)').some(col=>col.name==='hdop'))db.exec('ALTER TABLE jobs ADD COLUMN hdop REAL')
 function transaction(fn){
  db.exec('BEGIN IMMEDIATE')
  try{const result=fn();db.exec('COMMIT');return result}
  catch(error){if(db.isTransaction)db.exec('ROLLBACK');throw error}
 }
 function record(actor,operation,job=null,reference=null){
  run('INSERT INTO journal(stamp,actor,operation,job,reference) VALUES(?,?,?,?,?)',Date.now(),actor,operation,job,reference)
 }
 function cleanup(now=Date.now()){
  run('DELETE FROM access WHERE expires<=? OR touched<=?',now,now-900000)
  run('UPDATE jobs SET lat=NULL,lon=NULL,accuracy=NULL,hdop=NULL,fix=NULL WHERE fix<=?',now-30000)
  run("UPDATE jobs SET status='expired',closed=?,plat=NULL,plon=NULL,pickup=NULL WHERE status='waiting' AND created<=?",now,now-3600000)
  run('UPDATE jobs SET ticket=NULL WHERE closed<=? AND ticket IS NOT NULL',now-86400000)
 }
 return {one,all,run,record,cleanup,transaction,close:()=>db.close()}
}
