import {db} from './backend/database.mjs'
import {snapshot} from './backend/backups.mjs'
import {fileURLToPath} from 'node:url'
import {createServer} from 'node:http'
import {handleRequest,port} from './backend/http.mjs'

if(!process.env.DB){
 const dir=fileURLToPath(new URL('./private-backups/',import.meta.url))
 const save=()=>snapshot(db,dir).catch(error=>console.error('Local backup failed',error.message))
 await save()
 setInterval(save,3600000).unref()
}

createServer(handleRequest).listen(port,'127.0.0.1',()=>{
 console.log('Open http://127.0.0.1:'+port+'/hub/')
})
