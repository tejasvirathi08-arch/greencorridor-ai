import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.env.DB=':memory:'
const {api}=await import('../backend/routes.mjs')
const {db}=await import('../backend/database.mjs')
const els={}
const document={getElementById:id=>els[id]??={innerHTML:'',elements:{}},querySelectorAll:()=>[],addEventListener(){}}
const shape={addTo(){return this},fitBounds(){return this},bindTooltip(){return this},clearLayers(){},setLatLng(){},remove(){}}
const L=new Proxy({},{get:()=>()=>shape})
const src=readFileSync('portal/portal.js','utf8')
const admin=api('/login',{demo:5}).token
const ticket=api('/request',{pickup:'Durgapura',category:'Stroke',severity:4})
const ctx={document,L,window:{},sessionStorage:{},localStorage:{},location:{pathname:'/citizen/',hash:''},setInterval(){},assert}
vm.createContext(ctx)
vm.runInContext(src,ctx)
assert.match(els.side.innerHTML,/practice ambulance/)
ctx.snapshot=api('/state',{},admin)
vm.runInContext('commandView(snapshot)',ctx)
assert.match(els.side.innerHTML,/Assign ambulance/)
const trip=api('/assign',{id:ticket.id,driver:2,hospital:1,destination:'SDMH'},admin)
api('/trip',{...trip,action:'accept'},api('/login',{demo:2}).token)
ctx.snapshot=api('/state',{},admin)
ctx.tracking=api('/track',ticket)
vm.runInContext('commandView(snapshot);citizen(tracking)',ctx)
assert.match(els.side.innerHTML,/Locate vehicle/)
assert.match(els.detail.innerHTML,/GC-1/)
db.close()
console.log('Portal render checks passed with simulated DOM and map')
