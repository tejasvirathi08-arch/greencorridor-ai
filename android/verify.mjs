import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash,X509Certificate,verify} from 'node:crypto'
import vm from 'node:vm'

const apk=readFileSync(new URL('../dist/Android/GreenCorridor-AI.apk',import.meta.url))
const footer=Buffer.from(apk.subarray(-22))
assert.equal(footer.readUInt32LE(),0x06054b50)
const central=footer.readUInt32LE(16)
assert.equal(apk.subarray(central-16,central).toString(),'APK Sig Block 42')
const length=Number(apk.readBigUInt64LE(central-24))
const start=central-length-8
assert.equal(Number(apk.readBigUInt64LE(start)),length)
assert.equal(Number(apk.readBigUInt64LE(start+8)),length-32)
assert.equal(apk.readUInt32LE(start+16),0x7109871a)
function fields(bytes){
 const all=[]
 for(let i=0;i<bytes.length;){
  const size=bytes.readUInt32LE(i)
  assert.ok(i+4+size<=bytes.length)
  all.push(bytes.subarray(i+4,i+4+size));i+=4+size
 }
 return all
}
const [signers]=fields(apk.subarray(start+20,central-24))
const [signer]=fields(signers)
const [signed,signatures,pub]=fields(signer)
const [digests,certs,attributes]=fields(signed)
const cert=new X509Certificate(fields(certs)[0])
assert.deepEqual(cert.publicKey.export({type:'spki',format:'der'}),pub)
const [signature]=fields(signatures)
assert.equal(signature.readUInt32LE(),0x103)
assert.ok(verify('RSA-SHA256',signed,cert.publicKey,fields(signature.subarray(4))[0]))
assert.equal(attributes.length,0)
const [digest]=fields(digests)
assert.equal(digest.readUInt32LE(),0x103)
footer.writeUInt32LE(start,16)
function hash(prefix,n,buf){
 const head=Buffer.alloc(5)
 head[0]=prefix;head.writeUInt32LE(n,1)
 return createHash('sha256').update(head).update(buf).digest()
}
const chunks=[]
for(const part of [apk.subarray(0,start),apk.subarray(central,-22),footer]){
 for(let n=0;n<part.length;n+=1048576){
  const chunk=part.subarray(n,n+1048576)
  chunks.push(hash(165,chunk.length,chunk))
 }
}
assert.deepEqual(fields(digest.subarray(4))[0],hash(90,chunks.length,Buffer.concat(chunks)))
console.log('Verified v2 signer and APK contents:',cert.fingerprint256)
const entries={}
let ptr=0
while(ptr<start){
 assert.equal(apk.readUInt32LE(ptr),0x04034b50)
 assert.equal(apk.readUInt16LE(ptr+8),0)
 const length=apk.readUInt32LE(ptr+18)
 const nameEnd=ptr+30+apk.readUInt16LE(ptr+26)
 const name=apk.subarray(ptr+30,nameEnd).toString()
 const offset=nameEnd+apk.readUInt16LE(ptr+28)
 assert.equal(offset%4,0)
 entries[name]=apk.subarray(offset,offset+length)
 ptr=offset+length
}
assert.equal(ptr,start)
assert.equal(Object.keys(entries).length,footer.readUInt16LE(10))
const dex=entries['classes.dex']
assert.equal(dex.readUInt32LE(32),dex.length)
assert.deepEqual(dex.subarray(0,8),Buffer.from([100,101,120,10,48,51,53,0]))
assert.deepEqual(dex.subarray(12,32),createHash('sha1').update(dex.subarray(32)).digest())
for(const name of ['AndroidManifest.xml','resources.arsc']){
 const b=entries[name]
 assert.equal(b.readUInt32LE(4),b.length)
 assert.ok(b.includes(Buffer.from('in.greencorridor.exercise','utf16le')))
}
const manifest=entries['AndroidManifest.xml'].toString('utf16le')
assert.ok(manifest.includes('android.permission.INTERNET'))
assert.ok(manifest.includes('1.7'))
assert.equal(manifest.split('android.permission.').length,4)
for(const permission of ['ACCESS_COARSE_LOCATION','ACCESS_FINE_LOCATION'])assert(manifest.includes('android.permission.'+permission))
for(const name of ['onGeolocationPermissionsShowPrompt','requestPermissions','https://greencorridor-ai.vercel.app'])assert(dex.includes(Buffer.from(name)))
assert.equal(dex.readUInt32LE(96),2)
assert.ok(entries['res/xml/network_security_config.xml'].includes(Buffer.from('127.0.0.1','utf16le')))
assert.ok(dex.includes(Buffer.from('setWebViewClient')))
assert.ok(dex.includes(Buffer.from('onBackPressed')))
for(const name of ['index.html','mobile.css','mobile.js'])assert.deepEqual(entries['assets/'+name],readFileSync(new URL('web/'+name,import.meta.url)))
const startup=entries['assets/index.html'].toString()
assert.match(startup,/http-equiv="refresh" content="0;url=https:\/\/greencorridor-ai\.vercel\.app\/#app-login"/)
assert.doesNotMatch(startup,/mobile\.js|Offline roles|Rehearsal|Open online workspace/)
const storage=new Map()
const ctx={location:{assign(url){this.href=url}},document:{body:{},getElementById:()=>({}),addEventListener(){}},window:{scrollTo(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout(){},clearTimeout(){},setInterval(){},assert}
const scripts=['network.js','mobile.js'].map(n=>entries['assets/'+n].toString()).join('\n')
vm.runInNewContext(scripts+`
assert.match(app.innerHTML,/Offline roles/)
act("online");assert.equal(location.href,"https://greencorridor-ai.vercel.app/")
act("connect3010");assert.equal(location.href,"http://127.0.0.1:3010/hub/#android")
act("connect3001");assert.equal(location.href,"http://127.0.0.1:3001/hub/#android")
for(let i=0;i<6;i++){act('role'+i);assert.match(app.innerHTML,new RegExp(roles[i][0]))}
act('role0')
submit('request',{pickup:'0',category:'1',priority:'3'})
assert.equal(active().level,4)
act('role1');submit('assign',{dest:'0'})
act('role2');act('advance')
assert.equal(active().stage,2)
const normal=model(active()).points
act('role3');submit('road',{junction:'3',mode:'1',density:'4'})
assert.notDeepEqual(model(active()).points,normal)
act('role4');assert.match(app.innerHTML,/Roadblock/)
act('restore')
act('role2');act('advance');act('advance')
act('role1');act('advance')
assert.equal(active(),undefined)
act('role0');act('rate5')
assert.equal(latest().rating,5)
act('role5');assert.match(app.innerHTML,/Completed/)
`,ctx)
vm.runInNewContext(scripts+`
assert.equal(latest().rating,5)
act('role5');act('reset');act('reset');assert.equal(data.jobs.length,0)
`,{...ctx})
console.log('Six roles, assignment, rerouting, handover, rating, persistence and reset passed in simulated DOM.')
