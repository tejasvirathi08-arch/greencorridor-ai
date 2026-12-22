import {authenticate} from './auth.mjs'
const clients=new Set()
export function subscribe(res,token){
 authenticate(token,Date.now())
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'})
 clients.add(res)
 res.write(': connected\n\n')
 const timer=setInterval(()=>{
  try{authenticate(token,Date.now());res.write(': heartbeat\n\n')}
  catch{res.end()}
 },15000)
 res.once('close',()=>{clients.delete(res);clearInterval(timer)})
}
export function notify(){
 for(const res of clients)res.write('data: refresh\n\n')
}
