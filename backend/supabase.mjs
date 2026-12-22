import {scenario} from './exercise.mjs'

export function cloudConfig(env=process.env){
 const url=env.SUPABASE_URL?.trim().replace(/\/$/,'')
 const key=env.SUPABASE_SECRET_KEY?.trim()
 if(!url&&!key)return null
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)||!key?.startsWith('sb_secret_'))
  throw new Error('Check SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local')
 return {url,key}
}

export async function reports(action,input={},env=process.env,send=fetch){
 const config=cloudConfig(env)
 if(!config)throw Object.assign(new Error('Supabase is not configured.'),{status:503})
 const headers={apikey:config.key}
 const options={headers,redirect:'error',signal:AbortSignal.timeout(8000)}
 let query='?select=id,created_at,model_version,report&order=created_at.desc&limit=10'
 if(action==='save'){
  const fields=['closure','density','wait','gap','first']
  const p=new URLSearchParams(fields.map(k=>[k,input[k]]))
  const report=scenario('/exercise?'+p)
  if(!report||report.blocked)throw Object.assign(new Error('Invalid exercise.'),{status:400})
  headers['Content-Type']='application/json'
  headers.Prefer='return=representation'
  options.method='POST'
  options.body=JSON.stringify({report,model_version:1})
  query='?select=id,created_at'
 }else if(action!=='list')throw Object.assign(new Error('Unknown action.'),{status:400})
 try{
  const response=await send(config.url+'/rest/v1/gc_exercises'+query,options)
  if(!response.ok)throw Error()
  const rows=await response.json()
  if(!Array.isArray(rows)||(action==='save'&&!rows[0]?.id))throw Error()
  return rows
 }catch{
  throw Object.assign(new Error('Supabase unavailable. Check the connection, key and gc_exercises table.'),{status:502})
 }
}
