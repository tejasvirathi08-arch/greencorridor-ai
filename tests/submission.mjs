import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import {snapshot} from '../backend/backups.mjs'
process.env.DB=':memory:'
const {api}=await import('../backend/routes.mjs')
const {db,one}=await import('../backend/database.mjs')
const directory=mkdtempSync(join(tmpdir(),'gc-verify-'))
try{
 const elements={}
 const context={window:{},navigator:{},crypto:{randomUUID},document:{querySelector:id=>elements[id]??={}},fetch:async(url,opts)=>{
  const result=url==='/ready'?{rehearsal:true}:api(url,JSON.parse(opts.body),opts.headers.Authorization.slice(7))
  return {ok:true,json:()=>result}
 }}
 vm.runInNewContext(readFileSync('portal/rehearse.js','utf8'),context)
 await elements['#smoke'].onclick()
 assert.match(elements['#result'].textContent,/Passed/)
 assert.equal(one('SELECT count(*) n FROM sessions').n,0)
 assert.equal(one('SELECT rating FROM calls').rating,5)
 const token=api('/login',{demo:1}).token
 api('/request',{pickup:'Test',category:'Stroke',severity:4,lat:26,lon:75})
 const file=await snapshot(db,directory)
 assert.equal(file,await snapshot(db,directory))
 const copy=new DatabaseSync(file,{readOnly:true})
 assert.equal(copy.prepare('SELECT count(*) n FROM sessions').get().n,0)
 assert.equal(copy.prepare('SELECT count(lat) n FROM calls').get().n,0)
 assert.equal(copy.prepare('SELECT count(*) n FROM trips').get().n,1)
 assert.equal(copy.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
 copy.close()
 assert.equal(api('/state',{},token).inbox[0].lat,26)
 const manifest=JSON.parse(readFileSync('portal/manifest.webmanifest'))
 for(const icon of manifest.icons){
  const bytes=readFileSync('portal'+icon.src)
  assert.equal(bytes.readUInt32BE(16)+'x'+bytes.readUInt32BE(20),icon.sizes)
 }
 console.log('Rehearsal workflow, snapshot integrity, redaction and icon dimensions passed.')
}finally{db.close();rmSync(directory,{recursive:true})}
