import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
process.env.DB=':memory:'
const {exercise,scenario}=await import('../backend/exercise.mjs')
const {junctions}=await import('../backend/catalog.mjs')
const base=exercise(-1,0,25,5,'A')
assert.deepEqual([base.normal,base.priority,base.delta,base.holdB],[663,488,175,15])
assert.equal(exercise(-1,0,0,5,'B').delta,-25)
assert.equal(exercise(-1,0,0,20,'B').delta,0)
assert.equal(scenario('/exercise?closure=3&density=1&wait=-5&gap=3&first=A'),null)
let cases=0
for(const c of [-1,1,2,3,4,5,6,7])for(const d of [0,30,100])for(const gap of [0,5,19,20,60])for(const first of ['A','B']){
 const r=exercise(c,d,25,gap,first)
 assert(!r.path.includes(junctions[c]))
 assert.equal(r.delta,r.signals.length*25-r.holdA)
 assert(Math.abs(r.holdA-(gap+r.holdB))>=20)
 assert.equal(r.conflict,gap<20)
 cases++
}
const elements={}
const get=id=>elements[id]??={append(){},reset(){},elements:{closure:{selectedOptions:[{text:'None'}]}}}
const fields={closure:-1,density:0,wait:25,gap:5,first:'A'}
const commands=[]
const context={document:{getElementById:get,createElement:()=>({})},URLSearchParams,
 FormData:class{constructor(form){return Object.entries(form===get('controls')?fields:{outcome:'Independent',ease:5})}},
 fetch:async url=>({ok:true,json:async()=>scenario(url)}),TextEncoder,setTimeout:fn=>fn(),
 navigator:{serial:{requestPort:async()=>({open:async()=>{},close:async()=>{},writable:{getWriter:()=>({write:x=>commands.push(String.fromCharCode(...x)),releaseLock(){}})}})}}}
vm.runInNewContext(readFileSync('portal/lab.js','utf8'),context)
await new Promise(resolve=>setImmediate(resolve))
assert.match(get('report').innerHTML,/175 s faster/)
get('feedback').onsubmit({preventDefault(){},target:get('feedback')})
assert.match(get('summary').textContent,/1 of 1 independent/)
get('undo').onclick()
assert(get('undo').disabled)
await get('led').onclick()
assert.equal(commands.join(''),'RGR')
console.log(cases+' paired cases, simulated lab, feedback and mock serial passed')
