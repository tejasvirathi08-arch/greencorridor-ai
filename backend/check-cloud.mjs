process.env.DB=':memory:'
const {reports}=await import('./supabase.mjs')
try{
 const rows=await reports('list',{},process.env,async (url,options)=>{
  try{
   const response=await fetch(url,options)
   if(!response.ok)console.error('Supabase HTTP',response.status,
    ({401:'Check that the secret key belongs to this project.',403:'Check table permissions.',404:'Check the Data API and gc_exercises table.'})[response.status]||'Check project status.')
   return response
  }catch(e){
   const code=e.cause?.code||e.name
   console.error('Network error:',/^[A-Za-z0-9_]{1,45}$/.test(code)?code:'request failed')
   throw e
  }
 })
 console.log('Connected to Supabase. Reports returned:',rows.length)
}catch(error){
 console.error(error.message)
 process.exitCode=1
}
