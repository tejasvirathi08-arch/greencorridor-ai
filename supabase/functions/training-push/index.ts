import webpush from 'npm:web-push@3.6.7'
import {createClient} from 'npm:@supabase/supabase-js@2'
const env=(key:string)=>Deno.env.get(key) || ''
const secret=env('TRAINING_WEBHOOK_SECRET')
const db=createClient(env('SUPABASE_URL'),env('SUPABASE_SERVICE_ROLE_KEY'),{auth:{persistSession:false}})
webpush.setVapidDetails(env('VAPID_CONTACT'),env('VAPID_PUBLIC_KEY'),env('VAPID_PRIVATE_KEY'))
const providers=new Set(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com'])
Deno.serve(async request=>{
 if(request.method!=='POST'||secret.length<32||request.headers.get('x-training-secret')!==secret)return new Response(null,{status:403})
 const event=await request.json()
 if(event.type!=='INSERT'||event.schema!=='public'||event.table!=='gc_log'||event.record?.event==='checkin')return new Response(null,{status:204})
 const {data,error}=await db.from('gc_push').select('endpoint,subscription,member,gc_members!inner(role)').not('gc_members.role','in','(disabled,pending)').neq('member',event.record.actor)
 if(error)return new Response(null,{status:503})
 let failed=0
 for(const row of data){
  try{
   const url=new URL(row.endpoint)
   if(url.protocol!=='https:'||url.username||url.password||url.port||!providers.has(url.hostname)||row.endpoint!==row.subscription.endpoint)continue
   await webpush.sendNotification({endpoint:url.href,keys:row.subscription.keys},'update',{TTL:60,timeout:5000})
  }catch(err){
   if([404,410].includes((err as {statusCode:number})?.statusCode))await db.from('gc_push').delete().eq('endpoint',row.endpoint)
   else failed++
  }
 }
 return Response.json({failed})
})
