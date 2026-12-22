import {createServer as http} from 'node:http'
import {createServer as https} from 'node:https'
import {readFileSync} from 'node:fs'
import {storage} from './database.mjs'
import {handler} from './http.mjs'

const port=Number(process.env.PILOT_PORT||3100)
const site=new URL(process.env.PILOT_ORIGIN||'http://127.0.0.2:'+port)
const local=site.origin==='http://127.0.0.2:'+port
if(!local&&site.protocol!=='https:')throw Error('Private multi-device staging requires HTTPS')
if(local&&[3000,3001].includes(port))throw Error('Keep pilot and training origins separate')
const store=storage()
store.cleanup()
const listener=handler(store,site.origin)
const server=local?http(listener):https({key:readFileSync(process.env.PILOT_KEY),cert:readFileSync(process.env.PILOT_CERT),minVersion:'TLSv1.2'},listener)
server.requestTimeout=15000
server.headersTimeout=10000
server.listen(port,local?'127.0.0.2':process.env.PILOT_BIND||'127.0.0.2',()=>console.log('Closed exercise pilot · '+site.origin))
const timer=setInterval(()=>store.cleanup(),15000)
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{
 clearInterval(timer)
 server.close(()=>store.close())
})
