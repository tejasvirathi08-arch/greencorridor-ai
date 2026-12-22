import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {build} from '../backend/build-online.mjs'
const html=build('https://example.supabase.co','sb_publishable_test')
assert(html.includes("img-src data: https://tile.openstreetmap.org;"))
assert(html.includes('https://www.openstreetmap.org/copyright'))
const els={},element=()=>({style:{},children:[],append(x){this.children.push(x)},replaceChildren(){this.children=[]},remove(){},setAttribute(){},value:''})
const get=id=>els[id]??=element()
Object.assign(get('osmCanvas'),{clientWidth:360,clientHeight:430})
let time=Date.now(),ok,fail,cleared=false,visibility,poll
const ctx=vm.createContext({
 AbortController,URLSearchParams,setTimeout,clearTimeout,
 Date:class extends Date{static now(){return time}},
 document:{createElement:element,addEventListener:(event,fn)=>visibility=fn},
 byId:get,esc:String,screens:{admin:1,driver:1,citizen:1,command:1},
 setInterval(fn){poll=fn;return 1},clearInterval(){},
 navigator:{geolocation:{watchPosition(a,b){ok=a;fail=b;return 0},clearWatch(){cleared=true}}}
})
const live=vm.runInContext(readFileSync('portal/osm.js','utf8')+'\nliveOSM',ctx)
assert.deepEqual([...live.project(0,0)],[.5,.5])
live.sync({role:'pending'})
assert.equal(get('openOSM').hidden,true)
const fixes=[{id:'abcd1234',stamp:new Date(time).toISOString(),lat:26.9,lon:75.8,accuracy:10}]
live.sync({role:'citizen',fixes})
get('openOSM').onclick()
const marks=()=>get('osmMarkers').children
assert.equal(marks().length,0)
assert.ok(get('osmTiles').children.length>0)
assert.ok(get('osmTiles').children.every(t=>t.referrerPolicy==='strict-origin'&&t.src.startsWith('https://tile.openstreetmap.org/12/')))
assert(!ok)
get('locateOSM').onclick()
fail({code:1})
assert.match(get('osmError').textContent,/Allow location/)
assert(cleared)
cleared=false
get('locateOSM').onclick()
ok({timestamp:time,coords:{latitude:26.91,longitude:75.8,accuracy:12}})
assert.equal(marks().length,1)
assert.equal(marks()[0].style.left,'180px')
assert.equal(get('osmFocus').value,'me')
const search=async q=>{
 get('placeQuery').value=q
 await get('placeForm').onsubmit({preventDefault(){}})
}
let requests=0
ctx.fetch=async url=>{
 requests++
 assert.equal(new URL(url).searchParams.get('q'),'SMS Hospital')
 return Response.json({features:[{geometry:{type:'Point',coordinates:[75.81,26.9]},properties:{name:'SMS Hospital',city:'Jaipur'}}]})
}
await search('26.90, 75.81')
assert.equal(requests,0)
assert.equal(marks().length,2)
assert.equal(marks()[1].style.left,'180px')
assert.equal(get('osmFocus').value,'')
get('placeClear').onclick()
assert.equal(marks().length,1)
await search('SMS Hospital')
assert.equal(requests,1)
const result=get('placeResults').children[0]
assert.equal(result.textContent,'SMS Hospital, Jaipur')
result.onclick()
assert.equal(marks()[1].className,'osmDot place')
assert(!cleared)
get('placeClear').onclick()
await search('91,200')
assert.match(get('placeResults').textContent,/outside map range/)
ctx.fetch=async()=>{throw Error('offline')}
await search('Jaipur')
assert.match(get('placeResults').textContent,/unavailable/)
live.sync({role:'command',fixes})
assert.equal(marks().length,2)
time+=31000
poll()
assert.equal(marks().length,0)
ctx.document.hidden=true
visibility()
assert(cleared)
assert(get('osmPanel').hidden)
ok({timestamp:time,coords:{latitude:20,longitude:30,accuracy:12}})
assert.equal(marks().length,0)
console.log('OSM tiles, access, location opt-in, centering, expiry, denial and background stop passed')
