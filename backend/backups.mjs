import {DatabaseSync,backup} from 'node:sqlite'
import {mkdirSync,existsSync,renameSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'

// One local snapshot per date. Keep the live database untouched.
export async function snapshot(db,dir,day=new Date().toISOString().slice(0,10)){
 const name=join(dir,'training-'+day+'.sqlite')
 if(existsSync(name))return name
 mkdirSync(dir,{recursive:true,mode:0o700})
 const tmp=join(dir,'.'+randomUUID()+'.sqlite')
 let copy
 try{
  await backup(db,tmp)
  copy=new DatabaseSync(tmp)
  copy.exec(`PRAGMA secure_delete=ON;
   DELETE FROM sessions;
   DELETE FROM resets;
   DELETE FROM presence;
   UPDATE trips SET lat=NULL,lon=NULL,fix=NULL;
   UPDATE calls SET lat=NULL,lon=NULL;
   VACUUM;`)
  if(copy.prepare('PRAGMA quick_check').get().quick_check!=='ok')throw Error('Backup verification failed')
  copy.close()
  copy=null
  renameSync(tmp,name)
  return name
 }finally{
  copy?.close()
  rmSync(tmp,{force:true})
 }
}
