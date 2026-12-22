import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {build} from '../backend/build-online.mjs'
const html=build('https://example.supabase.co','sb_publishable_test')
const ui={},messages=[]
const get=id=>ui[id]??={setAttribute(){},append(){},querySelectorAll(){return []}}
let receive,frame
const ctx=vm.createContext({
 window:{addEventListener(type,fn){if(type==='message')receive=fn}},
 document:{getElementById:get},setInterval(){},setTimeout(){},clearTimeout(){}
})
vm.runInContext(html.split('<script>')[1].split('</script>')[0],ctx)
ctx.location={protocol:'https:'}
ctx.document.body={dataset:{theme:'dark'}}
ctx.document.createElement=tag=>tag==='button'?{}:frame={setAttribute(){},remove(){},contentWindow:{postMessage:m=>messages.push(m)}}
const run=code=>vm.runInContext(code,ctx)
run("updateMap({role:'pending'})")
assert.equal(get('previewRoute').hidden,true)
run("updateMap({role:'citizen',roads:[]})")
get('previewRoute').onclick()
assert.equal(frame.src,'./map.html?v=search-1#dark')
receive({source:{},data:{type:'ready'}})
assert.equal(messages.length,0)
const send=type=>receive({source:frame.contentWindow,data:{type}})
send('ready')
assert.equal(messages[0].type,'route')
assert(Number(messages[0].km)>0)
assert.equal(messages[1].type,'vehicle')
assert.deepEqual([...messages[1].point],[75.797,26.85])
assert.equal(get('diagram').hidden,true)
run("updateMap({role:'driver',cases:[{id:'privateTrip',email:'privateEmail',pickup:1,destination:2,stage:'accepted'}],roads:[]})")
assert(!JSON.stringify(messages).includes('private'))
assert.equal(get('previewRoute').hidden,true)
assert.equal(messages.at(-2).hospital,'SDMH')
get('zoom').onclick()
assert(messages.at(-1).following)
send('fit')
assert.equal(messages.at(-1).following,false)
let match
get('modelResults').append=b=>match=b
get('modelQuery').value='rambagh'
get('modelForm').onsubmit({preventDefault(){}})
assert.equal(match.textContent,'Rambagh Circle')
match.onclick()
assert.equal(messages.at(-1).type,'modelPin')
get('modelClear').onclick()
assert.equal(messages.at(-1).type,'clearPin')
send('failed')
assert.equal(get('diagram').hidden,false)
assert.match(get('mapStatus').textContent,/unavailable/)
get('streets').onclick()
send('ready')
assert.equal(get('streetHost').hidden,false)
run('updateMap({})')
assert.equal(get('streetHost').hidden,true)
const child=readFileSync(new URL('../portal/map.html',import.meta.url),'utf8')
new vm.Script(child.split('<script>')[1].split('</script>')[0])
console.log('Preview, trip switch, message isolation, coordinates, follow, fallback, retry and teardown passed')
