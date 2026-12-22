import { storage } from './database.mjs'
import { review } from './auth.mjs'
const store=storage()
const [action,id,...ref]=process.argv.slice(2)
try{
 if(action==='list')console.table(store.all('SELECT id,login,unit,role,state FROM staff'))
 else if(action==='audit')console.table(store.all('SELECT * FROM journal ORDER BY id DESC LIMIT 100'))
 else if(['approved','declined','suspended'].includes(action)){
  review(store,Number(id),action,ref.join(' '))
  console.log('Staff record updated.')
 }else console.log('Usage: node pilot/review.mjs list | audit | approved|declined|suspended ID REFERENCE')
}catch(e){console.error(e.message);process.exitCode=1}
finally{store.close()}
