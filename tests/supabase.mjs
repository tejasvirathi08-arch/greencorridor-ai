import assert from 'node:assert/strict'
process.env.DB=':memory:'
const {reports,cloudConfig}=await import('../backend/supabase.mjs')
const env={SUPABASE_URL:'https://example.supabase.co/',SUPABASE_SECRET_KEY:'sb_secret_test_only'}
assert.equal(cloudConfig({}),null)
assert.throws(()=>cloudConfig({...env,SUPABASE_URL:'https://example.supabase.co.invalid'}))
await assert.rejects(reports('list',{},{}),{status:503})
const input={closure:-1,density:0,wait:25,gap:5,first:'A',normal:0,feedback:'private',lat:26}
let row
async function mock(url,opts){
 assert.equal(opts.headers.apikey,env.SUPABASE_SECRET_KEY)
 assert.equal(opts.redirect,'error')
 assert(url.startsWith('https://example.supabase.co/rest/v1/gc_exercises?'))
 if(opts.method==='POST'){
  row=JSON.parse(opts.body)
  assert.equal(row.report.normal,663)
  assert(!opts.body.includes('private'))
  assert(!('lat' in row.report))
 }else assert(url.endsWith('limit=10'))
 return Response.json([{id:'mock',...row}])
}
await reports('save',input,env,mock)
assert.equal((await reports('list',{},env,mock))[0].report.delta,175)
await assert.rejects(reports('save',{...input,gap:-3},env,mock),{status:400})
await assert.rejects(reports('list',{},env,()=>{throw Error(env.SUPABASE_SECRET_KEY)}),e=>e.status===502&&!e.message.includes(env.SUPABASE_SECRET_KEY))
console.log('Supabase mock reads, writes, field filtering and failure handling passed')
