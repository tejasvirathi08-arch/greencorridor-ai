import {authenticate} from './auth.mjs'
import {one} from './database.mjs'
import {check} from './validation.mjs'
import {nodes,ends,pickupIndex} from './network.mjs'
import {destinations} from './catalog.mjs'

const cache=new Map()
export async function preview(body,token){
 const {u}=authenticate(token,Date.now())
 const t=one('SELECT * FROM trips WHERE id=? AND ended IS NULL',body.id)
 check(t&&(['admin','traffic'].includes(u.role)||t[u.role]===u.id),'Trip unavailable',403)
 check(process.env.TOMTOM_KEY,'Set TOMTOM_KEY to enable traffic-aware street previews.',503)
 // Only public training landmarks leave the server.
 const pair=nodes[pickupIndex(t.pickup)].join(',')+':'+ends[destinations.indexOf(t.destination)].join(',')
 const saved=cache.get(pair)
 if(saved&&Date.now()-saved.time<60000)return saved
 const url=new URL('https://api.tomtom.com/routing/1/calculateRoute/'+pair+'/json')
 url.search=new URLSearchParams({key:process.env.TOMTOM_KEY,traffic:'true',routeType:'fastest',instructionsType:'text',travelMode:'car'})
 try{
  const res=await fetch(url,{signal:AbortSignal.timeout(7000)})
  const route=(await res.json()).routes[0]
  const result={time:Date.now(),seconds:route.summary.travelTimeInSeconds,delay:route.summary.trafficDelayInSeconds,
   points:route.legs.flatMap(l=>l.points.map(p=>[p.latitude,p.longitude])),
   steps:route.guidance?.instructions.map(i=>i.message).filter(Boolean)||[]}
  cache.set(pair,result)
  return result
 }catch{check(false,'Street service unavailable. Training route remains active.',502)}
}
