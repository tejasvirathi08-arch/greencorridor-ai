import {check} from '../backend/validation.mjs'

// Explicit driver request only. Target is the consented practice pickup.
export async function navigation(store,user,id){
 const job=store.one("SELECT * FROM jobs WHERE id=? AND status='active' AND driver=?",id,user.id)
 check(user.role==='driver'&&job,'Not assigned',403)
 check(job.share===1,'Pickup sharing not authorized',403)
 check(job.fix&&Date.now()-job.fix<30000&&job.plat!=null,'Fresh GPS and pickup coordinates required',409)
 check(process.env.TOMTOM_KEY,'Traffic service not configured',503)
 const points=[job.lat,job.lon,job.plat,job.plon].map(n=>n.toFixed(5))
 const url=new URL('https://api.tomtom.com/routing/1/calculateRoute/'+points.slice(0,2).join(',')+':'+points.slice(2).join(',')+'/json')
 url.search=new URLSearchParams({key:process.env.TOMTOM_KEY,traffic:'true',routeType:'fastest',instructionsType:'text',travelMode:'car'})
 let data
 try{
  const res=await fetch(url,{signal:AbortSignal.timeout(7000),redirect:'error'})
  if(!res.ok)throw Error()
  const route=(await res.json()).routes[0]
  data={seconds:route.summary.travelTimeInSeconds,delay:route.summary.trafficDelayInSeconds,
   points:route.legs.flatMap(l=>l.points.map(p=>[p.latitude,p.longitude])),
   directions:(route.guidance?.instructions||[]).map(i=>i.message).filter(Boolean)}
 }catch{check(false,'No traffic data available',502)}
 check(store.one("SELECT 1 FROM jobs WHERE id=? AND driver=? AND status='active' AND fix>?",id,user.id,Date.now()-30000),'Exercise changed',409)
 store.record(user.id,'road preview',id)
 return data
}
