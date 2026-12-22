import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const el={close(){},setAttribute(){},prepend(){},remove(){},style:{},clientHeight:450,clientWidth:420}
const document={body:{},documentElement:{style:{}},querySelector:()=>el}
const ctx={assert,structuredClone,document,window:{scrollTo(){}},localStorage:{},setTimeout(){},clearTimeout(){},setInterval(){}}
vm.runInNewContext(fs.readFileSync('public/app.js','utf8')+`
for(const key of Object.keys(icons))assert.ok(icons[key])
for(const p of Object.keys(pages)){
 detail=s.trips[0];s.p=0;page=p
 const html=pages[p]()
 assert.ok(!html.includes('undefined'),p)
 for(const [,a] of html.matchAll(/data-a="([^"]+)"/g))assert.ok(actions[a]||pages[a]||/^(trip|filter|fail-|hospital|control|dispatcher)/.test(a),a)
}
go('request');actions.accept();actions.route1();actions.corridor();actions.start()
assert.equal(page,'live')
assert.equal(point(4).join(','),'307,322')
failure('gps');assert.ok(paused());actions.skip();assert.equal(s.p,8)
go('arrival');actions.finish();actions.handover();actions.available()
assert.ok(s.online&&s.trips[0].handover)
actions.again();actions.reject();assert.ok(s.trips[0].cancel)
`,ctx)
process.env.DB=':memory:'
const {api}=await import('../backend/routes.mjs')
const {db}=await import('../backend/database.mjs')
const b={role:'driver',name:'Sample Driver',unit:'RJ-14-TEST',email:'driver@example.org',mobile:'9876543210',hospital:'Test hospital',password:'samplepassword'}
api('/register',b)
assert.throws(()=>api('/register',{...b,email:'another'}),/Vehicle/)
assert.throws(()=>api('/register',{...b,email:'other',unit:'other'}),/Mobile/)
for(const role of ['hospital','traffic','driver']){
 const user={role,email:role==='hospital'?'12345':role+'-ID',unit:role,name:'Sample',password:'samplepassword'}
 api('/register',user)
 const token=api('/login',{...user,email:user.email.toUpperCase()}).token
 assert.equal(api('/state',{},token).me.role,role)
 assert.throws(()=>api('/register',user),/taken/)
 assert.throws(()=>api('/login',{...user,password:'incorrectpassword'}),/Incorrect/)
 assert.throws(()=>api('/register',{...user,email:b.mobile}),/taken/)
}
assert.throws(()=>api('/register',{...b,role:'admin'}))
for(const email of [b.mobile,b.email]){
 const key=api('/login',{...b,email}).token
 assert.equal(api('/state',{},key).me.hospital,b.hospital)
 api('/logout',{},key)
}
db.close()
console.log('Driver screen, journey and registration checks passed.')


